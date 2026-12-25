import { smooth, poly, ellipse, rect, mix, CREAM, INK, SERIF, CAPS, SANS } from '../ink.js';

const lines = (t) => (Array.isArray(t) ? t : String(t).split('\n'));
const PAPER = '#f1ead8', STEEL = '#8d8f8c', BRASS = '#b4924f';

// ------------------------------------------------------------ words

// An engraved plate on two thin posts. text: [heading, second line, third line]
export const sign = {
  size: [400, 230],
  draw(p, { text = ['Title'], color = PAPER, s }) {
    [70, 322].forEach((x) => p.wash(rect(x, 120, 8, 108), STEEL, { ink: 1.2, shade: 0.5 }));
    p.wash(rect(8, 8, 384, 142), s ? s.border : '#2f4a45', { ink: 1.4, shade: 0.2 });
    p.wash(rect(17, 17, 366, 124), color, { ink: 1.2, shade: 0.1, light: 0.1 });
    const t = lines(text);
    if (t.length === 1) p.text(t[0], 200, 80, { size: 44, max: 320 });
    else {
      p.text(t[0], 200, t.length > 2 ? 48 : 58, { size: 36, max: 326 });
      t.slice(1).forEach((l, i) => p.text(l, 200, (t.length > 2 ? 86 : 100) + i * 30, { size: 23, font: SANS, weight: '500', max: 326, color: '#4d463e' }));
    }
  },
};

// Pennant on a pole. text: one or two short lines
export const flag = {
  size: [250, 260],
  draw(p, { text = '', color = '#7c3a33' }) {
    p.wash(rect(12, 6, 5, 250), STEEL, { ink: 1.1 }); p.wash(ellipse(14.5, 8, 5), BRASS, { ink: 1 });
    p.wash(poly([[18, 20], [242, 20], [218, 61], [242, 102], [18, 102]]), color, { ink: 1.4, hatch: 0.25, shade: 0.36 });
    p.ink(poly([[24, 27], [228, 27], [208, 61], [228, 95], [24, 95]]), 0.9, '#e9dfc8');
    const t = lines(text), col = '#f7f0e0';
    if (t.length === 1) p.text(t[0], 114, 62, { size: 31, color: col, max: 168 });
    else { p.text(t[0], 114, 50, { size: 30, color: col, max: 168 }); p.text(t[1], 114, 80, { size: 20, font: SANS, weight: '500', color: col, max: 168 }); }
  },
};

// Postage stamp for company news. text: [big, small]
export const stamp = {
  size: [190, 220],
  draw(p, { text = ['', ''], color = '#5b7378' }) {
    const pts = [], step = 11.6, r = 3.4;
    const edge = (x0, y0, x1, y1) => { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / step), a = Math.atan2(y1 - y0, x1 - x0); for (let i = 0; i < n; i++) { const cx = x0 + ((x1 - x0) * (i + 0.5)) / n, cy = y0 + ((y1 - y0) * (i + 0.5)) / n; for (let k = 0; k <= 6; k++) { const b = a + Math.PI - (k / 6) * Math.PI; pts.push([cx + Math.cos(b) * r, cy + Math.sin(b) * r]); } } };
    edge(8, 8, 182, 8); edge(182, 8, 182, 212); edge(182, 212, 8, 212); edge(8, 212, 8, 8);
    pts.closed = true;
    p.wash(pts, PAPER, { ink: 1, shade: 0.08 }); p.wash(rect(21, 21, 148, 178), color, { ink: 1.1, shade: 0.34, hatch: 0.5 }); p.ink(rect(28, 28, 134, 164), 0.9, '#e9e2cf');
    p.text(text[0], 95, 88, { size: 46, color: '#f7f0e0', max: 118 }); p.line([[70, 116], [120, 116]], 1, '#e9e2cf');
    lines(text[1] || '').forEach((l, i) => p.text(l, 95, 140 + i * 24, { size: 19, font: SANS, weight: '500', color: '#f7f0e0', max: 122 }));
  },
};

