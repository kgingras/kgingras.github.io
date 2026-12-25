import { smooth, poly, ellipse, rect, mix, CREAM, INK, SERIF, SANS } from '../ink.js';

const win = (p, x, y, w, h, c = '#5f7f8c', arch = true) => {
  const sh = arch ? smooth([[x, y + h, 1], [x, y + w * 0.5, 1], [x + w / 2, y], [x + w, y + w * 0.5, 1], [x + w, y + h, 1]]) : rect(x, y, w, h);
  p.wash(sh, c, { ink: 1.3, shade: 0.4 });
  p.line([[x + w / 2, y + 3], [x + w / 2, y + h]], 1, CREAM); p.line([[x + 1, y + h * 0.55], [x + w - 1, y + h * 0.55]], 1, CREAM);
};

export const bellTower = {
  size: [170, 520],
  draw(p) {
    const st = '#e8d3b0';
    p.wash(rect(34, 180, 102, 334), st, { shade: 0.36, hatch: 0.35, ink: 2.2, pattern: 'brick', tone: '#c9ab80', gap: 17 });
    [44, 78, 112].forEach((x) => p.wash(rect(x, 196, 14, 306), mix(st, '#b08a5e', 0.28), { ink: 1, shade: 0.3 }));
    [210, 290, 370, 440].forEach((y) => [60, 94].forEach((x) => win(p, x, y, 16, 48)));
    p.wash(rect(22, 164, 126, 20), '#f1e2c4', { ink: 1.8 });
    p.wash(rect(36, 92, 98, 74), st, { hatch: 0.3, ink: 2 });
    p.wash(ellipse(85, 129, 29), '#fdf8ea', { ink: 2.2, shade: 0.16 });
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; p.line([[85 + Math.cos(a) * 23, 129 + Math.sin(a) * 23], [85 + Math.cos(a) * 26, 129 + Math.sin(a) * 26]], 1.6); }
    p.line([[85, 129], [85, 109]], 2.4); p.line([[85, 129], [99, 136]], 2.8);
    p.wash(rect(28, 80, 114, 14), '#f1e2c4', { ink: 1.8 });
    p.wash(poly([[34, 80], [136, 80], [104, 30], [66, 30]]), '#5c8a86', { hatch: 0.5, ink: 2, pattern: 'stripes', gap: 10, tone: '#47716e' });
    p.wash(poly([[70, 30], [100, 30], [85, 6]]), '#d9a94a', { ink: 1.6 });
    p.wash(rect(12, 496, 146, 20), '#d3b78d', { ink: 2, hatch: 0.3 });
  },
};

export const hall = {
  size: [460, 270],
  draw(p, { color = '#c9705a' }) {
    p.wash(rect(20, 96, 420, 168), color, { pattern: 'brick', tone: mix(color, '#f6d8c6', 0.4), gap: 15, hatch: 0.25, ink: 2.2 });
    p.wash(poly([[10, 98], [450, 98], [416, 56], [44, 56]]), '#5e6f86', { pattern: 'stripes', gap: 11, tone: '#4d5c72', hatch: 0.4, ink: 2.2 });
    [40, 84, 128, 306, 350, 394].forEach((x) => { win(p, x, 116, 28, 48); win(p, x, 190, 28, 54, '#5f7f8c', false); });
    p.wash(poly([[158, 84], [302, 84], [230, 26]]), '#f3e6cc', { ink: 2.2, shade: 0.24 });
    p.wash(ellipse(230, 64, 11), '#5f7f8c', { ink: 1.4 });
    p.wash(rect(160, 84, 140, 18), '#f3e6cc', { ink: 1.8 });
    p.wash(rect(170, 102, 120, 150), '#93504a', { ink: 1.4, shade: 0.5 });
    win(p, 212, 168, 36, 84, '#53382f');
    [168, 202, 242, 276].forEach((x) => p.wash(rect(x, 102, 16, 148), '#f7ecd6', { ink: 1.6, shade: 0.34 }));
    p.wash(rect(150, 250, 160, 14), '#e3d0ad', { ink: 1.8 });
  },
};

