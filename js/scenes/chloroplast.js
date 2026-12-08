/**
 * FLAGSHIP 3 — Inside a chloroplast. Scale: 1 unit ≈ 0.5 µm (chloroplast ≈ 5–7 µm long).
 * Envelope: outer + inner membrane with intermembrane space (cut open).
 * Grana: stacks of separate, flattened thylakoid sacs (each a hollow lathe sac
 * with a lumen), joined by stroma lamellae. Stroma contains starch grains,
 * ribosomes, plastoglobuli and DNA. Detailed ultrastructure = Supporting/Beyond GCSE.
 */
import { THREE, PAL, materials, lightRig, backdrop, rng, ParticleStream, anchors, instanced, V, curve } from './common.js';

const A = 6.5, B = 2.6, C = 3.6; // chloroplast semi-axes (x length, y thickness, z width)

/** A single thylakoid: flattened sac with rounded rim (closed lathe profile → hollow lumen). */
function thylakoidGeometry(radius = 1, thickness = 0.16, cut = false, seg = 28) {
  const pts = []; const r0 = radius - thickness / 2;
  for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i / 10 * Math.PI; pts.push(new THREE.Vector2(r0 + Math.cos(a) * thickness / 2, Math.sin(a) * thickness / 2)); }
  // inner faces back towards axis (top then bottom) to close the sac
  const top = [], bot = [];
  for (let i = 0; i <= 4; i++) { top.push(new THREE.Vector2(r0 * (1 - i / 4), thickness / 2)); bot.push(new THREE.Vector2(r0 * (i / 4), -thickness / 2)); }
  const profile = [...bot.slice(0, -1), ...pts, ...top.slice(1)];
  const g = new THREE.LatheGeometry(profile, seg, 0, cut ? Math.PI : Math.PI * 2);
  g.computeVertexNormals();
  return g;
}

/** Cut ellipsoid shell (half of an ellipsoid, open on the cut face). */
function halfShell(a, b, c, seg = 48) {
  const g = new THREE.SphereGeometry(1, seg, seg / 2, 0, Math.PI);
  g.scale(a, b, c);
  return g;
}

