import {historyRange, historyRows} from './history.mjs';
import {runtimePermissions} from './permissions.mjs';
import {createSensorStateWriter} from './sensor-state.mjs';
import {waitForHomeAssistant} from './ha-ready.mjs';
import {createNotificationRequests, readCalendar} from './ha-project-services.mjs';
import {readEntitySelection} from './entity-selection.mjs';

const endpoint = 'ws://supervisor/core/websocket';
const entityPattern = /^[a-z][a-z0-9_]*\.[a-z0-9_]+$/;
const eventPattern = /^[a-z][a-z0-9_]{0,127}$/;
const switches = ['input_boolean', 'switch', 'light', 'fan'];
const actions = new Map([
  ...switches.map(domain => [domain, ['turn_on', 'turn_off', 'toggle']]),
  ['input_number', ['set_value']], ['input_text', ['set_value']],
  ['input_select', ['select_option']], ['button', ['press']], ['input_button', ['press']],
  ['script', ['turn_on', 'turn_off']],
  ['automation', ['turn_on', 'turn_off', 'trigger']],
]);
export const supportedActions = [...actions].flatMap(([domain, services]) => services.map(service => domain + '.' + service));

export function scriptResponseCommand(action, data, writable) {
  if (typeof action !== 'string' || !/^script\.[a-z0-9_]+$/.test(action) ||
      ['script.turn_on', 'script.turn_off', 'script.toggle', 'script.reload'].includes(action) || !writable.has(action)) {
    throw new Error('HA-Skriptaktion für Rückgabedaten nicht freigegeben: ' + action);
  }
  const forbidden = new Set(['entity_id', 'device_id', 'area_id', 'floor_id', 'label_id', 'target', '__proto__', 'constructor', 'prototype']);
  if (!data || typeof data !== 'object' || Array.isArray(data) ||
      Object.keys(data).some(key => forbidden.has(key)) || Buffer.byteLength(JSON.stringify(data)) > 65536) {
    throw new Error('Ungültige Parameter für HA-Skriptaktion.');
  }
  return {type: 'call_service', domain: 'script', service: action.slice(7), return_response: true, service_data: data};
}

export function actionCommand(action, entity, data, writable) {
  if (!entityPattern.test(entity) || !writable.has(entity)) throw new Error('HA-Ziel nicht für Aktionen freigegeben: ' + entity);
  const [domain, service, extra] = action.split('.');
  if (extra !== undefined || domain !== entity.split('.')[0] || !actions.get(domain)?.includes(service)) {
    throw new Error('HA-Aktion nicht unterstützt: ' + action);
  }
  const forbidden = ['entity_id', 'device_id', 'area_id', 'floor_id', 'label_id', 'target'];
  if (!data || typeof data !== 'object' || Array.isArray(data) || forbidden.some(key => Object.hasOwn(data, key))) {
    throw new Error('Aktionsdaten dürfen keine zusätzlichen Ziele enthalten.');
  }
  return {type: 'call_service', domain, service, target: {entity_id: entity}, service_data: data};
}

