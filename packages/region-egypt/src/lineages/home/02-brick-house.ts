import { P, donkey, mix, tint, type BuildingDef } from '@ah/kit';
import { Q, SHADE, STRAW, bench, bx, door, doorSide, drying, flats, flight, floors, goat, jar, ladder, logEnds, maybe, mudBlock, mudWall, oneOf, onFace, oven, patches, quern, sagLines, shelter, silo, slits, stalks, trait } from './shared';

/** c. 2900 BC: narrow rooms of mud brick at the back of a walled yard. */
export const brickHouse: BuildingDef = {
  id: 'brick-house',
  name: 'Mud-brick house with a yard and silos',
  style: 'Early Dynastic to Middle Kingdom vernacular',
  date: 'about 2900 BC',
  summary:
    'River mud mixed with sand and chopped straw, pressed in a wooden mould and dried in the sun, makes a brick that can be laid in straight, thick walls. Rooms now have corners and can stand side by side, and houses crowd together on the town’s mound. ' +
    'The plot is a walled strip. The family cooks, grinds and keeps its animals in the yard in front, where round silos hold the grain; behind are two or three narrow rooms under a roof of palm logs and mud. ' +
    'Houses of this kind were built, with small changes, for some fifteen hundred years.',
  materials: ['sun-dried mud brick', 'mud plaster', 'palm logs', 'reed mats'],
  lookFor: [
    { label: 'Silos', note: 'Round bins of mud brick for barley and emmer wheat, filled through a hatch near the top and emptied through a little door at the foot.', at: [-3.1, 2.2, 1.7] },
    { label: 'Palm-log roof', note: 'Logs of date palm, then mats, then a thick coat of mud. The ends of the logs show in the wall. Palm wood is weak, so rooms are only about three metres wide.', at: [1.9, 2.75, 0.1] },
    { label: 'High slit window', note: 'One or two small openings near the roof, without glass, let in a little light and let out smoke and heat.', at: [-2.9, 2.0, 0.1] },
    { label: 'Bread oven', note: 'A clay oven for flat bread, beside the quern on which someone ground flour for hours each day.', at: [-3.2, 1.0, 6.2] },
    { label: 'Yard door', note: 'A wooden leaf in a jamb of mud, the only opening to the lane.', at: [2.3, 1.7, 7.9] },
  ],
  modelledOn:
    'Generic, from houses excavated at Elephantine and Edfu. The roof stair and shelter follow the pottery "soul houses" of about 2000 BC, small models set by graves: Flinders Petrie found many at Rifa, near Asyut, in 1907.',
  revisions: [
    { year: -2300, note: 'By about 2300 BC the roof is a second yard: an outside stair of mud brick leads up to it, and a shelter of poles and mats gives shade. The stair and the shelter are shown as pottery house models have them a few centuries later.' },
    { year: -1850, note: 'By about 1850 BC the back room has a barrel vault of mud brick in place of its log roof. The bricks are laid in leaning rings against the end wall, so no timber is needed to hold them up while the mud dries. Such vaults had been built over tombs and stores for a thousand years.' },
  ],
  build(b) {
    const s = doorSide(b);
    const mud = oneOf(b, 'mud', [P.mudPlasterNile, mix(P.mudPlasterNile, P.mudBrickEgypt, 0.5), tint(P.mudPlasterNile, -0.05), P.mudBrickPale]);
    const h1 = 2.85 + (b.variant ? trait(b, 'h1') * 0.35 : 0.1), h2 = 2.6 + (b.variant ? trait(b, 'h2') * 0.3 : 0.05);
    const split = -s * (b.variant ? 0.6 + trait(b, 'split') * 1.6 : 1.2); // the wall between the two rooms

    floors(b, [[-4.4, 4.4, -0.1, 7.8]], 0.02, tint(P.desertSand, -0.11));
    // ---- the rooms: one on each side of `split`, and a narrow one across the back
    const wide = s > 0 ? mudBlock(b, split, 4.5, -5.4, 0, h1, mud, { key: 'w' }) : mudBlock(b, -4.5, split, -5.4, 0, h1, mud, { key: 'w' });
    const slim = s > 0 ? mudBlock(b, -4.5, split + 0.12, -5.4, -0.03, h2, tint(mud, -0.015), { key: 'n' }) : mudBlock(b, split - 0.12, 4.5, -5.4, -0.03, h2, tint(mud, -0.015), { key: 'n' });
    const wm = (wide.x0 + wide.x1) / 2, sm = (slim.x0 + slim.x1) / 2;
    onFace(b, wide, '+z', () => {
      logEnds(b, wide.x0 + 0.5, wide.x1 - 0.5, h1 - 0.62, 0.72);
      door(b, wm - s * 0.9, 0, 0.85, 1.75, { leaf: maybe(b, 'leaf', 0.5) ? P.palmLog : undefined, jamb: tint(mud, 0.05), lintel: P.palmLog, jw: 0.2 });
      patches(b, [[wm + s * 1.5, 0.4, 1.5, 0.9]], tint(mud, -0.05));
    });
    onFace(b, slim, '+z', () => {
      logEnds(b, slim.x0 + 0.5, slim.x1 - 0.5, h2 - 0.62, 0.72);
      slits(b, [[sm, h2 - 1.25, 0.5, 0.36]], 2);
    });
    // the blank party walls: old and new plaster, the brick showing low down
    for (const [k, f] of [[wide, s > 0 ? '+x' : '-x'], [slim, s > 0 ? '-x' : '+x']] as const)
      onFace(b, k, f, (u) => {
        patches(b, [[u(-1.4), 1.2, 1.7, 1.0], [u(-3.9), 0.2, 1.9, 0.8]], P.mudBrickEgypt);
        sagLines(b, u(-3.9) - 0.6, u(-3.9) + 0.6, [0.4, 0.55, 0.7], 0, tint(P.mudBrickEgypt, -0.07), 0.03, 0.02);
      });

    // ---- the yard: walls, the door to the lane, silos, oven, quern, jars
    const yh = 1.95;
    const gx = s * 2.3;
    mudWall(b, 4.32, 0, 4.32, 7.8, yh, mud);
    mudWall(b, -4.32, 7.8, -4.32, 0, yh, mud);
    const [g0, g1] = [gx - 0.75, gx + 0.75];
    mudWall(b, -4.4, 7.72, g0, 7.72, yh, mud);
    mudWall(b, g1, 7.72, 4.4, 7.72, yh, mud);
    bx(b, g0 - 0.12, gx - 0.45, 0, 2.05, 7.48, 7.98, tint(mud, 0.03));
    bx(b, gx + 0.45, g1 + 0.12, 0, 2.05, 7.48, 7.98, tint(mud, 0.03));
    bx(b, g0 - 0.2, g1 + 0.2, 2.0, 2.2, 7.45, 8.0, P.palmLog);
    for (const [z, r] of [[7.76, 0], [7.68, Math.PI]] as const) b.group({ at: [gx, 0, z], rotY: r }, () => flats(b, [[0, 0, 0.9, 2.0]], r ? SHADE : P.palmLog, 0.02));
    b.group({ at: [gx, 0, 7.76] }, () => flats(b, [[-0.15, 0, 0.03, 2.0], [0.15, 0, 0.03, 2.0], [0, 0.4, 0.9, 0.09], [0, 1.45, 0.9, 0.09]], tint(P.palmLog, -0.1), 0.04));

    const two = maybe(b, 'silos', 0.65);
    const r1 = 0.95 + (b.variant ? trait(b, 'silo') * 0.15 : 0.05);
    silo(b, [-s * 3.05, 0, 1.55], r1, r1 * 2.2, s * 0.7, tint(mud, 0.02));
    if (two) silo(b, [-s * 3.2, 0, 3.6], 0.8, 1.75, s * 1.1, tint(mud, -0.03));
    oven(b, [-s * 3.25, 0, 6.3], 0.55, s * 1.5, tint(P.mudBrickEgypt, -0.05), true);
    quern(b, [-s * 1.9, 0, 5.2]);
    for (let i = 0, n = b.variant ? 1 + Math.floor(trait(b, 'jars') * 3) : 3; i < n; i++) jar(b, [s * (0.4 - i * 0.55), 0, 0.5 + (i % 2) * 0.2], 0.24 - (i % 2) * 0.04, i % 2 ? P.terracotta : P.mudBrickPale, 1.25);
    if (maybe(b, 'shade', 0.45, false)) shelter(b, Math.min(-s * 4.2, -s * 1.9), Math.max(-s * 4.2, -s * 1.9), 5.2, 7.4, 0, 2.0);
    const beast = oneOf(b, 'beast', ['donkey', 'goats', 'none', 'donkey']);
    if (beast === 'donkey') donkey(b, [-s * 0.3, 0, 6.6], s * 1.2);
    if (beast === 'goats') for (const i of [0, 1]) goat(b, [s * (0.2 - i * 0.9), 0, 3.4 + i * 0.7], 1 + i * 2, i ? 0x5c4636 : 0xb79f80);

    // ---- the roof
    const roofW = wide.roof;
    if (maybe(b, 'fuel', 0.6)) stalks(b, [wm + s * 1.0, roofW, -4.4], 2.2, 4, STRAW);
    if (maybe(b, 'dry', 0.5)) drying(b, sm, -2.6, slim.roof, 1.7, 1.9, oneOf(b, 'crop', [0x7a3f28, P.wheatStubble, P.reliefYellow]));
    jar(b, [wide.x0 + 0.7, roofW, -0.8], 0.2);

    // the back room: a flat roof at first, a vault from the Middle Kingdom
    const hb = 2.35;
    const vault = b.since(-1850);
    const back = mudBlock(b, -4.5, 4.5, -7.85, -5.3, hb, tint(mud, -0.02), { key: 'b' });
    if (vault) {
      b.brickVault(2.3, 8.6, 1.25, tint(P.mudBrickEgypt, 0.04), { at: [0, hb - 0.2, -6.58], axis: 'x', front: 'wall', back: 'wall', rings: 5, low: true, ...Q });
    }
    onFace(b, back, '-z', () => {
      if (!vault) logEnds(b, -3.9, 3.9, hb - 0.62, 1.1, 0.16);
      slits(b, [[-1.6, hb - 1.15, 0.4, 0.34], [2.2, hb - 1.15, 0.4, 0.34]], 1);
      patches(b, [[0.4, 0.3, 2.0, 0.9], [-3.3, 0.9, 1.3, 0.8]], tint(mud, -0.06));
    });

    // the way up: a ladder, then a stair of mud brick, and a shelter on the roof
    if (b.since(-2300)) {
      flight(b, 0.85, roofW, 3.5, 10, tint(mud, 0.01), [s * 3.7, 0, 3.55]);
      bx(b, s * 3.7 - 0.5, s * 3.7 + 0.5, h1 - 0.42, h1 + 0.12, -0.42, 0.03, tint(mud, -0.05));
      shelter(b, wm - 1.35, wm + 1.35, -3.6, -1.2, roofW, 1.85);
      b.loose(() => bench(b, wm - 1.0, wm + 0.2, -3.2, -2.5, 0.25, tint(P.reedMat, -0.05), roofW));
    } else ladder(b, [s * 3.5, 0, 1.0], [s * 3.5, h1 + 0.4, -0.1]);

    b.collider(9, 8, { at: [0, 0, -4] });
    b.sym((k) => b.collider(0.4, 7.8, { at: [k * 4.3, 0, 3.9] }));
    const [l, r] = [g0 + 4.5, 4.5 - g1];
    b.collider(l + 0.3, 0.45, { at: [-4.5 + l / 2 + 0.15, 0, 7.72] });
    b.collider(r + 0.3, 0.45, { at: [4.5 - r / 2 - 0.15, 0, 7.72] });
    b.collider(2, 2, { at: [-s * 3.05, 0, 1.55] });
  },
};
