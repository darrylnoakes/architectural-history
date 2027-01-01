import { P, tint, mix, type Builder } from '@ah/kit';
import { Bag, VOID, boarding, gablet, irimoya, katomado, kirizuma, koran, pent, shuttered } from './shared';

/*
 * The keep, after Hikone's: three storeys and three roofs on a low stone base, about 21 m to the
 * ridge. Drawn in a frame of its own whose origin is the middle of the base's foot; its long side
 * runs along X, so the long faces look along +Z and -Z.
 *
 *   base      top 20.4 × 13.2, 4.5 m high
 *   storeys   20 × 12.8, 17.2 × 10 and 14.4 × 7.2, their eaves 4, 8 and 11.8 m above the base
 *   gables    long faces: two large gables on the first roof, one on the second between them, and an
 *             undulating gable in the top eave. Short faces: two small gables at the corners and a large
 *             one between them on the first roof, an undulating gable in the second eave, and the
 *             big gable end of the top roof
 *   turret    attached at the left (-X) end, 6 × 8, one storey; the gallery turret runs forward from it
 */

export const KEEP = { base: 4.5, w: [20, 17.2, 14.4], d: [12.8, 10, 7.2], eave: [4.0, 8.0, 11.8], ridge: 15.6 } as const;

/** The warm grey stone of the hill (rhyolite tuff, granite porphyry and some chert), less even than cut stone. */
export const ROCK = mix(P.ishigaki, P.sandstone, 0.3);

export interface KeepLook {
  wall: number;
  tile: number;
  tileOld: number;
  gilt: number;
  /** Windows lit from inside and the walls floodlit. */
  lit?: boolean;
}

