/** The six investigations (RP6, RP8, potometer, stomatal density, interacting limiting factors, greenhouse optimisation). */
import { h, slider, select, checkbox, fmt } from '../ui/dom.js';
import { runInvestigation, noiseGen, mean } from './investigation.js';
import { photosynthesisTerms, respirationRate, inverseSquare, SPECIES, transpirationRate, stomatalTarget, DEFAULT_ENV } from '../sim/plantModel.js';
import { createOrgan, growOrgan, tipAngle, organLength, organPoints } from '../sim/tropism.js';
import { greenhouseWeek, SEASONS } from '../sim/greenhouse.js';

const reduced = () => document.body.classList.contains('reduce-motion');
const wait = ms => new Promise(r => setTimeout(r, reduced() ? Math.min(ms, 150) : ms));

/* ───────────── Investigation 1: Required Practical 6 (pondweed) */
export function pondweedRate({ distance, co2Supply = true, heatShield = true, minutesRun = 0 }) {
  const light = inverseSquare(distance, 100, 10) * 0.5;
  const temp = 20 + (heatShield ? 0 : Math.min(14, 70 / distance));
  const co2 = co2Supply ? 1400 : Math.max(250, 520 - minutesRun * 4);
  const t = photosynthesisTerms({ light, co2, temp, species: SPECIES.pondweed });
  const net = Math.max(0, t.gross - respirationRate(temp, SPECIES.pondweed) * 0.5);
  return { light, temp, net, terms: t };
}
const RP6 = {
  id: 'rp6', title: 'Investigation 1 — Required Practical 6: light intensity and photosynthesis', practical: 6, spec: ['4.4.1.2', '4.4.1.1'],
  objective: 'Investigate the effect of light intensity on the rate of photosynthesis using pondweed (Elodea or Cabomba).',
  background: 'Pondweed releases oxygen as it photosynthesises. Light intensity is changed by moving the lamp. HT: intensity ∝ 1/distance² (inverse square law).',
  equipment: ['Boiling tube and clamp stand', 'Pondweed (about 8 cm, freshly cut end)', 'Sodium hydrogencarbonate solution (supplies CO₂)', 'LED lamp and metre ruler', 'Gas syringe / capillary tube or bubble counting', 'Beaker of water as a heat shield', 'Thermometer and stopwatch'],
  safety: ['Lamps get hot — do not touch the bulb; keep water away from mains electricity.', 'Wash hands after handling pondweed.', 'Return pondweed to the tank: minimise harm to living organisms.'],
  prediction: { question: 'As the lamp is moved closer (light intensity increases), the rate of photosynthesis will…', options: ['increase, then level off when another factor becomes limiting', 'increase forever in proportion to light', 'decrease', 'stay the same'], best: 0, explain: 'More light transfers more energy for photosynthesis, until CO₂ concentration or temperature (enzymes) limits the rate.' },
  variables: { 'Distance of lamp from pondweed (light intensity)': 'IV', 'Volume of oxygen collected (or bubbles) per minute': 'DV', 'Temperature of the water': 'CV', 'Concentration of sodium hydrogencarbonate (CO₂)': 'CV', 'Length and type of pondweed': 'CV', 'Time allowed for each reading': 'CV' },
  method: ['Set up the boiling tube of sodium hydrogencarbonate solution with the pondweed, cut end upwards.', 'Place the lamp at 10 cm from the pondweed, measured with a metre ruler, with a heat shield between.', 'Leave for 5 minutes to acclimatise to the light intensity.', 'Measure the volume of oxygen produced (or count bubbles) in 1 minute.', 'Repeat the reading twice more at this distance and calculate a mean.', 'Repeat at 20, 30, 40 and 50 cm, keeping all other variables the same.'],
  table: { xLabel: 'Distance (cm)', yLabel: 'Rate of oxygen production', yShort: 'Rate', unit: 'cm³/min or bubbles/min', dp: 2 },
  minReadings: 9,
  experiment(el, record, { st }) {
    const noise = noiseGen(Date.now() & 0xffff);
    let d = 10, method = 'volume', shield = true, supply = true;
    const svg = h('div', { class: 'appar', role: 'img', 'aria-label': 'Apparatus: lamp, ruler, beaker heat shield and boiling tube with pondweed releasing bubbles.' });
    const draw = (bubbles = 0) => {
      const lx = 330 - d * 5.2;
      svg.innerHTML = `<svg viewBox="0 0 420 170" width="100%" style="max-width:520px"><rect x="20" y="150" width="380" height="8" fill="#c9b07a"/>${[0, 10, 20, 30, 40, 50].map(k => `<line x1="${330 - k * 5.2}" y1="150" x2="${330 - k * 5.2}" y2="158" stroke="#5b4b20"/><text x="${330 - k * 5.2}" y="168" font-size="8" text-anchor="middle" fill="currentColor">${k}</text>`).join('')}
      <g transform="translate(${lx},70)"><rect x="-8" y="0" width="16" height="80" fill="#888"/><path d="M-20,-30 L20,-30 L14,0 L-14,0Z" fill="#ffd54a" stroke="#b58900"/><circle cx="0" cy="-12" r="6" fill="#fff6b0"/></g>
      ${shield ? `<rect x="${(lx + 330) / 2 - 12}" y="95" width="24" height="55" rx="3" fill="#bfe3ff" stroke="#4fa8e0"/>` : ''}
      <rect x="318" y="40" width="24" height="110" rx="10" fill="#e6f6ff" stroke="#4f86a6"/><rect x="320" y="60" width="20" height="88" rx="8" fill="#cfeedf" opacity="${supply ? 0.9 : 0.5}"/>
      <path d="M330,140 q-6,-20 0,-40 q6,-20 0,-40" stroke="#2e7d32" stroke-width="4" fill="none"/><path d="M330,120 l-7,-5 M330,105 l7,-5 M330,90 l-7,-5" stroke="#2e7d32" stroke-width="3"/>
      ${Array.from({ length: Math.min(12, bubbles) }, (_, i) => `<circle cx="${330 + (i % 2 ? 2 : -2)}" cy="${58 - i * 4}" r="${1.5 + (i % 3) * 0.6}" fill="#fff" stroke="#7aa"/>`).join('')}
      <text x="330" y="32" font-size="9" text-anchor="middle" fill="currentColor">${method === 'volume' ? 'gas syringe' : 'count bubbles'}</text></svg>`;
    };
    draw();
    const out = h('p', { class: 'reading', 'aria-live': 'polite' });
    const run = h('button', { class: 'btn primary', onclick: async () => {
      run.disabled = true; out.textContent = 'Acclimatising for 5 minutes… timing 1 minute…';
      const reps = st.readings.filter(r => r.x === d).length;
      const r = pondweedRate({ distance: d, co2Supply: supply, heatShield: shield, minutesRun: st.readings.length * 6 });
      for (let k = 0; k < 6; k++) { draw(Math.round(r.net / 6) * (k + 1) / 6); await wait(160); }
      let y = method === 'volume' ? r.net * 0.0042 * (1 + noise(0.05)) : Math.round(r.net * 0.32 * (1 + noise(0.16)));
      y = Math.max(0, y);
      record(d, method === 'volume' ? +y.toFixed(2) : y, { temp: r.temp });
      out.textContent = `Lamp at ${d} cm, water at ${r.temp.toFixed(1)} °C: ${method === 'volume' ? y.toFixed(2) + ' cm³ of oxygen in 1 minute' : y + ' bubbles in 1 minute'} (repeat ${reps + 1}).`;
      run.disabled = false;
    } }, 'Acclimatise and take a 1-minute reading');
    el.append(svg,
      slider({ label: 'Distance of lamp (cm)', min: 5, max: 50, step: 5, value: d, unit: 'cm', onInput: v => { d = v; draw(); } }),
      select({ label: 'Measurement method', value: method, options: [['volume', 'Gas syringe — volume of oxygen (cm³)'], ['bubbles', 'Count bubbles']], onChange: v => { method = v; draw(); } }),
      checkbox({ label: 'Heat shield (beaker of water) between lamp and tube', checked: shield, onChange: v => { shield = v; draw(); } }),
      checkbox({ label: 'Sodium hydrogencarbonate added (CO₂ supply)', checked: supply, onChange: v => { supply = v; draw(); } }),
      h('p', { class: 'hint' }, 'Tip: take at least three readings at each of three or more distances. Try removing the heat shield or the hydrogencarbonate to see why they are controlled. Do not mix methods in one table.'),
      run, out);
  },
  calc: [
    { question: r => { const row = r.find(x => x.values.length >= 2) || r[0]; return `Calculate the mean rate at ${row?.x} cm from your repeats (${row?.values.map(v => fmt(v, 2)).join(', ')}).`; }, answer: r => { const row = r.find(x => x.values.length >= 2) || r[0]; return row ? mean(row.values) : NaN; }, tol: 0.011, unit: 'per min', working: (r, st, a) => `Add the repeats and divide by the number of repeats: mean = ${fmt(a, 2)}.` },
    { question: () => 'HT: Light intensity is 100 units when the lamp is 10 cm away. Use the inverse square law to calculate the relative light intensity at 20 cm.', answer: () => 25, tol: 0.5, unit: 'units', working: () => 'Intensity ∝ 1/d². Doubling the distance gives (1/2)² = 1/4 of the intensity: 100 × (10/20)² = 25 units.' },
    { question: r => { const near = r[0]; return `Calculate how many times greater the mean rate at ${near?.x} cm is than at ${r[r.length - 1]?.x} cm. Give your answer to 2 significant figures.`; }, answer: r => r.length > 1 ? r[0].mean / r[r.length - 1].mean : NaN, tol: undefined, unit: '×', working: (r, st, a) => `${fmt(r[0].mean, 3)} ÷ ${fmt(r[r.length - 1].mean, 3)} = ${a.toPrecision(2)}.` }
  ],
  graph: { title: 'Rate of photosynthesis against distance of lamp', xLabel: 'Distance of lamp from pondweed (cm)', yLabel: 'Mean rate of O₂ production (per min)', curve: true, hint: 'Rate falls steeply as distance increases because intensity ∝ 1/d². Draw a smooth curve of best fit.' },
  conclusion: { question: 'Which conclusion is best supported by your results?', options: ['As the distance increases, light intensity decreases and the rate of photosynthesis decreases; at very short distances the rate levels off because another factor limits it.', 'Distance has no effect on photosynthesis.', 'The rate is directly proportional to the distance.', 'Pondweed photosynthesises faster in the dark.'], best: 0, explain: 'Rate depends on light intensity, which falls with the square of the distance. Close to the lamp, CO₂ or temperature becomes limiting.' },
  evaluation: { options: [
    { text: 'Bubbles vary in size, so measuring the volume of gas is more accurate than counting bubbles.', valid: true, why: 'Valid: volume measures the amount of oxygen directly.' },
    { text: 'Without a heat shield, the lamp warms the water, so temperature is not controlled.', valid: true, why: 'Valid: temperature affects the enzymes, so it must be a control variable.' },
    { text: 'The gas collected may not be pure oxygen, and some oxygen dissolves in the water.', valid: true, why: 'Valid: this is a source of systematic error.' },
    { text: 'Background light in the room changes the light intensity.', valid: true, why: 'Valid: darken the room so the lamp is the only light source.' },
    { text: 'Repeating readings makes the results more accurate.', valid: false, why: 'Not quite: repeats show repeatability and reduce the effect of random error; accuracy depends on the method (e.g. measuring volume).' },
    { text: 'The pondweed should be different at each distance to make it fair.', valid: false, why: 'Incorrect: using the same piece keeps the amount of chlorophyll constant.' }
  ] },
  keyPoints: ['Light intensity is the independent variable; the rate of oxygen production is the dependent variable.', 'Temperature and CO₂ concentration must be controlled.', 'HT: light intensity ∝ 1/distance².', 'Measuring the volume of oxygen is more accurate than counting bubbles.']
};

