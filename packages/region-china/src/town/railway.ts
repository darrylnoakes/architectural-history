import { P, mix, tint, type Builder, type SiteProp, type Vec3 } from '@ah/kit';
import { track } from '../lineages/station/shared';
import { DEPTH, GRAND, OUT } from './plan';
import { Layers, frame } from './small';

/*
 * The railways.
 *
 * 1906  the line from Shanghai, ONE track, with a second only through the station where trains pass one another.
 * 1959  the second track, west of the station; 1976 to the east, when the whole line has two.
 * 1997  the level crossing of the north road is closed: the line is fenced and a footbridge built; the traffic has the
 *       flyover of the avenue (highway.ts).
 * 2006  overhead wires (the line ran on electricity from 1 July 2006); the telegraph poles go.
 * 2011  the high-speed line, on a viaduct all the way. At the station its deck is 4.6 m up (the station's model); to
 *       both sides it climbs at 2 in 100 to pass over the expressway and the avenue.
 */
type P2 = [number, number];
const [SOUTH, NORTH] = OUT.railZ;
const FAR = 1500;
/** The station's plot draws its own tracks over its width. */
const STATION: P2 = [-78, -32];
const LOOP: P2 = [-170, 60];
/** Sleepers are drawn near the station only; out on the line, where they cannot be told apart, ballast and rails. */
const SLEEPERS: P2 = [-200, 90];
const BALLAST = mix(mix(P.gravel, P.concreteDark, 0.3), P.oakDark, 0.25);
const CONCRETE = mix(P.concrete, P.concreteWhite, 0.3);

const prop = (id: string, since: number, until: number | undefined, build: (b: Builder) => void): SiteProp => ({ id, since, ...(until === undefined ? {} : { until }), build: (b) => build(b) });

/** A length of track along x, less the station. */
function line(b: Builder, L: Layers, z: number, x0: number, x1: number): void {
  for (const [a, c] of [[x0, Math.min(x1, STATION[0])], [Math.max(x0, STATION[1]), x1]] as P2[]) {
    if (c - a < 1) continue;
    const near: P2 = [Math.max(a, SLEEPERS[0]), Math.min(c, SLEEPERS[1])];
    const plain: P2[] = near[0] < near[1] ? [[a, near[0]], [near[1], c]] : [[a, c]];
    if (near[0] < near[1]) track(b, z, near[0], near[1]);
    for (const [p, q] of plain) {
      if (q - p < 0.5) continue;
      const f = frame(0, 0, z);
      L.box(BALLAST, f, p, q, -0.1, 0.28, -1.25, 1.25);
      for (const s of [-0.7175, 0.7175]) L.box(P.steel, f, p, q, 0.28, 0.43, s - 0.04, s + 0.04);
    }
  }
}
/** The slanting piece that joins the north track to the south one. */
function turnout(L: Layers, x0: number, x1: number): void {
  const at = (x: number, off: number, y: number): Vec3 => {
    const t = (x - x0) / (x1 - x0);
    return [x, y, NORTH + (SOUTH - NORTH) * (t * t * (3 - 2 * t)) + off];
  };
  const n = 6;
  for (let i = 0; i < n; i++) {
    const [a, c] = [x0 + ((x1 - x0) * i) / n, x0 + ((x1 - x0) * (i + 1)) / n].sort((p, q) => p - q);
    L.of(BALLAST).quad(at(a, 1.25, 0.24), at(c, 1.25, 0.24), at(c, -1.25, 0.24), at(a, -1.25, 0.24));
    for (const s of [-0.7175, 0.7175]) L.of(P.steel).quad(at(a, s + 0.05, 0.42), at(c, s + 0.05, 0.42), at(c, s - 0.05, 0.42), at(a, s - 0.05, 0.42));
  }
}

/** The girder bridge over the Grand Canal for one track, on granite piers. */
function bridge(L: Layers, z: number): void {
  const [x0, x1] = GRAND.west;
  const f = frame(0, 0, z);
  const iron = 0x5b5f5c;
  for (const x of [x0 + 10, x1 - 10]) L.box(0x8f8a80, f, x - 1, x + 1, -DEPTH, -0.2, -1.1, 1.1, false);
  for (const x of [x0, x1]) L.box(0x8f8a80, f, x - 1.4, x + 1.4, -DEPTH, 0.1, -1.1, 1.1);
  L.box(tint(iron, -0.1), f, x0 - 2, x1 + 2, -0.5, -0.12, -1.5, 1.5);
  for (const s of [-1, 1]) L.box(iron, f, x0 - 2, x1 + 2, -0.9, 0.9, s * 1.5 - 0.12, s * 1.5 + 0.12);
}

