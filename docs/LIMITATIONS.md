# Known limitations

## Testing and review

- **No human review.** No qualified biology teacher, examiner, accessibility specialist or student has reviewed the app. The scientific and curriculum audit is a self-audit.
- **No real-device testing.** All browser tests ran in headless Chromium with SwiftShader software WebGL. Nothing was tested on real school laptops, iPads, Chromebooks, or in Safari or Firefox. Frame rates measured with SwiftShader do not represent real hardware.
- **Screen readers not tested.** The app uses semantic HTML, ARIA labels, live regions and focus management, but it has not been tested with NVDA, JAWS or VoiceOver.
- **Read-aloud** depends on the browser's `speechSynthesis` voices. Headless test browsers have none, so speech output was not tested.

## Assets and series

- **No assets from earlier expeditions.** Assets from the previous six expeditions were not supplied, so nothing was reused, and visual consistency with those apps could not be checked.
- **Cross-expedition links** describe intended series coverage; they were not checked against the other apps.
- **Reference images not bundled.** The 15 supplied reference images were used only for comparison during development, because their copyright status is unknown.

## Simulation

- **Illustrative models.** The plant, transpiration, tropism and greenhouse models produce relative units, not real measurements. Shapes and directions are right, magnitudes are illustrative, and greenhouse prices are invented round numbers.
- **Translocation** sends sucrose to sinks in proportion to sink strength. This is a deliberate simplification of pressure flow.
- **Stomatal densities** in Investigation 4 are representative values, not measurements from a specific cultivar.

## Content and features

- **Extended responses are self-assessed.** By design there is no automatic marking of free text; learners tick indicative points and choose a level.
- **English only.** Interface strings are centralised (`js/data/strings.js`), but educational content is in data files and is not yet translated.
- **Progress stays on one device.** It lives in `localStorage` and does not sync between devices. A JSON export/import is provided.
- **Hotspot count is high.** There are 101 hotspots, against the brief's “about 50–60”. Many are short labels; none were removed, because each maps to a specification point or misconception.
- **Plant defences (4.3.3.2)** are mentioned only in context; they are covered in Immune Expedition.
