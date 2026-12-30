'use strict';
// Offline checks. The worker gets a private, empty profile and a random loopback port.
const assert = require('node:assert/strict');
const {fork} = require('node:child_process');
const {randomBytes} = require('node:crypto');
const {once} = require('node:events');
const fs = require('node:fs');
const {wrap} = require('node:module');
const os = require('node:os');
const path = require('node:path');
const {Script} = require('node:vm');
const profile = require('../desktop/environment.cjs');
const root = path.resolve(__dirname, '..');

function syntax() {
  let files = 0, inline = 0;
  function visit(dir) {
    for (const item of fs.readdirSync(dir, {withFileTypes:true})) {
      const file = path.join(dir, item.name);
      if (item.isDirectory()) visit(file);
      if (!item.isFile() || !/\.c?js$/.test(file)) continue;
      const code = fs.readFileSync(file, 'utf8').replace(/^#![^\n]*/, '');
      const browser = file.startsWith(path.join(root, 'core', 'public') + path.sep);
      new Script(browser ? code : wrap(code), {filename:path.relative(root, file)});
      files++;
    }
  }
  for (const dir of ['core','desktop','scripts','qa']) visit(path.join(root, dir));
  const html = fs.readFileSync(path.join(root, 'core', 'public', 'index.html'), 'utf8');
  for (const match of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) {
    if (match[1].trim()) new Script(match[1], {filename:'index.html#' + (++inline)});
  }
  assert.ok(inline, 'Missing inline application script');
  console.log('Syntax OK for %d JS files and %d inline scripts.', files, inline);
}

async function smoke(dir) {
  const key = randomBytes(32).toString('hex');
  const env = {
    HOME:dir, USERPROFILE:dir, APPDATA:dir, LOCALAPPDATA:dir, TMPDIR:dir, TEMP:dir, TMP:dir,
    XDG_CONFIG_HOME:dir, XDG_CACHE_HOME:dir, CLAUDE_CONFIG_DIR:dir,
    ...profile(dir, true), AGENT_STANDUP_CHILD:'1', MAGI_SESSION:key, PORT:'0'
  };
  if (process.platform === 'win32') env.SystemRoot = process.env.SystemRoot;
  assert.equal(env.AGENT_STANDUP_CODEX, path.join(dir, 'empty'));
  const worker = fork(path.join(root,'core','server.js'), [], {
    env, cwd:dir, execArgv:[], windowsHide:true, stdio:['ignore','ignore','inherit','ipc']
  });
  // IPC-only forks can emit exit without close after an explicit disconnect.
  const closed = new Promise(resolve => {
    worker.once('exit', resolve);
    worker.once('close', resolve);
  });
  try {
    const [message] = await Promise.race([
      once(worker, 'message', {signal:AbortSignal.timeout(10000)}),
      closed.then(code => {throw new Error('Server exited before startup, code ' + code);})
    ]);
    assert.ok(Number.isInteger(message.port) && message.port > 0, message.error || 'Missing worker port');
    const base = 'http://127.0.0.1:' + message.port;
    const auth = {'x-magi-session':key};
    async function get(route, status=200, headers=auth) {
      const response = await fetch(base+route, {headers, redirect:'error', signal:AbortSignal.timeout(5000)});
      assert.equal(response.status, status, route + ' HTTP ' + response.status);
      return response;
    }
    for (const route of ['/', '/api/board', '/asuka/rig.js']) await (await get(route,403,{})).text();
    await (await get('/api/board',403,{'x-magi-session':'wrong'})).text();
    await (await get('/api/board',403,{...auth, origin:'https://example.invalid'})).text();
    const html = await (await get('/')).text();
    assert.match(html, /<title>ASUKA MAGI<\/title>/);
    assert.ok(!html.includes(key), 'Session token in renderer HTML');
    for (const view of ['monitor','call','tree','board']) assert.ok(html.includes('data-v="' + view + '"'), view);
    for (const route of ['/api/board','/api/sessions']) assert.deepEqual(await (await get(route)).json(), []);
    assert.deepEqual(await (await get('/api/prefs')).json(), {});
    await (await get('/api/reply',404)).text();
    const demo = await (await get('/api/session?proj=_demo&id=demo')).json();
    assert.ok(demo.agents.length && demo.events.length, 'Demo timeline missing');
    for (const [,route] of html.matchAll(/(?:src|href)="(\/asuka\/[^"]+\.(?:js|css))"/g)) {
      assert.ok((await (await get(route)).text()).trim().length, route);
    }
    for (const name of ['gendo','school','smile','angry','nap','tsun','scene-school','scene-nerv']) {
      const image = await get('/asuka/art/' + name + '.webp');
      assert.equal(image.headers.get('content-type'), 'image/webp');
      assert.equal(Buffer.from(await image.arrayBuffer()).toString('ascii',8,12), 'WEBP');
    }
    console.log('Local worker OK. Session and origin checks, empty data, demo, views and artwork passed.');
  } finally {
    if (worker.connected) worker.disconnect();
    const force = setTimeout(() => worker.kill('SIGKILL'), 3000);
    const code = await closed;
    clearTimeout(force);
    assert.equal(code, 0, 'Worker did not stop cleanly');
  }
}

async function check() {
  syntax();
  require('./signal-test.cjs');
  require('./i18n-unit.cjs');
  require('./native-l10n.cjs');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'asuka-magi-test-'));
  try { await smoke(dir); }
  finally { fs.rmSync(dir, {recursive:true,force:true,maxRetries:3}); }
  console.log('Worker exited cleanly and temporary profile removed.');
}
check().catch(err => { console.error(err); process.exitCode = 1; });
