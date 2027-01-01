import { P, donkey, goat, oliveTree, sheep, tabun, tint, vineRow, type BuildingDef } from '@ah/kit';
import { Mass, SHADE, dryWall, figure, furrows, hand, jar, lamp, maybe, oneOf, ox, size, tiles, wall, type V } from './shared';

/** About 1150 to 1300: a small farm in the open country, people and animals under one long roof. */
export const longHouseFarm: BuildingDef = {
  id: 'long-house-farm',
  name: 'Farm with a long house',
  style: 'Middle Byzantine',
  date: 'about 1150',
  summary:
    'In the twelfth century small farms spread over the valleys south and west of Corinth. ' +
    'Here one family lives at the upper end of a long, low house, and the oxen stand at the lower end under the same roof. Barley, oil and wine are the harvest. ' +
    'Many such families were by now tenants of a large estate. A Byzantine treatise on taxes calls a lone farm or a few houses together an agridion.',
  materials: ['field stone in earth', 'clay roof tiles', 'oak poles', 'packed earth floors'],
  lookFor: [
    { label: 'One long roof', note: 'The house is about 14 m long and 5 m wide, with one storey. Curved clay tiles lie in a bed of clay. People and stores have one room, animals the other.', at: [-7, 3.2, -4.2] },
    { label: 'Smoke tile', note: 'There is no chimney. Smoke from the hearth finds its way out through a roof tile made with a hole and a raised rim. Tiles like this were found at Panakton.', at: [-8.7, 3.4, -4.4] },
    { label: 'The byre door', note: 'The floor at this end is lower. John Sibthorp in 1794 saw houses near Panakton in which the family lived a foot above its animals. That detail is borrowed from him.', at: [-0.6, 1.4, -2.9] },
    { label: 'Buried jars', note: 'The store has two big jars built into the ground from rubble and mortar, with flat slabs to cover them. Grain is shown in them; what the real ones held is not known.', at: [7.3, 1.6, -4.4] },
    { label: 'Olive press', note: 'Pulp in flat baskets is squeezed on a round bed cut from one block, and the oil runs off by a spout. The Nemea survey found a press cut from one block among fallen walls, but could not date it. The beam and its weights are a guess.', at: [8.2, 0.9, 0.9] },
    { label: 'Threshing floor', note: 'Animals walk round on the cut barley until the grain comes loose. Its place on this farm is assumed.', at: [-9.6, 0.4, 10.6] },
  ],
  modelledOn:
    'No farm of this age has been dug near Corinth, so the plan is borrowed. Surveys in the Nemea and Berbati valleys found the places: patches of roof tile, glazed bowls and coarse pots, a few wall corners, and at Berbati many querns and some olive presses. ' +
    'Effie Athanassopoulos reads the small sites at Nemea as farmsteads or field houses, mostly of the twelfth and thirteenth centuries. ' +
    'The house follows House I at Panakton, a hill village of the fourteenth and early fifteenth centuries on the border of Attica and Boeotia, published by Sharon Gerstel, Mark Munn and others in 2003. It is 13.8 m long and about 5 m wide, in two rooms, with cooking pots and barley in one and a ploughshare in the other. The store follows House III there. ' +
    'A house like these but earlier, of the twelfth or thirteenth century, was dug at Pylos in Elis. The hearth, the yard, the oven and the fields are assumed.',
  build(b) {
    const s = hand(b), cut = b.cutaway, M = new Mass(s), X = (x: number) => s * x;
    const stone = oneOf(b, 'stone', [P.fieldStone, tint(P.fieldStone, 0.04), tint(P.fieldStone, -0.04)]), tile = oneOf(b, 'tile', [P.coppi, tint(P.coppi, -0.05), tint(P.coppi, 0.03)]), wood = P.oakDark, earth = tint(P.rendzinaSoil, 0.02), clay = P.terracotta;
    const low = 0.9, h = 2.15, up = 0.3, across = maybe(b, 'across', 0.5, false);

    // ---- the ground: yard and path
    M.floor(-12.6, 11.4, -8.6, 4, 0.02, earth);
    M.floor(-1.2, 1.2, 4, 16.8, 0.02, earth);

    // ---- the long house: people to the left, animals to the right
    const x0 = -11.6, x1 = x0 + size(b, 'long', 13, 14.6, 13.8), z0 = -8, z1 = -2.9, t = 0.7, mid = x0 + 7.2, y = 0.02;
    const slit = (p: number) => ({ p, w: 0.35, h: 0.5, sill: 1.35, shut: SHADE }), front = cut ? low : h;
    wall(b, M, x0, x1, z0, z0 + t, h, stone, { gaps: [slit(-9), slit(-1.6)] });
    wall(b, M, x0, x1, z1 - t, z1, front, stone, { gaps: [{ p: -6.6, w: 1.05, h: 1.85 }, { p: -0.6, w: 1.3, h: 1.85 }, ...(cut ? [] : [slit(-9.4)])] });
    wall(b, M, x0, x0 + t, z0 + t, z1 - t, h, stone);
    wall(b, M, x1 - t, x1, z0 + t, z1 - t, cut ? low : h, stone);
    wall(b, M, mid, mid + 0.6, z0 + t, z1 - t, cut ? low : h, stone, { gaps: [{ p: -4.6, w: 0.9, h: 1.8 }] });
    M.box(-7.15, -6.05, 0, 0.16, z1 - 0.1, z1 + 0.35, tint(stone, 0.05)); // the threshold, an old block
    if (!cut) {
      tiles(b, M, x0, x1, z0, z1, h, 1.2, tile, { wall: stone, ov: 0.32, step: 0.6 });
      M.box(-6.95, -6.88, 0.1, 1.9, z1 - 0.95, z1 - 0.05, wood); // the leaf, standing open
      // smoke tiles: a raised rim round a dark hole
      for (const x of maybe(b, 'smoke2', 0.4) ? [-8.7, -5.6] : [-8.7]) { M.turn([[0.38, -0.1], [0.27, 0.36], [0.19, 0.36]], 8, x, h + 0.78, -4.4, tint(tile, -0.1)); M.turn([[0.19, 0.35], [0, 0.35]], 8, x, h + 0.78, -4.4, SHADE); }
    } else {
      for (const x of [-9.6, -6.6, -2.4, 0.4]) M.rod([x, h - 0.05, z0 + 0.3], [x, h + 0.95, -5.5], 0.14, P.oak);
      M.rod([x0 + 0.3, h + 1, -5.45], [x1 - 0.3, h + 1, -5.45], 0.18, P.oak);
    }

    // the living end, its floor a step higher
    M.box(x0 + t, mid, 0, up, z0 + t, z1 - t, tint(P.mudbrick, 0.03));
    M.turn([[0.6, 0], [0.62, 0.08], [0.36, 0.1], [0, 0.06]], 9, -7.9, up, -5.6, stone);
    M.loose(() => {
      M.turn([[0.22, 0], [0.11, 0.24], [0, 0.4]], 5, -7.9, up + 0.06, -5.6, 0xd9813a);
      M.turn([[0.1, 0.14], [0.2, 0.28], [0.15, 0.42], [0.18, 0.46], [0, 0.42]], 7, -7.5, up, -5.3, SHADE);
    });
    b.light([X(-7.9), 0, -5.6], 3.4, 0xff9a50);
    M.loose(() => { M.box(-10.8, -9.1, up, up + 0.14, -5.6, -3.8, P.reedMat); M.box(-10.8, -9.1, up + 0.14, up + 0.2, -5.6, -4.5, P.barnRed); });
    // the bin for barley, and a shelf of pots along the back wall
    M.box(-10.9, -9.5, up, up + 0.75, -7.3, -6.2, stone, { top: P.barleyField });
    M.box(-8.6, -5, up + 0.95, up + 1.02, -7.3, -6.9, wood, { under: true });
    M.loose(() => { for (const [i, x] of [-8.3, -7.6, -7, -6.4, -5.7].entries()) i % 2 ? M.turn([[0.07, 0], [0.19, 0.12], [0, 0.07]], 7, x, up + 1.02, -7.1, i === 1 ? 0x8a8a3c : 0xc9a24a) : jar(M, x, up + 1.02, -7.1, 0.34, clay); });
    M.loose(() => { for (const [x, k] of [[-8.2, 0.75], [-7.4, 0.62], [-5.4, 0.8]]) jar(M, x, up, -7, k, tint(clay, k > 0.7 ? 0 : -0.06)); });
    if (cut) figure(M, -6.6, up, -6, -0.9, 0x6b7f8f, { h: 1.55, head: 0xe8e0cc, arm: 0.62 });

    // the byre: a manger along the back, the oxen, the plough
    M.box(mid + 0.8, x1 - t - 0.1, y, 0.6, -7.3, -6.7, wood, { top: P.barleyField });
    M.floor(mid + 0.6, x1 - t, -7.3, z1 - t, 0.04, tint(P.barleyField, -0.12));
    ox(M, -2.2, -5.4, Math.PI, 0x9c6f4c, {});
    if (maybe(b, 'pair', 0.6)) ox(M, -0.4, -5.4, Math.PI, 0x6f5038, {});

    // ---- the store: beside the house, or across the yard from it
    const [q0, q1, r0, r1] = across ? [6.4, 9.8, -5.2, -0.4] : [4.6, 10, -7.6, -4.4], sh = 1.95, wt = 0.55, sf = cut ? 0.7 : sh, cx = (q0 + q1) / 2, cz = (r0 + r1) / 2;
    const door = { w: 0.95, h: 1.7 };
    wall(b, M, q0, q1, r0, r0 + wt, sh, stone);
    wall(b, M, q0, q1, r1 - wt, r1, across ? sh : sf, stone, { gaps: across ? [] : [{ p: 5.9, ...door }] });
    wall(b, M, q0, q0 + wt, r0 + wt, r1 - wt, across ? sf : sh, stone, { gaps: across ? [{ p: cz + 0.9, ...door }] : [] });
    wall(b, M, q1 - wt, q1, r0 + wt, r1 - wt, sf, stone);
    if (!cut) tiles(b, M, q0, q1, r0, r1, sh, 0.95, tint(tile, -0.03), { wall: stone, ov: 0.28, step: 0.6 });
    for (const [i, [x, z]] of (across ? [[cx + 0.1, cz - 1], [cx + 0.1, cz + 0.7]] : [[6.4, cz], [8.4, cz]]).entries()) {
      M.turn([[0.78, 0], [0.7, 0.22], [0.57, 0.24], [0.5, 0.06]], 11, x, y, z, P.cisternPlaster);
      M.turn([[0.5, 0.1], [0, 0.1]], 11, x, y, z, P.barleyField);
      if (i) M.box(x - 0.75, x + 0.15, 0.26, 0.34, z - 0.6, z + 0.6, stone, { under: true });
    }
    if (across) dryWall(M, [[x1, -7.7], [6.4, -7.7], [6.4, -5.2]], 1.3, 0.5, stone, 3);

    // ---- the yard: wall, oven, quern, the press on its stone bed
    const yw = 1.05;
    dryWall(M, [[x0, z1], [x0 - 0.7, 3.8], [-1.4, 3.8]], yw, 0.55, stone, 4);
    dryWall(M, [[1.4, 3.8], [11.2, 3.8], [11.2, across ? -0.6 : -4.6], [q1, across ? -0.6 : -4.6]], yw, 0.55, stone, 6);
    b.collider(10.9, 0.55, { at: [X(-6.85), 0, 3.8] }); b.collider(0.6, 6.7, { at: [X(-12), 0, 0.45] }); b.collider(9.8, 0.55, { at: [X(6.3), 0, 3.8] }); b.collider(0.55, 6, { at: [X(11.2), 0, 0.9] });
    tabun(b, [X(-10.2), 0.02, 0.4], 0, { r: 0.65, lit: true });
    b.light([X(-10.2), 0, 1.2], 2.6, 0xff9a50);
    M.loose(() => { M.box(-9, -7.6, 0, 0.6, 2.3, 3.2, 0x7a6248); }); // brushwood for it
    M.turn([[0.3, 0], [0.3, 0.13], [0, 0.13]], 10, -4.2, 0.02, -1.6, P.basaltGalilee); M.turn([[0.28, 0.14], [0.27, 0.26], [0, 0.28]], 10, -4.2, 0.02, -1.6, tint(P.basaltGalilee, 0.06)); M.rod([-4, 0.26, -1.6], [-4, 0.5, -1.6], 0.05, wood);
    figure(M, -4.2, 0.02, -2.25, 0, P.frescoOchre, { h: 1.15, head: 0xe8e0cc, arm: 0.5 }); // a woman kneeling at the quern
    // the press: a bed with a channel and spout, baskets of pulp, a beam held under a post and weighted
    const px = 8.2, pz = 1.6, c = tint(P.porosStone, -0.06);
    M.turn([[0.85, 0], [0.85, 0.42], [0.74, 0.42], [0.7, 0.35], [0.6, 0.35], [0.57, 0.42], [0, 0.42]], 14, px, 0.02, pz, c);
    M.box(px - 0.13, px + 0.13, 0.28, 0.4, pz + 0.8, pz + 1.08, c, { under: true });
    M.loose(() => { M.turn([[0.18, 0], [0.26, 0.2], [0.2, 0.25], [0, 0.18]], 8, px, 0.02, pz + 1.2, clay); });
    M.loose(() => { for (let i = 0; i < 4; i++) M.turn([[0.42, 0], [0.46, 0.06], [0.42, 0.12], [0, 0.12]], 9, px, 0.44 + i * 0.12, pz, i % 2 ? P.reedMat : tint(P.reedMat, -0.08)); });
    for (const e of [-0.22, 0.22]) M.box(px + 1.5, px + 1.72, 0, 1.75, pz + e - 0.09, pz + e + 0.09, wood);
    M.rod([px + 1.95, 1.18, pz], [px - 2.6, 0.98, pz], 0.26, P.oak); M.rod([px + 1.6, 1.36, pz - 0.35], [px + 1.6, 1.36, pz + 0.35], 0.12, wood);
    M.rod([px - 2.3, 0.95, pz], [px - 2.3, 0.4, pz], 0.05, P.reedMat); M.box(px - 2.6, px - 2, 0.12, 0.55, pz - 0.28, pz + 0.28, c, { under: true });
    b.collider(4.6, 1.7, { at: [X(px - 0.3), 0, pz] });
    lamp(b, X(-5.7), 1.5, z1 + 0.1, 2.6);
    if (maybe(b, 'donkey', 0.6)) donkey(b, [X(2.9), 0.02, 0.2], s * 0.8, { panniers: true });

    // ---- the threshing floor: a ring of stones, straw, the grain in a heap, an ox going round
    const [tx, tz, r] = [-9.6, 10.6, size(b, 'floor', 3.2, 4, 3.8)];
    M.turn([[r, 0], [r - 0.05, 0.07], [0, 0.07]], 20, tx, 0.01, tz, tint(P.nariChalk, -0.03));
    for (let i = 0; i < 20; i++) M.at(tx, 0, tz, (i / 20) * Math.PI * 2, () => M.box(-r * 0.14, r * 0.14, 0, 0.2 + (i % 3) * 0.05, r - 0.12, r + 0.12, i % 2 ? stone : tint(stone, 0.04)));
    const ring = Array.from({ length: 14 }, (_, i): V => { const a = (i / 14) * Math.PI * 2, k = r * (0.72 + 0.12 * Math.sin(i * 2.6)); return [tx + Math.sin(a) * k, 0.1, tz + Math.cos(a) * k]; });
    M.loose(() => {
      ring.forEach((p, i) => M.tri(p, ring[(i + 1) % 14], [tx, 0.14, tz], P.barleyField));
      M.turn([[0.9, 0], [0.7, 0.42], [0.3, 0.74], [0, 0.82]], 9, tx + 0.3, 0.1, tz - 0.4, tint(P.barleyField, 0.05));
    });
    ox(M, tx - 2.2, tz + 0.4, 0.2, 0x8a6244, { y: 0.1, graze: true });
    figure(M, tx + 1.9, 0.1, tz + 1.4, -2, 0xd8cfb8, { head: 0xd9bf7a, arm: 0.7 });

    // ---- the land: barley, a few vines, olives
    M.floor(2.6, 16.2, 5.2, 16.4, 0.015, P.rendzinaSoil);
    M.lasting(() => { furrows(M, 2.8, 16, 11.2, 16.2, 0.8, 0.42, P.barleyField, 'x', 0.03); });
    for (let k = 0; k < 2; k++) vineRow(b, 12, [X(9.4), 0.02, 6.6 + k * 2.5], 0, { spacing: 2, seed: b.seed + k });
    for (const [k, [x, z, q]] of ([[-13.6, -12.6, 4.8], [-4.4, -12.8, 4.2], [5.4, -12.4, 5]] as const).entries()) if (k < 2 || maybe(b, 'olive', 0.6)) oliveTree(b, q, [X(x), 0, z], { ancient: k === 0, seed: b.seed + 4 + k });
    goat(b, [X(-0.2), 0.02, -11.4], s * 1.2, {});
    for (const [i, [x, z]] of ([[1.8, -13.4], [10.8, -11.4]] as const).entries()) if (i < 1 || maybe(b, 'sheep', 0.6)) sheep(b, [X(x), 0.02, z], i * 2 + 0.6, { grazing: true });
    M.put(b);
  },
};
