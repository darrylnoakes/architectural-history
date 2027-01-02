import { P, bays, tint, type BuildingDef, type Builder, type Facing } from '@ah/kit';
import { Flat, hall, lantern, plaque, wallRun, type V3 } from './shared';

/*
 * The Taiping palace stands alone (44 × 60) on garden ground inside the walls. The palace axis is
 * on the east (x = AX), the garden it was built over on the west.
 *   gate               z 24
 *   front court        z 22..6, painted walls
 *   main hall          z -1
 *   rear court, a range left half-built
 *   rear hall, two storeys   z -21
 *   garden: pond, rock, pavilion, zigzag bridge, garden hall
 */
const AX = 9.5;
const WX = 21.5;
const FRONT = 24;
const BACK = -29.4;
const DIV = -1.0; // the wall between the palace and the garden runs along x = DIV
const MAIN_Z = -1;
const REAR_Z = -21;

/** Late Qing Jiangnan roof settings. */
const QING = { sag: 0.45, upturn: 1.2, sweep: 0.5, reach: 0.15, ridgeEnds: 'curl' as const, ridgeColor: P.greyTileLight };

/** The bright paint of a Taiping beam: a blue cartouche in the middle, green and yellow bands to the ends. */
function paintBeam(f: Flat, at: V3, facing: Facing, len: number, h: number): void {
  const blue = tint(P.doorBlue, 0.12);
  const green = P.glazeGreen;
  const yellow = P.templeYellow;
  f.rect(green, at, facing, 0, 0.02, len, h - 0.04, 0.02);
  f.rect(yellow, at, facing, -len / 2 + len * 0.12, 0.04, len * 0.06, h - 0.08, 0.03);
  f.rect(yellow, at, facing, len / 2 - len * 0.12, 0.04, len * 0.06, h - 0.08, 0.03);
  f.poly(blue, at, facing, [[0, 0.03], [len * 0.2, 0.03], [len * 0.26, h - 0.04], [-len * 0.26, h - 0.04], [-len * 0.2, 0.03]], 0.035);
  f.rect(P.lacquerRed, at, facing, 0, h * 0.35, len * 0.08, h * 0.3, 0.04);
}

/** A wall painting of a landscape with birds and no people, `w` × `h`, bottom centre at `at`. */
function mural(b: Builder, f: Flat, at: V3, facing: Facing, w: number, h: number): void {
  const k = b.range(0.2, 0.8);
  f.rect(P.lacquerBrown, at, facing, 0, -0.08, w + 0.16, h + 0.16, 0.02);
  f.rect(P.cream, at, facing, 0, 0, w, h, 0.03);
  // far hills, near hills, water
  f.poly(tint(P.qingLimestone, 0.08), at, facing, [[-w / 2, h * 0.35], [-w / 2 + w * k * 0.6, h * 0.85], [-w / 2 + w * (k * 0.6 + 0.25), h * 0.5], [w * 0.2, h * 0.72], [w / 2, h * 0.4], [w / 2, h * 0.3], [-w / 2, h * 0.3]], 0.04);
  f.poly(P.glazeGreen, at, facing, [[-w / 2, h * 0.22], [-w / 2 + w * 0.25, h * 0.6], [-w / 2 + w * 0.45, h * 0.3], [w / 2 - w * k * 0.4, h * 0.52], [w / 2, h * 0.24], [w / 2, h * 0.2], [-w / 2, h * 0.2]], 0.05);
  f.rect(tint(P.water, 0.05), at, facing, 0, 0.02, w - 0.02, h * 0.2, 0.05);
  // a tree on the bank, two birds in the sky, a sun
  f.rect(P.lacquerBrown, at, facing, w * 0.32, h * 0.2, 0.06, h * 0.35, 0.06);
  f.disc(P.leafDark, at, facing, w * 0.32, h * 0.6, h * 0.12, 7, 0.065);
  for (const [u, v] of [[-w * 0.15, h * 0.85], [w * 0.05, h * 0.9]]) {
    f.stroke(P.lacquerBlack, at, facing, u - 0.15, v + 0.05, u, v, 0.03, 0.06);
    f.stroke(P.lacquerBlack, at, facing, u, v, u + 0.15, v + 0.05, 0.03, 0.06);
  }
  f.disc(P.sloganRed, at, facing, -w * 0.35, h * 0.82, h * 0.06, 8, 0.06);
}

