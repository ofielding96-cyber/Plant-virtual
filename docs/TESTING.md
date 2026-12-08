# Testing

This file records the testing that was actually done, and states plainly what was not done.

| Kind of testing | Done? | Where |
|---|---|---|
| Automated data and model tests (Node) | Yes | `tests/*.test.mjs` |
| Automated browser tests (headless Chromium, software WebGL) | Yes | `tests/e2e.mjs`, report in `tests/e2e-report.json` |
| Screenshot review (headless Chromium, software WebGL) | Yes | `tests/gallery.mjs`, images in `docs/screenshots/` |
| Renderer statistics per scene | Yes | `tests/perf.mjs`, see `PERFORMANCE.md` |
| Rendering-artefact probes: z-fighting/shimmer and flashing (V1.1) | Yes | `tests/artefacts.mjs`, report in `tests/artefacts-report.json` |
| Before/after screenshots of the V1.1 corrections | Yes | `tests/v11-shots.mjs`, see `VISUAL_ACCEPTANCE.md` |
| Real devices (school laptops, Chromebooks, iPads, phones) | **No** | — |
| Safari, Firefox, Edge | **No** | Only Chromium was used |
| Screen readers (NVDA, JAWS, VoiceOver, TalkBack) | **No** | — |
| Read-aloud speech output | **No** | Headless browsers have no voices |
| Testing with students or teachers | **No** | — |
| Review by a subject or accessibility specialist | **No** | The curriculum audit is a self-audit |

## 1. Automated data and model tests

Run with:

```bash
node --test tests/*.test.mjs
```

Result on the V1.1 build: **18 passing, 0 failing.** Node runs 11 named data tests in `data.test.mjs` and 4 named tests in `v11.test.mjs`, plus each of the other three files as one test.

`data.test.mjs` (content integrity):

- 9 checkpoints, 30–40 stops, unique ids
- the hotspot count is at least the brief's 50–60
- every stop has an environment, view name, scale, text and valid level
- every lab referenced anywhere exists
- `goto` actions point to real stops, and glossary terms exist
- every specification reference is in the curriculum list
- the misconception register has 27 or more items, and every link resolves
- questions: valid answers, unique ids, an AO split near 40/40/20
- six extended responses with full mark schemes
- each checkpoint challenge has 3–5 questions on every pathway
- all 10 mission ids resolve, with routes for every pathway and length

`model.test.mjs` (the shared plant model), 10 checks:

- light increases rate until another factor limits it
- the reported limiting factor agrees with the model
- the temperature optimum differs by species
- respiration continues in the dark
- humidity reduces transpiration and wind increases it
- water stress closes stomata and reduces CO₂ entry
- stomata respond in minutes, deficiency symptoms take days
- the inverse square law
- sucrose allocation conserves mass
- the day/night cycle

`molecules.test.mjs`:

- atom counts for water, CO₂, O₂, glucose, sucrose, nitrate and Mg²⁺
- valences of H, C and O in the neutral molecules
- no two non-bonded atoms closer than 0.75 Å
- the photosynthesis and respiration equations are balanced

`tropism.test.mjs`:

- shoots bend towards one-sided light
- horizontal shoots grow up and roots grow down
- no bending on a clinostat or in uniform light
- seedlings grown in the dark are longer (etiolation)

`v11.test.mjs` (added in V1.1):

- guard cells: the pore narrows as turgor falls; when closed, the inner edges meet along the whole pore; the length changes by less than 10% (shape change, not scaling)
- gas exchange: stomatal water loss and CO₂ entry fall with closure and are zero when closed; cuticular loss continues and is small; stomatal plus cuticular equals total
- tropism: rotating an organ keeps its grown shape; after further growth, segments behind the elongation zone do not change
- tropism: a vertical organ in the dark has no auxin gradient and does not bend; a horizontal organ has more auxin on the lower side, and the upper side still has some

## 2. Automated browser tests

```bash
npx http-server -p 8123 -s -c-1 .
node tests/e2e.mjs > tests/e2e-report.json
```

The browser was headless Chromium (Playwright) with SwiftShader software WebGL (`--use-gl=angle --use-angle=swiftshader`). Result on the V1.1 build: **ALL BROWSER CHECKS PASSED**, with no page errors, including the 20 V1.1 checks in §7 of the script.

