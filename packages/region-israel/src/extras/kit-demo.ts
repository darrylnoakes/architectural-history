import {
  P, bus, carob, cisternHead, citrusTree, coach, crossVaultSize, eucalyptus, goat, jeep, milestone, oakTree, oliveTree, ossuary, pricklyPear, rampartRun,
  rollingStone, sarcophagus, sheep, solarHeater, tabun, tent, threshingFloor, tinHut, tint, tractor, vineRow, type BuildingDef, type Masonry, type MosaicField,
} from '@ah/kit';

/**
 * Small demonstrations of the Levantine kit methods (see docs/BUILDING_GUIDE.md, "Levantine stone,
 * vaults and colonies"). They are test pieces, not buildings of the town: read four-room-house.ts first.
 */

/** A chambered gate in its walls on a rampart, and the same gate as it is dug up. */
export const gateDemo: BuildingDef = {
  id: 'gate-demo',
  name: 'Gate, walls and rampart (kit demo)',
  style: 'Kit demonstration',
  date: 'about 1750 to 700 BC',
  summary:
    'A six-chambered `b.chamberGate` with an outer gatehouse, a `b.casemateWall` on one side of it with doors to the town, and a solid wall with salients on the other, standing on a `b.rampart`. To the right is the same gate as a ruin, and an older gate of mud brick on big slabs with an arched head. A `b.voluteCapital` stands on its pier in front. The pieces are of different centuries and never stood together.',
  materials: ['limestone', 'mud brick', 'lime plaster', 'timber'],
  lookFor: [],
  build(b) {
    const stone = P.mizziLimestone;
    // ---- the bank first: the walls and the gate stand on its flat top. It is cut for the road
    const h = 3, top = 9, run = rampartRun(h, { top });
    for (const s of [1, -1]) b.rampart(22, h, { at: [s * 19.6, 0, 0], top });
    b.box(17.2, h, top + 6, P.rendzinaSoil, { at: [0, 0, -3] });
    b.box(6, 0.05, 5, tint(P.rendzinaSoil, 0.04), { at: [0, h, 5] });
    b.stairs(5, h, 7, 12, tint(P.rendzinaSoil, 0.03), { at: [0, 0, 6.5 + 3.4] });
    b.group({ at: [0, h, 0] }, () => {
      b.chamberGate(17, 14, 5, stone, { chambers: 6, passage: 4.2, manner: 'rubble' });
      b.casemateWall(21, 4.2, stone, { at: [19, 0, 1.6], doors: true, brick: { from: 2 }, parapet: 'merlons', bay: 5.2 });
      b.casemateWall(21, 4.2, stone, { at: [-19, 0, 1.6], form: 'offset', brick: { from: 2.2 }, t: 4 });
    });
    // ---- excavated: the same gate standing knee-high to head-high
    b.chamberGate(17, 14, 5, stone, { at: [46, 0, 0], chambers: 6, ruin: 1, brick: false, seed: 4 });
    b.casemateWall(16, 4, stone, { at: [63, 0, 2], ruin: 1, seed: 7 });
    // ---- about 1750 BC: mud brick on big slabs, three pairs of piers, an arched head
    b.chamberGate(16, 12, 6, P.fieldStone, { at: [46, 0, -30], chambers: 4, passage: 3, passageH: 4, head: 'arch', slabs: true, brick: { from: 0.8, color: P.mudBrickCanaan }, towers: false, jamb: false });
    // ---- a royal pier
    b.voluteCapital(1.5, P.melekeLimestone, { at: [7, 0, run.out + 5], pier: 2.6 });
    b.voluteCapital(1.5, P.melekeLimestone, { at: [-7, 0, run.out + 5], pier: 2.6 });
    b.noCollide();
  },
};

