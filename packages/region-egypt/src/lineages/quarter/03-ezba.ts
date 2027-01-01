import { P, buffalo, datePalm, donkey, handPump, mix, tint, waterJars, type BuildingDef } from '@ah/kit';
import { MUD, SHADE, batch, bulb, door, dung, heap, logEnds, maybe, oneOf, oven, patches, pot, slit, stalks, trait, type Batch } from './shared';

/*
 * Stands alone, 34 x 34. A low bank of earth carries a square of single rooms round a yard: ten along
 * the back, six down each side, the store and the overseer's house in front with the way in between.
 */
const Y = 0.7; // top of the bank
const E = 15.4; // the outer face of the rows
const D = 3.7; // depth of a room
const W = 3.08;
const H = 2.65;

export const ezba: BuildingDef = {
  id: 'ezba',
  name: 'Estate hamlet (ezba)',
  style: 'Nineteenth-century estate planning in village materials',
  date: 'about 1845 to 1950',
  summary:
    'As cotton and then sugar cane made land worth owning, pashas, companies and the ruling family gathered large estates. The owner put his labourers in a hamlet of his own beside the fields: an ezba. ' +
    'It is built of the same mud and palm logs as any village, but to one man’s plan. Every family has one room with one door on the yard, and the only house with an upper floor belongs to the overseer, who stands at the way in. ' +
    'The family held the room only while it worked for the estate. Until the 1960s the flood stood on these fields for weeks each autumn, so the hamlet sits on a bank of earth.',
  materials: ['sun-dried mud brick', 'mud plaster', 'palm logs', 'whitewash', 'cane trash and dung cakes'],
  lookFor: [
    { label: 'One room each', note: 'A door and a hole for smoke. Cooking, washing and most of daily life go on in the yard.', at: [-11.5, 2.4, -3.4] },
    { label: 'Overseer’s house', note: 'Whitewashed, two floors high, with shutters. From upstairs he can see every door.', at: [9.6, 6.9, 13.9] },
    { label: 'Fuel on the roof', note: 'Dung mixed with straw and dried in flat cakes, with cane trash and cotton stalks: there is hardly any wood to burn.', at: [-3, 3.8, -13.5] },
    { label: 'Saint’s dome', note: 'A small whitewashed tomb of a local holy man, or a memorial to one, where people make vows.', at: [-4.5, 5.0, 4.6] },
    { label: 'Earth bank', note: 'Raised above the level of the yearly flood.', at: [-16.4, 0.7, 10] },
  ],
  modelledOn:
    'Generic, and not copied from any one hamlet; the plan is a likely one. Many were built, most of them in the Delta; along this part of the valley they went chiefly with sugar cane. A standard account of village life in their last decades is Henry Habib Ayrout’s book on the Egyptian peasant (1938), which draws mostly on the Delta and Middle Egypt.',
  revisions: [
    { year: 1935, note: 'By about 1935 a hand pump stands in the yard, so water no longer has to be carried from the canal, and the overseer has an electric lamp, fed by the engine that works the estate’s irrigation pump. The labourers’ rooms are as they were.' },
  ],
  build(b) {
    const mud = oneOf(b, 'mud', [mix(MUD, P.mudBrickEgypt, 0.35), MUD, P.mudBrickPale, tint(P.mudBrickEgypt, 0.04)]);
    const lime = oneOf(b, 'lime', [P.limewashNile, mix(P.limewashNile, P.khedivalOchre, 0.35), mix(P.limewashNile, P.hajjBlue, 0.25)]);
    const wood = oneOf(b, 'wood', [P.shutterGreenNile, P.doorTurquoise, P.cedarMast]);
    const earth = tint(MUD, -0.07);

    /** A row of `n` rooms, its doors at z = 0 and facing +z, from x = -n W / 2. */
    const row = (m: Batch, n: number, key: string): void => {
      const [a, d] = [(-n * W) / 2, (n * W) / 2];
      m.mud(a, d, -D, 0, H, mud, { key: n + key.length * 3 + b.seed, uneven: 0.09, sunk: 0.22, lean: 0.03 });
      const r = H - 0.22;
      for (let i = 0; i < n; i++) {
        const k = key + i, x = a + W * (i + 0.5), s = trait(b, k + 's') < 0.5 ? 1 : -1;
        const c = trait(b, k + 'c');
        if (i) m.box(a + W * i - 0.1, a + W * i + 0.1, r, r + 0.13, -D + 0.3, -0.3, tint(mud, 0.02));
        if (c < 0.3) m.pane('+z', -0.04, x - W / 2 + 0.05, x + W / 2 - 0.05, 0.02, 1.0 + c, tint(mud, 0.07), 0.02); // fresh plaster below
        door(m, '+z', -0.03, x + s * 0.5, 0, 0.78, 1.65, c < 0.55 ? tint(P.palmLog, (c - 0.3) * 0.1) : SHADE, c > 0.8 ? lime : tint(mud, 0.07));
        slit(m, '+z', -0.05, x - s * 0.75, 1.7, 0.36, 0.28);
        if (trait(b, k + 'l') < 0.45) logEnds(m, '+z', -0.05, x - 1.1, x + 1.1, r - 0.16, 1.1);
        if (trait(b, k + 'b') < 0.55) m.taper(x - s * 0.85 - 0.55, x - s * 0.85 + 0.55, 0, 0.36, 0, 0.48, 0.05, tint(mud, 0.03));
        if (trait(b, k + 'p') < 0.3) pot(m, x + s * 1.2, 0, 0.35, 0.22);
        // the back wall is blank but for patches of new plaster
        if (trait(b, k + 'q') < 0.4) patches(m, '-z', -D + 0.03, [[x, 0.3, 1.9, 1.1]], tint(mud, -0.05));
        const f = trait(b, k + 'f');
        if (f < 0.4) stalks(m, x, r, -D / 2 - 0.1, 2.3, 4, oneOf(b, k + 'fc', [P.wheatStubble, 0xa88f62, 0x8a7350]), f - 0.2);
        else if (f < 0.66) dung(m, x - 1.0, -D + 0.7, 5, 4, r);
        else if (f < 0.8) heap(m, x, r, -D / 2, 1.0, 0.8, P.wheatStubble);
      }
    };

    batch(b, (m) => {
      // the bank, and broad earth steps up to the way in
      m.taper(-17, 17, 0, Y, -17, 17, 0.95, mix(P.floodSilt, earth, 0.55));
      m.floor(-E, E, -E, E, Y + 0.015, earth);
      m.steps(0.4, 3.8, 0, Y + 0.02, 17.0, 15.95, 5, tint(earth, 0.04));
      m.at(0, Y, -E + D, () => row(m, 10, 'back'));
      const zc = -E + D + 3 * W;
      m.at(-E + D, Y, zc, () => row(m, 6, 'left'), Math.PI / 2);
      m.at(E - D, Y, zc, () => row(m, 6, 'right'), -Math.PI / 2);
    });

    batch(b, (m) => m.at(0, Y, 0, () => {
      // the store, long and low, with its wide doors on the yard
      m.mud(-E, -4.2, 11.0, E, 3.3, mud, { key: 91, sunk: 0.3 });
      for (const u of [-12.2, -7.4]) {
        m.pane('-z', 11.0, u - 1.05, u + 1.05, 0, 2.35, tint(P.palmLog, -0.1), 0.02);
        door(m, '-z', 11.0, u, 0, 1.8, 2.2, P.cedarMast, P.palmLog);
      }
      for (const u of [-13.8, -9.8, -5.8]) slit(m, '+z', E - 0.05, u, 2.3, 0.5, 0.36);
      logEnds(m, '+z', E - 0.06, -14.6, -5, 2.8, 1.2);
      patches(m, '+z', E - 0.02, [[-11.5, 0.2, 2.6, 1.0], [-6.6, 0.7, 1.7, 1.0]], tint(mud, -0.05));
      stalks(m, -9.8, 3.0, 13.2, 6.5, 8, 0xa88f62);
      // the wall that closes the corners, and the way in
      m.mudWall(-E + 0.2, 6.7, -E + 0.2, 11.1, 2.1, 0.36, mud, 3);
      m.mudWall(E - 0.2, 11.1, E - 0.2, 6.7, 2.1, 0.36, mud, 4);
      m.mudWall(-4.3, 15.0, 0.4, 15.0, 2.1, 0.36, mud, 5);
      m.mudWall(3.8, 15.0, 5.7, 15.0, 2.1, 0.36, mud, 6);
      for (const x of [0.4, 3.8]) m.box(x - 0.24, x + 0.24, 0, 2.5, 14.76, 15.24, lime);

      // the overseer's house
      const [x0, x1, z0, z1] = [5.6, 13.8, 9.2, 13.9 + 1.2], h1 = 3.4, h2 = 6.5;
      m.mud(x0, x1, z0, z1, h2, lime, { key: 92, sunk: 0.55, lean: 0.012, uneven: 0.04 });
      m.pane('+z', z1, x0 + 0.05, x1 - 0.05, 0, 0.75, tint(mud, -0.02), 0.012);
      m.pane('-z', z0, x0 + 0.05, x1 - 0.05, 0, 0.75, tint(mud, -0.02), 0.012);
      const shut = (f: '+z' | '-z' | '-x' | '+x', p: number, u: number, y: number) => {
        m.pane(f, p, u - 0.42, u + 0.42, y, y + 1.3, P.windowDark, 0.03);
        for (const s of [-1, 1]) m.pane(f, p, u + s * 0.68 - 0.24, u + s * 0.68 + 0.24, y - 0.04, y + 1.34, wood, 0.05);
      };
      for (const u of [7.0, 9.7, 12.4]) { shut('+z', z1 - 0.05, u, h1 + 0.75); shut('-z', z0 + 0.05, u, h1 + 0.75); }
      for (const u of [10.65, 12.85]) { shut('+z', z1, u, 1.25); }
      for (const u of [10.8, 13.3]) { shut('-x', x0 + 0.05, u, h1 + 0.75); shut('+x', x1 - 0.05, u, h1 + 0.75); }
      door(m, '+z', z1, 7.9, 0, 1.05, 2.15, wood, P.khedivalOchre);
      door(m, '-z', z0, 9.7, 0, 0.95, 2.0, wood, P.khedivalOchre);
      m.pane('+z', z1 - 0.03, x0 + 0.05, x1 - 0.05, h1 + 0.05, h1 + 0.2, P.khedivalOchre, 0.02);
      m.taper(8.9, 11.9, 0, 0.45, z1, z1 + 0.5, 0.03, lime);
      // a wooden balcony toward the yard, from which he can look over it
      m.box(8.2, 11.2, h1 - 0.02, h1 + 0.1, z0 - 1.05, z0, P.cedarMast, { under: true });
      for (const x of [8.2, 9.2, 10.2, 11.2]) m.rod([x, h1 + 0.1, z0 - 1], [x, h1 + 0.95, z0 - 1], 0.07, wood);
      m.box(8.15, 11.25, h1 + 0.92, h1 + 1.0, z0 - 1.05, z0 - 0.95, wood, { under: true });
      for (const x of [8.3, 11.1]) m.rod([x, h1 - 0.9, z0], [x, h1, z0 - 1], 0.1, P.cedarMast);
      door(m, '-z', z0 + 0.03, 9.7, h1 + 0.1, 0.9, 2.0, wood, lime);
      m.box(11.6, 13.2, h2 - 0.55, h2 + 1.3, 10.0, 12.2, lime);
      m.pane('-x', 11.6, 10.6, 11.4, h2 - 0.55, h2 + 0.95, wood, 0.02);
      for (const s of [0, 1]) pot(m, 7.0 + s * 0.6, h2 - 0.55, 10.4, 0.25, P.terracotta);

      // the saint's tomb in the yard
      const [sx, sz] = [-4.5, 4.6];
      m.taper(sx - 1.7, sx + 1.7, 0, 2.35, sz - 1.7, sz + 1.7, 0.06, P.limewashNile);
      m.dome(sx, sz, 2.35, 2.9, 1.9, P.limewashNile, { drum: 0.35, knob: P.reliefGreen });
      m.pane('+z', sz + 1.68, sx - 0.5, sx + 0.5, 0, 1.75, P.reliefGreen, 0.03);
      m.pane('+z', sz + 1.68, sx - 0.36, sx + 0.36, 0, 1.62, SHADE, 0.045);
      m.pane('+z', sz + 1.68, sx - 0.05, sx + 0.05, 0.75, 0.9, P.windowLit, 0.06);
      m.loose(() => m.rod([sx + 1.4, 2.35, sz + 1.4], [sx + 1.4, 4.7, sz + 1.4], 0.07, P.palmLog));
      m.loose(() => {
        m.face([[sx + 1.4, 4.65, sz + 1.4], [sx + 1.4, 4.1, sz + 1.4], [sx + 2.5, 4.3, sz + 1.6]], [0, 0, 1], P.reliefGreen);
        m.face([[sx + 1.4, 4.65, sz + 1.4], [sx + 1.4, 4.1, sz + 1.4], [sx + 2.5, 4.3, sz + 1.6]], [0, 0, -1], P.reliefGreen);
      });

      // the shared ovens, the straw, and what stands about the yard
      m.taper(2.6, 6.4, 0, 0.5, -4.3, -2.2, 0.05, mud);
      oven(b, m, 3.5, 0.5, -3.25, 0.6, true, 0);
      oven(b, m, 5.3, 0.5, -3.25, 0.6, false, 0);
      heap(m, 8.6, 0, -8.7, 1.5, 1.5, P.wheatStubble);
      for (let i = 0; i < 6; i++) if (trait(b, `w${i}`) < 0.7) pot(m, 2.4 + (i % 3) * 0.55, 0, -1.7 + Math.floor(i / 3) * 0.55, 0.23, i % 2 ? P.terracotta : P.mudBrickPale);
      const n = maybe(b, 'washing', 0.6) ? 2 : 0;
      m.loose(() => {
        for (let i = 0; i < n; i++) m.rod([-10.5, 0, -6 + i * 4], [-10.5, 1.9, -6 + i * 4], 0.08, P.palmLog);
      });
      m.loose(() => {
        if (n) { m.rod([-10.5, 1.85, -6], [-10.5, 1.85, -2], 0.03, P.reedMat); for (const [z, c] of [[-5.2, 0x4a5a86], [-4.2, P.linenSail], [-3, 0x333038]]) { m.pane('+x', -10.5, z - 0.35, z + 0.35, 0.85, 1.85, c, 0.01); m.pane('-x', -10.5, z - 0.35, z + 0.35, 0.85, 1.85, c, 0.01); } }
      });
    }));
    b.light([-4.5, Y, 6.8], 1.7, 0xff9a48);
    const bx = maybe(b, 'side', 0.5) ? 1 : -1;
    buffalo(b, [6.4, Y, 2.9], 0.5 * bx, { lying: bx > 0 });
    donkey(b, [2.3, Y, 11.6], maybe(b, 'dk', 0.5) ? 0.3 : 2.9, { panniers: P.caneGreen, saddle: 0x7a5a48 });
    datePalm(b, 9.5, [-7.7, Y, -5.4], { seed: b.seed + 3 });
    if (maybe(b, 'palm2', 0.5)) datePalm(b, 7.5, [-8.9, Y, -4.3], { seed: b.seed + 8 });
    if (!b.since(1935)) waterJars(b, [-0.9, Y, 9.4], Math.PI * 0.95, { n: 3 });

    // ---- 1935: the pump, and the overseer's electric lamp
    if (b.since(1935)) {
      handPump(b, [-0.9, Y, 8.9], -0.6, { color: P.shutterGreenNile });
      batch(b, (m) => {
        m.rod([7.9, Y + 3.0, 15.1], [7.9, Y + 3.2, 16.0], 0.07, P.iron);
        m.at(0, Y + 2.95, 0, () => bulb(b, m, 7.9, 0, 15.95, 4.5));
        m.box(14.35, 14.5, Y, Y + 5.6, 15.5, 15.65, P.palmLog);
        for (const o of [0, 0.25]) m.wire([14.42, Y + 5.4 - o, 15.57], [13.6, Y + 6.2 - o, 15.05], 0.1);
      });
    }

    b.deck(32.1, 32.1, Y, { at: [0, 0, 0] });
    b.collider(30.8, D, { at: [0, 0, -E + D / 2] });
    b.sym((s) => b.collider(D, 6 * W, { at: [s * (E - D / 2), 0, -E + D + 3 * W] }));
    b.collider(11.2, 4.4, { at: [-9.8, 0, 13.2] });
    b.collider(8.2, 5.9, { at: [9.7, 0, 12.15] });
    b.collider(3.4, 3.4, { at: [-4.5, 0, 4.6] });
    b.collider(4.7, 0.4, { at: [-1.95, 0, 15] });
    b.collider(1.9, 0.4, { at: [4.7, 0, 15] });
    b.sym((s) => b.collider(0.4, 4.4, { at: [s * 15.2, 0, 8.9] }));
  },
};
