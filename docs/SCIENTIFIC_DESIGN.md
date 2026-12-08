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
  - Water moves as a **continuous column**. All streaks advance together at a speed set by the transpiration rate, and there is no pump.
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
- **Stoma (CP5).**
  - Kidney-shaped guard cells, modelled as arcs with a thicker inner wall.
  - Aperture is driven by the model (or a slider).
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
  - Shoot and root grow by differential elongation computed in `js/sim/tropism.js`, with auxin shown as symbolic dots.
  - The meristem is shown as a longitudinal root tip: root cap → dividing cells (with chromosomes) → elongation → differentiation (root hair, xylem).
- **Research centre (CP9).**
  - Greenhouse with vents, lamps, heating pipes, CO₂ tubes and drip irrigation, plus tissue-culture jars at three stages.
  - Diagnostic specimens with procedurally generated leaf textures for nitrate deficiency (stunted, pale), magnesium deficiency (interveinal chlorosis), TMV (mosaic), rose black spot (a rose with black/purple spots and yellowing) and aphids.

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
  - Shoot elongation rises with auxin (0.4 + 1.2c). Root elongation falls with auxin (1.6 − 1.4c).
  - Shoots grow 1.5× longer in darkness (etiolation).
  - A clinostat removes the gravity term.
  - Unit tests cover: positive phototropism, negative and positive gravitropism, no bending under uniform light, and no gravitropic bending on a clinostat.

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
