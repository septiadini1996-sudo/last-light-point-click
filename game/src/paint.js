// LAST LIGHT — the painted scenes: the lamp room of Grey Gull (v1, kept
// whole), the outer gallery, the keeper's cottage and the shore, drawn in
// code, layer upon layer, no outside asset. Every element is built shadow
// first, shape second, highlight last, so it reads as painted, not flat.

import { PALETTE, ROOM, HOTSPOTS, PIP_GALLERY } from './config.js';
import { scatter } from './random.js';

const STARS = scatter(7, 90);
const GLINTS = scatter(21, 26);
const RAIN = scatter(99, 70);
const SPRAY = scatter(55, 40);

// One soft cloud: several overlapping radial puffs, lit amber underneath.
function paintCloud(ctx, cx, cy, size, lit) {
  const puffs = [
    [0, 0, 1.0],
    [-0.55, 0.12, 0.62],
    [0.55, 0.1, 0.66],
    [-0.25, -0.22, 0.55],
    [0.3, -0.18, 0.5],
  ];
  for (const [dx, dy, s] of puffs) {
    const x = cx + dx * size;
    const y = cy + dy * size;
    const r = s * size * 0.55;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(77,99,132,0.9)');
    g.addColorStop(0.7, 'rgba(52,70,100,0.6)');
    g.addColorStop(1, 'rgba(42,58,85,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  if (lit) {
    // A soft amber glow pooling under the cloud, not a hard line.
    const glow = ctx.createRadialGradient(cx, cy + size * 0.3, 0, cx, cy + size * 0.3, size * 0.7);
    glow.addColorStop(0, 'rgba(242,181,68,0.28)');
    glow.addColorStop(1, 'rgba(242,181,68,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy + size * 0.3, size * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintSky(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, ROOM.seaTop + 40);
  g.addColorStop(0, '#0d1322');
  g.addColorStop(0.45, PALETTE.indigoDeep);
  g.addColorStop(0.8, '#3a2f45');
  g.addColorStop(1, '#7a4a2e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, ROOM.seaTop + 40);
  for (const s of STARS) {
    ctx.fillStyle = `rgba(223,232,242,${0.25 + s.r * 0.55})`;
    ctx.beginPath();
    ctx.arc(60 + s.x * 1160, 20 + s.y * 200, 0.6 + s.r * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  paintCloud(ctx, 250, 150, 150, true);
  paintCloud(ctx, 640, 110, 190, false);
  paintCloud(ctx, 1010, 170, 140, true);
  paintCloud(ctx, 420, 240, 110, true);
}

// A full-frame night sky for the outdoor scenes, with the moon the wreck
// night sails under.
function paintOpenSky(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, 560);
  g.addColorStop(0, '#0b1120');
  g.addColorStop(0.55, PALETTE.indigoDeep);
  g.addColorStop(0.85, '#33283f');
  g.addColorStop(1, '#5e3d2c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 560);
  for (const s of STARS) {
    ctx.fillStyle = `rgba(223,232,242,${0.2 + s.r * 0.6})`;
    ctx.beginPath();
    ctx.arc(40 + s.x * 1200, 16 + s.y * 300, 0.6 + s.r * 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // The moon, high over the water.
  const halo = ctx.createRadialGradient(1060, 120, 10, 1060, 120, 120);
  halo.addColorStop(0, 'rgba(223,232,242,0.35)');
  halo.addColorStop(1, 'rgba(223,232,242,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(1060, 120, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e9eef5';
  ctx.beginPath();
  ctx.arc(1060, 120, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(160,175,195,0.5)';
  ctx.beginPath();
  ctx.arc(1048, 108, 7, 0, Math.PI * 2);
  ctx.arc(1072, 132, 5, 0, Math.PI * 2);
  ctx.fill();
  paintCloud(ctx, 260, 130, 170, world.lit);
  paintCloud(ctx, 700, 90, 200, false);
  paintCloud(ctx, 480, 210, 120, world.lit);
}

function paintSea(ctx, timeMs) {
  const g = ctx.createLinearGradient(0, ROOM.seaTop, 0, ROOM.seaBottom);
  g.addColorStop(0, '#1a2438');
  g.addColorStop(0.5, '#141c2c');
  g.addColorStop(1, '#0c111d');
  ctx.fillStyle = g;
  ctx.fillRect(0, ROOM.seaTop, 1280, ROOM.seaBottom - ROOM.seaTop);
  // Amber glints riding the swell, drifting slowly with time.
  for (const p of GLINTS) {
    const drift = ((timeMs / 9000 + p.x) % 1) * 1280;
    const y = ROOM.seaTop + 30 + p.y * (ROOM.seaBottom - ROOM.seaTop - 60);
    ctx.strokeStyle = `rgba(242,181,68,${0.22 + p.r * 0.4})`;
    ctx.lineWidth = 1.5 + p.r * 2;
    ctx.beginPath();
    ctx.moveTo(drift - 26 - p.r * 30, y);
    ctx.lineTo(drift + 26 + p.r * 30, y);
    ctx.stroke();
  }
  // Long swell lines, so the water reads as water, not a void.
  ctx.strokeStyle = 'rgba(61,81,112,0.55)';
  ctx.lineWidth = 2;
  for (const [wy, wl] of [[380, 420], [430, 300], [490, 520], [540, 260]]) {
    ctx.beginPath();
    ctx.moveTo(200 + ((wy * 7) % 300), wy);
    ctx.lineTo(200 + ((wy * 7) % 300) + wl, wy);
    ctx.stroke();
  }
  // A small ship out on the water, waiting for the light.
  ctx.fillStyle = '#0a0e18';
  ctx.beginPath();
  ctx.moveTo(330, 470);
  ctx.lineTo(352, 470);
  ctx.lineTo(346, 452);
  ctx.lineTo(336, 452);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(342, 440, 3, 14);
  ctx.fillStyle = 'rgba(242,181,68,0.9)';
  ctx.beginPath();
  ctx.arc(343, 438, 3, 0, Math.PI * 2);
  ctx.fill();
}

// Open water for the outdoor scenes: horizon high, swell below, and — from
// Night 3 — the broken brig on the rocks that the whole shore turns on.
function paintOpenSea(ctx, world, timeMs) {
  const g = ctx.createLinearGradient(0, 330, 0, 800);
  g.addColorStop(0, '#1c2942');
  g.addColorStop(0.35, '#141c2c');
  g.addColorStop(1, '#0a0f1a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 330, 1280, 470);
  for (const p of GLINTS) {
    const drift = ((timeMs / 11000 + p.x) % 1) * 1280;
    const y = 360 + p.y * 300;
    ctx.strokeStyle = `rgba(223,232,242,${0.12 + p.r * 0.3})`;
    ctx.lineWidth = 1.5 + p.r * 2;
    ctx.beginPath();
    ctx.moveTo(drift - 30 - p.r * 34, y);
    ctx.lineTo(drift + 30 + p.r * 34, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(61,81,112,0.5)';
  ctx.lineWidth = 2;
  for (const [wy, wl] of [[420, 380], [500, 300], [590, 460], [680, 280]]) {
    ctx.beginPath();
    ctx.moveTo(120 + ((wy * 11) % 260), wy);
    ctx.lineTo(120 + ((wy * 11) % 260) + wl, wy);
    ctx.stroke();
  }
  if (world.night >= 3) paintWreck(ctx);
}

// The broken brig: hull canted on the rocks, one mast snapped, a lantern
// still burning in her stern — the Osprey, from Night 3 on.
function paintWreck(ctx) {
  const x = HOTSPOTS.wreck.x;
  const y = HOTSPOTS.wreck.y;
  // The rocks she struck.
  ctx.fillStyle = '#0d1220';
  ctx.beginPath();
  ctx.moveTo(x - 190, y + 90);
  ctx.lineTo(x - 120, y + 20);
  ctx.lineTo(x - 40, y + 55);
  ctx.lineTo(x + 60, y + 10);
  ctx.lineTo(x + 150, y + 45);
  ctx.lineTo(x + 200, y + 95);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(223,232,242,0.16)';
  ctx.beginPath();
  ctx.moveTo(x - 120, y + 20);
  ctx.lineTo(x - 90, y + 42);
  ctx.lineTo(x - 130, y + 50);
  ctx.closePath();
  ctx.fill();
  // Hull, canted hard to port, shadow then timber then a worn waterline.
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.16);
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath();
  ctx.ellipse(6, 66, 150, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e1d12';
  ctx.beginPath();
  ctx.moveTo(-140, 0);
  ctx.lineTo(150, -6);
  ctx.lineTo(118, 52);
  ctx.lineTo(-100, 58);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a2f1c';
  ctx.beginPath();
  ctx.moveTo(-140, 0);
  ctx.lineTo(150, -6);
  ctx.lineTo(138, 20);
  ctx.lineTo(-122, 24);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-132 + i * 6, 8 + i * 11);
    ctx.lineTo(140 - i * 4, 2 + i * 11);
    ctx.stroke();
  }
  // The standing mast and the snapped one.
  ctx.strokeStyle = '#241708';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(30, 0);
  ctx.lineTo(38, -120);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-70, 2);
  ctx.lineTo(-30, -52);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(223,232,242,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(38, -120);
  ctx.lineTo(120, -10);
  ctx.moveTo(38, -120);
  ctx.lineTo(-24, -48);
  ctx.stroke();
  // Her stern lantern, still lit — the thing Wren saw from the lamp room.
  ctx.fillStyle = 'rgba(242,181,68,0.95)';
  ctx.beginPath();
  ctx.arc(132, -14, 5, 0, Math.PI * 2);
  ctx.fill();
  const glow = ctx.createRadialGradient(132, -14, 2, 132, -14, 34);
  glow.addColorStop(0, 'rgba(242,181,68,0.4)');
  glow.addColorStop(1, 'rgba(242,181,68,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(132, -14, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function archPath(ctx) {
  const { windowX: x, windowY: y, windowW: w, windowH: h } = ROOM;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 96);
  ctx.quadraticCurveTo(x + w / 2, y - 88, x + w, y + 96);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

// The glass: sky and sea, clipped to the arched opening, so the storm
// outside is what the window shows — never a flat wall.
function paintWindowGlass(ctx, timeMs) {
  ctx.save();
  archPath(ctx);
  ctx.clip();
  paintSky(ctx);
  paintSea(ctx, timeMs);
  ctx.restore();
}

function paintWindowFrame(ctx) {
  const { windowX: x, windowY: y, windowW: w, windowH: h } = ROOM;
  // The brass arch around the glass (the wall itself is painted before the
  // glass, so this never covers the sky).
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.moveTo(x - 14, y + h);
  ctx.lineTo(x - 14, y + 90);
  ctx.quadraticCurveTo(x + w / 2, y - 110, x + w + 14, y + 90);
  ctx.lineTo(x + w + 14, y + h);
  ctx.lineTo(x + w - 6, y + h);
  ctx.lineTo(x + w - 6, y + 96);
  ctx.quadraticCurveTo(x + w / 2, y - 82, x + 6, y + 96);
  ctx.lineTo(x + 6, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 96);
  ctx.quadraticCurveTo(x + w / 2, y - 88, x + w, y + 96);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x + w - 10, y + h);
  ctx.lineTo(x + w - 10, y + 100);
  ctx.quadraticCurveTo(x + w / 2, y - 72, x + 10, y + 100);
  ctx.lineTo(x + 10, y + h);
  ctx.closePath();
  ctx.fill();
  // Mullions: one upright, two crossbars, steel-dark and slim.
  ctx.fillStyle = 'rgba(20,27,46,0.65)';
  ctx.fillRect(x + w / 2 - 4, y - 20, 8, h + 20);
  ctx.fillRect(x, y + 190, w, 5);
  ctx.fillRect(x, y + 360, w, 5);
  // The sill the gull stands on.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(x - 14, y + h, w + 28, 14);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(x - 14, y + h, w + 28, 4);
}

function paintLens(ctx, lit, timeMs, filmed) {
  const { x, y, radius } = HOTSPOTS.lens;
  if (lit) {
    const halo = ctx.createRadialGradient(x, y, radius * 0.4, x, y, radius * 2.4);
    halo.addColorStop(0, 'rgba(242,181,68,0.55)');
    halo.addColorStop(1, 'rgba(242,181,68,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, radius * 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Brass rings: outer shadow, brass body, bright rim.
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.arc(x + 6, y + 8, radius + 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(x, y, radius + 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x, y, radius + 6, 0, Math.PI * 2);
  ctx.fill();
  const glass = ctx.createRadialGradient(x - 30, y - 40, 10, x, y, radius);
  if (lit) {
    glass.addColorStop(0, '#ffe9a8');
    glass.addColorStop(0.55, PALETTE.amber);
    glass.addColorStop(1, '#a86f14');
  } else {
    glass.addColorStop(0, '#4a6488');
    glass.addColorStop(0.6, PALETTE.steel);
    glass.addColorStop(1, '#16213a');
  }
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.arc(x, y, radius - 6, 0, Math.PI * 2);
  ctx.fill();
  // Fresnel rings and spokes.
  ctx.strokeStyle = lit ? 'rgba(120,70,10,0.5)' : 'rgba(223,232,242,0.28)';
  ctx.lineWidth = 2;
  for (const r of [radius * 0.32, radius * 0.58, radius * 0.82]) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = lit ? 'rgba(120,70,10,0.65)' : 'rgba(201,151,63,0.75)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * 16, y + Math.sin(a) * 16);
    ctx.lineTo(x + Math.cos(a) * (radius - 10), y + Math.sin(a) * (radius - 10));
    ctx.stroke();
  }
  ctx.fillStyle = lit ? '#fff3c4' : PALETTE.steel;
  ctx.beginPath();
  ctx.arc(x, y, 15, 0, Math.PI * 2);
  ctx.fill();
  // A slow glint sweeping the glass.
  const sweep = ((timeMs / 6000) % 1) * Math.PI * 2;
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(x, y, radius * 0.66, sweep, sweep + 0.7);
  ctx.stroke();
  if (filmed) {
    // Night 2: a salt film clouds the great glass — milky streaks over the
    // lamp's face until Wren cleans it by hand.
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, radius - 6, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = 'rgba(214,224,235,0.34)';
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    ctx.strokeStyle = 'rgba(240,246,252,0.5)';
    ctx.lineWidth = 9;
    for (const [sx, sy, ex, ey] of [[-90, -70, 40, 90], [-30, -110, 90, 40], [30, -90, 120, 60]]) {
      ctx.beginPath();
      ctx.moveTo(x + sx, y + sy);
      ctx.quadraticCurveTo(x + (sx + ex) / 2 + 18, y + (sy + ey) / 2, x + ex, y + ey);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function paintBeam(ctx) {
  const { x, y } = HOTSPOTS.lens;
  const g = ctx.createLinearGradient(x, y, 1280, y - 40);
  g.addColorStop(0, 'rgba(242,181,68,0.5)');
  g.addColorStop(1, 'rgba(242,181,68,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x, y - 26);
  ctx.lineTo(1280, y - 130);
  ctx.lineTo(1280, y + 60);
  ctx.lineTo(x, y + 26);
  ctx.closePath();
  ctx.fill();
}

function paintDesk(ctx) {
  // Shadow, wood, worn edge.
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(96, 606, 250, 12);
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(92, 592, 252, 16);
  ctx.fillStyle = '#6b4426';
  ctx.fillRect(92, 592, 252, 6);
  ctx.fillStyle = '#3a2415';
  ctx.fillRect(104, 608, 12, 44);
  ctx.fillRect(320, 608, 12, 44);
  // The open logbook: cream pages, faint ruled lines, a brass clasp.
  ctx.fillStyle = '#d9c9a3';
  ctx.beginPath();
  ctx.moveTo(150, 596);
  ctx.lineTo(218, 588);
  ctx.lineTo(218, 566);
  ctx.lineTo(150, 572);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.moveTo(218, 588);
  ctx.lineTo(288, 596);
  ctx.lineTo(288, 572);
  ctx.lineTo(218, 566);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,45,25,0.55)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(160, 578 + i * 4);
    ctx.lineTo(212, 574 + i * 4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(226, 574 + i * 4);
    ctx.lineTo(278, 578 + i * 4);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(214, 568, 8, 26);
  // A small oil lamp, unlit, and a coil of rope.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(112, 566, 10, 26);
  ctx.beginPath();
  ctx.arc(117, 562, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a5a34';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(330, 596, 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(330, 596, 6, 0, Math.PI * 2);
  ctx.stroke();
}

function paintWallMap(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(1104, 76, 106, 84);
  ctx.fillStyle = '#d9c9a3';
  ctx.fillRect(1100, 72, 106, 84);
  ctx.strokeStyle = '#8a6a2a';
  ctx.lineWidth = 2;
  ctx.strokeRect(1100, 72, 106, 84);
  ctx.strokeStyle = '#5a4630';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(1108, 140);
  ctx.quadraticCurveTo(1130, 108, 1150, 124);
  ctx.quadraticCurveTo(1170, 140, 1198, 118);
  ctx.stroke();
  ctx.strokeStyle = '#a03028';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(1152, 116);
  ctx.lineTo(1164, 128);
  ctx.moveTo(1164, 116);
  ctx.lineTo(1152, 128);
  ctx.stroke();
  ctx.fillStyle = '#5a4630';
  ctx.font = '11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE ROCKS', 1153, 150);
}

function paintHangingLamp(ctx) {
  ctx.strokeStyle = '#2a2a2a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(62, 0);
  ctx.lineTo(62, 296);
  ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(62, 392, 26, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(46, 392);
  ctx.lineTo(52, 330);
  ctx.lineTo(72, 330);
  ctx.lineTo(78, 392);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8c25a';
  ctx.beginPath();
  ctx.arc(62, 352, 8, 0, Math.PI * 2);
  ctx.fill();
}

function paintFloor(ctx) {
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, ROOM.floorY, 1280, 800 - ROOM.floorY);
  ctx.fillStyle = PALETTE.floorLight;
  ctx.fillRect(0, ROOM.floorY, 1280, 8);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 8; i++) {
    const x = (i / 8) * 1280;
    ctx.beginPath();
    ctx.moveTo(x, ROOM.floorY + 8);
    ctx.lineTo(x - 40, 800);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 720);
  ctx.lineTo(1280, 720);
  ctx.stroke();
  // The spiral stair, hinted in the dark at the right.
  ctx.strokeStyle = 'rgba(61,81,112,0.7)';
  ctx.lineWidth = 5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(1200, 700 + i * 34, 52 - i * 12, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
}

function paintWren(ctx, x, walking, timeMs) {
  const y = 668;
  const bob = walking ? Math.sin(timeMs / 90) * 2 : 0;
  // Shadow, then coat, then face and hat.
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d99a1f';
  ctx.beginPath();
  ctx.moveTo(x - 22, y - 78 + bob);
  ctx.lineTo(x + 22, y - 78 + bob);
  ctx.lineTo(x + 30, y);
  ctx.lineTo(x - 30, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2b544';
  ctx.beginPath();
  ctx.moveTo(x - 22, y - 78 + bob);
  ctx.lineTo(x + 22, y - 78 + bob);
  ctx.lineTo(x + 26, y - 40 + bob);
  ctx.lineTo(x - 26, y - 40 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a2a12';
  ctx.fillRect(x - 24, y - 34 + bob, 48, 7);
  ctx.fillStyle = '#2a1f10';
  ctx.fillRect(x - 16, y - 8, 10, 10);
  ctx.fillRect(x + 6, y - 8, 10, 10);
  // Head and round hat, raised clear of the logbook when she stands at it.
  ctx.fillStyle = '#e8b98a';
  ctx.fillRect(x - 5, y - 96 + bob, 10, 20);
  ctx.beginPath();
  ctx.arc(x, y - 106 + bob, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.arc(x, y - 112 + bob, 14, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 20, y - 114 + bob, 40, 5);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.arc(x, y - 106 + bob, 13, 0, Math.PI);
  ctx.fill();
}

// The gull, painted at any perch: body, wing, head, beak — the v1 bird,
// given an x/y so Night 2 can seat him on the gallery rail.
function paintPipAt(ctx, x, y, timeMs) {
  const hop = Math.sin(timeMs / 700) * 2;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(x, y + 34, 26, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Perch bar under the gull.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(x - 30, y + 30, 60, 5);
  // Tail, body, wing, head, beak.
  ctx.fillStyle = '#8a94a6';
  ctx.beginPath();
  ctx.moveTo(x - 22, y + 6);
  ctx.lineTo(x - 36, y + 16);
  ctx.lineTo(x - 20, y + 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f4f6f8';
  ctx.beginPath();
  ctx.ellipse(x, y + 4 + hop, 24, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b9c0cc';
  ctx.beginPath();
  ctx.ellipse(x - 2, y + 2 + hop, 16, 10, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4f6f8';
  ctx.beginPath();
  ctx.arc(x + 18, y - 14 + hop, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8892a';
  ctx.beginPath();
  ctx.moveTo(x + 27, y - 16 + hop);
  ctx.lineTo(x + 40, y - 12 + hop);
  ctx.lineTo(x + 27, y - 9 + hop);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#141b2e';
  ctx.beginPath();
  ctx.arc(x + 21, y - 17 + hop, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8892a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 20);
  ctx.lineTo(x - 6, y + 30);
  ctx.moveTo(x + 4, y + 20);
  ctx.lineTo(x + 4, y + 30);
  ctx.stroke();
}

function paintPip(ctx, timeMs) {
  paintPipAt(ctx, HOTSPOTS.pip.x, HOTSPOTS.pip.y, timeMs);
}

function paintRain(ctx, timeMs) {
  ctx.strokeStyle = 'rgba(223,232,242,0.28)';
  ctx.lineWidth = 1.5;
  for (const d of RAIN) {
    const fall = ((timeMs / 1400 + d.y) % 1) * 800;
    const x = (d.x * 1280 + fall * 0.12) % 1280;
    ctx.beginPath();
    ctx.moveTo(x, fall);
    ctx.lineTo(x - 8, fall + 22);
    ctx.stroke();
  }
}

// Storm spray over the outdoor scenes on Night 2: driven flecks of sea.
function paintSpray(ctx, timeMs) {
  ctx.fillStyle = 'rgba(223,232,242,0.35)';
  for (const d of SPRAY) {
    const drift = ((timeMs / 2600 + d.x) % 1) * 1300 - 10;
    const y = 120 + d.y * 520 + Math.sin(timeMs / 500 + d.r * 9) * 6;
    ctx.beginPath();
    ctx.arc(drift, y, 1 + d.r * 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

// --- THE OUTER GALLERY: the cliff-top walk outside the lamp room. ---
function paintGallery(ctx, world, timeMs) {
  paintOpenSky(ctx, world);
  paintOpenSea(ctx, world, timeMs);
  // The cliff the gallery stands on, and the walkway along its edge.
  ctx.fillStyle = '#131a29';
  ctx.beginPath();
  ctx.moveTo(0, 800);
  ctx.lineTo(0, 620);
  ctx.lineTo(180, 596);
  ctx.lineTo(520, 612);
  ctx.lineTo(900, 598);
  ctx.lineTo(1280, 624);
  ctx.lineTo(1280, 800);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1d2942';
  ctx.fillRect(0, 592, 1280, 26);
  ctx.fillStyle = 'rgba(223,232,242,0.12)';
  ctx.fillRect(0, 592, 1280, 3);
  // The lamp room's shoulder at the left: a lit window when the lamp burns.
  ctx.fillStyle = '#0e1524';
  ctx.fillRect(0, 210, 150, 388);
  ctx.fillStyle = world.lit ? '#f7c948' : '#2a3a55';
  ctx.fillRect(38, 300, 74, 120);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 5;
  ctx.strokeRect(38, 300, 74, 120);
  ctx.beginPath();
  ctx.moveTo(75, 300);
  ctx.lineTo(75, 420);
  ctx.stroke();
  if (world.lit) {
    const glow = ctx.createRadialGradient(75, 360, 8, 75, 360, 150);
    glow.addColorStop(0, 'rgba(242,181,68,0.4)');
    glow.addColorStop(1, 'rgba(242,181,68,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(75, 360, 150, 0, Math.PI * 2);
    ctx.fill();
  }
  // The iron rail along the cliff edge — where flares are fired from.
  ctx.strokeStyle = '#39496a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(170, 520);
  ctx.lineTo(1280, 520);
  ctx.stroke();
  ctx.lineWidth = 4;
  for (let x = 210; x < 1280; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 520);
    ctx.lineTo(x, 596);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(223,232,242,0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(170, 516);
  ctx.lineTo(1280, 516);
  ctx.stroke();
  // The flare locker: a stout red-banded chest by the rail.
  const fx = HOTSPOTS.flarebox.x;
  const fy = HOTSPOTS.flarebox.y;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(fx, fy + 62, 74, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(fx - 66, fy - 6, 132, 66);
  ctx.fillStyle = '#6b4426';
  ctx.fillRect(fx - 66, fy - 14, 132, 16);
  ctx.fillStyle = '#a03028';
  ctx.fillRect(fx - 66, fy + 14, 132, 12);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(fx - 8, fy + 22, 16, 20);
  ctx.fillStyle = '#7a1f1a';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FLARES', fx, fy - 24);
  // Pip shelters here on Night 2, on the rail itself.
  if (world.night === 2) paintPipAt(ctx, PIP_GALLERY.x, PIP_GALLERY.y, timeMs);
  paintWren(ctx, world.wrenX, world.walking, timeMs);
  if (world.night === 2) paintSpray(ctx, timeMs);
}

// --- THE KEEPER'S COTTAGE: warm dark wood, a fire, and the stores. ---
function paintCottage(ctx, world, timeMs) {
  // Plank walls, warm in the firelight.
  const g = ctx.createLinearGradient(0, 0, 0, 800);
  g.addColorStop(0, '#241a20');
  g.addColorStop(0.6, '#2c1e16');
  g.addColorStop(1, '#1c130d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 800);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 10; i++) {
    ctx.beginPath();
    ctx.moveTo((i / 10) * 1280, 0);
    ctx.lineTo((i / 10) * 1280, 648);
    ctx.stroke();
  }
  // A small window with the night outside — rain on it from Night 2.
  ctx.fillStyle = '#0d1424';
  ctx.fillRect(736, 120, 150, 190);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 6;
  ctx.strokeRect(736, 120, 150, 190);
  ctx.beginPath();
  ctx.moveTo(811, 120);
  ctx.lineTo(811, 310);
  ctx.moveTo(736, 215);
  ctx.lineTo(886, 215);
  ctx.stroke();
  for (const s of STARS.slice(0, 14)) {
    ctx.fillStyle = `rgba(223,232,242,${0.3 + s.r * 0.5})`;
    ctx.beginPath();
    ctx.arc(748 + s.x * 126, 132 + s.y * 160, 1 + s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // The fireplace: stone, glow, and a low fire that never quite goes out.
  ctx.fillStyle = '#3a3f4a';
  ctx.fillRect(60, 380, 190, 268);
  ctx.fillStyle = '#2c3038';
  ctx.fillRect(84, 420, 142, 228);
  const flicker = 0.85 + 0.15 * Math.sin(timeMs / 130);
  const fire = ctx.createRadialGradient(155, 600, 6, 155, 600, 120 * flicker);
  fire.addColorStop(0, 'rgba(255,190,80,0.95)');
  fire.addColorStop(0.45, 'rgba(230,110,40,0.75)');
  fire.addColorStop(1, 'rgba(160,50,20,0)');
  ctx.fillStyle = fire;
  ctx.beginPath();
  ctx.arc(155, 600, 120 * flicker, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c130d';
  ctx.fillRect(104, 612, 100, 14);
  ctx.fillStyle = '#ffb347';
  for (const [fx2, fh] of [[128, 44], [155, 62], [182, 40]]) {
    ctx.beginPath();
    ctx.moveTo(fx2 - 11, 614);
    ctx.quadraticCurveTo(fx2, 614 - fh, fx2 + 11, 614);
    ctx.closePath();
    ctx.fill();
  }
  // The cupboard: tall, doored, brass-knobbed — keeper's stores live here.
  const cx = HOTSPOTS.cupboard.x;
  const cy = HOTSPOTS.cupboard.y;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(cx - 118, cy + 168, 244, 12);
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(cx - 112, cy - 170, 224, 344);
  ctx.fillStyle = '#5d3a22';
  ctx.fillRect(cx - 112, cy - 170, 224, 22);
  ctx.strokeStyle = '#2e1d12';
  ctx.lineWidth = 3;
  ctx.strokeRect(cx - 96, cy - 130, 84, 130);
  ctx.strokeRect(cx + 12, cy - 130, 84, 130);
  ctx.strokeRect(cx - 96, cy + 16, 84, 130);
  ctx.strokeRect(cx + 12, cy + 16, 84, 130);
  ctx.fillStyle = PALETTE.brass;
  for (const [kx, ky] of [[cx - 20, cy + 8], [cx + 20, cy + 8], [cx - 20, cy - 138], [cx + 20, cy - 138]]) {
    ctx.beginPath();
    ctx.arc(kx, ky + 60, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // The pantry shelves: jars, tins, and a string of dried fish.
  const px = HOTSPOTS.pantry.x;
  const py = HOTSPOTS.pantry.y;
  ctx.fillStyle = '#3a2415';
  ctx.fillRect(px - 120, py - 90, 240, 12);
  ctx.fillRect(px - 120, py + 10, 240, 12);
  ctx.fillRect(px - 120, py + 110, 240, 12);
  for (let i = 0; i < 5; i++) {
    const jx = px - 100 + i * 46;
    ctx.fillStyle = i % 2 ? '#5d6d84' : '#71624a';
    ctx.fillRect(jx, py - 128, 30, 38);
    ctx.fillStyle = 'rgba(245,230,200,0.75)';
    ctx.fillRect(jx + 4, py - 118, 22, 12);
  }
  for (let i = 0; i < 3; i++) {
    const jx = px - 92 + i * 62;
    ctx.fillStyle = '#8a4a2a';
    ctx.beginPath();
    ctx.ellipse(jx + 16, py - 14, 17, 24, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // The dried fish, hanging by their tails — Pip's treasure.
  ctx.strokeStyle = '#c9b48a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(px - 110, py + 122);
  ctx.lineTo(px + 110, py + 122);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const fx3 = px - 84 + i * 54;
    ctx.fillStyle = '#b07a3f';
    ctx.beginPath();
    ctx.moveTo(fx3, py + 122);
    ctx.lineTo(fx3 + 9, py + 138);
    ctx.lineTo(fx3 + 20, py + 122);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(fx3 + 10, py + 152, 9, 17, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // The storm glass on the wall: a brass barometer with a falling hand.
  const sx = HOTSPOTS.stormglass.x;
  const sy = HOTSPOTS.stormglass.y;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.arc(sx + 5, sy + 7, 66, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(sx, sy, 66, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.arc(sx, sy, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a4630';
  ctx.font = '10px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FAIR', sx, sy - 36);
  ctx.fillText('STORM', sx, sy + 46);
  ctx.fillText('RAIN', sx - 38, sy + 4);
  ctx.fillText('CHANGE', sx + 36, sy + 4);
  // The hand: fallen to STORM on Night 2, high and fair after.
  const angle = world.night === 2 ? 2.25 : world.night === 1 ? 0.9 : -0.7;
  ctx.strokeStyle = '#a03028';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(sx + Math.sin(angle) * 42, sy - Math.cos(angle) * 42);
  ctx.stroke();
  ctx.fillStyle = '#2a1f10';
  ctx.beginPath();
  ctx.arc(sx, sy, 6, 0, Math.PI * 2);
  ctx.fill();
  // The keeper's cot and a hooked rug, in the corner's warm dark.
  ctx.fillStyle = '#33241a';
  ctx.fillRect(950, 560, 250, 30);
  ctx.fillStyle = '#7a2e2a';
  ctx.fillRect(950, 540, 90, 26);
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(956, 544, 60, 18);
  // Floorboards under everything.
  ctx.fillStyle = '#20150d';
  ctx.fillRect(0, 648, 1280, 152);
  ctx.fillStyle = '#2c1d11';
  ctx.fillRect(0, 648, 1280, 7);
  paintWren(ctx, world.wrenX, world.walking, timeMs);
}

// --- THE SHORE: below the cliff, where the sea gives things back. ---
function paintShore(ctx, world, timeMs) {
  paintOpenSky(ctx, world);
  paintOpenSea(ctx, world, timeMs);
  // The cliff behind, with the lighthouse small and far above.
  ctx.fillStyle = '#101725';
  ctx.beginPath();
  ctx.moveTo(0, 800);
  ctx.lineTo(0, 300);
  ctx.lineTo(120, 268);
  ctx.lineTo(210, 300);
  ctx.lineTo(230, 800);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c2942';
  ctx.fillRect(96, 178, 34, 96);
  ctx.fillStyle = world.lit ? '#f7c948' : '#31435f';
  ctx.fillRect(100, 190, 26, 30);
  ctx.fillStyle = '#0d1322';
  ctx.beginPath();
  ctx.moveTo(88, 178);
  ctx.lineTo(138, 178);
  ctx.lineTo(126, 156);
  ctx.lineTo(100, 156);
  ctx.closePath();
  ctx.fill();
  if (world.lit) {
    const glow = ctx.createRadialGradient(113, 205, 4, 113, 205, 90);
    glow.addColorStop(0, 'rgba(242,181,68,0.5)');
    glow.addColorStop(1, 'rgba(242,181,68,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(113, 205, 90, 0, Math.PI * 2);
    ctx.fill();
  }
  // Sand and shingle in the foreground, tide pools shining.
  const sand = ctx.createLinearGradient(0, 600, 0, 800);
  sand.addColorStop(0, '#3d3230');
  sand.addColorStop(1, '#241d1c');
  ctx.fillStyle = sand;
  ctx.beginPath();
  ctx.moveTo(200, 800);
  ctx.lineTo(240, 640);
  ctx.lineTo(700, 606);
  ctx.lineTo(1280, 630);
  ctx.lineTo(1280, 800);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(120,150,190,0.35)';
  ctx.beginPath();
  ctx.ellipse(560, 706, 90, 13, 0, 0, Math.PI * 2);
  ctx.ellipse(1020, 736, 120, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(223,232,242,0.25)';
  ctx.beginPath();
  ctx.ellipse(548, 702, 40, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Driftwood and a coil of wreck-rope.
  ctx.strokeStyle = '#4a3826';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(300, 742);
  ctx.quadraticCurveTo(360, 728, 430, 744);
  ctx.stroke();
  ctx.strokeStyle = '#7a5a34';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(1160, 690, 20, 0, Math.PI * 2);
  ctx.arc(1160, 690, 11, 0, Math.PI * 2);
  ctx.stroke();
  // Tam, from Night 3: a man-shape by a small fire of driftwood.
  if (world.night >= 3) paintTam(ctx, world, timeMs);
  paintWren(ctx, world.wrenX, world.walking, timeMs);
  if (world.night === 2) paintSpray(ctx, timeMs);
}

// Tam of the Osprey: slumped and blue before the brandy, upright after.
function paintTam(ctx, world, timeMs) {
  const x = HOTSPOTS.tam.x;
  const y = HOTSPOTS.tam.y;
  const warmed = world.tamFlasked;
  // The little fire he crouches by.
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(x + 78, y + 104, 52, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  const flicker = 0.85 + 0.15 * Math.sin(timeMs / 120 + 2);
  const fire = ctx.createRadialGradient(x + 78, y + 92, 4, x + 78, y + 92, 62 * flicker);
  fire.addColorStop(0, 'rgba(255,190,80,0.9)');
  fire.addColorStop(1, 'rgba(200,80,30,0)');
  ctx.fillStyle = fire;
  ctx.beginPath();
  ctx.arc(x + 78, y + 92, 62 * flicker, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffb347';
  for (const [fx, fh] of [[66, 26], [80, 36], [94, 22]]) {
    ctx.beginPath();
    ctx.moveTo(x + fx - 7, y + 100);
    ctx.quadraticCurveTo(x + fx, y + 100 - fh, x + fx + 7, y + 100);
    ctx.closePath();
    ctx.fill();
  }
  // The man: shadow, coat, head. Slumped low before the brandy.
  const slump = warmed ? 0 : 14;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(x, y + 108, 40, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = warmed ? '#4c3a26' : '#333d4f';
  ctx.beginPath();
  ctx.moveTo(x - 26, y + 108);
  ctx.lineTo(x - 20, y + 30 + slump);
  ctx.quadraticCurveTo(x, y + 16 + slump, x + 20, y + 30 + slump);
  ctx.lineTo(x + 26, y + 108);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = warmed ? '#c9a06a' : '#7e8aa0';
  ctx.beginPath();
  ctx.arc(x + 2, y + 14 + slump, 13, 0, Math.PI * 2);
  ctx.fill();
  // A sailor's beard and a wool cap.
  ctx.fillStyle = '#5a4630';
  ctx.beginPath();
  ctx.arc(x + 2, y + 22 + slump, 10, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#7a2e2a';
  ctx.beginPath();
  ctx.arc(x + 2, y + 6 + slump, 13, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 13, y + 4 + slump, 30, 4);
}

// The lamp room — the v1 scene, whole: wall, glass (sky and sea through
// the arch), frame, lens, furniture, floor, folk. Night 2 films the lens;
// from Night 3 the wreck rides the sea outside the glass.
export function drawLampRoom(ctx, world, timeMs) {
  ctx.fillStyle = PALETTE.indigo;
  ctx.fillRect(0, 0, 1280, ROOM.floorY);
  paintWindowGlass(ctx, timeMs);
  if (world.night >= 3) {
    // The wreck, small through the glass: her centre lands at (480, 480).
    ctx.save();
    archPath(ctx);
    ctx.clip();
    ctx.translate(-15, 244);
    ctx.scale(0.55, 0.55);
    paintWreck(ctx);
    ctx.restore();
  }
  paintWindowFrame(ctx);
  if (world.lit) paintBeam(ctx);
  paintLens(ctx, world.lit, timeMs, world.night === 2 && !world.lensCleaned);
  paintDesk(ctx);
  paintWallMap(ctx);
  paintHangingLamp(ctx);
  paintFloor(ctx);
  paintWren(ctx, world.wrenX, world.walking, timeMs);
  if (world.night !== 2) paintPip(ctx, timeMs);
  if (world.rainOn || world.night === 2) paintRain(ctx, timeMs);
}

// The whole world, one place at a time.
export function drawScene(ctx, world, timeMs) {
  if (world.location === 'gallery') paintGallery(ctx, world, timeMs);
  else if (world.location === 'cottage') paintCottage(ctx, world, timeMs);
  else if (world.location === 'shore') paintShore(ctx, world, timeMs);
  else drawLampRoom(ctx, world, timeMs);
}
