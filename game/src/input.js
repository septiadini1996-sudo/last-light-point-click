// LAST LIGHT — the hands: mouse and keyboard, hovered hotspots, the cursor
// that says what answers back. It only translates pointers into intents;
// the story decides what an intent does.

import { HOTSPOTS, VIEW_WIDTH, VIEW_HEIGHT } from './config.js';

// The inventory strip's two slots, in the same geometry render.js draws.
const SLOT_Y = VIEW_HEIGHT - 64 + 8;
const SLOT_W = 136;
const SLOT_H = 48;

function slotAt(x, y) {
  if (y < SLOT_Y || y > SLOT_Y + SLOT_H) return -1;
  for (let i = 0; i < 2; i++) {
    const sx = 24 + i * 150;
    if (x >= sx && x <= sx + SLOT_W) return i;
  }
  return -1;
}

function hotspotAt(x, y) {
  for (const key of Object.keys(HOTSPOTS)) {
    const h = HOTSPOTS[key];
    const dx = x - h.x;
    const dy = y - h.y;
    if (dx * dx + dy * dy <= h.radius * h.radius) return key;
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

// hooks: { onHover(id|null), onTap(x, y, hotspotId|null, slotIndex) }
export function attachInput(canvas, world, hooks) {
  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(canvas, event);
    world.mouseX = p.x;
    world.mouseY = p.y;
    const hit = hotspotAt(p.x, p.y);
    const slot = hit ? -1 : slotAt(p.x, p.y);
    world.hover = hit;
    world.hoverSlot = slot;
    canvas.style.cursor = hit || slot >= 0 ? 'pointer' : 'default';
    hooks.onHover(hit);
  });

  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(canvas, event);
    world.mouseX = p.x;
    world.mouseY = p.y;
    const hit = hotspotAt(p.x, p.y);
    const slot = hit ? -1 : slotAt(p.x, p.y);
    hooks.onTap(p.x, p.y, hit, slot);
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === '1') hooks.onSelectSlot(0);
    if (event.key === '2') hooks.onSelectSlot(1);
    if (event.key === 'Escape') hooks.onSelectSlot(-1);
  });
}
