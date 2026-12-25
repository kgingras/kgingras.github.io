// The book on the desk: leaves, camera, light, weather and pointer handling.
import { THREE, V, Piece, Thread, clamp, smoothstep, quality, cardTexture } from './popup.js';
import { paintPage, paintCover } from './page-paper.js';
import { SEASONS } from './seasons.js';
import { smooth, rng, Painter } from './ink.js';
import { W, D } from './size.js';

const lerp = (a, b, t) => a + (b - a) * t;
const pause = () => new Promise((ok) => setTimeout(ok, 0));

// ------------------------------------------------------------ one spread

class Spread {
  constructor(page, index, book) {
    Object.assign(this, { page, index, book, season: page.season || 'spring', pieces: [], names: {}, scraps: {}, hits: [], threads: [], extras: [], clips: [], state: 'empty', group: new THREE.Group() });
    this.calm = book.calm;
    book.scene.add(this.group);
  }

  // Everything a page script may use. See pages/README.md.
  get api() {
    return {
      THREE, page: this.page, season: this.season, group: this.group, calm: this.calm,
      get: (n) => this.names[n] || this.scraps[n],
      pieces: this.pieces,
      open: (fact) => this.book.onFact(this.page, fact),
      add: (obj) => { this.group.add(obj); this.extras.push(obj); return obj; },
      thread: (a, b, o) => { const t = new Thread(a, b, o); this.threads.push(t); this.group.add(t.mesh); return t; },
      // moves a vehicle along a route and rolls its wheels
      drive: (piece, route, s) => {
        const p = route.at(s); piece.x = p.x; piece.z = p.z; piece.turn = p.turn + 180;
        piece.wheels?.forEach((w) => (w.rotation.z = ((s * route.length) / 0.16) * w.userData.side));
      },
      // tinted glass in a drawing that has a hole in it
      glass: (piece, { color = '#7fd6dd', opacity = 0.2, map = null } = {}) => {
        const [x, y, w, h] = piece.def.hole, k = piece.unit, m = new THREE.Mesh(new THREE.PlaneGeometry(w * k, h * k), new THREE.MeshBasicMaterial({ color: map ? '#ffffff' : color, map, transparent: true, opacity: map ? 1 : opacity, depthWrite: false }));
        m.position.set((x + w / 2 - piece.size[0] / 2) * k, (piece.size[1] - y - h / 2) * k + piece.lift, 0); piece.group.add(m);
        m.userData.piece = piece; this.hits.push(m); return m; // the glass can be tapped and dragged like the rest of the piece
      },
      // a picture you draw yourself: draw(painter, width, height)
      picture: (w, h, draw) => { const cv = Object.assign(document.createElement('canvas'), { width: w * 2, height: h * 2 }), c = cv.getContext('2d'); c.scale(2, 2); draw(new Painter(c, 2, 3), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; },
      // a picture file
      image: (src) => { const t = new THREE.TextureLoader().load(src); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = quality.aniso; return t; },
      // a looping silent clip, played only while its page is open
      clip: (src) => { const v = Object.assign(document.createElement('video'), { src, muted: true, loop: true, playsInline: true, preload: 'auto' }); const t = new THREE.VideoTexture(v); t.colorSpace = THREE.SRGBColorSpace; this.clips.push(v); return t; },
      // a smooth route across the pages. at(0..1) gives x, z and the direction of travel in degrees
      route: (pts, loop = false) => {
        const big = smooth(pts.map(([x, z]) => [x * 100, z * 100]), loop); if (loop) big.push(big[0]);
        const len = [0]; for (let i = 1; i < big.length; i++) len.push(len[i - 1] + Math.hypot(big[i][0] - big[i - 1][0], big[i][1] - big[i - 1][1]));
        const total = len.at(-1);
        const pos = (d) => { d = clamp(d, 0, total); let lo = 0, hi = len.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; len[m] <= d ? (lo = m) : (hi = m); } const t = (d - len[lo]) / (len[hi] - len[lo] || 1); return [lerp(big[lo][0], big[hi][0], t) / 100, lerp(big[lo][1], big[hi][1], t) / 100]; };
        return { length: total / 100, at: (s) => { const d = (loop ? ((s % 1) + 1) % 1 : clamp(s)) * total, a = pos(loop ? d : d - 8), b = pos(d + 8), p = pos(d); return { x: p[0], z: p[1], turn: (Math.atan2(-(b[1] - a[1]), b[0] - a[0]) * 180) / Math.PI }; } };
      },
    };
  }

