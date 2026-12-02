// Runs unchanged inside QuickJS and in the simulator. No evaluation or mutation.
export function jsonPathValue(value, path, fallback = null) {
  if (typeof path !== 'string' || !path.trim() || path.length > 512) throw Error('Invalid JSON path');
  path = path.trim();
  let normalized = path.replace(/\[(0|[1-9]\d*)\]/g, '.$1');
  if (path.startsWith('[')) normalized = normalized.slice(1);
  const parts = normalized.split('.');
  if (parts.length > 64 || parts.some(part => !/^(?:[a-zA-Z_$][a-zA-Z0-9_$]*|0|[1-9]\d*)$/.test(part) ||
      ['__proto__','prototype','constructor'].includes(part))) throw Error('Invalid JSON path');
  for (const part of parts) {
    if (value === null || typeof value !== 'object') return fallback;
    const descriptor = Object.getOwnPropertyDescriptor(value, part);
    if (!descriptor || !Object.hasOwn(descriptor, 'value') || descriptor.value === undefined) return fallback;
    value = descriptor.value;
  }
  return value;
}
export const valueToolsSource = 'const jsonPathValue = ' + jsonPathValue.toString() + ';\n';
