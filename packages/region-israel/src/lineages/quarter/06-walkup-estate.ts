import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { SHADE, batch, dish, heater, parked, trait, tree, washing, type Batch } from './shared';

/*
 * Stands alone, 60 x 46. The long block stands across the back, its stairs and balconies to the
 * front (+z, which should look south for the solar heaters); two small houses stand before it.
 */
const X = 24, Z0 = -14, ZF = -5; // the long block: 48 by 9 m
const G = 0.9, FH = 2.85, N = 4, TOP = G + N * FH;
const STAIRS = [-18, -6, 6, 18];
/** Balconies, by section, side (-1, 1) and floor: which have been closed in by 1985. */
const shut = (s: number, k: number, f: number): boolean => (s * 5 + (k + 1) * 2 + f * 3) % 4 !== 0 && f > 0;

export const walkupEstate: BuildingDef = {
  id: 'walkup-estate',
  name: 'Walk-up estate (shikun)',
  style: 'Public housing of the 1950s',
  date: '1953 to about 1970',
  summary:
    'A “train”: one block 48 metres long with four stairs and 32 flats of about 45 to 55 square metres, and beside it two houses of four flats with tiled roofs. There is no lift, because four floors was as far as people could be asked to climb. ' +
    'The housing department of the Ministry of Labour drew a few standard plans and built them in every town, quickly and with little steel: hollow blocks between thin concrete frames, sprayed with grey cement plaster. ' +
    'The first tenants came from the transit camp, from Iraq, Romania, Yemen and Morocco, many having left their homes and property behind; others had been living, a family to a room, in the old town’s Arab houses. For most of them this was the first flat with its own tap, kitchen and lavatory.',
  materials: ['hollow concrete block', 'concrete frame', 'sprayed cement plaster', 'wooden and later plastic shutters'],
  lookFor: [
    { label: 'Stair openings', note: 'Each stair serves eight flats, two to a landing. Concrete bars let in light and air, and rain.', at: [-6, 7.4, -4.8] },
    { label: 'Small balconies', note: 'Two or three square metres to a flat, soon used for everything from a cradle to a chicken coop.', at: [-9.2, 5.0, -3.8] },
    { label: 'Washing lines at the back', note: 'Lines on brackets under the kitchen windows. The architects drew screens for them that were often left out to save money.', at: [9.6, 6.3, -14.5] },
    { label: 'Public shelter', note: 'A concrete hood over a stair to a room below ground. A law of 1951 required shelters for houses and neighbourhoods.', at: [0, 2.4, 6.6] },
    { label: 'House of four flats', note: 'The type built first, with a tiled roof and a garden to each flat, given up when land and money ran short.', at: [-17, 7.6, 13] },
    { label: 'Pines', note: 'Fast, cheap and green all year. They were planted by the thousand round new estates.', at: [23.2, 7.2, 2.6] },
  ],
  modelledOn: 'Generic: hundreds of blocks to these standard plans stand in Lod and Ramla.',
  influences: ['mass-housing'],
  revisions: [
    { year: 1965, note: 'A solar water heater for nearly every flat has appeared on the roof, bought by the families one by one.' },
    { year: 1985, note: 'Most flats now belong to those who live in them. Balconies have been closed in, and families on the ground floor have built rooms out into the grass, each in its own colour.' },
    { year: 2005, note: 'Two of the four stairs have been given lifts in shafts of steel and glass, paid for by the owners with public help. The first tenants had grown old on the upper floors.' },
  ],
  build(b) {
    const y65 = b.since(1965), y85 = b.since(1985), y05 = b.since(2005);
    const c = trait(b, 'c') < 0.5 || b.variant === 0 ? P.shikunPlaster : tint(P.shikunPlaster, 0.03), grey = P.concreteDark, bal = tint(P.shikunPlaster, 0.05);
    const shutter = (k: number) => [0x8fa39a, P.whitewash, 0x9c8f78][k % 3];
    batch(b, (m) => {
      m.floor(-30, 30, -23, 23, 0.03, mix(P.summerGrass, P.grassDry, 0.4));
      m.floor(-26, 26, -3.4, -1.6, 0.05, P.paving);
      m.floor(-1.2, 1.2, -1.6, 23, 0.05, P.paving);
      for (const x of STAIRS) m.floor(x - 0.9, x + 0.9, -5, -3.4, 0.05, P.paving);
      m.floor(12, 30, 18.4, 23, 0.055, P.asphalt);
      // the long block
      m.box(-X, X, 0, G, Z0, ZF, grey, { top: false });
      m.box(-X, X, G, TOP + 0.5, Z0, ZF, c, { top: false });
      m.floor(-X, X, Z0, ZF, TOP + 0.05, tint(P.concrete, 0.02));
      m.box(-X - 0.08, X + 0.08, TOP + 0.38, TOP + 0.5, Z0 - 0.08, ZF + 0.08, grey, { top: false });
      STAIRS.forEach((x, s) => {
        // the stair: a tall opening with bars, an entrance and its slab
        m.pane('+z', ZF, x - 1.05, x + 1.05, 3.1, TOP - 0.3, SHADE, 0.02);
        for (let k = 0; k < 13; k++) { const y = 3.1 + k * 0.72; if (y < TOP - 0.4) m.pane('+z', ZF, x - 1.05, x + 1.05, y, y + 0.2, P.concrete, 0.07); }
        for (const u of [-0.35, 0.35]) m.pane('+z', ZF, x + u - 0.05, x + u + 0.05, 3.1, TOP - 0.3, P.concrete, 0.09);
        m.pane('+z', ZF, x - 0.75, x + 0.75, 0.05, 2.4, SHADE, 0.03);
        m.box(x - 1.3, x + 1.3, 2.5, 2.66, ZF, ZF + 1.2, P.concrete, { under: true });
        m.box(x - 1.2, x + 1.2, TOP + 0.05, TOP + 2.0, ZF - 4.2, ZF - 1.4, c); // the head of the stair
        for (const k of [-1, 1]) for (let f = 0; f < N; f++) {
          const y = G + f * FH, i = s * 8 + f * 2 + (k > 0 ? 1 : 0);
          // front: a living-room window, and a balcony with its door
          m.pane('+z', ZF, x + k * 5.1 - 0.6, x + k * 5.1 + 0.6, y + 1, y + 2.2, P.windowDark, 0.04);
          m.pane('+z', ZF, x + k * 2.9 - 0.85, x + k * 2.9 + 0.85, y + 0.05, y + 2.15, P.windowDark, 0.04);
          if (i % 3) m.pane('+z', ZF, x + k * 5.1 - 0.62, x + k * 5.1 + 0.62, y + 2.25 - (i % 4) * 0.28, y + 2.25, shutter(0), 0.06);
          m.tray(x + k * 2.9 - 1.25, x + k * 2.9 + 1.25, y, ZF, 1.15, 0.95, bal);
          // back: bedroom, kitchen, a small high bathroom window
          for (const [u, w, h, d] of [[4.9, 1.2, 1.2, 1], [2.9, 1.0, 1.1, 1.05], [0.9, 0.5, 0.5, 1.6]]) m.pane('-z', Z0, x + k * u - w / 2, x + k * u + w / 2, y + d, y + d + h, P.windowDark, 0.04);
          if (i % 4 !== 1) washing(m, [x + k * 2.9 - 0.9, y + 0.72, Z0 - 0.45], [x + k * 2.9 + 0.9, y + 0.72, Z0 - 0.45], 3, i, 0.45);
        }
      });
      // the ends have one narrow window to a floor
      for (const f of ['+x', '-x'] as const) for (let k = 0; k < N; k++) m.pane(f, f === '+x' ? X : -X, -9.9, -9.1, G + k * FH + 1, G + k * FH + 2.1, P.windowDark, 0.04);
      for (const [x, k] of [[-17, 0], [17, 1]]) fourFlats(m, x, 13, k ? tint(c, 0.03) : tint(c, 0.05));
      // the public shelter: a low mound and the hood over its stair
      m.box(-3.6, 3.6, 0, 0.55, 2.2, 6.2, mix(P.summerGrass, P.grassDry, 0.7), { top: false });
      m.floor(-3.6, 3.6, 2.2, 6.2, 0.55, mix(P.summerGrass, P.grassDry, 0.4));
      m.face([[-1.1, 0, 7.2], [-1.1, 0, 4.0], [-1.1, 0.9, 4.0], [-1.1, 2.3, 6.2], [-1.1, 2.3, 7.2]], P.concrete);
      m.face([[1.1, 0, 7.2], [1.1, 0, 4.0], [1.1, 0.9, 4.0], [1.1, 2.3, 6.2], [1.1, 2.3, 7.2]], P.concrete);
      m.face([[-1.25, 2.3, 7.4], [1.25, 2.3, 7.4], [1.25, 2.3, 6.2], [-1.25, 2.3, 6.2]], tint(P.concrete, 0.03));
      m.face([[-1.25, 2.3, 6.2], [1.25, 2.3, 6.2], [1.25, 0.9, 4.0], [-1.25, 0.9, 4.0]], tint(P.concrete, 0.03));
      m.pane('+z', 6.6, -1.1, 1.1, 0.03, 2.28, 0x5c7466, 0);
      for (const u of [-2.6, 2.6]) m.box(u - 0.2, u + 0.2, 0.55, 1.4, 3, 3.4, P.concrete);
      // a washing frame, pines, a bench
      for (const z of [0.6, 3.6]) m.rod([-12, 0, z], [-12, 2, z], 0.12, P.steel);
      washing(m, [-12, 1.95, 0.6], [-12, 1.95, 3.6], 5, 3);
      for (const [x, z, h, k] of [[23.2, 2.6, 8.2, 1], [-25.6, 4.4, 9, 2], [7.6, 13.5, 7.6, 3], [-6.2, 11.0, 8.6, 4], [27.4, -9, 8.4, 5], [-8, -19.6, 7.8, 6], [13, -19.8, 8.6, 7]]) tree(m, 'pine', x, z, h, k);
      for (const [x, z] of [[-1.9, 10], [22, -2.4]]) { m.rod([x, 0, z], [x, 4.6, z], 0.13, P.concrete); m.box(x - 0.16, x + 0.16, 4.5, 4.72, z - 0.16, z + 0.16, P.windowLit, { under: true }); b.light([x, 0, z], 6, 0xffe8c4); }
    });
    if (y65) batch(b, (m) => { for (let i = 0; i < 28; i += i % 3 ? 2 : 1) heater(m, -22.2 + (i % 14) * 3.42, TOP + 0.05, i < 14 ? -11.4 : -12.6 + 5.3 - (Math.abs(((-22.2 + (i % 14) * 3.42 + 24) % 12) - 6) < 2 ? 4.6 : 0)); });
    if (y85) batch(b, (m) => {
      const paints = [0xc9a58a, 0xa9b7a4, 0xdcd2b8, 0x9fb0bf, 0xcdb271, 0xb98f7d, 0xe2ddd0, 0xb7a9b0];
      STAIRS.forEach((x, s) => { for (const k of [-1, 1]) for (let f = 0; f < N; f++) {
        const y = G + f * FH, [a, d] = [x + k * 2.9 - 1.25, x + k * 2.9 + 1.25], i = s * 8 + f * 2 + k, e = ZF + 1.15, p = paints[(i + 9) % 8];
        if (f === 0) {
          if ((s + (k > 0 ? 1 : 0)) % 3 === 2) continue;
          // a room built out from the ground floor
          const [u0, u1] = k > 0 ? [a - 0.05, x + 5.9] : [x - 5.9, d + 0.05];
          m.box(u0, u1, 0, G + 2.5, ZF, ZF + 2.9, p, { top: false });
          m.box(u0 - 0.12, u1 + 0.12, G + 2.5, G + 2.62, ZF, ZF + 3.05, s % 2 ? P.tinSheet : P.concrete, { under: true });
          m.pane('+z', ZF + 2.9, u0 + 0.5, u0 + 1.9, 1.3, 2.5, P.windowDark, 0.03);
          m.pane('+z', ZF + 2.9, u1 - 1.4, u1 - 0.5, 0.1, 2.2, 0x6b5744, 0.03);
        } else if (shut(s, k, f)) {
          // shutters or block above the parapet, a window in them
          m.pane('+z', e, a, d, y + 0.95, y + 2.55, p, 0.02);
          m.pane('+z', e, a + 0.35, d - 0.35, y + 1.05, y + 2.1, P.windowDark, 0.04);
          for (const [g, q] of [['-x', a], ['+x', d]] as const) m.pane(g, q, ZF, e, y + 0.95, y + 2.55, p, 0);
          m.floor(a, d, ZF, e, y + 2.55, p);
        }
      } });
      for (const [x, z] of [[-14.4, -8], [-2, -12.6], [9.8, -8.4], [21, -12.8]]) dish(m, x, TOP + 0.05, z);
    });
    if (y05) batch(b, (m) => {
      for (const x of [STAIRS[1], STAIRS[2]]) {
        const [a, d, z] = [x - 1.35, x + 1.35, ZF + 2.0], h = TOP + 0.9;
        m.pane('+z', z, a, d, 2.7, h, P.glass, 0, { mat: 'glass' });
        for (const [g, q] of [['-x', a], ['+x', d]] as const) m.pane(g, q, ZF, z, 0, h, P.glass, 0, { mat: 'glass' });
        m.pane('+z', z, a, d, 0, 2.7, P.cladGrey, 0);
        m.pane('+z', z, x - 0.55, x + 0.55, 0.05, 2.2, P.steel, 0.03);
        m.floor(a - 0.08, d + 0.08, ZF, z + 0.08, h, P.steel);
        for (const u of [a, d]) m.box(u - 0.08, u + 0.08, 0, h, z - 0.08, z + 0.08, P.steel);
        for (let f = 1; f <= N; f++) m.box(a - 0.05, d + 0.05, G + f * FH - 0.1, G + f * FH + 0.06, z - 0.02, z + 0.07, P.steel, { under: true });
      }
    });
    if (y65) batch(b, (m) => { parked(m, 16.5, 0.05, 20.7, y05 ? 0xb9bcc0 : 0x8fa7b5, y05); parked(m, 24, 0.05, 20.7, y05 ? 0x7d2f2a : 0xd9d2bd, y05); });
    b.collider(48, 9, { at: [0, 0, -9.5] });
    for (const x of [-17, 17]) b.collider(12, 8, { at: [x, 0, 13] });
    b.collider(7.2, 5, { at: [0, 0, 4.7] });
  },
};

