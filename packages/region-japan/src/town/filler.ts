import { P, mix, tint, type Builder, type SiteProp } from '@ah/kit';
import { BRICKWORKS, BUSINESSES, HAMLETS, HAMLET_GROUND, RIBBON, SUBURB_HOUSES, type Business, type Stand } from './places';
import { Layers, between, frame, pick, rng, tree, type Fr, type Rng } from './small';

/*
 * The plain buildings that fill the ground between the plots of the history, drawn small: 60 to 170 triangles each,
 * with the roof, the eaves and the front that tell one age from the next. Their places are in places.ts. Houses are
 * gathered a few to a prop, each with its own year, so that no year changes a whole street.
 */
const GLASS = P.windowDark;
const WOOD = mix(P.oakDark, P.sugiBoard, 0.35);
/** The pair of sheets a house is drawn on: what is plain, and the panes (the kit lights some of them at night). */
interface Ink {
  L: Layers;
  lit: Layers;
}

/** A barred front: a dark opening with upright slats before it. */
function lattice({ L }: Ink, f: Fr, z: number, x0: number, x1: number, y0: number, y1: number, color: number, step = 0.28): void {
  L.face(tint(P.oakDark, -0.06), f, 0, z, x0, x1, y0, y1);
  for (let x = x0 + step / 2; x < x1; x += step) L.face(color, f, 0, z + 0.05, x - 0.05, x + 0.05, y0, y1);
  L.face(color, f, 0, z + 0.07, x0, x1, y1 - 0.08, y1 + 0.06);
}
const panes = ({ L, lit }: Ink, f: Fr, side: number, z: number, x0: number, x1: number, y0: number, y1: number, frameColor: number, n = 2) => {
  L.face(frameColor, f, side, z + 0.03, x0 - 0.08, x1 + 0.08, y0 - 0.08, y1 + 0.08);
  for (let i = 0; i < n; i++) lit.face(GLASS, f, side, z + 0.05, x0 + ((x1 - x0) * i) / n + 0.04, x0 + ((x1 - x0) * (i + 1)) / n - 0.04, y0, y1);
};

