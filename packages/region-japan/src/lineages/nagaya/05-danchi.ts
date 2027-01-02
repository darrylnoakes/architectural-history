import { P, car, lamp, mix, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { bicycle, boxes, numeral, patch, quad, slope, soup, wallRects, washing, windows, type BoxSpec, type Rect } from './shared';

/*
 * A small estate of concrete flats (stands alone, 60 × 44, road at +Z): two slabs of four storeys with
 * three stairs each, facing south one behind the other, and a five-storey star house, Y in plan, with
 * one flat in each arm. One flat is drawn and repeated; every kind of part is one mesh.
 */

const FH = 2.65;
const BASE = 0.5;
const FLOORS = 4;
const FLAT = 6.2; // width of one flat
const STAIRS = 3; // each serves a flat to either side
const L = STAIRS * 2 * FLAT;
const D = 7.4;
const H = BASE + FLOORS * FH;
const BAL = 1.15;
const SX = -9.6; // both slabs are centred here
const AZ = 10.2; // the front slab
const BZ = -10.6; // the back slab
const STAR: Vec3 = [22.2, 0, 6.5];
const TURN = -Math.PI / 2; // one arm towards the slabs, the entrance towards the street
const REPAINT = 1990;
const SHRINK = 2018;

/** x of the stair and of the two flats at each stair. */
const stairX = Array.from({ length: STAIRS }, (_, i) => -L / 2 + (2 * i + 1) * FLAT);
const flatX = stairX.flatMap((x) => [x - FLAT / 2, x + FLAT / 2]);

interface Paint {
  wall: number;
  low: number;
  mark: number;
}

function slab(b: Builder, num: number, c: Paint): void {
  const zf = D / 2;
  b.box(L, H, D, c.wall, { jitter: false });
  b.box(L + 0.06, BASE + 0.05, D + 0.06, P.concreteDark, { jitter: false });
  // the slab edges read as thin lines; a parapet with a coping round the flat roof
  boxes(b, Array.from({ length: FLOORS - 1 }, (_, f): BoxSpec => [0, BASE + (f + 1) * FH - 0.09, 0, L + 0.06, 0.12, D + 0.06]), tint(c.wall, -0.05));
  b.box(L + 0.3, 0.28, D + 0.3, tint(c.wall, 0.02), { at: [0, H - 0.05, 0], jitter: false });
  b.box(L - 0.3, 0.02, D - 0.3, P.concreteDark, { at: [0, H + 0.23, 0], jitter: false });

  // ---- the sunny side: to each flat a balcony with glazed doors behind, and a second window
  const doors: Rect[] = [], wins: Rect[] = [];
  const floors: BoxSpec[] = [], rail: BoxSpec[] = [];
  const screens: number[] = [];
  const bars: Rect[] = [];
  flatX.forEach((x, i) => {
    const m = i % 2 ? 1 : -1; // mirrored about the stair
    const bx = x + m * 0.85;
    for (let f = 0; f < FLOORS; f++) {
      const y = BASE + f * FH;
      doors.push([bx - 0.95, y + 0.12, 1.65, 1.95], [bx + 0.95, y + 0.12, 1.65, 1.95]);
      wins.push([x - m * 2.1, y + 0.85, 1.5, 1.25]);
      floors.push([bx, y - 0.1, zf + BAL / 2, 4.1, 0.14, BAL]);
      rail.push([bx, y + 1.02, zf + BAL - 0.04, 4.1, 0.06, 0.07]);
      // the ends are solid screens, one sheet each
      for (const s of [-2.02, 2.02]) quad(screens, [bx + s, y, zf], [bx + s, y, zf + BAL], [bx + s, y + 1.04, zf + BAL], [bx + s, y + 1.04, zf]);
      for (let k = 0; k <= 8; k++) bars.push([bx - 2.0 + k * 0.5, y + 0.04, 0.045, 1.0]);
    }
  });
  windows(b, [0, 0, zf], '+z', doors, { frame: P.giyofuWhite, bars: [2, 1], border: 0.06 });
  windows(b, [0, 0, zf], '+z', wins, { frame: P.giyofuWhite, bars: [2, 1], border: 0.06 });
  boxes(b, floors, tint(c.wall, -0.04), { bottom: true });
  soup(b, screens, c.low);
  boxes(b, rail, P.steel);
  wallRects(b, bars, P.steel, [0, 0, zf + BAL - 0.04], '+z', 0);

  // ---- the north side: the stairs, lit through pierced concrete blocks, and the kitchens
  const kit: Rect[] = [], bath: Rect[] = [], holes: Rect[] = [];
  const shafts: BoxSpec[] = [], hoods: BoxSpec[] = [], steps: BoxSpec[] = [];
  for (const x of stairX) {
    shafts.push([x, 0, -zf - 0.25, 2.5, H + 0.05, 0.5]);
    for (let f = 0; f < FLOORS; f++) {
      const y = BASE + f * FH;
      for (const s of [-1, 1]) {
        kit.push([-(x + s * 2.6), y + 1.0, 1.7, 1.05]);
        bath.push([-(x + s * 4.6), y + 1.35, 0.7, 0.6]);
      }
      if (f > 0) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) holes.push([-x - 0.55 + i * 0.55, y - 1.0 + j * 0.48, 0.38, 0.34]);
    }
    hoods.push([x, 2.75, -zf - 1.0, 2.6, 0.14, 1.6]);
    steps.push([x, 0, -zf - 1.0, 2.2, 0.17, 1.2], [x, 0, -zf - 0.75, 2.2, 0.34, 0.7]);
  }
  boxes(b, shafts, c.low);
  boxes(b, hoods, P.concreteWhite, { bottom: true });
  boxes(b, steps, P.concrete);
  wallRects(b, stairX.map((x): Rect => [-x, 0.35, 1.5, 2.25]), P.black, [0, 0, -zf - 0.5], '-z', 0.02);
  wallRects(b, holes, P.windowDark, [0, 0, -zf - 0.5], '-z', 0.02);
  windows(b, [0, 0, -zf], '-z', kit, { frame: P.giyofuWhite, bars: [2, 1], border: 0.06 });
  wallRects(b, bath, P.windowDark, [0, 0, -zf], '-z', 0.03);
  // rainwater pipes between the stairs, and letter boxes in each entrance
  boxes(b, flatX.map((x, i): BoxSpec => [x + (i % 2 ? 1 : -1) * 2.95, 0, -zf - 0.07, 0.12, H, 0.12]), P.concrete);
  wallRects(b, stairX.map((x): Rect => [-x + 0.95, 1.1, 0.35, 0.9]), P.steel, [0, 0, -zf - 0.5], '-z', 0.04);

  // ---- the number, on both gable ends
  for (const f of ['+x', '-x'] as const) numeral(b, num, 2.3, c.mark, [f === '+x' ? L / 2 : -L / 2, H - 3.5, 0], f, 0.05);
}

