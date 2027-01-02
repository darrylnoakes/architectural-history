import { P, tint, mix, spread, type BuildingDef, type Builder } from '@ah/kit';
import { shadeTree } from '../../thin';
import { headstone, stoneWall } from './shared';

const W = 20.4; // six bays across (X)
const D = 12.0; // three bays deep (Z)
const H = 7.2; // eaves: two storeys, for the galleries inside
const RISE = 4.6;
const ZC = 4.0; // centre of the meeting house along Z
const FZ = ZC + D / 2; // the front wall
const BAYS = spread(6, -W / 2, W / 2);
const DOOR_X = [BAYS[1], BAYS[4]];
const PENT_Y = 3.55;

/** A pair of panelled doors with a little transom light, on a stone step. */
function doubleDoor(b: Builder, x: number, z: number, facing: '+z' | '-z', leaf: number, stone: number) {
  const s = facing === '+z' ? 1 : -1;
  b.box(2.2, 0.2, 0.9, stone, { at: [x, 0, z + s * 0.45] });
  b.panel(1.86, 2.95, P.white, { at: [x, 0.2, z], facing, depth: 0.05 });
  b.panel(1.6, 2.3, leaf, { at: [x, 0.2, z], facing, depth: 0.09 });
  b.panel(0.04, 2.3, tint(leaf, -0.1), { at: [x, 0.2, z], facing, depth: 0.11 });
  b.window(1.6, 0.48, { at: [x, 2.56, z], facing, frame: P.white, bars: [4, 1] });
}

