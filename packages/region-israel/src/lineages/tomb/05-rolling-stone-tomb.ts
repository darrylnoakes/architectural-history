import { P, ossuary, rollingStone, tint, type BuildingDef } from '@ah/kit';
import { SLICE, Bag, apron, boxes, court, doorWall, dug, lamp, mound, pots, rectLine, scrub, stones, type Rect, type V2 } from './shared';

/* Court 5 m square and 1.7 m deep (z = 0.8 to 5.8); chamber with six shafts behind, floor at -1.75, standing pit to -2.4. Sliced at 0.12. The pyramid stands on the rise behind. */
const ZC = 0.8, YC = 0.12, CT = 1.7, FL = -1.75, SP = -2.4;
const RIGHT: V2[] = [[0.45, -3], [0.45, -4.9], [1.1, -4.9], [1.1, -3], [1.6, -3], [1.6, -2.45], [3.5, -2.45], [3.5, -1.8], [1.6, -1.8], [1.6, -1.1], [3.5, -1.1], [3.5, -0.45], [1.6, -0.45], [1.6, 0.2]];
const LINE: V2[] = [...RIGHT, ...RIGHT.map(([x, z]): V2 => [-x, z]).reverse()];
const PITR: Rect = [-0.8, 0.8, -2.2, -0.15];

