import { P, car, linspace, spread, tint, type Builder, type BuildingDef } from '@ah/kit';
import { arrow, ground, neon, prism, railing, star, starPoints } from './shared';

// Two storeys of rooms in an L round a court that opens to the highway (+Z).
const H1 = 3.0; // floor to floor
const SL = 0.15; // ground-floor slab
const RF = SL + 2 * H1; // roof
const GD = 1.8; // gallery depth
// the long wing across the back
const LX0 = -19.6;
const LX1 = 12.4;
const LZ0 = -16.8;
const LZ1 = -9.3;
// the short wing down the west side
const SX1 = -12.1;
const SZ1 = 11.0;

/** Plan outline of a kidney-shaped pool, about w × d, centred on [cx, cz]. */
function kidney(w: number, d: number, cx: number, cz: number, grow = 0): [number, number][] {
  const pts: [number, number][] = [];
  const n = 20;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    // an ellipse pinched in on one side
    const pinch = 1 - 0.38 * Math.exp(-Math.pow((a - Math.PI / 2) / 0.6, 2));
    pts.push([cx + Math.cos(a) * (w / 2 + grow), cz + Math.sin(a) * (d / 2 * pinch + grow)]);
  }
  return pts;
}

/** One motel room front: a door with a coloured panel, a picture window and a through-wall air conditioner. */
function roomFront(b: Builder, at: [number, number, number], facing: number, door: number, wall: number): void {
  b.group({ at, rotY: facing }, () => {
    b.panel(0.95, 2.1, door, { at: [-1.0, 0, 0], depth: 0.07 });
    b.panel(0.12, 0.12, P.gold, { at: [-0.65, 1.0, 0], depth: 0.1, jitter: false });
    b.panel(2.0, 1.35, P.aluminium, { at: [0.75, 0.8, 0], depth: 0.05 });
    b.panel(1.86, 1.21, P.glassDark, { at: [0.75, 0.87, 0], depth: 0.07, mat: 'glass' });
    b.box(0.6, 0.38, 0.4, tint(wall, -0.12), { at: [0.75, 0.32, 0.18] });
  });
}

