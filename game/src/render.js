// LAST LIGHT — the frame on top of the paintings: HUD with the night, the
// place and Pip's trust; the travel bar; the dialogue box; the inventory
// strip; the Night 4 choice; the grown logbook; the endings gallery; the
// title and ending screens; and the little verb label by the cursor.

import {
  PALETTE, VIEW_WIDTH, VIEW_HEIGHT, NIGHTS, LOCATIONS, LOCATION_ORDER, ENDINGS,
  STRIP_Y, SLOT_X0, SLOT_STEP, SLOT_W, SLOT_H, SLOT_Y,
  TRAVEL_Y, TRAVEL_H, TRAVEL_X0, TRAVEL_STEP, TRAVEL_W,
  TITLE_BEGIN, TITLE_GALLERY, ENDING_AGAIN, ENDING_GALLERY,
  CHOICE_X, CHOICE_W, CHOICE_H, CHOICE_Y0, CHOICE_STEP,
} from './config.js';
import { drawScene, drawPainting } from './paint.js';
import { IMAGES } from './assets.js';
import { objectiveText, selectedItem, activeHotspots, endingsSeen } from './world.js';
import { verbFor, endingAvailable, endingLockedReason } from './story.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// The bottom colours (v4.3 → v4.4 → v4.5 → v4.6): the owner's word
// across four rounds is that NO solid band may cross the painting —
// not the title band (gone in v4.4), not the travel bar or the
// inventory strip (gone in v4.5). What remains floats on the scene
// itself, and in v4.6 the last two coloured fills go as well, on the
// owner's word from his storm screenshot: the inventory slots lose
// their cream — they are neutral dark-glass boxes now, the item's
// name in cream on the glass — and the lit travel pill is NOT teal:
// it burns lamplight amber, the colour of the lamp Wren stands
// beside, with dark-brown ink on the glow. Unlit pills stay neutral
// dark glass, and every floating word is cream held readable by a
// soft neutral shadow.
const BANNER_TAB_OFF = 'rgba(12,20,22,0.55)';
const BANNER_CREAM = '#f6f0e2';
const FLOAT_SHADOW = 'rgba(0,0,0,0.6)';
// v4.6: the inventory slot — dark glass, a thin pale rim, no cream fill.
const SLOT_GLASS = 'rgba(12,20,22,0.55)';
const SLOT_GLASS_SEL = 'rgba(26,40,42,0.68)';
const SLOT_RIM = 'rgba(246,240,226,0.35)';
// v4.6: the lit travel pill — lamplight, lit top to shaded base, a
// bronze rim, and the almanac's dark-brown ink on top of the light.
const LAMP_TOP = '#e8b34b';
const LAMP_BASE = '#d9a441';
const LAMP_EDGE = '#8a6a2a';
const LAMP_INK = '#302719';
const LAMP_GLOW = 'rgba(232,179,75,0.55)';

// A page of the keeper's almanac: full cream paper bound in teal, dark
// brown ink on top — the winners' UI material, a printed page laid over
// the painted night.
function drawPanel(ctx, x, y, w, h, r) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, 'rgba(248,239,219,0.97)');
  g.addColorStop(0.5, 'rgba(243,233,207,0.97)');
  g.addColorStop(1, 'rgba(236,220,186,0.97)');
  ctx.fillStyle = g;
  ctx.strokeStyle = PALETTE.teal;
  ctx.lineWidth = 2.2;
  roundRect(ctx, x, y, w, h, r);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(49,117,101,0.28)';
  ctx.lineWidth = 1;
  roundRect(ctx, x + 3, y + 3, w - 6, h - 6, Math.max(2, r - 3));
  ctx.stroke();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 99) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  let lines = 0;
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
      lines += 1;
      if (lines >= maxLines) return cy;
    } else {
      line = trial;
    }
  }
  ctx.fillText(line, x, cy);
  return cy + lineHeight;
}

// The inventory icons are cut from one painting of the keeper's things
// laid out on slate — the same brush, the same lamplight as the world.
// Source rectangles are in the sheet's own 1280x800 space.
const ICON_SRC = {
  key: [105, 465, 200, 175],
  flint: [255, 445, 180, 175],
  wick: [435, 455, 185, 165],
  lastwick: [435, 455, 185, 165],
  cloth: [615, 465, 195, 155],
  fish: [795, 455, 200, 155],
  flask: [945, 415, 155, 215],
  flare: [1060, 350, 140, 300],
};

