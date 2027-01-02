import * as THREE from 'three';
import { P, mix, tint, type Builder, type Opts } from '@ah/kit';
import { EARTH, MASON, WALL_COLOURS, curtain, innerParapet, outerParapet, walkY } from './curtain';

/*
 * Local helpers for the wall lineage. Every gate-plot stage shares one layout (40 × 28):
 *  - the town wall runs along X with its centre line at z = WZ (-2), cut off at the plot edges
 *    (x = ±HALF); outside the town (the moat, the field) is +Z, the town is -Z;
 *  - the road runs along Z through x = ROAD_X and passes through the land gate;
 *  - the canal runs along Z with its centre at x = CANAL.x, 8 m wide (x = 6 to 14), water at
 *    y = -1.2 and bed at y = -2.4, and passes through the water gate. It is dug right through the
 *    plot, both ends open, to run on into the moat at +Z and the town's canal at -Z.
 * The two stand-alone gates (1931 and 2012) have no canal and their road runs through x = 0.
 */

export type XY = [number, number];
export const HALF = 20; // half the plot width
export const DEEP = 14; // half the plot depth
export const WZ = -2; // the wall's centre line
export const ROAD_X = -9;
export const CANAL = { x: 10, half: 4, water: -1.2, bed: -2.4 };

const NJ = { jitter: false } as const;

// ------------------------------------------------------------------ raw triangles

/** Add a triangle soup: `pos` is a flat [x, y, z, ...] list, three vertices per triangle. */
export function soup(b: Builder, pos: number[], color: number, o?: Opts): void {
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { jitter: false, ...o });
}

/** Push a quad (a, b, c, d in order around its edge) as two triangles. */
export function quad(out: number[], a: number[], b: number[], c: number[], d: number[]): void {
  out.push(...a, ...b, ...c, ...a, ...c, ...d);
}

/**
 * A long prism along X from x0 to x1 whose cross-section (in the ZY plane) is `section`, a list of
 * [z, y] points (convex, or fannable from the first point). Ends capped unless `caps: false`.
 */
export function prismX(b: Builder, x0: number, x1: number, section: XY[], color: number, o?: Opts & { caps?: boolean }): void {
  if (x1 - x0 < 1e-4) return;
  const out: number[] = [];
  const n = section.length;
  for (let i = 0; i < n - 1; i++) {
    const [z0, y0] = section[i];
    const [z1, y1] = section[i + 1];
    quad(out, [x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1]);
  }
  if (o?.caps !== false) {
    for (let i = 1; i < n - 1; i++) {
      out.push(x0, section[0][1], section[0][0], x0, section[i][1], section[i][0], x0, section[i + 1][1], section[i + 1][0]);
      out.push(x1, section[0][1], section[0][0], x1, section[i + 1][1], section[i + 1][0], x1, section[i][1], section[i][0]);
    }
  }
  soup(b, out, color, o);
}

/**
 * A box whose top rectangle differs from its bottom one (battered faces): bottom [x0, x1, z0, z1]
 * at y0, top [x0, x1, z0, z1] at y1. The bottom face is left off (it stands on something).
 */
export function taper(b: Builder, bot: [number, number, number, number], top: [number, number, number, number], y0: number, y1: number, color: number, o?: Opts & { bottom?: boolean }): void {
  const B = [[bot[0], y0, bot[3]], [bot[1], y0, bot[3]], [bot[1], y0, bot[2]], [bot[0], y0, bot[2]]];
  const T = [[top[0], y1, top[3]], [top[1], y1, top[3]], [top[1], y1, top[2]], [top[0], y1, top[2]]];
  const out: number[] = [];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad(out, B[i], B[j], T[j], T[i]);
  }
  quad(out, T[0], T[1], T[2], T[3]);
  if (o?.bottom) quad(out, B[3], B[2], B[1], B[0]);
  soup(b, out, color, o);
}

// ------------------------------------------------------------------ rammed earth

/**
 * A block of rammed earth from y0 to y1 in visible layers (`layer` high, alternately lighter and
 * darker), its faces battered: `bot` is its plan at y = 0 and `top` at y = H; each layer's plan is
 * interpolated between them, so a block cut off at any height lines up with the full one.
 */
export function earthBlock(
  b: Builder,
  bot: [number, number, number, number],
  top: [number, number, number, number],
  H: number,
  y0: number,
  y1: number,
  color: number,
  layer = 0.8,
): void {
  const at = (y: number) => bot.map((v, i) => v + ((top[i] - v) * y) / H) as [number, number, number, number];
  for (let k = Math.round(y0 / layer); k * layer < y1 - 1e-3; k++) {
    const ya = Math.max(y0, k * layer);
    const yb = Math.min(y1, (k + 1) * layer);
    taper(b, at(ya), at(yb), ya, yb, tint(color, k % 2 ? -0.035 : 0.02), NJ);
  }
}