export function sendtoCommand(operation, args, {mqttTopics, writeTargets, permittedEvents}) {
  const [target, message, option] = args;
  if (operation === 'publishMqtt') {
    if (typeof target !== 'string' || !mqttTopics.has(target) || /[+#\0]/.test(target)) throw new Error('MQTT-Topic nicht freigegeben.');
    if (typeof message !== 'string' || typeof option !== 'boolean') throw new Error('MQTT-Nachricht oder Retain ungültig.');
    return {type: 'call_service', domain: 'mqtt', service: 'publish', service_data: {topic: target, payload: message, retain: option}};
  }
  if (operation === 'notify') {
    if (typeof target !== 'string' || !target.startsWith('notify.') || !writeTargets.has(target)) throw new Error('HA-Benachrichtigungsempfänger nicht freigegeben.');
    if (typeof message !== 'string' || typeof option !== 'string') throw new Error('HA-Benachrichtigung ungültig.');
    return {type: 'call_service', domain: 'notify', service: 'send_message', target: {entity_id: target},
      service_data: {message, ...(option ? {title: option} : {})}};
  }
  if (operation !== 'fireEvent' || typeof target !== 'string' || !target.startsWith('logic_studio_') ||
      !eventPattern.test(target) || !permittedEvents.has(target)) throw new Error('HA-Ereignis nicht zum Senden freigegeben.');
  if (!message || typeof message !== 'object' || Array.isArray(message)) throw new Error('Ereignisdaten müssen ein Objekt sein.');
  return {type: 'fire_event', event_type: target, event_data: message};
}

async function openHomeAssistant(config, dispatch, fail, disconnected, Socket) {
  const {token} = config;
  const shared = config.shared;
  if (shared && (!Number.isInteger(shared.port) || shared.port < 1 || shared.port > 65535 || typeof shared.secret !== 'string' || shared.secret.length < 32)) throw Error('Ungültige zentrale HA-Verbindung.');
  const socket = new Socket(shared ? `ws://127.0.0.1:${shared.port}` : endpoint);
  const {readable: allowed, events: permittedEvents, writable: writeTargets, mqttTopics} = runtimePermissions(config);
  const sendtoPermissions = {mqttTopics, writeTargets, permittedEvents};
  const states = new Map();
  const pending = new Map();
  const subscriptions = new Map();
  const initialChanges = new Map();
  let serial = 0, closed = false, live = false, ready = false;
  const abort = error => {
    if (closed) return;
    closed = true;
    for (const request of pending.values()) {
      clearTimeout(request.timeout);
      request.reject(error);
    }
    pending.clear();
    if (ready) disconnected(error);
    socket.close();
  };
  const authenticated = new Promise((resolve, reject) => {
    const rejectConnection = () => reject(new Error('HA-WebSocket nicht verfügbar.'));
    socket.addEventListener('error', rejectConnection, {once: true});
    socket.addEventListener('close', rejectConnection, {once: true});
    socket.addEventListener('message', message => {
      try {
        const reply = JSON.parse(message.data);
        if (reply.type === 'auth_required') socket.send(JSON.stringify({type: 'auth', access_token: shared ? shared.secret : token}));
        else if (reply.type === 'auth_ok') resolve();
        else if (reply.type === 'auth_invalid') reject(new Error('HA-WebSocket-Anmeldung abgelehnt.'));
      } catch { rejectConnection(); }
    });
  });
  function send(command) {
    if (closed || pending.size >= 32) throw new Error('HA-Verbindung getrennt oder zu viele offene Anfragen.');
    const id = ++serial;
    const promise = new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        abort(new Error('Zeitlimit für HA-Anfrage.'));
      }, 8000);
      pending.set(id, {resolve, reject, timeout});
      try { socket.send(JSON.stringify({...command, id})); }
      catch (error) { abort(error); }
    });
    return promise;
  }
  socket.addEventListener('close', () => abort(new Error('HA-WebSocket wurde getrennt.')));
  socket.addEventListener('error', () => abort(new Error('Fehler am HA-WebSocket.')));
  socket.addEventListener('message', message => {
    try {
      const reply = JSON.parse(message.data);
      if (reply.type === 'result' && pending.has(reply.id)) {
        const request = pending.get(reply.id);
        pending.delete(reply.id);
        clearTimeout(request.timeout);
        if (reply.success) request.resolve(reply.result);
        else request.reject(Object.assign(new Error(reply.error?.message || 'HA-Anfrage fehlgeschlagen.'), {
          translationDomain: reply.error?.translation_domain, translationKey: reply.error?.translation_key,
        }));
      }
      if (reply.type !== 'event') return;
      const {event_type: type, data} = reply.event;
      if (type === 'state_changed') {
        if (allowed.has(data?.entity_id)) {
          const change = {entity: data.entity_id, previous: data.old_state ?? null, current: data.new_state ?? null};
          if (change.current) states.set(change.entity, change.current);
          else states.delete(change.entity);
          if (!live) initialChanges.set(change.entity, change.current);
          else dispatch({type: 'state', ...change});
        }
      } else if (live && subscriptions.has(type) && permittedEvents.has(type)) dispatch({type: 'event', name: type, data});
    } catch (error) { abort(error); }
  });
  let authTimeout;
  try {
    await Promise.race([authenticated, new Promise((_, reject) => {
      authTimeout = setTimeout(() => reject(new Error('Zeitlimit für HA-WebSocket-Anmeldung.')), shared ? 65000 : 8000);
    })]);
    const config = await send({type: 'get_config'});
    if (allowed.all || allowed.size) {
      await send({type: 'subscribe_events', event_type: 'state_changed'});
      for (const state of await send({type: 'get_states'})) {
        if (allowed.has(state.entity_id) && !initialChanges.has(state.entity_id)) states.set(state.entity_id, state);
      }
    }
    initialChanges.clear();
    if (closed) throw new Error('HA-WebSocket wurde getrennt.');
    ready = true;
    return {
      timezone: config.time_zone,
      coreStatus: async () => (await send({type: 'get_config'})).state,
      connected: () => !closed,
      close: abort,
      snapshot: () => new Map(states),
      confirmState(entity, before, confirmed) {
        // Never replace a newer state_changed event with an older HTTP response.
        if (allowed.has(entity) && (states.get(entity) ?? null) === before) states.set(entity, confirmed);
      },
      start: () => { live = true; },
      state(entity) {
        if (!allowed.has(entity)) throw new Error('HA-Entität nicht freigegeben: ' + entity);
        return states.get(entity) ?? null;
      },
      async history(entity, start, end, mode, step, count) {
        if (typeof entity !== 'string' || !allowed.has(entity)) throw new Error('HA-Entität nicht freigegeben: ' + entity);
        const range = historyRange(start, end, mode, step, count);
        const result = await send({type: 'history/history_during_period', entity_ids: [entity],
          start_time: new Date(start).toISOString(), end_time: new Date(end).toISOString(),
          include_start_time_state: false, significant_changes_only: false, no_attributes: true});
        return historyRows(result?.[entity] ?? [], range);
      },
      async scriptResponse(action, data) {
        const result = await send(scriptResponseCommand(action, data, writeTargets));
        const response = result?.response ?? null;
        if (Buffer.byteLength(JSON.stringify(response)) > 262144) throw new Error('HA-Skriptantwort zu groß.');
        return response;
      },
      async httpGet(action, payload, urlSuffix) {
        if (typeof action !== 'string' || !/^rest_command\.[a-z0-9_]+$/.test(action) ||
            action === 'rest_command.reload' || !writeTargets.has(action)) {
          throw new Error('REST-Befehl nicht freigegeben: ' + action);
        }
        if (urlSuffix !== undefined && (typeof urlSuffix !== 'string' || Buffer.byteLength(urlSuffix) > 2048 ||
            /[\u0000-\u001f\u007f]/.test(urlSuffix))) {
          throw new Error('Ungültiger variabler HTTP-URL-Teil.');
        }
        const serviceData = {
          ...(payload === undefined ? {} : {payload}),
          ...(urlSuffix === undefined ? {} : {url_suffix: urlSuffix}),
        };
        let result;
        try {
          result = await send({type: 'call_service', domain: 'rest_command',
            service: action.slice('rest_command.'.length), return_response: true,
            ...(Object.keys(serviceData).length ? {service_data: serviceData} : {})});
        } catch (error) {
          if (error.translationDomain !== 'rest_command') throw error;
          const messages = {
            client_error: 'HTTP-Verbindungsfehler.',
            timeout: 'HTTP-Zeitlimit überschritten.',
            decoding_error: 'Ungültige JSON-Antwort. Home Assistant konnte die Antwort nicht als JSON lesen.',
          };
          if (!Object.hasOwn(messages, error.translationKey)) throw error;
          return {status: null, data: null, headers: {}, error: messages[error.translationKey]};
        }
        const {status, content, headers = {}} = result?.response ?? {};
        const data = typeof content === 'string' ? content : JSON.stringify(content ?? null);
        const responseHeaders = Object.fromEntries(Object.entries(headers ?? {})
          .filter(([, value]) => typeof value === 'string')
          .map(([name, value]) => [name.toLowerCase(), value]));
        if (!Number.isInteger(status) || Buffer.byteLength(data) > 262144 ||
            Buffer.byteLength(JSON.stringify(responseHeaders)) > 65536) {
          throw new Error('Ungültige oder zu große HTTP-Antwort.');
        }
        const contentType = responseHeaders['content-type']?.split(';', 1)[0].trim().toLowerCase();
        const jsonString = typeof content === 'string' && contentType === 'application/json';
        return {status, data, headers: responseHeaders, ...(jsonString ? {jsonString} : {}),
          error: status >= 200 && status < 300 ? null : 'HTTP ' + status};
      },
      subscribe(type) {
        if (!eventPattern.test(type) || type === 'state_changed' || !permittedEvents.has(type)) {
          throw new Error('HA-Ereignis nicht freigegeben: ' + type);
        }
        if (!subscriptions.has(type)) {
          const request = send({type: 'subscribe_events', event_type: type});
          subscriptions.set(type, request);
          return request.catch(error => { if (!closed) throw error; });
        }
        return subscriptions.get(type);
      },
      call(action, entity, data) {
        const request = send(actionCommand(action, entity, data, writeTargets));
        request.catch(error => { if (!closed) fail(error); });
        return request;
      },
      // Same target/action validation; the checked-wait block owns its error branch.
      callRecoverable(action, entity, data) {
        return send(actionCommand(action, entity, data, writeTargets));
      },
      mobileNotify(service,data) {
        if (!/^notify\.mobile_app_[a-z0-9_]+$/.test(service) || !writeTargets.has(service) || !permittedEvents.has('mobile_app_notification_action')) throw Error('Notification permission required');
        return send({type:'call_service',domain:'notify',service:service.slice(7),service_data:data});
      },
      sendto(operation, args) {
        const request = send(sendtoCommand(operation, args, sendtoPermissions));
        request.catch(error => { if (!closed) fail(error); });
        return request;
      },
    };
  } catch (error) {
    abort(error);
    throw error;
  } finally { clearTimeout(authTimeout); }
}

