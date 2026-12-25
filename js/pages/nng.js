export default {
  id: 'nng',
  title: 'NNG|2016 – 2017',
  tab: 'NNG',
  years: '2016 – 2017',
  place: 'NNG, Birmingham, Michigan',
  season: 'summer',
  story: 'My first job was augmented reality for cars. I built the driver and passenger experience in Unity: the passing scenery, the video, and the directions drawn over it.',
  emblem: 'suv',

  facts: {
    demo: {
      label: 'The AR drive', kind: 'mine', date: '2016 – 2017', title: 'Augmented reality for driver and passenger',
      text: 'I built the driver and passenger viewing experience in Unity for a concept demo in a real car: the passing scenery, the video, and the augmented reality layered over it.',
      links: [['Watch the demo on Vimeo', 'https://vimeo.com/389763891']],
    },
    role: {
      label: 'The job', kind: 'mine', date: 'Mar 2016 – Mar 2017', title: 'Software Engineer, NNG',
      text: 'NNG makes the iGO navigation software found in cars around the world. I worked across platforms with a focus on Android, connected Unity to Haxe, and prototyped near-future ideas quickly enough to show them.',
    },
    arilou: {
      label: 'Arilou', kind: 'company', date: 'July 2016', title: 'NNG takes control of Arilou',
      text: 'While I was there, NNG bought a majority of Arilou, an Israeli company that protects cars from cyber attacks.',
      links: [['Globes', 'https://en.globes.co.il/en/article-igo-developer-buys-auto-cyber-security-co-arilou-1001140310']],
    },
  },

  prints: [
    { patch: [[-5.2, -2.6], [5.2, -2.6], [5.2, 1.52], [0, 1.6], [-5.2, 1.52]], color: '#dcbc8a', pattern: 'lines' },
    { road: [[-5.4, 0.6], [-3, 0.45], [-1, 0.02], [1.2, 0.02], [3, 0.42], [5.4, 0.3]], width: 0.86 },
    { text: 'Drag the tablet along the road', at: [2.35, 1.3], phoneAt: [1.4, 1.3], size: 0.13, sans: true },
  ],

  pieces: [
    { type: 'fold', art: 'mesas', z: -1.15, height: 2.7, angle: 74 },
    { name: 'sun', art: 'sun', x: 0.75, z: -2.2, height: 1.05, lift: 1.95 },
    { art: 'cactus', x: -4.1, z: -0.7, height: 1.25, turn: 8 }, { art: 'cactus', options: { seed: 4 }, x: 4.25, z: -0.75, height: 1.0, turn: -10 },
    { name: 'a', art: 'pin', options: { text: 'Scenic stop' }, x: -2.2, z: -0.45, height: 0.62, lift: 1.05, raise: 0, fact: 'demo' },
    { name: 'b', art: 'chevron', x: -0.75, z: -0.5, height: 0.5, lift: 1.2, raise: 0, fact: 'demo' },
    { name: 'c', art: 'pin', options: { text: '2 miles', color: '#8e3b2c' }, x: 0.95, z: -0.5, height: 0.6, lift: 1.3, raise: 0, fact: 'demo' },
    { name: 'd', art: 'pin', options: { text: 'Next left' }, x: 2.6, z: -0.42, height: 0.62, lift: 1.05, raise: 0, fact: 'demo' },
    { name: 'suv', art: 'suv', x: 0.1, z: 0.1, height: 1.02, fact: 'demo' },
    { name: 'car', art: 'redCar', x: -3, z: 0.4, height: 0.56 },
    { name: 'tablet', art: 'tablet', x: -2.2, z: 1.02, height: 1.42, lean: 82, fact: 'demo' },
    { art: 'sign', options: { text: ['NNG', 'Software Engineer', '2016 – 2017'] }, x: -3.95, z: 1.2, height: 1.0, turn: 14, fact: 'role' },
    { art: 'stamp', options: { text: ['Arilou', 'joins NNG\nJuly 2016'], color: '#46646a' }, x: 4.1, z: 1.08, height: 0.82, turn: -12, fact: 'arilou' },
  ],

  setup({ get, route, drive, glass, picture }) {
    const road = route([[-4.6, 0.55], [-3, 0.45], [-1, 0.02], [1.2, 0.02], [3, 0.42], [4.7, 0.33]]);
    const tablet = get('tablet'), car = get('car'), suv = get('suv'), marks = ['a', 'b', 'c', 'd'].map(get);
    // what the driver sees: brackets, a route line and a readout, floating over the real scene
    glass(tablet, { map: picture(404, 236, (p, w, h) => {
      p.c.fillStyle = 'rgba(120, 190, 200, .14)'; p.c.fillRect(0, 0, w, h);
      const col = '#eef5f1';
      [[14, 14, 1, 1], [w - 14, 14, -1, 1], [14, h - 14, 1, -1], [w - 14, h - 14, -1, -1]].forEach(([x, y, a, b]) => p.line([[x + a * 26, y], [x, y], [x, y + b * 26]].map((q) => [...q, 1]), 3, col));
      p.c.globalAlpha = 0.85; for (let i = 0; i < 6; i++) { const y = h - 26 - i * 15, r = 34 - i * 4.4, x = w / 2 + Math.sin(i * 0.5) * 16; p.flat([[x, y - r * 0.5], [x + r, y], [x + r, y + 7], [x, y - r * 0.5 + 8], [x - r, y + 7], [x - r, y]], '#5fb0b8'); } p.c.globalAlpha = 1;
      p.text('Scenic stop, 2 miles', 34, 34, { size: 18, font: '"Libre Franklin"', weight: '500', color: col, align: 'left' });
    }) });
    let hand = null; // null until someone drags the tablet
    tablet.drag = ({ x, phase }) => { if (phase !== 'end') hand = Math.max(-3.1, Math.min(3.1, x)); };
    return {
      update({ t, time, dt }) {
        const to = hand ?? -2.6 + t * 5.2;
        tablet.x += (to - tablet.x) * Math.min(1, dt * 9);
        drive(suv, road, 0.3 + t * 0.34); drive(car, road, 0.08 + t * 0.34);
        marks.forEach((m, i) => { const near = Math.max(0, 1 - Math.abs(m.x - tablet.x) / 1.5); m.raise = near > 0.25 ? 1 : 0; m.rise = Math.sin(time * 1.2 + i) * 0.02; });
      },
    };
  },
};
