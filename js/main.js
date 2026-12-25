import { Book } from './book.js';
import { PAGES, COVER } from './pages/index.js';

const $ = (s) => document.querySelector(s), html = document.documentElement;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ------------------------------------------------------------ scroll

// The scroll bar is the reader's hand. It is divided into turns (a page moving) and rests (a page lying open).
const TURN = 1, REST = 1.35, COVER_REST = 0.3;
const beats = [{ turn: 0, start: 0, len: COVER_REST }];
PAGES.forEach((p, i) => { const s = beats.at(-1).start + beats.at(-1).len; beats.push({ from: i, start: s, len: TURN }, { turn: i + 1, start: s + TURN, len: p.rest || REST }); });
const total = beats.at(-1).start + beats.at(-1).len;
const unit = () => innerHeight;
const fit = () => { $('#scroll').style.height = `${(total + 1) * 100}vh`; };
const read = () => {
  const y = clamp(scrollY / unit(), 0, total), b = beats.findLast((v) => y >= v.start), k = clamp((y - b.start) / b.len);
  return b.turn === undefined ? { turn: b.from + k * k * (3 - 2 * k), t: k < 0.5 ? 1 : 0, moving: k, beat: b } : { turn: b.turn, t: k, beat: b };
};

let glide = null;
function glideTo(y, ms) {
  if (calm) { scrollTo(0, y * unit()); return; }
  const from = scrollY, to = y * unit(), t0 = performance.now(), length = ms ?? clamp(Math.abs(to - from) / unit() * 520, 700, 2800);
  glide = { from, to, t0, length };
}
const stopGlide = () => (glide = null);
const goTo = (i) => { const b = beats.find((v) => v.turn === i); glideTo(b.start + (i ? 0.02 : 0)); };

// ------------------------------------------------------------ start

let book;
try { book = new Book($('#book'), PAGES, { calm }); } catch (e) { console.error(e); location.replace('read.html'); throw e; }

function safeArea() {
  const small = innerWidth <= 760 || innerHeight <= 560;
  // a phone on its side: the words sit beside the book instead of under it
  if (innerHeight <= 560 && innerWidth > innerHeight) { book.safe = { top: 34, bottom: 10, side: 12, right: innerWidth * 0.37 }; return; }
  book.safe = { top: small ? 88 : 58, bottom: Math.min(innerHeight * 0.42, ($('#caption').offsetHeight || 170) + (small ? 6 : 10)), side: small ? 4 : 30 };
}

