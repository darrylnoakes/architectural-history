import { P, batterTop, tint, type BuildingDef } from '@ah/kit';

/**
 * EXEMPLAR for the Egypt region. Read this file (and georgian-chapel.ts in region-england) before
 * writing a building: it shows the conventions every generator follows (front faces +Z, `at` is the
 * base centre, card text style, feature anchors) and how the Egyptian primitives fit together.
 *
 * The one thing to settle before you start is WHO THE BUILDING IS FOR, because for three thousand
 * years that decides what it is made of. The gods and the dead have stone; the living, kings
 * included, have river mud. Then keep to the few rules of the Pharaonic manner in stone:
 *  - Batter. Outer walls lean inward (1 in 12 to 1 in 8) and inner faces stand upright. Use
 *    `b.batterWall`; a plain box reads as modern at once.
 *  - Roll and hollow cornice. A round moulding (torus) runs up every corner and along the top, and
 *    over it the cavetto curves out to a flat edge. They finish every wall and every doorway. Draw
 *    them before any other ornament: they are the strongest lines on the building.
 *  - Posts and slabs. Nothing in stone is arched before the Romans. A stone beam reaches 2 to 3 m, seldom
 *    more than 4, so bays are narrow and halls are full of columns. Roofs are flat slabs.
 *  - Columns are plants: papyrus, lotus, palm, and from the Ptolemies mixed bunches (composite). Their
 *    capitals differ from one to the next, but in pairs across the axis.
 *  - Colour lies in flat bands and panels, in five or six earths and one blue. No figures, no writing:
 *    relief is a panel of plain colour.
 *
 * What changes for MUD BRICK: walls are thicker, plain and plastered; openings are few, small and
 * high; the cornice and the roll are left out (or kept for the one stone doorway); a room is as wide as a palm
 * log reaches, 2.5 to 3 m, or has a leaning barrel vault (`b.brickVault`). See `mud-brick-demo` in kit-demo.ts.
 *
 * What changes for the ISLAMIC CENTURIES: walls stand upright and the arch and the dome do the
 * work, so none of this file applies. Take `b.pishtaq`, `b.archway`, `b.ablaq`, `b.indoDome` and
 * `b.minaret` with their Cairene options. See `cairene-demo`. Old temple columns do turn up in
 * those buildings, reused, and never two alike.
 */
