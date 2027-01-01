import { P, mix, neem, tint, type BuildingDef, type Builder } from '@ah/kit';
import { Q, SHADE, arches, bx, flag, flats, floors, oilLamp, parapet, plainArcade, solid, wall, type Rect } from './shared';

/*
 * A national school in a landowner's town house. The house (x -21 to 5, z -18 to 10) keeps its court; on
 * the right are the new brick workshop wing and the prayer ground; a drill yard and the lane in front.
 */
const HX0 = -21, HX1 = 5; // the house
const HB = -18, HF = 10;
const CX0 = -14.6, CX1 = -1.4; // its court
const CB = -10.4, CF = 3.2;
const MX = -8; // the middle of the house: gate, court and hall on one line
const PL = 0.45;
const G = 2.6; // depth of the verandas
const H1 = 4.1; // the side ranges, one storey
const F1 = 4.0, F2 = 3.7; // the front range, two

export const nationalSchool: BuildingDef = {
  id: 'national-school',
  name: 'National school',
  style: 'Old courtyard house with a new brick wing',
  date: '1909',
  summary:
    'A school outside the government’s system. The national education movement began in Bengal, where a council founded in 1906, during the protests at the partition of that province, opened schools and a college that took no government money, taught in Indian languages as well as English and gave crafts and science a place beside letters. ' +
    'Prem Mahavidyalaya at Vrindavan was founded on 24 May 1909 by a young landowner, Mahendra Pratap, who gave his own house for it and endowed it with villages. The building is an Indian one by choice as well as by economy: classes sit on the floor of a court and its verandas, prayers are said in the open air, and crafts are taught in the arcades. The school had its own printing press; the looms and the forge are assumed from other schools of the kind. ' +
    'Many of its teachers and students took part in the campaigns of the Indian National Congress and were jailed.',
  materials: ['old brick and lime plaster', 'buff sandstone arches and eaves', 'red brick (new wing)', 'timber workshop fittings'],
  modelledOn:
    'Prem Mahavidyalaya, Vrindavan, for its history. The gazetteers say that crafts were taught without naming them all, and the arrangement of house, wing and yard is a reconstruction of the type: no plan of the buildings of 1909 was found.',
  lookFor: [
    { label: 'Court used for classes', note: 'The house turned inward round a court long before it was a school. Its verandas now hold classes, pupils on mats and the teacher on a low seat.', at: [-10.5, 0.7, -5.2] },
    { label: 'Workshops in the arcades', note: 'The model puts looms on the left of the court, a carpenter’s bench and a printing press on the right. Only the press is recorded. The aim was that each pupil could live by his hands as well as by his letters.', at: [-15.2, 1.9, -3.4] },
    { label: 'Prayer ground', note: 'A platform round a tree, with mats laid before it. The whole school would have met here for prayers.', at: [12.6, 1.0, 12.0] },
    { label: 'Flagstaff and drill yard', note: 'Pupils drilled here as in any school of the time. The flag is shown plain, because what this school flew in 1909 is not recorded in the sources used.', at: [-15.7, 7.5, 15.1] },
    { label: 'New brick wing', note: 'Workshops for iron and wood, built in the cheap manner of the day: machine-made brick, round arches, a flat roof on iron joists.', at: [13.8, 3.6, -6] },
  ],
  revisions: [
    { year: 1932, note: 'In 1932, during the civil disobedience campaign, the government closed the school and confiscated its property, according to the district gazetteer; other accounts say the attempts to close it failed. The boards and the notice shown here are imagined.' },
    { year: 1938, note: 'The school began again in 1938, when a Congress ministry elected under the new constitution was in office in the province. In that year its engineering section moved to Mathura, where it grew into a polytechnic; other work went on here.' },
  ],
  build(b) {
    const old = b.pick([P.limewashOld, tint(P.limewashOld, 0.03), mix(P.limewashOld, P.ochreWash, 0.25)]);
    const wash = tint(old, 0.05), stone = P.buffSandstone, brick = mix(P.rajBrick, P.brickBuff, 0.14);
    const inner = mix(wash, P.limewash, 0.4), roof = P.dungFloor;

    // ---- the ground: beaten earth, and the paved court
    floors(b, [[-21.6, 21.6, HF, 19.4], [HX1, 21.6, HB - 1, HF]], 0.03, P.riverSand);
    floors(b, [[CX0, CX1, CB, CF]], 0.06, P.ghatStone);
    bx(b, HX0 - 0.1, CX0, 0, PL, HB, HF - 0.1, stone);
    bx(b, CX1, HX1 + 0.1, 0, PL, HB, HF - 0.1, stone);
    bx(b, CX0, CX1, 0, PL, HB, CB, stone);
    b.deck(HX1 - HX0, CB - HB, PL, { at: [MX, 0, (HB + CB) / 2] });

    // ---- the side ranges: rooms at the back, a veranda of cusped arches to the court
    b.sym((s) => {
      const xc = s > 0 ? CX1 : CX0, xo = s > 0 ? HX1 : HX0, xi = xc + s * G;
      const len = CF - CB, zc = (CF + CB) / 2, f = s > 0 ? '-x' : '+x';
      solid(b, Math.min(xi, xo), Math.max(xi, xo), PL, H1, CB, CF, old);
      plainArcade(b, len, H1 - PL, 4, inner, { at: [xc + s * 0.2, PL, zc], facing: f, t: 0.4, head: 'cusped', open: 2.45, openH: 3.05 });
      b.chhajja(len, 0.75, stone, { at: [xc, H1 - 0.02, zc], facing: f, spacing: len / 8, bracketH: 0.4, drop: 0.22 });
      bx(b, Math.min(xc, xo), Math.max(xc, xo), H1 - 0.02, H1 + 0.22, CB, CF, wash);
      floors(b, [[Math.min(xc, xo) + 0.2, Math.max(xc, xo) - 0.2, CB, CF]], H1 + 0.24, roof);
      bx(b, Math.min(xc, xc + s * 0.25), Math.max(xc, xc + s * 0.25), H1 + 0.22, H1 + 0.85, CB, CF, wash);
      bx(b, Math.min(xo, xo - s * 0.25), Math.max(xo, xo - s * 0.25), H1 + 0.22, H1 + 1.15, CB, CF, old);
      arches(b, [-5, -1.7, 1.7, 5].map((u): Rect => [u, PL, 1.1, 2.3]), 'pointed', P.shutterGreen, [xi, 0, zc], f, 0.03);
      // the outer walls: small high windows on the neighbour's side
      flats(b, [-9, -3, 3, 9].map((u): Rect => [u, 2.5, 0.8, 0.9]), SHADE, [xo, 0, (HB + HF) / 2], s > 0 ? '+x' : '-x', 0.03);
    });

    backHall(b, old, wash, stone, inner, roof);
    frontRange(b, old, wash, stone, roof);
    brickWing(b, brick, stone);

    // ---- the yard walls and the gate on the lane
    wall(b, -21.4, 19.4, MX - 2, 19.4, 1.7, 0.35, brick, stone);
    wall(b, MX + 2, 19.4, 21.4, 19.4, 1.7, 0.35, brick, stone);
    wall(b, 21.4, 4.4, 21.4, 19.2, 1.7, 0.35, brick, stone);
    wall(b, -21.4, HF, -21.4, 19.2, 1.7, 0.35, brick, stone);
    wall(b, HX1, HB + 0.2, 13.9, HB + 0.2, 1.9, 0.35, brick, stone);
    b.sym((s) => {
      b.box(0.8, 2.9, 0.8, wash, { at: [MX + s * 2.1, 0, 19.4] });
      b.box(1.05, 0.18, 1.05, stone, { at: [MX + s * 2.1, 2.9, 19.4] });
      b.cone(0.45, 0.5, wash, { at: [MX + s * 2.1, 3.08, 19.4], segs: 8 });
    });

    // ---- the prayer ground: a platform round a neem, and a paved square before it
    b.cyl(2.5, 0.55, brick, { at: [14.6, 0, 11.5], segs: 12 });
    b.cyl(2.65, 0.12, stone, { at: [14.6, 0.55, 11.5], segs: 12 });
    b.collider(4.4, 4.4, { at: [14.6, 0, 11.5] });
    neem(b, 11, [14.6, 0.5, 11.5], { seed: 6 });
    floors(b, [[4.6, 11.4, 7.6, 15.6]], 0.05, tint(P.lakhauri, 0.12));

    // a well in the side yard, and wash-stones
    b.cyl(1.5, 0.2, stone, { at: [9.4, 0, -14.6], segs: 12 });
    b.lathe([[1.05, 0.2], [1.05, 0.95], [0.78, 0.95], [0.78, 0.25]], brick, { at: [9.4, 0, -14.6], segs: 12 });
    b.cyl(0.78, 0.03, 0x2e3a3a, { at: [9.4, 0.35, -14.6], segs: 12, ...Q });
    b.sym((s) => b.box(0.18, 2.1, 0.18, P.oak, { at: [9.4 + s * 0.95, 0.2, -14.6] }));
    b.box(2.3, 0.14, 0.14, P.oak, { at: [9.4, 2.2, -14.6] });
    b.collider(2.2, 2.2, { at: [9.4, 0, -14.6] });
    b.cyl(0.09, 7.9, P.bark, { at: [-16.4, 0, 15], rTop: 0.05, segs: 6, ...Q });

    // ---- last, what the years 1932 and 1938 change
    const sealed = b.since(1932) && !b.since(1938);
    if (sealed) {
      // boards across the gate and the wing, a notice on a post
      for (const y of [1.0, 2.0]) b.beam([MX - 1.7, y, 19.55], [MX + 1.7, y + 0.35, 19.55], 0.08, 0.26, P.pine, Q);
      b.box(3.5, 2.5, 0.12, P.oakDark, { at: [MX, 0, 19.35], ...Q });
      b.box(1.5, 1.1, 0.08, P.white, { at: [MX - 4.2, 1.5, 19.68], ...Q });
      flats(b, [[0, 2.25, 1.0, 0.13], [0, 2.02, 1.2, 0.06], [0, 1.88, 1.2, 0.06], [-0.1, 1.74, 1.0, 0.06], [0.3, 1.58, 0.4, 0.08]], P.black, [MX - 4.2, 0, 19.72], '+z', 0.02);
      for (const z of [-15.2, -9.7, -4.2, 1.3]) b.beam([13.8, 1.0, z - 1.3], [13.8, 1.9, z + 1.3], 0.08, 0.24, P.pine, Q);
    } else {
      b.sym((s) => b.box(0.1, 2.4, 1.6, P.oakDark, { at: [MX + s * 1.72, 0.05, 18.5], ...Q }));
      flag(b, [-16.4, 0, 15], 7.9, [P.white], { pole: P.bark });
      workshops(b);
      b.loose(() => {
        for (const [x, z] of [[-11.8, -5.6], [-8, -5.6], [-4.2, -5.6], [-11.8, -3.6], [-8, -3.6], [-4.2, -3.6]] as const) b.box(2.8, 0.03, 1.0, P.rushMat, { at: [x, 0.065, z], ...Q });
        b.box(1.0, 0.35, 0.8, P.oak, { at: [-8, 0.06, -8.1], ...Q });
      });
      b.loose(() => {
        for (const z of [8.8, 10.6, 12.4, 14.2]) b.box(5.6, 0.03, 0.8, tint(P.rushMat, 0.04), { at: [8, 0.055, z], ...Q });
      });
      // drill yard: a pair of parallel bars, a climbing pole
      for (const z of [12.6, 13.4]) {
        b.beam([-2.6, 1.3, z], [1.0, 1.3, z], 0.07, 0.07, P.pine, Q);
        for (const x of [-2.3, 0.7]) b.box(0.09, 1.3, 0.09, P.bark, { at: [x, 0, z], ...Q });
      }
      // oil and kerosene: a lamp at the gate, one in the hall, one over the press
      oilLamp(b, [MX + 1.6, 2.5, HF + 0.45], 3.4);
      oilLamp(b, [MX, 2.6, HB + G + 2.4], 3.2, PL);
      oilLamp(b, [CX1 + G - 0.15, 2.2, 0.4], 2.6, PL);
      if (b.since(1938)) {
        // a new board over the gate, without its lettering
        b.box(5.0, 0.8, 0.1, P.doorBlue, { at: [MX, 3.15, 19.4], ...Q });
        flats(b, [[0, 3.42, 3.6, 0.24]], P.white, [MX, 0, 19.45], '+z', 0.02);
      }
    }
  },
};

