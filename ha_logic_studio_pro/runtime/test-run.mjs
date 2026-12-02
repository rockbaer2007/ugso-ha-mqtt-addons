import {getQuickJS, shouldInterruptAfterDeadline} from 'quickjs-emscripten';
import {simulatedEvents} from './simulated-events.mjs';
import {importedNamedScheduleMatcher, scheduleMatcher} from './live-schedule.mjs';
import {timeOperations} from './ha-time.mjs';
import {historyRange, historyRows} from './history.mjs';
import {prepareSource} from './source-errors.mjs';
import {sensorStateValue} from './sensor-state.mjs';
import {actionCommand} from './ha-connection.mjs';
import {dataPointSpec,dataPointValue} from './project-data.mjs';
import {calendarQuery,notificationOptions} from './ha-project-services.mjs';
import {selectionSpec,selectedEntities} from '../web/selection-colour.js';
import {variableKey,variableValue} from './project-variables.mjs';

const maxSource = 64_000;
const maxTrace = 100;
const id = /^[a-z0-9_]+\.[a-z0-9_]+$/;
const demoStates = Object.freeze({'binary_sensor.bewegung': 'on', 'light.flur': 'off', 'sensor.demo_temperature': '21'});

export async function testRun(source, language = 'javascript', timeZone, start = Date.now(), libraries) {
  let elapsed = 0;
  const time = timeOperations(timeZone ?? undefined, () => start + elapsed);
  if (typeof source !== 'string' || !source.trim() || Buffer.byteLength(source) > maxSource) {
    throw new Error('JavaScript-Quelltext mit höchstens 64 KB eingeben.');
  }
  if (!['javascript', 'typescript'].includes(language)) throw new Error('Unbekannte Skriptsprache.');
  const project = await prepareSource(source, language, libraries);
  const engine = await getQuickJS();
  const runtime = engine.newRuntime();
  runtime.setMemoryLimit(16 * 1024 * 1024);
  runtime.setMaxStackSize(256 * 1024);
  runtime.setInterruptHandler(shouldInterruptAfterDeadline(Date.now() + 500));
  try {
    const vm = runtime.newContext();
    try {
      const trace = [];
      const states = {...demoStates};
      const points = new Map();
      const variables = new Map();
      const attributes = {'light.flur': {brightness: 128}, 'sensor.demo_temperature': {unit_of_measurement: '°C'}};
      const record = entry => {
        if (trace.length >= maxTrace) throw new Error('Maximal 100 Protokolleinträge je Testlauf.');
        trace.push(entry);
      };
      const stringArg = (handle, limit = 512) => {
        if (!handle || vm.typeof(handle) !== 'string') throw new Error('Ein Textargument wird erwartet.');
        const value = vm.getString(handle);
        if (value.length > limit) throw new Error('Textargument zu lang.');
        return value;
      };
      const identifier = handle => {
        const value = stringArg(handle, 128);
        if (!id.test(value)) throw new Error('Ungültige HA-ID: ' + value);
        return value;
      };
      const api = vm.newObject();
      try {
        const methods = {
          projectService(operation,payload) {
            const kind=stringArg(operation,32),args=JSON.parse(stringArg(payload,16000));
            let result;
            if(kind==='variableDefine' || kind==='variableSet') {
              const [key,value,persist=true]=args; variableKey(key);variableValue(value);
              const old=variables.get(key);
              if(kind==='variableDefine') {
                if(typeof persist!=='boolean'||old&&old.persist!==persist)throw Error('Invalid persistence option');
                if(!old&&variables.size>=64)throw Error('At most 64 project variables');
                if(!old)variables.set(key,{value,persist});
              } else {if(!old)throw Error('Define project variable first');variables.set(key,{...old,value});}
              result=variables.get(key).value;
            } else if(kind==='dataDefine') {
              const [key,options]=args,spec=dataPointSpec(key,options),old=points.get(key);
              if(old&&(old.type!==spec.type||old.persist!==spec.persist))throw Error('Stored data point type/mode differs');
              if(!old&&points.size>=32)throw Error('At most 32 data points');
              const point={...spec,value:old?old.value:spec.initial,entity_id:'sensor.logic_studio_simulated_'+key};points.set(key,point);
              result={entity_id:point.entity_id,value:point.value};
            } else if(kind==='dataSet') {
              const point=points.get(args[0]);if(!point)throw Error('Define data point first');
              point.value=dataPointValue(point.type,args[1]);result={entity_id:point.entity_id,value:point.value};
            } else if(kind==='calendarEvents') {
              const query=calendarQuery(...args);
              result=[{summary:'Studio test',start:query.start,end:query.end,allDay:false,description:'Simulated calendar event',location:''}]
                .filter(row=>row.summary.toLowerCase().includes(query.title.toLowerCase()));
            } else if(kind==='entitiesBy') {
              const {kind:group,target,domain}=selectionSpec(...args);
              const fixtures={area:{demo:['light.flur','binary_sensor.bewegung']},device:{demo:['sensor.demo_temperature']},label:{demo:['light.flur']}};
              result=selectedEntities(fixtures[group][target]??[],domain);
            } else if(kind==='notifyWithActions') {
              const spec=notificationOptions(...args);result={reason:'response',action:spec.buttons[0].key};
            } else throw Error('Unknown simulated project service');
            record({type:'simulated-project-service',operation:kind,result,simulated:true});
            return vm.newString(JSON.stringify(result));
          },
          simulateCheckedAction(action, entity, data) {
            const target = identifier(entity), command = identifier(action);
            const values = JSON.parse(stringArg(data, 8192));
            actionCommand(command, target, values, new Set([target]));
            record({type: 'action', action: command, entity: target, data: values, simulated: true});
            const operation = command.split('.')[1];
            if (operation === 'turn_on') states[target] = 'on';
            else if (operation === 'turn_off') states[target] = 'off';
            else if (operation === 'toggle') states[target] = states[target] === 'on' ? 'off' : 'on';
            else if (operation === 'set_value') states[target] = String(values.value);
            else if (operation === 'select_option') states[target] = String(values.option);
            return vm.undefined;
          },
          sampleHistory(entity, query) {
            const target = identifier(entity);
            const range = historyRange(...JSON.parse(stringArg(query, 256)));
            const sample = states[target];
            const rows = sample === undefined ? [] : [{last_updated: new Date(range.start).toISOString(), state: sample}];
            const points = historyRows(rows, range);
            record({type: 'history', entity: target, rows: points});
            return vm.newString(JSON.stringify(points));
          },
          validateCron(source) {
            importedNamedScheduleMatcher(stringArg(source, 4096));
            return vm.undefined;
          },
          validateSchedule(source) {
            scheduleMatcher(JSON.parse(stringArg(source, 8192)));
            return vm.undefined;
          },
          stateSnapshot(entity) {
            const target = identifier(entity);
            const snapshot = Object.hasOwn(states, target)
              ? {state: states[target], attributes: attributes[target] ?? {}} : null;
            return vm.newString(JSON.stringify(snapshot));
          },
          readState(entity) {
            const target = identifier(entity);
            const state = states[target] ?? 'unknown';
            record({type: 'read', entity: target, state});
            return vm.newString(state);
          },
          readAttribute(entity, attribute) {
            const target = identifier(entity);
            const key = stringArg(attribute, 128);
            const values = attributes[target];
            const value = values && Object.hasOwn(values, key) ? values[key] : null;
            record({type: 'attribute', entity: target, attribute: key, value});
            if (value === null) return vm.null;
            return typeof value === 'number' ? vm.newNumber(value) : vm.newString(value);
          },
          callAction(action, entity, data) {
            const entry = {type: 'action', action: identifier(action), entity: identifier(entity)};
            if (data) {
              const parsed = JSON.parse(stringArg(data, 8192));
              if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Aktionsdaten müssen ein Objekt sein.');
              entry.data = parsed;
            }
            record(entry);
          },
          setSensorState(entity, value) {
            const target = identifier(entity);
            const text = sensorStateValue(target, vm.dump(value));
            states[target] = text;
            record({type: 'sensor-state', entity: target, state: text, simulated: true});
          },
          setNumber(entity, value) {
            const target = identifier(entity);
            if (!target.startsWith('input_number.') || !value || vm.typeof(value) !== 'number' ||
                !Number.isFinite(vm.getNumber(value))) throw new Error('input_number und endliche Zahl erwartet.');
            const number = vm.getNumber(value);
            record({type: 'action', action: 'input_number.set_value', entity: target, data: {value: number}});
            states[target] = String(number);
          },
          setText(entity, value) {
            const target = identifier(entity);
            if (!target.startsWith('input_text.')) throw new Error('input_text erwartet.');
            const message = stringArg(value);
            record({type: 'action', action: 'input_text.set_value', entity: target, data: {value: message}});
            states[target] = message;
          },
          getState(entity) {
            const target = identifier(entity);
            if (!Object.hasOwn(states, target)) return vm.null;
            const state = states[target];
            const value = state === 'on' ? vm.true : state === 'off' ? vm.false : vm.newString(state);
            const result = vm.newObject();
            try {
              vm.setProp(result, 'val', value);
              record({type: 'read', entity: target, state});
              return result;
            } catch (error) {
              result.dispose();
              throw error;
            } finally { value.dispose(); }
          },
          setState(entity, value) {
            const target = identifier(entity);
            const domain = target.split('.')[0];
            if (!['light', 'switch', 'input_boolean', 'fan'].includes(domain) || vm.typeof(value) !== 'boolean') {
              throw new Error('setState erwartet für den Testlauf eine schaltbare HA-Entität und true oder false.');
            }
            const state = vm.eq(value, vm.true) ? 'on' : 'off';
            record({type: 'action', action: domain + '.turn_' + state, entity: target});
            states[target] = state;
          },
          timeRequest(operation, args, offset) {
            elapsed = Number(stringArg(offset));
            return vm.newString(JSON.stringify(time(stringArg(operation), JSON.parse(stringArg(args)))));
          },
          log(message) {
            record({type: 'log', message: stringArg(message)});
          },
          previewAutomation(source) {
            const plan = JSON.parse(stringArg(source, maxSource));
            if (!plan || !Array.isArray(plan.triggers) || !Array.isArray(plan.actions)) {
              throw new Error('Ungültiger Automationsplan.');
            }
            record({type: 'automation-preview', plan});
          },
        };
        for (const [name, callback] of Object.entries(methods)) {
          const handle = vm.newFunction(name, callback);
          try {
            vm.setProp(api, name, handle);
          } finally {
            handle.dispose();
          }
        }
        vm.setProp(vm.global, 'ha', api);
        const report = vm.newFunction('reportSimulatedEvent', value => record(JSON.parse(stringArg(value, 32_000))));
        try {
          vm.setProp(vm.global, 'reportSimulatedEvent', report);
        } finally { report.dispose(); }
      } finally {
        api.dispose();
      }
      const result = vm.evalCode(project.wrap('"use strict";\n' + simulatedEvents +
        '(ha, reportSimulatedEvent, async function () {\n',
        '\n}).catch(error => { globalThis.studioTestError = [String(error?.message ?? error), String(error?.stack ?? "")]; });'), project.file);
      if (result.error) {
        try { const {message, stack} = vm.dump(result.error) ?? {}; throw project.error(message, stack); }
        finally { result.error.dispose(); }
      }
      result.value.dispose();
      const jobs = runtime.executePendingJobs(2048);
      if (jobs.error) {
        try { const {message, stack} = vm.dump(jobs.error) ?? {}; throw project.error(message, stack); }
        finally { jobs.error.dispose(); }
      }
      if (runtime.hasPendingJob()) throw new Error('JavaScript-Testlauf hat zu viele ausstehende Jobs.');
      const error = vm.getProp(vm.global, 'studioTestError');
      try {
        const details = vm.dump(error);
        if (Array.isArray(details)) throw project.error(...details);
      } finally { error.dispose(); }
      return {ok: true, trace};
    } finally {
      vm.dispose();
    }
  } finally {
    runtime.dispose();
  }
}

if (process.argv.includes('--stdin')) {
  try {
    const chunks = [];
    let size = 0;
    for await (const chunk of process.stdin) {
      size += chunk.length;
      if (size > 400_000) throw new Error('Anfrage zu groß.');
      chunks.push(chunk);
    }
    const {source, language, timeZone, checkOnly, libraries} = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (checkOnly) {
      await prepareSource(source, language, libraries);
      process.stdout.write(JSON.stringify({ok: true}));
    } else process.stdout.write(JSON.stringify(await testRun(source, language, timeZone, Date.now(), libraries)));
  } catch (error) {
    process.stdout.write(JSON.stringify({ok: false, error: error.message, line: error.line, diagnostics: error.diagnostics}));
  }
}
