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
import { drawScene } from './paint.js';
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

// A small painted icon for each inventory item, drawn in the strip.
function drawItemIcon(ctx, itemId, x, y) {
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
  ctx.fillStyle = 'rgba(16,24,43,0.92)';
  ctx.fillRect(0, STRIP_Y, VIEW_WIDTH, 64);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, STRIP_Y, VIEW_WIDTH, 2);
  world.inventory.forEach((item, i) => {
    const x = SLOT_X0 + i * SLOT_STEP;
    const y = SLOT_Y;
    const selected = world.selectedSlot === i && item.id !== 'empty';
    ctx.fillStyle = selected ? 'rgba(242,181,68,0.22)' : 'rgba(42,58,85,0.9)';
    ctx.strokeStyle = selected ? PALETTE.amber : 'rgba(223,232,242,0.35)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    roundRect(ctx, x, y, SLOT_W, SLOT_H, 8);
    ctx.fill();
    ctx.stroke();
    if (item.id === 'empty') {
      ctx.strokeStyle = 'rgba(223,232,242,0.25)';
      ctx.setLineDash([4, 4]);
      roundRect(ctx, x + 10, y + 10, 28, 28, 6);
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      drawItemIcon(ctx, item.id, x + 10, y + 10);
      ctx.fillStyle = PALETTE.cream;
      ctx.font = '13px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText(item.label, x + 50, y + 29);
    }
  });
  ctx.fillStyle = 'rgba(223,232,242,0.6)';
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', SLOT_X0 + world.inventory.length * SLOT_STEP + 2, STRIP_Y + 38);
}

// The travel bar: four chips, one per location; the lit one is where Wren
// stands. This is the map — click a chip to walk the story there.
function drawTravelBar(ctx, world) {
  ctx.fillStyle = 'rgba(13,19,34,0.88)';
  ctx.fillRect(0, TRAVEL_Y - 4, VIEW_WIDTH, TRAVEL_H + 8);
  LOCATION_ORDER.forEach((id, i) => {
    const x = TRAVEL_X0 + i * TRAVEL_STEP;
    const here = world.location === id;
    ctx.fillStyle = here ? 'rgba(242,181,68,0.25)' : 'rgba(42,58,85,0.75)';
    ctx.strokeStyle = here ? PALETTE.amber : 'rgba(223,232,242,0.3)';
    ctx.lineWidth = here ? 2 : 1.2;
    roundRect(ctx, x, TRAVEL_Y, TRAVEL_W, TRAVEL_H, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = here ? PALETTE.amber : PALETTE.cream;
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(LOCATIONS[id].label, x + TRAVEL_W / 2, TRAVEL_Y + 19);
  });
  // The night, riding the right end of the bar.
  const night = NIGHTS[world.night - 1];
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`NIGHT ${night.n} — ${night.title}`, VIEW_WIDTH - 24, TRAVEL_Y + 19);
}

