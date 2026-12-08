/**
 * Shared botanical visual identity: palette, materials, geometry helpers,
 * canvas textures and instanced particle streams.
 */
import * as THREE from '../vendor/three/three.module.js';
import { RoundedBoxGeometry } from '../vendor/three/addons/RoundedBoxGeometry.js';
import { mergeGeometries } from '../vendor/three/addons/BufferGeometryUtils.js';

export { THREE, RoundedBoxGeometry, mergeGeometries };

/** Botanical palette. Symbolic particle colours are also used in the legend (ui). */
export const PAL = {
  wall: 0x9cc77a, wallDark: 0x6f9e52, cytoplasm: 0xd7ecb0, vacuole: 0xe8f3ea,
  chloroplast: 0x2e8b3c, chloroDark: 0x1d6b2a, granum: 0x1f7a33,
  epidermis: 0xe3efd0, cuticle: 0xd9f0a0,
  lignin: 0xc79a3e, ligninDark: 0x8f6a24, phloem: 0x86cbb8, companion: 0x5fae98,
  soil: 0x6e4a2e, soilLight: 0x9a6d45, clay: 0x8b5a3c, stone: 0x8d8271,
  water: 0x4fa8e0, waterFilm: 0x7cc4f0, air: 0xf4f9ff,
  nitrate: 0xd64f9a, magnesium: 0x8fd400, sucrose: 0xf2b134, glucose: 0xffd36b,
  co2: 0x7d8691, o2: 0xff6b5b, vapour: 0xbfe3ff, auxin: 0xb05cff,
  nucleus: 0x7a5aa6, mitochondrion: 0xe0874a, starch: 0xf5f1e3,
  stem: 0x5f9e3a, leaf: 0x3f8f35, leafLight: 0x6fb24a, root: 0xe9dcc0, fruit: 0xd8382a
};

export const PARTICLE_KEY = [
  { id: 'water', label: 'Water (symbolic)', color: PAL.water },
  { id: 'vapour', label: 'Water vapour (symbolic)', color: PAL.vapour },
  { id: 'co2', label: 'Carbon dioxide (symbolic)', color: PAL.co2 },
  { id: 'o2', label: 'Oxygen (symbolic)', color: PAL.o2 },
  { id: 'nitrate', label: 'Nitrate ions (symbolic)', color: PAL.nitrate },
  { id: 'magnesium', label: 'Magnesium ions (symbolic)', color: PAL.magnesium },
  { id: 'sucrose', label: 'Sucrose (symbolic)', color: PAL.sucrose },
  { id: 'auxin', label: 'Auxin (relative concentration shown as purple shading inside the tissue)', color: PAL.auxin }
];

/** Per-environment material factory (materials disposed with the environment). */
export function materials() {
  const cache = new Map();
  return function mat(color, opts = {}) {
    const key = color + JSON.stringify(opts);
    if (cache.has(key)) return cache.get(key);
    const { physical, ...rest } = opts;
    const M = physical ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
    const m = new M({ color, roughness: 0.62, metalness: 0.0, ...rest });
    cache.set(key, m);
    return m;
  };
}

/** Standard soft botanical lighting rig. */
export function lightRig(group, { sky = 0xeaf6ff, ground = 0x4a5a2a, key = 0xfff4dc, intensity = 1, keyPos = [6, 10, 6] } = {}) {
  const hemi = new THREE.HemisphereLight(sky, ground, 1.1 * intensity);
  const dir = new THREE.DirectionalLight(key, 1.7 * intensity);
  dir.position.set(...keyPos);
  const fill = new THREE.DirectionalLight(0xcfe6ff, 0.55 * intensity);
  fill.position.set(-6, 3, -4);
  group.add(hemi, dir, fill);
  return { hemi, dir, fill };
}

/** Gradient backdrop sphere (cheap, one draw call). */
export function backdrop(group, top = '#cfe9d2', bottom = '#24402a', radius = 120) {
  const c = document.createElement('canvas'); c.width = 4; c.height = 256;
  const g = c.getContext('2d'); const grd = g.createLinearGradient(0, 0, 0, 256);
  grd.addColorStop(0, top); grd.addColorStop(1, bottom); g.fillStyle = grd; g.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, depthWrite: false, fog: false });
  const s = new THREE.Mesh(new THREE.SphereGeometry(radius, 24, 16), m);
  s.renderOrder = -10;
  group.add(s);
  return s;
}

