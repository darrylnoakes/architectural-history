import { P, mix, smoothstep, tint, type Builder, type SiteProp } from '@ah/kit';
import { BRANCH_X, beside, curve, heading, type P2 as Pt } from './plan';
import { Layers, rng, tree } from './small';

type B = Builder;

/** The outline of a strip along a line from station i0 to i1, `half(i)` wide each side: up one bank and back down the other. */
function strip(line: Pt[], i0: number, i1: number, half: (i: number) => number): Pt[] {
  const out: Pt[] = [];
  for (let i = i0; i <= i1; i++) out.push(beside(line, i, half(i)));
  for (let i = i1; i >= i0; i--) out.push(beside(line, i, -half(i)));
  return out;
}

/** A ring of n points r metres round a centre. */
function ring(c: Pt, r: number, n: number): Pt[] {
  return Array.from({ length: n }, (_, k): Pt => [c[0] + r * Math.cos((k / n) * Math.PI * 2), c[1] + r * Math.sin((k / n) * Math.PI * 2)]);
}

/** A level sheet of water inside an outline, its underside at y. */
function waterSheet(b: B, pts: Pt[], y: number) {
  b.extrude(pts, 0.06, P.water, { at: [0, y + 0.03, 0], rot: [Math.PI / 2, 0, 0], mat: 'glass', jitter: false });
}

/**
 * The run in the woods north-west of the town, which the house of 1937 (a plot at -150, -396) is built over. The
 * house digs its own reach of it, 25 m from west to east: a shallow reach, a ledge the water falls over, and a pool
 * below. `LEDGE` is that reach in the town's own numbers, so that what the site digs above and below it meets it.
 */
export const LEDGE = { x0: -162.6, falls: -147, x1: -137.4, z: -392, up: 1.4, down: 3.4 };
const RUN_BED = mix(P.gravel, P.gritstone, 0.5);
const RUN_ROCK = tint(P.gritstone, 0.04);
/**
 * Above the house, going upstream. The run rises at a spring in a hollow of the farmland to the north-west, six
 * metres above the town, comes down the slope to the plain, passes under the branch railroad of 1903 in a stone
 * culvert and bends round behind the lot next door to reach the house from the west.
 */
export const RUN_UP = curve(
  [
    [-160.5, -392], [-160.8, -392], [-163.8, -392], [-167, -392.1], [-170.5, -393], [-174, -395.3], [-178, -398.8], [-183, -402.8], [-190, -407],
    [-200, -411.5], [-212, -416.5], [-224, -422], [-234, -427.5], [-241, -431], [-245, -432], [-248, -432], [-252, -432], [-255, -432], [-259, -433],
    [-264, -436.5], [-269, -443], [-274, -452], [-279, -465], [-284, -480], [-289, -496], [-295, -513], [-301, -530], [-308, -547], [-315, -563],
    [-322, -578], [-328, -590],
  ],
  1.5,
);
/**
 * Below the house, going downstream. The pool under the falls lies lower than the river, and the land rises on every
 * side of the town but the river's, so the run cannot reach it above ground: as runs do on the limestone of the
 * valley floor, it goes on sixty metres in its gully and sinks at the foot of a rock face in the woods.
 */
export const RUN_DOWN = curve(
  [[-139.2, -392], [-138.6, -392], [-135.6, -392], [-132.6, -392.1], [-129.5, -393], [-125.5, -395.3], [-121.5, -399], [-117.5, -403.5], [-113.5, -408.5], [-109.5, -414], [-105.5, -419.5], [-102, -424.5], [-99, -428.8]],
  1.5,
);
export const SINK = RUN_DOWN[RUN_DOWN.length - 1];
export const SPRING = RUN_UP[RUN_UP.length - 1];