export const rollingStoneTomb: BuildingDef = {
  id: 'rolling-stone-tomb',
  name: 'Jewish family tomb with a rolling stone',
  style: 'Late Second Temple period, rock-cut',
  date: 'about 50 BC to AD 135',
  summary:
    'A wealthy Jewish family of the Roman period cut this tomb below a courtyard. The dead were laid in shafts driven into the walls. About a year later, relatives gathered the bones into a small stone box, an ossuary, one for each person or sometimes for two or three. ' +
    'The stone boxes belong to a time when many Jews expected the dead to be raised, and some scholars link the two; others see simply a way of saving space. ' +
    'Stones that roll are rare and belong to the tombs of the rich. Most were shut with a square block. ' +
    'Tombs like this fall out of use here with the crushing of the revolt of AD 132 to 135.',
  materials: ['living chalk, dressed smooth', 'hard limestone for the rolling stone and pyramid', 'soft chalk ossuaries', 'clay lamps and flasks'],
  modelledOn:
    'The tomb and the pyramid of Horvat Midras, about 30 km south-west of Jerusalem. Amos Kloner studied the tomb in the 1970s. Its stone is about 1.8 m across, larger than the one here. The pyramid there stands apart from the tomb; it is 10 m square and was stepped, and what is left stands some 3 m high. The model brings the two together at half the size.',
  influences: ['herod-rome'],
  lookFor: [
    { label: 'Rolling stone', note: 'A thick disc that ran in a slot beside the door. It took more than one person to move, and it kept animals and thieves out.', at: [1.05, -0.9, 1.3] },
    { label: 'Courtyard with a bench', note: 'Mourners gathered here. Later writings describe rows of people standing to comfort the family.', at: [-2.2, -1.2, 3.4] },
    { label: 'Shafts in the walls', note: 'Six narrow shafts, each about 1.9 m long, for one body at a time. In Hebrew they are called kokhim.', at: [2.6, -0.4, -2.1] },
    { label: 'Ossuaries', note: 'Lidded boxes of soft chalk, about as long as a thigh bone. Compass-drawn rosettes are the favourite ornament.', at: [-1.2, -1.4, -2.6] },
    { label: 'Stepped pyramid', note: 'A marker that could be seen from the road. Only a few very rich families built one.', at: [0, 2.8, -8.2] },
  ],
  build(b) {
    const cut = b.cutaway, rock = P.nariChalk, chalk = P.chalkCut, fine = tint(P.chalkCut, 0.02);
    dug(b, [-3.5, 3.5, -4.9, 5.1], SP * -1 + 0.05, 1.8);
    const top = mound(b, { hw: 8.8, zf: ZC, zb: -11.7, yc: YC, H: 0.95, must: [-2.5, 2.5], seed: 41 }, cut);
    // ---- the courtyard
    court(b, [-2.5, 2.5, ZC, 5.8], CT, chalk, { sw: 1.7 });
    boxes(b, [[-2.28, -CT, 3.2, 0.44, 0.42, 4.4], [2.28, -CT, 3.75, 0.44, 0.42, 3.3]], fine, { jitter: false });
    const T = new Bag(), L = new Bag();
    doorWall(T, L, -2.5, 2.5, -CT, 0.05, ZC, 0.6, [-0.4, 0.4, -CT + 0.12, -0.75], false);
    T.put(b, fine, { jitter: false });
    L.put(b, tint(chalk, -0.1), { jitter: false });
    boxes(b, [[0, -0.5, ZC + 0.05, 5, 0.1, 0.1], [0, -0.4, ZC + 0.09, 5, 0.12, 0.18], [0, -0.28, ZC + 0.13, 5, 0.1, 0.26]], tint(fine, 0.03), { jitter: false });
    apron(b, [-6.6, 6.6, ZC - 0.8, 7.4], [[[-2.5, 5.8], [2.5, 5.8], [2.5, ZC], [2.49, ZC - 0.1], [-2.49, ZC - 0.1], [-2.5, ZC]]], { seed: 27, lift: 0.1 });
    b.box(4.98, 0.1, 0.3, tint(rock, -0.02), { at: [0, 0, ZC + 0.05], jitter: false });
    // open in the cutaway, shut in the town
    rollingStone(b, 0.62, [cut ? 1.06 : 0, -CT, ZC + 0.06], 0, { slot: cut ? 2.7 : 2.4 });

    if (cut) {
      const S = new Bag(), W = new Bag(), F = new Bag(), D = new Bag(), Q = rectLine(PITR), n = LINE.length;
      S.sheet(top, YC, [LINE]);
      S.put(b, SLICE, { jitter: false });
      // edge n/2 - 1 is the front wall, which has the door in it
      W.walls(LINE, FL, YC, [n / 2 - 1]);
      doorWall(W, new Bag(), -1.6, 1.6, FL, YC, 0.2, 0.01, [-0.4, 0.4, -CT + 0.12, -0.75], false);
      W.walls(Q, SP, FL);
      W.put(b, tint(chalk, -0.06), { jitter: false });
      F.sheet(LINE, FL, [Q]);
      F.put(b, tint(chalk, -0.1), { jitter: false });
      D.sheet(Q, SP);
      D.put(b, tint(chalk, -0.16), { jitter: false });
      boxes(b, [[0, SP, -0.35, 0.7, 0.33, 0.36]], tint(chalk, -0.04), { jitter: false });
      // one shaft still sealed with its slab; ossuaries on the ledges and in the shafts
      b.box(0.62, 0.85, 0.12, P.mizziLimestone, { at: [0.78, FL, -3.02] });
      ossuary(b, [-1.2, FL, -2.65], 0.05, { lid: 'vaulted' });
      ossuary(b, [-1.22, FL, -1.45], Math.PI / 2, { lid: 'gabled' });
      ossuary(b, [1.22, FL, -1.45], -Math.PI / 2, { lid: 'flat' });
      ossuary(b, [1.2, FL, -2.7], 0, { lid: 'gabled', len: 0.52 });
      ossuary(b, [2.5, FL, -2.12], 0.04, { lid: 'vaulted' });
      ossuary(b, [-2.7, FL, -0.78], 0, { lid: 'flat' });
      ossuary(b, [-0.78, FL, -4.1], Math.PI / 2, { lid: 'vaulted' });
      pots(b, [['flask', 1.2, [0.15, FL, -2.75]], ['flask', 1.1, [-0.1, FL, -2.7]], ['flask', 1.1, [0.32, FL, -2.65]], ['bowl', 0.7, [-1.3, FL, -0.15]]], tint(P.terracotta, 0.05));
      lamp(b, [0, FL, -2.55], 2.4);
      lamp(b, [1.3, FL, -0.1], 1.4);
    } else {
      scrub(b, [[-4.4, -2.4, 0.45, 0.85], [4.6, -3.4, 0.5, 0.8], [-5.2, -6.4, 0.5, 0.7]]);
    }

    // ---- the monument: a stepped pyramid on a square base
    const pz = -8.4, cs = P.mizziLimestone;
    b.box(4.7, 1.05, 4.7, cs, { at: [0, 0, pz] });
    b.box(4.9, 0.14, 4.9, tint(cs, 0.03), { at: [0, 1.05, pz] });
    for (let i = 0; i < 6; i++) b.box(4.0 - i * 0.66, 0.44, 4.0 - i * 0.66, tint(cs, i % 2 ? 0.015 : -0.015), { at: [0, 1.19 + i * 0.44, pz] });
    b.collider(4.9, 4.9, { at: [0, 0, pz] });

    stones(b, [[-8.4, 5.6, 0.7], [8.6, 3.6, 0.8], [5.2, 9.0, 0.5], [-9.8, -3, 0.7]], tint(rock, -0.03));
    scrub(b, [[-8.8, 8.4, 0.5], [9.4, 7.6, 0.5], [-4.6, 9.8, 0.45], [10.2, 0.2, 0.5], [-10.4, 1.4, 0.5], [1.6, 10.2, 0.4], [9.6, -8.4, 0.5]]);
    b.collider(15.6, 6.6, { at: [0, 0, -2.6] });
  },
};