  async load() {
    if (this.state !== 'empty') return;
    this.state = 'loading';
    const { page } = this, mine = (this.ticket = Symbol());
    const U = quality.pageU, narrow = innerWidth < innerHeight * 0.95, specs = [...(page.pieces || [])], [a, b] = (page.title || '').split('|'); // "Name|2016" prints one half on each page
    this.left = paintPage({ side: 'left', title: a, season: this.season, prints: page.prints, seed: 3 + this.index * 7, U, narrow }); await pause();
    this.right = paintPage({ side: 'right', title: b, season: this.season, prints: page.prints, seed: 4 + this.index * 7, U, narrow }); await pause();
    if (this.ticket !== mine) return;
    this.book.setPaper(this.index, 'left', this.left); this.book.setPaper(this.index, 'right', this.right);
    for (const spec of specs) {
      const piece = new Piece(spec, this);
      this.pieces.push(piece); if (spec.name) this.names[spec.name] = piece;
      this.group.add(...piece.groups());
      try { await piece.build(); } catch (err) { console.error(`Page "${page.id}":`, err); }
      if (this.ticket !== mine) return;
      if (!this.book.hurry) await pause();
    }
    this.script = page.setup?.(this.api) || {};
    this.state = 'ready';
    this.book.onReady?.(this.index);
  }

  unload() {
    if (this.state === 'empty') return;
    this.ticket = null; this.script?.dispose?.(); this.script = null;
    this.clips.forEach((v) => { v.pause(); v.removeAttribute('src'); v.load(); }); this.clips = [];
    this.pieces.forEach((p) => p.dispose()); this.threads.forEach((t) => t.dispose());
    this.extras.forEach((o) => { o.traverse((c) => { c.geometry?.dispose(); c.material?.dispose?.(); }); o.removeFromParent(); });
    this.pieces = []; this.threads = []; this.extras = []; this.hits = []; this.names = {}; this.scraps = {};
    this.book.setPaper(this.index, 'left', null); this.book.setPaper(this.index, 'right', null);
    this.state = 'empty';
  }

  update(f, e, t, dt, time) {
    this.group.visible = e > 0.015;
    this.clips.forEach((v) => (e > 0.5 && !this.calm ? v.paused && v.play().catch(() => {}) : !v.paused && v.pause()));
    if (e > 0.015 && this.script?.update) this.script.update({ t, open: e, dt, time });
    this.pieces.forEach((p) => p.update(f, e, dt, time));
    this.threads.forEach((th) => th.update(e > 0.6));
  }
}

// ------------------------------------------------------------ the book