// ------------------------------------------------------------------ arches

/** Outline of a round-headed opening w wide whose springing is at `spring` above y0, as points left foot, over, right foot. */
export function archEdge(xc: number, w: number, y0: number, spring: number, n = 8): XY[] {
  const a = w / 2;
  const pts: XY[] = [[xc - a, y0]];
  for (let i = 0; i <= n; i++) {
    const t = Math.PI - (i / n) * Math.PI;
    pts.push([xc + a * Math.cos(t), y0 + spring + a * Math.sin(t)]);
  }
  pts.push([xc + a, y0]);
  return pts;
}

/**
 * A block of masonry along X from x0 to x1, from y = 0 (or a lower foot under openings) to h, and
 * `t` thick centred on z, pierced through (along Z) by round-headed openings. Each opening is
 * { x, w, y0, spring }: its centre, width, the level of its foot and the height of the springing
 * above the foot. Faces are vertical. A barrel vault lines each opening.
 */
export function archBlock(
  b: Builder,
  x0: number,
  x1: number,
  h: number,
  z: number,
  t: number,
  color: number,
  openings: { x: number; w: number; y0: number; spring: number }[],
  o?: { vault?: number; foot?: number },
): void {
  const foot = o?.foot ?? 0;
  const pts: XY[] = [[x0, foot]];
  for (const op of [...openings].sort((p, q) => p.x - q.x)) {
    const e = archEdge(op.x, op.w, op.y0, op.spring);
    if (op.y0 !== foot) pts.push([e[0][0], foot]);
    pts.push(...e);
    if (op.y0 !== foot) pts.push([e[e.length - 1][0], foot]);
  }
  pts.push([x1, foot], [x1, h], [x0, h]);
  b.group({ at: [0, 0, z] }, () => b.extrude(pts, t, color, NJ));
  // the soffit of each opening, a shade darker
  for (const op of openings) {
    b.vault(op.w - 0.02, t - 0.02, o?.vault ?? tint(color, -0.12), { at: [op.x, op.y0 + op.spring, z], segs: 10, ...NJ });
  }
}

/** A ring of dressed stones (voussoirs) round a round arch, standing `proud` of a face at plane z facing +Z or -Z. */
export function archRing(b: Builder, xc: number, w: number, y0: number, spring: number, ring: number, z: number, f: 1 | -1, color: number, n = 9): void {
  const a = w / 2;
  const out: number[] = [];
  const zf = z + f * 0.06;
  for (let i = 0; i < n; i++) {
    const t0 = Math.PI - (i / n) * Math.PI;
    const t1 = Math.PI - ((i + 1) / n) * Math.PI;
    const p = (r: number, t: number) => [xc + r * Math.cos(t), y0 + spring + r * Math.sin(t), zf];
    if (f > 0) quad(out, p(a, t0), p(a, t1), p(a + ring, t1), p(a + ring, t0));
    else quad(out, p(a, t1), p(a, t0), p(a + ring, t0), p(a + ring, t1));
  }
  soup(b, out, color);
}

// ------------------------------------------------------------------ the ground of the plot

/** The road through the plot along Z at x, w wide. */
export function road(b: Builder, x: number, w: number, color: number, o?: { z0?: number; z1?: number; y?: number }): void {
  const z0 = o?.z0 ?? -DEEP;
  const z1 = o?.z1 ?? DEEP;
  b.box(w, o?.y ?? 0.04, z1 - z0, color, { at: [x, 0, (z0 + z1) / 2], ...NJ });
}

/**
 * The canal through the plot along Z. 'earth': sloping banks of mud and grass. 'stone': quay walls
 * of stone down to the bed, coped and paved along the top (the dig reaches 2 m behind the faces).
 * The water is drawn at y = -1.2.
 */
