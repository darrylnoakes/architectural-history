import { P, car, keiTruck, mix, pine, stoneLantern, tint, utilityPole, type Builder, type BuildingDef } from '@ah/kit';
import { bank, ditch, farmer, flats, hedge, paddy, patch, screen, vegetables } from './shared';

/*
 * A new farmhouse on consolidated land. It stands alone on a plot 36 m wide by 32 m deep: x from -18 to
 * 18, z from -16 to 16. The big square fields begin behind a concrete ditch at the back and down the
 * right side; the machine shed is on the left.
 */

const HX = 2.6;
const HZ = 0.6;
const W = 13.4; // the ground floor
const D = 8.2;
const H1 = 2.95;
const UW = 9.6; // the upper floor
const UD = 6.2;
const H2 = 2.65; // its height
const UX = -0.9;

/** A concrete-lined channel along X or Z, its lips a little above the ground, with water running. */
function channel(b: Builder, x0: number, x1: number, z0: number, z1: number): void {
  const w = x1 - x0;
  const d = z1 - z0;
  const alongX = w > d;
  const c: [number, number] = [(x0 + x1) / 2, (z0 + z1) / 2];
  ditch(b, alongX ? w : w - 0.2, alongX ? d - 0.2 : d, c);
  for (const s of [1, -1]) {
    if (alongX) b.box(w, 0.24, 0.14, P.concrete, { at: [c[0], 0, c[1] + s * (d / 2)], jitter: false });
    else b.box(0.14, 0.24, d, P.concrete, { at: [c[0] + s * (w / 2), 0, c[1]], jitter: false });
  }
}

/** A small two-row combine harvester of the late 1970s on rubber crawlers, facing local +Z. */
function combine(b: Builder, at: [number, number, number], rotY: number): void {
  b.group({ at, rotY }, () => {
    b.sym((s) => {
      b.extrude([[-1.0, 0.1], [-0.8, 0], [0.8, 0], [1.05, 0.2], [0.95, 0.42], [-0.95, 0.42]], 0.32, 0x1d1d1f, { at: [s * 0.5, 0, 0], rotY: -Math.PI / 2, jitter: false });
    });
    b.box(1.3, 0.75, 2.0, P.vendingRed, { at: [0, 0.42, -0.2], jitter: false });
    b.box(0.6, 0.55, 1.1, P.white, { at: [-0.32, 1.17, -0.5], jitter: false });
    b.box(0.45, 0.12, 0.45, P.black, { at: [0.35, 1.2, 0.0], jitter: false });
    b.box(0.45, 0.5, 0.1, P.black, { at: [0.35, 1.25, -0.25], jitter: false });
    b.box(1.35, 0.35, 0.5, P.cladGrey, { at: [0, 0.2, 1.05], jitter: false });
    for (const x of [-0.6, 0, 0.6]) b.beam([x, 0.75, 1.15], [x, 0.1, 1.9], 0.1, 0.06, P.doorYellow, { jitter: false });
    b.beam([-0.5, 1.6, -1.0], [-1.0, 2.2, -0.3], 0.16, 0.16, P.steel, { jitter: false });
  });
}

/** A small riding tractor with its tines, facing local +Z. */
function tractor(b: Builder, at: [number, number, number], rotY: number): void {
  b.group({ at, rotY }, () => {
    const tyre = 0x1d1d1f;
    b.box(0.5, 0.55, 1.3, P.cladBlue, { at: [0, 0.6, 0.55], jitter: false });
    b.box(0.9, 0.2, 0.9, P.cladBlue, { at: [0, 0.75, -0.5], jitter: false });
    b.box(0.42, 0.45, 0.4, P.black, { at: [0, 0.9, -0.55], jitter: false });
    b.sym((s) => {
      b.log(0.5, 0.26, tyre, { at: [s * 0.55, 0, -0.45], segs: 10 });
      b.log(0.3, 0.18, tyre, { at: [s * 0.45, 0, 0.95], segs: 8 });
    });
    b.box(1.3, 0.4, 0.5, P.cladGrey, { at: [0, 0.15, -1.3], jitter: false });
    b.beam([0, 0.9, 0.0], [0, 1.25, -0.2], 0.05, 0.05, P.black, { jitter: false });
  });
}

