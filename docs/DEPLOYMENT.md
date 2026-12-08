# Deployment

The app is a static site with **no build step, no backend and no external requests**. Three.js r170, the OrbitControls, RoundedBoxGeometry and BufferGeometryUtils add-ons, and both fonts are vendored. All paths are relative.

## GitHub Pages

1. Create a repository and copy the contents of `botanical-expedition/` into its root. `index.html` must be at the top level.
2. Commit and push.
3. In the repository, go to **Settings → Pages → Build and deployment**. Set **Deploy from a branch**, branch `main`, folder `/ (root)`.
4. After about a minute the site is live at `https://<user>.github.io/<repo>/`.

`.nojekyll` is included so GitHub Pages serves every file unchanged.

## Other hosting or local use

- Any static web server works, for example `npx http-server -p 8080 .` or `python3 -m http.server 8080`.
- Opening `index.html` directly from the file system (`file://`) does **not** work. Browsers block ES modules from `file://`; use a local server.

## URL parameters

| Parameter | Values | Effect |
|---|---|---|
| `mission` | organisation, roots, transport, leaf, transpiration, photosynthesis, limitingfactors, glucose, hormones, greenhouse | Opens the mission route directly, independent of saved progress. Visits are still recorded, but the saved resume point is not changed. |
| `stop` | any stop id, e.g. `c5-stoma` | Opens that stop. |
| `practical` | rp6, rp8, potometer, stomata, limiting, greenhouseInv, greenhouse | Opens the investigation at its home stop. |
| `lab` | any lab id, e.g. `simulator`, `exam`, `maths`, `glossary`, `journal`, `curriculum`, `challenge:cp3`, `er:er-leaf` | Opens a panel. |
| `pathway` | ks3, foundation, higher, advanced | Session-only pathway; the saved pathway is not changed. |
| `length` | express, core, full | Session-only length. |
| `mode` | guided, free | Session-only mode. |
| `quality` | low | Low graphics mode. |
| `skipIntro` | (present) | Skips the opening cinematic and resumes. |
| `nogl` | 1 | Forces the text-mode fallback, for testing. |
| `lang` | en | Interface language (English only at present). |

Examples:

- `index.html?mission=roots&pathway=higher`
- `index.html?practical=rp6`
- `index.html?stop=c6-reaction&quality=low`

## Storage

Progress and settings are stored only in the browser's `localStorage`, under the keys `botanicalExpedition.progress` and `botanicalExpedition.settings`. No data leaves the device.

To clear it, use **Settings → Reset all progress**, or clear the site data in the browser. Progress can also be exported and imported as JSON from the Field journal.
