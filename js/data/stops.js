/**
 * Expedition content: 9 checkpoints, 36 guided stops, hotspots.
 * level: core | higher | support | beyond   (see docs/CURRICULUM_MATRIX.md)
 * sep:   true when the specification content is Biology-only (separate science)
 * length: express | core | full   — the shortest expedition length that includes the stop
 * text:  gcse (Foundation + Higher), ks3 (simplified), higher (HT-only paragraph), advanced (Beyond GCSE)
 */
export const SCALES = ['organism', 'organ', 'tissue', 'cell', 'organelle', 'molecule'];
export const SCALE_LABELS = { organism: 'Whole plant', organ: 'Organ', tissue: 'Tissue', cell: 'Cell', organelle: 'Organelle', molecule: 'Molecule' };

export const CHECKPOINTS = [
  { id: 'cp1', n: 1, mission: 'organisation', title: 'The living plant', badge: 'Botanical Explorer', icon: '🌱', summary: 'Levels of organisation, organs and the plant organ system.' },
  { id: 'cp2', n: 2, mission: 'roots', title: 'Beneath the soil', badge: 'Root Researcher', icon: '🪴', summary: 'Root hair cells, osmosis, active transport and mineral ions.' },
  { id: 'cp3', n: 3, mission: 'transport', title: "The plant's transport network", badge: 'Vascular Voyager', icon: '🚰', summary: 'Xylem, phloem and the stem.' },
  { id: 'cp4', n: 4, mission: 'leaf', title: 'Inside the leaf', badge: 'Leaf Investigator', icon: '🍃', summary: 'Leaf tissues and how they are adapted.' },
  { id: 'cp5', n: 5, mission: 'transpiration', title: 'Transpiration', badge: 'Transpiration Specialist', icon: '💧', summary: 'Stomata, guard cells, evaporation and diffusion.' },
  { id: 'cp6', n: 6, mission: 'photosynthesis', title: 'The solar-powered factory', badge: 'Photosynthesis Pioneer', icon: '☀️', summary: 'Chloroplasts, photosynthesis and limiting factors.' },
  { id: 'cp7', n: 7, mission: 'glucose', title: 'The sugar highway', badge: 'Sugar Courier', icon: '🍬', summary: 'Uses of glucose, translocation and respiration.' },
  { id: 'cp8', n: 8, mission: 'hormones', title: 'Growing towards survival', badge: 'Growth Scientist', icon: '🌿', summary: 'Meristems, auxin, tropisms, gibberellins and ethene.' },
  { id: 'cp9', n: 9, mission: 'greenhouse', title: 'The botanical research centre', badge: 'Greenhouse Engineer', icon: '🏡', summary: 'Greenhouse economics, plant hormones in use, plant health.' }
];

const H = (id, anchor, title, body, extra = {}) => ({ id, anchor, title, body, level: 'core', ...extra });
const q = (question, options, answer, explain, ao = 'AO1') => ({ question, options, answer, explain, ao });

