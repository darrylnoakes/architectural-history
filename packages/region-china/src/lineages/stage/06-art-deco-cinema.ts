import { P, mix, tint, type BuildingDef, type Builder } from '@ah/kit';
import { letters, strokes } from './shared';

/*
 * A Shanghai picture house of the early 1930s: a dark brick front with a stepped tower over the
 * entrance, its vertical fins carrying the name in Latin capitals, a canopy edged in neon, posters in
 * the wings, and behind it the plain rendered box of the auditorium with a raked floor, a shallow
 * balcony and the screen in a stepped proscenium. The cut-away lifts the auditorium roof.
 *
 * The name, the posters and the slogans are built last: the revision of 1966 changes only those.
 */

const HX = 12.0; // half width of the auditorium
const WX = 14.0; // half width of the front block
const WT = 0.4;
const ZF = 14.0; // street front
const ZS = 8.0; // back of the foyer block
const ZB = -15.0; // back of the auditorium (the screen end)
const FH = 10.0; // front block height
const AH = 11.0; // auditorium wall height
const TW = 4.0; // half width of the tower's lowest stage
const TZ = ZF + 0.6; // the tower's front face
const CANOPY = 4.2;
const IN = HX - WT;
const BAL = 5.2; // balcony floor

export const artDecoCinema: BuildingDef = {
  id: 'art-deco-cinema',
  name: 'Art Deco cinema',
  style: 'Art Deco (Shanghai, 1930s)',
  date: '1932',
  summary:
    'In the early 1930s Shanghai was the film capital of Asia, with its own studios and stars and dozens of picture houses showing Hollywood and Chinese films. The newest of them were Art Deco: a front of dark brick with a stepped tower over the entrance, vertical fins and bands of stone running up it, the name in Latin capitals for the foreign settlements and in brushed characters for everyone else, and neon at night. ' +
    'Behind the front is a plain box: the auditorium needs no windows, only a raked floor, a balcony and a screen. ' +
    'From 1966, in the Cultural Revolution, only a handful of approved films were shown, later with filmed model operas among them, and red boards with slogans went up across the front. Select it to see in: the roof lifts off.',
  materials: ['dark brown brick', 'artificial stone bands', 'steel windows', 'neon tubing', 'reinforced concrete', 'rendered brick auditorium'],
  modelledOn:
    'The Cathay Theatre on Huaihai Road, Shanghai (C. H. Gonda, opened on 1 January 1932), a dark brick cinema with a stepped sign tower and vertical lines. ' +
    'The sign here says only CINEMA (many Shanghai cinemas had English names, such as Grand, Capitol and Cathay); the plan and the auditorium are generic too.',
  influences: ['art-deco', 'treaty-ports'],
  revisions: [
    {
      year: 1966,
      note: 'From 1966, in the Cultural Revolution, cinemas showed only approved films: a few Chinese features, newsreels and, from about 1970, filmed versions of the model operas. The Latin name and the film posters came down, and red boards with slogans in white and yellow went up across the front.',
    },
  ],
  lookFor: [
    { label: 'Stepped tower', note: 'The tower over the entrance steps back as it rises, like a ziggurat, a favourite Art Deco outline.', at: [0, 15.0, TZ - 1.0] },
    { label: 'Vertical fins', note: 'Thin fins of artificial stone run up the tower front and frame the name, so the cinema reads as tall from down the street.', at: [-2.4, 8.0, TZ + 0.6] },
    { label: 'Neon canopy', note: 'A flat canopy over the doors, edged with neon tubes, keeps the queue dry and carries the name of the film.', at: [0, CANOPY + 0.6, ZF + 2.6] },
    { label: 'Posters', note: 'Painted posters for the week’s films fill the wings either side of the doors.', at: [-8.6, 2.6, ZF + 0.2] },
    { label: 'Screen', note: 'The screen in a stepped proscenium at the far end of a raked floor, the projection box at the back of the balcony.', at: [0, 4.5, ZB + 1.0] },
  ],
  build(b) {
    const cutaway = b.cutaway;
    const brick = tint(b.pick([P.brickDark, tint(P.brickDark, -0.04), mix(P.brickDark, P.lacquerBrown, 0.3)]), b.range(-0.02, 0.02));
    const brickLt = tint(brick, 0.08);
    const stone = tint(b.pick([P.cementRender, P.shanghaiPlaster, P.concreteWhite]), b.range(-0.02, 0.02));
    const stoneDk = tint(stone, -0.12);
    const render = tint(b.pick([P.cementRender, P.stucco]), b.range(-0.04, 0));
    const steel = tint(P.steel, -0.1);
    const glass = P.windowDark;
    const seat = tint(P.lacquerRed, -0.1);
    const floor = tint(P.tungOilWood, -0.12);

    // ------------------------------------------------ the auditorium box
    const az = (ZS + ZB) / 2;
    const ad = ZS - ZB;
    b.box(HX * 2 + 0.3, 0.35, ad + 0.3, stoneDk, { at: [0, 0, az] });
    b.sym((s) => b.box(WT, AH, ad, render, { at: [s * (HX - WT / 2), 0, az] }));
    b.box(HX * 2, AH, WT, render, { at: [0, 0, ZB + WT / 2] });
    b.sym((s) => {
      const f = s > 0 ? '+x' : '-x';
      for (const z of [-11, -5, 1]) b.box(0.25, AH - 0.4, 0.7, tint(render, -0.06), { at: [s * (HX + 0.12), 0.35, z] }); // shallow piers
      b.box(0.25, 0.5, ad, tint(render, -0.08), { at: [s * (HX + 0.12), AH - 0.5, az] }); // coping band
      for (const z of [-8, -2, 4]) b.panel(1.6, 2.4, steel, { at: [s * HX, 0.35, z], facing: f }); // exit doors
      for (const z of [-8, -2, 4]) b.panel(1.2, 0.5, P.lacquerBlack, { at: [s * HX, 2.9, z], facing: f }); // their lit signs (dark by day)
    });

    // ------------------------------------------------ the front block
    const fz = (ZF + ZS) / 2;
    const fd = ZF - ZS;
    b.box(WX * 2 + 0.3, 0.35, fd + 1.0, stoneDk, { at: [0, 0, fz + 0.5] });
    b.box(WX * 2, FH, fd, brick, { at: [0, 0, fz] });
    b.box(WX * 2 + 0.3, 0.6, fd + 0.3, stone, { at: [0, FH - 0.3, fz] }); // parapet coping
    // horizontal stone bands and steel strip windows in the wings
    b.sym((s) => {
      const x = s * (TW + (WX - TW) / 2);
      const w = WX - TW - 1.0;
      for (const y of [5.6, 7.8]) {
        b.box(w, 1.3, 0.1, glass, { at: [x, y, ZF + 0.02], mat: 'glass' });
        for (let i = 1; i < 6; i++) b.box(0.08, 1.3, 0.14, steel, { at: [x - w / 2 + (w * i) / 6, y, ZF + 0.04], jitter: false });
        b.box(w + 0.4, 0.3, 0.3, stone, { at: [x, y - 0.3, ZF + 0.1] });
      }
      b.box(w + 0.4, 0.35, 0.35, stone, { at: [x, 4.6, ZF + 0.12] });
      // the corner of the wing rounded off in stone bands
      b.cyl(0.6, FH - 0.35, brickLt, { at: [s * (WX - 0.3), 0.35, ZF - 0.3], segs: 10 });
      for (const y of [4.6, 5.3, 7.5, 9.0]) b.cyl(0.66, 0.3, stone, { at: [s * (WX - 0.3), y, ZF - 0.3], segs: 10 });
      // the side of the front block, a door to the stairs
      b.panel(1.4, 2.4, steel, { at: [s * WX, 0.35, ZS + 1.4], facing: s > 0 ? '+x' : '-x' });
    });
    // ground floor: glazed doors under the canopy
    b.box(TW * 2 + 2.4, 3.4, 0.1, glass, { at: [0, 0.35, ZF + 0.03], mat: 'glass' });
    for (let i = 0; i <= 6; i++) b.box(0.1, 3.4, 0.16, steel, { at: [-TW - 1.2 + i * ((TW * 2 + 2.4) / 6), 0.35, ZF + 0.06], jitter: false });
    b.box(TW * 2 + 2.4, 0.12, 0.16, steel, { at: [0, 2.6, ZF + 0.06], jitter: false });
    b.box(TW * 2 + 3.6, 0.3, 2.0, stoneDk, { at: [0, 0.2, ZF + 1.0] }); // the step

    // ------------------------------------------------ the tower: three stages stepping back, fins up its face
    const stages: [number, number, number, number][] = [
      // half width, bottom, top, front face z
      [TW, CANOPY + 0.5, 12.6, TZ],
      [TW - 1.2, 12.6, 15.2, TZ - 0.7],
      [TW - 2.2, 15.2, 17.2, TZ - 1.3],
      [TW - 3.0, 17.2, 18.4, TZ - 1.8],
    ];
    for (const [hw, y0, y1, z] of stages) {
      const d = z - (ZS + 1.0);
      b.box(hw * 2, y1 - y0, d, brick, { at: [0, y0, z - d / 2] });
      b.box(hw * 2 + 0.3, 0.35, d + 0.3, stone, { at: [0, y1 - 0.35, z - d / 2] });
    }
    b.cyl(0.06, 3.0, steel, { at: [0, 18.4, TZ - 2.2], segs: 4 }); // flagpole
    // the fins: stone blades standing proud of the tower face, rising past the first step
    for (const x of [-3.4, -2.4, 2.4, 3.4]) b.box(0.28, 13.6 - CANOPY - 0.5, 0.7, stone, { at: [x, CANOPY + 0.5, TZ + 0.3] });
    for (const x of [-1.3, 1.3]) b.box(0.22, 15.2 - 12.6 + 0.8, 0.5, stone, { at: [x, 12.6, TZ - 0.7 + 0.25] });
    // a narrow slot window between the outer fins
    b.sym((s) => b.box(0.5, 6.5, 0.08, glass, { at: [s * 2.9, 5.2, TZ + 0.02], mat: 'glass' }));
    // the panel the name is mounted on
    b.box(2.6, 7.8, 0.2, tint(brick, -0.08), { at: [0, CANOPY + 1.0, TZ + 0.1] });

    // ------------------------------------------------ the canopy, edged in neon
    const cw = TW * 2 + 5.0;
    b.box(cw, 0.5, 2.8, stone, { at: [0, CANOPY, ZF + 1.4] });
    b.box(cw, 0.8, 0.12, tint(stone, 0.05), { at: [0, CANOPY - 0.15, ZF + 2.86] }); // fascia
    b.box(cw + 0.1, 0.07, 0.07, P.neonBlue, { at: [0, CANOPY + 0.7, ZF + 2.9], jitter: false });
    b.box(cw + 0.1, 0.07, 0.07, P.neonBlue, { at: [0, CANOPY - 0.2, ZF + 2.9], jitter: false });
    b.sym((s) => b.box(0.07, 0.07, 2.8, P.neonBlue, { at: [s * (cw / 2 + 0.03), CANOPY + 0.7, ZF + 1.4], jitter: false }));
    for (const x of [-4, 0, 4]) b.sphere(0.22, P.windowLit, { at: [x, CANOPY - 0.2, ZF + 1.4], segs: 6 }); // downlights
    b.light([0, 0, ZF + 2.0], 5.5, 0xfff2dc);
    b.light([0, 8, TZ + 2.0], 5.0, 0xff6a6a);

    // ------------------------------------------------ inside: raked floor, seats, balcony, screen
    const rows = 14;
    const z0 = ZB + 4.0;
    const z1 = ZS - 4.0;
    const step = (z1 - z0) / rows;
    for (let r = 0; r < rows; r++) {
      const z = z0 + (r + 0.5) * step;
      const y = 0.35 + r * 0.12;
      b.box(IN * 2, y, step, floor, { at: [0, 0, z], jitter: false });
      for (const x of [-5.6, 0, 5.6]) b.box(x === 0 ? 6.4 : 3.6, 0.5, step * 0.55, r % 2 ? seat : tint(seat, -0.05), { at: [x * 1.12, y, z - step * 0.1] });
    }
    b.box(IN * 2, 0.35, 4.0, floor, { at: [0, 0, ZB + 2.0] });
    b.box(IN * 2, 2.1, 4.0, floor, { at: [0, 0, ZS - 2.0] }); // under the balcony, the rear of the floor raised to the crossover
    // the balcony at the back, the projection box behind it
    b.box(IN * 2, 0.35, 6.0, tint(P.plaster, -0.1), { at: [0, BAL - 0.35, ZS - 3.0] });
    for (let r = 0; r < 4; r++) {
      const z = ZS - 5.5 + r * 1.1;
      b.box(IN * 2, 0.3 + r * 0.35, 1.1, floor, { at: [0, BAL, z], jitter: false });
      b.box(IN * 2 - 2.0, 0.5, 0.55, seat, { at: [0, BAL + 0.3 + r * 0.35, z - 0.1] });
    }
    b.box(IN * 2, 1.0, 0.25, tint(P.cream, -0.05), { at: [0, BAL - 0.35, ZS - 6.1] }); // balcony front
    b.box(IN * 2, 0.1, 0.3, P.gold, { at: [0, BAL + 0.6, ZS - 6.1], jitter: false });
    b.box(6.0, 2.6, 1.8, render, { at: [0, BAL + 1.7, ZS - 0.6] });
    for (const x of [-1.2, 1.2]) b.box(0.4, 0.3, 0.1, P.lacquerBlack, { at: [x, BAL + 2.9, ZS - 1.55] }); // the projection ports
    // the screen in its stepped proscenium
    const pz = ZB + WT;
    for (const [w, h, y, c] of [[16.0, 8.0, 0.6, tint(P.cream, -0.08)], [14.6, 7.2, 1.0, P.gold], [13.4, 6.6, 1.3, tint(P.lacquerRed, -0.15)]] as [number, number, number, number][]) {
      b.box(w, h, 0.15, c, { at: [0, y, pz + 0.08 + (16 - w) * 0.05] });
    }
    b.box(10.8, 4.8, 0.1, P.white, { at: [0, 2.0, pz + 0.42], jitter: false });
    b.loose(() => {
      b.sym((s) => b.box(1.4, 6.0, 0.35, tint(P.lacquerRed, 0.05), { at: [s * 6.0, 1.2, pz + 0.6] })); // curtains drawn back
      b.box(13.4, 0.9, 0.3, tint(P.lacquerRed, 0.05), { at: [0, 6.9, pz + 0.6] });
    });
    b.box(14.0, 0.5, 1.6, tint(P.tungOilWood, -0.05), { at: [0, 0.35, pz + 0.8] }); // a shallow stage for the variety acts
    for (const [x, z] of [[-2.4, -6.5], [3.2, -4.4], [-6.0, -1.2], [1.0, 0.4], [6.2, -7.6]] as [number, number][]) {
      const r = Math.round((z - z0) / step - 0.5);
      b.figure({ at: [x, 0.35 + Math.max(0, r) * 0.12, z], color: b.pick([P.lacquerBlack, P.glassBlue, tint(P.cream, -0.3)]) });
    }
    b.light([0, 1.0, ZB + 2.5], 5.0, 0xe8f0ff);

    // ------------------------------------------------ the roof: whole in the town, lifted when selected
    if (cutaway) {
      for (const z of [-11, -5, 1]) b.box(IN * 2, 0.6, 0.3, tint(P.concrete, -0.05), { at: [0, AH - 0.6, z] });
    } else {
      b.box(HX * 2, 0.4, ad, tint(P.concrete, -0.08), { at: [0, AH - 0.4, az] });
      b.box(HX * 2 - 1.0, 0.1, ad - 1.0, tint(P.asphalt, 0.05), { at: [0, AH, az], jitter: false });
      b.box(3.0, 1.4, 2.4, render, { at: [-6.0, AH, ZB + 3.0] }); // the plant room
    }
    b.box(WX * 2 + 4, 0.08, 3.6, tint(P.paving, -0.03), { at: [0, 0, ZF + 2.4], jitter: false });

    b.collider(WX * 2, fd, { at: [0, 0, fz] });
    b.collider(HX * 2, ad, { at: [0, 0, az] });

    // ------------------------------------------------ the name, the posters and the slogans (built last)
    if (b.since(1966)) slogans(b, stone);
    else names(b, brick);
  },
};

