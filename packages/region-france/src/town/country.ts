import { P, bankTrees, mix, type Builder, type SiteProp } from '@ah/kit';
import './green';
import { along, beside, lengthOf, offset } from './lines';
import { MILLS } from './landmarks';
import { land } from './motorways';
import { CANAL, CASTLE_HILL, field, type P2 } from './plan';
import { seek } from './places';
import { ALLEE_DES_PEUPLIERS, ALLEE_DES_TILLEULS, AVENUE_DE_L_EUROPE, AVENUE_ESPLANADE, BOULEVARD, BOULEVARD_DE_LA_GARE, NEW_PARIS, OLD_PARIS, ROUTE_DE_FLANDRE, ROUTE_DE_REIMS_EST, ROUTE_OUEST, TAKEN_OVER } from './roads';
import { block } from './sizes';
import { Layers, cart, frame, rng, type Fr, type Lie } from './small';
import { hits, spans, take } from './taken';
import { tree, type Tree } from './trees';

/*
 * The land round the town: the rows of trees along the roads, boulevards, canal and river, the woods on the plateau, the
 * vines on the sunny side of the valley, and the meadows by the water.
 *
 * The dates. An order of 1720 had the royal roads planted with a row on each side, and it was done as each road was made
 * up in the years after 1740: with elms in the eighteenth century, and with planes on the road of the railway age. The great clearing of the woods was in the eleventh to the thirteenth centuries. Vines stood on the slopes of
 * the Oise, the Aisne and the Laonnois until the railway brought cheaper wine from the south, and mildew and phylloxera
 * finished them between 1870 and 1890. The plane trees and elms of the main roads were felled from the 1960s for the cars.
 */
const END = Infinity;
type Spot = [x: number, z: number, h: number, kind: Tree];
interface Group {
  id: string;
  since: number;
  until: number;
  list: Spot[];
}
const groups: Group[] = [];
const few = (y: number, way: 1 | -1): number => {
  const n = y < 1850 ? 12 : 4;
  return Number.isFinite(y) ? way * Math.ceil((way * y) / n) * n : y;
};
/** Plant a list for some years, each tree for as long as nothing else wants its ground. */
function plant(id: string, list: Spot[], from: number, to: number, o: { room?: number; water?: number } = {}): void {
  const by = new Map<string, Spot[]>();
  for (const t of list) {
    const b = block(t[0], t[1], o.room ?? 1.6, o.room ?? 1.6, 0);
    for (const [a, c] of spans(b, 0, o.water ?? 1.5)) {
      // (few dates, so that a row is not felled tree by tree)
      const [s, u] = [Math.max(from, few(a, 1)), Math.min(to, few(c, -1))];
      if (u - s < 12) continue;
      const key = `${s}:${u}`;
      if (!by.has(key)) by.set(key, []);
      by.get(key)!.push(t);
      take(b, s, u, 'prop');
      break;
    }
  }
  let n = 0;
  for (const [k, l] of by) {
    const [s, u] = k.split(':').map(Number);
    groups.push({ id: n++ ? `${id}-${n}` : id, since: s, until: u, list: l });
  }
}
const r = rng(71);
const rowOf = (pts: P2[], d: number, gap: number, h: number, kind: Tree, a = 0, c = lengthOf(pts)): Spot[] => {
  const line = offset(pts, d);
  const out: Spot[] = [];
  for (let s = a + gap / 2; s < Math.min(c, lengthOf(line)); s += gap) {
    if (r() < 0.05) continue;
    const p = along(line, s);
    out.push([p.x + (r() - 0.5) * 0.4, p.z + (r() - 0.5) * 0.4, h * (0.86 + r() * 0.26), kind]);
  }
  return out;
};
const both = (pts: P2[], d: number, gap: number, h: number, kind: Tree, a?: number, c?: number): Spot[] => [...rowOf(pts, d, gap, h, kind, a, c), ...rowOf(pts, -d, gap, h, kind, a, c)];
const near = (pts: P2[], m: number) => pts.filter((p) => Math.hypot(p[0], p[1]) < m);
const cut = (pts: P2[], axis: 0 | 1, [a, b]: readonly [number, number]) => pts.filter((p) => p[axis] < Math.min(a, b) - 6 || p[axis] > Math.max(a, b) + 6);

