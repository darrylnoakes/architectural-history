import { P, bullockCart, cow, mix, neem, tint, type BuildingDef } from '@ah/kit';
import { Bag, bars, boxes, ground, heap, posts, pots, ring, scatter, smoke, type Bx, type V } from './shared';

/*
 * The builders' yard of the Sultanate and Mughal centuries, 38 x 34, open to the road at +z. Back
 * left the lime kiln with its ramp; back right the slaking basins; middle the mortar mill; in front
 * the masons' plaster floor with an arch set out full size on it, and one standing on its centring.
 * Nothing is dug: the basins stand on the ground.
 */
const EMBER = 0xe8762c;

/** The wedge stones of a two-centred pointed arch, `half` its half span and `t` its depth: outlines in (x, y) from the springing line. */
function voussoirs(half: number, rise: number, t: number, n: number, gap: number): [number, number][][] {
  const R = (half * half + rise * rise) / (2 * half), phi = Math.atan2(rise, R - half), c = half - R;
  const out: [number, number][][] = [];
  for (let i = 0; i < n; i++) {
    const a0 = (phi * i) / n + gap / 2, a1 = (phi * (i + 1)) / n - gap / 2, last = i === n - 1;
    const p = (r: number, a: number): [number, number] => [Math.max(0.015, c + r * Math.cos(a)), r * Math.sin(a)];
    const crown: [number, number] = [0.015, Math.sqrt((R + t) ** 2 - c * c)];
    const right = last ? [p(R, a0), p(R + t, a0), crown, [0.015, rise] as [number, number]] : [p(R, a0), p(R + t, a0), p(R + t, a1), p(R, a1)];
    out.push(right, right.map(([x, y]) => [-x, y] as [number, number]).reverse());
  }
  return out;
}