/** The name in neon capitals down the tower, the Chinese name in strokes on the canopy, and the film posters. */
function names(b: Builder, brick: number): void {
  letters(b, 'CINEMA', 0.96, P.neonRed, { at: [0, CANOPY + 1.5, TZ + 0.22], vertical: true, depth: 0.14 });
  strokes(b, [0, CANOPY - 0.08, ZF + 2.94], '+z', 4, 0.6, P.neonRed, { glow: true });
  const colours = [P.glassBlue, P.templeYellow, tint(P.lacquerRed, 0.1), P.glazeGreen];
  b.sym((s) => {
    for (let i = 0; i < 2; i++) {
      const x = s * (6.6 + i * 3.6);
      const c = colours[(i + (s > 0 ? 2 : 0)) % 4];
      b.box(2.6, 3.4, 0.12, P.steel, { at: [x, 0.8, ZF + 0.06] });
      b.box(2.3, 3.1, 0.14, c, { at: [x, 0.95, ZF + 0.08] });
      b.box(1.0, 1.4, 0.16, tint(c, -0.25), { at: [x + 0.4, 1.3, ZF + 0.09] }); // a face
      strokes(b, [x - 0.65, 1.3, ZF + 0.12], '+z', 3, 0.42, P.white, { vertical: true });
    }
  });
  void brick;
}

