const AI = 'https://www.appliedintuition.com/';
// Flags stand along the road in the order they happened. Add one here and it finds its own place.
const FLAGS = [
  { id: 'nissan', text: ['Nissan', '2022'], date: 'April 2022', title: 'Nissan', body: 'A collaboration on testing collision avoidance in simulation.', url: AI + 'news/nissan' },
  { id: 'army', text: ['U.S. Army', '2022'], date: 'November 2022', title: 'Robotic Combat Vehicle', body: 'The Army and the Defense Innovation Unit chose Applied Intuition for the vehicle’s autonomy development and test platform.', url: AI + 'blog/army-selects-applied-intuition-for-robotic-combat-vehicle' },
  { id: 'embark', text: ['Embark', '2023'], date: 'August 2023', title: 'Embark Technology acquired', body: 'The self-driving truck company joined Applied Intuition. The Detroit-area office in Royal Oak opened the same week.', url: AI + 'news/embark' },
  { id: 'porsche', text: ['Porsche', '2024'], date: 'March 2024', title: 'Porsche', body: 'A strategic partnership on vehicle software.', url: AI + 'press-releases/porsche' },
  { id: 'episci', text: ['EpiSci', '2025'], date: 'February 2025', title: 'EpiSci acquired', body: 'The AI company known for autonomous flight became part of Applied Intuition.', url: 'https://www.defensenews.com/air/2025/02/06/applied-intuition-acquires-ai-software-firm-episci/' },
  { id: 'openai', text: ['OpenAI', '2025'], date: 'June 2025', title: 'OpenAI', body: 'A collaboration on voice assistants and agents inside vehicles.', url: AI + 'news/applied-intuition-openai' },
  { id: 'stellantis', text: ['Stellantis', '2026'], date: 'May 2026', title: 'Stellantis', body: 'The collaboration grew to include STLA Brain, the software at the center of its new cars.', url: AI + 'press-releases/stellantis-applied-intuition-vehicle-os-stla-brain' },
  { id: 'japan', text: ['Japan', '2026'], date: 'June 2026', title: 'Self-driving in Japan', body: 'The Self-Driving System expanded to Japanese roads using everyday cameras and radar.', url: AI + 'press-releases/applied-intuition-expands-self-driving-system-japan' },
  { id: 'honda', text: ['Honda', '2026'], date: 'October 2026', title: 'Honda', body: 'A partnership on software-defined vehicles.', url: AI + 'press-releases/applied-intuition-honda-sdv-partnership' },
  { id: 'navy', text: ['U.S. Navy', '2026'], date: 'October 2026', title: 'U.S. Navy', body: 'A production contract to put AI perception on destroyers.', url: AI + 'press-releases/navy-selects-applied-intuition-field-ai-perception' },
];
const COLORS = ['#c0504a', '#40597c', '#5f8f86', '#c98a4c', '#7d5a7d'];
const ROAD = [[-4.75, 0.62], [-3.6, 0.92], [-2.3, 0.5], [-1.0, 0.86], [0.4, 0.56], [1.7, 0.92], [3.0, 0.52], [4.75, 0.82]];

export default {
  id: 'milestones',
  title: 'Company milestones|2022 – 2026',
  tab: 'Milestones',
  years: '2022 – 2026',
  place: 'Applied Intuition',
  season: 'dusk',
  story: 'What Applied Intuition has announced while I have worked there. These belong to the company and are listed apart from my own work. Select a flag to read about it.',

  facts: {
    six: {
      label: '$6 billion', kind: 'company', date: 'March 2024', title: 'Series E: $250 million', text: 'The round valued Applied Intuition at $6 billion.',
      links: [['Read the announcement', AI + 'press-releases/series-e']],
    },
    fifteen: {
      label: '$15 billion', kind: 'company', date: 'June 2025', title: 'Series F: $600 million', text: 'A funding round and tender offer at a $15 billion valuation, fifteen months after the last one.',
      links: [['Read the announcement', AI + 'press-releases/series-f']],
    },
    ...Object.fromEntries(FLAGS.map((f) => [f.id, { label: null, kind: 'company', date: f.date, title: f.title, text: f.body, links: [['Source', f.url]] }])),
  },

  prints: [
    { patch: [[-5.2, -2.6], [5.2, -2.6], [5.2, 1.52], [0, 1.6], [-5.2, 1.52]], color: '#d3b8a4', pattern: 'lines' },
    { road: [[-5.4, 0.5], ...ROAD, [5.4, 0.8]], width: 0.5 },
  ],

  pieces: [
    { type: 'fold', art: 'skyline', z: -1.25, height: 2.0, angle: 76 },
    { name: 'six', art: 'tower', options: { hue: '#5f8f86', floors: 4, style: 1, label: '' }, x: -1.35, z: -0.72, height: 1.62, turn: 5, fact: 'six', stick: [{ art: 'tag', options: { text: '$6B in 2024' }, x: 0.05, y: 0.62, height: 0.42, lift: 0.1, rotate: -4 }] },
    { name: 'fifteen', art: 'tower', options: { hue: '#c0604f', floors: 13, style: 2, label: '' }, x: 1.35, z: -0.8, height: 3.0, turn: -5, fact: 'fifteen', stick: [{ art: 'tag', options: { text: '$15B in 2025' }, x: 0.05, y: 1.5, height: 0.46, lift: 0.1, rotate: 4 }] },
    { art: 'tower', options: { hue: '#7d6f95', floors: 6, style: 3 }, x: -3.55, z: -1.35, height: 1.9, turn: 8 }, { art: 'tower', options: { hue: '#b98a5c', floors: 5, style: 0 }, x: 3.35, z: -1.3, height: 1.7, turn: -8 },
    { art: 'tree', x: -4.35, z: -0.75, height: 1.3, turn: 10 }, { art: 'tree', options: { seed: 6 }, x: 4.35, z: -0.75, height: 1.35, turn: -10 },
    { name: 'moon', art: 'sun', x: -2.4, z: -2.2, height: 0.85, lift: 2.0 },
    ...FLAGS.map((f, i) => ({ name: f.id, art: 'flag', options: { text: f.text, color: COLORS[i % COLORS.length] }, x: 0, z: 0, height: 0.98, raise: 0, fact: f.id })),
    { name: 'car', art: 'redCar', x: -4, z: 0.8, height: 0.42 },
  ],

  setup({ get, route, drive }) {
    const road = route(ROAD), car = get('car'), towers = [get('six'), get('fifteen')], flags = FLAGS.map((f) => get(f.id)), n = flags.length;
    flags.forEach((f, i) => { const s = (i + 0.35) / n, p = road.at(s); f.at = s; f.x = p.x + 0.1; if (Math.abs(f.x) < 0.3) f.x = f.x < 0 ? -0.3 : 0.3; f.z = p.z + (i % 2 ? 0.52 : -0.42); });
    return {
      update({ t }) {
        const s = 0.04 + t * 0.83; drive(car, road, s);
        flags.forEach((f) => (f.raise = s > f.at - 0.09 ? 1 : 0));
        towers[0].raise = t > 0.05 ? 1 : 0.0; towers[1].raise = t > 0.42 ? 1 : 0;
      },
    };
  },
};
