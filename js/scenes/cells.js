/**
 * Checkpoint 5 & 6 environments: stoma close-up, palisade mesophyll cell,
 * molecule gallery / reaction theatre.
 */
import { THREE, PAL, materials, lightRig, backdrop, rng, blobGeometry, speckleTexture, ParticleStream, anchors, instanced, V, curve } from './common.js';
import { MOLECULES, ELEMENTS, EQUATIONS } from '../sim/molecules.js';
import { gasExchange, DEFAULT_ENV } from '../sim/plantModel.js';
import { GUARD, guardShape, poreWidthUm, guardLengthUm } from '../sim/guardCell.js';

/** Capsule surface of revolution (optionally a partial sweep to show a cut cell). */
function capsuleProfile(r, h) {
  const pts = [];
  for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i / 10 * Math.PI / 2; pts.push(new THREE.Vector2(Math.cos(a) * r, -h / 2 + Math.sin(a) * r)); }
  for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI / 2; pts.push(new THREE.Vector2(Math.cos(a) * r, h / 2 + Math.sin(a) * r)); }
  pts[0].x = 0.0001; pts[pts.length - 1].x = 0.0001;
  return pts;
}
function capsuleLathe(r, h, phiStart = 0, phiLength = Math.PI * 2, seg = 32) {
  return new THREE.LatheGeometry(capsuleProfile(r, h), seg, phiStart, phiLength);
}

/**
 * STOMA close-up (V1.1). Leaf underside shown facing upwards. 1 unit ≈ 2 µm.
 *
 * Two SEPARATE kidney-shaped guard cells are generated from one shape function of turgor
 * (aperture 0–1). Turgor changes their SHAPE: as they swell they lengthen slightly, fatten and
 * bow apart, opening the pore; as they lose water they straighten until their inner walls meet
 * along the whole pore and no gap remains. Nothing is closed by scaling the whole structure.
 * Each cell = a translucent cell wall around an opaque protoplast; the wall is thick on the pore
 * side and thin on the outer side, and chloroplasts lie in the cytoplasm.
 * Gas flows are computed from the DISPLAYED aperture with the shared model (gasExchange):
 * water vapour and CO₂ through the pore fall to zero as it closes; a small cuticular water loss
 * through the epidermis continues.
 */
