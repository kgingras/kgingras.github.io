// Runs only on your own computer. Reads every page and points out mistakes, in the console and in a note on the screen.
import { PAGES } from './pages/index.js';
import { ART } from './art/index.js';
import { SEASONS } from './seasons.js';

export function check(pages = PAGES) {
  const found = [], seen = new Set();
  for (const p of pages) {
    const say = (m) => found.push(`${p.id || 'A page without an id'}: ${m}`), facts = p.facts || {}, names = new Set();
    if (!p.id || !/^[a-z0-9-]+$/.test(p.id)) say('id should be lowercase letters, numbers and dashes');
    if (seen.has(p.id)) say('another page has the same id'); seen.add(p.id);
    for (const k of ['title', 'years', 'place', 'story']) if (!p[k]) say(`${k} is missing`);
    if (p.title && !p.title.includes('|')) say('title needs a | between what goes on the left page and the right page');
    if (p.season && !SEASONS[p.season]) say(`there is no season called "${p.season}"`);
    for (const [k, f] of Object.entries(facts)) {
      if (!f.title || !f.text) say(`card "${k}" needs a title and text`);
      if (!['mine', 'company'].includes(f.kind)) say(`card "${k}" needs kind: 'mine' or 'company'`);
      if ((f.media?.image || f.media?.video) && !f.media.alt) say(`card "${k}" has a picture without alt text`);
    }
    for (const s of p.pieces || []) for (const q of [s, ...(s.stick || [])]) {
      const who = q.name || q.art;
      if (!q.art) say('a piece has no art'); else if (!/[./]/.test(q.art) && !ART[q.art]) say(`there is no cutout called "${q.art}"`);
      if (q.fact && !facts[q.fact]) say(`"${who}" points to a card called "${q.fact}", which is not in facts`);
      if (q.name) { if (names.has(q.name)) say(`two pieces are called "${q.name}"`); names.add(q.name); }
      if (q === s && (Math.abs(s.x || 0) > 5 || Math.abs(s.z || 0) > 2.7)) say(`"${who}" is off the page`);
    }
    if (p.emblem && !names.has(p.emblem)) say(`emblem "${p.emblem}" is not the name of a piece`);
  }
  if (found.length) {
    console.warn(`Page check\n${found.join('\n')}`);
    const note = Object.assign(document.createElement('pre'), { textContent: found.join('\n') });
    note.style.cssText = 'position:fixed;left:16px;top:64px;z-index:20;margin:0;padding:14px 18px;max-width:60ch;white-space:pre-wrap;background:#fbf5e6;color:#a83b37;font:500 15px/1.5 Libre Franklin,sans-serif;box-shadow:0 6px 20px rgba(50,32,24,.3)';
    document.body.append(note);
  }
  return found;
}
