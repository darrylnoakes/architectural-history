import { P, busStop, lamp, tint, type Builder, type SiteProp, type StreetSurface, type Vec3 } from '@ah/kit';
import { RUNS } from './fabric';
import { places } from './life';
import { along, beside, lengthOf, nearest, part } from './lines';
import type { P2 } from './plan';
import {
  AVENUE_DE_L_EUROPE, BOULEVARD, BOULEVARD_DE_LA_GARE, NEW_PARIS, PEDESTRIAN, ROUTE_DE_FLANDRE, ROUTE_DE_REIMS_EST, ROUTE_OUEST, RUE_DES_FILATURES, roads,
} from './roads';
import { block } from './sizes';
import { Layers, frame, type Lie } from './small';
import { HALF, free, hits } from './taken';
import { tree } from './trees';

/*
 * What belongs to the street itself: its paving, its lamps, milestones, letter boxes, bus stops.
 *
 * Lamps: a few oil lanterns on ropes over the main streets from about 1780, gas from 1845, electric light in the rebuilt
 * centre from about 1925 and in every street by 1958. Paving: the crossing and the two market places from 1200 on, the other
 * streets of the town from the fifteenth century, the royal roads as they are made up from the 1740s, tar on the main roads
 * from about 1930.
 */
const END = Infinity;

// ------------------------------------------------------------------ paving

