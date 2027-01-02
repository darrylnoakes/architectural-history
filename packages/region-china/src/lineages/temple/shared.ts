import * as THREE from 'three';
import { P, bracketBandHeight, spread, tint, type BracketOpts, type Builder, type Vec3 } from '@ah/kit';

/*
 * Shared helpers for "Buddhist Temple". Every stage is a different set of buildings on the same axis
 * (front, the entrance, at +Z), so nothing here has to line up between stages: these are drawing
 * helpers. The one building that is altered in place, the Song hall of 1013 (a lower eave added in
 * 1684), and the rebuilt temple of 1880 (closed in 1966, reopened in 1980) use `revisions`.
 */

export type Side = '+z' | '-z' | '+x' | '-x';

/**
 * A straight compound wall from (x0, z0) to (x1, z1), along X or along Z, h high and t thick, with a
 * tiled coping (pass `coping: null` for a bare earth wall with a thatched or plain top).
 */
export function wall(
  b: Builder,
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  h: number,
  color: number,
  o: { t?: number; coping?: number | null; ridge?: number; base?: number } = {},
): void {
  const t = o.t ?? 0.45;
  const alongX = Math.abs(x1 - x0) >= Math.abs(z1 - z0);
  const len = alongX ? Math.abs(x1 - x0) : Math.abs(z1 - z0);
  if (len < 0.05) return;
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  const rotY = alongX ? 0 : Math.PI / 2;
  b.box(len, h, t, color, { at: [cx, 0, cz], rotY });
  b.collider(alongX ? len : t, alongX ? t : len, { at: [cx, 0, cz] });
  if (o.base !== undefined) b.box(len + 0.04, 0.45, t + 0.08, o.base, { at: [cx, 0, cz], rotY });
  if (o.coping !== null) b.coping(len, t, o.coping ?? P.greyTile, { at: [cx, h, cz], rotY, ridge: o.ridge ?? P.greyTileLight });
}

