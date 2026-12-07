// LAST LIGHT — the painted scenes of Grey Gull. Every place is ONE whole
// painting: the lens, the desk, the gull, the wreck and Wren herself are
// painted into the same canvas of light, never cut out and pasted on.
// Wren's standings are paintings too — one per place she can stand — and
// walking is a slow dissolve between two standings across the bare scene,
// the way a stage picture changes its light. Over the paintings lie only
// weather and light: rain, the lit lens's glow, the flare's red answer,
// and one unifying grade of grain and vignette, so every frame reads as
// a single world under a single sky.

import { PALETTE, VIEW_WIDTH, VIEW_HEIGHT, HOTSPOTS } from './config.js';
import { IMAGES } from './assets.js';
import { scatter } from './random.js';

const RAIN = scatter(99, 70);
const GRAIN = scatter(31, 240);

// Where Wren can stand in each scene, and the painting that stands her
// there. The bare scene (no keeper) is the ground the dissolve crosses.
const STANDINGS = {
  'lamp-pip': [300, 830],
  'lamp-nopip': [300, 830],
  gallery: [590, 940],
  'gallery-n2': [470, 590, 940],
  cottage: [420, 640, 950],
  shore: [240, 540, 740],
  'shore-n3': [240, 540, 740],
};

// The scene a place wears tonight. Night 2 empties the lamp room of its
// gull and films the lens; the shore gains its wreck from Night 3.
export function sceneKeyFor(world) {
  if (world.location === 'lamp') return world.night === 2 ? 'lamp-nopip' : 'lamp-pip';
  if (world.location === 'gallery') return world.night === 2 ? 'gallery-n2' : 'gallery';
  if (world.location === 'cottage') return 'cottage';
  return world.night >= 3 ? 'shore-n3' : 'shore';
}