export const tileFarm: BuildingDef = {
  id: 'tile-farm',
  name: 'New farmhouse with a glazed roof',
  style: 'Late Showa farmhouse',
  date: 'c. 1982',
  summary:
    'The paddies have been joined into rectangles of about a third of a hectare, with straight roads, concrete ditches and pumped water, and machines do in days what took the family a month. The farmer now works in a factory from Monday to Friday, and the wages, more than the rice, have built this house. ' +
    'It is a new kind of house that means to look like an old and important one: two storeys, a hip-and-gable roof of glazed blue tiles, stone-faced pillars at a wide entrance. ' +
    'A suite of mat rooms facing the garden is opened up for weddings, funerals and memorial services, and stands empty for most of the year.',
  materials: ['glazed clay tiles', 'timber frame on a concrete footing', 'mortar and sprayed render', 'aluminium sashes', 'steel-framed shed', 'precast concrete'],
  modelledOn: 'The ordinary farmhouse of its decade across the Omi plain, not one house. Many use grey tile; the glazed blue is one of several colours the tile makers offered from the 1960s.',
  lookFor: [
    { label: 'Glazed roof tiles', note: 'Blue-glazed tile shrugs off frost and rain. The hip-and-gable form, the tall stacked ridge and the end tiles were once marks of temples and great houses.', at: [HX + UX + 1.5, 7.4, HZ + 2.4] },
    { label: 'Mat-room suite (tsuzuki-ma)', note: 'Two connected parlours with an alcove and altar behind a glazed veranda; sliding panels between them lift out to seat the whole kin group.', at: [HX + 4.2, 1.6, HZ + 5.0] },
    { label: 'Entrance with stone-faced pillars', note: 'A broad porch and a pair of sliding doors, wider than any farmer’s front door had been before.', at: [HX - 2.9, 1.6, HZ + 6.2] },
    { label: 'Machine shed', note: 'Tractor, combine harvester and a grain dryer, bought by each household for a few days’ use a year, and a large part of the cost of growing the rice.', at: [-12.4, 2.0, -0.2] },
    { label: 'Consolidated field, concrete ditch and pump', note: 'Banks run dead straight and each field has its own tap; on the plain of Omi much of the water is pumped up from Lake Biwa.', at: [13.0, 0.9, -9.4] },
  ],
  build(b) {
    const roof = b.variant === 0 ? P.kawaraBlue : b.pick([P.kawaraBlue, P.kawaraBlue, P.kawaraBrown]);
    const ridge = tint(roof, -0.06);
    const wall = b.variant === 0 ? P.cream : b.pick([P.cream, P.sidingBeige, P.jurakuWall]);
    const alu = tint(P.aluminium, -0.2); // bronze-grey sashes
    const block = tint(P.concrete, 0.02);

    // ---- the fields: the corner of one big paddy behind the house and of another beside it
    channel(b, -17.8, 17.8, -9.4, -8.7);
    channel(b, 13.4, 14.0, -8.7, 15.8);
    bank(b, [[-17.7, -9.9], [17.7, -9.9]], { w: 0.7, h: 0.3 });
    paddy(b, [[-17.9, -15.9], [17.9, -15.9], [17.9, -10.1], [-17.9, -10.1]], 'green', { inset: 0.15, cell: 3.5 });
    bank(b, [[14.5, -8.3], [14.5, 15.6]], { w: 0.7, h: 0.3 });
    paddy(b, [[14.7, -8.4], [17.9, -8.4], [17.9, 15.8], [14.7, 15.8]], 'green', { inset: 0.15, cell: 3.5 });
    // the pump and its valve in a block box, and taps on the bank
    b.group({ at: [12.4, 0, -9.0] }, () => {
      b.box(1.3, 1.15, 1.1, block, { jitter: false });
      b.box(1.5, 0.08, 1.3, P.totanBlue, { at: [0, 1.15, 0], jitter: false });
      b.cyl(0.13, 0.9, P.cladBlue, { at: [1.1, 0, 0], segs: 8, jitter: false });
      b.log(0.12, 0.9, P.cladBlue, { at: [1.1, 0.7, -0.4], axis: 'z', segs: 8, jitter: false });
      b.cyl(0.22, 0.05, P.vendingRed, { at: [1.1, 1.02, 0], segs: 8, jitter: false });
    });
    for (const x of [-11, 1]) {
      b.cyl(0.09, 0.65, P.white, { at: [x, 0, -10.0], segs: 7, jitter: false });
      b.log(0.08, 0.4, P.white, { at: [x, 0.5, -10.15], axis: 'z', segs: 6, jitter: false });
    }

    // ---- the ground: concrete yard before the shed, gravel at the entrance, the garden
    patch(b, 11.0, 22.8, tint(P.concrete, 0.02), [-12.2, 4.2], 0.05);
    patch(b, 5.4, 9.8, P.gravel, [-3.9, 10.8], 0.045);
    patch(b, 12.4, 8.4, mix(P.moss, P.grass, 0.4), [6.6, 11.2], 0.04);

    houseBody(b, roof, ridge, wall, alu);
    b.collider(W, D, { at: [HX, 0, HZ] });

    // ---- the machine shed: steel posts, corrugated walls, open to the yard
    b.group({ at: [-12.4, 0, -3.8] }, () => {
      const w = 10.4;
      const d = 6.6;
      const h = 3.3;
      for (const x of [-w / 2, -w / 6, w / 6, w / 2]) for (const s of [1, -1]) b.box(0.16, h, 0.16, P.steel, { at: [x, 0, s * d / 2], jitter: false });
      b.box(w, h, 0.08, P.sidingGrey, { at: [0, 0, -d / 2] });
      b.sym((s) => b.box(0.08, h, d, P.sidingGrey, { at: [s * w / 2, 0, 0] }));
      flats(b, Array.from({ length: 21 }, (_, i) => [-w / 2 + (w * i) / 20, 0, 0.06, h] as [number, number, number, number]), tint(P.sidingGrey, -0.07), [0, 0, -d / 2 - 0.04], '-z', 0.01);
      b.box(w, 0.4, 0.12, P.sidingGrey, { at: [0, h - 0.4, d / 2], jitter: false });
      b.gable(w, d, 1.1, P.totanBlue, { at: [0, h, 0], overhang: 0.45, thick: 0.07, wall: P.sidingGrey });
      // the grain dryer: a tall bin with its hopper and pipe out through the wall
      b.box(1.9, 2.9, 1.6, P.doorYellow, { at: [-3.9, 0, -2.0], jitter: false });
      b.box(1.95, 0.5, 1.65, P.white, { at: [-3.9, 1.1, -2.0], jitter: false });
      b.cyl(0.16, 1.7, P.steel, { at: [-5.25, 2.4, -2.0], segs: 7, jitter: false });
      b.cone(0.28, 0.2, P.steel, { at: [-5.25, 4.1, -2.0], segs: 7, jitter: false });
      combine(b, [-1.2, 0, 0.4], 0.0);
      tractor(b, [2.4, 0, 0.3], 0.0);
      for (const [x, z] of [[4.3, -2.4], [4.3, -1.7], [3.6, -2.4]]) b.box(0.75, 0.9, 0.55, tint(P.rushMat, 0.06), { at: [x, 0, z] }); // sacks
      b.box(0.3, 0.06, 1.2, P.windowLit, { at: [0, h - 0.5, 1.6], jitter: false });
      b.light([0, 0, 2.4], 4.5, 0xe8f0ff);
    });
    b.collider(10.4, 0.3, { at: [-12.4, 0, -7.1] });
    b.collider(0.3, 6.6, { at: [-17.6, 0, -3.8] });
    b.collider(0.3, 6.6, { at: [-7.2, 0, -3.8] });
    keiTruck(b, P.white, [-14.6, 0, 5.6], 0.0, { load: tint(P.rushMat, 0.02) });
    car(b, 'sixties', P.sidingGrey, [-10.8, 0, 6.2], Math.PI);

    // ---- the garden: a trained pine, a lantern, clipped shrubs, a pair of gate pillars and a block wall
    pine(b, 4.4, [9.6, 0, 11.6], { seed: 7, rotY: 2.4, pads: b.variant === 0 ? undefined : 3 });
    if (b.variant === 0) pine(b, 3.0, [1.2, 0, 13.0], { seed: 3, rotY: 0.4 });
    else b.tree(3.4, { kind: 'bush', at: [1.2, 0, 13.0] });
    stoneLantern(b, 'yukimi', [6.2, 0, 9.8], { lit: true });
    for (const [x, z, r] of [[7.4, 12.2, 0.8], [3.6, 12.6, 0.65], [11.6, 9.4, 0.75], [4.6, 10.4, 0.45], [11.4, 13.4, 0.6]] as const) b.blob(r, tint(P.leafDark, 0.03), { at: [x, r * 0.5, z], stretch: [1.2, 0.8, 1.2], detail: 0 });
    for (const [x, z, r] of [[8.4, 10.4, 0.55], [5.4, 12.0, 0.45], [2.4, 11.4, 0.5]] as const) b.blob(r, P.ishigaki, { at: [x, r * 0.35, z], stretch: [1.2, 0.8, 1], detail: 0 });
    for (const [x, z] of [[-0.6, 8.6], [0.6, 9.2], [1.9, 9.0], [3.2, 8.4]]) b.cyl(0.33, 0.09, P.granite, { at: [x, 0, z], segs: 6 });
    b.box(13.0, 1.05, 0.16, block, { at: [6.4, 0, 15.6], jitter: false });
    b.box(13.1, 0.08, 0.26, tint(roof, 0.02), { at: [6.4, 1.05, 15.6], jitter: false });
    for (const x of [-0.7, -7.2]) {
      b.box(0.75, 1.75, 0.75, tint(P.granite, -0.05), { at: [x, 0, 15.5], jitter: false });
      b.box(0.9, 0.12, 0.9, tint(P.granite, 0.06), { at: [x, 1.75, 15.5], jitter: false });
      b.box(0.24, 0.3, 0.24, P.windowLit, { at: [x, 1.87, 15.5], jitter: false });
      b.light([x, 0, 15.2], 2.6, 0xffe0b0);
    }
    hedge(b, [12.8, 8.0], [12.8, 15.2], 1.1, 0.5);
    vegetables(b, -4.6, 9.8, -8.0, -5.2);
    utilityPole(b, 'concrete', [-8.4, 0, 15.2], Math.PI / 2, { h: 9, transformer: true });
    farmer(b, [-8.4, 0, 1.6], 0.8, { color: P.cladBlue });
  },
};

