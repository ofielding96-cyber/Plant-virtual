// usage: node tests/shoot.mjs out.png "env=soilRoot&view=overview" [w h]
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const require = createRequire(execSync('npm root -g').toString().trim() + '/');
const { chromium } = require('playwright');
const [out, query, w = 1280, h = 800] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
const errs = []; p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push(String(e)));
await p.goto(`http://localhost:8123/tests/viewer.html?${query}`);
await p.waitForFunction(() => window.__ready, null, { timeout: 60000 }).catch(e => errs.push('timeout'));
await p.screenshot({ path: out });
console.log(JSON.stringify(await p.evaluate(() => window.__stats)), errs.join('\n'));
await b.close();
