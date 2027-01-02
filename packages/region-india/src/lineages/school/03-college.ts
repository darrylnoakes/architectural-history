import { P, mix, neem, tint, type BuildingDef, type Builder } from '@ah/kit';
import { Q, arches, bicycles, bx, crest, crestRound, flats, floors, kiosk, openShed, parapet, plainArcade, solid, wall, type Rect } from './shared';

/*
 * A college in Indo-Saracenic dress (stands alone, 74 x 44). The main range runs across the back of the
 * plot, the hostel stands on the right, the cricket ground in front; the science wing of 1952 fills the
 * left-hand end. The road is along the front (+Z), the gate at the left.
 */
const XE = 25; // ends of the main range
const ZF = -6.2; // face of the verandas
const ZW = -9.0; // wall of the rooms
const ZB = -17.4; // back wall
const PL = 0.8;
const F1 = 5.0; // storeys
const F2 = 4.5;
const TOP = PL + F1 + F2;
const HX = 6.6; // half the width of the hall
const HB = -20.6; // its back
const HF = -5.4; // its front, behind the portal
const HT = 13.2; // its roof

export const college: BuildingDef = {
  id: 'college',
  name: 'Indo-Saracenic college',
  style: 'Indo-Saracenic',
  date: 'c. 1896',
  summary:
    'A college teaching in English for the degrees of a university far away, first Calcutta and from 1887 Allahabad. ' +
    'The plan is English: a hall in the middle, two floors of classrooms in a row, a hostel, a playing field. Red brick, iron beams and glazed sashes are the public works department’s. The dress is Mughal: scalloped arches, domes, roof kiosks. ' +
    'British architects chose it after 1857 to give their buildings an Indian descent, and Indian founders took it up for reasons of their own. ' +
    'Mathura itself had only a high school, opened by Sir William Muir on 21 January 1870; the gazetteers record no degree college there until 1947, so anyone who wanted a degree went to Agra, Aligarh or further.',
  materials: ['machine-pressed red brick', 'red and buff sandstone', 'lime-plastered domes', 'iron beams', 'glazed sash windows'],
  modelledOn:
    'A type and not a portrait. The wings and the cricket ground recall the Muhammadan Anglo-Oriental College at Aligarh (foundation stone laid 8 January 1877); the great hall with its arched portal, domes and kiosks recalls St John’s College, Agra, by Samuel Swinton Jacob, usually dated 1914.',
  influences: ['indo-saracenic'],
  lookFor: [
    { label: 'Great hall', note: 'It stands where a mosque would have its prayer hall and a palace its throne room, but inside is a stage, rows of benches and a roll of honour. Prize days and examinations were held here.', at: [0, 11.6, -1.9] },
    { label: 'Bulbous dome', note: 'The swelling Mughal dome of the 1600s, now a light shell over a roof carried by iron. It keeps nothing under it but air: it is there to be seen from the road.', at: [0, 18.4, -9.6] },
    { label: 'Scalloped arcades', note: 'Verandas shade both floors of classrooms, as in any government building of the time. Only the outline of the arch has changed.', at: [15, 4.6, -5.9] },
    { label: 'Glazed windows', note: 'Large panes light the desks at the back of a deep room. Lessons were timed by the bell, at desks, facing one teacher and a blackboard.', at: [-11, 2.9, -17.7] },
    { label: 'Cricket ground', note: 'Games were part of the English school that the founders were copying. Aligarh had a cricket club from its early years.', at: [4, 0.6, 9.5] },
    { label: 'Hostel', note: 'Students came from other districts and boarded, two or three to a room, in a plain block with its own kitchen.', at: [28.6, 5.2, -8] },
  ],
  revisions: [
    { year: 1952, note: 'In 1952 a science wing was added on the left: a concrete frame, a flat roof, wide steel windows and a sunshade in place of an arcade. The rows of bicycles belong to these years too, when a college like this had several times its first number of students.' },
  ],
  build(b) {
    const brick = tint(mix(P.rajBrick, P.brickBuff, 0.16), b.range(-0.02, 0.02));
    const red = P.sikriRed, buff = P.buffSandstone, dome = P.chunam;

    // ---- the ground: a drive from the gate along the front, and the cricket field
    floors(b, [[-31, -27.2, -1.2, 21.6], [-31, 27, -4.4, -1.2]], 0.05, P.ghatStone);
    field(b);

    for (const s of [1, -1] as const) wing(b, s, brick, red, buff);
    hall(b, brick, red, buff, dome);
    hostel(b, brick, buff);

    // ---- the front wall, with piers and a rail, and the gate at the left
    const gx = -29.1;
    b.sym((s) => {
      b.box(1.1, 3.0, 1.1, red, { at: [gx + s * 2.7, 0, 21.3] });
      b.box(1.35, 0.2, 1.35, buff, { at: [gx + s * 2.7, 3.0, 21.3] });
      b.lathe([[0.36, 0], [0.45, 0.24], [0.3, 0.55], [0, 0.95]], dome, { at: [gx + s * 2.7, 3.2, 21.3], segs: 8 });
    });
    wall(b, gx + 3.3, 21.3, 36.6, 21.3, 0.8, 0.35, brick, buff);
    wall(b, -36.6, 21.3, gx - 3.3, 21.3, 0.8, 0.35, brick, buff);
    b.beam([gx + 3.3, 1.5, 21.3], [36.6, 1.5, 21.3], 0.05, 0.07, P.castIron, Q);
    for (let x = gx + 6; x < 36; x += 3.6) b.box(0.07, 0.75, 0.07, P.castIron, { at: [x, 0.85, 21.3], ...Q });
    b.sym((s) => wall(b, s * 36.7, -21.6, s * 36.7, 21.1, 1.4, 0.3, brick));
    wall(b, -36.6, -21.7, 36.6, -21.7, 1.4, 0.3, brick);

    neem(b, 9.5, [-33.8, 0, 16.5], { seed: 2 });
    neem(b, 9, [-23.5, 0, 17.8], { seed: 5 });
    neem(b, 10, [33.2, 0, 16.6], { seed: 7 });

    // ---- lamps: two at the portal, one at the gate, one at the hostel
    b.sym((s) => {
      b.box(0.26, 0.38, 0.26, P.windowLit, { at: [s * 4.6, 3.4, -1.55], ...Q });
      b.beam([s * 4.6, 3.8, -1.55], [s * 4.6, 3.9, -2.4], 0.05, 0.05, P.castIron, Q);
      b.light([s * 4.6, 0, -1.2], 5, 0xffbe78);
    });
    b.cyl(0.07, 2.9, P.castIron, { at: [gx + 4.3, 0, 19.9], segs: 6, ...Q });
    b.box(0.28, 0.4, 0.28, P.windowLit, { at: [gx + 4.3, 2.9, 19.9], ...Q });
    b.light([gx + 4.3, 0, 19.9], 4.5, 0xffbe78);

    // ---- 1952
    if (b.since(1952)) scienceWing(b);
    else {
      // before it: the principal's lawn, with a well
      b.cyl(1.5, 0.2, P.ghatStone, { at: [-31, 0, -14], segs: 12, ...Q });
      b.lathe([[1.05, 0.2], [1.05, 0.95], [0.78, 0.95], [0.78, 0.25]], brick, { at: [-31, 0, -14], segs: 12, ...Q });
      b.cyl(0.78, 0.03, 0x2e3a3a, { at: [-31, 0.35, -14], segs: 12, ...Q });
      b.collider(2.2, 2.2, { at: [-31, 0, -14] });
    }
  },
};