// Pip's trust, top right: a small heart, a brass bar, and the number.
function drawTrust(ctx, world) {
  const x = VIEW_WIDTH - 264;
  const y = 18;
  ctx.fillStyle = 'rgba(16,24,43,0.78)';
  ctx.strokeStyle = 'rgba(201,151,63,0.7)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, 240, 46, 9);
  ctx.fill();
  ctx.stroke();
  // The heart.
  ctx.fillStyle = '#c94f43';
  ctx.beginPath();
  ctx.moveTo(x + 22, y + 32);
  ctx.bezierCurveTo(x + 4, y + 16, x + 10, y + 6, x + 22, y + 14);
  ctx.bezierCurveTo(x + 34, y + 6, x + 40, y + 16, x + 22, y + 32);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText("PIP'S TRUST", x + 46, y + 20);
  ctx.fillStyle = 'rgba(42,58,85,0.95)';
  roundRect(ctx, x + 46, y + 26, 130, 10, 5);
  ctx.fill();
  ctx.fillStyle = PALETTE.amber;
  if (world.trust > 0) {
    roundRect(ctx, x + 46, y + 26, Math.max(10, (130 * world.trust) / 100), 10, 5);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '13px Georgia, serif';
  ctx.fillText(`${world.trust} / 100`, x + 184, y + 36);
}

function drawHud(ctx, world) {
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('LAST LIGHT', 24, 38);
  ctx.fillStyle = 'rgba(223,232,242,0.75)';
  ctx.font = '12px Georgia, serif';
  const night = NIGHTS[world.night - 1];
  ctx.fillText(`GREY GULL LIGHTHOUSE · NIGHT ${night.n} OF 4 · ${LOCATIONS[world.location].label}`, 24, 58);
  drawTrust(ctx, world);
  ctx.textAlign = 'right';
  ctx.fillStyle = world.lit ? PALETTE.amber : PALETTE.cream;
  ctx.font = '15px Georgia, serif';
  ctx.fillText(objectiveText(world), VIEW_WIDTH - 24, VIEW_HEIGHT - 26);
}

function drawHotspotRings(ctx, world, timeMs) {
  const pulse = 0.5 + 0.5 * Math.sin(timeMs / 450);
  const spots = activeHotspots(world);
  for (const key of Object.keys(spots)) {
    const h = spots[key];
    const r = h.radius * (0.92 + 0.08 * pulse);
    ctx.strokeStyle = `rgba(242,181,68,${0.35 + 0.35 * pulse})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(h.x, h.y, r, 0, Math.PI * 2);
    ctx.stroke();
    // The name tag under the ring.
    ctx.font = 'bold 13px Georgia, serif';
    const w = ctx.measureText(h.label).width + 22;
    const ly = Math.min(h.y + h.radius + 6, TRAVEL_Y - 30);
    ctx.fillStyle = 'rgba(16,24,43,0.85)';
    roundRect(ctx, h.x - w / 2, ly, w, 22, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.cream;
    ctx.textAlign = 'center';
    ctx.fillText(h.label, h.x, ly + 15);
  }
}

function drawDialog(ctx, world) {
  if (!world.dialogShown) return;
  const w = 620;
  const x = (VIEW_WIDTH - w) / 2;
  const y = 566;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  roundRect(ctx, x + 5, y + 6, w, 108, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.dialog;
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, 108, 12);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(world.dialog.speaker, x + 24, y + 26);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '19px Georgia, serif';
  wrapText(ctx, world.dialog.text, x + 24, y + 52, w - 48, 25);
}

function drawCursorLabel(ctx, world) {
  if (!world.hover) return;
  const verb = verbFor(world, world.hover);
  ctx.font = '13px Georgia, serif';
  const w = ctx.measureText(verb).width + 20;
  const x = Math.min(world.mouseX + 18, VIEW_WIDTH - w - 8);
  const y = Math.max(world.mouseY - 34, 8);
  ctx.fillStyle = 'rgba(16,24,43,0.92)';
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, 24, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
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
  ctx.fillStyle = 'rgba(10,14,24,0.72)';
  ctx.fillRect(0, 108, VIEW_WIDTH, 92);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, 108, VIEW_WIDTH, 2);
  ctx.fillRect(0, 198, VIEW_WIDTH, 2);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.amber;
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
  ctx.fillStyle = 'rgba(8,11,20,0.62)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  const px = 290;
  const py = 196;
  const pw = 700;
  const ph = 330;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  roundRect(ctx, px + 6, py + 8, pw, ph, 14);
  ctx.fill();
  ctx.fillStyle = PALETTE.dialog;
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 2.5;
  roundRect(ctx, px, py, pw, ph, 14);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('THE LAST NIGHT', VIEW_WIDTH / 2, py + 44);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '17px Georgia, serif';
  ctx.fillText('The flint is in her hand. Choose the fate of the light.', VIEW_WIDTH / 2, py + 74);
  ENDINGS.forEach((e, i) => {
    const y = CHOICE_Y0 + i * CHOICE_STEP;
    const open = endingAvailable(world, i);
    ctx.fillStyle = open ? 'rgba(242,181,68,0.16)' : 'rgba(42,58,85,0.5)';
    ctx.strokeStyle = open ? PALETTE.amber : 'rgba(223,232,242,0.3)';
    ctx.lineWidth = open ? 2 : 1.2;
    roundRect(ctx, CHOICE_X, y, CHOICE_W, CHOICE_H, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = open ? PALETTE.amber : 'rgba(223,232,242,0.45)';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText(e.title, VIEW_WIDTH / 2, y + 26);
    ctx.font = '14px Georgia, serif';
    ctx.fillStyle = open ? PALETTE.cream : 'rgba(223,232,242,0.4)';
    ctx.fillText(open ? e.line : endingLockedReason(world, i), VIEW_WIDTH / 2, y + 46);
  });
}

// The grown logbook, open: the nights' log on the left page, and what Pip
// remembers on the right — the second logbook, written by a gull.
function drawLogbook(ctx, world) {
  ctx.fillStyle = 'rgba(8,11,20,0.66)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  const bx = 190;
  const by = 96;
  const bw = 900;
  const bh = 560;
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  roundRect(ctx, bx + 8, by + 10, bw, bh, 16);
  ctx.fill();
  ctx.fillStyle = '#3a2415';
  roundRect(ctx, bx, by, bw, bh, 16);
  ctx.fill();
  ctx.fillStyle = '#d9c9a3';
  roundRect(ctx, bx + 18, by + 18, bw / 2 - 26, bh - 36, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  roundRect(ctx, bx + bw / 2 + 8, by + 18, bw / 2 - 26, bh - 36, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(bx + bw / 2 - 4, by + 18, 8, bh - 36);
  // Left page: the keeper's log.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#4a3418';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('THE GREY GULL LOG', bx + 44, by + 58);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#5a4630';
  ctx.fillText(`Night ${world.night} of 4 · Trust ${world.trust} / 100`, bx + 44, by + 82);
  ctx.font = '14.5px Georgia, serif';
  ctx.fillStyle = '#3d2c14';
  let cy = by + 116;
  const entries = world.log.slice(-14);
  if (entries.length === 0) {
    ctx.fillText('Nothing written yet. The night is young.', bx + 44, cy);
    cy += 24;
  }
  for (const entry of entries) {
    cy = wrapText(ctx, entry, bx + 44, cy, bw / 2 - 84, 20, 3) + 6;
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
  ctx.fillStyle = found ? 'rgba(242,181,68,0.14)' : 'rgba(20,27,46,0.85)';
  ctx.strokeStyle = found ? PALETTE.amber : 'rgba(223,232,242,0.25)';
  ctx.lineWidth = found ? 2.5 : 1.5;
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.stroke();
  // A little lighthouse glyph at the card's head.
  const gx = x + w / 2;
  ctx.fillStyle = found ? PALETTE.brass : 'rgba(61,81,112,0.8)';
  ctx.fillRect(gx - 9, y + 34, 18, 52);
  ctx.fillStyle = found ? '#f7c948' : 'rgba(42,58,85,0.9)';
  ctx.fillRect(gx - 6, y + 40, 12, 14);
  ctx.beginPath();
  ctx.moveTo(gx - 13, y + 34);
  ctx.lineTo(gx + 13, y + 34);
  ctx.lineTo(gx + 7, y + 22);
  ctx.lineTo(gx - 7, y + 22);
  ctx.closePath();
  ctx.fillStyle = found ? PALETTE.brassDark : 'rgba(61,81,112,0.8)';
  ctx.fill();
  if (found) {
    const glow = ctx.createRadialGradient(gx, y + 47, 2, gx, y + 47, 44);
    glow.addColorStop(0, 'rgba(242,181,68,0.45)');
    glow.addColorStop(1, 'rgba(242,181,68,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(gx, y + 47, 44, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = found ? PALETTE.amber : 'rgba(223,232,242,0.5)';
  ctx.font = 'bold 19px Georgia, serif';
  const title = found ? e.title : '· · ·';
  wrapText(ctx, title, gx, y + 122, w - 32, 23, 2);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = found ? PALETTE.cream : 'rgba(223,232,242,0.4)';
  const line = found ? e.line : 'Not yet found — the light keeps its secrets.';
  wrapText(ctx, line, gx, y + 168, w - 32, 20, 3);
}

// The endings gallery: all three fates of the light, and which of them
// this player has found.
function drawGallery(ctx, world) {
  ctx.fillStyle = 'rgba(8,11,20,0.78)';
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
  ctx.fillStyle = 'rgba(10,14,24,0.55)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 84px Georgia, serif';
  ctx.fillText('LAST LIGHT', VIEW_WIDTH / 2, 168);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText('A lighthouse. A seagull. Four nights to keep the light alive.', VIEW_WIDTH / 2, 206);
  ctx.fillStyle = 'rgba(223,232,242,0.92)';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('POINT & CLICK ADVENTURE · 4 NIGHTS · 4 LOCATIONS · 3 ENDINGS', VIEW_WIDTH / 2, 244);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = 'rgba(223,232,242,0.75)';
  ctx.fillText('Seagull memory · Trust · A logbook that grows · ~30–45 min', VIEW_WIDTH / 2, 270);
  // The strip of four nights: the whole arc, readable at a glance.
  const cw = 264;
  const ch = 118;
  const gap = 18;
  const x0 = (VIEW_WIDTH - (cw * 4 + gap * 3)) / 2;
  NIGHTS.forEach((n, i) => {
    const x = x0 + i * (cw + gap);
    const y = 306;
    ctx.fillStyle = 'rgba(16,24,43,0.88)';
    ctx.strokeStyle = 'rgba(201,151,63,0.75)';
    ctx.lineWidth = 1.5;
    roundRect(ctx, x, y, cw, ch, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.amber;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(`NIGHT ${n.n}`, x + cw / 2, y + 30);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 16px Georgia, serif';
    wrapText(ctx, n.title, x + cw / 2, y + 58, cw - 28, 20, 2);
    ctx.fillStyle = 'rgba(223,232,242,0.65)';
    ctx.font = '12.5px Georgia, serif';
    const beat = ['Light the lamp', 'Weather the storm', 'Save the wreck', 'Choose the light'][i];
    ctx.fillText(beat, x + cw / 2, y + ch - 14);
  });
  // The two buttons.
  ctx.fillStyle = 'rgba(242,181,68,0.2)';
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 2.5;
  roundRect(ctx, TITLE_BEGIN.x, TITLE_BEGIN.y, TITLE_BEGIN.w, TITLE_BEGIN.h, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('BEGIN THE FIRST NIGHT', VIEW_WIDTH / 2, TITLE_BEGIN.y + 36);
  ctx.fillStyle = 'rgba(16,24,43,0.85)';
  ctx.strokeStyle = 'rgba(223,232,242,0.5)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, TITLE_GALLERY.x, TITLE_GALLERY.y, TITLE_GALLERY.w, TITLE_GALLERY.h, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '16px Georgia, serif';
  ctx.fillText(`THE THREE ENDINGS — ${endingsSeen.size} OF 3 FOUND`, VIEW_WIDTH / 2, TITLE_GALLERY.y + 27);
  ctx.fillStyle = 'rgba(223,232,242,0.6)';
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
  ctx.fillStyle = 'rgba(10,14,24,0.5)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  const w = 680;
  const x = (VIEW_WIDTH - w) / 2;
  const y = 196;
  const h = 330;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  roundRect(ctx, x + 6, y + 8, w, h, 14);
  ctx.fill();
  ctx.fillStyle = PALETTE.dialog;
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 2.5;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(223,232,242,0.7)';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('THE FOUR NIGHTS ARE KEPT', VIEW_WIDTH / 2, y + 40);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 40px Georgia, serif';
  wrapText(ctx, e.title, VIEW_WIDTH / 2, y + 88, w - 60, 44, 1);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText(e.line, VIEW_WIDTH / 2, y + 128);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = 'rgba(245,230,200,0.92)';
  wrapText(ctx, ENDING_PIP_LINES[e.id] || '', VIEW_WIDTH / 2, y + 168, w - 100, 23, 2);
  const seconds = Math.max(1, Math.round((world.endingAt - world.startedAt) / 1000));
  ctx.fillStyle = 'rgba(223,232,242,0.8)';
  ctx.font = '15px Georgia, serif';
  ctx.fillText(
    `4 nights · ${world.clicks} clicks · ${seconds} seconds · Trust ${world.trust} / 100 · Pip remembers ${world.pipMemory.length} things`,
    VIEW_WIDTH / 2, y + 226,
  );
  ctx.fillStyle = 'rgba(223,232,242,0.65)';
  ctx.font = '14px Georgia, serif';
  ctx.fillText(`${endingsSeen.size} of 3 endings found`, VIEW_WIDTH / 2, y + 254);
  // The two buttons.
  ctx.fillStyle = 'rgba(242,181,68,0.18)';
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 2;
  roundRect(ctx, ENDING_AGAIN.x, ENDING_AGAIN.y, ENDING_AGAIN.w, ENDING_AGAIN.h, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('PLAY AGAIN', ENDING_AGAIN.x + ENDING_AGAIN.w / 2, ENDING_AGAIN.y + 31);
  ctx.fillStyle = 'rgba(16,24,43,0.85)';
  ctx.strokeStyle = 'rgba(223,232,242,0.5)';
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
  // HUD last: the objective line lives inside the inventory strip, so it
  // must be painted after the strip, never under it.
  drawHud(ctx, world);
  drawNightBanner(ctx, world, timeMs);
  if (world.choiceOpen) drawChoice(ctx, world);
  drawCursorLabel(ctx, world);
  if (world.screen === 'ending') drawEnding(ctx, world);
}
