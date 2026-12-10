import * as THREE from 'three';
import {
  P,
  bays,
  bracketBandHeight,
  mix,
  spread,
  tint,
  type BracketOpts,
  type Builder,
  type CurvedRoofOpts,
  type TerraceOpts,
} from '@ah/kit';

/*
 * Local helpers for the school lineage (the temple of Confucius and the government school).
 *
 * Plot: 40 m across (x -20..20) by 56 m deep (z -28..28); the front, +Z, is the street, south.
 * From the Song on the compound has two axes side by side, "temple to the left, school to the
 * right" as seen from the hall looking out: the temple on the east (+X), the school on the west (-X).
 * The back third of the plot is the school's garden, where the Qing academy is later built.
 */

export type V3 = [number, number, number];

export const HALF_W = 20;
export const HALF_D = 28;

/** The temple's axis and the walls of its court (stages 2 to 4). */
export const TX = 6;
export const T_WEST = -7;
export const T_EAST = 19.6;
/** The school's axis, in the strip west of the temple. */
export const SX = -13.6;
/** The front wall, and the back wall of the temple and school (the garden lies behind it). */
export const FRONT_Z = 23.6;
export const BACK_Z = -13.6;
export const REAR_Z = -27.6;

/** The half-moon pool: its straight (north) edge, its radius, and the Dacheng gate behind it. */
export const POOL_Z = 16.6;
export const POOL_R = 4.2;
export const GATE_Z = 12.6;
/** The hall of Confucius. */
export const HALL_Z = -4.8;

// ------------------------------------------------------------------ raw triangles

/** Add a triangle soup (`pos` a flat [x, y, z, ...] list) as one piece. */
export function soup(b: Builder, pos: number[], color: number, o?: { jitter?: boolean; mat?: 'matte' | 'glass'; glow?: boolean }): void {
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, o);
}

/** Raise a plan outline (x, z points, anticlockwise seen from above or not) into a prism h tall from y. */
export function prism(b: Builder, pts: [number, number][], y: number, h: number, color: number, o?: { mat?: 'matte' | 'glass'; jitter?: boolean; glow?: boolean }): void {
  b.extrude(
    pts.map(([x, z]) => [x, -z] as [number, number]),
    h,
    color,
    { at: [0, y + h / 2, 0], rot: [-Math.PI / 2, 0, 0], mat: o?.mat, jitter: o?.jitter, glow: o?.glow },
  );
}

// ------------------------------------------------------------------ walls

/**
 * A compound wall between two points (any direction), `h` high and `t` thick, on a low plinth of
 * grey brick, capped with a tiled coping. `color` is its wash: white, rammed earth or temple red.
 */
export function wall(
  b: Builder,
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  h: number,
  t: number,
  color: number,
  o?: { plinth?: number | null; coping?: number; ridge?: number },
): void {
  const len = Math.hypot(x1 - x0, z1 - z0);
  if (len < 0.05) return;
  const ang = Math.atan2(-(z1 - z0), x1 - x0);
  b.group({ at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], rotY: ang }, () => {
    const plinth = o?.plinth === undefined ? P.greyBrick : o.plinth;
    if (plinth !== null) b.box(len, 0.45, t + 0.08, plinth, { jitter: false });
    b.box(len, h, t, color);
    b.coping(len + 0.12, t, o?.coping ?? P.greyTile, { at: [0, h, 0], ridge: o?.ridge ?? P.greyTileLight });
  });
}

/** A wall along a polyline of [x, z] points. */
export function wallPath(b: Builder, pts: [number, number][], h: number, t: number, color: number, o?: { plinth?: number | null; coping?: number; ridge?: number }): void {
  for (let i = 0; i + 1 < pts.length; i++) wall(b, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], h, t, color, o);
}

// ------------------------------------------------------------------ the timber hall

export interface HallOpts {
  /** Bay widths across the front (odd count) and from front to back. */
  xw: number[];
  zw: number[];
  /** Platform height, column height (platform to beam top), column radius. */
  base: number;
  colH: number;
  r?: number;
  timber: number;
  /** The wash of the back and side walls (null: no walls, an open pavilion or gate). */
  wall: number | null;
  stone?: number;
  /** The platform: extra margin round the columns, its profile, steps, balustrade. */
  pad?: number;
  terrace?: Omit<TerraceOpts, 'at'> | false;
  bracket?: BracketOpts | null;
  roof: CurvedRoofOpts & { h: number };
  /**
   * The front between the columns: 'lattice' doors and windows (Song and later), 'bars' (Tang:
   * board doors and straight-barred windows), 'gate' (board doors on the middle line, open front and
   * back), 'open' (nothing: a lecture hall open to its court), 'plain' (a blank wall with one door).
   */
  front: 'lattice' | 'bars' | 'gate' | 'open' | 'plain';
  /** Set the doors back one column line, behind an open veranda. */
  porch?: boolean;
  /** Lattice pattern and backing for 'lattice'. */
  pattern?: 'grid' | 'diamond' | 'bars' | 'ice';
  backing?: number;
  /** A board on the front beam with a few gilded strokes: the name of the hall. */
  plaque?: boolean;
}

/** The finished heights of a hall, for placing things on it. */
export interface HallInfo {
  xs: number[];
  zs: number[];
  W: number;
  D: number;
  roofY: number;
  beamY: number;
  ridgeY: number;
}

