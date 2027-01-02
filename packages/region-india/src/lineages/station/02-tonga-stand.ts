import { P, banyan, bullockCart, cow, mix, tint, tonga, type Builder, type BuildingDef } from '@ah/kit';
import { bars, board, boxes, bundles, ekka, people, wallRects, type Bx } from './shared';

/* A halt on the metalled road, which passes in front (+Z). Yard 38 x 28. */

function build(b: Builder): void {
  const brick = mix(P.lakhauri, P.rajBrick, 0.4), tile = P.khaprail;
  b.box(38, 0.05, 25.5, mix(P.earth, P.gravel, 0.25), { at: [0, 0, -1] });
  // the edge of the metalled road, rolled nodules of lime
  b.box(39.6, 0.07, 3, mix(P.gravel, P.limewashOld, 0.4), { at: [0, 0, 13.4] });

  // the long shed: brick piers, a back wall, a country-tile roof
  b.group({ at: [-6.5, 0, -10.4] }, () => {
    const L = 23, D = 6;
    b.box(L, 0.2, D, tint(brick, -0.04));
    b.box(L, 2.9, 0.4, P.limewashOld, { at: [0, 0, -D / 2 + 0.2] });
    b.sym((s) => b.box(0.4, 2.9, D, P.limewashOld, { at: [s * (L / 2 - 0.2), 0, 0] }));
    const pier: Bx[] = [];
    for (let i = 0; i <= 8; i++) pier.push([-L / 2 + 0.25 + ((L - 0.5) * i) / 8, 0, D / 2 - 0.25, 0.5, 2.9, 0.5]);
    boxes(b, pier, brick);
    boxes(b, pier.map(([x, , z]): Bx => [x, 2.65, z, 0.66, 0.16, 0.66]), tint(brick, 0.06));
    b.box(L, 0.24, 0.24, P.oakDark, { at: [0, 2.85, D / 2 - 0.25] });
    b.gable(L, D, 1.9, tile, { at: [0, 3.0, 0], overhang: 0.6, thick: 0.24, wall: P.limewashOld });
    b.box(L + 1.2, 0.16, 0.34, tint(tile, -0.08), { at: [0, 5.08, 0] });
    // mangers and partitions; two carts and beds of straw inside
    boxes(b, [[2, 0.2, -2.3, 18, 0.65, 0.7]], P.gobarPlaster);
    ekka(b, [7.5, 0.2, -0.3], 0, { horse: false, cloth: P.distemperPink });
    b.loose(() => boxes(b, [[-9.4, 0.2, -0.6, 2.4, 0.9, 2.6]], P.thatch));
    b.box(0.3, 2.7, D - 0.6, P.limewashOld, { at: [-7.0, 0.2, 0] });
  });
  b.collider(23, 0.8, { at: [-6.5, 0, -13.2] });
  b.collider(0.6, 6, { at: [-17.8, 0, -10.4] });
  b.collider(0.6, 6, { at: [4.8, 0, -10.4] });

  // the toll house: a tiled roof on limewashed walls, a veranda toward the road
  b.group({ at: [-15.4, 0, 6.6] }, () => {
    b.box(6, 0.4, 6.4, brick, { at: [0, 0, 0.7] });
    b.box(5.4, 3.1, 4, P.limewash, { at: [0, 0.4, -0.3] });
    b.hip(5.4, 4, 1.7, tile, { at: [0, 3.5, -0.3], overhang: 0.45, ridge: 1.8 });
    b.shed(6, 1.9, 0.7, tile, { at: [0, 2.75, 2.65] });
    b.sym((s) => b.box(0.3, 2.4, 0.3, P.limewash, { at: [s * 2.7, 0.4, 3.45] }));
    b.sym((s) => b.box(0.3, 2.4, 0.3, P.limewash, { at: [s * 0.95, 0.4, 3.45] }));
    wallRects(b, [[-1.3, 0.4, 1.05, 2.1]], P.doorGreen, [0, 0, 1.7], '+z', 0.04);
    wallRects(b, [[1.2, 1.2, 1.1, 1.2]], P.doorGreen, [0, 0, 1.7], '+z', 0.04);
    wallRects(b, [[0, 1.3, 1.0, 1.2]], P.doorGreen, [2.7, 0, -0.3], '+x', 0.04);
    wallRects(b, [[0, 1.3, 1.0, 1.2]], P.doorGreen, [-2.7, 0, -0.3], '-x', 0.04);
    wallRects(b, [[0, 1.3, 1.0, 1.2]], P.doorGreen, [0, 0, -2.3], '-z', 0.04);
    board(b, 1.5, 0.95, P.white, P.black, [3.0 - 0.15, 1.2, 3.62], '+z', 4);
  });
  b.collider(5.6, 4.2, { at: [-15.4, 0, 6.3] });

  // the toll bar, raised: it swings down across the road
  b.group({ at: [-9.6, 0, 13.2] }, () => {
    boxes(b, [[-0.2, 0, 0, 0.16, 1.5, 0.26], [0.2, 0, 0, 0.16, 1.5, 0.26]], P.white);
    b.beam([0, 0.45, -1.1], [0, 5.4, 1.25], 0.13, 0.13, P.white, { jitter: false });
    for (const k of [0.35, 0.6, 0.85]) b.beam([0, 0.45 + 4.95 * k, -1.1 + 2.35 * k], [0, 0.45 + 4.95 * (k + 0.1), -1.1 + 2.35 * (k + 0.1)], 0.16, 0.16, P.sindoor, { jitter: false });
    b.box(0.5, 0.55, 0.5, P.dholpurBeige, { at: [0, 0.1, -1.1] });
  });
  b.collider(0.7, 1.6, { at: [-9.6, 0, 12.8] });

  // milestone
  b.panel(0.55, 1.05, P.limewash, { at: [-5.4, 0.05, 13.6], facing: '+z', shape: 'round', depth: 0.25 });
  wallRects(b, [[0, 0.55, 0.3, 0.06], [0, 0.42, 0.2, 0.06]], P.black, [-5.4, 0, 13.85], '+z', 0.01);

  // the banyan and its platform
  banyan(b, 10, [12.2, 0, 3.2], { platform: 'round', platformW: 5.4, platformColor: brick, seed: 3 });
  b.collider(5.2, 5.2, { at: [12.2, 0, 3.2] });

  // the water trough, and a masonry well behind the shed's end
  boxes(b, [[-7, 0, -5.1, 7, 0.7, 0.18], [-7, 0, -4.1, 7, 0.7, 0.18], [-10.5, 0, -4.6, 0.18, 0.7, 1.18], [-3.5, 0, -4.6, 0.18, 0.7, 1.18]], P.dholpurBeige);
  b.box(6.9, 0.55, 0.9, P.water, { at: [-7, 0, -4.6], jitter: false });
  b.collider(7.2, 1.2, { at: [-7, 0, -4.6] });

  // the sweet-seller's stall
  b.group({ at: [2.6, 0, 9.4] }, () => {
    b.box(3.4, 0.7, 2.2, P.gobarPlaster);
    boxes(b, [[-1.6, 0, 1, 0.12, 2.5, 0.12], [1.6, 0, 1, 0.12, 2.5, 0.12], [-1.6, 0, -1, 0.12, 2.9, 0.12], [1.6, 0, -1, 0.12, 2.9, 0.12]], P.oak);
    b.group({ at: [0, 2.7, 0.1], rot: [0.17, 0, 0] }, () => b.box(4, 0.18, 3, P.thatch));
    b.loose(() => {
      b.sym((s) => b.cyl(0.35, 0.09, P.bronze, { at: [s * 0.5, 0.7, 0.5], segs: 10 }));
      b.sym((s) => b.cone(0.3, 0.3, P.marigold, { at: [s * 0.5, 0.78, 0.5], segs: 7 }));
      b.cyl(0.28, 0.35, P.kiln, { at: [-1.2, 0.7, -0.3], rTop: 0.34, segs: 8 });
      b.box(0.3, 0.05, 0.3, P.saffron, { at: [-1.2, 1.03, -0.3], glow: true });
    });
    b.light([0, 0, 1.6], 4, 0xffa050);
  });
  b.collider(3.4, 2.2, { at: [2.6, 0, 9.4] });
  b.box(0.2, 0.3, 0.2, P.windowLit, { at: [-13.2, 2.3, 10.2] });
  b.light([-13.0, 0, 10.8], 5, 0xffa050);

  // carts
  ekka(b, [-4.2, 0.05, 3.4], 0.35, { cloth: P.cream });
  bullockCart(b, [-12.4, 0.05, -1.4], Math.PI / 2 + 0.1, { load: P.whitewashAged });
  bullockCart(b, [3.6, 0.05, -4.6], -0.3, { team: false });
  cow(b, [1.0, 0.05, -2.4], 0.8, { lying: true });
  if (!b.since(1905)) ekka(b, [-0.6, 0.05, 2.2], 0.2, { cloth: P.distemperBlue, coat: 0xb9b2a6 });
  people(b, [[-2.6, 0.05, 6.9], [3.4, 0.05, 11.2], [0.9, 0.05, 11.4], [-12.6, 0.4, 8.9], [8.7, 0.05, 5.4]]);
  bundles(b, [[9.0, 0.05, 6.6], [-1.6, 0.05, 6.6]]);

  if (b.since(1854)) {
    // the telegraph beside the road
    b.group({ at: [7.2, 0, 13.6] }, () => {
      b.cyl(0.12, 7.4, P.oakSilver, { segs: 6, rTop: 0.08, jitter: false });
      boxes(b, [[0, 6.7, 0, 0.09, 0.1, 1.1]], P.oakDark, { under: true });
      bars(b, [-0.45, 0.45].flatMap((z) => [[[-27, 6.7, z], [0, 6.9, z]], [[0, 6.9, z], [12.6, 6.7, z]]] as [[number, number, number], [number, number, number]][]), 0.015, P.black);
    });
  }
  if (b.since(1905)) {
    // a shed of corrugated iron, a tap, and tongas in the place of one of the ekkas
    b.group({ at: [12.4, 0, -10] }, () => {
      boxes(b, [-4, 0, 4].flatMap((x): Bx[] => [[x, 0, 2.2, 0.14, 3, 0.14], [x, 0, -2.2, 0.14, 3, 0.14]]), P.iron);
      b.gable(9, 5, 1.0, P.giSheet, { at: [0, 3, 0], overhang: 0.3, thick: 0.14, jitter: false });
      b.box(9, 1.9, 0.06, P.giSheetRust, { at: [0, 1.1, -2.3], jitter: false });
    });
    tonga(b, [10.4, 0.05, -10], 0, { horse: false, color: P.doorBlue });
    tonga(b, [0, 0.05, 1.6], 0.2, { color: P.doorGreen });
    boxes(b, [[-1.6, 0, -4.6, 1.2, 0.12, 1.2]], P.dholpurBeige);
    b.cyl(0.05, 1.1, P.iron, { at: [-1.6, 0.1, -4.6], segs: 5, jitter: false });
    b.box(0.05, 0.05, 0.3, P.bronze, { at: [-1.6, 0.95, -4.45], jitter: false });
  }
}

