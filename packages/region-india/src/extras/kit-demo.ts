import {
  P, ashokanPillar, autoRickshaw, banyan, bullockCart, charpoy, cow, cycleRickshaw, datePalm, ghatRun, handPump, kosMinar, linspace, mix, neem, roofTank, templeFlag, tint, tonga,
  type Builder, type BuildingDef, type IndianArch,
} from '@ah/kit';

/**
 * Small demonstrations of the Indian kit methods (see docs/BUILDING_GUIDE.md, "Indian domes, towers
 * and details"). They are test pieces, not buildings of the town: read sandstone-pavilion.ts first.
 */

/** The domes on their drums, the four kinds of minaret and the arch shapes. */
export const domeFormsDemo: BuildingDef = {
  id: 'dome-forms-demo',
  name: 'Domes, minarets and arches (kit demo)',
  style: 'Kit demonstration',
  date: 'various',
  summary:
    'The profiles of `b.indoDome` side by side: the stupa’s hemisphere with its railed box and parasols, the low dome of the Tughluqs, the pointed dome of the Lodis on an eight-sided drum with a tile band, the bulb of Shah Jahan’s time and the fuller, ribbed bulb of the 1700s. Behind them the four forms of `b.minaret`, and in front a wall for each arch shape and four `b.arcade`s. Not a building.',
  materials: ['brick', 'lime plaster', 'red sandstone', 'marble', 'glazed tile'],
  lookFor: [],
  build(b) {
    // ---- domes, each on a block of wall
    const z = 0;
    const base = (x: number, w: number, h: number, c: number) => b.box(w, h, w, c, { at: [x, 0, z] });
    base(-24, 8.4, 1.0, P.kushanBrick);
    b.indoDome(4, P.kushanBrick, { at: [-24, 1, z], profile: 'hemisphere', drum: { h: 0.9, r: 4.3 }, finial: 'harmika', parasols: 3, finialColor: P.buffSandstone });
    base(-13.4, 8, 3, P.limewashOld);
    b.indoDome(3.6, P.chunam, { at: [-13.4, 3, z], profile: 'shallow', drum: { h: 0.5, sides: 8 }, finial: 'kalash', finialColor: P.sikriRed });
    base(-3.4, 7.6, 3, P.rubble);
    b.indoDome(3.2, P.limewashOld, { at: [-3.4, 3, z], profile: 'pointed', drum: { h: 1.5, sides: 8, color: P.rubble }, band: P.glazeBlue, band2: P.glazeTileYellow, lotus: P.sikriRed, finialColor: P.sikriRed });
    base(6.6, 7.6, 3, P.sikriRed);
    b.indoDome(2.9, P.makrana, { at: [6.6, 3, z], profile: 'bulb', swell: 0.12, drum: { h: 1.5 }, finial: 'lotus-spike' });
    base(16.8, 7.6, 3, P.chunam);
    b.indoDome(2.6, P.chunam, { at: [16.8, 3, z], profile: 'bulb', swell: 0.24, rise: 1.65, ribs: 20, drum: { h: 1.2, sides: 8 }, finial: 'lotus-spike' });
    // ---- minarets behind
    b.minaret(2.2, 18, P.sikriRed, { at: [-19, 0, -11], form: 'tapered', bands: P.buffSandstone });
    b.minaret(1.3, 8.5, P.limewashOld, { at: [-9, 0, -11], form: 'turret' });
    b.minaret(1.15, 17, P.sikriRed, { at: [1.5, 0, -11], form: 'mughal', bands: P.makranaAged, capColor: P.makrana });
    b.minaret(0.75, 18, P.white, { at: [11.5, 0, -11], form: 'modern', bands: P.islamicGreen, capColor: P.islamicGreen, speakers: true });
    // ---- one wall for each arch
    const shapes: IndianArch[] = ['corbel', 'pointed', 'ogee', 'four-centred', 'cusped', 'round', 'segmental'];
    const stone = [P.buffSandstone, P.rubble, P.limewashOld, P.sikriRed, P.makranaAged, P.pwdYellow, P.rajBrick];
    shapes.forEach((shape, i) => {
      b.archway(3.6, 3.8, stone[i], {
        at: [-21.6 + i * 6.4, 0, 9], shape, t: 0.7, open: 2.2, openH: 3.0, back: P.windowDark,
        frame: i === 1 || i === 2 || i === 3 || i === 4, spandrel: i === 3 ? tint(P.sikriRed, 0.05) : undefined,
        boss: i === 2 || i === 3 ? P.makrana : undefined, surround: i === 4 ? P.makrana : undefined,
      });
    });
    // ---- arcades with each kind of pier
    b.arcade(12, 3.6, 4, P.limewashOld, { at: [-19, 0, 16], shape: 'pointed', t: 0.6 });
    b.arcade(11, 3.6, 3, P.sikriRed, { at: [-6, 0, 16], shape: 'four-centred', piers: 'coupled', t: 0.6, frame: true });
    b.arcade(12, 3.6, 4, P.makrana, { at: [7.5, 0, 16], shape: 'cusped', piers: 'baluster', t: 0.5, frame: true, spandrel: P.makranaAged });
    b.arcade(9, 3.6, 3, P.pwdYellow, { at: [20, 0, 16], shape: 'round', piers: 'round', t: 0.5, pierColor: P.white });
    b.noCollide();
  },
};

