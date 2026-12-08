// Rendering-artefact probes (V1.1).
// 1. Shimmer: every view of every environment is rendered twice into an off-screen target,
//    the second time with the camera nudged by a sub-pixel amount. Ordinary surfaces barely
//    change; z-fighting and clip-plane noise flip in blotches. Reports the % of pixels whose
//    colour changes strongly.
// 2. Flashing: mean luminance of every displayed frame is sampled while the app loads and
//    navigates across environments; a "flash" is a jump of > 40 (0–255) that reverses within
//    3 frames.
// Usage: node tests/artefacts.mjs [baseUrl] [out.json]
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import { writeFileSync } from 'node:fs';
const require = createRequire(execSync('npm root -g').toString().trim() + '/');
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:8123/index.html';
const out = process.argv[3] || 'tests/artefacts-report.json';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const report = { base, shimmer: [], flashing: [] };

// ---- 1. shimmer per environment/view
const p = await b.newPage({ viewport: { width: 1000, height: 700 } });
await p.goto(base + '?skipIntro&mode=free&pathway=advanced&stop=c1-arrival');
await p.waitForFunction(() => window.__ready, null, { timeout: 90000 });
const envStops = await p.evaluate(() => import('./js/data/stops.js').then(m => { const seen = new Map(); for (const s of m.STOPS) if (!seen.has(s.env)) seen.set(s.env, s.id); return [...seen.entries()]; }));
for (const [envId, stopId] of envStops) {
  await p.evaluate(id => window.__app.goto(id, { fly: false }), stopId);
  await p.waitForFunction(id => window.__engine.envId === id, envId, { timeout: 60000 });
  await p.waitForTimeout(1200);
  const res = await p.evaluate(async () => {
    const E = window.__engine, THREE = await import('./js/vendor/three/three.module.js');
    const W = 480, H = 336, rt = new THREE.WebGLRenderTarget(W, H, { depthBuffer: true });
    const a = new Uint8Array(W * H * 4), c = new Uint8Array(W * H * 4);
    const cam = E.camera.clone(); cam.aspect = W / H;
    const out = {};
    for (const [name, v] of Object.entries(E.env.views)) {
      cam.position.set(...v.pos); cam.fov = v.fov || 50; cam.near = E.camera.near; cam.far = E.camera.far; cam.updateProjectionMatrix(); cam.lookAt(...v.target);
      const dist = cam.position.distanceTo(new THREE.Vector3(...v.target));
      let flips = 0, trials = 4;
      E.renderer.setRenderTarget(rt); E.renderer.render(E.scene, cam); E.renderer.readRenderTargetPixels(rt, 0, 0, W, H, a);
      for (let k = 0; k < trials; k++) {
        const d = dist * 2e-5;
        cam.position.x += d * (k % 2 ? 1 : -1); cam.position.y += d * (k > 1 ? 1 : -1); cam.lookAt(...v.target);
        E.renderer.render(E.scene, cam); E.renderer.readRenderTargetPixels(rt, 0, 0, W, H, c);
        for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - c[i]) + Math.abs(a[i + 1] - c[i + 1]) + Math.abs(a[i + 2] - c[i + 2]) > 90) flips++;
      }
      E.renderer.setRenderTarget(null);
      out[name] = +(100 * flips / trials / (W * H)).toFixed(3);
    }
    rt.dispose(); return { near: E.camera.near, far: E.camera.far, views: out };
  });
  report.shimmer.push({ env: envId, ...res });
  console.log('shimmer', envId, JSON.stringify(res));
}
await p.close();

// ---- 2. flashing during load and navigation
const f = await b.newPage({ viewport: { width: 1000, height: 700 } });
await f.addInitScript(() => {
  window.__lum = []; window.__vis = [];
  const hook = () => {
    const E = window.__engine; if (!E) return requestAnimationFrame(hook);
    const cv = document.createElement('canvas'); cv.width = 24; cv.height = 16; const g = cv.getContext('2d', { willReadFrequently: true });
    const r = E.renderer.render.bind(E.renderer);
    E.renderer.render = (s, c) => { r(s, c); if (E.renderer.getRenderTarget()) return; let vis = 0; s.traverseVisible(o => { if (o.isMesh) vis++; }); window.__vis.push({ n: vis, env: E.envId }); g.drawImage(E.renderer.domElement, 0, 0, 24, 16); const d = g.getImageData(0, 0, 24, 16).data; let L = 0; for (let i = 0; i < d.length; i += 4) L += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; window.__lum.push({ t: performance.now(), L: L / (d.length / 4), env: E.envId }); };
  };
  hook();
});
await f.goto(base + '?mode=free&pathway=advanced&stop=c1-arrival&skipIntro');
await f.waitForFunction(() => window.__ready, null, { timeout: 90000 });
// gas exchange on, day–night cycle running fast so net photosynthesis crosses zero
await f.evaluate(() => { const a = window.__app; a.setEnvOption('gas', true); a.sim.set('dayCycle', true); a.sim.set('hour', 5.2); a.sim.speed = 120; });
await f.waitForTimeout(8000);
for (const s of ['c2-hair', 'c3-xylem', 'c4-overview', 'c5-stoma', 'c6-chloroplast', 'c8-photo', 'c1-organs']) {
  await f.evaluate(id => window.__app.goto(id), s); await f.waitForTimeout(3500);
}
const lum = await f.evaluate(() => window.__lum);
let flashes = 0; const where = {};
for (let i = 1; i < lum.length - 3; i++) {
  const d1 = lum[i].L - lum[i - 1].L; if (Math.abs(d1) < 40) continue;
  for (let k = 1; k <= 3; k++) { const d2 = lum[i + k].L - lum[i + k - 1].L; if (Math.abs(d2) > 40 && Math.sign(d2) !== Math.sign(d1)) { flashes++; where[lum[i].env] = (where[lum[i].env] || 0) + 1; break; } }
}
// visibility flicker: the number of drawn meshes changes and changes back within 30 frames
const vis = await f.evaluate(() => window.__vis);
let flicker = 0; const fwhere = {};
for (let i = 1; i < vis.length; i++) {
  if (vis[i].n === vis[i - 1].n || vis[i].env !== vis[i - 1].env) continue;
  for (let k = i + 1; k < Math.min(vis.length, i + 30); k++) if (vis[k].n === vis[i - 1].n && vis[k].env === vis[i].env) { flicker++; fwhere[vis[i].env] = (fwhere[vis[i].env] || 0) + 1; break; }
}
report.flashing = { frames: lum.length, flashes, byEnv: where, visibilityFlicker: flicker, flickerByEnv: fwhere };
console.log('flashing', JSON.stringify(report.flashing));
await b.close();
writeFileSync(out, JSON.stringify(report, null, 1) + '\n');
