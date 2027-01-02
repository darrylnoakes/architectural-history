import { P, camel, cisternHead, donkey, mix, spread, tint, waterJars, type BuildingDef } from '@ah/kit';
import { DARK, Q, bales, hall, horse, hung, lorry, lowDome, parapet, table } from './shared';

/*
 * The street is at +Z. The court runs from (X0, Z0) to (X1, Z1). Round it: the hall behind, the
 * vaulted walk and rooms at +X, the two-storeyed wing on the street and another at -X, whose upper
 * rooms open on a gallery with arches. The gate is at the corner between the street wing and the walk.
 */
const X0 = -10.4, X1 = 9.4, Z0 = -11.7, Z1 = 9.8;
const LEFT = -17.5, RIGHT = 17.5, BACK = -19.3, FRONT = 18.5;
const F1 = 4.4, UP = 3.1, TOP = F1 + UP;
const G0 = 10, G1 = 13.6; // the gate passage
const CX = (X0 + X1) / 2, CZ = (Z0 + Z1) / 2, CW = X1 - X0, CD = Z1 - Z0;

export const townKhan: BuildingDef = {
  id: 'town-khan',
  name: 'Town khan',
  style: 'Ottoman, vaulted stone',
  date: 'about 1800',
  summary:
    'In the town the khan is a place of trade as much as an inn. Oil, soap, cotton and grain are stored behind the heavy doors of the ground floor, animals stand in the vaulted hall at the back, and merchants take a bare room upstairs off an open gallery. ' +
    'It has no towers or buttresses, since houses press round it, and it earns rent on the street side from a row of shops. ' +
    'Cross vaults of rubble and plaster cover every room, because long timber and iron beams could not be had.',
  materials: ['limestone rubble and squared stone', 'lime plaster', 'cross vaults with domed roofs', 'timber doors and shutters'],
  modelledOn:
    'Khan al-Hilu at Lod, as described before its repair: the hall of 24 by 7.5 m, the walk and small rooms on one side, the two-storeyed wing with seven shops, and a gate that faces south. Its court is a little larger, about 475 square metres. Most writers date the building to the early 1800s and some look for a Mamluk beginning. The wing on the left here, with the gallery, is supposed: at Lod that side has gone.',
  influences: ['ottoman-manner'],
  revisions: [
    { year: 1925, note: 'Lorries stand where camels knelt, and a coffee house has tables in the court. In these years the khan at Lod also stored lupin seeds; people say its name, al-Hilu, the sweet, comes from them.' },
    { year: 1955, note: 'In July 1948 Israeli forces took the town, and on the army’s order most of its Arab inhabitants were expelled, the khan’s merchants among them. In the 1950s much of the old town round it was pulled down. The vaults of two sides have fallen and nobody uses the court.' },
    { year: 2010, note: 'Cleared of rubble and dug by archaeologists with local school pupils from 2007. The model shows the court repaved, as was then planned, and the broken walls made safe. The awning for events is supposed.' },
  ],
  lookFor: [
    { label: 'Gallery', note: 'Round arches in front of the upper rooms. Guests cooked, talked and watched their goods from here.', at: [-3, 6.4, 9.6] },
    { label: 'Shops on the street', note: 'Seven vaulted shops with no door to the court. Their rent helped to keep up the building.', at: [-9.5, 2.6, 18.7] },
    { label: 'Gate', note: 'The only way in, wide enough for a loaded camel, with an arch of two colours of stone.', at: [11.8, 4.5, 18.9] },
    { label: 'Vaulted walk', note: 'Five cross vaults, open to the court, shade the doors of small lock-up stores.', at: [9.3, 3.4, -1] },
    { label: 'Domed roofs', note: 'Each low dome is the back of one vault, plastered to shed the winter rain into the cistern.', at: [15.6, 5.3, -5.5] },
  ],
  build(b) {
    const stone = P.mizziLimestone, wall = mix(P.mizziLimestone, P.limePlasterLevant, 0.35), roof = P.vaultPlaster, trim = P.melekeLimestone, wood = P.cedarBeam;
    const y1925 = b.since(1925), y1955 = b.since(1955), y2010 = b.since(2010);
    b.box(CW + 0.8, 0.06, CD + 0.8, y2010 ? trim : tint(stone, -0.06), { at: [CX + 0.4, 0, CZ - 0.4], ...Q });
    b.box(G1 - G0, 0.07, FRONT - Z1 + 0.6, P.cobble, { at: [(G0 + G1) / 2, 0, (FRONT + Z1) / 2 + 0.2], ...Q });
    b.box(3, 0.05, Z1 - BACK - 1, tint(stone, -0.03), { at: [X0 - 1.1, 0, (Z1 + BACK) / 2], ...Q });
    const door = (x: number, y: number, z: number, f: '+x' | '-x' | '+z' | '-z', w = 1, h = 1.95, c: number = wood) => b.panel(w, h, c, { at: [x, y, z], facing: f, shape: y ? 'rect' : 'segmental', depth: 0.05 });
    const win = (x: number, y: number, z: number, f: '+x' | '-x' | '+z' | '-z') => b.panel(0.7, 1.1, P.windowDark, { at: [x, y, z], facing: f, shape: 'round', depth: 0.03 }).panel(0.95, 0.12, trim, { at: [x, y - 0.12, z], facing: f, depth: 0.09 });

    // ---- the street wing: stores to the court, shops to the street, rooms and a gallery above
    const W = G0 - LEFT, wx = (G0 + LEFT) / 2, zi = 12.6;
    b.box(W, F1, FRONT - 0.7 - Z1, wall, { at: [wx, 0, (FRONT - 0.7 + Z1) / 2], ...Q });
    b.archWall(W, F1, 0.6, stone, { at: [wx, 0, FRONT - 0.3], openings: 7, openW: 2.7, openH: 3.1, ...Q });
    b.box(W - 0.4, 3.4, 0.06, DARK, { at: [wx, 0, FRONT - 0.66], ...Q });
    for (const [i, x] of spread(7, LEFT + W / 14, G0 - W / 14).entries()) {
      if (i % 3 === 1 || y1955) { b.box(2.6, 2.6, 0.1, tint(wood, -0.03), { at: [x, 0, FRONT - 0.45], ...Q }); continue; }
      b.box(2.4, 0.75, 0.6, wood, { at: [x, 0, FRONT - 0.2], ...Q });
      for (const [k, c] of [P.ablaqRed, P.barleyField, P.oliveLeaf].entries()) b.box(0.55, 0.22, 0.42, c, { at: [x - 0.75 + k * 0.75, 0.75, FRONT - 0.2], ...Q });
      if (i % 2 === 0) b.beam([x, 3.25, FRONT + 0.05], [x, 2.75, FRONT + 1.5], 2.7, 0.06, i ? P.linenSail : P.goatHair, Q);
    }
    b.box(W, UP, FRONT - zi, wall, { at: [wx, F1, (FRONT + zi) / 2], ...Q });
    b.box(W + 0.1, 0.2, 0.16, trim, { at: [wx, F1 - 0.05, FRONT + 0.06], ...Q });
    for (const [i, x] of spread(7, LEFT + W / 14, G0 - W / 14).entries()) {
      win(x, F1 + 1.05, FRONT, '+z');
      lowDome(b, 1.85, [x, TOP + 0.1, (FRONT + zi) / 2], roof);
      if (x > X0 - 1) door(x, F1, zi, '-z', 0.95, 1.9, i % 2 ? P.doorGreenLevant : wood);
    }
    b.box(W, 0.12, FRONT - Z1, roof, { at: [wx, TOP, (FRONT + Z1) / 2], ...Q });
    parapet(b, W, FRONT - Z1, 0.35, wall, [wx, TOP + 0.1, (FRONT + Z1) / 2], 0.25);
    b.box(X0 - LEFT - 2.6, UP, zi - Z1, wall, { at: [(X0 - 2.6 + LEFT) / 2, F1, (zi + Z1) / 2], ...Q });
    b.box(0.5, UP, zi - Z1, wall, { at: [G0 - 0.25, F1, (zi + Z1) / 2], ...Q });
    const L = G0 - X0;
    b.arcade(L, UP, 7, stone, { at: [X0 + L / 2, F1, Z1 + 0.25], facing: '-z', t: 0.5, shape: 'round', open: 2.15, openH: 2.55, ...Q });
    b.box(L, 0.8, 0.16, tint(wall, 0.03), { at: [X0 + L / 2, F1, Z1 + 0.25], ...Q });
    b.box(CW, 0.16, 0.12, trim, { at: [CX, F1 - 0.12, Z1 - 0.05], ...Q });
    for (const x of spread(5, X0 + 2.4, X1 - 1.8)) door(x, 0.06, Z1, '-z', 1.3, 2.3);

    // ---- the gate, a taller block with a two-coloured arch, open right through
    const gx = (G0 + G1) / 2, gw = G1 - G0;
    b.box(gw, 1.7, FRONT - Z1 - 1, wall, { at: [gx, 4, (FRONT + Z1) / 2 - 0.5], ...Q });
    b.archway(gw + 0.9, 6.3, stone, { at: [gx, 0, FRONT - 0.3], t: 1, shape: 'round', open: 2.7, openH: 3.9, surround: P.ablaqCream, surround2: P.ablaqRed, ...Q });
    b.box(gw + 1.2, 0.22, 1.25, trim, { at: [gx, 6.3, FRONT - 0.3], ...Q });
    b.panel(1.5, 0.6, trim, { at: [gx, 4.75, FRONT + 0.2], depth: 0.05 });
    b.archway(gw, 4, wall, { at: [gx, 0, Z1 + 0.25], t: 0.5, facing: '-z', shape: 'round', open: 2.7, openH: 3.5, ...Q });
    for (const s of [1, -1]) b.box(0.12, 3.1, 1.35, P.oakDark, { at: [gx + s * 1.6, 0.05, FRONT - 1.6], ...Q });
    hung(b, [gx, 2.9, FRONT - 1.8], 1.1, 3.4);

    // ---- the walk at the right and its small rooms
b.group({ at: [X1 + 2.1, 0, CZ], rotY: -Math.PI / 2 }, () => hall(b, 5, CD / 5, 3.4, 4.1, 0.8, stone, { ends: false, spring: 2.4, parapet: 0.2, roofColor: roof }));
    for (const z of spread(5, Z0 + 2.55, Z1 - 2.55)) lowDome(b, 1.75, [X1 + 2.1, 4.55, z], roof);
    b.box(RIGHT - G1, 4.45, FRONT - BACK, wall, { at: [(RIGHT + G1) / 2, 0, (FRONT + BACK) / 2], ...Q });
    b.box(RIGHT - G1, 0.1, FRONT - BACK, roof, { at: [(RIGHT + G1) / 2, 4.45, (FRONT + BACK) / 2], ...Q });
    parapet(b, RIGHT - G1, FRONT - BACK, 0.4, wall, [(RIGHT + G1) / 2, 4.45, (FRONT + BACK) / 2], 0.3);
    for (const z of [-15.5, ...spread(5, Z0 + 2.2, Z1 - 2.2), 13.8]) lowDome(b, 1.6, [(RIGHT + G1) / 2, 4.5, z], roof);
    for (const z of spread(5, Z0 + 2.4, Z1 - 2.4)) { door(G1 - 0.8, 0.06, z, '-x'); b.panel(0.4, 0.5, DARK, { at: [RIGHT, 3, z], facing: '+x', depth: 0.03 }); }
    b.panel(1.1, 1.3, P.windowDark, { at: [(RIGHT + G1) / 2, 1.3, FRONT], shape: 'round', depth: 0.04 });

    // ---- the court: well, trough, steps
    cisternHead(b, [-1.6, 0.06, -1.5], 0, { r: 0.95, h: 0.85 });
    b.box(0.75, 0.55, 2.8, trim, { at: [-3.6, 0.06, -1.6], ...Q }).box(0.48, 0.03, 2.5, y1955 && !y2010 ? DARK : P.water, { at: [-3.6, 0.6, -1.6], ...Q });
    b.stairs(1.2, F1, 5.4, 15, tint(stone, 0.02), { at: [X1 - 3.3, 0, Z1 - 0.65], rotY: -Math.PI / 2, ...Q });

    // ---- the hall behind: four cross vaults with pilasters outside
    if (y1955) b.crossVault(6, 6.7, 5, stone, { at: [1.15, 0, -15.5], bays: [4, 1], t: 0.9, sides: { '+z': 'open', '-z': 'wall', '+x': 'none', '-x': 'wall' }, ruin: 0.85, seed: 4, roofColor: tint(stone, -0.03) });
    else {
      b.group({ at: [1.15, 0, -15.5] }, () => hall(b, 4, 6, 6.7, 5, 0.9, stone, { spring: 2.45, parapet: 0.35, roofColor: roof }));
      for (const i of [-1.5, -0.5, 0.5, 1.5]) { lowDome(b, 2.7, [1.15 + i * 6, 5.45, -15.5], roof); b.panel(0.5, 0.8, DARK, { at: [1.15 + i * 6, 2.8, BACK], facing: '-z', depth: 0.03 }); }
    }
    for (const x of [-10.9, -4.85, 1.15, 7.15, 13.2]) b.box(0.9, y1955 ? 2.6 : 4.6, 0.5, tint(stone, -0.02), { at: [x, 0, BACK - 0.2], ...Q });

    // ---- the wing at the left: stores, a walk and, above, more rooms on the gallery
    const lz = (BACK + Z1) / 2, ld = Z1 - BACK, rx = X0 - 2.6;
    if (!y1955) {
      b.box(rx - LEFT, F1, ld, wall, { at: [(rx + LEFT) / 2, 0, lz], ...Q });
      b.box(rx - LEFT, UP, CD, wall, { at: [(rx + LEFT) / 2, F1, CZ], ...Q });
      b.box(X0 - rx + 0.6, F1, Z0 - BACK, wall, { at: [(X0 + rx) / 2 - 0.3, 0, (Z0 + BACK) / 2], ...Q });
      b.box(X0 - LEFT, 0.1, Z0 - BACK, roof, { at: [(X0 + LEFT) / 2, F1, (Z0 + BACK) / 2], ...Q });
      parapet(b, X0 - LEFT, Z0 - BACK, 0.4, wall, [(X0 + LEFT) / 2, F1, (Z0 + BACK) / 2], 0.3);
      lowDome(b, 2, [-15, F1 + 0.1, -15.6], roof);
      b.box(X0 - rx, 0.3, CD, tint(roof, -0.05), { at: [(X0 + rx) / 2, F1 - 0.3, CZ], ...Q });
      b.box(X0 - LEFT, 0.12, CD, roof, { at: [(X0 + LEFT) / 2, TOP, CZ], ...Q });
      b.archWall(CD, F1 - 0.3, 0.5, stone, { at: [X0 - 0.25, 0, CZ], facing: '+x', openings: 6, openW: 2.6, openH: 3.4, ...Q });
      b.arcade(CD, UP, 6, stone, { at: [X0 - 0.25, F1, CZ], facing: '+x', t: 0.5, shape: 'round', open: 2.5, openH: 2.6, ...Q });
      b.box(0.16, 0.8, CD, tint(wall, 0.03), { at: [X0 - 0.25, F1, CZ], ...Q });
      b.box(0.3, 0.35, CD, wall, { at: [X0 - 0.15, TOP + 0.1, CZ], ...Q }).box(0.3, 0.35, CD, wall, { at: [LEFT + 0.15, TOP + 0.1, CZ], ...Q }).box(X0 - LEFT - 0.6, 0.35, 0.3, wall, { at: [(X0 + LEFT) / 2, TOP + 0.1, Z0 + 0.15], ...Q });
      for (const [i, z] of spread(6, Z0 + 1.8, Z1 - 1.8).entries()) {
        door(rx, 0.06, z, '+x', 1.2, 2.2);
        door(rx, F1, z, '+x', 0.95, 1.9, i % 2 ? wood : P.doorGreenLevant);
        lowDome(b, 1.75, [(rx + LEFT) / 2, TOP + 0.1, z], roof);
        b.panel(0.6, 0.9, P.windowDark, { at: [LEFT, F1 + 1.2, z], facing: '-x', shape: 'round', depth: 0.03 });
      }
      win(-15, F1 - 2.2, BACK, '-z');
    } else {
      // what is left: broken outer walls, the stumps of the cross walls and the piers
      const old = tint(stone, -0.03);
      b.ashlar(0.9, 3.8, ld, old, { at: [LEFT + 0.45, 0, lz], manner: 'block', only: ['-x', '+x'], stones: 110, ruin: 0.8, seed: 5 });
      b.ashlar(X0 - LEFT - 0.9, 3.4, 0.9, old, { at: [(X0 + LEFT + 0.9) / 2, 0, BACK + 0.45], manner: 'block', only: ['-z'], stones: 40, ruin: 0.8, seed: 8 });
      for (const [i, z] of [Z0, -7.4, -3.1, 1.2, 5.5].entries()) b.box(3.6 - (i % 2) * 1.2, 1 + ((i * 3) % 4) * 0.4, 0.7, old, { at: [LEFT + 2.7 - (i % 2) * 0.6, 0, z], ...Q });
      for (const [i, z] of spread(7, Z0 + 0.3, Z1 - 0.3).entries()) b.box(0.6, 0.5 + ((i * 5) % 4) * 0.5, 0.7, stone, { at: [X0 - 0.25, 0, z], ...Q });
    }

    // ---- who uses it
    if (!y1925) {
      camel(b, [3.4, 0.06, 1.6], -2.2, { kneeling: true, load: true });
      camel(b, [6, 0.06, -3.4], -1.2, { kneeling: true, load: P.goatHair });
      donkey(b, [-7.2, 0.06, 5.6], 0.6, { panniers: true });
      donkey(b, [4.6, 0.06, -14.6], Math.PI);
      horse(b, [1.4, 0.06, -14.8], Math.PI, 0x6b4a34);
      bales(b, [-7, 0.06, -7.4], 8, [P.linenSail, P.goatHair, tint(P.linenSail, -0.07)], 0.15);
    } else if (!y1955) {
      lorry(b, [5.2, 0.06, -3.6], 0.5, 0x4f6a57, P.linenSail);
      lorry(b, [-7.4, 0.06, -5.8], 0.1, 0x7a4038);
      for (const [x, z] of [[-6.6, 5.4], [-3.6, 6.4], [-5.2, 2.6]] as const) table(b, [x, 0.06, z], P.marble, P.stockadeTimber, 3, x);
      donkey(b, [2.2, 0.06, 2.6], 2.2, { panniers: true });
      bales(b, [6.6, 0.06, -9.4], 7, [P.linenSail, tint(P.linenSail, -0.07)], 0);
      hung(b, [-5, 3, 4.6], 0.9, 4);
      b.beam([X0, 3.9, 4.6], [Z1, 4.1, 4.6], 0.03, 0.03, P.iron, Q);
    }
    if (!y1955) hung(b, [X1 + 2, 3, -1], 1.2, 4);
    if (!y1955) b.cyl(0.11, 0.26, P.windowLit, { at: [-3.2, F1 + 1.8, Z1 + 1.4], segs: 6 }).box(0.03, 1.05, 0.03, P.iron, { at: [-3.2, F1 + 2.05, Z1 + 1.4], ...Q });
    if (!y1925) waterJars(b, [12.9, 0.06, 2.2], -Math.PI / 2, { n: 2 });
    if (y1955 && !y2010) for (const [x, z, r] of [[-12, -6, 1.3], [-9.4, -14.8, 1.5], [-3, -13.9, 1.2], [4, -15.4, 1.6], [-13.4, 3, 1.4], [6.8, -9.6, 0.8]] as const) b.blob(r, tint(stone, -0.06), { at: [x, r * 0.15, z], stretch: [1.3, 0.55, 1], detail: 0, ...Q }).blob(r * 0.4, P.bathaScrub, { at: [x + r, 0.2, z + 0.8], detail: 0, ...Q });
    if (y2010) {
      // an awning on steel posts, a stage and rows of benches
      b.loose(() => { for (const x of [-8.4, 1.6]) for (const z of [-9.8, -4.4]) b.cyl(0.07, z < -6 ? 4.4 : 3.7, P.iron, { at: [x, 0.06, z], segs: 6, ...Q }); });
      b.loose(() => { b.beam([-3.4, 4.5, -10], [-3.4, 3.8, -4.2], 10.4, 0.07, P.linenSail, Q); });
      b.box(8, 0.45, 3.4, P.stockadeTimber, { at: [-3.4, 0.06, -8], ...Q });
      b.loose(() => { for (const z of [2.6, 4.2, 5.8]) b.box(7, 0.42, 0.45, P.stockadeTimber, { at: [-3.6, 0.06, z], ...Q }); });
      for (const [x, z] of [[-9.6, 7.8], [8, -9.8], [-9.6, -10.6]] as const) { b.box(0.16, 0.7, 0.16, P.windowLit, { at: [x, 0.06, z], ...Q }); b.light([x, 0, z], 3.6); }
      b.box(6, 0.055, 27.6, P.gravel, { at: [-13.8, 0, -4.6], ...Q });
    }
    for (const s of [0, 1, 2, 3, 4, 5]) b.collider(0.8, 0.8, { at: [X1 + 0.4, 0, Z0 + (s * CD) / 5] });
    for (const x of [-10.85, -4.85, 1.15, 7.15, 13.15]) b.collider(0.9, 0.9, { at: [x, 0, Z0 - 0.45] });
    b.collider(25, 0.9, { at: [1.15, 0, BACK + 0.45] });
    b.collider(W, FRONT - Z1, { at: [wx, 0, (FRONT + Z1) / 2] }).collider(RIGHT - G1, FRONT - BACK, { at: [(RIGHT + G1) / 2, 0, (FRONT + BACK) / 2] }).collider(rx - LEFT, ld, { at: [(rx + LEFT) / 2, 0, lz] }).collider(2, 2, { at: [-1.6, 0, -1.5] });
  },
};
