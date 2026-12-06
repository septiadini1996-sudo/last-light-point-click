// LAST LIGHT — the boot, the loop and the screens. One click means walk and
// then use, together: Wren crosses the room to the hotspot and the answer
// happens when she arrives, never before.

import { VIEW_WIDTH, VIEW_HEIGHT, HOTSPOTS, WALK_SPEED_PX_PER_SEC, ENDING_RESTART_DELAY_MS } from './config.js';
import { freshWorld, selectedItem } from './world.js';
import { LINES, say, useHotspot } from './story.js';
import { renderFrame } from './render.js';
import { attachInput } from './input.js';
import { playSound } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

function fitCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = VIEW_WIDTH * dpr;
  canvas.height = VIEW_HEIGHT * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

const world = freshWorld();
world.mouseX = 0;
world.mouseY = 0;
world.hover = null;
world.hoverSlot = -1;
// Exposed for playtesting (and for the maker to verify the state by hand).
window.__game = world;

function announce(text) {
  if (statusLine) statusLine.textContent = text;
}

// Send Wren walking to a hotspot; the use waits until she arrives.
function walkToUse(hotspotId) {
  const h = HOTSPOTS[hotspotId];
  world.walkTargetX = h.standX;
  world.pendingUse = hotspotId;
  world.walking = true;
  world.dialogShown = false;
}

function arriveAndUse() {
  const hotspotId = world.pendingUse;
  world.pendingUse = null;
  world.walking = false;
  if (!hotspotId) return;
  const item = selectedItem(world);
  const sound = useHotspot(world, hotspotId, item);
  world.selectedSlot = -1;
  playSound(sound);
  announce(world.dialog.text);
}

function onTap(x, y, hotspotId, slot) {
  // The title screen: any click begins the night.
  if (world.screen === 'title') {
    world.screen = 'play';
    world.startedAt = Date.now();
    say(world, 'WREN', LINES.opening);
    announce(world.dialog.text);
    playSound('click');
    return;
  }
  // The ending screen: a click after the guard restarts the night.
  if (world.screen === 'ending') {
    if (Date.now() - world.endingEnteredAt > ENDING_RESTART_DELAY_MS) {
      restartNight();
    }
    return;
  }
  world.clicks += 1;
  // An inventory slot: pick the item up, or put it back down.
  if (slot >= 0) {
    const item = world.inventory[slot];
    if (item && item.id !== 'empty') {
      world.selectedSlot = world.selectedSlot === slot ? -1 : slot;
      playSound('click');
    }
    return;
  }
  // A hotspot: walk there, then use it.
  if (hotspotId) {
    walkToUse(hotspotId);
    playSound('click');
    return;
  }
  // Anywhere else: the line is read, and the box closes.
  world.dialogShown = false;
}

function restartNight() {
  const keepClicks = 0;
  const fresh = freshWorld();
  Object.assign(world, fresh);
  world.clicks = keepClicks;
  world.screen = 'play';
  world.startedAt = Date.now();
  say(world, 'WREN', LINES.opening);
  announce(world.dialog.text);
}

attachInput(canvas, world, {
  onHover: () => {},
  onTap,
  onSelectSlot: (slot) => {
    const item = slot >= 0 ? world.inventory[slot] : null;
    if (slot >= 0 && item && item.id !== 'empty') {
      world.selectedSlot = world.selectedSlot === slot ? -1 : slot;
    } else {
      world.selectedSlot = -1;
    }
  },
});

// Walk a step toward the target; arrive when close enough.
function stepWalk(dtMs) {
  if (!world.walking || world.walkTargetX === null) return;
  const step = (WALK_SPEED_PX_PER_SEC * dtMs) / 1000;
  const dx = world.walkTargetX - world.wrenX;
  if (Math.abs(dx) <= step) {
    world.wrenX = world.walkTargetX;
    world.walkTargetX = null;
    arriveAndUse();
  } else {
    world.wrenX += Math.sign(dx) * step;
  }
}

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(now - lastTime, 100);
  lastTime = now;
  stepWalk(dt);
  renderFrame(ctx, world, now);
  requestAnimationFrame(loop);
}

// Shots stage the scene through the real rules, then flag readiness.
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
if (shotName) {
  stageShot(world, shotName, params.get('seed') || '1');
  renderFrame(ctx, world, 0);
  renderFrame(ctx, world, 16);
  window.__shotReady = true;
} else {
  requestAnimationFrame(loop);
}
