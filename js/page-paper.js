// Paints the flat pages: laid paper, a ruled edge like an old atlas, the title, and anything "printed" on them (roads, ponds, fields).
import { Painter, smooth, poly, rect, move, mix, papers, INK, CREAM, SERIF, SANS } from './ink.js';
import { SEASONS } from './seasons.js';
import { W, D } from './size.js';

const makeCanvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

// Printed shapes use book coordinates: x runs -5 to 5, z runs -2.7 (back) to 2.7 (front).
function print(p, item, U, ox, narrow) {
  const pt = ([x, z, k]) => [(x - ox) * U, (z + D / 2) * U, k], { c } = p;
  if (item.road) {
    const line = smooth(item.road.map(pt), !!item.loop), w = (item.width || 0.7) * U, path = p.path(line);
    const go = (width, color, dash) => { c.save(); c.lineWidth = width; c.strokeStyle = color; c.lineCap = dash ? 'butt' : 'round'; if (dash) c.setLineDash(dash); c.stroke(path); c.restore(); };
    const tar = item.color || '#4f4d4c';
    go(w * 1.2, item.verge || '#d3c8ae'); go(w * 1.03, INK); go(w, tar); c.save(); c.globalAlpha = 0.25; go(w * 0.62, mix(tar, '#ffffff', 0.25)); c.restore();
    go(w * 0.88, '#d9d2c0'); go(w * 0.85, tar); if (!item.plain) go(U * 0.02, '#e9e2cf', [U * 0.16, U * 0.13]);
  } else if (item.patch) {
    p.wash(smooth(item.patch.map(pt)), item.color, { pattern: item.pattern, gap: item.gap || U * 0.09, tone: item.tone, ink: 2.2, shade: 0.16, hatch: item.hatch || 0 });
    if (item.waves) for (let i = 0; i < item.waves; i++) {
      const b = p.bounds(smooth(item.patch.map(pt))), x = b[0] + b[2] * (0.15 + p.r() * 0.62), y = b[1] + b[3] * (0.15 + p.r() * 0.7);
      p.line([[x, y], [x + U * 0.09, y - U * 0.05], [x + U * 0.18, y], [x + U * 0.27, y - U * 0.05], [x + U * 0.36, y]], 2, mix(item.color, '#ffffff', 0.6));
    }
  } else if (item.text) {
    const [x, y] = pt((narrow && item.phoneAt) || item.at);
    p.text(item.text, x, y, { size: (item.size || 0.3) * U, font: item.sans ? SANS : SERIF, color: item.color || INK, rot: item.rot || 0, italic: item.italic });
  } else if (item.dash) {
    c.save(); c.setLineDash([U * 0.09, U * 0.09]); c.lineWidth = U * 0.03; c.strokeStyle = item.color || INK; c.stroke(p.path(smooth(item.dash.map(pt), !!item.loop))); c.restore();
  }
}

