import { P, donkey, mix, tint, vineRow, type BuildingDef } from '@ah/kit';
import { Bag, STILL, bars, baskets, boxes, ground, groundRound, pots, ring, type P2, type V } from './shared';

/*
 * A sheet of bare rock. The press in use is on the right (its treading floor at the back, the vat towards
 * the front), an older one, dry and weathered, behind it on the left. Both are the kit's rock press, whose
 * outcrop stands 0.35 m up; only the vats go below the ground.
 */
const PX = 3.6, PZ = 2.2; // the press in use
const OX = -7.6, OZ = -6.4; // the older one

export const rockWinepress: BuildingDef = {
  id: 'rock-winepress',
  name: 'Winepress cut in the rock',
  style: 'Early Bronze Age rock-cutting',
  date: 'from about 3300 BC',
  summary:
    'A farmer’s press on the bare limestone below the town. Grapes were trodden with bare feet on a shallow floor cut in the rock; the juice ran through a channel into a small pit, where skins and pips settled, and on into a round vat. ' +
    'Thousands of such floors lie in these foothills. They were cut and used for three thousand years and more, and can be dated only by what fell into them, so the age of any one is seldom known. ' +
    'Wine from southern Canaan went to Egypt in jars at the start of this period, and pieces of pots marked with the name of King Narmer have been dug up at Lod.',
  materials: ['limestone bedrock', 'brushwood', 'clay jars', 'wicker'],
  modelledOn:
    'A generic press of the simplest kind, such as are found all over the foothills. A press near Megiddo, announced in 2025 and dated by its excavators to about 3000 BC, has the same parts: a sloping floor and a vat cut in the bedrock. The shelter and the baskets are guesses, since nothing of that sort survives.',
  lookFor: [
    { label: 'Treading floor', note: 'About 3.5 by 3 metres, cut a hand’s breadth or two into the rock. Two or three people could tread here at once.', at: [PX, 0.45, PZ - 1.1] },
    { label: 'Collecting vat', note: 'A round pit about a metre deep. The juice began to ferment here within hours, and was then poured into jars.', at: [PX, 0.45, PZ + 2.05] },
    { label: 'Settling pit', note: 'A small hollow on the way to the vat. Skins and pips sank in it and the clearer juice flowed on.', at: [PX, 0.45, PZ + 0.95] },
    { label: 'Cup marks', note: 'Small round hollows in rows. They may have steadied jars, or been used for grinding or for offerings; nobody knows.', at: [-2.6, 0.35, 5.6] },
    { label: 'Older floor', note: 'A press given up long before, its edges worn by rain. Such floors were sometimes cleaned out and used again centuries later.', at: [OX, 0.45, OZ - 0.8] },
  ],
  build(b) {
    const rock = b.pick([P.nariChalk, tint(P.nariChalk, -0.03), mix(P.nariChalk, P.mizziLimestone, 0.5)]), soil = mix(P.terraRossa, P.rendzinaSoil, 0.5);
    // ---- the ground: thin red soil with sheets of rock coming through it, clear of the two pits
    const box = (x: number, z: number, w: number, d: number, a = 0): P2[] => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [x + (u * w * Math.cos(a) + v * d * Math.sin(a)) / 2, z + (-u * w * Math.sin(a) + v * d * Math.cos(a)) / 2] as P2);
    groundRound(b, ring(0, 0, 14.4, 15.2, 26, 0.03), [box(PX, PZ, 6.2, 7.8), box(OX, OZ, 5.4, 7.0, 0.18)], mix(P.summerGrass, P.rendzinaSoil, 0.45), 0.04);
    ground(b, ring(-8.9, 5.5, 4.8, 6.6, 15, 0.07), soil, 0.07);
    ground(b, ring(-2.8, 5.4, 2.3, 4.6, 13, 0.12), tint(rock, -0.02), 0.2);
    ground(b, ring(-2.8, 5.4, 2.7, 5.1, 13, 0.12), tint(rock, -0.06), 0.1);
    ground(b, ring(4.6, -8.6, 7.0, 3.6, 17, 0.1), tint(rock, -0.05), 0.12);
    ground(b, ring(6.2, -9.4, 4.0, 2.2, 13, 0.12), rock, 0.27);
    ground(b, ring(5.5, 11, 6.5, 3.2, 15, 0.1), tint(rock, -0.05), 0.12);

    // ---- the press in use: the channels are laid over the kit's rock, which leaves them out where there is a settling pit
    b.winePress(3.5, 5.1, { at: [PX, 0, PZ], form: 'rock', color: rock, settling: true, vatW: 1.15, vatDepth: 1, must: 0x9c3f49 });
    boxes(b, [[PX, 0.34, PZ + 0.62, 0.16, 0.022, 0.44], [PX, 0.34, PZ + 1.36, 0.16, 0.022, 0.2]], mix(P.barnRed, P.mosaicBlack, 0.3), STILL);
    // trodden grapes, pushed to one end
    const G = new Bag();
    for (let i = 0; i < 9; i++) G.turn(PX - 1.35 + (i % 3) * 0.4, PZ - 2.1 + Math.floor(i / 3) * 0.32, [[0.32, 0.0], [0.22, 0.12 + 0.03 * (i % 2)], [0, 0.16]], 6);
    G.put(b, 0x5b3049);
    // ---- the older one, dry, with earth and weeds in it
    b.winePress(2.7, 4.3, { at: [OX, 0, OZ], form: 'rock', color: tint(rock, -0.05), plaster: tint(rock, -0.1), must: false, vatW: 0.95, vatDepth: 0.8, rotY: 0.18 });
    for (const [x, z, r] of [[OX - 0.8, OZ - 1.3, 0.35], [OX + 0.7, OZ - 0.4, 0.26]]) b.blob(r, P.bathaScrub, { at: [x, 0.12, z], stretch: [1.3, 0.7, 1], detail: 0 });

    // ---- cup marks in two rows, and a few by themselves
    const cups: P2[] = [];
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) cups.push([-3.0 + j * 0.62 + 0.05 * Math.sin(i * 3), 3.6 + i * 0.62]);
    cups.push([-1.7, 7.6], [-3.9, 7.9], [-1.5, 3.4]);
    const C = new Bag(), D = new Bag();
    for (const [x, z] of cups) { C.turn(x, z, [[0.2, 0.2], [0.16, 0.215], [0.12, 0.215]], 8); D.turn(x, z, [[0.14, 0.212], [0, 0.212]], 8); }
    C.put(b, tint(rock, 0.02), STILL); D.put(b, tint(rock, -0.3), STILL);

    // ---- the brush shelter, with jars and baskets in its shade
    b.group({ at: [8.6, 0.24, -8.4], rotY: -0.35 }, () => {
      const posts: [V, V, number][] = [];
      for (const x of [-2, 2]) for (const z of [-1.5, 1.5]) posts.push([[x, 0, z], [x + 0.08, z > 0 ? 2.25 : 2.0, z], 0.12]);
      posts.push([[-2.3, 2.25, 1.5], [2.3, 2.25, 1.5], 0.1], [[-2.3, 2.0, -1.5], [2.3, 2.0, -1.5], 0.1]);
      for (let i = 0; i < 6; i++) posts.push([[-2.2 + i * 0.88, 2.36, 1.95], [-2.2 + i * 0.88, 2.02, -1.95], 0.07]);
      bars(b, posts, P.bark);
      for (let i = 0; i < 9; i++) b.blob(0.85, tint(mix(P.bathaScrub, P.reed, 0.45), ((i % 3) - 1) * 0.03), { at: [-1.7 + (i % 3) * 1.7, 2.27 + (Math.floor(i / 3) - 1) * 0.1, -1.25 + Math.floor(i / 3) * 1.25], stretch: [1.15, 0.2, 1], detail: 0, rotY: i });
      pots(b, [[-1.5, 0, -0.9], [-0.9, 0, -1.0], [-0.3, 0, -0.8], [-1.2, 0, -0.35]], [[0.12, 0], [0.3, 0.25], [0.32, 0.5], [0.15, 0.72], [0.2, 0.8], [0, 0.74]], P.terracotta, { n: 8 });
      baskets(b, [[0.9, 0, -0.6], [1.4, 0, 0.1]], 0x5b3049);
    });
    baskets(b, [[PX - 2.45, 0.35, PZ - 1.6], [PX - 2.5, 0.35, PZ - 0.7], [PX + 2.4, 0.35, PZ - 1.4]], 0x5b3049);
    pots(b, [[PX + 2.9, 0.12, PZ + 5.0], [PX + 3.5, 0.12, PZ + 4.8], [PX + 2.3, 0.12, PZ + 5.2]], [[0.12, 0], [0.3, 0.25], [0.32, 0.5], [0.15, 0.72], [0.2, 0.8], [0, 0.74]], P.terracotta, { n: 8 });
    donkey(b, [7.4, 0.12, 11], -2.2, { panniers: 0x5b3049 });

    // ---- vines left to trail on the ground, and scrub and loose stones at the edges
    for (let i = 0; i < 4; i++) vineRow(b, 9.5, [-12.6 + i * 2.1, 0.03, 6.2], Math.PI / 2, { h: 0.6, seed: i + 2 });
    for (let i = 0; i < 12; i++) {
      const [x, z] = [[-13, -13], [-3, -13], [-12.6, -9], [0.6, -12.6], [12.6, -12.8], [13, -4], [12.6, 2], [13, 6.4], [11, 13.6], [2, 13.8], [-3.2, 12.2], [-1.4, -5.6]][i];
      b.lasting(() => { b.blob(b.range(0.35, 0.65), P.bathaScrub, { at: [x, 0.2, z], stretch: [1.3, 0.75, 1.1], detail: 0, rotY: i }); });
      b.blob(b.range(0.2, 0.42), P.fieldStone, { at: [x + b.range(0.8, 1.4), 0.12, z + b.range(-0.6, 0.6)], stretch: [1.2, 0.7, 1], detail: 0, rotY: i * 2 });
    }
    b.noCollide();
  },
};
