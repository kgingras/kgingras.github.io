export default {
  id: 'adp',
  title: 'CarSim in ADP|2022 – 2025',
  tab: 'CarSim in ADP',
  years: '2022 – 2025',
  place: 'Applied Intuition, CarSim in ADP',
  season: 'spring', falling: 'dust', // green trees here, so no petals
  story: 'I turned VS Visualizer from a desktop program into a remote rendering server that streams to the browser, and ported the VehicleSim Browser to Applied’s ADP platform.',

  facts: {
    streaming: {
      label: 'Remote rendering', kind: 'mine', date: '2022 – 2025', title: 'VS Visualizer as a remote rendering server',
      text: 'VS Visualizer was a program you ran on your own PC. I turned it into a server that renders elsewhere and streams the picture, so vehicle setup and results playback could live inside a web app.',
    },
    port: {
      label: 'The Browser port', kind: 'mine', date: '2022 – 2025', title: 'VehicleSim Browser, moved to ADP',
      text: 'I ported the VehicleSim Browser to the software stack behind ADP, Applied Intuition’s development platform, so the tools CarSim users already know came along too.',
    },
    adp: {
      label: 'CarSim in ADP', kind: 'mine', date: '2022 – 2025', title: 'All things CarSim in ADP',
      text: 'I had a hand in most of how CarSim fits into ADP, including exporting models to the platform, signing in with an Applied account, and Parsfile Interface, which opens vehicle data to web tools and version control.',
      links: [['Release notes (PDF)', 'https://www.carsim.com/users/pdf/release_notes/carsim/CarSim_New_Features.pdf']],
    },
    terramechanics: {
      label: 'CarSim 2023', kind: 'company', date: '12 January 2023', title: 'CarSim, TruckSim and BikeSim 2023.0',
      text: 'The first big release year after the acquisition brought soft-soil tires for off-road work and a first look at an Unreal-based viewer.',
      links: [['Press release', 'https://prnewswire.com/news-releases/carsim-trucksim-and-bikesim-version-2023-0-released-301720322.html']],
    },
  },

  prints: [
    { patch: [[-5.2, -2.6], [5.2, -2.6], [5.2, 1.52], [0, 1.6], [-5.2, 1.52]], color: '#a5b39d', pattern: 'lines' },
    { patch: [[-2.2, -1.9], [0, -2.2], [2.2, -1.9], [2.5, 0.2], [0, 0.55], [-2.5, 0.2]], color: '#8b6a50', pattern: 'stripes', tone: '#755640' },
    { text: 'Drag the marker to scrub', at: [2.55, 1.42], phoneAt: [1.4, 1.42], size: 0.13, sans: true },
  ],

  pieces: [
    { name: 'stage', type: 'fold', art: 'theatre', z: -0.72, height: 3.0, angle: 78, fact: 'streaming' },
    { name: 'set', type: 'fold', art: 'hills', z: -1.45, height: 1.15, angle: 80 },
    { name: 'car', art: 'redCar', x: 0, z: -0.42, height: 0.5, hop: 0.24, fact: 'streaming' },
    { art: 'tree', options: { color: '#657a56' }, x: -4.0, z: -1.9, height: 2.5, turn: 8 }, { art: 'tree', options: { seed: 8, color: '#657a56' }, x: 4.0, z: -1.9, height: 2.6, turn: -8 },
    { art: 'bush', x: -2.9, z: -1.75, height: 0.8 }, { art: 'bush', options: { seed: 5 }, x: 2.9, z: -1.75, height: 0.8 },
    { name: 'w1', art: 'browser', options: { scene: 'road', label: '', bar: '#3c4d52' }, x: -3.25, z: -0.42, height: 1.5, turn: 12, fact: 'port', stick: [{ name: 'c1', art: 'redCar', height: 0.24, x: 0, y: 0.6, lift: 0.07 }] },
    { name: 'w2', art: 'browser', options: { scene: 'road', label: '', bar: '#4b3d3a' }, x: 2.85, z: -0.5, height: 1.5, turn: -10, fact: 'streaming', stick: [{ name: 'c2', art: 'redCar', height: 0.24, x: 0, y: 0.6, lift: 0.07 }] },
    { name: 'w3', art: 'browser', options: { scene: 'road', label: '', bar: '#3a4a3c' }, x: 4.05, z: 0.42, height: 1.3, turn: -18, fact: 'adp', stick: [{ name: 'c3', art: 'redCar', height: 0.21, x: 0, y: 0.52, lift: 0.07 }] },
    { type: 'flat', art: 'filmstrip', x: 2.55, z: 1.02, height: 0.54 },
    { name: 'knob', art: 'knob', x: 1.0, z: 0.94, height: 0.5, lean: 78 },
    { art: 'sign', options: { text: ['Applied Intuition', 'Senior Software Engineer', 'CarSim in ADP, 2022 – 2025'] }, x: -2.2, z: 0.75, height: 1.12, turn: 6, fact: 'adp' },
    { art: 'stamp', options: { text: ['2023.0', 'CarSim\nreleased'], color: '#8a6440' }, x: -4.1, z: 0.85, height: 0.86, turn: 14, fact: 'terramechanics' },
  ],

  setup({ get, thread }) {
    const stage = get('stage'), car = get('car'), knob = get('knob'), wins = ['w1', 'w2', 'w3'].map(get), minis = ['c1', 'c2', 'c3'].map(get);
    const top = () => stage.point(0, 2.82, 0.05);
    wins.forEach((w) => thread(top, () => w.point(0, w.height * 0.93, 0.05), { color: '#8e2f2a', sag: 0.2, width: 0.011 }));
    let hand = null, at = 0;
    knob.drag = ({ x, phase }) => { if (phase !== 'end') hand = Math.max(0, Math.min(1, (x - 0.85) / 3.4)); };
    return {
      update({ t, dt }) {
        at += ((hand ?? t) - at) * Math.min(1, dt * 8);
        knob.x = 0.85 + at * 3.4;
        car.x = 0.86 - at * 1.72; car.wheels?.forEach((w) => (w.rotation.z = at * 11 * w.userData.side));
        minis.forEach((m, i) => (m.position.x = (0.45 - at * 0.9) * (i === 2 ? 0.86 : 1)));
      },
    };
  },
};
