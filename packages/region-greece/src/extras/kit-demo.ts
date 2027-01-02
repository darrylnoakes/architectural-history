import {
  P, caique, caveaSize, currantFloor, entablatureSize, kafeneioSet, orderSize, pitchRise, pithos, roundship, tileDomeHeight, tint, trireme, updraughtKiln,
  type Builder, type BuildingDef, type DoricAge,
} from '@ah/kit';

/**
 * Small demonstrations of the Greek kit methods (see docs/BUILDING_GUIDE.md, "Greek orders, great stones and
 * domes"). They are test pieces, not buildings of the town.
 */

/** Conglomerate of the Mycenaean gates and tombs: the citadel stone, warmer. */
const ROCK = tint(0xa8987f, 0);
const ground = (b: Builder, w: number, d: number, z = 0, x = 0) => b.box(w, 0.1, d, tint(P.rendzinaSoil, 0.05), { at: [x, -0.05, z] });

/** The three ways of laying great stones, with a gate, a postern and a ruin, and the corbelled vault. */
export const greatStonesDemo: BuildingDef = {
  id: 'great-stones-demo',
  name: 'Great stones and corbelled vaults (kit demo)',
  style: 'Kit demonstration',
  date: 'about 1300 to 350 BC',
  summary:
    'Front row, from the left: `b.cyclopean` as boulders with a postern that closes to a point; as sawn conglomerate with a gate of four blocks and a relieving triangle; as fitted polygonal blocks; and as a ruin. Behind: `b.corbelVault` whole, cut open to show the inside, and faced with boulders. The pieces are of different centuries.',
  materials: ['limestone', 'conglomerate'],
  lookFor: [],
  build(b) {
    ground(b, 52, 26, -4);
    const c = P.citadelStone;
    b.cyclopean(9, 4.5, 3, c, { at: [-19, 0, 3], openings: [{ w: 1.3, h: 3, shape: 'corbel', reveal: 1.4 }] });
    b.cyclopean(9, 6, 3, ROCK, { at: [-6, 0, 3], manner: 'coursed', openings: [{ w: 2.6, h: 2.8, reveal: 1.4, relief: { fill: tint(P.citadelStone, 0.1) }, jambs: true }] });
    b.cyclopean(8, 4, 2, P.porosStone, { at: [6.5, 0, 3], manner: 'polygonal', openings: [{ w: 1.2, h: 2.2, x: 1.6 }] });
    b.cyclopean(10, 3.6, 3, c, { at: [18.5, 0, 3], ruin: 0.6, seed: 4 });
    b.corbelVault(2.2, 6, 4.2, c, { at: [-18, 0, -9], back: 'wall' });
    b.corbelVault(2.2, 6, 4.2, c, { at: [-9, 0, -9], cut: '+x' });
    b.corbelVault(2.2, 6, 4.2, c, { at: [2, 0, -9], manner: 'cyclopean' });
    // set in another wall: only the lining
    b.cyclopean(9, 5, 3, c, { at: [15, 0, -9], openings: [{ w: 2.4, h: 3.6, shape: 'corbel', color: null, through: true }] });
    b.corbelVault(2.4, 3, 3.6, c, { at: [15, 0, -9], body: false });
    b.noCollide();
  },
};

/** A beehive tomb closed, or cut open when the building is opened. */
export const tholosDemo: BuildingDef = {
  id: 'tholos-demo',
  name: 'Beehive tomb (kit demo)',
  style: 'Kit demonstration',
  date: 'about 1300 to 1250 BC',
  summary: 'Two `b.tholosTomb`: on the left as it stood under its mound, with half-columns beside the door; on the right a smaller one with a slice of mound and chamber taken out to show the rings of stone.',
  materials: ['conglomerate', 'earth'],
  lookFor: [],
  build(b) {
    ground(b, 66, 62, 8);
    b.tholosTomb(7.2, 13.2, ROCK, { at: [-16, 0, 0], dromos: { len: 24, w: 6 }, columns: 0x5f7a5c, relief: tint(P.frescoRed, 0.04) });
    b.tholosTomb(4.5, 7.6, ROCK, { at: [19, 0, 0], open: true });
    b.noCollide();
  },
};