/** The cricket field: a wide oval of mown grass, the pitch, stumps, a sight screen and a scoring table. */
function field(b: Builder) {
  // the oval is a flattened cylinder: a strip of turf a hand's breadth above the ground
  b.group({ at: [2.5, 0.03, 9.6], scale: [2.05, 1, 0.82] }, () => b.cyl(13, 0.03, tint(P.grass, 0.03), { segs: 32, ...Q }));
  b.box(20.1, 0.03, 2.9, P.riverSand, { at: [2.5, 0.055, 9.6], ...Q });
  b.sym((s) => {
    b.loose(() => {
      for (const z of [-0.16, 0, 0.16]) b.box(0.06, 0.72, 0.06, P.pine, { at: [2.5 + s * 9.2, 0.08, 9.6 + z], ...Q });
    });
    b.box(0.05, 0.012, 2.6, P.white, { at: [2.5 + s * 8.6, 0.085, 9.6], ...Q });
  });
  // the sight screen, a white board on wheels at the end of the pitch
  b.loose(() => {
    b.box(0.12, 2.6, 4.2, P.white, { at: [31.2, 0.5, 9.6] });
    for (const z of [8.2, 11]) b.beam([31.2, 2.4, z], [32.6, 0.1, z], 0.1, 0.1, P.bark, Q);
  });
}

