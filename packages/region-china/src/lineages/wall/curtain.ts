import { P, mix, tint, type Builder } from '@ah/kit';
import { WZ, along, earthBlock, prismX, quad, soup, taper, type XY } from './shared';

/*
 * The town wall between the gates, stage by stage. The gate plots build their own wall stubs with
 * `curtain`, so a stretch drawn by the town continues them exactly.
 *
 * Frame: a stretch runs along X; outside the town (the moat, the field) is +Z and the town -Z. As on
 * the gate plot, the wall's centre line is not the reference line z = 0 but z = WZ (-2): every
 * stage's wall stands about z = -2 (see `CURTAIN` for each one's centre and thickness at the foot).
 *
 * Joining pieces: stretches that meet at a corner both run right up to the corner's origin (the
 * point where their reference lines, local z = 0, cross); `corner` builds a raised corner platform
 * that covers the overlap and the outer angle. A stretch that ends without a corner (at a river
 * bank, or where the wall has been cut) runs to the origin of a `terminal`, a square bastion that
 * closes it. All four corners of a rectangular circuit are the same piece, so a wall on a fourth
 * side needs nothing new: run it along X in its own frame (outside to +Z) and put corners at both
 * ends.
 *
 * Everything here is pure geometry with fixed colours and no use of the builder's random numbers,
 * so it can be called inside any group, any number of times.
 */

export type WallStage = 'earth' | 'han' | 'brick' | 'yuan' | 'qing' | 'rebuilt';

/** For walk collisions: the z of the wall's centre at ground level and its thickness there, per stage; height of the top of the defences. */
export const CURTAIN: Record<WallStage, { z: number; thick: number; height: number }> = {
  earth: { z: -2, thick: 13, height: 9.0 }, // rammed earth, 8 m, the breastwork 1 m more
  han: { z: -2, thick: 13, height: 9.5 },
  brick: { z: -4.2, thick: 12.8, height: 9.2 }, // brick face 2.2 to the foot of the earth slope at -10.6
  yuan: { z: -2, thick: 9.2, height: 8.5 },
  qing: { z: -2, thick: 9.2, height: 9.8 },
  rebuilt: { z: -2, thick: 9.2, height: 9.8 },
};

const NJ = { jitter: false } as const;

/** Fixed colours per stage, shared with the gate plots. */
export const WALL_COLOURS = {
  earth: { earth: P.rammedEarth, grass: mix(P.turf, P.grassDry, 0.5), timber: mix(P.oak, P.tungOilWood, 0.4) },
  han: { earth: P.rammedEarth, plaster: P.mudPlaster, tile: P.greyTile, timber: mix(P.lacquerBrown, P.lacquerRed, 0.35) },
  brick: { brick: mix(P.greyBrick, P.greyBrickDark, 0.35), dress: tint(P.greyBrick, 0.05), earth: mix(P.rammedEarth, P.turf, 0.45), path: mix(P.greyBrick, P.earth, 0.4) },
  yuan: { brick: mix(P.greyBrick, P.greyBrickDark, 0.45), stone: P.jinshanGranite, path: mix(P.greyBrick, P.jinshanGranite, 0.3) },
  qing: { brick: mix(P.greyBrick, P.greyBrickDark, 0.45), raise: mix(P.greyBrick, P.greyBrickDark, 0.15), stone: P.jinshanGranite, path: mix(P.greyBrick, P.jinshanGranite, 0.3) },
  rebuilt: { brick: tint(P.greyBrick, 0.04), raise: tint(P.greyBrick, 0.04), stone: tint(P.jinshanGranite, 0.04), path: tint(P.jinshanGranite, -0.04) },
};

// ================================================================== dimensions

/** The wall of Wu: rammed earth, `bot` / `top` the outer and inner face at the foot and at the top. */
export const EARTH = { h: 8, bot: [4.5, -8.5] as XY, top: [0, -4] as XY, layer: 0.8 };

/** The Wuyue wall: a brick face on the outside, an earth slope on the town side. */
export const BRICK = { h: 7.5, outer: [2.2, 1.6] as XY, inner: -5.2, slopeFoot: -10.6 };

