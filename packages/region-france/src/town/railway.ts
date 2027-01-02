import { P, mix, tint, type Builder, type SiteProp, type Vec3 } from '@ah/kit';
import { offset } from './lines';
import { RAIL, RAIL_Z, STATION, TGV, TRACKS, VIADUCT, railY, railZ, type P2 } from './plan';
import { Layers, fine, frame } from './small';

/*
 * The railway: the line of 1849, its viaduct over the river east of the town, the three level crossings, the goods shed,
 * the co-operative's silo on its siding and the overhead line of 1959. Each station plot lays its own forty metres of
 * track (`STATION`, `TGV`), and the line is drawn up to it from either side.
 */
const BALLAST = 0x8a8377;
const BED = 0x8d8778;
const SLEEPER = 0x5a4c40;
const HX = 20;
const lie = (x: number): number => railY(x);
const E = Math.PI / 2;

/** The line between two places, as a polyline. */
function stretch(x0: number, x1: number): P2[] {
  const mid = RAIL.filter((p) => p[0] > x0 && p[0] < x1);
  const all: P2[] = [[x0, railZ(x0)], ...mid, [x1, railZ(x1)]];
  // (long straight pieces on the flat stay whole; on the bank they follow its rise)
  return all.flatMap((p, i): P2[] => {
    const q = all[i + 1];
    if (!q || q[0] < 400 || p[0] > 800) return [p];
    return fine([p, q], 12).slice(0, -1) as P2[];
  }).concat([[x1, railZ(x1)]]).filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 0.1);
}
function lay(L: Layers, x0: number, x1: number, sleepers?: [number, number]): void {
  const pts = stretch(x0, x1);
  L.strip(BED, pts, -3.2, 3.2, lie, 0.1, 0.5);
  for (const t of TRACKS) {
    const d = t - RAIL_Z;
    const way = offset(pts, d);
    L.strip(BALLAST, way, -1.15, 1.15, lie, 0.18, 0.12);
    for (const s of [-1, 1]) L.strip(P.steel, way, s * 0.7175 - 0.04, s * 0.7175 + 0.04, lie, 0.43, 0.15);
    if (sleepers) for (let x = sleepers[0]; x <= sleepers[1]; x += 2.4) L.box(SLEEPER, frame(x, lie(x), railZ(x) + d), -0.12, 0.12, 0.18, 0.28, -1.1, 1.1);
  }
}

/** The viaduct of 1849 over the river: five arches of dressed stone. */
function viaduct(L: Layers): void {
  const { x0, x1, h } = VIADUCT;
  const N = 5;
  const stone = P.pierreBlonde;
  const half = 4.3;
  const span = (x1 - x0) / N;
  const top = h - 0.05;
  const pier = 1.3;
  for (let i = 0; i <= N; i++) {
    const x = x0 + i * span;
    const end = i === 0 || i === N;
    L.box(tint(stone, -0.03), frame(x, 0, RAIL_Z), -pier - (end ? 2 : 0), pier + (end ? 2 : 0), -4, end ? top : h - 3, -half - 0.3, half + 0.3);
    if (!end) for (const s of [-1, 1]) L.heap(tint(stone, -0.06), frame(x, 0, RAIL_Z), 0, s * (half + 0.2), [[1.3, -4], [1.3, 0.4], [0, 1]], 6);
  }
  const T = L.of(stone);
  const rise = 4.4;
  for (let i = 0; i < N; i++) {
    const [a, c] = [x0 + i * span + pier, x0 + (i + 1) * span - pier];
    const S = 8;
    const under = (k: number): number => top - 0.9 - rise + rise * Math.sin((Math.PI * k) / S);
    for (let k = 0; k < S; k++) {
      const [u, v] = [a + ((c - a) * (1 - Math.cos((Math.PI * k) / S))) / 2, a + ((c - a) * (1 - Math.cos((Math.PI * (k + 1)) / S))) / 2];
      const [p, q] = [under(k), under(k + 1)];
      for (const s of [-1, 1]) {
        const z = RAIL_Z + s * half;
        const l: [Vec3, Vec3, Vec3, Vec3] = [[u, p, z], [v, q, z], [v, top, z], [u, top, z]];
        T.quad(...(s > 0 ? l : ([...l].reverse() as typeof l)));
      }
      L.of(tint(stone, -0.12)).quad([u, p, RAIL_Z - half], [v, q, RAIL_Z - half], [v, q, RAIL_Z + half], [u, p, RAIL_Z + half]);
    }
  }
  for (let i = 1; i < N; i++) for (const s of [-1, 1]) T.pane(frame(x0 + i * span, 0, RAIL_Z + s * half), -pier, pier, h - 5.4, top, 0, s < 0);
  L.of(BED).quad([x0, top, RAIL_Z + half], [x1, top, RAIL_Z + half], [x1, top, RAIL_Z - half], [x0, top, RAIL_Z - half]);
  for (const s of [-1, 1]) L.box(tint(stone, 0.03), frame((x0 + x1) / 2, 0, RAIL_Z + s * half), -(x1 - x0) / 2 - 3, (x1 - x0) / 2 + 3, top - 0.2, top + 1.05, -0.25, 0.25);
}

