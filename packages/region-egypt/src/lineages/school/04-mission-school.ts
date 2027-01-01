import { P, datePalm, mix, tint, type BuildingDef, type Builder } from '@ah/kit';
import { Q, SHADE, bx, flag, flats, floors, gum, parapet, solid, wall, windows, type Rect, type Side } from './shared';

/*
 * Stands alone on 40 x 34 m, the verandas and the gate at +Z. The long classroom block with the chapel
 * wing on its right; the wing on the left comes in 1930.
 */
const X0 = -11, X1 = 9, ZB = -8, ZF = 1, V = 3.5; // main block and the front line of its verandas
const B = 0.5, S1 = 4.8, S2 = 8.9; // ground floor, first floor, roof
const CX0 = 9, CX1 = 17, CZ0 = -8, CZ1 = 8; // chapel
const WX0 = -18.4, WZ1 = 7; // the wing of 1930

export const missionSchool: BuildingDef = {
  id: 'mission-school',
  name: 'Mission school',
  style: 'Late Victorian, adapted to the heat',
  date: 'c. 1890',
  summary:
    'A boarding and day school run by foreign missionaries, in red brick with iron verandas, a chapel and a bell. Fired brick had long been kept for baths, minarets and the houses of the rich; now it becomes the mark of a modern public building, together with glass windows, iron posts and pine boards shipped from abroad. ' +
    'American Presbyterians worked in Upper Egypt from 1865, when John Hogg, a Scot in their service, opened a school at Asyut that grew into Asyut College; from the middle of the 1880s they also had a missionary living at Luxor. Most pupils were Copts, with some Muslims, and girls’ schools were a large part of the work. Catholic orders taught in the region as well. ' +
    'The lessons were in Arabic and English, with Bible classes, and many pupils went on to be clerks, teachers and doctors.',
  materials: ['fired brick', 'stone sills', 'cast iron', 'imported pine', 'glass', 'sheet iron (chapel roof)'],
  modelledOn: 'No one school. The type follows the American mission’s buildings in Upper Egypt, of which Asyut College, with its much larger campus, is the best known; this is the size of a district town’s school.',
  lookFor: [
    { label: 'Verandas on iron posts', note: 'A shaded gallery on each floor keeps the sun off the walls and is also the corridor: every classroom opens straight on to it.', at: [-5, 5.7, 3.7] },
    { label: 'Belfry', note: 'A bell in a small brick arch on the roof rings the hours of lessons and prayers. The day in town had been told by the sun and the call to prayer.', at: [-1, 11.6, 0.6] },
    { label: 'Chapel with pointed windows', note: 'The narrow pointed windows (lancets) copy English and American churches of the time, not the Coptic churches of Egypt, which hide behind blank walls.', at: [13, 4.4, 8.2] },
    { label: 'Segmental brick arches', note: 'Every window has a shallow arch of bricks over it and a stone sill under it, and wooden shutters to close at noon.', at: [-8.6, 3.6, -8.2] },
    { label: 'Eucalyptus trees', note: 'A tree from Australia that grows fast on canal water. It was planted along roads and round new buildings all over Egypt in these years.', at: [-15.5, 8, 11] },
  ],
  revisions: [
    { year: 1930, note: 'In 1930 a third wing with a science room and dormitories is added on the left, with electric light.' },
    { year: 1958, note: 'In 1958, after the Suez war, a new law puts private schools under closer inspection by the ministry. The school stays open with an Egyptian head, and a plain new sign stands at the gate.' },
  ],
  build(b) {
    const red = b.pick([mixBrick(0), mixBrick(0.03), mixBrick(-0.03)]), stone = P.thebanLimestone, iron = P.castIron;
    const frame = P.stuccoIvory, green = P.shutterGreenNile;
    const late = b.since(1930), state = b.since(1958);

    // ---- ground: swept earth, gravel paths, watered beds
    floors(b, [[-19.6, 19.6, -16.6, 16.6]], 0.03, tint(P.desertSand, -0.03));
    floors(b, [[-2.4, 0.4, V, 16.4], [-10, 16, 9.4, 11]], 0.05, P.gravel);
    floors(b, [[-9.5, -3.4, 11.8, 15.6], [1.4, 9.4, 11.8, 15.6]], 0.06, P.berseemGreen);

    // ---- the classroom block
    bx(b, X0 - 0.15, X1, 0, B, ZB - 0.15, V + 0.1, stone, Q);
    bx(b, X0, X1, B, S2, ZB, ZF, red, Q);
    solid(b, X0, X1, ZB, ZF);
    b.deck(X1 - X0, V - ZF, B, { at: [(X0 + X1) / 2, 0, (ZF + V) / 2] });
    for (const y of [S1 - 0.12, S2 - 0.25]) bx(b, X0 - 0.08, X1 + 0.02, y, y + 0.2, ZB - 0.08, ZF + 0.02, stone, Q);
    parapet(b, X0 - 0.05, X1, ZB - 0.05, ZF + 0.05, S2, 0.75, red, 0.3);
    bx(b, X0 - 0.15, X1, S2 + 0.72, S2 + 0.86, ZF - 0.3, ZF + 0.14, stone, Q);
    bx(b, X0 - 0.15, X1, S2 + 0.72, S2 + 0.86, ZB - 0.14, ZB + 0.3, stone, Q);
    floors(b, [[X0 + 0.25, X1 - 0.3, ZB + 0.25, ZF - 0.25]], S2 + 0.03, P.mudBrickPale);
    bx(b, -9.5, -7, S2, S2 + 2.2, -7, -4.6, red, Q); // the stair head
    b.panel(0.9, 1.8, green, { at: [-8.2, S2 + 0.05, -4.6], facing: '+z' });

    // doors and windows by turns along both verandas; windows alone behind
    const xs = [-9.4, -6.6, -3.8, -1, 1.8, 4.6, 7.4].map((x) => x - (X0 + X1) / 2);
    for (const y of [B, S1 + 0.1]) {
      windows(b, xs.filter((_, i) => i % 2 === 0).map((x): Rect => [x, y + 0.95, 1.05, 1.85]), [(X0 + X1) / 2, 0, ZF], '+z', { frame, head: 'segmental', bars: true, shutter: green });
      doors(b, xs.filter((_, i) => i % 2 === 1).map((x): Rect => [x, y, 1.15, 2.7]), frame, green, [(X0 + X1) / 2, 0, ZF], '+z');
    }
    const back = [-8.4, -5.6, -2.8, 0, 2.8, 5.6, 8.4];
    const all = [B + 1, S1 + 1.05].flatMap((y) => back.map((x): Rect => [x, y, 1.05, 1.9]));
    windows(b, all, [(X0 + X1) / 2, 0, ZB], '-z', { frame, head: 'segmental', bars: true, sill: stone });
    if (!late) windows(b, [B + 1, S1 + 1.05].flatMap((y) => [-2.4, 1.6].map((x): Rect => [x, y, 1.05, 1.9])), [X0, 0, -3.5], '-x', { frame, head: 'segmental', bars: true, sill: stone, shutter: green });

    // ---- the verandas: iron posts and rails, a boarded floor, a sheet-iron lean-to
    veranda(b, X0, X1, V, iron, stone);
    b.box(3, B, 1.2, stone, { at: [-1, 0, V + 0.5], ...Q });
    b.stairs(3, B, 0.9, 3, stone, { at: [-1, 0, V + 1.5] });

    // ---- the belfry: an arch of brick on the front parapet with a little gable
    b.archway(2.2, 2.5, red, { at: [-1, S2 + 0.75, 0.75], t: 0.6, open: 1.1, openH: 1.8, shape: 'round', surround: stone });
    b.extrude([[-1.35, 0], [1.35, 0], [0, 0.8]], 0.8, stone, { at: [-1, S2 + 3.25, 0.75], ...Q });
    b.lathe([[0.36, 0], [0.24, 0.3], [0.16, 0.5], [0, 0.56]], P.bronze, { at: [-1, S2 + 1.45, 0.75], segs: 8, ...Q });

    chapel(b, red, stone, frame, green);
    if (late) wing(b, red, stone, frame, green, iron);
    grounds(b, red, stone, green, late, state);
  },
};

