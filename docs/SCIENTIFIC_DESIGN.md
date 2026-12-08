# Scientific design

Priorities, in order: **scientific accuracy → curriculum alignment → immersion → usability/performance → realism.** Where they conflict, the higher priority wins and the compromise is recorded here or in LIMITATIONS.md.

## 1. Representation conventions

| Convention | Where | Why |
|---|---|---|
| Coloured particles are **symbolic**. Each dot stands for many molecules and is not to scale. A particle key is always available, and the molecule-scale stops say this explicitly. | All environments | Real molecules would be invisible at tissue scale. |
| Particles are never coloured by meaning alone: each substance also has a name in the key, a distinct shape/size, and the panel text. | Legend, panel | No reliance on colour alone. |
| Ball-and-stick molecules use CPK colours and real geometry: H₂O bent at 104.5°, CO₂ linear with double bonds, O₂ double bond, NO₃⁻ trigonal planar with delocalised charge, glucose as the β-pyranose ring, sucrose as glucose + fructose. | `molecules` environment, `js/sim/molecules.js` | Molecular accuracy. Valence and atom counts are unit-tested. |
| Approximate scale bars are drawn for every environment and labelled “approx.”; a scale ladder (whole plant → molecule) shows the current level; scale changes announce the approximate magnification change. | HUD | Scale sense without false precision. |
| Accelerated time is labelled wherever it is used: tropisms (hours per second), the simulator (minutes/hours per second), investigations. | Seedling, simulator, RP8 | Avoids misconception M26 (tropisms as fast movements). |
| Supporting and Beyond-GCSE content is visibly tagged, and Beyond-GCSE content is hidden on KS3, Foundation and Higher pathways. | Tags, `levelVisible()` | Learners know what is assessed. |

## 2. Anatomy decisions (by environment)

- **Soil and root hair (CP2).**
  - Each root hair is a tapered outgrowth that flares from **one epidermal cell**. The featured cell is translucent so the nucleus, vacuole, membrane carriers and mitochondria can be seen.
  - Root hair cells have **no chloroplasts**.
  - Soil is shown as sand/silt/clay particles with water films and air spaces.
  - Ion uptake animates carrier proteins with yellow “ATP” flashes, so the energy cost is visible. Water arrows have no energy flashes.
  - The cut end of the root shows the cortex, the endodermis with the Casparian strip marked (Beyond GCSE), and a tetrarch xylem star with phloem between its arms. This is typical of a young dicot root.
- **Stem (CP3).**
  - Tomato is a dicot, so the vascular bundles form a **ring**. Each bundle has phloem to the outside and xylem to the inside, with cambium between.
  - Tomato (Solanaceae) is **bicollateral**: it also has internal phloem. This is modelled and flagged as Beyond GCSE, because textbook diagrams omit it.
  - A wedge cut shows longitudinal xylem with helical and pitted lignin thickening, and phloem with sieve plates.
- **Xylem (CP3).** Interior view of a vessel element.
  - Lignified pitted walls.
  - Only a **rim** remains where the end wall was: there is no cytoplasm and no nucleus.
  - Water moves as a **continuous column** (V1.1). The lumen is filled by a pale-blue aqueous volume, inside which water molecules are drawn as one oxygen and two hydrogen atoms at the correct 104.5° bond angle.
  - Dissolved mineral ions have their own shapes and colours: nitrate as octahedra and magnesium as tetrahedra, with a legend.
  - Everything in the column moves **together and upwards**, towards the leaves (labelled in the scene), at a speed set by the shared model's transpiration rate. There is no pump.
  - Every particle stays inside the lumen. The scene reports its largest particle radius and the lumen radius, and the browser tests check that the first is smaller.
  - A cohesion chain view is offered as Beyond-GCSE enrichment.
- **Phloem (CP3).**
  - Living sieve-tube elements, sieve plates with pores, companion cells (nucleus, mitochondria) and plasmodesmata.
  - Two tubes are opened towards the camera. One carries sucrose up and the other carries it down, which counters M7. Companion-cell detail is labelled “not required at GCSE”.
- **Leaf section (CP4).** A transverse section clipped at the front face. From top to bottom:
  1. Waxy cuticle.
  2. Upper epidermis (transparent, no chloroplasts).
  3. Tall palisade cells packed with chloroplasts in the peripheral cytoplasm.
  4. Spongy mesophyll with interconnected air spaces and a sub-stomatal cavity.
  5. A vein with xylem towards the upper surface and phloem towards the lower, with a bundle sheath.
  6. Lower epidermis with most of the stomata.

  Guard cells are the only epidermal cells with chloroplasts.
