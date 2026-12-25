import { smooth, poly, ellipse, rect, move, mix, CREAM, INK } from '../ink.js';

// ------------------------------------------------------------ building blocks

const inside = (p, blobs) => {
  const [x, y, r, q = 0.86] = blobs[(p.r() * blobs.length) | 0], a = p.r() * 6.3, d = Math.sqrt(p.r());
  return [x + Math.cos(a) * d * r, y + Math.sin(a) * d * r * q];
};

// Foliage the way an engraver builds it: a dark mass, then hundreds of small leaves that catch the light.
function foliage(p, blobs, color, { n = 420, size = 6.5, high = mix(color, '#f3ecd2', 0.42), low = mix(color, INK, 0.5) } = {}) {
  blobs.forEach(([x, y, r, q = 0.86]) => p.flat(smooth(Array.from({ length: 13 }, (_, i) => { const a = (i / 13) * Math.PI * 2, k = r * (0.86 + p.r() * 0.16); return [x + Math.cos(a) * k, y + Math.sin(a) * k * q]; })), low));
  const top = Math.min(...blobs.map((b) => b[1] - b[2])), left = Math.min(...blobs.map((b) => b[0] - b[2]));
  const h = Math.max(...blobs.map((b) => b[1] + b[2])) - top, w = Math.max(...blobs.map((b) => b[0] + b[2])) - left;
  for (let i = 0; i < n; i++) {
    const [x, y] = inside(p, blobs), k = 0.62 * ((y - top) / h) + 0.38 * ((x - left) / w), late = i / n; // light comes from the upper left
    const c = k + (p.r() - 0.5) * 0.5 - late * 0.12 < 0.42 ? mix(color, high, 0.4 + p.r() * 0.6) : mix(color, low, p.r() * 0.75);
    p.flat(ellipse(x, y, size * (0.7 + p.r() * 0.6), size * 0.46, p.r() * 3.2), c);
  }
}

function blossom(p, x, y, r, c, deep) {
  const a0 = p.r() * 6.3;
  for (let i = 0; i < 5; i++) { const a = a0 + (i * Math.PI * 2) / 5; p.flat(ellipse(x + Math.cos(a) * r * 0.56, y + Math.sin(a) * r * 0.56, r * 0.52, r * 0.42, a), mix(c, '#ffffff', p.r() * 0.35)); }
  p.flat(ellipse(x, y, r * 0.24), deep);
}

// A trunk that keeps dividing. Returns the tips so leaves can grow on them.
function limbs(p, x, y, a, l, w, depth, color, tips = [], until = 0) {
  const bend = (p.r() - 0.5) * 0.35, mx = x + Math.cos(a) * l * 0.5, my = y + Math.sin(a) * l * 0.5;
  const ex = mx + Math.cos(a + bend) * l * 0.5, ey = my + Math.sin(a + bend) * l * 0.5, nx = Math.cos(a + Math.PI / 2), ny = Math.sin(a + Math.PI / 2), w2 = w * 0.68;
  if (depth >= until) p.flat(poly([[x + nx * w, y + ny * w], [mx + nx * w * 0.84, my + ny * w * 0.84], [ex + nx * w2, ey + ny * w2], [ex - nx * w2, ey - ny * w2], [mx - nx * w * 0.84, my - ny * w * 0.84], [x - nx * w, y - ny * w]]), color);
  if (w > 2.4 && depth >= until) p.line([[x + nx * w * 0.4, y + ny * w * 0.4], [mx + nx * w * 0.35, my + ny * w * 0.35], [ex + nx * w2 * 0.4, ey + ny * w2 * 0.4]], 1.1, mix(color, INK, 0.6));
  tips.push([ex, ey, depth]);
  if (depth > 0) {
    const n = depth > 3 ? 3 : 2, spread = 0.5;
    for (let i = 0; i < n; i++) limbs(p, ex, ey, a + bend + (i - (n - 1) / 2) * spread * (n === 3 ? 1.1 : 1.35) + (p.r() - 0.5) * 0.3, l * (0.7 + p.r() * 0.14), w2, depth - 1, color, tips, until);
  }
  return tips;
}

// ------------------------------------------------------------ botanical details

