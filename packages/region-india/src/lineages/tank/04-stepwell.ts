import { P, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Bag, boxes, digRect, floor, sheet, type Bx } from './shared';

/*
 * Stands alone, 16 x 46. The stair goes down from the front (+z) between walls at x = ±3 to a pool at
 * z 4.5 to -7, with galleries on both sides, and an arch in the end wall opens into the round well
 * (centre z = -11, radius 2.6). One sheet of water at y = -6.9 fills the pool and the well; the floor is at
 * -7.5. Dug 7.9 m deep over x ±7, z -16 to 20, all of it under the terrace.
 *
 * Cut open, everything east of x = 3 is left off and the well is halved at x = 0; the dig is the same.
 */
const X = 3, GX = 4.8, TOP = 0.12, DEEP = -7.9, WATER = -6.9;
const Z0 = 18, FOOT = 4.5, END = -7, WZ = -11, WR = 2.6;
const N = 35, RISE = 6.6 / N, TREAD = 0.3, LAND = (Z0 - FOOT - (N - 3) * TREAD) / 3;
const LOWER = -6.55, UPPER = -3.2;

export const stepwell: BuildingDef = {
  id: 'stepwell',
  name: 'Stepwell (baoli)',
  style: 'Delhi Sultanate, Lodi',
  date: 'c. 1505',
  summary:
    'A well that you walk down into. A long flight of steps sinks between high walls to the level of the water, so that people can fill a pot by hand however low it has fallen, while a rope and bucket draws from the round shaft at the end. ' +
    'Galleries with pointed arches open on the pool in two tiers. Seven metres down the air stays cool in May, and travellers on the Delhi road rest there through the heat of the day. ' +
    'A small mosque and a tomb on the terrace share in the merit of giving water.',
  materials: ['rubble masonry', 'lime plaster', 'grey-red dressed stone', 'strong lime mortar'],
  modelledOn:
    'Rajon ki Baoli at Mehrauli, Delhi, credited to Daulat Khan and dated 1506 by an inscription there: the long stair, arcaded walls, shaft, mosque and pillared tomb, here at about half the depth. Nearer by, Growse saw a very deep stepwell of seventy steps or more, with a ruined mosque and tomb beside it, by the road at Akbarpur; it was said to be some two centuries old in his time.',
  influences: ['arch-and-dome'],
  lookFor: [
    { label: 'The stair', note: 'Thirty-five steps here, broken by landings. As the water sinks through the dry months, the way down to it simply grows longer.', at: [0, -1.4, 14.5] },
    { label: 'Galleries', note: 'Two tiers of vaulted rooms behind pointed arches, for sleeping, praying and talking out of the sun.', at: [-2.8, -4.0, 0.2] },
    { label: 'Well shaft', note: 'The real well, sunk round because a ring of masonry resists the earth on every side. The tall arch joins it to the pool.', at: [-1.2, 0.95, -8.9] },
    { label: 'Plaster roundels', note: 'Discs of moulded lime in the corners above the arches, a favourite ornament of the Lodi years.', at: [-2.8, -1.05, 7.9] },
    { label: 'Wall mosque', note: 'Three small domed bays with a niche in the west wall, open towards the well, where ablutions could be made before prayer.', at: [-3.5, 3.2, -1.2] },
    { label: 'Pillared tomb', note: 'A grave under a dome on pillars, probably that of the giver or someone close to him.', at: [-3.7, 2.6, 13.0] },
  ],
  build(b) {
    const open = b.cutaway;
    const plaster = P.limewashOld, stone = mix(P.sikriRed, P.rubble, 0.5), rubble = mix(P.rubble, P.limewashOld, 0.35);
    digRect(b, [-7, 7, -16, 20], -DEEP);

    // ---- the terrace that covers the cut
    const slab = tint(P.rubble, 0.03);
    const half = (s: 1 | -1) => {
      const a = s < 0 ? -7.7 : X, c = s < 0 ? -X : 7.7;
      floor(b, [a, c, -17, 20.6], TOP, 0.35, slab, [], [], false);
      // the piece round this half of the well
      const arc: [number, number][] = Array.from({ length: 13 }, (_, i) => [s * Math.sin((i / 12) * Math.PI) * WR, -(WZ + Math.cos((i / 12) * Math.PI) * WR)]);
      b.extrude([[0, -END], [s * X, -END], [s * X, 17], [0, 17], ...arc.reverse()], 0.35, slab, { at: [0, TOP - 0.175, 0], rot: [-Math.PI / 2, 0, 0], jitter: false });
      b.deck(4.7, 37.6, TOP, { at: [s * 5.35, 0, 1.8] });
    };
    half(-1);
    if (!open) half(1);
    floor(b, [-X, X, Z0, 20.6], TOP, 0.35, slab, [], [], false);
    b.deck(6, 2.6, TOP, { at: [0, 0, 19.3] });
    b.deck(6, 2.0, TOP, { at: [0, 0, -7.6] });
    b.deck(6, 3.2, TOP, { at: [0, 0, -15.3] });

    // ---- the stair, solid down to the bottom of the cut
    {
      const S = new Bag(), L = new Bag(), E = new Bag(), C = new Bag();
      let z = Z0, y = TOP;
      for (let i = 1; i <= N; i++) {
        const y1 = -i * RISE, d = i % 9 === 0 ? LAND : TREAD;
        const T = i % 9 === 0 ? L : S;
        S.quad([-X, y1, z], [X, y1, z], [X, y, z], [-X, y, z]);
        T.quad([-X, y1, z], [X, y1, z], [X, y1, z - d], [-X, y1, z - d]);
        C.quad([X, DEEP, z], [X, DEEP, z - d], [X, y1, z - d], [X, y1, z]);
        b.deck(X * 2, d + 0.02, y1, { at: [0, 0, z - d / 2] });
        z -= d; y = y1;
      }
      E.quad([-X, DEEP, z], [X, DEEP, z], [X, y, z], [-X, y, z]);
      S.put(b, stone); L.put(b, tint(stone, 0.05)); E.put(b, mix(stone, P.algaeGreen, 0.5));
      C.put(b, tint(P.rubble, -0.06));
    }
    // the front edge of the stair, under the paving
    b.box(X * 2, -DEEP, 0.3, stone, { at: [0, DEEP, Z0 + 0.16] });

    // ---- pool floor, water
    b.box(X * 2, 0.2, FOOT - WZ + WR, mix(P.mud, P.algaeGreen, 0.4), { at: [0, -7.7, (FOOT + WZ - WR) / 2] });
    const wc = mix(P.water, P.algaeGreen, 0.4);
    sheet(b, [-X, X, END, FOOT], WATER, wc);
    b.cyl(WR - 0.02, 0.03, wc, { at: [0, WATER - 0.03, WZ], segs: 20, mat: 'glass', jitter: false });
    sheet(b, [-1.6, 1.6, -9.3, END], WATER, wc);
    b.deck(X * 2, FOOT - END, WATER - 0.6, { at: [0, 0, (FOOT + END) / 2] });

    // ---- the two long sides
    side(b, -1, plaster, stone);
    if (!open) side(b, 1, plaster, stone);

    // ---- the end wall with the tall arch, and the shaft
    b.archway(X * 2, -1.0 - DEEP, plaster, { at: [0, DEEP, END - 1.1], t: 2.2, open: 3.2, openH: 6.45, shape: 'pointed', frame: stone, spandrel: tint(plaster, -0.05), boss: stone });
    b.box(X * 2, 0.78, 1.35, plaster, { at: [0, -1.0, END - 0.68] });
    {
      const gap = Math.asin(1.6 / WR), sw = Math.PI * 2;
      const lining = tint(P.rubble, -0.02), lathe = (y0: number, y1: number, a: number, s: number) => b.lathe([[WR, y0], [WR, (y0 + y1) / 2], [WR, y1]], lining, { at: [0, 0, WZ], start: a, sweep: s, segs: Math.max(6, Math.round((s / sw) * 24)), jitter: false });
      lathe(DEEP, -1.4, Math.PI, Math.PI - gap);
      lathe(-1.4, TOP, Math.PI, Math.PI);
      if (!open) { lathe(DEEP, -1.4, gap, Math.PI - gap); lathe(-1.4, TOP, 0, Math.PI); }
      // bands of dressed stone and the parapet
      const ring = (a: number, s: number) => {
        for (const y of [-5.2, -2.6]) b.lathe([[WR, y], [WR - 0.07, y + 0.04], [WR - 0.07, y + 0.3], [WR, y + 0.34]], stone, { at: [0, 0, WZ], start: y < -4 ? a + (a > 1 ? 0 : gap) : a, sweep: y < -4 ? s - gap : s, segs: 12, jitter: false });
        b.lathe([[WR + 0.45, TOP], [WR + 0.45, 0.85], [WR + 0.5, 0.86], [WR + 0.5, 1.0], [WR - 0.03, 1.0], [WR, TOP]], stone, { at: [0, 0, WZ], start: a, sweep: s, segs: 12, jitter: false });
      };
      ring(Math.PI, Math.PI);
      if (!open) ring(0, Math.PI);
      else {
        // the cut faces: masonry behind the lining, at the plane x = 0
        boxes(b, [[-0.15, DEEP, WZ - WR - 0.35, 0.3, TOP - DEEP - 0.36, 0.7]], tint(P.rubble, -0.08));
        const K = new Bag(); // the pool's water seen in section at the pool's edge
        K.quad([X, -7.5, FOOT], [X, -7.5, END], [X, WATER - 0.03, END], [X, WATER - 0.03, FOOT]);
        K.put(b, tint(wc, -0.08), { mat: 'glass', jitter: false });
      }
    }
    // the hoist: two stone posts, a beam, a wheel, a rope and a leather bucket
    boxes(b, [[-0.35, TOP, -7.75, 0.4, 2.9, 0.4], [-0.35, TOP, -14.35, 0.4, 2.9, 0.4]], stone);
    b.box(0.26, 0.28, 7.4, P.oak, { at: [-0.35, 3.0, WZ - 0.05] });
    b.cyl(0.38, 0.14, P.oakDark, { at: [-0.28, 2.75, WZ], rot: [0, 0, Math.PI / 2], segs: 10 });
    b.beam([-0.35, 2.4, WZ + 0.36], [-0.35, -4.2, WZ + 0.36], 0.05, 0.05, P.rushMat);
    b.beam([-0.35, 2.4, WZ - 0.36], [-0.35, 0.4, -16.4], 0.05, 0.05, P.rushMat);
    b.cyl(0.24, 0.5, P.oakDark, { at: [-0.35, -4.7, WZ + 0.36], rTop: 0.36, segs: 8 });

    // ---- on the terrace: the wall mosque, its prayer niche to -x (west when the stair faces south)
    {
      const mx = -5.7, mz = -1.2, len = 8.6, dep = 3.3, h = 3.3;
      b.box(dep + 0.5, 0.3, len + 0.4, stone, { at: [mx + 0.1, TOP, mz] });
      const y = TOP + 0.3;
      b.arcade(len, h, 3, plaster, { at: [mx + dep / 2 - 0.25, y, mz], facing: '+x', shape: 'ogee', t: 0.5, frame: stone, boss: stone });
      b.box(0.45, h, len, plaster, { at: [mx - dep / 2 + 0.22, y, mz] });
      b.sym((s) => b.box(dep - 0.4, h, 0.45, plaster, { at: [mx, y, mz + s * (len / 2 - 0.22)] }));
      b.box(0.35, 2.5, 1.5, plaster, { at: [mx - dep / 2 - 0.1, y, mz] });
      b.archway(1.3, 2.1, stone, { at: [mx - dep / 2 + 0.52, y, mz], facing: '+x', t: 0.16, open: 0.8, openH: 1.7, shape: 'pointed', blind: tint(plaster, -0.12) });
      b.box(dep + 0.1, 0.3, len + 0.1, plaster, { at: [mx, y + h, mz] });
      b.chhajja(len, 0.6, stone, { at: [mx + dep / 2 + 0.05, y + h + 0.05, mz], facing: '+x', spacing: 0 });
      b.kangura(dep + 0.1, 0.5, plaster, { at: [mx, y + h + 0.3, mz], d: len + 0.1, spacing: 1.0 });
      for (const k of [-1, 0, 1]) b.indoDome(k ? 1.05 : 1.25, plaster, { at: [mx, y + h + 0.3, mz + k * 2.8], profile: 'pointed', rise: 0.8, drum: { h: 0.35, sides: 8 }, lotus: false, segs: 12, rows: 5, finialColor: stone, finialH: 0.5 });
      b.collider(0.5, len, { at: [mx - dep / 2 + 0.22, 0, mz] });
    }
    // ---- and the pillared tomb
    {
      const tx = -5.45, tz = 13;
      b.box(4.0, 0.5, 4.0, stone, { at: [tx, TOP, tz] });
      b.bracketPillar(0.28, 2.3, stone, { at: [tx, TOP + 0.5, tz], xs: [-1.5, -0.5, 0.5, 1.5], zs: [-1.5, -0.5, 0.5, 1.5], only: 'perimeter', low: true, arms: 'none' });
      b.box(3.5, 0.32, 3.5, tint(stone, 0.04), { at: [tx, TOP + 2.8, tz] });
      b.chhajja(3.5, 0.6, stone, { at: [tx, TOP + 3.12, tz], d: 3.5, spacing: 0 });
      b.box(3.4, 0.35, 3.4, plaster, { at: [tx, TOP + 3.1, tz] });
      b.kangura(3.4, 0.4, plaster, { at: [tx, TOP + 3.45, tz], d: 3.4, spacing: 0.85 });
      b.indoDome(1.35, plaster, { at: [tx, TOP + 3.45, tz], profile: 'pointed', drum: { h: 0.55, sides: 8 }, band: P.glazeBlue, segs: 14, rows: 6, finialColor: stone });
      b.box(0.7, 0.5, 1.7, plaster, { at: [tx, TOP + 0.5, tz] });
      b.box(0.45, 0.22, 1.35, tint(plaster, 0.03), { at: [tx, TOP + 1.0, tz] });
      b.collider(4, 4, { at: [tx, 0, tz] });
    }
    // a kerb along the edge of the drop, and gate posts at the head of the stair
    const kerb = (s: 1 | -1) => boxes(b, [[s * 3.2, TOP, 5.5, 0.36, 0.55, 24.9]], rubble, { jitter: false });
    kerb(-1);
    if (!open) kerb(1);
    boxes(b, [[-3.3, TOP, 18.3, 0.7, 1.7, 0.7], [-3.3, TOP + 1.7, 18.3, 0.9, 0.16, 0.9]], stone);
    if (!open) boxes(b, [[3.3, TOP, 18.3, 0.7, 1.7, 0.7], [3.3, TOP + 1.7, 18.3, 0.9, 0.16, 0.9]], stone);
    if (!open) b.box(1.4, 0.45, 9, stone, { at: [6.4, TOP, 3] });

    // ---- lamps in the niches
    b.sphere(0.08, P.windowLit, { at: [-6.95, 1.7, -1.2], segs: 5, jitter: false });
    for (const [y, z] of [[LOWER, 1.6], [UPPER, -4.2]]) { b.sphere(0.08, P.windowLit, { at: [-4.6, y + 1.3, z], segs: 5, jitter: false }); b.light([-3.9, y, z], 2.4, 0xffa850); }
    b.sym((s) => b.collider(0.4, 25, { at: [s * 3.2, 0, 5.5] }));
    b.collider(6.2, 6.2, { at: [0, 0, WZ] });
  },
};

