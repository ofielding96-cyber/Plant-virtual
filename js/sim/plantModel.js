/**
 * Botanical Expedition — persistent living plant model.
 *
 * A deliberately simple, documented, *illustrative* model of a C3 broadleaf crop
 * plant (representative species: tomato, Solanum lycopersicum). All outputs are
 * in RELATIVE / ARBITRARY UNITS. They are model outputs, never measured data.
 *
 * Pure functions + a small state object so the same code runs in the browser
 * and in Node unit tests (see tests/model.test.mjs). Equations are documented in
 * docs/SCIENTIFIC_DESIGN.md §Simulation equations.
 */

export const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));

/** Default environmental conditions (a mild spring greenhouse day). */
export const DEFAULT_ENV = Object.freeze({
  light: 60,          // relative light intensity, 0–100 (100 ≈ bright full sun)
  co2: 420,           // ppm in the air around the leaf
  temp: 22,           // °C
  humidity: 55,       // relative humidity %
  wind: 1.0,          // air movement, m/s
  soilMoisture: 70,   // % of field capacity
  nitrate: 100,       // availability, % of sufficient supply
  magnesium: 100,     // availability, % of sufficient supply
  dayCycle: false,    // true = light follows a 24 h day–night cycle
  hour: 12            // time of day (h) used when dayCycle is true
});

/** Species parameters. Optimum temperatures differ between species. */
export const SPECIES = {
  tomato:   { name: 'Tomato (representative crop)', tMin: 4,  tOpt: 26, tMax: 44, pMax: 120, r20: 8 },
  pondweed: { name: 'Pondweed (Elodea, aquatic)',   tMin: 2,  tOpt: 24, tMax: 40, pMax: 110, r20: 7 },
  coolGrass:{ name: 'Cool-climate grass (fictional comparison)', tMin: 0, tOpt: 18, tMax: 36, pMax: 100, r20: 7 },
  desertShrub:{ name: 'Desert shrub (fictional comparison)', tMin: 8, tOpt: 34, tMax: 48, pMax: 100, r20: 7 }
};

// ---------------------------------------------------------------- light
/** Daylight multiplier for a 24 h cycle: zero between 18:00 and 06:00. */
export function daylight(hour) {
  const h = ((hour % 24) + 24) % 24;
  if (h <= 6 || h >= 18) return 0;
  return Math.sin(Math.PI * (h - 6) / 12);
}

/** Light reaching the leaf, after any day–night cycle. */
export function effectiveLight(env) {
  return env.dayCycle ? env.light * daylight(env.hour) : env.light;
}

/**
 * Inverse square law (HT): light intensity ∝ 1 / distance².
 * Returns relative intensity, scaled so intensity = i0 at refDistance.
 * Assumes an approximately point-like source, no other light, and no
 * absorption between lamp and plant.
 */
export function inverseSquare(distance, i0 = 100, refDistance = 10) {
  if (distance <= 0) return Infinity;
  return i0 * (refDistance * refDistance) / (distance * distance);
}

// ---------------------------------------------------------------- temperature
/** Enzyme activity factor 0–1. Rises to the optimum then falls steeply (denaturation). */
export function enzymeFactor(temp, sp = SPECIES.tomato) {
  if (temp <= sp.tMin || temp >= sp.tMax) return 0;
  if (temp <= sp.tOpt) return Math.pow((temp - sp.tMin) / (sp.tOpt - sp.tMin), 1.4);
  const x = (temp - sp.tOpt) / (sp.tMax - sp.tOpt);
  return clamp(1 - x * x * (1.2 + 0.8 * x));
}

/** Saturation vapour pressure (kPa), Tetens equation. */
export function satVapourPressure(temp) {
  return 0.6108 * Math.exp(17.27 * temp / (temp + 237.3));
}

/** Vapour pressure deficit (kPa): how much drier the air is than the moist leaf interior. */
export function vpd(temp, humidity) {
  return satVapourPressure(temp) * (1 - clamp(humidity / 100));
}

// ---------------------------------------------------------------- photosynthesis
const SOFTMIN_N = 3.5;
/** Smooth minimum: close to the smallest value, with rounded transitions. */
export function softMin(values, n = SOFTMIN_N) {
  let s = 0;
  for (const v of values) {
    if (v <= 0) return 0;
    s += Math.pow(v, -n);
  }
  return Math.pow(s, -1 / n);
}

