import { P, bus, lamp, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Q, RAIL, SHADE, STANDARD, ballast, bars, benches, boxes, people, platform, quad, rails, range, soup, wallRects, type Bx, type Rect, type V } from './shared';

/*
 * Stands alone on 84 x 50. Four electrified tracks run from edge to edge along X at the back; the hall
 * and the square are in front (+Z). A glazed footbridge crosses from the hall to both island platforms,
 * high enough to clear the wires.
 */
const E = 42, T = [-22.5, -13.1, -8.9, 0.5] as const, PY = 1.45;
const ISLES = [[-20.8, -14.8], [-7.2, -1.2]] as const;
const FL = 7.95, BT = 11.1, BX = 2; // floor and top of the bridge, and half its width
const DARK = 0x2b333b; // car and train glass: dark at night
const LED = 0xe4eeff;

/** The wave of a platform roof along the track. */
const wave = (x: number): number => 5.55 + 0.5 * Math.sin((x * Math.PI * 2) / 9.6);

function canopy(b: Builder, x0: number, x1: number, zc: number): void {
  const n = Math.round((x1 - x0) / 1.5), W = 3.05, top: number[] = [], under: number[] = [], edge: number[] = [];
  for (let i = 0; i < n; i++) {
    const p = x0 + ((x1 - x0) * i) / n, q = x0 + ((x1 - x0) * (i + 1)) / n, a = wave(p), c = wave(q);
    quad(top, [p, a, zc - W], [p, a, zc + W], [q, c, zc + W], [q, c, zc - W]);
    quad(under, [p, a - 0.2, zc - W], [q, c - 0.2, zc - W], [q, c - 0.2, zc + W], [p, a - 0.2, zc + W]);
    quad(edge, [p, a - 0.22, zc + W], [q, c - 0.22, zc + W], [q, c + 0.03, zc + W], [p, a + 0.03, zc + W]);
    quad(edge, [q, c - 0.22, zc - W], [p, a - 0.22, zc - W], [p, a + 0.03, zc - W], [q, c + 0.03, zc - W]);
  }
  for (const [x, s] of [[x0, -1], [x1, 1]] as const) {
    const y = wave(x), z = s * W;
    quad(edge, [x, y - 0.2, zc + z], [x, y - 0.2, zc - z], [x, y, zc - z], [x, y, zc + z]);
  }
  soup(b, top, P.cladWhite);
  soup(b, under, tint(P.cladWhite, -0.05));
  soup(b, edge, P.steelRoofBlue);
  // a pair of arms from each post
  const xs = range(Math.max(2, Math.round((x1 - x0) / 9.6)), x0 + 3.4, x1 - 3.4);
  boxes(b, xs.map((x): Bx => [x, PY, zc, 0.34, 2.4, 0.34]), P.cladGrey);
  bars(b, xs.flatMap((x): [V, V][] => [-1, 1].map((s): [V, V] => [[x, PY + 2.2, zc], [x, wave(x) - 0.22, zc + s * 2.5]])), 0.12, P.cladGrey);
  for (const x of xs) b.collider(0.4, 0.4, { at: [x, 0, zc] });
  const lit = range(xs.length - 1, (xs[0]! + xs[1]!) / 2, (xs.at(-2)! + xs.at(-1)!) / 2);
  boxes(b, lit.map((x): Bx => [x, 4.7, zc, 2.2, 0.08, 0.16]), P.windowLit, { under: true });
  boxes(b, lit.map((x): Bx => [x, 4.78, zc, 0.06, 0.9, 0.06]), P.cladGrey);
  for (const x of lit) b.light([x, PY, zc], 5.5, LED);
  // blank name boards and benches
  boxes(b, lit.map((x): Bx => [x + 2.4, 3.7, zc, 2.2, 0.55, 0.1]), P.steelRoofBlue, { under: true });
  benches(b, lit.slice(0, 2).map((x): V => [x, PY, zc]), P.steel, 2.2);
}

