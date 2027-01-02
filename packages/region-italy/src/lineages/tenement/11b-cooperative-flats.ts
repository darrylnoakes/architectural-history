import { P, car, tint, type Builder, type BuildingDef, type Facing } from '@ah/kit';
import { PW, coppiRoof, patch, railing } from './shared';

// Two palazzine side by side with a court between them, fronts to the street (+Z).
const W = 9.6; // width of one block (X)
const BX = 7.7; // centre of each block
const Z0 = -5.6; // back of the blocks
const Z1 = 4.6; // front of the blocks
const ZC = (Z0 + Z1) / 2;
const LD = 1.2; // depth of the corner loggias
const G = 2.8; // ground floor: garages and cellars
const FH = 3.0;
const E = G + 3 * FH; // eaves
const TW = 3.0; // stair tower
const TZ0 = 2.4;
const TZ1 = 6.4;
const TT = E + 1.6; // top of the tower walls

/** A window with a roller shutter partly down and the box it rolls into, on the wall at `at` facing `f`. */
function shutterWin(b: Builder, w: number, h: number, at: [number, number, number], f: Facing, down: number, shutter: number): void {
  b.window(w, h, { at, facing: f, frame: P.aluminium, glass: P.glassDark, border: 0.07 });
  const [x, y, z] = at;
  const hh = Math.max(0.12, h * down);
  b.panel(w - 0.1, hh, shutter, { at: [x, y + h - hh - 0.02, z], facing: f, depth: 0.09 });
}

