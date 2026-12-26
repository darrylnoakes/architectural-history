import { P, mix, tint, type Builder, type SiteProp } from '@ah/kit';
import { Bag, fr, merlons, uTower, type Fr, type Pt } from '../lineages/gate/shared';
import { WALL, X, ground } from './plan';

/*
 * The town walls, carried on from the stubs the `gate` plot draws at x 36 and x 64 on the line z -89, at
 * its heights, thicknesses and colours:
 *
 *  3300..2650 BC  a fence of posts on a bank of mud, round the first town (x -67..95, z -89..40)
 *  2650..2050 BC  the thick wall with round towers on the same line; then a low heap of melted brick, which
 *                 the town soon builds over except on the north, where it lies till the Romans' wall
 *  300..750       the Romans' wall, wider (x -160..187, z -89..83): it takes in the temple and the works;
 *                 then a broken stump till 1100
 *  1100..1500     the river side only, from the temple's enclosure to the citadel, with short returns: elsewhere the
 *                 backs of the houses are the town's edge; then stumps till 1650
 *
 * Gaps are left where a street or a building goes through.
 */
type P2 = [number, number];
interface Run {
  a: P2;
  c: P2;
  /** Which side is the outside: +1 if it lies to the left of a to c as seen from above (north of a run going east). */
  gapEnds?: boolean;
}
const Y = 3;
const GX = [X.main - 14, X.main + 14];

/** A frame along a run whose +z is the outside of the town: runs are listed so that the outside is on the left. */
const along = (r: Run): { f: Fr; L: number; rotY: number } => {
  const [dx, dz] = [r.c[0] - r.a[0], r.c[1] - r.a[1]];
  // local x runs from c to a, so that local +z points left of a to c
  const rotY = Math.atan2(dz, -dx);
  return { f: fr([r.c[0], 0, r.c[1]], rotY), L: Math.hypot(dx, dz), rotY };
};

function extrude(T: Bag, f: Fr, x0: number, x1: number, sec: Pt[], y: (x: number) => number, h: (x: number) => number, step: number): void {
  const n = Math.max(1, Math.round((x1 - x0) / step));
  const at = (x: number): [number, number, number][] => sec.map(([z, yy]) => f(x, y(x) + (yy > 0 ? yy * h(x) : -0.3), z));
  let A = at(x0);
  for (let k = 1; k + 1 < sec.length; k++) T.tri(A[0], A[k + 1], A[k]), T.tri(A[0], A[k], A[k + 1]);
  for (let i = 1; i <= n; i++) {
    const B = at(x0 + ((x1 - x0) * i) / n);
    for (let k = 0; k + 1 < sec.length; k++) T.quad(A[k], B[k], B[k + 1], A[k + 1]);
    A = B;
  }
  for (let k = 1; k + 1 < sec.length; k++) T.tri(A[0], A[k + 1], A[k]), T.tri(A[0], A[k], A[k + 1]);
}
const groundAlong = (f: Fr) => (x: number) => {
  const p = f(x, 0, 0);
  return ground(p[0], p[2]);
};
const solid = (b: Builder, r: Run, t: number) => {
  const { L, rotY } = along(r);
  b.collider(L, t, { at: [(r.a[0] + r.c[0]) / 2, 0, (r.a[1] + r.c[1]) / 2], rotY });
};

// ---- the runs, going round clockwise as seen on the map (west to east along the north side)
const [n, w, e, s] = [WALL.north, WALL.west, WALL.east, WALL.south];
const OLD: Run[] = [
  { a: [w, n], c: [GX[0], n] },
  { a: [GX[1], n], c: [e, n] },
  { a: [e, n], c: [e, -8] },
  { a: [e, 0], c: [e, s] },
  { a: [e, s], c: [54, s] },
  { a: [46, s], c: [w, s] },
  { a: [w, s], c: [w, -61] },
  { a: [w, -71], c: [w, n] },
];
const MELTED: Run[] = [OLD[0], OLD[1], { a: [e, n], c: [e, -70] }, { a: [e, -62], c: [e, -8] }, ...OLD.slice(3)];
const [wr, er, sr] = [WALL.westRoman, WALL.eastRoman, WALL.southRoman];
const ROMAN: Run[] = [
  { a: [wr, n], c: [X.temple - 5, n] },
  { a: [X.temple + 5, n], c: [GX[0], n] },
  { a: [GX[1], n], c: [er, n] },
  { a: [er, n], c: [er, -70] },
  { a: [er, -62], c: [er, sr] },
  { a: [er, sr], c: [54, sr] },
  { a: [46, sr], c: [wr, sr] },
  { a: [wr, sr], c: [wr, -26] },
  { a: [wr, -34], c: [wr, n] },
];
const ARAB: Run[] = [
  { a: [w, -71], c: [w, n] },
  { a: [w, n], c: [GX[0], n] },
  { a: [GX[1], n], c: [116, n] },
];