/** The wall of 1351 and of the 1660s: brick both faces on a granite footing; the Qing raised it. */
export const MASON = { h: 7.0, raised: 7.8, outer: [2.5, 1.9] as XY, inner: [-6.5, -5.9] as XY, footing: 1.0, spacing: 90 };

/** Outer and inner face of the masonry wall at height y (both faces battered alike). */
export function masonFace(y: number): XY {
  const k = (MASON.outer[0] - MASON.outer[1]) / MASON.h;
  return [MASON.outer[0] - k * y, MASON.inner[0] + k * y];
}

/** The level of the wall walk, per stage. */
export function walkY(stage: WallStage): number {
  switch (stage) {
    case 'earth':
    case 'han':
      return EARTH.h;
    case 'brick':
      return BRICK.h;
    case 'yuan':
      return MASON.h;
    default:
      return MASON.raised;
  }
}

// ================================================================== parapets

/**
 * Battlements along a run of length L in a local frame (see `along`): the outer face at z = 0, the
 * parapet's body reaching back to z = -t. A low wall `base` high, then merlons `mh` high and `mw`
 * wide with gaps between; with `slits` a dark arrow slit in every merlon; with `cap` a tile cap
 * on each merlon.
 */
export function battlements(
  b: Builder,
  L: number,
  color: number,
  o: { t: number; base: number; mw: number; mh: number; gap: number; slits?: boolean; cap?: number; coping?: number },
): void {
  const { t, base, mw, mh, gap } = o;
  prismX(b, 0, L, [[0, 0], [0, base], [-t, base], [-t, 0]], color, NJ);
  const pitch = mw + gap;
  const n = Math.max(1, Math.floor((L - 0.3 + gap) / pitch));
  const start = (L - (n * pitch - gap)) / 2;
  const m: number[] = [];
  const slit: number[] = [];
  const caps: number[] = [];
  for (let i = 0; i < n; i++) {
    const x0 = start + i * pitch;
    const x1 = x0 + mw;
    const y0 = base;
    const y1 = base + mh;
    quad(m, [x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]);
    quad(m, [x1, y0, -t], [x0, y0, -t], [x0, y1, -t], [x1, y1, -t]);
    quad(m, [x0, y0, -t], [x0, y0, 0], [x0, y1, 0], [x0, y1, -t]);
    quad(m, [x1, y0, 0], [x1, y0, -t], [x1, y1, -t], [x1, y1, 0]);
    quad(m, [x0, y1, 0], [x1, y1, 0], [x1, y1, -t], [x0, y1, -t]);
    if (o.slits) {
      const xc = (x0 + x1) / 2;
      quad(slit, [xc - 0.07, y0 + 0.15, 0.015], [xc + 0.07, y0 + 0.15, 0.015], [xc + 0.07, y0 + mh * 0.75, 0.015], [xc - 0.07, y0 + mh * 0.75, 0.015]);
    }
    if (o.cap !== undefined) {
      const e = 0.12;
      const yc = y1 + 0.16;
      // a little gable of tiles along the merlon
      quad(caps, [x0 - e, y1, e], [x1 + e, y1, e], [x1 + e, yc, -t / 2], [x0 - e, yc, -t / 2]);
      quad(caps, [x1 + e, y1, -t - e], [x0 - e, y1, -t - e], [x0 - e, yc, -t / 2], [x1 + e, yc, -t / 2]);
      caps.push(x0 - e, y1, e, x0 - e, yc, -t / 2, x0 - e, y1, -t - e);
      caps.push(x1 + e, y1, -t - e, x1 + e, yc, -t / 2, x1 + e, y1, e);
    }
  }
  soup(b, m, color);
  if (slit.length) soup(b, slit, P.black);
  if (caps.length) soup(b, caps, o.cap!);
  if (o.coping !== undefined) b.box(L, 0.08, t + 0.1, o.coping, { at: [L / 2, base, -t / 2], ...NJ });
}