/** One wing: two floors of classrooms behind scalloped arcades, with a square tower at its end. */
function wing(b: Builder, s: 1 | -1, brick: number, red: number, buff: number) {
  const x0 = HX, x1 = XE - 2.2, w = x1 - x0, cx = s * (x0 + w / 2), n = 5, bay = w / n;
  const lo = (a: number, c: number): [number, number] => (s > 0 ? [a, c] : [-c, -a]);
  const [l, r] = lo(x0, x1);
  b.box(w, PL, ZF - ZB + 0.4, buff, { at: [cx, 0, (ZF + ZB) / 2] });
  solid(b, l, r, PL, TOP, ZB, ZW, brick);
  b.collider(w, 0.5, { at: [cx, 0, ZF - 0.25] });
  for (const [y, h, oh] of [[PL, F1, 4.0], [PL + F1, F2, 3.6]] as const) {
    plainArcade(b, w, h, n, y === PL ? red : brick, { at: [cx, y, ZF - 0.25], t: 0.5, head: 'cusped', open: bay * 0.68, openH: oh });
    // flat bands of buff stone at the springing, and the floor
    bx(b, l, r, y + h - 0.35, y + h, ZF - 0.55, ZF + 0.1, buff);
    bx(b, l, r, y + h - 0.32, y + h - 0.02, ZW, ZF - 0.5, tint(buff, 0.05));
    const tall: Rect[] = Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * bay, y + 0.1, 1.55, 3.3]);
    arches(b, tall, 'round', P.white, [cx, 0, ZW], '+z', 0.02);
    arches(b, tall.map(([x, yy, ww, hh]): Rect => [x, yy + 0.12, ww - 0.3, hh - 0.27]), 'round', P.windowDark, [cx, 0, ZW], '+z', 0.05);
    // the back: the same windows in the sun, each with a brick hood
    const back = tall.map(([x, yy, ww]): Rect => [x, yy + 0.95, ww, 2.6]);
    arches(b, back.map(([x, yy, ww, hh]): Rect => [x, yy - 0.18, ww + 0.4, hh + 0.38]), 'round', buff, [cx, 0, ZB], '-z', 0.03);
    arches(b, back, 'round', P.windowDark, [cx, 0, ZB], '-z', 0.06);
    flats(b, back.flatMap(([x, yy, ww, hh]): Rect[] => [[x, yy, 0.07, hh - 0.1], [x, yy + 1.0, ww, 0.07]]), P.white, [cx, 0, ZB], '-z', 0.08);
  }
  // a low parapet of pierced stone in the upper arcade, its holes as dark panels
  bx(b, l, r, PL + F1, PL + F1 + 0.8, ZF - 0.2, ZF - 0.08, buff);
  flats(b, Array.from({ length: n * 5 }, (_, i): Rect => [(i - (n * 5 - 1) / 2) * (bay / 5), PL + F1 + 0.18, 0.3, 0.44]), tint(buff, -0.35), [cx, 0, ZF - 0.08], '+z', 0.012);
  b.chhajja(w, 1.0, buff, { at: [cx, TOP - 0.02, ZF], spacing: bay / 2, bracketH: 0.55, drop: 0.3 });
  b.box(w, 0.25, ZF - ZB, buff, { at: [cx, TOP, (ZF + ZB) / 2] });
  floors(b, [[l, r, ZB + 0.3, ZF - 0.3]], TOP + 0.27, tint(P.limewashOld, -0.04));
  crest(b, w, 0.8, red, [cx, TOP + 0.25, ZF - 0.1], '+z', 0.95);
  bx(b, l, r, TOP + 0.25, TOP + 0.9, ZB, ZB + 0.25, brick);

  // the tower: square, three stages, a kiosk on top
  const tx = s * (XE - 0.2), tz = (ZF + ZB) / 2 + 3.4, tw = 5.2, td = 7.2;
  solid(b, tx - tw / 2, tx + tw / 2, 0, TOP + 2.0, tz - td / 2, tz + td / 2, brick);
  const back0 = tz - td / 2;
  solid(b, tx - tw / 2 + 0.4, tx + tw / 2 - 0.5, 0, TOP + 0.3, ZB, back0, brick);
  bx(b, tx - tw / 2 - 0.1, tx + tw / 2 + 0.1, 0, PL, tz - td / 2 - 0.1, tz + td / 2 + 0.1, buff);
  for (const y of [PL + F1 - 0.35, TOP - 0.1, TOP + 1.8]) bx(b, tx - tw / 2 - 0.12, tx + tw / 2 + 0.12, y, y + 0.3, tz - td / 2 - 0.12, tz + td / 2 + 0.12, buff);
  const out = s > 0 ? '+x' : '-x', ex = tx + s * (tw / 2);
  for (const y of [PL + 0.8, PL + F1 + 0.7]) {
    for (const [f, at] of [['+z', [tx, y, tz + td / 2]], [out, [ex, y, tz]], ['-z', [tx, y, ZB]]] as ['+z' | '-z' | '+x' | '-x', [number, number, number]][]) {
      arches(b, [[0, -0.15, 2.3, 3.4]], 'pointed', buff, at, f, 0.03);
      arches(b, [[0, 0, 1.8, 3.0]], 'pointed', P.windowDark, at, f, 0.06);
      flats(b, [[0, 0, 0.08, 2.9], [0, 1.4, 1.8, 0.08]], P.white, at, f, 0.08);
    }
  }
  crestRound(b, tw, td, 0.75, red, [tx, TOP + 2.1, tz], { spacing: 0.95 });
  b.box(3.0, 0.7, 3.0, red, { at: [tx, TOP + 2.0, tz] });
  kiosk(b, 2.8, 5.0, red, P.chunam, [tx, TOP + 2.7, tz], 8);
}

