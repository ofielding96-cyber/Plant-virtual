// Browser end-to-end checks (Playwright + SwiftShader software WebGL).
// usage: node tests/e2e.mjs [baseUrl]   → prints a JSON report and exits non-zero on failure.
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const require = createRequire(execSync('npm root -g').toString().trim() + '/');
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:8123/index.html';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const report = { stops: [], labs: [], missions: [], practicals: [], keyboard: [], misc: [], errors: [] };
async function page(q, vw = { width: 1280, height: 800 }) {
  const p = await b.newPage({ viewport: vw });
  p.errs = []; p.on('console', m => { if (m.type() === 'error') p.errs.push(m.text()); }); p.on('pageerror', e => p.errs.push('PAGEERROR ' + e));
  await p.goto(base + q); await p.waitForFunction(() => window.__ready, null, { timeout: 90000 });
  return p;
}
const fail = (area, msg) => report.errors.push(`${area}: ${msg}`);
// 1 — every stop on the advanced pathway, free mode
{
  const p = await page('?pathway=advanced&length=full&mode=free&stop=c1-arrival');
  const ids = await p.evaluate(() => import('./js/data/stops.js').then(m => m.STOPS.map(s => s.id)));
  for (const id of ids) {
    await p.evaluate(id => window.__app.goto(id), id);
    await p.waitForTimeout(400);
    const r = await p.evaluate(id => {
      const app = window.__app; const s = app.env; const stop = window.__app; 
      return import('./js/data/stops.js').then(m => {
        const st = m.STOPS.find(x => x.id === id);
        const missing = (st.hotspots || []).filter(h => !s?.anchors?.[h.anchor]).map(h => h.anchor);
        const viewOk = !!s?.views?.[st.view];
        return { id, env: app.envId, title: document.getElementById('stop-title')?.textContent, missing, viewOk, markers: document.querySelectorAll('#markers .marker').length, hs: document.querySelectorAll('#hs-list button').length, nullText: document.getElementById('panel').innerText.includes('null') || document.getElementById('panel').innerText.includes('undefined') };
      });
    }, id);
    report.stops.push(r);
    if (r.missing.length) fail('stop ' + id, 'missing anchors ' + r.missing.join(','));
    if (!r.viewOk) fail('stop ' + id, 'missing view');
    if (r.nullText) fail('stop ' + id, 'null/undefined text in panel');
    // open each hotspot through the accessible list
    const n = r.hs;
    for (let i = 0; i < n; i++) { await p.click(`#hs-list li:nth-child(${i + 1}) button`); }
    const insp = await p.evaluate(() => !!document.querySelector('#inspector .inspector'));
    if (n && !insp) fail('stop ' + id, 'inspector did not open');
  }
  const stats = await p.evaluate(() => window.__engine?.stats());
  report.misc.push({ lastStats: stats });
  if (p.errs.length) fail('stops', p.errs.slice(0, 5).join(' | '));
  // 2 — every lab opens without errors and closes with Escape
  const labs = await p.evaluate(() => import('./js/labs/index.js').then(m => Object.keys(m.LABS)));
  const extra = ['challenge:cp1', 'challenge:cp9', 'er:er-roothair', 'er:er-limiting', 'er:er-auxin', 'q:q-food-soil'];
  for (const id of [...labs, ...extra]) {
    const before = p.errs.length;
    await p.evaluate(id => window.__app.openLab(id), id);
    await p.waitForTimeout(250);
    const ok = await p.evaluate(() => { const d = document.querySelector('.dlg'); return d ? { title: d.querySelector('h2').textContent, len: d.querySelector('.dlg-body').innerText.length, nul: /\bnull\b|undefined|NaN/.test(d.querySelector('.dlg-body').innerText) } : null; });
    await p.keyboard.press('Escape'); await p.waitForTimeout(100);
    const closed = await p.evaluate(() => !document.querySelector('.dlg'));
    report.labs.push({ id, ...ok, closed, newErrors: p.errs.slice(before) });
    if (!ok || ok.len < 40) fail('lab ' + id, 'did not render');
    if (ok?.nul) fail('lab ' + id, 'null/undefined/NaN text');
    if (!closed) fail('lab ' + id, 'Escape did not close');
    if (p.errs.length > before) fail('lab ' + id, p.errs.slice(before).join(' | '));
  }
  await p.close();
}
// 3 — every investigation can be run end-to-end through its stages
for (const id of ['rp6', 'rp8', 'potometer', 'stomata', 'limiting', 'greenhouseInv']) {
  const p = await page(`?pathway=higher&practical=${id}`);
  const res = await p.evaluate(async () => {
    const d = document.querySelector('.dlg'); if (!d) return { err: 'no dialog' };
    const next = () => [...d.querySelectorAll('.inv-foot button')].find(b => b.textContent.includes('Next'));
    for (let k = 0; k < 4; k++) next().click();
    // experiment: press the primary button many times, varying first range/select inputs
    const body = d.querySelector('.inv-body');
    const run = () => [...body.querySelectorAll('button.primary')][0];
    const sel = body.querySelectorAll('select'); const rng = body.querySelector('input[type=range]');
    const vals = rng ? [rng.min, (+rng.min + +rng.max) / 2, rng.max].map(Number) : [null];
    const selOpts = sel.length ? [...sel[sel.length - 1].options].map(o => o.value) : [null];
    for (const v of vals) for (const s of selOpts.slice(0, 3)) for (let r = 0; r < 3; r++) {
      if (rng && v != null) { rng.value = v; rng.dispatchEvent(new Event('input')); }
      if (sel.length && s != null) { const S = sel[sel.length - 1]; if (S.value !== s) { S.value = s; S.dispatchEvent(new Event('change')); } }
      run().click(); await new Promise(r => setTimeout(r, 300)); for (let w = 0; w < 100 && run().disabled; w++) await new Promise(r => setTimeout(r, 100));
    }
    const readings = body.querySelectorAll('tbody tr').length;
    const stages = [];
    for (let k = 0; k < 6; k++) { next()?.click(); await new Promise(r => setTimeout(r, 150)); stages.push(d.querySelector('.inv-body h3').textContent + ':' + d.querySelector('.inv-body').innerText.length); }
    const save = [...d.querySelectorAll('button')].find(b => b.textContent.includes('Save investigation'));
    save?.click();
    return { readings, stages, saved: !!save, journal: window.__app.state.journal.length, nan: /NaN|undefined/.test(d.innerText) };
  });
  report.practicals.push({ id, ...res, errors: p.errs });
  if (res.err || !res.saved) fail('practical ' + id, JSON.stringify(res));
  if (res.nan) fail('practical ' + id, 'NaN/undefined in output');
  if (p.errs.length) fail('practical ' + id, p.errs.join(' | '));
  await p.close();
}
// 4 — mission links work with no saved progress and land on the mission's first stop
for (const m of ['organisation', 'roots', 'transport', 'leaf', 'transpiration', 'photosynthesis', 'limitingfactors', 'glucose', 'hormones', 'greenhouse']) {
  const p = await page(`?mission=${m}`);
  await p.waitForTimeout(600);
  const r = await p.evaluate(() => ({ title: document.getElementById('stop-title')?.textContent, crumb: document.querySelector('.crumb')?.textContent, env: window.__app.envId }));
  report.missions.push({ mission: m, ...r, errors: p.errs });
  if (!r.title) fail('mission ' + m, 'no stop');
  if (p.errs.length) fail('mission ' + m, p.errs.join(' | '));
  await p.close();
}
// 5 — keyboard navigation and settings
{
  const p = await page('');
  await p.keyboard.press('Tab'); // skip link
  for (let i = 0; i < 30; i++) { await p.keyboard.press('Tab'); const t = await p.evaluate(() => document.activeElement?.id || document.activeElement?.textContent?.slice(0, 20)); if (t === 'btn-start' || t?.startsWith('Begin')) break; }
  const onStart = await p.evaluate(() => document.activeElement?.id);
  await p.keyboard.press('Enter'); // begins with intro cinematic
  await p.waitForTimeout(800); await p.keyboard.press('Escape');
  await p.waitForFunction(() => document.getElementById('stop-title'), null, { timeout: 60000 });
  const t1 = await p.evaluate(() => document.getElementById('stop-title').textContent);
  await p.evaluate(() => document.body.focus()); await p.keyboard.press('n'); await p.waitForTimeout(1500);
  const t2 = await p.evaluate(() => document.getElementById('stop-title').textContent);
  await p.keyboard.press('m'); await p.waitForTimeout(300);
  const mapOpen = await p.evaluate(() => document.querySelector('.dlg h2')?.textContent);
  await p.keyboard.press('Tab'); await p.keyboard.press('Tab');
  const trapped = await p.evaluate(() => !!document.activeElement.closest('.dlg'));
  await p.keyboard.press('Escape');
  await p.keyboard.press('h'); const hsFocus = await p.evaluate(() => document.activeElement?.closest('#hs-list') != null);
  await p.keyboard.press('Enter'); const insp = await p.evaluate(() => !!document.querySelector('#inspector .inspector'));
  await p.keyboard.press('Escape'); await p.evaluate(() => document.body.focus());
  await p.keyboard.press('v'); for (const k of ['ArrowLeft', 'ArrowUp', '+', '-']) await p.keyboard.press(k);
  await p.keyboard.press('k'); const paused = await p.evaluate(() => window.__engine.paused);
  // settings persistence
  await p.click('#btn-settings'); await p.waitForTimeout(200);
  await p.getByLabel('High contrast').check(); await p.getByLabel('Large text').check(); await p.getByLabel('Dyslexia-friendly font').check(); await p.getByLabel('Reduce motion').check();
  const cls = await p.evaluate(() => document.body.className);
  const stored = await p.evaluate(() => localStorage.getItem('botanicalExpedition.settings'));
  const keys = await p.evaluate(() => Object.keys(localStorage));
  report.keyboard.push({ onStart, t1, t2, mapOpen, trapped, hsFocus, insp, paused, cls, storedSettings: !!stored, keys });
  if (onStart !== 'btn-start') fail('keyboard', 'could not tab to start');
  if (t1 === t2) fail('keyboard', 'N did not advance');
  if (!mapOpen || !trapped) fail('keyboard', 'map/focus trap');
  if (!hsFocus || !insp) fail('keyboard', 'hotspot list');
  if (!paused) fail('keyboard', 'pause');
  if (!['high-contrast', 'large-text', 'dyslexia', 'reduce-motion'].every(c => cls.includes(c))) fail('settings', cls);
  if (keys.some(k => !k.startsWith('botanicalExpedition.'))) fail('storage', 'non-namespaced key ' + keys);
  if (p.errs.length) fail('keyboard', p.errs.join(' | '));
  await p.close();
}
// 6 — no-WebGL fallback, low quality, mobile viewport
{
  const p = await page('?nogl=1&stop=c4-overview'); const r = await p.evaluate(() => ({ nogl: !document.getElementById('nogl').hidden, text: document.getElementById('stop-title').textContent }));
  report.misc.push({ fallback: r, errors: p.errs }); if (!r.nogl) fail('fallback', 'no message'); if (p.errs.length) fail('fallback', p.errs.join('|')); await p.close();
  const q = await page('?quality=low&stop=c4-overview'); await q.waitForTimeout(1500); const s = await q.evaluate(() => window.__engine.stats()); report.misc.push({ lowQuality: s }); if (q.errs.length) fail('low', q.errs.join('|')); await q.close();
  const m = await page('?stop=c6-cell', { width: 390, height: 844 }); await m.waitForTimeout(1000); const mo = await m.evaluate(() => ({ overflowX: document.documentElement.scrollWidth > innerWidth + 2 })); report.misc.push({ mobile: mo }); if (mo.overflowX) fail('mobile', 'horizontal overflow'); if (m.errs.length) fail('mobile', m.errs.join('|')); await m.close();
}
// 7 — V1.1 regression checks: scene switching, xylem water, stomata, tropisms, quality and reduced motion
report.v11 = [];
const v11 = (name, ok, detail) => { report.v11.push({ name, ok: !!ok, detail }); if (!ok) fail('v1.1 ' + name, JSON.stringify(detail)); };
const envState = p => p.evaluate(() => window.__app.env?.getState?.() ?? null);
{
  // navigation in and out of scenes: the new scene must be complete when shown (no stale anchors or markers)
  const p = await page('?skipIntro&mode=free&pathway=advanced&stop=c4-vein');
  const hops = [];
  for (const id of ['c3-xylem', 'c5-stoma', 'c8-photo', 'c4-vein', 'c5-stoma']) {
    await p.evaluate(id => window.__app.goto(id, { fly: false }), id); await p.waitForTimeout(600);
    hops.push(await p.evaluate(() => ({ env: window.__app.envId, markers: document.querySelectorAll('#markers .marker').length, anchors: Object.keys(window.__app.env?.anchors || {}).length, title: document.getElementById('stop-title').textContent })));
  }
  v11('navigation between scenes', hops.every(h => h.env && h.anchors > 0) && !p.errs.length, { hops, errs: p.errs });
  // leaf vascular section renders and the camera depth range is set per scene
  await p.evaluate(() => window.__app.goto('c4-vein', { fly: false })); await p.waitForTimeout(800);
  const cam = await p.evaluate(() => ({ near: window.__engine.camera.near, far: window.__engine.camera.far }));
  v11('leaf section depth range', cam.far / cam.near < 6000, cam);
  // xylem: continuous water, tracers and ions present, all particles inside the lumen, moving towards the leaves
  await p.evaluate(() => window.__app.goto('c3-xylem', { fly: false })); await p.waitForTimeout(800);
  const x1 = await envState(p); await p.waitForTimeout(1200); const x2 = await envState(p);
  v11('xylem water and particles', x1.tracers > 0 && x1.ions > 0 && x2.maxParticleRadius <= x2.lumenRadius && x2.offset > x1.offset, { x1, x2 });
  // stomata: open, partial and closed; shape change is in the guard cells (length unchanged); fluxes fall to zero when closed
  await p.evaluate(() => window.__app.goto('c5-stoma', { fly: false })); await p.waitForTimeout(800);
  const st = {};
  for (const [k, a] of [['open', 1], ['partial', 0.4], ['closed', 0]]) { await p.evaluate(a => window.__app.setEnvOption('aperture', a), a); await p.waitForTimeout(4500); st[k] = await envState(p); }
  v11('stoma open', st.open.poreWidthUm > 2.5 && st.open.stomatalWater > 0 && st.open.co2Entry > 0, st.open);
  v11('stoma partial', st.partial.poreWidthUm > 0.5 && st.partial.poreWidthUm < st.open.poreWidthUm && st.partial.stomatalWater < st.open.stomatalWater && st.partial.co2Entry < st.open.co2Entry, st.partial);
  v11('stoma closed (inner walls meet, no stomatal flow, cuticular loss continues)', st.closed.poreWidthUm === 0 && Math.abs(st.closed.innerEdgeMid) < 0.01 && st.closed.stomatalWater === 0 && st.closed.co2Entry === 0 && st.closed.cuticularWater > 0 && st.closed.vapourShown < 0.05 && st.closed.co2Shown < 0.05, st.closed);
  v11('guard cells change shape, not size', Math.abs(st.open.guardCellLengthUm - st.closed.guardCellLengthUm) / st.open.guardCellLengthUm < 0.1, { open: st.open.guardCellLengthUm, closed: st.closed.guardCellLengthUm });
  // shared simulation: in "follow" mode the stoma follows the shared plant model (darkness closes it)
  await p.evaluate(() => { document.querySelector('#panel input[type=radio][value=closed]').click(); document.querySelector('#panel input[type=radio][value=follow]').click(); window.__app.sim.set('dayCycle', false); window.__app.sim.set('light', 0); });
  await p.waitForTimeout(6000);
  const shared = await p.evaluate(() => ({ target: window.__app.env.getState().target, model: window.__app.sim.state.aperture }));
  v11('stoma follows shared simulation', Math.abs(shared.target - shared.model) < 0.03, shared);
  if (p.errs.length) fail('v1.1 scenes', p.errs.join('|'));
  await p.close();
}
{
  // tropisms: deterministic growth with the "advance" option
  const grow = async (p, opts, hours) => { await p.evaluate(([o, h]) => { const a = window.__app; a.setEnvOption('playing', false); for (const [k, v] of Object.entries(o)) a.setEnvOption(k, v); a.setEnvOption('reset', Math.random()); for (let i = 0; i < h; i += 2) a.setEnvOption('advance', 2); }, [opts, hours]); return envState(p); };
  const p = await page('?skipIntro&mode=free&pathway=advanced&stop=c8-photo'); await p.waitForTimeout(800);
  for (const [side, towards] of [['left', 1], ['right', -1]]) {
    const s = await grow(p, { light: side }, 10), z = s.shootZone;
    v11(`phototropism, light from the ${side}`, (s.shootTip - 90) * towards > 5 && z.auxinShadedSide > z.auxinLitSide && z.auxinLitSide > 0.15 && z.growthShadedSide > z.growthLitSide, { shootTip: s.shootTip, z });
  }
  // light changes: tissue that has already grown keeps its shape; only new growth responds
  const before = await grow(p, { light: 'left' }, 12);
  await p.evaluate(() => { window.__app.setEnvOption('light', 'right'); for (let i = 0; i < 3; i++) window.__app.setEnvOption('advance', 2); });
  const after = await envState(p), keep = before.shootSegments.length - 14;
  const unchanged = before.shootSegments.slice(0, Math.max(1, keep)).every((a, i) => Math.abs(a - after.shootSegments[i]) < 0.01);
  v11('light change: mature tissue keeps its shape, tip turns to the new light', unchanged && after.shootTip < before.shootTip, { before: before.shootTip, after: after.shootTip, mature: keep });
  // rotating the grown seedling turns it as a whole without straightening it
  const r0 = await envState(p); await p.evaluate(() => window.__app.setEnvOption('rotate', 90)); const r1 = await envState(p);
  v11('rotate keeps the grown shape', r0.shootSegments.every((a, i) => Math.abs(r1.shootSegments[i] - a - 90) < 0.01), { before: r0.shootSegments.slice(0, 4), after: r1.shootSegments.slice(0, 4) });
  // gravitropism
  await p.evaluate(() => window.__app.goto('c8-gravi', { fly: false })); await p.waitForTimeout(800);
  const hz = await grow(p, { light: 'none', orientation: 90 }, 8), sz = hz.shootZone, rz = hz.rootZone;
  v11('horizontal: auxin collects on the lower side of shoot and root', sz.auxinLowerSide > sz.auxinUpperSide && rz.auxinLowerSide > rz.auxinUpperSide, { sz, rz });
  v11('horizontal shoot: lower side grows more, shoot bends up', sz.growthLowerSide > sz.growthUpperSide && hz.shootTip > 10, { shootTip: hz.shootTip, sz });
  v11('horizontal root: upper side grows more, root bends down', rz.growthUpperSide > rz.growthLowerSide && hz.rootTip > -170, { rootTip: hz.rootTip, rz });
  const vt = await grow(p, { light: 'none', orientation: 0 }, 10);
  v11('vertical seedling: no auxin gradient, no bending', vt.shootZone.auxinLowerSide === vt.shootZone.auxinUpperSide && vt.rootZone.auxinLowerSide === vt.rootZone.auxinUpperSide && Math.abs(vt.shootTip - 90) < 0.01 && Math.abs(vt.rootTip + 90) < 0.01, { shootTip: vt.shootTip, rootTip: vt.rootTip });
  const toggles = await p.evaluate(() => ['showAuxin', 'showElongation', 'showLightRays', 'showGravity'].map(k => { window.__app.setEnvOption(k, false); window.__app.setEnvOption(k, true); return k; }));
  v11('tropism toggles', toggles.length === 4 && !p.errs.length, { errs: p.errs });
  await p.close();
}
{
  // low graphics quality on the corrected scenes, and reduced motion
  const lows = [];
  for (const id of ['c4-vein', 'c3-xylem', 'c5-stoma', 'c8-gravi']) { const q = await page(`?skipIntro&mode=free&pathway=advanced&quality=low&stop=${id}`); await q.waitForTimeout(1500); lows.push({ id, tris: (await q.evaluate(() => window.__engine.stats())).triangles, errs: q.errs }); await q.close(); }
  v11('low graphics quality', lows.every(l => l.tris > 0 && !l.errs.length), lows);
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript(() => localStorage.setItem('botanicalExpedition.settings', JSON.stringify({ reducedMotion: true })));
  const r = await ctx.newPage(); const rerr = []; r.on('pageerror', e => rerr.push(String(e)));
  await r.goto(base + '?skipIntro&mode=free&pathway=advanced&stop=c8-photo'); await r.waitForFunction(() => window.__ready, null, { timeout: 90000 }); await r.waitForTimeout(2500);
  const rm = await r.evaluate(() => ({ cls: document.body.className, ...window.__app.env.getState() }));
  v11('reduced motion: growth waits for the learner', rm.hours === 0 && rm.playing === false && /reduce/.test(rm.cls) && !rerr.length, { hours: rm.hours, playing: rm.playing, cls: rm.cls, rerr });
  await r.evaluate(() => window.__app.goto('c5-stoma', { fly: true })); await r.waitForTimeout(1200);
  const prog = await r.evaluate(() => JSON.parse(localStorage.getItem('botanicalExpedition.progress') || '{}'));
  v11('progress saved', prog.visited?.['c5-stoma'] && prog.visited?.['c8-photo'], { visited: Object.keys(prog.visited || {}) });
  await ctx.close();
}
await b.close();
console.log(JSON.stringify(report, null, 1));
console.log(report.errors.length ? `FAILED: ${report.errors.length} problem(s)` : 'ALL BROWSER CHECKS PASSED');
process.exit(report.errors.length ? 1 : 0);
