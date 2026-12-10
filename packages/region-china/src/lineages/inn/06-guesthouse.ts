import { P, car, spread, tint, type Builder, type BuildingDef } from '@ah/kit';
import { CANAL, canalStrip, pine, plaque, strips, strokes } from './shared';

/*
 * A state guesthouse of the 1950s in a walled garden: a gate with a gatehouse and a vertical
 * name-board, a straight drive between lawns and pines to the porch of the main block, which is two
 * storeys of grey brick with a two-storey veranda and a plain hipped roof of grey tiles; a second
 * block down the west side faces the lawn with a veranda of its own.
 */

const BASE = 0.45;
const ST = 3.4; // storey height
const H2 = BASE + 2 * ST; // eaves
// the main block, across the back
const AX0 = -3.6;
const AX1 = 10.6;
const AZB = -5.6;
const AZF = 0.4;
const VZ = 2.6; // veranda front
// the west block, down the side
const BX0 = -11.2;
const BX1 = -6.4;
const BZB = -3.2;
const BZF = 8.4;
const BVX = -4.4; // its veranda line
const WALLZ = 10.6;
const GATE = [1.8, 5.6]; // gate opening in the front wall

/** A two-storey veranda of square piers on line z, from x0 to x1, with a solid parapet-and-bar rail upstairs. */
function veranda(b: Builder, x0: number, x1: number, zWall: number, zFront: number, n: number, pier: number, floor: number): void {
  const len = x1 - x0;
  const c = (x0 + x1) / 2;
  const d = zFront - zWall;
  b.box(len, BASE, d, P.concrete, { at: [c, 0, zWall + d / 2] });
  b.box(len, 0.22, d, floor, { at: [c, BASE + ST - 0.22, zWall + d / 2] });
  b.box(len + 0.1, 0.32, 0.3, P.cementRender, { at: [c, BASE + ST - 0.3, zFront - 0.15] });
  b.box(len + 0.1, 0.3, 0.3, P.cementRender, { at: [c, H2 - 0.3, zFront - 0.15] });
  for (const x of spread(n, x0 + 0.2, x1 - 0.2)) b.box(0.4, H2 - BASE, 0.4, pier, { at: [x, BASE, zFront - 0.2] });
  // upstairs rail: a low brick parapet with bars above it
  b.box(len - 0.2, 0.5, 0.18, pier, { at: [c, BASE + ST, zFront - 0.2] });
  strips(b, x0 + 0.2, x1 - 0.2, BASE + ST + 0.5, BASE + ST + 1.0, zFront - 0.2, Math.round(len / 0.24), 0.05, P.cementRender);
  b.box(len - 0.2, 0.08, 0.2, P.cementRender, { at: [c, BASE + ST + 1.0, zFront - 0.2] });
}

/** Windows and doors along a wall face: casements with painted frames on both floors, doors to the veranda below. */
function fenestrate(b: Builder, x0: number, x1: number, z: number, n: number, frame: number, doors: boolean): void {
  for (const x of spread(n, x0 + 1.0, x1 - 1.0)) {
    if (doors) b.window(1.2, 2.5, { at: [x, BASE, z], facing: '+z', frame, bars: [2, 2] });
    else b.window(1.3, 1.6, { at: [x, BASE + 0.95, z], facing: '+z', frame, bars: [2, 2] });
    b.window(1.3, 1.75, { at: [x, BASE + ST + 0.8, z], facing: '+z', frame, bars: [2, 2] });
  }
}

