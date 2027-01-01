import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { batch, bench, door, flag, lantern, rails, tree, win, type Batch } from './shared';

/* One long range across the back of the plot, its raised middle at x = 0; the yard is in front. */
const X = 10, ZB = -11, ZF = -2, G = 0.45, H = 4.9, C = 3.2, ZC = ZF + 0.55; // C: half the middle block, which stands forward to ZC
const F2 = 5.1, H2 = 9.3;
const XS = [-8.6, -6.4, -4.3, 4.3, 6.4, 8.6];

export const colonySchool: BuildingDef = {
  id: 'colony-school',
  name: 'The colony’s Hebrew school',
  style: 'Moshava, first Jewish colonies',
  date: '1889',
  summary:
    'A plain long house with tall windows, where the children of Jewish farmers from Russia and Romania learned in Hebrew. ' +
    'Hebrew was the language of prayer and books, and almost nobody had grown up speaking it. In the school at Rishon LeZion, founded in 1886, every subject came to be taught in it, usually said to be for the first time in modern days. There were hardly any schoolbooks, and the teachers made up words for everyday things as they went. French was taught as well, since Baron Edmond de Rothschild in Paris paid for the school and his officials ran it. ' +
    'The building is of the local coastal sandstone (kurkar) under plaster, with tiles and glass that came by ship.',
  materials: ['kurkar sandstone', 'lime plaster', 'Marseilles roof tiles', 'pine floors', 'glass'],
  modelledOn:
    'The Haviv school at Rishon LeZion gives the date, the use and the kind of building. The size, the windows and the yard are generic. In its first years that school taught the girls while the boys learned at the synagogue; classes were mixed later.',
  influences: ['rothschild', 'marseilles-tiles'],
  lookFor: [
    { label: 'Raised middle', note: 'The entrance and the teachers’ room stand forward under a small gable. It is the only show the building makes.', at: [0, 5.9, ZC + 0.1] },
    { label: 'Tall windows', note: 'High ceilings and large panes for light and air. Doctors of the time blamed dark, close rooms for eye disease, which was common here.', at: [-6.4, 3, ZF + 0.15] },
    { label: 'Bell on a post', note: 'It called the children from the farmyards, and the whole colony in case of fire.', at: [4.6, 3.1, 3.4] },
    { label: 'Gymnastics frame', note: 'Ropes and a bar. Teachers wanted children strong and used to the open air, an idea many had brought from Europe.', at: [-10.4, 3.1, 5] },
    { label: 'Mulberry trees', note: 'The Baron’s officials planted mulberries by the thousand to feed silkworms. The silk never paid, and the trees stayed for shade and fruit.', at: [11.6, 4.4, 8.6] },
  ],
  revisions: [
    { year: 1912, note: 'The colony has grown, and the school has a second storey. The year is typical of such schools; it is not taken from the records of Rishon LeZion.' },
    { year: 1995, note: 'Still a school, with the oldest classroom kept as a small museum: its door stands open, a plough and a cart wheel are set out in front, and a sloping path leads in for wheelchairs. The year is typical.' },
  ],
  build(b) {
    const two = b.since(1912), museum = b.since(1995), wall = P.limePlasterLevant, trim = P.kurkarSandstone, tile = P.marseillesTile, sh = P.doorGreenLevant;
    batch(b, (m) => {
      m.floor(-15.6, 15.6, -14.6, 14.6, 0.03, mix(P.hamraSoil, P.sand, 0.3));
      m.floor(-1.2, 1.2, ZC, 14.4, 0.05, mix(P.gravel, P.sand, 0.4));
      // ---- the ground floor
      m.box(-X - 0.12, X + 0.12, 0, G, ZB - 0.12, ZF + 0.12, trim);
      m.box(-C - 0.12, C + 0.12, 0, G, ZF, ZC + 0.12, trim);
      m.box(-X, X, G, H, ZB, ZF, wall, { top: false });
      m.box(-C, C, G, H, ZF, ZC, wall, { top: false });
      for (const u of XS) win(m, '+z', ZF, u, G + 1, 1.15, 2.6, trim, { shape: 'segmental', bars: 3, shutters: sh, border: 0.16 });
      for (const u of [-8.2, -5, -1.7, 1.7, 5, 8.2]) win(m, '-z', ZB, u, G + 1.1, 1.15, 2.4, trim, { shape: 'segmental', bars: 3, border: 0.16 });
      for (const [f, p] of [['+x', X], ['-x', -X]] as const) for (const u of [-8.6, -4.6]) win(m, f, p, u, G + 1, 1.15, 2.6, trim, { shape: 'segmental', bars: 3, shutters: sh, border: 0.16 });
      for (const u of [-2.1, 2.1]) win(m, '+z', ZC, u, G + 1, 0.85, 2.4, trim, { shape: 'segmental', bars: 2, border: 0.14 });
      win(m, '+z', ZC, 0, G, 1.5, 3, trim, { shape: 'round', pane: sh, bars: 0, border: 0.2 });
      m.pane('+z', ZC, -0.62, 0.62, G + 2.25, G + 2.75, P.windowDark, 0.065);
      m.pane('+z', ZC, -0.02, 0.02, G, G + 2.2, tint(sh, -0.15), 0.06);
      for (const s of [0, 1, 2]) m.box(-1.3 - s * 0.15, 1.3 + s * 0.15, 0, G - s * 0.15, ZC, ZC + 0.4 + s * 0.35, tint(trim, 0.05));
      // sandstone at the corners
      for (const [x, z] of [[-X, ZF], [X, ZF], [-X, ZB], [X, ZB]]) for (let i = 0; i < 9; i++) { const k = i % 2 ? 0.55 : 0.32, y = G + i * 0.48; m.pane(z === ZF ? '+z' : '-z', z, x < 0 ? x : x - k, x < 0 ? x + k : x, y, y + 0.44, trim, 0.03); m.pane(x > 0 ? '+x' : '-x', x, z === ZF ? z - 0.87 + k : z, z === ZF ? z : z + 0.87 - k, y, y + 0.44, trim, 0.03); }

      // ---- the yard: wall and rail, gate, bell, frame, benches, privies, a water barrel
      const zw = 14.4;
      for (const s of [-1, 1]) {
        m.box(Math.min(s * 1.9, s * 15.6), Math.max(s * 1.9, s * 15.6), 0, 0.6, zw - 0.3, zw, trim);
        rails(m, [s * 1.9, 0.6, zw - 0.15], [s * 15.5, 0.6, zw - 0.15], 0.75, 0.42, P.castIron);
        m.box(s * 1.75 - 0.3, s * 1.75 + 0.3, 0, 2, zw - 0.45, zw + 0.15, trim);
        m.box(s * 1.75 - 0.38, s * 1.75 + 0.38, 2, 2.14, zw - 0.53, zw + 0.23, tint(trim, 0.06), { under: true });
        m.box(s * 15.45 - 0.15, s * 15.45 + 0.15, 0, 1.2, -14.6, zw - 0.3, trim);
      }
      m.box(-15.6, 15.6, 0, 1.2, -14.8, -14.5, trim);
      m.rod([4.6, 0, 3.4], [4.6, 3.4, 3.4], 0.2, P.stockadeTimber);
      m.rod([4.6, 3.25, 3.4], [4.6, 3.25, 4.2], 0.13, P.stockadeTimber);
      m.turn([[0.24, 0], [0.2, 0.1], [0.13, 0.32], [0, 0.4]], 8, 4.6, 2.78, 4.05, P.bronze);
      m.rod([4.6, 2.8, 4.05], [4.6, 1.5, 3.85], 0.03, P.linenSail);
      for (const x of [-12.6, -8.2]) { m.rod([x, 0, 5], [x, 3.1, 5], 0.17, P.stockadeTimber); m.rod([x, 0, 6.1], [x, 1.9, 5], 0.1, P.stockadeTimber); }
      m.rod([-12.8, 3.1, 5], [-8, 3.1, 5], 0.16, P.stockadeTimber);
      for (const x of [-11.6, -10.9]) m.rod([x, 3.1, 5], [x, 0.2, 5], 0.07, P.linenSail);
      for (const x of [-9.9, -9.3]) m.rod([x, 3.1, 5], [x, 1.6, 5], 0.04, P.linenSail);
      m.rod([-9.95, 1.6, 5], [-9.25, 1.6, 5], 0.07, P.stockadeTimber);
      m.floor(-13, -7.8, 3.9, 6.3, 0.055, P.sand);
      for (const [x, z] of [[-6, 11.4], [6.4, 10.6]]) bench(m, x, z, 2.6, P.stockadeTimber);
      m.box(11.4, 14.6, 0, 2.3, -14.4, -12.6, tint(P.stockadeTimber, 0.05));
      m.box(11.2, 14.8, 2.3, 2.42, -14.5, -12.3, P.tinSheet, { under: true });
      for (let i = 0; i < 3; i++) m.pane('+z', -12.6, 11.6 + i * 1.05, 12.3 + i * 1.05, 0.05, 1.9, sh);
      for (const [x, z, h, k] of [[11.6, 8.6, 5.2, 1], [-11.4, 10.4, 5, 2], [12.4, 1.8, 4.6, 3], [-13, -0.2, 4.6, 5]]) tree(m, 'mulberry', x, z, h, k);
      flag(m, -4.4, 3.6, 7, P.linenSail);
      lantern(b, m, 1.05, G + 2.7, ZC + 0.18, 3.4, 0xffb868);
    });

    // ---- the top: a tiled roof straight on the first floor, or a second storey under it
    batch(b, (m) => {
      if (two) {
        m.box(-X - 0.1, X + 0.1, H, F2, ZB - 0.1, ZF + 0.1, trim, { under: true });
        m.box(-C - 0.1, C + 0.1, H, F2, ZF, ZC + 0.1, trim, { under: true });
        m.box(-X, X, F2, H2, ZB, ZF, wall, { top: false });
        m.box(-C, C, F2, H2, ZF, ZC, wall, { top: false });
        for (const u of XS) win(m, '+z', ZF, u, F2 + 1, 1.15, 2.2, trim, { bars: 2, shutters: sh, border: 0.14 });
        for (const u of [-8.2, -5, -1.7, 1.7, 5, 8.2]) win(m, '-z', ZB, u, F2 + 1, 1.15, 2.2, trim, { bars: 2, border: 0.14 });
        for (const [f, p] of [['+x', X], ['-x', -X]] as const) for (const u of [-8.6, -4.6]) win(m, f, p, u, F2 + 1, 1.15, 2.2, trim, { bars: 2, shutters: sh, border: 0.14 });
        for (const u of [-1.9, 1.9]) win(m, '+z', ZC, u, F2 + 1, 0.85, 2.2, trim, { bars: 2, border: 0.14 });
        door(m, '+z', ZC, 0, F2 + 0.08, 1.1, 2.6, P.windowDark, trim);
        m.box(-1.5, 1.5, F2 - 0.1, F2 + 0.06, ZC, ZC + 1, trim, { under: true });
        rails(m, [-1.45, F2 + 0.06, ZC + 0.95], [1.45, F2 + 0.06, ZC + 0.95], 0.95, 0.2, P.castIron);
        for (const s of [-1, 1]) rails(m, [s * 1.45, F2 + 0.06, ZC], [s * 1.45, F2 + 0.06, ZC + 0.95], 0.95, 0.24, P.castIron);
      }
      top(m, two ? H2 : H, wall, trim, tile);
    });
    if (museum) batch(b, (m) => {
      // the ramp, the open door of the museum room at the right end, things set out in front, a blank plate
      m.face([[6.9, G, ZF + 1.2], [11.6, 0.04, ZF + 1.2], [11.6, 0.04, ZF + 2.6], [6.9, G, ZF + 2.6]], P.paving);
      m.face([[6.9, 0, ZF + 2.6], [11.6, 0, ZF + 2.6], [6.9, G, ZF + 2.6]], P.paving);
      m.box(5.5, 7.4, 0, G, ZF + 0.12, ZF + 2.6, P.paving);
      rails(m, [6.9, G, ZF + 2.55], [11.6, 0.04, ZF + 2.55], 0.95, 1.2, P.steel);
      m.pane('+z', ZF, 5.66, 7.14, G, G + 3.75, trim, 0.09);
      m.pane('+z', ZF, 5.84, 6.96, G, G + 3.4, P.glassDark, 0.11);
      m.pane('+z', ZF, 6.37, 6.43, G, G + 3.4, P.steel, 0.13);
      m.box(9.2, 10.4, 1.2, 1.9, 0.9, 0.96, P.cladWhite, { under: true });
      for (const x of [9.35, 10.25]) m.rod([x, 0, 0.93], [x, 1.25, 0.93], 0.06, P.steel);
      const wx = 11.4, wz = 4.6; // a cart wheel and a plough on a slab
      m.box(8.4, 12.6, 0, 0.15, 3.8, 5.6, P.concrete);
      m.loose(() => {
        for (let i = 0; i < 12; i++) { const p = (k: number): [number, number, number] => [wx + Math.sin((k * Math.PI) / 6) * 0.62, 0.8 + Math.cos((k * Math.PI) / 6) * 0.62, wz]; m.rod(p(i), p(i + 1), 0.09, P.rust); if (i % 2) m.rod([wx, 0.8, wz], p(i), 0.06, P.stockadeTimber); }
        m.rod([8.8, 0.95, 4.5], [10, 0.4, 4.7], 0.09, P.rust);
        m.rod([9.3, 0.7, 4.6], [9.4, 0.15, 4.65], 0.13, P.rust);
        m.rod([10, 0.4, 4.7], [10.2, 0.2, 4.7], 0.2, P.rust);
      });
      b.light([9.8, 0, 1.6], 3.5, 0xffeccc);
      m.box(9.7, 9.9, 0.05, 0.2, 1.3, 1.5, P.windowLit);
    });
    b.collider(X * 2, ZF - ZB, { at: [0, 0, (ZF + ZB) / 2] });
    b.collider(C * 2, 0.7, { at: [0, 0, ZF + 0.35] });
    b.sym((s) => { b.collider(13.8, 0.3, { at: [s * 8.6, 0, 14.25] }); b.collider(0.3, 29, { at: [s * 15.45, 0, -0.1] }); });
    b.collider(31.2, 0.3, { at: [0, 0, -14.65] });
  },
};

