import { P, autoRickshaw, mix, neem, tint, tonga, type BuildingDef } from '@ah/kit';
import { compound, deskAndBench, indianFlag, panes, tinShed, writersMat, yard, EARTH, type Pane } from './shared';

/* A 60 m front: a taller middle, two wings of six bays in two storeys, two end pavilions. The original
 * building is the same in every year; the porch, the counters and the cabins are drawn last. */
const B = 2.9; // a bay of the arcade
const N = 6;
const MW = 13; // the middle block
const EW = 6.2; // the end pavilions
const X1 = MW / 2; // where a wing starts
const X2 = X1 + B * N; // and ends
const X3 = X2 + EW; // 30.1
const ZF = 0; // the arcade
const ZR = -3.2; // the rooms behind it
const Z0 = -12.6; // the back wall
const PL = 0.8;
const F1 = 4.7;
const F2 = 4.1;
const EAVE = PL + F1 + F2;

export const districtCourts: BuildingDef = {
  id: 'district-courts',
  name: 'District courts',
  style: 'Public works department, early Raj',
  date: '1861',
  summary:
    'After the rising of 1857 the Crown took over from the Company, and the district’s courts and offices were rebuilt larger and stronger, the work finished in 1861. Red brick shows on the outside now, laid by the new public works department to plans that would serve in any station: a long symmetrical front, arcades on two floors for shade, a taller middle and an end pavilion at each side. ' +
    'The treasury stands apart behind, in a wall with loopholes for muskets. ' +
    'At Mathura itself the new offices went up on another site, a mound beside the Agra road, where the men who dug the foundations in 1860 came on the pillars and statues of Buddhist monasteries of the Kushan age.',
  materials: ['fired brick in lime', 'plaster bands and arches', 'country tile', 'flat lime terraces', 'timber doors and shutters'],
  lookFor: [
    { label: 'Two tiers of arches', note: 'A veranda below and another above, along the whole front. It is a corridor, a waiting room and a sunshade in one.', at: [-13.5, 7.2, 0.3] },
    { label: 'Taller middle block', note: 'The chief court is behind the big arches in the middle, under its own tiled roof.', at: [3.6, 12.4, 1.3] },
    { label: 'End pavilions', note: 'Projecting blocks with hipped roofs stop the long front at both ends, a habit of European palaces that came down to offices and barracks.', at: [-27, 11.4, 1.0] },
    { label: 'Loopholed treasury', note: 'Behind the courts, a strong room in a walled yard with narrow slits to fire through. The guard of 1857 had not been forgotten.', at: [16, 2.2, -14.65] },
    { label: 'Petition writers and lawyers', note: 'The business of a court goes on outdoors: benches and tables under tin sheds and neem trees, where papers are written and clients found.', at: [-20.5, 2.6, 13] },
  ],
  modelledOn:
    'The type of the district court-house in the North-Western Provinces, not a portrait of the one at Mathura, whose first form has not been checked. The dates, the new site and the finds of 1860 are from F. S. Growse, Mathura: A District Memoir (third edition 1883), who names the court-house among the few buildings in the town in which the department had a hand, and did not admire them',
  influences: ['company-classical'],
  revisions: [
    { year: 1905, note: 'About 1905 a porch of carved buff sandstone in the town’s own manner is added to the middle, with a clock above it: a fashion for Indian ornament on government buildings that had been fought for in this town in the 1870s. The porch is typical, not a record of a real one.' },
    { year: 1952, note: 'The republic keeps the building. The state emblem, taken from the lion capital of Ashoka’s pillar at Sarnath, goes up on the middle block and the national flag flies in front. After the landlords’ estates are abolished in 1952, a row of counters is opened where former tenants come for their new land papers.' },
    { year: 2000, note: 'By about 2000 the yard has filled with the lawyers’ own chambers: rows of small concrete cabins, each with a steel shutter.' },
  ],
  build(b) {
    const brick = b.pick([P.rajBrick, tint(P.rajBrick, 0.02)]);
    const band = P.dholpurBeige;
    const tile = tint(P.khaprail, 0.02);
    const dark = P.windowDark;
    const inner = mix(P.pwdYellow, P.limewash, 0.55);
    const wood = P.doorGreen;

    // ---- plinth, rooms and roofs of the wings
    b.box(X3 * 2 + 0.8, PL, ZF - Z0 + 1.0, tint(brick, -0.05), { at: [0, 0, (ZF + Z0) / 2] });
    b.box(X3 * 2 + 0.9, 0.14, ZF - Z0 + 1.1, band, { at: [0, PL - 0.12, (ZF + Z0) / 2] });
    b.deck(X3 * 2, ZF - Z0 + 1, PL, { at: [0, 0, (ZF + Z0) / 2] });
    b.sym((s) => {
      const x = s * (X1 + X2) / 2;
      const w = X2 - X1;
      b.box(w, F1 + F2, ZR - Z0, brick, { at: [x, PL, (Z0 + ZR) / 2] });
      b.box(w, F1 + F2, 0.06, inner, { at: [x, PL, ZR + 0.03], jitter: false });
      b.collider(w, ZR - Z0, { at: [x, 0, (Z0 + ZR) / 2] });
      // two tiers of round arches
      b.archWall(w, F1 - 0.2, 0.55, brick, { at: [x, PL, ZF], openings: N, openW: 2.05, openH: 3.7, shape: 'round' });
      b.archWall(w, F2 - 0.1, 0.5, brick, { at: [x, PL + F1, ZF], openings: N, openW: 2.05, openH: 3.15, shape: 'round' });
      b.box(w, 0.3, ZF - ZR + 0.5, band, { at: [x, PL + F1 - 0.25, (ZF + ZR) / 2 + 0.1] });
      b.box(w, 0.75, 0.12, band, { at: [x, PL + F1, ZF - 0.05] }); // parapet of the upper veranda
      for (const [y, h] of [[PL + 2.55, 0.14], [PL + F1 + 2.0, 0.12]] as const) {
        // impost bands on the piers
        for (let i = 0; i <= N; i++) b.box(0.95, h, 0.66, band, { at: [s * (X1 + i * B), y, ZF] });
      }
      // cornice and a low tiled roof over the wing
      b.box(w + 0.2, 0.3, ZF - Z0 + 0.8, band, { at: [x, EAVE - 0.1, (ZF + Z0) / 2] });
      b.gable(w + 0.4, ZF - Z0 + 0.4, 2.5, tile, { at: [x, EAVE + 0.2, (ZF + Z0) / 2], overhang: 0.35, thick: 0.14, wall: brick });
    });

    // ---- the middle block, a storey of attic higher, a metre forward
    const MZ = ZF + 1.0;
    const MT = EAVE + 2.4;
    b.box(MW, MT - PL, ZR - Z0 + 0.6, brick, { at: [0, PL, (Z0 + ZR) / 2 - 0.3] });
    b.collider(MW, ZR - Z0, { at: [0, 0, (Z0 + ZR) / 2] });
    b.sym((s) => b.box(0.6, MT - PL, MZ - ZR, brick, { at: [s * (MW / 2 - 0.3), PL, (MZ + ZR) / 2] }));
    b.archWall(MW, F1, 0.7, brick, { at: [0, PL, MZ], openings: 3, openW: 2.9, openH: 4.1, shape: 'round' });
    b.archWall(MW, F2 + 2.4, 0.7, brick, { at: [0, PL + F1, MZ], openings: 3, openW: 2.7, openH: 4.4, shape: 'round' });
    b.box(MW - 1.2, 0.3, MZ - ZR, band, { at: [0, PL + F1 - 0.2, (MZ + ZR) / 2] });
    b.box(MW - 1.2, F1 + F2 + 2.2, 0.06, inner, { at: [0, PL, ZR + 0.04], jitter: false });
    b.box(MW + 0.16, 0.34, 0.86, band, { at: [0, PL + F1 - 0.14, MZ] });
    b.box(MW - 1, 0.8, 0.14, band, { at: [0, PL + F1 + 0.2, MZ - 0.1] });
    b.box(MW + 0.6, 0.4, MZ - Z0 + 0.9, band, { at: [0, MT, (MZ + Z0) / 2 - 0.1] });
    b.hip(MW, MZ - Z0, 3.0, tile, { at: [0, MT + 0.4, (MZ + Z0) / 2 - 0.1], overhang: 0.5 });
    b.sym((s) => b.box(0.7, MT - PL, 0.16, band, { at: [s * (MW / 2 - 0.35), PL, MZ + 0.38] }));
    b.stairs(8.4, PL, 1.8, 5, band, { at: [0, 0, MZ + 1.4] });

    // ---- the end pavilions
    b.sym((s) => {
      const x = s * (X2 + EW / 2);
      const z1 = ZF + 0.7;
      const h = F1 + F2 + 0.9;
      b.box(EW, h, z1 - Z0, brick, { at: [x, PL, (z1 + Z0) / 2] });
      b.box(EW + 0.5, 0.35, z1 - Z0 + 0.5, band, { at: [x, PL + h, (z1 + Z0) / 2] });
      b.box(EW + 0.12, 0.26, z1 - Z0 + 0.12, band, { at: [x, PL + F1 - 0.2, (z1 + Z0) / 2] });
      b.hip(EW, z1 - Z0, 2.6, tile, { at: [x, PL + h + 0.35, (z1 + Z0) / 2], overhang: 0.45 });
      for (const u of [-1, 1]) b.box(0.5, h, 0.14, band, { at: [x + u * (EW / 2 - 0.25), PL, z1 + 0.03] });
      b.collider(EW, z1 - Z0, { at: [x, 0, (z1 + Z0) / 2] });
      for (const [y, hh] of [[PL + 0.8, 2.9], [PL + F1 + 0.6, 2.6]] as const) {
        b.panel(2.4, hh + 0.3, band, { at: [x, y - 0.15, z1], shape: 'round', depth: 0.05 });
        b.panel(1.9, hh, dark, { at: [x, y, z1], shape: 'round', depth: 0.08 });
        b.box(0.1, hh, 0.05, wood, { at: [x, y, z1 + 0.08] });
        b.box(1.9, 0.1, 0.05, wood, { at: [x, y + hh * 0.55, z1 + 0.08] });
      }
    });

    // ---- doors behind the arcades, windows at the back and the ends
    const fr: Pane[] = [], gl: Pane[] = [], sh: Pane[] = [];
    const win = (x: number, y: number, z: number, w: number, h: number, f: Pane['f'], shutters = true) => {
      const along = f === '+z' || f === '-z';
      fr.push({ x, y: y - 0.12, z, w: w + 0.4, h: h + 0.34, f });
      gl.push({ x, y, z, w, h, f });
      if (shutters) for (const s of [-1, 1]) sh.push({ x: along ? x + s * w * 0.8 : x, y, z: along ? z : z + s * w * 0.8, w: w * 0.46, h, f });
    };
    for (let i = 0; i < N; i++) for (const s of [-1, 1]) {
      const x = s * (X1 + (i + 0.5) * B);
      for (const y of [PL, PL + F1]) win(x, y, ZR + 0.06, 1.15, 2.7, '+z', false);
      win(x, PL + 1.0, Z0, 1.1, 2.3, '-z');
      win(x, PL + F1 + 0.9, Z0, 1.1, 2.1, '-z');
    }
    for (const x of [-3.9, 0, 3.9]) {
      win(x, PL, ZR + 0.07, 1.5, 3.1, '+z', false);
      win(x, PL + F1, ZR + 0.07, 1.4, 3.0, '+z', false);
      if (x) win(x, PL + 1.0, Z0 - 0.6, 1.3, 2.3, '-z');
      win(x, PL + F1 + 0.9, Z0 - 0.6, 1.3, 2.6, '-z');
    }
    win(0, PL, Z0 - 0.6, 1.7, 3.0, '-z', false);
    b.box(3, PL, 1.4, band, { at: [0, 0, Z0 - 1.3] });
    b.sym((s) => {
      for (const z of [-9.8, -6, -2.2]) {
        win(s * X3, PL + 1.0, z, 1.2, 2.3, s > 0 ? '+x' : '-x');
        win(s * X3, PL + F1 + 0.8, z, 1.2, 2.2, s > 0 ? '+x' : '-x');
      }
      win(s * (X2 + EW / 2), PL + 1.0, Z0, 1.3, 2.3, '-z');
      win(s * (X2 + EW / 2), PL + F1 + 0.9, Z0, 1.3, 2.2, '-z');
    });
    panes(b, fr, band, { out: 0.03 });
    panes(b, gl, dark, { out: 0.06 });
    panes(b, sh, wood, { out: 0.09 });

    // ---- the treasury behind, in a yard whose wall is pierced with loopholes
    b.group({ at: [16, 0, -19] }, () => {
      const hw = 8.4, hd = 4.3, h = 3.2;
      const w = (x: number, z: number, ww: number, d: number) => {
        b.box(ww, h, d, brick, { at: [x, 0, z] });
        b.box(ww + 0.14, 0.16, d + 0.14, band, { at: [x, h, z] });
        b.collider(ww, d, { at: [16 + x, 0, -19 + z] });
      };
      w(0, -hd, hw * 2 + 0.5, 0.5);
      w(-hw / 2 - 0.9, hd, hw - 1.6, 0.5);
      w(hw / 2 + 0.9, hd, hw - 1.6, 0.5);
      b.sym((s) => w(s * hw, 0, 0.5, hd * 2 - 0.5));
      const slits: Pane[] = [];
      for (const x of [-7, -5, -3, 3, 5, 7]) slits.push({ x, y: 1.4, z: hd + 0.25, w: 0.16, h: 0.9, f: '+z' }, { x, y: 1.4, z: -hd - 0.25, w: 0.16, h: 0.9, f: '-z' });
      for (const z of [-2.4, 0, 2.4]) slits.push({ x: hw + 0.25, y: 1.4, z, w: 0.16, h: 0.9, f: '+x' }, { x: -hw - 0.25, y: 1.4, z, w: 0.16, h: 0.9, f: '-x' });
      panes(b, slits, 0x2a2220, { glow: false });
      b.box(2.2, 2.6, 0.14, P.iron, { at: [0, 0, hd] });
      b.box(9, 3.6, 5.2, brick, { at: [0, 0, -0.8] });
      b.box(9.4, 0.3, 5.6, band, { at: [0, 3.6, -0.8] });
      b.box(8.8, 0.5, 5.0, brick, { at: [0, 3.9, -0.8] });
      b.panel(1.3, 2.3, P.iron, { at: [0, 0, 1.8], depth: 0.08 });
      b.collider(9, 5.2, { at: [16, 0, -19 - 0.8] });
    });

    // ---- the yard: drive, trees, sheds of the lawyers and writers
    const Z = 23.6;
    yard(b, -35, 35, 0.6, 23.3, EARTH);
    b.box(6, 0.03, 20, P.gravel, { at: [0, 0.03, 13.4], jitter: false });
    b.box(56, 0.03, 4.4, P.gravel, { at: [0, 0.035, 5.2], jitter: false });
    for (const [x, z, h] of [[-13.5, 13.5, 9.5], [-29, 11, 9], [12.5, 18.5, 9], [27.5, 14.5, 9.5], [-24, -19, 8.5], [-9, -20, 7.5]] as const) neem(b, h, [x, 0, z]);
    tinShed(b, 8, 3.4, 2.5, [-20.5, 0, 13], P.giSheet);
    deskAndBench(b, [-22.6, 0, 13], 0);
    deskAndBench(b, [-20.2, 0, 13], 0);
    deskAndBench(b, [-18.0, 0, 13], 0);
    writersMat(b, [-12.2, 0.05, 10.8], 0.2, P.norenIndigo);
    writersMat(b, [-15.2, 0.05, 11.2], -0.3, P.sand);
    compound(b, { x: 35.6, z0: -24.6, z1: Z, h: 1.5, t: 0.45, color: brick, cap: band, gate: 7 });
    b.sym((s) => {
      b.box(1.1, 2.9, 1.1, brick, { at: [s * 4, 0, Z] });
      b.box(1.4, 0.2, 1.4, band, { at: [s * 4, 2.9, Z] });
      b.box(0.34, 0.5, 0.34, P.windowLit, { at: [s * 4, 3.15, Z] });
      b.pyramid(0.4, 0.4, 0.25, P.iron, { at: [s * 4, 3.65, Z], overhang: 0.06 });
      b.light([s * 4, 0, Z - 0.9], 5);
    });

    // ================ revisions
    const q = { jitter: false as const };
    if (b.since(1905)) {
      // a carved stone porch: cusped arches on paired posts, a deep eave, two kiosks, and a clock above
      const stone = P.buffSandstone;
      const pz = MZ + 4.4;
      b.box(8.8, PL - 0.02, 5.4, band, { at: [0, 0, MZ + 3.0], ...q });
      b.stairs(5, PL, 1.5, 5, band, { at: [0, 0, MZ + 6.4] });
      b.deck(8.8, 5.4, PL, { at: [0, 0, MZ + 3.0] });
      b.arcade(8.2, 4.3, 3, stone, { at: [0, PL, pz], shape: 'cusped', cusps: 5, piers: 'column', pier: 0.42, t: 0.5, openH: 3.6, frame: true, ...q });
      b.sym((s) => b.archway(3.6, 4.3, stone, { at: [s * 3.9, PL, MZ + 2.4], facing: '+x', shape: 'cusped', cusps: 5, open: 2.5, openH: 3.6, t: 0.4, ...q }));
      b.box(8.7, 0.3, 5.0, stone, { at: [0, PL + 4.3, MZ + 2.4], ...q });
      b.chhajja(8.6, 1.0, stone, { at: [0, PL + 4.35, pz + 0.3], spacing: 1.4, bracketH: 0.45, ...q });
      b.box(8.4, 0.7, 0.18, stone, { at: [0, PL + 4.6, pz + 0.2], ...q });
      b.sym((s) => b.chhatri(1.3, 2.1, stone, { at: [s * 3.5, PL + 4.6, pz - 0.6], ...q }));
      b.box(2.4, 2.4, 1.1, stone, { at: [0, MT + 0.4, MZ - 0.1], ...q });
      b.box(2.8, 0.2, 1.4, stone, { at: [0, MT + 2.8, MZ - 0.1], ...q });
      b.panel(1.7, 1.7, P.white, { shape: 'circle', at: [0, MT + 0.75, MZ + 0.45], depth: 0.08, glow: false });
      b.box(0.07, 0.62, 0.04, P.black, { at: [0, MT + 1.6, MZ + 0.56], ...q });
      b.box(0.45, 0.07, 0.04, P.black, { at: [0.2, MT + 1.57, MZ + 0.56], ...q });
    }
    if (b.since(1952)) {
      indianFlag(b, [-6.8, 0, 9.6], 11);
      // the state emblem as a plain block: a drum with three rounded heads, on a panel of the attic
      const g = P.kalashGold;
      const y = MT - 1.55;
      b.cyl(0.42, 0.2, g, { at: [0, y, MZ + 0.42], segs: 10, ...q });
      for (const u of [-0.24, 0, 0.24]) b.cyl(0.17, 0.62, g, { at: [u, y + 0.2, MZ + 0.42 + (u === 0 ? 0.12 : 0)], rTop: 0.2, segs: 6, ...q });
      // revenue counters under a sheet roof, beside the right-hand wing
      b.box(11.6, 2.7, 2.6, inner, { at: [20.6, 0, 11.4], ...q });
      b.box(12.2, 0.14, 4.4, P.giSheet, { at: [20.6, 2.75, 10.8], rot: [-0.08, 0, 0], ...q });
      panes(b, [-4.4, -2.2, 0, 2.2, 4.4].map((u) => ({ x: 20.6 + u, y: 1.0, z: 10.1, w: 1.2, h: 1.0, f: '-z' as const })), dark);
      b.box(11.4, 0.08, 0.4, P.bark, { at: [20.6, 0.94, 9.95], ...q });
      b.collider(11.6, 2.6, { at: [20.6, 0, 11.4] });
      if (!b.since(2000)) tonga(b, [8.2, 0, 13], 2.6);
    }
    if (b.since(2000)) {
      // the lawyers' cabins: two rows of concrete boxes with rolling shutters
      const colors = [P.distemperBlue, P.limewash, P.distemperPink, P.distemperGreen, P.pwdYellow];
      const row = (x0: number, n: number, z: number, f: '+z' | '-z') => {
        const s = f === '+z' ? 1 : -1;
        for (let i = 0; i < n; i++) b.box(2.55, 2.7, 2.6, colors[(i * 3 + n) % 5], { at: [x0 + i * 2.6, 0, z], ...q });
        b.box(n * 2.6 + 0.2, 0.16, 3.7, P.rccGrey, { at: [x0 + (n - 1) * 1.3, 2.7, z + s * 0.4], ...q });
        panes(b, Array.from({ length: n }, (_, i) => ({ x: x0 + i * 2.6, y: 0.05, z: z + s * 1.3, w: 1.9, h: 2.1, f })), P.giSheet);
        panes(b, Array.from({ length: n }, (_, i) => ({ x: x0 + i * 2.6, y: 2.2, z: z + s * 1.3, w: 2.1, h: 0.4, f })), P.hoardingYellow);
        b.collider(n * 2.6, 2.6, { at: [x0 + (n - 1) * 1.3, 0, z] });
      };
      row(-32.6, 10, 20.6, '-z');
      row(8.4, 10, 21.4, '-z');
      row(-32.6, 3, 16.4, '+z');
      autoRickshaw(b, [5.6, 0, 11.4], 2.8, { top: P.islamicGreen });
    }
  },
};