/** The Mycenaean hearth and its columns. */
export const hearthDemo: BuildingDef = {
  id: 'megaron-hearth-demo',
  name: 'Megaron hearth (kit demo)',
  style: 'Kit demonstration',
  date: 'about 1350 to 1200 BC',
  summary: '`b.megaronHearth` with its four columns, and at the front the columns alone, two in a porch.',
  materials: ['plaster', 'timber'],
  lookFor: [],
  build(b) {
    b.box(10, 0.1, 13, P.stucco, { at: [0, -0.1, 1] });
    b.megaronHearth(1.9);
    b.megaronHearth(1, { hearth: false, columns: [[-1.8, 6], [1.8, 6]], h: 4.2 });
    b.noCollide();
  },
};

/** The orders side by side at true proportions. */
export const ordersDemo: BuildingDef = {
  id: 'orders-demo',
  name: 'Doric, Ionic and Corinthian columns (kit demo)',
  style: 'Kit demonstration',
  date: 'about 540 BC to AD 200',
  summary:
    'All 7.2 m high, their thickness from `orderSize`. Front row: `b.orderColumn` Doric about 540 BC (a monolith), about 440 BC and about 250 BC (in drums), Ionic, Corinthian. Behind them the same with `detail: \'high\'` and true flutes, then `detail: \'low\'`. On the right, broken columns.',
  materials: ['limestone', 'marble'],
  lookFor: [],
  build(b) {
    ground(b, 26, 18, -4, 2);
    const h = 7.2, ages: DoricAge[] = ['archaic', 'classical', 'hellenistic'];
    (['normal', 'high', 'low'] as const).forEach((detail, row) => {
      const z = -row * 5;
      ages.forEach((age, i) => b.orderColumn(orderSize(h, { age }).r, h, P.porosStone, { at: [-8 + i * 3.4, 0, z], age, detail, drums: i ? 8 : 1 }));
      b.orderColumn(orderSize(h, { order: 'ionic' }).r, h, P.marble, { at: [2, 0, z], order: 'ionic', detail });
      b.orderColumn(orderSize(h, { order: 'corinthian' }).r, h, P.marble, { at: [5, 0, z], order: 'corinthian', detail, plinth: true });
    });
    b.orderColumn(0.86, h, P.porosStone, { at: [9, 0, 0], age: 'archaic', broken: 4.4, seed: 2 });
    b.orderColumn(0.4, h, P.marble, { at: [12, 0, 0], order: 'ionic', broken: 1.8, seed: 3 });
    b.orderColumn(0.66, h, P.porosStone, { at: [9, 0, -5], broken: 1.1, drums: 8, seed: 5 });
    b.noCollide();
  },
};

