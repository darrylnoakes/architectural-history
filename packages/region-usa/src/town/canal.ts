import { P, mix, type SiteProp } from '@ah/kit';
import { CANAL, CANAL_WATER, DAM, beside, curve, stations, water, type P2 } from './plan';
import { Layers, frame, horse, rng, tree } from './small';

/*
 * The coal canal of 1829, along the foot of the terrace from the slack water above its dam to the lock (a plot), which lets
 * boats down into the river by the town. Through traffic ended in 1932 and the flood of 1942 wrecked it: for a generation it
 * is a green ditch. The reach by the town was cleared and filled again as a park in 1978.
 */
const HALF = 6;
const DEPTH = 1.8;
const LINE = curve(CANAL, 7);
const END = LINE.length - 1;
/** The guard gate: below it the canal has a level of its own, above it that of the river. */
const GATE = 4;
const BANK = mix(P.earth, P.grassDry, 0.4);

/** The outline of a strip along the line from station a to c, `half` wide each side. */
const outline = (a: number, c: number, half: number): P2[] => {
  const out: P2[] = [];
  for (let i = a; i <= c; i++) out.push(beside(LINE, i, half));
  for (let i = c; i >= a; i--) out.push(beside(LINE, i, -half));
  return out;
};
const sheet = (L: Layers, half: number, y: number, color: number, from = GATE, to = END) => {
  const T = L.of(color);
  for (let i = from; i < to; i++) {
    const p = (k: number, off: number): [number, number, number] => {
      const [x, z] = beside(LINE, k, off);
      return [x, y, z];
    };
    T.quad(p(i, -half), p(i, half), p(i + 1, half), p(i + 1, -half));
  }
};
/** A coal boat: a plain box of planks with a blunt bow, its hold full. */
function boat(L: Layers, x: number, z: number, yaw: number, load: boolean): void {
  const f = frame(x, CANAL_WATER, z, yaw);
  const hull = 0x6b4f3a;
  L.box(hull, f, -1.6, 1.6, -0.2, load ? 0.7 : 1.2, -12, 11, false);
  L.of(hull).quad(f(-1.6, -0.2, 11), f(0, -0.2, 13), f(0, load ? 0.9 : 1.4, 13), f(-1.6, load ? 0.7 : 1.2, 11));
  L.of(hull).quad(f(0, -0.2, 13), f(1.6, -0.2, 11), f(1.6, load ? 0.7 : 1.2, 11), f(0, load ? 0.9 : 1.4, 13));
  L.box(load ? 0x26262a : 0x54402f, f, -1.35, 1.35, load ? 0.7 : 0.3, load ? 1.15 : 0.5, -7.6, 11);
  L.box(0xb9a98a, f, -1.4, 1.4, 0.7, 2.2, -11.6, -8);
}