function mixBrick(t: number) {
  return tint(mix(P.rajBrick, P.romanBrickEgypt, 0.6), 0.02 + t);
}

/** Double doors under a glazed arch, flat on the wall. */
function doors(b: Builder, r: Rect[], frame: number, leaf: number, at: [number, number, number], facing: Side) {
  windows(b, r, at, facing, { frame, head: 'segmental' });
  flats(b, r.flatMap(([x, y, w, h]): Rect[] => [-1, 1].map((s): Rect => [x + s * w * 0.25, y, w * 0.47, h * 0.72])), leaf, at, facing, 0.06);
}

/** Two storeys of gallery in front of a wall at ZF, its posts along `z`. */
function veranda(b: Builder, x0: number, x1: number, z: number, iron: number, stone: number) {
  const n = Math.round((x1 - x0) / 2.8), y2 = S1 + 0.1;
  const post = (x: number) => {
    b.cyl(0.09, S2 - B - 0.55, iron, { at: [x, B, z - 0.12], segs: 6, ...Q });
    for (const y of [y2 - 0.75, S2 - 0.55 - 0.65]) b.sym((s) => {
      const u = x + s * 0.55;
      if (u > x0 && u < x1) b.beam([x, y, z - 0.12], [u, y + 0.6, z - 0.12], 0.05, 0.05, iron, Q);
    });
  };
  for (let i = 0; i <= n; i++) post(x0 + 0.12 + ((x1 - x0 - 0.3) * i) / n);
  bx(b, x0, x1, y2 - 0.16, y2, ZF, z, P.oak, Q);
  bx(b, x0, x1, y2 - 0.36, y2 - 0.16, z - 0.18, z - 0.06, iron, Q);
  for (const y of [y2 + 0.5, y2 + 1]) bx(b, x0, x1, y, y + 0.06, z - 0.15, z - 0.09, iron, Q);
  flats(b, Array.from({ length: Math.round((x1 - x0) / 0.35) }, (_, i): Rect => [-(x1 - x0) / 2 + 0.17 + i * 0.35, y2, 0.05, 1]), iron, [(x0 + x1) / 2, 0, z - 0.12], '+z', 0);
  b.beam([(x0 + x1) / 2, S2 - 0.05, ZF], [(x0 + x1) / 2, S2 - 0.55, z + 0.35], x1 - x0 + 0.1, 0.1, P.zinc, Q);
}

