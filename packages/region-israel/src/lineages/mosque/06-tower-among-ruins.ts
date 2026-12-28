import { P, goat, mix, oliveTree, pricklyPear, tint, type BuildingDef } from '@ah/kit';
import { CIS, G, STILL, STONE, Sheet, WHITE_TOWER, arched, col, flat, grave, heap, ruinedMosque, slab, stack, towerHeights, whiteTower } from './shared';

const H = towerHeights(WHITE_TOWER), Z = G.TOWER[2], F = Z + WHITE_TOWER.r;
const TOMB = { x: 21.4, z: 21.2, w: 5.4 };

export const towerAmongRuins: BuildingDef = {
  id: 'tower-among-ruins',
  name: 'The tower that stayed',
  style: 'Mamluk tower in the ruins of the great mosque',
  date: 'about 1660',
  summary:
    'The tower stands whole over what is left of the mosque. The town had moved a few hundred metres off, and its people prayed in another building; walls and porticoes here fell or were taken for their stone, and four vaulted bays of the hall remained. ' +
    'The place stayed holy. Townspeople were buried in the court, and a small domed tomb in its north-west corner was honoured as that of the Prophet Salih, who is named in the Quran. A spring festival is said to have been held for him here. ' +
    'Other sites claim his tomb as well. The town’s Muslims pray today in the Great Mosque, which was built as a Crusader church in the twelfth century and has been a mosque since the 1260s.',
  materials: ['limestone', 'rubble', 'plastered graves', 'grass'],
  modelledOn:
    'The White Mosque and the White Tower at Ramla as travellers drew and photographers recorded them from the seventeenth to the twentieth century, at a reduced size. The tomb in the north-west corner has since been given a flat concrete roof; the model keeps its dome. The number and places of the graves are invented.',
  lookFor: [
    { label: 'The White Tower', note: 'Still the landmark of the town. It is the only part of the mosque that still stands whole.', at: [0, WHITE_TOWER.sh * 3.5, F] },
    { label: 'Four standing bays', note: 'The piers, pointed arches and cross vaults of 1190. The broken edges show how thin the shell of a vault is.', at: [col(5.5), 4.2, G.HF + 0.6] },
    { label: 'Open cisterns', note: 'The kerbs of the old draw-holes stand in the grass. The three cisterns below are the best preserved part of the caliphs’ mosque.', at: [12.6, 0.7, 0.6] },
    { label: 'Tomb of the Prophet Salih', note: 'A plain square room under a dome, the usual form of a saint’s tomb (maqam) in this country.', at: [TOMB.x, 5.6, TOMB.z + 1.6] },
    { label: 'Graves', note: 'Low plastered beds with a stone at each end. They lie across the direction of prayer, so that the dead, laid on their side, face Mecca.', at: [-3.4, 0.9, 13.2] },
  ],
  revisions: [
    { year: 1927, note: 'The earthquake of 11 July 1927 did great damage in Ramla. The tower stood. The fallen lantern dome and the long crack shown here stand for the kind of harm such towers took: no detailed record of this one was found.' },
    { year: 1949, note: 'Excavated by Jacob Kaplan for the State of Israel. The lines of the hall, the porticoes and the walls were traced, and the cisterns below were examined. The new masonry under the standing arches is supposed.' },
    { year: 1998, note: 'Lawns, paths and floodlights, and a repaired stair down to one of the cisterns. The year is approximate.' },
  ],
  build(b) {
    const quake = b.since(1927), dug = b.since(1949), park = b.since(1998);
    const dry = mix(P.rendzinaSoil, P.summerGrass, 0.35), turf = park ? P.winterGrass : mix(P.summerGrass, P.bathaScrub, 0.35);
    // the floor of the hall under earth and grass, or cleared
    slab(b, -G.X + G.T, G.X - G.T, G.Q + G.T, G.HF + 0.4, 0, 0.1, dug ? tint(P.mizziLimestone, 0.06) : dry, STILL);
    ruinedMosque(b, dug, park);
    // grass round the paving over the cut
    for (const [x0, x1, z0, z1] of [[-26, CIS.x0, G.HF + 0.4, 28], [CIS.x0, CIS.x1, G.HF + 0.4, CIS.z0], [CIS.x0, CIS.x1, CIS.z1, 28], [CIS.x1, 26, G.HF + 0.4, 28]] as const) slab(b, x0, x1, z0, z1, 0, 0.05, turf, STILL);
    // the basin in the middle, broken
    b.lathe([[3.82, 0], [3.82, 0.4], [3.3, 0.4], [3.3, 0.1], [0, 0.1]], P.fieldStone, { at: [0, 0.05, 6], segs: 4, rotY: Math.PI / 4 });

    // ---- the tomb in the north-west corner
    {
      const { x, z, w } = TOMB, c = tint(P.vaultPlaster, -0.02);
      slab(b, x - w / 2, x + w / 2, z - w / 2, z + w / 2, 0, 3.5, c, { solid: true });
      b.lathe([[2.6, 0], [2.5, 0.6], [2.3, 0.6]], c, { at: [x, 3.5, z], segs: 8, rotY: Math.PI / 8 });
      b.lathe([[2.3, 0], [2.2, 0.75], [1.75, 1.5], [0.95, 2.05], [0, 2.3]], P.vaultPlaster, { at: [x, 4.1, z], segs: 12 });
      flat(b, [arched(0, 0, 1.6, 2.6)], tint(c, 0.05), { at: [x - w / 2, 0, z], facing: '-x', z: 0.03 });
      flat(b, [arched(0, 0, 1.0, 2.0)], P.doorGreenLevant, { at: [x - w / 2, 0, z], facing: '-x', z: 0.06 });
      for (const f of ['+z', '-z'] as const) flat(b, [arched(x * (f === '+z' ? 1 : -1), 1.7, 0.5, 0.9)], tint(STONE, -0.45), { at: [0, 0, z + (f === '+z' ? w / 2 : -w / 2)], facing: f, glow: false });
      b.box(0.2, 0.26, 0.2, P.windowLit, { at: [x - w / 2 - 0.15, 2.7, z + 0.9], ...STILL });
      b.light([x - w / 2 - 1.2, 0.1, z], 2.6, 0xffb066);
    }
    // ---- graves, in loose rows
    for (let i = 0; i < 24; i++) {
      const r = Math.floor(i / 6), x = -5.4 + (i % 6) * 3.3 + (r % 2) * 1.1, z = 11.6 + r * 2.7 + ((i * 7) % 5) * 0.2;
      if (Math.abs(x) < 4.4 && z > 21.6) continue;
      if (x > 17.4 || (x > 8.4 && x < 13)) continue; // clear of the tomb and of the later path
      grave(b, x, z, tint(i % 3 ? P.vaultPlaster : P.fieldStone, ((i * 5) % 7) * 0.012 - 0.04), 0.85 + ((i * 3) % 4) * 0.08);
    }
    // ---- trees and scrub
    oliveTree(b, 5.2, [18.4, 0, -10.5], { ancient: true, seed: 3 });
    oliveTree(b, 4.4, [-20.5, 0, 20], { seed: 8 });
    if (!park) {
      pricklyPear(b, 1.9, [-24.5, 0, -3], { w: 3, seed: 2 });
      goat(b, [6.5, 0.05, -8], 1.2, { grazing: true });
      goat(b, [8.4, 0.05, -10.4], 2.6);
    }
    // ---- the tower, and what the years did to it
    whiteTower(b, quake);
    if (quake) {
      // a crack down the front, off to one side
      const S = new Sheet(), R = (y: number) => WHITE_TOWER.r * (1 - (0.05 * y) / H.floor), pts = [22.2, 20.6, 19.2, 17.6, 15.9, 14.3, 12.6, 11];
      pts.forEach((y, i) => {
        if (!i) return;
        const u = (k: number) => 2.62 + (k % 2 ? 0.17 : -0.1) - k * 0.035, y0 = pts[i - 1], w = 0.09;
        S.poly([u(i - 1) - w, y0, F - WHITE_TOWER.r + R(y0) + 0.03], [u(i - 1) + w, y0, F - WHITE_TOWER.r + R(y0) + 0.03], [u(i) + w, y, F - WHITE_TOWER.r + R(y) + 0.03], [u(i) - w, y, F - WHITE_TOWER.r + R(y) + 0.03]);
      });
      S.put(b, tint(STONE, -0.5), { ...STILL, glow: false });
    }
    // ---- fallen stone, until the digging; then squared stacks and bared floors
    if (!dug) {
      for (const [i, [x, z, r]] of ([[-20, -25, 2.1], [-15.5, -20.5, 1.6], [10.5, -26, 2], [16, -21.5, 2.2], [23, -25.5, 1.8], [-25, 13, 1.6], [24.6, 1.5, 1.7]] as const).entries()) heap(b, x, z, r, tint(P.fieldStone, 0.03), i + 1);
    } else {
      for (const [x, z] of [[-22, -13.5], [-18.4, -13.5], [22, -13.5]] as const) stack(b, x, z, STONE);
      b.sym((s) => slab(b, s > 0 ? G.SIDE - 0.7 : -26, s > 0 ? 26 : -G.SIDE + 0.7, G.HF + 0.4, 14, 0, 0.09, tint(P.mizziLimestone, 0.04), STILL));
      // new masonry under the standing vaults
      for (const k of [4, 8]) b.box(0.5, 3.6, 1.3, tint(P.mizziLimestone, 0.1), { at: [col(k) + (k === 4 ? -0.6 : 0.6), 0, G.HF - 0.1], ...STILL });
    }
    if (park) {
      const path = tint(P.paving, 0.06);
      slab(b, 9.9, 11.9, G.HF + 0.4, 28.6, 0.02, 0.085, path, STILL);
      slab(b, CIS.x1, 9.9, -7.8, -6, 0.02, 0.085, path, STILL);
      slab(b, -8.3, -6.7, -6, 18, 0.02, 0.08, path, STILL);
      slab(b, CIS.x0 + 2, -8.3, 16, 18, 0.02, 0.085, path, STILL);
      // a handrail at the stair, lights at the tower's foot, a bench and a blank sign
      for (const s of [-1, 1]) {
        const x = CIS.x + s * 1.12, z0 = CIS.z + CIS.d / 2, z1 = z0 + CIS.sd;
        for (const z of [z0, (z0 + z1) / 2, z1]) b.box(0.06, 1.05, 0.06, P.steel, { at: [x, 0.4, z], ...STILL });
        b.beam([x, 1.45, z0], [x, 1.45, z1], 0.07, 0.07, P.steel, { jitter: false });
        b.box(0.4, 0.3, 0.3, P.windowLit, { at: [s * 5, 0.05, F + 0.2], ...STILL });
        b.light([s * 4, 0.1, F], 5, 0xffe6bd);
      }
      b.box(2, 0.45, 0.5, P.concrete, { at: [13.4, 0.05, 2.4], ...STILL });
      b.box(0.1, 1, 0.1, P.steel, { at: [8.4, 0, 26.6], ...STILL });
      b.box(1.3, 0.8, 0.08, P.cladGrey, { at: [8.4, 0.95, 26.6], ...STILL });
    }
  },
};