/** Big abstract brush strokes on a wall face: a plaque or the name of the Buddha, never real characters. */
export function strokes(b: Builder, at: Vec3, facing: Side, n: number, size: number, color: number): void {
  const ang = { '+z': 0, '-z': Math.PI, '+x': Math.PI / 2, '-x': -Math.PI / 2 }[facing];
  // brush dabs in a unit square: centre x, centre y, length, angle from upright (degrees), width.
  // Slanting, tapering and never crossing at right angles, so they read as running brushwork, not as a character.
  const DABS: [number, number, number, number, number][][] = [
    [[-0.18, 0.74, 0.5, -62, 0.15], [0.14, 0.5, 0.62, 18, 0.17], [-0.26, 0.26, 0.36, 38, 0.13], [0.3, 0.16, 0.3, -55, 0.12]],
    [[0.0, 0.8, 0.34, 70, 0.13], [-0.2, 0.46, 0.58, -22, 0.17], [0.22, 0.42, 0.44, 30, 0.15], [0.02, 0.1, 0.4, -68, 0.12]],
    [[-0.24, 0.62, 0.62, 12, 0.16], [0.2, 0.72, 0.38, -48, 0.13], [0.18, 0.3, 0.5, 52, 0.15], [-0.12, 0.12, 0.26, -30, 0.11]],
  ];
  const pos: number[] = [];
  for (let i = 0; i < n; i++) {
    const x0 = (i - (n - 1) / 2) * size * 1.3;
    for (const [cx, cy, len, deg, w] of DABS[(i * 2 + n) % DABS.length]) {
      const a = (deg * Math.PI) / 180;
      const dx = Math.sin(a) * len * size * 0.5;
      const dy = Math.cos(a) * len * size * 0.5;
      const nx = Math.cos(a) * w * size * 0.5;
      const ny = -Math.sin(a) * w * size * 0.5;
      const X = x0 + cx * size;
      const Y = cy * size;
      // thick at the top of the stroke, thinning to its tail
      const p1 = [X - dx + nx, Y + dy + ny], p2 = [X - dx - nx, Y + dy - ny];
      const p3 = [X + dx - nx * 0.35, Y - dy - ny * 0.35], p4 = [X + dx + nx * 0.35, Y - dy + ny * 0.35];
      for (const [p, q, r] of [[p1, p2, p3], [p1, p3, p4]]) pos.push(p[0], p[1], 0.05, q[0], q[1], 0.05, r[0], r[1], 0.05);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  b.add(g, color, { at, rotY: ang, jitter: false });
}

/** A ginkgo, the temple tree: a tall straight trunk and a narrow crown. */
export function ginkgo(b: Builder, at: Vec3, h: number, color: number = P.leaf): void {
  return b.lasting(() => {
    b.group({ at }, () => {
      b.cyl(h * 0.045, h * 0.62, P.bark, { segs: 6, rTop: h * 0.025 });
      b.blob(h * 0.2, color, { at: [0, h * 0.62, 0], stretch: [1, 1.7, 1] });
      b.blob(h * 0.14, tint(color, 0.04), { at: [h * 0.1, h * 0.42, h * 0.04], stretch: [1.1, 1.1, 1.1] });
    });
  });
}

/** A camphor or old elm: a thick short trunk and a broad, low crown. */
export function camphor(b: Builder, at: Vec3, h: number, color: number = P.leafDark): void {
  return b.lasting(() => {
    b.group({ at }, () => {
      b.cyl(h * 0.08, h * 0.42, P.bark, { segs: 7, rTop: h * 0.055 });
      b.beam([0, h * 0.3, 0], [h * 0.22, h * 0.55, h * 0.06], h * 0.07, h * 0.07, P.bark);
      b.beam([0, h * 0.3, 0], [-h * 0.2, h * 0.52, -h * 0.08], h * 0.07, h * 0.07, P.bark);
      b.blob(h * 0.36, color, { at: [0, h * 0.68, 0], stretch: [1.35, 0.72, 1.25] });
      b.blob(h * 0.24, tint(color, 0.05), { at: [h * 0.28, h * 0.6, h * 0.1], stretch: [1.1, 0.8, 1.1] });
      b.blob(h * 0.22, tint(color, -0.03), { at: [-h * 0.28, h * 0.62, -h * 0.08], stretch: [1.1, 0.8, 1.1] });
    });
  });
}

/** A bronze incense burner (ding) on a stone base: a bowl on three legs with two handles and a lid. */
export function censer(b: Builder, at: Vec3, s = 1, metal: number = P.bronze): void {
  b.group({ at, scale: s }, () => {
    b.box(1.1, 0.35, 1.1, P.jinshanGranite);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      b.cyl(0.07, 0.4, metal, { at: [Math.sin(a) * 0.32, 0.35, Math.cos(a) * 0.32], segs: 5 });
    }
    b.cyl(0.46, 0.5, metal, { at: [0, 0.7, 0], rTop: 0.52, segs: 8 });
    b.sym((sd) => b.box(0.1, 0.36, 0.16, metal, { at: [sd * 0.5, 1.15, 0] }));
    b.cone(0.5, 0.42, metal, { at: [0, 1.2, 0], segs: 8 });
    b.sphere(0.08, metal, { at: [0, 1.66, 0], segs: 5 });
  });
}

/** A Chinese bronze bell (straight-sided, flat-mouthed), hung so that its mouth is at `at`; h tall. */
export function bell(b: Builder, at: Vec3, h: number, metal: number = P.bronze): void {
  return b.loose(() => {
    const r = h * 0.36;
    b.lathe([[r * 1.05, 0], [r, h * 0.12], [r * 0.86, h * 0.75], [r * 0.6, h * 0.9], [0.01, h * 0.92]], metal, { at, segs: 10 });
    b.box(h * 0.18, h * 0.16, h * 0.08, metal, { at: [at[0], at[1] + h * 0.9, at[2]] });
  });
}

/** A seated Buddha on a lotus throne on an altar platform: `s` is the scale (1 is about 3.5 m high). */
export function buddha(b: Builder, at: Vec3, s = 1, body: number = P.gold): void {
  return b.loose(() => {
    b.group({ at, scale: s }, () => {
      b.box(3.0, 0.9, 2.2, P.lacquerRed);
      b.cyl(0.95, 0.5, body, { at: [0, 0.9, 0], rTop: 1.15, segs: 10 });
      b.blob(0.95, body, { at: [0, 1.75, 0], stretch: [1.05, 0.55, 0.8] });
      b.cyl(0.52, 1.1, body, { at: [0, 1.85, 0], rTop: 0.38, segs: 8 });
      b.sphere(0.32, body, { at: [0, 3.2, 0.02], segs: 8 });
      b.sphere(0.13, body, { at: [0, 3.5, 0], segs: 5 });
      // halo
      b.panel(1.7, 1.7, tint(body, -0.1), { at: [0, 2.1, -0.5], shape: 'circle', depth: 0.06 });
    });
  });
}

/** A standing guardian figure (a vajra guardian or a heavenly king), about 3 m high, on a plinth. */
export function guardian(b: Builder, at: Vec3, face: number, robe: number): void {
  return b.loose(() => {
    b.group({ at, rotY: face }, () => {
      b.box(1.2, 0.5, 1.0, P.lacquerRed);
      b.cyl(0.42, 1.4, robe, { at: [0, 0.5, 0], rTop: 0.36, segs: 7 });
      b.cyl(0.4, 0.95, tint(robe, 0.08), { at: [0, 1.9, 0], rTop: 0.5, segs: 7 });
      b.sphere(0.26, 0xd9a27a, { at: [0, 3.05, 0], segs: 6 });
      b.beam([0.42, 2.7, 0], [0.7, 2.2, 0.35], 0.18, 0.18, robe);
      b.beam([-0.42, 2.7, 0], [-0.6, 3.2, 0.25], 0.18, 0.18, robe);
    });
  });
}

/**
 * A plain range of rooms: earth or plastered walls, a door and windows on the front (+Z of the
 * range, turned with `rotY`), a tiled roof. Monks' rooms, side ranges, kitchens.
 */
export function range(
  b: Builder,
  at: Vec3,
  rotY: number,
  w: number,
  d: number,
  eave: number,
  rise: number,
  o: {
    wall: number;
    roof?: number;
    ridge?: number;
    timber: number;
    form?: 'yingshan' | 'xuanshan' | 'xieshan';
    sag?: number;
    upturn?: number;
    sweep?: number;
    overhang?: number;
    ridgeEnds?: 'none' | 'curl' | 'owl' | 'dragon';
    segs?: number;
    rooms?: number;
    window?: 'bars' | 'grid' | 'ice';
    base?: number;
  },
): void {
  b.collider(w, d, { at, rotY });
  b.group({ at, rotY }, () => {
    const base = o.base ?? 0;
    if (base > 0) b.box(w + 0.8, base, d + 0.8, P.jinshanGranite, { at: [0, 0, 0] });
    b.box(w, eave, d, o.wall, { at: [0, base, 0] });
    const form = o.form ?? 'xuanshan';
    b.curvedRoof(w, d, rise, o.roof ?? P.greyTile, {
      at: [0, base + eave, 0],
      ridge: 'x',
      form,
      overhang: o.overhang ?? 0.7,
      verge: 0.4,
      sag: o.sag ?? 0.3,
      upturn: o.upturn ?? 0,
      sweep: o.sweep,
      segs: o.segs ?? 3,
      ridgeColor: o.ridge ?? P.greyTileLight,
      ridgeEnds: o.ridgeEnds ?? 'none',
      wall: o.wall,
    });
    // a timber beam along the eave line of the front
    b.box(w + 0.1, 0.22, 0.12, o.timber, { at: [0, base + eave - 0.25, d / 2 + 0.04] });
    const rooms = o.rooms ?? Math.max(1, Math.round(w / 3.6));
    const xs = spread(rooms, -w / 2, w / 2);
    xs.forEach((x, i) => {
      const door = i % 2 === 0 || rooms < 3;
      if (door) b.panel(1.0, Math.min(2.0, eave - 0.4), o.timber, { at: [x - 0.55, base, d / 2], facing: '+z' });
      const wx = door ? x + 0.75 : x;
      if (o.window) {
        b.lattice(0.9, 0.85, o.timber, { at: [wx, base + 1.05, d / 2], facing: '+z', pattern: o.window, cells: o.window === 'bars' ? [5, 1] : [4, 4] });
      } else {
        // a plain paper window in a timber frame (cheap, for ranges seen from afar)
        b.panel(0.95, 0.9, o.timber, { at: [wx, base + 1.02, d / 2], facing: '+z', depth: 0.04 });
        b.panel(0.8, 0.75, P.paperWindow, { at: [wx, base + 1.1, d / 2], facing: '+z', depth: 0.06 });
      }
    });
  });
}

/** The column lines, beams and screen walls of a timber hall, and its bracket band; returns the roof seat. */
export interface HallFrame {
  xs: number[];
  zs: number[];
  /** Floor level (the top of the platform). */
  base: number;
  colH: number;
  r: number;
  timber: number;
  plaster: number;
  /** Line of the front doors (default the front column line). */
  doorZ?: number;
  /** What fills the bays of the front: the middle bays get doors, the end bays windows over a sill. */
  doors: 'boards' | 'lattice';
  windows: 'bars' | 'grid' | 'diamond' | 'ice' | 'lattice-doors';
  /** How many of the middle bays are doors (default all but the two ends). */
  doorBays?: number;
  /** Windows on the back wall in the middle bay, and on the sides. */
  backWindow?: boolean;
  bracket?: BracketOpts | null;
  /** Columns inside the hall too (shown in the cut-away). */
  inner?: boolean;
  /** Paint the beam ends and the band on top of the columns this colour (default the timber). */
  beamColor?: number;
  /** Board doors: leave the middle bay's leaves open. */
  openMiddle?: boolean;
  /** Facets of each column (default 8). */
  segs?: number;
  /** Leave the perimeter columns to the caller (to draw them some other way). */
  noPillars?: boolean;
  /** Leaves of lattice doors in each door bay (default 6 in a wide bay, else 4). */
  leaves?: number;
  /** Cells of the window lattice (default by the width of the bay). */
  windowCells?: [number, number];
  /** Leave the middle bay of the back wall open (a gate hall or a hall that is walked through). */
  openBack?: boolean;
}

export function hallFrame(b: Builder, f: HallFrame): number {
  const { xs, zs, base, colH, r, timber, plaster } = f;
  const W = xs[xs.length - 1] - xs[0];
  const D = zs[zs.length - 1] - zs[0];
  const zf = zs[zs.length - 1];
  const zb = zs[0];
  const doorZ = f.doorZ ?? zf;
  const beam = f.beamColor ?? timber;
  if (!f.noPillars) b.pillars(xs, zs, r, colH, timber, { at: [0, base, 0], only: 'perimeter', segs: f.segs });
  if (f.inner) b.pillars(xs.slice(1, -1), zs.slice(1, -1), r * 1.05, colH, timber, { at: [0, base, 0] });
  if (doorZ !== zf) b.pillars(xs.slice(1, -1), [doorZ], r, colH, timber, { at: [0, base, 0] });
  // the beams tying the column tops (an architrave, with a flat plate on it)
  const bh = 0.42;
  const beamY = base + colH - bh;
  for (const z of [zf, zb]) b.box(W + 0.4, bh, 0.3, beam, { at: [0, beamY, z] });
  for (const x of [xs[0], xs[xs.length - 1]]) b.box(0.3, bh, D + 0.4, beam, { at: [x, beamY, 0] });
  // screen walls between the columns: back and sides (they carry nothing)
  const wallH = beamY - base;
  const t = r * 1.3;
  if (f.openBack) {
    const m = Math.floor((xs.length - 1) / 2);
    const xl = xs[m] - r;
    const xr = xs[m + 1] + r;
    b.box(xl - xs[0], wallH, t, plaster, { at: [(xs[0] + xl) / 2, base, zb] });
    b.box(xs[xs.length - 1] - xr, wallH, t, plaster, { at: [(xr + xs[xs.length - 1]) / 2, base, zb] });
    b.box(xr - xl, wallH * 0.28, t, plaster, { at: [(xl + xr) / 2, base + wallH * 0.72, zb] });
  } else b.box(W, wallH, t, plaster, { at: [0, base, zb] });
  const sideLen = doorZ - zb;
  b.sym((s) => b.box(t, wallH, sideLen, plaster, { at: [s * xs[xs.length - 1], base, zb + sideLen / 2] }));
  if (f.backWindow) {
    const xm = (xs[Math.floor(xs.length / 2) - 1] + xs[Math.floor(xs.length / 2)]) / 2;
    b.lattice(1.6, 1.2, timber, { at: [xm, base + 1.4, zb - t / 2], facing: '-z', pattern: 'bars', cells: [7, 1] });
  }
  // the front: doors in the middle bays, windows over a sill wall in the end bays
  const nb = xs.length - 1;
  const doorBays = f.doorBays ?? Math.max(1, nb - 2);
  const first = Math.floor((nb - doorBays) / 2);
  for (let i = 0; i < nb; i++) {
    const x0 = xs[i] + r;
    const x1 = xs[i + 1] - r;
    const bw = x1 - x0;
    const xm = (x0 + x1) / 2;
    const isDoor = i >= first && i < first + doorBays;
    if (f.doors === 'boards' && isDoor) {
      // two leaves of studded boards under a band of upright-barred transom
      const dh = Math.min(3.4, wallH * 0.72);
      const open = f.openMiddle && i === Math.floor(nb / 2);
      if (open) {
        // the leaves swung back inside against the jambs, so the image can be seen
        b.sym((s) => b.box(0.08, dh, bw / 2 - 0.08, timber, { at: [xm + s * (bw / 2 - 0.1), base, doorZ - bw / 4 - 0.1] }));
        b.box(bw, 0.12, t, tint(timber, -0.1), { at: [xm, base, doorZ] });
      } else {
        b.sym((s) => b.panel(bw / 2 - 0.08, dh, timber, { at: [xm + (s * bw) / 4, base, doorZ], facing: '+z', depth: 0.08 }));
        b.panel(0.06, dh, tint(timber, -0.15), { at: [xm, base, doorZ], facing: '+z', depth: 0.1 });
        for (const y of spread(4, base + 0.4, base + dh - 0.4)) {
          b.panel(bw - 0.3, 0.06, P.bronze, { at: [xm, y, doorZ], facing: '+z', depth: 0.11 });
        }
      }
      b.box(bw, wallH - dh, t * 0.8, plaster, { at: [xm, base + dh, doorZ] });
      b.lattice(bw * 0.7, (wallH - dh) * 0.6, timber, { at: [xm, base + dh + (wallH - dh) * 0.2, doorZ + t * 0.4], facing: '+z', pattern: 'bars', cells: [Math.round(bw * 3), 1] });
    } else if (isDoor) {
      const leaves = f.leaves ?? (bw > 3.6 ? 6 : 4);
      const lh = Math.min(3.3, wallH * 0.78);
      for (const x of spread(leaves, x0, x1)) {
        b.lattice(bw / leaves - 0.02, lh, timber, { at: [x, base, doorZ], facing: '+z', pattern: 'grid', lower: 0.36, cells: [2, 5] });
      }
      b.box(bw, wallH - lh, t * 0.8, plaster, { at: [xm, base + lh, doorZ] });
    } else if (f.windows === 'lattice-doors') {
      const lh = Math.min(3.3, wallH * 0.78);
      for (const x of spread(4, x0, x1)) {
        b.lattice(bw / 4 - 0.02, lh, timber, { at: [x, base, doorZ], facing: '+z', pattern: 'grid', lower: 0.36, cells: [2, 5] });
      }
      b.box(bw, wallH - lh, t * 0.8, plaster, { at: [xm, base + lh, doorZ] });
    } else {
      const sill = 1.0;
      const wh = Math.min(2.0, wallH - sill - 0.6);
      b.box(bw, wallH, t * 0.8, plaster, { at: [xm, base, doorZ] });
      b.lattice(bw * 0.78, wh, timber, {
        at: [xm, base + sill, doorZ + t * 0.4],
        facing: '+z',
        pattern: f.windows,
        cells: f.windowCells ?? (f.windows === 'bars' ? [Math.round(bw * 3.2), 1] : [Math.max(3, Math.round(bw * 1.6)), 4]),
      });
    }
  }
  if (f.bracket === null) return base + colH;
  const bracket: BracketOpts = { xs, zs, ...(f.bracket ?? {}) };
  b.bracketBand(W, D, timber, { at: [0, base + colH, 0], ...bracket });
  return base + colH + bracketBandHeight(bracket);
}

/**
 * Where to seat a curved roof on a bracket band so that the band's outer beam stays under the tiles:
 * the eave falls below the seat outside the column line, so lift the roof by that fall at the beam.
 */
export function roofSeat(bandTop: number, rise: number, sag: number, halfSpan: number, br: BracketOpts): number {
  const s = br.size ?? 0.3;
  const k = Math.min(3, Math.max(1, Math.round(br.tiers ?? 2)));
  const proj = br.projection ?? s * (0.5 + 0.7 * k);
  const fall = rise * (1 - sag) * 0.8 * (proj / halfSpan);
  return bandTop + Math.max(0, fall - 0.12);
}

/**
 * The bare roof frame of a hall for the cut-away: on each cross-frame a stack of beams, each shorter
 * than the one below (tailiang), carrying the purlins, with rafters down one slope.
 */
export function roofFrame(
  b: Builder,
  xs: number[],
  D: number,
  y0: number,
  rise: number,
  timber: number,
  o: { tiers?: number; rafters?: boolean; overhang?: number } = {},
): void {
  const tiers = o.tiers ?? 3;
  const W = xs[xs.length - 1] - xs[0];
  const half = D / 2;
  const purlins: [number, number][] = [];
  for (const x of xs) {
    for (let i = 0; i < tiers; i++) {
      const k = i / tiers;
      const hw = half * (1 - k);
      const y = y0 + rise * k * 0.92;
      b.box(0.34, 0.42, hw * 2, timber, { at: [x, y, 0] });
      // short posts (tuo dun) carrying the next beam up
      if (i + 1 < tiers) b.sym((s) => b.box(0.26, rise / tiers - 0.42 + 0.05, 0.26, timber, { at: [x, y + 0.42, s * half * (1 - (i + 1) / tiers) * 0.98] }));
    }
    b.box(0.22, rise * 0.1 + 0.2, 0.22, timber, { at: [x, y0 + rise * (tiers - 1) / tiers * 0.92 + 0.42, 0] });
  }
  for (let i = 0; i <= tiers; i++) {
    const k = i / tiers;
    const z = half * (1 - k);
    const y = y0 + rise * Math.min(1, k * 0.92) + 0.42;
    purlins.push([z, y]);
    for (const s of k < 1 ? [1, -1] : [1]) b.log(0.13, W + 1.2, timber, { at: [0, y, s * z], segs: 6 });
  }
  if (o.rafters ?? true) {
    const ov = o.overhang ?? 1.5;
    const top = purlins[purlins.length - 1];
    const eave = purlins[0];
    for (const x of spread(Math.round(W / 0.9), xs[0] + 0.3, xs[xs.length - 1] - 0.3)) {
      const dz = eave[0] - top[0];
      const dy = eave[1] - top[1];
      const l = Math.hypot(dz, dy);
      b.beam([x, top[1] + 0.2, top[0]], [x, eave[1] + 0.2 + (dy / l) * ov, eave[0] + (dz / l) * ov], 0.11, 0.09, tint(timber, 0.05));
    }
  }
}
