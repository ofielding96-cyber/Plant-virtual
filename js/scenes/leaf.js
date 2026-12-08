/**
 * FLAGSHIP 2 — Inside the leaf: transverse section of a dorsiventral broadleaf
 * (tomato-type) leaf. Scale: 1 unit ≈ 10 µm (leaf ≈ 0.2 mm thick).
 * The block is cut at its front face (z = FRONT) with a clipping plane so every
 * cell at the cut is shown opened, as in a real section. Tissues are continuous:
 * spongy mesophyll air spaces connect to substomatal cavities and stomata.
 */
import { THREE, PAL, materials, lightRig, backdrop, rng, blobGeometry, speckleTexture, canvasTexture, ParticleStream, anchors, instanced, RoundedBoxGeometry, V, curve } from './common.js';

const X0 = -17, X1 = 17, Z0 = -7, FRONT = 6.5;
const Y = { lowerEpi: [0, 0.8], spongy: [0.9, 4.5], palisade: [4.6, 9.0], upperEpi: [9.05, 9.95], cuticle: [9.95, 10.25] };
const VEIN = { x: 3.5, y: 4.4, r: 2.1 };

function guardCellGeometry() {
  // kidney/bean-shaped guard cell: half torus, elongated along the stoma axis
  const g = new THREE.TorusGeometry(0.62, 0.34, 12, 20, Math.PI);
  g.scale(1.7, 1, 0.9);
  return g;
}