const tracks = (id: string, since: number, build: (b: Builder, L: Layers) => void) =>
  prop(id, since, undefined, (b) => {
    const L = new Layers();
    build(b, L);
    L.add(b);
  });
const permanentWay: SiteProp[] = [
  tracks('railway', 1906, (b, L) => {
    line(b, L, SOUTH, -FAR, FAR);
    line(b, L, NORTH, LOOP[0], LOOP[1]);
  }),
  prop('railway-loop-west', 1906, 1959, (b) => {
    const L = new Layers();
    turnout(L, LOOP[0], LOOP[0] - 40);
    L.add(b);
  }),
  prop('railway-loop-east', 1906, 1976, (b) => {
    const L = new Layers();
    turnout(L, LOOP[1], LOOP[1] + 40);
    L.add(b);
  }),
  tracks('railway-second-west', 1959, (b, L) => {
    line(b, L, NORTH, -FAR, LOOP[0]);
  }),
  tracks('bridge-railway', 1906, (_, L) => bridge(L, SOUTH)),
  tracks('bridge-railway-second', 1959, (_, L) => bridge(L, NORTH)),
  tracks('railway-second-east', 1976, (b, L) => line(b, L, NORTH, LOOP[1], FAR)),
  prop('railway-telegraph', 1906, 2006, (b) => {
    const L = new Layers();
    const z = NORTH - 5;
    for (let x = -1180; x <= 1180; x += 50) {
      if ((x > -90 && x < -20) || (x > GRAND.west[0] - 3 && x < GRAND.west[1] + 3) || Math.abs(x) < 8) continue;
      L.stem(0x5f5348, [x, 0, z], [x, 7.5, z], 0.12, 0.08, 4);
      L.wire(0x5f5348, [x, 7, z - 0.7], [x, 7, z + 0.7], 0.06);
    }
    L.add(b);
  }),
  prop('railway-wires', 2006, undefined, (b) => {
    const L = new Layers();
    const mast = 0xa9aeb0;
    for (let x = -1176; x <= 1176; x += 48) {
      const open = (x > -92 && x < -18) || (x > GRAND.west[0] - 3 && x < GRAND.west[1] + 3);
      for (const [z, s] of [[SOUTH, 1], [NORTH, -1]] as P2[]) {
        if (!open) {
          L.stem(mast, [x, 0, z + s * 3.1], [x, 7.6, z + s * 3.1], 0.14, 0.11, 4);
          L.wire(mast, [x, 6.9, z + s * 3.1], [x, 6.5, z], 0.06);
        }
        L.wire(0x3b3f42, [x, 5.9, z], [x + 48, 5.9, z], 0.022);
        L.wire(0x3b3f42, [x, 6.9, z], [x + 24, 6.25, z], 0.02);
        L.wire(0x3b3f42, [x + 24, 6.25, z], [x + 48, 6.9, z], 0.02);
      }
    }
    L.add(b);
  }),
  // both sides fenced where the town comes up to the line
  prop('railway-fence', 1997, undefined, (b) => {
    const L = new Layers();
    for (const z of [SOUTH + 4.6, NORTH - 4.6])
      for (let x = -290; x < 560; x += 10) {
        if (z > NORTH && x > -84 && x < -30) continue;
        L.box(0xc9c8c0, frame(x, 0, z), -0.08, 0.08, 0, 1.7, -0.08, 0.08);
        for (const y of [0.5, 1.5]) L.wire(0xc9c8c0, [x, y, z], [x + 10, y, z], 0.05);
      }
    L.add(b);
  }),
];

