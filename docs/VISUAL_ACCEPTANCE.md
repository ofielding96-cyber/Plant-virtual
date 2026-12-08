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
| Panel layout on a 390×844 phone (panel under the 3D view) | ✅ |
| High-contrast mode | ✅ |
| Text rendering | ✅ After fix: the panel showed “nullnull” because native `replaceChildren` prints `null`; DOM helpers are now null-safe |