/** The hall: a tall block through the middle, an arched portal in front, a bulb dome and four kiosks. */
function hall(b: Builder, brick: number, red: number, buff: number, dome: number) {
  const zc = (HF + HB) / 2, d = HF - HB;
  solid(b, -HX, HX, 0, HT, HB, HF, brick);
  bx(b, -HX - 0.12, HX + 0.12, 0, PL, HB - 0.12, HF, buff);
  for (const y of [PL + F1 - 0.35, TOP - 0.1, HT - 0.5]) bx(b, -HX - 0.12, HX + 0.12, y, y + 0.32, HB - 0.12, HF, buff);
  b.pishtaq(9.6, 14.2, 3.2, red, {
    at: [0, 0, HF + 1.6], shape: 'four-centred', open: 5.4, openH: 10.6, recess: 2.0, inside: tint(red, 0.06),
    door: { w: 2.4, h: 4.0, color: P.oakDark }, window: P.windowDark, spandrel: buff, surround: buff, boss: P.makrana, band: buff, shafts: buff,
  });
  crest(b, 9.4, 0.9, red, [0, 14.2, HF + 3.1], '+z', 0.94);
  b.collider(9.6, 3.2, { at: [0, 0, HF + 1.6] });
  b.stairs(6.4, PL * 0.3, 0.8, 2, buff, { at: [0, 0, -1.8] });
  // clerestory windows down both sides of the hall above the wings, and the back
  b.sym((s) => {
    const f = s > 0 ? '+x' : '-x', at: [number, number, number] = [s * HX, TOP + 0.9, zc];
    arches(b, [-4.8, -1.6, 1.6, 4.8].map((u): Rect => [u, 0, 1.7, 2.0]), 'round', P.windowDark, at, f, 0.05);
  });
  const back: [number, number, number] = [0, 0, HB];
  arches(b, [-3.8, 0, 3.8].map((u): Rect => [u, PL + 1.0, 2.3, 7.4]), 'pointed', buff, back, '-z', 0.03);
  arches(b, [-3.8, 0, 3.8].map((u): Rect => [u, PL + 1.2, 1.8, 6.9]), 'pointed', P.windowDark, back, '-z', 0.06);
  flats(b, [-3.8, 0, 3.8].flatMap((u): Rect[] => [[u, PL + 1.2, 0.08, 6.6], ...[1.6, 3.2, 4.8].map((v): Rect => [u, PL + 1.2 + v, 1.8, 0.1])]), P.white, back, '-z', 0.08);
  // roof, dome and kiosks
  crestRound(b, HX * 2, d, 0.85, red, [0, HT, zc], { spacing: 1.0, only: ['+x', '-x', '-z'] });
  b.box(9.6, 0.6, 9.6, brick, { at: [0, HT, zc - 0.6] });
  b.indoDome(3.9, dome, { at: [0, HT + 0.6, zc - 0.6], profile: 'bulb', swell: 0.13, drum: { h: 1.7, sides: 8, color: red }, segs: 16, rows: 8, lotus: buff, finial: 'lotus-spike', finialColor: P.bronze });
  for (const x of [-1, 1])
    for (const z of [zc - 6.2, zc + 5.0]) kiosk(b, 2.1, 4.2, red, dome, [x * (HX - 1.4), HT + 0.05, z]);
}

