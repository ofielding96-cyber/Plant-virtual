/**
 * Procedural tomato plant (Solanum lycopersicum) + the whole-plant greenhouse
 * environment (Checkpoints 1 and 7). Scale: 1 unit ≈ 10 cm.
 * The soil is shown as a cutaway profile so the root system can be seen.
 */
import { THREE, PAL, materials, lightRig, backdrop, rng, taperedTube, leafletGeometry, blobGeometry, canvasTexture, ParticleStream, anchors, instanced, mergeGeometries, V, curve } from './common.js';

/** Leaf textures: healthy and the diagnostic conditions used in Checkpoint 9. */
export function leafTexture(kind = 'healthy', seed = 1) {
  const R = rng(seed);
  return canvasTexture(256, 128, (g, w, h) => {
    const base = { healthy: '#56a843', nitrate: '#b5cc62', magnesium: '#cfd451', tmv: '#5aa845', blackspot: '#52a240', aphid: '#56a843' }[kind];
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    if (kind === 'magnesium') { // interveinal chlorosis: veins stay green
      g.strokeStyle = '#3f8a30'; g.lineWidth = 9;
      for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(i * 30, h / 2); g.lineTo(i * 30 + 26, 8); g.moveTo(i * 30, h / 2); g.lineTo(i * 30 + 26, h - 8); g.stroke(); }
    }
    if (kind === 'tmv') { // mosaic of light and dark green patches
      for (let i = 0; i < 70; i++) { g.fillStyle = R() > 0.5 ? '#a8d46a' : '#2c6b25'; g.beginPath(); g.ellipse(R() * w, R() * h, 8 + R() * 16, 6 + R() * 10, R() * 3, 0, 7); g.fill(); }
    }
    if (kind === 'blackspot') {
      for (let i = 0; i < 14; i++) {
        const x = R() * w * 0.9 + 10, y = 20 + R() * (h - 40), r = 5 + R() * 7;
        g.fillStyle = 'rgba(214,200,60,0.85)'; g.beginPath(); g.arc(x, y, r * 2.1, 0, 7); g.fill();
        g.fillStyle = '#1b1414'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
        g.fillStyle = '#3b2240'; g.beginPath(); g.arc(x + 2, y - 1, r * 0.5, 0, 7); g.fill();
      }
    }
    if (kind === 'nitrate') { g.fillStyle = 'rgba(230,230,120,0.4)'; g.fillRect(0, 0, w, h); }
    // midrib and lateral veins
    g.strokeStyle = kind === 'magnesium' ? '#2f7a25' : 'rgba(200,240,170,0.6)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
    g.lineWidth = 1.5;
    for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(i * 30, h / 2); g.lineTo(i * 30 + 26, 10); g.moveTo(i * 30, h / 2); g.lineTo(i * 30 + 26, h - 10); g.stroke(); }
    if (kind === 'aphid') { // small insects on the leaf
      for (let i = 0; i < 22; i++) { const x = 30 + R() * (w - 60), y = 30 + R() * (h - 60); g.fillStyle = '#8fbf3a'; g.beginPath(); g.ellipse(x, y, 5, 3.5, R(), 0, 7); g.fill(); g.fillStyle = '#2a3a12'; g.fillRect(x + 4, y - 1, 2, 2); }
      g.fillStyle = 'rgba(255,255,230,0.25)'; g.fillRect(0, 0, w, h); // sticky honeydew sheen
    }
  });
}

/**
 * Build a tomato plant. Returns { group, anchors, xylemPaths, phloemPaths, leafPositions }.
 * opts: { condition, height, fruitCount, flowers, roots, low, seed }
 */
