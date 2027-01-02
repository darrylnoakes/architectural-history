import { P, keiTruck, lamp, mix, tint, vendingMachine, type Builder, type SiteProp } from '@ah/kit';
import { soup } from '../lineages/farm/shared';
import { bales, smallBoat } from '../lineages/station/shared';
import { FOUNDED, WATER } from './plan';

/*
 * What stands on the open ground of the town between the plots.
 *
 * From about 1640 to 1868: kitchen gardens, drying yards, stacked timber and dyers' racks by the
 * river, cloth bleaching on the bank, boats drawn up, rice bales at the harbour, fire ladders.
 * After 1868 the gardens shrink. In the 20th century the same ground goes to allotments, gravel lots,
 * car parks let by the month, tennis courts, small parks, a coin laundry; the harbour becomes a boat
 * ramp with moorings.
 *
 * Each thing is a few boxes. Things with the same years are put together in one prop, so there are few
 * meshes. Slabs on the ground are 0.1 m thick: thinner ones flicker against the ground from far off.
 * The years follow the plots and roads round each piece (plots.ts, roads.ts).
 */

type Rect4 = [x0: number, x1: number, z0: number, z1: number];
type Draw = (b: Builder) => void;
const T = 0.1;
const flat = { jitter: false } as const;

/** A thin piece of ground of another colour. */
const slab = (b: Builder, [x0, x1, z0, z1]: Rect4, color: number, h = T) => b.box(x1 - x0, h, z1 - z0, color, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], ...flat });
const GRAVEL = mix(P.gravel, P.concrete, 0.35);
const LAWN = mix(P.grass, P.paddyGreen, 0.25);
const EARTH = mix(P.earth, P.gravel, 0.35);

/** A small round tree with one crown. */
function tree(b: Builder, x: number, z: number, h: number, color: number = P.leaf): void {
  b.cyl(h * 0.045, h * 0.5, P.bark, { at: [x, 0, z], segs: 4, ...flat });
  b.blob(h * 0.32, color, { at: [x, h * 0.66, z], stretch: [1.15, 0.95, 1.15] });
}
const hedge = (b: Builder, [x0, x1, z0, z1]: Rect4, h = 1.1) => b.box(x1 - x0, h, z1 - z0, tint(P.leafDark, 0.03), { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], ...flat });

/** Vegetable beds: turned earth with rows of greens along the longer side. `extra` puts a persimmon tree and a tool shed at the ends. */
function beds(b: Builder, r: Rect4, extra: '' | 'tree' | 'shed' | 'both' = ''): void {
  const [x0, x1, z0, z1] = r;
  slab(b, r, tint(P.soil, 0.05));
  const alongX = x1 - x0 > z1 - z0;
  const [L, D] = alongX ? [x1 - x0, z1 - z0] : [z1 - z0, x1 - x0];
  const n = Math.max(2, Math.floor(D / 2.1));
  for (let i = 0; i < n; i++) {
    const k = (i * 3 + Math.round(Math.abs(x0))) % 5;
    if (k === 4) continue;
    const u = -D / 2 + (D * (i + 0.5)) / n;
    const len = L * (k === 1 ? 0.62 : 0.92);
    const c = [P.leaf, P.paddyGreen, tint(P.leafDark, 0.05), mix(P.leaf, P.reed, 0.35)][k];
    b.box(alongX ? len : 1.1, 0.4, alongX ? 1.1 : len, c, { at: [(x0 + x1) / 2 + (alongX ? (k === 1 ? L * 0.15 : 0) : u), T, (z0 + z1) / 2 + (alongX ? u : k === 1 ? L * 0.15 : 0)], ...flat });
  }
  if (extra === 'tree' || extra === 'both') tree(b, x1 - 1.6, z1 - 1.6, 4.6, mix(P.leaf, P.brickOrange, 0.35));
  if (extra === 'shed' || extra === 'both') {
    b.box(2.2, 2, 1.8, P.sugiBoard, { at: [x0 + 1.5, 0, z0 + 1.3], ...flat });
    b.box(2.6, 0.12, 2.2, P.steel, { at: [x0 + 1.5, 2, z0 + 1.3], ...flat });
  }
}