/** Standing stones, a horned altar and a broad-room shrine. */
export const highPlaceDemo: BuildingDef = {
  id: 'high-place-demo',
  name: 'High place (kit demo)',
  style: 'Kit demonstration',
  date: 'about 1600 to 750 BC',
  summary:
    'A row of `b.standingStone` with a square basin before it, after the row at Gezer (about 1600 BC); a large `b.hornedAltar` of cut blocks, after the one rebuilt from reused stones at Beersheba (about 750 BC), with two small incense altars; and a small broad-room shrine with benches. They belong to different centuries and stand together here only to show the pieces.',
  materials: ['field stone', 'limestone', 'mud brick'],
  lookFor: [],
  build(b) {
    b.box(22, 0.12, 15, tint(P.rendzinaSoil, 0.03), { at: [0, 0, 0] });
    const hs = [2.1, 1.65, 2.6, 1.9, 3.1, 2.3, 3.2, 2.0, 1.7, 2.4];
    hs.forEach((h, i) => b.standingStone(h, [P.fieldStone, P.mizziLimestone, P.nariChalk][i % 3], { at: [-6.3 + i * 1.4, 0.1, -3.2 + (i % 2) * 0.15], form: i % 4 === 1 ? 'slab' : 'pillar', head: (['round', 'point', 'flat'] as const)[i % 3], seed: i + 1 }));
    // the basin: a block hollowed out in the middle
    b.box(1.8, 0.45, 1.5, P.mizziLimestone, { at: [0.2, 0.1, -1.6] });
    b.box(0.9, 0.02, 0.8, tint(P.mizziLimestone, -0.3), { at: [0.2, 0.55, -1.6] });
    b.hornedAltar(1.6, P.melekeLimestone, { at: [-4, 0.1, 3.2] });
    b.hornedAltar(0.34, P.nariChalk, { at: [-1.4, 0.1, 3.4] });
    b.hornedAltar(0.26, P.basaltGalilee, { at: [-0.7, 0.1, 3.4], h: 0.55 });
    // ---- a broad-room shrine: the door in the long side, a bench round the walls
    b.group({ at: [6.4, 0.1, 2.6] }, () => {
      b.ashlar(7, 2.6, 4.6, P.fieldStone, { manner: 'rubble', upper: { from: 0.9, color: P.mudPlasterLevant }, openings: [{ w: 1.1, h: 1.9, reveal: 0.5 }] });
      b.mudRoof(7, 4.6, P.mudPlasterLevant, { at: [0, 2.6, 0], parapet: 0.35 });
      b.standingStone(1, P.nariChalk, { at: [2.3, 0, 2.9] });
    });
    b.noCollide();
  },
};

/** Every way of laying stone, and doorways cut in rock. */
export const masonryDemo: BuildingDef = {
  id: 'masonry-demo',
  name: 'Masonry and rock-cut fronts (kit demo)',
  style: 'Kit demonstration',
  date: 'various',
  summary:
    'In front, a wall in each manner of `b.ashlar`: field stones, the same as a ruin, headers and stretchers (Iron Age), drafted with a fine flat face (Herodian), drafted with a rough boss (Hasmonean and Crusader), tooled (after 1920), plain blocks, and blocks in two colours. Behind them `b.rockFront` with each kind of doorway: a low square door with its rolling stone, a door in a sunk frame, a porch of two columns with a gable, and one with a plain frieze over a sunk forecourt.',
  materials: ['limestone', 'chalk', 'kurkar', 'basalt'],
  lookFor: [],
  build(b) {
    const walls: [Masonry, number, object][] = [
      ['rubble', P.fieldStone, {}], ['rubble', P.mizziLimestone, { ruin: 0.9 }], ['header-stretcher', P.melekeLimestone, {}], ['drafted', P.melekeLimestone, {}],
      ['drafted', P.mizziLimestone, { boss: 'rough' }], ['tooled', P.mizziLimestone, {}], ['block', P.kurkarSandstone, {}], ['block', P.melekeLimestone, { stripes: P.ablaqRed }],
    ];
    walls.forEach(([manner, color, more], i) => b.ashlar(4, 3.2, 0.9, color, { at: [(i - 3.5) * 5, 0, 8], manner, openings: i % 3 === 0 ? [{ w: 1, h: 2, shape: i === 0 ? 'flat' : 'round', reveal: 0.4 }] : i === 5 ? [{ w: 0.9, h: 1.3, sill: 1, shape: 'round', surround: P.melekeLimestone }] : [], ...more }));
    // ---- tombs in a quarried face
    const rock = P.nariChalk;
    b.rockFront(8, 3.4, rock, { at: [-15, 0, 0], door: { kind: 'plain', x: 1 }, seed: 2 });
    rollingStone(b, 0.72, [-15.05, 0, 0.1], 0, { color: P.mizziLimestone });
    b.rockFront(8, 3.8, rock, { at: [-5.4, 0, 0], door: 'frame', seed: 3 });
    ossuary(b, [-3.1, 0, 1.2], 0.3);
    ossuary(b, [-2.3, 0, 1.4], -0.2, { lid: 'gabled' });
    sarcophagus(b, [-7.7, 0, 1.6], 0.15, { garland: true });
    b.rockFront(10, 5.2, rock, { at: [5, 0, 0], door: { kind: 'porch', over: 'gable' }, seed: 4 });
    b.rockFront(11, 4.4, rock, { at: [16.8, 0, -3], door: { kind: 'porch', over: 'frieze', w: 3.6, h: 2.3 }, court: { w: 5.4, d: 4.2, depth: 1.8 }, seed: 5 });
    b.noCollide();
  },
};