/** One long side: the wall beside the stair with blind arches, and the two tiers of galleries by the pool. */
function side(b: Builder, s: 1 | -1, plaster: number, stone: number): void {
  const f: '+x' | '-x' = s < 0 ? '+x' : '-x';
  const W = new Bag(), D = new Bag(), F = new Bag();
  const x = s * (X + 0.02), g = s * GX, y1 = TOP - 0.3;
  // beside the stair
  W.quad([x, DEEP, FOOT], [x, DEEP, Z0], [x, y1, Z0], [x, y1, FOOT]);
  // behind the galleries, and their two ends
  D.quad([g, DEEP, END], [g, DEEP, FOOT], [g, y1, FOOT], [g, y1, END]);
  for (const z of [FOOT - 0.02, END + 0.02]) D.quad([x, DEEP, z], [g, DEEP, z], [g, y1, z], [x, y1, z]);
  W.put(b, plaster, { jitter: false });
  D.put(b, tint(plaster, -0.16), { jitter: false });
  const len = FOOT - END, zc = (FOOT + END) / 2, w = GX - X;
  const cx = s * (X + w / 2);
  const Bs: Bx[] = [[cx, DEEP, zc, w, LOWER - DEEP, len], [cx, -3.42, zc, w, UPPER + 3.42, len]];
  for (const v of Bs) F.box(v);
  F.quad([s * X, UPPER - 0.22, FOOT], [s * X, UPPER - 0.22, END], [g, UPPER - 0.22, END], [g, UPPER - 0.22, FOOT]);
  F.put(b, stone);
  const arch = { facing: f, shape: 'pointed' as const, t: 0.45, frame: stone, boss: stone };
  b.arcade(len, UPPER - 0.22 - LOWER, 4, plaster, { at: [s * (X + 0.22), LOWER, zc], ...arch });
  b.arcade(len, y1 - UPPER, 4, plaster, { at: [s * (X + 0.22), UPPER, zc], ...arch });
  b.deck(w, len, LOWER, { at: [cx, 0, zc] });
  // blind arches where the wall beside the stair is high enough, and a string course over all
  b.arcade(6.9, y1 - UPPER, 2, plaster, { at: [s * (X + 0.06), UPPER, FOOT + 3.45], ...arch, t: 0.3, blind: tint(plaster, -0.12) });
  b.archway(2.2, 1.5, plaster, { at: [s * (X + 0.06), y1 - 1.5, 13.2], ...arch, t: 0.3, blind: tint(plaster, -0.12) });
  b.box(0.14, 0.16, Z0 - END, stone, { at: [s * (X - 0.04), y1 - 0.02, (Z0 + END) / 2] });
}
