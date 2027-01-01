import { P, mix, pine, tint, type Builder, type Vec3 } from '@ah/kit';
import { FRESH, KEEP, ROCK, WORN, keep, type KeepLook } from './keep';
import { Bag, VOID, boarding, cherry, flight, gablet, gatelet, irimoya, kirizuma, lantern, pent, screens, shuttered, signpost, timberBridge, wallFrame, type Pt } from './shared';

/*
 * One castle in three stages: the keep of 1606, the park of 1878 and the museum of 1987. Everything
 * that survives is built here once, with the same numbers. The ground at the edge of the plot is
 * y = 0 and nothing is dug. From the front (+Z) to the back:
 *
 *   foot (level 0)          the palace, x -40 to -2, z 14 to 46; the approach beside it, x 0 to 9
 *   gate bailey (5.5 m)     top x 12 to 34, z 20 to 38: a separate block of stone, reached by a stair
 *   dry moat (level 0)      between it and the main bailey, z 10 to 18; the bridge crosses it at x 22
 *   main bailey (5.5 m)     top x -38.5 to 38.5, z -43.5 to 8; the balance-beam turret on its front edge
 *   inner bailey (7.3 m)    top x -32 to 34, z -41 to -9; the keep on it at (2, -26)
 */
export const MAIN = 5.5;
export const INNER = 7.3;
export const KEEP_AT: Vec3 = [2, INNER, -26];
export const BRIDGE_X = 22;

export type Phase = 'edo' | 'park' | 'museum';

const TIMBER = P.sugiBoard;

/** The stone terraces: the same stones from 1606 to today, only the ground on top changes. */
function terraces(b: Builder, ground: number, court: number) {
  // filled stone bases: solid ground
  b.solid(() => {
    const stone = { style: 'uchikomi' as const, moss: P.ishigakiMoss, corner: tint(P.ishigaki, 0.04) };
    // the front, seen close from the approach, in smaller stones than the long sides
    b.stoneBase(77, 51.5, MAIN, P.ishigaki, { at: [0, 0, -17.75], ...stone, stone: 2.0, only: ['+z'], top: ground });
    b.stoneBase(77, 51.5, MAIN, P.ishigaki, { at: [0, -0.03, -17.75], ...stone, stone: 2.9, only: ['+x', '-x', '-z'], top: ground, seed: 9 });
    b.stoneBase(22, 18, MAIN, P.ishigaki, { at: [23, 0, 29], ...stone, stone: 1.9, top: ground, seed: 5 });
    b.stoneBase(66, 32, INNER - MAIN, ROCK, { at: [1, MAIN, -25], style: 'nozura', batter: 0.55, stone: 3.0, top: court, moss: P.ishigakiMoss, seed: 7 });
    // steps up to the inner bailey, and the long stair to the gate bailey
    flight(b, 5, 0, INNER - MAIN, 3.0, 6, tint(P.ishigaki, 0.02), [6.5, MAIN, -5.8]);
    flight(b, 5.4, 0, MAIN, 10.4, 16, tint(P.ishigaki, 0.02), [1.6, 0, 32], -Math.PI / 2);
  });
}

/**
 * The left half of the front wall as rebuilt in 1854: fitted stones laid corner down (otoshi-zumi),
 * a skin just proud of the old wall and following its curve.
 */
