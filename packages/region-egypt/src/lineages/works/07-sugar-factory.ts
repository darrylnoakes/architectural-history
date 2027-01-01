import { P, camel, datePalm, flagMast, mix, tint, utilityPole, type Builder, type BuildingDef } from '@ah/kit';
import { Bag, DARK, STILL, arched, bars, boxes, caneStack, ground, lorry, millWindows, panes, smoke, windows, type Bx, type P2, type Side, type V } from './shared';

/*
 * Stands alone, 84 x 60. The cane yard with its rails is at the front (+z), the river wharf at the back
 * (-z). From left to right: carrier, mill hall, boiling house of five storeys, sugar store. The boilers
 * and the two chimneys are behind the mill hall.
 */
const FZ = -3; // the front wall of the main range
const BRICK = 0xa3634a, TRIM = 0xd9c6a0, ROOF = P.giSheet, CANE = mix(P.caneGreen, P.wheatStubble, 0.5);

/** A brick hall with a sheet roof, piers, round-headed windows on the long sides and round ones in the gables. */
function hall(b: Builder, x0: number, x1: number, z0: number, z1: number, h: number, rise: number, n: number, faces: Side[], o?: { lantern?: boolean; sill?: number; wh?: number; skip?: number[] }): void {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, step = w / n, at = (i: number): number => x0 + step * (i + 0.5);
  b.box(w, h, d, BRICK, { at: [cx, 0, cz], jitter: false });
  const T = new Bag();
  T.box(cx, h - 0.45, cz, w + 0.4, 0.45, d + 0.4).box(cx, 0, cz, w + 0.2, 0.7, d + 0.2);
  for (let i = 0; i <= n; i++) T.box(Math.min(x1 - 0.28, Math.max(x0 + 0.28, x0 + step * i)), 0, cz, 0.55, h - 0.3, d + 0.44);
  T.put(b, tint(BRICK, -0.035), STILL);
  new Bag().gable(x0 + 0.05, x1 - 0.05, z0, z1, h, h + rise, 'x').put(b, BRICK, STILL);
  const R = new Bag(), m = cz, e = 0.7, k = rise / (d / 2);
  for (const s of [1, -1]) {
    const zc = s > 0 ? z1 + e : z0 - e, ye = h - e * k + 0.12, yr = h + rise + 0.12, a: V = [x0 - 0.4, ye, zc], c: V = [x1 + 0.4, ye, zc], p: V = [x1 + 0.4, yr, m], q: V = [x0 - 0.4, yr, m];
    if (s > 0) R.quad(a, c, p, q); else R.quad(c, a, q, p);
    const dn = (v: V): V => [v[0], v[1] - 0.16, v[2]];
    if (s > 0) R.quad(dn(c), dn(a), dn(q), dn(p)).quad(dn(a), dn(c), c, a); else R.quad(dn(a), dn(c), dn(p), dn(q)).quad(dn(c), dn(a), a, c);
  }
  R.put(b, ROOF, STILL);
  if (o?.lantern) {
    boxes(b, [[cx, h + rise - 0.9, cz, w * 0.78, 1.7, 2.4]], 0x5a5f60, STILL);
    new Bag().gable(cx - w * 0.4, cx + w * 0.4, cz - 1.7, cz + 1.7, h + rise + 0.75, h + rise + 1.6, 'x').put(b, ROOF, STILL);
  }
  for (const f of faces) {
    if (f[1] === 'z') millWindows(b, Array.from({ length: n }, (_, i) => i).filter((i) => !(f === '+z' && o?.skip?.includes(i))).map((i) => [[at(i), o?.sill ?? 2.4, f === '+z' ? z1 : z0], Math.min(1.9, step * 0.5), o?.wh ?? h - 4.4]), f, TRIM);
    else {
      const x = f === '+x' ? x1 : x0;
      millWindows(b, [-0.28, 0, 0.28].map((u) => [[x, o?.sill ?? 2.4, cz + u * d], 1.5, o?.wh ?? h - 4.4]), f, TRIM);
      arched(b, [[[x, h + rise * 0.12, cz], rise * 0.62, 0]], f, TRIM, { round: true, out: 0.05, jitter: false }); arched(b, [[[x, h + rise * 0.17, cz], rise * 0.5, 0]], f, P.windowDark, { round: true, out: 0.09, jitter: false });
    }
  }
  b.collider(w, d, { at: [cx, 0, cz] });
}

