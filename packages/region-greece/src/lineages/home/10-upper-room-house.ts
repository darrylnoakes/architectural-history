import { P, cisternHead, citrusTree, goat, mix, tint, type BuildingDef } from '@ah/kit';
import { Q, archFlats, archFrame, beamEnds, bed, block, bx, door, fire, flats, floors, hand, holes, jar, maybe, onPlane, oneOf, post, railing, size, stoneSkin, table, trait, trodden, washing, yardWall, SHADE, type Rect } from './shared';

/** About 1340: a narrow house of two storeys, store below and one long room above, with a yard at its side. */
export const upperRoomHouse: BuildingDef = {
  id: 'upper-room-house',
  name: 'House with an upper room',
  style: 'Late Byzantine and early Ottoman',
  date: 'about 1340',
  summary:
    'The town below the rock never recovered from the earthquakes and the raid of about 1312, but it was not empty. This is the house of a family of some means, built among ruins with stone taken from them. ' +
    'The ground floor is a store and workshop with hardly an opening. The family lives above in one long room with a hearth, reached by a wooden stair from the yard. ' +
    'The court in the middle has gone: the house now looks out, through arched windows and from a balcony.',
  materials: ['rubble in lime mortar', 'broken tile in the joints', 'poros round doors and windows', 'timber floor and balcony', 'curved roof tiles'],
  lookFor: [
    { label: 'Blind ground floor', note: 'One arched door and a slit. Oil, grain and tools were kept here, and in some houses at Geraki people wove cloth or worked iron on this floor.', at: [-2.2, 1.2, 6.7] },
    { label: 'Balcony', note: 'Traces of wooden balconies like this were found on several houses at Geraki.', at: [-2.2, 3.2, 7.4] },
    { label: 'Wooden stair', note: 'The upper room has its own door, up a stair from the yard, as in some houses at Geraki.', at: [1.5, 1.8, 1.8] },
    { label: 'Tile in the joints', note: 'Scraps of broken tile fill the gaps between the stones and save mortar.', at: [-4.4, 1.9, 6.7] },
  ],
  modelledOn:
    'No house plan of these centuries is known from Corinth, so this one is borrowed. It copies the settlement below the castle of Geraki in Laconia, about 100 km to the south, with more than forty buildings, mostly from between 1250 and 1450: rubble and tile walls, stores below, living rooms above, wooden stairs and balconies. The one long room with its hearth, benches and wall niches follows general accounts of the houses at Mystras. ' +
    'At Corinth the excavators found traces of a substantial new building over the ruins just south of the precinct of Temple E, put up after 1312. A small vaulted cellar was full of good tableware, glass and kitchen waste thrown out before about 1350. Too little was found to give a plan. The yard and the kitchen here are assumed. In 1395 a traveller found the lower town deserted and about fifty homes on the rock, so few houses like this can have lasted without a break.',
  revisions: [
    { year: 1515, note: 'The lower town grows again in the 1500s under Ottoman rule; a fountain on the road up to the castle is dated to 921 of the Muslim calendar, or 1515. The house has a roofed wooden gallery on the yard side, limewash on the upper walls and an orange tree. In 1668 the traveller Evliya Çelebi described large stone houses with red tiled roofs here, standing apart in gardens, with ruins between them. His count of 500 is too high: Jacob Spon and George Wheler, a few years later, gave about 300. The changes to this house are assumed.' },
  ],
  build(b) {
    const s = hand(b), cut = b.cutaway, late = b.since(1515), xo = -s * 5.3, xi = s * 0.9, cx = (xo + xi) / 2, zb = -3.4, zm = 1.7, zf = 6.6, H1 = size(b, 'h1', 2.45, 2.75, 2.6), H2 = H1 + size(b, 'h2', 2.3, 2.7, 2.5), low = 1.3, Hu = H1 + 1.1;
    const stone = oneOf(b, 'stone', [P.rubble, mix(P.rubble, P.porosStone, 0.45), P.fieldStone]), mortar = tint(mix(stone, P.limewash, 0.35), -0.01), lime = oneOf(b, 'lime', [P.limewash, mix(P.limewash, P.intonacoOchre, 0.35), mix(P.limewash, P.intonacoRose, 0.2)]), upper = late ? lime : mortar;
    const tile = oneOf(b, 'tile', [P.coppi, tint(P.coppi, 0.035), mix(P.coppi, P.terracotta, 0.35)]), wood = oneOf(b, 'wood', [P.oak, P.oakDark, P.oakSilver]), poros = P.porosStone, inside = mix(P.limewash, P.mudPlaster, 0.3), roof = { system: 'laconian' as const, detail: 'low' as const };
    const yard = s > 0 ? '+x' : '-x', far = s > 0 ? '-x' : '+x', sh = P.oakDark;

    // rubble with broken tile in the joints
    const face = (u0: number, u1: number, v0: number, v1: number, key: string, chips = 1.3) => {
      const a = Math.min(u0, u1) + 0.04, c = Math.max(u0, u1) - 0.04, r: Rect[] = [];
      if (c - a < 0.3) return;
      stoneSkin(b, a, c, v0, v1, stone, { stone: 0.95, course: 0.46, key });
      for (let i = 0; i < Math.round((c - a) * chips); i++) r.push([a + 0.25 + trait(b, `${key}t${i}`) * (c - a - 0.5), v0 + 0.42 * (1 + Math.floor(trait(b, `${key}v${i}`) * ((v1 - v0) / 0.46 - 1))), 0.36, 0.07]);
      flats(b, r, P.brickOrange, 0.045);
    };

    floors(b, [[-5.6, 5.6, -7.4, 6.9]], 0.02, mix(P.earth, P.terraRossa, 0.12));
    trodden(b, s * 3.0, 1.6, 2.2, 4.2, 0.035, tint(P.earth, 0.04));

    // ---- the house: the back half always whole below; the front half opens down to the store
    block(b, xo, xi, 0, H1, zb, cut ? zm : zf, mortar);
    block(b, xo, xi, H1, cut ? Hu : H2, zb, cut ? zm : zf, upper, { open: cut, t: 0.5, inside, floor: P.pine });
    if (cut) block(b, xo, xi, 0, low, zm, zf, mortar, { open: true, t: 0.6, inside: tint(mortar, 0.03), floor: tint(P.earth, -0.03) });
    else b.tileRoof(6.2, zf - zb, 1.5, tile, { at: [cx, H2, (zb + zf) / 2], ridge: 'z', ...roof, overhang: 0.24, wall: upper });
    onPlane(b, '+z', zf, (u) => {
      const c = u(cx), d = c + s * 0.9, top = cut ? low : H1;
      if (cut) { face(u(xo), d - 0.85, 0.03, top - 0.03, 'fa', 0.8); face(d + 0.85, u(xi), 0.03, top - 0.03, 'fb', 0.8); }
      else { face(u(xo), d - 0.85, 0.03, top - 0.03, 'fa'); face(d + 0.85, u(xi), 0.03, top - 0.03, 'fb'); }
      if (cut) { flats(b, [[d, 0.02, 1.2, low - 0.02]], sh, 0.05); for (const f of [1, -1]) bx(b, d + f * 0.7 - 0.1, d + f * 0.7 + 0.1, 0, low + 0.02, 0, 0.1, poros); }
      else {
        archFlats(b, [[d, 0.02, 1.2, 2.0]], sh);
        archFrame(b, d, 0.02, 1.2, 2.0, poros);
        flats(b, [[d - 0.2, 0.05, 0.03, 1.8], [d + 0.2, 0.05, 0.03, 1.8]], tint(sh, -0.08), 0.065);
        holes(b, [[c - s * 1.9, 1.45, 0.16, 0.6]], poros);
        // above: a door to the balcony between two arched windows
        door(b, c, H1 + 0.06, 0.85, 1.75, { leaf: wood, jamb: poros });
        const W: Rect[] = [[c - 1.95, H1 + 0.75, 0.62, 1.15], [c + 1.95, H1 + 0.75, 0.62, 1.15]];
        archFlats(b, W, SHADE);
        for (const w of W) archFrame(b, w[0], w[1], w[2], w[3], poros, 'round', 0.13, 0.07);
      }
    });
    if (!cut) {
      const w = size(b, 'balcony', 1.3, 2.0, 1.55);
      bx(b, cx - w, cx + w, H1 - 0.04, H1 + 0.06, zf, zf + 0.85, wood);
      for (const x of [-w + 0.15, 0, w - 0.15]) bx(b, cx + x - 0.07, cx + x + 0.07, H1 - 0.2, H1 - 0.04, zf - 0.1, zf + 0.85, wood);
      railing(b, [cx - w, zf + 0.82], [cx + w, zf + 0.82], H1 + 0.06, 0.85, wood, 0.28, 0.06);
      for (const f of [1, -1]) railing(b, [cx + f * w, zf], [cx + f * w, zf + 0.82], H1 + 0.06, 0.85, wood, 0.28, 0.06);
    }
    onPlane(b, far, xo, (u) => { face(u(zb), u(cut ? zm : zf), 0.03, 1.8, 'far', 0.6); });
    onPlane(b, '-z', zb, (u) => {
      face(u(xo), u(xi), 0.03, 1.8, 'back', 0.8);
      if (!cut) holes(b, [[u(cx), H1 + 0.75, 0.55, 0.65]], wood);
    });
    onPlane(b, yard, xi, (u) => {
      face(u(zb), u(cut ? zm : zf), 0.03, H1 - 0.05, 'yd', 0.8);
      if (cut) face(u(zm), u(zf), 0.03, low - 0.05, 'ye', 0.8);
      door(b, u(-0.75), H1 + 0.06, 0.9, cut ? 0.95 : 1.75, { leaf: wood });
      if (!cut) holes(b, [[u(3.6), H1 + 0.8, 0.55, 0.7]], wood);
    });

    // ---- the wooden stair, its landing, and later a roofed gallery
    const n = 10, za = 3.3, zl = 0.15, gx = xi + s * 1.25, x0 = xi + s * 0.12, x1 = xi + s * 1.05, gz = late ? zb + 0.1 : -1.5;
    for (const x of [x0, x1]) b.beam([x, 0.02, za], [x, H1 - 0.05, zl], 0.08, 0.2, wood, Q);
    for (let i = 1; i < n; i++) bx(b, x0, x1, (H1 * i) / n - 0.05, (H1 * i) / n, za + ((zl - za) * i) / n - 0.16, za + ((zl - za) * i) / n + 0.14, tint(wood, 0.04));
    bx(b, xi, gx, H1 - 0.1, H1 + 0.03, gz, zl, wood);
    const posts = late ? [gz + 0.12, (gz + zl) / 2, zl - 0.12] : [gz + 0.12, zl - 0.12];
    for (const z of posts) post(b, gx - s * 0.1, z, 0.02, H1 - 0.1, 0.09, wood);
    railing(b, [gx - s * 0.03, gz], [gx - s * 0.03, zl], H1 + 0.03, 0.85, wood, 0.28, 0.06);
    railing(b, [xi, gz + 0.03], [gx, gz + 0.03], H1 + 0.03, 0.85, wood, 0.28, 0.06);
    if (late && !cut) {
      for (const z of posts) bx(b, gx - s * 0.17, gx - s * 0.03, H1 + 0.03, H2 - 0.62, z - 0.07, z + 0.07, wood);
      b.tileRoof(1.35, zl - gz + 0.1, 0.45, tile, { at: [(xi + gx) / 2, H2 - 0.62, (gz + zl) / 2], form: 'shed', high: s > 0 ? '-x' : '+x', ...roof, overhang: 0.12, wall: false });
    }

    if (cut) {
      // the upper room: hearth on the side away from the stair, benches, niches in the wall, a table laid
      const y = H1 + 0.05, w = xo + s * 0.5;
      beamEnds(b, Math.min(xo, xi) + 0.7, Math.max(xo, xi) - 0.7, H1 - 0.14, 0.8, zm + 0.1);
      bx(b, w, w + s * 0.35, y, Hu, -1.6, -0.3, inside);
      fire(b, [w + s * 0.7, y, -0.95], 0.28);
      bed(b, w + s * 0.1, w + s * 1.9, zb + 0.6, zb + 1.5, y, 0x7a3b3a, far);
      b.loose(() => { bx(b, cx + s * 0.2, xi - s * 0.6, y, y + 0.4, zb + 0.5, zb + 0.95, wood); });
      b.loose(() => { floors(b, [[cx - s * 0.1, cx + s * 1.9, -1.9, -0.3]], y + 0.02, 0x8a3f35); });
      table(b, cx + s * 0.9, -1.1, 1.0, 0.7, y, 0.5, P.oak);
      b.loose(() => { for (const [i, c] of [0xc9b98a, 0x6f8a4a, 0xe2dcc8].entries()) b.cyl(0.06, 0.08, c, { at: [cx + s * (0.6 + i * 0.3), y + 0.5, -1.05 - (i % 2) * 0.15], rTop: 0.13, segs: 6, ...Q }); });
      onPlane(b, '+z', zb + 0.5, () => flats(b, [[cx + 1.6, H1 + 0.5, 0.45, 0.45], [cx - 1.4, H1 + 0.5, 0.45, 0.45]], tint(inside, -0.22), 0.02));
      // the store: an arch carries the wall between, jars, a plastered bin, a loom
      onPlane(b, '+z', zm, () => { archFlats(b, [[cx, 0.05, 1.9, 1.95]], SHADE); archFrame(b, cx, 0.05, 1.9, 1.95, poros, 'round', 0.22, 0.07); });
      for (let i = 0; i < 4; i++) jar(b, [xo + s * 1.05, 0.05, 2.5 + i * 0.72], 0.27, i % 2 ? 0xb58a5a : P.terracotta, 1.35);
      bx(b, xi - s * 0.65, xi - s * 1.6, 0.05, 0.75, 2.1, 3.3, P.cisternPlaster);
      b.loose(() => { floors(b, [[xi - s * 0.77, xi - s * 1.48, 2.22, 3.18]], 0.77, P.barleyField); });
      b.loose(() => { for (const f of [0, 1.3]) bx(b, xi - s * 0.75 - 0.05, xi - s * 0.75 + 0.05, 0.05, 1.75, 4.0 + f, 4.1 + f, P.oak); });
      b.loose(() => { bx(b, xi - s * 0.75 - 0.06, xi - s * 0.75 + 0.06, 1.65, 1.77, 3.95, 5.45, P.oak); });
      b.loose(() => { onPlane(b, far, xi - s * 0.75, (u) => flats(b, [[u(4.7), 0.6, 1.05, 1.05]], 0xb5493a, 0.06)); });
      b.loose(() => { onPlane(b, yard, xi - s * 0.75, (u) => flats(b, [[u(4.7), 0.6, 1.05, 1.05]], 0xb5493a, 0.06)); });
    }

    // ---- the yard: a low kitchen at the back, a cistern for the rain, walls
    if (maybe(b, 'kitchen', 0.75)) {
      const kx = s * 1.6, kz = -4.6, kh = 2.1;
      block(b, kx, s * 5.4, 0, kh, -7.2, kz, tint(mortar, -0.02));
      b.tileRoof(3.8, 2.6, 0.7, tile, { at: [s * 3.5, kh, -5.9], ...roof, overhang: 0.18, wall: mortar });
      onPlane(b, '+z', kz, (u) => { face(u(kx), u(s * 5.4), 0.03, kh - 0.05, 'k', 0.8); door(b, u(s * 2.7), 0.03, 0.85, 1.65, { leaf: wood }); holes(b, [[u(s * 4.4), 1.2, 0.35, 0.4]], wood); });
      b.collider(3.8, 2.6, { at: [s * 3.5, 0, -5.9] });
    } else { b.tree(2.8, { at: [s * 4.0, 0, -5.4], kind: 'round', color: P.oliveLeaf }); }
    cisternHead(b, [s * 3.6, 0.03, -2.6], 0, { r: 0.45, h: 0.65, color: poros, trough: false });
    const wc = mix(stone, P.limewash, 0.15), lay = { stone: 1.0, course: 0.43 }, ga = s * 2.4, gb = s * 3.7, fs = s > 0 ? -1 : 1;
    yardWall(b, xi, 6.35, ga, 6.35, 1.75, wc, { foot: 1.35, stone, lay, show: fs, key: 'ga' });
    yardWall(b, gb, 6.35, s * 5.5, 6.35, 1.75, wc, { foot: 1.35, stone, lay, show: fs, key: 'gb' });
    yardWall(b, s * 5.35, 6.3, s * 5.35, -7.2, 1.5, wc, { foot: 1.0, stone, key: 'gc' });
    // behind the house the stump of an older wall still marks the plot
    yardWall(b, xo + s * 0.25, zb, xo + s * 0.25, -7.2, 1.1, tint(stone, -0.03), { foot: 0.8, stone, t: 0.55, key: 'gd' });
    yardWall(b, xo + s * 0.2, -7.1, s * 1.5, -7.1, 0.8, tint(stone, -0.03), { foot: 0.6, stone, t: 0.5, key: 'ge' });
    for (const x of [ga, gb]) bx(b, x - 0.17, x + 0.17, 0, 2.05, 6.12, 6.58, poros);
    bx(b, Math.min(ga, gb) - 0.25, Math.max(ga, gb) + 0.25, 2.05, 2.22, 6.1, 6.6, wood);
    b.group({ at: [ga + s * 0.18, 0, 6.3], rotY: s * 1.1 }, () => bx(b, 0, s * 0.95, 0.05, 1.9, -0.04, 0.04, P.oakDark));
    b.lasting(() => { b.cyl(0.24, 0.7, P.marble, { at: [s * 4.8, 0.02, 1.2], segs: 8, ...Q }); }); // a cut-down column for a seat
    if (late) citrusTree(b, 2.9, [s * 4.2, 0, 3.8], { fruit: 0xe08a2c });
    else if (maybe(b, 'tree', 0.6)) b.tree(2.8, { at: [s * 4.2, 0, 3.8], kind: 'round', color: oneOf(b, 'leaf', [0x6f8248, P.oliveLeaf]) });
    if (maybe(b, 'beds', 0.6)) for (let i = 0; i < 3; i++) floors(b, [[xo + s * (1.0 + i * 1.5), xo + s * (2.0 + i * 1.5), -6.5, -4.2]], 0.05, i % 2 ? 0x6f7f45 : 0x5f7440);
    if (maybe(b, 'goat', 0.4, false)) goat(b, [s * 3.2, 0.02, 0.2], s * 0.8);
    if (maybe(b, 'wash', 0.45)) washing(b, [s * 2.9, 1.9, -0.6], [s * 5.0, 1.9, -0.9], [0xe6dcc6, 0x4f6b7a, 0x8a3f35], 'w', 1.9);
    b.collider(6.2, zf - zb, { at: [cx, 0, (zb + zf) / 2] });
    b.collider(1.0, 3.0, { at: [(x0 + x1) / 2, 0, 1.8] });
    b.collider(Math.abs(ga - xi), 0.4, { at: [(ga + xi) / 2, 0, 6.35] });
    b.collider(1.8, 0.4, { at: [s * 4.6, 0, 6.35] });
    b.collider(0.4, 13.5, { at: [s * 5.35, 0, -0.45] });
  },
};
