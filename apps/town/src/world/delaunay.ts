/**
 * Delaunay triangulation of a few thousand points, for the ground along a river: the points lie on
 * the lines the ground must crease along (the edge of the water, the top of the bank), and the
 * triangulation joins them up along those lines.
 *
 * Points are added one at a time and the triangles round each are flipped until all are good
 * (Lawson). Give them in an order in which neighbours follow each other, or it is slow.
 * Returns the triangles as triples of point numbers, each winding so that it faces up.
 */
export function triangulate(xs: ArrayLike<number>, zs: ArrayLike<number>): Uint32Array {
  const n = xs.length;
  const X = new Float64Array(n + 3);
  const Z = new Float64Array(n + 3);
  let [x0, x1, z0, z1] = [Infinity, -Infinity, Infinity, -Infinity];
  for (let i = 0; i < n; i++) {
    X[i] = xs[i];
    Z[i] = zs[i];
    if (X[i] < x0) x0 = X[i];
    if (X[i] > x1) x1 = X[i];
    if (Z[i] < z0) z0 = Z[i];
    if (Z[i] > z1) z1 = Z[i];
  }
  const size = Math.max(x1 - x0, z1 - z0, 1) * 40;
  const [mx, mz] = [(x0 + x1) / 2, (z0 + z1) / 2];
  X[n] = mx - size;
  Z[n] = mz - size;
  X[n + 1] = mx + size;
  Z[n + 1] = mz - size;
  X[n + 2] = mx;
  Z[n + 2] = mz + size;
  // V: the corners of each triangle, anticlockwise in (x, z); A: the triangle across the edge opposite each corner
  const V = new Int32Array((2 * n + 8) * 3);
  const A = new Int32Array((2 * n + 8) * 3).fill(-1);
  let count = 1;
  V[0] = n;
  V[1] = n + 1;
  V[2] = n + 2;
  const turn = (a: number, b: number, c: number) => (X[b] - X[a]) * (Z[c] - Z[a]) - (Z[b] - Z[a]) * (X[c] - X[a]);
  const inside = (a: number, b: number, c: number, p: number) => {
    const ax = X[a] - X[p], az = Z[a] - Z[p], bx = X[b] - X[p], bz = Z[b] - Z[p], cx = X[c] - X[p], cz = Z[c] - Z[p];
    const A2 = ax * ax + az * az, B2 = bx * bx + bz * bz, C2 = cx * cx + cz * cz;
    return ax * (bz * C2 - B2 * cz) - az * (bx * C2 - B2 * cx) + A2 * (bx * cz - bz * cx);
  };
  const swapLink = (t: number, from: number, to: number) => {
    if (t < 0) return;
    for (let k = 0; k < 3; k++) if (A[t * 3 + k] === from) {
      A[t * 3 + k] = to;
      return;
    }
  };
  const stack: number[] = [];
  /** Make the edge opposite corner `k` of triangle `t` good, where that corner is the new point. */
  const settle = () => {
    while (stack.length) {
      const t = stack.pop()!;
      const p = V[t * 3];
      const o = A[t * 3];
      if (o < 0) continue;
      let k = 0;
      while (A[o * 3 + k] !== t) k++;
      const d = V[o * 3 + k];
      const b = V[t * 3 + 1];
      const c = V[t * 3 + 2];
      if (inside(p, b, c, d) <= 1e-7) continue;
      // flip: (p, b, c) and (d, c, b) become (p, b, d) and (p, d, c)
      const bd = A[o * 3 + ((k + 1) % 3)];
      const dc = A[o * 3 + ((k + 2) % 3)];
      const ob = V[o * 3 + ((k + 1) % 3)];
      // the neighbour of `o` across the edge that holds b and d is the one opposite c
      const [nb, nc] = ob === c ? [bd, dc] : [dc, bd];
      const pc = A[t * 3 + 1];
      V[t * 3] = p;
      V[t * 3 + 1] = b;
      V[t * 3 + 2] = d;
      const pb = A[t * 3 + 2];
      A[t * 3] = nb;
      A[t * 3 + 1] = o;
      A[t * 3 + 2] = pb;
      V[o * 3] = p;
      V[o * 3 + 1] = d;
      V[o * 3 + 2] = c;
      A[o * 3] = nc;
      A[o * 3 + 1] = pc;
      A[o * 3 + 2] = t;
      swapLink(nb, o, t);
      swapLink(pc, t, o);
      stack.push(t, o);
    }
  };
  let at = 0;
  for (let p = 0; p < n; p++) {
    // walk to the triangle that holds the point
    let t = at;
    let on = -1;
    for (let guard = 0; guard < count + 10; guard++) {
      const [a, b, c] = [V[t * 3], V[t * 3 + 1], V[t * 3 + 2]];
      const s0 = turn(b, c, p), s1 = turn(c, a, p), s2 = turn(a, b, p);
      const low = Math.min(s0, s1, s2);
      const k = low === s0 ? 0 : low === s1 ? 1 : 2;
      if (low < -1e-9 && A[t * 3 + k] >= 0) {
        t = A[t * 3 + k];
        continue;
      }
      on = Math.abs(low) <= 1e-9 && A[t * 3 + k] >= 0 ? k : -1;
      break;
    }
    if (on < 0) {
      const [a, b, c] = [V[t * 3], V[t * 3 + 1], V[t * 3 + 2]];
      const [na, nb, nc] = [A[t * 3], A[t * 3 + 1], A[t * 3 + 2]];
      const u = count++;
      const v = count++;
      // t = (p, b, c), u = (p, c, a), v = (p, a, b)
      V[t * 3] = p; V[t * 3 + 1] = b; V[t * 3 + 2] = c;
      A[t * 3] = na; A[t * 3 + 1] = u; A[t * 3 + 2] = v;
      V[u * 3] = p; V[u * 3 + 1] = c; V[u * 3 + 2] = a;
      A[u * 3] = nb; A[u * 3 + 1] = v; A[u * 3 + 2] = t;
      V[v * 3] = p; V[v * 3 + 1] = a; V[v * 3 + 2] = b;
      A[v * 3] = nc; A[v * 3 + 1] = t; A[v * 3 + 2] = u;
      swapLink(nb, t, u);
      swapLink(nc, t, v);
      stack.push(t, u, v);
    } else {
      // on the edge between t and o: each is cut in two
      const o = A[t * 3 + on];
      const a = V[t * 3 + on], b = V[t * 3 + ((on + 1) % 3)], c = V[t * 3 + ((on + 2) % 3)];
      let k = 0;
      while (A[o * 3 + k] !== t) k++;
      const d = V[o * 3 + k];
      const nab = A[t * 3 + ((on + 2) % 3)], nca = A[t * 3 + ((on + 1) % 3)];
      // (o runs d, c, b)
      const ndc = A[o * 3 + ((k + 2) % 3)], nbd = A[o * 3 + ((k + 1) % 3)];
      const u = count++;
      const v = count++;
      // t = (p, a, b), u = (p, c, a), o = (p, b, d), v = (p, d, c)
      V[t * 3] = p; V[t * 3 + 1] = a; V[t * 3 + 2] = b;
      A[t * 3] = nab; A[t * 3 + 1] = o; A[t * 3 + 2] = u;
      V[u * 3] = p; V[u * 3 + 1] = c; V[u * 3 + 2] = a;
      A[u * 3] = nca; A[u * 3 + 1] = t; A[u * 3 + 2] = v;
      V[o * 3] = p; V[o * 3 + 1] = b; V[o * 3 + 2] = d;
      A[o * 3] = nbd; A[o * 3 + 1] = v; A[o * 3 + 2] = t;
      V[v * 3] = p; V[v * 3 + 1] = d; V[v * 3 + 2] = c;
      A[v * 3] = ndc; A[v * 3 + 1] = u; A[v * 3 + 2] = o;
      swapLink(nca, t, u);
      swapLink(ndc, o, v);
      stack.push(t, u, o, v);
    }
    settle();
    at = t;
  }
  const out = new Uint32Array(count * 3);
  let m = 0;
  for (let t = 0; t < count; t++) {
    const [a, b, c] = [V[t * 3], V[t * 3 + 1], V[t * 3 + 2]];
    if (a >= n || b >= n || c >= n) continue;
    // (anticlockwise in x, z is clockwise seen from above, with z towards the viewer)
    out[m++] = a;
    out[m++] = c;
    out[m++] = b;
  }
  return out.subarray(0, m);
}