export function buildTomatoPlant(mat, opts = {}) {
  const { condition = 'healthy', height = 6, low = false, seed = 3, roots = true, stunted = false, rose = false } = opts;
  const R = rng(seed);
  const plant = new THREE.Group();
  const H = stunted ? height * 0.6 : height;
  const stemCurve = curve([[0, -0.1, 0], [0.05, H * 0.25, 0.03], [-0.08, H * 0.5, -0.02], [0.06, H * 0.78, 0.04], [0, H, 0]]);
  plant.add(new THREE.Mesh(taperedTube(stemCurve, 48, 10, t => 0.12 * (1 - t * 0.7)), mat(PAL.stem, { roughness: 0.7 })));

  const leafletGeo = rose ? leafletGeometry(0.5, 0.36, 9, 0.06) : leafletGeometry(0.62, 0.34, 6, 0.1);
  const tex = leafTexture(condition, seed);
  const leafletList = [], petioles = [], leafPositions = [];
  const nodes = Math.floor(H / 0.62);
  let angle = 0;
  for (let i = 1; i < nodes; i++) {
    const t = i / nodes; angle += 137.5 * Math.PI / 180;
    const base = stemCurve.getPointAt(t);
    const L = (1.7 - t * 0.8) * (stunted ? 0.7 : 1);
    const dir = V(Math.cos(angle), 0, Math.sin(angle));
    const pc = curve([base, base.clone().addScaledVector(dir, L * 0.35).add(V(0, L * 0.25, 0)), base.clone().addScaledVector(dir, L * 0.75).add(V(0, L * 0.18, 0)), base.clone().addScaledVector(dir, L).add(V(0, -L * 0.05, 0))]);
    petioles.push(taperedTube(pc, 16, 5, () => 0.025, false));
    const olderYellow = condition === 'nitrate' ? (1 - t) : 0;
    for (let k = 0; k <= 4; k++) {
      const s = 0.25 + k * 0.17; if (s > 1) break;
      const p = pc.getPointAt(Math.min(1, s)), tg = pc.getTangentAt(Math.min(1, s));
      const side = V(0, 1, 0).cross(tg).normalize();
      const sc = (1.05 + k * 0.1) * (stunted ? 0.7 : 1) * (0.8 + (1 - t) * 0.4);
      for (const sgn of k === 4 ? [0] : [-1, 1]) {
        const d = sgn === 0 ? tg.clone() : side.clone().multiplyScalar(sgn).addScaledVector(tg, 0.35).normalize();
        const yaw = Math.atan2(-d.z, d.x);
        const c = new THREE.Color(0xffffff).lerp(new THREE.Color(0xf2e070), olderYellow * 0.7);
        leafletList.push({ p: p.toArray(), r: [0.15 * sgn, yaw, -0.25], s: sc, c: c.getHex() });
      }
    }
    leafPositions.push({ t, pos: pc.getPointAt(0.7), base, curve: pc });
  }
  const leafMat = mat(0xffffff, { map: tex, side: THREE.DoubleSide, roughness: 0.6, emissive: 0x0e2a08, emissiveIntensity: 0.6 });
  const leaflets = instanced(leafletGeo, leafMat, leafletList.map(l => ({ ...l })));
  // set rotation order so yaw is applied before pitch/roll
  const d = new THREE.Object3D(); d.rotation.order = 'YXZ';
  leafletList.forEach((l, i) => { d.position.set(...l.p); d.rotation.set(l.r[0], l.r[1], l.r[2]); d.scale.setScalar(l.s); d.updateMatrix(); leaflets.setMatrixAt(i, d.matrix); });
  leaflets.instanceMatrix.needsUpdate = true;
  plant.add(leaflets);
  plant.add(new THREE.Mesh(mergeGeometries(petioles), mat(0x58993a)));

  // trusses: fruit (lower), flowers (upper)
  const fruitList = [], fruits = [], flowerList = [];
  const trussTs = stunted ? [0.4, 0.65] : [0.3, 0.45, 0.6, 0.75, 0.88];
  trussTs.forEach((t, ti) => {
    const base = stemCurve.getPointAt(t); const a = ti * 2.1 + 0.6; const dir = V(Math.cos(a), 0, Math.sin(a));
    const tc = curve([base, base.clone().addScaledVector(dir, 0.35).add(V(0, 0.1, 0)), base.clone().addScaledVector(dir, 0.7).add(V(0, -0.25, 0))]);
    petioles.push(taperedTube(tc, 10, 5, () => 0.02, false));
    const isFlower = rose || t > 0.8;
    const n = isFlower ? 5 : 4 + (ti % 2);
    for (let k = 0; k < n; k++) {
      const p = tc.getPointAt(0.35 + k / n * 0.65).add(V((R() - 0.5) * 0.15, -0.12 - R() * 0.1, (R() - 0.5) * 0.15));
      if (isFlower) flowerList.push({ p: p.toArray(), r: [Math.PI + 0.3, R() * 3, 0], s: rose ? 0.22 : 0.11 });
      else {
        const ripeness = 1 - ti / 3.5 + (R() - 0.5) * 0.2; // lower trusses ripen first
        const col = new THREE.Color(0x6aa83a).lerp(new THREE.Color(0xd8382a), Math.max(0, Math.min(1, ripeness)));
        const sz = (0.16 + R() * 0.05) * (stunted ? 0.7 : 1);
        fruitList.push({ p: p.toArray(), s: [sz, sz * 0.85, sz], c: col.getHex() }); fruits.push(p);
      }
    }
  });
  plant.add(instanced(new THREE.SphereGeometry(1, 18, 12), mat(0xffffff, { roughness: 0.25, physical: true, clearcoat: 0.6 }), fruitList));
  const petal = new THREE.ConeGeometry(0.5, 0.9, 5, 1, true);
  plant.add(instanced(petal, mat(rose ? 0xe0507a : 0xf5d23a, { side: THREE.DoubleSide, emissive: 0x3a2a00, emissiveIntensity: 0.3 }), flowerList));
  plant.add(new THREE.Mesh(mergeGeometries(petioles.slice(-trussTs.length)), mat(0x58993a)));

  // roots: tap root + laterals, lying close to the cut soil face (z ≤ 0)
  const rootGeos = [], rootTips = [];
  function root(start, dir, len, rad, depth) {
    const pts = [start.clone()]; let p = start.clone(); const d = dir.clone();
    for (let i = 0; i < 6; i++) { d.add(V((R() - 0.5) * 0.5, -0.15, (R() - 0.5) * 0.2)).normalize(); p = p.clone().addScaledVector(d, len / 6); p.z = Math.min(-0.05, Math.max(-1.2, p.z)); pts.push(p); }
    const c = new THREE.CatmullRomCurve3(pts);
    rootGeos.push(taperedTube(c, 24, 6, t => rad * (1 - t * 0.85)));
    rootTips.push(c.getPointAt(1));
    if (depth > 0) for (let k = 0; k < (low ? 3 : 5); k++) {
      const t = 0.2 + k * 0.15; const q = c.getPointAt(t);
      const side = V(R() > 0.5 ? 1 : -1, -0.3, (R() - 0.7) * 0.4).normalize();
      root(q, side, len * 0.5, rad * 0.5, depth - 1);
    }
    return c;
  }
  let taproot = null;
  if (roots) {
    taproot = root(V(0, 0, -0.1), V(0, -1, 0), 3.2 * (stunted ? 0.7 : 1), 0.1, low ? 1 : 2);
    plant.add(new THREE.Mesh(mergeGeometries(rootGeos), mat(PAL.root, { roughness: 0.85 })));
  }

  // transport paths for overlays
  const xylemPaths = [], phloemPaths = [];
  const stemPoints = t => stemCurve.getPointAt(t);
  leafPositions.forEach((lp, i) => {
    const tip = rootTips[(i * 3) % Math.max(1, rootTips.length)] || V(0, -2, -0.3);
    xylemPaths.push(curve([tip, V(tip.x * 0.3, -0.6, -0.15), V(0, 0, -0.05), stemPoints(lp.t * 0.5), lp.base, lp.curve.getPointAt(0.5), lp.curve.getPointAt(0.95)]));
  });
  const sinks = { fruit: fruits, rootTips: rootTips.slice(0, 6), shootTip: [stemPoints(0.99)] };
  leafPositions.forEach((lp, i) => {
    const order = ['fruit', 'rootTips', 'shootTip'];
    const kind = order[i % 3]; const list = sinks[kind]; if (!list.length) return;
    const dest = list[i % list.length];
    const tDest = kind === 'rootTips' ? 0 : kind === 'shootTip' ? 0.99 : Math.max(0.05, Math.min(0.99, dest.y / H));
    const pts = [lp.curve.getPointAt(0.8), lp.curve.getPointAt(0.3), lp.base, stemPoints((lp.t + tDest) / 2)];
    if (kind === 'rootTips') pts.push(V(0, -0.1, -0.05), V(dest.x * 0.4, dest.y * 0.6, -0.15));
    pts.push(dest);
    phloemPaths.push({ kind, curve: curve(pts), up: tDest > lp.t });
  });
  return { group: plant, stemCurve, xylemPaths, phloemPaths, leafPositions, fruits, rootTips, taproot, H };
}