export function buildStoma({ quality }) {
  const low = quality === 'low';
  const group = new THREE.Group(); const mat = materials(); const R = rng(12);
  lightRig(group, { sky: 0xf2ffe8, ground: 0x5a7a4a, key: 0xfffbe8, intensity: 1.0, keyPos: [4, 12, 8] });
  backdrop(group, '#e6f4dc', '#6d8f5c');
  // section plane: z = 1.6 normally (front of the tissue block); z = 0 in section mode, which
  // cuts through the middle of the pore. Guard cells are only cut in section mode.
  // The pore runs front–back (world z), centred at z = ZS, so the section plane cuts ACROSS it and
  // shows the classic cross-section: a guard cell on each side of the pore, the cavity below.
  const ZS = -1.5, toW = (xl, y, zl) => V(zl, y, ZS - xl);   // stoma-local (x along pore) → world
  const stomaGroup = new THREE.Group(); stomaGroup.rotation.y = Math.PI / 2; stomaGroup.position.z = ZS; group.add(stomaGroup);
  const tissuePlane = new THREE.Plane(V(0, 0, -1), 1.6), gcPlane = new THREE.Plane(V(0, 0, -1), 100);
  const clip = [tissuePlane], gcClip = [gcPlane];

  // ---- guard-cell shape (shared by wall, protoplast, chloroplasts, collar and the tests)
  const { L0, WALL_INNER: WIN, WALL_OUTER: WOUT } = GUARD, YC = 0.25;
  const shape = guardShape;
  const NS = low ? 24 : 40, NR = low ? 12 : 18;
  const us = Array.from({ length: NS + 1 }, (_, i) => -Math.cos(Math.PI * i / NS));
  function tubeGeometry(side) {
    const g = new THREE.BufferGeometry(), n = (NS + 1) * (NR + 1);
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const idx = [];
    for (let i = 0; i < NS; i++) for (let j = 0; j < NR; j++) {
      const a = i * (NR + 1) + j, b = a + NR + 1;
      if (side > 0) idx.push(a, b, a + 1, b, b + 1, a + 1); else idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
    g.setIndex(idx); return g;
  }
  // kind: 'wall' (outer surface) or 'proto' (protoplast: inset by the wall thicknesses)
  function sweep(g, side, ap, kind) {
    const pos = g.attributes.position.array; let k = 0;
    for (const u of us) {
      const c = shape(ap, u);
      let zi = c.zi, zo = c.zo, ry = c.ry;
      if (kind === 'proto') { zi += WIN * c.t; zo -= WOUT * c.t; ry = Math.max(0.005, ry - 0.07 * c.t); if (zo - zi < 0.01) { const m = (zi + zo) / 2; zi = m - 0.005; zo = m + 0.005; } }
      const zc = (zi + zo) / 2, rz = (zo - zi) / 2;
      for (let j = 0; j <= NR; j++) {
        const th = j / NR * Math.PI * 2;
        pos[k++] = c.x; pos[k++] = YC + ry * Math.sin(th); pos[k++] = side * (zc + rz * Math.cos(th));
      }
    }
    g.attributes.position.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
  }
  // wall colour: pale and nearly opaque on the pore side (thick inner wall), faint elsewhere (thin outer wall)
  function wallColours(g) {
    const col = new Float32Array((NS + 1) * (NR + 1) * 4); let k = 0;
    for (let i = 0; i <= NS; i++) for (let j = 0; j <= NR; j++) {
      const c = Math.cos(j / NR * Math.PI * 2), inner = Math.max(0, -c);  // cos < 0 → faces the pore
      col.set([0.93, 0.95, 0.84, 0.28 + 0.55 * inner ** 1.5], k); k += 4;
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 4));
  }
  const wallMat = new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false, roughness: 0.3, side: THREE.DoubleSide, clippingPlanes: gcClip });
  // protoplast (cytoplasm + vacuole) is translucent so the chloroplasts inside it can be seen;
  // fixed draw order — chloroplasts (opaque), then protoplast, then wall — so nothing re-sorts
  const protoMat = new THREE.MeshStandardMaterial({ color: 0x8ccc64, roughness: 0.5, transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide, clippingPlanes: gcClip });
  const chlMat = mat(0x2c8a2f, { roughness: 0.5, clippingPlanes: gcClip });
  const nChl = low ? 9 : 14;
  const chlGeo = new THREE.SphereGeometry(1, 10, 7); chlGeo.scale(0.17, 0.09, 0.12);
  const cells = [];
  for (const side of [1, -1]) {
    const wall = tubeGeometry(side), proto = tubeGeometry(side); wallColours(wall);
    const wm = new THREE.Mesh(wall, wallMat), pm = new THREE.Mesh(proto, protoMat);
    pm.renderOrder = 3; wm.renderOrder = 4; wm.frustumCulled = pm.frustumCulled = false;
    const chl = new THREE.InstancedMesh(chlGeo, chlMat, nChl); chl.frustumCulled = false;
    const spots = Array.from({ length: nChl }, (_, i) => ({ u: (R() - 0.5) * 1.5, th: (i / nChl) * Math.PI * 2 + R() * 0.4, rot: [R() * 3, R() * 3, R() * 3] }));
    stomaGroup.add(pm, chl, wm); cells.push({ side, wall, proto, chl, spots });
  }
  const dmy = new THREE.Object3D();
  function placeChloroplasts(c, ap) {
    c.spots.forEach((sp, i) => {
      const q = shape(ap, sp.u); let zi = q.zi + WIN * q.t, zo = q.zo - WOUT * q.t; const ry = Math.max(0.005, q.ry - 0.07 * q.t);
      const zc = (zi + zo) / 2, rz = Math.max(0.01, (zo - zi) / 2);
      // inside the cytoplasm lining the cell: 60% of the way out from the cell's axis, sized to fit
      dmy.position.set(q.x, YC + ry * 0.6 * Math.sin(sp.th), c.side * (zc + rz * 0.6 * Math.cos(sp.th)));
      dmy.rotation.set(...sp.rot); dmy.scale.setScalar(Math.min(0.85, q.t * 1.2, rz * 2.2)); dmy.updateMatrix(); c.chl.setMatrixAt(i, dmy.matrix);
    });
    c.chl.instanceMatrix.needsUpdate = true;
  }
  // ---- epidermal collar: joins the guard cells to the surrounding epidermis (no gaps except the pore)
  const K = 96, OUT = { x: 4.8, z: 3.5 };
  const collarGeo = new THREE.BufferGeometry();
  collarGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(K * 2 * 3), 3));
  { const idx = []; for (let k = 0; k < K; k++) { const a = k * 2, b = ((k + 1) % K) * 2; idx.push(a, a + 1, b, b, a + 1, b + 1); } collarGeo.setIndex(idx); }
  const collar = new THREE.Mesh(collarGeo, mat(0xe3efcf, { roughness: 0.55, side: THREE.DoubleSide, clippingPlanes: clip })); stomaGroup.add(collar);
  function placeCollar(ap) {
    const p = collarGeo.attributes.position.array;
    for (let k = 0; k < K; k++) {
      const ph = k / K * Math.PI * 2, u = Math.cos(ph), side = Math.sin(ph) >= 0 ? 1 : -1, q = shape(ap, u);
      // inner rim tucked 0.1 under the guard cell's outer edge, at mid-height of the cell
      p.set([q.x * 0.99, YC - 0.15, side * Math.max(0, q.zo - 0.1)], k * 6);
      p.set([OUT.x * Math.cos(ph), 0.12, OUT.z * Math.sin(ph)], k * 6 + 3);
    }
    collarGeo.attributes.position.needsUpdate = true; collarGeo.computeVertexNormals(); collarGeo.computeBoundingSphere();
  }

  // ---- pavement (ordinary epidermal) cells: wavy, puffy, no chloroplasts
  const pave = [], pg = blobGeometry(low ? 1 : 2, 0.22, 4, [1.6, 0.36, 1.2]);
  for (let x = -14; x <= 14; x += 3.2) for (let z = -12; z <= 2; z += 2.6) {
    const px = x + (Math.round(z / 2.6) % 2) * 1.6 + (R() - 0.5) * 0.4, pz = z + (R() - 0.5) * 0.3;
    if ((px / (OUT.z + 0.9)) ** 2 + ((pz - ZS) / (OUT.x + 1.1)) ** 2 < 1) continue;   // hole for the (rotated) stoma
    pave.push({ p: [px, 0, pz], r: [0, R() * 3, 0], s: [1.15 + R() * 0.2, 1, 1.1 + R() * 0.2] });
  }
  group.add(instanced(pg, mat(0xe3efcf, { roughness: 0.5, clippingPlanes: clip, side: THREE.DoubleSide }), pave));
  // a ring of neighbouring epidermal cells around the collar
  const ringCells = [];
  for (let k = 0; k < 12; k++) { const ph = k / 12 * Math.PI * 2; const w = toW(Math.cos(ph) * (OUT.x + 0.4), 0, Math.sin(ph) * (OUT.z + 0.3)); ringCells.push({ p: w.toArray(), r: [0, -ph + Math.PI / 2, 0], s: [0.75, 0.9, 1.0] }); }
  group.add(instanced(pg, mat(0xe3efcf, { roughness: 0.5, clippingPlanes: clip, side: THREE.DoubleSide }), ringCells));

  // ---- substomatal air space + spongy mesophyll below the epidermis, moist cell surfaces
  const spongy = []; const sg = blobGeometry(low ? 1 : 2, 0.28, 3, [1.2, 0.9, 1]);
  for (let i = 0; spongy.length < (low ? 14 : 26) && i < 800; i++) {
    const p = V((R() - 0.5) * 26, -2.5 - R() * 7, -R() * 10);
    if (Math.hypot(p.x * 1.2, p.z - ZS) < 4.5 && p.y > -6.5) continue; // substomatal cavity under the pore
    const r = 1.5 + R() * 0.8;
    if (spongy.some(q => q.p.distanceTo(p) < (q.r + r) * 0.95)) continue;
    spongy.push({ p, r });
  }
  const spMat = mat(0xffffff, { map: speckleTexture('#a8d77a', '#2f8a35', 90, 4), clippingPlanes: clip, side: THREE.DoubleSide });
  group.add(instanced(sg, spMat, spongy.map(s => ({ p: s.p.toArray(), s: s.r, r: [R(), R(), R()] }))));
  const film = new THREE.MeshStandardMaterial({ color: PAL.waterFilm, transparent: true, opacity: 0.3, depthWrite: false, clippingPlanes: clip, roughness: 0.1 });
  const wet = spongy.filter(s => Math.hypot(s.p.x, s.p.z - ZS) < 10);
  const filmMesh = instanced(sg, film, wet.map(s => ({ p: s.p.toArray(), s: s.r * 1.07, r: [0, 0, 0] }))); filmMesh.renderOrder = 2; group.add(filmMesh);
  // ---- gas movement. Stomatal routes pass through the pore centre line (z = 0, |x| small)
  const poreX = () => (R() - 0.5) * L0 * 0.7;   // position along the pore
  const P = (xl, y) => toW(xl, y, 0);
  const vapPaths = wet.slice(0, 10).map(s => { const top = s.p.clone().add(V(0, s.r, 0)); const x = poreX(); return curve([top, top.clone().lerp(P(x, -1.6), 0.5).add(V(0, 0.5, 0)), P(x, -0.7), P(x, YC), P(x * 1.2, 1.4), V((R() - 0.5) * 5, 6, ZS + (R() - 0.5) * 4)]); });
  const vap = new ParticleStream({ paths: vapPaths, count: low ? 40 : 90, color: PAL.vapour, size: 0.09, speed: 0.08, emissive: 0.5 });
  const co2Paths = wet.slice(0, 8).map(s => { const x = poreX(); return curve([V((R() - 0.5) * 6, 6, ZS + (R() - 0.5) * 4), P(x * 1.2, 1.4), P(x, YC), P(x, -0.8), s.p.clone().add(V(0, s.r * 0.9, 0))]); });
  const co2 = new ParticleStream({ paths: co2Paths, count: low ? 25 : 50, color: PAL.co2, size: 0.1, speed: 0.06, seed: 3 });
  // cuticular loss: a few small, slow vapour particles leaving directly through the cuticle of epidermal cells
  const cutPaths = pave.filter(c => Math.hypot(c.p[0], c.p[2] - ZS) < 11).slice(0, 10).map(c => curve([[c.p[0], 0.4, c.p[2]], [c.p[0] + 0.3, 2.5, c.p[2]], [c.p[0] + (R() - 0.5) * 2, 5.5, c.p[2] + (R() - 0.5) * 2]]));
  const cut = new ParticleStream({ paths: cutPaths, count: low ? 8 : 14, color: 0xdbe9f5, size: 0.06, speed: 0.025, emissive: 0.4, seed: 21 });
  group.add(vap.mesh, co2.mesh, cut.mesh);
  // xylem bringing water to the area (vein end, below)
  const xv = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 30, 16, 1, true), mat(PAL.lignin, { side: THREE.DoubleSide, clippingPlanes: clip })); xv.rotation.z = Math.PI / 2; xv.position.set(0, -10.5, -3); group.add(xv);
  const xw = new ParticleStream({ paths: [curve([[-14, -10.5, -3], [-3, -10.5, -3], [0, -8, -2], [wet[0]?.p.x ?? 2, wet[0]?.p.y ?? -4, wet[0]?.p.z ?? -2]])], count: 20, color: PAL.water, size: 0.15, speed: 0.08, seed: 6 });
  group.add(xw.mesh);
  const a = anchors({ guardCell: toW(1.0, 0.95, 1.3), pore: toW(0, 0.3, 0), thickWall: toW(-0.9, 0.75, 0.3), pavement: [-7, 0.6, -4], cavity: [0, -3.2, ZS], moistSurface: wet[0] ? wet[0].p.clone().add(V(0, wet[0].r, 0)) : V(3, -4, -2), vapourOut: [1.5, 4, ZS], xylem: [-7, -10.5, -2.5], chloroplastsGC: toW(-1.4, 0.95, -1.2), cuticle: cutPaths[0] ? cutPaths[0].getPointAt(0.35) : V(-7, 2, -4) });
  const views = { overview: { pos: [6, 9, 14], target: [0, -1.5, -2], fov: 45 }, pore: { pos: [6.2, 8.2, -0.4], target: [0, 0, ZS], fov: 40 }, section: { pos: [1.5, -1.2, 11], target: [0, -2.2, ZS], fov: 50 } };
  let options = { aperture: 0.7, simEnv: null, section: false };
  let ap = -1, shown = options.aperture, flux = null, ref = null;
  const fluxes = () => {
    const e = options.simEnv || DEFAULT_ENV;
    flux = gasExchange(e, shown); ref = gasExchange(e, 1);
  };
  function reshape() {
    for (const c of cells) { sweep(c.wall, c.side, shown, 'wall'); sweep(c.proto, c.side, shown, 'proto'); placeChloroplasts(c, shown); }
    placeCollar(shown); ap = shown;
  }
  reshape(); fluxes();
  vap.setAmount(flux.stomatalWater / ref.stomatalWater); co2.setAmount(ref.co2Entry ? flux.co2Entry / ref.co2Entry : 0);
  let fluxTimer = 0;
  function update(dt) {
    // guard cells change shape gradually (turgor changes over minutes; shown accelerated)
    const target = Math.max(0, Math.min(1, options.aperture));
    shown += (target - shown) * Math.min(1, (dt || 1 / 60) * 1.6);
    if (Math.abs(target - shown) < 0.002) shown = target;
    if (Math.abs(shown - ap) > 0.0015) reshape();
    tissuePlane.constant = options.section ? ZS : 1.6; gcPlane.constant = options.section ? ZS : 100;
    if ((fluxTimer += dt || 1 / 60) > 0.2) { fluxTimer = 0; fluxes(); }
    // through-pore flows scale with the displayed opening; nothing passes a closed pore
    const demand = Math.min(2.5, ref.totalWater / 25);
    vap.amount = flux.stomatalWater / ref.stomatalWater; co2.amount = ref.co2Entry > 0 ? flux.co2Entry / ref.co2Entry : 0;
    cut.amount = Math.min(1, flux.cuticularWater / 1.2);
    vap.speed = 0.06 * (0.5 + demand); co2.speed = 0.05; cut.speed = 0.02 * (0.5 + demand);
    vap.update(dt, dt || 1 / 60); co2.update(dt, dt || 1 / 60); cut.update(dt, dt || 1 / 60);
    xw.speed = 0.04 + 0.04 * (flux.totalWater / ref.totalWater) * (0.5 + demand); xw.update(dt);
  }
  const legend = [
    { label: 'Water vapour leaving through the stomatal pore', color: PAL.vapour },
    { label: 'Water vapour lost through the cuticle (small; continues when stomata close)', color: 0xdbe9f5 },
    { label: 'Carbon dioxide entering through the pore', color: PAL.co2 },
    { label: 'Liquid water arriving in the xylem', color: PAL.water },
    { label: 'Chloroplasts in the guard cells', color: 0x2c8a2f }
  ];
  const legendNote = 'Particles are symbolic and not to scale. Flows through the pore follow the guard-cell opening shown and the conditions in the shared plant simulation; a closed pore lets no gas through.';
  return { group, update, anchors: a, views, background: 0xdcefd0, minDistance: 0.5, maxDistance: 50, legend, legendNote,
    setOption(k, v) { options[k] = v; if (k === 'simEnv') fluxes(); },
    getState: () => {
      const mid = shape(shown, 0);
      return { aperture: +shown.toFixed(3), target: options.aperture, poreWidthUm: +poreWidthUm(shown).toFixed(2), guardCellLengthUm: +guardLengthUm(shown).toFixed(1), innerEdgeMid: +mid.zi.toFixed(3),
        stomatalWater: +flux.stomatalWater.toFixed(2), cuticularWater: +flux.cuticularWater.toFixed(2), co2Entry: +flux.co2Entry.toFixed(2),
        vapourShown: +vap.level.toFixed(3), co2Shown: +co2.level.toFixed(3), cuticularShown: +cut.level.toFixed(3), section: options.section };
    } };
}

