// Captures the screenshot gallery in docs/screenshots (SwiftShader software rendering).
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const require = createRequire(execSync('npm root -g').toString().trim() + '/');
const { chromium } = require('playwright');
const base = 'http://localhost:8123/index.html';
const shots = [
  ['01-start', '', null],
  ['02-cp1-greenhouse', '?stop=c1-organs&skipIntro', null],
  ['03-cp1-cutaway', '?stop=c1-cutaway&pathway=advanced', null],
  ['04-cp2-root-hair', '?stop=c2-hair', 'document.querySelector("#hs-list button").click()'],
  ['05-cp2-active-transport', '?stop=c2-active', null],
  ['06-cp2-root-section', '?stop=c2-toxylem&pathway=advanced', null],
  ['07-cp3-stem', '?stop=c3-stem', null],
  ['08-cp3-xylem', '?stop=c3-xylem', null],
  ['09-cp3-phloem', '?stop=c3-phloem', null],
  ['10-cp4-leaf', '?stop=c4-overview', null],
  ['11-cp4-palisade', '?stop=c4-palisade', null],
  ['12-cp5-stoma', '?stop=c5-stoma', null],
  ['13-cp5-transpiration-section', '?stop=c5-pathway', null],
  ['14-cp6-palisade-cell', '?stop=c6-cell', null],
  ['15-cp6-chloroplast', '?stop=c6-chloroplast', null],
  ['16-cp6-reaction', '?stop=c6-reaction', null],
  ['17-cp8-phototropism', '?stop=c8-photo', null],
  ['18-cp8-meristem', '?stop=c8-meristem', null],
  ['19-cp9-greenhouse', '?stop=c9-greenhouse&pathway=higher', null],
  ['20-cp9-diagnostics', '?stop=c9-health', null],
  ['21-lab-simulator', '?stop=c9-debrief&lab=simulator', null],
  ['22-lab-photolab-HT', '?stop=c6-limiting&pathway=higher&lab=photoLab', null],
  ['23-rp6-experiment', '?practical=rp6', `(async()=>{const d=document.querySelector('.dlg');for(let i=0;i<4;i++)[...d.querySelectorAll('.inv-foot button')].find(b=>b.textContent.includes('Next')).click();for(const v of [10,20,30])for(let r=0;r<3;r++){const s=d.querySelector('input[type=range]');s.value=v;s.dispatchEvent(new Event('input'));d.querySelector('.inv-body button.primary').click();await new Promise(r=>setTimeout(r,300));for(let w=0;w<100&&d.querySelector('.inv-body button.primary').disabled;w++)await new Promise(r=>setTimeout(r,100));}})()`],
  ['24-rp6-graph', '?practical=rp6', `(async()=>{const d=document.querySelector('.dlg');const nx=()=>[...d.querySelectorAll('.inv-foot button')].find(b=>b.textContent.includes('Next'));for(let i=0;i<4;i++)nx().click();for(const v of [5,10,15,20,30,40,50])for(let r=0;r<3;r++){const s=d.querySelector('input[type=range]');s.value=v;s.dispatchEvent(new Event('input'));d.querySelector('.inv-body button.primary').click();await new Promise(r=>setTimeout(r,300));for(let w=0;w<100&&d.querySelector('.inv-body button.primary').disabled;w++)await new Promise(r=>setTimeout(r,100));}for(let i=0;i<3;i++)nx().click();})()`],
  ['25-stomata-microscope', '?practical=stomata', `(()=>{const d=document.querySelector('.dlg');for(let i=0;i<4;i++)[...d.querySelectorAll('.inv-foot button')].find(b=>b.textContent.includes('Next')).click();})()`],
  ['26-extended-response', '?lab=er:er-limiting&pathway=higher&stop=c6-limiting', `document.querySelector('.er .btn.primary').click()`],
  ['27-route-map', '?stop=c4-spongy&mode=free', `document.getElementById('btn-map').click()`],
  ['28-journal', '?stop=c4-spongy&lab=journal', null],
  ['29-high-contrast', '?stop=c4-vein', `(()=>{document.body.classList.add('high-contrast','large-text')})()`],
  ['30-mobile', '?stop=c2-osmosis', null, { width: 390, height: 844 }],
  ['31-nogl-fallback', '?stop=c5-factors&nogl=1', null]
];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const [name, q, script, vp] of shots) {
  const p = await b.newPage({ viewport: vp || { width: 1366, height: 800 }, deviceScaleFactor: 1 });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(base + q); await p.waitForFunction(() => window.__ready, null, { timeout: 90000 }); await p.waitForTimeout(3000);
  if (script) { await p.evaluate(script); await p.waitForTimeout(1500); /* evaluate() awaits async scripts */ }
  await p.screenshot({ path: `docs/screenshots/${name}.png`, fullPage: !!vp });
  console.log(name, errs.join('|') || 'ok');
  await p.close();
}
await b.close();
