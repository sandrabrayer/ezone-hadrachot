'use strict';
/* MOVED_TO_URL closes this address (docs/MOVED.md): pages redirect, no login and no data call gets through. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
Object.assign(process.env, { NODE_ENV: 'test', APPS_SCRIPT_URL: 'https://script.example.com/exec', SHARED_SECRET: 'dummy-shared', APP_PIN: '135790', SESSION_SECRET: 'dummy-session-secret-0123456789abcdef', STAFFING_GUIDES_URL: 'https://script.example.com/staff', HADRACHOT_READ_SECRET: 'dummy-read' });

let upstream = 0;
const realFetch = global.fetch;
global.fetch = async (url, opts) => {
  if (String(url).startsWith('http://127.0.0.1')) return realFetch(url, opts);
  upstream++;
  return new Response('{"supervisors":[],"hadrachot":[],"guides":[]}', { status: 200 });
};
async function withApp(movedTo, fn) {
  if (movedTo === undefined) delete process.env.MOVED_TO_URL; else process.env.MOVED_TO_URL = movedTo;
  delete require.cache[require.resolve('../server')];
  const server = require('../server').app.listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  const base = 'http://127.0.0.1:' + server.address().port;
  upstream = 0;
  try { await fn((p, o) => realFetch(base + p, Object.assign({ redirect: 'manual' }, o))); } finally { await new Promise((r) => server.close(r)); }
}
const post = (body, token) => ({ method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {}), body: JSON.stringify(body) });
const token = () => require('../lib/auth').signToken(process.env.SESSION_SECRET, 1);
const TARGET = 'https://houses.example.com/';

test('set: every page redirects, uncached', async () => {
  await withApp(TARGET, async (get) => {
    for (const p of ['/', '/index.html', '/emblem.png', '/lib/scheduler.js', '/anything']) {
      const r = await get(p);
      assert.equal(r.status, 302, p); assert.equal(r.headers.get('location'), TARGET); assert.equal(r.headers.get('cache-control'), 'no-store');
    }
  });
});

test('set: login is closed, and a session from before the move reaches no data', async () => {
  await withApp(TARGET, async (get) => {
    assert.equal((await get('/api/login', post({ pin: process.env.APP_PIN }))).status, 410);
    const auth = { headers: { Authorization: 'Bearer ' + token() } };
    for (const p of ['/api/data', '/API/data', '/api/guides', '/api/session']) assert.equal((await get(p, auth)).status, 410, p);
    assert.equal((await get('/api/action', post({ action: 'cancelHadracha', id: 'h_1' }, token()))).status, 410);
    assert.equal(upstream, 0);
  });
});

test('the health check answers 200 either way, and Railway is told to call it', async () => {
  for (const v of [undefined, TARGET]) await withApp(v, async (get) => { const r = await get('/healthz'); assert.equal(r.status, 200); assert.deepEqual(await r.json(), { ok: true }); });
  assert.equal(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'railway.json'), 'utf8')).deploy.healthcheckPath, '/healthz');
});

test('a wrong value still closes the app, and is never used as a redirect', async () => {
  for (const v of ['yes', 'http://x.example.com', 'javascript:alert(1)', 'https://x"y']) await withApp(v, async (get) => {
    const r = await get('/');
    assert.equal(r.status, 410, v); assert.equal(r.headers.get('location'), null); assert.ok(!(await r.text()).includes(v));
  });
});

test('not set (or blank): the app works as before', async () => {
  for (const v of [undefined, '', '  ']) await withApp(v, async (get) => {
    assert.equal((await get('/')).status, 200);
    assert.equal((await get('/api/data')).status, 401);
    assert.equal((await get('/api/data', { headers: { Authorization: 'Bearer ' + token() } })).status, 200); assert.equal(upstream, 1);
  });
});
