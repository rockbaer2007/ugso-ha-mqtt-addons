import {getQuickJS, shouldInterruptAfterDeadline} from 'quickjs-emscripten';
import {connectHomeAssistant} from './ha-connection.mjs';
import {importedNamedScheduleMatcher, dateTimeSchedule, scheduleClock, scheduleMatcher, sunSchedule} from './live-schedule.mjs';
import {guestTimeApi, sunTimeAttributes, timeOperations} from './ha-time.mjs';
import {importedSystem} from './imported-system.mjs';
import {scriptRequests} from './script-requests.mjs';
import {prepareSource} from './source-errors.mjs';
import {stateToolsSource} from './state-tools.mjs';
import {valueToolsSource} from './value-tools.mjs';
import {mathToolsSource} from './math-tools.mjs';
import {textTemplateSource} from '../web/text-template.js';
import {temperatureSource} from '../web/selection-colour.js';
import {createProjectData} from './project-data.mjs';
import {createProjectVariables,variableValue} from './project-variables.mjs';
import {timerDuration} from './timer-duration.mjs';

function report(type, text = '', line) {
  process.stdout.write(JSON.stringify({type, text: text.slice(0, 1000), line}) + '\n');
}

try {
  const {source, language, homeAssistant, libraries, projectData} = JSON.parse(await readInput());
  const dataPoints = projectData && homeAssistant ? await createProjectData({...projectData,config:homeAssistant}) : null;
  const variables = await createProjectVariables(projectData ? {...projectData,file:projectData.file+'.variables'} : undefined);
  const project = await prepareSource(source, language, libraries);
  const engine = await getQuickJS();
  const runtime = engine.newRuntime();
  runtime.setMemoryLimit(16 * 1024 * 1024);
  runtime.setMaxStackSize(256 * 1024);
  const vm = runtime.newContext();
  // HA event data is passed as JSON, separate from the project source.
  const scheduled = new Map();
  let historyRequests = 0;
  let httpRequests = 0;
  let ticker;
  let failed = false;
  let guestReady = false;
  function fail(error) {
    if (failed) return;
    failed = true;
    clearInterval(ticker);
    report('error', error.message, error.line);
    process.exitCode = 1;
    setImmediate(() => process.exit(1));
  }
  function dispatch(event) {
    if (failed) return;
    try { evaluate(`studioDispatch(JSON.parse(${JSON.stringify(JSON.stringify(event))}))`); }
    catch (error) { fail(error); }
  }
  const ha = homeAssistant ? await connectHomeAssistant(homeAssistant, dispatch, fail, WebSocket,
    online => {
      report('log', online ? 'HA-Verbindung wiederhergestellt.' : 'HA-Verbindung getrennt. Neuer Versuch folgt.');
      if (guestReady) dispatch({type: 'connection', online});
    }) : null;
  const localTime = scheduleClock(ha?.timezone);
  const time = timeOperations(ha?.timezone);
  function evaluate(code, file = 'studio-runtime.js') {
    runtime.setInterruptHandler(shouldInterruptAfterDeadline(Date.now() + 500));
    const result = vm.evalCode(code, file);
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
    if (runtime.hasPendingJob()) throw new Error('Zu viele ausstehende JavaScript-Jobs.');
  }
  let windowStart = Date.now(), messages = 0;
  const logger = vm.newFunction('report', value => {
    if (Date.now() - windowStart >= 1000) { windowStart = Date.now(); messages = 0; }
    if (++messages <= 20) report('log', vm.getString(value));
  });
  vm.setProp(vm.global, 'runtimeLog', logger);
  logger.dispose();
  const bridge = vm.newFunction('bridge', (command, payload) => {
    if (vm.typeof(command) !== 'string' || vm.typeof(payload) !== 'string') throw new Error('Ungültige HA-Anfrage.');
    const text = vm.getString(payload);
    if (Buffer.byteLength(text) > 48_000) throw new Error('HA-Anfrage zu groß.');
    const args = JSON.parse(text);
    const operation = vm.getString(command);
    if (operation === 'projectError') {
      fail(project.error(args[0], args[1]));
      return vm.undefined;
    }
    if (operation === 'astroTime') {
      const [event, offset] = args;
      const attribute = Object.hasOwn(sunTimeAttributes, event) && sunTimeAttributes[event];
      const ms = attribute && ha ? Date.parse(ha.state('sun.sun')?.attributes?.[attribute]) : NaN;
      if (!Number.isFinite(ms) || !Number.isFinite(offset) || Math.abs(offset) > 1440) {
        throw new Error('Sonnenzeit aus sun.sun nicht verfügbar / Sun time unavailable.');
      }
      return vm.newString(String(ms + offset * 60_000));
    }
    if (operation === 'time') return vm.newString(JSON.stringify(time(...args)));
    if (operation === 'schedule') {
      if (scheduled.size >= 32) throw new Error('Maximal 32 Zeitpläne pro Skript.');
      const matches = scheduleMatcher(args[1]);
      scheduled.set(args[0], (_now, _previous, local, date) => matches(local, date));
      return vm.undefined;
    }
    if (operation === 'namedSchedule') {
      const [name, cron] = args;
      if (!scheduled.has(name) && scheduled.size >= 32) throw new Error('Maximal 32 Zeitpläne pro Skript.');
      const matches = importedNamedScheduleMatcher(cron);
      scheduled.set(name, (_now, _previous, local, date) => matches(local, date));
      return vm.undefined;
    }
    if (operation === 'stopSchedule') {
      scheduled.delete(args[0]);
      return vm.undefined;
    }
    if (operation === 'variableDefine' || operation === 'variableSet') {
      const [id,...data] = args;
      if (httpRequests >= 4) throw Error('At most four project service requests');
      httpRequests++;
      Promise.resolve().then(() => operation === 'variableDefine' ? variables.define(...data) : variables.set(...data))
        .then(state => dispatch({type:'sensorWrite',id,state}),error => dispatch({type:'sensorWrite',id,error:String(error.message ?? error)}))
        .finally(() => {httpRequests--;});
      return vm.undefined;
    }
    if (!ha) throw new Error('Live-HA-Anbindung nur in der Home-Assistant-App verfügbar.');
    if (operation === 'sunSchedule' || operation === 'dateTimeSchedule') {
      if (scheduled.size >= 32) throw new Error('Maximal 32 Zeitpläne pro Skript.');
      const [index, target, offset] = args;
      const entity = operation === 'sunSchedule' ? 'sun.sun' : target;
      if (operation === 'dateTimeSchedule' && (typeof entity !== 'string' || !/^input_datetime\.[a-z0-9_]+$/.test(entity))) {
        throw new Error('input_datetime erwartet.');
      }
      ha.state(entity);
      scheduled.set(index, operation === 'sunSchedule'
        ? sunSchedule(() => ha.state(entity), target, offset, Date.now())
        : dateTimeSchedule(() => ha.state(entity), value => time('convert', [value, 'ms', 'ms'])));
      return vm.undefined;
    }
    if (operation === 'state') {
      const state = ha.state(args[0]);
      return vm.newString(JSON.stringify(state ? {state: state.state, attributes: state.attributes,
        last_updated: state.last_updated, last_changed: state.last_changed} : null));
    }
    if (operation === 'history') {
      if (historyRequests >= 4) throw new Error('Maximal vier gleichzeitige Verlaufsabfragen.');
      const [id, ...query] = args;
      historyRequests++;
      ha.history(...query).then(rows => dispatch({type: 'history', id, rows}), fail)
        .finally(() => { historyRequests--; });
    } else if (operation === 'httpGet' || operation === 'httpPost' || operation === 'scriptResponse') {
      if (httpRequests >= 4) throw new Error('Maximal vier gleichzeitige Anfragen mit Rückgabedaten.');
      const [id, action, payload, urlSuffix] = args;
      if (operation === 'httpPost' && typeof payload !== 'string') throw new Error('HTTP POST benötigt einen JSON-Text.');
      httpRequests++;
      const request = operation === 'scriptResponse' ? ha.scriptResponse(action, payload) :
        ha.httpGet(action, operation === 'httpPost' ? payload : undefined, urlSuffix ?? undefined);
      request
        .then(response => dispatch({type: 'httpGet', id, response}), fail)
        .finally(() => { httpRequests--; });
    } else if (operation === 'event') ha.subscribe(args[0]);
    else if (['dataDefine','dataSet','dataGet','calendarEvents','notifyWithActions','entitiesBy'].includes(operation)) {
      const [id,...data] = args;
      if (httpRequests >= 4) throw Error('At most four project service requests');
      if (operation.startsWith('data') && !dataPoints) throw Error('Project data storage unavailable');
      httpRequests++;
      Promise.resolve().then(async () => {
        if (operation === 'entitiesBy') return ha.entitiesBy(...data);
        if (operation === 'calendarEvents') return ha.calendarEvents(...data);
        if (operation === 'notifyWithActions') return ha.notifyWithActions(...data);
        const result = await (operation === 'dataDefine' ? dataPoints.define(...data) : operation === 'dataSet' ? dataPoints.set(...data) : dataPoints.get(...data));
        if (result.state) ha.confirmManagedState(result.state);
        return {entity_id:result.entity_id,value:result.value};
      }).then(state => dispatch({type:'sensorWrite',id,state}),error => dispatch({type:'sensorWrite',id,error:String(error.message ?? error)}))
        .finally(()=>{httpRequests--;});
    }
    else if (['ready', 'sensorState', 'action', 'actionChecked', 'publishMqtt', 'notify', 'fireEvent'].includes(operation)) {
      const [id, ...data] = args;
      const request = operation === 'ready' ? ha.waitForReady(...data) : operation === 'sensorState' ? ha.setSensorState(...data) :
        operation === 'action' ? ha.call(...data) : operation === 'actionChecked' ? ha.callRecoverable(...data) : ha.sendto(operation, data);
      request.then(state => dispatch({type: 'sensorWrite', id, state: operation === 'sensorState' ? state : undefined}), error => {
        dispatch({type: 'sensorWrite', id, error: error.message});
        if (operation !== 'actionChecked') fail(error);
      });
    }
    else throw new Error('Unbekannte HA-Anfrage.');
    return vm.undefined;
  });
  vm.setProp(vm.global, 'runtimeBridge', bridge);
  bridge.dispose();
  evaluate(project.wrap(`'use strict';
    const {tick, studioDispatch} = ((report, bridge, run) => {
      const timers = new Map();
      const handlers = [];
      const namedSchedules = new Map();
      const historyCallbacks = new Map();
      const httpCallbacks = new Map();
      const sensorCallbacks = new Map();
      const requestHttp = (operation, action, callback, ...data) => {
        if (typeof callback !== 'function') throw new Error('HTTP callback required.');
        const id = ++historyId;
        call(operation, id, action, ...data);
        httpCallbacks.set(id, callback);
      };
      let historyId = 0;
      const call = (operation, ...args) => bridge(operation, JSON.stringify(args));
      const invoke = (callback, ...args) => {
        const result = callback(...args);
        if (result && typeof result.then === 'function') result.catch(error =>
          call('projectError', String(error?.message ?? error).slice(0, 1000), String(error?.stack ?? '').slice(0, 8000)));
        return result;
      };
      const state = entity => JSON.parse(call('state', entity));
      const register = (type, target, attribute, callback) => {
        if (handlers.length >= 32 || typeof callback !== 'function') throw new Error('Ungültiger Auslöser.');
        const index = handlers.length;
        if (type === 'schedule') call('schedule', index, target);
        else if (type === 'sun') call('sunSchedule', index, target, attribute);
        else if (type === 'datetime') call('dateTimeSchedule', index, target);
        else if (type === 'event') call('event', target);
        else call('state', target);
        handlers.push({type, target, attribute, callback});
      };
      function timer(name, delay, callback, repeat) {
        timerDuration(delay, repeat);
        if ((typeof name !== 'symbol' && (typeof name !== 'string' || name.length > 128)) || typeof callback !== 'function' ||
            (!timers.has(name) && timers.size >= 32)) throw new Error('Invalid timer');
        const period = Math.max(50, delay);
        timers.set(name, {due: Date.now() + period, period, callback, repeat});
      }
      const log = value => report(String(value).slice(0, 1000));
      const requestWrite = (operation, ...args) => new Promise((resolve, reject) => {
        if (sensorCallbacks.size >= 4) throw new Error('Maximal vier ausstehende HA-Schreibaufträge.');
        const id = ++historyId;
        sensorCallbacks.set(id, {resolve, reject});
        try { call(operation, id, ...args); }
        catch (error) { sensorCallbacks.delete(id); reject(error); }
      });
      const callAction = (action, entity, data = {}) => requestWrite('action', action, entity, data);
      const localDataPoints = new Map();
      const localVariables = new Map();
      ${variableValue.toString()}
      ${timerDuration.toString()}
      const dataPoint = key => { if (!localDataPoints.has(key)) throw Error('Data point must be defined first'); return localDataPoints.get(key); };
      ${stateToolsSource}
      ${valueToolsSource}
      ${mathToolsSource}
      ${textTemplateSource}
      ${temperatureSource}
      const mathTools = createMathTools({now: () => Date.now()});
      const stateTools = createStateTools({read: state, pause: delay => new Promise(resolve => timer(Symbol(), delay, resolve, false)),
        action: (action, entity, data) => requestWrite('actionChecked', action, entity, data),
        invoke, now: () => Date.now()});
      const timeRequest = (op, args) => JSON.parse(call('time', op, args));
      const astroTimeRequest = (event, offset) => Number(call('astroTime', event, offset));
      ${importedSystem}
      ${scriptRequests}
      const ha = Object.freeze({${guestTimeApi} requestScriptMessage, importedControl, importedStateValue, importedEventValue, importedTarget, importedAttribute, log,
        jsonPath: jsonPathValue,
        templateText,
        temperatureConvert, temperatureClamp,
        async defineVariable(key,initial,persist = true) {variableValue(initial);const value=await requestWrite('variableDefine',key,initial,persist);localVariables.set(key,value);return value;},
        async setVariable(key,value) {variableValue(value);const result=await requestWrite('variableSet',key,value);localVariables.set(key,result);return result;},
        getVariable(key) {if(!localVariables.has(key))throw Error('Define project variable first');return localVariables.get(key);},
        entitiesBy: (kind,target,domain = '') => requestWrite('entitiesBy',kind,target,domain),
        movingAverage: mathTools.movingAverage, counterDelta: mathTools.counterDelta,
        energyFromPower: mathTools.energyFromPower, resetCalculation: mathTools.resetCalculation,
        callEntityAction: (action, entity, data = {}) => requestWrite('actionChecked', action, entity, data),
        binaryStatus: stateTools.binaryStatus, entitiesMatch: stateTools.entitiesMatch, forEachEntity: stateTools.forEachEntity, actionAndWait: stateTools.actionAndWait,
        onStateFor: stateTools.onStateFor, onThreshold: stateTools.onThreshold,
        debounce: stateTools.debounce, throttle: stateTools.throttle, cancelGate: stateTools.cancelGate,
        timeout: (n,d,fn) => timer(n,d,fn,false),
        importedScriptResponse: (action, data, callback) => requestHttp('scriptResponse', action, callback, data),
        pause: delay => new Promise(resolve => timer(Symbol(), delay, resolve, false)),
        publishMqtt: (topic, message, retain = false) => requestWrite('publishMqtt', topic, message, retain),
        notify: (entity, message, title = '') => requestWrite('notify', entity, message, title),
        fireEvent: (name, data = {}) => requestWrite('fireEvent', name, data),
        async defineDataPoint(key,options) {
          const point = await requestWrite('dataDefine',key,options);localDataPoints.set(key,point);return point.entity_id;
        },
        async setDataPoint(key,value) {
          const point = await requestWrite('dataSet',key,value);localDataPoints.set(key,point);return point.value;
        },
        getDataPoint: key => dataPoint(key).value,
        dataPointEntity: key => dataPoint(key).entity_id,
        calendarEvents: (entity,start,end,title = '') => requestWrite('calendarEvents',entity,start instanceof Date?start.getTime():start,end instanceof Date?end.getTime():end,title),
        notifyWithActions: (service,options) => requestWrite('notifyWithActions',service,options),
        interval: (n,d,fn) => timer(n,d,fn,true),
        cancelTimer: (name, repeat) => (repeat === undefined || timers.get(name)?.repeat === repeat) && timers.delete(name),
        timerReference: (name, repeat) => timers.get(name)?.repeat === repeat ? name : null,
        readState: entity => state(entity)?.state ?? 'unknown',
        stateSnapshot: entity => call('state', entity),
        readAttribute: (entity, name) => state(entity)?.attributes?.[name] ?? null,
        getState: entity => {
          const value = state(entity)?.state;
          return value == null ? null : {val: value === 'on' ? true : value === 'off' ? false : value};
        },
        setState: (entity, value) => {
          if (typeof value !== 'boolean') throw new Error('setState erwartet true oder false.');
          return callAction(entity.split('.')[0] + '.turn_' + (value ? 'on' : 'off'), entity);
        },
        setSensorState: (entity, value) => requestWrite('sensorState', entity, value),
        waitForReady: (entities = []) => requestWrite('ready', entities),
        setNumber: (entity, value) => callAction('input_number.set_value', entity, {value}),
        setText: (entity, value) => callAction('input_text.set_value', entity, {value}), callAction,
        onState: (entity, callback) => register('state', entity, null, callback),
        onImportedState: (entity, condition, callback) => register('importedState', entity, condition, callback),
        onAttribute: (entity, key, callback) => register('attribute', entity, key, callback),
        onEvent: (name, callback) => register('event', name, null, callback),
        history(entity, start, end, mode, step, count, callback) {
          const id = ++historyId;
          call('history', id, entity, Number(start), Number(end), mode, step, count);
          historyCallbacks.set(id, callback);
        },
        httpGet: (action, callback, urlSuffix) => requestHttp('httpGet', action, callback, null, urlSuffix),
        httpPost: (action, payload, callback, urlSuffix) => requestHttp('httpPost', action, callback,
          JSON.stringify(typeof payload === 'string' ? JSON.parse(payload) : payload), urlSuffix),
        schedule: (pattern, callback) => register('schedule', pattern, null, callback),
        namedSchedule(name, cron, callback) {
          if (typeof name !== 'string' || !name.trim() || name.length > 128 || typeof callback !== 'function') throw new Error('Ungültiger benannter Zeitplan.');
          call('namedSchedule', name, cron);
          namedSchedules.set(name, callback);
        },
        stopSchedule(name) {
          call('stopSchedule', name);
          namedSchedules.delete(name);
        },
        onSun: (event, callback, offset = 0) => register('sun', event, offset, callback),
        scheduleFromDateTime: (entity, callback) => register('datetime', entity, null, callback)});
      delete globalThis.runtimeLog;
      delete globalThis.runtimeBridge;
      globalThis.getState = ha.getState;
      globalThis.setState = ha.setState;
      invoke(run, ha, log);
      const tick = now => {
        stateTools.tick();
        for (const [name, item] of [...timers]) {
          if (item.due > now || timers.get(name) !== item) continue;
          if (item.repeat) item.due = now + item.period;
          else timers.delete(name);
          invoke(item.callback);
        }
      };
      const studioDispatch = event => {
        if (event.type === 'connection') { stateTools.connection(event.online); mathTools.connection(event.online); return; }
        stateTools.dispatch(event);
        if (event.type === 'sensorWrite') {
          const pending = sensorCallbacks.get(event.id);
          sensorCallbacks.delete(event.id);
          if (pending) event.error ? pending.reject(new Error(event.error)) : pending.resolve(event.state);
          return;
        }
        if (event.type === 'httpGet') {
          const callback = httpCallbacks.get(event.id);
          httpCallbacks.delete(event.id);
          if (callback) invoke(callback, event.response);
          return;
        }
        if (event.type === 'history') {
          const callback = historyCallbacks.get(event.id);
          historyCallbacks.delete(event.id);
          if (callback) invoke(callback, event.rows);
          return;
        }
        if (event.type === 'schedule') {
          const callback = typeof event.index === 'string' ? namedSchedules.get(event.index) : handlers[event.index]?.callback;
          if (callback) invoke(callback, event);
          return;
        }
        for (const {type, target, attribute, callback} of handlers.slice()) {
          if (type === 'event' && event.type === 'event' && target === event.name) invoke(callback, event.data);
          if (event.type !== 'state' || target !== event.entity) continue;
          if (type === 'state' && event.previous?.state !== event.current?.state) invoke(callback, event);
          if (type === 'importedState' && importedTriggerMatches(event, attribute)) invoke(callback, event);
          if (type === 'attribute' && JSON.stringify(event.previous?.attributes?.[attribute]) !==
              JSON.stringify(event.current?.attributes?.[attribute])) invoke(callback, event);
        }
      };
      return {tick, studioDispatch};
    })(runtimeLog, runtimeBridge, async (ha, log) => {\n`, '\n});'), project.file);
  if (!failed) {
    guestReady = true;
    if (ha && !ha.connected()) dispatch({type: 'connection', online: false});
    ha?.start();
    report('running');
  }
  // A started project stays loaded until stopped, even when it has no timers.
  let previousSecond = Math.floor(Date.now() / 1000);
  let previousScheduleCheck = Date.now();
  ticker = setInterval(() => {
    try {
      const now = Date.now();
      if (ha && !ha.connected()) {
        previousSecond = Math.floor(now / 1000);
        previousScheduleCheck = now;
        return;
      }
      evaluate(`tick(${now})`);
      const second = Math.floor(now / 1000);
      if (second <= previousSecond) return;
      previousSecond = second;
      if (!scheduled.size) return;
      const local = localTime(now);
      const date = time('current', ['day']);
      for (const [index, matches] of [...scheduled]) {
        if (scheduled.get(index) !== matches) continue;
        if (matches(now, previousScheduleCheck, local, date)) dispatch({type: 'schedule', index, time: local.clock, weekday: local.weekday});
      }
      previousScheduleCheck = now;
    } catch (error) { fail(error); }
  }, 50);
} catch (error) {
  for (const item of error.diagnostics ?? [error]) report('error', item.message, item.line);
  process.exit(1);
}

async function readInput() {
  const chunks = [];
  let size = 0;
  for await (const chunk of process.stdin) {
    size += chunk.length;
    if (size > 400_000) throw new Error('Input too large');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}
