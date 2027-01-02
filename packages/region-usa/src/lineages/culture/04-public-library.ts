import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { shadeTree } from '../../thin';
import { flatOpening, letters } from './shared';

// Plan (front at +Z): a central entrance pavilion with a portico, a reading room in each wing,
// a low dome over the delivery hall in the middle and a bookstack wing at the back.
const WX = 13.0; // half width of the main block
const ZF = 7.0; // front of the wings
const ZB = -7.0; // back of the main block
const BASE = 1.8; // the raised basement
const H = 8.6; // top of the cornice
const PX = 5.2; // half width of the entrance pavilion
const PZF = 9.2; // its front
const COL_Z = 12.0; // the portico columns
const STACK_Z = -12.0;

export const publicLibrary: BuildingDef = {
  id: 'public-library',
  name: 'Carnegie public library',
  style: 'Beaux-Arts classical',
  date: 'c. 1904',
  summary:
    'Andrew Carnegie, who had made a fortune in Pittsburgh steel, offered towns a public library if they would give the site and pay a tenth of the cost every year to run it. ' +
    'More than fourteen hundred American towns accepted, and most built the same thing: after the Chicago fair of 1893 a public building was expected to be a white classical temple, so the library is a small one, up a flight of steps that lifts the reader above the street. ' +
    'Inside, a reading room for adults and one for children open off a central hall under a dome, where the delivery desk stood and one librarian could watch both. Where the opera house let its street floor to shops, this building is paid for by a gift and by the town’s taxes, and is free to all.',
  materials: ['buff brick', 'Indiana limestone', 'granite steps', 'copper dome', 'bronze lamp standards'],
  modelledOn:
    'The Easton Public Library, Church Street, Easton, built with Carnegie’s gift on the town’s old burial ground and dedicated on 28 October 1903. ' +
    'Only the type is taken from it: the temple front, the wings, the dome and the materials here are those of the typical Carnegie library of the 1900s, not a copy of Easton’s building.',
  influences: ['carnegie-libraries', 'beaux-arts'],
  lookFor: [
    {
      label: 'Temple front',
      note: 'Four Ionic columns and a pediment over the door, with PUBLIC LIBRARY cut in the frieze: learning dressed as a Greek temple.',
      at: [0, H + 1.0, COL_Z + 1.25],
    },
    {
      label: 'Flight of steps',
      note: 'The main floor stands well above the street over a basement of lecture and store rooms; the climb itself was meant to lift the mind.',
      at: [2.4, 0.9, COL_Z + 2.4],
    },
    {
      label: 'Lamp standards',
      note: 'Bronze lamps with glass globes on the stair walls, lit with electricity: the library is open in the evenings, after work.',
      at: [-4.6, 4.5, COL_Z + 3.2],
    },
    {
      label: 'Reading-room windows',
      note: 'Tall arched windows light the reading rooms either side of the hall, high enough to leave the walls below for shelves.',
      at: [-9.2, 5.6, ZF + 0.2],
    },
    {
      label: 'Dome over the delivery hall',
      note: 'The low dome lights the hall in the middle, where readers asked for books at the delivery desk.',
      at: [3.6, H + 4.4, -0.4],
    },
  ],
  build(b) {
    const brick = tint(b.pick([P.brickBuff, P.brickYellow, mix(P.brickBuff, P.brickRed, 0.25)]), b.range(-0.02, 0.02));
    const stone = tint(P.indianaLimestone, b.range(-0.02, 0.02));
    const stoneDk = tint(stone, -0.08);
    const granite = P.granite;
    const copper = tint(P.copperGreen, b.range(-0.04, 0.02));
    const roof = tint(P.slate, 0.02);
    const glass = P.windowDark;
    const bronze = P.bronze;

    /** A tall round-headed window in a stone surround with a keystone, one-over-one with a transom. */
    const arched = (x: number, y: number, z: number, facing: number, w = 2.0, h = 5.0) => {
      b.group({ at: [x, y, z], rotY: facing }, () => {
        flatOpening(b, w + 0.6, h + 0.35, stone, { at: [0, -0.1, 0], facing: 0, shape: 'round', depth: 0.1 });
        flatOpening(b, w, h, glass, { at: [0, 0.05, 0], facing: 0, shape: 'round', depth: 0.14 });
        b.box(w, 0.1, 0.1, P.white, { at: [0, h - w / 2 - 0.1, 0.15], jitter: false }); // transom bar
        b.box(0.08, h - w / 2 - 0.1, 0.1, P.white, { at: [0, 0.05, 0.15], jitter: false });
        b.box(0.45, 0.6, 0.22, stone, { at: [0, h - 0.15, 0.04], jitter: false });
        b.box(w + 0.8, 0.18, 0.3, stone, { at: [0, -0.2, 0.06], jitter: false });
      });
    };

    // ------------------------------------------------ the main block: stone basement, brick walls, stone cornice and parapet
    const d = ZF - ZB;
    const zm = (ZF + ZB) / 2;
    b.box(WX * 2 + 0.3, BASE, d + 0.3, stone, { at: [0, 0, zm] });
    b.box(WX * 2 + 0.4, 0.25, d + 0.4, stoneDk, { at: [0, BASE - 0.25, zm] });
    b.box(WX * 2, H - BASE, d, brick, { at: [0, BASE, zm] });
    b.box(WX * 2 + 0.5, 0.9, d + 0.5, stone, { at: [0, H - 0.9, zm] }); // frieze and cornice
    b.box(WX * 2 + 0.8, 0.3, d + 0.8, stoneDk, { at: [0, H - 0.3, zm] });
    b.box(WX * 2 + 0.2, 0.9, d + 0.2, stone, { at: [0, H, zm] }); // the parapet (blocking course)
    b.hip(WX * 2 - 1.0, d - 1.0, 2.0, roof, { at: [0, H + 0.6, zm] });
    // stone quoins at the corners
    for (const x of [-WX, WX]) {
      for (const z of [ZB, ZF]) {
        for (let j = 0; j < 7; j++) b.box(j % 2 ? 0.7 : 1.0, 0.5, j % 2 ? 0.7 : 1.0, stone, { at: [x, BASE + 0.25 + j * 0.92, z], jitter: false });
      }
    }
    // reading-room windows: two in each wing front, three down each side, three across the back
    b.sym((s) => {
      for (const x of [7.4, 10.8]) {
        arched(s * x, BASE + 1.4, ZF, 0);
        b.window(1.4, 0.7, { at: [s * x, 0.5, ZF], facing: '+z', frame: stone, bars: [2, 1] }); // basement light
      }
      for (const z of [-4.2, 0, 4.2]) {
        arched(s * WX, BASE + 1.4, z, s > 0 ? Math.PI / 2 : -Math.PI / 2);
        b.window(1.4, 0.7, { at: [s * WX, 0.5, z], facing: s > 0 ? '+x' : '-x', frame: stone, bars: [2, 1] });
      }
      for (const x of [7.8, 10.9]) arched(s * x, BASE + 1.4, ZB, Math.PI, 1.8, 4.6);
    });

    // ------------------------------------------------ the dome over the delivery hall
    const dz = -0.4;
    b.cyl(4.0, 2.6, stone, { at: [0, H + 0.6, dz], segs: 16 });
    b.cyl(4.2, 0.3, stoneDk, { at: [0, H + 3.2, dz], segs: 16 });
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) / 8) * Math.PI * 2;
      flatOpening(b, 0.9, 1.6, glass, { at: [3.95 * Math.sin(a), H + 1.0, dz + 3.95 * Math.cos(a)], facing: a, shape: 'round', depth: 0.1 });
    }
    b.dome(4.0, copper, { at: [0, H + 3.5, dz], squash: 0.55, segs: 16 });
    b.cyl(0.7, 0.8, copper, { at: [0, H + 5.6, dz], segs: 8 });
    b.cone(0.85, 0.7, tint(copper, -0.05), { at: [0, H + 6.4, dz], segs: 8 });

    // ------------------------------------------------ the entrance pavilion and its portico
    b.box(PX * 2, BASE, PZF - ZF + 0.3, stone, { at: [0, 0, (PZF + ZF) / 2] });
    b.box(PX * 2, H - BASE, PZF - ZF, brick, { at: [0, BASE, (PZF + ZF) / 2] });
    // the portico floor, the columns, the entablature and the pediment
    const pd = COL_Z + 0.9 - PZF;
    b.box(PX * 2, BASE, pd, stone, { at: [0, 0, PZF + pd / 2] });
    for (const x of [-3.9, -1.3, 1.3, 3.9]) {
      b.box(0.95, 0.3, 0.95, stone, { at: [x, BASE, COL_Z] });
      b.column(0.36, H - 1.5 - BASE - 0.3, stone, { at: [x, BASE + 0.3, COL_Z], order: 'ionic', segs: 10 });
    }
    b.sym((s) => b.box(0.9, H - 1.5 - BASE, 0.9, stone, { at: [s * (PX - 0.45), BASE, PZF + 0.35] })); // antae
    b.box(PX * 2 + 0.3, 1.5, pd + 0.4, stone, { at: [0, H - 1.5, PZF + pd / 2 - 0.1] });
    b.box(PX * 2 + 0.6, 0.3, pd + 0.7, stoneDk, { at: [0, H - 0.3, PZF + pd / 2 - 0.05] });
    letters(b, 'PUBLIC LIBRARY', 0.66, mix(stone, P.black, 0.5), { at: [0, H - 1.15, COL_Z + 0.99], depth: 0.05 });
    b.gable(PX * 2 + 0.6, pd + 3.0, 2.0, roof, { at: [0, H, PZF + pd / 2 - 1.4], ridge: 'z', overhang: 0.2, wall: stone });
    b.extrude([[-PX - 0.3, 0], [PX + 0.3, 0], [0, 2.05]], 0.4, stone, { at: [0, H, COL_Z + 0.85] }); // the pediment face
    b.sym((s) => b.beam([s * (PX + 0.5), H + 0.1, COL_Z + 1.0], [0, H + 2.25, COL_Z + 1.0], 0.5, 0.3, stoneDk)); // raking cornice
    b.panel(1.4, 1.0, tint(stone, 0.04), { at: [0, H + 0.4, COL_Z + 1.12], shape: 'circle', depth: 0.06 }); // a wreath in the tympanum
    // the doorway under the portico, with a fanlight
    b.panel(2.8, 4.4, stone, { at: [0, BASE, PZF], shape: 'round', depth: 0.06 });
    b.panel(2.2, 3.0, tint(P.oak, -0.08), { at: [0, BASE, PZF], depth: 0.1 });
    b.panel(0.06, 3.0, P.oakDark, { at: [0, BASE, PZF], depth: 0.13 });
    b.panel(2.2, 1.0, glass, { at: [0, BASE + 3.1, PZF], shape: 'segmental', depth: 0.1 });
    b.sym((s) => b.window(1.0, 2.6, { at: [s * 3.1, BASE + 1.0, PZF], facing: '+z', frame: stone, bars: [1, 2] }));

    // ------------------------------------------------ the steps, the cheek walls and the lamp standards
    const stepD = 3.6;
    b.stairs(8.4, BASE, stepD, 9, granite, { at: [0, 0, COL_Z + 0.9 + stepD / 2] });
    b.sym((s) => {
      b.box(1.1, BASE + 0.6, stepD + 0.9, stone, { at: [s * 4.75, 0, COL_Z + 0.45 + stepD / 2] });
      b.box(1.3, 0.25, 1.3, stoneDk, { at: [s * 4.75, BASE + 0.6, COL_Z + stepD + 0.2] });
      const lx = s * 4.75;
      const lz = COL_Z + stepD + 0.2;
      b.cyl(0.22, 0.5, bronze, { at: [lx, BASE + 0.85, lz], segs: 8, rTop: 0.14 });
      b.cyl(0.08, 1.6, bronze, { at: [lx, BASE + 1.35, lz], segs: 6 });
      b.sphere(0.32, tint(P.windowLit, 0.12), { at: [lx, BASE + 3.2, lz], segs: 8 });
      b.cone(0.18, 0.25, bronze, { at: [lx, BASE + 3.5, lz], segs: 6 });
    });

    // ------------------------------------------------ the bookstack wing at the back: narrow slit windows on many low floors
    const sd = ZB - STACK_Z;
    b.box(12.0, BASE, sd + 0.3, stone, { at: [0, 0, (ZB + STACK_Z) / 2 - 0.15] });
    b.box(12.0, H - 1.6 - BASE, sd, brick, { at: [0, BASE, (ZB + STACK_Z) / 2] });
    b.box(12.4, 0.6, sd + 0.4, stone, { at: [0, H - 1.6, (ZB + STACK_Z) / 2] });
    b.hip(11.6, sd, 1.2, roof, { at: [0, H - 1.0, (ZB + STACK_Z) / 2] });
    for (let i = 0; i < 6; i++) {
      const x = -5.0 + i * 2.0;
      b.panel(0.6, 4.4, glass, { at: [x, BASE + 0.8, STACK_Z], facing: '-z', depth: 0.06 });
      b.panel(0.7, 0.14, stone, { at: [x, BASE + 3.0, STACK_Z], facing: '-z', depth: 0.1 });
    }
    b.sym((s) => b.panel(0.6, 4.4, glass, { at: [s * 6.0, BASE + 0.8, (ZB + STACK_Z) / 2], facing: s > 0 ? '+x' : '-x', depth: 0.06 }));
    b.panel(1.2, 2.2, P.doorBlack, { at: [5.6, 0, STACK_Z + 0.6], facing: '+x' });

    // ------------------------------------------------ the lawn, the walk, the trees, and the flag
    b.box(36, 0.04, 30, P.grass, { at: [0, 0, 1.0], jitter: false });
    b.box(8.4, 0.06, 2.6, tint(P.paving, 0.02), { at: [0, 0, COL_Z + stepD + 2.2], jitter: false });
    b.box(3.6, 0.06, 15 - (COL_Z + stepD + 3.5), tint(P.paving, 0.02), { at: [0, 0, (15 + COL_Z + stepD + 3.5) / 2], jitter: false });
    b.sym((s) => {
      shadeTree(b, 1.3, { at: [s * 7.0, 0, ZF + 1.0], kind: 'bush', color: P.hedge });
      shadeTree(b, 1.3, { at: [s * 11.0, 0, ZF + 1.0], kind: 'bush', color: P.hedge });
      shadeTree(b, 10, { at: [s * 15.5, 0, 12.5] });
    });

    // ------------------------------------------------ walk collisions: the block, the pavilion and stack; the steps and portico are walkable
    b.collider(WX * 2, d, { at: [0, 0, zm] });
    b.collider(PX * 2, PZF - ZF, { at: [0, 0, (PZF + ZF) / 2] });
    b.collider(12, sd, { at: [0, 0, (ZB + STACK_Z) / 2] });
    b.sym((s) => b.collider(1.1, stepD + pd, { at: [s * 4.75, 0, PZF + (stepD + pd) / 2] }));
    for (const x of [-3.9, -1.3, 1.3, 3.9]) b.collider(0.8, 0.8, { at: [x, 0, COL_Z] });
    b.deck(8.4, pd, BASE, { at: [0, 0, PZF + pd / 2] });
  },
};
