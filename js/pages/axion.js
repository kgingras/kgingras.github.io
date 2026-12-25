export default {
  id: 'axion',
  title: 'Axion|2025 – today',
  tab: 'Axion',
  years: '2025 – now',
  place: 'Applied Intuition, Axion',
  season: 'night',
  story: 'I now work on the defense side of Applied Intuition, on Axion Defense and on special projects in autonomy and orchestration.',
  emblem: 'light',

  facts: {
    axion: {
      label: 'Axion', kind: 'mine', date: '2025 – now', title: 'Axion product line',
      text: 'After three years with CarSim I moved to the defense side of Applied Intuition. I work on Axion Defense and on special projects in autonomy and orchestration.',
    },
    launch: {
      label: 'The launch', kind: 'company', date: '20 May 2025', title: 'Axion and Acuity launch',
      text: 'Applied Intuition introduced two defense product lines: Axion, one environment to build, test and deploy autonomy, and Acuity, the software that runs on board.',
      links: [['Read the announcement', 'https://www.appliedintuition.com/press-releases/axion-and-acuity']],
    },
  },

  prints: [
    { patch: [[-4.6, -0.4], [-3, -0.62], [-1.0, -0.35], [-0.35, 0.5], [-0.9, 1.5], [-4.6, 1.55]], color: '#2f4a66', waves: 9 },
    { patch: [[0.7, -0.5], [4.6, -0.6], [4.6, 1.55], [1.2, 1.5], [0.5, 0.6]], color: '#4d5f58', pattern: 'lines' },
    { dash: [[1.1, 0.95], [2.3, 0.5], [3.4, 0.75], [4.4, 0.3]], color: '#f4d98a' },
    { text: 'Select any of the four', at: [-2.6, 1.32], size: 0.13, sans: true, color: '#e8dcbf' },
  ],

  pieces: [
    { type: 'fold', art: 'mountains', z: -1.2, height: 2.35, angle: 74 },
    { art: 'moon', x: 3.4, z: -2.2, height: 0.8, lift: 2.1 },
    { name: 's1', art: 'star', x: -3.7, z: -2.1, height: 0.26, lift: 2.4 }, { name: 's2', art: 'star', x: -1.5, z: -2.2, height: 0.2, lift: 2.75 }, { name: 's3', art: 'star', x: 1.7, z: -2.2, height: 0.22, lift: 2.65 }, { name: 's4', art: 'star', x: 4.35, z: -1.9, height: 0.18, lift: 2.1 },
    { name: 'light', art: 'lighthouse', x: 0.12, z: -0.5, height: 2.75, fact: 'axion' },
    { name: 'plane', art: 'plane', x: -2.2, z: -0.75, height: 0.72, lift: 1.6, turn: 4 },
    { name: 'plane2', art: 'plane', options: { trim: '#8a7a55' }, x: 2.35, z: -0.85, height: 0.58, lift: 1.8, turn: -6 },
    { name: 'boat', art: 'boat', x: -2.75, z: 0.55, height: 1.15, turn: 4 },
    { name: 'rover', art: 'rover', x: 2.55, z: 0.5, height: 0.92, turn: -6 },
    { art: 'pine', x: 4.25, z: -0.9, height: 1.7, turn: -10 }, { art: 'pine', options: { seed: 4 }, x: -4.3, z: -1.0, height: 1.5, turn: 10 },
    { art: 'stamp', options: { text: ['Axion', 'launched\nMay 2025'], color: '#4b5c80' }, x: 1.2, z: 1.0, height: 0.8, turn: -4, fact: 'launch' },
    { name: 'car', art: 'redCar', x: 3.5, z: 1.12, height: 0.42, turn: -4 },
  ],

  setup({ get, thread, open, calm, THREE, add }) {
    const light = get('light'), crew = ['plane', 'plane2', 'boat', 'rover'].map(get), home = crew.map((p) => ({ x: p.x, z: p.z, lift: p.lift, turn: p.turn })), stars = [1, 2, 3, 4].map((i) => get(`s${i}`));
    const lamp = () => light.point(0, 2.32, 0.08), hook = [0.4, 0.32, 1.08, 0.8];
    crew.forEach((p, i) => { thread(lamp, () => p.point(0, hook[i], 0.05), { color: '#f4d98a', sag: 0.16, width: 0.013 }); });
    // a soft beam that sweeps round from the lamp
    const cone = new THREE.ConeGeometry(0.75, 5.4, 24, 1, true).translate(0, -2.7, 0).rotateZ(Math.PI / 2);
    const beam = add(new THREE.Mesh(cone, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 } },
      vertexShader: 'varying float d; void main(){ d = position.x / 5.4; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float k; varying float d; void main(){ gl_FragColor = vec4(1.0, 0.86, 0.5, 0.2 * k * pow(1.0 - d, 1.6)); }',
    })));
    let go = -20, clock = 0;
    crew.forEach((p) => (p.tap = () => { go = clock; open('axion'); }));
    return {
      update({ time, open: e, t }) {
        clock = time;
        const l = lamp(); beam.position.copy(l); beam.rotation.set(0, calm ? 0.6 : time * 0.45, 0.05); beam.material.uniforms.k.value = Math.max(0, (e - 0.85) / 0.15);
        const a = time - go, k = a < 5 ? Math.sin((a / 5) * Math.PI) : 0, w = a * 2.5; // one tap and they all move as a group
        crew.forEach((p, i) => {
          const h = home[i], air = i < 2, drift = calm ? 0 : 1;
          p.x = h.x + Math.sin(w) * 0.42 * k + Math.sin(time * 0.5 + i) * 0.06 * drift + (t - 0.5) * (air ? -0.5 : 0); if (h.x < 0) p.x = Math.min(-0.9, p.x); else p.x = Math.max(0.9, p.x);
          p.z = h.z + (Math.cos(w) - 1) * 0.12 * k;
          p.rise = air ? (Math.sin(time * 0.9 + i * 1.7) * 0.09 * drift + k * 0.35) : 0;
          p.hop = air ? 0 : Math.abs(Math.sin(w * 1.5)) * 0.03 * k;
          p.roll = (i === 2 ? Math.sin(time * 0.9) * 1.2 : air ? Math.sin(time * 0.7 + i) * 2 : 0) * drift + Math.sin(w) * 3 * k;
        });
        stars.forEach((s, i) => { s.roll = Math.sin(time * 0.4 + i * 2) * 3 * (calm ? 0 : 1); });
      },
    };
  },
};