function sectionTexture(kind) {
  return canvasTexture(256, 256, (g, w, h) => {
    const c = w / 2; g.clearRect(0, 0, w, h);
    if (kind === 'stem') {
      g.fillStyle = '#4f8d34'; g.beginPath(); g.arc(c, c, 124, 0, 7); g.fill();
      g.fillStyle = '#d9e8c0'; g.beginPath(); g.arc(c, c, 116, 0, 7); g.fill();
      g.fillStyle = '#f3eedc'; g.beginPath(); g.arc(c, c, 70, 0, 7); g.fill();
      for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, x = c + Math.cos(a) * 84, y = c + Math.sin(a) * 84;
        g.save(); g.translate(x, y); g.rotate(a);
        g.fillStyle = '#7fc8b4'; g.beginPath(); g.ellipse(18, 0, 9, 13, 0, 0, 7); g.fill();     // phloem (outer)
        g.fillStyle = '#c0392b'; g.beginPath(); g.ellipse(-2, 0, 11, 13, 0, 0, 7); g.fill();     // xylem (inner)
        g.fillStyle = '#7fc8b4'; g.beginPath(); g.ellipse(-18, 0, 5, 8, 0, 0, 7); g.fill();     // internal phloem (tomato)
        g.restore(); }
    } else if (kind === 'root') {
      g.fillStyle = '#eee6c8'; g.beginPath(); g.arc(c, c, 124, 0, 7); g.fill();
      g.fillStyle = '#dbe6bf'; g.beginPath(); g.arc(c, c, 114, 0, 7); g.fill();
      g.strokeStyle = '#8a6a2a'; g.lineWidth = 5; g.beginPath(); g.arc(c, c, 46, 0, 7); g.stroke();
      g.fillStyle = '#f4f0dc'; g.beginPath(); g.arc(c, c, 42, 0, 7); g.fill();
      g.fillStyle = '#c0392b'; for (let k = 0; k < 4; k++) { g.save(); g.translate(c, c); g.rotate(k * Math.PI / 2); g.fillRect(-6, -36, 12, 72); g.restore(); }
      g.fillStyle = '#7fc8b4'; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; g.beginPath(); g.arc(c + Math.cos(a) * 24, c + Math.sin(a) * 24, 9, 0, 7); g.fill(); }
    } else {
      g.fillStyle = '#d8f0a0'; g.fillRect(0, 40, w, 10);
      g.fillStyle = '#e9f3dc'; g.fillRect(0, 50, w, 18);
      for (let x = 4; x < w; x += 16) { g.fillStyle = '#2f8a35'; g.fillRect(x, 70, 12, 62); }
      for (let i = 0; i < 26; i++) { g.fillStyle = '#7fbf5a'; g.beginPath(); g.ellipse(10 + i * 10, 150 + (i % 3) * 14, 9, 7, 0, 0, 7); g.fill(); }
      g.fillStyle = '#c0392b'; g.beginPath(); g.arc(150, 150, 10, 0, 7); g.fill();
      g.fillStyle = '#7fc8b4'; g.beginPath(); g.arc(150, 172, 8, 0, 7); g.fill();
      g.fillStyle = '#e3eed2'; g.fillRect(0, 196, w, 16);
      g.fillStyle = '#3f8f35'; g.fillRect(90, 196, 14, 16);
    }
  });
}

