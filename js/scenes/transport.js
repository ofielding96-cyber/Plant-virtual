/**
 * Checkpoint 3 environments: stem cross-section, xylem vessel interior, phloem.
 * Representative plant: young tomato stem — a ring of discrete vascular bundles
 * (phloem outside, xylem inside, cambium between). Tomato (Solanaceae) bundles
 * are bicollateral: a small internal phloem strand sits inside the xylem.
 */
import { THREE, PAL, materials, lightRig, backdrop, rng, canvasTexture, ParticleStream, anchors, instanced, V, curve, mergeGeometries } from './common.js';
import { ELEMENTS } from '../sim/molecules.js';

const BUNDLES = 9, RB = 3.3, TOP = 0, BOT = -8, WEDGE_TO = -4;
const inWedge = a => { const x = ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); return x > 0.05 && x < Math.PI / 2 - 0.05; };

export function buildStem({ quality }) {
  const low = quality === 'low';
  const group = new THREE.Group(); const mat = materials(); const R = rng(8);
  lightRig(group, { sky: 0xf3fbea, ground: 0x6b7a50, key: 0xfff5e0, intensity: 1.05, keyPos: [3, 12, 9] });
  backdrop(group, '#eef6e6', '#9bb58a');
  const hex = new THREE.CylinderGeometry(1, 1, 1, 6);
  const tube = new THREE.CylinderGeometry(1, 1, 1, 14, 1, true);
  const columns = { pith: [], cortex: [], phloem: [], xylem: [], cambium: [], ip: [] };
  const col = (list, x, z, r, colour, a) => {
    const short = inWedge(a);
    const h = short ? WEDGE_TO - BOT : TOP - BOT, y = short ? (BOT + WEDGE_TO) / 2 : (BOT + TOP) / 2;
    list.push({ p: [x, y, z], s: [r, h, r], r: [0, R() * 1, 0], c: colour });
  };
  // pith: large parenchyma
  for (let ring = 0; ring < 6; ring++) {
    const rad = ring * 0.42, n = Math.max(1, Math.round(ring * 6.2));
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + ring; col(columns.pith, Math.cos(a) * rad, Math.sin(a) * rad, 0.24, 0xf1eedb, a); }
  }
  // cortex (with collenchyma just under the epidermis)
  for (let ring = 0; ring < 5; ring++) {
    const rad = 4.0 + ring * 0.24, n = Math.round(2 * Math.PI * rad / 0.27);
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + ring * 0.1; col(columns.cortex, Math.cos(a) * rad, Math.sin(a) * rad, 0.135, ring > 2 ? 0xcfe3ae : 0xdbe9bf, a); }
  }
  // interfascicular parenchyma between bundles
  for (let i = 0; i < 90; i++) { const a = i / 90 * Math.PI * 2; const k = (a / (2 * Math.PI)) * BUNDLES; if (Math.abs(k - Math.round(k)) < 0.28) continue; for (const rr of [2.75, 3.15, 3.55]) col(columns.pith, Math.cos(a) * rr, Math.sin(a) * rr, 0.19, 0xe9ebd2, a); }
  // vascular bundles
  for (let b = 0; b < BUNDLES; b++) {
    const a0 = b / BUNDLES * Math.PI * 2;
    const at = (r, da) => [Math.cos(a0 + da) * r, Math.sin(a0 + da) * r];
    for (let k = 0; k < 16; k++) { const [x, z] = at(3.75 + (k % 3) * 0.12, (Math.floor(k / 3) - 2.5) * 0.045); col(columns.phloem, x, z, 0.065 + R() * 0.02, PAL.phloem, a0); }
    for (let k = 0; k < 7; k++) { const [x, z] = at(3.5, (k - 3) * 0.035); col(columns.cambium, x, z, 0.06, 0xb9dd9a, a0); }
    const vessels = [[3.2, 0, 0.17], [3.15, -0.07, 0.13], [3.15, 0.07, 0.13], [2.95, -0.04, 0.12], [2.95, 0.04, 0.12], [2.78, 0, 0.09], [3.3, -0.12, 0.08], [3.3, 0.12, 0.08]];
    for (const [r, da, s] of vessels) { const [x, z] = at(r, da); col(columns.xylem, x, z, s, PAL.lignin, a0); }
    for (let k = 0; k < 4; k++) { const [x, z] = at(2.52, (k - 1.5) * 0.04); col(columns.ip, x, z, 0.05, PAL.phloem, a0); }
  }
  group.add(instanced(hex, mat(0xffffff, { roughness: 0.75 }), columns.pith));
  group.add(instanced(hex, mat(0xffffff, { roughness: 0.75 }), columns.cortex));
  group.add(instanced(hex, mat(0xffffff, { roughness: 0.55 }), [...columns.phloem, ...columns.ip]));
  group.add(instanced(hex, mat(0xffffff, { roughness: 0.6 }), columns.cambium));
  group.add(instanced(tube, mat(0xffffff, { roughness: 0.45, side: THREE.DoubleSide }), columns.xylem));
  // dark lumen discs inside each vessel (hollow tubes) and the water column
  group.add(instanced(new THREE.CircleGeometry(1, 14), mat(0x3a78a8, { roughness: 0.2 }), columns.xylem.map(c => ({ p: [c.p[0], c.p[1] + c.s[1] / 2 - 0.08, c.p[2]], r: [-Math.PI / 2, 0, 0], s: [c.s[0] * 0.8, c.s[0] * 0.8, 1] }))));
  // epidermis + cuticle ring and the rest of the stem below
  const epi = new THREE.Mesh(new THREE.CylinderGeometry(5.25, 5.25, TOP - BOT, 64, 1, true, Math.PI / 2, Math.PI * 1.5), mat(0x5c9a3a, { side: THREE.DoubleSide, roughness: 0.5 }));
  epi.position.y = (TOP + BOT) / 2; group.add(epi);
  const epiLow = new THREE.Mesh(new THREE.CylinderGeometry(5.25, 5.25, WEDGE_TO - BOT, 64, 1, true, 0, Math.PI / 2), mat(0x5c9a3a, { side: THREE.DoubleSide }));
  epiLow.position.y = (WEDGE_TO + BOT) / 2; group.add(epiLow);
  // stem hairs (trichomes) on the surface
  const hairs = []; for (let i = 0; i < (low ? 40 : 110); i++) { const a = Math.PI / 2 + R() * Math.PI * 1.5, y = BOT + R() * (TOP - BOT); hairs.push({ p: [Math.cos(a) * 5.55, y, Math.sin(a) * 5.55], r: [0, -a, Math.PI / 2], s: [0.03, 0.6, 0.03] }); }
  group.add(instanced(new THREE.CylinderGeometry(0.4, 1, 1, 5), mat(0xd9ecc0), hairs));

  // longitudinal view in the wedge: the bundle at 45° shown running up the stem
  const aW = Math.PI / 4, cw = Math.cos(aW), sw = Math.sin(aW);
  const helixTex = canvasTexture(64, 256, (g, w, h) => { g.fillStyle = '#e9d9a8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a77b28'; g.lineWidth = 7; for (let y = -20; y < h + 20; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 14); g.stroke(); } }, { repeat: [1, 3] });
  const pitTex = canvasTexture(64, 256, (g, w, h) => { g.fillStyle = '#c99d42'; g.fillRect(0, 0, w, h); for (let y = 6; y < h; y += 14) for (let x = 6 + (y / 14 % 2) * 8; x < w; x += 16) { g.fillStyle = '#f2e6c0'; g.beginPath(); g.ellipse(x, y, 5, 3, 0, 0, 7); g.fill(); g.fillStyle = '#6b4b14'; g.fillRect(x - 1, y - 1, 2, 2); } }, { repeat: [2, 3] });
  const wedgeH = TOP - WEDGE_TO;
  const longV = [];
  [[2.95, PAL.lignin, 0.14, helixTex], [3.12, PAL.lignin, 0.18, pitTex], [3.3, PAL.lignin, 0.15, pitTex]].forEach(([r, c, rad, tex], i) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, wedgeH, 16, 1, true), mat(0xffffff, { map: tex, side: THREE.DoubleSide }));
    m.position.set(cw * r + (i - 1) * 0.0, (TOP + WEDGE_TO) / 2, sw * r); group.add(m); longV.push(m);
  });
  const sieveTubes = [];
  [3.72, 3.88].forEach(r => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, wedgeH, 10), mat(PAL.phloem, { roughness: 0.5 }));
    m.position.set(cw * r, (TOP + WEDGE_TO) / 2, sw * r); group.add(m); sieveTubes.push(m);
    for (let y = WEDGE_TO + 0.5; y < TOP; y += 0.7) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.04, 10), mat(0x3c8a74)); p.position.set(cw * r, y, sw * r); group.add(p); }
  });
  // flowing contents in the longitudinal view
  const up = [curve([[cw * 3.12, WEDGE_TO, sw * 3.12], [cw * 3.12, TOP + 0.2, sw * 3.12]]), curve([[cw * 3.3, WEDGE_TO, sw * 3.3], [cw * 3.3, TOP + 0.2, sw * 3.3]]), curve([[cw * 2.95, WEDGE_TO, sw * 2.95], [cw * 2.95, TOP + 0.2, sw * 2.95]])];
  const water = new ParticleStream({ paths: up, count: 45, color: PAL.water, size: 0.05, speed: 0.12 });
  const sucUp = new ParticleStream({ paths: [curve([[cw * 3.72, WEDGE_TO, sw * 3.72], [cw * 3.72, TOP + 0.2, sw * 3.72]])], count: 14, color: PAL.sucrose, geometry: new THREE.BoxGeometry(0.06, 0.06, 0.06), speed: 0.07, seed: 3 });
  const sucDown = new ParticleStream({ paths: [curve([[cw * 3.88, TOP + 0.2, sw * 3.88], [cw * 3.88, WEDGE_TO, sw * 3.88]])], count: 14, color: PAL.sucrose, geometry: new THREE.BoxGeometry(0.06, 0.06, 0.06), speed: 0.07, seed: 5 });
  group.add(water.mesh, sucUp.mesh, sucDown.mesh);

  const b0 = 2; const ab = b0 / BUNDLES * Math.PI * 2; const at = r => [Math.cos(ab) * r, TOP + 0.05, Math.sin(ab) * r];
  const a = anchors({
    epidermis: [Math.cos(2.4) * 5.3, TOP, Math.sin(2.4) * 5.3], cortex: [Math.cos(2.9) * 4.4, TOP + 0.05, Math.sin(2.9) * 4.4], pith: [0, TOP + 0.05, 0],
    bundle: at(3.4), xylem: at(3.1), phloem: at(3.85), cambium: at(3.5), internalPhloem: at(2.52),
    longXylem: [cw * 3.12, -2, sw * 3.12], longPhloem: [cw * 3.8, -1.2, sw * 3.8]
  });
  const views = {
    overview: { pos: [9, 9, 12], target: [0, -2, 0], fov: 45 },
    bundle: { pos: [at(3.4)[0] * 1.7, 3.2, at(3.4)[2] * 1.7 + 1], target: at(3.3), fov: 40 },
    wedge: { pos: [cw * 9, -1, sw * 9], target: [cw * 3.2, -2, sw * 3.2], fov: 40 },
    compare: { pos: [cw * 6.5 + 1.5, 1.5, sw * 6.5 - 1.5], target: [cw * 3.4, -1.5, sw * 3.4], fov: 40 }
  };
  let options = { flow: 1, translocation: 1 };
  function update(dt) { water.speed = 0.12 * options.flow; sucUp.speed = sucDown.speed = 0.07 * options.translocation; water.update(dt); sucUp.update(dt); sucDown.update(dt); }
  return { group, update, anchors: a, views, background: 0xe3eedb, minDistance: 0.4, maxDistance: 40, setOption(k, v) { options[k] = v; } };
}