type Draw = (ink: Ink, f: Fr, r: Rng, w: number, d: number, year: number) => void;
/** Each with its front on z = 0, the house behind it. */
const KINDS: Record<string, Draw> = {
  // low, boarded, with a roof of boards held down by laths and stones
  board(ink, f, r, w, d) {
    const { L } = ink;
    const roof = mix(P.sugiBoard, P.ishigaki, 0.45);
    L.box(P.tsuchikabe, f, -w / 2, w / 2, 0, 2.7, -d, 0, false);
    L.gable(roof, P.tsuchikabe, f, -w / 2, w / 2, -d, 0, 2.7, d * 0.18, { over: 0.9 });
    for (let k = 1; k < 4; k++) for (const s of [0, 1]) {
      const t = k / 4;
      const z = s ? -d + (d / 2) * t - 0.4 : -(d / 2) * t + 0.4;
      L.box(tint(P.sugiBoard, -0.07), f, -w / 2 - 0.2, w / 2 + 0.2, 2.62 + d * 0.18 * t, 2.78 + d * 0.18 * t, z - 0.06, z + 0.06);
    }
    lattice(ink, f, 0.03, -w / 2 + 0.3, w / 2 - 2.3, 0.3, 2.1, WOOD, 0.4);
    L.face(tint(P.oakDark, -0.08), f, 0, 0.03, w / 2 - 2, w / 2 - 0.4, 0, 2.1);
    L.face(WOOD, f, 0, 0.04, -w / 2, w / 2, 2.15, 2.4);
  },
  thatch(ink, f, r, w, d) {
    const { L } = ink;
    L.box(P.tsuchikabe, f, -w / 2, w / 2, 0, 2.6, -d, 0, false);
    L.gable(P.thatchOld, P.tsuchikabe, f, -w / 2, w / 2, -d, 0, 2.6, d * 0.44, { over: 0.8, cap: P.thatch });
    lattice(ink, f, 0.03, -w / 2 + 0.3, w / 2 - 2.5, 0.3, 2.1, WOOD, 0.42);
    L.face(tint(P.oakDark, -0.08), f, 0, 0.03, w / 2 - 2.2, w / 2 - 0.4, 0, 2.1);
  },
  // tiles, a low plastered upper storey with barred slots, a lattice painted with iron oxide
  mushiko(ink, f, r, w, d) {
    const { L } = ink;
    const wall = r() < 0.6 ? P.shikkuiAged : P.jurakuWall;
    L.box(P.jurakuWall, f, -w / 2, w / 2, 0, 4.1, -d, 0, false);
    L.gable(P.ibushiTileOld, P.jurakuWall, f, -w / 2, w / 2, -d, 0, 4.1, d * 0.25, { over: 0.9, lines: 0.95 });
    L.face(wall, f, 0, 0.02, -w / 2, w / 2, 2.9, 3.95);
    for (const x of [-w / 4, w / 4]) for (let k = -3; k <= 3; k++) L.face(P.yakisugi, f, 0, 0.04, x + k * 0.24 - 0.06, x + k * 0.24 + 0.06, 3.15, 3.75);
    L.pent(P.ibushiTile, f, -w / 2 - 0.1, w / 2 + 0.1, 0, 2.95, 2.55, 1.1);
    lattice(ink, f, 0.03, -w / 2 + 0.2, w / 2 - 2.1, 0.25, 2.3, P.bengara);
    L.face(tint(P.oakDark, -0.08), f, 0, 0.03, w / 2 - 1.9, w / 2 - 0.3, 0, 2.3);
    L.face(pick(r, [P.norenIndigo, P.norenBrown]), f, 0, 0.5, w / 2 - 1.9, w / 2 - 0.3, 1.75, 2.4);
  },
  // the full upper storey of the years from 1890
  tall(ink, f, r, w, d) {
    const { L } = ink;
    L.box(P.jurakuWall, f, -w / 2, w / 2, 0, 5.5, -d, 0, false);
    L.gable(P.ibushiTileOld, P.jurakuWall, f, -w / 2, w / 2, -d, 0, 5.5, d * 0.25, { over: 0.9, lines: 0.95 });
    L.face(WOOD, f, 0, 0.02, -w / 2, w / 2, 3.2, 5.3);
    panes(ink, f, 0, 0.03, -w / 2 + 0.5, w / 2 - 0.5, 3.6, 4.9, P.oak, 4);
    L.pent(P.ibushiTile, f, -w / 2 - 0.1, w / 2 + 0.1, 0, 3.15, 2.75, 1.1);
    lattice(ink, f, 0.03, -w / 2 + 0.2, w / 2 - 2.1, 0.25, 2.5, WOOD);
    L.face(tint(P.oakDark, -0.08), f, 0, 0.03, w / 2 - 1.9, w / 2 - 0.3, 0, 2.5);
  },
  // an old house behind a flat front carried up past the eaves
  signboard(ink, f, r, w, d) {
    const { L } = ink;
    const front = pick(r, [P.copperGreen, P.mortarGrey, P.cream]);
    L.box(P.mortarGrey, f, -w / 2, w / 2, 0, 5.4, -d, -0.5, false);
    L.gable(P.ibushiTileOld, P.mortarGrey, f, -w / 2, w / 2, -d, -0.5, 5.4, d * 0.24, { over: 0.2, lines: 1.2 });
    L.box(front, f, -w / 2, w / 2, 2.9, 7.3, -0.5, 0);
    L.box(tint(front, -0.07), f, -w / 2 - 0.1, w / 2 + 0.1, 7.1, 7.4, -0.6, 0.14);
    for (const x of [-w / 4, w / 4]) panes(ink, f, 0, 0, x - 0.8, x + 0.8, 4.0, 5.6, P.white);
    L.box(P.sugiBoard, f, -w / 2 + 0.5, w / 2 - 0.5, 2.9, 3.55, 0, 0.12);
    panes(ink, f, 0, -0.45, -w / 2 + 0.3, w / 2 - 0.3, 0.3, 2.5, WOOD, 4);
    L.pent(pick(r, [P.totanRed, P.totanBlue, P.cream]), f, -w / 2 + 0.1, w / 2 - 0.1, 0, 2.9, 2.5, 1.3);
  },
  // wood and mortar, a metal roof, a roller shutter
  mortar(ink, f, r, w, d) {
    const { L } = ink;
    const wall = pick(r, [P.mortarGrey, P.sidingBeige, P.danchiCream]);
    L.box(wall, f, -w / 2, w / 2, 0, 5.6, -d, 0, false);
    L.gable(pick(r, [P.totanBlue, P.totanRed, P.ibushiTileOld]), wall, f, -w / 2, w / 2, -d, 0, 5.6, d * 0.2, { over: 0.5 });
    for (const x of [-w / 4, w / 4]) panes(ink, f, 0, 0, x - 1, x + 1, 3.7, 4.9, P.aluminium);
    L.face(r() < 0.5 ? P.aluminium : P.sidingGrey, f, 0, 0.03, -w / 2 + 0.3, w / 2 - 2, 0, 2.5);
    panes(ink, f, 0, 0, w / 2 - 1.7, w / 2 - 0.3, 0.1, 2.3, P.aluminium, 1);
    L.box(pick(r, [P.totanBlue, P.vendingRed, P.cladYellow]), f, -w / 2 + 0.2, w / 2 - 0.2, 2.7, 3.3, 0, 0.3);
    panes(ink, f, 1, w / 2, 1.5, 3, 3.7, 4.8, P.aluminium);
  },
  // small two-storey houses for sale of the later 1960s: a hipped look from two roofs, a block wall
  danchihouse(ink, f, r, w, d) {
    const { L } = ink;
    const wall = pick(r, [P.mortarGrey, P.sidingBeige, P.danchiCream]);
    const roof = pick(r, [P.kawaraBlue, P.ibushiTileOld, P.kawaraBrown, P.totanRed]);
    L.box(wall, f, -w / 2, w / 2, 0, 2.9, -d, 0, false);
    L.box(wall, f, -w / 2, w / 2 - 2.4, 2.9, 5.3, -d, -0.9, false);
    L.gable(roof, wall, f, -w / 2, w / 2 - 2.4, -d, -0.9, 5.3, 1.5, { over: 0.6, lines: 1.3 });
    L.pent(roof, f, -w / 2 - 0.2, w / 2 + 0.2, -0.9, 3.4, 2.8, 1.6);
    panes(ink, f, 0, 0, -w / 2 + 0.6, w / 2 - 3, 0.2, 2.2, P.aluminium);
    panes(ink, f, 0, -0.9, -w / 2 + 0.6, w / 2 - 3, 3.7, 4.8, P.aluminium);
    L.face(P.oak, f, 0, 0.03, w / 2 - 1.9, w / 2 - 0.9, 0, 2.1);
    yard(ink, f, r, w, d, P.concrete);
  },
  // factory-made houses in flat boards: on the street, and behind a small yard
  newhouse(ink, f, r, w, d) {
    const { L } = ink;
    const wall = pick(r, [P.sidingBeige, P.sidingGrey, P.white, P.cream]);
    const roof = pick(r, [P.yakisugi, P.cladGrey, P.kawaraBrown]);
    L.box(wall, f, -w / 2, w / 2, 0, 5.7, -d, 0, false);
    L.box(tint(wall, -0.1), f, -w / 2 - 0.03, w / 2 + 0.03, 0, 2.7, -d - 0.03, 0.03, false);
    L.gable(roof, wall, f, -w / 2, w / 2, -d, 0, 5.7, d * 0.19, { over: 0.45 });
    panes(ink, f, 0, 0.03, -w / 2 + 0.6, -0.2, 0.2, 2.2, P.white);
    panes(ink, f, 0, 0.03, -w / 2 + 0.6, -0.4, 3.5, 4.8, P.white);
    panes(ink, f, 0, 0.03, 0.8, w / 2 - 0.7, 3.7, 4.7, P.white);
    L.face(P.yakisugi, f, 0, 0.05, w / 2 - 2, w / 2 - 1, 0, 2.1);
    panes(ink, f, 1, w / 2, 1.5, 3, 3.6, 4.7, P.white);
  },
  estate(ink, f, r, w, d, year) {
    KINDS.newhouse(ink, f, r, w, d, year);
    yard(ink, f, r, w, d, P.sidingGrey);
  },
  farm: (ink, f, r, w, d) => farmhouse(ink, f, r, w, d, P.thatchOld, 0.62),
  farmtin: (ink, f, r, w, d) => farmhouse(ink, f, r, w, d, pick(r, [P.totanRed, P.totanRust, P.totanBlue]), 0.6),
  farmtile: (ink, f, r, w, d) => farmhouse(ink, f, r, w, d, P.ibushiTileOld, 0.3),
  farmblue: (ink, f, r, w, d) => farmhouse(ink, f, r, w, d, pick(r, [P.kawaraBlue, P.kawaraBrown, P.ibushiTile]), 0.3),
};