/** A plain low parapet (the inner side of a wall walk) in a local frame: outer face at z = 0. */
export function lowParapet(b: Builder, L: number, color: number, h: number, t: number, coping?: number): void {
  prismX(b, 0, L, [[0, 0], [0, h], [-t, h], [-t, 0]], color, NJ);
  if (coping !== undefined) b.box(L + 0.02, 0.1, t + 0.12, coping, { at: [L / 2, h, -t / 2], ...NJ });
}

/** The stage's outer battlements in a local frame (outer face at z = 0) at the walk level y. */
export function outerParapet(b: Builder, stage: WallStage, L: number): void {
  switch (stage) {
    case 'earth':
      // a breastwork of earth
      return prismX(b, 0, L, [[0, 0], [-0.15, 1.0], [-0.65, 1.0], [-0.85, 0]], tint(P.rammedEarth, 0.03), NJ);
    case 'han':
      return battlements(b, L, P.mudPlaster, { t: 0.6, base: 0.7, mw: 1.0, mh: 0.8, gap: 1.0, cap: P.greyTile });
    case 'brick':
      return battlements(b, L, WALL_COLOURS.brick.brick, { t: 0.55, base: 0.7, mw: 1.2, mh: 1.0, gap: 0.8 });
    case 'yuan':
      return battlements(b, L, WALL_COLOURS.yuan.brick, { t: 0.55, base: 0.6, mw: 1.1, mh: 0.9, gap: 0.7 });
    case 'qing':
      return battlements(b, L, WALL_COLOURS.qing.raise, { t: 0.55, base: 1.0, mw: 1.0, mh: 1.0, gap: 0.6, slits: true });
    case 'rebuilt':
      return battlements(b, L, WALL_COLOURS.rebuilt.brick, { t: 0.55, base: 1.0, mw: 1.0, mh: 1.0, gap: 0.6, slits: true });
  }
}

/** The stage's inner parapet (on the town side of the walk) in a local frame, outer face (toward the town) at z = 0. */
export function innerParapet(b: Builder, stage: WallStage, L: number): void {
  switch (stage) {
    case 'yuan':
      return lowParapet(b, L, WALL_COLOURS.yuan.brick, 0.6, 0.4);
    case 'qing':
      return lowParapet(b, L, WALL_COLOURS.qing.raise, 0.9, 0.4, P.greyTile);
    case 'rebuilt':
      return lowParapet(b, L, WALL_COLOURS.rebuilt.brick, 0.9, 0.4, P.greyTile);
    default:
      return;
  }
}

// ================================================================== bodies

function earthBody(b: Builder, x0: number, x1: number, y0 = 0, y1 = EARTH.h): void {
  const { h, bot, top, layer } = EARTH;
  const zo = (y: number) => bot[0] + ((top[0] - bot[0]) * y) / h;
  const zi = (y: number) => bot[1] + ((top[1] - bot[1]) * y) / h;
  for (let k = Math.round(y0 / layer); k * layer < y1 - 1e-3; k++) {
    const ya = Math.max(y0, k * layer);
    const yb = Math.min(y1, (k + 1) * layer);
    prismX(b, x0, x1, [[zo(ya), ya], [zo(yb), yb], [zi(yb), yb], [zi(ya), ya]], tint(P.rammedEarth, k % 2 ? -0.035 : 0.02), NJ);
  }
}

/** The rammed-earth body of the earth and Han walls along X, optionally only between y0 and y1 (over a gate passage). */
export function earthWall(b: Builder, x0: number, x1: number, y0 = 0, y1 = EARTH.h): void {
  earthBody(b, x0, x1, y0, y1);
}

/** Rows of the holes left by the boards' tie-poles in the outer face of an earth wall. */
function putlogs(b: Builder, x0: number, x1: number): void {
  const { h, bot, top } = EARTH;
  const out: number[] = [];
  const k = (bot[0] - top[0]) / h;
  for (const y of [1.6, 3.2, 4.8, 6.4]) {
    const z = bot[0] - k * y + 0.02;
    for (let x = x0 + 0.9; x < x1 - 0.3; x += 1.8) quad(out, [x - 0.08, y, z], [x + 0.08, y, z], [x + 0.08, y + 0.14, z - 0.01], [x - 0.08, y + 0.14, z - 0.01]);
  }
  soup(b, out, tint(P.rammedEarth, -0.25));
}