// City block. Options: hue, floors, style 0-3, label
export const tower = {
  size: (o) => [130, 150 + (o.floors || 6) * 34],
  draw(p, { hue = '#7fa79f', floors = 6, style = 0, label }) {
    const H = 150 + floors * 34, top = 92;
    if (style === 1) p.wash(poly([[14, top], [116, top], [92, 52], [38, 52]]), mix(hue, INK, 0.35), { hatch: 0.5, ink: 2 });
    if (style === 2) { p.line([[65, 58], [65, 6]], 3); p.wash(smooth([[16, top, 1], [24, 62], [65, 46], [106, 62], [114, top, 1]]), mix(hue, '#d9a94a', 0.6), { ink: 2, hatch: 0.4 }); }
    if (style === 3) { p.wash(rect(34, 54, 62, 40), hue, { ink: 2, hatch: 0.3 }); p.wash(rect(50, 26, 30, 30), hue, { ink: 1.8 }); p.line([[65, 26], [65, 6]], 2.6); }
    if (style === 0) for (let i = 0; i < 5; i++) p.wash(rect(12 + i * 23, top - 16, 14, 18), hue, { ink: 1.6 });
    p.wash(rect(10, top, 110, H - top - 4), hue, { hatch: 0.3, shade: 0.34, ink: 2.2, pattern: style === 2 ? 'stripes' : undefined, gap: 22, tone: mix(hue, INK, 0.14) });
    for (let f = 0; f < floors; f++) for (let c = 0; c < 4; c++) {
      const lit = p.r() > 0.74;
      p.wash(rect(20 + c * 24, top + 14 + f * 34, 16, 20), lit ? '#e6c987' : mix(hue, '#21304a', 0.55), { ink: 1.2, shade: 0.25 });
    }
    p.wash(rect(6, H - 24, 118, 20), mix(hue, CREAM, 0.5), { ink: 1.8 });
    if (label) p.text(label, 65, H - 14, { size: 17, font: SANS, weight: '700', max: 106 });
  },
};

export const skyline = {
  size: [1000, 360],
  draw(p, { s, base = s.bush }) {
    const cs = [mix(base, s.page, 0.55), mix(s.page, '#ffffff', 0.25), mix(base, '#ffffff', 0.3)];
    let x = 12;
    while (x < 940) {
      const w = 44 + p.r() * 50, h = 120 + p.r() * 120 + 70 * Math.sin((x / 1000) * Math.PI), c = cs[(p.r() * 3) | 0], y = 356 - h;
      const kind = (p.r() * 3) | 0;
      if (kind === 1) p.wash(poly([[x + 4, y], [x + w - 4, y], [x + w / 2, y - 34]]), mix(c, INK, 0.25), { ink: 1.5, hatch: 0.4 });
      p.wash(rect(x, y, Math.min(w, 988 - x), h), c, { shade: 0.26, hatch: 0.22, ink: 1.8 });
      for (let j = y + 14; j < 330; j += 24) for (let i = x + 9; i < x + w - 14; i += 15) p.flat(rect(i, j, 7, 11), p.r() > 0.7 ? '#e6c987' : mix(c, INK, 0.3));
      x += w - 4;
    }
  },
};

// A proscenium stage. The middle is cut out so the scene shows through.
export const theatre = {
  size: [560, 420],
  draw(p) {
    const red = '#6f2226', stone = '#d9cfb8', gold = '#b4924f';
    p.wash(rect(24, 384, 512, 30), '#5e4635', { pattern: 'stripes', gap: 22, tone: '#46331f', ink: 1.4 });
    [40, 464].forEach((x) => {
      p.wash(rect(x, 104, 56, 282), stone, { ink: 1.4, hatch: 0.4, shade: 0.4 }); for (let i = 0; i < 6; i++) p.line([[x + 9 + i * 7.6, 124], [x + 9 + i * 7.6, 364]], 1.3, '#85785f');
      p.wash(rect(x - 6, 372, 68, 14), stone, { ink: 1.3 }); p.wash(rect(x - 6, 96, 68, 16), gold, { ink: 1.3, hatch: 0.4 });
    });
    const drape = (f) => {
      const X = (v) => (f ? 560 - v : v), sh = smooth([[X(94), 96, 1], [X(196), 96, 1], [X(180), 190], [X(130), 268], [X(134), 306], [X(146), 384, 1], [X(94), 384, 1]]);
      p.wash(sh, red, { shade: 0.6, hatch: 0.5, ink: 1.4 }); p.c.save(); p.c.clip(p.path(sh));
      for (let i = 0; i < 11; i++) p.line([[X(100 + i * 9), 96], [X(99 + i * 7.4), 180], [X(97 + i * 3.6), 266]], 1.4, i % 2 ? '#3d1114' : '#9c4a48'); for (let i = 0; i < 7; i++) p.line([[X(98 + i * 5), 270], [X(97 + i * 7.6), 384]], 1.3, i % 2 ? '#3d1114' : '#9c4a48');
      p.c.restore(); p.wash(rect(X(f ? 136 : 94), 262, 42, 8), gold, { ink: 1.1 });
    };
    drape(0); drape(1);
    p.wash(poly([[90, 88], [470, 88], [470, 122], [90, 122]]), red, { hatch: 0.4, ink: 1.3 }); for (let i = 0; i < 48; i++) p.line([[94 + i * 7.9, 90], [94 + i * 7.9, 121]], 1, i % 2 ? '#3d1114' : '#9c4a48'); p.line([[90, 122], [470, 122]], 2.4, gold);
    p.wash(rect(22, 66, 516, 32), stone, { ink: 1.5, hatch: 0.4 }); for (let i = 0; i < 40; i++) p.wash(rect(30 + i * 12.6, 86, 6, 8), '#c3b698', { ink: 0.7 });
    p.wash(poly([[30, 66], [530, 66], [280, 8]]), stone, { ink: 1.5, hatch: 0.5, shade: 0.34 }); p.ink(poly([[78, 58], [482, 58], [280, 16]]), 1); p.wash(ellipse(280, 43, 11), gold, { ink: 1.1 });
  },
};

