// LAST LIGHT — the painted scene: the lamp room of Grey Gull, drawn in code,
// layer upon layer, no outside asset. Every element is built shadow first,
// shape second, highlight last, so it reads as painted, not flat.

import { PALETTE, ROOM, HOTSPOTS } from './config.js';
import { scatter } from './random.js';

const STARS = scatter(7, 90);
const GLINTS = scatter(21, 26);
const RAIN = scatter(99, 70);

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

function paintLens(ctx, lit, timeMs) {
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

function paintPip(ctx, timeMs) {
  const x = HOTSPOTS.pip.x;
  const y = HOTSPOTS.pip.y;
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

// The whole room, in order: wall, glass (sky and sea through the arch),
// frame, lens, furniture, floor, folk.
export function drawScene(ctx, world, timeMs) {
  ctx.fillStyle = PALETTE.indigo;
  ctx.fillRect(0, 0, 1280, ROOM.floorY);
  paintWindowGlass(ctx, timeMs);
  paintWindowFrame(ctx);
  if (world.lit) paintBeam(ctx);
  paintLens(ctx, world.lit, timeMs);
  paintDesk(ctx);
  paintWallMap(ctx);
  paintHangingLamp(ctx);
  paintFloor(ctx);
  paintWren(ctx, world.wrenX, world.walking, timeMs);
  paintPip(ctx, timeMs);
  if (world.rainOn) paintRain(ctx, timeMs);
}
