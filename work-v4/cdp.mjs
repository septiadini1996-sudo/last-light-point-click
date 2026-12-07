// CDP driver for LAST LIGHT v4: dossier capture + full click playtest.
// Usage: node work-v32/cdp.mjs capture | playtest
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const CHROME = process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const PORT = 9333;
const BASE = 'http://127.0.0.1:8080';
const mode = process.argv[2];

const chrome = spawn(CHROME, [
  '--headless', `--remote-debugging-port=${PORT}`, '--window-size=1280,800',
  '--hide-scrollbars', '--mute-audio', '--no-first-run', '--no-sandbox', '--user-data-dir=/tmp/chr-v4-cdp', 'about:blank',
], { stdio: 'ignore' });

async function waitEndpoint() {
  for (let i = 0; i < 60; i++) {
    try { const r = await fetch(`http://127.0.0.1:${PORT}/json/version`); if (r.ok) return; } catch {}
    await sleep(250);
  }
  throw new Error('chrome debugging endpoint never came up');
}

let seq = 0;
const pending = new Map();
const consoleErrors = [];
let ws;
function send(method, params = {}) {
  const id = ++seq;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

async function connect() {
  await waitEndpoint();
  const t = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) {
      const p = pending.get(m.id); pending.delete(m.id);
      if (m.error) p.reject(new Error(m.method + ': ' + JSON.stringify(m.error))); else p.resolve(m.result);
    } else if (m.method === 'Runtime.exceptionThrown') {
      consoleErrors.push('exception: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
    } else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      consoleErrors.push('console.error: ' + m.params.args.map(a => a.value ?? a.description ?? '').join(' '));
    } else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') {
      consoleErrors.push('log: ' + m.params.entry.text);
    }
  };
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
}

async function ev(expr) {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error('evaluate failed: ' + expr + ' :: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
  return r.result.value;
}

async function navigate(url) {
  await send('Page.navigate', { url });
  for (let i = 0; i < 40; i++) {
    if (await ev('document.readyState').catch(() => '') === 'complete') break;
    await sleep(250);
  }
}

async function click(x, y) {
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
}

// Wait until Wren has finished walking and any pending use has resolved.
async function settle(label) {
  for (let i = 0; i < 60; i++) {
    const s = await ev('(()=>{const w=window.__game; return w? (!w.walking && !w.pendingUse) : false})()').catch(() => false);
    if (s) { await sleep(350); return; }
    await sleep(200);
  }
  throw new Error('settle timeout at ' + label);
}

const TRAVEL = { lamp: 0, gallery: 1, cottage: 2, shore: 3 };
async function travel(loc) {
  const i = TRAVEL[loc];
  await click(24 + i * 196 + 93, 714);
  await settle('travel ' + loc);
}
async function selectItem(id) {
  const idx = await ev(`window.__game.inventory.findIndex(it=>it.id==='${id}')`);
  if (idx < 0) throw new Error('item not in inventory: ' + id);
  await click(24 + idx * 150 + 68, 768);
  await sleep(150);
}
async function use(hotspot, x, y, item) {
  if (item) await selectItem(item);
  await click(x, y);
  await settle('use ' + hotspot);
}
const HS = {
  lens: [888, 330], logbook: [228, 612], pipLamp: [1150, 490], pipGallery: [330, 446],
  flarebox: [1050, 560], rail: [620, 470], stormglass: [1052, 300],
  cupboard: [300, 430], pantry: [640, 380], wreck: [900, 430], tam: [430, 560],
};
async function closeBook() {
  if (await ev('window.__game.screen') === 'logbook') { await click(640, 300); await sleep(300); }
}

async function playGoodRun(choiceIdx) {
  await navigate(BASE + '/');
  await sleep(700);
  await click(640, 587); // BEGIN THE FIRST NIGHT
  await settle('begin');
  // Night 1
  await use('logbook', ...HS.logbook); await closeBook();
  await use('pip', ...HS.pipLamp, 'key');
  await use('lens', ...HS.lens, 'flint');
  // Night 2
  await travel('cottage');
  await use('cupboard', ...HS.cupboard);
  await use('pantry', ...HS.pantry);
  await travel('lamp');
  await use('lens', ...HS.lens, 'cloth');
  await travel('gallery');
  await use('pip', ...HS.pipGallery, 'fish');
  await travel('lamp');
  // Night 3
  await travel('shore');
  await use('wreck', ...HS.wreck);
  await travel('cottage');
  await use('cupboard', ...HS.cupboard);
  await travel('shore');
  await use('tam', ...HS.tam, 'flask');
  await travel('gallery');
  await use('flarebox', ...HS.flarebox);
  await use('rail', ...HS.rail, 'flare');
  await travel('lamp');
  // Night 4
  await use('logbook', ...HS.logbook); await closeBook();
  await travel('cottage');
  await use('cupboard', ...HS.cupboard);
  await travel('lamp');
  await use('lens', ...HS.lens, 'lastwick');
  await use('lens', ...HS.lens, 'flint');
  const open = await ev('window.__game.choiceOpen');
  if (!open) throw new Error('choice panel never opened');
  await click(640, 300 + choiceIdx * 68 + 27);
  await sleep(600);
}

async function capture() {
  const shots = [['cover', '1-cover.jpg'], ['storm', '2-storm.jpg'], ['logbook', '3-logbook.jpg'], ['endings', '4-endings.jpg']];
  for (const [name, file] of shots) {
    await navigate(`${BASE}/?shot=${name}&seed=1`);
    for (let i = 0; i < 60; i++) {
      if (await ev('window.__shotReady === true').catch(() => false)) break;
      await sleep(200);
    }
    await sleep(700);
    const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 88 });
    writeFileSync('screenshots/' + file, Buffer.from(r.data, 'base64'));
    console.log('captured', file);
  }
}

