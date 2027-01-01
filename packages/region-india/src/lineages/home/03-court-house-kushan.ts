import { P, charpoy, mix, tint, type BuildingDef } from '@ah/kit';
import { Q, SHADE, bx, courses, diamonds, doorSide, flats, floors, flight, leaves, nicheLamp, oneOf, opening, parapet, pot, trait } from './shared';

/** c. AD 150: the brick court house of the Kushan city, with its light timber upper storey. */
export const courtHouseKushan: BuildingDef = {
  id: 'court-house-kushan',
  name: 'Brick house round a court',
  style: 'Kushan town building',
  date: 'c. AD 150',
  summary:
    'In the first centuries AD the town was probably richer and larger than it would be again for many centuries, and an ordinary trader could live behind walls of fired brick. ' +
    'The rooms look inward to a small court, the lane sees a plain wall and one door, and waste water runs out through a covered drain. ' +
    'The seven Kushan levels dug at Sonkh, south-west of Mathura, show streets of such houses crowded together. Only their footings are left, so the timber upper storey with its railed gallery is taken from the town scenes carved on railings and gateways of the same centuries.',
  materials: ['large flat fired bricks', 'mud mortar', 'timber posts, beams and railings', 'flat clay roof tiles', 'earth roofs over the ground floor'],
  lookFor: [
    { label: 'Large flat bricks', note: 'About 37 by 23 cm and only 5 cm thick at Sonkh, laid in mud. When the town shrank, later builders dug these bricks out of the ruins and used them again.', at: [-2.4, 1.2, 6.95] },
    { label: 'Railed gallery', note: 'An open balcony along the lane, fenced with three rounded bars between posts. The stone railing of a stupa copies this kind of carpentry.', at: [1.6, 3.7, 7.0] },
    { label: 'Court', note: 'Light and air come from the middle of the house. The plan, blank outside and open within, suits a hot, crowded town and has lasted two thousand years.', at: [0, 0.4, -0.4] },
    { label: 'Covered drain', note: 'A channel of brick under flat slabs carries water from the court to the lane.', at: [0, 0.25, 8.1] },
    { label: 'Tiled gable', note: 'The upper storey has a pitched roof of flat tiles, with an arched window in the end. Roof tiles are common in the Kushan levels at Mathura; at Sonkh tiled gables are known from houses a century or two older. Flat terraces became the rule later.', at: [3.1, 6.3, 5.6] },
  ],
  modelledOn: 'Generic. Ground floor after the Kushan houses excavated at Sonkh by Herbert Härtel, 1966 to 1974; upper storey after town scenes on the railings and gateways of Mathura and Sanchi.',
  build(b) {
    const s = doorSide(b);
    const w = oneOf(b, 'width', [7.6, 8.2, 9, 9]);
    const X = w / 2;
    const F = 6.9, A = 2.7, C = -1.9, B = -7.1;
    const cr = w > 8.5 ? 1.9 : 1.6; // half the width of the court
    const h1 = 3.1, eave = 5.75;
    const br = tint(mix(P.kushanBrick, P.gobarPlaster, 0.12 + 0.28 * trait(b, 'dust')), (trait(b, 'brick') - 0.5) * 0.06); // dusty with its mud mortar
    const wood = oneOf(b, 'wood', [P.oak, P.tungOilWood, tint(P.oakSilver, -0.08)]);
    const infill = oneOf(b, 'infill', [P.gobarPlaster, mix(P.gobarPlaster, P.limewash, 0.6), mix(P.mudWall, P.sikriRed, 0.35)]);
    const earth = tint(P.gobarPlaster, -0.05);
    const part = b.variant !== 0 && trait(b, 'part') < 0.35; // the upper storey over the door side only
    const gableOut = trait(b, 'gable') < 0.45; // the gable end toward the lane, on some houses
    const rear = trait(b, 'rear') < 0.4; // a second upper room at the back

    // ---- ground floor: four ranges of brick round the court
    bx(b, -X, X, 0, h1, A, F, br);
    bx(b, -X, X, 0, h1 - 0.1, B, C, br);
    b.sym((k) => b.box(X - cr, h1 - 0.1, A - C, br, { at: [k * (cr + (X - cr) / 2), 0, (A + C) / 2] }));
    courses(b, w, h1, 0.28, br, [0, 0, F], '+z', 'front', 16);
    courses(b, w, h1 - 0.1, 0.28, br, [0, 0, B], '-z', 'rear', 10);
    courses(b, F - B, h1 - 0.1, 0.28, br, [X, 0, (F + B) / 2], '+x', 'east', 14);
    courses(b, F - B, h1 - 0.1, 0.28, br, [-X, 0, (F + B) / 2], '-x', 'west', 14);
    // earth roofs over the ranges, with a low kerb
    floors(b, [[-X, X, B, C], [-X, -cr, C, A], [cr, X, C, A]], h1 - 0.08, earth);
    parapet(b, -X, X, B, A, h1 - 0.1, 0.45, br, ['+x', '-x', '-z'], 0.24);

    // ---- the court: brick floor, a timber post at each corner of a shallow veranda, doors on three sides
    floors(b, [[-cr, cr, C, A]], 0.06, tint(P.kushanBrick, -0.03));
    for (const z of [A - 0.5, C + 0.5]) for (const x of [-cr + 0.12, cr - 0.12]) b.cyl(0.08, h1 - 0.5, wood, { at: [x, 0.05, z], segs: 6, ...Q });
    b.extrude([[0, 0], [0.75, -0.25], [0.75, -0.17], [0, 0.1]], cr * 2, P.khaprail, { at: [0, h1 - 0.25, C], rotY: -Math.PI / 2 });
    b.extrude([[0, 0], [0.75, -0.25], [0.75, -0.17], [0, 0.1]], cr * 2, P.khaprail, { at: [0, h1 - 0.25, A], rotY: Math.PI / 2 });
    for (const x of [-0.8, 0.8]) {
      opening(b, 0.9, 2.0, 'flat', SHADE, [x, 0.06, C], '+z');
      opening(b, 0.9, 2.0, 'flat', x * s > 0 ? SHADE : wood, [x, 0.06, A], '-z');
    }
    b.sym((k) => opening(b, 0.9, 2.0, 'flat', SHADE, [k * cr, 0.06, -0.2], k > 0 ? '-x' : '+x'));
    pot(b, [s * (cr - 0.45), 0.06, C + 0.45], 0.3, P.terracotta);
    pot(b, [s * (cr - 1.0), 0.06, C + 0.4], 0.22, tint(P.terracotta, -0.06));
    // a stair of brick up to the earth roof
    flight(b, 0.8, h1 - 0.1, 2.9, 11, tint(br, 0.04), [-s * (cr - 0.42), 0.02, A - 0.9]);

    // ---- the lane front: one door in a heavy timber frame, two small barred openings
    const dx = s * (X - 2.0);
    flats(b, [[-0.72, 0, 0.2, 2.4], [0.72, 0, 0.2, 2.4], [0, 2.25, 2.2, 0.22]], wood, [dx, 0, F], '+z', 0.07);
    leaves(b, 1.24, 2.25, tint(wood, -0.08), [dx, 0, F], '+z', 0.04);
    b.box(2.0, 0.22, 0.75, tint(br, 0.05), { at: [dx, 0, F + 0.37] });
    nicheLamp(b, [dx - s * 1.35, 1.35, F], '+z');
    const shop = trait(b, 'shop') < 0.35;
    if (shop) {
      // a counter open to the lane, with a plank shelf and a cloth on two poles
      const x = -s * (X - 1.7);
      flats(b, [[0, 0.75, 2.2, 1.6]], SHADE, [x, 0, F], '+z', 0.03);
      bx(b, x - 1.25, x + 1.25, 0, 0.75, F, F + 0.7, tint(br, 0.03), Q);
      b.loose(() => {
        b.box(2.7, 0.05, 1.5, oneOf(b, 'cloth', [P.saffron, P.ochreWash, P.cream]), { at: [x, 2.35, F + 0.7], rot: [0.18, 0, 0], ...Q });
        for (const k of [-1.2, 1.2]) b.cyl(0.04, 2.25, P.bamboo, { at: [x + k, 0, F + 1.35], segs: 4, ...Q });
      });
      for (const k of [-0.7, 0, 0.7]) pot(b, [x + k, 0.75, F + 0.35], 0.17, k ? P.terracotta : P.mathuraSpotted);
    } else for (const x of [-s * 0.6, -s * (X - 1.2)]) {
      flats(b, [[0, 0, 0.75, 0.8]], wood, [x, 1.6, F], '+z', 0.03);
      flats(b, [[-0.2, 0.08, 0.1, 0.64], [0, 0.08, 0.1, 0.64], [0.2, 0.08, 0.1, 0.64]], SHADE, [x, 1.6, F], '+z', 0.045);
    }
    // the covered drain from the threshold to the lane
    for (let i = 0; i < 4; i++) b.box(0.55, 0.1, 0.44, tint(br, i % 2 ? 0.06 : 0.0), { at: [0, 0, F + 0.3 + i * 0.47], ...Q });

    // ---- the upper storey: a frame of posts, a room set back behind a gallery along the lane
    const uw = part ? w * 0.62 : w;
    const ux = part ? (s * (w - uw)) / 2 : 0;
    const tile = tint(P.khaprail, (trait(b, 'tile') - 0.5) * 0.08);
    b.group({ at: [ux, 0, 0] }, () => {
    const w = uw, X = uw / 2;
    const back = A + 0.1, gz = F - 1.15; // the room's front wall
    bx(b, -X, X, h1, h1 + 0.16, A - 0.1, F + 0.35, wood); // floor beams run out over the lane
    for (let i = 0; i < 7; i++) b.box(0.14, 0.14, 0.5, tint(wood, -0.06), { at: [-X + 0.3 + (i * (w - 0.6)) / 6, h1 - 0.14, F + 0.2], ...Q });
    bx(b, -X + 0.08, X - 0.08, h1 + 0.16, eave, back, gz, infill);
    const n = w > 8.5 ? 5 : w > 7 ? 4 : 3;
    const gx = (i: number) => -X + 0.12 + ((w - 0.24) * i) / n;
    for (let i = 0; i <= n; i++) {
      b.box(0.15, eave - h1 - 0.16, 0.15, wood, { at: [gx(i), h1 + 0.16, F + 0.22], ...Q });
      b.box(0.5, 0.14, 0.13, wood, { at: [gx(i) + (i === 0 ? 0.17 : i === n ? -0.17 : 0), eave - 0.3, F + 0.22], ...Q });
      b.box(0.12, eave - h1 - 0.16, 0.06, wood, { at: [gx(i), h1 + 0.16, gz + 0.02], ...Q });
      b.box(0.12, eave - h1 - 0.16, 0.06, wood, { at: [gx(i), h1 + 0.16, back - 0.02], ...Q });
    }
    bx(b, -X, X, eave - 0.16, eave, F + 0.14, F + 0.3, wood, Q);
    // the railing: three bars between posts and a rounded coping
    for (const y of [0.18, 0.42, 0.66]) b.box(w - 0.1, 0.15, 0.07, tint(wood, 0.05), { at: [0, h1 + 0.16 + y, F + 0.22], ...Q });
    b.box(w, 0.1, 0.17, wood, { at: [0, h1 + 1.02, F + 0.22], ...Q });
    // lattice windows and a door behind the gallery, windows over the court
    for (let i = 0; i < n; i++) {
      const x = (gx(i) + gx(i + 1)) / 2;
      if (i === (s > 0 ? 1 : n - 2)) leaves(b, 0.8, 1.9, wood, [x, h1 + 0.16, gz], '+z');
      else {
        flats(b, [[0, 0, 0.95, 1.1]], tint(wood, -0.05), [x, h1 + 0.95, gz], '+z');
        const d: [number, number, number, number][] = [];
        for (let u = 0; u < 3; u++) for (let v = 0; v < 4; v++) d.push([-0.28 + u * 0.28, 0.18 + v * 0.25, 0.22, 0.2]);
        diamonds(b, d, P.windowDark, [x, h1 + 0.95, gz], '+z', 0.045);
      }
      flats(b, [[0, 0, 0.6, 0.7]], P.windowDark, [x, h1 + 1.2, back], '-z', 0.03);
    }

    // ---- roofs of flat tile
    /** An arched window in a gable end, the horseshoe form of early Indian roofs. */
    const gavaksha = (x: number, z: number, f: '+x' | '-x' | '+z') => {
      opening(b, 1.0, 0.95, 'round', wood, [x, eave + 0.18, z], f, 0.03);
      opening(b, 0.72, 0.72, 'round', SHADE, [x, eave + 0.24, z], f, 0.05);
    };
    const ribs = (span: number, rise: number, len: number, zc: number, turn: boolean) => {
      const a = Math.atan2(rise, span / 2);
      const t = (0.13 * Math.hypot(span / 2, rise)) / (span / 2);
      b.group({ at: [0, 0, zc], rotY: turn ? Math.PI / 2 : 0 }, () => {
        for (const k of [1, -1]) for (const f of [0.28, 0.52, 0.76, 1.0]) b.box(len, 0.05, 0.07, tint(tile, -0.07), { at: [0, eave + rise * (1 - f) + t, (k * span * f) / 2], rot: [k * a, 0, 0], ...Q });
        b.log(0.12, len + 0.1, tint(tile, -0.04), { at: [0, eave + rise + t - 0.1, 0], segs: 6, ...Q });
        for (const u of [-0.4, 0, 0.4]) pot(b, [len * u, eave + rise + t + 0.1, 0], 0.12, P.terracotta);
      });
    };
    const zc = (back + F + 0.3) / 2, d = F + 0.3 - back;
    if (gableOut) {
      const rise = 2.0;
      b.gable(w - 0.5, d, rise, tile, { at: [0, eave, zc], ridge: 'z', overhang: 0.25, wall: infill, thick: 0.13 });
      ribs(w - 0.5, rise, d + 0.5, zc, true);
      gavaksha(0, F + 0.3, '+z');
    } else {
      const rise = 1.45;
      b.gable(w - 0.5, d, rise, tile, { at: [0, eave, zc], overhang: 0.25, wall: infill, thick: 0.13 });
      ribs(d, rise, w, zc, false);
      gavaksha(X - 0.25, zc, '+x');
      gavaksha(-X + 0.25, zc, '-x');
    }
    });
    if (part) {
      const [p0, p1] = s > 0 ? [-X, X - uw] : [-X + uw, X];
      floors(b, [[p0, p1, A, F]], h1 + 0.02, earth);
      parapet(b, p0, p1, A, F, h1, 0.5, br, ['+z', '-z', s > 0 ? '-x' : '+x'], 0.24);
    }
    if (rear) {
      const z0 = B + 0.3, z1 = C - 0.9;
      const x0 = s > 0 ? -X + 0.3 : 0.1, x1 = s > 0 ? -0.1 : X - 0.3;
      bx(b, x0, x1, h1 - 0.1, h1 + 2.1, z0, z1, infill);
      b.gable(x1 - x0, z1 - z0, 1.0, tint(tile, 0.02), { at: [(x0 + x1) / 2, h1 + 2.1, (z0 + z1) / 2], overhang: 0.3, wall: infill, thick: 0.13 });
      leaves(b, 0.8, 1.7, wood, [(x0 + x1) / 2, h1 - 0.08, z1], '+z');
    } else charpoy(b, [s * 1.2, h1 - 0.08, -4.6], 0.4);
    // grain spread to dry on the roof
    b.loose(() => b.box(1.5, 0.04, 1.2, P.wheatRipe, { at: [s * 1.6, h1 - 0.09, B + 1.6], ...Q }));
    // the back door and small vents
    opening(b, 0.85, 1.85, 'flat', wood, [-s * 1.5, 0, B], '-z');
    for (const x of [-X + 1.2, 0.6, X - 1.2]) flats(b, [[0, 0, 0.35, 0.3]], SHADE, [x, 2.2, B], '-z');

    b.collider(w, F - A, { at: [0, 0, (F + A) / 2] });
    b.collider(w, C - B, { at: [0, 0, (B + C) / 2] });
    b.sym((k) => b.collider(X - cr, A - C, { at: [k * (cr + (X - cr) / 2), 0, (A + C) / 2] }));
  },
};
