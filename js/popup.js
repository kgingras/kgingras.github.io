// The paper engineering. Three ways for a cutout to live on a page:
//   fold   one drawing glued across the middle of the book. Real V-fold geometry: it can only move the way card can.
//   stand  a cutout hinged to one page that stands up as the book opens
//   flat   stuck down like a scrap
import * as THREE from '../vendor/three.module.js';
import { cut, forget } from './paper.js';
import { Painter, rect, ellipse, mix, CREAM } from './ink.js';
import { W } from './size.js';
import { SEASONS } from './seasons.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smoothstep = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const rad = Math.PI / 180;
const Z = V(0, 0, 1);

export const quality = { ppu: 150, max: 2048, aniso: 8 };

// ------------------------------------------------------------ card

const textures = new Map();
export async function cardTexture(art, options, season, height) {
  const sheet = await cut(art, options, season, (size) => {
    const k = Math.min((height * quality.ppu) / size[1], quality.max / (Math.max(...size) + 14));
    return Math.max(0.2, Math.round(k * 20) / 20);
  });
  let t = textures.get(sheet.key);
  if (!t) {
    const tex = new THREE.CanvasTexture(sheet.canvas);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = quality.aniso;
    t = { tex, sheet, refs: 0 }; textures.set(sheet.key, t);
  }
  t.refs++;
  return t;
}
function release(t) { if (--t.refs <= 0) { t.tex.dispose(); textures.delete(t.sheet.key); forget(t.sheet.key); } }

function cardMaterial(map) {
  const m = new THREE.MeshLambertMaterial({ map, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide });
  m.userData.glow = { value: 0 };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uEdge = { value: new THREE.Color('#e8dfca') };
    sh.uniforms.uGlow = m.userData.glow;
    sh.vertexShader = 'attribute float layer; varying float vLayer;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLayer = layer;');
    sh.fragmentShader = 'uniform vec3 uEdge; uniform float uGlow; varying float vLayer;\n' + sh.fragmentShader.replace('#include <map_fragment>',
      '#include <map_fragment>\nif (!gl_FrontFacing) diffuseColor.rgb = uEdge * (0.84 + 0.2 * dot(diffuseColor.rgb, vec3(0.33)));\nelse if (vLayer > 0.5) diffuseColor.rgb = uEdge;\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.95, 0.8), uGlow * 0.22);');
  };
  m.customProgramCacheKey = () => 'card';
  return m;
}