- **Stoma (CP5), rebuilt in V1.1 (`js/sim/guardCell.js`, `js/scenes/cells.js`).**
  - Two separate kidney-shaped guard cells, each with its own wall, a translucent protoplast and chloroplasts inside it. The wall is thicker on the pore side (inner wall) than on the outer side. The guard cells sit in a collar of ordinary epidermal (pavement) cells, which have no chloroplasts.
  - **Turgor changes the shape, not the size.** Each cell keeps its length, and only how far its middle bows away from the other cell changes. When turgid, the cells bow apart and open a pore about 3 µm wide. When flaccid, they straighten until the **inner walls meet along the whole pore** (aperture 0).
  - Three named states with GCSE explanations: open (turgid), partially open, closed (flaccid). There is also a "follow the plant" mode, where the opening follows the shared plant simulation (light, soil water, air). The light and soil-water sliders on the stop drive that same model.
  - The pore leads into the sub-stomatal air space. Water vapour leaves and CO₂ enters only through the pore, and both streams thin out and stop as the stoma closes.
  - **Cuticular transpiration** is shown separately: a few slow, pale vapour particles cross the cuticle away from the pore. They continue when the stoma is closed.
  - The rates come from `gasExchange()` in the plant model. Stomatal water loss = transpiration × the stomatal share of conductance. Cuticular water loss uses the cuticular conductance alone (0.03, about 3% of a fully open stoma). CO₂ entry is through the stomata only. At the default conditions, an open stoma gives relative values of 32 (stomatal water), 1.0 (cuticular water) and 56 (CO₂). Partly open gives 17, 1.3 and 30. Closed gives 0, 1.6 and 0.
  - The **open/closed comparison lab** (`stomaCompare`) draws all three states side by side from the same shape function, with bars for pore width, vapour loss through the stomata, vapour loss through the cuticle, and CO₂ entry.
  - A cut section shows evaporation from moist mesophyll surfaces into the air space, then vapour diffusing out. **No liquid water leaves the pore** (M9).
- **Palisade cell (CP6).**
  - Cellulose wall, membrane, a thin peripheral cytoplasm, a large vacuole, nucleus, mitochondria and chloroplasts.
  - Organelles are placed only within the cytoplasm layer, never in the vacuole. This was found as a visual defect and corrected.
- **Chloroplast (CP6).**
  - Double envelope, stroma, and grana made of separate stacked thylakoid sacs. Cut sacs show the lumen.
  - Also shows stroma lamellae, starch grains, plastoglobuli, ribosomes and DNA.
  - The structure is labelled as supporting context, and the two-stage biochemistry as Beyond GCSE.
- **Molecules (CP6).**
  - A reaction theatre maps every atom from reactants to products for the balanced equation.
  - The Advanced option shows 6CO₂ + 12H₂O → C₆H₁₂O₆ + 6O₂ + 6H₂O, with water-derived oxygen haloed in blue (M15).
  - Light is drawn as an **arrow of energy, never as particles** (M14).
- **Seedling and meristem (CP8).**
  - Shoot and root grow by differential elongation computed in `js/sim/tropism.js`.
  - **V1.1: auxin is shown inside the tissue.** Each organ is drawn as a longitudinal section (cut open lengthways, inside a faint translucent epidermis). It has four files of cells with visible cell walls. The cells are shaded by **relative** auxin concentration (pale lilac → deep purple). Both flanks always contain auxin; only the difference matters. There are no floating dots. The legend says the shading is an illustrative concentration map, and that organ widths are exaggerated about 2×.
  - In the **elongation zones** near the tips, orange arrows on each flank show the relative elongation rate (longer = faster). A small purple arrow at the shoot tip shows auxin moving across to the side with more auxin.
  - Separate toggles for auxin shading, elongation arrows, light direction (lamp and rays) and gravity direction. Growth can be played, paused, sped up (1–12 simulated hours per second) or stepped 6 hours at a time. With reduced motion, growth does not start until the learner presses Grow.
  - The learner can **turn the grown seedling** 90° either way. Turning does not reset or straighten it. Tissue behind the elongation zone keeps its shape, and only new growth responds to the new direction of gravity or light. A change of light also never resets the seedling.
  - Roots grow in clear agar so they can be seen.
  - The meristem is shown as a longitudinal root tip: root cap → dividing cells (with chromosomes) → elongation → differentiation (root hair, xylem).