/** CO2 concentration reaching the chloroplasts, reduced when stomata close. */
export function internalCO2(co2, aperture) {
  return co2 * (0.3 + 0.7 * clamp(aperture));
}

/**
 * Gross photosynthesis rate (relative units).
 * Three potential rates — light-limited, CO2-limited and enzyme (temperature)
 * capacity — are combined with a smooth minimum (a rounded version of
 * Blackman's law of limiting factors).
 */
export function photosynthesisTerms({ light, co2, temp, chlorophyll = 1, aperture = 1, species = SPECIES.tomato }) {
  const lightTerm = 2.0 * Math.max(0, light) * clamp(chlorophyll);
  const ci = internalCO2(co2, aperture);
  const co2Term = 0.17 * Math.max(0, ci - 50);          // 50 ppm ≈ CO2 compensation region
  const capacity = species.pMax * enzymeFactor(temp, species);
  const gross = softMin([lightTerm, co2Term, capacity]);
  return { lightTerm, co2Term, capacity, ci, gross };
}

export function grossPhotosynthesis(args) {
  return photosynthesisTerms(args).gross;
}

/** Respiration rate (relative units). Continues day and night; rises with temperature (Q10 ≈ 2). */
export function respirationRate(temp, species = SPECIES.tomato, scale = 1) {
  let r = species.r20 * Math.pow(2, (temp - 20) / 10) * scale;
  if (temp > 40) r *= clamp(1 - (temp - 40) / 12);   // enzymes denature at very high temperatures
  if (temp < 0) r *= 0.2;
  return Math.max(0, r);
}

/**
 * Identify limiting factor(s) FROM THE MODEL ITSELF: each factor is nudged
 * towards a more favourable value and the gain in gross rate is measured.
 * A factor is limiting when increasing it would increase the rate.
 */
export function limitingFactors(p) {
  const sp = p.species || SPECIES.tomato;
  const base = grossPhotosynthesis(p);
  if (p.light <= 0.0001) {
    return { base, gains: { light: 1, co2: 0, temperature: 0, chlorophyll: 0 }, limiting: ['light'], co: false,
      summary: 'In darkness photosynthesis stops: light is the limiting factor.' };
  }
  const tStep = Math.abs(p.temp - sp.tOpt) < 0.5 ? 0 : Math.sign(sp.tOpt - p.temp) * Math.min(4, Math.abs(sp.tOpt - p.temp));
  const trials = {
    light: { ...p, light: p.light + 15 },
    co2: { ...p, co2: p.co2 + 150 },
    temperature: { ...p, temp: p.temp + tStep },
    chlorophyll: { ...p, chlorophyll: Math.min(1, (p.chlorophyll ?? 1) + 0.15) }
  };
  const gains = {};
  for (const [k, q] of Object.entries(trials)) {
    const r = grossPhotosynthesis(q);
    gains[k] = base > 0.01 ? (r - base) / base : (r > 0.01 ? 1 : 0);
  }
  const max = Math.max(...Object.values(gains));
  let limiting = [];
  if (max >= 0.03) limiting = Object.keys(gains).filter(k => gains[k] >= 0.5 * max).sort((a, b) => gains[b] - gains[a]);
  const names = { light: 'light intensity', co2: 'carbon dioxide concentration', temperature: 'temperature', chlorophyll: 'amount of chlorophyll' };
  let summary;
  if (!limiting.length) summary = 'No factor in this model is limiting: the rate is close to the maximum for this plant.';
  else if (limiting.length === 1) summary = `Limiting factor: ${names[limiting[0]]}. Increasing it would increase the rate.`;
  else summary = `Co-limiting factors: ${limiting.map(k => names[k]).join(' and ')}. Increasing any one gives a smaller rise.`;
  if (limiting.includes('temperature') && p.temp > sp.tOpt) summary += ' Temperature is above the optimum, so cooling (not warming) would help.';
  return { base, gains, limiting, co: limiting.length > 1, summary };
}

// ---------------------------------------------------------------- stomata & water
/** Target stomatal aperture 0–1 from light, leaf water status, VPD and CO2. */
export function stomatalTarget(env, leafWater) {
  const L = effectiveLight(env);
  const fLight = 0.06 + 0.94 * L / (L + 12);              // light promotes opening
  const fWater = clamp((leafWater - 0.6) / (0.88 - 0.6)); // water stress → closure
  const d = vpd(env.temp, env.humidity);
  const fVpd = 1 / (1 + Math.max(0, d - 1.5) * 0.35);       // very dry air → partial closure
  const fCo2 = 1 - 0.25 * clamp((env.co2 - 420) / 1000);    // high CO2 → slight closure
  const fHeat = env.temp > 38 ? clamp(1 - (env.temp - 38) / 10) : 1;
  return clamp(fLight * fWater * fVpd * fCo2 * fHeat);
}