/** Masts, contact wires and the bearers that sag between them. */
function wires(b: Builder): void {
  const xs = [-38, -13, 12, 37], rows: [number, number[]][] = [[-24.45, [T[0]]], [-11, [T[1], T[2]]], [2.35, [T[3]]]];
  boxes(b, rows.flatMap(([z]) => xs.map((x): Bx => [x, 0, z, 0.24, 7.35, 0.24])), P.giSheet);
  const arm: [V, V][] = [];
  for (const [z, ts] of rows) for (const t of ts) for (const x of xs) {
    const s = Math.sign(t - z);
    arm.push([[x, RAIL + 6.55, z], [x, RAIL + 6.6, t]], [[x, RAIL + 5.4, z], [x, RAIL + 5.35, t + s * 0.3]]);
  }
  bars(b, arm, 0.055, P.steel);
  const o: number[] = [], pts = [-E, ...xs, E];
  const two = (a: V, c: V) => { const h = 0.022, lo = (p: V): V => [p[0], p[1] - h, p[2]], hi = (p: V): V => [p[0], p[1] + h, p[2]]; quad(o, lo(a), lo(c), hi(c), hi(a)); quad(o, lo(c), lo(a), hi(a), hi(c)); };
  for (const z of T) {
    two([-E, RAIL + 5.32, z], [E, RAIL + 5.32, z]);
    for (let i = 0; i + 1 < pts.length; i++) {
      const a = pts[i]!, c = pts[i + 1]!, L = c - a, drop = L > 10 ? 0.7 : 0.1, n = L > 10 ? 4 : 1;
      const at = (k: number): V => { const u = k / n; return [a + L * u, RAIL + 6.6 - drop * 4 * u * (1 - u), z]; };
      for (let k = 0; k < n; k++) two(at(k), at(k + 1));
      if (n > 1) for (let k = 1; k < n; k++) { const p = at(k); quad(o, [p[0] - 0.02, RAIL + 5.32, z], [p[0] + 0.02, RAIL + 5.32, z], [p[0] + 0.02, p[1], z], [p[0] - 0.02, p[1], z]); quad(o, [p[0] + 0.02, RAIL + 5.32, z], [p[0] - 0.02, RAIL + 5.32, z], [p[0] - 0.02, p[1], z], [p[0] + 0.02, p[1], z]); }
    }
  }
  soup(b, o, P.iron);
}

/** A plain train of double-deck coaches, red and white, with its engine at the +X end. */
function train(b: Builder, x0: number, z: number, coaches: number): void {
  const y0 = RAIL + 0.95, y1 = RAIL + 4.05, w = 1.375, Lc = 20, Le = 17;
  const white: Bx[] = [], red: Bx[] = [], under: Bx[] = [], roof: Bx[] = [], glass: number[] = [];
  for (let i = 0; i < coaches; i++) {
    const xc = x0 + Lc / 2 + i * (Lc + 0.4);
    white.push([xc, y0 + 0.45, z, Lc, y1 - y0 - 0.45, w * 2]);
    red.push([xc, y0, z, Lc, 0.45, w * 2 + 0.02]);
    under.push([xc, RAIL + 0.25, z, Lc - 1.4, 0.72, 2.4]);
    roof.push([xc, y1, z, Lc - 0.3, 0.2, 2.4]);
    for (const y of [y0 + 0.65, y0 + 1.95]) for (const s of [-1, 1]) for (const u of range(7, -7.6, 7.6)) {
      const zz = z + s * (w + 0.015), a = xc + u - s * 1.05, c = xc + u + s * 1.05;
      quad(glass, [a, y, zz], [c, y, zz], [c, y + 0.72, zz], [a, y + 0.72, zz]);
    }
  }
  const e = x0 + coaches * (Lc + 0.4), n = e + Le;
  under.push([e + Le / 2, RAIL + 0.25, z, Le - 2, 0.72, 2.4]);
  roof.push([e + Le / 2 - 0.8, y1, z, Le - 2.6, 0.2, 2.3]);
  white.push([e + Le / 2 - 0.8, y0 + 0.35, z, Le * 0.55, 0.5, w * 2 + 0.03]);
  boxes(b, white, P.cladWhite);
  boxes(b, red, P.cladRed);
  boxes(b, under, P.iron, { under: true });
  boxes(b, roof, P.cladGrey);
  const sec: [number, number][] = [[e, y0], [n, y0], [n, y0 + 1.2], [n - 1, y1], [e, y1]];
  const o: number[] = [];
  for (const s of [-1, 1]) for (let i = 1; i < 4; i++) {
    const p = (j: number): V => [sec[j]![0], sec[j]![1], z + s * w];
    if (s > 0) o.push(...p(0), ...p(i), ...p(i + 1)); else o.push(...p(0), ...p(i + 1), ...p(i));
  }
  for (let i = 1; i < 5; i++) { const [a, c] = [sec[i]!, sec[(i + 1) % 5]!]; quad(o, [a[0], a[1], z + w], [a[0], a[1], z - w], [c[0], c[1], z - w], [c[0], c[1], z + w]); }
  soup(b, o, P.cladRed);
  const g = (t: number, zz: number): V => [n - t + 0.02, y0 + 1.2 + t * 1.9 + 0.02, z + zz];
  quad(glass, g(0.15, 1.1), g(0.15, -1.1), g(0.85, -1.1), g(0.85, 1.1));
  soup(b, glass, P.windowDark);
  boxes(b, [-1, 1].map((s): Bx => [n, y0 + 0.6, z + s * 0.95, 0.08, 0.18, 0.3]), P.windowLit);
  bars(b, [[[e + 5, y1 + 0.2, z], [e + 6.6, y1 + 0.8, z]], [[e + 6.6, y1 + 0.8, z], [e + 5, RAIL + 5.25, z]], [[e + 5, RAIL + 5.27, z - 0.8], [e + 5, RAIL + 5.27, z + 0.8]]], 0.09, P.iron);
}

