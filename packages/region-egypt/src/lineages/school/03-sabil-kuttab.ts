import { P, acacia, donkey, tint, type BuildingDef, type Builder } from '@ah/kit';
import { Q, SHADE, bx, flats, floors, oilLamp, pool, solid, wall, windows, type Rect, type Side } from './shared';

/*
 * A free-standing corner block, 7 m along the street at +Z and 9 m along the lane at +X: the fountain
 * below, the school above. Behind it two shops, whose rent keeps both. Stands alone on 14 x 16 m.
 */
const X = 3.5, ZF = 6, ZB = -3; // the block
const H = 4.4; // the striped storey
const F = 4.75; // floor of the school
const TOP = 7.95; // underside of its roof
const LZ = -0.4; // the loggia's back end on the lane side

export const sabilKuttab: BuildingDef = {
  id: 'sabil-kuttab',
  name: 'Fountain with a school above',
  style: 'Ottoman, in the older manner of Cairo',
  date: 'c. 1690',
  summary:
    'Two pious gifts in one small building: water for anyone who passes, and a school for boys, some of them orphans. In Arabic it is a sabil-kuttab. ' +
    'Below, behind a grille, an attendant draws water from a cistern under the floor and fills the cups; donkeys and water-carriers refill it when the Nile is high and sweet. Above, in a loggia open to the breeze, the boys sit on mats and learn the Koran by heart, and some reading and writing with it. ' +
    'The donor gave the rent of the two shops behind for ever, to pay the attendant, the teacher and the repairs. Cairo built hundreds; in the towns of the south they were few, smaller and plainer.',
  materials: ['limestone, part of it painted red', 'fired brick and plaster', 'bronze', 'turned wood', 'marble (trough)'],
  modelledOn:
    'The form is Cairo’s, best known from the fountain and school of Abd al-Rahman Katkhuda (1744), which is much larger and richer. No dated example on this bend of the Nile is known to us, so this one is an invention at a likely size.',
  influences: ['ottoman-istanbul'],
  lookFor: [
    { label: 'Bronze grille', note: 'The attendant passes cups through the grille, so the water stays clean and the crowd outside. It is the brightest and dearest thing on the building.', at: [0, 2.4, 6.35] },
    { label: 'Marble trough', note: 'Spilt and spare water runs into a trough in the street for animals and for washing.', at: [0, 0.75, 7.0] },
    { label: 'Open loggia of the school (kuttab)', note: 'Two arches on each street side let in light and the north wind. A schoolroom needs no more than mats, wooden slates and a place for the teacher.', at: [0, 6.6, 6.2] },
    { label: 'Striped masonry (ablaq)', note: 'Pale stone and stone painted red in turn, a habit of the Mamluk sultans that builders kept long after them. Only the two street sides have it.', at: [3.7, 3.7, 0.4] },
    { label: 'Deep wooden eave', note: 'The roof reaches out more than a metre to shade the boys and the people waiting below.', at: [4.4, 8.15, 5.4] },
    { label: 'Shops for the upkeep', note: 'Two plain mud-brick shops. Their rent belongs to the foundation (waqf) and by law could not be used for anything else.', at: [3.8, 2.0, -5.4] },
  ],
  revisions: [
    { year: 1935, note: 'By 1935 the fountain is dry: the town has pumped water, and boys go to the ministry’s schools. The loggia has been glazed as a clerk’s office, with an electric lamp.' },
  ],
  build(b) {
    const late = b.since(1935);
    const cream = b.pick([P.cairoLimestone, tint(P.cairoLimestone, 0.03)]), red = P.ablaqRed, ivory = P.stuccoIvory, wood = P.mashrabiyaWood;
    const brick = tint(P.romanBrickEgypt, 0.05), mud = P.mudPlasterNile;
    floors(b, [[-6.8, 6.8, -7.8, 7.8]], 0.03, tint(P.mudBrickPale, 0.02));

    // ---- the lower storey: brick behind, stone in stripes on the two streets
    bx(b, -X, X - 0.12, 0, H, ZB, ZF - 0.12, brick, Q);
    bx(b, -X, X, 0, H, ZF - 0.12, ZF, cream, Q);
    bx(b, X - 0.12, X, 0, H, ZB, ZF - 0.12, cream, Q);
    solid(b, -X, X, ZB, ZF);
    const mz = 2.6; // middle of the lane window
    stripes(b, 7, [[0, 3.0, 0.3, 3.9]], red, [0, 0, ZF], '+z');
    stripes(b, 9, [[-(mz - 1.5), 3.0, 0.3, 3.9], [3.2, 1.7, 0, 2.7]], red, [X, 0, (ZF + ZB) / 2], '+x');
    const face = (s: Side, u: number, y: number, n: number): [number, number, number] => (s === '+z' ? [u, y, ZF + n] : [X + n, y, mz - u]);
    for (const s of ['+z', '+x'] as const) {
      b.archway(3, 3.5, cream, { at: face(s, 0, 0.5, 0.11), facing: s, t: 0.18, open: 2.2, openH: 3.05, shape: 'segmental', back: SHADE, surround: P.ablaqCream, surround2: red });
      b.lattice(2.1, 2.55, P.bronze, { at: face(s, 0, 0.55, 0.14), facing: s, backing: null, cells: [6, 7], bar: 0.05 });
      flats(b, [[0, 4.05, 2.4, 0.26]], P.egyptianBlue, face(s, 0, 0, 0), s, 0.03);
      b.box(s === '+z' ? 3.2 : 0.45, 0.3, s === '+z' ? 0.45 : 3.2, P.marble, { at: face(s, 0, 0, 0.23), ...Q });
    }
    // the trough on the street, and cups on the sill
    bx(b, -1.4, 1.4, 0, 0.2, 6.65, 7.25, cream, Q);
    if (late) {
      b.box(2.7, 0.4, 0.6, P.marble, { at: [0, 0.2, 6.95], ...Q });
      floors(b, [[-1.2, 1.2, 6.76, 7.14]], 0.61, P.floodSilt);
    } else {
      pool(b, -1.35, 1.35, 6.65, 7.25, 0.2, 0.42, P.marble, 0.12);
      b.loose(() => {
        for (const x of [-0.7, 0.1, 0.6]) b.cyl(0.07, 0.12, P.bronze, { at: [x, 0.8, ZF + 0.3], segs: 6, ...Q });
      });
    }
    // the door to the stair, on the lane, and the filling mouth of the cistern
    flats(b, [[0, 0, 1.7, 2.7]], P.ablaqCream, [X, 0, -1.7], '+x', 0.03);
    b.panel(1.05, 2.15, late ? P.doorGreen : P.cedarMast, { at: [X, 0, -1.7], facing: '+x', depth: 0.09 });
    bx(b, X, X + 0.4, 0, 0.16, -2.5, -0.9, cream, Q);
    b.cyl(0.5, 0.55, P.marble, { at: [-4.7, 0, 2.4], segs: 8, ...Q });
    b.cyl(0.32, 0.02, P.black, { at: [-4.7, 0.55, 2.4], segs: 8, ...Q });
    windows(b, [[-2.2, 2.3, 0.6, 0.8], [2.2, 2.3, 0.6, 0.8]], [-X, 0, 1.5], '-x', { frame: tint(brick, 0.1) });

    // ---- the string course and the school
    b.box(7.3, F - H, 9.3, cream, { at: [0, H, 1.5], ...Q });
    for (const s of ['+z', '+x'] as const) {
      const len = s === '+z' ? 7 : ZF - LZ, c: [number, number, number] = s === '+z' ? [0, F, ZF - 0.2] : [X - 0.2, F, (ZF + LZ) / 2];
      b.arcade(len, TOP - F, 2, ivory, { at: c, facing: s, shape: 'pointed', piers: 'round', pierColor: P.marble, t: 0.34, surround: cream, surround2: red });
      b.jali(len - 0.5, 0.85, wood, { at: c, facing: s, pattern: 'diagonal', cell: 0.3, backing: null });
    }
    bx(b, -X, X, F, TOP, ZB, ZB + 0.3, ivory, Q);
    bx(b, -X, -X + 0.3, F, TOP, ZB + 0.3, ZF - 0.37, ivory, Q);
    bx(b, X - 0.3, X, F, TOP, ZB + 0.3, LZ, ivory, Q);
    bx(b, -X + 0.3, X - 0.3, F, TOP, LZ - 0.25, LZ, tint(ivory, -0.03), Q);
    b.panel(0.9, 2, SHADE, { at: [1.6, F, LZ], facing: '+z', depth: 0.03 });
    windows(b, [[-1.6, F + 1, 0.8, 1.2], [1.6, F + 1, 0.8, 1.2]], [-X, 0, 2.6], '-x', { frame: wood, edge: 0.08 });
    windows(b, [[0, F + 1.1, 0.7, 1]], [X, 0, -1.7], '+x', { frame: wood, edge: 0.08 });
    windows(b, [[-1.4, F + 1.1, 0.7, 1], [1.4, F + 1.1, 0.7, 1]], [0, 0, ZB], '-z', { frame: wood, edge: 0.08 });
    if (late) office(b, wood);
    else {
      floors(b, [[-3, 3, 0, 5.4]], F + 0.02, P.reedMat);
      b.loose(() => {
        b.box(1.1, 0.4, 1, P.reliefRed, { at: [-2.4, F, 0.4], ...Q }); // the teacher's seat
      });
      for (const [x, z] of [[-1.6, 2.4], [-0.2, 2.6], [1.3, 2.2], [-1.5, 4], [0.1, 4.2], [1.6, 3.8]]) {
        b.loose(() => b.beam([x - 0.2, F, z], [x + 0.2, F + 0.35, z], 0.4, 0.04, P.cedarMast, Q));
        b.loose(() => b.beam([x + 0.2, F, z], [x - 0.2, F + 0.35, z], 0.4, 0.04, P.cedarMast, Q));
      }
      oilLamp(b, [-0.9, F + 1.8, LZ + 0.12], 2.6, F);
    }
    // ---- the eave and the lived-on roof
    b.chhajja(7, 1.15, wood, { at: [0, TOP + 0.06, 1.5], d: 9, only: ['+z', '+x'], spacing: 1.0, bracketH: 0.5, drop: 0.22 });
    b.box(7.1, 0.28, 9.1, ivory, { at: [0, TOP, 1.5], ...Q });
    for (const [x0, x1, z0, z1] of [[-3.55, 3.55, 5.8, 6.05], [-3.55, 3.55, -3.05, -2.8], [-3.55, -3.3, -2.8, 5.8], [3.3, 3.55, -2.8, 5.8]]) bx(b, x0, x1, TOP + 0.28, TOP + 0.75, z0, z1, ivory, Q);
    floors(b, [[-3.3, 3.3, -2.8, 5.8]], TOP + 0.3, P.mudBrickPale);
    bx(b, 0.3, 2.9, TOP + 0.28, TOP + 1.9, -2.7, -0.8, ivory, Q); // over the stair
    b.panel(0.75, 1.4, SHADE, { at: [1.6, TOP + 0.3, -0.8], facing: '+z', depth: 0.03 });

    b.loose(() => {
      b.box(1.8, 0.05, 2.6, P.reedMat, { at: [-1.9, TOP + 0.31, 1], ...Q }); // a mat for hot nights, water jars, palm ribs for fuel
    });
    b.loose(() => {
      for (const [x, z] of [[-2.8, -2.1], [-2.2, -2.3], [-2.7, -1.5]]) b.lathe([[0.1, 0], [0.24, 0.3], [0.2, 0.55], [0.12, 0.62]], P.terracotta, { at: [x, TOP + 0.3, z], segs: 7, ...Q });
    });
    b.loose(() => b.box(1.6, 0.45, 0.8, P.palmLog, { at: [2.2, TOP + 0.3, 4.9], ...Q }));

    shops(b, mud, wood, late);

    // ---- the side yard: a tree, the water-carrier's donkey
    acacia(b, 4.2, [-5.1, 0, -5.2], { seed: 2 });
    if (!late) {
      donkey(b, [-5.3, 0, 4.6], 0.3, { panniers: tint(P.palmLog, -0.12) });
      oilLamp(b, [0, 0.8, ZF + 0.2], 2.4);
    } else {
      b.box(0.1, 0.1, 0.8, P.iron, { at: [2.9, 4.1, ZF + 0.4], ...Q });
      b.sphere(0.15, P.windowLit, { at: [2.9, 3.98, ZF + 0.75], segs: 6, ...Q });
      b.light([2.9, 0.03, ZF + 0.9], 4, 0xffdf9e);
      b.box(1.9, 0.6, 0.08, P.doorBlue, { at: [-1.9, F + 0.1, ZF + 0.08], ...Q }); // the office's board, left plain
    }
    wall(b, 'z', -6.6, -7.6, 0.4, 0, 1.9, 0.35, mud);
    wall(b, 'x', -7.6, -6.6, -X, 0, 1.9, 0.35, mud);
  },
};