export function canal(b: Builder, kind: 'earth' | 'stone', stone: number = P.wukangStone): void {
  const { x, half, water, bed } = CANAL;
  const depth = -bed;
  const ends = { open: [0, 2] };
  if (kind === 'earth') {
    const x0 = x - half - 1;
    const x1 = x + half + 1;
    b.dig([[x0, -DEEP], [x1, -DEEP], [x1, DEEP], [x0, DEEP]], depth, { slope: 1.5, color: mix(P.mud, P.earth, 0.3), ...ends });
    b.box(x1 - x0 - 1.1, 0.05, DEEP * 2, P.water, { at: [x, water - 0.05, 0], mat: 'glass', ...NJ });
    return;
  }
  const x0 = x - half - 2;
  const x1 = x + half + 2;
  b.dig([[x0, -DEEP], [x1, -DEEP], [x1, DEEP], [x0, DEEP]], depth, { slope: 1.5, color: mix(P.mud, P.greyBrickDark, 0.3), ...ends });
  b.box(half * 2 + 0.1, 0.05, DEEP * 2, P.water, { at: [x, water - 0.05, 0], mat: 'glass', ...NJ });
  b.sym((s) => {
    const xf = x + s * half; // the face of the quay
    b.box(0.7, depth, DEEP * 2, stone, { at: [xf + s * 0.35, bed, 0], ...NJ });
    // a damp band at the waterline
    b.box(0.04, 0.5, DEEP * 2, tint(stone, -0.12), { at: [xf - s * 0.01, water - 0.25, 0], ...NJ });
    // coping, and paving over the strip behind the wall
    b.box(0.85, 0.12, DEEP * 2, tint(stone, 0.05), { at: [xf + s * 0.38, -0.04, 0], ...NJ });
    b.box(1.35, 0.06, DEEP * 2, tint(stone, -0.03), { at: [xf + s * 1.45, 0, 0], ...NJ });
  });
}

/** A Jiangnan boat (a sampan with a mat awning), along Z, floating on the canal. */
export function sampan(b: Builder, x: number, z: number, L: number, color: number = P.tungOilWood, awning = true): void {
  return b.loose(() => {
    b.group({ at: [x, CANAL.water - 0.25, z], rotY: Math.PI / 2 }, () => {
      b.extrude([[-L / 2, 0.75], [-L / 2 + 0.9, 0.05], [L / 2 - 0.9, 0.05], [L / 2, 0.75], [L / 2 - 0.1, 0.82], [-L / 2 + 0.1, 0.82]], 1.5, color);
      b.box(L - 1.6, 0.05, 1.3, tint(color, -0.15), { at: [0, 0.6, 0], jitter: false });
      if (awning) b.vault(1.5, L * 0.35, mix(P.reed, P.bamboo, 0.3), { at: [-L * 0.08, 0.82, 0], axis: 'x', segs: 6, squash: 0.75 });
    });
  });
}

/** A row of timber posts along X (a revetment, the lining of a gate passage). */
export function posts(b: Builder, xs: number[], z: number, y0: number, h: number, r: number, color: number): void {
  const out: number[] = [];
  for (const x of xs) {
    const c = [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]];
    for (let i = 0; i < 4; i++) {
      const p = c[i];
      const q = c[(i + 1) % 4];
      quad(out, [p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y0 + h, q[1]], [p[0], y0 + h, p[1]]);
    }
  }
  soup(b, out, color);
}

/** The same along Z at x. */
export function postsZ(b: Builder, zs: number[], x: number, y0: number, h: number, r: number, color: number): void {
  b.group({ at: [x, 0, 0], rotY: Math.PI / 2 }, () => posts(b, zs.map((z) => -z), 0, y0, h, r, color));
}

/**
 * A timber-lined gate passage along Z (the Han to Song way of carrying a wall over an opening):
 * posts close-set along both sides, a beam across each pair, angled struts at the top corners
 * (giving the passage its trapezoid section) and a plank ceiling.
 */
export function timberPassage(b: Builder, xc: number, w: number, h: number, z0: number, z1: number, timber: number, o?: { y0?: number; step?: number }): void {
  const y0 = o?.y0 ?? 0;
  const step = o?.step ?? 1.3;
  const n = Math.max(2, Math.round((z1 - z0) / step));
  const zs = Array.from({ length: n + 1 }, (_, i) => z0 + 0.15 + ((z1 - z0 - 0.3) * i) / n);
  const strut = 0.7;
  const dark = tint(timber, -0.08);
  b.sym((s) => postsZ(b, zs, xc + s * (w / 2 - 0.14), y0, h - 0.3, 0.13, timber));
  for (const z of zs) {
    b.box(w, 0.3, 0.28, dark, { at: [xc, y0 + h - 0.3, z], ...NJ });
    b.sym((s) => b.beam([xc + s * (w / 2 - 0.14), y0 + h - 0.3 - strut, z], [xc + s * (w / 2 - 0.14 - strut), y0 + h - 0.3, z], 0.18, 0.2, timber, NJ));
  }
  b.box(w, 0.12, z1 - z0, dark, { at: [xc, y0 + h, (z0 + z1) / 2], ...NJ });
}

/**
 * Run `fn` in a frame whose local X runs from plan point a to plan point c (length returned to fn)
 * and whose local +Z points to the right of that direction seen from above with +Z south: for a
 * line running +X, local +Z is +Z. Used for parapets round barbicans and corner platforms.
 */