/** Transpiration rate (relative units) through stomata and the boundary layer. */
export function transpirationRate(env, aperture) {
  const d = vpd(env.temp, env.humidity);
  const gs = 0.03 + 0.97 * clamp(aperture);                // small cuticular loss even when closed
  const gb = 0.35 + 1.3 * Math.sqrt(Math.max(0, env.wind)); // air movement thins the boundary layer
  const g = 1 / (1 / gs + 1 / gb);
  return 45 * g * d;
}

/**
 * Gas exchange through one leaf surface, split by route (V1.1).
 * Water vapour leaves by two parallel routes: through the stomatal pores (conductance ∝ aperture)
 * and a small, roughly constant loss through the waxy cuticle that continues when stomata close.
 * CO₂ enters only through the stomata (the cuticle is effectively impermeable to it), so CO₂ entry
 * falls to zero when the pores close. Relative units, consistent with transpirationRate().
 */
export function gasExchange(env, aperture, chlorophyll = 1) {
  const ap = clamp(aperture), gs = 0.03 + 0.97 * ap;
  const total = transpirationRate(env, ap);
  const stomatalWater = total * (0.97 * ap) / gs, cuticularWater = total * 0.03 / gs;
  const gross = photosynthesisTerms({ light: effectiveLight(env), co2: env.co2, temp: env.temp, chlorophyll, aperture: ap }).gross;
  const co2Entry = gross * (0.97 * ap) / gs;
  return { aperture: ap, totalWater: total, stomatalWater, cuticularWater, co2Entry };
}

/** Soil-to-leaf hydraulic conductance, falling steeply as soil dries towards wilting point. */
export function soilConductance(soilMoisture) {
  return 900 * Math.pow(clamp((soilMoisture - 12) / (55 - 12)), 1.5) + 2;
}

// ---------------------------------------------------------------- state
export function createState(overrides = {}) {
  return {
    minutes: 0,          // simulated time elapsed
    aperture: 0.7,       // stomatal opening 0–1
    leafWater: 0.95,     // relative leaf water content 0–1
    sugar: 20,           // soluble sugar pool in leaves (relative units)
    starch: 30,          // starch store in leaves
    nStatus: 1,          // plant nitrogen status 0–1 (slow)
    mgStatus: 1,         // plant magnesium status 0–1 (slow)
    chlorophyll: 1,      // relative chlorophyll content 0–1 (slow)
    biomass: 100,        // relative plant size
    cumUptake: 0, cumTranspired: 0, cumCO2: 0, cumO2: 0,
    ...overrides
  };
}

/** Sinks and their default relative strengths (fruiting tomato plant). */
export const DEFAULT_SINKS = { rootTips: 1.0, shootTip: 1.0, youngLeaves: 0.8, fruit: 2.0, seeds: 0.6, storage: 0.4 };

/**
 * Calculate instantaneous rates (no state change). Units: relative, per minute.
 */
export function rates(env, state, species = SPECIES.tomato) {
  const L = effectiveLight(env);
  const terms = photosynthesisTerms({ light: L, co2: env.co2, temp: env.temp, chlorophyll: state.chlorophyll, aperture: state.aperture, species });
  const gross = terms.gross;
  const resp = respirationRate(env.temp, species, 0.6 + 0.4 * state.biomass / 100);
  const net = gross - resp;
  const transp = transpirationRate(env, state.aperture);
  const G = soilConductance(env.soilMoisture);
  const uptake = G * Math.max(0, 1 - state.leafWater);
  const lim = limitingFactors({ light: L, co2: env.co2, temp: env.temp, chlorophyll: state.chlorophyll, aperture: state.aperture, species });
  // Growth (slow): needs sugar, nitrate (amino acids → proteins), water and suitable temperature.
  const sugarSupply = clamp(state.sugar / 25);
  const growth = 0.0006 * sugarSupply * (0.25 + 0.75 * state.nStatus) * clamp((state.leafWater - 0.6) / 0.3) * enzymeFactor(env.temp, species);
  const exportRate = 0.03 * state.sugar; // sucrose loaded into phloem per minute
  return {
    light: L, gross, resp, net, transp, uptake, ci: terms.ci,
    terms, limiting: lim, vpd: vpd(env.temp, env.humidity),
    apertureTarget: stomatalTarget(env, state.leafWater),
    growth, exportRate,
    o2Net: net, co2Net: net // 6 CO2 : 6 O2 — equal molar exchange in this simplified model
  };
}

