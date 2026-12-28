import {
  P, acacia, batterTop, buffalo, camel, car, colossus, datePalm, donkey, doumPalm, nileBoat, roofTank, saqiya, satelliteDish, shaduf, sphinx, sycamoreFig,
  tamarisk, tint, tipTruck, tukTuk, utilityPole, waterJars, type BuildingDef, type EgyptColumnForm, type IndianArch,
} from '@ah/kit';

/**
 * Small demonstrations of the Egyptian kit methods (see docs/BUILDING_GUIDE.md, "Egyptian and
 * Cairene building"). They are test pieces, not buildings of the town: read birth-house.ts first.
 */

const stone = P.silsilaSandstone;
const pale = tint(P.silsilaSandstone, 0.045);
const leaves = [P.egyptianBlue, pale, P.reliefRed, pale];

/** Every column, a screen wall, obelisks and the arch shapes. */
export const columnFormsDemo: BuildingDef = {
  id: 'column-forms-demo',
  name: 'Columns, screen wall and arches (kit demo)',
  style: 'Kit demonstration',
  date: 'various',
  summary:
    'The forms of `b.egyptColumn` in a row, unpainted in front and painted behind: closed papyrus, open papyrus, palm, lotus, composite, Hathor block, sixteen-sided, square and tent-pole. Behind them the five composite capitals carry a beam over a `b.screenWall` with its broken lintel, between a pair of obelisks. In front stands a wall for each arch shape the Islamic centuries use here. Not a building.',
  materials: ['sandstone', 'granite', 'limestone', 'paint'],
  lookFor: [],
  build(b) {
    const forms: EgyptColumnForm[] = ['papyrus-bud', 'papyrus-open', 'palm', 'lotus', 'composite', 'hathor', 'polygonal', 'square', 'tent-pole'];
    forms.forEach((form, i) => {
      const x = (i - 4) * 2.9;
      b.box(2.2, 0.4, 5.4, P.thebanLimestone, { at: [x, 0, 1.3] });
      b.egyptColumn(0.45, 5, stone, { at: [x, 0.4, 2.7], form });
      b.egyptColumn(0.45, 5, pale, { at: [x, 0.4, 0], form, capColor: P.reliefGreen, capColor2: P.egyptianBlue, bands: [P.reliefRed, P.egyptianBlue, P.reliefYellow], shaftBand: P.reliefRed, abacusColor: P.reliefYellow });
    });
    // ---- a Ptolemaic front: the capitals differ, but match across the axis
    const xs = [-6.6, -4.2, -1.6, 1.6, 4.2, 6.6];
    b.box(16, 0.4, 3, P.thebanLimestone, { at: [0, 0, -8] });
    xs.forEach((x, i) => b.egyptColumn(0.5, 5.6, stone, { at: [x, 0.4, -8], form: 'composite', variety: i < 3 ? i : 5 - i }));
    b.screenWall(0, 2.7, stone, { at: [0, 0.4, -8], xs, gap: 0.42, door: true, panel: [P.egyptianBlue, pale], leaves });
    b.box(14.4, 0.75, 1.1, pale, { at: [0, 6, -8] });
    b.cavetto(14.4, 0.95, pale, { at: [0, 6.75, -8], d: 1.1, leaves, disc: { w: 3 } });
    b.sym((s) => b.obelisk(9.5, P.aswanGranite, { at: [s * 10.6, 0, -6.5], tip: P.giltElectrum, marks: tint(P.aswanGranite, -0.1), plinthColor: P.greyGranite }));
    // ---- arches: striped voussoirs with `surround2`
    const arches: IndianArch[] = ['round', 'stilted', 'keel', 'pointed', 'four-centred', 'trefoil'];
    arches.forEach((shape, i) => b.archway(3.4, 4, P.cairoLimestone, { at: [(i - 2.5) * 4.3, 0, 8.6], shape, t: 0.6, open: 2.1, openH: 3.2, back: P.windowDark, surround: P.ablaqCream, surround2: P.ablaqRed }));
    b.noCollide();
  },
};

