// The plain version. It is written from the same files as the book, so a new page shows up here by itself.
import { PAGES } from './pages/index.js';
import { cut } from './paper.js';

const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(Boolean)); return n; };
const links = (list) => list?.length && el('p', { className: 'links' }, ...list.map(([text, href]) => el('a', { href, textContent: text })));

function entry(f) {
  const more = [...(f.links || [])];
  if (f.media?.youtube) more.unshift(['Watch the video', `https://www.youtube.com/watch?v=${f.media.youtube}`]);
  return el('article', {}, el('h3', { textContent: f.plain || f.title }), f.date && el('p', { className: 'date', textContent: f.date }), el('p', { textContent: f.text }), links(more));
}

for (const page of PAGES) {
  const facts = Object.values(page.facts || {}), mine = facts.filter((f) => f.kind !== 'company'), news = facts.filter((f) => f.kind === 'company').sort((a, b) => (Date.parse(a.date) - Date.parse(b.date)) || 0);
  const piece = page.pieces.find((p) => p.name && p.name === page.emblem) || page.pieces.find((p) => p.type === 'fold') || page.pieces[0];
  const art = el('div', { className: 'art', ariaHidden: 'true' });
  document.querySelector('#chapters').append(el('section', { id: page.id }, art, el('div', {},
    el('p', { className: 'when', textContent: page.years }), el('h2', { textContent: page.place }), el('p', { className: 'story', textContent: page.story }),
    ...mine.map(entry),
    news.length && el('div', { className: 'news' }, el('h3', { textContent: 'Company news' }), el('ul', {}, ...news.map((f) => el('li', {}, el('span', { className: 'date', textContent: f.date }), el('span', {}, f.links?.[0] ? el('a', { href: f.links[0][1], textContent: f.title }) : el('b', { textContent: f.title }), `. ${f.text}`))))),
  )));
  if (piece) cut(piece.art, { ...piece.options, flat: true }, page.season, (size) => Math.min(460 / size[0], 460 / size[1])).then((s) => art.append(s.canvas)).catch(console.error);
}
if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