let shown = -1;
function showPage(i) {
  if (i === shown) return; shown = i; closeCard();
  const cap = $('#caption'), p = PAGES[i - 1]; cap.classList.add('away');
  document.querySelectorAll('#ribbons a').forEach((a, k) => (k === i - 1 ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  $('#prev').disabled = i === 0; $('#next').disabled = i === PAGES.length;
  if (book.ready) history.replaceState(null, '', i ? `#${p.id}` : location.pathname + location.search);
  setTimeout(() => {
    if (i !== shown) return;
    cap.querySelector('.when').textContent = p ? `${p.years}. ${p.place}` : '';
    cap.querySelector('.story').textContent = p ? p.story : 'Scroll, swipe or select the cover to open.';
    cap.querySelector('.peeks').replaceChildren(...(p ? Object.entries(p.facts || {}).filter(([, f]) => f.label).map(([id, f]) => el('button', { type: 'button', textContent: f.label, onclick: () => openCard(p, id) })) : []));
    cap.classList.remove('away'); safeArea();
  }, calm || i === 0 ? 0 : 230);
}

$('#ribbons').append(...PAGES.map((p, i) => {
  const a = el('a', { href: `#${p.id}`, textContent: p.tab || p.title.split('|')[0] });
  a.onclick = (e) => { e.preventDefault(); goTo(i + 1); }; return a;
}));

// ------------------------------------------------------------ cards

let returnTo = null;
function openCard(page, id, piece) {
  const f = page.facts[id]; if (!f) return;
  const card = $('#card'); returnTo = document.activeElement;
  const kids = [el('span', { className: `kind ${f.kind}`, textContent: [f.kind === 'company' ? 'Company news' : null, f.date].filter(Boolean).join(', ') || '' }), el('h2', { id: 'card-title', textContent: f.title })];
  if (f.media) {
    const m = f.media, fig = el('figure');
    if (m.image) fig.append(el('img', { src: m.image, alt: m.alt || '' }));
    if (m.video) fig.append(el('video', { src: m.video, poster: m.poster || '', muted: true, loop: true, autoplay: !calm, playsInline: true, controls: calm }));
    if (m.youtube) {
      const play = el('button', { type: 'button', ariaLabel: `Play ${f.title}` }); play.innerHTML = '<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2v20l18-10z"/></svg></span>';
      play.onclick = () => fig.replaceChildren(el('iframe', { src: `https://www.youtube-nocookie.com/embed/${m.youtube}?autoplay=1&rel=0`, allow: 'autoplay; encrypted-media; fullscreen', title: f.title })); fig.append(play);
    }
    kids.push(fig);
  }
  kids.push(el('p', { textContent: f.text }));
  if (f.links) kids.push(el('p', { className: 'links' }, ...f.links.map(([t, href]) => el('a', { href, textContent: t, ...(href.startsWith('mailto') ? {} : { target: '_blank', rel: 'noopener' }) }))));
  const shut = el('button', { type: 'button', className: 'shut', ariaLabel: 'Close', onclick: closeCard }); shut.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3l14 14M17 3 3 17"/></svg>'; kids.push(shut);
  card.hidden = true; card.replaceChildren(...kids);
  // sit on the side away from the thing that was tapped
  const right = piece ? piece.x < 0 : true; card.className = right ? 'on-right' : 'on-left';
  void card.offsetWidth; card.hidden = false; card.scrollTop = 0; rustle(0.25);
  if (!piece) shut.focus({ preventScroll: true });
  html.dataset.card = id; cardAt = scrollY;
}
let cardAt = 0;
function closeCard() { const c = $('#card'); if (c.hidden) return; c.hidden = true; delete html.dataset.card; if (c.contains(document.activeElement) || document.activeElement === document.body) returnTo?.focus?.({ preventScroll: true }); }
book.onFact = openCard; book.onEmpty = closeCard; book.onCover = () => goTo(1);

// ------------------------------------------------------------ sound (off until asked for)

let audio = null, sound = false;
function rustle(v = 1) {
  if (!sound) return;
  audio ||= new AudioContext(); audio.resume();
  const len = 0.5, b = audio.createBuffer(1, audio.sampleRate * len, audio.sampleRate), d = b.getChannelData(0); let q = 0;
  for (let i = 0; i < d.length; i++) { const t = i / d.length; q += ((Math.random() * 2 - 1) - q) * 0.55; d[i] = q * Math.sin(Math.PI * t) ** 1.5 * (0.45 + 0.55 * Math.sin(t * 46 + Math.sin(t * 17) * 3)); }
  const s = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain(); s.buffer = b; s.playbackRate.value = 0.85 + Math.random() * 0.3; f.type = 'bandpass'; f.frequency.value = 2300; f.Q.value = 0.5; g.gain.value = 0.34 * v;
  s.connect(f).connect(g).connect(audio.destination); s.start();
}
$('#sound').onclick = (e) => { sound = !sound; e.target.textContent = sound ? 'Sound on' : 'Sound off'; e.target.setAttribute('aria-pressed', sound); rustle(0.6); };

// ------------------------------------------------------------ reading

let turn = 0, t = 0, quiet = 0, lastPage = 0;
for (const ev of ['wheel', 'touchstart', 'keydown']) addEventListener(ev, stopGlide, { passive: true });
addEventListener('scroll', () => { quiet = performance.now(); if (!$('#card').hidden && Math.abs(scrollY - cardAt) > 160) closeCard(); }, { passive: true });
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeCard();
  if (e.target.closest?.('#card, input')) return;
  const at = Math.round(read().turn);
  if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); goTo(Math.min(PAGES.length, at + 1)); }
  if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); goTo(Math.max(0, at - 1)); }
});
$('#next').onclick = () => goTo(Math.min(PAGES.length, Math.round(read().turn) + 1)); $('#prev').onclick = () => goTo(Math.max(0, Math.round(read().turn) - 1));
// swipe sideways to turn. A phone shows one page at a time, so there each half of the book is a stop of its own.
const stops = () => beats.filter((b) => b.turn !== undefined).flatMap((b) => (b.turn && book.portrait ? [b.start + 0.03, b.start + b.len * 0.92] : [b.start + (b.turn ? 0.02 : 0)]));
function swipe(dir) { const y = scrollY / unit(), all = stops(), to = dir > 0 ? all.find((s) => s > y + 0.12) : all.findLast((s) => s < y - 0.12); if (to !== undefined) glideTo(to); }
let finger = null;
$('#book').addEventListener('touchstart', (e) => (finger = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null), { passive: true });
$('#book').addEventListener('touchend', (e) => { if (!finger || book.dragging) return; const p = e.changedTouches[0], dx = p.clientX - finger.x, dy = p.clientY - finger.y; finger = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.6) swipe(dx < 0 ? 1 : -1); }, { passive: true });
$('.name').onclick = (e) => { e.preventDefault(); goTo(0); };
addEventListener('resize', () => { const r = read(); fit(); safeArea(); glide = null; const k = r.moving ?? r.t; scrollTo(0, (r.beat.start + r.beat.len * k) * unit()); });