/** A brick stupa in its railing. */
export const stupaDemo: BuildingDef = {
  id: 'stupa-demo',
  name: 'Stupa and railing (kit demo)',
  style: 'Kit demonstration',
  date: 'in the manner of 100 BC to AD 100',
  summary: 'A hemispherical brick stupa on a low drum (`b.indoDome` with `harmika`), a ring `b.vedika` open to the four directions with a `b.torana` at each, one of them in timber, and an `ashokanPillar`. A test piece, not a building of the town.',
  materials: ['large baked brick', 'lime plaster', 'red sandstone'],
  lookFor: [],
  build(b) {
    const R = 7, ring = 10.6, gap = 2.5;
    b.cyl(ring + 0.8, 0.06, P.dungFloor, { segs: 40 });
    b.indoDome(R, P.limewashOld, { profile: 'hemisphere', rise: 0.95, drum: { h: 1.4, r: R + 0.9, color: P.kushanBrick }, finial: 'harmika', parasols: 3, finialColor: P.mathuraSpotted });
    // the processional path on the drum has its own low railing
    b.vedika(0, 0.9, P.mathuraSpotted, { at: [0, 1.4, 0], radius: R + 0.7, spacing: 1.25 });
    b.vedika(0, 2.0, P.mathuraSpotted, { radius: ring, gaps: [0, 1, 2, 3].map((k) => (k * Math.PI) / 2), gapW: gap, medallions: tint(P.mathuraSpotted, 0.07) });
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2;
      const at: [number, number, number] = [Math.sin(a) * (ring + 1), 0, Math.cos(a) * (ring + 1)];
      b.torana(gap + 0.35, 6.4, k === 2 ? P.oakSilver : P.mathuraSpotted, { at, facing: a, timber: k === 2, relief: k === 2 ? undefined : tint(P.mathuraSpotted, 0.07) });
    }
    ashokanPillar(b, 11, [8.5, 0, 16.5], {});
    b.noCollide();
  },
};