/**
 * A timber hall in its own frame (front +Z), in the carpenter's order: platform, columns, beams,
 * bracket band, roof, then the walls and the doors, which carry nothing.
 */
export function hall(b: Builder, o: HallOpts): HallInfo {
  const xs = bays(o.xw);
  const zs = bays(o.zw);
  const W = xs[xs.length - 1] - xs[0];
  const D = zs[zs.length - 1] - zs[0];
  const r = o.r ?? 0.18;
  const stone = o.stone ?? P.jinshanGranite;
  const base = o.base;
  const pad = o.pad ?? 1.1;
  const front = zs[zs.length - 1];
  const doorZ = o.porch ? zs[zs.length - 2] : front;
  const back = zs[0];

  if (o.terrace !== false && base > 0) {
    b.terrace(W + pad * 2, D + pad * 2, base, stone, { stairs: [{ side: '+z', w: Math.min(3.2, o.xw[(o.xw.length - 1) / 2] + 0.4) }], top: tint(stone, 0.04), ...(o.terrace ?? {}) });
  }
  b.pillars(xs, zs, r, o.colH, o.timber, { at: [0, base, 0], only: 'perimeter', base: stone });
  if (o.porch) b.pillars(xs.slice(1, -1), [doorZ], r, o.colH, o.timber, { at: [0, base, 0], base: stone });

  const beamH = 0.32;
  const beamY = base + o.colH - beamH;
  for (const z of [front, back]) b.box(W + 0.3, beamH, 0.24, o.timber, { at: [0, beamY, z] });
  for (const x of [xs[0], xs[xs.length - 1]]) b.box(0.24, beamH, D + 0.3, o.timber, { at: [x, beamY, 0] });
  if (o.porch) b.box(W, beamH, 0.22, o.timber, { at: [0, beamY, doorZ] });

  // walls: back and sides (to the door line), plastered brick between the columns
  const wallH = beamY - base;
  if (o.wall !== null) {
    b.box(W, wallH, 0.28, o.wall, { at: [0, base, back] });
    const sideLen = doorZ - back;
    b.sym((s) => b.box(0.28, wallH, sideLen, o.wall!, { at: [s * xs[xs.length - 1], base, back + sideLen / 2] }));
  }

  // the front
  const fz = doorZ;
  const timber = o.timber;
  const leafH = Math.min(2.9, wallH - 0.5);
  for (let i = 0; i < xs.length - 1; i++) {
    const x0 = xs[i];
    const x1 = xs[i + 1];
    const cx = (x0 + x1) / 2;
    const bw = x1 - x0 - 0.22;
    const central = Math.abs(cx) < 0.01;
    if (o.front === 'lattice') {
      if (central || (xs.length > 6 && Math.abs(i - (xs.length - 2) / 2) <= 1)) {
        const n = bw > 3 ? 4 : 2;
        for (const x of spread(n, x0 + 0.11, x1 - 0.11)) {
          b.lattice(bw / n - 0.04, leafH, timber, { at: [x, base, fz], facing: '+z', pattern: o.pattern ?? 'grid', lower: 0.36, backing: o.backing ?? P.paperWindow, cells: [3, 6] });
        }
      } else {
        b.box(bw, 0.95, 0.24, P.greyBrick, { at: [cx, base, fz] });
        for (const x of spread(2, x0 + 0.11, x1 - 0.11)) {
          b.lattice(bw / 2 - 0.04, leafH - 0.95, timber, { at: [x, base + 0.95, fz], facing: '+z', pattern: o.pattern ?? 'grid', backing: o.backing ?? P.paperWindow, cells: [3, 4] });
        }
      }
      b.box(bw, wallH - leafH, 0.14, tint(timber, 0.06), { at: [cx, base + leafH, fz] });
    } else if (o.front === 'bars') {
      if (central) {
        b.box(bw, wallH, 0.16, o.wall ?? P.whitewash, { at: [cx, base, fz] });
        b.box(bw * 0.62, 2.5, 0.12, tint(timber, -0.04), { at: [cx, base, fz + 0.1] });
        b.box(0.04, 2.5, 0.14, tint(timber, -0.15), { at: [cx, base, fz + 0.12], jitter: false });
      } else {
        b.box(bw, wallH, 0.16, o.wall ?? P.whitewash, { at: [cx, base, fz] });
        b.lattice(Math.min(2.2, bw * 0.7), 1.2, timber, { at: [cx, base + 1.0, fz + 0.08], facing: '+z', pattern: 'bars', cells: [7, 1], backing: P.paperWindow });
      }
    } else if (o.front === 'gate') {
      if (central) {
        b.box(bw * 0.86, 3.0, 0.12, P.lacquerRed, { at: [cx, base, 0] });
        b.box(0.04, 3.0, 0.14, tint(P.lacquerRed, -0.2), { at: [cx, base, 0.01], jitter: false });
        b.box(bw, wallH - 3.0, 0.14, tint(timber, 0.05), { at: [cx, base + 3.0, 0] });
      } else if (o.wall !== null) {
        b.box(bw, wallH, 0.24, o.wall, { at: [cx, base, 0] });
      }
    } else if (o.front === 'plain') {
      b.box(bw, wallH, 0.2, o.wall ?? P.whitewash, { at: [cx, base, fz] });
      if (central) b.box(Math.min(1.8, bw * 0.6), 2.3, 0.1, tint(timber, -0.05), { at: [cx, base, fz + 0.1] });
      else b.lattice(Math.min(1.4, bw * 0.6), 1.0, timber, { at: [cx, base + 1.1, fz + 0.1], facing: '+z', pattern: 'bars', cells: [5, 1], backing: P.paperWindow });
    }
  }
  if (o.plaque) {
    const pw = Math.min(2.6, o.xw[Math.floor(o.xw.length / 2)] * 0.6);
    b.box(pw, 0.8, 0.08, P.lacquerBlack, { at: [0, beamY - 0.95, front + 0.16] });
    for (const x of [-0.5, 0, 0.5]) b.box(0.12, 0.42, 0.04, P.gold, { at: [x * pw * 0.55, beamY - 0.78, front + 0.22], jitter: false });
  }

  // brackets and roof
  let roofY = base + o.colH;
  const { h, ...roof } = o.roof;
  if (o.bracket) {
    const bo: BracketOpts = { xs, zs: [zs[0], zs[zs.length - 1]], ...o.bracket };
    b.bracketBand(W, D, o.timber, { at: [0, roofY, 0], ...bo });
    roofY += bracketBandHeight(bo);
    // the eave drops below `at` beyond the wall line: lift the roof so the outer beam stays under the tiles
    const proj = bo.projection ?? (bo.size ?? 0.3) * (0.5 + 0.7 * (bo.tiers ?? 2));
    roofY += (h * (1 - (roof.sag ?? 0.3)) * 0.8 * proj) / (Math.min(W, D) / 2) + 0.06;
  }
  b.curvedRoof(W, D, h, P.greyTile, { at: [0, roofY, 0], ridgeColor: P.greyTileLight, wall: o.wall ?? P.whitewash, ...roof });
  return { xs, zs, W, D, roofY, beamY, ridgeY: roofY + h };
}

