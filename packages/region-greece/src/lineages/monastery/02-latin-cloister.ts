import { P, mix, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { DARK, Q, SOUTH, Tri, altar, arch, cross, pane, pitch, rect, wallX, wallZ, type Pt } from '../church/shared';
import { EARTH, OLD_LIME, TIMBER, WOOD, beds, court, stonework, well } from './shared';

/*
 * The church stands on the south, its middle line at x = CX; the cloister lies against its north side.
 * In the frame of the church: piers at x = -A and A, outer faces of the aisles at -W and W; the east wall
 * is at Z0 and the west front at Z1, with four bays between. In the cutaway the roofs of the nave and of
 * the south aisle are off, the south wall is low, and the ribs stand bare over all but the altar bay.
 */
const CX = 11, A = 3.9, W = 8, T = 1, Z0 = -20.5, Z1 = 14.5, I0 = Z0 + T, BAY = (Z1 - T - I0) / 4, FL = 0.2;
const LINES = [0, 1, 2, 3, 4].map((i) => I0 + i * BAY), MID = [0, 1, 2, 3].map((i) => I0 + (i + 0.5) * BAY);
const HA = 5.6, HR = 8, HN = 11.6, RISE = 3.2, SPRING = 6.7, CROWN = 4.4;
// the cloister: outer lines, garth lines
const X0 = -14.5, X1 = CX - W, C0 = -14, C1 = 3.5, WALK = 2.6, RW = 5.05;
const STONE = mix(P.porosStone, P.limestone, 0.25), PLAIN = mix(OLD_LIME, P.porosStone, 0.45), INNER = mix(P.limewashOld, P.porosStone, 0.3), TILE = P.coppi;

/** Height of a pointed arch (0 to 1 of its rise) at s, the share of the half-span from the middle. q is rise over half-span. */
const F = (s: number, q: number) => { const R = (1 + q * q) / 2; return Math.sqrt(Math.max(0, R * R - (Math.abs(s) - 1 + R) ** 2)) / q; };

/** An open round shaft, five sides and no ends. */
function tube(G: Tri, x: number, z: number, r: number, y0: number, y1: number, n = 5): void {
  const p = (i: number, y: number): Vec3 => [x + Math.sin((i / n) * Math.PI * 2) * r, y, z + Math.cos((i / n) * Math.PI * 2) * r];
  for (let i = 0; i < n; i++) G.quad(p(i, y0), p(i + 1, y0), p(i + 1, y1), p(i, y1));
}
/** A stone rib along a line of points: its underside and two sides. (ux, uz) points across it. */
function rib(G: Tri, pts: Vec3[], ux: number, uz: number, w = 0.13, h = 0.26): void {
  const o = (p: Vec3, s: number, dy: number): Vec3 => [p[0] + ux * w * s, p[1] + dy, p[2] + uz * w * s];
  for (let i = 0; i + 1 < pts.length; i++) {
    const p = pts[i], q = pts[i + 1];
    G.quad(o(p, -0.6, -h), o(p, 0.6, -h), o(q, 0.6, -h), o(q, -0.6, -h));
    for (const s of [1, -1]) G.quad(o(p, s * 0.6, -h), o(p, s, 0), o(q, s, 0), o(q, s * 0.6, -h));
    G.quad(o(p, 1, 0), o(p, -1, 0), o(q, -1, 0), o(q, 1, 0));
  }
}
/** The ribs of one bay, a wide and c deep from its middle, and its webs if `webs`. */
function vault(G: Tri, V: Tri | null, x: number, z: number, a: number, c: number, ys: number, rise: number, n = 5): void {
  const q = rise / a, at = (s: number, sx: number, sz: number): Vec3 => [x + sx * a * s, ys + rise * F(s, q), z + sz * c * s], d = Math.hypot(a, c);
  for (const sx of [1, -1]) for (const sz of [1, -1]) rib(G, Array.from({ length: n + 1 }, (_, i) => at(1 - i / n, sx, sz)), (c * sz) / d, (-a * sx) / d);
  if (V) for (let i = 0; i < n; i++) {
    const s = 1 - i / n, t = 1 - (i + 1) / n;
    for (const k of [1, -1]) { V.quad(at(s, k, -1), at(s, k, 1), at(t, k, 1), at(t, k, -1)); V.quad(at(s, -1, k), at(s, 1, k), at(t, 1, k), at(t, -1, k)); }
  }
}
/** A wall of cut stone with pointed arches along it: the outline from (u0, 0) to (u1, 0) and up to y1. */
const arcade = (u0: number, u1: number, y1: number, n: number, w: number, h: number): Pt[] => [[u0, 0], ...Array.from({ length: n }, (_, i) => arch(u0 + ((i + 0.5) * (u1 - u0)) / n, 0, w, h, w * 0.8, 3)).flat(), [u1, 0], [u1, y1], [u0, y1]];
const lancet = (u: number, y: number, w: number, h: number) => arch(u, y, w, h, w * 0.95, 3);

function abbeyChurch(b: Builder): void {
  const cut = b.cutaway, Lm = (Z0 + Z1) / 2, L = Z1 - Z0;
  b.box(W * 2 + 0.3, FL, L + 0.3, tint(STONE, -0.08), { at: [0, 0, Lm], ...Q });
  // ---- side walls: windows between buttresses that step in as they rise
  for (const s of [1, -1]) {
    const open = cut && s > 0, x = s * (W - T / 2), y = s > 0 ? 2.2 : 4.05, h = s > 0 ? 2.5 : 1.2;
    wallZ(b, rect(Z0, Z1, 0, open ? 1.1 : HA), x, T, STONE, open ? [] : MID.map((z) => lancet(z, y, 0.8, h)));
    if (!open) for (const z of MID) pane(b, 0.8, h, P.windowDark, [x + s * 0.25, y, z], s * SOUTH, 0.76);
    if (s > 0) for (const z of [Z0 + 0.5, LINES[1], LINES[2], LINES[3], Z1 - 0.5]) {
      b.box(0.85, open ? 1.1 : 2.6, 1, tint(STONE, -0.03), { at: [W + 0.42, 0, z], ...Q });
      if (!open) { b.box(0.5, 1.9, 0.9, tint(STONE, -0.03), { at: [W + 0.25, 2.6, z], ...Q }); b.shed(0.5, 0.9, 0.5, tint(STONE, -0.08), { at: [W + 0.25, 4.5, z], high: '-x', ...Q }); }
    }
    if (s > 0) stonework(b, L, open ? 1.1 : HA, [W, 0, Lm], SOUTH, open ? 24 : 70, 21, tint(STONE, -0.02), [], 0.1, 1.45);
  }
  // ---- the two rows of arches with the high wall over them
  for (const s of [1, -1]) {
    const open = cut && s > 0, S = 3.7, half = 0.62;
    const line: Pt[] = [[I0, S], ...MID.flatMap((z) => arch(z, S, BAY - half * 2, 3.35, 3.3, 5)), [Z1 - T, S]];
    if (cut) wallZ(b, [...line, [Z1 - T, open ? 7.6 : HN], [I0, open ? 7.6 : HN]], s * A, 0.8, open ? tint(INNER, 0.02) : INNER, open ? [] : MID.map((z) => lancet(z, 8.7, 0.9, 1.9)));
    else wallZ(b, rect(Z0, Z1, HR - 0.8, HN), s * A, 0.8, STONE, MID.map((z) => lancet(z, 8.7, 0.9, 1.9)));
    if (!open) for (const z of MID) pane(b, 0.9, 1.9, P.windowDark, [s * (A + 0.18), 8.7, z], s * SOUTH, 0.85);
  }
  // ---- east and west ends
  const end: Pt[] = cut ? [[W, 0], [W, 1.1], [A + 0.4, 1.1], [A + 0.4, HN], [0, HN + RISE], [-A - 0.4, HN], [-A - 0.4, HR], [-W, HA], [-W, 0]] : [[W, 0], [W, HA], [A + 0.4, HR], [A + 0.4, HN], [0, HN + RISE], [-A - 0.4, HN], [-A - 0.4, HR], [-W, HA], [-W, 0]];
  const eastWin: Pt[] = [[-2, 3.4], [0, 3.4], [2, 3.4]], side = (cut ? [-1] : [-1, 1]).map((s) => s * (A + W) / 2);
  wallX(b, end, Z0 + T / 2, T, STONE, [...eastWin.map(([x, y]) => lancet(x, y, 0.95, x ? 4 : 4.8)), ...side.map((x) => lancet(x, 2.4, 0.7, 2))]);
  for (const [x, y] of eastWin) pane(b, 0.95, x ? 4 : 4.8, P.windowDark, [x, y, Z0 + 0.3], Math.PI, 0.9);
  for (const x of side) pane(b, 0.7, 2, P.windowDark, [x, 2.4, Z0 + 0.3], Math.PI, 0.66);
  stonework(b, W * 2, HA, [0, 0, Z0], Math.PI, 44, 22, tint(STONE, -0.02), [...(cut ? [[-9, -4, 0.75, 9] as [number, number, number, number]] : []), [-2.7, 2.7, 3.2, 9], [-6.5, -5.3, 2.2, 5], [5.3, 6.5, 2.2, 5]], 0.1, 1.45);
  const dw = 2.1, dh = 3.9;
  wallX(b, [[-W, 0], ...lancet(0, 0, dw, dh), ...end], Z1 - T / 2, T, STONE, [lancet(-1.6, 6, 0.85, 3.1), lancet(1.6, 6, 0.85, 3.1), ...side.map((x) => lancet(x, 2.4, 0.7, 2))]);
  for (const x of [-1.6, 1.6]) pane(b, 0.85, 3.1, P.windowDark, [x, 6, Z1 - 0.3], 0, 0.8);
  for (const x of side) pane(b, 0.7, 2, P.windowDark, [x, 2.4, Z1 - 0.3], 0, 0.66);
  pane(b, dw, dh, tint(WOOD, -0.04), [0, 0, Z1 - 0.62], 0, dw * 0.95);
  // the doorway in three receding orders
  for (let i = 0; i < 2; i++) {
    const o = lancet(0, 0, dw + 0.5 + i * 0.6, dh + 0.24 + i * 0.32), k = lancet(0, 0, dw + i * 0.6, dh + i * 0.32);
    wallX(b, [...o, ...k.slice().reverse()], Z1 + 0.06 + i * 0.08, 0.16 + i * 0.12, tint(P.porosStone, i ? 0.05 : -0.05));
  }
  stonework(b, W * 2, HA, [0, 0, Z1], 0, 44, 23, tint(STONE, -0.02), [[-1.9, 1.9, 0, 5], [-6.5, -5.3, 2.2, 5], [cut ? 4 : 5.3, cut ? 9 : 6.5, cut ? 0.7 : 2.2, 9]], 0.1, 1.45);
  for (const s of [1, -1]) if (!(cut && s > 0)) { b.box(0.95, 6.2, 0.6, tint(STONE, -0.03), { at: [s * (A + 0.1), 0, Z1 + 0.3], ...Q }); b.shed(0.95, 0.6, 0.7, tint(STONE, -0.08), { at: [s * (A + 0.1), 6.2, Z1 + 0.3], ...Q }); }
  else b.box(0.95, 1.1, 0.6, tint(STONE, -0.03), { at: [s * (A + 0.1), 0, Z1 + 0.3], ...Q });
  cross(b, 0.9, P.iron, [0, HN + RISE, Z1 - T / 2]);
  // ---- roofs
  for (const s of [1, -1]) if (!(cut && s > 0)) pitch(b, 'x', s * (W + 0.3), HA - 0.1, s * (A + 0.38), HR, Z0 - 0.1, Z1 + 0.1, TILE, 0.95);
  if (!cut) for (const s of [1, -1]) pitch(b, 'x', s * (A + 0.75), HN - 0.2, 0, HN + RISE, Z0 - 0.15, Z1 + 0.15, TILE, 0.95);
  if (!cut) return;

  // ================================================================ inside
  b.box((W - T) * 2, 0.04, L - T * 2, tint(P.cotto, -0.06), { at: [0, FL, Lm], ...Q });
  b.box(A * 2 - 1, 0.2, BAY - 0.4, tint(P.porosStone, 0.02), { at: [0, FL, MID[0]], ...Q });
  // clustered piers: a square core turned to the points, four round shafts, base and capital
  const core = new Tri(), sh = new Tri(), S = 3.7;
  for (const s of [1, -1]) for (const [i, z] of LINES.entries()) {
    const x = s * A, free = i > 0 && i < 4, zz = i === 0 ? z + 0.1 : i === 4 ? z - 0.1 : z;
    if (free) { tube(core, x, zz, 0.62, FL, S, 8); b.box(1.55, 0.35, 1.55, tint(STONE, -0.05), { at: [x, FL, zz], ...Q }); b.box(1.5, 0.3, 1.5, tint(STONE, 0.05), { at: [x, S - 0.3, zz], ...Q }); for (const k of [1, -1]) tube(sh, x, zz + k * 0.6, 0.18, FL + 0.35, S - 0.3); }
    // the shaft towards the nave climbs to the springing of the high vault, the one behind to that of the aisle
    tube(sh, x - s * 0.62, zz, 0.2, FL + 0.35, SPRING);
    b.box(0.6, 0.28, 0.66, tint(STONE, 0.06), { at: [x - s * 0.62, SPRING - 0.1, zz], ...Q });
    if (free) tube(sh, x + s * 0.6, zz, 0.18, FL + 0.35, S - 0.3);
    if (s < 0) { tube(sh, -W + T + 0.05, zz, 0.2, FL, 3.1); b.box(0.5, 0.24, 0.6, tint(STONE, 0.06), { at: [-W + T + 0.12, 3, zz], ...Q }); }
  }
  core.put(b, tint(STONE, -0.02));
  sh.put(b, tint(STONE, 0.05));
  // ribs of the nave, and the webs over the altar bay and the north aisle
  const G = new Tri(), V = new Tri(), a = A - 0.45, n = 6;
  for (const [i, z] of MID.entries()) vault(G, i === 0 ? V : null, 0, z, a, BAY / 2, SPRING, CROWN, n);
  for (const z of LINES.slice(1, 4)) for (const s of [1, -1]) rib(G, Array.from({ length: n + 1 }, (_, i) => { const k = 1 - i / n; return [s * a * k, SPRING + CROWN * F(k, CROWN / a), z] as Vec3; }), 0, 1, 0.24, 0.3);
  const an = (W - T - A - 0.4) / 2, ax = -(A + 0.4 + an);
  for (const z of MID) vault(G, V, ax, z, an, BAY / 2, 3.2, 2, 3);
  G.put(b, tint(P.porosStone, 0.05));
  V.put(b, tint(INNER, 0.03));
  // keystones, the altar, the stalls of the choir and the screen between monks and lay brothers
  for (const z of MID) b.cyl(0.32, 0.3, P.porosStone, { at: [0, SPRING + CROWN - 0.34, z], segs: 8, ...Q });
  altar(b, 0, I0 + 2, 2.2, FL + 0.2);
  for (const s of [1, -1]) for (const [k, h] of [[0, 1.5], [1.05, 0.85]]) b.box(0.6, h, BAY * 1.1, tint(P.oak, k ? 0.03 : -0.05), { at: [s * (A - 1.15 - k), FL, MID[1] + 0.4], ...Q });
  b.box(A * 2 - 1.4, 1.8, 0.3, tint(STONE, 0.03), { at: [0, FL, LINES[2] + 0.5], ...Q });
  b.box(1.1, 1.78, 0.34, DARK, { at: [0, FL + 0.01, LINES[2] + 0.5], ...Q });
}

function cloister(b: Builder): void {
  const g = { x0: X0 + WALK, x1: X1 - WALK, z0: C0 + WALK, z1: C1 - WALK }, xm = (g.x0 + g.x1) / 2, zm = (g.z0 + g.z1) / 2, h = 3, c = tint(P.porosStone, 0.03), o = { w: 1.85, h: 2.45 };
  court(b, X0, X1, C0, C1, mix(P.paving, P.porosStone, 0.4));
  b.box(g.x1 - g.x0, 0.1, g.z1 - g.z0, P.winterGrass, { at: [xm, 0, zm], ...Q });
  // four walks: pointed arches on a low wall
  for (const z of [g.z0, g.z1]) { wallX(b, arcade(g.x0, g.x1, h, 5, o.w, o.h), z, 0.42, c); b.box(g.x1 - g.x0, 0.5, 0.5, tint(c, -0.05), { at: [xm, 0, z], ...Q }); }
  for (const x of [g.x0, g.x1]) { wallZ(b, arcade(g.z0, g.z1, h, 5, o.w, o.h), x, 0.4, c); b.box(0.5, 0.5, g.z1 - g.z0, tint(c, -0.05), { at: [x, 0, zm], ...Q }); }
  // one lean-to roof all round, mitred at the corners
  const R = new Tri(), K = new Tri(), yi = h - 0.05, ye = 3.85, e = 0.3, O = [[X0, C0], [X1, C0], [X1, C1], [X0, C1]], N = [[g.x0 + e, g.z0 + e], [g.x1 - e, g.z0 + e], [g.x1 - e, g.z1 - e], [g.x0 + e, g.z1 - e]];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4, p = (t: number, u: number, up: number): Vec3 => { const ox = O[i][0] + (O[j][0] - O[i][0]) * t, oz = O[i][1] + (O[j][1] - O[i][1]) * t, nx = N[i][0] + (N[j][0] - N[i][0]) * t, nz = N[i][1] + (N[j][1] - N[i][1]) * t; return [ox + (nx - ox) * u, ye + (yi - ye) * u + up, oz + (nz - oz) * u]; };
    R.quad(p(0, 0, 0.1), p(1, 0, 0.1), p(1, 1, 0.1), p(0, 1, 0.1));
    R.quad(p(0, 1, 0.1), p(1, 1, 0.1), p(1, 1, -0.08), p(0, 1, -0.08));
    for (let k = 0; k <= 16; k++) { const t = k / 16, d = 0.0075; K.quad(p(t - d, 0, 0.11), p(t, 0, 0.23), p(t, 1, 0.23), p(t - d, 1, 0.11)); K.quad(p(t, 0, 0.23), p(t + d, 0, 0.11), p(t + d, 1, 0.11), p(t, 1, 0.23)); }
  }
  R.put(b, TILE);
  K.put(b, tint(TILE, -0.04));
  well(b, xm, zm);
  for (const [x, z] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) beds(b, xm + x, zm + z, 3.2, 2.4, 2, P.leaf);

  // ---- the east range: chapter room below, dormitory above
  const er = { x: (X0 - RW + X1) / 2, w: X1 - X0 + RW, z: (Z0 + C0) / 2, d: C0 - Z0 };
  b.box(er.w, 6.6, er.d, PLAIN, { at: [er.x, 0, er.z], ...Q });
  b.tileRoof(er.w, er.d, 2, TILE, { at: [er.x, 6.6, er.z], system: 'laconian', detail: 'low', overhang: 0.3, wall: PLAIN, ...Q });
  stonework(b, er.w, 6.6, [er.x, 0, Z0], Math.PI, 50, 31, tint(PLAIN, -0.03), [], 0.1, 1.2);
  for (let i = 0; i < 8; i++) {
    const x = X0 - 4 + i * 2.75;
    for (const [f, z] of [[Math.PI, Z0 - 0.03], [0, C0 + 0.03]] as const) if (f || x > X0) pane(b, 0.45, 1.1, P.windowDark, [x, 4.6, z], f, 0.4);
    if (i % 2) pane(b, 0.7, 1.5, P.windowDark, [x, 1.4, Z0 - 0.03], Math.PI, 0.65);
  }
  pane(b, 1.5, 2.5, WOOD, [-5.75, 0.05, C0 + 0.04], 0, 1.3);
  for (const s of [1, -1]) pane(b, 1, 1.6, P.windowDark, [-5.75 + s * 1.9, 0.9, C0 + 0.04], 0, 0.9);
  // ---- the north range: the dining hall, high windows to the fields
  const nx = X0 - RW / 2;
  b.box(RW, 5.2, C1 - C0, PLAIN, { at: [nx, 0, (C0 + C1) / 2], ...Q });
  b.tileRoof(C1 - C0, RW, 1.9, TILE, { at: [nx, 5.2, (C0 + C1) / 2], rotY: SOUTH, system: 'laconian', detail: 'low', overhang: 0.3, wall: PLAIN, ...Q });
  stonework(b, C1 - C0, 5.2, [X0 - RW, 0, (C0 + C1) / 2], -SOUTH, 44, 32, tint(PLAIN, -0.03), [], 0.1, 1.2);
  for (const z of [-11.5, -8, -4.5, -1, 2]) pane(b, 0.75, 2.2, P.windowDark, [X0 - RW - 0.03, 1.9, z], -SOUTH, 0.7);
  pane(b, 1.4, 2.5, WOOD, [X0 + 0.03, 0.05, (C0 + C1) / 2], SOUTH, 1.2);
  pane(b, 0.8, 2.2, P.windowDark, [nx, 2, C1 + 0.03], 0, 0.75);
  // ---- the wall that closes the west walk, with a door for the lay brothers
  wallX(b, [[X0, 0], ...arch(-9.6, 0, 1.3, 2.3, 1.1, 3), [X1, 0], [X1, 3.9], [X0, 3.9]], C1 + 0.25, 0.5, PLAIN);
  stonework(b, X1 - X0, 3.9, [(X0 + X1) / 2, 0, C1 + 0.5], 0, 24, 33, tint(PLAIN, -0.03), [[-4.7, -3, 0, 2.6]], 0.1, 1.2);
}