function earthStretch(b: Builder, x0: number, x1: number, stage: 'earth' | 'han'): void {
  earthBody(b, x0, x1);
  putlogs(b, x0, x1);
  const top = EARTH.top;
  b.group({ at: [0, EARTH.h, top[0]] }, () => b.group({ at: [x0, 0, 0] }, () => outerParapet(b, stage, x1 - x0)));
  if (stage === 'han') {
    // the inner edge of the walk capped with a row of tiles against the rain
    b.coping(x1 - x0, 0.5, P.greyTile, { at: [(x0 + x1) / 2, EARTH.h - 0.05, top[1] + 0.3], curl: false, ...NJ });
  }
}

function brickStretch(b: Builder, x0: number, x1: number): void {
  const c = WALL_COLOURS.brick;
  const { h, outer, inner, slopeFoot } = BRICK;
  prismX(b, x0, x1, [[outer[0], 0], [outer[1], h], [inner, h], [inner, 0]], c.brick, NJ);
  // a plinth of larger bricks, and the earth bank behind the brick face
  prismX(b, x0, x1, [[outer[0] + 0.12, 0], [outer[0] + 0.05, 0.7], [outer[0] - 0.4, 0.7], [outer[0] - 0.4, 0]], tint(c.brick, -0.05), NJ);
  b.solid(() => prismX(b, x0, x1, [[inner + 0.05, h - 0.04], [slopeFoot, 0], [inner + 0.05, 0]], c.earth, NJ));
  b.box(x1 - x0, 0.04, outer[1] - inner - 0.6, c.path, { at: [(x0 + x1) / 2, h, (outer[1] + inner - 0.6) / 2], ...NJ });
  b.group({ at: [x0, h, outer[1]] }, () => outerParapet(b, 'brick', x1 - x0));
}

function masonStretch(b: Builder, x0: number, x1: number, stage: 'yuan' | 'qing' | 'rebuilt', towers: boolean, inner: boolean): void {
  const c = WALL_COLOURS[stage];
  const { h, raised, footing } = MASON;
  const [o0] = masonFace(0);
  const [o1, i1] = masonFace(footing);
  const [oh, ih] = masonFace(h);
  const [i0] = [masonFace(0)[1]];
  // granite footing, then the brick body
  prismX(b, x0, x1, [[o0 + 0.1, 0], [o1 + 0.08, footing], [i1 - 0.08, footing], [i0 - 0.1, 0]], c.stone, NJ);
  prismX(b, x0, x1, [[o1, footing], [oh, h], [ih, h], [i1, footing]], c.brick, NJ);
  let top = h;
  if (stage !== 'yuan') {
    // the Qing raising: new courses on the old top
    const [or, ir] = masonFace(raised);
    prismX(b, x0, x1, [[oh, h], [or, raised], [ir, raised], [ih, h]], 'raise' in c ? c.raise : c.brick, NJ);
    top = raised;
  }
  const [ot, it] = masonFace(top);
  b.box(x1 - x0, 0.04, ot - it - 0.9, c.path, { at: [(x0 + x1) / 2, top, (ot + it) / 2 - 0.05], ...NJ });
  const xs = towers ? evenly(x0, x1, MASON.spacing) : [];
  for (const [a, e] of gaps(x0, x1, xs, 4.0)) {
    b.group({ at: [a, top, ot] }, () => outerParapet(b, stage, e - a));
  }
  // the inner parapet faces the town: its frame is turned round
  if (inner) b.group({ at: [x1, top, it], rotY: Math.PI }, () => innerParapet(b, stage, x1 - x0));
  if (stage !== 'yuan') drains(b, x0, x1, top, ot);
  if (stage === 'rebuilt') wallLamps(b, x0, x1, top, it + 0.6);
  for (const x of xs) mamian(b, stage, x);
}

