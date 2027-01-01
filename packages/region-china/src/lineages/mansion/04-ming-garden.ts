import { P, type Builder, type BuildingDef } from '@ah/kit';
import { PLAN, broadTree, dividingWall, door, gardenWalls, hall, mingGarden, paving, wallX, wallZ, well } from './shared';

/**
 * The halls of the Ming house on their axis, east of the garden: gate-room, sedan hall, main hall,
 * two-storey rear range, with the lane, its walls and the courts between.
 */
export function mingHouse(b: Builder): void {
  const { AX, DIV, LANE, X1, Z0, Z1, HOUSE_H } = PLAN;
  const bayW = [4.0, 5.2, 4.0];
  const timber = P.lacquerBrown;

  // gate-room on the street: a blank wall and a black door
  const gate = hall(b, {
    at: [AX, 21.4],
    bays: bayW,
    depth: 5.0,
    base: 0.15,
    colH: 3.6,
    roof: { rise: 2.0, overhang: 0.7, sag: 0.35, segs: 2 },
    front: 'blank',
    back: 'open',
    timber,
  });
  door(b, [AX, 0, gate.zf + 0.18], '+z', 1.7, 2.4);
  b.box(4.2, 0.24, 0.24, P.jinshanGranite, { at: [AX, 2.75, gate.zf + 0.25] });

  // sedan-chair hall
  hall(b, {
    at: [AX, 12.1],
    bays: bayW,
    depth: 6.4,
    base: 0.3,
    colH: 3.9,
    roof: { rise: 2.3, overhang: 0.75, sag: 0.38, segs: 2 },
    front: 'mixed',
    back: 'door',
    leaves: [4, 2],
    cells: [2, 4],
    timber,
  });

  // main hall, with a veranda across the front
  hall(b, {
    at: [AX, -0.6],
    bays: bayW,
    depth: 9.0,
    base: 0.6,
    colH: 4.6,
    veranda: 1.6,
    roof: { rise: 3.2, overhang: 0.9, sag: 0.42, upturn: 0.2, sweep: 0.5 },
    front: 'doors',
    back: 'door',
    leaves: [4, 3],
    cells: [2, 4],
    timber,
    backing: P.shellWindow,
  });

  // the rear range of two storeys, for the women of the family
  hall(b, {
    at: [AX, -13.9],
    bays: bayW,
    depth: 7.2,
    base: 0.3,
    colH: 6.6,
    upper: 3.5,
    skirt: true,
    roof: { rise: 2.7, overhang: 0.8, sag: 0.4, upturn: 0.15 },
    front: 'mixed',
    back: 'windows',
    fire: 'guanyin',
    leaves: [4, 2],
    cells: [2, 4],
    timber,
  });

  // ---- walls: the street front of the lane, the east wall, the back wall, the lane wall, the dividing wall
  const courts: [number, number][] = [
    [15.3, 18.9],
    [3.9, 8.9],
    [-10.3, -5.1],
    [Z0, -17.5],
  ];
  wallX(b, LANE, X1 + 0.18, Z1, HOUSE_H);
  door(b, [19.6, 0, Z1 + 0.18], '+z', 1.0, 2.1);
  wallZ(b, Z0, Z1, X1, HOUSE_H);
  wallX(b, DIV - 0.18, X1 + 0.18, Z0, HOUSE_H);
  b.collider(X1 - LANE, 0.4, { at: [(X1 + LANE) / 2, 0, Z1] });
  b.collider(0.4, Z1 - Z0, { at: [X1, 0, (Z0 + Z1) / 2] });
  b.collider(X1 - DIV, 0.4, { at: [(X1 + DIV) / 2, 0, Z0] });
  for (const [z0, z1] of courts) {
    wallZ(b, z0, z1, LANE, HOUSE_H);
    b.panel(1.0, 2.1, P.lacquerBlack, { at: [LANE - 0.18, 0, (z0 + z1) / 2], facing: '-x' });
    b.collider(0.4, z1 - z0, { at: [LANE, 0, (z0 + z1) / 2] });
  }
  dividingWall(b, courts, [4.4, 8.4]);

  // ---- the courts paved in grey brick, a well in the lane, an osmanthus in the back court
  for (const [z0, z1] of courts) paving(b, DIV + 0.18, LANE - 0.18, z0 + 0.2, z1 - 0.2);
  well(b, 19.6, -2.0);
  broadTree(b, 14.2, 0, -21.2, 5.0, P.leafDark);
}

