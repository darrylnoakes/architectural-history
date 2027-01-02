import { P, spread, tint, type BuildingDef, type Builder } from '@ah/kit';
import { Flat, drum, hall, lantern, lion, plaque, wallRun } from './shared';

/*
 * The Ming yamen, front (south, +Z) to back:
 *   screen wall (zhaobi)            z 29.0
 *   forecourt, two archways          z 26..29
 *   main gate (damen), splayed walls z 23.4
 *   first court; gaol to the SW, shrine of the earth god to the SE
 *   ceremonial gate (yimen)         z 14.8, in a cross wall
 *   long court: the six offices down both sides, the admonition pavilion on the axis
 *   great hall (datang)             z -6.0
 *   second hall (ertang)            z -17.6
 *   cross wall with a small gate    z -22.8
 *   the magistrate's residence      z -26.6
 */
const WX = 21.5;
const BACK = -29.4;
const DAMEN_Z = 23.4;
const YIMEN_Z = 14.8;
const DATANG_Z = -6.0;
const ERTANG_Z = -17.6;
const INNER_Z = -22.8;
const RES_Z = -26.6;

/** Ming Jiangnan settings for the gates and halls: steep, sagging slopes and swept-up corners. */
const MING = { sag: 0.42, upturn: 1.1, sweep: 0.5, reach: 0.15, ridgeEnds: 'curl' as const, ridgeColor: P.greyTileLight };

/** A wall between two points (any direction), with a tiled coping. */
function slantWall(b: Builder, x0: number, z0: number, x1: number, z1: number, h: number, t: number, color: number): void {
  const len = Math.hypot(x1 - x0, z1 - z0);
  const ang = Math.atan2(-(z1 - z0), x1 - x0);
  b.group({ at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], rotY: ang }, () => {
    b.box(len, 0.5, t + 0.08, P.greyBrick, {});
    b.box(len, h, t, color, {});
    b.coping(len + 0.1, t, P.greyTile, { at: [0, h, 0], ridge: P.greyTileLight });
    b.panel(len - 1.2, h - 1.6, tint(P.greyBrick, 0.06), { at: [0, 0.9, t / 2], facing: '+z', depth: 0.03 });
  });
}

/**
 * One range of the six offices (liufang), three offices side by side, built facing +Z in its own
 * frame: plastered brick ends and back, a timber front of doors and barred windows, a plain flush
 * gable roof. No brackets: these were clerks' rooms.
 */
function officeRange(b: Builder, timber: number, plaster: number): void {
  const L = 12.0;
  const D = 4.6;
  const eave = 3.3;
  b.box(L + 0.8, 0.35, D + 1.6, P.jinshanGranite, { at: [0, 0, 0.4] });
  b.box(L, eave, 0.3, plaster, { at: [0, 0.35, -D / 2 + 0.15] });
  b.sym((s) => b.box(0.36, eave, D, plaster, { at: [s * (L / 2 - 0.18), 0.35, 0] }));
  // the front: posts, boards, a door and a window to each office
  b.box(L - 0.6, eave - 0.3, 0.12, tint(timber, 0.05), { at: [0, 0.35, D / 2 - 0.1] });
  b.box(L, 0.3, 0.24, timber, { at: [0, 0.35 + eave - 0.3, D / 2] });
  for (const x of spread(7, -L / 2, L / 2)) b.box(0.22, eave - 0.3, 0.22, timber, { at: [x, 0.35, D / 2 + 0.15] });
  for (let k = 0; k < 3; k++) {
    const x0 = -L / 2 + (k * L) / 3;
    b.panel(1.0, 2.1, P.lacquerBlack, { at: [x0 + L / 12, 0.35, D / 2 - 0.04], facing: '+z' });
    b.lattice(1.5, 1.1, timber, { at: [x0 + (L / 12) * 3, 1.2, D / 2 - 0.04], facing: '+z', pattern: 'bars', backing: P.paperWindow, cells: [6, 1] });
  }
  b.curvedRoof(L, D, 1.7, P.greyTile, { at: [0, 0.35 + eave, 0], form: 'yingshan', overhang: 0.7, sag: 0.35, upturn: 0, ridgeEnds: 'none', ridgeColor: P.greyTileLight, wall: plaster, segs: 2 });
}

