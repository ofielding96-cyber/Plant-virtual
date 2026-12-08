/**
 * Tropism growth model (pure, shared by the 3D seedling and Required Practical 8).
 * An organ (shoot or root) is a chain of short segments in a 2D plane. Only the
 * elongation zone behind the tip grows. Auxin is redistributed:
 *  - unilateral light → auxin moves to the SHADED side of the shoot;
 *  - gravity → auxin accumulates on the LOWER side of shoots and roots.
 * Shoot cells elongate MORE where auxin is high; root cells elongate LESS where
 * auxin is high (roots are far more sensitive to auxin). Differential
 * elongation bends the organ. Times are in simulated hours.
 */
export const TROPISM = {
  shoot: { rate: 0.55, zone: 6, bend: 0.022, segLen: 0.5 },   // mm/h, elongation zone (mm), bend gain
  root:  { rate: 0.75, zone: 2.5, bend: 0.04, segLen: 0.5 }
};

export function createOrgan(kind, angleDeg, length = 3) {
  const segs = [];
  const n = Math.max(1, Math.round(length / TROPISM[kind].segLen));
  for (let i = 0; i < n; i++) segs.push({ len: length / n, angle: angleDeg * Math.PI / 180, auxinUpper: 0.5, auxinLower: 0.5 });
  return { kind, segs };
}

export function organLength(o) { return o.segs.reduce((a, s) => a + s.len, 0); }

/** Tip direction in degrees (0 = right, 90 = up). */
export function tipAngle(o) { return o.segs[o.segs.length - 1].angle * 180 / Math.PI; }

/**
 * Advance growth.
 * env: { light: 'none'|'uniform'|'left'|'right'|'above', lightAngleDeg?: number, gravity: true|false (false = clinostat) }
 * genetic variation handled by caller (rateFactor).
 */
export function growOrgan(o, env, hours, rateFactor = 1) {
  const p = TROPISM[o.kind];
  const dark = env.light === 'none';
  const etiolation = o.kind === 'shoot' && dark ? 1.5 : 1;   // shoots grow longer in darkness
  const steps = Math.max(1, Math.ceil(hours / 0.25));
  const dt = hours / steps;
  for (let s = 0; s < steps; s++) {
    let dist = 0;
    for (let i = o.segs.length - 1; i >= 0; i--) {
      const seg = o.segs[i];
      dist += seg.len;
      // mature tissue behind the elongation zone keeps its shape: it no longer elongates or bends
      if (dist > p.zone) { seg.auxinUpper = seg.auxinLower = 0.5; seg.gL = seg.gR = 0; seg.zone = false; continue; }
      const dir = { x: Math.cos(seg.angle), y: Math.sin(seg.angle) };
      // stimulus asymmetry: positive → more auxin on the organ's "left" side (rotating dir by +90°)
      let asym = 0;
      if (env.gravity !== false) asym += -0.6 * dir.x;          // horizontal organ: auxin accumulates on the lower flank
      if (o.kind === 'shoot' && !dark && env.light !== 'uniform') {
        const la = (env.lightAngleDeg ?? (env.light === 'left' ? 180 : env.light === 'right' ? 0 : 90)) * Math.PI / 180;
        const toLight = { x: Math.cos(la), y: Math.sin(la) };
        // auxin moves away from the light: towards the side opposite the light
        const cross = dir.x * toLight.y - dir.y * toLight.x;     // >0: light is on the organ's left
        asym += -0.5 * cross;
      }
      asym = Math.max(-0.45, Math.min(0.45, asym));
      // left side = upper side for an organ pointing right; store as left/right
      seg.auxinUpper = 0.5 + asym / 2;   // "left" side of the organ
      seg.auxinLower = 0.5 - asym / 2;   // "right" side of the organ
      // elongation of each flank
      const resp = c => o.kind === 'shoot' ? 0.4 + 1.2 * c : 1.6 - 1.4 * c;   // shoot promoted, root inhibited
      const gL = resp(seg.auxinUpper), gR = resp(seg.auxinLower);
      seg.gL = gL; seg.gR = gR; seg.zone = true;            // relative elongation rate of each flank (for display)
      const zoneShare = seg.len / p.zone;
      const growth = p.rate * etiolation * rateFactor * dt * zoneShare * (gL + gR) / 2;
      seg.len += growth;
      // left flank faster → organ bends to the right (clockwise) and vice versa
      seg.angle += -(gL - gR) * p.bend * rateFactor * dt * 6;
    }
    // keep segments short: split the tip segment when it gets long
    const tip = o.segs[o.segs.length - 1];
    if (tip.len > p.segLen * 1.6) { const h = tip.len / 2; tip.len = h; o.segs.push({ ...tip, len: h }); }
    // gravity sign correction: for organs pointing left, "lower" side is the right flank — handled by dir.x sign above
  }
  // carry angles forward so the tip follows the bending of the zone
  for (let i = 1; i < o.segs.length; i++) {
    const prev = o.segs[i - 1], cur = o.segs[i];
    if (Math.abs(cur.angle - prev.angle) > Math.PI / 2) cur.angle = prev.angle + Math.sign(cur.angle - prev.angle) * Math.PI / 2;
  }
  return o;
}

/**
 * Turn the whole organ (e.g. when the pupil rotates the seedling) about its base. Tissue that has
 * already grown keeps its shape; only new growth in the elongation zone responds to the new stimulus.
 */
export function rotateOrgan(o, deg) {
  const d = deg * Math.PI / 180;
  for (const s of o.segs) s.angle += d;
  return o;
}

/** Unit vector pointing to the organ's LEFT flank (direction rotated +90°): the "auxinUpper" side. */
export const leftNormal = angle => ({ x: -Math.sin(angle), y: Math.cos(angle) });

/** Points of the organ (mm) from its base at (x0, y0). */
export function organPoints(o, x0 = 0, y0 = 0) {
  const pts = [{ x: x0, y: y0 }]; let x = x0, y = y0;
  for (const s of o.segs) { x += Math.cos(s.angle) * s.len; y += Math.sin(s.angle) * s.len; pts.push({ x, y }); }
  return pts;
}

/** Curvature measured as in the practical: angle of the tip relative to the starting direction (degrees). */
export function curvature(o, startDeg) {
  let d = tipAngle(o) - startDeg; while (d > 180) d -= 360; while (d < -180) d += 360; return d;
}
