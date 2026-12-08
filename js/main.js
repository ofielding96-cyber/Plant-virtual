/**
 * Botanical Expedition — application shell.
 * Route & stops, 3D environment lifecycle, hotspots, panels, labs, persistence,
 * accessibility settings, read-aloud, URL parameters and the living-plant simulation.
 */
import { Engine, webglAvailable, THREE } from './core/engine.js';
import { ENVIRONMENTS, loadEnvironment } from './scenes/index.js';
import { PARTICLE_KEY } from './scenes/common.js';
import { STOPS, CHECKPOINTS, SCALES, SCALE_LABELS, MISSIONS, stopsFor, levelVisible } from './data/stops.js';
import { GLOSSARY } from './data/glossary.js';
import { MISCONCEPTIONS } from './data/misconceptions.js';
import { LEVELS } from './data/curriculum.js';
import { t, setLang } from './data/strings.js';
import { load, save, clearAll, DEFAULT_PROGRESS, DEFAULT_SETTINGS } from './ui/store.js';
import { h, $, $$, dialog, announce, slider, select, checkbox, topDialog } from './ui/dom.js';
import { LABS, resolveLab } from './labs/index.js';
import { DEFAULT_ENV, createState, rates as simRates, step as simStep } from './sim/plantModel.js';

const params = new URLSearchParams(location.search);
setLang(params.get('lang') || 'en');
const state = load('progress', DEFAULT_PROGRESS);
const settings = load('settings', DEFAULT_SETTINGS);
if (settings.reducedMotion == null) settings.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PATHWAYS = ['ks3', 'foundation', 'higher', 'advanced'], LENGTHS = ['express', 'core', 'full'], MODES = ['guided', 'free'];
const missionId = params.get('mission')?.toLowerCase();
const session = {
  pathway: PATHWAYS.includes(params.get('pathway')) ? params.get('pathway') : null,
  length: LENGTHS.includes(params.get('length')) ? params.get('length') : null,
  mode: MODES.includes(params.get('mode')) ? params.get('mode') : null,
  mission: MISSIONS[missionId] ? missionId : null
};
const quality = params.get('quality') === 'low' || settings.lowGraphics ? 'low' : 'high';
const hasGL = params.get('nogl') !== '1' && webglAvailable();

/* ────────────────────────────── living plant simulation (shared, persistent within the session) */
const sim = {
  env: { ...DEFAULT_ENV }, state: createState(), speed: 10, rates: null, subs: new Set(), acc: 0,
  set(k, v) { this.env[k] = v; this.rates = simRates(this.env, this.state); },
  reset() { this.env = { ...DEFAULT_ENV }; this.state = createState(); this.rates = simRates(this.env, this.state); this.notify(); },
  subscribe(fn) { this.subs.add(fn); return () => this.subs.delete(fn); },
  notify() { for (const f of this.subs) { try { f(); } catch (e) { console.error(e); } } },
  tick(dt) {
    if (dt <= 0) return;
    const r = simStep(this.env, this.state, Math.min(this.speed * dt, 720));
    this.env = r.env; this.rates = simRates(this.env, this.state);
    this.acc += dt; if (this.acc > 0.25) { this.acc = 0; this.notify(); driveEnv(); }
  }
};
sim.rates = simRates(sim.env, sim.state);

/* ────────────────────────────── app object (API shared with labs) */
let engine = null, env = null, envId = null, route = [], current = null, overrides = new Set(), markerEls = [], speaking = false, saveTimer = null;
const app = {
  state, settings, sim,
  get pathway() { return session.pathway || state.pathway; },
  get length() { return session.length || state.length; },
  get mode() { return session.mode || state.mode; },
  get env() { return env; }, get envId() { return envId; },
  saveProgress() { save('progress', state); },
  saveProgressSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(() => save('progress', state), 400); },
  addJournal(entry) { state.journal.push({ time: Date.now(), ...entry }); app.saveProgress(); announce(t('added')); },
  completeLab(id) { if (!state.labs[id]) { state.labs[id] = Date.now(); app.saveProgress(); } },
  awardBadge(cp) {
    if (state.badges[cp]) return;
    state.badges[cp] = Date.now(); const c = CHECKPOINTS.find(x => x.id === cp);
    state.journal.push({ time: Date.now(), type: 'badge', title: `Badge earned: ${c.badge}`, text: `${c.icon} Checkpoint ${c.n}: ${c.title}` });
    app.saveProgress(); renderCpNav(); announce(`Badge earned: ${c.badge}`);
  },
  hasLab: id => !!resolveLab(id), labTitle: id => resolveLab(id)?.title || id,
  openLab, goto, openQuestion: id => openLab('q:' + id),
  setEnvOption(k, v) { if (!env?.setOption) return; overrides.add(k); env.setOption(k, v); },
  envOption: () => null,
  focusAnchor, gotoEnv: async id => { await showEnvironment(id, null); },
  say, highlightSpec
};
window.__app = app;

/* ────────────────────────────── settings */
function applySettings() {
  const b = document.body.classList;
  b.toggle('reduce-motion', !!settings.reducedMotion); b.toggle('high-contrast', !!settings.highContrast);
  b.toggle('large-text', !!settings.largeText); b.toggle('dyslexia', !!settings.dyslexia); b.toggle('no-labels', !settings.labels);
  if (engine) engine.reducedMotion = !!settings.reducedMotion;
  save('settings', settings);
}
applySettings();

function settingsDialog() {
  const rows = [
    checkbox({ label: t('settingsReduced'), checked: settings.reducedMotion, onChange: v => { settings.reducedMotion = v; applySettings(); } }),
    checkbox({ label: t('settingsContrast'), checked: settings.highContrast, onChange: v => { settings.highContrast = v; applySettings(); } }),
    checkbox({ label: t('settingsLarge'), checked: settings.largeText, onChange: v => { settings.largeText = v; applySettings(); engine?.resize(); } }),
    checkbox({ label: t('settingsDyslexia'), checked: settings.dyslexia, onChange: v => { settings.dyslexia = v; applySettings(); } }),
    checkbox({ label: t('settingsLabels'), checked: settings.labels, onChange: v => { settings.labels = v; applySettings(); } }),
    checkbox({ label: t('settingsSyllables'), checked: settings.syllables, onChange: v => { settings.syllables = v; applySettings(); } }),
    slider({ label: t('settingsRate'), min: 0.6, max: 1.4, step: 0.1, value: settings.rate, format: v => v.toFixed(1) + '×', onInput: v => { settings.rate = v; applySettings(); } }),
    checkbox({ label: t('settingsLow'), checked: quality === 'low', onChange: v => { settings.lowGraphics = v; applySettings(); const u = new URL(location.href); u.searchParams.delete('quality'); if (v) u.searchParams.set('quality', 'low'); location.href = u.toString(); } })
  ];
  const pw = select({ label: t('pathway'), value: app.pathway, options: PATHWAYS.map(p => [p, t('pathway_' + p)]), onChange: v => { if (session.pathway) session.pathway = v; else state.pathway = v; app.saveProgress(); buildRoute(); if (current) renderPanel(current); renderCpNav(); } });
  const reset = h('button', { class: 'btn ghost', onclick: () => { if (confirm(t('resetConfirm'))) { clearAll(); location.href = location.pathname; } } }, t('reset'));
  dialog({ title: t('settings'), content: h('div', {}, h('h3', {}, 'Display and reading'), ...rows, h('h3', {}, 'Learning'), pw,
    h('p', { class: 'hint' }, `Graphics: ${quality === 'low' ? 'low' : 'standard'} quality${hasGL ? '' : ' (3D unavailable — text mode)'}. Speech: ${'speechSynthesis' in window ? 'available' : 'not available in this browser'}.`), reset) });
}