function rebuiltWall(b: Builder) {
  b.solid(() => {
    const x0 = 7.6, x1 = 20.0, h = MAIN, batter = 0.36 * h;
    const z = (v: number) => 8 + batter * Math.pow(1 - Math.min(1, Math.max(0, v)), 1.7);
    const at = (x: number, v: number, out: number): Vec3 => [x, v * h, z(v) + out];
    const back = new Bag();
    for (let i = 0; i < 6; i++) back.quad(at(x0, i / 6, 0.15), at(x1, i / 6, 0.15), at(x1, (i + 1) / 6, 0.15), at(x0, (i + 1) / 6, 0.15));
    back.add(b, tint(P.ishigaki, -0.16), { jitter: false });
    const bags = [new Bag(), new Bag(), new Bag()];
    const nx = 8, ny = 4;
    const cw = (x1 - x0) / nx, ch = 1 / ny;
    for (let j = 0; j <= ny * 2; j++) {
      for (let i = 0; i <= nx; i++) {
        const cx = x0 + (i + (j % 2 ? 0.5 : 0)) * cw, cv = (j * ch) / 2;
        const k = 0.94;
        const pts = ([[0, -0.5], [0.5, 0], [0, 0.5], [-0.5, 0]] as Pt[]).map(([u, v]) => [Math.min(x1, Math.max(x0, cx + u * cw * k)), Math.min(1, Math.max(0, cv + v * ch * k))] as Pt);
        if (cx > x1 + 0.1) continue;
        const g = bags[(i * 7 + j * 3) % 3];
        g.quad(at(pts[0][0], pts[0][1], 0.21), at(pts[1][0], pts[1][1], 0.21), at(pts[2][0], pts[2][1], 0.21), at(pts[3][0], pts[3][1], 0.21));
      }
    }
    bags.forEach((g, i) => g.add(b, tint(P.ishigaki, 0.02 + i * 0.03), { jitter: false }));
  });
}

interface Look {
  wall: number;
  tile: number;
  tileOld: number;
}

/** A two-storey turret: `w` × `d` below, its upper storey set in. */
export function turret(b: Builder, w: number, d: number, at: Vec3, k: Look, o: { front: '+z' | '-z' | '+x' | '-x'; side: '+z' | '-z' | '+x' | '-x'; ridge?: 'x' | 'z' }) {
  const roof = { color: k.tile, ridgeColor: k.tileOld, soffit: P.shikkui };
  b.group({ at }, () => {
    b.box(w, 3.1, d, k.wall, { jitter: false });
    boarding(b, w, d, 1.0, [0, 0, 0], { step: 2 });
    const uw = w - 1.7, ud = d - 1.7;
    pent(b, uw, ud, 1.65, 0.9, [0, 2.8, 0], roof, 0.08);
    b.box(uw, 2.4, ud, k.wall, { at: [0, 3.1, 0], jitter: false });
    irimoya(b, uw, ud, 2.0, [0, 5.45, 0], roof, { ridge: o.ridge, overhang: 0.9, verge: 0.4, wall: k.wall });
    for (const s of [o.front, o.side]) {
      const deep = s === '+z' || s === '-z';
      const sg = s[0] === '+' ? 1 : -1;
      const p = (half: number, y: number): Vec3 => (deep ? [0, y, sg * half] : [sg * half, y, 0]);
      shuttered(b, [-1.4, 1.4], 0.95, 0.9, p((deep ? d : w) / 2, 1.15), s);
      shuttered(b, [0], 1.0, 0.85, p((deep ? ud : uw) / 2, 4.1), s);
    }
  });
  b.collider(w, d, { at: [at[0], 0, at[2]] });
}