/** A parked car seen from a distance: body, cabin and wheels in five boxes. */
export function parked(b: Builder, x: number, z: number, turned: boolean, color: number): void {
  const box = (along: number, h: number, across: number, y: number, c: number, off = 0) =>
    b.box(turned ? along : across, h, turned ? across : along, c, { at: [x + (turned ? off : 0), T + y, z + (turned ? 0 : off)], ...flat });
  box(4.1, 0.55, 1.7, 0.3, color);
  box(2.2, 0.32, 1.52, 0.85, P.windowDark, -0.2);
  box(1.8, 0.24, 1.46, 1.17, color, -0.25);
  for (const o of [-1.25, 1.25]) box(0.6, 0.32, 1.74, 0, P.black, o);
}
const PAINT = [P.white, P.steel, P.concreteWhite, P.black, P.totanBlue, P.white, P.vendingRed, P.cream];

/** A car park let by the month: tarmac or gravel, bays, some cars and the owner's board. */
function lot(b: Builder, r: Rect4, o: { gravel?: boolean; full?: number; truck?: boolean } = {}): void {
  const [x0, x1, z0, z1] = r;
  slab(b, r, o.gravel ? GRAVEL : P.tarmac);
  // bays across the shorter side, one or two rows of them
  const alongZ = z1 - z0 >= x1 - x0;
  const [L, D] = alongZ ? [z1 - z0, x1 - x0] : [x1 - x0, z1 - z0];
  const rows = D >= 15 ? 2 : 1;
  const n = Math.floor((L - 1) / 2.7);
  for (let k = 0; k < rows; k++) {
    const across = rows === 1 ? (D > 9 ? -D / 2 + 3.2 : 0) : (k ? 1 : -1) * (D / 2 - 3);
    for (let i = 0; i <= n; i++) {
      const u = -L / 2 + 0.6 + i * 2.7;
      const at = (v: number): [number, number] => (alongZ ? [(x0 + x1) / 2 + across, (z0 + z1) / 2 + v] : [(x0 + x1) / 2 + v, (z0 + z1) / 2 + across]);
      if (!o.gravel) {
        const [x, z] = at(u);
        b.box(alongZ ? 4.6 : 0.14, 0.03, alongZ ? 0.14 : 4.6, P.white, { at: [x, T, z], ...flat });
      }
      if (i === n || (i * 5 + k * 3 + Math.round(Math.abs(x0))) % 10 >= (o.full ?? 4)) continue;
      const [x, z] = at(u + 1.35);
      if (o.truck && i % 4 === 0) keiTruck(b, P.white, [x, T, z], alongZ ? Math.PI / 2 : 0);
      else parked(b, x, z, alongZ, PAINT[(i + 3 * k + Math.round(Math.abs(z0))) % PAINT.length]);
    }
  }
  b.box(0.1, 2, 0.1, P.steel, { at: [x0 + 0.5, 0, z0 + 0.5], ...flat }).box(1.3, 0.8, 0.08, P.white, { at: [x0 + 0.9, 1.4, z0 + 0.6], ...flat }).box(1.3, 0.24, 0.1, P.totanBlue, { at: [x0 + 0.9, 1.95, z0 + 0.6], ...flat });
}

