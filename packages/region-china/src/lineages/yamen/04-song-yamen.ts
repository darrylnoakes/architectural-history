import { P, bays, tint, type BuildingDef, type Builder } from '@ah/kit';
import { Flat, hall, plaque, wallRun } from './shared';

/** The wall of the inner city across the front, at z = WZ, and the gate hall in it. */
const WZ = 21;
const WALL_H = 5.0;
/** The front hall, the covered passage and the rear hall: the I-shaped plan (gongzi). */
const FZ = -4.5;
const RZ = -22;
/** The pond and its pavilion, east of the rear hall. */
const POND = { x0: 8.5, x1: 20, z0: -28, z1: -15 };

/** Southern Song roof settings: steeper, sagging, with the corners swept up. */
const SONG = { sag: 0.3, upturn: 0.9, sweep: 0.6, reach: 0.15, ridgeEnds: 'owl' as const, ridgeColor: P.greyTileLight };

/** A covered corridor (langwu) of two rows of posts under a gable roof, running along Z from z0 to z1. */
function corridor(b: Builder, x: number, z0: number, z1: number, timber: number, wallSide: 1 | -1): void {
  const len = z1 - z0;
  const n = Math.max(2, Math.round(len / 3.6));
  const zs = bays(new Array(n).fill(len / n)).map((z) => z + (z0 + z1) / 2);
  // posts on the open side only: on the walled side they stand in the wall
  b.pillars([x - wallSide * 1.4], zs, 0.14, 3.0, timber, { at: [0, 0.35, 0], segs: 5, baseH: 0.15 });
  b.box(3.6, 0.35, len + 0.8, P.jinshanGranite, { at: [x, 0, (z0 + z1) / 2] });
  for (const dx of [-1.4, 1.4]) b.box(0.18, 0.26, len, timber, { at: [x + dx, 3.2, (z0 + z1) / 2] });
  // the outer side is walled, the court side open with a low rail
  b.box(0.24, 2.9, len, P.whitewash, { at: [x + wallSide * 1.4, 0.35, (z0 + z1) / 2] });
  b.box(0.1, 0.5, len, timber, { at: [x - wallSide * 1.4, 0.35, (z0 + z1) / 2] });
  b.curvedRoof(2.8, len, 1.2, P.greyTile, { at: [x, 3.45, (z0 + z1) / 2], form: 'xuanshan', ridge: 'z', overhang: 0.7, verge: 0.3, sag: 0.3, upturn: 0, ridgeEnds: 'none', ridgeColor: P.greyTileLight, segs: 2, wall: P.whitewash });
  b.collider(3.6, len, { at: [x + wallSide * 1.4, 0, (z0 + z1) / 2] });
}

