import { P, donkey, mix, tint, type BuildingDef, type Vec3 } from '@ah/kit';
import { Q, SHADE, barrel, bullseyes, bx, flats, floors, heap, oilLamp, quads, rounds, shell, smoke, solid, stokeHole, stones, wall } from './shared';

/*
 * 20 x 12.4 m, the lane at +Z. Left to right: the dressing room, square, under a tiled roof with a timber lantern; the
 * narrow warm room; the hot room under the big dome at the front with two cells behind it; the tank and the furnace at the
 * right end. Cut open, the front halves of the domes and the roofs in front of them are off, and the front and right
 * walls of the hot room are down to sitting height.
 */
const X = [-10, -2.4, 0.7, 7.5, 10], ZF = 6.2, ZB = -6.2, ZM = -1.1; // walls left to right, lane, back, hot room | cells
const T = 0.75, HD = 3.9, H = 3.3, FL = 0.12;
const HX = (X[2] + X[3]) / 2, HZ = (ZM + ZF) / 2, DX = (X[0] + X[1]) / 2, DZ = 1.6;
const GLASS = [0x7fa694, 0x8fa6b4, 0xb9b08a];
const BACK = { start: Math.PI / 2, sweep: Math.PI }, FORE = { start: -Math.PI / 2, sweep: Math.PI };

