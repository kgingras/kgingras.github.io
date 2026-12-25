import { smooth, poly, ellipse, rect, mix, CREAM, INK } from '../ink.js';

const GLASS = '#a9bdbd', STEEL = '#c9c6bd', RUBBER = '#2f2c2b';
const glass = (p, pts) => { p.wash(poly(pts), GLASS, { ink: 1.3, shade: 0.45 }); const [x, y, w, h] = p.bounds(pts); p.c.save(); p.c.clip(p.path(poly(pts))); p.c.globalAlpha = 0.5; p.flat(poly([[x + w * 0.3, y], [x + w * 0.48, y], [x + w * 0.2, y + h], [x + w * 0.02, y + h]]), '#eef3f0'); p.c.restore(); };
const arch = (p, x, y, r) => p.flat(ellipse(x, y, r, r, 0, Math.PI, Math.PI * 2), '#1d1a1a');

export const wheel = {
  size: [70, 70],
  draw(p) {
    p.wash(ellipse(35, 35, 32), RUBBER, { ink: 1.4, shade: 0.3 }); p.ink(ellipse(35, 35, 27), 0.8, '#6d6764');
    p.wash(ellipse(35, 35, 21), STEEL, { ink: 1.4, shade: 0.4 });
    for (let i = 0; i < 10; i++) { const a = (i * Math.PI * 2) / 10; p.flat(poly([[35 + Math.cos(a - 0.12) * 7, 35 + Math.sin(a - 0.12) * 7], [35 + Math.cos(a - 0.13) * 18, 35 + Math.sin(a - 0.13) * 18], [35 + Math.cos(a + 0.13) * 18, 35 + Math.sin(a + 0.13) * 18], [35 + Math.cos(a + 0.12) * 7, 35 + Math.sin(a + 0.12) * 7]]), '#4a4644'); }
    p.wash(ellipse(35, 35, 5.5), STEEL, { ink: 1 });
  },
};

// `box` turns the side view into a folded paper box: the strip runs over the roofline.
export const redCar = {
  size: [324, 112],
  wheels: [[66, 86, 22.5], [254, 86, 22.5]],
  box: { depth: 112, raw: true, strip: [[9, 88, '#7d1d1a'], [8, 62, '#a32a24'], [20, 53, '#a32a24'], [108, 45, GLASS, 1], [148, 17, '#a32a24'], [212, 15, GLASS, 1], [262, 43, '#a32a24'], [306, 47, '#a32a24'], [315, 60, '#7d1d1a'], [314, 88]] },
  draw(p, { color = '#a32a24' }) {
    p.wash(smooth([[9, 90, 1], [7, 70], [10, 60], [22, 53], [64, 48], [108, 45, 1], [148, 17], [180, 12], [212, 15], [262, 43, 1], [292, 45], [308, 49, 1], [316, 62], [314, 90, 1]]), color, { raw: true, shade: 0.5, hatch: 0.35, ink: 1.8, light: 0.16 });
    arch(p, 66, 88, 27); arch(p, 254, 88, 27);
    glass(p, [[119, 44], [151, 22], [176, 19], [176, 44]]); glass(p, [[183, 44], [183, 19], [210, 21], [246, 43]]);
    p.line([[22, 58], [110, 51], [250, 50], [310, 56]], 1.6, '#e3cfc0'); p.line([[98, 78], [220, 78]], 1.6, '#5a1210');
    p.line([[180, 46], [180, 78], [176, 88]], 1.2, '#5a1210'); p.line([[112, 50], [106, 70], [108, 86]], 1.2, '#5a1210');
    p.line([[164, 56], [174, 56]], 2.8, STEEL); p.wash(ellipse(17, 64, 5, 6), '#efe6cf', { ink: 1.2, shade: 0.2 }); p.wash(rect(307, 60, 8, 9), '#c9512f', { ink: 1 });
    p.wash(rect(3, 78, 22, 5, 2), STEEL, { ink: 1 }); p.wash(rect(300, 78, 20, 5, 2), STEEL, { ink: 1 });
  },
};

export const suv = {
  size: [360, 156],
  wheels: [[76, 122, 29], [282, 122, 29]],
  box: { depth: 138, strip: [[11, 122, '#2b4147'], [10, 76, '#47666c'], [26, 65, '#47666c'], [104, 57, GLASS, 1], [144, 19, '#47666c'], [304, 17, GLASS, 1], [336, 60, '#47666c'], [348, 122, '#2b4147'], [348, 124]] },
  draw(p, { color = '#4b6e75' }) {
    p.wash(smooth([[11, 124, 1], [9, 90], [13, 72], [28, 64], [104, 57, 1], [144, 19], [170, 14], [296, 15], [308, 22, 1], [336, 60, 1], [349, 82], [348, 124, 1]]), color, { shade: 0.5, hatch: 0.4, ink: 1.9 });
    arch(p, 76, 124, 35); arch(p, 282, 124, 35);
    glass(p, [[116, 57], [148, 25], [190, 21], [190, 57]]); glass(p, [[197, 57], [197, 21], [252, 21], [258, 57]]); glass(p, [[266, 57], [260, 21], [298, 22], [320, 58]]);
    p.line([[22, 76], [112, 68], [330, 68], [346, 80]], 1.5, '#cdd6d2'); p.line([[122, 108], [238, 108]], 1.6, '#1c2c30');
    p.line([[193, 58], [192, 116]], 1.2); p.line([[262, 60], [250, 92]], 1.2); p.line([[110, 66], [112, 118]], 1.2);
    [[174, 76], [236, 76]].forEach(([x, y]) => p.line([[x, y], [x + 12, y]], 2.8, STEEL)); p.line([[158, 10], [296, 11]], 2.6, STEEL);
    p.wash(ellipse(21, 82, 6, 8), '#efe6cf', { ink: 1.2 }); p.wash(rect(339, 76, 8, 18), '#b5452c', { ink: 1 });
    p.wash(rect(3, 108, 34, 7, 2), STEEL, { ink: 1 }); p.wash(rect(324, 108, 32, 7, 2), STEEL, { ink: 1 });
  },
};

