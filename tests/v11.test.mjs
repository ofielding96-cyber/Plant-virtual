// V1.1 model checks: guard-cell geometry, stomatal vs cuticular water loss, tropism rotation and stimulus changes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { guardShape, poreWidthUm, guardLengthUm, GUARD } from '../js/sim/guardCell.js';
import { gasExchange, DEFAULT_ENV } from '../js/sim/plantModel.js';
import { createOrgan, growOrgan, rotateOrgan, tipAngle, leftNormal } from '../js/sim/tropism.js';

test('guard cells: pore narrows with turgor loss and closes completely', () => {
  assert.ok(poreWidthUm(1) > poreWidthUm(0.4) && poreWidthUm(0.4) > 0);
  assert.equal(poreWidthUm(0), 0);
  for (let u = -0.95; u <= 0.95; u += 0.1) assert.ok(Math.abs(guardShape(0, u).zi) < 1e-9, 'inner walls meet along the pore when closed');
  // shape change, not scaling: length barely changes between open and closed
  assert.ok(Math.abs(guardLengthUm(1) - guardLengthUm(0)) / guardLengthUm(1) < 0.1);
  assert.ok(guardShape(1, 0).zi <= GUARD.AMAX);
});

test('gas exchange: stomatal water loss and CO2 entry stop when closed; cuticular loss continues', () => {
  const o = gasExchange(DEFAULT_ENV, 1), p = gasExchange(DEFAULT_ENV, 0.4), c = gasExchange(DEFAULT_ENV, 0);
  assert.ok(o.stomatalWater > p.stomatalWater && p.stomatalWater > 0);
  assert.ok(o.co2Entry > p.co2Entry && p.co2Entry > 0);
  assert.equal(c.stomatalWater, 0); assert.equal(c.co2Entry, 0);
  assert.ok(c.cuticularWater > 0 && c.cuticularWater < o.stomatalWater * 0.1, 'cuticle loses a little water');
  assert.ok(Math.abs(o.totalWater - o.stomatalWater - o.cuticularWater) < 1e-9);
});

test('tropism: rotation keeps the grown shape; only new growth responds', () => {
  const s = createOrgan('shoot', 90, 4);
  growOrgan(s, { light: 'left', gravity: true }, 12);
  const before = s.segs.map(x => x.angle);
  rotateOrgan(s, 90);
  s.segs.forEach((x, i) => assert.ok(Math.abs(x.angle - before[i] - Math.PI / 2) < 1e-12));
  const turned = s.segs.map(x => x.angle), n = s.segs.length;
  growOrgan(s, { light: 'left', gravity: true }, 4);
  // segments well behind the 6 mm elongation zone have not changed
  let dist = 0, mature = 0;
  for (let i = n - 1; i >= 0; i--) { dist += s.segs[i].len; if (dist > 8) { assert.equal(s.segs[i].angle, turned[i]); mature++; } }
  assert.ok(mature > 0);
});

test('tropism: a vertical organ in the dark has no auxin gradient; a horizontal one has more auxin on the lower side', () => {
  const v = createOrgan('shoot', 90, 4); growOrgan(v, { light: 'none', gravity: true }, 6);
  v.segs.filter(x => x.zone).forEach(x => assert.ok(Math.abs(x.auxinUpper - x.auxinLower) < 1e-12));
  assert.ok(Math.abs(tipAngle(v) - 90) < 1e-9);
  const h = createOrgan('root', 0, 4); growOrgan(h, { light: 'none', gravity: true }, 0.5);
  const z = h.segs.filter(x => x.zone).at(-1), up = leftNormal(z.angle).y > 0;
  const lower = up ? z.auxinLower : z.auxinUpper, upper = up ? z.auxinUpper : z.auxinLower;
  assert.ok(lower > upper && upper > 0, 'more auxin on the lower side; the upper side still has some');
});