export const mingGarden1530: BuildingDef = {
  id: 'ming-garden',
  name: 'Ming mansion and garden',
  style: 'Ming, Suzhou scholar’s garden',
  date: 'c. 1530',
  summary:
    'A retired official’s house and garden. The house is a row of halls on one axis behind blank white walls: a gate-room on the street, a hall for the sedan chairs, the main hall, and a two-storey range at the back for the women of the family. It is kept plain under the Ming rank rules: three bays, flush gables, no bracket sets, no painted colour. ' +
    'The money and the learning went into the garden beside it: a pond dug out and edged with Lake Tai rock, rock heaped into a "mountain" with a pavilion on top, a covered walk whose lattice windows frame views, a moon gate, a zigzag bridge, pine and bamboo, all laid out to be walked through like a scroll painting. ' +
    'Dozens of such gardens were made in Suzhou in the sixteenth century; the buildings now standing in them are nearly all Qing or later rebuildings.',
  materials: ['whitewashed brick', 'China fir, lacquered dark brown', 'grey clay tiles', 'Lake Tai limestone', 'granite', 'paper and oyster-shell panes'],
  modelledOn:
    'The Humble Administrator’s Garden (Zhuozheng Yuan), Suzhou, made from about 1509 for Wang Xianchen, a censor who had retired from office, on the site of a temple, and painted by Wen Zhengming in an album of 1533: a garden laid out round water, with rock hills, pavilions and covered walks. Much reduced and simplified; the house and the individual buildings are generic',
  influences: ['scholar-garden', 'sumptuary-law'],
  revisions: [
    {
      year: 1952,
      note: 'After 1949 the garden passed to the city. It was repaired and opened to the public as a park in 1952, as many of the Suzhou gardens were in the 1950s; a ticket window was cut beside the gate and a name board hung over it.',
    },
    {
      year: 1997,
      note: 'In 1997 the Humble Administrator’s Garden was inscribed on the World Heritage List with three other Suzhou gardens; five more were added in 2000.',
    },
  ],
  lookFor: [
    { label: 'Moon gate', note: 'A round opening in the white wall between the house and the garden: stepping through it is stepping out of the world of duty.', at: [4.2, 1.6, 6.4] },
    { label: 'Leak windows (louchuang)', note: 'Openings in the walls filled with lattice of tile, each of a different pattern, that let the courts and the garden glimpse one another.', at: [4.3, 1.9, 17.1] },
    { label: 'Rock mountain (jiashan)', note: 'Lake Tai limestone, pitted by the water it was dredged from, heaped into a miniature mountain with a cleft path and a pavilion on top.', at: [-12.4, 3.2, -13.0] },
    { label: 'Zigzag bridge', note: 'A low bridge of granite slabs turning back and forth over the water, so the view changes at every turn.', at: [-5.0, 0.6, 5.8] },
    { label: 'Halls on the axis', note: 'Gate-room, sedan hall, main hall and rear range one behind another, each across its own small court: plain outside, as the rank rules required.', at: [11.2, 8.4, -0.6] },
  ],
  build(b) {
    mingGarden(b);
    gardenWalls(b);
    mingHouse(b);
    // a pair of paper lanterns at the gate
    const { AX, Z1 } = PLAN;
    b.loose(() => { b.sym((s) => b.cyl(0.18, 0.42, P.windowLit, { at: [AX + s * 1.4, 2.5, Z1 + 0.45], segs: 6 })); });
    b.light([AX, 0, Z1 + 0.5], 3.2, 0xffb060);

    // ---- revisions: a public park, then a World Heritage site (built last, so nothing else moves)
    if (b.since(1952)) {
      b.panel(2.4, 0.6, P.lacquerBlack, { at: [AX, 2.95, Z1 + 0.31], facing: '+z', jitter: false });
      for (const dx of [-0.7, 0, 0.7]) b.panel(0.32, 0.36, P.gold, { at: [AX + dx, 3.07, Z1 + 0.37], facing: '+z', jitter: false });
      b.panel(1.2, 1.0, P.jinshanGranite, { at: [AX + 3.6, 0.95, Z1 + 0.18], facing: '+z', jitter: false });
      b.panel(1.0, 0.8, P.windowDark, { at: [AX + 3.6, 1.05, Z1 + 0.22], facing: '+z', jitter: false });
    }
    if (b.since(1997)) {
      b.box(0.9, 0.35, 0.5, P.jinshanGranite, { at: [AX - 4.0, 0, 16.2], jitter: false });
      b.box(0.7, 1.5, 0.22, P.qingLimestone, { at: [AX - 4.0, 0.35, 16.2], jitter: false });
      b.panel(0.5, 0.9, P.greyBrickDark, { at: [AX - 4.0, 0.6, 16.31], facing: '+z', jitter: false });
    }
  },
};