export const canalProps: SiteProp[] = [
  {
    id: 'canal',
    since: 1829,
    build(b, ground) {
      // the cut, in short lengths that run into each other, and its mouth on the pool
      for (let a = 0; a < END; a += 4) {
        const c = Math.min(END, a + 4);
        const n = c - a + 1;
        b.dig(outline(a, c, HALF), a < GATE ? 2.4 : DEPTH, { slope: 2, color: BANK, open: [n - 1, 2 * n - 1] });
      }
      const s = water.along(CANAL[0][0], CANAL[0][1]);
      const e = water.beside(s, -1, -2);
      const g = water.beside(s + 17, -1, -2);
      const [m0, m1] = [beside(LINE, 0, -HALF), beside(LINE, 0, HALF)];
      b.dig([m0, m1, beside(LINE, 1, HALF), [g.x, g.z], [e.x, e.z]], 2.4, { slope: 2, color: BANK, open: [0, 1, 2, 3, 4] });
      // below the lock the tail swings into the river
      b.dig([[-90, 87.5], [-74, 88.5], [-56, 104], [-56, 106], [-84.8, 106], [-90, 99.5]], 2.4, { slope: 2, color: BANK, open: [5] });
      b.box(34.5, 0.04, 12.55, P.water, { at: [-73.25, -1.24, 94.225], mat: 'glass', jitter: false });
      // the towpath on the river side
      const L = new Layers();
      const T = L.of(P.gravel);
      const p = (k: number, off: number): [number, number, number] => {
        const [x, z] = beside(LINE, k, off);
        return [x, ground(x, z) + 0.05, z];
      };
      for (let i = 2; i < END; i++) T.quad(p(i, HALF + 0.5), p(i, HALF + 2.5), p(i + 1, HALF + 2.5), p(i + 1, HALF + 0.5));
      // the stone cheeks of the guard gate, where the canal proper begins
      const [gx, gz] = LINE[GATE];
      const f = frame(gx, 0, gz, stations(LINE, 1e5, 7 * GATE + 0.5)[0].yaw);
      for (const k of [-1, 1]) L.box(P.fieldstone, f, k * 5 - 1, k * 5 + 1, -2.5, 0.5, -1.4, 1.4);
      L.box(0x54463a, f, -4.2, 4.2, -2.5, 0.15, -0.25, 0.25);
      sheet(L, 4.9, -1.2, P.water, 0, GATE);
      L.of(P.water).quad([m0[0], -1.2, m0[1]], [m1[0], -1.2, m1[1]], [g.x, -1.2, g.z], [e.x, -1.2, e.z]);
      L.add(b);
    },
  },
  {
    // the dam: a timber crib filled with stone, which holds back slack water for the boats
    id: 'canal-dam',
    since: 1829,
    build(b) {
      const s = water.along(...DAM);
      const c = water.beside(s, 1, 0);
      const mid = water.beside(s, 1, c.half);
      const len = c.half * 2 + 3;
      b.group({ at: [mid.x, 0, mid.z], rotY: Math.PI / 2 - c.flow }, () => {
        b.box(3.2, 2.2, len, P.fieldstone, { at: [0, -2.9, 0] });
        b.box(3.6, 0.3, len, P.oakSilver, { at: [0, -0.9, 0] });
        b.box(2.2, 0.12, len - 3, P.white, { at: [2.6, -1.2, 0], jitter: false });
        b.box(1.1, 0.5, len - 3, mix(P.water, P.white, 0.6), { at: [1.7, -1.15, 0], jitter: false });
      });
    },
  },
  {
    id: 'water-the-canal',
    since: 1829,
    until: 1942,
    build(b) {
      const L = new Layers();
      sheet(L, 5.15, CANAL_WATER, P.water);
      L.add(b);
    },
  },
  {
    // after the flood: a foot of green water, rushes, and young trees on the banks
    id: 'water-the-canal-weedy',
    since: 1942,
    until: 1978,
    build(b, ground) {
      const L = new Layers();
      const r = rng(5);
      sheet(L, 4, -0.85, 0x6c7f4a);
      for (const p of stations(LINE, 5)) {
        const f = frame(p.x, -0.9, p.z, p.yaw);
        for (const k of [-3.4, 3.4]) for (let i = 0; i < 4; i++) {
          const [u, w] = [k + (r() - 0.5) * 1.4, (r() - 0.5) * 4];
          L.of(0x8a9152).tri(f(u - 0.12, 0, w), f(u + 0.12, 0, w), f(u + (r() - 0.5) * 0.3, 1 + r() * 0.6, w));
        }
        if (p.s > 30 && r() < 0.6) {
          const [x, , z] = f(-6.9 - r() * 2, 0, 0);
          if (Math.abs(x + 250) > 9) tree(L, r, 'sapling', x, ground(x, z), z, 4 + r() * 4);
        }
      }
      L.add(b);
    },
  },
  {
    id: 'water-the-canal-park',
    since: 1978,
    build(b) {
      const L = new Layers();
      sheet(L, 5.15, CANAL_WATER, P.water);
      L.add(b);
    },
  },
  {
    // boats of anthracite going down, empty ones coming back, and the mules on the path
    id: 'boats-of-the-canal',
    since: 1830,
    until: 1932,
    build(b, ground) {
      const L = new Layers();
      const r = rng(9);
      const q = stations(LINE, 1, 1);
      for (const [s, load, off] of [[300, true, 2.2], [214, false, -2.2], [118, true, 1.8]] as const) {
        const p = q[Math.min(q.length - 1, s)];
        const f = frame(p.x, 0, p.z, p.yaw);
        const [x, , z] = f(-off, 0, 0);
        boat(L, x, z, p.yaw + (load ? 0 : Math.PI), load);
        const d = load ? 34 : -34;
        const m = q[Math.max(0, Math.min(q.length - 1, s + d))];
        const g = frame(m.x, 0, m.z, m.yaw);
        for (const k of [0, 2.8]) {
          const [hx, , hz] = g(-(HALF + 1.5), 0, k);
          horse(L, frame(hx, ground(hx, hz) + 0.05, hz, m.yaw + (load ? 0 : Math.PI)), r);
        }
        L.wire(0x8a7a5a, f(-off + (off > 0 ? -1.2 : 1.2), 0.6, load ? 11 : -11), g(-(HALF + 1.5), 1.1, load ? -0.5 : 3.2), 0.02);
      }
      L.add(b);
    },
  },
];
/** The ground the cut is dug in, for a fine patch of land. */
export const CANAL_LINE = LINE;
