import {readFile, mkdir, open, rename, unlink} from 'node:fs/promises';
import {dirname} from 'node:path';
import {randomUUID} from 'node:crypto';

export function variableKey(key) {
  if (typeof key !== 'string' || !/^[a-z][a-z0-9_]{0,47}$/.test(key) || ['constructor','prototype','__proto__'].includes(key)) throw Error('Invalid project variable name');
  return key;
}
export function variableValue(value) {
  if (value !== null && !['number','string','boolean'].includes(typeof value) || typeof value === 'number' && !Number.isFinite(value) || typeof value === 'string' && value.length > 4096) throw Error('Project variable requires a finite number, text, boolean or null');
  return value;
}

// Host-selected file/owner, separate from HA states and ordinary Blockly variables.
export async function createProjectVariables(storage) {
  let saved = new Map();
  const active = new Map();
  if (storage) {
    if (!/^[a-f0-9]{64}$/.test(storage.owner ?? '') || typeof storage.file !== 'string') throw Error('Invalid variable storage');
    try {
      const raw = await readFile(storage.file, 'utf8');
      if (Buffer.byteLength(raw) > 65536) throw Error('Project variable storage too large');
      const doc = JSON.parse(raw);
      if (doc.version !== 1 || doc.owner !== storage.owner || !Array.isArray(doc.values) || doc.values.length > 64) throw Error('Invalid project variable storage');
      for (const [key,value] of doc.values) {
        variableKey(key); variableValue(value);
        if (saved.has(key)) throw Error('Duplicate stored variable');
        saved.set(key,value);
      }
    } catch (error) { if (error.code !== 'ENOENT') throw error; }
  }
  let serial = Promise.resolve();
  function enqueue(task) {
    const result = serial.then(task);
    serial = result.catch(() => {});
    return result;
  }
  async function save(next) {
    if (!storage) { saved = next; return; }
    const text = JSON.stringify({version:1,owner:storage.owner,values:[...next]});
    if (Buffer.byteLength(text) > 65536) throw Error('Project variable storage too large');
    await mkdir(dirname(storage.file), {recursive:true});
    const temp = storage.file + '.' + randomUUID() + '.tmp';
    try {
      const handle = await open(temp, 'wx', 0o600);
      try { await handle.writeFile(text); await handle.sync(); } finally { await handle.close(); }
      await rename(temp, storage.file);
      saved = next;
    } finally { await unlink(temp).catch(error => {if(error.code !== 'ENOENT') throw error;}); }
  }
  return {
    define(key, initial, persist = true) {
      variableKey(key); variableValue(initial);
      if (typeof persist !== 'boolean') throw Error('Invalid persistence option');
      return enqueue(async () => {
        const old = active.get(key);
        if (old && old.persist !== persist) throw Error('Persistence mode differs within this run');
        if (!old && new Set([...saved.keys(),...active.keys()]).size >= 64 && !saved.has(key)) throw Error('At most 64 project variables');
        if (old) return old.value;
        const value = persist && saved.has(key) ? saved.get(key) : initial;
        if (persist) await save(new Map([...saved,[key,value]]));
        active.set(key,{value,persist});
        return value;
      });
    },
    set(key,value) {
      variableKey(key); variableValue(value);
      return enqueue(async () => {
        const old = active.get(key);
        if (!old) throw Error('Define project variable first');
        if (old.persist) await save(new Map([...saved,[key,value]]));
        active.set(key,{...old,value});
        return value;
      });
    },
    get(key) {variableKey(key); if (!active.has(key)) throw Error('Define project variable first'); return active.get(key).value;},
  };
}
