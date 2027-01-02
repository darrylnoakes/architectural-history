import { P, charpoy, cow, cycleRickshaw, handPump, mix, neem, tint, type Builder, type BuildingDef } from '@ah/kit';
import { BRICK, Batch, SHADE, batch, bicycle, brickwork, dish, door, oneOf, paintOf, pole, rebar, scooter, tank, trait, washing, win } from './shared';

/*
 * Stands alone, 30 x 26, the road along +Z. A lane 3.2 m wide runs back from the road between two
 * rows of plots, five to a side; eight are built on, one has only its footings and one a small
 * shrine under a tree. On the right is what is left of the field, marked out for more plots.
 */
const LX = -2.2; // middle of the lane
const LW = 1.6; // half its width
const W = 4.6; // a plot along the lane, the house a little less
const HW = 4.4;
const DP = 9.0;
const G = 0.35;
const FH = 2.95;

interface House { side: 1 | -1; i: number; storeys: number; look: number; more: boolean }

/** Which plots are built, how high, and which gain a floor by 2015. */
function houses(b: Builder): House[] {
  const hero = [
    [1, 0, 2, 1, true], [1, 1, 1, 0, true], [1, 2, 3, 2, false], [1, 4, 1, 0, false],
    [-1, 0, 1, 2, true], [-1, 1, 3, 0, false], [-1, 2, 2, 1, false], [-1, 3, 1, 0, true],
  ] as const;
  return hero.map(([side, i, st, look, more], n): House => {
    if (b.variant === 0) return { side, i, storeys: st, look, more };
    const r = trait(b, `st${n}`);
    return { side, i, storeys: r < 0.42 ? 1 : r < 0.84 ? 2 : 3, look: Math.floor(trait(b, `lk${n}`) * 3), more: r < 0.84 && (n + b.seed) % 2 === 0 };
  });
}

/** Bricks come by the lorry-load from whichever kiln is cheapest, so no two houses quite match. */
const brickOf = (b: Builder, k: string): number => oneOf(b, k + 'kiln', [tint(BRICK, 0.03), P.brickOrange, mix(P.rajBrick, P.brickBuff, 0.3), mix(P.brickOrange, P.rajBrick, 0.5), mix(P.rajBrick, P.cementPatch, 0.25)]);