const RAIL_TOP = 0.43;
/** The level crossing of the north road: concrete slabs level with the rails, booms, and the keeper's hut. */
const levelCrossing = prop('level-crossing-north-road', 1953, 1997, (b) => {
  const x = OUT.northRoad;
  const slab = mix(P.concrete, P.concreteDark, 0.45);
  const W = 10.4; // the carriageway and both pavements
  const [z0, z1] = [NORTH - 1.5, SOUTH + 1.5];
  b.box(W, RAIL_TOP, z1 - z0, slab, { at: [x, 0, (z0 + z1) / 2], jitter: false });
  for (const s of [-1, 1]) {
    const edge = s > 0 ? z1 : z0;
    b.box(W, RAIL_TOP * 0.66, 0.7, slab, { at: [x, 0, edge + s * 0.35], jitter: false });
    b.box(W, RAIL_TOP * 0.33, 0.7, slab, { at: [x, 0, edge + s * 1.05], jitter: false });
  }
  for (const z of OUT.railZ) for (const t of [-1, 1]) b.box(W, 0.02, 0.1, P.steel, { at: [x, RAIL_TOP, z + t * 0.7175], jitter: false });
  // a boom on the right of each approach, raised, striped red and white
  for (const s of [-1, 1]) {
    const px = x + s * 4.6;
    const pz = (s > 0 ? z1 : z0) + s * 2.2;
    b.box(0.5, 1.1, 0.5, P.concreteWhite, { at: [px, 0, pz], jitter: false });
    for (let i = 0; i < 6; i++) {
      const a: Vec3 = [px - s * (0.25 + i * 0.35), 1.0 + i * 1.1, pz];
      const c: Vec3 = [px - s * (0.25 + (i + 1) * 0.35), 1.0 + (i + 1) * 1.1, pz];
      b.beam(a, c, 0.12, 0.12, i % 2 ? P.white : P.sloganRed);
    }
  }
  const [hx, hz] = [x + 8.2, z1 + 4.2];
  b.box(2.8, 2.5, 2.6, P.cementRender, { at: [hx, 0, hz], jitter: false });
  b.box(3.3, 0.14, 3.1, P.greyTile, { at: [hx, 2.5, hz], jitter: false });
  b.panel(0.8, 1.9, mix(P.doorRed, P.castIron, 0.5), { at: [hx - 1.41, 0, hz + 0.5], facing: '-x' });
  b.panel(0.9, 0.8, P.windowDark, { at: [hx - 1.41, 1.2, hz - 0.6], facing: '-x' });
  b.panel(1.2, 0.8, P.windowDark, { at: [hx, 1.2, hz - 1.31], facing: '-z' });
  b.collider(2.8, 2.6, { at: [hx, 0, hz] });
});
levelCrossing.solid = true;

/** Where the stairs of the footbridge come down (their z). */
export const FOOTBRIDGE_STAIRS = [NORTH - 7.5, SOUTH + 7.5];
/** The footbridge that took its place: a concrete deck over the line with a stair down along the road at each end. */
const footbridge = prop('footway-over-railway', 1997, undefined, (b) => {
  const L = new Layers();
  const x = OUT.northRoad;
  const f = frame(x, 0, 0);
  const c = 0xc9c8c0;
  const [a, e] = FOOTBRIDGE_STAIRS;
  const top = 8.2;
  L.box(c, f, -1.6, 1.6, top - 0.5, top, a - 1.6, e + 1.6);
  for (const s of [-1, 1]) L.box(0x6f8f9f, f, s * 1.55 - 0.05, s * 1.55 + 0.05, top, top + 1.15, a - 1.6, e + 1.6);
  for (const z of [a, e]) L.box(tint(c, -0.08), f, -0.5, 0.5, -0.2, top - 0.5, z - 0.4, z + 0.4, false);
  // the stairs, folded back along the road's side away from the line
  for (const s of [-1, 1]) {
    const z = s < 0 ? a : e;
    const T = L.of(c);
    for (const [x0, x1, y0, y1] of [[1.6, 9.5, top, top / 2], [9.5, 17.4, top / 2, 0]]) {
      T.quad([x + x0, y0, z + 1.2], [x + x1, y1, z + 1.2], [x + x1, y1, z - 1.2], [x + x0, y0, z - 1.2]);
      T.quad([x + x0, y0 - 0.4, z - 1.2], [x + x1, y1 - 0.4, z - 1.2], [x + x1, y1 - 0.4, z + 1.2], [x + x0, y0 - 0.4, z + 1.2]);
      for (const q of [-1.2, 1.2]) {
        L.wire(0x6f8f9f, [x + x0, y0 + 0.5, z + q], [x + x1, y1 + 0.5, z + q], 0.55);
        L.wire(c, [x + x0, y0 - 0.2, z + q], [x + x1, y1 - 0.2, z + q], 0.22);
      }
    }
    L.box(tint(c, -0.08), f, 9.1, 9.9, -0.2, top / 2 - 0.4, z - 0.5, z + 0.5, false);
  }
  L.add(b);
});

// ------------------------------------------------------------------ the high-speed line