/** A neighbourhood park: bare earth, a slide, swings, a bench or two, a hedge and trees. */
function park(b: Builder, r: Rect4, trees: number): void {
  const [x0, x1, z0, z1] = r;
  const [x, z] = [(x0 + x1) / 2, (z0 + z1) / 2];
  slab(b, r, mix(EARTH, P.cream, 0.3));
  hedge(b, [x0, x1, z1 - 0.9, z1], 0.9);
  // the slide
  b.box(1.1, 0.12, 1.1, P.totanBlue, { at: [x - 4, 1.8, z], ...flat });
  for (const s of [-1, 1]) b.box(0.1, 2.6, 1, P.totanBlue, { at: [x - 4 - 0.5, 0, z + s * 0.5], ...flat });
  b.beam([x - 3.5, 1.85, z], [x - 0.4, 0.3, z], 0.7, 0.1, P.aluminium, flat);
  b.beam([x - 4.6, 1.8, z], [x - 5.6, 0, z], 0.7, 0.1, P.steel, flat);
  // the swings
  b.box(4, 0.12, 0.12, P.doorYellow, { at: [x + 4, 2.3, z], ...flat });
  for (const s of [-1, 1]) for (const t of [-1, 1]) b.beam([x + 4 + s * 2, 2.4, z], [x + 4 + s * 2, 0, z + t], 0.1, 0.1, P.doorYellow, flat);
  for (const s of [-0.9, 0.9]) b.box(0.5, 0.06, 0.25, P.vendingRed, { at: [x + 4 + s, 0.5, z], ...flat }).box(0.44, 1.8, 0.03, P.steel, { at: [x + 4 + s, 0.55, z], ...flat });
  // a sand pit and a bench
  b.box(3, 0.3, 3, P.concrete, { at: [x, 0, z0 + 3], ...flat }).box(2.6, 0.32, 2.6, P.cream, { at: [x, 0, z0 + 3], ...flat });
  b.box(1.8, 0.45, 0.45, P.pine, { at: [x + 4, 0, z1 - 2], ...flat });
  for (let i = 0; i < trees; i++) tree(b, i % 2 ? x1 - 2 : x0 + 2, z0 + 2 + ((z1 - z0 - 4) * Math.floor(i / 2)) / Math.max(1, Math.ceil(trees / 2) - 1), b.range(5, 6.5));
}

/** Lengths of dyed cloth hung to dry from tall frames. */
function dryingYard(b: Builder, [x0, x1, z0, z1]: Rect4): void {
  slab(b, [x0, x1, z0, z1], EARTH);
  const alongZ = z1 - z0 > x1 - x0;
  const [L, D] = alongZ ? [z1 - z0, x1 - x0] : [x1 - x0, z1 - z0];
  const rows = Math.max(1, Math.floor(D / 4));
  const dye = [P.totanBlue, tint(P.totanBlue, -0.12), P.hinoki, tint(P.totanBlue, 0.12), P.white, mix(P.shuNuri, P.oak, 0.4)];
  for (let k = 0; k < rows; k++) {
    const v = -D / 2 + (D * (k + 0.5)) / rows;
    const put = (u: number, along: number, h: number, y: number, c: number, t: number) =>
      b.box(alongZ ? t : along, h, alongZ ? along : t, c, { at: [(x0 + x1) / 2 + (alongZ ? v : u), y, (z0 + z1) / 2 + (alongZ ? u : v)], ...flat });
    put(0, L - 1, 0.1, 3.3, P.oak, 0.1);
    const posts = Math.max(2, Math.round(L / 6) + 1);
    for (let i = 0; i < posts; i++) put(-L / 2 + 0.6 + ((L - 1.2) * i) / (posts - 1), 0.14, 3.4, 0, P.oak, 0.14);
    for (let u = -L / 2 + 1.4, i = 0; u < L / 2 - 1; u += 1.1, i++) if ((i * 7 + k) % 6 < 4) put(u, 0.7, 2.6, 0.7, dye[(i + k) % dye.length], 0.04);
  }
}

/** Timber floated down the river and stacked to season, with poles leaning on a rail. */
function timberYard(b: Builder, r: Rect4): void {
  const [x0, x1, z0, z1] = r;
  slab(b, r, EARTH);
  const wood = [P.pine, P.hinoki, P.cedar, P.sugiBoard];
  let i = 0;
  for (let x = x0 + 1.8; x + 1.4 < x1; x += 3.6, i++) {
    const L = z1 - z0 - 2 - (i % 3) * 1.6;
    for (let y = 0; y < 2 + (i % 2); y++) b.box(2.6 - y * 0.5, 0.55, L - y * 0.4, tint(wood[(i + y) % 4], (y % 2) * 0.04 - 0.02), { at: [x, T + y * 0.6, (z0 + z1) / 2], ...flat });
  }
}