function chapel(b: Builder, red: number, stone: number, frame: number, green: number) {
  const h = 5.6, w = CX1 - CX0, d = CZ1 - CZ0, cx = (CX0 + CX1) / 2;
  bx(b, CX0 - 0.1, CX1 + 0.1, 0, 0.5, CZ0 - 0.1, CZ1 + 0.1, stone, Q);
  bx(b, CX0, CX1, 0.5, h, CZ0, CZ1, red, Q);
  solid(b, CX0, CX1, CZ0, CZ1);
  b.gable(w, d, 3.9, tint(P.giSheet, -0.02), { at: [cx, h, 0], ridge: 'z', overhang: 0.35, wall: red, thick: 0.12 });
  // buttresses between the windows, on the open sides
  for (const z of [-7.7, -4.6, -1.5, 1.6, 4.7, 7.7]) b.shed(0.7, 0.55, 0.9, red, { at: [CX1 + 0.35, 3.7, z], high: '-x', ...Q }).box(0.7, 3.7, 0.55, red, { at: [CX1 + 0.35, 0, z], ...Q });
  windows(b, [-6.2, -3.1, 0, 3.1, 6.2].map((x): Rect => [x, 1.7, 0.9, 2.9]), [CX1, 0, 0], '+x', { frame: stone, head: 'pointed', sill: stone });
  windows(b, [[-3.1, 1.7, 0.9, 2.9], [-0.4, 1.7, 0.9, 2.9]], [CX0, 0, CZ1 - 6], '-x', { frame: stone, head: 'pointed', sill: stone });
  // the front: a door under three lancets, a cross-shaped slot of stone left plain on the gable top
  windows(b, [[-1.35, 3.8, 0.75, 2.3], [0, 3.8, 0.9, 3], [1.35, 3.8, 0.75, 2.3]], [cx, 0, CZ1], '+z', { frame: stone, head: 'pointed' });
  windows(b, [[0, 0.5, 1.7, 2.75]], [cx, 0, CZ1], '+z', { frame: stone, head: 'pointed', edge: 0.2 });
  flats(b, [[-0.42, 0.5, 0.8, 1.75], [0.42, 0.5, 0.8, 1.75]], green, [cx, 0, CZ1], '+z', 0.06);
  b.box(2.6, 0.5, 1, stone, { at: [cx, 0, CZ1 + 0.55], ...Q });
  b.box(2.6, 0.25, 0.5, stone, { at: [cx, 0, CZ1 + 1.3], ...Q });
  windows(b, [[-1.6, 2.2, 0.9, 3], [0, 2.2, 1, 3.8], [1.6, 2.2, 0.9, 3]], [cx, 0, CZ0], '-z', { frame: stone, head: 'pointed', sill: stone });
  b.box(0.14, 1, 0.14, stone, { at: [cx, h + 4, CZ1 + 0.1], ...Q });
  b.box(0.62, 0.14, 0.14, stone, { at: [cx, h + 4.55, CZ1 + 0.1], ...Q });
  floors(b, [[CX0 + 0.1, CX1 - 0.1, CZ1 + 2, 9.4]], 0.05, P.gravel);
}

