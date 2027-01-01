import { P, cow, mix, nileBoat, shaduf, sphinx, tint, type BuildingDef, type Builder } from '@ah/kit';
import { FOOT, UP, WATER, crop, donkeys, farPalms, grainHeap, hull, jars, natural, oars, path, person, plank, quad, reeds, ripple, rope, sacks, shore, skiff, soup, squareSail, steering } from './shared';

const stone = P.silsilaSandstone;
const silt = mix(P.nileMud, P.desertSand, 0.36);
/** Height of the platform, and its near and far edges. */
const T = 1.3;
const Z0 = -60;
const Z1 = -48;

/** A wedge from [x, za, ya] down to [x, zb, yb], w wide, standing on the bed. */
function slope(b: Builder, x: number, w: number, za: number, ya: number, zb: number, yb: number, color: number): void {
  const [a, c] = [x - w / 2, x + w / 2];
  const foot = (z: number) => Math.min(natural(z), 0) - 0.15;
  const s: number[] = [];
  quad(s, [a, ya, za], [a, yb, zb], [c, yb, zb], [c, ya, za]);
  for (const k of [a, c]) quad(s, [k, foot(za), za], [k, foot(zb), zb], [k, yb, zb], [k, ya, za]);
  for (const [z, y] of [[za, ya], [zb, yb]]) quad(s, [a, foot(z), z], [c, foot(z), z], [c, y, z], [a, y, z]);
  soup(b, s, color);
}

/** The god's river boat: gilded, its two ends curling up into a flower, a shrine amidships behind a canopy. */
function godsBoat(b: Builder, x: number, z: number): void {
  const gold = P.giltElectrum;
  hull(b, [x, WATER, z], UP, { L: 17, W: 3.3, side: 0.75, bow: 2.3, stern: 2.5, curl: 4.4, tipBow: 0.1, tipStern: 0.1, color: gold, strake: P.egyptianBlue, deck: P.cedarMast, rim: P.reliefRed, n: 12 }, (y) => {
    // the flowers at bow and stern
    b.cyl(0.16, 0.8, P.reliefGreen, { at: [0, 2.85, 8.45], rTop: 0.5, segs: 7, rot: [0.35, 0, 0] });
    b.cyl(0.16, 0.8, P.reliefGreen, { at: [0, 3.05, -8.45], rTop: 0.5, segs: 7, rot: [-0.35, 0, 0] });
    // the shrine: a small batter-walled house with a hollow cornice, curtained
    b.batterWall(1.9, 1.9, 2.5, gold, { at: [0, y, -0.4], batter: 0.05, cavetto: 0.42, door: { w: 0.75, h: 1.45, color: P.linenSail, frame: P.reliefRed } });
    // a canopy on slender poles round it
    for (const kz of [-2.0, 1.4]) b.sym((k) => b.cyl(0.055, 3.0, P.egyptianBlue, { at: [k * 1.2, y, kz], segs: 5, jitter: false }));
    b.box(2.5, 0.12, 3.7, P.reliefRed, { at: [0, y + 3.0, -0.3] });
    b.box(2.6, 0.12, 3.8, P.egyptianBlue, { at: [0, y + 3.12, -0.3] });
    for (const kz of [4.2, -3.9]) b.box(0.07, 1.5, 0.07, P.cedarMast, { at: [0.6, y, kz] });
    b.sym((k) => steering(b, 17, y, k * 0.8, gold));
    for (const [px, pz] of [[0.5, 2.5], [-0.5, 2.7], [0, 4.6], [0.2, -3.6]]) person(b, [px, y, pz], pz < 0 ? 0 : 0.2, { cloth: P.gypsumWhite, head: 0x8a5a3c });
  });
}

