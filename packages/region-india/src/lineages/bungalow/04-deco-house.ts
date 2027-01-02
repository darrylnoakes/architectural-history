import { P, car, mix, roofTank, templeFlag, tint, type BuildingDef, type Vec3 } from '@ah/kit';
import {
  Bag, grounds, layout, lines, lowWall, panes, piers, pots, prism, ribbonUp, trees, well, type Pane,
} from './shared';

/*
 * A front range 19 x 9 m with one corner rounded to a radius of 4 m, two wings behind it and a court
 * between them. The plan is drawn for the rounded corner at +X and mirrored by the plot's `m`.
 */
const F = 0.6, S = 3.5;
const X = 9.5, Z1 = 8, Z0 = -1.5, ZB = -11;
const TOP = F + S * 2;
const R = 4;

export const decoHouse: BuildingDef = {
  id: 'deco-house',
  name: 'Art Deco house',
  style: 'Art Deco',
  date: '1936',
  summary:
    'An Indian lawyer or doctor has made his career and moves his family out of the lanes of the old town to the civil lines, where until lately nearly everyone was an official. He does not want an official’s bungalow. He wants what he has seen in the cinema and in Bombay: cement, a rounded corner, steel windows, a stair tower like the bridge of a liner. ' +
    'Cement was now made in India, and its makers put out books of new houses to help sell it. ' +
    'Behind the new front the old house goes on. The men’s visitors and clients come to the office door; the women of the family have a court of their own at the back; the kitchen is indoors, because it is the family’s own and kept ritually clean; there is a prayer room on the roof. The servants, fewer now, still live in the old lines behind.',
  materials: ['brick walls with cement render', 'reinforced concrete slabs and eaves', 'steel windows', 'terrazzo and cement-tile floors', 'iron grilles'],
  lookFor: [
    { label: 'Rounded corner', note: 'Walls, windows and balcony all bend round it. Three raised lines run past like the marks of speed on a train.', at: [-6.9, 5.4, 6.8] },
    { label: 'Stair tower', note: 'The one tall thing on the house, with fins, a strip of glass and a flagpole. Set behind it, over the door, is a porthole.', at: [2.7, 10.6, 9.4] },
    { label: 'Sunburst', note: 'A half-round window with rays of iron, the favourite pattern of the decade for gates, grilles and radio sets.', at: [7, 6.6, 8.3] },
    { label: 'Sunshades', note: 'Thin concrete slabs over the windows and along the roof. The old stone eave of India, the chhajja, made straight and plain.', at: [-9.9, 3.9, -4] },
    { label: 'Court for the women', note: 'A plain, private yard with a gallery, as in any house of the old town. In the middle grows a pot of holy basil.', at: [0, 1.6, -5.8] },
    { label: 'Prayer room', note: 'A small room on the roof with a stepped spire and a flag, close to nobody’s feet.', at: [6.6, 10.7, -6.5] },
  ],
  modelledOn:
    'Generic. Houses like it, built between about 1935 and 1955, can be found in the civil lines of most towns between Delhi and Kanpur. The fashion came from Bombay by way of films, magazines and picture books such as The Modern House in India, put out by the Cement Marketing Company of India in the 1930s',
  influences: ['art-deco'],
  revisions: [
    { year: 1988, note: 'A son has added a clinic with its own signboard on the side towards the road. There are black plastic tanks on the roof, and half the windows have air coolers.' },
  ],
  build(b) {
    const L = layout(b);
    const m = L.m;
    const y1988 = b.since(1988);
    const wash = b.pick([P.intonacoCream, P.cream, mix(P.cream, P.distemperGreen, 0.55), mix(P.cream, P.distemperPink, 0.6)]);
    const band = b.pick([P.tileBrown, P.shutterGreen, P.rajBrick, P.doorBlue]);
    const pale = tint(wash, 0.05);
    const garden = P.limewashOld;

    lowWall(b, L, garden, tint(garden, 0.05));
    piers(b, L, wash, band, 'deco');
    grounds(b, L, { lawn: P.grass, drive: mix(P.lakhauri, P.sand, 0.4), bed: P.soil });
    trees(b, L);

    /** The curved part of the front, `off` metres outside the wall, from x = a on the front round to z = c on the side. */
    const bend = (off: number, a: number, c: number): [number, number][] => {
      const out: [number, number][] = [[a, Z1 + off]];
      for (let i = 0; i <= 8; i++) {
        const t = (i / 8) * (Math.PI / 2);
        out.push([X - R + (R + off) * Math.sin(t), Z1 - R + (R + off) * Math.cos(t)]);
      }
      out.push([X + off, c]);
      return out;
    };
    const plan = (off: number): [number, number][] => [[-X - off, Z0], [-X - off, Z1 + off], ...bend(off, 1, Z0)];
    const mir = (p: [number, number][]): [number, number][] => p.map(([x, z]) => [x * m, z]);
    const strip = (o0: number, o1: number, a: number, c: number) => mir([...bend(o1, a, c), ...bend(o0, a, c).reverse()]);
    const at = (x: number, y: number, z: number): Vec3 => [x * m, y, z];

    // ---- the body: front range, wings, base course
    prism(b, mir(plan(0.12)), 0, F, band);
    prism(b, mir(plan(0)), F, S * 2, wash);
    b.sym((s) => {
      const x = s * 7.2;
      b.box(4.6, F, Z0 - ZB, band, { at: [x, 0, (Z0 + ZB) / 2], jitter: false });
      b.box(4.6, S * 2, Z0 - ZB, wash, { at: [x, F, (Z0 + ZB) / 2], jitter: false });
      b.box(5.5, 0.16, Z0 - ZB + 0.45, pale, { at: [x, TOP, (Z0 + ZB) / 2 - 0.2], jitter: false });
      b.box(4.6, 0.75, 0.2, wash, { at: [x, TOP + 0.16, ZB + 0.1], jitter: false });
      b.sym((q) => b.box(0.2, 0.75, Z0 - ZB, wash, { at: [x + q * 2.2, TOP + 0.16, (Z0 + ZB) / 2], jitter: false }));
      b.box(4.3, 0.05, Z0 - ZB, P.terrazzo, { at: [x, TOP + 0.16, (Z0 + ZB) / 2], jitter: false });
      b.collider(4.6, Z0 - ZB, { at: [x, 0, (Z0 + ZB) / 2] });
    });
    b.collider(X * 2, Z1 - Z0, { at: [0, 0, (Z0 + Z1) / 2] });
    // the eave slab and the parapet behind it
    prism(b, mir(plan(0.75)), TOP, 0.16, pale);
    prism(b, mir(plan(-0.05)), TOP + 0.16, 0.8, wash);
    prism(b, mir(plan(-0.3)), TOP + 0.96, 0.02, P.terrazzo);
    // three lines round the front at the upper sill
    for (const k of [0, 0.24, 0.48]) prism(b, mir(plan(0.07)), F + S * 2 - 0.75 + k, 0.09, band);

    // ---- the curved windows and the balcony
    const steel = P.white;
    for (const [y, h] of [[F + 0.95, 1.6], [F + S + 0.75, 1.75]] as const) {
      ribbonUp(b, mir(bend(0.03, 3.4, 1.4)), y - 0.08, h + 0.16, steel);
      ribbonUp(b, mir(bend(0.06, 3.5, 1.5)), y, h, P.windowDark);
      const M = new Bag();
      for (const [x, z] of mir(bend(0.07, 3.5, 1.5))) M.box(x - 0.035, x + 0.035, y, y + h, z - 0.035, z + 0.035, false);
      M.add(b, steel);
      ribbonUp(b, mir(bend(0.09, 3.5, 1.5)), y + h * 0.66, 0.06, steel);
    }
    prism(b, strip(0, 1.35, 2.6, 0.6), F + S - 0.2, 0.2, pale);
    prism(b, strip(1.2, 1.35, 2.6, 0.6), F + S, 0.62, wash);
    prism(b, strip(1.18, 1.39, 2.6, 0.6), F + S + 0.16, 0.08, band);
    const rail = bend(1.28, 2.6, 0.6);
    for (const y of [0.78, 0.95]) for (let i = 0; i + 1 < rail.length; i++) b.beam(at(rail[i]![0], F + S + y, rail[i]![1]), at(rail[i + 1]![0], F + S + y, rail[i + 1]![1]), 0.05, 0.05, P.iron, { jitter: false });
    b.box(1.35, 0.62, 0.14, wash, { at: at(X + 0.68, F + S, 0.65), jitter: false });

    // ---- the stair tower: fins, a strip of glass, the flagpole
    const tx = -2.7, TH = 11.4;
    b.box(3.1, TH, 3.2, wash, { at: at(tx, 0, 7.6), jitter: false });
    b.box(3.5, 0.16, 3.6, pale, { at: at(tx, TH, 7.6), jitter: false });
    panes(b, [{ x: tx * m, y: 2.9, z: 9.2, w: 1.5, h: 7.2, f: '+z' }], P.windowDark, 0.03);
    const G = new Bag();
    for (let i = 1; i < 9; i++) G.box(tx * m - 0.75, tx * m + 0.75, 2.9 + i * 0.8, 2.97 + i * 0.8, 9.2, 9.25, false);
    G.add(b, steel);
    for (const [u, y] of [[-0.95, TH + 0.5], [0, TH + 1.3], [0.95, TH + 0.5]] as const) b.box(0.22, y - 2.6, 0.55, band, { at: at(tx + u, 2.6, 9.3), jitter: false });
    b.cyl(0.05, 3.4, P.white, { at: at(tx, TH + 0.1, 7.6), segs: 5, jitter: false });
    b.collider(3.1, 3.2, { at: at(tx, 0, 7.6) });

    // ---- the door, the porthole and the porch over the drive
    panes(b, [{ x: 0.5 * m, y: F, z: Z1, w: 1.9, h: 2.75, f: '+z' }], steel, 0.03);
    panes(b, [{ x: 0.5 * m, y: F, z: Z1, w: 1.5, h: 2.5, f: '+z' }], P.oakDark, 0.06);
    b.panel(1.4, 0, band, { at: at(0.7, F + S + 1.05, Z1), shape: 'circle', depth: 0.05 });
    b.panel(1.08, 0, P.windowDark, { at: at(0.7, F + S + 1.21, Z1), shape: 'circle', depth: 0.08 });
    const pw = 2.95, pc = 1.75;
    const slab: [number, number][] = [[-pw, Z1], [-pw, 13]];
    for (let i = 0; i <= 6; i++) slab.push([-pw * Math.cos((i / 6) * Math.PI), 13 + 0.9 * Math.sin((i / 6) * Math.PI)]);
    slab.push([pw, Z1]);
    prism(b, mir(slab.map(([x, z]) => [x + pc, z])), 3.35, 0.36, pale);
    prism(b, mir(slab.map(([x, z]) => [pc + x * 1.02, z === Z1 ? z : z + 0.06])), 3.48, 0.09, band);
    for (const x of [-2.3, 2.3]) {
      b.cyl(0.24, 3.35, wash, { at: at(pc + x, 0, 12.9), segs: 10, jitter: false });
      b.collider(0.5, 0.5, { at: at(pc + x, 0, 12.9) });
    }
    b.stairs(2.6, F, 0.9, 4, P.terrazzo, { at: at(0.5, 0, Z1 + 0.45) });

    // ---- the office at the other end, with its own door; the sunburst over it
    const ox = -7;
    panes(b, [{ x: (ox + 1.35) * m, y: F, z: Z1, w: 1.0, h: 2.35, f: '+z' }], P.oakDark, 0.06);
    panes(b, [{ x: (ox - 0.75) * m, y: F + 0.95, z: Z1, w: 2.1, h: 1.5, f: '+z' }], steel, 0.04);
    panes(b, [0, 1, 2].map((i) => ({ x: (ox - 1.42 + i * 0.67) * m, y: F + 1.03, z: Z1, w: 0.58, h: 1.34, f: '+z' as const })), P.windowDark, 0.07);
    b.box(4.4, 0.12, 0.8, pale, { at: at(ox, F + 2.62, Z1 + 0.4), jitter: false });
    b.stairs(1.3, F, 0.8, 3, P.terrazzo, { at: at(ox + 1.35, 0, Z1 + 0.4) });
    b.panel(3.3, 1.65, steel, { at: at(ox, F + S + 0.85, Z1), shape: 'round', depth: 0.05 });
    b.panel(3.0, 1.5, P.windowDark, { at: at(ox, F + S + 0.92, Z1), shape: 'round', depth: 0.08 });
    for (let i = 1; i < 8; i++) { const a = (i / 8) * Math.PI; b.beam(at(ox + 0.3 * Math.cos(a), F + S + 0.95 + 0.3 * Math.sin(a), Z1 + 0.13), at(ox + 1.48 * Math.cos(a), F + S + 0.95 + 1.45 * Math.sin(a), Z1 + 0.13), 0.05, 0.05, band, { jitter: false }); }
    b.panel(0.7, 0.35, band, { at: at(ox, F + S + 0.92, Z1), shape: 'round', depth: 0.14 });

    // ---- plain windows at the sides and back, each under its own shade
    const win: Pane[] = [], shade = new Bag();
    const add = (x: number, y: number, z: number, w: number, f: Pane['f'], h = 1.4) => {
      win.push({ x: x * m, y, z, w, h, f: f === '+x' ? (m > 0 ? '+x' : '-x') : f === '-x' ? (m > 0 ? '-x' : '+x') : f });
      const ys = y + h + 0.16;
      if (f === '-z') shade.box(x * m - w / 2 - 0.25, x * m + w / 2 + 0.25, ys, ys + 0.1, z - 0.6, z, true, true);
      else { const s = (f === '+x' ? 1 : -1) * m; shade.box(Math.min(x * m, x * m + s * 0.6), Math.max(x * m, x * m + s * 0.6), ys, ys + 0.1, z - w / 2 - 0.25, z + w / 2 + 0.25, true, true); }
    };
    for (const y of [F + 1.0, F + S + 1.0]) {
      for (const z of [-4, -8]) { add(X, y, z, 1.6, '+x'); add(-X, y, z, 1.6, '-x'); }
      add(-X, y, 3.4, 2.4, '-x');
      add(-7.2, y, ZB, 1.5, '-z');
      add(7.2, y, ZB, 1.5, '-z');
    }
    panes(b, win.map((p) => ({ ...p, y: p.y - 0.08, w: p.w + 0.16, h: p.h + 0.16 })), steel, 0.03);
    panes(b, win.flatMap((p) => [-1, 1].map((s) => {
      const along = p.f === '-z';
      return { ...p, x: along ? p.x + (s * p.w) / 4 : p.x, z: along ? p.z : p.z + (s * p.w) / 4, w: p.w / 2 - 0.06 };
    })), P.windowDark, 0.06);
    shade.add(b, pale);

    // ---- the court: wall, gallery on three sides, a pot of basil on its stand
    b.box(9.8, 2.7, 0.25, wash, { at: [0, 0, ZB + 0.13], jitter: false });
    b.collider(9.8, 0.3, { at: [0, 0, ZB + 0.13] });
    panes(b, [{ x: m * 2.6, y: 0, z: ZB, w: 1.0, h: 2.05, f: '-z' }], P.doorGreen, 0.05);
    b.box(9.8, 0.1, Z0 - ZB, P.kotaStone, { at: [0, 0.06, (Z0 + ZB) / 2], jitter: false });
    b.box(9.8, 0.16, 1.4, pale, { at: [0, F + S - 0.2, Z0 - 0.7], jitter: false });
    b.sym((s) => b.box(1.2, 0.16, Z0 - ZB - 1.4, pale, { at: [s * 4.3, F + S - 0.2, (Z0 + ZB) / 2 - 0.7], jitter: false }));
    const T = new Bag();
    for (const x of [-3.75, 0, 3.75]) T.box(x - 0.09, x + 0.09, 0.1, F + S - 0.2, Z0 - 1.36, Z0 - 1.18, false);
    for (const s of [-1, 1]) for (const z of [-6.2, -10.4]) T.box(s * 3.75 - 0.09, s * 3.75 + 0.09, 0.1, F + S - 0.2, z - 0.09, z + 0.09, false);
    for (const y of [0.45, 0.9]) {
      T.box(-3.75, 3.75, F + S + y, F + S + y + 0.05, Z0 - 1.33, Z0 - 1.28);
      for (const s of [-1, 1]) T.box(s * 3.75 - 0.03, s * 3.75 + 0.03, F + S + y, F + S + y + 0.05, ZB + 0.2, Z0 - 1.3);
    }
    for (let i = 0; i <= 8; i++) T.box(-3.75 + i * 0.94 - 0.03, -3.75 + i * 0.94 + 0.03, F + S - 0.05, F + S + 0.9, Z0 - 1.33, Z0 - 1.27, false);
    T.add(b, band);
    const inner: Pane[] = [];
    for (const y of [F - 0.45, F + S]) for (const x of [-3, 0, 3]) inner.push({ x, y, z: Z0, w: 1.0, h: 2.2, f: '-z' });
    for (const y of [F - 0.45, F + S]) for (const z of [-5, -8.5]) inner.push({ x: -4.9, y, z, w: 1.0, h: 2.2, f: '+x' }, { x: 4.9, y, z, w: 1.0, h: 2.2, f: '-x' });
    panes(b, inner, P.doorGreen, 0.05);
    b.box(0.8, 0.95, 0.8, P.whiteRender, { at: [0, 0.1, -6.2], jitter: false });
    b.lasting(() => b.cone(0.38, 0.75, P.leafDark, { at: [0, 1.05, -6.2], segs: 6, jitter: false }));

    // ---- the prayer room on the roof
    const py = TOP + 0.2;
    b.box(2.6, 2.3, 2.6, P.whiteRender, { at: at(-7.2, py, -7.4), jitter: false });
    b.box(3.1, 0.14, 3.1, pale, { at: at(-7.2, py + 2.3, -7.4), jitter: false });
    for (const [w, y, h] of [[1.9, 2.44, 0.45], [1.35, 2.89, 0.45], [0.8, 3.34, 0.4]] as const) b.box(w, h, w, P.whiteRender, { at: at(-7.2, py + y, -7.4), jitter: false });
    b.cone(0.18, 0.5, P.kalashGold, { at: at(-7.2, py + 3.74, -7.4), segs: 6, jitter: false });
    panes(b, [{ x: -7.2 * m, y: py, z: -6.1, w: 0.9, h: 1.85, f: '+z' }], P.sindoor, 0.04);
    templeFlag(b, 3.2, at(-8.2, py + 2.4, -8.4), { len: 0.9 });

    // ---- the yard behind: garage, the old lines, the old well
    const k = { roof: 'flat' as const, wall: P.limewashOld, roofColor: P.khaprail, door: P.doorGreen };
    lines(b, 5, [m * -8.4, 0, -29], k);
    lines(b, 5, [m * 7.4, 0, -29], k);
    well(b, [-m * 13.5, 0, -17.5], P.lakhauri, P.bark);
    b.box(4.4, 2.9, 6, wash, { at: [m * 22.6, 0, -18], jitter: false });
    b.box(4.9, 0.14, 6.5, pale, { at: [m * 22.6, 2.9, -18], jitter: false });
    panes(b, [{ x: m * 20.4, y: 0, z: -18, w: 2.7, h: 2.3, f: m > 0 ? '-x' : '+x' }], band, 0.05);
    b.collider(4.4, 6, { at: [m * 22.6, 0, -18] });
    pots(b, ([[-4.6, 0, 9.9], [-9.2, 0, 9.0], [6.6, 0, 9.5], [9.6, 0, 7.8]] as Vec3[]).map(([x, y, z]) => at(x, y, z)), P.marigold);

    // ---- electric light, from the start
    b.sphere(0.17, P.windowLit, { at: at(pc, 3.2, 11.5), segs: 6, jitter: false });
    b.light(at(pc, 0.1, 11.5), 6.5, 0xffdfa8);
    for (const g of L.gates) b.sym((s) => b.box(0.26, 0.26, 0.26, P.windowLit, { at: [g + s * 2.25, 3.0, 35.2], jitter: false }));
    b.light([L.gates[0]!, 0.1, 34], 5, 0xffdfa8);

    // ---- cars, and the clinic of 1988
    if (!y1988) car(b, 'thirties', b.variant % 2 ? P.doorRed : P.doorBlack, at(1.6, 0.1, 11.5), m * Math.PI / 2);
    else {
      car(b, 'sixties', P.cream, at(1.6, 0.1, 11.5), m * Math.PI / 2);
      const cx = -13.6, cz = 5.2;
      b.box(6.6, 3.3, 9, P.distemperBlue, { at: at(cx, 0, cz), jitter: false });
      b.box(7.4, 0.16, 9.8, P.rccGrey, { at: at(cx, 3.3, cz), jitter: false });
      b.box(6.6, 0.6, 0.2, P.distemperBlue, { at: at(cx, 3.46, cz + 4.4), jitter: false });
      b.collider(6.6, 9, { at: at(cx, 0, cz) });
      panes(b, [{ x: (cx + 1.6) * m, y: 0, z: cz + 4.5, w: 1.5, h: 2.3, f: '+z' }, { x: (cx - 1.4) * m, y: 1, z: cz + 4.5, w: 2.0, h: 1.4, f: '+z' }, { x: (cx - 3.3) * m, y: 1, z: cz, w: 1.6, h: 1.4, f: m > 0 ? '-x' : '+x' }], P.windowDark, 0.05);
      b.box(5.6, 1.0, 0.14, P.white, { at: at(cx, 3.9, cz + 4.75), jitter: false });
      const f = (x: number, y: number, w: number, h: number): Pane => ({ x: (cx + x) * m, y: 3.9 + y, z: cz + 4.82, w, h, f: '+z' });
      panes(b, [f(-2.2, 0.38, 0.62, 0.2), f(-2.2, 0.17, 0.2, 0.62)], P.cladBlue, 0.02);
      panes(b, [f(0.5, 0.56, 3.8, 0.24), f(0.2, 0.2, 3.0, 0.14)], P.hoardingRed, 0.02);
      roofTank(b, at(7.2, TOP + 0.2, -8.8), { r: 0.75, stand: 0.7 });
      roofTank(b, at(cx - 1.6, 3.46, cz - 2.6), { r: 0.6, stand: 0.5 });
      const C = new Bag();
      for (const [x, z] of [[X, -4], [-X, -8]] as const) for (const y of [F + S + 0.95]) { const s = Math.sign(x) * m; C.box(Math.min(x * m, x * m + s * 0.75), Math.max(x * m, x * m + s * 0.75), y, y + 0.85, z - 0.45, z + 0.45, true, true); }
      C.add(b, P.giSheet);
      b.light(at(cx, 0.1, cz + 6), 5, 0xe4efff);
    }
  },
};