/** 1930: a plain wing with bigger windows, flat-roofed, on concrete lintels. */
function wing(b: Builder, red: number, stone: number, frame: number, green: number, iron: number) {
  bx(b, WX0 - 0.1, X0 - 0.15, 0, B, ZB - 0.1, WZ1 + 0.1, stone, Q);
  bx(b, WX0, X0, B, S2 + 0.6, ZB, WZ1, tint(red, 0.03), Q);
  solid(b, WX0, X0, ZB, WZ1);
  bx(b, WX0 - 0.12, X0 + 0.12, S2 + 0.6, S2 + 0.8, ZB - 0.12, WZ1 + 0.12, P.concrete, Q);
  for (const y of [3.6, 7.9]) bx(b, WX0 - 0.05, X0 + 0.05, y, y + 0.25, ZB - 0.05, WZ1 + 0.05, P.concrete, Q);
  const two = (u: number[], w: number): Rect[] => [B + 1, S1 + 1].flatMap((y) => u.map((x): Rect => [x, y, w, 2]));
  windows(b, two([-2, 2], 1.9), [(WX0 + X0) / 2, 0, WZ1], '+z', { frame, bars: true, sill: stone });
  windows(b, two([-5.4, -1.8, 1.8, 5.4], 1.9), [WX0, 0, (ZB + WZ1) / 2], '-x', { frame, bars: true, sill: stone });
  windows(b, two([-2, 2], 1.5), [(WX0 + X0) / 2, 0, ZB], '-z', { frame, bars: true, sill: stone });
  doors(b, [[1.2, B, 1.3, 2.7]], frame, green, [X0, 0, 4], '+x');
  windows(b, [[0, S1 + 1, 1.6, 2]], [X0, 0, 5.2], '+x', { frame, bars: true, sill: stone });
  b.box(1.2, B, 1.8, stone, { at: [X0 + 0.6, 0, 2.8 + 0.3], ...Q });
  b.cyl(0.7, 1.3, P.zinc, { at: [WX0 + 1.6, S2 + 1.6, -6], segs: 8, ...Q });
  for (const [x, z] of [[1.1, -6.5], [2.1, -6.5], [1.1, -5.5], [2.1, -5.5]]) b.box(0.08, 0.85, 0.08, iron, { at: [WX0 + x, S2 + 0.8, z], ...Q });
  // electric light on the verandas
  for (const x of [-7, 1, 6]) {
    b.sphere(0.13, P.windowLit, { at: [x, S1 - 0.45, 2.2], segs: 6, ...Q });
    b.light([x, B, 2.4], 4, 0xffe0a8);
  }
}