- **Research centre (CP9).**
  - Greenhouse with vents, lamps, heating pipes, CO₂ tubes and drip irrigation, plus tissue-culture jars at three stages.
  - Diagnostic specimens with procedurally generated leaf textures for nitrate deficiency (stunted, pale), magnesium deficiency (interveinal chlorosis), TMV (mosaic), rose black spot (a rose with black/purple spots and yellowing) and aphids.

## 2a. Rendering decisions (V1.1)

- **Scenes are built before they are shown.** A new scene is assembled off-screen, its shaders are compiled (`compileAsync`, including objects that start hidden), and it replaces the old scene in a single frame. A newer navigation request cancels an older one that is still building. Under reduced motion there is no camera transition.
- **Depth precision.** The camera's near and far planes are set per scene from its zoom limits, instead of one global 0.01–500 range (a 50,000:1 ratio). This removes depth fighting between close surfaces.
- **No coplanar surfaces.** In the leaf vein, the ends of the xylem, phloem and sheath cells used to lie exactly on the cutting plane and flickered as a speckle. They now either run past the cut, so the clip plane opens them cleanly, or stop just short of it.
- **Stable transparency.** Translucent layers have a fixed draw order, so they do not swap order (and pop) as the camera moves.
- **No toggling.** Particle streams fade their density in and out instead of switching on and off. In the greenhouse, the CO₂ and O₂ streams used to switch abruptly whenever net photosynthesis crossed zero.

## 3. Curriculum precision decisions

| Issue | Decision |
|---|---|
| Balanced symbol equation for photosynthesis | AQA 8461 requires the word equation and **recognition** of CO₂, H₂O, O₂ and C₆H₁₂O₆. The balanced equation is shown as **Supporting**. |
| “Potometer” | Not named in the specification, which says “measure the rate of transpiration by the uptake of water”. The potometer is used as the method, and the investigation stresses that uptake only **estimates** transpiration. |
| Phloem detail (companion cells, pressure flow) | Not required. Labelled Supporting or Beyond GCSE; Advanced pathway only for pressure flow. |
| Sucrose | AQA says “dissolved sugars”. Sucrose is used as accurate supporting detail and labelled as such. |
| Gibberellins and ethene (4.5.4.1) | **HT only, Biology only.** Stop c8-hormones is classed `higher` + `sep`. |
| Uses of plant hormones (4.5.4.2) | **HT only, Biology only.** Stop c9-hormones and the hormoneUses and tissueCulture activities are classed accordingly. |
| Plant disease detection (4.3.3.1) | Biology only. Ion deficiencies are taught to both tiers; signs of disease and identification methods (manual/website, laboratory, monoclonal-antibody kits) are shown on the Higher paragraph only. TMV (4.3.1.2) and rose black spot (4.3.1.4) are Combined content. Full disease/defence coverage is left to Immune Expedition. |
| Limiting factors (4.4.1.2) | Interaction of factors, 2–3-factor graphs, the inverse square law and greenhouse economics are **HT only**. Shown in `higher` text, HT-tagged questions, and HT-gated calculator elements and investigations (5 and 6). |
| Water potential, Casparian strip, cohesion–tension, Calvin cycle, anaerobic plant respiration detail | Beyond GCSE. Advanced pathway only. |
| Respiration continuously in all living cells | GCSE (4.4.2.1). The plant model always respires. |
| Active transport of ions | Taught as the GCSE rule. An Advanced note adds that, when the soil concentration exceeds the cell's, diffusion through channels can also occur. |

## 4. Simulation equations (`js/sim/plantModel.js`)

All outputs are **relative/arbitrary units** and are labelled as model output. The model is deliberately simple, monotonic where biology is monotonic, and unit-tested (`tests/model.test.mjs`).