/** The corner of a temple: columns, entablature, pediment, tiled roof; and an Ionic porch and a bare ruin beside it. */
export const templeDemo: BuildingDef = {
  id: 'temple-corner-demo',
  name: 'Temple front put together (kit demo)',
  style: 'Kit demonstration',
  date: 'about 440 BC',
  summary:
    'Six Doric columns by four, with `b.entablature` round them, a `b.pediment` at the front and a `b.tileRoof` with antefixes: the usual way to put the pieces together. On the right a small Ionic porch, and three old Doric columns that keep only their architrave.',
  materials: ['limestone', 'fired clay'],
  lookFor: [],
  build(b) {
    ground(b, 46, 24, 0, 8);
    const c = P.porosStone, h = 5.7, s = orderSize(h), xs = [-6.6, -3.96, -1.32, 1.32, 3.96, 6.6], zs = [-3.96, -1.32, 1.32, 3.96], e = s.entablature, E = entablatureSize(e), t = s.top * 2;
    for (let i = 0; i < 3; i++) b.box(15.9 - i * 0.7, 0.35, 10.6 - i * 0.7, tint(c, -0.02 * i), { at: [0, i * 0.35, 0] });
    b.group({ at: [0, 1.05, 0] }, () => {
      for (const x of xs) for (const z of zs) if (Math.abs(x) > 6 || Math.abs(z) > 3) b.orderColumn(s.r, h, c, { at: [x, 0, z], drums: 6, seed: Math.round(x * 7 + z) });
      b.box(8, h, 4.6, P.stucco, { at: [0, 0, -0.6] });
      b.entablature(xs, e, c, { at: [0, h, 0], zs, t });
      const w = 13.2 + t + E.out * 2, d = 7.92 + t + E.out * 2, rise = pitchRise(w, 14), top = h + e;
      b.pediment(w, rise, c, { at: [0, top, d / 2 - 0.5], d: 0.4, out: 0.5, ornaments: 'palmette', ornament: P.terracotta });
      b.pediment(w, rise, c, { at: [0, top, -d / 2 + 0.5], facing: '-z', d: 0.4, out: 0.5, ornaments: 'palmette', ornament: P.terracotta });
      b.tileRoof(w, d - 1, rise, P.corinthTile, { at: [0, top, 0], ridge: 'z', overhang: 0.06, wall: false, antefixes: true, antefix: P.terracotta });
    });
    // ---- an Ionic porch
    b.group({ at: [16, 0, 0] }, () => {
      const q = orderSize(5, { order: 'ionic' }), x2 = [-3, -1, 1, 3];
      b.box(8, 0.4, 4, P.marble, { at: [0, 0, 0] });
      for (const x of x2) b.orderColumn(q.r, 5, P.marble, { at: [x, 0.4, 1.2], order: 'ionic' });
      b.entablature(x2, q.entablature, P.marble, { at: [0, 5.4, 1.2], order: 'ionic', t: q.top * 2 });
      b.pediment(6.4 + q.entablature * 0.6, 1.1, P.marble, { at: [0, 5.4 + q.entablature, 1.2 + q.top], ornaments: 'disc' });
    });
    // ---- old columns with their architrave only
    const old = orderSize(7.2, { age: 'archaic' });
    for (const x of [22.5, 26.5]) b.orderColumn(old.r, 7.2, c, { at: [x, 0, 0], age: 'archaic' });
    b.orderColumn(old.r, 7.2, c, { at: [30.5, 0, 0], age: 'archaic', broken: 3.4 });
    b.entablature([22.5, 26.5], old.entablature, c, { at: [0, 7.2, 0], parts: ['architrave'], paint: false });
    b.noCollide();
  },
};

/** Tiled roofs in the two systems, three shapes and two levels of detail. */
export const roofDemo: BuildingDef = {
  id: 'tile-roof-demo',
  name: 'Tiled roofs (kit demo)',
  style: 'Kit demonstration',
  date: 'about 600 BC onwards',
  summary: '`b.tileRoof`. Back row: a gable of Corinthian tiles with antefixes, a hip of Laconian tiles, a shed. Front row: the same three with `detail: \'low\'`, for streets of repeated houses.',
  materials: ['fired clay', 'mud brick'],
  lookFor: [],
  build(b) {
    ground(b, 34, 24);
    for (const [z, detail] of [[-5, 'normal'], [6, 'low']] as const) {
      for (const x of [-10.5, 0, 10.5]) b.box(8, 3, 6, P.limewash, { at: [x, 0, z] });
      b.tileRoof(8, 6, 1.4, P.corinthTile, { at: [-10.5, 3, z], detail, antefixes: ['+z'], antefix: P.terracotta, wall: P.limewash });
      b.tileRoof(8, 6, 1.5, P.terracotta, { at: [0, 3, z], detail, form: 'hip', system: 'laconian' });
      b.tileRoof(8, 6, 1.9, P.terracotta, { at: [10.5, 3, z], detail, form: 'shed', system: 'laconian', high: '-z', wall: P.limewash });
    }
    b.noCollide();
  },
};

