// LAST LIGHT — the boot, the loop and the screens. One click means walk and
// then use, together: Wren crosses the room to the hotspot and the answer
// happens when she arrives, never before. Travel between the four places
// is one click on the bar; the book opens and closes with one click; the
// last night's choice is three buttons and no take-backs.

import { VIEW_WIDTH, VIEW_HEIGHT, LOCATIONS, WALK_SPEED_PX_PER_SEC, ENDING_RESTART_DELAY_MS } from './config.js';
import { freshWorld, selectedItem, activeHotspots } from './world.js';
import { LINES, say, useHotspot, chooseEnding } from './story.js';
import { renderFrame } from './render.js';
import { preloadAssets } from './assets.js';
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
  const h = activeHotspots(world)[hotspotId];
  if (!h) return;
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

// Walk the story to another place: the walk in progress is forgotten, the
// dialogue closes, and Wren arrives at the new place's threshold.
function travelTo(locationId) {
  if (locationId === world.location) return;
  world.location = locationId;
  world.wrenX = LOCATIONS[locationId].enterX;
  world.walkTargetX = null;
  world.pendingUse = null;
  world.walking = false;
  world.selectedSlot = -1;
  world.dialogShown = false;
  playSound('click');
  announce(`Wren goes to ${LOCATIONS[locationId].label.toLowerCase()}.`);
}

function startRun() {
  const fresh = freshWorld();
  Object.assign(world, fresh);
  world.screen = 'play';
  world.startedAt = Date.now();
  say(world, 'WREN', LINES.opening);
  announce(world.dialog.text);
  playSound('click');
}

function restartNight() {
  startRun();
}

function onTap(x, y, hotspotId, slot, ui) {
  // The title screen: begin a run, or open the endings gallery.
  if (world.screen === 'title') {
    if (ui && ui.kind === 'begin') startRun();
    else if (ui && ui.kind === 'titleGallery') {
      world.screen = 'gallery';
      playSound('page');
    }
    return;
  }
  // The gallery: any click returns to the title.
  if (world.screen === 'gallery') {
    world.screen = 'title';
    playSound('click');
    return;
  }
  // The open logbook: any click closes it.
  if (world.screen === 'logbook') {
    world.screen = 'play';
    playSound('page');
    return;
  }
  // The ending screen: its two buttons, once the guard has passed.
  if (world.screen === 'ending') {
    if (Date.now() - world.endingEnteredAt <= ENDING_RESTART_DELAY_MS) return;
    if (ui && ui.kind === 'again') restartNight();
    else if (ui && ui.kind === 'endingGallery') {
      world.screen = 'gallery';
      playSound('page');
    }
    return;
  }
  // The Night 4 choice is up: only its buttons answer.
  if (world.choiceOpen) {
    if (ui && ui.kind === 'choice') {
      const sound = chooseEnding(world, ui.index);
      playSound(sound);
      announce(world.dialog.text);
    }
    return;
  }
  world.clicks += 1;
  // A travel chip: walk the story to another place.
  if (ui && ui.kind === 'travel') {
    travelTo(ui.id);
    return;
  }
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

// The paintings load first: no frame is drawn until the whole world
// has arrived, so a shot can never catch a half-painted room.
preloadAssets().then(() => {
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
});
