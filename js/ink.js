// The drawing kit. Every cutout in the book is painted with these few tools:
// a watercolour wash, engraved hatching and a fine ink line.
// Shapes are plain arrays of [x, y] points, y pointing down.

export function rng(seed = 1) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------- shapes

// Smooth curve through points. Give a point a third value of 1 to keep it a sharp corner.
export function smooth(pts, closed = true) {
  const n = pts.length, out = [];
  const at = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const p1 = at(i), p2 = at(i + 1);
    const p0 = p1[2] ? p1 : at(i - 1), p3 = p2[2] ? p2 : at(i + 2);
    const steps = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 4));
    for (let k = 0; k < steps; k++) {
      const t = k / steps, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((a) => 0.5 * (2 * p1[a] + (p2[a] - p0[a]) * t +
        (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t2 +
        (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t3)));
    }
  }
  if (!closed) out.push(pts[n - 1].slice(0, 2));
  out.closed = closed;
  return out;
}

export function poly(pts, closed = true) {
  const out = [], n = pts.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = pts[i], b = pts[(i + 1) % n];
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6));
    for (let k = 0; k < steps; k++) out.push([a[0] + ((b[0] - a[0]) * k) / steps, a[1] + ((b[1] - a[1]) * k) / steps]);
  }
  if (!closed) out.push(pts[n - 1].slice(0, 2));
  out.closed = closed;
  return out;
}

export function ellipse(cx, cy, rx, ry = rx, rot = 0, from = 0, to = Math.PI * 2) {
  const full = Math.abs(to - from) >= Math.PI * 2 - 1e-6;
  const n = Math.max(10, Math.ceil(((rx + ry) * Math.abs(to - from)) / 8));
  const out = [], c = Math.cos(rot), s = Math.sin(rot);
  for (let i = 0; i < n + (full ? 0 : 1); i++) {
    const a = from + ((to - from) * i) / n, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
    out.push([cx + x * c - y * s, cy + x * s + y * c]);
  }
  out.closed = full;
  return out;
}

export function rect(x, y, w, h, r = 0) {
  if (!r) return poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
  const q = Math.PI / 2, pts = [];
  [[x + w - r, y + r, -q], [x + w - r, y + h - r, 0], [x + r, y + h - r, q], [x + r, y + r, 2 * q]]
    .forEach(([cx, cy, a]) => pts.push(...ellipse(cx, cy, r, r, 0, a, a + q)));
  return poly(pts);
}

export const move = (shape, dx, dy, s = 1, rot = 0) => {
  const c = Math.cos(rot) * s, d = Math.sin(rot) * s;
  const out = shape.map(([x, y]) => [x * c - y * d + dx, x * d + y * c + dy]);
  out.closed = shape.closed;
  return out;
};

// ---------------------------------------------------------------- colour

