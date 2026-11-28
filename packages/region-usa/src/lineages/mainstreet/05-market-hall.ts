import { P, tint, type BuildingDef, type Builder } from '@ah/kit';
import { horse, letters, slab, wagon } from './shared';

const HX = 10.5; // half width of the hall
const Z0 = -10.0; // back wall
const Z1 = 8.0; // front wall
const HW = 7.2; // eaves
const RISE = 7.0;
const ZR = -4.4; // where the ridge ends over the hipped back
const TW = 4.2; // tower width
const TH = 15.0; // tower walls

/** Height of the top of the roof at distance |x| from the ridge. */
const roofY = (x: number) => HW + 0.2 + RISE * (1 - Math.abs(x) / (HX + 0.3));

/** A round-arched window with a brownstone arch and sill. Faces `facing` on a wall at `at`. */
function archWindow(b: Builder, w: number, h: number, at: [number, number, number], facing: '+z' | '-z' | '+x' | '-x', stone: number): void {
  b.panel(w + 0.5, h + 0.25, stone, { at, facing, shape: 'round', depth: 0.04 });
  b.window(w, h, { at, facing, shape: 'round', frame: P.cream, glass: P.windowDark, bars: [2, 2] });
  b.panel(w + 0.4, 0.16, stone, { at: [at[0], at[1] - 0.12, at[2]], facing, depth: 0.12 });
}

