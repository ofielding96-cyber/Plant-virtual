import { createOrgan, growOrgan, tipAngle, organLength, curvature } from '../js/sim/tropism.js';
import assert from 'node:assert/strict';
const run = (kind, a0, env, h) => { const o = createOrgan(kind, a0, 3); for (let i = 0; i < h; i++) growOrgan(o, env, 1); return o; };
const s1 = run('shoot', 90, { light: 'left', gravity: true }, 24); console.log('shoot light-left tip', tipAngle(s1).toFixed(1)); assert.ok(tipAngle(s1) > 105, 'bends towards light on left');
const s2 = run('shoot', 90, { light: 'right', gravity: true }, 24); console.log('shoot light-right tip', tipAngle(s2).toFixed(1)); assert.ok(tipAngle(s2) < 75);
const s3 = run('shoot', 0, { light: 'none', gravity: true }, 24); console.log('horizontal shoot dark tip', tipAngle(s3).toFixed(1)); assert.ok(tipAngle(s3) > 30, 'shoot grows up');
const r1 = run('root', 0, { light: 'none', gravity: true }, 24); console.log('horizontal root tip', tipAngle(r1).toFixed(1)); assert.ok(tipAngle(r1) < -30, 'root grows down');
const r2 = run('root', 180, { light: 'none', gravity: true }, 24); console.log('root pointing left tip', tipAngle(r2).toFixed(1)); assert.ok(tipAngle(r2) > 210 || tipAngle(r2) < -150 ? Math.abs(tipAngle(r2)) < 400 : false, 'root left bends down');
const c = run('shoot', 0, { light: 'none', gravity: false }, 24); console.log('clinostat shoot', tipAngle(c).toFixed(1)); assert.ok(Math.abs(tipAngle(c)) < 3, 'no bending on clinostat');
const d = run('shoot', 90, { light: 'none', gravity: true }, 48), u = run('shoot', 90, { light: 'uniform', gravity: true }, 48);
console.log('length dark vs light', organLength(d).toFixed(1), organLength(u).toFixed(1)); assert.ok(organLength(d) > organLength(u), 'etiolation');
console.log('tropism tests passed');
{ const uu = run('shoot', 90, { light: 'uniform', gravity: true }, 24); console.log('uniform light shoot', tipAngle(uu).toFixed(1)); assert.ok(Math.abs(tipAngle(uu) - 90) < 2, 'no bending in uniform light'); }
