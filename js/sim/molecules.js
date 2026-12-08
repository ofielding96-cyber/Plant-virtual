/**
 * Molecular structures used by Botanical Expedition (pure data, no Three.js).
 * Coordinates in ångströms. Geometry is APPROXIMATE (idealised bond lengths
 * and angles); atom counts, connectivity, bond orders and charges are correct
 * and are verified by tests/molecules.test.mjs.
 * Atom colours follow the CPK/Jmol convention.
 */
export const ELEMENTS = {
  H: { name: 'hydrogen', color: '#f4f4f4', r: 0.28 },
  C: { name: 'carbon', color: '#4a4a4a', r: 0.42 },
  N: { name: 'nitrogen', color: '#3050f8', r: 0.42 },
  O: { name: 'oxygen', color: '#e8221c', r: 0.40 },
  Mg: { name: 'magnesium', color: '#8aff00', r: 0.55 }
};

const v = (x, y, z) => ({ x, y, z });
const add = (a, b) => v(a.x + b.x, a.y + b.y, a.z + b.z);
const sub = (a, b) => v(a.x - b.x, a.y - b.y, a.z - b.z);
const mul = (a, s) => v(a.x * s, a.y * s, a.z * s);
const len = a => Math.hypot(a.x, a.y, a.z);
const norm = a => { const l = len(a) || 1; return mul(a, 1 / l); };
const cross = (a, b) => v(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);

class Mol {
  constructor(name, formula) { this.name = name; this.formula = formula; this.atoms = []; this.bonds = []; this.charge = 0; }
  atom(el, p, tag) { this.atoms.push({ el, ...p, tag }); return this.atoms.length - 1; }
  bond(a, b, order = 1) { this.bonds.push({ a, b, order }); }
  pos(i) { const a = this.atoms[i]; return v(a.x, a.y, a.z); }
  center() {
    const c = this.atoms.reduce((s, a) => add(s, a), v(0, 0, 0));
    const m = mul(c, 1 / this.atoms.length);
    this.atoms.forEach(a => { a.x -= m.x; a.y -= m.y; a.z -= m.z; });
    return this;
  }
}

export function water() {
  const m = new Mol('Water', 'H₂O');
  const o = m.atom('O', v(0, 0, 0));
  const a = 104.5 * Math.PI / 180 / 2;
  m.bond(o, m.atom('H', v(Math.sin(a) * 0.96, -Math.cos(a) * 0.96, 0)));
  m.bond(o, m.atom('H', v(-Math.sin(a) * 0.96, -Math.cos(a) * 0.96, 0)));
  m.shape = 'bent (104.5°)';
  return m.center();
}

export function carbonDioxide() {
  const m = new Mol('Carbon dioxide', 'CO₂');
  const c = m.atom('C', v(0, 0, 0));
  m.bond(c, m.atom('O', v(1.16, 0, 0)), 2);
  m.bond(c, m.atom('O', v(-1.16, 0, 0)), 2);
  m.shape = 'linear (180°)';
  return m;
}

export function oxygen() {
  const m = new Mol('Oxygen', 'O₂');
  m.bond(m.atom('O', v(-0.6, 0, 0)), m.atom('O', v(0.6, 0, 0)), 2);
  m.shape = 'diatomic';
  return m;
}

export function nitrate() {
  const m = new Mol('Nitrate ion', 'NO₃⁻');
  const n = m.atom('N', v(0, 0, 0));
  for (let i = 0; i < 3; i++) {
    const a = i * 2 * Math.PI / 3 + Math.PI / 2;
    m.bond(n, m.atom('O', v(Math.cos(a) * 1.24, Math.sin(a) * 1.24, 0)), 1.33); // delocalised
  }
  m.charge = -1; m.shape = 'trigonal planar (120°), bonding delocalised';
  return m;
}

export function magnesiumIon() {
  const m = new Mol('Magnesium ion', 'Mg²⁺');
  m.atom('Mg', v(0, 0, 0));
  m.charge = 2; m.shape = 'single ion (in soil water it is surrounded by water molecules)';
  return m;
}

/**
 * Build a saturated sugar ring. ringEls lists ring atoms (one 'O'); a puckered
 * ring is generated and substituents are attached by direction helpers.
 */
function ring(m, ringEls, radius, pucker, origin = v(0, 0, 0), rot = 0) {
  const n = ringEls.length, idx = [];
  for (let i = 0; i < n; i++) {
    const a = rot + i * 2 * Math.PI / n;
    const p = add(origin, v(Math.cos(a) * radius, Math.sin(a) * radius, (i % 2 ? -1 : 1) * pucker));
    idx.push(m.atom(ringEls[i], p, 'ring'));
  }
  for (let i = 0; i < n; i++) m.bond(idx[i], idx[(i + 1) % n]);
  return idx;
}

/** Outward (≈equatorial) and axial directions at ring atom i. */
function dirs(m, idx, i, origin) {
  const p = m.pos(idx[i]);
  const radial = norm(sub(v(p.x, p.y, 0), v(origin.x, origin.y, 0)));
  const up = p.z - origin.z >= 0 ? 1 : -1;
  const axial = v(0, 0, up);
  const eq = norm(add(radial, v(0, 0, -0.33 * up)));
  return { p, eq, axial, down: mul(axial, -1) };
}