/** Cornice, hipped tile roof and the small gable over the middle, standing on y. */
function top(m: Batch, y: number, wall: number, trim: number, tile: number): void {
  m.box(-X - 0.15, X + 0.15, y, y + 0.2, ZB - 0.15, ZF + 0.15, trim, { under: true });
  m.roof(-X, X, ZB, ZF, y + 0.2, 2.3, tile, { ov: 0.4 });
  const h = 1.7, z = ZC, zr = ZB / 2 + ZF / 2 + 1.6; // the gabled roof of the middle runs back into the main one
  m.box(-C, C, y, y + 0.9, ZF - 1, ZC, wall, { top: false });
  m.face([[-C, y + 0.9, z], [C, y + 0.9, z], [0, y + 0.9 + h, z]], wall);
  for (const s of [-1, 1]) {
    const P0: [number, number, number][] = [[s * (C + 0.35), y + 0.75, z + 0.3], [0, y + 0.95 + h, z + 0.3], [0, y + 0.95 + h, zr], [s * (C + 0.35), y + 0.75, ZF - 1.4]];
    m.face(P0, tint(tile, -0.12));
    m.face(P0.map(([a, k, e]) => [a, k + 0.12, e]), tile);
    m.face([P0[0], P0[1], [0, y + 1.07 + h, z + 0.3], [s * (C + 0.35), y + 0.87, z + 0.3]], trim);
  }
  m.poly('+z', z, Array.from({ length: 10 }, (_, i): [number, number] => [Math.cos((i * Math.PI) / 5) * 0.55, y + 1.45 + Math.sin((i * Math.PI) / 5) * 0.55]), trim, 0.03);
  m.poly('+z', z, Array.from({ length: 10 }, (_, i): [number, number] => [Math.cos((i * Math.PI) / 5) * 0.4, y + 1.45 + Math.sin((i * Math.PI) / 5) * 0.4]), P.windowDark, 0.05);
  m.box(6.6, 7.2, y + 0.5, y + 2.9, -7.4, -6.8, wall);
}