/** A timber archway (pailou) of two posts and a little roof, standing across the line it faces. */
function archway(b: Builder, timber: number): void {
  b.sym((s) => {
    b.box(0.7, 0.5, 0.7, P.jinshanGranite, { at: [s * 1.8, 0, 0] });
    b.box(0.3, 5.2, 0.3, timber, { at: [s * 1.8, 0, 0] });
    b.box(0.18, 1.4, 0.9, P.jinshanGranite, { at: [s * 1.8, 0, 0] });
  });
  b.box(4.6, 0.36, 0.3, timber, { at: [0, 4.0, 0] });
  b.box(4.2, 0.7, 0.12, P.lacquerBlack, { at: [0, 4.36, 0] });
  b.box(4.6, 0.3, 0.3, timber, { at: [0, 5.06, 0] });
  b.curvedRoof(4.6, 0.8, 0.8, P.greyTile, { at: [0, 5.36, 0], form: 'xuanshan', overhang: 0.5, verge: 0.35, sag: 0.35, upturn: 0.25, ridgeEnds: 'curl', ridgeColor: P.greyTileLight, segs: 2, wall: timber });
}

export const mingYamen: BuildingDef = {
  id: 'ming-yamen',
  name: 'County yamen',
  style: 'Ming',
  date: 'c. 1400',
  summary:
    'The Ming built county and prefectural offices to much the same plan, from Jiangnan to the frontier: a screen wall across the street, a gate between splayed walls, a ceremonial gate, a long court with the six offices of the clerks down its sides, the great hall where the magistrate heard cases and the second hall behind it, and at the back the house where he lived with his family. ' +
    'The gaol stood in the south-west corner. The colours are sober, and the wealth of the empire is not in show but in the order of the courts. ' +
    'Little survives of the yamen of Jiangnan; this follows the standard plan and the county yamen at Neixiang in Henan, first built in 1304 and mostly rebuilt in the 1890s.',
  materials: ['China fir, lacquered dark', 'whitewashed brick', 'grey brick', 'grey tile', 'granite', 'paper panes'],
  lookFor: [
    { label: 'Screen wall (zhaobi)', note: 'A blank wall across the street in front of the gate, which kept the gaze and the bad influences of the street off the office.', at: [5, 3.6, 29.5] },
    { label: 'Main gate and splayed walls', note: 'The gate stands back between two walls that open out like the character for eight; beside it hangs the drum a petitioner could beat to demand a hearing.', at: [7.2, 2.4, 26.2] },
    { label: 'The six offices (liufang)', note: 'The clerks of personnel, revenue, rites, war, punishments and works, mirroring the six ministries of the capital, worked in the ranges down both sides of the long court.', at: [-11.0, 2.4, 6.6] },
    { label: 'Great hall (datang)', note: 'Open to the court so that justice was seen to be done: the magistrate sat at his desk on a dais, and the plaintiffs knelt on the paving in front.', at: [0, 2.8, -0.2] },
    { label: 'Gaol', note: 'Behind its own high wall in the south-west corner, where by custom the prison of every yamen stood.', at: [-17, 5.8, 21.6] },
  ],
  modelledOn:
    'The standard Ming plan of a county yamen. Little survives of the yamen of Jiangnan; the best-preserved county yamen is at Neixiang, Henan (first built 1304, the present buildings mostly of the 1890s), and the prefectural office at Huozhou, Shanxi, keeps buildings of the Yuan, Ming and Qing. The roofs and walls here are those of Jiangnan',
  build(b) {
    const timber = b.pick([P.lacquerBrown, tint(P.lacquerBrown, -0.03)]);
    const plaster = P.whitewash;
    const f = new Flat(b);

    // ------------------------------------------------ the screen wall across the street
    b.box(14.6, 0.7, 1.2, P.jinshanGranite, { at: [0, 0, 29.0] });
    b.box(14, 4.6, 0.9, P.greyBrick, { at: [0, 0.7, 29.0] });
    b.panel(10.4, 3.2, plaster, { at: [0, 1.4, 29.45], facing: '+z', depth: 0.03 });
    b.panel(10.4, 3.2, plaster, { at: [0, 1.4, 28.55], facing: '-z', depth: 0.03 });
    b.box(14.4, 0.3, 1.1, P.greyBrickDark, { at: [0, 5.3, 29.0] });
    b.coping(14.6, 1.1, P.greyTile, { at: [0, 5.6, 29.0], ridge: P.greyTileLight, overhang: 0.2, rise: 0.4 });
    b.collider(14.6, 1.2, { at: [0, 0, 29.0] });

    // ------------------------------------------------ the forecourt: two archways at its sides
    b.box(30, 0.06, 4.6, P.jinshanGranite, { at: [0, 0, 26.6], jitter: false });
    b.sym((s) => {
      b.group({ at: [s * 16.5, 0, 26.6], rotY: Math.PI / 2 }, () => archway(b, timber));
      b.collider(0.8, 4.4, { at: [s * 16.5, 0, 26.6] });
    });

    // ------------------------------------------------ the main gate (damen)
    hall(b, {
      at: [0, 0, DAMEN_Z],
      bays: [3.2, 4.0, 3.2],
      depths: [1.9, 1.9],
      base: 0.45,
      margin: 0.6,
      stairs: ['+z', '-z'],
      colH: 4.2,
      r: 0.22,
      timber,
      wall: plaster,
      front: 'open',
      back: false,
      sides: true,
      roofH: 2.5,
      roof: { form: 'xieshan', overhang: 1.2, wall: plaster, ...MING, segs: 3 },
      collide: false,
    });
    // the gate line: walled side bays, the black leaves of the middle bay standing open
    b.sym((s) => {
      b.box(3.0, 3.5, 0.32, plaster, { at: [s * 3.6, 0.45, DAMEN_Z] });
      b.box(0.1, 3.4, 1.7, P.lacquerBlack, { at: [s * 1.85, 0.45, DAMEN_Z + 0.9] });
      b.collider(3.4, 4.6, { at: [s * 3.6, 0, DAMEN_Z] });
    });
    plaque(b, f, [0, 3.85, DAMEN_Z + 1.9 + 0.14], '+z', 2.4, 0.66);
    // the splayed walls, the lions, the drum and the lanterns
    b.sym((s) => slantWall(b, s * 5.6, DAMEN_Z + 1.3, s * 10.4, DAMEN_Z + 3.9, 4.0, 0.6, plaster));
    b.sym((s) => b.collider(5.6, 0.7, { at: [s * 8.0, 0, DAMEN_Z + 2.6], rotY: s * 0.5 }));
    lion(b, [-3.4, 0, 27.4]);
    lion(b, [3.4, 0, 27.4]);
    drum(b, [7.3, 0, 26.0], -0.4);
    b.sym((s) => {
      b.loose(() => { b.box(0.04, 0.5, 0.04, P.lacquerBlack, { at: [s * 3.6, 3.65, DAMEN_Z + 2.0] }); });
      lantern(b, [s * 3.6, 3.1, DAMEN_Z + 2.0], 0.26);
    });

    // ------------------------------------------------ the compound wall
    const cw = { coping: P.greyTile, plinth: 0.5 };
    const WALL_H = 4.6;
    wallRun(b, -WX, DAMEN_Z, -5.8, DAMEN_Z, WALL_H, 0.6, plaster, cw);
    wallRun(b, 5.8, DAMEN_Z, WX, DAMEN_Z, WALL_H, 0.6, plaster, cw);
    wallRun(b, -WX, DAMEN_Z, -WX, BACK, WALL_H, 0.6, plaster, cw);
    wallRun(b, WX, DAMEN_Z, WX, BACK, WALL_H, 0.6, plaster, cw);
    wallRun(b, -WX, BACK, WX, BACK, WALL_H, 0.6, plaster, cw);
    b.sym((s) => {
      b.collider(WX - 5.8, 0.6, { at: [s * (WX + 5.8) / 2, 0, DAMEN_Z] });
      b.collider(0.6, DAMEN_Z - BACK, { at: [s * WX, 0, (DAMEN_Z + BACK) / 2] });
    });
    b.collider(WX * 2, 0.6, { at: [0, 0, BACK] });

    // ------------------------------------------------ the gaol, in the south-west corner behind its own high wall
    const gx0 = -WX;
    const gx1 = -14.6;
    const gz0 = 11.6;
    const gz1 = DAMEN_Z;
    wallRun(b, gx1, gz0, gx1, gz1, 5.4, 0.6, P.greyBrick, { coping: P.greyTile });
    wallRun(b, gx0, gz0, gx1, gz0, 5.4, 0.6, P.greyBrick, { coping: P.greyTile });
    b.collider(0.6, gz1 - gz0, { at: [gx1, 0, (gz0 + gz1) / 2] });
    b.collider(gx1 - gx0, 0.6, { at: [(gx0 + gx1) / 2, 0, gz0] });
    b.panel(1.1, 2.0, P.lacquerBlack, { at: [gx1 + 0.3, 0, 18.8], facing: '+x' });
    b.box(4.2, 2.8, 6.4, P.greyBrick, { at: [-18.4, 0, 17.4] });
    b.curvedRoof(4.2, 6.4, 1.3, P.greyTile, { at: [-18.4, 2.8, 17.4], form: 'yingshan', ridge: 'z', overhang: 0.5, sag: 0.3, upturn: 0, ridgeEnds: 'none', wall: P.greyBrick, segs: 2 });
    for (const z of [15.4, 17.4, 19.4]) b.lattice(0.6, 0.5, P.lacquerBlack, { at: [-16.3, 1.9, z], facing: '+x', pattern: 'bars', backing: P.windowDark, cells: [4, 1] });

    // the shrine of the earth god (tudi ci) in the south-east corner, facing west
    b.group({ at: [17.6, 0, 18.4], rotY: -Math.PI / 2 }, () => {
      b.box(4.6, 0.3, 4.4, P.jinshanGranite, {});
      b.box(4.0, 2.9, 3.6, plaster, { at: [0, 0.3, -0.2] });
      b.panel(1.2, 2.0, P.lacquerRed, { at: [0, 0.3, 1.6], facing: '+z' });
      b.curvedRoof(4.0, 3.6, 1.4, P.greyTile, { at: [0, 3.2, -0.2], form: 'xieshan', overhang: 0.7, ...MING, upturn: 0.6, segs: 2, wall: plaster });
    });
    b.collider(4.4, 4.6, { at: [17.6, 0, 18.4] });

    // ------------------------------------------------ the ceremonial gate (yimen) in its cross wall
    hall(b, {
      at: [0, 0, YIMEN_Z],
      bays: [3.0, 3.8, 3.0],
      depths: [1.6, 1.6],
      base: 0.4,
      margin: 0.5,
      stairs: ['+z', '-z'],
      colH: 3.9,
      r: 0.2,
      timber,
      wall: plaster,
      front: 'open',
      back: false,
      sides: false,
      roofH: 2.2,
      roof: { form: 'xieshan', overhang: 1.1, wall: plaster, ...MING, segs: 3 },
      collide: false,
    });
    b.sym((s) => {
      b.box(2.8, 3.3, 0.3, plaster, { at: [s * 3.4, 0.4, YIMEN_Z] });
      b.box(0.1, 3.0, 1.6, P.lacquerBlack, { at: [s * 1.8, 0.4, YIMEN_Z - 0.85] });
      b.collider(3.2, 3.6, { at: [s * 3.4, 0, YIMEN_Z] });
    });
    wallRun(b, gx1, YIMEN_Z, -5.0, YIMEN_Z, 3.8, 0.5, plaster, { coping: P.greyTile });
    wallRun(b, 5.0, YIMEN_Z, WX, YIMEN_Z, 3.8, 0.5, plaster, { coping: P.greyTile });
    b.collider(-5.0 - gx1, 0.5, { at: [(gx1 - 5.0) / 2, 0, YIMEN_Z] });
    b.collider(WX - 5.0, 0.5, { at: [(WX + 5.0) / 2, 0, YIMEN_Z] });

    // ------------------------------------------------ the long court: the six offices and the admonition pavilion
    b.sym((s) => {
      b.group({ at: [s * 13.4, 0, 6.6], rotY: -s * Math.PI / 2 }, () => officeRange(b, timber, plaster));
      b.collider(6.2, 12.8, { at: [s * 13.0, 0, 6.6] });
    });
    // the paved way down the axis
    b.box(3.2, 0.06, 26, P.jinshanGranite, { at: [0, 0, 8.6], jitter: false });
    // the admonition pavilion (jieshi ting): a stone tablet under a little roof on four posts
    const JZ = 7.4;
    b.box(3.2, 0.3, 3.2, P.jinshanGranite, { at: [0, 0, JZ] });
    for (const [x, z] of [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]] as [number, number][]) b.cyl(0.12, 2.8, timber, { at: [x, 0.3, JZ + z], segs: 5 });
    b.box(1.0, 0.4, 0.5, P.jinshanGranite, { at: [0, 0.3, JZ] });
    b.box(0.8, 1.6, 0.22, P.qingLimestone, { at: [0, 0.7, JZ] });
    b.curvedRoof(2.4, 2.4, 1.3, P.greyTile, { at: [0, 3.1, JZ], form: 'pyramid', overhang: 0.8, ...MING, upturn: 0.6, segs: 3, finial: 0.4 });
    b.collider(3.2, 3.2, { at: [0, 0, JZ] });

    // ------------------------------------------------ the great hall (datang), open to the court
    const T = hall(b, {
      at: [0, 0, DATANG_Z],
      bays: [3.4, 3.8, 4.4, 3.8, 3.4],
      depths: [2.0, 2.8, 2.8, 2.0],
      base: 1.0,
      margin: 1.1,
      stairs: [{ side: '+z', w: 4.4 }],
      colH: 4.6,
      r: 0.24,
      timber,
      wall: plaster,
      front: 'open',
      bracket: { size: 0.24, tiers: 2, perBay: 1, only: ['+z'] },
      roofH: 3.6,
      roof: { form: 'xieshan', overhang: 1.3, wall: plaster, ...MING, upturn: 1.3 },
      collide: false,
    });
    b.collider(T.W + 2.2, T.D + 2.2, { at: [0, 0, DATANG_Z] });
    // inside: the dais, the magistrate's desk, the screen behind it and the plaque over it
    const fl = T.floor;
    b.box(5.6, 0.35, 3.0, timber, { at: [0, fl, DATANG_Z - 2.6] });
    b.loose(() => {
      b.box(2.6, 0.95, 1.0, P.lacquerRed, { at: [0, fl + 0.35, DATANG_Z - 2.0] });
      b.box(5.0, 3.9, 0.2, P.lacquerBrown, { at: [0, fl + 0.35, DATANG_Z - 4.0] });
      b.panel(4.4, 2.4, tint(P.glazeGreen, 0.1), { at: [0, fl + 0.75, DATANG_Z - 3.9], facing: '+z', depth: 0.03 });
      b.panel(0.9, 0.9, P.sloganRed, { at: [0, fl + 2.1, DATANG_Z - 3.86], facing: '+z', shape: 'circle', depth: 0.04 });
    });
    plaque(b, f, [0, fl + 3.75, DATANG_Z - 3.92], '+z', 2.8, 0.6);
    // the kneeling stones in the court before it
    b.sym((s) => b.box(0.9, 0.12, 0.9, P.qingLimestone, { at: [s * 1.6, 0, 3.6] }));
    b.sym((s) => {
      b.loose(() => { b.box(0.04, 0.5, 0.04, P.lacquerBlack, { at: [s * 4.0, fl + 3.95, DATANG_Z + T.D / 2 + 0.2] }); });
      lantern(b, [s * 4.0, fl + 3.4, DATANG_Z + T.D / 2 + 0.2], 0.24, 0);
    });

    // ------------------------------------------------ the second hall (ertang), plainer
    hall(b, {
      at: [0, 0, ERTANG_Z],
      bays: [3.4, 4.0, 3.4],
      depths: [1.6, 2.6, 1.6],
      base: 0.6,
      margin: 0.7,
      stairs: [{ side: '+z', w: 2.6 }],
      colH: 4.0,
      r: 0.22,
      timber,
      wall: plaster,
      front: 'doors',
      pattern: 'grid',
      roofH: 2.3,
      roof: { form: 'xieshan', overhang: 1.0, wall: plaster, ...MING, upturn: 0.9, segs: 3 },
    });

    // ------------------------------------------------ the inner wall and its gate
    wallRun(b, -WX, INNER_Z, -1.5, INNER_Z, 3.6, 0.45, plaster, { coping: P.greyTile });
    wallRun(b, 1.5, INNER_Z, WX, INNER_Z, 3.6, 0.45, plaster, { coping: P.greyTile });
    b.sym((s) => b.collider(WX - 1.5, 0.45, { at: [s * (WX + 1.5) / 2, 0, INNER_Z] }));
    b.sym((s) => b.box(0.4, 3.4, 0.6, P.greyBrick, { at: [s * 1.5, 0, INNER_Z] }));
    b.box(3.4, 0.4, 0.7, P.greyBrick, { at: [0, 3.0, INNER_Z] });
    b.coping(3.8, 0.9, P.greyTile, { at: [0, 3.4, INNER_Z], ridge: P.greyTileLight, overhang: 0.3, rise: 0.35 });
    b.panel(1.4, 2.4, P.lacquerBlack, { at: [0, 0, INNER_Z - 0.05], facing: '+z' });

    // ------------------------------------------------ the magistrate's residence: two storeys, fire gables
    const RL = 11.0;
    const RD = 4.8;
    const eave = 6.0;
    const rise = 2.0;
    b.box(RL + 0.6, 0.3, RD + 1.2, P.jinshanGranite, { at: [0, 0, RES_Z + 0.3] });
    b.box(RL, eave - 0.3, RD, plaster, { at: [0, 0.3, RES_Z] });
    b.curvedRoof(RL, RD, rise, P.greyTile, { at: [0, eave, RES_Z], form: 'yingshan', overhang: 0.6, sag: 0.35, upturn: 0, ridgeEnds: 'none', ridgeColor: P.greyTileLight, wall: plaster, segs: 3 });
    b.sym((s) => b.stepGable(RD, eave, eave + rise, plaster, { at: [s * (RL / 2 + 0.03), 0, RES_Z], facing: s > 0 ? '+x' : '-x', steps: 3, sag: 0.35 }));
    // its timber front: posts, lattice doors below, a row of windows above under a pent eave
    const fz = RES_Z + RD / 2;
    b.box(RL, 0.25, 0.3, timber, { at: [0, 3.1, fz + 0.05] });
    b.eaveSkirt(RL, RD, 0.8, 0.45, P.greyTile, { at: [0, 3.15, RES_Z], only: ['+z'], sag: 0.3, segs: 2 });
    for (const x of [-3.4, 3.4]) f.window([x, 0.3, fz], '+z', 0, 0.9, 2.4, 1.7, { frame: timber, glass: P.paperWindow, bars: [4, 3] });
    for (const x of [-1.1, 1.1]) f.window([x, 0.3, fz], '+z', 0, 0, 1.0, 2.5, { frame: timber, glass: P.paperWindow, bars: [2, 4] });
    for (const x of [-4, -1.35, 1.35, 4]) f.window([x, 3.6, fz], '+z', 0, 0.3, 1.9, 1.3, { frame: timber, glass: P.paperWindow, bars: [4, 2] });
    // back and side windows, small and high
    for (const x of [-3, 3]) f.window([x, 3.6, RES_Z - RD / 2], '-z', 0, 0.5, 1.2, 1.0, { frame: timber, glass: P.paperWindow, bars: [3, 2] });
    b.collider(RL + 0.6, RD + 1.2, { at: [0, 0, RES_Z] });

    // ------------------------------------------------ trees: in the long court, behind the halls, by the house
    b.tree(7.5, { at: [-7.6, 0, -15.6] });
    b.tree(7, { at: [7.8, 0, -15.2] });
    b.tree(5.5, { at: [-16.5, 0, -26.4], kind: 'pine' });

    f.flush();
  },
};
