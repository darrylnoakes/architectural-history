import { P, mix, tint, type SiteProp, type Vec3 } from '@ah/kit';
import { plots } from '../plots';
import { RAIL_Z } from './railway';
import { block, sizeOf, stays, type Block } from './sizes';
import { Layers, cart, frame, lowTree, rng, type Fr } from './small';

/*
 * The ground by the station before it was built over. The railway brings a goods yard: two sidings east of the station,
 * a shed with a loading platform, a crane, coal in its bays and a timber yard with a saw. Beside it the state's tobacco
 * works goes up on the avenue in 1887 (the monopoly employs hundreds of women, the tabacchine, in towns like this).
 * Market gardens lie on the other side of the tracks and west of the square, watered from wells with a wheel. Along the
 * streets ruled in 1885 to 1890 the plots stand pegged out and fenced, with bricks and sand on them, until each is
 * built on. The casa del fascio takes the works' place in 1934; lorries take the traffic after the war and the sidings
 * are lifted in the 1970s.
 */
const A = RAIL_Z - 1.125 - 4.6;
const B = A - 4.5;
const CINDER = 0x77726a;
const WALLS = mix(P.intonacoOchre, P.plaster, 0.35);

interface Ground extends Block {
  from: number;
  to: number;
  /** Built on (fields and trees keep well off), or only dug. */
  kind: 'plot' | 'thing';
}
const box = (x0: number, x1: number, z0: number, z1: number, from: number, to: number, kind: Ground['kind']): Ground => ({ ...block((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, 0), from, to, kind });

/** The gardens: [x0, x1, z0, z1, from, to]. */
const GARDENS: [number, number, number, number, number, number][] = [
  [-66, -30, 146, 187, 1866, 1905], [-66, -54, 146, 187, 1905, 1934], [-62, -14, 203, 244, 1868, 1953], [26, 78, 203, 246, 1868, 1953], [82, 126, 203, 238, 1876, 1953],
  // (the corner of the avenue, until the works are built there)
  [98, 140, 144, 159, 1866, 1886],
];
/** The plots of the new quarter before anybody builds on them. */
const LAID = plots.flatMap((p) => {
  const s = stays(p)[0];
  const old = /^(umbertino|ferrovia)-/.test(p.id) && p.x > 150 && s?.from > 1890 && s.from < 1920;
  // (and beyond the railway, where Viale Europa is laid in 1956)
  const boom = /^(oltre|binari)-/.test(p.id) && s?.from > 1957 && s.from < 1976;
  if (!old && !boom) return [];
  const { w, front, back } = sizeOf(p.lineage, s.stage);
  return [{ x: p.x, z: p.z, rotY: p.rotY, w, front, back, from: boom ? Math.max(1957, s.from - 7) : p.z < 160 ? 1887 : 1890, to: s.from, seed: p.seed }];
});
export const goodsGround: Ground[] = [
  box(26, 141, 160, 189.5, 1868, 1898, 'plot'),
  box(50, 141, 160, 189.5, 1898, 1934, 'plot'),
  box(26, 141, 178.5, 189.5, 1898, 1975, 'plot'),
  box(50, 88, 169, 189.5, 1934, 1975, 'plot'),
  box(54, 92, 144, 160, 1872, 1934, 'plot'),
  box(97, 141, 143.5, 160, 1886, 1934, 'plot'),
  ...GARDENS.map((g) => box(g[0], g[1], g[2], g[3], g[4], g[5], 'thing')),
  ...LAID.map((l): Ground => ({ ...block(l.x + (Math.sin(l.rotY) * (l.front - l.back)) / 2, l.z + (Math.cos(l.rotY) * (l.front - l.back)) / 2, l.w, l.front + l.back, l.rotY), from: l.from, to: l.to, kind: 'plot' })),
];

const O = frame(0, 0, 0);
type P3 = [number, number];
const smooth = (t: number) => t * t * (3 - 2 * t);

/** A single line on its ballast through points of the plan. */
function track(L: Layers, pts: P3[]): void {
  const side = pts.map(([x, z], i): [number, number, number, number] => {
    const [p, q] = [pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, i + 1)]];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return [x, z, -(q[1] - p[1]) / l, (q[0] - p[0]) / l];
  });
  const at = (i: number, o: number, y: number): Vec3 => [side[i][0] + side[i][2] * o, y, side[i][1] + side[i][3] * o];
  const strip = (color: number, o0: number, o1: number, y: number) => {
    for (let i = 0; i + 1 < pts.length; i++) L.of(color).quad(at(i, o1, y), at(i + 1, o1, y), at(i + 1, o0, y), at(i, o0, y));
  };
  strip(0x8d8778, -1.5, 1.5, 0.14);
  for (const s of [-0.7175, 0.7175]) strip(P.steel, s - 0.05, s + 0.05, 0.32);
  for (let i = 0; i + 1 < pts.length; i++) {
    const n = Math.max(1, Math.round(Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) / 1.5));
    for (let j = 0; j < n; j++) {
      const m = (o: number, t: number): Vec3 => {
        const [a, c] = [at(i, o, 0.2), at(i + 1, o, 0.2)];
        return [a[0] + (c[0] - a[0]) * t, 0.2, a[2] + (c[2] - a[2]) * t];
      };
      const [t0, t1] = [j / n, (j + 0.2) / n];
      L.of(0x5a4c40).quad(m(1.05, t0), m(1.05, t1), m(-1.05, t1), m(-1.05, t0));
    }
  }
}
/** From one line over to the next, and along it to a buffer stop. */
const turnout = (x0: number, z0: number, x1: number, z1: number, end: number): P3[] => {
  const out: P3[] = [];
  for (let i = 0; i <= 8; i++) out.push([x0 + ((x1 - x0) * i) / 8, z0 + (z1 - z0) * smooth(i / 8)]);
  for (let x = x1 - 12; x > end; x -= 12) out.push([x, z1]);
  out.push([end, z1]);
  return out;
};
const buffer = (L: Layers, x: number, z: number): void => {
  for (const s of [-0.7, 0.7]) L.box(P.oakDark, O, x - 0.5, x - 0.2, 0, 1.3, z + s - 0.12, z + s + 0.12);
  L.box(0x8c2f2a, O, x - 0.2, x, 0.85, 1.25, z - 1.1, z + 1.1);
};
/** A goods wagon: a van, an open one with a load, or a flat with timber. */
function wagon(L: Layers, x: number, z: number, kind: 'van' | 'open' | 'flat', load: number): void {
  const f = frame(x, 0.32, z);
  L.box(0x2a2a2c, f, -3.3, 3.3, 0.55, 0.9, -1.05, 1.05);
  for (const u of [-2, 2]) L.box(P.black, f, u - 0.45, u + 0.45, 0, 0.9, -0.8, 0.8);
  if (kind === 'van') {
    L.box(0x6a3f33, f, -3.2, 3.2, 0.9, 3, -1.25, 1.25);
    L.box(0x8a8880, f, -3.3, 3.3, 3, 3.18, -1.35, 1.35);
    for (const s of [1.27, -1.27]) L.box(0x54322a, f, -0.8, 0.8, 1, 2.8, s - 0.03, s + 0.03);
  } else if (kind === 'open') {
    L.box(0x5f5a52, f, -3.2, 3.2, 0.9, 1.9, -1.25, 1.25);
    L.heap(load, f, 0, 0, [[2.6, 1.9], [1.2, 2.35], [0, 2.45]], 8, 0.42);
  } else for (let i = 0; i < 3; i++) L.box(tint(load, i * 0.03), f, -3, 3, 0.9 + i * 0.35, 1.25 + i * 0.35, -1 + i * 0.25, 1 - i * 0.25);
}
/** A roof of two slopes along x. */
const roof = (L: Layers, x0: number, x1: number, z0: number, z1: number, y: number, rise: number, color: number, over = 0.6, wall?: number): void => {
  const m = (z0 + z1) / 2;
  const d = (z1 - z0) / 2;
  const low = y - (over * rise) / d;
  const [a, c] = [x0 - over, x1 + over];
  const T = L.of(color);
  const U = L.of(P.oakDark);
  for (const s of [1, -1]) {
    const z = m + s * (d + over);
    const q: Vec3[] = [[s > 0 ? a : c, low, z], [s > 0 ? c : a, low, z], [s > 0 ? c : a, y + rise, m], [s > 0 ? a : c, y + rise, m]];
    T.quad(q[0], q[1], q[2], q[3]);
    U.quad(q[3].map((v, i) => (i === 1 ? v - 0.12 : v)) as Vec3, q[2].map((v, i) => (i === 1 ? v - 0.12 : v)) as Vec3, q[1].map((v, i) => (i === 1 ? v - 0.12 : v)) as Vec3, q[0].map((v, i) => (i === 1 ? v - 0.12 : v)) as Vec3);
    if (wall !== undefined) L.of(wall).tri([s > 0 ? x1 : x0, y, m + s * d], [s > 0 ? x1 : x0, y, m - s * d], [s > 0 ? x1 : x0, y + rise, m]);
  }
};
const pane = (L: Layers, color: number, x0: number, x1: number, y0: number, y1: number, z: number, s: 1 | -1): void => {
  const [a, c] = s > 0 ? [x0, x1] : [x1, x0];
  L.of(color).quad([a, y0, z], [c, y0, z], [c, y1, z], [a, y1, z]);
};
/** An opening with a round head. */
const arched = (L: Layers, color: number, x: number, w: number, y0: number, y: number, z: number, s: 1 | -1): void => {
  pane(L, color, x - w / 2, x + w / 2, y0, y, z, s);
  for (let i = 0; i < 4; i++) {
    const [t, u] = [(i * Math.PI) / 4, ((i + 1) * Math.PI) / 4];
    L.of(color).tri([x, y, z], [x + (s * Math.cos(t) * w) / 2, y + (Math.sin(t) * w) / 2, z], [x + (s * Math.cos(u) * w) / 2, y + (Math.sin(u) * w) / 2, z]);
  }
};
const yardWall = (L: Layers, x0: number, z0: number, x1: number, z1: number, h: number, color: number): void => {
  if (Math.abs(x1 - x0) > Math.abs(z1 - z0)) {
    L.box(color, O, x0, x1, 0, h, z0 - 0.15, z0 + 0.15);
    L.box(tint(color, 0.06), O, x0, x1, h, h + 0.1, z0 - 0.22, z0 + 0.22);
  } else {
    L.box(color, O, x0 - 0.15, x0 + 0.15, 0, h, z0, z1);
    L.box(tint(color, 0.06), O, x0 - 0.22, x0 + 0.22, h, h + 0.1, z0, z1);
  }
};