export const tag = {
  size: [260, 84],
  draw(p, { text = '', color = PAPER, ink = INK }) { p.wash(rect(6, 6, 248, 72), color, { ink: 1.2, shade: 0.12 }); p.ink(rect(13, 13, 234, 58), 0.8, '#8a7d68'); p.text(text, 130, 43, { size: 30, max: 212, color: ink }); },
};

export const ribbon = {
  size: [520, 86],
  draw(p, { text = '', color = '#6d2f38' }) { p.wash(poly([[6, 6], [514, 6], [496, 43], [514, 80], [6, 80], [24, 43]]), color, { ink: 1.4, hatch: 0.2, shade: 0.3 }); p.line([[34, 14], [486, 14]], 0.9, '#e2cfc0'); p.line([[34, 72], [486, 72]], 0.9, '#e2cfc0'); p.text(text, 260, 44, { size: 36, color: '#f7efe0', max: 420 }); },
};

// ------------------------------------------------------------ study

export const gradCap = {
  size: [190, 130],
  draw(p, { color = '#23262e' }) {
    p.wash(smooth([[50, 56, 1], [52, 92], [95, 104], [138, 92], [140, 56, 1]]), mix(color, INK, 0.3), { ink: 1.4, hatch: 0.5 });
    p.wash(poly([[6, 44], [95, 14], [184, 44], [95, 76]]), mix(color, '#77809a', 0.2), { ink: 1.5, hatch: 0.5 }); p.line([[6, 46.5], [95, 79], [184, 46.5]], 1.4, color);
    p.line([[95, 44], [146, 56], [152, 90]], 2, BRASS); p.wash(poly([[148, 88], [157, 88], [160, 122], [145, 122]]), BRASS, { ink: 1, pattern: 'stripes', gap: 3, tone: '#7d6330' }); p.wash(ellipse(95, 44, 4), BRASS, { ink: 0.9 });
  },
};

export const journal = {
  size: [320, 210],
  draw(p, { text = ['Membranome', '6,041 proteins'] }) {
    p.wash(poly([[8, 32], [160, 28], [312, 32], [312, 194], [160, 202], [8, 194]]), '#55303a', { ink: 1.5 });
    const pg = (f) => { const X = (v) => (f ? 320 - v : v); p.wash(smooth([[X(16), 26, 1], [X(80), 14], [X(160), 26, 1], [X(160), 192, 1], [X(80), 178], [X(16), 186, 1]]), PAPER, { ink: 1.2, shade: 0.24 }); };
    pg(0); pg(1);
    p.text(text[0], 88, 46, { size: 18, max: 122 }); p.text(text[1], 88, 66, { size: 12.5, font: SANS, max: 122 });
    for (let i = 0; i < 12; i++) p.line([[32, 84 + i * 7.6], [88, 82.4 + i * 7.6], [146 - (i % 4) * 9, 84 + i * 7.6]], 0.8, '#8f8474');
    // a protein crossing a membrane
    [76, 124].forEach((y) => { for (let i = 0; i < 16; i++) { const x = 180 + i * 7.6, d = y < 100 ? 1 : -1; p.flat(ellipse(x, y, 2.9), '#5b7f80'); p.line([[x - 1, y + d * 3], [x - 1.4, y + d * 20]], 0.7, '#5b7f80'); p.line([[x + 1, y + d * 3], [x + 1.4, y + d * 20]], 0.7, '#5b7f80'); } });
    for (let i = 0; i < 46; i++) { const t = i / 45, y = 44 + t * 114, x = 240 + Math.sin(t * 30) * 15; if (i) p.line([[240 + Math.sin(((i - 1) / 45) * 30) * 15, 44 + ((i - 1) / 45) * 114], [x, y]], Math.cos(t * 30) > 0 ? 6.5 : 4, Math.cos(t * 30) > 0 ? '#9c3f42' : '#b9797a'); }
  },
};

// ------------------------------------------------------------ screens