/** A round chimney of brick on a square foot, with bands and a flared head. */
function stack(b: Builder, x: number, z: number, h: number, r: number): void {
  boxes(b, [[x, 0, z, r * 2.7, h * 0.12, r * 2.7]], tint(BRICK, -0.03), STILL);
  new Bag().turn(x, z, [[r, h * 0.12], [r * 0.58, h * 0.95], [r * 0.82, h * 0.965], [r * 0.82, h * 0.985], [r * 0.62, h], [0, h - 0.6]], 12).put(b, BRICK, STILL);
  const Q = new Bag(), at = (u: number): number => r * (1 - 0.42 * ((u - 0.12) / 0.83)) + 0.05;
  for (const u of [0.3, 0.52, 0.74, 0.88]) Q.turn(x, z, [[at(u), h * u], [at(u + 0.012), h * u + 0.5]], 12);
  Q.put(b, TRIM, STILL);
  b.collider(r * 2.7, r * 2.7, { at: [x, 0, z] });
}

/** A narrow-gauge cane wagon along x: flat bed, end stakes, a load of cane. About 90 triangles. */
function wagons(b: Builder, list: P2[], z: number): void {
  const F = new Bag(), K = new Bag(), C = new Bag();
  for (const [x, full] of list) {
    F.box(x, 0.55, z, 3.6, 0.16, 1.5); for (const s of [-1, 1]) { F.box(x + s * 1.75, 0.7, z - 0.65, 0.08, 1.5, 0.08).box(x + s * 1.75, 0.7, z + 0.65, 0.08, 1.5, 0.08); F.box(x + s * 1.75, 2.05, z, 0.08, 0.08, 1.4); }
    for (const s of [-1, 1]) K.roll(x + s * 1.1, 0.33, z, 0.3, 0.75, 'z', 8);
    if (full) { const D = new Bag(); caneStack(D, x, z, 3.3, 1.5, 1.4); for (let i = 1; i < D.p.length; i += 3) D.p[i] += 0.7; C.p.push(...D.p); }
  }
  b.loose(() => {
    F.put(b, P.iron, STILL); K.put(b, 0x2a2a2c, STILL); C.put(b, CANE, STILL);
  });
}