export function paintPage({ side, season, prints = [], title = '', seed = 3, U = 200, narrow = false }) {
  const s = SEASONS[season], w = Math.round(W * U), h = Math.round(D * U), cv = makeCanvas(w, h), c = cv.getContext('2d'), p = new Painter(c, U / 100, seed + (side === 'left' ? 0 : 50));
  const left = side === 'left', X = (v) => (left ? v : w - v), light = mix(s.page, s.type, 0.62);
  c.fillStyle = s.page; c.fillRect(0, 0, w, h);
  // laid paper: close horizontal lines, wider chain lines
  c.globalAlpha = 0.07; c.fillStyle = s.type; for (let y = 0; y < h; y += U * 0.028) c.fillRect(0, y, w, U * 0.009); for (let x = 0; x < w; x += U * 0.42) c.fillRect(x, 0, U * 0.012, h); c.globalAlpha = 1;
  c.save(); c.beginPath(); const b = U * 0.27; c.rect(left ? b : 0, b, w - b, h - b * 2); c.clip();
  prints.forEach((i) => print(p, i, U, left ? -W : 0, narrow));
  c.restore();
  // the ruled edge, with a scale running round it
  const edge = (o, lw) => { c.lineWidth = lw; c.strokeStyle = light; c.beginPath(); c.moveTo(X(w), o); c.lineTo(X(o), o); c.lineTo(X(o), h - o); c.lineTo(X(w), h - o); c.stroke(); };
  edge(U * 0.15, U * 0.012); edge(U * 0.21, U * 0.012); edge(b, U * 0.022);
  c.fillStyle = light; const t = U * 0.15, d = U * 0.06, unit = U * 0.25;
  for (let i = 0, x = t; x < w - 1; x += unit, i++) if (i % 2) for (const y of [t, h - t - d]) c.fillRect(X(x) - (left ? 0 : unit), y, Math.min(unit, w - x), d);
  for (let i = 0, y = t; y < h - t - 1; y += unit, i++) if (i % 2) c.fillRect(left ? t : w - t - d, y, d, Math.min(unit, h - t - y));
  // an upright phone sees only the middle of the spread, so there the title sits either side of the fold
  const inset = narrow ? W * U - U * 0.3 : U * 0.62;
  if (title) p.text(title, X(inset), h - U * 0.665, { size: U * (narrow ? 0.36 : 0.42), align: left === narrow ? 'right' : 'left', color: s.type, max: U * (narrow ? 2.05 : 3.9) });
  const { mottle, grain } = papers();
  c.save(); c.globalCompositeOperation = 'multiply';
  c.globalAlpha = 0.4; p.tile(mottle, 0, 0, w, h, 2.4); p.tile(grain, 0, 0, w, h, 1);
  const g = c.createLinearGradient(X(w), 0, X(w - U * 0.9), 0);
  g.addColorStop(0, 'rgba(40,30,30,.7)'); g.addColorStop(0.1, 'rgba(60,46,42,.34)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.globalAlpha = 0.85; c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.restore();
  return cv;
}

// Dark cloth, stamped in gold.
export function paintCover({ title, subtitle, foot, U = 200 }) {
  const w = Math.round(W * U), h = Math.round(D * U), cv = makeCanvas(w, h), c = cv.getContext('2d'), p = new Painter(c, U / 100, 11), gold = '#d2b071';
  c.fillStyle = '#1f3437'; c.fillRect(0, 0, w, h);
  c.save(); c.globalAlpha = 0.2; c.lineWidth = U * 0.006; for (let i = 0; i < w; i += U * 0.016) { c.strokeStyle = (i / (U * 0.016)) % 2 > 1 ? '#0e1c1e' : '#41605f'; c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); } for (let i = 0; i < h; i += U * 0.016) { c.strokeStyle = '#4a6a69'; c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } c.restore();
  // the groove where the board bends
  const g0 = c.createLinearGradient(U * 0.42, 0, U * 0.66, 0); g0.addColorStop(0, 'rgba(0,0,0,0)'); g0.addColorStop(0.45, 'rgba(0,0,0,.5)'); g0.addColorStop(0.6, 'rgba(0,0,0,.35)'); g0.addColorStop(1, 'rgba(255,255,255,.07)'); c.fillStyle = g0; c.fillRect(U * 0.42, 0, U * 0.24, h);
  const x0 = U * 0.92, x1 = w - U * 0.36, cx = (x0 + x1) / 2, foil = (sh, lw) => { c.strokeStyle = gold; c.lineWidth = lw; c.stroke(p.path(sh)); };
  foil(rect(x0, U * 0.36, x1 - x0, h - U * 0.72), U * 0.014); foil(rect(x0 + U * 0.07, U * 0.43, x1 - x0 - U * 0.14, h - U * 0.86), U * 0.006);
  p.text(title[0], cx, U * 1.42, { size: U * 0.74, max: U * 3.1, color: gold }); p.text(title[1], cx, U * 2.16, { size: U * 0.74, max: U * 3.1, color: gold });
  foil(poly([[cx - U * 0.34, U * 2.74], [cx + U * 0.34, U * 2.74]], false), U * 0.01);
  p.text(subtitle, cx, U * 3.06, { size: U * 0.2, font: SANS, weight: '500', max: U * 3.1, color: gold });
  // the car, stamped in outline
  const k = U * 0.0062, ox = cx - 162 * k, oy = U * 3.7, q = (pts) => pts.map(([x, y, s]) => [ox + x * k, oy + y * k, s]), lw = U * 0.011;
  foil(smooth(q([[34, 90, 1], [9, 90, 1], [7, 70], [10, 60], [22, 53], [64, 48], [108, 45, 1], [148, 17], [180, 12], [212, 15], [262, 43, 1], [292, 45], [308, 49, 1], [316, 62], [314, 90, 1], [286, 90, 1]]), false), lw);
  foil(smooth(q([[98, 90, 1], [222, 90, 1]]), false), lw); [66, 254].forEach((x) => { for (const r of [24, 14, 4]) { const e = q([[x, 88]])[0], sh = Array.from({ length: 40 }, (_, i) => [e[0] + Math.cos((i * Math.PI) / 20) * r * k, e[1] + Math.sin((i * Math.PI) / 20) * r * k]); foil(sh, lw * 0.8); } });
  foil(poly(q([[119, 44], [151, 22], [176, 19], [176, 44]])), lw * 0.8); foil(poly(q([[183, 44], [183, 19], [210, 21], [246, 43]])), lw * 0.8); foil(poly(q([[22, 60], [110, 53], [250, 52], [310, 58]]), false), lw * 0.6); foil(poly(q([[-40, 113], [364, 113]]), false), lw * 0.8);
  p.text(foot, cx, h - U * 0.72, { size: U * 0.17, font: SANS, weight: '500', color: gold, max: U * 3 });
  const { mottle, grain } = papers();
  c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.7; p.tile(mottle, 0, 0, w, h, 2.2); p.tile(grain, 0, 0, w, h, 1); c.restore();
  return cv;
}