/* ───────────── Investigation 2: Required Practical 8 (seedlings) */
export function growSeedlings(condition, n, seed, hours = 48) {
  const noise = noiseGen(seed);
  const results = [];
  for (let i = 0; i < n; i++) {
    const shoot = createOrgan('shoot', 90, 3);
    const envs = { left: { light: 'left', gravity: true }, uniform: { light: 'uniform', gravity: true }, dark: { light: 'none', gravity: true }, side: { light: 'none', gravity: true } };
    const o = condition === 'side' ? createOrgan('shoot', 0, 3) : shoot;
    growOrgan(o, envs[condition], hours, Math.max(0.5, 1 + noise(0.15)));
    const ang = tipAngle(o) + noise(3);
    results.push({ organ: o, length: organLength(o) * (1 + noise(0.04)), bend: condition === 'side' ? ang : ang - 90 });
  }
  return results;
}
const RP8 = {
  id: 'rp8', title: 'Investigation 2 — Required Practical 8: light and seedling growth', practical: 8, spec: ['4.5.4.1'], levelTag: 'Biology only',
  objective: 'Investigate the effect of light on the growth of newly germinated seedlings (cress or mustard).',
  background: 'Seedlings are grown in light from one side, in light from all sides, in darkness, or on their side in darkness (gravity). After 48 hours (accelerated here), measure the angle of the shoot tip and the shoot length.',
  equipment: ['Petri dishes with damp cotton wool', 'Cress seeds (germinated)', 'Light-proof boxes, one with a slit on one side', 'Lamp', 'Ruler and protractor (or photograph and measure on screen)'],
  safety: ['Wash hands after handling seeds and cotton wool.', 'Keep water away from electrical equipment.'],
  prediction: { question: 'Seedlings lit from one side will…', options: ['bend towards the light, while seedlings in all-round light grow straight up', 'bend away from the light', 'grow straight up like all the others', 'stop growing'], best: 0, explain: 'Auxin collects on the shaded side, which elongates more (positive phototropism).' },
  variables: { 'Direction of light (one side, all round, none)': 'IV', 'Angle of shoot tip from vertical': 'DV', 'Shoot length': 'DV', 'Type and age of seeds': 'CV', 'Volume of water': 'CV', 'Temperature': 'CV', 'Number of seeds per dish': 'CV' },
  method: ['Place damp cotton wool and 10 germinated cress seeds in each Petri dish.', 'Put one dish in a box lit from one side, one in all-round light and one in a dark box.', 'Keep temperature and watering the same for all dishes.', 'Leave for 48 hours (2 days).', 'Measure the angle of each shoot from the vertical and the length of each shoot.', 'Calculate the mean angle and mean length for each dish.'],
  table: { xLabel: 'Light condition', yLabel: 'Mean angle of shoot tip from vertical (° towards the light / ° upwards)', yShort: 'Mean angle', unit: '°', dp: 1 },
  minReadings: 6,
  experiment(el, record, { st }) {
    let cond = 'left';
    const labels = { left: 'Light from one side', uniform: 'All-round light', dark: 'Darkness', side: 'On its side, in darkness' };
    const view = h('div', { class: 'appar dish' });
    const out = h('p', { class: 'reading', 'aria-live': 'polite' });
    const show = (res) => {
      const W = 380, H = 160;
      const paths = res ? res.map((r, i) => { const pts = organPoints(r.organ, 0, 0); return `<path d="${pts.map((p, k) => (k ? 'L' : 'M') + (60 + i * 31 + p.x * 4.5).toFixed(1) + ',' + (140 - p.y * 4.5).toFixed(1)).join(' ')}" stroke="${cond === 'dark' || cond === 'side' ? '#d9d27a' : '#3f8f35'}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`; }).join('') : '';
      view.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:520px" role="img" aria-label="${labels[cond]}: ${res ? res.length + ' seedlings after 48 hours' : 'seedlings before growth'}"><rect x="0" y="140" width="${W}" height="20" fill="#e9e3d0"/>${cond === 'left' ? '<g transform="translate(6,30)"><circle r="9" fill="#ffd54a"/><text x="14" y="4" font-size="9" fill="currentColor">light</text></g>' : ''}${cond === 'uniform' ? '<rect x="0" y="0" width="380" height="6" fill="#ffd54a"/>' : ''}${cond === 'dark' || cond === 'side' ? '<rect x="0" y="0" width="380" height="140" fill="#22252a" opacity=".12"/>' : ''}${paths}</svg>`;
    };
    show(null);
    const run = h('button', { class: 'btn primary', onclick: async () => {
      run.disabled = true; out.textContent = 'Growing for 48 hours (accelerated)…'; await wait(500);
      const res = growSeedlings(cond, 10, Math.floor(Math.random() * 1e6));
      show(res);
      const m = mean(res.map(r => r.bend)), L = mean(res.map(r => r.length));
      record(labels[cond], +m.toFixed(1), { length: L });
      out.textContent = `${labels[cond]}: mean angle ${m.toFixed(1)}° ${cond === 'side' ? 'above horizontal' : '(positive = towards the left/light)'}, mean shoot length ${L.toFixed(1)} mm. Dark-grown shoots are longer and yellow (etiolated).`;
      run.disabled = false;
    } }, 'Grow 10 seedlings for 48 hours');
    el.append(view, select({ label: 'Condition', value: cond, options: Object.entries(labels), onChange: v => { cond = v; show(null); } }),
      h('p', { class: 'hint' }, 'Run at least two dishes for each of the first three conditions. Each dish gives one mean of 10 seedlings. Growth is shown speeded up; tropisms take hours to days.'), run, out);
  },
  calc: [
    { question: r => { const row = r.find(x => x.x === 'Light from one side'); return `The mean angles for dishes lit from one side were ${row ? row.values.map(v => fmt(v)).join(', ') : '(no data yet)'}. Calculate the overall mean angle.`; }, answer: r => { const row = r.find(x => x.x === 'Light from one side'); return row ? mean(row.values) : NaN; }, tol: 0.15, unit: '°', working: (r, s, a) => `Overall mean = ${fmt(a, 1)}°.` },
    { question: () => 'A shoot grew from 3.0 mm to 22.5 mm in 48 hours. Calculate its mean growth rate in mm per hour.', answer: () => 19.5 / 48, tol: 0.006, unit: 'mm/h', working: () => '(22.5 − 3.0) ÷ 48 = 0.41 mm/h (to 2 s.f.).' }
  ],
  graph: { categorical: true, title: 'Mean shoot angle in each condition', yLabel: 'Mean angle (°)' },
  conclusion: { question: 'Which conclusion is best supported?', options: ['Shoots lit from one side bent towards the light; shoots in all-round light or darkness grew approximately straight, so one-sided light causes the bending (positive phototropism).', 'All seedlings bent by the same amount.', 'Light makes shoots grow longer, so dark-grown shoots are shortest.', 'Light pushes the shoot over.'], best: 0, explain: 'The controls (all-round light, darkness) show that bending is caused by unilateral light. Dark-grown shoots are actually longer (etiolation).' },
  evaluation: { options: [
    { text: 'Using 10 seedlings per dish and calculating a mean reduces the effect of variation between individual seedlings.', valid: true, why: 'Valid.' },
    { text: 'Measuring angles with a protractor on tiny, curved shoots is difficult; photographing and measuring on screen would be more precise.', valid: true, why: 'Valid: improves resolution of measurement.' },
    { text: 'Light leaking into the “dark” box would make the control invalid.', valid: true, why: 'Valid: the control must be completely dark.' },
    { text: 'The dish in all-round light is not needed.', valid: false, why: 'Incorrect: it is the control showing that bending needs one-sided light.' },
    { text: 'Different volumes of water in each dish do not matter.', valid: false, why: 'Incorrect: water affects growth, so it is a control variable.' }
  ] },
  keyPoints: ['Positive phototropism: shoots grow towards light.', 'Auxin collects on the shaded side; shaded cells elongate more.', 'Controls in all-round light or darkness show the effect is caused by directional light.', 'Dark-grown shoots are long, thin and yellow (etiolated).']
};