export const runProps: SiteProp[] = [
  {
    // the run, older than the town: from its spring down to the lot of the house that is built over it in 1937, and
    // from the lot on to the sink. (The reach across the lot is the house's own; before the house, `water-the-run-ledge`.)
    id: 'water-the-run',
    build(b, ground) {
      // ---- above the house, going upstream: the bed lies 1.4 m under the ground all the way, as the house digs it
      const up = RUN_UP;
      const n = up.length - 1;
      // (it is a smaller thing near its spring)
      const depth = (i: number) => (i > n - 12 ? 0.8 : i > n - 28 ? 1.1 : LEDGE.up);
      const bank = (i: number) => (1.5 * depth(i)) / LEDGE.up;
      const half = (i: number) => 3 - 0.9 * smoothstep(n - 44, n - 10, i);
      for (let i0 = 0; i0 < n; ) {
        let i1 = Math.min(n, i0 + 8);
        for (const c of [n - 28, n - 12]) if (i0 < c && c < i1) i1 = c;
        const m = i1 - i0 + 1;
        b.dig(strip(up, i0, i1, half), depth(i1), { slope: bank(i1), color: RUN_BED, open: i1 < n ? [m - 1, 2 * m - 1] : [2 * m - 1] });
        i0 = i1;
      }
      // the water lies in level reaches, each as long as the bed under it stays covered, with a ledge of rock and a
      // step of white water up to the next: one long reach across the plain, short ones down the slope
      const bed = up.map(([x, z], i) => ground(x, z) - depth(i));
      const wet = (i: number, y: number) => Math.max(0.4, half(i) - bank(i) + 0.667 * (y - bed[i]));
      const last = n - 1;
      let y = bed[1] + 0.3;
      for (let a = 1; a < last; ) {
        let c = a + 1;
        while (c < last && bed[c + 1] + 0.1 <= y) c++;
        const level = y;
        waterSheet(b, strip(up, a, c, (i) => wet(i, level)), level);
        if (c < last) {
          const next = Math.max(level + 0.1, bed[c] + 0.36);
          const [dx, dz] = heading(up, c);
          // (none under the railroad: the culvert has a floor)
          if (Math.abs(up[c][0] - BRANCH_X) > 4.5) {
            b.group({ at: [up[c][0], 0, up[c][1]], rotY: Math.atan2(dx, dz) }, () => {
              b.box(2 * wet(c, next) + 0.9, next - bed[c] + 0.28, 0.8, RUN_ROCK, { at: [0, bed[c] - 0.3, 0.42] });
              b.box(2 * wet(c, next) - 0.2, next - level, 0.12, mix(P.water, P.white, 0.6), { at: [0, level + 0.03, -0.06], mat: 'glass', jitter: false });
            });
          }
          y = next;
        }
        a = c;
      }
      for (let i = 6; i < n - 4; i += 5) {
        if (Math.abs(up[i][0] - BRANCH_X) < 6 || !b.chance(0.6)) continue;
        const r = b.range(0.3, 0.65);
        const [x, z] = beside(up, i, b.range(-1, 1) * (half(i) - bank(i)));
        b.blob(r, b.pick([RUN_ROCK, P.gritstone, tint(RUN_ROCK, -0.05)]), { at: [x, bed[i] + r * 0.45, z], stretch: [1.3, 0.7, 1.0], detail: 0 });
      }
      // the spring: the water wells from under a shelf of rock at the head of the hollow
      {
        const [dx, dz] = heading(up, n);
        b.group({ at: [SPRING[0], bed[n], SPRING[1]], rotY: Math.atan2(dx, dz) }, () => {
          b.box(3.4, 1.3, 1.6, RUN_ROCK, { at: [0, -0.3, -0.4] });
          b.box(1.9, 0.5, 1.2, tint(RUN_ROCK, -0.05), { at: [-0.5, 1.0, -0.1] });
          b.box(1.2, 0.4, 0.12, 0x1d1f1c, { at: [0.2, 0.02, -1.22], jitter: false });
          b.blob(0.5, P.gritstone, { at: [1.9, 0.2, -1.6], stretch: [1.3, 0.7, 1.0], detail: 0 });
          b.blob(0.4, RUN_ROCK, { at: [-1.8, 0.15, -2.0], stretch: [1.3, 0.7, 1.0], detail: 0 });
        });
      }

      // ---- below the house, going downstream: the gully, 3.4 m deep like the pool, and the sink it ends in
      const dn = RUN_DOWN;
      const m = dn.length - 1;
      for (let i0 = 0; i0 < m; i0 += 8) {
        const i1 = Math.min(m, i0 + 8);
        const k = i1 - i0 + 1;
        b.dig(strip(dn, i0, i1, () => 3.5), LEDGE.down, { slope: 1.5, color: RUN_BED, open: [k - 1, 2 * k - 1] });
      }
      b.dig(ring(SINK, 6.5, 14), LEDGE.down, { slope: 1.5, color: RUN_BED });
      const [fx, fz] = heading(dn, m);
      // (the swallow hole itself, under the rock)
      b.dig(ring([SINK[0] + fx * 2.6, SINK[1] + fz * 2.6], 2.5, 10), LEDGE.down + 1.5, { slope: 1.3, color: 0x4a4a44 });
      // (the ground is level here, on the back of College Hill)
      b.group({ at: [0, ground(-120, -405), 0] }, () => {
      // one level sheet from the pool under the house to the rock: the ground is flat here
      const pool = -LEDGE.down + 0.35;
      let e = 1;
      while (e < m && Math.hypot(dn[e + 1][0] - SINK[0], dn[e + 1][1] - SINK[1]) > 4.2) e++;
      const from = beside(dn, e, 2.2);
      const to = beside(dn, e, -2.2);
      const a0 = Math.atan2(from[1] - SINK[1], from[0] - SINK[0]);
      const a1 = Math.atan2(to[1] - SINK[1], to[0] - SINK[0]);
      const far = Math.atan2(fz, fx);
      // (round the far side of the sink, whichever way that is)
      const way = Math.sin(far - a0) < 0 ? -1 : 1;
      const sweep = way * ((((way * (a1 - a0)) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2));
      const sheet: Pt[] = [];
      for (let i = 1; i <= e; i++) sheet.push(beside(dn, i, 2.2));
      for (let k = 1; k < 12; k++) sheet.push([SINK[0] + 4.7 * Math.cos(a0 + (sweep * k) / 12), SINK[1] + 4.7 * Math.sin(a0 + (sweep * k) / 12)]);
      for (let i = e; i >= 1; i--) sheet.push(beside(dn, i, -2.2));
      waterSheet(b, sheet, pool);
      // the rock face the gully ends against, the dark mouth at its foot, and what has fallen from it
      for (const k of [-2, -1, 0, 1, 2]) {
        const a = far + k * 0.44 + b.range(-0.05, 0.05);
        const out = 6.3 + b.range(-0.25, 0.45);
        const top = b.range(0.4, 1.2) - Math.abs(k) * 0.15;
        b.box(b.range(2.9, 3.5), LEDGE.down + 0.3 + top, b.range(2.2, 2.9), b.pick([RUN_ROCK, P.gritstone, tint(RUN_ROCK, -0.05)]), {
          at: [SINK[0] + out * Math.cos(a), -LEDGE.down - 0.3, SINK[1] + out * Math.sin(a)],
          rotY: Math.atan2(Math.cos(a), Math.sin(a)) + b.range(-0.25, 0.25),
        });
      }
      // (and the beds of rock above it, breaking out of the ground behind)
      for (const k of [-1.6, -0.5, 0.7, 1.7]) {
        const a = far + k * 0.44;
        b.box(b.range(1.8, 2.6), b.range(0.7, 1.5), b.range(1.4, 2.0), b.pick([RUN_ROCK, P.gritstone]), {
          at: [SINK[0] + 7.9 * Math.cos(a), -0.2, SINK[1] + 7.9 * Math.sin(a)],
          rotY: Math.atan2(Math.cos(a), Math.sin(a)) + b.range(-0.4, 0.4),
        });
      }
      b.group({ at: [SINK[0] + fx * 4.9, 0, SINK[1] + fz * 4.9], rotY: Math.atan2(fx, fz) }, () => {
        b.box(2.6, 1.0, 0.3, 0x1d1f1c, { at: [0, -LEDGE.down + 0.1, 0.05], jitter: false });
        b.box(3.4, 0.5, 1.0, RUN_ROCK, { at: [0, -LEDGE.down + 1.1, -0.2] });
      });
      for (const [i, off, r] of [[6, 1.2, 0.6], [13, -1.4, 0.5], [20, 0.9, 0.7], [27, -1.1, 0.55], [m - 1, 2.6, 0.8], [m, -3.2, 0.6]] as [number, number, number][]) {
        const [x, z] = beside(dn, Math.min(m, i), off);
        b.blob(r, b.pick([RUN_ROCK, P.gritstone, tint(RUN_ROCK, -0.05)]), { at: [x, -LEDGE.down + r * 0.45, z], stretch: [1.3, 0.7, 1.0], detail: 0 });
      }
      });
    },
  },
  {
    // the reach the house is built over in 1937, as it was before: the ledge, the falls and the pool below them (the
    // same hollow, water and rock that the house lays from then on)
    id: 'water-the-run-ledge',
    until: 1937,
    build(b, ground) {
      const { x0, falls, x1, z, up, down } = LEDGE;
      b.dig([[x0, z - 3], [falls, z - 3], [falls, z + 3], [x0, z + 3]], up, { slope: 1.5, color: RUN_BED, open: [1, 3] });
      b.dig([[falls, z - 3.5], [x1, z - 3.5], [x1, z + 3.5], [falls, z + 3.5]], down, { slope: 1.5, color: RUN_BED, open: [1, 3] });
      b.group({ at: [0, ground(-150, -392), 0] }, () => {
      b.box(falls - x0 - 2.4, 0.06, 3.4, P.water, { at: [(falls + x0 + 1.2) / 2, -up + 0.3, z], mat: 'glass', jitter: false });
      b.box(x1 - falls - 1.4, 0.06, 4.4, P.water, { at: [(x1 + falls - 1.2) / 2 + 0.1, -down + 0.35, z], mat: 'glass', jitter: false });
      b.box(0.25, down - up + 0.05, 3.4, mix(P.water, P.white, 0.6), { at: [falls + 0.15, -down + 0.35, z], mat: 'glass', jitter: false });
      b.box(1.2, down - up, 4.8, RUN_ROCK, { at: [falls - 0.5, -down, z] });
      for (const [x, dz, r] of [[-146.6, -1.6, 0.7], [-144.4, 1.8, 0.9], [-156, -1.4, 0.5], [-141, -0.4, 0.8], [-160, 1.4, 0.6], [-147.4, 1.9, 0.6]]) {
        b.blob(r, b.pick([RUN_ROCK, P.gritstone, tint(RUN_ROCK, -0.05)]), { at: [x, (x > falls ? -down : -up) + r * 0.45, z + dz], stretch: [1.3, 0.7, 1.0], detail: 0 });
      }
      });
    },
  },
  {
    // sycamores and hemlocks along the run, thick about the spring and the sink (none on the lots of the three houses,
    // on the house's drive or on the railroad)
    id: 'run-sycamores',
    build(b, ground) {
      const L = new Layers();
      const r = rng(41);
      const kept = [[-166, -413, -134, -379], [-211, -398, -181, -366], [-115, -398, -85, -366], [-165, -384, -156, -364]];
      const plant = (x: number, z: number) => {
        if (Math.abs(x - BRANCH_X) < 12 || z > -372 || kept.some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1)) return;
        tree(L, r, r() < 0.25 ? 'spruce' : 'shade', x, ground(x, z), z, 9 + r() * 6);
      };
      for (const [line, end] of [[RUN_UP, RUN_UP.length - 8], [RUN_DOWN, RUN_DOWN.length - 6]] as [Pt[], number][]) {
        for (let i = 5; i < end; i += 7) plant(...beside(line, i, (Math.round(i / 7) % 2 ? 1 : -1) * b.range(6.5, 8.5)));
      }
      // (a wood round each end, open only where the water comes out of it or goes into it)
      for (const [line, r0, r1] of [[RUN_UP, 5.5, 10.5], [RUN_DOWN, 10, 13.5]] as [Pt[], number, number][]) {
        const c = line[line.length - 1];
        const [dx, dz] = heading(line, line.length - 1);
        const on = Math.atan2(dz, dx);
        for (let k = -4; k <= 4; k++) {
          const a = on + k * 0.56 + b.range(-0.12, 0.12);
          const r = b.range(r0, r1);
          plant(c[0] + r * Math.cos(a), c[1] + r * Math.sin(a));
        }
      }
      L.add(b);
    },
  },
  {
    // the stone culvert that carries the branch railroad over the run: two walls and a roof of slabs under the fill
    // of the roadbed, and a headwall a course above the ground at each end
    id: 'branch-run-bridge',
    since: 1903,
    build(b, ground) {
      const z = -432;
      const g = ground(BRANCH_X, z);
      for (const s of [-1, 1]) b.box(6.4, LEDGE.up + 0.25, 2.2, P.fieldstone, { at: [BRANCH_X, g - LEDGE.up - 0.3, z + s * 2.4] });
      b.box(6.4, 0.45, 7.0, P.fieldstone, { at: [BRANCH_X, g - 0.5, z] });
      for (const s of [-1, 1]) b.box(0.5, 0.75, 8.2, tint(P.fieldstone, -0.04), { at: [BRANCH_X + s * 3.2, g - 0.5, z] });
      b.box(5.9, 0.1, 7.0, 0x8d8778, { at: [BRANCH_X, g - 0.06, z], jitter: false });
    },
  },
  {
    // and the trail after it
    id: 'trail-run-bridge',
    since: 2013,
    build(b, ground) {
      b.box(3.0, 0.1, 8.6, mix(P.gravel, P.sand, 0.35), { at: [BRANCH_X, ground(BRANCH_X, -432) + 0.02, -432], jitter: false });
    },
  },
];