/* ────────────────────────────── route */
function buildRoute() {
  if (session.mission) route = MISSIONS[session.mission].map(id => STOPS.find(s => s.id === id)).filter(s => levelVisible(s.level, app.pathway));
  else route = stopsFor({ length: app.length, pathway: app.pathway });
}
const stopById = id => STOPS.find(s => s.id === id);
function routeIndex(s) { return route.findIndex(r => r.id === s?.id); }

/* ────────────────────────────── 3D */
const SCALE_STEP = { organism: 1, organ: 5, tissue: 500, cell: 5000, organelle: 50000, molecule: 5e7 };
async function showEnvironment(id, stop) {
  if (!hasGL) { envId = id; updateHud(id, stop); return; }
  if (envId !== id) {
    const fromScale = envId ? (current && stopById(current)?.scale) || ENVIRONMENTS[envId].scale : null;
    const toScale = stop?.scale || ENVIRONMENTS[id].scale;
    if (fromScale && fromScale !== toScale) playTransition(fromScale, toScale);
    $('#loading').hidden = false;
    try {
      const builder = await loadEnvironment(id);
      // first frame of the new scene: a slightly pulled-back version of the destination view
      // (the camera then eases in), or the view itself when motion is reduced
      const entry = e => { const v = e.views[stop?.view] || e.views.overview; if (!v) return null; if (settings.reducedMotion) return v;
        const p = v.pos.map((c, i) => v.target[i] + (c - v.target[i]) * 1.3); const d = Math.hypot(...p.map((c, i) => c - v.target[i]));
        const k = e.maxDistance && d > e.maxDistance ? e.maxDistance / d : 1; return { ...v, pos: p.map((c, i) => v.target[i] + (c - v.target[i]) * k) }; };
      const built = await engine.setEnvironment(id, builder, {}, { entry });
      if (engine.envId !== id) return; // a newer navigation replaced this one while it was compiling
      env = built; envId = id; overrides = new Set(); legend(env);
    } catch (e) {
      console.error(e); $('#loading').textContent = 'This environment could not be loaded. The text and activities still work.'; return;
    }
    $('#loading').hidden = true;
  }
  updateHud(id, stop);
}
function playTransition(from, to) {
  const el = $('#transition'); const fi = SCALES.indexOf(from), ti = SCALES.indexOf(to);
  const ratio = SCALE_STEP[to] / SCALE_STEP[from];
  el.querySelector('.from').textContent = SCALE_LABELS[from]; el.querySelector('.to').textContent = SCALE_LABELS[to];
  el.querySelector('.arr').textContent = ti > fi ? '→ zoom in' : '→ zoom out';
  el.querySelector('.mag').textContent = ratio >= 1 ? `about ×${fmtBig(ratio)}` : `about ÷${fmtBig(1 / ratio)}`;
  el.classList.add('on'); setTimeout(() => el.classList.remove('on'), settings.reducedMotion ? 900 : 1500);
  announce(`Changing scale: ${SCALE_LABELS[from]} to ${SCALE_LABELS[to]}`);
}
const fmtBig = x => x >= 1e6 ? (x / 1e6).toFixed(0) + ' million' : x >= 1000 ? Math.round(x).toLocaleString() : Math.round(x).toString();
function updateHud(id, stop) {
  const E = ENVIRONMENTS[id];
  $('#env-title').textContent = E.title;
  const sc = stop?.scale || E.scale;
  $('#ladder').replaceChildren(...SCALES.map(s => h('li', { class: s === sc ? 'on' : '', 'aria-current': s === sc ? 'true' : null }, SCALE_LABELS[s])));
  const sb = $('#scalebar'); sb.querySelector('.lab').textContent = E.scaleBar + ' (approx.)';
  if (env && engine) {
    // scale bar width: project E.scaleUnits world units at the target distance
    const cam = engine.camera, dist = cam.position.distanceTo(engine.controls.target);
    const px = E.scaleUnits / (2 * dist * Math.tan(cam.fov * Math.PI / 360)) * engine.container.clientHeight;
    sb.querySelector('.bar').style.width = Math.max(14, Math.min(260, px)) + 'px';
  }
}
function applyStopOptions(stop) {
  if (!env?.setOption || !stop.options) return;
  // reduced motion: animated growth waits until the learner presses Grow (or steps it)
  for (const [k, v] of Object.entries(stop.options)) env.setOption(k, k === 'playing' && settings.reducedMotion ? false : v);
}
function driveEnv() {
  if (!env?.setOption) return;
  const r = sim.rates, s = sim.state, stop = stopById(current);
  const fixed = new Set([...(stop?.controls || []), ...Object.keys(stop?.options || {}), ...overrides]);
  const c = x => Math.max(0, Math.min(2.5, x));
  const map = {
    plantWorld: { xylemRate: c(r.transp / 25), phloemRate: c(0.4 + r.exportRate), net: Math.max(-1, Math.min(2, r.net / 20)) },
    leaf: { aperture: s.aperture, transpiration: c(r.transp / 25), photosynthesis: c(r.gross / 45) },
    stoma: { aperture: s.aperture, simEnv: { ...sim.env } },   // the scene computes its own fluxes from the displayed opening
    soilRoot: { uptakeRate: c(r.uptake / 25) },
    chloroplast: { rate: c(r.gross / 45), light: c(r.light / 60) },
    palisadeCell: { rate: c(r.gross / 45), light: c(r.light / 60) },
    xylem: { flow: c(r.transp / 25) },
    phloem: { rate: c(0.4 + r.exportRate) },
    stem: { flow: c(r.transp / 25), translocation: c(0.4 + r.exportRate) }
  }[envId];
  if (!map) return;
  for (const [k, v] of Object.entries(map)) if (!fixed.has(k)) env.setOption(k, v);
}
function focusAnchor(name) {
  if (!env || !engine) return;
  const a = env.anchors?.[name]; if (!a) return;
  const cam = engine.camera, tgt = engine.controls.target;
  const dir = cam.position.clone().sub(tgt); const d = dir.length(); dir.normalize();
  const nd = Math.max(engine.controls.minDistance * 1.5, d * 0.6);
  engine.flyTo({ pos: a.clone().add(dir.multiplyScalar(nd)).toArray(), target: a.toArray(), fov: cam.fov }, 1.2);
}