/** A towered temple beside a flat-roofed one. */
export const templeDemo: BuildingDef = {
  id: 'temple-demo',
  name: 'Nagara shrine and Gupta cell (kit demo)',
  style: 'Kit demonstration',
  date: 'about 450 and about 850',
  summary: 'A small Nagara shrine: a square sanctum on a moulded base under a curved `latina` spire with its ribbed cushion and pot (`b.shikhara` with `wall`), and a pillared porch under a stepped `phamsana` roof. Beside it a flat-roofed cell with a porch, in the manner of the first stone temples; behind, a later tower with leaning half-spires and a smooth modern one. A test piece, not a building of the town.',
  materials: ['buff sandstone', 'white concrete'],
  lookFor: [],
  build(b) {
    const s = P.buffSandstone;
    // ---- the platform and the towered shrine
    const base = 1.1, W = 4.6, wall = 3.4;
    b.terrace(9, 14, base, tint(s, -0.03), { at: [0, 0, 1.2], profile: 'sumeru', stairs: [{ side: '+z', w: 2.6 }], top: tint(s, 0.03) });
    b.group({ at: [0, base, -1.4] }, () => {
      b.shikhara(W, 9.2, s, { ratha: 2, wall: { h: wall }, antefix: true });
      // the porch: two pairs of pillars, beams, and a stepped roof on a slab
      const pz = 4.6, pw = 3.6, pd = 3.4, ph = 2.75;
      b.bracketPillar(0.36, ph, s, { xs: [-pw / 2 + 0.25, pw / 2 - 0.25], zs: [pz - pd / 2 + 0.25, pz + pd / 2 - 0.25], section: 'mixed' });
      b.box(pw + 0.1, 0.35, pd + 0.1, s, { at: [0, ph, pz] });
      b.shikhara(pw + 0.5, 2.7, s, { form: 'phamsana', d: pd + 0.5, at: [0, ph + 0.35, pz] });
      // the doorway, its frame in stepped bands
      b.archway(2.3, 2.7, tint(s, 0.03), { at: [0, 0, W / 2 + 0.55], shape: 'flat', open: 1.0, openH: 2.05, t: 0.6, back: P.windowDark, frame: true });
    });
    templeFlag(b, 3.2, [0.35, base + wall + 7.6, -1.4], {});
    // ---- the flat-roofed Gupta cell needs no special method: a box, a slab, four pillars
    const g = mix(P.buffSandstone, P.sikriRed, 0.25);
    b.group({ at: [-11, 0, 0] }, () => {
      b.terrace(5.4, 8, 0.7, g, { at: [0, 0, 1], stairs: [{ side: '+z', w: 2 }] });
      b.box(3.8, 3.0, 3.8, g, { at: [0, 0.7, -0.8] });
      b.box(4.2, 0.4, 4.2, tint(g, 0.03), { at: [0, 3.7, -0.8] });
      b.bracketPillar(0.36, 2.55, g, { at: [0, 0.7, 3.2], xs: [-1.6, -0.62, 0.62, 1.6], section: 'mixed', capH: 0.5 });
      b.box(4.0, 0.3, 0.5, g, { at: [0, 3.25, 3.2] });
      b.box(4.3, 0.28, 3.0, tint(g, 0.03), { at: [0, 3.55, 2.35] });
      b.archway(1.7, 2.4, tint(g, 0.03), { at: [0, 0.7, 1.15], shape: 'flat', open: 0.9, openH: 1.95, t: 0.24, back: P.windowDark, frame: true });
    });
    // ---- richer and later towers
    b.group({ at: [11, 0, -1] }, () => {
      b.box(5.6, 0.8, 5.6, P.sikriRed);
      b.shikhara(4.4, 9, P.sikriRed, { at: [0, 0.8, 0], ratha: 2, shekhari: 1, wall: 3, finialColor: P.kalashGold });
    });
    b.group({ at: [20, 0, -1] }, () => {
      b.box(5.6, 0.8, 5.6, P.makrana);
      b.shikhara(4.2, 8, P.makrana, { at: [0, 0.8, 0], smooth: true, wall: 3.2, finialColor: P.kalashGold, amalaka: P.kalashGold });
    });
    b.noCollide();
  },
};

