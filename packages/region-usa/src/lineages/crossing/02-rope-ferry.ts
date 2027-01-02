import { P, tint, mix, type Builder, type BuildingDef } from '@ah/kit';
import { BANK, BED, WATER, END, side, steps, tube, soup, boxSoup, reeds } from './shared';

/** A farm wagon with a box bed and a horse, pointing along local -Z (horse in front). */
function wagon(b: Builder, at: [number, number, number], rotY: number): void {
  return b.loose(() => {
    const wood = mix(P.oak, P.clapboardBuff, 0.25);
    b.group({ at, rotY }, () => {
      // box bed on two axles
      b.box(1.3, 0.55, 3.0, wood, { at: [0, 0.75, 0] });
      b.box(1.1, 0.05, 2.8, tint(wood, -0.15), { at: [0, 1.26, 0] });
      for (const z of [-1.0, 1.0]) {
        b.box(1.5, 0.1, 0.1, P.oakDark, { at: [0, 0.48, z] });
        b.sym((s) => b.log(z < 0 ? 0.42 : 0.5, 0.1, P.oakDark, { at: [s * 0.78, 0.0, z], segs: 10, axis: 'x' }));
      }
      // tongue and horse
      b.beam([0, 0.55, -1.5], [0, 0.6, -3.0], 0.08, 0.08, P.oakDark);
      b.group({ at: [0, 0, -3.3] }, () => {
        const hide = mix(P.oak, P.brickDark, 0.3);
        b.box(0.55, 0.6, 1.5, hide, { at: [0, 0.85, 0] });
        for (const z of [-0.6, 0.6]) b.sym((s) => b.box(0.13, 0.9, 0.13, hide, { at: [s * 0.18, 0, z] }));
        b.beam([0, 1.3, -0.65], [0, 1.85, -1.05], 0.28, 0.32, hide);
        b.box(0.24, 0.24, 0.55, hide, { at: [0, 1.72, -1.25] });
        b.box(0.04, 0.5, 0.3, P.oakDark, { at: [0, 1.45, 0.75], rot: [0.4, 0, 0] });
      });
    });
  });
}

/** The ferry house: a storey and a half of hewn logs with a stone chimney, door toward -X. */
function ferryHouse(b: Builder): void {
  const W = 5.0; // along X
  const D = 5.6; // along Z
  const H = 3.4;
  const log = P.hewnLog;
  const out: number[] = [];
  const chink: number[] = [];
  const course = 0.34;
  const n = Math.round(H / course);
  for (let i = 0; i < n; i++) {
    const y0 = i * course;
    const y1 = y0 + course - 0.07;
    const odd = i % 2 === 1;
    // logs run past the corners alternately on the two walls (notched corners)
    const ex = odd ? 0.18 : 0.02;
    const ez = odd ? 0.02 : 0.18;
    boxSoup(out, -W / 2 - ex, W / 2 + ex, y0, y1, D / 2 - 0.3, D / 2, false);
    boxSoup(out, -W / 2 - ex, W / 2 + ex, y0, y1, -D / 2, -D / 2 + 0.3, false);
    boxSoup(out, -W / 2, -W / 2 + 0.3, y0, y1, -D / 2 - ez, D / 2 + ez, false);
    boxSoup(out, W / 2 - 0.3, W / 2, y0, y1, -D / 2 - ez, D / 2 + ez, false);
    boxSoup(chink, -W / 2 + 0.02, W / 2 - 0.02, y1, y0 + course, -D / 2 + 0.03, D / 2 - 0.03, false);
  }
  soup(b, out, log);
  soup(b, chink, P.chinking);
  // roof: cedar shakes, ridge along Z, log gables boarded
  b.gable(W, D, 2.3, P.cedarShake, { at: [0, n * course, 0], ridge: 'z', overhang: 0.35, wall: mix(P.hewnLog, P.oakSilver, 0.45), thick: 0.14 });
  // fieldstone chimney on the +Z gable
  b.box(1.25, n * course + 2.7, 0.8, P.fieldstone, { at: [0.7, 0, D / 2 + 0.36] });
  b.box(0.85, 0.5, 0.6, tint(P.fieldstone, -0.05), { at: [0.7, n * course + 2.7, D / 2 + 0.36] });
  // door and small windows
  b.panel(1.0, 1.95, P.oakDark, { at: [-W / 2 - 0.02, 0, -0.9], facing: '-x' });
  b.window(0.7, 0.8, { at: [-W / 2 - 0.02, 1.1, 1.4], facing: '-x', frame: P.oakSilver, bars: [3, 3] });
  b.window(0.7, 0.8, { at: [W / 2 + 0.02, 1.1, 0], facing: '+x', frame: P.oakSilver, bars: [3, 3] });
  b.window(0.7, 0.8, { at: [-1.2, 1.1, -D / 2 - 0.02], facing: '-z', frame: P.oakSilver, bars: [3, 3] });
  b.window(0.6, 0.6, { at: [0, n * course + 0.5, -D / 2 - 0.02], facing: '-z', frame: P.oakSilver, bars: [2, 2] });
  // a stone doorstep
  b.box(1.3, 0.16, 0.6, P.fieldstone, { at: [-W / 2 - 0.3, 0, -0.9] });
}

