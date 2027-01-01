import { P, donkey, mix, tint, type BuildingDef } from '@ah/kit';
import { Q, SHADE, STRAW, bench, bx, doorSide, drying, flats, flight, floors, heap, jar, lampNiche, logEnds, maybe, mudBlock, mudWall, oneOf, onFace, oven, patches, shelter, slits, stalks, trait, washing, type Block, type Rect } from './shared';

/** c. 1250: rooms round a small court, with a loggia to the north and a wind catcher. */
export const portHouse: BuildingDef = {
  id: 'port-house',
  name: 'Court house of the river port',
  style: 'Ayyubid and Mamluk vernacular',
  date: 'about 1250',
  summary:
    'The road to the Red Sea has made the town rich in a small way, and a trader’s family builds round a court of its own. From the lane there is only a blank wall, a door and barred windows. The passage behind the door turns a corner, so that nobody in the lane can see the women and children of the house. ' +
    'On the south side of the court an open arched room, a loggia, faces the cool north wind, and a wind catcher on the roof sends the same wind down into the rooms behind. ' +
    'Fired brick, dearer than mud, goes where it is needed most: corners, arches and the door. Almost nothing is left of ordinary houses of these years in Upper Egypt, so much here is borrowed from further away.',
  materials: ['sun-dried mud brick', 'fired brick', 'mud and lime plaster', 'palm logs', 'wooden grilles'],
  lookFor: [
    { label: 'Loggia', note: 'Arches of fired brick open from the court into a deep shaded room that faces north, away from the sun.', at: [0, 3.0, -0.5] },
    { label: 'Wind catcher', note: 'A malqaf: a hood on the roof, open to the north, over a shaft that leads the breeze down into the best room.', at: [-2.4, 8.9, -3.2] },
    { label: 'Bent entrance', note: 'The street door and the door into the court are out of line with each other.', at: [2.6, 1.7, 7.9] },
    { label: 'Fired-brick corners', note: 'Red brick, bonded into the mud brick at the corners and round the door, where walls wear away first.', at: [4.3, 3.2, 7.7] },
    { label: 'Wooden grilles', note: 'Plain crossed bars. The screens of turned wood seen on later houses belonged to richer ones, if to any here.', at: [1.2, 4.9, 7.7] },
  ],
  modelledOn:
    'Generic and partly conjecture. The court with an arched room on it follows houses excavated at Fustat, beside modern Cairo; the scale and the plain mud-brick walls owe something to the thirteenth-century houses at Quseir al-Qadim on the Red Sea, dug by teams from Chicago (1978 to 1982) and Southampton (1999 to 2003).',
  build(b) {
    const s = doorSide(b);
    const mud = oneOf(b, 'mud', [P.mudPlasterNile, mix(P.mudPlasterNile, P.limewashNile, 0.45), mix(P.mudPlasterNile, P.mudBrickEgypt, 0.5), tint(P.mudPlasterNile, -0.04)]);
    const red = P.romanBrickEgypt, wood = tint(P.palmLog, -0.08);
    const zf = 7.8, z1 = 4.2, z0 = -0.7, zl = -2.3, zb = -5.3, cw = 2.05;
    const span = (from: number, to: number): [number, number] => [Math.min(from, to), Math.max(from, to)];
    const h1 = 3.55, h2 = 6.5 + (b.variant ? trait(b, 'h2') * 0.4 : 0), hb = 7.1 + (b.variant ? trait(b, 'hb') * 0.4 : 0);
    const o = { lean: 0.018 };

    // ---- the ranges round the court
    const fa = mudBlock(b, ...span(0.1 * s, s * 4.5), z1, zf, h2, mud, { ...o, key: 'fa' });
    const tallFront = maybe(b, 'full', 0.35, false); // both halves of the front two storeys high
    const fb = mudBlock(b, ...span(-s * 4.5, 0.1 * s), z1, zf, tallFront ? h2 - 0.2 : h1, tint(mud, -0.012), { ...o, key: 'fb' });
    const sa = mudBlock(b, ...span(s * cw, s * 4.5), zl, z1, maybe(b, 'sa', 0.6, false) ? h2 - 0.35 : h1, tint(mud, -0.02), { ...o, key: 'sa' });
    const sb = mudBlock(b, ...span(-s * 4.5, -s * cw), zl, z1, h1 - 0.1, tint(mud, 0.012), { ...o, key: 'sb' });
    const bk = mudBlock(b, -4.5, 4.5, zb, zl, hb, mud, { ...o, key: 'bk' });

    // ---- the lane front
    const dx = s * 2.6;
    /** Red brick toothed into the corner of a front, u at the corner and k the way inward. */
    const quoin = (u: number, k: 1 | -1, h: number) => {
      const r: Rect[] = [];
      for (let y = 0, i = 0; y < h - 0.5; y += 0.42, i++) { const w = i % 2 ? 0.34 : 0.62; r.push([u + (k * w) / 2, y, w, 0.42]); }
      flats(b, r, red, 0.014);
    };
    onFace(b, fa, '+z', () => {
      quoin(s * 4.4, s > 0 ? -1 : 1, h2);
      b.archWall(2.0, 2.95, 0.2, red, { at: [dx, 0, 0.03], openings: 1, openW: 1.15, openH: 2.35, shape: 'pointed', ...Q });
      flats(b, [[dx, 0, 1.15, 2.3]], wood, 0.012);
      flats(b, [[dx, 0, 0.04, 2.3], [dx, 0.5, 1.1, 0.07], [dx, 1.15, 1.1, 0.07], [dx, 1.75, 1.1, 0.07]], tint(P.iron, 0.1), 0.02);
      lampNiche(b, dx - s * 1.45, 1.5);
      slits(b, [[s * 1.2, 4.35, 0.8, 1.0], [s * 3.3, 4.35, 0.8, 1.0]], 4, wood);
      flats(b, [[s * 1.2, 4.67, 0.8, 0.05], [s * 1.2, 5.0, 0.8, 0.05], [s * 3.3, 4.67, 0.8, 0.05], [s * 3.3, 5.0, 0.8, 0.05]], wood, 0.055);
      logEnds(b, Math.min(s * 0.5, s * 4.1), Math.max(s * 0.5, s * 4.1), h2 - 0.72, 0.9);
      patches(b, [[s * 0.75, 0.2, 1.0, 1.3]], P.mudBrickEgypt);
    });
    onFace(b, fb, '+z', () => {
      quoin(-s * 4.4, s > 0 ? 1 : -1, fb.h);
      slits(b, [[-s * 1.3, 2.05, 0.5, 0.5], [-s * 3.0, 2.05, 0.5, 0.5]], 3, wood);
      if (tallFront) slits(b, [[-s * 1.3, 4.35, 0.8, 1.0], [-s * 3.2, 4.35, 0.8, 1.0]], 4, wood);
      patches(b, [[-s * 2.4, 0.3, 2.2, 1.1]], tint(mud, -0.05));
      logEnds(b, Math.min(-s * 0.4, -s * 4.1), Math.max(-s * 0.4, -s * 4.1), fb.h - 0.72, 0.9);
    });

    // ---- the court: a paved floor, the loggia on its south side, doors that do not face the lane's
    floors(b, [[-cw, cw, z0 - 1.6, z1]], 0.03, tint(P.mudBrickPale, 0.03));
    const la = 3.45;
    b.archWall(cw * 2, la, 0.36, red, { at: [0, 0, z0], openings: 3, openW: 1.02, openH: 2.65, shape: 'pointed', ...Q });
    bx(b, -cw, cw, la - 0.05, la + 0.14, zl - 0.1, z0 + 0.25, tint(mud, 0.02));
    bx(b, -cw, cw, la + 0.14, la + 0.55, z0 - 0.12, z0 + 0.14, tint(mud, 0.03));
    onFace(b, bk, '+z', () => {
      flats(b, [[0, 0, 1.0, 2.1]], SHADE, 0.05);
      flats(b, [[-0.9, la + 0.14, 0.85, 1.8]], SHADE, 0.04);
      slits(b, [[0.9, la + 0.95, 0.8, 0.95]], 4, wood);
      slits(b, [[-3.3, hb - 1.5, 0.6, 0.6], [3.3, hb - 1.5, 0.6, 0.6]], 3, wood);
      logEnds(b, -4, 4, hb - 0.72, 1.1);
    });
    bench(b, -cw + 0.05, -cw + 0.75, zl + 0.05, z0 - 0.3, 0.45, P.limewashNile, 0.03);
    const inner = (k: Block, f: '-z' | '+x' | '-x', w: number, open: boolean) => onFace(b, k, f, (u) => flats(b, [[u(w), 0.03, 0.9, 1.95]], open ? SHADE : wood, 0.045));
    inner(fb, '-z', -s * 1.2, true);
    inner(sa, s > 0 ? '-x' : '+x', 1.6, false);
    inner(sb, s > 0 ? '+x' : '-x', 1.0, false);
    onFace(b, fa, '-z', (u) => slits(b, [[u(s * 1.1), 4.4, 0.7, 0.9]], 3, wood));
    // a stair from the court to the low roofs
    flight(b, 0.8, h1 - 0.5, 3.3, 10, tint(mud, 0.02), [-s * (cw - 0.42), 0.03, z1 - 0.1]);
    jar(b, [s * 1.55, 0.03, 0.3], 0.3, P.mudBrickPale, 1.2);
    b.light([0, 0.03, -1.4], 2.2, 0xff9a48);
    b.loose(() => b.box(0.12, 0.2, 0.12, P.windowLit, { at: [0.51, 2.3, z0 - 0.5], ...Q }));

    // ---- the party walls and the back
    for (const [k, f, z] of [[bk, '+x', -3.8], [bk, '-x', -3.8], [sa, s > 0 ? '+x' : '-x', 1], [sb, s > 0 ? '-x' : '+x', 1], [fa, s > 0 ? '+x' : '-x', 6], [fb, s > 0 ? '-x' : '+x', 6]] as const)
      onFace(b, k, f, (u) => patches(b, [[u(z), 0.4, 2.0, 1.2]], tint(mud, -0.05)));
    onFace(b, bk, '-z', (u) => {
      flats(b, [[u(s * 1.0), 0, 0.95, 1.95]], wood, 0.04);
      slits(b, [[-2.4, 4.4, 0.6, 0.7], [0.4, 4.4, 0.6, 0.7], [2.9, 4.4, 0.6, 0.7]], 3, wood);
      patches(b, [[-2.2, 0.3, 2.3, 1.3], [2.2, 2.1, 2.0, 1.0]], P.mudBrickEgypt);
      logEnds(b, -4, 4, hb - 0.72, 1.9, 0.16);
    });

    // ---- the roofs: the wind catcher, a stair hut, shelter, washing, crops
    const r = bk.roof;
    b.malqaf(1.5, 2.3 + (b.variant ? trait(b, 'mal') * 0.5 : 0), mix(mud, P.limewashNile, 0.4), { at: [-s * 2.4, r, -3.7], facing: '+z', d: 1.5, bars: P.palmLog, ...Q });
    const hut = mudBlock(b, ...span(s * 1.9, s * 4.0), -4.9, -2.9, 2.1, tint(mud, 0.015), { y0: r, parapet: 0.12, dip: 0.02, key: 'hut' });
    onFace(b, hut, s > 0 ? '-x' : '+x', (u) => flats(b, [[u(-3.9), 0.02, 0.75, 1.65]], SHADE));
    const up = oneOf(b, 'roof', ['mats', 'crops', 'wash', 'mats']);
    if (up === 'mats') shelter(b, ...span(-s * 4.0, -s * 1.2), 4.9, 7.2, fb.roof, 1.85);
    if (up === 'crops') drying(b, -s * 2.4, 6, fb.roof, 2.8, 2, oneOf(b, 'crop', [0x7a3f28, P.reliefYellow, P.wheatStubble]));
    if (up === 'wash') washing(b, [-s * 4.0, fb.roof + 1.8, 6], [-s * 0.6, fb.roof + 1.8, 6.2], [P.linenSail, P.egyptianBlue, P.white], 'cloth', 1.8);
    if (maybe(b, 'fuel', 0.6)) stalks(b, [-s * 3.3, sb.roof, 1.2], 2.4, 3, STRAW, Math.PI / 2);
    jar(b, [s * 0.9, fa.roof, 7.0], 0.24, P.terracotta, 1.2);

    // ---- the yard behind, for beasts, fuel and the oven
    floors(b, [[-4.4, 4.4, -7.9, zb]], 0.02, tint(P.desertSand, -0.14));
    const yh = 2.0, yc = mix(mud, P.mudBrickEgypt, 0.6);
    mudWall(b, 4.32, -7.8, 4.32, zb, yh, yc);
    mudWall(b, -4.32, zb, -4.32, -7.8, yh, yc);
    mudWall(b, 4.4, -7.75, -4.4, -7.75, yh, yc);
    b.group({ at: [0, 0, -7.92], rotY: Math.PI }, () => flats(b, [[-s * 2.6, 0, 1.2, 1.8], [-s * 2.6, 1.8, 1.6, 0.16]], P.palmLog, 0.02));
    b.group({ at: [0, 0, -7.58] }, () => flats(b, [[s * 2.6, 0, 1.2, 1.8]], SHADE, 0.02));
    oven(b, [-s * 3.4, 0, -6.4], 0.55, s * 1.3, tint(P.mudBrickEgypt, -0.03), true);
    if (maybe(b, 'ass', 0.6)) donkey(b, [s * 0.2, 0, -6.6], s * 1.4, { panniers: maybe(b, 'load', 0.4) });
    heap(b, [-s * 1.9, 0, -7.0], 0.6, 0.45, STRAW);

    b.collider(9, zf - z1, { at: [0, 0, (zf + z1) / 2] });
    b.sym((k) => b.collider(4.5 - cw, z1 - zl, { at: [k * (cw + (4.5 - cw) / 2), 0, (z1 + zl) / 2] }));
    b.collider(9, zl - zb, { at: [0, 0, (zl + zb) / 2] });
    b.sym((k) => b.collider(0.4, 2.6, { at: [k * 4.3, 0, -6.5] }));
    b.collider(9, 0.4, { at: [0, 0, -7.75] });
  },
};
