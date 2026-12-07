// LAST LIGHT — the illustrations: every scene of Grey Gull is one whole
// flat-vector illustration, drawn as a single canvas of light and weather,
// never a collage of cut-outs. This module only loads them; paint.js chooses.

const FILES = {
  cover: 'cover.jpg',
  book: 'book.jpg',
  icons: 'icons.jpg',
  'lamp-pip': 'lamp-pip.jpg',
  'lamp-pip-w300': 'lamp-pip-w300.jpg',
  'lamp-pip-w830': 'lamp-pip-w830.jpg',
  'lamp-nopip': 'lamp-nopip.jpg',
  'lamp-nopip-w300': 'lamp-nopip-w300.jpg',
  'lamp-nopip-w830': 'lamp-nopip-w830.jpg',
  gallery: 'gallery.jpg',
  'gallery-w590': 'gallery-w590.jpg',
  'gallery-w940': 'gallery-w940.jpg',
  'gallery-n2': 'gallery-n2.jpg',
  'gallery-n2-w470': 'gallery-n2-w470.jpg',
  'gallery-n2-w590': 'gallery-n2-w590.jpg',
  'gallery-n2-w940': 'gallery-n2-w940.jpg',
  cottage: 'cottage.jpg',
  'cottage-w420': 'cottage-w420.jpg',
  'cottage-w640': 'cottage-w640.jpg',
  'cottage-w950': 'cottage-w950.jpg',
  shore: 'shore.jpg',
  'shore-w240': 'shore-w240.jpg',
  'shore-w540': 'shore-w540.jpg',
  'shore-w740': 'shore-w740.jpg',
  'shore-n3': 'shore-n3.jpg',
  'shore-n3-w240': 'shore-n3-w240.jpg',
  'shore-n3-w540': 'shore-n3-w540.jpg',
  'shore-n3-w740': 'shore-n3-w740.jpg',
};

export const IMAGES = {};

// Load every illustration before the first frame is drawn, so no frame ever
// shows a half-arrived world. An illustration that fails to arrive leaves its
// key unset, and paint.js falls back to the deep teal of the palette.
export function preloadAssets() {
  const jobs = Object.entries(FILES).map(([key, file]) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => { IMAGES[key] = img; resolve(); };
    img.onerror = () => resolve();
    img.src = `./assets/${file}`;
  }));
  return Promise.all(jobs);
}