const main = new Set(roads.filter((r) => r.kind === 'main').map((r) => r.id));
const inside = new Set(RUNS.filter((r) => r.zone === 'town').map((r) => r.id));
/** When each royal road was made up with a causeway of setts. */
const ROYAL: [string, number][] = [['old-paris-road', 1746], ['route-de-paris-loin', 1746], ['route-de-flandre', 1752], ['route-ouest', 1761], ['route-de-reims-est', 1769]];
/** The surface of a street or a square where it is not that of its age. */
export function surface(id: string, year: number): StreetSurface | undefined {
  if (year >= 1200 && year < 1789) {
    // (the squares in the order of `squares`: the Grand'Place, the parvis, the market, the close)
    if (id.startsWith('square-')) return ['square-0', 'square-2'].includes(id) || year >= 1262 ? 'cobble' : undefined;
    if (['grande-rue', 'grande-rue-milieu', 'rue-de-l-ouest', 'route-de-reims'].includes(id)) return 'cobble';
    if (['grande-rue-nord', 'grande-rue-sud', 'rue-de-l-ouest-basse', 'route-de-reims-basse'].includes(id) || id.startsWith('rue-de-la-porte-')) return year >= 1262 ? 'cobble' : undefined;
    if (ROYAL.some(([r, since]) => (id === r || id.startsWith(`${r}-`)) && id !== 'route-de-reims-basse' && year >= since)) return 'cobble';
    return (year >= 1444 && (inside.has(id) || ['rue-du-marche', 'rue-des-moulins-est'].includes(id))) || (year >= 1762 && id === 'chemin-du-faubourg') ? 'cobble' : undefined;
  }
  // (the lanes stay gravelled until after the war)
  if (year >= 1930 && year < 1945) return main.has(id) ? 'tarmac' : undefined;
  if (year >= PEDESTRIAN.since && (id === 'rue-du-marche' || id === 'grande-rue')) return 'paved';
  return undefined;
}
// From wall to wall: the streets inside the ramparts had no footway until the nineteenth century.
/** Whether a piece of a street's edge (its four corners) reaches into the carriageway of another that comes in from the side. */
const mouth = (q: readonly Vec3[], outer: readonly Vec3[], year: number): boolean => {
  const [ux, uz] = [q[1][0] - q[0][0], q[1][2] - q[0][2]];
  const l = Math.hypot(ux, uz) || 1;
  return roads.some((r) => {
    if (r.kind === 'path' || (r.until ?? END) <= year) return false;
    return q.some((p) => {
      const n = nearest(r.pts as P2[], p[0], p[2]);
      if (n.d > HALF[r.kind] - 0.2) return false;
      // (the outer side of a street that only carries on from this one never comes so far in)
      if (n.d < HALF[r.kind] - 0.5 && outer.includes(p)) return true;
      const a = along(r.pts as P2[], n.s);
      return Math.abs(a.dx * ux + a.dz * uz) / l < 0.85;
    });
  });
};
/** The four streets of the crossing; they are longer once the late Roman wall and its gates are gone. */
const CROSS = (year: number): P2[][] => (year < 1200 ? [[0, -66], [0, 34], [66, 0], [-50, 0]] : [[0, -106], [0, 66], [103, 0], [-66, 0]]).map(([x, z]): P2[] => [[0, 0], [x, z]]);
const MAIN = ['grande-rue-nord', 'grande-rue-sud', 'rue-de-l-ouest', 'rue-de-reims'];
const paving: SiteProp[] = ([[1096, 1200], [1200, 1262], [1262, 1444], [1444, 1500], [1500, 1762], [1762, 1789], [1789, 1834], [1834, END]] as const).map(([since, until]) => ({
  id: `street-paving-${since}`,
  since,
  ...(until < END ? { until } : {}),
  build(b, g) {
    const L = new Layers();
    // (from 1789 the streets have footways: only the edge between those and the houses is left to lay)
    const edge = since >= 1789;
    const PAVED = L.of(edge ? 0xadaca6 : 0x858073);
    const EARTH = L.of(0x84725a);
    // (beside the carriageway the ground is drawn coarsely: the highest point around keeps the setts above it)
    const high = (x: number, z: number, e: number) => Math.max(g(x, z), g(x + e, z), g(x - e, z), g(x, z + e), g(x, z - e));
    // (a street not paved yet is trodden earth from house to house)
    const paved = (id: string) => since >= 1444 || (since >= 1262 && MAIN.includes(id));
    const lines: [P2[], number, boolean][] = [
      ...CROSS(since).map((pts): [P2[], number, boolean] => [pts, HALF.main, since >= 1200]),
      ...RUNS.filter((r) => r.zone === 'town' && !r.cite && r.kind !== 'path' && r.from <= since + 12 && (r.until ?? END) >= Math.min(until, 2026)).map((r): [P2[], number, boolean] => [r.pts, HALF[r.kind ?? 'main'], paved(r.id)]),
    ];
    for (const [pts, half, done] of lines) {
      const T = done ? PAVED : EARTH;
      const len = lengthOf(pts);
      const n = Math.ceil(len / (edge ? 4 : 2));
      const at = (i: number, v: number): Vec3 => {
        let p = beside(pts, (len * i) / n, 1, v);
        // (it stops at the edge of a plot that has its own steps and yard)
        if (Math.abs(v) > half + 0.2 && hits(block(p.x, p.z, 0.3, 0.3, 0), since, Math.min(until, 2026), 0, (t) => t.what !== 'plot')) p = beside(pts, (len * i) / n, 1, Math.sign(v) * (half + 0.1));
        return [p.x, high(p.x, p.z, Math.abs(v) > half * 0.6 ? 1.3 : 0) + (edge ? 0.02 : done ? 0.06 : 0.05), p.z];
      };
      for (let i = 0; i < n; i++) for (let k = -3; k < 3; k += edge ? 5 : 1) {
        const wide = half + 0.8;
        const [u, v] = edge ? (k < 0 ? [-wide, 0.25 - half] : [half - 0.25, wide]) : [(k * wide) / 3, ((k + 1) * wide) / 3];
        const q = [at(i, u), at(i + 1, u), at(i + 1, v), at(i, v)] as const;
        // (the mouth of a side street is left open)
        if (edge && mouth(q, k < 0 ? [q[0], q[1]] : [q[2], q[3]], since)) continue;
        const up = (q[1][2] - q[0][2]) * (q[3][0] - q[0][0]) - (q[1][0] - q[0][0]) * (q[3][2] - q[0][2]) > 0;
        if (up) T.quad(...q);
        else T.quad(q[3], q[2], q[1], q[0]);
      }
    }
    L.add(b);
  },
}));
const surfaces: SiteProp[] = [
  {
    id: 'pedestrian-streets',
    since: PEDESTRIAN.since,
    build(b, g) {
      const L = new Layers();
      PEDESTRIAN.streets.forEach((pts, i) => {
        const half = i ? 3.4 : 4.4;
        const line = part(pts, i ? 6 : 0, lengthOf(pts) - (i ? 1 : 0));
        // trees in tubs, and a bench by each
        for (let s = 9, k = 0; s < lengthOf(line) - 5; s += 11, k++) {
          const p = beside(line, s, k % 2 ? 1 : -1, half - 1);
          if (hits(block(p.x, p.z, 1.2, 1.2, 0), 1976, 2026, 0, (t) => t.what === 'road' || t.what === 'square')) continue;
          const f = frame(p.x, g(p.x, p.z), p.z, p.rotY);
          L.box(0xa39a8c, f, -0.55, 0.55, 0, 0.75, -0.55, 0.55);
          tree(L, f, 0, 0, 4, 'lime', (s * 0.37) % 1);
          if (k % 2) L.box(P.oak, f, 1, 2.6, 0.42, 0.5, -0.25, 0.25);
        }
      });
      L.add(b);
    },
  },
];