/** A wall to the street, a bush and, on a hard standing, a car. */
function yard({ L }: Ink, f: Fr, r: Rng, w: number, d: number, wall: number): void {
  L.box(wall, f, -w / 2 - 1.4, w / 2 - 2.6, 0, 1.2, 3.5, 3.65);
  for (const s of [-1, 1]) L.box(wall, f, s * (w / 2 + 1.4) - 0.07, s * (w / 2 + 1.4) + 0.07, 0, 1.2, -d - 2, 3.65);
  L.flat(P.concrete, f, w / 2 - 2.5, w / 2 + 1.3, 0.1, 5, 0.07);
  if (r() < 0.75) car(L, (x, y, z) => f(w / 2 - 0.6 - z, y, 2.3 + x), pick(r, PAINT));
}
const PAINT = [P.white, P.white, P.steel, P.black, P.totanBlue, P.vendingRed, P.cream];
/** A car along x: body, cabin and wheels, 42 triangles. */
function car(L: Layers, f: Fr, color: number): void {
  L.box(color, f, -2, 2, 0.35, 0.9, -0.84, 0.84);
  L.box(GLASS, f, -1.3, 0.9, 0.9, 1.3, -0.74, 0.74);
  L.flat(color, f, -1.1, 0.7, -0.7, 0.7, 1.32);
  L.box(P.black, f, -1.6, -0.95, 0, 0.5, -0.86, 0.86, false);
  L.box(P.black, f, 0.95, 1.6, 0, 0.5, -0.86, 0.86, false);
}

