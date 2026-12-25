import { ME } from './me.js';

export default {
  id: 'ending',
  title: 'Own projects|and contact',
  tab: 'Projects',
  years: 'Today',
  place: 'Metro Detroit, Michigan',
  season: 'spring',
  story: 'I also build things on my own time. MarbleRace and Finance Tracker are both free to try. If you would like to talk, write to me.',
  emblem: 'letter',

  facts: {
    write: {
      label: 'Contact', kind: 'mine', date: null, title: 'Contact',
      text: 'Email and LinkedIn both reach me.',
      links: [[ME.email, `mailto:${ME.email}`], ['LinkedIn', ME.linkedin], ['GitHub', ME.github]],
    },
    marbles: {
      label: 'MarbleRace', kind: 'mine', date: '2026', title: 'MarbleRace',
      text: 'Pinball-style marble tracks that come out different every time, with up to 200 marbles, 15 settings from a toy room to a dragon castle, and a camera that films it like a sport. Built with three.js and the Rapier physics engine.',
      media: { video: 'media/marblerace.mp4', alt: 'Marbles racing down three different tracks' },
      links: [['Play it', 'https://kgingras.github.io/MarbleRaceLive/']],
    },
    finance: {
      label: 'Finance Tracker', kind: 'mine', date: '2026', title: 'Finance Tracker',
      text: 'A free Windows app that brings accounts, spending, budgets and a retirement plan together, and keeps all of it on your own computer. The demo runs in the browser with a made-up household.',
      media: { image: 'media/finance-demo.jpg', alt: 'Finance Tracker’s overview page, showing a made-up household' },
      links: [['Try the demo', 'https://kgingras.github.io/FinanceTracker-releases/demo/'], ['Get the app', 'https://kgingras.github.io/FinanceTracker-releases/']],
    },
  },

  prints: [
    { patch: [[-5.2, -2.6], [5.2, -2.6], [5.2, 1.52], [0, 1.6], [-5.2, 1.52]], color: '#adb99a', pattern: 'lines' },
    { road: [[-5.4, 1.15], [-3, 1.08], [-0.6, 0.8], [0.35, 0.05], [0.25, -1.0]], width: 0.46 },
  ],

  pieces: [
    { type: 'fold', art: 'hills', z: -1.5, height: 2.1, angle: 76 },
    { art: 'tree', x: -4.1, z: -1.8, height: 2.7, turn: 8 }, { art: 'tree', options: { seed: 9 }, x: 4.1, z: -1.8, height: 2.8, turn: -8 }, { art: 'tree', options: { seed: 14 }, x: 2.75, z: -2.3, height: 2.1 },
    { name: 'marbles', art: 'screen', x: -2.35, z: -0.5, height: 1.75, turn: 7, fact: 'marbles' },
    { name: 'finance', art: 'screen', x: 1.75, z: -0.55, height: 1.75, turn: -5, fact: 'finance' },
    { name: 'letter', art: 'letter', options: { text: ['Contact', 'kgingras2@gmail.com', 'LinkedIn', 'GitHub'] }, x: 3.1, z: 0.72, height: 0.98, lift: 0.1, strut: false, turn: -6, fact: 'write' },
    { name: 'envelope', art: 'envelope', x: 3.1, z: 0.84, height: 0.76, turn: -6, fact: 'write' },
    { name: 'car', art: 'redCar', x: -1.6, z: 1.05, height: 0.5, turn: 176 },
  ],

  setup({ get, route, drive, glass, clip, image }) {
    glass(get('marbles'), { map: clip('media/marblerace.mp4') }); glass(get('finance'), { map: image('media/finance-demo.jpg') });
    const letter = get('letter'), car = get('car'), road = route([[-4.4, 1.13], [-3, 1.08], [-0.9, 0.9]]);
    return { update({ t }) { letter.lift = 0.1 + Math.min(1, t * 2.2) * 0.38; drive(car, road, Math.min(1, t * 1.3)); } };
  },
};