/** The balance-beam turret (Tenbin-yagura): a gate gallery with a turret at each end, and the bridge before it. */
function balanceGate(b: Builder, k: Look) {
  const X = BRIDGE_X, z = 5.0, D = 4.6, half = 8.2;
  turret(b, 6, 6.4, [X - 11.1, MAIN, z - 0.7], k, { front: '+z', side: '-x', ridge: 'z' });
  turret(b, 6, 6.4, [X + 11.1, MAIN, z - 0.7], k, { front: '+z', side: '+x', ridge: 'x' });
  b.group({ at: [X, MAIN, z] }, () => {
    b.sym((s) => {
      b.box(half - 1.7, 3.3, D, k.wall, { at: [s * (half + 1.7) / 2, 0, 0], jitter: false });
      b.collider(half - 1.7, D, { at: [X + s * (half + 1.7) / 2, 0, z] });
      for (const [f, zz] of [['+z', D / 2], ['-z', -D / 2]] as const) shuttered(b, [-1.4, 1.4], 1.0, 0.85, [s * (half + 1.7) / 2, 1.35, zz], f);
    });
    // the gate passage: posts, a heavy lintel, the doors folded back in the dark, a timbered front above
    b.box(3.4, 0.9, D, k.wall, { at: [0, 2.6, 0], jitter: false });
    for (const s of [1, -1]) for (const zz of [D / 2 - 0.05, -D / 2 + 0.05]) b.box(0.42, 2.7, 0.42, TIMBER, { at: [s * 1.55, 0, zz], jitter: false });
    for (const zz of [D / 2 + 0.02, -D / 2 - 0.02]) b.box(4.2, 0.46, 0.4, TIMBER, { at: [0, 2.35, zz], jitter: false });
    b.sym((s) => b.box(0.12, 2.35, 1.5, tint(TIMBER, -0.08), { at: [s * 1.42, 0, 0.9], jitter: false }));
    kirizuma(b, half * 2 + 0.3, D, 1.9, k.tile, { at: [0, 3.3, 0], overhang: 0.9, verge: 0.1, ridgeColor: k.tileOld, wall: k.wall });
  });
  timberBridge(b, X, 7.4, 20.6, MAIN + 0.05, 3.8, 0, P.hinokiAged);
}

// ------------------------------------------------------------------ the palace at the foot

/** One hall of the palace: plaster and screens round a raised floor, under a hip-and-gable roof. */
function hall(b: Builder, x: number, z: number, w: number, d: number, k: Look, timber: number, o: { rise?: number; ridge?: 'x' | 'z'; open?: ('+z' | '-z' | '+x' | '-x')[]; gabled?: boolean }) {
  const h = 3.5, fl = 0.55;
  b.group({ at: [x, 0, z] }, () => {
    b.box(w, h, d, k.wall, { jitter: false });
    b.box(w + 0.1, 1.15, d + 0.1, tint(timber, -0.03), { jitter: false });
    for (const s of o.open ?? []) {
      const alongX = s === '+z' || s === '-z';
      const sg = s[0] === '+' ? 1 : -1;
      const len = alongX ? w : d, dist = (alongX ? d : w) / 2;
      screens(b, -len / 2 + 0.3, len / 2 - 0.3, 1.85, alongX ? [0, fl, sg * dist] : [sg * dist, fl, 0], s, timber);
      const c = sg * (dist + 0.6);
      b.box(alongX ? w + 0.4 : 1.2, 0.14, alongX ? 1.2 : d + 0.4, timber, { at: alongX ? [0, fl - 0.14, c] : [c, fl - 0.14, 0], jitter: false });
    }
    const rise = o.rise ?? d * 0.36;
    if (o.gabled) kirizuma(b, w, d, rise, k.tile, { at: [0, h, 0], ridge: o.ridge, overhang: 1.1, verge: 0.7, ridgeColor: k.tileOld, wall: k.wall, barge: timber, soffit: timber });
    else irimoya(b, w, d, rise, [0, h, 0], { color: k.tile, ridgeColor: k.tileOld, soffit: timber }, { ridge: o.ridge, overhang: 1.5, verge: 0.7, barge: timber, wall: k.wall, ridgeH: 0.42 });
  });
  b.collider(w, d, { at: [x, 0, z] });
}

