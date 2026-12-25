// A blank page. Copy this file, rename it, add it to index.js, and change what you see.
// Every option is explained in README.md, next to this file. Every cutout is shown at /art.html.
export default {
  id: 'new-page',                 // goes in the address bar: kgingras.github.io/#new-page
  title: 'A new page|2027',       // printed on the paper: left page | right page
  tab: 'New page',                // short name for the index tab
  years: '2027',
  place: 'Somewhere, Michigan',
  season: 'autumn',               // spring, summer, autumn, winter, dusk or night
  story: 'Two or three plain sentences: where I was and what I worked on.',
  emblem: 'car',                  // which piece stands for this chapter on the Quick read page

  // What the cards say. A label makes a button under the story. Without one, it opens only from a cutout.
  facts: {
    work: {
      label: 'The work', kind: 'mine', date: '2027', title: 'What I made',
      text: 'What it was, and why it mattered.',
      links: [['Read more', 'https://example.com']],
      // media: { image: 'media/picture.jpg', alt: 'What the picture shows' },   or { video: 'media/clip.mp4' }, or { youtube: 'video id' }
    },
    news: { kind: 'company', date: 'May 2027', title: 'Something the company did', text: 'Kept apart from my own work.' },
  },

  // Printed flat on the paper.
  prints: [
    { patch: [[-4.6, -2.3], [4.6, -2.3], [4.6, 1.5], [0, 1.6], [-4.6, 1.5]], color: '#c3bb8e', pattern: 'lines' },
    { road: [[-5.4, 0.9], [-2, 0.7], [2, 0.9], [5.4, 0.7]], width: 0.5 },
  ],

  // Cut out and stood up. x: -5 left edge, 0 fold, 5 right edge. z: -2.7 back, 2.7 front.
  pieces: [
    { type: 'fold', art: 'hills', z: -1.4, height: 2.2 },
    { art: 'tree', x: -3.6, z: -1.2, height: 2.6, turn: 8 },
    { art: 'sign', options: { text: ['A new job', 'What I do there', '2027'] }, x: -2, z: 0, height: 1.2, turn: 6, fact: 'work' },
    { art: 'flag', options: { text: ['News', '2027'] }, x: 2.8, z: -0.1, height: 1.3, fact: 'news' },
    // { name: 'work', art: 'screen', x: 2.2, z: 0.4, height: 1.4, turn: -8, fact: 'work' },   a monitor; setup can put a picture or clip on it
    { name: 'car', art: 'redCar', x: -3, z: 0.8, height: 0.52 },
  ],

  // Optional. What moves. t runs from 0 to 1 as the reader scrolls through the page.
  setup({ get, route, drive /*, glass, image, clip */ }) {
    // glass(get('work'), { map: image('media/picture.jpg') });   or clip('media/film.mp4')
    const car = get('car'), road = route([[-4, 0.8], [-2, 0.7], [2, 0.9], [4, 0.75]]);
    return { update({ t }) { drive(car, road, t); } };
  },
};
