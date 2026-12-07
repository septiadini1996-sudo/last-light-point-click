// Playtest video recorder for LAST LIGHT v4.6.1: real clicks through the
// CDP harness while Page.startScreencast collects the frames; ffmpeg
// (run separately) assembles them by their screencast timestamps.
// Route: cover → BEGIN → Night 1 lights the lamp → Night 2 cleans the
// lens → Night 3 meets Tam. Writes frames + a concat list to
// /tmp/ll-frames/.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const CHROME = process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const PORT = 9336;
const BASE = 'http://127.0.0.1:8080';
const DIR = '/tmp/ll-frames';
rmSync(DIR, { recursive: true, force: true });
mkdirSync(DIR, { recursive: true });

const chrome = spawn(CHROME, [
  '--headless', `--remote-debugging-port=${PORT}`, '--window-size=1280,800',
  '--hide-scrollbars', '--mute-audio', '--no-first-run', '--no-sandbox', '--user-data-dir=/tmp/chr-v461-video', 'about:blank',
], { stdio: 'ignore' });

let seq = 0;
const pending = new Map();
const frames = []; // {file, ts}
let ws;
function send(method, params = {}) {
  const id = ++seq;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}
async function ev(expr) {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error('evaluate failed: ' + expr);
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
  await click(24 + idx * 182 + 84, 768);
  await sleep(150);
}
async function use(x, y, item) {
  if (item) await selectItem(item);
  await click(x, y);
  await settle('use');
}
const HS = {
  lens: [888, 330], logbook: [228, 612], pipLamp: [1150, 490], pipGallery: [330, 446],
  cupboard: [300, 430], pantry: [640, 380], wreck: [900, 430], tam: [430, 560],
  stormglass: [1052, 300], flarebox: [1050, 560], rail: [620, 470],
};

try {
  for (let i = 0; i < 60; i++) {
    try { const r = await fetch(`http://127.0.0.1:${PORT}/json/version`); if (r.ok) break; } catch {}
    await sleep(250);
  }
  const t = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  ws.onmessage = (ev2) => {
    const m = JSON.parse(ev2.data);
    if (m.id && pending.has(m.id)) {
      const p = pending.get(m.id); pending.delete(m.id);
      if (m.error) p.reject(new Error(m.method + ': ' + JSON.stringify(m.error))); else p.resolve(m.result);
    } else if (m.method === 'Page.screencastFrame') {
      const n = frames.length;
      const file = `${DIR}/f${String(n).padStart(5, '0')}.jpg`;
      writeFileSync(file, Buffer.from(m.params.data, 'base64'));
      frames.push({ file, ts: m.params.metadata.timestamp });
      send('Page.screencastFrameAck', { sessionId: m.params.sessionId }).catch(() => {});
    }
  };
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });

  await navigate(BASE + '/');
  await sleep(1200);
  await send('Page.startScreencast', { format: 'jpeg', quality: 72, maxWidth: 1280, maxHeight: 800, everyNthFrame: 1 });
  const t0 = Date.now();
  const log = (msg) => console.log(`[+${((Date.now() - t0) / 1000).toFixed(1)}s] ${msg}`);

  await sleep(6000); log('cover held');
  await click(640, 587); await settle('begin'); log('BEGIN → Night 1');
  await use(...HS.logbook); await sleep(4000); log('logbook open held');
  await click(640, 300); await sleep(400); // close the book
  await use(...HS.pipLamp, 'key'); log('key trade done');
  await use(...HS.lens, 'flint'); await sleep(4000); log('lamp lit → Night 2 banner held');
  await travel('cottage');
  await use(...HS.cupboard);
  await use(...HS.pantry);
  await travel('lamp');
  await use(...HS.lens, 'cloth'); await sleep(2000); log('lens cleaned, beam held');
  await use(...HS.stormglass); await sleep(2500); log('storm glass read');
  await travel('gallery');
  await use(...HS.pipGallery, 'fish'); await sleep(2500); log('Pip fed → Night 3');
  await travel('lamp'); await sleep(2000); log('Night 3 banner held');
  await travel('shore');
  await use(...HS.wreck); await sleep(4500); log('wreck dialog held');
  await travel('cottage');
  await use(...HS.cupboard);
  await travel('shore');
  await use(...HS.tam, 'flask'); await sleep(9000); log('Tam dialog held');
  await travel('gallery');
  await use(...HS.flarebox);
  await use(...HS.rail, 'flare'); await sleep(3500); log('flare fired — finale held');
  await send('Page.stopScreencast');

  // Concat list with real per-frame durations from screencast timestamps.
  let list = '';
  let total = 0;
  for (let i = 0; i < frames.length; i++) {
    let d = i + 1 < frames.length ? frames[i + 1].ts - frames[i].ts : 1.5;
    d = Math.min(3.0, Math.max(0.01, d));
    total += d;
    list += `file '${frames[i].file}'\nduration ${d.toFixed(3)}\n`;
  }
  if (frames.length) list += `file '${frames[frames.length - 1].file}'\n`;
  writeFileSync(`${DIR}/list.txt`, list);
  console.log(`frames=${frames.length} assembledDuration=${total.toFixed(1)}s`);
} finally {
  try { ws && ws.close(); } catch {}
  chrome.kill();
}