/** The Noh stage of 1800: four posts, a pine on the back boards, a bridgeway off to the left. */
function nohStage(b: Builder, x: number, z: number, k: Look) {
  const wood = P.hinokiAged;
  b.group({ at: [x, 0, z] }, () => {
    b.box(6.2, 0.85, 7.4, tint(wood, 0.05), { at: [0, 0, -0.6], jitter: false });
    for (const sx of [-1, 1]) for (const zz of [2.7, -2.7]) b.box(0.24, 3.1, 0.24, wood, { at: [sx * 2.7, 0.85, zz], jitter: false });
    b.box(5.6, 3.0, 0.14, tint(wood, 0.03), { at: [0, 0.85, -3.9], jitter: false });
    b.box(5.9, 0.3, 0.26, wood, { at: [0, 3.7, 2.7], jitter: false });
    b.sym((s) => b.box(0.26, 0.3, 6.8, wood, { at: [s * 2.7, 3.7, -0.6], jitter: false }));
    const T = new Bag(), G = new Bag();
    T.quad([-0.3, 1.0, -3.8], [0.1, 1.0, -3.8], [0.5, 2.9, -3.8], [0.2, 2.9, -3.8]);
    for (const [cx, cy, r] of [[0.5, 3.0, 0.75], [-0.7, 2.4, 0.6], [1.3, 2.1, 0.55]]) G.flat([[-r, 0], [-r * 0.6, r * 0.45], [0, r * 0.6], [r * 0.6, r * 0.45], [r, 0]], (u, v) => [cx + u, cy + v, -3.79]);
    T.add(b, P.bark, { jitter: false });
    G.add(b, P.leafDark, { jitter: false });
    irimoya(b, 5.8, 6.6, 2.4, [0, 4.0, -0.5], { color: k.tile, ridgeColor: k.tileOld, soffit: wood }, { ridge: 'z', overhang: 1.2, gableAt: 0.2, verge: 0.6, barge: wood, wall: wood });
    // the bridgeway
    b.box(6.4, 0.75, 1.9, tint(wood, 0.02), { at: [-6.2, 0, -2.4], jitter: false });
    for (const xx of [-4.6, -7.0, -9.2]) for (const zz of [-1.55, -3.25]) b.box(0.16, 2.1, 0.16, wood, { at: [xx, 0.75, zz], jitter: false });
    kirizuma(b, 6.2, 1.9, 0.7, k.tile, { at: [-6.3, 2.85, -2.4], overhang: 0.5, verge: 0.2, ridgeColor: k.tileOld, soffit: wood, barge: wood, wall: wood, thick: 0.12 });
  });
  b.collider(6.2, 7.4, { at: [x, 0, z - 0.6] });
}

export const PALACE = { hall: [-11.5, 36.5], shoin: [-29, 37], noh: [-22, 26.4], office: [-9.5, 22], private: [-33, 19] } as const;

/** The entrance hall with its porch: the front of the palace of 1615 to 1622. */
function palaceFront(b: Builder, k: Look, timber: number) {
  const [x, z] = PALACE.hall;
  hall(b, x, z, 14, 9.6, k, timber, { open: ['-x'], rise: 3.6 });
  b.group({ at: [x, 0, z + 4.8] }, () => {
    b.box(4.2, 0.34, 2.4, timber, { at: [0, 0, 1.3], jitter: false });
    b.box(3.6, 2.2, 0.08, VOID, { at: [0, 0.34, 0.08], jitter: false });
    for (const s of [1, -1]) b.box(0.24, 2.85, 0.24, timber, { at: [s * 2.0, 0, 2.4], jitter: false });
    b.box(4.8, 0.3, 0.26, timber, { at: [0, 2.7, 2.4], jitter: false });
    gablet(b, 'wave', 5.4, 1.0, 3.2, [0, 3.0, 3.0], '+z', { roof: k.tile, ridge: k.tileOld, barge: timber, wall: P.shikkui });
  });
}

