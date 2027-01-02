import { P, mix, tint, type Builder, type SiteProp } from '@ah/kit';
import { soup } from '../lineages/bridge/shared';
import { FAR, ground, sandy } from './plan';
import './outskirts';
import { openYears, near, rng } from './taken';

/*
 * The fields of the plain and what closes them. The plain is cut once and for all into cells of about
 * 27 by 20 m. A cell is first ploughed when there is a farm or a house near enough (a few before the
 * Christian era, most by the fourteenth century, nearly all once the canal comes), and lies fallow for
 * good, or rather is taken, when a plot, a road or the railway comes; it is ploughed again if they go.
 * It is early winter: wheat and barley just up, mustard in flower, cane uncut, stubble, plough land.
 *
 * The years are rounded to a short list, so that the fields come and go in a few dozen groups, each one
 * prop. A cell is a low slab of crop on a bank of earth: twenty triangles.
 */
interface Cell {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  n: number;
}
const YEARS = [-580, -300, -100, 100, 330, 500, 700, 900, 1040, 1210, 1320, 1450, 1560, 1600, 1640, 1700, 1760, 1806, 1850, 1875, 1890, 1905, 1920, 1938, 1949, 1964, 1976, 1984, 1995, 2008, 2014];
const upTo = (y: number) => [...YEARS].reverse().find((v) => v <= y) ?? YEARS[0];
const after = (y: number) => (y === Infinity ? Infinity : (YEARS.find((v) => v >= y) ?? Infinity));

const CROPS: Record<string, { color: number; h: number }> = {
  wheat: { color: P.wheatGreen, h: 0.3 },
  wheat2: { color: tint(P.wheatGreen, 0.05), h: 0.26 },
  mustard: { color: mix(P.mustardField, P.wheatGreen, 0.28), h: 0.95 },
  cane: { color: mix(P.leaf, P.grassDry, 0.45), h: 2.3 },
  stubble: { color: mix(P.wheatRipe, P.earth, 0.45), h: 0.06 },
  plough: { color: mix(P.soil, P.earth, 0.55), h: 0.06 },
  gram: { color: tint(P.leaf, -0.03), h: 0.35 },
};
const EARLY = ['wheat', 'stubble', 'plough', 'gram', 'stubble', 'wheat2', 'plough'];
const LATER = ['wheat', 'mustard', 'wheat2', 'plough', 'wheat', 'cane', 'mustard', 'gram', 'stubble', 'wheat2', 'mustard'];

/** Ground that belongs to the town from a year on, whether or not it is built on. */
const TOWN: [number, number, number, number, number][] = [
  [-440, -205, -240, -26, -300], [-300, -180, -322, -250, -150], [-112, 66, -326, -26, 1210], [-112, 118, -326, -26, 1320], [-112, 216, -326, -26, 1640], [-190, 206, -326, -26, 1946], [218, 600, -326, -26, 1806],
  [-160, 58, -420, -336, 1806], [-160, 214, -462, -336, 1885], [-360, -160, -466, -336, 1949], [225, 384, -410, -336, 1964], [384, 662, -628, -484, 1967], [-118, 64, -582, -486, 1994], [386, 612, -400, -336, 2014], [262, 416, 104, 275, 2012], [-230, -150, 285, 375, 2012],
];
const cells: Cell[] = [];
{
  const r = rng(41);
  let n = 0;
  const lay = (x0: number, x1: number, z0: number, z1: number) => {
    for (let z = z0; z + 12 < z1; ) {
      const d = 17 + r() * 7;
      for (let x = x0 + r() * 12; x + 14 < x1; ) {
        const w = 21 + r() * 14;
        cells.push({ x0: x, x1: Math.min(x + w, x1), z0: z, z1: Math.min(z + d, z1), n: n++ });
        x += w;
      }
      z += d;
    }
  };
  lay(-650, 700, -640, -30); // the town's bank
  lay(-650, 740, 104, 440); // the far bank, beyond the sand
  lay(-640, 660, -800, -662); // beyond the canal
}

/** When a cell is first ploughed. */
function ploughed(c: Cell): number {
  const x = (c.x0 + c.x1) / 2;
  const z = (c.z0 + c.z1) / 2;
  const k = ((c.n * 7919) % 97) / 97;
  for (const [year, reach, share] of [[-580, 45, 0.6], [-100, 60, 0.6], [330, 60, 0.7], [900, 70, 0.7], [1320, 90, 0.75], [1640, 130, 0.8], [1760, 200, 0.85]] as const) if (k < share && near(x, z, reach, year, year + 60)) return year;
  return k < 0.9 ? 1875 : 1949;
}

