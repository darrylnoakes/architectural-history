import { P, mix, tint, type Builder, type SiteProp } from '@ah/kit';
import { soup } from '../lineages/farm/shared';
import { relief } from './highway';
import { MAIN_LINE, RAIL, Z } from './plan';

/*
 * The old railways. The first (1882 to 1903) runs north along the shore from the lake station, where the trains met the
 * steamers. The main line of 1889 passes east of the town at x 293.5 and 297.3 on the ground, with a girder bridge over
 * the river and level crossings; the station plot draws its own 44 m of it. To the north it goes into a tunnel under the
 * hills, to the south round the lone hill. It is electrified in 1956. The Shinkansen is in highway.ts.
 */

type P2 = [number, number];
/** Where it goes into the hill: the first place up the line at which the ground is 6 m high. */
const PORTAL = (() => {
  const [[bx, bz], [ax, az]] = MAIN_LINE;
  for (let t = 0; t < 1; t += 0.005) {
    const [x, z] = [ax + (bx - ax) * t, az + (bz - az) * t];
    if (relief(x, z) > 6) return { x, z };
  }
  return { x: bx, z: bz };
})();
const RAIL_TOP = 0.43;
const MID = (RAIL[0] + RAIL[1]) / 2;
const BALLAST = mix(mix(P.gravel, P.concreteDark, 0.3), P.oakDark, 0.25);

/** Roads that cross the main line on the level: z, half the width of the deck, since. */
const CROSSINGS: [number, number, number][] = [
  [Z.shrine, 3.2, 1889],
  [166, 3.2, 1889],
  [Z.east, 5.6, 1895],
];

/** A plain stretch of track along z, without sleepers: from any distance the eye supplies them. */
function track(b: Builder, x: number, z0: number, z1: number): void {
  b.box(2.3, 0.24, z1 - z0, BALLAST, { at: [x, 0, (z0 + z1) / 2], jitter: false });
  for (const s of [-1, 1]) b.box(0.08, 0.17, z1 - z0, P.steel, { at: [x + (s * 1.067) / 2, 0.24, (z0 + z1) / 2], jitter: false });
}

