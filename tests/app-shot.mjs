// usage: node tests/app-shot.mjs out.png "query" [w h] [script-js-to-eval-after-ready] [waitMs]
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const require = createRequire(execSync('npm root -g').toString().trim() + '/');
const { chromium } = require('playwright');
const [out, query = '', w = 1366, h = 800, script = '', waitMs = 2500] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
const errs = []; p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); }); p.on('pageerror', e => errs.push('PAGEERROR ' + String(e)));
await p.goto(`http://localhost:8123/index.html?${query}`);
await p.waitForFunction(() => window.__ready, null, { timeout: 90000 }).catch(e => errs.push('timeout'));
await p.waitForTimeout(+waitMs);
if (script) { try { const r = await p.evaluate(script); if (r !== undefined) console.log('eval:', JSON.stringify(r)); } catch (e) { errs.push('EVAL ' + e.message); } await p.waitForTimeout(1500); }
await p.screenshot({ path: out });
console.log(errs.join('\n') || 'no errors');
await b.close();
