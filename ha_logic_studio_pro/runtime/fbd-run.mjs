import {readFileSync} from 'node:fs';
import {retainedMemory} from './fbd-memory.mjs';
import {adapt} from '../web/catalog.js';
import {analyze, loadPlan, scan} from '../web/core.js';
import {outputAction, outputMode, validateOutput} from '../web/output.js';
import {timedTypes} from '../web/stateful.js';
import {isFlow} from '../web/flow.js';
import {connectHomeAssistant} from './ha-connection.mjs';
import {runtimePermissions} from './permissions.mjs';

const report = (type, text) => process.stdout.write(JSON.stringify({type, text}) + '\n');
const fail = error => {
  report('error', error.message);
  process.exitCode = 1;
  process.stdout.write('', () => process.exit(1));
};

try {
  const {source, homeAssistant: config, memoryFile} = JSON.parse(readFileSync(0, 'utf8'));
  if (!config?.token) throw Error('FBD benötigt eine Live-Verbindung zu Home Assistant.');
  // New plans store only the graph until execution settings are edited.
  const {plan: raw, mode = 'auto', interval = 1000} = JSON.parse(source);
  if (!raw || !Array.isArray(raw.blocks)) throw Error('Kein gespeicherter FBD-Plan vorhanden.');
  if (isFlow(raw)) throw Error('Importierte HA-Abläufe als HA-YAML ausführen.');
  if (!['auto', 'cycle'].includes(mode) || !Number.isInteger(interval) || interval < 100 || interval > 60000) {
    throw Error('FBD-Zyklus: 100 bis 60000 ms.');
  }
  const defs = new Map(adapt(JSON.parse(readFileSync(new URL('../web/reference-blocks.json', import.meta.url)))).map(d => [d.type, d]));
  const plan = loadPlan(raw, defs);
  plan.target = 'javascript';
  const issues = analyze(plan, defs).errors;
  if (issues.length) throw Error(issues.join('\n'));
  const inputs = plan.blocks.filter(b => b.type === 'STATE_IN');
  const outputs = plan.blocks.filter(b => b.type === 'STATE_OUT');
  const lifecycle = plan.blocks.some(b => ['HA_READY','PROJECT_START'].includes(b.type));
  const {readable, writable} = runtimePermissions(config);
  for (const b of inputs) if (!readable.has(b.params.oid)) throw Error('HA-Eingang nicht freigegeben: ' + b.params.oid);
  const targets = new Set();
  for (const b of outputs) {
    if (!writable.has(b.params.oid)) throw Error('HA-Ausgang nicht freigegeben: ' + b.params.oid);
    if (targets.has(b.params.oid)) throw Error('Mehrere Ausgänge für ' + b.params.oid);
    targets.add(b.params.oid);
  }
  const retained = retainedMemory(memoryFile, plan);
  let memory = retained.load(), boot = true, previousError, failed = false;
  let pendingDiagnosis, lastDiagnosis = 0;
  const displayValue = value => typeof value === 'string' && value.length > 160 ? value.slice(0, 159) + '…' : value ?? null;
  const displayPins = pins => Object.fromEntries(Object.entries(pins).map(([name, value]) => [name, displayValue(value)]));
  function flushDiagnosis() {
    if (!pendingDiagnosis || process.stdout.writableNeedDrain) return;
    process.stdout.write(JSON.stringify({type: 'fbd-diagnosis', diagnosis: pendingDiagnosis}) + '\n');
    pendingDiagnosis = undefined;
    lastDiagnosis = Date.now();
  }
  function diagnose(diagnosis) {
    pendingDiagnosis = diagnosis;
    if (Date.now() - lastDiagnosis >= 1000) flushDiagnosis();
  }
  const last = new Map();
  const inputValue = (b, state) => b.params.attribute ? state?.attributes?.[b.params.attribute] : state?.state;
  const stop = error => { failed = true; fail(error); };
  const ha = await connectHomeAssistant(config, event => {
    if (mode === 'auto' && event.type === 'state' && inputs.some(b => b.params.oid === event.entity &&
      !Object.is(inputValue(b, event.previous), inputValue(b, event.current)))) run();
  }, stop, WebSocket, online => {
    report('log', online ? 'HA-Verbindung wiederhergestellt.' : 'HA-Verbindung getrennt. Neuer Versuch folgt.');
    if (online) run();
    else {
      diagnose({error: 'HA-Verbindung getrennt.', blocks: []});
      flushDiagnosis();
    }
  });
  let scanning = false, pendingScan = false;
  async function run() {
    if (failed || !ha.connected()) return;
    if (scanning) { pendingScan = true; return; }
    scanning = true;
    try {
      if (lifecycle && boot) await ha.waitForReady(inputs.map(b => b.params.oid));
      const haReady = lifecycle ? await ha.coreStatus() === 'RUNNING' : ha.connected();
      const blocks = [];
      const result = scan(plan, defs, {memory, boot, haReady, readInput: b => inputValue(b, ha.state(b.params.oid)),
        observe: (block, inputs, outputs, evaluatedAt) => {
          blocks.push({id: block.id, inputs: displayPins(inputs), outputs: displayPins(outputs), evaluatedAt});
        }});
      const writes = outputs.filter(b => result.outputEnabled.get(b.id) !== false).map(b => {
        const entity = b.params.oid, mode = outputMode(b);
        if (mode === 'SENSOR_STATE' && !ha.state(entity)) throw Error('Sensorzustand: Vorhandener Sensor nicht lesbar: ' + entity);
        const meta = ha.state(entity)?.attributes ?? {};
        const value = validateOutput(mode, result.values.get(b.id), meta);
        return {entity, value, command: outputAction(entity, mode, value)};
      });
      if (previousError) report('log', 'FBD-Eingänge wieder gültig.');
      previousError = undefined;
      for (const {entity, value, command} of writes) {
        if (last.has(entity) && Object.is(last.get(entity), value)) continue;
        if (command.event) await ha.setSensorState(entity, value);
        else {
          const {entity_id, ...data} = command.data;
          await ha.call(command.action, entity, data);
        }
        last.set(entity, value);
      }
      retained.save(result.memory);
      memory = result.memory;
      boot = false;
      diagnose({blocks});
    } catch (error) {
      if (error.message !== previousError) report('log', 'FBD-Auswertung angehalten: ' + error.message);
      previousError = error.message;
      diagnose({error: displayValue(error.message), blocks: []});
    } finally {
      scanning = false;
      if (pendingScan) { pendingScan = false; queueMicrotask(run); }
    }
  }
  ha.start();
  report('running', mode === 'cycle' ? 'FBD läuft im Zyklus (' + interval + ' ms).' : 'FBD reagiert auf HA-Eingangsänderungen.');
  run();
  setInterval(flushDiagnosis, 1000).unref();
  if (mode === 'cycle' || lifecycle || plan.blocks.some(b => timedTypes.has(b.type))) {
    setInterval(run, mode === 'cycle' ? interval : lifecycle ? 1000 : 100);
  }
} catch (error) { fail(error); }
