import { P, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { boxes, paling, patch, privy, quad, soup, wallBoxes, wallRects, washing, windows, type BoxSpec, type Rect, type WallBox } from './shared';

const ZF = 5.0; // house fronts
const DEPTH = 9.0;
const ZB = ZF - DEPTH;
const PL = 0.55; // raised ground floor, three steps up
const G1 = 3.0;
const G2 = 2.85;
const EAVE = PL + G1 + G2;
const X0 = -12.8; // the row runs from the party wall at the left...
const HW = 4.05; // ...in houses this wide...
const SW = 5.1; // ...to the corner store
const PORCH = 1.85;
const ELL_W = 2.7;
const ELL_D = 3.0;

/** The end of a run of houses whose porches have one color. */
function same(i: number, n: number, roofs: number[], woods: number[]): number {
  let k = i + 1;
  while (k < n && roofs[k] === roofs[i] && woods[k] === woods[i]) k++;
  return k;
}

/** Turned porch posts, railings and the shared porch roof along the row of houses. */
function porches(b: Builder, n: number, roofs: number[], woods: number[], floor: number, doorXs: number[], gabled: boolean): void {
  const wood = woods[0];
  const L = n * HW;
  const x0 = X0;
  const z1 = ZF + PORCH;
  const roofY = PL + 2.75;
  // the deck and its skirt, the floor of each porch one with the next
  b.box(L, PL, PORCH, tint(floor, -0.1), { at: [x0 + L / 2, 0, ZF + PORCH / 2] });
  b.box(L, 0.06, PORCH + 0.04, floor, { at: [x0 + L / 2, PL - 0.04, ZF + PORCH / 2] });
  // posts at every party wall and at the middle of each house, a little thicker at the foot
  const posts: BoxSpec[] = [];
  const feet: BoxSpec[] = [];
  for (let i = 0; i <= n; i++) {
    const x = x0 + i * HW;
    posts.push([Math.min(x, x0 + L - 0.1) + (i === 0 ? 0.1 : 0), PL, z1 - 0.12, 0.12, 2.75, 0.12]);
    feet.push([Math.min(x, x0 + L - 0.1) + (i === 0 ? 0.1 : 0), PL, z1 - 0.12, 0.2, 0.5, 0.2]);
  }
  boxes(b, posts, wood);
  boxes(b, feet, wood);
  // the roof: a shallow tin shed, a plain fascia, and a frieze of spindles under it
  // (each owner roofs and paints his own length of it, so that after some years no two are the same color)
  for (let i = 0; i < n; i = same(i, n, roofs, woods)) {
    const k = same(i, n, roofs, woods);
    const w = (k - i) * HW;
    b.shed(w + (i === 0 ? 0.05 : 0) + (k === n ? 0.05 : 0), PORCH + 0.25, 0.35, roofs[i], { at: [x0 + i * HW + w / 2, roofY, ZF + (PORCH + 0.25) / 2], high: '-z' });
    boxes(b, [[x0 + i * HW + w / 2, roofY - 0.25, z1 - 0.1, w, 0.25, 0.08]], woods[i]);
  }
  // some builders gave every pair of doors a little gable over the steps
  if (gabled) for (let i = 0; i + 1 < n; i += 2) b.gable(2.6, 0.5, 0.75, roofs[i], { at: [x0 + (i + 1) * HW, roofY + 0.12, z1 - 0.1], wall: woods[i], ridge: 'z', overhang: 0.1, thick: 0.08 });
  const spind: number[] = [];
  const rail: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = x0 + i * HW + 0.12;
    const c = x0 + (i + 1) * HW - 0.12;
    const m = Math.round((c - a) / 0.16);
    for (let k = 0; k <= m; k++) {
      const x = a + ((c - a) * k) / m;
      quad(spind, [x - 0.025, roofY - 0.55, z1 - 0.1], [x + 0.025, roofY - 0.55, z1 - 0.1], [x + 0.025, roofY - 0.25, z1 - 0.1], [x - 0.025, roofY - 0.25, z1 - 0.1]);
    }
    // a railing along the front of each porch except at its steps
    const dx = doorXs[i];
    for (const [r0, r1] of [[a, dx - 0.6], [dx + 0.6, c]]) {
      if (r1 - r0 < 0.3) continue;
      const mm = Math.round((r1 - r0) / 0.14);
      for (let k = 0; k <= mm; k++) {
        const x = r0 + ((r1 - r0) * k) / mm;
        quad(rail, [x - 0.025, PL, z1 - 0.12], [x + 0.025, PL, z1 - 0.12], [x + 0.025, PL + 0.8, z1 - 0.12], [x - 0.025, PL + 0.8, z1 - 0.12]);
      }
      boxes(b, [[(r0 + r1) / 2, PL + 0.8, z1 - 0.12, r1 - r0, 0.07, 0.1]], wood);
    }
    // the steps down to the sidewalk, and the board between this porch and the next
    b.stairs(1.1, PL, 0.75, 3, tint(floor, -0.05), { at: [dx, 0, z1 + 0.37] });
    if (i > 0) boxes(b, [[x0 + i * HW, PL, ZF + PORCH / 2, 0.06, 0.9, PORCH - 0.3]], wood);
  }
  soup(b, spind, wood);
  soup(b, rail, wood);
}

