import { P, donkey, mix, tint, type BuildingDef } from '@ah/kit';
import { Mesh, Q, SHADE, STRAW, bench, bx, dish, doorSide, drying, flats, floors, goat, heap, jar, lampNiche, logEnds, maybe, mudBlock, mudWall, oneOf, onFace, oriel, oven, patches, pigeonPots, shelter, slits, stalks, trait, washing, type Rect } from './shared';

/** c. 1700: two storeys on the lane, with a bench, a carved lintel and a box of turned wood. */
export const saidiHouse: BuildingDef = {
  id: 'saidi-house',
  name: 'Lane house of the Said',
  style: 'Ottoman-period vernacular of Upper Egypt',
  date: 'about 1700',
  summary:
    'The Said is Upper Egypt. Its towns are lanes of two-storey houses of mud brick, standing on a foot of fired brick against the damp and bound with thin courses of timber. ' +
    'Beside the door is a bench of mud brick, where the men sit in the evening shade. Over the door is a carved lintel, and above, a projecting box of turned wood, a mashrabiya, lets the family look out and the breeze in without being seen. ' +
    'Families went on building in this way until the middle of the twentieth century, and some of these houses still stand, though every year there are fewer.',
  materials: ['sun-dried mud brick', 'fired brick', 'timber courses', 'turned and carved wood', 'palm logs'],
  lookFor: [
    { label: 'Mastaba', note: 'The mud bench at the door. Tombs of the Old Kingdom are called mastabas after it.', at: [-1.4, 0.6, 7.6] },
    { label: 'Studded door', note: 'Planks held by iron nails with broad heads, under a carved lintel, in a surround of red and dark brick set in patterns.', at: [2.2, 1.9, 7.1] },
    { label: 'Mashrabiya', note: 'A box of small turned bars. It was mostly for families with money; poorer houses had plain bars.', at: [-1.5, 4.5, 7.8] },
    { label: 'Timber courses', note: 'Thin lengths of wood laid flat in the wall every metre or so tie the brick together.', at: [0.5, 3.2, 7.0] },
    { label: 'Pigeon pots', note: 'Clay pots built into the roof wall for pigeons, kept for meat and for their dung, the best manure for melons.', at: [2.6, 7.5, 1.0] },
  ],
  modelledOn:
    'Generic, from old houses in Naqada, Qus and Qift, most of them of the 1800s and early 1900s, which a project funded by the American Research Center in Egypt recorded in photographs in 2022 and 2023. What such houses looked like as early as 1700 is less certain.',
  revisions: [
    { year: 1895, note: 'About 1895 the window over the door becomes a wooden balcony, and the windows get louvred shutters, a fashion that came up the river from Cairo and Alexandria with the steamers and, from 1897, the railway.' },
    { year: 1930, note: 'About 1930 the front is limewashed, and paintings beside the door welcome home a pilgrim from Mecca: a steamer, the square Kaaba, palms. They are renewed whenever someone of the house makes the journey.' },
    { year: 1995, note: 'By the middle 1990s there is a satellite dish on the roof. Electric light had come perhaps thirty years before.' },
  ],
  build(b) {
    const s = doorSide(b);
    const mud = oneOf(b, 'mud', [P.mudPlasterNile, tint(P.mudPlasterNile, -0.045), mix(P.mudPlasterNile, P.mudBrickEgypt, 0.55), P.mudBrickPale]);
    const wood = P.mashrabiyaWood, red = P.romanBrickEgypt;
    const span = (from: number, to: number): [number, number] => [Math.min(from, to), Math.max(from, to)];
    const zf = 6.9, zb = 0.6, f1 = 3.25, h = 6.95 + (b.variant ? trait(b, 'h') * 0.5 : 0);
    const dx = s * 2.2, mx = -s * 1.5;
    const pots = maybe(b, 'pots', 0.6), box = maybe(b, 'box', 0.5);

    // ---- the house on its fired-brick foot
    const foot = mudBlock(b, -4.5, 4.5, zb - 0.03, zf + 0.05, 0.9, red, { lean: 0.01, parapet: 0, dip: 0, uneven: 0.03, walls: true, key: 'foot' });
    const k = mudBlock(b, -4.47, 4.47, zb, zf, h, mud, { lean: 0.012, key: 'house' });
    const wash = tint(oneOf(b, 'wash', [P.limewashNile, mix(P.limewashNile, P.hajjBlue, 0.5), P.limewashNile, mix(P.limewashNile, P.khedivalOchre, 0.4)]), 0);
    for (const f of ['+z', '-z', '+x', '-x'] as const) {
      // (a neighbour stands against each side: there only the timbers near the top show)
      if (b.variant === 0 || f === '+z' || f === '-z') onFace(b, foot, f, (u) => {
        const wide = f === '+z' || f === '-z';
        flats(b, [0.22, 0.44, 0.66].map((y): Rect => [wide ? 0 : u((zf + zb) / 2), y, wide ? 8.7 : zf - zb - 0.3, 0.03]), tint(red, -0.07), 0.012);
      });
      onFace(b, k, f, (u) => {
        const wide = f === '+z' || f === '-z', m = wide ? 0 : u((zf + zb) / 2), w = wide ? 8.55 : zf - zb - 0.4;
        flats(b, (wide || !b.variant ? [1.95, f1 - 0.1, 4.25, 5.85] : [4.25, 5.85]).map((y): Rect => [m, y, w, 0.09]), P.palmLog, 0.022);
        if (f === '-z' || (f !== '+z' && !b.variant)) patches(b, [[m - 1.5, 1.05, 2.3, 0.8], [m + 1.4, 3.5, 1.9, 0.6], [m - 0.7, 4.5, 2.2, 1.1]], f === '-z' ? P.mudBrickEgypt : tint(mud, -0.05), 0.012);
      });
    }

    // ---- the front
    onFace(b, k, '+z', () => {
      // the door: a surround of patterned brick, the leaf with its nails, the carved lintel
      const T: Rect[] = [], K: Rect[] = [];
      for (let j = 0; j < 9; j++) for (const g of [-1, 1]) for (const c of [0, 1]) ((j + c) % 2 ? T : K).push([dx + g * (0.76 + c * 0.24), j * 0.29, 0.24, 0.29]);
      for (let i = 0; i < 9; i++) (i % 2 ? T : K).push([dx + (i - 4) * 0.25, 2.61, 0.25, 0.27]);
      flats(b, T, red, 0.085);
      flats(b, K, tint(P.basaltBlack, 0.08), 0.085);
      flats(b, [[dx, 0.0, 1.28, 2.2]], tint(wood, 0.05), 0.09);
      const N: Rect[] = [];
      for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) N.push([dx - 0.48 + i * 0.32, 0.2 + j * 0.43, 0.07, 0.07]);
      flats(b, N, tint(P.iron, 0.12), 0.105);
      flats(b, [[dx, 0, 0.035, 2.2]], tint(wood, -0.08), 0.1);
      bx(b, dx - 0.85, dx + 0.85, 2.2, 2.58, -0.1, 0.17, wood);
      const C = new Mesh();
      for (let i = 0; i < 6; i++) { const x = dx - 0.65 + i * 0.26; C.quad([x - 0.11, 2.39, 0.185], [x, 2.27, 0.185], [x + 0.11, 2.39, 0.185], [x, 2.51, 0.185]); }
      C.add(b, tint(wood, 0.16));
      lampNiche(b, dx - s * 1.35, 1.5);
      slits(b, [[-s * 3.7, 2.2, 0.55, 0.62]], 3, wood);
      logEnds(b, -4, 4, h - 0.75, b.variant ? 1.3 : 1.0, 0.18);
    });
    if (box && b.variant) oriel(b, 1.75, 2.0, 0.75, wood, [mx, f1 + 0.35, zf - 0.03]);
    else if (box) b.mashrabiya(1.75, 2.0, 0.75, wood, { at: [mx, f1 + 0.35, zf - 0.03], pattern: 'diagonal', cell: 0.34, ...Q });
    else onFace(b, k, '+z', () => {
      slits(b, [[mx, f1 + 1.15, 0.95, 1.25]], 4, wood, P.windowDark);
      flats(b, [[mx, f1 + 1.5, 0.95, 0.05], [mx, f1 + 1.95, 0.95, 0.05]], wood, 0.055);
    });
    bench(b, ...span(dx - s * 1.15, -s * (b.variant && trait(b, 'seat') < 0.4 ? 1.6 : 3.9)), zf - 0.05, 7.75, 0.48, tint(mud, 0.02));

    // ---- the sides of the lane door in later years
    const later = b.since(1895), lime = b.since(1930);
    const leaf = oneOf(b, 'shutter', [P.shutterGreenNile, P.doorTurquoise, P.hajjBlue, tint(P.palmLog, -0.05)]);
    const shutter = (u: number, v: number, w: number, hh: number) => {
      flats(b, [[u, v - 0.07, w + 0.16, hh + 0.14]], P.stuccoIvory, 0.03);
      flats(b, [[u, v, w, hh]], P.windowDark, 0.045);
      flats(b, [[u - w * 0.78, v, w * 0.52, hh], [u + w * 0.78, v, w * 0.52, hh]], leaf, 0.07);
      const L: Rect[] = [];
      for (const g of [-1, 1]) for (let y = 0.15; y < hh - 0.1; y += 0.24) L.push([u + g * w * 0.78, v + y, w * 0.4, 0.07]);
      flats(b, L, tint(leaf, -0.07), 0.08);
    };
    onFace(b, k, '+z', () => {
      if (lime) {
        flats(b, [[0, 0.92, 8.72, h - 1.25]], wash, 0.014);
        // the pilgrim's paintings, between the bench and the first timber course
        const y = 1.0;
        const sea = -s * 1.9;
        flats(b, [[sea, y + 0.05, 2.0, 0.16]], P.hajjBlue, 0.024);
        flats(b, [[sea, y + 0.21, 1.5, 0.2], [sea + s * 0.2, y + 0.41, 0.7, 0.16]], tint(P.hajjBlue, -0.2), 0.026);
        flats(b, [[sea + s * 0.1, y + 0.57, 0.16, 0.24]], P.reliefRed, 0.026);
        flats(b, [[s * 0.02, y + 0.06, 0.62, 0.68]], SHADE, 0.026);
        flats(b, [[s * 0.02, y + 0.5, 0.62, 0.1]], P.reliefYellow, 0.03);
        flats(b, [[dx, 2.95, 2.3, 0.14], [dx + s * 1.5, y + 0.05, 0.07, 1.0]], P.reliefGreen, 0.028);
        flats(b, [[dx + s * 1.5, y + 1.0, 0.5, 0.18], [dx + s * 1.5, y + 1.18, 0.26, 0.14]], P.reliefGreen, 0.028);
      }
      if (!later) {
        slits(b, [[dx, f1 + 1.15, 0.85, 1.15]], 4, wood, P.windowDark);
        flats(b, [[dx, f1 + 1.5, 0.85, 0.05], [dx, f1 + 1.95, 0.85, 0.05]], wood, 0.055);
        return;
      }
      shutter(dx, f1 + 0.12, 1.0, 2.1);
      if (!box) shutter(mx, f1 + 1.0, 0.95, 1.4);
      // the balcony: boards on brackets, a rail of thin bars, a hood on two posts
      const W = 2.7, D = 0.95, y = f1 - 0.02, x0 = dx - W / 2, x1 = dx + W / 2;
      bx(b, x0, x1, y - 0.1, y + 0.03, 0, D, tint(wood, 0.06));
      for (const x of [x0 + 0.2, x1 - 0.2]) b.beam([x, y - 0.75, 0.03], [x, y - 0.1, D - 0.15], 0.1, 0.1, wood, Q);
      for (const x of [x0 + 0.05, x1 - 0.05]) bx(b, x - 0.05, x + 0.05, y, y + 2.45, D - 0.1, D, leaf);
      const bars = (n: number, w: number): Rect[] => [[0, 0.93, w, 0.08], [0, 0.12, w, 0.06], ...Array.from({ length: n }, (_, i): Rect => [-w / 2 + ((i + 0.5) * w) / n, 0.15, 0.05, 0.8])];
      b.group({ at: [dx, y, D - 0.05] }, () => flats(b, bars(11, W - 0.1), leaf, 0));
      for (const g of [1, -1]) b.group({ at: [dx + g * (W / 2 - 0.05), y, D / 2], rotY: (g * Math.PI) / 2 }, () => flats(b, bars(4, D - 0.1), leaf, 0));
      new Mesh().quad([x0 - 0.15, y + 2.42, D + 0.15], [x1 + 0.15, y + 2.42, D + 0.15], [x1 + 0.15, y + 2.75, 0], [x0 - 0.15, y + 2.75, 0]).add(b, tint(wood, 0.05));
      flats(b, [[dx, y + 2.24, W + 0.3, 0.19]], leaf, D + 0.15);
    });

    // ---- the back: a low range on one side, the yard, the wall and its gate
    onFace(b, k, '-z', (u) => {
      flats(b, [[u(s * 1.8), 0, 0.95, 1.95]], P.palmLog, 0.06);
      slits(b, [[u(s * 1.8), 4.5, 0.7, 0.9], [u(-s * 0.6), 4.5, 0.7, 0.9]], 3, wood, P.windowDark);
      logEnds(b, -4, 4, h - 0.75, b.variant ? 2 : 1.3, 0.16);
    });
    const wing = mudBlock(b, ...span(-s * 4.5, -s * 0.9), -5.4, zb + 0.02, 3.3 + (b.variant ? trait(b, 'wing') * 0.4 : 0), mix(mud, P.mudBrickEgypt, 0.4), { key: 'wing' });
    onFace(b, wing, s > 0 ? '+x' : '-x', (u) => {
      for (const z of [-1.2, -3.9]) flats(b, [[u(z), 0, 0.9, 1.8], [u(z), 1.8, 1.3, 0.15]], z < -2 ? P.palmLog : SHADE, 0.03);
      logEnds(b, Math.min(u(-5), u(0)), Math.max(u(-5), u(0)), wing.h - 0.72, 1.0);
    });
    onFace(b, wing, '-z', () => patches(b, [[s * 2.6, 0.4, 2.0, 1.2]], tint(mud, -0.07)));
    onFace(b, wing, s > 0 ? '-x' : '+x', (u) => patches(b, [[u(-3.4), 0.5, 2.0, 1.2], [u(-1), 1.5, 1.6, 0.8]], mud));
    floors(b, [[-4.4, 4.4, -7.9, zb]], 0.02, tint(P.desertSand, -0.14));
    const yh = 2.1, yc = mix(mud, P.mudBrickEgypt, 0.6);
    mudWall(b, s * 4.32, -7.8, s * 4.32, zb, yh, yc);
    mudWall(b, -s * 4.32, -5.3, -s * 4.32, -7.8, yh, yc);
    mudWall(b, 4.4, -7.75, -4.4, -7.75, yh, yc);
    b.group({ at: [0, 0, -7.92], rotY: Math.PI }, () => flats(b, [[-s * 2.4, 0, 1.3, 1.9], [-s * 2.4, 1.9, 1.7, 0.16]], P.palmLog, 0.02));
    b.group({ at: [0, 0, -7.58] }, () => flats(b, [[s * 2.4, 0, 1.3, 1.9]], SHADE, 0.02));
    // a stand of water jars, the oven, the beasts
    for (const i of [0, 1]) jar(b, [s * 3.8, 0.3, -0.3 - i * 0.65], 0.28, P.mudBrickPale, 1.25);
    bx(b, ...span(s * 3.5, s * 4.1), 0, 0.3, -1.3, 0.05, tint(P.palmLog, 0.05));
    oven(b, [s * 3.5, 0, -3.6], 0.58, -s * 1.4, tint(P.mudBrickEgypt, -0.03), true);
    const beast = oneOf(b, 'beast', ['donkey', 'goats', 'none', 'none', 'donkey', 'none']);
    if (beast === 'donkey') donkey(b, [s * 0.6, 0, -6.4], s * 1.2, { panniers: maybe(b, 'load', 0.4) });
    if (beast === 'goats') for (const i of [0, 1]) goat(b, [s * (0.4 + i * 1.0), 0, -5.6 - i * 0.6], 1 + i * 1.7, i ? 0x3a3029 : 0xb79f80);
    heap(b, [-s * 3.0, 0, -6.8], 0.7, 0.5, STRAW);

    // ---- the roofs
    const r = k.roof;
    const hx = s * 2.6;
    const hut = mudBlock(b, hx - 1.3, hx + 1.3, 1.0, 3.3, 2.0, tint(mud, 0.015), { y0: r, parapet: 0.12, dip: 0.02, key: 'hut' });
    onFace(b, hut, s > 0 ? '-x' : '+x', (u) => flats(b, [[u(2.2), 0.02, 0.8, 1.65]], SHADE));
    if (pots) onFace(b, hut, '-z', (u) => pigeonPots(b, u(hx) - 0.98, 6, 0.55, 3));
    const up = oneOf(b, 'roof', ['fuel', 'mats', 'crops', 'fuel']);
    if (up === 'fuel') stalks(b, [-s * 2.3, r, 1.7], 3.0, 5, STRAW);
    if (up === 'mats') shelter(b, ...span(-s * 3.9, -s * 0.9), 1.4, 3.9, r, 1.9);
    if (up === 'crops') drying(b, -s * 2.2, 3.2, r, 3.2, 2.4, oneOf(b, 'crop', [0x7a3f28, P.reliefYellow, P.wheatStubble]));
    if (maybe(b, 'wash', 0.55)) washing(b, [-s * 4.0, r + 1.65, 5.6], [s * 0.6, r + 1.65, 5.9], [P.white, P.egyptianBlue, P.reliefRed, P.linenSail], 'cloth', 1.65);
    drying(b, -s * 2.7, -2.6, wing.roof, 2.2, 3, oneOf(b, 'crop2', [0x7a3f28, P.wheatStubble, P.reliefYellow]));
    if (b.since(1995)) {
      dish(b, [s * 1.0, r, 4.6], 0.8, 0.6, 0.9);
      if (maybe(b, 'dish2', 0.3, false)) dish(b, [-s * 3.5, r, 4.9], 0.8, 0.5, 0.9);
    }

    b.collider(9, zf - zb + 0.1, { at: [0, 0, (zf + zb) / 2] });
    b.collider(3.6, 6, { at: [-s * 2.7, 0, -2.4] });
    b.collider(0.4, 8.4, { at: [s * 4.3, 0, -3.6] });
    b.collider(0.4, 2.5, { at: [-s * 4.3, 0, -6.6] });
    b.collider(9, 0.4, { at: [0, 0, -7.75] });
  },
};
