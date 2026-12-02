// Shared by the real QuickJS runtime, the simulator and deterministic unit tests.
// Keep this function self-contained: it is embedded into the guest VM as source.
export function createStateTools({read, action, invoke, now, pause}) {
  const watchers = new Set(), waits = new Set(), gates = new Map();
  let online = true, connectionEpoch = 0, sequences = 0;
  const entity = value => {
    if (typeof value !== 'string' || value.length > 255 || !/^[a-z][a-z0-9_]*\.[a-z0-9_]+$/.test(value)) throw Error('Invalid entity ID');
    return value;
  };
  const duration = (value, positive = false) => {
    if (!Number.isSafeInteger(value) || value < (positive ? 1 : 0) || value > 86400000) throw Error('Duration must be 0..86400000 ms');
    return value;
  };
  const text = value => {
    if (typeof value !== 'string' || !value.length || value.length > 255) throw Error('Invalid target state');
    return value;
  };
  const numeric = value => (typeof value === 'number' || typeof value === 'string' && value.trim() !== '') && Number.isFinite(Number(value)) ? Number(value) : null;
  const status = value => value === 'on' ? 'on' : value === 'off' ? 'off' : 'unknown';
  function snapshot(id) { return read(entity(id)); }
  function binaryStatus(id) { return status(snapshot(id)?.state); }
  async function forEachEntity(ids, callback, options = {}) {
    if (!Array.isArray(ids) || !ids.length || ids.length > 100 || typeof callback !== 'function') throw Error('Select 1..100 entities and a callback');
    ids = [...new Set(ids.map(entity))];
    if (!options || typeof options !== 'object' || Array.isArray(options)) throw Error('Invalid sequence options');
    const {pauseMs = 0, errorMode = 'stop', onError} = options;
    if (!Number.isSafeInteger(pauseMs) || pauseMs < 0 || pauseMs > 3600000 || !['stop', 'continue'].includes(errorMode) ||
        onError !== undefined && typeof onError !== 'function' || pauseMs > 0 && typeof pause !== 'function') throw Error('Invalid sequence pause or error handler');
    if (sequences >= 4) throw Error('Maximum four active entity sequences');
    const epoch = connectionEpoch;
    const connected = () => { if (!online || epoch !== connectionEpoch) throw Error('Entity sequence disconnected'); };
    connected();
    sequences++;
    let processed = 0, failed = 0;
    try {
      for (let index = 0; index < ids.length; index++) {
        connected();
        try { await callback(ids[index], index + 1); connected(); processed++; }
        catch (error) {
          connected();
          failed++;
          if (onError) { await onError(String(error?.message ?? error).slice(0, 1000), ids[index], index + 1); connected(); }
          if (errorMode === 'stop') throw error;
        }
        if (index + 1 < ids.length && pauseMs) { connected(); await pause(pauseMs); connected(); }
      }
      return {processed, failed};
    } finally { sequences--; }
  }
  function entitiesMatch(ids, expected, mode = 'all') {
    if (!Array.isArray(ids) || !ids.length || ids.length > 100 || !['all', 'any', 'none'].includes(mode)) throw Error('Invalid entity group or match mode');
    ids = [...new Set(ids.map(entity))];
    expected = text(expected);
    if (!online) return false;
    // Read every selected entity through the existing READ checks, without
    // short-circuiting permissions or turning unavailable states into "none".
    const values = ids.map(id => snapshot(id)?.state);
    if (values.some(value => typeof value !== 'string' || value === '' || value === 'unknown' || value === 'unavailable')) return false;
    const matches = values.filter(value => value === expected).length;
    return mode === 'all' ? matches === ids.length : mode === 'any' ? matches > 0 : matches === 0;
  }
  function subscribe(options, callback) {
    if (watchers.size >= 32 || typeof callback !== 'function') throw Error('Invalid or too many state-tool subscriptions');
    const current = snapshot(options.entity)?.state ?? null;
    const watcher = {...options, callback, last: current, due: null, event: null};
    if (watcher.kind === 'threshold') {
      const value = numeric(current);
      watcher.armed = value !== null && (watcher.direction === 'above' ? value <= watcher.threshold : value >= watcher.threshold);
    }
    watchers.add(watcher);
    return () => { watchers.delete(watcher); };
  }
  function onStateFor(id, expected, milliseconds, callback) {
    return subscribe({kind: 'stable', entity: entity(id), expected: text(expected), milliseconds: duration(milliseconds)}, callback);
  }
  function onThreshold(id, direction, threshold, hysteresis, callback) {
    if (!['above', 'below'].includes(direction) || typeof threshold !== 'number' || !Number.isFinite(threshold) ||
        typeof hysteresis !== 'number' || !Number.isFinite(hysteresis) || hysteresis < 0 ||
        !Number.isFinite(threshold + hysteresis) || !Number.isFinite(threshold - hysteresis)) throw Error('Invalid numeric threshold or hysteresis');
    return subscribe({kind: 'threshold', entity: entity(id), direction, threshold, hysteresis}, callback);
  }
  function finish(wait, result) {
    if (!waits.delete(wait)) return;
    wait.resolve(result);
  }
  async function actionAndWait(command, id, options) {
    entity(id);
    if (!options || typeof options !== 'object') throw Error('Wait options required');
    const target = entity(options.entity ?? id), expected = text(options.state), timeout = duration(options.timeoutMs, true);
    if (typeof command !== 'string' || !/^[a-z][a-z0-9_]*\.[a-z0-9_]+$/.test(command)) throw Error('Invalid action');
    const data = options.data ?? {};
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw Error('Action data must be an object');
    // Validate READ before issuing any output; WRITE is checked by the existing host.
    snapshot(target);
    if (!online) return {ok: false, reason: 'disconnected'};
    if (waits.size >= 4) throw Error('Maximum four pending state waits');
    return new Promise(resolve => {
      const wait = {entity: target, expected, deadline: now() + timeout, acknowledged: false, resolve};
      waits.add(wait);
      try {
        Promise.resolve(action(command, id, data)).then(() => {
          if (!waits.has(wait)) return;
          wait.acknowledged = true;
          if (now() >= wait.deadline) finish(wait, {ok: false, reason: 'timeout'});
          else if (snapshot(target)?.state === expected) finish(wait, {ok: true, reason: 'success'});
        }, error => finish(wait, {ok: false, reason: 'action_error', error: String(error?.message ?? error).slice(0, 1000)}))
          .catch(error => finish(wait, {ok: false, reason: 'action_error', error: String(error?.message ?? error).slice(0, 1000)}));
      } catch (error) { finish(wait, {ok: false, reason: 'action_error', error: String(error?.message ?? error).slice(0, 1000)}); }
    });
  }
  function gate(kind, name, milliseconds, callback) {
    if (!['debounce', 'throttle'].includes(kind) || typeof name !== 'string' || !name.trim() || name.length > 128 ||
        typeof callback !== 'function') throw Error('Invalid named state gate');
    const delay = duration(milliseconds, true), key = kind + ':' + name;
    if (!online) return false;
    const old = gates.get(key);
    if (kind === 'throttle' && old && (old.busy || old.until > now())) return false;
    if (!old && gates.size >= 32) throw Error('Maximum 32 state gates');
    const entry = old ?? {key, busy: false};
    Object.assign(entry, {callback, until: now() + delay, due: kind === 'debounce' ? now() + delay : null});
    gates.set(key, entry);
    if (kind === 'throttle') launch(entry);
    return true;
  }
  function launch(entry) {
    entry.busy = true;
    const done = () => {
      entry.busy = false;
      if (entry.due === null && entry.until <= now() && gates.get(entry.key) === entry) gates.delete(entry.key);
    };
    try { Promise.resolve(invoke(entry.callback)).then(done, done); }
    catch (error) { done(); throw error; }
  }
  function cancelGate(name, kind = 'debounce') {
    if (typeof name !== 'string' || !['debounce', 'throttle'].includes(kind)) throw Error('Invalid gate');
    const key = kind + ':' + name, entry = gates.get(key);
    if (!entry) return false;
    if (entry.busy) { entry.due = null; entry.until = now(); }
    else gates.delete(key);
    return true;
  }
  function dispatch(event) {
    if (!online || event.type !== 'state') return;
    const current = event.current?.state ?? null;
    for (const wait of [...waits]) if (wait.entity === event.entity && wait.acknowledged && current === wait.expected) {
      finish(wait, now() < wait.deadline ? {ok: true, reason: 'success'} : {ok: false, reason: 'timeout'});
    }
    for (const watcher of [...watchers]) {
      if (watcher.entity !== event.entity || watcher.last === current) continue;
      const previous = watcher.last; watcher.last = current;
      if (watcher.kind === 'stable') {
        watcher.event = event;
        watcher.due = current === watcher.expected ? now() + watcher.milliseconds : null;
        if (watcher.due !== null && watcher.milliseconds === 0) { watcher.due = null; invoke(watcher.callback, event); }
      } else {
        const value = numeric(current), before = numeric(previous);
        if (value === null || before === null) {
          watcher.armed = value !== null && (watcher.direction === 'above' ? value <= watcher.threshold : value >= watcher.threshold);
          continue;
        }
        const crossed = watcher.direction === 'above' ? value > watcher.threshold : value < watcher.threshold;
        if (watcher.armed && crossed) { watcher.armed = false; invoke(watcher.callback, event); }
        else if (watcher.direction === 'above' ? value <= watcher.threshold - watcher.hysteresis : value >= watcher.threshold + watcher.hysteresis) watcher.armed = true;
      }
    }
  }
  function tick() {
    if (!online) return;
    const at = now();
    for (const wait of [...waits]) if (at >= wait.deadline) finish(wait, {ok: false, reason: 'timeout'});
    for (const watcher of [...watchers]) if (watcher.kind === 'stable' && watcher.due !== null && watcher.due <= at) {
      watcher.due = null;
      if (snapshot(watcher.entity)?.state === watcher.expected) invoke(watcher.callback, watcher.event);
    }
    for (const entry of [...gates.values()]) {
      if (entry.due !== null && entry.due <= at && !entry.busy) { entry.due = null; launch(entry); }
      else if (entry.due === null && entry.until <= at && !entry.busy) gates.delete(entry.key);
    }
  }
  function connection(connected) {
    if (!connected) connectionEpoch++;
    online = Boolean(connected);
    if (!online) {
      for (const wait of [...waits]) finish(wait, {ok: false, reason: 'disconnected'});
      gates.clear();
    }
    for (const watcher of watchers) {
      watcher.due = null;
      watcher.last = online ? snapshot(watcher.entity)?.state ?? null : null;
      if (watcher.kind === 'threshold') {
        const value = numeric(watcher.last);
        watcher.armed = value !== null && (watcher.direction === 'above' ? value <= watcher.threshold : value >= watcher.threshold);
      }
    }
  }
  function nextDue() {
    const values = [...waits].map(w => w.deadline).concat([...watchers].map(w => w.due),
      [...gates.values()].map(g => g.due ?? (g.busy ? null : g.until))).filter(v => v !== null && v !== undefined);
    return values.length ? Math.min(...values) : Infinity;
  }
  return {binaryStatus, entitiesMatch, forEachEntity, actionAndWait, onStateFor, onThreshold,
    debounce: (name, delay, callback) => gate('debounce', name, delay, callback),
    throttle: (name, delay, callback) => gate('throttle', name, delay, callback),
    cancelGate, dispatch, tick, connection, nextDue,
    subscriptions: () => [...watchers].map(({callback, event, ...config}) => config)};
}

export const stateToolsSource = 'const createStateTools = ' + createStateTools.toString() + ';\n';