/** The walls of one storey, x across the front, the lane at z = 0 and the house behind it. */
function storey(b: Builder, m: Batch, k: string, f: number, look: number, road?: '+x' | '-x'): void {
  const y = G + f * FH, a = -HW / 2, d = HW / 2;
  const brick = brickOf(b, k);
  const zf = f > 0 ? 0.75 : 0; // the upper floors lean out over the lane
  m.box(a, d, y, y + FH, -DP, zf, brick, { top: false, under: f > 0 });
  // the frame shows in the bare sides: a slab edge at each floor
  m.box(a - 0.03, d + 0.03, y + FH - 0.14, y + FH, -DP - 0.03, zf + 0.03, P.rccGrey);
  // the front: 0 bare brick, 1 plastered and left grey, 2 painted
  const wall = look === 0 ? brick : look === 1 ? P.cementPatch : paintOf(b, k + 'paint');
  if (look) m.pane('+z', zf, a, d, y, y + FH - 0.14, wall, 0.015);
  else brickwork(m, '+z', zf, a, d, y, y + FH - 0.14, brick, 0.7, f + 2);
  const c = oneOf(b, k + 'door', [P.doorGreen, P.doorBlue, P.giSheetRust, P.oak]);
  for (const g of ['+x', '-x'] as const) {
    const p = g === '+x' ? d : a;
    for (const z of [-DP, -4.45, zf - 0.28]) m.pane(g, p, z, z + 0.28, y, y + FH - 0.14, P.rccGrey, 0.025);
    // here and there a side has had its coat of cement
    if (g !== road) { if (trait(b, k + g + f) < 0.3) m.pane(g, p, -8.72, -4.45, y, y + FH - 0.14, P.cementPatch, 0.02); continue; }
    // the end house shows its side to the road: shops below, windows above, plaster as far as the money went
    if (look) m.pane(g, p, look === 1 ? -4.17 : -DP, zf, y, y + FH - 0.14, wall, 0.03);
    else brickwork(m, g, p, -DP, zf, y, y + FH - 0.14, brick, 0.7, f + 4);
    if (f === 0) {
      const n = g === '+x' ? 1 : -1;
      [[-7.6, P.doorBlue], [-5.6, P.giSheet], [-2.4, P.doorGreen]].forEach(([z, sh], i) => {
        const open = trait(b, k + 'sh' + i) < 0.4;
        m.pane(g, p, z - 0.85, z + 0.85, G, G + 2.1, open ? SHADE : sh, 0.045);
        if (!open) for (let j = 1; j < 5; j++) m.pane(g, p, z - 0.85, z + 0.85, G + j * 0.42, G + j * 0.42 + 0.04, tint(sh, -0.08), 0.055);
        else m.loose(() => m.pane(g, p, z - 0.75, z + 0.75, G, G + 0.8, [P.marigold, P.cladRed, P.distemperBlue][i], 0.07));
        m.pane(g, p, z - 0.9, z + 0.9, G + 2.12, G + 2.5, [P.hoardingYellow, P.cladBlue, P.hoardingRed][(i + b.seed) % 3], 0.06);
      });
      m.box(Math.min(p, p + n * 0.42), Math.max(p, p + n * 0.42), 0, G * 0.8, -8.6, -1.4, P.cementPatch);
    } else for (const z of [-6.8, -2.2]) {
      win(m, g, p + (g === '+x' ? 0.025 : -0.025), z, y + 0.9, 1.2, 1.15, c, 4);
      m.box(g === '+x' ? p : p - 0.45, g === '+x' ? p + 0.45 : p, y + 2.2, y + 2.27, z - 0.8, z + 0.8, P.rccGrey, { under: true });
    }
  }
  const s = trait(b, k + 'sd') < 0.5 ? 1 : -1;
  if (f === 0) {
    const shop = trait(b, k + 'shop') < 0.25;
    if (shop) {
      m.pane('+z', 0, s * 0.95 - 1.05, s * 0.95 + 1.05, G, G + 2.2, SHADE, 0.03);
      m.box(s * 0.95 - 1.0, s * 0.95 + 1.0, G, G + 0.85, 0.03, 0.3, P.cladBlue);
      m.box(s * 0.95 - 1.1, s * 0.95 + 1.1, G + 2.25, G + 2.65, 0.02, 0.12, P.hoardingYellow);
      door(m, '+z', 0, -s * 1.35, G, 0.85, 2.0, c);
    } else {
      door(m, '+z', 0, -s * 0.9, G, 1.0, 2.05, c, P.rccGrey);
      win(m, '+z', 0, s * 1.05, G + 0.95, 1.0, 1.1, c, 4);
    }
    m.box(-s * 0.9 - 0.6, -s * 0.9 + 0.6, 0, G * 0.6, 0, 0.45, P.cementPatch);
  } else {
    door(m, '+z', zf, -s * 1.2, y, 0.85, 2.0, c);
    win(m, '+z', zf, s * 0.7, y + 0.9, 1.3, 1.15, c, 4);
    m.box(a + 0.2, d - 0.2, y + 2.2, y + 2.27, zf, zf + 0.45, P.rccGrey, { under: true });
  }
  win(m, '-z', -DP, s * 0.9, y + 1.0, 0.9, 0.95, c, 3);
  m.pane('-z', -DP, -s * 1.4 - 0.25, -s * 1.4 + 0.25, y + 1.75, y + 2.2, P.windowDark, 0.03);
}

