export default {
  id: 'graduation',
  title: 'Ann Arbor|2016',
  tab: 'Michigan',
  years: '2016',
  place: 'University of Michigan, Ann Arbor',
  season: 'spring',
  story: 'I studied computer science at the University of Michigan and concentrated on game programming. Interactive 3D has been part of my work ever since.',

  facts: {
    degree: {
      label: 'The degree', kind: 'mine', date: '2016', title: 'Bachelor’s in computer science',
      text: 'University of Michigan, with a focus on game programming. Coursework covered data structures, operating systems, security and databases. Outside class I made games with Wolverine Soft, the student studio, and competed at MHacks.',
    },
    wizardball: {
      label: 'WizardBall', kind: 'mine', date: 'Fall 2015', title: 'WizardBall',
      text: 'A twin-stick sports game where wizards use giant spectral hands to throw the ball, and each other, around the pitch. Built in Unity with Team Beetleborg. I designed the forest stage.',
      media: { youtube: '9yQ9mQQl8C8', image: 'media/wizardball.jpg', alt: 'WizardBall being played on the forest stage' },
    },
    membranome: {
      label: 'Membranome', kind: 'mine', date: 'Summer 2015', title: 'Named in Nucleic Acids Research',
      text: 'I spent a summer programming for the College of Pharmacy: SQL for the Membranome protein database, C++ to check more than 6,000 proteins against other prediction tools, and the CellPM website. The authors of the Membranome paper thanked me by name for help with data analysis.',
      links: [['Read the paper', 'https://doi.org/10.1093/nar/gkw712']],
    },
    bubble: {
      label: 'Bubble', kind: 'mine', date: 'Student project', title: 'Bubble',
      text: 'A bubble-popping game for children with autism, set in a knitted structure made by architecture students. Built with Unity and Kinect. I worked on the game, its interface and its mechanics.',
      media: { image: 'media/bubble.jpg', alt: 'Inside the knitted Bubble structure' },
    },
  },

  prints: [
    { patch: [[-5.2, -2.6], [5.2, -2.6], [5.2, 1.52], [0, 1.6], [-5.2, 1.52]], color: '#adb99a', pattern: 'lines' },
    { road: [[0.5, -1.2], [0.55, 0.0], [-0.5, 0.85], [-2.4, 1.14], [-5.4, 1.1]], width: 0.46 },
    { road: [[-0.5, 0.85], [1.4, 1.16], [5.4, 1.04]], width: 0.46 },
  ],

  pieces: [
    { type: 'fold', art: 'hall', z: -1.05, height: 2.05, angle: 70, fact: 'degree' },
    { art: 'bellTower', x: -2.7, z: -1.6, height: 3.2, turn: 6, fact: 'degree' },
    { art: 'tree', x: 3.55, z: -1.55, height: 2.9, turn: -8 },
    { art: 'tree', options: { seed: 5 }, x: -4.05, z: -1.2, height: 2.35, turn: 10 },
    { art: 'bush', x: 2.3, z: -1.35, height: 0.75 }, { art: 'bush', options: { seed: 2 }, x: -1.75, z: -1.3, height: 0.7 },
    { art: 'sign', options: { text: ['University of Michigan', 'B.S. Computer Science', '2016'] }, x: 1.55, z: 0.42, height: 0.92, turn: -6, fact: 'degree' },
    { art: 'journal', x: -2.35, z: 0.3, height: 0.98, turn: 8, fact: 'membranome' },
    { name: 'game', art: 'screen', x: 3.6, z: 0.2, height: 1.42, turn: -9, fact: 'wizardball' },
    { name: 'cap1', art: 'gradCap', x: -0.95, z: -0.35, height: 0.42, lift: 2.1, turn: 8, fact: 'degree' },
    { name: 'cap2', art: 'gradCap', x: 0.5, z: -0.5, height: 0.4, lift: 2.55, turn: -10, fact: 'degree' },
    { name: 'cap3', art: 'gradCap', x: 1.65, z: -0.7, height: 0.36, lift: 2.2, turn: 4, fact: 'degree' },
    { name: 'car', art: 'redCar', x: 0.2, z: 1.0, height: 0.5 },
  ],

  setup({ get, route, drive, calm, glass, image }) {
    glass(get('game'), { map: image('media/wizardball.jpg') });
    const caps = [1, 2, 3].map((i) => get(`cap${i}`)), home = caps.map((c) => c.lift), car = get('car');
    const road = route([[-3.4, 1.12], [-2.4, 1.14], [-0.5, 0.92], [1.4, 1.14], [4.1, 1.05]]);
    return {
      update({ t, time }) {
        drive(car, road, 0.12 + t * 0.8);
        if (!calm) caps.forEach((c, i) => { c.lift = home[i] + Math.sin(time * 0.8 + i * 2) * 0.04; c.roll = Math.sin(time * 0.6 + i) * 3; });
      },
    };
  },
};