/** Every other course of a stone face in a second colour, stopping at the openings [middle, width, foot, head]. */
function stripes(b: Builder, len: number, gaps: [number, number, number, number][], color: number, at: [number, number, number], facing: Side) {
  const c = 0.44, out: Rect[] = [];
  for (let y = c; y + c <= H; y += c * 2) {
    let from = -len / 2;
    for (const [m, w] of gaps.filter(([, , lo, hi]) => y + c > lo && y < hi).sort((p, q) => p[0] - q[0])) {
      const l = m - w / 2;
      if (l > from) out.push([(from + l) / 2, y, l - from, c]);
      from = m + w / 2;
    }
    if (from < len / 2) out.push([(from + len / 2) / 2, y, len / 2 - from, c]);
  }
  flats(b, out, color, at, facing, 0.015);
}

/** 1935: sashes in the arches, a desk, files, an electric lamp. */
function office(b: Builder, wood: number) {
  for (const s of ['+z', '+x'] as const) {
    const len = s === '+z' ? 7 : ZF - LZ, k = len / 4;
    const c: [number, number, number] = s === '+z' ? [0, F + 0.85, ZF - 0.3] : [X - 0.3, F + 0.85, (ZF + LZ) / 2];
    for (const u of [-k, k]) {
      const p: [number, number, number] = s === '+z' ? [u, c[1], c[2]] : [c[0], c[1], c[2] - u];
      b.window(len / 2 - 0.55, 2.0, { at: p, facing: s, frame: wood, bars: [4, 2] });
    }
  }
  b.loose(() => b.box(1.6, 0.78, 0.8, P.bark, { at: [-1.2, F, 2.6], ...Q }));
  b.loose(() => b.box(1.4, 1.7, 0.4, P.bark, { at: [-1.6, F, 0], ...Q }));
}