/** PALISADE MESOPHYLL CELL cut open. 1 unit ≈ 2 µm (cell ≈ 30 × 70 µm drawn ~ 80 µm tall). */
export function buildPalisadeCell({ quality }) {
  const low = quality === 'low';
  const group = new THREE.Group(); const mat = materials(); const R = rng(21);
  lightRig(group, { sky: 0xf6ffe8, ground: 0x4a6a3a, key: 0xfffbe0, intensity: 1.0, keyPos: [2, 14, 8] });
  backdrop(group, '#eaf6df', '#7ea06a');
  const r = 7, h = 22;
  // back half of the cell (front half removed: we look inside)
  const half = (rr, hh, m) => { const g = new THREE.Mesh(capsuleLathe(rr, hh, Math.PI / 2, Math.PI), m); group.add(g); return g; };
  half(r, h, mat(0xa9d882, { side: THREE.DoubleSide, roughness: 0.75 }));               // cellulose cell wall (outer)
  half(r - 0.35, h, mat(0x7fbf5f, { side: THREE.DoubleSide, roughness: 0.6 }));        // cell membrane (just inside the wall)
  half(r - 0.42, h, mat(0xdcefb6, { side: THREE.BackSide, roughness: 0.85 }));         // cytoplasm surface
  const vr = r - 2.7, vh = h - 3.5;
  const vac = half(vr, vh, mat(0xd9ecf5, { side: THREE.DoubleSide, roughness: 0.3, transparent: true, opacity: 0.82 })); // tonoplast + cell sap
  // cut edges of wall & membrane (rims) make the layers readable
  for (const [rr, c, w] of [[r, 0x7aa858, 0.18], [r - 0.35, 0x4f9a3a, 0.08], [vr, 0x9fc6dc, 0.06]]) for (const s of [1, -1]) {
    const pts = capsuleProfile(rr, rr === vr ? vh : h).map(p => V(s * p.x, p.y, 0.01));
    group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, w, 6), mat(c)));
  }
  // organelles in the cytoplasm layer, between the membrane and the vacuole (never in the vacuole)
  const profileR = (y, rr, hh) => Math.abs(y) <= hh / 2 ? rr : Math.sqrt(Math.max(0, rr * rr - (Math.abs(y) - hh / 2) ** 2));
  const inLayer = (rad) => {
    for (let k = 0; k < 80; k++) {
      const y = (R() - 0.5) * (h + r), e = R(), a = e < 0.6 ? (e < 0.3 ? 0.05 + e : Math.PI - 0.05 - (e - 0.3)) : 0.15 + R() * (Math.PI - 0.3);
      const outer = profileR(y, r - 0.5, h), inner = profileR(y, vr, vh);
      if (outer - inner < rad * 1.6) continue;              // not enough cytoplasm here
      return { y, a, rr: (outer + inner) / 2 };
    }
    return null;
  };
  const chl = [], mito = [];
  for (let i = 0; i < (low ? 28 : 46); i++) { const s = inLayer(0.9); if (s) chl.push({ p: [Math.cos(s.a) * s.rr, s.y, -Math.sin(s.a) * s.rr], r: [0, s.a, 0], s: [0.5, 1.1, 1.15] }); }
  for (let i = 0; i < 12; i++) { const s = inLayer(0.5); if (s) mito.push({ p: [Math.cos(s.a) * s.rr, s.y, -Math.sin(s.a) * s.rr], r: [R(), R(), R()], s: 1 }); }
  const chlGeo = new THREE.SphereGeometry(1, 18, 12);
  group.add(instanced(chlGeo, mat(PAL.chloroplast, { roughness: 0.45, map: speckleTexture('#3aa046', '#145a20', 40, 6) }), chl));
  group.add(instanced(new THREE.CapsuleGeometry(0.28, 0.6, 4, 10), mat(PAL.mitochondrion, { roughness: 0.5 }), mito));
  // nucleus pressed against the side in the cytoplasm
  const nAng = Math.PI * 0.62, nr = (r - 0.5 + vr) / 2;
  const nucleus = new THREE.Mesh(new THREE.SphereGeometry(1.1, 24, 16), mat(PAL.nucleus, { roughness: 0.5 })); nucleus.scale.set(0.7, 1.3, 1.1);
  nucleus.position.set(Math.cos(nAng) * nr, 3, -Math.sin(nAng) * nr); group.add(nucleus);
  const nucleolus = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 10), mat(0x4a2f7a)); nucleolus.position.copy(nucleus.position).add(V(0.2, 0.2, 0.6)); group.add(nucleolus);
  // neighbouring palisade cells (closely packed)
  const nb = []; for (const dx of [-15, 15]) for (const dz of [-3, -16]) nb.push({ p: [dx, (R() - 0.5) * 1.5, dz], s: 1 });
  nb.push({ p: [0, 0, -16], s: 1 });
  group.add(instanced(new THREE.CapsuleGeometry(r, h, 6, 20), mat(0xffffff, { map: speckleTexture('#8fcf5e', '#1f7a2c', 200, 2) }), nb));
  // light from above and CO2 diffusing in from the air space below
  const rays = []; for (let i = 0; i < 5; i++) rays.push(curve([[-4 + i * 2, 30, 2], [-4 + i * 2 + 0.4, h / 2 + r, -1], [-3 + i * 1.5, 4 - i * 2, -3]]));
  const photons = new ParticleStream({ paths: rays, count: 18, color: 0xfff27a, size: 0.25, speed: 0.4, emissive: 1.2 });
  const co2 = new ParticleStream({ paths: [0, 1, 2, 3].map(i => curve([[-3 + i * 2, -h, 3], [-2 + i * 1.5, -h / 2 - r + 0.5, 0], [chl[i]?.p[0] ?? 0, chl[i]?.p[1] ?? 0, chl[i]?.p[2] ?? -4]])), count: 16, color: PAL.co2, size: 0.3, speed: 0.12, seed: 5 });
  group.add(photons.mesh, co2.mesh);
  const c0 = chl.find(c => c.p[1] > -5 && c.p[1] < 5) || chl[0];
  const a = anchors({
    wall: [r * Math.cos(2.2) * 1.02, -6, -r * Math.sin(2.2)], membrane: [-(r - 0.35), -9, 0], cytoplasm: [(r - 0.6) * Math.cos(0.4), -12, -(r - 0.6) * Math.sin(0.4)],
    vacuole: [0, -2, -vr * 0.5], chloroplast: c0.p, mitochondrion: mito[0]?.p || [2, 5, -5], nucleus: nucleus.position.toArray(), light: [-2, 24, 0], co2: [0, -h / 2 - r - 1, 1], neighbour: [-15, 6, -3]
  });
  const views = { overview: { pos: [6, 6, 38], target: [0, 0, -3], fov: 45 }, organelles: { pos: [4, 2, 16], target: [0, 0, -4], fov: 50 }, top: { pos: [3, 22, 14], target: [0, 8, -3], fov: 45 } };
  let options = { light: 1, rate: 1 };
  function update(dt) { photons.mesh.visible = options.light > 0.02; photons.update(dt * options.light); co2.update(dt * options.rate); }
  return { group, update, anchors: a, views, background: 0xdcefd0, minDistance: 1, maxDistance: 90, setOption(k, v) { options[k] = v; }, organelles: { chl, mito, r, vr, h, vh } };
}

