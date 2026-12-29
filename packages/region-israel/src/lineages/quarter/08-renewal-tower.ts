import { P, car, tint, type BuildingDef } from '@ah/kit';
import { batch, tree, type Batch } from './shared';

/*
 * Stands alone, 50 x 44. A car park of two storeys with a planted deck on it fills the back two
 * thirds; the tower stands at the left and comes down to the street with its lobby, the side block
 * at the right.
 */
const T = { x0: -21, x1: 3, z0: -8, z1: 14 }; // the tower, 24 by 22 m
const S = { x0: 9, x1: 23, z0: -17, z1: 5 }; // the side block
const DK = 6.2; // the deck
const FH = 3.1, N = 18, NS = 8; // storeys above the two of the base; side block's storeys in all

export const renewalTower: BuildingDef = {
  id: 'renewal-tower',
  name: 'Clearance and rebuilding',
  style: 'Contemporary residential tower',
  date: '2018',
  summary:
    'A tower of twenty storeys and a side block of eight stand on a car park with a garden on its roof. Four walk-ups of the 1950s stood here. ' +
    'Under the scheme called clearance and rebuilding (pinui-binui) a large majority of the flat owners sign an agreement with a developer, who pulls the old blocks down, pays the owners’ rent while the work goes on, and gives each a new and larger flat. The other flats are his to sell. ' +
    'It works where land is dear enough, so it began in the towns nearest Tel Aviv. A household that came to the estate in 1957 with nothing may end with a flat on the twelfth floor; tenants who only rented have to look elsewhere. ' +
    'Stone reaches as high as the eye on the pavement, and plaster does the rest.',
  materials: ['reinforced concrete', 'thin stone cladding', 'acrylic plaster', 'glass balustrades', 'aluminium'],
  lookFor: [
    { label: 'Stack of safe rooms', note: 'Since 1992 every new flat has one room of thick concrete with a steel shutter. Set one above another they make a blind tower that also stiffens the building.', at: [3.2, 34, 9.6] },
    { label: 'Stepping balconies', note: 'Each floor’s balconies stand to one side of those below, so that they have open sky above and may be larger under the rules.', at: [-9, 36, 15.8] },
    { label: 'Stone cladding', note: 'Slabs about three centimetres thick on the lowest floors, held to the concrete by metal anchors.', at: [-19.5, 8, 14.2] },
    { label: 'Car park and garden deck', note: 'Two storeys of parking, and on top of it soil deep enough for shrubs and small trees.', at: [6, 6.9, 10.6] },
    { label: 'Laundry screens', note: 'Louvres hide the washing and the air-conditioners. The planning rules now insist on them.', at: [-9, 24, -8.6] },
    { label: 'Panels on the roof', note: 'A tower’s roof is too small for a heater to every flat, so the upper floors are served and the rest use gas or electricity.', at: [-14, 64.4, 8] },
  ],
  modelledOn: 'Generic, after projects planned or built in Lod, Ramla and most towns of the central plain.',
  build(b) {
    const pale = P.concreteWhite, stone = P.stoneCladding, band = tint(P.shikunPlaster, -0.06), rail = P.glassGreen;
    const y0 = DK, top = DK + N * FH;
    batch(b, (m) => {
      m.floor(-25, 25, -22, 22, 0.03, P.paving);
      m.floor(-25, 25, 17.6, 22, 0.045, tint(P.paving, -0.06));
      // the car park: open slots between bands of concrete, a ramp door at the side
      const [a, d, e, g] = [-23.5, 24, -19, 10];
      m.box(a, d, 0, DK, e, g, tint(P.concrete, 0.03), { top: false });
      m.box(a, d, DK, DK + 1.0, e, g, stone, { top: false });
      m.floor(a, d, e, g, DK + 0.45, P.leafDark);
      for (const y of [1.2, 4.2]) {
        m.pane('-z', e, a + 0.8, d - 0.8, y, y + 1.2, 0x35383a, 0.02);
        m.pane('+x', d, e + 0.8, g - 6.2, y, y + 1.2, 0x35383a, 0.02);
        m.pane('-x', a, e + 0.8, g - 0.8, y, y + 1.2, 0x35383a, 0.02);
        for (let i = 0; i < 12; i++) m.pane('-z', e, a + 0.8 + i * 4.1, a + 1.2 + i * 4.1, y, y + 1.2, P.concrete, 0.04);
      }
      m.pane('+x', d, g - 5.4, g - 0.8, 0.05, 3.2, P.cladGrey, 0.03);
      // street front of the base: shops and stone
      m.pane('+z', g, 3.2, d, 0.02, DK, stone, 0.03);
      for (let i = 0; i < 4; i++) m.pane('+z', g, 4.2 + i * 5, 8.4 + i * 5, 0.2, 3.4, P.glassDark, 0.06, { mat: 'glass' });
      m.box(3.2, d, 3.7, 4.0, g, g + 1.6, P.cladGrey, { under: true });
      // paths and planting on the deck, clear of the two blocks
      m.floor(3.4, 8.6, -18, 9.4, DK + 0.5, P.paving);
      for (const [x, z, h, k] of [[6, 6.8, 3.4, 1], [5.2, -14, 3.6, 2], [-14, -14.5, 3.8, 3], [-6, -13.5, 3.4, 4], [15, 7.6, 3, 5]]) tree(m, 'round', x, z, h, k, DK + 0.45);
    });
    batch(b, (m) => {
      // the tower: stone to the fourth floor, plaster above, two dark bands up the front
      const ys = y0 + 2 * FH;
      m.box(T.x0, T.x1, 0, ys, T.z0, T.z1, stone, { top: false });
      m.box(T.x0, T.x1, ys, top + 1.1, T.z0, T.z1, pale, { top: false });
      m.floor(T.x0, T.x1, T.z0, T.z1, top + 0.1, P.concrete);
      m.pane('+z', T.z1, -10.2, -7.8, ys, top + 1.1, band, 0.03);
      m.pane('-z', T.z0, -11.4, -6.6, ys, top + 1.1, band, 0.03);
      for (let i = 1; i < 9; i++) m.pane('+z', T.z1, T.x0, T.x1, i * 1.36, i * 1.36 + 0.05, tint(stone, -0.12), 0.015);
      // lobby
      m.pane('+z', T.z1, -14, -4, 0.1, 4.6, P.glass, 0.05, { mat: 'glass' });
      for (const u of [-11.5, -9, -6.5]) m.pane('+z', T.z1, u - 0.06, u + 0.06, 0.1, 4.6, P.cladGrey, 0.08);
      m.box(-14.8, -3.2, 4.7, 5.05, T.z1, T.z1 + 2.8, P.cladGrey, { under: true });
      for (const u of [-14.4, -3.6]) m.box(u - 0.15, u + 0.15, 0, 4.7, T.z1 + 2.3, T.z1 + 2.6, P.cladGrey);
      // safe rooms: a blind stack on the right side near the front, a small steel shutter to a floor
      m.box(T.x1, T.x1 + 0.9, 0, top + 1.6, 7.2, 12, tint(pale, -0.05), { under: false });
      for (let f = 0; f < N; f++) m.pane('+x', T.x1 + 0.9, 9.1, 10.1, y0 + f * FH + 1.0, y0 + f * FH + 2.0, P.cladGrey, 0.05);
      m.box(T.x0 - 0.9, T.x0, DK, top + 1.6, -6, -1.2, tint(pale, -0.05));
      for (let f = 0; f < N; f++) m.pane('-x', T.x0 - 0.9, -4.1, -3.1, y0 + f * FH + 1.0, y0 + f * FH + 2.0, P.cladGrey, 0.05);
      for (let f = 0; f < N; f++) {
        const y = y0 + f * FH, s = f % 2 ? 1.3 : -1.3;
        // front: two deep balconies that step from side to side
        for (const u of [-15.6, -2.4]) { bal(m, u + s - 2.4, u + s + 2.4, y, T.z1, 2.0, rail); m.pane('+z', T.z1, u - 2.6, u + 2.6, y + 0.1, y + 2.4, P.windowDark, 0.04); }
        // back: windows and the louvred laundry screens
        for (const u of [-19, -15.4, -2.6, 1]) m.pane('-z', T.z0, u - 0.8, u + 0.8, y + 0.9, y + 2.3, P.windowDark, 0.04);
        m.pane('-z', T.z0, -10.4, -7.6, y + 0.3, y + 2.4, P.cladGrey, 0.4);
        // sides
        for (const z of [-5, -0.6, 3.8]) m.pane('+x', T.x1, z - 0.9, z + 0.9, y + 0.9, y + 2.3, P.windowDark, 0.04);
        for (const z of [2.2, 6.4, 11]) m.pane('-x', T.x0, z - 0.9, z + 0.9, y + 0.9, y + 2.3, P.windowDark, 0.04);
      }
      // roof: lift head, tanks behind a screen, panels
      m.box(-13, -5, top + 0.1, top + 4.2, -3.5, 4, band);
      m.box(-4, 1.4, top + 0.1, top + 2.2, -6.4, -1, P.cladGrey);
      for (let r = 0; r < 3; r++) m.face([[-19.6, top + 0.5, 7.2 + r * 2.1], [1.4, top + 0.5, 7.2 + r * 2.1], [1.4, top + 1.5, 5.8 + r * 2.1], [-19.6, top + 1.5, 5.8 + r * 2.1]], P.solarGlass);
    });
    batch(b, (m) => {
      // the side block, on the deck
      const yt = DK + (NS - 2) * FH;
      m.box(S.x0, S.x1, DK, yt + 1.0, S.z0, S.z1, pale, { top: false });
      m.box(S.x0 - 0.02, S.x1 + 0.02, DK, DK + FH, S.z0 - 0.02, S.z1 + 0.02, stone, { top: false });
      m.floor(S.x0, S.x1, S.z0, S.z1, yt + 0.1, P.concrete);
      m.box(14, 18, yt + 0.1, yt + 2.8, -8, -4, band);
      for (let r = 0; r < 2; r++) m.face([[10, yt + 0.4, 3 - r * 2.6], [22, yt + 0.4, 3 - r * 2.6], [22, yt + 1.3, 1.7 - r * 2.6], [10, yt + 1.3, 1.7 - r * 2.6]], P.solarGlass);
      m.box(S.x1, S.x1 + 0.7, DK, yt + 1.3, -16, -12, tint(pale, -0.05));
      for (let f = 0; f < NS - 2; f++) {
        const y = DK + f * FH, s = f % 2 ? 0.8 : -0.8;
        if (f) bal(m, 16 + s - 4.2, 16 + s + 4.2, y, S.z1, 1.8, rail);
        for (const u of [12.6, 19.4]) m.pane('+z', S.z1, u - 1.5, u + 1.5, y + 0.1, y + 2.4, P.windowDark, 0.04);
        for (const z of [-14, -8.5, -3, 2]) m.pane('-x', S.x0, z - 0.8, z + 0.8, y + 0.9, y + 2.3, P.windowDark, 0.04);
        for (const z of [-8.5, -3, 2]) m.pane('+x', S.x1, z - 0.8, z + 0.8, y + 0.9, y + 2.3, P.windowDark, 0.04);
        for (const u of [11.4, 20.6]) m.pane('-z', S.z0, u - 0.8, u + 0.8, y + 0.9, y + 2.3, P.windowDark, 0.04);
        m.pane('-z', S.z0, 14.6, 17.4, y + 0.3, y + 2.4, P.cladGrey, 0.35);
        m.pane('+x', S.x1 + 0.7, -14.5, -13.5, y + 1, y + 2, P.cladGrey, 0.05);
      }
    });
    batch(b, (m) => {
      for (const x of [-20, 8.5, 20]) tree(m, 'round', x, 17.8, 4.6, x);
      for (const x of [-17.2, 5.6]) { m.rod([x, 0, 17.4], [x, 4.2, 17.4], 0.14, P.cladGrey); m.box(x - 0.18, x + 0.18, 4.1, 4.28, 17.2, 17.6, P.windowLit, { under: true }); b.light([x, 0, 17.4], 6, 0xffefd8); }
      m.box(-14.6, -3.4, 4.62, 4.7, T.z1 + 2.7, T.z1 + 2.8, P.windowLit); // the lit edge of the canopy
    });
    b.light([-9, 0, 16], 6, 0xffefd8);
    car(b, 'modern', 0xc9ccce, [14, 0.04, 20], Math.PI / 2);
    b.collider(47.5, 29, { at: [0.25, 0, -4.5] });
    b.collider(24.9, 4, { at: [-8.55, 0, 12] });
  },
};

/** A balcony with a slab and a glass front, its ends open to the side: 8 triangles. */
function bal(m: Batch, x0: number, x1: number, y: number, z: number, d: number, rail: number): void {
  const e = z + d;
  m.floor(x0, x1, z, e, y + 0.12, P.concrete);
  m.pane('+z', e, x0, x1, y - 0.12, y + 0.22, P.white, 0);
  m.face([[x0, y - 0.12, z], [x1, y - 0.12, z], [x1, y - 0.12, e], [x0, y - 0.12, e]], P.concreteWhite);
  m.pane('+z', e, x0, x1, y + 0.22, y + 1.15, rail, 0);
}
