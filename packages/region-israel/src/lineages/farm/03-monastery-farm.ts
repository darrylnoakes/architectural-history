import { P, cisternHead, donkey, goat, oliveTree, tabun, tint, vineRow, waterJars, type BuildingDef } from '@ah/kit';
import { Mass, SHADE, dryWall, furrows } from './shared';

/** About 480 to 800: a walled house of some twenty monks who lived by oil and wine. The altar end is at -Z, which the planner turns to the east. */
export const monasteryFarm: BuildingDef = {
  id: 'monastery-farm',
  name: 'Farming monastery',
  style: 'Byzantine, province of Palaestina Prima',
  date: 'about 500 to 700',
  summary:
    'A small community of monks, perhaps fifteen or twenty, who prayed together and lived by their oil and wine. Everything opens on a court behind a plain wall: a chapel with its apse to the east, cells on an upper floor over the stables, a common dining room, a press. The tower was a place to keep watch and to shut oneself in. ' +
    'A number of such houses are known in the western foothills and the hills of Samaria, from the fifth or sixth century on. At Khirbet es-Suyyagh, near Beth Shemesh, dug by Itamar Taxel in 2004 and 2005, the monastery was built in the sixth century over an older farm, was damaged about the middle of the seventh, probably by an earthquake, and was roughly repaired. ' +
    'The Arab conquest of the 630s did not end it: the monks had gone by about 700 or soon after, and farming families later lived in the rooms.',
  materials: ['limestone rubble and blocks', 'lime plaster', 'timber and roof tiles', 'mosaic'],
  lookFor: [
    { label: 'Apse', note: 'The altar stood before this half-round end, which points to the sunrise. Seen from outside it bulges through the back wall.', at: [9.4, 3.4, -16.6] },
    { label: 'Mosaic floor', note: 'White ground with plain geometry in black, red and ochre. Floors of country chapels were laid by travelling workshops.', at: [9.4, 0.5, -8] },
    { label: 'Tower', note: 'The tallest and strongest part, next to the gate. Its lower door could be barred, and there was room above for people and stores.', at: [-9.8, 7.6, 9.1] },
    { label: 'Cells over the stables', note: 'Beasts below, monks above, reached by an outside stair and a timber gallery. How the upper floors looked is a reconstruction: only the ground floors are found.', at: [-8.3, 4.2, -5] },
    { label: 'Wine press with a mosaic floor', note: 'A hard floor of large white cubes drained to a deep vat. Wine of the region was shipped abroad in tall jars; how much came from small houses like this is not known.', at: [7.6, 1.1, 12.2] },
  ],
  modelledOn: 'Generic, after the plan of parts at Khirbet es-Suyyagh (Itamar Taxel, 2004 to 2005) and at the monastery of Deir Qal’a in the western hills of Samaria, which took over an older fort with a watchtower. The arrangement and the size are simplified.',
  influences: ['basilica'],
  build(b) {
    const stone = b.pick([P.mizziLimestone, tint(P.mizziLimestone, -0.02), tint(P.mizziLimestone, 0.02)]), pale = P.melekeLimestone, tile = P.romanTile, roofMud = tint(P.limePlasterLevant, -0.16), open = b.cutaway;
    const X = 13, Z0 = -15, Z1 = 9, t = 0.7;

    // ---- the ground, clear of the press
    const G = new Mass();
    G.floor(-X, X, Z0, Z1, 0.04, tint(P.rendzinaSoil, 0.02));
    G.floor(-17.6, -2.6, Z1, 17.6, 0.03, P.summerGrass);
    G.floor(-2.6, 0.6, Z1, 17.6, 0.05, P.rendzinaSoil);

    // ---- the wall round it, and the gate
    const wall = { manner: 'rubble' as const, course: 0.45, stone: 0.7, jitter: false };
    const H = 3.6;
    b.ashlar(4.6, H, t, stone, { at: [-4.7, 0, Z1 - t / 2], ...wall, only: ['+z'], stones: 40, seed: 2 });
    b.ashlar(12.6, H, t, stone, { at: [6.7, 0, Z1 - t / 2], ...wall, only: ['+z'], stones: 60, seed: 3, openings: [{ x: 3.5, sill: 2.1, w: 0.5, h: 0.6 }] });
    b.ashlar(2.8, 4.5, 1, pale, { at: [-1, 0, Z1 - 0.4], manner: 'block', course: 0.55, stones: 40, openings: [{ w: 1.7, h: 2.7, shape: 'round', through: true, surround: tint(pale, 0.03) }] });
    G.box(-2.55, 0.55, 4.5, 4.7, Z1 - 1.05, Z1 + 0.25, tint(pale, 0.02), { under: true });
    // a plain cross on the slab over the gate
    G.box(-1.05, -0.95, 3.35, 4.15, Z1 + 0.1, Z1 + 0.15, P.frescoRed);
    G.box(-1.3, -0.7, 3.75, 3.86, Z1 + 0.1, Z1 + 0.15, P.frescoRed);
    b.box(0.85, 2.5, 0.1, P.cedarBeam, { at: [-1.95, 0.05, Z1 - 1.35], rotY: 1.4 });
    b.collider(9, t, { at: [-6.4, 0, Z1 - t / 2] });
    b.collider(13.2, t, { at: [6.5, 0, Z1 - t / 2] });

    // ---- the tower, front left
    b.ashlar(6.4, 8.6, 6.4, stone, {
      at: [-9.8, 0, Z1 - 3.2], manner: 'block', course: 0.6, stone: 1.1, stones: 130, jitter: false,
      openings: [{ side: '+x', x: 0.9, w: 0.95, h: 1.8, color: P.cedarBeam }, { sill: 3.6, w: 0.45, h: 0.9 }, { sill: 6.4, x: -1.2, w: 0.6, h: 0.9 }, { sill: 6.4, x: 1.2, w: 0.6, h: 0.9 }, { side: '-x', sill: 6.4, w: 0.6, h: 0.9 }, { side: '+x', sill: 6.4, w: 0.6, h: 0.9 }, { side: '-z', sill: 6.8, w: 0.6, h: 0.9 }],
    });
    for (const s of [-1, 1]) {
      G.box(-13, -6.6, 8.6, 9.4, 5.8 + s * 3 - 0.2, 5.8 + s * 3 + 0.2, stone);
      G.box(-9.8 + s * 3 - 0.2, -9.8 + s * 3 + 0.2, 8.6, 9.4, 3, 8.6, stone);
    }
    G.floor(-12.6, -7, 3, 8.6, 8.65, roofMud);
    b.collider(6.4, 6.4, { at: [-9.8, 0, 5.8] });

    // ---- the chapel, 5.6 by 10 m, with its apse through the back wall
    const cx = 9.4, cw = 5.6, c0 = Z0 + 0.4, c1 = -4.6, ch = 5;
    const win = (side: '+x' | '-x', x: number) => ({ side, x, sill: 2.9, w: 0.65, h: 1.2, shape: 'round' as const });
    const cwl = { ...wall, manner: 'block' as const, stones: 60 };
    for (const s of [-1, 1] as const) {
      const low = open && s < 0 ? 1.3 : ch, side = s > 0 ? ('+x' as const) : ('-x' as const);
      b.ashlar(0.6, low, c1 - c0, stone, { at: [cx + s * (cw / 2 - 0.3), 0, (c0 + c1) / 2], ...cwl, only: [side], openings: low < ch ? [] : [win(side, -2.8), win(side, 0), win(side, 2.8)], seed: 5 + s });
    }
    b.ashlar(cw, ch, 0.6, stone, { at: [cx, 0, c1 - 0.3], ...cwl, only: ['+z'], openings: [{ w: 1.3, h: 2.4, through: true, surround: pale }, { sill: 3.4, w: 0.8, h: 1, shape: 'round' }], seed: 8 });
    b.extrude([[-cw / 2, 0], [cw / 2, 0], [0, 1.75]], 0.6, stone, { at: [cx, ch, c1 - 0.3], jitter: false });
    b.archWall(cw, ch, 0.6, stone, { at: [cx, 0, c0 + 0.3], openings: 1, openW: 3.1, openH: 4.3, shape: 'round', jitter: false });
    b.extrude([[-cw / 2, 0], [cw / 2, 0], [0, 1.75]], 0.6, stone, { at: [cx, ch, c0 + 0.3], jitter: false });
    const A = new Mass(), half: [number, number][] = Array.from({ length: 9 }, (_, i) => { const a = Math.PI / 2 + (i / 8) * Math.PI; return [Math.sin(a), Math.cos(a)]; });
    for (let i = 0; i < 8; i++) {
      const [p, q] = [half[i], half[i + 1]], at = (v: [number, number], r: number, y: number): [number, number, number] => [cx + v[0] * r, y, c0 + v[1] * r];
      A.face([at(p, 2.15, 0), at(q, 2.15, 0), at(q, 2.15, 4.1), at(p, 2.15, 4.1)], i % 2 ? stone : tint(stone, -0.015));
      A.face([at(p, 1.6, 0), at(q, 1.6, 0), at(q, 1.6, 4.1), at(p, 1.6, 4.1)], P.limePlasterLevant);
      A.tri(at(p, 2.45, 4), at(q, 2.45, 4), [cx, 5.1, c0], tile);
      A.tri(at(p, 1.6, 4.05), at(q, 1.6, 4.05), [cx, 4.6, c0 + 0.02], tint(P.limePlasterLevant, -0.1));
    }
    A.box(cx - 0.3, cx + 0.3, 1.7, 2.7, c0 - 2.18, c0 - 2.1, P.windowDark);
    A.floor(cx - 1.6, cx + 1.6, c0 - 1.7, c0 + 2.6, 0.24, tint(pale, 0.02));
    A.box(cx - 2.2, cx + 2.2, 0, 0.23, c0 + 0.6, c0 + 2.9, pale);
    // the altar table and the low screen before it
    A.box(cx - 0.7, cx + 0.7, 1.08, 1.2, c0 + 0.7, c0 + 1.4, P.marble, { under: true });
    for (const s of [-1, 1]) for (const z of [0.8, 1.3]) A.box(cx + s * 0.55 - 0.06, cx + s * 0.55 + 0.06, 0.23, 1.08, c0 + z - 0.06, c0 + z + 0.06, P.marble);
    for (const s of [-1, 1]) A.box(cx + s * 1.35 - 0.85, cx + s * 1.35 + 0.85, 0.23, 1.05, c0 + 2.7, c0 + 2.82, P.marble);
    A.put(b);
    b.mosaicFloor(cw - 1.4, 6, { at: [cx, 0.05, c0 + 6.2], field: 'grid', borders: ['line', 'line'], cell: 1.2 });
    // the tiled roof: whole in the town, only its trusses when looked into
    const R = new Mass();
    if (!open) R.roof(cx - cw / 2, cx + cw / 2, c0, c1, ch, 1.75, tile, { ridge: 'z', ov: 0.35, verge: 0.2, wall: stone });
    else for (const z of [-11.4, -9, -6.6]) { R.rod([cx - 2.6, ch, z], [cx + 2.6, ch, z], 0.2, P.cedarBeam); for (const s of [-1, 1]) R.rod([cx + s * 2.6, ch, z], [cx, ch + 1.7, z], 0.17, P.cedarBeam); R.rod([cx, ch, z], [cx, ch + 1.7, z], 0.14, P.cedarBeam); }
    R.box(cx - 0.05, cx + 0.05, ch + 1.85, ch + 2.75, c1 - 0.35, c1 - 0.25, P.iron);
    R.box(cx - 0.3, cx + 0.3, ch + 2.3, ch + 2.4, c1 - 0.35, c1 - 0.25, P.iron);
    // a glass lamp on a chain
    R.loose(() => {
      R.rod([cx, ch, -8], [cx, 3.1, -8], 0.03, P.iron);
      R.turn([[0.05, 0], [0.16, 0.24]], 6, cx, 2.86, -8, P.windowLit);
    });
    R.put(b);
    b.light([cx, 0, -8], 3.2, 0xffb468);
    for (const s of [-1, 1]) b.collider(0.6, c1 - c0, { at: [cx + s * (cw / 2 - 0.3), 0, (c0 + c1) / 2] });
    b.collider(cw, 2.4, { at: [cx, 0, c0 - 1] });
    for (const s of [-1, 1]) b.collider(2.1, 0.6, { at: [cx + s * 1.75, 0, c1 - 0.3] });

    // ---- the stables with the cells over them, down the left side
    const lx = -10.6, lw = 4.8, l0 = Z0, l1 = 2.4, hs = 2.6, hc = 5.2;
    b.ashlar(lw, hc, l1 - l0, stone, { at: [lx, 0, (l0 + l1) / 2], ...wall, upper: { from: hs, color: P.limePlasterLevant }, stones: 80, only: ['-x', '+x', '-z'], seed: 11, openings: [
      ...[-6.4, -1.6, 4].map((x) => ({ side: '+x' as const, x, w: 1.5, h: 2, shape: 'round' as const, color: SHADE })),
      ...[-6.9, -3.6, -0.3, 3, 6.3].flatMap((x) => [{ side: '+x' as const, x, sill: hs + 0.15, w: 0.8, h: 1.75, color: P.cedarBeam }, { side: '-x' as const, x, sill: 3.7, w: 0.4, h: 0.55 }]),
    ] });
    b.mudRoof(lw, l1 - l0, roofMud, { at: [lx, hc, (l0 + l1) / 2], logs: 0, parapet: 0.4 });
    // the gallery on posts, its stair, and a lamp by the third door
    const E = new Mass(), gx = lx + lw / 2;
    E.box(gx, gx + 1.3, hs - 0.05, hs + 0.08, -9.4, l1, P.cedarBeam, { under: true });
    for (const z of [-9.2, -6.3, -3.4, -0.5, 2.2]) { E.rod([gx + 1.2, 0, z], [gx + 1.2, 4.75, z], 0.16, P.cedarBeam); }
    for (const y of [3.1, 3.6]) E.rod([gx + 1.2, y, -9.2], [gx + 1.2, y, 2.2], 0.08, P.cedarBeam);
    E.at(gx, 0, -3.5, Math.PI / 2, () => E.lean(-5.95, 5.95, 0, 1.55, 4.65, 5.05, tint(tile, -0.02)));
    E.box(gx + 0.02, gx + 0.12, 4.1, 4.28, -2.4, -2.3, P.windowLit);
    E.put(b);
    b.light([gx + 1.4, 0, -2.3], 2.6, 0xff9a50);
    for (let i = 0; i < 9; i++) b.box(1.2, (hs * (i + 1)) / 9.4, 0.36, stone, { at: [gx + 0.62, 0, 5.4 - 0.36 * i + 0.1], jitter: false });
    b.collider(lw, l1 - l0, { at: [lx, 0, (l0 + l1) / 2] });
    b.collider(1.3, 3.4, { at: [gx + 0.62, 0, 4] });

    // ---- the dining room across the back
    b.ashlar(13.4, 3.4, 4.8, stone, { at: [-1.2, 0, Z0 + 2.4], ...wall, stones: 80, only: ['+z', '-z'], seed: 13, openings: [{ x: 2.6, w: 1.1, h: 2, surround: pale }, { x: -1.4, sill: 1.5, w: 0.6, h: 0.8 }, { x: 5.2, sill: 1.5, w: 0.6, h: 0.8 }, ...[-4, 0, 4].map((x) => ({ side: '-z' as const, x, sill: 2.1, w: 0.5, h: 0.6 }))] });
    const F = new Mass();
    F.roof(-7.9, 5.5, Z0, Z0 + 4.8, 3.4, 1.3, tile, { ov: 0.3, verge: 0.1, wall: stone });
    F.put(b);
    b.collider(13.4, 4.8, { at: [-1.2, 0, Z0 + 2.4] });
    b.box(1.2, 3.6, 0.6, stone, { at: [12.6, 0, Z0 + 0.3], jitter: false });

    // ---- the press house along the right, its roof off when looked into
    const o0 = -2.2, o1 = Z1 - t;
    b.ashlar(0.6, 3.2, o1 - o0, stone, { at: [X - 0.3, 0, (o0 + o1) / 2], ...wall, stones: 60, only: ['+x'], seed: 15, openings: [{ side: '+x', x: -2, sill: 2, w: 0.5, h: 0.6 }, { side: '+x', x: 2, sill: 2, w: 0.5, h: 0.6 }] });
    b.ashlar(0.55, open ? 1.2 : 3.2, o1 - o0, stone, { at: [X - 5, 0, (o0 + o1) / 2], ...wall, stones: 50, only: ['-x'], seed: 16, openings: open ? [] : [{ side: '-x', x: 1.2, w: 1.5, h: 2.2, shape: 'round', color: SHADE }] });
    b.box(4.4, 3.2, 0.5, stone, { at: [X - 2.5, 0, o0 + 0.25], jitter: false });
    if (!open) b.mudRoof(5.3, o1 - o0, roofMud, { at: [X - 2.62, 3.2, (o0 + o1) / 2], logs: 0, parapet: 0.35 });
    b.ashlar(0.6, 3.2, o0 - c1, stone, { at: [X - 0.3, 0, (o0 + c1) / 2], ...wall, stones: 12, only: ['+x', '-x'], seed: 17 });
    b.collider(0.6, o0 - c1, { at: [X - 0.3, 0, (o0 + c1) / 2] });
    b.beamPress({ at: [X - 3.2, 0.05, 1.2], len: 5, weights: 2, stone });
    b.crushBasin(0.8, { at: [X - 2.6, 0.05, 6.2], rotY: 2.6, stone: tint(stone, -0.04) });
    b.collider(5.3, o1 - o0, { at: [X - 2.62, 0, (o0 + o1) / 2] });

    // ---- the court: a cistern, a kitchen garden, an oven, beasts
    cisternHead(b, [1.6, 0.05, -5], 0.4, { r: 0.5, h: 0.55, color: pale });
    G.floor(-3.6, 5.6, 2.2, 6.4, 0.07, tint(P.soil, 0.06));
    G.lasting(() => { furrows(G, -3.4, 5.4, 2.4, 6.2, 0.75, 0.28, P.leaf); });
    tabun(b, [-4.4, 0.05, -7.6], 0.8, { r: 0.6, lit: true });
    waterJars(b, [-2.8, 0.05, -9.4], 0, { kind: 'zir', n: 3 });
    donkey(b, [-3.6, 0.05, -1.6], 1.2, { panniers: true });

    // ---- outside: the wine press with its mosaic, trees, vines
    b.winePress(5.6, 5.4, { at: [7.6, 0, 13], form: 'built', floor: 'plain', h: 0.7, vats: 1, press: true, vatDepth: 1.4 });
    dryWall(G, [[-17, 10.6], [-3.6, 10.6]], 0.8, 0.45, P.fieldStone, 6);
    G.put(b);
    for (const [i, z] of [12.4, 14.6, 16.8].entries()) vineRow(b, 12.5, [-10.2, 0, z], 0, { spacing: 1.9, seed: b.seed + i });
    oliveTree(b, 4.4, [15.6, 0, -9], { seed: b.seed + 4 });
    oliveTree(b, 4, [15.6, 0, 1.5], { seed: b.seed + 5 });
    oliveTree(b, 4.3, [-15.6, 0, -7], { seed: b.seed + 6 });
    goat(b, [-15.4, 0, 3.4], 0.6, { grazing: true });
  },
};