/** White cloth laid out on the river bank to bleach in the sun. */
function bleaching(b: Builder, x0: number, x1: number, z: number): void {
  for (let x = x0, i = 0; x + 12 < x1; x += 14, i++) for (const s of [0, 1]) if ((i + s) % 4) b.box(12, 0.08, 0.7, s ? P.white : P.hinoki, { at: [x + 6, 0.06, z + s * 1.3], ...flat });
}

/** A ladder with a bell, for the fire watch. */
function fireLadder(b: Builder, x: number, z: number): void {
  for (const s of [-0.35, 0.35]) b.box(0.16, 8.4, 0.16, P.oakDark, { at: [x + s, 0, z], ...flat });
  for (let y = 0.7; y < 8; y += 0.75) b.box(0.7, 0.08, 0.08, P.oak, { at: [x, y, z], ...flat });
  b.box(1.5, 0.12, 0.9, P.sugiBoard, { at: [x, 8.5, z], ...flat });
  b.cyl(0.24, 0.55, P.castIron, { at: [x, 7.8, z + 0.35], segs: 6, ...flat });
}

/** A roadside Jizo under a little roof. */
function jizo(b: Builder, x: number, z: number, r: number): void {
  b.group({ at: [x, 0, z], rotY: r }, () => {
    b.box(1.6, 0.4, 1.2, P.ishigaki, flat);
    for (const s of [-1, 1]) b.box(0.1, 1.5, 0.9, P.oakDark, { at: [s * 0.65, 0.4, 0], ...flat });
    b.gable(1.7, 1.3, 0.5, P.sugiBoard, { at: [0, 1.9, 0], ridge: 'x', overhang: 0.15, ...flat });
    b.box(0.32, 0.7, 0.28, P.granite, { at: [0, 0.4, 0.1], ...flat }).box(0.36, 0.22, 0.32, P.vendingRed, { at: [0, 0.75, 0.1], ...flat }).box(0.24, 0.24, 0.24, P.granite, { at: [0, 1.1, 0.1], ...flat });
  });
}

/** The street's refuse point: a cage with a green net. */
const refuse = (b: Builder, x: number, z: number) =>
  void b.box(2.2, 1, 1, P.steel, { at: [x, 0, z], ...flat }).box(2, 0.12, 0.9, P.cladGreen, { at: [x, 1, z], ...flat }).box(0.7, 0.45, 0.6, P.white, { at: [x + 1.7, 0, z], ...flat });

function coinLaundry(b: Builder, x: number, z: number): void {
  // its front faces north, to the lane
  slab(b, [x - 8, x + 8, z - 6, z + 5], P.tarmac);
  b.box(9, 3, 5.4, P.cream, { at: [x - 2, T, z + 1.6], ...flat });
  b.box(9.4, 0.8, 5.8, P.totanBlue, { at: [x - 2, 3.1, z + 1.6], ...flat });
  b.panel(7.6, 2.2, P.windowLit, { at: [x - 2, 0.4, z - 1.1], facing: '-z', depth: 0.03 });
  for (let i = 0; i < 5; i++) b.box(1, 1.7, 0.05, i % 2 ? P.white : P.aluminium, { at: [x - 5 + i * 1.5, 0.4, z - 1.17], ...flat });
  b.box(3.4, 0.6, 0.08, P.white, { at: [x - 2, 3.2, z - 1.34], ...flat });
  b.light([x - 2, 0, z - 3], 5);
  for (const k of [0, 1]) vendingMachine(b, k ? P.totanBlue : P.vendingRed, [x + 3.6 + k * 1.1, T, z - 0.8], Math.PI);
  parked(b, x - 5, z - 3.6, false, P.white);
}