/** The hall across the back: five cusped arches to the court, a map and a blackboard on its wall. */
function backHall(b: Builder, old: number, wash: number, stone: number, inner: number, roof: number) {
  const h = 5.2, w = HX1 - HX0, zi = HB + 3.9;
  solid(b, HX0, HX1, PL, h, HB, zi, old);
  b.sym((s) => solid(b, s > 0 ? CX1 : HX0, s > 0 ? HX1 : CX0, PL, h, zi, CB, old));
  plainArcade(b, CX1 - CX0, h - PL, 5, inner, { at: [MX, PL, CB - 0.25], t: 0.5, head: 'cusped', open: 2.0, openH: 3.7 });
  b.chhajja(CX1 - CX0, 0.85, stone, { at: [MX, h - 0.02, CB], spacing: 1.32, bracketH: 0.45, drop: 0.25 });
  bx(b, CX0, CX1, h - 0.05, h + 0.2, HB, CB, wash);
  floors(b, [[HX0 + 0.25, HX1 - 0.25, HB + 0.25, CB - 0.25]], h + 0.22, roof);
  parapet(b, HX0, HX1, HB, CB, h, 0.95, wash);
  // the map: sea, and the outline of the peninsula as one plain shape; the blackboard beside it
  flats(b, [[0, PL + 1.0, 2.6, 2.2]], P.distemperBlue, [MX, 0, zi], '+z', 0.04);
  b.extrude([[-1.0, 1.9], [-0.35, 2.15], [0.3, 1.8], [1.05, 1.75], [0.7, 1.4], [0.35, 1.05], [0.05, 0.35], [-0.1, 0.2], [-0.35, 0.9], [-0.6, 1.25]], 0.02, P.ochreWash, { at: [MX, PL + 1.0, zi + 0.06], ...Q });
  flats(b, [[-4.6, PL + 1.0, 2.2, 1.3]], P.black, [MX, 0, zi], '+z', 0.05);
  arches(b, [[4.6, PL, 1.2, 2.4]], 'pointed', P.shutterGreen, [MX, 0, zi], '+z', 0.03);
  // the back of the house, toward the river: shuttered windows and a small door
  arches(b, [-9, -4.5, 4.5, 9].map((u): Rect => [u, 1.7, 1.3, 2.3]), 'pointed', P.shutterGreen, [MX, 0, HB], '-z', 0.03);
  arches(b, [[0, 0.05, 1.5, 2.6]], 'pointed', P.oakDark, [MX, 0, HB], '-z', 0.04);
}

