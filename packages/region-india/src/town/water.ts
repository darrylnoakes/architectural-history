import { P, mix, tint, type Builder, type SiteProp } from '@ah/kit';
import { Bag } from '../lineages/gate/shared';
import { kiosk, umbrella } from '../lineages/tank/shared';
import { CANAL, WATER, X, abreast, field, ground, relief } from './plan';
import { rng } from './taken';

/*
 * Water and what lies beside it: the Agra Canal of 1874 on its banks along the north of the plain, with
 * a raised minor that carries its water to the fields; a village pond on the south bank; the stone steps
 * along the town's bank between the plots that bring their own; and the river as it is since the 1990s,
 * low, dark and foaming. The river itself, its bars and its bed of sand are the engine's: see plan.ts.
 */
const flat = { jitter: false } as const;
const sheet = (b: Builder, x0: number, x1: number, z0: number, z1: number, y: number, color: number = P.water) => b.box(x1 - x0, 0.04, z1 - z0, color, { at: [(x0 + x1) / 2, y - 0.04, (z0 + z1) / 2], mat: 'glass', ...flat });

/**
 * The canal runs a little above the plain between two banks of spoil, so that it can water the fields
 * on both sides; the inspection road is on the town's bank.
 */
const canal: SiteProp = {
  id: 'canal',
  since: 1874,
  build(b) {
    const T = new Bag();
    const W = new Bag();
    const turf = new Bag();
    // across the line, from the town's side to the fields': [metres out, height]
    const cut: [number, number, Bag][] = [[14.5, 0, turf], [11, 1.5, T], [6, 1.5, turf], [4, 0.75, W], [-4, 0.75, turf], [-6, 1.4, T], [-8, 1.4, turf], [-11, 0, turf]];
    const at = (i: number, [o, y]: [number, number, Bag]): [number, number, number] => {
      const [p, q] = [CANAL[Math.max(0, i - 1)], CANAL[Math.min(CANAL.length - 1, i + 1)]];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      return [CANAL[i][0] - ((q[1] - p[1]) / l) * o, y, CANAL[i][1] + ((q[0] - p[0]) / l) * o];
    };
    for (let i = 0; i + 1 < CANAL.length; i++) for (let k = 0; k + 1 < cut.length; k++) cut[k][2].quad(at(i, cut[k]), at(i + 1, cut[k]), at(i + 1, cut[k + 1]), at(i, cut[k + 1]));
    T.add(b, mix(P.earth, P.grassDry, 0.25));
    turf.add(b, mix(P.earth, P.grassDry, 0.65));
    W.add(b, mix(P.water, P.mud, 0.25));
  },
};
/** Brick bridges that carry the lanes over the canal: short, steep and narrow. */
const canalBridge = (id: string, x: number, since: number, half: number): SiteProp => ({
  id: `canal-bridge-${id}`,
  since,
  build(b) {
    const z = abreast(CANAL, x);
    const top = mix(P.earth, P.gravel, 0.5);
    b.extrude([[-19, 0], [-9, 1.75], [9, 1.75], [19, 0]], half * 2, top, { at: [x, 0.02, z], rotY: -Math.PI / 2, ...flat });
    for (const s of [-1, 1]) b.box(0.4, 1.1, 14, P.lakhauri, { at: [x + s * (half + 0.2), 1.45, z], ...flat });
    for (const s of [-1, 1]) for (const e of [-1, 1]) b.box(0.42, 1.9, 8, mix(P.lakhauri, P.earth, 0.2), { at: [x + s * (half + 0.2), 0, z + e * 8.2], ...flat });
  },
});
/** A minor: a channel between low banks, a little above the fields it waters. It goes under the by-pass in a pipe. */
const minor = (id: string, since: number, until: number | undefined, runs: [number, number][]): SiteProp => {
  const p: SiteProp = {
    id,
    since,
    build(b) {
      for (const [a, c] of runs) {
        for (const s of [-1, 1]) b.box(0.7, 0.75, c - a, mix(P.earth, P.grassDry, 0.4), { at: [-209 + s * 0.95, 0, (a + c) / 2], ...flat });
        b.box(1.2, 0.5, c - a, mix(P.water, P.mud, 0.25), { at: [-209, 0, (a + c) / 2], mat: 'glass', ...flat });
        for (const z of [a, c]) b.box(3.4, 0.95, 0.6, P.lakhauri, { at: [-209, 0, z], ...flat });
      }
    },
  };
  if (until !== undefined) p.until = until;
  return p;
};
const pond: SiteProp = {
  id: 'pond-south',
  since: 700,
  build(b) {
    const pts: [number, number][] = [];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const r = 1 + 0.12 * Math.sin(a * 3 + 1);
      pts.push([-128 + Math.cos(a) * 17 * r, 220.5 + Math.sin(a) * 12 * r]);
    }
    b.dig(pts, 2.1, { slope: 5, color: P.mud });
    sheet(b, -146, -110, 208, 233, -0.95, mix(P.water, P.algaeGreen, 0.45));
  },
};

