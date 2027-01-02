import { P, bandstand, carPark, cemetery, kitchenGarden, park, parterre, playground, sportsGround, type Builder, type SiteProp } from '@ah/kit';
import '../plots';
import { yard } from './fabric';
import { land } from './motorways';
import { addPads, type P2 } from './plan';
import { block, type Block } from './sizes';
import { Layers, frame } from './small';
import { free, hits, take, type Taken } from './taken';
import { tree } from './trees';

/*
 * The places that were laid out for themselves: burial grounds, walled gardens, parks, allotments, playing fields, car
 * parks. Each stands as near as there is room to where it is wanted. They are put down after the plots and before the
 * houses that fill the streets.
 */
const END = Infinity;
export const level = (b: Block): number => {
  const ys = [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]].map(([u, v]) => land(b.x + u * b.w * b.cos + v * b.d * b.sin, b.z - u * b.w * b.sin + v * b.d * b.cos));
  return Math.max(...ys) - Math.min(...ys);
};
export interface Spread extends Block {
  rotY: number;
}
/** The free ground nearest to where a thing is wanted, or nothing. */
export function seek(near: P2, w: number, d: number, from: number, to: number, o: { rotY?: number[]; reach?: number; slope?: number; m?: number; water?: number; road?: number; but?: (t: Taken) => boolean } = {}): Spread | null {
  for (let r = 0; r <= (o.reach ?? 60); r += 3) {
    const n = Math.max(1, Math.round(r * 1.2));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      for (const rotY of o.rotY ?? [0]) {
        const b = block(near[0] + Math.sin(a) * r, near[1] + Math.cos(a) * r, w, d, rotY);
        if (!free(b, from, to, o.m ?? 0.6, o.water ?? 2, o.but) || level(b) >= (o.slope ?? 2.5)) continue;
        // (room is left for the houses between it and the street)
        if (!o.road || !hits(b, from, to, o.road, (t) => t.what !== 'road')) return { ...b, rotY };
      }
    }
  }
  return null;
}
export const lost: string[] = [];
const own = (id: string, near: P2, w: number, d: number, from: number, to: number, build: (b: Builder, at: P2, rotY: number, g: (x: number, z: number) => number) => void, o: Parameters<typeof seek>[5] & { solid?: boolean; flat?: boolean } = {}): SiteProp[] => {
  const s = seek(near, w, d, from, to, o);
  if (!s) {
    lost.push(id);
    return [];
  }
  take(s, from, to, 'garden');
  // (a court or a car park is levelled before it is laid)
  if (o.flat) addPads([{ x: s.x, z: s.z, w: w + 1 + w / 14, d: d + 1 + d / 14, rotY: s.rotY }]);
  return [{ id, ...(from > -Infinity ? { since: from } : {}), ...(to < END ? { until: to } : {}), ...(o.solid ? { solid: true } : {}), build: (b, g) => build(b, [s.x, s.z], s.rotY, g) }];
};
const WILD = [0, 0.3, -0.3, 0.7, -0.7];

/** Small plots of beds with their sheds, side by side: the jardins ouvriers that the abbé Lemire's league founded from 1896. */
const workers = (id: string, near: P2, w: number, d: number, from: number, to: number, rotY: number[]) =>
  own(id, near, w, d, from, to, (b, [x, z], r, g) => {
    const L = new Layers();
    const n = Math.round(w / 6.5);
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
      const f0 = frame(x, 0, z, r);
      const [ux, , uz] = f0((i - (n - 1) / 2) * 6.5, 0, s * 0.6);
      const turn = r + (s > 0 ? Math.PI : 0);
      const long = d / 2 - 1;
      const o = frame(ux, g(ux, uz), uz, turn);
      const [ex, , ez] = o(0, 0, -long);
      const fall = g(ex, ez) - g(ux, uz);
      yard(L, { f: (a, y, c) => o(a, y + (fall * -c) / long, c), w: 6.3, d: long, use: 'kitchen', seed: i * 2 + s + 40 });
    }
    L.add(b);
  }, { rotY, reach: 90 });

