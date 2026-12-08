/**
 * Checkpoint 8 environments: tropism seedling chamber and root apical meristem.
 * Seedling scale: 1 unit = 1 mm. Growth shown over an ACCELERATED, labelled timescale.
 */
import { THREE, PAL, materials, lightRig, backdrop, rng, taperedTube, anchors, instanced, V, curve } from './common.js';
import { createOrgan, growOrgan, organPoints, tipAngle, organLength } from '../sim/tropism.js';

export function buildSeedling({ quality }) {
  const group = new THREE.Group(); const mat = materials(); const R = rng(3);
  const lights = lightRig(group, { sky: 0xffffff, ground: 0x556655, key: 0xfff6dd, intensity: 0.9, keyPos: [0, 30, 20] });
  backdrop(group, '#f2f5ef', '#a4b39a');
  // clear growth chamber
  const chamber = new THREE.Group(); group.add(chamber);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(40, 46, 10), new THREE.MeshStandardMaterial({ color: 0xdff3ff, transparent: true, opacity: 0.12, depthWrite: false, roughness: 0.05 }));
  glass.position.y = 3; chamber.add(glass);
  chamber.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(40, 46, 10)), new THREE.LineBasicMaterial({ color: 0x8aa0a8 })).translateY(3));
  const substrate = new THREE.Mesh(new THREE.BoxGeometry(40, 2, 10), mat(0xe9e2c8, { roughness: 0.95 })); substrate.position.y = -1; chamber.add(substrate);
  // seed coat + cotyledons are rebuilt with the shoot
  const plantGroup = new THREE.Group(); chamber.add(plantGroup);
  const lamp = new THREE.Group(); group.add(lamp);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(1.6, 20, 14), mat(0xfff2a0, { emissive: 0xffe066, emissiveIntensity: 1.5 }));
  const shade = new THREE.Mesh(new THREE.ConeGeometry(2.6, 2.6, 20, 1, true), mat(0x445566, { side: THREE.DoubleSide, metalness: 0.4 }));
  shade.position.y = 1.2; lamp.add(bulb, shade);
  const lampLight = new THREE.PointLight(0xfff2c0, 300, 80, 1.6); lamp.add(lampLight);
  const auxinMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.18, 8, 6), mat(PAL.auxin, { emissive: PAL.auxin, emissiveIntensity: 0.5 }), 400);
  auxinMesh.frustumCulled = false; plantGroup.add(auxinMesh);
  const gravityArrow = new THREE.Mesh(new THREE.ConeGeometry(1, 3, 12), mat(0x3a6fd8)); gravityArrow.rotation.z = Math.PI; gravityArrow.position.set(-24, -10, 0); group.add(gravityArrow);
  const gravityShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 8, 8), mat(0x3a6fd8)); gravityShaft.position.set(-24, -4, 0); group.add(gravityShaft);

  let options = { light: 'left', orientation: 0, hoursPerSecond: 4, playing: true, showAuxin: true, reset: 0 };
  let shoot, root, hours = 0, meshes = [];
  function reset() {
    hours = 0;
    const o = options.orientation;
    shoot = createOrgan('shoot', 90 - o, 4);
    root = createOrgan('root', -90 - o, 6);
  }
  reset();
  const envFor = () => ({ light: options.light, gravity: options.light !== 'clinostat' && options.gravity !== false });
  function rebuild() {
    meshes.forEach(m => { plantGroup.remove(m); m.geometry.dispose(); }); meshes = [];
    const toV = p => V(p.x, p.y, 0);
    const sp = organPoints(shoot).map(toV), rp = organPoints(root).map(toV);
    const dark = options.light === 'none';
    const shootCol = dark ? 0xe8e0a0 : PAL.stem;
    if (sp.length > 1) { const m = new THREE.Mesh(taperedTube(new THREE.CatmullRomCurve3(sp), Math.max(8, sp.length * 3), 8, t => 0.55 * (1 - t * 0.3)), mat(shootCol)); plantGroup.add(m); meshes.push(m); }
    if (rp.length > 1) { const m = new THREE.Mesh(taperedTube(new THREE.CatmullRomCurve3(rp), Math.max(8, rp.length * 3), 8, t => 0.42 * (1 - t * 0.6)), mat(0xf3ead2)); plantGroup.add(m); meshes.push(m); }
    // cotyledons at the shoot tip, seed coat at the base
    const tip = sp[sp.length - 1], a = tipAngle(shoot) * Math.PI / 180;
    for (const s of [-1, 1]) {
      const c = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), mat(dark ? 0xf0e68c : PAL.leafLight));
      c.scale.set(2.2, 0.35, 1.3); c.position.copy(tip).add(V(Math.cos(a + s * 1.2) * 1.8, Math.sin(a + s * 1.2) * 1.8, 0)); c.rotation.z = a + s * 0.8 - Math.PI / 2;
      plantGroup.add(c); meshes.push(c);
    }
    const seed = new THREE.Mesh(new THREE.SphereGeometry(1.1, 14, 10), mat(0x8a5a32)); seed.scale.set(1.2, 0.8, 0.8); plantGroup.add(seed); meshes.push(seed);
    // auxin dots on each flank of the elongation zones
    let n = 0; const d = new THREE.Object3D();
    const place = (o, pts) => {
      let x = pts[0].x, y = pts[0].y;
      o.segs.forEach((s, i) => {
        const nx = -Math.sin(s.angle), ny = Math.cos(s.angle);
        const mid = V((pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2, 0);
        for (const [side, c] of [[1, s.auxinUpper], [-1, s.auxinLower]]) {
          const k = Math.round((c - 0.25) * 6);
          for (let j = 0; j < k && n < 400; j++) { d.position.copy(mid).add(V(nx * side * (0.75 + j * 0.12), ny * side * (0.75 + j * 0.12), (j % 2 ? 0.3 : -0.3))); d.scale.setScalar(1); d.updateMatrix(); auxinMesh.setMatrixAt(n++, d.matrix); }
        }
      });
    };
    if (options.showAuxin) { place(shoot, organPoints(shoot)); place(root, organPoints(root)); }
    for (let i = n; i < 400; i++) { d.scale.setScalar(0); d.updateMatrix(); auxinMesh.setMatrixAt(i, d.matrix); }
    auxinMesh.count = 400; auxinMesh.instanceMatrix.needsUpdate = true;
  }
  rebuild();
  function placeLamp() {
    const l = options.light;
    lamp.visible = l === 'left' || l === 'right' || l === 'above';
    const pos = { left: [-30, 8, 0], right: [30, 8, 0], above: [0, 34, 0] }[l] || [0, 34, 0];
    lamp.position.set(...pos);
    lamp.rotation.z = l === 'left' ? Math.PI / 2 : l === 'right' ? -Math.PI / 2 : 0;
    lights.dir.intensity = l === 'none' ? 0.05 : l === 'uniform' ? 1.6 : 0.5;
    lights.hemi.intensity = l === 'none' ? 0.25 : 1.0;
    chamber.rotation.z = 0;
  }
  placeLamp();
  let acc = 0;
  function update(dt) {
    if (options.playing && hours < 48) {
      const h = dt * options.hoursPerSecond;
      growOrgan(shoot, envFor(), h); growOrgan(root, envFor(), h); hours += h; acc += dt;
      if (acc > 0.12) { acc = 0; rebuild(); }
    }
    window.__seedling = { hours, shootTip: tipAngle(shoot), rootTip: tipAngle(root), shootLength: organLength(shoot), rootLength: organLength(root) };
  }
  const a = anchors({ shootTip: [0, 12, 0], rootTip: [0, -8, 0], lamp: [-30, 8, 0], auxin: [2, 6, 0], gravity: [-24, -2, 0], cotyledon: [3, 9, 0], elongation: [1.5, 4, 0], shootMeristem: [0, 10, 0] });
  const views = { overview: { pos: [0, 6, 62], target: [0, 4, 0], fov: 45 }, shoot: { pos: [6, 10, 30], target: [0, 8, 0], fov: 45 }, root: { pos: [4, -6, 30], target: [0, -6, 0], fov: 45 } };
  return {
    group, update, anchors: a, views, background: 0xeef2ea, minDistance: 5, maxDistance: 120,
    setOption(k, v) { options[k] = v; if (k === 'light') placeLamp(); if (k === 'orientation' || k === 'reset' || k === 'light') { reset(); rebuild(); } if (k === 'showAuxin') rebuild(); },
    getState: () => ({ hours, shootTip: tipAngle(shoot), rootTip: tipAngle(root), shootLength: organLength(shoot), rootLength: organLength(root) })
  };
}