const results = [];
function check(n, label, ok, detail = '') {
  results.push({ n, label, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} #${n} ${label}${detail ? ' — ' + detail : ''}`);
}

async function playtest() {
  // ---- Run A: full good path with staged assertions, ending ENDURES ----
  await navigate(BASE + '/');
  await sleep(700);
  check(1, 'Title screen tampil', await ev('window.__game.screen') === 'title');
  await click(640, 587); await settle('begin');
  check(2, 'Begin → Night 1 play', (await ev('window.__game.screen')) === 'play' && (await ev('window.__game.night')) === 1);
  await use('logbook', ...HS.logbook);
  check(3, 'Logbook terbuka lalu tertutup', (await ev('window.__game.screen')) === 'logbook' && (await ev('window.__game.logRead')) === true);
  await closeBook();
  await use('pip', ...HS.pipLamp);
  const dlg = await ev('window.__game.dialog.text');
  check(4, 'Pip bicara (dialog terisi)', typeof dlg === 'string' && dlg.length > 0, JSON.stringify(dlg).slice(0, 60));
  await use('pip', ...HS.pipLamp, 'key');
  check(5, 'Trade key→wick', await ev("window.__game.traded && window.__game.inventory.some(i=>i.id==='wick') && !window.__game.inventory.some(i=>i.id==='key')"));
  await use('lens', ...HS.lens, 'flint');
  check(6, 'Lens+flint → lampu menyala, Night 2', (await ev('window.__game.lit')) === true && (await ev('window.__game.night')) === 2);
  await travel('cottage');
  await use('cupboard', ...HS.cupboard);
  check(7, 'N2 cupboard → cloth', await ev("window.__game.clothTaken && window.__game.inventory.some(i=>i.id==='cloth')"));
  await use('pantry', ...HS.pantry);
  check(8, 'N2 pantry → fish', await ev("window.__game.fishTaken && window.__game.inventory.some(i=>i.id==='fish')"));
  await travel('lamp');
  await use('lens', ...HS.lens, 'cloth');
  check(9, 'Lens+cloth → lens bersih', await ev('window.__game.lensCleaned') === true);
  await travel('gallery');
  await use('pip', ...HS.pipGallery, 'fish');
  check(10, 'Pip diberi fish → pipFed, trust naik', (await ev('window.__game.pipFed')) === true && (await ev('window.__game.trust')) > 50, 'trust=' + await ev('window.__game.trust'));
  await travel('lamp');
  check(11, 'Night 3 tiba', (await ev('window.__game.night')) === 3);
  await travel('shore');
  await use('wreck', ...HS.wreck);
  check(12, 'Wreck → Tam ditemukan', await ev('window.__game.tamMet') === true);
  await travel('cottage');
  await use('cupboard', ...HS.cupboard);
  await travel('shore');
  await use('tam', ...HS.tam, 'flask');
  check(13, 'Tam+flask → tamFlasked', await ev('window.__game.tamFlasked') === true);
  await travel('gallery');
  await use('flarebox', ...HS.flarebox);
  await use('rail', ...HS.rail, 'flare');
  check(14, 'Flare ditembakkan → Night 4', (await ev('window.__game.flareFired')) === true && (await ev('window.__game.night')) === 4);
  await travel('lamp');
  await use('logbook', ...HS.logbook); await closeBook();
  await travel('cottage');
  await use('cupboard', ...HS.cupboard);
  const hasLast = await ev("window.__game.lastWickTaken && window.__game.inventory.some(i=>i.id==='lastwick')");
  await travel('lamp');
  await use('lens', ...HS.lens, 'lastwick');
  await use('lens', ...HS.lens, 'flint');
  check(15, 'N4 lastwick → panel pilihan terbuka', hasLast && (await ev('window.__game.choiceOpen')) === true);
  await click(640, 300 + 0 * 68 + 27); await sleep(600);
  const endA = await ev('window.__game.endingId');
  const trustA = await ev('window.__game.trust');
  check(16, 'Ending ENDURES tercapai, Trust 95', (await ev('window.__game.screen')) === 'ending' && endA === 'endures' && trustA === 95, `ending=${endA} trust=${trustA}`);
  // ---- Run B: REMEMBERS ----
  await playGoodRun(1);
  const endB = await ev('window.__game.endingId');
  check(17, 'Run B ending REMEMBERS tercapai', (await ev('window.__game.screen')) === 'ending' && endB === 'remembers', `ending=${endB}`);
  // ---- Run C: DARK ----
  await playGoodRun(2);
  const endC = await ev('window.__game.endingId');
  const okC = (await ev('window.__game.screen')) === 'ending' && endC === 'dark';
  console.log(`${okC ? 'PASS' : 'FAIL'} #18 Run C ending DARK tercapai — ending=${endC}`);
  results.push({ n: 18, label: 'Run C ending DARK', ok: okC });
  check(19, 'Nol console error di semua run', consoleErrors.length === 0, consoleErrors.slice(0, 3).join(' | '));
  const passed = results.filter(r => r.ok).length;
  console.log(`\nPLAYTEST: ${passed}/${results.length} PASS`);
}

try {
  await connect();
  if (mode === 'capture') await capture();
  else if (mode === 'playtest') await playtest();
  else throw new Error('mode?');
} finally {
  try { ws && ws.close(); } catch {}
  chrome.kill();
}