export function flower(p, x, y, r, rot, s) {
  const petal = smooth([[0, 0.12], [0.34, -0.22], [0.5, -0.66], [0.26, -0.98], [0, -0.86, 1], [-0.26, -0.98], [-0.5, -0.66], [-0.34, -0.22]].map(([a, b, c]) => [a * r, b * r, c]));
  for (let i = 0; i < 5; i++) {
    const a = rot + (i * Math.PI * 2) / 5, m = move(petal, x, y, 1, a);
    p.wash(m, mix(s.bloom, '#ffffff', 0.12 + p.r() * 0.3), { shade: 0.16, ink: 1, light: 0.2 });
    const g = p.c.createRadialGradient(x, y, 0, x, y, r * 0.6);
    g.addColorStop(0, s.bloomDeep); g.addColorStop(1, 'rgba(255,255,255,0)');
    p.c.save(); p.c.clip(p.path(m)); p.c.globalAlpha = 0.55; p.c.fillStyle = g; p.c.fillRect(x - r, y - r, r * 2, r * 2); p.c.restore();
    for (const k of [-0.3, -0.15, 0, 0.15, 0.3]) p.line([[x + Math.sin(a + k) * r * 0.24, y - Math.cos(a + k) * r * 0.24], [x + Math.sin(a + k * 0.9) * r * 0.74, y - Math.cos(a + k * 0.9) * r * 0.74]], 0.5, s.bloomDeep);
  }
  for (let i = 0; i < 13; i++) {
    const a = rot + i * 0.5 + p.r() * 0.3, l = r * (0.24 + p.r() * 0.2), ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l;
    p.line([[x, y], [ex, ey]], 0.6, '#7b3135'); p.flat(ellipse(ex, ey, r * 0.032), '#d9b45c');
  }
}

export function leaf(p, x, y, l, rot, s, color = s.leaf) {
  const m = move(smooth([[0, 0, 1], [0.17, -0.3], [0.15, -0.68], [0, -1, 1], [-0.15, -0.68], [-0.17, -0.3]]), x, y, l, rot);
  p.wash(m, mix(color, p.r() > 0.5 ? '#d9d2a4' : '#2f4030', p.r() * 0.3), { shade: 0.34, ink: 1 });
  p.line([[x, y], [x + Math.sin(rot) * l * 0.94, y - Math.cos(rot) * l * 0.94]], 0.8, mix(color, INK, 0.6));
  for (let t = 0.24; t < 0.86; t += 0.11) for (const d of [-1, 1]) {
    const bx = x + Math.sin(rot) * l * t, by = y - Math.cos(rot) * l * t, a = rot + d * 0.75;
    p.line([[bx, by], [bx + Math.sin(a) * l * 0.13, by - Math.cos(a) * l * 0.13]], 0.5, mix(color, INK, 0.5));
  }
}

function fruit(p, x, y, r, color) {
  p.wash(ellipse(x, y, r, r * 0.97), color, { shade: 0.6, ink: 1.2, light: 0.12, hatch: 0.4 });
  p.flat(ellipse(x - r * 0.36, y - r * 0.38, r * 0.13, r * 0.08, -0.6), 'rgba(255,255,255,.7)');
}

function growth(p, x, y, r, s, season) {
  if (season === 'winter' || season === 'summer') { leaf(p, x, y, r * 1.5, p.r() * 6.3, s); for (let i = 0; i < 3; i++) fruit(p, x + (p.r() - 0.5) * r * 1.3, y + (p.r() - 0.5) * r * 1.3, r * 0.22, s.bloom); }
  else if (season === 'autumn') leaf(p, x, y, r * 1.8, p.r() * 6.3, s, [s.leaf, s.bloom, s.bloomDeep][(p.r() * 3) | 0]);
  else flower(p, x, y, r, p.r() * 6.3, s);
}

// A cut sprig: blossom in spring, berries in winter, turned leaves in autumn. Options: count, seed.
export const posy = {
  size: [240, 230],
  draw(p, { s, season, count = 5 }) {
    const stems = Array.from({ length: count }, (_, i) => { const a = -Math.PI / 2 + ((i - (count - 1) / 2) / count) * 2.1 + (p.r() - 0.5) * 0.2, l = 96 + p.r() * 62 - Math.abs(i - (count - 1) / 2) * 9; return [120 + Math.cos(a) * l * 0.82, 214 + Math.sin(a) * l, a]; });
    stems.forEach(([x, y]) => p.line([[120, 226], [120 + (x - 120) * 0.3, 226 + (y - 226) * 0.5], [x, y]], 4.2, s.bark));
    stems.forEach(([x, y, a]) => { for (const t of [0.42, 0.66]) { const lx = 120 + (x - 120) * t * 0.92, ly = 226 + (y - 226) * t; leaf(p, lx, ly, 42 + p.r() * 14, a + Math.PI / 2 + (p.r() > 0.5 ? 0.9 : -0.9), s); } });
    stems.forEach(([x, y]) => growth(p, x, y, 21 + p.r() * 6, s, season));
  },
};

