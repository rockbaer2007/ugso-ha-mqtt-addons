// Shared by the Blockly generators and the isolated JavaScript runtimes.
export function templateTokens(text) {
  if (typeof text !== 'string' || text.length > 8192) throw Error('Text template: maximum 8192 characters');
  const tokens = [], pattern = /\{\{|\}\}|\{([A-Za-z_][A-Za-z0-9_]{0,63})\}/g;
  let start = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > start) tokens.push({text: text.slice(start, match.index)});
    tokens.push(match[1] ? {name: match[1]} : {text: match[0][0]});
    start = match.index + match[0].length;
  }
  if (start < text.length) tokens.push({text: text.slice(start)});
  return tokens;
}

export function templateText(text, values = {}) {
  const tokens = templateTokens(text);
  if (!values || typeof values !== 'object' || Array.isArray(values)) throw Error('Text template: named values object required');
  const names = Object.keys(values);
  if (names.length > 32) throw Error('Text template: maximum 32 named values');
  for (const name of names) {
    if (!/^[A-Za-z_][A-Za-z0-9_]{0,63}$/.test(name) || ['__proto__', 'prototype', 'constructor'].includes(name)) throw Error('Text template: invalid placeholder name');
    const descriptor = Object.getOwnPropertyDescriptor(values, name);
    if (!descriptor || !Object.hasOwn(descriptor, 'value')) throw Error('Text template: getters are unsupported');
    const value = descriptor.value;
    if (value !== null && value !== undefined && !['string', 'number', 'boolean'].includes(typeof value) ||
        typeof value === 'number' && !Number.isFinite(value)) throw Error('Text template: text, finite number, boolean or null required');
  }
  let result = '';
  for (const token of tokens) {
    let part = token.text;
    if (token.name) {
      part = '{' + token.name + '}';
      if (names.includes(token.name)) {
        const value = Object.getOwnPropertyDescriptor(values, token.name).value;
        part = value == null ? '' : String(value);
      }
    }
    result += part;
    if (result.length > 32768) throw Error('Text template: maximum 32768 output characters');
  }
  return result;
}

export const textTemplateSource = 'const templateTokens = ' + templateTokens.toString() + ';\nconst templateText = ' + templateText.toString() + ';\n';