/** The roof: a parapet, the stair's cabin, rods for the next floor, and what is kept there. */
function roof(b: Builder, m: Batch, k: string, n: number, late: boolean): void {
  const y = G + n * FH, a = -HW / 2, d = HW / 2, zf = n > 1 ? 0.75 : 0;
  const s = trait(b, k + 'sd') < 0.5 ? 1 : -1;
  const full = trait(b, k + 'par') < 0.6;
  const brick = brickOf(b, k);
  // a parapet of one brick with gaps, or none yet
  if (full) {
    for (const [z0, z1] of [[zf - 0.12, zf], [-DP, -DP + 0.12]]) m.box(a, d, y, y + 0.8, z0, z1, brick);
    for (const x of [a + 0.06, d - 0.06]) m.divide(x, 0.12, y, y + 0.8, -DP + 0.12, zf - 0.12, brick);
  }
  if (n > 1 || trait(b, k + 'cab') < 0.5) {
    m.box(s * 1.05 - 1.0, s * 1.05 + 1.0, y, y + 2.2, -5.6, -2.9, brick);
    m.box(s * 1.05 - 1.1, s * 1.05 + 1.1, y + 2.2, y + 2.3, -5.7, -2.5, P.rccGrey, { under: true });
    m.pane('+z', -2.9, s * 1.05 - 0.4, s * 1.05 + 0.4, y, y + 1.9, P.giSheet, 0.02);
  }
  const h = full ? 0.8 : 0;
  for (const x of [a + 0.14, d - 0.14]) for (const z of full ? [zf - 0.14, -DP + 0.14] : [zf - 0.14, -4.3, -DP + 0.14]) rebar(m, x, y + (z === -4.3 ? 0 : h), z, 0.85 + trait(b, k + x + z) * 0.4);
  if (trait(b, k + (late ? 'tk2' : 'tk')) < (late ? 0.85 : 0.35)) tank(m, -s * 1.1, y, -7.6, 0.5, late ? 0.6 : 0.2);
  if (late && trait(b, k + 'dish') < 0.7) dish(m, -s * 1.3, y + h * 0.9, zf - (full ? 0.06 : 0.8));
  if (trait(b, k + 'wash') < 0.5) washing(m, [-1.9, y + 1.9, -1.9], [1.9, y + 1.9, -2.3], 4, Math.floor(trait(b, k + 'w') * 8));
}

