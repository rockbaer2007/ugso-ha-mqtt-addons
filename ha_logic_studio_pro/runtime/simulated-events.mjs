import {guestTimeApi} from './ha-time.mjs';
import {importedSystem} from './imported-system.mjs';
import {scriptRequests} from './script-requests.mjs';
import {stateToolsSource} from './state-tools.mjs';
import {valueToolsSource} from './value-tools.mjs';
import {mathToolsSource} from './math-tools.mjs';
import {textTemplateSource} from '../web/text-template.js';
import {temperatureSource} from '../web/selection-colour.js';
import {variableValue} from './project-variables.mjs';
import {timerDuration} from './timer-duration.mjs';
// Runs inside QuickJS. Each test has its own event queue and virtual timers.
export const simulatedEvents = String.raw`
(async (api, report, run) => {
  const handlers = [];
  const namedSchedules = new Map();
  const timers = new Map();
  const scriptMessages = [];
  let now = 0;
  const invoke = (callback, ...args) => {
    const result = callback(...args);
    if (result && typeof result.then === 'function') result.catch(error => {
      globalThis.studioTestError = [String(error?.message ?? error), String(error?.stack ?? '')];
    });
    return result;
  };
  const register = (type, target, attribute, callback) => {
    if (typeof target !== 'string' || !target.trim() || typeof callback !== 'function' ||
        handlers.length >= 32) throw new Error('Invalid simulated event subscription');
    handlers.push({type, target, attribute, callback});
  };
  const timer = (name, delay, callback, repeat) => {
    timerDuration(delay, repeat);
    if ((typeof name !== 'symbol' && (typeof name !== 'string' || !name.trim())) ||
        typeof callback !== 'function' || timers.size >= 32) throw new Error('Invalid simulated timer');
    timers.set(name, {at: now + delay, delay, callback, repeat, remaining: repeat ? 2 : 1});
  };
  const timeRequest = (op, args) => JSON.parse(api.timeRequest(op, JSON.stringify(args), String(now)));
  const astroTimeRequest = (event, offset) => {
    const hours = {sunrise: 6, sunset: 18, dawn: 5, dusk: 19, solarNoon: 12, nadir: 0};
    if (!Object.hasOwn(hours, event) || !Number.isFinite(offset) || Math.abs(offset) > 1440) throw new Error('Invalid sun time.');
    const day = timeRequest('current', ['day']);
    const base = timeRequest('convert', [day + 'T' + String(hours[event]).padStart(2, '0') + ':00', 'ms', 'ms']);
    const next = base > timeRequest('current', ['unix']) ? base : timeRequest('shift', [base, 1, 'd']);
    return next + offset * 60_000;
  };
  ${importedSystem}
  ${timerDuration.toString()}
  ${scriptRequests}
  ${stateToolsSource}
  ${valueToolsSource}
  ${mathToolsSource}
  ${textTemplateSource}
  ${temperatureSource}
  const mathTools = createMathTools({now: () => now});
  const toolSnapshots = new Map();
  const readToolState = entity => toolSnapshots.has(entity) ? toolSnapshots.get(entity) : JSON.parse(api.stateSnapshot(entity));
  const stateTools = createStateTools({read: readToolState, invoke, now: () => now, pause: delay => new Promise(resolve => timer(Symbol(), delay, resolve, false)),
    action: async (action, entity, data) => {
      const previous = readToolState(entity);
      api.simulateCheckedAction(action, entity, JSON.stringify(data));
      toolSnapshots.delete(entity);
      stateTools.dispatch({type: 'state', entity, previous, current: readToolState(entity)});
    }});
  const checkRestAction = action => {
    if (!/^rest_command\.[a-z0-9_]+$/.test(action) || action === 'rest_command.reload') {
      throw new Error('Invalid REST command.');
    }
  };
  const simulatedDataPoints=new Map();
  const simulatedVariables=new Map();
  ${variableValue.toString()}
  const simulatedDataPoint=key=>{if(!simulatedDataPoints.has(key))throw Error('Define data point first');return simulatedDataPoints.get(key);};
  const ha = Object.freeze({
    // Test runs have a fixed simulation snapshot, not an actual HA lifecycle.
    waitForReady: async () => true,
    jsonPath: jsonPathValue,
    templateText,
    temperatureConvert, temperatureClamp,
    entitiesBy: async(kind,target,domain = '')=>JSON.parse(api.projectService('entitiesBy',JSON.stringify([kind,target,domain]))),
    async defineVariable(key,initial,persist=true) {variableValue(initial);const value=JSON.parse(api.projectService('variableDefine',JSON.stringify([key,initial,persist])));simulatedVariables.set(key,value);return value;},
    async setVariable(key,value) {variableValue(value);const result=JSON.parse(api.projectService('variableSet',JSON.stringify([key,value])));simulatedVariables.set(key,result);return result;},
    getVariable(key) {if(!simulatedVariables.has(key))throw Error('Define project variable first');return simulatedVariables.get(key);},
    movingAverage: mathTools.movingAverage, counterDelta: mathTools.counterDelta,
    energyFromPower: mathTools.energyFromPower, resetCalculation: mathTools.resetCalculation,
    async callEntityAction(action, entity, data = {}) { api.simulateCheckedAction(action, entity, JSON.stringify(data)); toolSnapshots.delete(entity); },
    ...api,
    async defineDataPoint(key,options) {const point=JSON.parse(api.projectService('dataDefine',JSON.stringify([key,options])));simulatedDataPoints.set(key,point);return point.entity_id;},
    async setDataPoint(key,value) {const point=JSON.parse(api.projectService('dataSet',JSON.stringify([key,value])));simulatedDataPoints.set(key,point);return point.value;},
    getDataPoint: key=>simulatedDataPoint(key).value,
    dataPointEntity: key=>simulatedDataPoint(key).entity_id,
    calendarEvents: async(entity,start,end,title='')=>JSON.parse(api.projectService('calendarEvents',JSON.stringify([entity,start instanceof Date?start.getTime():start,end instanceof Date?end.getTime():end,title]))),
    notifyWithActions: async(service,options)=>JSON.parse(api.projectService('notifyWithActions',JSON.stringify([service,options]))),
    setSensorState: async (entity, value) => { api.setSensorState(entity, value); toolSnapshots.delete(entity); return api.readState(entity); },
    setState: async (...args) => api.setState(...args),
    setNumber: async (...args) => api.setNumber(...args),
    setText: async (...args) => api.setText(...args),
    requestScriptMessage, importedControl, importedStateValue, importedEventValue, importedTarget, importedAttribute,
    binaryStatus: stateTools.binaryStatus, entitiesMatch: stateTools.entitiesMatch, forEachEntity: stateTools.forEachEntity, actionAndWait: stateTools.actionAndWait,
    onStateFor: stateTools.onStateFor, onThreshold: stateTools.onThreshold,
    debounce: stateTools.debounce, throttle: stateTools.throttle, cancelGate: stateTools.cancelGate,
    ${guestTimeApi}
    publishMqtt: async (topic, message, retain = false) => report(JSON.stringify({type: 'mqtt', topic, message, retain})),
    notify: async (entity, message, title = '') => report(JSON.stringify({type: 'notify', entity, message, title})),
    async fireEvent(event, data = {}) {
      const encoded = JSON.stringify({type: 'event', event, data});
      report(encoded);
      if (event === 'logic_studio_script_message') {
        if (scriptMessages.length >= 32) throw new Error('Simulated script message limit reached');
        scriptMessages.push(JSON.parse(encoded).data);
      }
    },
    async callAction(action, entity, data) {
      return data === undefined ? api.callAction(action, entity) : api.callAction(action, entity, JSON.stringify(data));
    },
    onState: (entity, callback) => register('state', entity, null, callback),
    onImportedState: (entity, condition, callback) => register('importedState', entity, condition, callback),
    onAttribute: (entity, attribute, callback) => register('attribute', entity, attribute, callback),
    onEvent: (event, callback) => register('event', event, null, callback),
    httpGet(action, callback) {
      checkRestAction(action);
      invoke(callback, {status: 200, data: '{"value":42}', headers: {'content-type': 'application/json'}, error: null});
    },
    importedScriptResponse(action, data, callback) {
      if (!/^script\.[a-z0-9_]+$/.test(action)) throw new Error('HA-Skriptaktion erwartet.');
      report(JSON.stringify({type: 'scriptResponse', action, data}));
      invoke(callback, {});
    },
    httpPost(action, payload, callback) {
      checkRestAction(action);
      const json = typeof payload === 'string' ? JSON.parse(payload) : payload;
      invoke(callback, {status: 200, data: JSON.stringify({value: json?.probe ?? 42}),
        headers: {'content-type': 'application/json'}, error: null});
    },
    history(entity, start, end, mode, step, count, callback) {
      const rows = api.sampleHistory(entity, JSON.stringify([Number(start), Number(end), mode, step, count]));
      invoke(callback, JSON.parse(rows));
    },
    schedule(schedule, callback) {
      const source = JSON.stringify(schedule);
      api.validateSchedule(source);
      register('schedule', source, null, callback);
    },
    namedSchedule(name, cron, callback) {
      if (typeof name !== 'string' || !name.trim() || name.length > 128 || typeof callback !== 'function' ||
          (!namedSchedules.has(name) && namedSchedules.size >= 32)) throw new Error('Ungültiger benannter Zeitplan.');
      api.validateCron(cron);
      namedSchedules.set(name, callback);
    },
    stopSchedule: name => namedSchedules.delete(name),
    onSun: (event, callback, offset = 0) => register('sun', event, offset, callback),
    scheduleFromDateTime: (entity, callback) => register('datetime', entity, null, callback),
    timeout: (name, delay, callback) => timer(name, delay, callback, false),
    pause: delay => new Promise(resolve => timer(Symbol(), delay, resolve, false)),
    interval: (name, delay, callback) => timer(name, delay, callback, true),
    cancelTimer: (name, repeat) => (repeat === undefined || timers.get(name)?.repeat === repeat) && timers.delete(name),
    timerReference: (name, repeat) => timers.get(name)?.repeat === repeat ? name : null,
  });
  globalThis.ha = ha;
  globalThis.getState = ha.getState;
  globalThis.setState = ha.setState;
  globalThis.log = value => ha.log(String(value));
  delete globalThis.reportSimulatedEvent;
  invoke(run);
  for (let flush = 0; flush < 8; flush++) await Promise.resolve();
  for (const subscription of stateTools.subscriptions()) {
    const values = subscription.kind === 'stable'
      ? [subscription.expected === 'on' ? 'off' : 'on', subscription.expected]
      : subscription.direction === 'above'
        ? [String(subscription.threshold - subscription.hysteresis - 1), String(subscription.threshold + 1)]
        : [String(subscription.threshold + subscription.hysteresis + 1), String(subscription.threshold - 1)];
    for (const value of values) {
      const entity = subscription.entity, previous = readToolState(entity), current = {state: value, attributes: previous?.attributes ?? {}};
      toolSnapshots.set(entity, current);
      report(JSON.stringify({type: 'simulated-state-tool', entity, state: value}));
      stateTools.dispatch({type: 'state', entity, previous, current});
    }
  }
  for (const [name, callback] of [...namedSchedules]) {
    if (namedSchedules.get(name) !== callback) continue;
    report(JSON.stringify({type: 'simulated-event', event: 'schedule', target: name}));
    invoke(callback);
  }
  for (const {type, target, attribute, callback} of handlers.slice()) {
    if (type === 'event' && target === 'logic_studio_script_message') continue;
    report(JSON.stringify({type: 'simulated-event', event: type, target, attribute}));
    if (type === 'state') {
      invoke(callback, {type: 'state', entity: target, previous: {state: 'off'}, current: {state: 'on'}});
    } else if (type === 'importedState') {
      const state = ha.readState(target);
      const numeric = (state.trim() !== '' && Number.isFinite(Number(state))) ||
        (state === 'unknown' && /^(sensor|number|input_number)\./.test(target));
      const binary = /^(on|off)$/.test(state) ||
        (state === 'unknown' && /^(binary_sensor|switch|light|fan|input_boolean)\./.test(target));
      const samples = numeric ? [['20', '21'], ['21', '20'], ['21', '21']] :
        binary ? [['off', 'on'], ['on', 'off'], ['on', 'on']] :
        [['off', 'on'], ['on', 'off'], ['on', 'on'], ['20', '21'], ['21', '20'], ['21', '21']];
      for (const [previous, current] of samples) {
        const event = {type: 'state', entity: target, previous: {state: previous}, current: {state: current}};
        if (importedTriggerMatches(event, attribute)) invoke(callback, event);
      }
    } else if (type === 'attribute') {
      invoke(callback, {type: 'state', entity: target, previous: {attributes: {[attribute]: 0}},
        current: {attributes: {[attribute]: 1}}});
    } else {
      invoke(callback);
    }
  }
  for (const data of scriptMessages) {
    for (const {type, target, callback} of handlers.slice()) {
      if (type === 'event' && target === 'logic_studio_script_message') invoke(callback, data);
    }
    await Promise.resolve();
  }
  for (let steps = 0; timers.size || Number.isFinite(stateTools.nextDue()); steps++) {
    if (steps >= 64) throw new Error('Simulated timer limit reached');
    const entry = timers.size ? [...timers].reduce((a, b) => a[1].at <= b[1].at ? a : b) : null;
    const due = Math.min(entry?.[1].at ?? Infinity, stateTools.nextDue());
    now = Math.max(now, due);
    stateTools.tick();
    if (entry && entry[1].at <= now) {
      const [name, next] = entry;
      if (--next.remaining === 0) timers.delete(name);
      else next.at += next.delay;
      if (typeof name === 'string') report(JSON.stringify({type: 'simulated-timer', name, elapsedMs: now}));
      invoke(next.callback);
    }
    for (let flush = 0; flush < 8; flush++) await Promise.resolve();
  }
})
`;