export function along(b: Builder, a: XY, c: XY, y: number, fn: (L: number) => void): void {
  const dx = c[0] - a[0];
  const dz = c[1] - a[1];
  const L = Math.hypot(dx, dz);
  if (L < 1e-3) return;
  b.group({ at: [a[0], y, a[1]], rotY: Math.atan2(-dz, dx) }, () => fn(L));
}

/** Gate leaves of planks, swung open against the sides of a passage at z (open: radians). */
export function gateLeaves(b: Builder, xc: number, w: number, h: number, z: number, color: number, open = 1.35, studs = false): void {
  b.sym((s) => {
    const leaf = w / 2;
    b.group({ at: [xc + s * leaf, 0, z], rotY: s * open }, () => {
      b.box(leaf, h, 0.16, color, { at: [-s * leaf / 2, 0, 0] });
      for (const y of [0.4, h / 2, h - 0.5]) b.box(leaf - 0.1, 0.14, 0.05, tint(color, -0.1), { at: [-s * leaf / 2, y, -0.1], jitter: false });
      if (studs) for (const y of [0.9, h * 0.5, h * 0.8]) b.box(leaf - 0.16, 0.08, 0.04, P.bronze, { at: [-s * leaf / 2, y, 0.09], jitter: false });
    });
  });
}

/** A square grid of timber bars in the XY plane at z: verticals every `step`, a few rails. */
export function grille(b: Builder, x0: number, x1: number, y0: number, y1: number, z: number, color: number, step = 0.45, rails = 4, bar = 0.12): void {
  const out: number[] = [];
  const box = (xa: number, xb: number, ya: number, yb: number, za: number, zb: number) => {
    quad(out, [xa, ya, zb], [xb, ya, zb], [xb, yb, zb], [xa, yb, zb]);
    quad(out, [xb, ya, za], [xa, ya, za], [xa, yb, za], [xb, yb, za]);
    quad(out, [xa, ya, za], [xa, ya, zb], [xa, yb, zb], [xa, yb, za]);
    quad(out, [xb, ya, zb], [xb, ya, za], [xb, yb, za], [xb, yb, zb]);
  };
  const n = Math.max(1, Math.round((x1 - x0) / step));
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    box(x - bar / 2, x + bar / 2, y0, y1, z - bar / 2, z + bar / 2);
  }
  for (let j = 0; j < rails; j++) {
    const y = y0 + 0.3 + ((y1 - y0 - 0.6) * j) / Math.max(1, rails - 1);
    box(x0, x1, y - bar / 2, y + bar / 2, z + bar / 2, z + bar * 1.5);
  }
  soup(b, out, color);
}

/** A plaque on a wall face with a few abstract strokes (never legible characters). */
export function plaque(b: Builder, at: [number, number, number], w: number, h: number, ground: number, strokes: number, o?: { facing?: '+z' | '-z'; vertical?: boolean }): void {
  const f = o?.facing ?? '+z';
  const s = f === '+z' ? 1 : -1;
  b.panel(w + 0.16, h + 0.16, tint(ground, -0.2), { at: [at[0], at[1] - 0.08, at[2]], facing: f, depth: 0.05 });
  b.panel(w, h, ground, { at: [at[0], at[1], at[2] + s * 0.02], facing: f, depth: 0.06 });
  const n = o?.vertical ? 3 : 4;
  for (let i = 0; i < n; i++) {
    if (o?.vertical) {
      b.panel(w * 0.45, h * 0.12, strokes, { at: [at[0], at[1] + h * (0.15 + i * 0.27), at[2] + s * 0.05], facing: f, depth: 0.04 });
    } else {
      const x = at[0] - w / 2 + (w * (i + 0.5)) / n;
      b.panel(w / n * 0.5, h * 0.6, strokes, { at: [x, at[1] + h * 0.2, at[2] + s * 0.05], facing: f, depth: 0.04 });
    }
  }
}

export { mix, tint };

// ------------------------------------------------------------------ the earth gateway (earth wall and Han gate)

/**
 * The gate platform of rammed earth over the land gate: a block wider and deeper than the wall,
 * with battered faces, through which the passage runs. `EP` is its plan at the foot and the passage.
 */
export const EP = { x0: -15, x1: -3, z0: -9.5, z1: 5.5, batter: 2, pw: 5, ph: 5.6 };

/** The plan of the earth platform's top. */
export const EP_TOP = { x0: EP.x0 + EP.batter, x1: EP.x1 - EP.batter, z0: EP.z0 + EP.batter, z1: EP.z1 - EP.batter };

