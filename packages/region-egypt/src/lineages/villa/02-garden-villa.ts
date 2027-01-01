import { P, donkey, mix, tint, datePalm, sycamoreFig, type BuildingDef } from '@ah/kit';
import { bed, door, flight, fuel, inset, mudRange, mudWall, oilLamp, oven, pitTree, pots, rect, rim, slab, solid, vents, well, type Rect } from './shared';

export const gardenVilla: BuildingDef = {
  id: 'garden-villa',
  name: 'Garden villa',
  style: 'New Kingdom, late 18th Dynasty',
  date: 'c. 1340 BC',
  summary:
    'A small estate inside its own wall. The house is a square whitewashed block, one storey high for the most part, wrapped round a central hall that rises above the other rooms and is lit by grilled windows just under its roof. A loggia opens to the north. ' +
    'The rest of the plot is as important as the house: a garden with a pool, a chapel, four round granaries, stables, a well, a kitchen and huts for the servants. ' +
    'Such villas are known almost only from Amarna, the capital that King Akhenaten founded about 1350 BC, in Middle Egypt and some 300 kilometres down the river from here. A mayor in this town would probably have had something smaller.',
  materials: ['mud brick, whitewashed', 'red-painted timber columns on limestone bases', 'limestone door frames', 'palm logs, mats and mud for roofs', 'painted plaster'],
  modelledOn:
    'The villas of Amarna, much reduced: that of the vizier Nakht, about 35 by 26 metres with some thirty rooms on the ground floor (dug in 1922), and that of the sculptor Thutmose, where the German excavation found the painted bust of Nefertiti in 1912. The model’s house is 15 metres square. Only foundations and low walls survive, so the raised hall and its windows are a reconstruction, based on the thickness of walls, fallen window grilles and tomb paintings.',
  influences: ['cedar'],
  lookFor: [
    { label: 'Clerestory', note: 'The central hall stands higher than the rooms round it, so that windows with stone or timber grilles can let in light and let out hot air on all sides.', at: [-4.6, 5.0, -3.25] },
    { label: 'North loggia', note: 'A long room with columns opens to the garden and the north wind. The best room of a great house here has faced north in most periods.', at: [-4.6, 2.5, 1.4] },
    { label: 'Garden chapel', note: 'A little shrine on a platform, with a stair and two small towers in front like the pylon of a temple. At Amarna the family honoured the king, the queen and the sun’s disc in such places.', at: [8.6, 3.4, 9.3] },
    { label: 'Lotus pool', note: 'The pool cooled the garden and held fish and lotus. Its water had to be drawn from a well, so it was the plainest sign of wealth.', at: [-4.6, 0.5, 10.6] },
    { label: 'Round granaries', note: 'Domed bins of mud brick, filled from the top and emptied through a hatch at the foot. Wages were paid in grain.', at: [6.6, 3.7, -4.4] },
    { label: 'Roof vent', note: 'A low sloping hood on the roof turns its open side to the north and leads the wind down into the bedroom.', at: [-8.9, 4.5, -11.2] },
  ],
  build(b) {
    const mud = b.pick([P.mudPlasterNile, tint(P.mudPlasterNile, -0.02), mix(P.mudPlasterNile, P.mudBrickPale, 0.4)]);
    const lime = P.limewashNile, stone = P.thebanLimestone, red = P.reliefRed, blue = P.egyptianBlue;
    const roof = mix(mud, P.mudBrickEgypt, 0.35), X = 14.4, Z = 19.4;
    const path = mix(P.desertSand, P.limewashNile, 0.35);

    slab(b, rect(-X, X, -Z, Z), 0, 0.05, mix(P.mudBrickPale, P.desertSand, 0.5));

    // ---- the wall of the compound, and its gate: two stone-framed piers with a hollow cornice
    const gx = 8.6, H = 3.0;
    mudWall(b, [-X, Z - 0.1], [gx - 1.9, Z - 0.1], 0, H, 0.8, mud, { collide: true });
    mudWall(b, [gx + 1.9, Z - 0.1], [X, Z - 0.1], 0, H, 0.8, mud, { collide: true });
    mudWall(b, [-X, -Z], [X, -Z], 0, H, 0.8, mud, { collide: true });
    b.sym((s) => mudWall(b, [s * X, -Z + 0.4], [s * X, Z - 0.5], 0, H, 0.8, mud, { collide: true }));
    b.sym((s) => {
      b.batterWall(1.3, 3.5, 1.3, lime, { at: [gx + s * 1.45, 0, Z - 0.1], batter: 0.05, cavetto: 0.4 });
      b.box(0.16, 2.5, 0.1, red, { at: [gx + s * 0.88, 0, Z + 0.5], jitter: false });
      b.box(0.14, 2.35, 1.1, P.cedarMast, { at: [gx + s * 0.78, 0.05, Z - 1.1] }); // the leaves, standing open
      b.collider(1.3, 1.3, { at: [gx + s * 1.45, 0, Z - 0.1] });
    });
    b.box(1.75, 0.3, 0.9, stone, { at: [gx, 2.6, Z - 0.1] });

    // ---- paths: from the gate to the chapel, and round to the house
    slab(b, rect(gx - 1, gx + 1, 11.4, Z - 0.4), 0.02, 0.08, path);
    slab(b, rect(3.6, gx - 1, 14.4, 16), 0.02, 0.08, path);
    slab(b, rect(3.6, 5.2, -3.4, 14.4), 0.02, 0.08, path);

    // ---- the chapel: platform, stair, two little pylon towers and a small open court with an altar
    const cz = 6.2;
    b.box(5.2, 0.8, 6.2, lime, { at: [gx, 0, cz] });
    b.collider(5.2, 6.2, { at: [gx, 0, cz] });
    flight(b, [gx, 0.05, cz + 5.1], '-z', 1.5, 0.75, 2.0, stone, 4);
    b.sym((s) => {
      b.box(0.3, 0.55, 2.0, lime, { at: [gx + s * 0.92, 0, cz + 4.1] });
      b.batterWall(1.7, 2.5, 0.9, lime, { at: [gx + s * 1.62, 0.8, cz + 2.5], batter: 0.07, cavetto: 0.36, torus: true });
      b.box(0.5, 1.5, 0.05, s > 0 ? P.reliefYellow : red, { at: [gx + s * 1.6, 1.3, cz + 2.89], jitter: false });
      slab(b, s > 0 ? rect(gx + 2.1, gx + 2.4, cz - 2.9, cz + 2.1) : rect(gx - 2.4, gx - 2.1, cz - 2.9, cz + 2.1), 0.8, 1.7, lime);
    });
    slab(b, rect(gx - 2.1, gx + 2.1, cz - 2.9, cz - 2.6), 0.8, 1.7, lime);
    // the shrine at the back of its court
    b.batterWall(2.9, 2.0, 1.7, lime, { at: [gx, 0.8, cz - 1.75], batter: 0.04, cavetto: 0.36, door: { w: 0.85, h: 1.5, color: red, reveal: 0.25, frame: stone, cavetto: false } });
    b.box(0.8, 0.7, 0.8, stone, { at: [gx, 0.8, cz + 0.4] });
    b.loose(() => b.box(0.6, 0.12, 0.6, P.reliefGreen, { at: [gx, 1.5, cz + 0.4] }));

    // ---- the pool in its kerb, lotus on the water, trees in rows round it
    const px = -4.6, pz = 10.6;
    for (const [x0, x1, z0, z1] of [[-4.2, 4.2, 2.3, 2.8], [-4.2, 4.2, -2.8, -2.3], [3.7, 4.2, -2.3, 2.3], [-4.2, -3.7, -2.3, 2.3]]) slab(b, rect(px + x0, px + x1, pz + z0, pz + z1), 0, 0.32, stone);
    b.box(7.4, 0.04, 4.6, mix(P.nileWater, P.faienceBlue, 0.35), { at: [px, 0.14, pz], jitter: false });
    b.collider(8.4, 5.6, { at: [px, 0, pz] });
    for (let i = 0; i < 11; i++) {
      const at: [number, number, number] = [px + b.range(-3.3, 3.3), 0.185, pz + (i % 2 ? 1 : -1) * b.range(1.0, 2.0)];
      b.cyl(b.range(0.24, 0.4), 0.02, tint(P.papyrusGreen, b.range(-0.06, 0.02)), { at, segs: 6 });
      if (i % 3 === 0) b.cone(0.13, 0.2, i % 2 ? P.white : 0x9db4d6, { at: [at[0], 0.21, at[2]], segs: 5 });
    }
    slab(b, rect(px - 5.0, px + 5.0, pz - 3.6, pz + 3.6), 0.02, 0.05, P.papyrusGreen);
    for (const x of [-8.6, -5.9, -3.2, -0.5]) for (const z of [15.9]) pitTree(b, [px + x + 4.6, 0.05, z], 3.4, b.pick([P.leafDark, P.leaf, P.olive]));
    for (const z of [8, 10.6, 13.2]) pitTree(b, [-11.4, 0.05, z], 3.3, b.pick([P.leafDark, P.olive]));
    for (const z of [8.4, 12.4]) pitTree(b, [2.0, 0.05, z], 3, P.leafDark);
    datePalm(b, 8.2, [-11.9, 0, 16.9], { seed: 2 });
    datePalm(b, 7.2, [12.2, 0, 16.4], { seed: 5 });
    sycamoreFig(b, 5.4, [-11.2, 0, 3.9], { seed: 3 });
    bed(b, rect(-9.4, 0.6, 3.6, 5.8), 3, P.papyrusGreen);

    // ---- the house, 15 metres square on a low platform: rooms wrapped round the tall hall
    const hx = -4.6, hz = -6.4, R = 7.5, base = 0.35, low = 3.2;
    const at = (x0: number, x1: number, z0: number, z1: number): Rect => rect(hx + x0, hx + x1, hz + z0, hz + z1);
    slab(b, at(-R - 0.35, R + 0.35, -R - 0.35, R + 0.35), 0, base, stone);
    const q = 3.2; // half the hall, inside its walls
    mudRange(b, at(-R, R, -R, -q), low, lime, { y: base, roof, skip: ['+z'] }); // bedroom, bath and stores, south
    mudRange(b, at(-R, -q, -q, 3.4), low, lime, { y: base, roof, skip: ['+x', '-z', '+z'] });
    mudRange(b, at(q, R, -q, 3.4), low, lime, { y: base, roof, skip: ['-x', '-z', '+z'] });

    // the loggia: two closed rooms with four red columns between them, open to the north
    mudRange(b, at(-R, -4.9, 3.4, R), low, lime, { y: base, roof, skip: ['-z', '+x'] });
    mudRange(b, at(4.9, R, 3.4, R), low, lime, { y: base, roof, skip: ['-z', '-x'] });
    slab(b, at(-4.9, 4.9, 3.4, R), base, 0.06, P.gypsumWhite);
    slab(b, at(-4.9, 4.9, 3.3, 3.5), base, low, lime);
    b.collider(9.8, 0.3, { at: [hx, 0, hz + 3.4] });
    b.egyptColumn(0.19, low - 0.55, red, { at: [hx, base + 0.05, hz + R - 0.5], xs: [-3.3, -1.1, 1.1, 3.3], zs: [0], form: 'papyrus-bud', low: true, base: stone, capColor: P.reliefGreen, bands: [P.reliefYellow, blue] });
    b.box(9.9, 0.34, 0.5, tint(red, 0.05), { at: [hx, base + low - 0.5, hz + R - 0.5] });
    slab(b, at(-5, 5, 3.3, R - 0.1), base + low - 0.16, 0.2, roof);
    rim(b, at(-5, 5, 3.3, R - 0.08), base + low, 0.45, lime, { skip: ['-z', '+x', '-x'] });
    // painted wall inside it, with the way through to the hall in a stone frame
    for (const [x, w] of [[-3.1, 3.2], [3.1, 3.2]]) {
      b.panel(w, 0.8, tint(blue, 0.05), { at: [hx + x, base + 0.05, hz + 3.5], jitter: false });
      b.panel(w, 0.16, P.reliefYellow, { at: [hx + x, base + 0.85, hz + 3.5], jitter: false });
      b.panel(w, 0.2, P.reliefGreen, { at: [hx + x, base + 2.35, hz + 3.5], jitter: false });
    }
    door(b, [hx, base + 0.05, hz + 3.5], '+z', 1.1, 2.1, stone, P.cedarMast);

    // the hall: four red columns under a raised roof, its windows on all sides
    const top = 5.1, t = 0.45, hall = at(-q - t, q + t, -q - t, q + t - 0.2);
    const walls: Rect[] = [rect(hall.x0, hall.x1, hall.z1 - t, hall.z1), rect(hall.x0, hall.x1, hall.z0, hall.z0 + t), rect(hall.x0, hall.x0 + t, hall.z0 + t, hall.z1 - t), rect(hall.x1 - t, hall.x1, hall.z0 + t, hall.z1 - t)];
    for (const w of walls) slab(b, w, base, top, lime);
    const inner = inset(hall, t);
    slab(b, inner, base, 0.05, P.gypsumWhite);
    // paint inside: a dado, and garlands under the windows
    for (const [y, h, c] of [[0.05, 0.9, tint(red, 0.02)], [0.95, 0.12, P.reliefYellow], [3.0, 0.22, blue], [3.22, 0.12, P.reliefGreen]] as const) {
      slab(b, rect(inner.x0, inner.x1, inner.z0, inner.z0 + 0.04), base + y, h, c, { jitter: false });
      b.sym((s) => slab(b, s > 0 ? rect(inner.x1 - 0.04, inner.x1, inner.z0, inner.z1) : rect(inner.x0, inner.x0 + 0.04, inner.z0, inner.z1), base + y, h, c, { jitter: false }));
    }
    b.egyptColumn(0.24, top - 0.35, red, { at: [hx, base + 0.05, hz - 0.1], xs: [-1.35, 1.35], zs: [-1.35, 1.35], form: 'papyrus-bud', low: true, base: stone, capColor: P.reliefGreen, bands: [P.reliefYellow, blue] });
    b.box(2.4, 0.4, 1.0, stone, { at: [hx, base + 0.05, inner.z0 + 0.6] }); // the low dais where the owner sat
    b.loose(() => {
      b.sym((s) => b.box(0.55, 0.45, 0.5, P.cedarMast, { at: [hx + s * 0.55, base + 0.45, inner.z0 + 0.6] }));
      b.cyl(0.35, 0.25, P.terracotta, { at: [hx, base + 0.05, hz - 0.1], rTop: 0.42, segs: 8 }); // a brazier
    });
    const wy = base + low + 0.62, xs = [-2.3, 0, 2.3];
    const grille = (x: number, z: number, facing: '+z' | '-z' | '+x' | '-x') => {
      b.panel(1.15, 0.85, stone, { at: [x, wy, z], facing, depth: 0.05, jitter: false });
      b.panel(0.95, 0.65, P.windowDark, { at: [x, wy + 0.1, z], facing, depth: 0.07, jitter: false });
      const side = facing.endsWith('z');
      for (const k of [-0.28, 0, 0.28]) b.panel(0.09, 0.65, stone, { at: [x + (side ? k : 0), wy + 0.1, z + (side ? 0 : k)], facing, depth: 0.1, jitter: false });
    };
    for (const k of xs) {
      grille(hx + k, hall.z1, '+z');
      grille(hx + k, hall.z0, '-z');
      grille(hall.x1, hz - 0.1 + k, '+x');
      grille(hall.x0, hz - 0.1 + k, '-x');
    }
    if (!b.cutaway) {
      slab(b, hall, base + top, 0.22, roof);
      rim(b, hall, base + top + 0.2, 0.3, lime);
    }

    // the entrance porch on the east side, reached by low steps
    mudRange(b, at(R, R + 1.9, 0.6, 3.0), 2.7, lime, { y: 0.05, roof, rail: 0.25 });
    b.box(1.5, 2.35, 0.16, stone, { at: [hx + R + 0.95, 0.05, hz + 3.0], jitter: false });
    b.box(1.5, 0.12, 0.2, P.reliefYellow, { at: [hx + R + 0.95, 2.2, hz + 3.0], jitter: false });
    b.box(0.95, 2.0, 0.22, P.cedarMast, { at: [hx + R + 0.95, 0.05, hz + 3.0], jitter: false });
    // small high windows to the outer rooms, and the stair to the roof
    vents(b, [[hx - 5.4, 2.5, hz - R + 0.05], [hx - 1.8, 2.5, hz - R + 0.05], [hx + 1.8, 2.5, hz - R + 0.05], [hx + 5.4, 2.5, hz - R + 0.05]], '-z', 0.5, 0.42, true);
    vents(b, [[hx - R + 0.05, 2.5, hz - 5], [hx - R + 0.05, 2.5, hz], [hx - R + 0.05, 2.5, hz + 5.4]], '-x', 0.5, 0.42, true);
    vents(b, [[hx + R - 0.05, 2.5, hz - 5], [hx + R - 0.05, 2.5, hz - 1.6], [hx + R - 0.05, 2.5, hz + 5.4]], '+x', 0.5, 0.42, true);
    b.box(1.7, 1.9, 2.8, lime, { at: [hx + 5.6, base + low, hz + 0.6] });
    b.box(1.9, 0.14, 3.0, roof, { at: [hx + 5.6, base + low + 1.9, hz + 0.6] });
    b.panel(0.8, 1.6, P.cedarMast, { at: [hx + 5.6, base + low + 0.05, hz + 2.0], jitter: false });
    b.malqaf(1.9, 0.95, lime, { at: [hx - 4.3, base + low + 0.03, hz - 5.2], kind: 'vent', facing: '+z' });
    b.loose(() => {
      for (const x of [-0.6, 2.6]) for (const z of [-6.6, -4.6]) b.box(0.1, 1.9, 0.1, P.palmLog, { at: [hx + x, base + low, hz + z] });
      b.box(3.8, 0.1, 2.6, P.reedMat, { at: [hx + 1, base + low + 1.9, hz - 5.6] });
    });
    pots(b, [hx - 6.6, base + low + 0.04, hz + 1.4], 3);

    // ---- the service side to the east: granaries, kitchen and well
    mudWall(b, [5.8, 1.6], [X - 0.4, 1.6], 0, 2.2, 0.45, mud, { collide: true });
    for (const x of [6.8, 9.9]) for (const z of [-5.0, -1.4]) {
      b.silo(1.32, 3.3, x > 8 ? mud : tint(mud, 0.02), { at: [x, 0, z], segs: 10 });
      b.collider(2.5, 2.5, { at: [x, 0, z] });
    }
    well(b, [12.5, 0, -2.6], 0.65, mud);
    oven(b, [12.8, 0.05, -6.6], '-x', 0.55);
    oven(b, [12.8, 0.05, -8.2], '-x', 0.55);
    fuel(b, [12.9, 0.05, 0.4], 1.6, 1.4, 1);

    // stables and servants' rooms along the back, low and unwhitened
    mudRange(b, rect(4.6, X - 0.4, -Z + 0.4, -15.6), 2.4, mud, { roof, rail: 0.3 });
    for (const x of [6.0, 8.6, 11.2, 13.2]) door(b, [x, 0, -15.63], '+z', 0.8, 1.7, null, P.oakDark);
    mudRange(b, rect(-X + 0.4, -3.4, -Z + 0.4, -16.4), 2.5, mud, { roof, rail: 0.3 });
    for (const x of [-12, -9, -6]) door(b, [x, 0, -16.43], '+z', 1.0, 1.75, null, P.oakDark);
    for (const x of [-3, -0.8, 1.4, 3.6]) b.box(0.14, 2.2, 0.14, P.palmLog, { at: [x, 0, -16.6] });
    b.box(7.8, 0.12, 2.9, P.reedMat, { at: [0.5, 2.2, -17.7] });
    b.box(7.2, 0.6, 0.6, mud, { at: [0.4, 0, -18.6] }); // the manger
    donkey(b, [-1.2, 0.05, -17.3], Math.PI);
    donkey(b, [1.8, 0.05, -17.1], Math.PI + 0.2, { color: 0x8d7f72 });
    fuel(b, [-10.4, 2.52, -17.8], 2, 1.4, 0.7);
    pots(b, [8.2, 0.05, -14.6], 4, 0.24);

    oilLamp(b, [hx - 0.9, base + 1.75, hz + 3.62], 3, base);
    b.light([hx, base + 0.07, hz], 3.6, 0xff9a48);
    oilLamp(b, [gx + 0.6, 1.62, cz + 0.4], 2.2, 0.8);
  },
};
