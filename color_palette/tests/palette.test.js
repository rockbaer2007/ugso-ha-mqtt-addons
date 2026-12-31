import { afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { contrastInk, copyText, matchingColors, mountPalette, validatePalette } from '../web/app.js';

const palette = JSON.parse(readFileSync(new URL('../web/palette.json', import.meta.url)));
const sessions = [];
const flush = () => new Promise(resolve => setImmediate(resolve));
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

function setup({ secure = true, modern = true, fail = false, legacy = false } = {}) {
  const dom = new JSDOM('<!doctype html><main id="app"></main>', { url: 'https://ha.example/api/hassio_ingress/test/' });
  const { window } = dom;
  const document = window.document;
  const copied = [];
  Object.defineProperty(window, 'isSecureContext', { value: secure });
  if (modern) Object.defineProperty(window.navigator, 'clipboard', { value: {
    async writeText(value) { if (fail) throw new Error('NotAllowed'); copied.push(value); }
  } });
  if (legacy) document.execCommand = command => {
    assert.equal(command, 'copy'); copied.push(document.activeElement.value); return true;
  };
  const root = document.querySelector('#app');
  const app = mountPalette(root, palette);
  const find = name => [...root.querySelectorAll('.swatch')].find(tile => tile.dataset.name === name);
  const menu = root.querySelector('[role=menu]');
  const rightClick = (name, x = 70, y = 90) => {
    const tile = find(name);
    const event = new window.MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: x, clientY: y });
    tile.dispatchEvent(event); assert.equal(event.defaultPrevented, true); return tile;
  };
  sessions.push(() => { app.destroy(); window.close(); });
  return { window, document, root, copied, find, menu, rightClick };
}

afterEach(() => { for (const close of sessions.splice(0)) close(); });

test('all supplied entries and RGB custom color survive; only the identical navy duplicate is removed', () => {
  assert.equal(validatePalette(palette).length, 145);
  assert.equal(palette.filter(color => color.name === 'navy').length, 1);
  assert.deepEqual(palette.find(color => color.name === 'rgb(24,188,242)'), { name: 'rgb(24,188,242)', hex: '#18BCF2' });
  assert.equal(palette.find(color => color.name === 'aqua').hex, palette.find(color => color.name === 'cyan').hex);
  assert.throws(() => validatePalette([{ name: 'bad', hex: 'url(https://example.test)' }]));
  assert.throws(() => validatePalette([palette[0], palette[0]]));
});

test('search accepts names, HEX with/without hash and whitespace', () => {
  assert.equal(matchingColors(palette, '  ALICEBLUE ')[0].hex, '#F0F8FF');
  assert.equal(matchingColors(palette, '#18bcf2')[0].name, 'rgb(24,188,242)');
  assert.equal(matchingColors(palette, '18BCF2').length, 1);
  assert.equal(matchingColors(palette, 'nothing-matches').length, 0);
  assert.equal(contrastInk('#FFFFFF'), '#111111');
  assert.equal(contrastInk('#000000'), '#FFFFFF');
});