/** Stone spouts through the parapet foot that throw rainwater clear of the outer face. */
function drains(b: Builder, x0: number, x1: number, y: number, z: number): void {
  const out: number[] = [];
  for (let x = x0 + 6; x < x1 - 2; x += 12) {
    const a = [x - 0.15, y - 0.1, z - 0.2];
    const c = [x + 0.15, y + 0.1, z + 0.5];
    quad(out, [a[0], a[1], c[2]], [c[0], a[1], c[2]], [c[0], c[1], c[2]], [a[0], c[1], c[2]]);
    quad(out, [a[0], c[1], a[2]], [a[0], c[1], c[2]], [c[0], c[1], c[2]], [c[0], c[1], a[2]]);
    quad(out, [a[0], a[1], a[2]], [c[0], a[1], a[2]], [c[0], a[1], c[2]], [a[0], a[1], c[2]]);
    quad(out, [a[0], a[1], a[2]], [a[0], a[1], c[2]], [a[0], c[1], c[2]], [a[0], c[1], a[2]]);
    quad(out, [c[0], a[1], c[2]], [c[0], a[1], a[2]], [c[0], c[1], a[2]], [c[0], c[1], c[2]]);
  }
  soup(b, out, P.jinshanGranite);
}

/** LED lamps on short posts along the inner parapet of the rebuilt wall. */
function wallLamps(b: Builder, x0: number, x1: number, y: number, z: number): void {
  for (let x = x0 + 4; x < x1 - 1; x += 14) {
    b.box(0.14, 1.4, 0.14, P.castIron, { at: [x, y, z], ...NJ });
    b.box(0.3, 0.32, 0.3, P.windowLit, { at: [x, y + 1.4, z], ...NJ });
    b.box(0.38, 0.06, 0.38, P.castIron, { at: [x, y + 1.72, z], ...NJ });
    b.light([x, y, z], 3.2, 0xfff0d8);
  }
}

/**
 * A "horse-face" (mamian): a square bastion standing out from the outer face so that its
 * defenders could shoot along the foot of the wall.
 */
export function mamian(b: Builder, stage: 'yuan' | 'qing' | 'rebuilt', x: number, o?: { w?: number; out?: number }): void {
  const c = WALL_COLOURS[stage];
  const w = o?.w ?? 8;
  const out = o?.out ?? 5;
  const top = stage === 'yuan' ? MASON.h : MASON.raised;
  const zb = masonFace(top)[0] - 0.3;
  const zf0 = masonFace(0)[0] + out;
  const k = (MASON.outer[0] - MASON.outer[1]) / MASON.h;
  const zf1 = zf0 - k * top;
  taper(b, [x - w / 2 - 0.1, x + w / 2 + 0.1, zb, zf0 + 0.1], [x - w / 2, x + w / 2, zb, zf0], 0, MASON.footing, c.stone, NJ);
  taper(b, [x - w / 2, x + w / 2, zb, zf0], [x - w / 2 + k * top, x + w / 2 - k * top, zb, zf1], MASON.footing, top, c.brick, NJ);
  const xa = x - w / 2 + k * top;
  const xb = x + w / 2 - k * top;
  along(b, [xa, zb], [xa, zf1], top, (L) => outerParapet(b, stage, L));
  along(b, [xa, zf1], [xb, zf1], top, (L) => outerParapet(b, stage, L));
  along(b, [xb, zf1], [xb, zb], top, (L) => outerParapet(b, stage, L));
  b.box(xb - xa - 1.1, 0.04, zf1 - zb, c.path, { at: [x, top, (zb + zf1) / 2 - 0.3], ...NJ });
}

/** Evenly spaced interior positions for features `spacing` apart on x0..x1 (none if the stretch is short). */
function evenly(x0: number, x1: number, spacing: number): number[] {
  const L = x1 - x0;
  if (L < spacing * 0.8) return [];
  const n = Math.max(1, Math.round(L / spacing));
  return Array.from({ length: n }, (_, i) => x0 + ((i + 0.5) * L) / n);
}

