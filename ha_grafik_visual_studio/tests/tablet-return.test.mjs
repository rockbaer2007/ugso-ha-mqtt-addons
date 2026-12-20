import test from 'node:test';
import assert from 'node:assert/strict';
import {installRuntimeLifecycle} from '../web/runtime-lifecycle.js';

function fixture(refresh) {
  const doc = new EventTarget(), win = new EventTarget();
  doc.hidden = false;
  doc.querySelector = () => null;
  let time = 0, tick, cleared = false;
  win.setInterval = callback => { tick = callback; return 7; };
  win.clearInterval = id => { assert.equal(id, 7); cleared = true; };
  const settings = {refreshOnReturn: true, idleHomeSeconds: 0};
  const dispose = installRuntimeLifecycle({doc, win, settings: () => settings,
    pages: () => [{id: 'details', visible: true}], current: () => 'details',
    navigate: () => assert.fail('Default wake must preserve the selected page'),
    refresh, now: () => time});
  return {doc, win, settings, dispose, tick: () => tick(),
    advance: milliseconds => { time += milliseconds; }, cleared: () => cleared};
}

test('simultaneous wake, pageshow and online share one refresh and preserve the page', async () => {
  let calls = 0, release;
  const f = fixture(() => { calls++; return new Promise(resolve => { release = resolve; }); });
  f.doc.hidden = true;
  f.doc.dispatchEvent(new Event('visibilitychange'));
  f.advance(120000);
  f.doc.hidden = false;
  f.doc.dispatchEvent(new Event('visibilitychange'));
  f.win.dispatchEvent(new Event('pageshow'));
  f.win.dispatchEvent(new Event('online'));
  assert.equal(calls, 1);
  release(); await Promise.resolve();
  f.win.dispatchEvent(new Event('online'));
  assert.equal(calls, 2);
  release(); await Promise.resolve();
  f.dispose();
});

test('timer suspension retries after a failed refresh without reloading the project', async () => {
  let calls = 0;
  const f = fixture(async () => { if (++calls === 1) throw Error('offline'); });
  f.advance(60000); f.tick(); await Promise.resolve();
  assert.equal(calls, 1);
  f.win.dispatchEvent(new Event('online')); await Promise.resolve();
  assert.equal(calls, 2);
  f.dispose();
  f.advance(60000);
  f.win.dispatchEvent(new Event('pageshow'));
  f.win.dispatchEvent(new Event('online'));
  f.doc.dispatchEvent(new Event('visibilitychange'));
  assert.equal(calls, 2);
  assert.equal(f.cleared(), true);
});

test('hidden and opted-out views do not refresh on return events or timer gaps', async () => {
  let calls = 0;
  const f = fixture(async () => { calls++; });
  f.doc.hidden = true;
  f.win.dispatchEvent(new Event('online'));
  f.win.dispatchEvent(new Event('pageshow'));
  f.advance(60000); f.tick();
  assert.equal(calls, 0);
  f.settings.refreshOnReturn = false;
  f.doc.hidden = false;
  f.doc.dispatchEvent(new Event('visibilitychange'));
  f.win.dispatchEvent(new Event('online'));
  f.win.dispatchEvent(new Event('pageshow'));
  f.advance(60000); f.tick(); await Promise.resolve();
  assert.equal(calls, 0);
  f.dispose();
});