function tennis(b: Builder, r: Rect4): void {
  const [x0, x1, z0, z1] = r;
  const [x, z] = [(x0 + x1) / 2, (z0 + z1) / 2];
  slab(b, r, mix(P.earth, P.cream, 0.25));
  for (const s of [-1, 1]) {
    b.box(0.12, 0.02, 16, P.white, { at: [x + s * 4.1, T, z], ...flat }).box(0.12, 0.02, 16, P.white, { at: [x + s * 5.5, T, z], ...flat });
    b.box(11, 0.02, 0.12, P.white, { at: [x, T, z + s * 8], ...flat }).box(8.2, 0.02, 0.12, P.white, { at: [x, T, z + s * 4.4], ...flat });
    b.box(0.08, 1.1, 0.08, P.steel, { at: [x + s * 5.9, T, z], ...flat });
  }
  b.box(11.8, 0.5, 0.03, P.cladGrey, { at: [x, 0.55, z], ...flat });
}

/** The path on the north bank of the river, with a rail on the water side. */
function bankPath(b: Builder, x0: number, x1: number): void {
  slab(b, [x0, x1, -16.9, -15.2], GRAVEL);
  for (const y of [0.55, 1]) b.box(x1 - x0, 0.06, 0.06, P.cream, { at: [(x0 + x1) / 2, y, -12.2], ...flat });
  const n = Math.max(1, Math.round((x1 - x0) / 7));
  for (let i = 0; i <= n; i++) b.box(0.09, 1.3, 0.09, P.cream, { at: [x0 + ((x1 - x0) * i) / n, -0.2, -12.2], ...flat });
}

/** A pleasure boat at a mooring: hull, cabin and engine. */
function motorBoat(b: Builder, x: number, z: number, r: number, i: number): void {
  b.group({ at: [x, WATER, z], rotY: r }, () => {
    b.box(4.4, 0.75, 1.9, P.white, { at: [-0.4, -0.05, 0], ...flat });
    soup(b, [1.8, 0.7, 0.95, 3.4, 0.8, 0, 1.8, 0.7, -0.95, 1.8, -0.05, 0.95, 3.4, 0.8, 0, 1.8, 0.7, 0.95, 1.8, 0.7, -0.95, 3.4, 0.8, 0, 1.8, -0.05, -0.95], P.white);
    b.box(4.2, 0.1, 1.94, [P.totanBlue, P.vendingRed, P.cladGreen][i % 3], { at: [-0.4, 0.42, 0], ...flat });
    b.box(1.7, 0.75, 1.4, i % 2 ? P.windowDark : P.totanBlue, { at: [0.3, 0.7, 0], ...flat });
  });
}

const boatsAshore = (b: Builder, list: [number, number, number][]) => list.forEach(([x, z, r], i) => smallBoat(b, [x, 0.05, z], r, { L: 5.4 + (i % 3) * 0.6 }));

// ------------------------------------------------------------------ what stands where