/* ───────────── Investigation 3: potometer */
export const POT_FACTORS = {
  wind: { label: 'Air movement (fan speed, m/s)', xs: [0, 1, 2, 3, 4], key: 'wind', unit: 'm/s' },
  temp: { label: 'Temperature (°C)', xs: [10, 15, 20, 25, 30], key: 'temp', unit: '°C' },
  humidity: { label: 'Relative humidity (%)', xs: [20, 40, 60, 80, 95], key: 'humidity', unit: '%' },
  light: { label: 'Light intensity (relative)', xs: [0, 10, 25, 50, 100], key: 'light', unit: '' }
};
export function potometerReading(env) {
  const ap = stomatalTarget(env, 0.95);
  return transpirationRate(env, ap) * 0.1;  // mm of capillary per minute
}
const POT = {
  id: 'potometer', title: 'Investigation 3 — Measuring transpiration with a potometer', spec: ['4.2.3.2'],
  objective: 'Investigate how an environmental factor affects the rate of water uptake by a leafy shoot (used to estimate the rate of transpiration).',
  background: 'A bubble potometer measures how quickly a cut shoot takes up water. Most of the water taken up is lost by transpiration, so uptake estimates transpiration.',
  equipment: ['Leafy shoot cut under water', 'Bubble potometer with capillary tube and scale', 'Reservoir with tap to reset the bubble', 'Fan, lamp, heater or plastic bag (to change conditions)', 'Stopwatch'],
  safety: ['Cut the shoot away from your body.', 'Keep water away from electrical equipment.'],
  prediction: { question: 'Choose the factor you will change, then predict. For air movement: as fan speed increases, water uptake will…', options: ['increase, because water vapour is removed from around the leaf, keeping the concentration gradient steep', 'decrease, because wind closes stomata', 'stay the same', 'increase, because wind pushes water into the leaf'], best: 0, explain: 'Air movement thins the layer of humid air around the leaf. The effect becomes smaller at high speeds.' },
  variables: { 'The factor you change (e.g. air movement)': 'IV', 'Distance the bubble moves in 5 minutes': 'DV', 'Same shoot / leaf area': 'CV', 'Other environmental conditions': 'CV', 'Time for each reading': 'CV' },
  method: ['Cut the shoot under water and fit it into the potometer under water so no air enters.', 'Seal the joints with petroleum jelly and dry the leaves.', 'Set the condition (e.g. fan speed) and leave the shoot to adjust for 5 minutes.', 'Record the distance the bubble moves in 5 minutes.', 'Open the reservoir tap to return the bubble to the start.', 'Repeat three times, then change the condition.'],
  table: { xLabel: 'Condition', yLabel: 'Distance bubble moved in 5 min', yShort: 'Distance', unit: 'mm', dp: 0 },
  minReadings: 9,
  experiment(el, record, { st }) {
    const noise = noiseGen(Date.now() & 0xfff);
    let factor = 'wind', x = 0, pos = 0;
    const view = h('div', { class: 'appar' });
    const draw = () => { view.innerHTML = `<svg viewBox="0 0 420 150" width="100%" style="max-width:520px" role="img" aria-label="Potometer: leafy shoot in a tube connected to a horizontal capillary tube; the air bubble is at ${pos.toFixed(0)} mm on the scale."><path d="M70,20 q-25,-10 -40,0 q20,15 40,0 M70,30 q25,-12 40,0 q-20,15 -40,0 M70,48 q-25,-10 -40,2 q20,14 40,-2" fill="#5fae4a"/><rect x="67" y="18" width="6" height="70" fill="#4a8a30"/><rect x="60" y="80" width="20" height="40" fill="#e6f6ff" stroke="#4f86a6"/><rect x="80" y="110" width="300" height="8" fill="#e6f6ff" stroke="#4f86a6"/><rect x="200" y="80" width="18" height="30" fill="#e6f6ff" stroke="#4f86a6"/><text x="209" y="76" font-size="8" text-anchor="middle" fill="currentColor">reservoir + tap</text>${Array.from({ length: 11 }, (_, k) => `<line x1="${370 - k * 28}" y1="118" x2="${370 - k * 28}" y2="124" stroke="#555"/><text x="${370 - k * 28}" y="134" font-size="7" text-anchor="middle" fill="currentColor">${k * 10}</text>`).join('')}<rect x="${Math.max(82, 366 - pos * 2.8)}" y="111" width="7" height="6" rx="3" fill="#fff" stroke="#333"/><text x="230" y="148" font-size="8" text-anchor="middle" fill="currentColor">scale (mm) — bubble moves towards the shoot</text></svg>`; };
    draw();
    const out = h('p', { class: 'reading', 'aria-live': 'polite' });
    const xs = h('div');
    const setX = () => { xs.replaceChildren(select({ label: 'Set ' + POT_FACTORS[factor].label, value: x, options: POT_FACTORS[factor].xs.map(v => [v, v + ' ' + POT_FACTORS[factor].unit]), onChange: v => x = +v })); };
    const fs = select({ label: 'Factor to investigate (independent variable)', value: factor, options: Object.entries(POT_FACTORS).map(([k, f]) => [k, f.label]), onChange: v => {
      if (st.readings.length && !confirm('Changing the factor clears your readings. Continue?')) { fs.input.value = factor; return; }
      factor = v; st.readings.length = 0; x = POT_FACTORS[v].xs[0]; setX(); table.title = POT_FACTORS[v].label; POT.table.xLabel = POT_FACTORS[v].label; POT.graph.xLabel = POT_FACTORS[v].label; } });
    const table = {};
    x = POT_FACTORS[factor].xs[0]; setX();
    const run = h('button', { class: 'btn primary', onclick: async () => {
      run.disabled = true; pos = 0;
      const env = { ...DEFAULT_ENV, [POT_FACTORS[factor].key]: x };
      const rate = potometerReading(env);
      const dist = Math.max(0, rate * 5 * (1 + noise(0.07)));
      for (let k = 1; k <= 10; k++) { pos = dist * k / 10; draw(); await wait(120); }
      record(x, Math.round(dist));
      out.textContent = `${POT_FACTORS[factor].label} = ${x}: bubble moved ${Math.round(dist)} mm in 5 minutes. Use the tap to reset before the next reading.`;
      run.disabled = false;
    } }, 'Time 5 minutes');
    const reset = h('button', { class: 'btn ghost', onclick: () => { pos = 0; draw(); out.textContent = 'Reservoir tap opened: bubble returned to zero.'; } }, 'Open tap: reset bubble');
    el.append(view, fs, xs, h('p', { class: 'hint' }, 'Other conditions are held at: 22 °C, 55% humidity, light 60, air movement 1 m/s (except the one you change).'), h('div', { class: 'row' }, run, reset), out);
  },
  calc: [
    { question: r => `Calculate the mean rate of water uptake in mm per minute for the condition ${r[0]?.x} (mean distance ${fmt(r[0]?.mean, 1)} mm in 5 minutes).`, answer: r => r[0] ? r[0].mean / 5 : NaN, tol: 0.06, unit: 'mm/min', working: (r, s, a) => `Rate = distance ÷ time = ${fmt(r[0].mean, 1)} ÷ 5 = ${fmt(a, 2)} mm/min.` },
    { question: r => `HT: the capillary has a radius of 0.5 mm. Calculate the volume of water taken up per minute for ${r[r.length - 1]?.x} (mean ${fmt(r[r.length - 1]?.mean, 1)} mm in 5 min). Use π = 3.14.`, answer: r => r.length ? 3.14 * 0.25 * r[r.length - 1].mean / 5 : NaN, tol: undefined, unit: 'mm³/min', working: (r, s, a) => `Volume = πr² × distance = 3.14 × 0.5² × ${fmt(r[r.length - 1].mean, 1)} = ${fmt(a * 5, 1)} mm³ in 5 min → ${fmt(a, 2)} mm³/min.` }
  ],
  graph: { title: 'Rate of water uptake', xLabel: 'Air movement (fan speed, m/s)', yLabel: 'Mean distance bubble moved in 5 min (mm)', curve: true, hint: 'Many factors give a curve, not a straight line: e.g. extra air movement has less effect at high speeds.' },
  conclusion: { question: 'Which statement best describes how to use your potometer results?', options: ['Water uptake changed with the factor; uptake is used to estimate transpiration, but not all water taken up is transpired.', 'The potometer measures the exact volume of water vapour lost by the leaves.', 'The results show that transpiration is independent of environmental conditions.', 'The potometer measures the rate of photosynthesis.'], best: 0, explain: 'A potometer measures uptake. A small amount of water is used in photosynthesis or kept in cells, so uptake only estimates transpiration.' },
  evaluation: { options: [
    { text: 'Air leaks or bubbles in the shoot would reduce water uptake, so the shoot must be cut and fitted under water.', valid: true, why: 'Valid.' },
    { text: 'Leaving the shoot to adjust after changing the condition makes the readings more valid.', valid: true, why: 'Valid: stomata take minutes to respond.' },
    { text: 'Water uptake equals transpiration exactly.', valid: false, why: 'Incorrect: some water is used by the plant.' },
    { text: 'Using a different shoot for each condition would make the comparison more valid.', valid: false, why: 'Incorrect: leaf area would change; use the same shoot.' },
    { text: 'Changing temperature may also change humidity, so it is hard to change only one variable.', valid: true, why: 'Valid: an honest limitation.' }
  ] },
  keyPoints: ['Factors: temperature, humidity, air movement and light intensity.', 'Rate = distance moved ÷ time (or volume ÷ time).', 'A potometer measures water uptake, which estimates transpiration.']
};