/** Inside a xylem vessel: dead, hollow, lignified, end walls lost; a continuous water column. */
export function buildXylem({ quality }) {
  const low = quality === 'low';
  const group = new THREE.Group(); const mat = materials(); const R = rng(4);
  lightRig(group, { sky: 0xfff3d6, ground: 0x6a5a30, key: 0xfff8e8, intensity: 0.9, keyPos: [0, 10, 3] });
  const fog = new THREE.FogExp2(0x9cc6dd, 0.035);
  const travel = new THREE.Group(); group.add(travel);
  const EL = 6, N = 9, RAD = 1.6;
  const pitTex = canvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = '#c99a45'; g.fillRect(0, 0, w, h);
    const r = rng(2);
    for (let y = 10; y < h; y += 22) for (let x = 10 + (y / 22 % 2) * 11; x < w; x += 22) {
      g.fillStyle = '#7a5418'; g.beginPath(); g.ellipse(x, y, 8, 5, 0, 0, 7); g.fill();     // bordered pit (border)
      g.fillStyle = '#e8d6a6'; g.beginPath(); g.ellipse(x, y, 4.5, 2.4, 0, 0, 7); g.fill(); // pit membrane / aperture
    }
    g.strokeStyle = 'rgba(90,60,20,0.35)'; for (let i = 0; i < 30; i++) { g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(r() * w, 0); g.lineTo(r() * w, h); g.stroke(); }
  }, { repeat: [3, 1] });
  // walls are seen THROUGH the water that fills the vessel, so they carry a slight aqueous tint
  const wallMat = mat(0xe2ecf2, { map: pitTex, side: THREE.BackSide, roughness: 0.7 });
  for (let i = 0; i < N; i++) {
    const rr = RAD * (0.95 + R() * 0.1);
    const el = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, EL, 36, 1, true), wallMat);
    el.position.y = i * EL - EL * 2; travel.add(el);
    // perforation rim: remains of the end wall, now open
    const rim = new THREE.Mesh(new THREE.TorusGeometry(rr - 0.05, 0.12, 8, 40), mat(PAL.ligninDark, { roughness: 0.6 }));
    rim.rotation.x = Math.PI / 2; rim.position.y = i * EL - EL * 2 - EL / 2; travel.add(rim);
  }
  // ---- V1.1: the lumen is FULL of liquid water ----
  // The narrowest vessel element has radius 0.95·RAD and its perforation rim reaches 0.17 inwards,
  // so everything carried in the water is kept inside LUMEN_R (checked by the browser tests).
  const LUMEN_R = RAD * 0.95 - 0.27;
  // 1. the water volume: a faintly blue body of water lining the inside of the walls (seen from
  //    within, its far side tints the walls behind it). It sits inside the walls, never on them.
  const column = new THREE.Mesh(new THREE.CylinderGeometry(RAD * 0.95 - 0.12, RAD * 0.95 - 0.12, EL * N, 36, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x3d9be6, transparent: true, opacity: 0.27, side: THREE.BackSide, depthWrite: false }));
  column.position.y = EL * N / 2 - EL * 2; column.renderOrder = 1; group.add(column);
  // 2. water TRACER molecules: real H2O shape — one O, two H, H–O–H angle 104.5° — each one marking
  //    a parcel of the continuous liquid. They all move up together (cohesion) at the flow speed.
  const bond = 0.075, half = 104.5 / 2 * Math.PI / 180;
  const atom = (el, r, x, y) => { const g = new THREE.SphereGeometry(r, low ? 8 : 12, low ? 6 : 9); g.translate(x, y, 0);
    const c = new THREE.Color(ELEMENTS[el].color), n = g.attributes.position.count, col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g; };
  const waterGeo = mergeGeometries([atom('O', 0.05, 0, 0), atom('H', 0.034, Math.sin(half) * bond, Math.cos(half) * bond), atom('H', 0.034, -Math.sin(half) * bond, Math.cos(half) * bond)]);
  const nTracer = low ? 100 : 230;
  const tracers = new THREE.InstancedMesh(waterGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, emissive: 0x404040, emissiveIntensity: 0.6 }), nTracer);
  const inLumen = (margin) => { const a = R() * Math.PI * 2, r = Math.sqrt(R()) * (LUMEN_R - margin); return [Math.cos(a) * r, R() * EL * N - EL * 2, Math.sin(a) * r]; };
  const tPos = Array.from({ length: nTracer }, () => inLumen(0.1)), tSpin = tPos.map(() => [R() * 6, R() * 6, R() * 6, 0.5 + R()]);
  group.add(tracers);
  // 3. dissolved mineral ions: different shapes AND colours from water (octahedra = nitrate, tetrahedra = Mg²⁺)
  const nIon = low ? 18 : 40;
  const ions = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.075), mat(PAL.nitrate, { emissive: PAL.nitrate, emissiveIntensity: 0.4 }), nIon);
  const mgs = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.085), mat(PAL.magnesium, { emissive: PAL.magnesium, emissiveIntensity: 0.4 }), nIon);
  const iPos = Array.from({ length: nIon * 2 }, () => inLumen(0.1));
  group.add(ions, mgs);
  // 4. direction of transport: towards the leaves (up the vessel)
  const sign = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTexture(640, 128, (g, w, h) => { g.fillStyle = 'rgba(255,253,246,0.9)'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 28); g.fill(); g.fillStyle = '#1f4d7a'; g.font = 'bold 46px sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('towards the leaves', 120, h / 2 + 2);
    g.beginPath(); g.moveTo(70, 22); g.lineTo(100, 62); g.lineTo(80, 62); g.lineTo(80, 106); g.lineTo(60, 106); g.lineTo(60, 62); g.lineTo(40, 62); g.closePath(); g.fill(); }), fog: false, depthWrite: false, depthTest: false, transparent: true }));
  sign.scale.set(3, 0.6, 1); sign.position.set(0, 16, 0); sign.renderOrder = 3; group.add(sign);

  // cohesion overlay (Beyond GCSE): chain of hydrogen-bonded water molecules
  const chain = new THREE.Group(); chain.visible = false; group.add(chain);
  for (let i = 0; i < 26; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), mat(PAL.water, { emissive: 0x1a5a90, emissiveIntensity: 0.4 })); s.position.set(0.5 + Math.sin(i * 0.7) * 0.12, -3 + i * 0.45, -0.3); chain.add(s); if (i) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.45, 4), mat(0xffffff)); l.position.set(0.5 + Math.sin((i - 0.5) * 0.7) * 0.12, -3 + (i - 0.5) * 0.45, -0.3); chain.add(l); } }

  const a = anchors({ wall: [RAD * 0.75, 2.5, -RAD * 0.65], pit: [-RAD * 0.8, 3.5, -RAD * 0.5], rim: [0.6, EL * 0.5 + 0.3, -RAD + 0.25], column: [0, 6, -0.4], ions: [-0.5, 4, -0.6], chain: [0.5, 2, -0.3] });
  const views = { overview: { pos: [0, -3, 0.3], target: [0, 8, 0], fov: 70 }, wall: { pos: [0.2, 1, 0.6], target: [-RAD, 3.5, -0.5], fov: 65 }, rim: { pos: [0, -1, 0.5], target: [0, EL * 0.5, -0.6], fov: 70 } };
  let options = { flow: 1, cohesion: false };
  const d = new THREE.Object3D(); let offset = 0, t = 0;
  const L = EL * N, wrapY = y => ((y + EL * 2) % L + L) % L - EL * 2;
  let maxR = 0;
  function update(dt) {
    chain.visible = options.cohesion;
    // speed follows the shared simulation's transpiration rate (options.flow from driveEnv)
    const speed = 1.4 * options.flow; offset += dt * speed; t += dt;
    travel.position.y = -(offset * 0.15 % EL);                // walls drift past slowly (we drift up)
    maxR = 0;
    tPos.forEach((p, i) => {
      const sp = tSpin[i], wob = 0.02 * Math.sin(t * 2 * sp[3] + i);          // gentle thermal jiggle, not a drift
      d.position.set(p[0] + wob, wrapY(p[1] + offset), p[2] - wob);
      d.rotation.set(sp[0] + t * sp[3], sp[1] + t * 0.7 * sp[3], sp[2]); d.scale.setScalar(1); d.updateMatrix(); tracers.setMatrixAt(i, d.matrix);
      maxR = Math.max(maxR, Math.hypot(d.position.x, d.position.z) + 0.11);
    });
    iPos.forEach((p, i) => { d.position.set(p[0], wrapY(p[1] + offset), p[2]); d.rotation.set(offset + i, offset * 0.5, 0); d.scale.setScalar(1); d.updateMatrix(); (i < nIon ? ions : mgs).setMatrixAt(i % nIon, d.matrix); maxR = Math.max(maxR, Math.hypot(p[0], p[2]) + 0.09); });
    tracers.instanceMatrix.needsUpdate = ions.instanceMatrix.needsUpdate = mgs.instanceMatrix.needsUpdate = true;
  }
  const legend = [
    { label: 'Water molecule tracer, H₂O (O red, H white): marks the moving water column', color: 0xe8221c },
    { label: 'Liquid water filling the vessel (pale blue)', color: 0xa9d4f2 },
    { label: 'Nitrate ion (dissolved, symbolic)', color: PAL.nitrate },
    { label: 'Magnesium ion (dissolved, symbolic)', color: PAL.magnesium }
  ];
  const legendNote = 'Each tracer marks water within a continuous column; the vessel is full of water. Everything moves up, towards the leaves, at a speed set by the transpiration rate. Not to scale.';
  return { group, update, anchors: a, views, background: 0x8fb9d2, fog, minDistance: 0.05, maxDistance: 1.4, legend, legendNote, setOption(k, v) { options[k] = v; },
    getState: () => ({ flow: options.flow, tracers: nTracer, ions: nIon * 2, maxParticleRadius: +maxR.toFixed(3), lumenRadius: +(RAD * 0.95 - 0.17).toFixed(3), offset }) };
}