/** Two storeys, two flats to a floor, a hipped tile roof; the door is in the middle of the front. */
function fourFlats(m: Batch, x: number, z: number, c: number): void {
  const [X2, Z2, H] = [6, 4, 5.9];
  m.box(x - X2, x + X2, 0, 0.5, z - Z2, z + Z2, P.concreteDark, { top: false });
  m.box(x - X2, x + X2, 0.5, H, z - Z2, z + Z2, c, { top: false });
  m.roof(x - X2, x + X2, z - Z2, z + Z2, H, 1.9, P.marseillesTile, { ov: 0.4, hip: 4 });
  m.pane('+z', z + Z2, x - 0.55, x + 0.55, 0.1, 2.3, 0x6a7f70, 0.04);
  m.box(x - 1.1, x + 1.1, 2.4, 2.52, z + Z2, z + Z2 + 0.9, P.concrete, { under: true });
  m.pane('+z', z + Z2, x - 0.4, x + 0.4, 3.4, 5.0, P.windowDark, 0.04);
  for (const y of [0.5, 3.2]) {
    for (const s of [-1, 1]) {
      m.pane('+z', z + Z2, x + s * 3.6 - 0.7, x + s * 3.6 + 0.7, y + 0.95, y + 2.1, P.windowDark, 0.04);
      for (const u of [2, 4.4]) m.pane('-z', z - Z2, x + s * u - 0.5, x + s * u + 0.5, y + 1, y + 2.1, P.windowDark, 0.04);
      m.pane(s > 0 ? '+x' : '-x', x + s * X2, z - 0.6, z + 0.6, y + 1, y + 2.1, P.windowDark, 0.04);
      for (const u of [-1.02, 1.02]) m.pane('+z', z + Z2, x + s * 3.6 + u - 0.28, x + s * 3.6 + u + 0.28, y + 0.95, y + 2.1, 0x8fa39a, 0.06);
    }
  }
}