export const hammam: BuildingDef = {
  id: 'hammam',
  name: 'Hammam (steam bath)',
  style: 'Ottoman provincial',
  date: 'sixteenth century',
  summary:
    'Corinth surrendered to the Ottoman army in 1458, and a town with mosques needed a bath, for a full wash comes before the Friday prayer. The Roman order of cool, warm and hot rooms had lived on in Byzantine and Muslim towns alike. Corinth itself had small baths of that kind in the twelfth century. ' +
    'Bathers sat on the warm floor in the steam and poured water over themselves from basins. There was no pool, because washing should be done in running water. ' +
    'Women and men came at different hours. For women it was also a place to meet and talk for half a day. From the lane one sees little more than domes and a low door.',
  materials: ['rubble and mortar', 'fired brick (domes and arches)', 'waterproof plaster', 'marble (floor and basins)', 'timber and clay tiles (dressing room)'],
  influences: ['sinan-dome'],
  modelledOn:
    'The type, made small and plain. A ruined Ottoman bath is reported at Ancient Corinth, but no plan or date of it could be found, so the plan, the sizes and the date here are assumed. ' +
    'The bath in Kapodistriou Street at Nafplio, of the eighteenth century, gives the rings of light holes in the dome and the shared use by men and women. It was working about 1800, when William Gell saw it.',
  lookFor: [
    { label: 'Glass eyes', note: 'Thick round glasses set in the dome. They let in light and keep steam and eyes out. The hot room has no other window.', at: [HX, 6.35, HZ - 1.4] },
    { label: 'Dressing room (soyunmalik)', note: 'The one room with a timber roof, since it stays dry. Its lantern lets out the damp air.', at: [DX, 6.6, 0] },
    { label: 'Low door', note: 'One had to stoop. A small opening keeps the heat in, and nobody can look in from the lane.', at: [DX, 1.5, ZF + 0.1] },
    { label: 'Belly stone', note: 'A warm slab in the middle of the hot room, where one lay to be scrubbed.', at: [HX, 0.8, HZ] },
    { label: 'Basins (kurna)', note: 'Warm and cold water ran into small marble bowls without a drain. It was scooped out and ran away over the floor.', at: [HX - 1.6, 1, ZM + 0.75] },
    { label: 'Tank and furnace', note: 'The fire heats a copper set in the tank, and its smoke passes under the hot floor.', at: [8.9, 3.2, -1.6] },
  ],
  build(b) {
    const cut = b.cutaway, rub = mix(P.rubble, P.limestone, 0.3), dome = tint(P.cisternPlaster, 0.04), roof = tint(P.cisternPlaster, -0.02), inner = P.vaultPlaster, marble = P.marble;
    const low = cut ? 0.95 : H;

    // ---- walls
    const door = { at: DX, w: 1.05, h: 1.65 };
    wall(b, 'x', ZF - T / 2, X[0], X[1], HD, T, rub, [door]);
    wall(b, 'z', X[0] + T / 2, ZB, ZF - T, HD, T, rub);
    wall(b, 'x', ZB + T / 2, X[0] + T, X[1], HD, T, rub);
    wall(b, 'z', X[1], ZB + T, ZF - T, HD, T, rub, [{ at: 3.6, w: 0.95, h: 1.8 }]);
    wall(b, 'x', ZF - T / 2, X[1], X[2], H, T, rub);
    wall(b, 'x', ZF - T / 2, X[2], X[3], low, T, rub);
    wall(b, 'x', ZB + T / 2, X[1], X[3], H, T, rub);
    wall(b, 'z', X[2], ZB + T, ZF - T, H, T, rub, [{ at: 1.2, w: 0.9, h: 1.75 }]);
    wall(b, 'z', X[3] - T / 2, ZM, ZF - T, low, T, rub);
    wall(b, 'z', X[3] - T / 2, ZB + T, ZM, H, T, rub);
    stones(b, X[1] - X[0], HD, rub, [DX, 0, ZF], '+z', 26, [{ x: 0, w: 1.7, h: 2.2 }], 4);
    stones(b, X[2] - X[1], H, rub, [(X[1] + X[2]) / 2, 0, ZF], '+z', 8, [], 6);
    stones(b, X[3] - X[2], low, rub, [HX, 0, ZF], '+z', cut ? 5 : 16, [], 5);
    stones(b, ZF - ZB, HD, rub, [X[0], 0, 0], '-x', 30, [], 7);
    stones(b, X[3] - X[0], H, rub, [(X[0] + X[3]) / 2, 0, ZB], '-z', 40, [], 8);
    // the door: a pointed arch of brick over a low opening, old marble for jambs
    const y = 1.65;
    b.sym((s) => bx(b, DX + s * 0.68 - 0.15, DX + s * 0.68 + 0.15, 0, y, ZF - 0.1, ZF + 0.1, marble));
    bx(b, DX - 0.95, DX + 0.95, y, y + 0.28, ZF - 0.1, ZF + 0.12, marble);
    b.extrude([[-0.95, 0], [0.95, 0], [0.62, 0.55], [0, 0.95], [-0.62, 0.55]], 0.1, P.brickRed, { at: [DX, y + 0.28, ZF], ...Q });
    b.extrude([[-0.7, 0], [0.7, 0], [0.45, 0.4], [0, 0.68], [-0.45, 0.4]], 0.1, inner, { at: [DX, y + 0.28, ZF + 0.03], ...Q });
    bx(b, DX - 0.52, DX + 0.52, FL, y, ZF - 0.4, ZF - 0.32, P.oak);
    b.loose(() => { b.box(0.8, 0.65, 0.04, 0xc9b8a4, { at: [DX, 0.95, ZF - 0.28], ...Q }); }); // the towel hung out while the women bathe
    // small high windows of the dressing room
    rounds(b, [[-2.3, 2.6, 0.6, 0.8], [2.3, 2.6, 0.6, 0.8]], 'arch', SHADE, [DX, 0, ZF], '+z', 0.1);
    rounds(b, [[-1.6, 2.6, 0.6, 0.8], [-4, 2.6, 0.6, 0.8]], 'arch', SHADE, [X[0], 0, 0], '-x', 0.1);
    rounds(b, [[2.2, 2.6, 0.6, 0.8]], 'arch', SHADE, [DX, 0, ZB], '-z', 0.1);

    // ---- floors
    floors(b, [[X[0] + T, X[1], ZB + T, ZF - T]], FL, mix(P.paving, P.terracotta, 0.15));
    floors(b, [[X[1] + T / 2, X[3] - T, ZB + T, ZF - T]], FL, marble);

    // ---- the dressing room's roof: four tiled slopes up to a timber lantern
    lanternRoof(b, cut);

    // ---- terrace and domes of the vaulted rooms
    const flat = (x0: number, x1: number, z0: number, z1: number) => { if (z1 > z0) bx(b, x0, x1, H, H + 0.22, z0, z1, roof); };
    flat(X[1], X[2], ZB, cut ? 0 : ZF);
    flat(X[2], X[3], ZB, cut ? HZ - 0.4 : ZF);
    const halves = cut ? [BACK] : [BACK, FORE];
    const put = (x: number, z: number, r: number, k: number, rings: [number, number][], parts: { start: number; sweep: number }[], glow = false) => {
      for (const p of parts) {
        b.lathe([[r + 0.32, 0], [r + 0.32, 0.45], [r - 0.05, 0.62]], tint(dome, -0.03), { at: [x, H + 0.2, z], segs: 4, ...p, ...Q });
        shell(b, [x, H + 0.68, z], r, k, dome, { ...p, segs: r > 2 ? 9 : 6 });
        bullseyes(b, [x, H + 0.68, z], r, k, rings, GLASS, { ...p, size: r > 2 ? 0.17 : 0.13, glow });
      }
    };
    put(HX, HZ, 3, 0.78, [[0.42, 7], [0.8, 5], [1.18, 3]], halves, true);
    const cz = (ZB + ZM) / 2;
    for (const x of [X[2] + 1.75, X[3] - 1.75]) put(x, cz, 1.35, 0.75, [[0.55, 4], [1.05, 2]], [BACK, FORE]);
    const wx = (X[1] + X[2]) / 2;
    put(wx, -3.2, 1.05, 0.72, [[0.7, 3]], [BACK, FORE]);
    if (!cut) put(wx, 2.6, 1.05, 0.72, [[0.7, 3]], [BACK, FORE]);

    // ---- tank and furnace at the right end
    bx(b, X[3], X[4], 0, 2.7, ZB, 2.4, rub);
    solid(b, X[3], X[4], ZB, 2.4);
    barrel(b, (X[3] + X[4]) / 2, ZB, 2.4, 2.7, X[4] - X[3], 0.95, roof, { lid: true, n: 7 });
    stones(b, 2.4 - ZB, 2.7, rub, [X[4], 0, (2.4 + ZB) / 2], '+x', 18, [], 9);
    stokeHole(b, [(X[3] + X[4]) / 2, 0, 2.4], '+z', 0.9, 1, P.brickRed);
    bx(b, X[4] - 0.65, X[4] - 0.15, 3, 4.9, 1.5, 2, P.brickRed);
    b.loose(() => { smoke(b, [X[4] - 0.4, 4.9, 1.75], 0.3, 0xd6d2ca, 3, -0.4); });
    b.loose(() => { for (let r = 0; r < 3; r++) for (let i = 0; i < 3 - r; i++) b.log(0.13, 1.5, (r + i) % 2 ? P.bark : P.oak, { at: [9.5 - r * 0.02, r * 0.23, 3.3 + r * 0.14 + i * 0.28], axis: 'x', segs: 6, ...Q }); });
    heap(b, [8.1, 0, 5.4], 0.5, 0.28, P.concreteDark);
    donkey(b, [9.2, 0, 5.6], -1.2, { panniers: P.bark });
    oilLamp(b, [DX + 1.25, 1.95, ZF + 0.16], 2, 0.04);
    if (!cut) return;

    // ---- inside: the warm slab, basins, the doors of the cells
    b.cyl(1.35, 0.42, tint(marble, -0.05), { at: [HX, FL, HZ], segs: 8, rotY: Math.PI / 8, ...Q });
    b.cyl(1.45, 0.08, marble, { at: [HX, FL + 0.42, HZ], segs: 8, rotY: Math.PI / 8, ...Q });
    const zc = ZM;
    wall(b, 'x', zc, X[2] + T / 2, X[3] - T, H, 0.6, inner, [{ at: X[2] + 1.55, w: 0.8, h: 1.75 }, { at: X[3] - 1.75, w: 0.8, h: 1.75 }], false);
    bx(b, HX - 0.3, HX + 0.3, FL, H, ZB + T, zc - 0.3, inner);
    const kurna = (x: number, z: number, tap = false) => {
      b.cyl(0.36, 0.55, marble, { at: [x, FL, z], rTop: 0.44, segs: 8, ...Q });
      b.cyl(0.33, 0.02, P.water, { at: [x, FL + 0.55, z], segs: 8, mat: 'glass', ...Q });
      if (tap) b.box(0.1, 0.12, 0.2, P.bronze, { at: [x, FL + 0.95, z - 0.37], ...Q });
    };
    kurna(HX - 1.0, zc + 0.75, true); kurna(HX + 0.9, zc + 0.75, true);
    kurna(X[2] + T / 2 + 0.5, HZ + 1.4); kurna(X[3] - T - 0.5, HZ + 0.6);
    bx(b, X[2] + T / 2, X[3] - T, FL, FL + 0.16, zc + 0.3, zc + 0.42, marble);
    floors(b, [[HX - 2.6, HX - 1.5, HZ - 0.12, HZ + 0.12], [HX + 1.5, HX + 2.6, HZ - 0.12, HZ + 0.12]], FL + 0.012, tint(P.marbleRed, 0.05));
    // warm room: a bench along the wall
    bx(b, X[1] + T / 2, X[1] + T / 2 + 0.55, FL, FL + 0.45, -4.6, 2.6, inner);
    // dressing room: raised benches with mats, a rail of towels, a small fountain
    const x0 = X[0] + T, x1 = X[1] - T / 2;
    bx(b, x0, x0 + 1.5, FL, 0.7, ZB + T, ZF - T - 0.5, P.pine);
    bx(b, x0 + 1.5, x1, FL, 0.7, ZB + T, ZB + T + 1.5, P.pine);
    b.loose(() => { for (const [z, c] of [[-2.6, 0xb0563f], [-0.4, 0x6f8596], [1.8, 0xd8c8a4], [4, 0xb0563f]]) b.box(1.2, 0.08, 1.7, c, { at: [x0 + 0.75, 0.7, z], ...Q }); });
    b.beam([x0 + 0.1, 2.3, -4.6], [x0 + 0.1, 2.3, 4], 0.06, 0.06, P.oak, Q);
    b.loose(() => { for (let i = 0; i < 4; i++) b.box(0.04, 0.8, 0.9, [0xe6dcc8, 0xc58c72, 0xe6dcc8, 0x8fa0ac][i], { at: [x0 + 0.1, 1.5, -3.6 + i * 2], ...Q }); });
    b.cyl(0.7, 0.4, marble, { at: [DX + 0.6, FL, DZ], segs: 8, ...Q });
    b.cyl(0.58, 0.02, P.water, { at: [DX + 0.6, FL + 0.4, DZ], segs: 8, mat: 'glass', ...Q });
  },
};