/** Presses, a ritual bath, a cistern head and the mosaic fields. */
export const pressDemo: BuildingDef = {
  id: 'press-demo',
  name: 'Presses, pools and mosaics (kit demo)',
  style: 'Kit demonstration',
  date: 'various',
  summary:
    'A Byzantine `b.winePress` with a mosaic treading floor, the socket of its screw, and two vats; a small press cut in the rock; a `b.beamPress` with its weights and the `b.crushBasin` that goes before it; screw presses in timber and iron; two `b.mikveh` pools, one open and one vaulted; a cistern head; and at the back each field of `b.mosaicFloor` as a panel.',
  materials: ['limestone', 'lime plaster', 'mosaic', 'timber'],
  lookFor: [],
  build(b) {
    b.winePress(9, 11, { at: [-13, 0, 4], floor: 'grid', vats: 2, bins: 7 });
    b.winePress(3.2, 4.4, { at: [-2.5, 0, 5] });
    b.beamPress({ at: [4.5, 0, 4] });
    b.crushBasin(0.95, { at: [8.2, 0, 4.6], rotY: 0.5 });
    b.screwPress({ at: [8.2, 0, 1.4] });
    b.screwPress({ at: [10.6, 0, 1.4], kind: 'iron' });
    b.mikveh(2.4, 4.4, 2, { at: [15, 0, 4], divider: true });
    b.mikveh(2, 4.4, 2, { at: [22, 0, 4], cover: 'vault' });
    cisternHead(b, [11.2, 0, 5.6], 0.2);
    const fields: MosaicField[] = ['plain', 'grid', 'scales', 'medallions', 'panels', 'wheel', 'carpet'];
    fields.forEach((field, i) => b.mosaicFloor(5, 6.4, { at: [(i - 3) * 6, 0, -8], field, borders: i === 0 ? ['line', 'meander', 'line'] : i === 2 ? ['line', 'wave', 'line'] : i === 5 ? ['line', 'meander'] : undefined }));
    b.noCollide();
  },
};