/** A hall built in its own frame at (x, z), turned to face `rotY` (0 faces +Z). */
export function hallAt(b: Builder, x: number, z: number, rotY: number, o: HallOpts): HallInfo {
  let info: HallInfo | undefined;
  b.group({ at: [x, 0, z], rotY }, () => {
    info = hall(b, o);
  });
  return info!;
}

/**
 * A low range of rooms (students' rooms, the side halls of a court) facing +Z in its own frame:
 * plastered ends and back, a timber front of doors and barred windows under a short eave, a plain
 * gable roof. `n` rooms along X, each `bay` wide.
 */
export function range(
  b: Builder,
  n: number,
  bay: number,
  depth: number,
  eave: number,
  timber: number,
  plaster: number,
  o?: { form?: 'yingshan' | 'xuanshan'; upturn?: number; sag?: number; ridgeEnds?: 'none' | 'curl' | 'owl'; open?: boolean; roofColor?: number },
): void {
  const L = n * bay;
  const base = 0.3;
  b.box(L + 0.8, base, depth + 1.2, P.jinshanGranite, { at: [0, 0, 0.3] });
  b.box(L, eave, 0.28, plaster, { at: [0, base, -depth / 2 + 0.14] });
  b.sym((s) => b.box(0.3, eave, depth, plaster, { at: [s * (L / 2 - 0.15), base, 0] }));
  const fz = depth / 2;
  b.box(L, 0.28, 0.22, timber, { at: [0, base + eave - 0.28, fz] });
  for (const x of spread(n + 1, -L / 2 - bay / 2, L / 2 + bay / 2)) b.box(0.18, eave - 0.28, 0.18, timber, { at: [x, base, fz] });
  if (o?.open) {
    // a covered walk: the front left open, the back wall of the range seen through the posts
  } else {
    b.box(L - 0.3, eave - 0.28, 0.1, mix(plaster, timber, 0.15), { at: [0, base, fz - 0.06] });
    for (let k = 0; k < n; k++) {
      const x = -L / 2 + bay * (k + 0.5);
      b.box(0.9, 2.0, 0.08, tint(timber, -0.06), { at: [x - bay * 0.22, base, fz] });
      b.lattice(Math.min(1.1, bay * 0.36), 0.9, timber, { at: [x + bay * 0.22, base + 1.05, fz], facing: '+z', pattern: 'bars', cells: [5, 1], backing: P.paperWindow });
    }
  }
  b.curvedRoof(L, depth, depth * 0.36, o?.roofColor ?? P.greyTile, {
    at: [0, base + eave, 0],
    form: o?.form ?? 'yingshan',
    overhang: 0.7,
    verge: 0.4,
    sag: o?.sag ?? 0.35,
    upturn: o?.upturn ?? 0,
    ridgeEnds: o?.ridgeEnds ?? 'none',
    ridgeColor: P.greyTileLight,
    wall: plaster,
    segs: 2,
  });
}

/** A range at (x, z) turned to face `rotY`. */
export function rangeAt(b: Builder, x: number, z: number, rotY: number, ...args: Parameters<typeof range> extends [Builder, ...infer R] ? R : never): void {
  b.group({ at: [x, 0, z], rotY }, () => range(b, ...args));
}

// ------------------------------------------------------------------ the furniture of a Confucian temple

