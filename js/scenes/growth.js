/**
 * Checkpoint 8 environments: tropism seedling chamber and root apical meristem.
 * Seedling scale: 1 unit = 1 mm. Growth shown over an ACCELERATED, labelled timescale.
 */
import { THREE, PAL, materials, lightRig, backdrop, rng, taperedTube, anchors, instanced, V, curve } from './common.js';
import { createOrgan, growOrgan, organPoints, tipAngle, organLength, rotateOrgan, leftNormal } from '../sim/tropism.js';

/**
 * Seedling growth chamber (V1.1).
 * Each organ is shown as a LONGITUDINAL SECTION (a cutaway inside a translucent epidermis): files of
 * cells with visible cell walls. Auxin is shown only INSIDE the tissues, as a concentration map
 * (shading), never as particles: both flanks always contain auxin; the relative difference across
 * the organ is what matters. In the elongation zones behind the tips, orange arrows show how fast
 * each flank is elongating. Bending comes only from this differential growth: tissue that has
 * already grown keeps its shape when the stimulus changes, and new growth responds to the new stimulus.
 */
export function buildSeedling({ quality }) {
  const low = quality === 'low';
  const group = new THREE.Group(); const mat = materials();
  const lights = lightRig(group, { sky: 0xffffff, ground: 0x556655, key: 0xfff6dd, intensity: 0.9, keyPos: [0, 30, 20] });
  backdrop(group, '#f2f5ef', '#a4b39a');
  // clear growth chamber; the lower half is clear agar, so roots can be seen growing inside it
  const chamber = new THREE.Group(); group.add(chamber);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(40, 46, 10), new THREE.MeshStandardMaterial({ color: 0xdff3ff, transparent: true, opacity: 0.1, depthWrite: false, roughness: 0.05 }));
  glass.position.y = 3; glass.renderOrder = 5; chamber.add(glass);
  chamber.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(40, 46, 10)), new THREE.LineBasicMaterial({ color: 0x8aa0a8 })).translateY(3));
  const agar = new THREE.Mesh(new THREE.BoxGeometry(39.6, 19.8, 9.6), new THREE.MeshStandardMaterial({ color: 0xe9dfb8, transparent: true, opacity: 0.16, depthWrite: false, roughness: 0.6 }));
  agar.position.y = -10.05; agar.renderOrder = 4; chamber.add(agar);
  chamber.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(39.6, 9.6)), new THREE.LineBasicMaterial({ color: 0xb9ad7d })).rotateX(-Math.PI / 2).translateZ(-0.01));
  const plantGroup = new THREE.Group(); chamber.add(plantGroup);

  // lamp + light rays (direction of the light)
  const lamp = new THREE.Group(); group.add(lamp);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(1.6, 20, 14), mat(0xfff2a0, { emissive: 0xffe066, emissiveIntensity: 1.5 }));
  const shade = new THREE.Mesh(new THREE.ConeGeometry(2.6, 2.6, 20, 1, true), mat(0x445566, { side: THREE.DoubleSide, metalness: 0.4 }));
  shade.position.y = 1.2; lamp.add(bulb, shade);
  const lampLight = new THREE.PointLight(0xfff2c0, 300, 80, 1.6); lamp.add(lampLight);
  const rays = new THREE.Group(); group.add(rays);
  const rayMat = new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.55, depthWrite: false });
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 9, 8), rayMat); shaft.position.y = -4.5;
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.4, 12), rayMat); head.position.y = -9.5; head.rotation.x = Math.PI;
    g.add(shaft, head); g.userData.offset = (i - 1.5) * 5; rays.add(g);
  }
  // gravity arrow
  const gravity = new THREE.Group(); group.add(gravity);
  const gMat = mat(0x3a6fd8);
  const gHead = new THREE.Mesh(new THREE.ConeGeometry(1, 3, 12), gMat); gHead.rotation.z = Math.PI; gHead.position.set(-17, -10, 0);
  const gShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 8, 8), gMat); gShaft.position.set(-17, -4, 0);
  gravity.add(gHead, gShaft);

  // ---- organ section meshes (rebuilt as the organs grow)
  const cellMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false });   // flat: the shading is data, not lighting
  const wallMat = new THREE.LineBasicMaterial({ vertexColors: true });
  const arrowMat = new THREE.MeshBasicMaterial({ color: 0xff8a00, side: THREE.DoubleSide, toneMapped: false });
  const flowMat = new THREE.MeshBasicMaterial({ color: 0x4a0072, side: THREE.DoubleSide, toneMapped: false });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe9f5df, transparent: true, opacity: 0.1, depthWrite: false, roughness: 0.3 });
  const parts = { cells: new THREE.Mesh(new THREE.BufferGeometry(), cellMat), walls: new THREE.LineSegments(new THREE.BufferGeometry(), wallMat), arrows: new THREE.Mesh(new THREE.BufferGeometry(), arrowMat), flow: new THREE.Mesh(new THREE.BufferGeometry(), flowMat) };
  for (const m of Object.values(parts)) { m.frustumCulled = false; plantGroup.add(m); }
  let extra = [];   // skins, cotyledons, seed, tips (rebuilt)

  let options = { light: 'left', orientation: 0, hoursPerSecond: 4, playing: true, showAuxin: true, showElongation: true, showLightRays: true, showGravity: true, reset: 0 };
  const MAX_HOURS = 72;
  let shoot, root, hours = 0;
  function reset() {
    hours = 0;
    const o = options.orientation;
    shoot = createOrgan('shoot', 90 - o, 4);
    root = createOrgan('root', -90 - o, 6);
  }
  reset();
  const envFor = () => ({ light: options.light === 'clinostat' ? 'none' : options.light, gravity: options.light !== 'clinostat' && options.gravity !== false });

  // colours
  const C = { shoot: new THREE.Color(PAL.stem), etiolated: new THREE.Color(0xe8e0a0), root: new THREE.Color(0xf3ead2), lowA: new THREE.Color(0xfbf6fd), highA: new THREE.Color(0x6a1b9a),
    shootWall: new THREE.Color(0x24461b), rootWall: new THREE.Color(0x7a6a4a) };
  const tmp = new THREE.Color();
  // relative map: the ramp spans the range the model produces near the tips, so differences are easy to see
  const S = THREE.SRGBColorSpace, lo = C.lowA.getRGB({}, S), hi = C.highA.getRGB({}, S);
  const auxinColour = (base, c) => {   // interpolated in sRGB so the middle of the ramp is a visible mid-purple
    const k = 0.15 + 0.85 * Math.max(0, Math.min(1, (c - 0.34) / 0.32)), b = base.getRGB({}, S), m = (x, y, z) => (x + (y - x) * k) * 0.85 + z * 0.15;
    return new THREE.Color().setRGB(m(lo.r, hi.r, b.r), m(lo.g, hi.g, b.g), m(lo.b, hi.b, b.b), S);
  };
  const WIDEN = 1.8;   // organ widths are exaggerated so the cells can be seen (stated in the legend note)
  const radiusFor = (kind, t) => WIDEN * (kind === 'shoot' ? 0.55 * (1 - 0.25 * t) : 0.42 * (1 - 0.3 * t));

  function sectionOf(o, base, wallCol, buf) {
    const pts = organPoints(o), segs = o.segs, n = segs.length, total = organLength(o);
    // averaged left normals at each point; radius tapers along the organ and rounds off at the tip
    const N = pts.map((_, i) => { const a = leftNormal(segs[Math.max(0, i - 1)].angle), b = leftNormal(segs[Math.min(n - 1, i)].angle); const l = Math.hypot(a.x + b.x, a.y + b.y) || 1; return { x: (a.x + b.x) / l, y: (a.y + b.y) / l }; });
    let along = 0; const rad = pts.map((_, i) => { if (i) along += segs[i - 1].len; const t = along / total, tipDist = total - along; return radiusFor(o.kind, t) * Math.min(1, 0.35 + tipDist / 0.9); });
    const W = [-1, -0.5, 0, 0.5, 1];               // four cell files: two on each flank
    const P = (i, w) => [pts[i].x + N[i].x * w * rad[i], pts[i].y + N[i].y * w * rad[i]];
    for (let i = 0; i < n; i++) {
      const sg = segs[i];
      for (let f = 0; f < 4; f++) {
        const c = f >= 2 ? sg.auxinUpper : sg.auxinLower;     // f ≥ 2: left flank (auxinUpper side)
        const col = options.showAuxin ? auxinColour(base, c) : base;
        const a = P(i, W[f]), b = P(i, W[f + 1]), cc = P(i + 1, W[f + 1]), d = P(i + 1, W[f]);
        buf.cellPos.push(a[0], a[1], 0, b[0], b[1], 0, cc[0], cc[1], 0, a[0], a[1], 0, cc[0], cc[1], 0, d[0], d[1], 0);
        for (let k = 0; k < 6; k++) buf.cellCol.push(col.r, col.g, col.b);
      }
      // cell walls on both faces of the section (just in front of it, never in the same plane)
      for (const z of [0.04, -0.04]) {
        const a = P(i, -1), b = P(i, 1);
        buf.wallPos.push(a[0], a[1], z, b[0], b[1], z);                 // cross wall
        for (const w of W) { const p = P(i, w), q = P(i + 1, w); buf.wallPos.push(p[0], p[1], z, q[0], q[1], z); }
        for (let k = 0; k < 2 + W.length * 2; k++) buf.wallCol.push(wallCol.r, wallCol.g, wallCol.b);
      }
      // elongation arrows (relative growth rate of each flank) in the elongation zone
      if (options.showElongation && sg.zone) {
        const dir = { x: Math.cos(sg.angle), y: Math.sin(sg.angle) }, mid = { x: (pts[i].x + pts[i + 1].x) / 2, y: (pts[i].y + pts[i + 1].y) / 2 }, r = (rad[i] + rad[i + 1]) / 2;
        for (const [side, g] of [[1, sg.gL], [-1, sg.gR]]) {
          const nm = leftNormal(sg.angle), c = { x: mid.x + nm.x * side * r * 0.5, y: mid.y + nm.y * side * r * 0.5 };
          const len = Math.max(0.12, 0.1 + 1.1 * (g - 0.55)), w = 0.05, hw = 0.13, hl = 0.16;
          const s0 = { x: c.x - dir.x * len / 2, y: c.y - dir.y * len / 2 }, s1 = { x: c.x + dir.x * (len / 2 - hl), y: c.y + dir.y * (len / 2 - hl) }, tip = { x: c.x + dir.x * len / 2, y: c.y + dir.y * len / 2 };
          const px = -dir.y, py = dir.x;
          for (const z of [0.08, -0.08]) buf.arrowPos.push(
            s0.x + px * w, s0.y + py * w, z, s1.x + px * w, s1.y + py * w, z, s1.x - px * w, s1.y - py * w, z,
            s0.x + px * w, s0.y + py * w, z, s1.x - px * w, s1.y - py * w, z, s0.x - px * w, s0.y - py * w, z,
            s1.x + px * hw, s1.y + py * hw, z, tip.x, tip.y, z, s1.x - px * hw, s1.y - py * hw, z);
        }
      }
    }
    // lateral auxin movement across the shoot tip (from the side with less auxin to the side with more)
    if (options.showAuxin && o.kind === 'shoot') {
      const zoneSegs = segs.filter(sg => sg.zone); const tipSeg = zoneSegs[zoneSegs.length - 1];
      if (tipSeg && Math.abs(tipSeg.auxinUpper - tipSeg.auxinLower) > 0.04) {
        const i = n - 2 >= 0 ? n - 2 : 0, nm = leftNormal(segs[i].angle), towards = tipSeg.auxinUpper > tipSeg.auxinLower ? 1 : -1, r = rad[i] * 0.75;
        const c = pts[i], from = { x: c.x - nm.x * towards * r, y: c.y - nm.y * towards * r }, to = { x: c.x + nm.x * towards * r, y: c.y + nm.y * towards * r };
        const dx = to.x - from.x, dy = to.y - from.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, px = -uy, py = ux, w = 0.04, hw = 0.11, hl = 0.18;
        const s1 = { x: to.x - ux * hl, y: to.y - uy * hl };
        for (const z of [0.1, -0.1]) buf.flowPos.push(from.x + px * w, from.y + py * w, z, s1.x + px * w, s1.y + py * w, z, s1.x - px * w, s1.y - py * w, z,
          from.x + px * w, from.y + py * w, z, s1.x - px * w, s1.y - py * w, z, from.x - px * w, from.y - py * w, z,
          s1.x + px * hw, s1.y + py * hw, z, to.x, to.y, z, s1.x - px * hw, s1.y - py * hw, z);
      }
    }
    // translucent epidermis around the section
    const curvePts = pts.map(p => V(p.x, p.y, 0));
    if (curvePts.length > 1) {
      const skin = new THREE.Mesh(taperedTube(new THREE.CatmullRomCurve3(curvePts), Math.max(8, curvePts.length * 3), low ? 8 : 12, t => radiusFor(o.kind, t) * 1.06 * Math.min(1, 0.4 + (1 - t) * total / 0.9)), skinMat);
      skin.renderOrder = 3; plantGroup.add(skin); extra.push(skin);
    }
    return { pts, N, rad };
  }

  const setGeo = (mesh, pos, col) => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    if (col) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    if (mesh.isMesh) g.computeVertexNormals();
    mesh.geometry.dispose(); mesh.geometry = g;
  };
  let shootInfo = null, rootInfo = null;
  function rebuild() {
    extra.forEach(m => { plantGroup.remove(m); m.geometry.dispose(); }); extra = [];
    const dark = options.light === 'none' || options.light === 'clinostat';
    const buf = { cellPos: [], cellCol: [], wallPos: [], wallCol: [], arrowPos: [], flowPos: [] };
    shootInfo = sectionOf(shoot, dark ? C.etiolated : C.shoot, C.shootWall, buf);
    rootInfo = sectionOf(root, C.root, C.rootWall, buf);
    setGeo(parts.cells, buf.cellPos, buf.cellCol); setGeo(parts.walls, buf.wallPos, buf.wallCol);
    setGeo(parts.arrows, buf.arrowPos); setGeo(parts.flow, buf.flowPos);
    parts.arrows.visible = options.showElongation; parts.flow.visible = options.showAuxin;
    // cotyledons at the shoot tip, seed coat at the base, root cap at the root tip
    const tip = shootInfo.pts[shootInfo.pts.length - 1], a = tipAngle(shoot) * Math.PI / 180;
    for (const s of [-1, 1]) {
      const c = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), mat(dark ? 0xf0e68c : PAL.leafLight));
      c.scale.set(2.2, 0.35, 1.3); c.position.set(tip.x + Math.cos(a + s * 1.2) * 1.8, tip.y + Math.sin(a + s * 1.2) * 1.8, 0); c.rotation.z = a + s * 0.8 - Math.PI / 2;
      plantGroup.add(c); extra.push(c);
    }
    const seed = new THREE.Mesh(new THREE.SphereGeometry(1.1, 14, 10), mat(0x8a5a32)); seed.scale.set(1.2, 0.8, 0.8); seed.position.z = -0.9; plantGroup.add(seed); extra.push(seed);
    const rt = rootInfo.pts[rootInfo.pts.length - 1], ra = tipAngle(root) * Math.PI / 180;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xd9c49a)); cap.position.set(rt.x, rt.y, 0); cap.rotation.z = ra - Math.PI / 2; plantGroup.add(cap); extra.push(cap);
    // anchors and close-up views follow the growing tips
    const st = shootInfo.pts, sz = Math.max(0, st.length - 4);
    a_.shootTip.set(tip.x, tip.y, 0); a_.rootTip.set(rt.x, rt.y, 0); a_.cotyledon.set(tip.x + 2.5, tip.y + 1, 0); a_.shootMeristem.set(tip.x, tip.y, 0);
    a_.elongation.set(st[sz].x, st[sz].y, 0.5);
    const hi = shoot.segs[Math.max(0, shoot.segs.length - 3)], nm = leftNormal(hi.angle), side = hi.auxinUpper >= hi.auxinLower ? 1 : -1;
    a_.auxin.set(st[sz].x + nm.x * side * 0.4, st[sz].y + nm.y * side * 0.4, 0.3);
    views.shoot.target = [tip.x, tip.y - 2, 0]; views.shoot.pos = [tip.x + 3, tip.y + 1, 20];
    views.root.target = [rt.x + 1.5, rt.y + 1.5, 0]; views.root.pos = [rt.x + 4, rt.y + 2.5, 12];
  }
  function placeLamp() {
    const l = options.light;
    lamp.visible = l === 'left' || l === 'right' || l === 'above';
    const pos = { left: [-25, 8, 0], right: [25, 8, 0], above: [0, 30, 0] }[l] || [0, 30, 0];
    lamp.position.set(...pos);
    lamp.rotation.z = l === 'left' ? Math.PI / 2 : l === 'right' ? -Math.PI / 2 : 0;
    a_.lamp.set(...pos);
    // rays travel from the lamp towards the chamber
    rays.visible = options.showLightRays && (lamp.visible || l === 'uniform');
    rays.children.forEach((g, i) => {
      let from;
      if (l === 'uniform') { const d = [[-1, 0], [1, 0], [0, 1], [0, 1]][i]; from = d; } else from = { left: [-1, 0], right: [1, 0], above: [0, 1] }[l] || [0, 1];
      const off = l === 'uniform' ? (i < 2 ? 0 : (i - 2.5) * 8) : g.userData.offset;
      const start = from[0] ? [from[0] * 21.5, 8 + off, 0] : [off, 27, 0];
      g.position.set(...start); g.rotation.set(0, 0, from[0] ? -from[0] * Math.PI / 2 : 0);
    });
    gravity.visible = options.showGravity && options.light !== 'clinostat';
    const dim = l === 'none' || l === 'clinostat';
    lights.dir.intensity = dim ? 0.3 : l === 'uniform' ? 1.6 : 0.5;
    lights.hemi.intensity = dim ? 0.65 : 1.0;
  }
  let acc = 0;
  function update(dt) {
    if (options.playing && hours < MAX_HOURS && dt > 0) {
      const h = Math.min(dt * options.hoursPerSecond, MAX_HOURS - hours);
      growOrgan(shoot, envFor(), h); growOrgan(root, envFor(), h); hours += h; acc += dt;
      if (acc > 0.12) { acc = 0; rebuild(); }
    }
    window.__seedling = state();
  }
  // world-referenced summary of the elongation zones (used by the panel readout and the tests)
  function zoneSummary(o) {
    const z = o.segs.filter(sg => sg.zone); if (!z.length) return null;
    let upperA = 0, lowerA = 0, upperG = 0, lowerG = 0, litA = 0, shadeA = 0, litG = 0, shadeG = 0;
    const l = options.light, toLight = l === 'left' ? { x: -1, y: 0 } : l === 'right' ? { x: 1, y: 0 } : l === 'above' ? { x: 0, y: 1 } : null;
    for (const sg of z) {
      const nm = leftNormal(sg.angle), leftIsUpper = nm.y >= 0;
      upperA += leftIsUpper ? sg.auxinUpper : sg.auxinLower; lowerA += leftIsUpper ? sg.auxinLower : sg.auxinUpper;
      upperG += leftIsUpper ? sg.gL : sg.gR; lowerG += leftIsUpper ? sg.gR : sg.gL;
      if (toLight) { const leftIsLit = nm.x * toLight.x + nm.y * toLight.y >= 0; litA += leftIsLit ? sg.auxinUpper : sg.auxinLower; shadeA += leftIsLit ? sg.auxinLower : sg.auxinUpper; litG += leftIsLit ? sg.gL : sg.gR; shadeG += leftIsLit ? sg.gR : sg.gL; }
    }
    const k = 1 / z.length, r3 = v => +(v * k).toFixed(3);
    return { segments: z.length, auxinUpperSide: r3(upperA), auxinLowerSide: r3(lowerA), growthUpperSide: r3(upperG), growthLowerSide: r3(lowerG),
      ...(toLight ? { auxinLitSide: r3(litA), auxinShadedSide: r3(shadeA), growthLitSide: r3(litG), growthShadedSide: r3(shadeG) } : {}) };
  }
  const state = () => ({ hours, shootTip: tipAngle(shoot), rootTip: tipAngle(root), shootLength: organLength(shoot), rootLength: organLength(root),
    light: options.light, playing: options.playing, shootZone: zoneSummary(shoot), rootZone: zoneSummary(root),
    shootSegments: shoot.segs.map(sg => +(sg.angle * 180 / Math.PI).toFixed(2)), maxHours: MAX_HOURS });
  const a_ = anchors({ shootTip: [0, 12, 0], rootTip: [0, -8, 0], lamp: [-30, 8, 0], auxin: [2, 6, 0], gravity: [-17, -2, 0], cotyledon: [3, 9, 0], elongation: [1.5, 4, 0], shootMeristem: [0, 10, 0] });
  const views = { overview: { pos: [0, 3, 46], target: [0, 1, 0], fov: 45 }, shoot: { pos: [6, 10, 22], target: [0, 8, 0], fov: 45 }, root: { pos: [4, -6, 22], target: [0, -6, 0], fov: 45 } };
  rebuild(); placeLamp();
  const legend = [
    { label: 'Auxin concentration inside the tissue: lower → higher (relative; both sides always have some)', gradient: [0xfbf6fd, 0xb27fcb, 0x6a1b9a] },
    { label: 'Orange arrows: how fast each side of the elongation zone is growing (longer = faster)', color: 0xff8a00 },
    { label: 'Purple arrow at the shoot tip: auxin moving to the side with more auxin', color: 0x6a1b9a },
    { label: 'Light rays (direction of the light)', color: 0xffd23f },
    { label: 'Gravity (always downwards)', color: 0x3a6fd8 }
  ];
  const legendNote = 'The organs are shown cut open lengthways (a section) so you can see the cells; their width is exaggerated about 2×. Shading is an illustrative concentration map, not individual hormone molecules. Growth is speeded up: tropisms take hours.';
  return {
    group, update, anchors: a_, views, background: 0xeef2ea, minDistance: 5, maxDistance: 120, legend, legendNote,
    setOption(k, v) {
      if (k === 'advance') { const h = Math.min(v, MAX_HOURS - hours); if (h > 0) { growOrgan(shoot, envFor(), h); growOrgan(root, envFor(), h); hours += h; rebuild(); } return; }
      if (k === 'rotate') { rotateOrgan(shoot, v); rotateOrgan(root, v); rebuild(); return; }   // turn the grown seedling; no reset
      options[k] = v;
      if (k === 'light' || k === 'showLightRays' || k === 'showGravity') placeLamp();
      if (k === 'light' && options.light !== 'none') rebuild();
      if (k === 'orientation' || k === 'reset') { reset(); rebuild(); }
      if (k === 'showAuxin' || k === 'showElongation' || k === 'light') rebuild();
    },
    getState: state
  };
}

