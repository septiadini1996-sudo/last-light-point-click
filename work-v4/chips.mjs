// Chip verification for LAST LIGHT v4.6.1: read the staged worlds and
// print the values the three status chips must show, from the game state
// itself (trust, pipMemory vs the logbook list, lit / night / lensCleaned).
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';

const CHROME = process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const PORT = 9335;
const BASE = 'http://127.0.0.1:8080';
const chrome = spawn(CHROME, [
  '--headless', `--remote-debugging-port=${PORT}`, '--window-size=1280,800',
  '--hide-scrollbars', '--mute-audio', '--no-first-run', '--no-sandbox', '--user-data-dir=/tmp/chr-v461-chips', 'about:blank',
], { stdio: 'ignore' });

let seq = 0;
const pending = new Map();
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
      if (m.error) p.reject(new Error(m.method)); else p.resolve(m.result);
    }
  };
  await send('Page.enable');
  await send('Runtime.enable');
  for (const shot of ['storm', 'tam']) {
    await send('Page.navigate', { url: `${BASE}/?shot=${shot}&seed=1` });
    for (let i = 0; i < 60; i++) {
      if (await ev('window.__shotReady === true').catch(() => false)) break;
      await sleep(200);
    }
    const s = await ev(`(()=>{const w=window.__game;return {night:w.night,trust:w.trust,mem:w.pipMemory,lit:w.lit,cleaned:w.lensCleaned}})()`);
    const light = !s.lit ? 'DARK' : (s.night === 2 && !s.cleaned) ? 'DIMMED' : 'LIT';
    console.log(`${shot}: TRUST ${s.trust} / 100 · MEMORY ${s.mem.length} / 4 ${JSON.stringify(s.mem)} · LIGHT ${light} (lit=${s.lit}, night=${s.night}, lensCleaned=${s.cleaned})`);
  }
} finally {
  try { ws && ws.close(); } catch {}
  chrome.kill();
}
