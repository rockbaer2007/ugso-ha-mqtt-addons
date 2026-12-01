import {readFile, mkdir, open, rename} from 'node:fs/promises';
import {dirname} from 'node:path';
import {randomUUID} from 'node:crypto';
import {runtimePermissions} from './permissions.mjs';

export function dataPointSpec(key, options) {
  if (typeof key !== 'string' || !/^[a-z][a-z0-9_]{0,47}$/.test(key) || !options || typeof options !== 'object' || Array.isArray(options)) throw Error('Invalid data point key/options');
  const {name, type, unit = '', initial, persist = true} = options;
  if (typeof name !== 'string' || !name.trim() || name.length > 100 || !['number','string','boolean'].includes(type) || typeof unit !== 'string' || unit.length > 32 || (unit && type !== 'number') || typeof persist !== 'boolean') throw Error('Invalid data point metadata');
  dataPointValue(type, initial);
  return {name, type, unit, initial, persist};
}
export function dataPointValue(type, value) {
  if (typeof value !== type || type === 'number' && !Number.isFinite(value) || type === 'string' && value.length > 255) throw Error('Data point value does not match its type');
  return value;
}

// Host-selected path and namespace only. Neither can be supplied by guest code.
export async function createProjectData({file, owner, config, request = fetch}) {
  if (typeof file !== 'string' || !/^[a-f0-9]{64}$/.test(owner ?? '')) throw Error('Project data storage unavailable');
  let saved = {};
  try {
    const raw = await readFile(file, 'utf8');
    if (Buffer.byteLength(raw) > 65536) throw Error('Project data file too large');
    const document = JSON.parse(raw);
    if (document.version !== 1 || document.owner !== owner || !Array.isArray(document.points) || document.points.length > 32) throw Error('Invalid project data file');
    saved = Object.fromEntries(document.points.map(([key, point]) => {
      const spec = dataPointSpec(key, point);
      return [key, {...spec, value:dataPointValue(spec.type, point.value)}];
    }));
  } catch (error) { if (error.code !== 'ENOENT') throw error; }
  const points = new Map(), pending = new Set();
  const {writable} = runtimePermissions(config);
  const entity = key => `sensor.logic_studio_${owner.slice(0,12)}_${key}`;
  async function save(next) {
    const body = JSON.stringify({version:1,owner,points:Object.entries(next)});
    if (Buffer.byteLength(body) > 65536) throw Error('Project data file too large');
    await mkdir(dirname(file), {recursive:true});
    const temporary = file + '.' + randomUUID() + '.tmp';
    const handle = await open(temporary, 'wx', 0o600);
    try { await handle.writeFile(body); await handle.sync(); } finally { await handle.close(); }
    await rename(temporary, file);
    saved = next;
  }
  let serial = Promise.resolve();
  function writeSaved(key, point) {
    const task = serial.then(() => save({...saved, [key]:point}));
    serial = task.catch(() => {});
    return task;
  }
  async function publish(key, point) {
    const id = entity(key);
    if (!writable.has(id)) throw Error('Data point WRITE permission required: ' + id);
    const url = 'http://supervisor/core/api/states/' + id;
    const headers = {Authorization:'Bearer '+config.token,'Content-Type':'application/json'};
    const before = await request(url, {headers,redirect:'error',signal:AbortSignal.timeout(8000)});
    if (before.ok) {
      const existing = await before.json();
      if (existing.entity_id !== id || existing.attributes?.logic_studio_owner !== owner) throw Error('Data point belongs to another owner: ' + id);
    } else if (before.status !== 404) throw Error('Data point read failed: HTTP '+before.status);
    const state = point.type === 'boolean' ? point.value ? 'on' : 'off' : String(point.value);
    const attributes = {friendly_name:point.name,logic_studio_owner:owner,logic_studio_key:key,
      ...(point.unit ? {unit_of_measurement:point.unit} : {})};
    const response = await request(url,{method:'POST',headers,redirect:'error',signal:AbortSignal.timeout(8000),body:JSON.stringify({state,attributes})});
    if (!response.ok) throw Error('Data point write failed: HTTP '+response.status);
    const confirmed = await response.json();
    if (confirmed.entity_id !== id || confirmed.state !== state || confirmed.attributes?.logic_studio_owner !== owner) throw Error('Invalid data point confirmation');
    return confirmed;
  }
  async function change(key, build) {
    if (pending.has(key) || pending.size >= 4) throw Error('Data point write already pending');
    pending.add(key);
    try {
      const point = build();
      const state = await publish(key, point);
      if (point.persist) await writeSaved(key,point);
      points.set(key,point);
      return {entity_id:entity(key),value:point.value,state};
    } finally { pending.delete(key); }
  }
  const defined = key => { if (!points.has(key)) throw Error('Data point must be defined first'); return points.get(key); };
  return {
    define(key, options) {
      const spec = dataPointSpec(key,options);
      if (Object.hasOwn(saved,key) && !spec.persist) throw Error('Stored persistence mode differs; use another key');
      if (!points.has(key) && new Set([...Object.keys(saved),...points.keys()]).size >= 32 && !Object.hasOwn(saved,key)) throw Error('At most 32 project data points');
      return change(key, () => {
        const previous = points.get(key) ?? (spec.persist && Object.hasOwn(saved,key) ? saved[key] : undefined);
        if (previous && previous.type !== spec.type) throw Error('Stored data point type differs; use another key');
        if (previous && previous.persist !== spec.persist) throw Error('Persistence mode differs; use another key');
        return {...spec,value:previous ? previous.value : spec.initial};
      });
    },
    set(key,value) { return change(key, () => ({...defined(key),value:dataPointValue(defined(key).type,value)})); },
    get(key) { const point = defined(key); return {entity_id:entity(key),value:point.value}; },
  };
}