// ---- the royal roads, each planted when it was made up; then felled for the cars, but for the road to Flanders
plant('trees-old-paris-road', both(near(OLD_PARIS, 430), 7.4, 11, 11, 'elm', 60), 1746, 1849);
plant('trees-flanders-road', both(near(ROUTE_DE_FLANDRE, 700), 7.4, 11, 12, 'elm', 20), 1752, 1978);
plant('trees-west-road', both(near(ROUTE_OUEST, 620), 7.4, 11, 12, 'elm', 20), 1761, 1966);
plant('trees-reims-road', both(near(ROUTE_DE_REIMS_EST, 620), 7.4, 11, 12, 'elm', 20), 1769, 1971);
plant('trees-route-nationale', both(near(NEW_PARIS, 640), 7.4, 11, 12, 'plane', 120), 1853, 1974);
// ---- the boulevards on the line of the ramparts: two rows of limes on each side, as laid out in 1890
plant('trees-boulevard', [...both(BOULEVARD, 6.2, 7.5, 8.5, 'lime', 4), ...both(BOULEVARD, 9.6, 7.5, 8.5, 'lime', 8)], 1891, END, { room: 1 });
plant('trees-station-boulevard', both(BOULEVARD_DE_LA_GARE, 6.3, 9, 8, 'plane', 20), 1856, END, { room: 1 });
plant('trees-esplanade', both(AVENUE_ESPLANADE, 6.3, 9, 8, 'lime', 12), 1897, END, { room: 1 });
plant('trees-estate', [...both(ALLEE_DES_PEUPLIERS, 7, 9, 13, 'poplar'), ...both(ALLEE_DES_TILLEULS, 6.6, 9, 7.5, 'lime'), ...both(AVENUE_DE_L_EUROPE, 7.2, 10, 8, 'plane', 70)], 1968, END, { room: 1.2 });
// ---- the towpath's poplars, which shaded the horses and paid for the upkeep
plant('trees-canal', [...rowOf(CANAL.pts, 11.5, 8, 17, 'poplar'), ...rowOf(CANAL.pts, -11.5, 8, 17, 'poplar')], 1846, END, { room: 1.2 });

// ---- the meadows: willows along the water, pollarded for poles and withies, and poplars planted in blocks from about 1780
const bank = (a: P2, b: P2, side: 1 | -1, off: number): P2[] => field.line(field.along(a[0], a[1]), field.along(b[0], b[1]), side, off, { step: 9 }).map((p): P2 => [p[0], p[1]]);
const willows = (line: P2[], gap: number, h: number, kind: Tree): Spot[] => rowOf(line, 0, gap, h, kind).map(([x, z, t, k]): Spot => [x + (r() - 0.5) * 2, z + (r() - 0.5) * 2, t, k]);
plant('trees-willows-amont', [...willows(bank([-640, 90], [-300, 80], 1, 4), 13, 6, 'pollard'), ...willows(bank([-640, 90], [-300, 80], -1, 4), 15, 6, 'pollard')], -Infinity, END, { water: 1.6 });
plant('trees-willows-de-l-ile', willows(bank([-180, 150], [-60, 140], -1, 3.6), 12, 5.5, 'pollard'), -Infinity, END, { water: 1.6 });
plant('trees-willows-aval', [...willows(bank([150, 108], [620, 280], 1, 4), 15, 6, 'pollard'), ...willows(bank([240, 122], [620, 280], -1, 4), 15, 6.5, 'willow')], -Infinity, END, { water: 1.6 });
plant('trees-willows-rive-gauche', willows(bank([-280, 95], [-70, 142], 1, 4), 11, 6.5, 'willow'), -Infinity, END, { water: 1.6 });
const block5 = (cx: number, cz: number, n: number, m: number, a: number, h: number): Spot[] => {
  const out: Spot[] = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const [u, v] = [(i - (n - 1) / 2) * 7, (j - (m - 1) / 2) * 7];
    out.push([cx + u * Math.cos(a) + v * Math.sin(a), cz - u * Math.sin(a) + v * Math.cos(a), h * (0.9 + r() * 0.2), 'poplar']);
  }
  return out;
};
plant('trees-poplars-amont', block5(-520, 150, 8, 4, 0.1, 17), 1788, END);
plant('trees-poplars-aval', block5(470, 110, 7, 4, -0.3, 17), 1812, END);
plant('trees-poplars-du-bras', block5(-330, 112, 5, 3, 0, 16), 1830, END);

