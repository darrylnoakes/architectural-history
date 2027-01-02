import { P, charpoy, cow, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { A, F, H1, H2, Q, SHADE, band, bx, casement, corbels, courses, doorcase, eave, flats, floors, leaves, nicheLamp, oneOf, opening, patches, shell, shellOf, trait, washing, wire, type Shell } from './shared';

/** A small covered balcony on brackets, `w` wide, its floor at y: the everyday relation of a palace jharokha. */
function smallJharokha(b: Builder, m: Shell, x: number, y: number, w: number, stone: number, curved: boolean): void {
  const d = 0.72;
  corbels(b, [x - w / 2 + 0.16, x + w / 2 - 0.16], y - 0.1, F, d * 0.9, 0.55, stone);
  bx(b, x - w / 2 - 0.06, x + w / 2 + 0.06, y - 0.1, y, F, F + d + 0.05, stone, Q);
  bx(b, x - w / 2, x + w / 2, y, y + 0.7, F, F + d, tint(stone, 0.03), Q);
  flats(b, [[-w * 0.25, 0.12, w * 0.38, 0.46], [w * 0.25, 0.12, w * 0.38, 0.46]], tint(stone, -0.06), [x, y, F + d], '+z', 0.015);
  for (const k of [1, -1]) b.box(0.1, 1.0, 0.1, stone, { at: [x + k * (w / 2 - 0.05), y + 0.7, F + d - 0.05], ...Q });
  opening(b, w * 0.62, 1.75, 'four', SHADE, [x, y, F], '+z', 0.03);
  if (curved) {
    // the drooping Bengal roof, new in this country in the 1630s
    const n = 6, top: [number, number][] = [], bot: [number, number][] = [];
    for (let i = 0; i <= n; i++) {
      const u = -1 + (2 * i) / n;
      bot.push([u * (w / 2 + 0.22), 0.24 - 0.24 * u * u]);
      top.push([u * (w / 2 + 0.22), 0.52 - 0.42 * u * u]);
    }
    b.extrude([...bot, ...top.reverse()], d + 0.3, tint(m.wall, 0.03), { at: [x, y + 1.62, F + (d + 0.2) / 2], ...Q });
  } else {
    eave(b, x - w / 2 - 0.22, x + w / 2 + 0.22, y + 1.95, F, d + 0.4, stone);
  }
}

/** c. 1640: the Mughal town house in thin brick and lime. */
export const lakhauriHouse: BuildingDef = {
  id: 'lakhauri-house',
  name: 'House of lakhauri brick',
  style: 'Mughal town building',
  date: 'c. 1640',
  summary:
    'Peace and the traffic of the road between Agra and Delhi brought the town back to life, and by the 1600s a clerk, a priest or a shopkeeper who was doing well could build in brick again. Most people still lived in mud and thatch. ' +
    'The brick is lakhauri, small and only 2 or 3 cm thick, set in plenty of strong lime mortar and hidden under lime plaster. The house is thick-walled and closed to the lane, with its rooms round a court about three metres square and flat roofs for sleeping. ' +
    'From the new masonry of the mosques and palaces the ordinary builder took the pointed arch, the lime and the little balcony over the street, and left the domes to the court. Many old houses in Mathura and Agra still have this plan, though few can be dated so early.',
  materials: ['thin lakhauri bricks', 'lime mortar with brick dust', 'lime plaster and limewash', 'sandstone brackets and platforms', 'timber doors and shutters'],
  lookFor: [
    { label: 'Four-centred arch', note: 'The low pointed arch over the door, its upper sides nearly straight, is the usual arch of Mughal building. The older houses of the lane had flat lintels.', at: [1.5, 2.7, 7.8] },
    { label: 'Chabutra', note: 'Platforms either side of the door serve for sitting, selling and sleeping. They belong half to the house and half to the lane.', at: [-3.9, 0.7, 8.3] },
    { label: 'Balcony on brackets', note: 'A small jharokha lets the household see and catch the breeze without being much seen.', at: [0.2, 5.4, 8.3] },
    { label: 'Court', note: 'Every room opens to it. Arched rooms on the ground floor are cool by day.', at: [0, 0.6, 1.4] },
    { label: 'Terraces at two levels', note: 'Flat roofs of lime beaten over brick and timber, with parapets for privacy. The family lives up here on summer nights.', at: [0, 6.6, 4.6] },
  ],
  modelledOn: 'Generic; compare the older lanes of Mathura and Agra.',
  influences: ['arch-and-dome'],
  revisions: [
    { year: 1760, note: 'About the middle of the eighteenth century the front was plastered afresh with rows of shallow blind arches cut in cusps, the fashion of the Mughal court brought down to a lane.' },
    { year: 1938, note: 'In the 1930s electricity reached the towns of the district; Vrindavan had it in 1938. The lane now has its wire and the door an electric lamp on a bracket, and there is glass in the upper windows.' },
  ],
  build(b) {
    const m = shellOf(b);
    const { x0, x1, w, dx, s, wall } = m;
    shell(b, m);
    const stone = oneOf(b, 'stone', [P.sikriRed, P.buffSandstone, tint(P.sikriRed, 0.05)]);
    const wood = oneOf(b, 'wood', [P.oak, P.oakDark, P.tungOilWood, P.doorGreen]);

    // ---- the ground floor: platforms, the door in its arched frame, a shop or two high windows
    const ph = 0.55 + trait(b, 'plinth') * 0.15;
    const l0 = x0 + 0.05, r1 = x1 - 0.05;
    for (const [a, c] of [[l0, dx - 0.85], [dx + 0.85, r1]] as const) {
      if (c - a < 0.4) continue;
      bx(b, a, c, 0, ph - 0.1, F, F + 1.0, tint(P.lakhauri, 0.02), Q);
      bx(b, a - 0.03, c + 0.03, ph - 0.1, ph, F, F + 1.07, stone, Q);
    }
    b.box(1.5, 0.2, 0.9, stone, { at: [dx, 0, F + 0.45], ...Q });
    b.box(1.5, 0.2, 0.45, stone, { at: [dx, 0.2, F + 0.22], ...Q });
    doorcase(b, 1.9, 2.75, 0.2, tint(wall, 0.02), 1.15, 2.15, 'four', [dx, 0.35, F], '+z');
    band(b, 1.15, 2.15, 'four', 0.1, stone, [dx, 0.35, F + 0.2], '+z', 0.015);
    leaves(b, 1.15, 2.1, wood, [dx, 0.35, F], '+z', 0.03);

    const room = -s; // the side of the door where there is most wall
    const rx = (dx - s * 0.95 + (s > 0 ? x0 : x1)) / 2;
    const shop = trait(b, 'shop') < 0.4;
    if (shop) {
      // an open shop: the platform is its floor, boards let down over it at night
      opening(b, 2.0, 1.95, 'four', SHADE, [rx, ph, F], '+z', 0.03);
      band(b, 2.0, 1.95, 'four', 0.1, stone, [rx, ph, F], '+z', 0.05);
      b.loose(() => {
        for (const k of [-0.6, 0, 0.6]) b.box(0.42, 0.24, 0.42, [P.ochreWash, P.terracotta, P.leafDark][Math.round(k * 1.6) + 1], { at: [rx + k, ph, F + 0.45], ...Q });
        b.box(2.5, 0.05, 1.1, oneOf(b, 'awning', [P.reed, P.saffron, P.sindoor, P.cream]), { at: [rx, ph + 2.05, F + 0.5], rot: [0.28, 0, 0], ...Q });
      });
    } else {
      casement(b, 0.6, 0.8, stone, [rx - 0.75, 1.9, F], '+z', { bars: 4 });
      casement(b, 0.6, 0.8, stone, [rx + 0.75, 1.9, F], '+z', { bars: 4 });
    }
    nicheLamp(b, [dx + room * 1.15, 1.6, F], '+z');

    // ---- the upper floor: a string course, the balcony, arched windows with shutters
    bx(b, x0, x1, H1 - 0.02, H1 + 0.12, F, F + 0.1, stone, Q);
    const jx = trait(b, 'balcony') < 0.5 ? dx - s * 0.3 : (x0 + x1) / 2 - s * 0.5;
    const jw = 1.5 + trait(b, 'jw') * 0.7;
    smallJharokha(b, m, jx, H1 + 0.55, jw, stone, trait(b, 'roof') < 0.5);
    const slots: number[] = [];
    for (let x = x0 + 0.85; x < x1 - 0.5; x += 1.25) if (Math.abs(x - jx) > jw / 2 + 0.6) slots.push(x);
    for (const x of slots) {
      opening(b, 0.72, 1.45, 'four', wood, [x, H1 + 0.7, F], '+z', 0.03);
      band(b, 0.72, 1.45, 'four', 0.08, tint(wall, 0.04), [x, H1 + 0.7, F], '+z', 0.05);
      if (!b.since(1938)) flats(b, [[0, 0.75, 0.42, 0.4]], P.windowDark, [x, H1 + 0.7, F], '+z', 0.045);
    }
    // the cornice and front parapet
    eave(b, x0, x1, H2 - 0.02, F, 0.55, stone, { brackets: Math.round(w / 1.3) });
    bx(b, x0, x1, H2, H2 + 0.9, F - 0.22, F, wall);
    bx(b, x0 - 0.02, x1 + 0.02, H2 + 0.9, H2 + 0.98, F - 0.27, F + 0.05, tint(wall, 0.03), Q);

    // damp at the foot of the wall and plaster fallen from the brick
    const px = (x0 + x1) / 2;
    patches(b, [[-w * 0.3, 0.7], [w * 0.12, 2.75], [w * 0.36, 1.0]], P.lakhauri, [px, 0, F], '+z', 0.62);
    if (trait(b, 'bare') < 0.25) courses(b, w, H1 - 0.05, 0.16, P.lakhauri, [px, 0, F], '+z', 'front', 10, [0.18, 0.05]);

    // ---- on the roofs and in the lane
    if (trait(b, 'sleep') < 0.65) charpoy(b, [px + s * 1.4, H2 + 0.02, 6.3], 0.2);
    if (trait(b, 'wash') < 0.55) washing(b, [px - 1.3, H2 + 1.7, 6.9], [px + 1.4, H2 + 1.7, 6.7], 'cloth');
    if (trait(b, 'lane') < 0.35) cow(b, [rx, 0, F + 1.4], Math.PI / 2, { lying: true });
    const heads = trait(b, 'merlon') < 0.35;
    if (heads) {
      // a row of leaf-shaped merlons on the parapet of the better house
      const n = Math.round(w / 0.62);
      for (let i = 0; i < n; i++) opening(b, 0.44, 0.42, 'four', tint(wall, 0.03), [x0 + ((i + 0.5) * w) / n, H2 + 0.96, F - 0.1], '+z', 0);
    }
    floors(b, [[px - 0.7, px + 0.7, A + 2.9, A + 3.9]], H2 + 0.035, mix(P.wheatRipe, P.thatch, 0.3));

    // ---- 1760: the front plastered with blind cusped arches
    if (b.since(1760)) {
      const fresh = tint(mix(wall, P.chunam, 0.6), 0.0);
      const sunk = oneOf(b, 'sunk', [mix(fresh, P.distemperPink, 0.7), mix(fresh, P.ochreWash, 0.55), mix(fresh, P.distemperBlue, 0.6)]);
      const n = Math.round(w / 1.05);
      for (let i = 0; i < n; i++) {
        const x = x0 + ((i + 0.5) * w) / n;
        opening(b, 0.62, 0.62, 'cusped', sunk, [x, H2 + 0.14, F], '+z', 0.02);
        band(b, 0.62, 0.62, 'cusped', 0.07, fresh, [x, H2 + 0.14, F], '+z', 0.035);
        if (Math.abs(x - dx) > 1.25 && !(shop && Math.abs(x - rx) < 1.5)) {
          const lit = !shop && Math.abs(Math.abs(x - rx) - 0.75) < 0.6;
          if (!lit) {
            opening(b, 0.72, 1.9, 'cusped', sunk, [x, 0.85, F], '+z', 0.025);
            band(b, 0.72, 1.9, 'cusped', 0.08, fresh, [x, 0.85, F], '+z', 0.04);
          }
        }
      }
      for (const x of slots) band(b, 0.76, 1.5, 'cusped', 0.16, fresh, [x, H1 + 0.68, F], '+z', 0.06);
      opening(b, 0.5, 0.42, 'cusped', sunk, [dx, 2.62, F + 0.2], '+z', 0.02);
      bx(b, x0, x1, H1 + 0.12, H1 + 0.42, F, F + 0.05, sunk, Q);
    }

    // ---- 1938: a wire, a lamp, glass
    if (b.since(1938)) {
      const lx = dx + s * 0.95;
      b.beam([lx, 3.0, F], [lx, 3.25, F + 0.75], 0.04, 0.04, P.iron, Q);
      b.cone(0.2, 0.14, P.iron, { at: [lx, 3.12, F + 0.75], segs: 6, ...Q });
      b.box(0.1, 0.12, 0.1, P.windowLit, { at: [lx, 3.02, F + 0.75], ...Q });
      b.light([lx, 0, F + 0.9], 3.6, 0xffdca0);
      b.box(1.1, 0.07, 0.07, P.oakDark, { at: [x0 + 0.5, H2 + 1.55, F - 0.3], ...Q });
      b.box(0.06, 1.9, 0.06, P.iron, { at: [x0 + 0.5, H2, F - 0.3], ...Q });
      wire(b, [x0 + 0.1, H2 + 1.62, F - 0.3], [-4.5, H2 + 1.5, F + 0.6], 0.05);
      wire(b, [x0 + 0.9, H2 + 1.62, F - 0.3], [4.5, H2 + 1.5, F + 0.6], 0.35);
      for (const x of slots) casement(b, 0.5, 1.0, tint(P.doorGreen, 0.12), [x, H1 + 0.76, F], '+z', { bars: 2 });
    }
  },
};