export function keep(b: Builder, k: KeepLook) {
  const { base, w, d, eave } = KEEP;
  const [W1, W2, W3] = w;
  const [D1, D2, D3] = d;
  b.solid(() => { b.stoneBase(W1 + 0.4, D1 + 0.4, base, ROCK, { batter: 1.15, stone: 1.5, curve: 0.5, style: 'nozura', moss: P.ishigakiMoss }); });

  b.group({ at: [0, base, 0] }, () => {
    const wallOpt = { jitter: false as const, glow: k.lit };
    const roof = { color: k.tile, ridgeColor: k.tileOld, soffit: P.shikkui, ribs: 1.6 };
    const g = { roof: k.tile, ridge: k.tileOld, barge: P.shikkui, wall: k.wall, lit: k.lit };

    // ---- the first storey: black boarding below, plaster above
    b.box(W1, eave[0] + 0.35, D1, k.wall, { ...wallOpt });
    boarding(b, W1, D1, 1.35, [0, 0, 0], { step: 1.4 });
    for (const s of [1, -1] as const) {
      shuttered(b, [-8, -4.9, -1.6, 1.6, 4.9, 8], 1.25, 1.25, [0, 1.25, (s * D1) / 2], s > 0 ? '+z' : '-z');
      shuttered(b, [-4.4, 0, 4.4], 1.25, 1.25, [(s * W1) / 2, 1.25, 0], s > 0 ? '+x' : '-x');
    }
    pent(b, W2, D2, 2.6, 1.55, [0, eave[0] - 0.05, 0], roof, 0.18);
    for (const s of [1, -1] as const) {
      const [fz, fx] = s > 0 ? (['+z', '+x'] as const) : (['-z', '-x'] as const);
      // long faces: a pair of large gables, each over its own strip of eave
      for (const x of [-5.6, 5.6]) gablet(b, 'peak', 7.0, 3.05, 3.4, [x, eave[0] + 0.42, s * (D2 / 2 + 2.1)], fz, g);
      // short faces: small ones at the corners, a large one in the middle
      for (const z of [-4.75, 4.75]) gablet(b, 'peak', 4.9, 1.95, 3.6, [s * (W2 / 2 + 2.62), eave[0] + 0.02, z], fx, g);
      gablet(b, 'peak', 7.4, 3.1, 3.2, [s * (W2 / 2 + 1.75), eave[0] + 0.7, 0], fx, g);
    }

    // ---- the second storey
    b.box(W2, eave[1] - eave[0], D2, k.wall, { at: [0, eave[0] + 0.3, 0], ...wallOpt });
    for (const s of [1, -1] as const) {
      katomado(b, [-1.15, 1.15], 1.0, 1.4, [0, 6.0, (s * D2) / 2], s > 0 ? '+z' : '-z', k.lit);
      katomado(b, [-3.7, 3.7], 1.0, 1.4, [(s * W2) / 2, 6.0, 0], s > 0 ? '+x' : '-x', k.lit);
    }
    pent(b, W3, D3, 2.45, 1.3, [0, eave[1] - 0.05, 0], roof, 0.18);
    for (const s of [1, -1] as const) {
      gablet(b, 'peak', 6.8, 2.75, 3.2, [0, eave[1] + 0.45, s * (D3 / 2 + 1.95)], s > 0 ? '+z' : '-z', g);
      gablet(b, 'wave', 5.2, 0.95, 2.4, [s * (W3 / 2 + 2.5), eave[1] - 0.02, 0], s > 0 ? '+x' : '-x', { ...g, barge: P.kuroShikkui, gilt: k.gilt });
    }

    // ---- the third storey, with a railing for show round it
    b.box(W3, eave[2] - eave[1], D3, k.wall, { at: [0, eave[1] + 0.3, 0], ...wallOpt });
    const deck = eave[1] + 1.32;
    b.box(W3 + 1.5, 0.16, D3 + 1.5, P.sugiBoard, { at: [0, deck, 0], jitter: false });
    koran(b, W3 + 1.35, D3 + 1.35, 0.72, [0, deck + 0.16, 0], tint(P.sugiBoard, -0.1));
    for (const s of [1, -1] as const) {
      katomado(b, [-5.3, -3.0, 3.0, 5.3], 1.0, 1.35, [0, deck + 0.4, (s * D3) / 2], s > 0 ? '+z' : '-z', k.lit);
      katomado(b, [-1.7, 1.7], 1.0, 1.35, [(s * W3) / 2, deck + 0.4, 0], s > 0 ? '+x' : '-x', k.lit);
    }
    irimoya(b, W3, D3, 3.3, [0, eave[2] + 0.1, 0], roof, { overhang: 1.35, drop: 0.45, gableAt: 0.24, verge: 0.6, up: 0.18, wall: k.wall, ridgeH: 0.5, shachi: k.tileOld });
    for (const s of [1, -1] as const) gablet(b, 'wave', 5.0, 0.95, 3.4, [0, eave[2] - 0.12, s * (D3 / 2 + 1.42)], s > 0 ? '+z' : '-z', { ...g, barge: P.kuroShikkui, gilt: k.gilt });
  });

  // ---- the attached turret (tsuke-yagura) and the gallery turret (tamon-yagura) before it
  const roof = { color: k.tile, ridgeColor: k.tileOld, soffit: P.shikkui };
  const small = { ridgeColor: k.tileOld, wall: k.wall };
  b.solid(() => { b.stoneBase(6.4, 8.4, base, ROCK, { at: [-14.3, 0, -1.5], batter: 1.1, stone: 1.6, curve: 0.5, style: 'nozura', moss: P.ishigakiMoss, seed: 3 }); });
  b.group({ at: [-14.1, base, -1.5] }, () => {
    b.box(8.4, 2.95, 7.8, k.wall, { at: [0.6, 0, 0], jitter: false, glow: k.lit });
    boarding(b, 6.2, 7.8, 1.0, [-0.5, 0, 0], { step: 1.6, sides: ['+z', '-z', '-x'] });
    shuttered(b, [-2.2, 2.2], 1.1, 1.0, [-3.6, 1.05, 0], '-x');
    shuttered(b, [-1.4], 1.1, 1.0, [0, 1.05, -3.9], '-z');
    irimoya(b, 6.4, 7.8, 2.3, [-0.4, 2.95, 0], roof, { ridge: 'z', overhang: 0.95, gableAt: 0.3, wall: k.wall });
  });
  b.solid(() => { b.stoneBase(4.6, 12.4, 2.0, ROCK, { at: [-15.1, 0, 8.6], batter: 0.6, stone: 1.5, curve: 0.4, style: 'nozura', moss: P.ishigakiMoss, seed: 4, only: ['+z', '+x', '-x'] }); });
  b.group({ at: [-15.1, 2.0, 8.6] }, () => {
    b.box(4.2, 2.9, 12.2, k.wall, { jitter: false, glow: k.lit });
    boarding(b, 4.2, 12.2, 1.0, [0, 0, 0], { step: 1.6, sides: ['+z', '+x', '-x'] });
    shuttered(b, [-3.6, 0, 3.6], 1.1, 1.0, [-2.1, 1.05, 0], '-x');
    shuttered(b, [-1.6, 1.8], 1.1, 1.0, [2.1, 1.05, 0], '+x');
    kirizuma(b, 4.2, 12.4, 1.75, k.tile, { at: [0, 2.9, 0], ...small, ridge: 'z', overhang: 0.8, verge: 0.5 });
  });

  // ---- the way in: a low porch against the foot of the base, with a stair behind it (the genkan)
  b.group({ at: [4.5, 0, D1 / 2 + 1.9] }, () => {
    b.box(4.2, 2.5, 3.4, k.wall, { jitter: false, glow: k.lit });
    boarding(b, 4.2, 3.4, 0.9, [0, 0, 0], { step: 1.6, sides: ['+x', '-x'] });
    const T = new Bag();
    T.quad([-1, 0.05, 1.74], [1, 0.05, 1.74], [1, 2.1, 1.74], [-1, 2.1, 1.74]);
    T.add(b, VOID, { jitter: false });
    b.sym((s) => b.box(0.22, 2.3, 0.2, P.sugiBoard, { at: [s * 1.1, 0, 1.76], jitter: false }));
    b.box(2.8, 0.22, 0.24, P.sugiBoard, { at: [0, 2.1, 1.78], jitter: false });
    kirizuma(b, 4.2, 3.4, 1.5, k.tile, { at: [0, 2.5, 0], ...small, ridge: 'z', overhang: 0.6, verge: 0.6 });
  });
}

export const FRESH: KeepLook = { wall: P.shikkui, tile: P.ibushiTile, tileOld: P.ibushiTileOld, gilt: P.gold };
export const WORN: KeepLook = { wall: mix(P.shikkuiAged, P.mortarGrey, 0.35), tile: tint(P.ibushiTileOld, 0.02), tileOld: tint(P.ibushiTileOld, -0.07), gilt: mix(P.gold, P.ibushiTileOld, 0.55) };