/** A ginkgo, the tree of Confucian temples: a tall trunk and a high, narrow crown. `h` its height. */
export function ginkgo(b: Builder, x: number, z: number, h: number): void {
  const leaf = mix(P.leaf, P.glazeYellow, 0.22);
  b.cyl(h * 0.04, h * 0.6, P.bark, { at: [x, 0, z], rTop: h * 0.025, segs: 6 });
  b.blob(h * 0.22, leaf, { at: [x, h * 0.62, z], stretch: [1, 1.5, 1], detail: 1 });
  b.blob(h * 0.15, tint(leaf, 0.03), { at: [x + h * 0.08, h * 0.45, z - h * 0.04], detail: 0 });
}

/**
 * The half-moon pool (panchi) in front of the temple: a semicircle of radius R, its straight edge on
 * the north (towards the hall) at z, sunk into the ground with stone sides and a balustrade, and an
 * arched stone bridge across it on the axis. `stone` and `rail` colour the sides and balustrade.
 */
export function panchi(b: Builder, x: number, z: number, R: number, stone: number, rail: number, o?: { bridgeW?: number }): void {
  const depth = 1.3;
  const water = -0.75;
  const bw = o?.bridgeW ?? 2.2;
  b.group({ at: [x, 0, z], rotY: 0 }, () => {
    // the hollow: carried 2 m behind the stone sides, the strip over it paved
    const out: [number, number][] = [];
    const Ro = R + 2;
    for (let i = 0; i <= 12; i++) {
      const a = -Math.PI / 2 + (i / 12) * Math.PI;
      out.push([Math.sin(a) * Ro, Math.cos(a) * Ro]);
    }
    out.push([Ro, -2], [-Ro, -2]);
    b.dig(out.reverse(), depth, { slope: 1.6, color: tint(P.paddyWater, -0.1) });
    // stone sides: the curve and the straight north wall, from the bottom to just above the ground
    b.lathe([[R, -depth], [R + 0.35, -depth], [R + 0.35, 0.12], [R, 0.12], [R, -depth]], stone, { segs: 12, start: -Math.PI / 2, sweep: Math.PI });
    b.box(2 * R + 0.35, depth + 0.12, 0.35, stone, { at: [0, -depth, -0.175] });
    // the paved strip over the slope behind the sides
    b.lathe([[R + 0.35, 0.1], [Ro + 0.2, 0.1]], tint(stone, 0.06), { segs: 12, start: -Math.PI / 2, sweep: Math.PI, jitter: false });
    b.box(2 * Ro + 0.4, 0.1, 2.0, tint(stone, 0.06), { at: [0, 0, -1.35], jitter: false });
    // water
    b.lathe([[0.01, water], [R, water]], P.water, { segs: 12, start: -Math.PI / 2, sweep: Math.PI, mat: 'glass', jitter: false });
    // balustrade round the curve (posts and a rail), open where the bridge lands
    const rails: number[] = [];
    const n = 12;
    const gap = Math.asin(Math.min(0.95, (bw / 2 + 0.25) / R));
    const post = (a: number) => {
      const px = Math.sin(a) * (R + 0.17);
      const pz = Math.cos(a) * (R + 0.17);
      b.box(0.18, 0.85, 0.18, rail, { at: [px, 0.12, pz], rotY: a, jitter: false });
    };
    for (let i = 0; i <= n; i++) {
      const a = -Math.PI / 2 + (i / n) * Math.PI;
      if (Math.abs(a) < gap) continue;
      post(a);
    }
    post(-gap);
    post(gap);
    for (const [a0, a1] of [[-Math.PI / 2, -gap], [gap, Math.PI / 2]]) {
      b.lathe([[R + 0.12, 0.62], [R + 0.22, 0.62], [R + 0.22, 0.74], [R + 0.12, 0.74], [R + 0.12, 0.62]], rail, { segs: 6, start: a0, sweep: a1 - a0 });
    }
    void rails;
    // the straight side's balustrade, open at the bridge
    b.sym((s) => {
      const l = R - bw / 2 - 0.25;
      const cx = s * (bw / 2 + 0.25 + l / 2);
      b.box(l, 0.12, 0.12, rail, { at: [cx, 0.74, 0.0], jitter: false });
      for (const px of [bw / 2 + 0.25, bw / 2 + 0.25 + l / 2, R]) b.box(0.18, 0.85, 0.18, rail, { at: [s * px, 0.12, 0.0], jitter: false });
    });
    // the bridge: a humped stone arch from the north edge to the curve
    const L = R + 1.2;
    const rise = 0.9;
    const prof: [number, number][] = [];
    const N = 8;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      prof.push([-L / 2 + t * L, Math.sin(t * Math.PI) * rise + 0.12]);
    }
    const under: [number, number][] = [];
    for (let i = N; i >= 0; i--) {
      const t = i / N;
      const span = L - 1.6;
      const u = -span / 2 + t * span;
      const y = water + Math.sqrt(Math.max(0, 1 - (u / (span / 2)) ** 2)) * (rise + 0.6 - water - 0.25);
      under.push([u, Math.max(water, y)]);
    }
    const shape: [number, number][] = [...prof, [L / 2, -depth], ...under.map(([u, y]) => [u, y] as [number, number]), [-L / 2, -depth]];
    b.extrude(shape, bw, stone, { at: [0, 0, L / 2 - 0.6], rotY: -Math.PI / 2 });
    // its parapets
    b.sym((s) => {
      const pts: [number, number][] = [];
      for (let i = 0; i <= N; i++) {
        const t = i / N;
        pts.push([-L / 2 + t * L, Math.sin(t * Math.PI) * rise + 0.12 + 0.55]);
      }
      for (let i = N; i >= 0; i--) {
        const t = i / N;
        pts.push([-L / 2 + t * L, Math.sin(t * Math.PI) * rise + 0.1]);
      }
      b.extrude(pts, 0.16, rail, { at: [s * (bw / 2 - 0.08), 0, L / 2 - 0.6], rotY: -Math.PI / 2 });
    });
    b.deck(bw - 0.3, L, 0.12 + rise, { at: [0, 0, L / 2 - 0.6], yEnds: 0.12 });
  });
}