/** Each crossing: the road's place on the line and its width. */
const CROSSINGS: { id: string; x: number; w: number; since: number; until?: number; form: 'gates' | 'barriers' }[] = [
  { id: 'paris', x: -153.3, w: 7.8, since: 1849, until: 1968, form: 'gates' },
  { id: 'paris', x: -153.3, w: 7.8, since: 1968, form: 'barriers' },
  { id: 'faubourg', x: -95.2, w: 7.8, since: 1860, until: 1969, form: 'gates' },
  { id: 'faubourg', x: -95.2, w: 7.8, since: 1969, form: 'barriers' },
  { id: 'pres', x: 166, w: 5.2, since: 1849, until: 1962, form: 'gates' },
  { id: 'europe', x: 166, w: 7.8, since: 1962, form: 'barriers' },
];
/** The roads over the line on the level, for whatever keeps clear of them. */
export const CROSSING_X = [-153.3, -95.2, 166];

/**
 * A level crossing on a road running north and south across the two tracks. Until the 1960s it is kept by hand: a floor of
 * oak planks between and beside the rails, white gates that the keeper swings across the road (drawn open, along the
 * verges) and the keeper's house. After that it works itself: a floor of tarmac, and on each side a half barrier across the
 * right-hand lane (drawn raised), with a bell and a flashing red light on a post, and under them the small white plate that
 * warns that one train can hide another.
 */
