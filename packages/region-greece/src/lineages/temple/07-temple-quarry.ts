import { P, bullockCart, goat, oliveTree, tint, type Builder, type BuildingDef } from '@ah/kit';
import { FL, H, Q, SHADE, SZ, XS, YC, ZC, ZS, beamBlocks, blocks, bx, drum, eleven, peristyle, ruinedFloor, seven, wall } from './shared';

/*
 * The same temple (shared.ts) as a quarry: eleven outer columns and one inner one stand at the west (-Z)
 * end and along the south (-X) side. Which columns of the south side stood is partly a guess.
 */
const def: BuildingDef = {
  id: 'temple-quarry',
  name: 'Temple in use as a quarry',
  style: 'Ruin, reused',
  date: 'c. AD 390 to 1898',
  summary:
    'No law ordered the temple down, but nobody was left to mend it. Cut stone was worth more than a closed shrine. Over many lifetimes the walls were lifted out down to the bare rock, and limestone and marble went into kilns to make mortar. Thirteen columns were counted in 1436 and twelve in the 1600s, with houses among them.',
  materials: ['Poros limestone', 'Field stone', 'Lime', 'Timber', 'Clay tiles'],
  modelledOn:
    'The temple of Apollo at Corinth. Cyriacus of Ancona recorded thirteen columns in 1436. Du Loir (published 1654), then George Wheler and Jacob Spon in 1676, counted twelve columns: eleven outer ones with their beam and one of the inner ones. James Stuart drew the same about 1766. Henry Robinson thought that an earthquake of the sixth century brought down much of the rest. The order and dates of the robbing, the kiln, the hut and the houses are assumed.',
  revisions: [
    { year: 1500, note: 'Under Ottoman rule houses and gardens lie round and between the columns, as later drawings show. Their plan here is assumed.' },
    { year: 1790, note: 'Seven columns are left. The inner one was gone by about 1785. A Turkish householder then pulled down four more, with their beam, to clear ground for building; some say with gunpowder. John Hawkins counted seven in 1795.' },
  ],
  lookFor: [
    { label: 'Twelve columns', note: 'Travellers in the 1600s counted eleven columns of the outer row, still joined by their beam, and one from inside. Four of the eleven and the inner one were lost by 1795.', at: [XS[0], 6, ZC + ZS[2]] },
    { label: 'Walls lifted to the rock', note: 'The best blocks were in the walls, so these probably went first. Long beds cut in the rock show where they lay.', at: [5.4, 0.5, ZC] },
    { label: 'Lime kiln', note: 'Limestone burnt for some days turns to lime, the base of mortar and plaster. Kilns stood at many ruined temples. This one is assumed.', at: [8.2, 1.6, 20.5] },
    { label: 'Blocks ready to go', note: 'Stone from the hill turns up in later walls all over the town. Blocks were rolled or levered to a cart.', at: [1.5, 0.8, 24] },
    { label: 'Plaster in the shade', note: 'Rain has washed the outer faces to yellow stone. Scraps of the old white stucco last under the capitals.', at: [XS[2], YC - 1.4, ZC + ZS[0]] },
  ],
  build(b) {
    const cut = b.cutaway, st = P.porosStone;
    ruinedFloor(b, st, 6, { grass: tint(P.summerGrass, -0.06) });
    peristyle(b, st, { stands: seven, near: () => true, show: [0, 1] });
    beamBlocks(b, st, [0, 1, 2, 3], [0, 1]);
    scraps(b);
    // the lime kiln: a round shaft of field stones with a mouth, dug-out stone beside it
    const kx = 8.2, kz = 20.5;
    b.lathe([[2.1, 0], [1.75, 2.1], [1.2, 2.1], [1.05, 0.5]], P.rubble, { at: [kx, 0, kz], segs: 13, ...Q });
    b.cyl(1.2, 0.05, tint(P.limewash, -0.1), { at: [kx, 1.5, kz], segs: 12, ...Q });
    b.box(1.5, 1.35, 0.7, tint(P.rubble, 0.03), { at: [kx, 0, kz + 1.95], ...Q });
    b.box(0.75, 0.95, 0.05, SHADE, { at: [kx, 0.05, kz + 2.31], ...Q });
    b.loose(() => {
      for (const [x, z, r] of [[5, 21.6, 0.75], [4.4, 20.4, 0.5]]) b.cyl(r, r * 0.6, P.limewash, { at: [x, 0.42, z], rTop: 0.1, segs: 8, ...Q });
    });
    b.loose(() => {
      for (let i = 0; i < 7; i++) b.group({ at: [10.9 + (i % 2) * 0.1, 0.42 + Math.floor(i / 3) * 0.24, 17.6 + (i % 3) * 0.34], rotY: 0.05 * i }, () => b.log(0.12, 1.7, P.oak, { segs: 6, axis: 'x', ...Q }));
    });
    // blocks set out for loading, a drum half cut up, a cart
    blocks(b, [[-0.4, 24.2, 1.5, 0], [1.4, 24.1, 1.4, 0.06], [3, 24.3, 1.3, -0.04], [-0.3, 25.4, 1.4, 0.03], [1.5, 25.3, 1.6, 0], [2.4, 22.6, 1.2, 0.5]], 0.14, st, 0.6);
    blocks(b, [[0.5, 24.2, 1.4, 0.04]], 0.74, st, 0.6);
    drum(b, [8.6, 0.42, 5.4], 0.8, 2.6, 0.5, tint(st, -0.04));
    drum(b, [7.4, 0.42, 12.8], 0.78, 1.5, -0.7, st);
    b.orderColumn(SZ.r, 1.5, st, { at: [XS[5], 0.23, ZC + ZS[10]], capital: false, detail: 'low', broken: 1.4, seed: 4 });
    if (!b.since(1790)) bullockCart(b, [-3.6, 0, 28.3], Math.PI / 2, { load: st });
    // the hut against two columns of the west front: field stones and old blocks, a lean-to roof
    const hx0 = XS[1], hx1 = XS[2], hz0 = ZC + ZS[0] + 0.5, hz1 = hz0 + 4;
    wall(b, 'x', hz1, hx0 - 0.4, hx1 + 0.4, 0.42, cut ? 1.2 : 2.3, 0.5, P.rubble, { doors: [{ at: -3.4, w: 0.95, h: 1.8 }], foot: 0.6, footColor: st });
    for (const [x, low] of [[hx0 - 0.4, false], [hx1 + 0.4, true]] as const) wall(b, 'z', x, hz0, hz1, 0.42, cut && low ? 1 : 2.6, 0.5, P.rubble, { foot: 0.6, footColor: st });
    if (!cut) b.tileRoof(hx1 - hx0 + 1.5, 4.7, 0.9, P.coppi, { at: [(hx0 + hx1) / 2, 2.75, (hz0 + hz1) / 2 + 0.1], form: 'shed', high: '-z', system: 'laconian', detail: 'low', overhang: 0.1, wall: P.rubble, ...Q });
    else for (let i = 0; i < 4; i++) b.beam([hx0 + i * 1.33, 3.6, hz0], [hx0 + i * 1.33, 2.8, hz1], 0.12, 0.12, P.oak, Q);
    b.loose(() => {
      b.box(1.7, 0.4, 0.9, P.oakDark, { at: [hx0 + 1.1, 0.42, hz0 + 1.5], ...Q });
      b.box(0.8, 0.5, 0.6, st, { at: [hx1 - 0.4, 0.42, hz0 + 1.8], ...Q });
    });
    // scrub and an olive
    b.lasting(() => { for (const [x, z, r] of [[7, -14, 0.6], [-7, 6, 0.5], [2, -6, 0.45], [-3, 12, 0.6], [10.5, -4, 0.5], [-10.9, 21, 0.55], [3, 14.4, 0.4]]) b.blob(r, P.bathaScrub, { at: [x, 0.3, z], stretch: [1.3, 0.75, 1.1], detail: 0, ...Q }); });
    oliveTree(b, 4.6, [-8.4, 0.1, 15], { ancient: true });
    if (!b.since(1500)) {
      goat(b, [0.5, 0.42, 4], 0.8, { grazing: true });
      goat(b, [-1.6, 0.42, 6.4], 2.4, {});
    }
    for (const [i, k] of [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [0, 1], [0, 2]]) b.collider(1.8, 1.8, { at: [XS[i], 0, ZC + ZS[k]] });
    b.collider(4.2, 4.2, { at: [kx, 0, kz] }).collider(5, 4.2, { at: [(hx0 + hx1) / 2, 0, (hz0 + hz1) / 2] });

    // ---- until about 1790: four more columns of the south side with their beam, and the inner one
    if (!b.since(1790)) {
      peristyle(b, st, { stands: (i, k) => eleven(i, k) && !seven(i, k), near: () => true });
      beamBlocks(b, st, [], [2, 3, 4, 5]);
      const z = ZC - 19.45;
      bx(b, -3, -0.9, 0.42, FL, z - 1, z + 1, st);
      b.orderColumn(SZ.r * 0.92, H, st, { at: [-1.95, FL, z], age: 'archaic', entasis: 0, detail: 'normal', seed: 5 });
    }
    // ---- from about 1500: houses and gardens
    if (b.since(1500)) {
      house(b, 7.6, -15, 6.4, 5.2, cut);
      house(b, 1.2, 9.6, 5.6, 4.6, cut);
      garden(b, 1.2, 10.6, -10.6, 3.2);
      for (const [x, z, h] of [[4.4, -7.6, 3.2], [8.6, -1.4, 3], [2.4, -1, 2.6]]) b.tree(h, { kind: 'olive', at: [x, 0.35, z], ...Q });
    }
    // ---- from about 1790: the cleared ground, broken shafts, the householder's new wall
    if (b.since(1790)) {
      drum(b, [-9.4, FL, ZC + ZS[4] + 0.4], 0.84, 2.7, 0.25, st);
      drum(b, [-6.9, 0.42, ZC + ZS[5]], 0.8, 1.9, 1.2, tint(st, -0.03));
      blocks(b, [[-6.6, -9.2, 1.7, 0.4], [-9.7, 0.6, 1.5, -0.3], [-7.3, -4.4, 1, 1.1]], 0.42, st, 0.6);
      b.ashlar(0.5, 1.4, 11, P.rubble, { at: [-4.6, 0.42, -8.6], manner: 'rubble', stones: 50, ...Q });
      b.ashlar(6.6, 1.4, 0.5, P.rubble, { at: [-8, 0.42, 1.2], manner: 'rubble', stones: 34, ...Q });
    }
  },
};
export default def;

