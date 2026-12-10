import { P, bays, mix, spread, tint, type Builder, type BuildingDef } from '@ah/kit';
import { bicycle, boards, flats, hebu, jar, laneSide, leanTo, pave, stove, vegetables, washing } from './shared';

const FRONT = 15.3; // street face of the front range
const FB = 9.6;
const BF = 5.6; // the back range
const BB = 0.4;
const YB = -14.9; // the back wall on the canal

export const REBUILT_REVISION = 1956;

export const rebuiltHouse: BuildingDef = {
  id: 'rebuilt-house',
  name: 'House rebuilt after the Taiping war',
  style: 'Late Qing, Jiangnan',
  date: 'c. 1870',
  summary:
    'The Taiping army held the city from 1860 to 1863, and fighting and fire left much of it in ruins and the country round it emptied. Families coming home, and newcomers from elsewhere, rebuild cheaply on the old foundations: one court where there had been three. ' +
    'A two-storey front range with a plain boarded front stands on the street, a single-storey hall behind a skywell, and the rest of the plot, where the back halls stood, is dug for vegetables among the stumps of old walls. ' +
    'The bricks are salvaged from the ruins, grey, brown and reddish, and show where the whitewash has worn; there is no carved gate-tower and no fire gable, only plain flush gables.',
  materials: ['reused bricks of mixed tones, lime-washed', 'small dark grey tiles', 'fir boards', 'paper lattice', 'granite from the old house'],
  modelledOn: 'Generic: the plain late-Qing houses that fill the old quarters of Suzhou and the water towns, many built in the decades after 1863.',
  revisions: [
    {
      year: REBUILT_REVISION,
      note: 'Shared by several families after 1949, the house gained lean-to kitchens of brick and asbestos-cement sheet in its skywell and garden, coal stoves, washing on bamboo poles and bicycles at the door.',
    },
  ],
  lookFor: [
    { label: 'Boarded front', note: 'The street front is all fir boards, the lower ones lifted out by day for a shop or a workshop.', at: [3.0, 2.0, FRONT + 0.15] },
    { label: 'Reused bricks', note: 'Bricks of every tone, picked out of the ruins, show through where the thin whitewash has worn away.', at: [-6.0, 2.2, 8.0] },
    { label: 'Plain doorway', note: 'A timber door frame and plain doors: no granite frame and no carved gate-tower now.', at: [-1.3, 1.3, FRONT + 0.15] },
    { label: 'Vegetable garden', note: 'Where the back halls stood before 1860 the ground is dug for vegetables, among the stumps of the old walls.', at: [-1.5, 0.5, -7.5] },
  ],
  build(b) {
    const s = laneSide(b);
    const hx = bays([3.4, 4.0, 3.4]);
    const W = hx[3] - hx[0];
    const xc = -s * (6.8 - W / 2);
    const X = (x: number) => xc + x;
    const wood = b.pick([tint(P.tungOilWood, -0.12), tint(P.lacquerBrown, 0.1), tint(P.oak, -0.1)]);
    const white = b.pick([P.whitewashAged, tint(P.whitewashAged, -0.03), tint(P.whitewash, -0.05)]);
    const tile = b.pick([P.greyTile, tint(P.greyTile, 0.04)]);
    const plain = { sag: 0.35, upturn: 0.1, overhang: 0.55, ridgeEnds: 'none' as const, ridgeColor: P.greyTileLight, ridgeH: 0.32, wall: white };

    // ---- the front range: two storeys, boards across the street front
    const fc = (FRONT + FB) / 2;
    const fd = FRONT - FB;
    const f1 = 3.2;
    const eave = 6.0;
    b.box(W, 0.25, fd, P.jinshanGranite, { at: [X(0), 0, fc] });
    b.box(W, eave - 0.25, fd, white, { at: [X(0), 0.25, fc] });
    for (const x of hx) b.panel(0.2, eave - 0.25, wood, { at: [X(Math.max(hx[0] + 0.1, Math.min(hx[3] - 0.1, x))), 0.25, FRONT], facing: '+z', depth: 0.08 });
    b.panel(W, 0.22, wood, { at: [X(0), f1, FRONT], facing: '+z', depth: 0.1 });
    // ground floor: the doorway in one side bay, boards in the others
    const doorBay = s > 0 ? 0 : 2;
    for (let k = 0; k < 3; k++) {
      const a = hx[k] + 0.1;
      const c = hx[k + 1] - 0.1;
      const cx = X((a + c) / 2);
      if (k === doorBay) {
        b.panel(c - a, f1 - 0.25, tint(wood, 0.05), { at: [cx, 0.25, FRONT], facing: '+z', depth: 0.05 });
        b.panel(1.4, 2.35, tint(wood, -0.08), { at: [cx, 0.25, FRONT], facing: '+z', depth: 0.09 });
        b.panel(1.15, 2.2, tint(wood, -0.2), { at: [cx, 0.25, FRONT], facing: '+z', depth: 0.11 });
        b.panel(0.03, 2.15, 0x1a1512, { at: [cx, 0.27, FRONT], facing: '+z', depth: 0.13 });
      } else {
        boards(b, c - a, f1 - 0.25, [cx, 0.25, FRONT + 0.04], '+z', wood, 0.3);
      }
    }
    // upper floor: boards with three small lattice windows
    boards(b, W - 0.2, eave - f1 - 0.45, [X(0), f1 + 0.22, FRONT + 0.04], '+z', tint(wood, 0.04), 0.34);
    for (let k = 0; k < 3; k++) b.lattice(1.3, 1.0, tint(wood, -0.1), { at: [X((hx[k] + hx[k + 1]) / 2), f1 + 0.9, FRONT + 0.1], facing: '+z', pattern: 'grid', cells: [4, 3] });
    // the back of the front range on the skywell
    b.panel(1.2, 2.1, tint(wood, -0.1), { at: [X(0), 0.25, FB], facing: '-z', depth: 0.05 });
    for (const x of [hx[0] + 1.7, hx[3] - 1.7]) b.lattice(1.1, 1.0, wood, { at: [X(x), f1 + 1.0, FB], facing: '-z', pattern: 'grid', cells: [3, 3] });
    b.curvedRoof(W, fd, 2.0, tile, { at: [X(0), eave, fc], form: 'yingshan', ...plain });

    // ---- the skywell and the single-storey back hall
    pave(b, W - 0.4, FB - BF, P.greyBrick, [X(0), 0, (FB + BF) / 2]);
    b.sym((k) => b.box(0.3, 3.4, FB - BF, white, { at: [X(k * (W / 2 - 0.15)), 0, (FB + BF) / 2] }));
    jar(b, [X(s * 3.6), 0, (FB + BF) / 2], 0.4, tint(P.greyBrickDark, 0.05));
    const bc = (BF + BB) / 2;
    const bd = BF - BB;
    const bh = 3.8;
    b.box(W, 0.25, bd, P.jinshanGranite, { at: [X(0), 0, bc] });
    b.box(W, bh - 0.25, bd - 0.8, white, { at: [X(0), 0.25, bc - 0.4] });
    b.pillars(hx.map(X), [BF - 0.15], 0.14, bh - 0.25, wood, { at: [0, 0.25, 0], baseH: 0.12, segs: 6 });
    b.box(W, 0.24, 0.22, wood, { at: [X(0), bh - 0.24, BF - 0.15] });
    for (const x of spread(4, hx[1], hx[2])) b.lattice((hx[2] - hx[1] - 0.2) / 4, 2.6, wood, { at: [X(x), 0.25, BF - 0.8], facing: '+z', pattern: 'grid', cells: [2, 6], lower: 0.38 });
    for (const k of [0, 2]) {
      const cx = X((hx[k] + hx[k + 1]) / 2);
      b.panel(hx[k + 1] - hx[k] - 0.3, bh - 0.6, tint(wood, 0.03), { at: [cx, 0.25, BF - 0.8], facing: '+z', depth: 0.05 });
      b.lattice(1.2, 0.9, wood, { at: [cx, 1.4, BF - 0.8], facing: '+z', pattern: 'bars', cells: [6, 1] });
    }
    b.curvedRoof(W, bd, 1.7, tile, { at: [X(0), bh, bc], form: 'yingshan', ...plain });
    b.panel(1.1, 2.0, tint(wood, -0.1), { at: [X(s * 2.0), 0.25, BB], facing: '-z', depth: 0.05 });

    // ---- reused bricks showing through the worn whitewash: on the side walls and the back
    worn(b, X(-s * W / 2) - s * 0.01, s > 0 ? '-x' : '+x', [[8.0, 2.2], [12.5, 4.4], [3.0, 1.6], [13.6, 1.0]]);
    worn(b, X(s * W / 2) + s * 0.01, s > 0 ? '+x' : '-x', [[11.0, 3.4], [2.4, 2.6], [7.2, 1.2]]);

    // ---- the side passage to the garden, behind a plain gate in the street
    const sx0 = X(s * W / 2);
    const sx1 = s * 6.8;
    const sw = Math.abs(sx1 - sx0);
    const scx = (sx0 + sx1) / 2;
    pave(b, sw, FRONT - BB, tint(P.greyBrick, 0.04), [scx, 0, (FRONT + BB) / 2]);
    b.box(0.3, 3.0, FRONT - YB, white, { at: [sx1 - s * 0.15, 0, (FRONT + YB) / 2] });
    b.coping(FRONT - YB, 0.3, tile, { at: [sx1 - s * 0.15, 3.0, (FRONT + YB) / 2], rotY: Math.PI / 2, ridge: P.greyTileLight, curl: false });
    b.box(sw - 0.3, 3.0, 0.3, white, { at: [scx - s * 0.15, 0, FRONT - 0.15] });
    b.panel(1.0, 2.0, tint(wood, -0.05), { at: [scx - s * 0.15, 0, FRONT], facing: '+z', depth: 0.05 });
    worn(b, sx1 + s * 0.01, s > 0 ? '+x' : '-x', [[-4.0, 1.4], [-10.0, 2.0], [5.0, 1.0]]);

    // ---- the garden where the back halls stood: vegetables, the stumps of old walls, a well
    const far = -s * 6.8;
    b.box(0.3, 2.6, BB - YB, tint(white, -0.04), { at: [far + s * 0.15, 0, (BB + YB) / 2] });
    b.coping(BB - YB, 0.3, tile, { at: [far + s * 0.15, 2.6, (BB + YB) / 2], rotY: Math.PI / 2, ridge: P.greyTileLight, curl: false });
    vegetables(b, X(-1.4), -6.2, 6.0, 7.0);
    vegetables(b, X(-1.4), -12.2, 6.0, 3.0, 5);
    const stump = mix(P.greyBrick, P.brickRed, 0.25);
    b.box(W - 1.0, 0.6, 0.4, stump, { at: [X(0), 0, -2.0] }); // the line of the old main hall
    b.box(3.0, 1.1, 0.4, tint(stump, -0.05), { at: [X(-s * 3.4), 0, -2.0] });
    b.box(0.4, 0.5, 6.0, tint(stump, 0.04), { at: [X(s * 3.4), 0, -6.0] });
    b.box(4.0, 0.35, 0.4, stump, { at: [X(1.0), 0, -9.6] });
    for (let i = 0; i < 3; i++) b.box(0.5, 0.2, 0.5, P.jinshanGranite, { at: [X(s * 3.0 - 2.2 * i * s), 0, -9.0] }); // old column bases
    b.box(0.9, 0.55, 0.9, P.jinshanGranite, { at: [X(s * 3.8), 0, -11.8] });
    b.box(0.5, 0.02, 0.5, P.windowDark, { at: [X(s * 3.8), 0.55, -11.8], jitter: false, glow: false });
    b.tree(b.range(4.0, 5.2), { at: [X(-s * 4.4), 0, -13.0], kind: 'round', color: P.leaf });
    // the back wall on the canal, patched, with the old water gate and steps
    const gx = X(-s * 2.0);
    for (const [a, c] of [[-6.8, gx - 0.8], [gx + 0.8, 6.8]] as [number, number][]) {
      b.box(c - a, 2.6, 0.3, tint(white, -0.05), { at: [(a + c) / 2, 0, YB] });
      b.coping(c - a, 0.3, tile, { at: [(a + c) / 2, 2.6, YB], ridge: P.greyTileLight, curl: false });
    }
    b.box(1.4, 2.2, 0.08, tint(wood, -0.05), { at: [gx, 0, YB] });
    worn(b, YB - 0.16, '-z', [[3.5, 1.2], [-4.5, 1.6], [0.6, 0.9]], 'z');
    hebu(b, gx, -16, { boat: b.chance(0.4), dir: s > 0 ? 1 : -1, hood: false });

    // ---- 1956: the many families (built last)
    if (b.since(REBUILT_REVISION)) {
      const inner = W / 2 - 0.3;
      leanTo(b, { x: X(-s * (inner - 0.8)), z: (FB + BF) / 2, w: 1.6, d: 2.4, against: s > 0 ? '-x' : '+x', h: 2.6 });
      leanTo(b, { x: X(s * 2.0), z: -1.4, w: 3.0, d: 1.8, against: '+z', h: 2.6 });
      stove(b, [X(s * 1.8), 0, BF + 0.8]);
      washing(b, [X(-s * 0.5), 3.2, FB - 0.5], [X(s * (inner - 0.1)), 3.0, BF + 0.6], 4);
      washing(b, [X(-s * 4.0), 2.3, -3.6], [X(-s * 0.5), 2.3, -3.6], 3);
      bicycle(b, [scx - s * 0.15, 0, FRONT + 0.6], 0);
      bicycle(b, [X(hx[1] + 0.6), 0, FRONT + 0.55], 0.15);
    }
  },
};