function drawItemIcon(ctx, itemId, x, y) {
  const sheet = IMAGES.icons;
  const src = ICON_SRC[itemId];
  if (sheet && src) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, 42, 28);
    ctx.clip();
    ctx.drawImage(sheet, src[0], src[1], src[2], src[3], x, y, 42, 28);
    ctx.restore();
    return;
  }
  if (itemId === 'key') {
    ctx.strokeStyle = PALETTE.amber;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x + 8, y + 14, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 16, y + 14);
    ctx.lineTo(x + 34, y + 14);
    ctx.moveTo(x + 28, y + 14);
    ctx.lineTo(x + 28, y + 21);
    ctx.moveTo(x + 34, y + 14);
    ctx.lineTo(x + 34, y + 21);
    ctx.stroke();
  } else if (itemId === 'flint') {
    ctx.fillStyle = '#9aa4b2';
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 24);
    ctx.lineTo(x + 30, y + 4);
    ctx.lineTo(x + 38, y + 12);
    ctx.lineTo(x + 12, y + 28);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.amber;
    ctx.beginPath();
    ctx.arc(x + 36, y + 6, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'wick' || itemId === 'lastwick') {
    ctx.strokeStyle = itemId === 'lastwick' ? PALETTE.amber : PALETTE.cream;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x + 18, y + 15, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 18, y + 15, 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 18, y + 4);
    ctx.lineTo(x + 30, y - 2);
    ctx.stroke();
  } else if (itemId === 'cloth') {
    ctx.fillStyle = '#d9c9a3';
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 8);
    ctx.lineTo(x + 34, y + 4);
    ctx.lineTo(x + 38, y + 22);
    ctx.lineTo(x + 8, y + 27);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,70,40,0.6)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 14);
    ctx.lineTo(x + 34, y + 10);
    ctx.stroke();
  } else if (itemId === 'fish') {
    ctx.fillStyle = '#b07a3f';
    ctx.beginPath();
    ctx.ellipse(x + 20, y + 15, 14, 8, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 32, y + 10);
    ctx.lineTo(x + 40, y + 4);
    ctx.lineTo(x + 40, y + 22);
    ctx.lineTo(x + 31, y + 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2a1f10';
    ctx.beginPath();
    ctx.arc(x + 11, y + 12, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'flask') {
    ctx.fillStyle = '#7a4a22';
    ctx.beginPath();
    ctx.moveTo(x + 14, y + 10);
    ctx.lineTo(x + 26, y + 10);
    ctx.lineTo(x + 30, y + 28);
    ctx.lineTo(x + 10, y + 28);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(x + 16, y + 2, 8, 9);
    ctx.fillStyle = 'rgba(245,230,200,0.8)';
    ctx.fillRect(x + 15, y + 16, 10, 4);
  } else if (itemId === 'flare') {
    ctx.fillStyle = '#a03028';
    ctx.fillRect(x + 15, y + 4, 9, 26);
    ctx.fillStyle = '#d9483b';
    ctx.fillRect(x + 15, y + 4, 9, 7);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 9px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('F', x + 20, y + 24);
  }
}

function drawInventory(ctx, world) {
  // v4.5: no strip under the slots — the painting runs to the bottom
  // edge of the frame and the slot boxes float on it. v4.6: the boxes
  // lose their cream fill on the owner's word — dark glass with a thin
  // pale rim, the keeper's things showing through the glass, and each
  // item's name in cream on the glass. A box, but no cream in it.
  world.inventory.forEach((item, i) => {
    const x = SLOT_X0 + i * SLOT_STEP;
    const y = SLOT_Y;
    const selected = world.selectedSlot === i && item.id !== 'empty';
    ctx.fillStyle = selected ? SLOT_GLASS_SEL : SLOT_GLASS;
    ctx.strokeStyle = selected ? BANNER_CREAM : SLOT_RIM;
    ctx.lineWidth = selected ? 2 : 1.2;
    roundRect(ctx, x, y, SLOT_W, SLOT_H, 8);
    ctx.fill();
    ctx.stroke();
    if (item.id === 'empty') {
      ctx.strokeStyle = 'rgba(246,240,226,0.3)';
      ctx.setLineDash([4, 4]);
      roundRect(ctx, x + 10, y + 10, 28, 28, 6);
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      drawItemIcon(ctx, item.id, x + 10, y + 10);
      ctx.save();
      ctx.shadowColor = FLOAT_SHADOW;
      ctx.shadowBlur = 3;
      ctx.shadowOffsetY = 1;
      ctx.fillStyle = BANNER_CREAM;
      ctx.font = '13px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText(item.label, x + 58, y + 29);
      ctx.restore();
    }
  });
  // The word INVENTORY floats on the scene in cream on a neutral
  // shadow. It starts past the last slot's own label, measured, so a
  // long name ("LINEN CLOTH", "THE LAST WICK") can never run under it
  // the way it did on the old strip.
  const count = world.inventory.length;
  let labelX = SLOT_X0 + count * SLOT_STEP + 2;
  if (count > 0) {
    const last = world.inventory[count - 1];
    const lastX = SLOT_X0 + (count - 1) * SLOT_STEP;
    let end = lastX + SLOT_W;
    if (last.id !== 'empty') {
      ctx.font = '13px Georgia, serif';
      end = Math.max(end, lastX + 58 + ctx.measureText(last.label).width);
    }
    labelX = end + 14;
  }
  ctx.save();
  ctx.shadowColor = FLOAT_SHADOW;
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 1;
  ctx.fillStyle = BANNER_CREAM;
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', labelX, STRIP_Y + 38);
  ctx.restore();
}

// The travel pills: four chips, one per location; the lit one is where
// Wren stands. This is the map — click a chip to walk the story there.
// v4.5: the bar behind them is gone; each pill floats on the painting
// on its own. v4.6: the lit pill is NOT teal, on the owner's word — it
// burns lamplight amber with dark-brown ink, the one lit window in a
// row of dark glass; the rest stay neutral dark glass with cream text.
function drawTravelBar(ctx, world) {
  LOCATION_ORDER.forEach((id, i) => {
    const x = TRAVEL_X0 + i * TRAVEL_STEP;
    const here = world.location === id;
    if (here) {
      const g = ctx.createLinearGradient(0, TRAVEL_Y, 0, TRAVEL_Y + TRAVEL_H);
      g.addColorStop(0, LAMP_TOP);
      g.addColorStop(1, LAMP_BASE);
      ctx.save();
      ctx.shadowColor = LAMP_GLOW;
      ctx.shadowBlur = 12;
      ctx.fillStyle = g;
      roundRect(ctx, x, TRAVEL_Y, TRAVEL_W, TRAVEL_H, 7);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = LAMP_EDGE;
      ctx.lineWidth = 2;
      roundRect(ctx, x, TRAVEL_Y, TRAVEL_W, TRAVEL_H, 7);
      ctx.stroke();
      ctx.fillStyle = LAMP_INK;
    } else {
      ctx.fillStyle = BANNER_TAB_OFF;
      ctx.strokeStyle = SLOT_RIM;
      ctx.lineWidth = 1.2;
      roundRect(ctx, x, TRAVEL_Y, TRAVEL_W, TRAVEL_H, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(246,240,226,0.85)';
    }
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(LOCATIONS[id].label, x + TRAVEL_W / 2, TRAVEL_Y + 19);
  });
  // The night, floating at the right end where the bar used to run.
  const night = NIGHTS[world.night - 1];
  ctx.save();
  ctx.shadowColor = FLOAT_SHADOW;
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 1;
  ctx.fillStyle = BANNER_CREAM;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`NIGHT ${night.n} — ${night.title}`, VIEW_WIDTH - 24, TRAVEL_Y + 19);
  ctx.restore();
}

// Pip's trust, top right: a small heart, a brass bar, and the number.
// v4.6.1: the status row — three cards of one family, on the owner's
// word: PIP'S TRUST (the heart), PIP'S MEMORY (the feather) and THE
// LIGHT (the lantern), side by side at the top right. Every number and
// state on them is the game's own, read at the moment of the paint:
// trust is world.trust; the memory count is world.pipMemory against the
// four memories story.js can ever grant (the brass key trade, a fish in
// the storm, the red flare, the last night); the light is world.lit,
// DIMMED on the filmed lens of Night 2, whose glow paint.js draws wide
// and weak at 0.32 strength until the glass is cleaned.
const CHIP_W = 200;
const CHIP_H = 46;
const CHIP_GAP = 10;
const CHIP_Y = 18;
const PIP_MEMORY_TOTAL = 4;

function lightState(world) {
  if (!world.lit) return 'DARK';
  if (world.night === 2 && !world.lensCleaned) return 'DIMMED';
  return 'LIT';
}

function drawTrust(ctx, world, x) {
  const y = CHIP_Y;
  drawPanel(ctx, x, y, CHIP_W, CHIP_H, 9);
  // The heart.
  ctx.fillStyle = '#c94f43';
  ctx.beginPath();
  ctx.moveTo(x + 21, y + 33);
  ctx.bezierCurveTo(x + 4, y + 17, x + 10, y + 6, x + 21, y + 14);
  ctx.bezierCurveTo(x + 32, y + 6, x + 38, y + 17, x + 21, y + 33);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText("PIP'S TRUST", x + 38, y + 20);
  ctx.fillStyle = 'rgba(49,117,101,0.18)';
  roundRect(ctx, x + 38, y + 27, 88, 9, 4.5);
  ctx.fill();
  ctx.fillStyle = PALETTE.teal;
  if (world.trust > 0) {
    roundRect(ctx, x + 38, y + 27, Math.max(9, (88 * world.trust) / 100), 9, 4.5);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '12px Georgia, serif';
  ctx.fillText(`${world.trust} / 100`, x + 134, y + 36);
}

function drawMemory(ctx, world, x) {
  const y = CHIP_Y;
  drawPanel(ctx, x, y, CHIP_W, CHIP_H, 9);
  // The feather.
  const cx = x + 21;
  ctx.fillStyle = PALETTE.teal;
  ctx.beginPath();
  ctx.moveTo(cx, y + 7);
  ctx.bezierCurveTo(cx + 9, y + 12, cx + 8, y + 25, cx, y + 33);
  ctx.bezierCurveTo(cx - 8, y + 25, cx - 9, y + 12, cx, y + 7);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx, y + 10);
  ctx.lineTo(cx, y + 38);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText("PIP'S MEMORY", x + 38, y + 20);
  // One dot per memory the game can hold; filled as Pip gathers them.
  const n = world.pipMemory.length;
  for (let i = 0; i < PIP_MEMORY_TOTAL; i++) {
    ctx.fillStyle = i < n ? PALETTE.teal : 'rgba(49,117,101,0.18)';
    ctx.beginPath();
    ctx.arc(x + 43 + i * 16, y + 31, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '12px Georgia, serif';
  ctx.fillText(`${n} / ${PIP_MEMORY_TOTAL}`, x + 134, y + 36);
}

function drawLight(ctx, world, x) {
  const y = CHIP_Y;
  drawPanel(ctx, x, y, CHIP_W, CHIP_H, 9);
  const state = lightState(world);
  // The lantern: steel cap and base, and glass that holds the light's
  // own state — burning, filmed, or out.
  const cx = x + 21;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, y + 8, 3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.steel;
  ctx.fillRect(cx - 7, y + 11, 14, 3);
  ctx.fillRect(cx - 7, y + 29, 14, 3);
  ctx.save();
  if (state === 'LIT') {
    ctx.shadowColor = 'rgba(232,179,75,0.9)';
    ctx.shadowBlur = 9;
    ctx.fillStyle = '#e8b34b';
  } else if (state === 'DIMMED') {
    ctx.fillStyle = 'rgba(232,179,75,0.40)';
  } else {
    ctx.fillStyle = 'rgba(67,51,26,0.30)';
  }
  roundRect(ctx, cx - 8, y + 15, 16, 13, 3);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = PALETTE.steel;
  ctx.lineWidth = 1.2;
  roundRect(ctx, cx - 8, y + 15, 16, 13, 3);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('THE LIGHT', x + 38, y + 20);
  // The state, in the light's own colour.
  ctx.fillStyle = state === 'LIT' ? '#d9a441' : state === 'DIMMED' ? 'rgba(217,164,65,0.45)' : 'rgba(67,51,26,0.35)';
  ctx.beginPath();
  ctx.arc(x + 42, y + 32, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = state === 'DARK' ? 'rgba(67,51,26,0.55)' : PALETTE.brassDark;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText(state, x + 52, y + 36);
}

// The row, left to right in the owner's order: TRUST · MEMORY · LIGHT.
function drawStatusChips(ctx, world) {
  const rowW = CHIP_W * 3 + CHIP_GAP * 2;
  const x0 = VIEW_WIDTH - 24 - rowW;
  drawTrust(ctx, world, x0);
  drawMemory(ctx, world, x0 + CHIP_W + CHIP_GAP);
  drawLight(ctx, world, x0 + (CHIP_W + CHIP_GAP) * 2);
}

function drawHud(ctx, world) {
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('LAST LIGHT', 24, 38);
  ctx.fillStyle = 'rgba(246,240,226,0.85)';
  ctx.font = '12px Georgia, serif';
  const night = NIGHTS[world.night - 1];
  ctx.fillText(`GREY GULL LIGHTHOUSE · NIGHT ${night.n} OF 4 · ${LOCATIONS[world.location].label}`, 24, 58);
  drawStatusChips(ctx, world);
  // The objective line floats at the bottom right on the scene itself
  // (v4.5: the strip it used to ride on is gone) — cream words on a
  // soft neutral shadow.
  ctx.save();
  ctx.shadowColor = FLOAT_SHADOW;
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 1;
  ctx.textAlign = 'right';
  ctx.fillStyle = BANNER_CREAM;
  ctx.font = '15px Georgia, serif';
  ctx.fillText(objectiveText(world), VIEW_WIDTH - 24, VIEW_HEIGHT - 26);
  ctx.restore();
}

function drawHotspotRings(ctx, world, timeMs) {
  const pulse = 0.5 + 0.5 * Math.sin(timeMs / 450);
  const spots = activeHotspots(world);
  for (const key of Object.keys(spots)) {
    const h = spots[key];
    const hovered = world.hover === key;
    // A bloom of lamplight on the thing itself, as if the light leans
    // toward it — no ring, no sticker; the glow lives in the painting
    // and deepens under the cursor.
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const r = h.radius * (hovered ? 1.05 : 0.9);
    const g = ctx.createRadialGradient(h.x, h.y, 4, h.x, h.y, r);
    const a = hovered ? 0.34 : 0.12 + 0.07 * pulse;
    g.addColorStop(0, `rgba(255,232,175,${a})`);
    g.addColorStop(1, 'rgba(255,232,175,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(h.x, h.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // The name, on a scrap of parchment under the glow.
    ctx.font = 'bold 12.5px Georgia, serif';
    const w = ctx.measureText(h.label).width + 20;
    const ly = Math.min(h.y + h.radius * 0.72 + 4, TRAVEL_Y - 28);
    ctx.fillStyle = 'rgba(246,238,218,0.95)';
    roundRect(ctx, h.x - w / 2, ly, w, 21, 5);
    ctx.fill();
    ctx.strokeStyle = 'rgba(49,117,101,0.75)';
    ctx.lineWidth = 1;
    roundRect(ctx, h.x - w / 2, ly, w, 21, 5);
    ctx.stroke();
    ctx.fillStyle = '#43331a';
    ctx.textAlign = 'center';
    ctx.fillText(h.label, h.x, ly + 15);
  }
}

function drawDialog(ctx, world) {
  if (!world.dialogShown) return;
  // A parchment strip along the bottom of the scene: the words rest on
  // the shore of the frame, and the speaker stands clear above them.
  const w = 940;
  const x = (VIEW_WIDTH - w) / 2;
  const y = 596;
  const h = 96;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  roundRect(ctx, x + 5, y + 6, w, h, 12);
  ctx.fill();
  drawPanel(ctx, x, y, w, h, 12);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.teal;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(world.dialog.speaker, x + 26, y + 27);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '19px Georgia, serif';
  wrapText(ctx, world.dialog.text, x + 26, y + 54, w - 52, 25);
}

function drawCursorLabel(ctx, world) {
  if (!world.hover) return;
  const verb = verbFor(world, world.hover);
  ctx.font = '13px Georgia, serif';
  const w = ctx.measureText(verb).width + 20;
  const x = Math.min(world.mouseX + 18, VIEW_WIDTH - w - 8);
  const y = Math.max(world.mouseY - 34, 8);
  ctx.fillStyle = 'rgba(246,238,218,0.95)';
  ctx.strokeStyle = 'rgba(49,117,101,0.85)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, 24, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#43331a';
  ctx.textAlign = 'left';
  ctx.fillText(verb, x + 10, y + 17);
}

// The banner that names the night when it turns.
function drawNightBanner(ctx, world, timeMs) {
  if (timeMs >= world.bannerUntil || world.screen !== 'play') return;
  const night = NIGHTS[world.night - 1];
  const fade = Math.min(1, (world.bannerUntil - timeMs) / 500);
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, fade));
  // v4.6.3: the same neutral dark glass as the cover banner, behind
  // the night's name — this pair of lines crosses the bright hanging
  // lantern on Night 2, the weakest contrast point in the game; the
  // glass (never a teal wash, per v4.4) lifts both lines off it.
  ctx.textAlign = 'center';
  ctx.font = 'bold 34px Georgia, serif';
  const nightW = ctx.measureText(`NIGHT ${night.n}`).width;
  ctx.font = '19px Georgia, serif';
  const nightTitleW = ctx.measureText(night.title).width;
  const nbW = Math.max(nightW, nightTitleW) + 56;
  ctx.fillStyle = 'rgba(10,16,18,0.58)';
  ctx.strokeStyle = 'rgba(246,240,226,0.25)';
  ctx.lineWidth = 1.2;
  roundRect(ctx, (VIEW_WIDTH - nbW) / 2, 106, nbW, 92, 12);
  ctx.fill();
  ctx.stroke();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 5;
  ctx.shadowOffsetY = 1;
  ctx.textAlign = 'center';
  ctx.fillStyle = BANNER_CREAM;
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(`NIGHT ${night.n}`, VIEW_WIDTH / 2, 148);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '19px Georgia, serif';
  ctx.fillText(night.title, VIEW_WIDTH / 2, 180);
  ctx.restore();
}

// The Night 4 choice: three endings as three buttons, the closed one
// greyed with its reason written under it.
function drawChoice(ctx, world) {
  ctx.fillStyle = 'rgba(5,18,17,0.62)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  const px = 290;
  const py = 196;
  const pw = 700;
  const ph = 330;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  roundRect(ctx, px + 6, py + 8, pw, ph, 14);
  ctx.fill();
  drawPanel(ctx, px, py, pw, ph, 14);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.teal;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('THE LAST NIGHT', VIEW_WIDTH / 2, py + 44);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '17px Georgia, serif';
  ctx.fillText('The flint is in his hand. Choose the fate of the light.', VIEW_WIDTH / 2, py + 74);
  ENDINGS.forEach((e, i) => {
    const y = CHOICE_Y0 + i * CHOICE_STEP;
    const open = endingAvailable(world, i);
    ctx.fillStyle = open ? 'rgba(49,117,101,0.14)' : 'rgba(72,96,90,0.25)';
    ctx.strokeStyle = open ? PALETTE.teal : 'rgba(96,120,113,0.5)';
    ctx.lineWidth = open ? 2 : 1.2;
    roundRect(ctx, CHOICE_X, y, CHOICE_W, CHOICE_H, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = open ? PALETTE.teal : 'rgba(90,85,70,0.55)';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText(e.title, VIEW_WIDTH / 2, y + 26);
    ctx.font = '14px Georgia, serif';
    ctx.fillStyle = open ? PALETTE.ink : 'rgba(90,85,70,0.5)';
    ctx.fillText(open ? e.line : endingLockedReason(world, i), VIEW_WIDTH / 2, y + 46);
  });
}

// The grown logbook, open: the nights' log on the left page, and what Pip
// remembers on the right — the second logbook, written by a gull.
function drawLogbook(ctx, world) {
  // The keeper's book is a painting now: two blank cream pages under a
  // cracked lamp, the rope and the key beside them — and the writing
  // laid over the pages in ink, where the keeper's hand would put it.
  drawPainting(ctx, 'book');
  const bx = 204;
  const by = 170;
  const bw = 872;
  const bh = 470;
  // Left page: the keeper's log.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#4a3418';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('THE GREY GULL LOG', bx + 64, by + 58);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#5a4630';
  ctx.fillText(`Night ${world.night} of 4 · Trust ${world.trust} / 100`, bx + 64, by + 82);
  ctx.font = '14.5px Georgia, serif';
  ctx.fillStyle = '#3d2c14';
  let cy = by + 116;
  const entries = world.log.slice(-14);
  if (entries.length === 0) {
    ctx.fillText('Nothing written yet. The night is young.', bx + 64, cy);
    cy += 24;
  }
  for (const entry of entries) {
    cy = wrapText(ctx, entry, bx + 64, cy, bw / 2 - 104, 20, 3) + 6;
    if (cy > by + bh - 40) break;
  }
  // Right page: Pip remembers.
  const rx = bx + bw / 2 + 34;
  ctx.fillStyle = '#4a3418';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('PIP REMEMBERS', rx, by + 58);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#5a4630';
  ctx.fillText('The gull forgets nothing. Ever.', rx, by + 82);
  ctx.font = '14.5px Georgia, serif';
  ctx.fillStyle = '#3d2c14';
  let my = by + 116;
  if (world.pipMemory.length === 0) {
    ctx.fillText('Nothing yet. Pip is watching.', rx, my);
  }
  for (const mem of world.pipMemory) {
    ctx.fillStyle = '#a03028';
    ctx.fillText('»', rx, my);
    ctx.fillStyle = '#3d2c14';
    my = wrapText(ctx, mem, rx + 22, my, bw / 2 - 110, 20, 2) + 8;
    if (my > by + bh - 40) break;
  }
  ctx.fillStyle = 'rgba(245,230,200,0.85)';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Click anywhere to close the book', VIEW_WIDTH / 2, by + bh + 34);
}

// One ending card for the gallery: lit and named when found, dark and
// secret while the light keeps it.
function drawEndingCard(ctx, e, x, y, w, h, found) {
  ctx.fillStyle = found ? 'rgba(246,238,218,0.96)' : 'rgba(8,30,28,0.94)';
  ctx.strokeStyle = found ? PALETTE.teal : 'rgba(49,117,101,0.45)';
  ctx.lineWidth = found ? 2.5 : 1.5;
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.stroke();
  // A window cut from a painting of that ending's own world: the tower
  // standing, the shore that remembers, the filmed and darkened lens.
  const ART = {
    endures: ['cover', 455, 30, 300, 330],
    remembers: ['shore', 640, 30, 460, 330],
    dark: ['lamp-nopip', 700, 90, 420, 330],
  };
  const art = ART[e.id];
  const gx = x + w / 2;
  ctx.save();
  roundRect(ctx, x + 14, y + 14, w - 28, 138, 8);
  ctx.clip();
  if (art && IMAGES[art[0]]) {
    ctx.drawImage(IMAGES[art[0]], art[1], art[2], art[3], art[4], x + 14, y + 14, w - 28, 138);
  } else {
    ctx.fillStyle = '#0a201e';
    ctx.fillRect(x + 14, y + 14, w - 28, 138);
  }
  if (!found) {
    ctx.fillStyle = 'rgba(4,16,15,0.8)';
    ctx.fillRect(x + 14, y + 14, w - 28, 138);
  }
  ctx.restore();
  ctx.textAlign = 'center';
  ctx.fillStyle = found ? PALETTE.teal : 'rgba(246,240,226,0.55)';
  ctx.font = 'bold 19px Georgia, serif';
  const title = found ? e.title : '· · ·';
  wrapText(ctx, title, gx, y + 198, w - 32, 23, 2);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = found ? PALETTE.ink : 'rgba(246,240,226,0.45)';
  const line = found ? e.line : 'Not yet found — the light keeps its secrets.';
  wrapText(ctx, line, gx, y + 242, w - 32, 20, 3);
}

// The endings gallery: all three fates of the light, and which of them
// this player has found.
function drawGallery(ctx, world) {
  drawPainting(ctx, 'cover');
  ctx.fillStyle = 'rgba(5,18,17,0.74)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText('THE THREE ENDINGS', VIEW_WIDTH / 2, 150);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '18px Georgia, serif';
  ctx.fillText(`${endingsSeen.size} of 3 endings found — every run of the four nights can end another way.`, VIEW_WIDTH / 2, 186);
  const cw = 360;
  const ch = 300;
  const gap = 30;
  const x0 = (VIEW_WIDTH - (cw * 3 + gap * 2)) / 2;
  ENDINGS.forEach((e, i) => {
    drawEndingCard(ctx, e, x0 + i * (cw + gap), 240, cw, ch, endingsSeen.has(e.id));
  });
  ctx.fillStyle = 'rgba(245,230,200,0.85)';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Click anywhere to return', VIEW_WIDTH / 2, 610);
  void world;
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(6,20,19,0.45)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  // v4.6.3: the owner's word — a banner for the title and subtitle so
  // the text stands out. Not the rejected teal band (v4.4) and not the
  // rejected cream (v4.2): a NEUTRAL DARK GLASS panel, the game's own
  // floating-glass language, sized from the measured text. The feature
  // and memory lines stay outside it, as the owner named only the
  // title and its subtitle.
  ctx.textAlign = 'center';
  ctx.font = 'bold 58px Georgia, serif';
  const titleW = ctx.measureText('THE LAST LIGHTKEEPER').width;
  ctx.font = '21px Georgia, serif';
  const subW = Math.max(
    ctx.measureText('FOUR NIGHTS TO KEEP THE LIGHT ALIVE —').width,
    ctx.measureText('EVERY SHIP AT SEA IS COMING HOME BY IT, AND THE GULL REMEMBERS EVERY CHOICE YOU MAKE.').width,
  );
  const bannerW = Math.max(titleW, subW) + 76;
  const bannerX = (VIEW_WIDTH - bannerW) / 2;
  const bannerY = 102;
  const bannerH = 142;
  ctx.fillStyle = 'rgba(10,16,18,0.62)';
  ctx.strokeStyle = 'rgba(246,240,226,0.28)';
  ctx.lineWidth = 1.2;
  roundRect(ctx, bannerX, bannerY, bannerW, bannerH, 16);
  ctx.fill();
  ctx.stroke();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 7;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = BANNER_CREAM;
  ctx.font = 'bold 58px Georgia, serif';
  ctx.fillText('THE LAST LIGHTKEEPER', VIEW_WIDTH / 2, 168);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '21px Georgia, serif';
  // v4.6.2: the owner's sharpened stake line (the kiencx method) — one
  // sentence that names the cost of failure and the gull who judges the
  // run, set as two subtitle lines under the unchanged title.
  ctx.fillText('FOUR NIGHTS TO KEEP THE LIGHT ALIVE —', VIEW_WIDTH / 2, 202);
  ctx.fillText('EVERY SHIP AT SEA IS COMING HOME BY IT, AND THE GULL REMEMBERS EVERY CHOICE YOU MAKE.', VIEW_WIDTH / 2, 229);
  ctx.shadowBlur = 5;
  ctx.fillStyle = 'rgba(246,240,226,0.92)';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('POINT & CLICK ADVENTURE · 4 NIGHTS · 4 LOCATIONS · 3 ENDINGS', VIEW_WIDTH / 2, 259);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = 'rgba(246,240,226,0.72)';
  ctx.fillText('Seagull memory · Trust · A logbook that grows · ~30–45 min', VIEW_WIDTH / 2, 283);
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  // The strip of four nights: the whole arc, readable at a glance.
  const cw = 264;
  const ch = 118;
  const gap = 18;
  const x0 = (VIEW_WIDTH - (cw * 4 + gap * 3)) / 2;
  NIGHTS.forEach((n, i) => {
    const x = x0 + i * (cw + gap);
    const y = 306;
    ctx.fillStyle = 'rgba(246,238,218,0.94)';
    ctx.strokeStyle = PALETTE.teal;
    ctx.lineWidth = 1.8;
    roundRect(ctx, x, y, cw, ch, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.teal;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(`NIGHT ${n.n}`, x + cw / 2, y + 30);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 16px Georgia, serif';
    wrapText(ctx, n.title, x + cw / 2, y + 58, cw - 28, 20, 2);
    ctx.fillStyle = 'rgba(67,51,26,0.65)';
    ctx.font = '12.5px Georgia, serif';
    const beat = ['Light the lamp', 'Weather the storm', 'Save the wreck', 'Choose the light'][i];
    ctx.fillText(beat, x + cw / 2, y + ch - 14);
  });
  // The two buttons.
  ctx.fillStyle = 'rgba(255,238,196,0.22)';
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 2.5;
  roundRect(ctx, TITLE_BEGIN.x, TITLE_BEGIN.y, TITLE_BEGIN.w, TITLE_BEGIN.h, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('BEGIN THE FIRST NIGHT', VIEW_WIDTH / 2, TITLE_BEGIN.y + 36);
  ctx.fillStyle = 'rgba(38,91,81,0.9)';
  ctx.strokeStyle = 'rgba(246,240,226,0.55)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, TITLE_GALLERY.x, TITLE_GALLERY.y, TITLE_GALLERY.w, TITLE_GALLERY.h, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '16px Georgia, serif';
  ctx.fillText(`THE THREE ENDINGS — ${endingsSeen.size} OF 3 FOUND`, VIEW_WIDTH / 2, TITLE_GALLERY.y + 27);
  ctx.fillStyle = 'rgba(246,240,226,0.7)';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Click a place, a thing, a gull. The gull remembers.', VIEW_WIDTH / 2, 716);
  void world;
}

const ENDING_PIP_LINES = {
  endures: "Pip settles on the warm sill. 'Home,' he croaks.",
  remembers: "Pip stays by the light. 'Tell them,' he says to the new keeper. 'Tell them all.'",
  dark: "In the dark, a small voice: 'Gone,' Pip croaks. He remembers the light that was.",
};

function drawEnding(ctx, world) {
  const e = ENDINGS.find((en) => en.id === world.endingId) || ENDINGS[0];
  ctx.fillStyle = 'rgba(6,20,19,0.5)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  const w = 680;
  const x = (VIEW_WIDTH - w) / 2;
  const y = 196;
  const h = 330;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  roundRect(ctx, x + 6, y + 8, w, h, 14);
  ctx.fill();
  drawPanel(ctx, x, y, w, h, 14);
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(67,51,26,0.65)';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('THE FOUR NIGHTS ARE KEPT', VIEW_WIDTH / 2, y + 40);
  ctx.fillStyle = PALETTE.teal;
  ctx.font = 'bold 40px Georgia, serif';
  wrapText(ctx, e.title, VIEW_WIDTH / 2, y + 88, w - 60, 44, 1);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText(e.line, VIEW_WIDTH / 2, y + 128);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#5a4630';
  wrapText(ctx, ENDING_PIP_LINES[e.id] || '', VIEW_WIDTH / 2, y + 168, w - 100, 23, 2);
  const seconds = Math.max(1, Math.round((world.endingAt - world.startedAt) / 1000));
  ctx.fillStyle = 'rgba(67,51,26,0.82)';
  ctx.font = '15px Georgia, serif';
  ctx.fillText(
    `4 nights · ${world.clicks} clicks · ${seconds} seconds · Trust ${world.trust} / 100 · Pip remembers ${world.pipMemory.length} things`,
    VIEW_WIDTH / 2, y + 226,
  );
  ctx.fillStyle = 'rgba(67,51,26,0.62)';
  ctx.font = '14px Georgia, serif';
  ctx.fillText(`${endingsSeen.size} of 3 endings found`, VIEW_WIDTH / 2, y + 254);
  // The two buttons.
  ctx.fillStyle = 'rgba(255,238,196,0.2)';
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 2;
  roundRect(ctx, ENDING_AGAIN.x, ENDING_AGAIN.y, ENDING_AGAIN.w, ENDING_AGAIN.h, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('PLAY AGAIN', ENDING_AGAIN.x + ENDING_AGAIN.w / 2, ENDING_AGAIN.y + 31);
  ctx.fillStyle = 'rgba(38,91,81,0.9)';
  ctx.strokeStyle = 'rgba(246,240,226,0.55)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, ENDING_GALLERY.x, ENDING_GALLERY.y, ENDING_GALLERY.w, ENDING_GALLERY.h, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText('THE THREE ENDINGS', ENDING_GALLERY.x + ENDING_GALLERY.w / 2, ENDING_GALLERY.y + 31);
}

// One frame: the place, then the frame around it.
export function renderFrame(ctx, world, timeMs) {
  drawScene(ctx, world, timeMs);
  if (world.screen === 'title') {
    drawTitle(ctx, world);
    return;
  }
  if (world.screen === 'gallery') {
    drawGallery(ctx, world);
    return;
  }
  if (world.screen === 'logbook') {
    drawLogbook(ctx, world);
    return;
  }
  drawHotspotRings(ctx, world, timeMs);
  // The ending panel and the choice carry their own words; the dialogue
  // box stays out of their way.
  if (world.screen !== 'ending' && !world.choiceOpen) drawDialog(ctx, world);
  drawTravelBar(ctx, world);
  drawInventory(ctx, world);
  // HUD last: the objective line floats at the bottom right, so it is
  // painted after the pills and slots, never under them.
  drawHud(ctx, world);
  drawNightBanner(ctx, world, timeMs);
  if (world.choiceOpen) drawChoice(ctx, world);
  drawCursorLabel(ctx, world);
  if (world.screen === 'ending') drawEnding(ctx, world);
}
