import { P, bays, tint, type BuildingDef } from '@ah/kit';

/**
 * EXEMPLAR for the India region. Read this file (and georgian-chapel.ts in region-england) before
 * writing a building: it shows the conventions every generator follows (front faces +Z, `at` is the
 * base centre, card text style, feature anchors) and how the Indian primitives fit together.
 *
 * The one thing to settle before you start is HOW THE BUILDING SPANS AN OPENING, because in this
 * region it dates the building better than any ornament:
 *  - Trabeate: posts, brackets and flat stone beams. All stone building here before about 1200, and
 *    temples, houses and garden pavilions long after. A bay is as wide as a stone beam will reach,
 *    about 2 to 3 m; wide bracket arms shorten the span. Use `b.bracketPillar`, beams and slabs.
 *  - Arcuate: true arches and domes, which come with the Delhi Sultanate. They can span as far as you
 *    like but push outward, so they sit in thick walls. Use `b.archway`, `b.arcade`, `b.pishtaq`.
 *  - The builders of Akbar's time (1556 to 1605) used both at once. Here the hall is posts and
 *    beams, and the portal in its back wall is an arch. Keep the two apart, as they did: the arch
 *    belongs to the wall, and no pillar of the hall carries one.
 *
 * What else to notice:
 *  - Depth of shade is the design. The stone eave (chhajja) runs unbroken round the building and
 *    is the strongest line on it. Draw it before any ornament.
 *  - Colour comes from the stone. Vary red with `tint`, never with a new hue.
 *  - Small kiosks and leaf-shaped merlons make the skyline; the walls themselves stay flat, with
 *    shallow sunk panels.
 */
