# QA summary

Release 1.1.0 (scientific and visual corrections), 8 December 2026. Release 1.0.0 was earlier the same day.

## Content in the build

| Item | Count |
|---|---:|
| Checkpoints | 9 |
| Stops | 37 (32 core, 2 support, 2 Higher, 1 beyond) |
| Hotspots | 102 (V1.1 added one on cuticular water loss) |
| 3D environments | 13 |
| Investigations (with the 11-stage shell) | 6, including Required Practicals 6 and 8 |
| Activities, simulators and tools | 33 lab entries (V1.1 added “Stomata: open vs closed”) |
| Short questions | 62, worth 81 marks |
| AO balance (by marks) | AO1 34 (42%), AO2 33 (41%), AO3 14 (17%) |
| Extended responses with level mark schemes | 6 |
| Maths skill generators | 10 |
| Misconceptions in the register | 29 |
| Glossary terms | 66 |
| Missions (URL `?mission=`) | 10 |
| Badges | 9, plus a certificate |

## Results

| Check | Result | Detail |
|---|---|---|
| Unit and data tests | ✅ 18 / 18 | `TESTING.md` §1 |
| Browser end-to-end checks (headless Chromium, software WebGL) | ✅ All passed: 37 stops, 39 labs, 6 investigations (including RP8), 10 missions, keyboard, settings, fallback, mobile and 20 V1.1 checks | `TESTING.md` §2, `tests/e2e-report.json` |
| Rendering-artefact probes (shimmer, flashing, visibility flicker) | ✅ Leaf vein shimmer 4.6% → 0.015%; 0 flashes; flicker 1 → 0 | `TESTING.md` §4, `tests/artefacts-report.json` |
| V1.1 before/after screenshots (8 views) | ✅ Reviewed | `VISUAL_ACCEPTANCE.md` (V1.1 section), `screenshots/v1.1/` |
| Curriculum coverage audit | ✅ All in-scope refs covered; 4.3.3.2 is context only by design | `CURRICULUM_AUDIT.md` §1 |
| Accuracy corrections | 6 found and fixed (A1–A6) | `CURRICULUM_AUDIT.md` §2 |
| Visual acceptance (screenshot review) | ✅ After fixes | `VISUAL_ACCEPTANCE.md`, `screenshots/` |
| Performance statistics | Recorded for all 13 scenes (V1.1 build) | `PERFORMANCE.md` |
| Real devices, other browsers, screen readers | ❌ Not done | `TESTING.md`, `LIMITATIONS.md` |
| Teacher, student or specialist review | ❌ Not done | `LIMITATIONS.md` |

## Faults found in the final QA pass

| Fault | Fix |
|---|---|
| Investigation 2 (RP8): the seedling drawings were blank (`NaN` SVG paths) | Points are read as `{x, y}`; the drawing is rescaled so tall seedlings fit |
| Low-quality leaf scene: 251k triangles | Simpler cell geometry in low quality: about 102k–104k |
| Phone layout: the scale bar overlapped the Particle key button | The scale bar sits above it below 520 px wide, and markers draw on top of it |
| Low-quality chloroplast barely lighter than standard (139.8k vs 137.8k triangles) | Fewer lathe segments per thylakoid sac in low quality |
| Potometer and RP6 browser scripts dropped readings under slow rendering | The test scripts now wait for the button to be enabled again (a test fault, not an app fault) |

## V1.1 corrections and faults found during V1.1 QA

| Area | What was wrong | Fix |
|---|---|---|
| Flashing on scene change | Half-built scenes could be drawn for a frame; shaders compiled on first draw; the camera tweened from the previous scene's pose; old markers lingered | Off-screen build and shader compile, then an atomic swap; per-scene entry pose; markers cleared |
| Leaf vascular bundle speckle | Cell end caps lay exactly on the clip plane (coplanar), and the depth range was 50,000:1 | Caps run past the cut or stop short of it; per-scene near and far planes |
| Greenhouse gas streams | Switched on and off when net photosynthesis was near zero | Streams fade their density |
| Xylem | No visible water body | Continuous water column, H₂O tracers at 104.5°, distinct ions, legend, particles contained |
| Stoma | One ring (torus); at aperture 0 the pore stayed open with gas flowing | Two kidney-shaped guard cells; turgor-driven shape; inner walls meet when closed; fluxes from the shared model; cuticular loss shown |
| Auxin | Purple dots outside the organs | Concentration map inside a sectioned tissue, elongation arrows, toggles, legend |
| Tropism behaviour | Changing the light reset the seedling; there was no way to rotate it; bending finished within a few hours | Light changes keep the grown shape; rotate buttons; slower, gradual bending |
| Test fault | The stoma follow-mode check clicked an already-selected radio button | The test selects another state first |

## Known risks

- Frame rates on real classroom hardware are unknown. The flagship scenes are the heaviest; low-quality mode is available.
- The scientific audit is a self-audit and needs a teacher's review before classroom use.
- Accessibility features are built in but have not been verified with assistive technology.
- The V1.1 rendering checks used software rendering. Depth precision and anti-aliasing differ on real GPUs, so the leaf vein, xylem and stoma views should be checked on classroom devices.
- Tropism timings are illustrative: about 24 h for a horizontal shoot and about 12 h for a root. The model is qualitative, and the auxin values are relative.
