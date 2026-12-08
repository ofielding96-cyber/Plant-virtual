// V1.1 before/after screenshots of the eight corrected views.
// Usage: node tests/v11-shots.mjs <prefix>   (writes docs/screenshots/v1.1/<prefix>-NN-name.png)
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const require = createRequire(execSync('npm root -g').toString().trim() + '/');
const { chromium } = require('playwright');
const prefix = process.argv[2] || 'after';
const base = 'http://localhost:8123/index.html?skipIntro&mode=free&pathway=advanced';
// [name, stop, view|null, setup script, wait ms]
const shots = [
  ['01-leaf-section', 'c4-vein', null, '', 2500],
  ['02-xylem-water', 'c3-xylem', null, '', 3500],
  ['03-stoma-open', 'c5-stoma', null, `window.__app.setEnvOption('aperture', 1)`, 4000],
  ['04-stoma-partial', 'c5-stoma', null, `window.__app.setEnvOption('aperture', 0.4)`, 4000],
  ['05-stoma-closed', 'c5-stoma', null, `window.__app.setEnvOption('aperture', 0)`, 4000],
  ['06-shoot-phototropism', 'c8-photo', 'shoot', `const a = window.__app; a.setEnvOption('playing', false); a.setEnvOption('reset', 1); for (let i = 0; i < 10; i += 2) a.setEnvOption('advance', 2)`, 2500],
  ['07-root-gravitropism', 'c8-gravi', 'root', `const a = window.__app; a.setEnvOption('playing', false); a.setEnvOption('reset', 1); for (let i = 0; i < 4; i += 2) a.setEnvOption('advance', 2)`, 2500],
  ['08-shoot-gravitropism', 'c8-gravi', 'overview', `const a = window.__app; a.setEnvOption('playing', false); a.setEnvOption('reset', 1); for (let i = 0; i < 8; i += 2) a.setEnvOption('advance', 2)`, 2500]
];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const [name, stop, view, script, wait] of shots) {
  const p = await b.newPage({ viewport: { width: 1366, height: 800 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`${base}&stop=${stop}`);
  await p.waitForFunction(() => window.__ready, null, { timeout: 90000 }); await p.waitForTimeout(2500);
  if (script) await p.evaluate(script);
  if (view) await p.evaluate(v => window.__engine.flyTo(window.__app.env.views[v], 0), view);
  await p.waitForTimeout(wait);
  const state = await p.evaluate(() => window.__app.env?.getState?.() ?? null);
  await p.screenshot({ path: `docs/screenshots/v1.1/${prefix}-${name}.png` });
  console.log(name, JSON.stringify(state), errs.join('|') || 'ok');
  await p.close();
}
await b.close();