/**
 * Patches of bare brick where the whitewash has worn off a wall facing `facing` at x (or z), each
 * [position along the wall, height]: courses of grey, brown and reddish bricks, reused from the ruins.
 */
function worn(b: Builder, pos: number, facing: '+x' | '-x' | '+z' | '-z', spots: [number, number][], along: 'x' | 'z' = 'x'): void {
  const tones = [tint(P.greyBrick, -0.08), mix(P.greyBrick, P.brickRed, 0.5), mix(P.greyBrick, P.brickDark, 0.4), tint(P.greyBrick, 0.06)];
  const flip = facing === '+x' || facing === '-z' ? -1 : 1; // the wall frame's x runs this way along the world axis
  const rects: [number, number, number, number][][] = tones.map(() => []);
  for (const [p, y] of spots) {
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 4; c++) {
        if ((r === 0 || r === 4) && (c === 0 || c === 3)) continue; // a ragged edge
        const u = p + (c - 1.5) * 0.27 + (r % 2) * 0.13;
        rects[(((r * 3 + c + Math.round(p * 7)) % tones.length) + tones.length) % tones.length].push([flip * u, y + r * 0.1, 0.24, 0.08]);
      }
    }
  }
  const at: [number, number, number] = along === 'x' ? [pos, 0, 0] : [0, 0, pos];
  tones.forEach((t, i) => flats(b, rects[i], t, at, facing, 0.02));
}