export const meetingHouse: BuildingDef = {
  id: 'meeting-house',
  name: 'Friends meeting house',
  style: 'Quaker plain style',
  date: '1768',
  summary:
    'Quakers worship in silence until someone is moved to speak, with no minister, no altar and no music, and they held that a building should be plain and useful and nothing more: no steeple, no cross, no coloured glass. ' +
    'This one is a two-storey box of local stone with galleries inside, built like a large farmhouse, down to the pent eave and door hoods of Pennsylvania houses. ' +
    'It is doubled: two equal rooms side by side, each with its own doors, so that men and women could hold their business meetings apart behind a movable partition and open it up for worship. ' +
    'Outside are sheds where the horses waited and a burial ground of low stones, all alike.',
  materials: ['fieldstone', 'split cedar shingles', 'painted timber'],
  modelledOn:
    'Buckingham Friends Meeting House, Lahaska, Bucks County (1768): the first, or one of the first, meeting houses built to the doubled plan, which Friends copied for nearly a century. Taken from it are the six-bay, two-storey stone front, the paired doors for the two halves, the pent eave and door hoods and the date stone in the gable; the sheds, burial ground and roof covering are generic.',
  lookFor: [
    { label: 'Two front doors', note: 'One for each half of the doubled plan: men and women sat apart, and met separately to do business.', at: [DOOR_X[0], 2.4, FZ + 0.3] },
    { label: 'No steeple, no cross', note: 'Quakers called a church building a meeting house, and refused anything that set it apart from ordinary buildings.', at: [0, H + RISE + 0.6, ZC] },
    { label: 'Pent eave', note: 'A little roof across the front between the storeys, borrowed from Pennsylvania farmhouses, that throws rain off the wall and the doors.', at: [BAYS[3], PENT_Y + 0.5, FZ + 0.9] },
    { label: 'Horse sheds', note: 'Families came to meeting from farms miles away, and their horses and carriages waited here out of the weather.', at: [-4, 2.9, -13.9] },
    { label: 'Burial ground', note: 'Low plain stones all of one size, for Friends held that all are equal in death; many early graves were left unmarked.', at: [5.5, 0.8, -8.5] },
  ],
  build(b) {
    const stone = b.pick([P.fieldstoneWarm, mix(P.fieldstoneWarm, P.fieldstone, 0.5)]);
    const dress = tint(stone, 0.06);
    const roof = P.cedarShake;
    const leaf = b.pick([P.oak, tint(P.oakSilver, -0.15), mix(P.oak, P.doorBlack, 0.4)]);

    // the box: stone walls on a low base, a plain boxed cornice
    b.box(W + 0.3, 0.3, D + 0.3, tint(stone, -0.05), { at: [0, 0, ZC] });
    b.box(W, H, D, stone, { at: [0, 0, ZC] });
    b.box(W + 0.3, 0.25, D + 0.3, P.white, { at: [0, H - 0.25, ZC] });
    b.gable(W, D, RISE, roof, { at: [0, H, ZC], ridge: 'x', overhang: 0.35, wall: stone });

    // pent roofs across the two gable ends, at the eaves, and the date stone in the east gable
    for (const s of [1, -1]) {
      b.shed(0.7, D + 0.6, 0.45, roof, { at: [s * (W / 2 + 0.35), H - 0.45, ZC], high: s > 0 ? '-x' : '+x' });
      b.window(1.0, 1.0, { at: [s * (W / 2 + 0.01), H + 1.2, ZC], facing: s > 0 ? '+x' : '-x', frame: P.white, bars: [2, 2] });
    }
    b.panel(0.9, 0.55, dress, { at: [W / 2 + 0.01, H + 2.5, ZC], facing: '+x', depth: 0.05 });

    // the front: six bays, two doors under a pent eave the full width of the front
    b.shed(W + 0.6, 0.95, 0.55, roof, { at: [0, PENT_Y, FZ + 0.47], high: '-z' });
    b.box(W + 0.6, 0.12, 0.08, P.white, { at: [0, PENT_Y - 0.08, FZ + 0.92], jitter: false });
    for (const [i, x] of BAYS.entries()) {
      if (i === 1 || i === 4) doubleDoor(b, x, FZ, '+z', leaf, dress);
      else {
        b.window(1.1, 2.0, { at: [x, 1.0, FZ], facing: '+z', frame: P.white, bars: [3, 8] });
        for (const s of [1, -1]) b.panel(0.55, 2.0, leaf, { at: [x + s * 0.86, 1.0, FZ], facing: '+z', depth: 0.08 });
      }
      b.window(1.1, 1.6, { at: [x, 4.4, FZ], facing: '+z', frame: P.white, bars: [4, 4] });
    }

    // the back: the same rhythm, its two doors under hoods on brackets
    const BZ = ZC - D / 2;
    for (const [i, x] of BAYS.entries()) {
      if (i === 1 || i === 4) {
        doubleDoor(b, x, BZ, '-z', leaf, dress);
        b.shed(2.6, 0.9, 0.45, roof, { at: [x, 3.25, BZ - 0.45], high: '+z' });
        for (const s of [1, -1]) b.beam([x + s * 1.1, 2.75, BZ], [x + s * 1.1, 3.25, BZ - 0.8], 0.08, 0.08, P.white);
      } else b.window(1.1, 2.0, { at: [x, 1.0, BZ], facing: '-z', frame: P.white, bars: [3, 8] });
      b.window(1.1, 1.6, { at: [x, 4.4, BZ], facing: '-z', frame: P.white, bars: [4, 4] });
    }
    // the ends: two windows a storey
    for (const s of [1, -1]) {
      for (const z of [ZC - 2.6, ZC + 2.6]) {
        b.window(1.1, 2.0, { at: [s * (W / 2), 1.0, z], facing: s > 0 ? '+x' : '-x', frame: P.white, bars: [3, 8] });
        b.window(1.1, 1.6, { at: [s * (W / 2), 4.4, z], facing: s > 0 ? '+x' : '-x', frame: P.white, bars: [4, 4] });
      }
    }

    // paths to the doors and a stone mounting block by the lane
    for (const x of DOOR_X) b.box(1.5, 0.03, 20 - FZ - 1, P.gravel, { at: [x, 0, (FZ + 1 + 20) / 2], jitter: false });
    b.stairs(1.2, 0.75, 1.2, 3, P.fieldstone, { at: [10.8, 0, 17.6], rotY: -Math.PI / 2 });
    shadeTree(b, 8, { at: [-10.0, 0, 17.0], kind: 'round' });

    // the burial ground behind, walled, with low uniform stones in straight rows
    const gz0 = -3.6;
    const gz1 = -11.8;
    stoneWall(b, -12, gz0, 12, gz0, 0.9, stone);
    stoneWall(b, -12, gz1, -1.2, gz1, 0.9, stone);
    stoneWall(b, 1.2, gz1, 12, gz1, 0.9, stone);
    stoneWall(b, -12, gz0, -12, gz1, 0.9, stone);
    stoneWall(b, 12, gz0, 12, gz1, 0.9, stone);
    const grave = mix(P.marble, P.fieldstone, 0.25);
    for (let z = -5.4; z > -11.2; z -= 1.45) {
      for (let x = -10.4; x <= 10.5; x += 1.15) {
        if (Math.abs(x) < 1.1) continue;
        if (b.chance(0.7)) headstone(b, x, z, grave, true);
      }
    }

    // the horse sheds along the back of the lot, open toward the meeting house
    const sz = -15.8;
    const sd = 3.4;
    const sw = 21.0;
    const shed = mix(P.oakSilver, P.hewnLog, 0.3);
    b.box(sw, 2.7, 0.14, shed, { at: [0, 0, sz - sd / 2] });
    for (const s of [1, -1]) b.box(0.14, 2.7, sd, shed, { at: [s * (sw / 2), 0, sz] });
    for (let x = -sw / 2 + 0.07; x <= sw / 2; x += sw / 7) {
      b.box(0.18, 2.95, 0.18, P.oak, { at: [Math.min(x, sw / 2 - 0.07), 0, sz + sd / 2 - 0.1] });
      b.box(0.1, 2.7, sd - 0.3, tint(shed, -0.06), { at: [Math.min(x, sw / 2 - 0.07), 0, sz] });
    }
    b.box(sw + 0.2, 0.2, 0.2, P.oak, { at: [0, 2.85, sz + sd / 2 - 0.1] });
    b.shed(sw + 0.6, sd + 0.6, 0.6, roof, { at: [0, 2.6 + 0.0, sz], high: '+z' });

    b.collider(W + 0.6, D + 1.8, { at: [0, 0, ZC + 0.3] });
    b.collider(sw, 0.4, { at: [0, 0, sz - sd / 2] });
  },
};
