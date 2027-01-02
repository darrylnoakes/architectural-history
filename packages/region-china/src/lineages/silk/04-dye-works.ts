import { P, bays, linspace, tint, type Builder, type BuildingDef } from '@ah/kit';
import { SILK, plaque, strokes } from './shared';

/*
 * A Qing dye works on a canal, about 1720: a two-storey range on the street with the shop and the
 * owner's rooms, behind it a yard with an open shed over vats sunk in its floor, and tall bamboo
 * frames hung with lengths of dyed cloth; at the back a granite embankment with steps down to the
 * water, where cloth is rinsed and boats load. The canal strip is dug out of the ground.
 */

const CANAL = { back: -13, face: -8.6, edge: -6.6, depth: 2.4, water: -1.2 };
const INDIGO = 0x2b3f63;
const SKY = 0x6f8fb4;
const MADDER = 0x9c3a2e;
const SAFFLOWER = 0xc2563c;
const GARDENIA = 0xd6a536;

function boat(b: Builder, at: [number, number, number], L: number, w: number, rotY: number, cargo?: number): void {
  return b.loose(() => {
    b.group({ at: [at[0], CANAL.water - 0.3, at[2]], rotY }, () => {
      b.extrude([[-L / 2, 0.75], [-L / 2 + 1.0, 0], [L / 2 - 0.8, 0], [L / 2, 0.85], [L / 2 - 0.2, 0.9], [-L / 2 + 0.2, 0.82]], w, tint(P.tungOilWood, -0.1));
      b.box(L - 2.2, 0.05, w - 0.25, P.oakDark, { at: [0, 0.5, 0] });
      // a curved mat awning over the middle
      b.vault(w - 0.2, 2.2, P.reed, { at: [-0.6, 0.75, 0], axis: 'x', squash: 0.75, segs: 6 });
      if (cargo !== undefined) b.box(1.6, 0.45, w - 0.5, cargo, { at: [1.9, 0.5, 0] });
    });
  });
}