/** Parked cars as one mesh for each colour, about thirty triangles each. The nose is at +Z. */
function cars(b: Builder, list: readonly [x: number, z: number, turn: number][]): void {
  return b.loose(() => {
    const paint = [P.white, P.cladGrey, P.steel, P.cladRed, 0x3d5a78, P.white, 0x2a2d31], by = new Map<number, number[]>(), glass: number[] = [], tyre: Bx[] = [], roofs = new Map<number, number[]>();
    for (const [x, z, f] of list) {
      const c = b.pick(paint), o = by.get(c) ?? [], r = roofs.get(c) ?? [];
      by.set(c, o); roofs.set(c, r);
      const p = (u: number, y: number, v: number): V => [x + u * f, 0.05 + y, z + v * f];
      const ring = (out: number[], a: V[], d: V[]) => { for (let i = 0; i < 4; i++) quad(out, a[i]!, a[(i + 1) % 4]!, d[(i + 1) % 4]!, d[i]!); };
      const sq = (w: number, y: number, z0: number, z1: number): V[] => [p(-w, y, z1), p(w, y, z1), p(w, y, z0), p(-w, y, z0)];
      const lo = sq(0.88, 0.28, -2.1, 2.1), mid = sq(0.9, 0.86, -2.12, 2.05), sill = sq(0.84, 0.88, -1.75, 1.0), top = sq(0.66, 1.42, -1.2, 0.35);
      ring(o, lo, mid);
      quad(o, mid[0]!, mid[1]!, mid[2]!, mid[3]!);
      ring(glass, sill, top);
      quad(r, top[0]!, top[1]!, top[2]!, top[3]!);
      tyre.push([x, 0.05, z, 1.72, 0.3, 3.2]);
    }
    for (const [c, o] of by) soup(b, [...o, ...roofs.get(c)!], c);
    soup(b, glass, DARK);
    boxes(b, tyre, P.black);
  });
}

/** A steel roof over parked cars, tilted to the south, with panels. */
function shade(b: Builder, x0: number, x1: number, z0: number, z1: number): void {
  const y0 = 3.1, y1 = 3.75, o: number[] = [], pv: number[] = [];
  const yy = (z: number) => y0 + ((y1 - y0) * (z - z0)) / (z1 - z0);
  const slab = (h: number, k: number): V[] => [[x0 - k, yy(z1) + h, z1 + k], [x1 + k, yy(z1) + h, z1 + k], [x1 + k, yy(z0) + h, z0 - k], [x0 - k, yy(z0) + h, z0 - k]];
  const t = slab(0.12, 0), u = slab(0, 0);
  quad(o, t[0]!, t[1]!, t[2]!, t[3]!);
  quad(o, u[3]!, u[2]!, u[1]!, u[0]!);
  for (let i = 0; i < 4; i++) quad(o, u[i]!, u[(i + 1) % 4]!, t[(i + 1) % 4]!, t[i]!);
  soup(b, o, P.cladWhite);
  const nx = Math.round((x1 - x0) / 2.5), nz = Math.round((z1 - z0) / 2.2);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const a = x0 + 0.15 + ((x1 - x0 - 0.3) * i) / nx + 0.05, c = a + (x1 - x0 - 0.3) / nx - 0.1, e = z0 + 0.15 + ((z1 - z0 - 0.3) * j) / nz + 0.04, f = e + (z1 - z0 - 0.3) / nz - 0.08;
    quad(pv, [a, yy(f) + 0.15, f], [c, yy(f) + 0.15, f], [c, yy(e) + 0.15, e], [a, yy(e) + 0.15, e]);
  }
  soup(b, pv, P.solar);
  const zc = (z0 + z1) / 2, xs = range(4, x0 + 2.6, x1 - 2.6);
  boxes(b, xs.map((x): Bx => [x, 0.05, zc, 0.22, yy(zc) - 0.05, 0.22]), P.steel);
  bars(b, xs.flatMap((x): [V, V][] => [[[x, 2.3, zc], [x, yy(z0 + 0.8), z0 + 0.8]], [[x, 2.3, zc], [x, yy(z1 - 0.8), z1 - 0.8]]]), 0.1, P.steel);
  boxes(b, xs.map((x): Bx => [x + 0.5, yy(zc) - 0.1, zc, 0.9, 0.07, 0.14]), P.windowLit, { under: true });
  for (const x of [xs[0]!, xs[2]!]) b.light([x + 2, 0.05, zc], 5.5, LED);
  for (const x of xs) b.collider(0.3, 0.3, { at: [x, 0, zc] });
}