export const limeAndStoneYard: BuildingDef = {
  id: 'lime-and-stone-yard',
  name: 'Lime kiln and stone yard',
  style: 'Sultanate and Mughal building craft',
  date: 'c. 1400',
  summary:
    'Before 1200 builders here mostly piled stone on stone, bonded brick with mud and spanned with beams. The arch and the dome of the Sultans need something else: a mortar that sets hard and holds many small pieces together. ' +
    'So a town that builds in this way needs a yard like this. Nodules of lime from the river plain are burnt in a kiln, slaked in water, ground with pounded brick under a stone wheel, and carted to the walls while masons cut arch stones to a full-size drawing on the floor. ' +
    'The craft changed little for some four hundred and fifty years, and both Hindu and Muslim masons worked in it.',
  materials: ['kankar (lime nodules dug from the plain)', 'slaked lime', 'pounded brick (surkhi)', 'thin bricks', 'red and buff sandstone', 'mud-mortared brick for the kiln'],
  modelledOn:
    'A general reconstruction. The kiln, the ring mill and the pounded-brick mortar follow Indian practice as described in the nineteenth century and still used by lime workers on monuments; drawing arches full size on a plaster floor is an old and widespread masons’ method. No yard of this date in the district has been excavated that we could find.',
  influences: ['arch-and-dome'],
  revisions: [
    { year: 1620, note: 'For the Mughal courts the yard also turned out burnished white plaster and thin slabs of pierced red stone. A finished screen and a lobed arch now stand by the masons’ floor.' },
  ],
  lookFor: [
    { label: 'Lime kiln', note: 'Layers of lime nodules and fuel are tipped in at the top from the ramp, and burnt lime is raked out below.', at: [-11.2, 4.5, -7.4] },
    { label: 'Mortar mill', note: 'A bullock walks round and round, and a stone wheel grinds lime, brick dust and water in a ring-shaped trough.', at: [6.0, 1.7, -4.4] },
    { label: 'Slaking basins', note: 'Burnt lime boils and swells when water is thrown on it. The longer the white putty is kept, the better the plaster.', at: [14.6, 0.8, -9.6] },
    { label: 'Arch drawn on the floor', note: 'The pointed arch is scratched full size in plaster, and each wedge stone (voussoir) is cut to fit its place in the drawing.', at: [-10.4, 0.4, 6.4] },
    { label: 'Arch on its centring', note: 'The wedges are held up by a timber frame until the last pair closes the ring. Then the frame comes out and the stones hold one another.', at: [1.6, 3.6, 9.2] },
    { label: 'Thin bricks', note: 'Flat bricks two or three centimetres thick, half mortar in the wall: a dome of them is almost cast in lime.', at: [13.8, 1.5, 6.4] },
  ],
  build(b) {
    const later = b.since(1620);
    const wood = P.oakSilver, brick = mix(P.lakhauri, P.mudWall, 0.45), lime = P.chunam;
    ground(b, [[-18.4, -16], [18.4, -16], [18.4, 13], [13, 16.4], [-9, 16.2], [-18.4, 13.6]], mix(P.dungFloor, lime, 0.25));

    // ---- the kiln, 6.4 m across at the foot, battered, open at the top
    const K: V = [-11.2, 0, -7.4], kh = 4.2;
    new Bag().turn(K[0], K[2], [[3.2, 0], [2.65, kh], [1.9, kh], [1.8, kh - 0.7]], 18).put(b, brick);
    new Bag().turn(K[0], K[2], [[3.1, 1.3], [3.16, 1.3], [3.13, 1.55], [3.0, 1.55]], 18).turn(K[0], K[2], [[2.76, 3.4], [2.9, 3.4], [2.86, 3.7], [2.7, 3.7]], 18).put(b, tint(brick, -0.08));
    heap(b, K[0], K[2], 1.82, 0.45, tint(P.limewashOld, -0.08), { y: kh - 0.7, n: 10 });
    b.loose(() => b.cyl(0.6, 0.05, EMBER, { at: [K[0] + 0.2, kh - 0.32, K[2] + 0.1], segs: 8, glow: true, jitter: false }));
    smoke(b, [K[0], kh, K[2]], 0.85, 0xbdb9b0, 5);
    // the draw hole
    b.box(2.2, 2.1, 1.0, brick, { at: [K[0], 0, K[2] + 2.9] });
    b.panel(1.25, 1.45, 0x2b2422, { at: [K[0], 0.05, K[2] + 3.4], facing: '+z', shape: 'pointed', depth: 0.03 });
    b.loose(() => b.panel(0.8, 0.45, EMBER, { at: [K[0], 0.08, K[2] + 3.42], facing: '+z', shape: 'pointed', depth: 0.05, glow: true }));
    b.light([K[0], 0, K[2] + 4.2], 4, 0xff8a3a);
    heap(b, K[0] + 0.8, K[2] + 5.0, 1.0, 0.45, P.whitewash);
    // the ramp up the right-hand side, on a brick and earth bank
    b.solid(() => {
      b.extrude([[0, 0], [8.4, 0], [0, 4.1]], 2.0, tint(brick, 0.03), { at: [K[0] + 2.4, 0, K[2] - 0.6] });
      b.beam([K[0] + 2.3, 4.18, K[2] - 0.6], [K[0] + 10.7, 0.08, K[2] - 0.6], 2.1, 0.1, P.dungFloor);
    });
    boxes(b, Array.from({ length: 9 }, (_, i) => [K[0] + 3.0 + i * 0.86, 3.92 - i * 0.42, K[2] - 0.6, 0.1, 0.09, 1.9] as Bx), wood);
    heap(b, 1.8, -8.6, 1.5, 1.0, mix(P.limewashOld, P.mudWall, 0.45), { sx: 1.2 });
    // baskets on the ramp, dung cakes and brushwood for fuel
    pots(b, [[-6.2, 1.98, -7.7], [-5.0, 1.45, -8.3]], 0.3, P.rushMat, { dish: true });
    b.loose(() => {
      b.cone(1.2, 1.5, tint(P.gobarPlaster, -0.12), { at: [-16.2, 0, -3.0], segs: 10 });
      b.cone(1.0, 1.25, tint(P.gobarPlaster, -0.09), { at: [-16.6, 0, -0.6], segs: 10 });
      bars(b, Array.from({ length: 14 }, (_, i) => [[-17.3 + (i % 5) * 0.26, 0.15 + Math.floor(i / 5) * 0.2, -13.2], [-17.2 + (i % 5) * 0.26, 0.2 + Math.floor(i / 5) * 0.2, -10.2], 0.13] as [V, V, number]), P.bark);
    });

    // ---- the store: a flat-roofed brick shed of three pointed arches
    const S = { x: 3.4, z: -13.4, w: 11.4, d: 4.4, h: 3.2 };
    b.box(S.w, 0.2, S.d + 1, P.gobarPlaster, { at: [S.x, 0, S.z + 0.4] });
    b.arcade(S.w, S.h, 3, P.limewashOld, { at: [S.x, 0.1, S.z + S.d / 2 - 0.25], shape: 'pointed', t: 0.5, openH: 2.45 });
    boxes(b, [[S.x, 0, S.z - S.d / 2 + 0.2, S.w, S.h + 0.1, 0.4], [S.x - S.w / 2 + 0.2, 0, S.z, 0.4, S.h + 0.1, S.d], [S.x + S.w / 2 - 0.2, 0, S.z, 0.4, S.h + 0.1, S.d]], P.limewashOld);
    b.box(S.w, 0.28, S.d, P.gobarPlaster, { at: [S.x, S.h + 0.1, S.z] });
    boxes(b, [[S.x, S.h + 0.38, S.z + S.d / 2 - 0.12, S.w, 0.42, 0.24], [S.x, S.h + 0.38, S.z - S.d / 2 + 0.12, S.w, 0.42, 0.24], [S.x - S.w / 2 + 0.12, S.h + 0.38, S.z, 0.24, 0.42, S.d], [S.x + S.w / 2 - 0.12, S.h + 0.38, S.z, 0.24, 0.42, S.d]], P.limewashOld);
    for (const u of [-3.4, 0, 3.4]) heap(b, S.x + u, S.z - 0.2, 1.2, 0.8, u ? P.whitewash : tint(P.brickRed, 0.06), { y: 0.2 });
    pots(b, [[S.x - 6.4, 0.05, S.z + 1.8], [S.x - 6.7, 0.05, S.z + 1.1]], 0.33, P.terracotta);

    // ---- slaking basins: three plastered tanks side by side on the ground, with a water channel
    const B: V = [14.6, 0, -9.6];
    for (const [i, z] of [-3.1, 0, 3.1].entries()) {
      boxes(b, [[B[0], 0.05, B[2] + z - 1.4, 4.4, 0.62, 0.3], [B[0], 0.05, B[2] + z + 1.4, 4.4, 0.62, 0.3], [B[0] - 2.05, 0.05, B[2] + z, 0.3, 0.62, 2.5], [B[0] + 2.05, 0.05, B[2] + z, 0.3, 0.62, 2.5]], brick);
      b.box(3.8, 0.1, 2.5, i === 1 ? mix(P.whitewash, P.water, 0.25) : P.white, { at: [B[0], 0.32, B[2] + z], jitter: false });
    }
    smoke(b, [B[0] - 0.4, 0.5, B[2]], 0.5, 0xe6e5e0, 3);
    heap(b, 10.6, -11.6, 0.9, 0.6, P.whitewash);
    b.loose(() => bars(b, [[[B[0] - 1.6, 0.9, B[2] + 3.4], [B[0] + 0.4, 0.5, B[2] + 3.0], 0.06]], wood));

    // ---- the mortar mill: a ring trough, a stone wheel on a beam from a post, a bullock
    const M: V = [6.0, 0, -4.4], r = 2.5;
    new Bag().turn(M[0], M[2], [[r + 0.55, 0], [r + 0.5, 0.42], [r + 0.3, 0.42], [r + 0.22, 0.16], [r - 0.22, 0.16], [r - 0.3, 0.42], [r - 0.5, 0.42], [r - 0.55, 0]], 22).put(b, tint(brick, 0.04));
    new Bag().turn(M[0], M[2], [[r + 0.26, 0.24], [r - 0.26, 0.24]], 22).put(b, mix(P.pinkWash, P.limewashOld, 0.4), { jitter: false });
    b.cyl(0.14, 1.0, wood, { at: [M[0], 0, M[2]], segs: 7 });
    const th = -0.55, dx = Math.cos(th), dz = Math.sin(th);
    b.beam([M[0] - dx * 0.4, 0.92, M[2] - dz * 0.4], [M[0] + dx * 5.1, 0.92, M[2] + dz * 5.1], 0.13, 0.13, wood);
    b.group({ at: [M[0] + dx * r, 0.18, M[2] + dz * r], rotY: -th }, () => {
      b.log(0.74, 0.34, P.buffSandstone, { segs: 14 });
      b.log(0.16, 0.5, wood, { at: [0, 0.58, 0], segs: 6 });
    });
    cow(b, [M[0] + dx * 4.9 - dz * 0.2, 0.05, M[2] + dz * 4.9 + dx * 0.5], Math.PI - th, { color: 0xcfc4b0 });
    ground(b, ring(M[0], M[2], 5.7, 20), tint(P.dungFloor, -0.05), { y: 0.065, t: 0.03, holes: [ring(M[0], M[2], 4.2, 20)] });
    heap(b, 1.0, -3.6, 1.0, 0.7, tint(P.brickRed, 0.05));

    // ---- the drawing floor: smooth plaster with the arch struck out on it at full size
    const D: V = [-10.4, 0, 7.0], half = 2.3, rise = 3.25, t = 0.62;
    b.box(10.6, 0.12, 8.2, lime, { at: [D[0], 0, D[2]] });
    const lay = (x: number, y: number, h: number): V => [D[0] + x, h, D[2] + 2.6 - y];
    const line = new Bag();
    const lines = (l: [number, number][], w: number): void => { for (let i = 0; i + 1 < l.length; i++) line.bar(lay(l[i][0], l[i][1], 0.128), lay(l[i + 1][0], l[i + 1][1], 0.128), w, 0.012); };
    const R = (half * half + rise * rise) / (2 * half), phi = Math.atan2(rise, R - half), c = half - R;
    for (const s of [1, -1]) for (const q of [R, R + t]) {
      const e = q === R ? phi : Math.acos(-c / q);
      lines(Array.from({ length: 11 }, (_, i) => [s * (c + q * Math.cos((e * i) / 10)), q * Math.sin((e * i) / 10)] as [number, number]), 0.05);
    }
    lines([[-4.4, 0], [4.4, 0]], 0.05); lines([[0, -1.0], [0, 4.6]], 0.04);
    lines([[c, 0], [c + R * Math.cos(0.75), R * Math.sin(0.75)]], 0.03);
    line.put(b, 0x6b4a3c, { jitter: false });
    // the left half of the ring has its stones laid on the lines
    const Vs = voussoirs(half, rise, t, 6, 0.035), laid = new Bag();
    for (const [i, o] of Vs.entries()) {
      if (i % 2 === 0 || i > 9) continue;
      const top = o.map(([x, y]) => lay(x, y, 0.42)), low = o.map(([x, y]) => lay(x, y, 0.13));
      laid.quad(top[0], top[1], top[2], top[3]);
      for (let k = 0; k < 4; k++) laid.quad(low[k], low[(k + 1) % 4], top[(k + 1) % 4], top[k]);
    }
    laid.put(b, P.sikriRed);
    b.box(0.5, 0.3, 0.62, P.sikriRed, { at: [D[0] + 3.9, 0.12, D[2] + 2.0], rotY: 0.4 });
    b.box(0.5, 0.3, 0.62, tint(P.sikriRed, 0.04), { at: [D[0] + 3.6, 0.12, D[2] - 1.4], rotY: -0.5 });
    scatter(b, D[0] + 3.7, D[2] + 0.6, 1.0, 1.8, 18, 0.09, P.sikriRed, 0.12);
    boxes(b, [[D[0] + 1.0, 0.13, D[2] + 3.3, 1.8, 0.04, 0.09], [D[0] + 1.86, 0.13, D[2] + 2.85, 0.09, 0.04, 0.95]], wood);

    // ---- the same arch raised on a timber centring
    const A: V = [1.6, 0.05, 9.2], ah = 1.2, ar = 1.62, at = 0.42;
    for (const s of [1, -1]) boxes(b, [0, 1, 2].map((k) => [A[0] + s * (ah + 0.25), 0.05 + k * 0.45, A[2], 0.62, 0.43, 0.7] as Bx), tint(P.sikriRed, 0.02));
    for (const [i, o] of voussoirs(ah, ar, at, 4, 0.03).entries()) b.extrude(o, 0.6, tint(P.sikriRed, (i % 3) * 0.02), { at: [A[0], 1.4, A[2]] });
    const cen: [number, number][] = voussoirs(ah - 0.04, ar - 0.04, 0.01, 4, 0).filter((_, i) => i % 2 === 0).map((o) => o[0]);
    b.extrude([...cen.map(([x, y]) => [-x, y] as [number, number]), [0, ar - 0.05], ...cen.slice().reverse()], 0.42, P.pine, { at: [A[0], 1.4, A[2]] });
    posts(b, [[A[0] - 0.95, A[2]], [A[0], A[2]], [A[0] + 0.95, A[2]]], 1.4, 0.08, wood);
    bars(b, [[[A[0] - 1.1, 1.36, A[2]], [A[0] + 1.1, 1.36, A[2]], 0.12]], wood);

    // ---- thin bricks in stacks, dressed stone, a cart
    const st: Bx[] = [[13.8, 0.05, 6.4, 2.4, 1.3, 1.1], [16.4, 0.05, 6.2, 1.8, 1.0, 1.1], [14.0, 0.05, 8.4, 2.0, 0.8, 1.1], [16.6, 0.05, 8.4, 1.4, 1.25, 1.1]];
    b.loose(() => {
      boxes(b, st, P.lakhauri);
      boxes(b, st.flatMap(([x, y, z, w, h, d]) => Array.from({ length: Math.floor(h / 0.2) }, (_, i) => [x, y + 0.1 + i * 0.2, z, w + 0.03, 0.035, d + 0.03] as Bx)), tint(P.lakhauri, -0.1));
    });
    boxes(b, [[8.6, 0.05, 6.2, 1.5, 0.5, 0.8], [8.8, 0.05, 7.4, 1.6, 0.45, 0.7], [8.5, 0.55, 6.3, 1.2, 0.4, 0.7]], P.buffSandstone);
    b.log(0.24, 2.6, P.buffSandstone, { at: [8.4, 0.05, 4.4], segs: 8 });
    scatter(b, 6.6, 6.6, 1.6, 1.8, 20, 0.1, P.buffSandstone);
    bullockCart(b, [10.2, 0.05, 12.6], Math.PI / 2, { load: P.whitewash });
    neem(b, 11, [-2.6, 0, -13.2], { seed: 5 });
    neem(b, 8.5, [16.4, 0, 1.0], { seed: 11 });

    b.collider(6.4, 6.4, { at: K }); b.collider(8.4, 2, { at: [K[0] + 6.6, 0, K[2] - 0.6] }); b.collider(S.w, S.d, { at: [S.x, 0, S.z] });
    b.collider(4.4, 9.4, { at: B }); b.collider(5.8, 5.8, { at: M }); b.collider(3.6, 0.8, { at: A }); b.collider(5, 3.4, { at: [15.2, 0, 7.3] });

    // ================= the Mughal yard
    if (later) {
      b.jali(1.5, 1.9, P.sikriRed, { at: [-2.2, 0.12, 13.0], pattern: 'star', backing: null, deep: true, rotY: 0.15, jitter: false });
      b.group({ at: [4.8, 0.05, 13.4], rotY: -0.2 }, () => b.archway(2.6, 2.7, P.buffSandstone, { shape: 'cusped', t: 0.35, open: 1.7, openH: 2.2, jitter: false }));
      bars(b, [[[-2.2, 1.5, 12.95], [-2.3, 0.05, 12.0], 0.09], [[4.7, 2.3, 13.2], [4.5, 0.05, 11.9], 0.1]], wood, { jitter: false });
    }
  },
};