/** The hostel: a plain two-storey block of rooms behind round arches, its front to the grounds (-X). */
function hostel(b: Builder, brick: number, buff: number) {
  const x0 = 29.2, x1 = 35.8, z0 = -20.4, z1 = 3.6, n = 8, len = z1 - z0, zc = (z0 + z1) / 2, F = 3.9;
  const bay = len / n;
  solid(b, x0 + 1.9, x1, 0, F * 2, z0, z1, brick);
  bx(b, x0 - 0.1, x1 + 0.1, 0, 0.4, z0 - 0.1, z1 + 0.1, buff);
  for (const y of [0, F]) {
    plainArcade(b, len, F, n, y ? brick : P.limewash, { at: [x0 + 0.2, y, zc], facing: '-x', t: 0.4, head: 'round', open: bay * 0.66, openH: 3.0 });
    bx(b, x0 + 0.35, x0 + 1.95, y + F - 0.25, y + F, z0, z1, buff);
    b.sym((s) => bx(b, x0, x0 + 1.95, y, y + F, (s > 0 ? z1 : z0 + 0.3) - 0.3, s > 0 ? z1 : z0 + 0.3, brick));
    const doors: Rect[] = Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * bay, y + (y ? 0 : 0.4), 0.95, 2.1]);
    flats(b, doors, P.shutterGreen, [x0 + 1.9, 0, zc], '-x', 0.04);
    flats(b, doors.map(([u, v]): Rect => [u, v + 1.0, 0.8, 1.3]), P.windowDark, [x1, 0, zc], '+x', 0.04);
  }
  flats(b, Array.from({ length: n }, (_, i): Rect => [(i - (n - 1) / 2) * bay, F, bay * 0.66, 0.8]), P.white, [x0 + 0.2, 0, zc], '-x', 0);
  bx(b, x0 - 0.15, x1 + 0.1, F * 2, F * 2 + 0.22, z0 - 0.1, z1 + 0.1, buff);
  parapet(b, x0, x1, z0, z1, F * 2 + 0.22, 0.6, brick);
  // the kitchen chimney
  b.chimney(0.8, 2.4, 0.8, brick, { at: [x1 - 1, F * 2 + 0.2, z0 + 1.6] });
  b.collider(0.4, len, { at: [x0 + 0.2, 0, zc] });
}