export function buildPlantWorld({ quality }) {
  const low = quality === 'low';
  const group = new THREE.Group();
  const mat = materials();
  const R = rng(2);
  const lights = lightRig(group, { sky: 0xeef7ff, ground: 0x5a4a2a, key: 0xfff1d0, intensity: 1.0, keyPos: [5, 14, 7] });
  const sky = backdrop(group, '#bfe0f5', '#e9f1e2', 150);

  // greenhouse floor, cutaway soil profile (grow bed), frame
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), mat(0xb8b3a6, { roughness: 0.95 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -4.01; group.add(floor);
  const soilTex = canvasTexture(256, 256, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#4a3020'); grd.addColorStop(1, '#6e4a2e'); g.fillStyle = grd; g.fillRect(0, 0, w, h);
    const r = rng(4); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${150 + r() * 60},${110 + r() * 40},${70 + r() * 30},${0.25 + r() * 0.4})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3); }
  });
  const soil = new THREE.Mesh(new THREE.BoxGeometry(8, 4, 3), [mat(0x5a3d26), mat(0x5a3d26), mat(0x4e3420, { roughness: 1 }), mat(0x5a3d26), new THREE.MeshStandardMaterial({ map: soilTex, roughness: 1, transparent: true, opacity: 0.55, depthWrite: false }), mat(0x5a3d26)]);
  soil.position.set(0, -2, -1.5); group.add(soil);
  // back wall of the soil profile so roots read against it
  const back = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), new THREE.MeshStandardMaterial({ map: soilTex, roughness: 1 }));
  back.position.set(0, -2, -1.35); group.add(back);
  const frame = new THREE.Group();
  const beamMat = mat(0xdfe6ea, { metalness: 0.4, roughness: 0.4 });
  for (let x = -20; x <= 20; x += 5) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.15, 14, 0.15), beamMat); b.position.set(x, 3, -12); frame.add(b); }
  for (let y of [5, 10]) { const b = new THREE.Mesh(new THREE.BoxGeometry(40, 0.12, 0.12), beamMat); b.position.set(0, y, -12); frame.add(b); }
  for (let x = -20; x <= 20; x += 5) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 30), beamMat); b.position.set(x, 10, 0); frame.add(b); }
  group.add(frame);
  // background crop rows (low detail)
  const bg = [];
  const bgFruit = [];
  for (let row = 0; row < 2; row++) for (let i = 0; i < (low ? 10 : 16); i++) {
    const x = -22 + i * 3.0 + row * 1.5, z = -11 - row * 4;
    for (let k = 0; k < 4; k++) bg.push({ p: [x + (R() - 0.5) * 0.4, -1 + k * 2.2, z], s: [0.8 + R() * 0.25, 1.3, 0.7], r: [0, R() * 3, 0], c: new THREE.Color(0xa6d68a).lerp(new THREE.Color(0x7fbf6a), R()).getHex() });
    for (let k = 0; k < 3; k++) bgFruit.push({ p: [x + (R() - 0.5) * 1.0, -1.6 + R() * 1.4, z + 0.6], s: 0.16, c: R() > 0.5 ? 0xd8382a : 0x8fb84a });
  }
  group.add(instanced(blobGeometry(2, 0.35, 3), mat(0xffffff, { roughness: 0.9, map: leafTexture('healthy', 9) }), bg));
  group.add(instanced(new THREE.SphereGeometry(1, 10, 8), mat(0xffffff, { roughness: 0.4 }), bgFruit));
  const slabs = []; for (let row = 0; row < 2; row++) slabs.push({ p: [0, -3.6, -11 - row * 4], s: [44, 0.6, 0.9] });
  group.add(instanced(new THREE.BoxGeometry(1, 1, 1), mat(0xf0f0ea), slabs));
  const lampList = []; for (let x = -15; x <= 15; x += 6) lampList.push({ p: [x, 9.2, -3], s: [1.2, 0.25, 0.5] });
  const lamps = instanced(new THREE.BoxGeometry(1, 1, 1), mat(0xffd27a, { emissive: 0xffb84a, emissiveIntensity: 1.2 }), lampList); group.add(lamps);

  const tomato = buildTomatoPlant(mat, { low, seed: 3 });
  group.add(tomato.group);

  // cutaway "lenses": tissue sections beside each organ
  const lenses = new THREE.Group(); lenses.visible = false; group.add(lenses);
  const mkLens = (kind, pos, linkTo) => {
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.75, 40), new THREE.MeshBasicMaterial({ map: sectionTexture(kind), transparent: true, side: THREE.DoubleSide }));
    disc.position.copy(pos); lenses.add(disc);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.75, 0.82, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })); ring.position.copy(pos); lenses.add(ring);
    lenses.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([pos.clone().add(V(-0.75, 0, 0)), linkTo]), new THREE.LineBasicMaterial({ color: 0xffffff })));
    return pos;
  };
  const stemP = tomato.stemCurve.getPointAt(0.35);
  const lensStem = mkLens('stem', stemP.clone().add(V(2.2, 0.2, 0.8)), stemP);
  const rootP = tomato.taproot ? tomato.taproot.getPointAt(0.4) : V(0, -1.5, -0.3);
  const lensRoot = mkLens('root', rootP.clone().add(V(2.4, -0.2, 1.2)), rootP);
  const leafP = tomato.leafPositions[Math.floor(tomato.leafPositions.length * 0.55)].pos;
  const lensLeaf = mkLens('leaf', leafP.clone().add(V(1.6, 1.0, 1.2)), leafP);
  // meristems: growing tips glow when highlighted
  const meriMat = new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0.8 });
  const meristems = new THREE.Group(); meristems.visible = false; group.add(meristems);
  [tomato.stemCurve.getPointAt(1), ...tomato.rootTips.slice(0, low ? 6 : 12)].forEach(p => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), meriMat); m.position.copy(p); meristems.add(m); });

  // transport overlays
  const xylemFlow = new ParticleStream({ paths: tomato.xylemPaths, count: low ? 60 : 140, color: PAL.water, size: 0.045, speed: 0.08 });
  const phDown = tomato.phloemPaths.map(p => p.curve);
  const phloemFlow = new ParticleStream({ paths: phDown, count: low ? 50 : 110, color: PAL.sucrose, geometry: new THREE.BoxGeometry(0.07, 0.07, 0.07), speed: 0.06, seed: 11 });
  xylemFlow.mesh.visible = phloemFlow.mesh.visible = false;
  group.add(xylemFlow.mesh, phloemFlow.mesh);
  // gas exchange around the canopy (day: CO2 in & O2 out; night: CO2 out)
  const canopy = tomato.leafPositions.map(l => l.pos);
  const gasIn = canopy.map((p, i) => curve([p.clone().add(V(1.4, 0.6 + (i % 3) * 0.3, 0.8)), p.clone().add(V(0.6, 0.3, 0.3)), p]));
  const gasOut = canopy.map((p, i) => curve([p, p.clone().add(V(-0.6, 0.4, 0.3)), p.clone().add(V(-1.4, 0.9 + (i % 3) * 0.3, 0.8))]));
  const co2In = new ParticleStream({ paths: gasIn, count: 50, color: PAL.co2, size: 0.05, speed: 0.15, seed: 2 });
  const o2Out = new ParticleStream({ paths: gasOut, count: 50, color: PAL.o2, size: 0.05, speed: 0.15, seed: 6 });
  const co2Out = new ParticleStream({ paths: gasOut, count: 30, color: PAL.co2, size: 0.05, speed: 0.12, seed: 12 });
  [co2In, o2Out, co2Out].forEach(s => { s.mesh.visible = false; s.setAmount(0); group.add(s.mesh); });

  const H = tomato.H;
  const a = anchors({
    plant: [0, H * 0.6, 0], leaf: leafP, stem: stemP, root: rootP, rootTip: tomato.rootTips[1] || V(0, -3, -0.3), shootTip: tomato.stemCurve.getPointAt(1).add(V(0, 0.15, 0)),
    flower: [0, H * 0.9, 0], fruit: tomato.fruits[0] || V(0.5, 2, 0), soil: [3, -1.2, 0], lensStem, lensRoot, lensLeaf, greenhouse: [-10, 7, -10]
  });
  const views = {
    intro: { pos: [16, 10, 26], target: [0, 2, 0], fov: 45 },
    overview: { pos: [7, 4, 12], target: [0, 1.5, 0], fov: 45 },
    organs: { pos: [5, 3.2, 9], target: [0, 1.6, 0], fov: 45 },
    cutaway: { pos: [4.5, 1.6, 9.5], target: [1.2, 0.6, 0], fov: 50 },
    roots: { pos: [2, -1.5, 6], target: [0, -1.8, -0.5], fov: 50 },
    canopy: { pos: [4, 5, 7], target: [0, 3.8, 0], fov: 45 },
    fruit: { pos: [3, 2.5, 5], target: tomato.fruits[0] ? tomato.fruits[0].toArray() : [0, 2, 0], fov: 45 }
  };
  let options = { overlay: 'none', cutaway: false, meristems: false, day: 1, gas: false, xylemRate: 1, phloemRate: 1, net: 1 };
  const skyDay = new THREE.Color(0xffffff), skyNight = new THREE.Color(0x26304a);
  const rawFade = dt => dt || 1 / 60; // keep fading while paused so the state is never stuck half-way
  function update(dt, t) {
    lenses.visible = options.cutaway; meristems.visible = options.meristems;
    meristems.children.forEach((m, i) => m.scale.setScalar(1 + 0.3 * Math.sin(t * 3 + i)));
    xylemFlow.mesh.visible = options.overlay === 'xylem' || options.overlay === 'both';
    phloemFlow.mesh.visible = options.overlay === 'phloem' || options.overlay === 'both';
    xylemFlow.speed = 0.08 * options.xylemRate; phloemFlow.speed = 0.06 * options.phloemRate;
    if (xylemFlow.mesh.visible) xylemFlow.update(dt);
    if (phloemFlow.mesh.visible) phloemFlow.update(dt);
    lights.dir.intensity = 1.7 * options.day; lights.hemi.intensity = 0.25 + 0.85 * options.day;
    sky.material.color.copy(skyNight).lerp(skyDay, options.day);
    lamps.material.emissiveIntensity = 1.2 * options.day;
    // day/night gas exchange: the two directions cross-fade with the size of the net rate,
    // so values near the compensation point never toggle the streams on and off
    const showGas = options.gas, n = Math.max(-1, Math.min(1, options.net * 4));
    co2In.amount = o2Out.amount = showGas ? Math.max(0, n) : 0; co2Out.amount = showGas ? Math.max(0, -n) : 0;
    for (const s of [co2In, o2Out, co2Out]) { s.mesh.visible = s.level > 0.003 || s.amount > 0; if (s.mesh.visible) s.update(dt, rawFade(dt)); }
  }
  return { group, update, anchors: a, views, background: 0xdcecf2, fog: new THREE.Fog(0xe6f0ee, 30, 90), minDistance: 1, maxDistance: 60, setOption(k, v) { options[k] = v; } };
}