/**
 * A stone memorial archway (paifang) facing +Z at `at`: `n` openings (1 or 3) between square
 * posts, lintels, a panel for the inscription (abstract strokes), and little tiled roofs over each
 * opening. `w` is its width overall, `h` the height of the middle roof's ridge.
 */
export function paifang(b: Builder, x: number, z: number, w: number, h: number, stone: number, o?: { n?: 1 | 3; roofs?: boolean; cloud?: boolean }): void {
  const n = o?.n ?? 3;
  const posts = n === 3 ? [-w / 2, -w / 6, w / 6, w / 2] : [-w / 2, w / 2];
  const pr = 0.26;
  const midW = n === 3 ? w / 3 : w;
  const sideH = h * 0.62;
  b.group({ at: [x, 0, z] }, () => {
    posts.forEach((px, i) => {
      const inner = i > 0 && i < posts.length - 1;
      const ph = n === 1 || inner ? h * 0.8 : sideH * 0.95;
      b.box(pr * 2, ph, pr * 2, stone, { at: [px, 0, 0] });
      b.box(0.3, 1.5, 1.5, tint(stone, -0.04), { at: [px, 0, 0] }); // clasping stones
      if (o?.cloud) {
        b.box(pr * 2.4, 0.2, pr * 2.4, stone, { at: [px, ph, 0] });
        b.cone(pr * 1.3, 0.8, stone, { at: [px, ph + 0.2, 0], segs: 6 });
      }
    });
    // the middle opening: two lintels and the inscribed panel between
    const y1 = h * 0.52;
    b.box(midW + 0.3, 0.42, 0.42, stone, { at: [0, y1, 0] });
    b.box(midW - 0.4, 0.9, 0.3, tint(stone, 0.05), { at: [0, y1 + 0.42, 0] });
    b.box(midW * 0.5, 0.6, 0.06, tint(stone, -0.12), { at: [0, y1 + 0.57, 0.16], jitter: false });
    for (const sx of [-0.25, 0, 0.25]) b.box(0.1, 0.4, 0.04, P.lacquerBlack, { at: [sx * midW * 0.5, y1 + 0.67, 0.2], jitter: false });
    b.box(midW + 0.4, 0.4, 0.44, stone, { at: [0, y1 + 1.32, 0] });
    if (n === 3) {
      b.sym((s) => {
        const cx = s * (w / 3);
        b.box(w / 3 + 0.2, 0.36, 0.38, stone, { at: [cx, sideH * 0.6, 0] });
        b.box(w / 3 - 0.4, 0.7, 0.26, tint(stone, 0.05), { at: [cx, sideH * 0.6 + 0.36, 0] });
        b.box(w / 3 + 0.3, 0.34, 0.4, stone, { at: [cx, sideH * 0.6 + 1.06, 0] });
        if (o?.roofs !== false) {
          b.curvedRoof(w / 3, 0.5, 0.55, tint(stone, -0.06), { at: [cx, sideH * 0.6 + 1.4, 0], form: 'hip', overhang: 0.45, sag: 0.3, upturn: 0.25, sweep: 0.6, ridgeEnds: 'curl', ridgeH: 0.18, ridgeW: 0.16, segs: 2 });
        }
      });
    }
    if (o?.roofs !== false) {
      b.curvedRoof(midW, 0.6, 0.7, tint(stone, -0.06), { at: [0, y1 + 1.72, 0], form: 'hip', overhang: 0.55, sag: 0.3, upturn: 0.3, sweep: 0.6, ridgeEnds: 'curl', ridgeH: 0.2, ridgeW: 0.18, segs: 2 });
    }
  });
}

/**
 * The lattice-star gate (lingxing men) of a Confucian temple: posts with cloud-shaped caps and
 * lintels, red lattice leaves in the openings. `stone` true for the Ming stone gate (six posts,
 * three openings), false for a timber one with little roofs.
 */