export const marketHall: BuildingDef = {
  id: 'market-hall',
  name: 'Farmers’ market house',
  style: 'Romanesque Revival',
  date: '1889',
  summary:
    'By the 1880s the open sheds in the middle of the street are in the way of wagons and streetcars, and the meat sold in them worries the new health boards. Towns move their markets indoors, onto lots of their own. ' +
    'The new market house is one great brick hall, its farmers’ stands laid out in rows under a single steep roof, with dormers to let out the heat and the smells. ' +
    'Two corner towers and deep round arches, in the Romanesque manner that H. H. Richardson had made the fashion, give a building for selling butter and sausages the dignity of a town hall. ' +
    'It is modelled on Central Market in Lancaster, which still opens on market days.',
  materials: ['red brick', 'brownstone', 'terracotta', 'slate', 'clay tile', 'iron and timber roof trusses'],
  lookFor: [
    { label: 'Corner towers', note: 'Two square brick towers with steep tiled pyramid roofs mark the front and can be seen from far down the street.', at: [10.5, 18.0, 9.4] },
    { label: 'Round-arched entrance', note: 'Deep round arches of brick and brownstone are the mark of the Romanesque Revival.', at: [0, 4.6, 8.3] },
    { label: 'Great roof with dormers', note: 'One steep slate roof spans the whole hall; the dormers are vents for the air inside. The east slope is left off here.', at: [-8.6, 9.4, -2.0] },
    { label: 'Market stands', note: 'Farmers rent stands in long rows and come in from the country on market days, as they had to the open sheds.', at: [1.5, 1.9, 0.8] },
    { label: 'Name and date', note: 'The market’s name and the year 1889 in the gable over the door.', at: [0, 12.0, 8.4] },
  ],
  modelledOn: 'Central Market, Lancaster, Pennsylvania (James H. Warner, 1889): the two towers flanking a gabled front and the round-arched brickwork are taken from it; the hall here is smaller and plainer',
  build(b) {
    const open = b.cutaway;
    const brick = b.variant === 0 ? P.brickRed : b.pick([P.brickRed, tint(P.brickRed, -0.05), P.brickDark]);
    const stone = P.brownstone;
    const terra = P.terracotta;
    const slate = P.slate;
    const tile = P.tileRed;
    const D = Z1 - Z0;
    const zc = (Z0 + Z1) / 2;

    // ---- paving round the hall, granite kerbs
    b.box(29.6, 0.12, 23.6, P.paving, { at: [0, 0, 0], jitter: false });
    b.box(29.6, 0.14, 0.22, P.granite, { at: [0, 0, 11.7], jitter: false });

    // ---- the hall walls on a brownstone base
    b.box(2 * HX + 0.2, 0.6, D + 0.2, stone, { at: [0, 0.12, zc] });
    for (const s of [-1, 1]) b.box(0.5, HW - 0.6, D - 0.5, brick, { at: [s * (HX - 0.25), 0.72, zc - 0.25] });
    b.box(2 * HX, HW - 0.6, 0.5, brick, { at: [0, 0.72, Z0 + 0.25] });
    // the front gable wall, coped with stone, standing a little above the roof
    b.extrude([[-HX, 0], [HX, 0], [HX, HW - 0.72], [0, HW - 0.72 + RISE + 0.5], [-HX, HW - 0.72]], 0.5, brick, { at: [0, 0.72, Z1 - 0.25] });
    for (const s of [-1, 1]) b.beam([s * (HX - 1.8), HW + 0.2 + RISE * (1.8 / (HX + 0.3)) + 0.25, Z1 - 0.2], [0, HW + RISE + 0.75, Z1 - 0.2], 0.62, 0.3, stone);
    b.box(0.9, 1.2, 0.7, stone, { at: [0, HW + RISE + 0.6, Z1 - 0.2] });
    b.cone(0.3, 1.0, terra, { at: [0, HW + RISE + 1.8, Z1 - 0.2], segs: 6 });
    b.collider(2 * HX, D, { at: [0, 0, zc] });
    // corbelled brick cornice along the eaves and a terracotta band at the window heads
    for (const s of [-1, 1]) {
      b.box(0.8, 0.4, D, tint(brick, -0.05), { at: [s * (HX - 0.15), HW - 0.4, zc] });
      b.box(0.62, 0.22, D, terra, { at: [s * (HX - 0.2), 4.95, zc] });
    }
    b.box(2 * HX, 0.4, 0.8, tint(brick, -0.05), { at: [0, HW - 0.4, Z0 + 0.15] });
    b.box(2 * HX, 0.22, 0.62, terra, { at: [0, 4.95, Z0 + 0.2] });

    // ---- the roof: two long slate planes, a hip at the back, dormers; the east plane is left off to show the hall
    const ye = HW + 0.2 - (0.3 * RISE) / (HX + 0.3);
    const yr = HW + 0.2 + RISE;
    const zb = Z0 - 0.3;
    const zf = Z1 - 0.3;
    for (const s of [-1, 1]) {
      if (open && s > 0) continue;
      const xe = s * (HX + 0.3);
      slab(b, [[xe, ye, zf], [xe, ye, zb], [0, yr, ZR], [0, yr, zf]], 0.2, slate);
      for (const t of [0.22, 0.44, 0.66]) b.beam([xe * (1 - t), ye + (yr - ye) * t + 0.02, zf], [xe * (1 - t), ye + (yr - ye) * t + 0.02, zb + (ZR - zb) * t], 0.06, 0.04, tint(slate, -0.08));
      // three dormers on each slope
      for (const z of [4.4, 0.0, -4.4]) {
        const xf = s * 8.4;
        b.box(2.3, 1.9, 1.7, brick, { at: [s * 7.3, HW + 0.35, z] });
        b.panel(1.1, 1.3, P.windowDark, { at: [xf, HW + 0.6, z], facing: s > 0 ? '+x' : '-x', shape: 'round', depth: 0.05 });
        for (let k = 0; k < 3; k++) b.panel(1.0, 0.07, tint(P.slate, -0.1), { at: [xf, HW + 0.85 + k * 0.3, z], facing: s > 0 ? '+x' : '-x', depth: 0.08 });
        b.gable(2.5, 1.9, 0.9, slate, { at: [s * 7.3, HW + 2.25, z], ridge: 'x', overhang: 0.1, wall: brick, thick: 0.12 });
      }
    }
    slab(b, [[-(HX + 0.3), ye, zb], [HX + 0.3, ye, zb], [0, yr, ZR], [0, yr, ZR]], 0.2, slate);
    b.box(0.25, 0.2, zf - ZR, tint(slate, -0.12), { at: [0, yr - 0.05, (zf + ZR) / 2] });
    // a ventilator on the ridge
    b.box(1.4, 1.0, 2.4, tint(slate, -0.05), { at: [0, yr - 0.3, 1.0] });
    b.gable(1.8, 2.8, 0.6, slate, { at: [0, yr + 0.7, 1.0], ridge: 'z', overhang: 0.05, thick: 0.1 });

    // ---- the towers: brick shafts on a brownstone base, arched openings, corbelled tops, tiled pyramids
    for (const s of [-1, 1]) {
      const tx = s * HX;
      const tz = Z1;
      b.box(TW + 0.3, 1.2, TW + 0.3, stone, { at: [tx, 0.12, tz] });
      b.box(TW, TH - 1.2, TW, brick, { at: [tx, 1.32, tz] });
      b.collider(TW + 0.3, TW + 0.3, { at: [tx, 0, tz] });
      // string courses and the corbel table at the top
      for (const y of [4.95, 9.4]) b.box(TW + 0.16, 0.22, TW + 0.16, terra, { at: [tx, y, tz] });
      b.box(TW + 0.5, 0.5, TW + 0.5, tint(brick, -0.05), { at: [tx, TH - 0.5, tz] });
      b.box(TW + 0.7, 0.25, TW + 0.7, stone, { at: [tx, TH, tz] });
      // windows on the three faces that show: narrow arched lights below, a pair of open arches at the top
      const faces: ['+z' | '-z' | '+x' | '-x', number, number][] = [
        ['+z', tx, tz + TW / 2],
        [s > 0 ? '+x' : '-x', tx + (s * TW) / 2, tz],
        ['-z', tx, tz - TW / 2],
        [s > 0 ? '-x' : '+x', tx - (s * TW) / 2, tz],
      ];
      for (const [f, fx, fz] of faces) {
        const along = f === '+z' || f === '-z';
        if (f === '+z' || f === (s > 0 ? '+x' : '-x')) archWindow(b, 0.8, 2.2, [fx, 6.0, fz], f, stone);
        for (const d of [-0.65, 0.65]) {
          const at: [number, number, number] = along ? [fx + d, 11.0, fz] : [fx, 11.0, fz + d];
          b.panel(1.05, 2.9, stone, { at, facing: f, shape: 'round', depth: 0.04 });
          b.panel(0.8, 2.7, P.windowDark, { at, facing: f, shape: 'round', depth: 0.07 });
        }
      }
      // the tiled pyramid roof with a terracotta finial
      b.pyramid(TW + 0.9, TW + 0.9, 5.4, tile, { at: [tx, TH + 0.25, tz], overhang: 0.1 });
      b.cyl(0.18, 0.5, terra, { at: [tx, TH + 5.55, tz], segs: 6 });
      b.cone(0.22, 1.1, terra, { at: [tx, TH + 6.0, tz], segs: 6 });
    }

    // ---- the front between the towers: the great arched door, an arcade of windows, the name in the gable
    const zw = Z1;
    b.panel(4.2, 5.2, stone, { at: [0, 0.12, zw], shape: 'round', depth: 0.1 });
    b.panel(3.4, 4.8, tint(brick, -0.08), { at: [0, 0.12, zw], shape: 'round', depth: 0.16 });
    b.panel(3.0, 4.5, P.windowDark, { at: [0, 0.12, zw], shape: 'round', depth: 0.2 });
    for (const dx of [-0.75, 0.75]) b.panel(1.3, 2.9, P.doorGreen, { at: [dx, 0.12, zw], depth: 0.24 });
    b.stairs(4.4, 0.6, 1.0, 3, stone, { at: [0, 0, zw + 0.5] });
    for (const s of [-1, 1]) archWindow(b, 1.4, 3.4, [s * 4.6, 1.6, zw], '+z', stone);
    // the gable: three arched windows under a relieving arch, the name and the date
    b.panel(6.4, 3.4, stone, { at: [0, 7.8, zw], shape: 'round', depth: 0.04 });
    archWindow(b, 1.3, 2.6, [-2.0, 8.0, zw], '+z', stone);
    archWindow(b, 1.4, 3.1, [0, 8.0, zw], '+z', stone);
    archWindow(b, 1.3, 2.6, [2.0, 8.0, zw], '+z', stone);
    b.panel(5.4, 0.7, stone, { at: [0, 6.0, zw], depth: 0.08 });
    letters(b, 13, 0.42, P.cream, [0, 6.14, zw + 0.06], '+z', [7]);
    b.panel(1.6, 0.6, stone, { at: [0, 11.6, zw], depth: 0.08 });
    letters(b, 4, 0.38, P.cream, [0, 11.7, zw + 0.06]);

    // ---- the sides: tall arched windows, a door in the middle; the back: windows and a door
    for (const s of [-1, 1] as const) {
      const xf = s * HX;
      const facing = s > 0 ? '+x' : '-x';
      for (const z of [3.6, 0.6, -5.4, -8.2]) archWindow(b, 1.3, 3.2, [xf, 1.6, z], facing, stone);
      b.panel(2.6, 3.8, stone, { at: [xf, 0.12, -2.4], facing, shape: 'round', depth: 0.08 });
      b.panel(2.0, 3.4, P.windowDark, { at: [xf, 0.12, -2.4], facing, shape: 'round', depth: 0.12 });
      b.panel(1.8, 2.6, P.doorGreen, { at: [xf, 0.12, -2.4], facing, depth: 0.14 });
    }
    for (const x of [-7.5, -4.0, 4.0, 7.5]) archWindow(b, 1.3, 3.2, [x, 1.6, Z0], '-z', stone);
    b.panel(2.6, 3.8, stone, { at: [0, 0.12, Z0], facing: '-z', shape: 'round', depth: 0.08 });
    b.panel(2.0, 3.4, P.doorGreen, { at: [0, 0.12, Z0], facing: '-z', shape: 'round', depth: 0.12 });

    // ---- inside: the floor, iron columns and timber trusses, rows of stands
    b.box(2 * HX - 1.0, 0.02, D - 1.0, tint(P.concrete, 0.04), { at: [0, 0.72, zc], jitter: false });
    for (const z of [-3.0, 0.3, 3.6, 6.6]) {
      for (const s of [-1, 1]) {
        b.cyl(0.13, HW - 0.72, P.castIron, { at: [s * 4.2, 0.72, z], segs: 6 });
        b.beam([s * (HX - 0.4), HW, z], [0, yr - 0.4, z], 0.22, 0.3, P.oak);
      }
      b.box(2 * HX - 0.8, 0.25, 0.2, P.oak, { at: [0, HW - 0.2, z] });
      b.box(0.2, yr - HW - 0.6, 0.2, P.oak, { at: [0, HW, z] });
      b.beam([-4.2, HW, z], [0, yr - 1.4, z], 0.14, 0.14, P.castIron);
      b.beam([4.2, HW, z], [0, yr - 1.4, z], 0.14, 0.14, P.castIron);
    }
    const kinds = [P.crop, P.leaf, P.doorRed, P.leafAutumn, P.cream, P.cladRed, P.limestoneWarm];
    for (const x of [-6.6, -1.5, 1.5, 6.6]) {
      for (const z of [-6.8, -3.0, 0.8, 4.6]) {
        if (Math.abs(x) < 2 && z > 4) continue; // the aisle from the front door
        b.box(1.0, 0.9, 2.6, P.white, { at: [x, 0.72, z] });
        b.box(1.15, 0.05, 2.7, P.marble, { at: [x, 1.62, z] });
        for (const dz of [-0.6, 0.6]) b.blob(0.22, b.pick(kinds), { at: [x, 1.75, z + dz], stretch: [1, 0.5, 1.4], detail: 0 });
        b.box(1.0, 1.2, 0.05, b.pick([P.white, P.cream]), { at: [x + (x > 0 ? 0.55 : -0.55), 1.62, z], rotY: Math.PI / 2 }); // the stand's sign board
      }
    }

    // ---- outside: a farmer's wagon and horse at the kerb
    wagon(b, [-6.0, 0.12, 10.8], 0);
    horse(b, [-1.2, 0.12, 10.8], 0, P.oak, undefined, true);
    b.collider(7.0, 1.6, { at: [-3.8, 0, 10.8] });
  },
};