/** The corner store: a block with its corner cut off on the diagonal for the door. */
function store(b: Builder, brick: number, trim: number, cornice: number, shopfront: number, H: number): void {
  const EAVE = H;
  const x0 = X0 + 5 * HW;
  const x1 = x0 + SW;
  const cut = 1.3;
  // footprint (x, -z), extruded upward
  const pts: [number, number][] = [
    [x0, -ZB],
    [x1, -ZB],
    [x1, -(ZF - cut)],
    [x1 - cut, -ZF],
    [x0, -ZF],
  ];
  b.extrude(pts, H, brick, { at: [0, H / 2, 0], rot: [-Math.PI / 2, 0, 0] });
  b.collider(SW, DEPTH, { at: [(x0 + x1) / 2, 0, ZF - DEPTH / 2] });
  // shopfront along the street: pilasters, plate glass over a panelled stall riser, a fascia for the name
  const sw = SW - cut - 0.2;
  const sx = x0 + 0.1 + sw / 2;
  boxes(b, [[sx, 0, ZF + 0.08, sw, 0.7, 0.16]], tint(shopfront, -0.05));
  windows(b, [sx, 0, ZF + 0.12], '+z', [[0, 0.7, sw - 0.3, 2.3]], { frame: shopfront, glass: P.glassDark, bars: [2, 1], mat: 'glass', border: 0.1 });
  wallBoxes(b, [[0, 3.05, sw + 0.1, 0.65, 0.22]], shopfront, [sx, 0, ZF], '+z');
  wallRects(b, [[0, 3.2, sw - 0.6, 0.35]], P.cream, [sx, 0, ZF + 0.22], '+z', 0.01);
  // the canted entrance: a door with a transom on the diagonal wall, under the corner of the fascia
  const ang = Math.PI / 4;
  const cxw = x1 - cut / 2;
  const czw = ZF - cut / 2;
  b.panel(1.0, 2.3, tint(shopfront, -0.1), { at: [cxw, 0.2, czw], facing: ang, depth: 0.06 });
  b.panel(0.85, 1.6, P.glassDark, { at: [cxw, 0.55, czw], facing: ang, depth: 0.08, mat: 'glass' });
  b.panel(1.0, 0.4, P.glassDark, { at: [cxw, 2.6, czw], facing: ang, depth: 0.08, mat: 'glass' });
  b.panel(cut * Math.SQRT2 * 0.98, 0.65, shopfront, { at: [cxw, 3.05, czw], facing: ang, depth: 0.22 });
  b.stairs(1.3, 0.2, 0.5, 1, P.limestone, { at: [cxw + 0.18, 0, czw + 0.18], rotY: ang });
  // display windows round the corner on the side street
  windows(b, [x1, 0, 0], '+x', [[-(ZF - cut - 1.3), 0.7, 2.2, 2.3]], { frame: shopfront, glass: P.glassDark, bars: [2, 1], mat: 'glass', border: 0.1 });
  wallBoxes(b, [[-(ZF - cut - 1.6), 3.05, 3.0, 0.65, 0.22]], shopfront, [x1, 0, 0], '+x');
  wallRects(b, [[-(ZF - cut - 1.6), 3.2, 2.5, 0.35]], P.cream, [x1 + 0.22, 0, 0], '+x', 0.01);
  // the storekeeper's rooms above, and windows down the side street
  windows(b, [sx, 0, ZF], '+z', [[-0.9, PL + G1 + 0.4, 0.85, 1.7], [0.9, PL + G1 + 0.4, 0.85, 1.7]], { meeting: true, sill: trim, head: trim });
  windows(b, [cxw, 0, czw], ang, [[0, PL + G1 + 0.4, 0.8, 1.7]], { meeting: true, sill: trim, head: trim });
  windows(b, [x1, 0, ZF - DEPTH / 2], '+x', [[-0.4, PL + G1 + 0.4, 0.85, 1.7], [1.8, PL + G1 + 0.4, 0.85, 1.7], [-2.6, PL + G1 + 0.4, 0.85, 1.7], [1.8, PL + 0.8, 0.85, 1.8]], { meeting: true, sill: trim, head: trim });
  b.panel(0.95, 2.3, tint(shopfront, -0.1), { at: [x1, 0.15, ZF - DEPTH / 2 + 0.4], facing: '+x', depth: 0.06 });
  // the cornice carried round the corner and down the side
  wallBoxes(b, [[0, EAVE - 0.05, sw + 0.3, 0.6, 0.4]], cornice, [sx, 0, ZF], '+z');
  b.panel(cut * Math.SQRT2, 0.6, cornice, { at: [cxw, EAVE - 0.05, czw], facing: ang, depth: 0.4 });
  wallBoxes(b, [[-(ZB + ZF - cut) / 2, EAVE - 0.05, ZF - cut - ZB + 0.2, 0.6, 0.4]], cornice, [x1, 0, 0], '+x');
  // the back of the store
  windows(b, [(x0 + x1) / 2, 0, ZB], '-z', [[-1.2, PL + G1 + 0.4, 0.85, 1.6], [1.2, PL + 0.8, 0.85, 1.6]], { meeting: true, sill: trim });
  b.panel(0.95, 2.2, tint(shopfront, -0.1), { at: [(x0 + x1) / 2 - 1.0, 0.15, ZB], facing: '-z', depth: 0.06 });
  b.extrude(pts, 0.4, tint(P.tinRoof, -0.05), { at: [0, H + 0.2, 0], rot: [-Math.PI / 2, 0, 0] });
}

