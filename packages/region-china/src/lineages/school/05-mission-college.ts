import { P, spread, tint, type BuildingDef, type Builder } from '@ah/kit';

/*
 * A mission college's main building (stands alone, 40 × 36 m; the front, +Z, faces the campus
 * lawn and the road). Three storeys of red brick under a hipped slate roof, arcaded verandas on the
 * two wings, a clock tower over the entrance in the middle.
 */
const L = 30.0; // length of the block
const D = 12.0; // depth of the block behind the veranda
const ZF = 3.0; // the front wall of the rooms
const ZB = ZF - D; // the back wall
const VZ = ZF + 2.6; // the face of the veranda arcades
const PL = 0.8; // the plinth
const FH = 4.0; // storey height
const TOP = PL + FH * 3; // eaves
const TW = 5.8; // the tower's width

export const missionCollege: BuildingDef = {
  id: 'mission-college',
  name: 'Mission college',
  style: 'Treaty-port colonial',
  date: '1903',
  summary:
    'American Methodists of the Southern Church founded Soochow University in 1900, and its first main building was finished in 1903 to plans drawn by a British architect in Shanghai. ' +
    'It is the building of the treaty ports, brought inland: load-bearing red brick, glass windows, three storeys of classrooms behind arcaded verandas that kept off the sun and rain, a hipped roof and a clock tower to set the college day. ' +
    'Nothing in it is Chinese, which is what the missions wanted at first; within twenty years their architects began putting Chinese roofs on their colleges instead.',
  materials: ['red brick', 'granite plinth', 'grey slate', 'timber sash windows', 'cast-iron clock'],
  modelledOn:
    'The main building of Soochow University, Suzhou (begun 1901, finished 1903; named Allen Hall for the founder Young J. Allen after his death in 1907). The arrangement is taken from it; the details here are those of the type, not a measured copy.',
  influences: ['treaty-ports'],
  lookFor: [
    {
      label: 'Clock tower',
      note: 'The college ran by the clock and the bell, not by the sun and the drum tower of the old town.',
      at: [0, 17.5, VZ + 0.8],
    },
    {
      label: 'Arcaded verandas',
      note: 'Open galleries of round brick arches on every floor, the colonial answer to a hot, wet summer: the classrooms behind are shaded and reached from outside.',
      at: [-8.4, 6.2, VZ + 0.3],
    },
    {
      label: 'Red brick',
      note: 'Fired red brick laid as solid walls that carry the floors, instead of a timber frame with screen walls: a technique brought from Shanghai.',
      at: [L / 2 + 0.1, 6.0, ZB + 3.0],
    },
    {
      label: 'Name-board',
      note: 'The college’s name in English and in Chinese over the door (the characters shown here as strokes).',
      at: [0, 5.1, VZ + 0.8],
    },
    {
      label: 'Hipped roof and chimneys',
      note: 'A plain Western hipped roof of slate with brick chimneys for the stoves: no upturned eaves.',
      at: [9.0, TOP + 2.8, ZB + 3.0],
    },
  ],
  build(b) {
    const brick = tint(P.brickShikumenRed, b.range(-0.02, 0.02));
    const trim = P.shanghaiPlaster;
    const granite = P.jinshanGranite;
    const slate = P.slate;
    const frame = P.white;

    // ---- the campus lawn and the path to the door
    b.box(40, 0.04, 36, P.grass, { at: [0, 0, 0], jitter: false });
    b.box(3.2, 0.06, 36 / 2 - VZ - 1.4, P.gravel, { at: [0, 0, (36 / 2 + VZ + 1.4) / 2], jitter: false });

    // ---- the block: plinth, three storeys of brick, string courses at the floors
    b.box(L + 0.4, PL, D + 2.6 + 0.4, granite, { at: [0, 0, (ZB + VZ) / 2] });
    b.box(L, FH * 3, D, brick, { at: [0, PL, (ZF + ZB) / 2] });
    for (let i = 1; i <= 3; i++) b.box(L + 0.16, 0.22, D + 0.16, trim, { at: [0, PL + FH * i - 0.22, (ZF + ZB) / 2] });

    // ---- verandas on the two wings: an arcade on each storey, floors between
    const wingW = (L - TW) / 2;
    b.sym((s) => {
      const cx = s * (TW / 2 + wingW / 2);
      for (let i = 0; i < 3; i++) {
        const y = PL + FH * i;
        b.archWall(wingW, FH, 0.5, brick, { at: [cx, y, VZ - 0.25], facing: '+z', openings: 4, openW: 2.0, openH: 3.0, shape: 'round', sill: i === 0 ? 0 : 0.0 });
        b.box(wingW, 0.25, VZ - ZF, trim, { at: [cx, y + FH - 0.25, (VZ + ZF) / 2] });
        if (i > 0) b.box(wingW - 0.4, 0.9, 0.12, tint(trim, 0.04), { at: [cx, y, VZ - 0.08] }); // balustrade in the arches
      }
      // the end walls of the veranda
      b.box(0.5, FH * 3, VZ - ZF, brick, { at: [s * (L / 2 - 0.25), PL, (VZ + ZF) / 2] });
      // doors and windows on the wall behind the arcade, one to each arch
      for (let i = 0; i < 3; i++) {
        for (const x of spread(4, cx - wingW / 2, cx + wingW / 2)) {
          b.window(1.1, i === 0 ? 2.4 : 2.0, { at: [x, PL + FH * i + (i === 0 ? 0.1 : 0.7), ZF], facing: '+z', frame, shape: 'segmental', bars: [2, 2] });
        }
      }
    });

    // ---- the back and the ends: round-arched windows in rows
    for (let i = 0; i < 3; i++) {
      const y = PL + FH * i + 0.8;
      for (const x of spread(9, -L / 2, L / 2)) {
        b.window(1.1, 2.1, { at: [x, y, ZB], facing: '-z', frame, shape: 'round' });
      }
      b.sym((s) => {
        for (const z of spread(3, ZB, ZF)) b.window(1.1, 2.1, { at: [s * (L / 2), y, z], facing: s > 0 ? '+x' : '-x', frame, shape: 'round' });
      });
    }

    // ---- the roof: hipped slate over the rooms and verandas, brick chimneys
    b.box(L + 0.5, 0.4, VZ - ZB + 0.5, trim, { at: [0, TOP, (VZ + ZB) / 2] });
    b.hip(L + 0.4, VZ - ZB + 0.4, 4.2, slate, { at: [0, TOP + 0.4, (VZ + ZB) / 2], overhang: 0.6 });
    b.sym((s) => b.chimney(0.9, 3.4, 0.6, brick, { at: [s * 9.0, TOP + 1.6, ZB + 3.4] }));

    // ---- the clock tower, its front a little proud of the verandas
    const tz = (ZB + VZ + 0.6) / 2;
    const td = VZ + 0.6 - ZB;
    const tTop = TOP + 5.6;
    b.box(TW, tTop - PL, 6.2, brick, { at: [0, PL, VZ + 0.6 - 3.1] });
    void tz;
    void td;
    const fz = VZ + 0.6;
    // entrance: a deep round arch, steps, the name-board above
    b.panel(2.6, 3.6, granite, { at: [0, PL, fz], facing: '+z', shape: 'round', depth: 0.08 });
    b.panel(2.0, 3.2, P.doorBrown ?? P.oakDark, { at: [0, PL, fz], facing: '+z', shape: 'round', depth: 0.12 });
    b.stairs(3.6, PL, 1.6, 4, granite, { at: [0, 0, fz + 0.8] });
    b.box(3.6, 1.1, 0.1, P.lacquerBlack, { at: [0, PL + 3.9, fz] });
    for (const x of [-1.2, -0.4, 0.4, 1.2]) b.box(0.3, 0.36, 0.04, P.gold, { at: [x, PL + 4.55, fz + 0.08], jitter: false });
    for (let k = 0; k < 14; k++) b.box(0.13, 0.2, 0.04, P.white, { at: [-1.45 + k * 0.223, PL + 4.08, fz + 0.08], jitter: false });
    // windows on the tower front, string courses carried round it
    for (let i = 1; i < 3; i++) b.window(1.4, 2.2, { at: [0, PL + FH * i + 0.7, fz], facing: '+z', frame, shape: 'round', bars: [2, 3] });
    for (let i = 1; i <= 3; i++) b.box(TW + 0.16, 0.22, 6.36, trim, { at: [0, PL + FH * i - 0.22, fz - 3.1] });
    // the clock stage above the roof: a cornice, clock faces on three sides, louvred belfry openings
    const cy = TOP + 2.2;
    b.box(TW + 0.4, 0.35, 6.6, trim, { at: [0, tTop - 0.35, fz - 3.1] });
    b.panel(2.4, 2.4, P.white, { at: [0, cy, fz], facing: '+z', shape: 'circle', depth: 0.1 });
    b.box(0.08, 0.9, 0.06, P.black, { at: [0, cy + 1.2, fz + 0.12], jitter: false });
    b.box(0.7, 0.08, 0.06, P.black, { at: [0.35, cy + 1.2, fz + 0.12], jitter: false });
    b.sym((s) => {
      b.panel(2.2, 2.2, P.white, { at: [s * (TW / 2), cy, fz - 3.1], facing: s > 0 ? '+x' : '-x', shape: 'circle', depth: 0.1 });
      b.panel(0.9, 2.2, P.windowDark, { at: [s * (TW / 2), TOP + 0.1, fz - 3.1], facing: s > 0 ? '+x' : '-x', shape: 'round' });
    });
    b.panel(2.2, 2.2, P.white, { at: [0, cy, fz - 6.2], facing: '-z', shape: 'circle', depth: 0.1 });
    // a lantern stage and a pyramid roof with a finial
    b.box(TW - 1.2, 2.4, 5.0, brick, { at: [0, tTop, fz - 3.1] });
    b.sym((s) => b.panel(0.8, 1.7, P.windowDark, { at: [s * 1.1, tTop + 0.3, fz - 0.6], facing: '+z', shape: 'round' }));
    b.box(TW - 0.8, 0.3, 5.4, trim, { at: [0, tTop + 2.4, fz - 3.1] });
    b.pyramid(TW - 0.8, 5.4, 3.0, slate, { at: [0, tTop + 2.7, fz - 3.1], overhang: 0.3 });
    b.cyl(0.05, 1.6, P.iron, { at: [0, tTop + 5.6, fz - 3.1], segs: 4 });

    // ---- trees on the lawn
    for (const [x, z] of [[-14, 13], [14, 13], [-17.5, -12.5], [17.5, -12.5]] as [number, number][]) b.tree(b.range(7, 9), { at: [x, 0, z] });
    b.collider(L + 0.4, VZ - ZB + 0.4, { at: [0, 0, (ZB + VZ) / 2] });
    lamps(b, fz);
  },
};

/** Two electric lamps on posts beside the steps. */
function lamps(b: Builder, fz: number): void {
  b.sym((s) => {
    b.cyl(0.08, 2.6, P.castIron, { at: [s * 2.6, 0, fz + 1.8], segs: 6, jitter: false });
    b.sphere(0.22, P.windowLit, { at: [s * 2.6, 2.8, fz + 1.8], segs: 6, jitter: false });
    b.light([s * 2.6, 0, fz + 1.8], 4.5, 0xffe2b0);
  });
}