/** The rest of the palace: audience hall, offices, private rooms, passages, garden and outer wall. */
function palaceRest(b: Builder, k: Look, timber: number) {
  hall(b, PALACE.shoin[0], PALACE.shoin[1], 14, 9, k, timber, { open: ['-z', '+z'], rise: 3.4 });
  hall(b, PALACE.office[0], PALACE.office[1], 11, 10, k, timber, { open: ['+x'], ridge: 'z', rise: 3.5 });
  hall(b, PALACE.private[0], PALACE.private[1], 12, 7, k, timber, { open: ['+z'], rise: 2.7 });
  // passages between them
  for (const [x, z, w, d, r] of [[-20.2, 37, 3.6, 3, 'x'], [-9.5, 29.4, 3, 4.8, 'z'], [-20.9, 18, 12.2, 3, 'x']] as const) {
    b.box(w, 2.7, d, k.wall, { at: [x, 0, z], jitter: false });
    kirizuma(b, w, d, 1.0, k.tile, { at: [x, 2.7, z], ridge: r, overhang: 0.7, verge: 0, ridgeColor: k.tileOld, soffit: timber, barge: timber, wall: k.wall });
    b.collider(w, d, { at: [x, 0, z] });
  }
  // a pond garden between the audience hall and the private rooms
  const pond: Pt[] = [[-3.6, 0.2], [-2.4, 1.6], [-0.4, 1.3], [1.6, 2.0], [3.4, 0.8], [2.8, -1.0], [0.6, -0.9], [-1.4, -1.9], [-3.2, -1.3]];
  const T = new Bag(), S = new Bag();
  T.flat(pond, (u, v) => [u, 0.13, v]);
  T.add(b, P.water, { at: [-34, 0, 27.4], jitter: false, mat: 'glass' });
  pond.forEach(([u, v], i) => {
    const r = 0.42 + ((i * 37) % 10) * 0.03;
    S.box(u - r, u + r, 0, 0.34 + ((i * 13) % 5) * 0.07, v - r * 0.8, v + r * 0.8);
  });
  S.add(b, P.ishigakiMoss, { at: [-34, 0, 27.4], jitter: false });
  // the outer wall, its gate opposite the porch
  const wall = { color: k.wall, capColor: k.tile, footing: 0.4 };
  const gx = PALACE.hall[0];
  b.plasterWall(38, 2.3, { at: [-21, 0, 46.2], ...wall, gate: { w: 3.6, at: gx + 21, roof: false } });
  gatelet(b, 3.6, 2.9, [gx, 0, 46.2], timber, k.tile, k.tileOld);
  b.plasterWall(32.4, 2.3, { at: [-2, 0, 30], facing: '+x', ...wall });
  b.plasterWall(32.4, 2.3, { at: [-40, 0, 30], facing: '-x', ...wall });
  b.collider(0.6, 32.4, { at: [-2, 0, 30] });
  b.collider(0.6, 32.4, { at: [-40, 0, 30] });
  b.collider(26.5, 0.6, { at: [-26.7, 0, 46.2] });
  b.collider(7.5, 0.6, { at: [-5.8, 0, 46.2] });
}

// ------------------------------------------------------------------ the whole castle

function mainWalls(b: Builder, k: Look) {
  const w = { color: k.wall, capColor: k.tile, footing: 0.25 };
  const y = MAIN;
  b.plasterWall(38.6, 2.1, { at: [-11.6, y, 7.4], ...w, loopholes: 'mixed', loopSpacing: 5.4 });
  b.plasterWall(45, 2.1, { at: [37.9, y, -20.6], facing: '+x', ...w });
  b.plasterWall(43, 2.1, { at: [-37.9, y, -21.6], facing: '-x', ...w });
  b.plasterWall(75.4, 2.1, { at: [0, y, -42.9], facing: '-z', ...w });
  // round the gate bailey, open at the bridge and the head of the stair
  b.plasterWall(21, 2.0, { at: [23, y, 37.4], ...w });
  b.plasterWall(17, 2.0, { at: [33.4, y, 29], facing: '+x', ...w });
  // round the inner bailey, with a gate at the head of the steps
  b.plasterWall(65, 1.9, { at: [1, INNER, -9.6], ...w, gate: { w: 3.4, at: 5.5, roof: false } });
  gatelet(b, 3.4, 2.7, [6.5, INNER, -9.6], TIMBER, k.tile, k.tileOld);
  for (const [W, D, x, z] of [[38.6, 0.6, -11.6, 7.4], [0.6, 45, 37.9, -20.6], [0.6, 43, -37.9, -21.6], [75.4, 0.6, 0, -42.9], [21, 0.6, 23, 37.4], [0.6, 17, 33.4, 29], [36.3, 0.6, -13.4, -9.6], [25, 0.6, 21, -9.6]]) b.collider(W, D, { at: [x, 0, z] });
}