export const birthHouse: BuildingDef = {
  id: 'birth-house',
  name: 'Birth house of the temple',
  style: 'Ptolemaic and early Roman Egyptian',
  date: 'c. 100 BC',
  summary:
    'A small temple in front of a great one, where the birth of the god’s child was celebrated each year. ' +
    'The child stood for the living king as well, so foreign rulers had reason to build here: the one at Edfu was built under the Ptolemies, a Greek family, and the later one at Dendera under the Roman emperors. ' +
    'The rooms inside are small, dark and closed. Round them runs an open walk of columns joined by half-height walls, which lets the building be seen but not entered. ' +
    'Champollion, who read the hieroglyphs in 1822, gave this kind of building its modern name, mammisi. This is an invented example, not a copy of any one of them.',
  materials: ['sandstone', 'lime and gypsum plaster in thin coats', 'mineral paints', 'cedar doors', 'copper fittings'],
  lookFor: [
    { label: 'Composite capitals', note: 'Each capital is a bunch of flowers and leaves carved in tiers. Neighbours differ, a habit of the last centuries of temple building; older halls repeat one or two plants.', at: [4.8, 5.1, 2.3] },
    { label: 'Tall blocks (abaci)', note: 'Between capital and beam stands a high square block. At some birth houses these carry the image of Bes, a household god who protected women in childbirth.', at: [-1.6, 6.15, 8.15] },
    { label: 'Screen walls', note: 'Low walls join the columns, topped by a row of blocks where a carved temple would have rearing cobras. They mark off sacred ground without shutting out the light.', at: [5.35, 3.0, -3.0] },
    { label: 'Broken lintel', note: 'The beam over this doorway is left open in the middle, as was usual in screen walls. It may have let tall standards or a shrine on poles pass through.', at: [0, 5.35, 7.9] },
    { label: 'Roll and hollow cornice', note: 'A round moulding runs up the corners and along the top, and above it the stone curves out like a row of bending leaves. Both probably copy older walls of reeds and mud.', at: [2.9, 9.0, 4.2] },
    { label: 'Leaning walls', note: 'The outer faces of the sanctuary slope inward as they rise, about 1 in 11. Mud-brick walls are steadier built that way, and stone kept the shape.', at: [3.25, 3.6, 3.3] },
  ],
  build(b) {
    // ---- dimensions (metres). Set the bays first: each is the length of a stone beam
    const xs = [-4.8, -1.6, 1.6, 4.8]; // column lines across the front
    const zs = [-7.5, -4.5, -1.5, 1.5, 4.5, 7.5]; // and front to back
    const X = 4.8, Z = 7.5;
    const base = 1.2; // top of the platform: everything else is measured up from here
    const r = 0.46; // radius of a column
    const colH = 5.4; // floor to beam, with the tall abacus
    const beam = 0.75;
    const roof = base + colH + beam; // underside of the roof slabs
    const slab = 0.32;

    const stone = b.pick([P.silsilaSandstone, tint(P.silsilaSandstone, 0.02), tint(P.silsilaSandstone, -0.02)]);
    const pale = tint(stone, 0.045); // where the stone was dressed smooth and thinly plastered
    // the painter's range: flat, and always the same few
    const leaves = [P.egyptianBlue, pale, P.reliefRed, pale, P.reliefGreen, pale];
    const relief = [P.reliefYellow, tint(P.reliefRed, 0.03), pale, P.faienceBlue];

    // ---- the platform, plain, with a low flight between side walls on the axis
    b.terrace(X * 2 + 3.2, Z * 2 + 3.2, base, stone, { top: pale, stairs: [{ side: '+z', w: 2.6 }] });

    // ---- the sanctuary: a closed box, its outer faces leaning, roll at the corners and cornice on top.
    // It stands a little higher than the walk round it, so its cornice shows from the ground
    const sw = 6.2, sd = 10.4, sh = 7.0, sz = -0.9;
    const wall = {
      batter: 0.09, torus: true, cavetto: 0.8, leaves,
      door: { w: 1.3, h: 2.9, color: P.cedarMast, reveal: 0.35, frame: pale, disc: true },
      // relief: panels of flat colour in rows, above a plain dado with a dark line
      bands: [{ y: 0.55, h: 0.12, color: P.egyptianBlue }, { y: 5.55, h: 0.14, color: P.egyptianBlue }],
      panels: [
        { side: '+x' as const, at: [0, 0.95] as [number, number], w: 8.2, h: 4.3, color: relief, grid: [9, 3] as [number, number] },
        { side: '-x' as const, at: [0, 0.95] as [number, number], w: 8.2, h: 4.3, color: relief, grid: [9, 3] as [number, number] },
        { side: '-z' as const, at: [0, 0.95] as [number, number], w: 4.2, h: 4.3, color: relief, grid: [4, 3] as [number, number] },
        { at: [-1.9, 0.95] as [number, number], w: 1.05, h: 4.3, color: relief, grid: [1, 3] as [number, number] },
        { at: [1.9, 0.95] as [number, number], w: 1.05, h: 4.3, color: relief, grid: [1, 3] as [number, number] },
      ],
    };
    b.batterWall(sw, sh, sd, stone, { at: [0, base, sz], ...wall });
    // `batterTop` says where the leaning walls have got to: the roof slabs of the walk start there
    const top = batterTop(sw, roof - base, sd, { batter: wall.batter });

    // ---- the corners of the walk are solid piers, which lean like any outer wall
    const pier = 1.35;
    for (const x of [-X, X]) for (const z of [-Z, Z]) b.batterWall(pier, colH, pier, stone, { at: [x, base, z], batter: 0.03, torus: true });

    // ---- the columns between them. `variety` picks one of five capitals; both sides of the axis get the
    // same one, so the building stays symmetrical while no two neighbours match
    const column = (x: number, z: number, variety: number) =>
      b.egyptColumn(r, colH, stone, {
        at: [x, base, z], form: 'composite', variety, base: true, capColor: variety % 2 ? P.reliefGreen : pale, capColor2: variety % 2 ? P.faienceBlue : P.reliefGreen,
        bands: [P.reliefRed, P.egyptianBlue, P.reliefYellow], abacusColor: pale,
      });
    b.sym((s) => {
      zs.slice(1, 5).forEach((z, i) => column(s * X, z, i + 1));
      for (const z of [-Z, Z]) column(s * 1.6, z, 0);
    });

    // ---- the screen walls, a panel in every bay, and the doorway in the middle of the front
    const h = 2.5, gap = r * 0.85;
    const screen = { gap, leaves, panel: [P.egyptianBlue, pale] as [number, number], frieze: P.reliefYellow };
    b.screenWall(0, h, stone, { at: [0, base, Z], xs, door: true, doorH: 4.0, doorColor: pale, ...screen });
    b.screenWall(0, h, stone, { at: [0, base, -Z], facing: '-z', xs, ...screen });
    b.sym((s) => b.screenWall(0, h, stone, { at: [s * X, base, 0], facing: s > 0 ? '+x' : '-x', xs: zs, ...screen }));

    // ---- beams from column to column, the roof slabs of the walk, and the cornice round all four sides
    const bw = 1.0;
    for (const z of [-Z, Z]) b.box(X * 2 + bw, beam, bw, pale, { at: [0, base + colH, z] });
    b.sym((s) => b.box(bw, beam, Z * 2 - bw, pale, { at: [s * X, base + colH, 0] }));
    const W = X * 2 + bw, D = Z * 2 + bw;
    const front = Z + bw / 2 - (sz + top.d / 2), back = sz - top.d / 2 + Z + bw / 2;
    b.box(W, slab, front, stone, { at: [0, roof, Z + bw / 2 - front / 2] });
    b.box(W, slab, back, stone, { at: [0, roof, -Z - bw / 2 + back / 2] });
    b.sym((s) => b.box((W - top.w) / 2, slab, top.d, stone, { at: [s * (W / 2 + top.w / 2) / 2, roof, sz] }));
    // `lid: false` leaves the middle open: the slabs close it, and the cornice rises round them like a parapet
    b.cavetto(W, 0.95, pale, { at: [0, roof, 0], d: D, leaves, disc: { w: 3.0 }, lid: false });

    // ---- where people can walk and where they cannot
    b.collider(sw, sd, { at: [0, 0, sz] });
    b.sym((s) => {
      b.collider(0.8, Z * 2 + pier, { at: [s * X, 0, 0] });
      b.collider(X - 0.75, 0.8, { at: [s * (X + 0.75) / 2, 0, Z] }); // leaves the doorway free
    });
    b.collider(X * 2, 0.8, { at: [0, 0, -Z] });
  },
};
