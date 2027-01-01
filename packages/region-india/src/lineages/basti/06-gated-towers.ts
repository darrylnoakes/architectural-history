import { P, car, datePalm, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Batch, batch, oneOf, rebar, tank, trait } from './shared';

/*
 * Stands alone, 64 x 52, the road along +Z. A gate in the middle of the front wall, a drive round a
 * lawn, a podium for cars with two towers on it, a clubhouse on the right and behind that a third
 * tower stopped at its frame. The towers are drawn as cheaply as they can be: a block, four stacks
 * of balconies, a band and a row of panes to each floor.
 */
const FH = 3.05;
const POD = 3.8;
const TW = 17;
const TD = 13;
const T1 = { x: -20, z: -11 };
const T2 = { x: 1.6, z: -11 };
const T3 = { x: 22.5, z: -14 };

interface Paint { wall: number; trim: number; stripe: number }

/** A balcony as a solid band: the five faces that show, not the one against the wall. */
function balcony(m: Batch, x: number, y: number, zw: number, sz: 1 | -1, c: number): void {
  const [a, d, lo, hi] = [x - 2.1, x + 2.1, y - 0.12, y + 0.92];
  const [z0, z1] = sz > 0 ? [zw, zw + 1.3] : [zw - 1.3, zw];
  m.pane(sz > 0 ? '+z' : '-z', sz > 0 ? z1 : z0, a, d, lo, hi, c, 0);
  m.pane('+x', d, z0, z1, lo, hi, c, 0);
  m.pane('-x', a, z0, z1, lo, hi, c, 0);
  m.floor(a, d, z0, z1, hi, c);
  m.quad([a, lo, z0], [d, lo, z0], [d, lo, z1], [a, lo, z1], c);
}