const SF = 5; // storeys of the star house
const SH = BASE + SF * FH;

function star(b: Builder, c: Paint): void {
  const W = 6.3, R0 = 1.8, R1 = 8.4;
  const len = R1 - R0;
  // the stair in the middle, a hexagon with its flat sides between the arms
  b.cyl(3.0, SH + 1.9, c.low, { segs: 6, rotY: 0, jitter: false });
  b.cyl(3.25, 0.18, P.concreteWhite, { at: [0, SH + 1.9, 0], segs: 6, jitter: false });
  for (let k = 0; k < 3; k++) {
    b.group({ rotY: (k * Math.PI * 2) / 3 }, () => {
      const zc = R0 + len / 2;
      b.box(W, SH, len, c.wall, { at: [0, 0, zc], jitter: false });
      b.box(W + 0.06, BASE + 0.05, len + 0.06, P.concreteDark, { at: [0, 0, zc], jitter: false });
      b.box(W + 0.26, 0.28, len + 0.2, tint(c.wall, 0.02), { at: [0, SH - 0.05, zc], jitter: false });
      const end: Rect[] = [], left: Rect[] = [], right: Rect[] = [], bars: Rect[] = [];
      const floors: BoxSpec[] = [], rail: BoxSpec[] = [], edge: BoxSpec[] = [];
      for (let f = 0; f < SF; f++) {
        const y = BASE + f * FH;
        end.push([-1.3, y + 0.12, 1.7, 1.95], [1.3, y + 0.12, 1.7, 1.95]);
        left.push([1.9 - zc, y + 0.9, 0.8, 1.1], [zc + 1.2 - zc, y + 0.85, 1.7, 1.25]);
        // (the top window makes way for the number on the arm nearest the road)
        if (k || f < SF - 1) right.push([-1.2, y + 0.85, 1.7, 1.25]);
        right.push([1.7, y + 1.1, 0.9, 0.9]);
        floors.push([0, y - 0.1, R1 + 0.5, 5.2, 0.14, 1.0]);
        rail.push([0, y + 1.0, R1 + 0.96, 5.2, 0.06, 0.07], [-2.57, y + 0.5, R1 + 0.5, 0.05, 0.55, 1.0], [2.57, y + 0.5, R1 + 0.5, 0.05, 0.55, 1.0]);
        for (let i = 0; i <= 9; i++) bars.push([-2.52 + i * 0.56, y + 0.06, 0.04, 0.95]);
        if (f) edge.push([0, y - 0.09, zc, W + 0.06, 0.12, len + 0.06]);
      }
      const o = { frame: P.giyofuWhite, bars: [2, 1] as [number, number], border: 0.06 };
      windows(b, [0, 0, R1], '+z', end, { ...o, bars: [2, 2] });
      windows(b, [-W / 2, 0, zc], '-x', left, o);
      windows(b, [W / 2, 0, zc], '+x', right, o);
      boxes(b, edge, tint(c.wall, -0.05));
      boxes(b, floors, tint(c.wall, -0.04), { bottom: true });
      boxes(b, rail, P.steel);
      wallRects(b, bars, P.steel, [0, 0, R1 + 0.96], '+z', 0);
    });
  }
  // stair windows and the door, in the angles between the arms
  for (let k = 0; k < 3; k++) {
    const a = (k * Math.PI * 2) / 3 + Math.PI / 3;
    const at: Vec3 = [Math.sin(a) * 3.0, 0, Math.cos(a) * 3.0];
    if (k === 0) continue;
    wallRects(b, Array.from({ length: SF }, (_, f): Rect => [0, BASE + f * FH + 1.6, 0.8, 1.2]), P.windowDark, at, a, 0.1);
  }
  // the entrance faces the road side, in the angle between two arms
  const a = Math.PI / 3;
  b.group({ rotY: a }, () => {
    b.box(1.7, SH + 0.6, 0.7, c.low, { at: [0, 0, 3.6], jitter: false });
    b.panel(1.3, 2.1, P.black, { at: [0, 0.2, 3.95], facing: '+z', depth: 0.03 });
    b.box(2.4, 0.14, 1.5, P.concreteWhite, { at: [0, 2.55, 4.4] });
    wallRects(b, Array.from({ length: SF - 1 }, (_, f): Rect => [0, BASE + (f + 1) * FH + 0.3, 0.9, 1.3]), P.windowDark, [0, 0, 3.95], '+z', 0.02);
  });
  // its number, on the side of the arm that faces the road
  b.group({ rotY: 0 }, () => numeral(b, 3, 2.3, c.mark, [W / 2, SH - 2.75, 6.3], '+x', 0.06));
}

