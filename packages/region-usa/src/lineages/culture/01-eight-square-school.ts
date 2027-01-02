import { P, tint, type BuildingDef } from '@ah/kit';
import { shadeTree } from '../../thin';
import { railFence } from './shared';

const R = 4.6; // circumradius of the octagon
const AP = R * Math.cos(Math.PI / 8); // apothem: from the centre to the middle of a wall
const H = 3.3; // eaves height
const ROOF_H = 2.7;
const OCT = Math.PI / 8; // turns an octagon so that one face looks straight to the front

/** The middle of wall face k (0 = front, counting toward +X) on the outside surface, and its facing. */
function face(k: number, off = 0): [number, number, number] {
  const a = (k * Math.PI) / 4;
  return [(AP + off) * Math.sin(a), (AP + off) * Math.cos(a), a];
}

export const eightSquareSchool: BuildingDef = {
  id: 'eight-square-school',
  name: 'Eight-square schoolhouse',
  style: 'Pennsylvania vernacular',
  date: 'c. 1810',
  summary:
    'Before the Free School Act of 1834 Pennsylvania had no common schools outside Philadelphia, and the county paid only for the children of the poor: neighbours clubbed together to build a schoolhouse and hire a master, and parents paid by the quarter. ' +
    'In the farm country of Bucks and Chester counties some of these one-room schools were built with eight sides, of fieldstone, under a shingled roof rising to a point. ' +
    'Inside, the stove usually stood in the middle with its pipe running up to the chimney at the top, and the pupils sat at desks along the walls facing the windows, so that one master could see every child at once.',
  materials: ['fieldstone laid in lime mortar', 'cedar shingles', 'painted timber sash and door', 'brick chimney'],
  modelledOn:
    'The eight-square schoolhouses of the Delaware valley: the Wrightstown Octagonal Schoolhouse, Bucks County (1802, paid for by a subscription among neighbours) and the Diamond Rock Schoolhouse, Chester County (1818). ' +
    'The stone walls, the shingled eight-sided roof and the small chimney at its point follow them; the size, the windows and the yard are generic.',
  lookFor: [
    {
      label: 'Eight-sided plan',
      note: 'Eight short stone walls instead of four long ones. Why is not recorded, but the roof needs no long timbers and every wall is close to the stove in the middle.',
      at: [R * Math.sin(OCT * 5), 1.6, R * Math.cos(OCT * 5)],
    },
    {
      label: 'Pyramid roof and chimney',
      note: 'The shingled roof rises to a point on eight sides, and the stovepipe comes out through a small chimney at the very top.',
      at: [0, H + ROOF_H + 0.9, 0.3],
    },
    {
      label: 'Six-over-six sash',
      note: 'A window in each of seven walls, so light falls on every desk; the panes are small because large glass was still dear.',
      at: [face(2, 0.1)[0], 2.2, face(2, 0.1)[1]],
    },
    {
      label: 'Door hood',
      note: 'A small pent roof keeps the rain off the door: there is no porch yet, as there was none on most buildings before about 1800.',
      at: [0, 2.75, AP + 0.6],
    },
    {
      label: 'Woodpile and privy',
      note: 'The schoolyard has what the school needs: cordwood for the stove, often brought by the families, and an outhouse at the back.',
      at: [-6.2, 1.4, -4.6],
    },
  ],
  build(b) {
    const stone = tint(b.pick([P.fieldstone, P.fieldstoneWarm]), b.range(-0.03, 0.03));
    const trim = tint(P.white, -0.03);
    const shingle = tint(P.cedarShake, b.range(-0.04, 0.02));
    const door = b.pick([P.doorRed, P.doorGreen, tint(P.oak, 0.05)]);

    // ------------------------------------------------ the yard: grass, a path to the gate, a rail fence
    b.box(23, 0.04, 21, P.grassDry, { at: [0, 0, 1.5], jitter: false });
    b.box(1.4, 0.06, 7.4, P.gravel, { at: [0, 0, AP + 4.3], jitter: false });
    const fc = tint(P.oakSilver, -0.1);
    railFence(b, [-11.3, 12], [-1, 12], 1.2, fc);
    railFence(b, [1, 12], [11.3, 12], 1.2, fc);
    b.sym((s) => railFence(b, [s * 11.3, 12], [s * 11.3, -9], 1.2, fc));
    railFence(b, [-11.3, -9], [11.3, -9], 1.2, fc);
    b.sym((s) => b.box(0.22, 1.5, 0.22, fc, { at: [s * 1, 0, 12] })); // gate posts

    // ------------------------------------------------ the eight walls, a plinth and a painted eaves board
    b.cyl(R + 0.12, 0.35, tint(stone, -0.08), { segs: 8, rotY: OCT });
    b.cyl(R, H, stone, { segs: 8, rotY: OCT });
    b.cyl(R + 0.1, 0.28, trim, { at: [0, H - 0.28, 0], segs: 8, rotY: OCT });
    // corner stones picked out at the angles
    for (let k = 0; k < 8; k++) {
      const a = OCT + (k * Math.PI) / 4;
      for (let j = 0; j < 4; j++) {
        b.box(0.34, 0.36, 0.34, tint(stone, 0.06), { at: [R * Math.sin(a) * 0.985, 0.4 + j * 0.72, R * Math.cos(a) * 0.985], rotY: a });
      }
    }

    // ------------------------------------------------ the roof: eight shingled slopes to a point
    b.cone(R + 0.55, ROOF_H, shingle, { at: [0, H - 0.12, 0], segs: 8, rotY: OCT });
    // courses of shingles marked by faint lines
    for (const f of [0.3, 0.55]) {
      b.cone((R + 0.56) * (1 - f), 0.05, tint(shingle, -0.08), { at: [0, H - 0.12 + ROOF_H * f, 0], segs: 8, rotY: OCT, jitter: false });
    }
    b.chimney(0.5, 1.15, 0.5, P.brickRed, { at: [0, H + ROOF_H - 0.55, 0] });

    // ------------------------------------------------ the door on the front face, windows in the other seven
    const [dx, dz] = face(0);
    b.box(1.6, 0.18, 0.7, tint(stone, 0.04), { at: [dx, 0, dz + 0.32] }); // doorstep
    b.panel(1.25, 2.25, trim, { at: [dx, 0.18, dz], facing: 0 });
    b.panel(1.0, 2.05, door, { at: [dx, 0.18, dz], facing: 0, depth: 0.09 });
    for (const y of [0.75, 1.5]) b.panel(0.8, 0.05, tint(door, -0.1), { at: [dx, 0.18 + y, dz], facing: 0, depth: 0.11 });
    b.panel(1.45, 0.24, tint(stone, 0.08), { at: [dx, 2.43, dz], facing: 0, depth: 0.1 }); // lintel
    b.panel(0.7, 0.4, tint(stone, 0.12), { at: [dx, 2.75, dz], facing: 0, depth: 0.08 }); // date stone
    // the pent hood over the door on two brackets
    b.shed(1.9, 0.75, 0.32, shingle, { at: [dx, 2.62, dz + 0.37], high: '-z' });
    b.sym((s) => b.beam([dx + s * 0.75, 2.1, dz + 0.02], [dx + s * 0.75, 2.62, dz + 0.68], 0.08, 0.08, trim));
    for (let k = 1; k < 8; k++) {
      const [x, z, a] = face(k);
      b.window(0.9, 1.5, { at: [x, 0.95, z], facing: a, frame: trim, bars: [3, 4] });
      b.panel(1.15, 0.2, tint(stone, 0.08), { at: [x, 2.5, z], facing: a, depth: 0.1 }); // lintel
      b.panel(1.05, 0.1, tint(stone, 0.04), { at: [x, 0.86, z], facing: a, depth: 0.14 }); // sill
    }

    // ------------------------------------------------ the privy at the back, and the woodpile with its chopping block
    b.group({ at: [5.2, 0, -7.0], rotY: -0.3 }, () => {
      b.box(1.4, 2.1, 1.5, tint(P.oakSilver, -0.04));
      b.shed(1.65, 1.75, 0.35, shingle, { at: [0, 2.1, 0], high: '-z' });
      b.panel(0.7, 1.8, tint(P.oakSilver, -0.15), { at: [0, 0, 0.75], facing: 0 });
      b.panel(0.25, 0.25, P.windowDark, { at: [0, 1.85, 0.75], facing: 0, shape: 'circle', depth: 0.08 });
    });
    b.group({ at: [-6.2, 0, -4.6], rotY: 0.35 }, () => {
      for (let r = 0; r < 3; r++) {
        for (let i = 0; i < 5 - r; i++) {
          b.log(0.16, 1.4, tint(P.bark, b.range(-0.04, 0.06)), { at: [0, r * 0.29, (i - (4 - r) / 2) * 0.33], segs: 6 });
        }
      }
      b.cyl(0.3, 0.5, tint(P.oak, 0.05), { at: [0.2, 0, 1.6], segs: 7 });
      b.beam([0.2, 0.5, 1.6], [0.55, 0.95, 1.75], 0.05, 0.05, P.oak);
      b.box(0.08, 0.2, 0.22, P.iron, { at: [0.2, 0.48, 1.6] });
    });

    // ------------------------------------------------ shade trees
    shadeTree(b, 9.5, { at: [-7.8, 0, 6.5] });
    shadeTree(b, 8, { at: [8.4, 0, -3.2] });

    // ------------------------------------------------ walk collisions: the school and the privy; the yard is open
    b.collider(AP * 2, AP * 2);
    b.collider(1.5, 1.6, { at: [5.2, 0, -7.0] });
    b.collider(1.6, 1.8, { at: [-6.2, 0, -4.6] });
  },
};
