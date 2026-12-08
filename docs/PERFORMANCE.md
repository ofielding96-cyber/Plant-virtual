# Performance

## How these numbers were measured

The numbers come from `node tests/perf.mjs`, saved in `tests/perf-report.json`. The setup was headless Chromium at 1366×800 with **SwiftShader software WebGL**, on a cloud container with no GPU. For each of the 13 environments the probe loads the first stop that uses it, waits 4 s, and reads the engine's own statistics (the same figures as Tools → Performance in the app).

- **Draw calls and triangles** depend only on the scene, not the device, so they hold on any machine.
- **Frame rates** here are from a CPU emulating a GPU. They are **not** a prediction of real-device performance; a real integrated GPU is typically many times faster. They are useful only to compare scenes with each other.
- **Load time** is from navigation until the app reports ready, served from localhost. It does not include download time over a school network.

**No real-device measurements were made.** See "What to check on real devices" below.

## Results per environment (V1.1 build)

| Environment | Draw calls | Triangles (standard) | Triangles (low) | Fps standard / low (SwiftShader) | Ready (ms, standard) |
|---|---:|---:|---:|---:|---:|
| plantWorld (greenhouse, CP1/CP9) | 44 | 78,745 | 50,007 | 15 / 23 | 2,291 |
| soilRoot (flagship) | 26 | 204,184 | 147,824 | 11 / 16 | 2,282 |
| stem | 28 | 34,544 | 33,144 | 11 / 11 | 4,401 |
| xylem | 16 | 136,666 | 27,922 | 17 / 24 | 2,099 |
| phloem | 64 | 28,996 | 28,276 | 19 / 27 | 1,904 |
| leaf (flagship) | 41 | 323,964 | 98,296 | 12 / 12 | 9,075 |
| stoma | 21 | 47,744 | 21,712 | 12 / 21 | 2,656 |
| palisadeCell | 19 | 42,712 | 35,584 | 11 / 14 | 2,521 |
| chloroplast (flagship) | 17 | 139,808 | 77,728 | 11 / 12 | 3,153 |
| molecules | 164 | 45,952 | 17,088 | 30 / 42 | 1,858 |
| meristem | 5 | 31,216 | 31,216 | 27 / 36 | 1,911 |
| seedling | 17 | 4,542 | 3,718 | 23 / 28 | 1,962 |
| research (greenhouse lab, CP9) | 41 | 126,448 | 86,848 | 11 / 11 | 3,536 |

V1.1 changes against V1.0:

- **xylem:** 45k → 137k triangles in standard quality, because the water molecules are now three-atom tracers. They are merged into one mesh, so there is still a single draw call for them. Low quality: 28k.
- **stoma:** 32k → 48k, from two swept guard cells, the epidermal collar and the chloroplasts. Low quality: 22k.
- **seedling:** 35k → 4.5k, because the instanced auxin dots were replaced by a tissue section.
- **chloroplast, low quality:** 138k → 78k (fewer segments per thylakoid sac).
- **Leaf ready time:** this now includes compiling every shader before the scene is shown, about 6–9 s under SwiftShader. A real GPU compiles much faster. The previous scene stays on screen, still interactive, until the new one is ready, so there is no blank frame.

## Budget and design choices

- **Draw calls** stay under 70 in every scene except `molecules`, which has 164 individual atom and bond meshes. That is still a small number for any WebGL device, and the scene is the cheapest by triangles.
- **Repeated cells are instanced.** Palisade, spongy, epidermis, soil particles and chloroplasts are each one `InstancedMesh`, so hundreds of cells cost a single draw call.
- **Particles** (water, ions, CO₂, O₂, sucrose) use instanced streams, with lower counts in low quality.
- **Low quality** (`?quality=low` or Settings) reduces geometry detail, particle counts and pixel ratio. In this release the leaf scene went from 251,392 triangles in low quality to 101,720–104,320, by using simpler capsule, sphere and rounded-box geometry for the cells.
- **Background work** pauses: rendering stops when the tab is hidden and when the learner presses Pause (K).
- **No build step and no network fetches** after the page loads. The app is about 1.9 MB including vendored Three.js (764 KB) and fonts (300 KB). The screenshot gallery in `docs/screenshots/` (about 15 MB) is not loaded by the app.
- **Reduced motion** shortens transitions and stops pulsing markers.

## Heaviest scenes

The leaf (324k triangles), soil/root (204k) and chloroplast (140k) flagships are the heaviest in standard quality. In V1.1 the chloroplast's low-quality version uses fewer segments per thylakoid sac (139.8k → 77.7k).

## What to check on real devices

1. On a typical school Chromebook or laptop, open `?stop=c4-overview` (leaf), `?stop=c2-hair` (soil) and `?stop=c6-chloroplast`. Read Tools → Performance after 10 seconds, in standard and in low quality.
2. Do the same on an iPad in Safari.
3. If any flagship scene is below about 30 fps, use low quality as the classroom default (the app remembers the setting).