function draw(b: Builder, list: Cell[], late: boolean): void {
  const soups = new Map<string, number[]>();
  const slab = (key: string, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, h: (x: number, z: number) => number) => {
    const s = soups.get(key) ?? [];
    soups.set(key, s);
    const q = (...p: number[][]) => s.push(...p[0], ...p[1], ...p[2], ...p[0], ...p[2], ...p[3]);
    const v = (x: number, z: number, y: number) => [x, h(x, z) + y, z];
    q(v(x0, z1, y1), v(x1, z1, y1), v(x1, z0, y1), v(x0, z0, y1));
    q(v(x0, z1, y0), v(x1, z1, y0), v(x1, z1, y1), v(x0, z1, y1));
    q(v(x1, z0, y0), v(x0, z0, y0), v(x0, z0, y1), v(x1, z0, y1));
    q(v(x1, z1, y0), v(x1, z0, y0), v(x1, z0, y1), v(x1, z1, y1));
    q(v(x0, z0, y0), v(x0, z1, y0), v(x0, z1, y1), v(x0, z0, y1));
  };
  const kinds = late ? LATER : EARLY;
  for (const c of list) {
    const key = kinds[(c.n * 7 + ((c.n >> 3) & 3)) % kinds.length];
    slab('bund', c.x0 + 0.2, c.x1 - 0.2, c.z0 + 0.2, c.z1 - 0.2, -0.02, 0.13, ground);
    const [x0, x1, z0, z1, h] = [c.x0 + 0.9, c.x1 - 0.9, c.z0 + 0.9, c.z1 - 0.9, CROPS[key].h];
    if (h < 0.9) {
      slab(key, x0, x1, z0, z1, 0.1, 0.13 + h, ground);
      continue;
    }
    // what stands high stands in rows, and no two rows quite alike
    const n = Math.max(3, Math.round((z1 - z0) / 2.6));
    for (let i = 0; i < n; i++) {
      const [a, e] = [z0 + ((z1 - z0) * i) / n, z0 + ((z1 - z0) * (i + 1)) / n];
      const top = h * (0.84 + ((c.n * 5 + i * 7) % 9) * 0.02);
      const s = soups.get(key) ?? [];
      soups.set(key, s);
      const v = (x: number, z: number, y: number) => [x, ground(x, z) + y, z];
      const q = (...p: number[][]) => s.push(...p[0], ...p[1], ...p[2], ...p[0], ...p[2], ...p[3]);
      const [k, t] = h < 1.5 ? [(e - a) * 0.16, 0.05] : [(e - a) * 0.3, (e - a) * 0.08];
      q(v(x0, e - t, 0.05), v(x1, e - t, 0.05), v(x1 - 0.3, e - k, top), v(x0 + 0.3, e - k, top));
      q(v(x1, a + t, 0.05), v(x0, a + t, 0.05), v(x0 + 0.3, a + k, top), v(x1 - 0.3, a + k, top));
      q(v(x0 + 0.3, e - k, top), v(x1 - 0.3, e - k, top), v(x1 - 0.3, a + k, top), v(x0 + 0.3, a + k, top));
      q(v(x1, e - t, 0.05), v(x1, a + t, 0.05), v(x1 - 0.3, a + k, top), v(x1 - 0.3, e - k, top));
      q(v(x0, a + t, 0.05), v(x0, e - t, 0.05), v(x0 + 0.3, e - k, top), v(x0 + 0.3, a + k, top));
    }
  }
  for (const [key, pos] of soups) soup(b, pos, key === 'bund' ? mix(P.earth, P.grassDry, 0.6) : CROPS[key].color);
}

export function fieldProps(): SiteProp[] {
  const groups = new Map<string, { since: number; until: number; list: Cell[] }>();
  const lay = (c: Cell, since: number, cut: number) => {
    const [w, d] = [c.x1 - c.x0, c.z1 - c.z0];
    // the free years of nine points of the cell, all together
    let spans: [number, number][] = [[since, Infinity]];
    for (const u of [0, 0.5, 1]) for (const v of [0, 0.5, 1]) spans = spans.flatMap(([a, z]) => openYears(c.x0 + w * u, c.z0 + d * v, Math.max(w, d) / 4 + 0.6, a, z));
    const [mx, mz] = [(c.x0 + c.x1) / 2, (c.z0 + c.z1) / 2];
    for (const [a, z, p, q, y] of TOWN) if (mx > a && mx < z && mz > p && mz < q) spans = spans.filter((t) => t[0] < y).map(([k, l]): [number, number] => [k, Math.min(l, y)]);
    const whole = spans.length === 1 && spans[0][0] === since && spans[0][1] === Infinity;
    if (!whole && cut > 0) {
      const long = w > d;
      for (const k of [0, 1]) lay(long ? { ...c, x0: c.x0 + (w * k) / 2, x1: c.x0 + (w * (k + 1)) / 2 } : { ...c, z0: c.z0 + (d * k) / 2, z1: c.z0 + (d * (k + 1)) / 2 }, since, cut - 1);
      return;
    }
    if (sandy(mx, c.z0) > 0.05 || sandy(c.x0, c.z0) > 0.05 || sandy(c.x1, c.z0) > 0.05) return; // (nor on the river's bed)
    if (Math.abs(ground(c.x0, c.z0)) > 1 || Math.abs(ground(c.x1, c.z1)) > 1) return; // (not on the first town's mound)
    for (const [a, z] of spans) {
      const s = after(a);
      const u = z === Infinity ? Infinity : upTo(z);
      if (u - s < 12) continue;
      // a change of crops when the plain is resettled in the thirteenth century
      for (const [p, q] of s < 1210 && u > 1210 ? [[s, 1210], [1210, u]] : [[s, u]]) {
        const key = `${p}/${q}`;
        const g = groups.get(key) ?? { since: p, until: q, list: [] };
        g.list.push(c);
        groups.set(key, g);
      }
    }
  };
  // (the ground is painted with fields all over; only some, here and there, are drawn with the crop standing on them)
  for (const c of cells) if ((c.n * 31) % 20 < 9) lay(c, ploughed(c), 1);
  return [...groups.values()].map((g): SiteProp => {
    const p: SiteProp = { id: `fields-${g.since}${g.until === Infinity ? '' : `-${g.until}`}`, since: g.since, build: (b) => draw(b, g.list, g.since >= 1210) };
    if (g.until !== Infinity) p.until = g.until;
    return p;
  });
}

/** The engine's own woods are kept off the whole plain: the trees here are planted in scenery.ts, each with its years. */
export const clearings: { x: number; z: number; r: number }[] = [];
for (let x = -FAR; x < FAR; x += 46) for (let z = -860; z < 560; z += 46) clearings.push({ x, z, r: 33 });
