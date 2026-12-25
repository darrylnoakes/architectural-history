import { P, mix, tint, type Builder, type SiteProp } from '@ah/kit';
import { EXPRESSWAY, RAIL, SHINKANSEN, Z, relief } from './plan';

/*
 * The lines. The first (1882 to 1903) runs north along the shore from the lake station, where the
 * trains met the steamers. The main line of 1889 passes east of the town at x 293.5 and 297.3 on the
 * ground, with a girder bridge over the river and level crossings; the station plot draws its own
 * 44 m of it. It is electrified in 1956. The Shinkansen (1964) and the expressway (1963) cross the
 * plain on viaducts and end in tunnels in the hills to the north-east; to the south they run out of
 * sight.
 */

type P2 = [number, number];
const FAR = 740;
const RAIL_TOP = 0.43;
const MID = (RAIL[0] + RAIL[1]) / 2;
const BALLAST = mix(mix(P.gravel, P.concreteDark, 0.3), P.oakDark, 0.25);

/** Roads that cross the main line on the level: z, half the width of the deck, since. */
const CROSSINGS: [number, number, number][] = [
  [Z.shrine, 3.2, 1889],
  [166, 3.2, 1889],
  [Z.east, 5.6, 1895],
  [Z.bypass, 5.6, 1975],
];

/** A plain stretch of track along z, without sleepers: from any distance the eye supplies them. */
function track(b: Builder, x: number, z0: number, z1: number): void {
  b.box(2.3, 0.24, z1 - z0, BALLAST, { at: [x, 0, (z0 + z1) / 2], jitter: false });
  for (const s of [-1, 1]) b.box(0.08, 0.17, z1 - z0, P.steel, { at: [x + (s * 1.067) / 2, 0.24, (z0 + z1) / 2], jitter: false });
}

const main: SiteProp = {
  id: 'railway-main-line',
  since: 1889,
  build(b) {
    // broken at the station plot and at the river bridge
    for (const [z0, z1] of [[-FAR, -206], [-162, -11], [11, FAR]] as P2[]) for (const x of RAIL) track(b, x, z0, z1);
    // sleepers near the town
    for (const x of RAIL) for (let z = -330; z < 60; z += 1.4) if ((z < -207 || z > -161) && Math.abs(z) > 12) b.box(2.0, 0.05, 0.24, P.oakDark, { at: [x, 0.23, z], jitter: false });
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
    for (let z = -FAR + 20; z < FAR; z += 42) {
      if ((z > -212 && z < -156) || Math.abs(z) < 13 || CROSSINGS.some(([c, h]) => Math.abs(z - c) < h + 2)) continue;
      for (const s of [-1, 1]) b.cyl(0.16, 7.2, post, { at: [MID + s * 4.6, 0, z], segs: 5, rTop: 0.11, jitter: false });
      b.box(9.2, 0.14, 0.14, P.steel, { at: [MID, 6.6, z], jitter: false });
    }
    for (const [z0, z1] of [[-FAR, -206], [-162, FAR]] as P2[]) for (const x of RAIL) for (const y of [5.62, 6.5]) b.box(0.035, 0.035, z1 - z0, P.black, { at: [x, y, (z0 + z1) / 2], jitter: false });
  },
};

const lakeLine: SiteProp = {
  id: 'railroad-lake-line',
  since: 1882,
  until: 1903,
  build(b) {
    const pts: [number, number][] = [[-224.7, -375], [-224.7, -420], [-222, -470], [-214, -540], [-208, -FAR]];
    for (let i = 0; i + 1 < pts.length; i++) {
      const [ax, az] = pts[i];
      const [bx, bz] = pts[i + 1];
      const L = Math.hypot(bx - ax, bz - az);
      b.group({ at: [(ax + bx) / 2, 0, (az + bz) / 2], rotY: Math.atan2(bx - ax, bz - az) }, () => track(b, 0, -L / 2 - 0.2, L / 2 + 0.2));
    }
  },
};

/** Where a line on a viaduct meets the hill: the first z north of `from` at which the ground is `h` high. */
function meets(x: number, from: number, h: number): number {
  for (let z = from; z > -760; z -= 2) if (relief(x, z) > h) return z;
  return -760;
}

function portal(b: Builder, x: number, z: number, w: number, y: number): void {
  const wall = mix(P.concrete, P.concreteDark, 0.25);
  b.box(w + 7, y + 9.5, 2.4, wall, { at: [x, -1, z], jitter: false });
  b.box(w + 8, 0.9, 3.0, tint(wall, 0.06), { at: [x, y + 8.5, z], jitter: false });
  b.box(w - 1.4, 5.0, 0.3, P.black, { at: [x, y, z + 1.25], jitter: false });
  b.vault(w - 1.4, 0.3, P.black, { at: [x, y + 5.0, z + 1.25], axis: 'z', squash: 0.45, segs: 10, jitter: false });
}

