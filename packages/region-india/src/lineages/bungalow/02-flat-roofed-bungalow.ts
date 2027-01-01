import { P, car, charpoy, mix, tint, tonga, type BuildingDef } from '@ah/kit';
import {
  Bag, balustrade, cookhouse, grounds, layout, lines, longChair, lowWall, openings, panes, piers, pots, stable, trees, tuscan, well, type Pane,
} from './shared';

/* A tall middle, 18 x 12 m, with a lower ring of verandas, bathrooms and dressing rooms: 26 x 20 m. */
const HZ = -1;
const F = 0.9;
const W = 26, D = 20;
const CW = 18, CD = 12.4;
const LOW = 4.9; // height of the outer ring
const HIGH = 7.7; // of the middle rooms
const ZF0 = HZ + D / 2; // front line of the veranda
const ZP = 13.7; // front columns of the portico

export const flatRoofedBungalow: BuildingDef = {
  id: 'flat-roofed-bungalow',
  name: 'Flat-roofed bungalow',
  style: 'Company classical',
  date: 'c. 1840',
  summary:
    'The house of the senior men: the collector, the judge, the colonel. It has the plan of the thatched bungalow, big rooms in the middle and shade all round, in the dress of an English country house. Everything that looks like stone is brick under polished lime. ' +
    'The rooms are six metres high or more, so that hot air rises and leaves by small windows near the ceiling, and the flat roof, no fire risk, is a place to sleep in June. ' +
    'Few of the people who lived in such houses owned them. The best at Mathura belonged to the Seth, the town’s great banker, who let them to officials: the collector F. S. Growse, writing about 1880, calls him “the most liberal of landlords”. ' +
    'Twenty or thirty servants might be on the pay list, and there was a man for each task: one of them did nothing but pull the rope of the ceiling fan.',
  materials: ['brick in lime mortar', 'polished lime plaster (chunam)', 'flat roof of beams, tiles and beaten lime', 'green louvred shutters', 'some window glass'],
  lookFor: [
    { label: 'Tuscan portico', note: 'Pairs of plain columns carry a porch deep enough for a carriage to stand under, so that nobody steps down into the sun or the rain.', at: [2.9, 4.6, 14.1] },
    { label: 'Clerestory windows', note: 'Small openings just under the ceiling of the tall middle rooms, worked by cords. They let hot air out and light in without glare.', at: [-4.5, 7.6, 5.4] },
    { label: 'Louvred shutters', note: 'Green Venetian slats, shut from morning to evening in the hot months, when the household lived in the dark.', at: [-10.9, 3.2, 9.3] },
    { label: 'Punkah rope', note: 'A rope runs through a hole in the wall to a cloth fan hung from the ceiling. A man sat on the back veranda, day and night in shifts, and pulled it.', at: [-2.6, 3.2, -7.6] },
    { label: 'Flat terraced roof', note: 'Lime and broken brick beaten for days until watertight. A stair at the back leads up to the beds.', at: [6.8, 9.2, -5] },
  ],
  modelledOn:
    'Generic: the type of the Company’s stations in north India. The life inside is described by the magistrate Mark Thornhill, whose house at Mathura in May 1857 had darkened rooms, swinging punkahs, Venetian blinds and water splashed on frames of scented grass. His offices, a large one-storeyed house with immense rooms and a wide massive veranda, had once been the residence of the general. The date of the electric fans, about 1930, is an estimate',
  influences: ['company-classical'],
  revisions: [
    { year: 1930, note: 'Electric fans have put the punkah pullers out of work, wires come in on poles, and a garage stands where the carriage house was.' },
  ],
  build(b) {
    const L = layout(b);
    const m = L.m;
    const y1930 = b.since(1930);
    const wash = b.pick([P.chunam, mix(P.chunam, P.pwdYellow, 0.28), mix(P.chunam, P.distemperPink, 0.3), P.limewash]);
    const trim = tint(mix(wash, P.white, 0.4), 0.02);
    const leaf = b.pick([P.doorGreen, tint(P.doorGreen, 0.06), P.shutterGreen]);
    const colonnade = b.variant === 0 || b.chance(0.6); // side verandas open on columns, or on arches cut in the wall
    const terrace = P.limewashOld;
    const garden = P.limewashOld;

    lowWall(b, L, garden, tint(garden, 0.05));
    piers(b, L, P.chunam, P.limewashOld);
    grounds(b, L, { lawn: P.grass, drive: mix(P.lakhauri, P.sand, 0.55), bed: P.soil });
    trees(b, L);

    // ---- plinth and masses
    b.box(W + 0.6, F, D + 0.6, tint(wash, -0.06), { at: [0, 0, HZ] });
    b.box(W + 0.7, 0.12, D + 0.7, P.dholpurBeige, { at: [0, F - 0.1, HZ], jitter: false });
    b.deck(W, D, F, { at: [0, 0, HZ] });
    b.box(CW, HIGH, CD, wash, { at: [0, F, HZ] });
    // the four corner blocks and the closed middle of the back
    const cx = 4.6, cz = 4.4;
    b.sym((s) => {
      b.box(cx, LOW, cz, wash, { at: [s * (W - cx) / 2, F, HZ + (D - cz) / 2] });
      b.box(cx, LOW, cz + 1.2, wash, { at: [s * (W - cx) / 2, F, HZ - (D - cz - 1.2) / 2] });
      b.collider(cx, cz, { at: [s * (W - cx) / 2, 0, HZ + (D - cz) / 2] });
      b.collider(cx, cz + 1.2, { at: [s * (W - cx) / 2, 0, HZ - (D - cz - 1.2) / 2] });
    });
    b.collider(CW, CD, { at: [0, 0, HZ] });

    // ---- verandas: front between the corner blocks, both sides, and the back
    const fx = [-7.6, -5.3];
    for (const x of fx) b.sym((s) => tuscan(b, 0.27, LOW, trim, [s * x, F, ZF0 - 0.35]));
    const sz0 = HZ - D / 2 + cz + 1.2, sz1 = HZ + D / 2 - cz; // open part of the side
    b.sym((s) => {
      if (colonnade) for (const k of [0.17, 0.5, 0.83]) tuscan(b, 0.27, LOW, trim, [s * (W / 2 - 0.35), F, sz0 + (sz1 - sz0) * k]);
      else for (const k of [0.28, 0.72]) b.box(0.9, LOW, 1.2, wash, { at: [s * (W / 2 - 0.45), F, sz0 + (sz1 - sz0) * k] });
    });
    for (const x of [-6, -2, 2, 6]) b.box(0.55, LOW, 0.55, wash, { at: [x, F, HZ - D / 2 + 0.35], jitter: false });

    // ---- the lower roof with its cornice and parapet
    b.box(W + 0.1, 0.55, D + 0.1, trim, { at: [0, F + LOW, HZ], jitter: false });
    b.box(W + 0.8, 0.18, D + 0.8, tint(trim, -0.03), { at: [0, F + LOW + 0.55, HZ], jitter: false });
    const yl = F + LOW + 0.73;
    b.box(W, 0.05, D, terrace, { at: [0, yl, HZ], jitter: false });
    b.sym((s) => {
      b.box(cx + 0.1, 0.85, 0.3, wash, { at: [s * (W - cx) / 2, yl, HZ + D / 2 - 0.1], jitter: false });
      balustrade(b, s * (W / 2 - cx), ZF0 - 0.1, s * 4.6, ZF0 - 0.1, yl, trim);
      b.box(0.3, 0.85, D - 0.2, wash, { at: [s * (W / 2 - 0.1), yl, HZ], jitter: false });
    });
    b.box(W, 0.85, 0.3, wash, { at: [0, yl, HZ - D / 2 + 0.1], jitter: false });

    // ---- the tall middle: cornice, balustrade in front, the roof terrace
    b.box(CW + 0.3, 0.35, CD + 0.3, trim, { at: [0, F + HIGH, HZ], jitter: false });
    b.box(CW + 1.0, 0.18, CD + 1.0, tint(trim, -0.03), { at: [0, F + HIGH + 0.35, HZ], jitter: false });
    const yh = F + HIGH + 0.53;
    b.box(CW, 0.05, CD, terrace, { at: [0, yh, HZ], jitter: false });
    for (const z of [HZ + CD / 2 - 0.1, HZ - CD / 2 + 0.1]) b.sym((s) => b.box(0.5, 1.0, 0.5, trim, { at: [s * (CW / 2 - 0.15), yh, z], jitter: false }));
    balustrade(b, -CW / 2 + 0.4, HZ + CD / 2 - 0.1, CW / 2 - 0.4, HZ + CD / 2 - 0.1, yh, trim);
    b.sym((s) => b.box(0.28, 0.8, CD - 0.7, wash, { at: [s * (CW / 2 - 0.1), yh, HZ], jitter: false }));
    b.box(CW - 0.7, 0.8, 0.28, wash, { at: [0, yh, HZ - CD / 2 + 0.1], jitter: false });
    charpoy(b, [m * 3.6, yh + 0.05, HZ + 1.5], 0.1);
    // the stair up the back of the tall rooms, from the lower roof
    b.stairs(1.2, HIGH - LOW - 0.1, 4.2, 9, P.dholpurBeige, { at: [m * 5.2, yl, HZ - CD / 2 - 0.7], rotY: m * Math.PI / 2 });
    b.stairs(1.2, yl, 6.4, 12, P.dholpurBeige, { at: [m * 6.4, 0, HZ - D / 2 - 0.95], rotY: m * Math.PI / 2 });

    // ---- the portico over the drive: pairs of columns in front, single ones behind
    const PH = LOW;
    b.sym((s) => {
      for (const x of [3.3, 4.35]) tuscan(b, 0.33, PH + F - 0.35, trim, [s * x, 0.35, ZP]);
      b.box(2.2, 0.35, 1.05, P.dholpurBeige, { at: [s * 3.82, 0, ZP], jitter: false });
      tuscan(b, 0.33, PH, trim, [s * 3.82, F, ZF0 - 0.3]);
      b.collider(1.8, 0.8, { at: [s * 3.82, 0, ZP] });
    });
    const pz = (ZP + ZF0) / 2 + 0.05, pd = ZP - ZF0 + 0.9;
    b.box(9.5, 0.55, pd, trim, { at: [0, F + LOW, pz], jitter: false });
    b.box(10.3, 0.18, pd + 0.8, tint(trim, -0.03), { at: [0, F + LOW + 0.55, pz], jitter: false });
    b.box(9.4, 0.05, pd, terrace, { at: [0, yl, pz], jitter: false });
    b.sym((s) => {
      b.box(0.55, 1.0, 0.55, trim, { at: [s * 4.45, yl, ZP + 0.1], jitter: false });
      balustrade(b, s * 4.45, ZF0, s * 4.45, ZP - 0.2, yl, trim);
    });
    balustrade(b, -4.15, ZP + 0.1, 4.15, ZP + 0.1, yl, trim);
    b.stairs(5.6, F, 1.2, 5, P.dholpurBeige, { at: [0, 0, ZF0 + 0.85] });

    // ---- doors and windows
    const zc = HZ + CD / 2, zb = HZ - CD / 2;
    const doors: Pane[] = [
      { x: 0, y: F, z: zc, w: 1.9, h: 3.3, f: '+z' },
      ...[-6.4, -3.6, 3.6, 6.4].map((x) => ({ x, y: F, z: zc, w: 1.3, h: 3.0, f: '+z' as const })),
      ...[-6.6, -3.6, 0, 3.6].map((x) => ({ x, y: F, z: zb, w: 1.2, h: 2.8, f: '-z' as const })),
      ...[-3.4, 1.2].flatMap((z) => [{ x: CW / 2, y: F, z: HZ + z, w: 1.2, h: 2.8, f: '+x' as const }, { x: -CW / 2, y: F, z: HZ + z, w: 1.2, h: 2.8, f: '-x' as const }]),
    ];
    const wins: Pane[] = [];
    for (const s of [-1, 1] as const) {
      const f = s > 0 ? '+x' : '-x';
      wins.push({ x: s * (W - cx) / 2, y: F + 1.1, z: ZF0, w: 1.3, h: 2.3, f: '+z' });
      wins.push({ x: s * W / 2, y: F + 1.1, z: HZ + (D - cz) / 2, w: 1.2, h: 2.3, f });
      wins.push({ x: s * W / 2, y: F + 1.6, z: HZ - (D - cz - 1.2) / 2, w: 0.9, h: 1.5, f });
      wins.push({ x: s * (W - cx) / 2, y: F, z: HZ - D / 2, w: 0.95, h: 2.2, f: '-z' });
    }
    openings(b, [...doors, ...wins], { frame: trim, leaf, mullion: true });
    const cl: Pane[] = [];
    for (const x of [-7.2, -4.5, -1.6, 1.6, 4.5, 7.2]) cl.push({ x, y: F + HIGH - 1.45, z: zc, w: 1.0, h: 0.85, f: '+z' }, { x, y: F + HIGH - 1.45, z: zb, w: 1.0, h: 0.85, f: '-z' });
    for (const z of [-4, 0, 4]) cl.push({ x: CW / 2, y: F + HIGH - 1.45, z: HZ + z, w: 1.0, h: 0.85, f: '+x' }, { x: -CW / 2, y: F + HIGH - 1.45, z: HZ + z, w: 1.0, h: 0.85, f: '-x' });
    openings(b, cl, { frame: trim, border: 0.1 });

    // ---- comforts of the veranda, and lamps
    longChair(b, [-6.6, F, zc + 2.0], 0.15);
    pots(b, [[-3.4, F, ZF0 + 0.05], [3.4, F, ZF0 + 0.05]].map(([x, y, z]) => [x!, y!, z!]), P.sindoor);
    b.box(0.34, 0.5, 0.34, P.windowLit, { at: [0, F + LOW - 0.95, 11.6], jitter: false });
    b.beam([0, F + LOW - 0.45, 11.6], [0, F + LOW, 11.6], 0.04, 0.04, P.iron, { jitter: false });
    b.light([0, 0.1, 11.6], 5, 0xffbe70);

    // ---- behind the house
    const k = { roof: 'flat' as const, wall: P.limewashOld, roofColor: P.khaprail, door: P.doorGreen };
    cookhouse(b, [-m * 6, 0, -18.6], k);
    lines(b, 5, [m * -8.4, 0, -29], k);
    lines(b, 5, [m * 7.4, 0, -29], k);
    well(b, [-m * 13.5, 0, -17.5], P.lakhauri, P.bark);

    // ---- the carriage house and the punkah, and what replaced them
    if (!y1930) {
      stable(b, 5, [m * 23, 0, -19], { ...k, rotY: -m * Math.PI / 2 });
      tonga(b, [m * 4.6, 0.1, L.moon ? 12.9 : 11.9], m * (Math.PI / 2 + 0.25), { color: P.doorBlack, hood: P.black });
      const T = new Bag();
      T.box(-3.6, -2.2, F, F + 0.06, HZ - D / 2 + 1.2, HZ - D / 2 + 2.6);
      b.loose(() => T.add(b, P.norenIndigo));
      b.beam([-2.6, F + 2.9, zb + 0.05], [-2.9, F + 0.5, HZ - D / 2 + 1.9], 0.09, 0.09, P.reed, { jitter: false });
      panes(b, [{ x: -2.6, y: F + 2.75, z: zb, w: 0.32, h: 0.32, f: '-z' }], 0x2c2824, 0.05);
    } else {
      stable(b, 5, [m * 23, 0, -19], { ...k, rotY: -m * Math.PI / 2 });
      car(b, 'thirties', P.doorBlue, [m * 5.8, 0.1, 12.2], m * (Math.PI / 2 + 0.3));
      // doors on two of the stalls: the garage
      for (const z of [-24, -21.5]) panes(b, [{ x: m * 21, y: 0, z, w: 2.2, h: 2.5, f: m > 0 ? '-x' : '+x' }], P.doorGreen, 0.05);
      const px = -m * 25.5;
      for (const z of [30, 6, -16]) {
        b.cyl(0.11, 7, P.oakSilver, { at: [px, 0, z], segs: 5, rTop: 0.08, jitter: false });
        b.box(1.1, 0.1, 0.1, P.oakSilver, { at: [px, 6.5, z], jitter: false });
      }
      for (const [z0, z1] of [[30, 6], [6, -16]] as const) b.sym((s) => b.beam([px + s * 0.45, 6.62, z0], [px + s * 0.45, 6.62, z1], 0.035, 0.035, P.black, { jitter: false }));
      b.beam([px, 6.62, 6], [-m * W / 2, yl + 0.6, 2], 0.035, 0.035, P.black, { jitter: false });
      b.light([0, F, 9], 7, 0xffd9a0);
    }
  },
};