/** A farmhouse with a lower roof all round its foot, a storehouse beside it, a hedge to the north and a fruit tree. */
function farmhouse(ink: Ink, f: Fr, r: Rng, w: number, d: number, roof: number, steep: number): void {
  const { L } = ink;
  const old = roof === P.thatchOld;
  const [hw, h] = [w / 2, old || steep > 0.5 ? 2.7 : 3.9];
  L.box(old ? P.tsuchikabe : P.shikkuiAged, f, -hw, hw, 0, h, -d, 0, false);
  // the hipped skirt, and the small gable that stands on it
  const rise = d * steep;
  const [o, k] = [1.1, 0.62];
  const q = (x: number, z: number, t: number): [number, number, number] => f(x * (hw + o - (hw + o - (hw - d * 0.3)) * t), h - 0.3 + rise * t, -d / 2 + z * (d / 2 + o) * (1 - t));
  const R = L.of(roof);
  for (const s of [1, -1]) {
    R.quad(q(-s, s, 0), q(s, s, 0), q(s, s, k), q(-s, s, k));
    R.quad(q(s, s, 0), q(s, -s, 0), q(s, -s, k), q(s, s, k));
  }
  const [xr, zr] = [(hw + o) - (o + d * 0.3) * k, (d / 2 + o) * (1 - k)];
  L.gable(roof, old ? P.thatch : P.shikkuiAged, f, -xr, xr, -d / 2 - zr, -d / 2 + zr, h - 0.3 + rise * k, rise * (1 - k), { over: 0.05, side: 0.3, cap: old ? P.thatch : tint(roof, -0.06) });
  if (!old && steep < 0.5) L.pent(roof, f, -hw - 0.3, hw + 0.3, 0, 2.9, 2.4, 1.1);
  L.face(P.shojiPaper, f, 0, 0.03, -hw + 0.6, hw * 0.25, 0.5, 2.1);
  for (let i = 0; i < 4; i++) L.face(WOOD, f, 0, 0.05, -hw + 0.5 + i * (hw * 1.25 - 0.6) / 3, -hw + 0.64 + i * (hw * 1.25 - 0.6) / 3, 0.3, 2.3);
  L.face(tint(P.oakDark, -0.08), f, 0, 0.03, hw * 0.4, hw * 0.4 + 1.9, 0, 2.1);
  // the trodden yard for drying grain, and beds of vegetables in front of it
  L.flat(mix(P.earth, P.gravel, 0.35), f, -hw - 3.3, hw + 6.9, -d - 3, 6.5, 0.05);
  for (let k = 0; k < 4; k++) L.box(k % 2 ? P.leaf : P.paddyGreen, f, -hw - 3.1 + k * 1.7, -hw - 2 + k * 1.7, 0, 0.35, 3.2, 6.1);
  const g: Fr = (x, y, z) => f(hw + 5 + x, y, z - 1);
  L.box(P.shikkuiAged, g, -1.7, 1.7, 0, 3.4, -4.4, 0, false);
  L.box(P.yakisugi, g, -1.74, 1.74, 0, 1.3, -4.44, 0.04, false);
  L.gable(old ? P.thatchOld : P.ibushiTileOld, P.shikkuiAged, g, -1.7, 1.7, -4.4, 0, 3.4, old ? 1.8 : 1.1, { over: 0.5 });
  L.box(tint(P.leafDark, -0.01), f, -hw - 3.3, hw + 6.9, 0, 2, -d - 4.2, -d - 3, true);
  const at = (x: number, z: number) => f(x, 0, z);
  tree(L, r, 'oak', ...at(-hw - 2.6, 1.5), between(r, 4, 6));
  if (r() < 0.6) tree(L, r, 'cedar', ...at(-hw - 2.5, -d - 1.5), between(r, 9, 13));
}