/** The sidings, and the shed beside them. */
function sidings(L: Layers, year: number): void {
  const main = RAIL_Z - 1.125;
  const west = 32;
  L.of(CINDER).quad([27, 0.06, 189.6], [141, 0.06, 189.6], [141, 0.06, 178.6], [27, 0.06, 178.6]);
  L.of(CINDER).quad([51, 0.06, 178.6], [87, 0.06, 178.6], [87, 0.06, 169.4], [51, 0.06, 169.4]);
  track(L, turnout(138, main, 116, A, west));
  track(L, turnout(114, A, 94, B, west + 4));
  buffer(L, west, A);
  buffer(L, west + 4, B);
  // the shed: a platform along the siding, big doors, and eaves that reach out over the wagons and the carts
  const [x0, x1, z0, z1] = [54, 78, B - 11, B - 3.2];
  L.box(P.travertine, O, x0 - 5, x1 + 2, 0, 1, z0 + 1.4, B - 1.9);
  L.box(WALLS, O, x0, x1, 1, 5.4, z0 + 1.6, z1 + 0.2);
  L.box(mix(P.cotto, P.brickRed, 0.5), O, x0 - 0.06, x1 + 0.06, 1, 1.6, z0 + 1.54, z1 + 0.26);
  roof(L, x0, x1, z0 + 1.6, z1 + 0.2, 5.4, 1.7, mix(P.coppi, 0x8f7a62, 0.25), 1.5, WALLS);
  for (let i = 0; i < 4; i++) for (const s of [1, -1] as const) {
    const x = x0 + 3 + i * 6;
    const z = s > 0 ? z1 + 0.24 : z0 + 1.56;
    arched(L, tint(WALLS, 0.1), x, 3, 1, 3.1, z, s);
    arched(L, i % 2 ? 0x3f4a3a : P.windowDark, x, 2.5, 1, 3.1, z + s * 0.03, s);
  }
  const r = rng(77);
  for (let i = 0; i < 7; i++) {
    const [x, z, h] = [x0 - 4.4 + (i % 3) * 1.1, z0 + 2.6 + Math.floor(i / 3) * 1.3, 0.7 + r() * 0.5];
    if (i % 2) L.box([P.oak, P.pine, P.thatch][i % 3], O, x, x + 0.9, 1, 1 + h, z, z + 0.9);
    else L.heap(P.oak, O, x + 0.45, z + 0.45, [[0.36, 1], [0.46, 1.5], [0.36, 2], [0, 2]], 8);
  }
  // the yard crane: a timber jib on an iron post
  const c = frame(46, 0, B - 3.8, 0.6);
  L.heap(P.travertine, c, 0, 0, [[1.3, 0], [1.3, 0.7], [0, 0.7]], 8);
  L.box(P.castIron, c, -0.2, 0.2, 0.7, 5, -0.2, 0.2);
  L.of(P.castIron).quad(c(-0.1, 1.6, 0.2), c(0.1, 1.6, 0.2), c(0.1, 5.6, 4.2), c(-0.1, 5.6, 4.2));
  L.of(P.castIron).quad(c(0.1, 1.6, 0.05), c(-0.1, 1.6, 0.05), c(-0.1, 5.75, 4.2), c(0.1, 5.75, 4.2));
  L.box(P.castIron, c, -0.05, 0.05, 4.9, 5.05, 0, 4.1);
  L.box(P.castIron, c, -0.03, 0.03, 2, 5.6, 4.1, 4.16);
  wagon(L, 64, B, 'van', 0);
  wagon(L, 71, B, 'van', 0);
  wagon(L, 85, B, 'open', 0x2b2b2d);
  wagon(L, 52, A, 'flat', P.pine);
  wagon(L, 59, A, 'flat', P.oak);
  wagon(L, 97, A, 'open', 0x2b2b2d);
  wagon(L, 104, A, 'van', 0);
  // a column to water the engines, and a gauge for the loads
  // a wall to the town side, with the gate by the shed
  yardWall(L, 27, 178.9, 47, 178.9, 2.1, mix(WALLS, P.cotto, 0.2));
  if (year >= 1934) yardWall(L, 90, 178.9, 139, 178.9, 2.1, mix(WALLS, P.cotto, 0.2));
  L.box(P.castIron, O, 39.85, 40.15, 0, 3.4, B - 2.9, B - 2.6);
  L.box(P.castIron, O, 39.9, 40.1, 3.2, 3.4, B - 2.9, B - 0.3);
}
/** Coal in bays of old sleepers, with the merchants' huts. */
function coal(L: Layers): void {
  L.of(mix(CINDER, 0x3a3836, 0.4)).quad([92, 0.07, 178.6], [140, 0.07, 178.6], [140, 0.07, 161], [92, 0.07, 161]);
  for (let i = 0; i <= 5; i++) L.box(0x4a4038, O, 94 + i * 7, 94.3 + i * 7, 0, 1.7, 169.5, 177);
  L.box(0x4a4038, O, 94, 129.3, 0, 1.7, 169.2, 169.5);
  for (let i = 0; i < 5; i++) L.heap(i === 3 ? 0x6a4a34 : i === 4 ? 0x8a8577 : 0x29292b, O, 97.6 + i * 7, 173, [[3, 0], [2.1, 1.1 + (i % 3) * 0.3], [0.8, 1.9 + (i % 2) * 0.4], [0, 2.1 + (i % 2) * 0.4]], 9, 1.05);
  L.box(WALLS, O, 131.5, 136.5, 0, 2.8, 163, 167);
  roof(L, 131.5, 136.5, 163, 167, 2.8, 0.9, P.coppi, 0.4, WALLS);
  pane(L, P.oakDark, 133, 134, 0, 2.1, 167.04, 1);
  pane(L, P.windowDark, 134.8, 135.7, 1, 1.9, 167.04, 1);
  cart(L, frame(112, 0.07, 165.5, 1.3), 0x2b2b2d);
  cart(L, frame(122, 0.07, 164.5, -1.6), null);
}
/** Boards in the air to season, trunks, and a shed with the saw. */
function timber(L: Layers): void {
  L.of(mix(P.earth, P.thatch, 0.35)).quad([54, 0.07, 169.4], [91, 0.07, 169.4], [91, 0.07, 144.4], [54, 0.07, 144.4]);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const [x, z, h] = [57 + i * 8, 155.5 + j * 4.2, 1.1 + ((i * 5 + j * 3) % 4) * 0.5];
    for (let k = 0; k < 4; k++) L.box(tint([P.pine, P.oak, mix(P.pine, 0xb5aa94, 0.5)][(i + j) % 3], k % 2 ? 0.04 : -0.03), O, x + k * 0.06, x + 6 - k * 0.06, 0.15 + (k * h) / 4, 0.12 + ((k + 0.82) * h) / 4, z, z + 2.4);
  }
  for (let i = 0; i < 6; i++) {
    const [x, z] = [82.2 + (i < 3 ? i * 0.95 : (i - 3) * 0.95 + 0.48) + (i === 5 ? -1.4 : 0), 155];
    const y = i < 3 ? 0.42 : i < 5 ? 1.2 : 1.95;
    for (let k = 0; k < 6; k++) {
      const p = (t: number, w: number): Vec3 => [x + Math.cos((t * Math.PI) / 3) * 0.45, y + Math.sin((t * Math.PI) / 3) * 0.45, w];
      L.of(mix(P.oakDark, P.earth, 0.4)).quad(p(k + 1, z), p(k, z), p(k, z + 9), p(k + 1, z + 9));
      L.of(P.oak).tri(p(0, z + 9), p(k, z + 9), p(k + 1, z + 9));
      L.of(P.oak).tri(p(0, z), p(k + 1, z), p(k, z));
    }
  }
  // the saw shed, open to the yard, and its engine house with an iron chimney
  for (let i = 0; i <= 4; i++) for (const z of [145.4, 152.4]) L.box(P.oakDark, O, 57 + i * 4.5, 57.25 + i * 4.5, 0, 3.6, z, z + 0.25);
  roof(L, 57, 75.25, 145.4, 152.65, 3.6, 1.6, mix(P.coppi, 0x8f7a62, 0.35), 0.5, mix(P.oakDark, P.oak, 0.5));
  L.box(P.oak, O, 60, 70, 0.7, 0.95, 148.5, 149.6);
  L.box(mix(P.cotto, P.brickRed, 0.5), O, 77, 82, 0, 3.4, 145.6, 151.6);
  roof(L, 77, 82, 145.6, 151.6, 3.4, 1.2, P.coppi, 0.3, mix(P.cotto, P.brickRed, 0.5));
  pane(L, P.oakDark, 78.6, 80.2, 0, 2.3, 151.65, 1);
  L.heap(P.castIron, O, 80.8, 147.2, [[0.35, 3.4], [0.28, 10.5], [0.42, 10.6], [0, 10.6]], 7);
  L.heap(P.thatch, O, 73.5, 153.6, [[1.2, 0], [0.7, 0.7], [0, 1]], 7);
}
/** The tobacco works on the avenue: three floors of big windows, a gate in the middle, a court with planes, a stack. */
function tobacco(L: Layers): void {
  const wall = mix(P.intonacoCream, P.intonacoOchre, 0.4);
  const trim = mix(P.travertine, P.plaster, 0.3);
  const [x0, x1, z0, z1, H] = [98, 140, 144.6, 155.6, 9.6];
  L.box(wall, O, x0, x1, 0, H, z0, z1);
  L.box(mix(P.cotto, P.brickRed, 0.5), O, x0 - 0.05, x1 + 0.05, 0, 0.9, z0 - 0.05, z1 + 0.05);
  for (const y of [3.6, H - 0.35]) L.box(trim, O, x0 - 0.12, x1 + 0.12, y, y + 0.3, z0 - 0.12, z1 + 0.12);
  roof(L, x0, x1, z0, z1, H, 2, P.coppi, 0.7, wall);
  const n = 13;
  for (let i = 0; i < n; i++) for (const s of [-1, 1] as const) {
    const x = x0 + ((i + 0.5) * (x1 - x0)) / n;
    const z = s > 0 ? z1 : z0;
    const gate = i === 6;
    if (gate) {
      arched(L, trim, x, 3.3, 0, 2, z + s * 0.06, s);
      arched(L, P.oakDark, x, 2.7, 0, 2, z + s * 0.08, s);
    } else {
      arched(L, trim, x, 1.9, 1.1, 2.5, z + s * 0.04, s);
      arched(L, P.windowDark, x, 1.55, 1.2, 2.5, z + s * 0.06, s);
    }
    pane(L, trim, x - 0.95, x + 0.95, 4.5, 8.1, z + s * 0.04, s);
    pane(L, 0x46566a, x - 0.78, x + 0.78, 4.65, 7.95, z + s * 0.06, s);
    pane(L, trim, x - 0.04, x + 0.04, 4.65, 7.95, z + s * 0.075, s);
    for (const y of [5.7, 6.8]) pane(L, trim, x - 0.78, x + 0.78, y, y + 0.07, z + s * 0.075, s);
  }
  // the raised middle with the clock and the arms of the monopoly
  L.box(wall, O, 115.5, 122.5, H, H + 1.8, z0, z0 + 0.5);
  L.box(trim, O, 115.3, 122.7, H + 1.8, H + 2.05, z0 - 0.15, z0 + 0.6);
  L.of(P.white).tri([119.7, H + 0.4, z0 - 0.03], [118.3, H + 0.4, z0 - 0.03], [119, H + 1.65, z0 - 0.03]);
  // the drying sheds' stack: the engine that turns the cutters
  L.box(mix(P.cotto, P.brickRed, 0.4), O, 136.4, 138.8, 0, 2.2, 157.2, 159.6);
  L.heap(mix(P.cotto, P.brickRed, 0.4), O, 137.6, 158.4, [[1, 2.2], [0.62, 19], [0.85, 19.1], [0.85, 19.6], [0, 19.6]], 9);
}
const planes = (L: Layers, year: number): void => {
  // a row of planes along the yard road, and in the works' court
  for (const [x, z] of [[94.5, 146], [94.5, 153], [100, 158.4], [108, 158.4], [116, 158.4], [124, 158.4], [131, 158.4]] as P3[]) {
    if (year < 1886) continue;
    lowTree(L, 'plane', x, 0, z, year < 1905 ? 5.5 : 9.5, (x * 0.37) % 1);
  }
};
/** Beds of vegetables in long strips, a well with its wheel, canes, a hut. */
function garden(L: Layers, [x0, x1, z0, z1]: readonly number[], seed: number, year: number): void {
  const r = rng(seed);
  const soil = mix(P.earth, 0x6a5238, 0.4);
  const greens = [P.leaf, mix(P.leaf, P.olive, 0.5), 0x7f9a4a, mix(P.leafDark, P.leaf, 0.5), 0x9aa86a, 0x6f7a8a];
  L.of(mix(P.meadow, P.earth, 0.45)).quad([x0, 0.04, z1], [x1, 0.04, z1], [x1, 0.04, z0], [x0, 0.04, z0]);
  const across = Math.max(2, Math.round((x1 - x0) / 13));
  const W = (x1 - x0) / across;
  const well = Math.floor(r() * across);
  for (let i = 0; i < across; i++) {
    const [a, c] = [x0 + i * W + 0.9, x0 + (i + 1) * W - 0.9];
    for (let z = z0 + 1.2; z < z1 - 2.6; ) {
      const d = 3.2 + r() * 2.6;
      const e = Math.min(z1 - 1, z + d);
      if (i === well && z < (z0 + z1) / 2 && z + d > (z0 + z1) / 2 - 1) {
        z += 6.5;
        continue;
      }
      L.of(soil).quad([a, 0.1, e], [c, 0.1, e], [c, 0.1, z], [a, 0.1, z]);
      const kind = r();
      const color = greens[Math.floor(r() * greens.length)];
      if (kind < 0.72) for (let v = z + 0.55; v < e - 0.3; v += 0.95) L.box(color, O, a + 0.4, c - 0.4 - r() * 2, 0.1, 0.28 + kind * 0.45, v - 0.24, v + 0.24);
      else if (kind < 0.88) for (let v = z + 0.7; v < e - 0.3; v += 1.5) {
        // beans and tomatoes on canes
        const T = L.of(mix(P.leaf, P.thatch, 0.25));
        const q: Vec3[] = [[a + 0.5, 0.1, v + 0.4], [c - 0.5, 0.1, v + 0.4], [c - 0.5, 1.8, v], [a + 0.5, 1.8, v], [a + 0.5, 0.1, v - 0.4], [c - 0.5, 0.1, v - 0.4]];
        T.quad(q[0], q[1], q[2], q[3]);
        T.quad(q[5], q[4], q[3], q[2]);
      }
      z = e + 0.9;
    }
  }
  // the well, an iron wheel of buckets turned by a donkey, and the tank
  const [wx, wz] = [x0 + (well + 0.5) * W, (z0 + z1) / 2 + 0.6];
  L.heap(P.travertine, O, wx - 1.5, wz, [[1.05, 0], [1.05, 0.7], [0.7, 0.7], [0.7, 0.3], [0, 0.3]], 8);
  L.box(P.castIron, O, wx - 1.56, wx - 1.44, 0.7, 1.9, wz - 0.06, wz + 0.06);
  L.box(P.oak, O, wx - 3.8, wx - 1.3, 1.75, 1.85, wz - 0.05, wz + 0.05);
  L.box(P.travertine, O, wx + 0.6, wx + 3.4, 0, 0.75, wz - 1, wz + 1);
  L.of(P.water).quad([wx + 0.75, 0.76, wz + 0.85], [wx + 3.25, 0.76, wz + 0.85], [wx + 3.25, 0.76, wz - 0.85], [wx + 0.75, 0.76, wz - 0.85]);
  // the gardener's hut against the edge, fruit trees, a fence of canes
  const h = x0 + 2 + r() * Math.max(1, x1 - x0 - 9);
  L.box(year < 1900 ? mix(P.plaster, P.cotto, 0.3) : P.brickRed, O, h, h + 3.6, 0, 2.3, z1 - 3.4, z1 - 0.6);
  roof(L, h, h + 3.6, z1 - 3.4, z1 - 0.6, 2.3, 0.7, P.coppi, 0.3, mix(P.plaster, P.cotto, 0.3));
  pane(L, P.oakDark, h + 1.2, h + 2.1, 0, 1.8, z1 - 3.44, -1);
  for (let z = z0 + 4; z < z1 - 5; z += 7.5) for (const x of [x0 + 0.5, x1 - 0.5]) if (r() > 0.35) lowTree(L, r() < 0.5 ? 'fruit' : 'mulberry', x, 0, z, 3.4 + r() * 1.2, r());
}
/** A plot pegged out for sale: posts and rails, a board, bricks, sand and lime, a shed once the building is near. */
function laid(L: Layers, l: (typeof LAID)[number], near: boolean): void {
  const f: Fr = frame(l.x, 0, l.z, l.rotY);
  const r = rng(l.seed + 5);
  const [a, b0, b1] = [l.w / 2 - 0.25, l.front - 0.6, -l.back + 0.4];
  L.of(mix(P.earth, P.gravel, near ? 0.5 : 0.25)).quad(f(-a, 0.045, b0), f(a, 0.045, b0), f(a, 0.045, b1), f(-a, 0.045, b1));
  const post = (x: number, z: number) => L.box(P.oak, f, x - 0.05, x + 0.05, 0, 1.1, z - 0.05, z + 0.05);
  const n = Math.round((a * 2) / 3.2);
  for (let i = 0; i <= n; i++) post(-a + (a * 2 * i) / n, b0);
  for (const y of [0.55, 0.95]) L.box(P.oak, f, -a, a, y, y + 0.07, b0 - 0.03, b0 + 0.03);
  for (let i = 1; i <= 4; i++) for (const s of [-a, a]) post(s, b0 + ((b1 - b0) * i) / 4);
  L.box(P.white, f, -0.9 + r(), 0.9 + r(), 1.3, 2.3, b0 - 0.3, b0 - 0.24);
  for (const x of [-0.3, 0.9]) L.box(P.oakDark, f, x, x + 0.08, 0, 1.4, b0 - 0.34, b0 - 0.26);
  const m = (b0 + b1) / 2;
  if (!near) {
    // (let meanwhile to a neighbour for beans and hens)
    for (let i = 0; i < 4; i++) L.box(mix(P.leaf, P.olive, r() * 0.6), f, -a + 1, a * 0.5, 0.05, 0.4, m - 3 + i * 1.3, m - 2.4 + i * 1.3);
    return;
  }
  // the trenches of the foundations, and what has been carted in
  const ditch = L.of(0x4f4236);
  for (const z of [b0 - 2.2, m, b1 + 3]) ditch.quad(f(-a + 0.8, 0.06, z + 0.4), f(a - 0.8, 0.06, z + 0.4), f(a - 0.8, 0.06, z - 0.4), f(-a + 0.8, 0.06, z - 0.4));
  for (const x of [-a + 1.2, a - 1.2]) ditch.quad(f(x - 0.4, 0.06, b0 - 2.2), f(x + 0.4, 0.06, b0 - 2.2), f(x + 0.4, 0.06, b1 + 3), f(x - 0.4, 0.06, b1 + 3));
  for (let i = 0; i < 3; i++) L.box(tint(P.brickRed, i * 0.03 - 0.03), f, -a * 0.6 + i * 1.7, -a * 0.6 + 1.4 + i * 1.7, 0, 1 + (i % 2) * 0.3, m + 1.2, m + 2.6);
  L.heap(mix(P.crop, P.gravel, 0.5), f, a * 0.45, m - 2.5, [[1.7, 0], [0.9, 0.8], [0, 1.15]], 8);
  L.heap(P.white, f, -a * 0.35, m - 2.8, [[1, 0], [0.5, 0.35], [0, 0.45]], 7);
  L.box(P.oak, f, a - 4.2, a - 1.8, 0, 2, b1 + 0.6, b1 + 2.4);
}

