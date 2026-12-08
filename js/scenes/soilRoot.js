/**
 * FLAGSHIP 1 — Beneath the soil: root hair zone of a young tomato root.
 * Scale: 1 scene unit ≈ 25 µm. Root diameter ≈ 0.2 mm; root hairs up to ~0.25 mm.
 * Root hairs are outgrowths of single epidermal cells (built from the same
 * surface and material as their parent cell, with a flared continuous base).
 */
import { THREE, PAL, materials, lightRig, backdrop, rng, taperedTube, blobGeometry, canvasTexture, ParticleStream, anchors, instanced, mergeGeometries, RoundedBoxGeometry, V, curve } from './common.js';

const R = 2.0;          // root radius
const X_TIP = 10.5, X_END = -15;
const CELLS_AROUND = 18;

function cellLengthAt(x) {            // cells are small in the meristem and longer further back
  if (x > 8.5) return 0.35;            // root cap / meristem
  if (x > 5) return 0.6;               // meristem → elongation
  if (x > 1) return 1.1 + (5 - x) * 0.3;
  return 2.4;                          // mature: root hair zone
}

function crossSectionTexture() {
  return canvasTexture(512, 512, (g, w, h) => {
    const c = w / 2, rr = w / 2 - 4, Rr = rng(11);
    g.fillStyle = '#d9e7bd'; g.fillRect(0, 0, w, h);
    // epidermis ring
    g.fillStyle = '#eef1d6'; g.beginPath(); g.arc(c, c, rr, 0, 7); g.fill();
    // cortex parenchyma cells (large, with intercellular spaces)
    for (let ring = 0; ring < 6; ring++) {
      const rad = rr * (0.9 - ring * 0.085), n = Math.floor(34 - ring * 3.5), cs = rr * 0.042;
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2 + ring * 0.25;
        g.fillStyle = ring === 0 ? '#e9ecd0' : '#dce6c0'; g.strokeStyle = '#8fa86a'; g.lineWidth = 2;
        g.beginPath(); g.ellipse(c + Math.cos(a) * rad, c + Math.sin(a) * rad, cs * (1.2 + Rr() * 0.2), cs, a, 0, 7); g.fill(); g.stroke();
      }
    }
    // endodermis ring with Casparian strip
    const er = rr * 0.38;
    for (let i = 0; i < 26; i++) {
      const a = i / 26 * Math.PI * 2;
      g.fillStyle = '#e8dcae'; g.strokeStyle = '#7a6a3a'; g.lineWidth = 2;
      g.beginPath(); g.ellipse(c + Math.cos(a) * er, c + Math.sin(a) * er, rr * 0.05, rr * 0.03, a + Math.PI / 2, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#b5332b'; g.beginPath(); g.arc(c + Math.cos(a + Math.PI / 26) * er, c + Math.sin(a + Math.PI / 26) * er, 3, 0, 7); g.fill();
    }
    // stele: pericycle + phloem between xylem arms (tetrarch)
    g.fillStyle = '#eef3dc'; g.beginPath(); g.arc(c, c, er * 0.86, 0, 7); g.fill();
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2 + Math.PI / 4;
      g.fillStyle = '#8fd1c0';
      for (let j = 0; j < 7; j++) { g.beginPath(); g.arc(c + Math.cos(a) * er * 0.55 + (Rr() - 0.5) * 14, c + Math.sin(a) * er * 0.55 + (Rr() - 0.5) * 14, 5, 0, 7); g.fill(); }
    }
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2;
      for (let j = 0; j < 5; j++) {
        const d = er * (0.12 + j * 0.15), s = 4 + (4 - j) * 3.2;
        g.fillStyle = '#f7f0dc'; g.strokeStyle = '#c0392b'; g.lineWidth = 3;
        g.beginPath(); g.arc(c + Math.cos(a) * d, c + Math.sin(a) * d, s, 0, 7); g.fill(); g.stroke();
      }
    }
  });
}