/** A pylon and its court, part of an enclosure wall, sphinxes and a colossus. */
export const pylonDemo: BuildingDef = {
  id: 'pylon-demo',
  name: 'Pylon, court and enclosure wall (kit demo)',
  style: 'Kit demonstration',
  date: 'c. 1250 BC and later',
  summary:
    'A `b.pylon` with four flagstaffs in their grooves and panels of flat colour where the reliefs would be, two plain block sphinxes and a block colossus in front, and a court with papyrus columns behind. To the side runs a length of `b.wavyWall`, the brick enclosure of the Late Period, with a stone gate in it and a worn stretch at the end.',
  materials: ['sandstone', 'mud brick', 'cedar', 'gilt bronze'],
  lookFor: [],
  build(b) {
    b.pylon(20, 10, 4, stone, { masts: 4, leaves, relief: [P.reliefYellow, pale, P.reliefRed, tint(stone, -0.05)], gate: { disc: true, leaf: P.cedarMast }, courses: 0.8 });
    b.sym((s) => sphinx(b, 3.4, [s * 2.6, 0, 7], 0));
    colossus(b, 6, [-6.6, 0, 4], 0);
    b.obelisk(8.5, P.aswanGranite, { at: [6.6, 0, 4.2], tip: P.giltElectrum });
    // ---- the open court: two rows of columns against walls that lean only on the outside
    const zs = [-5.2, -8, -10.8, -13.6];
    b.sym((s) => {
      b.egyptColumn(0.5, 5, stone, { at: [s * 5.8, 0, 0], zs, form: 'papyrus-bud', bands: [P.reliefRed, P.egyptianBlue, P.reliefYellow], capColor: P.reliefGreen });
      b.box(1.0, 0.7, 11.6, pale, { at: [s * 5.8, 5, -8.2] });
      b.box(3.6, 0.3, 11.6, stone, { at: [s * 7.1, 5.7, -8.2] });
      // the wall as seen from outside: `side` alone leans. Its cornice is on the outer side only
      b.batterWall(11.6, 6, 1.4, stone, { at: [s * 9, 0, -8.2], rotY: (s * Math.PI) / 2, batter: { front: 0.08 }, torus: true, cavetto: 0.7, cavettoOnly: ['+z'] });
    });
    // ---- the enclosure wall, with a stone gate, and a worn stretch of it behind (`low` serves the far sides of a precinct)
    b.group({ at: [31, 0, 0] }, () => {
      b.wavyWall(32, 7.2, 4, P.mudBrickEgypt, { gate: { at: -4, w: 2.6, h: 7.6, stone, leaves, disc: true }, collide: true });
      b.wavyWall(18, 7.2, 4, P.mudBrickEgypt, { at: [-3, 0, -16], ruin: 0.8, low: true });
    });
    b.collider(9, 4, { at: [-5.5, 0, 0] });
    b.collider(9, 4, { at: [5.5, 0, 0] });
  },
};