/** The line as it bends: points about 12 m apart along it, with the way to its right. */
function curve(pts: P2[], round: number): { x: number; z: number; nx: number; nz: number }[] {
  const out: P2[] = [pts[0]];
  for (let i = 1; i + 1 < pts.length; i++) {
    const [a, c, d] = [pts[i - 1], pts[i], pts[i + 1]];
    const [la, ld] = [Math.hypot(a[0] - c[0], a[1] - c[1]), Math.hypot(d[0] - c[0], d[1] - c[1])];
    const r = Math.min(round, la * 0.49, ld * 0.49);
    const p: P2 = [c[0] + ((a[0] - c[0]) * r) / la, c[1] + ((a[1] - c[1]) * r) / la];
    const q: P2 = [c[0] + ((d[0] - c[0]) * r) / ld, c[1] + ((d[1] - c[1]) * r) / ld];
    for (let k = 0; k <= 8; k++) {
      const t = k / 8;
      out.push([p[0] * (1 - t) ** 2 + 2 * c[0] * t * (1 - t) + q[0] * t * t, p[1] * (1 - t) ** 2 + 2 * c[1] * t * (1 - t) + q[1] * t * t]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out.map(([x, z], i) => {
    const [p, q] = [out[Math.max(0, i - 1)], out[Math.min(out.length - 1, i + 1)]];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return { x, z, nx: -(q[1] - p[1]) / l, nz: (q[0] - p[0]) / l };
  });
}
/** North of the station, and south of the river. */
const NORTH = curve([[PORTAL.x, PORTAL.z], MAIN_LINE[1], [MID, -206]], 90);
const SOUTH = curve([[MID, 11], ...MAIN_LINE.slice(2)], 130);

/** A band along a line, given as [offset, height] points from left to right. */
function bands(b: Builder, line: ReturnType<typeof curve>, prof: P2[], color: number): void {
  const pos: number[] = [];
  for (let i = 0; i + 1 < line.length; i++) for (let k = 0; k + 1 < prof.length; k++) {
    const at = (q: (typeof line)[number], [o, y]: P2) => [q.x + q.nx * o, y, q.z + q.nz * o];
    const [a, c, d, e] = [at(line[i], prof[k]), at(line[i], prof[k + 1]), at(line[i + 1], prof[k + 1]), at(line[i + 1], prof[k])];
    pos.push(...a, ...c, ...d, ...a, ...d, ...e);
  }
  soup(b, pos, color);
}
const OFF = (RAIL[1] - RAIL[0]) / 2;
function bentTracks(b: Builder, line: ReturnType<typeof curve>): void {
  for (const o of [-OFF, OFF]) {
    bands(b, line, [[o - 1.7, 0], [o - 1.15, 0.24], [o + 1.15, 0.24], [o + 1.7, 0]], BALLAST);
    for (const s of [-1, 1]) bands(b, line, [[o + s * 0.5335 - 0.05, 0.24], [o + s * 0.5335 - 0.04, 0.41], [o + s * 0.5335 + 0.04, 0.41], [o + s * 0.5335 + 0.05, 0.24]], P.steel);
  }
}

const main: SiteProp = {
  id: 'railway-main-line',
  since: 1889,
  build(b) {
    // broken at the station plot and at the river bridge
    bentTracks(b, NORTH);
    bentTracks(b, SOUTH);
    for (const x of RAIL) track(b, x, -162, -11);
    // sleepers near the town
    const ties: number[] = [];
    for (const x of RAIL) for (let z = -330; z < 60; z += 1.4) if ((z < -207 || z > -161) && Math.abs(z) > 12) ties.push(x - 1, 0.26, z + 0.12, x + 1, 0.26, z + 0.12, x + 1, 0.26, z - 0.12, x - 1, 0.26, z + 0.12, x + 1, 0.26, z - 0.12, x - 1, 0.26, z - 0.12);
    soup(b, ties, P.oakDark);
    portal(b, PORTAL.x, PORTAL.z, 8.6, 0.2);
  },
};

const railBridge: SiteProp = {
  id: 'railway-bridge',
  since: 1889,
  build(b) {
    const iron = mix(P.castIron, P.brickDark, 0.35);
    const brick = P.brickRed;
    for (const z of [-11.4, 11.4]) b.box(9.5, 2.75, 1.8, brick, { at: [MID, -2.35, z], jitter: false });
    b.box(8.5, 2.3, 1.5, tint(brick, -0.03), { at: [MID, -2.4, 0], jitter: false });
    for (const x of RAIL) {
      for (const s of [-1, 1]) b.box(0.24, 1.15, 23, iron, { at: [x + s * 1.15, -0.45, 0], jitter: false });
      b.box(2.2, 0.1, 23, P.oakDark, { at: [x, 0.16, 0], jitter: false });
      for (const s of [-1, 1]) b.box(0.08, 0.17, 23, P.steel, { at: [x + (s * 1.067) / 2, 0.26, 0], jitter: false });
    }
  },
};

function crossing([z, half, since]: [number, number, number]): SiteProp {
  return {
    id: `railway-crossing-${Math.abs(z)}`,
    since,
    build(b) {
      const deck = since < 1900 ? mix(P.oakDark, P.earth, 0.3) : P.concreteDark;
      b.box(8.4, RAIL_TOP - 0.03, half * 2, deck, { at: [MID, 0, z], jitter: false });
      for (const s of [-1, 1]) for (const [d, h] of [[4.6, 0.28], [5.3, 0.14]]) b.box(0.8, h, half * 2, deck, { at: [MID + s * d, 0, z], jitter: false });
      for (const x of RAIL) for (const s of [-1, 1]) b.box(0.08, 0.03, half * 2, P.steel, { at: [x + (s * 1.067) / 2, RAIL_TOP - 0.03, z], jitter: false });
    },
  };
}

function signals([z, half, since]: [number, number, number]): SiteProp {
  return {
    id: `railway-signals-${Math.abs(z)}`,
    since: Math.max(1955, since),
    build(b) {
      // the crossing signal and its barrier, striped yellow and black, raised
      for (const s of [-1, 1]) {
        const x = MID + s * 6.4;
        const pz = z + s * (half + 0.5);
        b.cyl(0.09, 3.2, P.doorYellow, { at: [x, 0, pz], segs: 6, jitter: false });
        for (const t of [-1, 1]) b.beam([x, 2.75 - t * 0.35, pz - 0.5], [x, 2.75 + t * 0.35, pz + 0.5], 0.05, 0.16, P.doorYellow, { jitter: false });
        for (const t of [-1, 1]) b.box(0.12, 0.28, 0.28, P.sloganRed, { at: [x + s * 0.08, 1.9, pz + t * 0.3], jitter: false });
        for (let i = 0; i < 5; i++) b.beam([x, 0.9 + i * 0.85, pz - s * (0.2 + i * 0.12)], [x, 0.9 + (i + 1) * 0.85, pz - s * (0.2 + (i + 1) * 0.12)], 0.08, 0.08, i % 2 ? P.black : P.doorYellow, { jitter: false });
      }
    },
  };
}

const catenary: SiteProp = {
  id: 'catenary',
  since: 1956,
  build(b) {
    const post = P.concrete;
    for (const line of [NORTH, SOUTH]) {
      let left = 20;
      for (let i = 0; i + 1 < line.length; i++) {
        const [p, q] = [line[i], line[i + 1]];
        const L = Math.hypot(q.x - p.x, q.z - p.z);
        for (; left < L; left += 42) {
          const t = left / L;
          const [x, z] = [p.x + (q.x - p.x) * t, p.z + (q.z - p.z) * t];
          if (CROSSINGS.some(([c, h]) => Math.abs(z - c) < h + 2) || Math.abs(z - 336) < 9) continue;
          for (const s of [-1, 1]) b.cyl(0.16, 7.2, post, { at: [x + p.nx * s * 4.6, 0, z + p.nz * s * 4.6], segs: 4, rTop: 0.11, jitter: false });
          b.beam([x + p.nx * 4.6, 6.67, z + p.nz * 4.6], [x - p.nx * 4.6, 6.67, z - p.nz * 4.6], 0.14, 0.14, P.steel, { jitter: false });
        }
        left -= L;
      }
    }
    for (const z of [-150, -120, -70, -30]) {
      for (const s of [-1, 1]) b.cyl(0.16, 7.2, post, { at: [MID + s * 4.6, 0, z], segs: 4, rTop: 0.11, jitter: false });
      b.box(9.2, 0.14, 0.14, P.steel, { at: [MID, 6.6, z], jitter: false });
    }
    // (under the ring road's bridge the wires hang lower, as they do under any bridge)
    for (const o of [-OFF, OFF]) for (const y of [5.5, 6.3]) {
      for (const line of [NORTH, SOUTH]) bands(b, line, [[o, y - 0.02], [o, y + 0.02]], P.black);
      b.box(0.035, 0.035, 173, P.black, { at: [MID + o, y - 0.02, -75.5], jitter: false });
    }
  },
};

const lakeLine: SiteProp = {
  id: 'railroad-lake-line',
  since: 1882,
  until: 1903,
  build(b) {
    const pts: [number, number][] = [[-224.7, -375], [-224.7, -420], [-222, -470], [-214, -540], [-212, -760], [-240, -1100]];
    for (let i = 0; i + 1 < pts.length; i++) {
      const [ax, az] = pts[i];
      const [bx, bz] = pts[i + 1];
      const L = Math.hypot(bx - ax, bz - az);
      b.group({ at: [(ax + bx) / 2, 0, (az + bz) / 2], rotY: Math.atan2(bx - ax, bz - az) }, () => track(b, 0, -L / 2 - 0.2, L / 2 + 0.2));
    }
  },
};

function portal(b: Builder, x: number, z: number, w: number, y: number): void {
  const wall = mix(P.concrete, P.concreteDark, 0.25);
  b.box(w + 7, y + 9.5, 2.4, wall, { at: [x, -1, z], jitter: false });
  b.box(w + 8, 0.9, 3.0, tint(wall, 0.06), { at: [x, y + 8.5, z], jitter: false });
  b.box(w - 1.4, 5.0, 0.3, P.black, { at: [x, y, z + 1.25], jitter: false });
  b.vault(w - 1.4, 0.3, P.black, { at: [x, y + 5.0, z + 1.25], axis: 'z', squash: 0.45, segs: 10, jitter: false });
}

/** Before 1955 a keeper winds the barriers down by hand: a hut and two poles with a lattice under them. */
const handGates: SiteProp = {
  id: 'railway-gates',
  since: 1900,
  until: 1955,
  build(b) {
    for (const [z, half] of CROSSINGS) {
      b.box(2, 2.2, 1.8, P.oakDark, { at: [MID - 7.4, 0, z + half + 2.4], jitter: false });
      b.gable(2, 1.8, 0.7, P.ibushiTile, { at: [MID - 7.4, 2.2, z + half + 2.4], ridge: 'x', overhang: 0.3, thick: 0.08, wall: P.oakDark });
      for (const s of [-1, 1]) {
        const x = MID + s * 6.2;
        for (const k of [-1, 1]) b.box(0.2, 2.2, 0.2, P.white, { at: [x, 0, z + k * (half + 0.5)], jitter: false });
        b.beam([x, 1.3, z + half + 0.5], [x, 5.6, z + half * 0.55], 0.12, 0.12, P.white, { jitter: false });
        b.box(0.5, 0.6, 0.3, P.ishigaki, { at: [x, 0.5, z + half + 1.1], jitter: false });
      }
    }
  },
};
/** The goods yard behind the station, until freight ends in 1986: two sidings, a loading bank with a shed, vans. */
const goodsYard: SiteProp = {
  id: 'railway-goods-yard',
  since: 1900,
  until: 1986,
  build(b) {
    track(b, 302.2, -292, -214);
    b.box(2.6, 0.9, 52, P.ishigaki, { at: [305.6, 0, -250], jitter: false });
    b.box(2.2, 2.9, 26, P.yakisugi, { at: [305.8, 0.9, -246], jitter: false });
    b.gable(3.6, 27, 0.9, P.ibushiTileOld, { at: [305.3, 3.8, -246], ridge: 'z', overhang: 0.2, thick: 0.1, wall: P.yakisugi });
    for (const [z, c] of [[-232, P.oakDark], [-240, P.brickDark], [-248, P.oakDark], [-271, P.black]] as [number, number][]) {
      b.box(2.4, 1.9, 7, c, { at: [302.2, 1.1, z], jitter: false });
      b.vault(2.5, 7.1, P.black, { at: [302.2, 3.0, z], axis: 'z', squash: 0.3, segs: 4, jitter: false });
      for (const s of [-1, 1]) b.box(1.9, 0.75, 1.5, P.black, { at: [302.2, 0.4, z + s * 2.2], jitter: false });
    }
    // coal for the engines, and a water crane
    for (const [x, z, r] of [[305.4, -284, 1.9], [305.2, -288, 1.5]]) b.cone(r, r * 0.6, P.black, { at: [x, 0, z], segs: 7, jitter: false });
    b.cyl(0.16, 3.6, P.castIron, { at: [299.9, 0, -214], segs: 6, jitter: false }).box(1.6, 0.16, 0.16, P.castIron, { at: [299.2, 3.5, -214], jitter: false });
  },
};

export const railProps: SiteProp[] = [main, railBridge, ...CROSSINGS.map(crossing), ...CROSSINGS.map(signals), catenary, lakeLine, handGates, goodsYard];