/** Root apical meristem: longitudinal section of a root tip. 1 unit ≈ 10 µm. */
export function buildMeristem({ quality }) {
  const group = new THREE.Group(); const mat = materials(); const R = rng(17);
  lightRig(group, { sky: 0xffffff, ground: 0x6a6a55, key: 0xfff8e8, intensity: 1.0, keyPos: [4, 10, 14] });
  backdrop(group, '#f3f1e6', '#a8a68a');
  const cellGeo = new THREE.BoxGeometry(1, 1, 1);
  const cells = [], nuclei = [], dividing = [], vac = [];
  const FILES = 9, W = 1.0;
  const zoneOf = y => y < 0 ? 'cap' : y < 5 ? 'meristem' : y < 13 ? 'elongation' : 'differentiation';
  const colour = { cap: 0xe7d8b0, meristem: 0x9fbf6a, elongation: 0xcfe2a6, differentiation: 0xe3ecc6 };
  for (let f = 0; f < FILES; f++) {
    const x = (f - (FILES - 1) / 2) * W;
    const edge = f === 0 || f === FILES - 1;
    const centre = Math.abs(f - (FILES - 1) / 2) <= 0.5;
    let y = 0;
    while (y < 22) {
      const h = y < 5 ? 0.55 + R() * 0.15 : y < 13 ? 0.7 + (y - 5) * 0.28 : 3.0 + R() * 0.4;
      const z = zoneOf(y + h / 2);
      let c = colour[z];
      if (centre && y > 14) c = PAL.lignin;           // xylem differentiating in the centre
      cells.push({ p: [x, y + h / 2, 0], s: [W * 0.94, h * 0.94, 1.2], c });
      if (z === 'meristem') { nuclei.push({ p: [x, y + h / 2, 0.62], s: [0.28, 0.22, 0.05] }); if (R() < 0.18) dividing.push({ p: [x, y + h / 2, 0.64], s: 1 }); }
      else if (z === 'elongation') { nuclei.push({ p: [x + 0.2, y + h * 0.3, 0.62], s: [0.2, 0.2, 0.05] }); vac.push({ p: [x, y + h / 2, 0.61], s: [W * 0.6, h * 0.7, 0.02] }); }
      else if (!(centre && y > 14)) { vac.push({ p: [x, y + h / 2, 0.61], s: [W * 0.75, h * 0.8, 0.02] }); }
      if (edge && y > 14 && R() < 0.6) cells.push({ p: [x + (f === 0 ? -1.6 : 1.6), y + h * 0.5, 0], s: [2.4, 0.35, 0.5], c: colour.differentiation }); // root hair outgrowth from epidermal cell
      y += h;
    }
  }
  // root cap (dome of cells below the meristem)
  for (let ring = 0; ring < 4; ring++) for (let i = 0; i < 9 - ring; i++) {
    const a = Math.PI * (0.1 + 0.8 * (i + 0.5) / (9 - ring)); const rr = 4.6 - ring * 0.9;
    cells.push({ p: [-Math.cos(a) * rr, -Math.sin(a) * rr * 0.75, 0], s: [0.9, 0.6, 1.1], c: colour.cap });
  }
  group.add(instanced(cellGeo, mat(0xffffff, { roughness: 0.7 }), cells));
  group.add(instanced(new THREE.SphereGeometry(1, 12, 8), mat(PAL.nucleus), nuclei));
  group.add(instanced(new THREE.PlaneGeometry(1, 1), mat(0xeef7fa, { roughness: 0.3 }), vac));
  // dividing cells: condensed chromosomes lined up (mitosis)
  const chrom = []; dividing.forEach(d => { for (let k = 0; k < 4; k++) chrom.push({ p: [d.p[0] - 0.24 + k * 0.16, d.p[1], 0.66], s: [0.05, 0.22, 0.05], r: [0, 0, (k % 2 - 0.5) * 0.3] }); });
  const chromMesh = instanced(new THREE.CapsuleGeometry(0.4, 1, 2, 6), mat(0x3a1f5a), chrom); group.add(chromMesh);
  const a = anchors({ cap: [0, -3.4, 0.7], meristem: [0, 2.5, 0.8], dividing: dividing[0]?.p || [0, 2, 0.7], elongation: [0, 9, 0.8], differentiation: [0, 17, 0.8], xylemForming: [0, 19, 0.8], rootHair: [-6.3, 16, 0.3] });
  const views = { overview: { pos: [12, 8, 30], target: [0, 8, 0], fov: 45 }, meristem: { pos: [3, 3, 11], target: [0, 2.5, 0], fov: 45 } };
  function update(dt, t) { chromMesh.scale.set(1, 1 + 0.05 * Math.sin(t * 3), 1); }
  return { group, update, anchors: a, views, background: 0xefeee4, minDistance: 2, maxDistance: 70 };
}