function keepColliders(b: Builder) {
  const [x, , z] = KEEP_AT;
  b.collider(KEEP.w[0] + 2, KEEP.d[0] + 2, { at: [x, 0, z] });
  b.collider(7.4, 9.4, { at: [x - 14.3, 0, z - 1.5] });
  b.collider(5, 12.6, { at: [x - 15.1, 0, z + 8.6] });
}

/** Patches where the plaster has come away or been mended, on the worn keep. */
function stains(b: Builder) {
  const T = new Bag(), M = new Bag();
  const [x, y, z] = [KEEP_AT[0], KEEP_AT[1] + KEEP.base, KEEP_AT[2]];
  const front = wallFrame([x, y, z + KEEP.d[0] / 2], '+z'), right = wallFrame([x + KEEP.w[0] / 2, y, z], '+x'), back = wallFrame([x, y, z - KEEP.d[0] / 2], '-z');
  const blot = (g: Bag, f: ReturnType<typeof wallFrame>, u: number, v: number, w: number, h: number) => g.flat([[0, 0], [w * 0.5, -h * 0.12], [w, h * 0.1], [w * 0.92, h * 0.7], [w * 0.55, h], [w * 0.12, h * 0.8]], (a, c) => f(u + a, v + c, 0.03));
  blot(T, front, -7.0, 2.65, 1.5, 0.9);
  blot(T, right, -3.2, 1.9, 1.7, 1.2);
  blot(T, back, 2.4, 2.4, 2.0, 1.0);
  blot(M, front, 2.6, 2.6, 1.7, 0.95);
  blot(M, right, 1.2, 1.8, 1.9, 1.4);
  blot(M, back, -6.7, 1.7, 1.2, 1.4);
  T.add(b, mix(P.tsuchikabe, P.shikkuiAged, 0.35), { jitter: false });
  M.add(b, P.shikkuiAged, { jitter: false });
}

const HIGH_PINES: [number, number, number][] = [[-30, -34, 7.5], [27, -15, 6.5], [-27, -14, 6]];

export function castle(b: Builder, phase: Phase) {
  const restored = phase === 'museum' || (phase === 'park' && b.since(1960));
  const worn: KeepLook = phase === 'park' && !restored ? WORN : FRESH;
  const look: KeepLook = phase === 'museum' && !b.since(1996) ? { wall: mix(P.shikkui, P.shikkuiAged, 0.55), tile: tint(P.ibushiTile, -0.05), tileOld: tint(P.ibushiTileOld, -0.03), gilt: mix(P.gold, P.ibushiTileOld, 0.3), lit: true } : phase === 'museum' ? { ...FRESH, lit: true } : worn;
  const grass = mix(P.grass, P.grassDry, 0.35);
  const earth = phase === 'edo' ? mix(P.gravel, P.earth, 0.3) : phase === 'park' ? grass : mix(P.grass, P.gravel, 0.35);
  terraces(b, earth, phase === 'edo' ? P.gravel : phase === 'park' ? tint(grass, 0.03) : P.gravel);
  b.group({ at: KEEP_AT }, () => keep(b, look));
  keepColliders(b);
  balanceGate(b, phase === 'park' ? { ...look } : look);
  // the approach and the bottom of the dry moat
  const way = phase === 'edo' ? P.gravel : phase === 'park' ? mix(P.earth, P.gravel, 0.5) : P.gravel;
  b.box(9.4, 0.07, 18, way, { at: [4.8, 0, 38.8], jitter: false });
  b.box(5.4, 0.07, 19.6, way, { at: [3.4, 0, 20.1], jitter: false });
  b.box(35.4, 0.07, 7.4, way, { at: [23.8, 0, 14.0], jitter: false });
  for (const [x, z, h] of HIGH_PINES) pine(b, h, [x, INNER, z], { seed: Math.round(x + 40), pads: 3, rotY: x });

  if (phase === 'edo') edo(b, look);
  else if (phase === 'park') park(b);
  else museum(b, look);
}