export function buildChloroplast({ quality }) {
  const low = quality === 'low';
  const group = new THREE.Group();
  const mat = materials();
  const R = rng(5);
  lightRig(group, { sky: 0xf0ffe8, ground: 0x3d5a2c, key: 0xfffae0, intensity: 1.05, keyPos: [4, 9, 10] });
  backdrop(group, '#dff0cf', '#5c7f4a');

  // the chloroplast is cut along the z = 0 plane: we look into the back half (z < 0)
  const env = new THREE.Group(); group.add(env);
  const outer = new THREE.Mesh(halfShell(A, B, C), mat(0x9ccf6e, { side: THREE.DoubleSide, roughness: 0.4 }));
  const inner = new THREE.Mesh(halfShell(A - 0.22, B - 0.22, C - 0.22), mat(0xbfe39a, { side: THREE.DoubleSide, roughness: 0.5 }));
  outer.rotation.y = Math.PI; inner.rotation.y = Math.PI; // shells now span z ≤ 0
  env.add(outer, inner);
  // rims at the cut edge show the two membranes and the gap between them
  const rimGeo = r => { const g = new THREE.TorusGeometry(1, 0.035, 6, 96); return g; };
  const rimO = new THREE.Mesh(rimGeo(), mat(0x6fae3e)); rimO.scale.set(A, B, 1);
  const rimI = new THREE.Mesh(rimGeo(), mat(0x8fcf5e)); rimI.scale.set(A - 0.22, B - 0.22, 1);
  env.add(rimO, rimI);
  // stroma: a faint fill on the back wall (not a solid block)
  const stroma = new THREE.Mesh(halfShell(A - 0.3, B - 0.3, C - 0.3), mat(0xe7f2c5, { side: THREE.BackSide, roughness: 0.9 }));
  stroma.rotation.y = Math.PI; env.add(stroma);

  // grana: stacks of thylakoids, positioned inside the envelope
  const thyGeo = thylakoidGeometry(1, 0.2, false, low ? 14 : 28);
  const thyCutGeo = thylakoidGeometry(1, 0.2, true, low ? 10 : 28);
  const thyMat = mat(PAL.granum, { roughness: 0.45, side: THREE.DoubleSide });
  const lumenMat = mat(0xa8e27f, { roughness: 0.6, side: THREE.BackSide });
  const grana = [];
  const inside = (x, y, z, m = 0.85) => (x / A) ** 2 + (y / B) ** 2 + (z / C) ** 2 < m * m;
  for (let tries = 0; grana.length < (low ? 30 : 48) && tries < 3000; tries++) {
    const x = (R() - 0.5) * 2 * A * 0.85, y = (R() - 0.5) * 2 * B * 0.45, z = -R() * C * 0.85;
    const rad = 0.4 + R() * 0.15, n = 5 + Math.floor(R() * 9), h = n * 0.13;
    if (!inside(x, y + h / 2, z, 0.8) || !inside(x, y - h / 2, z, 0.8) || !inside(x + rad, y, z, 0.85) || !inside(x - rad, y, z, 0.85)) continue;
    if (grana.some(g => Math.hypot(g.x - x, g.z - z) < g.rad + rad + 0.22)) continue;
    grana.push({ x, y, z, rad, n, h, tilt: (R() - 0.5) * 0.25 });
  }
  // grana cut by the section plane show their internal lumen (half-sacs)
  const near = grana.filter(g => g.z > -g.rad * 0.9);
  const whole = [], cutList = [];
  for (const g of grana) {
    const list = near.includes(g) ? cutList : whole;
    for (let i = 0; i < g.n; i++) list.push({ p: [g.x, g.y - g.h / 2 + i * 0.13, near.includes(g) ? 0 : g.z], r: [g.tilt, 0, 0], s: [g.rad, 0.55, g.rad] });
  }
  for (const g of near) g.z = 0;
  env.add(instanced(thyGeo, thyMat, whole));
  const cutT = cutList.map(c => ({ ...c, r: [0, Math.PI / 2, 0] }));
  env.add(instanced(thyCutGeo, mat(PAL.granum, { roughness: 0.45, side: THREE.FrontSide }), cutT));
  env.add(instanced(thyCutGeo, lumenMat, cutT)); // inner faces = thylakoid membrane around the lumen

  // stroma lamellae: thin membrane sheets connecting neighbouring grana at different heights
  const lamGeo = new THREE.BoxGeometry(1, 0.06, 0.35);
  const lam = [];
  for (let i = 0; i < grana.length; i++) {
    const a = grana[i];
    const others = grana.map((b, j) => ({ b, j, d: Math.hypot(a.x - b.x, a.z - b.z) })).filter(o => o.j > i).sort((p, q) => p.d - q.d).slice(0, 2);
    for (const { b, d } of others) {
      if (d > 3) continue;
      const y = Math.max(a.y - a.h / 2, b.y - b.h / 2) + 0.2 + R() * Math.min(a.h, b.h) * 0.6;
      const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, ang = Math.atan2(b.z - a.z, b.x - a.x);
      lam.push({ p: [mx, y, mz], r: [0, -ang, (R() - 0.5) * 0.15], s: [d, 1, 1] });
    }
  }
  env.add(instanced(lamGeo, mat(0x3f9a45, { roughness: 0.5 }), lam));

  // starch grains, plastoglobuli, ribosomes, DNA
  const starch = [];
  for (let i = 0; starch.length < 4 && i < 2000; i++) {
    const p = [(R() - 0.5) * A * 1.4, (R() - 0.5) * B, -R() * C * 0.6];
    if (!inside(...p, 0.75) || grana.some(g => Math.hypot(g.x - p[0], g.z - p[2]) < g.rad + 0.5 && Math.abs(g.y - p[1]) < g.h)) continue;
    starch.push({ p, r: [R(), R(), R()], s: [0.6, 0.32, 0.42] });
  }
  const starchGeo = new THREE.SphereGeometry(1, 20, 14);
  env.add(instanced(starchGeo, mat(PAL.starch, { roughness: 0.8 }), starch));
  const globs = [], ribos = [];
  for (let i = 0; i < 40; i++) { const p = [(R() - 0.5) * A * 1.6, (R() - 0.5) * B * 1.4, -R() * C * 0.8]; if (inside(...p, 0.85)) globs.push({ p, s: 0.08 + R() * 0.06 }); }
  for (let i = 0; i < (low ? 120 : 300); i++) { const p = [(R() - 0.5) * A * 1.8, (R() - 0.5) * B * 1.6, -R() * C * 0.9]; if (inside(...p, 0.88)) ribos.push({ p, s: 0.035 }); }
  env.add(instanced(new THREE.SphereGeometry(1, 10, 8), mat(0xf0d24a, { roughness: 0.4 }), globs));
  env.add(instanced(new THREE.IcosahedronGeometry(1, 0), mat(0x6b4a8a), ribos));
  const dna = curve(Array.from({ length: 14 }, (_, i) => [-4 + i * 0.25 + Math.sin(i * 1.7) * 0.3, -1.1 + Math.cos(i * 1.3) * 0.3, -1.2 + Math.sin(i) * 0.4]));
  env.add(new THREE.Mesh(new THREE.TubeGeometry(dna, 80, 0.03, 6), mat(0x7a52b5)));

  // light (photons) arriving at thylakoid membranes; CO2 diffusing into the stroma
  const photonPaths = grana.slice(0, 8).map(g => curve([[g.x - 1.5, 8, 4], [g.x - 0.4, g.y + 2, g.z + 1], [g.x, g.y + g.h / 2, g.z + 0.2]]));
  const photons = new ParticleStream({ paths: photonPaths, count: 24, color: 0xfff27a, size: 0.07, speed: 0.5, emissive: 1.2 });
  const co2Paths = Array.from({ length: 8 }, (_, i) => curve([[-A + 0.5 + i * 1.6, B + 2.5, -0.5], [-A + 0.8 + i * 1.6, B - 0.5, -0.8], [-A + 1.2 + i * 1.5, 0.2 * Math.sin(i), -1.5]]));
  const co2 = new ParticleStream({ paths: co2Paths, count: 30, color: PAL.co2, size: 0.09, speed: 0.15, seed: 4 });
  const o2Paths = grana.slice(0, 6).map(g => curve([[g.x, g.y, g.z - 0.1], [g.x + 0.5, g.y + 1, g.z - 0.3], [g.x + 1.4, B + 2.5, -0.5]]));
  const o2 = new ParticleStream({ paths: o2Paths, count: 20, color: PAL.o2, size: 0.09, speed: 0.13, seed: 8 });
  group.add(photons.mesh, co2.mesh, o2.mesh);

  const g0 = near[0] || grana[0];
  const a = anchors({
    outerMembrane: [0, B + 0.05, 0], innerMembrane: [-A * 0.55, -(B - 0.22) * 0.83, 0], stroma: [A * 0.45, -0.9, -1.2],
    granum: [g0.x, g0.y + g0.h / 2 + 0.2, g0.z], thylakoid: [g0.x + g0.rad, g0.y, 0], lumen: [g0.x, g0.y, 0.01],
    lamella: lam[0] ? lam[0].p : [0, 0, -1], starch: starch[0] ? starch[0].p : [2, -1, -1], ribosomes: ribos[0]?.p || [1, 0, -1],
    dna: [-3, -1.1, -1.2], photon: [g0.x - 0.6, g0.y + 2, g0.z + 1]
  });
  const views = {
    overview: { pos: [0, 2.5, 13], target: [0, 0, -1], fov: 45 },
    granum: { pos: [g0.x + 1.6, g0.y + 1.2, 3.2], target: [g0.x, g0.y, -0.3], fov: 45 },
    stroma: { pos: [A * 0.3, 0.6, 2.5], target: [A * 0.4, -0.3, -2.5], fov: 60 },
    envelope: { pos: [-A * 0.85, B * 0.9, 2.8], target: [-A * 0.75, B * 0.5, -0.5], fov: 45 }
  };
  let options = { rate: 1, light: 1 };
  function update(dt) {
    photons.speed = 0.5 * options.light; photons.mesh.visible = options.light > 0.02;
    co2.speed = 0.15 * options.rate; o2.speed = 0.13 * options.rate;
    photons.update(dt); co2.update(dt); o2.update(dt);
  }
  return { group, update, anchors: a, views, background: 0xd8eccb, minDistance: 0.3, maxDistance: 40, setOption(k, v) { options[k] = v; }, grana };
}