/** Two one-room shops in mud brick with drop shutters, along the lane. */
function shops(b: Builder, mud: number, wood: number, late: boolean) {
  const z0 = -7.6, z1 = ZB, h = 3;
  bx(b, -X, 2.4, 0, h, z0, z1, mud, Q);
  for (const z of [z0 + 0.15, (z0 + z1) / 2, z1 - 0.15]) bx(b, 2.4, X, 0, h, z - 0.15, z + 0.15, mud, Q);
  bx(b, 2.4, X, 2.35, h, z0, z1, mud, Q);
  solid(b, -X, X, z0, z1);
  bx(b, 2.4, X, 0, 0.6, z0 + 0.3, z1 - 0.3, tint(mud, -0.05), Q);
  flats(b, [[0, 0.6, z1 - z0 - 0.4, 1.75]], SHADE, [2.4, 0, (z0 + z1) / 2], '+x', 0.01);
  b.sym((s) => {
    const z = (z0 + z1) / 2 + s * 1.15;
    b.beam([X, 2.35, z], [X + 0.95, 2.0, z], 1.8, 0.07, late ? P.shutterGreenNile : wood, Q);
    b.loose(() => {
      for (let i = 0; i < 3; i++) b.lathe([[0.1, 0], [0.24, 0.16], [0.22, 0.2]], [P.reliefYellow, P.reedMat, P.reliefRed][i], { at: [2.95, 0.6, z - 0.6 + i * 0.6], segs: 7, ...Q });
    });
  });
  b.mudRoof(6.8, 4.4, mud, { at: [0, h, (z0 + z1) / 2], parapet: 0.3, only: ['+x'] });
}