/** Tombs: niched mastaba, step pyramid, chapel under a steep pyramid, rock tomb. */
export const tombFormsDemo: BuildingDef = {
  id: 'tomb-forms-demo',
  name: 'Tomb forms (kit demo)',
  style: 'Kit demonstration',
  date: '3000 to 1200 BC',
  summary:
    'From the left: an early mastaba with its walls in tall painted niches (`b.nicheWall`), a small step pyramid sound and another robbed of its stone (`b.egyptPyramid`), a New Kingdom chapel in a walled court under a steep brick pyramid, and a Middle Kingdom rock tomb with a porch of eight-sided pillars cut from the cliff.',
  materials: ['mud brick', 'limestone', 'plaster', 'paint', 'living rock'],
  lookFor: [],
  build(b) {
    // ---- the early mastaba, inside a low outer wall
    b.nicheWall(17, 3.8, P.mudPlasterNile, { at: [-25, 0, 0], d: 8.5, paint: [P.reliefRed, P.reliefYellow], topColor: P.mudBrickPale });
    b.batterWall(20, 1, 0.5, P.mudPlasterNile, { at: [-25, 0, 6], batter: 0.05 });
    // ---- step pyramids: whole, and as they are found
    b.egyptPyramid(10, 6.6, P.thebanLimestone, { at: [-9, 0, 0], form: 'stepped', steps: 3 });
    b.egyptPyramid(10, 6.6, P.cliffLimestone, { at: [-9, 0, -14], form: 'stepped', steps: 3, ruin: 0.7 });
    // ---- the chapel: a pylon-like front, an open court, and the pyramid over the shrine
    const cx = 5;
    b.pylon(6.4, 3.4, 1.1, P.limewashNile, { at: [cx, 0, 5], gate: { w: 1.1, h: 2 }, torus: false });
    b.sym((s) => b.batterWall(8, 2.3, 0.6, P.limewashNile, { at: [cx + s * 2.9, 0, 0.6], rotY: (s * Math.PI) / 2, batter: 0.04 }));
    const shrine = { batter: 0.04, cavetto: 0.4 };
    b.egyptColumn(0.24, 2.4, P.limewashNile, { at: [cx, 0, -1.4], xs: [-1.7, 1.7], form: 'papyrus-bud', bands: [P.reliefRed, P.egyptianBlue], low: false });
    b.box(5.4, 0.35, 1.9, P.limewashNile, { at: [cx, 2.4, -2.1] });
    b.batterWall(5.6, 2.75, 5, P.limewashNile, { at: [cx, 0, -5.4], ...shrine, door: { w: 0.9, h: 1.9 } });
    b.egyptPyramid(4.6, 5, P.limewashNile, { at: [cx, batterTop(5.6, 2.75, 5, shrine).y, -5.4], d: 4.2, capstone: P.thebanLimestone, niche: P.egyptianBlue });
    // ---- the rock tomb: a block of cliff, dressed back to a sloping front, with a porch cut into it
    const rx = 20, rock = P.cliffLimestone, W = 14, H = 8.5, open = 7.2, oh = 3.5;
    b.sym((s) => b.batterWall((W - open) / 2, H, 8, rock, { at: [rx + s * (open / 2 + (W - open) / 4), 0, -4], batter: { front: 0.12, back: 0.05, side: 0 } }));
    b.group({ at: [rx, oh, -4] }, () => b.batterWall(open, H - oh, 8 - 0.17 * oh, rock, { at: [0, 0, 0.035 * -oh], batter: { front: 0.12, back: 0.05, side: 0 } }));
    b.box(open, oh, 0.3, tint(rock, -0.05), { at: [rx, 0, -4.4] });
    b.box(open + 0.6, 0.35, 0.3, tint(rock, 0.04), { at: [rx, oh, -0.42] });
    b.egyptColumn(0.36, oh, tint(rock, 0.03), { at: [rx, 0, -0.95], xs: [-1.2, 1.2], form: 'polygonal', sides: 8, abacus: 0.25 });
    b.box(1.1, 2.2, 0.1, tint(rock, -0.4), { at: [rx, 0, -4.23] });
    b.noCollide();
  },
};