/** The glazed bridge, with a glass lift tower and a covered flight down to each platform. */
function footbridge(b: Builder): void {
  const z0 = -21, z1 = 5, L = z1 - z0, zc = (z0 + z1) / 2, frame = P.cladWhite;
  boxes(b, [[0, FL - 0.35, zc, BX * 2, 0.35, L], [0, BT - 0.25, zc, BX * 2 + 0.5, 0.25, L + 0.5]], frame, { under: true });
  boxes(b, [[0, BT, zc, BX * 2 - 0.4, 0.06, L - 0.4]], P.cladGrey);
  const n = 13, w = L / n, open = (z: number) => ISLES.some(([a, c]) => Math.abs(z - (a + c) / 2) < 1.3);
  const zs = range(n, z0 + w / 2, z1 - w / 2), h = BT - 0.25 - FL;
  wallRects(b, zs.map((z): Rect => [z, FL, w - 0.02, h]), P.glassBlue, [-BX, 0, 0], '-x', 0, { mat: 'glass' });
  wallRects(b, zs.filter((z) => !open(z)).map((z): Rect => [-z, FL, w - 0.02, h]), P.glassBlue, [BX, 0, 0], '+x', 0, { mat: 'glass' });
  wallRects(b, zs.filter(open).map((z): Rect => [-z, FL, w, h]), SHADE, [BX, 0, 0], '+x', 0);
  wallRects(b, [[0, FL, BX * 2, h]], P.glassBlue, [0, 0, z0], '-z', 0, { mat: 'glass' });
  boxes(b, range(n + 1, z0, z1).flatMap((z): Bx[] => [[-BX, FL, z, 0.12, h, 0.12], [BX, FL, z, 0.12, h, 0.12]]), frame);
  boxes(b, [-1, 1].map((s): Bx => [s * BX, FL + 1.05, zc, 0.16, 0.08, L]), frame, { under: true });
  // a brace in every bay turns each side into a girder
  bars(b, [-1, 1].flatMap((s) => range(n, z0, z1 - w).map((z, i): [V, V] => (i % 2 ? [[s * (BX + 0.08), FL, z], [s * (BX + 0.08), BT - 0.25, z + w]] : [[s * (BX + 0.08), BT - 0.25, z], [s * (BX + 0.08), FL, z + w]]))), 0.09, frame);
  for (const [a, c] of ISLES) {
    const z = (a + c) / 2, X0 = BX + 0.1, X1 = 14.2, m = 18, hw = 1.25;
    boxes(b, [-1.6, 1.6].flatMap((x) => [-1.5, 1.5].map((d): Bx => [x, PY, z + d, 0.4, FL - 0.35 - PY, 0.4])), P.concrete);
    for (const x of [-1.6, 1.6]) for (const d of [-1.5, 1.5]) b.collider(0.4, 0.4, { at: [x, 0, z + d] });
    // the lift
    const lx = -BX - 1.25;
    b.box(2.2, BT + 0.4 - PY, 2.4, P.glassBlue, { at: [lx, PY, z], mat: 'glass', ...Q });
    boxes(b, [[lx, BT + 0.4, z, 2.5, 0.25, 2.7], [lx, FL - 0.35, z, 2.3, 0.35, 2.5], [lx, 4.4, z, 2.3, 0.2, 2.5], ...[-1.1, 1.1].flatMap((x) => [-1.2, 1.2].map((d): Bx => [lx + x, PY, z + d, 0.14, BT + 0.4 - PY, 0.14]))], frame, { under: true });
    wallRects(b, [[z, PY, 1.3, 2.2]], P.steel, [lx - 1.1, 0, 0], '-x', 0.05);
    b.collider(2.3, 2.5, { at: [lx, 0, z] });
    // the flight, with a landing half way
    const tread: number[] = [], side: number[] = [], pane: number[] = [], roof: number[] = [];
    const xy: [number, number][] = [[X0, FL], [X0 + 0.9, FL]];
    const run = (X1 - X0 - 0.9 - 1.4) / m, rise = (FL - PY) / m;
    let x = X0 + 0.9, y = FL;
    for (let i = 0; i < m; i++) {
      y -= rise; xy.push([x, y]); x += run + (i === m / 2 - 1 ? 1.4 : 0); xy.push([x, y]);
    }
    for (let i = 0; i + 1 < xy.length; i++) {
      const [p, q] = [xy[i]!, xy[i + 1]!];
      quad(tread, [p[0], p[1], z + hw], [q[0], q[1], z + hw], [q[0], q[1], z - hw], [p[0], p[1], z - hw]);
    }
    const line: V[] = [[X0, FL, 0], [X0 + 0.9, FL, 0], [X0 + 0.9 + run * m / 2, FL - rise * m / 2, 0], [X0 + 2.3 + run * m / 2, FL - rise * m / 2, 0], [X1, PY, 0]];
    for (let i = 0; i + 1 < line.length; i++) {
      const [p, q] = [line[i]!, line[i + 1]!];
      const at = (v: V, dy: number, d: number): V => [v[0], Math.max(PY, v[1] + dy), z + d];
      for (const s of [1, -1]) for (const d of [hw, hw + 0.12]) {
        const out = (d > hw) === (s > 0), zz = s * d;
        const put = (l: number[], lo: number, hi: number) => (out ? quad(l, at(p, lo, zz), at(q, lo, zz), at(q, hi, zz), at(p, hi, zz)) : quad(l, at(q, lo, zz), at(p, lo, zz), at(p, hi, zz), at(q, hi, zz)));
        put(side, -0.4, 0.15); put(pane, 0.15, 1.1);
      }
      quad(side, at(p, -0.4, -hw - 0.12), at(q, -0.4, -hw - 0.12), at(q, -0.4, hw + 0.12), at(p, -0.4, hw + 0.12));
      const R = hw + 0.35;
      quad(roof, at(p, 2.85, R), at(q, 2.85, R), at(q, 2.85, -R), at(p, 2.85, -R));
      quad(roof, at(p, 2.7, -R), at(q, 2.7, -R), at(q, 2.7, R), at(p, 2.7, R));
      quad(roof, at(p, 2.7, R), at(q, 2.7, R), at(q, 2.85, R), at(p, 2.85, R));
      quad(roof, at(q, 2.7, -R), at(p, 2.7, -R), at(p, 2.85, -R), at(q, 2.85, -R));
    }
    soup(b, tread, P.concrete);
    soup(b, side, frame);
    soup(b, pane, P.glass);
    soup(b, roof, P.cladGrey);
    boxes(b, line.slice(1).flatMap(([px, py]) => [-1, 1].map((s): Bx => [px, py, z + s * (hw + 0.06), 0.1, 2.75, 0.1])), frame);
    boxes(b, [[line[2]![0] + 0.7, PY, z, 0.4, line[2]![1] - 0.4 - PY, 1.6]], P.concrete);
    b.collider(X1 - X0 - 3, 2.6, { at: [(X0 + X1 - 3) / 2, 0, z] });
    b.light([1, PY, z], 5, LED);
  }
}