// ------------------------------------------------------------------ lamps

type Spot = ReturnType<typeof places>[number];
const spotsOf = (from: number, to: number, gap: number, seed: number, within = 330): Spot[] =>
  places(from, to, gap, seed, (r) => (r.kind === 'main' ? 4.7 : 3.5), { clear: 6.4, within }).filter((s) => free(block(s.x, s.z, 0.7, 0.7, 0), from, Math.min(to, 2024), 0, 0.8, (t) => t.what === 'road' || t.what === 'square'));
const centre = (s: Spot) => Math.hypot(s.x, s.z + 10) < 150;
/** The electric lamps of the 1920s: a fluted iron post with a white globe. */
const globe = (L: Layers, s: Spot, g: Lie) => {
  const f = frame(s.x, g(s.x, s.z), s.z);
  L.heap(P.castIron, f, 0, 0, [[0.2, 0], [0.16, 0.7], [0.07, 0.8], [0.06, 3.7], [0.16, 3.8]], 6);
  L.heap(0xf4efdc, f, 0, 0, [[0.14, 3.78], [0.27, 4.02], [0.2, 4.28], [0, 4.36]], 7);
};
/** The street lights of the last seventy years: a steel column with an arm over the carriageway. */
const mast = (L: Layers, s: Spot, g: Lie) => {
  const f = frame(s.x, g(s.x, s.z), s.z, s.rotY - Math.PI / 2);
  L.heap(P.steel, f, 0, 0, [[0.1, 0], [0.07, 7.5]], 4);
  L.box(P.steel, f, -0.05, 0.05, 7.46, 7.56, -0.05, 1.5);
  L.box(P.aluminium, f, -0.12, 0.12, 7.42, 7.53, 1.05, 1.65);
  L.of(P.windowLit).quad(f(-0.09, 7.41, 1.1), f(0.09, 7.41, 1.1), f(0.09, 7.41, 1.6), f(-0.09, 7.41, 1.6));
  return f(0, 0, 1.35);
};
const lights = (id: string, from: number, to: number, kind: 'gas' | 'globe' | 'modern', gap: number, within: number, where: (s: Spot) => boolean = () => true): SiteProp => {
  const spots = spotsOf(from, to, gap, 99, within).filter(where);
  return {
    id,
    since: from,
    ...(to < END ? { until: to } : {}),
    solid: true,
    build(b, g) {
      if (kind !== 'gas') {
        const L = new Layers();
        for (const s of spots) {
          if (kind === 'modern') b.light(mast(L, s, g), 10, 0xffe0b0);
          else {
            globe(L, s, g);
            b.light([s.x, g(s.x, s.z), s.z], 6.5, 0xffe0a8);
          }
        }
        L.add(b);
      } else for (const s of spots) lamp(b, kind, [s.x, g(s.x, s.z), s.z] as Vec3, s.rotY - Math.PI / 2);
    },
  };
};
/** A lantern of oil with two wicks, hung from a rope between two houses and let down to be lit. */
const lanterns: SiteProp = {
  id: 'oil-lanterns',
  since: 1780,
  until: 1845,
  build(b: Builder, g: Lie) {
    const L = new Layers();
    const house = (x: number, z: number) => hits(block(x, z, 0.6, 0.6, 0), 1790, 1840, 0, (t) => t.what !== 'house' && t.what !== 'plot');
    for (const pts of [...CROSS(1780), ...RUNS.filter((r) => MAIN.includes(r.id)).map((r) => r.pts)]) {
      for (let s = 22, last = -99; s < lengthOf(pts) - 4; s += 2) {
        if (s - last < 34) continue;
        const [p, q] = [beside(pts, s, 1, 6.2), beside(pts, s, -1, 6.2)];
        if (!house(p.x, p.z) || !house(q.x, q.z)) continue;
        last = s;
        const m = along(pts, s);
        const y = g(m.x, m.z);
        L.beam(0x5a4a36, [p.x, y + 6.1, p.z], [m.x, y + 5.5, m.z], 0.04, 0.04);
        L.beam(0x5a4a36, [m.x, y + 5.5, m.z], [q.x, y + 6.1, q.z], 0.04, 0.04);
        const f = frame(m.x, y + 4.6, m.z, 0.5);
        L.box(P.castIron, f, -0.02, 0.02, 0.6, 0.9, -0.02, 0.02);
        L.heap(0xe9cf8a, f, 0, 0, [[0.13, 0], [0.22, 0.42]], 6);
        L.heap(P.castIron, f, 0, 0, [[0.27, 0.42], [0.1, 0.6], [0, 0.64]], 6);
      }
    }
    L.add(b);
  },
};