// Several copies of the cutout stacked a hair apart, which reads as the thickness of the card.
function cardGeometry(x0, x1, y0, y1, u0, u1, thick = 0.036, layers = 4) {
  const pos = [], uv = [], nor = [], lay = [], idx = [];
  for (let i = 0; i < layers; i++) {
    const z = thick * (0.5 - i / (layers - 1 || 1)), b = i * 4;
    pos.push(x0, y0, z, x1, y0, z, x1, y1, z, x0, y1, z); uv.push(u0, 0, u1, 0, u1, 1, u0, 1);
    for (let k = 0; k < 4; k++) { nor.push(0, 0, 1); lay.push(i); }
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('layer', new THREE.Float32BufferAttribute(lay, 1));
  g.setIndex(idx);
  return g;
}

// A card mesh whose origin is the bottom middle of the drawing.
function cardMesh(t, height, { from = 0, to = 1, at = 0.5, flip = false, centred = false, thick } = {}) {
  const { size, margin: m } = t.sheet, k = height / size[1], w = (size[0] + 2 * m) * k, h = (size[1] + 2 * m) * k;
  const x = (u) => (u - at) * w, y = centred ? -h / 2 : -m * k;
  const mesh = new THREE.Mesh(cardGeometry(x(from), x(to), y, y + h, flip ? to : from, flip ? from : to, thick), cardMaterial(t.tex));
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.userData.solid = t.sheet.solid;
  return mesh;
}

// ------------------------------------------------------------ pieces

export class Piece {
  constructor(spec, stage) {
    Object.assign(this, { x: 0, z: 0, turn: 0, lean: 85, lift: 0, height: 1.5, raise: 1, rise: 0, roll: 0, sway: 1, fade: 1, options: {}, type: 'stand' }, spec);
    this.spec = spec; this.stage = stage;
    this.k = 0; this.v = 0; this.seed = Math.random() * 10; this.held = [];
    this.group = new THREE.Group(); this.group.matrixAutoUpdate = false; this.group.visible = false;
    if (this.type === 'fold') { this.other = new THREE.Group(); this.other.matrixAutoUpdate = false; this.other.visible = false; }
  }

  async take(art, options, height) { const t = await cardTexture(art, options || {}, this.stage.season, height); this.held.push(t); return t; }

  async build() {
    const t = await this.take(this.art, this.options, this.height), def = t.sheet.def;
    this.unit = this.height / t.sheet.size[1]; this.size = t.sheet.size; this.def = def;
    if (this.type === 'fold') {
      const at = this.crease ?? 0.5;
      this.group.add(cardMesh(t, this.height, { from: at, to: 1, at })); this.other.add(cardMesh(t, this.height, { from: 0, to: at, at }));
    } else if (def.box && this.type === 'stand') await this.buildBox(t, def);
    else {
      this.card = cardMesh(t, this.height, { centred: this.type === 'flat', thick: this.type === 'flat' ? 0.02 : undefined });
      this.card.position.y = this.type === 'flat' ? 0 : this.lift;
      this.group.add(this.card);
      if ((this.lift || this.strut) && this.strut !== false && this.type === 'stand') {
        const s = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 1).translate(0, 0.5, -0.05), new THREE.MeshLambertMaterial({ color: this.stage.season === 'night' ? '#5c6580' : '#a79f90', side: THREE.DoubleSide }));
        s.castShadow = true; this.group.add(s); this.strutMesh = s;
      }
    }
    for (const s of this.stick || []) {
      const c = await this.take(s.art, { ...s.options, flat: true }, s.height), mesh = cardMesh(c, s.height, { centred: true });
      const home = this.other && s.x < 0 ? this.other : this.group;
      mesh.position.set(s.x, s.y, s.lift ?? 0.09); mesh.rotation.z = (s.rotate || 0) * rad;
      mesh.userData.fact = s.fact; home.add(mesh);
      if (s.name) this.stage.scraps[s.name] = mesh;
    }
    for (const g of this.groups()) g.traverse((o) => { if (o.userData.solid) { o.userData.piece = this; this.stage.hits.push(o); } });
  }

  // Cars fold up into little paper boxes.
  async buildBox(t, def) {
    const k = this.unit, [w, h] = t.sheet.size, depth = def.box.depth * k, box = new THREE.Group();
    const near = cardMesh(t, this.height, { thick: 0.02 }), far = cardMesh(t, this.height, { flip: true, thick: 0.02 });
    near.position.z = depth / 2; far.position.z = -depth / 2; far.rotation.y = Math.PI;
    box.add(near, far);
    const pts = def.box.strip, len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len.at(-1), q = Math.max(1, (quality.ppu * k)), cv = document.createElement('canvas');
    cv.width = Math.ceil(total * q); cv.height = Math.ceil(def.box.depth * q);
    const c = cv.getContext('2d'); c.scale(q, q);
    const p = new Painter(c, q, 5);
    for (let i = 0; i < pts.length - 1; i++) {
      const x = len[i], sw = len[i + 1] - x, glass = pts[i][3], col = pts[i][2];
      p.wash(rect(x, 0, sw, def.box.depth), glass ? mix(col, '#40343a', 0.28) : col, { shade: 0.18, ink: 1.6 });
      if (glass) p.wash(rect(x + 3, 8, sw - 6, def.box.depth - 16, 5), col, { ink: 1.6, shade: 0.15 });
      if (i === 0) [0.2, 0.8].forEach((v) => p.wash(ellipse(x + sw * 0.6, def.box.depth * v, 7), '#fbe7a4', { ink: 1.4 }));
      if (i === pts.length - 2) [0.16, 0.84].forEach((v) => p.wash(rect(x + sw * 0.25, def.box.depth * v - 7, 9, 14, 3), '#f0a35c', { ink: 1.3 }));
    }
    const pos = [], uv = [], idx = [];
    pts.forEach(([x, y], i) => { for (const s of [1, -1]) { pos.push((x - w / 2) * k, (h - y) * k, (s * depth) / 2); uv.push(len[i] / total, s > 0 ? 0 : 1); } if (i) { const b = i * 2; idx.push(b - 2, b, b - 1, b, b + 1, b - 1); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = quality.aniso;
    const strip = new THREE.Mesh(g.toNonIndexed(), new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide })); strip.geometry.computeVertexNormals();
    strip.castShadow = strip.receiveShadow = true; box.add(strip); this.own = [tex];
    this.wheels = [];
    const wt = await this.take('wheel', {}, 0.5);
    for (const [x, y, r] of def.wheels || []) for (const s of [1, -1]) {
      const wh = cardMesh(wt, (r * 2 * k * 70) / 64, { centred: true }); wh.position.set((x - w / 2) * k, (h - y) * k, s * (depth / 2 + 0.03)); if (s < 0) wh.rotation.y = Math.PI;
      wh.userData.side = s; this.wheels.push(wh); box.add(wh);
    }
    this.box = box; this.group.add(box);
  }

  groups() { return this.other ? [this.group, this.other] : [this.group]; }

  // f: where the two pages are right now. e: how open the spread is, 0 to 1.
  update(f, e, dt, time) {
    const show = e > 0.015;
    this.groups().forEach((g) => (g.visible = show));
    if (!show) { this.k = this.v = 0; return; }
    if (this.type === 'fold') return this.updateFold(f, e);
    const [lo, hi] = this.when || [0.46, 0.97], target = this.type === 'flat' ? 1 : smoothstep(lo, hi, e) * this.raise;
    // a firm spring: pieces arrive, settle and stay put
    this.v += ((target - this.k) * 120 - this.v * 19) * dt; this.k += this.v * dt;
    this.k = clamp(this.k, 0, target * 1.14 + 0.004 + (1 - smoothstep(0.9, 1, e)) * 0.02);
    if (this.stage.calm) { this.k = target; this.v = 0; }
    // a piece that has been folded away stays out of sight
    if (!this.raise && this.k < 0.05 && this.type === 'stand') { this.group.visible = false; }
    const breathe = this.stage.calm ? 0 : Math.sin(time * 1.1 + this.seed * 7) * 0.005 * this.sway * this.k;
    const psi = this.type === 'flat' ? 0 : (this.k + breathe) * this.lean * rad;
    const right = this.x >= 0, ux = right ? f.uR : f.uL, n = right ? f.nR : f.nL;
    const a = this.turn * rad, X = V().copy(ux).multiplyScalar(Math.cos(a)).addScaledVector(Z, -Math.sin(a)), F = V().crossVectors(X, n);
    const Y = V().copy(F).multiplyScalar(-Math.cos(psi)).addScaledVector(n, Math.sin(psi));
    if (this.roll) { const r = this.roll * rad, X2 = V().copy(X).multiplyScalar(Math.cos(r)).addScaledVector(Y, Math.sin(r)); Y.multiplyScalar(Math.cos(r)).addScaledVector(X, -Math.sin(r)); X.copy(X2); }
    const N = V().crossVectors(X, Y), o = V().copy(right ? f.oR : f.oL).addScaledVector(ux, this.x).addScaledVector(Z, this.z).addScaledVector(n, (this.type === 'flat' ? 0.014 + this.lift : 0.022) + (this.hop || 0));
    this.group.matrix.makeBasis(X, Y, N).setPosition(o); this.group.matrixWorldNeedsUpdate = true;
    if (this.card && this.type === 'stand') { this.card.position.y = this.lift + this.rise; if (this.strutMesh) this.strutMesh.scale.y = this.lift + this.rise + this.height * 0.4; }
    if (this.box) this.box.scale.z = Math.max(0.02, smoothstep(0.25, 0.95, this.k));
  }

  updateFold(f, e) {
    const alpha = (this.angle || 72) * rad, s = this.toward === 'viewer' ? 1 : -1, half = f.theta / 2;
    // the crease must stay square to both glue lines, which fixes its angle for any page opening
    const phi = Math.atan2(Math.sin(alpha) * Math.cos(half), Math.cos(alpha)) + Math.PI / 2;
    const c = V(0, 0, s * Math.cos(phi)).addScaledVector(f.mid, Math.sin(phi));
    const o = V().copy(f.hinge).addScaledVector(Z, this.z).addScaledVector(f.mid, 0.012);
    const wing = (u, sign) => V(0, 0, s * Math.cos(alpha)).addScaledVector(u, Math.sin(alpha) * sign).multiplyScalar(sign);
    const xr = wing(f.uR, 1), xl = wing(f.uL, -1);
    this.group.matrix.makeBasis(xr, c, V().crossVectors(xr, c)).setPosition(o);
    this.other.matrix.makeBasis(xl, c, V().crossVectors(xl, c)).setPosition(o);
    this.group.matrixWorldNeedsUpdate = this.other.matrixWorldNeedsUpdate = true;
    this.k = e;
  }

  // World position of a spot on the drawing: x from its middle, y up from its base, in book units.
  point(x = 0, y = this.height / 2, z = 0) { return V(x, y + (this.type === 'flat' ? 0 : this.lift + this.rise), z).applyMatrix4(this.group.matrix); }

  glow(v) { this.groups().forEach((g) => g.traverse((o) => { if (o.material?.userData.glow) o.material.userData.glow.value = v; })); }

  dispose() {
    this.groups().forEach((g) => { g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); g.removeFromParent(); });
    this.own?.forEach((t) => t.dispose()); this.held.forEach(release); this.held = [];
  }
}

// ------------------------------------------------------------ thread

export class Thread {
  constructor(from, to, { color = '#f0d9a0', sag = 0.25, width = 0.014 } = {}) {
    Object.assign(this, { from, to, sag, n: 16 });
    this.mesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(width, width, 1, 5), new THREE.MeshBasicMaterial({ color }), this.n);
    this.mesh.frustumCulled = false; this.mesh.castShadow = true;
  }
  update(show) {
    this.mesh.visible = show;
    if (!show) return;
    const a = this.from(), b = this.to(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V(0, 1, 0), at = (t) => V().lerpVectors(a, b, t).add(V(0, -this.sag * 4 * t * (1 - t), 0));
    for (let i = 0; i < this.n; i++) {
      const p = at(i / this.n), r = at((i + 1) / this.n), d = r.clone().sub(p), l = d.length() || 1e-4;
      m.compose(p.add(r).multiplyScalar(0.5), q.setFromUnitVectors(up, d.divideScalar(l)), V(1, l * 1.04, 1)); this.mesh.setMatrixAt(i, m);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
  dispose() { this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.mesh.removeFromParent(); }
}

export { THREE, V, clamp, smoothstep, W };