/** A theatre, whole and robbed. */
export const caveaDemo: BuildingDef = {
  id: 'cavea-demo',
  name: 'Theatre seating (kit demo)',
  style: 'Kit demonstration',
  date: 'about 350 to 150 BC',
  summary: '`b.cavea`. On the left a theatre with 20 rows below its cross-aisle and 12 above, on a bank of earth, its seating more than a half-circle; on the right a small one with most of its seats robbed.',
  materials: ['limestone', 'earth'],
  lookFor: [],
  build(b) {
    ground(b, 150, 90, 0, 20);
    const s = caveaSize(10, 20, { upper: 12 });
    b.cavea(10, 20, P.porosStone, { upper: 12 });
    b.cavea(7, 14, P.porosStone, { at: [s.r + 42, 0, 0], wedges: 7, ruin: 0.6, walls: false });
    b.noCollide();
  },
};

/** Byzantine walls and domes. */
export const byzantineDemo: BuildingDef = {
  id: 'byzantine-demo',
  name: 'Brick-framed stone and tiled domes (kit demo)',
  style: 'Kit demonstration',
  date: 'about 950 to 1300',
  summary: '`b.cloisonne` with windows of one, two and three lights, a door, dogtooth courses, crosses in the base and glazed bowls, once with a gabled end; a ruin of it; and three `b.tileDome`: with arched eaves and a cross, with flat eaves, and without columns.',
  materials: ['poros limestone', 'brick', 'fired clay', 'marble'],
  lookFor: [],
  build(b) {
    ground(b, 44, 20);
    const c = P.porosStone;
    b.cloisonne(8, 5, 5, c, { at: [-14, 0, 0], crosses: true, base: 1.3, dogtooth: [3.1, 4.75], bowls: [P.egyptianBlue, 0x5f7a5c, P.white], openings: [{ w: 1.2, h: 2.4, x: 0 }, { w: 1.1, h: 1.5, x: -2.7, sill: 1.5, lights: 2 }, { w: 0.6, h: 1.3, x: 2.7, sill: 1.6 }, { w: 1.8, h: 1.8, sill: 1.8, lights: 3, side: '+x' }] });
    b.tileDome(1.7, 2.4, P.brickOrange, { at: [-14, 5, 0], finial: 'cross' });
    b.cloisonne(5, 5, 7, c, { at: [-3, 0, 0], gable: 1.3, openings: [{ w: 1.8, h: 2.2, sill: 2.6, lights: 3 }] });
    b.tileRoof(5, 7, 1.3, P.coppi, { at: [-3, 5, 0], ridge: 'z', system: 'laconian', wall: false, overhang: 0.2 });
    b.cloisonne(7, 3.4, 0.9, c, { at: [5, 0, 1], ruin: 0.5, seed: 3 });
    b.tileDome(2.2, 2.6, P.brickOrange, { at: [12, 0, 0], finial: 'cross' });
    b.tileDome(2, 2.2, P.brickOrange, { at: [18, 0, 0], eaves: 'flat', column: false });
    b.box(0.3, tileDomeHeight(2.2, 2.6), 0.3, P.limewash, { at: [15, 0, 0] });
    b.noCollide();
  },
};

