import { P, type Lineage } from '@ah/kit';

const lineage: Lineage = {
  id: 'harbour',
  kind: 'crossing',
  name: 'Landing, Ferry and Bridge',
  role: 'The Nile is the main road of Egypt: here its boats land, its ferry crosses, and in the end a railway bridge and a barrage span it.',
  plotSize: [30, 150],
  ground: P.desertSand,
  // the town's bank is at -Z; the river flows toward +X
  river: [-55, 55],
  stages: [],
};

export default lineage;