function edo(b: Builder, k: Look) {
  const timber = P.hinokiAged;
  // the corner turret at the front left, over the palace
  turret(b, 7, 6.6, [-34.4, MAIN, 4.1], k, { front: '+z', side: '-x' });
  // a storehouse in the inner bailey
  b.group({ at: [27.5, INNER, -26] }, () => {
    b.box(5.4, 3.6, 9, k.wall, { jitter: false });
    boarding(b, 5.4, 9, 1.4, [0, 0, 0], { step: 2.4 });
    kirizuma(b, 5.4, 9, 2.0, k.tile, { at: [0, 3.6, 0], ridge: 'z', overhang: 0.6, verge: 0.4, ridgeColor: k.tileOld, wall: k.wall });
    b.box(0.1, 2.1, 1.7, tint(TIMBER, -0.05), { at: [-2.76, 0.2, 0], jitter: false });
  });
  b.collider(5.4, 9, { at: [27.5, 0, -26] });
  // finished by 1622: the plastered walls and the palace at the foot of the terraces (the second stage
  // of the works, 1615 to 1622; until then the lord's hall stood on the hilltop)
  if (b.since(1622)) {
    b.box(37.4, 0.05, 31.6, P.rakedGravel, { at: [-21, 0, 30.2], jitter: false });
    palaceFront(b, k, timber);
    lantern(b, [-7.6, 0, 43.6]);
    mainWalls(b, k);
    palaceRest(b, k, timber);
  }
  if (b.since(1800)) nohStage(b, PALACE.noh[0], PALACE.noh[1], k);
  if (b.since(1854)) rebuiltWall(b);
}

const CHERRIES: [number, number, number, number][] = [
  // x, z, terrace level, height
  [-33, 3.5, MAIN, 5.5], [-24, 3.8, MAIN, 6], [-14.5, 3.4, MAIN, 5.6], [-5, 3.8, MAIN, 6], [30.5, 34, MAIN, 5.4], [16, 34.5, MAIN, 5.6], [18, -14, INNER, 5.6],
];

function park(b: Builder) {
  // the palace site: a sports ground of bare earth, its edges in grass, the footing stones of the hall left in the ground
  b.box(37.4, 0.05, 31.6, mix(P.earth, P.sand, 0.45), { at: [-21, 0, 30.2], jitter: false });
  const S = new Bag();
  for (let i = 0; i < 8; i++) for (const z of [32, 41]) S.box(-18.3 + i * 1.95 - 0.28, -18.3 + i * 1.95 + 0.28, 0, 0.18, z - 0.25, z + 0.25);
  for (let i = 0; i < 5; i++) S.box(-36.4, -35.8, 0, 0.16, 32 + i * 2.2, 32.5 + i * 2.2);
  S.add(b, P.ishigaki, { jitter: false });
  // a plain fence along the street and a flagpole
  const F = new Bag();
  for (let i = 0; i <= 17; i++) F.box(-39.5 + i * 2.2 - 0.07, -39.5 + i * 2.2 + 0.07, 0, 1.1, 46.1, 46.24);
  for (const y of [0.5, 0.9]) F.box(-39.5, -2.1, y, y + 0.09, 46.12, 46.22, true);
  F.add(b, TIMBER, { jitter: false });
  b.cyl(0.09, 9, P.hinokiAged, { at: [-5, 0, 20], rTop: 0.05, segs: 6, jitter: false });
  signpost(b, [10.4, 0, 43], 0.2);
  // where the corner turret stood: its footings in the grass
  const G = new Bag();
  for (const [x, z] of [[-37, 1.4], [-34.4, 1.4], [-31.8, 1.4], [-37, 6.6], [-34.4, 6.6], [-31.8, 6.6]]) G.box(x - 0.3, x + 0.3, MAIN, MAIN + 0.2, z - 0.3, z + 0.3);
  G.add(b, P.ishigaki, { jitter: false });
  rebuiltWall(b);
  if (!b.since(1960)) stains(b);
  if (b.since(1934)) CHERRIES.forEach(([x, z, y, h], i) => cherry(b, h * 0.85, [x, y, z], i % 3 !== 1, i + 1));
}

