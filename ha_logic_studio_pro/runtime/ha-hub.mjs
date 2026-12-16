import {timingSafeEqual} from 'node:crypto';
import {WebSocketServer} from 'ws';
import {runtimePermissions} from './permissions.mjs';
import {actionCommand, sendtoCommand, scriptResponseCommand} from './ha-connection.mjs';
import {sensorStateEvent} from './sensor-state.mjs';

// App-internal only: the existing project adapters keep their validation and
// isolated execution contexts, but share one upstream socket and state cache.
export async function createHAHub(config, {port = 0, secret, Socket = WebSocket,
  endpoint = 'ws://supervisor/core/websocket', pollMs = 1000, retryMs = 1000,
  report = () => {}} = {}) {
  if (typeof secret !== 'string' || secret.length < 32) throw Error('Invalid internal HA capability');
  const permissions = runtimePermissions(config);
  const server = new WebSocketServer({host: '127.0.0.1', port, maxPayload: 300000, perMessageDeflate: false});
  await new Promise((resolve, reject) => { server.once('listening', resolve); server.once('error', reject); });
  const clients = new Set(), states = new Map(), pending = new Map(), events = new Map();
  let upstream, serial = 0, generation = 0, core = {}, snapshot = false, ready = false;
  let stopped = false, timer, reconnect, polling = false, lastStatus, attempts = 0;
  let upstreamConnections = 0, readinessPolls = 0;
  const status = () => ({connected: Boolean(snapshot), ready, coreState: core.state ?? null,
    stateCount: states.size, clients: clients.size, upstreamConnections, readinessPolls, generation});
  function publish() {
    const next = JSON.stringify(status());
    if (next !== lastStatus) { lastStatus = next; report(status()); }
  }
  const transmit = (socket, value) => {
    if (socket.readyState !== 1) return;
    if (socket.bufferedAmount > 8 * 1024 * 1024) { socket.terminate(); return; }
    socket.send(JSON.stringify(value));
  };
  const reply = (client, id, result) => transmit(client.socket, {id, type: 'result', success: true, result});
  const reject = (client, id, error) => transmit(client.socket, {id, type: 'result', success: false,
    error: {code: 'shared_ha_error', message: error.message, ...error.details}});
  function updateReady() {
    ready = snapshot && core.state === 'RUNNING';
    if (ready) for (const client of clients) if (client.authenticated && !client.accepted) {
      client.accepted = true;
      clearTimeout(client.authTimer);
      transmit(client.socket, {type: 'auth_ok', ha_version: core.version ?? ''});
    }
    publish();
  }
  function send(command) {
    if (!upstream || upstream.readyState !== 1 || pending.size >= 128) return Promise.reject(Error('HA disconnected or busy'));
    const id = ++serial, socket = upstream;
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => { pending.delete(id); reject(Error('HA request timed out')); }, 8000);
      pending.set(id, {resolve, reject, timeout});
      try { socket.send(JSON.stringify({...command, id})); }
      catch (error) { clearTimeout(timeout); pending.delete(id); reject(error); }
    });
  }
  async function subscribe(type) {
    if (!events.has(type)) {
      const task = send({type: 'subscribe_events', event_type: type});
      events.set(type, task);
      task.catch(() => { if (events.get(type) === task) events.delete(type); });
    }
    return events.get(type);
  }
  function broadcast(event) {
    for (const client of clients) {
      const id = client.subscriptions.get(event.event_type);
      if (client.accepted && id !== undefined) transmit(client.socket, {id, type: 'event', event});
    }
  }
  function lost(socket) {
    if (socket !== upstream || stopped) return;
    upstream = undefined; snapshot = false; ready = false; core = {}; states.clear(); events.clear();
    clearInterval(timer); polling = false;
    for (const request of pending.values()) { clearTimeout(request.timeout); request.reject(Error('HA disconnected; request not replayed')); }
    pending.clear();
    // Let each adapter invalidate its snapshot and use its existing reconnect
    // logic. Never replay a service call whose outcome may be unknown.
    for (const client of clients) client.socket.close(1012, 'HA reconnecting');
    publish();
    reconnect = setTimeout(open, Math.min(retryMs * 2 ** Math.min(attempts++, 5), 30000));
  }
  function open() {
    if (stopped) return;
    const socket = new Socket(endpoint), epoch = ++generation;
    upstream = socket; upstreamConnections++;
    const changed = new Set();
    let handshake = setTimeout(() => socket.close(), 10000);
    socket.addEventListener('error', () => { socket.close(); lost(socket); });
    socket.addEventListener('close', () => { clearTimeout(handshake); lost(socket); });
    socket.addEventListener('message', async message => {
      if (epoch !== generation || stopped) return;
      try {
        const item = JSON.parse(message.data);
        if (item.type === 'auth_required') socket.send(JSON.stringify({type: 'auth', access_token: config.token}));
        if (item.type === 'auth_invalid') { socket.close(); return; }
        if (item.type === 'result') {
          const task = pending.get(item.id);
          if (task) {
            pending.delete(item.id); clearTimeout(task.timeout);
            item.success ? task.resolve(item.result) : task.reject(Object.assign(Error(item.error?.message ?? 'HA request failed'), {details: item.error}));
          }
        }
        if (item.type === 'event') {
          const event = item.event;
          if (event.event_type === 'state_changed' && permissions.readable.has(event.data?.entity_id)) {
            const {entity_id: id, new_state: state} = event.data;
            if (!snapshot) changed.add(id);
            if (state) states.set(id, state); else states.delete(id);
          }
          if (snapshot) broadcast(event);
        }
        if (item.type === 'auth_ok') {
          clearTimeout(handshake);
          core = await send({type: 'get_config'});
          await subscribe('state_changed');
          const initial = await send({type: 'get_states'});
          if (epoch !== generation || socket !== upstream) return;
          for (const state of initial) if (permissions.readable.has(state.entity_id) && !changed.has(state.entity_id)) states.set(state.entity_id, state);
          snapshot = true; attempts = 0; updateReady();
          timer = setInterval(async () => {
            if (polling || socket !== upstream) return;
            polling = true;
            try {
              readinessPolls++;
              const next = await send({type: 'get_config'});
              if (socket === upstream) { core = next; updateReady(); }
            } catch { socket.close(); lost(socket); }
            finally { polling = false; }
          }, pollMs);
        }
      } catch { socket.close(); lost(socket); }
    });
    publish();
  }
  function validate(command) {
    if (command.type === 'history/history_during_period') {
      if (!Array.isArray(command.entity_ids) || command.entity_ids.length !== 1 || !permissions.readable.has(command.entity_ids[0])) throw Error('History permission required');
      return;
    }
    if (command.type === 'fire_event') {
      sendtoCommand('fireEvent', [command.event_type, command.event_data], {permittedEvents: permissions.events}); return;
    }
    if (command.type !== 'call_service') throw Error('Unsupported shared HA command');
    const action = command.domain + '.' + command.service;
    const data = command.service_data ?? {};
    if (command.domain === 'script' && command.return_response) { scriptResponseCommand(action, data, permissions.writable); return; }
    if (command.domain === 'rest_command' && command.return_response && /^rest_command\.[a-z0-9_]+$/.test(action) && action !== 'rest_command.reload' && permissions.writable.has(action)) return;
    if (command.domain === 'mqtt' && command.service === 'publish') {
      sendtoCommand('publishMqtt', [data.topic, data.payload, data.retain], {mqttTopics: permissions.mqttTopics}); return;
    }
    if (command.domain === 'notify' && command.service.startsWith('mobile_app_') && permissions.writable.has(action) && permissions.events.has('mobile_app_notification_action')) return;
    const entity = command.target?.entity_id;
    if (!command.target || Object.keys(command.target).some(key => key !== 'entity_id')) throw Error('Explicit entity target required');
    if (action === 'notify.send_message') {
      sendtoCommand('notify', [entity, data.message, data.title ?? ''], {writeTargets: permissions.writable}); return;
    }
    actionCommand(action, entity, data, permissions.writable);
  }
  server.on('connection', socket => {
    if (clients.size >= 16) { socket.close(1013, 'Too many internal clients'); return; }
    const client = {socket, authenticated: false, accepted: false, subscriptions: new Map(), active: new Set()};
    clients.add(client);
    client.authTimer = setTimeout(() => socket.close(1008, 'Authentication timeout'), 70000);
    transmit(socket, {type: 'auth_required', ha_version: 'shared'});
    socket.on('close', () => {
      clearTimeout(client.authTimer); clients.delete(client); publish();
    });
    socket.on('error', () => socket.close());
    socket.on('message', async raw => {
      let command;
      try {
        command = JSON.parse(raw);
        if (!client.authenticated) {
          const key = Buffer.from(typeof command.access_token === 'string' ? command.access_token : '');
          const expected = Buffer.from(secret);
          if (command.type !== 'auth' || key.length !== expected.length || !timingSafeEqual(key, expected)) {
            transmit(socket, {type: 'auth_invalid', message: 'Invalid internal capability'}); socket.close(); return;
          }
          client.authenticated = true; updateReady(); return;
        }
        if (!client.accepted || !Number.isSafeInteger(command.id) || command.id <= 0 || client.active.has(command.id) || client.active.size >= 32) throw Error('Invalid or busy internal request');
        client.active.add(command.id);
        if (command.type === 'get_config') reply(client, command.id, core);
        else if (command.type === 'get_states') reply(client, command.id, [...states.values()]);
        else if (command.type === 'subscribe_events') {
          const type = command.event_type;
          if (type !== 'state_changed' && !(type === sensorStateEvent && (permissions.writable.all || permissions.writable.size)) && !permissions.events.has(type)) throw Error('Event permission required');
          const epoch = generation;
          client.subscriptions.set(type, command.id);
          await subscribe(type);
          if (epoch !== generation || !snapshot) throw Error('HA disconnected');
          reply(client, command.id, null);
        } else {
          if (!ready) throw Error('HA not RUNNING; command not sent');
          validate(command);
          reply(client, command.id, await send(command));
        }
      } catch (error) { if (command?.id) reject(client, command.id, error); else socket.close(1008, 'Invalid request'); }
      finally { if (command?.id) client.active.delete(command.id); }
    });
    publish();
  });
  open();
  return {port: server.address().port, status, async close() {
    stopped = true; clearInterval(timer); clearTimeout(reconnect);
    upstream?.close();
    for (const request of pending.values()) { clearTimeout(request.timeout); request.reject(Error('Shared HA runtime stopped')); }
    pending.clear();
    for (const client of clients) client.socket.terminate();
    await new Promise(resolve => server.close(resolve));
  }};
}