function tower(b: Builder, m: Batch, c: Paint, floors: number, k: string): void {
  const top = floors * FH;
  // the block, with its middle set back a little front and rear
  m.box(-TW / 2, TW / 2, 0, top, -TD / 2 + 1, TD / 2 - 1, c.wall, { top: false });
  for (const s of [-1, 1]) m.box(s > 0 ? 2.6 : -TW / 2 + 0.6, s > 0 ? TW / 2 - 0.6 : -2.6, 0, top + 0.02, -TD / 2, TD / 2, c.wall);
  m.floor(-TW / 2, TW / 2, -TD / 2 + 1, TD / 2 - 1, top, P.concrete);
  // an upright stripe of the second colour on each face, running up past the roof
  for (const s of [-1, 1]) {
    m.box(-1.0, 1.0, 0, top + 2.2, Math.min(s * (TD / 2 - 1), s * (TD / 2 - 0.45)), Math.max(s * (TD / 2 - 1), s * (TD / 2 - 0.45)), c.stripe);
    m.pane(s > 0 ? '+x' : '-x', s * TW / 2, -1.3, 1.3, 0, top, c.stripe, 0.02);
  }
  for (let f = 0; f < floors; f++) {
    const y = f * FH;
    for (const sz of [-1, 1] as const) {
      const g = sz > 0 ? '+z' : '-z';
      const zw = sz * TD / 2, zi = sz * (TD / 2 - 1);
      for (const sx of [-1, 1]) {
        // a stack of balconies across each wing, its rail a solid band
        const x = sx * 5.25;
        const o = trait(b, `${k}${f}${sx}${sz}`) < 0.7 ? { glow: false as const } : undefined; // most flats stand empty
        balcony(m, x, y, zw, sz, f % 5 === 4 ? c.stripe : c.trim);
        m.pane(g, zw, x - 1.9, x - 0.1, y + 0.9, y + 2.35, P.windowDark, 0.03, o);
        if (sz > 0) m.pane(g, zw, x + 0.4, x + 1.9, y + 0.9, y + 2.35, P.windowDark, 0.03, o);
        m.pane(g, zi, sx * 1.8 - 0.55, sx * 1.8 + 0.55, y + 0.95, y + 2.3, P.windowDark, 0.03, o);
      }
      m.pane(g, sz * (TD / 2 - 0.45), -0.45, 0.45, y + 1.0, y + 2.3, P.windowDark, 0.03);
    }
    for (const sx of [-1, 1]) for (const z of [-3.4, 3.4]) m.pane(sx > 0 ? '+x' : '-x', sx * TW / 2, z - 0.75, z + 0.75, y + 0.95, y + 2.3, P.windowDark, 0.03, trait(b, `${k}s${f}${sx}${z}`) < 0.7 ? { glow: false } : undefined);
    if (f) for (const sx of [-1, 1]) m.pane(sx > 0 ? '+x' : '-x', sx * TW / 2, -TD / 2 + 1, TD / 2 - 1, y - 0.12, y + 0.03, c.trim, 0.025);
  }
  // the crown: a parapet band, the lift house with a small domed kiosk on it, tanks
  for (const s of [-1, 1]) {
    m.box(s > 0 ? 2.4 : -TW / 2 + 0.4, s > 0 ? TW / 2 - 0.4 : -2.4, top, top + 1.2, -TD / 2 - 0.2, -TD / 2 + 0.1, c.trim);
    m.box(s > 0 ? 2.4 : -TW / 2 + 0.4, s > 0 ? TW / 2 - 0.4 : -2.4, top, top + 1.2, TD / 2 - 0.1, TD / 2 + 0.2, c.trim);
    m.box(s > 0 ? TW / 2 - 0.7 : -TW / 2 + 0.4, s > 0 ? TW / 2 - 0.4 : -TW / 2 + 0.7, top, top + 1.2, -TD / 2 + 0.1, TD / 2 - 0.1, c.trim);
  }
  m.box(-2.3, 2.3, top, top + 3.4, -3, 3, c.wall);
  m.box(-2.6, 2.6, top + 3.4, top + 3.6, -3.3, 3.3, c.trim, { under: true });
  if (trait(b, 'crown') < 0.65 || b.variant === 0) {
    for (const x of [-1.2, 1.2]) for (const z of [-1.2, 1.2]) m.box(x - 0.14, x + 0.14, top + 3.6, top + 5.4, z - 0.14, z + 0.14, c.trim, { top: false });
    m.box(-1.7, 1.7, top + 5.4, top + 5.6, -1.7, 1.7, c.trim, { under: true });
    m.turn([[1.25, 0], [1.45, 0.5], [1.2, 1.1], [0.55, 1.6], [0.12, 1.9], [0, 2.7]], 8, 0, top + 5.6, 0, c.stripe);
  } else for (const x of [-1.2, 1.2]) m.box(x - 0.3, x + 0.3, top + 3.6, top + 6.5, -2.4, 2.4, c.stripe);
  for (const x of [-6.6, -5.2, 5.2, 6.6]) if (trait(b, k + x) < 0.7) tank(m, x, top, -3.6, 0.65, 0.4, x < 0 ? P.sintexBlack : P.white);
}