// Aircraft, vessel and ground vehicle: general shapes, not portraits of any real one.
export const plane = {
  size: [360, 130],
  draw(p, { color = '#c4c7c4', trim = '#6b7a86' }) {
    p.wash(poly([[284, 58], [322, 10], [342, 10], [330, 62]]), trim, { ink: 1.4, hatch: 0.5 });
    p.wash(poly([[168, 58], [196, 58], [242, 26], [226, 26]]), mix(color, INK, 0.3), { ink: 1.2, hatch: 0.5 });
    p.wash(smooth([[6, 66, 1], [48, 52], [120, 47], [230, 50], [344, 60, 1], [342, 68, 1], [230, 78], [110, 80], [44, 76]]), color, { ink: 1.6, hatch: 0.45, shade: 0.45 });
    p.wash(poly([[140, 70], [206, 70], [276, 122], [250, 122]]), mix(color, INK, 0.12), { ink: 1.5, hatch: 0.5 }); p.wash(poly([[290, 64], [326, 64], [352, 82], [334, 82]]), mix(color, INK, 0.2), { ink: 1.3 });
    p.line([[52, 64], [330, 64]], 1, trim); [96, 134, 214, 262].forEach((x) => p.line([[x, 50], [x + 1, 77]], 0.8)); p.wash(ellipse(46, 78, 8, 7), '#2f3a47', { ink: 1.1 });
    p.line([[154, 74], [258, 120]], 0.8); p.line([[172, 72], [264, 120]], 0.8);
  },
};

export const boat = {
  size: [380, 180],
  draw(p, { color = '#8f9a9c' }) {
    p.line([[214, 48], [214, 6]], 2.8); p.line([[200, 18], [228, 18]], 2); p.line([[204, 28], [224, 28]], 1.6); p.wash(ellipse(214, 40, 14, 5), CREAM, { ink: 1.2 });
    p.wash(poly([[176, 70], [190, 44], [252, 44], [262, 70]]), '#d5d3ca', { ink: 1.5, hatch: 0.45 }); p.wash(poly([[138, 102], [154, 68], [292, 68], [306, 102]]), '#d5d3ca', { ink: 1.6, hatch: 0.45 });
    p.wash(poly([[186, 62], [192, 50], [250, 50], [254, 62]]), '#35444c', { ink: 1.1 }); [168, 196, 224, 252].forEach((x) => p.wash(rect(x, 80, 18, 9), '#35444c', { ink: 1 }));
    const hull = smooth([[4, 92, 1], [120, 100], [372, 98, 1], [360, 146], [350, 160, 1], [70, 160, 1], [34, 132]]);
    p.wash(hull, color, { ink: 1.8, hatch: 0.55, shade: 0.5 }); p.line([[14, 106], [140, 113], [368, 110]], 1.2, CREAM); p.line([[52, 146], [356, 146]], 2, '#6e2b28');
    for (let i = 0; i < 4; i++) p.line([[30 + i * 6, 164 + i * 4], [190, 166 + i * 4], [362 - i * 8, 164 + i * 4]], 1.8, i % 2 ? '#d7e2e4' : '#6f8d9a');
  },
};

export const rover = {
  size: [290, 160],
  draw(p, { color = '#8b8460' }) {
    p.line([[204, 58], [204, 16]], 2.8); p.wash(rect(188, 6, 32, 14), STEEL, { ink: 1.2 }); p.wash(ellipse(196, 13, 4), '#2f3a47', { ink: 1 }); p.line([[84, 58], [80, 18]], 1.4);
    p.wash(poly([[18, 98], [28, 78], [70, 56], [244, 54], [272, 76], [276, 98]]), color, { ink: 1.7, hatch: 0.5, shade: 0.5 });
    p.wash(poly([[82, 78], [90, 64], [150, 62], [150, 78]]), '#4b4a3c', { ink: 1.2 }); [166, 180, 194, 208, 222].forEach((x) => p.line([[x, 64], [x + 2, 80]], 1.4)); p.line([[30, 84], [272, 82]], 1.1, '#d8d2b4');
    p.wash(rect(16, 96, 260, 11, 3), mix(color, INK, 0.5), { ink: 1.4 });
    [52, 114, 176, 238].forEach((x) => { p.wash(ellipse(x, 126, 27), RUBBER, { ink: 1.5 }); for (let i = 0; i < 20; i++) { const a = (i * Math.PI) / 10; p.line([[x + Math.cos(a) * 22, 126 + Math.sin(a) * 22], [x + Math.cos(a) * 26, 126 + Math.sin(a) * 26]], 1.4, '#6d6764'); } p.wash(ellipse(x, 126, 12), STEEL, { ink: 1.2 }); p.wash(ellipse(x, 126, 4), '#4a4644', { ink: 0.8 }); });
  },
};
