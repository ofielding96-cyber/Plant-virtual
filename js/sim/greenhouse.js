/**
 * Illustrative greenhouse economics model (HT 4.4.1.2). One 1000 m² tomato bay,
 * one week. Photosynthesis uses the shared plant model; prices and costs are
 * round, plausible illustrative figures (2020s UK order of magnitude), NOT real
 * market data. See docs/SCIENTIFIC_DESIGN.md.
 */
import { photosynthesisTerms, SPECIES, clamp } from './plantModel.js';

export const SEASONS = {
  winter: { label: 'Winter (short dull days)', light: 18, outside: 6, hours: 8 },
  spring: { label: 'Spring', light: 45, outside: 12, hours: 12 },
  summer: { label: 'Summer (long bright days)', light: 75, outside: 21, hours: 16 }
};
export const PRICES = { tomatoPerKg: 1.6, heatingPerDegreeWeek: 48, lightingWeek: 720, co2Per100ppmWeek: 28, fixedWeek: 0 };
const REF_RATE = 90;           // gross rate that gives the reference yield
const REF_YIELD = 1100;        // kg per week per 1000 m² at REF_RATE and 16 h of light

/** settings: { season, lighting 0–1, heating (set-point °C, or 0 = off), co2 (ppm target), ventilation 0–1 } */
export function greenhouseWeek(settings) {
  const s = SEASONS[settings.season] || SEASONS.spring;
  const lighting = clamp(settings.lighting ?? 0), vent = clamp(settings.ventilation ?? 0);
  const light = s.light + 38 * lighting;
  const hours = Math.max(s.hours, lighting > 0 ? s.hours + 6 * lighting : s.hours);
  const passive = s.outside + s.light * 0.13 + 3 * lighting - 9 * vent;     // solar & lamp heat gain, vent cooling
  const setPoint = settings.heating > 0 ? settings.heating : -99;
  const temp = Math.max(passive, setPoint);
  const heatingCost = Math.max(0, setPoint - passive) * PRICES.heatingPerDegreeWeek;
  const target = Math.max(400, settings.co2 ?? 400);
  const co2 = 400 + (target - 400) * (1 - 0.75 * vent);                       // enrichment escapes through open vents
  const co2Cost = (target - 400) / 100 * PRICES.co2Per100ppmWeek * (1 + 3 * vent);
  const lightingCost = lighting * PRICES.lightingWeek;
  // Humidity / disease penalty when the greenhouse is never ventilated in warm conditions
  const humidityPenalty = vent < 0.1 && temp > 24 ? 0.08 : 0;
  const t = photosynthesisTerms({ light, co2, temp, chlorophyll: 1, aperture: 0.85, species: SPECIES.tomato });
  const yieldKg = REF_YIELD * (t.gross / REF_RATE) * (hours / 16) * (1 - humidityPenalty);
  const revenue = yieldKg * PRICES.tomatoPerKg;
  const costs = heatingCost + co2Cost + lightingCost + PRICES.fixedWeek;
  return { light, hours, temp, co2, rate: t.gross, terms: t, yieldKg, revenue, heatingCost, co2Cost, lightingCost, costs, profit: revenue - costs, humidityPenalty };
}