/** A three-domed mosque with a tank in its court. */
export const mosqueDemo: BuildingDef = {
  id: 'mosque-demo',
  name: 'Three-domed mosque (kit demo)',
  style: 'Kit demonstration',
  date: 'in the manner of about 1650',
  summary: 'A prayer hall with a central `b.pishtaq`, two cusped arches on each side, three bulbous domes, a row of merlons, two minarets, and a tank for washing in the court (`b.tank`). A test piece, not a building of the town.',
  materials: ['red sandstone', 'white marble', 'gilt copper'],
  lookFor: [],
  build(b) {
    const red = P.sikriRed, white = P.makrana;
    const W = 20, D = 7, H = 5.6, z = -9, p = 0.6;
    b.terrace(W + 5, 30, p, tint(red, -0.02), { at: [0, 0, 1.5], stairs: [{ side: '+z', w: 5 }], top: tint(P.sikriRed, 0.07) });
    b.group({ at: [0, p, z] }, () => {
      // the hall: back and end walls, and an arcade either side of the portal
      b.box(W, H, 0.7, red, { at: [0, 0, -D / 2 + 0.35] });
      b.sym((s) => b.box(0.7, H, D - 0.7, red, { at: [s * (W / 2 - 0.35), 0, 0.35] }));
      const pw = 6.4, wing = (W - pw) / 2;
      // the arches are open: a dark tint of the wall behind them, since a window colour would light up at night
      b.sym((s) => b.arcade(wing, H, 2, red, { at: [s * (pw / 2 + wing / 2), 0, D / 2 - 0.35], t: 0.7, shape: 'cusped', openH: 3.9, back: tint(red, -0.24), frame: true, spandrel: tint(red, 0.05), boss: white }));
      b.box(W, 0.3, D, red, { at: [0, H, 0] });
      b.sym((s) => b.chhajja(wing, 0.9, tint(red, 0.03), { at: [s * (pw / 2 + wing / 2), H - 0.35, D / 2], spacing: 0.85 }));
      b.kangura(W, 0.7, red, { at: [0, H + 0.3, 0], d: D });
      // set forward, so that its deep niche ends in front of the wall of the hall
      b.pishtaq(pw, 8.4, 3, red, { at: [0, 0, D / 2 + 0.45], shape: 'cusped', band: white, bandMarks: P.slate, spandrel: tint(red, 0.05), boss: white, surround: white, shafts: true, kangura: true, inside: white });
      b.indoDome(2.5, white, { at: [0, H + 0.3, -0.6], profile: 'bulb', swell: 0.14, drum: { h: 2.1, color: red }, band: white });
      b.sym((s) => b.indoDome(1.9, white, { at: [s * 6.3, H + 0.3, -0.4], profile: 'bulb', swell: 0.14, drum: { h: 1.2, color: red }, band: white }));
      b.sym((s) => b.minaret(0.85, 15.5, red, { at: [s * (W / 2 + 0.7), 0, D / 2 - 0.4], bands: white, capColor: white }));
    });
    b.group({ at: [0, p, 6] }, () => {
      // a raised tank for washing: on a plinth there is no ground to dig, so it is walls and a sheet of water
      b.sym((s) => b.box(6, 0.55, 0.35, white, { at: [0, 0, s * 2.3] }));
      b.sym((s) => b.box(0.35, 0.55, 4.25, white, { at: [s * 2.82, 0, 0] }));
      b.box(5.4, 0.03, 4.3, P.water, { at: [0, 0.4, 0], mat: 'glass', jitter: false });
    });
    b.noCollide();
  },
};

