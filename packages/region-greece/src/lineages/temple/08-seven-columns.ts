import { P, tint, tipTruck, type Builder, type BuildingDef } from '@ah/kit';
import { Q, XS, YC, ZC, ZS, beamBlocks, blocks, bx, drum, peristyle, ruinedFloor, seven } from './shared';
import { scraps } from './07-temple-quarry';

/*
 * The same temple (shared.ts) as it is today: five columns of the west (-Z) front, two more of the south (-X)
 * side, and the beds cut in the rock for the rest.
 */
const def: BuildingDef = {
  id: 'seven-columns',
  name: 'The seven columns',
  style: 'Archaeological site',
  date: 'since 1898',
  summary:
    'The American School began to dig at Corinth in 1896, under Rufus Richardson, and cleared the temple hill in 1898 and 1899. The land was bought from its owners, the ground was cleared, and the bare rock came to light with the temple’s plan cut into it. The dig has never quite stopped. Now the ruin is kept as a ruin, and what was carried off for walls is drawn on paper.',
  materials: ['Poros limestone', 'Bare rock', 'Iron rails', 'Timber', 'Gravel'],
  modelledOn:
    'The temple of Apollo in the excavations of Ancient Corinth, American School of Classical Studies: dug in 1886 (Wilhelm Dörpfeld), 1898 to 1901, and again by Henry Robinson and others from the 1960s. The columns and beam blocks follow what stands. The place of fences, trucks, paths and signs is assumed, and the museum is drawn far nearer and smaller than it is.',
  revisions: [
    { year: 1932, note: 'The museum given by Ada Small Moore is built beside the site, with low tiled roofs round a court. Only the edge of a roof is shown.' },
    { year: 1970, note: 'The spoil railway is gone. Visitors follow gravel paths with small signs and a rope along the steps.' },
  ],
  lookFor: [
    { label: 'Seven columns', note: 'Five belong to the west front and three to the south side, with the corner counted in both. This is the back of the temple. The entrance and the altar were at the other end.', at: [XS[2], 6.5, ZC + ZS[0]] },
    { label: 'Beds for the lost ones', note: 'The rock was cut level for each wall and each row of columns. Even with the stone gone, the plan can be read and measured from these beds.', at: [XS[5], 0.4, ZC + 4] },
    { label: 'Beam blocks', note: 'A few stones of the beam still lie across the capitals. Each spans from the middle of one column to the middle of the next.', at: [XS[1] + 2, YC + 0.8, ZC + ZS[0]] },
    { label: 'Bare yellow stone', note: 'The columns were once white and smooth. The plaster has gone but for scraps, and rain has eaten the grooves.', at: [XS[0], 4, ZC + ZS[2]] },
    { label: 'Way in and out for earth', note: 'Diggers carried the soil away in tip trucks on light rails. They are recorded here in the 1930s and assumed for the first years. By 1970 the ground is laid out for visitors.', at: [7.4, 0.9, 24] },
  ],
  build(b) {
    const st = P.porosStone;
    ruinedFloor(b, st, 2);
    peristyle(b, st, { stands: seven, near: () => true, show: [0, 2] });
    beamBlocks(b, st, [0, 1, 2, 3], [0, 1]);
    scraps(b);
    // the foot of one lost column, a broken shaft where it fell, blocks set in a row by the diggers
    b.orderColumn(0.86, 1.3, st, { at: [XS[5], 0.2, ZC + ZS[0]], capital: false, detail: 'normal', broken: 1.1, seed: 4 });
    drum(b, [-6.8, 0.42, -13], 0.82, 3.4, 0.3, st);
    drum(b, [-7.6, 0.42, -7.6], 0.8, 1.7, 1.1, tint(st, -0.03));
    blocks(b, [[-13.2, 4, 1.5, 1.57], [-13.2, 6, 1.4, 1.5], [-13.1, 8, 1.6, 1.6], [-13.3, 10.1, 1.2, 1.5], [-13.2, 12, 1.5, 1.57]], 0, st, 0.6);
    b.box(2, 0.42, 2, tint(st, 0.03), { at: [-13.2, 0, 14.6], ...Q });
    b.box(2.2, 0.36, 2.2, tint(st, 0.05), { at: [-13.2, 0.42, 14.6], ...Q });
    // the footing of the altar, or what is taken for one, is lost: only grass in front
    b.lasting(() => { for (const [x, z, r] of [[-3, 28.6, 0.5], [12.9, 9, 0.55], [10.6, -13, 0.45], [2, -9, 0.3], [-1.6, 6.5, 0.28], [8.2, 14, 0.3]]) b.blob(r, P.bathaScrub, { at: [x, 0.15, z], stretch: [1.4, 0.7, 1.1], detail: 0, ...Q }); });
    b.tree(8.5, { kind: 'cypress', at: [-13.3, 0, 19], ...Q });
    b.tree(7, { kind: 'cypress', at: [-13.4, 0, 23], ...Q });
    // a low fence of posts and two wires round the ground
    const X = 14.6, Z0 = -30.7, Z1 = 30.6, post = (x: number, z: number) => b.box(0.09, 1.05, 0.09, P.oakDark, { at: [x, 0, z], ...Q });
    for (let i = 0; i <= 10; i++) for (const s of [1, -1]) post(s * X, Z0 + (i * (Z1 - Z0)) / 10);
    for (const x of [-9.7, -4.9, 0, 4.9, 9.7]) post(x, Z0);
    for (const x of [-9.7, -4.9, 4.9, 9.7, -1.6, 1.6]) post(x, Z1);
    for (const y of [0.5, 0.95]) {
      for (const s of [1, -1]) b.box(0.03, 0.03, Z1 - Z0, P.iron, { at: [s * X, y, 0], ...Q });
      b.box(X * 2, 0.03, 0.03, P.iron, { at: [0, y, Z0], ...Q });
      for (const s of [1, -1]) b.box(X - 1.6, 0.03, 0.03, P.iron, { at: [s * (X + 1.6) / 2, y, Z1], ...Q });
    }
    if (!b.since(1970)) {
      tipTruck(b, [7.4, 0, 27.4], Math.PI / 2, { n: 2, track: 13, color: P.iron, load: P.rendzinaSoil });
      b.cyl(2.3, 1.3, P.rendzinaSoil, { at: [11.4, 0, 20], rTop: 0.5, segs: 10, ...Q });
      b.loose(() => {
        for (const [x, z] of [[2.4, 22.6], [3.2, 22.4]]) b.group({ at: [x, 0.3, z], rot: [0.5, 0.4, 0] }, () => { b.cyl(0.03, 1.2, P.oak, { segs: 5, ...Q }); b.box(0.3, 0.05, 0.28, P.iron, { at: [0, 0, 0.1], ...Q }); });
        b.box(0.8, 0.35, 0.5, P.oak, { at: [-1.5, 0.42, 14], rotY: 0.3, ...Q });
      });
    }
    if (b.since(1932)) {
      // the edge of a low museum wing: plain walls, a row of windows, a tiled roof
      bx(b, 12.5, 14.4, 0, 2.9, -30, -15, P.stuccoIvory);
      bx(b, 12.42, 14.45, 0, 0.5, -30.05, -14.95, P.porosStone);
      for (let i = 0; i < 5; i++) b.panel(0.8, 1.2, P.windowDark, { at: [12.5, 1.1, -28.4 + i * 2.9], facing: '-x', ...Q });
      b.panel(0.95, 2.1, P.oakDark, { at: [13.45, 0, -15], ...Q });
      b.tileRoof(15, 1.95, 0.55, P.romanTile, { at: [13.45, 2.9, -22.5], rotY: Math.PI / 2, detail: 'low', overhang: 0.25, wall: P.stuccoIvory, ...Q });
    }
    if (b.since(1970)) paths(b);
    if (b.since(1932)) b.collider(2, 15, { at: [13.45, 0, -22.5] });
    b.collider(6.4 + 11, 2.4, { at: [-1.9, 0, ZC + ZS[0]] }).collider(2.4, 8, { at: [XS[0], 0, ZC + ZS[1]] });
  },
};
export default def;