/** Phloem: living sieve tube elements with sieve plates + companion cells. Two tubes carry sucrose in opposite directions. */
export function buildPhloem({ quality }) {
  const low = quality === 'low';
  const group = new THREE.Group(); const mat = materials(); const R = rng(6);
  lightRig(group, { sky: 0xf0fff6, ground: 0x4a6a5a, key: 0xfffaf0, intensity: 1.0, keyPos: [4, 10, 10] });
  backdrop(group, '#e4f4ec', '#7aa392');
  const EL = 5, N = 4, RAD = 0.9;
  const tubes = [];
  // sieve plate: disc with pores
  const plateShape = new THREE.Shape(); plateShape.absarc(0, 0, RAD * 0.97, 0, Math.PI * 2);
  for (let r = 0; r < 3; r++) { const n = r === 0 ? 1 : r * 6; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, rr = r * 0.3; const h = new THREE.Path(); h.absarc(Math.cos(a) * rr, Math.sin(a) * rr, 0.11, 0, Math.PI * 2, true); plateShape.holes.push(h); } }
  const plateGeo = new THREE.ExtrudeGeometry(plateShape, { depth: 0.08, bevelEnabled: false, curveSegments: 16 });
  plateGeo.rotateX(-Math.PI / 2);
  [-1.25, 1.25].forEach((x, ti) => {
    const tube = new THREE.Group(); tube.position.x = x; group.add(tube); tubes.push(tube);
    for (let i = 0; i < N; i++) {
      const y = i * EL - EL * N / 2 + EL / 2;
      // thin cellulose wall (cut open towards the viewer), lined with a thin layer of cytoplasm
      const wall = new THREE.Mesh(new THREE.CylinderGeometry(RAD, RAD, EL - 0.1, 28, 1, true, Math.PI * 0.45, Math.PI * 1.1), mat(0xd8efe2, { side: THREE.DoubleSide, roughness: 0.6 }));
      wall.position.y = y; tube.add(wall);
      const cyt = new THREE.Mesh(new THREE.CylinderGeometry(RAD - 0.06, RAD - 0.06, EL - 0.2, 28, 1, true, Math.PI * 0.45, Math.PI * 1.1), mat(0xbfe6cf, { side: THREE.DoubleSide, roughness: 0.7 }));
      cyt.position.y = y; tube.add(cyt);
      const plate = new THREE.Mesh(plateGeo, mat(0x4e9a80, { roughness: 0.5 })); plate.position.y = y - EL / 2; tube.add(plate);
      // a few modified plastids, P-protein strands (Beyond GCSE), smooth ER near the wall
      for (let k = 0; k < 3; k++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), mat(0xdfe8d8)); p.position.set(Math.cos(2 + k) * (RAD - 0.15), y + (k - 1) * 1.2, -Math.abs(Math.sin(2 + k)) * (RAD - 0.15)); tube.add(p); }
      const pp = new THREE.Mesh(new THREE.TubeGeometry(curve([[0.3, y - 1.5, -0.5], [0.45, y - 0.5, -0.55], [0.35, y + 0.6, -0.5], [0.5, y + 1.4, -0.6]]), 20, 0.025, 5), mat(0x40507a)); tube.add(pp);
    }
    // companion cell(s): narrow, dense cytoplasm, nucleus, many mitochondria — behind the sieve tube
    for (let i = 0; i < N; i++) {
      const y = i * EL - EL * N / 2 + EL / 2;
      const cc = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, EL - 1.0, 4, 14), mat(PAL.companion, { roughness: 0.55 }));
      cc.position.set(ti ? 1.15 : -1.15, y, -0.6); tube.add(cc);
      const nuc = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), mat(PAL.nucleus)); nuc.scale.set(1, 1.5, 1); nuc.position.set((ti ? 1.15 : -1.15), y + 0.4, -0.3); tube.add(nuc);
      const mitos = []; for (let k = 0; k < 6; k++) mitos.push({ p: [(ti ? 1.15 : -1.15) + (R() - 0.5) * 0.3, y - 1.6 + k * 0.45, -0.32], r: [R() * 3, R() * 3, 0], s: 1 });
      tube.add(instanced(new THREE.CapsuleGeometry(0.05, 0.12, 4, 8), mat(PAL.mitochondrion), mitos));
      // plasmodesmata: branched connections between companion cell and sieve tube element
      for (let k = 0; k < 4; k++) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 6), mat(0x2f7a64)); pl.rotation.z = Math.PI / 2; pl.position.set((ti ? 0.75 : -0.75), y - 1 + k * 0.65, -0.45); tube.add(pl); }
    }
  });
  // sucrose: tube 1 flows up (towards shoot tip / fruit), tube 2 flows down (towards roots)
  const H = EL * N / 2;
  const pathsUp = [-0.3, 0, 0.3].map(dz => curve([[-1.25 + dz, -H - 0.5, -0.2 + dz * 0.3], [-1.25 - dz, H + 0.5, -0.2]]));
  const pathsDown = [-0.3, 0, 0.3].map(dz => curve([[1.25 + dz, H + 0.5, -0.2], [1.25 - dz, -H - 0.5, -0.2 + dz * 0.3]]));
  const sGeo = new THREE.BoxGeometry(0.11, 0.11, 0.11);
  const up = new ParticleStream({ paths: pathsUp, count: low ? 30 : 60, color: PAL.sucrose, geometry: sGeo, speed: 0.05, seed: 2 });
  const down = new ParticleStream({ paths: pathsDown, count: low ? 30 : 60, color: PAL.sucrose, geometry: sGeo, speed: 0.05, seed: 4 });
  // loading from companion cells (active loading needs energy from respiration — Beyond GCSE detail)
  const loadPaths = [-1, 1].flatMap(s => [0, 1, 2].map(k => curve([[s * 2.4, -2 + k * 2, -0.6], [s * 1.8, -1.8 + k * 2, -0.5], [s * 1.25, -1.5 + k * 2, -0.25]])));
  const load = new ParticleStream({ paths: loadPaths, count: 18, color: PAL.sucrose, geometry: sGeo, speed: 0.1, seed: 9 });
  group.add(up.mesh, down.mesh, load.mesh);
  // arrows indicating direction
  const arrowMat = mat(0xf2b134, { emissive: 0x6a4a00, emissiveIntensity: 0.4 });
  const ar1 = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.6, 12), arrowMat); ar1.position.set(-3.2, H - 0.5, 0); group.add(ar1);
  const ar2 = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.6, 12), arrowMat); ar2.position.set(3.2, -H + 0.5, 0); ar2.rotation.z = Math.PI; group.add(ar2);
  const a = anchors({
    sieveTube: [-1.25, 3, 0.3], sievePlate: [-1.25, EL / 2 - EL * N / 2 + EL - EL / 2 + 0.05, 0.6], companion: [-2.4, 0.5, -0.6], plasmodesmata: [-0.75, 0.3, -0.45],
    upTube: [-3.2, H - 0.5, 0], downTube: [3.2, -H + 0.5, 0], cytoplasm: [1.25 + RAD * 0.7, 1.5, -RAD * 0.5], pprotein: [-0.8, -1, -0.5]
  });
  const views = { overview: { pos: [2.5, 2, 8.5], target: [0, 0.5, -0.3], fov: 50 }, plate: { pos: [-1.0, 3.2, 3.2], target: [-1.25, 0.1, -0.2], fov: 45 }, companion: { pos: [-3.5, 0.5, 4], target: [-1.6, 0.3, -0.5], fov: 45 } };
  let options = { rate: 1, upSink: 1, downSink: 1 };
  function update(dt) { up.speed = 0.05 * options.rate * options.upSink; down.speed = 0.05 * options.rate * options.downSink; up.update(dt); down.update(dt); load.update(dt * options.rate); }
  return { group, update, anchors: a, views, background: 0xdcefe5, minDistance: 0.5, maxDistance: 40, setOption(k, v) { options[k] = v; } };
}