function hydroxyl(m, from, dir, perp) {
  const o = m.atom('O', add(m.pos(from), mul(dir, 1.43)));
  m.bond(from, o);
  const hdir = norm(add(dir, mul(perp, 0.9)));
  m.bond(o, m.atom('H', add(m.pos(o), mul(hdir, 0.96))));
  return o;
}
function hyd(m, from, dir) { m.bond(from, m.atom('H', add(m.pos(from), mul(dir, 1.09)))); }

/** Hydroxymethyl group –CH2OH attached at ring carbon. Returns carbon index. */
function ch2oh(m, from, dir) {
  const c = m.atom('C', add(m.pos(from), mul(dir, 1.53)));
  m.bond(from, c);
  const side = norm(cross(dir, v(0, 0, 1)).x || cross(dir, v(0, 0, 1)).y ? cross(dir, v(0, 0, 1)) : v(1, 0, 0));
  hyd(m, c, norm(add(mul(side, 0.9), v(0, 0, 0.5))));
  hyd(m, c, norm(add(mul(side, -0.9), v(0, 0, 0.5))));
  hydroxyl(m, c, norm(add(dir, v(0, 0, -0.6))), side);
  return c;
}

/** β-D-glucose (pyranose ring). C6H12O6. */
export function glucose() {
  const m = new Mol('Glucose (β-D-glucopyranose)', 'C₆H₁₂O₆');
  const o = v(0, 0, 0);
  // ring order: C1 C2 C3 C4 C5 O5
  const r = ring(m, ['C', 'C', 'C', 'C', 'C', 'O'], 1.45, 0.25, o);
  for (let i = 0; i < 5; i++) {
    const d = dirs(m, r, i, o);
    const perp = norm(cross(d.eq, v(0, 0, 1)));
    if (i === 4) { ch2oh(m, r[i], d.eq); hyd(m, r[i], d.axial); continue; }   // C5: CH2OH + H
    hydroxyl(m, r[i], d.eq, perp);                                              // C1–C4 equatorial OH (β)
    hyd(m, r[i], d.axial);
  }
  m.shape = 'six-membered ring (5 C + 1 O), approximate chair';
  return m.center();
}

/** Sucrose: α-glucose (C1) –O– (C2) β-fructose. C12H22O11. */
export function sucrose() {
  const m = new Mol('Sucrose', 'C₁₂H₂₂O₁₁');
  const g0 = v(-2.4, 0, 0), f0 = v(2.5, 0.2, 0);
  const g = ring(m, ['C', 'C', 'C', 'C', 'C', 'O'], 1.45, 0.25, g0, 0);   // g[0] = glucose C1 (points +x)
  const f = ring(m, ['C', 'C', 'C', 'C', 'O'], 1.25, 0.18, f0, Math.PI);  // f[0] = fructose C2 (points -x)
  // glycosidic oxygen between glucose C1 and fructose C2
  const link = m.atom('O', mul(add(m.pos(g[0]), m.pos(f[0])), 0.5), 'glycosidic');
  m.bond(g[0], link); m.bond(f[0], link);
  // glucose substituents (C1 already bonded to link: add H)
  for (let i = 0; i < 5; i++) {
    const d = dirs(m, g, i, g0); const perp = norm(cross(d.eq, v(0, 0, 1)));
    if (i === 0) { hyd(m, g[i], d.axial); continue; }
    if (i === 4) { ch2oh(m, g[i], d.eq); hyd(m, g[i], d.axial); continue; }
    hydroxyl(m, g[i], d.eq, perp); hyd(m, g[i], d.axial);
  }
  // fructose: C2 has link + CH2OH (C1'); C3', C4' have OH + H; C5' has CH2OH (C6') + H
  for (let i = 0; i < 4; i++) {
    const d = dirs(m, f, i, f0); const perp = norm(cross(d.eq, v(0, 0, 1)));
    if (i === 0) { ch2oh(m, f[i], d.axial); continue; }
    if (i === 3) { ch2oh(m, f[i], d.eq); hyd(m, f[i], d.axial); continue; }
    hydroxyl(m, f[i], d.eq, perp); hyd(m, f[i], d.axial);
  }
  m.shape = 'glucose ring joined to fructose ring by a glycosidic (C–O–C) link';
  return m.center();
}

export const MOLECULES = { water, carbonDioxide, oxygen, glucose, sucrose, nitrate, magnesiumIon };

/** Count atoms by element, e.g. { C: 6, H: 12, O: 6 }. */
export function countAtoms(m) {
  const c = {};
  for (const a of m.atoms) c[a.el] = (c[a.el] || 0) + 1;
  return c;
}

/** Equations used in the reaction theatre, with atom-balance checking. */
export const EQUATIONS = {
  net: {
    label: 'Balanced symbol equation (supporting: AQA requires the word equation and recognition of the symbols)',
    reactants: [['carbonDioxide', 6], ['water', 6]],
    products: [['glucose', 1], ['oxygen', 6]]
  },
  oxygenSource: {
    label: 'Where the oxygen comes from (Beyond GCSE): water is split, so all O₂ comes from water',
    reactants: [['carbonDioxide', 6], ['water', 12]],
    products: [['glucose', 1], ['oxygen', 6], ['water', 6]]
  },
  respiration: {
    label: 'Aerobic respiration (supporting symbol equation)',
    reactants: [['glucose', 1], ['oxygen', 6]],
    products: [['carbonDioxide', 6], ['water', 6]]
  }
};

export function sideCount(side) {
  const total = {};
  for (const [k, n] of side) {
    const c = countAtoms(MOLECULES[k]());
    for (const [el, x] of Object.entries(c)) total[el] = (total[el] || 0) + x * n;
  }
  return total;
}
