/**
 * Assessment bank. AO classification follows AQA's definitions:
 * AO1 knowledge/understanding; AO2 application (incl. calculations in context);
 * AO3 analysis, interpretation and evaluation of information/data/methods.
 * tier: 'F' (both tiers) | 'H' (Higher Tier only content). sep: Biology-only content.
 * cp: checkpoint whose challenge uses the item.
 */
const mcq = (id, cp, ao, marks, spec, question, options, answer, explain, extra = {}) => ({ id, cp, type: 'mcq', ao, marks, spec, question, options, answer, explain, tier: 'F', ...extra });
const num = (id, cp, ao, marks, spec, question, answer, tolerance, unit, working, extra = {}) => ({ id, cp, type: 'numeric', ao, marks, spec, question, answer, tolerance, unit, working, tier: 'F', ...extra });
const multi = (id, cp, ao, marks, spec, question, options, answers, explain, extra = {}) => ({ id, cp, type: 'multi', ao, marks, spec, question, options, answers, explain, tier: 'F', ...extra });

export const QUESTIONS = [
  // ── Checkpoint 1
  mcq('q-levels', 'cp1', 'AO1', 1, ['4.2.3.1'], 'Which of these is an organ?', ['Leaf', 'Xylem', 'Palisade cell', 'Chloroplast'], 0, 'A leaf is made of several tissues working together.'),
  mcq('q-organ-system', 'cp1', 'AO1', 1, ['4.2.3.2'], 'Which organs make up the plant organ system for transport?', ['Roots, stem and leaves', 'Flowers and fruit only', 'Xylem and phloem', 'Chloroplasts and mitochondria'], 0, 'Roots, stem and leaves form a plant organ system for transport.'),
  mcq('q-meristem-where', 'cp1', 'AO1', 1, ['4.1.2.3'], 'Meristem tissue is found…', ['at the growing tips of shoots and roots', 'in the cuticle', 'in xylem vessels', 'in the stomata'], 0, 'Meristems are at shoot and root tips.'),
  mcq('q-ps-cells', 'cp1', 'AO2', 1, ['4.4.1.1', '4.1.1.2'], 'A student says “every cell in a plant photosynthesises”. Which cell shows this is wrong?', ['Root hair cell — it has no chloroplasts', 'Palisade cell — it has chloroplasts', 'Guard cell — it has chloroplasts', 'Spongy mesophyll cell'], 0, 'Only cells with chloroplasts photosynthesise.', { misconceptions: ['M11'] }),
  // ── Checkpoint 2
  mcq('q-osmosis-def', 'cp2', 'AO1', 1, ['4.1.3.2'], 'Osmosis is the diffusion of water…', ['from a dilute solution to a concentrated solution through a partially permeable membrane', 'from a concentrated solution to a dilute solution using energy', 'of any substance through a fully permeable membrane', 'against a concentration gradient using energy from respiration'], 0, 'Definition of osmosis.'),
  mcq('q-osmosis-energy', 'cp2', 'AO1', 1, ['4.1.3.2', '4.2.3.2'], 'Does water uptake by root hair cells need energy from respiration?', ['No — osmosis is passive', 'Yes — water is actively transported', 'Only at night', 'Only when soil is wet'], 0, 'Osmosis does not need energy from respiration.', { misconceptions: ['M3'] }),
  mcq('q-ions-active', 'cp2', 'AO1', 1, ['4.1.3.3'], 'How do root hair cells absorb mineral ions from dilute soil water?', ['Active transport', 'Osmosis', 'Translocation', 'Transpiration'], 0, 'Ions are absorbed against a concentration gradient by active transport.', { misconceptions: ['M4'] }),
  mcq('q-waterlog', 'cp2', 'AO2', 2, ['4.1.3.3', '4.4.2.1'], 'Roots in waterlogged soil absorb fewer mineral ions. Explain why.', ['Less oxygen, so less aerobic respiration and less energy for active transport', 'More water dilutes the cell sap so osmosis stops', 'Waterlogging kills chloroplasts in the roots', 'The xylem fills with air'], 0, 'Waterlogged soil has few air spaces → less O₂ → less respiration → less energy for active transport.', { misconceptions: ['M20b'] }),
  mcq('q-mg', 'cp2', 'AO1', 1, ['4.3.3.1'], 'Plants need magnesium ions to make…', ['chlorophyll', 'cellulose', 'starch', 'lignin'], 0, 'Magnesium is needed for chlorophyll.', { sep: true }),
  num('q-root-sa', 'cp2', 'AO2', 2, ['4.1.3.1'], 'A cube-shaped cell has sides of 10 µm. A root hair cell has the same volume (1000 µm³) but a surface area of 2400 µm². Calculate the surface area : volume ratio of the root hair cell. Give the answer as x : 1.', 2.4, 0.01, ': 1', '2400 ÷ 1000 = 2.4, so 2.4 : 1 (the cube is 600 ÷ 1000 = 0.6 : 1).'),
  // ── Checkpoint 3
  mcq('q-xylem-dead', 'cp3', 'AO1', 1, ['4.2.3.2'], 'Which describes mature xylem vessels?', ['Dead, hollow tubes strengthened by lignin', 'Living cells with sieve plates', 'Living cells with chloroplasts', 'Dead cells with sieve plates'], 0, 'Xylem: dead, hollow, lignified.', { misconceptions: ['M6'] }),
  mcq('q-xylem-pull', 'cp3', 'AO1', 1, ['4.2.3.2'], 'What mainly causes water to move up the xylem?', ['Water evaporating from the leaves (transpiration)', 'The roots pumping water upwards', 'Gravity', 'Phloem pushing water up'], 0, 'Transpiration pulls water up the xylem.', { misconceptions: ['M5'] }),
  mcq('q-phloem-dir', 'cp3', 'AO1', 1, ['4.2.3.2'], 'Translocation in the phloem moves sugars…', ['from where they are made or stored to where they are used, up or down', 'only from leaves down to roots', 'only upwards in the transpiration stream', 'only into the xylem'], 0, 'Phloem transport is in both directions in different sieve tubes.', { misconceptions: ['M7'] }),
  mcq('q-sieve', 'cp3', 'AO1', 1, ['4.2.3.2'], 'What allows cell sap to move from one phloem cell to the next?', ['Pores in the end walls (sieve plates)', 'Lignin', 'Stomata', 'Root hairs'], 0, 'Sieve plates.'),
  multi('q-xp-sort', 'cp3', 'AO1', 2, ['4.2.3.2'], 'Select ALL statements that are true for xylem (not phloem).', ['Carries water and mineral ions', 'Walls strengthened by lignin', 'Made of living cells', 'Transports sucrose', 'Cells have no end walls'], [0, 1, 4], 'Xylem: water & ions, lignin, no end walls. Phloem: living, sucrose.'),
  // ── Checkpoint 4
  mcq('q-palisade-adapt', 'cp4', 'AO1', 1, ['4.2.3.1'], 'Which leaf tissue contains the most chloroplasts?', ['Palisade mesophyll', 'Upper epidermis', 'Xylem', 'Spongy mesophyll'], 0, 'Palisade mesophyll.'),
  mcq('q-spongy', 'cp4', 'AO2', 1, ['4.2.3.1', '4.1.3.1'], 'Spongy mesophyll has many air spaces. How does this help the leaf?', ['It increases the surface area for gas exchange', 'It stores water', 'It strengthens the leaf', 'It reflects light'], 0, 'Air spaces give a large internal surface area for diffusion.'),
  mcq('q-thin', 'cp4', 'AO2', 1, ['4.1.3.1'], 'Leaves are thin. Why does this help photosynthesis?', ['Short diffusion distance for carbon dioxide', 'It means fewer chloroplasts are needed', 'It prevents water loss', 'It stops light reaching the cells'], 0, 'Thin leaves → short diffusion distance.'),
  num('q-magn', 'cp4', 'AO2', 2, ['4.1.1.5'], 'In a micrograph, a palisade cell measures 24 mm long. The magnification is ×400. Calculate the real length of the cell in µm.', 60, 0.5, 'µm', 'Real size = image size ÷ magnification = 24 mm ÷ 400 = 0.06 mm = 60 µm.'),
  // ── Checkpoint 5
  mcq('q-transp-evap', 'cp5', 'AO1', 1, ['4.2.3.2'], 'Which describes transpiration?', ['Evaporation of water inside the leaf, then diffusion of water vapour out through stomata', 'Liquid water leaking out of stomata', 'Water moving into roots by osmosis', 'Sugar moving through phloem'], 0, 'Evaporation then diffusion of vapour.', { misconceptions: ['M9'] }),
  mcq('q-stomata-gases', 'cp5', 'AO1', 1, ['4.2.3.2'], 'Which gas enters a leaf through the stomata in daylight?', ['Carbon dioxide', 'Water vapour', 'Nitrogen only', 'No gas enters stomata'], 0, 'CO₂ diffuses in through stomata.', { misconceptions: ['M10'] }),
  mcq('q-humid', 'cp5', 'AO2', 1, ['4.2.3.2'], 'A plant is moved to a very humid room. What happens to its rate of transpiration and why?', ['Decreases — the water vapour concentration gradient is smaller', 'Increases — there is more water available', 'Decreases — stomata stop working in humid air', 'Stays the same — humidity has no effect'], 0, 'Humid air reduces the concentration gradient for diffusion.'),
  mcq('q-wind', 'cp5', 'AO2', 1, ['4.2.3.2'], 'Why does transpiration increase in windy conditions?', ['Moving air removes water vapour, keeping the concentration gradient steep', 'Wind forces water out of the stomata', 'Wind increases the humidity around the leaf', 'Wind opens the stomata mechanically'], 0, 'Air movement maintains a steep gradient.'),
  mcq('q-potometer', 'cp5', 'AO3', 1, ['4.2.3.2'], 'A potometer measures the rate of water uptake. Why is this only an estimate of transpiration?', ['Some water taken up is used by the plant (e.g. photosynthesis, support) rather than lost', 'Potometers measure sugar movement', 'Water uptake is always greater than transpiration by a fixed amount', 'The bubble moves backwards'], 0, 'Uptake and loss are not exactly equal.'),
  num('q-pot-rate', 'cp5', 'AO2', 2, ['4.2.3.2'], 'In a potometer the bubble moved 36 mm in 4 minutes. Calculate the rate of water uptake in mm per minute.', 9, 0.01, 'mm/min', '36 ÷ 4 = 9 mm/min.'),
  num('q-pot-vol', 'cp5', 'AO2', 3, ['4.2.3.2'], 'The capillary tube has a radius of 0.5 mm. The bubble moved 30 mm in 5 minutes. Calculate the volume of water taken up per minute in mm³. Use π = 3.14. Give your answer to 2 significant figures.', 4.7, 0.06, 'mm³/min', 'Area = πr² = 3.14 × 0.5² = 0.785 mm². Volume = 0.785 × 30 = 23.55 mm³ in 5 min → 4.7 mm³/min.', { tier: 'H' }),
  // ── Checkpoint 6
  mcq('q-ps-eq', 'cp6', 'AO1', 1, ['4.4.1.1'], 'Which is the word equation for photosynthesis?', ['carbon dioxide + water → glucose + oxygen', 'glucose + oxygen → carbon dioxide + water', 'glucose → ethanol + carbon dioxide', 'carbon dioxide + oxygen → glucose + water'], 0, 'CO₂ + water → glucose + oxygen (light energy).'),
  mcq('q-endo', 'cp6', 'AO1', 1, ['4.4.1.1'], 'Photosynthesis is endothermic because…', ['energy is transferred from the environment to the chloroplasts by light', 'it releases heat', 'it happens inside cells', 'it uses enzymes'], 0, 'Endothermic = takes in energy.'),
  mcq('q-light-energy', 'cp6', 'AO1', 1, ['4.4.1.1'], 'Which statement about light in photosynthesis is correct?', ['Light energy is absorbed by chlorophyll; light is not a reactant', 'Light atoms become part of glucose', 'Light is a product', 'Light is made by chloroplasts'], 0, 'Light transfers energy only.', { misconceptions: ['M14'] }),
  mcq('q-energy-create', 'cp6', 'AO1', 1, ['4.4.1.1'], 'Which statement is correct?', ['Photosynthesis transfers light energy into chemical energy in glucose', 'Photosynthesis creates energy', 'Photosynthesis destroys energy', 'Glucose contains no energy'], 0, 'Energy is transferred, not created.', { misconceptions: ['M16'] }),
  mcq('q-symbols', 'cp6', 'AO1', 1, ['4.4.1.1'], 'Which is the formula of oxygen gas?', ['O₂', 'CO₂', 'H₂O', 'C₆H₁₂O₆'], 0, 'Oxygen is O₂.'),
  mcq('q-light-plateau', 'cp6', 'AO3', 2, ['4.4.1.2'], 'A graph of rate of photosynthesis against light intensity rises, then levels off. What best explains the levelling off?', ['Another factor such as CO₂ concentration or temperature is now limiting', 'Light intensity is now limiting', 'The plant has run out of chlorophyll', 'The enzymes have denatured'], 0, 'At the plateau light is no longer limiting.', { misconceptions: ['M17'] }),
  mcq('q-optimum', 'cp6', 'AO2', 1, ['4.4.1.2'], 'Plant A (from a cold region) and plant B (from a desert) are tested at 35 °C. Which is most likely?', ['B photosynthesises faster: species have different optimum temperatures', 'Both have the same rate because all plants share one optimum', 'A is faster because cold plants have more enzymes', 'Neither photosynthesises above 25 °C'], 0, 'Optimum temperatures vary with species.', { misconceptions: ['M18b'] }),
  mcq('q-temp-fall', 'cp6', 'AO1', 1, ['4.4.1.2'], 'Why does the rate of photosynthesis fall at high temperatures?', ['Enzymes that control photosynthesis denature', 'Light becomes a reactant', 'Chlorophyll turns into glucose', 'Stomata open wider'], 0, 'Enzymes denature above the optimum.'),
  num('q-invsq', 'cp6', 'AO2', 2, ['4.4.1.2'], 'A lamp is moved from 10 cm to 20 cm from a plant. Using the inverse square law, what fraction of the original light intensity reaches the plant? Give your answer as a decimal.', 0.25, 0.001, '', 'Intensity ∝ 1/d². (10/20)² = 1/4 = 0.25.', { tier: 'H' }),
  num('q-invsq2', 'cp6', 'AO2', 2, ['4.4.1.2'], 'Light intensity is 100 units at 10 cm. Calculate the relative light intensity at 25 cm.', 16, 0.05, 'units', '100 × (10/25)² = 100 × 0.16 = 16 units.', { tier: 'H' }),
  mcq('q-co-limit', 'cp6', 'AO3', 2, ['4.4.1.2'], 'Two curves: at 0.04% CO₂ the rate levels off at 20 units; at 0.1% CO₂ it levels off at 45 units. At high light intensity on the 0.04% curve, which factor is limiting?', ['Carbon dioxide concentration', 'Light intensity', 'Chlorophyll', 'None — the rate is at its maximum'], 0, 'Raising CO₂ raised the plateau, so CO₂ was limiting.', { tier: 'H' }),
  // ── Checkpoint 7
  mcq('q-food-soil', 'cp7', 'AO1', 1, ['4.4.1.3'], 'Where does a plant get its glucose from?', ['It makes glucose by photosynthesis', 'It absorbs glucose from the soil', 'It absorbs proteins from the soil and converts them', 'From water absorbed by the roots'], 0, 'Plants make their own glucose.', { misconceptions: ['M1', 'M2', 'M22'] }),
  multi('q-glucose-uses', 'cp7', 'AO1', 3, ['4.4.1.3'], 'Select ALL the ways plants use glucose.', ['Respiration', 'Making starch for storage', 'Making cellulose for cell walls', 'Making amino acids (with nitrate ions)', 'Making fats or oils for storage', 'Making chlorophyll from glucose alone'], [0, 1, 2, 3, 4], 'Respiration, starch, cellulose, amino acids/proteins, fats and oils.', { misconceptions: ['M21'] }),
  mcq('q-respire-always', 'cp7', 'AO1', 1, ['4.4.2.1'], 'When do plant cells respire?', ['All the time, day and night', 'Only at night', 'Only when photosynthesis stops', 'Only in the roots'], 0, 'Respiration is continuous.', { misconceptions: ['M19'] }),
  mcq('q-net-exchange', 'cp7', 'AO3', 2, ['4.4.2.1', '4.4.1.2'], 'At midday a leaf releases oxygen. At midnight it takes in oxygen. Which explanation is correct?', ['At midday photosynthesis is faster than respiration; at night only respiration occurs', 'At midday the leaf only photosynthesises; at night it only respires', 'Respiration stops during the day', 'Oxygen is stored in the day and used at night'], 0, 'Net exchange = photosynthesis − respiration.', { misconceptions: ['M20'] }),
  mcq('q-sucrose', 'cp7', 'AO1', 1, ['4.2.3.2'], 'In most plants, sugar is transported in the phloem as…', ['sucrose', 'starch', 'cellulose', 'glucose crystals'], 0, 'Sucrose (supporting context; AQA says “dissolved sugars”).'),
  mcq('q-sink', 'cp7', 'AO2', 1, ['4.2.3.2'], 'Which part of a plant is a sink?', ['A developing seed', 'A mature leaf in bright light', 'A xylem vessel', 'A stoma'], 0, 'Seeds use and store sugars.'),
  // ── Checkpoint 8
  mcq('q-photo-shade', 'cp8', 'AO1', 1, ['4.5.4.1'], 'A shoot is lit from one side. Where does auxin accumulate?', ['On the shaded side', 'On the illuminated side', 'Only in the roots', 'Evenly on both sides'], 0, 'Auxin moves to the shaded side.', { sep: true, misconceptions: ['M25'] }),
  mcq('q-root-auxin', 'cp8', 'AO1', 1, ['4.5.4.1'], 'How does a high concentration of auxin affect cells in roots?', ['It inhibits elongation', 'It promotes elongation', 'It has no effect', 'It makes them photosynthesise'], 0, 'Root cells are inhibited by auxin.', { sep: true, misconceptions: ['M24'] }),
  mcq('q-tropism-growth', 'cp8', 'AO1', 1, ['4.5.4.1'], 'A tropism is best described as…', ['a directional growth response to a stimulus, taking hours or days', 'a rapid movement using muscles', 'a type of cell division', 'a hormone'], 0, 'Tropisms are growth responses.', { sep: true, misconceptions: ['M26'] }),
  mcq('q-gibb', 'cp8', 'AO1', 1, ['4.5.4.1'], 'Which hormone is important in initiating seed germination?', ['Gibberellin', 'Ethene', 'Auxin', 'Adrenaline'], 0, 'Gibberellins initiate germination.', { sep: true, tier: 'H' }),
  mcq('q-rp8-control', 'cp8', 'AO3', 1, ['4.5.4.1'], 'In an investigation of phototropism, why are some seedlings kept in all-round light (or on a clinostat)?', ['As a control, to show bending is caused by one-sided light', 'To make them grow faster', 'To kill the auxin', 'To increase the sample size'], 0, 'Controls show the effect is due to the independent variable.', { sep: true }),
  // ── Checkpoint 9
  mcq('q-profit', 'cp9', 'AO3', 2, ['4.4.1.2'], 'In winter, a grower doubles the CO₂ concentration but yield increases by only 2%, while costs rise by 10%. What is the best interpretation?', ['CO₂ was not the main limiting factor (probably light or temperature), so enrichment is not cost-effective', 'CO₂ enrichment always increases profit', 'The plants were short of chlorophyll', 'The grower should add even more CO₂'], 0, 'Adding a non-limiting factor wastes money.', { tier: 'H', misconceptions: ['M27'] }),
  mcq('q-weedkiller', 'cp9', 'AO1', 1, ['4.5.4.2'], 'Which hormone is used in selective weedkillers and rooting powders?', ['Auxin', 'Ethene', 'Gibberellin', 'Insulin'], 0, 'Auxins.', { sep: true, tier: 'H' }),
  mcq('q-ethene-use', 'cp9', 'AO1', 1, ['4.5.4.2'], 'How is ethene used in the food industry?', ['To control ripening of fruit during storage and transport', 'To end seed dormancy', 'To kill weeds', 'To grow roots on cuttings'], 0, 'Ethene controls ripening.', { sep: true, tier: 'H' }),
  mcq('q-yellow', 'cp9', 'AO2', 1, ['4.3.3.1'], 'A tomato plant has yellow leaves with green veins but no spots, pests or mosaic pattern. What is the most likely cause?', ['Magnesium deficiency', 'Tobacco mosaic virus', 'Aphid infestation', 'Rose black spot'], 0, 'Interveinal chlorosis without other signs suggests Mg deficiency.', { sep: true, misconceptions: ['M23'] }),
  num('q-profit-calc', 'cp9', 'AO2', 2, ['4.4.1.2'], 'Heating a greenhouse costs £1200 per week and increases yield by 500 kg. Tomatoes sell for £2.00 per kg. Calculate the extra profit per week (£).', -200, 0.5, '£', 'Extra income = 500 × £2.00 = £1000. Profit change = 1000 − 1200 = −£200 (a loss).', { tier: 'H' }),
  mcq('q-heat-why', 'cp9', 'AO2', 1, ['4.4.1.2'], 'On a cold, bright winter day a grower heats the greenhouse to 20 °C. Why does this increase the rate of photosynthesis?', ['Temperature was limiting: warmth increases the activity of the enzymes that control photosynthesis', 'Heat provides the light energy for photosynthesis', 'Heating adds carbon dioxide to the air', 'Heating opens the stomata so water can leave'], 0, 'In winter, low temperature often limits the rate.'),
  mcq('q-tmv', 'cp9', 'AO2', 1, ['4.3.1.2'], 'A plant infected with tobacco mosaic virus grows more slowly. Explain why.', ['The mosaic discolouration means less chlorophyll, so less photosynthesis and less glucose for growth', 'The virus eats the roots', 'The virus blocks the xylem with spores', 'The virus produces ethene that kills cells'], 0, 'TMV damages chlorophyll-containing areas, reducing photosynthesis.'),
  mcq('q-clone-why', 'cp9', 'AO2', 1, ['4.1.2.3'], 'A garden centre wants thousands of identical plants of a rare orchid quickly. Which method is most suitable?', ['Cloning using meristem tissue (tissue culture)', 'Growing them from seed', 'Cross-pollinating different varieties', 'Adding fertiliser to one plant'], 0, 'Meristem cells can differentiate into any type of plant cell, so clones can be produced quickly and economically.'),
  num('q-pct', 'cp9', 'AO2', 2, ['4.4.1.2'], 'Yield rose from 40 kg to 46 kg after CO₂ enrichment. Calculate the percentage increase.', 15, 0.1, '%', '(46 − 40) ÷ 40 × 100 = 15%.'),
  num('q-stomata-density', 'cp4', 'AO2', 2, ['4.2.3.2'], '14 stomata were counted in a field of view of area 0.2 mm². Calculate the stomatal density in stomata per mm².', 70, 0.5, 'per mm²', '14 ÷ 0.2 = 70 stomata per mm².'),
  num('q-mean', 'cp6', 'AO2', 1, ['4.4.1.2'], 'Bubble counts in three repeats were 21, 25 and 23 per minute. Calculate the mean.', 23, 0.01, 'bubbles/min', '(21 + 25 + 23) ÷ 3 = 23.'),
  mcq('q-rp6-reliab', 'cp6', 'AO3', 1, ['4.4.1.2'], 'Why is measuring the volume of gas collected more accurate than counting bubbles?', ['Bubbles vary in size, so counts do not represent volume accurately', 'Counting is too fast', 'Gas volume does not depend on light', 'Bubbles contain only carbon dioxide'], 0, 'Bubble size varies.'),
  mcq('q-rp6-heat', 'cp6', 'AO3', 1, ['4.4.1.2'], 'Why might a student place a beaker of water between the lamp and the pondweed?', ['To stop the lamp heating the pondweed, keeping temperature constant', 'To increase the light intensity', 'To provide carbon dioxide', 'To count the bubbles'], 0, 'Temperature is a control variable.'),
  mcq('q-transport-diff', 'cp2', 'AO3', 2, ['4.1.3.3'], 'Root cells were given a respiratory poison. Water uptake continued but nitrate uptake stopped. What does this show?', ['Nitrate uptake needs energy from respiration (active transport); water uptake (osmosis) does not', 'Both need energy', 'Water uptake needs energy but nitrate uptake does not', 'The poison blocked osmosis'], 0, 'Evidence distinguishes active transport from osmosis.')
];