/** A viaduct along z: its slab with parapets, on piers in pairs, left out where a road passes below. */
function deckRun(b: Builder, x: number, half: number, z0: number, z1: number, y: number, step: number, color: number, clear: P2[]): void {
  const L = z1 - z0;
  const zc = (z0 + z1) / 2;
  b.box(half * 2, 1.3, L, color, { at: [x, y - 1.3, zc], jitter: false });
  for (const s of [-1, 1]) b.box(0.3, 1.0, L, tint(color, 0.04), { at: [x + s * (half - 0.15), y, zc], jitter: false });
  for (let z = z0 + step / 2; z < z1; z += step) {
    if (clear.some(([a, c]) => z > a && z < c)) continue;
    const g = Math.max(0, relief(x, z));
    if (g > y - 2) continue;
    for (const s of [-1, 1]) b.box(1.3, y - 1.2, 1.5, tint(color, -0.06), { at: [x + s * half * 0.55, 0, z], jitter: false }).collider(1.3, 1.5, { at: [x + s * half * 0.55, 0, z] });
    b.box(half * 1.5, 0.9, 1.7, tint(color, -0.04), { at: [x, y - 2.1, z], jitter: false });
  }
}

const RIVER: P2 = [-12, 12];
const shinkansen: SiteProp = {
  id: 'viaduct-shinkansen',
  since: 1964,
  solid: true,
  build(b) {
    const x = SHINKANSEN;
    const y = 7;
    const end = meets(x, -300, y + 7);
    const c = mix(P.concrete, P.concreteWhite, 0.25);
    for (const [z0, z1] of [[end, -240.02], [-119.98, FAR]] as P2[]) {
      deckRun(b, x, 5.6, z0, z1, y, 16, c, [RIVER, [Z.east - 7, Z.east + 7], [Z.bypass - 7, Z.bypass + 7]]);
      for (const t of [-2.1, 2.1]) {
        b.box(2.6, 0.18, z1 - z0, mix(P.concrete, P.concreteDark, 0.4), { at: [x + t, y, (z0 + z1) / 2], jitter: false });
        for (const r of [-1, 1]) b.box(0.08, 0.16, z1 - z0, P.steel, { at: [x + t + r * 0.7175, y + 0.18, (z0 + z1) / 2], jitter: false });
        b.box(0.04, 0.04, z1 - z0, P.black, { at: [x + t, y + 5.6, (z0 + z1) / 2], jitter: false });
      }
      for (let z = z0 + 12; z < z1; z += 48) {
        for (const s of [-1, 1]) b.box(0.25, 7, 0.25, P.steel, { at: [x + s * 5.3, y, z], jitter: false });
        b.box(10.6, 0.2, 0.2, P.steel, { at: [x, y + 6.7, z], jitter: false });
      }
    }
    portal(b, x, end, 11.2, y);
  },
};

const expressway: SiteProp = {
  id: 'viaduct-expressway',
  since: 1963,
  solid: true,
  build(b) {
    const x = EXPRESSWAY;
    const y = 7.5;
    const end = meets(x, -300, y + 7);
    const c = mix(P.concrete, P.concreteDark, 0.12);
    const L = FAR - end;
    deckRun(b, x, 11, end, FAR, y, 28, c, [RIVER, [Z.east - 8, Z.east + 8], [Z.bypass - 8, Z.bypass + 8]]);
    b.box(21, 0.06, L, P.tarmac, { at: [x, y, (end + FAR) / 2], jitter: false });
    b.box(0.5, 0.8, L, P.steel, { at: [x, y + 0.06, (end + FAR) / 2], jitter: false });
    for (const s of [-1, 1]) for (const t of [2.2, 5.8, 9.4]) b.box(0.14, 0.02, L, P.white, { at: [x + s * t, y + 0.06, (end + FAR) / 2], jitter: false });
    for (const s of [-1, 1]) portal(b, x + s * 5.6, end, 9.8, y);
    // the interchange on the road from the station: a ramp down each side, north and south of the road
    for (const s of [-1, 1]) {
      const z0 = Z.east + s * 8;
      const px = x + s * 16;
      for (let i = 0; i < 6; i++) {
        const at = (k: number): [number, number, number] => [px - (s * 5 * Math.max(0, k - 4)) / 2, 0.1 + (y - 0.2) * Math.min(1, k / 5.2), z0 + s * k * 17];
        const [p0, p1] = [at(i), at(i + 1)];
        b.beam(p0, p1, 6.4, 0.5, c, { jitter: false });
        b.beam([p0[0], p0[1] + 0.27, p0[2]], [p1[0], p1[1] + 0.27, p1[2]], 5.6, 0.06, P.tarmac, { jitter: false });
        if (i > 1) b.box(1.2, p0[1] - 0.2, 1.2, tint(c, -0.06), { at: [p0[0], 0, p0[2]], jitter: false });
      }
    }
  },
};

export const railProps: SiteProp[] = [main, railBridge, ...CROSSINGS.map(crossing), ...CROSSINGS.map(signals), catenary, lakeLine, shinkansen, expressway];

export const railClearings: { x: number; z: number; r: number }[] = [];
for (let z = -760; z <= 740; z += 9) {
  railClearings.push({ x: MID, z, r: 8 }, { x: SHINKANSEN, z, r: 10 }, { x: EXPRESSWAY, z, r: 20 });
  if (z < -360) railClearings.push({ x: -216, z, r: 14 });
}