/** Root apical meristem: longitudinal section of a root tip. 1 unit ≈ 10 µm. */
export function buildMeristem({ quality }) {
  const group = new THREE.Group(); const mat = materials(); const R = rng(17);
  lightRig(group, { sky: 0xffffff, ground: 0x6a6a55, key: 0xfff8e8, intensity: 1.0, keyPos: [4, 10, 14] });
  backdrop(group, '#f3f1e6', '#a8a68a');
  const cellGeo = new THREE.BoxGeometry(1, 1, 1);
  const cells = [], nuclei = [], dividing = [], vac = [];
  const FILES = 9, W = 1.0;
  const zoneOf = y => y < 0 ? 'cap' : y < 5 ? 'meristem' : y < 13 ? 'elongation' : 'differentiation';
  const colour = { cap: 0xe7d8b0, meristem: 0x9fbf6a, elongation: 0xcfe2a6, differentiation: 0xe3ecc6 };
  for (let f = 0; f < FILES; f++) {
    const x = (f - (FILES - 1) / 2) * W;
    const edge = f === 0 || f === FILES - 1;
    const centre = Math.abs(f - (FILES - 1) / 2) <= 0.5;
    let y = 0;
    while (y < 22) {
      const h = y < 5 ? 0.55 + R() * 0.15 : y < 13 ? 0.7 + (y - 5) * 0.28 : 3.0 + R() * 0.4;
      const z = zoneOf(y + h / 2);
      let c = colour[z];
      if (centre && y > 14) c = PAL.lignin;           // xylem differentiating in the centre
      cells.push({ p: [x, y + h / 2, 0], s: [W * 0.94, h * 0.94, 1.2], c });
      if (z === 'meristem') { nuclei.push({ p: [x, y + h / 2, 0.62], s: [0.28, 0.22, 0.05] }); if (R() < 0.18) dividing.push({ p: [x, y + h / 2, 0.64], s: 1 }); }
      else if (z === 'elongation') { nuclei.push({ p: [x + 0.2, y + h * 0.3, 0.62], s: [0.2, 0.2, 0.05] }); vac.push({ p: [x, y + h / 2, 0.61], s: [W * 0.6, h * 0.7, 0.02] }); }
      else if (!(centre && y > 14)) { vac.push({ p: [x, y + h / 2, 0.61], s: [W * 0.75, h * 0.8, 0.02] }); }
      if (edge && y > 14 && R() < 0.6) cells.push({ p: [x + (f === 0 ? -1.6 : 1.6), y + h * 0.5, 0], s: [2.4, 0.35, 0.5], c: colour.differentiation }); // root hair outgrowth from epidermal cell
      y += h;
    }
  }
  // root cap (dome of cells below the meristem)
  for (let ring = 0; ring < 4; ring++) for (let i = 0; i < 9 - ring; i++) {
    const a = Math.PI * (0.1 + 0.8 * (i + 0.5) / (9 - ring)); const rr = 4.6 - ring * 0.9;
    cells.push({ p: [-Math.cos(a) * rr, -Math.sin(a) * rr * 0.75, 0], s: [0.9, 0.6, 1.1], c: colour.cap });
  }
  group.add(instanced(cellGeo, mat(0xffffff, { roughness: 0.7 }), cells));
  group.add(instanced(new THREE.SphereGeometry(1, 12, 8), mat(PAL.nucleus), nuclei));
  group.add(instanced(new THREE.PlaneGeometry(1, 1), mat(0xeef7fa, { roughness: 0.3 }), vac));
  // dividing cells: condensed chromosomes lined up (mitosis)
  const chrom = []; dividing.forEach(d => { for (let k = 0; k < 4; k++) chrom.push({ p: [d.p[0] - 0.24 + k * 0.16, d.p[1], 0.66], s: [0.05, 0.22, 0.05], r: [0, 0, (k % 2 - 0.5) * 0.3] }); });
  const chromMesh = instanced(new THREE.CapsuleGeometry(0.4, 1, 2, 6), mat(0x3a1f5a), chrom); group.add(chromMesh);
  const a = anchors({ cap: [0, -3.4, 0.7], meristem: [0, 2.5, 0.8], dividing: dividing[0]?.p || [0, 2, 0.7], elongation: [0, 9, 0.8], differentiation: [0, 17, 0.8], xylemForming: [0, 19, 0.8], rootHair: [-6.3, 16, 0.3] });
  const views = { overview: { pos: [12, 8, 30], target: [0, 8, 0], fov: 45 }, meristem: { pos: [3, 3, 11], target: [0, 2.5, 0], fov: 45 } };
  function update(dt, t) { chromMesh.scale.set(1, 1 + 0.05 * Math.sin(t * 3), 1); }
  return { group, update, anchors: a, views, background: 0xefeee4, minDistance: 2, maxDistance: 70 };
}
