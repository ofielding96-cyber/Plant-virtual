# Botanical Expedition: The Secret Life of Plants

*From root tip to leaf — discover how plants transport, photosynthesise, grow and survive.*

**Biology Expeditions, Expedition 7** (after Bloodstream, Digestive, Cellular, Renal, Respiratory and Immune). An immersive 3D web app for **AQA GCSE Biology 8461** (ages 14–16), with a KS3 pathway and an Advanced enrichment pathway.

The expedition follows water from the soil, through the roots and xylem, to the leaves. It then follows the sugar the leaves make to every growing part of the plant, zooming from the whole plant down to individual molecules.

## Quick start

```bash
npx http-server -p 8080 .
```

Then open http://localhost:8080. Any static server works. Opening `index.html` directly from the file system does not work, because browsers block ES modules there. To deploy on GitHub Pages, see `docs/DEPLOYMENT.md`.

There is no build step, no backend and no external requests. Three.js and the fonts are bundled.

## What's inside

**Route**

- 9 checkpoints, 37 guided stops and 102 hotspots.
- 13 interactive 3D environments: greenhouse plant, soil and root hair, stem, xylem, phloem, leaf section, stoma, palisade cell, chloroplast, molecules, seedling chamber, root meristem and research centre.

**Pathways, lengths and modes**

- 4 pathways: KS3, GCSE Foundation, GCSE Higher, Advanced.
- 3 lengths: Express, Core, Full.
- Guided and free modes.
- 10 mission links, plus `?stop=`, `?practical=`, `?lab=`, `?pathway=`, `?quality=low` and `?skipIntro`.

**Simulation**

- A living-plant simulator runs throughout the session. Its model drives the 3D scenes (xylem and phloem flow, stomata, gas particles, root uptake).
- A substance tracker follows water, CO₂, O₂, glucose, sucrose, nitrate and Mg²⁺.

**Investigations**

- 6 full investigations: RP6 pondweed, RP8 seedlings, potometer, stomatal density, interacting limiting factors (HT) and greenhouse optimisation (HT).
- Each has objective → prediction → variables → method → experiment → table → calculations → graph → conclusion → evaluation → feedback, and saves to the journal.

**Activities**

- 11 activities.
- 7 simulators/labs: transpiration, limiting factors, source–sink, day–night, tropism, greenhouse optimiser, living plant.

**Assessment**

- 62 exam-style items tagged AO1/AO2/AO3 (44/36/21% of marks, including extended responses).
- 6 six-mark extended responses with levels-based mark schemes, model answers and self-assessment. There is no keyword auto-marking.
- 9 checkpoint challenges and badges, with a printable certificate.
- Maths-skills generator covering 10 skills.

**Reference tools**

- Field journal with print and export.
- Glossary of 66 terms, with syllable breakdowns and word roots.
- Misconception checker covering 29 entries (the 27 from the brief plus 2).
- Curriculum filter by specification point.

**Accessibility**

- Full keyboard operation; press `?` for shortcuts. Arrow keys orbit the 3D view.
- Reduced motion, high contrast, large text and a dyslexia-friendly font.
- Read-aloud, pause, and labels that can be turned off.
- Text descriptions for every graph.
- An accessible list of hotspots.
- Low-graphics mode, and a text-mode fallback when WebGL is unavailable.

## Project layout

```
index.html, css/style.css
js/main.js                 app shell (route, panels, hotspots, settings, URL parameters)
js/core/engine.js          renderer, camera transitions, projection
js/scenes/*.js             13 procedural 3D environments
js/sim/*.js                plant model, molecules, tropism, greenhouse economics (pure, unit-tested)
js/data/*.js               stops, questions, glossary, misconceptions, curriculum, interface strings
js/labs/*.js               activities, simulators, investigations, assessment, journal
js/ui/*.js                 DOM helpers, dialogs, storage, graphs
tests/                     Node unit and data tests, Playwright browser checks
tools/gen-docs.mjs         generates docs from the data files
docs/                      documentation and screenshots
```

## Tests

```bash
node --test tests/*.test.mjs
```

This runs the unit and data-integrity tests.

```bash
npx http-server -p 8123 -s . &
```

```bash
node tests/e2e.mjs
```

These two commands run the browser checks; they need Playwright with Chromium. `node tests/artefacts.mjs` runs the rendering-artefact probes, and `node tests/v11-shots.mjs after` captures the V1.1 comparison screenshots. See `docs/TESTING.md` for what has and has not been tested.

## Documentation

`docs/`:

- CURRICULUM_MATRIX, CURRICULUM_AUDIT, SCIENTIFIC_DESIGN, MISCONCEPTIONS
- ASSESSMENT_COVERAGE, PRACTICALS
- VISUAL_ACCEPTANCE, TESTING, PERFORMANCE, QA_SUMMARY, LIMITATIONS
- ATTRIBUTION, DEPLOYMENT
- `screenshots/` (`screenshots/v1.1/` holds the V1.1 before/after pairs)

Version 1.1.0. See `CHANGELOG.md`.

## Licence and attribution

Original code and content. Three.js is MIT-licensed; Atkinson Hyperlegible and OpenDyslexic are under the SIL OFL. See `docs/ATTRIBUTION.md`. Not affiliated with or endorsed by AQA.
