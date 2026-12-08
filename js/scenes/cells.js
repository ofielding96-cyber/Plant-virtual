/**
 * Checkpoint 5 & 6 environments: stoma close-up, palisade mesophyll cell,
 * molecule gallery / reaction theatre.
 */
import { THREE, PAL, materials, lightRig, backdrop, rng, blobGeometry, speckleTexture, ParticleStream, anchors, instanced, V, curve } from './common.js';
import { MOLECULES, ELEMENTS, EQUATIONS } from '../sim/molecules.js';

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

/** STOMA close-up. Leaf underside shown facing upwards. 1 unit ≈ 2 µm. */
export function buildStoma({ quality }) {
  const low = quality === 'low';
  const group = new THREE.Group(); const mat = materials(); const R = rng(12);
  lightRig(group, { sky: 0xf2ffe8, ground: 0x5a7a4a, key: 0xfffbe8, intensity: 1.0, keyPos: [4, 12, 8] });
  backdrop(group, '#e6f4dc', '#6d8f5c');
  const clip = [new THREE.Plane(V(0, 0, -1), 1.6)];
  // pavement (ordinary epidermal) cells: wavy, puffy, no chloroplasts
  const pave = [], pg = blobGeometry(low ? 1 : 2, 0.22, 4, [1.6, 0.36, 1.2]);
  for (let x = -14; x <= 14; x += 3.2) for (let z = -12; z <= 2; z += 2.6) {
    const px = x + (Math.round(z / 2.6) % 2) * 1.6 + (R() - 0.5) * 0.4, pz = z + (R() - 0.5) * 0.3;
    if (Math.hypot(px / 1.4, pz) < 3.8) continue;
    pave.push({ p: [px, 0, pz], r: [0, R() * 3, 0], s: [1.15 + R() * 0.2, 1, 1.1 + R() * 0.2] });
  }
  group.add(instanced(pg, mat(0xe3efcf, { roughness: 0.5, clippingPlanes: clip, side: THREE.DoubleSide }), pave));
  // guard cells: kidney-shaped pair; inner (pore-side) walls thicker
  const gcGeo = new THREE.TorusGeometry(1.55, 0.62, 16, 32, Math.PI * 0.94); gcGeo.rotateZ(Math.PI * 0.03); gcGeo.scale(1.75, 1, 0.85); gcGeo.rotateX(Math.PI / 2);
  const gcMat = mat(0x6cbf4e, { roughness: 0.45, map: speckleTexture('#7fcf5f', '#256f28', 80, 8), clippingPlanes: clip, side: THREE.DoubleSide });
  const wallGeo = new THREE.TorusGeometry(0.98, 0.1, 8, 24, Math.PI * 0.9); wallGeo.rotateZ(Math.PI * 0.05); wallGeo.scale(1.75 * 1.55 / 0.98 * 0.62, 1, 0.85); wallGeo.rotateX(Math.PI / 2); wallGeo.translate(0, 0.25, 0);
  const gcs = [];
  for (const side of [1, -1]) {
    const g = new THREE.Group(); g.rotation.y = side > 0 ? 0 : Math.PI;
    const cell = new THREE.Mesh(gcGeo, gcMat); g.add(cell);
    const wall = new THREE.Mesh(wallGeo, mat(0xd7f0b8, { roughness: 0.4, clippingPlanes: clip })); g.add(wall);
    group.add(g); gcs.push({ g, side });
  }
  // substomatal air space + spongy mesophyll below the epidermis, moist cell surfaces
  const spongy = []; const sg = blobGeometry(low ? 1 : 2, 0.28, 3, [1.2, 0.9, 1]);
  for (let i = 0; spongy.length < (low ? 14 : 26) && i < 800; i++) {
    const p = V((R() - 0.5) * 26, -2.5 - R() * 7, -R() * 10);
    if (Math.hypot(p.x, p.z * 1.2) < 4.5 && p.y > -6.5) continue; // cavity under the pore
    const r = 1.5 + R() * 0.8;
    if (spongy.some(q => q.p.distanceTo(p) < (q.r + r) * 0.95)) continue;
    spongy.push({ p, r });
  }
  const spMat = mat(0xffffff, { map: speckleTexture('#a8d77a', '#2f8a35', 90, 4), clippingPlanes: clip, side: THREE.DoubleSide });
  group.add(instanced(sg, spMat, spongy.map(s => ({ p: s.p.toArray(), s: s.r, r: [R(), R(), R()] }))));
  const film = new THREE.MeshStandardMaterial({ color: PAL.waterFilm, transparent: true, opacity: 0.3, depthWrite: false, clippingPlanes: clip, roughness: 0.1 });
  const wet = spongy.filter(s => Math.hypot(s.p.x, s.p.z) < 10);
  group.add(instanced(sg, film, wet.map(s => ({ p: s.p.toArray(), s: s.r * 1.07, r: [0, 0, 0] }))));
  // evaporation (vapour forming at moist surfaces) then diffusion out through the pore
  const vapPaths = wet.slice(0, 10).map(s => { const top = s.p.clone().add(V(0, s.r, 0)); return curve([top, top.clone().lerp(V(0, -1.6, -0.8), 0.5).add(V(0, 0.5, 0)), V((R() - 0.5) * 0.6, -0.6, -0.6), V((R() - 0.5) * 0.4, 0.8, -0.4), V((R() - 0.5) * 5, 6, (R() - 0.5) * 4 - 1)]); });
  const vap = new ParticleStream({ paths: vapPaths, count: low ? 40 : 90, color: PAL.vapour, size: 0.09, speed: 0.08, emissive: 0.5 });
  const co2Paths = wet.slice(0, 8).map(s => curve([V((R() - 0.5) * 6, 6, (R() - 0.5) * 4 - 1), V((R() - 0.5) * 0.4, 0.8, -0.5), V(0, -0.8, -0.5), s.p.clone().add(V(0, s.r * 0.9, 0))]));
  const co2 = new ParticleStream({ paths: co2Paths, count: low ? 25 : 50, color: PAL.co2, size: 0.1, speed: 0.06, seed: 3 });
  group.add(vap.mesh, co2.mesh);
  // xylem bringing water to the area (vein end, below)
  const xv = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 30, 16, 1, true), mat(PAL.lignin, { side: THREE.DoubleSide, clippingPlanes: clip })); xv.rotation.z = Math.PI / 2; xv.position.set(0, -10.5, -3); group.add(xv);
  const xw = new ParticleStream({ paths: [curve([[-14, -10.5, -3], [-3, -10.5, -3], [0, -8, -2], [wet[0]?.p.x ?? 2, wet[0]?.p.y ?? -4, wet[0]?.p.z ?? -2]])], count: 20, color: PAL.water, size: 0.15, speed: 0.08, seed: 6 });
  group.add(xw.mesh);
  const a = anchors({ guardCell: [2.4, 0.9, -1], pore: [0, 0.3, -0.3], thickWall: [-0.6, 0.6, -0.9], pavement: [-7, 0.6, -4], cavity: [0, -3.2, -0.2], moistSurface: wet[0] ? wet[0].p.clone().add(V(0, wet[0].r, 0)) : V(3, -4, -2), vapourOut: [1.5, 4, -1.5], xylem: [-7, -10.5, -2.5], chloroplastsGC: [-2.6, 0.9, -1.2] });
  const views = { overview: { pos: [6, 9, 14], target: [0, -1.5, -2], fov: 45 }, pore: { pos: [0.5, 8, 6], target: [0, 0, -0.5], fov: 40 }, section: { pos: [2, -2, 13], target: [0, -3.5, -2], fov: 50 } };
  let options = { aperture: 0.8, transpiration: 1, co2: 1 };
  let ap = options.aperture;
  function update(dt) {
    ap += (options.aperture - ap) * Math.min(1, dt * 2);
    for (const { g, side } of gcs) { g.position.z = -side * 0; g.position.x = 0; g.scale.set(1, 1, 0.75 + ap * 0.3); g.position.z = -side * (0.05 + ap * 0.45); }
    vap.speed = 0.08 * options.transpiration; co2.speed = 0.06 * options.co2 * (0.1 + ap);
    vap.update(dt * (0.08 + ap)); co2.update(dt); xw.update(dt * options.transpiration);
  }
  return { group, update, anchors: a, views, background: 0xdcefd0, minDistance: 0.5, maxDistance: 50, setOption(k, v) { options[k] = v; } };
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