export function lingxingGate(b: Builder, x: number, z: number, w: number, o: { stone: boolean; timber?: number }): void {
  const timber = o.timber ?? P.lacquerRed;
  const col = o.stone ? P.qingLimestone : timber;
  const posts = linsp(o.stone ? 6 : 4, -w / 2, w / 2);
  const ph = o.stone ? 5.6 : 4.8;
  b.group({ at: [x, 0, z] }, () => {
    posts.forEach((px) => {
      b.box(1.2, 0.5, 1.2, P.jinshanGranite, { at: [px, 0, 0] });
      b.box(0.44, ph, 0.44, col, { at: [px, 0.5, 0] });
      // the cloud cap: a flattened knob
      b.box(0.6, 0.3, 0.6, col, { at: [px, 0.5 + ph, 0] });
      b.blob(0.42, col, { at: [px, 0.95 + ph, 0], stretch: [1, 0.8, 0.7], detail: 0 });
    });
    const open = o.stone ? [[posts[0], posts[1]], [posts[2], posts[3]], [posts[4], posts[5]]] : [[posts[0], posts[1]], [posts[1], posts[2]], [posts[2], posts[3]]];
    for (const [p0, p1] of open) {
      const cx = (p0 + p1) / 2;
      const ow = p1 - p0 - 0.44;
      b.box(ow, 0.36, 0.34, col, { at: [cx, 0.5 + ph - 1.2, 0] });
      b.box(ow, 0.3, 0.3, col, { at: [cx, 0.5 + ph - 0.3, 0] });
      // the lattice that gives the gate its name, between the two lintels
      b.lattice(ow - 0.1, 0.5, timber, { at: [cx, 0.5 + ph - 0.84, 0.02], facing: '+z', pattern: 'bars', cells: [Math.round(ow / 0.22), 1], backing: null });
      // low lattice leaves in the opening
      for (const sx of [-1, 1]) b.lattice(ow / 2 - 0.08, 1.5, timber, { at: [cx + (sx * ow) / 4, 0.5, 0.0], facing: '+z', pattern: 'grid', cells: [3, 5], backing: null });
      if (!o.stone) {
        b.curvedRoof(ow + 0.4, 0.5, 0.5, P.greyTile, { at: [cx, 0.5 + ph, 0], form: 'xuanshan', overhang: 0.45, verge: 0.25, sag: 0.3, upturn: 0.25, ridgeEnds: 'none', ridgeColor: P.greyTileLight, wall: timber, segs: 2 });
      }
    }
    if (o.stone) {
      // the stone gate's openings between the middle pairs are walled with red
      for (const [p0, p1] of [[posts[1], posts[2]], [posts[3], posts[4]]]) {
        b.box(p1 - p0 - 0.44, 1.0, 0.3, col, { at: [(p0 + p1) / 2, 0.5 + ph - 0.6, 0] });
      }
    }
  });
}

function linsp(n: number, a: number, b: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < n; i++) out.push(a + ((b - a) * i) / (n - 1));
  return out;
}

/** A stele: a stone slab with a carved head, on a plain base (or a tortoise, `tortoise`). Faces +Z. */
export function stele(b: Builder, x: number, z: number, h: number, o?: { rotY?: number; tortoise?: boolean; stone?: number }): void {
  const stone = o?.stone ?? tint(P.qingLimestone, -0.06);
  b.group({ at: [x, 0, z], rotY: o?.rotY ?? 0 }, () => {
    if (o?.tortoise) {
      b.blob(0.7, stone, { at: [0, 0.35, 0], stretch: [1, 0.55, 1.5], detail: 0 });
      b.box(0.3, 0.25, 0.4, stone, { at: [0, 0.2, 0.95] });
    } else b.box(1.2, 0.35, 0.6, stone, { jitter: false });
    const y0 = o?.tortoise ? 0.6 : 0.35;
    b.box(0.9, h, 0.24, stone, { at: [0, y0, 0] });
    b.box(1.0, 0.45, 0.28, tint(stone, 0.04), { at: [0, y0 + h, 0] });
  });
}

/** A bronze incense burner on a stone base. */
export function burner(b: Builder, x: number, z: number): void {
  b.box(0.9, 0.5, 0.9, P.jinshanGranite, { at: [x, 0, z] });
  b.cyl(0.42, 0.55, P.bronze, { at: [x, 0.5, z], rTop: 0.5, segs: 8 });
  b.cone(0.38, 0.4, P.bronze, { at: [x, 1.05, z], segs: 8 });
}

/** A paper lantern hanging from a beam (dim and warm at night). */
export function lantern(b: Builder, x: number, y: number, z: number): void {
  b.box(0.03, 0.3, 0.03, P.lacquerBlack, { at: [x, y - 0.3, z], jitter: false });
  b.cyl(0.2, 0.5, P.windowLit, { at: [x, y - 0.8, z], rTop: 0.2, segs: 6, jitter: false });
  b.light([x, 0, z], 3.2, 0xffb060);
}

/** Paving: a flat slab laid on the ground. */
export function paving(b: Builder, x: number, z: number, w: number, d: number, color: number): void {
  b.box(w, 0.06, d, color, { at: [x, 0, z], jitter: false });
}

/**
 * The Dacheng hall: seven bays, a double-eaved hip roof (the lower eave a skirt round the inner
 * frame), red columns and walls, small bracket bands under both eaves, on a moulded terrace with a
 * balustrade and a moon terrace in front. Used by the Ming stage and the stages built round it.
 * Returns the height of the top ridge.
 */