export const gatedTowers: BuildingDef = {
  id: 'gated-towers',
  name: 'Gated towers',
  style: 'Developer’s concrete high-rise',
  date: 'c. 2014',
  summary:
    'Flats on the highway behind a wall, sold from a brochure with a name from the stories of Krishna. A company buys fields, stacks a hundred or more flats over a floor of parking, and offers what the town does not: lifts, a guard, a generator, a lawn and water from its own borehole. ' +
    'Such flats are advertised to people in and near Delhi as a second home for festivals and weekends. How many stand empty is not recorded; in this model few windows are lit. ' +
    'Here the third tower has stopped at its frame. Flats are commonly sold before they are built. Some developers have run short or used the money elsewhere, and round Delhi above all many buyers have waited years for theirs.',
  materials: ['reinforced concrete frame', 'concrete block', 'textured exterior paint', 'aluminium windows', 'moulded plaster and glass-fibre ornament'],
  lookFor: [
    { label: 'Guarded gate', note: 'A cabin, a barrier and a register for visitors. The domes are thin shells for show.', at: [0, 7.2, 24.4] },
    { label: 'Stacked balconies', note: 'The same flat repeated floor after floor, its balconies painted as bands.', at: [-14.7, 20, -2.8] },
    { label: 'Podium', note: 'A deck with the cars beneath it, so that the towers stand clear of the traffic of their own residents.', at: [-9.2, 3.9, 1.3] },
    { label: 'Stopped tower', note: 'Columns, slabs and rusting rods. The money ran out or went elsewhere.', at: [22.5, 25.5, -8] },
    { label: 'Lawn', note: 'Grass kept green through the hot months with water pumped from under the ground, in a region where the water table is falling in many places.', at: [-15, 0.4, 13] },
  ],
  modelledOn: 'Generic, after the high-rise projects along the Delhi to Agra highway near Vrindavan.',
  build(b) {
    const c: Paint = oneOf(b, 'paint', [
      { wall: mix(P.cream, P.dholpurBeige, 0.5), trim: P.whiteRender, stripe: mix(P.terracotta, P.claddingRed, 0.4) },
      { wall: P.dholpurBeige, trim: P.cream, stripe: P.claddingRed },
      { wall: P.whiteRender, trim: mix(P.dholpurBeige, P.white, 0.3), stripe: mix(P.saffron, P.terracotta, 0.55) },
      { wall: mix(P.cream, P.distemperPink, 0.35), trim: P.white, stripe: P.sikriRed },
    ]);
    const hero = b.variant === 0;
    const n1 = hero ? 14 : 12 + Math.floor(trait(b, 'n1') * 4);
    const n2 = hero ? 14 : trait(b, 'n2') < 0.6 ? n1 : Math.max(12, n1 - 1);
    const n3 = hero ? 8 : 4 + Math.floor(trait(b, 'n3') * 7);

    // ---- the ground: paving, lawns, the drive from the gate
    batch(b, (m) => {
      m.floor(-31.9, 31.9, -25.9, 25.9, 0.012, mix(P.concrete, P.dholpurBeige, 0.35));
      m.floor(-3.4, 3.4, 2, 25.9, 0.025, P.asphalt);
      m.floor(-31, 14, 1.4, 6.2, 0.03, P.asphalt);
      for (const [x0, x1, z0, z1] of [[-30.6, -4.6, 7.4, 22.6], [4.6, 13.6, 7.4, 22.6]]) {
        m.box(x0 - 0.15, x1 + 0.15, 0, 0.16, z0 - 0.15, z1 + 0.15, P.concreteWhite);
        m.floor(x0, x1, z0, z1, 0.18, P.grass);
      }
      m.turn([[2.6, 0], [2.6, 0.55], [2.3, 0.55], [2.3, 0.4], [0, 0.4]], 12, -17.6, 0.16, 15, P.concreteWhite);
      m.turn([[2.28, 0.44], [0, 0.44]], 12, -17.6, 0.16, 15, P.water);
      m.turn([[0.25, 0.4], [0.18, 1.3], [0.9, 1.5], [0, 1.55]], 8, -17.6, 0.16, 15, c.wall);
      m.lasting(() => m.box(-28.8, -5.6, 0.16, 0.9, 8.0, 8.5, P.hedge));
      m.floor(14.6, 31.2, -24.8, -4.6, 0.03, tint(P.dungFloor, 0.02)); // the site of the third tower
      // the wall all round, in panels
      for (const [x0, x1, z0, z1] of [[-31.9, -7.4, 25.5, 25.8], [7.4, 31.9, 25.5, 25.8], [-31.9, 31.9, -25.9, -25.6], [-31.9, -31.6, -25.6, 25.5], [31.6, 31.9, -25.6, 25.5]]) m.box(x0, x1, 0, 2.3, z0, z1, c.wall);
      for (const s of [-1, 1]) m.box(s > 0 ? 7.4 : -31.9, s > 0 ? 31.9 : -7.4, 2.3, 2.45, 25.42, 25.88, c.stripe);
    });

    // ---- the podium: an open floor of columns, the cars in the dark of it, a deck with planting
    batch(b, (m) => {
      const [x0, x1, z0, z1] = [-31, 12.6, -21, 1.2];
      m.box(x0, x1, POD - 0.7, POD, z0, z1, c.trim, { under: true });
      m.pane('+z', z1, x0, x1, POD - 0.5, POD - 0.2, c.stripe, 0.02);
      m.floor(x0 + 0.4, x1 - 0.4, z0 + 0.4, z1 - 0.4, POD + 0.015, P.cementPatch);
      m.box(x0 + 1, x1 - 1, 0, POD - 0.7, z0 + 0.6, z0 + 9, P.cementPatch, { top: false });
      for (let i = 0; i <= 8; i++) for (const z of [z1 - 0.6, z1 - 6]) m.box(x0 + 0.3 + (i * (x1 - x0 - 1)) / 8, x0 + 0.7 + (i * (x1 - x0 - 1)) / 8, 0, POD - 0.7, z - 0.3, z + 0.3, P.rccGrey, { top: false });
      m.loose(() => {
        // parked cars, as plain shapes
        const cols = [P.cladWhite, P.steel, 0x3a3f45, P.cladRed, P.cladWhite, P.cladBlue];
        for (let i = 0; i < 13; i++) {
          if (trait(b, `c${i}`) > 0.5) continue;
          const x = x0 + 2.4 + i * 3.1, cc = cols[Math.floor(trait(b, `cc${i}`) * 6)];
          m.box(x - 0.85, x + 0.85, 0.25, 0.85, -4.6, -0.6, cc, { under: true });
          m.taper(x - 0.8, x + 0.8, 0.85, 1.42, -3.9, -1.5, 0.18, P.slate);
        }
      });
      for (const x of [-26, -9, 7]) m.box(x - 0.8, x + 0.8, POD - 0.8, POD - 0.72, -2.6, -2.4, P.windowLit, { under: true });
      for (const [a, d] of [[-30, -11], [-7.6, 11.6]]) m.lasting(() => m.box(a, d, POD, POD + 0.75, 0.3, 1.0, P.hedge));
    });
    for (const x of [-26, -9, 7]) b.light([x, 0, 0], 4.5, 0xe8f2ff);

    // ---- the two towers
    batch(b, (m) => m.at(T1.x, POD, T1.z, () => tower(b, m, c, n1, 'a')));
    batch(b, (m) => m.at(T2.x, POD, T2.z, () => tower(b, m, c, n2, 'b')));

    // ---- the third, stopped
    batch(b, (m) => m.at(T3.x, 0, T3.z, () => {
      const w = 13, d = 11, g = P.rccGrey;
      for (let f = 1; f <= n3; f++) m.box(-w / 2, w / 2, f * FH - 0.2, f * FH, -d / 2, d / 2, f % 2 ? g : tint(g, -0.02), { under: true });
      for (const x of [-w / 2 + 0.3, -2.1, 2.1, w / 2 - 0.3]) for (const z of [-d / 2 + 0.3, d / 2 - 0.3]) {
        m.box(x - 0.25, x + 0.25, 0, n3 * FH, z - 0.25, z + 0.25, tint(g, -0.04), { top: false });
        rebar(m, x, n3 * FH, z, 1.5);
      }
      m.box(-2, 2, 0, n3 * FH + 1.4, -2.2, 2.2, tint(g, -0.08)); // the lift shaft
      // brick begun on the lower floors
      for (let f = 0; f < Math.min(3, n3); f++) {
        m.box(-w / 2 + 0.55, -2.4, f * FH, (f + 1) * FH - 0.2, d / 2 - 0.5, d / 2 - 0.25, P.brickOrange, { top: false });
        if (f < 2) m.box(w / 2 - 0.45, w / 2 - 0.2, f * FH, (f + 1) * FH - 0.2, -d / 2 + 0.6, d / 2 - 0.6, P.brickOrange, { top: false });
      }
      m.loose(() => {
        m.turn([[2.0, 0], [1.1, 0.8], [0, 1.5]], 8, -4.6, 0, 8, P.riverSand);
        m.box(1.5, 4.2, 0, 1.1, 7.4, 8.8, P.brickOrange);
      });
    }));

    // ---- the clubhouse and its pool
    batch(b, (m) => {
      const [x0, x1, z0, z1] = [15.8, 30.2, 3.4, 12];
      m.shell(x0, x1, z0, z1, 0, 4.6, 5.5, 0.25, c.wall, P.concrete);
      m.box(x0 - 0.3, x1 + 0.3, 4.4, 4.65, z1, z1 + 2.2, c.trim, { under: true });
      for (let i = 0; i < 5; i++) {
        const x = x0 + 0.4 + (i * (x1 - x0 - 0.8)) / 4;
        m.turn([[0.28, 0], [0.22, 4.4]], 7, x, 0, z1 + 1.8, c.trim);
        if (i < 4) m.pane('+z', z1, x + 0.7, x + 2.8, 0.2, 3.4, P.glassDark, 0.03);
      }
      for (const [f, p] of [['+x', x1], ['-x', x0]] as const) for (const z of [5.4, 9.2]) m.pane(f, p, z - 1, z + 1, 1, 3.4, P.glassDark, 0.03);
      m.turn([[2.2, 0], [2.2, 0.9], [2.45, 1.5], [2.1, 2.6], [1.1, 3.5], [0.15, 4.1], [0, 5.0]], 12, (x0 + x1) / 2, 4.6, (z0 + z1) / 2, c.stripe);
      m.box(17, 28.4, 0, 0.35, 15.6, 21.8, P.dholpurBeige);
      m.floor(17.6, 27.8, 16.2, 21.2, 0.37, P.water);
      m.lasting(() => m.box(16.6, 28.8, 0, 0.9, 22.6, 23.1, P.hedge));
    });
    b.light([23, 0, 14.4], 4, 0xffe2b0);

    // ---- the gate: two piers, a beam, plaster domes; the cabin and the barrier
    batch(b, (m) => {
      for (const s of [-1, 1]) {
        m.box(s * 6.1 - 1.3, s * 6.1 + 1.3, 0, 5.2, 23.6, 25.9, c.wall);
        m.box(s * 6.1 - 1.5, s * 6.1 + 1.5, 5.2, 5.5, 23.4, 26, c.trim, { under: true });
        m.turn([[1.0, 0], [1.0, 0.5], [1.18, 0.95], [0.95, 1.6], [0.4, 2.1], [0.08, 2.4], [0, 3.1]], 8, s * 6.1, 5.5, 24.7, c.stripe);
        for (const f of ['+z', '-z'] as const) m.pane(f, f === '+z' ? 25.9 : 23.6, s * 6.1 - 0.7, s * 6.1 + 0.7, 0.8, 4.2, c.stripe, 0.02);
      }
      m.box(-4.8, 4.8, 4.3, 5.4, 24.1, 25.4, c.wall, { under: true });
      m.box(-5, 5, 5.4, 5.6, 23.9, 25.6, c.trim, { under: true });
      // the name of the place, as raised blocks with a light behind them
      for (let i = 0; i < 9; i++) if (i !== 4) m.pane('+z', 25.4, -3.4 + i * 0.75, -2.95 + i * 0.75, 4.55, 5.1, P.windowLit, 0.03);
      m.box(-0.9, 0.9, 0, 2.6, 22.0, 23.8, c.trim);
      m.box(-1.2, 1.2, 2.6, 2.75, 21.7, 24.1, c.stripe, { under: true });
      for (const f of ['+x', '-x'] as const) m.pane(f, f === '+x' ? 0.9 : -0.9, 22.3, 23.5, 1.1, 2.1, P.windowDark, 0.03);
      m.pane('+z', 23.8, -0.6, 0.6, 1.1, 2.1, P.windowLit, 0.03);
      for (const s of [-1, 1]) {
        m.box(s * 1.35 - 0.15, s * 1.35 + 0.15, 0, 1.1, 24.35, 24.65, P.hoardingYellow);
        for (let j = 0; j < 4; j++) m.box(Math.min(s * (1.5 + j * 0.8), s * (2.3 + j * 0.8)), Math.max(s * (1.5 + j * 0.8), s * (2.3 + j * 0.8)), 0.95, 1.05, 24.46, 24.54, j % 2 ? P.white : P.cladRed, { under: true });
      }
    });
    b.light([0, 0, 25], 5, 0xfff0d0);
    car(b, 'modern', oneOf(b, 'car', [P.cladWhite, P.steel, P.cladRed]), [2.4, 0.03, 14.5], 0);
    for (const [x, z] of [[-27, 20], [8.6, 20]] as const) datePalm(b, 5.5, [x, 0.16, z], { seed: b.seed + Math.round(x) });

    b.collider(41.6, 8.4, { at: [-9.2, 0, -16.2] });
    b.collider(13, 11, { at: [T3.x, 0, T3.z] });
    b.collider(14.4, 8.6, { at: [23, 0, 7.7] });
    b.collider(1.8, 1.8, { at: [0, 0, 22.9] });
    for (const s of [-1, 1]) {
      b.collider(2.6, 2.3, { at: [s * 6.1, 0, 24.75] });
      b.collider(24.5, 0.4, { at: [s * 19.65, 0, 25.65] });
      b.collider(0.4, 51, { at: [s * 31.75, 0, 0] });
    }
    b.collider(63.6, 0.4, { at: [0, 0, -25.75] });
  },
};