function museum(b: Builder, k: Look) {
  const timber = tint(P.hinokiAged, 0.04);
  const fresh = { wall: P.shikkui, tile: P.ibushiTile, tileOld: P.ibushiTileOld };
  b.box(37.4, 0.05, 31.6, P.rakedGravel, { at: [-21, 0, 30.2], jitter: false });
  palaceFront(b, fresh, timber);
  palaceRest(b, fresh, timber);
  nohStage(b, PALACE.noh[0], PALACE.noh[1], fresh);
  rebuiltWall(b);
  CHERRIES.forEach(([x, z, y, h], i) => cherry(b, h, [x, y, z], i % 3 !== 1, i + 1));
  // a ticket booth beside the foot of the stair, a guide board and a handrail
  b.group({ at: [6.6, 0, 43.4], rotY: -0.25 }, () => {
    b.box(3.2, 2.4, 2.4, P.shikkui, { jitter: false });
    b.box(3.24, 0.9, 2.44, timber, { jitter: false });
    b.box(1.8, 0.8, 0.06, P.windowLit, { at: [0, 1.1, 1.22], jitter: false });
    b.box(2.1, 0.08, 0.4, timber, { at: [0, 1.0, 1.35], jitter: false });
    kirizuma(b, 3.2, 2.4, 0.9, fresh.tile, { at: [0, 2.4, 0], overhang: 0.7, verge: 0.4, soffit: timber, barge: timber });
  });
  b.collider(3.4, 2.6, { at: [6.6, 0, 43.4], rotY: -0.25 });
  signpost(b, [0.4, 0, 28], 0.6);
  signpost(b, [13.6, MAIN, 24], 0.9);
  const R = new Bag();
  const top = MAIN + 0.9;
  for (let i = 0; i <= 8; i++) {
    const x = 1.6 + i * 1.3, y = (MAIN * i) / 8;
    R.box(x - 0.035, x + 0.035, y, y + 0.9, 32 - 0.035, 32 + 0.035);
  }
  for (const dz of [-0.04, 0.04]) R.quad([1.6, 0.86, 32 + dz], [12, top - 0.04, 32 + dz], [12, top + 0.04, 32 + dz], [1.6, 0.94, 32 + dz]);
  R.add(b, P.steel, { jitter: false });
  // floodlights round the foot of the keep
  const [x, y, z] = KEEP_AT;
  for (const [dx, dz] of [[-7, 11.5], [12.5, 9.5], [14.5, -5], [0, -10.5]]) {
    b.box(0.5, 0.35, 0.5, P.steel, { at: [x + dx, y, z + dz], jitter: false });
    b.box(0.36, 0.06, 0.36, P.windowLit, { at: [x + dx, y + 0.35, z + dz], jitter: false });
    b.light([x + dx, y, z + dz], 6, 0xfff0d0);
  }
  lantern(b, [-7.6, 0, 43.6]);
}