export const guesthouse: BuildingDef = {
  id: 'guesthouse',
  name: 'State guesthouse',
  style: 'Early People’s Republic',
  date: 'c. 1956',
  summary:
    'After 1949 the old hotels were taken over, and every city of any standing set up a guesthouse for officials on business and for foreign delegations, usually in a walled garden away from the street; in Suzhou, by the hotel’s own account, the Nanyuan guesthouse opened in 1952 in the gardens of three former private villas. ' +
    'This one is a pair of two-storey blocks of grey brick with two-storey verandas, plain hipped roofs of grey tile and painted casement windows, set round a lawn with pines and a straight drive to the porch, where a black car waits. ' +
    'Grand roofs with upturned eaves had been built in the early 1950s and condemned as waste in 1955; a guesthouse built after that kept to a plain roof. Admission was by introduction letter, and the gatekeeper kept the register. Generic.',
  materials: ['grey brick', 'grey tiles', 'reinforced concrete floors and verandas', 'cement render', 'painted timber windows'],
  lookFor: [
    { label: 'Gate and name-board', note: 'A plain gateway with a gatekeeper’s lodge, and the name of the guesthouse in black on a white board hung down the gate pier.', at: [GATE[0] - 0.4, 2.0, WALLZ + 0.3] },
    { label: 'Two-storey veranda', note: 'Verandas on square brick piers run the length of both blocks: shade in summer and a place to walk in the rain.', at: [5.0, 4.8, VZ] },
    { label: 'Plain tile roofs', note: 'Hipped roofs of grey tiles with no upturned eaves, after the campaign of 1955 against costly “big roofs”.', at: [3.5, H2 + 1.4, -1.6] },
    { label: 'Lawn and pines', note: 'A lawn, a novelty in a Chinese garden, with pines and a round flower bed, kept by the guesthouse’s own gardeners.', at: [-1.0, 0.6, 6.2] },
  ],
  influences: ['soviet-model'],
  build(b) {
    canalStrip(b, P.jinshanGranite);

    const brick = b.pick([P.greyBrick, tint(P.greyBrick, 0.03), tint(P.greyBrick, -0.02)]);
    const pier = tint(brick, -0.04);
    const frame = b.pick([P.lacquerBrown, P.doorGreen, tint(P.lacquerRed, -0.1)]);
    const floor = P.concrete;

    // ---- the garden: lawn over the plot, a gravel drive, a round bed, pines
    b.box(22.8, 0.06, WALLZ - CANAL.edge - 0.3, P.grass, { at: [0, 0, (WALLZ + CANAL.edge) / 2], jitter: false });
    const gx = (GATE[0] + GATE[1]) / 2;
    b.box(GATE[1] - GATE[0], 0.08, WALLZ - VZ, P.gravel, { at: [gx, 0, (WALLZ + VZ) / 2], jitter: false });
    b.box(AX1 - BVX + 0.4, 0.08, 1.4, P.paving, { at: [(AX1 + BVX) / 2, 0, VZ + 0.7], jitter: false });
    b.cyl(1.5, 0.2, P.soil, { at: [-0.6, 0, 6.4], segs: 10 });
    b.blob(0.9, P.leaf, { at: [-0.6, 0.35, 6.4], stretch: [1.3, 0.35, 1.3] });
    for (const [x, z, h] of [[-2.6, 9.0, 7.5], [0.4, 9.3, 6.8], [8.6, 6.2, 7.2], [10.6, 3.6, 8.0], [-9.6, 9.6, 6.4]] as const) pine(b, [x, 0, z], h);
    b.tree(6.5, { at: [9.8, 0, -6.0 + 0.2], kind: 'round' });

    // ---- the walls: grey brick with a tile coping, a gateway with square piers
    const wall = (w: number, d: number, x: number, z: number) => {
      b.box(w, 2.4, d, brick, { at: [x, 0, z] });
      b.box(w + (d > w ? 0.12 : 0), 0.14, d + (w > d ? 0.12 : 0), P.greyTile, { at: [x, 2.4, z] });
    };
    wall(GATE[0] + 11.8 - 0.6, 0.3, (GATE[0] - 0.6 - 11.8) / 2, WALLZ);
    wall(11.8 - GATE[1] - 0.6, 0.3, (GATE[1] + 0.6 + 11.8) / 2, WALLZ);
    wall(0.3, WALLZ - CANAL.edge, -11.85, (WALLZ + CANAL.edge) / 2);
    wall(0.3, WALLZ - CANAL.edge, 11.85, (WALLZ + CANAL.edge) / 2);
    wall(23.4, 0.3, 0, CANAL.edge + 0.15);
    for (const x of [GATE[0] - 0.3, GATE[1] + 0.3]) {
      b.box(0.8, 3.0, 0.8, pier, { at: [x, 0, WALLZ] });
      b.box(0.95, 0.18, 0.95, P.cementRender, { at: [x, 3.0, WALLZ] });
    }
    // iron gates folded back, and the vertical name-board on the west pier
    for (const s of [-1, 1]) {
      const hx = s < 0 ? GATE[0] : GATE[1];
      b.group({ at: [hx, 0, WALLZ], rotY: s * -1.35 }, () => {
        b.box(0.06, 1.9, 0.06, P.castIron, { at: [-s * 0.95, 0.1, 0] });
        b.box(1.9, 0.06, 0.06, P.castIron, { at: [-s * 0.95, 1.95, 0] });
        b.box(1.9, 0.06, 0.06, P.castIron, { at: [-s * 0.95, 0.15, 0] });
        strips(b, -s * 0.05, -s * 1.85, 0.15, 1.95, 0, 12, 0.04, P.castIron);
      });
    }
    b.group({ at: [GATE[0] - 0.3, 0.4, WALLZ + 0.42] }, () => {
      b.box(0.5, 2.4, 0.06, P.white, { jitter: false });
      strokes(b, 0.36, 2.1, P.lacquerBlack, { at: [0, 0.15, 0.04], n: 5, vertical: true });
    });
    // the gatekeeper's lodge
    b.box(3.0, 3.0, 2.6, brick, { at: [8.2, 0, 8.9] });
    b.hip(3.4, 3.0, 1.1, P.greyTile, { at: [8.2, 3.0, 8.9], overhang: 0.2 });
    b.window(1.2, 1.0, { at: [8.2 - 1.5, 1.1, 8.9], facing: '-x', frame, bars: [2, 1] });
    b.panel(0.9, 2.1, frame, { at: [7.0, 0, 7.6], facing: '-z' });

    // ---- the main block across the back
    const AW = AX1 - AX0;
    const ac = (AX0 + AX1) / 2;
    const AD = AZF - AZB;
    b.box(AW + 0.2, BASE, AD + 0.2, P.concrete, { at: [ac, 0, (AZF + AZB) / 2] });
    b.box(AW, 2 * ST, AD, brick, { at: [ac, BASE, (AZF + AZB) / 2] });
    b.box(AW + 0.08, 0.2, AD + 0.08, P.cementRender, { at: [ac, BASE + ST - 0.1, (AZF + AZB) / 2] });
    veranda(b, AX0, AX1, AZF, VZ, 8, pier, floor);
    fenestrate(b, AX0, AX1, AZF, 7, frame, true);
    for (const x of spread(7, AX0 + 1.0, AX1 - 1.0)) for (const k of [0, 1]) b.window(1.2, 1.6, { at: [x, BASE + 0.9 + k * ST, AZB], facing: '-z', frame, bars: [2, 2] });
    for (const s of [-1, 1]) for (const k of [0, 1]) b.window(1.2, 1.6, { at: [s < 0 ? AX0 : AX1, BASE + 0.9 + k * ST, (AZF + AZB) / 2], facing: s < 0 ? '-x' : '+x', frame, bars: [2, 2] });
    b.hip(AW + 0.4, VZ - AZB + 0.2, 2.5, P.greyTile, { at: [ac, H2, (VZ + AZB) / 2], overhang: 0.6 });
    b.chimney(0.6, 1.8, 0.6, brick, { at: [AX0 + 2.6, H2 + 0.6, AZB + 1.4] });
    b.chimney(0.6, 1.8, 0.6, brick, { at: [AX1 - 2.6, H2 + 0.6, AZB + 1.4] });
    // the porch over the drive, with a flat roof and the board over the door
    b.box(GATE[1] - GATE[0] + 0.8, 0.3, 2.6, P.cementRender, { at: [gx, BASE + ST - 0.5, VZ + 1.3] });
    for (const s of [-1, 1]) b.box(0.45, ST - 0.5 - BASE + 0.45, 0.45, pier, { at: [gx + s * 2.1, 0, VZ + 2.3] });
    plaque(b, 2.4, 0.55, P.lacquerRed, P.gold, { at: [gx, BASE + ST - 0.42, VZ + 2.62], facing: '+z', n: 4 });

    // ---- the west block, facing the lawn
    const BW = BX1 - BX0;
    const BD = BZF - BZB;
    const bc = (BZF + BZB) / 2;
    b.box(BW + 0.2, BASE, BD + 0.2, P.concrete, { at: [(BX0 + BX1) / 2, 0, bc] });
    b.box(BW, 2 * ST, BD, brick, { at: [(BX0 + BX1) / 2, BASE, bc] });
    b.group({ at: [(BX1 + BVX) / 2, 0, bc], rotY: Math.PI / 2 }, () => {
      veranda(b, -BD / 2, BD / 2, -(BVX - BX1) / 2, (BVX - BX1) / 2, 6, pier, floor);
      fenestrate(b, -BD / 2, BD / 2, -(BVX - BX1) / 2, 5, frame, true);
    });
    for (const z of spread(5, BZB + 1.0, BZF - 1.0)) for (const k of [0, 1]) b.window(1.2, 1.6, { at: [BX0, BASE + 0.9 + k * ST, z], facing: '-x', frame, bars: [2, 2] });
    for (const k of [0, 1]) b.window(1.2, 1.6, { at: [(BX0 + BX1) / 2, BASE + 0.9 + k * ST, BZF], facing: '+z', frame, bars: [2, 2] });
    b.hip(BVX - BX0 + 0.2, BD + 0.4, 2.3, P.greyTile, { at: [(BX0 + BVX) / 2, H2, bc], overhang: 0.6 });

    // ---- a black saloon at the porch, a bench under the pines
    car(b, 'thirties', P.black, [gx, 0, VZ + 4.6], Math.PI);
    b.box(1.8, 0.45, 0.45, P.cementRender, { at: [-2.0, 0, 9.6] });

    // electric lamps on the veranda and the gate piers
    for (const x of [AX0 + 3.0, gx, AX1 - 3.0]) {
      b.sphere(0.16, P.windowLit, { at: [x, BASE + ST - 0.65, VZ - 0.6], segs: 6 });
    }
    for (const x of [GATE[0] - 0.3, GATE[1] + 0.3]) b.sphere(0.2, P.windowLit, { at: [x, 3.4, WALLZ], segs: 6 });
    b.light([gx, 0, VZ + 1.5], 6, 0xffe6b0);
    b.light([gx, 0, WALLZ], 5, 0xffe6b0);

    b.collider(AW, AD, { at: [ac, 0, (AZF + AZB) / 2] });
    b.collider(BW, BD, { at: [(BX0 + BX1) / 2, 0, bc] });
    b.collider(3.0, 2.6, { at: [8.2, 0, 8.9] });
  },
};