/* ───────────── Investigation 4: stomatal density */
export const FOV_AREA = Math.PI * 0.2 * 0.2; // field of view diameter 0.4 mm at ×400
const STOMATA_TRUE = { 'Lower surface': 230, 'Upper surface': 70 }; // per mm², representative tomato values (illustrative)
export function stomataField(surface, seed) {
  const noise = noiseGen(seed);
  const expected = STOMATA_TRUE[surface] * FOV_AREA;
  const n = Math.max(1, Math.round(expected + noise(Math.sqrt(expected))));
  let s = seed >>> 0; const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const pts = [];
  let guard = 0;
  while (pts.length < n && guard++ < 5000) {
    const a = r() * Math.PI * 2, rad = Math.sqrt(r()) * 0.9;
    const p = { x: Math.cos(a) * rad, y: Math.sin(a) * rad, rot: r() * Math.PI };
    if (pts.every(q => Math.hypot(q.x - p.x, q.y - p.y) > 0.17)) pts.push(p);
  }
  return pts;
}
const STOMATA = {
  id: 'stomata', title: 'Investigation 4 — Stomatal density on upper and lower leaf surfaces', spec: ['4.2.3.1', '4.2.3.2', '4.1.1.5'],
  objective: 'Compare the number of stomata per mm² on the upper and lower surfaces of a leaf.',
  background: 'Paint clear nail varnish on the leaf, peel it off with sticky tape and view the impression under a microscope at ×400. Count the stomata in the circular field of view (diameter 0.4 mm).',
  equipment: ['Leaves (same plant)', 'Clear nail varnish and clear sticky tape', 'Microscope slides', 'Light microscope (×400)', 'Stage micrometer to measure the field of view'],
  safety: ['Use nail varnish in a ventilated room; it is flammable.', 'Carry microscopes with two hands.'],
  prediction: { question: 'Compared with the upper surface, the lower surface of a tomato leaf will have…', options: ['more stomata per mm², because the lower surface is cooler and shaded, so less water is lost', 'fewer stomata per mm²', 'the same number', 'no stomata at all'], best: 0, explain: 'Many plants have most stomata on the lower surface, reducing water loss while still allowing gas exchange.' },
  variables: { 'Leaf surface (upper or lower)': 'IV', 'Number of stomata per mm²': 'DV', 'Same plant and leaf age': 'CV', 'Same magnification / field of view': 'CV', 'Number of fields counted': 'CV' },
  method: ['Paint a thin layer of clear nail varnish on an area of the leaf surface and let it dry.', 'Press clear sticky tape onto the varnish and peel off the impression.', 'Stick the impression onto a microscope slide.', 'View at ×400 and count the stomata in the field of view.', 'Count at least three different fields and calculate a mean.', 'Calculate stomatal density = mean count ÷ area of the field of view.'],
  table: { xLabel: 'Leaf surface', yLabel: 'Stomatal density', yShort: 'Density', unit: 'stomata per mm²', dp: 0 },
  minReadings: 6,
  experiment(el, record) {
    let surface = 'Lower surface', field = null, marks = new Set(), seed = 1;
    const cv = h('canvas', { width: 360, height: 360, class: 'micro', tabindex: '0', role: 'img', 'aria-label': 'Microscope field of view. Click or tap each stoma to mark it.' });
    const count = h('p', { class: 'reading', 'aria-live': 'polite' });
    const newField = () => { seed = Math.floor(Math.random() * 1e9); field = stomataField(surface, seed); marks = new Set(); draw(); count.textContent = 'New field of view. Click each stoma to count it (or use “Count for me”).'; };
    function draw() {
      const c = cv.getContext('2d'); const W = 360, R = 170;
      c.clearRect(0, 0, W, W); c.save(); c.beginPath(); c.arc(W / 2, W / 2, R, 0, Math.PI * 2); c.clip();
      c.fillStyle = '#e8eedb'; c.fillRect(0, 0, W, W);
      let s = seed; const r = () => (s = (s * 1103515245 + 12345) >>> 0) / 4294967296;
      c.strokeStyle = 'rgba(70,90,60,.45)'; c.lineWidth = 1.3;
      for (let k = 0; k < 70; k++) { const x = r() * W, y = r() * W; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 4; j++) c.quadraticCurveTo(x + (r() - .5) * 60, y + (r() - .5) * 60, x + (r() - .5) * 70, y + (r() - .5) * 70); c.stroke(); }
      field.forEach((p, i) => {
        const x = W / 2 + p.x * R, y = W / 2 + p.y * R;
        c.save(); c.translate(x, y); c.rotate(p.rot);
        c.fillStyle = '#9cc27e'; c.strokeStyle = '#4b6b38'; c.lineWidth = 1.2;
        c.beginPath(); c.ellipse(0, -4.5, 13, 5, 0, 0, Math.PI * 2); c.fill(); c.stroke();
        c.beginPath(); c.ellipse(0, 4.5, 13, 5, 0, 0, Math.PI * 2); c.fill(); c.stroke();
        c.fillStyle = '#3a4a30'; c.beginPath(); c.ellipse(0, 0, 8, 1.6, 0, 0, Math.PI * 2); c.fill();
        c.restore();
        if (marks.has(i)) { c.strokeStyle = '#c2185b'; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, 17, 0, Math.PI * 2); c.stroke(); c.fillStyle = '#c2185b'; c.font = 'bold 11px sans-serif'; c.fillText('✓', x + 12, y - 12); }
      });
      c.restore(); c.strokeStyle = '#333'; c.lineWidth = 4; c.beginPath(); c.arc(W / 2, W / 2, R, 0, Math.PI * 2); c.stroke();
      count.textContent = `Marked: ${marks.size} stomata.`;
    }
    cv.addEventListener('click', e => {
      const b = cv.getBoundingClientRect(); const sx = 360 / b.width;
      const x = (e.clientX - b.left) * sx, y = (e.clientY - b.top) * sx;
      field.forEach((p, i) => { if (Math.hypot(180 + p.x * 170 - x, 180 + p.y * 170 - y) < 18) marks.has(i) ? marks.delete(i) : marks.add(i); });
      draw();
    });
    const rec = (n) => { const d = n / FOV_AREA; record(surface, Math.round(d), { count: n }); count.textContent = `Recorded ${n} stomata in a field of area ${FOV_AREA.toFixed(3)} mm² → density ${Math.round(d)} per mm².`; };
    el.append(select({ label: 'Leaf surface', value: surface, options: [['Lower surface', 'Lower surface'], ['Upper surface', 'Upper surface']], onChange: v => { surface = v; newField(); } }), cv, count,
      h('div', { class: 'row' },
        h('button', { class: 'btn primary', onclick: () => { rec(marks.size); newField(); } }, 'Record my count and move to a new field'),
        h('button', { class: 'btn ghost', onclick: () => { rec(field.length); newField(); } }, 'Count for me and record'),
        h('button', { class: 'btn ghost', onclick: newField }, 'New field')),
      h('p', { class: 'hint' }, `Field of view diameter = 0.4 mm, so area = π × 0.2² = ${FOV_AREA.toFixed(3)} mm². Count stomata cut by the edge on only half of the circle to avoid bias. Keyboard users can use “Count for me”.`));
    newField();
  },
  calc: [
    { question: () => 'The field of view at ×400 has a diameter of 0.4 mm. Calculate its area in mm². Use π = 3.14 and give 3 decimal places.', answer: () => 3.14 * 0.04, tol: 0.0015, unit: 'mm²', working: () => 'Area = πr² = 3.14 × 0.2² = 0.126 mm².' },
    { question: r => { const row = r.find(x => x.x === 'Lower surface'); return `Your mean lower-surface density is ${fmt(row?.mean, 0)} per mm² and the upper is ${fmt(r.find(x => x.x === 'Upper surface')?.mean, 0)} per mm². Calculate the ratio lower : upper, as x : 1, to 1 decimal place.`; }, answer: r => { const a = r.find(x => x.x === 'Lower surface'), b = r.find(x => x.x === 'Upper surface'); return a && b ? a.mean / b.mean : NaN; }, tol: 0.06, unit: ': 1', working: (r, s, a) => `Ratio = lower ÷ upper = ${fmt(a, 1)} : 1.` },
    { question: () => 'A stoma is 30 µm long. In a drawing it measures 12 mm. Calculate the magnification of the drawing.', answer: () => 400, tol: 1, unit: '×', working: () => 'Magnification = image size ÷ real size = 12 000 µm ÷ 30 µm = ×400.' }
  ],
  graph: { categorical: true, title: 'Stomatal density', yLabel: 'Mean stomata per mm²' },
  conclusion: { question: 'Which conclusion is supported?', options: ['The lower surface has a higher stomatal density than the upper surface, which reduces water loss because the lower surface is shaded and cooler.', 'Both surfaces have the same density.', 'The upper surface has more stomata to let light in.', 'Stomata are only found on the upper surface.'], best: 0, explain: 'Having most stomata on the lower surface allows gas exchange while reducing water loss by transpiration.' },
  evaluation: { options: [
    { text: 'Counting several fields from different parts of the leaf gives a more representative mean.', valid: true, why: 'Valid: stomata are not evenly spread.' },
    { text: 'Stomata partly in the field of view could be counted twice or missed; a rule for edges improves accuracy.', valid: true, why: 'Valid.' },
    { text: 'Leaves of different ages or from different positions might have different densities.', valid: true, why: 'Valid: control leaf age and position.' },
    { text: 'Using a higher magnification always gives a more accurate density.', valid: false, why: 'Not necessarily: the field becomes smaller, so fewer stomata are counted.' }
  ] },
  keyPoints: ['Stomata are found mainly on the lower surface of many leaves.', 'Density = mean count ÷ area of field of view.', 'Area of a circle = πr².']
};