/* ────────────────────────────── markers */
function visibleHotspots(stop) { return (stop.hotspots || []).filter(hs => levelVisible(hs.level, app.pathway)); }
function buildMarkers(stop) {
  const layer = $('#markers'); layer.replaceChildren(); markerEls = [];
  if (!env) return;
  visibleHotspots(stop).forEach((hs, i) => {
    const anchor = env.anchors?.[hs.anchor]; if (!anchor) return;
    const b = h('button', { class: 'marker' + (state.hotspots[hs.id] ? ' seen' : ''), 'aria-label': `Point of interest ${i + 1}: ${hs.title}`, tabindex: '-1', onclick: () => openHotspot(stop, hs, true) },
      h('span', { class: 'dot ' + hs.level, 'aria-hidden': 'true' }, i + 1), h('span', { class: 'lbl', 'aria-hidden': 'true' }, hs.title));
    layer.append(b); markerEls.push({ el: b, anchor, id: hs.id });
  });
}
function updateMarkers() {
  if (!engine) return;
  const w = engine.container.clientWidth, hgt = engine.container.clientHeight;
  for (const m of markerEls) {
    const p = engine.project(m.anchor);
    const vis = p.visible && p.x > 8 && p.x < w - 8 && p.y > 8 && p.y < hgt - 8;
    m.el.style.display = vis ? '' : 'none';
    if (vis) m.el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-14px, -50%)`, m.el.style.left = '0', m.el.style.top = '0';
  }
}

/* ────────────────────────────── panel */
function stopText(stop) {
  const p = app.pathway, T = stop.text;
  const parts = [];
  if (p === 'ks3') parts.push(h('p', {}, T.ks3 || T.gcse));
  else {
    parts.push(h('p', {}, T.gcse));
    if (T.higher && (p === 'higher' || p === 'advanced')) parts.push(h('p', { class: 'extra' }, T.higher));
    if (T.advanced && p === 'advanced') parts.push(h('p', { class: 'extra adv' }, T.advanced));
  }
  return parts;
}
function levelTag(level, sep) {
  return [level && level !== 'core' ? h('span', { class: 'tag ' + level }, LEVELS[level].label) : h('span', { class: 'tag' }, LEVELS.core.label), sep ? h('span', { class: 'tag sep' }, t('sep')) : null];
}
function renderPanel(stopId) {
  const stop = stopById(stopId); const cp = CHECKPOINTS.find(c => c.id === stop.cp);
  const idx = routeIndex(stop);
  const panel = $('#panel');
  const say1 = h('button', { class: 'btn ghost small', id: 'btn-read', 'aria-pressed': 'false', onclick: () => toggleRead(stop) }, '🔊 ' + t('readAloud'));
  const terms = h('div', { class: 'terms' }); const pop = h('div', { 'aria-live': 'polite' });
  for (const k of stop.terms || []) {
    const g = GLOSSARY[k]; if (!g) continue;
    terms.append(h('button', { class: 'term', 'aria-expanded': 'false', onclick: e => {
      const open = e.currentTarget.getAttribute('aria-expanded') === 'true';
      $$('.term', terms).forEach(b => b.setAttribute('aria-expanded', 'false'));
      if (open) { pop.replaceChildren(); return; }
      e.currentTarget.setAttribute('aria-expanded', 'true');
      pop.replaceChildren(h('div', { class: 'termpop' }, h('strong', {}, g.word), settings.syllables ? h('span', { class: 'syl' }, ` (${g.syl})`) : null, h('button', { class: 'icon-btn say', 'aria-label': 'Say ' + g.word, onclick: () => say(g.word + '. ' + g.def) }, '🔊'), h('br'), g.def, g.root ? h('div', { class: 'hint' }, 'Word root: ' + g.root) : null));
    } }, g.word));
  }
  const controls = (stop.controls || []).map(k => controlFor(k, stop)).filter(Boolean);
  const mis = (stop.misconceptions || []).map(id => MISCONCEPTIONS.find(m => m.id === id)).filter(Boolean);
  const hsList = h('ul', { class: 'hs-list', id: 'hs-list' });
  const inspector = h('div', { id: 'inspector' });
  visibleHotspots(stop).forEach((hs, i) => hsList.append(h('li', {}, h('button', { class: state.hotspots[hs.id] ? 'seen' : '', 'aria-expanded': 'false', 'aria-controls': 'inspector', 'data-hs': hs.id, onclick: () => openHotspot(stop, hs, false) }, h('span', { class: 'n' }, i + 1), h('span', {}, hs.title), hs.level !== 'core' ? h('span', { class: 'tag ' + hs.level }, LEVELS[hs.level].short) : null))));
  const labIds = [...new Set([stop.lab, ...visibleHotspots(stop).map(x => x.lab)].filter(Boolean))];
  const labs = h('div', { class: 'row' }, labIds.map(id => h('button', { class: 'btn', onclick: () => openLab(id) }, (state.labs[id] ? '✓ ' : '') + (resolveLab(id)?.title || id))),
    h('button', { class: 'btn primary', onclick: () => openLab('challenge:' + stop.cp) }, `${cp.icon} ${t('challenge')} ${cp.n}${state.badges[cp.id] ? ' ★' : ''}`));
  const prev = h('button', { class: 'btn', id: 'btn-prev', disabled: idx <= 0, onclick: () => step(-1) }, '← ' + t('prev'));
  const next = h('button', { class: 'btn primary', id: 'btn-next', onclick: () => step(1) }, idx >= route.length - 1 ? '📓 Finish: field journal' : t('next') + ' →');
  panel.replaceChildren(
    h('p', { class: 'crumb' }, `${t('checkpoint')} ${cp.n}: ${cp.title}`, idx >= 0 ? ` · ${t('stop')} ${idx + 1} / ${route.length}` : ' · outside your route', session.mission ? h('span', { class: 'tag' }, 'Mission: ' + session.mission) : null),
    h('h2', { id: 'stop-title', tabindex: '-1' }, stop.title),
    h('p', { class: 'crumb' }, ...levelTag(stop.level, stop.sep), ...(stop.spec || []).map(s => h('span', { class: 'tag ghost' }, 'AQA ' + s)), h('span', { class: 'tag ghost' }, SCALE_LABELS[stop.scale])),
    h('div', { class: 'row' }, say1),
    h('div', { class: 'stop-text', id: 'stop-text' }, stopText(stop)),
    terms.childNodes.length ? h('div', {}, h('h3', { class: 'sr-only' }, t('keyTerms')), terms, pop) : null,
    controls.length ? h('div', { class: 'sect' }, h('h3', {}, 'Controls'), controls) : null,
    mis.length && app.pathway !== 'ks3' ? h('div', { class: 'callout' }, h('strong', {}, 'Watch out: '), mis.map(m => h('div', {}, `✗ “${m.wrong}” ✓ ${m.right}`))) : null,
    visibleHotspots(stop).length ? h('div', { class: 'sect' }, h('h3', { id: 'hs-h' }, t('hotspots')), hsList, inspector) : null,
    h('div', { class: 'sect' }, h('h3', {}, t('labs')), labs),
    h('div', { class: 'nav-row' }, prev, next)
  );
}
function controlFor(k, stop) {
  const v = stop.options?.[k];
  const set = (val) => { env?.setOption?.(k, val); overrides.add(k); };
  switch (k) {
    case 'overlay': return select({ label: 'Transport overlay', value: v ?? 'none', options: [['none', 'None'], ['xylem', 'Xylem (water, gold)'], ['phloem', 'Phloem (sugar, teal)'], ['both', 'Both']], onChange: set });
    case 'cutaway': return checkbox({ label: 'Cutaway and section lenses', checked: v ?? false, onChange: set });
    case 'meristems': return checkbox({ label: 'Highlight meristems', checked: v ?? false, onChange: set });
    case 'cohesion': return checkbox({ label: 'Cohesion view (enrichment)', checked: false, onChange: set });
    case 'aperture': return slider({ label: 'Guard cells: stoma opening', min: 0, max: 1, step: 0.05, value: v ?? 0.8, format: x => Math.round(x * 100) + '%', onInput: set });
    case 'stomaControl': return stomaControl();
    case 'seedling': return seedlingControl(stop);
    case 'simLight': return slider({ label: 'Light intensity (shared plant simulation)', min: 0, max: 100, step: 5, value: sim.env.light, format: x => x === 0 ? 'dark' : String(x), onInput: v => { sim.set('dayCycle', false); sim.set('light', v); app.saveProgressSoon?.(); } });
    case 'simSoil': return slider({ label: 'Soil water (shared plant simulation)', min: 0, max: 100, step: 5, value: sim.env.soilMoisture, format: x => x + '%', onInput: v => sim.set('soilMoisture', v) });
    case 'day': return slider({ label: 'Daylight', min: 0, max: 1, step: 0.05, value: v ?? 1, format: x => x < 0.05 ? 'night' : Math.round(x * 100) + '%', onInput: set });
    default: return null;
  }
}
/** Stoma state selector with a live readout of what the guard cells and gases are doing. */
function seedlingControl(stop) {
  const o = { ...stop.options };
  const setS = (k, v) => { env?.setOption?.(k, v); o[k] = v; };
  const lightSel = select({ label: 'Light', value: o.light ?? 'left', options: [['left', 'From the left'], ['right', 'From the right'], ['above', 'From above'], ['uniform', 'All round (even light)'], ['none', 'Dark (no light)'], ['clinostat', 'Dark, slowly turning (clinostat: no gravity effect)']], onChange: v => setS('light', v) });
  const playBtn = h('button', { class: 'btn small', 'aria-pressed': 'false' });
  const setPlay = p => { o.playing = p; env?.setOption?.('playing', p); playBtn.textContent = p ? '⏸ Pause growth' : '▶ Grow'; playBtn.setAttribute('aria-pressed', p ? 'false' : 'true'); };
  playBtn.onclick = () => setPlay(!o.playing);
  setPlay(settings.reducedMotion ? false : o.playing !== false);   // reduced motion: growth waits for the learner
  const rot = (deg, label) => h('button', { class: 'btn small', onclick: () => env?.setOption?.('rotate', deg) }, label);
  const turns = h('div', { class: 'row' },
    rot(90, '⟲ Turn seedling 90°'), rot(-90, '⟳ Turn seedling 90°'),
    h('button', { class: 'btn small ghost', onclick: () => setS('orientation', 0) }, 'Restart upright'),
    h('button', { class: 'btn small ghost', onclick: () => setS('orientation', 90) }, 'Restart on its side'));
  const toggles = [['showAuxin', 'Auxin concentration (shading inside the tissue)'], ['showElongation', 'Elongation arrows (growth rate of each side)'], ['showLightRays', 'Light direction'], ['showGravity', 'Gravity direction']]
    .map(([k, l]) => checkbox({ label: l, checked: o[k] ?? true, onChange: v => setS(k, v) }));
  const speed = slider({ label: 'Speed (simulated hours per second)', min: 1, max: 12, step: 1, value: o.hoursPerSecond ?? 4, onInput: v => setS('hoursPerSecond', v) });
  const step6 = h('button', { class: 'btn small', onclick: () => env?.setOption?.('advance', 6) }, '+6 hours');
  const out = h('dl', { class: 'readout', 'aria-live': 'off' });
  const deg = a => { let d = ((a % 360) + 360) % 360; return Math.round(d) + '°'; };
  const cmp = (a, b) => a > b + 0.02 ? 'more' : a < b - 0.02 ? 'less' : 'about the same';
  const tick = () => {
    if (!out.isConnected) return;
    const st = envId === 'seedling' && env?.getState?.();
    if (st) {
      const rows = [['Time', `${st.hours.toFixed(0)} h (of ${st.maxHours} h)`], ['Shoot tip points', deg(st.shootTip) + ' (90° = up)'], ['Root tip points', deg(st.rootTip) + ' (270° = down)']];
      const z = st.shootZone, r = st.rootZone;
      if (z && z.auxinLitSide !== undefined) rows.push(['Shoot: shaded side', `${cmp(z.auxinShadedSide, z.auxinLitSide)} auxin, grows ${cmp(z.growthShadedSide, z.growthLitSide)} than the lit side`]);
      if (z && Math.abs(z.auxinLowerSide - z.auxinUpperSide) > 0.02) rows.push(['Shoot: lower side', `${cmp(z.auxinLowerSide, z.auxinUpperSide)} auxin, grows ${cmp(z.growthLowerSide, z.growthUpperSide)} than the upper side`]);
      if (r && Math.abs(r.auxinLowerSide - r.auxinUpperSide) > 0.02) rows.push(['Root: lower side', `${cmp(r.auxinLowerSide, r.auxinUpperSide)} auxin, grows ${cmp(r.growthLowerSide, r.growthUpperSide)} than the upper side`]);
      out.replaceChildren(...rows.flatMap(([k, v]) => [h('dt', {}, k), h('dd', {}, v)]));
    }
    setTimeout(tick, 500);
  };
  setTimeout(tick, 60);
  return h('div', {}, lightSel, h('div', { class: 'row' }, playBtn, step6), speed, turns, h('fieldset', { class: 'choice' }, h('legend', {}, 'Show'), toggles), out,
    h('p', { class: 'hint' }, 'Turning the seedling does not straighten it: tissue that has already grown keeps its shape, and only the elongation zones near the tips respond to the new direction.'));
}
function stomaControl() {
  const name = 'stoma-mode-' + Math.random().toString(36).slice(2, 6);
  const modes = [['follow', 'Follow the plant (shared simulation: light, water, air)'], ['open', 'Fully open (turgid guard cells)'], ['partial', 'Partially open'], ['closed', 'Closed (flaccid guard cells)']];
  const preset = { open: 1, partial: 0.4, closed: 0 };
  overrides.delete('aperture');   // the selector starts on “follow”
  const choose = m => {
    if (m === 'follow') { overrides.delete('aperture'); driveEnv(); }
    else { overrides.add('aperture'); env?.setOption?.('aperture', preset[m]); }
  };
  const fs = h('fieldset', { class: 'choice' }, h('legend', {}, 'Guard cells'),
    modes.map(([v, l], i) => h('div', { class: 'opt' }, h('input', { type: 'radio', name, id: name + v, value: v, checked: i === 0 ? true : null, onchange: () => choose(v) }), h('label', { for: name + v }, l))));
  const out = h('dl', { class: 'readout' });
  const word = a => a < 0.03 ? 'closed' : a < 0.6 ? 'partially open' : 'open';
  const tick = () => {
    if (!out.isConnected) return;
    const st = envId === 'stoma' && env?.getState?.();
    if (st) out.replaceChildren(...[
      ['Stoma', `${word(st.aperture)} (${Math.round(st.aperture * 100)}%; pore about ${st.poreWidthUm.toFixed(1)} µm wide)`],
      ['Water vapour through stomata', st.stomatalWater.toFixed(1)],
      ['Water vapour through cuticle', st.cuticularWater.toFixed(1)],
      ['CO₂ entering', st.co2Entry.toFixed(1)]
    ].flatMap(([k, v]) => [h('dt', {}, k), h('dd', {}, v)]));
    setTimeout(tick, 400);
  };
  setTimeout(tick, 50);
  return h('div', {}, fs, out, h('p', { class: 'hint' }, 'Relative rates from the shared plant model. In “follow” mode, try dimming the light or drying the soil.'));
}
function openHotspot(stop, hs, fromMarker) {
  state.hotspots[hs.id] = Date.now(); app.saveProgressSoon();
  $$('#hs-list button').forEach(b => { const on = b.dataset.hs === hs.id; b.setAttribute('aria-expanded', on ? 'true' : 'false'); if (on) b.classList.add('seen'); });
  markerEls.forEach(m => { m.el.classList.toggle('on', m.id === hs.id); if (m.id === hs.id) m.el.classList.add('seen'); });
  const ins = $('#inspector'); if (!ins) return;
  const parts = [h('h4', { tabindex: '-1' }, hs.title), h('p', { class: 'crumb' }, ...levelTag(hs.level, hs.sep), ...(hs.spec || []).map(s => h('span', { class: 'tag ghost' }, s))), h('p', {}, hs.body)];
  if (hs.check) parts.push(miniCheck(hs));
  const mis = (hs.misconceptions || []).map(id => MISCONCEPTIONS.find(m => m.id === id)).filter(Boolean);
  if (mis.length) parts.push(h('p', { class: 'hint' }, 'Misconception: ', mis.map(m => `“${m.wrong}” → ${m.right}`).join(' ')));
  const row = h('div', { class: 'row' });
  if (env?.anchors?.[hs.anchor]) row.append(h('button', { class: 'btn ghost small', onclick: () => focusAnchor(hs.anchor) }, 'Show in 3D'));
  if (hs.lab) row.append(h('button', { class: 'btn small', onclick: () => openLab(hs.lab) }, 'Open: ' + (resolveLab(hs.lab)?.title || hs.lab)));
  if (hs.action?.type === 'goto') row.append(h('button', { class: 'btn small primary', onclick: () => goto(hs.action.stop) }, 'Go: ' + stopById(hs.action.stop).title + ' →'));
  row.append(h('button', { class: 'btn ghost small', onclick: e => { app.addJournal({ type: 'specimen', title: hs.title, text: hs.body }); e.currentTarget.textContent = '✓ ' + t('added'); e.currentTarget.disabled = true; } }, t('addJournal')));
  parts.push(row);
  ins.replaceChildren(h('div', { class: 'inspector', role: 'region', 'aria-label': 'Inspector: ' + hs.title }, ...parts));
  if (fromMarker) { ins.scrollIntoView({ block: 'nearest', behavior: settings.reducedMotion ? 'auto' : 'smooth' }); }
  ins.querySelector('h4').focus({ preventScroll: !fromMarker });
}
function miniCheck(hs) {
  const c = hs.check, name = 'hc-' + hs.id, fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
  const order = c.options.map((_, i) => i).sort((a, b) => ((a * 3 + hs.id.length) % c.options.length) - ((b * 3 + hs.id.length) % c.options.length));
  const fs = h('fieldset', {}, h('legend', {}, `Quick check (${c.ao}): ${c.question}`), order.map(i => h('div', { class: 'opt' }, h('input', { type: 'radio', name, id: name + i, value: i }), h('label', { for: name + i }, c.options[i]))));
  return h('div', {}, fs, h('button', { class: 'btn small', onclick: () => {
    const sel = fs.querySelector('input:checked'); if (!sel) { fb.textContent = 'Choose an answer.'; return; }
    const ok = +sel.value === c.answer; fb.dataset.mark = ok ? 'ok' : 'bad'; fb.textContent = (ok ? '✓ ' : '✗ ' + c.options[c.answer] + '. ') + c.explain;
    state.checks[hs.id] = ok; app.saveProgressSoon();
  } }, t('check')), fb);
}

/* ────────────────────────────── navigation */
async function goto(stopId, { fly = true } = {}) {
  const stop = stopById(stopId); if (!stop) return;
  stopReading();
  while (topDialog()) topDialog().close();
  current = stop.id; state.visited[stop.id] = Date.now();
  if (!session.mission) state.current = stop.id;
  app.saveProgress();
  renderPanel(stop.id); renderCpNav();
  const u = new URL(location.href); if (u.searchParams.get('stop') !== stop.id && !session.mission) { u.searchParams.set('stop', stop.id); history.replaceState(null, '', u); }
  $('#panel').scrollTop = 0; $('#stop-title').focus({ preventScroll: true });
  announce(`${stop.title}. ${CHECKPOINTS.find(c => c.id === stop.cp).title}.`);
  if (stop.env !== envId) { $('#markers').replaceChildren(); markerEls = []; } // old anchors belong to the old scene
  await showEnvironment(stop.env, stop);
  if (current !== stop.id) return;
  if (env) {
    applyStopOptions(stop);
    const view = env.views[stop.view] || env.views.overview;
    if (fly) await engine.flyTo(view, settings.reducedMotion ? 0 : 1.6); else engine.flyTo(view, 0);
    buildMarkers(stop); updateHud(stop.env, stop);
  }
}
function step(d) {
  const i = routeIndex(stopById(current));
  if (d > 0 && i >= route.length - 1) { openLab('journal'); return; }
  const target = i < 0 ? route[0] : route[Math.max(0, Math.min(route.length - 1, i + d))];
  if (target) goto(target.id);
}
function renderCpNav() {
  const nav = $('#cpnav'); const cur = stopById(current)?.cp;
  nav.replaceChildren(...CHECKPOINTS.map(c => {
    const first = route.find(s => s.cp === c.id) || STOPS.find(s => s.cp === c.id && levelVisible(s.level, app.pathway));
    return h('button', { class: (c.id === cur ? 'on ' : '') + (state.badges[c.id] ? 'badge' : ''), 'aria-current': c.id === cur ? 'true' : null, title: `Checkpoint ${c.n}: ${c.title}${state.badges[c.id] ? ' (badge earned)' : ''}`, 'aria-label': `Checkpoint ${c.n}: ${c.title}${state.badges[c.id] ? ', badge earned' : ''}`, onclick: () => first && goto(first.id) }, c.n);
  }));
}
function highlightSpec(ref) {
  $$('#cpnav button').forEach((b, i) => b.classList.toggle('lit', !!ref && STOPS.some(s => s.cp === CHECKPOINTS[i].id && ((s.spec || []).includes(ref) || (s.hotspots || []).some(x => (x.spec || []).includes(ref))))));
}
function routeMap() {
  let ref = '';
  const all = STOPS.filter(s => levelVisible(s.level, app.pathway));
  const firstUnvisited = route.find(s => !state.visited[s.id]);
  const list = h('ul', { class: 'route' });
  const draw = () => list.replaceChildren(...CHECKPOINTS.map(c => h('li', { class: 'cp' }, h('h3', {}, `${c.icon} ${c.n}. ${c.title}`, state.badges[c.id] ? ' ★' : ''),
    h('ol', {}, all.filter(s => s.cp === c.id).map(s => {
      const inRoute = routeIndex(s) >= 0;
      const locked = app.mode === 'guided' && !session.mission && inRoute && !state.visited[s.id] && s !== firstUnvisited;
      const match = ref && ((s.spec || []).includes(ref) || (s.hotspots || []).some(x => (x.spec || []).includes(ref)));
      return h('li', {}, h('button', { class: [state.visited[s.id] ? 'visited' : '', s.id === current ? 'cur' : '', match ? 'match' : ''].join(' '), disabled: locked || (!inRoute && app.mode === 'guided'), 'aria-current': s.id === current ? 'step' : null, onclick: () => goto(s.id) },
        s.title, s.level !== 'core' ? h('span', { class: 'tag ' + s.level }, LEVELS[s.level].short) : null, !inRoute ? h('span', { class: 'tag ghost' }, 'extra') : null, match ? h('span', { class: 'sr-only' }, '(matches filter)') : null));
    })))));
  draw();
  const filt = select({ label: 'Highlight stops for specification point', value: '', options: [['', 'None'], ...[...new Set(STOPS.flatMap(s => s.spec || []))].sort().map(r => [r, r])], onChange: v => { ref = v; draw(); highlightSpec(v); } });
  dialog({ title: t('map'), wide: true, content: h('div', {}, h('p', {}, app.mode === 'guided' && !session.mission ? 'Guided mode: revisit any stop you have seen, or continue to the next one. Switch to free explore in Settings → Pathway, or from the start screen.' : 'Free explore: jump to any stop.', ' Route: ', h('strong', {}, `${route.length} stops`), ` (${t('length_' + app.length)}, ${t('pathway_' + app.pathway)}).`),
    filt, list, h('div', { class: 'row' }, h('button', { class: 'btn ghost', onclick: () => openLab('curriculum') }, t('curriculum')), h('button', { class: 'btn ghost', onclick: () => { stopReading(); showStart(true); } }, 'Change pathway / length / mode'))) });
}

/* ────────────────────────────── labs */
function openLab(id) {
  const lab = resolveLab(id); if (!lab) { console.warn('Unknown lab', id); return; }
  stopReading();
  let content;
  try { content = lab.render(app); } catch (e) { console.error(e); content = h('p', {}, 'This activity could not be opened.'); }
  const label = lab.level === 'higher' ? 'Higher Tier' : (lab.spec ? 'AQA ' + lab.spec.join(', ') : null);
  const d = dialog({ title: lab.title, content, wide: !!lab.wide, label, onClose: () => content.cleanup?.() });
  return d;
}

/* ────────────────────────────── read aloud */
function say(text) {
  if (!('speechSynthesis' in window)) { announce('Speech is not available in this browser.'); return; }
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-GB'; u.rate = settings.rate; speechSynthesis.speak(u);
}
function toggleRead(stop) {
  const b = $('#btn-read');
  if (speaking) { stopReading(); return; }
  if (!('speechSynthesis' in window)) { announce('Speech is not available in this browser.'); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(stop.title + '. ' + $('#stop-text').innerText); u.lang = 'en-GB'; u.rate = settings.rate;
  u.onend = u.onerror = () => { speaking = false; if (b) { b.setAttribute('aria-pressed', 'false'); b.textContent = '🔊 ' + t('readAloud'); } };
  speechSynthesis.speak(u); speaking = true; b.setAttribute('aria-pressed', 'true'); b.textContent = '⏹ ' + t('stopReading');
}
function stopReading() { if ('speechSynthesis' in window) speechSynthesis.cancel(); speaking = false; const b = $('#btn-read'); if (b) { b.setAttribute('aria-pressed', 'false'); b.textContent = '🔊 ' + t('readAloud'); } }

/* ────────────────────────────── pause */
function setPaused(p) {
  if (engine) engine.paused = p; app.paused = p;
  const b = $('#btn-pause'); b.setAttribute('aria-pressed', String(p)); b.querySelector('.tl').textContent = p ? t('play') : t('pause'); b.querySelector('[aria-hidden]').textContent = p ? '▶' : '⏸';
  announce(p ? 'Animation paused' : 'Animation playing');
}

/* ────────────────────────────── tools menu & shortcuts */
const TOOLS = [['simulator', '🌱 Living plant simulator & substance tracker'], ['practicals', '🧪 Investigations (6)'], ['exam', '📝 Exam practice'], ['maths', '➗ Maths skills'], ['glossary', '📖 Glossary'], ['misconceptions', '❓ Misconception checker'], ['curriculum', '🎯 Curriculum filter'], ['journal', '📓 Field journal & badges'], ['#shortcuts', '⌨️ Keyboard shortcuts'], ['#perf', '📊 Performance information']];
function toolsMenu() {
  const m = $('#tools-menu'), b = $('#btn-tools');
  m.replaceChildren(...TOOLS.map(([id, l]) => h('li', { role: 'none' }, h('button', { role: 'menuitem', onclick: () => { closeMenu(); id === '#shortcuts' ? shortcutsDialog() : id === '#perf' ? perfDialog() : openLab(id); } }, l))));
  const closeMenu = () => { m.hidden = true; b.setAttribute('aria-expanded', 'false'); };
  b.addEventListener('click', () => { const open = m.hidden; m.hidden = !open; b.setAttribute('aria-expanded', String(open)); if (open) m.querySelector('button').focus(); });
  m.addEventListener('keydown', e => {
    const items = $$('button', m); const i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    if (e.key === 'Escape') { closeMenu(); b.focus(); }
    if (e.key === 'Tab') closeMenu();
  });
  document.addEventListener('click', e => { if (!m.hidden && !m.contains(e.target) && !b.contains(e.target)) closeMenu(); });
}
const SHORTCUTS = [['N', 'Next stop'], ['P', 'Previous stop'], ['M', 'Route map'], ['J', 'Field journal'], ['G', 'Glossary'], ['S', 'Living plant simulator'], ['R', 'Read aloud / stop'], ['H', 'Jump to points of interest'], ['K', 'Pause / play animation'], ['1–9', 'Go to checkpoint'], ['V', 'Focus the 3D view; then arrow keys rotate and + / − zoom'], ['Esc', 'Close a dialog or menu'], ['?', 'This list']];
function shortcutsDialog() { dialog({ title: t('shortcuts'), content: h('table', { class: 'data' }, h('tbody', {}, SHORTCUTS.map(([k, d]) => h('tr', {}, h('th', { scope: 'row' }, h('kbd', {}, k)), h('td', {}, d))))) }); }
function perfDialog() {
  const s = engine ? engine.stats() : null;
  dialog({ title: 'Performance information', content: h('div', {}, s ? h('table', { class: 'data' }, h('tbody', {}, Object.entries({ 'Frames per second': s.fps, 'Draw calls': s.drawCalls, 'Triangles': s.triangles.toLocaleString(), 'Geometries in memory': s.geometries, 'Textures in memory': s.textures, 'Graphics quality': quality }).map(([k, v]) => h('tr', {}, h('th', { scope: 'row' }, k), h('td', {}, String(v)))))) : h('p', {}, '3D is not running.'),
    h('p', { class: 'hint' }, 'If the frame rate is low, turn on low graphics mode in Settings (or add ?quality=low to the address).')) });
}
function onKey(e) {
  if (topDialog() || e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = document.activeElement?.tagName;
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
  if ($('#app').hidden) return;
  const k = e.key.toLowerCase();
  const view = document.activeElement === $('.view');
  if (view && engine && ['arrowleft', 'arrowright', 'arrowup', 'arrowdown', '+', '=', '-', '_'].includes(k)) { e.preventDefault(); orbitKey(k); return; }
  const act = { n: () => step(1), p: () => step(-1), m: routeMap, j: () => openLab('journal'), g: () => openLab('glossary'), s: () => openLab('simulator'), r: () => current && toggleRead(stopById(current)), h: () => { const f = $('#hs-list button'); if (f) f.focus(); }, k: () => setPaused(!app.paused), v: () => $('.view').focus(), '?': shortcutsDialog }[k];
  if (act) { e.preventDefault(); act(); return; }
  if (/^[1-9]$/.test(k)) { const c = CHECKPOINTS[+k - 1]; const s = route.find(x => x.cp === c.id) || STOPS.find(x => x.cp === c.id); if (s && (app.mode === 'free' || session.mission || state.visited[s.id])) goto(s.id); else announce('Guided mode: that checkpoint is ahead on your route.'); }
}
function orbitKey(k) {
  const c = engine.controls, cam = engine.camera; const off = cam.position.clone().sub(c.target);
  const sph = new THREE.Spherical().setFromVector3(off);
  if (k === 'arrowleft') sph.theta -= 0.12; if (k === 'arrowright') sph.theta += 0.12;
  if (k === 'arrowup') sph.phi = Math.max(0.1, sph.phi - 0.1); if (k === 'arrowdown') sph.phi = Math.min(Math.PI - 0.1, sph.phi + 0.1);
  if (k === '+' || k === '=') sph.radius = Math.max(c.minDistance, sph.radius * 0.88); if (k === '-' || k === '_') sph.radius = Math.min(c.maxDistance, sph.radius * 1.14);
  cam.position.copy(c.target).add(new THREE.Vector3().setFromSpherical(sph)); c.update();
}

/* ────────────────────────────── start screen & intro */
function choiceGroup(fs, name, values, cur) {
  fs.querySelectorAll('div').forEach(n => n.remove());
  values.forEach(v => fs.append(h('div', {}, h('input', { type: 'radio', name, id: name + '-' + v, value: v, checked: v === cur }), h('label', { for: name + '-' + v }, h('strong', {}, t(name + '_' + v)), h('span', {}, t(name + '_' + v + '_d'))))));
}
function showStart(again = false) {
  while (topDialog()) topDialog().close();
  $('#start').hidden = false; $('#app').hidden = true;
  choiceGroup($('#f-pathway'), 'pathway', PATHWAYS, app.pathway);
  choiceGroup($('#f-length'), 'length', LENGTHS, app.length);
  choiceGroup($('#f-mode'), 'mode', MODES, app.mode);
  const resumable = state.started && state.current;
  $('#btn-resume').hidden = !resumable; $('#btn-reset').hidden = !state.started;
  if (resumable) $('#btn-resume').textContent = `${t('resume')}: ${stopById(state.current)?.title || ''}`;
  $('#start-title').focus?.();
}
function readStartForm() {
  const f = new FormData($('#start-form'));
  state.pathway = f.get('pathway') || 'foundation'; state.length = f.get('length') || 'core'; state.mode = f.get('mode') || 'guided';
  session.pathway = session.length = session.mode = null; session.mission = null;
}
async function enterApp(firstStop, { intro = false, lab = null } = {}) {
  $('#start').hidden = true; $('#app').hidden = false;
  if (hasGL && !engine) {
    engine = new Engine($('#gl'), { quality, reducedMotion: !!settings.reducedMotion });
    engine.onFrame((dt) => { sim.tick(dt); updateMarkers(); if (current && env) updateScaleBarThrottled(); });
    $('.view').setAttribute('tabindex', '0'); $('.view').setAttribute('aria-describedby', 'env-title');
    window.__engine = engine;
  } else if (!hasGL && !app._simTimer) {
    const nogl = $('#nogl'); nogl.hidden = false; nogl.replaceChildren(h('div', {}, h('h2', {}, '3D view unavailable'), h('p', {}, t('noWebGL'))));
    let last = performance.now(); app._simTimer = setInterval(() => { const n = performance.now(); if (!app.paused) sim.tick((n - last) / 1000); last = n; }, 250);
  }
  legend(); buildRoute(); renderCpNav();
  if (intro && hasGL && !params.has('skipIntro')) await cinematic();
  await goto(firstStop, { fly: !intro });
  if (lab) openLab(lab);
  window.__ready = true;
}
let sbT = 0; function updateScaleBarThrottled() { if (++sbT % 15 === 0) updateHud(envId, stopById(current)); }
async function cinematic() {
  const cin = $('#cinematic'); cin.hidden = false;
  const cap = cin.querySelector('.cap');
  let skipped = false; const skipBtn = $('#skip-intro');
  const skip = () => { skipped = true; }; skipBtn.onclick = skip; skipBtn.focus();
  const keySkip = e => { if (e.key === 'Escape' || e.key === 'Enter') skip(); }; document.addEventListener('keydown', keySkip);
  await showEnvironment('plantWorld', stopById('c1-arrival'));
  env.setOption('gas', true); env.setOption('overlay', 'both');
  engine.flyTo(env.views.intro, 0);
  const lines = ['A commercial greenhouse, early spring. Every tomato plant here is silently moving tonnes of water…', 'Water travels from the soil, into the roots, up the stem and out through the leaves.', 'In the leaves, light energy is used to make sugar — which then travels to every growing part.', 'Your expedition: follow the water, then follow the sugar. Shrink down to the size of a cell. Begin.'];
  const wait = ms => new Promise(r => { const t0 = performance.now(); const tick = () => (skipped || performance.now() - t0 > ms) ? r() : requestAnimationFrame(tick); tick(); });
  for (let i = 0; i < lines.length && !skipped; i++) {
    cap.textContent = lines[i];
    if (i === 1) engine.flyTo(env.views.cutaway || env.views.overview, settings.reducedMotion ? 0 : 3.5);
    if (i === 3) engine.flyTo(env.views.overview, settings.reducedMotion ? 0 : 3);
    await wait(settings.reducedMotion ? 2600 : 4200);
  }
  document.removeEventListener('keydown', keySkip);
  env.setOption('gas', false); env.setOption('overlay', 'none');
  cin.hidden = true;
}
/** Particle key: an environment may supply its own entries ({label, color} or {label, gradient:[c1,c2,…]})
 * and note; otherwise the series-wide key is shown. */
function legend(e = null) {
  const hex = c => '#' + c.toString(16).padStart(6, '0');
  const items = e?.legend || PARTICLE_KEY;
  const l = $('#legend'); l.querySelector('ul').replaceChildren(...items.map(p => h('li', {},
    p.gradient ? h('span', { class: 'sw grad', style: { background: `linear-gradient(90deg, ${p.gradient.map(hex).join(', ')})` } })
      : h('span', { class: 'sw', style: { background: hex(p.color) } }), p.label)));
  l.querySelector('.hint').textContent = e?.legendNote || t('legendNote');
}

/* ────────────────────────────── boot */
function wire() {
  $('#btn-map').addEventListener('click', routeMap);
  $('#btn-journal').addEventListener('click', () => openLab('journal'));
  $('#btn-settings').addEventListener('click', settingsDialog);
  $('#btn-pause').addEventListener('click', () => setPaused(!app.paused));
  $('#start-settings').addEventListener('click', e => { e.preventDefault(); settingsDialog(); });
  toolsMenu();
  document.addEventListener('keydown', onKey);
  $('#start-form').addEventListener('submit', e => { e.preventDefault(); readStartForm(); state.started = true; state.current = null; app.saveProgress(); buildRoute(); enterApp(route[0].id, { intro: true }); });
  $('#btn-resume').addEventListener('click', () => { readStartForm(); buildRoute(); enterApp(state.current); });
  $('#btn-reset').addEventListener('click', () => { if (confirm(t('resetConfirm'))) { clearAll(); location.href = location.pathname; } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopReading(); });
}
const PRACTICAL_HOME = { rp6: 'c6-limiting', rp8: 'c8-photo', potometer: 'c5-factors', stomata: 'c5-stoma', limiting: 'c6-limiting', greenhouse: 'c9-greenhouse', greenhouseInv: 'c9-greenhouse' };
function boot() {
  wire();
  buildRoute();
  const practical = params.get('practical'); const labParam = params.get('lab'); const stopParam = params.get('stop');
  if (session.mission) { enterApp(route[0]?.id || MISSIONS[session.mission][0], { lab: labParam }); return; }
  if (practical && resolveLab(practical)) { enterApp(stopParam && stopById(stopParam) ? stopParam : PRACTICAL_HOME[practical] || route[0].id, { lab: practical }); return; }
  if (stopParam && stopById(stopParam)) { if (!state.started) { state.started = true; app.saveProgress(); } enterApp(stopParam, { lab: labParam }); return; }
  if (labParam && resolveLab(labParam)) { enterApp(state.current || route[0].id, { lab: labParam }); return; }
  if (params.has('skipIntro') && state.started && state.current) { enterApp(state.current); return; }
  showStart();
  window.__ready = true;
}
boot();