/** Vaults, domes, houses and the machines of the fields. */
export const mudBrickDemo: BuildingDef = {
  id: 'mud-brick-demo',
  name: 'Mud brick and the village (kit demo)',
  style: 'Kit demonstration',
  date: 'various',
  summary:
    'A granary of four parabolic vaults laid as leaning rings (`b.brickVault`), a domed tomb whose drum has upturned corners like those of the Fatimid cemetery at Aswan, and two more domes (`b.mudDome`). Behind them a tower house of the Late Period and a house with a wind catcher and roof vents; beside them silos, pigeon towers, a pole-and-bucket shaduf and an ox-driven water wheel.',
  materials: ['mud brick', 'mud plaster', 'palm logs', 'pottery'],
  lookFor: [],
  build(b) {
    // ---- the granary: high vaults on low walls, filled from hatches, emptied from doors
    b.brickVault(3.4, 10, 3.4, P.mudBrickEgypt, { at: [-15, 0, 2], n: 4, walls: 1.1, rings: 6, front: { kind: 'door', w: 0.9, h: 1.9 }, back: 'wall' });
    b.brickVault(3.2, 5, 1.6, P.mudPlasterNile, { at: [-4.4, 0, 4], profile: 'round', walls: 1.6, front: 'open' });
    // ---- domed tombs
    b.mudDome(4.2, 3.1, P.mudPlasterNile, { at: [2.4, 0, 4], zone: 'horns', profile: 'hemisphere', vents: 2, opening: { sides: ['+z', '+x'], w: 1, h: 2.1, shape: 'keel' } });
    b.mudDome(3.4, 2.7, P.limewashNile, { at: [8.6, 0, 4], opening: { through: true }, finial: true });
    b.mudDome(4, 3.2, P.romanBrickEgypt, { at: [14.2, 0, 4], profile: 'pointed', ribs: 14, opening: { shape: 'keel' } });
    // ---- a tower house: thick leaning walls, the rooms over a blank foot, windows small and high
    const tw = 7, th = 9.5, wall = { batter: 0.035 };
    b.batterWall(tw, th, tw, P.mudPlasterNile, { at: [-14, 0, -10], ...wall, door: { w: 1.0, h: 2.1, x: -1.4, frame: P.thebanLimestone, color: P.oak }, bands: [3.6, 6.7].map((y) => ({ y, h: 0.16, color: tint(P.mudPlasterNile, -0.05) })) });
    for (const [f, y] of [3.0, 5.4, 8.2].entries()) for (const x of [-2, 0, 2]) if (f > 0 || x > 0) b.box(0.42, 0.62, 0.1, P.windowDark, { at: [-14 + x, y, -10 + tw / 2 - wall.batter * y], jitter: false });
    const t = batterTop(tw, th, tw, wall);
    b.mudRoof(t.w, t.d, P.mudPlasterNile, { at: [-14, t.y, -10], only: ['+z', '+x'], parapet: 0.6 });
    b.mudRoof(3, 2.4, P.mudPlasterNile, { at: [-15.5, t.y + 2.2, -11.6], parapet: 0.15 });
    b.box(3, 2.2, 2.4, P.mudPlasterNile, { at: [-15.5, t.y + 0.1, -11.6] });
    // ---- a New Kingdom house: low, with a raised middle room, its vents open to the north wind
    b.batterWall(10, 3.1, 8, P.limewashNile, { at: [-1.5, 0, -10], batter: 0.03, door: { w: 1.1, h: 2.1, frame: P.reliefRed, color: P.oak } });
    b.mudRoof(9.8, 7.8, P.mudPlasterNile, { at: [-1.5, 3.1, -10] });
    b.box(4.6, 1.5, 4, P.limewashNile, { at: [-1.5, 3.3, -11], });
    b.mudRoof(4.6, 4, P.mudPlasterNile, { at: [-1.5, 4.8, -11], parapet: 0.2 });
    for (const x of [-1.2, 0, 1.2]) b.box(0.5, 0.5, 0.1, P.windowDark, { at: [-1.5 + x, 4.0, -9], jitter: false });
    b.malqaf(1.5, 1.9, P.limewashNile, { at: [1.9, 3.32, -12], facing: '-z', bars: P.palmLog });
    b.sym((s) => b.malqaf(1.0, 0.7, P.limewashNile, { at: [-1.5 + s * 1.1, 5.02, -11.3], kind: 'vent', facing: '-z' }));
    // ---- grain, pigeons and water
    b.silo(1.3, 3.2, P.mudPlasterNile, { at: [6.4, 0, -7.5] });
    b.silo(1.1, 2.7, P.mudPlasterNile, { at: [9.2, 0, -8] });
    b.silo(0.6, 1.5, P.mudPlasterNile, { at: [6.2, 0, -10.4], form: 'bin' });
    b.pigeonTower(1.15, 7.5, P.mudPlasterNile, { at: [15, 0, -10], cluster: 3, bands: P.limewashNile });
    b.pigeonTower(1.2, 6, P.mudPlasterNile, { at: [20, 0, -8], form: 'square', top: 'flat', low: true });
    waterJars(b, [-9.4, 0, -5.4], 0, { roof: true });
    shaduf(b, [20.5, 0, 3], 0.4);
    saqiya(b, [22, 0, 11], 0.3);
    datePalm(b, 9, [16.5, 0, 10]);
    b.noCollide();
  },
};