// ---- woods. [x, z, half width, half depth, turn, from, until]
const WOODS: [number, number, number, number, number, number, number][] = [
  // never cleared: on the heads of the plateau
  [-560, -420, 120, 62, 0.4, -Infinity, END], [-250, -700, 150, 60, -0.1, -Infinity, END], [190, -690, 120, 50, 0.15, -Infinity, END], [640, -330, 110, 60, -0.5, -Infinity, END],
  [620, 560, 130, 60, 0.3, -Infinity, END], [60, 760, 170, 55, 0, -Infinity, END], [-430, 640, 130, 60, -0.3, -Infinity, END], [-700, -230, 70, 60, 0.2, -Infinity, END],
  // the forest as it was, cleared for the plough between about 1060 and 1250
  [-340, -330, 80, 55, 0.3, -Infinity, 1105], [330, -380, 100, 60, -0.2, -Infinity, 1168], [20, -420, 110, 44, 0, -Infinity, 1132], [-420, 420, 90, 55, 0.5, -Infinity, 1210], [330, 440, 100, 50, -0.2, -Infinity, 1148], [150, 560, 90, 50, 0.1, -Infinity, 1236],
  // and nearer, cleared by the Gauls and the villas
  [-130, -290, 70, 40, 0.1, -Infinity, -96], [160, -300, 80, 36, 0, -Infinity, -38], [-190, 290, 70, 40, 0.2, -Infinity, 22], [220, 300, 90, 40, 0, -Infinity, -12],
  // woods come back on poor ground after the vines and the sheep
  [-496, -306, 42, 34, 0.2, 1912, END], [350, -520, 52, 30, 0, 1934, END],
];
WOODS.forEach(([x, z, w, d, turn, from, to], i) => {
  const list: Spot[] = [];
  const q = rng(300 + i);
  const room = Math.hypot(x, z) > 480 ? 9.4 : 8;
  for (let u = -w; u <= w; u += room) for (let v = -d; v <= d; v += room) {
    const [a, c] = [u + (q() - 0.5) * room * 0.9, v + (q() - 0.5) * room * 0.9];
    const edge = Math.hypot(a / w, c / d) + 0.16 * Math.sin(Math.atan2(c, a) * 3 + i);
    if (edge > 1) continue;
    list.push([x + a * Math.cos(turn) + c * Math.sin(turn), z - a * Math.sin(turn) + c * Math.cos(turn), (edge > 0.86 ? 7 : 11) + q() * 5, 'wood']);
  }
  plant(`wood-${i + 1}`, list, from, to, { room: 3 });
});
// the trees on the castle's hill, kept low while it could be besieged
const hill: Spot[] = [];
for (let i = 0; i < 90; i++) {
  const [a, t] = [r() * Math.PI * 2, 50 + r() * 36];
  hill.push([CASTLE_HILL.x + Math.cos(a) * t, CASTLE_HILL.z + Math.sin(a) * t, 6 + r() * 6, 'oak']);
}
plant('trees-castle-hill-early', hill, -Infinity, 950);
plant('trees-castle-hill', hill, 1640, END);
// (once the ruin was something to walk to, the slopes away from the town were let go to wood)
const slopes: Spot[] = [];
for (let i = 0; i < 120; i++) {
  const [a, t] = [2.2 + r() * 3.6, 44 + r() * 52];
  slopes.push([CASTLE_HILL.x + Math.sin(a) * t, CASTLE_HILL.z + Math.cos(a) * t, 7 + r() * 6, 'wood']);
}
plant('castle-wood', slopes, 1812, END, { room: 3 });
// plane trees on the lawns of the estate
const lawns: Spot[] = [];
for (let i = 0; i < 130; i++) lawns.push([176 + r() * 176, 222 + r() * 130, 6.5 + r() * 2.5, r() < 0.75 ? 'plane' : 'lime']);
plant('trees-estate-lawns', lawns, 1968, END, { room: 5 });

// ---- hedges of trees round a few closes, and single trees in the fields
const lone: Spot[] = [];
for (let i = 0; i < 70; i++) {
  const [a, t] = [r() * Math.PI * 2, 230 + r() * 330];
  lone.push([Math.cos(a) * t, 20 + Math.sin(a) * t, 7 + r() * 6, r() < 0.3 ? 'fruit' : 'oak']);
}
plant('trees-field', lone, -Infinity, 1962);
plant('trees-field-late', lone.filter((_, i) => i % 4 === 0), 1962, END);

const planted: SiteProp[] = groups.map((g): SiteProp => ({
  id: g.id,
  ...(g.since > -Infinity ? { since: g.since } : {}),
  ...(g.until < END ? { until: g.until } : {}),
  build(b: Builder, ground: Lie) {
    const L = new Layers();
    for (const [x, z, h, kind] of g.list) tree(L, frame(x, ground(x, z), z), 0, 0, h, kind, Math.abs(Math.sin(x * 12.9898 + z * 78.233)));
    L.add(b);
  },
}));

// ------------------------------------------------------------------ the vines