/** Cross vaults from a house to a church, a vaulted street and the square minaret. */
export const vaultDemo: BuildingDef = {
  id: 'vault-demo',
  name: 'Vaults and the square minaret (kit demo)',
  style: 'Kit demonstration',
  date: 'about 1150 to 1900',
  summary:
    'A village house of two cross-vaulted bays with domed roofs, an outside stair and an upper room; a porch of three open bays; a length of vaulted market street with its shops and roof lights; a tall pointed church of two bays by three, open at the west end; the same vault as a ruin; and `b.minaret` in its square form, after the White Tower at Ramla.',
  materials: ['limestone', 'lime plaster'],
  lookFor: [],
  build(b) {
    const stone = P.mizziLimestone;
    // ---- the house: two bays below, one above, a stair up the side to the roof
    b.group({ at: [-14, 0, 8] }, () => {
      const lower = { bays: [2, 1] as [number, number], t: 1, manner: 'block' as const, roof: 'domed' as const, sides: { '+z': ['door' as const, { kind: 'window' as const, w: 0.7, h: 1.1, sill: 1.5 }], '+x': { kind: 'window' as const, w: 0.7, sill: 1.6 } } };
      const s = crossVaultSize(4.6, 4.8, 3.7, lower);
      b.crossVault(4.6, 4.8, 3.7, stone, lower);
      b.crossVault(4.2, 4.6, 3.3, stone, { at: [2.3, s.roof, -0.1], t: 0.7, manner: 'block', roof: 'domed', sides: { '+z': 'window', '-x': { kind: 'door' }, '+x': { kind: 'window', windows: 2, w: 0.6 } } });
      b.stairs(1.2, s.roof, 5, 16, tint(stone, -0.02), { at: [-s.w / 2 - 0.6, 0, 0.3] });
    });
    // ---- a porch of three open bays
    b.crossVault(4.2, 4.2, 4.8, P.melekeLimestone, { at: [2, 0, 8], bays: [3, 1], arch: 'pointed', t: 0.8, sides: { '+z': 'open', '+x': 'open', '-x': 'open', '-z': ['wall', 'door', 'wall'] }, manner: 'block' });
    // ---- the market street
    b.barrelVault(12, 20, 5.6, stone, { at: [-14, 0, -12], bays: 5, lights: 0.8, shops: { d: 2.2, counter: P.stockadeTimber }, manner: 'block' });
    // ---- a church: a wide middle bay is given as a list of widths
    b.crossVault(5, 5, 9.5, P.melekeLimestone, { at: [3, 0, -12], bays: [2, 3], arch: 'pointed', t: 1.2, cluster: true, manner: 'block', roof: 'flat', sides: { '+z': 'open', '+x': { kind: 'window', w: 1, h: 2.8, sill: 4 }, '-x': { kind: 'window', w: 1, h: 2.8, sill: 4 }, '-z': { kind: 'window', w: 1.2, h: 3.4, sill: 3.6 } } });
    // ---- the same, fallen in
    b.crossVault(5, 5, 6.5, stone, { at: [19, 0, -12], bays: [2, 3], arch: 'pointed', t: 1.1, manner: 'block', ruin: 0.6, seed: 5, sides: { '+z': 'open', '+x': { kind: 'window', w: 0.8, h: 1.8, sill: 2.6 }, '-x': { kind: 'window', w: 0.8, h: 1.8, sill: 2.6 } } });
    b.minaret(3, 27, P.melekeLimestone, { at: [18, 0, 8], form: 'square', storeys: 5, finial: 'crescent' });
    b.noCollide();
  },
};