export const sandstonePavilion: BuildingDef = {
  id: 'sandstone-pavilion',
  name: 'Garden pavilion on the river',
  style: 'Mughal, Akbar’s reign',
  date: 'c. 1600',
  summary:
    'A pavilion at the river end of a nobleman’s garden, where he could sit in the shade and catch the breeze off the water. ' +
    'It is built of red sandstone almost as if it were timber: square pillars with wide bracket capitals carry flat stone beams and slabs, and a deep stone eave runs all the way round. ' +
    'The doorway from the garden is a different kind of building, a pointed arch in a tall frame, of a sort that came to India from Iran and Central Asia. ' +
    'Akbar’s builders at Agra and at Fatehpur Sikri, begun about 1571, used the two together. This is an invented example in their manner, not a copy of any one building.',
  materials: ['red sandstone', 'paler sandstone for inlay', 'lime mortar', 'lime plaster on the domes', 'gilt copper finials'],
  lookFor: [
    { label: 'Bracket capitals', note: 'Stone arms spread from the head of each pillar to shorten the gap the beam must cross. It is a way of building with posts and beams that was old in India long before the Mughals.', at: [1.2, 4.55, 3.95] },
    { label: 'Stone eave (chhajja)', note: 'Thin sloping slabs, held on brackets, keep high summer sun and monsoon rain off the hall.', at: [4.8, 4.95, 4.75] },
    { label: 'Pierced screen (jali)', note: 'A sheet of stone cut through in a pattern of stars. It lets in air and broken light, and people inside can look out without being seen.', at: [6.12, 2.9, -2.4] },
    { label: 'Roof kiosks (chhatris)', note: 'Small domed shelters on pillars. They had long been used in India, above all as memorials; Mughal builders set them on rooftops.', at: [-5.2, 7.9, 2.8] },
    { label: 'Arched portal', note: 'On the garden side a deep pointed arch stands in a tall rectangular frame. Its upper sides are almost straight, the shape called four-centred.', at: [0, 6.3, -5.2] },
    { label: 'Merlons (kangura)', note: 'A row of leaf-shaped points along the parapet. The form comes from fortress walls, but here it is only an edge to the sky.', at: [2.4, 6.0, 3.95] },
  ],
  build(b) {
    // ---- dimensions (metres). Set the bay first: it is the length of a stone beam
    const bay = 2.4;
    const xs = bays([bay, bay, bay, bay, bay]); // pillar lines across the front: -6 to 6
    const zs = bays([bay, bay, bay]); // front to back: -3.6 to 3.6
    const X = 6, Z = 3.6;
    const base = 1.2; // top of the plinth: the hall is measured up from here
    const post = 0.36;
    const pillarH = 3.55;
    const beam = 0.4;
    const roof = base + pillarH + beam; // underside of the roof slabs
    const slab = 0.3;
    const top = roof + slab; // the terrace on the roof

    const red = b.pick([P.sikriRed, tint(P.sikriRed, 0.02), tint(P.sikriRed, -0.02)]);
    const light = tint(red, 0.05); // the same stone where it is dressed smooth or catches the light
    const inlay = P.buffSandstone;

    // ---- the plinth, with moulded edges and a flight to the water side and to the garden side
    b.terrace(X * 2 + 3, Z * 2 + 3.6, base, red, {
      profile: 'sumeru',
      top: light,
      stairs: [{ side: '+z', w: 3.4 }, { side: '-z', w: 2.6 }],
    });

    // ---- TRABEATE: the hall. Pillars at every crossing except along the back, where there is a wall
    // (`low` draws the ones inside the hall, which are always in shade, with fewer triangles)
    b.bracketPillar(post, pillarH, red, { at: [0, base, 0], xs, zs: [Z], reach: 0.78, capH: 0.5 });
    b.bracketPillar(post, pillarH, red, { at: [0, base, 0], xs, zs: zs.slice(1, 3), reach: 0.78, capH: 0.5, low: true });
    // beams along every pillar line, one way over the other
    for (const z of zs) b.box(X * 2 + post, beam, post * 0.95, light, { at: [0, base + pillarH, z] });
    for (const x of xs) b.box(post * 0.9, beam * 0.92, Z * 2, light, { at: [x, base + pillarH, 0] });
    b.box(X * 2 + post + 0.1, slab, Z * 2 + post + 0.1, red, { at: [0, roof, 0] });

    // ---- the back wall: solid, in shallow panels, with the portal standing through the middle bay
    const pw = 4.0; // width of the portal
    const wallW = X + post / 2 - pw / 2;
    b.sym((s) => {
      const cx = s * (pw / 2 + wallW / 2);
      b.box(wallW, pillarH, 0.5, red, { at: [cx, base, -Z] });
      // blind arches face the garden and the hall alike
      for (const x of [-0.95, 0.95])
        for (const [facing, z] of [['-z', -Z - 0.27], ['+z', -Z + 0.27]] as const)
          b.archway(1.5, 2.6, light, { at: [cx + x, base + 0.45, z], facing, t: 0.14, open: 0.95, openH: 2.1, blind: tint(red, -0.03), frame: facing === '-z' });
    });

    // ---- the side bays next to the wall are closed with pierced screens; the rest stays open
    b.sym((s) => {
      // seen from both faces, so it has no backing: the light comes through
      b.jali(bay - post, pillarH - 0.55, light, { at: [s * X, base + 0.5, -Z + bay / 2], facing: s > 0 ? '+x' : '-x', pattern: 'star', backing: null, cell: 0.62 });
      b.box(post * 0.8, 0.5, bay - post, red, { at: [s * X, base, -Z + bay / 2] });
      b.box(post * 0.8, 0.06, bay - post, red, { at: [s * X, base + pillarH - 0.06, -Z + bay / 2] });
    });

    // ---- ARCUATE: the portal (pishtaq). It is a piece of thick wall, and carries its own arch
    b.pishtaq(pw, 6.6, 1.7, red, {
      at: [0, base, -Z - 0.6], facing: '-z', shape: 'four-centred',
      open: 2.4, openH: 5.2, recess: 1.0, door: { w: 1.3, h: 2.5, through: true },
      spandrel: light, surround: inlay, boss: P.makrana, inside: light, shafts: true, kangura: true, window: false,
    });

    // ---- the eave: continuous round the hall, broken only by the portal
    const eave = 1.35;
    const ey = roof + 0.02;
    // its brackets are no taller than the beam behind them: between pillars there is nothing else to hold them
    b.chhajja(X * 2 + post + 0.1, eave, light, { at: [0, ey, 0], d: Z * 2 + post + 0.1, only: ['+z', '+x', '-x'], spacing: 1.2, bracketH: beam });
    b.sym((s) => b.chhajja(wallW + 0.05, eave * 0.7, light, { at: [s * (pw / 2 + wallW / 2 + 0.03), ey, -Z - post / 2 - 0.05], facing: '-z', spacing: 1.2, bracketH: beam }));

    // ---- the roof terrace: a moulding, the merlons, and the kiosks
    b.box(X * 2 + post + 0.3, 0.16, Z * 2 + post + 0.3, light, { at: [0, top, 0] });
    b.kangura(X * 2 + post + 0.1, 0.62, red, { at: [0, top + 0.16, 0], d: Z * 2 + post + 0.1, spacing: 0.6 });
    const deck = top + 0.16;
    for (const x of [-1, 1])
      for (const z of [-1, 1]) {
        b.box(1.75, 0.5, 1.75, red, { at: [x * (X - 0.8), deck, z * (Z - 0.8)] });
        b.chhatri(1.5, 2.45, red, { at: [x * (X - 0.8), deck + 0.5, z * (Z - 0.8)], domeColor: P.chunam });
      }
    // the middle one is larger and eight-sided; its size earns it the detailed form
    b.box(4.0, 0.5, 4.0, red, { at: [0, deck, 0.2] });
    b.chhatri(3.3, 4.7, red, { at: [0, deck + 0.5, 0.2], sides: 8, detailed: true, domeColor: P.chunam, lotus: light });

    // ---- where people can walk and where they cannot
    // one block for each piece of solid wall; the portal and the open sides stay free
    b.sym((s) => {
      b.collider(wallW, 0.6, { at: [s * (pw / 2 + wallW / 2), 0, -Z] });
      b.collider(1.3, 1.7, { at: [s * 1.35, 0, -Z - 0.6] });
      b.collider(0.4, bay, { at: [s * X, 0, -Z + bay / 2] });
    });
  },
};