/** The house itself: ground floor, tiled lower roof, upper floor and main roof, porch and glazed veranda. */
function houseBody(b: Builder, roof: number, ridge: number, wall: number, alu: number): void {
  const X = W / 2;
  const Z = D / 2;
  const brown = tint(P.sugiBoard, -0.12);
  const glazed = (w: number, h: number, at: [number, number, number], facing: '+z' | '-z' | '+x' | '-x', cols = 2, rows = 1, lower = 0) =>
    screen(b, w, h, at, facing, { frame: alu, pane: P.windowDark, cols, rows, lower });
  b.group({ at: [HX, 0, HZ] }, () => {
    b.box(W + 0.12, 0.45, D + 0.12, P.concrete, { jitter: false });
    b.box(W, H1 - 0.45, D, wall, { at: [0, 0.45, 0] });
    // the lower roof, whose top the upper floor hides
    const tiles = { sag: 0.12, drop: 0.32, segs: 2, thick: 0.14, soffit: P.sugiBoard, ridgeColor: ridge, ridgeEnds: 'oni' as const, upturn: 0 };
    b.curvedRoof(W, D, 2.0, roof, { at: [0, H1, 0], form: 'hip', overhang: 0.95, ridgeH: 0.24, ...tiles });
    // the upper floor and the great roof
    const y1 = H1 + 0.2;
    const top = H1 + H2 + 0.45;
    b.box(UW, top - y1, UD, wall, { at: [UX, y1, 0] });
    for (const x of [UX - UW / 2, UX - 1.6, UX + 1.6, UX + UW / 2]) for (const s of [1, -1]) b.box(0.16, top - y1, 0.12, brown, { at: [x, y1, s * (UD / 2)], jitter: false });
    b.box(UW + 0.1, 0.16, UD + 0.1, brown, { at: [UX, top - 0.3, 0], jitter: false });
    b.curvedRoof(UW, UD, 2.5, roof, { at: [UX, top, 0], form: 'xieshan', overhang: 1.05, gableAt: 0.24, verge: 0.6, ridgeForm: 'noshi', ridgeH: 0.38, barge: brown, gableGrid: brown, wall: P.shikkui, ribs: 1.5, ribColor: tint(roof, 0.04), ...tiles });
    // upper windows with their rails
    for (const x of [-3.2, 0, 3.2]) {
      glazed(2.0, 1.15, [UX + x, y1 + 1.05, UD / 2 + 0.01], '+z');
      flats(b, [[0, 0.02, 2.1, 0.05], [0, 0.38, 2.1, 0.05], ...[-1.02, -0.5, 0, 0.5, 1.02].map((u) => [u, -0.1, 0.05, 0.5] as [number, number, number, number])], alu, [UX + x, y1 + 1.0, UD / 2], '+z', 0.2);
    }
    for (const x of [-2.6, 2.6]) glazed(1.6, 0.9, [UX + x, y1 + 1.2, -UD / 2 - 0.01], '-z');
    b.sym((s) => glazed(1.5, 0.9, [UX + s * (UW / 2 + 0.01), y1 + 1.55, 0.6], s > 0 ? '+x' : '-x'));

    // the glazed veranda before the mat rooms: a wall of aluminium doors, paper screens behind
    const x0 = -0.6;
    const n = 4;
    const bw = (X - x0 - 0.2) / n;
    for (let i = 0; i < n; i++) glazed(bw - 0.06, 1.95, [x0 + bw * (i + 0.5), 0.5, Z + 0.01], '+z', 2, 1, 0.03);
    b.box(X - x0, 0.14, 0.2, brown, { at: [(X + x0) / 2, 2.47, Z + 0.02], jitter: false });
    b.box(X - x0 - 0.1, 0.1, 0.55, tint(P.hinokiAged, -0.05), { at: [(X + x0) / 2, 0.36, Z + 0.32], jitter: false });
    for (let i = 0; i <= n; i++) b.box(0.1, 0.36, 0.1, P.concrete, { at: [x0 + 0.1 + i * bw * 0.98, 0, Z + 0.5], jitter: false });
    b.box(1.4, 0.22, 0.6, P.granite, { at: [2.6, 0, Z + 0.95], jitter: false });
    b.box(0.7, 2.0, 0.3, alu, { at: [X - 0.36, 0.45, Z + 0.12], jitter: false }); // the box for the shutters
    for (const z of [2.4, 0.2]) glazed(1.7, 1.95, [X + 0.01, 0.5, z], '+x', 2, 1, 0.03);
    glazed(1.4, 0.9, [X + 0.01, 1.2, -2.6], '+x');

    // the entrance: a porch on stone-faced pillars under its own gable
    const px = -3.1;
    b.panel(2.7, 2.15, P.windowDark, { at: [px, 0.35, Z], facing: '+z', depth: 0.02 });
    for (const s of [-1, 1]) screen(b, 0.92, 2.1, [px + s * 0.47, 0.36, Z + 0.03], '+z', { frame: alu, pane: P.windowDark, cols: 4, rows: 2, lower: 0.2 });
    for (const s of [-1, 1]) screen(b, 0.4, 2.1, [px + s * 1.15, 0.36, Z + 0.03], '+z', { frame: alu, pane: P.windowDark, cols: 1, rows: 2, lower: 0.2 });
    b.box(4.2, 0.18, 2.3, tint(P.granite, 0.04), { at: [px, 0, Z + 1.2], jitter: false });
    b.box(3.2, 0.16, 1.0, tint(P.granite, 0.08), { at: [px, 0.18, Z + 0.5], jitter: false });
    b.sym((s) => {
      b.box(0.42, 2.5, 0.42, P.rubble, { at: [px + s * 1.75, 0.18, Z + 1.95], jitter: false });
      // the joints of the stone facing
      flats(b, [0.35, 0.78, 1.2, 1.62, 2.05].map((y) => [0, y, 0.42, 0.035] as [number, number, number, number]), tint(P.rubble, -0.2), [px + s * 1.75, 0.18, Z + 2.16], '+z', 0.01);
      for (const f of ['+x', '-x'] as const) flats(b, [0.35, 0.78, 1.2, 1.62, 2.05].map((y) => [0, y, 0.42, 0.035] as [number, number, number, number]), tint(P.rubble, -0.2), [px + s * 1.75 + (f === '+x' ? 0.21 : -0.21), 0.18, Z + 1.95], f, 0.01);
    });
    b.box(4.4, 0.26, 0.24, brown, { at: [px, 2.62, Z + 1.95], jitter: false });
    b.chidori(5.0, 4.0, 1.3, roof, { at: [px, 2.88, Z + 0.7], barge: brown, wall: P.shikkui, ridge, grid: brown });
    b.sphere(0.13, P.windowLit, { at: [px, 2.45, Z + 1.3], segs: 6, jitter: false });
    b.light([px, 0.2, Z + 1.8], 3.6, 0xffe6bc);

    // the west side and the back: kitchen, bath, back door, the boiler and the air conditioner
    glazed(1.6, 1.0, [-X - 0.01, 1.2, 1.6], '-x');
    glazed(1.2, 0.6, [-X - 0.01, 1.65, -2.0], '-x');
    glazed(2.0, 0.9, [-4.0, 1.3, -Z - 0.01], '-z');
    glazed(1.1, 0.6, [-1.4, 1.65, -Z - 0.01], '-z');
    b.panel(0.85, 1.95, alu, { at: [0.6, 0.45, -Z], facing: '-z', depth: 0.05 });
    glazed(1.8, 1.0, [4.2, 1.2, -Z - 0.01], '-z');
    b.box(1.2, 0.3, 0.8, P.concrete, { at: [0.6, 0, -Z - 0.45], jitter: false });
    b.box(0.8, 0.65, 0.32, P.white, { at: [2.2, 0.1, -Z - 0.4], jitter: false });
    b.box(0.6, 1.3, 0.45, P.white, { at: [-2.6, 0.1, -Z - 0.4], jitter: false });
    // solar water heating on the back slope was the first use most farmhouses made of the sun
    b.group({ at: [UX + 1.2, top + 0.62, -2.35], rot: [-0.62, 0, 0] }, () => {
      b.box(2.0, 0.12, 1.7, P.solar, { mat: 'glass', jitter: false });
      b.log(0.2, 2.0, P.white, { at: [0, 0.02, 0.95], segs: 8, jitter: false });
    });
    // the television aerial
    b.cyl(0.03, 2.0, P.steel, { at: [UX - 3.0, top + 2.0, -0.4], segs: 5, jitter: false });
    b.box(0.04, 0.04, 1.4, P.steel, { at: [UX - 3.0, top + 3.8, -0.4], jitter: false });
    for (let i = 0; i < 5; i++) b.box(1.0 - i * 0.1, 0.03, 0.03, P.steel, { at: [UX - 3.0, top + 3.82, -1.0 + i * 0.3], jitter: false });
  });
}