export function buildSoilRoot({ quality }) {
  const low = quality === 'low';
  const group = new THREE.Group();
  const mat = materials();
  const R1 = rng(42);
  lightRig(group, { sky: 0xfff0d8, ground: 0x3a2414, key: 0xfff2d6, intensity: 0.95, keyPos: [4, 12, 8] });
  backdrop(group, '#5a3d26', '#1a0f08');

  const rootGroup = new THREE.Group(); group.add(rootGroup);

  // core (cortex) cylinder behind the epidermal cells
  const core = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.25, R - 0.25, X_TIP - X_END - 1.5, 36, 1, true), mat(0xdfe6c2, { side: THREE.DoubleSide }));
  core.rotation.z = Math.PI / 2; core.position.x = (X_TIP + X_END) / 2 - 0.75; rootGroup.add(core);
  // cut end: cross-section (epidermis, cortex, endodermis, stele with xylem & phloem)
  const cap = new THREE.Mesh(new THREE.CircleGeometry(R, 48), new THREE.MeshStandardMaterial({ map: crossSectionTexture(), roughness: 0.8 }));
  cap.rotation.y = -Math.PI / 2; cap.position.x = X_END; rootGroup.add(cap);

  // epidermal cells (instanced rounded boxes)
  const cellGeo = new RoundedBoxGeometry(1, 1, 1, 2, 0.35);
  const cells = []; const hairCells = [];
  let x = X_TIP - 1.2, ringIdx = 0;
  while (x > X_END + 0.2) {
    const L = cellLengthAt(x);
    const w = 2 * Math.PI * R / CELLS_AROUND;
    for (let k = 0; k < CELLS_AROUND; k++) {
      const th = (k + (ringIdx % 2) * 0.5) / CELLS_AROUND * Math.PI * 2;
      const tint = 0xe8e2c8 + ((R1() * 0x10) | 0) * 0x010101;
      cells.push({ p: [x - L / 2, Math.cos(th) * (R - 0.12), Math.sin(th) * (R - 0.12)], r: [th, 0, 0], s: [L * 0.97, 0.42, w * 0.96], c: tint });
      if (x < 1.2 && x - L > X_END + 1 && (k + ringIdx) % 3 === 0) hairCells.push({ x: x - L / 2, th, L, w, age: (1.2 - x) / 16 });
    }
    x -= L; ringIdx++;
  }
  const epi = instanced(cellGeo, mat(0xffffff, { roughness: 0.7 }), cells);
  rootGroup.add(epi);

  // root cap: dome of small cells
  const capGeo = new THREE.SphereGeometry(R * 0.98, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2);
  const capTex = canvasTexture(256, 128, (g, w, h) => {
    g.fillStyle = '#efe6c8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b8a77a'; g.lineWidth = 2;
    for (let yy = 0; yy < h; yy += 12) for (let xx = (yy / 12 % 2) * 8; xx < w; xx += 16) g.strokeRect(xx, yy, 16, 12);
  });
  const rootCap = new THREE.Mesh(capGeo, new THREE.MeshStandardMaterial({ map: capTex, roughness: 0.8 }));
  rootCap.rotation.z = -Math.PI / 2; rootCap.scale.set(1, 1.4, 1); rootCap.position.x = X_TIP - 1.2; rootGroup.add(rootCap);

  // root hairs: outgrowths of individual epidermal cells
  const hairCount = low ? Math.ceil(hairCells.length * 0.5) : hairCells.length;
  const chosen = hairCells.filter((_, i) => !low || i % 2 === 0).slice(0, hairCount);
  const hairGeos = [], hairPaths = [];
  const featured = chosen.reduce((best, h) => {
    const score = Math.abs(h.x + 5) + Math.abs(h.th - Math.PI * 0.05) * 3;
    return score < best.score ? { h, score } : best;
  }, { h: chosen[0], score: 1e9 }).h;
  for (const h of chosen) {
    const radial = V(0, Math.cos(h.th), Math.sin(h.th));
    const tangent = V(0, -Math.sin(h.th), Math.cos(h.th));
    const base = V(h.x, 0, 0).addScaledVector(radial, R - 0.25);
    const len = 3 + Math.min(1, h.age * 1.4) * 6 + R1() * 1.5;
    const bend = (R1() - 0.5) * 1.6, lean = (R1() - 0.5) * 1.2;
    const pts = [];
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      pts.push(base.clone().addScaledVector(radial, t * len + 0.05)
        .addScaledVector(tangent, bend * t * t * len * 0.25)
        .add(V(lean * t * len * 0.15, 0, 0)));
    }
    const c = new THREE.CatmullRomCurve3(pts);
    hairPaths.push({ curve: c, h });
    const r = t => 0.13 + 0.34 * Math.exp(-t * 22) - (t > 0.97 ? (t - 0.97) * 3 : 0);
    if (h !== featured) hairGeos.push(taperedTube(c, 40, 8, r));
  }
  const hairMat = mat(0xece5cc, { roughness: 0.55 });
  if (hairGeos.length) rootGroup.add(new THREE.Mesh(mergeGeometries(hairGeos), hairMat));

  // featured root hair cell: shown with a translucent wall so the inside can be seen
  const fH = hairPaths.find(p => p.h === featured);
  const fRadial = V(0, Math.cos(featured.th), Math.sin(featured.th));
  const fBase = V(featured.x, 0, 0).addScaledVector(fRadial, R - 0.12);
  const featuredGroup = new THREE.Group(); rootGroup.add(featuredGroup);
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf2ecd2, transparent: true, opacity: 0.38, depthWrite: false, roughness: 0.4 });
  const fBody = new THREE.Mesh(cellGeo, wallMat);
  fBody.position.copy(fBase); fBody.rotation.x = featured.th; fBody.scale.set(featured.L * 0.97, 0.44, (2 * Math.PI * R / CELLS_AROUND) * 0.96);
  const fHair = new THREE.Mesh(taperedTube(fH.curve, 48, 12, t => 0.13 + 0.34 * Math.exp(-t * 22)), wallMat);
  featuredGroup.add(fBody, fHair);
  // cell membrane (continuous, just inside the wall), cytoplasm, vacuole and nucleus
  const memMat = mat(0x9ed36a, { transparent: true, opacity: 0.35, depthWrite: false });
  featuredGroup.add(new THREE.Mesh(taperedTube(fH.curve, 40, 10, t => 0.1 + 0.3 * Math.exp(-t * 22)), memMat));
  const vac = new THREE.Mesh(taperedTube(new THREE.CatmullRomCurve3(fH.curve.getPoints(20).slice(1, 15)), 30, 10, t => 0.07 + 0.2 * Math.exp(-t * 10)), mat(0xbfd9f2, { transparent: true, opacity: 0.55, depthWrite: false }));
  featuredGroup.add(vac);
  const nucPos = fH.curve.getPointAt(0.55);
  const nucleus = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), mat(PAL.nucleus));
  nucleus.scale.set(1, 1.6, 1); nucleus.position.copy(nucPos); featuredGroup.add(nucleus);

  // transport proteins in the featured hair membrane
  const proteinSites = [];
  const protGeo = new THREE.CylinderGeometry(0.07, 0.07, 0.22, 10, 1, true);
  const protMat = mat(0xb06ad8, { emissive: 0x5a2a80, emissiveIntensity: 0.4, side: THREE.DoubleSide });
  for (let i = 0; i < 6; i++) {
    const t = 0.18 + i * 0.12;
    const p = fH.curve.getPointAt(t), tg = fH.curve.getTangentAt(t);
    const side = V(1, 0, 0).cross(tg).normalize();
    const pos = p.clone().addScaledVector(side, 0.14 * (i % 2 ? 1 : -1));
    const m = new THREE.Mesh(protGeo, protMat);
    m.position.copy(pos); m.quaternion.setFromUnitVectors(V(0, 1, 0), side.clone().multiplyScalar(i % 2 ? 1 : -1));
    featuredGroup.add(m); proteinSites.push({ pos, out: side.clone().multiplyScalar(i % 2 ? 1 : -1), mesh: m });
  }

  const fTip = fH.curve.getPointAt(0.98);
  const views = {
    overview: { pos: [6, 12, 22], target: [-2, 2, 0], fov: 50 },
    hairZone: { pos: [fBase.x + 4, fBase.y + 5, fBase.z + 9], target: [fBase.x, fBase.y + 3, fBase.z], fov: 50 },
    osmosis: { pos: [fBase.x + 2.6, fH.curve.getPointAt(0.5).y + 0.6, fH.curve.getPointAt(0.5).z + 3.4], target: fH.curve.getPointAt(0.55).toArray(), fov: 45 },
    active: { pos: [proteinSites[2].pos.x + 1.6, proteinSites[2].pos.y + 0.4, proteinSites[2].pos.z + 2.0], target: proteinSites[2].pos.toArray(), fov: 45 },
    cutEnd: { pos: [X_END - 6, 1.5, 1.5], target: [X_END, 0, 0], fov: 45 },
    tip: { pos: [X_TIP + 3, 5, 9], target: [X_TIP - 3, 0, 0], fov: 45 }
  };
  const corridors = Object.values(views).map(v => [V(...v.pos), V(...v.target)]);
  const segDist = (p, a, b) => { const ab = b.clone().sub(a), t = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / ab.lengthSq())); return p.distanceTo(a.clone().addScaledVector(ab, t)); };
  // soil particles: sand, silt, clay aggregates; rejected where they would intersect the root or hairs
  const samples = hairPaths.flatMap(hp => hp.curve.getPoints(14));
  const fSamples = fH.curve.getPoints(30);
  const particles = [];
  const N = low ? 140 : 300;
  let tries = 0;
  while (particles.length < N && tries < N * 30) {
    tries++;
    const px = X_END + 1 + R1() * (X_TIP - X_END + 2);
    const ang = R1() * Math.PI * 2, rad = R + 0.6 + Math.pow(R1(), 0.7) * 11;
    const p = V(px, Math.cos(ang) * rad, Math.sin(ang) * rad);
    const kind = R1();
    const size = kind < 0.35 ? 0.8 + R1() * 1.0 : kind < 0.8 ? 0.3 + R1() * 0.35 : 0.2 + R1() * 0.15;
    if (corridors.some(([a, b]) => segDist(p, a, b) < size + 1.2)) continue;
    if (p.x > X_TIP - 1 && p.distanceTo(V(X_TIP, 0, 0)) < size + 2.2) continue;
    let ok = true;
    for (const s of samples) if (s.distanceTo(p) < size + 0.3) { ok = false; break; }
    if (ok) for (const s of fSamples) if (s.distanceTo(p) < size + 0.9) { ok = false; break; }
    if (ok) for (const q of particles) if (q.pos.distanceTo(p) < (size + q.size) * 0.8) { ok = false; break; }
    if (!ok) continue;
    particles.push({ pos: p, size, kind });
  }
  const soilGeos = [blobGeometry(low ? 1 : 2, 0.22, 1), blobGeometry(low ? 1 : 2, 0.3, 5, [1, 0.8, 1.1]), blobGeometry(1, 0.2, 9, [1.2, 0.55, 1])];
  const soilCols = [0x7b5534, 0x9a7048, 0x5e3f26, 0x8d7a62, 0x6b4a32];
  for (let g = 0; g < 3; g++) {
    const list = particles.filter((_, i) => i % 3 === g).map(q => ({ p: q.pos.toArray(), r: [R1() * 3, R1() * 3, R1() * 3], s: q.size, c: soilCols[(R1() * soilCols.length) | 0] }));
    group.add(instanced(soilGeos[g], mat(0xffffff, { roughness: 0.95 }), list));
  }
  // water films: thin layers of soil water around particles near the root
  const wet = particles.filter(q => Math.hypot(q.pos.y, q.pos.z) < R + 8);
  const filmMat = new THREE.MeshStandardMaterial({ color: PAL.waterFilm, transparent: true, opacity: 0.22, depthWrite: false, roughness: 0.1, metalness: 0.1, emissive: 0x2a6aa0, emissiveIntensity: 0.35 });
  group.add(instanced(blobGeometry(1, 0.22, 1), filmMat, wet.map(q => ({ p: q.pos.toArray(), s: q.size * 1.16 }))));

  // water movement: from soil water films into root hairs (osmosis), then across the cortex
  const waterPaths = [];
  for (const hp of hairPaths.filter((_, i) => i % 2 === 0)) {
    const tip = hp.curve.getPointAt(0.6 + R1() * 0.35);
    const near = wet.reduce((b, q) => { const d = q.pos.distanceTo(tip); return d < b.d ? { q, d } : b; }, { q: null, d: 1e9 }).q;
    const start = near ? near.pos.clone().lerp(tip, 0.5) : tip.clone().multiplyScalar(1.2);
    const pts = [start, tip, hp.curve.getPointAt(0.3), hp.curve.getPointAt(0.02), V(hp.h.x, 0, 0).add(V(0, Math.cos(hp.h.th), Math.sin(hp.h.th)).multiplyScalar(0.4))];
    waterPaths.push(new THREE.CatmullRomCurve3(pts));
  }
  const water = new ParticleStream({ paths: waterPaths, count: low ? 70 : 160, color: PAL.water, size: 0.055, speed: 0.12 });
  group.add(water.mesh);
  // featured hair: osmosis stream into the hair through the membrane
  const fWaterPaths = [];
  for (let i = 0; i < 8; i++) {
    const t = 0.25 + i * 0.09, p = fH.curve.getPointAt(t);
    const out = V(1, 0, 0).cross(fH.curve.getTangentAt(t)).normalize().multiplyScalar(i % 2 ? 1 : -1);
    fWaterPaths.push(new THREE.CatmullRomCurve3([p.clone().addScaledVector(out, 1.4), p.clone().addScaledVector(out, 0.5), p, fH.curve.getPointAt(Math.max(0.02, t - 0.2)), fBase.clone().multiplyScalar(0.6)]));
  }
  const fWater = new ParticleStream({ paths: fWaterPaths, count: 36, color: PAL.water, size: 0.045, speed: 0.1, seed: 3 });
  group.add(fWater.mesh);

  // mineral ions: active transport through membrane proteins (against the concentration gradient)
  const ionPaths = proteinSites.map(s => new THREE.CatmullRomCurve3([s.pos.clone().addScaledVector(s.out, 1.6), s.pos.clone().addScaledVector(s.out, 0.6), s.pos.clone().addScaledVector(s.out, 0.12), s.pos.clone().addScaledVector(s.out, -0.12), s.pos.clone().addScaledVector(s.out, -0.25).lerp(fBase, 0.15)]));
  const nitrateIons = new ParticleStream({ paths: ionPaths.filter((_, i) => i % 2 === 0), count: 14, color: PAL.nitrate, geometry: new THREE.OctahedronGeometry(0.075), speed: 0.08, seed: 9 });
  const mgIons = new ParticleStream({ paths: ionPaths.filter((_, i) => i % 2 === 1), count: 10, color: PAL.magnesium, geometry: new THREE.TetrahedronGeometry(0.08), speed: 0.07, seed: 13 });
  group.add(nitrateIons.mesh, mgIons.mesh);
  // free ions drifting in soil water (low concentration outside the root)
  const free = []; for (let i = 0; i < (low ? 30 : 70); i++) { const q = wet[(R1() * wet.length) | 0]; if (!q) break; const d = V(R1() - 0.5, R1() - 0.5, R1() - 0.5).normalize(); free.push({ base: q.pos.clone().addScaledVector(d, q.size * 1.08), kind: i % 3 ? 'n' : 'm', ph: R1() * 6 }); }
  const freeN = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.075), mat(PAL.nitrate, { emissive: PAL.nitrate, emissiveIntensity: 0.3 }), free.length);
  const freeM = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.08), mat(PAL.magnesium, { emissive: PAL.magnesium, emissiveIntensity: 0.3 }), free.length);
  group.add(freeN, freeM);
  // inside the cell: higher ion concentration (shown as more ions inside the featured hair)
  const insideIons = [];
  for (let i = 0; i < 12; i++) insideIons.push({ p: fH.curve.getPointAt(0.05 + R1() * 0.85).add(V((R1() - 0.5) * 0.12, (R1() - 0.5) * 0.12, (R1() - 0.5) * 0.12)).toArray(), s: 1, r: [R1() * 3, R1() * 3, 0] });
  featuredGroup.add(instanced(new THREE.OctahedronGeometry(0.06), mat(PAL.nitrate, { emissive: PAL.nitrate, emissiveIntensity: 0.3 }), insideIons));
  // energy from respiration (ATP) pulses at the transport proteins
  const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.8 });
  const sparks = proteinSites.map(s => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), sparkMat); m.position.copy(s.pos).addScaledVector(s.out, -0.18); featuredGroup.add(m); return m; });
  // mitochondria in the hair cell cytoplasm (respiration releases the energy)
  const mito = []; for (let i = 0; i < 6; i++) mito.push({ p: fH.curve.getPointAt(0.1 + i * 0.13).add(V(0.05, 0, 0)).toArray(), r: [R1() * 3, R1() * 3, 0], s: 1 });
  featuredGroup.add(instanced(new THREE.CapsuleGeometry(0.035, 0.09, 4, 8), mat(PAL.mitochondrion), mito));

  // water across the cortex towards the xylem (seen at the cut end)
  const cortexPaths = [];
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; cortexPaths.push(curve([[X_END - 0.02, Math.cos(a) * R * 0.95, Math.sin(a) * R * 0.95], [X_END - 0.03, Math.cos(a + 0.2) * R * 0.6, Math.sin(a + 0.2) * R * 0.6], [X_END - 0.03, Math.cos(a) * R * 0.35, Math.sin(a) * R * 0.35], [X_END - 0.04, Math.cos(Math.round(a / (Math.PI / 2)) * Math.PI / 2) * R * 0.12, Math.sin(Math.round(a / (Math.PI / 2)) * Math.PI / 2) * R * 0.12]])); }
  const cortexWater = new ParticleStream({ paths: cortexPaths, count: 40, color: PAL.water, size: 0.06, speed: 0.1, seed: 21 });
  group.add(cortexWater.mesh);

  const a = anchors({
    rootHair: fH.curve.getPointAt(0.75), rootHairBase: fBase.clone().addScaledVector(fRadial, 0.3), nucleus: nucPos,
    vacuole: fH.curve.getPointAt(0.35), membrane: fH.curve.getPointAt(0.85).add(V(0.15, 0, 0)), protein: proteinSites[2].pos,
    soilParticle: particles.find(q => q.size > 1.2 && q.pos.distanceTo(fTip) < 8)?.pos.clone() ?? V(-2, 6, 3),
    waterFilm: wet.find(q => q.pos.distanceTo(fTip) < 5)?.pos.clone().add(V(0, 0.8, 0)) ?? V(-4, 7, 2),
    airSpace: fTip.clone().add(V(1.2, 0.5, 1.2)),
    epidermis: V(-8, R * Math.cos(0.4), R * Math.sin(0.4)),
    rootCap: V(X_TIP, 0, 0), meristem: V(X_TIP - 2.2, R * 0.8, R * 0.6), elongation: V(3, R, 0.3),
    cortex: V(X_END, R * 0.65, 0), endodermis: V(X_END, R * 0.38 * 0.7, -R * 0.38 * 0.7), xylem: V(X_END, 0.02, 0), phloem: V(X_END, R * 0.27, R * 0.27),
    ionOutside: fTip.clone().add(V(0.6, -0.4, 0.6))
  });


  let options = { showWater: true, showIons: true, uptakeRate: 1 };
  const dummy = new THREE.Object3D();
  function update(dt, t) {
    const k = options.uptakeRate;
    water.speed = 0.12 * k; fWater.speed = 0.1 * k; cortexWater.speed = 0.1 * k;
    water.mesh.visible = fWater.mesh.visible = cortexWater.mesh.visible = options.showWater;
    nitrateIons.mesh.visible = mgIons.mesh.visible = freeN.visible = freeM.visible = options.showIons;
    water.update(dt); fWater.update(dt); cortexWater.update(dt); nitrateIons.update(dt); mgIons.update(dt);
    free.forEach((f, i) => {
      dummy.position.copy(f.base).add(V(Math.sin(t * 0.7 + f.ph) * 0.12, Math.cos(t * 0.6 + f.ph) * 0.12, Math.sin(t * 0.5 + f.ph * 2) * 0.12));
      dummy.rotation.set(t + f.ph, t * 0.7, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
      const hide = new THREE.Matrix4().makeScale(0, 0, 0);
      freeN.setMatrixAt(i, f.kind === 'n' ? dummy.matrix : hide); freeM.setMatrixAt(i, f.kind === 'm' ? dummy.matrix : hide);
    });
    freeN.instanceMatrix.needsUpdate = freeM.instanceMatrix.needsUpdate = true;
    sparks.forEach((s, i) => { const p = 0.5 + 0.5 * Math.sin(t * 4 + i); s.scale.setScalar(0.4 + p); s.visible = options.showIons; });
  }

  return {
    group, update, anchors: a, views,
    background: 0x2a1a0f, fog: new THREE.Fog(0x2a1a0f, 18, 60), minDistance: 0.5, maxDistance: 45,
    setOption(k, v) { options[k] = v; }
  };
}
