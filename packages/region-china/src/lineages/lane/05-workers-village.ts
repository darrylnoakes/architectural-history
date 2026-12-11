import { P, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { bicycle, boxes, patch, plane, strokes, washing, windows, type BoxSpec, type Rect } from './shared';

/*
 * A workers' new village of the early 1950s (stands alone, 44 × 24): two three-storey brick blocks
 * under hipped roofs of red tile, set in staggered rows facing south among young plane trees, with
 * a drying yard, a notice board and bicycles. Each block has three stairs; beside each landing are
 * the kitchen and lavatory the families on that floor shared.
 */

const FH = 3.0; // floor to floor
const BASE = 0.45;
const FLOORS = 3;

interface BlockStyle {
  wall: number;
  trim: number;
  roof: number;
  frame: number;
}

/** One block in its own frame: L along X, D deep, front (with the stairs) on +Z. */
function block(b: Builder, L: number, D: number, stairs: number[], s: BlockStyle): void {
  const H = BASE + FLOORS * FH;
  const zf = D / 2;
  b.box(L, H, D, s.wall);
  b.box(L + 0.08, BASE, D + 0.08, s.trim);
  // a plain band at each floor, the eave board, the hipped roof of red tile and two chimneys
  for (let f = 1; f < FLOORS; f++) b.box(L + 0.04, 0.1, D + 0.04, mix(s.wall, s.trim, 0.5), { at: [0, BASE + f * FH - 0.1, 0] });
  b.box(L + 0.3, 0.25, D + 0.3, s.trim, { at: [0, H - 0.1, 0] });
  b.hip(L, D, 2.7, s.roof, { at: [0, H + 0.15, 0], overhang: 0.55 });
  for (const x of [-L * 0.3, L * 0.3]) b.chimney(0.6, 2.8, 0.5, tint(s.wall, -0.04), { at: [x, H + 0.6, -D * 0.18] });

  // the front: rooms between the stairs, each stair with its landing window and the shared kitchen beside it
  const rooms: Rect[] = [];
  const stairW: Rect[] = [];
  const kitchen: Rect[] = [];
  const step = 3.0;
  const nb = Math.floor((L - 1.0) / step);
  for (let k = 0; k < nb; k++) {
    const u = -L / 2 + 0.5 + (k + 0.5) * ((L - 1.0) / nb);
    if (stairs.some((x) => Math.abs(x - u) < 2.0)) continue;
    for (let f = 0; f < FLOORS; f++) rooms.push([u, BASE + f * FH + 0.85, 1.3, 1.55]);
  }
  for (const x of stairs) {
    for (let f = 0; f < FLOORS - 1; f++) stairW.push([x, BASE + (f + 1) * FH - 0.5, 0.9, 1.2]);
    for (let f = 0; f < FLOORS; f++) kitchen.push([x + 1.55, BASE + f * FH + 1.35, 0.8, 0.8]);
    // the door, its step and a flat concrete hood
    b.panel(1.1, 2.15, s.frame, { at: [x, BASE, zf], facing: '+z', depth: 0.06 });
    b.box(1.8, 0.12, 1.0, P.concreteWhite, { at: [x, BASE + 2.35, zf + 0.5] });
    b.box(1.6, BASE, 1.0, P.concrete, { at: [x, 0, zf + 0.5] });
  }
  windows(b, [0, 0, zf], '+z', rooms, { frame: s.frame, bars: [2, 3], border: 0.08, sill: s.trim });
  windows(b, [0, 0, zf], '+z', stairW, { frame: s.frame, bars: [2, 3], border: 0.07 });
  windows(b, [0, 0, zf], '+z', kitchen, { frame: s.frame, bars: [2, 2], border: 0.07, sill: s.trim });
  // the back: a window to every room, smaller ones to the kitchens
  const back: Rect[] = [];
  for (let k = 0; k < nb; k++) {
    const u = -L / 2 + 0.5 + (k + 0.5) * ((L - 1.0) / nb);
    for (let f = 0; f < FLOORS; f++) back.push([u, BASE + f * FH + 0.85, 1.2, 1.4]);
  }
  windows(b, [0, 0, -zf], '-z', back, { frame: s.frame, bars: [2, 3], border: 0.08, sill: s.trim });
  // the ends: two windows a floor
  for (const sx of [-1, 1]) {
    const ends: Rect[] = [];
    for (let f = 0; f < FLOORS; f++) for (const u of [-1.6, 1.6]) ends.push([u, BASE + f * FH + 0.85, 1.1, 1.4]);
    windows(b, [(sx * L) / 2, 0, 0], sx > 0 ? '+x' : '-x', ends, { frame: s.frame, bars: [2, 3], border: 0.08, sill: s.trim });
  }
}

export const workersVillage: BuildingDef = {
  id: 'workers-village',
  name: 'Workers’ new village',
  style: 'Early People’s Republic',
  date: 'c. 1953',
  summary:
    'Much of the first new housing the People’s Republic built was for industrial workers. In 1951 Shanghai began Caoyang New Village on farmland at the edge of the city, planned by Wang Dingzeng as a neighbourhood of low blocks among trees with a school, shops and a clinic, and in 1952 its first model workers moved in. ' +
    'Towns all over Jiangnan copied it for the workers of their mills: walk-up blocks of brick under pitched tiled roofs, in rows facing south, with lawns, plane trees and drying yards between. ' +
    'At first a family had one or two rooms and shared a kitchen and a lavatory with the other households on its landing; rent was low and the flats were allotted, not sold.',
  materials: ['brick', 'red clay tiles', 'concrete floors and door hoods', 'timber casement windows', 'plane trees'],
  lookFor: [
    { label: 'Hipped roof of red tile', note: 'The villages kept the pitched tiled roof of the old houses, but in machine-made red tiles and with no curve at all.', at: [-8.4, BASE + FLOORS * FH + 2.0, -7.45] },
    { label: 'Shared kitchen windows', note: 'The small windows beside each staircase lit the kitchen and lavatory that all the households on that landing shared.', at: [8.4 - 8.6 + 1.55, BASE + FH + 1.75, 6.6 + 3.8 + 0.1] },
    { label: 'Rows facing south', note: 'The blocks stand in staggered rows, all facing south for the winter sun, with open ground between: a plan learned from European and Soviet estates.', at: [12.0, 5.0, 6.45 + 3.8 + 0.2] },
    { label: 'Drying yard', note: 'Washing was hung on lines and bamboo poles in a shared yard: few flats had a balcony.', at: [-15.5, 2.0, 5.2] },
    { label: 'Notice board', note: 'A board for the residents’ committee: notices, newspapers and blackboard bulletins in chalk.', at: [-15.6, 2.0, 10.2] },
  ],
  modelledOn:
    'Caoyang New Village, Shanghai (planned by Wang Dingzeng, begun 1951; the first blocks, finished in 1952, were of two storeys under red-tiled roofs), in general terms; three-storey blocks like these followed in Shanghai’s workers’ villages from about 1954, as at Kongjiang New Village',
  influences: ['workers-village'],
  build(b) {
    const hero = b.variant === 0;
    const wall = hero ? P.greyBrick : b.pick([P.greyBrick, P.brickRed, mix(P.brickRed, P.brickBuff, 0.3), tint(P.greyBrick, 0.05)]);
    const s: BlockStyle = {
      wall,
      trim: mix(P.cementRender, P.white, 0.35),
      roof: b.pick([P.tileRed, tint(P.tileRed, -0.05), P.romanTile]),
      frame: b.pick([P.doorGreen, mix(P.doorGreen, P.oak, 0.4), P.oak]),
    };
    const L = 26;
    const D = 7.6;
    const A: [number, number] = [-8.4, -7.45];
    const B: [number, number] = [8.4, 6.45];

    // ---- the ground: grass between cinder paths, the paved drying yard
    patch(b, 43.8, 23.8, mix(P.grass, P.grassDry, 0.3), [0, 0], 0.02);
    patch(b, 43.8, 1.3, mix(P.gravel, P.asphalt, 0.3), [0, 11.1], 0.04);
    patch(b, L, 1.6, mix(P.gravel, P.asphalt, 0.2), [A[0], A[1] + D / 2 + 1.3], 0.04);
    patch(b, L, 1.6, mix(P.gravel, P.asphalt, 0.2), [B[0], B[1] + D / 2 + 1.3 - 0.2], 0.04);
    patch(b, 1.6, 7.2, mix(P.gravel, P.asphalt, 0.2), [-5.2, 3.0], 0.04);
    patch(b, 10.4, 9.6, mix(P.concrete, P.gravel, 0.5), [-15.6, 4.8], 0.035);

    b.group({ at: [A[0], 0, A[1]] }, () => block(b, L, D, [-8.6, 0, 8.6], s));
    b.group({ at: [B[0], 0, B[1]] }, () => block(b, L, D, [-8.6, 0, 8.6], { ...s, wall: tint(s.wall, 0.02) }));
    b.collider(L + 1.2, D + 1.2, { at: [A[0], 0, A[1]] });
    b.collider(L + 1.2, D + 1.2, { at: [B[0], 0, B[1]] });

    // ---- the drying yard: T-posts and lines hung with the day's washing
    const posts: BoxSpec[] = [];
    const lines: [number, number][] = [[-19.6, 1.6], [-19.6, 4.4], [-19.6, 7.2]];
    for (const [x, z] of lines) {
      for (const px of [x, x + 8.0]) {
        posts.push([px, 0, z, 0.1, 2.1, 0.1]);
        posts.push([px, 2.0, z, 0.1, 0.08, 0.9]);
      }
    }
    boxes(b, posts, P.concrete);
    for (const [x, z] of lines) for (const dz of [-0.38, 0.38]) washing(b, [x, 2.02, z + dz], [x + 8.0, 2.02, z + dz], 5);

    // ---- the notice board of the residents' committee
    b.group({ at: [-15.6, 0, 10.2] }, () => {
      boxes(b, [[-1.6, 0, 0, 0.12, 2.6, 0.12], [1.6, 0, 0, 0.12, 2.6, 0.12]], P.concrete);
      b.box(3.4, 1.5, 0.1, P.concreteWhite, { at: [0, 0.9, 0] });
      b.box(3.1, 1.0, 0.04, mix(P.doorGreen, P.black, 0.4), { at: [0, 1.0, 0.06] });
      b.box(3.1, 0.3, 0.04, P.sloganRed, { at: [0, 2.05, 0.06] });
      strokes(b, 2.4, 0.24, P.cladYellow, { at: [0, 2.08, 0.08], facing: '+z', n: 5, push: 0 });
      strokes(b, 2.8, 0.8, P.white, { at: [0, 1.1, 0.08], facing: '+z', n: 9, weight: 0.08, push: 0 });
      b.gable(3.7, 0.7, 0.3, P.tileRed, { at: [0, 2.45, 0], overhang: 0.08, thick: 0.08 });
    });

    // ---- young plane trees along the paths, bicycles at the doors
    const trees: [number, number, number][] = [
      [-20.0, -1.4, 6.2], [-12.0, -1.0, 7.0], [-2.0, -1.4, 6.8], [11.8, -2.0, 7.2], [19.4, -3.2, 6.4],
      [18.8, -8.5, 6.8], [10.6, -8.5, 6.4], [-20.3, 9.4, 4.8],
    ];
    for (const [x, z, h] of trees) plane(b, x, z, hero ? h : h * b.range(0.85, 1.1));
    for (const [i, x] of [-2.4, -1.6].entries()) bicycle(b, [B[0] + x, 0, B[1] + D / 2 + 1.3], 0.15 - i * 0.2, i ? P.doorGreen : P.black);
    bicycle(b, [A[0] - 8.4, 0, A[1] + D / 2 + 1.2], -0.1);
    // a standpipe with a stone sink by the yard
    b.box(1.2, 0.7, 0.6, P.concrete, { at: [-10.6, 0, 9.2] });
    b.cyl(0.04, 1.2, P.iron, { at: [-10.6, 0, 8.95], segs: 5 });
    // street lamps on concrete poles at the path ends
    for (const [x, z] of [[-6.0, 11.0], [16.5, 0.8]]) {
      b.box(0.16, 5.0, 0.16, P.concrete, { at: [x, 0, z] });
      b.box(0.06, 0.06, 0.8, P.iron, { at: [x, 4.9, z + 0.35] });
      b.sphere(0.13, P.windowLit, { at: [x, 4.75, z + 0.7], segs: 6 });
      b.light([x, 0, z + 0.7], 6, 0xffd9a0);
    }
  },
};