// ------------------------------------------------------------------ stones, boxes, columns, stops

/** Free places on the pavement of a street near the wanted lengths along it. */
/** Whether a place is clear of the carriageway of every street there is between 1890 and now. */
const offRoad = (x: number, z: number): boolean => roads.every((r) => r.kind === 'path' || (r.until ?? END) <= 1890 || nearest(r.pts as P2[], x, z).d > (r.kind === 'main' ? 4.3 : 3.4));
const onPavement = (pts: P2[], want: number, side: 1 | -1, from: number): Spot | null => {
  for (let d = 0; d < 24; d += 1.5)
    for (const k of [1, -1]) {
      const p = beside(pts, want + d * k, side, 4.55);
      if (offRoad(p.x, p.z) && free(block(p.x, p.z, 1.5, 1.5, 0), from, 2024, 0, 0.8, (t) => t.what === 'road' || t.what === 'square')) return { x: p.x, z: p.z, rotY: p.rotY, r: 0 };
    }
  return null;
};
const MAIL = [onPavement(BOULEVARD_DE_LA_GARE, 176, 1, 1900), onPavement([[0, 0], [66, 0]], 30, 1, 1900), onPavement(BOULEVARD, 120, 1, 1900), onPavement(NEW_PARIS, 90, -1, 1900)].filter((s) => s !== null);
const mail = (id: string, since: number, until: number, color: number): SiteProp => ({
  id,
  since,
  ...(until < END ? { until } : {}),
  build(b, g) {
    const L = new Layers();
    for (const s of MAIL) {
      const f = frame(s.x, g(s.x, s.z), s.z, s.rotY + Math.PI);
      L.box(0x3a3d40, f, -0.06, 0.06, 0, 0.9, -0.06, 0.06);
      L.box(color, f, -0.26, 0.26, 0.85, 1.5, -0.16, 0.16);
      L.box(tint(color, -0.06), f, -0.29, 0.29, 1.5, 1.57, -0.19, 0.19);
      L.of(0xeeeae0).pane(f, -0.18, 0.18, 1, 1.2, 0.17);
      L.of(0x1f2225).pane(f, -0.18, 0.18, 1.32, 1.38, 0.17);
    }
    L.add(b);
  },
});
const MORRIS = [onPavement(BOULEVARD, 130, 1, 1890), onPavement(BOULEVARD_DE_LA_GARE, 158, 1, 1890)].filter((s) => s !== null);
/** A stone by each of these roads, `s` metres out along it. */
const stones = (list: [P2[], number][], draw: (L: Layers, f: ReturnType<typeof frame>) => void) => (b: Builder, g: Lie) => {
  const L = new Layers();
  for (const [pts, s] of list) {
    let p = beside(pts, s, 1, 5.6);
    for (let d = 2; d < 30 && !offRoad(p.x, p.z); d += 2) p = beside(pts, s + d, 1, 5.6);
    draw(L, frame(p.x, g(p.x, p.z), p.z, p.rotY));
  }
  L.add(b);
};
const OUT: [P2[], number][] = [[ROUTE_DE_FLANDRE, 170], [ROUTE_OUEST, 190], [ROUTE_DE_REIMS_EST, 170]];
// (the ids are those by which the site audit knows what must stand beside a carriageway, never in it)
const furniture: SiteProp[] = [
  lanterns,
  lights('gas-lamps-first', 1845, 1891, 'gas', 34, 215),
  lights('gas-lamps', 1891, 1925, 'gas', 38, 330),
  lights('electric-lamps-first', 1925, 1958, 'globe', 34, 330, centre),
  lights('gas-lamps-last', 1925, 1958, 'gas', 38, 330, (s) => !centre(s)),
  lights('electric-lamps', 1958, 1996, 'modern', 38, 400),
  lights('electric-lamps-today', 1996, END, 'modern', 38, 420),
  {
    // the milestones of the royal roads, one each thousand toises from Paris
    id: 'signs-milestones',
    since: 1775,
    until: 1853,
    build: stones(OUT, (L, f) => {
      L.box(P.craie, f, -0.25, 0.25, -0.3, 0.75, -0.18, 0.18);
      L.heap(P.craie, f, 0, 0, [[0.25, 0.75], [0.16, 0.95], [0, 1]], 6);
    }),
  },
  {
    // the kilometre stones of the routes nationales: white, with a round red head
    id: 'signs-kilometre-stones',
    since: 1853,
    build: stones([...OUT, [NEW_PARIS, 140]], (L, f) => {
      L.box(P.white, f, -0.2, 0.2, -0.3, 0.42, -0.13, 0.13);
      for (let i = 0; i < 4; i++) {
        const [a, c] = [(i * Math.PI) / 4, ((i + 1) * Math.PI) / 4];
        const at = (t: number, z: number): Vec3 => f(Math.cos(t) * 0.2, 0.42 + Math.sin(t) * 0.24, z);
        const T = L.of(0xb5332a);
        T.quad(at(a, 0.13), at(a, -0.13), at(c, -0.13), at(c, 0.13));
        T.tri(f(0, 0.42, 0.13), at(a, 0.13), at(c, 0.13));
        T.tri(f(0, 0.42, -0.13), at(c, -0.13), at(a, -0.13));
      }
    }),
  },
  mail('pillar-boxes-blue', 1900, 1962, 0x35587c),
  mail('pillar-boxes-yellow', 1962, END, 0xe5b92e),
  {
    // the columns for theatre bills that Morris the printer gave Paris in 1868, and then every town with a theatre
    id: 'kiosks-morris',
    since: 1892,
    solid: true,
    build(b, g) {
      const L = new Layers();
      const GREEN = 0x2f4a3a;
      for (const s of MORRIS) {
        const f = frame(s.x, g(s.x, s.z), s.z);
        L.heap(GREEN, f, 0, 0, [[0.72, 0], [0.72, 0.45], [0.62, 0.5]], 9);
        L.heap(0xd9cfb4, f, 0, 0, [[0.62, 0.5], [0.62, 2.9]], 9);
        [0xb5483a, 0x3f6f8c, 0xd0a23a].forEach((c, i) => L.of(c).pane(frame(s.x, g(s.x, s.z), s.z, i * 2.1), -0.2, 0.2, 1 + i * 0.25, 2 + i * 0.25, 0.63));
        L.heap(GREEN, f, 0, 0, [[0.62, 2.9], [0.86, 3], [0.86, 3.15], [0.5, 3.5], [0.18, 3.9], [0, 4.3]], 9);
        b.collider(1.4, 1.4, { at: [s.x, 0, s.z] });
      }
      L.add(b);
    },
  },
  ...([['gare', BOULEVARD_DE_LA_GARE, 185, 1], ['filatures', RUE_DES_FILATURES, 60, -1], ['europe', AVENUE_DE_L_EUROPE, 146, 1], ['paris', NEW_PARIS, 110, 1]] as const).map(([id, pts, s, side]): SiteProp => {
    let p = beside(pts, s, side, 5.1);
    for (let d = 2; d < 30 && !offRoad(p.x, p.z); d += 2) p = beside(pts, s + d, side, 5.1);
    return { id: `bus-stop-signs-${id}`, since: 1966, solid: true, build: (b, g) => busStop(b, g, [p.x, p.z], p.rotY, { style: 'glass' }) };
  }),
];
export const furnitureProps: SiteProp[] = [...paving, ...surfaces, ...furniture];