function levelCrossing(b: Builder, x: number, w: number, form: 'gates' | 'barriers') {
  const old = form === 'gates';
  const floor = old ? P.oakSilver : P.tarmac;
  const half = 3.75; // from the middle of the line to the edge of the ballast, and a little over
  b.group({ at: [x, 0, RAIL_Z] }, () => {
    // the floor, level with the rail heads, which show through it; and a ramp up to it on each side
    b.box(w, 0.45, 2 * half, floor, { at: [0, 0, 0], jitter: false });
    for (const z of TRACKS) for (const s of [-1, 1]) b.box(w + 0.02, 0.03, 0.08, P.steel, { at: [0, 0.45, z - RAIL_Z + s * 0.7175], jitter: false });
    if (old) for (let px = -w / 2 + 0.6; px < w / 2; px += 0.6) b.box(0.02, 0.01, 2 * half, tint(floor, -0.2), { at: [px, 0.45, 0], jitter: false });
    for (const s of [-1, 1]) b.beam([0, 0.42, s * half], [0, -0.03, s * (half + 4)], w, 0.06, old ? mix(P.gravel, P.earth, 0.4) : P.tarmac, { jitter: false });
    if (old) {
      for (const s of [-1, 1]) {
        for (const e of [-1, 1]) {
          // a gate leaf hung on its post at the verge, swung back along the road
          const gx = e * (w / 2 + 0.25);
          const gz = s * (half + 0.5);
          const len = w / 2 - 0.2;
          b.box(0.2, 1.5, 0.2, P.white, { at: [gx, 0, gz] });
          for (const y of [0.45, 0.85, 1.25]) b.box(0.07, 0.09, len, P.white, { at: [gx, y, gz + s * (len / 2 + 0.1)], jitter: false });
          for (const d of [0.25, 0.5, 0.75, 1]) b.box(0.07, 0.9, 0.07, P.white, { at: [gx, 0.42, gz + s * (len * d + 0.1)], jitter: false });
          b.box(0.09, 0.5, 0.5, P.postRed, { at: [gx, 0.62, gz + s * (len * 0.5 + 0.1)], jitter: false });
        }
      }
      // the keeper's house, of brick with a tiled roof, on the town side
      b.group({ at: [w / 2 + 3.6, 0, -half - 4] }, () => {
        b.box(5, 2.9, 4, P.briqueNord);
        b.gable(5, 4, 1.8, P.tuilePlate, { at: [0, 2.9, 0], ridge: 'x', overhang: 0.25, wall: P.briqueNord });
        b.box(0.8, 1.9, 0.06, P.voletVert, { at: [-1, 0, 2] });
        b.box(0.8, 1, 0.06, P.windowDark, { at: [1.1, 1, 2] });
        b.box(0.7, 1, 0.06, P.windowDark, { at: [-2.51, 1, 0], rotY: E });
        b.collider(5, 4, { at: [0, 0, 0] });
      });
    } else {
      for (const s of [-1, 1]) {
        // (traffic keeps to the right: going north it meets its barrier on the east side of the road)
        const gx = s * (w / 2 + 0.6);
        const gz = s * (half + 1.2);
        b.box(0.5, 1.1, 0.5, P.cladGrey, { at: [gx, 0, gz] });
        b.beam([gx, 1.0, gz], [gx - s * 0.7, 1.0 + w / 2 - 0.6, gz], 0.1, 0.1, P.white, { jitter: false });
        for (const d of [0.3, 0.6, 0.9]) b.beam([gx - s * 0.7 * (d - 0.07), 1.0 + (w / 2 - 0.6) * (d - 0.07), gz], [gx - s * 0.7 * (d + 0.07), 1.0 + (w / 2 - 0.6) * (d + 0.07), gz], 0.11, 0.11, P.postRed, { jitter: false });
        b.cyl(0.06, 3.2, P.steel, { at: [gx + s * 0.9, 0, gz], segs: 6 });
        b.box(0.5, 0.5, 0.08, P.black, { at: [gx + s * 0.9, 2.1, gz + s * 0.06] });
        b.box(0.2, 0.2, 0.05, P.neonRed, { at: [gx + s * 0.9, 2.25, gz + s * 0.12] });
        b.cyl(0.14, 0.12, P.cladGrey, { at: [gx + s * 0.9, 3.2, gz], segs: 6 });
        b.box(0.7, 0.3, 0.04, P.white, { at: [gx + s * 0.9, 1.5, gz + s * 0.08] });
      }
    }
  });
}

