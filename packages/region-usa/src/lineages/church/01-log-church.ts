import { P, tint, mix, type BuildingDef } from '@ah/kit';
import { shadeTree } from '../../thin';
import { fieldMarker, stoneWall } from './shared';

const W = 9.6; // width (X)
const D = 13.2; // length (Z)
const H = 4.65; // wall height: fifteen courses of hewn log, enough for a gallery
const Z0 = 1.6; // centre of the church along Z
const COURSE = 0.31;

export const logChurch: BuildingDef = {
  id: 'log-church',
  name: 'Log union church',
  style: 'Pennsylvania German log building',
  date: 'c. 1745',
  summary:
    'The German-speaking Lutherans and Reformed who settled the valley were each too few and too poor to keep a church and a minister of their own, so they built one together and took turns in it: a union church, common across Pennsylvania German country. ' +
    'It is built like the settlers\' houses, of logs hewn square and stacked, the gaps packed with a pale chinking of clay and lime, under a steep roof of split shingles. ' +
    'There is no tower and no bell, only a door in the gable end, a few small windows with board shutters, and a walled churchyard where the graves are marked with rough fieldstones.',
  materials: ['hewn oak and chestnut logs', 'clay and lime chinking', 'split cedar shingles', 'fieldstone'],
  lookFor: [
    { label: 'Hewn logs and chinking', note: 'Logs squared with a broad axe and laid flat, with the gaps between them filled with clay and lime.', at: [W / 2 + 0.15, 2.2, Z0 - 3.2] },
    { label: 'Corner joints', note: 'The logs lock together at the corners with notches cut into their ends, so the walls need no posts or nails.', at: [W / 2 + 0.15, 3.0, Z0 + D / 2 + 0.1] },
    { label: 'Board shutters', note: 'Small windows of little panes, closed at night and in storms with plank shutters.', at: [-W / 2 - 0.2, 1.9, Z0 + 5.1] },
    { label: 'Weatherboarded gable', note: 'Above the last course of logs the triangle of the gable is closed with sawn boards rather than ever shorter logs.', at: [1.4, H + 1.9, Z0 + D / 2 + 0.25] },
    { label: 'Fieldstone markers', note: 'Graves marked with rough local stones, some with initials and a date scratched on: carved headstones came later.', at: [-5.5, 0.8, -12.5] },
  ],
  influences: ['log-building', 'pennsylvania-germans'],
  build(b) {
    const log = tint(P.hewnLog, b.range(-0.03, 0.03));
    const chink = P.chinking;
    const board = mix(P.oakSilver, P.hewnLog, 0.35);
    const fz = Z0 + D / 2; // front face

    // ground under the church and a fieldstone sill
    b.box(W + 0.5, 0.35, D + 0.5, P.fieldstone, { at: [0, 0, Z0] });
    // the chinked core and the logs laid on it, course by course
    b.box(W, H, D, chink, { at: [0, 0.35, Z0] });
    const n = Math.round(H / COURSE);
    for (let i = 0; i < n; i++) {
      const y = 0.35 + i * COURSE + 0.03;
      const h = COURSE - 0.07;
      const lc = tint(log, b.range(-0.035, 0.035));
      const ext = i % 2 ? 0.16 : 0.06; // the logs run past each other at the corners
      for (const s of [1, -1]) {
        b.box(W + ext * 2, h, 0.14, lc, { at: [0, y, Z0 + s * (D / 2 + 0.03)] });
        b.box(0.14, h, D + (0.22 - ext) * 2, lc, { at: [s * (W / 2 + 0.03), y, Z0] });
      }
    }
    const top = 0.35 + H;
    // plate logs and the steep shingled roof, the gables closed with boards
    b.gable(W + 0.2, D + 0.2, 4.7, P.cedarShake, { at: [0, top, Z0], ridge: 'z', overhang: 0.4, wall: board, thick: 0.18 });
    for (const s of [1, -1]) {
      for (let x = -W / 2 + 0.5; x < W / 2 - 0.3; x += 0.55) {
        const hh = 4.7 * (1 - Math.abs(x) / (W / 2 + 0.1)) - 0.15;
        if (hh > 0.3) b.box(0.05, hh, 0.04, tint(board, -0.08), { at: [x, top, Z0 + s * (D / 2 + 0.12)], jitter: false });
      }
    }

    // the door in the gable end: planks in a plain frame, on a stone step
    b.box(2.0, 0.22, 1.0, P.fieldstone, { at: [0, 0, fz + 0.55] });
    b.panel(1.5, 2.35, P.oakDark, { at: [0, 0.35, fz + 0.1], facing: '+z', depth: 0.08 });
    b.panel(1.18, 2.15, P.oak, { at: [0, 0.35, fz + 0.1], facing: '+z', depth: 0.12 });
    for (const x of [-0.3, 0, 0.3]) b.panel(0.03, 2.15, P.oakDark, { at: [x, 0.35, fz + 0.1], facing: '+z', depth: 0.14 });
    // a small window over the door to light the gallery
    b.window(0.9, 0.9, { at: [0, top + 0.7, fz + 0.12], facing: '+z', frame: P.oak, bars: [3, 3] });

    // small windows of little panes with board shutters: three a side, one at the back
    const win = (x: number, z: number, facing: '+x' | '-x' | '-z') => {
      const sgn = facing === '+x' ? 1 : -1;
      b.window(0.85, 1.05, { at: [x, 1.3, z], facing, frame: P.oak, bars: [3, 3] });
      if (facing === '-z') {
        b.panel(0.48, 1.05, P.oakDark, { at: [x + 0.72, 1.3, z], facing, depth: 0.09 });
      } else {
        b.panel(0.48, 1.05, P.oakDark, { at: [x, 1.3, z - sgn * 0.72], facing, depth: 0.09 });
      }
    };
    for (const z of [Z0 - 4.4, Z0 - 1.5, Z0 + 4.4]) win(W / 2 + 0.1, z, '+x');
    for (const z of [Z0 - 4.4, Z0, Z0 + 4.4]) win(-W / 2 - 0.1, z, '-x');
    // a second door in the long side, facing the pulpit across the room
    b.box(0.9, 0.22, 1.8, P.fieldstone, { at: [W / 2 + 0.6, 0, Z0 + 1.6] });
    b.panel(1.3, 2.3, P.oakDark, { at: [W / 2 + 0.1, 0.35, Z0 + 1.6], facing: '+x', depth: 0.08 });
    b.panel(1.02, 2.1, P.oak, { at: [W / 2 + 0.1, 0.35, Z0 + 1.6], facing: '+x', depth: 0.12 });
    win(0, Z0 - D / 2 - 0.1, '-z');

    // path to the door
    b.box(1.4, 0.03, 20 - fz - 1.0, P.earth, { at: [0, 0, (fz + 1.0 + 20) / 2], jitter: false });

    // walled churchyard behind, with rough fieldstone markers in rough rows
    const cz0 = -6.6;
    const cz1 = -19.2;
    const cx = 11.6;
    stoneWall(b, -cx, cz1, cx, cz1);
    stoneWall(b, -cx, cz0, -1.2, cz0);
    stoneWall(b, 1.2, cz0, cx, cz0);
    stoneWall(b, -cx, cz0, -cx, cz1);
    stoneWall(b, cx, cz0, cx, cz1);
    const stone = [P.fieldstone, P.fieldstoneWarm, tint(P.fieldstone, -0.08)];
    for (let z = -9; z > -18.5; z -= b.range(1.5, 2.0)) {
      for (let x = -10; x < 10.5; x += b.range(1.0, 1.7)) {
        if (Math.abs(x) < 1.2) continue;
        if (b.chance(0.62)) fieldMarker(b, x + b.range(-0.2, 0.2), z, b.pick(stone));
      }
    }
    // an oak left standing at the corner of the lot, and a hitching rail by the path
    shadeTree(b, 10.5, { at: [-8.4, 0, 13.5], kind: 'round' });
    shadeTree(b, 8, { at: [10.6, 0, 17.0], kind: 'round' });
    for (const x of [3.2, 6.6]) b.box(0.14, 1.0, 0.14, P.oak, { at: [x, 0, 15.5] });
    b.box(3.6, 0.1, 0.1, P.oak, { at: [4.9, 0.95, 15.5] });
    b.collider(W + 1, D + 1, { at: [0, 0, Z0] });
  },
};