export const dyeWorks: BuildingDef = {
  id: 'dye-works',
  name: 'Dye works',
  style: 'Qing, Jiangnan workshop',
  date: 'c. 1720',
  summary:
    'Under the Qing the silk and cotton cloth of Jiangnan was dyed by specialist workshops (ranfang) that needed plenty of water, so they stood on the canals: the cloth was dyed in vats sunk in the floor, rinsed in the canal from stone steps, and hung to dry on bamboo frames tall enough to take whole lengths. ' +
    'Indigo blue was the common colour; red from madder and safflower and yellow from gardenia and pagoda-tree buds cost more. ' +
    'On the street the works shows only a white two-storey range with the shop and a gate, its gables rising above the roof as fire walls; behind it the frames of coloured cloth stand higher than any house round about.',
  materials: ['grey brick and whitewash', 'grey clay tiles', 'China fir', 'bamboo', 'granite', 'glazed earthenware vats'],
  modelledOn:
    'Generic. Suzhou’s dyers clustered along the canals of the city and its suburbs; the calendering shops beside them, where men rocked great stones to press cloth glossy, worked mostly cotton and are not shown',
  lookFor: [
    { label: 'Drying frames', note: 'Scaffolds of bamboo some ten metres high, from whose top rails the dyed lengths hang full length to dry in the wind.', at: [9, 10.2, 3.5] },
    { label: 'Sunk dye vats', note: 'Big earthenware vats let into the floor of an open shed, so the dyers can work the cloth in them from above.', at: [-10.5, 0.6, -1.5] },
    { label: 'Steps down to the canal (hebu)', note: 'A flight of granite steps down the embankment to the water, for rinsing cloth and loading boats.', at: [-4.4, -0.6, -9.4] },
    { label: 'Fire gables', note: 'The end walls of the street range rise in steps above the roof, to stop a fire passing along the street.', at: [8.55, 8.2, 9.0] },
    { label: 'Shop front', note: 'Removable boards across the ground floor; taken down by day, they open the shop where the finished cloth is sold.', at: [-4.2, 1.6, 11.9] },
  ],
  build(b) {
    const timber = b.pick([P.lacquerBrown, tint(P.lacquerBrown, 0.04), P.lacquerBlack]);
    const plaster = b.pick([P.whitewash, P.whitewashAged]);
    const tile = P.greyTile;
    const stone = P.jinshanGranite;
    const { back, face, edge, depth, water } = CANAL;

    // ---- the canal strip along the back: dug, with water, a granite embankment and a paved top
    b.dig([[-18, back], [18, back], [18, edge], [-18, edge]], depth, { color: P.mud, open: [0, 1, 3] });
    b.box(36, 0.04, face - back, P.water, { at: [0, water - 0.04, (face + back) / 2], mat: 'glass', jitter: false });
    b.box(36, depth + 0.04, edge - face, stone, { at: [0, -depth, (face + edge) / 2], jitter: false });
    b.box(36, 0.1, 0.5, tint(stone, 0.06), { at: [0, 0, face + 0.25], jitter: false });
    // the steps down to the water, and a rinsing platform at the foot
    b.stairs(1.2, 1.15, 3.0, 7, tint(stone, 0.03), { at: [-4.4, water + 0.05, face - 0.6], rotY: -Math.PI / 2 });
    b.box(4.4, water + 0.05 + depth, 1.4, stone, { at: [-1.4, -depth, face - 0.7], jitter: false });
    b.box(2.0, 0.06, 1.0, INDIGO, { at: [-1.0, water + 0.06, face - 0.9], jitter: false });
    boat(b, [8, 0, -11.0], 8.5, 2.2, 0, INDIGO);
    for (const x of [6.5, 10.5]) b.cyl(0.08, 3.4, P.oakDark, { at: [x, -depth, face - 0.3], segs: 5 });

    // ---- the yard: brick paving and beaten earth
    b.box(35.4, 0.04, 15.6, tint(P.greyBrick, 0.12), { at: [0, 0, 1.2], jitter: false });

    // ---- side walls of the works
    b.sym((s) => {
      b.box(0.35, 3.2, 15.6, plaster, { at: [s * 17.6, 0, 1.2] });
      b.coping(15.6, 0.35, tile, { at: [s * 17.6, 3.2, 1.2], rotY: Math.PI / 2, ridge: P.greyTileLight });
      b.box(9.0, 3.2, 0.35, plaster, { at: [s * 13.1, 0, 9.0] });
      b.coping(9.0, 0.35, tile, { at: [s * 13.1, 3.2, 9.0], ridge: P.greyTileLight });
    });

    // ---- the street range: two storeys, five bays, the gate in the middle, fire gables at the ends
    const fx = bays([3.4, 3.4, 3.2, 3.4, 3.4]);
    const fz = 9.0;
    const FD = 5.6;
    const FH = 6.2;
    const FW = fx[5] - fx[0];
    b.box(FW, FH, FD, plaster, { at: [0, 0, fz] });
    b.box(FW + 0.04, 0.6, FD + 0.04, P.greyBrick, { at: [0, 0, fz] });
    const front = fz + FD / 2;
    // the shop: a recessed timber front of boards in the two west bays
    b.box(6.6, 3.0, 0.12, timber, { at: [(fx[0] + fx[2]) / 2, 0.2, front + 0.02] });
    for (const x of linspace(11, fx[0] + 0.3, fx[2] - 0.3)) b.box(0.04, 2.8, 0.05, tint(timber, -0.1), { at: [x, 0.3, front + 0.1], jitter: false });
    b.box(1.4, 2.2, 0.06, P.windowDark, { at: [fx[1] - 0.9, 0.3, front + 0.1] }); // two boards taken down
    b.box(6.6, 0.3, 0.6, timber, { at: [(fx[0] + fx[2]) / 2, 3.0, front + 0.3] });
    plaque(b, 2.6, 0.5, P.lacquerBlack, P.gold, { at: [(fx[0] + fx[2]) / 2, 3.35, front + 0.02], facing: '+z', n: 3 });
    // the gate in the middle bay
    b.box(2.0, 2.8, 0.1, P.lacquerBlack, { at: [0, 0, front + 0.02] });
    b.box(2.8, 0.24, 0.3, stone, { at: [0, 2.8, front + 0.12] });
    b.sym((s) => b.box(0.3, 2.8, 0.2, stone, { at: [s * 1.15, 0, front + 0.1] }));
    // windows: lattice upstairs, small barred ones to the east below
    for (let i = 0; i < 5; i++) {
      const cx = (fx[i] + fx[i + 1]) / 2;
      b.lattice(2.2, 1.3, timber, { at: [cx, 4.0, front + 0.02], facing: '+z', pattern: 'grid', cells: [8, 4], backing: P.shellWindow });
      b.panel(1.0, 0.8, P.windowDark, { at: [cx, 4.3, fz - FD / 2], facing: '-z' });
      if (i >= 3) b.lattice(1.4, 1.0, timber, { at: [cx, 1.5, front + 0.02], facing: '+z', pattern: 'bars', cells: [6, 1], backing: P.windowDark });
    }
    b.box(FW, 0.12, 0.5, tile, { at: [0, 3.55, front + 0.25] }); // the waist eave
    b.panel(1.3, 2.2, timber, { at: [0, 0, fz - FD / 2], facing: '-z' });
    b.curvedRoof(FW, FD, 2.2, tile, { at: [0, FH, fz], form: 'yingshan', sag: 0.38, overhang: 0.6, ridgeEnds: 'none', ridgeColor: P.greyTileLight, wall: plaster, segs: 3 });
    b.sym((s) => b.stepGable(FD, FH, FH + 2.2, plaster, { at: [s * (FW / 2 - 0.15), 0, fz], facing: s > 0 ? '+x' : '-x', steps: 3, sag: 0.38, extend: 0.3 }));
    // a hanging sign of dyed cloth by the gate
    b.loose(() => {
      b.box(0.06, 0.06, 1.0, timber, { at: [2.0, 2.9, front + 0.5] });
      b.box(0.03, 1.8, 0.6, INDIGO, { at: [2.0, 1.05, front + 0.75] });
      b.group({ at: [2.03, 1.15, front + 0.75], rotY: Math.PI / 2 }, () => strokes(b, 0.4, 1.4, P.white, { at: [0, 0, 0], n: 3, vertical: true }));
    });

    // ---- the dye shed: open on all sides, over vats let into its floor
    const sx = -10.2, sz = -1.0, SW = 12.4, SD = 7.6, SH = 3.6;
    const sxs = bays([3.1, 3.1, 3.1, 3.1]).map((x) => x + sx);
    b.box(SW + 0.6, 0.12, SD + 0.6, P.greyBrick, { at: [sx, 0, sz], jitter: false });
    b.pillars(sxs, [sz - SD / 2, sz + SD / 2], 0.14, SH, timber, { at: [0, 0.12, 0], baseH: 0.12 });
    for (const z of [sz - SD / 2, sz + SD / 2]) b.box(SW + 0.3, 0.28, 0.22, timber, { at: [sx, 0.12 + SH - 0.28, z] });
    b.curvedRoof(SW, SD, 2.2, tile, { at: [sx, 0.12 + SH, sz], form: 'xuanshan', sag: 0.35, upturn: 0.2, overhang: 0.9, verge: 0.5, ridgeEnds: 'none', ridgeColor: P.greyTileLight, wall: P.tungOilWood, segs: 3 });
    const dyes = [INDIGO, INDIGO, SKY, INDIGO, MADDER, INDIGO, GARDENIA, INDIGO];
    for (let i = 0; i < 8; i++) {
      const x = sx - 4.8 + (i % 4) * 3.2;
      const z = sz + (i < 4 ? -1.6 : 1.6);
      b.cyl(0.72, 0.3, tint(P.mud, -0.12), { at: [x, 0.1, z], segs: 10 });
      b.cyl(0.6, 0.03, dyes[i], { at: [x, 0.36, z], segs: 10 });
    }
    // the poles laid across the vats for wringing, and a stove for the hot dyes
    b.loose(() => { for (const x of [-15, -11.8, -8.6, -5.4]) b.box(0.06, 0.06, 4.4, P.bamboo, { at: [x, 1.1, sz] }); });
    b.box(1.6, 0.9, 1.3, P.greyBrickDark, { at: [-2.8, 0, -4.2] });
    b.loose(() => { b.cyl(0.5, 0.2, P.castIron, { at: [-2.8, 0.9, -4.2], segs: 8, rTop: 0.6 }); });
    b.box(0.4, 2.6, 0.4, P.greyBrickDark, { at: [-2.4, 0.9, -4.7] });

    // ---- the drying frames: tall scaffolds of bamboo, hung with lengths of cloth
    const frame = (fz0: number, x0: number, x1: number, top: number, colours: number[]) => {
      const posts = linspace(6, x0, x1);
      for (const x of posts) {
        b.cyl(0.07, top + 0.3, P.bamboo, { at: [x, 0, fz0], segs: 5 });
        b.beam([x, 0, fz0 - 1.4], [x, top * 0.55, fz0], 0.07, 0.07, P.bamboo); // the raking stay
      }
      for (const y of [top, top - 3.0, 2.4]) b.box(x1 - x0 + 0.4, 0.08, 0.08, tint(P.bamboo, -0.04), { at: [(x0 + x1) / 2, y, fz0] });
      for (let i = 0; i < posts.length - 1; i++) b.beam([posts[i], 2.4, fz0], [posts[i + 1], top - 3.0, fz0], 0.05, 0.05, P.bamboo);
      // the cloth: narrow bolts, about forty centimetres wide, hung doubled from the top rail
      const n = colours.length;
      b.loose(() => {
        colours.forEach((c, i) => {
          const x = x0 + 0.6 + ((x1 - x0 - 1.2) * i) / (n - 1);
          const len = top - b.range(1.4, 2.4);
          b.box(0.45, len, 0.03, c, { at: [x, top - len, fz0 + 0.07] });
        });
      });
    };
    frame(3.4, 1.4, 16.2, 10.0, [INDIGO, SKY, INDIGO, INDIGO, MADDER, SAFFLOWER, INDIGO, SKY, INDIGO, GARDENIA, INDIGO, INDIGO, SKY, INDIGO]);
    frame(-2.6, 1.4, 16.2, 8.6, [SKY, INDIGO, INDIGO, SILK, INDIGO, SKY, MADDER, INDIGO, INDIGO, SKY, INDIGO, INDIGO]);
    // a low rack of skeins, and stacks of finished bolts by the landing
    b.loose(() => {
      b.box(1.8, 0.6, 0.9, INDIGO, { at: [3.0, 0, -5.4] });
      b.box(1.4, 0.45, 0.9, SKY, { at: [3.1, 0.6, -5.4] });
    });

    b.collider(FW, FD, { at: [0, 0, fz] });
    b.sym((s) => b.collider(0.35, 15.6, { at: [s * 17.6, 0, 1.2] }));
    b.sym((s) => b.collider(9.0, 0.35, { at: [s * 13.1, 0, 9.0] }));
  },
};