export const songYamen: BuildingDef = {
  id: 'song-yamen',
  name: 'Pingjiang prefecture',
  style: 'Southern Song',
  date: 'c. 1229',
  summary:
    'Burnt by the Jin army in 1130, the prefecture was rebuilt in the inner city in the middle of the town, and in 1229 it was engraved on the Pingjiang map: a gate in the inner-city wall, halls one behind another on the axis, corridors round the courts and a garden with a pond behind. ' +
    'The main halls are joined front to back by a covered passage into an I-shaped plan (gongzi), a favourite of Song official buildings. Roofs are steeper than the Tang, their corners swept up in the southern manner; bracket sets are slenderer, and lattice doors fill the fronts. ' +
    'From 1356 the rebel Zhang Shicheng made it his palace; it burnt when Zhu Yuanzhang took the city in 1367.',
  materials: ['timber painted red', 'lime plaster', 'grey brick', 'grey tile', 'granite', 'paper panes'],
  lookFor: [
    { label: 'Gate in the inner-city wall', note: 'A gate hall of three bays in the wall that closed the prefecture off from the town, as the Pingjiang map shows it.', at: [4.8, 4.0, WZ + 3.2] },
    { label: 'I-shaped hall (gongzi)', note: 'Front and rear halls joined by a covered passage down the axis, so the prefect could pass between them under cover.', at: [2.4, 4.2, -14.2] },
    { label: 'Covered corridors (langwu)', note: 'Galleries along both sides of the front court, open to it, walled outside.', at: [-14.6, 3.0, 9] },
    { label: 'Upswept corners', note: 'The southern Song carpenter lifted the eave corners sharply; the Yingzao Fashi of 1103 gives rules for the curve.', at: [11.8, 7.0, FZ + 7.5] },
    { label: 'Pond and pavilion', note: 'A garden of water and rock behind the halls, as on the map; a hexagonal pavilion stands at its edge.', at: [14.3, 4.2, -21.5] },
  ],
  modelledOn:
    'The prefecture in the inner city of Pingjiang (Suzhou) as engraved on the Pingjiang map (1229); the halls and brackets follow the Yingzao Fashi (1103) and surviving Song buildings such as the Sanqing Hall of the Xuanmiao Temple, Suzhou (rebuilt 1179). The plan is simplified',
  influences: ['pingjiang-map', 'yingzao-fashi'],
  build(b) {
    const timber = tint(P.lacquerRed, -0.04);
    const plaster = P.whitewash;
    const brick = P.greyBrick;
    const f = new Flat(b);

    // ---- the inner-city wall across the front, grey brick with a tiled coping
    const iw = { coping: P.greyTile, plinth: 0.6, plinthColor: P.jinshanGranite };
    wallRun(b, -21.6, WZ, -5.6, WZ, WALL_H, 1.3, brick, iw);
    wallRun(b, 5.6, WZ, 21.6, WZ, WALL_H, 1.3, brick, iw);
    b.sym((s) => b.collider(16, 1.4, { at: [s * 13.6, 0, WZ] }));
    // the compound walls behind it
    const cw = { coping: P.greyTile, plinth: 0.4 };
    wallRun(b, -21.4, WZ - 0.7, -21.4, -29.2, 3.8, 0.5, plaster, cw);
    wallRun(b, 21.4, WZ - 0.7, 21.4, -29.2, 3.8, 0.5, plaster, cw);
    wallRun(b, -21.4, -29.2, 21.4, -29.2, 3.8, 0.5, plaster, cw);
    b.collider(0.5, 50, { at: [-21.4, 0, -4] });
    b.collider(0.5, 50, { at: [21.4, 0, -4] });
    b.collider(42.8, 0.5, { at: [0, 0, -29.2] });

    // ---- the gate hall: three bays, open through the middle, brackets front and back
    hall(b, {
      at: [0, 0, WZ],
      bays: [3.4, 4.2, 3.4],
      depths: [2.3, 2.3],
      base: 0.5,
      margin: 0.7,
      stairs: ['+z', '-z'],
      colH: 4.2,
      r: 0.22,
      timber,
      wall: plaster,
      front: 'open',
      back: false,
      bracket: { size: 0.36, tiers: 2, perBay: 1, only: ['+z'] },
      roofH: 2.3,
      roof: { form: 'xieshan', overhang: 1.4, wall: plaster, ...SONG },
      collide: false,
    });
    // the side bays are walled; the middle bay has a pair of red leaves, open
    b.sym((s) => {
      b.box(3.4, 3.86, 0.3, plaster, { at: [s * 3.8, 0.5, WZ] });
      b.panel(1.0, 3.2, P.lacquerRed, { at: [s * 1.55, 0.5, WZ + 0.16], facing: '+z' });
      b.collider(3.6, 5.4, { at: [s * 3.8, 0, WZ] });
    });
    plaque(b, f, [0, 3.7, WZ + 2.36], '+z', 1.8, 0.6);

    // ---- corridors down both sides of the front court
    b.sym((s) => corridor(b, s * 16.6, 1.5, WZ - 1.2, timber, s));

    // ---- the front hall, five bays on a granite platform, lattice doors across the front
    const F = hall(b, {
      at: [0, 0, FZ],
      bays: [3.4, 4.0, 4.6, 4.0, 3.4],
      depths: [2.5, 3.2, 3.2, 2.5],
      base: 0.9,
      margin: 1.1,
      stairs: [{ side: '+z', w: 3.6 }],
      colH: 4.4,
      r: 0.24,
      timber,
      wall: plaster,
      front: 'lattice',
      pattern: 'grid',
      doorBays: 1,
      windowCells: [3, 4],
      veranda: true,
      bracket: { size: 0.4, tiers: 2, perBay: 1, only: ['+z', '+x', '-x'] },
      roofH: 3.4,
      roof: { form: 'xieshan', overhang: 1.5, wall: plaster, ...SONG },
    });
    plaque(b, f, [0, F.beamTop - 0.3, FZ + F.D / 2 + 0.16], '+z', 2.2, 0.7);

    // ---- the covered passage to the rear hall, down the axis
    const pz0 = FZ - F.D / 2;
    const rD = 7.6;
    const pz1 = RZ + rD / 2;
    const plen = pz0 - pz1;
    b.box(4.8, 0.9, plen + 0.4, P.jinshanGranite, { at: [0, 0, (pz0 + pz1) / 2] });
    b.pillars([-1.9, 1.9], bays([plen / 2, plen / 2]).map((z) => z + (pz0 + pz1) / 2), 0.2, 3.6, timber, { at: [0, 0.9, 0], segs: 6 });
    b.sym((s) => b.box(0.22, 3.3, plen, plaster, { at: [s * 1.9, 0.9, (pz0 + pz1) / 2] }));
    b.sym((s) => b.lattice(2.4, 1.3, timber, { at: [s * 2.02, 2.0, (pz0 + pz1) / 2], facing: s > 0 ? '+x' : '-x', pattern: 'grid', cells: [6, 3], backing: P.paperWindow }));
    b.curvedRoof(3.8, plen + 0.8, 1.8, P.greyTile, { at: [0, 4.5, (pz0 + pz1) / 2], form: 'xuanshan', ridge: 'z', overhang: 0.9, verge: 0.1, sag: 0.3, upturn: 0, ridgeEnds: 'none', ridgeColor: P.greyTileLight, wall: plaster, segs: 3 });
    b.collider(4.8, plen, { at: [0, 0, (pz0 + pz1) / 2] });

    // ---- the rear hall, three bays, plainer
    hall(b, {
      at: [0, 0, RZ],
      bays: [3.4, 4.2, 3.4],
      depths: [2.2, 3.2, 2.2],
      base: 0.9,
      margin: 0.8,
      stairs: [],
      colH: 4.0,
      r: 0.22,
      timber,
      wall: plaster,
      front: 'doors',
      pattern: 'grid',
      bracket: null,
      roofH: 2.7,
      roof: { form: 'xieshan', overhang: 1.2, wall: plaster, ...SONG, upturn: 0.8, segs: 3 },
    });

    // ---- the garden: a pond dug into the ground, rocks, a hexagonal pavilion at its edge
    const { x0, x1, z0, z1 } = POND;
    b.dig([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], 1.0, { slope: 1.4, color: P.water });
    for (const [x, z, r] of [[x0 + 0.6, z1 - 0.6, 0.9], [x1 - 1.2, z0 + 1.6, 1.2], [x0 + 3.5, z0 + 0.8, 0.8]] as [number, number, number][]) {
      b.solid(() => { b.blob(r, P.taihuStone, { at: [x, r * 0.5, z], stretch: [1, 1.4, 0.9], detail: 0 }); });
    }
    const px = 14.3;
    const pzc = -15.2;
    const pr = 1.8;
    b.cyl(2.4 / Math.cos(Math.PI / 6), 0.5, P.jinshanGranite, { at: [px, 0, pzc], segs: 6, rotY: Math.PI / 6 });
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
      b.cyl(0.12, 2.8, timber, { at: [px + Math.sin(a) * pr, 0.5, pzc + Math.cos(a) * pr], segs: 5 });
    }
    b.curvedRoof(pr * 2 * Math.cos(Math.PI / 6), pr * 2 * Math.cos(Math.PI / 6), 1.9, P.greyTile, { at: [px, 3.3, pzc], form: 'pyramid', sides: 6, overhang: 0.9, sag: 0.35, upturn: 0.6, ridgeColor: P.greyTileLight, segs: 3 });
    b.collider(4.4, 4.4, { at: [px, 0, pzc] });

    // ---- trees and the paved way
    b.box(3.4, 0.06, 13, P.jinshanGranite, { at: [0, 0, 11.5], jitter: false });
    b.tree(7, { at: [-12, 0, -16] });
    b.tree(5.5, { at: [18.5, 0, -12], kind: 'pine' });
    f.flush();
  },
};