/** Minarets, striped masonry, a carved dome, the public fountain with its schoolroom, turned wood. */
export const caireneDemo: BuildingDef = {
  id: 'cairene-demo',
  name: 'Cairene pieces (kit demo)',
  style: 'Kit demonstration',
  date: '1080 to 1750',
  summary:
    'From the left: the brick minaret of Upper Egypt with its domed lantern (Fatimid), the three-stage minaret of the Mamluks, a striped front with a stalactite portal under lily-shaped cresting, and a domed tomb whose stone dome is carved in zigzags. In front stand a public fountain with a schoolroom over it (a sabil-kuttab) and a house front with a window bay of turned wood. The pencil minaret behind is Ottoman, and rare this far south.',
  materials: ['limestone', 'red brick', 'marble', 'turned wood', 'lead'],
  lookFor: [],
  build(b) {
    b.minaret(2.2, 19, P.romanBrickEgypt, { at: [-19, 0, -8], form: 'fatimid', baseColor: P.mudPlasterNile, bands: tint(P.romanBrickEgypt, 0.07) });
    b.minaret(1.7, 22, P.cairoLimestone, { at: [21, 0, -12], form: 'ottoman', balconies: 1 });
    // ---- the mosque front: a striped wall, the portal standing a little forward, a minaret on the corner
    const c = P.cairoLimestone, r = P.ablaqRed;
    b.minaret(2.1, 27, c, { at: [-11, 0, -8], form: 'mamluk', stripes: r, bands: P.ablaqCream });
    b.pishtaq(5.4, 10.4, 2.4, c, { at: [-5.6, 0, -6.2], recessForm: 'stalactite', open: 2.9, openH: 8, recess: 1.3, stripes: r, benches: P.marble, door: { w: 1.5, h: 2.7, color: P.bronze }, surround: P.ablaqCream, surround2: r });
    b.kangura(5.4, 0.95, c, { at: [-5.6, 10.4, -6.2], d: 2.4, form: 'trefoil' });
    b.ablaq(8, 8, c, r, { at: [1.1, 0, -7.4], d: 1.6 });
    for (const x of [-0.9, 3.1]) {
      b.archway(1.7, 4.4, P.ablaqCream, { at: [x, 1.4, -6.49], t: 0.18, open: 1.1, openH: 3.8, shape: 'pointed', back: P.windowDark, surround: c });
      b.lattice(1.0, 2.3, P.iron, { at: [x, 1.45, -6.44], backing: null, cells: [4, 9] });
    }
    b.kangura(8, 0.85, c, { at: [1.1, 8, -7.4], d: 1.6, form: 'trefoil' });
    // ---- the founder's tomb: a cube, corners cut back in steps, a drum, and the carved dome
    b.ablaq(7, 7.6, c, r, { at: [9.4, 0, -8.6], d: 7 });
    [0, 1, 2].forEach((i) => b.cyl(3.5 + 0.38 * (2 - i), 0.55, c, { at: [9.4, 7.6 + i * 0.55, -8.6], segs: 8, rotY: Math.PI / 8 }));
    const dome = { profile: 'pointed' as const, rise: 1.4, drum: { h: 1.5, r: 3.05 }, carve: 'chevron' as const, finial: 'crescent' as const, finialColor: P.bronze };
    b.indoDome(2.9, c, { at: [9.4, 9.25, -8.6], ...dome });
    // ---- SABIL-KUTTAB: no method of its own. The fountain below is a stone cube with a big grilled window on each
    // street side; the schoolroom above is an arcaded loggia of timber or thin stone, open on the same two sides
    b.group({ at: [-7.5, 0, 5] }, () => {
      const w = 5, h = 4.6;
      b.ablaq(w, h, c, r, { d: w });
      for (const facing of ['+z', '+x'] as const) {
        const f = (u: number, y: number, n: number): [number, number, number] => (facing === '+z' ? [u, y, w / 2 + n] : [w / 2 + n, y, -u]);
        b.archway(3, 3.7, P.ablaqCream, { at: f(0, 0.5, 0.11), facing, t: 0.18, open: 2.2, openH: 3.2, shape: 'segmental', back: P.windowDark, surround: P.ablaqCream, surround2: r });
        b.lattice(2.1, 2.6, P.bronze, { at: f(0, 0.55, 0.16), facing, backing: null, cells: [6, 8] });
        b.box(facing === '+z' ? 3 : 0.5, 0.5, facing === '+z' ? 0.5 : 3, P.marble, { at: f(0, 0, 0.25) }); // the step to drink from
        b.arcade(w, 3, 3, P.stuccoIvory, { at: f(0, h + 0.25, -0.2), facing, shape: 'keel', piers: 'round', pierColor: P.marble, t: 0.35 });
        b.jali(w - 0.3, 0.8, P.mashrabiyaWood, { at: f(0, h + 0.25, -0.12), facing, pattern: 'diagonal', backing: null, cell: 0.24 });
      }
      b.box(w + 0.3, 0.25, w + 0.3, c, { at: [0, h, 0] });
      b.box(w - 0.4, 3, 0.3, P.stuccoIvory, { at: [-0.2, h + 0.25, -w / 2 + 0.15] });
      b.box(0.3, 3, w - 0.4, P.stuccoIvory, { at: [-w / 2 + 0.15, h + 0.25, -0.2] });
      b.chhajja(w, 0.9, P.mashrabiyaWood, { at: [0, h + 3.25, 0], d: w });
      b.box(w, 0.3, w, P.stuccoIvory, { at: [0, h + 3.25, 0] });
    });
    // ---- a house front: blank stone below, plaster above on corbels, and the bay over the street
    b.group({ at: [4, 0, 5] }, () => {
      b.box(9, 3.6, 5, c, { at: [0, 0, 0] });
      b.box(9, 6.4, 5.7, P.stuccoIvory, { at: [0, 3.6, 0.35] });
      for (let i = 0; i < 10; i++) b.box(0.28, 0.4, 0.7, c, { at: [-4.3 + (i * 8.6) / 9, 3.2, 2.85] });
      b.archway(2.1, 3, c, { at: [-2.6, 0, 2.58], t: 0.12, open: 1.2, openH: 2.3, shape: 'round', back: P.oakDark, surround: c, surround2: r });
      b.box(0.7, 0.5, 0.1, P.windowDark, { at: [1.5, 2.2, 2.5], jitter: false });
      b.mashrabiya(2.6, 2.7, 1.0, P.mashrabiyaWood, { at: [-2, 4.2, 3.2], jar: true });
      b.mashrabiya(1.7, 2.1, 0.6, P.mashrabiyaWood, { at: [2.4, 4.4, 3.2], pattern: 'diagonal', hood: 'flat' });
      for (const x of [-3, -1, 2.4]) b.mashrabiya(1.1, 1.3, 0, P.mashrabiyaWood, { at: [x, 7.8, 3.2] });
      b.box(9.2, 0.25, 5.9, P.stuccoIvory, { at: [0, 10, 0.35] });
      b.malqaf(1.8, 1.7, P.stuccoIvory, { at: [2.5, 10.25, -1], facing: '-z' });
    });
    // the smooth-headed portal, the other form
    b.pishtaq(4, 7.4, 1.8, c, { at: [13.6, 0, 5], recessForm: 'trefoil', open: 2.1, openH: 5.9, recess: 1.0, benches: true, door: { w: 1.2, h: 2.4 } });
    b.kangura(4, 0.8, c, { at: [13.6, 7.4, 5], d: 1.8, form: 'stepped' });
    b.noCollide();
  },
};

