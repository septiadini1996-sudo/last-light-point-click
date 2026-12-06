// LAST LIGHT — the frame on top of the painting: HUD, pulsing hotspot rings,
// the dialogue box, the inventory strip, the title and ending screens, and
// the little verb label that rides beside the cursor.

import { PALETTE, HOTSPOTS, VIEW_WIDTH, VIEW_HEIGHT, ROOM } from './config.js';
import { drawScene } from './paint.js';
import { objectiveText, selectedItem } from './world.js';
import { verbFor } from './story.js';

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
  } else if (itemId === 'wick') {
    ctx.strokeStyle = PALETTE.cream;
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
  }
}

function drawInventory(ctx, world) {
  const stripY = VIEW_HEIGHT - 64;
  ctx.fillStyle = 'rgba(16,24,43,0.92)';
  ctx.fillRect(0, stripY, VIEW_WIDTH, 64);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, stripY, VIEW_WIDTH, 2);
  ctx.fillStyle = 'rgba(223,232,242,0.6)';
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 324, stripY + 38);
  world.inventory.forEach((item, i) => {
    const x = 24 + i * 150;
    const y = stripY + 8;
    const selected = world.selectedSlot === i && item.id !== 'empty';
    ctx.fillStyle = selected ? 'rgba(242,181,68,0.22)' : 'rgba(42,58,85,0.9)';
    ctx.strokeStyle = selected ? PALETTE.amber : 'rgba(223,232,242,0.35)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    roundRect(ctx, x, y, 136, 48, 8);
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
      ctx.fillText(item.label, x + 50, y + 29);
    }
  });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawHud(ctx, world) {
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('LAST LIGHT', 24, 38);
  ctx.fillStyle = 'rgba(223,232,242,0.75)';
  ctx.font = '12px Georgia, serif';
  ctx.fillText('GREY GULL LIGHTHOUSE', 24, 58);
  ctx.textAlign = 'right';
  ctx.fillStyle = world.lit ? PALETTE.amber : PALETTE.cream;
  ctx.font = '15px Georgia, serif';
  ctx.fillText(objectiveText(world), VIEW_WIDTH - 24, VIEW_HEIGHT - 26);
}

function drawHotspotRings(ctx, world, timeMs) {
  const pulse = 0.5 + 0.5 * Math.sin(timeMs / 450);
  for (const key of Object.keys(HOTSPOTS)) {
    const h = HOTSPOTS[key];
    const r = h.radius * (0.92 + 0.08 * pulse);
    ctx.strokeStyle = `rgba(242,181,68,${0.35 + 0.35 * pulse})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(h.x, h.y, r, 0, Math.PI * 2);
    ctx.stroke();
    // The name tag under the ring.
    ctx.font = 'bold 13px Georgia, serif';
    const w = ctx.measureText(h.label).width + 22;
    const ly = h.y + h.radius + 6;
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
  const y = 596;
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

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = trial;
    }
  }
  ctx.fillText(line, x, cy);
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

function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(10,14,24,0.55)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 84px Georgia, serif';
  ctx.fillText('LAST LIGHT', VIEW_WIDTH / 2, 330);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '20px Georgia, serif';
  ctx.fillText('One last night at Grey Gull Lighthouse.', VIEW_WIDTH / 2, 372);
  ctx.fillStyle = 'rgba(223,232,242,0.9)';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Click to begin', VIEW_WIDTH / 2, 440);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(VIEW_WIDTH / 2 - 180, 400);
  ctx.lineTo(VIEW_WIDTH / 2 + 180, 400);
  ctx.stroke();
}

function drawEnding(ctx, world) {
  ctx.fillStyle = 'rgba(10,14,24,0.45)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  const w = 640;
  const x = (VIEW_WIDTH - w) / 2;
  const y = 250;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  roundRect(ctx, x + 6, y + 8, w, 230, 14);
  ctx.fill();
  ctx.fillStyle = PALETTE.dialog;
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 2.5;
  roundRect(ctx, x, y, w, 230, 14);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('THE LIGHT IS LIT', VIEW_WIDTH / 2, y + 74);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '22px Georgia, serif';
  ctx.fillText('A ship turns home.', VIEW_WIDTH / 2, y + 118);
  const seconds = Math.max(1, Math.round((world.endingAt - world.startedAt) / 1000));
  ctx.fillStyle = 'rgba(223,232,242,0.8)';
  ctx.font = '16px Georgia, serif';
  ctx.fillText(`Solved in ${world.clicks} clicks and ${seconds} seconds.`, VIEW_WIDTH / 2, y + 152);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Click to play again', VIEW_WIDTH / 2, y + 198);
}

// One frame: the room, then the frame around it.
export function renderFrame(ctx, world, timeMs) {
  drawScene(ctx, world, timeMs);
  if (world.screen === 'title') {
    drawTitle(ctx);
    return;
  }
  drawHotspotRings(ctx, world, timeMs);
  // The ending panel carries the message; the dialogue box stays out of its way.
  if (world.screen !== 'ending') drawDialog(ctx, world);
  drawInventory(ctx, world);
  // HUD last: the objective line lives inside the inventory strip, so it must
  // be painted after the strip, never under it.
  drawHud(ctx, world);
  drawCursorLabel(ctx, world);
  if (world.screen === 'ending') drawEnding(ctx, world);
}