/** Ranges of x0..x1 left between features of half-width hw centred at xs. */
function gaps(x0: number, x1: number, xs: number[], hw: number): [number, number][] {
  const res: [number, number][] = [];
  let a = x0;
  for (const x of [...xs].sort((p, q) => p - q)) {
    if (x - hw > a) res.push([a, x - hw]);
    a = Math.max(a, x + hw);
  }
  if (x1 > a) res.push([a, x1]);
  return res;
}

// ================================================================== corners and ends

/** A square platform of rammed earth, `half` about its centre (cx, cz) at the foot, rising to h. */
function earthPlatform(b: Builder, cx: number, cz: number, half: number, h: number, batter: number): void {
  b.solid(() => earthBlock(b, [cx - half, cx + half, cz - half, cz + half], [cx - half + batter, cx + half - batter, cz - half + batter, cz + half - batter], h, 0, h, P.rammedEarth));
}

/** A timber lookout on posts with a thatched or tiled pyramid roof, standing on y. */
function lookout(b: Builder, cx: number, cz: number, y: number, roof: number, timber: number, tall: number): void {
  b.group({ at: [cx, y, cz] }, () => {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.28, tall, 0.28, timber, { at: [sx * 1.5, 0, sz * 1.5], ...NJ });
    b.box(3.6, 0.25, 3.6, tint(timber, -0.06), { at: [0, tall - 1.4, 0], ...NJ });
    b.box(3.6, 0.9, 0.1, tint(timber, 0.04), { at: [0, tall - 1.15, 1.75], ...NJ });
    b.box(3.6, 0.9, 0.1, tint(timber, 0.04), { at: [0, tall - 1.15, -1.75], ...NJ });
    b.box(0.1, 0.9, 3.6, tint(timber, 0.04), { at: [1.75, tall - 1.15, 0], ...NJ });
    b.box(0.1, 0.9, 3.6, tint(timber, 0.04), { at: [-1.75, tall - 1.15, 0], ...NJ });
    b.curvedRoof(3.2, 3.2, 1.5, roof, { at: [0, tall, 0], form: 'pyramid', sides: 4, overhang: 0.6, sag: 0, upturn: 0, finial: 0, thick: roof === P.thatch ? 0.3 : 0.15, segs: 2, ...NJ });
  });
}

/** A masonry platform with battered faces covering the plan square [a, c]², raised `lift` above the walk, with battlements round it. */
function masonPlatform(b: Builder, stage: 'brick' | 'yuan' | 'qing' | 'rebuilt', a: number, c: number, lift: number, o?: { pavilion?: boolean }): number {
  const cols = WALL_COLOURS[stage];
  const brick = cols.brick;
  const y = walkY(stage) + lift;
  const bat = 0.6;
  if (stage !== 'brick') {
    const st = WALL_COLOURS[stage].stone;
    taper(b, [a - 0.1, c + 0.1, a - 0.1, c + 0.1], [a, c, a, c], 0, MASON.footing, st, NJ);
  }
  taper(b, [a, c, a, c], [a + bat, c - bat, a + bat, c - bat], stage === 'brick' ? 0 : MASON.footing, y, brick, NJ);
  const p = [a + bat, c - bat];
  const sq: XY[] = [[p[0], p[0]], [p[1], p[0]], [p[1], p[1]], [p[0], p[1]]];
  // battlements round the edge, outer faces outward: walk the square so that local +Z points out
  for (let i = 0; i < 4; i++) {
    const u = sq[(i + 1) % 4];
    const v = sq[i];
    along(b, u, v, y, (L) => outerParapet(b, stage, L));
  }
  const path = 'path' in cols ? cols.path : brick;
  b.box(p[1] - p[0] - 1.1, 0.04, p[1] - p[0] - 1.1, path, { at: [(p[0] + p[1]) / 2, y, (p[0] + p[1]) / 2], ...NJ });
  if (o?.pavilion) {
    // a small corner tower: a square pavilion of timber under a pyramid roof with upswept corners
    const m = (p[0] + p[1]) / 2;
    const timber = stage === 'rebuilt' ? P.lacquerRed : P.lacquerBrown;
    b.group({ at: [m, y, m] }, () => {
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.cyl(0.18, 3.2, timber, { at: [sx * 1.9, 0, sz * 1.9], segs: 6, ...NJ });
      b.box(4.2, 0.3, 4.2, timber, { at: [0, 2.9, 0], ...NJ });
      b.box(3.6, 2.3, 3.6, P.whitewash, { at: [0, 0, 0], ...NJ });
      b.curvedRoof(4.2, 4.2, 2.0, P.greyTile, { at: [0, 3.2, 0], form: 'pyramid', sides: 4, overhang: 1.0, sag: 0.4, upturn: 0.8, sweep: 0.5, finial: 0.6, ridgeColor: P.greyTileLight, segs: 3, ...NJ });
    });
  }
  return y;
}

