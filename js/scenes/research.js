/**
 * Checkpoint 9: Botanical research centre — commercial greenhouse bay,
 * tissue culture bench and plant health diagnostic station. 1 unit ≈ 10 cm.
 */
import { THREE, PAL, materials, lightRig, backdrop, rng, blobGeometry, ParticleStream, anchors, instanced, V, curve } from './common.js';
import { buildTomatoPlant, leafTexture } from './plant.js';

export const DIAGNOSTIC_SPECIMENS = [
  { id: 'healthy', label: 'Healthy tomato', condition: 'healthy' },
  { id: 'nitrate', label: 'Specimen B', condition: 'nitrate', stunted: true },
  { id: 'magnesium', label: 'Specimen C', condition: 'magnesium' },
  { id: 'tmv', label: 'Specimen D', condition: 'tmv' },
  { id: 'blackspot', label: 'Specimen E (rose)', condition: 'blackspot', rose: true },
  { id: 'aphid', label: 'Specimen F', condition: 'aphid' }
];

export function buildResearch({ quality }) {
  const low = quality === 'low';
  const group = new THREE.Group(); const mat = materials(); const R = rng(9);
  const lights = lightRig(group, { sky: 0xeef7ff, ground: 0x6a6450, key: 0xfff4dc, intensity: 0.9, keyPos: [6, 20, 10] });
  backdrop(group, '#c5e3f4', '#e7eee2', 160);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), mat(0xbab6a8, { roughness: 0.95 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -0.01; group.add(floor);
  // greenhouse structure with roof vents
  const beam = mat(0xdfe6ea, { metalness: 0.4, roughness: 0.35 });
  const posts = []; for (let x = -24; x <= 24; x += 6) for (const z of [-22, 16]) posts.push({ p: [x, 7, z], s: [0.2, 14, 0.2] });
  group.add(instanced(new THREE.BoxGeometry(1, 1, 1), beam, posts));
  const ridge = []; for (let x = -24; x <= 24; x += 6) ridge.push({ p: [x, 14, -6], s: [0.15, 0.15, 32] }); group.add(instanced(new THREE.BoxGeometry(1, 1, 1), beam, ridge));
  const vents = [];
  for (let x = -21; x <= 21; x += 6) { const v = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.08, 3), new THREE.MeshStandardMaterial({ color: 0xdff3ff, transparent: true, opacity: 0.35, roughness: 0.05 })); v.position.set(x, 14, -6); group.add(v); vents.push(v); }
  // crop rows (tall-trained tomatoes as in commercial production)
  const rows = [-18, -12, -6]; const foliage = [], fruit = [], slabs = [];
  for (const z of rows) {
    slabs.push({ p: [0, 0.4, z], s: [44, 0.5, 0.9] });
    for (let x = -21; x <= 21; x += 1.6) {
      for (let k = 0; k < 4; k++) foliage.push({ p: [x + (R() - 0.5) * 0.4, 2 + k * 2.2, z], s: [0.85, 1.4, 0.7], r: [0, R() * 3, 0], c: new THREE.Color(0x86c46a).lerp(new THREE.Color(0x4f9a3c), R()).getHex() });
      for (let k = 0; k < 2; k++) fruit.push({ p: [x + (R() - 0.5) * 0.8, 1.2 + R() * 1.6, z + 0.6], s: 0.17, c: R() > 0.4 ? 0xd8382a : 0x9cc24a });
    }
  }
  const foliageMesh = instanced(blobGeometry(low ? 1 : 2, 0.35, 3), mat(0xffffff, { roughness: 0.9, map: leafTexture('healthy', 5) }), foliage); group.add(foliageMesh);
  group.add(instanced(new THREE.SphereGeometry(1, 10, 8), mat(0xffffff, { roughness: 0.35 }), fruit));
  group.add(instanced(new THREE.BoxGeometry(1, 1, 1), mat(0xf2f2ec), slabs));
  // supplementary lighting, heating pipes, CO2 distribution tubes, irrigation drip lines
  const lampL = []; for (const z of rows) for (let x = -20; x <= 20; x += 5) lampL.push({ p: [x, 11.5, z + 1.6], s: [1.4, 0.3, 0.5] });
  const lampMesh = instanced(new THREE.BoxGeometry(1, 1, 1), mat(0xffd27a, { emissive: 0xffb84a, emissiveIntensity: 1 }), lampL); group.add(lampMesh);
  const pipes = []; for (const z of rows) for (const dz of [-1.2, 1.2]) pipes.push({ p: [0, 0.25, z + dz], r: [0, 0, Math.PI / 2], s: [0.12, 44, 0.12] });
  const pipeMesh = instanced(new THREE.CylinderGeometry(1, 1, 1, 10), mat(0xc9c9c9, { metalness: 0.6, roughness: 0.3, emissive: 0xff4a1a, emissiveIntensity: 0 }), pipes); group.add(pipeMesh);
  const co2Tubes = []; for (const z of rows) co2Tubes.push({ p: [0, 0.9, z + 0.7], r: [0, 0, Math.PI / 2], s: [0.07, 44, 0.07] });
  group.add(instanced(new THREE.CylinderGeometry(1, 1, 1, 8), mat(0xe6e6f0), co2Tubes));
  const co2Paths = []; for (const z of rows) for (let x = -20; x <= 20; x += 4) co2Paths.push(curve([[x, 0.95, z + 0.7], [x + 0.3, 2.5, z + 0.4], [x - 0.2, 5, z]]));
  const co2 = new ParticleStream({ paths: co2Paths, count: low ? 60 : 150, color: PAL.co2, size: 0.09, speed: 0.15 });
  group.add(co2.mesh);
  const dripPaths = []; for (const z of rows) for (let x = -20; x <= 20; x += 3) dripPaths.push(curve([[x, 1.3, z - 0.3], [x, 0.7, z - 0.3]]));
  const drips = new ParticleStream({ paths: dripPaths, count: 40, color: PAL.water, size: 0.07, speed: 0.6 });
  group.add(drips.mesh);

  // lab bench: tissue culture jars and diagnostic specimens
  const bench = new THREE.Mesh(new THREE.BoxGeometry(22, 0.3, 4), mat(0xe9e6df, { roughness: 0.6 })); bench.position.set(-6, 3, 4); group.add(bench);
  const legs = []; for (const x of [-16.5, 4.5]) for (const z of [2.3, 5.7]) legs.push({ p: [x, 1.5, z], s: [0.2, 3, 0.2] }); group.add(instanced(new THREE.BoxGeometry(1, 1, 1), beam, legs));
  const jars = [], plantlets = [], agar = [];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) {
    const x = -16 + i * 1.1, z = 3.3 + j * 1.2;
    jars.push({ p: [x, 3.75, z], s: [0.45, 1.2, 0.45] });
    agar.push({ p: [x, 3.35, z], s: [0.43, 0.35, 0.43] });
    const stage = i % 3;                                               // explant → callus/shoots → rooted plantlet
    for (let k = 0; k < 1 + stage * 2; k++) plantlets.push({ p: [x + (R() - 0.5) * 0.3, 3.6 + stage * 0.15, z + (R() - 0.5) * 0.3], s: [0.06, 0.25 + stage * 0.18, 0.06], r: [(R() - 0.5) * 0.4, 0, (R() - 0.5) * 0.4] });
  }
  group.add(instanced(new THREE.CylinderGeometry(1, 1, 1, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0xe8f6ff, transparent: true, opacity: 0.3, depthWrite: false, roughness: 0.05, side: THREE.DoubleSide }), jars));
  group.add(instanced(new THREE.CylinderGeometry(1, 1, 1, 16), mat(0xe9d98a, { roughness: 0.4 }), agar));
  group.add(instanced(new THREE.CapsuleGeometry(1, 1, 2, 6), mat(PAL.leafLight), plantlets));
  // diagnostic specimens in pots
  const specimenAnchors = {};
  DIAGNOSTIC_SPECIMENS.forEach((spc, i) => {
    const x = -6 + i * 2.2, z = 4;
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.38, 0.8, 16), mat(0xb5653a, { roughness: 0.8 })); pot.position.set(x, 3.55, z); group.add(pot);
    const p = buildTomatoPlant(mat, { condition: spc.condition, height: 2.6, low: true, seed: 20 + i, roots: false, stunted: !!spc.stunted, rose: !!spc.rose });
    p.group.scale.setScalar(0.72); p.group.position.set(x, 3.95, z); group.add(p.group);
    if (spc.id === 'aphid') { const aph = []; for (let k = 0; k < 30; k++) { const t = 0.7 + R() * 0.3; const q = p.stemCurve.getPointAt(t); aph.push({ p: [x + q.x * 0.72 + (R() - 0.5) * 0.06, 3.95 + q.y * 0.72, z + q.z * 0.72 + 0.07], s: [0.03, 0.022, 0.025] }); } group.add(instanced(new THREE.SphereGeometry(1, 8, 6), mat(0x8fbf3a), aph)); }
    specimenAnchors['specimen_' + spc.id] = V(x, 6.0, z);
  });
  const a = anchors({
    lighting: [0, 11.5, -10.4], heating: [-10, 0.6, -4.8], co2: [6, 1.2, -5.3], vents: [-3, 14.2, -6], irrigation: [10, 1.3, -6.3], crop: [-14, 6, -6],
    tissueCulture: [-13, 4.8, 4], bench: [-6, 3.3, 6], ...specimenAnchors
  });
  const views = {
    overview: { pos: [16, 12, 26], target: [0, 4, -6], fov: 50 },
    greenhouse: { pos: [10, 6, 3], target: [0, 5, -12], fov: 55 },
    bench: { pos: [-4, 7.5, 13], target: [-6, 4, 4], fov: 45 },
    tissueCulture: { pos: [-13.5, 6, 9], target: [-13.5, 3.8, 3.8], fov: 40 },
    diagnostics: { pos: [-0.5, 6.4, 9.2], target: [-0.5, 4.7, 4], fov: 52 }
  };
  let options = { lighting: 0.5, heating: 0.5, co2: 0.5, ventilation: 0.3, irrigation: 0.6, growth: 1 };
  function update(dt) {
    lampMesh.material.emissiveIntensity = 0.1 + options.lighting * 1.6;
    pipeMesh.material.emissiveIntensity = options.heating * 0.5;
    vents.forEach(v => { v.rotation.x = -options.ventilation * 0.9; v.position.y = 14 + options.ventilation * 0.6; });
    co2.mesh.visible = options.co2 > 0.02; co2.speed = 0.08 + options.co2 * 0.2; co2.update(dt);
    drips.speed = 0.2 + options.irrigation; drips.mesh.visible = options.irrigation > 0.02; drips.update(dt);
    foliageMesh.scale.y = 0.85 + 0.15 * options.growth;
  }
  return { group, update, anchors: a, views, background: 0xd6e8ef, fog: new THREE.Fog(0xe3eef0, 40, 120), minDistance: 2, maxDistance: 80, setOption(k, v) { options[k] = v; } };
}