export function buildLeaf({ quality }) {
  const low = quality === 'low';
  const group = new THREE.Group();
  const mat = materials();
  const R = rng(7);
  lightRig(group, { sky: 0xf4ffe8, ground: 0x8aa878, key: 0xfffbe8, intensity: 1.0, keyPos: [3, 16, 8] });
  backdrop(group, '#e8f5df', '#7fa36b');
  const clip = [new THREE.Plane(V(0, 0, -1), FRONT)];

  const cutMat = (color, opts = {}) => mat(color, { clippingPlanes: clip, side: THREE.DoubleSide, ...opts });

  // ---- cuticle (waxy, continuous) ----
  const cut = new THREE.Mesh(new THREE.BoxGeometry(X1 - X0 + 1.6, Y.cuticle[1] - Y.cuticle[0], FRONT - Z0), mat(PAL.cuticle, { physical: true, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.15 }));
  cut.position.set(0, (Y.cuticle[0] + Y.cuticle[1]) / 2, (FRONT + Z0) / 2); group.add(cut);

  // ---- upper & lower epidermis: flat, tightly fitting cells without chloroplasts ----
  const epiGeo = new RoundedBoxGeometry(1, 1, 1, low ? 1 : 2, 0.25);
  const stomata = [[-11, -1.5], [-4.5, 3.6], [-2, -4.5], [8.5, 4.2], [12.5, -2.5], [-13.5, 4.3], [1.5, 1.0]];
  const upper = [], lower = [];
  for (let x = X0; x < X1; x += 2.0) for (let z = Z0 + 1; z < FRONT + 1; z += 2.0) {
    const w = 1.95, d = 1.95, ox = (Math.round(z) % 4 ? 0.9 : 0);
    upper.push({ p: [x + ox, (Y.upperEpi[0] + Y.upperEpi[1]) / 2, z], s: [w, Y.upperEpi[1] - Y.upperEpi[0], d], c: 0xeaf3dc });
    if (!stomata.some(([sx, sz]) => Math.hypot(x + ox - sx, z - sz) < 1.6)) lower.push({ p: [x + ox, (Y.lowerEpi[0] + Y.lowerEpi[1]) / 2, z], s: [w, 0.8, d], c: 0xe3eed2 });
  }
  group.add(instanced(epiGeo, cutMat(0xffffff, { roughness: 0.5 }), upper));
  group.add(instanced(epiGeo, cutMat(0xffffff, { roughness: 0.5 }), lower));

  // ---- stomata with guard cells (the only epidermal cells with chloroplasts) ----
  const gcGeo = guardCellGeometry();
  const gcMat = cutMat(0x5fae4a, { map: speckleTexture('#7cc65a', '#2a7a2e', 60, 5) });
  const guardCells = [];
  for (const [sx, sz] of stomata) {
    for (const side of [-1, 1]) {
      const m = new THREE.Mesh(gcGeo, gcMat);
      m.position.set(sx, 0.4, sz); m.rotation.set(Math.PI / 2, 0, side > 0 ? 0 : Math.PI);
      group.add(m); guardCells.push({ m, side, sz });
    }
  }

  // ---- palisade mesophyll: elongated, closely packed, many chloroplasts ----
  const palTex = speckleTexture('#8fcf5e', '#1f7a2c', 220, 2);
  palTex.repeat.set(2, 1);
  const palGeo = new THREE.CapsuleGeometry(0.68, 3.1, low ? 2 : 4, low ? 8 : 14);
  const palisade = [];
  for (let x = X0 + 0.4; x < X1; x += 1.45) for (let z = Z0 + 0.8; z < FRONT + 0.7; z += 1.45) {
    const jx = (R() - 0.5) * 0.15, jz = (R() - 0.5) * 0.15;
    const nearVein = Math.abs(x - VEIN.x) < VEIN.r + 0.6;
    const sy = nearVein ? 0.62 : 1;
    const h = 3.1 * sy + 1.36;
    palisade.push({ p: [x + jx, Y.palisade[1] - h / 2, z + jz], s: [1, sy, 1], r: [0, R() * 3, 0] });
  }
  group.add(instanced(palGeo, cutMat(0xffffff, { map: palTex, roughness: 0.55 }), palisade));
  // chloroplasts drawn in 3D inside the opened front-row palisade cells (lining the wall, in the cytoplasm)
  const chlGeo = new THREE.SphereGeometry(0.17, low ? 6 : 10, low ? 4 : 8); chlGeo.scale(1, 0.55, 1.4);
  const chl = [];
  for (const c of palisade.filter(c => c.p[2] > FRONT - 1.0)) {
    const h = 3.1 * c.s[1];
    for (let i = 0; i < (low ? 10 : 22); i++) {
      const a = R() * Math.PI * 2, yy = (R() - 0.5) * h;
      chl.push({ p: [c.p[0] + Math.cos(a) * 0.55, c.p[1] + yy, c.p[2] + Math.sin(a) * 0.55], r: [0, -a, Math.PI / 2], s: 1 });
    }
  }
  group.add(instanced(chlGeo, cutMat(PAL.chloroplast, { roughness: 0.45 }), chl));

  // ---- vascular bundle (vein): xylem towards the upper surface, phloem below, bundle sheath around ----
  // V1.1: no surface may lie ON the section plane (z = FRONT) or share a plane with another
  // surface. Open walls run 0.6 past the cut so the clipping plane slices through them; closed
  // solids (parenchyma fill, water columns, sieve tubes) stop just BEHIND the cut, each at a
  // different depth, so their end faces read as the cut face without z-fighting or clip noise.
  const veinLen = FRONT - Z0, PAST = 0.6;
  const along = len => ({ len, z: Z0 + len / 2 });   // a run starting at the back face Z0
  const runPast = along(veinLen + PAST), endAt = back => along(veinLen - back);
  const sheath = [];
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2;
    sheath.push({ p: [VEIN.x + Math.cos(a) * VEIN.r, VEIN.y + Math.sin(a) * VEIN.r * 0.85, runPast.z], r: [Math.PI / 2, 0, 0], s: [1, 1, 1] });
  }
  group.add(instanced(new THREE.CapsuleGeometry(0.5, runPast.len - 1, low ? 2 : 4, low ? 8 : 10), cutMat(0xcde6a8, { map: speckleTexture('#cfe8a8', '#5f9e45', 40, 9) }), sheath));
  const xyl = [], phl = [];
  [[0, 0.75, 0.42], [-0.85, 0.55, 0.34], [0.85, 0.55, 0.34], [-0.4, 1.35, 0.28], [0.45, 1.35, 0.3], [0, 0.0, 0.24]].forEach(([dx, dy, r]) => xyl.push({ dx, dy, r }));
  for (let i = 0; i < 12; i++) phl.push({ dx: (i % 4 - 1.5) * 0.45 + (R() - 0.5) * 0.1, dy: -0.55 - Math.floor(i / 4) * 0.42, r: 0.15 + R() * 0.05 });
  // opaque water: a transparent column inside an opaque wall sorted badly from some angles
  const xMat = cutMat(PAL.lignin, { roughness: 0.5 }), xIn = cutMat(0x7dbbe6, { roughness: 0.15 });
  const water = endAt(0.06);
  for (const v of xyl) {
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(v.r, v.r, runPast.len, 16, 1, true), xMat);
    wall.rotation.x = Math.PI / 2; wall.position.set(VEIN.x + v.dx, VEIN.y + v.dy, runPast.z); group.add(wall);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(v.r * 0.82, v.r * 0.82, water.len, 12, 1, false), xIn); // continuous water column
    col.rotation.x = Math.PI / 2; col.position.set(VEIN.x + v.dx, VEIN.y + v.dy, water.z); group.add(col);
  }
  const sieve = endAt(0.03);
  group.add(instanced(new THREE.CylinderGeometry(1, 1, sieve.len, 8), cutMat(PAL.phloem, { roughness: 0.6 }), phl.map(p => ({ p: [VEIN.x + p.dx, VEIN.y + p.dy, sieve.z], r: [Math.PI / 2, 0, 0], s: [p.r, 1, p.r] }))));
  // bundle interior fill (parenchyma) behind the vessels, recessed furthest
  const fillRun = endAt(0.12);
  const fill = new THREE.Mesh(new THREE.CylinderGeometry(VEIN.r * 0.92, VEIN.r * 0.92, fillRun.len, 20), cutMat(0xe6f0cf));
  fill.rotation.x = Math.PI / 2; fill.position.set(VEIN.x, VEIN.y, fillRun.z); fill.scale.set(0.98, 1, 0.84); group.add(fill);

  // ---- spongy mesophyll: irregular cells, interconnected air spaces ----
  const tunnel = { x: -7.5, y: 2.7 };
  const spongy = [];
  const spGeos = [blobGeometry(low ? 1 : 2, 0.28, 2, [1.3, 0.8, 1]), blobGeometry(low ? 1 : 2, 0.32, 6, [1, 0.75, 1.4]), blobGeometry(low ? 1 : 2, 0.25, 11, [1.5, 0.7, 0.9])];
  let tries = 0;
  while (spongy.length < (low ? 80 : 120) && tries < 6000) {
    tries++;
    const p = V(X0 + R() * (X1 - X0), Y.spongy[0] + 0.5 + R() * (Y.spongy[1] - Y.spongy[0] - 0.7), Z0 + 0.6 + R() * (FRONT - Z0));
    const r = 0.75 + R() * 0.45;
    if (Math.hypot(p.x - VEIN.x, p.y - VEIN.y) < VEIN.r + r * 0.9) continue;
    if (stomata.some(([sx, sz]) => Math.hypot(p.x - sx, p.z - sz) < 1.9 && p.y < 2.6)) continue;        // substomatal cavity
    if (Math.abs(p.x - tunnel.x) < 1.3 + r * 0.6 && Math.abs(p.y - tunnel.y) < 1.0 + r * 0.5 && p.z > -1) continue; // camera air channel
    if (spongy.some(q => q.p.distanceTo(p) < (q.r + r) * 0.95)) continue;
    spongy.push({ p, r, g: spongy.length % 3, rot: [R() * 3, R() * 3, R() * 3] });
  }
  const spTex = speckleTexture('#a8d77a', '#2f8a35', 90, 4);
  for (let g = 0; g < 3; g++) {
    group.add(instanced(spGeos[g], cutMat(0xffffff, { map: spTex, roughness: 0.55 }), spongy.filter(s => s.g === g).map(s => ({ p: s.p.toArray(), r: s.rot, s: s.r }))));
  }
  // moist cell surfaces: thin water film on a few spongy cells near the cavity (evaporation sites)
  const filmMat = new THREE.MeshStandardMaterial({ color: PAL.waterFilm, transparent: true, opacity: 0.25, depthWrite: false, clippingPlanes: clip });
  const wetCells = spongy.filter(s => stomata.some(([sx, sz]) => Math.hypot(s.p.x - sx, s.p.z - sz) < 4));
  // fixed render order: the three film meshes are drawn in a stable order instead of being
  // re-sorted by distance every frame (which made overlapping films pop as the camera moved)
  for (let g = 0; g < 3; g++) { const f = instanced(spGeos[g], filmMat, wetCells.filter(s => s.g === g).map(s => ({ p: s.p.toArray(), r: s.rot, s: s.r * 1.06 }))); f.renderOrder = 2 + g; group.add(f); }

  // ---- gas paths through the air spaces (planned to avoid cells) ----
  const clear = p => !spongy.some(q => q.p.distanceTo(p) < q.r * 1.05 + 0.12) && Math.hypot(p.x - VEIN.x, p.y - VEIN.y) > VEIN.r + 0.3;
  function airPath(start, goal) {
    const pts = [start.clone()]; let p = start.clone();
    for (let i = 0; i < 40 && p.distanceTo(goal) > 0.8; i++) {
      let best = null;
      for (let k = 0; k < 14; k++) {
        const dir = goal.clone().sub(p).normalize().add(V(R() - 0.5, R() - 0.5, R() - 0.5).multiplyScalar(1.2)).normalize();
        const q = p.clone().addScaledVector(dir, 0.5);
        if (!clear(q)) continue;
        const d = q.distanceTo(goal); if (!best || d < best.d) best = { q, d };
      }
      if (!best) break;
      p = best.q; pts.push(p.clone());
    }
    pts.push(goal.clone());
    return new THREE.CatmullRomCurve3(pts.filter((_, i, a) => i % 2 === 0 || i === a.length - 1));
  }
  const co2Paths = [], vapPaths = [], o2Paths = [];
  const frontish = stomata.filter(([, z]) => z > -5);
  frontish.forEach(([sx, sz], i) => {
    const below = V(sx, -3.5, sz + 0.5), pore = V(sx, 0.4, sz), cav = V(sx, 1.6, sz);
    for (let k = 0; k < 2; k++) {
      const target = V(sx + (R() - 0.5) * 6, Y.palisade[0] + 0.1, Math.min(FRONT - 0.3, sz + (R() - 0.5) * 4));
      const inner = airPath(cav, target);
      co2Paths.push(new THREE.CatmullRomCurve3([below, pore, ...inner.points]));
      const src = wetCells[(i * 2 + k) % Math.max(1, wetCells.length)];
      const s0 = src ? src.p.clone().add(V(0, -src.r * 0.9, 0)) : V(sx + 1, 1.5, sz);
      const out = airPath(s0, cav);
      vapPaths.push(new THREE.CatmullRomCurve3([...out.points, pore, V(sx + (R() - 0.5) * 2, -4, sz + 0.5)]));
      const o0 = V(sx + (R() - 0.5) * 5, Y.palisade[0] + 0.2, Math.min(FRONT - 0.3, sz + (R() - 0.5) * 3));
      o2Paths.push(new THREE.CatmullRomCurve3([...airPath(o0, cav).points, pore, V(sx, -4, sz)]));
    }
  });
  const co2 = new ParticleStream({ paths: co2Paths, count: low ? 40 : 90, color: PAL.co2, size: 0.11, speed: 0.07, emissive: 0.15 });
  const vap = new ParticleStream({ paths: vapPaths, count: low ? 40 : 90, color: PAL.vapour, size: 0.09, speed: 0.08, seed: 5, emissive: 0.5 });
  const o2 = new ParticleStream({ paths: o2Paths, count: low ? 24 : 50, color: PAL.o2, size: 0.1, speed: 0.07, seed: 9 });
  group.add(co2.mesh, vap.mesh, o2.mesh);
  // water arriving in the xylem of the vein and moving out to mesophyll cells
  const xw = [];
  for (let i = 0; i < 6; i++) { const z = Z0 + 1 + i * 2; xw.push(curve([[VEIN.x, VEIN.y + 0.75, z - 1.5], [VEIN.x, VEIN.y + 0.75, z], [VEIN.x + (i % 2 ? 1.5 : -1.5), VEIN.y + 2.2, z + 0.3], [VEIN.x + (i % 2 ? 3 : -3), VEIN.y + 3.4, z + 0.5]])); }
  const xWater = new ParticleStream({ paths: xw, count: 40, color: PAL.water, size: 0.08, speed: 0.12, seed: 15 });
  group.add(xWater.mesh);
  // sucrose leaving in the phloem
  const sp = []; for (let i = 0; i < 4; i++) sp.push(curve([[VEIN.x + (i - 1.5) * 0.45, VEIN.y - 0.7, FRONT + 0.2], [VEIN.x + (i - 1.5) * 0.45, VEIN.y - 0.7, Z0]]));
  const suc = new ParticleStream({ paths: sp, count: 24, color: PAL.sucrose, geometry: new THREE.BoxGeometry(0.16, 0.16, 0.16), speed: 0.06, seed: 19 });
  group.add(suc.mesh);

  // ---- light arriving from above (transmitted through the transparent upper epidermis) ----
  const rayMat = new THREE.MeshBasicMaterial({ color: 0xfff2a8, transparent: true, opacity: 0.045, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const rays = new THREE.Group();
  for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.6, 7, 10, 1, true), rayMat); r.position.set(-12 + i * 6, 14.5, 1 + (i % 2) * 2); r.rotation.z = 0.12; rays.add(r); }
  group.add(rays);

  const st0 = frontish[0];
  const a = anchors({
    cuticle: [-14, Y.cuticle[1], FRONT], upperEpidermis: [-10, 9.5, FRONT], palisade: [-12.6, 7.0, FRONT], chloroplasts: [-9.5, 7.6, FRONT - 0.2],
    spongy: [-3, 2.8, FRONT], airSpace: [tunnel.x, tunnel.y, FRONT - 0.5], vein: [VEIN.x, VEIN.y + VEIN.r + 0.3, FRONT], xylem: [VEIN.x, VEIN.y + 0.75, FRONT],
    phloem: [VEIN.x, VEIN.y - 0.9, FRONT], bundleSheath: [VEIN.x + VEIN.r, VEIN.y, FRONT], lowerEpidermis: [10, 0.4, FRONT],
    stoma: [stomata[1][0], 0.0, stomata[1][1]], guardCell: [stomata[1][0] + 0.7, 0.1, stomata[1][1]], cavity: [stomata[1][0], 1.7, stomata[1][1]],
    co2In: [st0[0], -2, st0[1]], light: [-6, 13, 2]
  });
  const views = {
    overview: { pos: [6, 10, 34], target: [0, 4.5, 0], fov: 45 },
    palisade: { pos: [-10, 8.5, 14], target: [-10, 6.5, 3], fov: 45 },
    spongy: { pos: [-3, 3.5, 13], target: [-4, 2.6, 2], fov: 50 },
    airChannel: { pos: [tunnel.x, tunnel.y, FRONT + 0.8], target: [tunnel.x - 0.5, tunnel.y + 0.2, -6], fov: 65 },
    vein: { pos: [VEIN.x + 3, VEIN.y + 2, 13], target: [VEIN.x, VEIN.y, 3], fov: 45 },
    underside: { pos: [stomata[1][0] + 4, -7, stomata[1][1] + 8], target: [stomata[1][0], 0.5, stomata[1][1]], fov: 45 }
  };

  let options = { aperture: 0.75, transpiration: 1, photosynthesis: 1, showGases: true };
  function update(dt) {
    co2.speed = 0.07 * (0.3 + options.photosynthesis); o2.speed = 0.07 * (0.2 + options.photosynthesis);
    vap.speed = 0.08 * (0.2 + options.transpiration); xWater.speed = 0.12 * (0.2 + options.transpiration);
    for (const s of [co2, vap, o2]) { s.mesh.visible = options.showGases; s.update(dt * (options.aperture > 0.08 ? 1 : 0.05)); }
    xWater.update(dt); suc.update(dt);
    for (const g of guardCells) { g.m.position.z = g.sz + g.side * (0.02 + options.aperture * 0.3); g.m.scale.set(1, 1, 0.9 + options.aperture * 0.15); }
  }
  return { group, update, anchors: a, views, background: 0xdcefd0, minDistance: 0.3, maxDistance: 60, setOption(k, v) { options[k] = v; } };
}
