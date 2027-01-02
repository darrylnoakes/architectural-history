import { P, tint, type BuildingDef } from '@ah/kit';
import { shadeTree } from '../../thin';
import { garden, pitched, wormFence } from './shared';

export const logHouse: BuildingDef = {
  id: 'log-house',
  name: 'Log house',
  style: 'Pennsylvania German log building',
  date: 'c. 1741',
  summary:
    'The first houses of the new town were built of the forest that was cleared for it. Squared logs, hewn flat with a broadaxe, are notched together at the corners and the gaps between them packed with stones and clay, which dries pale. ' +
    'Swedes and Finns had brought log building to the Delaware a century before; the German-speaking settlers of this valley brought their own, and their own plan: three rooms round a big central chimney, a kitchen with the hearth on one side, a stove room heated from the back of it on the other, and a sleeping chamber. ' +
    'A steep roof of riven shingles covers a sleeping loft, and the windows are small and shuttered, because glass was dear. A log house was built to stay, and many were later covered with clapboards and are still lived in.',
  materials: ['hewn oak and chestnut logs', 'clay and stone chinking', 'fieldstone chimney', 'riven oak shingles', 'split chestnut rails'],
  influences: ['log-building', 'pennsylvania-germans'],
  lookFor: [
    { label: 'Hewn logs', note: 'Round logs squared on two or four faces with a broadaxe, so the walls are flat inside and out.', at: [-2.6, 1.4, 3.75] },
    { label: 'Chinking', note: 'The gaps between the logs are packed with stones, wood chips and clay, which dries to a pale line.', at: [1.6, 2.15, 3.75] },
    { label: 'Corner notching', note: 'The log ends are cut so that they lock together at the corners, alternately front and side, without nails.', at: [3.55, 1.0, 3.75] },
    { label: 'Central chimney', note: 'One big stone stack in the middle of the house: the kitchen hearth on one side, the iron stove of the stove room fed through the wall on the other.', at: [-0.3, 8.0, 0.5] },
    { label: 'Worm fence', note: 'Split rails laid in a zigzag, needing no posts or holes: quick to build where timber was the one thing there was too much of.', at: [-6.0, 1.0, 7.0] },
  ],
  build(b) {
    const m = b.variant === 0 ? 1 : b.chance(0.5) ? 1 : -1;
    const log = tint(P.hewnLog, b.range(-0.04, 0.04));
    const chink = tint(P.chinking, b.range(-0.04, 0.02));
    const shingle = tint(b.pick([P.cedarShake, tint(P.cedarShake, -0.06), tint(P.oakSilver, -0.12)]), b.range(-0.05, -0.01));
    const stone = tint(b.pick([P.fieldstone, P.fieldstoneWarm]), b.range(-0.03, 0.03));
    const board = tint(P.oakSilver, -0.08);
    const door = b.pick([P.oak, tint(P.oak, -0.06), tint(P.barnRed, -0.05)]);

    const xc = -0.5;
    const zc = 0.5;
    const W = 8.0;
    const D = 6.4;
    const zf = zc + D / 2;
    const zb = zc - D / 2;
    const course = 0.36;
    const n = 10;
    const wallH = n * course;

    // the yard: trodden earth by the house, grass beyond, a few stumps of the cleared forest
    b.box(15.6, 0.02, 19.6, P.grassDry, { at: [0, 0, 0], jitter: false });
    b.box(11.0, 0.03, 10.0, tint(P.earth, 0.1), { at: [xc, 0, zc + 0.6], jitter: false });

    // a stone sill under the walls, then the chinking as one block and the hewn logs over it
    b.box(W + 0.1, 0.3, D + 0.1, stone, { at: [xc, 0, zc] });
    b.box(W - 0.06, wallH, D - 0.06, chink, { at: [xc, 0.3, zc] });
    for (let i = 0; i < n; i++) {
      const y = 0.3 + i * course;
      const lh = course - 0.08;
      const front = i % 2 === 0;
      // alternate courses run past the corner on the front/back, then on the sides: the notched joint
      b.box(W + (front ? 0.24 : 0), lh, 0.3, log, { at: [xc, y, zf - 0.15] });
      b.box(W + (front ? 0.24 : 0), lh, 0.3, log, { at: [xc, y, zb + 0.15] });
      b.box(0.3, lh, D + (front ? 0 : 0.24), tint(log, -0.02), { at: [xc - W / 2 + 0.15, y, zc] });
      b.box(0.3, lh, D + (front ? 0 : 0.24), tint(log, -0.02), { at: [xc + W / 2 - 0.15, y, zc] });
    }
    const top = 0.3 + wallH;

    // steep shingled roof, boarded gables
    const rise = 3.7;
    pitched(b, W, D, rise, shingle, { at: [xc, top, zc], overhang: 0.45, ends: 0.35, wall: board, thick: 0.12, ridgeCap: tint(shingle, -0.1), courses: 9 });
    for (const s of [1, -1]) {
      for (let i = -3; i <= 3; i++) {
        const hz = (1 - Math.abs(i) / 4) * rise;
        b.box(0.04, hz - 0.1, 0.05, tint(board, -0.08), { at: [xc + s * (W / 2 + 0.01), top, zc + i * 0.8], jitter: false });
      }
      b.window(0.5, 0.55, { at: [xc + s * (W / 2 + 0.03), top + 0.9, zc], facing: s > 0 ? '+x' : '-x', frame: board, bars: [2, 2] });
    }
    // the central chimney of fieldstone
    const cx = xc + m * 0.2;
    b.box(1.5, 0.4, 1.2, stone, { at: [cx, top + rise - 0.3, zc] });
    b.chimney(1.3, top + rise + 1.1 - (top + rise - 0.3), 1.0, stone, { at: [cx, top + rise - 0.3, zc] });

    // front: the door into the kitchen, off centre, and small shuttered windows
    const win = (x: number, y: number, z: number, f: '+z' | '-z' | '+x' | '-x', open: 1 | -1) => {
      b.window(0.75, 0.85, { at: [x, y, z], facing: f, frame: P.oak, bars: [3, 3], border: 0.06 });
      // one board shutter hung open beside it
      const dir = f === '+z' ? 1 : f === '-z' ? -1 : 0;
      if (dir !== 0) b.panel(0.72, 0.9, board, { at: [x + open * dir * 0.8, y - 0.03, z], facing: f, depth: 0.06 });
      else b.panel(0.72, 0.9, board, { at: [x, y - 0.03, z + open * (f === '+x' ? -0.8 : 0.8)], facing: f, depth: 0.06 });
      b.box(0.95, 0.08, 0.06, P.oakDark, { at: [x, y + 0.85, z + (f === '+z' ? 0.03 : f === '-z' ? -0.03 : 0)], rotY: dir === 0 ? Math.PI / 2 : 0 });
    };
    const dx = xc - m * 1.2;
    b.panel(1.05, 2.0, P.oakDark, { at: [dx, 0.3, zf], facing: '+z', depth: 0.03 });
    b.panel(0.95, 1.92, door, { at: [dx, 0.3, zf], facing: '+z', depth: 0.06 });
    for (const y of [0.55, 1.75]) b.panel(0.95, 0.08, tint(door, -0.12), { at: [dx, y, zf], facing: '+z', depth: 0.09 });
    b.box(1.4, 0.3, 0.8, stone, { at: [dx, 0, zf + 0.4] });
    win(xc + m * 1.4, 1.2, zf, '+z', m > 0 ? 1 : -1);
    win(xc - m * 3.1, 1.2, zf, '+z', m > 0 ? -1 : 1);
    // back and sides
    win(xc + m * 2.4, 1.2, zb, '-z', 1);
    win(xc - m * 1.6, 1.2, zb, '-z', -1);
    b.panel(0.95, 1.92, door, { at: [xc + m * 0.2, 0.3, zb], facing: '-z', depth: 0.06 });
    win(xc + W / 2, 1.2, zc - 1.2, '+x', 1);
    win(xc - W / 2, 1.2, zc + 1.0, '-x', 1);

    // kitchen garden in a worm fence, at the side
    const gx = m * 4.9;
    garden(b, gx, -4.2, 3.4, 5.0, { rows: 5 });
    wormFence(b, gx - 2.3, -7.5, gx - 2.3, -1.0);
    wormFence(b, gx + 2.3, -7.5, gx + 2.3, -1.0);
    wormFence(b, gx - 2.3, -7.6, gx + 2.3, -7.6);
    // the fence along the road
    wormFence(b, -7.2, 7.4, -1.4, 7.4);
    wormFence(b, 1.4, 7.4, 7.2, 7.4);

    // chopping block, woodpile and a stump or two
    b.cyl(0.3, 0.5, P.bark, { at: [xc + m * 5.0, 0, zc + 3.4], segs: 7 });
    b.beam([xc + m * 5.0, 0.5, zc + 3.4], [xc + m * 5.3, 0.9, zc + 3.6], 0.05, 0.05, P.oak);
    for (let j = 0; j < 3; j++) b.log(0.12, 2.2, P.bark, { at: [xc - m * 5.2, j * 0.2, zc - 1.0 + j * 0.1], axis: 'z', segs: 5 });
    b.log(0.12, 2.2, P.bark, { at: [xc - m * 5.45, 0, zc - 1.0], axis: 'z', segs: 5 });
    for (const [x, z] of [[-6.4, 3.0], [5.8, 4.6], [-3.0, -8.4]]) b.cyl(0.32, 0.4, tint(P.bark, 0.08), { at: [x * m, 0, z], segs: 7 });
    shadeTree(b, b.range(6.5, 7.5), { at: [-m * 5.6, 0, -6.6], kind: 'round' });
  },
};
