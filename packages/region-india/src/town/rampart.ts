import { P, mix, type Builder, type SiteProp } from '@ah/kit';
import { BANK, BANK_90 } from '../lineages/gate/01-mud-rampart';
import { Bag } from '../lineages/gate/shared';
import { GATE, RAMPART } from './plan';

/*
 * The rampart of about 300 BC: a crescent of earth from the river round to the river, with the
 * section of the gate plot's own length (lineages/gate/01-mud-rampart.ts), broken 18 m either side of
 * the gate for that plot. Raised about AD 90, left from about 400, and from then a low bank that
 * loses height century by century but never quite goes. The ditch silts up with it.
 */
type P2 = [number, number];
const V = (x: number, y: number, z: number): [number, number, number] => [x, y, z];

/** The line moved outwards by `d`, corners mitred, the two ends square to the river. */
export function offset(d: number): P2[] {
  const n = RAMPART.length;
  const out: P2[] = [];
  const normal = (i: number): P2 => {
    const [ax, az] = RAMPART[i];
    const [bx, bz] = RAMPART[i + 1];
    const L = Math.hypot(bx - ax, bz - az);
    return [(bz - az) / L, -(bx - ax) / L]; // to the left of the way it runs: outside
  };
  for (let i = 0; i < n; i++) {
    const a = normal(Math.max(0, i - 1));
    const c = normal(Math.min(n - 2, i));
    const k = 1 + a[0] * c[0] + a[1] * c[1];
    out.push([RAMPART[i][0] + ((a[0] + c[0]) * d) / k, RAMPART[i][1] + ((a[1] + c[1]) * d) / k]);
  }
  return out;
}
const HALF = 18;
/** The runs of the line, with the gate's own length left out. */
const RUNS: { seg: number; cut?: 'end' | 'start' }[] = [{ seg: 0 }, { seg: 1 }, { seg: 2, cut: 'end' }, { seg: 2, cut: 'start' }, { seg: 3 }, { seg: 4 }];
function ends(line: P2[], r: { seg: number; cut?: 'end' | 'start' }): [P2, P2] {
  let [a, c] = [line[r.seg], line[r.seg + 1]];
  if (r.cut === 'end') c = [GATE.x - HALF, a[1]];
  if (r.cut === 'start') a = [GATE.x + HALF, c[1]];
  return [a, c];
}

function bank(T: Bag, sec: P2[]): void {
  const lines = sec.map(([z]) => offset(z));
  for (const r of RUNS) {
    for (let i = 0; i + 1 < sec.length; i++) {
      const [a0, c0] = ends(lines[i], r);
      const [a1, c1] = ends(lines[i + 1], r);
      const [y0, y1] = [sec[i][1], sec[i + 1][1]];
      T.quad(V(a0[0], y0, a0[1]), V(a1[0], y1, a1[1]), V(c1[0], y1, c1[1]), V(c0[0], y0, c0[1]));
      T.quad(V(c0[0], y0, c0[1]), V(c1[0], y1, c1[1]), V(a1[0], y1, a1[1]), V(a0[0], y0, a0[1]));
    }
  }
  // the ends at the river, and at the gate
  for (const [k, seg] of [[0, 0], [1, 4]] as const) {
    const pts = lines.map((l) => l[seg + k]);
    for (let i = 1; i + 1 < pts.length; i++) for (const o of [[0, i, i + 1], [0, i + 1, i]]) T.tri(V(pts[o[0]][0], sec[o[0]][1], pts[o[0]][1]), V(pts[o[1]][0], sec[o[1]][1], pts[o[1]][1]), V(pts[o[2]][0], sec[o[2]][1], pts[o[2]][1]));
  }
  for (const x of [GATE.x - HALF, GATE.x + HALF]) {
    const pts = sec.map(([z, y]): [number, number, number] => [x, y, GATE.z - z]);
    for (let i = 1; i + 1 < pts.length; i++) {
      T.tri(pts[0], pts[i], pts[i + 1]);
      T.tri(pts[0], pts[i + 1], pts[i]);
    }
  }
}
function ditch(b: Builder, depth: number, slope: number, color: number): void {
  const near = offset(7);
  const far = offset(13.4);
  for (const r of RUNS) {
    const [a, c] = ends(near, r);
    const [e, f] = ends(far, r);
    // (the outline is a, c, f, e: its edges 1 and 3 carry on into the next length)
    b.dig([a, c, f, e], depth, { slope, color, open: [1, 3] });
  }
}
function fence(b: Builder, z: number, y: number, h: number): void {
  const line = offset(-z * -1);
  const T = new Bag();
  for (const r of RUNS) {
    const [a, c] = ends(line, r);
    const L = Math.hypot(c[0] - a[0], c[1] - a[1]);
    const n = Math.floor(L / 1.1);
    for (let i = 0; i < n; i++) {
      const p = (k: number, yy: number) => V(a[0] + ((c[0] - a[0]) * (i + k)) / n, yy, a[1] + ((c[1] - a[1]) * (i + k)) / n);
      const top = y + h - (i % 3) * 0.12;
      for (const [u, w] of [[0.06, 0.94], [0.94, 0.06]]) {
        T.quad(p(u, y), p(w, y), p(w, top - 0.3), p(u, top - 0.3));
        T.tri(p(u, top - 0.3), p(w, top - 0.3), p(0.5, top));
      }
    }
  }
  T.add(b, mix(P.oakDark, P.wattle, 0.4));
}

const earth = mix(P.mudWall, P.earth, 0.35);
const stage = (id: string, since: number, until: number | undefined, sec: P2[], green: number, more?: (b: Builder) => void): SiteProp => {
  const p: SiteProp = {
    id: `rampart-${id}`,
    since,
    build(b) {
      const T = new Bag();
      bank(T, sec);
      T.add(b, mix(earth, P.grassDry, green));
      more?.(b);
    },
  };
  if (until !== undefined) p.until = until;
  return p;
};
const MUD = mix(P.mud, P.earth, 0.4);
export const rampartProps: SiteProp[] = [
  stage('first', -300, -100, BANK, 0.4, (b) => {
    fence(b, -1.35, 5.7, 1.7);
    ditch(b, 2.4, 2.2, MUD);
  }),
  stage('neglected', -100, 90, BANK, 0.7, (b) => ditch(b, 2.4, 2.2, MUD)),
  stage('raised', 90, 400, BANK_90, 0.2, (b) => ditch(b, 2.4, 2.2, MUD)),
  stage('left', 400, 900, [[7.5, 0], [0.5, 5.2], [-5, 5], [-15, 0]], 0.7, (b) => ditch(b, 1.5, 3, MUD)),
  stage('worn', 900, 1550, [[9, 0], [2, 3.3], [-5, 3], [-16, 0]], 0.85, (b) => ditch(b, 0.8, 3, mix(MUD, P.grass, 0.5))),
  stage('low', 1550, undefined, [[9.5, 0], [2.5, 2], [-5, 1.8], [-16, 0]], 0.95),
];
