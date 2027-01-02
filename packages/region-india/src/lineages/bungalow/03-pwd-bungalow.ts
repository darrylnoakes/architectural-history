import { P, car, mix, roofTank, tint, tonga, type BuildingDef } from '@ah/kit';
import {
  Bag, acUnit, arches, cookhouse, grounds, layout, lines, loft, longChair, lowWall, openings, panes, piers, pots, prism, stable, trees, well, type Pane,
} from './shared';

/* Rooms 17 x 11 m in the middle, an arcaded veranda 3.3 m deep on three sides, bathrooms at the back corners. */
const HZ = -1;
const F = 0.75;
const CW = 17.4, CD = 11;
const V = 3.3;
const W = CW + 2 * V, D = CD + 2 * V;
const VH = 3.7; // the arcade
const WALL = 5.7;
const ZV = HZ + D / 2;

export const pwdBungalow: BuildingDef = {
  id: 'pwd-bungalow',
  name: 'Public works bungalow',
  style: 'Public Works Department',
  date: '1878',
  summary:
    'The house of a district officer after the Crown took over from the Company in 1858, built from a standard drawing by the engineers of the Public Works Department (PWD). It is a machine for keeping one family cool, and it makes no pretence of being anything else: bare red brick, round arches, a big roof with vents along its ridge. Growse, the collector here in the 1870s, complained of its “standard plans and other stereotyped conventionalities” and thought that Indian builders, left to themselves, would do better for less. ' +
    'The officer was British, posted here for two or three years; Indians came into these posts slowly, and in numbers only after the First World War. Behind the house lived the people who ran it. The sweeper, whose caste was held to be untouchable, came and went by the outside doors of the bathrooms and was not to be seen in the rooms.',
  materials: ['machine-pressed or slop-moulded red brick, left bare', 'sandstone or plaster trim', 'clay tiles or iron sheet on timber trusses', 'glazed doors with wire gauze', 'terracotta pots'],
  lookFor: [
    { label: 'Arcaded veranda', note: 'Round arches on square brick piers. It serves as porch, corridor, office and waiting room.', at: [-6.8, 3.0, 9.1] },
    { label: 'Two roofs', note: 'A steep one over the rooms and a lower one over the veranda, with a strip of wall between them for small high windows.', at: [6.4, 5.4, 5.4] },
    { label: 'Ridge vent', note: 'A little raised roof along the top lets the hot air out of the space above the ceiling.', at: [2.5, 11.3, -1] },
    { label: 'Bathroom doors', note: 'There were no drains. Each bathroom had a tin tub, a wooden commode, and its own door to the yard for the water carrier and the sweeper.', at: [-10.4, 2.6, -10.3] },
    { label: 'Chimneys', note: 'January nights here average about 7 degrees and now and then touch freezing, and the rooms had coal or wood fires.', at: [-5.2, 11.0, -3.4] },
  ],
  modelledOn:
    'Generic: an officer’s bungalow of the 1870s to the 1900s on the standard plans of the Public Works Department. Many still stand in the civil lines and cantonments of north India, a good part of them as the houses of judges, collectors and officers of the army',
  influences: ['bungalow-out'],
  revisions: [
    { year: 1912, note: 'Enlarged for a judge or a civil surgeon: a porte-cochere for his carriage, soon for his car, and a bow window to the drawing room.' },
    { year: 1958, note: 'The officer is Indian now, and the name-board says so. An Ambassador stands in the porch, and half the lawn is under cauliflower and wheat.' },
    { year: 1998, note: 'Still a government house. The well is closed, a black plastic tank stands on the back roof, air conditioners hang in the windows and the wall is topped with wire.' },
  ],
  build(b) {
    const L = layout(b);
    const m = L.m;
    const y1912 = b.since(1912), y1958 = b.since(1958), y1998 = b.since(1998);
    const brick = b.pick([P.rajBrick, tint(P.rajBrick, 0.03), mix(P.rajBrick, P.brickRed, 0.6)]);
    const roofKind = b.variant === 0 ? 0 : Math.floor(b.rand() * 4) % 4;
    const roof = [P.khaprail, P.tinRoofRed, tint(P.khaprail, 0.05), P.giSheet][roofKind]!;
    const iron = roofKind % 2 === 1;
    const trim = b.pick([P.buffSandstone, P.limewashOld]);
    const arched = b.variant === 0 || b.chance(0.7);
    const wood = b.pick([P.doorGreen, P.white, P.shutterGreen]);
    const garden = P.limewashOld;

    lowWall(b, L, garden, tint(garden, 0.05));
    piers(b, L, P.chunam, P.limewashOld);
    grounds(b, L, { lawn: P.grass, drive: mix(P.lakhauri, P.sand, 0.4), bed: P.soil });
    trees(b, L);

    // ---- plinth and core
    b.box(W + 0.5, F, D + 0.5, tint(brick, -0.04), { at: [0, 0, HZ] });
    b.box(W + 0.62, 0.14, D + 0.62, trim, { at: [0, F - 0.12, HZ], jitter: false });
    b.deck(W + 0.5, D + 0.5, F, { at: [0, 0, HZ] });
    b.box(CW, WALL, CD, brick, { at: [0, F, HZ] });
    b.box(CW + 0.16, 0.2, CD + 0.16, trim, { at: [0, F + WALL - 0.55, HZ], jitter: false });
    b.collider(CW, CD, { at: [0, 0, HZ] });

    // ---- the arcade on three sides, bathrooms at the back corners, a plain back veranda between
    const bath = 4.6;
    const t = 0.45;
    const arcade = (len: number, n: number, at: [number, number, number], rotY = 0) =>
      arches(b, len, VH, n, brick, { at, rotY, open: arched ? 2.1 : 2.4, openH: arched ? 3.05 : 2.95, t, flat: !arched });
    arcade(W, 7, [0, F, ZV - t / 2]);
    const sl = D - bath - t;
    b.sym((s) => arcade(sl, 4, [s * (W / 2 - t / 2), F, ZV - t - sl / 2], Math.PI / 2));
    b.sym((s) => {
      const x = s * (W / 2 - 2.6);
      b.box(5.2, VH, bath, brick, { at: [x, F, HZ - D / 2 + bath / 2] });
      b.collider(5.2, bath, { at: [x, 0, HZ - D / 2 + bath / 2] });
    });
    for (const x of [-3.4, 0, 3.4]) b.box(0.45, VH, 0.45, brick, { at: [x, F, HZ - D / 2 + 0.3], jitter: false });
    // imposts: a pale line at the spring of the arches
    const T = new Bag();
    for (let i = 0; i <= 7; i++) { const x = -W / 2 + (W * i) / 7; T.box(Math.max(-W / 2, x - 0.62), Math.min(W / 2, x + 0.62), F + (arched ? 1.95 : 2.45), F + (arched ? 2.1 : 2.6), ZV - 0.02, ZV + 0.05); }
    T.add(b, trim);

    // ---- roofs: the skirt over the veranda, then the hip with its vent
    const ev = F + VH;
    loft(b, [[W / 2 - 0.1, D / 2 - 0.1, ev], [W / 2 + 0.6, D / 2 + 0.6, ev - 0.2], [W / 2 + 0.6, D / 2 + 0.6, ev - 0.05], [CW / 2, CD / 2, ev + 1.05]], roof, [0, 0, HZ]);
    const y0 = F + WALL, RH = 4.0, rl = (CW - CD) / 2 + 0.9;
    loft(b, [[CW / 2 - 0.1, CD / 2 - 0.1, y0], [CW / 2 + 0.7, CD / 2 + 0.7, y0 - 0.3], [CW / 2 + 0.7, CD / 2 + 0.7, y0 - 0.14], [rl, 0.05, y0 + RH]], tint(roof, 0.015), [0, 0, HZ]);
    const hipC = iron ? tint(roof, -0.06) : tint(roof, 0.07);
    b.sym((s) => b.sym((q) => {
      b.beam([s * (CW / 2 + 0.7), y0 - 0.1, HZ + q * (CD / 2 + 0.7)], [s * rl, y0 + RH, HZ], 0.22, 0.14, hipC, { jitter: false });
      b.beam([s * (W / 2 + 0.6), ev, HZ + q * (D / 2 + 0.6)], [s * CW / 2, ev + 1.07, HZ + q * CD / 2], 0.2, 0.12, hipC, { jitter: false });
    }));
    // lines across the slopes: laps of tile or sheet
    const lap = new Bag();
    for (const k of [0.25, 0.5, 0.75]) {
      const hw = CW / 2 + 0.7 + (rl - CW / 2 - 0.7) * k, hd = (CD / 2 + 0.7) * (1 - k), y = y0 - 0.14 + (RH + 0.14) * k;
      for (const s of [-1, 1]) lap.quad([-hw, y + 0.03, HZ + s * (hd + 0.05)], [hw, y + 0.03, HZ + s * (hd + 0.05)], [hw, y - 0.09, HZ + s * (hd + 0.14)], [-hw, y - 0.09, HZ + s * (hd + 0.14)]);
    }
    lap.add(b, tint(roof, -0.07));
    b.box(rl * 1.7, 0.5, 0.7, wood, { at: [0, y0 + RH - 0.28, HZ], jitter: false });
    b.gable(rl * 1.7, 0.7, 0.45, roof, { at: [0, y0 + RH + 0.22, HZ], overhang: 0.3, thick: 0.1, jitter: false });
    for (const [x, z] of [[-5.2, -2.6], [5.2, -2.6], [m * 5.2, 2.6]] as const) b.chimney(0.85, 3.6, 0.6, brick, { at: [x, y0 + 1.1, HZ + z], pots: 2 });

    // ---- doors, high windows, bathroom doors
    const zc = HZ + CD / 2, zb = HZ - CD / 2;
    const doors: Pane[] = [
      ...[-6.9, -3.45, 0, 3.45, 6.9].map((x) => ({ x, y: F, z: zc, w: x === 0 ? 1.6 : 1.2, h: 2.65, f: '+z' as const })),
      ...[-3, 0, 3].map((x) => ({ x, y: F, z: zb, w: 1.15, h: 2.5, f: '-z' as const })),
      ...[-1.2, 2.6].flatMap((z) => [{ x: CW / 2, y: F, z: HZ + z, w: 1.15, h: 2.5, f: '+x' as const }, { x: -CW / 2, y: F, z: HZ + z, w: 1.15, h: 2.5, f: '-x' as const }]),
    ];
    openings(b, doors, { frame: wood, mullion: true, border: 0.14 });
    const hi: Pane[] = [];
    for (const x of [-6.9, -3.45, 0, 3.45, 6.9]) hi.push({ x, y: ev + 1.0 - 0.45 + 0.42, z: zc, w: 0.9, h: 0.38, f: '+z' }, { x, y: ev + 0.97, z: zb, w: 0.9, h: 0.38, f: '-z' });
    panes(b, hi, P.windowDark, 0.05);
    b.sym((s) => {
      const x = s * (W / 2 - 1.6), z = HZ - D / 2;
      panes(b, [{ x, y: F, z, w: 0.85, h: 2.0, f: '-z' }], wood, 0.05);
      openings(b, [{ x: s * (W / 2 - 3.9), y: F + 1.8, z, w: 0.8, h: 0.8, f: '-z' }, { x: s * W / 2, y: F + 1.5, z: HZ - D / 2 + bath / 2, w: 0.9, h: 1.2, f: s > 0 ? '+x' : '-x' }], { frame: trim });
      b.stairs(1.2, F, 0.9, 3, tint(brick, 0.04), { at: [x, 0, z - 0.7], rotY: Math.PI });
    });
    b.stairs(4.4, F, 1.1, 4, trim, { at: [0, 0, ZV + 0.75] });

    // ---- the garden: pots of cannas, a flagstaff, the tennis lawn
    const potX = [-9.6, -6.4, -3.2, 3.2, 6.4, 9.6];
    pots(b, potX.map((x) => [x, 0, ZV + 0.75] as [number, number, number]), P.sindoor);
    longChair(b, [-5.2, F, zc + 1.9], 0.1);
    longChair(b, [5.1, F, zc + 1.8], -0.2);
    b.cyl(0.08, 8.5, P.white, { at: [-m * 8.5, 0, L.moon ? 30 : 32.5], rTop: 0.05, segs: 6, jitter: false });

    // ---- behind
    const k = { roof: 'flat' as const, wall: P.limewashOld, roofColor: P.khaprail, door: P.doorGreen };
    cookhouse(b, [-m * 6, 0, -18.6], { roof: 'tile', wall: brick, roofColor: roof, door: P.doorGreen });
    lines(b, 5, [m * -8.4, 0, -29], k);
    lines(b, 5, [m * 7.4, 0, -29], k);
    stable(b, 4, [m * 23, 0, -19], { roof: 'tile', wall: brick, roofColor: roof, rotY: -m * Math.PI / 2, horses: y1912 ? 0 : 2 });
    if (!y1998) well(b, [-m * 13.5, 0, -17.5], P.lakhauri, P.bark);

    // ---- what the revisions change
    const tx = -m * 20.3, tz = 12.5; // the tennis lawn, to one side
    if (!y1958) {
      b.box(11.6, 0.05, 25, tint(P.grass, 0.03), { at: [tx, 0.05, tz], jitter: false });
      const N = new Bag();
      const ln = (x0: number, x1: number, z0: number, z1: number) => N.quad([tx + x0, 0.13, tz + z0], [tx + x1, 0.13, tz + z0], [tx + x1, 0.13, tz + z1], [tx + x0, 0.13, tz + z1]);
      for (const x of [-4.1, 4.1]) ln(x - 0.07, x + 0.07, -11.9, 11.9);
      for (const z of [-11.9, -6.4, 6.4, 11.9]) ln(-4.1, 4.1, z - 0.07, z + 0.07);
      ln(-0.07, 0.07, -6.4, 6.4);
      N.add(b, P.white);
      b.loose(() => b.sym((s) => b.box(0.08, 1.1, 0.08, P.bark, { at: [tx + s * 4.9, 0, tz], jitter: false })));
      const net = new Bag();
      net.quad([tx - 4.9, 0.95, tz], [tx + 4.9, 0.95, tz], [tx + 4.9, 1.05, tz], [tx - 4.9, 1.05, tz]);
      for (let i = 0; i <= 14; i++) { const x = tx - 4.9 + (9.8 * i) / 14; net.quad([x - 0.02, 0.1, tz], [x + 0.02, 0.1, tz], [x + 0.02, 1, tz], [x - 0.02, 1, tz]); }
      for (const y of [0.35, 0.65]) net.quad([tx - 4.9, y, tz], [tx + 4.9, y, tz], [tx + 4.9, y + 0.03, tz], [tx - 4.9, y + 0.03, tz]);
      b.loose(() => net.add(b, P.white));
    } else {
      b.box(11.6, 0.1, 25, P.soil, { at: [tx, 0.03, tz], jitter: false });
      const R = new Bag(), R2 = new Bag();
      for (let i = 0; i < 9; i++) (i % 3 === 2 ? R2 : R).box(tx - 5.3 + i * 1.2, tx - 4.6 + i * 1.2, 0.1, i % 3 === 2 ? 0.75 : 0.42, tz - 12, tz + 12);
      b.lasting(() => {
        R.add(b, P.leaf);
        R2.add(b, P.wheatGreen);
      });
    }
    if (y1912) {
      const Z1 = 13.8;
      b.group({ at: [0, 0, Z1] }, () => arches(b, 7.2, 4.6, 1, brick, { at: [0, 0, 0], open: 4.2, openH: 3.9, t: 0.6 }));
      b.sym((s) => arches(b, Z1 - ZV - 0.3, 4.6, 1, brick, { at: [s * 3.3, 0, (Z1 + ZV) / 2], rotY: Math.PI / 2, open: 3.5, openH: 3.75, t: 0.6, flat: true }));
      b.box(7.8, 0.3, Z1 - ZV + 0.7, trim, { at: [0, 4.6, (Z1 + ZV) / 2 + 0.05], jitter: false });
      b.box(7.2, 0.7, Z1 - ZV + 0.3, brick, { at: [0, 4.9, (Z1 + ZV) / 2], jitter: false });
      b.box(7.5, 0.14, Z1 - ZV + 0.55, trim, { at: [0, 5.6, (Z1 + ZV) / 2 + 0.02], jitter: false });
      b.sym((s) => b.collider(0.9, 0.9, { at: [s * 3.2, 0, Z1] }));
      // the bow window, thrown out from the end bay of the front veranda
      const bx = m * (W / 2 - 2.6), pts: [number, number][] = [[-2.4, -0.1], [2.4, -0.1], [2.1, 1.1], [1.1, 1.9], [-1.1, 1.9], [-2.1, 1.1]];
      prism(b, pts.map(([x, z]) => [bx + x, ZV + z]), 0, F + VH - 0.35, brick);
      prism(b, pts.map(([x, z]) => [bx + x * 1.1, ZV + z * 1.1]), F + VH - 0.35, 0.22, trim);
      const g = new Bag();
      const f: [number, number][] = [[2.13, 1.15], [1.12, 1.95], [-1.12, 1.95], [-2.13, 1.15]];
      for (let i = 0; i < 3; i++) {
        const [a, c] = [f[i]!, f[i + 1]!];
        const at = (k: number, y: number): [number, number, number] => [bx + a[0] + (c[0] - a[0]) * k, y, ZV + a[1] + (c[1] - a[1]) * k + 0.03];
        for (const [u, v] of i === 1 ? [[0.08, 0.47], [0.53, 0.92]] : [[0.14, 0.86]]) g.quad(at(u!, F + 0.8), at(v!, F + 0.8), at(v!, F + 2.7), at(u!, F + 2.7));
      }
      g.add(b, P.windowDark);
    }
    if (!y1912) tonga(b, [m * 5, 0.1, L.moon ? 12.9 : 12], m * (Math.PI / 2 + 0.25), { color: P.doorGreen });
    else if (!y1958) car(b, 'thirties', P.doorBlack, [m * 7.2, 0.1, 12.8], m * (Math.PI / 2 + 0.35));
    else car(b, 'sixties', P.white, [m * 1.2, 0.1, 11.6], m * Math.PI / 2);
    if (y1958) {
      const gx = L.gates[0]! + 4.4;
      b.box(1.9, 1.0, 0.1, P.white, { at: [gx, 1.4, 35.35], jitter: false });
      panes(b, [0.2, 0.45, 0.68].map((y, i) => ({ x: gx, y: 1.4 + y, z: 35.4, w: i === 2 ? 1.0 : 1.5, h: 0.1, f: '+z' as const })), P.black, 0.02);
    }
    // kerosene lamps, then electric ones
    const lit = y1958 ? 0xffe6bf : 0xffc070;
    for (const x of [-3.4, 3.4]) {
      b.box(0.24, 0.34, 0.24, P.windowLit, { at: [x, F + 2.6, zc + 1.7], jitter: false });
      b.light([x, F, zc + 2.6], y1958 ? 5 : 3.6, lit);
    }
    if (y1998) {
      roofTank(b, [-m * (W / 2 - 2.4), ev - 0.1, HZ - D / 2 + 2.2], { r: 0.75, stand: 1.0 });
      for (const [x, f] of [[-CW / 2, '-x'], [CW / 2, '+x']] as const) acUnit(b, x, F + 3.0, HZ + 2.6, f);
      acUnit(b, -3, F + 3.0, zb, '-z');
      const wire = new Bag();
      for (const s of [-1, 1]) for (const y of [1.5, 1.72]) wire.box(s * 27.4 - 0.02, s * 27.4 + 0.02, y, y + 0.03, -35.2, 35.2);
      for (const y of [1.5, 1.72]) wire.box(-27.4, 27.4, y, y + 0.03, -35.22, -35.18);
      for (const s of [-1, 1]) for (let i = 0; i <= 10; i++) wire.box(s * 27.4 - 0.04, s * 27.4 + 0.04, 1.2, 1.85, -35 + i * 7 - 0.04, -35 + i * 7 + 0.04, false);
      wire.add(b, P.steel);
      b.cyl(1.55, 0.3, P.rccGrey, { at: [-m * 13.5, 0, -17.5], segs: 12, jitter: false });
    }
  },
};
