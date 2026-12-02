// Embedded unchanged in the live QuickJS VM and its deterministic simulator.
export function createMathTools({now}) {
  const series = new Map();
  let online = true;
  const nameOf = name => {
    if (typeof name !== 'string' || !name.trim() || name.length > 128) throw Error('Invalid calculation name');
    return name.trim();
  };
  const numeric = value => {
    if (typeof value === 'string') {
      value = value.trim();
      if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(value)) return null;
      value = Number(value);
    }
    return typeof value === 'number' && Number.isFinite(value) ? value : null;
  };
  function get(kind, name, config, initial) {
    const key = kind + ':' + nameOf(name), existing = series.get(key);
    if (existing) {
      if (existing.config !== config) throw Error('Calculation configuration changed; reset its series first');
      return existing;
    }
    if (series.size >= 32) throw Error('Maximum 32 calculation series');
    const entry = {kind, name: nameOf(name), config, ...initial};
    series.set(key, entry);
    return entry;
  }
  function movingAverage(name, value, samples = 10) {
    nameOf(name);
    if (!Number.isSafeInteger(samples) || samples < 1 || samples > 1000) throw Error('Average window must be 1..1000 samples');
    value = numeric(value);
    if (value === null) return null;
    const entry = get('average', name, String(samples), {values: []});
    const values = [...entry.values, value].slice(-samples);
    // Scale before summing so finite input near Number.MAX_VALUE cannot overflow.
    const scale = Math.max(...values.map(Math.abs));
    const fraction = scale ? values.reduce((sum, item) => sum + item / scale / values.length, 0) : 0;
    const result = Math.max(-1, Math.min(1, fraction)) * scale;
    if (!Number.isFinite(result)) throw Error('Average overflow');
    entry.values = values;
    return result;
  }
  function counterDelta(name, value, resetMode = 'zero') {
    nameOf(name);
    if (!['zero', 'current', 'signed'].includes(resetMode)) throw Error('Invalid counter reset mode');
    value = numeric(value);
    if (value === null || value < 0) return null;
    const entry = get('counter', name, resetMode, {previous: null});
    const result = entry.previous === null ? 0 : value >= entry.previous || resetMode === 'signed' ? value - entry.previous : resetMode === 'current' ? value : 0;
    if (!Number.isFinite(result)) throw Error('Counter difference overflow');
    entry.previous = value;
    return result;
  }
  function energyFromPower(name, watts, options = {}, timestamp = now()) {
    nameOf(name);
    if (!options || typeof options !== 'object' || Array.isArray(options)) throw Error('Invalid energy options');
    const {method = 'left', maxGapMs = 300000, positiveOnly = true} = options;
    if (!['left', 'trapezoid'].includes(method) || !Number.isSafeInteger(maxGapMs) || maxGapMs < 1 || maxGapMs > 86400000 ||
        typeof positiveOnly !== 'boolean' || !Number.isSafeInteger(timestamp) || timestamp < 0 || timestamp > 8640000000000000) throw Error('Invalid energy method, gap or timestamp');
    const entry = get('energy', name, JSON.stringify([method, maxGapMs, positiveOnly]), {previous: null, total: 0});
    watts = numeric(watts);
    if (watts === null) { entry.previous = null; return null; }
    if (!online) { entry.previous = null; return entry.total; }
    if (positiveOnly) watts = Math.max(0, watts);
    const previous = entry.previous;
    if (previous && timestamp === previous.timestamp) return entry.total;
    if (previous && timestamp > previous.timestamp && timestamp - previous.timestamp <= maxGapMs) {
      const power = method === 'left' ? previous.watts : previous.watts / 2 + watts / 2;
      const increment = power * ((timestamp - previous.timestamp) / 3600000000);
      const next = entry.total + increment;
      if (!Number.isFinite(increment) || !Number.isFinite(next)) throw Error('Energy calculation overflow');
      entry.total = next;
    }
    // First sample, backwards clock or a long gap only establishes a baseline.
    entry.previous = {watts, timestamp};
    return entry.total;
  }
  function resetCalculation(name) {
    name = nameOf(name);
    let removed = false;
    for (const [key, entry] of series) if (entry.name === name) { series.delete(key); removed = true; }
    return removed;
  }
  function connection(connected) {
    online = Boolean(connected);
    if (!online) for (const entry of series.values()) if (entry.kind === 'energy') entry.previous = null;
  }
  return {movingAverage, counterDelta, energyFromPower, resetCalculation, connection};
}
export const mathToolsSource = 'const createMathTools = ' + createMathTools.toString() + ';\n';
