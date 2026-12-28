import { P, mix, sheep, tint, type BuildingDef } from '@ah/kit';
import { SLICE, Bag, apron, boxes, dug, hash, lamp, mound, pots, scrub, stones, type Bx, type V, type V2 } from './shared';

/*
 * A cave in a low scarp. The scarp is at z = 0.6; the cave behind it is about 9 x 7 m, its floor at -0.7.
 * In the cutaway the rock is sliced at 1.35, the height of the mouth.
 */
const ZF = 0.6, YC = 1.35, FL = -0.7, CZ = -4.5, MX = 0.95;

export const villageCave: BuildingDef = {
  id: 'village-cave',
  name: 'Burial cave of the first village',
  style: 'Early Bronze Age I, rock-cut',
  date: 'about 3500 to 2800 BC',
  summary:
    'Early farmers on this hill left their dead together in a cave, over many generations. It was a natural hollow in the soft chalk under the hard crust, made larger with stone picks and shut with stones after each burial. ' +
    'Pots, bowls and beads were set down with the dead, so somebody thought that food and ornaments belonged with them; what else they believed is not known. ' +
    'Many of the bones had been burnt, which is rare in this country, and why is disputed. Later people cleared a space, laid a floor of flat stones and went on using the same cave.',
  materials: ['living chalk and its hard crust (nari)', 'field stones', 'clay pots', 'stone and shell beads'],
  modelledOn:
    'Cave 2 I at Gezer, which R. A. S. Macalister opened in the first years of the twentieth century and called the crematorium: an oval room about 9.4 by 7.5 m and nowhere much over 1.5 m high, with ash and burnt human bone up to 30 cm deep near the entrance. He took this for cremation; a recent study suggests that people who cleared the cave for new burials lit the fires. ' +
    'The model makes the cave a little higher and gives it a mouth in a scarp, where the real one had steps cut in the rock.',
  lookFor: [
    { label: 'Cave mouth', note: 'An uneven opening in the scarp, filled with stones between one burial and the next to keep out dogs and robbers.', at: [0.6, 1.0, 0.8] },
    { label: 'Layer of ash', note: 'The dark ground is burnt earth and ash. At Gezer it held the burnt bones of many people; none are shown.', at: [-2.6, -0.5, -4.2] },
    { label: 'Paved half', note: 'Flat stones laid as a clean floor when the cave was used again, some centuries later.', at: [2.5, -0.5, -4.4] },
    { label: 'Jars and bowls', note: 'Handmade pots stand along the wall. Their shapes give the date.', at: [3.6, 0.1, -6.2] },
    { label: 'Cup marks', note: 'Small round hollows ground into the rock beside the entrance, here with a small standing stone, as at Gezer. They may have held offerings of liquid; nobody can be sure.', at: [-3.4, 0.2, 3.2] },
  ],
  build(b) {
    const cut = b.cutaway, rock = P.nariChalk, chalk = P.chalkCut;
    dug(b, [-4.6, 4.6, -8, ZF - 0.8], 0.8, 2.4);
    const top = mound(b, { hw: 10, zf: ZF, zb: -11, yc: YC, H: 2.6, must: [-MX, MX], mouth: true, seed: 4 }, cut);

    // the way in, shared by both forms
    const In = new Bag(), jl: V2[] = [[-MX, ZF], [-0.8, -1.25]], jr: V2[] = [[0.75, -1.2], [MX, ZF]];
    for (const [p, q] of [jl, jr]) In.quad([p[0], -0.7, p[1]], [q[0], -0.7, q[1]], [q[0], YC, q[1]], [p[0], YC, p[1]]);
    In.put(b, tint(chalk, -0.08), { jitter: false });
    boxes(b, [[0, -0.9, 0.2, 1.9, 0.98, 0.9], [0, -0.9, -0.55, 1.75, 0.65, 0.6], [0, -0.9, -1.1, 1.7, 0.4, 0.5]], tint(rock, -0.07));
    // stones that shut it, half taken down
    const heap: [number, number, number, number?][] = [];
    for (let i = 0; i < 15; i++) heap.push([-0.8 + (i % 5) * 0.32 + hash(i) * 0.1, 0.42 - Math.floor(i / 5) * 0.04, 0.44, 0.08 + Math.floor(i / 5) * 0.25 * (i % 5 < 3 ? 1.1 : 0.25)]);
    for (const p of [[1.7, 1.3, 0.5], [2.2, 1.0, 0.42], [1.5, 1.9, 0.38], [2.6, 1.6, 0.5], [2.1, 1.7, 0.45], [-1.7, 1.2, 0.36]] as [number, number, number][]) heap.push([...p, 0.08]);
    stones(b, heap, P.fieldStone);
    if (!cut) b.box(1.8, YC, 0.05, tint(rock, -0.45), { at: [0, 0, -0.2], jitter: false, glow: false });

    if (!cut) {
      scrub(b, [[-4, -3, 0.5, 2.45], [2.5, -2.4, 0.55, 2.4], [5.2, -4.4, 0.5, 2.05], [-1, -5.4, 0.6, 2.6], [-6, -4.6, 0.45, 1.95], [1.4, -7.4, 0.5, 2.15]]);
      stones(b, [[-2, -1.8, 0.8, 2.25], [4, -6.4, 0.7, 2.0]], tint(rock, -0.04));
    }
    if (cut) {
      // ---- the cave: an uneven oval, open to the mouth
      const cave: V2[] = [];
      for (let i = 1; i < 20; i++) { const a = (i / 20) * Math.PI * 2, k = 0.93 + 0.14 * hash(i, 3), e = i === 1 || i === 19 ? 0.96 : 1; cave.push([-Math.sin(a) * 4.7 * k * e, CZ + Math.cos(a) * 3.5 * k * e]); }
      cave[0] = [-1.35, -1.35]; cave[18] = [1.3, -1.3];
      const S = new Bag(), W = new Bag(), F = new Bag(), A = new Bag();
      // the outline of the rock at the slice, turning in at the mouth and round the cave
      S.sheet([...top.slice(0, 4), jl[1], ...cave, jr[0], ...top.slice(4)], YC);
      S.put(b, SLICE, { jitter: false });
      const line: V2[] = [jl[1], ...cave, jr[0]];
      W.walls(line, FL, YC, [line.length - 1]);
      W.put(b, tint(chalk, -0.07), { jitter: false });
      F.sheet(line, FL);
      F.put(b, mix(P.rendzinaSoil, chalk, 0.4), { jitter: false });
      // a roof shaft is not shown; ash on the left, thickest by the mouth
      const ash: V2[] = [];
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, k = 0.85 + 0.25 * hash(i, 11); ash.push([-2.35 + Math.sin(a) * 1.75 * k, -4.2 + Math.cos(a) * 2.35 * k]); }
      A.sheet(ash, FL + 0.05);
      ash.forEach((p, i) => { const q = ash[(i + 1) % 12]; A.quad([p[0], FL, p[1]], [q[0], FL, q[1]], [q[0], FL + 0.05, q[1]], [p[0], FL + 0.05, p[1]]); });
      A.put(b, 0x5f5a54);
      const A2 = new Bag();
      A2.sheet(ash.map(([x, z]) => [-2.6 + (x + 2.35) * 0.5, -4.6 + (z + 4.2) * 0.45] as V2), FL + 0.07);
      A2.put(b, 0xa7a197);
      // paving on the right, with a low kerb of stones between
      const pave: Bx[] = [], kerb: [number, number, number, number][] = [];
      for (let i = 0; i < 5; i++) for (let k = 0; k < 6; k++) {
        const x = 0.75 + i * 0.72 + hash(i, k) * 0.08, z = -6.7 + k * 0.76 + hash(k, i) * 0.08;
        if (Math.hypot(x / 4.3, (z - CZ) / 3.1) > 0.93) continue;
        pave.push([x, FL, z, 0.62 + 0.08 * hash(i, k + 9), 0.07 + 0.03 * hash(k, i + 4), 0.66]);
      }
      boxes(b, pave, tint(P.mizziLimestone, 0.02));
      for (let i = 0; i < 9; i++) kerb.push([0.15 + hash(i, 6) * 0.15, -7.4 + i * 0.55, 0.5, FL]);
      stones(b, kerb, P.fieldStone);
      // what was left with the dead
      const y = FL + 0.09;
      const J: ['jar' | 'jug' | 'bowl', number, V][] = [
        ['jar', 1, [1.3, y, -7.1]], ['jar', 0.85, [2.0, y, -6.9]], ['jar', 1.05, [2.7, y, -6.6]], ['jar', 0.8, [3.35, y, -6.1]], ['jug', 1, [3.75, y, -5.5]], ['bowl', 1.1, [3.8, y, -4.9]], ['bowl', 1, [3.4, y, -4.3]], ['jug', 1.1, [3.85, y, -3.7]], ['jar', 0.8, [3.4, y, -2.9]],
      ];
      pots(b, J, P.terracotta);
      pots(b, [['jar', 0.75, [-4.05, FL, -5.6]], ['bowl', 1, [-3.4, FL, -6.6]], ['jug', 1.1, [-2.6, FL, -7.1]], ['bowl', 0.9, [-1.8, FL, -7.2]], ['jar', 0.7, [-0.9, FL, -7.35]]], tint(P.terracotta, -0.1));
      const beads = [P.frescoRed, P.faienceBlue, P.mosaicWhite];
      for (let i = 0; i < 9; i++) b.sphere(0.05, beads[i % 3], { at: [2.3 + Math.sin(i * 0.7) * 0.2, y + 0.04, -4.4 + Math.cos(i * 0.7) * 0.2], segs: 5 });
      lamp(b, [2.9, y, -5.2], 2.4);
    }

    // ---- the ground in front: bare rock with cup marks, a small standing stone, scrub, a few sheep
    apron(b, [-7.2, 7.2, ZF - 1, 4.6], [], { seed: 5, lift: 0.08 });
    const cups = new Bag();
    for (const [x, z, r] of [[-3.4, 3.2, 0.16], [-2.8, 2.7, 0.11], [-3.9, 2.6, 0.12], [-3.0, 3.7, 0.1], [-4.4, 3.3, 0.14], [-2.3, 3.3, 0.09], [-3.6, 2.0, 0.1], [-4.5, 2.2, 0.09]]) {
      cups.sheet(Array.from({ length: 9 }, (_, i): V2 => [x + Math.sin((i / 9) * 6.283) * r, z + Math.cos((i / 9) * 6.283) * r]), 0.09);
    }
    cups.put(b, tint(rock, -0.3), { jitter: false });
    b.standingStone(0.75, P.mizziLimestone, { at: [-1.75, 0.06, 1.7], form: 'pillar', head: 'round', seed: 3 });
    stones(b, [[5.2, 2.6, 0.9], [6.8, 4.8, 0.7], [-7.4, 3.6, 0.8], [-8.8, 6.4, 0.6], [8.6, 2.2, 1.0], [3.4, 6.8, 0.5]], tint(rock, -0.04));
    scrub(b, [[7.6, 3.6, 0.5], [-7.0, 5.2, 0.55], [-9.4, 4.4, 0.45], [9.8, 5.8, 0.5], [5.0, 8.2, 0.42], [-4.0, 8.6, 0.5], [-10.4, 1.6, 0.6], [10.8, 0.8, 0.5]]);
    sheep(b, [6.4, 0, 7.4], 2.2, { grazing: true });
    sheep(b, [8.4, 0, 8.8], 0.6);
    sheep(b, [-6.4, 0, 9.4], -1.2, { grazing: true });
    b.collider(7.8, 11, { at: [-5.2, 0, -5.2] });
    b.collider(7.8, 11, { at: [5.2, 0, -5.2] });
    b.collider(3, 10, { at: [0, 0, -5.4] });
  },
};