test('right-click opens exactly two actions and copies HEX verbatim', async () => {
  const app = setup();
  const tile = app.rightClick('aliceblue');
  assert.equal(app.menu.hidden, false);
  assert.equal(tile.getAttribute('aria-expanded'), 'true');
  assert.equal(app.menu.querySelectorAll('[role=menuitem]').length, 2);
  app.menu.querySelector('[data-copy=hex]').click();
  await flush();
  assert.deepEqual(app.copied, ['#F0F8FF']);
  assert.equal(app.menu.hidden, true);
  assert.equal(app.document.activeElement, tile);
  assert.match(app.root.querySelector('[role=status]').textContent, /#F0F8FF/);
});

test('copy name retains the exact CSS/RGB name and does not copy the HEX', async () => {
  const app = setup();
  app.rightClick('rgb(24,188,242)');
  app.menu.querySelector('[data-copy=name]').click();
  await flush();
  assert.deepEqual(app.copied, ['rgb(24,188,242)']);
});

test('click, Context Menu key and Shift F10 work without a mouse', () => {
  const app = setup();
  const tile = app.find('navy');
  tile.click(); assert.equal(app.menu.hidden, false);
  app.document.dispatchEvent(new app.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert.equal(app.menu.hidden, true); assert.equal(app.document.activeElement, tile);
  for (const options of [{ key: 'ContextMenu' }, { key: 'F10', shiftKey: true }]) {
    tile.dispatchEvent(new app.window.KeyboardEvent('keydown', { ...options, bubbles: true, cancelable: true }));
    assert.equal(app.menu.hidden, false);
    app.menu.dispatchEvent(new app.window.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
    assert.equal(app.document.activeElement.dataset.copy, 'name');
    app.document.dispatchEvent(new app.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  }
});

test('menu stays inside the viewport and closes on outside click/resize', () => {
  const app = setup();
  app.rightClick('yellowgreen', 9999, 9999);
  assert.ok(parseInt(app.menu.style.left) <= app.window.innerWidth - 16);
  assert.ok(parseInt(app.menu.style.top) <= app.window.innerHeight - 16);
  app.document.body.dispatchEvent(new app.window.Event('pointerdown', { bubbles: true }));
  assert.equal(app.menu.hidden, true);
  app.rightClick('navy');
  app.window.dispatchEvent(new app.window.Event('resize'));
  assert.equal(app.menu.hidden, true);
});

test('HTTP and denied modern clipboard use the legacy user-gesture fallback', async () => {
  for (const options of [{ secure: false, legacy: true }, { fail: true, legacy: true }]) {
    const app = setup(options);
    app.rightClick('navy');
    app.menu.querySelector('[data-copy=hex]').click();
    await flush();
    assert.deepEqual(app.copied, ['#000080']);
    assert.equal(app.document.querySelectorAll('textarea').length, 0);
  }
});

test('clipboard failure opens a selected manual value and never reports copied', async () => {
  const app = setup({ fail: true });
  app.rightClick('aliceblue');
  app.menu.querySelector('[data-copy=hex]').click();
  await flush();
  const manual = app.root.querySelector('[role=dialog]');
  const input = manual.querySelector('input');
  assert.equal(manual.hidden, false);
  assert.equal(input.value, '#F0F8FF');
  assert.equal(input.selectionEnd, input.value.length);
  assert.equal(app.document.activeElement, input);
  assert.equal(app.root.querySelector('[role=status]').textContent, '');
  app.document.dispatchEvent(new app.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert.equal(manual.hidden, true);
});

test('false/throwing legacy copy is not treated as success and removes its temporary field', async () => {
  const app = setup({ modern: false });
  for (const implementation of [() => false, () => { throw new Error('denied'); }]) {
    app.document.execCommand = implementation;
    await assert.rejects(copyText('#123456', app.document));
    assert.equal(app.document.querySelectorAll('textarea').length, 0);
  }
});

test('filter state, empty result and clear button are updated without HTML injection', () => {
  const app = setup();
  const input = app.root.querySelector('input[type=search]');
  input.value = '<img src=x onerror=alert(1)>';
  input.dispatchEvent(new app.window.Event('input'));
  assert.equal(app.root.querySelectorAll('.swatch').length, 0);
  assert.equal(app.root.querySelector('.empty').hidden, false);
  assert.equal(app.root.querySelector('img'), null);
  app.root.querySelector('.toolbar button').click();
  assert.equal(input.value, '');
  assert.equal(app.root.querySelectorAll('.swatch').length, 145);
});

test('all three UI languages are complete and are remembered locally', () => {
  const app = setup();
  const select = app.root.querySelector('select');
  for (const locale of ['de', 'en', 'fr']) {
    select.value = locale; select.dispatchEvent(new app.window.Event('change'));
    app.rightClick('navy');
    assert.equal(app.document.documentElement.lang, locale);
    assert.equal(app.window.localStorage.getItem('ugso-color-palette.language'), locale);
    assert.ok(app.menu.querySelector('[data-copy=hex] span').textContent.length > 4);
  }
});

function pointer(app, tile, type, x = 20, y = 30) {
  const event = new app.window.Event(type, { bubbles: true, cancelable: true });
  Object.defineProperties(event, { pointerType: { value: 'touch' }, clientX: { value: x }, clientY: { value: y } });
  tile.dispatchEvent(event);
}

test('touch hold opens a menu and the following synthetic click does not reopen it', async () => {
  const app = setup(); const tile = app.find('navy');
  pointer(app, tile, 'pointerdown'); await delay(590);
  assert.equal(app.menu.hidden, false);
  pointer(app, tile, 'pointerup');
  tile.click();
  assert.equal(app.menu.hidden, false);
  app.menu.querySelector('[data-copy=name]').click(); await flush();
  assert.deepEqual(app.copied, ['navy']);
  pointer(app, tile, 'pointerdown'); pointer(app, tile, 'pointerup'); tile.click();
  assert.equal(app.menu.hidden, false, 'a new intentional tap must not be suppressed');
});

test('scrolling motion cancels a hold instead of opening a menu', async () => {
  const app = setup(); const tile = app.find('navy');
  pointer(app, tile, 'pointerdown'); pointer(app, tile, 'pointermove', 60, 90); await delay(590);
  assert.equal(app.menu.hidden, true);
});
