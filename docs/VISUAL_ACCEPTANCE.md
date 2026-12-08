# Visual acceptance

The brief asked for the three **flagship environments** to be built and inspected first: root hairs in soil, the leaf cross-section and the chloroplast. Each was:

- rendered headlessly (Playwright + SwiftShader, 1280×800, `tests/shoot.mjs` with `tests/viewer.html`);
- inspected visually against the supplied reference images (root hair SEM, leaf SEM and stained section, 3D leaf diagram);
- corrected, then re-rendered.

The other ten environments were then built and checked in the same way. Screenshots are in `docs/screenshots/`.

**Limits of this check.** Every rendered image was inspected by the developer (an AI model reading the screenshots). No human visual review has taken place, and SwiftShader output can differ slightly from real GPUs.

## Flagship 1 — soil and root hair zone (`soilRoot`)

| Criterion | Result |
|---|---|
| Root hairs are outgrowths of single epidermal cells | ✅ Hairs flare from their own cells; the featured cell is translucent and continuous with its hair |
| Soil particles, water films and air spaces are legible and do not block the views | ✅ After fix: soil particles were too large and faceted and blocked the camera; the corridor around the camera path was cleared, particles made smaller and smoother, and films lightened |
| Osmosis and active transport are visually distinct | ✅ Water particles stream in with no energy flashes; ions pass through carrier proteins with yellow flashes and mitochondria nearby |
| Cut end shows radial anatomy | ✅ Cortex, endodermis (Casparian strip marked) and tetrarch xylem |

## Flagship 2 — leaf section (`leaf`)

| Criterion | Result |
|---|---|
| Correct layer order and proportions | ✅ Cuticle, upper epidermis, palisade, spongy mesophyll with vein, lower epidermis |
| Stomata visible with guard cells | ✅ After fix: a lower cuticle box was hiding the stomata and the guard cells were mis-oriented |
| Chloroplasts in palisade cells, with more than in the spongy cells | ✅ Speckle texture plus 3D chloroplasts in the cut row |
| Air spaces connected to a sub-stomatal cavity | ✅ Includes a fly-through air channel |
| Light rays do not dominate the scene | ✅ After fix: opacity reduced to 0.045 and rays narrowed |

## Flagship 3 — chloroplast (`chloroplast`)

| Criterion | Result |
|---|---|
| Double membrane | ✅ Half shells with rims |
| Grana are stacks of separate sacs | ✅ After fix: grana were too few and too large; now there are more, smaller grana, and the lumen is visible in the cut sacs |
| Stroma contents | ✅ Lamellae, starch, plastoglobuli, ribosomes, DNA |

## Other environments

| Environment | Issue found | Fix |
|---|---|---|
| plantWorld | Background plants looked like conifers; foreground leaves were dark and small | Background replaced with leafy columns; leaves made larger, lighter and emissive |
| phloem | Sieve tubes looked closed | Cut faces reoriented towards the camera |
| palisadeCell | Rim lines were wrong; organelles appeared inside the vacuole | Rims now built from the profile; organelles placed in the cytoplasm layer only |
| stoma | Looked like a doughnut, or was half cut | Clip plane moved; guard cells modelled as 0.94π arcs |
| seedling | Lamp shade faced the wrong way | Rotation sign fixed |
| research (diagnostics view) | A post blocked the camera | Posts moved and camera adjusted |
| stem, xylem, molecules, meristem | No defects found | — |

## App shell

| Check | Result |
|---|---|
| Hotspot markers sit on their anchors, with labels that can be turned off | ✅ |
| Panel layout on a 1366×800 laptop | ✅ |
| Panel layout on a 390×844 phone (panel under the 3D view) | ✅ After fix: the scale bar overlapped the Particle key button. It now sits above it on narrow screens, and hotspot markers draw on top of the (decorative) scale bar |
| High-contrast mode | ✅ |
| Text rendering | ✅ After fix: the panel showed “nullnull” because native `replaceChildren` prints `null`; DOM helpers are now null-safe |

## V1.1 — scientific and visual corrections