/** A stone quay with every kind of boat, beasts and trees. */
export const riverDemo: BuildingDef = {
  id: 'river-demo',
  name: 'Quay, boats, beasts and trees (kit demo)',
  style: 'Kit demonstration',
  date: 'various',
  summary:
    'A stone quay with a flight of steps to the water, and off it the boats of the Nile in order: a papyrus skiff, two Pharaonic river ships (one with its mast down and a load of stone), a felucca, a two-masted cargo boat, a houseboat, a paddle steamer and a floating hotel. On the bank are a donkey, camels and a buffalo, and the trees of the valley. They never lay side by side.',
  materials: ['sandstone', 'papyrus', 'cedar and acacia wood', 'steel'],
  lookFor: [],
  build(b) {
    // `at` of a boat is on the water: here the water is a sheet at y 0 and the bank stands 1.6 m over it
    const y = 0.06, bank = 1.6;
    b.box(130, 0.05, 74, P.nileWater, { at: [2, 0, -15], jitter: false });
    b.box(60, bank, 13, P.berseemGreen, { at: [0, 0, -16.4], jitter: false });
    b.batterWall(40, bank, 5, stone, { at: [-6, 0, -7.5], batter: { front: 0.12, side: 0.12 }, courses: 0.4 });
    b.stairs(4, bank, 3, 8, pale, { at: [-6, 0, -3.6] });
    // ---- the boats, bows to +X
    const E = Math.PI / 2;
    nileBoat(b, 'papyrus', [-21, y, -2.6], E);
    nileBoat(b, 'wooden', [-19, y, 3.5], E, { sailColor: P.linenSail });
    nileBoat(b, 'wooden', [-1, y, 3.5], E, { sail: false, load: P.thebanLimestone });
    nileBoat(b, 'lateen', [15, y, 1], E);
    nileBoat(b, 'lateen', [25, y, -3], E, { sail: false, trim: P.reliefRed });
    nileBoat(b, 'lateen', [-19, y, 13], E, { len: 18, masts: 2, load: P.wheatStubble });
    nileBoat(b, 'dahabiya', [12, y, 13], E);
    // the two ships lie behind the bank, so that they do not hide the rest
    nileBoat(b, 'steamer', [-34, y, -38], E);
    nileBoat(b, 'cruise', [28, y, -40], E);
    // ---- on the bank
    donkey(b, [-2, bank, -7], 1.2);
    donkey(b, [0.6, bank, -7.8], 1.4, { panniers: true });
    camel(b, [4, bank, -7.4], 1.2, { load: true });
    camel(b, [8, bank, -7.6], 0.8, { kneeling: true, saddle: P.reliefRed });
    buffalo(b, [13, bank, -10.5], 0.8);
    buffalo(b, [21, -0.1, -6.8], 0.4, { lying: true });
    waterJars(b, [-10.5, bank, -8], 0, { kind: 'ballas' });
    tipTruck(b, [-19, bank, -8], E, { n: 2 });
    doumPalm(b, 9, [-22, bank, -14]);
    sycamoreFig(b, 9, [-13, bank, -17]);
    acacia(b, 7.5, [-1, bank, -15]);
    datePalm(b, 10, [8, bank, -16]);
    datePalm(b, 8, [10.5, bank, -13.6], { seed: 2 });
    tamarisk(b, 3.2, [17, bank, -13]);
    tamarisk(b, 2.4, [20, bank, -15], { seed: 3 });
    b.noCollide();
  },
};