export const branch = {
  size: [330, 200],
  draw(p, { s, season }) {
    p.line([[4, 172], [70, 140], [150, 118], [230, 78], [318, 44]], 6, s.bark); p.line([[150, 118], [186, 60], [232, 26]], 4, s.bark); p.line([[90, 134], [140, 170], [186, 176]], 4, s.bark);
    const at = [[52, 146, 20], [104, 112, 25], [184, 74, 24], [236, 38, 20], [234, 92, 24], [296, 58, 21], [200, 172, 17]];
    at.forEach(([x, y]) => leaf(p, x, y, 40, p.r() * 6.3, s)); at.forEach(([x, y, r]) => growth(p, x, y, r, s, season));
  },
};

// ------------------------------------------------------------ trees and shrubs

// In blossom, in leaf or bare, by season. Options: color (plain foliage in that colour), seed.
export const tree = {
  size: [360, 440],
  draw(p, { s, season, color }) {
    const bare = season === 'winter', bloom = season === 'spring' && !color;
    const tips = limbs(p, 180, 438, -Math.PI / 2, bare ? 122 : 116, bare ? 13 : 12, 5, s.bark, [], bare ? 0 : 3);
    p.flat(smooth([[158, 440, 1], [168, 404], [170, 380], [190, 380], [192, 404], [204, 440, 1]]), s.bark);
    if (bare) { // snow settled along the branches
      tips.filter((t) => t[2] < 4).forEach(([x, y]) => p.flat(ellipse(x, y - 2.4, 6 + p.r() * 5, 2.1, (p.r() - 0.5) * 0.8), '#fbfcfc'));
      return;
    }
    const blobs = tips.filter((t) => t[2] <= 3 && t[2] >= 1).map(([x, y]) => [Math.min(306, Math.max(54, x)), Math.min(262, Math.max(50, y)), 36 + p.r() * 14]);
    blobs.push([180, 130, 66], [128, 160, 50], [234, 158, 50], [180, 196, 46]); // fills the heart of the crown
    const c = bloom ? mix(s.bloom, s.bloomDeep, 0.22) : color || s.bush;
    foliage(p, blobs, c, { n: 760, size: 6.2, low: bloom ? mix(s.bloomDeep, s.bloom, 0.18) : undefined });
    if (bloom) for (let i = 0; i < 430; i++) { const [x, y] = inside(p, blobs); blossom(p, x, y, 5.4 + p.r() * 3, s.bloom, s.bloomDeep); }
    // a few limbs show through
    limbs(p, 178, 300, -Math.PI / 2 - 0.4, 58, 3.6, 2, s.bark); limbs(p, 183, 296, -Math.PI / 2 + 0.42, 54, 3.4, 2, s.bark);
  },
};

export const bush = {
  size: [320, 180],
  draw(p, { s, color }) {
    foliage(p, [[56, 132, 42], [104, 100, 52], [160, 82, 58], [214, 98, 54], [264, 130, 44], [160, 134, 60, 0.6]], color || s.bush, { n: 520, size: 6 });
    p.flat(rect(30, 158, 260, 20), mix(color || s.bush, INK, 0.5));
  },
};

export const pine = {
  size: [200, 380],
  draw(p, { s, season }) {
    const c = season === 'winter' ? '#48665f' : s.leaf, dark = mix(c, INK, 0.5), light = mix(c, '#dfe3c8', 0.3);
    p.flat(rect(94, 330, 12, 48), s.bark);
    for (let k = 0; k < 17; k++) {
      const t = k / 16, y = 350 - t * 318, w = 88 * (1 - t) ** 0.86 + 6, teeth = 7;
      const bough = (f, col, lift) => { const pts = [[100, y - 34 + lift]]; for (let i = teeth; i >= 0; i--) { const u = i / teeth; pts.push([100 + f * w * u, y + lift + u * 13 + (p.r() - 0.5) * 5], [100 + f * w * Math.max(0, u - 0.07), y + lift - 7 + u * 9]); } p.flat(poly(pts), col); };
      bough(-1, mix(c, light, 0.25 + p.r() * 0.3), 0); bough(1, mix(c, dark, 0.25 + p.r() * 0.3), 0);
      for (let i = 0; i < 9; i++) { const u = (i / 9) * 2 - 1; p.line([[100 + u * w * 0.24, y - 24], [100 + u * w * 0.92, y + Math.abs(u) * 11]], 0.8, u < 0 ? dark : mix(dark, INK, 0.5)); }
      if (season === 'winter' && k % 2 === 0) for (const f of [-1, 1]) p.flat(smooth([[100 + f * w * 0.94, y + 11, 1], [100 + f * w * 0.5, y - 5], [100 + f * 6, y - 24, 1], [100 + f * w * 0.34, y - 6], [100 + f * w * 0.62, y + 6]]), f < 0 ? '#fbfcfc' : '#dfe7ea');
    }
    p.flat(poly([[100, 4], [106, 40], [94, 40]]), c);
  },
};