- **Photosynthesis (gross).** Three potential rates are combined with a smooth minimum (Blackman's law of limiting factors with rounded corners, n = 3.5):
  - light term = 2 · L · chlorophyll
  - CO₂ term = 0.17 · (Cᵢ − 50), where Cᵢ = CO₂ · (0.3 + 0.7 · aperture)
  - capacity = Pmax · f(T), where f(T) is an enzyme curve rising to the species optimum T_opt and falling steeply above it (denaturation)
  - Species differ in T_opt: tomato 26 °C, pondweed 24 °C, plus two fictional comparison species at 18 °C and 34 °C, labelled as fictional.
- **Limiting factor.** This is not hard-coded. Each factor is nudged towards a more favourable value (light +15, CO₂ +150 ppm, temperature 4 °C towards T_opt, chlorophyll +0.15) and the relative gain is measured.
  - A factor is limiting if its gain is ≥ 50% of the largest gain and the largest gain is ≥ 3%.
  - Two or more limiting factors are reported as co-limiting.
  - If temperature is above the optimum, the model says cooling would help.
- **Respiration.** r = r₂₀ · 2^((T−20)/10) · size factor (Q₁₀ ≈ 2), falling above 40 °C. It runs **day and night**.
- **Transpiration.**
  - rate = 45 · g · VPD, where VPD = e_s(T) · (1 − RH) (Tetens equation).
  - g is the series conductance of stomata (0.03 cuticular + 0.97 · aperture) and the boundary layer (0.35 + 1.3·√wind).
  - This gives curved, saturating responses to wind and a near-exponential response to temperature.
- **Stomata.**
  - Target aperture = light term × leaf-water term × VPD term × CO₂ term × heat term.
  - Approaches the target with a time constant of about 12 minutes.
- **Water balance.**
  - Uptake = soil conductance (falls steeply as soil dries) × (1 − leaf water).
  - Leaf water changes by (uptake − transpiration)/capacity.
  - Water stress closes stomata, which shows the photosynthesis/water trade-off.
- **Slow processes (days).**
  - Nitrate and magnesium status track soil supply (time constants of 3 and 4 days).
  - Chlorophyll tracks Mg (and partly N) over about 5 days, giving chlorosis.
  - Growth needs sugar, nitrate, water and suitable temperature, so nitrate deficiency gives stunting.
- **Carbohydrate.** Net assimilation adds to a leaf sugar pool. Excess sugar becomes starch, and starch is remobilised at night. Sucrose export is proportional to the pool, and sinks receive sugar in proportion to sink strength.
- **Inverse square law (HT).** I = I₀ · (d₀/d)². This assumes a point-like source with no other light and no absorption; the assumptions are stated in the code and in the lab.
- **Greenhouse economics (`js/sim/greenhouse.js`).** One week in a 1000 m² tomato bay.
  - Yield ∝ gross photosynthesis × light hours.
  - Costs: heating ∝ (set-point − passive temperature); lighting; CO₂ ∝ enrichment × (1 + 3 × vent opening), because CO₂ escapes through open vents.
  - A humidity/disease penalty applies when the greenhouse is unventilated in warm conditions.
  - Prices are round illustrative figures, not market data.
- **Tropism (`js/sim/tropism.js`).** Organs are chains of segments, and only the elongation zone grows.
  - Auxin asymmetry comes from gravity (towards the lower flank) and unilateral light (towards the shaded flank, shoots only).
  - The asymmetry is −0.6 × (horizontal component of the organ's direction) for gravity, so an exactly vertical organ has **no** gradient. For one-sided light it is −0.5 × (light direction across the organ). It is capped so that each flank's relative concentration stays between 0.275 and 0.725, which means neither side ever has no auxin.
  - Shoot elongation rises with auxin (0.4 + 1.2c). Root elongation falls with auxin (1.6 − 1.4c).
  - Bending gains were lowered in V1.1 so that responses are gradual. A horizontal shoot turns upright in about 24 simulated hours and a root in about 12. A shoot lit from one side leans about 40° towards the light by 24 hours, where the light and gravity responses balance.
  - Segments behind the elongation zone (shoot 6 mm, root 2.5 mm) no longer change angle, so already-grown tissue never straightens or re-bends.
  - Shoots grow 1.5× longer in darkness (etiolation).
  - A clinostat removes the gravity term.
  - Unit tests cover: positive phototropism, negative and positive gravitropism, no bending under uniform light, and no gravitropic bending on a clinostat. V1.1 adds: no gradient in a vertical organ; more auxin on the lower side of a horizontal organ (with some still on the upper side); rotation preserving the grown shape; and mature tissue not changing after further growth.

## 5. Investigation data

Readings are generated from the same models with seeded Gaussian noise (measurement noise: bubbles ±16%, gas volume ±5%, potometer ±7%, O₂ sensor ±4%; biological variation: seedlings ±15% growth rate). Uncontrolled variables really affect results:

- Removing the heat shield warms the water.
- Omitting sodium hydrogencarbonate lets CO₂ fall during the session.
- Stomatal counts are Poisson-like.

Every investigation screen states “Simulated data — not real measurements”. Anomaly detection flags values more than 25% from the mean of a set of ≥ 3, where at least two other readings agree.

## 6. Sources consulted

- AQA GCSE Biology 8461 specification (retrieved during development; statements paraphrased in `js/data/curriculum.js`).
- Standard plant anatomy and physiology references: Taiz, Zeiger et al., *Plant Physiology and Development*; Raven, Evert & Eichhorn, *Biology of Plants*.
- The 15 user-supplied reference images, used for visual comparison only and **not bundled**.