function grounds(b: Builder, red: number, stone: number, green: number, late: boolean, state: boolean) {
  const W = 19.6, D = 16.6;
  wall(b, 'x', D - 0.2, -W, W, 0, 1.5, 0.3, red, [{ at: -1, w: 3.2, h: 1.5 }]);
  bx(b, -W, -2.6, 1.5, 1.64, D - 0.42, D + 0.02, stone, Q);
  bx(b, 0.6, W, 1.5, 1.64, D - 0.42, D + 0.02, stone, Q);
  wall(b, 'x', -D + 0.2, -W, W, 0, 2.1, 0.3, red, [{ at: 6, w: 1.2, h: 2 }]);
  b.sym((s) => wall(b, 'z', s * (W - 0.15), -D + 0.35, D - 0.35, 0, 2.1, 0.3, red));
  for (const x of [-2.8, 0.8]) {
    b.box(0.6, 2.3, 0.6, red, { at: [x, 0, D - 0.2], ...Q });
    b.pyramid(0.8, 0.8, 0.45, stone, { at: [x, 2.3, D - 0.2], ...Q });
  }
  b.sym((s) => b.lattice(1.45, 1.7, P.castIron, { at: [-1 + s * 1.75, 0.1, D - 0.75], facing: s > 0 ? '-x' : '+x', pattern: 'bars', cells: [6, 1], backing: null }));
  // the kitchen, the wash-house and the bread oven behind
  bx(b, -9, -1.5, 0, 3, -15, -11.4, red, Q);
  bx(b, -9.15, -1.35, 3, 3.2, -15.15, -11.25, stone, Q);
  solid(b, -9, -1.5, -15, -11.4);
  windows(b, [[-2.4, 1.2, 0.9, 1], [2.4, 1.2, 0.9, 1]], [-5.2, 0, -11.4], '+z', { frame: stone });
  b.panel(1, 2, green, { at: [-5.2, 0, -11.4], facing: '+z' });
  b.chimney(0.7, 1.7, 0.7, red, { at: [-8.3, 3.2, -14], pots: 0 });
  b.dome(0.95, P.mudPlasterNile, { at: [1, 0, -14], squash: 0.95, segs: 8, ...Q });
  b.panel(0.5, 0.45, P.black, { at: [1, 0.3, -13.12], facing: '+z', depth: 0.02 });
  bx(b, 10, 16.5, 0, 2.5, -15.2, -13, tint(red, 0.03), Q);
  bx(b, 9.8, 16.7, 2.5, 2.65, -15.4, -12.8, P.giSheet, Q);
  solid(b, 10, 16.5, -15.2, -13);
  for (let i = 0; i < 5; i++) b.panel(0.75, 1.8, SHADE, { at: [10.8 + i * 1.22, 0, -13], facing: '+z', depth: 0.03 });
  // garden: gum trees, a palm, roses along the path, benches
  gum(b, 13, [-16, 0, 11.6], 0.4);
  gum(b, 11, [17.4, 0, 12.8], 2.2);
  gum(b, 12, [6.4, 0, -12], 4);
  datePalm(b, 8, [5.4, 0, 13.6], { seed: 5 });
  b.lasting(() => {
    for (const x of [-3.1, 1.1]) for (const z of [6, 8.2, 12.6, 14.8]) b.blob(0.45, P.leafDark, { at: [x, 0.35, z], detail: 0, ...Q });
  });
  for (const x of [-8.4, 3.2]) {
    b.loose(() => b.box(1.8, 0.08, 0.42, P.oak, { at: [x, 0.45, 8.6], ...Q }));
    b.loose(() => b.sym((s) => b.box(0.08, 0.45, 0.4, P.castIron, { at: [x + s * 0.7, 0, 8.6], ...Q })));
  }
  flag(b, [-4.8, 0, 8.4], 8.5, state ? [P.sloganRed, P.white, P.black] : [late ? P.doorGreen : P.postRed]);
  if (state) {
    b.sym((s) => b.box(0.1, 2.5, 0.1, P.steel, { at: [4.4 + s * 1.7, 0, D - 0.75], ...Q }));
    b.box(3.8, 1.1, 0.08, P.white, { at: [4.4, 1.7, D - 0.62], ...Q });
    b.box(3.8, 0.24, 0.1, P.hajjBlue, { at: [4.4, 2.56, D - 0.62], ...Q });
  }
  // a kerosene lamp at the door, before and after the wires came
  b.box(0.2, 0.32, 0.2, P.windowLit, { at: [-1, 3.6, ZF + 0.35], ...Q });
  b.light([-1, B, ZF + 1.3], 3.5, 0xffbe70);
}
