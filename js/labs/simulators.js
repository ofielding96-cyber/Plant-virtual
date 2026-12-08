/** Live simulators driven by the shared living-plant model (js/sim/plantModel.js). */
import { h, slider, select, checkbox, fmt, table } from '../ui/dom.js';
import { graphFigure } from '../ui/graph.js';
import { photosynthesisTerms, limitingFactors, respirationRate, transpirationRate, stomatalTarget, vpd, SPECIES, DEFAULT_ENV, daylight, allocate, DEFAULT_SINKS, inverseSquare, describe, enzymeFactor } from '../sim/plantModel.js';
import { greenhouseWeek, SEASONS, PRICES } from '../sim/greenhouse.js';
import { createOrgan, growOrgan, tipAngle, organLength } from '../sim/tropism.js';
import { gasExchange } from '../sim/plantModel.js';
import { guardShape, poreWidthUm, STOMA_STATES } from '../sim/guardCell.js';

const SUBSTANCES = [
  { id: 'water', name: 'Water (H₂O)', path: 'Soil → root hair (osmosis) → cortex → xylem → leaf mesophyll → evaporates → vapour diffuses out of stomata', rate: r => `uptake ${fmt(r.uptake)} · transpiration ${fmt(r.transp)}` },
  { id: 'nitrate', name: 'Nitrate (NO₃⁻)', path: 'Soil water → root hair (active transport) → xylem → leaves → amino acids → proteins', rate: (r, s) => `plant N status ${Math.round(s.nStatus * 100)}%` },
  { id: 'magnesium', name: 'Magnesium (Mg²⁺)', path: 'Soil water → root hair (active transport) → xylem → leaves → chlorophyll', rate: (r, s) => `chlorophyll ${Math.round(s.chlorophyll * 100)}%` },
  { id: 'co2', name: 'Carbon dioxide (CO₂)', path: 'Air → stomata → air spaces → dissolves on mesophyll cells → chloroplast (photosynthesis); also released by respiration', rate: r => `net uptake ${fmt(r.net)}` },
  { id: 'o2', name: 'Oxygen (O₂)', path: 'Made in chloroplasts → air spaces → out of stomata; used by mitochondria in respiration', rate: r => `net release ${fmt(r.net)}` },
  { id: 'glucose', name: 'Glucose (C₆H₁₂O₆)', path: 'Made in chloroplasts → respiration, starch, cellulose, fats/oils, amino acids → converted to sucrose for transport', rate: (r, s) => `leaf sugar pool ${fmt(s.sugar)} · starch ${fmt(s.starch)}` },
  { id: 'sucrose', name: 'Sucrose (C₁₂H₂₂O₁₁)', path: 'Leaf (source) → phloem (translocation, up or down) → root tips, shoot tip, fruit, seeds (sinks)', rate: r => `export ${fmt(r.exportRate, 2)}` }
];