The eight views named in the V1.1 brief were captured before the changes (from the V1.0 build) and after them, with `node tests/v11-shots.mjs before|after`. Both runs used the same viewport (1366×800), browser and software renderer. Images are in `docs/screenshots/v1.1/`. The tropism "after" shots are grown deterministically to a fixed simulated time, using the scene's "+hours" step; the "before" shots used V1.0's free-running growth. The same limits apply as above: the images were inspected by the developer (an AI model), not by a person.

| View | Before (V1.0) | After (V1.1) | Criteria checked in the after image |
|---|---|---|---|
| Leaf vascular section (`c4-vein`) | `before-01-leaf-section.png`: speckled vein, 4.6% of pixels flickering under sub-pixel camera movement | `after-01-leaf-section.png` | ✅ Clean xylem and phloem cut faces with water visible in the xylem; no speckle (shimmer 0.015%) |
| Xylem water (`c3-xylem`) | `before-02-xylem-water.png`: pale streaks and scattered ion shapes, no visible water body | `after-02-xylem-water.png` | ✅ Pale-blue continuous column; H₂O drawn as O + 2 H at 104.5°; nitrate and Mg²⁺ ions in distinct shapes; "towards the leaves" label; all particles inside the lumen (largest radius 1.28 vs lumen 1.35) |
| Open stoma (`c5-stoma`) | `before-03-stoma-open.png`: one ring (torus) instead of two separate guard cells | `after-03-stoma-open.png` | ✅ Two separate kidney-shaped guard cells with chloroplasts, thick inner walls and a wide pore (3.2 µm); vapour leaving and CO₂ entering through the pore |
| Partially open stoma | `before-04-stoma-partial.png` | `after-04-stoma-partial.png` | ✅ Narrower pore (1.3 µm); fewer vapour and CO₂ particles (about half the open-stoma rates) |
| Closed stoma | `before-05-stoma-closed.png`: one ring-shaped (torus) guard-cell pair that still showed an open pore with gas particles at aperture 0 | `after-05-stoma-closed.png` | ✅ Inner walls meet along the whole pore; guard cells straighter but the same length (10.4 vs 11 µm); no vapour or CO₂ through the pore; cuticular loss continues |
| Shoot phototropism (`c8-photo`, shoot view, 10 h) | `before-06-shoot-phototropism.png`: auxin as purple dots outside the shoot and root, on both sides | `after-06-shoot-phototropism.png` | ✅ Section with cells; shaded side deep purple, lit side paler but not empty; longer orange arrows on the shaded side; lateral auxin arrow points to the shaded side; light rays show direction; tip has turned 28° towards the light |
| Root gravitropism (`c8-gravi`, root view, 4 h) | `before-07-root-gravitropism.png` | `after-07-root-gravitropism.png` | ✅ More auxin on the lower side of the root tip; the upper side has the longer elongation arrow; the tip curves down; the older root behind the zone keeps its earlier shape |
| Shoot gravitropism (`c8-gravi`, overview, 8 h) | `before-08-shoot-gravitropism.png` | `after-08-shoot-gravitropism.png` | ✅ More auxin and longer arrows on the lower side of the shoot; shoot curving up while the root curves down; gravity arrow shown |

**Issues found while reviewing the V1.1 images, and fixed before the final capture**

| Issue | Fix |
|---|---|
| Xylem water tint too weak, then so strong that the lignin looked grey | Wall tint and column opacity tuned (column opacity 0.27) |
| "Towards the leaves" label clipped by the vessel wall | Drawn on top, with the arrow drawn in the label |
| Chloroplasts poked out through the guard-cell walls | Placed inside a translucent protoplast at 0.6 of the radius |
| The section view cut along the pore instead of across it | Stoma rotated 90°, so the section is the classic cross-section with the cavity below |
| Tropism: the auxin shading was too faint to read (lit shading, then a linear-space colour ramp) | Unlit colours with no tone mapping, interpolated in sRGB, over the model's working range; organ widths exaggerated about 2× (stated in the legend) |
| Tropism: organs reached their final angle within a few simulated hours, so the gradient vanished almost at once | Bending gains lowered: a horizontal shoot takes about 24 h and a root about 12 h |
| Root close-up framed too wide, with the gravity arrow dominating | Camera brought closer to the root tip |
