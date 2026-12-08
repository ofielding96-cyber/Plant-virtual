/** Environment registry: id → { build, title, scale } (lazy-loaded modules). */
export const ENVIRONMENTS = {
  soilRoot: { module: './soilRoot.js', fn: 'buildSoilRoot', title: 'Beneath the soil: root hair zone', scale: 'tissue', scaleBar: '100 µm', scaleUnits: 4 },
  leaf: { module: './leaf.js', fn: 'buildLeaf', title: 'Inside the leaf: transverse section', scale: 'tissue', scaleBar: '50 µm', scaleUnits: 5 },
  chloroplast: { module: './chloroplast.js', fn: 'buildChloroplast', title: 'Inside a chloroplast', scale: 'organelle', scaleBar: '1 µm', scaleUnits: 2 },
  plantWorld: { module: './plant.js', fn: 'buildPlantWorld', title: 'The living plant: greenhouse tomato', scale: 'organism', scaleBar: '10 cm', scaleUnits: 1 },
  stem: { module: './transport.js', fn: 'buildStem', title: 'Stem: vascular bundles', scale: 'tissue', scaleBar: '0.2 mm', scaleUnits: 1 },
  xylem: { module: './transport.js', fn: 'buildXylem', title: 'Inside a xylem vessel', scale: 'cell', scaleBar: '20 µm', scaleUnits: 1 },
  phloem: { module: './transport.js', fn: 'buildPhloem', title: 'Phloem: sieve tubes and companion cells', scale: 'cell', scaleBar: '10 µm', scaleUnits: 1 },
  stoma: { module: './cells.js', fn: 'buildStoma', title: 'A stoma and its guard cells', scale: 'cell', scaleBar: '10 µm', scaleUnits: 5 },
  palisadeCell: { module: './cells.js', fn: 'buildPalisadeCell', title: 'A palisade mesophyll cell', scale: 'cell', scaleBar: '10 µm', scaleUnits: 5 },
  molecules: { module: './cells.js', fn: 'buildMolecules', title: 'Molecules of photosynthesis', scale: 'molecule', scaleBar: '0.5 nm', scaleUnits: 5 },
  seedling: { module: './growth.js', fn: 'buildSeedling', title: 'Seedling growth chamber (accelerated time)', scale: 'organism', scaleBar: '5 mm', scaleUnits: 5 },
  meristem: { module: './growth.js', fn: 'buildMeristem', title: 'Root tip: apical meristem (longitudinal section)', scale: 'tissue', scaleBar: '20 µm', scaleUnits: 2 },
  research: { module: './research.js', fn: 'buildResearch', title: 'Botanical research centre', scale: 'organism', scaleBar: '1 m', scaleUnits: 10 },
};
export async function loadEnvironment(id) {
  const e = ENVIRONMENTS[id];
  if (!e) throw new Error('Unknown environment ' + id);
  const mod = await import(e.module);
  return mod[e.fn];
}