export const SIMULATORS = {
  simulator: { title: 'Living plant simulator and substance tracker', spec: ['4.2.3.2', '4.4.1.2', '4.4.2.1', '4.3.3.1'], render: app => {
    const sim = app.sim;
    const controls = [
      ['light', 'Light intensity', 0, 100, 1, ''], ['co2', 'CO₂ concentration', 200, 1500, 10, 'ppm'], ['temp', 'Temperature', 0, 45, 1, '°C'],
      ['humidity', 'Humidity', 10, 100, 1, '%'], ['wind', 'Air movement', 0, 6, 0.1, 'm/s'], ['soilMoisture', 'Soil water', 5, 100, 1, '%'],
      ['nitrate', 'Nitrate in soil', 0, 100, 1, '%'], ['magnesium', 'Magnesium in soil', 0, 100, 1, '%']
    ].map(([k, l, a, b, s, u]) => slider({ label: l, min: a, max: b, step: s, value: sim.env[k], unit: u, onInput: v => sim.set(k, v) }));
    const dc = checkbox({ label: 'Day–night cycle (24 h)', checked: sim.env.dayCycle, onChange: v => sim.set('dayCycle', v) });
    const speed = select({ label: 'Simulation speed', value: sim.speed, options: [[1, '1 min per second'], [10, '10 min per second'], [60, '1 hour per second'], [720, '12 hours per second (see slow deficiencies)']], onChange: v => sim.speed = +v });
    const readout = h('div', { class: 'readout', 'aria-live': 'off' });
    const notes = h('ul', { class: 'notes', 'aria-live': 'polite' });
    const tracker = h('div', { class: 'tracker' });
    const hist = []; const fig = graphFigure({ title: 'Last 24 simulated hours', xLabel: 'Hours ago', yLabel: 'Relative rate', series: [{ name: 'Gross photosynthesis', points: [[0, 0]] }] }, h);
    let lastNotes = '';
    const upd = () => {
      const r = sim.rates, s = sim.state;
      readout.replaceChildren(table('Live model outputs (relative units)', ['Quantity', 'Value'], [
        ['Simulated time', `${Math.floor(s.minutes / 1440)} d ${String(Math.floor(s.minutes / 60) % 24).padStart(2, '0')}:${String(Math.floor(s.minutes) % 60).padStart(2, '0')}`],
        ['Light reaching leaf', fmt(r.light)], ['Gross photosynthesis', fmt(r.gross)], ['Respiration', fmt(r.resp)], ['Net gas exchange (+ = O₂ out, CO₂ in)', fmt(r.net)],
        ['Stomatal opening', Math.round(s.aperture * 100) + '%'], ['Transpiration', fmt(r.transp)], ['Water uptake', fmt(r.uptake)], ['Leaf water content', Math.round(s.leafWater * 100) + '%'],
        ['Limiting factor (from the model)', r.limiting.summary], ['Chlorophyll', Math.round(s.chlorophyll * 100) + '%'], ['Plant size', fmt(s.biomass)]
      ]));
      const n = describe(sim.env, s, r).join('|');
      if (n !== lastNotes) { lastNotes = n; notes.replaceChildren(...(n ? n.split('|') : ['Conditions are favourable.']).map(x => h('li', {}, x))); }
      tracker.replaceChildren(table('Substance tracker', ['Substance', 'Route', 'Now'], SUBSTANCES.map(x => [x.name, x.path, x.rate(r, s)])));
      hist.push([s.minutes / 60, r.gross, r.resp, r.transp]); while (hist.length > 200) hist.shift();
      const now = s.minutes / 60; const pts = hist.filter(p => now - p[0] <= 24);
      if (fig.isConnected) fig.redraw({ title: 'Recent simulated history', xLabel: 'Simulated hours ago', yLabel: 'Relative rate', xMin: -24, xMax: 0, yMin: 0, series: [{ name: 'Gross photosynthesis', points: pts.map(p => [p[0] - now, p[1]]), markers: false }, { name: 'Respiration', points: pts.map(p => [p[0] - now, p[2]]), markers: false }, { name: 'Transpiration', points: pts.map(p => [p[0] - now, p[3]]), markers: false }] });
    };
    const off = sim.subscribe(upd); upd();
    app.completeLab('simulator');
    const root = h('div', { class: 'cols sim' },
      h('div', {}, h('h3', {}, 'Environment'), ...controls, dc, speed, h('div', { class: 'row' },
        h('button', { class: 'btn ghost', onclick: () => { sim.reset(); controls.forEach((c, i) => c.setValue(sim.env[['light', 'co2', 'temp', 'humidity', 'wind', 'soilMoisture', 'nitrate', 'magnesium'][i]])); } }, 'Reset plant'),
        h('button', { class: 'btn ghost', onclick: () => app.addJournal({ type: 'simulator', title: 'Simulator snapshot', text: `Conditions: light ${sim.env.light}, CO₂ ${sim.env.co2} ppm, ${sim.env.temp} °C, humidity ${sim.env.humidity}%, wind ${sim.env.wind} m/s, soil water ${sim.env.soilMoisture}%, nitrate ${sim.env.nitrate}%, Mg ${sim.env.magnesium}%.\nGross ${fmt(sim.rates.gross)}, respiration ${fmt(sim.rates.resp)}, transpiration ${fmt(sim.rates.transp)}.\n${sim.rates.limiting.summary}\n(Model output, relative units)` }) }, 'Snapshot to journal')),
        h('p', { class: 'hint' }, 'The 3D environments respond to this model: flow speeds in xylem and phloem, stomatal opening, gas particles and root uptake all follow these values.')),
      h('div', {}, h('h3', {}, 'What the plant is doing'), readout, notes, fig, h('h3', {}, 'Substance tracker'), tracker));
    root.cleanup = off;
    return root;
  } },

  transpirationLab: { title: 'Transpiration laboratory', spec: ['4.2.3.2'], render: app => {
    const env = { ...DEFAULT_ENV };
    let factor = 'temp';
    const ranges = { temp: [0, 40, '°C', 'Temperature'], humidity: [10, 100, '%', 'Relative humidity'], wind: [0, 6, 'm/s', 'Air movement'], light: [0, 100, '', 'Light intensity'], soilMoisture: [5, 100, '%', 'Soil water'] };
    const out = h('div', { 'aria-live': 'polite' });
    const fig = graphFigure({ title: '', xLabel: '', yLabel: '', series: [{ name: '', points: [[0, 0]] }] }, h);
    const sel = select({ label: 'Graph: transpiration against…', value: factor, options: Object.entries(ranges).map(([k, v]) => [k, v[3]]), onChange: v => { factor = v; redraw(); } });
    const rate = e => { const lw = e.soilMoisture < 30 ? 0.62 + 0.3 * e.soilMoisture / 30 : 0.95; return transpirationRate(e, stomatalTarget(e, lw)); };
    const redraw = () => {
      const [a, b, u, label] = ranges[factor];
      const pts = Array.from({ length: 21 }, (_, i) => { const x = a + (b - a) * i / 20; return [x, rate({ ...env, [factor]: x })]; });
      fig.redraw({ title: `Model: rate of transpiration against ${label.toLowerCase()}`, xLabel: `${label}${u ? ' (' + u + ')' : ''}`, yLabel: 'Transpiration (relative)', yMin: 0, series: [{ name: 'Model', points: pts, markers: false }], annotations: [{ x: env[factor], y: rate(env), text: 'current' }] });
      const ap = stomatalTarget(env, env.soilMoisture < 30 ? 0.62 + 0.3 * env.soilMoisture / 30 : 0.95);
      out.textContent = `Rate ${fmt(rate(env))} (relative). Stomata ${Math.round(ap * 100)}% open. Vapour pressure deficit ${fmt(vpd(env.temp, env.humidity), 2)} kPa (bigger = steeper concentration gradient).`;
      app.setEnvOption?.('aperture', ap); app.setEnvOption?.('transpiration', Math.min(2.5, rate(env) / 25));
    };
    const ctl = Object.entries(ranges).map(([k, [a, b, u, l]]) => slider({ label: l, min: a, max: b, step: k === 'wind' ? 0.1 : 1, unit: u, value: env[k], onInput: v => { env[k] = v; redraw(); } }));
    setTimeout(redraw, 0); app.completeLab('transpirationLab');
    return h('div', { class: 'cols' }, h('div', {}, ...ctl, sel, out, h('div', { class: 'callout' }, h('strong', {}, 'Trade-off: '), 'closing stomata (dry soil, very dry air, darkness) cuts water loss but also cuts CO₂ uptake for photosynthesis.'),
      h('button', { class: 'btn', onclick: () => app.openLab('potometer') }, 'Open the potometer investigation →')), h('div', {}, fig, h('p', { class: 'hint' }, 'These curves come from the model: most relationships are not straight lines. E.g. air movement has a big effect at first, then a smaller one.')));
  } },

  photoLab: { title: 'Limiting factors laboratory', spec: ['4.4.1.2'], render: app => {
    const p = { light: 40, co2: 420, temp: 22, chlorophyll: 1, species: 'tomato' };
    let xVar = 'light';
    const ranges = { light: [0, 100, 'Light intensity (relative)'], co2: [100, 1500, 'CO₂ concentration (ppm)'], temp: [0, 48, 'Temperature (°C)'], chlorophyll: [0, 1, 'Amount of chlorophyll (relative)'] };
    const out = h('div', { class: 'feedback', 'aria-live': 'polite' });
    const fig = graphFigure({ title: '', xLabel: '', yLabel: '', series: [{ name: '', points: [[0, 0]] }] }, h);
    const ht = app.pathway === 'higher' || app.pathway === 'advanced';
    const g = q => photosynthesisTerms({ ...p, ...q, species: SPECIES[p.species] }).gross;
    const redraw = () => {
      const [a, b, label] = ranges[xVar];
      const xs = Array.from({ length: 31 }, (_, i) => a + (b - a) * i / 30);
      const series = [{ name: 'Current conditions', points: xs.map(x => [x, g({ [xVar]: x })]), markers: false }];
      if (ht && xVar === 'light') { series.push({ name: '1000 ppm CO₂', points: xs.map(x => [x, g({ light: x, co2: 1000 })]), markers: false }); series.push({ name: '1000 ppm CO₂, 30 °C', points: xs.map(x => [x, g({ light: x, co2: 1000, temp: 30 })]), markers: false }); }
      if (xVar === 'temp') { series.push({ name: 'Cool-climate species', points: xs.map(x => [x, photosynthesisTerms({ ...p, temp: x, species: SPECIES.coolGrass }).gross]), markers: false }); series.push({ name: 'Desert species', points: xs.map(x => [x, photosynthesisTerms({ ...p, temp: x, species: SPECIES.desertShrub }).gross]), markers: false }); }
      fig.redraw({ title: `Rate of photosynthesis against ${label.toLowerCase()}`, xLabel: label, yLabel: 'Gross photosynthesis (relative)', yMin: 0, series, annotations: [{ x: p[xVar], y: g({}), text: 'current' }] });
      const lim = limitingFactors({ ...p, species: SPECIES[p.species] });
      out.textContent = `Rate ${fmt(lim.base)}. ${lim.summary}`;
      app.setEnvOption?.('rate', Math.min(2.2, lim.base / 45)); app.setEnvOption?.('light', p.light / 60);
    };
    const ctl = [
      slider({ label: 'Light intensity', min: 0, max: 100, value: p.light, onInput: v => { p.light = v; redraw(); } }),
      slider({ label: 'CO₂ concentration', min: 100, max: 1500, step: 10, value: p.co2, unit: 'ppm', onInput: v => { p.co2 = v; redraw(); } }),
      slider({ label: 'Temperature', min: 0, max: 48, value: p.temp, unit: '°C', onInput: v => { p.temp = v; redraw(); } }),
      slider({ label: 'Amount of chlorophyll', min: 0, max: 1, step: 0.05, value: 1, onInput: v => { p.chlorophyll = v; redraw(); } }),
      select({ label: 'Plant', value: 'tomato', options: Object.entries(SPECIES).map(([k, s]) => [k, s.name + ' — optimum ' + s.tOpt + ' °C']), onChange: v => { p.species = v; redraw(); } }),
      select({ label: 'x-axis of graph', value: xVar, options: Object.entries(ranges).map(([k, v]) => [k, v[2]]), onChange: v => { xVar = v; redraw(); } })
    ];
    const lamp = h('div', {});
    if (ht) { let d = 20; const o = h('p', { 'aria-live': 'polite' }); const upd = () => { o.textContent = `Lamp at ${d} cm → relative intensity ${fmt(inverseSquare(d, 100, 10), 1)} (100 at 10 cm). Intensity ∝ 1/d²: doubling distance → ¼ intensity.`; }; upd(); lamp.append(h('h4', {}, 'Higher Tier: inverse square law'), slider({ label: 'Lamp distance', min: 5, max: 60, value: d, unit: 'cm', onInput: v => { d = v; upd(); p.light = Math.min(100, inverseSquare(d, 100, 10) * 0.5); ctl[0].setValue(Math.round(p.light)); redraw(); } }), o); }
    setTimeout(redraw, 0); app.completeLab('photoLab');
    return h('div', { class: 'cols' }, h('div', {}, ...ctl, lamp, out, h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => app.openLab('rp6') }, 'Required Practical 6 →'), ht ? h('button', { class: 'btn', onclick: () => app.openLab('limiting') }, 'Interacting factors investigation →') : null)),
      h('div', {}, fig, h('p', { class: 'hint' }, 'The limiting factor is found by the model itself: each factor is increased slightly and the change in rate is measured. Temperature has an optimum because enzymes denature at high temperatures. Different species have different optimum temperatures.')));
  } },

  sourceSink: { title: 'Source–sink simulator (translocation)', spec: ['4.2.3.2', '4.4.1.3'], render: app => {
    const sinks = { ...DEFAULT_SINKS };
    const names = { rootTips: 'Root tips', shootTip: 'Shoot tip', youngLeaves: 'Young leaves', fruit: 'Developing fruit', seeds: 'Seeds', storage: 'Storage (stem/roots)' };
    let supply = 10; let season = 'summer';
    const fig = graphFigure({ title: '', bars: [] }, h);
    const out = h('p', { 'aria-live': 'polite' });
    const redraw = () => {
      const a = allocate(supply, sinks);
      fig.redraw({ title: 'Sucrose delivered to each sink (relative units per hour)', yLabel: 'Sucrose supply', bars: Object.entries(a).map(([k, v]) => ({ label: names[k], value: v })), format: v => v.toFixed(1) });
      const up = a.shootTip + a.youngLeaves + a.fruit + a.seeds, down = a.rootTips + a.storage;
      out.textContent = `Upwards in the phloem: ${fmt(up)}; downwards: ${fmt(down)}. Sugars move from sources to sinks in both directions, in different sieve tubes.`;
      app.setEnvOption?.('upSink', 0.3 + up / supply * 1.6); app.setEnvOption?.('downSink', 0.3 + down / supply * 1.6); app.setEnvOption?.('phloemRate', 0.4 + supply / 10);
    };
    const ctl = Object.keys(sinks).map(k => slider({ label: names[k] + ' — sink strength', min: 0, max: 3, step: 0.1, value: sinks[k], onInput: v => { sinks[k] = v; redraw(); } }));
    const sup = slider({ label: 'Source: sucrose exported by mature leaves', min: 0, max: 20, value: supply, onInput: v => { supply = v; redraw(); } });
    const spring = h('button', { class: 'btn ghost', onclick: () => { season = season === 'summer' ? 'spring' : 'summer'; spring.textContent = season === 'summer' ? 'Show a potato in spring (tuber becomes a source)' : 'Back to summer'; out.textContent = season === 'spring' ? 'Spring: the tuber’s starch is converted to sugar and exported upwards to new shoots, so the tuber is now a SOURCE and the shoots are sinks.' : ''; if (season === 'spring') { sinks.storage = 0; sinks.shootTip = 2.5; sinks.youngLeaves = 2; ctl.forEach((c, i) => c.setValue(sinks[Object.keys(sinks)[i]])); redraw(); } } }, 'Show a potato in spring (tuber becomes a source)');
    const quiz = h('div', {});
    setTimeout(redraw, 0); app.completeLab('sourceSink');
    return h('div', { class: 'cols' }, h('div', {}, sup, ...ctl, spring), h('div', {}, fig, out, quiz,
      h('p', { class: 'hint' }, 'Advanced: in the pressure-flow model, sap flows from high pressure (source, where sucrose is loaded) to low pressure (sinks, where it is unloaded). Allocation in proportion to sink strength is a simplification.')));
  } },

  dayNight: { title: 'Day, night and net gas exchange', spec: ['4.4.2.1', '4.4.1.2'], render: app => {
    let peak = 80, temp = 20;
    const fig = graphFigure({ title: '', xLabel: '', yLabel: '', series: [{ name: '', points: [[0, 0]] }] }, h);
    const out = h('p', { 'aria-live': 'polite' });
    const hour = slider({ label: 'Time of day', min: 0, max: 24, step: 0.5, value: 12, format: v => `${String(Math.floor(v)).padStart(2, '0')}:${v % 1 ? '30' : '00'}`, onInput: () => redraw() });
    const redraw = () => {
      const hrs = Array.from({ length: 49 }, (_, i) => i / 2);
      const gross = x => photosynthesisTerms({ light: peak * daylight(x), co2: 420, temp }).gross;
      const resp = respirationRate(temp);
      fig.redraw({ title: 'Model: one day', xLabel: 'Time of day (hours)', yLabel: 'Rate (relative)', xMin: 0, xMax: 24, series: [{ name: 'Photosynthesis (gross)', points: hrs.map(x => [x, gross(x)]), markers: false }, { name: 'Respiration', points: hrs.map(x => [x, resp]), markers: false }, { name: 'Net (photosynthesis − respiration)', points: hrs.map(x => [x, gross(x) - resp]), markers: false }], yMin: -resp * 1.5 });
      const x = +hour.input.value; const g = gross(x), n = g - resp;
      out.textContent = `At ${hour.querySelector('output').textContent}: photosynthesis ${fmt(g)}, respiration ${fmt(resp)}, net ${fmt(n)}. ` + (g < 0.1 ? 'Dark: only respiration — the plant takes in O₂ and gives out CO₂.' : n > 0.5 ? 'Photosynthesis is faster than respiration: net uptake of CO₂ and release of O₂.' : n < -0.5 ? 'Dim light: respiration is faster than photosynthesis — net release of CO₂.' : 'Compensation point: photosynthesis = respiration, so no net gas exchange.');
      app.setEnvOption?.('day', Math.max(0, daylight(x))); app.setEnvOption?.('net', n / 20);
    };
    setTimeout(redraw, 0); app.completeLab('dayNight');
    return h('div', { class: 'cols' }, h('div', {}, hour, slider({ label: 'Peak light intensity (sunny/cloudy)', min: 10, max: 100, value: peak, onInput: v => { peak = v; redraw(); } }), slider({ label: 'Temperature', min: 5, max: 35, value: temp, unit: '°C', onInput: v => { temp = v; redraw(); } }), out),
      h('div', {}, fig, h('p', { class: 'hint' }, 'Respiration continues all day and all night. What we measure (net gas exchange) is photosynthesis minus respiration.')));
  } },

  stomaCompare: { title: 'Stomata: open, partially open and closed', spec: ['4.2.3.1', '4.2.3.2'], render: app => {
    // Top views drawn from the same guard-cell shape function as the 3D model; rates from the shared plant model.
    const env = app.sim.env, full = gasExchange(env, 1);
    const view = st => {
      const W = 200, H = 120, k = 28, cx = W / 2, cy = H / 2, us = Array.from({ length: 41 }, (_, i) => -Math.cos(Math.PI * i / 40));
      const cell = side => { const outer = us.map(u => { const q = guardShape(st.aperture, u); return [cx + q.x * k, cy - side * q.zo * k]; });
        const inner = us.slice().reverse().map(u => { const q = guardShape(st.aperture, u); return [cx + q.x * k, cy - side * q.zi * k]; });
        return `<path d="M${[...outer, ...inner].map(p => p.map(v => v.toFixed(1)).join(',')).join(' L')} Z" fill="#8fd06a" stroke="#2f6b25" stroke-width="2"/>`
          + `<path d="M${inner.map(p => p.map(v => v.toFixed(1)).join(',')).join(' L')}" fill="none" stroke="#f3f6e4" stroke-width="3.2" stroke-linecap="round"/>`; };
      return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${st.label} stoma, top view: ${st.aperture > 0 ? 'pore about ' + poreWidthUm(st.aperture).toFixed(1) + ' micrometres wide' : 'inner walls meeting, no pore'}"><rect width="${W}" height="${H}" fill="#e3efcf"/>${st.aperture > 0 ? `<path d="M${[...us.map(u => [cx + guardShape(st.aperture, u).x * k, cy - guardShape(st.aperture, u).zi * k]), ...us.slice().reverse().map(u => [cx + guardShape(st.aperture, u).x * k, cy + guardShape(st.aperture, u).zi * k])].map(p => p.map(v => v.toFixed(1)).join(',')).join(' L')} Z" fill="#2b3f27"/>` : ''}${cell(1)}${cell(-1)}</svg>`;
    };
    const rows = STOMA_STATES.map(st => ({ st, g: gasExchange(env, st.aperture) }));
    const pct = (v, ref) => ref > 0 ? Math.round(100 * v / ref) + '%' : '0%';
    const bar = (v, ref, col) => h('span', { class: 'bar', 'aria-hidden': 'true', style: { display: 'inline-block', height: '10px', width: Math.round(80 * Math.min(1, ref > 0 ? v / ref : 0)) + 'px', background: col, borderRadius: '3px', marginRight: '6px', verticalAlign: 'middle' } });
    const cols = rows.map(({ st, g }) => h('div', { class: 'card' },
      h('h3', {}, st.label),
      h('div', { html: view(st) }),
      h('p', { class: 'hint' }, st.turgor),
      h('dl', { class: 'readout' },
        h('dt', {}, 'Pore width'), h('dd', {}, st.aperture > 0 ? `about ${poreWidthUm(st.aperture).toFixed(1)} µm` : 'none (closed)'),
        h('dt', {}, 'Water vapour via stomata'), h('dd', {}, bar(g.stomatalWater, full.stomatalWater, '#6fb6e6'), pct(g.stomatalWater, full.stomatalWater)),
        h('dt', {}, 'Water vapour via cuticle'), h('dd', {}, bar(g.cuticularWater, full.stomatalWater, '#b8cfe0'), pct(g.cuticularWater, full.stomatalWater)),
        h('dt', {}, 'CO₂ entering'), h('dd', {}, bar(g.co2Entry, full.co2Entry, '#7d8691'), pct(g.co2Entry, full.co2Entry))),
      h('button', { class: 'btn small', onclick: async () => { await app.goto('c5-stoma'); const r = document.querySelector(`input[name^="stoma-mode-"][value="${st.id}"]`); if (r) { r.checked = true; r.dispatchEvent(new Event('change')); } } }, 'Show this state in 3D')));
    app.completeLab?.('stomaCompare');
    return h('div', {},
      h('p', {}, 'The same leaf in the current conditions of the shared plant simulation (light ', String(env.light), ', ', String(env.temp), ' °C, humidity ', String(env.humidity), '%). Percentages are relative to a fully open stoma.'),
      h('div', { class: 'cols3' }, cols),
      h('p', {}, 'Closing the stomata stops almost all water loss, but it also stops carbon dioxide getting in, so photosynthesis slows. A small amount of water is still lost through the waxy cuticle.'),
      h('p', { class: 'hint' }, 'Guard cells open and close by changing shape as they gain or lose water (turgor). They do not slide or shrink as a whole.'));
  } },
  tropism: { title: 'Tropism laboratory', spec: ['4.5.4.1'], render: app => {
    const st = { light: app.envOption?.('light') || 'left', orientation: app.envOption?.('orientation') || 0 };
    const out = h('p', { 'aria-live': 'polite' });
    const read = () => { const s = app.env?.getState?.(); if (s) out.textContent = `Simulated time ${s.hours.toFixed(0)} h. Shoot tip ${s.shootTip.toFixed(0)}° (90° = straight up), root tip ${s.rootTip.toFixed(0)}° (−90° = straight down). Shoot ${s.shootLength.toFixed(1)} mm, root ${s.rootLength.toFixed(1)} mm.`; };
    const timer = setInterval(read, 400);
    const ensureEnv = () => { if (app.envId !== 'seedling') app.gotoEnv?.('seedling'); };
    const ctl = [
      select({ label: 'Light', value: st.light, options: [['left', 'From the left'], ['right', 'From the right'], ['above', 'From above'], ['uniform', 'All round (control)'], ['none', 'Darkness'], ['clinostat', 'Clinostat in darkness (no gravity response)']], onChange: v => { ensureEnv(); app.setEnvOption('light', v); } }),
      h('div', { class: 'row' },
        h('button', { class: 'btn small', onclick: () => { ensureEnv(); app.setEnvOption('rotate', 90); } }, '⟲ Turn seedling 90°'),
        h('button', { class: 'btn small', onclick: () => { ensureEnv(); app.setEnvOption('rotate', -90); } }, '⟳ Turn seedling 90°'),
        h('button', { class: 'btn small ghost', onclick: () => { ensureEnv(); app.setEnvOption('orientation', 0); } }, 'Restart upright'),
        h('button', { class: 'btn small ghost', onclick: () => { ensureEnv(); app.setEnvOption('orientation', 90); } }, 'Restart on its side')),
      slider({ label: 'Speed (simulated hours per second)', min: 1, max: 12, value: 4, onInput: v => app.setEnvOption('hoursPerSecond', v) }),
      ...[['showAuxin', 'Auxin concentration (shading inside the tissue)'], ['showElongation', 'Elongation arrows (growth rate of each side)'], ['showLightRays', 'Light direction'], ['showGravity', 'Gravity direction']]
        .map(([k, l]) => checkbox({ label: l, checked: app.envOption?.(k) ?? true, onChange: v => { ensureEnv(); app.setEnvOption(k, v); } }))
    ];
    app.completeLab('tropism');
    const root = h('div', { class: 'cols' }, h('div', {}, ...ctl, h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => { ensureEnv(); app.setEnvOption('reset', Date.now()); } }, 'Restart growth'), h('button', { class: 'btn', onclick: () => { ensureEnv(); app.setEnvOption('advance', 6); } }, '+6 hours'), h('button', { class: 'btn', onclick: () => { ensureEnv(); app.setEnvOption('playing', true); } }, 'Play'), h('button', { class: 'btn ghost', onclick: () => app.setEnvOption('playing', false) }, 'Pause')), out),
      h('div', {}, table('Auxin and growth', ['', 'Shoot', 'Root'], [['Effect of high auxin on elongation', 'Promotes', 'Inhibits'], ['Light from one side', 'Auxin → shaded side; bends towards light (positive phototropism)', '—'], ['Lying on its side', 'Auxin → lower side; lower side grows more; bends up (negative gravitropism)', 'Auxin → lower side; lower side grows less; bends down (positive gravitropism)']]),
        h('p', { class: 'hint' }, 'The 3D view shows up to 72 simulated hours. Tropisms are growth responses taking hours — not fast movements. Turning the seedling does not straighten what has already grown: only the elongation zones near the tips respond. Close this panel to watch the seedling.'), h('button', { class: 'btn', onclick: () => app.openLab('rp8') }, 'Required Practical 8 →')));
    root.cleanup = () => clearInterval(timer);
    return root;
  } },

  greenhouse: { title: 'Greenhouse optimiser (Higher Tier economics)', spec: ['4.4.1.2'], render: app => {
    const s = { season: 'winter', lighting: 0, heating: 16, co2: 400, ventilation: 0.1 };
    const out = h('div', {});
    const fig = graphFigure({ title: '', bars: [] }, h);
    let best = -Infinity;
    const redraw = () => {
      const w = greenhouseWeek(s);
      const lim = limitingFactors({ light: w.light, co2: w.co2, temp: w.temp, aperture: 0.85 });
      out.replaceChildren(table('One week, 1000 m² bay (illustrative prices)', ['Item', 'Value'], [
        ['Light / CO₂ reaching crop / air temperature', `${fmt(w.light, 0)} / ${fmt(w.co2, 0)} ppm / ${fmt(w.temp)} °C`], ['Rate of photosynthesis (relative)', fmt(w.rate)],
        ['Yield', `${fmt(w.yieldKg, 0)} kg × £${PRICES.tomatoPerKg.toFixed(2)}/kg = £${fmt(w.revenue, 0)}`],
        ['Heating cost', '£' + fmt(w.heatingCost, 0)], ['Lighting cost', '£' + fmt(w.lightingCost, 0)], ['CO₂ cost', '£' + fmt(w.co2Cost, 0)],
        ['Profit', '£' + fmt(w.profit, 0)], ['Limiting factor', lim.summary]
      ]), w.humidityPenalty ? h('p', { class: 'warn' }, 'No ventilation in warm conditions: high humidity increases fungal disease risk (yield −8%).') : '');
      fig.redraw({ title: 'Income and costs this week', yLabel: '£', bars: [{ label: 'Income', value: w.revenue }, { label: 'Heating', value: w.heatingCost }, { label: 'Lighting', value: w.lightingCost }, { label: 'CO₂', value: w.co2Cost }, { label: 'Profit', value: w.profit }], format: v => '£' + v.toFixed(0) });
      app.setEnvOption?.('lighting', s.lighting); app.setEnvOption?.('heating', Math.min(1, Math.max(0, (s.heating - 5) / 20))); app.setEnvOption?.('co2', (s.co2 - 400) / 1100); app.setEnvOption?.('ventilation', s.ventilation);
      if (w.profit > best) best = w.profit;
    };
    const ctl = [
      select({ label: 'Season', value: s.season, options: Object.entries(SEASONS).map(([k, v]) => [k, v.label]), onChange: v => { s.season = v; redraw(); } }),
      slider({ label: 'Supplementary lighting', min: 0, max: 1, step: 0.1, value: 0, format: v => Math.round(v * 100) + '%', onInput: v => { s.lighting = v; redraw(); } }),
      slider({ label: 'Heating set-point (0 = off)', min: 0, max: 30, value: s.heating, unit: '°C', onInput: v => { s.heating = v; redraw(); } }),
      slider({ label: 'CO₂ enrichment target', min: 400, max: 1500, step: 50, value: 400, unit: 'ppm', onInput: v => { s.co2 = v; redraw(); } }),
      slider({ label: 'Ventilation (vents open)', min: 0, max: 1, step: 0.05, value: s.ventilation, format: v => Math.round(v * 100) + '%', onInput: v => { s.ventilation = v; redraw(); } })
    ];
    setTimeout(redraw, 0); app.completeLab('greenhouse');
    return h('div', { class: 'cols' }, h('div', {}, ...ctl, h('div', { class: 'row' },
      h('button', { class: 'btn ghost', onclick: () => { const w = greenhouseWeek(s); app.addJournal({ type: 'greenhouse', title: 'Greenhouse plan', text: `${SEASONS[s.season].label}: lighting ${Math.round(s.lighting * 100)}%, heating ${s.heating} °C, CO₂ ${s.co2} ppm, vents ${Math.round(s.ventilation * 100)}%. Yield ${fmt(w.yieldKg, 0)} kg, profit £${fmt(w.profit, 0)}. (Model; illustrative prices)` }); } }, 'Save plan to journal'),
      h('button', { class: 'btn', onclick: () => app.openLab('greenhouseInv') }, 'Investigation 6 →')),
      h('p', { class: 'hint' }, 'Challenge: find the most profitable settings for winter and for summer. Why is the answer different? Open vents waste CO₂ enrichment.')), h('div', {}, fig, out));
  } }
};