/** The street: a khedivial plastered front, and a concrete frame filled with red brick. */
export const streetDemo: BuildingDef = {
  id: 'street-demo',
  name: 'Street fronts, 1890s and 2010 (kit demo)',
  style: 'Kit demonstration',
  date: '1890s and 2010',
  summary:
    'Two houses of one street. The older has a plastered front with a cornice, shutters and a timber balcony, in the manner that Italian and Greek builders brought in the 1800s. The newer is a concrete frame filled with red brick: only the front is finished, the sides are left bare because a neighbour may build against them, and steel bars stand up from the roof for the floor that a married son will want one day.',
  materials: ['rubble and brick under plaster', 'timber', 'reinforced concrete', 'hollow red brick'],
  lookFor: [],
  build(b) {
    // ---- the 1890s: European pieces already in the kit do the work
    b.group({ at: [-6.5, 0, 0] }, () => {
      const w = 10, d = 9, wall = P.khedivalOchre, trim = P.stuccoIvory;
      b.box(w, 8.6, d, wall);
      b.box(w + 0.1, 0.9, d + 0.1, P.cairoLimestone);
      b.box(w + 0.3, 0.25, d + 0.3, trim, { at: [0, 4.3, 0] });
      b.box(w + 0.7, 0.3, d + 0.7, trim, { at: [0, 8.5, 0] });
      b.box(w + 0.3, 0.25, d + 0.3, trim, { at: [0, 8.25, 0] });
      b.box(w, 0.8, 0.25, wall, { at: [0, 8.8, d / 2 - 0.12] });
      for (const x of [-3.6, -1.2, 1.2, 3.6]) {
        const z = d / 2;
        b.box(1.0, 1.9, 0.08, P.windowDark, { at: [x, 5.3, z], jitter: false });
        b.box(1.3, 0.16, 0.24, trim, { at: [x, 7.25, z] });
        b.sym((s) => b.box(0.5, 1.9, 0.06, P.shutterGreenNile, { at: [x + s * 0.78, 5.3, z + 0.04] }));
        if (x !== 1.2) b.archway(1.6, 2.9, trim, { at: [x, 0.9, z + 0.07], t: 0.1, open: 1.0, openH: 2.4, shape: 'round', back: P.windowDark });
      }
      b.archway(2, 3.6, trim, { at: [1.2, 0, d / 2 + 0.08], t: 0.12, open: 1.3, openH: 3, shape: 'round', back: P.doorTurquoise });
      // the timber balcony: a floor on brackets, posts, and a light roof
      b.box(4.4, 0.14, 1.3, P.oak, { at: [0, 4.5, d / 2 + 0.65] });
      for (const x of [-2.1, 0, 2.1]) {
        b.beam([x, 3.7, d / 2 + 0.05], [x, 4.5, d / 2 + 1.1], 0.1, 0.12, P.oak);
        b.box(0.1, 3.1, 0.1, P.shutterGreenNile, { at: [x, 4.6, d / 2 + 1.2] });
      }
      b.lattice(4.3, 0.95, P.shutterGreenNile, { at: [0, 4.64, d / 2 + 1.2], pattern: 'bars', backing: null });
      b.box(4.6, 0.1, 1.5, P.shutterGreenNile, { at: [0, 7.7, d / 2 + 0.7] });
    });
    // ---- 2010: a frame of columns and slabs, the panels between them brick, the front rendered
    b.group({ at: [5, 0, 0] }, () => {
      const w = 9, d = 9, fh = 3.1, floors = 4, conc = P.concreteRaw, xs = [-w / 2 + 0.2, 0, w / 2 - 0.2], zs = [-d / 2 + 0.2, 0, d / 2 - 0.2];
      for (let f = 0; f < floors; f++) {
        const y = f * fh;
        b.box(w - 0.12, fh - 0.3, d - 0.12, P.redBrickInfill, { at: [0, y, 0] });
        b.box(w, 0.3, d, conc, { at: [0, y + fh - 0.3, 0] });
        for (const x of xs) for (const z of zs) if ((x !== 0 || z !== 0) && !(x === 0 && z > 0 && f < floors - 1)) b.box(0.4, fh - 0.3, 0.4, conc, { at: [x, y, z] });
        const lit = f < floors - 1;
        if (lit) b.box(w - 0.8, fh - 0.3, 0.1, f === 0 ? P.tileWhite : P.distemperPink, { at: [0, y, d / 2 - 0.05] }); // render hides the middle column
        if (f > 0) for (const x of [-2.3, 2.3]) {
          if (lit) {
            b.box(1.5, 1.5, 0.08, P.windowDark, { at: [x, y + 0.9, d / 2 + 0.02], jitter: false });
            b.box(2.8, 0.14, 1.1, conc, { at: [x, y - 0.14, d / 2 + 0.5] });
            b.box(2.8, 0.95, 0.12, P.distemperPink, { at: [x, y, d / 2 + 1.0] });
            b.sym((s) => b.box(0.12, 0.95, 1.0, P.distemperPink, { at: [x + s * 1.34, y, d / 2 + 0.5] }));
          } else b.box(1.4, 1.4, 0.1, P.black, { at: [x, y + 0.9, d / 2 - 0.05], glow: false }); // not yet glazed
        } else {
          b.box(2.8, 2.5, 0.12, P.shutterGreen, { at: [-2.3, 0, d / 2 + 0.02] });
          b.box(1.2, 2.3, 0.12, P.iron, { at: [2.3, 0, d / 2 + 0.02] });
        }
      }
      // the roof: columns begun, their bars standing up, tanks and dishes
      const top = floors * fh;
      for (const x of xs) for (const z of zs) {
        b.box(0.4, 0.7, 0.4, conc, { at: [x, top, z] });
        for (const e of [-0.12, 0.12]) b.box(0.03, 1.1, 0.03, P.rust, { at: [x + e, top + 0.7, z + e], jitter: false });
      }
      roofTank(b, [-2.4, top, -2.6], { color: P.cladBlue });
      roofTank(b, [-0.9, top, -3], { stand: 0.3 });
      for (const [x, z, a] of [[2.4, 1.6, 0.6], [3.3, -1.6, 0.6], [-3, 2.4, 0.7]]) satelliteDish(b, [x, top, z], a);
    });
    tukTuk(b, [2.4, 0, 9.4], Math.PI / 2 - 0.1);
    car(b, 'modern', P.white, [-5, 0, 9.8], Math.PI / 2);
    utilityPole(b, 'concrete', [-0.7, 0, 7], 0);
    b.noCollide();
  },
};
