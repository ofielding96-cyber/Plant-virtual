/**
 * AQA GCSE Biology 8461 specification statements covered by this expedition.
 * Wording is paraphrased from the published specification (version 1.x). tier: 'both' | 'HT'.
 * separate: true = Biology (8461) only, not in Combined Science Trilogy (8464).
 * Classification of each activity is recorded in stops.js / questions.js and
 * summarised in docs/CURRICULUM_MATRIX.md.
 */
export const SPEC = [
  { ref: '4.1.1.2', title: 'Animal and plant cells', tier: 'both', separate: false, points: ['Plant cells: cell wall (cellulose), chloroplasts, permanent vacuole, plus nucleus, cytoplasm, cell membrane, mitochondria, ribosomes.'] },
  { ref: '4.1.1.3', title: 'Cell specialisation', tier: 'both', separate: false, points: ['Root hair, xylem and phloem cells are specialised; relate structure to function.'] },
  { ref: '4.1.1.5', title: 'Microscopy', tier: 'both', separate: false, points: ['Magnification = size of image ÷ size of real object; units and standard form.'] },
  { ref: '4.1.2.3', title: 'Stem cells', tier: 'both', separate: false, points: ['Meristem tissue in plants can differentiate into any type of plant cell throughout the life of the plant.', 'Clones of plants can be produced quickly and economically (e.g. rare species, crops with special features).'] },
  { ref: '4.1.3.1', title: 'Diffusion', tier: 'both', separate: false, points: ['Factors affecting the rate of diffusion; surface area to volume ratio; adaptations of exchange surfaces (leaves for gas exchange, roots for absorption).'] },
  { ref: '4.1.3.2', title: 'Osmosis', tier: 'both', separate: false, points: ['Water may move across cell membranes via osmosis: diffusion of water from a dilute to a more concentrated solution through a partially permeable membrane.'] },
  { ref: '4.1.3.3', title: 'Active transport', tier: 'both', separate: false, points: ['Moves substances from a more dilute to a more concentrated solution (against a concentration gradient); requires energy from respiration.', 'Allows mineral ions to be absorbed into plant root hairs from very dilute soil solutions.'] },
  { ref: '4.2.3.1', title: 'Plant tissues', tier: 'both', separate: false, points: ['Epidermal tissues, palisade mesophyll, spongy mesophyll, xylem and phloem, meristem tissue.', 'The leaf is a plant organ; explain how the structures of plant tissues are related to their functions.'] },
  { ref: '4.2.3.2', title: 'Plant organ system', tier: 'both', separate: false, points: ['Roots, stem and leaves form a plant organ system for transport.', 'Root hair cells, xylem and phloem adapted to their functions.', 'Xylem: hollow tubes strengthened by lignin; transports water and mineral ions from roots to stems and leaves.', 'Phloem: elongated cells with pores in end walls; transports dissolved sugars (translocation).', 'Transpiration: loss of water from the leaves; transpiration stream.', 'Effect of temperature, humidity, air movement and light intensity on the rate of transpiration.', 'Role of stomata and guard cells in controlling gas exchange and water loss.', 'Students should be able to: understand and use simple compound measures such as the rate of transpiration; translate information between graphical and numerical form; plot and draw appropriate graphs; extract and interpret information from charts, graphs and tables.'] },
  { ref: '4.3.1.2', title: 'Viral diseases (TMV)', tier: 'both', separate: false, points: ['Tobacco mosaic virus: mosaic pattern of discolouration on leaves; affects growth due to lack of photosynthesis.'] },
  { ref: '4.3.1.4', title: 'Fungal diseases (rose black spot)', tier: 'both', separate: false, points: ['Rose black spot: purple or black spots develop on leaves, which often turn yellow and drop early; affects growth as photosynthesis is reduced.'] },
  { ref: '4.3.3.1', title: 'Detection and identification of plant diseases', tier: 'mixed', separate: true, points: ['Plants can be infected by viral, bacterial and fungal pathogens and by insects. (Biology only)', 'Ion deficiency: nitrate → stunted growth (protein synthesis); magnesium → chlorosis (chlorophyll). (Biology only)', 'HT only: signs of disease (stunted growth, spots, decay, growths, malformed stems or leaves, discolouration, pests); identification via gardening manual/website, laboratory, testing kits using monoclonal antibodies.'] },
  { ref: '4.3.3.2', title: 'Plant defence responses', tier: 'both', separate: true, points: ['Physical defences: cellulose cell walls, tough waxy cuticle, layers of dead cells. (Context only here; covered in Immune Expedition.)'] },
  { ref: '4.4.1.1', title: 'Photosynthetic reaction', tier: 'both', separate: false, points: ['Photosynthesis is an endothermic reaction; energy is transferred from the environment to the chloroplasts by light.', 'Word equation; recognise the chemical symbols CO₂, H₂O, O₂ and C₆H₁₂O₆.'] },
  { ref: '4.4.1.2', title: 'Rate of photosynthesis', tier: 'mixed', separate: false, points: ['Factors: temperature, light intensity, carbon dioxide concentration, amount of chlorophyll.', 'Graphs of rate against each factor; limiting factors.', 'HT only: factors interact; any one may be limiting.', 'HT only: graphs with two or three factors; decide which is limiting.', 'HT only: inverse square law and light intensity.', 'HT only: limiting factors in the economics of enhancing conditions in greenhouses for maximum rate while maintaining profit.', 'Required practical activity 6.'] },
  { ref: '4.4.1.3', title: 'Uses of glucose', tier: 'both', separate: false, points: ['Respiration; converted into insoluble starch for storage; fat or oil for storage; cellulose for cell walls; amino acids for protein synthesis (with nitrate ions absorbed from the soil).'] },
  { ref: '4.4.2.1', title: 'Aerobic and anaerobic respiration', tier: 'both', separate: false, points: ['Respiration is an exothermic reaction continuously occurring in living cells. Aerobic respiration word equation. (Plant anaerobic respiration: ethanol + carbon dioxide.)'] },
  { ref: '4.5.4.1', title: 'Control and coordination (plant hormones)', tier: 'mixed', separate: true, points: ['Plants produce hormones to coordinate and control growth and responses to light (phototropism) and gravity (gravitropism or geotropism).', 'Unequal distributions of auxin cause unequal growth rates in plant roots and shoots.', 'HT only: gibberellins are important in initiating seed germination.', 'HT only: ethene controls cell division and ripening of fruits.', 'Required practical activity 8.'] },
  { ref: '4.5.4.2', title: 'Use of plant hormones', tier: 'HT', separate: true, points: ['Auxins: weed killers, rooting powders, promoting growth in tissue culture.', 'Ethene: control ripening of fruit during storage and transport.', 'Gibberellins: end seed dormancy, promote flowering, increase fruit size.'] }
];
export const REQUIRED_PRACTICALS = [
  { id: 'rp6', n: 6, ref: '4.4.1.2', title: 'Investigate the effect of light intensity on the rate of photosynthesis using an aquatic organism such as pondweed.' },
  { id: 'rp8', n: 8, ref: '4.5.4.1', title: 'Investigate the effect of light or gravity on the growth of newly germinated seedlings.', separate: true }
];
export const LEVELS = {
  core: { label: 'GCSE Core', short: 'Core', desc: 'Required for both tiers.' },
  higher: { label: 'Higher Tier only', short: 'HT', desc: 'Assessed on Higher Tier papers only.' },
  support: { label: 'Supporting scientific context', short: 'Context', desc: 'Helps understanding; not directly assessed.' },
  beyond: { label: 'Beyond GCSE', short: 'Enrichment', desc: 'A-level style enrichment; not assessed at GCSE.' }
};
/** Cross-expedition links (series coverage): where related content lives in the other six apps. */
export const CROSS_EXPEDITION = [
  { topic: 'Diffusion, osmosis, active transport (general)', home: 'Cellular Expedition', here: 'Applied to root hairs, guard cells and leaf gas exchange' },
  { topic: 'Cell structure, microscopy, magnification', home: 'Cellular Expedition', here: 'Palisade, root hair, xylem and phloem cells; magnification calculations' },
  { topic: 'Enzymes and temperature', home: 'Digestive Expedition', here: 'Enzymes controlling photosynthesis; optimum and denaturation' },
  { topic: 'Aerobic and anaerobic respiration', home: 'Respiratory Expedition', here: 'Continuous plant respiration; net gas exchange; root respiration for active transport' },
  { topic: 'Transport systems and exchange surfaces', home: 'Bloodstream Expedition', here: 'Xylem and phloem compared with blood vessels (no pump in plants)' },
  { topic: 'Water balance and concentration gradients', home: 'Renal Expedition', here: 'Osmosis in roots; leaf water balance; transpiration' },
  { topic: 'Plant disease and plant defences', home: 'Immune Expedition', here: 'Diagnostic station only (identification; deficiency vs infection)' },
  { topic: 'Hormonal coordination', home: 'Immune / Renal Expeditions (human hormones)', here: 'Auxin, gibberellins and ethene' }
];
