import { P, car, charpoy, cow, mix, tint, type BuildingDef, type Vec3 } from '@ah/kit';
import {
  Bag, WX, ZB, ZF, acUnit, layout, lines, lowWall, mastTree, panes, pots, prism, trees, tuscan, type Pane,
} from './shared';

/*
 * The compound is cut in four round a lane 6 m wide. The house has the front quarter on the side
 * `m`, about 24 x 34 m; one block of the old lines stands on behind the other half.
 */
const F = 0.75, S = 3.4;
const LANE = 3.1;
const ZMID = 0.6;
const X0 = LANE, X1 = WX;
const CX = 15.6; // middle of the house
const W = 18.6;
const HB = 3.4, HF = 21; // back and front walls
const TOP = F + S * 2;

export const kothi: BuildingDef = {
  id: 'kothi',
  name: 'Kothi on a quarter plot',
  style: 'Post-liberalisation eclectic',
  date: 'c. 1992',
  summary:
    'The old compound has been sold and cut in four, and one large house fills most of a quarter of it. Kothi once meant a merchant’s or a European’s house of business; now it is any big house on its own plot. The owner may be a contractor, a sweet-maker, a factory owner or a surgeon. After 1991 there was more money about, and marble, tile, tinted glass and bank loans were easier to get. ' +
    'The porch has giant columns with gilded capitals, more than a century and a half after the Company’s engineers brought classical columns here; these are cast in plaster and fixed round concrete posts. ' +
    'Three generations live inside, with a cook, a cleaner, a driver and a watchman, most of whom go home at night or sleep in a room on the roof. The garden that once lay round the house is a strip of lawn, and the street is shut out by a high wall.',
  materials: ['reinforced concrete frame with brick infill', 'textured paint and stone slabs', 'marble floors and steps', 'reflective glass in aluminium frames', 'fibre-plaster mouldings'],
  lookFor: [
    { label: 'Giant porch', note: 'Columns two storeys high with gilt capitals. The order is Corinthian, more or less, from a catalogue.', at: [-11.6, 7.2, 27.0] },
    { label: 'Curved balconies', note: 'Bulging fronts and vase-shaped balusters, cast by the hundred in cement.', at: [-21.4, 5.0, 22.9] },
    { label: 'Tinted glass', note: 'It throws back the sun and the stares, and heats the room behind it. The machine on the wall outside deals with that.', at: [-18.9, 6.6, 21.3] },
    { label: 'Football tank', note: 'The water tank on the roof, disguised as a football. Others are eagles, aeroplanes or lotus flowers.', at: [-21.4, 10.2, 8.6] },
    { label: 'Old servants’ lines', note: 'The last piece of the bungalow’s compound: a row of rooms, still lived in, waiting for its plot to be sold.', at: [8.4, 3.1, -28.8] },
    { label: 'Guard’s cabin', note: 'A steel gate, a high wall and a man in a box. The first bungalow here had a hedge.', at: [-6.2, 2.9, 33.6] },
  ],
  modelledOn: 'Generic: a type found in every town of north India since about 1990',
  revisions: [
    { year: 2014, note: 'The quarter across the lane has gone to a builder, who has put up four floors of flats on it with cars underneath. The big house has solar panels and more air conditioners.' },
  ],
  build(b) {
    const L = layout(b);
    const m = L.m;
    const y2014 = b.since(2014);
    const wall = b.pick([mix(P.distemperPink, P.dholpurBeige, 0.45), P.dholpurBeige, mix(P.cream, P.intonacoOchre, 0.35), mix(P.distemperPink, P.claddingRed, 0.25)]);
    const stone = b.pick([P.claddingRed, P.sikriRed, mix(P.claddingRed, P.dholpurBeige, 0.4)]);
    const white = P.makrana;
    const glassC = b.pick([P.mirrorGlass, P.glassBlue]);
    const football = b.variant === 0 || b.chance(0.4);
    const old = P.limewashOld;
    const at = (x: number, y: number, z: number): Vec3 => [m * x, y, z];
    const box = (x0: number, x1: number, y: number, h: number, z0: number, z1: number, c: number) =>
      b.box(x1 - x0, h, z1 - z0, c, { at: at((x0 + x1) / 2, y, (z0 + z1) / 2), jitter: false });

    // ---- the ground: a lane down the middle, four plots of different fates
    lowWall(b, L, old, tint(old, 0.05), false);
    b.box(WX * 2, 0.04, ZF - ZB, mix(P.grassDry, P.earth, 0.45), { jitter: false });
    b.box(LANE * 2 - 0.4, 0.05, ZF - ZB - 1, mix(P.tarmac, P.earth, 0.35), { at: [0, 0.03, 0], jitter: false });
    trees(b, L, false, [0, 3, 4]);
    // the unsold front quarter behind its old wall
    box(-WX, -LANE, 0, 1.15, ZF - 0.19, ZF + 0.19, old);
    box(-WX, -LANE, 0, 0.35, ZMID - 0.12, ZMID + 0.12, P.brickRed);
    b.collider(WX - LANE, 0.4, { at: at(-(WX + LANE) / 2, 0, ZF) });
    // the old lines at the back, with washing and a cow-dung stack
    const k = { roof: 'flat' as const, wall: P.limewashOld, roofColor: P.khaprail, door: P.doorGreen };
    lines(b, 5, [m * -8.4, 0, -29], k);
    const wash = new Bag();
    for (let i = 0; i < 6; i++) wash.quad([-m * (12.4 - i * 1.1), 1.0, -25.2], [-m * (11.6 - i * 1.1), 1.0, -25.2], [-m * (11.6 - i * 1.1), 1.75, -25.2], [-m * (12.4 - i * 1.1), 1.75, -25.2]);
    b.loose(() => {
      wash.add(b, P.distemperBlue);
      b.beam([-m * 13, 1.78, -25.2], [-m * 5.5, 1.78, -25.2], 0.03, 0.03, P.black, { jitter: false });
    });
    b.sym((s) => b.box(0.08, 1.8, 0.08, P.bark, { at: [-m * (9.25 + s * 3.75), 0, -25.2], jitter: false }));
    charpoy(b, [-m * 15.4, 0.04, -25.6], 0.3);
    cow(b, [-m * 17, 0.04, -9], 0.6);
    // the back quarter on this side: sold, staked out, the footings in
    b.box(23.6, 0.5, 0.24, P.brickRed, { at: at((X0 + X1) / 2, 0, -17.5), jitter: false });
    b.box(0.24, 0.5, 17, P.brickRed, { at: at(X0 + 0.2, 0, -26), jitter: false });
    b.loose(() => {
      b.box(3, 1.3, 1.6, P.brickOrange, { at: at(9, 0, -22), jitter: false });
      b.cone(2.2, 1.2, P.riverSand, { at: at(15, 0, -23), segs: 9, jitter: false });
    });
    b.lasting(() => {
      for (const [x, z] of [[8, -8], [14, -11], [20, -5], [24, -13]] as const) b.blob(0.8, P.olive, { at: at(x, 0.4, z), detail: 0, stretch: [1.3, 0.8, 1.2], jitter: false });
    });

    // ---- the high wall, clad in strips of stone, and the steel gate
    const H = 2.7, gx = 11.4, gw = 4.6;
    const hw = (x0: number, z0: number, x1: number, z1: number) => {
      box(Math.min(x0, x1) - 0.13, Math.max(x0, x1) + 0.13, 0, H, Math.min(z0, z1) - 0.13, Math.max(z0, z1) + 0.13, wall);
      box(Math.min(x0, x1) - 0.2, Math.max(x0, x1) + 0.2, H, 0.1, Math.min(z0, z1) - 0.2, Math.max(z0, z1) + 0.2, white);
      b.collider(Math.abs(x1 - x0) + 0.3, Math.abs(z1 - z0) + 0.3, { at: at((x0 + x1) / 2, 0, (z0 + z1) / 2) });
    };
    hw(X0, ZF, gx - gw / 2 - 0.5, ZF);
    hw(gx + gw / 2 + 0.5, ZF, X1, ZF);
    hw(X0, ZMID, X0, ZF);
    hw(X1, ZMID, X1, ZF);
    hw(X0, ZMID, X1, ZMID);
    const cl = new Bag();
    for (let x = gx + gw / 2 + 2; x < X1 - 0.5; x += 2.2) cl.box(m * x - 0.45, m * x + 0.45, 0, H, ZF + 0.1, ZF + 0.2);
    cl.box(m * 5.8 - 0.45, m * 5.8 + 0.45, 0, H, ZF + 0.1, ZF + 0.2);
    cl.add(b, stone);
    for (const s of [-1, 1]) {
      const x = gx + s * (gw / 2 + 0.35);
      b.box(0.9, 3.3, 0.9, stone, { at: at(x, 0, ZF), jitter: false });
      b.box(1.1, 0.14, 1.1, white, { at: at(x, 3.3, ZF), jitter: false });
      b.sphere(0.26, P.windowLit, { at: at(x, 3.68, ZF), segs: 6, jitter: false });
    }
    b.light(at(gx, 0.1, ZF - 1), 5, 0xfff0d0);
    b.box(gw, 2.4, 0.08, P.castIron, { at: at(gx, 0.12, ZF), jitter: false });
    const gate = new Bag();
    for (const y of [0.35, 1.25, 2.2]) gate.box(m * gx - gw / 2, m * gx + gw / 2, y, y + 0.09, ZF - 0.08, ZF + 0.08);
    for (let i = 0; i <= 8; i++) { const x = m * gx - gw / 2 + (gw * i) / 8; gate.box(x - 0.035, x + 0.035, 0.12, i % 8 ? 2.75 : 2.5, ZF - 0.07, ZF + 0.07); }
    gate.add(b, P.kalashGold);
    // the guard's cabin inside the gate
    b.box(1.7, 2.5, 1.7, wall, { at: at(6.6, 0, 33.6), jitter: false });
    b.box(2.2, 0.14, 2.2, stone, { at: at(6.6, 2.5, 33.6), jitter: false });
    panes(b, [{ x: m * 6.6, y: 1.05, z: 32.75, w: 1.0, h: 0.9, f: '-z' }, { x: m * 7.45, y: 1.05, z: 33.6, w: 1.0, h: 0.9, f: m > 0 ? '+x' : '-x' }], P.windowDark);
    b.collider(1.7, 1.7, { at: at(6.6, 0, 33.6) });

    // ---- the lawn, the drive in patterned tile
    box(gx + 3, X1 - 0.6, 0.03, 0.06, 23.4, ZF - 0.6, P.grass);
    box(X0 + 0.4, gx + 2.9, 0.03, 0.06, HF, ZF - 0.2, tint(P.terrazzo, -0.03));
    box(X0 + 0.4, X1 - 0.4, 0.02, 0.05, ZMID + 0.3, HF, P.cementPatch);
    for (const z of [25.4, 28.4, 31.4, 33.8]) mastTree(b, 6.5, at(X1 - 1.1, 0, z));
    for (const x of [16.5, 19.5, 22.5]) mastTree(b, 5.5, at(x, 0, ZF - 1.1));

    // ---- the house: two full floors, half a floor on top
    const hx0 = CX - W / 2, hx1 = CX + W / 2;
    box(hx0 - 0.1, hx1 + 0.1, 0, F, HB - 0.1, HF + 0.1, white);
    box(hx0, hx1, F, S * 2, HB, HF, wall);
    box(hx0 - 0.06, hx1 + 0.06, F + S - 0.15, 0.3, HB - 0.06, HF + 0.06, white);
    box(hx0 - 0.7, hx1 + 0.7, TOP, 0.18, HB - 0.6, HF + 0.7, white);
    b.collider(W, HF - HB, { at: at(CX, 0, (HB + HF) / 2) });
    // a projecting bay in stone slabs to the right of the porch
    box(19.2, 23.6, F, S * 2 + 0.6, HF, HF + 0.7, stone);
    // parapets
    const pt = new Bag();
    for (const [x0, x1, z0, z1] of [[hx0, hx1, HB, HB + 0.2], [hx0, hx0 + 0.2, HB, HF], [hx1 - 0.2, hx1, HB, HF], [hx0, 19.2, HF - 0.2, HF], [23.6, hx1, HF - 0.2, HF]] as const) pt.box(Math.min(m * x0, m * x1), Math.max(m * x0, m * x1), TOP + 0.18, TOP + 1.05, z0, z1);
    pt.add(b, wall);
    box(hx0 + 0.2, hx1 - 0.2, TOP + 0.18, 0.03, HB + 0.2, HF - 0.2, P.terrazzo);
    // the top half storey: a hall, the stair head and the watchman's room
    const ty = TOP + 0.2;
    box(hx0 + 1.2, hx0 + 10.4, ty, 2.9, HB + 2, HF - 5, wall);
    box(hx0 + 0.6, hx0 + 11, ty + 2.9, 0.16, HB + 1.4, HF - 4.2, white);
    b.vault(4.4, 3.2, stone, { at: at(hx0 + 5.8, ty + 3.06, HF - 6.4), squash: 0.62, segs: 10, jitter: false });

    // ---- the porch: four giant columns, gilt capitals, a curved front
    const px = 8.9, pz = 25.8, ph = F + S * 2 - 0.55;
    for (const x of [px - 3.0, px + 3.0]) for (const z of [pz, HF + 0.75]) {
      b.box(1.15, 0.7, 1.15, white, { at: at(x, 0, z), jitter: false });
      tuscan(b, 0.4, ph - 0.7, white, at(x, 0.7, z), 10);
      b.lathe([[0.36, 0], [0.4, 0.15], [0.44, 0.4], [0.62, 0.78]], P.kalashGold, { at: at(x, ph - 0.95, z), segs: 8, jitter: false });
      if (z === pz) b.collider(1.1, 1.1, { at: at(x, 0, z) });
    }
    const front: [number, number][] = [[px - 4, HF - 0.1], [px - 4, pz + 0.3]];
    for (let i = 1; i < 7; i++) front.push([px - 4 * Math.cos((i / 7) * Math.PI), pz + 0.3 + 1.1 * Math.sin((i / 7) * Math.PI)]);
    front.push([px + 4, pz + 0.3], [px + 4, HF - 0.1]);
    const big = (k: number): [number, number][] => front.map(([x, z]) => [m * (px + (x - px) * k), z > HF ? z + (k - 1) * 4 : z]);
    prism(b, big(1), ph, 0.55, wall);
    prism(b, big(1.08), ph + 0.55, 0.18, white);
    prism(b, big(1), ph + 0.73, 0.75, wall);
    prism(b, big(1.05), ph + 1.48, 0.12, white);
    for (const u of [-1.9, 0, 1.9]) b.panel(0.9, 0, P.kalashGold, { at: at(px + u, ph + 0.62, pz + 0.3 + 1.1 * Math.cos(u * 0.42)), shape: 'circle', depth: 0.1 });
    // the first-floor balcony inside the porch, and one bulging from the stone bay
    const balcony = (cx: number, z: number, y: number, rx: number, rz: number) => {
      const arc: [number, number][] = [];
      for (let i = 0; i <= 8; i++) arc.push([m * (cx - rx * Math.cos((i / 8) * Math.PI)), z + rz * Math.sin((i / 8) * Math.PI)]);
      prism(b, arc, y - 0.22, 0.22, white);
      const T = new Bag();
      for (let i = 0; i < 8; i++) for (const q of [0.25, 0.75]) {
        const x = arc[i]![0] + (arc[i + 1]![0] - arc[i]![0]) * q, zz = arc[i]![1] + (arc[i + 1]![1] - arc[i]![1]) * q;
        T.box(x - 0.09, x + 0.09, y, y + 0.75, zz - 0.09, zz + 0.09, false);
      }
      T.add(b, white);
      for (let i = 0; i < 8; i++) b.beam([arc[i]![0], y + 0.82, arc[i]![1]], [arc[i + 1]![0], y + 0.82, arc[i + 1]![1]], 0.22, 0.15, white, { jitter: false });
    };
    balcony(px, HF, F + S, 2.3, 1.7);
    balcony(21.4, HF + 0.7, F + S, 2.3, 1.6);
    b.stairs(3.6, F, 1.3, 4, white, { at: at(px, 0, HF + 0.7) });

    // ---- windows in reflecting glass, some with round heads
    const g: Pane[] = [];
    const sideF = (s: 1 | -1) => (s * m > 0 ? '+x' : '-x') as Pane['f'];
    for (const y of [F + 0.9, F + S + 0.7]) {
      g.push({ x: m * 16.1, y, z: HF, w: 2.6, h: 1.9, f: '+z' });
      for (const x of [9, 14, 19, 22.8]) g.push({ x: m * x, y, z: HB, w: 1.7, h: 1.5, f: '-z' });
      for (const z of [6.5, 11.5, 17]) { g.push({ x: m * hx1, y, z, w: 1.8, h: 1.6, f: sideF(1) }, { x: m * hx0, y, z, w: 1.8, h: 1.6, f: sideF(-1) }); }
    }
    g.push({ x: m * 21.4, y: F + 0.7, z: HF + 0.7, w: 2.8, h: 2.1, f: '+z' });
    for (const x of [hx0 + 3.2, hx0 + 8.4]) g.push({ x: m * x, y: ty + 0.9, z: HF - 5, w: 1.6, h: 1.4, f: '+z' });
    panes(b, g.map((p) => ({ ...p, y: p.y - 0.12, w: p.w + 0.24, h: p.h + 0.24 })), white, 0.035);
    panes(b, g, glassC, 0.07, { mat: 'glass' });
    for (const [x, z, w] of [[21.4, HF + 0.7, 2.4], [px, HF, 2.8]] as const) {
      b.panel(w + 0.3, 2.75, white, { at: at(x, F + S, z), shape: 'round', depth: 0.05 });
      b.panel(w, 2.6, glassC, { at: at(x, F + S, z), shape: 'round', depth: 0.09, mat: 'glass' });
    }
    panes(b, [{ x: m * px, y: F, z: HF, w: 2.6, h: 2.8, f: '+z' }], white, 0.04);
    panes(b, [{ x: m * px, y: F, z: HF, w: 1.9, h: 2.5, f: '+z' }], P.oak, 0.08);
    panes(b, [{ x: m * 6.6, y: 0, z: HB, w: 1.0, h: 2.1, f: '-z' }], P.doorGreen, 0.05);
    for (const [x, z, f] of [[hx1, 9, sideF(1)], [hx0, 14.2, sideF(-1)], [hx1, 14.2, sideF(1)]] as const) acUnit(b, m * x, F + S + 0.8, z, f);

    // ---- the roof: the tank, a dish aerial
    const fy = TOP + 0.21;
    if (football) {
      const r = 1.15, c = at(21.4, fy + 1.0 + r, 7.4);
      b.cyl(0.7, 1.1, white, { at: at(21.4, fy, 7.4), segs: 8, jitter: false });
      b.sphere(r, P.white, { at: c, segs: 12, jitter: false });
      const spots = new Bag();
      const phi = (1 + Math.sqrt(5)) / 2, n = Math.hypot(1, phi);
      for (const [a, d, e] of [[0, 1, phi], [0, 1, -phi], [0, -1, phi], [0, -1, -phi], [1, phi, 0], [1, -phi, 0], [-1, phi, 0], [-1, -phi, 0], [phi, 0, 1], [-phi, 0, 1], [phi, 0, -1], [-phi, 0, -1]] as const) {
        const v = [a / n, d / n, e / n] as const;
        const u = Math.abs(v[1]) < 0.9 ? [v[2], 0, -v[0]] : [1, 0, 0];
        const ul = Math.hypot(...u), U = u.map((q) => q / ul);
        const Wv = [v[1] * U[2]! - v[2] * U[1]!, v[2] * U[0]! - v[0] * U[2]!, v[0] * U[1]! - v[1] * U[0]!];
        const pt5 = (i: number): Vec3 => { const t = (i / 5) * Math.PI * 2, s = 0.36; return [0, 1, 2].map((q) => c[q]! + v[q]! * (r + 0.03) + (U[q]! * Math.cos(t) + Wv[q]! * Math.sin(t)) * s) as Vec3; };
        for (let i = 0; i < 5; i++) spots.tri(c.map((q, j) => q + v[j]! * (r + 0.06)) as Vec3, pt5(i), pt5(i + 1));
      }
      spots.add(b, P.black);
    } else {
      b.box(1.6, 1.0, 1.6, white, { at: at(21.4, fy, 7.4), jitter: false });
      b.cyl(0.8, 1.3, P.sintexBlack, { at: at(21.4, fy + 1, 7.4), segs: 10, jitter: false });
    }
    b.box(0.08, 0.9, 0.08, P.steel, { at: at(19, fy, 13), jitter: false });
    b.group({ at: at(19, fy + 1.0, 13), rot: [0.8, 0, 0] }, () => b.cyl(0.2, 0.3, P.cladGrey, { rTop: 0.8, segs: 10, jitter: false }));
    pots(b, ([[14.2, 0, HF + 0.6], [17.8, 0, HF + 0.6], [5.6, 0, HF + 0.6]] as Vec3[]).map(([x, y, z]) => at(x, y, z)), P.sindoor, white);

    // ---- two cars, porch light
    car(b, 'modern', P.white, at(px, 0.09, 24.2), 0);
    car(b, 'sixties', b.pick([P.cladRed, P.tinRoof, P.cream]), at(px + 0.2, 0.09, 30.2), 0);
    b.sphere(0.2, P.windowLit, { at: at(px, ph - 0.3, 24.4), segs: 6, jitter: false });
    b.light(at(px, 0.1, 24.4), 6, 0xfff0d0);

    // ---- across the lane: bricks and weeds, or the builder's flats
    if (!y2014) {
      for (const [x0, x1, z0, z1] of [[-20, -7, 24, 24.3], [-20, -7, 10, 10.3], [-20, -19.7, 10, 24.3], [-7.3, -7, 10, 24.3], [-13.6, -13.3, 10, 24]] as const) box(x0, x1, 0, 0.55, z0, z1, P.brickRed);
      b.loose(() => {
        b.box(3.4, 1.4, 1.5, P.brickOrange, { at: at(-9.5, 0, 28.5), jitter: false });
        b.cone(2.4, 1.3, P.riverSand, { at: at(-15, 0, 29), segs: 9, jitter: false });
      });
      b.lasting(() => {
        for (const [x, z] of [[-11, 17], [-16, 14], [-22, 18], [-5.5, 31], [-24, 8]] as const) b.blob(0.8, P.olive, { at: at(x, 0.4, z), detail: 0, stretch: [1.4, 0.8, 1.1], jitter: false });
      });
    } else {
      const fx0 = -20.4, fx1 = -5.6, fz0 = 5, fz1 = 25;
      box(fx0 - 1.4, fx1 + 1.4, 0.02, 0.05, fz0 - 2, ZF - 0.4, P.cementPatch);
      const st = new Bag();
      for (const x of [fx0 + 0.3, -13, fx1 - 0.3]) for (const z of [fz0 + 0.3, 11.5, 18.5, fz1 - 0.3]) st.box(m * x - 0.25, m * x + 0.25, 0, 2.6, z - 0.25, z + 0.25, false);
      st.add(b, P.rccGrey);
      const paint = mix(P.dholpurBeige, P.white, 0.3);
      box(fx0, fx1, 2.6, 12, fz0, fz1, paint);
      b.collider(fx1 - fx0, fz1 - fz0, { at: at((fx0 + fx1) / 2, 0, (fz0 + fz1) / 2) });
      box(-14.6, -11.4, 14.6, 2.6, 12, 17, paint);
      const w: Pane[] = [];
      for (let i = 0; i < 4; i++) {
        const y = 2.6 + i * 3;
        box(fx0 + 0.8, -14, y, 0.16, fz1, fz1 + 1.4, P.white);
        box(-12, fx1 - 0.8, y, 0.16, fz1, fz1 + 1.4, P.white);
        box(fx0 + 0.8, -14, y + 0.16, 0.85, fz1 + 1.34, fz1 + 1.4, i % 2 ? P.claddingRed : P.tileBrown);
        box(-12, fx1 - 0.8, y + 0.16, 0.85, fz1 + 1.34, fz1 + 1.4, i % 2 ? P.claddingRed : P.tileBrown);
        for (const x of [-17.2, -8.8]) w.push({ x: m * x, y: y + 0.16, z: fz1, w: 2.6, h: 2.2, f: '+z' });
        for (const z of [8, 13, 18, 22.5]) w.push({ x: m * fx0, y: y + 0.9, z, w: 1.4, h: 1.3, f: sideF(-1) }, { x: m * fx1, y: y + 0.9, z, w: 1.4, h: 1.3, f: sideF(1) });
        for (const x of [-18, -8]) w.push({ x: m * x, y: y + 0.9, z: fz0, w: 1.5, h: 1.3, f: '-z' });
      }
      panes(b, w, P.windowDark, 0.05);
      for (const x of [-19, -17, -9, -7]) b.cyl(0.6, 1.2, P.sintexBlack, { at: at(x, 14.6, 7.5), segs: 8, jitter: false });
      for (let i = 0; i < 4; i++) b.beam(at(hx0 + 2.4 + i * 2.1, ty + 3.2, HB + 3.2), at(hx0 + 2.4 + i * 2.1, ty + 4.1, HB + 5.2), 1.9, 0.07, P.solar, { jitter: false });
      acUnit(b, m * hx1, F + S + 0.8, 19, sideF(1));
      acUnit(b, m * hx0, F + 2.5, 9, sideF(-1));
    }
  },
};