/** Steps down to water, three ways. */
export const ghatDemo: BuildingDef = {
  id: 'ghat-demo',
  name: 'River ghat, tank and stepwell (kit demo)',
  style: 'Kit demonstration',
  date: 'various',
  summary: 'Three ways down to water: a `b.ghatSteps` on a river bank with two eight-sided bastions and a kiosk; a square `b.tank` stepped on four sides with bastions at its corners; and one long flight between walls (`walls`) leading to a well shaft. A test piece, not a building of the town.',
  materials: ['red sandstone', 'brick', 'lime plaster'],
  lookFor: [],
  build(b) {
    // ---- the ghat: it digs its own bank and draws the strip of river before it
    const drop = 2.6, o = { every: 6, landing: 1.8, burjAt: 0.55 };
    b.ghatSteps(20, drop, { at: [-16, 0, 6], ...o, burj: [-7.5, 7.5], burjR: 2.3, parapet: P.ghatStone, dig: true, sheet: 7 });
    b.chhatri(2.6, 3.9, P.sikriRed, { at: [-16 + 7.5, 0, 6 + ghatRun(drop, o) * 0.55], sides: 8, domeColor: P.chunam });
    // ---- a tank stepped on four sides
    b.tank(13, 13, 3.2, { at: [-14, 0, -11], burjR: 1.5, water: 2.0 });
    b.sym((s) => b.chhatri(1.8, 3.1, P.buffSandstone, { at: [-14 + s * 5.98, 0.16, -11 - 5.98] }));
    // ---- a stepwell: a long steep flight between walls to a round well under its end wall
    const deep = 5.6, st = { riser: 0.22, tread: 0.3, every: 9, landing: 1.4 };
    const run = ghatRun(deep, st);
    b.group({ at: [12, 0, 6], rotY: Math.PI }, () => {
      b.ghatSteps(3.6, deep, { ...st, color: P.sikriRed, walls: { t: 0.7, h: 0.7 }, dig: true, sheet: 4.4, water: 4.9 });
      // the shaft beyond the flight: side walls, an end wall with an arched gallery, a bridge between
      const z0 = run, z1 = run + 4.4;
      b.sym((s) => b.box(0.7, deep + 1.2, z1 - z0, P.sikriRed, { at: [s * 2.15, -deep - 0.5, (z0 + z1) / 2] }));
      b.archway(3.6, deep + 0.7, P.sikriRed, { at: [0, -deep, z1 - 0.3], facing: '-z', t: 0.5, open: 2.2, openH: 4.4, shape: 'pointed', blind: tint(P.sikriRed, -0.08), frame: true });
      b.box(5.0, 1.2 + deep, 0.5, P.sikriRed, { at: [0, -deep - 0.5, z1 + 0.2] });
      b.archway(3.6, 3.4, P.sikriRed, { at: [0, -2.7, z0 - 1], t: 0.9, open: 2.4, openH: 2.7, shape: 'pointed', both: true, frame: true });
    });
    b.noCollide();
  },
};

/** An old house front, a concrete one, and a street full of things. */
export const streetDemo: BuildingDef = {
  id: 'street-demo',
  name: 'House fronts and street things (kit demo)',
  style: 'Kit demonstration',
  date: 'house of about 1790, concrete of about 1975',
  summary: 'A carved stone house front with a projecting window (`b.jharokha`), a stone eave (`b.chhajja`), an arched door surround and a platform to sit on; beside it a concrete front with a brick screen (`b.jali`), flat concrete eaves and a `roofTank`. In the street a `banyan` on its platform, `neem`, `datePalm`, `cow`, carts and rickshaws, a `handPump` and a `kosMinar`. A test piece, not a building of the town.',
  materials: ['lime-plastered brick', 'buff sandstone', 'reinforced concrete'],
  lookFor: [],
  build(b) {
    oldFront(b, -4.6);
    newFront(b, 4.6);
    // ---- the street
    b.box(46, 0.04, 9, P.dungFloor, { at: [2, 0, 7] });
    banyan(b, 11, [-17, 0, 4], { platform: 'round', platformColor: P.lakhauri });
    neem(b, 9, [14, 0, -3], { seed: 2 });
    datePalm(b, 8.5, [18.5, 0, -1], {});
    kosMinar(b, [23, 0, 1]);
    cow(b, [-8.5, 0.04, 5.5], 0.9, { color: 0xddd6c8 });
    cow(b, [-11.2, 0.04, 7.4], -1.2, { lying: true, color: 0xb48a66 });
    cycleRickshaw(b, [-3.4, 0.04, 6.0], Math.PI / 2 + 0.2);
    autoRickshaw(b, [1.6, 0.04, 6.4], Math.PI / 2 - 0.15);
    autoRickshaw(b, [5.4, 0.04, 6.0], Math.PI / 2, { color: P.islamicGreen });
    tonga(b, [9.8, 0.04, 9.0], Math.PI / 2, {});
    bullockCart(b, [17, 0.04, 8.4], Math.PI / 2, { load: P.wheatRipe });
    handPump(b, [9.6, 0, 3.6], 0.4);
    charpoy(b, [12.4, 0, 3.6], 0.3);
    b.noCollide();
  },
};

