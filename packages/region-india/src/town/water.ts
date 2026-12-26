import { P, mix, tint, type Builder, type SiteProp } from '@ah/kit';
import { Bag } from '../lineages/gate/shared';
import { kiosk, umbrella } from '../lineages/tank/shared';
import { FAR, WATER, X, Z, ground, relief } from './plan';
import { free, rng } from './taken';

/*
 * Water and what lies beside it: the Agra Canal of 1874, dug along the north of the plain, with a
 * raised minor that carries its water to the fields; a village pond on the south bank; the sand of
 * the flood bank and the bars in the river; the stone steps along the town's bank between the plots
 * that bring their own; and the river as it is since the 1990s, low, dark and foaming.
 */
const flat = { jitter: false } as const;
const sheet = (b: Builder, x0: number, x1: number, z0: number, z1: number, y: number, color: number = P.water) => b.box(x1 - x0, 0.04, z1 - z0, color, { at: [(x0 + x1) / 2, y - 0.04, (z0 + z1) / 2], mat: 'glass', ...flat });

const canal: SiteProp = {
  id: 'canal',
  since: 1874,
  build(b) {
    const z = Z.canal;
    b.trench(-FAR, FAR, z - 5, z + 5, 2.4, { slope: 2.6, color: P.mud });
    sheet(b, -FAR, FAR, z - 4, z + 4, WATER, mix(P.water, P.mud, 0.25));
    // the bank of spoil, with the inspection road on it
    const T = new Bag();
    for (const [a, c, h] of [[-14.5, -6.2, 1.1]] as [number, number, number][]) {
      T.quad([-FAR, h, z + c - 1.6], [FAR, h, z + c - 1.6], [FAR, h, z + a + 1.6], [-FAR, h, z + a + 1.6]);
      T.quad([-FAR, 0, z + c], [FAR, 0, z + c], [FAR, h, z + c - 1.6], [-FAR, h, z + c - 1.6]);
      T.quad([FAR, 0, z + a], [-FAR, 0, z + a], [-FAR, h, z + a + 1.6], [FAR, h, z + a + 1.6]);
    }
    T.add(b, mix(P.earth, P.grassDry, 0.5));
  },
};
/** A minor: a channel between low banks, a little above the fields it waters. */
const minor: SiteProp = {
  id: 'canal-minor',
  since: 1876,
  build(b) {
    const [z0, z1] = [Z.canal + 5.5, -487];
    const lane = Z.canalLane;
    for (const [a, c] of [[z0, lane - 1.6], [lane + 1.6, z1]]) {
      for (const s of [-1, 1]) b.box(0.7, 0.75, c - a, mix(P.earth, P.grassDry, 0.4), { at: [-209 + s * 0.95, 0, (a + c) / 2], ...flat });
      b.box(1.2, 0.5, c - a, mix(P.water, P.mud, 0.25), { at: [-209, 0, (a + c) / 2], mat: 'glass', ...flat });
    }
    b.box(3.4, 0.9, 0.8, P.lakhauri, { at: [-209, 0, z0 - 0.2], ...flat });
  },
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

const wave = (x: number) => 8 * Math.sin(x / 61) + 5 * Math.sin(x / 23 + 1) + 2 * Math.sin(x / 7);
/** The sand of the flood bank, from the water to a wavering edge. `a` to `c` are the years in which its ground must be free. */
const sand = (a: number, c: number): SiteProp => {
  const p: SiteProp = {
    id: `sand-bank-${a}`,
    build(b) {
      const T = new Bag();
      const rows = [28.2, 33, 38, 43, 48, 53, 58, 66, 75];
      const y = (x: number, z: number) => ground(x, z) + 0.15;
      for (let x = -FAR - 60; x < FAR + 60; x += 5) {
        const e = [84 + wave(x), 84 + wave(x + 5)];
        for (let i = 0; i < rows.length; i++) {
          const z0 = rows[i];
          const [za, zb] = i + 1 < rows.length ? [Math.min(rows[i + 1], e[0]), Math.min(rows[i + 1], e[1])] : e;
          if (za <= z0 || zb <= z0 || !free(x + 2.5, (z0 + za) / 2, 2, a, c)) continue;
          T.quad([x, y(x, za), za], [x + 5, y(x, zb), zb], [x + 5, y(x, z0), z0], [x, y(x, z0), z0]);
        }
      }
      T.add(b, P.riverSand);
    },
  };
  if (a > -600) p.since = a;
  if (c < 2026) p.until = c;
  return p;
};
/** Bars of sand in the river, each a low lens. */
const bars = (id: string, since: number | undefined, until: number | undefined, listed: [number, number, number, number][], color: number): SiteProp => {
  const p: SiteProp = {
    id,
    build(b) {
      for (const [x, z, l, w] of listed) b.blob(1, color, { at: [x, WATER - 0.1, z], stretch: [l, 0.42, w], ...flat });
    },
  };
  if (since !== undefined) p.since = since;
  if (until !== undefined) p.until = until;
  return p;
};
const BARS: [number, number, number, number][] = [[-420, 12, 34, 5], [-210, 15, 26, 4.5], [-380, 17, 18, 3], [120, 14, 30, 5], [160, 16, 16, 3], [300, 13, 28, 4.5], [500, 15, 34, 4.5], [-600, 14, 40, 6], [590, 16, 20, 3.5]];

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

const foul: SiteProp = {
  id: 'river-low-water',
  since: 1993,
  build(b) {
    for (let x = -1500; x < 1500; x += 100) sheet(b, x, x + 100, -24.2, 27.4, WATER + 0.2, 0x9fb89c);
    const r = rng(9);
    const T = new Bag();
    for (let i = 0; i < 130; i++) {
      const x = -640 + r() * 1300;
      const z = -20 + r() * 38;
      const [l, w, y] = [0.5 + r() * 2.6, 0.2 + r() * 0.7, WATER + 0.27];
      T.quad([x - l, y, z], [x, y, z + w], [x + l, y, z + r()], [x + l * 0.2, y, z - w]);
    }
    T.add(b, 0xc3c6bc);
  },
};
export const waterProps: SiteProp[] = [
  canal,
  minor,
  pond,
  ...[-600, 1000, 1570, 1600, 1884, 1900, 1962, 2012].map((y, i, l) => sand(y, l[i + 1] ?? 2026)),
  bars('bars', undefined, 1993, BARS, P.riverSand),
  bars('bars-low', 1993, undefined, [...BARS.map(([x, z, l, w]): [number, number, number, number] => [x, z - 2, l * 1.35, w * 1.6]), [-90, 14, 30, 5], [60, 17, 22, 4], [420, 15, 24, 5]], mix(P.riverSand, P.mud, 0.45)),
  ghats('quays-old', 1640, -90, -52, [-76]),
  ghats('quays-bazaar', 1700, 34, 74, [46, 66]),
  ghats('quays-east', 1790, 76, 122, [98]),
  foul,
];