/** The ends of the earth wall either side of the canal, and the posts of the timber water gate. */
export const EW = { end0: CANAL.x - CANAL.half - 1.4, end1: CANAL.x + CANAL.half + 1.4, posts: [6.3, 8.9, 11.1, 13.7], rows: [-4.2, 0.2] };

/**
 * Everything the earth wall of Wu and the Han wall share, built by the same code so that it stays
 * put when the Han work is added: the earth canal, the road, the wall stubs, the gate platform with
 * its timber-lined passage, the cut ends of the wall at the canal and the timber frame over the water.
 */
export function earthGateway(b: Builder, stage: 'earth' | 'han', timber: number): void {
  const H = EARTH.h;
  canal(b, 'earth');
  road(b, ROAD_X, EP.pw - 0.2, mix(P.earth, P.gravel, 0.3));
  // ruts worn by carts
  b.sym((s) => b.box(0.25, 0.01, DEEP * 2, tint(P.mud, -0.05), { at: [ROAD_X + s * 0.75, 0.04, 0], ...NJ }));

  // the wall either side: run on into the platform and to the canal banks
  curtain(b, stage, -HALF, EP_TOP.x0 + 0.5);
  curtain(b, stage, EP_TOP.x1 - 0.5, EW.end0);
  curtain(b, stage, EW.end1, HALF);

  // the gate platform, split by the passage below its top
  const px0 = ROAD_X - EP.pw / 2;
  const px1 = ROAD_X + EP.pw / 2;
  const bot: [number, number, number, number] = [EP.x0, EP.x1, EP.z0, EP.z1];
  const top: [number, number, number, number] = [EP_TOP.x0, EP_TOP.x1, EP_TOP.z0, EP_TOP.z1];
  b.solid(() => {
    earthBlock(b, [EP.x0, px0, EP.z0, EP.z1], [EP_TOP.x0, px0, EP_TOP.z0, EP_TOP.z1], H, 0, EP.ph, P.rammedEarth);
    earthBlock(b, [px1, EP.x1, EP.z0, EP.z1], [px1, EP_TOP.x1, EP_TOP.z0, EP_TOP.z1], H, 0, EP.ph, P.rammedEarth);
    earthBlock(b, bot, top, H, EP.ph, H, P.rammedEarth);
  });
  const zIn = EP.z0 + (EP.batter * EP.ph) / H;
  const zOut = EP.z1 - (EP.batter * EP.ph) / H;
  timberPassage(b, ROAD_X, EP.pw, EP.ph, zIn, zOut, timber);
  // the gate itself, in the middle of the passage
  gateLeaves(b, ROAD_X, EP.pw - 0.3, 4.2, WZ, tint(timber, 0.04), 1.3, stage === 'han');
  b.box(EP.pw - 0.3, 0.06, 0.3, timber, { at: [ROAD_X, 0, WZ], ...NJ });

  // the cut ends of the wall at the canal, held back by planks
  const k = (y: number) => [EARTH.bot[0] + ((EARTH.top[0] - EARTH.bot[0]) * y) / H, EARTH.bot[1] + ((EARTH.top[1] - EARTH.bot[1]) * y) / H];
  const sec: XY[] = [[k(0)[0], 0], [k(H)[0], H], [k(H)[1], H], [k(0)[1], 0]];
  for (const [x, f] of [[EW.end0, 1], [EW.end1, -1]] as const) {
    b.group({ at: [x + f * 0.07, 0, 0], rotY: -Math.PI / 2 }, () => b.extrude(sec, 0.14, tint(timber, -0.03), NJ));
    postsZ(b, [-7.2, -5.2, -3.2, -1.2, 0.8, 2.8], x + f * 0.2, 0, H - 0.4, 0.13, timber);
  }

  // the timber frame over the water: two rows of posts standing on the canal bed, a deck at the
  // level of the wall walk joining the two cut ends, a breastwork of planks on the outer side
  const dz = (EW.rows[0] + EW.rows[1]) / 2;
  for (const z of EW.rows) {
    posts(b, EW.posts, z, CANAL.bed, H - CANAL.bed - 0.3, 0.16, timber);
    b.box(EW.end1 - EW.end0 + 0.4, 0.35, 0.3, tint(timber, -0.06), { at: [CANAL.x, H - 0.65, z], ...NJ });
    // braces from the posts to the beam
    for (const x of EW.posts) b.sym((s) => b.beam([x, H - 2.0, z], [x + s * 1.0, H - 0.6, z], 0.14, 0.14, timber, NJ));
  }
  for (const x of EW.posts) b.box(0.26, 0.3, EW.rows[1] - EW.rows[0] + 0.6, tint(timber, -0.06), { at: [x, H - 0.3, dz], ...NJ });
  b.box(EW.end1 - EW.end0 + 1.0, 0.12, EW.rows[1] - EW.rows[0] + 0.8, tint(timber, 0.03), { at: [CANAL.x, H, dz], ...NJ });
  b.box(EW.end1 - EW.end0 + 1.0, 1.0, 0.1, tint(timber, 0.05), { at: [CANAL.x, H + 0.12, EW.rows[1] + 0.35], ...NJ });
  b.deck(EW.end1 - EW.end0 + 1.0, EW.rows[1] - EW.rows[0] + 0.8, H + 0.12, { at: [CANAL.x, 0, dz] });

  // walking: the wall and the two halves of the platform; the passage is open
  b.collider(EP_TOP.x0 + 0.5 + HALF, 13, { at: [(-HALF + EP_TOP.x0 + 0.5) / 2, 0, WZ] });
  b.collider(EW.end0 - EP_TOP.x1 + 0.5, 13, { at: [(EP_TOP.x1 - 0.5 + EW.end0) / 2, 0, WZ] });
  b.collider(HALF - EW.end1, 13, { at: [(EW.end1 + HALF) / 2, 0, WZ] });
  b.collider(px0 - EP.x0, EP.z1 - EP.z0, { at: [(EP.x0 + px0) / 2, 0, (EP.z0 + EP.z1) / 2] });
  b.collider(EP.x1 - px1, EP.z1 - EP.z0, { at: [(EP.x1 + px1) / 2, 0, (EP.z0 + EP.z1) / 2] });
}