function frame(now) {
  requestAnimationFrame(frame);
  if (glide) { const k = clamp((now - glide.t0) / glide.length), s = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; scrollTo(0, glide.from + (glide.to - glide.from) * s); if (k >= 1) glide = null; }
  const r = read();
  // a page let go halfway falls to the nearer side
  if (r.moving > 0.015 && r.moving < 0.985 && !glide && now - quiet > 260 && !book.touching) glideTo(r.moving > 0.42 ? r.beat.start + r.beat.len + 0.01 : r.beat.start - 0.01, 750);
  const goal = calm ? Math.round(r.turn) : r.turn, ease = calm ? 1 : 0.14;
  turn += (goal - turn) * ease; if (Math.abs(goal - turn) < 0.0004) turn = goal;
  t += (r.t - t) * (Math.abs(r.t - t) > 0.6 ? 1 : ease);
  book.turn = turn; book.t = t; book.intro = (book.intro || 0) * 0.965;
  const page = Math.round(turn);
  if (page !== lastPage) { lastPage = page; rustle(); book.tend(Math.max(0, page - 1)); }
  // the words step aside while a page is in the air
  const air = Math.abs(turn - page); $('#caption').style.setProperty('--words', clamp(1.15 - air * 9).toFixed(3)); $('#caption').classList.toggle('turning', air > 0.08);
  showPage(page); book.tick();
}
addEventListener('touchstart', () => (book.touching = true), { passive: true });
for (const ev of ['touchend', 'touchcancel']) addEventListener(ev, () => { book.touching = false; quiet = performance.now(); }, { passive: true });

(async () => {
  history.scrollRestoration = 'manual'; fit();
  await Promise.all(['400 40px "Libre Caslon Text"', 'italic 400 40px "Libre Caslon Text"', '400 20px "Libre Franklin"', '500 20px "Libre Franklin"', '700 20px "Libre Franklin"'].map((f) => document.fonts.load(f)));
  const want = PAGES.findIndex((p) => `#${p.id}` === location.hash) + 1;
  showPage(want); book.hurry = true;
  await book.dressCover(COVER);
  await book.spreads[Math.max(0, want - 1)].load();
  book.hurry = false; safeArea();
  if (want) { scrollTo(0, (beats.find((b) => b.turn === want).start + 0.02) * unit()); turn = want; } else { scrollTo(0, 0); }
  book.intro = calm ? 0 : 1; lastPage = Math.round(turn); book.tend(Math.max(0, want - 1));
  requestAnimationFrame((n) => { book.timer = performance.now(); frame(n); book.ready = true; $('#loading').classList.add('done'); html.dataset.ready = '1'; });
})();

if (['localhost', '127.0.0.1'].includes(location.hostname)) import('./check.js').then((m) => m.check());

// handy in the console while writing a page
window.book = book; window.goTo = goTo;