export const tongaStand: BuildingDef = {
  id: 'tonga-stand',
  name: 'Tonga stand and toll bar',
  style: 'Company road, country building',
  date: 'c. 1845',
  summary:
    'From the 1830s the East India Company’s engineers rebuilt the trunk road from Calcutta to Delhi, and in time its branches, with a hard surface of rolled lime nodules (kankar) on which wheels could run all year. A halt like this grew up beside it: a bar where toll was taken, a long shed for ponies and bullocks, a trough, a sweet stall and a banyan to wait under. ' +
    'The one-horse ekka and the bullock cart were the ordinary carriages; the tonga, with its seats back to back, became common later in the century and gave such stands the name they still have. ' +
    'Nothing here needed an engineer: brick piers, country tile and mud.',
  materials: ['brick', 'country tiles', 'limewash', 'timber', 'rolled lime nodules on the road'],
  modelledOn: 'Generic: roadside sheds, toll houses and carts as they appear in district accounts, drawings and early photographs of the North-Western Provinces',
  revisions: [
    { year: 1854, note: 'The telegraph runs beside the road. An experimental line of 1851 at Calcutta was extended along the trunk road, and Agra was connected by 1854.' },
    { year: 1905, note: 'A piped tap and a shed of corrugated iron have been added, and tongas stand with the ekkas. Since the railways the long-distance traffic has gone; the carts now meet the trains and serve the villages.' },
  ],
  lookFor: [
    { label: 'Toll bar', note: 'A weighted pole that dropped across the road until the toll was paid. An Act of 1851 set out how tolls could be levied on public roads and bridges.', at: [-9.6, 4.0, 13.9] },
    { label: 'Cart shed', note: 'Open bays between brick piers, with mangers along the back wall: the plan of an old roadside inn (sarai) reduced to one side.', at: [-6, 2.2, -7.2] },
    { label: 'Country tiles', note: 'Khaprail: small tiles made by the village potter and laid thick and loose. They keep out sun and rain, but monkeys and storms mean a repair every year.', at: [-6.5, 4.4, -8.6] },
    { label: 'Banyan platform', note: 'A masonry platform (chabutra) round the trunk, used as waiting room, shop and meeting place.', at: [12.2, 0.8, 6.0] },
    { label: 'Ekka', note: 'A light two-wheeled cart for one pony. Passengers sat cross-legged on the little square platform under its cloth roof.', at: [-4.6, 2.3, 2.9] },
  ],
  build,
};