export const cactus = {
  size: [130, 220],
  draw(p) {
    const c = '#66794f', arm = (pts) => p.wash(smooth(pts), c, { shade: 0.5, ink: 1.4 });
    arm([[56, 218, 1], [54, 100], [56, 26], [66, 12], [76, 26], [78, 100], [76, 218, 1]]);
    arm([[56, 136], [30, 130], [22, 96], [24, 66], [30, 60], [37, 68], [38, 104], [56, 116]]); arm([[77, 112], [98, 106], [106, 76], [104, 48], [98, 42], [92, 50], [91, 82], [77, 92]]);
    [60, 64, 68, 72].forEach((x) => p.line([[x, 26], [x, 214]], 0.8, '#33402a')); [27, 32].forEach((x) => p.line([[x, 70], [x, 108]], 0.8, '#33402a')); [96, 101].forEach((x) => p.line([[x, 52], [x, 88]], 0.8, '#33402a'));
  },
};

// ------------------------------------------------------------ land and sky

// Fine lines that follow the crest of a ridge down its slope.
function contours(p, crest, shape, color, n = 22, gap = 5) {
  p.c.save(); p.c.clip(p.path(shape)); p.c.globalAlpha = 0.55;
  for (let i = 1; i <= n; i++) p.line(crest.map(([x, y], k) => [x + Math.sin(k + i * 0.3) * 5, y + i * gap * (1 + i * 0.035)]), 0.9, color);
  p.c.restore();
}

// Wide enough to be a backdrop. Fold it down the middle. Options: colors [far, middle, near]
export const hills = {
  size: [1000, 330],
  draw(p, { s, season, colors }) {
    const c = colors || [mix(s.bush, s.backdrop, 0.55), mix(s.bush, s.backdrop, 0.24), mix(s.bush, s.leaf, 0.6)];
    const ridge = (pts, col, lines) => { const crest = pts.map(([x, y]) => [x, y]), sh = smooth([[4, 326, 1], [pts[0][0], pts[0][1], 1], ...pts.slice(1, -1), [pts.at(-1)[0], pts.at(-1)[1], 1], [996, 326, 1]]); p.wash(sh, col, { shade: 0.3, ink: 1.4 }); contours(p, crest, sh, mix(col, INK, 0.5), lines); return crest; };
    ridge([[4, 214], [130, 126], [290, 142], [430, 66], [560, 90], [700, 34], [860, 104], [996, 190]], c[0], 26);
    const mid = ridge([[4, 262], [180, 176], [360, 214], [500, 166], [660, 204], [820, 146], [996, 232]], c[1], 20);
    // distant woods along the middle ridge
    for (let i = 0; i < 26; i++) { const k = (p.r() * (mid.length - 1)) | 0, t = p.r(), x = mid[k][0] + (mid[k + 1][0] - mid[k][0]) * t, y = mid[k][1] + (mid[k + 1][1] - mid[k][1]) * t + 10 + p.r() * 30; foliage(p, [[x, y, 9 + p.r() * 6, 1.1]], season === 'spring' && i % 4 === 0 ? mix(s.bloom, s.bloomDeep, 0.3) : mix(s.leaf, INK, 0.1), { n: 16, size: 3 }); }
    ridge([[4, 300], [150, 256], [330, 272], [500, 236], [690, 272], [850, 228], [996, 276]], c[2], 14);
  },
};