/** MOLECULES: gallery of genuine structures and the reaction theatre. 1 unit = 1 Å. */
export function buildMolecules({ quality }) {
  const group = new THREE.Group(); const mat = materials();
  lightRig(group, { sky: 0xffffff, ground: 0x445566, key: 0xffffff, intensity: 1.1, keyPos: [5, 10, 10] });
  backdrop(group, '#f3f6f2', '#9fb3a5');
  const sph = new THREE.SphereGeometry(1, quality === 'low' ? 12 : 20, quality === 'low' ? 8 : 14);
  const cyl = new THREE.CylinderGeometry(0.09, 0.09, 1, 8);
  const elMat = el => mat(ELEMENTS[el].color, { roughness: 0.35 });
  const bondMat = mat(0xb8b8b8, { roughness: 0.4 });

  function moleculeGroup(m) {
    const g = new THREE.Group();
    m.atoms.forEach(a => { const s = new THREE.Mesh(sph, elMat(a.el)); s.scale.setScalar(ELEMENTS[a.el].r); s.position.set(a.x, a.y, a.z); g.add(s); });
    m.bonds.forEach(b => {
      const A = V(m.atoms[b.a].x, m.atoms[b.a].y, m.atoms[b.a].z), B = V(m.atoms[b.b].x, m.atoms[b.b].y, m.atoms[b.b].z);
      const n = b.order >= 2 ? 2 : 1; const dir = B.clone().sub(A); const len = dir.length();
      const perp = V(0, 0, 1).cross(dir).normalize(); if (perp.lengthSq() < 0.5) perp.set(0, 1, 0);
      for (let k = 0; k < n; k++) {
        const c = new THREE.Mesh(cyl, b.order > 1 && b.order < 2 ? mat(0xd0d0d0, { transparent: true, opacity: 0.85 }) : bondMat);
        c.scale.set(1, len, 1);
        c.position.copy(A).add(B).multiplyScalar(0.5).addScaledVector(perp, n === 2 ? (k - 0.5) * 0.22 : 0);
        c.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().normalize()); g.add(c);
      }
    });
    return g;
  }
  // gallery
  const gallery = new THREE.Group(); group.add(gallery);
  const layout = [['water', -12, 3], ['carbonDioxide', -6, 3], ['oxygen', 0, 3], ['nitrate', 6, 3], ['magnesiumIon', 12, 3], ['glucose', -6, -4], ['sucrose', 6, -4]];
  const galleryAnchors = {};
  const spinners = [];
  for (const [k, x, y] of layout) { const m = MOLECULES[k](); const g = moleculeGroup(m); g.position.set(x, y, 0); gallery.add(g); spinners.push(g); galleryAnchors[k] = V(x, y + (k === 'sucrose' ? 4.4 : k === 'glucose' ? 3.6 : 2.2), 0); }

  // reaction theatre
  const theatre = new THREE.Group(); theatre.visible = false; group.add(theatre);
  const box = new THREE.Mesh(new THREE.BoxGeometry(7, 7, 7), new THREE.MeshStandardMaterial({ color: 0x7fbf5a, transparent: true, opacity: 0.15, depthWrite: false })); theatre.add(box);
  const boxEdges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(7, 7, 7)), new THREE.LineBasicMaterial({ color: 0x2e7d32 })); theatre.add(boxEdges);
  const lightArrow = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.6, 16), mat(0xffe066, { emissive: 0xffcc33, emissiveIntensity: 0.8 })); lightArrow.position.set(0, 6, 0); lightArrow.rotation.z = Math.PI; theatre.add(lightArrow);
  let reaction = null;
  function buildReaction(key) {
    if (reaction) { theatre.remove(reaction.root); reaction.root.traverse(o => o.geometry && o.geometry !== sph && o.geometry !== cyl && o.geometry.dispose()); }
    const eq = EQUATIONS[key]; const root = new THREE.Group(); theatre.add(root);
    const place = (side, x0) => {
      const list = []; let i = 0;
      for (const [k, n] of side) for (let j = 0; j < n; j++) {
        const m = MOLECULES[k](); const cols = k === 'glucose' ? 1 : 3; const row = Math.floor(i / cols), col = i % cols;
        const pos = k === 'glucose' ? V(x0, 3.6, 0) : V(x0 + (col - 1) * 3.4, -2.5 - row * 2.6 + (side.length > 1 && k === side[0][0] ? 6 : 0), (row % 2) * 1.2);
        list.push({ k, m, pos, idx: i++ });
      }
      return list;
    };
    const reac = place(eq.reactants, -15), prod = place(eq.products, 15);
    // re-layout products: glucose top, others below
    let pi = 0; prod.forEach(p => { if (p.k !== 'glucose') { const row = Math.floor(pi / 3), col = pi % 3; p.pos = V(15 + (col - 1) * 3.4, -0.5 - row * 2.6 - (p.k === 'water' ? 6 : 0), (row % 2) * 1.2); pi++; } });
    let ri = 0; reac.forEach(p => { const row = Math.floor(ri / 3), col = ri % 3; p.pos = V(-15 + (col - 1) * 3.4, (p.k === 'carbonDioxide' ? 5 : -2) - (p.k === 'carbonDioxide' ? row : row - 2) * 2.6, (row % 2) * 1.2); ri++; });
    const atomsFrom = [], atomsTo = [];
    const collect = (list, out) => list.forEach(e => e.m.atoms.forEach((a, ai) => out.push({ el: a.el, pos: V(a.x, a.y, a.z).add(e.pos), mol: e.k, tag: e.k })));
    collect(reac, atomsFrom); collect(prod, atomsTo);
    // atom mapping: for the oxygen-source equation, O atoms from water go to O2; O from CO2 go to glucose / new water
    const used = new Set(); const map = [];
    const pick = (el, pref) => {
      let j = atomsTo.findIndex((t, i) => !used.has(i) && t.el === el && (!pref || pref(t)));
      if (j < 0) j = atomsTo.findIndex((t, i) => !used.has(i) && t.el === el);
      used.add(j); return j;
    };
    atomsFrom.forEach(a => {
      let pref = null;
      if (key === 'oxygenSource' && a.el === 'O') pref = a.mol === 'water' ? t => t.mol === 'oxygen' : t => t.mol !== 'oxygen';
      map.push(pick(a.el, pref));
    });
    const meshes = atomsFrom.map((a, i) => {
      const s = new THREE.Mesh(sph, elMat(a.el)); s.scale.setScalar(ELEMENTS[a.el].r); s.position.copy(a.pos); root.add(s);
      if (key === 'oxygenSource' && a.el === 'O' && a.mol === 'water') { const halo = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.06, 6, 20), mat(0x2b7bd6, { emissive: 0x2b7bd6, emissiveIntensity: 0.6 })); s.add(halo); }
      return s;
    });
    const bondsGroup = (list) => { const g = new THREE.Group(); list.forEach(e => { const mg = moleculeGroup(e.m); mg.children.filter(c => c.geometry === cyl).forEach(c => { c.position.add(e.pos); g.add(c); }); }); root.add(g); return g; };
    const reacBonds = bondsGroup(reac), prodBonds = bondsGroup(prod);
    const scatter = atomsFrom.map((a, i) => V(Math.sin(i * 12.9898) * 2.6, Math.sin(i * 78.233) * 2.6, Math.sin(i * 37.719) * 2.6));
    reaction = { root, atomsFrom, atomsTo, map, meshes, reacBonds, prodBonds, scatter, t: 0, eq, key };
  }
  let options = { mode: 'gallery', equation: 'net', playing: true, progress: null };
  const views = { gallery: { pos: [0, 0, 30], target: [0, 0, 0], fov: 45 }, overview: { pos: [0, 0, 30], target: [0, 0, 0], fov: 45 }, reaction: { pos: [0, 0, 44], target: [0, 0, 0], fov: 50 } };
  const a = anchors({ ...galleryAnchors, chloroplastBox: [0, 4.2, 0], lightEnergy: [0, 7.2, 0], reactants: [-15, 8, 0], products: [15, 8, 0] });
  const smooth = x => x * x * (3 - 2 * x);
  function update(dt, t) {
    gallery.visible = options.mode === 'gallery'; theatre.visible = options.mode === 'reaction';
    if (gallery.visible) spinners.forEach((g, i) => g.rotation.y = t * 0.4 + i);
    if (theatre.visible) {
      if (!reaction || reaction.key !== options.equation) buildReaction(options.equation);
      const r = reaction;
      if (options.progress != null) r.t = options.progress; else if (options.playing) r.t = (r.t + dt / 12) % 1.15;
      const T = Math.min(1, r.t);
      // phases: 0–0.25 approach box, 0.25–0.55 inside (bonds broken & re-formed by enzymes), 0.55–1 products leave
      r.meshes.forEach((m, i) => {
        const from = r.atomsFrom[i].pos, to = r.atomsTo[r.map[i]].pos, mid = r.scatter[i];
        if (T < 0.25) m.position.lerpVectors(from, mid, smooth(T / 0.25));
        else if (T < 0.55) m.position.copy(mid).add(V(Math.sin(t * 3 + i) * 0.15, Math.cos(t * 2 + i) * 0.15, 0));
        else m.position.lerpVectors(mid, to, smooth((T - 0.55) / 0.45));
      });
      r.reacBonds.visible = T < 0.05; r.prodBonds.visible = T > 0.98;
      lightArrow.visible = T > 0.15 && T < 0.6;
    }
    window.__reactionProgress = reaction ? Math.min(1, reaction.t) : 0;
  }
  return {
    group, update, anchors: a, views, background: 0xeef3ee, minDistance: 2, maxDistance: 90,
    setOption(k, v) { options[k] = v; if (k === 'equation' && reaction) reaction.t = 0; if (k === 'restart' && reaction) reaction.t = 0; },
    getProgress: () => reaction ? Math.min(1, reaction.t) : 0
  };
}