export const STOPS = [
  // ───────────────────────── CHECKPOINT 1
  {
    id: 'c1-arrival', cp: 'cp1', title: 'Welcome to the greenhouse', env: 'plantWorld', view: 'overview', scale: 'organism', length: 'express', level: 'core', spec: ['4.2.3.2'],
    text: {
      gcse: 'This tomato plant is a living organism made of trillions of cells. Similar cells work together as tissues. Tissues form organs such as roots, stems and leaves. Organs work together in the plant organ system, which transports substances around the plant. Our expedition follows one journey: water travels from the soil, through the roots and stem to the leaves. Sugars made in the leaves are then carried to every part of the plant.',
      ks3: 'A plant is made of cells. Groups of similar cells make tissues, tissues make organs (roots, stem, leaves, flowers), and organs work together. We will follow water from the soil up to the leaves, then follow sugar from the leaves to the rest of the plant.'
    },
    terms: ['tissue', 'organ', 'organSystem'],
    options: { overlay: 'none', cutaway: false, meristems: false, day: 1, gas: false },
    hotspots: [
      H('h-levels', 'plant', 'Levels of organisation', 'Cell → tissue → organ → organ system → organism. Example: a palisade mesophyll cell → palisade mesophyll tissue → leaf → plant organ system (roots, stem and leaves working together) → tomato plant.', { spec: ['4.2.3.1'], check: q('Which list is in order of increasing size?', ['Cell, tissue, organ, organ system', 'Tissue, cell, organ, organ system', 'Cell, organ, tissue, organism', 'Organ, tissue, cell, organism'], 0, 'Cells form tissues, tissues form organs, organs form organ systems.') }),
      H('h-greenhouse', 'greenhouse', 'Why a greenhouse?', 'Growers control light, temperature, carbon dioxide and water so that crops photosynthesise and grow well. You will return here in Checkpoint 9 to run your own greenhouse.', { level: 'support' })
    ]
  },
  {
    id: 'c1-organs', cp: 'cp1', title: 'Organs that work together', env: 'plantWorld', view: 'organs', scale: 'organ', length: 'core', level: 'core', spec: ['4.2.3.2'],
    text: {
      gcse: 'Roots, stems and leaves form a plant organ system for transporting substances. Roots anchor the plant and absorb water and mineral ions. The stem supports the leaves and carries xylem and phloem. Leaves are the main organs of photosynthesis. Flowers are reproductive organs; fruits develop from flowers and contain seeds. Select an organ to begin a journey inside it.',
      ks3: 'Roots take in water and minerals. The stem holds the plant up and carries substances. Leaves make food by photosynthesis. Flowers make seeds, and fruits hold the seeds.'
    },
    terms: ['organ', 'xylem', 'phloem'],
    options: { overlay: 'none', cutaway: false },
    hotspots: [
      H('h-root', 'root', 'Roots', 'Roots absorb water by osmosis and mineral ions by active transport, mostly through root hair cells near the root tips. Journey into the roots →', { action: { type: 'goto', stop: 'c2-soil' } }),
      H('h-stem', 'stem', 'Stem', 'The stem holds leaves up towards the light and contains vascular bundles of xylem and phloem. Journey into the stem →', { action: { type: 'goto', stop: 'c3-stem' } }),
      H('h-leaf', 'leaf', 'Leaves', 'Broad, thin leaves absorb light and exchange gases. Journey into a leaf →', { action: { type: 'goto', stop: 'c4-overview' } }),
      H('h-fruit', 'fruit', 'Fruit and flowers', 'Developing fruit and seeds need large amounts of sugar transported in the phloem — they are important sinks. Journey along the sugar highway →', { level: 'core', action: { type: 'goto', stop: 'c7-sourcesink' } })
    ]
  },
  {
    id: 'c1-cutaway', cp: 'cp1', title: 'Cutaway: tissues and processes', env: 'plantWorld', view: 'cutaway', scale: 'organ', length: 'full', level: 'core', spec: ['4.2.3.1', '4.2.3.2', '4.1.2.3'],
    text: {
      gcse: 'Use the cutaway controls to reveal tissues. Xylem carries water and mineral ions up from the roots. Phloem carries dissolved sugars to where they are needed. Meristems at the shoot and root tips contain cells that divide to produce new cells. Six processes keep the plant alive: water uptake (osmosis), mineral ion uptake (active transport), transpiration, photosynthesis, translocation and respiration.',
      ks3: 'Inside the plant are tubes. Xylem carries water up. Phloem carries sugar around. Growing tips have cells that keep dividing so the plant can grow.'
    },
    terms: ['xylem', 'phloem', 'meristem', 'transpiration', 'translocation'],
    options: { overlay: 'both', cutaway: true, meristems: true },
    controls: ['overlay', 'cutaway', 'meristems'],
    lab: 'processes',
    hotspots: [
      H('h-lensStem', 'lensStem', 'Stem section', 'A ring of vascular bundles. In each bundle, phloem lies towards the outside and xylem towards the inside. (Tomato bundles also have a small strand of phloem on the inner side — this detail is beyond GCSE.)', { spec: ['4.2.3.1'] }),
      H('h-lensRoot', 'lensRoot', 'Root section', 'In a young root the xylem is in the centre, often star-shaped, with phloem between its arms.', { level: 'support' }),
      H('h-meristems', 'shootTip', 'Meristems', 'Meristem tissue at the growing tips of shoots and roots contains stem cells. They divide by mitosis and their daughter cells can differentiate into any type of plant cell.', { spec: ['4.1.2.3', '4.2.3.1'], check: q('Where is meristem tissue found?', ['At the growing tips of shoots and roots', 'Only in leaves', 'Only in flowers', 'In xylem vessels'], 0, 'Meristems are found at the growing tips of shoots and roots.') })
    ]
  },
  // ───────────────────────── CHECKPOINT 2
  {
    id: 'c2-soil', cp: 'cp2', title: 'Descent into the soil', env: 'soilRoot', view: 'overview', scale: 'tissue', length: 'core', level: 'core', spec: ['4.2.3.2'],
    text: {
      gcse: 'We have shrunk to about one ten-thousandth of our size. Soil is made of mineral particles (sand, silt and clay), with water and air in the spaces between them. A thin film of water clings to each particle. Mineral ions such as nitrate and magnesium are dissolved in this water — at a much lower concentration than inside root cells. The air spaces supply oxygen that root cells need for respiration.',
      ks3: 'Soil is made of tiny bits of rock, with water and air in the gaps. Minerals are dissolved in the water. Roots need the oxygen in the air gaps.'
    },
    terms: ['mineralIon'],
    options: { showWater: true, showIons: true },
    hotspots: [
      H('h-waterfilm', 'waterFilm', 'Soil water', 'Thin films of water around soil particles. Dissolved mineral ions are present at low concentration.', {}),
      H('h-air', 'airSpace', 'Air spaces', 'Air between soil particles provides oxygen. Root cells respire aerobically to release the energy needed for active transport. Waterlogged soil has little air, so roots cannot take up mineral ions well.', { check: q('Why do roots need oxygen from air spaces in the soil?', ['For aerobic respiration, which releases energy for active transport', 'To make glucose by photosynthesis', 'To help water move by osmosis', 'Roots do not need oxygen'], 0, 'Root cells respire. The energy released is used for active transport of mineral ions.', 'AO2') }),
      H('h-cap', 'rootCap', 'Root cap and tip', 'The root cap protects the root tip as it pushes through soil. Just behind it is the meristem, then a zone where cells elongate, then the root hair zone.', { level: 'support' })
    ]
  },
  {
    id: 'c2-hair', cp: 'cp2', title: 'The root hair cell', env: 'soilRoot', view: 'hairZone', scale: 'cell', length: 'express', level: 'core', spec: ['4.1.1.3', '4.2.3.2', '4.1.3.1'],
    text: {
      gcse: 'Each root hair is a long, thin extension of a single epidermal cell — not a separate structure stuck to the root. Thousands of root hairs greatly increase the surface area for absorbing water and mineral ions. The hair grows between soil particles, close to the soil water. Root hair cells have no chloroplasts: they are underground, so they cannot photosynthesise.',
      ks3: 'A root hair is one cell with a long thin part that sticks out into the soil. This gives a big surface for taking in water and minerals.'
    },
    terms: ['rootHairCell', 'surfaceArea'],
    hotspots: [
      H('h-hairbase', 'rootHairBase', 'One cell, one hair', 'The hair grows out from the epidermal cell. Its wall, membrane and cytoplasm are continuous with the rest of that cell.', { check: q('A root hair is…', ['an extension of one root epidermal cell', 'a separate cell attached to the root', 'a tube made of many cells', 'a type of xylem vessel'], 0, 'Each root hair is an outgrowth of a single epidermal cell.') }),
      H('h-sa', 'rootHair', 'Surface area', 'The long thin shape gives a large surface area compared with the cell\'s volume, so more water and ions can be absorbed per second.', { lab: 'surfaceArea', check: q('How does the shape of a root hair cell help it absorb water?', ['It has a large surface area', 'It has a thick cell wall', 'It contains chloroplasts', 'It has a small vacuole'], 0, 'A large surface area increases the rate of absorption.', 'AO2') }),
      H('h-nochloro', 'nucleus', 'No chloroplasts', 'Root hair cells contain a nucleus, cytoplasm, mitochondria, a cell membrane, a cell wall and a vacuole — but no chloroplasts.', { misconceptions: ['M13'] })
    ]
  },
  {
    id: 'c2-osmosis', cp: 'cp2', title: 'Water uptake by osmosis', env: 'soilRoot', view: 'osmosis', scale: 'cell', length: 'core', level: 'core', spec: ['4.1.3.2', '4.2.3.2'],
    text: {
      gcse: 'Osmosis is the diffusion of water from a dilute solution to a more concentrated solution through a partially permeable membrane. Soil water is usually more dilute than the cytoplasm and cell sap of the root hair cell, so there is a net movement of water into the cell. Osmosis is passive: it does not need energy from respiration. If the soil water became more concentrated than the cell (for example after too much fertiliser), water would leave the root instead.',
      ks3: 'Water moves into the root hair by osmosis — from where there is more water (the soil) to where there is less (inside the cell) through the cell membrane. It does not need energy.',
      advanced: 'Advanced: biologists describe this with water potential (Ψ). Water moves from higher (less negative) water potential in the soil to lower (more negative) water potential in the root cell.'
    },
    terms: ['osmosis', 'partiallyPermeable'],
    misconceptions: ['M3'],
    hotspots: [
      H('h-membrane', 'membrane', 'Partially permeable membrane', 'The cell membrane lets water molecules through but restricts many larger or charged particles. The cell wall is fully permeable — it is not the barrier.', { check: q('Water enters root hair cells by osmosis. Which statement is correct?', ['Water moves from a dilute solution to a more concentrated solution across a partially permeable membrane', 'Water is pumped in using energy from respiration', 'Water moves from a concentrated solution to a dilute solution', 'The cell wall controls which substances enter'], 0, 'Osmosis is passive diffusion of water across a partially permeable membrane.') }),
      H('h-vacuole', 'vacuole', 'Vacuole and cell sap', 'The cell sap contains dissolved sugars and ions, so it is more concentrated than soil water. This keeps water moving in.', { level: 'core' })
    ]
  },
  {
    id: 'c2-active', cp: 'cp2', title: 'Mineral ions by active transport', env: 'soilRoot', view: 'active', scale: 'cell', length: 'core', level: 'core', spec: ['4.1.3.3', '4.2.3.2', '4.3.3.1'],
    text: {
      gcse: 'The concentration of mineral ions in soil water is usually lower than inside root hair cells. To take ions in against this concentration gradient, root hair cells use active transport. Carrier proteins in the membrane move the ions, using energy released by respiration. That is why root hair cells contain many mitochondria. Nitrate ions are needed to make amino acids, which are joined to make proteins. Magnesium ions are needed to make chlorophyll.',
      ks3: 'Minerals are taken in by active transport. This uses energy from respiration to move minerals from where there are few (soil) to where there are many (inside the root).',
      advanced: 'Advanced: when the soil concentration of an ion is higher than inside the root (for example just after fertiliser is added), some ions can also enter by diffusion through channel proteins. Active transport is needed whenever uptake is against the concentration gradient.'
    },
    terms: ['activeTransport', 'concentrationGradient', 'nitrate', 'magnesium'],
    misconceptions: ['M4', 'M22'],
    hotspots: [
      H('h-protein', 'protein', 'Carrier proteins', 'Each carrier protein moves particular ions across the membrane. The yellow flashes represent energy transferred from respiration.', { check: q('Why do root hair cells need energy to absorb nitrate ions?', ['Nitrate ions are moved against their concentration gradient', 'Nitrate ions are too large to diffuse', 'Osmosis needs energy', 'The cell wall blocks diffusion'], 0, 'Moving ions from low to high concentration requires active transport.', 'AO2') }),
      H('h-ions', 'ionOutside', 'Nitrate and magnesium', 'Nitrate (NO₃⁻) → amino acids → proteins (deficiency: stunted growth). Magnesium (Mg²⁺) → chlorophyll (deficiency: chlorosis, yellow leaves). You can diagnose deficiencies at the research centre in Checkpoint 9.', { spec: ['4.3.3.1', '4.4.1.3'], sep: true, check: q('A plant has yellow leaves (chlorosis). Which mineral ion is most likely deficient?', ['Magnesium', 'Nitrate', 'Glucose', 'Oxygen'], 0, 'Magnesium is needed to make chlorophyll.') }),
      H('h-compare', 'nucleus', 'Osmosis vs active transport', 'Osmosis: water, from dilute to concentrated solution, no energy from respiration needed. Active transport: ions, from low to high concentration, energy from respiration needed, carrier proteins.', { lab: 'transportCompare' })
    ]
  },
  {
    id: 'c2-toxylem', cp: 'cp2', title: 'Across the root to the xylem', env: 'soilRoot', view: 'cutEnd', scale: 'tissue', length: 'full', level: 'core', spec: ['4.2.3.2'],
    text: {
      gcse: 'Water and dissolved mineral ions move from the root hair cells across the cortex of the root to the xylem in the centre. From there they are carried upwards to the stem and leaves.',
      ks3: 'Water and minerals cross the root to the xylem tubes in the middle of the root.',
      advanced: 'Advanced: water crosses the cortex through cell walls (apoplast pathway) and through cytoplasm connected by plasmodesmata (symplast pathway). At the endodermis, a waterproof Casparian strip blocks the cell-wall route, so water and ions must pass through living cells, which control what enters the xylem.'
    },
    terms: ['cortex', 'xylem'],
    hotspots: [
      H('h-cortex', 'cortex', 'Cortex', 'Large parenchyma cells that water crosses on its way to the centre of the root.', { level: 'support' }),
      H('h-endo', 'endodermis', 'Endodermis and Casparian strip', 'The red dots mark the Casparian strip in each endodermis cell wall. This detail is beyond GCSE.', { level: 'beyond' }),
      H('h-rootxylem', 'xylem', 'Root xylem', 'Xylem vessels in the centre of the root carry water and mineral ions upwards. Follow the water into the stem →', { action: { type: 'goto', stop: 'c3-stem' } })
    ]
  },
  // ───────────────────────── CHECKPOINT 3
  {
    id: 'c3-stem', cp: 'cp3', title: 'The stem: vascular bundles', env: 'stem', view: 'overview', scale: 'tissue', length: 'core', level: 'core', spec: ['4.2.3.1', '4.2.3.2'],
    text: {
      gcse: 'In the stem, xylem and phloem are grouped into vascular bundles arranged in a ring. Phloem is towards the outside of each bundle and xylem towards the inside. Between them is the cambium, which can divide to produce more xylem and phloem. The outer part of the stem (epidermis and cortex) protects and supports. The pith in the middle stores substances.',
      ks3: 'The stem has bundles of tubes arranged in a ring. Xylem (carries water) is on the inside; phloem (carries sugar) is on the outside.'
    },
    terms: ['vascularBundle', 'xylem', 'phloem'],
    hotspots: [
      H('h-bundle', 'bundle', 'Vascular bundle', 'Xylem (gold) and phloem (teal) together form a vascular bundle.', { check: q('In a vascular bundle in the stem, where is the phloem?', ['Towards the outside of the bundle', 'In the centre of the stem', 'Inside the xylem vessels', 'In the epidermis'], 0, 'Phloem lies to the outside of xylem in stem bundles.', 'AO1') }),
      H('h-cambium', 'cambium', 'Cambium', 'A thin layer of dividing cells between xylem and phloem.', { level: 'support' }),
      H('h-iphloem', 'internalPhloem', 'Internal phloem (tomato)', 'Tomato and its relatives also have phloem on the inner side of the xylem. Most textbook diagrams show only the outer phloem.', { level: 'beyond' })
    ]
  },
  {
    id: 'c3-xylem', cp: 'cp3', title: 'Inside a xylem vessel', env: 'xylem', view: 'overview', scale: 'cell', length: 'express', level: 'core', spec: ['4.2.3.2', '4.1.1.3'],
    text: {
      gcse: 'We are inside a xylem vessel. Xylem tissue is made of hollow tubes strengthened by lignin. Each vessel is formed from a column of cells that have died: their end walls have broken down, and they have no cytoplasm and no nucleus. This makes a continuous open tube. Xylem carries water and dissolved mineral ions from the roots to the stem and leaves. Water travels as a continuous column, not as separate droplets. It is pulled upwards as water is lost from the leaves by transpiration. The roots do not pump water like a heart.',
      ks3: 'Xylem vessels are long, hollow, dead tubes with strong walls. Water and minerals travel up them in one continuous column, pulled up by water evaporating from the leaves.',
      advanced: 'Advanced — cohesion–tension: water molecules are attracted to one another (cohesion, hydrogen bonds). As water evaporates from leaf cells, tension pulls the whole column up. Adhesion to the lignified walls helps, and lignin stops the vessels collapsing under tension.'
    },
    terms: ['xylem', 'lignin', 'transpirationStream'],
    misconceptions: ['M5', 'M6'],
    controls: ['cohesion'],
    hotspots: [
      H('h-lignin', 'wall', 'Lignified walls', 'Lignin makes the walls strong and waterproof, so the vessels do not collapse. Pits in the wall let water move sideways between vessels.', { check: q('What is the function of lignin in xylem vessels?', ['It strengthens the walls so they do not collapse', 'It transports sugars', 'It carries out photosynthesis', 'It controls the opening of stomata'], 0, 'Lignin strengthens xylem walls.') }),
      H('h-dead', 'rim', 'Dead, hollow and continuous', 'Only a rim remains where an end wall used to be. Mature xylem vessel cells are dead: no cytoplasm, no nucleus, nothing to block the flow.', { check: q('Which statement about mature xylem vessels is true?', ['They are dead and hollow with no end walls', 'They are living cells with sieve plates', 'They contain many chloroplasts', 'They transport sugars downwards only'], 0, 'Mature xylem vessels are dead, hollow tubes.') }),
      H('h-column', 'column', 'A continuous column of water', 'Water moves as an unbroken column carrying dissolved nitrate and magnesium ions. The speed depends on the rate of transpiration.', { lab: 'simulator' }),
      H('h-cohesion', 'chain', 'Cohesion (enrichment)', 'Turn on the cohesion view to see water molecules held together in a chain.', { level: 'beyond' })
    ]
  },
  {
    id: 'c3-phloem', cp: 'cp3', title: 'The phloem: living sugar tubes', env: 'phloem', view: 'overview', scale: 'cell', length: 'core', level: 'core', spec: ['4.2.3.2', '4.1.1.3'],
    text: {
      gcse: 'Phloem tissue transports dissolved sugars made in the leaves to the rest of the plant, for immediate use or storage. This movement is called translocation. Phloem is made of elongated living cells. Their end walls have small pores, forming sieve plates, so cell sap can move from one cell to the next. Phloem can carry sugars upwards or downwards: here the left tube carries sugar up to the shoot tip and the right tube carries it down to the roots.',
      ks3: 'Phloem tubes are made of living cells joined end to end. Holes in the end walls (sieve plates) let sugary sap through. Sugar can go up or down.',
      advanced: 'Advanced: each sieve tube element has a companion cell with a nucleus and many mitochondria. Companion cells keep sieve tube elements alive and load sucrose into them, which uses energy. In the pressure-flow model, loading sucrose at a source draws water in by osmosis, creating pressure that pushes sap towards sinks.'
    },
    terms: ['phloem', 'translocation', 'sievePlate'],
    misconceptions: ['M7', 'M8'],
    hotspots: [
      H('h-sieveplate', 'sievePlate', 'Sieve plate', 'End walls with pores. Cell sap containing sucrose flows through.', { check: q('How are phloem cells adapted for translocation?', ['End walls have pores (sieve plates) so sap can flow between cells', 'They are dead and hollow', 'Their walls are strengthened with lignin', 'They contain many chloroplasts'], 0, 'Sieve plates allow cell sap to move from one phloem cell to the next.') }),
      H('h-companion', 'companion', 'Companion cell', 'Companion cells have a nucleus and many mitochondria. They support the sieve tube element, which has lost its nucleus. Detailed phloem structure is not required at GCSE.', { level: 'support' }),
      H('h-bidirectional', 'upTube', 'Up and down', 'In different sieve tubes, sugar can travel up (to shoot tips, flowers and fruit) or down (to roots and storage organs).', { misconceptions: ['M7'], check: q('In which direction does the phloem transport sugars?', ['Up or down, from where sugars are made or stored to where they are needed', 'Only downwards', 'Only upwards', 'Only from roots to leaves'], 0, 'Translocation can occur in both directions in different sieve tubes.', 'AO1') })
    ]
  },
  {
    id: 'c3-compare', cp: 'cp3', title: 'Xylem versus phloem', env: 'stem', view: 'wedge', scale: 'tissue', length: 'full', level: 'core', spec: ['4.2.3.2'],
    text: {
      gcse: 'Here the stem has been cut lengthways. Xylem vessels (gold, with spiral and pitted lignin thickening) run beside phloem sieve tubes (teal, with sieve plates). Sort the features into the comparison table to complete the checkpoint.',
      ks3: 'Compare the two tubes: xylem is dead, hollow and carries water up. Phloem is living and carries sugar up or down.'
    },
    terms: ['xylem', 'phloem'],
    lab: 'xylemPhloem',
    hotspots: [
      H('h-longx', 'longXylem', 'Xylem seen lengthways', 'Long, continuous, dead tubes with lignin thickening (spirals in the youngest xylem, pits in older xylem).', {}),
      H('h-longp', 'longPhloem', 'Phloem seen lengthways', 'Living cells joined end to end with sieve plates.', {})
    ]
  },
  // ───────────────────────── CHECKPOINT 4
  {
    id: 'c4-overview', cp: 'cp4', title: 'A leaf in section', env: 'leaf', view: 'overview', scale: 'tissue', length: 'express', level: 'core', spec: ['4.2.3.1'],
    text: {
      gcse: 'This is a transverse section through a leaf, about 0.2 mm thick. From top to bottom: waxy cuticle, upper epidermis, palisade mesophyll, spongy mesophyll (with a vein of xylem and phloem), lower epidermis with stomata and guard cells. Every tissue is connected: air spaces join the stomata to the cells, and veins join the leaf to the rest of the transport system.',
      ks3: 'A leaf has layers: a waxy coat, a clear top layer, tall packed cells full of chloroplasts, loose cells with air gaps, and a bottom layer with tiny pores (stomata).'
    },
    terms: ['cuticle', 'epidermis', 'palisadeMesophyll', 'spongyMesophyll', 'stoma'],
    lab: 'leafMatch',
    hotspots: [
      H('h-cuticle', 'cuticle', 'Waxy cuticle', 'A waterproof waxy layer that reduces water loss by evaporation. It is transparent, so light passes through. It is also a physical defence against pathogens.', { spec: ['4.2.3.1', '4.3.3.2'], check: q('What is the main function of the waxy cuticle?', ['To reduce water loss', 'To absorb carbon dioxide', 'To carry out photosynthesis', 'To transport sugars'], 0, 'The cuticle is waterproof and reduces evaporation.') }),
      H('h-upperepi', 'upperEpidermis', 'Upper epidermis', 'A single layer of tightly fitting, transparent cells without chloroplasts. It protects the leaf and lets light through to the palisade layer.', { check: q('Why is it useful that the upper epidermis is transparent?', ['Light can pass through to the palisade mesophyll', 'It allows carbon dioxide to enter', 'It stores starch', 'It lets water evaporate'], 0, 'Transparent epidermis cells let light reach the chloroplasts below.', 'AO2') }),
      H('h-lowerepi', 'lowerEpidermis', 'Lower epidermis', 'Contains most of the stomata in this leaf. Guard cells around each stoma control gas exchange and water loss.', {})
    ]
  },
  {
    id: 'c4-palisade', cp: 'cp4', title: 'Palisade mesophyll', env: 'leaf', view: 'palisade', scale: 'tissue', length: 'core', level: 'core', spec: ['4.2.3.1', '4.1.1.3'],
    text: {
      gcse: 'Palisade mesophyll cells are tall, column-shaped and closely packed near the upper surface, where light is brightest. Each contains many chloroplasts — more than any other leaf cell — so this is where most photosynthesis happens. The chloroplasts sit in the cytoplasm around a large central vacuole.',
      ks3: 'Palisade cells are tall and packed tightly near the top of the leaf. They are full of chloroplasts to catch lots of light.'
    },
    terms: ['palisadeMesophyll', 'chloroplast'],
    hotspots: [
      H('h-palisade', 'palisade', 'Palisade cells', 'Many chloroplasts + near the upper surface + closely packed = maximum light absorption.', { check: q('Explain why palisade mesophyll cells are near the upper surface of the leaf.', ['They receive the most light there', 'They are protected from carbon dioxide', 'They need to be near the stomata', 'They store water there'], 0, 'More light reaches the upper part of the leaf, so more photosynthesis can occur there.', 'AO2') }),
      H('h-chloroplasts', 'chloroplasts', 'Chloroplasts', 'Chloroplasts contain chlorophyll, which absorbs light. They are organelles; chlorophyll is the pigment inside them. Journey into a palisade cell →', { misconceptions: ['M12'], action: { type: 'goto', stop: 'c6-cell' } })
    ]
  },
  {
    id: 'c4-spongy', cp: 'cp4', title: 'Through the air spaces', env: 'leaf', view: 'airChannel', scale: 'tissue', length: 'core', level: 'core', spec: ['4.2.3.1', '4.1.3.1'],
    text: {
      gcse: 'We are travelling through the spongy mesophyll. Its irregular cells are loosely packed, leaving interconnected air spaces. Carbon dioxide diffuses in through the stomata and through these air spaces to the photosynthesising cells. Oxygen and water vapour diffuse out. The air spaces give a huge internal surface area, and the short distances between air and cells keep diffusion fast.',
      ks3: 'The loose cells leave air gaps. Carbon dioxide spreads through the gaps to the cells. Oxygen and water vapour spread out.'
    },
    terms: ['spongyMesophyll', 'diffusion'],
    hotspots: [
      H('h-airspaces', 'airSpace', 'Air spaces', 'Air spaces connect to each stoma and to every mesophyll cell.', { check: q('How do air spaces in the spongy mesophyll help photosynthesis?', ['Carbon dioxide can diffuse quickly to the cells', 'They store glucose', 'They absorb light', 'They transport water to the roots'], 0, 'Interconnected air spaces give a large surface area and short diffusion distance for gas exchange.', 'AO2') }),
      H('h-spongy', 'spongy', 'Spongy mesophyll cells', 'Fewer chloroplasts than palisade cells. Their moist surfaces are where gases dissolve and where water evaporates.', {})
    ]
  },
  {
    id: 'c4-vein', cp: 'cp4', title: 'Veins and connections', env: 'leaf', view: 'vein', scale: 'tissue', length: 'full', level: 'core', spec: ['4.2.3.1', '4.2.3.2'],
    text: {
      gcse: 'This vein is a branch of the same transport system we met in the root and stem. Xylem (towards the upper surface) brings water and mineral ions into the leaf. Phloem (towards the lower surface) carries sugars out of the leaf. Leaves are thin and have many veins, so no cell is far from a supply of water or from a way to export sugars.',
      ks3: 'Veins bring water into the leaf (xylem) and take sugar out (phloem).'
    },
    terms: ['vascularBundle'],
    hotspots: [
      H('h-veinx', 'xylem', 'Xylem in the vein', 'Water arriving here has travelled all the way from the root hairs.', { action: { type: 'goto', stop: 'c5-pathway' } }),
      H('h-veinp', 'phloem', 'Phloem in the vein', 'Sucrose leaves the leaf here, beginning its journey on the sugar highway.', { action: { type: 'goto', stop: 'c7-sourcesink' } }),
      H('h-sheath', 'bundleSheath', 'Bundle sheath', 'A layer of cells surrounding the vein.', { level: 'beyond' })
    ]
  },
  // ───────────────────────── CHECKPOINT 5
  {
    id: 'c5-stoma', cp: 'cp5', title: 'Stomata and guard cells', env: 'stoma', view: 'pore', scale: 'cell', length: 'express', level: 'core', spec: ['4.2.3.1', '4.2.3.2'],
    text: {
      gcse: 'The leaf has been turned over so we can look at its lower surface. Each stoma is a pore surrounded by two kidney-shaped guard cells. Stomata and guard cells control gas exchange and water loss. When guard cells take in water they become turgid and bend apart, opening the stoma. When they lose water they become flaccid and the stoma closes. Stomata let carbon dioxide in and oxygen out — not just water vapour out.',
      ks3: 'Stomata are tiny holes, each between two guard cells. The guard cells open the hole to let carbon dioxide in, and close it to save water.',
      advanced: 'Advanced: in light, guard cells actively take up potassium ions. Water follows by osmosis, the cells swell, and their thicker inner walls make them curve apart. Abscisic acid (a plant hormone) triggers closure during drought.'
    },
    terms: ['stoma', 'guardCell', 'turgid'],
    controls: ['stomaControl', 'simLight', 'simSoil'],
    options: { section: false },
    lab: 'stomaCompare',
    misconceptions: ['M10'],
    hotspots: [
      H('h-guard', 'guardCell', 'Guard cells', 'Unlike the other epidermal cells, guard cells contain chloroplasts. When turgid they bow apart; when flaccid they close the pore.', { check: q('How do guard cells open a stoma?', ['They take in water, become turgid and bend apart', 'They lose water and shrink apart', 'They use muscles to pull the pore open', 'Carbon dioxide pushes them apart'], 0, 'Turgid guard cells curve apart and open the pore.') }),
      H('h-pore', 'pore', 'The pore', 'Gases diffuse through the open pore. Carbon dioxide in; oxygen and water vapour out.', { misconceptions: ['M10'] }),
      H('h-thick', 'thickWall', 'Thicker inner wall', 'The wall next to the pore is thicker and less stretchy, which helps guard cells curve when they swell.', { level: 'beyond' }),
      H('h-cuticular', 'cuticle', 'Water loss through the cuticle', 'A little water vapour escapes straight through the waxy cuticle of the epidermis. This cuticular loss is small and continues even when the stomata are closed; almost all transpiration goes through open stomata.', {})
    ]
  },
  {
    id: 'c5-pathway', cp: 'cp5', title: 'The transpiration pathway', env: 'stoma', view: 'section', scale: 'tissue', length: 'core', level: 'core', spec: ['4.2.3.2'],
    text: {
      gcse: 'Transpiration is the loss of water vapour from the leaves. 1) Xylem brings water into the leaf. 2) Water moves to the mesophyll cells. 3) Water evaporates from the moist surfaces of mesophyll cells into the air spaces. 4) Water vapour diffuses through the air spaces. 5) Water vapour diffuses out through the stomata into the air. Evaporation is a change of state (liquid → gas); diffusion is the net movement of the vapour down a concentration gradient. Liquid water does not leak out of stomata.',
      ks3: 'Water turns into vapour (evaporates) inside the leaf, then the vapour spreads out through the stomata. This pulls more water up the xylem.'
    },
    terms: ['transpiration', 'evaporation', 'diffusion', 'transpirationStream'],
    misconceptions: ['M9'],
    lab: 'transpirationSteps',
    options: { section: true },
    hotspots: [
      H('h-moist', 'moistSurface', 'Evaporation', 'Liquid water in the walls of mesophyll cells changes to water vapour.', { check: q('In transpiration, where does evaporation happen?', ['From the moist surfaces of mesophyll cells inside the leaf', 'From liquid water leaking through stomata', 'Inside the xylem vessels of the roots', 'From the waxy cuticle only'], 0, 'Water evaporates inside the leaf; vapour then diffuses out.') }),
      H('h-vapour', 'vapourOut', 'Diffusion of water vapour', 'There is more water vapour inside the leaf than outside, so it diffuses out through open stomata.', {}),
      H('h-stream', 'xylem', 'The transpiration stream', 'Loss of water from the leaves pulls water up the xylem from the roots: the transpiration stream. It also carries mineral ions.', { action: { type: 'goto', stop: 'c3-xylem' } })
    ]
  },
  {
    id: 'c5-factors', cp: 'cp5', title: 'Factors affecting transpiration', env: 'stoma', view: 'overview', scale: 'tissue', length: 'core', level: 'core', spec: ['4.2.3.2'],
    text: {
      gcse: 'Use the transpiration lab to change temperature, humidity, air movement, light intensity and soil water. Warmer air increases evaporation and diffusion. Moving air removes water vapour from around the leaf, keeping the concentration gradient steep. Humid air reduces the concentration gradient, so transpiration slows. Light usually makes stomata open. Very dry soil causes stomata to close. These effects are not simple straight lines, and closing stomata to save water also cuts off carbon dioxide — a trade-off between photosynthesis and water conservation. A potometer measures water uptake, which is used to estimate the rate of transpiration.',
      ks3: 'Hot, dry, windy and bright conditions make plants lose water faster. Damp, still air slows it down. Closing stomata saves water but lets in less carbon dioxide.'
    },
    terms: ['humidity', 'potometer'],
    lab: 'transpirationLab',
    options: { section: false },
    hotspots: [
      H('h-tradeoff', 'pore', 'The trade-off', 'Open stomata: more CO₂ for photosynthesis but more water lost. Closed stomata: water saved but photosynthesis limited by CO₂.', { check: q('A plant in very dry soil closes its stomata. What is the most likely effect on photosynthesis?', ['It decreases because less carbon dioxide enters the leaf', 'It increases because more water is kept', 'It is unaffected', 'It stops because light cannot enter'], 0, 'Closed stomata limit carbon dioxide uptake.', 'AO2') }),
      H('h-potometer', 'xylem', 'Potometer', 'Open the virtual potometer investigation.', { lab: 'potometer' })
    ]
  },
  // ───────────────────────── CHECKPOINT 6
  {
    id: 'c6-cell', cp: 'cp6', title: 'Inside a palisade cell', env: 'palisadeCell', view: 'organelles', scale: 'cell', length: 'core', level: 'core', spec: ['4.1.1.2', '4.1.1.3'],
    text: {
      gcse: 'A palisade mesophyll cell has a cellulose cell wall, a cell membrane, cytoplasm, a nucleus, mitochondria, a large permanent vacuole containing cell sap, and many chloroplasts. The chloroplasts lie in the thin layer of cytoplasm around the vacuole — never inside the vacuole. Photosynthesis happens only in cells that contain chloroplasts.',
      ks3: 'This plant cell has a cell wall, membrane, cytoplasm, nucleus, a big vacuole, mitochondria and lots of chloroplasts.'
    },
    terms: ['chloroplast', 'vacuole', 'cellWall', 'mitochondria'],
    misconceptions: ['M11'],
    hotspots: [
      H('h-wall', 'wall', 'Cellulose cell wall', 'Strengthens the cell. Cellulose is made from glucose produced in photosynthesis.', { check: q('Which substance makes plant cell walls?', ['Cellulose', 'Starch', 'Lignin only', 'Chlorophyll'], 0, 'Plant cell walls are made of cellulose.') }),
      H('h-vac', 'vacuole', 'Permanent vacuole', 'Filled with cell sap. It keeps the cell firm (turgid), pushing the chloroplasts out towards the light.', {}),
      H('h-mito', 'mitochondrion', 'Mitochondria', 'Aerobic respiration happens in mitochondria — in every living plant cell, day and night.', { misconceptions: ['M18'] }),
      H('h-cellchl', 'chloroplast', 'Chloroplast', 'Journey inside a chloroplast →', { action: { type: 'goto', stop: 'c6-chloroplast' } })
    ]
  },
  {
    id: 'c6-chloroplast', cp: 'cp6', title: 'Inside a chloroplast', env: 'chloroplast', view: 'overview', scale: 'organelle', length: 'core', level: 'support', spec: ['4.1.1.2', '4.4.1.1'],
    text: {
      gcse: 'Chloroplasts absorb light energy for photosynthesis. Inside, stacks of flattened membrane sacs called thylakoids form grana. The thylakoid membranes contain chlorophyll. The fluid around them is the stroma. Starch grains store some of the glucose made. At GCSE you need to know that chloroplasts absorb light for photosynthesis; the detailed structure shown here is supporting context.',
      ks3: 'Chloroplasts are where photosynthesis happens. Their green chlorophyll catches light.',
      advanced: 'Advanced: two envelope membranes surround the stroma. Grana are joined by stroma lamellae. Light-dependent reactions happen on the thylakoid membranes; carbon fixation (the Calvin cycle) happens in the stroma.'
    },
    terms: ['chloroplast', 'chlorophyll', 'thylakoid', 'granum'],
    misconceptions: ['M12'],
    hotspots: [
      H('h-granum', 'granum', 'Granum', 'A stack of separate flattened thylakoid sacs (not a solid block).', { level: 'support' }),
      H('h-thyl', 'thylakoid', 'Thylakoid membrane', 'Chlorophyll molecules in these membranes absorb light energy.', { level: 'support', check: q('Which statement about chlorophyll is correct?', ['Chlorophyll is a green pigment found inside chloroplasts', 'Chlorophyll is another name for a chloroplast', 'Chlorophyll is found in the vacuole', 'Chlorophyll is made of glucose'], 0, 'Chlorophyll is a pigment; the chloroplast is the organelle that contains it.') }),
      H('h-envelope', 'outerMembrane', 'Double membrane', 'An outer and an inner membrane enclose the chloroplast.', { level: 'beyond' }),
      H('h-starch', 'starch', 'Starch grain', 'Glucose can be stored as insoluble starch.', { spec: ['4.4.1.3'] })
    ]
  },
  {
    id: 'c6-reaction', cp: 'cp6', title: 'The photosynthesis reaction', env: 'molecules', view: 'reaction', scale: 'molecule', length: 'express', level: 'core', spec: ['4.4.1.1'],
    text: {
      gcse: 'carbon dioxide + water → glucose + oxygen, using light energy. Light is NOT a reactant: it is energy transferred from the environment to the chloroplasts and absorbed by chlorophyll. Because energy is taken in, photosynthesis is an endothermic reaction. Recognise the formulae: CO₂, H₂O, C₆H₁₂O₆ and O₂. Photosynthesis does not create energy: it transfers light energy into chemical energy stored in glucose. The balanced symbol equation (6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂) is shown as supporting context — every atom on the left appears on the right.',
      ks3: 'Photosynthesis: carbon dioxide + water → glucose + oxygen. Light gives the energy; it does not become part of the glucose.',
      advanced: 'Advanced: the oxygen released comes from water, not carbon dioxide. Water is split in the light-dependent reactions. Select “Where does the oxygen come from?” to see the full equation 6CO₂ + 12H₂O → C₆H₁₂O₆ + 6O₂ + 6H₂O with every oxygen atom from water ringed in blue.'
    },
    terms: ['photosynthesis', 'endothermic', 'glucose'],
    misconceptions: ['M14', 'M15', 'M16'],
    options: { mode: 'reaction', equation: 'net', playing: true },
    lab: 'reaction',
    hotspots: [
      H('h-light', 'lightEnergy', 'Light energy', 'Energy, not matter. Shown as an arrow, not as particles that join the molecules.', { misconceptions: ['M14'], check: q('Which statement about light in photosynthesis is correct?', ['Light transfers energy to the chloroplasts; it is not a reactant', 'Light is a reactant that becomes part of glucose', 'Light is a product of photosynthesis', 'Light is only needed at night'], 0, 'Photosynthesis is endothermic: energy is transferred from the environment by light.') }),
      H('h-reactants', 'reactants', 'Reactants', 'Six carbon dioxide (linear O=C=O) and six water molecules (bent).', {}),
      H('h-products', 'products', 'Products', 'One glucose (C₆H₁₂O₆) and six oxygen molecules (O₂).', { check: q('What is the chemical formula of glucose?', ['C₆H₁₂O₆', 'CO₂', 'C₁₂H₂₂O₁₁', 'H₂O'], 0, 'Glucose is C₆H₁₂O₆. (C₁₂H₂₂O₁₁ is sucrose.)') })
    ]
  },
  {
    id: 'c6-molecules', cp: 'cp6', title: 'Molecule gallery', env: 'molecules', view: 'gallery', scale: 'molecule', length: 'full', level: 'support', spec: ['4.4.1.1', '4.4.1.3'],
    text: {
      gcse: 'These are ball-and-stick models of the substances you have tracked: water (bent), carbon dioxide (linear), oxygen (two atoms), glucose (a ring of five carbons and one oxygen), sucrose (glucose joined to fructose), the nitrate ion and the magnesium ion. Colours: carbon grey, hydrogen white, oxygen red, nitrogen blue, magnesium green. Elsewhere in the expedition, coloured dots are symbolic — each represents many particles and is not to scale.',
      ks3: 'Each ball is an atom. Water has 3 atoms, carbon dioxide 3, glucose 24.'
    },
    terms: ['glucose', 'sucrose'],
    options: { mode: 'gallery' },
    hotspots: [
      H('h-mglucose', 'glucose', 'Glucose C₆H₁₂O₆', '6 carbon, 12 hydrogen and 6 oxygen atoms. Small and soluble.', { level: 'support' }),
      H('h-msucrose', 'sucrose', 'Sucrose C₁₂H₂₂O₁₁', 'Two sugar units joined. The main sugar transported in the phloem of most plants.', { level: 'support' }),
      H('h-mnitrate', 'nitrate', 'Nitrate NO₃⁻', 'One nitrogen and three oxygen atoms with one negative charge.', { level: 'support' })
    ]
  },
  {
    id: 'c6-limiting', cp: 'cp6', title: 'Limiting factors laboratory', env: 'chloroplast', view: 'overview', scale: 'organelle', length: 'express', level: 'core', spec: ['4.4.1.2'],
    text: {
      gcse: 'The rate of photosynthesis is affected by temperature, light intensity, carbon dioxide concentration and the amount of chlorophyll. Whichever factor is in shortest supply limits the rate. Increasing a factor that is NOT limiting has little or no effect. Temperature affects the enzymes that control photosynthesis: the rate rises towards an optimum, then falls as enzymes denature. Different plants have different optimum temperatures.',
      ks3: 'Photosynthesis goes faster with more light, more carbon dioxide and warmer temperatures — until something else runs out. Too hot slows it down.',
      higher: 'Higher Tier: factors interact. On a graph with two or three curves (for example different CO₂ concentrations), decide which factor is limiting at each point. Light intensity is inversely proportional to the square of the distance from the source: intensity ∝ 1/d².'
    },
    terms: ['limitingFactor', 'enzyme', 'inverseSquare'],
    misconceptions: ['M17', 'M18b'],
    lab: 'photoLab',
    hotspots: [
      H('h-limit', 'granum', 'What is limiting?', 'Open the lab. The limiting factor shown is worked out by the model: it tests whether increasing each factor would raise the rate.', { lab: 'photoLab', check: q('At low light intensity, increasing carbon dioxide concentration has little effect on the rate. Why?', ['Light intensity is the limiting factor', 'Carbon dioxide is the limiting factor', 'Temperature is too high', 'There is too much chlorophyll'], 0, 'If light limits, adding more CO₂ does not help.', 'AO2') }),
      H('h-rp6', 'photon', 'Required practical 6', 'Investigate the effect of light intensity on the rate of photosynthesis using pondweed.', { lab: 'rp6' })
    ]
  },
  {
    id: 'c6-advanced', cp: 'cp6', title: 'Enrichment: the two stages', env: 'chloroplast', view: 'granum', scale: 'organelle', length: 'full', level: 'beyond', spec: [],
    text: {
      gcse: 'Beyond GCSE. In the light-dependent reactions on the thylakoid membranes, light energy splits water, releasing oxygen and making ATP and NADPH. In the light-independent reactions in the stroma (the Calvin cycle), carbon dioxide is fixed by the enzyme rubisco and reduced using ATP and NADPH to make sugars. You do not need this for GCSE.',
      ks3: 'This stop is enrichment beyond GCSE.'
    },
    terms: ['thylakoid'],
    hotspots: [
      H('h-ldr', 'thylakoid', 'Light-dependent reactions', 'On thylakoid membranes: water splitting, O₂ release, ATP and NADPH made.', { level: 'beyond' }),
      H('h-calvin', 'stroma', 'Calvin cycle', 'In the stroma: CO₂ fixation by rubisco, sugars made using ATP and NADPH.', { level: 'beyond' })
    ]
  },
  // ───────────────────────── CHECKPOINT 7
  {
    id: 'c7-uses', cp: 'cp7', title: 'What happens to glucose?', env: 'palisadeCell', view: 'overview', scale: 'cell', length: 'core', level: 'core', spec: ['4.4.1.3'],
    text: {
      gcse: 'The glucose made in photosynthesis is used: for respiration; converted into insoluble starch for storage; to make fat or oil for storage; to make cellulose, which strengthens the cell wall; and to make amino acids for protein synthesis. To make amino acids, plants also need nitrate ions absorbed from the soil. Plants make all their own food — they do not absorb glucose or proteins from the soil.',
      ks3: 'Glucose is used for energy (respiration), stored as starch or oil, made into cellulose for cell walls, and made into proteins (with nitrates from the soil).'
    },
    terms: ['starch', 'cellulose', 'aminoAcid', 'respiration'],
    misconceptions: ['M1', 'M2', 'M21', 'M22'],
    lab: 'glucoseUses',
    hotspots: [
      H('h-insoluble', 'chloroplast', 'Why starch?', 'Starch is insoluble, so it does not affect the water balance of cells by osmosis, and it is compact for storage.', { check: q('Why do plants store glucose as starch?', ['Starch is insoluble, so it does not affect osmosis', 'Starch is used to make cell walls', 'Starch is soluble and easy to transport', 'Starch contains nitrogen for proteins'], 0, 'Insoluble starch does not draw water into cells by osmosis.', 'AO2') }),
      H('h-protein-syn', 'nucleus', 'Proteins need nitrate', 'Glucose + nitrate ions → amino acids → proteins (enzymes, membrane proteins, …).', { check: q('Plants make proteins. Which two things do they need?', ['Glucose and nitrate ions', 'Glucose and magnesium ions', 'Starch and oxygen', 'Proteins absorbed from soil'], 0, 'Amino acids are made from glucose and nitrate ions.') })
    ]
  },
  {
    id: 'c7-sourcesink', cp: 'cp7', title: 'Sources and sinks', env: 'plantWorld', view: 'overview', scale: 'organism', length: 'express', level: 'core', spec: ['4.2.3.2', '4.4.1.3'],
    text: {
      gcse: 'For transport, glucose is converted into sucrose and loaded into the phloem. Translocation carries dissolved sugars from sources (where sugars are made or released, such as mature leaves) to sinks (where sugars are used or stored, such as growing root tips, shoot tips, developing fruit and seeds, and storage organs). Use the source–sink simulator to change sink strengths.',
      ks3: 'Sugar travels from leaves (where it is made) to places that need it — roots, growing tips, fruit and seeds.',
      advanced: 'Advanced: the pressure-flow hypothesis. Loading sucrose at the source lowers the water potential, water enters by osmosis from the xylem and the pressure rises. Unloading at sinks lowers the pressure there, so sap flows from high to low pressure. There is no mechanical pump.'
    },
    terms: ['source', 'sink', 'sucrose', 'translocation'],
    misconceptions: ['M7'],
    options: { overlay: 'phloem', cutaway: false, meristems: false, day: 1, gas: false },
    lab: 'sourceSink',
    hotspots: [
      H('h-source', 'leaf', 'Source', 'Mature leaves photosynthesise and export sucrose.', { check: q('Which is a source of sugars in a plant in summer?', ['A mature leaf in sunlight', 'A growing root tip', 'A developing seed', 'A ripening fruit'], 0, 'Mature leaves make more sugar than they use, so they export it.', 'AO2') }),
      H('h-sinkfruit', 'fruit', 'Sink: developing fruit', 'Developing fruit and seeds are strong sinks, importing sucrose to make starch, cellulose, proteins and oils.', {}),
      H('h-sinkroot', 'rootTip', 'Sink: root tips', 'Root cells cannot photosynthesise: they depend on sugars translocated downwards for respiration and growth.', {})
    ]
  },
  {
    id: 'c7-changing', cp: 'cp7', title: 'When sinks become sources', env: 'phloem', view: 'overview', scale: 'cell', length: 'full', level: 'core', spec: ['4.2.3.2'],
    text: {
      gcse: 'Source and sink roles can change. A potato tuber is a sink in summer, storing starch. Next spring, before new leaves can photosynthesise, the tuber’s starch is converted back to sugars and exported: the tuber has become a source, and the new shoots are sinks. Young leaves are sinks until they are mature enough to export sugar.',
      ks3: 'A potato stores sugar as starch in summer. In spring it sends sugar to the new shoots — so it switches from receiving sugar to supplying it.'
    },
    terms: ['source', 'sink'],
    options: { rate: 1, upSink: 1.4, downSink: 0.6 },
    lab: 'sourceSink',
    hotspots: [
      H('h-switch', 'upTube', 'Changing direction', 'In spring the flow from a storage organ runs upwards to new shoots.', { check: q('In spring, a potato tuber supplies sugars to new shoots. The tuber is acting as…', ['a source', 'a sink', 'a xylem vessel', 'a meristem'], 0, 'An organ that exports sugars is a source.', 'AO2') })
    ]
  },
  {
    id: 'c7-respiration', cp: 'cp7', title: 'Day, night and respiration', env: 'plantWorld', view: 'canopy', scale: 'organism', length: 'core', level: 'core', spec: ['4.4.2.1', '4.4.1.1'],
    text: {
      gcse: 'Plants respire all the time — day and night — in every living cell, to release energy. Aerobic respiration: glucose + oxygen → carbon dioxide + water. In daylight, photosynthesis and respiration happen at the same time; when photosynthesis is faster, the leaf takes in carbon dioxide and gives out oxygen overall (net exchange). In darkness photosynthesis stops but respiration continues, so the plant takes in oxygen and releases carbon dioxide. Use the day–night lab to separate gross photosynthesis, respiration and net gas exchange.',
      ks3: 'Plants respire all the time. In the day they photosynthesise faster than they respire, so they give out oxygen. At night they only respire, so they give out carbon dioxide.',
      advanced: 'Advanced: when there is no oxygen (e.g. waterlogged roots), plant cells can respire anaerobically: glucose → ethanol + carbon dioxide, releasing much less energy.'
    },
    terms: ['respiration', 'compensationPoint'],
    misconceptions: ['M19', 'M20', 'M20b'],
    options: { overlay: 'none', gas: true, day: 1 },
    controls: ['day'],
    lab: 'dayNight',
    hotspots: [
      H('h-night', 'plant', 'Respiration never stops', 'Respiration is an exothermic reaction happening continuously in living cells.', { check: q('Which statement is correct?', ['Plants respire during the day and at night', 'Plants only respire at night', 'Plants respire instead of photosynthesising', 'Plants do not need oxygen'], 0, 'Respiration is continuous in living plant cells.') }),
      H('h-net', 'leaf', 'Net gas exchange', 'What you measure is photosynthesis minus respiration.', { level: 'core' })
    ]
  },
  // ───────────────────────── CHECKPOINT 8
  {
    id: 'c8-meristem', cp: 'cp8', title: 'Meristems: where growth begins', env: 'meristem', view: 'overview', scale: 'tissue', length: 'core', level: 'core', spec: ['4.1.2.3', '4.2.3.1'],
    text: {
      gcse: 'This is a lengthways section through a root tip. Meristem cells just behind the root cap divide by mitosis. Behind the meristem, cells elongate (their vacuoles take up water), pushing the root tip forward. Further back, cells differentiate into specialised cells such as root hair cells and xylem. Meristem cells are stem cells: they can differentiate into any type of plant cell throughout the life of the plant.',
      ks3: 'At the root tip, cells divide, then get longer, then turn into special cells like root hair cells.'
    },
    terms: ['meristem', 'mitosis', 'differentiation'],
    hotspots: [
      H('h-dividing', 'dividing', 'Cells dividing', 'Chromosomes lined up in a dividing cell. Mitosis produces genetically identical cells.', { check: q('What type of cell division happens in meristems?', ['Mitosis', 'Meiosis', 'Binary fission', 'Fertilisation'], 0, 'Meristem cells divide by mitosis.') }),
      H('h-elong', 'elongation', 'Zone of elongation', 'Cells grow longer as their vacuoles fill with water. In shoots, auxin promotes this elongation.', {}),
      H('h-diff', 'differentiation', 'Differentiation', 'Cells become specialised: root hair cells on the outside, xylem in the centre.', {})
    ]
  },
  {
    id: 'c8-photo', cp: 'cp8', title: 'Phototropism', env: 'seedling', view: 'overview', scale: 'organism', length: 'express', level: 'core', spec: ['4.5.4.1'], sep: true,
    text: {
      gcse: 'Plant hormones coordinate growth and responses to stimuli. When light comes from one side, auxin moves to the shaded side of the shoot tip. Auxin causes cells on the shaded side to elongate more, so the shoot bends towards the light: positive phototropism. The illuminated side does not grow faster. This is a growth response over hours — growth here is shown speeded up, and plants do not move like muscles.',
      ks3: 'A hormone called auxin collects on the dark side of the shoot. That side grows longer, so the shoot bends towards the light.'
    },
    terms: ['auxin', 'phototropism', 'tropism'],
    misconceptions: ['M24', 'M25', 'M26'],
    controls: ['seedling'],
    options: { light: 'left', orientation: 0, hoursPerSecond: 4, playing: true, showAuxin: true, showElongation: true, showLightRays: true, showGravity: true },
    lab: 'tropism',
    hotspots: [
      H('h-auxin', 'auxin', 'Unequal auxin', 'The shoot is shown cut open lengthways. Purple shading inside the tissue is a map of relative auxin concentration: deeper purple on the shaded side, paler on the lit side. Both sides still contain auxin. Orange arrows show the shaded side elongating faster.', { check: q('Why does a shoot bend towards light from one side?', ['Auxin collects on the shaded side, which elongates more', 'The illuminated side grows faster', 'Light pulls the shoot', 'Auxin is destroyed on the shaded side'], 0, 'Unequal auxin distribution causes unequal growth.') }),
      H('h-lamp', 'lamp', 'Directional light', 'Move the lamp in the tropism lab and watch the response.', {}),
      H('h-rp8', 'shootTip', 'Required practical 8', 'Investigate the effect of light or gravity on newly germinated seedlings.', { lab: 'rp8' })
    ]
  },
  {
    id: 'c8-gravi', cp: 'cp8', title: 'Gravitropism', env: 'seedling', view: 'overview', scale: 'organism', length: 'core', level: 'core', spec: ['4.5.4.1'], sep: true,
    text: {
      gcse: 'Turn the seedling on its side (in the dark). Auxin accumulates on the lower side of both the shoot and the root. In the shoot, auxin promotes elongation, so the lower side grows more and the shoot bends upwards (negative gravitropism). In the root, the same auxin inhibits elongation, so the upper side grows more and the root bends downwards (positive gravitropism). Roots and shoots respond differently to auxin.',
      ks3: 'Auxin collects on the lower side. In shoots it makes the lower side grow more, so the shoot bends up. In roots it slows growth, so the root bends down.'
    },
    terms: ['gravitropism', 'auxin'],
    misconceptions: ['M24'],
    controls: ['seedling'],
    options: { light: 'none', orientation: 90, hoursPerSecond: 4, playing: true, showAuxin: true, showElongation: true, showLightRays: true, showGravity: true },
    lab: 'tropism',
    hotspots: [
      H('h-gravity', 'gravity', 'Gravity', 'Gravity is the stimulus.', {}),
      H('h-rootresp', 'rootTip', 'Root response', 'Auxin inhibits elongation in roots, so the root curves down.', { check: q('A seedling is placed on its side. Auxin collects on the lower side of the root. What happens?', ['The lower side grows less, so the root bends down', 'The lower side grows more, so the root bends up', 'The root stops growing', 'The root grows towards light'], 0, 'In roots, auxin inhibits elongation.', 'AO2') })
    ]
  },
  {
    id: 'c8-hormones', cp: 'cp8', title: 'Gibberellins and ethene', env: 'plantWorld', view: 'fruit', scale: 'organ', length: 'core', level: 'higher', spec: ['4.5.4.1'], sep: true,
    text: {
      gcse: 'Higher Tier (Biology only): gibberellins are important in initiating seed germination. Ethene controls cell division and the ripening of fruits — ripening fruit releases ethene, which speeds ripening of nearby fruit. You do not need to know how gibberellins and ethene work.',
      ks3: 'Other plant hormones control seeds sprouting (gibberellins) and fruit ripening (ethene).',
      advanced: 'Advanced: in cereal seeds, gibberellins trigger the production of amylase, which breaks down starch stores to sugars for the growing embryo.'
    },
    terms: ['gibberellin', 'ethene'],
    lab: 'hormoneUses',
    hotspots: [
      H('h-ethene', 'fruit', 'Ethene and ripening', 'The fruit on the lower trusses ripen first. Ethene released by ripening fruit promotes further ripening.', { level: 'higher', sep: true, check: q('Which plant hormone controls fruit ripening?', ['Ethene', 'Auxin', 'Gibberellin', 'Insulin'], 0, 'Ethene controls ripening of fruit.') }),
      H('h-gib', 'flower', 'Gibberellins', 'Initiate seed germination; also influence stem growth and flowering.', { level: 'higher', sep: true })
    ]
  },
  // ───────────────────────── CHECKPOINT 9
  {
    id: 'c9-greenhouse', cp: 'cp9', title: 'Running a commercial greenhouse', env: 'research', view: 'greenhouse', scale: 'organism', length: 'express', level: 'core', spec: ['4.4.1.2'],
    text: {
      gcse: 'Commercial growers use supplementary lighting, heating, carbon dioxide enrichment, ventilation and irrigation. Each costs money. Use the greenhouse optimiser to find conditions that give a good yield at a good profit. Raising a factor that is not limiting wastes money, and maximising photosynthesis does not always maximise profit.',
      ks3: 'Farmers can add light, heat and carbon dioxide to make plants grow faster, but each one costs money.',
      higher: 'Higher Tier: use data on the cost-effectiveness of adding heat, light or carbon dioxide to greenhouses to maximise the rate of photosynthesis while still making a profit.'
    },
    terms: ['limitingFactor'],
    misconceptions: ['M27'],
    lab: 'greenhouse',
    hotspots: [
      H('h-lights', 'lighting', 'Supplementary lighting', 'Useful when light is limiting (e.g. winter days). Electricity is expensive.', { check: q('In summer, a grower adds extra lighting but yield does not increase. Why?', ['Light is not the limiting factor', 'Light is always limiting', 'Plants cannot use artificial light', 'Lighting reduces carbon dioxide'], 0, 'If another factor limits, adding light is wasted money.', 'AO2') }),
      H('h-co2enrich', 'co2', 'Carbon dioxide enrichment', 'Burning natural gas or piping in CO₂ raises CO₂ to around 800–1000 ppm. Wasted if vents are open.', {}),
      H('h-vents', 'vents', 'Ventilation', 'Ventilation cools the greenhouse and lowers humidity, but lets CO₂ escape.', {}),
      H('h-heat', 'heating', 'Heating', 'Keeps enzymes near their optimum in cold weather.', {})
    ]
  },
  {
    id: 'c9-hormones', cp: 'cp9', title: 'Plant hormones at work', env: 'research', view: 'tissueCulture', scale: 'organ', length: 'core', level: 'higher', spec: ['4.5.4.2', '4.1.2.3'], sep: true,
    text: {
      gcse: 'Higher Tier (Biology only). Auxins are used as weed killers, as rooting powders and for promoting growth in tissue culture. Ethene is used in the food industry to control ripening of fruit during storage and transport. Gibberellins can be used to end seed dormancy, promote flowering and increase fruit size. Tissue culture uses small pieces of plant (often meristem tissue) grown on sterile agar containing nutrients and hormones, to produce many genetically identical plants (clones) — for example to preserve rare species or to produce disease-resistant crops.',
      ks3: 'People use plant hormones to kill weeds, help cuttings grow roots, ripen fruit and grow many identical plants in jars (tissue culture).'
    },
    terms: ['tissueCulture', 'clone', 'auxin'],
    lab: 'tissueCulture',
    hotspots: [
      H('h-tc', 'tissueCulture', 'Tissue culture jars', 'Left to right: explants, shoots forming, rooted plantlets. All are clones of the parent.', { level: 'higher', sep: true, check: q('Why are plants produced by tissue culture genetically identical?', ['They are produced by mitosis from one parent plant', 'They are produced by meiosis', 'They come from different seeds', 'Hormones change their genes'], 0, 'All the cells come from one parent by mitosis, so they are clones.', 'AO2') }),
      H('h-uses', 'bench', 'Hormone uses', 'Match hormones to their commercial uses.', { level: 'higher', sep: true, lab: 'hormoneUses' }),
      H('h-biodiv', 'crop', 'Weedkillers and biodiversity', 'Selective auxin weedkillers kill broad-leaved weeds but not grasses (such as cereal crops). Removing weeds can reduce biodiversity, for example by removing food plants for insects.', { level: 'higher', sep: true })
    ]
  },
  {
    id: 'c9-health', cp: 'cp9', title: 'Plant health diagnostic station', env: 'research', view: 'diagnostics', scale: 'organism', length: 'core', level: 'core', spec: ['4.3.3.1', '4.3.1.2', '4.3.1.4'], sep: true,
    text: {
      gcse: 'Yellow or damaged leaves do not always mean an infectious disease. Diagnose each specimen: nitrate deficiency (stunted growth), magnesium deficiency (chlorosis), tobacco mosaic virus (mosaic pattern of discolouration), rose black spot (a fungal disease: purple or black spots, leaves turn yellow and drop early) or aphids (insect pests). Plant disease and defence are covered fully in Immune Expedition.',
      ks3: 'Work out what is wrong with each plant: missing minerals, a virus, a fungus or insect pests.',
      higher: 'Higher Tier (Biology only): signs of disease include stunted growth, spots on leaves, areas of decay, growths, malformed stems or leaves, discolouration and the presence of pests. Identification can use a gardening manual or website, a laboratory, or testing kits containing monoclonal antibodies.'
    },
    terms: ['chlorosis', 'deficiency'],
    misconceptions: ['M23'],
    lab: 'diagnostics',
    hotspots: [
      H('h-diag-n', 'specimen_nitrate', 'Specimen B', 'Small plant, older leaves pale. Diagnose it in the station.', { lab: 'diagnostics' }),
      H('h-diag-mg', 'specimen_magnesium', 'Specimen C', 'Yellow between the veins.', { lab: 'diagnostics' }),
      H('h-diag-tmv', 'specimen_tmv', 'Specimen D', 'Light and dark green patches.', { lab: 'diagnostics' })
    ]
  },
  {
    id: 'c9-debrief', cp: 'cp9', title: 'Expedition debrief', env: 'plantWorld', view: 'intro', scale: 'organism', length: 'express', level: 'core', spec: [],
    text: {
      gcse: 'You have followed water from the soil to the air and sugar from the leaves to every growing part. Water uptake, mineral ion uptake, transport in xylem, transpiration, photosynthesis, respiration, translocation and growth are all connected. Change one and the others respond. Use the living plant simulator to test this, complete the exam practice, and collect your certificate.',
      ks3: 'Everything in a plant is connected. Try the living plant simulator, then collect your certificate!'
    },
    terms: [],
    options: { overlay: 'both', cutaway: false, meristems: false, day: 1, gas: true },
    lab: 'simulator',
    hotspots: [
      H('h-sim', 'plant', 'Living plant simulator', 'Change the environment and watch every process respond.', { lab: 'simulator' }),
      H('h-cert', 'greenhouse', 'Certificate', 'Open your field journal to view badges and print your certificate.', { lab: 'journal' })
    ]
  }
];

