import { P, car, donkey, lamp, mix, spread, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { BOUGAINVILLEA, Bag, Front, POOL, arches, bloom, caneSet, faceOf, fr, lounger, parapet, rail, shade, type Fr } from './shared';

/*
 * Stands alone, 52 x 48. The front (+Z) looks over its garden and the river road to the Nile; carriages
 * come to the back. The house is 40 m long, z -17.5 to -4.5, on a terrace TER high that runs out to TZ.
 */
const TER = 2, L = 40, ZB = -17.5, ZF = -4.5, CZ = -11, TZ = 3.4;
const F1 = TER + 4.4, F2 = F1 + 4.2, TOP = F2 + 3.8;
const VZ = -0.9; // the front of the veranda
const WALL = 20.4; // the garden wall on the river road

/** Balusters as two crossed slips each: 4 triangles and their backs. */
function balusters(T: Bag, f: Fr, x0: number, x1: number, y: number): void {
  const n = Math.round((x1 - x0) / 0.5);
  for (let i = 0; i < n; i++) {
    const x = x0 + ((i + 0.5) * (x1 - x0)) / n;
    T.pane(f, x, y, 0.17, 0.72, -0.12);
    T.quad(f(x + 0.085, y, -0.24), f(x - 0.085, y, -0.24), f(x - 0.085, y + 0.72, -0.24), f(x + 0.085, y + 0.72, -0.24));
  }
}

/** One arm of the horseshoe stair: it leaves the terrace beside the middle and turns outward to the garden. */
function arm(b: Builder, s: 1 | -1, stone: number, wall: number): void {
  const T = new Bag(), W = new Bag(), n = 12, cx = 5.5, r0 = 3.4, r1 = 5.2;
  const p = (r: number, i: number, y: number): Vec3 => {
    const a = (i / n) * (Math.PI / 2);
    return [s * (cx - Math.cos(a) * r), y, TZ + Math.sin(a) * r];
  };
  const face = (B: Bag, a: Vec3, c: Vec3, d: Vec3, e: Vec3) => (s > 0 ? B.quad(a, c, d, e) : B.quad(e, d, c, a));
  for (let i = 0; i < n; i++) {
    const y = TER * (1 - (i + 1) / (n + 1)), up = TER * (1 - i / (n + 1));
    face(T, p(r1, i, y), p(r1, i + 1, y), p(r0, i + 1, y), p(r0, i, y));
    face(T, p(r1, i, y), p(r0, i, y), p(r0, i, up), p(r1, i, up));
    if (i === n - 1) face(T, p(r1, n, 0), p(r0, n, 0), p(r0, n, y), p(r1, n, y));
    // the side walls carry a sloping parapet
    const h0 = TER * (1 - i / n) + 0.85, h1 = TER * (1 - (i + 1) / n) + 0.85;
    for (const [a, c] of [[r1, r1 + 0.22], [r0 - 0.22, r0]] as const) {
      face(W, p(c, i, 0), p(c, i + 1, 0), p(c, i + 1, h1), p(c, i, h0));
      face(W, p(a, i + 1, 0), p(a, i, 0), p(a, i, h0), p(a, i + 1, h1));
      face(W, p(c, i, h0), p(c, i + 1, h1), p(a, i + 1, h1), p(a, i, h0));
    }
  }
  T.add(b, stone);
  W.add(b, wall);
  for (const r of [r0 - 0.11, r1 + 0.11]) {
    const q = p(r, n, 0);
    b.box(0.46, 1.15, 0.46, wall, { at: [q[0], 0, q[2] + 0.1], jitter: false });
    b.cyl(0.18, 0.42, P.terracotta, { at: [q[0], 1.15, q[2] + 0.1], rTop: 0.28, segs: 6 });
  }
}

export const grandHotel: BuildingDef = {
  id: 'grand-hotel',
  name: 'Winter hotel on the river',
  style: 'Colonial grand hotel, Italianate stucco',
  date: '1898',
  summary:
    'From November to March, when it was cold at home, well-off Europeans and Americans came up the Nile for the sun, the ruins and one another. ' +
    'Thomas Cook’s steamers and then the railway brought them, and hotels like this one gave them baths, billiards, a doctor, a chaplain and dinner in evening dress. ' +
    'The plan is a European spa hotel’s; the deep veranda, louvred shutters and thick walls are for the climate. Waiters, cooks, gardeners, guides and donkey boys were Egyptian, and in April most were sent home. ' +
    'A town the size of ours would have had a smaller one at most: this is the kind built at Luxor and Aswan, at about half size.',
  materials: ['fired brick', 'painted stucco', 'limestone steps', 'cast and wrought iron', 'pine shutters, imported'],
  lookFor: [
    { label: 'Double curving stair', note: 'Guests arrive at the river landing, cross the road and climb this. It lifts the ground floor above the dust, and gives everyone on the terrace something to watch.', at: [0.4, 1.6, 8.0] },
    { label: 'Veranda', note: 'Cane chairs, tea and a view of the river, in shade all day because it looks north. For many guests this was the point of the journey.', at: [7.6, 5.0, -0.8] },
    { label: 'Green louvred shutters', note: 'Closed by day they keep out the sun and let the air through. The type is Italian, like many of the builders, and it is still made all over Egypt.', at: [-8.8, 9.0, -4.3] },
    { label: 'Iron balconies', note: 'Bought from a foundry’s catalogue and bolted on.', at: [17.5, 11.2, -2.7] },
    { label: 'Donkey stand', note: 'Donkeys took parties to the temples and tombs, at an agreed price or as part of a Cook’s tour.', at: [-18.6, 2.7, 21.6] },
    { label: 'Watered garden', note: 'Lawn, palms and bougainvillea, a plant from Brazil. It all lives on pumped river water.', at: [-12, 2.2, 13.2] },
  ],
  modelledOn:
    'Generic, after the Luxor Hotel, opened for Cook’s parties in the later 1870s or the 1880s (sources differ), and the Winter Palace at Luxor, which opened in January 1907 with a horseshoe stair in front. The Winter Palace belonged to the Upper Egypt Hotels Company; its architect is usually given as Léon Stienon.',
  influences: ['cook-tours', 'italian-builders'],
  revisions: [
    { year: 1925, note: 'By 1925 guests come by motor car, and there is a tennis court in the garden. The find of Tutankhamun’s tomb in 1922 has filled the hotels of Luxor.' },
    { year: 1955, note: 'By 1955 the winter visitors have thinned out and the paint has faded. Hotels like this passed to state companies in the 1950s and 1960s.' },
    { year: 2008, note: 'By 2008 the front is repainted for tourists who come in every season, a pool has taken the place of the tennis court, and the bedrooms have air conditioning.' },
  ],
  build(b) {
    const motor = b.since(1925), faded = b.since(1955) && !b.since(2008), now = b.since(2008);
    const old = b.pick([mix(P.stuccoIvory, 0xdf9f88, 0.5), mix(P.stuccoIvory, 0xe0a890, 0.58), mix(P.stuccoIvory, 0xd99a88, 0.42)]);
    const wall = faded ? mix(old, P.concrete, 0.45) : now ? mix(P.stuccoIvory, 0xe08a6c, 0.68) : old;
    const trim = faded ? tint(P.stuccoIvory, -0.11) : now ? P.whitewash : P.stuccoIvory;
    const leaf = faded ? mix(P.shutterGreenNile, P.concrete, 0.4) : P.shutterGreenNile;
    const stone = P.thebanLimestone, iron = P.castIron, sand = tint(P.desertSand, 0.02), lawn = P.berseemGreen;
    const q = { jitter: false }, o = fr([0, 0, 0]);
    const W1 = new Bag(), W2 = new Bag(), I = new Bag();

    // ---- the ground: river road, garden wall, drive, lawns
    b.box(52, 0.05, 24 - WALL, tint(P.nileMud, 0.13), { at: [0, 0, (24 + WALL) / 2], ...q });
    b.box(52, 0.04, WALL + 24, sand, { at: [0, 0, (WALL - 24) / 2], ...q });
    const lawns = new Bag();
    lawns.flat(-24.6, -3.2, 0.07, 10.4, 19.4).flat(-24.6, -21.4, 0.07, -16, 10.4).flat(21.4, 24.6, 0.07, -16, 9.4);
    if (!motor) lawns.flat(3.2, 24.6, 0.07, 10.4, 19.4);
    lawns.add(b, faded ? mix(lawn, P.wheatStubble, 0.55) : lawn);

    // ---- the terrace on its basement
    b.box(L, TER, TZ - ZF + 0.2, tint(stone, -0.03), { at: [0, 0, (TZ + ZF) / 2 - 0.1], ...q });
    b.box(L + 0.3, 0.16, TZ - ZF, stone, { at: [0, TER - 0.1, (TZ + ZF) / 2 + 0.1], ...q });
    const vents = new Bag(), TF = fr([0, 0, TZ]);
    for (const x of [-17.5, -14, -10.5, -7, 7, 10.5, 14, 17.5]) vents.arch(TF, x, 0.35, 1.1, 1.0, 0.03, 'segmental');
    vents.add(b, tint(stone, -0.3));
    // its balustrade, open where the stairs leave
    const low = TER + 0.06;
    for (const s of [-1, 1]) {
      const x0 = s > 0 ? 2.3 : -L / 2, x1 = s > 0 ? L / 2 : -2.3;
      balusters(W1, TF, x0 + 0.2, x1 - 0.2, low);
      W1.box(TF, x0, x1, low + 0.72, low + 0.88, -0.32, -0.04, true);
      for (const x of spread(4, x0 + 0.15, x1 - 0.15)) W1.box(TF, x - 0.2, x + 0.2, low, low + 1.0, -0.38, 0.02);
      const SF = fr([(s * L) / 2, 0, (TZ + VZ) / 2], (s * Math.PI) / 2);
      balusters(W1, SF, -2, 2, low);
      W1.box(SF, -2.1, 2.1, low + 0.72, low + 0.88, -0.32, -0.04, true);
    }
    b.sym((s) => arm(b, s, stone, trim));
    // a basin in the hollow between the two arms
    b.cyl(1.25, 0.5, trim, { at: [0, 0, 8.9], segs: 12, ...q });
    b.cyl(1.05, 0.05, P.nileWater, { at: [0, 0.48, 8.9], segs: 12, ...q });
    b.lathe([[0.16, 0.4], [0.12, 1.1], [0.55, 1.35], [0.5, 1.42], [0, 1.4]], trim, { at: [0, 0, 8.9], segs: 8 });

    // ---- the house: one block, a middle and two end pavilions standing forward
    const main = { x: 0, w: L, z0: ZB, z1: ZF };
    b.box(L, TOP - TER, ZF - ZB, wall, { at: [0, TER, CZ], ...q });
    b.box(L + 0.24, TER, ZF - ZB + 0.24, tint(stone, -0.03), { at: [0, 0, CZ], ...q });
    b.box(9.4, TOP - F1 + 1.5, 1.4, wall, { at: [0, F1, ZF + 0.5], ...q });
    b.sym((s) => b.box(5.6, TOP - TER, 1.7, wall, { at: [s * 17.2, TER, ZF + 0.75], ...q }));
    const EZ = ZF + 1.6, MZ = ZF + 1.2;
    // cornices and string courses run round every break
    const band = (y: number, h: number, d: number) => {
      W1.box(o, -L / 2 - d, L / 2 + d, y, y + h, ZB - d, ZF + d, true);
      for (const s of [-1, 1]) W1.box(o, s * 17.2 - 2.8 - d, s * 17.2 + 2.8 + d, y, y + h, ZF, EZ + d, true);
      if (y > F1) W1.box(o, -4.7 - d, 4.7 + d, y, y + h, ZF, MZ + d, true);
    };
    band(F1 - 0.18, 0.24, 0.12);
    band(F2 - 0.1, 0.2, 0.1);
    band(TOP - 0.42, 0.18, 0.16);
    band(TOP - 0.22, 0.26, 0.42);
    // the attic over the middle: a curved gable and a flagstaff
    W1.box(o, -4.95, 4.95, TOP + 1.45, TOP + 1.65, ZF - 0.3, MZ + 0.25, true);
    b.box(9.4, 1.5, 0.5, wall, { at: [0, TOP, ZF - 0.1], ...q });
    b.extrude([[-2.6, 0], [2.6, 0], [2.3, 0.35], [1.5, 0.75], [0.8, 1.35], [0, 1.6], [-0.8, 1.35], [-1.5, 0.75], [-2.3, 0.35]], 0.4, trim, { at: [0, TOP + 1.6, MZ - 0.3], ...q });
    b.panel(1.0, 1.0, tint(wall, -0.1), { at: [0, TOP + 1.85, MZ - 0.1], shape: 'round', depth: 0.03 });
    b.cyl(0.05, 5.2, P.whitewash, { at: [0, TOP + 1.6, ZF - 0.6], segs: 5, ...q });
    // corner strips on the pavilions
    for (const s of [-1, 1]) for (const x of [14.7, 19.7]) W1.box(o, s * x - 0.3, s * x + 0.3, TER, TOP - 0.4, EZ - 0.2, EZ + 0.08);
    for (const x of [-4.45, 4.45]) W1.box(o, x - 0.25, x + 0.25, F1, TOP + 1.45, MZ - 0.2, MZ + 0.08);
    // roof: flat, a parapet with openwork at the front
    b.box(L - 0.4, 0.08, ZF - ZB - 0.4, tint(P.mudPlasterNile, 0.06), { at: [0, TOP + 0.02, CZ], ...q });
    parapet(b, L, ZF - ZB, 0.95, trim, [0, TOP, CZ], 0.26, false);
    for (const [x, z] of [[-13, -14.5], [-5, -15], [6, -15], [13.4, -14.5]] as const) {
      b.box(1.5, 2.0, 0.7, wall, { at: [x, TOP, z], ...q });
      b.box(1.7, 0.18, 0.9, trim, { at: [x, TOP + 2, z], ...q });
    }
    b.box(3.4, 2.6, 4, wall, { at: [0, TOP, -14.4], ...q });
    b.box(3.7, 0.2, 4.3, trim, { at: [0, TOP + 2.6, -14.4], ...q });

    // ---- windows
    const win = new Front(), FF = fr([0, 0, ZF]), MF = fr([0, 0, MZ]), BF = fr([0, 0, ZB], Math.PI);
    const shut = (i: number) => (faded && i % 5 === 2) || i % 11 === 4 ? 'closed' as const : 'open' as const;
    let i = 0;
    for (const [y, h] of [[F1 + 0.35, 2.5], [F2 + 0.45, 2.1]] as const) {
      for (const x of [6.1, 8.4, 10.7, 13.0]) for (const s of [-1, 1]) win.window(FF, s * x, y, 1.0, h, { leaves: shut(i++), hood: y < F2 });
      for (const x of [-2.9, 0, 2.9]) win.window(MF, x, y, 1.1, h, { leaves: shut(i++), hood: y < F2 });
      for (const s of [-1, 1]) win.window(fr([s * 17.2, 0, EZ]), 0, y, 1.5, h, { leaves: 'open', hood: true });
    }
    for (const x of spread(4, 4.6, 13.2)) for (const s of [-1, 1]) win.window(FF, s * x, TER + 0.1, 1.25, 2.9, { leaves: 'none' });
    for (const s of [-1, 1]) win.window(fr([s * 17.2, 0, EZ]), 0, TER + 0.7, 1.5, 2.5, { leaves: 'open', hood: true });
    for (const [y, h] of [[TER + 0.9, 2.2], [F1 + 0.8, 2.0], [F2 + 0.7, 1.8]] as const) {
      for (const x of spread(9, -17.4, 17.4)) if (y > F1 || Math.abs(x) > 3) win.window(BF, x, y, 1.0, h, { leaves: shut(i++), far: true });
      for (const s of ['+x', '-x'] as const) for (const x of [-4.2, 0, 4.2]) win.window(faceOf(main.x, CZ, L, ZF - ZB, s).f, x, y, 1.0, h, { leaves: shut(i++), far: true });
    }
    win.add(b, trim, leaf);
    // the two doors: glazed to the terrace, panelled to the carriage porch
    b.panel(2.2, 3.3, P.windowDark, { at: [0, TER, ZF + 0.02], shape: 'round', depth: 0.05 });
    b.panel(1.9, 2.8, P.oakDark, { at: [0, TER, ZB - 0.02], facing: '-z', shape: 'segmental', depth: 0.06 });

    // ---- the veranda: an arcade the length of the front, its roof a balcony
    const vw = 28.8, vh = F1 - TER - 0.2;
    arches(b, vw, vh, 11, trim, { at: [0, TER, VZ - 0.2], open: 1.95, openH: 3.55, t: 0.4, shape: 'round' });
    b.box(vw, 0.22, VZ - ZF + 0.25, trim, { at: [0, F1 - 0.2, (VZ + ZF) / 2 + 0.1], ...q });
    b.box(vw - 0.4, 0.05, VZ - ZF - 0.2, tint(P.mudPlasterNile, 0.08), { at: [0, F1 + 0.02, (VZ + ZF) / 2], ...q });
    b.box(vw, 0.03, VZ - ZF, P.tileWhite, { at: [0, TER + 0.06, (VZ + ZF) / 2], ...q });
    b.sym((s) => arches(b, VZ - EZ, vh, 1, trim, { at: [s * (vw / 2 - 0.2), TER, (VZ + EZ) / 2], rotY: Math.PI / 2, open: 1.5, openH: 3.2, t: 0.4 }));
    const VF = fr([0, 0, VZ]);
    rail(I, VF, -vw / 2, vw / 2, F1 + 0.06, 0.95, 0.48);
    b.sym((s) => rail(I, fr([(s * vw) / 2, 0, (VZ + EZ) / 2], (s * Math.PI) / 2), -1, 1, F1 + 0.06, 0.95, 0.48));
    // iron balconies on brackets
    const balcony = (x: number, y: number, z: number, w: number, yaw = 0) => {
      const f = fr([x, 0, z], yaw);
      W2.box(f, -w / 2, w / 2, y - 0.16, y, 0, 1.05, true);
      const e = fr([f(0, 0, 1)[0], 0, f(0, 0, 1)[2]], yaw);
      rail(I, e, -w / 2, w / 2, y, 0.95, 0.38);
      for (const s of [-1, 1]) {
        const g = fr(f((s * w) / 2, 0, 0.5), yaw + (s * Math.PI) / 2);
        rail(I, g, -0.5, 0.5, y, 0.95, 0.33);
        I.box(f, s * (w / 2 - 0.3) - 0.04, s * (w / 2 - 0.3) + 0.04, y - 0.55, y - 0.16, 0, 0.6, true);
      }
    };
    for (const s of [-1, 1]) for (const y of [F1 + 0.3, F2 + 0.4]) balcony(s * 17.2, y, EZ, 3.2);
    balcony(0, F2 + 0.4, MZ, 7.8);
    // awnings on the terrace side
    const canvas = now ? P.whitewash : P.linenSail;

    // ---- the carriage porch on the land side
    const PZ = ZB - 5.2;
    arches(b, 6.6, 3.9, 1, trim, { at: [0, 0, PZ + 0.25], open: 4.4, openH: 3.3, t: 0.5, shape: 'segmental' });
    b.sym((s) => arches(b, 4.7, 3.9, 1, trim, { at: [s * 3.05, 0, ZB - 2.35], rotY: Math.PI / 2, open: 3.4, openH: 3.3, t: 0.5, shape: 'segmental' }));
    b.box(7.0, 0.3, 5.5, trim, { at: [0, 3.9, ZB - 2.6], ...q });
    parapet(b, 6.6, 5.2, 0.6, trim, [0, 4.2, ZB - 2.6], 0.22, false);
    b.stairs(3.0, TER, 2.6, 10, stone, { at: [0, 0, ZB - 1.3], rotY: Math.PI });
    W1.add(b, trim);
    W2.add(b, tint(trim, -0.06));

    // ---- the garden wall with its gate, railings on the front
    const G = new Bag(), GF = fr([0, 0, WALL]);
    for (const [x0, x1] of [[-26, -21.4], [-15.8, -2.2], [2.2, 26]] as const) {
      G.box(GF, x0, x1, 0, 0.7, -0.15, 0.15);
      rail(I, fr([0, 0, WALL]), x0, x1, 0.7, 0.9, 0.95);
    }
    for (const x of [-25.7, -21.4, -15.8, -9, -2.2, 2.2, 10, 18, 25.7]) G.box(GF, x - 0.26, x + 0.26, 0, Math.abs(x) < 3 ? 2.5 : 1.75, -0.26, 0.26);
    for (const s of [-1, 1]) G.box(o, s * 25.75 - 0.14, s * 25.75 + 0.14, 0, 1.4, -23.8, WALL);
    for (const s of [-1, 1]) G.box(o, s > 0 ? 5 : -26, s > 0 ? 26 : -5, 0, 1.4, -23.98, -23.7);
    G.add(b, trim);
    I.add(b, iron);
    for (const x of [-2.2, 2.2]) b.sphere(0.24, P.windowLit, { at: [x, 2.7, WALL], segs: 6 });
    b.light([0, 0, WALL], 4.5, 0xffd090);

    // ---- palms, bougainvillea, flower beds
    const palms: [number, number, number][] = [[-22.8, 7.6, 11], [-23.2, -3, 12.5], [23, -3.6, 12], [23.1, 6.8, 10.5], [-19.6, 14.6, 10], [-12.4, 17.6, 11.5], [-6, 13.4, 9.5], [-23, -13.4, 11]];
    if (!motor) palms.push([7, 13.6, 10], [13.4, 17.4, 11], [20, 14.2, 10.5]);
    for (const [x, z, h] of palms) b.tree(h + b.range(-0.5, 0.5), { kind: 'palm', at: [x, 0, z] });
    for (const [x, z, r] of [[-12, 12.8, 1.0], [-18.9, 4.1, 1.15], [18.9, 4.1, 1.15], [-9.6, 4.3, 0.95], [9.6, 4.3, 0.95]] as const) bloom(b, r, [x, 0, z], BOUGAINVILLEA, [1.3, 0.95, 0.8]);
    b.lasting(() => {
      for (const [x, y, r] of [[-13.9, 5.9, 0.85], [-12.6, 6.15, 0.7], [-14.1, 4.4, 0.6]] as const) b.blob(r, BOUGAINVILLEA, { at: [x, y, VZ + 0.1], stretch: [1.2, 0.75, 0.55] });
    });
    const hedge = new Bag();
    for (const s of [-1, 1]) hedge.box(o, s * 2.6 - 0.25, s * 2.6 + 0.25, 0, 0.6, 11.4, 19.4);
    b.lasting(() => hedge.add(b, P.leafDark));
    b.box(4.6, 0.03, WALL - 6.6, tint(P.desertSand, 0.06), { at: [0, 0.05, (WALL + 6.6) / 2], ...q });

    // ---- chairs and tables, on the veranda and on the terrace
    const cane = now ? P.whitewash : tint(P.reedMat, 0.04);
    for (const x of [-9, -3.9, 9]) caneSet(b, [x, TER + 0.08, -2.5], b.range(-0.3, 0.3), cane, P.whitewash);
    for (const x of [-16.6, -8.6, 8.6, 16.6]) {
      caneSet(b, [x, TER + 0.08, 1.4], b.range(-0.4, 0.4), cane, P.whitewash);
      if (now || Math.abs(x) > 10) shade(b, [x, TER + 0.08, 1.4], 1.5, canvas, 2.4);
    }

    // ---- lamps on the terrace, along the walk and at the porch
    for (const s of [-1, 1]) {
      lamp(b, 'gas', [s * 6.9, 0, 10.9], 0);
      lamp(b, 'gas', [s * 3.6, 0, WALL - 0.9], 0);
    }
    for (const x of [-10.9, -5.5, 0, 5.5, 10.9]) {
      b.sphere(0.2, P.windowLit, { at: [x, F1 - 0.75, -2.7], segs: 6, ...q });
      b.box(0.03, 0.4, 0.03, iron, { at: [x, F1 - 0.6, -2.7], ...q });
      b.light([x, TER + 0.1, -2.4], 3.4, 0xffd090);
    }
    b.sphere(0.22, P.windowLit, { at: [0, 3.3, ZB - 2.8], segs: 6, ...q });
    b.light([0, 0, ZB - 2.8], 4, 0xffd090);

    // ---- the donkey stand on the road: a rail, a mat roof, three animals; a taxi rank in the end
    const S = new Bag();
    for (const x of [-21, -18.6, -16.2]) S.box(o, x - 0.07, x + 0.07, 0, 2.3, WALL + 0.35, WALL + 0.49);
    S.box(o, -21.2, -16, 0.95, 1.05, WALL + 0.36, WALL + 0.48, true);
    S.add(b, P.palmLog);
    b.loose(() => b.beam([-18.6, 2.35, WALL - 1.4], [-18.6, 2.6, WALL + 1.3], 5.8, 0.1, P.reedMat));
    if (!now) for (const [x, c] of [[-20.2, P.reliefRed], [-18.5, P.egyptianBlue], [-16.9, P.reliefRed]] as const) donkey(b, [x, 0, WALL + 1.7], Math.PI + b.range(-0.15, 0.15), { saddle: c });
    else b.box(4.6, 0.45, 0.5, P.palmLog, { at: [-18.6, 0, WALL + 0.9] });

    // ---- 1925: motor cars, and a tennis court where half the lawn was
    if (motor) {
      car(b, now ? 'modern' : faded ? 'sixties' : 'thirties', now ? P.whitewash : faded ? P.black : P.reliefRed, [8.4, 0.05, 22.5], Math.PI / 2);
      car(b, now ? 'modern' : 'thirties', now ? P.black : P.shutterGreenNile, [8.2, 0.04, -21.6], -Math.PI / 2 + 0.1);
      if (now) car(b, 'modern', P.whitewash, [14.4, 0.05, 22.5], Math.PI / 2);
    }
    const cx = 14.4, cz = 15;
    if (motor && !now) {
      b.box(20.6, 0.05, 8.8, faded ? P.wheatStubble : tint(P.brickOrange, 0.03), { at: [cx, 0.02, cz], ...q });
      const K = new Bag();
      for (const z of [-3.6, -2.75, 2.75, 3.6]) K.flat(cx - 8.8, cx + 8.8, 0.085, cz + z - 0.05, cz + z + 0.05);
      for (const x of [-8.8, -4.7, 4.7, 8.8]) K.flat(cx + x - 0.05, cx + x + 0.05, 0.085, cz - 3.6, cz + 3.6);
      K.flat(cx - 4.7, cx + 4.7, 0.085, cz - 0.05, cz + 0.05);
      K.add(b, faded ? tint(P.wheatStubble, 0.1) : P.whitewash);
      if (!faded) {
        const N = new Bag();
        for (const s of [-1, 1]) N.box(o, cx - 0.05, cx + 0.05, 0, 1.05, cz + s * 4.1 - 0.05, cz + s * 4.1 + 0.05);
        b.loose(() => N.add(b, P.oakDark));
        b.loose(() => b.box(0.03, 0.75, 8.2, tint(P.concrete, 0.05), { at: [cx, 0.22, cz], ...q }));
        b.loose(() => b.box(0.05, 0.08, 8.2, P.whitewash, { at: [cx, 0.95, cz], ...q }));
        b.loose(() => b.box(1.6, 0.45, 0.45, P.whitewash, { at: [cx, 0, cz - 4.9], ...q }));
      }
    }

    // ---- 2008: the pool, its loungers, air conditioners at the back, dishes on the roof
    if (now) {
      b.box(20.6, 0.36, 8.8, P.tileWhite, { at: [cx, 0, cz], ...q });
      b.box(13, 0.06, 4.9, POOL, { at: [cx, 0.33, cz], ...q });
      const E = new Bag();
      for (const [x0, x1, z0, z1] of [[-6.8, 6.8, 2.45, 2.75], [-6.8, 6.8, -2.75, -2.45], [-6.8, -6.5, -2.45, 2.45], [6.5, 6.8, -2.45, 2.45]] as const) E.box(o, cx + x0, cx + x1, 0.36, 0.46, cz + z0, cz + z1);
      E.add(b, P.egyptianBlue);
      const R = new Bag();
      for (const x of spread(6, 6.6, 22.2)) lounger(R, x, 0.36, cz - 3.5, Math.PI);
      b.loose(() => R.add(b, P.whitewash));
      for (const x of [8.2, 14.4, 20.6]) shade(b, [x, 0.36, cz - 3.7], 1.2, P.whitewash);
      const A = new Bag();
      for (const y of [F1 + 0.2, F2 + 0.1]) for (const x of spread(9, -15.2, 19.6)) if (x < 19) A.box(BF, x - 0.4, x + 0.4, y, y + 0.55, 0.05, 0.36, true);
      A.add(b, P.aluminium);
    }

    // ---- where one can walk
    b.collider(L + 0.3, ZF - ZB + 0.3, { at: [0, 0, CZ] });
    b.sym((s) => {
      b.collider(5.8, 1.8, { at: [s * 17.2, 0, ZF + 0.8] });
      b.collider(L / 2 - 2.3, 0.4, { at: [s * (L / 4 + 1.15), 0, TZ - 0.15] });
      b.collider(0.5, 5, { at: [s * 3.05, 0, ZB - 2.6] });
      b.collider(0.4, 44, { at: [s * 25.75, 0, -1.7] });
      // the stair as three flat pieces going down
      b.deck(1.9, 2.0, TER * 0.86, { at: [s * 1.35, 0, TZ + 0.9] });
      b.deck(2.6, 2.4, TER * 0.5, { at: [s * 2.6, 0, TZ + 2.9] });
      b.deck(2.4, 1.9, TER * 0.17, { at: [s * 4.5, 0, TZ + 4.2] });
    });
    b.deck(L, TZ - ZF, TER + 0.06, { at: [0, 0, (TZ + ZF) / 2] });
    b.collider(13.6, 0.4, { at: [-9, 0, WALL] });
    b.collider(23.8, 0.4, { at: [14.1, 0, WALL] });
    b.collider(4.6, 0.4, { at: [-23.7, 0, WALL] });
    if (now) b.collider(13.6, 5.5, { at: [cx, 0, cz] });
  },
};