function gateTower(b: Builder, x: number): void {
  const w = 6.6, z0 = 14.6, z1 = 21.2, h = 8.4, t = 1.2, gw = 2.9, gh = 4.1, zm = (z0 + z1) / 2, F = 0.7;
  b.group({ at: [x, 0, 0] }, () => {
    for (const s of [1, -1]) {
      b.box(t, h, z1 - z0, STONE, { at: [s * (w - t) / 2, 0, zm], ...Q });
      stonework(b, z1 - z0, h, [(s * w) / 2, 0, zm], s * SOUTH, 26, 41 + s, tint(STONE, -0.02), [], 0.1, 1.5);
      for (const z of [z1 - 0.5, z0 + 0.5]) { b.box(0.6, 4.6, 0.9, tint(STONE, -0.03), { at: [s * (w / 2 + 0.3), 0, z], ...Q }); b.shed(0.6, 0.9, 0.7, tint(STONE, -0.08), { at: [s * (w / 2 + 0.3), 4.6, z], high: s > 0 ? '-x' : '+x', ...Q }); }
    }
    const hw = w / 2 - t;
    for (const z of [z0 + F / 2, z1 - F / 2]) wallX(b, [[-hw, 0], ...arch(0, 0, gw, gh, gw * 0.75, 4), [hw, 0], [hw, h], [-hw, h]], z, F, STONE);
    // the vaulted passage with its ribs, and the floor of the room over it
    const G = new Tri(), V = new Tri();
    vault(G, V, 0, zm, hw, (z1 - z0) / 2 - F, 2.2, 2.4, 4);
    G.put(b, tint(P.porosStone, 0.05));
    V.put(b, INNER);
    b.box(hw * 2, 0.2, z1 - z0 - F * 2, INNER, { at: [0, 4.75, zm], ...Q });
    const k = arch(0, 0, gw, gh, gw * 0.75, 4), o = arch(0, 0, gw + 0.7, gh + 0.4, gw * 0.75 + 0.3, 4);
    wallX(b, [...o, ...k.slice().reverse()], z1 + 0.05, 0.18, tint(P.porosStone, 0.05));
    for (const s of [1, -1]) pane(b, 0.5, 1.5, P.windowDark, [s * 0.36, 5.6, z1 + 0.03], 0, 0.45);
    pane(b, 0.5, 1.5, P.windowDark, [0, 5.6, z0 - 0.03], Math.PI, 0.45);
    b.box(w + 0.4, 0.22, z1 - z0 + 0.2, tint(STONE, -0.06), { at: [0, h, zm], ...Q });
    b.tileRoof(w, z1 - z0, 1.7, TILE, { at: [0, h + 0.2, zm], form: 'hip', ridgeLen: 0.5, system: 'laconian', detail: 'low', overhang: 0.15, ...Q });
    // one leaf of the gate, standing open
    b.group({ at: [-gw / 2 + 0.05, 0.05, z1 - F - 0.1], rotY: 1.35 }, () => { wallX(b, [[0, 0], [1.4, 0], [1.4, 3.6], [0, 2.4]], 0, 0.12, WOOD); });
  });
}