/** The colony, the kibbutz, the White City and the camp, with the trees, beasts and vehicles. */
export const colonyDemo: BuildingDef = {
  id: 'colony-demo',
  name: 'Colony and after (kit demo)',
  style: 'Kit demonstration',
  date: 'about 1870 to today',
  summary:
    'A central-hall house with its triple-arched window, iron balcony and red tile roof; water towers in stone, on legs and as a mushroom; a `b.stockade` with its `b.watchTower` and tents; a three-storey block of the 1930s on stilts, with ribbon windows, rounded balconies, a stair window, solar heaters and a later stack of safe rooms; a tin hut; and the trees, beasts and vehicles of `levantine-props.ts`.',
  materials: ['limestone', 'Marseilles tiles', 'iron', 'timber', 'concrete'],
  lookFor: [],
  build(b) {
    // ---- the central-hall house
    b.group({ at: [-22, 0, 6] }, () => {
      const stone = P.mizziLimestone, W = 13, D = 11, h = 4.4, win = (x: number, side: '+z' | '+x' | '-x') => ({ side, x, sill: 1, w: 1, h: 2.1, shape: 'segmental' as const, surround: P.melekeLimestone });
      const sides = [win(-3, '+x'), win(0, '+x'), win(3, '+x'), win(-3, '-x'), win(0, '-x'), win(3, '-x')];
      b.ashlar(W, h, D, stone, { manner: 'tooled', openings: [{ w: 1.6, h: 2.9, shape: 'segmental', color: P.doorGreenLevant, surround: P.melekeLimestone }, win(-4.4, '+z'), win(4.4, '+z'), ...sides] });
      b.box(W + 0.3, 0.25, D + 0.3, P.melekeLimestone, { at: [0, h, 0] });
      b.ashlar(W, h, D, stone, { at: [0, h + 0.25, 0], manner: 'tooled', openings: [win(-4.4, '+z'), win(4.4, '+z'), ...sides], seed: 2 });
      b.tripleArch(3.9, 3.1, P.melekeLimestone, { at: [0, h + 0.35, D / 2], balcony: true, shutters: P.shutterBlueLevant });
      b.box(W + 0.7, 0.2, D + 0.7, P.melekeLimestone, { at: [0, h * 2 + 0.25, 0] });
      b.hip(W + 1.2, D + 1.2, 3.2, P.marseillesTile, { at: [0, h * 2 + 0.45, 0], ridge: W - D });
    });
    // ---- three water towers
    b.waterTower(11, P.mizziLimestone, { at: [-8, 0, 8], form: 'stone' });
    b.waterTower(15, P.concrete, { at: [0, 0, 8], form: 'legs' });
    b.waterTower(24, P.concreteWhite, { at: [10, 0, 6], form: 'mushroom' });
    // ---- tower and stockade, 1936 to 1939
    b.stockade(20, 16, 2.4, { at: [-20, 0, -16], posts: 2, wire: 3 });
    b.watchTower(9, { at: [-20, 0, -16] });
    tent(b, [-26, 0, -19], 0, { kind: 'ridge' });
    tent(b, [-14, 0, -19], 0, { kind: 'ridge' });
    tent(b, [36, 0, 14], -0.4);
    // ---- the block of the 1930s: stilts are plain `b.pillars`
    b.group({ at: [24, 0, -12] }, () => {
      const W = 16, D = 10, y0 = 2.7, sh = 3.1, wall = P.whiteCityPlaster;
      b.pillars([-7.4, -3.7, 0, 3.7, 7.4], [-4.4, 0, 4.4], 0.2, y0, wall, { base: null });
      b.box(4, y0, 5, tint(wall, -0.05), { at: [-5, 0, -1.5] });
      b.box(W, sh * 3 + 0.9, D, wall, { at: [0, y0, 0] });
      for (let i = 0; i < 3; i++) {
        const y = y0 + i * sh;
        b.ribbonWindow(6, 1.3, { at: [4.6, y + 1.1, D / 2], turn: { right: 3 } });
        b.balconyBand(5.6, 1.6, wall, { at: [-1.8, y + 0.15, D / 2], round: 'both' });
        b.box(2.4, 2.2, 0.06, P.windowDark, { at: [-1.8, y + 0.15, D / 2] });
        b.ribbonWindow(5, 1.2, { at: [-3, y + 1.1, -D / 2], facing: '-z', hood: 0.25 });
      }
      b.stairWindow(1.3, sh * 3 - 0.8, { at: [-6.4, y0 + 0.7, D / 2], surround: wall });
      const roof = y0 + sh * 3 + 0.9;
      for (let i = 0; i < 6; i++) solarHeater(b, [-5 + (i % 3) * 3, roof, -2 + Math.floor(i / 3) * 3.4], 0);
      b.safeRooms(3.6, 4, P.stoneCladding, { at: [W / 2 + 1.8, 0, -2], floors: 4, storey: 3.1, window: '+x' });
    });
    tinHut(b, [0, 0, -14], 0);
    tinHut(b, [6.5, 0, -14], 0, { roof: 'curved' });
    // ---- plants, beasts, vehicles
    oliveTree(b, 4.5, [-30, 0, 20]);
    oliveTree(b, 5.5, [-23, 0, 21], { ancient: true });
    carob(b, 5.5, [-15, 0, 21]);
    oakTree(b, 9, [-5, 0, 22]);
    for (let i = 0; i < 3; i++) citrusTree(b, 3, [4 + i * 3.4, 0, 21], { fruit: i > 0, seed: i + 1 });
    vineRow(b, 9, [18, 0, 19], 0);
    vineRow(b, 9, [18, 0, 21.6], 0, { trellis: true });
    for (let i = 0; i < 5; i++) pricklyPear(b, 1.8, [26 + i * 1.6, 0, 21], { seed: i + 1 });
    eucalyptus(b, 16, [38, 0, 20]);
    for (let i = 0; i < 4; i++) sheep(b, [-28 + i * 1.5, 0, 28 + (i % 2)], i * 1.3, { grazing: i % 2 === 0 });
    for (let i = 0; i < 3; i++) goat(b, [-20 + i * 1.4, 0, 28 + (i % 2) * 0.8], i * 1.7, { grazing: i === 1 });
    bus(b, [-9, 0, 28], Math.PI / 2);
    bus(b, [4, 0, 28], Math.PI / 2, { modern: true });
    tractor(b, [13.5, 0, 28], 0.8);
    jeep(b, [18, 0, 28], 0.8);
    coach(b, [24, 0, 28], Math.PI / 2);
    threshingFloor(b, 3.4, [34, 0, 28]);
    milestone(b, [29, 0, 26]);
    tabun(b, [30.6, 0, 26], 0, { lit: true });
    b.noCollide();
  },
};