const HX0 = -14, HX1 = 8, HZ0 = 5, HZ1 = 13, HH = 5.2;
/** The hall: stone wings, a glazed front set back under one flat roof, and the tall well of the stair. */
function hall(b: Builder): void {
  const stone = P.stoneCladding, gz = 9.4, xm = (HX0 + HX1) / 2;
  boxes(b, [[xm, 0, (HZ0 + HZ1) / 2 + 0.6, HX1 - HX0 + 0.8, 0.14, HZ1 - HZ0 + 1.6]], P.paving);
  boxes(b, [[xm, 0.14, (HZ0 + gz) / 2, HX1 - HX0, HH - 0.14, gz - HZ0], [HX0 + 2.6, 0.14, (gz + HZ1) / 2, 5.2, HH - 0.14, HZ1 - gz], [HX1 - 2.1, 0.14, (gz + HZ1) / 2, 4.2, HH - 0.14, HZ1 - gz]], stone);
  // open joints between the slabs
  const joint = tint(stone, -0.16), ys = [1.4, 2.65, 3.9];
  wallRects(b, ys.map((y): Rect => [-xm, y, HX1 - HX0, 0.04]), joint, [0, 0, HZ0], '-z', 0.02);
  for (const [f, x] of [['+x', HX1], ['-x', HX0]] as const) wallRects(b, ys.map((y): Rect => [f === '+x' ? -9 : 9, y, 8, 0.04]), joint, [x, 0, 0], f, 0.02);
  wallRects(b, ys.flatMap((y): Rect[] => [[HX0 + 2.6, y, 5.2, 0.04], [HX1 - 2.1, y, 4.2, 0.04]]), joint, [0, 0, HZ1], '+z', 0.02);
  boxes(b, [[xm, HH, 9.8, HX1 - HX0 + 1, 0.45, 11.2]], P.cladWhite, { under: true });
  boxes(b, [[xm, HH + 0.45, 9.8, HX1 - HX0 - 0.2, 0.03, 10.2]], mix(P.gravel, P.white, 0.4));
  for (const x of [-7.4, -2.5, 2.4]) { b.cyl(0.2, HH - 0.14, P.concreteWhite, { at: [x, 0.14, 14.7], segs: 10, ...Q }); b.collider(0.4, 0.4, { at: [x, 0, 14.7] }); }
  // the glass front, doors and the gates before it
  const gx0 = HX0 + 5.2, gx1 = HX1 - 4.2, gw = gx1 - gx0, gc = (gx0 + gx1) / 2;
  wallRects(b, range(7, gx0 + gw / 14, gx1 - gw / 14).map((x): Rect => [x, 0.14, gw / 7 - 0.1, HH - 0.5]), P.windowDark, [0, 0, gz], '+z', 0.04);
  boxes(b, [...range(8, gx0, gx1).map((x): Bx => [x, 0.14, gz + 0.06, 0.1, HH - 0.14, 0.14]), [gc, 2.7, gz + 0.06, gw, 0.1, 0.14]], P.cladWhite, { under: true });
  const gates = range(7, gx0 + 0.9, gx1 - 0.9);
  boxes(b, gates.map((x): Bx => [x, 0.14, 11.4, 0.26, 1.0, 1.7]), P.steel);
  boxes(b, gates.slice(1).map((x, i): Bx => [(x + gates[i]!) / 2, 0.35, 11.4, gates[1]! - gates[0]! - 0.3, 0.8, 0.05]), P.glass);
  boxes(b, gates.map((x): Bx => [x, 1.14, 12.0, 0.18, 0.05, 0.3]), P.windowLit);
  wallRects(b, [[HX0 + 2.6, 1.2, 3.2, 2.2], [HX1 - 2.1, 1.2, 2.4, 2.2]], P.windowDark, [0, 0, HZ1], '+z', 0.04);
  boxes(b, [[HX0 + 2.6, 3.7, HZ1 + 0.06, 3.6, 0.7, 0.12]], P.steelRoofBlue, { under: true });
  boxes(b, [gx0 + 2, gc, gx1 - 2].map((x): Bx => [x, HH - 0.07, 12.6, 1.6, 0.07, 0.2]), P.windowLit, { under: true });
  for (const x of [gx0 + 2, gx1 - 2]) b.light([x, 0.14, 13.4], 6, LED);
  wallRects(b, [[-5.6, 0.14, 1.2, 2.3], [11, 0.14, 1.2, 2.3]], P.cladGrey, [0, 0, HZ0], '-z', 0.04);
  wallRects(b, range(4, 8.4, 12.6).map((x): Rect => [x, 2.9, 0.9, 0.9]), P.windowDark, [0, 0, HZ0], '-z', 0.04);
  // the well: stair and lifts inside, up to the bridge
  const wx = 3.4, wy = HH + 0.45, wh = BT + 0.35 - wy;
  b.box(wx * 2, wh, 4.6, P.glassBlue, { at: [0, wy, 7.35], mat: 'glass', ...Q });
  boxes(b, [[0, wy + wh, 7.35, wx * 2 + 0.6, 0.3, 5.2], ...range(5, -wx, wx).flatMap((x): Bx[] => [[x, wy, 9.67, 0.12, wh, 0.1], [x, wy, 5.03, 0.12, wh, 0.1]]), ...[-1, 1].map((s): Bx => [s * (wx + 0.02), wy, 7.35, 0.1, wh, 0.12]), [0, wy + 2.7, 9.67, wx * 2, 0.1, 0.1]], P.cladWhite, { under: true });
  boxes(b, [[-wx + 0.55, wy, 7.35, 1.3, wh + 0.9, 4.9]], stone);
  b.collider(HX1 - HX0, gz - HZ0, { at: [xm, 0, (HZ0 + gz) / 2] });
  b.collider(5.2, HZ1 - gz, { at: [HX0 + 2.6, 0, (gz + HZ1) / 2] });
  b.collider(4.2, HZ1 - gz, { at: [HX1 - 2.1, 0, (gz + HZ1) / 2] });
  b.collider(gw, 1.7, { at: [gc, 0, 11.4] });
}