export const sugarFactory: BuildingDef = {
  id: 'sugar-factory',
  name: 'Sugar factory',
  style: 'French-built industrial brickwork',
  date: '1896',
  summary:
    'Cane was once more the great crop of the province from the 1860s, now watered by pump and canal all year. The factory crushes thousands of tonnes a day from about Christmas to spring, when the whole district cuts, loads and carries. ' +
    'Narrow-gauge trains bring the cane from the fields; the crushed stalks feed the boilers, so the works burns its own waste. French firms built it for a company of French and Cairo investors, with European engineers and Egyptian workers. ' +
    'Cane must be crushed within a day or two of cutting, and so the trains set the hours of everybody.',
  materials: ['red brick', 'iron columns and roof trusses', 'corrugated iron sheet', 'copper and steel vessels'],
  modelledOn:
    'After the sugar factory of Nag Hammadi, built from 1895 to 1897 with machinery by Cail and by Fives-Lille of northern France, at about a third of its size and much simplified. It is still at work every winter. The number of storeys and the chimney heights are estimates.',
  revisions: [
    { year: 1935, note: 'A concrete warehouse stands by the wharf, and there is electric light in the yard. All Egyptian sugar is refined and sold through one company.' },
    { year: 1985, note: 'The works has long belonged to the state. Steel tanks have been added, and lorries and tractors bring part of the cane, though the little trains still run, shown here behind small diesel engines.' },
    { year: 2001, note: 'Crushed cane is no longer only fuel: in a country with almost no timber, it is pressed into fibreboard for furniture. A company for this was founded in 1996, and its plant beside the sugar factory at Deshna, up river, began work in 2001. The shed on this site is an assumption.' },
  ],
  lookFor: [
    { label: 'Cane carrier', note: 'A moving slatted belt lifts the cane from the yard into the crushing mills.', at: [-33.6, 6.4, -8] },
    { label: 'Boiling house', note: 'Five storeys, because the juice is pumped to the top and comes down by its own weight from pan to pan.', at: [0, 19.5, FZ + 0.3] },
    { label: 'Tall chimney', note: 'About 45 m of brick. In the season its smoke can be seen from most of the villages that grow the cane.', at: [-32, 34, -21] },
    { label: 'Cane trains', note: 'Light rails, small enough to be laid out in a field and lifted again.', at: [-14, 2.6, 8] },
    { label: 'Round windows', note: 'Pale bands and round lights in the gables were the taste of French factories of the 1890s.', at: [38.2, 10.0, -10] },
    { label: 'Wharf and crane', note: 'Machines came up the river in barges and sugar went down it, before the railway took most of the traffic.', at: [6, 6.4, -27] },
  ],
  build(b) {
    const w35 = b.since(1935), w85 = b.since(1985), w01 = b.since(2001);
    const yardC = mix(P.nileMud, P.desertSand, 0.55), cinder = mix(yardC, 0x5a5550, 0.55);
    ground(b, [[-42, -27.5], [42, -27.5], [42, 30], [-42, 30]], yardC);
    ground(b, [[-41, -1], [14, -1], [14, 14.6], [-41, 14.6]], cinder, 0.07);

    // ---- the main range
    hall(b, -27, -6, -17, FZ, 10, 4, 6, ['+z', '-x'], { lantern: true, skip: [2] });
    hall(b, 14, 38, -17, FZ, 8.4, 3.6, 7, ['+z', '-z', '+x'], { skip: [3] });
    // the boiling house
    const Y = 4.2, HB = Y * 5;
    b.box(20, HB, 16, BRICK, { at: [4, 0, -11], jitter: false });
    const T = new Bag();
    for (let k = 1; k <= 5; k++) T.box(4, k * Y - 0.22, -11, 20.3, k === 5 ? 0.6 : 0.26, 16.3);
    T.put(b, TRIM, STILL);
    const C = new Bag(); for (const x of [-5.65, 0.67, 7.33, 13.65]) C.box(x, 0, -11, 0.7, HB, 16.5); for (const z of [-18.65, -13.7, -8.3, -3.35]) C.box(4, 0, z, 20.5, HB, 0.7); C.put(b, tint(BRICK, -0.035), STILL);
    new Bag().gable(-6.7, 14.7, -19.7, -2.3, HB + 0.3, HB + 3.4, 'x').put(b, ROOF, STILL);
    boxes(b, [[4, HB + 2.7, -11, 12, 1.8, 3.2]], 0x5a5f60, STILL); new Bag().gable(-2.6, 10.6, -13.2, -8.8, HB + 4.5, HB + 5.4, 'x').put(b, ROOF, STILL);
    const cols = [-4.2, -2.0, 2.6, 5.4, 9.8, 12.2], rows = [0, 1, 2, 3, 4];
    const front = rows.flatMap((k) => cols.filter((x) => !(k === 0 && (x === 2.6 || x === 5.4))).map((x) => [[x, k * Y + 1.0, FZ], 1.25, 2.3] as [V, number, number]));
    millWindows(b, front, '+z', TRIM); millWindows(b, rows.flatMap((k) => cols.map((x) => [[x, k * Y + 1.0, -19], 1.25, 2.3] as [V, number, number])), '-z', TRIM);
    for (const [f, x] of [['+x', 14], ['-x', -6]] as [Side, number][]) millWindows(b, [3, 4].flatMap((k) => [-16.4, -11, -5.6].map((z) => [[x, k * Y + 1.0, z], 1.4, 2.3] as [V, number, number])), f, TRIM);
    arched(b, [[[4, 0, FZ], 3.8, 3.7]], '+z', TRIM, { out: 0.3, ...STILL }); arched(b, [[[4, 0, FZ], 3.1, 3.3]], '+z', P.oakDark, { out: 0.36, ...STILL });
    arched(b, [[[-18.25, 0, FZ], 2.8, 4.4], [[26, 0, FZ], 2.8, 4.4]], '+z', P.oakDark, { out: 0.3, ...STILL });
    b.collider(20, 16, { at: [4, 0, -11] });
    // the clock over the door, and vapour from the pans
    arched(b, [[[4, HB - 3.1, FZ], 1.9, 0]], '+z', P.white, { round: true, out: 0.45, ...STILL }); bars(b, [[[4, HB - 2.15, FZ + 0.48], [4.5, HB - 1.9, FZ + 0.48], 0.09], [[4, HB - 2.15, FZ + 0.48], [3.7, HB - 1.5, FZ + 0.48], 0.09]], 0x222222, STILL);
    smoke(b, [2, HB + 5.2, -11], 1.3, 0xeeebe4, 4, 0.16, 0.12);

    // ---- the boiler house and the chimneys behind
    hall(b, -27, -10, -26.5, -18, 6.6, 2.4, 5, ['-z', '-x'], { sill: 1.8, wh: 2.8 });
    stack(b, -32, -21, 45, 2.1); stack(b, -5.6, -23.4, 32, 1.6);
    boxes(b, [[-28.6, 0.6, -21, 3.6, 2.2, 1.8], [-8.6, 0.6, -23.4, 3.6, 2.0, 1.6]], tint(BRICK, -0.03), STILL);
    smoke(b, [-32, 45, -21], 2.2, 0x6f6b66, 5, 0.26, 0.12); smoke(b, [-5.6, 32, -23.4], 1.5, 0x8b8780, 4, 0.26, 0.12);
    b.cyl(4.0, 5.4, 0x4a4c4e, { at: [20, 0, -22.4], segs: 14, jitter: false }); b.cone(4.2, 1.0, 0x55585a, { at: [20, 5.4, -22.4], segs: 14, jitter: false }); b.collider(7.4, 7.4, { at: [20, 0, -22.4] });
    // bagasse waiting to be burned
    const bg = new Bag(); bg.loft([[-41, -26], [-41, -18], [-36, -18], [-36, -26]], 0, [[-39.6, -24.4], [-39.6, -19.6], [-37.4, -19.6], [-37.4, -24.4]], 3.2); bg.put(b, 0xcbb98a);

    // ---- the carrier: a table by the rails, a trough on trestles, a covered top
    const SL = new Bag(), TR = new Bag();
    SL.box(-39.6, 0.5, -3.6, 2.6, 0.4, 8.4); SL.bar([-40.4, 1.0, -8.4], [-26.6, 8.0, -8.4], 2.0, 0.35);
    SL.put(b, P.oakSilver, STILL);
    for (const z of [-9.5, -7.3]) { TR.bar([-40.4, 1.5, z], [-26.8, 8.4, z], 0.12, 0.7); for (const x of [-37.4, -34, -30.6]) { const y = 1.5 + ((x + 40.4) / 13.6) * 6.9; TR.bar([x, 0, z], [x, y, z], 0.22); TR.bar([x, 0.2, z], [x + 3.0, y - 0.4, z], 0.1); } }
    TR.put(b, P.iron, STILL);
    const G = new Bag(); caneStack(G, -39.6, -1.8, 2.3, 4.2, 1.1); for (let i = 1; i < G.p.length; i += 3) G.p[i] += 0.85; G.bar([-39.8, 1.5, -8.4], [-30, 6.5, -8.4], 1.5, 0.5); b.loose(() => G.put(b, CANE, STILL));
    new Bag().quad([-31, 9.2, -6.9], [-26.4, 11.4, -6.9], [-26.4, 11.4, -9.9], [-31, 9.2, -9.9]).quad([-31, 9.1, -9.9], [-26.4, 11.3, -9.9], [-26.4, 11.3, -6.9], [-31, 9.1, -6.9]).put(b, ROOF, STILL);
    boxes(b, [[-26.9, 6.9, -8.4, 0.4, 3.0, 2.4]], DARK, STILL); b.collider(2.6, 8.4, { at: [-39.6, 0, -3.6] });

    // ---- three tracks, wagons, a small engine
    const RL = new Bag(), SP = new Bag();
    for (const z of [2.6, 5.4, 8.2]) { const x1 = z === 2.6 ? 12 : 42; for (const s of [-0.3, 0.3]) RL.box((x1 - 42) / 2, 0.1, z + s, x1 + 42, 0.12, 0.06); for (let x = -41; x < x1; x += 2) SP.box(x, 0.05, z, 0.22, 0.07, 1.2); }
    RL.put(b, P.steel, STILL); SP.put(b, P.oakSilver, STILL);
    wagons(b, [[-37, 1], [-32.8, 1], [-28.6, 1], [-24.4, 0]], 2.6); wagons(b, [[-19, 1], [-14.8, 1], [-10.6, 1], [-6.4, 1], [-2.2, 1]], 8.2);
    b.loose(() => {
      b.group({ at: [3.2, 0.05, 8.2] }, () => {
        const E = new Bag(), K = new Bag();
        E.box(0, 0.55, 0, 4.4, 0.25, 1.3); if (w85) E.box(0.6, 0.8, 0, 2.8, 1.2, 1.1); else E.roll(0.55, 1.5, 0, 0.55, 2.7, 'x', 10);
        E.box(-1.4, 0.8, 0, 1.3, 1.0, 1.4).box(0.3, 0.8, 0.62, 1.9, 0.7, 0.3).box(0.3, 0.8, -0.62, 1.9, 0.7, 0.3); E.put(b, 0x2f4a3a, STILL);
        for (const x of [-1.2, 0, 1.2]) K.roll(x, 0.36, 0, 0.34, 0.8, 'z', 9); if (!w85) K.turn(1.55, 0, [[0.14, 1.9], [0.14, 2.8], [0.24, 2.85], [0.24, 3.05], [0, 3.0]], 8); K.box(-1.45, 2.75, 0, 1.7, 0.1, 1.6); for (const x of [-2.0, -0.85]) for (const z of [-0.65, 0.65]) K.box(x, 1.7, z, 0.09, 1.1, 0.09); K.put(b, 0x232325, STILL);
      });
    });
    if (!w85) smoke(b, [4.8, 3.1, 8.2], 0.45, 0xb5b1aa, 3, -0.3, 0);

    // ---- the office by the gate, with a veranda; the gate piers; camels with cane
    boxes(b, [[-33, 0, 23, 11, 4.4, 7]], P.stuccoIvory, STILL); b.hip(11, 7, 2.2, tint(P.terracotta, 0.02), { at: [-33, 4.4, 23], overhang: 0.6, jitter: false });
    windows(b, [-37, -34.8, -31.2, -29].map((x) => [[x, 1.2, 26.5], 1.0, 1.9] as [V, number, number]), '+z', P.shutterGreenNile); windows(b, [-37, -34.8, -31.2, -29].map((x) => [[x, 1.2, 19.5], 1.0, 1.9] as [V, number, number]), '-z', P.shutterGreenNile); windows(b, [21.4, 24.6].map((z) => [[-27.5, 1.2, z], 1.0, 1.9] as [V, number, number]), '+x', P.shutterGreenNile);
    panes(b, [[[-33, 0, 26.5], 1.3, 2.7]], '+z', P.cedarMast, STILL); boxes(b, [-36.5, -34.6, -31.4, -29.5].map((x) => [x, 0, 28.3, 0.16, 3.0, 0.16] as Bx), P.white, STILL); boxes(b, [[-33, 3.0, 27.5, 7.6, 0.14, 2.0]], ROOF, STILL);
    b.collider(11, 7, { at: [-33, 0, 23] });
    const WL = new Bag(); WL.box(-31, 0, 29.6, 22, 1.4, 0.4).box(24, 0, 29.6, 36, 1.4, 0.4); WL.put(b, BRICK, STILL); boxes(b, [[-20, 0, 29.6, 0.9, 3.0, 0.9], [-14.4, 0, 29.6, 0.9, 3.0, 0.9], [0.6, 0, 29.6, 0.9, 3.0, 0.9], [6, 0, 29.6, 0.9, 3.0, 0.9]], TRIM, STILL);
    b.collider(22, 0.6, { at: [-31, 0, 29.6] }); b.collider(36, 0.6, { at: [24, 0, 29.6] });
    if (!w85) { camel(b, [-10, 0.04, 18], -1.3, { load: CANE }); camel(b, [-13.4, 0.04, 19.4], -1.4, { load: CANE }); }

    if (!w01) for (const [x, z, h, k] of [[20, 24, 9, 1], [27, 21.5, 8, 4], [34, 25, 9.5, 6]]) datePalm(b, h, [x, 0, z], { seed: k });

    // ---- the wharf: a stone quay, a hand crane, sugar in sacks
    boxes(b, [[0, 0, -28.8, 84, 0.5, 2.4]], P.silsilaSandstone, STILL);
    boxes(b, [[6, 0.5, -28.4, 1.6, 0.5, 1.6]], tint(BRICK, 0.02), STILL); b.cyl(0.35, 4.6, P.iron, { at: [6, 1.0, -28.4], segs: 8, jitter: false });
    bars(b, [[[6, 2.2, -28.4], [6, 7.2, -32.0], 0.24], [[6, 5.5, -28.4], [6, 7.2, -32.0], 0.1], [[6, 5.5, -28.4], [6, 2.4, -26.6], 0.12], [[6, 7.1, -31.9], [6, 3.6, -31.9], 0.05]], P.iron, STILL);
    b.loose(() => boxes(b, [[10.6, 0.04, -26.2, 3.6, 1.2, 1.6], [10.4, 1.24, -26.2, 2.4, 0.6, 1.4]], P.linenSail, STILL));
    b.light([4, 0, FZ + 2.4], 5); b.light([-18.25, 0, FZ + 2], 4); b.light([-33, 0, 28.4], 3);

    // ================= 1935: the concrete warehouse, electric light
    if (w35) {
      boxes(b, [[33.4, 0, -22.4, 15.4, 8.4, 9.4]], P.concreteRaw, STILL);
      const CF = new Bag(); for (let i = 0; i <= 5; i++) CF.box(25.7 + i * 3.08, 0, -22.4, 0.5, 8.4, 9.8); CF.box(33.4, 4.1, -22.4, 15.8, 0.4, 9.8).box(33.4, 8.1, -22.4, 16.0, 0.5, 10.0); CF.put(b, tint(P.concreteRaw, 0.05), STILL);
      const ww = [0, 1, 2, 3, 4].flatMap((i) => [2.2, 6.0].map((y) => [[27.24 + i * 3.08, y, -27.1], 1.9, 1.3] as [V, number, number]));
      windows(b, ww, '-z', P.iron, { glass: P.windowDark }); panes(b, [[[27.2, 0, -17.7], 2.0, 3.0], [[36.4, 0, -17.7], 2.0, 3.0]], '+z', P.shutterGreenNile, STILL);
      b.collider(15.4, 9.4, { at: [33.4, 0, -22.4] });
      for (const [x, z] of [[-22, 14], [8, 14], [20, 6]] as P2[]) { utilityPole(b, 'timber', [x, 0, z], 0, { h: 7.5, wires: 0, lamp: true }); b.light([x, 0, z], 6); }
    }
    // ================= 1985: steel tanks and lorries
    if (w85) {
      const S = new Bag(), L = new Bag();
      for (const x of [25.4, 33]) { S.turn(x, 0.8, [[3.2, 0], [3.2, 9], [0, 10.3]], 16); for (const y of [2.9, 5.9, 8.8]) L.turn(x, 0.8, [[3.26, y], [3.26, y + 0.18]], 16); b.collider(6, 6, { at: [x, 0, 0.8] }); }
      L.bar([29.2, 0, 0.8], [29.2, 9.6, 0.8], 0.5, 0.12).bar([25.4, 10.3, 0.8], [33, 10.3, 0.8], 0.5, 0.2).bar([25.4, 10.3, 0.8], [13.8, 13.5, -5.6], 0.6, 0.6); S.put(b, P.aluminium, STILL); L.put(b, P.steel, STILL);
      lorry(b, [-12, 0.05, 20], Math.PI / 2, 0x3f6fa8, CANE); lorry(b, [-21.6, 0.05, 16.6], Math.PI / 2, 0xc9b23c, CANE); lorry(b, [-3, 0.05, 24.8], 0, 0xb5443a, CANE);
      flagMast(b, 9, [-25.6, 0, 27.6], { pennants: [0xc23b34, P.white, 0x222222] });
    }
    // ================= 2001: the board shed
    if (w01) {
      boxes(b, [[26, 0, 20.4, 25, 6.4, 13]], P.cladGrey, STILL); new Bag().gable(13.1, 38.9, 13.5, 27.3, 6.4, 8.8, 'x').put(b, P.steelRoofBlue, STILL);
      const Rb = new Bag(); for (let i = 0; i < 12; i++) Rb.box(14.6 + i * 2.08, 0.5, 20.4, 0.14, 5.7, 13.16); Rb.put(b, tint(P.cladGrey, -0.04), STILL);
      panes(b, [[[13.5, 0, 20.4], 4.4, 4.6]], '-x', 0x6d7478, STILL); panes(b, [0, 1, 2, 3].map((i) => [[17.6 + i * 5.6, 4.3, 26.98], 3.6, 1.0] as [V, number, number]), '+z', P.windowDark, STILL);
      boxes(b, [[9.6, 0.05, 23.4, 2.6, 1.6, 2.4], [9.6, 0.05, 20.2, 2.6, 1.1, 2.4]], 0xb08a5a, STILL);
      b.collider(25, 13, { at: [26, 0, 20.4] }); b.light([11.6, 0, 20.4], 6, 0xf2f6ff);
    }
  },
};
