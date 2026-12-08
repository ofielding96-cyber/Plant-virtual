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
await b.close();
console.log(JSON.stringify(report, null, 1));
console.log(report.errors.length ? `FAILED: ${report.errors.length} problem(s)` : 'ALL BROWSER CHECKS PASSED');
process.exit(report.errors.length ? 1 : 0);
