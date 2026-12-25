// Turns a drawing into a die-cut piece of card: paints it, then adds the white cut edge.
import { Painter, CREAM } from './ink.js';
import { ART } from './art/index.js';
import { SEASONS } from './seasons.js';

const BORDER = 2; // the white edge the scissors leave
const cache = new Map();
const images = new Map();

function loadImage(src) {
  if (!images.has(src)) {
    images.set(src, new Promise((ok, fail) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => ok(img); img.onerror = () => fail(new Error(`Could not load picture ${src}`));
      img.src = src;
    }));
  }
  return images.get(src);
}

// `art` is a name from js/art, or the path of a picture (a transparent PNG works best).
export async function cut(art, options = {}, season = 'spring', pxPerUnit = 2) {
  const isPicture = /[./]/.test(art);
  let size, draw, def = {};
  if (isPicture) {
    const img = await loadImage(art), k = 300 / img.naturalHeight;
    size = [img.naturalWidth * k, 300];
    draw = (p) => p.c.drawImage(img, 0, 0, size[0], size[1]);
  } else {
    def = ART[art];
    if (!def) throw new Error(`No cutout called "${art}". See art.html for the full list.`);
    size = typeof def.size === 'function' ? def.size(options) : def.size;
    draw = (p) => {
      def.draw(p, { ...options, s: SEASONS[season], season });
      // in the book the wheels are pieces of their own that turn; a flat picture of a car needs them drawn on
      if (options.flat) for (const [x, y, r] of def.wheels || []) { const k = (r * 2) / ART.wheel.size[0]; p.c.save(); p.c.translate(x - r, y - r); p.c.scale(k, k); ART.wheel.draw(p, { s: SEASONS[season], season }); p.c.restore(); }
    };
  }
  // the scale can be a number, or worked out from the size of the drawing
  const m = BORDER + 2, k = typeof pxPerUnit === 'function' ? pxPerUnit(size) : pxPerUnit;
  const key = JSON.stringify([art, options, season, k]);
  if (cache.has(key)) return cache.get(key);
  const w = Math.ceil((size[0] + m * 2) * k), h = Math.ceil((size[1] + m * 2) * k);
  const paint = document.createElement('canvas');
  paint.width = w; paint.height = h;
  const pc = paint.getContext('2d');
  pc.scale(k, k); pc.translate(m, m);
  draw(new Painter(pc, k, options.seed || [...art].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 9973));

  const flat = document.createElement('canvas');
  flat.width = w; flat.height = h;
  const fc = flat.getContext('2d');
  fc.drawImage(paint, 0, 0);
  fc.globalCompositeOperation = 'source-in'; fc.fillStyle = CREAM; fc.fillRect(0, 0, w, h);

  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const c = canvas.getContext('2d');
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; c.drawImage(flat, Math.cos(a) * BORDER * k, Math.sin(a) * BORDER * k); }
  c.drawImage(flat, 0, 0);
  c.drawImage(paint, 0, 0);
  // a breath of white behind everything keeps the cut edge clean when the graphics card shrinks it
  c.globalCompositeOperation = 'destination-over'; c.fillStyle = 'rgba(255,255,255,.012)'; c.fillRect(0, 0, w, h);

  // small copy used to tell whether a click landed on the paper or beside it
  const mw = 96, mh = Math.max(8, Math.round((96 * h) / w)), mc = document.createElement('canvas');
  mc.width = mw; mc.height = mh;
  const mg = mc.getContext('2d', { willReadFrequently: true });
  mg.drawImage(canvas, 0, 0, mw, mh);
  const data = mg.getImageData(0, 0, mw, mh).data;
  const solid = (u, v) => data[(Math.min(mh - 1, ((1 - v) * mh) | 0) * mw + Math.min(mw - 1, (u * mw) | 0)) * 4 + 3] > 60;

  const out = { canvas, size, margin: m, solid, def, key };
  cache.set(key, out);
  return out;
}
export const forget = (key) => cache.delete(key);
