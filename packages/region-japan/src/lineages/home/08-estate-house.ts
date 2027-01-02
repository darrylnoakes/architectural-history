import { P, mulberry32, pine, tint, type BuildingDef } from '@ah/kit';
import { Geo, acUnit, aerial, familyCar, shrub, tileRoof, vegBed, type Shell } from './shared';

/*
 * Stands alone on a plot 13 × 15 (x ±6.5, z ±7.5), front to a new estate road. The house is 8 × 7
 * with its garden and carport before it.
 */
const HX = -1.9; // middle of the house
const W = 8;
const ZF = 2.0;
const ZB = -5.0;
const UF = 0.6; // front of the upper storey: the balcony stands before it
const H1 = 2.85;
const EAVE = 5.5;

export const estateHouse: BuildingDef = {
  id: 'estate-house',
  name: 'Prefabricated estate house',
  style: 'Late Showa suburban',
  date: 'c. 1978',
  summary:
    'The household has left the old street for a plot of its own on a former paddy across the railway, in one of twenty houses all alike. A maker’s lorries bring the light steel frame and panels from a factory, and the house is up within a few months, with a housing loan to pay for it. ' +
    'It is planned round a kitchen big enough to eat in and a living room with a television, though one room still has mats. Each child has a bedroom, the car has a roof, and the futons air on the balcony. ' +
    'Prefabricated houses had been sold in Japan since about 1960; by the late 1970s the large makers were turning them out by the thousand every year.',
  materials: ['light steel frame and factory panels', 'sprayed cement mortar', 'glazed clay tiles', 'aluminium sashes', 'concrete blocks'],
  influences: ['danchi-2dk'],
  revisions: [
    { year: 1995, note: 'The Kobe earthquake of 17 January 1995 killed more than 6,000 people, most of them in the collapse of old timber houses. Many families had their houses checked: here extra bracing goes into the walls, and the cracked mortar disappears behind factory-made siding. A satellite dish has appeared on the balcony.' },
    { year: 2013, note: 'Solar panels cover the front slope of the roof. Since November 2009 the power companies have had to buy the surplus at a fixed price, and in July 2012, after the Fukushima nuclear accident of 2011, a wider scheme took over.' },
  ],
  lookFor: [
    { label: 'Glazed tile roof', note: 'Bright blue or brown glazes sold well in the 1970s. The shape is still that of a tiled house, but the frame under it is steel.', at: [HX - 1.6, 6.6, -0.6] },
    { label: 'Balcony', note: 'Faces the sun, for drying washing and airing the bedding, as every fine morning still shows.', at: [HX - 1.6, 3.6, ZF + 0.1] },
    { label: 'Carport', note: 'A sheet of corrugated plastic on bent aluminium posts. By the late 1970s more than half of Japanese households had a car.', at: [4.3, 2.5, 3.6] },
    { label: 'Shutter boxes', note: 'The metal cases beside the big windows hold sliding storm shutters, the descendants of the wooden amado.', at: [HX - 3.6, 1.3, ZF + 0.12] },
    { label: 'Concrete-block wall', note: 'Cheap blocks in place of a hedge or fence. Badly reinforced ones killed people in the Miyagi earthquake of 1978, and the rules were tightened.', at: [-3.2, 1.2, 7.2] },
  ],
  build(b) {
    const siding = b.since(1995);
    // (on every third roof or so)
    const solar = b.since(2013) && (b.variant === 0 || b.seed % 5 < 2);
    // one of twenty the same: only the colours, the tree and the car differ
    const st = b.variant === 0 ? 0 : b.seed % 3;
    const tile = [P.kawaraBlue, P.kawaraBrown, P.kawaraBlue][st];
    const wall = [P.danchiCream, P.mortarGrey, P.sidingBeige][st];
    // (one of seventy in the town: only the first is drawn to the last joint)
    const lean = b.variant !== 0;
    const al = P.aluminium;
    const X = (x: number) => HX + x;
    // ---- the garden ground, drive and footings
    b.box(3.5, 0.05, 9.2, P.concrete, { at: [4.45, 0, 2.8], jitter: false });
    b.box(W + 0.1, 0.35, ZF - ZB + 0.1, P.concrete, { at: [HX, 0, (ZF + ZB) / 2], jitter: false });
    // ---- the two storeys
    b.box(W, H1 - 0.35, ZF - ZB, wall, { at: [HX, 0.35, (ZF + ZB) / 2], jitter: false });
    b.box(W, EAVE - H1, UF - ZB, wall, { at: [HX, H1, (UF + ZB) / 2], jitter: false });
    const o: Shell = { zf: UF, zb: ZB, eave: EAVE, h: 1.55, ovF: 0.6, ovB: 0.6, thick: 0.14 };
    const zc = (UF + ZB) / 2;
    for (const e of [-1, 1]) new Geo().prismX([[ZB, EAVE], [UF, EAVE], [zc, EAVE + 1.55]], X(e * (W / 2 - 0.05)) - 0.05, X(e * (W / 2 - 0.05)) + 0.05).put(b, wall);
    tileRoof(b, o, X(-W / 2 - 0.45), X(W / 2 + 0.45), { color: tile, ridge: tint(tile, -0.06), roll: 0.5, n: 1, ridgeH: 0.16 });
    const V = new Geo();
    for (const z of [UF + 0.6, ZB - 0.6]) V.box(X(-W / 2 - 0.45), X(W / 2 + 0.45), 5.0, 5.12, z - 0.02, z + 0.1);
    for (const x of [-W / 2 - 0.02, W / 2 - 0.05]) V.box(X(x), X(x + 0.08), 0.2, 5.0, UF + 0.02, UF + 0.1);
    V.put(b, P.cladWhite);
    // ---- the balcony over the ground-floor room, a lower roof over the rest
    const bx0 = X(-W / 2), bx1 = X(1.0);
    new Geo().box(bx0, bx1, H1, H1 + 0.12, UF, ZF + 0.12, true).put(b, P.cladGrey);
    const R = new Geo().box(bx0, bx1, H1 + 0.12, H1 + 0.62, ZF + 0.04, ZF + 0.1).box(bx0, bx0 + 0.05, H1 + 0.12, H1 + 0.62, UF, ZF + 0.1).box(bx1 - 0.05, bx1, H1 + 0.12, H1 + 0.62, UF, ZF + 0.1);
    R.box(bx0, bx1, H1 + 0.95, H1 + 1.01, ZF + 0.04, ZF + 0.1, true);
    for (let i = 0; i <= 5; i++) R.box(bx0 + ((bx1 - bx0 - 0.05) * i) / 5, bx0 + ((bx1 - bx0 - 0.05) * i) / 5 + 0.05, H1 + 0.6, H1 + 0.95, ZF + 0.045, ZF + 0.095);
    R.put(b, al);
    // futons over the rail
    const futons = [P.cladYellow, P.brickOrange, P.white];
    for (let i = 0; i < 3; i++) if (b.variant === 0 || (b.seed + i) % 3 === 0) {
      const x = bx0 + 0.9 + i * 1.35;
      new Geo().box(x - 0.5, x + 0.5, H1 + 0.32, H1 + 1.07, ZF + 0.1, ZF + 0.18, true).box(x - 0.5, x + 0.5, H1 + 1.01, H1 + 1.08, ZF - 0.02, ZF + 0.18, true).put(b, tint(futons[(i + st) % 3], 0.08));
    }
    // the lower roof over the entrance side
    const lr0 = X(1.0), lr1 = X(W / 2 + 0.3);
    new Geo().prismX([[UF, H1 + 0.62], [ZF + 0.95, H1 - 0.18], [ZF + 0.95, H1 - 0.05], [UF, H1 + 0.76]], lr0, lr1).put(b, tile);
    new Geo().prismX([[UF, H1 - 0.05], [ZF, H1 - 0.05], [ZF, H1 + 0.18], [UF, H1 + 0.62]], X(W / 2) - 0.1, X(W / 2)).put(b, wall);
    const G = new Geo();
    for (let i = 0; i <= 7; i += lean ? 2 : 1) {
      const x = lr0 + 0.05 + ((lr1 - lr0 - 0.1) * i) / 7;
      G.quad([x - 0.05, H1 + 0.76, UF], [x, H1 + 0.82, UF], [x, H1 + 0.01, ZF + 0.95], [x - 0.05, H1 - 0.05, ZF + 0.95]).quad([x, H1 + 0.82, UF], [x + 0.05, H1 + 0.76, UF], [x + 0.05, H1 - 0.05, ZF + 0.95], [x, H1 + 0.01, ZF + 0.95]);
    }
    G.put(b, tint(tile, -0.045));

    // ---- windows and doors
    const win = (x: number, y: number, z: number, w: number, h: number, f: '+z' | '-z' | '+x' | '-x', bars: [number, number] = [2, 1]) => b.window(w, h, { at: [x, y, z], facing: f, frame: al, border: 0.05, bars });
    const box = (x: number, y: number, z: number, h: number) => b.box(0.75, h, 0.14, tint(P.cladGrey, 0.2), { at: [x, y, z + 0.06], jitter: false });
    const off = 0.035; // clear of the later siding
    win(X(-1.6), 0.5, ZF + off, 2.6, 2.0, '+z');
    box(X(-3.35), 0.5, ZF + off, 2.0);
    win(X(-2.6), H1 + 0.2, UF + off, 1.8, 1.9, '+z');
    win(X(-0.3), H1 + 0.2, UF + off, 1.7, 1.9, '+z');
    win(X(2.7), H1 + 1.1, UF + off, 1.6, 1.1, '+z');
    // the entrance: a glazed aluminium door, a step, a lamp
    const dx = X(2.6);
    b.box(1.7, 0.18, 1.0, P.paving, { at: [dx, 0, ZF + 0.5], jitter: false });
    b.box(1.75, 2.25, 0.06, P.black, { at: [dx, 0.2, ZF + 0.0], jitter: false });
    b.window(1.7, 2.2, { at: [dx, 0.2, ZF + off], facing: '+z', frame: [P.bronze, al, P.bronze][st], border: 0.07, bars: [4, 1] });
    b.box(0.16, 0.24, 0.12, P.windowLit, { at: [dx + 1.1, 1.75, ZF + 0.1], jitter: false });
    b.light([dx, 0, ZF + 1.2], 2.6, 0xfff0d0);
    const plain: [number, number] = lean ? [1, 1] : [2, 1];
    // sides and back: small windows, a kitchen door
    win(X(W / 2) + off, 1.35, -0.6, 1.2, 0.9, '+x', plain);
    win(X(W / 2) + off, H1 + 1.0, -2.2, 1.2, 1.0, '+x', plain);
    win(X(-W / 2) - off, 1.2, -1.5, 1.4, 1.1, '-x', plain);
    win(X(-W / 2) - off, H1 + 1.0, -3.0, 1.2, 1.0, '-x', plain);
    win(X(2.4), 1.35, ZB - off, 1.5, 0.8, '-z', plain);
    b.panel(0.8, 1.9, al, { at: [X(0.7), 0.3, ZB - off], facing: '-z', depth: 0.05 });
    win(X(-2.0), 1.3, ZB - off, 1.5, 1.0, '-z', plain);
    win(X(-2.2), H1 + 1.0, ZB - off, 1.5, 1.0, '-z', plain);
    win(X(1.6), H1 + 1.2, ZB - off, 0.9, 0.7, '-z', plain);
    // gas bottles, and an air conditioner
    for (const e of [0, 1]) b.cyl(0.18, 1.15, P.cladGrey, { at: [X(1.6 + e * 0.42), 0, ZB - 0.35], segs: 5, jitter: false });
    acUnit(b, [X(-3.3), 0, ZB - 0.35], '-z');

    // ---- the carport and the car
    const cp = new Geo();
    for (const z of [1.2, 5.8]) cp.box(6.05, 6.13, 0, 2.35, z - 0.05, z + 0.05).box(3.2, 6.13, 2.32, 2.4, z - 0.04, z + 0.04, true);
    cp.put(b, al);
    new Geo().prismX([[0.4, 2.42], [6.6, 2.42], [6.6, 2.46], [0.4, 2.46]], 3.0, 6.25).put(b, tint(P.glassGreen, 0.1));
    const rib = new Geo();
    for (let i = 0; i <= 10; i += lean ? 2 : 1) rib.quad([3.0, 2.48, 0.5 + i * 0.6], [6.25, 2.48, 0.5 + i * 0.6], [6.25, 2.48, 0.44 + i * 0.6], [3.0, 2.48, 0.44 + i * 0.6]);
    rib.put(b, P.cladWhite);
    const late = b.since(1995);
    if (late) familyCar(b, [4.55, 0.04, 3.6], b.seed % 2 ? 0 : Math.PI, [P.white, P.steel, P.black, P.aluminium, P.cladBlue][b.seed % 5], b.seed % 3 ? 'kei' : 'hatch');
    else familyCar(b, [4.55, 0.04, 3.7], 0, [P.white, P.cladYellow, P.totanRed, P.cream][b.seed % 4], 'saloon');

    // ---- the block wall, open at the drive, a gate, post box and nameplate
    const wl = P.concrete;
    const Bk = new Geo().box(-6.4, 0.55, 0, 1.2, 7.1, 7.22).box(1.65, 2.6, 0, 1.2, 7.1, 7.22);
    Bk.box(-6.4, -6.28, 0, 1.4, -7.3, 7.1).box(6.28, 6.4, 0, 1.4, -7.3, 1.0).box(-6.28, 6.28, 0, 1.4, -7.3, -7.18);
    Bk.put(b, wl);
    const J = new Geo();
    for (let i = 1; i < 6; i++) J.quad([-6.4, i * 0.2, 7.225], [0.55, i * 0.2, 7.225], [0.55, i * 0.2 + 0.02, 7.225], [-6.4, i * 0.2 + 0.02, 7.225]).quad([1.65, i * 0.2, 7.225], [2.6, i * 0.2, 7.225], [2.6, i * 0.2 + 0.02, 7.225], [1.65, i * 0.2 + 0.02, 7.225]);
    if (!lean) for (let i = 0; i < 17; i++) J.quad([-6.2 + i * 0.4, 0, 7.225], [-6.18 + i * 0.4, 0, 7.225], [-6.18 + i * 0.4, 1.2, 7.225], [-6.2 + i * 0.4, 1.2, 7.225]);
    J.put(b, P.concreteDark);
    for (const x of [-4.6, -2.8, -1.0]) b.panel(0.38, 0.38, P.concreteDark, { at: [x, 0.62, 7.22], depth: 0.012 });
    const gt = new Geo();
    for (let i = 0; i <= 6; i++) gt.quad([0.6 + i * 0.165, 0.1, 7.16], [0.63 + i * 0.165, 0.1, 7.16], [0.63 + i * 0.165, 1.05, 7.16], [0.6 + i * 0.165, 1.05, 7.16]);
    gt.box(0.58, 1.62, 0.95, 1.0, 7.13, 7.18, true).box(0.58, 1.62, 0.12, 0.17, 7.13, 7.18, true).put(b, al);
    b.box(0.34, 0.24, 0.12, P.postRed, { at: [2.1, 0.85, 7.27], jitter: false });
    b.box(1.0, 0.04, 4.0, P.paving, { at: [1.1, 0, 5.0], jitter: false });
    // ---- the garden
    if (st === 0) pine(b, 2.9, [-4.9, 0, 5.0], { seed: b.seed, pads: b.variant === 0 ? 4 : 3 });
    else if (st === 2) shrub(b, [-4.9, 0, 5.2], 2.9, P.leafDark);
    else shrub(b, [-4.9, 0, 5.2], 2.6, P.leafAutumn);
    const Q = new Geo();
    for (const x of [-3.2, -2.1, -1.0]) Q.lump(x, 0.1, 6.3, 0.55, 0.75, x);
    Q.put(b, P.leafDark);
    const D = new Geo();
    for (const e of [-1, 1]) D.box(-2.9 + e * 1.3, -2.84 + e * 1.3, 0, 1.75, 3.7, 3.76);
    D.box(-4.4, -1.4, 1.62, 1.66, 3.71, 3.75, true).put(b, al);
    // a steel shed and a kitchen garden at the back
    b.box(1.8, 1.9, 0.9, tint(P.cladGreen, 0.12), { at: [4.6, 0, -6.4], jitter: false });
    b.box(1.95, 0.07, 1.05, P.cladWhite, { at: [4.6, 1.9, -6.4], jitter: false });
    b.panel(0.85, 1.7, P.cladWhite, { at: [4.2, 0.08, -5.95], depth: 0.03 });
    if (b.variant === 0 || b.seed % 2) vegBed(b, 2.2, 2.6, [4.6, 0, -3.6], mulberry32(b.seed + 3));
    if (!siding || b.seed % 2) aerial(b, [X(2.6), EAVE + 1.65, zc]);

    // ---- siding, and the dish
    if (siding) {
      const c1 = [P.sidingBeige, P.sidingGrey, P.cladWhite][st];
      const c2 = [P.tileBrownMansion, P.sidingBeige, P.sidingGrey][st];
      const t = 0.03;
      new Geo().box(X(-W / 2) - t, X(W / 2) + t, 0.38, H1 - 0.02, ZB - t, ZF + t, true).put(b, c2);
      new Geo().box(X(-W / 2) - t, X(W / 2) + t, H1 + 0.12, EAVE - 0.02, ZB - t, UF + t, true).put(b, c1);
      const L = new Geo();
      const xo = X(W / 2) + t + 0.004, xi = X(-W / 2) - t - 0.004;
      for (let i = 1; i < 8; i += lean ? 3 : 1) {
        const y = 0.38 + i * 0.64;
        const zf = y < H1 ? ZF : UF;
        L.quad([xo, y, ZB], [xo, y, zf], [xo, y + 0.03, zf], [xo, y + 0.03, ZB]).quad([xi, y, ZB], [xi, y, zf], [xi, y + 0.03, zf], [xi, y + 0.03, ZB]);
        L.quad([xi, y, ZB - t - 0.004], [xo, y, ZB - t - 0.004], [xo, y + 0.03, ZB - t - 0.004], [xi, y + 0.03, ZB - t - 0.004]);
      }
      L.put(b, tint(c2, -0.1));
      b.cyl(0.24, 0.06, P.cladWhite, { at: [bx1 - 0.4, H1 + 1.25, ZF + 0.1], rot: [1.1, 0.4, 0], rTop: 0.27, segs: 6, jitter: false });
      b.box(0.04, 0.3, 0.04, P.steel, { at: [bx1 - 0.4, H1 + 1.0, ZF + 0.05], jitter: false });
    }
    // ---- solar panels on the front slope
    if (solar) {
      const run = UF - zc;
      const f = 1.55 / run;
      const S = new Geo(), F = new Geo();
      const y = (d: number) => EAVE + 1.55 - f * d + 0.32;
      for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) {
        const x = X(-3.55 + i * 1.18), d0 = 0.4 + j * 1.32, d1 = d0 + 1.26;
        F.quad([x, y(d0) - 0.012, zc + d0], [x + 1.14, y(d0) - 0.012, zc + d0], [x + 1.14, y(d1) - 0.012, zc + d1], [x, y(d1) - 0.012, zc + d1]);
        for (const k of [0, 1]) S.quad([x + 0.04 + k * 0.54, y(d0 + 0.04), zc + d0 + 0.04], [x + 0.56 + k * 0.54, y(d0 + 0.04), zc + d0 + 0.04], [x + 0.56 + k * 0.54, y(d1 - 0.04), zc + d1 - 0.04], [x + 0.04 + k * 0.54, y(d1 - 0.04), zc + d1 - 0.04]);
      }
      F.put(b, P.aluminium);
      S.put(b, P.solar);
      b.box(0.5, 0.6, 0.2, P.cladWhite, { at: [X(W / 2) + 0.14, 1.2, -3.6], rotY: Math.PI / 2, jitter: false });
    }
    b.collider(W, ZF - ZB, { at: [HX, 0, (ZF + ZB) / 2] });
    b.collider(1.8, 4, { at: [4.55, 0, 3.7] });
    b.collider(6.95, 0.2, { at: [-2.92, 0, 7.16] });
  },
};