/** Gravel paths, a rope on posts before the steps, three blank signs, a bench. */
function paths(b: Builder): void {
  const g = tint(P.rendzinaSoil, 0.1);
  bx(b, -1.5, 1.5, 0, 0.05, 26.2, 30.8, g);
  bx(b, -14.2, 14.2, 0, 0.05, 26.1, 28, g);
  bx(b, 12.2, 14.2, 0, 0.05, -14.5, 26.1, g);
  for (const [x, z, r] of [[2.4, 28.8, 0], [12.4, 2, Math.PI / 2], [12.4, -5, Math.PI / 2]]) b.group({ at: [x, 0, z], rotY: r }, () => {
    for (const s of [1, -1]) b.box(0.06, 0.85, 0.06, P.iron, { at: [s * 0.45, 0, 0], ...Q });
    b.group({ at: [0, 0.85, 0], rot: [0.6, 0, 0] }, () => b.box(1.2, 0.05, 0.75, P.limewash, Q));
  });
  for (let i = 0; i < 8; i++) b.box(0.07, 0.8, 0.07, P.iron, { at: [-7.6, 0.42, ZC - 21.6 + i * 1.9], ...Q });
  b.box(0.04, 0.04, 13.3, tint(P.limewash, -0.1), { at: [-7.6, 1.16, ZC - 14.95], ...Q });
  b.box(1.8, 0.45, 0.5, st2, { at: [13.2, 0, 8], rotY: Math.PI / 2, ...Q });
}
const st2 = tint(P.porosStone, 0.05);