/** The grid that closes the earth water gate, lowered between the two rows of posts, and its windlass on the deck. */
export function waterGrid(b: Builder, timber: number, lowered: number): void {
  const H = EARTH.h;
  const z = (EW.rows[0] + EW.rows[1]) / 2;
  const x0 = EW.posts[0] + 0.25;
  const x1 = EW.posts[EW.posts.length - 1] - 0.25;
  grille(b, x0, x1, CANAL.bed + 0.1 + lowered, CANAL.water + 2.6 + lowered, z, tint(timber, -0.12), 0.42, 4, 0.13);
  // ropes up through the deck to the windlass
  for (const x of [x0 + 1.2, x1 - 1.2]) b.box(0.05, H - (CANAL.water + 2.6 + lowered), 0.05, 0x8a7a5a, { at: [x, CANAL.water + 2.6 + lowered, z], ...NJ });
  b.log(0.22, x1 - x0 - 1.4, tint(timber, 0.05), { at: [CANAL.x, H + 0.55, z], segs: 8, ...NJ });
  b.sym((s) => {
    const x = CANAL.x + s * ((x1 - x0) / 2 - 0.5);
    b.beam([x - 0.5, H + 0.12, z], [x, H + 1.2, z], 0.14, 0.14, timber, NJ);
    b.beam([x + 0.5, H + 0.12, z], [x, H + 1.2, z], 0.14, 0.14, timber, NJ);
    // a capstan bar
    b.box(0.08, 0.08, 1.6, tint(timber, 0.08), { at: [x - s * 0.35, H + 0.72, z], ...NJ });
  });
}

// ------------------------------------------------------------------ the masonry gateway (1351, kept in the 1660s)

/**
 * The gateway of 1351 and its barbican: the inner land gate in a block through the wall line, the
 * barbican (wengcheng) in front of it closed by a front block with the outer gate, and beside them
 * the water gate: two arches one behind the other with an open chamber between.
 */
export const MG = {
  land: { x0: -17, x1: -1, z0: -7.5, z1: 2.7, w: 4.4, spring: 3.4 },
  water: { x0: 4, x1: 16, z0: -6.5, z1: 2.7, w: 5.6, spring: 3.2 },
  front: { z0: 9.0, z1: 13.0 },
  court: { x0: -13, x1: -5 },
  chamber: { x0: CANAL.x - CANAL.half, x1: CANAL.x + CANAL.half },
  /** Where the stair of the 1660s comes up the town side, between the two gates. */
  stair: { x0: 0, x1: 3 },
};

/** The parts of the gateway's plan that are solid masonry to the top: [x0, x1, z0, z1]. */
export const MG_BLOCKS: [number, number, number, number][] = [
  [MG.land.x0, MG.land.x1, MG.land.z0, MG.land.z1],
  [MG.water.x0, MG.water.x1, MG.water.z0, MG.water.z1],
  [MG.land.x0, MG.water.x1, MG.front.z0, MG.front.z1],
  [MG.land.x0, MG.court.x0, MG.land.z1, MG.front.z0],
  [MG.court.x1, MG.chamber.x0, MG.land.z1, MG.front.z0],
  [MG.chamber.x1, MG.water.x1, MG.land.z1, MG.front.z0],
];