function build(b: Builder): void {
  // ---- the ground: ballast bed at the back, tar and paving in front
  b.box(E * 2, 0.05, 21.6, P.tarmac, { at: [0, 0, 14.2], ...Q });
  boxes(b, [[-14.6, 0.05, 10.2, 46.6, 0.07, 12.6]], P.paving);
  for (const z of T) { ballast(b, z, -E, E, 1.35); rails(b, z, -E, E, STANDARD, { pitch: 1.75, sleeper: P.concrete }); }
  for (const [a, c] of ISLES) {
    platform(b, -E, E, a, c, PY, ['+z', '-z'], P.concrete, P.paving, P.concreteWhite);
    boxes(b, [a + 0.75, c - 0.75].map((z): Bx => [0, PY, z, E * 2 - 0.2, 0.012, 0.3]), P.cream);
    for (const [x0, x1] of [[-40.8, -7.2], [15.6, 40.8]] as const) canopy(b, x0, x1, (a + c) / 2);
  }
  wires(b);
  b.loose(() => { train(b, -40.5, T[3], 3); });
  footbridge(b);
  hall(b);
  // the fence between the square and the track
  const fx = [...range(8, -E + 0.2, HX0 - 0.1), ...range(9, HX1 + 0.1, E - 0.2)];
  boxes(b, fx.map((x): Bx => [x, 0, 4.3, 0.08, 1.9, 0.08]), P.cladGrey);
  boxes(b, [0.4, 1.05, 1.7].flatMap((y): Bx[] => [[(-E + HX0) / 2, y, 4.3, E + HX0, 0.05, 0.04], [(HX1 + E) / 2, y, 4.3, E - HX1, 0.05, 0.04]]), P.cladGrey, { under: true });
  b.collider(E + HX0, 0.2, { at: [(-E + HX0) / 2, 0, 4.3] });
  b.collider(E - HX1, 0.2, { at: [(E + HX1) / 2, 0, 4.3] });

  // ---- buses: two stands along the kerb, with shelters
  for (const x of [-32, -17]) {
    boxes(b, [[x, 2.6, 14.6, 5.4, 0.12, 1.9]], P.cladWhite, { under: true });
    boxes(b, [-2.4, 0, 2.4].map((u): Bx => [x + u, 0.12, 13.9, 0.1, 2.5, 0.1]), P.cladGrey);
    boxes(b, [[x, 0.5, 13.85, 5, 1.8, 0.05]], P.glass, { under: true });
    boxes(b, [[x, 2.52, 14.7, 1.6, 0.08, 0.14]], P.windowLit, { under: true });
    b.light([x, 0.12, 15], 4.5, LED);
    b.collider(5, 0.3, { at: [x, 0, 13.85] });
  }
  benches(b, [[-32, 0.12, 14.3], [-17, 0.12, 14.3]], P.steel, 3);
  bus(b, [-31, 0.05, 18.4], Math.PI / 2, { modern: true });
  const mark: number[] = [], line = (x0: number, z0: number, x1: number, z1: number) => quad(mark, [x0, 0.065, z0], [x0, 0.065, z1], [x1, 0.065, z1], [x1, 0.065, z0]);
  for (const x of range(5, -2.6, 2.2)) line(x - 0.3, 16.7, x + 0.3, 24.6);
  for (const x of range(8, -40, -8)) line(x - 1.2, 21.1, x + 1.2, 21.25);

  // ---- bicycles by the hall
  b.loose(() => {
    const bx = range(9, -26.4, -18.4);
    bars(b, bx.flatMap((x): [V, V][] => [[[x, 0.12, 7.1], [x, 0.95, 7.1]], [[x, 0.95, 7.1], [x, 0.95, 7.9]], [[x, 0.95, 7.9], [x, 0.12, 7.9]]]), 0.06, P.steel);
    const spokes: [V, V][] = [], tyres: number[] = [];
    for (const x0 of [bx[0]!, bx[1]!, bx[4]!]) {
      const x = x0 + 0.2;
      spokes.push([[x, 0.46, 6.9], [x, 0.98, 7.2]], [[x, 0.98, 7.2], [x, 0.46, 7.5]], [[x, 0.98, 7.2], [x, 1.0, 7.8]], [[x, 0.46, 7.5], [x, 0.98, 7.8]], [[x, 1.12, 7.76], [x, 0.46, 7.98]]);
      for (const zc of [6.9, 7.98]) for (let i = 0; i < 8; i++) {
        const p = (k: number, r: number): V => [x, 0.46 + Math.sin((k * Math.PI) / 4) * r, zc + Math.cos((k * Math.PI) / 4) * r];
        quad(tyres, p(i, 0.28), p(i, 0.34), p(i + 1, 0.34), p(i + 1, 0.28)); quad(tyres, p(i + 1, 0.28), p(i + 1, 0.34), p(i, 0.34), p(i, 0.28));
      }
    }
    bars(b, spokes, 0.04, P.cladRed);
    soup(b, tyres, P.black);
  });

  // ---- the car park: three rows of twelve under roofs with solar panels
  const cx = range(12, 13.2, 40.2), pitch = (40.2 - 13.2) / 11;
  for (const x of range(13, 13.2 - pitch / 2, 40.2 + pitch / 2)) { line(x - 0.05, 5.2, x + 0.05, 9.8); line(x - 0.05, 15.0, x + 0.05, 24.4); }
  soup(b, mark, P.white);
  const lot: [number, number, number][] = [];
  for (const x of cx) for (const [z, f] of [[7.4, 1], [17.4, -1], [22, 1]] as const) if (b.chance(0.75)) { lot.push([x, z, f]); b.collider(1.8, 4.2, { at: [x, 0, z] }); }
  cars(b, lot);
  shade(b, 11.9, 41.5, 5.0, 10);
  shade(b, 11.9, 41.5, 14.9, 24.5);

  // ---- young trees in the paving, lamps, passengers
  const leaf: V[] = [[-39.5, 0.12, 8], [-34, 0.12, 8], [-28.6, 0.12, 8], [9.9, 0.05, 23.4]];
  b.lasting(() => {
    boxes(b, leaf.map(([x, y, z]): Bx => [x, y, z, 0.16, 2.6, 0.16]), P.oakSilver);
    for (const [x, y, z] of leaf) { b.blob(b.range(1.25, 1.6), b.pick([P.oliveLeaf, P.leafDark]), { at: [x, y + 3.2, z], stretch: [1, 0.9, 1] }); b.collider(0.3, 0.3, { at: [x, 0, z] }); }
  });
  for (const x of [-40.5, -24.5, -8]) lamp(b, 'modern', [x, 0.05, 23.8], Math.PI);
  people(b, [[-30, PY, -3], [-22, PY, -5.2], [22, PY, -3.2], [31, PY, -5], [25, PY, -16.4], [-1, 0.12, 15.8], [-4.4, 0.12, 13.9], [-20, 0.12, 15.6], [-33.4, 0.12, 15.7], [-12, 0.12, 15.8]], [P.steelRoofBlue, P.whitewash, P.cladRed, P.iron, P.khakiCanvas]);
}