/** The front of the old house: two storeys, an arched gate, a balcony over it, a carved eave. */
function frontRange(b: Builder, old: number, wash: number, stone: number, roof: number) {
  const top = F1 + F2, z1 = HF, zc = (CF + z1) / 2, w = HX1 - HX0;
  b.sym((s) => solid(b, s > 0 ? MX + 1.5 : HX0, s > 0 ? HX1 : MX - 1.5, 0, top, CF, z1, old));
  bx(b, MX - 1.5, MX + 1.5, 3.5, top, CF, z1, old);
  for (const f of ['+z', '-z'] as const) b.archway(4.2, 4.2, stone, { at: [MX, 0, f === '+z' ? z1 + 0.12 : CF - 0.12], facing: f, t: 0.26, shape: 'cusped', cusps: 9, open: 2.5, openH: 3.4, frame: true });
  floors(b, [[MX - 1.5, MX + 1.5, CF, z1]], 0.07, P.ghatStone);
  bx(b, HX0 - 0.06, HX1 + 0.06, F1 - 0.1, F1 + 0.15, z1 - 0.3, z1 + 0.1, stone);
  // shuttered windows between stone pilasters, front and court side
  const us = [-10.4, -6.6, 6.6, 10.4];
  for (const [z, f, sgn] of [[z1, '+z', 1], [CF, '-z', -1]] as const) {
    const list = f === '+z' ? us : [-4.6, 4.6];
    for (const y of [1.1, F1 + 0.7]) {
      arches(b, list.map((u): Rect => [u * sgn, y - 0.12, 1.75, 2.45]), 'pointed', stone, [MX, 0, z], f, 0.03);
      arches(b, list.map((u): Rect => [u * sgn, y, 1.3, 2.1]), 'pointed', P.shutterGreen, [MX, 0, z], f, 0.06);
    }
  }
  for (const u of [-12.75, -8.5, -4.2, 4.2, 8.5, 12.75]) b.box(0.4, top, 0.16, wash, { at: [MX + u, 0, z1 + 0.06] });
  b.jharokha(2.7, 2.5, stone, { at: [MX, F1 + 0.75, z1], roof: 'bangla', depth: 1.0, back: P.windowDark });
  for (const s of [1, -1]) b.chhajja((w - 3.4) / 2, 0.9, stone, { at: [MX + s * (1.7 + (w - 3.4) / 4), top - 0.05, z1], spacing: 1.4, bracketH: 0.5, drop: 0.26 });
  b.chhajja(CX1 - CX0, 0.75, stone, { at: [MX, top - 0.05, CF], facing: '-z', spacing: 1.65, bracketH: 0.4, drop: 0.22 });
  floors(b, [[HX0 + 0.25, HX1 - 0.25, CF + 0.25, z1 - 0.25]], top + 0.03, roof);
  parapet(b, HX0, HX1, CF, z1, top, 1.0, wash);
  // the room at the head of the stair, and a chhatri a landowner's house could have
  b.box(3.0, 2.4, 2.6, old, { at: [HX0 + 1.9, top, zc] });
  b.box(3.3, 0.14, 2.9, stone, { at: [HX0 + 1.9, top + 2.4, zc] });
  b.panel(0.9, 1.85, P.oakDark, { at: [HX0 + 3.4, top + 0.03, zc], facing: '+x', depth: 0.03 });
  b.chhatri(2.2, 3.5, stone, { at: [MX, top, z1 - 1.7], profile: 'bulb', domeColor: P.chunam, finialColor: P.bronze });
}

