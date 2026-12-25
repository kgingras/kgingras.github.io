const NOTES = 'https://www.carsim.com/users/pdf/release_notes/carsim/';

export default {
  id: 'mechsim',
  title: 'Mechanical Simulation|2017 – 2022',
  tab: 'CarSim',
  years: '2017 – 2022',
  place: 'Mechanical Simulation, Ann Arbor',
  season: 'autumn',
  story: 'Five years on CarSim, the vehicle dynamics software. I worked on its Unreal Engine plugin, road networks, NVIDIA co-simulation, the CarSim Browser and the VS Visualizer.',
  emblem: 'car',

  facts: {
    unreal: {
      label: 'Unreal plugin', kind: 'mine', date: 'From May 2017', title: 'CarSim inside Unreal Engine',
      text: 'I worked on the plugin that runs CarSim’s vehicle physics inside Unreal. It reached the Unreal Marketplace with CarSim 2017.1, became VehicleSim Dynamics in 2019, then gained Blueprints and support for multi-screen displays.',
      links: [['2017.1 release notes (PDF)', NOTES + 'CarSim2017_1_New_Features.pdf']],
    },
    opendrive: {
      label: 'OpenDRIVE', kind: 'mine', date: 'CarSim 2019.0', title: 'Real road networks',
      text: 'I worked on OpenDRIVE integration, which let people bring standard road files into a CarSim scene as tiles instead of drawing the roads again.',
      links: [['2019.0 release notes (PDF)', NOTES + 'CarSim2019_New_Features.pdf']],
    },
    drivesim: {
      label: 'NVIDIA DRIVE Sim', kind: 'mine', date: 'CarSim 2021.0', title: 'Co-simulation with NVIDIA DRIVE Sim',
      text: 'I worked on the integration that lets a CarSim vehicle drive inside NVIDIA DRIVE Sim, with each simulator doing the part it does best.',
      links: [['2021.0 release notes (PDF)', NOTES + 'CarSim2021_New_Features.pdf']],
    },
    browser: {
      label: 'CarSim Browser', kind: 'mine', date: '2017 – 2022', title: 'The CarSim Browser',
      text: 'The Browser is where engineers set up a vehicle, a road and a test before pressing run. I worked on it throughout my time at Mechanical Simulation.',
    },
    visualizer: {
      label: 'VS Visualizer', kind: 'mine', date: '2017 – 2022', title: 'VS Visualizer',
      text: 'The viewer that turns simulation results into plots and animation. I worked on improvements to it here, and it came with me into the next chapter.',
    },
    role: {
      label: 'The job', kind: 'mine', date: 'Apr 2017 – 2022', title: 'Senior Software Development Engineer',
      text: 'Mechanical Simulation makes CarSim, TruckSim and BikeSim, which predict how a vehicle will behave before anyone builds it. I was a back-end engineer working mainly in C and C++ on the VehicleSim suite.',
      links: [['carsim.com', 'https://www.carsim.com/']],
    },
  },

  prints: [
    { patch: [[-5.2, -2.6], [5.2, -2.6], [5.2, 1.52], [0, 1.6], [-5.2, 1.52]], color: '#c3bb8e', pattern: 'lines' },
    { road: [[-4.0, 0.35], [-3.3, -0.42], [-1.6, -0.55], [0, -0.42], [1.6, -0.55], [3.3, -0.42], [4.0, 0.35], [3.3, 1.12], [1.6, 1.22], [0, 1.1], [-1.6, 1.22], [-3.3, 1.12]], loop: true, width: 0.52 },
    { text: 'Turn the dial', at: [2.72, 0.38], phoneAt: [0.47, 0.38], size: 0.13, sans: true },
  ],

  pieces: [
    { type: 'fold', art: 'hills', z: -1.55, height: 2.1, angle: 76 },
    { name: 'f0', art: 'browser', x: -3.75, z: -0.98, height: 1.42, turn: 12, strut: true, fact: 'browser' },
    { name: 'f1', art: 'diorama', x: -2.0, z: -1.12, height: 1.42, turn: 5, strut: true, fact: 'unreal' },
    { name: 'f2', art: 'roads', x: -0.35, z: -1.12, height: 1.42, strut: true, fact: 'opendrive' },
    { name: 'f3', art: 'chip', x: 1.55, z: -1.12, height: 1.42, turn: -5, strut: true, fact: 'drivesim' },
    { name: 'f4', art: 'viewport', x: 3.35, z: -1.02, height: 1.42, turn: -12, strut: true, fact: 'visualizer' },
    { name: 'dial', type: 'flat', art: 'dial', options: { slices: ['Browser', 'Unreal', 'Open\nDRIVE', 'DRIVE\nSim', 'Visualizer'] }, x: 1.55, z: 0.36, height: 1.32 },
    { art: 'pointer', x: 1.55, z: -0.27, height: 0.3, turn: 0 },
    { art: 'sign', options: { text: ['Mechanical Simulation', 'Senior Software Engineer', '2017 – 2022'] }, x: -1.75, z: 0.62, height: 1.02, turn: 5, fact: 'role' },
    { art: 'cone', x: 0.1, z: 0.86, height: 0.3 }, { art: 'cone', x: 0.9, z: 1.42, height: 0.3 },
    { name: 'car', art: 'redCar', x: 0, z: 1.1, height: 0.44 },
  ],

  setup({ get, route, drive, open, calm }) {
    const track = route([[-4.0, 0.35], [-3.3, -0.42], [-1.6, -0.55], [0, -0.42], [1.6, -0.55], [3.3, -0.42], [4.0, 0.35], [3.3, 1.12], [1.7, 1.24], [0.95, 1.05], [0.1, 1.3], [-0.75, 1.02], [-1.7, 1.24], [-3.3, 1.12]], true);
    const car = get('car'), dial = get('dial'), stops = [0, 1, 2, 3, 4].map((i) => get(`f${i}`));
    let lap = 0.32, spin = 0, aim = 0, picked = -1, boost = 0, step = -1;
    const choose = (i, talk) => { picked = ((i % 5) + 5) % 5; if (talk) open(stops[picked].fact); };
    car.tap = () => (boost = 1);
    let grab = 0, moved = 0;
    dial.drag = ({ x, z, phase, tap }) => {
      const a = (Math.atan2(z - dial.z, x - dial.x) * 180) / Math.PI;
      if (phase === 'start') { grab = a; moved = 0; }
      else if (phase === 'move') { let d = a - grab; if (d > 180) d -= 360; if (d < -180) d += 360; aim -= d; moved += Math.abs(d); grab = a; }
      else { aim = tap || moved < 4 ? Math.round(aim / 72) * 72 + 72 : Math.round(aim / 72) * 72; choose(Math.round(aim / 72), true); }
    };
    return {
      update({ t, time, dt }) {
        // scrolling turns the wheel through all five, until the reader takes over
        const i = Math.min(4, Math.floor(t * 5));
        if (i !== step) { step = i; picked = i; aim = Math.round(aim / 360) * 360 + i * 72; }
        spin += (aim - spin) * Math.min(1, dt * 7); dial.turn = spin;
        stops.forEach((s, i) => { s.rise += ((i === picked ? 0.62 : 0) - s.rise) * Math.min(1, dt * 6); s.roll = i === picked && !calm ? Math.sin(time * 1.4) * 0.8 : 0; });
        boost = Math.max(0, boost - dt * 0.35);
        if (!calm) lap -= dt * (0.05 + boost * 0.3);
        const a = track.at(lap), b = track.at(lap + 0.012);
        drive(car, track, lap); car.turn += 180;
        let bend = b.turn - a.turn; if (bend > 180) bend -= 360; if (bend < -180) bend += 360;
        car.roll = Math.max(-7, Math.min(7, bend * 0.25)); // leans in the corners
      },
    };
  },
};