export const fastStation: BuildingDef = {
  id: 'fast-station',
  name: 'Railway station of the electric line',
  style: 'Contemporary glass, steel and stone cladding',
  date: '2018',
  summary:
    'New stations replaced the old ones at Ramla in 2003 and at Lod, where the present building opened in 2020. The fast line from Ben Gurion Airport to Jerusalem opened in 2018 with the first electric trains of the national railway, and by 2022 the wires had reached Lod. ' +
    'The station is made for people who travel to work each day. They leave the car or the bus in front, pass a gate with a card, and cross the tracks by a bridge. A direct train is in Tel Aviv in well under an hour.',
  materials: ['steel frame', 'glass', 'thin stone cladding', 'concrete', 'aluminium sheet', 'copper wire', 'solar panels'],
  modelledOn: 'Generic, after the stations rebuilt at Ramla and Lod since 2003 and those of the fast line opened in 2018. It copies none of them, and it is smaller than Lod',
  lookFor: [
    { label: 'Glazed footbridge', note: 'Passengers may not cross the rails, so they walk above the wires. The braces turn each glass side into a deep girder.', at: [2.2, 9.6, -11] },
    { label: 'Lift tower', note: 'A lift to every platform lets a wheelchair, a pram or a suitcase reach any train.', at: [-3.3, 8.6, -4.2] },
    { label: 'Wave roof', note: 'Folding a thin sheet into waves makes it stiff, so one row of posts can carry it and both edges stay clear for passengers.', at: [24, 5.7, -1.4] },
    { label: 'Masts and wires', note: 'The wire over each track carries 25,000 volts. An electric engine gains speed faster than a diesel one and makes no smoke.', at: [12, 7.2, 2.35] },
    { label: 'Double-deck coaches', note: 'A second floor adds many seats without a longer train or a longer platform.', at: [-24, 3.4, 1.9] },
    { label: 'Ticket gates', note: 'A gate opens to a card. Nobody has to sell or punch a ticket, so the hall can be small.', at: [-2.5, 1.2, 12.3] },
    { label: 'Solar roofs', note: 'The panels shade the parked cars and make electricity at the same time.', at: [26, 3.7, 20] },
  ],
  build,
};