export const HSR = { z0: -614.3, z1: -600.25, tracks: [-602, -607], station: 45, slab: 4.6, top: 11 };
/** Height of its deck at x. */
export const deck = (x: number): number => Math.min(HSR.top, HSR.slab + Math.max(0, Math.abs(x) - HSR.station - 10) * 0.02);
const SPAN = 32;
/** Piers that would stand in a road: one goes into the middle strip of the expressway, one beside the villages' road. */
const MOVED: Record<number, number> = { [-557]: -551.8, 205: 209 };
const pierAt = (q: number): number => MOVED[q] ?? q;
const viaduct = prop('high-speed-viaduct', 2011, undefined, (b) => {
  const L = new Layers();
  const zc = (HSR.z0 + HSR.z1) / 2;
  const slab = mix(P.concrete, P.concreteDark, 0.3);
  const Q = (c: number, x0: number, x1: number, y0: number, y1: number, h: number, z0: number, z1: number) => {
    // a bar along x that follows the deck: top, both sides
    const T = L.of(c);
    T.quad([x0, y0, z1], [x1, y1, z1], [x1, y1, z0], [x0, y0, z0]);
    T.quad([x0, y0 - h, z1], [x1, y1 - h, z1], [x1, y1, z1], [x0, y0, z1]);
    T.quad([x1, y1 - h, z0], [x0, y0 - h, z0], [x0, y0, z0], [x1, y1, z0]);
  };
  for (const s of [-1, 1])
    for (let k = 0; k * SPAN + HSR.station < 1500; k++) {
      const [p, q] = [s * (HSR.station + k * SPAN), s * (HSR.station + (k + 1) * SPAN)];
      const [x0, x1] = [Math.min(p, q), Math.max(p, q)];
      const [y0, y1] = [deck(x0), deck(x1)];
      // the box girder under its wings, and the parapets
      Q(CONCRETE, x0, x1, y0, y1, 0.35, HSR.z0, HSR.z1);
      Q(tint(CONCRETE, -0.05), x0, x1, y0 - 0.34, y1 - 0.34, 2.3, zc - 3.2, zc + 3.2);
      L.of(tint(CONCRETE, -0.1)).quad([x0, y0 - 2.6, zc - 3.2], [x1, y1 - 2.6, zc - 3.2], [x1, y1 - 2.6, zc + 3.2], [x0, y0 - 2.6, zc + 3.2]);
      L.of(tint(CONCRETE, -0.1)).quad([x0, y0 - 0.35, HSR.z0], [x1, y1 - 0.35, HSR.z0], [x1, y1 - 0.35, HSR.z1], [x0, y0 - 0.35, HSR.z1]);
      for (const z of [HSR.z0 + 0.18, HSR.z1 - 0.18]) Q(CONCRETE, x0, x1, y0 + 1, y1 + 1, 1.35, z - 0.15, z + 0.15);
      for (const z of HSR.tracks) {
        Q(slab, x0, x1, y0 + 0.25, y1 + 0.25, 0.25, z - 1.4, z + 1.4);
        for (const t of [-0.7175, 0.7175]) Q(P.steel, x0, x1, y0 + 0.4, y1 + 0.4, 0.15, z + t - 0.04, z + t + 0.04);
        L.wire(0x3b3f42, [x0, y0 + 5.7, z], [x1, y1 + 5.7, z], 0.022);
      }
      // a pier with round ends at the far joint, flared under the girder
      const pq = pierAt(q);
      const y = deck(pq) - 2.6;
      const plan = (w: number, d: number, yy: number): Vec3[] => [[pq - w, yy, zc + d], [pq + w, yy, zc + d], [pq + w, yy, zc - d], [pq - w, yy, zc - d]];
      const nose = (d: number, yy: number, e: 1 | -1): Vec3 => [pq, yy, zc + e * (d + 0.9)];
      for (const [a, b2, ya, yb] of [[2.2, 2.2, -0.3, y - 1.4], [2.2, 3.2, y - 1.4, y]]) {
        const [A, B] = [plan(1.1, a, ya), plan(1.1, b2, yb)];
        const T = L.of(tint(CONCRETE, -0.06));
        T.quad(A[1], A[2], B[2], B[1]);
        T.quad(A[3], A[0], B[0], B[3]);
        for (const e of [1, -1] as const) {
          const [na, nb] = [nose(a, ya, e), nose(b2, yb, e)];
          const [l, m] = e > 0 ? [0, 1] : [2, 3];
          T.quad(A[l], na, nb, B[l]);
          T.quad(na, A[m], B[m], nb);
        }
      }
      if (k % 2 === 0) for (const [z, e] of [[HSR.z0 + 0.4, 1], [HSR.z1 - 0.4, -1]]) {
        L.stem(0xa9aeb0, [q, deck(q), z], [q, deck(q) + 7, z], 0.14, 0.11, 4);
        L.wire(0xa9aeb0, [q, deck(q) + 6.4, z], [q, deck(q) + 6, e > 0 ? HSR.tracks[1] : HSR.tracks[0]], 0.06);
      }
    }
  L.add(b);
  for (const s of [-1, 1]) for (let k = 1; k * SPAN + HSR.station < 700; k++) b.collider(2.4, 6.4, { at: [pierAt(s * (HSR.station + k * SPAN)), 0, zc] });
});
viaduct.solid = true;

export const railwayProps: SiteProp[] = [...permanentWay, levelCrossing, footbridge, viaduct];
