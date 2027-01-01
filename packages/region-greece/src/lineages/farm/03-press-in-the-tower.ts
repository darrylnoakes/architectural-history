import { P, donkey, goat, oliveTree, pithos, tabun, tint, vineRow, type BuildingDef } from '@ah/kit';
import { Mass, SHADE, TOWER, dryWall, figure, furrows, hand, jar, lamp, maybe, oldTower, oneOf, size, tiles, wall } from './shared';

/** About 580 to 620: a family farm built against the stump of the old tower. */
export const pressInTheTower: BuildingDef = {
  id: 'press-in-the-tower',
  name: 'Farm in an old tower',
  style: 'Late Roman country building',
  date: 'about AD 580',
  summary:
    'The tower is more than eight hundred years old, and its top has long fallen. A family has patched it with rubble, roofed it again and set up a press inside. Lower rooms of field stones and clay lean against it. ' +
    'They grow barley, wheat, beans and peas, and make wine or oil for the farm’s own jars. Other farmhouses, large and small, stand along the valley floor.',
  materials: ['old fitted blocks', 'field stones laid in clay', 'timber', 'reused clay tiles'],
  lookFor: [
    { label: 'Old blocks, new rubble', note: 'Below are the many-sided blocks of the tower of about 300 BC. Above the broken edge the wall goes on in small field stones and clay. How much of the tower still stood at the time is not known.', at: [-8, 3.4, 4.1] },
    { label: 'Screw press', note: 'A wooden screw presses down on the bags. The excavators found the remains of one in the tower, and a built press bed in its south-west corner.', at: [-9.3, 2.4, 2] },
    { label: 'Spout', note: 'A clay pipe takes the juice through the wall to a jar outside. The press probably made wine, though no grape pips were found in the tower.', at: [-11.4, 0.6, 2.3] },
    { label: 'Storage jars', note: 'Large jars, four in the tower and four sunk in the floor of the store. The excavators found broken jars, and a bench to stand them on, under the fallen roof. The number here, and sinking them, are ours.', at: [-6.7, 1.2, -0.7] },
    { label: 'Bread oven', note: 'A clay dome in the yard, heated with brushwood. It is assumed; the excavation did not report one.', at: [1.6, 0.8, 1.6] },
  ],
  modelledOn:
    'Pyrgouthi in the Berbati valley, east of Mycenae, dug by the Swedish Institute at Athens in 1995 and 1997 and published by Jenni Hjohlman, Arto Penttinen and Berit Wells in 2005. The finds date the farm there to the late sixth and early seventh centuries. ' +
    'Fire brought the roof of the tower down on the press, the jars and a store of grain, probably in the first half of the seventh century. The rooms round the tower are simplified, and the treading floor in the yard is assumed.',
  build(b) {
    const s = hand(b), cut = b.cutaway, M = new Mass(s), X = (x: number) => s * x, stone = oneOf(b, 'stone', [P.fieldStone, tint(P.fieldStone, 0.04), tint(P.fieldStone, -0.04)]), tile = tint(P.romanTile, -0.05), wood = P.oakDark, earth = tint(P.rendzinaSoil, 0.02), low = 1;
    const { x: tx, z: tz, w } = TOWER, top = size(b, 'top', 4.5, 5.2, 4.9);

    M.floor(-10.4, 9, -9.4, 3.8, 0.03, earth);
    M.floor(-0.4, 1.8, 3.8, 16.8, 0.03, earth);

    // ---- the stump, and rubble on its broken edge
    oldTower(b, s, { h: 3.5, ruin: 0.3, open: cut, stones: 26 });
    const o = w / 2 - 0.1, i = w / 2 - 0.62, slit = (p: number) => ({ p, w: 0.4, h: 0.6, sill: 3.7, shut: SHADE }), patch = { solid: false as const };
    wall(b, M, tx - o, tx + o, tz - o, tz - i, top, stone, { ...patch });
    if (!cut) wall(b, M, tx - o, tx + o, tz + i, tz + o, top, stone, { ...patch, gaps: [slit(tx)] });
    wall(b, M, tx - o, tx - i, tz - i, tz + i, top, stone, { ...patch, gaps: [slit(tz)] });
    wall(b, M, tx + i, tx + o, tz - i, tz + i, top, stone, { ...patch, gaps: [{ p: tz, w: 1.1, h: 1.95 }] });
    if (!cut) tiles(b, M, tx - o, tx + o, tz - o, tz + o, top, 1.2, tile, { ridge: 'x', wall: stone, ov: 0.28 });
    else for (const z of [-1.2, 0.2]) M.rod([tx - o, top - 0.1, z], [tx + o, top - 0.1, z], 0.2, wood);

    // the press on its plastered bed, a pipe through the wall
    M.box(tx - 2.4, tx - 0.1, 0.03, 0.4, 1.1, 3.2, P.cisternPlaster, { top: tint(P.cisternPlaster, 0.05) });
    b.screwPress({ at: [X(-9.25), 0.4, 2.1], stone: P.porosStone, wood: P.oak });
    M.rod([-10.3, 0.5, 2.3], [-11.5, 0.4, 2.3], 0.18, P.terracotta);
    M.loose(() => { M.turn([[0.26, 0], [0.36, 0.3], [0.33, 0.36], [0, 0.3]], 8, -11.55, 0, 2.3, P.terracotta); });
    b.loose(() => { for (const [x, z] of [[-9.8, -1], [-8.7, -1.1], [-7.5, -1.1], [-6.4, -1]] as const) pithos(b, [X(x), 0.03, z], x, { h: 1.2, lid: x === -8.7 }); });
    if (cut) figure(M, -7.6, 0.03, 1.7, -Math.PI / 2, P.frescoOchre, { arm: 0.66 });
    lamp(b, X(-6.2), 2.05, 2.2, 2.8);

    // ---- rooms of rubble against it: x -11..9, z -10..-3
    const h = 2.6, hb = 2.6, wl = cut ? low : h, door = (p: number) => ({ p, w: 1, h: 1.9 });
    wall(b, M, -11, 9, -10, -9.4, hb, stone, { gaps: [{ p: -2, w: 0.5, h: 0.5, sill: 1.6, shut: SHADE }, { p: 5, w: 0.5, h: 0.5, sill: 1.6, shut: SHADE }] });
    wall(b, M, -11, -10.4, -9.4, -2, hb, stone);
    wall(b, M, 8.4, 9, -9.4, -3, wl, stone, { gaps: cut ? [] : [{ p: -6, w: 0.5, h: 0.5, sill: 1.6, shut: SHADE }] });
    wall(b, M, -5, 8.4, -3.6, -3, wl, stone, { gaps: [door(-1.6), { p: 5.6, w: 1.7, h: 2 }] });
    wall(b, M, -5.6, -5, -9.4, -2, wl, stone, { gaps: [door(-7)] });
    wall(b, M, 2.4, 2.9, -9.4, -3.6, wl, stone);
    if (!cut) {
      tiles(b, M, -5.6, 9, -10, -3, h, 1.45, tile, { wall: stone, ov: 0.3 });
      tiles(b, M, -11, -5.1, -10, -2, h, 1.2, tint(tile, 0.03), { ridge: 'z', wall: stone, ov: 0.25 });
    }
    // the store, the living room, the byre
    for (const [x, z] of [[-9.6, -8.4], [-8.2, -8.4], [-9.6, -6.9], [-8.2, -6.9]] as const) pithos(b, [X(x), 0.03, z], 0, { h: 1.4, sunk: true, lid: x < -9 });
    M.loose(() => { M.box(-7.4, -5.9, 0.03, 0.8, -4.2, -3, P.barleyField); });
    jar(M, -10, 0.03, -3.4, 0.7, P.terracotta); jar(M, -9.5, 0.03, -3.8, 0.6, tint(P.terracotta, -0.05));
    M.turn([[0.55, 0], [0.6, 0.08], [0.3, 0.1], [0, 0.08]], 8, -1.4, 0.03, -6.6, stone);
    M.loose(() => { M.turn([[0.24, 0], [0.12, 0.26], [0, 0.42]], 5, -1.4, 0.1, -6.6, 0xd9813a); });
    b.light([X(-1.4), 0, -6.4], 3.2, 0xff9a50);
    M.loose(() => { M.box(-4.7, -3.2, 0.03, 0.5, -9.2, -7.4, wood, { top: P.reedMat }); });
    M.loose(() => { M.box(0.6, 1.9, 0.03, 0.75, -9.1, -8.4, wood); });
    M.loose(() => { for (const x of [0.8, 1.2, 1.6]) jar(M, x, 0.75, -8.75, 0.28, P.terracotta); });
    M.box(3.1, 8.2, 0.03, 0.5, -9.3, -8.5, tint(wood, 0.05), { top: P.barleyField });
    donkey(b, [X(4.4), 0.03, -6.6], Math.PI, {});
    goat(b, [X(6.9), 0.03, -6.4], 2.6, {});

    // ---- the yard: a wall, an oven, a treading floor of plaster
    dryWall(M, [[-4.9, 3.8], [-0.6, 3.8]], 1.05, 0.5, stone, 4);
    dryWall(M, [[2, 3.8], [8.8, 3.8], [8.8, -2.9]], 1.05, 0.5, stone, 6);
    b.collider(4.3, 0.5, { at: [X(-2.75), 0, 3.8] }); b.collider(6.8, 0.5, { at: [X(5.4), 0, 3.8] }); b.collider(0.5, 6.7, { at: [X(8.8), 0, 0.4] });
    tabun(b, [X(2.2), 0.03, 1.7], 0, { r: 0.62, lit: true });
    b.light([X(2.2), 0, 2.4], 2.6, 0xff9a50);
    const [a0, a1, c0, c1] = [4.8, 7.8, -1.6, 0.9], pl = P.cisternPlaster;
    M.box(a0, a1, 0, 0.5, c0, c1, stone, { top: tint(P.barnRed, 0.08) });
    for (const [x0, x1, z0, z1] of [[a0, a1, c0, c0 + 0.22], [a0, a1, c1 - 0.22, c1], [a0, a0 + 0.22, c0 + 0.22, c1 - 0.22], [a1 - 0.22, a1, c0 + 0.22, c1 - 0.22]]) M.box(x0, x1, 0.5, 0.78, z0, z1, pl);
    M.box(6.1, 6.5, 0.4, 0.52, c1, c1 + 0.35, P.terracotta, { under: true });
    M.turn([[0.34, 0], [0.46, 0.34], [0.42, 0.38], [0.36, 0.28], [0, 0.28]], 9, 6.3, 0, c1 + 0.65, P.terracotta);
    b.collider(a1 - a0, c1 - c0, { at: [X((a0 + a1) / 2), 0, (c0 + c1) / 2] });
    M.loose(() => { M.box(-4.6, -2.9, 0, 0.7, -2.6, -1.6, 0x7a6248); }); // brushwood
    jar(M, -4.4, 0, 2.6, 0.75, P.terracotta);

    // ---- the land: beans and barley, a few vines, old olives
    M.floor(-16.2, -2, 6.2, 16, 0.02, P.rendzinaSoil);
    M.lasting(() => {
      furrows(M, -16, -2.2, 6.4, 10.6, 0.9, 0.3, P.leaf, 'x', 0.03);
      furrows(M, -16, -2.2, 11.2, 15.8, 0.95, 0.42, P.barleyField, 'x', 0.03);
    });
    M.floor(3.2, 16.2, 6.2, 16, 0.02, P.rendzinaSoil);
    for (let k = 0; k < 3; k++) vineRow(b, 11.6, [X(9.7), 0.02, 7.8 + k * 2.8], 0, { spacing: 2.1, seed: b.seed + k });
    for (const [k, [x, z, q]] of ([[-14, -8, 5], [13, -8.4, 4.6], [13.2, 0.4, 4.2], [-2, -13.4, 4.2]] as const).entries()) if (k < 2 || maybe(b, `olive${k}`, 0.6)) oliveTree(b, q, [X(x), 0, z], { ancient: k !== 2, seed: b.seed + 7 + k });
    // blocks fallen from the top of the tower
    for (const [x, z, r, k] of [[-13.2, 0.6, 0.4, 0.9], [-12.7, -1, 1.1, 0.7], [-13.6, 3.6, 0.8, 0.6]] as const) b.box(k, k * 0.6, k * 0.8, P.citadelStone, { at: [X(x), 0, z], rotY: r, jitter: false });
    M.put(b);
  },
};