export const rowHouses: BuildingDef = {
  id: 'row-houses',
  name: 'Mill hands’ row houses',
  style: 'Late Victorian speculative row',
  date: 'c. 1888',
  summary:
    'As the iron works grew into a steel works, thousands of men came to work in it, many from Hungary, Slovakia, Poland and Italy. Speculative builders bought a block at a time and covered it with two-storey brick row houses, each less than five metres wide, to sell or let to mill hands and their families. ' +
    'Every house in the block came from the same drawings: a wooden front porch where the street life went on, two-over-two sash windows, and a pressed-metal cornice ordered from a catalogue to give the plain front a little dignity. ' +
    'At the corner a store sold groceries on credit, with its door on the diagonal to catch both streets. Behind, each house has a narrow back building, a yard with a privy, and a gate to the alley.',
  materials: ['machine-made red brick', 'pressed sheet-metal cornices', 'painted wooden porches', 'tin roofs'],
  revisions: [{ year: 1948, note: 'The houses are sold to the families who rent them, and each now paints, roofs and refaces its own few metres of the row.' }],
  modelledOn: 'The workers’ rows of South Bethlehem, below the Bethlehem Iron Company’s works, in general terms',
  lookFor: [
    { label: 'Pressed-metal cornice', note: 'A cornice stamped from sheet metal and bought from a catalogue, with brackets and panels like carved stone at a fraction of the cost.', at: [-6.0, EAVE + 0.3, ZF + 0.45] },
    { label: 'Front porch', note: 'Each house has its own wooden porch with turned posts and a spindle frieze, joined to the next in one long run.', at: [-10.0, PL + 2.4, ZF + PORCH] },
    { label: 'Corner store', note: 'The end house is a store, its door set on the cut-off corner so that it faces both streets.', at: [X0 + 5 * HW + SW - 0.5, 2.0, ZF - 0.5] },
    { label: 'Narrow fronts', note: 'Each house is one door and one window wide, little more than four metres: the builder fitted as many to the block as he could.', at: [X0 + 1.5 * HW, PL + G1 + 1.2, ZF + 0.1] },
    { label: 'Back buildings and alley', note: 'Narrow two-storey kitchens run back from each house; the yards behind open on to an alley for coal deliveries and ashes.', at: [-8.8, EAVE - 0.6, ZB - ELL_D] },
  ],
  build(b) {
    const brick = b.pick([P.brickRed, mix(P.brickRed, 0xc9a070, 0.45), P.brickOrange, mix(P.brickRed, P.brickDark, 0.35)]);
    const trim = b.pick([P.brownstone, P.limestone, tint(P.limestone, -0.08)]);
    const cornice = b.pick([P.cream, mix(P.zinc, P.cream, 0.3), tint(P.doorGreen, 0.12), P.brownstone]);
    const wood = b.pick([P.white, P.cream, mix(P.cream, P.ochreWash, 0.3)]);
    const porchRoof = b.pick([P.tinRoof, P.tinRoofRed]);
    const shopfront = b.pick([P.doorGreen, tint(P.doorRed, -0.05), P.doorBlack, P.doorBlue]);
    const doorSet = [P.oak, P.oakDark, P.doorGreen, P.doorRed, P.doorBlack, P.doorBlue];
    const n = 5;
    const L = n * HW;
    // (the first row is the one the card describes; the others differ from it and from each other in height, porches and brick)
    const other = b.variant !== 0;
    const tall = other && b.chance(0.3);
    const EAVE = PL + G1 + G2 + (tall ? 2.75 : 0);
    const gabled = other && b.chance(0.4);
    const owned = b.since(1948);
    const ROOFS = [P.tinRoof, P.tinRoofRed, 0x4f6b58, 0x6a6862, 0x8a5a44];
    const WOODS = [P.white, P.cream, 0x51695a, 0x7a3f34, 0x4a5f74, 0xc2a566];
    const roofs: number[] = [];
    const woods: number[] = [];
    for (let i = 0; i < n; i++) {
      // the landlord paints the row in one or two colors; once the houses belong to those who live in them, each has its own
      roofs.push(owned || (other && i === 3) ? b.pick(ROOFS) : porchRoof);
      woods.push(owned || (other && i === 1) ? b.pick(WOODS) : wood);
    }

    // the sidewalk and the alley paving
    patch(b, 25.8, 8 - ZF - PORCH + 0.05, P.paving, [0, (ZF + PORCH + 8) / 2], 0.08);
    patch(b, L, ZB + 7.8, mix(P.earth, P.cobble, 0.5), [X0 + L / 2, (ZB - 7.8) / 2], 0.03);

    // the block of houses: one long box, the party walls showing as slight steps in the cornice
    b.box(L, EAVE, DEPTH, brick, { at: [X0 + L / 2, 0, ZF - DEPTH / 2] });
    b.box(L + 0.04, PL, DEPTH + 0.04, tint(brick, -0.12), { at: [X0 + L / 2, 0, ZF - DEPTH / 2] });
    b.shed(L, DEPTH, 0.55, tint(P.tinRoof, -0.05), { at: [X0 + L / 2, EAVE, ZF - DEPTH / 2], high: '+z' });
    b.collider(L, DEPTH, { at: [X0 + L / 2, 0, ZF - DEPTH / 2] });

    const doorXs: number[] = [];
    const front: Rect[] = [];
    const frontUp: Rect[] = [];
    const back: Rect[] = [];
    const brackets: WallBox[] = [];
    const stacks: BoxSpec[] = [];
    const flip = b.variant !== 0 && b.chance(0.5);
    for (let i = 0; i < n; i++) {
      const x = X0 + (i + 0.5) * HW;
      const ds = (i % 2 === 0) !== flip ? -1 : 1;
      const dx = x + ds * 1.05;
      doorXs.push(dx);
      b.panel(0.95, 2.35, b.pick(doorSet), { at: [dx, PL, ZF], facing: '+z', depth: 0.06 });
      front.push([x - ds * 0.7, PL + 0.35, 1.0, 2.05]);
      for (const up of tall ? [0, 2.75] : [0]) frontUp.push([x - ds * 0.85, PL + G1 + 0.4 + up, 0.88, 1.7], [x + ds * 0.85, PL + G1 + 0.4 + up, 0.88, 1.7]);
      if (owned && b.chance(0.5)) {
        // painted brick, or a skin of imitation stone sold from door to door
        wallRects(b, [[x, PL, HW - 0.02, EAVE - PL - 0.05]], b.pick([0xd9cfb8, 0xb7bdb9, 0xb5a78e, 0xcdb9a0, 0x9d9a90, 0xc98f7a]), [0, 0, ZF], '+z', 0.014);
      }
      if (owned && b.chance(0.4)) {
        // an aluminum awning over the windows upstairs
        const c = b.pick([0xe7e5dd, 0x4f6f58, 0x8f3f36, 0x3f5670]);
        b.shed(2.9, 0.8, 0.4, c, { at: [x, PL + G1 + 1.85, ZF + 0.42], high: '-z' });
      }
      // the back building on the side away from the door, so each pair of them shares a wall
      const es = -ds;
      const ex = x + es * (HW / 2 - ELL_W / 2);
      b.box(ELL_W, EAVE - 0.5, ELL_D, tint(brick, 0.02), { at: [ex, 0, ZB - ELL_D / 2] });
      b.shed(ELL_W + 0.15, ELL_D + 0.15, 0.45, tint(P.tinRoof, -0.08), { at: [ex, EAVE - 0.5, ZB - ELL_D / 2 - 0.02], high: '+z' });
      back.push([x - es * 0.85, PL + G1 + 0.4, 0.8, 1.5]);
      windows(b, [ex, 0, ZB - ELL_D], '-z', [[0, PL + G1 + 0.4, 0.75, 1.4], [0.3 * es, PL + 0.6, 0.75, 1.5]], { meeting: true, sill: trim });
      windows(b, [ex - es * (ELL_W / 2), 0, ZB - ELL_D / 2], es > 0 ? '-x' : '+x', [[0, PL + 0.6, 0.75, 1.5]], { meeting: true, sill: trim });
      b.panel(0.85, 2.1, P.oakDark, { at: [x - es * 0.85 + es * 0.0, 0.1, ZB], facing: '-z', depth: 0.05 });
      // brackets of the cornice: a pair at each party wall
      brackets.push([-L / 2 + i * HW + 0.2, EAVE - 0.55, 0.22, 0.75, 0.4], [-L / 2 + (i + 1) * HW - 0.2, EAVE - 0.55, 0.22, 0.75, 0.4]);
      if (i > 0) stacks.push([X0 + i * HW, EAVE + 0.2, ZF - DEPTH * 0.6, 0.55, 1.4, 0.8]);
    }
    stacks.push([X0 + 0.3, EAVE + 0.2, ZF - DEPTH * 0.6, 0.55, 1.4, 0.8]);
    // two-over-two sashes with stone sills and lintels; a transom over each door
    windows(b, [0, 0, ZF], '+z', front, { meeting: true, sill: trim, head: trim });
    windows(b, [0, 0, ZF], '+z', frontUp, { meeting: true, sill: trim, head: trim });
    windows(b, [0, 0, ZB], '-z', back.map(([u, y, w, h]) => [-u, y, w, h] as Rect), { meeting: true, sill: trim });
    wallRects(b, doorXs.map((x) => [x, PL + 2.35, 0.95, 0.4] as Rect), P.white, [0, 0, ZF], '+z', 0.03);
    wallRects(b, doorXs.map((x) => [x, PL + 2.4, 0.8, 0.3] as Rect), P.windowDark, [0, 0, ZF], '+z', 0.05);
    wallBoxes(b, doorXs.map((x) => [x, PL + 2.75, 1.15, 0.18, 0.06] as WallBox), trim, [0, 0, ZF], '+z');
    // the pressed-metal cornice: a deep box with a frieze of panels and brackets under it
    wallBoxes(b, [[0, EAVE - 0.05, L, 0.62, 0.45]], cornice, [X0 + L / 2, 0, ZF], '+z');
    wallBoxes(b, brackets, tint(cornice, -0.08), [X0 + L / 2, 0, ZF], '+z');
    const panels: Rect[] = [];
    for (let i = 0; i < n; i++) for (const k of [-1, 0, 1]) panels.push([-L / 2 + (i + 0.5) * HW + k * 1.1, EAVE - 0.5, 0.75, 0.32]);
    wallRects(b, panels, tint(cornice, -0.06), [X0 + L / 2, 0, ZF], '+z', 0.04);
    boxes(b, stacks, tint(brick, -0.05));
    // the blank party wall at the left end, where the next row of the block abuts
    wallRects(b, [[0, EAVE - 0.4, DEPTH, 0.12]], tint(brick, -0.08), [X0, 0, ZF - DEPTH / 2], '-x', 0.01);

    porches(b, n, roofs, woods, mix(P.oakSilver, P.oak, 0.4), doorXs, gabled);
    store(b, tint(brick, 0.02), trim, cornice, shopfront, EAVE);

    // the yards: board fences, a privy at the end of each, the alley gate; washing on one line
    const zy = ZB - 0.0;
    const fz = -7.7;
    for (let i = 0; i <= n; i++) {
      const x = X0 + i * HW;
      if (i > 0 && i < n) paling(b, [x, zy - ELL_D], [x, fz], { h: 1.6, color: P.oakSilver, gap: 0.16 });
    }
    paling(b, [X0, fz], [X0 + L, fz], { h: 1.6, color: P.oakSilver, gap: 0.16 });
    paling(b, [X0 + 0.1, zy], [X0 + 0.1, fz], { h: 1.6, color: P.oakSilver, gap: 0.16 });
    for (let i = 0; i < n; i++) {
      const x = X0 + (i + 0.5) * HW;
      const es = (i % 2 === 0) !== flip ? 1 : -1;
      privy(b, x - es * 1.3, fz + 0.75, 0, tint(P.oakSilver, -0.1), P.tinRoof);
    }
    washing(b, [X0 + 1.4, PL + G1, ZB - 0.05], [X0 + 1.4, 2.4, fz + 1.4], 4);
    // the store's back yard and a barrel or two of stock
    patch(b, SW, ZB + 7.8, P.cobble, [X0 + L + SW / 2, (ZB - 7.8) / 2], 0.035);
    for (const [bx, bz] of [[X0 + L + 1.0, ZB - 0.8], [X0 + L + 1.8, ZB - 0.9], [X0 + L + 1.4, ZB - 1.7]]) b.cyl(0.32, 0.85, P.oak, { at: [bx, 0.03, bz], segs: 8 });
    paling(b, [X0 + L + SW - 0.1, ZB], [X0 + L + SW - 0.1, fz], { h: 1.6, color: P.oakSilver, gap: 0.16 });
  },
};