/** Deterministic pseudo-random generator so scenes look identical each visit. */
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

/** Tapered tube along a curve (radius function r(t)). */
export function taperedTube(curve, tubular = 48, radial = 10, r = t => 0.1 * (1 - t * 0.6), closeEnds = true) {
  const frames = curve.computeFrenetFrames(tubular, false);
  const pos = [], nor = [], uv = [], idx = [];
  for (let i = 0; i <= tubular; i++) {
    const t = i / tubular, p = curve.getPointAt(t), N = frames.normals[i], B = frames.binormals[i], rad = r(t);
    for (let j = 0; j <= radial; j++) {
      const a = j / radial * Math.PI * 2, s = Math.sin(a), c = -Math.cos(a);
      const n = new THREE.Vector3(c * N.x + s * B.x, c * N.y + s * B.y, c * N.z + s * B.z).normalize();
      pos.push(p.x + rad * n.x, p.y + rad * n.y, p.z + rad * n.z); nor.push(n.x, n.y, n.z); uv.push(t, j / radial);
    }
  }
  for (let i = 0; i < tubular; i++) for (let j = 0; j < radial; j++) {
    const a = i * (radial + 1) + j, b = (i + 1) * (radial + 1) + j;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  if (closeEnds) {
    const tip = curve.getPointAt(1), base = pos.length / 3;
    pos.push(tip.x, tip.y, tip.z); const tg = curve.getTangentAt(1); nor.push(tg.x, tg.y, tg.z); uv.push(1, 0.5);
    const last = tubular * (radial + 1);
    for (let j = 0; j < radial; j++) idx.push(last + j, base, last + j + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

/** Simple value noise for organic displacement. */
export function noise3(x, y, z) {
  const s = Math.sin(x * 1.7 + y * 3.1 + z * 2.3) * 0.5 + Math.sin(x * 4.3 - y * 1.9 + z * 3.7) * 0.3 + Math.sin(-x * 2.9 + y * 5.1 - z * 1.3) * 0.2;
  return s;
}

/** Irregular rounded blob (soil particle, spongy mesophyll cell). */
export function blobGeometry(detail = 2, amp = 0.18, seed = 0, stretch = [1, 1, 1]) {
  const g = new THREE.IcosahedronGeometry(1, detail);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 1 + amp * noise3(x * 1.3 + seed, y * 1.3 - seed, z * 1.3 + seed * 0.5);
    p.setXYZ(i, x * k * stretch[0], y * k * stretch[1], z * k * stretch[2]);
  }
  g.computeVertexNormals();
  return g;
}

/** Serrated leaflet outline (tomato-like), lying in XZ plane with midrib along +X. */
export function leafletGeometry(length = 1, width = 0.45, teeth = 7, curl = 0.12) {
  const shape = new THREE.Shape();
  const pts = [];
  const N = teeth * 2;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const w = Math.sin(Math.PI * Math.pow(t, 0.85)) * width * 0.5 * (i % 2 ? 1.0 : 0.86);
    pts.push([t * length, w]);
  }
  shape.moveTo(0, 0);
  pts.forEach(([x, y]) => shape.lineTo(x, y));
  for (let i = N; i >= 0; i--) { const [x, y] = pts[i]; shape.lineTo(x, -y); }
  const g = new THREE.ShapeGeometry(shape, 3);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    p.setY(i, -curl * Math.abs(z) * 3 + 0.08 * Math.sin(x / length * Math.PI) - 0.1 * (x / length) ** 2);
  }
  const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / length, p.getZ(i) / width + 0.5);
  g.computeVertexNormals();
  return g;
}

/** Canvas texture helper. draw(ctx, w, h) */
export function canvasTexture(w, h, draw, { repeat = null } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}