/** One palazzina in its own frame, front +Z. `court` is +1 if its court side is +X, -1 if -X. */
function block(b: Builder, court: 1 | -1, c: { brick: number; conc: number; render: number; tile: number; shutter: number; garage: number }): void {
  const X = W / 2;
  const { brick, conc } = c;
  // core of the block, and the front strip that is cut away at the corners for the loggias
  b.box(W, E, Z1 - LD - Z0, brick, { at: [0, 0, (Z0 + Z1 - LD) / 2] });
  b.box(W, G, LD, c.render, { at: [0, 0, Z1 - LD / 2] });
  b.box(4.0, E - G, LD, brick, { at: [0, G, Z1 - LD / 2] });
  // ground floor in rendered concrete all round, a plinth band
  b.box(W + 0.06, G, Z1 - LD - Z0 + 0.06, c.render, { at: [0, 0, (Z0 + Z1 - LD) / 2] });
  // the concrete floor bands: round the core, across the front strip
  for (let f = 1; f <= 3; f++) {
    const y = G + f * FH - 0.3;
    b.box(W + 0.12, 0.3, Z1 - LD - Z0 + 0.12, conc, { at: [0, y, (Z0 + Z1 - LD) / 2] });
    b.box(W + 0.12, 0.3, LD + 0.12, conc, { at: [0, y, Z1 - LD / 2 + 0.06] });
  }
  b.box(W + 0.12, 0.3, Z1 - LD - Z0 + 0.12, conc, { at: [0, G - 0.3, (Z0 + Z1 - LD) / 2] });
  b.box(W + 0.12, 0.3, LD + 0.12, conc, { at: [0, G - 0.3, Z1 - LD / 2 + 0.06] });

  // the corner loggias, three floors on each side: slab, brick parapets with a concrete coping, a French window inside
  for (const s of [-1, 1]) {
    const lx = s * (2.0 + (X - 2.0) / 2);
    const lw = X - 2.0;
    for (let f = 0; f < 3; f++) {
      const y = G + f * FH;
      b.box(lw - 0.2, 1.0, 0.2, brick, { at: [lx, y, Z1 - 0.1] });
      b.box(lw - 0.1, 0.1, 0.3, conc, { at: [lx, y + 1.0, Z1 - 0.1] });
      b.box(0.2, 1.0, LD - 0.2, brick, { at: [s * (X - 0.1), y, Z1 - LD / 2 - 0.1] });
      b.box(0.3, 0.1, LD - 0.1, conc, { at: [s * (X - 0.1), y + 1.0, Z1 - LD / 2 - 0.1] });
      shutterWin(b, 1.1, 2.3, [lx - s * 0.5, y + 0.05, Z1 - LD], '+z', [0.1, 0.5, 0.25][(f + (s > 0 ? 1 : 0)) % 3], c.shutter);
      b.window(0.9, 1.3, { at: [s * (X - 0.02), y + 0.95, Z1 - LD - 0.8], facing: s > 0 ? '+x' : '-x', frame: P.aluminium, glass: P.glassDark, border: 0.07 });
    }
    // two garages under each pair of loggias
    b.panel(2.4, 2.25, c.garage, { at: [s * 3.25, 0, Z1], facing: '+z', depth: 0.07 });
    for (const v of [0.75, 1.5]) b.panel(2.3, 0.04, tint(c.garage, -0.2), { at: [s * 3.25, v, Z1], facing: '+z', depth: 0.09 });
  }

  // back: two flats a floor, four windows each, cellar windows below
  for (let f = 0; f < 3; f++) {
    const y = G + f * FH;
    for (const x of [-3.4, 3.4]) shutterWin(b, 1.3, 2.2, [x, y + 0.05, Z0], '-z', [0.3, 0.7, 0.15][(f + (x > 0 ? 1 : 0)) % 3], c.shutter);
    for (const x of [-1.2, 1.2]) b.window(0.9, 1.3, { at: [x, y + 0.95, Z0], facing: '-z', frame: P.aluminium, glass: P.glassDark, border: 0.07 });
    // small balconies outside the French windows
    for (const x of [-3.4, 3.4]) {
      b.box(1.8, 0.15, 0.9, conc, { at: [x, y - 0.1, Z0 - 0.45] });
      b.box(1.8, 0.95, 0.12, brick, { at: [x, y + 0.05, Z0 - 0.84] }); // a solid brick parapet
      b.box(1.9, 0.08, 0.2, conc, { at: [x, y + 1.0, Z0 - 0.84] });
    }
  }
  for (const x of [-2.2, 2.2]) b.window(1.0, 0.5, { at: [x, 1.7, Z0], facing: '-z', frame: P.aluminium, glass: P.windowDark, border: 0.06 });
  // the two side walls: the court side has more windows than the side to the neighbour
  for (const s of [-1, 1] as const) {
    const f: Facing = s > 0 ? '+x' : '-x';
    const zs = s === court ? [-3.6, -1.0] : [-2.4];
    for (let fl = 0; fl < 3; fl++) for (const z of zs) shutterWin(b, 1.0, 1.4, [s * X, G + fl * FH + 0.9, z], f, 0.4, c.shutter);
    if (s === court) b.panel(1.0, 2.2, P.aluminium, { at: [s * X, 0, -2.4], facing: f, depth: 0.07 }); // door to the court
  }

  // the roof: clay tiles, eaves on all sides
  coppiRoof(b, W, Z1 - Z0, 22, c.tile, { at: [0, E, ZC], ov: 0.5, wall: brick, rib: 1.05 });
  b.chimney(0.6, 2.6, 0.6, brick, { at: [-2.6, E + 0.6, ZC - 2.2] });

  // ---- the stair tower: brick and concrete bands, a slit of landing windows, a gable with a round window
  const tzc = (TZ0 + TZ1) / 2;
  b.box(TW, TT, TZ1 - TZ0, brick, { at: [0, 0, tzc] });
  for (let f = 0; f <= 3; f++) b.box(TW + 0.1, 0.3, TZ1 - TZ0 + 0.1, conc, { at: [0, G - 0.3 + f * FH, tzc] });
  for (let f = 0; f < 3; f++) b.window(0.7, 1.6, { at: [0, G + f * FH + 1.3, TZ1], facing: '+z', frame: conc, glass: P.glassDark, border: 0.08 });
  coppiRoof(b, TW, TZ1 - TZ0, 38, c.tile, { at: [0, TT, tzc], ridge: 'z', ov: 0.3, wall: brick, rib: 0 });
  b.panel(1.2, 1.2, conc, { at: [0, TT - 0.45, TZ1], facing: '+z', shape: 'circle', depth: 0.06 });
  b.panel(0.9, 0.9, P.glassDark, { at: [0, TT - 0.3, TZ1], facing: '+z', shape: 'circle', depth: 0.1 });
  // the entrance: glazed doors in a concrete frame, a canopy, the house number lit at night
  b.window(1.8, 2.4, { at: [0, 0.05, TZ1], facing: '+z', frame: P.aluminium, glass: P.glassDark, bars: [2, 1], border: 0.08 });
  b.box(2.6, 0.18, 1.3, conc, { at: [0, 2.55, TZ1 + 0.65] });
  b.panel(0.5, 0.3, P.windowLit, { at: [1.1, 2.0, TZ1], facing: '+z', depth: 0.04 });
  b.light([0, 0, TZ1 + 1.0], 3.0);
}