/** A business on the national road: its asphalt, its sign on a tall post, cars, and the building at the back. Front (to the road) at +z. */
function business(ink: Ink, f: Fr, r: Rng, kind: string, w: number, d: number): void {
  const { L } = ink;
  const [hw, hd] = [w / 2, d / 2];
  const sign = pick(r, [P.vendingRed, P.cladYellow, P.cladBlue, P.cladGreen, P.shuNuri]);
  L.flat(P.tarmac, f, -hw, hw, -hd, hd, 0.07);
  for (const [a, c] of [[-hw, -hw + 5], [-hw + 12, hw - 12], [hw - 5, hw]]) L.box(P.concrete, f, a, c, 0, 0.3, hd - 1.2, hd - 0.2);
  L.box(P.steel, f, hw - 2.6, hw - 2.2, 0, 7, hd - 2.6, hd - 2.2, false);
  L.box(sign, f, hw - 2.9 - 1.6, hw - 0.5, 6.6, 9.4, hd - 2.7, hd - 2.1);
  L.box(P.white, f, hw - 4.1, hw - 0.9, 7.4, 8.2, hd - 2.76, hd - 2.04);
  const shop = (x0: number, x1: number, z0: number, z1: number, h: number, wall: number, band: number) => {
    L.box(wall, f, x0, x1, 0, h, z0, z1);
    L.box(band, f, x0 - 0.15, x1 + 0.15, h - 1.1, h + 0.3, z0 - 0.15, z1 + 0.15, false);
    L.face(P.white, f, 0, z1 + 0.18, (x0 + x1) / 2 - 2.6, (x0 + x1) / 2 + 2.6, h - 0.75, h - 0.1);
    panes(ink, f, 0, z1, x0 + 0.8, x1 - 0.8, 0.3, h - 1.5, P.aluminium, Math.max(2, Math.round((x1 - x0) / 3)));
  };
  const bays = (z: number, x0: number, n: number, full: number) => {
    for (let i = 0; i <= n; i++) L.flat(P.white, f, x0 + i * 2.6 - 0.06, x0 + i * 2.6 + 0.06, z - 2.3, z + 2.3, 0.1);
    for (let i = 0; i < n; i++) if (r() < full) car(L, (x, y, q) => f(x0 + 1.3 + i * 2.6 + q, y, z - x), pick(r, PAINT));
  };
  if (kind === 'petrol' || kind === 'petrol2') {
    shop(-hw + 3, -hw + 14, -hd + 1.5, -hd + 8, 3.6, P.white, sign);
    const [cx, cz] = [3, 3];
    for (const s of [-1, 1]) L.box(P.white, f, cx + s * 5 - 0.2, cx + s * 5 + 0.2, 0, 5, cz - 0.2, cz + 0.2, false);
    L.box(sign, f, cx - 8, cx + 8, 5, kind === 'petrol' ? 5.5 : 6, cz - 4.5, cz + 4.5);
    L.of(P.white).quad(f(cx - 8, 4.99, cz - 4.5), f(cx + 8, 4.99, cz - 4.5), f(cx + 8, 4.99, cz + 4.5), f(cx - 8, 4.99, cz + 4.5));
    for (const s of [-1, 1]) {
      L.box(P.concrete, f, cx + s * 5 - 1.6, cx + s * 5 + 1.6, 0, 0.2, cz - 0.7, cz + 0.7);
      L.box(s > 0 ? P.vendingRed : P.cladYellow, f, cx + s * 4 - 0.35, cx + s * 4 + 0.35, 0.2, 1.8, cz - 0.3, cz + 0.3);
    }
    L.box(P.concreteWhite, f, -hw, hw, 0, 2, -hd, -hd + 0.2);
    car(L, (x, y, z) => f(cx + 2 + x, y, cz + 2.2 + z), pick(r, PAINT));
  } else if (kind === 'cars') {
    shop(-hw + 2, hw - 2, -hd + 1.5, -hd + 11, 5, P.white, sign);
    bays(hd - 4.5, -hw + 2, Math.floor((w - 8) / 2.6), 0.9);
    for (let i = 0; i < 8; i++) L.face(pick(r, [P.vendingRed, P.cladYellow, P.cladBlue]), f, 0, hd - 1, -hw + 2 + i * 3, -hw + 2.7 + i * 3, 2.2, 3.6);
  } else if (kind === 'diner' || kind === 'diner2') {
    // a steep roof to be seen from a car
    const [x0, x1, z0, z1] = [-8, 8, -hd + 2, -hd + 12];
    L.box(kind === 'diner' ? P.sidingBeige : P.brickOrange, f, x0, x1, 0, 3.2, z0, z1, false);
    L.gable(kind === 'diner' ? P.totanRed : P.kawaraBrown, P.white, f, x0, x1, z0, z1, 3.2, kind === 'diner' ? 4.6 : 2.4, { over: 1.2, side: 0.9, lines: 1.6 });
    panes(ink, f, 0, z1, x0 + 0.8, x1 - 0.8, 0.8, 2.5, P.white, 5);
    bays(hd - 5, -hw + 2, Math.floor((w - 8) / 2.6), 0.5);
  } else if (kind === 'store') {
    shop(-8, 8, -hd + 2, -hd + 12, 3.9, P.white, sign);
    L.face(P.cladBlue, f, 0, -hd + 12.2, -8, 8, 2.85, 3.0);
    bays(hd - 5, -hw + 2, Math.floor((w - 8) / 2.6), 0.5);
  } else {
    shop(-hw + 2, hw - 2, -hd + 1.5, -hd + 17, 7, pick(r, [P.cladWhite, P.cladGrey]), sign);
    bays(hd - 5, -hw + 2, Math.floor((w - 8) / 2.6), 0.55);
  }
}