/** [since, until (0: still there), what]. */
const THINGS: [number, number, Draw][] = [
  // ---- the harbour: bales and boats, then a boat yard, then a ramp and moorings
  [1640, 1905, (b) => {
    slab(b, [-226, -206, -86.5, -78], EARTH);
    for (const [x, z, n, h] of [[-221, -82.5, 7, 4], [-216, -82.5, 7, 3], [-211, -82.5, 6, 4]] as [number, number, number, number][]) bales(b, [x, T, z], n, h, 2);
    boatsAshore(b, [[-219, -140, 0.2], [-213, -146, 0.1], [-207, -139.5, 0.3]]);
    for (let i = 0; i < 4; i++) b.box(0.12, 2.6, 0.12, P.oak, { at: [-224 + i * 7, 0, -151], ...flat });
    b.box(21, 1.5, 0.04, mix(P.reed, P.oakDark, 0.4), { at: [-213.5, 1, -151], ...flat });
  }],
  [1905, 1968, (b) => {
    slab(b, [-226, -202, -133, -89], GRAVEL);
    boatsAshore(b, [[-217, -128, 0.1], [-217, -123, 0.2], [-218, -118, 0], [-217, -98, 0.15], [-218, -93, -0.1]]);
    b.box(6, 2.6, 10, P.sugiBoard, { at: [-206, T, -122], ...flat }).gable(10.6, 6.6, 1.6, P.slate, { at: [-206, 2.7, -122], rotY: Math.PI / 2, ridge: 'x', overhang: 0.2, wall: P.sugiBoard });
  }],
  [1968, 0, (b) => {
    // the car park and the ramp; the pontoons are below
    lot(b, [-222, -202, -133, -113], { full: 5 });
    slab(b, [-226, -202, -109, -100], P.concrete);
    slab(b, [-225, -205, -97, -80], LAWN);
    for (const x of [-222, -215, -208]) tree(b, x, -90, 5.5, P.leafDark);
  }],
  [1905, 0, (b) => {
    slab(b, [-222, -199, -152, -138], LAWN);
    for (const [x, z] of [[-218, -148], [-210, -142], [-203, -149]]) b.tree(7.5, { kind: 'pine', at: [x, 0, z] });
  }],
  [1650, 0, (b) => beds(b, [-224, -203, -32, -22], 'both')],

  // ---- behind the houses on the north side of the harbour street
  [1650, 1970, (b) => {
    for (const x of [-133, -112, -91]) beds(b, [x, x + 17, -154, -147.5], x === -112 ? 'tree' : '');
  }],
  [1970, 0, (b) => {
    beds(b, [-133, -116, -154, -147.5], 'shed');
    beds(b, [-91, -74, -154, -147.5], 'tree');
  }],
  [1650, 1965, (b) => beds(b, [-12, 26, -154, -147.5], 'tree')],
  [1965, 0, (b) => {
    lot(b, [-12, 28, -154.5, -147], { gravel: true, full: 3, truck: true });
    refuse(b, -66.8, -103.4);
  }],

  // ---- the west side of the main street, down to the middle moat
  [1650, 1970, (b) => {
    beds(b, [66.5, 75.8, -211, -193]);
    beds(b, [66.5, 75.8, -259, -241], 'shed');
    beds(b, [66.5, 75.8, -301, -289]);
  }],
  [1650, 1900, (b) => {
    dryingYard(b, [66.5, 75.8, -235, -217]);
    dryingYard(b, [66.5, 75.8, -283, -265]);
  }],
  [1900, 1970, (b) => {
    beds(b, [66.5, 75.8, -235, -217], 'tree');
    beds(b, [66.5, 75.8, -283, -265]);
  }],
  [1970, 0, (b) => {
    beds(b, [66.5, 75.8, -211, -193], 'shed');
    lot(b, [66.5, 75.8, -235, -217], { full: 5 });
    beds(b, [66.5, 75.8, -259, -241], 'tree');
    lot(b, [66.5, 75.8, -283, -265], { gravel: true, full: 4, truck: true });
    beds(b, [66.5, 75.8, -301, -289]);
  }],
  // the filled north side of the outer moat is let as allotments
  [1937, 0, (b) => {
    for (const [x0, x1, e] of [[66, 84, ''], [87, 104, 'shed'], [121, 139, 'tree'], [142, 160, ''], [163, 181, 'shed'], [184, 202, 'tree'], [205, 222, '']] as [number, number, '' | 'shed' | 'tree'][]) beds(b, [x0, x1, -337, -326], e);
  }],

  // ---- the east side, inside the outer moat, later along the street on its line
  [1650, 1889, (b) => {
    dryingYard(b, [184, 215, -116.7, -113.2]);
  }],
  [1650, 1972, (b) => {
    beds(b, [212.4, 216.8, -245, -190]);
    beds(b, [211.3, 216.5, -174, -151]);
  }],
  [1650, 1927, (b) => beds(b, [211.3, 216.5, -148, -128])],
  [1976, 0, (b) => lot(b, [211.3, 221.5, -149, -128], { full: 5 })],
  [1650, 1968, (b) => beds(b, [212.3, 217, -112, -84])],
  [1972, 0, (b) => {
    beds(b, [212.4, 218, -245, -222], 'shed');
    lot(b, [212.4, 218, -218, -192], { gravel: true, full: 5 });
    lot(b, [211.3, 221.5, -174, -151], { full: 6 });
  }],
  [1968, 0, (b) => lot(b, [212.5, 220, -112, -84], { full: 6 })],
  [1958, 0, (b) => park(b, [203, 224, -81, -65], 4)],

  // ---- between the outer moat and the river
  [1700, 1880, (b) => {
    for (const [x0, x1] of [[-184, -72], [-46, 72], [106, 224]]) bleaching(b, x0, x1, -16.6);
  }],
  [1640, 1900, (b) => {
    timberYard(b, [101, 116, -36, -20]);
    timberYard(b, [71, 79.5, -36, -20]);
    boatsAshore(b, [[128, -13.4, 0.1], [136, -13.6, 0], [150, -13.4, 0.15]]);
  }],
  [1660, 1900, (b) => {
    dryingYard(b, [173, 203, -36, -21]);
    beds(b, [199, 214, -61, -47], 'tree');
  }],
  [1660, 1889, (b) => dryingYard(b, [236, 262, -33, -21])],
  [1640, 1928, (b) => {
    fireLadder(b, -67, -48);
    fireLadder(b, 71, -183);
  }],
  [1700, 0, (b) => jizo(b, 99.5, -47.5, 0)],
  [1900, 1956, (b) => {
    beds(b, [173, 203, -36, -21], 'both');
    beds(b, [199, 214, -61, -47], 'tree');
  }],
  [1900, 1975, (b) => {
    beds(b, [101, 116, -36, -21], 'tree');
    beds(b, [71, 79.5, -36, -21]);
  }],
  [1956, 0, (b) => {
    lot(b, [174, 205, -36, -21], { gravel: true, full: 3, truck: true });
    beds(b, [198, 206, -61, -47], 'tree');
  }],
  [1975, 0, (b) => {
    coinLaundry(b, 109, -28);
    lot(b, [71, 79.5, -36, -21], { full: 5 });
  }],
  [1962, 0, (b) => {
    for (const [x0, x1] of [[-188, -72], [-48, 76], [100, 256], [309, 466]]) bankPath(b, x0, x1);
    refuse(b, -52.5, -46.8);
  }],
  // the foot soldiers' lane, west part: what the houses of the 1920s to the 1990s leave open
  [1978, 0, (b) => {
    lot(b, [-155, -133, -36.5, -21], { full: 5 });
    beds(b, [-129, -103, -34, -21], 'both');
    park(b, [-48, -24, -36, -20], 4);
    lot(b, [-156, -134, -60, -46], { gravel: true, full: 4, truck: true });
  }],
  [2010, 0, (b) => lot(b, [-184, -159, -36.5, -21], { full: 5 })],

  // ---- the school's courts, where the retainers' last house stood
  [1937, 0, (b) => {
    tennis(b, [2, 17, -276, -255]);
    tennis(b, [20, 35, -276, -255]);
    slab(b, [2, 46, -252, -233], LAWN);
  }],

  // ---- the station quarter before it is built up: market gardens, and the goods yard
  [1650, 1795, (b) => beds(b, [184, 209, -245, -222], 'both')],
  [1892, 1955, (b) => {
    beds(b, [234, 262, -61, -42], 'shed');
    beds(b, [234, 262, -38, -20], 'tree');
  }],
  [1892, 1965, (b) => {
    beds(b, [236, 261, -112, -93], 'tree');
    beds(b, [236, 261, -89, -70], 'shed');
    beds(b, [236, 261, -250, -224], 'both');
    beds(b, [236, 261, -281, -256]);
  }],
  [1946, 1975, (b) => beds(b, [241, 261, -148, -124], 'shed')],
  [1892, 1971, (b) => timberYard(b, [275, 286, -156, -112])],
  // ---- the strip between the station road and the railway
  [1950, 0, (b) => {
    beds(b, [275, 285, -334, -305], 'shed');
    beds(b, [275, 285, -300, -272], 'tree');
    beds(b, [275, 285, -56, -26], 'both');
  }],
  [1972, 0, (b) => {
    lot(b, [275, 285.5, -266, -214], { full: 6 });
    lot(b, [275, 285.5, -92, -62], { gravel: true, full: 5 });
  }],
  [1930, 0, (b) => {
    for (const [z0, z1] of [[-390, -300], [-296, -215], [-155, -112], [-90, -24]]) hedge(b, [304.4, 305.6, z0, z1], 1.2);
  }],

  // ---- the mills, the schools and the ground beyond them
  [1920, 1986, (b) => {
    // the long school's sports ground, by the river
    slab(b, [392, 466, -42, -20], EARTH);
    b.box(36, 0.03, 0.2, P.white, { at: [431, T, -39], ...flat }).box(36, 0.03, 0.2, P.white, { at: [431, T, -23], ...flat });
    for (const s of [-1, 1]) b.box(0.12, 2.4, 0.12, P.white, { at: [431 + s * 30, T, -33], ...flat }).box(0.12, 2.4, 0.12, P.white, { at: [431 + s * 30, T, -28], ...flat }).box(0.12, 0.12, 5.1, P.white, { at: [431 + s * 30, 2.4, -30.5], ...flat });
  }],
  [1920, 1988, (b) => {
    beds(b, [368, 387, -90, -58], 'shed');
    beds(b, [368, 387, -54, -22], 'tree');
  }],
  [1988, 0, (b) => {
    lot(b, [368, 388, -91, -52], { full: 6 });
    slab(b, [368, 466, -38, -19], LAWN);
    slab(b, [368, 466, -30, -28], P.concreteWhite, 0.14);
    for (let x = 376; x < 464; x += 15) tree(b, x, x % 2 ? -34.5 : -23.5, b.range(5, 7));
    slab(b, [458.5, 466, -92, -42], LAWN);
    for (const z of [-84, -68, -52]) tree(b, 462, z, 6);
  }],
  [1979, 0, (b) => {
    // east of the east street: commuters' cars, gardens, and the green belt round the factory
    lot(b, [508, 530, -93, -52], { full: 6 });
    beds(b, [486, 505, -44, -21], 'shed');
    beds(b, [509, 530, -44, -21], 'tree');
    lot(b, [485, 499, -152, -110], { full: 6 });
    beds(b, [485, 499, -182, -157], 'both');
    lot(b, [485, 499, -212, -187], { gravel: true, full: 5, truck: true });
    beds(b, [485, 499, -243, -217], 'tree');
    slab(b, [381, 466, -184, -170], LAWN);
    for (let x = 388; x < 466; x += 19) tree(b, x, -177, b.range(5, 6.5));
    lot(b, [319, 335, -184, -151], { full: 6 });
  }],
  [1979, 2011, (b) => beds(b, [340, 374, -164, -151], 'shed')],
  [2011, 0, (b) => park(b, [340, 374, -183, -152], 6)],
];

