import { P, cisternHead, goat, mix, oliveTree, pithos, tint, vineRow, type BuildingDef } from '@ah/kit';
import { Mass, SHADE, TOWER, dryWall, figure, furrows, hand, hive, jar, lamp, maybe, oldTower, oneOf, size, tiles, wall } from './shared';

/** About 320 to 146 BC: a farmhouse round a court, with one strong tower. */
export const towerFarm: BuildingDef = {
  id: 'tower-farm',
  name: 'Farm with a tower',
  style: 'Late Classical and Hellenistic Greek',
  date: 'about 320 BC',
  summary:
    'A farmhouse out on the land. Mud-brick rooms stand round a court with one gate, and at a corner rises a square tower of stones cut to fit one another. ' +
    'The land gave barley, olives and wine, and some honey. Many of the people who worked on farms like this were slaves. ' +
    'What the towers were for is argued. Stores that had to be kept dry and safe, a lookout, and a refuge have all been proposed. So has a harsher use, as a place to lodge and control slaves. No tower has settled it.',
  materials: ['fitted hard limestone', 'mud brick on a stone footing', 'fir and oak timber', 'clay tiles'],
  lookFor: [
    { label: 'The tower', note: 'Six metres square, of many-sided blocks fitted without mortar. Three towers of this size and work stand in the valleys round Berbati, east of Mycenae. The height here, nine metres, is a guess, as only the lower part of such towers is left.', at: [-8, 7.4, 4.1] },
    { label: 'Court and porch', note: 'One gate leads into the court. A porch on wooden posts faces south, to catch the winter sun and give shade in summer. The house dug at Vari in Attica has this plan.', at: [-1.4, 1.4, -4.8] },
    { label: 'Crushing basin', note: 'Olives are bruised under a stone wheel, pushed round by hand. Mills of this kind are well known only from Hellenistic times on. Their use on this farm is assumed.', at: [4.4, 1.1, 1.1] },
    { label: 'Lever press', note: 'The pulp goes into flat woven bags. A long beam, held in the wall at one end and loaded with stones at the other, squeezes out the oil.', at: [4.7, 1.6, -3.4] },
    { label: 'Clay beehives', note: 'Long clay pots laid on their sides, scored within so that the comb holds. Pieces of many were found at the Vari house.', at: [5, 1.2, 4.7] },
  ],
  modelledOn:
    'Put together from two places. The tower follows the three in the Berbati, Limnes and Miyio valleys, which the Swedish Institute at Athens dates to probably about 300 BC. The best known, at Pyrgouthi, was dug in 1995 and 1997 and is dated to about 325 to 275 BC. ' +
    'The court, the porch and the hives follow the Vari house in Attica, about 14 by 18 metres, published by John Ellis Jones, A. J. Graham and L. H. Sackett in 1973. It had a strong foundation at one corner that is read as a tower. ' +
    'The press room and the use of each room are assumed. The so-called pyramid at Hellenikon near Argos is another strong building of the countryside. It is usually dated to the late fourth century BC and read as a small fort or guard house, not a tomb. Laboratory dates of the third millennium BC, published in the 1990s, are not generally accepted.',
  build(b) {
    const s = hand(b), cut = b.cutaway, M = new Mass(s), mud = oneOf(b, 'mud', [P.mudbrick, tint(P.mudbrick, 0.04), mix(P.mudbrick, P.mudPlaster, 0.5)]), tile = oneOf(b, 'tile', [P.terracotta, tint(P.terracotta, -0.04), tint(P.terracotta, 0.03)]);
    const foot = { foot: 0.6, footColor: P.fieldStone }, H = 3.4, L = 2.5, U = 3.3, low = 1.05, wood = P.oak, earth = tint(P.rendzinaSoil, 0.03), X = (x: number) => s * x;

    // ---- ground
    M.floor(-5, 2, -5, 3.6, 0.03, earth);
    M.floor(-10.6, 6.6, -11.6, -5, 0.05, tint(P.mudPlaster, 0.02));
    M.floor(2.2, 6.6, -7, 3.6, 0.05, tint(P.mudPlaster, -0.02));
    M.floor(-2.6, -0.4, 3.6, 16.8, 0.03, earth);

    // ---- the tower
    const h = size(b, 'tower', 8, 9.4, 9);
    oldTower(b, s, { h, open: cut });
    const { x: tx, z: tz } = TOWER, q = TOWER.w / 2 - TOWER.t;
    for (const y of [2.9, 5.8]) M.box(tx - q, tx + q, y, y + 0.16, tz - q, tz + q, wood, { under: true });
    if (!cut) tiles(b, M, tx - 2.7, tx + 2.7, tz - 2.7, tz + 2.7, h - 0.02, 1.35, tile, { form: 'hip', ov: 0.35 });
    b.loose(() => { for (const [x, z] of [[-9.4, -0.5], [-8.2, -0.6], [-9.5, 0.8]] as const) pithos(b, [X(x), 0.03, z], 0, { h: 1.25 }); });
    if (cut) {
      M.floor(tx - q, tx + q, tz - q, tz + 2.6, 0.05, earth);
      M.loose(() => { for (const [x, z, c] of [[-9.3, -0.4, P.oakDark], [-7.6, -0.6, wood]] as const) M.box(x - 0.55, x + 0.55, 3.06, 3.62, z - 0.3, z + 0.3, c); });
      M.loose(() => { for (const [i, x] of [-9.6, -8.2, -6.9].entries()) M.box(x - 0.4, x + 0.4, 5.96, 6.1, -1, 0.8, [P.reedMat, tint(P.reedMat, -0.06), P.frescoOchre][i]); });
      // ladders
      M.loose(() => { for (const [y0, y1, x] of [[0.05, 3, -6.6], [3.06, 5.9, -9.9]] as const) { for (const d of [-0.2, 0.2]) M.rod([x + d, y0, 2.3], [x + d, y1 + 0.5, 1.5], 0.08, wood); for (let i = 1; i < 8; i++) M.rod([x - 0.2, y0 + i * 0.36, 2.3 - i * 0.09], [x + 0.2, y0 + i * 0.36, 2.3 - i * 0.09], 0.05, wood); } });
      lamp(b, X(-7.4), 3.62, -0.6, 2.4);
    }

    // ---- the house walls
    const shut = P.oakDark, slit = (p: number) => ({ p, w: 0.5, h: 0.6, sill: 2.1, shut: SHADE });
    wall(b, M, -11, 7, -12, -11.5, H, mud, { ...foot, gaps: [slit(-8), slit(-2), slit(4)] });
    wall(b, M, -11, -10.5, -11.5, -2, U, mud, { ...foot, gaps: [slit(-9.2)] });
    wall(b, M, 6.5, 7, -11.5, 4, cut ? low : U, mud, { ...foot, gaps: cut ? [] : [slit(-9.4), slit(-3), slit(1)] });
    wall(b, M, -5, 2, 3.5, 4, cut ? low : 2.7, mud, { ...foot, gaps: [{ p: -1.5, w: 1.7, h: 2.2 }] });
    wall(b, M, 2, 6.5, 3.5, 4, cut ? low : L, mud, { ...foot });
    if (!cut) { M.roof(-4.9, 1.7, 3.55, 3.95, 2.7, 0.2, tile, { ov: 0.2, verge: 0.05, wall: mud }); }
    for (const [x, r] of [[-2.35, 1.2], [-0.65, -1.2]] as const) M.at(x, 0.05, 3.6, r, () => M.box(x < -1.5 ? 0 : -0.8, x < -1.5 ? 0.8 : 0, 0, 2.1, -0.04, 0.04, shut));
    // inside: the north rooms, the west store, the press room
    const nl = cut ? low : H, door = (p: number, w = 1) => ({ p, w, h: 2 });
    wall(b, M, -10.5, 6.5, -7.5, -7.1, nl, mud, { ...foot, foot: 0.4, gaps: [door(-8.6), door(-2), door(1)] });
    wall(b, M, -5, -4.7, -11.5, -7.5, cut ? low : 3.2, mud, { solid: true });
    wall(b, M, -0.6, -0.3, -11.5, -7.5, cut ? low : 3.2, mud);
    wall(b, M, -5.2, -4.8, -7.1, -2, cut ? low : L, mud, { ...foot, foot: 0.4, gaps: [door(-4.2)] });
    wall(b, M, 2, 2.4, -7.1, 3.5, cut ? low : L, mud, { ...foot, foot: 0.4, gaps: [door(1.4, 1.5)] });
    // the porch
    for (const x of [-4.4, -2.3, -0.2, 1.8]) { M.box(x - 0.22, x + 0.22, 0, 0.18, -5.32, -4.88, P.fieldStone); M.box(x - 0.1, x + 0.1, 0.18, 2.35, -5.2, -5, wood); }
    M.box(-4.8, 2, 2.35, 2.55, -5.22, -4.98, wood, { under: true });
    if (!cut) {
      tiles(b, M, -11, 7, -12, -7.1, H, 1.05, tile, { wall: mud });
      tiles(b, M, -4.8, 2, -7.1, -5.1, 2.5, 0.65, tile, { form: 'shed', high: '-z', ov: 0.3 });
      tiles(b, M, -11, -4.8, -7.1, -2, L, U - L, tile, { form: 'shed', high: '-x', ov: 0.25, wall: mud });
      tiles(b, M, 2, 7, -7.1, 4, L, U - L, tile, { form: 'shed', high: '+x', ov: 0.25, wall: mud });
    }

    // ---- what goes on in the rooms
    
    b.beamPress({ at: [X(4.7), 0.05, -3.5], len: 5.2, weights: 3, stone: P.porosStone });
    b.crushBasin(0.7, { at: [X(4.4), 0.05, 1.1], rotY: -Math.PI / 2, stone: P.porosStone });
    figure(M, 4.95, 0.05, 2.9, 2.6, 0xd8cdb4, { arm: 0.62 });
    M.turn([[0.5, 0], [0.55, 0.06], [0.2, 0.1], [0, 0.1]], 9, -8, 0.05, -9.6, P.fieldStone);
    M.loose(() => { M.turn([[0.22, 0], [0.12, 0.24], [0, 0.4]], 5, -8, 0.14, -9.6, 0xd9813a); });
    b.light([X(-8), 0, -9.4], 3, 0xff9a50);
    for (const x of [-10, -9.4]) jar(M, x, 0.05, -11, 0.8, P.terracotta);
    // a loom with its weights, a bed
    M.loose(() => {
      for (const x of [-4.1, -2.5]) M.rod([x, 0.05, -10.9], [x, 2.1, -11.35], 0.12, wood);
      M.rod([-4.3, 2.05, -11.3], [-2.3, 2.05, -11.3], 0.12, wood);
      M.face([[-3.9, 0.5, -10.95], [-2.7, 0.5, -10.95], [-2.7, 2, -11.2], [-3.9, 2, -11.2]], 0xc9b48c);
      for (let i = 0; i < 6; i++) M.box(-3.85 + i * 0.2, -3.75 + i * 0.2, 0.3, 0.5, -11, -10.9, P.terracotta);
    });
    M.loose(() => { for (const [x, z, w, d] of [[1.4, -11, 1.9, 0.85], [5.9, -9.4, 0.85, 1.9]] as const) { M.box(x - w / 2, x + w / 2, 0.05, 0.42, z - d / 2, z + d / 2, wood); M.box(x - w / 2 + 0.05, x + w / 2 - 0.05, 0.42, 0.54, z - d / 2 + 0.05, z + d / 2 - 0.05, P.frescoRed); } });
    for (const [x, z] of [[-9.8, -6.2], [-9.8, -5], [-9.8, -3.8]] as const) jar(M, x, 0.05, z, 1.1, tint(P.terracotta, 0.04));
    M.loose(() => { M.box(-7.4, -5.8, 0.05, 0.75, -3.2, -2.4, P.barleyField); });
    cisternHead(b, [X(-3.6), 0.03, 0.8], 0, { r: 0.5, h: 0.55, color: P.porosStone });
    lamp(b, X(-0.3), 1.9, -4.86, 3);
    lamp(b, X(2.9), 1.05, 3.2, 2.6);

    // ---- hives on a bench by the south wall
    M.box(2.4, 6.9, 0, 0.55, 4.35, 5.05, P.fieldStone);
    for (let i = 0; i < 6; i++) hive(M, 2.85 + i * 0.68, 0.55, 4.72, i % 2 ? P.terracotta : tint(P.terracotta, 0.05));

    // ---- the land
    M.floor(1.2, 16.4, 7, 16.2, 0.02, P.rendzinaSoil);
    for (let i = 0; i < 3; i++) vineRow(b, 13, [X(8.8), 0.02, 8.6 + i * 2.8], 0, { spacing: 2.1, seed: b.seed + i });
    M.floor(-16.4, -4, 6.8, 16.2, 0.02, tint(P.barleyField, -0.04));
    M.lasting(() => { furrows(M, -16.2, -4.2, 7, 16, 0.95, 0.42, P.barleyField, 'x', 0.03); });
    dryWall(M, [[-16.6, 5.8], [-16.6, -16.4], [-4, -16.4]], 0.8, 0.5, P.fieldStone, b.seed + 3);
    for (const [i, [x, z, k]] of ([[-13.6, -5, 4.4], [11.4, -10.6, 4.8], [12.4, -3.4, 4.2], [11, 2.6, 4.4], [2.4, -14.4, 3.8]] as const).entries()) if (i < 3 || maybe(b, `olive${i}`, 0.6)) oliveTree(b, k * size(b, `oh${i}`, 0.85, 1.12, 1), [X(x), 0, z], { ancient: i === 1, seed: b.seed + i });
    goat(b, [X(9.2), 0, -7.4], 1.2, { grazing: true });
    M.put(b);
  },
};