export const unauthorisedColony: BuildingDef = {
  id: 'unauthorised-colony',
  name: 'Unauthorised colony',
  style: 'Self-built brick and concrete',
  date: 'c. 1995',
  summary:
    'A farmer or a dealer has cut a field into plots of about 4.6 metres by 9 and sold them, one by one, without permission to build and without drains, sewers or a proper road. The buyers are masons, drivers, clerks and shop hands who cannot pay for land inside the plan. ' +
    'Each builds what he can afford and stops: one storey this year, rods left standing for the next. Nobody has drawn the lane, yet it comes out much like a lane of the old town, narrow, shaded and walled with blank sides. ' +
    'Colonies of this kind house a large part of the people of many Indian cities. They are often recognised, and given water and sewers, only many years later, and until then the owner’s title is uncertain.',
  materials: ['machine-made brick', 'reinforced concrete slabs', 'cement plaster', 'pressed steel doors', 'brick on edge paving'],
  lookFor: [
    { label: 'Rods for the next floor', note: 'The steel is left sticking out of each column so that another storey can be tied to it when there is money.', at: [-4.1, 4.9, 1.4] },
    { label: 'Leaning out', note: 'Upper rooms are built out over the lane, because the air above it costs nothing.', at: [-1.6, 5.0, 10.4] },
    { label: 'Open drain', note: 'Kitchens and bathrooms empty into a channel down the middle of the lane. There is no sewer.', at: [-2.2, 0.3, 11.6] },
    { label: 'Tangle of wires', note: 'One pole feeds every house. Some of the lines are metered and some are not.', at: [-0.95, 7.2, 5.6] },
    { label: 'Field for sale', note: 'The rest of the field is already pegged out in lines of brick, with a crop still standing on it.', at: [11.7, 0.8, 3] },
  ],
  modelledOn: 'Generic.',
  revisions: [
    { year: 2015, note: 'Twenty years on, half the houses have gained a floor. The lane has been laid in concrete, each roof has its black tank and most a dish, and the footings at the back have become a house. The rods still stand on the roofs.' },
  ],
  build(b) {
    const late = b.since(2015);
    const list = houses(b);
    const roadOf = (h: House) => (h.i > 0 ? undefined : h.side > 0 ? '+x' : '-x');
    const zOf = (i: number) => 10.4 - i * W;
    /** Put the frame of a house on its plot, its front to the lane. */
    const on = (h: { side: 1 | -1; i: number }, fn: () => void) => b.group({ at: [LX + h.side * LW, 0, zOf(h.i)], rotY: h.side > 0 ? -Math.PI / 2 : Math.PI / 2 }, fn);

    // ---- the ground, the field
    batch(b, (m) => {
      m.floor(-14.9, 9.3, -12.9, 12.9, 0.012, tint(P.dungFloor, 0.03));
      const crop = oneOf(b, 'crop', [P.mustardField, P.wheatGreen, P.wheatRipe]);
      m.lasting(() => {
        m.box(9.6, 14.8, 0, 0.45, -12.8, -2.2, crop);
        m.box(9.6, 14.8, 0, 0.45, -1.7, 5.2, crop);
      });
      m.floor(9.3, 14.9, 5.2, 12.9, 0.012, P.soil);
      for (const z of [-2.0, 2.6, 7.2, 11.8]) m.box(9.5, 14.8, 0, 0.55, z - 0.12, z + 0.12, tint(BRICK, 0.04));
      for (const z of [7.2, 11.8]) m.box(9.4, 9.64, 0, 0.75, z - 0.12, z + 0.12, P.white);
      m.loose(() => {
        m.box(12.2, 14.0, 0, 1.0, 8.6, 9.8, tint(BRICK, 0.01)); // a stack of bricks, a heap of sand
        m.turn([[1.3, 0], [0.7, 0.55], [0, 0.95]], 8, 11.4, 0, 10.2, P.riverSand);
      });
      // two lines of brick footing on the plot not yet built, left of the lane
      const [fx0, fx1, fz] = [LX - LW - DP, LX - LW, zOf(4)];
      if (!late) for (const z of [fz - HW / 2 + 0.12, fz, fz + HW / 2 - 0.12]) m.box(fx0, fx1, 0, 0.5, z - 0.12, z + 0.12, BRICK);
      if (!late) for (const x of [fx0 + 0.12, fx1 - 0.12]) m.box(x - 0.12, x + 0.12, 0, 0.5, fz - HW / 2 + 0.24, fz + HW / 2 - 0.24, BRICK);
    });
    // ---- the lane: brick on edge, the drain down the middle; concrete after 2015
    batch(b, (m) => {
      const c = late ? P.rccGrey : mix(P.brickOrange, P.dungFloor, 0.45);
      const y = late ? 0.1 : 0.04;
      m.floor(LX - LW, LX - 0.2, -12.9, 12.9, y, c);
      m.floor(LX + 0.2, LX + LW, -12.9, 12.9, y, c);
      if (!late) for (let z = -12; z < 12.8; z += 2.0) for (const s of [-1, 1]) m.floor(Math.min(LX + s * 0.25, LX + s * LW), Math.max(LX + s * 0.25, LX + s * LW), z, z + 0.05, 0.05, tint(c, -0.08));
      m.floor(LX - 0.2, LX + 0.2, -12.9, 12.9, 0.02, 0x2c332c);
      for (const s of [-1, 1]) m.box(LX + s * 0.22 - 0.05, LX + s * 0.22 + 0.05, 0, y + 0.07, -12.9, 12.9, P.cementPatch);
      for (let i = 0; i < 5; i++) if (!late || i !== 2) m.box(LX - 0.42, LX + 0.42, y + 0.07, y + 0.14, zOf(i) - 0.3, zOf(i) + 0.35, P.rccGrey);
    });

    // ---- the houses, storey by storey, so that a floor added later changes nothing below it
    for (const h of list) {
      const k = `h${h.side}${h.i}`;
      const road = roadOf(h);
      on(h, () => {
        batch(b, (m) => m.box(-HW / 2, HW / 2, 0, G, -DP, 0, P.cementPatch, { top: false }));
        for (let f = 0; f < h.storeys; f++) batch(b, (m) => storey(b, m, k, f, h.look, road));
      });
    }
    // the shrine under its tree
    batch(b, (m) => m.at(LX + LW + 1.4, 0, zOf(3), () => {
      m.box(-0.9, 0.9, 0, 0.5, -0.9, 0.9, P.terrazzo);
      m.box(-0.6, 0.6, 0.5, 1.7, -0.6, 0.6, P.white);
      m.box(-0.72, 0.72, 1.7, 1.8, -0.72, 0.72, P.saffron);
      m.turn([[0.62, 1.8], [0.5, 2.4], [0.24, 2.95], [0.1, 3.05], [0, 3.35]], 8, 0, 0, 0, P.saffron);
      m.pane('-x', -0.6, -0.32, 0.32, 0.6, 1.5, 0x5a3a2a, 0.02);
      m.loose(() => m.box(-0.62, -0.6, 0.68, 0.78, -0.05, 0.05, P.windowLit));
      m.rod([0.5, 1.8, 0.5], [0.5, 4.2, 0.5], 0.04, P.oakDark);
      m.loose(() => {
        m.quad([0.5, 3.8, 0.5], [0.5, 3.95, 1.3], [0.5, 4.15, 1.3], [0.5, 4.2, 0.5], P.sindoor);
        m.quad([0.5, 4.2, 0.5], [0.5, 4.15, 1.3], [0.5, 3.95, 1.3], [0.5, 3.8, 0.5], P.sindoor);
      });
    }));
    neem(b, 7.5, [LX + LW + 5.2, 0, zOf(3)], { seed: b.seed, color: P.leaf });
    b.light([LX + 1.2, 0, zOf(3)], 1.6, 0xff9a48);

    // ---- the pole and its tangle
    const [px, pz] = [LX + LW - 0.35, zOf(1) - 0.2];
    batch(b, (m) => {
      pole(m, px, pz, 7.6);
      m.box(px - 0.75, px - 0.45, 6.0, 6.12, pz - 0.5, pz - 0.2, P.windowLit, { under: true });
      list.forEach((h, n) => {
        const top = G + h.storeys * FH - 0.5;
        const x = LX + h.side * (LW - (h.storeys > 1 ? 0.75 : 0));
        for (let j = 0; j < 2; j++) m.wire([px, 7.1 - j * 0.35 - (n % 3) * 0.1, pz], [x, Math.min(top, 6.4) - j * 0.2, zOf(h.i) + (j ? -1.4 : 1.1)], 0.3 + 0.25 * j + (n % 2) * 0.2, 0.03);
      });
      m.wire([px, 7.2, pz], [LX, 7.6, 12.9], 0.3, 0.05);
      // coils of spare cable, and the meter boxes
      m.turn([[0.35, 0], [0.45, 0.1], [0.35, 0.25]], 7, px, 6.15, pz, P.black);
      m.box(px - 0.2, px + 0.2, 1.4, 2.0, pz + 0.1, pz + 0.3, P.steel);
    });
    b.light([px - 0.6, 0, pz], 4, 0xe8f2ff);

    // ---- the roofs, or the new floors and the roofs over them
    for (const h of list) {
      const k = `h${h.side}${h.i}`;
      const up = late && h.more;
      on(h, () => {
        if (up) batch(b, (m) => storey(b, m, k, h.storeys, h.look === 0 ? 1 : 0, roadOf(h)));
        batch(b, (m) => {
          const n = h.storeys + (up ? 1 : 0);
          m.floor(-HW / 2, HW / 2, -DP, n > 1 ? 0.75 : 0, G + n * FH + 0.01, P.cementPatch);
          roof(b, m, k, n, late);
        });
      });
    }
    if (late) on({ side: -1, i: 4 }, () => batch(b, (m) => {
      m.box(-HW / 2, HW / 2, 0, G, -DP, 0, P.cementPatch, { top: false });
      storey(b, m, 'new', 0, 2);
      m.floor(-HW / 2, HW / 2, -DP, 0, G + FH + 0.01, P.cementPatch);
      roof(b, m, 'new', 1, true);
    }));

    // ---- what is in the lane and by the road
    handPump(b, [LX + LW + 0.9, 0, zOf(3) + 1.6], -1.2);
    const by = oneOf(b, 'road', ['cow', 'rick', 'bed']);
    if (b.variant === 0 || by === 'cow') cow(b, [LX + LW + 5.4, 0, zOf(3) - 1.3], 1.2, { lying: true });
    if (b.variant !== 0 && by === 'rick') cycleRickshaw(b, [10.6, 0, 12.0], 1.4);
    if (by === 'bed') charpoy(b, [LX + LW + 5.0, 0, zOf(3) + 1.2], 0.2);
    scooter(b, [LX - 1.0, 0.04, zOf(2) - 0.6], 0.15, oneOf(b, 'sc', [P.cladRed, P.black, P.doorBlue]));
    bicycle(b, [LX + 1.05, 0.04, zOf(0) - 1.4], -0.1);

    for (const h of [...list, ...(late ? [{ side: -1 as const, i: 4 }] : [])]) b.collider(DP, HW, { at: [LX + h.side * (LW + DP / 2), 0, zOf(h.i)] });
    b.collider(1.8, 1.8, { at: [LX + LW + 1.4, 0, zOf(3)] });
  },
};