const one = (id: string, since: number, until: number, draw: (L: Layers, g: (x: number, z: number) => number) => void, solid?: (add: (x0: number, x1: number, z0: number, z1: number) => void) => void): SiteProp => ({
  id, since, until, ...(solid ? { solid: true } : {}),
  build(b, g) {
    const L = new Layers();
    draw(L, g);
    L.add(b);
    solid?.((x0, x1, z0, z1) => b.collider(x1 - x0, z1 - z0, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2] }));
  },
});
const shed = (add: (x0: number, x1: number, z0: number, z1: number) => void) => add(49, 80, B - 9.6, B - 1.9);
export const goodsProps: SiteProp[] = [
  one('goods-yard-sidings', 1868, 1934, (L) => sidings(L, 1868), shed),
  one('goods-yard-sidings-2', 1934, 1975, (L) => sidings(L, 1934), shed),
  one('goods-yard-coal', 1870, 1934, (L) => coal(L), (add) => add(131.5, 136.5, 163, 167)),
  one('goods-yard-timber', 1872, 1934, (L) => timber(L), (add) => {
    for (let i = 0; i < 3; i++) add(57 + i * 8, 63 + i * 8, 155.5, 166.3);
    add(77, 82, 145.6, 151.6);
  }),
  one('tobacco-works', 1887, 1934, (L) => tobacco(L), (add) => add(98, 140, 144.6, 155.6)),
  one('tobacco-works-planes-1', 1887, 1905, (L) => planes(L, 1887)),
  one('tobacco-works-planes-2', 1905, 1934, (L) => planes(L, 1905)),
  ...GARDENS.map((g, i) => one(`market-garden-${i + 1}`, g[4], g[5], (L) => garden(L, g, 31 + i * 7, g[4]))),
  ...LAID.flatMap((l, i) => {
    const turn = Math.max(l.from, l.to - 3);
    return [...(turn > l.from ? [one(`building-plot-${i + 1}-let`, l.from, turn, (L) => laid(L, l, false))] : []), one(`building-plot-${i + 1}`, turn, l.to, (L) => laid(L, l, true))];
  }),
];
