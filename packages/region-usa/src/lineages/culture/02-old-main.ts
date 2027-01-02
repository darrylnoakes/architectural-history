import { P, mix, tint, type BuildingDef, type Facing } from '@ah/kit';
import { shadeTree } from '../../thin';
import { faceAngle, flatOpening, slopeBand } from './shared';

// Plan (front at +Z): a long hall between two end pavilions, a tower in the middle of the front.
const HX = 10.0; // half length of the hall between the pavilions
const HZ = 6.5; // half depth of the hall
const PX0 = 10.0; // pavilions run from x = ±PX0 to ±PX1
const PX1 = 17.0;
const PZ = 7.5; // half depth of the pavilions (they stand forward of the hall front and back)
const BASE = 1.2; // the raised basement: the ground floor is up a flight of steps
const EAVES = 12.6;
const ROOF_H = 9.3; // a 55 degree slate roof
const P_EAVES = 13.6;
const P_ROOF_H = 8.3;
const FLOORS = [BASE, 5.2, 9.0];
const TW = 6.4; // tower square
const TZ = HZ + TW / 2 - 0.4; // tower centre, standing forward of the front
const T_TOP = 28.0;
const SPIRE = 12.5;

export const oldMain: BuildingDef = {
  id: 'old-main',
  name: 'College hall ("Old Main")',
  style: 'High Victorian Gothic',
  date: '1868',
  summary:
    'A coal and railroad fortune founds a college on the hill above the town, and its first building has to hold everything at once: classrooms, laboratories, the library, the chapel and the president’s office. ' +
    'It is built in the High Victorian Gothic of John Ruskin’s books, which made the medieval look serious and modern at once: rock-faced local stone, pointed windows under stone hoods, a slate roof steep enough to carry stripes of coloured slate, and a tower with a clock to keep the timetable. ' +
    'The schoolhouse taught children their letters in one room; here young men are trained as engineers for the mines, railroads and ironworks of the valley.',
  materials: ['rock-faced local stone', 'dressed stone trim', 'slate in bands of grey, red and green', 'timber sash'],
  modelledOn:
    'Packer Hall, Lehigh University, Bethlehem (Edward Tuckerman Potter, begun 1865 and opened 1868), paid for by Asa Packer, who insisted on local stone where Potter had wanted coloured brick. ' +
    'The long stone hall with a central tower, the pointed windows and the steep roof follow it; the plan, the pavilions and the patterns of slate here are simplified and partly generic.',
  influences: ['gothic-revival'],
  lookFor: [
    {
      label: 'Clock tower',
      note: 'The tower over the entrance carries the clock and the bell that ring the college day, under a steep slate spire.',
      at: [0, 20.7, TZ + TW / 2 + 0.2],
    },
    {
      label: 'Pointed windows with stone hoods',
      note: 'Gothic arches, each under a hood of paler dressed stone that throws the rain off and draws a line over the window.',
      at: [-7.6, FLOORS[1] + 2.2, HZ + 0.2],
    },
    {
      label: 'Banded slate roof',
      note: 'A steep roof laid in stripes of slates of different colours: Ruskin had praised the striped stonework of Italian Gothic, and slate was the cheaper way to get it.',
      at: [-5.5, EAVES + ROOF_H * 0.45, HZ - 6.5 * 0.45],
    },
    {
      label: 'End pavilions',
      note: 'Each end of the hall steps forward under a gable of its own, so the long front reads as a centre and two wings.',
      at: [13.5, P_EAVES + 3.0, PZ + 0.2],
    },
    {
      label: 'Raised basement',
      note: 'The ground floor stands up a flight of steps over a basement of rough stone, which lights the cellar rooms and makes the building look planted on the hill.',
      at: [-12, 0.7, PZ + 0.15],
    },
  ],
  build(b) {
    const stone = tint(mix(P.fieldstone, P.brownstone, 0.2), b.range(-0.03, 0.02));
    const stoneDk = tint(stone, -0.08);
    const trim = tint(P.limestone, b.range(-0.04, 0));
    const slate = tint(P.slate, b.range(-0.02, 0.02));
    const red = mix(P.tinRoofRed, P.slate, 0.35);
    const green = mix(P.copperGreen, P.slate, 0.55);
    const glass = P.windowDark;

    /** A pointed window under a stone hood, with two-over-two sash (the meeting rail and the middle bar). */
    const win = (x: number, y: number, z: number, facing: Facing, w = 1.1, h = 2.6) => {
      const a = faceAngle(facing);
      b.group({ at: [x, y, z], rotY: a }, () => {
        flatOpening(b, w + 0.5, h + 0.35, trim, { at: [0, -0.1, 0], facing: 0, depth: 0.1 });
        flatOpening(b, w, h, glass, { at: [0, 0.05, 0], facing: 0, depth: 0.14 });
        b.box(w, 0.07, 0.1, trim, { at: [0, h * 0.42, 0.14], jitter: false });
      });
    };
    /** A pair of narrow pointed lights under one hood. */
    const pair = (x: number, y: number, z: number, facing: Facing, h = 2.6) => {
      b.group({ at: [x, y, z], rotY: faceAngle(facing) }, () => {
        flatOpening(b, 2.3, h + 0.7, trim, { at: [0, -0.15, 0], facing: 0, depth: 0.1 });
        for (const dx of [-0.52, 0.52]) {
          flatOpening(b, 0.8, h, glass, { at: [dx, 0.05, 0], facing: 0, depth: 0.14 });
          b.box(0.8, 0.07, 0.1, trim, { at: [dx, h * 0.45, 0.14], jitter: false });
        }
      });
    };
    /** A string course right round a w × d block at height y. */
    const course = (w: number, d: number, cx: number, cz: number, y: number) => b.box(w + 0.2, 0.22, d + 0.2, trim, { at: [cx, y, cz], jitter: false });

    // ------------------------------------------------ the hall
    b.box(HX * 2 + 0.3, BASE, HZ * 2 + 0.3, stoneDk, { at: [0, 0, 0] });
    b.box(HX * 2, EAVES - BASE, HZ * 2, stone, { at: [0, BASE, 0] });
    for (const y of [BASE, 5.0, 8.8]) course(HX * 2, HZ * 2, 0, 0, y);
    b.box(HX * 2 + 0.5, 0.35, HZ * 2 + 0.5, trim, { at: [0, EAVES - 0.35, 0] }); // eaves cornice
    b.gable(HX * 2 + 2.0, HZ * 2, ROOF_H, slate, { at: [0, EAVES, 0], overhang: 0.35, wall: stone });
    // stripes of coloured slate, front and back
    for (const s of [1, -1]) {
      slopeBand(b, -HX - 1, HX + 1, s * (HZ + 0.35), EAVES - 0.5, 0, EAVES + ROOF_H, 0.22, 0.3, red, 0.24);
      slopeBand(b, -HX - 1, HX + 1, s * (HZ + 0.35), EAVES - 0.5, 0, EAVES + ROOF_H, 0.42, 0.47, green, 0.24);
      slopeBand(b, -HX - 1, HX + 1, s * (HZ + 0.35), EAVES - 0.5, 0, EAVES + ROOF_H, 0.62, 0.7, red, 0.24);
    }
    b.box(HX * 2 + 2, 0.2, 0.3, tint(P.iron, 0.1), { at: [0, EAVES + ROOF_H + 0.1, 0] }); // iron cresting on the ridge
    for (let x = -HX; x <= HX + 0.01; x += 2.5) b.box(0.08, 0.5, 0.08, P.iron, { at: [x, EAVES + ROOF_H + 0.25, 0], jitter: false });
    // windows: three storeys of bays either side of the tower, the same at the back
    const bays = [4.6, 7.2];
    for (const s of [1, -1]) {
      const f: Facing = s > 0 ? '+z' : '-z';
      for (const x of [...bays, ...bays.map((v) => -v)]) {
        win(x, FLOORS[0] + 0.7, s * HZ, f);
        win(x, FLOORS[1] + 0.6, s * HZ, f, 1.1, 2.4);
        win(x, FLOORS[2] + 0.5, s * HZ, f, 1.0, 2.1);
      }
    }
    // the back: a stair hall window running up the middle, and a back door
    pair(0, FLOORS[1] + 0.3, -HZ, '-z', 4.6);
    b.panel(1.6, 2.6, P.doorBlack, { at: [0, BASE, -HZ], facing: '-z', shape: 'pointed' });
    b.stairs(2.6, BASE, 1.6, 5, stoneDk, { at: [0, 0, -HZ - 0.8], rotY: Math.PI });
    // wall dormers: small gables rising from the eaves over the outer bays
    for (const s of [1, -1]) {
      for (const x of [-bays[1], bays[1]]) {
        const z = s * (HZ - 0.6);
        b.box(2.0, 2.0, 1.4, stone, { at: [x, EAVES - 0.2, z] });
        b.gable(2.0, 1.4, 1.5, slate, { at: [x, EAVES + 1.8, z], ridge: 'z', overhang: 0.15, wall: stone });
        flatOpening(b, 1.1, 1.6, trim, { at: [x, EAVES + 0.1, z + s * 0.7], facing: s > 0 ? '+z' : '-z' });
        flatOpening(b, 0.8, 1.35, glass, { at: [x, EAVES + 0.2, z + s * 0.7], facing: s > 0 ? '+z' : '-z', depth: 0.12 });
      }
    }
    // tall stone chimneys
    b.sym((s) => b.chimney(1.0, 4.2, 1.4, stone, { at: [s * 6.0, EAVES + ROOF_H - 2.6, -1.0] }));

    // ------------------------------------------------ the end pavilions
    b.sym((s) => {
      const cx = s * (PX0 + PX1) / 2;
      const w = PX1 - PX0;
      b.box(w + 0.3, BASE, PZ * 2 + 0.3, stoneDk, { at: [cx, 0, 0] });
      b.box(w, P_EAVES - BASE, PZ * 2, stone, { at: [cx, BASE, 0] });
      for (const y of [BASE, 5.0, 8.8]) course(w, PZ * 2, cx, 0, y);
      // corner buttresses
      for (const z of [-PZ, PZ]) {
        for (const x of [cx - w / 2, cx + w / 2]) b.box(0.6, P_EAVES - 2.5, 0.6, stone, { at: [x, 0, z] });
      }
      b.gable(w, PZ * 2, P_ROOF_H, slate, { at: [cx, P_EAVES, 0], ridge: 'z', overhang: 0.3, wall: stone });
      for (const zs of [1, -1]) {
        const f: Facing = zs > 0 ? '+z' : '-z';
        pair(cx, FLOORS[0] + 0.6, zs * PZ, f);
        pair(cx, FLOORS[1] + 0.5, zs * PZ, f, 2.5);
        pair(cx, FLOORS[2] + 0.5, zs * PZ, f, 2.4);
        b.window(1.6, 1.6, { at: [cx, P_EAVES + 2.0, zs * PZ], facing: f, frame: trim, glass, shape: 'circle' }); // rose in the gable
        b.panel(2.1, 2.1, trim, { at: [cx, P_EAVES + 1.75, zs * PZ], facing: f, shape: 'circle', depth: 0.08 });
      }
      // the outer end: three bays of windows
      const fx: Facing = s > 0 ? '+x' : '-x';
      for (const z of [-4.2, 0, 4.2]) {
        win(s * PX1, FLOORS[0] + 0.7, z, fx);
        win(s * PX1, FLOORS[1] + 0.6, z, fx, 1.1, 2.4);
        win(s * PX1, FLOORS[2] + 0.5, z, fx, 1.0, 2.1);
      }
      // stripes on the pavilion roof, across both slopes
      b.group({ at: [cx, 0, 0], rotY: Math.PI / 2 }, () => {
        for (const zs of [1, -1]) {
          const zE = zs * (w / 2 + 0.3);
          const yE = P_EAVES - 0.3 * (P_ROOF_H / (w / 2));
          slopeBand(b, -PZ - 0.3, PZ + 0.3, zE, yE, 0, P_EAVES + P_ROOF_H, 0.3, 0.38, red, 0.24);
          slopeBand(b, -PZ - 0.3, PZ + 0.3, zE, yE, 0, P_EAVES + P_ROOF_H, 0.56, 0.62, green, 0.24);
        }
      });
    });

    // ------------------------------------------------ the tower over the entrance
    const tz = TZ;
    b.box(TW + 0.3, BASE, TW + 0.3, stoneDk, { at: [0, 0, tz] });
    b.box(TW, T_TOP - BASE, TW, stone, { at: [0, BASE, tz] });
    for (const y of [BASE, 5.0, 8.8, 13.6, 18.4]) course(TW, TW, 0, tz, y);
    // angle buttresses up the shaft
    for (const x of [-TW / 2, TW / 2]) {
      for (const z of [tz - TW / 2, tz + TW / 2]) b.box(0.7, 15.5, 0.7, stone, { at: [x, 0, z] });
    }
    // the entrance: a deep pointed arch up a flight of steps
    b.stairs(4.6, BASE, 2.4, 6, stoneDk, { at: [0, 0, tz + TW / 2 + 1.2] });
    b.panel(3.4, 4.6, trim, { at: [0, BASE, tz + TW / 2], shape: 'pointed', depth: 0.12 });
    b.panel(2.6, 4.0, tint(P.oak, -0.1), { at: [0, BASE, tz + TW / 2], shape: 'pointed', depth: 0.16 });
    b.panel(0.08, 3.0, P.oakDark, { at: [0, BASE, tz + TW / 2], depth: 0.2 });
    // windows up the tower front and sides
    for (const [f, x, z] of [['+z', 0, tz + TW / 2], ['+x', TW / 2, tz], ['-x', -TW / 2, tz]] as [Facing, number, number][]) {
      if (f !== '+z') win(x, FLOORS[0] + 0.7, z, f, 1.0, 2.4);
      win(x, FLOORS[1] + 0.6, z, f, 1.0, 2.4);
      win(x, FLOORS[2] + 0.5, z, f, 1.0, 2.2);
      win(x, 14.2, z, f, 0.9, 2.8);
    }
    // the clock stage and the belfry
    for (const [ang, x, z] of [[0, 0, tz + TW / 2], [Math.PI / 2, TW / 2, tz], [-Math.PI / 2, -TW / 2, tz], [Math.PI, 0, tz - TW / 2]] as [number, number, number][]) {
      b.panel(2.6, 2.6, trim, { at: [x, 19.4, z], facing: ang, shape: 'circle', depth: 0.1 });
      b.panel(2.2, 2.2, P.white, { at: [x + Math.sin(ang) * 0.02, 19.6, z + Math.cos(ang) * 0.02], facing: ang, shape: 'circle', depth: 0.14 });
      b.panel(0.1, 0.9, P.black, { at: [x + Math.sin(ang) * 0.04, 20.6, z + Math.cos(ang) * 0.04], facing: ang, depth: 0.16 });
      b.panel(0.6, 0.1, P.black, { at: [x + Math.sin(ang) * 0.04 + Math.cos(ang) * 0.28, 20.66, z + Math.cos(ang) * 0.04 - Math.sin(ang) * 0.28], facing: ang, depth: 0.16 });
      // twin louvred belfry openings
      for (const d of [-0.75, 0.75]) {
        flatOpening(b, 1.1, 3.4, trim, { at: [x + Math.cos(ang) * d, 23.6, z - Math.sin(ang) * d], facing: ang, depth: 0.1 });
        flatOpening(b, 0.8, 3.1, P.windowDark, { at: [x + Math.cos(ang) * d, 23.7, z - Math.sin(ang) * d], facing: ang, depth: 0.13 });
        for (let j = 0; j < 2; j++) b.panel(0.8, 0.08, tint(P.oak, -0.1), { at: [x + Math.cos(ang) * d, 24.4 + j * 0.8, z - Math.sin(ang) * d], facing: ang, depth: 0.16 });
      }
    }
    b.box(TW + 0.8, 0.5, TW + 0.8, trim, { at: [0, T_TOP - 0.5, tz] });
    // the spire, with a gablet on each face and pinnacles at the corners
    b.pyramid(TW + 0.4, TW + 0.4, SPIRE, slate, { at: [0, T_TOP, tz] });
    for (const ang of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
      b.group({ at: [0, T_TOP, tz], rotY: ang }, () => {
        b.box(1.6, 1.6, 1.2, stone, { at: [0, 0, TW / 2 - 0.4] });
        b.gable(1.6, 1.2, 1.4, slate, { at: [0, 1.6, TW / 2 - 0.4], ridge: 'z', overhang: 0.1, wall: stone });
        flatOpening(b, 0.6, 1.2, P.windowDark, { at: [0, 0.2, TW / 2 + 0.2], facing: 0 });
      });
    }
    for (const x of [-TW / 2, TW / 2]) {
      for (const z of [tz - TW / 2, tz + TW / 2]) {
        b.box(0.6, 1.4, 0.6, trim, { at: [x, T_TOP, z] });
        b.cone(0.42, 1.8, trim, { at: [x, T_TOP + 1.4, z], segs: 4, rotY: Math.PI / 4 });
      }
    }
    b.cyl(0.06, 2.2, P.iron, { at: [0, T_TOP + SPIRE - 0.1, tz], segs: 4 });
    b.sphere(0.2, P.gold, { at: [0, T_TOP + SPIRE + 1.2, tz], segs: 6 });

    // ------------------------------------------------ the lawn and the walk up to the door
    b.box(38, 0.04, 9, P.grass, { at: [0, 0, 13], jitter: false });
    b.box(3.2, 0.06, 8.6, P.gravel, { at: [0, 0, 13.6], jitter: false });
    shadeTree(b, 10, { at: [-13, 0, 13.5] });
    shadeTree(b, 9, { at: [12.5, 0, 14.5] });
    shadeTree(b, 11, { at: [-17.5, 0, -12], kind: 'conifer' });

    // ------------------------------------------------ walk collisions
    b.collider(HX * 2, HZ * 2);
    b.sym((s) => b.collider(PX1 - PX0, PZ * 2, { at: [s * (PX0 + PX1) / 2, 0, 0] }));
    b.collider(TW, TW, { at: [0, 0, tz] });
  },
};