/** Expedition length membership. */
export const LENGTH_RANK = { express: 0, core: 1, full: 2 };
export function stopsFor({ length = 'core', pathway = 'foundation' } = {}) {
  const rank = LENGTH_RANK[length] ?? 1;
  return STOPS.filter(s => (LENGTH_RANK[s.length] ?? 2) <= rank && levelVisible(s.level, pathway));
}

/** Which classification levels are shown in each pathway. */
export function levelVisible(level, pathway) {
  if (pathway === 'advanced') return true;
  if (level === 'beyond') return false;
  if (level === 'higher') return pathway === 'higher';
  return true; // core + support (support is labelled as context)
}

/** Mission routes (mission links work independently of saved progress). */
export const MISSIONS = {
  organisation: ['c1-arrival', 'c1-organs', 'c1-cutaway'],
  roots: ['c2-soil', 'c2-hair', 'c2-osmosis', 'c2-active', 'c2-toxylem'],
  transport: ['c3-stem', 'c3-xylem', 'c3-phloem', 'c3-compare'],
  leaf: ['c4-overview', 'c4-palisade', 'c4-spongy', 'c4-vein'],
  transpiration: ['c5-stoma', 'c5-pathway', 'c5-factors'],
  photosynthesis: ['c6-cell', 'c6-chloroplast', 'c6-reaction', 'c6-molecules'],
  limitingfactors: ['c6-limiting'],
  glucose: ['c7-uses', 'c7-sourcesink', 'c7-changing', 'c7-respiration'],
  hormones: ['c8-meristem', 'c8-photo', 'c8-gravi', 'c8-hormones'],
  greenhouse: ['c9-greenhouse', 'c9-hormones', 'c9-health', 'c9-debrief']
};
