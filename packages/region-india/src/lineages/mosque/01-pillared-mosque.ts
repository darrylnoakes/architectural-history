import { P, linspace, mix, neem, tint, type BuildingDef } from '@ah/kit';
import { STILL, archOutline, climb, flat, oilLamp, rectOutline, strokes } from './shared';

/*
 * The first congregational mosque: a walled court with cloisters, every span a flat slab on brackets.
 * The one row of "arches", the screen before the prayer hall, is corbelled: level courses each
 * reaching out past the one below.
 */

const X = 15; // half width to the outer face of the walls
const ZB = -16; // outer face of the prayer wall
const ZF = 14.5; // outer face of the entrance wall
const BASE = 0.7;
const TIER = 2.15; // height of one reused pillar with its base; two make the full height
const BR = 0.42; // bracket course
const BEAM = 0.34;
const TOP = BASE + 2 * TIER + BR + BEAM; // underside of the roof slabs

export const pillaredMosque: BuildingDef = {
  id: 'pillared-mosque',
  name: 'Pillared mosque',
  style: 'Early Sultanate, built with reused columns',
  date: 'c. 1210',
  summary:
    'The first Friday mosque of the town, built for the garrison and the first Muslims of the town within a generation of the Ghurid conquest of 1192 to 1196. The plan is new here: a court for the whole congregation, cloisters round it, and a deeper hall against the wall that faces Mecca. ' +
    'The way of building is the old one. Local masons set stone pillars one on another to gain height and laid brackets, beams and flat slabs across them. ' +
    'The pillars came from temples: at Kaman, some 50 km from Mathura, where such a mosque still stands, they carry carved Hindu figures, with the faces and limbs mostly cut away, and one is inscribed with a salutation to Siva. ' +
    'Arches were asked for before the masons here were used to building them, so the screen in front of the hall only has their shape.',
  materials: ['reused sandstone pillars and slabs', 'red and grey sandstone blocks', 'lime mortar', 'lime plaster on the small domes'],
  modelledOn:
    'The Chaurasi Khamba mosque at Kaman in Braj (usually dated about 1200; Alexander Cunningham thought he read on its gate the name of Iltutmish, sultan from 1211): the pillared court open on the north side, hall three aisles deep, plain high entrance, niche and pulpit. The screen of corbelled arches is not at Kaman; it is taken, much reduced, from the Quwwat al-Islam mosque at the Qutb, Delhi (screen of 1198).',
  influences: ['arch-and-dome'],
  lookFor: [
    { label: 'Pillars set in two tiers', note: 'Each support is two short reused pillars, one standing on the other. A temple hall was low; a mosque was wanted higher.', at: [14.9, 2.9, 3.05] },
    { label: 'Corbelled arch', note: 'The stones lie in level courses, each reaching out a little past the one below until they meet. A true arch is made of wedge-shaped stones that lean on one another.', at: [0, 6.7, -6.1] },
    { label: 'Prayer niche (mihrab)', note: 'The hollow in the back wall marks the direction of Mecca, which from India is roughly west. Beside it is the stepped stone pulpit (minbar) for the Friday sermon.', at: [0, 2.6, -14.8] },
    { label: 'Corbelled dome', note: 'A low plastered dome over rings of overlapping slabs, as in a temple ceiling. The rest of the roof is flat.', at: [0, 7.7, -11.5] },
    { label: 'Plain gateway', note: 'A square block of wall with a flat stone lintel over the door, and a band of inscription round it (shown here as strokes, not letters).', at: [0, 5.2, 16.6] },
  ],
  build(b) {
    const red = b.pick([P.sikriRed, tint(P.sikriRed, 0.03)]);
    const wall = mix(P.rubble, P.mathuraSpotted, 0.3), slab = tint(red, 0.04), pale = P.buffSandstone;
    const stones = [red, P.mathuraSpotted, tint(P.buffSandstone, -0.06), tint(red, -0.04)];
    const W = 2 * X, D = ZF - ZB, zm = (ZF + ZB) / 2;

    // ---- platform and floor
    b.box(W + 1.2, BASE, D + 1.2, tint(P.rubble, -0.02), { at: [0, 0, zm] });
    b.box(W - 0.4, 0.05, D - 0.4, tint(P.ghatStone, 0.06), { at: [0, BASE, zm] });
    b.deck(W + 1.2, D + 1.2, BASE, { at: [0, 0, zm] });

    // ---- outer walls: squared stone laid plain, a string course, a coping
    const wh = TOP + 0.75 - BASE;
    b.box(W, wh, 0.9, wall, { at: [0, BASE, ZB + 0.45] });
    b.box(0.9, wh, D - 1.8, wall, { at: [-X + 0.45, BASE, zm] });
    // the north side (+X) is open to the breeze, as at Kaman: a wall beside the hall, then only a low one
    b.box(0.9, wh, 9.3, wall, { at: [X - 0.45, BASE, ZB + 5.55] });
    b.box(0.5, 0.9, D - 11.1, wall, { at: [X - 0.45, BASE, zm + 4.65] });
    b.sym((s) => b.box(X - 2.2, wh, 0.9, wall, { at: [s * (X / 2 + 1.1), BASE, ZF - 0.45] }));
    b.box(0.08, 0.28, D, slab, { at: [-X - 0.04, BASE + 2.9, zm] });
    b.box(0.08, 0.28, 10.2, slab, { at: [X + 0.04, BASE + 2.9, ZB + 5.1] });
    b.box(W, 0.28, 0.08, slab, { at: [0, BASE + 2.9, ZB - 0.04] });
    b.sym((s) => b.box(X - 2.3, 0.28, 0.08, slab, { at: [s * (X / 2 + 1.15), BASE + 2.9, ZF + 0.04] }));
    // the niche shows outside as a shallow projection
    b.box(3.2, wh - 0.5, 0.5, tint(wall, 0.03), { at: [0, BASE, ZB - 0.25] });
    b.collider(W, 0.9, { at: [0, 0, ZB + 0.45] });
    b.sym((s) => {
      b.collider(0.9, D, { at: [s * (X - 0.45), 0, zm] });
      b.collider(X - 2.2, 0.9, { at: [s * (X / 2 + 1.1), 0, ZF - 0.45] });
    });
    // small slit windows
    flat(b, [-12.6, -8.2, -1.5, 4, 9.5].map((z) => rectOutline(z, 0, 0.5, 1.1)), tint(wall, -0.22), { at: [-X, BASE + 3.5, 0], facing: '-x' });
    flat(b, [12.6, 8.2].map((z) => rectOutline(z, 0, 0.5, 1.1)), tint(wall, -0.22), { at: [X, BASE + 3.5, 0], facing: '+x' });

    // ---- one support: two reused pillars end to end under a bracket
    let k = 0;
    const support = (x: number, z: number, seen: boolean) => {
      const c = stones[(k * 5 + (k >> 2)) % 4], c2 = stones[(k * 3 + 1) % 4];
      k++;
      const w = 0.42;
      b.box(w * 1.35, 0.3, w * 1.35, c, { at: [x, BASE, z] });
      b.cyl(w * 0.62, TIER - 0.5, c, { at: [x, BASE + 0.3, z], segs: k % 3 === 0 ? 8 : 4, rotY: k % 3 === 0 ? 0 : Math.PI / 4 });
      b.box(w * 1.4, 0.2, w * 1.4, c, { at: [x, BASE + TIER - 0.2, z] });
      b.box(w * 0.86, TIER, w * 0.86, c2, { at: [x, BASE + TIER, z] });
      if (seen) b.box(w * 1.12, 0.26, w * 1.12, pale, { at: [x, BASE + TIER + 0.95, z] });
      b.box(1.35, BR, 0.34, c2, { at: [x, BASE + 2 * TIER, z] });
      if (seen) b.box(0.34, BR, 1.35, c2, { at: [x, BASE + 2 * TIER, z] });
    };
    // prayer hall: three aisles deep, the front row close behind the screen
    const hx = linspace(8, -11.9, 11.9), hz = [-7.6, -10.4, -13.1];
    for (const z of hz) for (const x of hx) support(x, z, z === hz[0]);
    // cloisters: two aisles on each side, one along the entrance wall
    const cz = linspace(7, -4.6, 11.7);
    for (const z of cz) b.sym((s) => support(s * 11.6, z, true));
    for (const z of [-3.9, ...linspace(5, -0.4, 13.4)]) support(X - 0.5, z, false);
    for (const x of [-8.1, -4.05, 4.05, 8.1]) support(x, 11.7, true);

    // ---- beams and slabs. Half the hall's roof is left off when the inside is shown
    for (const z of hz) b.box(W - 1.6, BEAM, 0.36, slab, { at: [0, TOP - BEAM, z] });
    b.sym((s) => b.box(0.36, BEAM, 18.6, slab, { at: [s * 11.6, TOP - BEAM, 3.2] }));
    b.box(23, BEAM, 0.36, slab, { at: [0, TOP - BEAM, 11.7] });
    const roof = tint(P.limewashOld, -0.08);
    const hall = (x0: number, x1: number) => {
      b.box(x1 - x0, 0.26, 9.1, slab, { at: [(x0 + x1) / 2, TOP, -11.05] });
      b.box(x1 - x0 - 0.3, 0.06, 8.7, roof, { at: [(x0 + x1) / 2, TOP + 0.26, -11.05] });
    };
    hall(-14.1, 2.2);
    if (!b.cutaway) hall(2.2, 14.1);
    b.sym((s) => {
      b.box(3.5, 0.26, 20.1, slab, { at: [s * 12.6, TOP, 3.55] });
      b.box(3.1, 0.06, 19.9, roof, { at: [s * 12.6, TOP + 0.26, 3.55] });
      // the edge slabs reach out over the court as a level eave
      b.box(0.7, 0.14, 17.0, red, { at: [s * 10.6, TOP + 0.02, 2.4] });
    });
    // the open side: a beam over the outer pillars and an eave above it
    b.box(0.36, BEAM, 20, slab, { at: [X - 0.5, TOP - BEAM, 3.4] });
    b.chhajja(20.5, 0.9, red, { at: [X - 0.3, TOP + 0.06, 3.55], facing: '+x', spacing: 0, drop: 0.2 });
    b.box(21.7, 0.26, 3.4, slab, { at: [0, TOP, 11.95] });
    b.box(21.7, 0.06, 3.0, roof, { at: [0, TOP + 0.26, 11.95] });

    // ---- three small corbelled domes under plaster: over the niche and at the ends of the hall
    b.indoDome(1.75, P.limewashOld, { at: [0, TOP + 0.3, -11.6], profile: 'shallow', drum: { h: 0.4, sides: 8, color: slab }, finial: 'kalash', finialColor: pale, segs: 14, rows: 5 });
    for (const x of b.cutaway ? [-10.8] : [-10.8, 10.8]) b.indoDome(1.3, P.limewashOld, { at: [x, TOP + 0.3, -11.6], profile: 'shallow', drum: { h: 0.3, sides: 8, color: slab }, finial: 'none', segs: 12, rows: 4 });

    // ---- the screen: a tall middle arch and two lower ones, all corbelled
    const sz = -6.2;
    b.archway(7.2, 7.6, red, { at: [0, BASE, sz], shape: 'corbel', open: 3.6, openH: 6.1, t: 0.9, cusps: 7, frame: pale });
    b.sym((s) => b.archway(4.9, 6.3, red, { at: [s * 6.05, BASE, sz], shape: 'corbel', open: 2.5, openH: 4.7, t: 0.8, cusps: 5, frame: pale }));
    // a band of inscription round the middle arch, as strokes
    flat(b, strokes(0, BASE + 6.75, 6.4, 0.6), P.sikriRedDark, { at: [0, 0, sz + 0.45], z: 0.05 });
    b.sym((s) => b.collider(1.8, 0.9, { at: [s * 2.7, 0, sz] }));
    b.sym((s) => b.collider(1.4, 0.8, { at: [s * 7.9, 0, sz] }));

    // ---- on the prayer wall: the niche in its frame, and the pulpit
    const zq = ZB + 0.9;
    b.box(3.0, 3.9, 0.16, pale, { at: [0, BASE, zq + 0.08] });
    flat(b, strokes(0, BASE + 3.35, 2.8, 0.42), P.sikriRedDark, { at: [0, 0, zq + 0.16] });
    b.archway(2.2, 3.2, red, { at: [0, BASE, zq + 0.28], t: 0.24, open: 1.2, openH: 2.6, shape: 'pointed', blind: P.sikriRedDark });
    b.stairs(1.0, 1.5, 2.2, 6, pale, { at: [2.6, BASE, zq + 1.1] });

    // ---- the gateway: a plain block, a lintelled door, a flight of steps
    b.group({ at: [0, BASE, ZF + 0.2] }, () => {
      b.sym((s) => b.box(1.7, 6.6, 3.4, tint(red, -0.02), { at: [s * 1.95, 0, 0] }));
      b.box(2.2, 3.2, 3.4, tint(red, -0.02), { at: [0, 3.4, 0] });
      b.box(2.9, 0.4, 0.2, pale, { at: [0, 3.0, 1.75] });
      b.sym((s) => b.box(0.35, 3.0, 0.2, pale, { at: [s * 1.27, 0, 1.75] }));
      b.box(5.8, 0.22, 3.6, slab, { at: [0, 6.6, 0] });
      flat(b, strokes(0, 4.0, 3.4, 0.55), pale, { at: [0, 0, 1.7] });
      b.box(5.4, 0.12, 0.1, pale, { at: [0, 5.1, 1.72] });
      b.sym((s) => b.box(1.05, 2.8, 0.08, P.tungOilWood, { at: [s * 1.0, 0, 1.0], rotY: s * 1.2 }));
    });
    b.sym((s) => b.collider(1.7, 3.4, { at: [s * 1.95, 0, ZF + 0.2] }));
    climb(b, 3.6, BASE, 15.95, 17.6, 4, P.ghatStone);

    // ---- a well, a few jars for washing, a tree outside the wall
    b.cyl(1.0, 0.7, P.rubble, { at: [6.2, BASE, 6.6], segs: 10 });
    b.cyl(0.72, 0.04, P.water, { at: [6.2, BASE + 0.67, 6.6], segs: 10, ...STILL });
    for (const [x, z] of [[7.6, 6.1], [7.8, 6.8]]) b.cyl(0.24, 0.5, P.terracotta, { at: [x, BASE, z], rTop: 0.15, segs: 7 });
    neem(b, 8, [-17.6, 0, 17.2], { detail: 0, seed: 3 });

    flat(b, [archOutline(0, 0, 0.5, 0.7)], tint(red, -0.25), { at: [-1.95, BASE + 1.9, ZF + 1.9] });
    oilLamp(b, [-1.95, BASE + 1.95, ZF + 1.97], 3.5, 0);
    oilLamp(b, [-1.2, BASE + 1.6, zq + 0.45], 3, BASE);
  },
};
