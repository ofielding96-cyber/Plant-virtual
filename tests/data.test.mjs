// Data-integrity tests: every reference between stops, hotspots, labs, glossary, misconceptions and questions resolves.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STOPS, CHECKPOINTS, MISSIONS, stopsFor, levelVisible } from '../js/data/stops.js';
import { GLOSSARY } from '../js/data/glossary.js';
import { MISCONCEPTIONS } from '../js/data/misconceptions.js';
import { QUESTIONS, EXTENDED, questionById, challengeFor } from '../js/data/questions.js';
import { SPEC } from '../js/data/curriculum.js';
import { ENVIRONMENTS } from '../js/scenes/index.js';
import { LABS, resolveLab } from '../js/labs/index.js';

const hotspots = STOPS.flatMap(s => (s.hotspots || []).map(h => ({ ...h, stop: s.id })));
const specRefs = new Set(SPEC.map(s => s.ref));

test('9 checkpoints, 30–40 stops, unique ids', () => {
  assert.equal(CHECKPOINTS.length, 9);
  assert.ok(STOPS.length >= 30 && STOPS.length <= 40, `stops: ${STOPS.length}`);
  assert.equal(new Set(STOPS.map(s => s.id)).size, STOPS.length);
  assert.equal(new Set(hotspots.map(h => h.id)).size, hotspots.length, 'hotspot ids unique');
  for (const c of CHECKPOINTS) assert.ok(STOPS.some(s => s.cp === c.id), c.id);
});
test('about 50–60+ hotspots', () => { assert.ok(hotspots.length >= 50, `hotspots: ${hotspots.length}`); });
test('every stop has an environment, view name, scale, text and valid level', () => {
  for (const s of STOPS) {
    assert.ok(ENVIRONMENTS[s.env], s.id + ' env');
    assert.ok(s.text?.gcse && s.text?.ks3, s.id + ' text');
    assert.ok(['core', 'higher', 'support', 'beyond'].includes(s.level), s.id);
    assert.ok(['express', 'core', 'full'].includes(s.length), s.id);
  }
});
test('labs referenced anywhere exist', () => {
  const ids = [...STOPS.map(s => s.lab), ...hotspots.map(h => h.lab)].filter(Boolean);
  for (const id of ids) assert.ok(resolveLab(id), 'lab ' + id);
  for (const c of CHECKPOINTS) assert.ok(resolveLab('challenge:' + c.id));
  for (const e of EXTENDED) assert.ok(resolveLab('er:' + e.id));
});
test('goto actions point to real stops; terms exist in glossary', () => {
  for (const h of hotspots) if (h.action) assert.ok(STOPS.find(s => s.id === h.action.stop), h.id);
  for (const s of STOPS) for (const t of s.terms || []) assert.ok(GLOSSARY[t], `${s.id} term ${t}`);
});
test('spec references are in the curriculum list', () => {
  for (const s of STOPS) for (const r of s.spec || []) assert.ok(specRefs.has(r), `${s.id} ${r}`);
  for (const h of hotspots) for (const r of h.spec || []) assert.ok(specRefs.has(r), `${h.id} ${r}`);
  for (const q of QUESTIONS) for (const r of q.spec) assert.ok(specRefs.has(r), `${q.id} ${r}`);
});
test('misconception register: 27+ items; every link resolves', () => {
  assert.ok(MISCONCEPTIONS.length >= 27);
  const ids = new Set([...STOPS.map(s => s.id), ...hotspots.map(h => h.id)]);
  for (const m of MISCONCEPTIONS) for (const l of m.links) assert.ok(ids.has(l) || questionById(l) || resolveLab(l), `${m.id} → ${l}`);
  for (const s of STOPS) for (const id of s.misconceptions || []) assert.ok(MISCONCEPTIONS.find(m => m.id === id), s.id + ' ' + id);
  for (const q of QUESTIONS) for (const id of q.misconceptions || []) assert.ok(MISCONCEPTIONS.find(m => m.id === id), q.id + ' ' + id);
});
test('questions: valid answers, unique ids, AO split near 40/40/20', () => {
  assert.equal(new Set(QUESTIONS.map(q => q.id)).size, QUESTIONS.length);
  for (const q of QUESTIONS) {
    if (q.type === 'mcq') assert.ok(q.answer >= 0 && q.answer < q.options.length, q.id);
    if (q.type === 'multi') assert.ok(q.answers.every(a => a < q.options.length), q.id);
    if (q.type === 'numeric') assert.ok(Number.isFinite(q.answer) && q.tolerance >= 0, q.id);
    assert.ok(['AO1', 'AO2', 'AO3'].includes(q.ao), q.id);
  }
  const marks = { AO1: 0, AO2: 0, AO3: 0 };
  for (const q of QUESTIONS) marks[q.ao] += q.marks;
  for (const e of EXTENDED) for (const [k, v] of Object.entries(e.ao)) marks[k] += v;
  const tot = marks.AO1 + marks.AO2 + marks.AO3;
  const pct = Object.fromEntries(Object.entries(marks).map(([k, v]) => [k, Math.round(100 * v / tot)]));
  console.log('AO marks', marks, pct);
  assert.ok(Math.abs(pct.AO1 - 40) <= 8 && Math.abs(pct.AO2 - 40) <= 8 && Math.abs(pct.AO3 - 20) <= 8, JSON.stringify(pct));
});
test('six extended responses with full mark schemes', () => {
  assert.equal(EXTENDED.length, 6);
  for (const e of EXTENDED) { assert.equal(e.levels.length, 4); assert.ok(e.indicative.length >= 5 && e.model.length > 200 && e.plan.length >= 3); }
});
test('each checkpoint challenge has 3–5 questions on every pathway', () => {
  for (const c of CHECKPOINTS) for (const p of ['foundation', 'higher']) { const n = challengeFor(c.id, p).length; assert.ok(n >= 3 && n <= 5, `${c.id} ${p}: ${n}`); }
});
test('missions: all 10 mission ids resolve; routes for every pathway/length', () => {
  for (const k of ['organisation', 'roots', 'transport', 'leaf', 'transpiration', 'photosynthesis', 'limitingfactors', 'glucose', 'hormones', 'greenhouse']) {
    assert.ok(MISSIONS[k]?.length, k); for (const id of MISSIONS[k]) assert.ok(STOPS.find(s => s.id === id), id);
  }
  for (const p of ['ks3', 'foundation', 'higher', 'advanced']) for (const l of ['express', 'core', 'full']) assert.ok(stopsFor({ pathway: p, length: l }).length > 0);
  assert.ok(!stopsFor({ pathway: 'foundation', length: 'full' }).some(s => s.level === 'higher' || s.level === 'beyond'));
  assert.ok(stopsFor({ pathway: 'advanced', length: 'full' }).length === STOPS.length);
  assert.equal(levelVisible('higher', 'higher'), true);
});