export const mesas = {
  size: [1000, 380],
  draw(p) {
    const rock = (pts, c) => {
      const sh = poly(pts); p.wash(sh, c, { shade: 0.5, hatch: 0.5, ink: 1.6 });
      const [x, y, w, h] = p.bounds(sh); p.c.save(); p.c.clip(p.path(sh));
      p.c.globalAlpha = 0.6; for (let i = 0; i < 15; i++) { const yy = y + h * (0.05 + i * 0.066) + p.r() * 3; p.line([[x, yy + 3], [x + w * 0.3, yy - 2], [x + w * 0.65, yy + 3], [x + w, yy - 2]], i % 4 ? 0.7 : 1.7, '#6d3322'); }
      for (let i = 0; i < w / 7; i++) { const xx = x + i * 7 + p.r() * 5, y0 = y + h * p.r() * 0.3; p.line([[xx, y0], [xx + 2, y0 + h * (0.12 + p.r() * 0.3)]], 0.8, '#5e2d20'); }
      p.c.restore();
    };
    rock([[600, 320], [636, 176], [650, 168], [655, 74], [668, 66], [752, 62], [762, 72], [768, 160], [796, 176], [846, 320]], '#c98463');
    rock([[64, 330], [104, 204], [122, 196], [127, 82], [140, 74], [250, 70], [262, 82], [270, 190], [296, 204], [356, 330]], '#bd7453');
    rock([[826, 336], [852, 236], [870, 228], [876, 160], [932, 156], [940, 228], [962, 240], [988, 336]], '#b06748');
    rock([[404, 320], [426, 246], [440, 240], [444, 180], [506, 176], [514, 240], [530, 248], [556, 320]], '#cf9270');
    const dune = [[4, 306], [160, 272], [340, 304], [520, 276], [700, 302], [880, 268], [996, 296]], sh = smooth([[4, 376, 1], [4, 306, 1], ...dune.slice(1, -1), [996, 296, 1], [996, 376, 1]]);
    p.wash(sh, '#cfa36d', { shade: 0.34, ink: 1.4 }); contours(p, dune, sh, '#7a5532', 15);
  },
};

export const cloud = {
  size: [360, 90],
  draw(p, { color = '#f4f0e6' }) {
    const sh = smooth([[10, 74], [40, 60], [86, 56], [112, 36], [158, 26], [196, 38], [232, 34], [262, 52], [318, 58], [350, 74], [250, 82], [120, 82]]);
    p.wash(sh, color, { shade: 0.2, ink: 1 }); p.c.save(); p.c.clip(p.path(sh)); for (let y = 42; y < 84; y += 4.5) p.line([[10 + (84 - y) * 2 + p.r() * 40, y], [180, y + 1.5], [350 - (84 - y) - p.r() * 60, y]], 0.8, '#8b8f94'); p.c.restore();
  },
};

export const sun = {
  size: [240, 240],
  draw(p, { color = '#d9a65a' }) {
    p.wash(ellipse(120, 120, 112), mix(color, '#8a4f2a', 0.34), { shade: 0.2, ink: 1 });
    for (let i = 0; i < 120; i++) { const a = (i * Math.PI) / 60, r = i % 5 ? 98 : 107; p.line([[120 + Math.cos(a) * 74, 120 + Math.sin(a) * 74], [120 + Math.cos(a) * r, 120 + Math.sin(a) * r]], i % 5 ? 1.1 : 2.4, '#f0d9a4'); }
    p.line(ellipse(120, 120, 70), 1.6, '#f0d9a4');
    p.wash(ellipse(120, 120, 66), color, { shade: 0.3, ink: 1.4, hatch: 0.4 });
  },
};

export const moon = {
  size: [200, 200],
  draw(p) {
    p.wash(ellipse(100, 100, 92), '#e6dfc6', { shade: 0.3, ink: 1.2 });
    [[70, 74, 22], [122, 62, 12], [118, 118, 26], [66, 128, 11], [142, 92, 9], [92, 152, 13]].forEach(([x, y, r]) => { p.c.globalAlpha = 0.5; p.flat(ellipse(x, y, r, r * 0.92), '#b9b198'); p.c.globalAlpha = 1; for (let i = 0; i < 5; i++) p.line(ellipse(x, y, r * (1 - i * 0.12), r * 0.92 * (1 - i * 0.12), 0, 0.2, 2.2), 0.6, '#77705c'); });
  },
};

export const star = {
  size: [90, 90],
  draw(p, { color = '#d9c07c' }) {
    p.wash(poly(Array.from({ length: 16 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 8, r = i % 2 ? 9 : i % 4 ? 22 : 42; return [45 + Math.cos(a) * r, 45 + Math.sin(a) * r]; })), color, { shade: 0.3, ink: 1 });
  },
};
