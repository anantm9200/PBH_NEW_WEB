import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../src/lib/cookieConsent.js', import.meta.url), 'utf8')
  .replace(/import \{ useSyncExternalStore \} from 'react';/, 'const useSyncExternalStore = () => {};')
  .replace(/import\.meta\.env/g, '({})')
  .replace(/export /g, '');

function harness(initial = {}) {
  const values = new Map(Object.entries(initial)), scripts = [], deletedCookies = [], events = {};
  let reloads = 0;
  const document = { 
    get cookie() { return '_ga=old; _ga_H86TGDMBKH=old'; },
    set cookie(value) { deletedCookies.push(value); },
    createElement: () => ({dataset:{}}), head: {appendChild: s => scripts.push(s)}
  };
  const location = {hostname:'preview.example',origin:'https://preview.example',reload: () => reloads++};
  const window = {addEventListener: (name, fn) => {events[name] = fn;},dispatchEvent(){}};
  const localStorage = {getItem: k => values.get(k) || null, setItem: (k,v) => values.set(k,v), removeItem: k => values.delete(k)};
  const context = { document, window, location, localStorage, URL, Event, Date, setTimeout: () => 1, clearTimeout(){} };
  vm.createContext(context);
  vm.runInContext(source + '\nthis.api = {initialiseConsent,saveConsent,readDiscoveryState,saveDiscoveryState,isExternalMedia};',context);
  context.api.initialiseConsent();
  return { ...context.api, values, scripts, deletedCookies, window, reloads: () => reloads };
}

test('fresh visit and reject load no analytics or optional state', () => {
  const h = harness({pbh_scope_builder_state: '{"leadForm":{"email":"private@example.com"}}'});
  assert.equal(h.scripts.length,0);
  assert.equal(h.values.has('pbh_scope_builder_state'),false);
  h.saveDiscoveryState({step:1});
  assert.equal(h.values.has('pbh_scope_builder_state'),false);
  h.saveConsent({analytics:false,functional:false,media:false});
  assert.equal(h.scripts.length,0);
  assert.equal(JSON.parse(h.values.get('pbh_cookie_consent_v1')).analytics,false);
});
test('granular opt-in enables only selected functionality and analytics loads once', () => {
  const h = harness();
  h.saveConsent({functional:true});
  assert.equal(h.scripts.length,0);
  h.saveDiscoveryState({step:2});
  assert.equal(h.readDiscoveryState().step,2);
  assert.ok(h.readDiscoveryState().expiresAt > Date.now());
  h.saveConsent({functional:true,analytics:true});
  h.saveConsent({functional:true,analytics:true});
  assert.equal(h.scripts.length,1);
  assert.match(h.scripts[0].src,/googletagmanager\.com/);
  h.saveConsent({analytics:false,functional:false,media:false});
  assert.equal(h.window['ga-disable-G-H86TGDMBKH'],true);
  assert.equal(h.values.has('pbh_scope_builder_state'),false);
  assert.ok(h.deletedCookies.some(c=>c.startsWith('_ga=;')));
  assert.equal(h.reloads(),1);
});
test('expired preferences are ignored and external media domains recognized', () => {
  const h = harness({pbh_cookie_consent_v1:JSON.stringify({version:1,expiresAt:0,analytics:true}),pbh_scope_builder_state:'{}'});
  assert.equal(h.scripts.length,0);
  assert.equal(h.values.has('pbh_cookie_consent_v1'),false);
  for (const url of ['https://www.youtube.com/embed/a','https://player.vimeo.com/video/a','https://www.instagram.com/p/a/embed','https://img.youtube.com/a']) assert.equal(h.isExternalMedia(url),true);
  assert.equal(h.isExternalMedia('https://cdn.sanity.io/files/a'),false);
});