const prop = (id: string, since: number, until: number, build: SiteProp['build']): SiteProp => ({ id, since, until, solid: true, build });

const palisade = prop('wall-palisade', -3300, -2650, (b) => {
  const mud = mix(P.nileMud, P.mudPlasterNile, 0.45);
  const [T, W, R] = [new Bag(), new Bag(), new Bag()];
  const sec: Pt[] = [[1, 0], [0.75, 1.5], [0.45, 2], [-0.45, 2], [-0.75, 1.5], [-1, 0]];
  for (const r of OLD) {
    const { f, L } = along(r);
    const y = groundAlong(f);
    extrude(T, f, 0, L, sec, y, (x) => 0.94 + 0.06 * Math.sin(x * 1.7), 6);
    for (let x = 0.4; x < L; x += 1.25) {
      const g = y(x);
      W.box((a, yy, c) => f(x + a, g + yy, c), -0.09, 0.09, 1.7, 3.2 + b.rand() * 0.4, -0.09, 0.09);
    }
    for (const h of [2.3, 2.85]) R.box((a, yy, c) => f(a, Y + yy, c), 0, L, h, h + 0.1, 0.1, 0.18);
    solid(b, r, 2);
  }
  T.add(b, mud);
  W.add(b, P.palmLog);
  R.add(b, tint(P.palmLog, 0.05));
});

const SEC: Pt[] = [[2.3, 0], [1.9, 7], [1.35, 7], [1.35, 6.1], [-1.95, 6.1], [-2.3, 0]];
const bastion = prop('wall-bastion', -2650, -2050, (b) => {
  const mud = mix(P.mudPlasterNile, P.mudBrickPale, 0.3);
  const [T, U, M] = [new Bag(), new Bag(), new Bag()];
  OLD.forEach((r, k) => {
    const { f, L } = along(r);
    const y = groundAlong(f);
    // (each side reaches past the corner by the wall's own half thickness)
    const [x0, x1] = [k === 1 || k === 4 ? -2.2 : 0, k === 0 || k === 5 ? L + 2.2 : L];
    extrude(T, f, x0, x1, SEC, y, () => 1, 24);
    // towers on the north and east, where the town is seen from; fewer on the sides that lie against the temple and the fields
    const step = k < 4 ? 6.6 : 13.2;
    const m = Math.max(1, Math.floor((L - 4) / step));
    const xs = Array.from({ length: m }, (_, i) => (L * (i + 0.5)) / m);
    let at = 0.4;
    const run = (x: number) => {
      if (x - at > 1) merlons(M, (a, yy, c) => f(a, Y + yy, c + 1.62), at, x, 6.95, 0.6, 1.35, 'round', 0.24);
    };
    for (const x of xs) {
      const t = new Bag();
      uTower(t, 0, 2, 0.2, 1.8, -0.2, 7.3, 0.045, 7);
      (U as unknown as { p: number[] }).p.push(...turned(t, f, x));
      run(x - 2);
      at = x + 2;
    }
    run(L - 0.4);
    solid(b, r, 4.6);
  });
  T.add(b, mud);
  U.add(b, tint(mud, 0.015));
  M.add(b, tint(mud, 0.02));
});
/** A bag's points moved into a frame at `x`, standing at the mound's height. */
function turned(t: Bag, f: Fr, x: number): number[] {
  const p = (t as unknown as { p: number[] }).p;
  const out: number[] = [];
  for (let i = 0; i < p.length; i += 3) out.push(...f(x + p[i], Y + p[i + 1], p[i + 2]));
  return out;
}