/** Scraps of white stucco left on the necks of the shafts, on the sheltered side. */
export function scraps(b: Builder): void {
  for (const [x, z, a] of [[XS[1], ZS[0], 0.2], [XS[2], ZS[0], 0.5], [XS[3], ZS[0], -0.3], [XS[0], ZS[1], 1.4], [XS[0], ZS[2], 1.8]]) {
    b.lathe([[SZ.top * 1.035, 0], [SZ.top * 1.02, 0.8]], P.stucco, { at: [x, YC - SZ.cap - 0.95, ZC + z], start: a - 0.5, sweep: 1.1, segs: 3, ...Q });
  }
}

/** A plain small house of one room: field stones, a door and a window, a low tiled roof, or open to look in. */
function house(b: Builder, x: number, z: number, w: number, d: number, cut: boolean): void {
  const y = 0.42, h = 2.5, c = P.limewashOld;
  b.group({ at: [x, 0, z] }, () => {
    bx(b, -w / 2, w / 2, 0.1, y + 0.05, -d / 2, d / 2, tint(P.rendzinaSoil, 0.05));
    wall(b, 'x', d / 2 - 0.25, -w / 2, w / 2, y, cut ? 1 : h, 0.5, c, { foot: 0.5, doors: [{ at: -0.8, w: 1, h: 1.95 }, ...(cut ? [] : [{ at: 1.5, w: 0.7, h: 0.8, sill: 1.1 }])] });
    wall(b, 'x', -d / 2 + 0.25, -w / 2, w / 2, y, h, 0.5, c, { foot: 0.5 });
    wall(b, 'z', -w / 2 + 0.25, -d / 2 + 0.5, d / 2 - 0.5, y, h, 0.5, c, { foot: 0.5 });
    wall(b, 'z', w / 2 - 0.25, -d / 2 + 0.5, d / 2 - 0.5, y, cut ? 1 : h, 0.5, c, { foot: 0.5 });
    if (!cut) {
      b.tileRoof(w, d, 1, P.coppi, { at: [0, y + h, 0], system: 'laconian', detail: 'low', overhang: 0.3, wall: c, ...Q });
      b.box(1, 1.95, 0.05, P.oakDark, { at: [-0.8, y, d / 2 - 0.35], ...Q });
      b.box(0.7, 0.8, 0.05, SHADE, { at: [1.5, y + 1.1, d / 2 - 0.35], ...Q });
    } else {
      b.box(1.3, 0.75, 0.8, c, { at: [w / 2 - 1.3, y, -d / 2 + 0.85], ...Q });
      b.box(0.8, 0.1, 0.5, 0x55504a, { at: [w / 2 - 1.3, y + 0.05, -d / 2 + 1.4], ...Q });
      b.loose(() => {
        b.box(2, 0.3, 1.3, P.frescoRed, { at: [-w / 2 + 1.6, y, -d / 2 + 1.2], ...Q });
      });
      b.beam([-w / 2, y + h + 0.05, -d / 2 + 0.25], [w / 2, y + h + 0.05, -d / 2 + 0.25], 0.18, 0.18, P.oak, Q);
    }
    b.collider(w, d, { at: [x, 0, z] });
  });
}

/** A garden in rows inside a low wall of field stones. */
function garden(b: Builder, x0: number, x1: number, z0: number, z1: number): void {
  for (const x of [x0, x1]) b.box(0.4, 0.9, z1 - z0, P.rubble, { at: [x, 0.42, (z0 + z1) / 2], ...Q });
  b.box(x1 - x0, 0.9, 0.4, P.rubble, { at: [(x0 + x1) / 2, 0.42, z1], ...Q });
  bx(b, x0 + 0.2, x1 - 0.2, 0.42, 0.5, z0 + 0.4, z1 - 0.2, P.rendzinaSoil);
  b.lasting(() => {
  for (let i = 0; i < 5; i++) b.box(0.55, 0.3, z1 - z0 - 5, tint(P.bathaScrub, (i % 2) * 0.05), { at: [x0 + 1.4 + i * 1.7, 0.5, (z0 + z1) / 2 + 1.8], ...Q });
  });
}
