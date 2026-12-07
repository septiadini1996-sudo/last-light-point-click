// LAST LIGHT — the hands: mouse and keyboard, hovered hotspots, the travel
// chips, the buttons, and the cursor that says what answers back. It only
// translates pointers into intents; the story decides what an intent does.

import {
  VIEW_WIDTH, VIEW_HEIGHT, SLOT_X0, SLOT_STEP, SLOT_W, SLOT_H, SLOT_Y,
  TRAVEL_Y, TRAVEL_H, TRAVEL_X0, TRAVEL_STEP, TRAVEL_W, LOCATION_ORDER,
  TITLE_BEGIN, TITLE_GALLERY, ENDING_AGAIN, ENDING_GALLERY,
  CHOICE_X, CHOICE_W, CHOICE_H, CHOICE_Y0, CHOICE_STEP, ENDINGS,
} from './config.js';
import { activeHotspots } from './world.js';

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

// Which inventory slot, if any, sits under this point? The strip draws as
// many slots as Wren has items.
export function slotAt(world, x, y) {
  if (y < SLOT_Y || y > SLOT_Y + SLOT_H) return -1;
  for (let i = 0; i < world.inventory.length; i++) {
    const sx = SLOT_X0 + i * SLOT_STEP;
    if (x >= sx && x <= sx + SLOT_W) return i;
  }
  return -1;
}

// Which travel chip, if any? Returns a location id or null.
export function travelAt(x, y) {
  if (y < TRAVEL_Y || y > TRAVEL_Y + TRAVEL_H) return null;
  for (let i = 0; i < LOCATION_ORDER.length; i++) {
    const sx = TRAVEL_X0 + i * TRAVEL_STEP;
    if (x >= sx && x <= sx + TRAVEL_W) return LOCATION_ORDER[i];
  }
  return null;
}

// Which hotspot of the current place, if any?
export function hotspotAt(world, x, y) {
  const spots = activeHotspots(world);
  for (const key of Object.keys(spots)) {
    const h = spots[key];
    const dx = x - h.x;
    const dy = y - h.y;
    if (dx * dx + dy * dy <= h.radius * h.radius) return key;
  }
  return null;
}

// The UI intent under a point, given the screen the game is on. Returns
// null when the point means "the world" (a hotspot, a slot, or plain
// ground) rather than a button.
export function uiAt(world, x, y) {
  if (world.screen === 'title') {
    if (inRect(x, y, TITLE_BEGIN)) return { kind: 'begin' };
    if (inRect(x, y, TITLE_GALLERY)) return { kind: 'titleGallery' };
    return null;
  }
  if (world.screen === 'ending') {
    if (inRect(x, y, ENDING_AGAIN)) return { kind: 'again' };
    if (inRect(x, y, ENDING_GALLERY)) return { kind: 'endingGallery' };
    return null;
  }
  if (world.screen === 'play' && world.choiceOpen) {
    for (let i = 0; i < ENDINGS.length; i++) {
      const r = { x: CHOICE_X, y: CHOICE_Y0 + i * CHOICE_STEP, w: CHOICE_W, h: CHOICE_H };
      if (inRect(x, y, r)) return { kind: 'choice', index: i };
    }
    return null;
  }
  if (world.screen === 'play') {
    const loc = travelAt(x, y);
    if (loc) return { kind: 'travel', id: loc };
  }
  return null;
}

// Logical 1280x800 coordinates from a pointer event on a scaled canvas.
function toLogical(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_HEIGHT,
  };
}

// hooks: { onHover(id|null), onTap(x, y, hotspotId|null, slotIndex, ui|null),
//          onSelectSlot(slotIndex) }
export function attachInput(canvas, world, hooks) {
  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(canvas, event);
    world.mouseX = p.x;
    world.mouseY = p.y;
    const ui = uiAt(world, p.x, p.y);
    const hit = world.screen === 'play' && !world.choiceOpen ? hotspotAt(world, p.x, p.y) : null;
    const slot = hit || ui ? -1 : slotAt(world, p.x, p.y);
    world.hover = hit;
    world.hoverSlot = slot;
    canvas.style.cursor = hit || slot >= 0 || ui ? 'pointer' : 'default';
    hooks.onHover(hit);
  });

  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(canvas, event);
    world.mouseX = p.x;
    world.mouseY = p.y;
    const ui = uiAt(world, p.x, p.y);
    const hit = !ui && world.screen === 'play' && !world.choiceOpen ? hotspotAt(world, p.x, p.y) : null;
    const slot = hit || ui ? -1 : slotAt(world, p.x, p.y);
    hooks.onTap(p.x, p.y, hit, slot, ui);
  });

  window.addEventListener('keydown', (event) => {
    if (event.key >= '1' && event.key <= '4') hooks.onSelectSlot(Number(event.key) - 1);
    if (event.key === 'Escape') hooks.onSelectSlot(-1);
  });
}