const hex = (c) => {
  if (c[0] !== '#') return [0, 0, 0];
  const v = parseInt(c.length === 4 ? c.replace(/[^#]/g, '$&$&').slice(1) : c.slice(1), 16);
  return [v >> 16, (v >> 8) & 255, v & 255];
};
export const mix = (a, b, t) => {
  const p = hex(a), q = hex(b);
  return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
export const INK = '#29241f';
export const CREAM = '#f4eddd';
// SERIF for names and titles, CAPS for the same face in spaced capitals, SANS for small print
export const SERIF = '"Libre Caslon Text"', CAPS = 'caps', SANS = '"Libre Franklin"';

// Every colour is printed a little quieter than it is written, so the whole book shares one set of inks.
const quiet = new Map();
export const age = (c) => {
  if (c[0] !== '#') return c;
  if (!quiet.has(c)) {
    const v = hex(c), g = v[0] * 0.32 + v[1] * 0.56 + v[2] * 0.12, k = 0.99;
    quiet.set(c, '#' + v.map((x) => Math.round(Math.min(255, Math.max(0, (g + (x - g) * 0.78) * k))).toString(16).padStart(2, '0')).join(''));
  }
  return quiet.get(c);
};
const fine = (w) => (w < 4 ? w * 0.56 : w); // outlines are hairlines, thick strokes are drawn as asked

// ---------------------------------------------------------------- paper grain

let grain, mottle;
function noiseTile(size, cells, lo, hi, seed) {
  const r = rng(seed), c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d'), img = g.createImageData(size, size), acc = new Float32Array(size * size);
  let total = 0;
  cells.forEach(([n, amp]) => {
    const v = Float32Array.from({ length: n * n }, () => r());
    total += amp;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const fx = (x / size) * n, fy = (y / size) * n, ix = fx | 0, iy = fy | 0;
      let tx = fx - ix, ty = fy - iy;
      tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
      const q = (a, b) => v[((b + n) % n) * n + ((a + n) % n)];
      acc[y * size + x] += amp * ((q(ix, iy) * (1 - tx) + q(ix + 1, iy) * tx) * (1 - ty) + (q(ix, iy + 1) * (1 - tx) + q(ix + 1, iy + 1) * tx) * ty);
    }
  });
  for (let i = 0; i < acc.length; i++) {
    const k = Math.min(1, Math.max(0, (acc[i] / total - 0.28) / 0.44)), s = Math.round(lo + (hi - lo) * k);
    img.data.set([s, s - (255 - s) * 0.12, s - (255 - s) * 0.45, 255], i * 4); // warm, like old stock
  }
  g.putImageData(img, 0, 0);
  return c;
}
export function papers() {
  grain ||= noiseTile(256, [[128, 1], [64, 0.6], [256, 0.8]], 234, 255, 7);
  mottle ||= noiseTile(512, [[5, 1], [11, 0.7], [27, 0.45], [60, 0.2]], 222, 255, 21);
  return { grain, mottle };
}

// ---------------------------------------------------------------- painter

export class Painter {
  constructor(ctx, scale = 1, seed = 1) {
    this.c = ctx;
    this.scale = scale;
    this.r = rng(seed);
    ctx.lineJoin = ctx.lineCap = 'round';
  }

  path(shape) {
    const p = new Path2D();
    shape.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
    if (shape.closed !== false) p.closePath();
    return p;
  }

  bounds(shape) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const [x, y] of shape) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); }
    return [a, b, c - a, d - b];
  }

  // Fill a shape the way a watercolour illustrator would.
  // shade: how dark the shadow side gets. hatch: engraving lines, 0 to 1. pattern: 'lines' | 'stripes' | 'brick'
  wash(shape, color, { shade = 0.34, hatch = 0, ink = 1.7, pattern, tone, gap, glow, line = INK, light = 0.22, raw = false } = {}) {
    if (!raw) { color = age(color); if (tone) tone = age(tone); if (glow) glow = age(glow); }
    const { c } = this, p = this.path(shape), [x, y, w, h] = this.bounds(shape), { mottle: m, grain: g } = papers();
    c.save();
    c.clip(p);
    c.fillStyle = color;
    c.fillRect(x - 2, y - 2, w + 4, h + 4);
    if (glow) {
      const gr = c.createRadialGradient(x + w / 2, y + h / 2, 0, x + w / 2, y + h / 2, Math.max(w, h) * 0.62);
      gr.addColorStop(0, glow); gr.addColorStop(1, color);
      c.fillStyle = gr; c.fillRect(x, y, w, h);
    }
    if (pattern) this.pattern(pattern, x, y, w, h, tone || mix(color, INK, 0.35), gap);
    c.globalCompositeOperation = 'multiply';
    const pale = hex(color).reduce((a, v) => a + v, 0) > 600, dark = pale ? mix(color, '#c08f5e', 0.7) : mix(color, '#4a2b3a', 0.6), k = Math.max(w, h);
    let gr = c.createLinearGradient(x + w * 0.2, y, x + w * 0.62, y + h);
    gr.addColorStop(0.25, 'rgba(255,255,255,0)'); gr.addColorStop(1, dark);
    c.globalAlpha = pale ? shade * 0.7 : shade; c.fillStyle = gr; c.fillRect(x, y, w, h);
    c.globalAlpha = 0.16; c.strokeStyle = dark; c.lineWidth = Math.min(16, k * 0.14); c.stroke(p);
    c.globalAlpha = 0.24; c.lineWidth = Math.min(6, k * 0.06); c.stroke(p);
    c.globalAlpha = pale ? 0.36 : 0.5; this.tile(m, x, y, w, h, 1.1);
    c.globalAlpha = 0.6; this.tile(g, x, y, w, h, 0.7);
    c.globalCompositeOperation = 'screen';
    gr = c.createLinearGradient(x, y, x + w * 0.5, y + h * 0.7);
    gr.addColorStop(0, 'rgba(255,248,228,1)'); gr.addColorStop(1, 'rgba(255,248,228,0)');
    c.globalAlpha = light; c.fillStyle = gr; c.fillRect(x, y, w, h);
    c.globalCompositeOperation = 'source-over';
    if (hatch) this.hatch(x, y, w, h, hatch, mix(color, INK, 0.72));
    c.restore();
    if (ink) this.ink(shape, ink, line);
    return this;
  }

  tile(img, x, y, w, h, s) {
    const { c } = this, pat = c.createPattern(img, 'repeat');
    pat.setTransform(new DOMMatrix().translate(this.r() * 300, this.r() * 300).scale(s / Math.max(1, this.scale * 0.6)));
    c.fillStyle = pat;
    c.fillRect(x, y, w, h);
  }

  hatch(x, y, w, h, amount, color) {
    const { c, r } = this, gap = 3.1;
    c.strokeStyle = color; c.lineWidth = 0.55; c.globalAlpha = 0.5;
    for (let d = -h; d < w; d += gap) {
      // lines run down-right and only cover the shadow side
      const start = 1 - amount * (0.75 + r() * 0.35);
      const x0 = x + d + h * start, y0 = y + h * start;
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x + d + h, y + h); c.stroke();
    }
    c.globalAlpha = 1;
  }

  pattern(kind, x, y, w, h, color, gap = 13) {
    const { c } = this;
    c.save();
    c.fillStyle = c.strokeStyle = color;
    if (kind === 'lines') {
      c.globalAlpha = 0.5; c.lineWidth = Math.max(0.5, gap * 0.05);
      for (let j = y + gap * 0.3; j < y + h; j += gap * 0.42) { c.beginPath(); c.moveTo(x, j); c.lineTo(x + w, j); c.stroke(); }
    } else if (kind === 'stripes') {
      for (let i = x; i < x + w; i += gap) c.fillRect(i, y, gap * 0.45, h);
    } else if (kind === 'brick') {
      c.lineWidth = 0.8; c.globalAlpha = 0.7;
      let row = 0;
      for (let j = y; j < y + h; j += gap * 0.55, row++) {
        c.beginPath(); c.moveTo(x, j); c.lineTo(x + w, j); c.stroke();
        for (let i = x + (row % 2) * gap * 0.6; i < x + w; i += gap * 1.2) { c.beginPath(); c.moveTo(i, j); c.lineTo(i, j + gap * 0.55); c.stroke(); }
      }
    }
    c.restore();
  }

  // A pen line whose weight changes very slightly as it goes.
  ink(shape, width = 1.7, color = INK) {
    const { c, r } = this, pts = shape.closed === false ? shape : [...shape, shape[0]];
    c.strokeStyle = color;
    let phase = r() * 10, i = 0;
    while (i < pts.length - 1) {
      const n = 3 + ((r() * 4) | 0), end = Math.min(pts.length - 1, i + n);
      phase += 0.7;
      c.lineWidth = fine(width) * (0.92 + 0.14 * Math.sin(phase) * Math.sin(phase * 0.37 + 1));
      c.beginPath();
      c.moveTo(pts[i][0], pts[i][1]);
      for (let k = i + 1; k <= end; k++) c.lineTo(pts[k][0], pts[k][1]);
      c.stroke();
      i = end;
    }
    return this;
  }

  line(pts, width = 1.4, color = INK) { return this.ink(smooth(pts, false), width, color); }

  // Flat colour with no shading, for small details.
  flat(shape, color, ink = 0) {
    this.c.fillStyle = age(color);
    this.c.fill(this.path(shape));
    if (ink) this.ink(shape, ink);
    return this;
  }

  text(str, x, y, { size = 24, font = SERIF, color = INK, align = 'center', rot = 0, weight = '', italic = false, max, track } = {}) {
    const { c } = this;
    if (font === CAPS) { str = str.toUpperCase(); font = SERIF; size *= 0.8; track ??= 0.07; }
    c.save();
    c.translate(x, y); c.rotate(rot);
    const set = (s) => { c.letterSpacing = `${(track || 0) * s}px`; c.font = `${italic ? 'italic ' : ''}${weight} ${s}px ${font}, serif`; };
    set(size);
    if (max) { const w = c.measureText(str).width; if (w > max) set((size * max) / w); }
    c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = color;
    c.fillText(str, 0, 0);
    c.restore();
    return this;
  }
}