// One painting, full frame. If it has not arrived, the deep teal stands
// in — the palette's own night, never a hole.
export function drawPainting(ctx, key) {
  const img = IMAGES[key];
  if (img) {
    ctx.drawImage(img, 0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  } else {
    ctx.fillStyle = PALETTE.indigoDeep;
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  }
}

function drawStanding(ctx, key, anchor, alpha) {
  const img = IMAGES[`${key}-w${anchor}`];
  if (!img) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, 0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.restore();
}

// The place itself, with Wren standing (or dissolving) where she is.
function drawPlace(ctx, world) {
  const key = sceneKeyFor(world);
  const anchors = STANDINGS[key];
  const x = world.wrenX;
  if (x <= anchors[0]) {
    drawStanding(ctx, key, anchors[0], 1);
    return;
  }
  if (x >= anchors[anchors.length - 1]) {
    drawStanding(ctx, key, anchors[anchors.length - 1], 1);
    return;
  }
  for (let i = 0; i < anchors.length - 1; i++) {
    const a = anchors[i];
    const b = anchors[i + 1];
    if (x >= a && x <= b) {
      const t = (x - a) / (b - a);
      if (t <= 0.001) { drawStanding(ctx, key, a, 1); return; }
      if (t >= 0.999) { drawStanding(ctx, key, b, 1); return; }
      // Mid-crossing: the bare scene, and the keeper leaving one standing
      // as she arrives at the next — a dissolve, never a cut-out.
      drawPainting(ctx, key);
      drawStanding(ctx, key, a, 1 - t);
      drawStanding(ctx, key, b, t);
      return;
    }
  }
  drawPainting(ctx, key);
}

// The lit lens: a halo on the great glass and warm light pooling into
// the room, breathing slowly with the frame clock.
function drawLensGlow(ctx, world, timeMs) {
  if (!world.lit || world.location !== 'lamp') return;
  const { x, y } = HOTSPOTS.lens;
  // On the storm night, before the cleaning, the salt film smears the
  // light: the same lamp, seen through milk — wide and weak.
  const filmed = world.night === 2 && !world.lensCleaned;
  const strength = filmed ? 0.32 : 1;
  const spread = filmed ? 1.2 : 1;
  const breathe = 0.9 + 0.1 * Math.sin(timeMs / 700);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const halo = ctx.createRadialGradient(x, y, 20, x, y, 340 * breathe * spread);
  halo.addColorStop(0, `rgba(255,238,196,${0.5 * strength})`);
  halo.addColorStop(0.35, `rgba(246,207,120,${0.22 * strength})`);
  halo.addColorStop(1, 'rgba(246,207,120,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, 340 * breathe * spread, 0, Math.PI * 2);
  ctx.fill();
  const core = ctx.createRadialGradient(x, y, 4, x, y, 120);
  core.addColorStop(0, `rgba(255,244,205,${0.55 * strength})`);
  core.addColorStop(1, 'rgba(255,244,205,0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(x, y, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Night 2, after the cleaning: the salt film is gone from the glass, and
// a clean sheen stands where the milk was.
function drawCleanSheen(ctx, world) {
  if (!(world.location === 'lamp' && world.night === 2 && world.lensCleaned)) return;
  const { x, y } = HOTSPOTS.lens;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const sheen = ctx.createRadialGradient(x - 30, y - 40, 8, x, y, 190);
  sheen.addColorStop(0, 'rgba(205,240,234,0.28)');
  sheen.addColorStop(1, 'rgba(205,240,234,0)');
  ctx.fillStyle = sheen;
  ctx.beginPath();
  ctx.arc(x, y, 190, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// The flare's answer, still fading in the sky over gallery and shore.
function drawFlareGlow(ctx, world, timeMs) {
  if (!world.flareFired) return;
  if (world.location !== 'gallery' && world.location !== 'shore') return;
  const gx = world.location === 'gallery' ? 620 : 900;
  const pulse = 0.75 + 0.25 * Math.sin(timeMs / 500);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const glow = ctx.createRadialGradient(gx, 170, 6, gx, 170, 230);
  glow.addColorStop(0, `rgba(255,90,60,${0.3 * pulse})`);
  glow.addColorStop(1, 'rgba(255,90,60,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(gx, 170, 230, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Rain, as a painted weather layer: soft slanted streaks and a breath of
// mist, never hard particles.
function drawRain(ctx, world, timeMs) {
  const storm = world.night === 2 && world.screen === 'play';
  if (!world.rainOn && !storm) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(198,233,226,0.15)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  for (const p of RAIN) {
    const x = ((p.x * 1400 + timeMs * 0.22 * (0.5 + p.r)) % 1400) - 60;
    const y = (p.y * 800 + timeMs * 0.85 * (0.6 + p.r)) % 800;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 5, y + 13 + 11 * p.r);
  }
  ctx.stroke();
  const mist = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  mist.addColorStop(0, 'rgba(130,185,176,0.05)');
  mist.addColorStop(1, 'rgba(130,185,176,0)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.restore();
}

// The unifying grade: a warm pool from the lamp's side of the world, a
// painter's grain, and the vignette that closes every frame the same way.
function drawGrade(ctx) {
  const warm = ctx.createRadialGradient(230, 110, 40, 230, 110, 720);
  warm.addColorStop(0, 'rgba(255,232,180,0.06)');
  warm.addColorStop(1, 'rgba(255,232,180,0)');
  ctx.fillStyle = warm;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  for (const p of GRAIN) {
    ctx.fillStyle = p.r > 0.5 ? 'rgba(255,240,200,0.028)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(p.x * VIEW_WIDTH, p.y * VIEW_HEIGHT, 1.6, 1.6);
  }
  const vig = ctx.createRadialGradient(640, 390, 470, 640, 390, 920);
  vig.addColorStop(0, 'rgba(3,13,12,0)');
  vig.addColorStop(1, 'rgba(3,13,12,0.4)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
}

// One frame of the world: the place, its weather and light, and the
// grade that makes it one painting.
export function drawScene(ctx, world, timeMs) {
  if (world.screen === 'title') {
    drawPainting(ctx, 'cover');
    drawGrade(ctx);
    return;
  }
  drawPlace(ctx, world);
  drawLensGlow(ctx, world, timeMs);
  drawCleanSheen(ctx, world);
  drawFlareGlow(ctx, world, timeMs);
  drawRain(ctx, world, timeMs);
  drawGrade(ctx);
}
