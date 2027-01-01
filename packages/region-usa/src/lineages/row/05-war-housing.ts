import { P, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { DEG, boxes, patch, wallBoxes, windows, type BoxSpec, type Rect } from './shared';

const PL = 0.3;
const G1 = 2.7;
const G2 = 2.6;
const EAVE = PL + G1 + G2;

interface BlockOpts {
  wall: number;
  trim: number;
  roof: number;
  shutter: number;
  doors: number[];
  hip: boolean;
  /** Bring the end houses forward under gables of their own. */
  crossGables: boolean;
  pitch: number;
}

/**
 * A short row (or a pair) in its own frame: n houses `hw` wide along X centred on the origin, fronts
 * on z = +d / 2. Small-paned sashes with shutters, a hood over each door, slate roof, chimneys on the
 * ridge between each pair.
 */
function block(b: Builder, n: number, hw: number, d: number, o: BlockOpts): void {
  const L = n * hw;
  const zf = d / 2;
  const rise = (d / 2) * Math.tan(o.pitch * DEG);
  b.box(L, EAVE, d, o.wall);
  b.box(L + 0.05, PL, d + 0.05, o.hip ? tint(o.wall, -0.12) : tint(o.wall, -0.1));
  if (o.hip) b.hip(L, d, rise, o.roof, { at: [0, EAVE, 0], overhang: 0.35 });
  else b.gable(L, d, rise, o.roof, { at: [0, EAVE, 0], overhang: 0.3, thick: 0.1, wall: o.wall });
  const cy = o.hip ? EAVE - 0.45 : EAVE - 0.18;
  wallBoxes(b, [[0, cy, L + 0.2, 0.18, 0.14]], o.trim, [0, 0, zf], '+z');
  wallBoxes(b, [[0, cy, L + 0.2, 0.18, 0.14]], o.trim, [0, 0, -zf], '-z');
  const win = { bars: [3, 4] as [number, number], sill: o.trim, shutters: o.shutter };
  const front: Rect[] = [];
  const back: Rect[] = [];
  const stacks: BoxSpec[] = [];
  const brackets: BoxSpec[] = [];
  for (let i = 0; i < n; i++) {
    const x = -L / 2 + (i + 0.5) * hw;
    const ds = i % 2 === 0 ? 1 : -1; // doors in pairs at the shared party wall
    const end = o.crossGables && (i === 0 || i === n - 1);
    const dx = x + ds * (hw / 2 - 0.85);
    const zx = end ? zf + 0.7 : zf;
    b.panel(0.95, 2.1, o.doors[i % o.doors.length], { at: [dx, PL, zx], facing: '+z', depth: 0.06 });
    b.box(1.1, PL, 0.5, P.concrete, { at: [dx, 0, zx + 0.25] });
    // a little gabled hood on brackets over the door
    b.gable(1.4, 0.7, 0.35, o.roof, { at: [dx, PL + 2.35, zx + 0.35], overhang: 0.05, thick: 0.07, wall: o.trim });
    brackets.push([dx - 0.6, PL + 2.0, zx + 0.3, 0.08, 0.35, 0.6], [dx + 0.6, PL + 2.0, zx + 0.3, 0.08, 0.35, 0.6]);
    if (!end) {
      front.push([x - ds * 0.7, PL + 0.75, 1.0, 1.45], [x - ds * 0.7, PL + G1 + 0.5, 0.95, 1.35], [dx, PL + G1 + 0.6, 0.7, 1.0]);
    }
    back.push([-(x - ds * 0.9), PL + 0.85, 0.9, 1.2], [-(x - ds * 0.9), PL + G1 + 0.5, 0.9, 1.25], [-(dx + ds * 0.1), PL + G1 + 0.6, 0.6, 0.9]);
    b.panel(0.9, 2.05, tint(o.doors[i % o.doors.length], 0.05), { at: [dx + ds * 0.2, PL, -zf], facing: '-z', depth: 0.05 });
    if (i % 2 === 1) stacks.push([-L / 2 + i * hw, EAVE + rise - 0.4, -0.3, 0.8, 1.5, 0.6]);
  }
  windows(b, [0, 0, zf], '+z', front, win);
  windows(b, [0, 0, -zf], '-z', back, { bars: [3, 3], sill: o.trim });
  boxes(b, brackets, o.trim);
  boxes(b, stacks, tint(o.wall, -0.06));
  boxes(b, stacks.map(([x, y, z, w, h, dd]) => [x, y + h, z, w + 0.12, 0.12, dd + 0.12] as BoxSpec), tint(o.trim, -0.1));
  // end walls: a window to each floor
  for (const s of [-1, 1]) {
    windows(b, [(s * L) / 2, 0, 0], s > 0 ? '+x' : '-x', [[0, PL + 0.8, 0.9, 1.3], [0, PL + G1 + 0.5, 0.9, 1.25]], { bars: [3, 3], sill: o.trim });
  }
  if (o.crossGables) {
    // the end houses step forward under front-facing gables: the cottage-group look of the garden suburb
    for (const s of [-1, 1]) {
      const x = s * (L / 2 - hw / 2);
      const gd = 0.7;
      b.box(hw, EAVE, gd, o.wall, { at: [x, 0, zf + gd / 2] });
      b.box(hw + 0.05, PL, gd + 0.05, tint(o.wall, -0.1), { at: [x, 0, zf + gd / 2] });
      const gr = Math.min((hw / 2) * Math.tan(48 * DEG), rise - 0.12);
      const run = gd + d / 2;
      b.gable(hw, run, gr, o.roof, { at: [x, EAVE, zf + gd - run / 2], ridge: 'z', overhang: 0.3, thick: 0.1, wall: o.wall });
      windows(b, [x, 0, zf + gd], '+z', [[-s * 0.75, PL + 0.75, 1.3, 1.45], [-s * 0.75, PL + G1 + 0.5, 1.1, 1.35], [0, EAVE + 0.3, 0.6, 0.8]], { bars: [4, 4], sill: o.trim, shutters: o.shutter });
    }
  }
}

export const warHousing: BuildingDef = {
  id: 'war-housing',
  name: 'War workers’ housing',
  style: 'Colonial Revival garden suburb',
  date: 'c. 1918',
  summary:
    'In 1918 the steel works was making guns and shells for the war, and there was nowhere left for new workers to live. For the first time the federal government built houses itself, through the United States Housing Corporation and the Shipping Board’s Emergency Fleet Corporation, and their architects borrowed the planning of the English garden suburb. ' +
    'Instead of a straight row on a grid, short rows and pairs are grouped round a green, the end houses brought forward under gables, with gardens, trees and paths. ' +
    'The houses are in a plain Colonial Revival manner, brick or stucco with slate roofs, small-paned sash windows and shutters, and each was built with a bathroom, running water and electric light. The war ended before most such projects were finished, and the government sold off what it had built.',
  materials: ['brick', 'stucco', 'slate', 'painted wood sashes and shutters', 'concrete paths'],
  modelledOn: 'Pembroke Village, Bethlehem (planned and begun 1918 by the United States Housing Corporation; architect Milton B. Medary, landscape architect Thomas W. Sears; only a few houses were under way at the armistice and it was finished by others), in general terms; also Yorkship Village, Camden (Electus D. Litchfield, 1918, for the Emergency Fleet Corporation)',
  lookFor: [
    { label: 'Houses round a green', note: 'The rows face a shared lawn rather than the street, as in the English garden suburbs the planners admired.', at: [0, 0.4, 2.5] },
    { label: 'Cross gables', note: 'The end houses of the row step forward under gables of their own, breaking the long front into a picturesque group.', at: [-7.2, EAVE + 1.4, -1.0] },
    { label: 'Small-paned sashes', note: 'Six-over-six and eight-over-eight windows with shutters: the Colonial Revival look, modest and reassuring.', at: [-2.4, PL + G1 + 1.3, -1.6] },
    { label: 'Slate roof', note: 'Slate from the quarries of the county gave the government houses a lasting roof.', at: [3.0, EAVE + 2.65, -4.7] },
    { label: 'Stucco pair', note: 'Pairs of houses in pale stucco flank the entrance to the green, like lodges.', at: [-7.0, 2.5, 4.0] },
  ],
  influences: ['garden-suburb'],
  build(b) {
    const hero = b.variant === 0;
    const brick = b.pick([P.brickRed, mix(P.brickRed, P.brickDark, 0.35), tint(P.brickRed, -0.04)]);
    const stucco = b.pick([P.stucco, mix(P.stucco, P.ochreWash, 0.2), P.pebbledash]);
    const slate = b.pick([P.slate, P.slateBlue]);
    const trim = P.white;
    const shutter = b.pick([P.shutterGreen, P.doorBlack, tint(P.shutterGreen, 0.08)]);
    const doorSet = [P.doorGreen, P.doorRed, P.doorBlue, P.oak, P.doorBlack];
    const doors = [0, 1, 2, 3].map(() => b.pick(doorSet));
    const backBrick = hero || b.chance(0.6);

    // the green, its paths and the sidewalk
    patch(b, 25.6, 15.6, P.grass, [0, 0], 0.03);
    patch(b, 25.6, 1.4, P.concrete, [0, 7.2], 0.07);
    patch(b, 1.4, 7.6, P.concreteWhite, [0, 2.8], 0.05);
    patch(b, 15.0, 1.2, P.concreteWhite, [0, -0.9], 0.05);
    for (const s of [-1, 1]) patch(b, 1.2, 8.0, P.concreteWhite, [s * 6.9, 3.3], 0.05);

    // the row across the back of the green
    const RD = 6.0;
    const hw = 4.8;
    b.group({ at: [0, 0, -7.7 + RD / 2] }, () =>
      block(b, 4, hw, RD, { wall: backBrick ? brick : stucco, trim, roof: slate, shutter, doors, hip: false, crossGables: true, pitch: 40 }),
    );
    b.collider(4 * hw, RD + 0.7, { at: [0, 0, -7.7 + RD / 2 + 0.35] });

    // a pair of houses either side of the green, facing across it, their hipped ends on the street
    const SD = 5.2;
    const sw = 4.0;
    for (const s of [-1, 1] as const) {
      const x = s * (12.4 - SD / 2);
      const zc = 3.6;
      b.group({ at: [x, 0, zc], rotY: -s * (Math.PI / 2) }, () =>
        block(b, 2, sw, SD, { wall: backBrick ? stucco : brick, trim, roof: tint(slate, 0.03), shutter, doors: [doors[(s + 2) % 4], doors[(s + 3) % 4]], hip: true, crossGables: false, pitch: 32 }),
      );
      b.collider(SD, 2 * sw, { at: [x, 0, zc] });
      // a low hedge along the street end of each front garden
      b.lasting(() => {
        b.box(4.4, 0.8, 0.5, P.hedge, { at: [s * 4.6, 0, 6.2] });
      });
    }
    // young trees on the green and a bench
    b.tree(b.range(4.5, 5.5), { kind: 'round', at: [-3.6, 0, 3.4], color: P.leaf });
    b.tree(b.range(4.0, 5.0), { kind: 'round', at: [3.8, 0, 1.8], color: tint(P.leaf, 0.03) });
    b.loose(() => {
      b.box(1.6, 0.45, 0.45, P.oak, { at: [2.0, 0, 4.6] });
    });
  },
};