const ink = (): Ink => ({ L: new Layers(), lit: new Layers() });
const done = (b: Builder, q: Ink): void => {
  q.L.add(b);
  q.lit.add(b);
};

/** Props for a list of houses: one for each house and age that differs, or several houses together when their years are the same. */
function stands(id: string, list: Stand[]): SiteProp[] {
  const out: SiteProp[] = [];
  list.forEach((h, i) =>
    h.ages.forEach(([from, kind], k) => {
      if (!kind) return;
      const p: SiteProp = {
        id: `fabric-${id}-${i + 1}-${kind}`, since: from,
        build: (b) => {
          const q = ink();
          KINDS[kind](q, frame(h.x, 0, h.z, h.rotY), rng(h.x * 3 + h.z * 7 + k), h.w, h.d, from);
          done(b, q);
        },
      };
      if (h.ages[k + 1]) p.until = h.ages[k + 1][0];
      out.push(p);
    }),
  );
  return out;
}

/** The ring kiln: a long low vaulted block of brick under a roof, fired chamber by chamber, a square chimney of 30 m, and open drying sheds. */
const brickworks: SiteProp = {
  id: 'fabric-brickworks', since: BRICKWORKS.from, until: BRICKWORKS.to,
  build(b) {
    const q = ink();
    const { L } = q;
    const f = frame(206, 0, 54);
    const earth = mix(P.earth, P.brickRed, 0.25);
    L.flat(earth, f, -66, 42, -22, 22, 0.05);
    L.box(P.brickRed, f, -20, 20, 0, 3.6, -7, 7);
    for (const s of [0, 2]) for (let x = -17; x <= 17; x += 4.2) L.face(tint(P.brickDark, -0.1), f, s, 7.03, x - 0.8, x + 0.8, 0, 2);
    for (let x = -18; x <= 18; x += 9) for (const s of [-1, 1]) L.box(WOOD, f, x - 0.1, x + 0.1, 3.6, 5.6, s * 7.4 - 0.1, s * 7.4 + 0.1, false);
    L.gable(P.ibushiTileOld, WOOD, f, -21, 21, -8, 8, 5.6, 3.4, { over: 0.8 });
    L.stem(P.brickRed, f(27, 0, 0), f(27, 31, 0), 2.3, 1.4, 6);
    L.stem(P.brickDark, f(27, 30, 0), f(27, 31.2, 0), 1.75, 1.75, 6);
    for (const [x, z] of [[-48, -13], [-48, -2], [-48, 9], [0, 17]] as const) {
      L.gable(P.thatchOld, WOOD, f, x - 13, x + 13, z - 2.6, z + 2.6, 2.3, 1.5, { over: 0.7 });
      for (const sx of [-12, -4, 4, 12]) for (const s of [-1, 1]) L.box(WOOD, f, x + sx - 0.08, x + sx + 0.08, 0, 2.3, z + s * 2.4 - 0.08, z + s * 2.4 + 0.08, false);
      L.box(tint(P.brickOrange, 0.02), f, x - 11, x + 11, 0, 1.2, z - 1.4, z + 1.4);
    }
    for (const [x, z] of [[-26, 15], [-31, 15], [32, 14], [36, -12]] as const) L.box(P.brickRed, f, x - 2, x + 2, 0, 1.6, z - 1.3, z + 1.3);
    done(b, q);
  },
};