/* ───────────── Investigation 5: interacting limiting factors (HT) */
export function limitingRate({ light, co2, temp }) {
  const t = photosynthesisTerms({ light, co2, temp, species: SPECIES.tomato });
  return t.gross;
}
const LIMIT = {
  id: 'limiting', title: 'Investigation 5 — Interacting limiting factors (Higher Tier)', spec: ['4.4.1.2'], levelTag: 'Higher Tier',
  objective: 'Investigate how light intensity and carbon dioxide concentration interact to limit the rate of photosynthesis.',
  background: 'Leaf discs in a sealed chamber with an oxygen sensor. You can set light intensity, CO₂ concentration and temperature. Plot rate against light intensity for two or three CO₂ concentrations on the same axes.',
  equipment: ['Leaf discs (same leaf)', 'Sealed chamber with oxygen sensor and data logger', 'Variable-intensity LED panel (light meter)', 'CO₂ supply', 'Water bath'],
  safety: ['Use the cork borer carefully, cutting onto a tile.', 'Keep water away from electrical equipment.'],
  prediction: { question: 'At high light intensity, increasing CO₂ from 400 ppm to 1000 ppm will…', options: ['increase the maximum rate, because CO₂ was limiting at high light', 'have no effect at any light intensity', 'decrease the rate', 'increase the rate most at very low light'], best: 0, explain: 'At low light, light limits; at high light, CO₂ becomes limiting, so extra CO₂ raises the plateau.' },
  variables: { 'Light intensity': 'IV', 'CO₂ concentration (second independent variable)': 'IV', 'Rate of oxygen production': 'DV', 'Temperature': 'CV', 'Leaf disc size and number': 'CV' },
  method: ['Cut leaf discs from the same leaf and place them in the chamber.', 'Set the CO₂ concentration and temperature.', 'Set a light intensity and allow 5 minutes to acclimatise.', 'Record the rate of oxygen production from the sensor.', 'Repeat for at least six light intensities.', 'Change the CO₂ concentration and repeat the series.'],
  table: { seriesLabel: 'CO₂ (ppm) / temp', xLabel: 'Light intensity (relative)', yLabel: 'Rate of O₂ production (arbitrary units)', yShort: 'Rate', unit: 'a.u.', dp: 1 },
  minReadings: 10,
  experiment(el, record) {
    const noise = noiseGen(Date.now() & 0xffff);
    let light = 20, co2 = 400, temp = 25;
    const out = h('p', { class: 'reading', 'aria-live': 'polite' });
    const sens = h('div', { class: 'sensor', role: 'img', 'aria-label': 'Oxygen sensor display' }, '— a.u.');
    el.append(h('div', { class: 'appar-row' }, sens),
      slider({ label: 'Light intensity', min: 0, max: 100, step: 10, value: light, onInput: v => light = v }),
      select({ label: 'CO₂ concentration', value: co2, options: [[400, '400 ppm (0.04%, air)'], [1000, '1000 ppm (0.10%)'], [200, '200 ppm (0.02%)']], onChange: v => co2 = +v }),
      select({ label: 'Temperature', value: temp, options: [[15, '15 °C'], [25, '25 °C'], [35, '35 °C']], onChange: v => temp = +v }),
      h('button', { class: 'btn primary', onclick: () => {
        const r = limitingRate({ light, co2, temp }) * (1 + noise(0.04));
        sens.textContent = r.toFixed(1) + ' a.u.';
        record(light, +r.toFixed(1), { series: `${co2} ppm, ${temp} °C` });
        out.textContent = `Light ${light}, ${co2} ppm CO₂, ${temp} °C: rate ${r.toFixed(1)} a.u.`;
      } }, 'Record rate'),
      h('p', { class: 'hint' }, 'Collect a full light series (0–100) at 400 ppm, then at 1000 ppm, keeping temperature at 25 °C. Then try 15 °C. Each series appears as a separate line.'), out);
  },
  calc: [
    { question: r => { const hi = Math.max(...r.map(x => +x.x)); const a = r.find(x => +x.x === hi && x.series.startsWith('400')), b = r.find(x => +x.x === hi && x.series.startsWith('1000')); return `At light ${hi}, the rate was ${fmt(a?.mean)} at 400 ppm and ${fmt(b?.mean)} at 1000 ppm. Calculate the percentage increase.`; }, answer: r => { const hi = Math.max(...r.map(x => +x.x)); const a = r.find(x => +x.x === hi && x.series.startsWith('400')), b = r.find(x => +x.x === hi && x.series.startsWith('1000')); return a && b ? (b.mean - a.mean) / a.mean * 100 : NaN; }, tol: 1.5, unit: '%', working: (r, s, a) => `% increase = (new − original) ÷ original × 100 = ${fmt(a, 0)}%.` }
  ],
  graph: { title: 'Rate against light intensity at different CO₂ concentrations', xLabel: 'Light intensity (relative)', yLabel: 'Rate of O₂ production (a.u.)', curve: true, hint: 'Where the lines overlap, light is limiting. Where a line levels off but a higher-CO₂ line is above it, CO₂ is limiting.' },
  conclusion: { question: 'Which analysis is correct (Higher Tier)?', options: ['At low light the curves overlap, so light is limiting; at high light the 1000 ppm curve plateaus higher, so CO₂ was limiting the 400 ppm curve. When both plateau, temperature or chlorophyll may limit.', 'CO₂ is limiting at all light intensities.', 'Light is limiting at all light intensities.', 'The two factors do not interact.'], best: 0, explain: 'This is the Higher Tier interaction of limiting factors.' },
  evaluation: { options: [
    { text: 'Temperature was kept constant within each series, so differences are due to light and CO₂.', valid: true, why: 'Valid.' },
    { text: 'The light meter readings close to the panel may not be uniform across all leaf discs.', valid: true, why: 'Valid: a limitation.' },
    { text: 'A plateau proves the leaf has run out of chlorophyll.', valid: false, why: 'Incorrect: a plateau means another factor is limiting.' }
  ] },
  keyPoints: ['HT: factors interact — any one may be limiting.', 'Overlapping curves → the shared factor (light) limits.', 'A higher plateau with more CO₂ → CO₂ was limiting.']
};