export const latinCloister: BuildingDef = {
  id: 'latin-cloister',
  name: 'House of western monks',
  style: 'Early Gothic, Cistercian',
  date: 'about AD 1230',
  summary:
    'After 1204 French lords ruled the Peloponnese, and brought monks of their own rite. Cistercians, whose order began in Burgundy, built a house by the lake of Stymphalia about 1225. Its plan is that of the west: a long church with a flat east end, and a square walk round a garden for the monks alone. ' +
    'Pointed arches and stone ribs carry the vaults, so that the high wall can be opened for windows. Much of the stone came from the ruined Greek city beside it. The monks left within two generations, in the 1260s or by 1276. No later house of their kind is known in the district.',
  materials: ['cut limestone', 'reused ancient blocks', 'stone ribs and vaults', 'clay tiles', 'timber'],
  modelledOn:
    'Zaraka at Stymphalia, dug by Anastasios Orlandos in the 1920s and by Sheila Campbell of Toronto from 1993 to 1997: a church of four bays and a vaulted gatehouse still partly stand. A local guide gives the church as 35 by 15.7 metres, the size used here. The heights, the high windows and the roofs are assumed. No cloister stands at Zaraka, and the dig suggests that one was begun and never finished. This one is on the north, as at a small church of the Frankish quarter of Corinth. Its side, its form and the buildings round it are assumed.',
  influences: ['frankish-gothic'],
  lookFor: [
    { label: 'Pointed arches', note: 'Two arcs that meet in a point. They can be made tall or wide while the vaults keep one height.', at: [CX - A, 6.6, MID[2]] },
    { label: 'Ribs', note: 'Stone arches crossing from corner to corner of each bay. The thin vault between them is left out here, except over the altar and the north aisle.', at: [CX, SPRING + CROWN - 0.5, MID[2]] },
    { label: 'Clustered piers', note: 'Several round shafts are bundled into one support, and each goes on up as an arch or a rib.', at: [CX + A, 2.4, LINES[2] + 0.8] },
    { label: 'Cloister walk', note: 'A covered way round a garden, joining the church, the dining hall and the monks’ rooms.', at: [(X0 + X1) / 2, 2.6, C0 + WALK + 0.3] },
    { label: 'Gate tower', note: 'A vaulted passage with a room above. The one at Zaraka still stands in part. Its place in front of this house is assumed.', at: [-8.6, 5, 21.3] },
  ],
  build(b) {
    court(b, -19.4, 19.4, C1 + 0.5, 20.4, EARTH);
    b.group({ at: [CX, 0, 0] }, () => abbeyChurch(b));
    cloister(b);
    gateTower(b, -8.6);
    // the wall of the forecourt
    const wall = (x0: number, x1: number, z: number, seed: number) => { b.box(x1 - x0, 3.4, 0.7, PLAIN, { at: [(x0 + x1) / 2, 0, z], ...Q }); b.box(x1 - x0, 0.16, 0.95, TILE, { at: [(x0 + x1) / 2, 3.4, z], ...Q }); stonework(b, x1 - x0, 3.4, [(x0 + x1) / 2, 0, z + 0.35], 0, 26, seed, tint(PLAIN, -0.03), [], 0.1, 1.2); };
    wall(-19.8, -11.9, 20.7, 51);
    wall(-5.3, 19.8, 20.7, 52);
    for (const [s, z0] of [[-1, C1], [1, Z1]]) { const d = 20.4 - z0, h = b.cutaway && s > 0 ? 1.1 : 3.4; b.box(0.7, h, d, PLAIN, { at: [s * 19.45, 0, z0 + d / 2], ...Q }); if (h > 2) b.box(0.95, 0.16, d, TILE, { at: [s * 19.45, 3.4, z0 + d / 2], ...Q }); }
    // a fallen drum and blocks of the old city, waiting to be cut
    b.lasting(() => {
      b.log(0.5, 1.1, P.porosStone, { at: [1.6, 0, 16.6], segs: 10, ...Q });
      b.box(1.4, 0.6, 0.8, P.porosStone, { at: [3.4, 0, 17.8], rotY: 0.4, ...Q });
    });
    b.box(1.1, 0.5, 0.7, tint(P.marble, -0.05), { at: [0.2, 0, 18.2], rotY: -0.3, ...Q });
    b.beam([4.8, 0.1, 18.8], [5.6, 2.6, 19.9], 0.12, 0.12, TIMBER, Q);
    b.tree(7.5, { at: [-16.4, 0, 9.6], kind: 'cypress' });
    b.tree(4.4, { at: [-3, 0, 9.4], kind: 'olive' });
    b.light([-8.6, 0, 22], 2.2, 0xffc890);
    b.collider(W * 2 + 1, Z1 - Z0, { at: [CX, 0, (Z0 + Z1) / 2] });
    b.collider(X1 + 20, C0 - Z0, { at: [(X1 - 20) / 2, 0, (Z0 + C0) / 2] });
    b.collider(RW, C1 - C0, { at: [X0 - RW / 2, 0, (C0 + C1) / 2] });
    b.collider(X1 - X0, 0.6, { at: [(X0 + X1) / 2, 0, C1 + 0.25] });
    b.collider(8, 0.8, { at: [-15.9, 0, 20.7] });
    b.collider(25.2, 0.8, { at: [7.3, 0, 20.7] });
    for (const s of [1, -1]) { b.collider(1.9, 6.6, { at: [-8.6 + s * 2.4, 0, 17.9] }); b.collider(0.8, 6, { at: [s * 19.45, 0, 17.5] }); }
  },
};