/** Speckled organelle texture (chloroplast-filled cell walls seen in sections). */
export function speckleTexture(base = '#7fbf5a', spot = '#2e7d32', n = 140, seed = 3) {
  const R = rng(seed);
  return canvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) {
      const x = R() * w, y = R() * h, r = 5 + R() * 6;
      g.fillStyle = spot; g.globalAlpha = 0.85;
      g.beginPath(); g.ellipse(x, y, r * 1.5, r, R() * Math.PI, 0, Math.PI * 2); g.fill();
      g.globalAlpha = 0.35; g.fillStyle = '#d8f5b0';
      g.beginPath(); g.ellipse(x - r * 0.3, y - r * 0.3, r * 0.5, r * 0.3, 0, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
  }, { repeat: [1, 1] });
}

/**
 * Instanced particle stream: particles travel along a set of paths.
 * paths: array of THREE.Curve; speed: units of path fraction / s (can be set live).
 */
export class ParticleStream {
  constructor({ paths, count = 60, color = PAL.water, size = 0.05, speed = 0.15, geometry = null, opacity = 1, emissive = 0.25, seed = 7 }) {
    const R = rng(seed);
    this.paths = paths; this.speed = speed; this.count = count;
    const geo = geometry || new THREE.SphereGeometry(size, 8, 6);
    const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: emissive, roughness: 0.4, transparent: opacity < 1, opacity });
    this.mesh = new THREE.InstancedMesh(geo, mat, count);
    this.mesh.frustumCulled = false;
    this.items = Array.from({ length: count }, () => ({ path: Math.floor(R() * paths.length), t: R(), jitter: 0.6 + R() * 0.8 }));
    this.dummy = new THREE.Object3D();
    this.visible = true;
    // amount (0–1): fraction of particles shown. It is eased (never switched) so a
    // stream fades in or thins out smoothly instead of flashing on and off.
    this.amount = 1; this.level = 1; this.fadeRate = 2.5;
    this.update(0);
  }
  /** Set the shown fraction immediately (no easing), e.g. when a scene is first built. */
  setAmount(v) { this.amount = this.level = v; }
  update(dt, fadeDt = dt) {
    const d = this.dummy;
    this.level += (this.amount - this.level) * Math.min(1, Math.abs(fadeDt) * this.fadeRate);
    if (Math.abs(this.amount - this.level) < 0.002) this.level = this.amount;
    const shown = this.level * this.count;
    for (let i = 0; i < this.count; i++) {
      const it = this.items[i];
      it.t += dt * this.speed * it.jitter;
      if (it.t > 1) { it.t -= 1; it.path = (it.path + 1) % this.paths.length; }
      if (it.t < 0) { it.t += 1; }
      const p = this.paths[it.path].getPointAt(Math.min(0.9999, Math.max(0, it.t)));
      d.position.copy(p);
      const s = Math.min(1, it.t * 8, (1 - it.t) * 8);
      d.scale.setScalar(Math.max(0.001, s * Math.max(0, Math.min(1, shown - i))));
      d.updateMatrix();
      this.mesh.setMatrixAt(i, d.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

/** Collect named anchor points for hotspots/labels. */
export function anchors(map) {
  const out = {};
  for (const [k, v] of Object.entries(map)) out[k] = v.isVector3 ? v : new THREE.Vector3(...v);
  return out;
}

/** Instanced mesh from a list of transforms {p:[x,y,z], r:[x,y,z], s:[x,y,z]|number, c?:color}. */
export function instanced(geo, mat, list) {
  const m = new THREE.InstancedMesh(geo, mat, list.length);
  const d = new THREE.Object3D(); const col = new THREE.Color();
  list.forEach((it, i) => {
    d.position.set(...it.p); d.rotation.set(...(it.r || [0, 0, 0]));
    if (typeof it.s === 'number') d.scale.setScalar(it.s); else d.scale.set(...(it.s || [1, 1, 1]));
    d.updateMatrix(); m.setMatrixAt(i, d.matrix);
    if (it.c !== undefined) m.setColorAt(i, col.set(it.c));
  });
  m.instanceMatrix.needsUpdate = true;
  if (m.instanceColor) m.instanceColor.needsUpdate = true;
  return m;
}

/** Thin line path helper (for transport overlays). */
export function curveLine(curve, color, segments = 80, opacity = 1) {
  const g = new THREE.BufferGeometry().setFromPoints(curve.getPoints(segments));
  return new THREE.Line(g, new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity }));
}

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const curve = pts => new THREE.CatmullRomCurve3(pts.map(p => Array.isArray(p) ? V(...p) : p));