export const taipingPalace: BuildingDef = {
  id: 'taiping-palace',
  name: 'Palace of a Taiping prince',
  style: 'Taiping Heavenly Kingdom',
  date: '1860',
  summary:
    'In June 1860 the Taiping army took the city, and its commander, Li Xiucheng, the Loyal King (Zhong Wang), made it the capital of a new province of the Heavenly Kingdom. He had a palace built in haste on the garden and houses of rich families: a gate and halls in a row on an axis, the old garden kept beside them. ' +
    'The plan is the ordinary one of a great Jiangnan house; what is Taiping is the paint: beams in bright blue, green and yellow, and walls painted with landscapes, birds and flowers, which, it is usually said, avoided human figures in keeping with the movement’s ban on images. ' +
    'Qing forces retook the city in December 1863. The palace was spared: Li Hongzhang, governor of Jiangsu, took it over, and from 1872 it was a guild hall. It is the most complete Taiping building to survive.',
  materials: ['timber, lacquered red and painted', 'whitewashed brick', 'grey tile', 'granite', 'Lake Tai rock'],
  lookFor: [
    { label: 'Painted beams (caihua)', note: 'The beams over the gate are painted in bright blue, green and yellow, far brighter than anything the sumptuary rules had allowed a private house.', at: [AX, 4.4, FRONT + 2.3] },
    { label: 'Wall paintings', note: 'Panels of landscape with water, hills, trees and birds on the walls of the court.', at: [DIV + 0.6, 2.4, 14] },
    { label: 'Main hall', note: 'Five bays with red columns and painted beams, where the prince held court and gave audiences.', at: [AX + 5, 3.4, MAIN_Z + 5.6] },
    { label: 'Half-built range', note: 'Built in haste: a side range still a bare frame with its scaffolding when the war turned.', at: [17.8, 4.2, -10] },
    { label: 'The garden', note: 'The older garden of pond, rock and pavilions that the palace was built beside.', at: [-12, 1.2, 2] },
  ],
  modelledOn:
    'The palace of the Loyal King, Li Xiucheng (Zhong Wang Fu), Suzhou, built from 1860 beside the Humble Administrator’s Garden, whose halls, painted beams and wall paintings survive; the layout here is much reduced and simplified',
  build(b) {
    const timber = P.lacquerRed;
    const plaster = P.whitewash;
    const f = new Flat(b);

    // ------------------------------------------------ the outer wall, and the wall between palace and garden
    const cw = { coping: P.greyTile, plinth: 0.5 };
    const WH = 4.8;
    wallRun(b, -WX, FRONT, AX - 5.6, FRONT, WH, 0.6, plaster, cw);
    wallRun(b, AX + 5.6, FRONT, WX, FRONT, WH, 0.6, plaster, cw);
    wallRun(b, -WX, FRONT, -WX, BACK, WH, 0.6, plaster, cw);
    wallRun(b, WX, FRONT, WX, BACK, WH, 0.6, plaster, cw);
    wallRun(b, -WX, BACK, WX, BACK, WH, 0.6, plaster, cw);
    wallRun(b, DIV, FRONT, DIV, 6.5, 4.2, 0.5, plaster, cw);
    wallRun(b, DIV, 2.5, DIV, BACK, 4.2, 0.5, plaster, cw);
    b.collider(AX - 5.6 + WX, 0.6, { at: [(AX - 5.6 - WX) / 2, 0, FRONT] });
    b.collider(WX - AX - 5.6, 0.6, { at: [(AX + 5.6 + WX) / 2, 0, FRONT] });
    b.sym((s) => b.collider(0.6, FRONT - BACK, { at: [s * WX, 0, (FRONT + BACK) / 2] }));
    b.collider(WX * 2, 0.6, { at: [0, 0, BACK] });
    b.collider(0.5, FRONT - 6.5, { at: [DIV, 0, (FRONT + 6.5) / 2] });
    b.collider(0.5, 2.5 - BACK, { at: [DIV, 0, (2.5 + BACK) / 2] });
    // a moon gate from the court into the garden
    b.moonGate(4.0, 4.2, 0.5, plaster, { at: [DIV, 0, 4.5], facing: '+x', open: 2.4, surround: P.greyBrick, coping: P.greyTile });

    // ------------------------------------------------ the gate: three bays, red columns, painted beams
    const G = hall(b, {
      at: [AX, 0, FRONT],
      bays: [3.0, 3.8, 3.0],
      depths: [2.0, 2.0],
      base: 0.5,
      margin: 0.6,
      stairs: ['+z', '-z'],
      colH: 4.4,
      r: 0.22,
      timber,
      wall: plaster,
      front: 'open',
      back: false,
      roofH: 2.5,
      roof: { form: 'xieshan', overhang: 1.2, wall: plaster, ...QING, segs: 3 },
      collide: false,
    });
    b.sym((s) => {
      b.box(2.8, 3.7, 0.3, plaster, { at: [AX + s * 3.4, 0.5, FRONT] });
      b.box(0.1, 3.4, 1.7, P.lacquerRed, { at: [AX + s * 1.85, 0.5, FRONT + 0.9] });
      b.collider(3.2, 4.8, { at: [AX + s * 3.4, 0, FRONT] });
      lantern(b, [AX + s * 3.4, 3.4, FRONT + 2.1], 0.26);
    });
    const beamY = G.beamTop - 0.34;
    paintBeam(f, [AX, beamY, FRONT + 2.0 + 0.13], '+z', G.W, 0.34);
    paintBeam(f, [AX, beamY, FRONT - 2.0 - 0.13], '-z', G.W, 0.34);
    plaque(b, f, [AX, 3.75, FRONT + 0.16], '+z', 2.2, 0.7, P.templeYellow, P.lacquerRed);

    // ------------------------------------------------ the front court and its painted walls
    b.box(3.4, 0.06, 15, P.jinshanGranite, { at: [AX, 0, 13.8], jitter: false });
    for (const z of [9, 14, 19]) {
      mural(b, f, [DIV + 0.25, 0.9, z], '+x', 3.6, 2.2);
      mural(b, f, [WX - 0.3, 0.9, z], '-x', 3.6, 2.2);
    }

    // ------------------------------------------------ the main hall: five bays, painted beams, lattice doors
    const M = hall(b, {
      at: [AX, 0, MAIN_Z],
      bays: [3.0, 3.4, 4.0, 3.4, 3.0],
      depths: [2.0, 3.0, 3.0, 2.0],
      base: 0.9,
      margin: 1.0,
      stairs: [{ side: '+z', w: 3.6 }],
      colH: 4.6,
      r: 0.24,
      timber,
      wall: plaster,
      front: 'lattice',
      pattern: 'grid',
      doorBays: 1,
      veranda: true,
      bracket: { size: 0.24, tiers: 2, perBay: 1, only: ['+z'] },
      roofH: 3.5,
      roof: { form: 'xieshan', overhang: 1.2, wall: plaster, ...QING },
    });
    paintBeam(f, [AX, M.beamTop - 0.34, MAIN_Z + M.D / 2 + 0.13], '+z', M.W, 0.34);
    // the veranda beam, painted too
    paintBeam(f, [AX, M.beamTop - 0.34, MAIN_Z + M.D / 2 - 2.0 + 0.12], '+z', M.W, 0.34);
    plaque(b, f, [AX, M.beamTop - 0.34 + 0.02, MAIN_Z + M.D / 2 + 0.2], '+z', 2.4, 0.32, P.templeYellow, P.lacquerRed);
    b.sym((s) => lantern(b, [AX + s * 3.8, M.floor + 3.4, MAIN_Z + M.D / 2 + 0.1], 0.24, 0));

    // ------------------------------------------------ the rear court: a side range left half-built
    const hx = 17.8;
    const hzs = bays([3, 3, 3, 3]).map((z) => z - 10);
    b.box(4.6, 0.4, 13.0, P.jinshanGranite, { at: [hx, 0, -10] });
    b.pillars([hx - 1.6, hx + 1.6], hzs, 0.16, 3.6, P.tungOilWood, { at: [0, 0.4, 0], segs: 5 });
    for (const x of [hx - 1.6, hx + 1.6]) b.box(0.2, 0.28, 12.2, P.tungOilWood, { at: [x, 3.72, -10] });
    for (const z of hzs) {
      b.box(3.6, 0.26, 0.2, P.tungOilWood, { at: [hx, 3.72, z] });
      b.beam([hx - 1.8, 4.0, z], [hx, 5.3, z], 0.14, 0.16, P.tungOilWood);
      b.beam([hx + 1.8, 4.0, z], [hx, 5.3, z], 0.14, 0.16, P.tungOilWood);
    }
    b.box(0.18, 0.2, 12.2, P.tungOilWood, { at: [hx, 5.2, -10] });
    // bamboo scaffolding and a stack of timber
    b.loose(() => {
      for (const z of [-16.4, -12, -7.6, -3.6]) b.cyl(0.05, 6.0, P.bamboo, { at: [hx - 2.4, 0, z], segs: 4 });
      for (const y of [2.0, 4.0]) b.box(0.08, 0.08, 13.0, P.bamboo, { at: [hx - 2.4, y, -10] });
    });
    b.loose(() => { for (let i = 0; i < 4; i++) b.log(0.14, 5.0, P.tungOilWood, { at: [11.0, i < 3 ? 0 : 0.26, -12.6 + (i < 3 ? i * 0.3 : 0.15)], axis: 'z', segs: 6 }); });
    b.collider(4.6, 13, { at: [hx, 0, -10] });

    // ------------------------------------------------ the rear hall: two storeys, a gallery under a pent eave
    const RW = 14.4;
    const RD = 6.4;
    b.box(RW + 1.2, 0.6, RD + 1.6, P.jinshanGranite, { at: [AX, 0, REAR_Z + 0.2] });
    b.box(RW, 3.6, RD, plaster, { at: [AX, 0.6, REAR_Z] });
    b.box(RW + 0.2, 0.3, RD + 0.2, timber, { at: [AX, 4.2, REAR_Z] });
    b.eaveSkirt(RW, RD, 1.0, 0.55, P.greyTile, { at: [AX, 4.0, REAR_Z], sag: 0.35, upturn: 0.5, segs: 2, ridgeColor: P.greyTileLight });
    b.box(RW, 3.0, RD, plaster, { at: [AX, 4.5, REAR_Z] });
    b.curvedRoof(RW, RD, 2.4, P.greyTile, { at: [AX, 7.5, REAR_Z], form: 'xieshan', overhang: 1.0, wall: plaster, ...QING, upturn: 1.0, segs: 3 });
    const rf = REAR_Z + RD / 2;
    for (const x of [-5.4, -1.8, 1.8, 5.4]) {
      f.window([AX + x, 0.6, rf], '+z', 0, 0.2, 2.6, 2.7, { frame: timber, glass: P.paperWindow, bars: [3, 4] });
      f.window([AX + x, 4.5, rf], '+z', 0, 0.6, 2.6, 1.7, { frame: timber, glass: P.paperWindow, bars: [4, 2] });
    }
    for (const x of [-4.2, 4.2]) f.window([AX + x, 4.5, REAR_Z - RD / 2], '-z', 0, 0.8, 1.4, 1.2, { frame: timber, glass: P.paperWindow, bars: [3, 2] });
    paintBeam(f, [AX, 4.2, rf + 0.11], '+z', RW, 0.3);
    b.collider(RW + 1.2, RD + 1.6, { at: [AX, 0, REAR_Z] });

    // ------------------------------------------------ the garden: pond, rocks, pavilion, bridge, garden hall
    const pond: [number, number][] = [[-19.6, 12], [-6, 13], [-3.4, 4], [-6.6, -6], [-12, -9], [-19.6, -7]];
    b.dig(pond, 1.1, { slope: 1.3, color: P.water });
    for (const [x, z, r] of [[-19.2, 14.5, 1.3], [-17.6, 15.8, 0.9], [-4.4, -8.4, 1.0], [-20, -9.4, 1.1], [-15.6, 15.4, 0.7]] as [number, number, number][]) {
      b.solid(() => { b.blob(r, P.taihuStone, { at: [x, r * 0.6, z], stretch: [1, 1.6, 0.9], detail: 0 }); });
    }
    // a square pavilion on the bank, half over the water
    const px = -13;
    const pz = -8.6;
    b.box(4.0, 0.5, 4.0, P.jinshanGranite, { at: [px, 0, pz] });
    for (const [x, z] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]] as [number, number][]) b.cyl(0.12, 2.9, timber, { at: [px + x, 0.5, pz + z], segs: 5 });
    b.curvedRoof(3.0, 3.0, 1.8, P.greyTile, { at: [px, 3.4, pz], form: 'xieshan', overhang: 0.8, ...QING, upturn: 0.8, segs: 2, wall: plaster });
    b.collider(4, 4, { at: [px, 0, pz] });
    // a zigzag stone bridge across the pond
    const zig: [number, number][] = [[-19.6, 3], [-15, 3], [-13, 0.4], [-8.4, 0.4], [-6.6, 2.4], [-3.2, 2.4]];
    for (let i = 0; i < zig.length - 1; i++) {
      const [x0, z0] = zig[i];
      const [x1, z1] = zig[i + 1];
      b.beam([x0, 0.25, z0], [x1, 0.25, z1], 1.4, 0.2, P.jinshanGranite);
      b.deck(Math.hypot(x1 - x0, z1 - z0), 1.4, 0.35, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], rotY: Math.atan2(-(z1 - z0), x1 - x0) });
    }
    for (const [x, z] of zig.slice(1, -1)) b.box(0.5, 1.4, 0.5, P.jinshanGranite, { at: [x, -1.1, z] });
    // the garden hall at the north of the pond, facing south over the water
    hall(b, {
      at: [-11.6, 0, -19.6],
      bays: [3.0, 3.6, 3.0],
      depths: [1.6, 3.0, 1.6],
      base: 0.5,
      margin: 0.7,
      stairs: [{ side: '+z', w: 2.4 }],
      colH: 3.8,
      r: 0.18,
      timber: P.lacquerBrown,
      wall: plaster,
      front: 'lattice',
      pattern: 'grid',
      doorBays: 1,
      doorCells: [2, 5],
      windowCells: [3, 3],
      roofH: 2.3,
      roof: { form: 'xieshan', overhang: 1.0, wall: plaster, ...QING, segs: 3 },
    });
    // trees: willows by the water, a pine on the rock
    b.tree(6.5, { at: [-5, 0, 15], kind: 'round' });
    b.tree(6, { at: [-20, 0, 9.5], kind: 'round', color: P.bamboo });
    b.tree(5.5, { at: [-17.8, 1.0, 15.6], kind: 'pine' });
    b.tree(5.5, { at: [5, 0, -26] });
    f.flush();
  },
};