/**
 * The masonry of the gateway, the same pieces for the Yuan gate and the Qing gate (the Qing only adds
 * to it): the canal and its quays, the road, the wall stubs, the gate blocks with their arches, the
 * barbican, the water gate with its raised gates, and the parapets at the stage's walk level.
 */
export function masonGateway(b: Builder, stage: 'yuan' | 'qing', o: { timber: number; quay: number }): void {
  const c = WALL_COLOURS[stage];
  const brick = c.brick;
  const stone = c.stone;
  const H0 = MASON.h;
  const top = walkY(stage);
  const { land, water, front, court, chamber, stair } = MG;
  canal(b, 'stone', o.quay);
  road(b, ROAD_X, land.w - 0.2, mix(P.jinshanGranite, P.greyBrick, 0.35));

  // the wall either side and between the gates (split where the later stair comes up)
  curtain(b, stage, -HALF, land.x0 + 0.3, { towers: false });
  curtain(b, stage, land.x1 - 0.3, stair.x0, { towers: false });
  curtain(b, stage, stair.x0, stair.x1, { towers: false, inner: stage === 'yuan' });
  curtain(b, stage, stair.x1, water.x0 + 0.3, { towers: false });
  curtain(b, stage, water.x1 - 0.3, HALF, { towers: false });

  // the gate blocks and the barbican
  const landArch = { x: ROAD_X, w: land.w, y0: 0, spring: land.spring };
  const waterArch = { x: CANAL.x, w: water.w, y0: CANAL.bed, spring: water.spring };
  const vault = tint(brick, -0.14);
  archBlock(b, land.x0, land.x1, H0, (land.z0 + land.z1) / 2, land.z1 - land.z0, brick, [landArch], { vault });
  archBlock(b, water.x0, water.x1, H0, (water.z0 + water.z1) / 2, water.z1 - water.z0, brick, [waterArch], { vault, foot: CANAL.bed });
  archBlock(b, land.x0, water.x0, H0, (front.z0 + front.z1) / 2, front.z1 - front.z0, brick, [landArch], { vault });
  archBlock(b, water.x0, water.x1, H0, (front.z0 + front.z1) / 2, front.z1 - front.z0, brick, [waterArch], { vault, foot: CANAL.bed });
  for (const [x0, x1, z0, z1] of MG_BLOCKS.slice(3)) b.box(x1 - x0, H0, z1 - z0, brick, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], ...NJ });

  // granite: a footing round the land blocks, the piers of the water arches, rings round every arch
  const a0 = ROAD_X - land.w / 2;
  const a1 = ROAD_X + land.w / 2;
  const foot = (x0: number, x1: number, z0: number, z1: number) => b.box(x1 - x0, MASON.footing, z1 - z0, stone, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], ...NJ });
  foot(land.x0 - 0.1, a0, land.z0 - 0.1, land.z1 + 0.1);
  foot(a1, land.x1 + 0.1, land.z0 - 0.1, land.z1 + 0.1);
  foot(land.x0 - 0.1, a0, front.z0 - 0.1, front.z1 + 0.1);
  foot(a1, water.x0, front.z0 - 0.1, front.z1 + 0.1);
  foot(land.x0 - 0.1, court.x0 + 0.1, land.z1, front.z0);
  foot(court.x1 - 0.1, water.x0, land.z1, front.z0);
  foot(water.x0, chamber.x0, front.z0 - 0.1, front.z1 + 0.1);
  foot(chamber.x1, water.x1 + 0.1, front.z0 - 0.1, front.z1 + 0.1);
  foot(chamber.x1, water.x1 + 0.1, front.z0 - 0.1, water.z1);
  const w0 = CANAL.x - water.w / 2;
  const w1 = CANAL.x + water.w / 2;
  const springY = CANAL.bed + water.spring;
  for (const [z0, z1] of [[water.z0, water.z1], [front.z0, front.z1]]) {
    for (const [x0, x1] of [[chamber.x0 - 0.05, w0], [w1, chamber.x1 + 0.05]]) {
      b.box(x1 - x0 + 0.02, springY - CANAL.bed, z1 - z0 + 0.16, stone, { at: [(x0 + x1) / 2, CANAL.bed, (z0 + z1) / 2], ...NJ });
    }
  }
  for (const [z, f] of [[land.z1, 1], [land.z0, -1], [front.z1, 1], [front.z0, -1]] as const) {
    archRing(b, ROAD_X, land.w, 0, land.spring, 0.55, z, f, stone);
  }
  for (const [z, f] of [[water.z1, 1], [water.z0, -1], [front.z1, 1], [front.z0, -1]] as const) {
    archRing(b, CANAL.x, water.w, CANAL.bed, water.spring, 0.6, z, f, stone, 11);
  }

  // the Qing raised the whole gateway with new courses on the old top
  if (stage === 'qing') {
    for (const [x0, x1, z0, z1] of MG_BLOCKS) b.box(x1 - x0, top - H0, z1 - z0, WALL_COLOURS.qing.raise, { at: [(x0 + x1) / 2, H0, (z0 + z1) / 2], ...NJ });
  }

  // parapets: battlements on every face an enemy could reach, low walls round the court and chamber
  const out = (a: XY, e: XY) => along(b, a, e, top, (L) => outerParapet(b, stage, L));
  const low = (a: XY, e: XY) => along(b, a, e, top, (L) => innerParapet(b, stage, L));
  out([land.x0, front.z1], [water.x1, front.z1]);
  out([land.x0, land.z1 + 0.3], [land.x0, front.z1]);
  out([water.x1, front.z1], [water.x1, water.z1 + 0.3]);
  out([court.x0, land.z1], [court.x1, land.z1]);
  out([chamber.x0, water.z1], [chamber.x1, water.z1]);
  low([court.x0, front.z0], [court.x0, land.z1]);
  low([court.x1, land.z1], [court.x1, front.z0]);
  low([court.x1, front.z0], [court.x0, front.z0]);
  low([chamber.x0, front.z0], [chamber.x0, water.z1]);
  low([chamber.x1, water.z1], [chamber.x1, front.z0]);
  low([chamber.x1, front.z0], [chamber.x0, front.z0]);
  low([land.x1, land.z0], [land.x0, land.z0]);
  low([water.x1, water.z0], [water.x0, water.z0]);

  // the land gates: studded leaves folded back in both arches, a stone sill
  for (const z of [land.z1 - 1.2, front.z0 + 0.8]) {
    gateLeaves(b, ROAD_X, land.w - 0.2, land.spring + 0.6, z, tint(o.timber, -0.05), 1.45, true);
    b.box(land.w, 0.06, 0.35, stone, { at: [ROAD_X, 0, z], ...NJ });
  }

  // the water gates: a gate of planks hung raised in each arch, in grooves cut in the piers, and a
  // slot over each through the walk where it is let down
  for (const z of [water.z1 - 1.2, front.z0 + 1.2]) {
    b.box(water.w + 0.2, 2.1, 0.22, tint(o.timber, -0.12), { at: [CANAL.x, springY + water.w / 2 - 2.05, z], ...NJ });
    for (const y of [springY + water.w / 2 - 1.75, springY + water.w / 2 - 0.9]) b.box(water.w + 0.2, 0.1, 0.06, P.iron, { at: [CANAL.x, y, z + 0.14], ...NJ });
    b.sym((s) => b.box(0.08, springY - CANAL.bed + 0.6, 0.32, P.black, { at: [CANAL.x + s * (water.w / 2 - 0.03), CANAL.bed, z], ...NJ }));
    b.box(water.w + 0.4, 0.03, 0.34, P.black, { at: [CANAL.x, top, z], ...NJ });
  }
}