// A display. The middle is cut out, so a picture or a clip can sit behind the glass: glass(piece, { map: image('...') })
export const screen = {
  size: [440, 330],
  hole: [16, 16, 408, 230],
  draw(p) {
    p.wash(poly([[190, 262], [250, 262], [256, 312], [184, 312]]), STEEL, { ink: 1.2, shade: 0.5 }); p.wash(rect(140, 310, 160, 10, 3), STEEL, { ink: 1.2, shade: 0.4 });
    p.wash(rect(6, 6, 428, 258, 7), '#2b2b2e', { ink: 1.4, shade: 0.3 }); p.c.clearRect(16, 16, 408, 230); p.ink(rect(16, 16, 408, 230), 1);
  },
};

export const tablet = {
  size: [460, 300],
  hole: [28, 28, 404, 236],
  draw(p) { p.wash(rect(6, 6, 448, 280, 20), '#2f3032', { ink: 1.6, shade: 0.34 }); p.c.clearRect(28, 28, 404, 236); p.ink(rect(28, 28, 404, 236), 1.1); p.wash(ellipse(443, 146, 4), STEEL, { ink: 0.8 }); },
};

export const pin = {
  size: [220, 130],
  draw(p, { text = '', color = '#2d6670' }) { p.wash(poly([[8, 8], [212, 8], [212, 74], [122, 74], [110, 92], [98, 74], [8, 74]]), color, { ink: 1.2, shade: 0.24 }); p.ink(rect(14, 14, 192, 54), 0.8, '#cfe0dd'); p.text(text, 110, 42, { size: 28, font: SANS, weight: '500', color: '#f5f4ea', max: 170 }); p.wash(ellipse(110, 112, 6), color, { ink: 1 }); },
};

export const chevron = {
  size: [140, 120],
  draw(p, { color = '#2d6670' }) { [62, 34, 6].forEach((y) => p.wash(poly([[70, y], [132, y + 34], [132, y + 48], [70, y + 14], [8, y + 48], [8, y + 34]]), color, { ink: 1, shade: 0.2 })); },
};

// ------------------------------------------------------------ simulation: five framed plates that belong together

function plate(p, label, face, draw) {
  p.wash(rect(146, 200, 8, 88), STEEL, { ink: 1.1, shade: 0.5 });
  p.wash(rect(10, 8, 280, 214), '#2c3031', { ink: 1.4, shade: 0.24 }); p.wash(rect(19, 17, 262, 196), face, { ink: 1, shade: 0.12 });
  p.c.save(); p.c.beginPath(); p.c.rect(20, 18, 260, 194); p.c.clip(); draw(); p.c.restore();
  p.wash(rect(48, 236, 204, 42), PAPER, { ink: 1.2, shade: 0.1 }); p.text(label, 150, 258, { size: 24, max: 184 });
}
const profile = (p, x, y, k, color, w = 1.2) => { const q = (a) => a.map(([u, v, s]) => [x + u * k, y + v * k, s]); p.ink(smooth(q([[9, 90, 1], [7, 70], [10, 60], [22, 53], [64, 48], [108, 45, 1], [148, 17], [180, 12], [212, 15], [262, 43, 1], [292, 45], [308, 49, 1], [316, 62], [314, 90, 1]])), w, color); [66, 254].forEach((u) => p.ink(ellipse(x + u * k, y + 86 * k, 22 * k), w, color)); p.line(q([[119, 44], [151, 22], [210, 21], [246, 43]]), w * 0.8, color); };

