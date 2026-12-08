/**
 * Guard-cell shape as a function of turgor (V1.1). Pure; shared by the 3D stoma, the
 * open/closed comparison tool and the unit tests. Units: 1 unit ≈ 2 µm.
 *
 * aperture 0–1 stands for guard-cell turgor. Each cell is a curved, kidney-shaped tube along the
 * pore (x axis). Its inner (pore-side) edge sits at zi(u) = AMAX·aperture·(1 − u²), u = x/L ∈ [−1, 1].
 * Turgid cells bow apart (zi > 0: open pore); flaccid cells straighten until zi = 0 along the whole
 * length — the inner walls meet and the pore is closed. Cells also lengthen and fatten slightly when
 * turgid. The two cells always meet at their ends (the poles), where their cross-section tapers to 0.
 */
export const GUARD = { L0: 2.6, RZ0: 0.62, RY0: 0.72, AMAX: 0.8, UM_PER_UNIT: 2, WALL_INNER: 0.2, WALL_OUTER: 0.06 };

export const guardTaper = u => Math.sqrt(Math.max(0, 1 - u ** 6)) * (0.62 + 0.38 * Math.sqrt(Math.max(0, 1 - u * u)));

export function guardShape(aperture, u) {
  const ap = Math.max(0, Math.min(1, aperture)), t = guardTaper(u), a = GUARD.AMAX * ap;
  const rz = GUARD.RZ0 * (0.88 + 0.12 * ap) * t, ry = GUARD.RY0 * (0.92 + 0.08 * ap) * t;
  const zi = a * (1 - u * u);
  return { x: GUARD.L0 * (1 + 0.06 * ap) * u, t, rz, ry, zi, zo: zi + 2 * rz };
}

/** Pore width at its middle, in µm (0 when closed). */
export const poreWidthUm = aperture => 2 * guardShape(aperture, 0).zi * GUARD.UM_PER_UNIT;
/** Length of one guard cell, in µm. */
export const guardLengthUm = aperture => 2 * guardShape(aperture, 1).x * GUARD.UM_PER_UNIT;

/** Named states used by the stop controls and the comparison tool. */
export const STOMA_STATES = [
  { id: 'open', label: 'Fully open', aperture: 1, turgor: 'Guard cells turgid: they have taken in water by osmosis and bow apart.' },
  { id: 'partial', label: 'Partially open', aperture: 0.4, turgor: 'Guard cells partly turgid: less curved, so the pore is narrower.' },
  { id: 'closed', label: 'Closed', aperture: 0, turgor: 'Guard cells flaccid: they have lost water, straightened and their inner walls meet. No pore remains.' }
];
