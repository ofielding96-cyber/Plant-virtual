# Scientific and curriculum audit

**Method.** Each statement in AQA GCSE Biology 8461 within scope (4.1.1, 4.1.2, 4.1.3, 4.2.3.1, 4.2.3.2, 4.3.3, 4.4.1.1–3, 4.4.2, 4.5.4.1, 4.5.4.2, RP6 and RP8) was checked against:

- the stop text for each pathway;
- hotspots;
- activities and questions;
- the tier and Biology-only labelling.

The specification was retrieved during development. Checks were made by reading the content and, where the content is produced by code, by unit tests that pin the science (`tests/*.test.mjs`).

**Limits of the audit.** This is a self-audit by the developer (an AI system). It has **not** been reviewed by a qualified biology teacher or examiner; see LIMITATIONS.md.

## 1. Coverage audit

| Ref | Required content | Covered by | Outcome |
|---|---|---|---|
| 4.1.1.2 | Plant cell organelles; chloroplasts, cell wall, vacuole | c6-cell (3D palisade cell), h-nochloro, q-ps-cells | ✅ Covered |
| 4.1.1.3 | Root hair, xylem, phloem specialisation | c2-hair, c3-xylem, c3-phloem, xylemPhloem activity, er-roothair, er-xylem-phloem | ✅ Covered |
| 4.1.1.5 | Magnification calculations | q-magn, MATHS.magnification, stomata investigation | ✅ Covered |
| 4.1.2.3 | Meristems; plant cloning | c1-cutaway, c8-meristem, tissueCulture, q-clone-why | ✅ Covered |
| 4.1.3.1 | Diffusion; SA:V; exchange surfaces in leaves and roots | c2-hair, c4-spongy, surfaceArea activity, q-root-sa, MATHS.sav | ✅ Covered |
| 4.1.3.2 | Osmosis definition | c2-osmosis, h-membrane, q-osmosis-def, transportCompare | ✅ Covered |
| 4.1.3.3 | Active transport into root hairs; energy from respiration | c2-active, h-protein, q-ions-active, q-transport-diff, q-waterlog | ✅ Covered |
| 4.2.3.1 | Plant tissues and the leaf as an organ; structure ↔ function | CP4 (4 stops), leafMatch, er-leaf | ✅ Covered |
| 4.2.3.2 | Organ system; xylem, phloem, transpiration, translocation; factors; stomata and guard cells; rate calculations | CP3, CP5, transpirationLab, potometer, xylemPhloem, many questions | ✅ Covered |
| 4.3.1.2 / 4.3.1.4 | TMV, rose black spot (context for diagnosis) | c9-health, diagnostics, q-tmv | ✅ Covered as context; full treatment is in Immune Expedition |
| 4.3.3.1 | Ion deficiencies (Bio only); HT signs and identification | c2-active (h-ions), c9-health (+ HT paragraph), diagnostics, q-yellow, simulator chlorosis/stunting | ✅ Covered |
| 4.3.3.2 | Physical defences | h-cuticle mentions the cuticle as a defence | ⚠️ Context only, by design (Immune Expedition) |
| 4.4.1.1 | Endothermic; light transfers energy; word equation; symbols | c6-reaction, molecules environment, reaction activity, q-ps-eq, q-endo, q-symbols, q-light-energy | ✅ Covered |
| 4.4.1.2 | Factors; graphs; HT interaction, 3-factor graphs, inverse square, greenhouse economics; RP6 | c6-limiting, photoLab, rp6, limiting, greenhouse, greenhouseInv, er-limiting, er-evaluate | ✅ Covered; HT gated |
| 4.4.1.3 | Five uses of glucose; nitrate for amino acids | c7-uses, glucoseUses, q-glucose-uses, q-food-soil | ✅ Covered |
| 4.4.2.1 | Respiration continuous, exothermic | c7-respiration, dayNight, simulator, q-respire-always, q-net-exchange | ✅ Covered |
| 4.5.4.1 | Auxin, phototropism, gravitropism; HT gibberellins and ethene; RP8 | c8-photo, c8-gravi, c8-hormones (HT), tropism lab, rp8, er-auxin | ✅ Covered |
| 4.5.4.2 | Uses of auxins, ethene, gibberellins (HT, Bio only) | c9-hormones, hormoneUses, tissueCulture, q-weedkiller, q-ethene-use | ✅ Covered |

## 2. Accuracy issues found and corrected during development

| # | Issue found | Correction |
|---|---|---|
| A1 | Gravitropism sign error: the root bent upwards in an early model. | Corrected the auxin-asymmetry sign (`-0.6*dir.x`). Unit tests now pin the shoot bending up and the root bending down. |
| A2 | Phototropism overshot, with the shoot curling past the light. | Reduced the light coefficient to 0.35; tests check the direction and size of the bend. |
| A3 | Palisade cell: chloroplasts were drawn inside the vacuole (a major misconception risk). | Organelles are now placed in the cytoplasm layer only, and the vacuole is made more opaque. |
| A4 | Phloem: the cut walls faced the camera, so the sieve tubes looked closed. | The cut faces were reoriented so the plates and the open lumen are visible. |
| A5 | Leaf: the lower cuticle hid the stomata, and the guard-cell orientation was wrong. | The occluding geometry was removed and the guard cells reoriented; stomata are now visible from below and in section. |
| A6 | Checkpoint 9 had too few Foundation-tier challenge items. | Added q-heat-why, q-tmv and q-clone-why, all at Foundation level. |

## 3. Classification decisions from reading the specification

- The balanced symbol equation is classed as **Supporting**, because AQA requires the word equation and recognition of the symbols only.
- Gibberellins and ethene (4.5.4.1) and all of 4.5.4.2 are classed as **HT, Biology only**. They are hidden on the KS3 and Foundation pathways.
- Phloem cell detail and the term “potometer” are not in the specification. They are treated as supporting context and as the method, respectively.

## 4. Spot checks of numerical content

- Inverse square law: 100 × (10/20)² = 25 and 100 × (10/25)² = 16. Checked in questions and in the RP6 calculation.
- Potometer volume: π × 0.5² × 30 = 23.55 mm³, which is 4.7 mm³ per minute.
- Field of view: diameter 0.4 mm gives an area of 0.126 mm².
- Magnification: 24 mm ÷ 400 = 60 µm.
- Atom balance for 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂, and for the 12H₂O variant: unit-tested (`tests/molecules.test.mjs`).
- Model behaviour, all unit-tested (`tests/model.test.mjs`):
  - light saturation;
  - which factor is limiting;
  - species optima;
  - respiration rising with temperature and continuing in the dark;
  - transpiration rising with temperature and wind, and falling with humidity;
  - water stress closing stomata;
  - Mg deficiency causing chlorosis and nitrate deficiency causing stunting over days.

## 5. Outstanding issues

None known. See LIMITATIONS.md for simplifications that are deliberate.