// The game engine: a viewport with a perspective grid
export const diorama = {
  size: [300, 290],
  draw(p, { label = 'Unreal plugin' }) {
    plate(p, label, '#c3cdc9', () => {
      p.wash(poly([[20, 124], [70, 84], [104, 104], [152, 64], [206, 108], [240, 90], [280, 116], [280, 130], [20, 130]]), '#7e8f90', { ink: 1, hatch: 0.6 });
      p.wash(rect(18, 124, 264, 92), '#6c7168', { ink: 1 });
      for (let i = -14; i <= 14; i++) p.line([[150 + i * 7, 124], [150 + i * 46, 214]], 0.7, '#cfd3c2'); for (let i = 0; i < 9; i++) p.line([[18, 124 + i * i * 1.4 + 2], [282, 124 + i * i * 1.4 + 2]], 0.7, '#cfd3c2');
      p.c.save(); p.c.translate(82, 132); p.c.scale(0.44, 0.44); p.wash(smooth([[9, 90, 1], [7, 70], [10, 60], [22, 53], [64, 48], [108, 45, 1], [148, 17], [180, 12], [212, 15], [262, 43, 1], [292, 45], [308, 49, 1], [316, 62], [314, 90, 1]]), '#a32a24', { raw: true, ink: 3 }); p.wash(poly([[119, 44], [151, 22], [210, 21], [246, 43]]), '#a9bdbd', { ink: 2.5 }); [66, 254].forEach((x) => p.wash(ellipse(x, 88, 23), '#2f2c2b', { ink: 3 })); p.c.restore();
    });
  },
};

// Road networks: an interchange seen from above
export const roads = {
  size: [300, 290],
  draw(p, { label = 'OpenDRIVE' }) {
    plate(p, label, '#a9ae8b', () => {
      for (let i = 0; i < 9; i++) p.line([[20, 40 + i * 24], [120, 20 + i * 26], [280, 44 + i * 23]], 0.8, '#7b825e');
      const road = (pts, w) => { p.ink(smooth(pts, false), w + 5, '#e3ddc8'); p.ink(smooth(pts, false), w, '#4b4a4a'); p.c.save(); p.c.setLineDash([7, 6]); p.c.lineWidth = 1.1; p.c.strokeStyle = '#f0ead8'; p.c.stroke(p.path(smooth(pts, false))); p.c.restore(); };
      const loop = (cx, cy, a) => road(ellipse(cx, cy, 27, 27, 0, a, a + Math.PI * 1.5), 8);
      [[[60, 116], [104, 104], [138, 70], [150, 26]], [[240, 116], [196, 104], [162, 70], [150, 26]], [[60, 116], [104, 128], [138, 162], [150, 206]], [[240, 116], [196, 128], [162, 162], [150, 206]]].forEach((r) => road(r.map(([x, y]) => [150 + (x - 150) * 1.25, 116 + (y - 116) * 1.25]), 7));
      loop(177, 89, Math.PI); loop(123, 89, Math.PI / 2); loop(123, 143, 0); loop(177, 143, Math.PI * 1.5);
      road([[14, 116], [286, 116]], 17); road([[150, 10], [150, 220]], 17);
    });
  },
};