/** The workshop wing of new brick: seven round arches to the yard, a flat roof, a flue for the forge. */
function brickWing(b: Builder, brick: number, stone: number) {
  const x0 = 14, x1 = 21.4, z0 = HB, z1 = 4.2, len = z1 - z0, zc = (z0 + z1) / 2, h = 4.2;
  solid(b, x0 + 2.5, x1, 0, h, z0, z1, brick);
  b.sym((s) => solid(b, x0, x0 + 2.5, 0, h, s > 0 ? z1 - 0.4 : z0, s > 0 ? z1 : z0 + 0.4, brick));
  plainArcade(b, len, h, 7, brick, { at: [x0 + 0.2, 0, zc], facing: '-x', t: 0.4, head: 'round', open: 2.1, openH: 3.1 });
  bx(b, x0 - 0.12, x1 + 0.12, h, h + 0.25, z0 - 0.1, z1 + 0.1, stone);
  floors(b, [[x0, x1, z0, z1]], h + 0.27, P.limewashOld);
  bx(b, x0, x0 + 0.25, h + 0.25, h + 0.75, z0, z1, brick);
  bx(b, x1 - 0.25, x1, h + 0.25, h + 0.75, z0, z1, brick);
  floors(b, [[x0 + 0.3, x0 + 2.5, z0 + 0.4, z1 - 0.4]], 0.1, P.dungFloor);
  // broad doors to the shops, windows on the outside and at the end
  arches(b, [-9.4, -6.3, -3.2, 0, 3.2, 6.3, 9.4].map((u, i): Rect => [u, 0.1, i % 2 ? 1.5 : 1.2, 2.6]), 'round', P.shutterGreen, [x0 + 2.5, 0, zc], '-x', 0.03);
  const win = [-9, -5.4, -1.8, 1.8, 5.4, 9].map((u): Rect => [u, 1.2, 1.3, 2.1]);
  arches(b, win, 'round', P.windowDark, [x1, 0, zc], '+x', 0.03);
  arches(b, [[1.0, 1.2, 1.3, 2.1], [-1.6, 1.2, 1.3, 2.1]], 'round', P.windowDark, [(x0 + x1) / 2, 0, z1], '+z', 0.03);
  arches(b, [[0, 1.2, 1.3, 2.1]], 'round', P.windowDark, [(x0 + x1) / 2, 0, z0], '-z', 0.03);
  b.chimney(0.9, 3.2, 0.9, brick, { at: [x1 - 1.2, h + 0.2, z0 + 2.2] });
}

