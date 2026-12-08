import * as M from '../js/sim/plantModel.js';
import assert from 'node:assert/strict';
let n = 0; const t = (name, fn) => { fn(); n++; console.log('ok', name); };
const base = { light: 60, co2: 420, temp: 22, chlorophyll: 1, aperture: 1 };
t('light increases rate until limited', () => {
  const r = [0, 10, 20, 40, 80, 100].map(l => M.grossPhotosynthesis({ ...base, light: l }));
  for (let i = 1; i < r.length; i++) assert.ok(r[i] >= r[i - 1]);
  assert.equal(r[0], 0);
  assert.ok((r[5] - r[4]) / r[4] < 0.05, 'plateau at high light');
});
t('limiting factor agrees with model', () => {
  const lo = M.limitingFactors({ ...base, light: 8 }); assert.equal(lo.limiting[0], 'light');
  const hi = M.limitingFactors({ ...base, light: 100 }); assert.equal(hi.limiting[0], 'co2');
  const cold = M.limitingFactors({ ...base, light: 100, co2: 1200, temp: 8 }); assert.equal(cold.limiting[0], 'temperature');
  const dark = M.limitingFactors({ ...base, light: 0 }); assert.deepEqual(dark.limiting, ['light']);
  // each listed limiting factor: increasing it really increases rate
  for (const s of [lo, hi, cold]) for (const k of s.limiting) assert.ok(s.gains[k] > 0);
});
t('temperature optimum differs by species', () => {
  const best = sp => { let b = 0, bt = 0; for (let T = 0; T <= 50; T += 0.5) { const f = M.enzymeFactor(T, sp); if (f > b) { b = f; bt = T; } } return bt; };
  assert.notEqual(best(M.SPECIES.coolGrass), best(M.SPECIES.desertShrub));
  assert.equal(M.enzymeFactor(50), 0);
});
t('respiration continues in dark', () => {
  const s = M.createState(); const r = M.rates({ ...M.DEFAULT_ENV, light: 0 }, s);
  assert.equal(r.gross, 0); assert.ok(r.resp > 0); assert.ok(r.net < 0);
});
t('humidity reduces transpiration; wind increases it', () => {
  const e = M.DEFAULT_ENV;
  assert.ok(M.transpirationRate({ ...e, humidity: 90 }, 0.8) < M.transpirationRate({ ...e, humidity: 30 }, 0.8));
  assert.ok(M.transpirationRate({ ...e, wind: 4 }, 0.8) > M.transpirationRate({ ...e, wind: 0 }, 0.8));
  assert.ok(M.transpirationRate({ ...e, temp: 30 }, 0.8) > M.transpirationRate({ ...e, temp: 15 }, 0.8));
});
t('water stress closes stomata and reduces CO2 entry', () => {
  let env = { ...M.DEFAULT_ENV, soilMoisture: 13, light: 80 }, s = M.createState();
  for (let i = 0; i < 300; i++) ({ env, state: s } = M.step(env, s, 1));
  assert.ok(s.aperture < 0.3, 'aperture ' + s.aperture);
  const r = M.rates(env, s); assert.ok(r.ci < 300);
});
t('stomata respond in minutes, deficiency in days', () => {
  let env = { ...M.DEFAULT_ENV, magnesium: 0 }, s = M.createState();
  for (let i = 0; i < 60; i++) ({ env, state: s } = M.step(env, s, 1));
  assert.ok(s.chlorophyll > 0.98, 'chlorophyll barely changed in 1 h');
  ({ env, state: s } = M.step(env, s, 10 * 1440));
  assert.ok(s.chlorophyll < 0.7, 'chlorosis after 10 days ' + s.chlorophyll);
});
t('inverse square', () => {
  assert.equal(M.inverseSquare(10), 100); assert.equal(M.inverseSquare(20), 25); assert.ok(Math.abs(M.inverseSquare(30) - 11.111) < 0.01);
});
t('allocation conserves sucrose', () => {
  const a = M.allocate(10); const sum = Object.values(a).reduce((x, y) => x + y, 0); assert.ok(Math.abs(sum - 10) < 1e-9);
});
t('day cycle', () => { assert.equal(M.daylight(0), 0); assert.equal(M.daylight(12), 1); assert.equal(M.daylight(20), 0); });
console.log(`\n${n} model tests passed`);