/** Four slopes of clay tile rising to a square lantern of posts and slats under its own small roof. */
function lanternRoof(b: Parameters<BuildingDef['build']>[0], cut: boolean) {
  const o = 0.35, x0 = X[0] - o + 0.1, x1 = X[1] + T / 2 + 0.1, z0 = ZB - o + 0.1, z1 = ZF + o, y0 = HD, y1 = HD + 1.75, r = 0.9;
  const cx = DX, cz = DZ - 1.6, c = P.coppi;
  const E: Vec3[] = [[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0]], I: Vec3[] = [[cx - r, y1, cz + r], [cx + r, y1, cz + r], [cx + r, y1, cz - r], [cx - r, y1, cz - r]];
  const lift = (v: Vec3, d: number): Vec3 => [v[0], v[1] + d, v[2]];
  for (let i = 0; i < 4; i++) {
    if (cut && (i === 0 || i === 1)) continue;
    const j = (i + 1) % 4, A = E[i], B = E[j], C = I[j], D = I[i];
    quads(b, [[lift(A, 0.12), lift(B, 0.12), lift(C, 0.12), lift(D, 0.12)], [A, B, lift(B, 0.12), lift(A, 0.12)], [B, A, D, C]], c);
    // rows of cover tiles running up the slope, cut short at the hips
    const L = Math.hypot(B[0] - A[0], B[2] - A[2]), n = Math.round(L / 0.62), ux = (B[0] - A[0]) / L, uz = (B[2] - A[2]) / L;
    const along = (v: Vec3) => (v[0] - A[0]) * ux + (v[2] - A[2]) * uz, a = along(D), d = along(C), F = [D[0] - A[0] - ux * a, D[1] - A[1], D[2] - A[2] - uz * a];
    for (let k = 1; k < n; k++) {
      const u = (k / n) * L, t = u < a ? u / a : u > d ? (L - u) / (L - d) : 1;
      if (t < 0.15) continue;
      const s: Vec3 = [A[0] + ux * u, A[1] + 0.15, A[2] + uz * u];
      b.beam(s, [s[0] + F[0] * t, s[1] + F[1] * t, s[2] + F[2] * t], 0.17, 0.09, tint(c, k % 2 ? -0.03 : 0.02), Q);
    }
  }
  for (const i of cut ? [2, 3] : [0, 1, 2, 3]) b.beam(lift(E[i], 0.17), lift(I[i], 0.17), 0.24, 0.12, tint(c, -0.05), Q);
  if (cut) for (const i of [0, 1]) b.beam(lift(E[i], -0.02), lift(I[i], -0.02), 0.16, 0.16, P.oak, Q);
  if (cut) { b.beam([x0 + 0.5, y0, cz + r], [x1 - 0.4, y0, cz + r], 0.18, 0.2, P.oak, Q); b.sym((s) => b.beam([cx + s * r, y0, cz + r], [cx + s * r, y1, cz + r], 0.14, 0.14, P.oak, Q)); }
  // the lantern
  b.sym((s) => b.sym((t) => b.box(0.13, 0.95, 0.13, P.oak, { at: [cx + s * (r - 0.07), y1 + 0.05, cz + t * (r - 0.07)], ...Q })));
  for (const h of [0, 0.9]) for (const s of [-1, 1]) { b.box(r * 2 + 0.08, 0.12, 0.14, P.oak, { at: [cx, y1 + h, cz + s * (r - 0.05)], ...Q }); b.box(0.14, 0.12, r * 2 + 0.08, P.oak, { at: [cx + s * (r - 0.05), y1 + h, cz], ...Q }); }
  for (const f of ['+x', '-x', '+z', '-z'] as const) flats(b, Array.from({ length: 5 }, (_, i): [number, number, number, number] => [-0.62 + i * 0.31, 0.1, 0.07, 0.82]), P.pine, [cx + (f === '+x' ? r - 0.08 : f === '-x' ? -r + 0.08 : 0), y1, cz + (f === '+z' ? r - 0.08 : f === '-z' ? -r + 0.08 : 0)], f, 0);
  const t = r + 0.3, yt = y1 + 1.02, top: Vec3 = [cx, yt + 0.65, cz], K: Vec3[] = [[cx - t, yt, cz + t], [cx + t, yt, cz + t], [cx + t, yt, cz - t], [cx - t, yt, cz - t]];
  quads(b, K.map((k, i): [Vec3, Vec3, Vec3, Vec3] => [k, K[(i + 1) % 4], top, top]), c);
  quads(b, [[K[3], K[2], K[1], K[0]]], P.pine);
}