/** Blocks of vines on the slope that looks south; each grubbed up in its own year. */
const VINE = mix(0x6f9145, P.leaf, 0.3);
const vines: SiteProp[] = [];
([[-150, -214], [-178, -236], [70, -204], [104, -214], [136, -226], [176, -236], [60, -236], [96, -248], [232, -236], [-154, -250], [290, -222], [20, -240], [140, -262], [330, -244]] as P2[]).forEach((p, i) => {
  const from = 1085 + i * 11;
  const to = 1868 + ((i * 5) % 14) * 2;
  const s = seek(p, 30, 24, from, to, { rotY: [0, 0.12, -0.12, 0.25], reach: 26, slope: 9, m: 1 });
  if (!s) return;
  take(s, from, to, 'garden');
  vines.push({
    id: `vines-${i + 1}`,
    since: from,
    until: to,
    build(b, ground) {
      // (vines stood without order, each on its own stake, and were renewed by layering)
      const L = new Layers();
      const q = rng(i + 800);
      const f = frame(s.x, 0, s.z, s.rotY);
      for (let u = -14.4; u <= 14.4; u += 1.9) for (let v = -11.4; v <= 11.4; v += 1.9) {
        if (q() < 0.06) continue;
        const [x, , z] = f(u + (q() - 0.5) * 0.9, 0, v + (q() - 0.5) * 0.9);
        const y = ground(x, z);
        L.heap(q() < 0.5 ? VINE : mix(VINE, P.leafDark, 0.25), frame(x, y, z), 0, 0, [[0.5, 0], [0, 1.25]], 4);
      }
      L.add(b);
    },
  });
});

// ------------------------------------------------------------------ the meadows and the fields

const beasts = (L: Layers, g: Lie, at: P2, n: number, spread: number, colors: number[], big: number, seed: number) => {
  const q = rng(seed);
  for (let i = 0; i < n; i++) {
    const [a, t] = [q() * 6.3, Math.sqrt(q()) * spread];
    const [x, z] = [at[0] + Math.cos(a) * t, at[1] + Math.sin(a) * t];
    if (field.edge(x, z) < 2.5 || hits(block(x, z, 2, 2, 0), 1000, 2000, 0, (k) => k.what === 'prop')) continue;
    const f: Fr = frame(x, g(x, z), z, q() * 6.3, big);
    const c = colors[Math.floor(q() * colors.length)];
    L.box(c, f, -0.3, 0.3, 0.55, 1.35, -0.95, 0.85);
    L.box(c, f, -0.16, 0.16, 0.75, 1.3, 0.85, 1.4);
    for (const k of [-0.75, 0.65]) L.box(c, f, -0.26, 0.26, 0, 0.6, k - 0.1, k + 0.1);
  }
};
const COWS = [0x8b4a32, 0xd9cfbe, 0x3a3330, 0xc8b49a];
const herds: SiteProp[] = [
  { id: 'herds', build(b, g) {
    const L = new Layers();
    beasts(L, g, [-430, 120], 13, 30, COWS, 1, 1);
    beasts(L, g, [420, 130], 12, 30, COWS, 1, 2);
    beasts(L, g, [-290, 130], 7, 18, COWS, 1, 3);
    L.add(b);
  } },
  { id: 'sheep', until: 1925, build(b, g) {
    const L = new Layers();
    beasts(L, g, [-330, -250], 34, 20, [0xe2dccb, 0xd8d0bc], 0.55, 4);
    beasts(L, g, [330, -310], 30, 20, [0xe2dccb, 0xd8d0bc], 0.55, 5);
    L.add(b);
  } },
  { id: 'ricks', until: 1958, build(b, g) {
    // ricks by the farms and the mills, and a cart being loaded
    const L = new Layers();
    const spots: P2[] = [[-308, 30], [-316, 36], [-340, 46], [286, 54], [292, 47], [MILLS[0][0] + 16, MILLS[0][1] + 8], [-78, -228], [-70, -222], [60, 250], [-224, 262]];
    for (const [x, z] of spots) if (!hits(block(x, z, 6, 6, 0), 1100, 1900) && field.edge(x, z) > 4) L.heap(0xcbb068, frame(x, g(x, z), z), 0, 0, [[2.2, -0.2], [2.6, 2.2], [0, 5]], 8);
    cart(L, frame(-322, g(-322, 52), 52, 0.7), 0xb3a75f);
    L.add(b);
  } },
  // (the by-pass takes the upper part of the brook in a culvert)
  ...([['brookside-upper', [[-397, -200], [-389, -130]], 1978], ['brookside', [[-390, -110], [-391, -45], [-383, -14]], END], ['brookside-lower', [[-357, 22], [-351, 46]], END]] as [string, P2[], number][]).map(([id, line, until]): SiteProp => ({
    id,
    ...(until < END ? { until } : {}),
    build: (b, g) => bankTrees(b, g, line, { kinds: ['alder', 'willow'], gap: 20, h: 7, seed: 9 }),
  })),
];
export const countryProps: SiteProp[] = [...planted, ...vines, ...herds];