export const cooperativeFlats: BuildingDef = {
  id: 'cooperative-flats',
  name: 'Cooperative flats',
  style: 'Late twentieth century, with Postmodern touches',
  date: 'c. 1986',
  summary:
    'After the great estates, subsidised housing went back to a small scale. Councils acquired land for it in plans for economic and popular housing (PEEP), made possible by law 167 of 1962, and gave the lots to housing cooperatives: ' +
    'groups of families, often linked to the left-wing or the Catholic cooperative movements, who built together with cheap loans from the ten-year housing plan of law 457 of 1978 and sold or let the flats to their members at prices agreed with the council. ' +
    'What they built were ordinary palazzine of four storeys, faced in brick between concrete floor bands under pitched tile roofs, with loggias, garages on the ground floor and a court for the children. ' +
    'The stair towers rising through the roof to a gable with a round window show the taste of the 1980s, learnt partly from Aldo Rossi, for simple, almost archetypal shapes after the flat roofs and grids of the estates.',
  materials: ['reinforced concrete frame', 'facing brick', 'exposed concrete bands', 'clay roof tiles', 'aluminium windows', 'PVC roller shutters'],
  lookFor: [
    {
      label: 'Gabled stair tower',
      note: 'The common stair rises in its own tower above the roof, finished with a little gable and a round window like a child’s drawing of a house.',
      at: [-BX, E + 1.9, TZ1 + 0.3],
    },
    {
      label: 'Brick between concrete bands',
      note: 'The facing brick fills the concrete frame, whose floor slabs show on the outside as pale bands at every storey.',
      at: [BX + W / 2 + 0.15, G + FH * 1.5, -4.6],
    },
    {
      label: 'Corner loggias',
      note: 'The corners of each block are cut away into loggias, outdoor rooms behind brick parapets, open on two sides.',
      at: [-BX - 3.4, G + FH + 1.2, Z1 + 0.2],
    },
    {
      label: 'Garages under the flats',
      note: 'The ground floor holds a garage for each flat and the cellars, so the homes start a storey above the street.',
      at: [BX - 3.25, 1.2, Z1 + 0.2],
    },
    {
      label: 'Court and playground',
      note: 'The space between the two blocks is a shared garden with swings, a slide and a sandpit, overlooked by the kitchens.',
      at: [0, 0.8, -1.0],
    },
  ],
  influences: ['rossi-city'],
  build(b) {
    const brick = tint(b.pick([P.brickRed, P.brickOrange, tint(P.brickRed, 0.04)]), b.range(-0.03, 0.02));
    const c = {
      brick,
      conc: tint(P.concreteWhite, b.range(-0.04, 0.0)),
      render: tint(P.concrete, 0.04),
      tile: tint(P.coppi, b.range(-0.04, 0.03)),
      shutter: b.pick([0x6d4b3a, 0x8a8a80, 0x5d6b5a, 0xa58a68]),
      garage: b.pick([tint(P.aluminium, -0.12), 0x7a5a42, 0x5d6b5a]),
    };

    // ground: a concrete apron in front of the garages, lawn behind and in the court
    patch(b, PW, 8 - Z1, P.concrete, [0, (8 + Z1) / 2], 0.05);
    patch(b, PW, Z1 + 8, P.grass, [0, (Z1 - 8) / 2], 0.03);
    for (const x of [-BX, BX]) for (const s of [-1, 1]) b.box(0.1, 0.01, 2.6, P.white, { at: [x + s * 1.95, 0.05, 6.8], jitter: false });

    b.group({ at: [-BX, 0, 0] }, () => block(b, 1, c));
    b.group({ at: [BX, 0, 0] }, () => block(b, -1, c));
    // colliders do not follow a group: each block and its stair tower in the building's own frame
    for (const x of [-BX, BX]) {
      b.collider(W, Z1 - Z0, { at: [x, 0, ZC] });
      b.collider(TW, TZ1 - Z1, { at: [x, 0, (Z1 + TZ1) / 2] });
    }

    // ---- the court: a path, a rubber-floored playground with swings, a slide and a sandpit, benches and trees
    const cx = BX - W / 2; // half width of the court
    b.box(1.6, 0.06, 7.0, P.paving, { at: [0, 0.03, 1.0], jitter: false });
    b.box(5.4, 0.05, 4.4, 0xa85a46, { at: [0, 0.03, -3.0], jitter: false });
    // swings: an A-frame each end, a bar, two seats on chains
    for (const s of [-1, 1]) {
      b.beam([s * 1.6, 0.08, -4.6], [s * 1.6, 2.3, -4.0], 0.08, 0.08, P.cladBlue);
      b.beam([s * 1.6, 0.08, -3.4], [s * 1.6, 2.3, -4.0], 0.08, 0.08, P.cladBlue);
    }
    b.beam([-1.65, 2.3, -4.0], [1.65, 2.3, -4.0], 0.1, 0.1, P.cladBlue);
    for (const x of [-0.7, 0.7]) {
      for (const dx of [-0.2, 0.2]) b.box(0.02, 1.8, 0.02, P.steel, { at: [x + dx, 0.5, -4.0], jitter: false });
      b.box(0.5, 0.05, 0.22, P.cladRed, { at: [x, 0.45, -4.0] });
    }
    // slide: a ladder and a sloping chute
    b.beam([1.4, 0.08, -1.6], [1.4, 1.6, -1.2], 0.5, 0.06, P.steel);
    b.box(0.7, 0.08, 0.7, P.cladYellow, { at: [1.4, 1.5, -1.0] });
    b.beam([1.4, 1.55, -0.7], [1.4, 0.2, 1.0], 0.5, 0.06, P.cladYellow);
    // sandpit
    b.box(1.8, 0.3, 1.8, P.concrete, { at: [-1.6, 0, -1.4] });
    b.box(1.6, 0.31, 1.6, P.sand, { at: [-1.6, 0, -1.4], jitter: false });
    // benches, trees, a low fence and gate to the street
    b.loose(() => {
      for (const z of [0.6, 2.6]) {
        b.box(0.5, 0.45, 1.6, P.oak, { at: [-cx + 0.6, 0, z] });
        b.box(0.1, 0.4, 1.6, P.oak, { at: [-cx + 0.38, 0.45, z] });
      }
    });
    b.tree(b.range(5.5, 6.5), { at: [2.0, 0, 2.6], kind: 'round' });
    b.tree(b.range(4.4, 4.7), { at: [-0.8, 0, -5.9], kind: 'pine' });
    railing(b, [-cx, 0.05, Z1 + 0.2], [-0.8, 0.05, Z1 + 0.2], 1.1, P.cladGreen, 0.6);
    railing(b, [0.8, 0.05, Z1 + 0.2], [cx, 0.05, Z1 + 0.2], 1.1, P.cladGreen, 0.6);

    // ---- behind: a hedge along the back of the plot
    b.lasting(() => { b.box(PW, 1.4, 0.6, P.hedge, { at: [0, 0, -7.6] }); });

    // ---- cars of the 1980s in front of the garages
    car(b, 'modern', b.pick([P.cladRed, P.white, 0x9aa3a8, P.doorBlue]), [-BX - 2.6, 0.05, 7.0], -Math.PI / 2);
    car(b, 'modern', b.pick([P.cladWhite, 0x5d6b5a, P.cladYellow, 0x9aa3a8]), [BX + 3.0, 0.05, 7.0], Math.PI / 2);
  },
};