export const templeQuay: BuildingDef = {
  id: 'temple-quay',
  name: 'Temple quay',
  style: 'New Kingdom to Ptolemaic',
  date: 'about 1400 BC',
  summary:
    'Stone comes to the river for the god’s sake, not for trade. Several times a year the image of the god leaves the temple in a small shrine, is carried down a paved way and goes aboard a gilded boat, to visit another god or to be seen by the people. ' +
    'The platform keeps this dry at every level of the river: its walls stand in the water, and a ramp at the side serves when the Nile is low. ' +
    'Everyone else still uses the mud. Beside the quay grain boats push their bows into the bank, bringing in the harvest of the temple’s own fields. ' +
    'No quay has been found that belongs to a town just like this one. The plan follows the quay at Karnak and those drawn in New Kingdom tombs.',
  materials: ['sandstone blocks', 'gilded cedar', 'Nile silt', 'linen'],
  modelledOn: 'The platform before the temple of Karnak, at a reduced scale, with details from boats painted in Theban tombs; generic for this town',
  lookFor: [
    { label: 'Quay platform', note: 'A block of sandstone with leaning walls. The marks on its face stand for flood levels: at Karnak the priests cut the height of more than forty floods into the quay between about 950 and 650 BC.', at: [2.6, 0.2, -47.7] },
    { label: 'Ramp', note: 'It goes down along the side of the platform, so that people can reach a boat, or fetch water for the temple, when the river is low.', at: [8.6, 0.9, -54.4] },
    { label: 'Boat of the god', note: 'Gilded wood, with a flower at each end and the shrine under a canopy. Texts at Edfu tell how the goddess of Dendera sailed there every summer for a feast of about two weeks.', at: [1, 3.6, -44.2] },
    { label: 'Processional way', note: 'A paved road between sphinxes leads from the quay to the temple gate. The image went along it on the shoulders of priests.', at: [0, 0.5, -69] },
    { label: 'Grain boats', note: 'Working boats carry a low, very wide square sail between two yards. They need no quay: the bow goes into the mud and a plank goes ashore.', at: [-11.2, 1.2, -46.5] },
    { label: 'Shaduf', note: 'On the far bank a bucket on a weighted pole lifts water to the fields. It appears in tomb paintings from about 1400 BC.', at: [5.6, 2.2, 61.2] },
  ],
  build(b) {
    b.noCollide();
    const f = shore(b, { s: -1, land: 65, toe: 44, x0: -14.8, x1: -5, color: silt, seed: 4 });
    shore(b, { s: -1, land: 65, toe: 50.5, x0: 5, x1: 14.8, color: silt, seed: 2 });

    // the platform in the water, its parapet, and the two small obelisks where the paved way comes in
    b.batterWall(14.4, T - FOOT, 12.4, stone, { at: [0, FOOT, (Z0 + Z1) / 2], batter: 0.05, courses: 0.62 });
    b.box(13.6, 0.14, 11.8, tint(stone, 0.05), { at: [0, T - 0.02, (Z0 + Z1) / 2] });
    const joints: number[] = [];
    for (const x of [-4.5, -2.2, 2.2, 4.5]) quad(joints, [x - 0.04, T + 0.13, Z0 + 0.4], [x - 0.04, T + 0.13, Z1 - 0.4], [x + 0.04, T + 0.13, Z1 - 0.4], [x + 0.04, T + 0.13, Z0 + 0.4]);
    for (const z of [-57.4, -54.6, -51.8]) quad(joints, [-6.5, T + 0.13, z], [6.5, T + 0.13, z], [6.5, T + 0.13, z + 0.08], [-6.5, T + 0.13, z + 0.08]);
    soup(b, joints, tint(stone, -0.08));
    b.deck(13.4, 11.6, T + 0.12, { at: [0, 0, -54] });
    const par = tint(stone, 0.02);
    for (const [x, z, w, d] of [[-6.5, -54, 0.5, 11.2], [6.5, -51.7, 0.5, 6.6], [-4.3, -48.6, 4.8, 0.5], [4.3, -48.6, 4.8, 0.5]]) {
      b.box(w, 0.62, d, par, { at: [x, T + 0.1, z] });
      b.log(0.27, Math.max(w, d) + 0.04, tint(par, 0.03), { at: [x, T + 0.48, z], axis: d > w ? 'z' : 'x', segs: 8 });
    }
    // flood marks on the river face: short strokes at different heights
    const marks: number[] = [];
    for (let i = 0; i < 11; i++) {
      const [x, y] = [1.0 + i * 0.44, -0.75 + ((i * 7) % 11) * 0.13];
      const z = -47.79 - 0.05 * (y - FOOT) + 0.03;
      quad(marks, [x, y, z], [x + 0.36, y, z], [x + 0.36, y + 0.07, z], [x, y + 0.07, z]);
    }
    soup(b, marks, tint(stone, -0.22));
    b.sym((k) => b.obelisk(5.2, P.aswanGranite, { at: [k * 5.1, T + 0.1, -58.6], tip: P.giltElectrum, marks: tint(P.aswanGranite, -0.12) }));

    // the ramp along the side, from the top of the platform into the water, and its low outer wall
    slope(b, 8.5, 3.0, -57.6, T + 0.1, -45.8, -1.95, tint(stone, 0.02));
    b.box(3.0, T + 0.25, 2.2, tint(stone, 0.02), { at: [8.5, -0.15, -58.7] });
    for (let i = 0; i < 6; i++) b.box(0.45, 1.1, 1.98, par, { at: [9.95, T - 0.55 - ((i + 0.5) * 3.35) / 6, -56.65 + i * 1.965] });
    for (let i = 0; i < 6; i++) b.deck(2.6, 2, T + 0.1 - ((i + 0.5) * 3.35) / 6, { at: [8.5, 0, -56.6 + i * 1.965] });

    // the paved way: a gentle ramp off the platform, then slabs between two rows of sphinxes
    slope(b, 0, 5.4, Z0 + 0.1, T + 0.1, -65.6, 0.14, tint(stone, 0.03));
    b.box(5.4, 0.14, 9.4, tint(stone, 0.03), { at: [0, 0, -70.2] });
    const slab: number[] = [];
    for (let z = -74.2; z < -65.6; z += 1.4) quad(slab, [-2.7, 0.155, z], [2.7, 0.155, z], [2.7, 0.155, z + 0.08], [-2.7, 0.155, z + 0.08]);
    soup(b, slab, tint(stone, -0.07));
    for (const z of [-68.2, -72.4]) b.sym((k) => sphinx(b, 2.4, [k * 4.2, 0, z], -k * (Math.PI / 2), { color: tint(stone, 0.03) }));
    b.deck(5.2, 5.6, 0.72, { at: [0, 0, -62.8] });

    // the god's boat at the front, with a towing boat ahead, and priests waiting
    godsBoat(b, 1, -44.6);
    b.loose(() => b.beam([0, T + 0.14, -48.3], [0.4, 0.4, -46.0], 1.3, 0.1, P.cedarMast));
    rope(b, [-6.2, T + 0.5, -48.4], [-6.6, 0.6, -45.2], 0.1);
    rope(b, [6.2, T + 0.5, -48.4], [7.6, 0.6, -45.2], 0.1);
    for (const [x, z, r] of [[-1.2, -51, 0], [1.2, -51.2, 0], [0, -53.6, 0]]) person(b, [x, T + 0.12, z], r, { cloth: P.gypsumWhite, head: 0x8a5a3c });
    // the portable shrine on their poles
    b.loose(() => b.sym((k) => b.box(0.1, 0.1, 4.0, P.cedarMast, { at: [k * 0.45, T + 1.42, -52.2] })));
    b.loose(() => b.batterWall(0.95, 0.95, 1.2, P.giltElectrum, { at: [0, T + 1.52, -52.2], batter: 0.05, cavetto: 0.24 }));
    // torches for a feast night
    for (const [x, z] of [[-6.0, -49.2], [6.0, -49.2], [-3.2, -66.2], [3.2, -66.2]]) {
      const y = z > -60 ? T + 0.12 : 0;
      b.cyl(0.07, 1.7, P.cedarMast, { at: [x, y, z], segs: 5 });
      b.cyl(0.1, 0.16, P.bronze, { at: [x, y + 1.66, z], rTop: 0.2, segs: 6 });
      b.loose(() => b.cone(0.13, 0.34, P.windowLit, { at: [x, y + 1.8, z], segs: 5, jitter: false }));
      b.light([x, y + 0.05, z], 4.5, 0xff9a3c);
    }

    // the mud bank beside the quay: two grain boats, planks, a heap, a scribe and donkeys
    nileBoat(b, 'wooden', [-11.2, WATER, -47.6], Math.PI, { len: 11, sail: false, load: P.wheatStubble, cabin: true });
    plank(b, [-11.2, 0.1, -53.0], [-11.0, f(-55.4) + 0.12, -56.2]);
    grainHeap(b, [-11.4, 0.05, -60.4], 1.7);
    grainHeap(b, [-9.3, 0.05, -62.0], 1.1);
    sacks(b, [-8.6, 0.05, -58.9], 0.2, 3, P.linenSail);
    person(b, [-11.0, f(-54.6), -57.4], Math.PI, { bare: true, load: P.linenSail });
    person(b, [-12.8, 0.05, -61.2], 1.0, { bare: true });
    person(b, [-9.2, 0.05, -60.4], -1.6, { cloth: P.gypsumWhite });
    donkeys(b, [-10.6, 0.03, -66.2], Math.PI, 1, P.wheatStubble);
    jars(b, [12.6, 0.05, -60.2], 3, 4, { h: 0.9, r: 0.21, color: 0xb98562 });
    person(b, [8.5, -0.42, -51.2], Math.PI, { load: P.terracotta });

    // on the river: a boat with the wide New Kingdom sail bound upstream, and a skiff
    hull(b, [-1, WATER, -6], UP, { L: 15, W: 3.7, side: 0.65, bow: 1.4, stern: 1.6, curl: 3, tipBow: 0.12, tipStern: 0.18, color: P.cedarMast, strake: P.reliefYellow }, (y) => {
      squareSail(b, 0.6, y, { w: 9.2, h: 4.6, mast: 7.0, foot: 1.8, brace: -0.65 });
      b.sym((k) => steering(b, 15, y, k * 0.9));
      b.box(2.1, 1.3, 2.3, P.reedMat, { at: [0, y, -3.2] });
      for (const kz of [5.4, -5.6]) b.box(1.3, 0.9, 1.3, P.reliefRed, { at: [0, y + 0.1, kz] });
      person(b, [0.3, y + 0.3, -4.9], 0, { bare: true });
      person(b, [-0.6, y, 3.4], 0, { bare: true });
    });
    hull(b, [2, WATER, 21], Math.PI / 2, { L: 11, W: 2.6, side: 0.55, bow: 1.1, stern: 1.2, color: tint(P.cedarMast, 0.04), tipBow: 0.12, tipStern: 0.18 }, (y) => {
      oars(b, 2.6, y, [2.4, 1.2, 0, -1.2, -2.4], 2.6);
      steering(b, 11, y, 0.7);
      b.box(1.5, 0.7, 5.0, P.papyrusGreen, { at: [0, y, -0.3] });
      person(b, [0, y + 0.2, -4.2], 0, { bare: true });
    });
    skiff(b, [8, WATER, 38], 0.6, 5);

    // the far bank
    shore(b, { s: 1, land: 61, toe: 47, x0: -13, x1: 14, color: tint(silt, 0.02), seed: 5 });
    path(b, 1.5, 1.8, 60, 75, silt);
    crop(b, -7.6, 0, 63.5, 74.4, P.wheatGreen, 0.55);
    crop(b, 3.4, 10.6, 65.5, 74.4, P.wheatStubble, 0.6);
    farPalms(b);
    shaduf(b, [5.6, 0, 59.6], Math.PI);
    cow(b, [-10.4, 0.05, 62.6], 1.2, { color: 0x9a6b4a });
    person(b, [6.2, 0.05, 61.4], Math.PI, { bare: true });
    person(b, [1.6, 0.07, 65.0], Math.PI, { load: P.reedMat });
    for (const [x, z] of [[-13.6, -51], [13.4, -50.4], [13.4, 50.6], [-12.6, 50.4], [-10.6, 48.6]]) reeds(b, x, z, 9);
    for (const [x, z] of [[-6, 12], [8, -22], [-9, -30], [4, 32], [9, 4]]) ripple(b, x, z, 2.6);
  },
};
