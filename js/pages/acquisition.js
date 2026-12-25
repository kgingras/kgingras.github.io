export default {
  id: 'acquisition',
  title: 'The acquisition|March 2022',
  tab: 'Acquisition',
  years: 'March 2022',
  place: 'Mechanical Simulation joins Applied Intuition',
  season: 'winter',
  story: 'In March 2022 Applied Intuition acquired Mechanical Simulation. I moved over with CarSim as a Senior Software Engineer.',

  facts: {
    acquired: {
      label: 'The announcement', kind: 'company', date: '14 March 2022', title: 'Applied Intuition acquires Mechanical Simulation',
      text: 'The company behind CarSim, TruckSim and BikeSim became part of Applied Intuition, which builds software and simulation for intelligent vehicles.',
      links: [['Read the announcement', 'https://www.appliedintuition.com/news/mechanical-simulation-corporation']],
    },
    joined: {
      label: 'My role', kind: 'mine', date: 'April 2022', title: 'Senior Software Engineer, Applied Intuition',
      text: 'I moved over with CarSim and kept working on it, now as part of a much larger platform.',
    },
  },

  prints: [
    { patch: [[-5.2, -2.6], [5.2, -2.6], [5.2, 1.52], [0, 1.6], [-5.2, 1.52]], color: '#dbe4e6', pattern: 'lines' },
    { dash: [[-3.4, 1.0], [-2.2, 1.35], [-0.9, 1.1], [-0.1, 0.4]], color: '#6d2f38' },
  ],

  pieces: [
    { name: 'big', type: 'fold', art: 'openBook', options: { left: ['Mechanical', 'Simulation', '2017 – 2022'], right: ['Applied', 'Intuition', '2022 – today'] }, z: -0.75, height: 2.75, angle: 74, toward: 'viewer', fact: 'acquired' },
    { art: 'pine', x: -3.6, z: -1.7, height: 2.5, turn: 6 }, { art: 'pine', options: { seed: 3 }, x: -4.3, z: -0.9, height: 1.7, turn: 10 }, { art: 'pine', options: { seed: 6 }, x: 4.25, z: -1.6, height: 2.2, turn: -8 },
    { art: 'tree', x: 3.35, z: -2.0, height: 2.6 }, { art: 'tree', options: { seed: 12 }, x: -2.45, z: -2.15, height: 1.9 },
    { art: 'hall', options: { color: '#a8785f' }, x: -3.35, z: -0.2, height: 0.95, turn: 10 },
    { art: 'tower', options: { hue: '#7f93b8', floors: 5, style: 1 }, x: 3.95, z: -0.55, height: 1.7, turn: -8 }, { art: 'tower', options: { hue: '#b08a9a', floors: 3, style: 3 }, x: 3.2, z: -0.3, height: 1.25, turn: -8 },
    { name: 'small', art: 'smallBook', x: -3.2, z: 0.95, height: 1.25, turn: 8, fact: 'acquired' },
    { name: 'ribbon', art: 'ribbon', options: { text: '14 March 2022' }, x: 0.02, z: 0.85, height: 0.72, raise: 0, fact: 'acquired' },
    { art: 'posy', options: { seed: 51 }, x: 2.15, z: 0.5, height: 0.8, turn: -6 },
    { name: 'car', art: 'redCar', x: 2.9, z: 1.15, height: 0.46, turn: -6, fact: 'joined' },
  ],

  setup({ get, route, drive }) {
    const small = get('small'), ribbon = get('ribbon'), car = get('car'), smooth = (v) => v * v * (3 - 2 * v), clamp = (v) => Math.max(0, Math.min(1, v));
    const road = route([[-1.6, 1.38], [0.6, 1.36], [2.2, 1.2], [3.9, 1.1]]);
    return {
      update({ t }) {
        const k = smooth(clamp((t - 0.12) / 0.5));
        small.x = -3.2 + k * 3.18; small.z = 0.95 - k * 1.1; small.lift = Math.sin(k * Math.PI) * 1.5 + k * 0.55; small.turn = 8 - k * 8; small.roll = Math.sin(k * Math.PI) * -8;
        small.card.scale.setScalar(1 - k * 0.28);
        ribbon.raise = t > 0.62 ? 1 : 0;
        drive(car, road, 0.3 + clamp((t - 0.5) / 0.5) * 0.6);
      },
    };
  },
};