export const ropeFerry: BuildingDef = {
  id: 'rope-ferry',
  name: 'Rope ferry',
  style: 'Colonial',
  date: '1739',
  summary:
    'Two years after the Walking Purchase, with the Lenape being pushed off the land, the proprietors license a ferry where the old path crosses the river. ' +
    'A flat-bottomed scow big enough for a wagon and team is hauled across along a rope stretched from bank to bank, so the current cannot carry it away; at each bank it noses into a sloping landing and drops a hinged apron for the wheels. ' +
    'The ferryman lives in a log house on the landing and charges a fare fixed by law; a traveller on the far bank rings the bell to fetch him. It is the first building of the new town, and for nearly seventy years the only way across for anything on wheels.',
  materials: ['oak and pine planks', 'hemp rope', 'hewn logs', 'fieldstone', 'cedar shakes'],
  modelledOn:
    'David Martin’s ferry at the Forks of the Delaware, licensed in 1739, whose ferry house is said to have been the first house in Easton; it ran until the bridge opened in 1806. The rope, scow, landings and house here are generic, from ferries of the period',
  lookFor: [
    { label: 'Ferry scow', note: 'A flat-bottomed, square-ended boat of planks, with raked ends and an apron that drops onto the landing so a wagon can roll on.', at: [2.1, -0.6, -2.0] },
    { label: 'Ferry rope', note: 'A rope stretched across the river and made fast to posts on each bank; the ferryman hauls the scow along it hand over hand.', at: [1.9, 0.7, -7.5] },
    { label: 'Landing', note: 'A ramp built out from the bank in a crib of logs, so the scow can come in and drop its apron at most heights of the river.', at: [0.0, -0.4, 11.4] },
    { label: 'Ferry house', note: 'The ferryman’s house of hewn logs with clay chinking and a fieldstone chimney.', at: [2.0, 2.0, 16.8] },
    { label: 'Ferry bell', note: 'Hung on the far bank so that travellers can call the ferryman across.', at: [-3.6, 2.9, -14.6] },
  ],
  build(b) {
    b.noCollide();
    const earth = mix(P.earth, P.gravel, 0.25);
    const logC = tint(P.hewnLog, -0.05);
    const plank = mix(P.oakSilver, P.oak, 0.35);
    const rope = mix(P.reed, P.oak, 0.4);
    const ropeX = 1.9;

    // the landings: log-cribbed ramps built out from each bank into the river, floored with logs
    const r0 = BANK + 1.2; // top of the ramp, on the bank
    const r1 = BANK - 1.8; // its foot, in the water
    const lowY = WATER + 0.3;
    const rampY = (z: number) => 0.02 + (lowY - 0.02) * ((r0 - z) / (r0 - r1));
    b.sym((s) => {
      const ramp: [number, number][] = [
        [s * r0, 0.02],
        [s * r1, lowY],
        [s * r1, BED],
        [s * (BANK + 0.4), BED],
        [s * (BANK + 0.4), -0.6],
        [s * r0, -0.6],
      ];
      side(b, s > 0 ? ramp : ramp.reverse(), 3.4, earth, 0);
      // log floor across the ramp, laid along X
      const floor: number[] = [];
      for (const t of steps(9, 0.03, 0.97)) {
        const z = r0 - (r0 - r1) * t;
        const y = rampY(z);
        boxSoup(floor, -1.7, 1.7, y - 0.05, y + 0.1, s * z - 0.16, s * z + 0.16);
      }
      soup(b, floor, logC);
      // cribbed log walls along each side of the ramp, and a log across its foot
      b.sym((k) => {
        for (let i = 0; i < 3; i++) {
          const y = lowY + 0.15 - i * 0.3;
          b.log(0.15, r0 - r1 - 0.6 * i, logC, { at: [k * 1.85, y - 0.3, s * (r1 + (r0 - r1 - 0.6 * i) / 2)], axis: 'z', segs: 6 });
        }
        b.cyl(0.14, lowY + 0.4 - BED, P.oakDark, { at: [k * 1.85, BED, s * (r1 + 0.1)], segs: 6 });
      });
      b.log(0.15, 3.7, logC, { at: [0, lowY - 0.45, s * (r1 + 0.05)], segs: 6 });
      // the track up from the landing
      b.box(3.0, 0.04, END + 2.6 - r0, mix(P.earth, P.mud, 0.3), { at: [0, 0, s * ((END + 2.6 + r0) / 2)], jitter: false });
      // the rope posts: a stout post with a strut, the rope made fast to it
      b.cyl(0.18, 2.4, P.oakDark, { at: [ropeX, 0, s * (BANK + 2.6)], segs: 6 });
      b.beam([ropeX, 1.6, s * (BANK + 2.6)], [ropeX, 0, s * (BANK + 4.2)], 0.14, 0.14, P.oakDark);
      for (const x of [-6.2, -4.4, 4.8, 6.6]) reeds(b, x, s * (BANK + 0.4), P.reed, 3);
    });

    // the rope: it sags from the posts to hand height over the water
    const ropeY = (z: number) => WATER + 1.45 + (2.2 - (WATER + 1.45)) * Math.pow(Math.abs(z) / (BANK + 2.6), 2.2);
    const zs = steps(16, -(BANK + 2.6), BANK + 2.6);
    b.loose(() => {
      for (let i = 0; i < zs.length - 1; i++) tube(b, [ropeX, ropeY(zs[i]), zs[i]], [ropeX, ropeY(zs[i + 1]), zs[i + 1]], 0.035, rope, 4);
    });

    // the scow, mid-river: a flat plank hull with raked ends, a plank deck, low sides and an apron at each end
    const zc = -2.0;
    const hw = 1.8;
    const top = WATER + 0.38;
    b.loose(() => {
      b.group({ at: [0.2, 0, zc] }, () => {
        side(b, [[-5.0, top], [-4.0, WATER - 0.22], [4.0, WATER - 0.22], [5.0, top]], hw * 2, tint(P.oakDark, 0.05), 0);
        const deck: number[] = [];
        for (const z of steps(17, -4.7, 4.7)) boxSoup(deck, -hw + 0.12, hw - 0.12, top - 0.04, top + 0.02, z - 0.25, z + 0.25);
        soup(b, deck, plank);
        b.sym((k) => {
          b.box(0.12, 0.45, 9.4, plank, { at: [k * (hw - 0.06), top, 0] });
          for (const z of steps(4, -4.4, 4.4)) b.box(0.16, 0.6, 0.16, P.oakDark, { at: [k * (hw - 0.06), top, z] });
        });
        // aprons: hinged plank flaps, the forward one lowered toward the south landing, the other raised
        b.beam([0, top + 0.02, 5.0], [0, top - 0.25, 6.3], 2.8, 0.08, plank);
        b.beam([0, top + 0.02, -5.0], [0, top + 1.1, -5.6], 2.8, 0.08, plank);
        // the rope runs through a pair of guide posts on the near side
        for (const z of [-3.6, 3.6]) {
          b.box(0.14, 1.1, 0.14, P.oakDark, { at: [hw - 0.06, top, z] });
          b.box(0.32, 0.1, 0.14, P.oakDark, { at: [hw + 0.04, top + 1.0, z] });
        }
      });
    });
    wagon(b, [0.0, top + 0.02, zc + 1.2], Math.PI);
    // the ferryman at the rope, the wagoner at his horse's head
    b.figure({ at: [1.35, top + 0.02, zc - 2.6], color: mix(P.clapboardBuff, P.oak, 0.4) });
    b.figure({ at: [-0.9, top + 0.02, zc + 4.2], color: mix(P.shutterGreen, P.oak, 0.4) });

    // the ferry house on the south landing
    b.group({ at: [4.6, 0, 16.2] }, () => ferryHouse(b));
    // a woodpile and a chopping block by the house
    b.loose(() => {
      for (let i = 0; i < 3; i++) b.log(0.14, 1.4, P.oak, { at: [5.0, i * 0.24, 12.8 + (i % 2) * 0.12], segs: 6 });
    });

    // the bell on the north bank, on a little gallows frame
    b.group({ at: [-3.6, 0, -14.6] }, () => {
      b.sym((k) => b.box(0.16, 3.0, 0.16, P.oakDark, { at: [k * 0.55, 0, 0] }));
      b.box(1.4, 0.18, 0.2, P.oakDark, { at: [0, 3.0, 0] });
      b.lathe([[0.26, 0], [0.22, 0.08], [0.16, 0.3], [0.1, 0.42], [0.0001, 0.46]], P.bronze, { at: [0, 2.48, 0], segs: 8 });
      b.box(0.02, 1.8, 0.02, rope, { at: [0.12, 0.7, 0] });
    });

    // trees on the banks
    b.tree(7.5, { kind: 'round', at: [-5.2, 0, 15.6], color: mix(P.leaf, P.olive, 0.3) });
    b.tree(6.5, { kind: 'round', at: [5.2, 0, -16.8], color: mix(P.leaf, P.olive, 0.4) });
    b.tree(4.5, { kind: 'poplar', at: [-6.4, 0, -17.6] });
  },
};