/** 1966: red boards with slogans across the front, an approved film's red poster in each wing. */
function slogans(b: Builder, stone: number): void {
  const red = P.sloganRed;
  b.box(2.6, 7.4, 0.3, red, { at: [0, CANOPY + 1.2, TZ + 0.2], jitter: false });
  strokes(b, [0, CANOPY + 1.6, TZ + 0.36], '+z', 5, 1.1, P.white, { vertical: true });
  b.sym((s) => {
    const x = s * (TW + (WX - TW) / 2);
    b.box(WX - TW - 0.8, 1.2, 0.3, red, { at: [x, 8.6, ZF + 0.2], jitter: false });
    strokes(b, [x, 8.75, ZF + 0.36], '+z', 6, 0.8, P.templeYellow);
    for (let i = 0; i < 2; i++) {
      const px = s * (6.6 + i * 3.6);
      b.box(2.6, 3.4, 0.12, P.steel, { at: [px, 0.8, ZF + 0.06] });
      b.box(2.3, 3.1, 0.14, tint(red, -0.05), { at: [px, 0.95, ZF + 0.08] });
      strokes(b, [px, 2.6, ZF + 0.12], '+z', 3, 0.55, P.templeYellow);
      b.box(1.6, 0.9, 0.16, tint(stone, 0.05), { at: [px, 1.2, ZF + 0.09] });
    }
  });
  b.box(TW * 2 + 5.0, 0.8, 0.14, red, { at: [0, CANOPY - 0.15, ZF + 2.9], jitter: false });
  strokes(b, [0, CANOPY - 0.08, ZF + 2.98], '+z', 6, 0.6, P.white);
}