| Area | What was checked | Result |
|---|---|---|
| Stops | All 37 stops on the Advanced pathway in free mode: every hotspot anchor exists in its scene, the camera view exists, there is no "null"/"undefined" text, and every hotspot opens the inspector from the accessible list | 37/37 |
| Labs | All 33 lab ids plus 6 routed ids (challenge, extended-response and question links) render with content, contain no null/undefined/NaN text, raise no errors and close with Esc | 39/39 |
| Investigations | rp6, rp8, potometer, stomata, limiting and greenhouseInv: stepped through all stages, readings collected, then calculations, graph, conclusion, evaluation and "Save investigation". No NaN in output | 6/6 |
| Missions | All 10 `?mission=` links with no saved progress land on the first stop of the mission | 10/10 |
| Keyboard | Tab to Start; Enter begins; Esc skips the intro; N advances; M opens the map; the focus trap holds inside dialogs; H focuses the hotspot list and Enter opens the inspector; V with arrow keys and +/− for the camera; K pauses | Pass |
| Settings | High contrast, large text, dyslexia font and reduced motion apply body classes and persist. Only `botanicalExpedition.*` keys are written to localStorage | Pass |
| Fallback | `?nogl=1` shows the text-mode message and the stop text | Pass |
| Low quality | `?quality=low` at the leaf overview renders | Pass |
| Mobile | A 390×844 viewport has no horizontal overflow | Pass |
| V1.1: navigation | c4-vein → c3-xylem → c5-stoma → c8-photo → c4-vein → c5-stoma: each scene is live with its anchors and there are no errors | Pass |
| V1.1: leaf section | Camera far/near ratio below 6,000 (it was 50,000) | Pass |
| V1.1: xylem | Water tracers and ions present; the largest particle radius is inside the lumen; the column moves upwards | Pass |
| V1.1: stomata | Open: pore > 2.5 µm with vapour and CO₂ flow. Partial: between open and closed. Closed: pore 0, inner edges meet, stomatal water and CO₂ 0, cuticular loss > 0, vapour and CO₂ particles faded out. Guard-cell length changes < 10% | Pass |
| V1.1: shared simulation | In "follow the plant" mode, darkness in the shared model closes the displayed stoma to the model's aperture | Pass |
| V1.1: phototropism | Light from the left and from the right: the tip turns towards the light; the shaded side has more auxin and grows faster; the lit side still has auxin | Pass |
| V1.1: stimulus changes | After 12 h with light from the left, light from the right: mature segments keep their angles exactly and the tip turns back. Turning the seedling 90° rotates every segment by exactly 90° | Pass |
| V1.1: gravitropism | Horizontal: more auxin on the lower side of shoot and root; the shoot's lower side and the root's upper side grow faster; the shoot bends up and the root down. Vertical: no gradient and no bending | Pass |
| V1.1: toggles | Auxin, elongation, light and gravity toggles switch without errors | Pass |
| V1.1: low graphics | c4-vein, c3-xylem, c5-stoma and c8-gravi render in low quality without errors | Pass |
| V1.1: reduced motion | With reduced motion saved, the tropism seedling does not grow until the learner presses Grow | Pass |
| V1.1: saved progress | Visited stops are saved to `botanicalExpedition.progress` | Pass |

### Faults found by these tests and fixed

- **Investigation 2 (RP8 seedlings):** the seedling drawing read points as arrays when they are `{x, y}` objects, so the SVG paths were `NaN`. This is fixed, and the drawing was rescaled so the tallest etiolated seedlings stay inside the box.
- **V1.1, stomata follow-mode test:** the first run failed because the test clicked the already-selected “Follow the plant” radio button, which fires no change event, so the test's own override stayed in place. This was a test fault; the test now selects another state first, as a learner would.
- **Potometer test:** the test clicked "Time 5 minutes" before the previous reading had finished, which software rendering makes slow, so readings were dropped. This was a test fault, not an app fault: the button is correctly disabled while a reading runs. The test and the gallery script now wait until the button is enabled again.
- **Earlier faults** (see `CHANGELOG.md`): literal "null" text from `replaceChildren(null)`, and a Foundation checkpoint 9 challenge with too few questions.

## 3. Screenshot review

`node tests/gallery.mjs` captures 31 screenshots into `docs/screenshots/`, rendered at 1366×800 (mobile at 390×844). The images come from software rendering, so the lighting and anti-aliasing are close to, but not identical to, a GPU. `VISUAL_ACCEPTANCE.md` lists the criteria the images were checked against.

## 4. Rendering-artefact probes (V1.1)

```bash
node tests/artefacts.mjs [baseUrl] [out.json]
```

1. **Shimmer (z-fighting and clip-plane noise).** Every camera view of every scene is rendered off-screen at 480×336, then rendered four more times with the camera nudged by 0.002% of its distance. Ordinary surfaces barely change, but z-fighting and coplanar clip faces flip colour in blotches. The probe reports the percentage of pixels whose colour changes strongly.
2. **Flashing.** The mean brightness of every displayed frame is sampled while the app loads and moves through all 13 scenes. A flash is a jump of more than 40 (on a 0–255 scale) that reverses within 3 frames.
3. **Visibility flicker.** The probe also counts objects that switch from visible to hidden and back within a few frames during the same run.

The same probe was run on the V1.0 build (served from the `Plant-virtual` repository at commit 4c562c0) and on V1.1:

| Measure | V1.0 | V1.1 |
|---|---:|---:|
| Leaf vein view: shimmering pixels | 4.626% | 0.015% |
| Leaf overview | 0.277% | 0.012% |
| Stem bundle view | 0.083% | 0.057% |
| Stoma pore view | 0.014% | 0.005% |
| Xylem overview | 0.081% | 0.03–0.22% (see note) |
| Every other view | ≤ 0.05% | ≤ 0.03% |
| Camera near / far | 0.01 / 500 in every scene | per scene, e.g. leaf 0.06 / 220 |
| Brightness flashes during navigation | 0 | 0 |
| Visibility flicker during navigation | 1 (greenhouse gas streams) | 0 |

Note on the xylem: the remaining changed pixels are the anti-aliased edges of the many small moving water tracers. Hiding the tracers and ions brings the figure to 0%, and it varies between 0.03% and 0.22% with the particles' positions. It is not depth fighting.

Limits: the probes use software rendering (SwiftShader). Real GPUs differ in depth-buffer precision and anti-aliasing, so the same views should be looked at on real classroom devices. The flashing probe samples frames that were actually presented. It cannot detect a flash shorter than one frame, or flashes that appear only on a slower GPU.

## 5. What would be needed next

1. Run the app on the school's real devices, especially low-end Chromebooks and iPads, and record frame rates using the in-app Performance dialog (Tools → Performance).
2. Test in Safari (iPadOS) and Firefox.
3. Do a screen-reader pass with NVDA and VoiceOver on the start form, the route map, the hotspot list, one investigation and the exam practice.
4. Have a biology teacher review the content against the specification and `CURRICULUM_AUDIT.md`.
5. Try a lesson with a small group of students.