/** A goods wagon on the track at z, `long` metres, its floor 1.2 m up. */
function wagon(L: Layers, x: number, z: number, long: number, body: number, kind: 'van' | 'open' | 'hopper'): void {
  const f = frame(x, 0.43, z);
  L.box(P.castIron, f, -long / 2, long / 2, 0.75, 1.15, -1, 1);
  for (const w of [-long * 0.3, long * 0.3]) for (const s of [-0.72, 0.72]) L.box(P.black, f, w - 0.45, w + 0.45, 0, 0.9, s - 0.06, s + 0.06);
  if (kind === 'van') {
    L.box(body, f, -long / 2 + 0.1, long / 2 - 0.1, 1.15, 3.2, -1.3, 1.3);
    L.box(P.cladGrey, f, -long / 2, long / 2, 3.2, 3.4, -1.1, 1.1);
  } else if (kind === 'open') {
    L.box(body, f, -long / 2 + 0.1, long / 2 - 0.1, 1.15, 2.2, -1.3, 1.3);
    L.box(P.black, f, -long / 2 + 0.3, long / 2 - 0.3, 2.2, 2.45, -1.05, 1.05);
  } else {
    L.box(body, f, -long / 2 + 0.2, long / 2 - 0.2, 1.6, 3.9, -1.4, 1.4);
    L.box(tint(body, -0.08), f, -long / 2 + 1.2, long / 2 - 1.2, 0.9, 1.6, -0.9, 0.9);
  }
}
/** A short track beside the line, with a lead to it. */
function siding(L: Layers, pts: P2[]): void {
  const zero = () => 0;
  L.strip(BALLAST, pts, -1.3, 1.3, zero, 0.2, 0.3);
  for (const s of [-1, 1]) L.strip(P.steel, pts, s * 0.7175 - 0.04, s * 0.7175 + 0.04, zero, 0.43, 0.2);
}

/** The goods yard west of the station, from the railway's first years until goods went by road. */
export const GOODS = { x0: -145, x1: -104, z: 200.5, since: 1852, until: 1992 };
/** The farmers' co-operative's silo. */
export const SILO = { x: -268, z: 234, since: 1955 };
const EAST_END = 860;

