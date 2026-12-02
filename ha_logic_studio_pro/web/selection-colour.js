// Shared by the editor, QuickJS and host-side read-only HA queries.
export function selectionSpec(kind, target, domain = '') {
  if (!['area','device','label'].includes(kind) || typeof target !== 'string' ||
      !/^[a-zA-Z0-9_-]{1,128}$/.test(target) || typeof domain !== 'string' ||
      (domain !== '' && !/^[a-z][a-z0-9_]{0,63}$/.test(domain))) throw Error('Invalid entity selection');
  return {kind,target,domain};
}
export function selectionExpression(kind,target,domain = '') {
  selectionSpec(kind,target,domain);
  // Match label_entities exactly: labels inherited from devices/areas are not expanded.
  const expression = `${kind === 'area' ? 'area_entities' : kind === 'device' ? 'device_entities' : 'label_entities'}(${JSON.stringify(target)})`;
  return `(${expression}${domain ? ` | select('match', ${JSON.stringify('^'+domain+'\\.')})` : ''} | unique | sort | list)`;
}
export function selectedEntities(rows, domain, allowed = {has:()=>true}) {
  if (!Array.isArray(rows) || rows.length > 20000 || rows.some(id => typeof id !== 'string' || !/^[a-z][a-z0-9_]*\.[a-z0-9_]+$/.test(id))) throw Error('Invalid entity selection result');
  const ids = [...new Set(rows)].filter(id => (!domain || id.startsWith(domain+'.')) && allowed.has(id)).sort();
  if (ids.length > 100) throw Error('Entity selection exceeds 100 readable entities; narrow the domain or permissions');
  return ids;
}
export function temperatureConvert(value) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0 || value > 1000000) throw Error('Positive finite colour temperature up to 1000000 required');
  const result = 1000000 / value;
  if (!Number.isFinite(result) || result > 1000000) throw Error('Colour temperature conversion out of range');
  return result;
}
export function temperatureClamp(value,min,max) {
  for (const number of [value,min,max]) if (typeof number !== 'number' || !Number.isFinite(number) || number < 1 || number > 1000000) throw Error('Kelvin values from 1 to 1000000 required');
  if (min > max || !Number.isInteger(min) || !Number.isInteger(max)) throw Error('Ordered integer Kelvin bounds required');
  return Math.round(Math.max(min,Math.min(max,value)));
}
export const temperatureSource = `${temperatureConvert.toString()}\n${temperatureClamp.toString()}`;