export async function connectHomeAssistant(config, dispatch, fail, Socket = WebSocket, connectionChanged = () => {}) {
  const writeSensorState = createSensorStateWriter(config);
  const subscriptions = new Set();
  const {readable: entities, events: permittedEvents} = runtimePermissions(config);
  let current, previous, started = false, reconnecting = false, disposed = false;
  const active = () => { if (disposed) throw Error('Runtime stopped'); };
  const guarded = async request => { active(); const result = await request(); active(); return result; };
  const notifications = createNotificationRequests(config, {
    subscribe: async type => {
      if (!current) throw Error('HA disconnected');
      subscriptions.add(type);
      await current.subscribe(type);
    },
    send: (service,data) => {
      if (!current) throw Error('HA disconnected');
      return current.mobileNotify(service,data);
    },
  });
  const open = () => openHomeAssistant(config, event => { if (!disposed) { notifications.dispatch(event);dispatch(event); } },
    error => { if (!disposed) fail(error); }, lost, Socket);
  async function lost(error) {
    if (disposed) return;
    notifications.disconnect();
    if (current) previous = current.snapshot();
    current = undefined;
    if (reconnecting) return;
    reconnecting = true;
    connectionChanged(false, error);
    for (let delay = 1000; ; delay = Math.min(delay * 2, 30000)) {
      await new Promise(resolve => setTimeout(resolve, delay));
      if (disposed) return;
      let candidate;
      try {
        candidate = await open();
        if (disposed) { candidate.close(new Error('Runtime stopped')); return; }
        for (const type of subscriptions) {
          await candidate.subscribe(type);
          if (disposed) { candidate.close(new Error('Runtime stopped')); return; }
        }
        if (disposed) { candidate.close(new Error('Runtime stopped')); return; }
        if (!candidate.connected()) continue;
      } catch (error) {
        candidate?.close(error);
        continue;
      }
      current = candidate;
      reconnecting = false;
      if (started) current.start();
      const before = previous;
      previous = undefined;
      connectionChanged(true);
      for (const entity of new Set([...(before?.keys() ?? []), ...(current?.snapshot().keys() ?? [])])) {
        const oldState = before?.get(entity) ?? null;
        const newState = current?.state(entity) ?? null;
        if (started && current && JSON.stringify(oldState) !== JSON.stringify(newState)) {
          dispatch({type: 'state', entity, previous: oldState, current: newState});
        }
      }
      return;
    }
  }
  for (let attempt = 0; ; attempt++) {
    try {
      current = await open();
      break;
    } catch (error) {
      if (!config.shared && (!config.startupRetry || attempt >= 9)) throw error;
      await new Promise(resolve => setTimeout(resolve, Math.min(1000 * 2 ** attempt, 15000)));
    }
  }
  return {
    close() { disposed = true; notifications.disconnect(); current?.close(new Error('Runtime stopped')); current = undefined; },
    waitForReady: (ids = []) => waitForHomeAssistant({connected: () => Boolean(current?.connected()),
      status: () => current?.coreStatus(), state: id => current?.state(id)}, ids),
    coreStatus: () => current?.coreStatus(),
    timezone: current.timezone,
    connected: () => Boolean(current?.connected()),
    start() { active(); started = true; current?.start(); },
    state(entity) {
      if (!entities.has(entity)) throw new Error('HA-Entität nicht freigegeben: ' + entity);
      return current?.state(entity) ?? null;
    },
    subscribe(type) {
      active();
      if (!eventPattern.test(type) || type === 'state_changed' || !permittedEvents.has(type)) {
        throw new Error('HA-Ereignis nicht freigegeben: ' + type);
      }
      subscriptions.add(type);
      current?.subscribe(type)?.catch(error => { if (!disposed) fail(error); });
    },
    call(...args) { if (!current) throw new Error('HA-Verbindung getrennt.'); return current.call(...args); },
    callRecoverable(...args) { if (!current) throw new Error('HA-Verbindung getrennt.'); return current.callRecoverable(...args); },
    async setSensorState(entity, value) {
      if (!current) throw new Error('HA-Verbindung getrennt.');
      const connection = current;
      const before = connection.state(entity);
      const confirmed = await writeSensorState(entity, value);
      active();
      if (current === connection) connection.confirmState(entity, before, confirmed);
      return confirmed.state;
    },
    sendto(...args) { if (!current) throw new Error('HA-Verbindung getrennt.'); return current.sendto(...args); },
    notifyWithActions: (...args) => guarded(() => notifications.notify(...args)),
    calendarEvents: (...args) => guarded(() => readCalendar(config,...args)),
    entitiesBy: (...args) => guarded(() => readEntitySelection(config,...args)),
    confirmManagedState(confirmed) {
      if (!current) throw Error('HA disconnected');
      const before=current.state(confirmed.entity_id);
      if (before?.last_updated && confirmed.last_updated && Date.parse(before.last_updated)>Date.parse(confirmed.last_updated)) return;
      current.confirmState(confirmed.entity_id,before,confirmed);
    },
    async scriptResponse(action, data) {
      if (!current) throw new Error('HA-Verbindung getrennt.');
      const connection = current;
      return guarded(() => connection.scriptResponse(action, data));
    },
    async httpGet(action, payload, urlSuffix) {
      if (!current) throw new Error('HA-Verbindung getrennt.');
      const connection = current;
      return guarded(() => connection.httpGet(action, payload, urlSuffix));
    },
    async history(...args) {
      const connection = current;
      if (!connection) return [];
      try { return await connection.history(...args); }
      catch (error) { if (current !== connection) return []; throw error; }
    },
  };
}