export function dachengHall(b: Builder, x: number, z: number): number {
  const red = P.templeRed;
  const timber = P.lacquerRed;
  const stone = P.qingLimestone;
  const rail = tint(P.jinshanGranite, 0.03);
  const xs = bays([1.8, 2.5, 2.7, 3.4, 2.7, 2.5, 1.8]); // 17.4 between corner columns
  const zs = bays([1.8, 2.5, 2.5, 1.8]); // 8.6
  const W = 17.4;
  const D = 8.6;
  const base = 1.35;
  const outerH = 3.6; // the veranda columns, carrying the lower eave
  const innerH = 7.0; // the inner columns, carrying the upper roof
  let ridge = 0;
  b.group({ at: [x, 0, z] }, () => {
    // the terrace on its moulded base, with a balustrade; the moon terrace (yuetai) in front, lower
    b.terrace(W + 3.2, D + 3.2, base, stone, { profile: 'sumeru', top: tint(P.jinshanGranite, 0.02), stairs: [{ side: '+z', w: 3.6 }], balustrade: rail, railH: 0.8 });
    const yd = 4.2;
    b.terrace(12.0, yd, base - 0.15, stone, {
      at: [0, 0, (D + 3.2) / 2 + yd / 2],
      profile: 'sumeru',
      top: tint(P.jinshanGranite, 0.02),
      stairs: [{ side: '+z', w: 3.0 }, { side: '+x', w: 1.8 }, { side: '-x', w: 1.8 }],
      balustrade: rail,
      railH: 0.8,
    });
    // columns: the outer ring short, the inner frame tall
    b.pillars(xs, zs, 0.2, outerH, timber, { at: [0, base, 0], only: 'perimeter' });
    const ix = xs.slice(1, -1);
    const iz = zs.slice(1, -1);
    b.pillars(ix, iz, 0.24, innerH, timber, { at: [0, base, 0], only: 'perimeter' });
    // the lower ring of beams, and the walls of the hall (red plastered brick) at the outer line
    const by = base + outerH - 0.32;
    for (const zz of [zs[0], zs[zs.length - 1]]) b.box(W + 0.3, 0.32, 0.24, timber, { at: [0, by, zz] });
    for (const xx of [xs[0], xs[xs.length - 1]]) b.box(0.24, 0.32, D + 0.3, timber, { at: [xx, by, 0] });
    const wh = by - base;
    b.box(W, wh, 0.3, red, { at: [0, base, zs[0]] });
    b.sym((s) => b.box(0.3, wh, D, red, { at: [s * xs[xs.length - 1], base, 0] }));
    // the front: lattice doors in the middle five bays, red walls with windows in the end bays
    const fz = zs[zs.length - 1];
    for (let i = 0; i < 7; i++) {
      const x0 = xs[i];
      const x1 = xs[i + 1];
      const cx = (x0 + x1) / 2;
      const bw = x1 - x0 - 0.22;
      if (i === 0 || i === 6) {
        b.box(bw, wh, 0.26, red, { at: [cx, base, fz] });
        b.lattice(bw * 0.7, 1.1, timber, { at: [cx, base + 1.0, fz + 0.13], facing: '+z', pattern: 'grid', cells: [4, 4], backing: P.paperWindow });
      } else {
        const n = i === 3 ? 4 : 2;
        for (const lx of spread(n, x0 + 0.11, x1 - 0.11)) {
          b.lattice(bw / n - 0.04, 2.7, timber, { at: [lx, base, fz], facing: '+z', pattern: 'diamond', lower: 0.36, backing: P.paperWindow, cells: [3, 6] });
        }
        b.box(bw, wh - 2.7, 0.14, tint(timber, 0.05), { at: [cx, base + 2.7, fz] });
      }
    }
    // the lower eave: brackets on the outer ring, then the skirt round the inner frame
    const lower: BracketOpts = { size: 0.24, tiers: 2, xs, zs: [zs[0], zs[zs.length - 1]], perBay: 1 };
    b.bracketBand(W, D, timber, { at: [0, base + outerH, 0], ...lower });
    const ly = base + outerH + bracketBandHeight(lower);
    const IW = ix[ix.length - 1] - ix[0];
    const ID = iz[iz.length - 1] - iz[0];
    const skirtDepth = (W - IW) / 2 + 1.25;
    b.eaveSkirt(IW, ID, skirtDepth, 1.5, P.greyTile, { at: [0, ly - 0.15, 0], sag: 0.35, upturn: 0.9, sweep: 0.5, ridgeColor: P.greyTileLight });
    // the clerestory wall of the inner frame between the eaves, red, with a board for the name
    const cy = ly + 1.35 - 0.15;
    const ch = base + innerH - cy;
    b.box(IW, ch, ID, red, { at: [0, cy, 0] });
    b.box(2.6, 1.1, 0.1, P.lacquerBlack, { at: [0, cy + 0.15, ID / 2 + 0.05] });
    for (const sx of [-0.7, 0, 0.7]) b.box(0.16, 0.6, 0.05, P.gold, { at: [sx, cy + 0.4, ID / 2 + 0.12], jitter: false });
    // the upper eave: a band on the inner frame and the hip roof (wudian)
    const upper: BracketOpts = { size: 0.24, tiers: 2, xs: ix, zs: [iz[0], iz[iz.length - 1]], perBay: 1 };
    b.bracketBand(IW, ID, timber, { at: [0, base + innerH, 0], ...upper });
    const ry = base + innerH + bracketBandHeight(upper) + 0.25;
    ridge = ry + 3.3;
    b.curvedRoof(IW, ID, 3.3, P.greyTile, {
      at: [0, ry, 0],
      form: 'hip',
      overhang: 1.5,
      sag: 0.45,
      upturn: 1.2,
      sweep: 0.5,
      ridgeLen: IW * 0.62,
      ridgeH: 0.55,
      ridgeEnds: 'dragon',
      ridgeColor: P.greyTileLight,
    });
  });
  return ridge;
}

// ------------------------------------------------------------------ the compound of stages 2 to 4