/** Two storeys of plastered brick with its openings and eave in carved stone, about 1790. */
function oldFront(b: Builder, x: number) {
  const W = 8.4, D = 7, h1 = 3.7, h2 = 3.3, H = h1 + h2;
  const wall = P.limewashOld, stone = P.buffSandstone;
  b.group({ at: [x, 0, 0] }, () => {
    b.box(W, H, D, wall, { at: [0, 0, -D / 2] });
    // the platform at the door (chabutra), its steps, and the carved surround
    b.box(W, 0.6, 1.2, stone, { at: [0, 0, 0.6] });
    b.stairs(1.6, 0.4, 0.6, 2, tint(stone, 0.03), { at: [0, 0, 1.5] });
    b.archway(2.6, 3.0, stone, { at: [0, 0.6, 0.08], shape: 'cusped', t: 0.24, open: 1.5, openH: 2.45, blind: P.doorGreen, frame: true, spandrel: tint(stone, 0.05), boss: tint(stone, -0.08) });
    for (const s of [-1, 1]) b.archway(1.3, 2.0, stone, { at: [s * 2.8, 1.1, 0.05], shape: 'cusped', t: 0.16, open: 0.85, openH: 1.65, blind: P.windowDark, frame: true });
    b.box(W + 0.1, 0.16, 0.16, stone, { at: [0, h1, 0.06] });
    // the projecting window over the door, and a pierced screen each side
    b.jharokha(2.5, 2.3, stone, { at: [0, h1 + 0.35, 0], finialColor: stone });
    for (const s of [-1, 1]) b.jali(1.2, 1.5, stone, { at: [s * 2.8, h1 + 0.75, 0], pattern: s > 0 ? 'star' : 'hex' });
    b.chhajja(W, 0.8, stone, { at: [0, H - 0.25, 0], bracketForm: 'strut', spacing: 1.05, bracketH: 0.75 });
    b.kangura(W, 0.55, wall, { at: [0, H, -D / 2], d: D, form: 'rounded' });
  });
}

/** Three storeys of concrete frame and brick, about 1975. */
function newFront(b: Builder, x: number) {
  const W = 8, D = 8, h = 3.1;
  b.group({ at: [x, 0, 0] }, () => {
    b.box(W, h * 3, D, P.distemperGreen, { at: [0, 0, -D / 2] });
    // frame, slabs and the stair tower behind its brick screen
    for (const px of [-W / 2 + 0.15, 1.2, W / 2 - 0.15]) b.box(0.3, h * 3, 0.24, P.rccGrey, { at: [px, 0, 0.02] });
    for (let i = 1; i <= 3; i++) b.box(W + 0.1, 0.24, 0.3, P.rccGrey, { at: [0, h * i - 0.24, 0.02] });
    b.jali(2.2, h * 3 - 1.4, P.rajBrick, { at: [2.55, 0.9, 0.02], pattern: 'brick' });
    for (let i = 0; i < 3; i++) {
      for (const px of [-2.7, -0.4]) {
        if (i === 0 && px > -1) continue;
        b.window(1.2, 1.25, { at: [px, h * i + 1.0, 0], frame: P.doorGreen, bars: [3, 1] });
        b.chhajja(1.6, 0.5, P.rccGrey, { at: [px, h * i + 2.4, 0], concrete: true });
      }
    }
    b.panel(1.1, 2.15, P.doorGreen, { at: [-0.4, 0.05, 0] });
    b.chhajja(1.9, 0.9, P.rccGrey, { at: [-0.4, 2.45, 0], concrete: true });
    b.box(W, 0.8, 0.12, P.distemperGreen, { at: [0, h * 3, -0.06] });
    b.sym((s) => b.box(0.12, 0.8, D, P.distemperGreen, { at: [s * (W / 2 - 0.06), h * 3, -D / 2] }));
    for (const px of linspace(3, -W / 2 + 0.3, 1.0)) b.box(0.05, 0.9, 0.05, P.rust, { at: [px, h * 3 + 0.8, -D + 0.6] });
    roofTank(b, [2.4, h * 3, -2], {});
    roofTank(b, [0.8, h * 3, -2.2], { r: 0.45 });
  });
}