/** What stands in the verandas on working days: two looms, a carpenter's bench, a hand press, an anvil. */
function workshops(b: Builder) {
  const wood = P.oak, xl = CX0 - 1.35, xr = CX1 + 1.35;
  for (const z of [-7.2, -0.3]) {
    // a pit loom with its frame: posts, beams, the web of cloth
    b.loose(() => {
      for (const x of [-0.7, 0.7]) for (const u of [-1.0, 1.0]) b.box(0.1, 1.7, 0.1, wood, { at: [xl + x, PL, z + u], ...Q });
      for (const u of [-1.0, 1.0]) b.box(1.5, 0.1, 0.1, wood, { at: [xl, PL + 1.65, z + u], ...Q });
      b.box(1.2, 0.05, 2.0, P.white, { at: [xl, PL + 0.75, z], ...Q });
      b.box(1.2, 0.5, 0.06, P.norenIndigo, { at: [xl, PL + 0.9, z + 0.1], ...Q });
    });
  }
  // the bench and planks
  b.loose(() => {
    b.box(0.8, 0.1, 2.2, wood, { at: [xr, PL + 0.75, -7.2], ...Q });
    for (const u of [-0.9, 0.9]) b.box(0.6, 0.75, 0.12, wood, { at: [xr, PL, -7.2 + u], ...Q });
    b.box(0.25, 0.16, 1.7, P.pine, { at: [xr, PL + 0.85, -7.1], ...Q });
  });
  // the iron hand press, with a sheet on its bed
  b.box(0.9, 0.7, 1.4, P.castIron, { at: [xr, PL, -0.3], ...Q });
  b.loose(() => b.box(0.7, 0.03, 0.9, P.white, { at: [xr, PL + 0.7, 0.05], ...Q }));
  for (const x of [-0.42, 0.42]) b.box(0.14, 1.1, 0.2, P.castIron, { at: [xr + x, PL + 0.6, -0.5], ...Q });
  b.box(1.0, 0.24, 0.3, P.castIron, { at: [xr, PL + 1.6, -0.5], ...Q });
  // the smith's hearth and anvil, in the new wing's arcade
  b.box(1.1, 0.8, 1.1, P.lakhauri, { at: [15.5, 0.1, -13.6], ...Q });
  b.loose(() => {
    b.cone(0.3, 0.2, P.saffron, { at: [15.5, 0.9, -13.6], segs: 6, glow: true, ...Q });
    b.light([15.5, 0.1, -13.6], 2.6, 0xff9a40);
    b.box(0.26, 0.22, 0.6, P.castIron, { at: [15.0, 0.65, -11.9], ...Q });
    b.cyl(0.24, 0.55, P.bark, { at: [15.0, 0.1, -11.9], segs: 7, ...Q });
  });
}