/** A round broadleaf tree, placed without randomness so that it stays put from stage to stage. */
export function roundTree(b: Builder, x: number, z: number, h: number, color: number = P.leaf): void {
  b.cyl(h * 0.045, h * 0.45, P.bark, { at: [x, 0, z], rTop: h * 0.03, segs: 5 });
  b.blob(h * 0.3, color, { at: [x, h * 0.66, z], stretch: [1.15, 0.95, 1.15] });
  b.blob(h * 0.2, tint(color, -0.03), { at: [x + h * 0.16, h * 0.56, z + h * 0.06], detail: 0 });
}

/**
 * The enclosure: an outer wall round the plot, a wall between the temple (east) and the school
 * (west), and a cross wall closing both off from the garden behind, with a door on the school's axis.
 * The front wall leaves gaps for the temple's lattice-star gate and the school gate.
 */
export function enclosure(b: Builder, h: number, t: number, color: number, gateHalf: number, schoolGateHalf: number, rear = color): void {
  const E = HALF_W - 0.4;
  wall(b, -E, FRONT_Z, SX - schoolGateHalf, FRONT_Z, h, t, color);
  wall(b, SX + schoolGateHalf, FRONT_Z, T_WEST, FRONT_Z, h, t, color);
  wall(b, T_WEST, FRONT_Z, TX - gateHalf, FRONT_Z, h, t, color);
  wall(b, TX + gateHalf, FRONT_Z, E, FRONT_Z, h, t, color);
  wall(b, -E, FRONT_Z, -E, BACK_Z, h, t, color);
  wall(b, E, FRONT_Z, E, BACK_Z, h, t, color);
  wall(b, T_WEST, FRONT_Z, T_WEST, BACK_Z, h, t, color);
  wall(b, -E, BACK_Z, SX - 1.0, BACK_Z, h, t, color);
  wall(b, SX + 1.0, BACK_Z, E, BACK_Z, h, t, color);
  // the garden behind, walled in plain white
  wall(b, -E, BACK_Z, -E, REAR_Z, 3.0, 0.5, rear);
  wall(b, E, BACK_Z, E, REAR_Z, 3.0, 0.5, rear);
  wall(b, -E, REAR_Z, E, REAR_Z, 3.0, 0.5, rear);
  b.collider(2 * E, 0.8, { at: [0, 0, FRONT_Z] });
  b.collider(0.8, FRONT_Z - REAR_Z, { at: [-E, 0, (FRONT_Z + REAR_Z) / 2] });
  b.collider(0.8, FRONT_Z - REAR_Z, { at: [E, 0, (FRONT_Z + REAR_Z) / 2] });
  b.collider(0.8, FRONT_Z - BACK_Z, { at: [T_WEST, 0, (FRONT_Z + BACK_Z) / 2] });
  b.collider(2 * E, 0.8, { at: [0, 0, BACK_Z] });
  b.collider(2 * E, 0.8, { at: [0, 0, REAR_Z] });
}

/** The covered galleries (wu) down both sides of the temple court, where the followers of Confucius had tablets. */
export function galleries(b: Builder, timber: number, plaster: number): void {
  rangeAt(b, T_WEST + 1.9, 6.6, Math.PI / 2, 3, 2.7, 2.9, 2.9, timber, plaster, { open: true });
  rangeAt(b, T_EAST - 1.9, 6.6, -Math.PI / 2, 3, 2.7, 2.9, 2.9, timber, plaster, { open: true });
  b.collider(3.4, 8.4, { at: [T_WEST + 1.9, 0, 6.6] });
  b.collider(3.4, 8.4, { at: [T_EAST - 1.9, 0, 6.6] });
}

/** The students' rooms down both sides of the school court. */
export function studentRooms(b: Builder, timber: number, plaster: number): void {
  const W0 = -HALF_W + 0.4;
  rangeAt(b, W0 + 2.0, 12.4, Math.PI / 2, 4, 3.0, 3.2, 2.9, timber, plaster);
  rangeAt(b, T_WEST - 2.0, 12.4, -Math.PI / 2, 4, 3.0, 3.2, 2.9, timber, plaster);
  b.collider(3.8, 12.4, { at: [W0 + 2.0, 0, 12.4] });
  b.collider(3.8, 12.4, { at: [T_WEST - 2.0, 0, 12.4] });
}

/** The school garden behind the halls: a walk, old trees, a small square pond. */
export function garden(b: Builder): void {
  paving(b, SX, -16.0, 1.6, 4.6, tint(P.greyBrick, 0.1));
  paving(b, -2.0, -18.6, 24.0, 1.4, tint(P.greyBrick, 0.1));
  roundTree(b, -16.6, -22.5, 7.5);
  roundTree(b, -5.5, -24.6, 8.5, P.leafDark);
  roundTree(b, 8.0, -23.0, 7.0);
  roundTree(b, 15.6, -17.4, 8.0, P.leafDark);
  b.cyl(0.2, 5.2, P.bark, { at: [1.8, 0, -16.2], rTop: 0.14, segs: 5 });
  b.blob(2.2, P.leafDark, { at: [1.8, 6.0, -16.2], stretch: [1.25, 0.42, 1.25] });
  b.box(6.0, 0.3, 4.0, P.jinshanGranite, { at: [-7.0, 0, -22.2], jitter: false });
  b.box(5.4, 0.04, 3.4, P.water, { at: [-7.0, 0.28, -22.2], mat: 'glass', jitter: false });
}