/** Colliders for the masonry gateway: everything but the road through the land gates and the canal. */
export function masonColliders(b: Builder): void {
  const { land, water, front, court } = MG;
  const a0 = ROAD_X - land.w / 2;
  const a1 = ROAD_X + land.w / 2;
  const t = 9.0;
  b.collider(land.x0 + HALF, t, { at: [(-HALF + land.x0) / 2, 0, -2] });
  b.collider(water.x0 - land.x1, t, { at: [(land.x1 + water.x0) / 2, 0, -2] });
  b.collider(HALF - water.x1, t, { at: [(water.x1 + HALF) / 2, 0, -2] });
  for (const [z0, z1] of [[land.z0, land.z1], [front.z0, front.z1]]) {
    b.collider(a0 - land.x0, z1 - z0, { at: [(land.x0 + a0) / 2, 0, (z0 + z1) / 2] });
    b.collider(water.x0 - a1, z1 - z0, { at: [(a1 + water.x0) / 2, 0, (z0 + z1) / 2] });
  }
  b.collider(court.x0 - land.x0, front.z0 - land.z1, { at: [(land.x0 + court.x0) / 2, 0, (land.z1 + front.z0) / 2] });
  b.collider(water.x0 - court.x1, front.z0 - land.z1, { at: [(court.x1 + water.x0) / 2, 0, (land.z1 + front.z0) / 2] });
}