/** The science wing of 1952, a shed of bicycles beside the drive, an overhead tank. */
function scienceWing(b: Builder) {
  const q = { jitter: false as const };
  const x0 = -35.9, x1 = -28.6, z0 = -20.4, z1 = -3.2, F = 3.8, zc = (z0 + z1) / 2, len = z1 - z0;
  b.box(x1 - x0, F * 2, len, mix(P.pwdYellow, P.cream, 0.45), { at: [(x0 + x1) / 2, 0, zc], ...q });
  b.collider(x1 - x0, len, { at: [(x0 + x1) / 2, 0, zc] });
  for (const y of [0, F]) {
    flats(b, [[0, y + 1.0, len - 2.4, 1.9]], P.windowDark, [x1, 0, zc], '+x', 0.03);
    flats(b, [[0, y + 1.0, len - 2.4, 1.9]], P.windowDark, [x0, 0, zc], '-x', 0.03);
    const bars: Rect[] = Array.from({ length: 13 }, (_, i) => [-(len - 2.4) / 2 + (i * (len - 2.4)) / 12, y + 1.0, 0.09, 1.9]);
    flats(b, bars, P.white, [x1, 0, zc], '+x', 0.05);
    flats(b, bars, P.white, [x0, 0, zc], '-x', 0.05);
    b.box(0.8, 0.12, len - 1.6, P.concrete, { at: [x1 + 0.2, y + 3.0, zc], ...q });
    b.box(1.1, 0.12, len - 1.6, P.concrete, { at: [x0 - 0.25, y + 3.0, zc], ...q });
    flats(b, [[-1.6, y + 1.0, 1.4, 1.6], [1.6, y + 1.0, 1.4, 1.6]], P.windowDark, [(x0 + x1) / 2, 0, z0], '-z', 0.03);
  }
  // the entrance: a stair with a tall window
  flats(b, [[1.4, 0.1, 1.5, 2.3]], P.doorGreen, [(x0 + x1) / 2, 0, z1], '+z', 0.04);
  flats(b, [[-1.4, 1.2, 1.1, 5.6]], P.windowDark, [(x0 + x1) / 2, 0, z1], '+z', 0.04);
  b.box(2.6, 0.14, 1.4, P.concrete, { at: [(x0 + x1) / 2 + 1.4, 2.6, z1 + 0.6], ...q });
  b.box(x1 - x0 + 0.8, 0.22, len + 0.8, P.concrete, { at: [(x0 + x1) / 2, F * 2, zc], ...q });
  b.box(2.4, 1.7, 2.4, P.concrete, { at: [x0 + 2.2, F * 2 + 0.7, z0 + 2.4], ...q });
  for (const x of [-0.9, 0.9]) b.box(0.25, 0.6, 2.2, P.concrete, { at: [x0 + 2.2 + x, F * 2 + 0.2, z0 + 2.4], ...q });
  openShed(b, 9.6, 2.6, 2.1, [-34.4, 0, 6.6], Math.PI / 2, P.giSheet, P.bark);
  bicycles(b, 10, [-34.5, 0, 6.6], Math.PI / 2, 0.85);
}