export const railProps: SiteProp[] = [
  {
    id: 'railway',
    since: 1849,
    build(b) {
      const L = new Layers();
      lay(L, -860, STATION.x - HX, [-330, STATION.x - HX - 1.2]);
      lay(L, STATION.x + HX, TGV.x - HX, [STATION.x + HX + 1.2, TGV.x - HX - 1.2]);
      lay(L, TGV.x + HX, VIADUCT.x0, [TGV.x + HX + 1.2, 400]);
      lay(L, VIADUCT.x0, VIADUCT.x1);
      lay(L, VIADUCT.x1, EAST_END);
      viaduct(L);
      L.add(b);
    },
  },
  {
    // the stretch where the high-speed station of 2007 will lay its own track
    id: 'railway-east',
    since: 1849,
    until: TGV.since,
    build(b) {
      const L = new Layers();
      lay(L, TGV.x - HX, TGV.x + HX, [TGV.x - HX + 1.2, TGV.x + HX - 1]);
      L.add(b);
    },
  },
  {
    // the goods shed, its siding and the coal stacks
    id: 'goods-yard',
    since: GOODS.since,
    until: GOODS.until,
    solid: true,
    build(b) {
      const L = new Layers();
      const z = GOODS.z;
      siding(L, [[GOODS.x0 + 3, z], [GOODS.x1 + 32, z], [GOODS.x1 + 50, z + 2.6], [GOODS.x1 + 76, TRACKS[0] - 0.5]]);
      L.box(P.gravel, frame(-118, 0, z - 6.4), -14, 16, -0.1, 0.06, -3.9, 4.2);
      // (at the east end, where the street leaves it room)
      const f = frame(-113, 0, z - 6);
      L.box(P.briqueNord, f, -9, 9, -0.2, 4.4, -5, 4);
      for (const s of [-1, 1]) L.of(P.briqueNord).tri(f(s * 9, 4.4, s * -4.5 - 0.5), f(s * 9, 4.4, s * 4.5 - 0.5), f(s * 9, 7.2, -0.5));
      for (const s of [-1, 1]) {
        const T = L.of(P.ardoise);
        const q: [Vec3, Vec3, Vec3, Vec3] = [f(-9.4, 4, s * 6.4 - 0.5), f(9.4, 4, s * 6.4 - 0.5), f(9.4, 7.3, -0.5), f(-9.4, 7.3, -0.5)];
        T.quad(...(s > 0 ? q : ([...q].reverse() as typeof q)));
      }
      for (const x of [-5, 0, 5]) for (const k of [false, true]) L.of(P.voletVert).pane(f, x - 1.3, x + 1.3, 0.2, 3, k ? -5.03 : 4.03, k);
      for (const [x, h] of [[-129, 1.3], [-125, 1.6]]) L.heap(0x26272a, frame(x, 0, z - 5), 0, 0, [[2.1, 0], [1.2, h * 0.7], [0, h]], 7);
      wagon(L, -131, z, 7, mix(P.briqueNord, P.oakDark, 0.5), 'van');
      wagon(L, -122.5, z, 7, P.oakDark, 'open');
      wagon(L, -114, z, 7, P.oakDark, 'open');
      L.add(b);
      b.collider(18.4, 9.4, { at: [-113, 0, z - 6.5] });
    },
  },
  {
    // the farmers' co-operative's grain silo by the line, landmark of the plain
    id: 'grain-silo',
    since: SILO.since,
    solid: true,
    build(b) {
      const [x0, z0] = [SILO.x - 10.2, SILO.z - 3.4];
      for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) b.cyl(3.4, 30, P.concrete, { at: [x0 + i * 6.8, 0, z0 + j * 6.8], segs: 12 });
      b.box(27.2, 3, 13.6, P.concreteWhite, { at: [x0 + 10.2, 30, z0 + 3.4] });
      b.box(6, 42, 7, P.concrete, { at: [x0 - 7.4, 0, z0 + 3.4] });
      b.box(6.6, 1, 7.6, P.concreteDark, { at: [x0 - 7.4, 42, z0 + 3.4] });
      const L = new Layers();
      const zs = z0 - 9;
      siding(L, [[x0 + 36, zs], [x0 - 24, zs], [x0 - 44, zs - 1.6], [x0 - 66, zs - 6], [x0 - 84, railZ(x0 - 84) + 1.3]]);
      for (let i = 0; i < 4; i++) wagon(L, x0 - 12 + i * 11.5, zs, 10.5, i % 2 ? 0x8f8a7c : 0x7d8a86, 'hopper');
      L.add(b);
      b.collider(41, 14.6, { at: [x0 + 6.8, 0, z0 + 3.4] });
    },
  },
  {
    // electrified in 1959: masts and wires over the tracks (the stations carry their own)
    id: 'catenary',
    since: 1959,
    build: (b) => overhead(b, [[-520, STATION.x - HX], [STATION.x + HX, TGV.x - HX], [TGV.x + HX, 640]]),
  },
  {
    id: 'catenary-east',
    since: 1959,
    until: TGV.since,
    build: (b) => overhead(b, [[TGV.x - HX, TGV.x + HX]]),
  },
  ...CROSSINGS.map(
    (c): SiteProp => ({
      id: `level-crossing-${c.id}-${c.form}`,
      since: c.since,
      until: c.until,
      build: (b) => levelCrossing(b, c.x, c.w, c.form),
    }),
  ),
];

function overhead(b: Builder, runs: [number, number][]): void {
  const L = new Layers();
  for (const [x0, x1] of runs) {
    const n = Math.max(1, Math.round((x1 - x0) / 46));
    for (let i = 0; i < n; i++) {
      let x = x0 + ((x1 - x0) * (i + 0.5)) / n;
      // (a mast that would stand in the roadway of a level crossing is set beside it)
      if (CROSSING_X.some((c) => Math.abs(x - c) < 6)) x -= 11;
      const f = frame(x, lie(x), railZ(x));
      L.box(P.steel, f, -0.13, 0.13, -0.3, 7.2, -3.95, -3.7);
      L.box(P.steel, f, -0.06, 0.06, 6.6, 6.72, -3.7, 2.6);
    }
    const pts = stretch(x0, x1);
    for (const t of TRACKS) L.strip(P.iron, offset(pts, t - RAIL_Z), -0.03, 0.03, lie, 6.1, 0.05);
  }
  L.add(b);
}