/** The projecting upper room and the awning, with coffee-house tables. */
export const streetDemo: BuildingDef = {
  id: 'street-demo',
  name: 'Projecting rooms, awnings and tables (kit demo)',
  style: 'Kit demonstration',
  date: 'about 1750 to 1990',
  summary: 'Three `b.sachnisi` on a plain wall: on curved struts with sash windows, on straight struts with shutters, and on brackets under the main roof. Below, a plain and a striped `b.awning` and three `kafeneioSet`.',
  materials: ['timber', 'plaster', 'canvas'],
  lookFor: [],
  build(b) {
    ground(b, 22, 12, 2);
    b.box(20, 6.4, 5, P.limewash, { at: [0, 0, -2.5] });
    b.sachnisi(4, 2.6, 1.1, P.limewash, { at: [-7, 3.4, 0] });
    b.sachnisi(3.4, 2.6, 0.9, tint(P.limewash, -0.02), { at: [0, 3.4, 0], support: 'straight', kind: 'shutters' });
    b.sachnisi(4, 2.6, 0.8, P.limewash, { at: [7, 3.4, 0], support: 'brackets', roof: false, windows: 3 });
    b.loose(() => {
      b.awning(3.6, 1.8, P.awningCanvas, { at: [0, 2.7, 0] });
      b.awning(3.6, 1.8, P.awningCanvas, { at: [7, 2.7, 0], stripe: P.white });
      kafeneioSet(b, [-1.2, 0, 3.4], 0);
      kafeneioSet(b, [1.4, 0, 3.2], 1, { chairs: 4, seed: 2, square: true, top: P.doorBlue });
      kafeneioSet(b, [6.6, 0, 3.3], 2, { chairs: 2, seed: 3 });
    });
    b.noCollide();
  },
};

/** The ships. */
export const shipsDemo: BuildingDef = {
  id: 'ships-demo',
  name: 'Ships of the gulf (kit demo)',
  style: 'Kit demonstration',
  date: 'about 500 BC to 1960',
  summary: 'A `trireme` afloat under oars and another on its slip; a `roundship` under sail; `caique` with one mast, with two and its sails set, with an engine, and drawn up on the beach.',
  materials: ['pine', 'oak', 'bronze', 'linen'],
  lookFor: [],
  build(b) {
    b.box(64, 0.1, 46, 0x5b8a99, { at: [0, -0.05, 0] });
    b.loose(() => {
      trireme(b, [-20, 0, 0]);
    });
    b.box(6, 0.4, 40, P.porosStone, { at: [-9, 0, 0] });
    b.loose(() => {
      trireme(b, [-9, 0.4, 0], 0, { slip: true });
      roundship(b, [3, 0, -6]);
      caique(b, [14, 0, -10], 0, { len: 16, masts: 2, sail: true });
      caique(b, [14, 0, 8], 0, { len: 12, color: P.terracotta, trim: P.white, cargo: P.terracotta });
      caique(b, [23, 0, 8], 0, { len: 13, engine: true });
    });
    b.box(7, 0.4, 16, P.sand, { at: [24, 0, -11] });
    b.loose(() => {
      caique(b, [24, 0.4, -11], 0, { len: 11, beached: true, color: P.egyptianBlue, trim: P.white });
    });
    b.noCollide();
  },
};

/** Jars, kilns and the currant ground. */
export const yardDemo: BuildingDef = {
  id: 'yard-demo',
  name: 'Jars, kilns and drying grounds (kit demo)',
  style: 'Kit demonstration',
  date: 'about 600 BC to 1950',
  summary: '`pithos` standing, sunk to the shoulder, lidded, and on its side as a grave; `updraughtKiln` round and whole, open for loading, and ruined, and a rectangular tile kiln; `currantFloor` with its rolled covers.',
  materials: ['fired clay', 'earth'],
  lookFor: [],
  build(b) {
    ground(b, 26, 22);
    b.loose(() => {
      pithos(b, [-9, 0, 7]);
    });
    pithos(b, [-7, 0, 7], 0, { sunk: true, lid: true });
    pithos(b, [-5.4, 0, 7], 0, { sunk: true });
    pithos(b, [-3.4, 0, 7], 0.4, { lying: true, h: 1.6 });
    updraughtKiln(b, [-9, 0, 0]);
    updraughtKiln(b, [-4.5, 0, 0], 0, { state: 'open', d: 2.4 });
    updraughtKiln(b, [0, 0, 0], 0, { state: 'ruin', d: 2.2 });
    updraughtKiln(b, [7, 0, -5], 0, { form: 'rect', d: 5 });
    updraughtKiln(b, [-6, 0, -7], 0, { form: 'rect', d: 4, state: 'open' });
    currantFloor(b, 10, 9, [7, 0, 6.2]);
    b.noCollide();
  },
};
