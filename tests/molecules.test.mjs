import { MOLECULES, countAtoms, EQUATIONS, sideCount } from '../js/sim/molecules.js';
import assert from 'node:assert/strict';
const expect = { water: { H: 2, O: 1 }, carbonDioxide: { C: 1, O: 2 }, oxygen: { O: 2 }, glucose: { C: 6, H: 12, O: 6 }, sucrose: { C: 12, H: 22, O: 11 }, nitrate: { N: 1, O: 3 }, magnesiumIon: { Mg: 1 } };
const valence = { H: 1, C: 4, O: 2 };
for (const [k, f] of Object.entries(MOLECULES)) {
  const m = f();
  assert.deepEqual(countAtoms(m), expect[k], k);
  // valence check for neutral organic molecules (bond orders summed)
  if (['water','carbonDioxide','oxygen','glucose','sucrose'].includes(k)) {
    const sum = m.atoms.map(() => 0); m.bonds.forEach(b => { sum[b.a] += b.order; sum[b.b] += b.order; });
    m.atoms.forEach((a, i) => assert.equal(sum[i], valence[a.el], `${k} atom ${i} ${a.el} valence ${sum[i]}`));
  }
  // no two non-bonded atoms closer than 0.75 Å
  const bonded = new Set(m.bonds.map(b => `${Math.min(b.a,b.b)}-${Math.max(b.a,b.b)}`));
  let minD = 9;
  for (let i = 0; i < m.atoms.length; i++) for (let j = i + 1; j < m.atoms.length; j++) {
    if (bonded.has(`${i}-${j}`)) continue;
    const a = m.atoms[i], b = m.atoms[j]; minD = Math.min(minD, Math.hypot(a.x-b.x, a.y-b.y, a.z-b.z));
  }
  assert.ok(minD > 0.75, `${k} non-bonded min distance ${minD.toFixed(2)}`);
  console.log('ok', k, JSON.stringify(countAtoms(m)), 'charge', m.charge, 'minNB', minD.toFixed(2));
}
for (const [k, e] of Object.entries(EQUATIONS)) { assert.deepEqual(sideCount(e.reactants), sideCount(e.products), k); console.log('ok balanced', k, JSON.stringify(sideCount(e.reactants))); }
