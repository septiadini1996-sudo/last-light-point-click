// LAST LIGHT — a tiny seeded RNG (mulberry32) so the painted sky, the sea
// glints and the ending rain are the same on every run and every shot.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A fixed scatter of points in [0, 1) x [0, 1): stars, glints, rain drops.
export function scatter(seed, count) {
  const rand = mulberry32(seed);
  const points = [];
  for (let i = 0; i < count; i++) {
    points.push({ x: rand(), y: rand(), r: rand() });
  }
  return points;
}