export class Book {
  constructor(canvas, pages, { calm = false } = {}) {
    Object.assign(this, { canvas, pages, calm, n: pages.length, turn: 0, t: 0, pointer: { x: 0, y: 0, sx: 0, sy: 0 }, onFact() {}, safe: { top: 60, bottom: 190, side: 24 } });
    const dpr = Math.min(window.devicePixelRatio || 1, 2), small = Math.min(innerWidth, innerHeight) < 600;
    this.small = small;
    Object.assign(quality, { ppu: small ? 130 : 110 + dpr * 60, pageU: small ? 150 : 140 + dpr * 40, max: small ? 1280 : 2048 });
    const r = (this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }));
    r.setPixelRatio(small ? Math.min(dpr, 1.75) : Math.max(dpr, 1.5)); // a little oversampling keeps the cut edges clean
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    quality.aniso = Math.min(8, r.capabilities.getMaxAnisotropy());
    const scene = (this.scene = new THREE.Scene()); scene.background = new THREE.Color('#e6e3da');
    this.camera = new THREE.PerspectiveCamera(26, 1, 1, 80);
    this.sun = new THREE.DirectionalLight('#fff', 2); this.sun.position.set(-4.6, 8.4, 9.4); this.sun.castShadow = true;
    this.sun.shadow.mapSize.setScalar(small ? 1024 : 2048); Object.assign(this.sun.shadow.camera, { left: -8, right: 8, top: 7.5, bottom: -6, near: 2, far: 30 });
    this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.025; this.sun.shadow.radius = 5;
    this.sky = new THREE.HemisphereLight('#fff', '#e9d9c4', 1.7); scene.add(this.sun, this.sky);
    const desk = new THREE.Mesh(new THREE.PlaneGeometry(90, 90).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: '#2a1c1c', opacity: 0.3 })); desk.receiveShadow = true; scene.add(desk);
    this.buildLeaves(); this.buildWeather();
    this.spreads = pages.map((p, i) => new Spread(p, i, this));
    this.timer = performance.now(); this.time = 0;
    this.bindPointer(); this.resize();
    addEventListener('resize', () => this.resize());
  }

  buildLeaves() {
    this.thick = Math.min(0.05, 0.46 / (this.n + 1)); this.rise = this.thick * (this.n + 1);
    const board = new THREE.MeshLambertMaterial({ color: '#efe2c6' });
    const plane = (flip) => {
      const g = new THREE.PlaneGeometry(W, D).rotateX(-Math.PI / 2).translate(W / 2, 0, 0);
      if (flip) { g.rotateX(Math.PI); }
      return g;
    };
    this.leaves = [];
    for (let k = 0; k <= this.n; k++) {
      const g = new THREE.Group(), t = this.thick * 0.72, edge = k === 0 || k === this.n;
      const body = new THREE.Mesh(new THREE.BoxGeometry(W + (edge ? 0.1 : 0), t, D + (edge ? 0.14 : 0)).translate(W / 2 + (edge ? 0.05 : 0), 0, 0), edge ? new THREE.MeshLambertMaterial({ color: '#1a2c2f' }) : board);
      body.castShadow = body.receiveShadow = true; g.add(body);
      const face = (flip) => {
        const m = new THREE.Mesh(plane(flip), new THREE.MeshLambertMaterial({ color: SEASONS.spring.page }));
        m.position.y = (flip ? -1 : 1) * (t / 2 + 0.003); m.receiveShadow = true; g.add(m); return m;
      };
      // front is the right-hand page of the spread before, back is the left-hand page of the spread after
      this.leaves.push({ group: g, front: face(false), back: face(true), angle: 0 }); this.scene.add(g);
    }
    this.leaves.at(-1).back.visible = false;
    this.spine = new THREE.Mesh(new THREE.BoxGeometry(1, 1, D + 0.1), new THREE.MeshLambertMaterial({ color: '#16272a' })); this.spine.castShadow = this.spine.receiveShadow = true; this.scene.add(this.spine);
    this.pages.forEach((p, i) => { this.setPaper(i, 'left', null); this.setPaper(i, 'right', null); });
  }

  async dressCover(cover) {
    const c = paintCover({ ...cover, U: quality.pageU }), front = this.leaves[0].front;
    this.paper(front, c, false);
    // blossoms and a car glued to the cover, each on its own little foam pad
    for (const s of cover.scraps || []) {
      const t = await cardTexture(s.art, s.options, 'spring', s.height), k = s.height / t.sheet.size[1], w = t.sheet.canvas.width, h = t.sheet.canvas.height;
      const g = new THREE.PlaneGeometry((s.height * w) / h, s.height * 1.02), mat = new THREE.MeshLambertMaterial({ map: t.tex, alphaTest: 0.5, alphaToCoverage: true });
      const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true;
      m.rotation.set(-Math.PI / 2, 0, ((s.rotate || 0) * Math.PI) / 180); m.position.set(s.x, this.thick * 0.36 + 0.02 + (s.lift || 0.06), s.z); this.leaves[0].group.add(m);
      (this.coverScraps ||= []).push(m);
    }
  }

  paper(mesh, canvas, mirrored) {
    const m = mesh.material; m.map?.dispose();
    if (!canvas) { m.map = null; m.needsUpdate = true; return; }
    const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = quality.aniso;
    if (mirrored) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(-1, -1); t.offset.set(1, 1); }
    m.color.set('#ffffff'); m.map = t; m.needsUpdate = true;
  }
  setPaper(i, side, canvas) {
    const mesh = side === 'left' ? this.leaves[i].back : this.leaves[i + 1].front;
    if (!canvas) mesh.material.color.set(SEASONS[this.pages[i].season || 'spring'].page);
    this.paper(mesh, canvas, side === 'left');
  }

  buildWeather() {
    const n = this.small ? 14 : 24, r = rng(5), shape = new THREE.Shape(); shape.moveTo(0, -0.5); shape.bezierCurveTo(0.42, -0.2, 0.36, 0.34, 0, 0.5); shape.bezierCurveTo(-0.36, 0.34, -0.42, -0.2, 0, -0.5);
    this.flakes = new THREE.InstancedMesh(new THREE.ShapeGeometry(shape, 5), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, transparent: true }), n);
    this.flakes.frustumCulled = false; this.flakes.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3);
    this.motes = Array.from({ length: n }, () => ({ x: (r() - 0.5) * 17, y: r(), z: (r() - 0.62) * 9, s: 0.5 + r(), p: r() * 6.3, c: r() }));
    this.scene.add(this.flakes);
  }
  updateWeather(kind, dim, dt) {
    const colors = { petal: ['#dba9a3', '#ead0ca', '#c98d89'], leaf: ['#a8652f', '#8a4226', '#b98d43'], snow: ['#ffffff', '#f4f9fc', '#ffffff'], firefly: ['#ffe9a0', '#ffd76a', '#fff6cf'], dust: ['#fff3cf', '#ffe7ae', '#fffaf0'] }[kind] || ['#fff'];
    if (this.kind !== kind) { this.kind = kind; const c = new THREE.Color(); this.motes.forEach((m, i) => { c.set(colors[(m.c * colors.length) | 0]); this.flakes.setColorAt(i, c); }); this.flakes.instanceColor.needsUpdate = true; this.flakes.material.emissive.set(kind === 'firefly' ? '#d8a840' : '#000000'); }
    this.flakes.material.opacity = dim; this.flakes.visible = dim > 0.02 && !this.calm;
    if (!this.flakes.visible) return;
    const o = (this.dummy ||= new THREE.Object3D()), t = this.time, size = { petal: 0.1, leaf: 0.14, snow: 0.09, firefly: 0.07, dust: 0.04 }[kind] || 0.1, up = kind === 'firefly' || kind === 'dust';
    this.motes.forEach((m, i) => {
      m.y += dt * (up ? 0.018 : -0.05) * m.s; if (m.y < 0) m.y += 1; if (m.y > 1) m.y -= 1;
      const y = 0.06 + m.y * 7.5;
      o.position.set(m.x + Math.sin(t * 0.5 * m.s + m.p) * 0.7, y, m.z + Math.cos(t * 0.4 * m.s + m.p) * 0.4);
      o.rotation.set(t * m.s * (kind === 'snow' ? 0.2 : 0.9) + m.p, t * 0.5 * m.s, m.p);
      const blink = kind === 'firefly' ? 0.4 + 0.6 * Math.max(0, Math.sin(t * 1.6 * m.s + m.p)) : 1;
      o.scale.setScalar(size * (0.7 + m.s * 0.5) * blink * Math.min(1, m.y * 14, (1 - m.y) * 8)); o.updateMatrix(); this.flakes.setMatrixAt(i, o.matrix);
    });
    this.flakes.instanceMatrix.needsUpdate = true;
  }

  // ---------------------------------------------------------- pointer

  bindPointer() {
    const el = this.canvas, ray = new THREE.Raycaster(), nd = new THREE.Vector2();
    const aim = (e) => { const b = el.getBoundingClientRect(); nd.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); ray.setFromCamera(nd, this.camera); };
    const pick = (e) => {
      aim(e); const s = this.current; if (!s) return null;
      const list = [...s.hits]; if (this.turn < 0.05) list.push(this.leaves[0].front);
      const hit = ray.intersectObjects(list, false).find((h) => !h.object.userData.solid || h.object.userData.solid(h.uv.x, h.uv.y));
      if (!hit) return null;
      if (hit.object === this.leaves[0].front) return { cover: true };
      const piece = hit.object.userData.piece; return { piece, fact: hit.object.userData.fact || piece.fact, point: hit.point };
    };
    const live = (h) => h && (h.cover || h.fact || h.piece?.tap || h.piece?.drag);
    const ground = (e) => { aim(e); const y = this.rise, d = (y - ray.ray.origin.y) / ray.ray.direction.y; return { x: ray.ray.origin.x + ray.ray.direction.x * d, z: ray.ray.origin.z + ray.ray.direction.z * d }; };
    let down = null;
    addEventListener('pointermove', (e) => {
      this.pointer.x = (e.clientX / innerWidth) * 2 - 1; this.pointer.y = (e.clientY / innerHeight) * 2 - 1;
      if (down?.piece?.drag) { const g = ground(e); this.dragging = true; down.piece.drag({ x: g.x, z: g.z, dx: g.x - down.last.x, dz: g.z - down.last.z, phase: 'move' }); down.last = g; return; }
      if (e.target !== el || e.pointerType === 'touch') return;
      const h = pick(e), on = live(h) ? h : null, p = on?.piece || null;
      if (this.hover !== p) { this.hover?.glow(0); this.hover = p; p?.glow(1); }
      el.style.cursor = p?.drag ? 'grab' : on ? 'pointer' : ''; this.onHover?.(on, e);
    });
    el.addEventListener('pointerdown', (e) => { const h = pick(e); down = { ...h, x: e.clientX, y: e.clientY, last: ground(e) }; if (h?.piece?.drag) { el.setPointerCapture(e.pointerId); el.style.cursor = 'grabbing'; h.piece.drag({ ...down.last, dx: 0, dz: 0, phase: 'start' }); } });
    const up = (e) => {
      if (!down) return; const d = down; down = null; setTimeout(() => (this.dragging = false)); el.style.cursor = '';
      const still = Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8;
      if (d.piece?.drag) d.piece.drag({ ...d.last, dx: 0, dz: 0, phase: 'end', tap: still });
      if (!still || e.type === 'pointercancel') return;
      if (d.cover) this.onCover?.(); else { d.piece?.tap?.(d.point); if (d.fact) this.onFact(this.current.page, d.fact, d.piece); else if (!live(d)) this.onEmpty?.(); }
    };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  }

  // ---------------------------------------------------------- camera

  resize() {
    const w = innerWidth, h = innerHeight; this.vw = w; this.vh = h;
    this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.portrait = w / h < 0.95;
  }

  // Finds the distance at which the given points fill the safe part of the window, whatever its shape.
  frame(points, yaw, pitch, look, lift = 0) {
    const c = this.camera, dir = V(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    const { top, side, right = side } = this.safe, bottom = lerp(this.safe.bottom, Math.min(this.safe.bottom, 70), lift), sw = ((this.vw - side - right) / this.vw) * 2, sh = ((this.vh - top - bottom) / this.vh) * 2;
    let lo = 6, hi = 70, box;
    c.updateProjectionMatrix();
    for (let i = 0; i < 16; i++) {
      const d = (lo + hi) / 2; c.position.copy(look).addScaledVector(dir, d); c.lookAt(look); c.updateMatrixWorld();
      box = [9, -9, 9, -9];
      for (const p of points) { const q = V().copy(p).project(c); box[0] = Math.min(box[0], q.x); box[1] = Math.max(box[1], q.x); box[2] = Math.min(box[2], q.y); box[3] = Math.max(box[3], q.y); }
      box[1] - box[0] > sw || box[3] - box[2] > sh ? (lo = d) : (hi = d);
    }
    const cy = 1 - (top / this.vh) * 2 - sh / 2, cx = (side - right) / this.vw;
    return { dir, dist: hi, sx: cx - (box[0] + box[1]) / 2, sy: cy - (box[2] + box[3]) / 2 };
  }

  placeCamera(turnAmount) {
    const open = clamp(this.turn), p = this.pointer, k = this.calm ? 0 : 1;
    p.sx += (p.x - p.sx) * 0.05; p.sy += (p.y - p.sy) * 0.05;
    const i = clamp(Math.round(this.turn) - 1, 0, this.n - 1), view = this.pages[i].camera || {};
    const yaw = (p.sx * 0.075 + (view.yaw || 0)) * k, pitch = (((view.pitch || 33) + (this.portrait ? 9 : 0)) * Math.PI) / 180 + lerp(0.36, 0, open) - p.sy * 0.035 * k;
    const y = this.rise, pts = [], lift = Math.sin(clamp(turnAmount) * Math.PI), tall = lerp(view.tall || 3.5, 2.6, lift);
    let look;
    if (this.portrait) {
      // on a phone, show one page and drift across to the other as you scroll
      const pan = smoothstep(0.12, 0.88, this.t), cx = lerp(2.5, lerp(-2.45, 2.45, pan), open);
      look = V(cx, y, 0); for (const dx of [-2.75, 2.75]) pts.push(V(cx + dx, y, 2.8), V(cx + dx, y, -2.8), V(cx + dx * 0.8, lerp(0.4, tall, open), -1));
    } else {
      const cx = lerp(2.5, 0, open), half = lerp(2.9, 5.15, open);
      look = V(cx, y, 0); for (const s of [-1, 1]) pts.push(V(cx + s * half, y, 2.8), V(cx + s * half, 0, 2.85), V(cx + s * half * 0.72, lerp(0.5, tall, open), -1.2), V(cx + s * half, y, -2.8));
    }
    // keep the page that is in the air inside the window, and use the space the caption leaves
    if (lift > 0.001) { const a = this.leaves[Math.floor(this.turn)].angle, r = this.portrait ? 3.6 : 5.3; for (const z of [-2.7, 2.7]) pts.push(V(Math.cos(a) * r, y + Math.sin(a) * r, z)); }
    const f = this.frame(pts, yaw, pitch, look, lift);
    const dist = f.dist * (1 + (this.intro || 0) * 0.35);
    const c = this.camera; c.position.copy(look).addScaledVector(f.dir, dist); c.lookAt(look); c.updateProjectionMatrix();
    c.projectionMatrix.elements[8] = -f.sx; c.projectionMatrix.elements[9] = -f.sy; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
  }

  // ---------------------------------------------------------- every frame

  tick() {
    const now = performance.now(), gap = now - this.timer, dt = Math.min(0.034, gap / 1000); this.timer = now; this.time += dt; this.pace(gap);
    const { n, turn, thick, rise } = this, i = Math.floor(clamp(turn, 0, n - 1e-6)), part = turn - i;
    const closed = 1 - smoothstep(0, 1, turn), hingeY = rise;
    this.leaves.forEach((l, k) => {
      const turned = clamp(turn - k), ease = turned;
      const rest = thick * (n - k + 0.5), over = thick * (k + 0.5);
      // lying leaves lean down from the hinge to the pile beneath them; a closed book is simply a stack
      const right = lerp(Math.asin((rest - hingeY) / W), 0, closed), left = Math.PI - Math.asin((over - hingeY) / W);
      l.angle = lerp(right, left, ease); l.group.rotation.z = l.angle;
      l.group.position.set(0, lerp(hingeY - thick * 0.4, rest, closed) - (k > turn ? (k - turn) * 0.004 : (turn - k) * 0.004) * (1 - closed), 0);
      l.group.visible = k === n || k === 0 || Math.abs(k - turn) < 7;
    });
    const sw = lerp(0.62, 0.1, closed), shh = lerp(thick, rise, closed);
    this.spine.scale.set(sw, shh, 1); this.spine.position.set(lerp(0, -0.03, closed), lerp(thick * 0.5, rise / 2, closed), 0);
    this.spreads.forEach((s, k) => {
      const L = this.leaves[k].angle, R = this.leaves[k + 1].angle, theta = L - R, near = Math.abs(turn - 1 - k) < 1.02;
      if (!near || s.state === 'empty') { s.group.visible = false; s.clips.forEach((v) => !v.paused && v.pause()); return; }
      const dir = (a) => V(Math.cos(a), Math.sin(a), 0), nor = (a) => V(-Math.sin(a), Math.cos(a), 0), mid = (L + R) / 2;
      const skin = thick * 0.36 + 0.003, oR = this.leaves[k + 1].group.position.clone().addScaledVector(nor(R), skin), oL = this.leaves[k].group.position.clone().addScaledVector(nor(L), -skin);
      const f = { hinge: oL.clone().add(oR).multiplyScalar(0.5), oR, oL, uR: dir(R), nR: nor(R), uL: dir(L).negate(), nL: nor(L).negate(), mid: dir(mid), theta };
      s.update(f, clamp(theta / Math.PI), k === Math.round(turn) - 1 ? this.t : k < turn - 1 ? 1 : 0, dt, this.time);
    });
    this.current = this.spreads[clamp(Math.round(turn) - 1, 0, n - 1)];
    this.mood(turn); this.placeCamera(part > 0.001 ? part : 0);
    this.updateWeather(this.current.page?.falling || SEASONS[this.current.season].falling, clamp(1 - Math.abs(turn - Math.round(turn)) * 3) * clamp(turn * 2 + 0.6), dt);
    this.renderer.render(this.scene, this.camera);
  }

  // Slower machines get a slightly softer picture instead of a stuttering one.
  pace(gap) {
    if (gap > 250 || document.hidden) return;
    const p = (this.speed ||= { n: 0, sum: 0 }); p.n++; p.sum += gap;
    if (p.n < 50) return;
    const mean = p.sum / p.n; p.n = p.sum = 0;
    const now = this.renderer.getPixelRatio(); if (mean < 24 || now <= 0.8) return;
    this.renderer.setPixelRatio(Math.max(0.8, now * 0.8));
    if (this.sun.shadow.mapSize.x > 1024) { this.sun.shadow.mapSize.setScalar(1024); this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; }
    this.resize();
  }

  mood(turn) {
    const a = SEASONS[this.pages[clamp(Math.floor(turn) - 1, 0, this.n - 1)].season || 'spring'], b = SEASONS[this.pages[clamp(Math.ceil(turn) - 1, 0, this.n - 1)].season || 'spring'], t = smoothstep(0.25, 0.75, turn - Math.floor(turn)), c = (this.tmp ||= new THREE.Color());
    const blend = (into, key) => into.set(a[key]).lerp(c.set(b[key]), t);
    blend(this.scene.background, 'backdrop');
    // day turns to night by way of dusk
    if ((a.dark || 0) !== (b.dark || 0)) this.scene.background.lerp(c.set('#75737f'), Math.sin(t * Math.PI) * 0.7); blend(this.sun.color, 'sun'); blend(this.sky.color, 'sky');
    this.sun.intensity = lerp(a.sunPower, b.sunPower, t); this.sky.intensity = lerp(a.skyPower, b.skyPower, t);
    document.documentElement.style.setProperty('--backdrop', `#${this.scene.background.getHexString()}`);
    document.documentElement.classList.toggle('night', this.scene.background.getHSL({}).l < 0.4);
  }

  // Keeps the pages around the reader ready and puts the rest away.
  async tend(around) {
    if (this.tending) { this.want = around; return; }
    this.tending = true;
    const reach = this.small ? 1 : 2;
    this.spreads.forEach((s, k) => Math.abs(k - around) > reach + 1 && s.unload());
    for (const k of [around, around + 1, around - 1, around + 2].filter((v) => v >= 0 && v < this.n)) {
      if (Math.abs(k - around) > reach) continue;
      await this.spreads[k].load(); if (this.want !== undefined && this.want !== around) break;
    }
    this.tending = false;
    if (this.want !== undefined) { const w = this.want; this.want = undefined; if (w !== around) this.tend(w); }
  }
}
