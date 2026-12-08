# Changelog

## 1.1.0 — 2026-12-08

Scientific and visual corrections. No curriculum content was added or removed, and all existing stops, labs, investigations, assessments and missions are kept.

**Rendering and flashing**

- Scenes are now built and their shaders compiled off-screen, then swapped in a single frame. Before, a half-built scene could appear for a frame, and shaders compiled on first draw, causing a stall and a flash.
- A newer navigation request now cancels an older scene build that is still running.
- The camera enters each scene from that scene's own pose, so it no longer tweens from the previous scene's coordinates. OrbitControls no longer fights the transition, and leftover camera momentum is cleared.
- Hotspot markers from the previous scene are removed as soon as the scene changes.
- Each scene now sets its own near and far planes, replacing the global 0.01–500 range.
- **Leaf vascular bundle speckle fixed.** Cell ends lay exactly on the cutting plane; they now run past the cut or stop short of it. Measured shimmer in the vein view fell from 4.6% of pixels to 0.015% (see `TESTING.md` §4).
- Translucent layers have a fixed draw order.
- Particle streams fade in and out instead of switching. This fixes the greenhouse CO₂/O₂ streams flickering when net photosynthesis was near zero.
- Low-quality chloroplast: fewer segments per thylakoid sac.

**Xylem**

- A continuous water column fills the vessel.
- Water molecules are drawn as one O and two H atoms at 104.5°.
- Nitrate and magnesium ions have distinct shapes.
- Everything moves upwards together, labelled “towards the leaves”, at a speed linked to the shared simulation's transpiration rate.
- All particles stay inside the lumen (checked by a test).
- The scene has its own legend.

**Stomata and guard cells**

- The stoma was rebuilt with two separate kidney-shaped guard cells, each with a wall that is thicker on the inner side, chloroplasts, and a ring of epidermal cells around it.
- Turgor changes the guard cells' shape, not their size. Open, partially open and closed are separate states; when closed, the inner walls meet.
- The pore leads into the sub-stomatal air space.
- Water vapour and CO₂ through the pore decrease, then stop, as the stoma closes. Cuticular water loss is shown separately and continues.
- The stop's controls: a guard-cell state selector (including “follow the plant”), and the shared simulation's light and soil-water sliders, with a live readout.
- New lab: **Stomata: open vs closed** (`stomaCompare`).
- New hotspot on cuticular water loss.
- The plant model gained `gasExchange()`, which splits stomatal from cuticular water loss.

**Auxin and tropisms**

- Auxin is shown only inside the tissue, as a relative concentration map on a longitudinal section with visible cells. The floating purple dots were removed.
- Both sides always contain auxin.
- Orange arrows show the elongation rate on each flank of the elongation zones.
- An arrow shows auxin moving across the shoot tip.
- Separate toggles for auxin, elongation, light direction and gravity direction.
- Play, pause, speed and “+6 hours” controls; under reduced motion, growth waits for the learner.
- The seedling can be turned 90° either way without resetting or straightening. Only new growth responds.
- Changing the light no longer resets the seedling.
- Phototropism shows the lamp and its light rays. Roots grow in clear agar. Growth runs to 72 hours.
- Bending is now gradual: about 24 h for a horizontal shoot, about 12 h for a root.
- A vertical seedling has no auxin gradient.

**Tests**

- New unit tests (`tests/v11.test.mjs`).
- New browser checks (`tests/e2e.mjs` §7).
- A rendering-artefact probe (`tests/artefacts.mjs`).
- Before/after screenshots (`tests/v11-shots.mjs`, `docs/screenshots/v1.1/`).

## 1.0.0 — 2026-12-08

First release.

**Development sequence**

1. Flagship environments (soil/root hair, leaf, chloroplast) built and corrected through screenshot review.
2. The remaining ten environments.
3. The shared plant, tropism, molecule and greenhouse models, each with unit tests.
4. Content data: stops, glossary, misconceptions, questions and curriculum.
5. Labs, investigations and assessment.
6. App shell.
7. Browser checks and documentation.

**Fixes made during development**

- Tropism sign and overshoot.
- Palisade organelles drawn in the vacuole.
- Phloem orientation.
- Leaf stomata hidden by geometry.
- Stoma clipping.
- Soil occlusion.
- Background plants that looked like conifers.
- Lamp direction.
- The diagnostics camera view.
- Null text in panels.
- Too few Checkpoint 9 Foundation challenge items.
- Seedling drawing in Investigation 2 (RP8) produced NaN paths; it is now rescaled to fit.
- Leaf scene in low quality: simpler cell geometry (251,392 → 104,320 triangles at the leaf overview).
- Chloroplast in low quality: fewer segments per thylakoid sac (about 138k → 78k triangles).
- Phone layout: the scale bar no longer hides under the Particle key, and markers draw above it.

See `docs/VISUAL_ACCEPTANCE.md` and `docs/CURRICULUM_AUDIT.md` for details.