/** Extended responses (marked by self-assessment against levels; never by keyword matching). */
export const EXTENDED = [
  {
    id: 'er-roothair', title: 'Root hair cells', marks: 6, ao: { AO1: 4, AO2: 2 }, command: 'Explain', spec: ['4.1.1.3', '4.2.3.2', '4.1.3.2', '4.1.3.3'],
    question: 'Explain how root hair cells are adapted for absorbing water and mineral ions from the soil.',
    guidance: '“Explain” means give reasons: link each feature to how it helps absorption.',
    plan: ['Feature: long, thin extension', 'Feature: thin wall / partially permeable membrane', 'Feature: many mitochondria / carrier proteins', 'Process for water: osmosis', 'Process for ions: active transport against the gradient'],
    indicative: [
      'Long, thin extension (hair) gives a large surface area, increasing the rate of absorption.',
      'Hair grows between soil particles, close to soil water (short distance).',
      'Water enters by osmosis: soil water is more dilute than the cell sap/cytoplasm; across a partially permeable membrane.',
      'Mineral ions are usually at a lower concentration in the soil than in the cell, so they are absorbed by active transport.',
      'Active transport needs energy from respiration, supplied by many mitochondria.',
      'Carrier proteins in the cell membrane move the ions.',
      'Large permanent vacuole with concentrated cell sap maintains the gradient for osmosis.'
    ],
    levels: [
      { level: 3, marks: '5–6', descriptor: 'A detailed and coherent explanation linking several adaptations to both osmosis and active transport, using correct terms (concentration gradient, partially permeable membrane, respiration).' },
      { level: 2, marks: '3–4', descriptor: 'Some adaptations linked to absorption; both water and ion uptake mentioned, with some reasoning. May contain minor errors.' },
      { level: 1, marks: '1–2', descriptor: 'Simple statements, e.g. “large surface area” or “water by osmosis”, with little linking.' },
      { level: 0, marks: '0', descriptor: 'No relevant content.' }
    ],
    model: 'Each root hair cell has a long, thin extension that greatly increases its surface area, so more water and ions can be absorbed per second. The hair grows between soil particles, so the soil water is very close. Water enters by osmosis: the soil water is a more dilute solution than the cell sap, so there is net movement of water into the cell across the partially permeable cell membrane. This does not need energy. Mineral ions such as nitrate are usually at a lower concentration in the soil than in the cell, so they must be absorbed against the concentration gradient by active transport. Carrier proteins in the membrane move the ions using energy released by respiration, and the cell has many mitochondria to supply this energy.',
    misconceptions: ['Saying water is absorbed by active transport', 'Saying ions enter by osmosis', 'Saying root hair cells photosynthesise']
  },
  {
    id: 'er-xylem-phloem', title: 'Xylem and phloem', marks: 6, ao: { AO1: 6 }, command: 'Compare', spec: ['4.2.3.2'],
    question: 'Compare the structure and function of xylem and phloem.',
    guidance: '“Compare” means describe similarities AND differences. Use linking words such as “whereas” or “both”.',
    plan: ['Similarity (both transport tissues, in vascular bundles, long tubes)', 'Substances carried', 'Direction', 'Living or dead', 'End walls / sieve plates', 'Lignin'],
    indicative: [
      'Both are transport tissues made of long tubes; both are found in vascular bundles in roots, stems and leaves.',
      'Xylem transports water and mineral ions; phloem transports dissolved sugars (sucrose).',
      'Xylem transport is from roots to leaves (upwards); phloem transport can be up or down (source to sink).',
      'Xylem vessels are dead; phloem is made of living cells.',
      'Xylem has no end walls (continuous hollow tubes); phloem has end walls with pores (sieve plates).',
      'Xylem walls are strengthened with lignin; phloem walls are not lignified.',
      'Movement in xylem is driven by transpiration; movement in phloem is translocation.'
    ],
    levels: [
      { level: 3, marks: '5–6', descriptor: 'Clear comparison of both structure and function with at least one similarity and several matched differences.' },
      { level: 2, marks: '3–4', descriptor: 'Several correct points about both tissues; some comparison but may be unbalanced between structure and function.' },
      { level: 1, marks: '1–2', descriptor: 'Isolated facts about xylem or phloem with little comparison.' },
      { level: 0, marks: '0', descriptor: 'No relevant content.' }
    ],
    model: 'Both xylem and phloem are transport tissues made of long tubes, and both are found together in vascular bundles. Xylem carries water and mineral ions from the roots to the leaves, whereas phloem carries dissolved sugars such as sucrose from the leaves to other parts of the plant, upwards or downwards. Xylem vessels are dead, hollow cells with no end walls, forming continuous tubes, whereas phloem is made of living cells whose end walls have pores called sieve plates. Xylem walls are strengthened with lignin so they do not collapse; phloem walls are not lignified. Water moves up the xylem because of transpiration, whereas sugars move through the phloem by translocation.',
    misconceptions: ['Phloem only transports downwards', 'Xylem cells are alive']
  },
  {
    id: 'er-leaf', title: 'Leaf adaptations', marks: 6, ao: { AO1: 3, AO2: 3 }, command: 'Explain', spec: ['4.2.3.1', '4.1.3.1', '4.4.1.1'],
    question: 'Explain how the structure of a leaf is adapted for photosynthesis.',
    guidance: 'Link each structure to light absorption, gas exchange or transport.',
    plan: ['Shape (broad/thin)', 'Light: transparent epidermis, palisade', 'Gases: stomata, air spaces', 'Transport: veins'],
    indicative: [
      'Broad, flat shape gives a large surface area to absorb light.',
      'Thin, so short diffusion distance for carbon dioxide.',
      'Transparent upper epidermis/cuticle lets light through.',
      'Palisade cells near the upper surface, closely packed, with many chloroplasts to absorb light.',
      'Stomata let carbon dioxide diffuse in (and oxygen out), controlled by guard cells.',
      'Spongy mesophyll air spaces give a large internal surface area for gas exchange.',
      'Veins: xylem supplies water (a reactant); phloem removes sugars.'
    ],
    levels: [
      { level: 3, marks: '5–6', descriptor: 'Coherent explanation covering light absorption, gas exchange and transport, each feature linked to its function.' },
      { level: 2, marks: '3–4', descriptor: 'Several features correctly linked to function; may focus mostly on one aspect.' },
      { level: 1, marks: '1–2', descriptor: 'Features listed with little or no explanation.' },
      { level: 0, marks: '0', descriptor: 'No relevant content.' }
    ],
    model: 'Leaves are broad and flat, giving a large surface area to absorb light, and thin, so carbon dioxide only has a short distance to diffuse. The waxy cuticle and upper epidermis are transparent, so light passes through to the palisade mesophyll. Palisade cells are near the top of the leaf, closely packed and full of chloroplasts, so they absorb as much light as possible. Stomata in the lower epidermis let carbon dioxide diffuse into the leaf, and guard cells open and close them. The spongy mesophyll has many air spaces, giving a large surface area for carbon dioxide to diffuse into cells. Veins contain xylem, which brings water for photosynthesis, and phloem, which carries away the sugars made.',
    misconceptions: ['Stomata only let water out', 'Chlorophyll and chloroplasts are the same']
  },
  {
    id: 'er-limiting', title: 'Limiting factors', marks: 6, ao: { AO2: 2, AO3: 4 }, command: 'Analyse and explain', spec: ['4.4.1.2'], tier: 'H',
    question: 'The graph shows the rate of photosynthesis against light intensity at 0.04% CO₂ and 20 °C (curve A) and at 0.1% CO₂ and 20 °C (curve B). Both curves rise steeply at first; curve A levels off at 20 units and curve B at 45 units. Analyse the graph and explain the effect of each limiting factor.',
    data: { type: 'limiting' },
    guidance: '“Analyse” means use the data: refer to the shape of each curve and quote values.',
    plan: ['Low light: both curves the same → light limiting', 'Plateau A: CO₂ limiting (evidence: B higher)', 'Plateau B: something else (temperature/chlorophyll)', 'Use numbers'],
    indicative: [
      'At low light intensity both curves rise together/overlap, so light intensity is the limiting factor (CO₂ makes no difference).',
      'Curve A levels off at 20 units: light is no longer limiting.',
      'Curve B reaches a higher plateau (45 units) with more CO₂, so CO₂ was limiting curve A at high light.',
      'Curve B also levels off, so another factor (e.g. temperature or amount of chlorophyll) becomes limiting.',
      'Temperature affects enzyme activity; raising temperature (towards the optimum) could raise the plateau further.',
      'Quoting values: e.g. a 25-unit (125%) increase in maximum rate.'
    ],
    levels: [
      { level: 3, marks: '5–6', descriptor: 'Uses data to identify the limiting factor in each region of both curves, with explanation and quantitative reference.' },
      { level: 2, marks: '3–4', descriptor: 'Identifies light as limiting at low intensity and CO₂ as limiting for A, with some use of data.' },
      { level: 1, marks: '1–2', descriptor: 'Describes the shape of the curves with little identification of limiting factors.' },
      { level: 0, marks: '0', descriptor: 'No relevant content.' }
    ],
    model: 'At low light intensities both curves rise steeply and are almost identical, so light intensity is the limiting factor: increasing CO₂ makes no difference there. Curve A levels off at 20 units, so increasing light further has no effect. Curve B, with more CO₂, levels off higher at 45 units — an increase of 25 units (125%) — so CO₂ concentration was the limiting factor for curve A at high light intensity. Curve B also levels off, so another factor such as temperature (which affects the enzymes controlling photosynthesis) or the amount of chlorophyll must then be limiting.',
    misconceptions: ['Increasing light always increases the rate']
  },
  {
    id: 'er-evaluate', title: 'Evaluate an investigation', marks: 6, ao: { AO3: 6 }, command: 'Evaluate', spec: ['4.4.1.2'],
    question: 'A student investigated light intensity and photosynthesis. They placed pondweed in water 10, 20, 30, 40 and 50 cm from a 60 W lamp and counted bubbles for 1 minute at each distance, once. The room temperature rose from 18 °C to 24 °C during the experiment. Evaluate the method and suggest improvements.',
    guidance: '“Evaluate” means give strengths AND weaknesses and make a judgement.',
    plan: ['Strengths', 'Validity problems (temperature, CO₂, background light)', 'Accuracy (bubble size)', 'Repeatability (no repeats, 1 min)', 'Improvements', 'Judgement'],
    indicative: [
      'Strength: a suitable range of distances, with equal intervals.',
      'Temperature was not controlled (it rose 6 °C, possibly from the lamp): use a water bath or heat shield/LED lamp; monitor with a thermometer.',
      'CO₂ concentration may fall over time: add sodium hydrogencarbonate in excess.',
      'Bubbles vary in size: collect gas in a measuring cylinder or gas syringe and measure the volume instead.',
      'Only one reading per distance: repeat at least three times and calculate a mean; identify anomalies.',
      '1 minute is short: count for longer and allow time to acclimatise at each distance.',
      'Background light from the room is uncontrolled: darken the room.',
      'Judgement: the trend may be valid, but the results are not repeatable or fully valid without these controls.'
    ],
    levels: [
      { level: 3, marks: '5–6', descriptor: 'Balanced evaluation of validity, accuracy and repeatability, with justified improvements and a judgement.' },
      { level: 2, marks: '3–4', descriptor: 'Several weaknesses identified with some improvements.' },
      { level: 1, marks: '1–2', descriptor: 'One or two simple weaknesses or improvements, e.g. “repeat it”.' },
      { level: 0, marks: '0', descriptor: 'No relevant content.' }
    ],
    model: 'The range of distances was sensible and evenly spaced, so a trend could be seen. However, the method has weaknesses. The temperature rose by 6 °C, probably because of heat from the lamp; temperature affects the enzymes in photosynthesis, so the results are not valid. A water bath or an LED lamp would keep it constant. Carbon dioxide might run out, so sodium hydrogencarbonate should be added. Counting bubbles is inaccurate because bubbles differ in size; collecting the gas in a gas syringe and measuring its volume would be better. Each distance was tested only once, for only one minute, so the results may not be repeatable; three repeats with means, and a few minutes to acclimatise at each distance, would help. Room lights should be off. Overall the trend may be correct, but the data are not reliable enough to draw a firm conclusion.',
    misconceptions: []
  },
  {
    id: 'er-auxin', title: 'Auxin and tropisms', marks: 6, ao: { AO1: 4, AO2: 2 }, command: 'Explain', spec: ['4.5.4.1'], sep: true,
    question: 'A seedling is grown on its side in the dark. Explain how auxin causes the shoot to grow upwards and the root to grow downwards.',
    guidance: 'Include where auxin goes and the different effects in shoot and root.',
    plan: ['Stimulus: gravity', 'Auxin accumulates on lower side', 'Shoot: auxin promotes elongation → bends up', 'Root: auxin inhibits elongation → bends down', 'Names: negative / positive gravitropism'],
    indicative: [
      'Gravity is the stimulus; auxin is a plant hormone made at the tips.',
      'Auxin accumulates on the lower side of both shoot and root (unequal distribution).',
      'In the shoot, auxin promotes cell elongation, so cells on the lower side elongate more and the shoot bends upwards (negative gravitropism).',
      'In the root, auxin inhibits cell elongation, so cells on the lower side elongate less; the upper side grows more, so the root bends downwards (positive gravitropism).',
      'Roots and shoots respond differently to the same hormone.',
      'Response is a growth response over hours, not a movement.'
    ],
    levels: [
      { level: 3, marks: '5–6', descriptor: 'Clear explanation of auxin redistribution and the opposite effects in shoot and root, with correct terminology.' },
      { level: 2, marks: '3–4', descriptor: 'Auxin on the lower side and the effect in either shoot or root explained.' },
      { level: 1, marks: '1–2', descriptor: 'Simple statements, e.g. “auxin makes it grow”, without direction.' },
      { level: 0, marks: '0', descriptor: 'No relevant content.' }
    ],
    model: 'When the seedling lies on its side, gravity causes auxin to accumulate on the lower side of both the shoot and the root. In the shoot, auxin promotes cell elongation, so the cells on the lower side elongate more than those on the upper side and the shoot bends upwards — negative gravitropism. In the root, the same high concentration of auxin inhibits cell elongation, so the lower side grows less than the upper side and the root bends downwards — positive gravitropism. The different responses happen because root and shoot cells respond differently to auxin. These are slow growth responses, not movements.',
    misconceptions: ['Auxin causes identical responses in roots and shoots', 'The illuminated/upper side grows faster']
  }
];

export function questionById(id) { return QUESTIONS.find(q => q.id === id) || EXTENDED.find(e => e.id === id); }
export function challengeFor(cp, pathway = 'foundation') {
  return QUESTIONS.filter(q => q.cp === cp && (pathway === 'higher' || pathway === 'advanced' || q.tier !== 'H')).slice(0, 5);
}