/** The ramp's lower end and two pontoons off the old harbour, with pleasure boats on both sides. */
const moorings: SiteProp = {
  id: 'boats-moorings',
  since: 1968,
  build(b) {
    b.beam([-226, 0.02, -104.5], [-236, -1.9, -104.5], 7, 0.16, P.concrete, flat);
    let i = 0;
    for (const z of [-126, -93]) {
      b.box(34, 0.3, 1.6, P.concreteWhite, { at: [-244, WATER + 0.25, z], ...flat });
      b.beam([-226.5, 0.05, z], [-229, WATER + 0.55, z], 1.4, 0.1, P.steel, flat);
      for (let x = -256; x < -232; x += 5.5) for (const s of [-1, 1]) if (++i % 5) motorBoat(b, x, z + s * 4.2, (s * -Math.PI) / 2, i);
    }
  },
};

/** One prop for each pair of years. */
export const yardProps: SiteProp[] = [moorings];
for (const [since, until] of THINGS) {
  const id = `yards-${since}-${until || 'now'}`;
  if (yardProps.some((p) => p.id === id)) continue;
  const mine = THINGS.filter((t) => t[0] === since && t[1] === until);
  const p: SiteProp = { id, since: Math.max(since, FOUNDED), build: (b) => mine.forEach((t) => t[2](b)) };
  if (until) p.until = until;
  yardProps.push(p);
}
