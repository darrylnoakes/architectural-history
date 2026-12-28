import { P, oliveTree, tint, type BuildingDef } from '@ah/kit';
import { G, STONE, STILL, col, firstStub, greatMosque, hangingLamp, inscription, mats, newDoor, squareTower, towerHeights, type TowerOpts } from './shared';

const SMALL: TowerOpts = { r: 1.7, sh: 3.9, n: 3, color: tint(P.mizziLimestone, 0.03), niches: 1, door: '-z' };
export const SMALL_AT: [number, number, number] = [0, 0, G.N - G.T - 1.9];

export const sultansMosque: BuildingDef = {
  id: 'sultans-mosque',
  name: 'The mosque restored by two sultans',
  style: 'Ayyubid, then Mamluk',
  date: '1190',
  summary:
    'The great mosque put in order after Saladin’s victory of 1187. Ilyas ibn Abd Allah is named as the man who did the work, in 1190. In the following year Saladin had the castle of Ramla and the cathedral of Lydda pulled down so that the army of the Third Crusade could not use them. ' +
    'The west side is new, and the hall now stands on square piers that carry pointed arches and cross vaults of stone. Timber for a roof of this size had become too dear, and the Crusader century had filled the country with masons who could build vaults. ' +
    'The town was smaller than in the caliphs’ time, and half of the court is under grass.',
  materials: ['limestone, new and reused', 'lime plaster on the vaults', 'marble columns of the older porticoes', 'timber doors'],
  modelledOn:
    'The White Mosque at Ramla, second and third building periods. The central row of piers, the cross vaults, the west wall and the washing place in the middle of the court are placed in 1190 by most scholars. The excavated hall survives only in part, so its height and its roof of low swellings are taken from other vaulted halls of the country. The stump inside the north wall is supposed to be that of an older minaret.',
  influences: ['mamluk-manner'],
  lookFor: [
    { label: 'Cross vaults', note: 'Two rows of thirteen bays. In each bay two pointed vaults cross, and all the weight comes down on the piers, so the front can stay open.', at: [col(3.5), 4.2, G.HF + 0.6] },
    { label: 'Domed roof', note: 'Every bay shows on the roof as a low plastered swelling. From now until about 1900 this is what most stone roofs of the country look like.', at: [col(10.5), 7.0, -20.8] },
    { label: 'New west wall', note: 'Built in another stone from the rest. The walk behind it has pointed arches; the eastern one, five centuries older, has round ones.', at: [G.X + 0.5, 4.8, -8] },
    { label: 'Washing place', note: 'A domed pavilion over the basin in the middle of the court. Worshippers wash their hands, faces and feet before prayer.', at: [0, 6.6, 9.4] },
    { label: 'Inscription', note: 'A marble slab in the west wall gives the date 1190 and the name of the man in charge. The slab is supposed; the inscriptions recorded at Ramla are later, from the time of the Mamluk sultans.', at: [G.X + 0.4, 2.9, 1.2] },
  ],
  revisions: [
    { year: 1268, note: 'Works of the Mamluk sultan Baybars, recorded in an inscription: a dome, which some scholars place over the minaret, and a new door. They also give him a new niche and pulpit and a minaret on the north side, opposite the niche. The minaret shown is small and square, like others of the time; nothing of it can be seen today.' },
  ],
  build(b) {
    const bay = b.since(1268);
    greatMosque(b, { hall: 'vaulted', west: 'new', dome: bay ? 'stone' : 'none', washing: 'stone', middle: true, paved: 'half', cistern: tint(P.cisternPlaster, -0.02) });
    lateCourt(b);
    mats(b, 2, 11);
    if (bay) {
      squareTower(b, SMALL_AT, SMALL);
      const y = towerHeights(SMALL).floor;
      b.box(0.24, 0.3, 0.24, P.windowLit, { at: [1.3, y + 0.75, SMALL_AT[2] + 1.3], ...STILL });
      newDoor(b);
    } else firstStub(b, true);
  },
};

/** What 03 and 05 share beyond the building itself: grass in the west half, lamps, the slab of 1190. */
export function lateCourt(b: Parameters<BuildingDef['build']>[0]): void {
  b.box(G.SIDE - 6.5, 0.05, G.N - G.T - G.HF - 0.7, P.winterGrass, { at: [(G.SIDE + 6.2) / 2 - 0.05, 0, (G.N - G.T + G.HF) / 2 + 0.1], ...STILL });
  for (const [x, z, w, d] of [[9.5, -14, 5, 3], [18, 19, 6, 4], [10, 14, 4, 6], [17.5, -9, 4, 3]] as const) b.box(w, 0.075, d, tint(P.mizziLimestone, 0.03), { at: [x, 0, z], ...STILL });
  inscription(b, 1.9, 4, [G.X, 2.2, 1.2], '+x');
  oliveTree(b, 4.6, [17.8, 0, 9.5], { seed: 4 });
  for (const k of [1.5, 4.5, 6.5, 8.5, 11.5]) hangingLamp(b, [col(k), 3.2, G.HF - 2.6]);
  b.box(0.5, 0.2, 0.5, STONE, { at: [0, 0, 1.6] });
}