export const danchi: BuildingDef = {
  id: 'danchi',
  name: 'Danchi estate',
  style: 'Post-war modern, public housing',
  date: 'c. 1958',
  summary:
    'After the war the country was short of millions of homes, and from the 1950s blocks of concrete flats went up on paddies at the edge of town. The Japan Housing Corporation, founded in 1955, set the pattern, and prefectures, cities and factories built the same standard types. ' +
    'An estate is called a danchi (団地). The flats here are of the kind known as 2DK: two mat rooms and a dining-kitchen, about 40 m² in all, with a table instead of a low tray, a steel sink, a flush lavatory, a bath of one’s own and a door that locks. ' +
    'Two flats share each landing, so every flat has windows on both sides. Tenants were chosen by lottery, and a young family with a danchi flat was envied. ' +
    'This is a typical estate, not a record of one in Shiga.',
  materials: ['reinforced concrete', 'cement paint', 'steel railings and window frames', 'asphalt roof', 'pierced concrete blocks'],
  lookFor: [
    { label: 'Futons on the rail', note: 'Bedding is aired on the balconies on any dry morning, so all the balconies face south; the kitchens and stairs are on the cold side.', at: [-18.0, 7.0, AZ + D / 2 + BAL + 0.2] },
    { label: 'Painted block number', note: 'The blocks are all alike, so each has a large number on its gable end for postmen, visitors and children.', at: [SX + L / 2 + 0.2, H - 2.3, AZ] },
    { label: 'Star house', note: 'Three flats to a floor round one stair, Y in plan. It gave every flat windows on three sides and broke the monotony of the slabs, but cost more, and the Corporation stopped building it in the mid-1960s.', at: [18.6, 12.2, 9.9] },
    { label: 'Stair entries', note: 'There is no corridor and no lift: each stair serves eight flats, and its landings are lit through pierced blocks.', at: [SX, 2.0, BZ - D / 2 - 1.2] },
    { label: 'Water tower', note: 'It gave the upper floors pressure from the estate’s own supply, and was visible across the paddies.', at: [21.0, 15.5, -14.5] },
  ],
  modelledOn: 'Standard types of the Japan Housing Corporation; its first estate to let, Kanaoka at Sakai (1956), mixed slabs and star houses of 2DK flats',
  influences: ['danchi-2dk'],
  revisions: [
    { year: REPAINT, note: 'About 1990 the estate was repaired and repainted in two colours. Aluminium windows had replaced the steel ones, and most families now had a car, so part of the lawns became parking.' },
    { year: SHRINK, note: 'By 2018 about half the flats stood empty, their shutters closed, and most of the tenants were elderly. One slab was given lifts, a tower to each stair; there were few children left to use the sandpit.' },
  ],
  build(b) {
    const painted = b.since(REPAINT);
    const late = b.since(SHRINK);
    const cA: Paint = painted
      ? { wall: P.danchiCream, low: mix(P.brickBuff, P.pinkWash, 0.5), mark: P.brickDark }
      : { wall: mix(P.concreteWhite, P.danchiCream, 0.4), low: P.concrete, mark: P.doorBlue };

    // ---- the ground: lawns, the asphalt road in from the street, paths to the stairs
    patch(b, -29.8, 29.8, -21.8, 21.8, painted ? mix(P.grass, P.grassDry, 0.5) : P.grass, 0.02);
    const road = mix(P.tarmac, P.concrete, 0.25);
    patch(b, -29.8, 12.6, -1.2, 2.6, road, 0.045);
    patch(b, 9.6, 12.6, -20.0, 21.8, road, 0.04);
    patch(b, -29.8, 12.6, -20.2, -17.6, road, 0.045);
    for (const x of stairX) {
      patch(b, SX + x - 1.0, SX + x + 1.0, 2.6, AZ - D / 2, P.concrete, 0.05);
      patch(b, SX + x - 1.0, SX + x + 1.0, -17.6, BZ - D / 2, P.concrete, 0.05);
    }
    patch(b, 12.6, 20.2, 11.2, 12.5, P.concrete, 0.035);

    b.group({ at: [SX, 0, AZ] }, () => slab(b, 1, cA));
    b.group({ at: [SX, 0, BZ] }, () => slab(b, 2, cA));
    b.group({ at: STAR, rotY: TURN }, () => star(b, cA));

    // ---- the water tower: a tank on four concrete legs
    const [wx, wz] = [21, -14.5];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.beam([wx + sx * 1.9, 0, wz + sz * 1.9], [wx + sx * 1.35, 12.5, wz + sz * 1.35], 0.42, 0.42, P.concrete, { jitter: false });
    for (const y of [4.2, 8.4]) boxes(b, [[wx, y, wz - 1.65, 3.4, 0.3, 0.25], [wx, y, wz + 1.65, 3.4, 0.3, 0.25], [wx - 1.65, y, wz, 0.25, 0.3, 3.4], [wx + 1.65, y, wz, 0.25, 0.3, 3.4]], P.concrete);
    b.cyl(2.3, 3.6, P.concreteWhite, { at: [wx, 12.4, wz], segs: 12, jitter: false });
    b.cone(2.45, 0.8, P.concreteWhite, { at: [wx, 16.0, wz], segs: 12, jitter: false });
    b.beam([wx + 2.0, 0, wz], [wx + 1.9, 12.5, wz], 0.3, 0.06, P.steel, { jitter: false });
    b.box(4.4, 2.4, 3.0, P.concreteWhite, { at: [wx + 4.4, 0, wz + 1.0] });

    // ---- the playground: sandpit, slide, swings
    const [px, pz] = [18.6, -7.2];
    patch(b, px - 3.8, px + 8.6, pz - 2.7, pz + 2.7, P.sand, 0.05);
    boxes(b, [[px - 1.6, 0, pz - 1.7, 3.8, 0.28, 0.25], [px - 1.6, 0, pz + 1.7, 3.8, 0.28, 0.25], [px - 3.4, 0, pz, 0.25, 0.28, 3.4], [px + 0.2, 0, pz, 0.25, 0.28, 3.4]], P.concreteWhite);
    b.beam([px + 2.0, 1.75, pz + 0.2], [px + 4.6, 0.2, pz + 0.2], 0.55, 0.08, P.steel, { jitter: false });
    b.beam([px + 1.3, 0, pz + 0.2], [px + 2.0, 1.75, pz + 0.2], 0.5, 0.08, P.cladRed, { jitter: false });
    boxes(b, [[px + 2.0, 0, pz + 0.45, 0.08, 2.4, 0.08], [px + 2.0, 0, pz - 0.05, 0.08, 2.4, 0.08], [px + 6.6, 2.1, pz, 2.6, 0.08, 0.08], [px + 6.0, 0.45, pz, 0.45, 0.05, 0.2], [px + 7.2, 0.45, pz, 0.45, 0.05, 0.2]], P.totanBlue);
    for (const x of [px + 5.3, px + 7.9]) for (const s of [-1, 1]) b.beam([x, 0, pz + s * 0.8], [x, 2.14, pz], 0.08, 0.08, P.totanBlue, { jitter: false });
    boxes(b, [px + 5.8, px + 6.2, px + 7.0, px + 7.4].map((x) => [x, 0.5, pz, 0.025, 1.6, 0.025]), P.steel);

    // ---- bicycle sheds between the road and the stairs
    for (const [x, z] of [[SX - 6.2, 4.7], [SX + 6.2, 4.7]]) {
      slope(b, x - 2.6, x + 2.6, z + 0.9, 2.15, z - 0.9, 1.85, P.totanBlue, { thick: 0.05, lines: 0.65 });
      boxes(b, [-2.4, 0, 2.4].map((u): BoxSpec => [x + u, 0, z + 0.75, 0.09, 2.15, 0.09]), P.steel);
      for (let i = 0; i < 2; i++) bicycle(b, [x - 1.6 + i * 1.3, 0, z], Math.PI / 2, i ? P.doorGreen : P.black);
    }
    // young trees that have grown by the time the flats are old
    const g = painted ? 1.75 : 1;
    for (const [x, z, h] of [[-27, 17.6, 3.4], [-4, 17.8, 3.3], [7.5, 18.2, 3.1], [-24, -3.8, 3.2], [3.5, -3.9, 3.0], [28.0, 19.6, 3.4], [16.6, 17.4, 3.0], [28.0, 6.5, 3.0]]) {
      b.group({ at: [x, 0, z] }, () => {
        b.lasting(() => {
          b.cyl(0.05 * h * g, 0.5 * h * g, P.bark, { segs: 5, jitter: false });
          b.blob(0.32 * h * g, P.leaf, { at: [0, 0.68 * h * g, 0], jitter: false });
        });
      });
    }
    lamp(b, 'modern', [14.9, 0, 15.2], -Math.PI / 2);
    lamp(b, 'modern', [-20.4, 0, 3.4], Math.PI);

    // ---- what changes with the years: bedding and washing on the rails, aerials, cars, shutters, lifts
    const futons: BoxSpec[][] = [[], [], []];
    const shut: Rect[][] = [[], []];
    for (const [s, z] of [AZ, BZ].entries()) {
      flatX.forEach((x, i) => {
        const m = i % 2 ? 1 : -1;
        const bx = x + m * 0.85;
        for (let f = 0; f < FLOORS; f++) {
          const k = (i * 7 + f * 5 + s * 3) % 12;
          const empty = late && (i * 5 + f * 3 + s) % 2 === 0;
          if (empty) {
            shut[s].push([bx, BASE + f * FH + 0.12, 3.6, 1.95], [x - m * 2.1, BASE + f * FH + 0.85, 1.5, 1.25]);
            continue;
          }
          if (late ? k > 3 : k > 7) continue;
          const y = BASE + f * FH;
          for (let q = 0; q < 1 + (k % 3); q++) futons[(k + q) % 3].push([SX + bx - 1.2 + q * 1.15, y + 0.3, z + D / 2 + BAL + 0.03, 0.95, 0.84, 0.16]);
        }
      });
    }
    b.loose(() => {
      boxes(b, futons[0], P.white);
      boxes(b, futons[1], P.pinkWash);
      boxes(b, futons[2], mix(P.totanBlue, P.white, 0.45));
    });
    if (!late) for (const [x, y, z] of [[SX - 14.6, 1, AZ], [SX + 11, 2, AZ], [SX - 2.2, 3, BZ]] as Vec3[]) washing(b, [x - 1.6, BASE + y * FH + 2.0, z + D / 2 + 0.7], [x + 1.6, BASE + y * FH + 2.0, z + D / 2 + 0.7], 4);
    if (!painted) {
      // an aerial to a stair, and one small car in the whole estate
      const poles: BoxSpec[] = [];
      for (const z of [AZ, BZ]) for (const x of stairX) poles.push([SX + x, H + 0.2, z, 0.05, 2.0, 0.05], [SX + x, H + 2.1, z, 1.2, 0.04, 0.04], [SX + x, H + 1.8, z, 0.8, 0.04, 0.04]);
      boxes(b, poles, P.steel);
      car(b, 'sixties', P.totanBlue, [11.2, 0.05, 6.4], 0);
    } else {
      patch(b, -28, 8, -5.6, -1.2, mix(P.tarmac, P.concrete, 0.4), 0.035);
      const lines: number[] = [];
      for (let i = 0; i <= 13; i++) quad(lines, [-28 + i * 2.7, 0.05, -5.5], [-27.9 + i * 2.7, 0.05, -5.5], [-27.9 + i * 2.7, 0.05, -1.4], [-28 + i * 2.7, 0.05, -1.4]);
      soup(b, lines, P.white);
      const cols = [P.white, P.cladGrey, P.cladRed, P.white, P.doorBlue];
      (late ? [1, 8] : [1, 3, 4, 8, 11]).forEach((k, i) => car(b, 'modern', cols[i], [-26.6 + k * 2.7, 0.02, -3.4], 0));
    }
    if (late) {
      [AZ, BZ].forEach((z, s) => wallRects(b, shut[s], P.sidingGrey, [SX, 0, z + D / 2], '+z', 0.09));
      // a lift tower to each stair of the back slab, joined to its landings by short bridges
      for (const x of stairX) {
        const lx = SX + x + 2.2, lz = BZ - D / 2 - 1.75;
        b.box(2.0, H + 1.6, 2.0, P.sidingGrey, { at: [lx, 0, lz], jitter: false });
        b.box(2.2, 0.15, 2.2, P.cladGrey, { at: [lx, H + 1.6, lz], jitter: false });
        wallRects(b, [[0, 2.6, 0.9, H - 2.2]], P.glass, [lx, 0, lz - 1.0], '-z', 0.03, { mat: 'glass' });
        wallRects(b, [[0, 0.1, 1.0, 2.1]], P.stainless, [lx, 0, lz - 1.0], '-z', 0.03);
        boxes(b, [1, 2, 3].map((f): BoxSpec => [SX + x + 0.4, BASE + f * FH - 0.1, lz + 0.4, 1.7, 1.15, 1.3]), P.sidingBeige, { bottom: true });
      }
      // weeds in the sandpit
      for (const [x, z, r] of [[px - 2.5, pz - 0.8, 0.4], [px - 1.0, pz + 0.9, 0.5], [px - 0.6, pz - 1.1, 0.35], [px + 3.4, pz - 1.6, 0.45]]) b.blob(r, P.grassDry, { at: [x, 0.2, z], detail: 0, stretch: [1.2, 0.8, 1.2], jitter: false });
    }

    for (const z of [AZ, BZ]) b.collider(L, D + 1.0, { at: [SX, 0, z] });
    for (let k = 0; k < 3; k++) {
      const a = TURN + (k * Math.PI * 2) / 3;
      b.collider(6.3, 9.4, { at: [STAR[0] + Math.sin(a) * 4.7, 0, STAR[2] + Math.cos(a) * 4.7], rotY: a });
    }
    b.collider(4, 4, { at: [wx, 0, wz] });
    b.collider(4.4, 3, { at: [wx + 4.4, 0, wz + 1] });
  },
};
