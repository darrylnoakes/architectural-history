import { P, donkey, mix, tint, tipTruck, type BuildingDef } from '@ah/kit';
import { BASIN, ROW_Z, cobbles, hash, spoil, stoneRow } from './shared';

const DEPTH = 0.8;

export const dugHighPlace: BuildingDef = {
  id: 'dug-high-place',
  name: 'High place dug out',
  style: 'Excavated ancient monument',
  date: '1905',
  summary:
    'The Irish archaeologist R. A. S. Macalister worked on the mound of Gezer from 1902 to 1905 and from 1907 to 1909 for the Palestine Exploration Fund. He dug it in long trenches, with labourers from the villages round about, and filled each trench with the earth of the next. ' +
    'In 1902 he came on ten great stones in a row, and later cleared them all. ' +
    'He called them the high place, a term from the Bible, and wrote of child sacrifice because infants lay buried in jars beneath the floor. Infant burials in jars were common at the time under house floors too, and few scholars follow him now. ' +
    'These are the stones set up here about 1600 BC. Of the buildings that stood round them hardly anything can be shown.',
  materials: ['hard limestone, weathered', 'cut earth', 'field stone', 'iron rails and timber (1905)', 'gravel and timber (today)'],
  modelledOn:
    'The high place at Gezer, at full size but in a pit much shallower than the real one. The rails and the tripod stand for any dig of the time: how the spoil was moved at this spot was not checked.',
  revisions: [
    {
      year: 1968,
      note: 'An American expedition directed by William Dever has found the row again, squared up the pit with straight earth sides and dug down to the pavement. Pottery under the plaster dates the stones to about 1650 to 1500 BC. Dever suggested that they mark a treaty; his full report came out in 2014.',
    },
    {
      year: 2010,
      note: 'The mound is a national park. A gravel path leads to the stones, with a wooden rail, a bench and a sign. The stones are the original ones, standing in the open.',
    },
  ],
  lookFor: [
    { label: 'The ten stones', note: 'They were set upright some 3,600 years ago. The smallest stands 1.65 m high and the tallest 3.25 m.', at: [1.2, 2.55, 6.25] },
    { label: 'Hollowed block', note: 'A basin, or the socket of a missing stone: the question is still open.', at: [BASIN[0], 0.1, BASIN[2]] },
    { label: 'Cut earth side', note: 'The bands of brown, grey and white are floors, ash and fallen brick. Reading them layer by layer is how such a place is dated; Macalister recorded little of it.', at: [-8.6, -0.25, 1.85] },
    { label: 'Spoil heap', note: 'Earth carried out of the pit. Later diggers have found much in the spoil of the first.', at: [-8.2, 1.9, -9.4] },
  ],
  build(b) {
    const q = { jitter: false as const }, later = b.since(1968), park = b.since(2010);
    const earth = mix(P.rendzinaSoil, P.earth, 0.45), X = 12, z0 = 0.1, z1 = 12.1;
    b.dig([[-X, z0], [X, z0], [X, z1], [-X, z1]], DEPTH, { slope: 1.5, color: earth });
    // ---- the floor: what is left of the pavement, and loose stones
    b.box(17.4, 0.06, 4.2, mix(P.limePlasterLevant, earth, 0.5), { at: [0.2, -DEPTH - 0.01, ROW_Z + 0.9], ...q });
    cobbles(b, [[-6.4, 8.4, 3, 1.1], [5.8, 4.4, 2.8, 0.7], [6.4, 8.5, 2.8, 1.2], [-4.4, 4.5, 2.4, 0.6]], -DEPTH + 0.05, P.fieldStone);
    for (let i = 0; i < 12; i++) b.blob(0.16 + 0.12 * hash(i, 1), tint(P.fieldStone, 0.06 * (hash(i, 2) - 0.5)), { at: [-9.6 + 19 * hash(i, 3), -DEPTH + 0.06, i % 2 ? 2.7 + 0.8 * hash(i, 4) : 9.6 + 0.8 * hash(i, 4)], stretch: [1.2, 0.75, 1], detail: 0, ...q });
    stoneRow(b, -DEPTH + 0.05, true);

    // ---- the earth sides: straight only on the side towards the row's back at first, on all four from 1968
    const face = (len: number, at: [number, number], a: number, seed: number) => b.group({ at: [at[0], 0, at[1]], rotY: a }, () => {
      // the ground runs on over the slope of the dig to the lip of the cut
      b.box(len, DEPTH + 0.05, 1.75, tint(earth, 0.03), { at: [0, -DEPTH, -0.875], ...q });
      const bands: [number, number, number][] = [[-0.7, 0.13, -0.09], [-0.46, 0.07, 0.17], [-0.3, 0.1, -0.14], [-0.12, 0.06, 0.1]];
      for (const [y, h, k] of bands) for (let i = 0; i < 4; i++) {
        const w = len / 4;
        b.box(w + 0.02, h * (0.8 + 0.5 * hash(i, seed)), 0.05, tint(earth, k), { at: [-len / 2 + (i + 0.5) * w, y + 0.05 * (hash(seed, i) - 0.5), 0.005], ...q });
      }
    });
    const ix = X - 1.6;
    face(X * 2 + 0.2, [0, z0 + 1.6], 0, 3);
    if (later) {
      face(X * 2 + 0.2, [0, z1 - 1.6], Math.PI, 5);
      b.sym((s) => face(z1 - z0 - 3.2, [s * ix, (z0 + z1) / 2], (-s * Math.PI) / 2, 7 + s));
    }

    // ---- spoil heaps on the uphill side: bare in 1905, under grass and scrub later
    const heapC = later ? mix(P.summerGrass, P.bathaScrub, 0.45) : tint(earth, 0.03);
    spoil(b, -8.2, -9.6, 5.6, 4.6, 2.4, heapC, 1);
    spoil(b, 1.4, -11.6, 6, 3.9, 1.7, tint(heapC, -0.02), 2);
    spoil(b, 10, -10.4, 4.2, 4.2, 2, heapC, 3);
    b.lasting(() => { if (later) for (let i = 0; i < 9; i++) b.blob(0.42 + 0.3 * hash(i, 6), P.bathaScrub, { at: [-13 + 3.2 * i, 0.15, i % 2 ? -4.6 - hash(i, 8) : -15.2], stretch: [1.2, 0.8, 1.1], detail: 0, ...q }); });

    if (!later) {
      // ---- rails along the pit, two tip-wagons, a tripod over the basin, baskets and planks
      tipTruck(b, [1, 0, -3], Math.PI / 2, { n: 2, track: 23, load: tint(earth, 0.03) });
      const apex: [number, number, number] = [5.3, 3.4, 10.6];
      b.loose(() => {
        for (const [x, z] of [[3.9, 10.2], [6.7, 10.0], [5.3, 12.6]] as const) b.beam([x, z > 12 ? 0 : -DEPTH, z], [apex[0] + (apex[0] - x) * 0.06, apex[1] + 0.18, apex[2] + (apex[2] - z) * 0.06], 0.11, 0.11, P.stockadeTimber, q);
        b.box(0.16, 0.26, 0.16, P.iron, { at: [apex[0], apex[1] - 0.42, apex[2]], ...q });
        b.box(0.035, 2.9, 0.035, P.linenSail, { at: [apex[0], -0.1, apex[2]], ...q });
        b.cyl(0.24, 0.3, P.reedMat, { at: [apex[0], -0.36, apex[2]], rTop: 0.32, segs: 8, ...q });
        for (const [x, z] of [[-7.4, 3.0], [-6.7, 3.2], [8.2, -1.2], [8.9, -1.0], [9.4, -1.5]] as const) b.cyl(0.2, 0.24, tint(P.reedMat, 0.04 * (hash(x, z) - 0.5)), { at: [x, z > 0 ? -DEPTH : 0, z], rTop: 0.28, segs: 7, ...q });
      });
      // the ramp of planks out of the pit towards the rails
      b.loose(() => { b.beam([-2.4, -DEPTH + 0.08, 4.3], [-2.4, 0.16, 1.2], 1.0, 0.07, P.stockadeTimber, q); });
      // picks and a surveyor's staff leaning by the edge
      b.loose(() => { for (const x of [10.6, 11.1]) { b.beam([x, 0, -0.4], [x + 0.15, 1.05, -0.9], 0.05, 0.05, P.stockadeTimber, q); b.beam([x - 0.18, 1.0, -0.86], [x + 0.46, 1.06, -0.9], 0.05, 0.07, P.iron, q); } });
      donkey(b, [-11.6, 0, -3.6], 1.2, { panniers: true });
    }
    if (park) {
      // ---- the park: a path along the front, a rail, a blank sign, a bench
      const wood = P.stockadeTimber;
      b.box(26, 0.07, 1.9, P.gravel, { at: [0, 0, 14.3], ...q });
      b.box(1.9, 0.065, 2.4, P.gravel, { at: [0, 0, 15.9], ...q });
      for (let i = 0; i <= 10; i++) b.box(0.13, 1.05, 0.13, wood, { at: [-12 + i * 2.4, 0, 12.75], ...q });
      for (const y of [0.5, 0.95]) b.box(24.2, 0.1, 0.07, wood, { at: [0, y, 12.75], ...q });
      b.sym((s) => b.box(0.09, 1.25, 0.09, wood, { at: [-9 + s * 0.6, 0, 13.6], ...q }));
      b.box(1.5, 0.05, 0.85, P.cladWhite, { at: [-9, 1.12, 13.65], rot: [0.5, 0, 0], ...q });
      b.box(2, 0.1, 0.5, wood, { at: [7, 0.42, 15.9], ...q });
      b.sym((s) => b.box(0.18, 0.42, 0.44, P.mizziLimestone, { at: [7 + s * 0.75, 0, 15.9], ...q }));
      b.collider(24.2, 0.15, { at: [0, 0, 12.75] });
      b.collider(2, 0.5, { at: [7, 0, 15.9] });
    }
  },
};