/** A sheet of cells laid on the ground wherever it is free, with a ragged edge. */
export function cover(b: Builder, r: { x0: number; x1: number; z0: number; z1: number }, cell: [number, number], color: number, keep: (x: number, z: number) => boolean, lift = 0.05): void {
  const T = new Bag();
  const [cw, cd] = cell;
  for (let z = r.z0; z < r.z1 - 0.01; z += cd) {
    let run: number | null = null;
    const end = (x: number) => {
      if (run === null) return;
      const [a, c] = [z, z + cd];
      T.quad([run, ground(run, c) + lift, c], [x, ground(x, c) + lift, c], [x, ground(x, a) + lift, a], [run, ground(run, a) + lift, a]);
      run = null;
    };
    for (let x = r.x0; x < r.x1 - 0.01; x += cw) {
      if (keep(x + cw / 2, z + cd / 2)) run ??= x;
      else end(x);
      // (a run stops where the ground bends)
      if (run !== null && Math.abs(relief(x + cw, z) - relief(run, z)) > 0.02) end(x + cw);
    }
    end(r.x1);
  }
  T.add(b, color);
}

const ghats = (id: string, since: number, x0: number, x1: number, kiosks: number[]): SiteProp => ({
  id,
  since,
  build(b) {
    const stone = mix(P.ghatStone, P.lakhauri, id.length % 2 ? 0.2 : 0.4);
    const L = x1 - x0;
    const n = 7;
    for (let i = 0; i < n; i++) b.box(L, 2.55 - i * 0.29, 1, tint(stone, (i % 2) * 0.025 - (i > 3 ? 0.04 : 0)), { at: [(x0 + x1) / 2, -2.4, -26.2 + i * 0.98], ...flat });
    b.box(L, 0.16, 5.2, tint(stone, 0.03), { at: [(x0 + x1) / 2, 0, -29.3], ...flat });
    for (const x of kiosks) {
      b.box(4, 1.9, 4, stone, { at: [x, -1.6, -23.6], ...flat });
      kiosk(b, 2.6, 2.3, tint(stone, 0.06), [x, 0.3, -23.6], { sides: 8, dome: 0.6 });
    }
    for (let x = x0 + 5; x < x1 - 3; x += 13) umbrella(b, 1.25, 2.1, [x + b.range(-3, 3), 0.16, -28.8], b.pick([P.dungFloor, P.saffron, P.cream]));
  },
});

/** The river since the 1990s: little water of its own in the dry months, dark, and white with foam. */
const foul: SiteProp = {
  id: 'river-low-water',
  since: 1993,
  build(b) {
    const T = new Bag();
    const c = field.courses[0];
    const y = WATER + 0.1;
    for (let i = 0; i + 6 < c.n; i += 6) {
      const e = (k: number, s: number): [number, number, number] => [c.x[k] - c.dz[k] * s * (c.half[k] + 0.3), y, c.z[k] + c.dx[k] * s * (c.half[k] + 0.3)];
      T.quad(e(i, 1), e(i + 6, 1), e(i + 6, -1), e(i, -1));
    }
    // (and on as far as anybody can see)
    for (const [k, s] of [[0, -1], [c.n - 1, 1]] as const) {
      const e = (t: number, side: number): [number, number, number] => [c.x[k] + c.dx[k] * s * t - c.dz[k] * side * c.half[k], y, c.z[k] + c.dz[k] * s * t + c.dx[k] * side * c.half[k]];
      if (s > 0) T.quad(e(0, 1), e(900, 1), e(900, -1), e(0, -1));
      else T.quad(e(900, 1), e(0, 1), e(0, -1), e(900, -1));
    }
    T.add(b, 0x7f9a86);
    const r = rng(9);
    const F = new Bag();
    for (let i = 0; i < 130; i++) {
      const k = Math.floor(c.n * (0.34 + r() * 0.32));
      const s = (r() * 1.7 - 0.85) * c.half[k];
      const [x, z] = [c.x[k] - c.dz[k] * s, c.z[k] + c.dx[k] * s];
      if (Math.abs(x) > 760 || field.at(x, z).island < 1) continue;
      const [l, w] = [0.5 + r() * 2.6, 0.2 + r() * 0.7];
      F.quad([x - l, y + 0.05, z], [x, y + 0.05, z + w], [x + l, y + 0.05, z + r()], [x + l * 0.2, y + 0.05, z - w]);
    }
    F.add(b, 0xc3c6bc);
  },
};
export const waterProps: SiteProp[] = [
  canal,
  canalBridge('sarai', X.sarai, 1874, 3.2),
  canalBridge('tank', X.tankLane, 1874, 3.2),
  canalBridge('estate', X.bridge, 1967, 4.2),
  minor('canal-minor', 1876, 1958, [[-636, -487]]),
  minor('canal-minor-late', 1958, undefined, [[-638, -634], [-570, -487]]),
  pond,
  ghats('quays-old', 1640, -90, -52, [-76]),
  ghats('quays-bazaar', 1700, 34, 74, [46, 66]),
  ghats('quays-east', 1790, 76, 122, [98]),
  foul,
];