// Co-simulation: a processor and its traces
export const chip = {
  size: [300, 290],
  draw(p, { label = 'DRIVE Sim' }) {
    plate(p, label, '#33483f', () => {
      for (let i = 0; i < 9; i++) for (const [ux, uy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const o = (i - 4) * 9, far = (i - 4) * 21, a = [150 + ux * 44 + uy * o, 115 + uy * 44 + ux * o], b = [150 + ux * 62 + uy * o, 115 + uy * 60 + ux * o], c = [150 + ux * 82 + uy * far, 115 + uy * 74 + ux * far * 0.9], d = [150 + ux * 128 + uy * far, 115 + uy * 96 + ux * far * 0.9];
        p.ink(poly([a, b, c, d], false), 1.6, '#c3a35c'); if (i % 2) p.flat(ellipse(c[0], c[1], 2.8), '#e2cc8d');
      }
      p.wash(rect(106, 71, 88, 88, 3), '#1f2324', { ink: 1.4 }); p.wash(rect(122, 87, 56, 56), '#8d9190', { ink: 1, hatch: 0.5 }); p.ink(rect(128, 93, 44, 44), 0.8);
    });
  },
};

// A browser window. scene: 'params' | 'road'
export const browser = {
  size: [300, 290],
  draw(p, { label = 'CarSim Browser', scene = 'params', bar = '#3c4d52' }) {
    const body = () => {
      p.wash(rect(18, 16, 264, 24), bar, { ink: 1, shade: 0.1 }); [31, 43, 55].forEach((x) => p.flat(ellipse(x, 28, 3), '#d8d3c4')); p.wash(rect(74, 21, 196, 14, 2), PAPER, { ink: 0.8 });
      if (scene === 'params') {
        [[62, 0.7], [80, 0.35], [98, 0.55], [116, 0.85]].forEach(([y, v], i) => { p.line([[32, y], [96 - i * 7, y]], 1.6, '#8a8172'); p.line([[124, y], [266, y]], 1.6, '#c6bda8'); p.line([[124, y], [124 + 142 * v, y]], 3, '#4f7177'); p.wash(ellipse(124 + 142 * v, y, 4.4), PAPER, { ink: 1.2 }); });
        p.wash(rect(32, 134, 236, 66), '#fbf7ec', { ink: 0.9 }); for (let i = 1; i < 6; i++) p.line([[32, 134 + i * 11], [268, 134 + i * 11]], 0.6, '#cfc6b2'); for (let i = 1; i < 12; i++) p.line([[32 + i * 19.6, 134], [32 + i * 19.6, 200]], 0.6, '#cfc6b2');
        p.line([[34, 190], [70, 186], [98, 160], [130, 150], [168, 176], [206, 164], [266, 168]], 2.4, '#a32a24'); p.line([[34, 194], [80, 192], [116, 176], [160, 164], [210, 178], [266, 180]], 2, '#4f7177');
      } else {
        p.wash(rect(19, 40, 262, 174), '#bccaca', { ink: 0.8 }); p.wash(smooth([[18, 150, 1], [18, 112], [84, 88], [150, 112], [214, 82], [282, 108], [282, 150, 1]]), '#8c9874', { ink: 1, pattern: 'lines', gap: 12 });
        p.wash(rect(18, 148, 264, 68), '#5b5a5a', { ink: 1 }); for (let i = 0; i < 6; i++) p.flat(rect(30 + i * 44, 180, 24, 3), CREAM);
      }
    };
    if (label) plate(p, label, PAPER, body);
    else { p.wash(rect(146, 200, 8, 88), STEEL, { ink: 1.1, shade: 0.5 }); p.wash(rect(10, 8, 280, 214), '#2c3031', { ink: 1.4 }); p.wash(rect(19, 17, 262, 196), PAPER, { ink: 1 }); p.c.save(); p.c.beginPath(); p.c.rect(19, 17, 262, 196); p.c.clip(); body(); p.c.restore(); }
  },
};

// The viewer: a vehicle in wireframe, its tyre forces, and a plot
export const viewport = {
  size: [300, 290],
  draw(p, { label = 'VS Visualizer' }) {
    plate(p, label, '#26333d', () => {
      for (let i = 0; i < 14; i++) p.line([[20 + i * 20, 18], [20 + i * 20, 212]], 0.5, '#4a5c68'); for (let i = 0; i < 10; i++) p.line([[20, 22 + i * 20], [280, 22 + i * 20]], 0.5, '#4a5c68');
      profile(p, 52, 44, 0.6, '#d9e2df', 2); p.line([[26, 109], [274, 109]], 1.4, '#8fa3ab');
      const arrow = (x, y, h) => { p.line([[x, y], [x, y - h]], 2.4, '#d98a4a'); p.flat(poly([[x, y - h - 9], [x - 5, y - h], [x + 5, y - h]]), '#d98a4a'); }; arrow(92, 109, 46); arrow(204, 109, 58);
      p.ink(rect(32, 132, 236, 66), 0.9, '#8fa3ab'); p.line([[34, 186], [72, 180], [104, 150], [138, 142], [176, 168], [214, 156], [266, 160]], 2.4, '#d98a4a'); p.line([[34, 190], [90, 186], [130, 168], [176, 152], [220, 172], [266, 172]], 2, '#a9c4c6');
    });
  },
};

export const cone = {
  size: [80, 104],
  draw(p) { p.wash(poly([[35, 6], [45, 6], [62, 90], [18, 90]]), '#c0602e', { ink: 1.3, hatch: 0.5, shade: 0.4 }); p.wash(poly([[30.4, 32], [49.6, 32], [54, 54], [26, 54]]), PAPER, { ink: 1 }); p.wash(rect(6, 89, 68, 8), '#2f2c2b', { ink: 1.1 }); },
};

// The turning wheel (a "volvelle"). slices: labels
export const dial = {
  size: [360, 360],
  draw(p, { slices = ['1', '2', '3', '4', '5'], colors = ['#6d4a3a', '#56654c', '#46616a', '#8a6d3a', '#565069'] }) {
    const n = slices.length;
    p.wash(ellipse(180, 180, 174), PAPER, { ink: 1.5, shade: 0.1 });
    for (let i = 0; i < 100; i++) { const a = (i * Math.PI) / 50, r = i % 5 ? 166 : 162; p.line([[180 + Math.cos(a) * r, 180 + Math.sin(a) * r], [180 + Math.cos(a) * 171, 180 + Math.sin(a) * 171]], i % 5 ? 0.9 : 1.5); }
    slices.forEach((t, i) => {
      const a0 = -Math.PI / 2 + ((i - 0.5) * Math.PI * 2) / n, a1 = a0 + (Math.PI * 2) / n, mid = (a0 + a1) / 2, arc = ellipse(180, 180, 156, 156, 0, a0, a1); arc.push([180, 180]); arc.closed = true;
      p.wash(arc, colors[i % colors.length], { ink: 1.4, shade: 0.2, line: CREAM });
      p.c.save(); p.c.translate(180, 180); p.c.rotate(mid + Math.PI / 2); lines(t).forEach((l, k, all) => p.text(l, 0, -116 + (k - (all.length - 1) / 2) * 27, { size: 24, font: SANS, weight: '500', color: '#f5efdf', max: 128 })); p.c.restore();
    });
    p.wash(ellipse(180, 180, 40), PAPER, { ink: 1.4 }); p.ink(ellipse(180, 180, 32), 0.9); p.wash(ellipse(180, 180, 8), BRASS, { ink: 1.2 });
  },
};
export const pointer = { size: [60, 90], draw(p) { p.wash(poly([[30, 84], [14, 30], [14, 8], [46, 8], [46, 30]]), '#a32a24', { ink: 1.3 }); } };

// ------------------------------------------------------------ books and paper

// Open book standing up. Fold it down the middle.
export const openBook = {
  size: [620, 400],
  draw(p, { cover = '#26343e', left = [], right = [] }) {
    p.wash(poly([[8, 40], [310, 26], [612, 40], [612, 392], [310, 396], [8, 392]]), cover, { ink: 1.6, hatch: 0.2 });
    for (let i = 4; i >= 0; i--) for (const f of [0, 1]) { const X = (v) => (f ? 620 - v : v); p.wash(smooth([[X(26 - i * 3), 30 + i * 2, 1], [X(160), 9 + i * 3], [X(310), 30, 1], [X(310), 384, 1], [X(160), 365 + i * 3], [X(26 - i * 3), 378 + i * 2, 1]]), i ? '#ddd2ba' : PAPER, { ink: 0.9, shade: 0.24 }); }
    const col = (list, x) => list.forEach((l, i) => p.text(l, x, 138 + i * 48, { size: i > 1 ? 23 : 40, font: i > 1 ? SANS : SERIF, max: 186, color: i > 1 ? '#5b5247' : INK })); col(left, 142); col(right, 478);
    [[52, 232], [388, 568]].forEach(([a, b]) => { p.line([[a, 100], [b, 100]], 1); p.line([[a, 280], [b, 280]], 1); });
  },
};

export const smallBook = {
  size: [230, 270],
  draw(p, { title = 'CarSim', sub = '', color = '#6d2f38' }) {
    p.wash(rect(20, 14, 204, 250, 2), '#ddd2ba', { ink: 1.2, pattern: 'stripes', gap: 3, tone: '#b9aa8a' });
    p.wash(rect(8, 6, 206, 250, 3), color, { ink: 1.5, hatch: 0.2, shade: 0.4 }); p.wash(rect(8, 6, 20, 250, 2), mix(color, INK, 0.4), { ink: 1 }); p.ink(rect(40, 18, 162, 226), 1.3, '#cfb274');
    p.text(title, 121, 78, { size: 38, color: '#e8d3a0', max: 134 }); if (sub) p.text(sub, 121, 214, { size: 18, font: SANS, color: '#e8d3a0', max: 134 }); profile(p, 54, 122, 0.42, '#e8d3a0', 1.8);
  },
};

export const filmstrip = {
  size: [900, 110],
  draw(p) {
    p.wash(rect(6, 6, 888, 98), '#26282a', { ink: 1.3, shade: 0.2 }); for (let i = 0; i <= 80; i++) p.line([[20 + i * 10.75, 14], [20 + i * 10.75, i % 10 ? 20 : 27]], i % 10 ? 0.9 : 1.6, '#cfc6b2');
    for (let i = 0; i < 9; i++) { const x = 20 + i * 96; p.wash(rect(x, 34, 90, 60), '#b9c5c4', { ink: 0.9 }); p.wash(smooth([[x, 78, 1], [x, 66], [x + 30, 58], [x + 62, 68], [x + 90, 60], [x + 90, 78, 1]]), '#8c9874', { ink: 0.7 }); p.wash(rect(x, 76, 90, 18), '#5b5a5a', { ink: 0.7 }); p.c.save(); p.c.translate(x + 60 - i * 6, 66); p.c.scale(0.12, 0.2); p.wash(smooth([[9, 90, 1], [7, 70], [22, 53], [108, 45, 1], [148, 17], [212, 15], [262, 43, 1], [308, 49, 1], [314, 90, 1]]), '#a32a24', { raw: true, ink: 0 }); p.c.restore(); }
  },
};
export const knob = { size: [70, 150], draw(p) { p.wash(poly([[35, 144], [12, 100], [12, 10], [58, 10], [58, 100]]), BRASS, { ink: 1.5, hatch: 0.4 }); [26, 35, 44].forEach((x) => p.line([[x, 26], [x, 84]], 1.4)); } };

export const envelope = {
  size: [360, 230],
  draw(p) {
    p.wash(rect(8, 8, 344, 214, 2), '#d8c7a6', { ink: 1.5, shade: 0.24 }); p.wash(poly([[8, 222], [156, 104], [204, 104], [352, 222]]), '#cfbd9a', { ink: 1.2, shade: 0.26 });
    p.wash(poly([[8, 8], [352, 8], [204, 128], [180, 138], [156, 128]]), '#e0d1b3', { ink: 1.3, shade: 0.2, hatch: 0.2 });
  },
};
export const letter = {
  size: [320, 230],
  draw(p, { text = [] }) { p.wash(rect(8, 8, 304, 214), '#f8f3e6', { ink: 1.3, shade: 0.1 }); text.forEach((t, i) => p.text(t, 160, 46 + i * 36, { size: i ? 23 : 32, max: 268, font: i ? SANS : SERIF, weight: i ? '500' : '' })); p.line([[110, 66], [210, 66]], 0.9); },
};
export const compass = {
  size: [220, 220],
  draw(p) {
    p.wash(ellipse(110, 110, 104), BRASS, { ink: 1.5 }); p.wash(ellipse(110, 110, 90), PAPER, { ink: 1.2, shade: 0.12 }); for (let i = 0; i < 72; i++) { const a = (i * Math.PI) / 36; p.line([[110 + Math.cos(a) * (i % 6 ? 82 : 77), 110 + Math.sin(a) * (i % 6 ? 82 : 77)], [110 + Math.cos(a) * 88, 110 + Math.sin(a) * 88]], 0.9); }
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, r = i % 2 ? 42 : 72; for (const d of [1, -1]) p.wash(poly([[110 + Math.cos(a) * r, 110 + Math.sin(a) * r], [110 + Math.cos(a + d * 0.39) * 15, 110 + Math.sin(a + d * 0.39) * 15], [110, 110]]), d > 0 ? '#2f3a47' : PAPER, { ink: 0.9 }); }
  },
};