export const placeProps: SiteProp[] = [
  // the churchyard of the cathedral, closed with all others in the towns by the decree of 1776
  ...own('churchyard', [60, -72], 30, 12, 620, 1783, (b, at, r, g) => cemetery(b, g, at, r, 30, 12, { style: 'churchyard', seed: 3 }), { rotY: [0], reach: 40, road: 0.5 }),
  // burial outside the towns was made the law in June 1804 (23 prairial an XII)
  ...own('cemetery', [246, 78], 52, 40, 1806, END, (b, at, r, g) => {
    cemetery(b, g, at, r, 50, 38, { style: 'victorian', seed: 8 });
    const L = new Layers();
    const f = frame(at[0], g(at[0], at[1]), at[1], r);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) tree(L, f, s * 2.6, -17 + i * 6.6, 8.5, 'yew', i / 7);
    for (const [x0, x1, z0, z1] of [[-26, 26, -20, -19.7], [-26, -2, 19.7, 20], [2, 26, 19.7, 20], [-26, -25.7, -20, 20], [25.7, 26, -20, 20]]) L.box(P.briqueNord, f, x0, x1, -1, 2, z0, z1);
    L.add(b);
  }, { rotY: [0, 0.3, -0.3, 0.6], reach: 110 }),
  // the public garden on the line of the old ditch, as most towns laid one out when the ramparts went
  ...own('public-garden', [-196, -66], 46, 62, 1892, END, (b, at, r, g) => park(b, g, at, r, 46, 62, { year: 1895, edge: 'iron', pond: true, bandstand: false, trees: 26, seed: 5 }), { rotY: WILD, reach: 90, slope: 6 }),
  ...own('bandstand', [-196, -20], 11, 11, 1894, END, (b, at, r, g) => bandstand(b, g, at, r), { rotY: [0], reach: 60, slope: 1 }),
  // walled kitchen gardens of the religious houses and the great hôtels
  ...own('kitchen-garden-friars', [-146, -52], 24, 28, 1262, 1791, (b, at, r, g) => kitchenGarden(b, g, at, r, 24, 28, { wall: P.craie, h: 2, centre: 'well', seed: 6 }), { rotY: WILD, reach: 50, road: 9 }),
  ...own('kitchen-garden-abbey', [306, -34], 34, 30, 1120, 1791, (b, at, r, g) => kitchenGarden(b, g, at, r, 34, 30, { wall: P.craie, h: 2, centre: 'pond', seed: 9 }), { rotY: WILD, reach: 70 }),
  ...own('parterre-intendance', [104, -84], 30, 24, 1793, END, (b, at, r, g) => parterre(b, g, at, r, 30, 24, { style: 'broderie', fountain: true, seed: 2 }), { rotY: [0, Math.PI / 2], reach: 60, road: 9 }),
  ...workers('allotments-canal', [-196, 196], 58, 26, 1905, 1988, [0, -0.1, 0.1]),
  ...workers('allotments-line', [-60, 262], 46, 26, 1908, END, [0, 0.08, -0.08]),
  ...workers('allotments-estate', [226, 378], 58, 26, 1946, END, [0, 0.2, -0.2]),
  // the municipal stadium of the Popular Front years, when the state first paid for such things
  ...own('stadium', [-206, 404], 74, 112, 1937, END, (b, at, r, g) => sportsGround(b, g, 'football', at, r, { scale: 0.96, stand: true }), { flat: true, rotY: [0.2, 0, 0.5, -0.3, 0.9, 1.3], reach: 150, slope: 5, m: 1 }),
  ...own('tennis-court', [-150, 330], 22, 40, 1972, END, (b, at, r, g) => sportsGround(b, g, 'tennis', at, r), { flat: true, rotY: [0.2, 0, 1.5], reach: 120, slope: 2 }),
  ...own('playground-estate', [250, 272], 17, 13, 1966, END, (b, at, r, g) => playground(b, g, at, r, { year: 1970 }), { flat: true, rotY: [0], reach: 50 }),
  ...own('playground-acacias', [20, -340], 17, 13, 1976, END, (b, at, r, g) => playground(b, g, at, r, { year: 1995 }), { flat: true, rotY: [0], reach: 60, slope: 2.5 }),
  // car parks: of the estate, of the shops
  ...own('car-park-des-peupliers', [250, 260], 38, 16, 1964, END, (b, at, r, g) => carPark(b, g, at, r, 38, 16, { age: '1970s', fill: 0.6, seed: 4 }), { flat: true, reach: 50, slope: 1.6 }),
  ...own('car-park-des-tilleuls', [250, 318], 38, 16, 1966, END, (b, at, r, g) => carPark(b, g, at, r, 38, 16, { age: '1970s', fill: 0.6, seed: 5 }), { flat: true, reach: 50, slope: 1.6 }),
  ...own('car-park-de-l-hypermarche', [-84, -520], 58, 48, 1995, END, (b, at, r, g) => carPark(b, g, at, r, 58, 48, { age: '1990s', fill: 0.55, seed: 6, trees: true }), { flat: true, rotY: [0, 0.15, -0.15, 0.3], reach: 70, slope: 5 }),
];