function earthCorner(b: Builder, stage: 'earth' | 'han', terminal: boolean): void {
  const half = 9;
  // over the crossing of the two centre lines (-2, -2), a little to the outside
  const c = terminal ? ([0.5, -2] as XY) : ([-1, -1] as XY);
  earthPlatform(b, c[0], c[1], half, EARTH.h + 1.6, 3.2);
  const top = EARTH.h + 1.6;
  if (stage === 'earth') lookout(b, c[0], c[1], top, P.thatch, WALL_COLOURS.earth.timber, 4.6);
  else lookout(b, c[0], c[1], top, P.greyTile, WALL_COLOURS.han.timber, 4.6);
}

/**
 * A corner piece centred on the origin, where a stretch arriving along -X (its outside to +Z) meets
 * a stretch arriving along -Z (its outside to +X): the outside of the corner is the +X, +Z quadrant.
 * Both stretches should run up to the origin. The walls' centre lines cross at (WZ, WZ) = (-2, -2).
 */
export function corner(b: Builder, stage: WallStage): void {
  switch (stage) {
    case 'earth':
    case 'han':
      return earthCorner(b, stage, false);
    case 'brick':
      masonPlatform(b, 'brick', WZ - 6.4, BRICK.outer[0] + 3.5, 2.2);
      return;
    default:
      masonPlatform(b, stage, masonFace(0)[1] - 0.4, masonFace(0)[0] + 3.5, 2.2, { pavilion: stage !== 'yuan' });
  }
}

/** A terminal piece centred on the origin for where a stretch arriving along -X simply ends (at a river bank, or a cut). */
export function terminal(b: Builder, stage: WallStage): void {
  switch (stage) {
    case 'earth':
    case 'han':
      return earthCorner(b, stage, true);
    case 'brick': {
      const a = WZ - 6.4;
      const c = BRICK.outer[0] + 3.5;
      b.group({ at: [-(a + c) / 2 + 2.5, 0, 0] }, () => masonPlatform(b, 'brick', a, c, 2.2));
      return;
    }
    default: {
      const a = masonFace(0)[1] - 0.4;
      const c = masonFace(0)[0] + 3.5;
      b.group({ at: [-(a + c) / 2 + 2.5, 0, 0] }, () => masonPlatform(b, stage, a, c, 2.2));
    }
  }
}

// ================================================================== the public stretch

/**
 * A straight stretch of the town wall of the given stage along X from x0 to x1 (x0 < x1), its
 * centre line at z = -2, matching the wall stubs on that stage's gate plot. Masonry walls of 1351
 * and later get a horse-face bastion about every 90 m; `o.towers: false` leaves them off (the plot
 * stubs). `o.inner: false` leaves off the low parapet on the town side (where a stair comes up).
 * Nothing here digs: the moat is the site's.
 */
export function curtain(b: Builder, stage: WallStage, x0: number, x1: number, o?: { towers?: boolean; inner?: boolean }): void {
  if (x1 - x0 < 1e-3) return;
  const towers = o?.towers ?? true;
  switch (stage) {
    case 'earth':
    case 'han':
      return earthStretch(b, x0, x1, stage);
    case 'brick':
      return brickStretch(b, x0, x1);
    default:
      return masonStretch(b, x0, x1, stage, towers, o?.inner ?? true);
  }
}