const businesses = BUSINESSES.flatMap((q: Business, i): SiteProp[] =>
  q.ages.map(([from, kind], k) => {
    const p: SiteProp = {
      id: `fabric-roadside-${i + 1}-${kind}`, since: from,
      build: (b) => {
        const s = ink();
        business(s, frame(q.x, 0, q.z, q.side > 0 ? -Math.PI / 2 : Math.PI / 2), rng(q.z * 5 + k + 400), kind, q.along, q.deep);
        // the way in, over the verge
        const g = frame(q.x - q.side * (q.deep / 2 + 1.6), 0, q.z, q.side > 0 ? -Math.PI / 2 : Math.PI / 2);
        for (const c of [-1, 1]) s.L.flat(P.tarmac, g, c * (q.along / 2 - 8.5) - 3.4, c * (q.along / 2 - 8.5) + 3.4, -1.8, 2.2, 0.08);
        done(b, s);
      },
    };
    if (q.ages[k + 1]) p.until = q.ages[k + 1][0];
    return p;
  }),
);

/** The trodden yards of the hamlets, with their bamboo. */
const hamletGround = HAMLET_GROUND.map(([r0, from], i): SiteProp => ({
  id: `fabric-hamlet-${i + 1}-grove`, since: from,
  build: (b) => {
    const q = ink();
    const r = rng(i + 77);
    for (let k = 0; k < 9; k++) tree(q.L, r, 'bamboo', r0.x0 + 2 + k * 4.2, 0, r0.z0 - 1 + between(r, -2, 2), between(r, 8, 11));
    for (let k = 0; k < 6; k++) tree(q.L, r, pick(r, ['oak', 'pine', 'big'] as const), r0.x1 + between(r, -2, 1), 0, r0.z0 + 8 + k * 11, between(r, 7, 11));
    done(b, q);
  },
}));

export const fillerProps: SiteProp[] = [...stands('ribbon', RIBBON), ...stands('hamlet', HAMLETS), ...hamletGround, brickworks, ...stands('suburb', SUBURB_HOUSES), ...businesses];
