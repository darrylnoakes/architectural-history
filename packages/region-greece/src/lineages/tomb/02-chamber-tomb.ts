import { P, mix, oliveTree, tint, type BuildingDef } from '@ah/kit';
import { Bag, CUT, EARTH, ROCK, SLICE, apron, boxes, doorWall, dug, heap, mound, paintedJar, pots, rectLine, scrub, stones, type Bx, type V2 } from './shared';

/*
 * The passage runs from z = 9 down to the door at z = -2.8, 2.45 m below the ground; the chamber lies behind it,
 * z = -3.6 to -7.6, x = -2.5 to 2.5, under a rise of rock. Sliced at 0.1.
 */
const ZD = -2.8, ZA = -3.6, ZB = -7.6, Z0 = 9, HX = 0.9, CX = 2.5, YC = 0.1, FL = -2.45, EAVE = -0.75, RIDGE = 0.75;

export const chamberTomb: BuildingDef = {
  id: 'chamber-tomb',
  name: 'Chamber tomb',
  style: 'Mycenaean, rock-cut',
  date: 'about 1450 to 1200 BC',
  summary:
    'A family tomb cut into soft rock. A sloping passage leads down to a small door, and behind it is a room for the dead. After each funeral the door was walled up with stones and earth was thrown back into the passage; at the next death it was all dug out again. ' +
    'Tombs of this kind served for generations. Older bones were swept into a corner or a pit to make room, and the cups and jars left with them were moved aside too. ' +
    'Hundreds lie in the hillsides round Mycenae and the other citadels, in groups that may each have belonged to one district or kin. The poor are hard to find: most graves of the age that we know belonged to people who could pay for the digging.',
  materials: ['living rock', 'field stones for the blocking wall', 'painted pottery', 'bronze'],
  modelledOn:
    'A tomb of ordinary good size, not a copy of one. About three hundred are known round Mycenae, dug by Christos Tsountas from the 1880s and by Alan Wace in 1920 to 1923; Carl Blegen dug a large cemetery at Prosymna near the Heraion of Argos in 1925 and in 1927 to 1928. In a tomb at Dendra near Midea a Greek and Swedish team found a complete suit of bronze armour in 1960. The passage here is about 12 m long; one at Mycenae is over 35 m.',
  lookFor: [
    { label: 'Passage (dromos)', note: 'An open cutting about 12 m long, sloping down into the hill. It let the funeral walk to the door.', at: [0, -0.7, 4.4] },
    { label: 'Blocked door', note: 'A wall of loose stones closed the doorway between funerals. Here part of it has been taken down.', at: [0, -0.9, -2.6] },
    { label: 'Roof like a gable', note: 'The rock ceiling was sometimes cut to slope both ways like the roof of a house. Other tombs have a flat or a domed one.', at: [0, 0.6, -6.7] },
    { label: 'Bench', note: 'A ledge of rock left along the wall, for a body or for offerings.', at: [-2.0, -1.8, -5.4] },
    { label: 'Pit in the floor', note: 'A grave under slabs. Pits held single burials, or the bones of earlier ones when the room was needed.', at: [1.3, -2.3, -5.6] },
  ],
  build(b) {
    const cut = b.cutaway, turf = mix(P.bathaScrub, P.rendzinaSoil, 0.4), inside = tint(CUT, -0.05);
    dug(b, [-CX, CX, ZB, ZA], 2.68, 1.6, tint(CUT, -0.14));
    dug(b, [-HX, HX, ZB, Z0], 2.68, 0.8, tint(CUT, -0.14));
    const top = mound(b, { hw: 9.4, zf: ZD, zb: -11, yc: YC, H: 2.3, must: [-HX, HX], mouth: true, seed: 8, turf, color: ROCK }, cut);
    // ---- the passage: two upright sides and a sloping floor
    const W = new Bag(), F = new Bag();
    for (const s of [1, -1]) W.quad([s * HX, YC, Z0], [s * HX, YC, ZD], [s * HX, FL, ZD], [s * HX, YC - 0.01, Z0]);
    const n = 10;
    for (let i = 0; i < n; i++) {
      const z1 = Z0 + ((ZD - Z0) * i) / n, z2 = Z0 + ((ZD - Z0) * (i + 1)) / n, y1 = YC + ((FL - YC) * i) / n, y2 = YC + ((FL - YC) * (i + 1)) / n;
      F.quad([-HX, y1, z1], [HX, y1, z1], [HX, y2, z2], [-HX, y2, z2]);
      b.deck(HX * 2, z1 - z2 + 0.02, (y1 + y2) / 2, { at: [0, 0, (z1 + z2) / 2] });
    }
    W.put(b, tint(CUT, -0.03), { jitter: false });
    F.put(b, tint(EARTH, 0.03), { jitter: false });
    const T = new Bag(), L = new Bag();
    doorWall(T, L, -HX, HX, FL, YC, ZD, ZD - ZA, [-0.45, 0.45, FL, -0.6], false);
    T.put(b, tint(CUT, -0.01), { jitter: false });
    L.put(b, tint(CUT, -0.12), { jitter: false });
    apron(b, [-3.3, 3.3, ZD - 0.7, 11.1], [[[-HX, Z0], [HX, Z0], [HX, ZD], [HX - 0.01, ZD - 0.1], [-HX + 0.01, ZD - 0.1], [-HX, ZD]]], { seed: 5, color: mix(ROCK, EARTH, 0.55) });
    // shoulders of bare rock on each side of the front
    for (const s of [1, -1]) apron(b, [s > 0 ? 1.1 : -4.7, s > 0 ? 4.7 : -1.1, ZD - 0.7, ZD + 1.7], [], { seed: 7 + s, lift: 0.13, color: mix(ROCK, EARTH, 0.4) });
    if (cut) {
      const room = rectLine([-CX, CX, ZB, ZA]), pit: V2[] = rectLine([0.75, 1.75, -6.7, -4.6]);
      const S = new Bag(), R = new Bag(), G = new Bag(), D = new Bag(), B: Bx[] = [];
      S.sheet(top, YC, [room]);
      S.put(b, SLICE, { jitter: false });
      R.walls(room, FL, YC, [0]);
      for (const [x0, x1, y0, y1] of [[-CX, -0.45, FL, YC], [0.45, CX, FL, YC], [-0.45, 0.45, -0.6, YC]]) R.quad([x0, y0, ZA], [x1, y0, ZA], [x1, y1, ZA], [x0, y1, ZA]);
      R.put(b, inside, { jitter: false });
      G.sheet(room, FL, [pit]);
      G.put(b, tint(EARTH, 0.05), { jitter: false });
      D.walls(pit, FL - 0.42, FL);
      D.sheet(pit, FL - 0.42);
      D.put(b, tint(CUT, -0.2), { jitter: false });
      // the back of the roof is left standing, to show its two slopes
      b.extrude([[-CX, EAVE], [0, RIDGE], [CX, EAVE], [3.4, EAVE], [3.3, 0.75], [2.1, 1.45], [0.5, 1.75], [-1.2, 1.6], [-2.8, 1.0], [-3.5, EAVE]], 1.2, tint(ROCK, -0.02), { at: [0, 0, ZB + 0.55], jitter: false });
      const E = new Bag();
      E.quad([-CX, FL, ZB + 0.02], [CX, FL, ZB + 0.02], [CX, EAVE, ZB + 0.02], [-CX, EAVE, ZB + 0.02]);
      E.tri([-CX, EAVE, ZB + 0.02], [CX, EAVE, ZB + 0.02], [0, RIDGE, ZB + 0.02]);
      E.put(b, tint(CUT, 0.03), { jitter: false });
      // benches: along the left wall and the back
      B.push([-2.0, FL, -5.5, 1.0, 0.5, 3.4], [0.5, FL, -7.25, 4.0, 0.4, 0.7]);
      boxes(b, B, tint(CUT, -0.01), { jitter: false });
      // slabs over the pit, one drawn aside
      boxes(b, [[1.25, FL, -5.0, 1.25, 0.1, 0.68], [2.0, FL + 0.02, -6.2, 0.62, 0.1, 1.1]], P.citadelStone);
      // an older burial swept into the corner, a few pale sticks
      const O = new Bag();
      for (let i = 0; i < 7; i++) O.box([1.95 + 0.09 * (i % 3), FL + 0.02 + i * 0.03, -4.05 + 0.1 * ((i * 2) % 3), 0.42, 0.045, 0.05], i * 0.9);
      O.put(b, P.limewash, { jitter: false });
      // offerings
      const y = FL + 0.4;
      paintedJar(b, [-0.9, y, -7.25], 0.55, [[0.3, 0.36], [0.44, 0.6], [0.92, 1]], { paint: P.frescoRed });
      paintedJar(b, [-0.35, y, -7.3], 0.46, [[0.2, 0.26], [0.34, 0.4], [0.5, 0.56]], { paint: P.frescoRed });
      paintedJar(b, [0.95, y, -7.25], 0.6, [[0.24, 0.3], [0.5, 0.62]], { paint: P.frescoRed });
      pots(b, [['bowl', 0.8, [0.2, y, -7.2]], ['chalice', 1, [0.5, y, -7.25]], ['chalice', 0.9, [1.6, y, -7.2]], ['jug', 0.9, [2.1, y, -7.25]], ['bowl', 0.8, [2.05, FL, -3.95]]], tint(P.corinthTile, -0.02));
      b.loose(() => { boxes(b, [[-1.95, FL + 0.5, -4.3, 0.07, 0.03, 0.75], [-1.95, FL + 0.5, -4.0, 0.22, 0.035, 0.05]], P.bronze); });
      pots(b, [['jug', 0.7, [-2.2, FL + 0.5, -6.8]]], P.bronze);
      stones(b, [[-0.28, -3.15, 0.42, FL], [0.16, -3.2, 0.46, FL], [-0.05, -3.1, 0.4, FL + 0.3], [0.62, -2.35, 0.36, FL + 0.1], [0.66, -1.8, 0.32, FL + 0.2], [-0.66, -2.0, 0.34, FL + 0.18]], P.fieldStone);
    } else {
      b.box(0.9, 1.85, 0.05, tint(ROCK, -0.42), { at: [0, FL, ZD - 0.42], jitter: false });
      const St: [number, number, number, number][] = [];
      for (let r = 0; r < 6; r++) for (const x of r % 2 ? [-0.27, 0.05, 0.31] : [-0.16, 0.2]) St.push([x, ZD - 0.18, r % 2 ? 0.34 : 0.42, FL + r * 0.3]);
      stones(b, St, P.fieldStone);
      scrub(b, [[-3.2, -5.6, 0.5, 2.0], [2.8, -5.2, 0.5, 2.05], [0.4, -8.4, 0.5, 1.75], [6.2, -6.4, 0.45, 1.3]]);
      stones(b, [[-5.6, -5.4, 0.8, 1.5], [1.2, -6.8, 0.7, 2.15]], tint(ROCK, -0.04));
    }
    // ---- the earth thrown out of the passage, and the hillside
    const H = new Bag();
    heap(H, 4.0, 5.4, 4.2, 2.2, 0.8, 1.45);
    heap(H, -3.9, 6.6, 3.0, 1.8, 0.55, 1.7);
    H.put(b, tint(EARTH, -0.03));
    oliveTree(b, 4.8, [-8.4, 0, 6.6], { seed: 3 });
    b.tree(7.2, { at: [-9.8, 0, -8.6], kind: 'cypress', jitter: false });
    scrub(b, [[7.4, 8.8, 0.5], [-6.6, 10, 0.45], [-9.6, 1.2, 0.5], [9.8, -1.2, 0.5]]);
    stones(b, [[6.8, 1.2, 0.6], [-6.4, 0.6, 0.55], [-10, 9.2, 0.5]], tint(ROCK, -0.03));
    b.collider(18, 7.6, { at: [0, 0, -6.9] });
  },
};
