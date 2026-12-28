import { P, donkey, goat, tint, type BuildingDef } from '@ah/kit';
import { BED, WAY, boulders, reeds, soup, steps, tamariskBush, strip, wadi } from './shared';

const TOE = 3.4;
/** Level of the crossing: down one bank, over the bed, up the other. */
const g = (z: number) => {
  const t = Math.min(1, Math.max(0, (Math.abs(z) - TOE) / (6 - TOE)));
  return BED + (0.04 - BED) * t * t * (3 - 2 * t);
};

export const ford: BuildingDef = {
  id: 'ford',
  name: 'Ford',
  style: 'Track and stepping stones',
  date: 'from about 3300 BC',
  summary:
    'For more than three thousand years the road between Egypt and Syria crosses the wadi here without a bridge. ' +
    'The bed is dry stones for most of the year, with a trickle down the middle: feet and hooves have worn the banks down to ramps, and large flat stones keep the feet dry. ' +
    'Traffic goes on foot and on donkeys. After winter rain the water comes down fast and brown, and for a few days nobody crosses. ' +
    'Fords leave little to dig up and none this old is known at Lod, Ramla or Gezer, so the arrangement is worked out from the ground and from fords used into the twentieth century.',
  materials: ['wadi gravel', 'field stones', 'trodden earth'],
  modelledOn: 'Generic. No ford has been excavated here',
  lookFor: [
    { label: 'Stepping stones', note: 'Nine flat stones, a pace apart, for people. Animals splash through beside them.', at: [2.5, -0.75, 1.6] },
    { label: 'Worn ramp', note: 'Nobody dug it: traffic breaks down the edge of the bank, rain carries off the loose earth, and the way sinks a little each year.', at: [0, -0.2, 5.4] },
    { label: 'Trickle', note: 'All the water there is, outside a few days of winter flood. In late summer it may dry up altogether.', at: [-4.9, -1.05, -0.7] },
    { label: 'Cairn', note: 'A heap of stones on each bank shows a traveller where the way goes down. This is a guess: cairns cannot be dated.', at: [-3.0, 1.2, 8.6] },
    { label: 'Pack donkeys', note: 'The donkey was the lorry of the Bronze Age. Clay figures of laden donkeys are found in tombs of the time, and loads went on animals here long after.', at: [-0.9, 0.3, -4.7] },
  ],
  revisions: [{ year: -700, note: 'The ramps have been paved with field stones, so that they hold in the wet. The date is a guess: roads were looked after when Assyria drew tribute and troops along them.' }],
  build(b) {
    b.noCollide();
    const way = WAY;
    wadi(b, { X: 9, toe: TOE, ramp: 2.3, trickle: (x) => -0.6 + Math.sin(x * 0.42) * 0.55 });
    // the track to either side, wandering a little
    for (const s of [-1, 1]) {
      const zs = steps(7, 5.9, 21.9);
      const T: number[] = [];
      for (let i = 0; i < 7; i++) {
        const p = (j: number, k: number): [number, number, number] => [Math.sin(j * 1.3 + s) * 0.22 * Math.min(1, j) * (j === 7 ? 0 : 1) + k * (1.7 + 0.25 * Math.sin(j * 2.1 + k)), 0.06, s * zs[j]];
        T.push(...p(i, -1), ...p(i + 1, -1), ...p(i + 1, 1), ...p(i, -1), ...p(i + 1, 1), ...p(i, 1));
      }
      soup(b, T, way);
    }
    // nine stepping stones
    for (let i = 0; i < 9; i++) {
      const z = -3.5 + i * 0.875;
      b.cyl(b.range(0.36, 0.44), 0.62, b.pick([P.mizziLimestone, P.fieldStone, tint(P.mizziLimestone, -0.04)]), { at: [2.5 + b.range(-0.1, 0.1), -1.4, z], rTop: 0.34, segs: 7, rotY: b.range(0, 3) });
    }
    for (const s of [-1, 1]) {
      // a cairn on each bank
      const [x, z] = [s * -3.0, s * 8.6];
      for (const [dx, y, dz, r] of [[-0.35, 0.18, 0.1, 0.36], [0.35, 0.16, 0.15, 0.34], [0.02, 0.18, -0.35, 0.36], [-0.08, 0.5, 0.02, 0.32], [0.05, 0.82, 0, 0.24], [0, 1.04, 0, 0.15]]) {
        b.blob(r, b.pick([P.fieldStone, P.mizziLimestone]), { at: [x + dx, y, z + dz], stretch: [1.15, 0.75, 1], detail: 0, rotY: b.range(0, 3) });
      }
    }
    boulders(b, [[-6.6, 3.0, 0.5], [-7.3, -2.8, 0.42], [6.2, 2.7, 0.55], [7.2, -1.9, 0.4], [5.2, -3.1, 0.62], [-4.3, 1.9, 0.3], [4.3, 0.6, 0.26], [-5.4, 4.8, 0.5], [4.6, 5.0, 0.45], [6.9, 4.6, 0.5], [-3.6, -4.9, 0.45], [-7.4, 1.0, 0.3]], TOE);
    reeds(b, -6.2, -1.7);
    reeds(b, 6.9, 0.9);
    reeds(b, -7.3, 2.0, 5);
    tamariskBush(b, 6.7, 7.4, 3.4);
    tamariskBush(b, -6.6, -7.3, 2.7);
    tamariskBush(b, 7.2, -6.9, 2.2);
    // a small string of donkeys
    donkey(b, [-0.9, g(-4.7) - 0.02, -4.7], 0, { panniers: true });
    donkey(b, [-0.6, 0.06, -8.0], 0.12, { panniers: P.goatHair });
    donkey(b, [-0.8, 0.06, 13.2], Math.PI, { panniers: true });
    goat(b, [-6.3, 0.03, 9.8], 0.8, { grazing: true });
    goat(b, [-5.1, 0.03, 11.0], -0.6);

    if (b.since(-700)) {
      // field stones set in the two ramps
      for (const s of [-1, 1]) {
        strip(b, -1.75, 1.75, steps(8, s * 2.8, s * 9.2), (z) => g(z) + 0.05, tint(way, -0.08));
        const bags: number[][] = [[], [], []];
        for (let i = 0; i < 11; i++) for (let j = 0; j < 6; j++) {
          const z = 2.85 + i * 0.57 + (j % 2) * 0.24;
          const x = -1.7 + j * 0.57;
          const h = Math.sin(i * 7.1 + j * 3.7 + s) * 0.06;
          const c: [number, number][] = [[x + 0.03 + h, z + 0.1], [x + 0.28, z + 0.02], [x + 0.53, z + 0.12 - h], [x + 0.52, z + 0.42], [x + 0.26 + h, z + 0.53], [x + 0.04, z + 0.42]];
          const T = bags[(i * 5 + j * 2) % 3];
          const v = (q: [number, number]) => [q[0], g(q[1]) + 0.1 + h * 0.3, s * q[1]];
          for (let k = 1; k < 5; k++) T.push(...v(c[0]), ...v(c[k]), ...v(c[k + 1]));
        }
        soup(b, bags[0], P.fieldStone);
        soup(b, bags[1], P.mizziLimestone);
        soup(b, bags[2], tint(P.fieldStone, 0.05));
      }
    }
  },
};