/* ───────────── Investigation 6: greenhouse optimisation (HT economics) */
const GH = {
  id: 'greenhouseInv', title: 'Investigation 6 — Greenhouse optimisation (Higher Tier economics)', spec: ['4.4.1.2'], levelTag: 'Higher Tier',
  objective: 'Use data from a model greenhouse to find the carbon dioxide concentration that gives the most profit in winter and in summer.',
  background: 'Each trial simulates one week in a 1000 m² tomato bay. Heating is set to 20 °C. Profit = value of tomatoes − cost of heating, lighting and CO₂. Prices are illustrative.',
  equipment: ['Greenhouse model (simulation)', 'Spreadsheet of costs and prices'],
  safety: ['Real CO₂ enrichment: greenhouse workers must not be exposed to high CO₂ concentrations; burners must be maintained to avoid carbon monoxide.'],
  prediction: { question: 'Increasing CO₂ enrichment will…', options: ['increase profit up to a point, then profit falls as extra cost outweighs extra yield — and enrichment is worth less when light is limiting (winter)', 'always increase profit', 'never increase profit', 'have the same effect in winter and summer'], best: 0, explain: 'Diminishing returns: once CO₂ is no longer limiting, extra CO₂ only adds cost.' },
  variables: { 'CO₂ concentration': 'IV', 'Season (second independent variable)': 'IV', 'Weekly profit': 'DV', 'Heating set-point': 'CV', 'Ventilation and lighting settings': 'CV' },
  method: ['Choose the season.', 'Set heating to 20 °C, lighting off, vents 20%.', 'Set the CO₂ concentration.', 'Run the model for one week and record the profit.', 'Repeat for each CO₂ concentration (weather varies from week to week, so repeat each).', 'Repeat for the other season and compare.'],
  table: { seriesLabel: 'Season', xLabel: 'CO₂ (ppm)', yLabel: 'Weekly profit', yShort: 'Profit', unit: '£', dp: 0 },
  minReadings: 8,
  experiment(el, record) {
    const noise = noiseGen(Date.now() & 0xffff);
    let season = 'winter', co2 = 400;
    const out = h('p', { class: 'reading', 'aria-live': 'polite' });
    el.append(select({ label: 'Season', value: season, options: [['winter', SEASONS.winter.label], ['summer', SEASONS.summer.label]], onChange: v => season = v }),
      select({ label: 'CO₂ target', value: co2, options: [400, 600, 800, 1000, 1200, 1500].map(v => [v, v + ' ppm']), onChange: v => co2 = +v }),
      h('button', { class: 'btn primary', onclick: () => {
        const w = greenhouseWeek({ season, lighting: 0, heating: 20, co2, ventilation: season === 'summer' ? 0.35 : 0.1 });
        const weather = 1 + noise(0.04);
        const profit = w.revenue * weather - w.costs;
        record(co2, Math.round(profit), { series: season });
        out.textContent = `${SEASONS[season].label}, ${co2} ppm: yield ${Math.round(w.yieldKg * weather)} kg, income £${Math.round(w.revenue * weather)}, costs £${Math.round(w.costs)} (CO₂ £${Math.round(w.co2Cost)}, heating £${Math.round(w.heatingCost)}) → profit £${Math.round(profit)}.`;
      } }, 'Run one week'), out);
  },
  calc: [
    { question: r => { const a = r.find(x => x.series === 'winter' && +x.x === 400), b = r.find(x => x.series === 'winter' && +x.x === 1000); return `Winter: profit at 400 ppm = £${fmt(a?.mean, 0)}, at 1000 ppm = £${fmt(b?.mean, 0)}. Calculate the change in profit (£) from enriching to 1000 ppm.`; }, answer: r => { const a = r.find(x => x.series === 'winter' && +x.x === 400), b = r.find(x => x.series === 'winter' && +x.x === 1000); return a && b ? b.mean - a.mean : NaN; }, tol: 2, unit: '£', working: (r, s, a) => `Change = £${fmt(a, 0)}. A negative value means enrichment loses money.` }
  ],
  graph: { title: 'Weekly profit against CO₂ concentration', xLabel: 'CO₂ concentration (ppm)', yLabel: 'Weekly profit (£)', curve: true, xMin: 300 },
  conclusion: { question: 'Which conclusion is best supported?', options: ['CO₂ enrichment increases profit in summer up to an optimum, but gives little benefit in winter because light is the main limiting factor.', 'The highest CO₂ concentration always gives the highest profit.', 'CO₂ enrichment works best in winter.', 'Profit does not depend on costs.'], best: 0, explain: 'Adding a factor that is not limiting increases cost without increasing yield (HT greenhouse economics).' },
  evaluation: { options: [
    { text: 'The prices and costs are assumptions; real growers would use current energy prices.', valid: true, why: 'Valid.' },
    { text: 'Weather varies, so repeat weeks are needed to compare settings fairly.', valid: true, why: 'Valid.' },
    { text: 'Profit only depends on the rate of photosynthesis.', valid: false, why: 'Incorrect: costs matter as much as yield.' }
  ] },
  keyPoints: ['HT: growers balance the cost of heat, light and CO₂ against the value of extra yield.', 'Enrichment is only cost-effective when that factor is limiting.']
};

export const INVESTIGATIONS = { rp6: RP6, rp8: RP8, potometer: POT, stomata: STOMATA, limiting: LIMIT, greenhouseInv: GH };
export function openInvestigation(id, app) { return runInvestigation(INVESTIGATIONS[id], app); }