export const motel: BuildingDef = {
  id: 'motel',
  name: 'Motel',
  style: 'Postwar roadside',
  date: 'c. 1956',
  summary:
    'The motel, a word first used in California in 1925, puts the car first: you park outside your own door, carry in your bags and leave at dawn without passing a front desk again. After the war, with new highways and paid holidays, thousands were built at the edges of American towns. ' +
    'This one has two storeys of identical rooms in an L round a parking court, every door opening off an outside gallery with steel stairs at the ends; cheap block walls, a flat roof and picture windows. ' +
    'What sells it is at the roadside: a glass-fronted office under a sharply tilted canopy, a kidney-shaped pool in full view, and a sign far bigger than the office, with a star and a flashing arrow that tell a driver at fifty miles an hour where to turn.',
  materials: ['painted concrete block', 'steel', 'plate glass', 'concrete', 'neon and light bulbs'],
  lookFor: [
    { label: 'Roadside sign', note: 'Ten metres of steel, enamel and neon: a star on top and an arrow pointing in, made to be read from a moving car.', at: [-17.0, 8.6, 14.8] },
    { label: 'Outside gallery', note: 'A walkway along the upper rooms, so every door opens straight to the open air and the stairs: no corridors, no lobby.', at: [0.0, RF - 0.4, LZ1 + GD] },
    { label: 'Car at the door', note: 'Each room has its parking space right outside, the whole point of a motel.', at: [-3.8, 1.8, -4.8] },
    { label: 'Kidney-shaped pool', note: 'The free-form pool of the 1950s, placed where passing drivers could see it.', at: [3.5, 0.9, 5.8] },
    { label: 'Office and canopy', note: 'A glass box for checking in, under a canopy tilted up as if about to take off, so guests can register without leaving the car.', at: [5.6, 3.9, 12.6] },
  ],
  influences: ['roadside'],
  build(b) {
    const wall = b.pick([P.cream, P.concreteWhite, tint(P.clapboardBuff, 0.06)]);
    const accent = b.pick([0x3fa6a0, P.cladRed, 0x4f86c6, 0xe08a3c]);
    const doors = [0x3fa6a0, 0xe7b545, 0xd9766b, 0x7fb07a];
    const stone = P.fieldstoneWarm;
    const LW = LX1 - LX0;
    const LD = LZ1 - LZ0;
    const lx = (LX0 + LX1) / 2;
    const lz = (LZ0 + LZ1) / 2;
    const SW = SX1 - LX0;
    const SD = SZ1 - LZ1;
    const sx = (LX0 + SX1) / 2;
    const sz = (LZ1 + SZ1) / 2;

    // ---------------- the ground: an asphalt court, lawn strips, a concrete walk along the rooms
    ground(b, 39.8, 33.8, P.tarmac, [0, 0], 0.03);
    ground(b, LX1 - SX1 + 1.4, GD + 0.4, P.concrete, [(SX1 + LX1 + 1.4) / 2, LZ1 + GD / 2 + 0.1], 0.14);
    ground(b, GD + 0.4, SZ1 - LZ1 - GD, P.concrete, [SX1 + GD / 2 + 0.1, (LZ1 + GD + SZ1) / 2], 0.14);
    ground(b, 39.8, 0.8, P.grass, [0, 16.5], 0.05);
    // painted stall lines
    for (const x of linspace(9, SX1 + GD + 0.6, LX1 - 0.4)) ground(b, 0.1, 4.6, P.white, [x, LZ1 + GD + 2.6], 0.04);
    for (const z of linspace(6, LZ1 + GD + 0.6, SZ1 - 0.6)) ground(b, 4.6, 0.1, P.white, [SX1 + GD + 2.6, z], 0.04);

    // ---------------- the two wings
    const block = (x: number, z: number, w: number, d: number) => {
      b.box(w, RF, d, wall, { at: [x, 0, z] });
      b.box(w, 0.9, d, tint(wall, -0.1), { at: [x, 0, z] }); // a darker base course
      b.box(w + 0.04, 0.12, d + 0.04, accent, { at: [x, SL + H1 - 0.06, z], jitter: false });
    };
    block(lx, lz, LW, LD);
    block(sx, sz + 0.0, SW, SD);
    // the flat roofs with a deep fascia in the accent colour, carried out over the galleries
    b.box(LW + 2.4, 0.5, LD + GD + 0.6, accent, { at: [lx + 0.6, RF, lz + GD / 2 + 0.1] });
    b.box(SW + GD + 0.6, 0.5, SD - GD + 0.6, accent, { at: [sx + GD / 2 + 0.1, RF, sz + GD / 2 + 0.1] });
    b.box(LW + 2.3, 0.04, LD + GD + 0.5, P.concrete, { at: [lx + 0.6, RF + 0.5, lz + GD / 2 + 0.1], jitter: false });
    b.box(SW + GD + 0.5, 0.03, SD - GD + 0.5, P.concrete, { at: [sx + GD / 2 + 0.1, RF + 0.5, sz + GD / 2 + 0.1], jitter: false });
    // stone veneer on the ends of the wings
    b.panel(LD - 0.4, RF - 0.2, stone, { at: [LX1, 0.1, lz], facing: '+x', depth: 0.1 });
    b.panel(SW - 0.4, RF - 0.2, stone, { at: [sx, 0.1, SZ1], facing: '+z', depth: 0.1 });

    // ---------------- the rooms, two floors, all alike
    const longRooms = spread(6, SX1, LX1);
    const sideRooms = spread(4, LZ1 + GD, SZ1);
    for (let k = 0; k < 2; k++) {
      const y = SL + k * H1 + (k ? 0.15 : 0);
      longRooms.forEach((x, i) => roomFront(b, [x, y, LZ1], 0, doors[(i + k) % 4], wall));
      sideRooms.forEach((z, i) => roomFront(b, [SX1, y, z], Math.PI / 2, doors[(i + k + 2) % 4], wall));
      // bathroom windows on the backs
      for (const x of spread(8, LX0, LX1)) b.panel(0.7, 0.45, P.glassDark, { at: [x, y + 1.7, LZ0], facing: '-z' });
      for (const z of spread(5, LZ1, SZ1)) b.panel(0.7, 0.45, P.glassDark, { at: [LX0, y + 1.7, z], facing: '-x' });
    }

    // ---------------- the galleries: a concrete walkway on steel posts, a railing, steel stairs at the ends
    const GY = SL + H1;
    const LGX1 = LX1 + 1.4;
    b.box(LGX1 - SX1, 0.2, GD, P.concrete, { at: [(SX1 + LGX1) / 2, GY - 0.05, LZ1 + GD / 2] });
    b.box(GD, 0.2, SZ1 + 1.2 - (LZ1 + GD), P.concrete, { at: [SX1 + GD / 2, GY - 0.05, (LZ1 + GD + SZ1 + 1.2) / 2] });
    const posts: [number, number][] = [];
    for (const x of linspace(9, SX1 + GD - 0.1, LGX1 - 0.1)) posts.push([x, LZ1 + GD - 0.1]);
    for (const z of linspace(6, LZ1 + GD + 3.0, SZ1 + 1.1)) posts.push([SX1 + GD - 0.1, z]);
    for (const [x, z] of posts) b.box(0.12, RF - 0.1, 0.12, P.steel, { at: [x, 0.1, z], jitter: false });
    railing(b, [SX1 + GD - 0.1, GY + 0.15, LZ1 + GD - 0.1], [LX1 - 0.2, GY + 0.15, LZ1 + GD - 0.1], 0.95, P.white, 0.9, 0.04);
    railing(b, [SX1 + GD - 0.1, GY + 0.15, LZ1 + GD - 0.1], [SX1 + GD - 0.1, GY + 0.15, SZ1 + 1.1], 0.95, P.white, 0.9, 0.04);
    b.box(LX1 - 0.2 - SX1, 0.25, 0.04, accent, { at: [(SX1 + LX1 - 0.2) / 2, GY + 0.75, LZ1 + GD - 0.1], jitter: false });
    b.box(0.04, 0.25, SZ1 + 1.1 - LZ1 - GD, accent, { at: [SX1 + GD - 0.1, GY + 0.75, (SZ1 + 1.1 + LZ1 + GD) / 2], jitter: false });
    // the stairs: one at the east end of the long wing, one at the south end of the short wing
    const flight = (at: [number, number, number], rotY: number) => {
      b.group({ at, rotY }, () => {
        const n = 12;
        for (let i = 0; i < n; i++) b.box(1.2, 0.05, 0.3, P.concrete, { at: [0, ((i + 1) * GY) / n - 0.05, 2.0 - (i + 0.5) * (4.0 / n)], jitter: false });
        b.sym((s) => {
          b.beam([s * 0.62, 0.0, 2.0], [s * 0.62, GY, -2.0], 0.06, 0.25, P.steel);
          b.beam([s * 0.62, 0.95, 2.0], [s * 0.62, GY + 0.95, -2.0], 0.05, 0.05, P.white);
        });
      });
    };
    flight([LX1 + 0.75, 0.05, LZ1 + GD + 2.0], 0);
    flight([SX1 + 0.75, 0.05, SZ1 + 1.2 + 2.0], 0);
    b.collider(1.4, 4.0, { at: [LX1 + 0.75, 0, LZ1 + GD + 2.0] });
    b.collider(1.4, 4.0, { at: [SX1 + 0.75, 0, SZ1 + 3.2] });

    // ---------------- the pool on its deck, with a low fence and a diving board
    const PX = 3.6;
    const PZ = 6.0;
    prism(b, [[-1.2, 2.2], [10.2, 2.2], [10.2, 9.4], [-1.2, 9.4]].map(([x, z]) => [x, z] as [number, number]), 0.1, P.concreteWhite, 0, { jitter: false });
    prism(b, kidney(8.6, 5.2, PX, PZ, 0.3), 0.18, P.white, 0.1, { jitter: false });
    prism(b, kidney(8.6, 5.2, PX, PZ), 0.21, 0x4fb0d8, 0.1, { mat: 'glass', jitter: false });
    b.box(0.6, 0.35, 2.2, P.white, { at: [PX + 4.6, 0.1, PZ], jitter: false });
    b.box(0.5, 0.06, 2.4, accent, { at: [PX + 4.6, 0.45, PZ - 0.9], jitter: false });
    b.loose(() => {
      for (const [x, z, r] of [[-0.2, 3.4, 0.3], [0.4, 8.6, -0.2], [8.8, 8.6, 0.2]] as const) {
        b.group({ at: [x, 0.1, z], rotY: r }, () => {
          b.box(0.7, 0.3, 1.9, P.white, { jitter: false });
          b.box(0.7, 0.06, 0.7, P.white, { at: [0, 0.3, -0.7], rot: [-0.6, 0, 0], jitter: false });
        });
      }
    });
    b.loose(() => {
      b.cyl(0.03, 2.2, P.white, { at: [8.8, 0.1, 3.0], segs: 4 });
      b.cone(1.3, 0.6, accent, { at: [8.8, 2.3, 3.0], segs: 8 });
    });
    for (const [p0, p1] of [[[-1.2, 2.2], [10.2, 2.2]], [[10.2, 2.2], [10.2, 9.4]], [[10.2, 9.4], [-1.2, 9.4]], [[-1.2, 9.4], [-1.2, 2.2]]] as const) {
      railing(b, [p0[0], 0.1, p0[1]], [p1[0], 0.1, p1[1]], 1.0, P.steel, 2.4, 0.04);
    }
    b.collider(11.4, 7.2, { at: [4.5, 0, 5.8] });

    // ---------------- the office: a glass box with a stone wall, under a tilted canopy over the drive
    const OX0 = 10.6;
    const OX1 = 17.6;
    const OZ0 = 9.8;
    const OZ1 = 15.2;
    const ow = OX1 - OX0;
    const od = OZ1 - OZ0;
    const ox = (OX0 + OX1) / 2;
    const oz = (OZ0 + OZ1) / 2;
    b.box(ow, 0.25, od, P.concrete, { at: [ox, 0, oz] });
    b.box(ow, 3.2, 0.4, stone, { at: [ox, 0.25, OZ0 + 0.2] });
    b.box(0.4, 3.2, od, stone, { at: [OX1 - 0.2, 0.25, oz] });
    b.box(ow - 0.4, 3.2, od - 0.4, P.glassDark, { at: [ox - 0.2, 0.25, oz + 0.2], mat: 'glass' });
    for (const x of spread(4, OX0, OX1 - 0.4)) b.box(0.08, 3.2, 0.08, P.aluminium, { at: [x - 0.2 + 0.2, 0.25, OZ1 - 0.02], jitter: false });
    for (const z of spread(3, OZ0 + 0.4, OZ1)) b.box(0.08, 3.2, 0.08, P.aluminium, { at: [OX0 + 0.02, 0.25, z], jitter: false });
    b.box(ow + 1.2, 0.35, od + 1.2, accent, { at: [ox, 3.45, oz] });
    b.chimney(0.9, 1.6, 0.9, stone, { at: [OX1 - 0.6, 3.6, OZ0 + 0.6] });
    // the canopy: a thin slab tilted up towards the road on two raked steel legs, over the drive-in bay
    b.group({ at: [OX0 - 3.2, 0, oz] }, () => {
      b.box(6.6, 0.22, 5.4, P.white, { at: [0, 3.5, 0], rot: [0, 0, -0.16] });
      b.box(6.7, 0.1, 5.5, accent, { at: [0, 3.46, 0], rot: [0, 0, -0.16] });
      for (const z of [-2.0, 2.0]) b.beam([-2.6, 0, z], [-2.2, 4.0, z], 0.16, 0.16, P.steel);
    });
    car(b, 'sixties', b.pick([0xe0a0a8, 0x8fc0c8, P.cream]), [OX0 - 3.0, 0, oz], Math.PI);
    b.collider(ow, od, { at: [ox, 0, oz] });

    // ---------------- the sign at the highway: twin steel masts, an enamel board, a star and an arrow
    b.group({ at: [-17.0, 0, 14.4] }, () => {
      b.box(1.6, 0.5, 1.0, P.concrete);
      for (const x of [-0.5, 0.5]) b.box(0.25, 9.6, 0.25, P.white, { at: [x, 0.5, 0] });
      // the main board: a slanted parallelogram in turquoise and white, its edge traced in neon
      const board: [number, number][] = [[-2.4, 0], [2.0, 0], [2.6, 2.6], [-1.8, 2.6]];
      b.extrude(board, 0.35, accent, { at: [0, 5.2, 0] });
      b.extrude(board.map(([x, y]) => [x * 0.86 + 0.05, y * 0.8 + 0.26] as [number, number]), 0.4, P.porcelainEnamel, { at: [0, 5.2, 0] });
      for (const f of ['+z', '-z'] as const) {
        const z = f === '+z' ? 0.2 : -0.2;
        neon(b, board.map(([x, y]) => [x * 0.95, y * 0.92 + 0.1] as [number, number]), P.neonRed, { at: [0, 5.2, z], facing: f, out: 0.06, closed: true });
        // in place of the name: three bars of blue neon, like lines of script seen from a distance
        for (const [y, w] of [[1.75, 2.6], [1.25, 3.0], [0.75, 2.0]] as const) neon(b, [[-w / 2, y], [w / 2, y]], P.neonBlue, { at: [0, 5.2, z], facing: f, out: 0.08, t: 0.12 });
      }
      // a smaller panel below for VACANCY / NO VACANCY, a red bar lit or dark
      b.box(3.0, 0.8, 0.3, P.white, { at: [0, 3.9, 0] });
      for (const f of [1, -1]) b.box(2.4, 0.3, 0.06, P.neonRed, { at: [0, 4.15, f * 0.17], jitter: false });
      // the star on top, with a burst of rays
      b.group({ at: [0.2, 10.4, 0] }, () => {
        b.extrude(starPoints(1.5), 0.3, P.cladYellow, { jitter: false });
        for (const f of ['+z', '-z'] as const) neon(b, starPoints(1.32).map(([x, y]) => [x, y] as [number, number]), P.neonRed, { at: [0, 0, f === '+z' ? 0.15 : -0.15], facing: f, out: 0.05, closed: true, t: 0.07 });
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + 0.2;
          b.beam([Math.cos(a) * 1.7, Math.sin(a) * 1.7, 0], [Math.cos(a) * 2.3, Math.sin(a) * 2.3, 0], 0.08, 0.08, P.white, { jitter: false });
        }
      });
      b.box(0.3, 0.6, 0.3, P.white, { at: [0.2, 8.4, 0] });
      // the arrow, studded with bulbs, swinging down towards the drive
      for (const f of ['+z', '-z'] as const) {
        const z = f === '+z' ? 0.25 : -0.25;
        arrow(b, 4.0, 0.62, P.neonRed, { at: [2.6, 4.4, z], facing: f, dir: f === '+z' ? -0.55 : Math.PI + 0.55, depth: 0.12 });
        for (let i = 0; i < 6; i++) {
          const t = -1.6 + i * 0.55;
          b.box(0.12, 0.12, 0.08, P.windowLit, { at: [2.6 + Math.cos(-0.55) * t, 4.4 + Math.sin(-0.55) * t - 0.06, z + (f === '+z' ? 0.1 : -0.1)], jitter: false });
        }
      }
      b.box(0.15, 0.15, 0.5, P.white, { at: [1.6, 5.0, 0] });
      star(b, 0.35, P.white, { at: [-1.8, 3.9, 0.2], facing: '+z', depth: 0.06 });
    });
    b.collider(1.6, 1.0, { at: [-17.0, 0, 14.4] });

    // ---------------- cars of the day, nose in at a few of the doors
    const cars = [0xe0a0a8, 0x8fc0c8, P.cream, 0x6a8fb0, 0xc94a3a, 0x9aa07a];
    for (const [i, x] of [[0, longRooms[1]], [1, longRooms[3]], [2, longRooms[4]]] as const) {
      car(b, 'sixties', cars[(i + b.variant) % cars.length], [x - 0.3, 0, LZ1 + GD + 2.6], Math.PI);
      b.collider(1.6, 4.0, { at: [x - 0.3, 0, LZ1 + GD + 2.6] });
    }
    for (const [i, z] of [[3, sideRooms[0]], [4, sideRooms[2]]] as const) {
      car(b, 'sixties', cars[(i + b.variant) % cars.length], [SX1 + GD + 2.6, 0, z], -Math.PI / 2);
      b.collider(4.0, 1.6, { at: [SX1 + GD + 2.6, 0, z] });
    }
    // shrubs along the road and a pair of shade trees
    for (const x of spread(6, -8.0, 9.0)) b.tree(1.0, { at: [x, 0.05, 16.5], kind: 'bush' });
    b.tree(7.0, { at: [16.8, 0, 2.0], kind: 'round' });
    b.tree(6.0, { at: [16.4, 0, -12.6], kind: 'round' });

    // colliders for the wings and galleries
    b.collider(LW + 1.4, LD + GD, { at: [lx + 0.7, 0, lz + GD / 2] });
    b.collider(SW + GD, SD - GD + 1.2, { at: [sx + GD / 2, 0, sz + GD / 2 + 0.6] });
  },
};