/** What is left of a wall: a rounded heap that rises and sinks, now and then gone altogether. */
const heap = (id: string, since: number, until: number, runs: Run[], w: number, h: number, color: number, seed: number): SiteProp =>
  prop(id, since, until, (b) => {
    const T = new Bag();
    const sec: Pt[] = [[w, 0], [w * 0.62, 0.62], [w * 0.2, 1], [-w * 0.3, 0.94], [-w * 0.7, 0.5], [-w, 0]];
    for (const r of runs) {
      const { f, L } = along(r);
      const hh = (x: number) => h * Math.max(0.16, 0.62 + 0.36 * Math.sin(x / 5.3 + seed) + 0.3 * Math.sin(x / 2.1 + seed * 2));
      extrude(T, f, 0, L, sec, groundAlong(f), (x) => hh(x) * Math.min(1, 0.25 + x / 5, 0.25 + (L - x) / 5), 2.2);
      solid(b, r, w * 1.3);
    }
    T.add(b, color);
  });

const curtain = (id: string, since: number, until: number, runs: Run[], sec: Pt[], foot: number, body: number, bands: [number, number][], bandColor: number, stone: [number, number] | null, z: number, form: 'round' | 'step', mh: number, ms: number, tower: number): SiteProp =>
  prop(id, since, until, (b) => {
    const [T, B, M, U] = [new Bag(), new Bag(), new Bag(), new Bag()];
    const S = new Bag();
    const top = sec[1][1];
    for (const r of runs) {
      const { f, L } = along(r);
      const y = groundAlong(f);
      const e = foot * 0.9;
      extrude(T, f, -e, L + e, sec, y, () => 1, 14);
      const face = (yy: number) => foot - ((foot - sec[1][0]) * yy) / top + 0.02;
      for (const [y0, dy] of bands) B.quad(f(0, Y + y0, face(y0)), f(L, Y + y0, face(y0)), f(L, Y + y0 + dy, face(y0 + dy)), f(0, Y + y0 + dy, face(y0 + dy)));
      if (stone) S.quad(f(0, Y - 0.2, foot + 0.07), f(L, Y - 0.2, foot + 0.07), f(L, Y + stone[1], foot + 0.06), f(0, Y + stone[1], foot + 0.06));
      merlons(M, (a, yy, c) => f(a, Y + yy, c + z), 0.6, L - 0.6, top - 0.02, mh, ms, form, 0.22);
      const m = Math.floor(L / tower);
      for (let i = 0; i < m; i++) {
        const t = new Bag();
        uTower(t, 0, foot, 0, 2.3, -0.2, top + 0.7, 0.02, 8);
        (U as unknown as { p: number[] }).p.push(...turned(t, f, (L * (i + 0.5)) / m));
      }
      solid(b, r, foot * 2);
    }
    T.add(b, body);
    U.add(b, tint(body, 0.02));
    B.add(b, bandColor);
    S.add(b, P.silsilaSandstoneDark);
    M.add(b, tint(body, 0.02));
  });

const MELT = mix(P.mudBrickPale, P.nileMud, 0.3);
export const wallProps: SiteProp[] = [
  palisade,
  bastion,
  heap('wall-melted', -2050, -1550, MELTED, 2.6, 2, MELT, 1),
  heap('wall-melted-north', -1550, 300, [OLD[0], { a: [GX[1], n], c: [e, n] }], 2.6, 1.8, MELT, 1),
  curtain('wall-roman', 300, 750, ROMAN, [[0.95, 0], [0.85, 5.4], [0.4, 5.4], [0.4, 4.6], [-0.85, 4.6], [-0.95, 0]], 0.95, P.mudBrickEgypt, [[1.2, 0.42], [3.1, 0.42]], P.romanBrickEgypt, null, 0.62, 'round', 0.6, 1.6, 46),
  heap('wall-roman-ruin', 750, 1100, ROMAN, 1.2, 2.4, mix(P.mudBrickEgypt, P.desertSand, 0.3), 3),
  curtain('wall-arab', 1100, 1500, ARAB, [[1.3, 0], [1.15, 6.4], [0.7, 6.4], [0.7, 5.6], [-1.15, 5.6], [-1.3, 0]], 1.3, P.romanBrickEgypt, [[5.35, 0.22]], mix(P.romanBrickEgypt, P.stuccoIvory, 0.6), [1.36, 1.5], 0.92, 'step', 0.9, 1.6, 40),
  heap('wall-arab-ruin', 1500, 1650, ARAB, 1.4, 1.9, mix(P.romanBrickEgypt, P.desertSand, 0.35), 5),
];