/**
 * Advance the state by dtMinutes of simulated time. Rapid responses (stomata,
 * leaf water: minutes) and slow responses (mineral status, chlorophyll,
 * growth: days) use different time constants.
 */
export function step(env, state, dtMinutes, species = SPECIES.tomato) {
  let remaining = dtMinutes;
  while (remaining > 1e-9) {
    const dt = Math.min(1, remaining);
    remaining -= dt;
    if (env.dayCycle) env = { ...env, hour: (env.hour + dt / 60) % 24 };
    const r = rates(env, state, species);
    // stomata: time constant ≈ 12 min
    state.aperture += (r.apertureTarget - state.aperture) * (1 - Math.exp(-dt / 12));
    // leaf water balance: storage capacity 4500 units
    state.leafWater = clamp(state.leafWater + (r.uptake - r.transp) * dt / 4500, 0.3, 1);
    // carbohydrate: net assimilation into sugar; excess sugar ⇄ starch; export to sinks
    state.sugar += (r.net * 0.05 - r.exportRate) * dt;
    if (state.sugar > 30) { const s = (state.sugar - 30) * 0.05 * dt; state.sugar -= s; state.starch += s; }
    if (state.sugar < 15 && state.starch > 0) { const s = Math.min(state.starch, (15 - state.sugar) * 0.05 * dt); state.starch -= s; state.sugar += s; }
    state.sugar = Math.max(0, state.sugar);
    // slow mineral status (time constants of days)
    state.nStatus += (clamp(env.nitrate / 100) - state.nStatus) * (1 - Math.exp(-dt / (3 * 1440)));
    state.mgStatus += (clamp(env.magnesium / 100) - state.mgStatus) * (1 - Math.exp(-dt / (4 * 1440)));
    const chlTarget = clamp(0.2 + 0.8 * state.mgStatus) * (0.75 + 0.25 * state.nStatus);
    state.chlorophyll += (chlTarget - state.chlorophyll) * (1 - Math.exp(-dt / (5 * 1440)));
    state.biomass *= 1 + r.growth * dt / 60;
    state.cumUptake += r.uptake * dt; state.cumTranspired += r.transp * dt;
    state.cumCO2 += r.net * dt; state.cumO2 += r.net * dt;
    state.minutes += dt;
  }
  return { env, state };
}

/** Allocation of exported sucrose to sinks in proportion to sink strength. */
export function allocate(exportRate, sinks = DEFAULT_SINKS) {
  const total = Object.values(sinks).reduce((a, b) => a + Math.max(0, b), 0);
  const out = {};
  for (const [k, v] of Object.entries(sinks)) out[k] = total > 0 ? exportRate * Math.max(0, v) / total : 0;
  return out;
}

/** Describe the plant's state in words (used by the simulator and journal). */
export function describe(env, state, r) {
  const notes = [];
  if (r.light < 0.5) notes.push('Dark: photosynthesis has stopped, but respiration continues, so the plant releases carbon dioxide.');
  else if (r.net < 0) notes.push('Respiration is faster than photosynthesis: net release of carbon dioxide.');
  else if (Math.abs(r.net) < 1.5) notes.push('Near the compensation point: photosynthesis ≈ respiration.');
  if (state.aperture < 0.25 && r.light > 5) notes.push(state.leafWater < 0.8 ? 'Water stress has closed the stomata: less water is lost, but less carbon dioxide enters.' : 'Stomata are mostly closed.');
  if (r.vpd < 0.3) notes.push('Very humid air: the water vapour concentration gradient is small, so transpiration is slow.');
  if (env.temp > SPECIES.tomato.tOpt + 6) notes.push('High temperature: enzymes controlling photosynthesis are working above their optimum.');
  if (state.mgStatus < 0.6) notes.push('Magnesium deficiency is developing: less chlorophyll is made (chlorosis — yellow leaves). This takes days.');
  if (state.nStatus < 0.6) notes.push('Nitrate deficiency is developing: fewer amino acids and proteins are made, so growth is stunted. This takes days.');
  return notes;
}
