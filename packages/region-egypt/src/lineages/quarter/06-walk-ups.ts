import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { SHADE, batch, bulb, dish, leafy, maybe, oneOf, pole, tank, trait, washing, type Batch } from './shared';

/*
 * Stands alone, 44 x 40. Three parallel slabs, 38.4 m long and 7.6 m deep, four storeys, three stairs
 * each and two flats to a landing: seventy-two flats. Balconies face +Z, stairs and kitchens -Z.
 */
const L = 38.4;
const D = 7.6;
const FH = 2.95;
const ST = 4;
const FL = L / 6; // the width of one flat
const ROWS = [14.8, 0.1, -14.6];
const BAL = 1.05;

export const walkUps: BuildingDef = {
  id: 'walk-ups',
  name: 'People’s flats',
  style: 'State housing in concrete and brick',
  date: '1960 to about 1980',
  summary:
    'After 1952 the state became a large builder of homes for people of small means, first in Cairo and then in the towns of every governorate. A standard plan came from an office, land was found by the railway, and one block was set down after another. ' +
    'These three hold seventy-two flats of two rooms, a kitchen and a bathroom, let cheaply to clerks, railwaymen, teachers and workers moved from older houses. There are four floors and no lift, which is why they are called walk-ups. ' +
    'For many families here it was the first home with a tap, a lavatory and an electric light. The rents stayed low, and so did the money for repairs.',
  materials: ['reinforced concrete frame', 'red brick infill', 'cement render and paint', 'steel balcony rails'],
  lookFor: [
    { label: 'Same block, three times', note: 'One set of drawings, repeated. Nothing in the plan answers to the sun or the wind.', at: [19.5, 12.4, 0.1] },
    { label: 'Open stairwell', note: 'Each stair is open to the air and serves two flats on each floor.', at: [-12.8, 7.6, -19.6] },
    { label: 'Strip balcony', note: 'The one outdoor space of the flat: for washing, for onions and garlic, for sitting in the evening.', at: [3.2, 7.4, 20.0] },
    { label: 'Bare earth', note: 'The gardens on the drawings were seldom planted.', at: [-8, 0.3, 8.0] },
  ],
  modelledOn: 'Generic. Blocks of this type stand in every governorate town; no single estate has been copied.',
  revisions: [
    { year: 1985, note: 'By the 1980s families have outgrown the flats and altered them without asking: balconies are bricked up or glazed to make another room, and people on the ground floor have built out over the open ground, some of them for a shop.' },
    { year: 2005, note: 'Satellite dishes stand on the roofs and hang from the balconies, and tanks hold water for the hours when the mains pressure fails.' },
  ],
  build(b) {
    const wall = oneOf(b, 'wall', [P.stuccoIvory, mix(P.reliefGreen, P.stuccoIvory, 0.68), mix(P.khedivalOchre, P.stuccoIvory, 0.55)]);
    const trim = oneOf(b, 'trim', [mix(P.reliefGreen, P.stuccoIvory, 0.45), P.concreteWhite, mix(P.reliefRed, P.stuccoIvory, 0.6), mix(P.hajjBlue, P.stuccoIvory, 0.5)]);
    const wood = oneOf(b, 'wood', [P.shutterGreenNile, 0x8a6a48, P.hajjBlue]);
    const at = (m: Batch, r: number, fn: () => void) => m.at(0, 0, ROWS[r], fn);
    /** Middle of a flat along the slab. */
    const ux = (i: number) => -L / 2 + FL * (i + 0.5);

    batch(b, (m) => {
      m.floor(-21.9, 21.9, -19.6, 19.9, 0.012, tint(P.mudPlasterNile, -0.05));
      for (const z of [7.6, -7.1]) m.floor(-21.9, 21.9, z - 0.9, z + 0.9, 0.022, tint(P.mudPlasterNile, 0.02));
      for (let r = 0; r < 3; r++) at(m, r, () => {
        const top = 0.3 + ST * FH, grime = tint(wall, -0.05 - trait(b, `g${r}`) * 0.03);
        m.shell(-L / 2, L / 2, -D / 2, D / 2, 0, top, top + 0.75, 0.2, wall, P.concreteRaw);
        m.pane('+z', D / 2, -L / 2, L / 2, 0, 0.45, grime, 0.015);
        for (const f of ['+x', '-x'] as const) {
          for (let s = 1; s <= ST; s++) m.pane(f, f === '+x' ? L / 2 : -L / 2, -D / 2, D / 2, 0.3 + s * FH - 0.22, 0.3 + s * FH, P.concreteRaw, 0.02);
          m.pane(f, f === '+x' ? L / 2 : -L / 2, -1.9, 0.4, 0, 1.6, grime, 0.015);
        }
        for (let s = 0; s < ST; s++) {
          const y = 0.3 + s * FH;
          for (let i = 0; i < 6; i++) {
            const x = ux(i), q = i % 2 ? -1 : 1, k = `${r}${s}${i}`;
            // toward the front: a door and a window, and the balcony
            m.pane('+z', D / 2, x - q * 1.5 - 1.0, x - q * 1.5 + 0.9, y + 0.05, y + 2.25, P.windowDark, 0.02);
            m.pane('+z', D / 2, x + q * 1.4 - 0.65, x + q * 1.4 + 0.65, y + 0.95, y + 2.25, P.windowDark, 0.02);
            if (trait(b, k + 'sh') < 0.6) m.pane('+z', D / 2, x + q * 1.4 - 0.7, x + q * 1.4 + (trait(b, k + 'sw') < 0.5 ? 0.02 : 0.7), y + 0.9, y + 2.3, wood, 0.035);
            if (s > 0) {
              const [z0, z1] = [D / 2, D / 2 + BAL];
              m.box(x - FL / 2 + 0.12, x + FL / 2 - 0.12, y - 0.16, y, z0, z1, P.concreteRaw, { under: true });
              m.pane('+z', z1, x - FL / 2 + 0.12, x + FL / 2 - 0.12, y, y + 0.9, trim, 0);
              m.pane('-z', z1, x - FL / 2 + 0.12, x + FL / 2 - 0.12, y, y + 0.9, trim, 0);
              m.pane('+x', x + FL / 2 - 0.12, z0, z1, y, y + 0.9, trim, 0);
              m.pane('-x', x - FL / 2 + 0.12, z0, z1, y, y + 0.9, trim, 0);
              if (trait(b, k + 'w') < 0.13) washing(m, [x - 2.4, y + 0.85, z1 + 0.1], [x + 2.4, y + 0.85, z1 + 0.1], 4, s + i);
            }
            // toward the back: kitchen and bathroom
            m.pane('-z', -D / 2, x + q * 0.9 - 0.55, x + q * 0.9 + 0.55, y + 1.0, y + 2.15, P.windowDark, 0.02);
            m.pane('-z', -D / 2, x - q * 1.0 - 0.28, x - q * 1.0 + 0.28, y + 1.5, y + 2.15, P.windowDark, 0.02);
          }
        }
        // the three stairs, open to the air: a dark slot crossed by the landings
        for (let i = 0; i < 3; i++) {
          const x = -L / 2 + FL * (2 * i + 1);
          m.pane('-z', -D / 2, x - 1.15, x + 1.15, 0, top - 0.4, SHADE, 0.02);
          for (let s = 0; s < ST; s++) m.pane('-z', -D / 2, x - 1.15, x + 1.15, 0.3 + s * FH + (s ? 0 : 1.2), 0.3 + s * FH + (s ? 0.95 : 1.4), trim, 0.05);
          m.box(x - 1.5, x + 1.5, 2.45, 2.6, -D / 2 - 0.9, -D / 2, P.concreteRaw, { under: true });
          m.shell(x - 1.35, x + 1.35, -D / 2 + 0.2, -D / 2 + 3.4, top, top + 2.2, top + 2.35, 0.15, wall, P.concreteRaw);
        }
      });
      for (const [x, z, k] of [[-19.4, 7.2, 1], [12.6, -8.2, 2]] as const) if (maybe(b, `tr${k}`, 0.7)) leafy(m, x, 0, z, 4.6, mix(P.leaf, 0x7d8457, 0.5), k * 1.7);
      for (const z of [8.9, -5.8]) { pole(m, 20.9, z, 7.5); bulb(b, m, 20.3, 6.2, z, 5); m.rod([20.9, 6.4, z], [20.3, 6.42, z], 0.07, P.steel); }
      for (const o of [-0.5, 0.5]) m.wire([20.9 + o, 7.15, 8.9], [20.9 + o, 7.15, -5.8], 0.5);
    });

    // ---- 1985: rooms made out of balconies, and rooms built out on the ground
    if (b.since(1985)) batch(b, (m) => {
      const patch = [P.redBrickInfill, tint(P.stuccoIvory, -0.05), P.doorTurquoise, mix(P.distemperPink, P.stuccoIvory, 0.3), P.concreteRaw, 0x8a6a48];
      for (let r = 0; r < 3; r++) at(m, r, () => {
        for (let i = 0; i < 6; i++) {
          const x = ux(i), z0 = D / 2, z1 = D / 2 + BAL;
          for (let s = 1; s < ST; s++) {
            const k = `n${r}${s}${i}`, y = 0.3 + s * FH;
            if (trait(b, k) > 0.42) continue;
            const c = patch[Math.floor(trait(b, k + 'c') * 6)], half = trait(b, k + 'h') < 0.4 ? 0 : FL / 2 - 0.12;
            m.box(x - FL / 2 + 0.12, x + half, y, y + FH - 0.17, z0, z1 + 0.03, c, { top: false });
            m.pane('+z', z1 + 0.03, x - FL / 2 + 0.7, x + half - 0.6, y + 1.0, y + 2.1, P.windowDark, 0.02);
          }
          if (trait(b, `e${r}${i}`) < 0.45) {
            const c = patch[Math.floor(trait(b, `ec${r}${i}`) * 5)], out = r === 0 ? 1.15 : 2.4, shop = r === 0;
            m.box(x - 2.9, x + 2.5, 0, 2.7, z0, z0 + out, c);
            m.pane('+z', z0 + out, x - 2.2, x + (shop ? 0.6 : -1.2), 0.05, 2.15, shop ? P.steel : wood, 0.02);
            m.pane('+z', z0 + out, x + 1.0, x + 2.0, 1.0, 2.0, P.windowDark, 0.02);
            if (shop) m.box(x - 2.5, x + 0.9, 2.2, 2.6, z0 + out, z0 + out + 0.08, [P.doorTurquoise, P.reliefYellow, P.reliefRed][i % 3]);
          }
        }
      });
    });

    // ---- 2005: dishes and tanks
    if (b.since(2005)) batch(b, (m) => {
      for (let r = 0; r < 3; r++) at(m, r, () => {
        const top = 0.3 + ST * FH;
        for (let i = 0; i < 6; i++) {
          if (trait(b, `d${r}${i}`) < 0.8) dish(m, ux(i) + 0.8, top + (i % 2 ? 0.75 : 0), i % 2 ? D / 2 - 0.1 : 1.4, Math.PI + 0.5, 0.5);
          if (trait(b, `t${r}${i}`) < 0.5) tank(m, ux(i) - 1.2, top, -0.4, 0.55, i % 3 ? P.sintexBlack : P.cladBlue);
        }
      });
    });
    for (const z of ROWS) b.collider(L, D, { at: [0, 0, z] });
  },
};