export const lighthouse = {
  size: [200, 420],
  draw(p, { label = 'Axion' }) {
    p.wash(poly([[52, 392], [148, 392], [128, 130], [72, 130]]), '#ead9b8', { hatch: 0.45, shade: 0.42, ink: 2.2 });
    [[180, 214], [262, 300], [346, 384]].forEach(([a, b]) => { const w = (y) => 48 - ((392 - y) / 262) * 20; p.wash(poly([[100 - w(a), a], [100 + w(a), a], [100 + w(b), b], [100 - w(b), b]]), '#8e2f2a', { hatch: 0.4, ink: 1.5 }); });
    p.wash(rect(56, 116, 88, 16), '#d9b25f', { ink: 1.8 });
    p.wash(rect(70, 56, 60, 62), '#ffe9a0', { ink: 2, glow: '#fffbe2', shade: 0.1 });
    [85, 100, 115].forEach((x) => p.line([[x, 58], [x, 116]], 1.7));
    p.wash(smooth([[60, 58, 1], [74, 30], [100, 14], [126, 30], [140, 58, 1]]), '#8e2f2a', { ink: 2, hatch: 0.4 });
    p.line([[100, 14], [100, 3]], 3);
    p.wash(rect(20, 380, 160, 34), '#f1ead8', { ink: 2 });
    p.text(label, 100, 398, { size: 25, font: SERIF });
  },
};

export const mountains = {
  size: [1000, 360],
  draw(p, { s, tones = ['#5b6b93', '#4b5b85', '#6f8c93'] }) {
    const peak = (x, y, w, c) => {
      const b = 356;
      p.wash(poly([[x - w, b], [x - w * 0.45, y + (b - y) * 0.5], [x - w * 0.3, y + (b - y) * 0.42], [x, y], [x + w * 0.24, y + (b - y) * 0.34], [x + w * 0.42, y + (b - y) * 0.4], [x + w, b]]), c, { hatch: 0.6, shade: 0.42, ink: 2 });
      p.wash(poly([[x, y], [x + w * 0.17, y + (b - y) * 0.24], [x + w * 0.07, y + (b - y) * 0.2], [x, y + (b - y) * 0.3], [x - w * 0.09, y + (b - y) * 0.19], [x - w * 0.18, y + (b - y) * 0.26]]), '#eef0f6', { ink: 1.4, shade: 0.2 });
    };
    peak(230, 96, 220, tones[0]); peak(780, 70, 212, tones[0]); peak(500, 30, 250, tones[1]); peak(110, 180, 100, tones[1]); peak(900, 176, 92, tones[1]); peak(640, 150, 160, tones[0]);
    p.wash(smooth([[10, 356, 1], [10, 300], [170, 270], [360, 300], [540, 264], [740, 296], [990, 262], [990, 356, 1]]), tones[2], { pattern: 'lines', gap: 14, tone: mix(tones[2], INK, 0.4), hatch: 0.2, ink: 2 });
  },
};
