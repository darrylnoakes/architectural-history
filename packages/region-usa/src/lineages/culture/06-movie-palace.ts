import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { flatOpening, letters, strip } from './shared';

// Plan (front at +Z): a tall front block of lobby and offices on the street, the wide brick
// auditorium behind it, and the stage house at the back.
const FX = 8.5; // half width of the front block
const ZF = 15.0; // street front
const ZL = 9.0; // back of the front block, where the auditorium begins
const FH = 15.5; // height of the front block to its eaves
const AX = 16.0; // half width of the auditorium
const ZP = -10.0; // proscenium wall
const AH = 18.0; // height of the auditorium walls
const ZB = -17.5; // back of the stage house
const SX = 14.0;
const SH = 23.0;
const BAL_Y = 6.4; // underside of the balcony

export const moviePalace: BuildingDef = {
  id: 'movie-palace',
  name: 'Movie palace',
  style: 'Spanish and Florentine revival',
  date: '1926 to 1927',
  summary:
    'In the 1920s every American went to the movies once a week or more, and the theater chains built palaces to show them in: two thousand seats, an orchestra or a mighty organ to accompany the silent films, and live vaudeville acts on the stage between them. ' +
    'Downtown land was dear, so the street front is only a narrow lobby block, dressed in cream terracotta and given a tall vertical sign and a marquee edged with light bulbs to be seen down the street. ' +
    'Behind it the auditorium is a huge plain brick box, which no one looks at from outside. Inside, Spanish and Italian ornament, a balcony and a gilded proscenium make an ordinary evening feel like a trip abroad. Select it to see inside.',
  materials: ['cream glazed terracotta', 'common brick', 'steel trusses', 'plaster and gilt', 'electric bulbs'],
  modelledOn:
    'The State Theatre, Northampton Street, Easton: a vaudeville house of 1910 rebuilt in 1925 to 1927 by the Philadelphia architect William H. Lee with a larger auditorium and balcony and interiors after Old Spain and the Palazzo Davanzati in Florence; it reopened as the State in 1926 or 1927 (sources differ). ' +
    'The narrow street front leading to a wide auditorium behind, the vertical sign and the Spanish and Florentine dress follow it; the State in fact kept the granite front of an 1873 bank, and the cream terracotta front here is generic.',
  influences: ['art-deco'],
  lookFor: [
    {
      label: 'Vertical sign',
      note: 'A blade of sheet metal standing out from the front, lettered top to bottom and outlined in bulbs, so it can be read from far down the street.',
      at: [5.5, 17.5, ZF + 2.0],
    },
    {
      label: 'Marquee',
      note: 'A canopy over the sidewalk edged with light bulbs, with a board of changeable letters for what is on this week.',
      at: [-5.0, 5.2, ZF + 3.0],
    },
    {
      label: 'Ticket booth',
      note: 'A little glass kiosk standing out on the sidewalk under the marquee, where the cashier sells tickets without letting the street in.',
      at: [0, 2.2, ZF + 1.6],
    },
    {
      label: 'Brick box of the auditorium',
      note: 'Behind the show front, a plain brick shell with steel fire escapes from the balcony doors: the money went on the inside and on the street front.',
      at: [AX + 0.2, 13.0, -4.0],
    },
    {
      label: 'Balcony and proscenium',
      note: 'A deep balcony on steel girders brings the back rows close; the gilded proscenium frames the screen and the stage, with the organ pipes hidden behind grilles on either side.',
      at: [0, 9.0, -9.6],
    },
  ],
  build(b) {
    const cutaway = b.cutaway;
    const cream = tint(P.faience, b.range(-0.03, 0.0));
    const creamDk = tint(cream, -0.08);
    const brick = tint(b.pick([P.brickRed, P.brickOrange, P.brickDark]), b.range(-0.02, 0.02));
    const brickDk = tint(brick, -0.07);
    const tile = tint(P.tileRed, -0.02);
    const glass = P.windowDark;
    const lit = P.windowLit;
    const red = tint(P.doorRed, 0.08);
    const gold = tint(P.gold, -0.05);
    const steel = P.iron;
    const signColour = b.pick([P.neonRed, P.doorBlue, tint(P.shutterGreen, 0.05)]);

    // ------------------------------------------------ the auditorium: a big brick box
    const ad = ZL - ZP;
    const az = (ZL + ZP) / 2;
    const wt = 0.6;
    b.sym((s) => b.box(wt, AH, ad, brick, { at: [s * (AX - wt / 2), 0, az] }));
    b.box(AX * 2, AH, wt, brick, { at: [0, 0, ZL - wt / 2] });
    b.box(AX * 2, AH, wt, brick, { at: [0, 0, ZP + wt / 2] }); // the proscenium wall
    b.box(AX * 2 - 2 * wt, 0.15, ad - 2 * wt, tint(P.doorRed, -0.25), { at: [0, 0, az] }); // carpeted floor
    b.sym((s) => b.box(0.8, 0.5, ad + 0.4, creamDk, { at: [s * (AX - 0.2), AH - 0.5, az] })); // coping
    b.box(AX * 2 + 0.4, 0.5, 0.8, creamDk, { at: [0, AH - 0.5, ZP + 0.2] });
    // piers down the sides, exit doors and the steel fire escapes from the balcony
    b.sym((s) => {
      const f = s > 0 ? '+x' : '-x';
      for (let i = 0; i <= 5; i++) b.box(0.4, AH - 0.6, 1.0, brickDk, { at: [s * (AX + 0.2), 0, ZP + 0.6 + i * ((ad - 1.2) / 5)] });
      for (const z of [-6.0, 5.0]) {
        b.panel(1.8, 2.4, steel, { at: [s * AX, 0, z], facing: f }); // ground-floor exits
        b.panel(1.6, 2.3, steel, { at: [s * AX, 8.6, z], facing: f }); // balcony exits
        b.box(1.4, 0.12, 2.6, steel, { at: [s * (AX + 0.7), 8.5, z] }); // landing
        b.box(0.05, 1.0, 2.6, steel, { at: [s * (AX + 1.4), 8.62, z] });
        const dz = z > 0 ? -1 : 1;
        b.beam([s * (AX + 0.9), 8.5, z + dz * 1.3], [s * (AX + 0.9), 0.1, z + dz * 8.0], 1.0, 0.15, steel); // the stair
        b.beam([s * (AX + 1.4), 9.5, z + dz * 1.3], [s * (AX + 1.4), 1.1, z + dz * 8.0], 0.05, 0.06, steel); // its rail
      }
      for (const z of [-2.5, 1.5]) b.panel(1.2, 2.0, glass, { at: [s * AX, 13.5, z], facing: f }); // high vents
    });

    // ------------------------------------------------ the stage house behind
    const sd = ZP - ZB;
    b.box(SX * 2, SH, sd, brick, { at: [0, 0, (ZP + ZB) / 2] });
    b.box(SX * 2 + 0.4, 0.5, sd + 0.4, creamDk, { at: [0, SH - 0.5, (ZP + ZB) / 2] });
    b.box(SX * 2 - 0.6, 0.2, sd - 0.6, tint(P.asphalt, 0.05), { at: [0, SH, (ZP + ZB) / 2] });
    b.panel(4.0, 5.0, steel, { at: [-6.0, 0, ZB], facing: '-z' }); // scenery door
    b.panel(1.6, 2.4, steel, { at: [6.0, 0, ZB], facing: '-z' });
    for (const x of [-8, 0, 8]) b.panel(1.4, 1.8, glass, { at: [x, 16.0, ZB], facing: '-z' });
    b.sym((s) => b.panel(1.6, 2.4, steel, { at: [s * SX, 0, ZB + 2.5], facing: s > 0 ? '+x' : '-x' }));
    b.chimney(1.2, 3.0, 1.2, brick, { at: [SX - 2.0, SH, ZB + 1.8] });

    // ------------------------------------------------ inside: the proscenium, the organ grilles and the curtain
    const pz = ZP + wt;
    b.panel(19.0, 12.0, gold, { at: [0, 1.4, pz], shape: 'segmental', depth: 0.1 });
    b.panel(17.2, 10.8, tint(red, -0.05), { at: [0, 1.6, pz], shape: 'segmental', depth: 0.14 });
    for (let i = 0; i < 7; i++) b.panel(0.12, 9.6, tint(red, -0.18), { at: [-7.2 + i * 2.4, 1.6, pz], depth: 0.17 }); // folds
    b.panel(17.4, 0.4, gold, { at: [0, 1.6, pz], depth: 0.18 }); // fringe
    b.box(18.0, 1.4, 3.0, tint(P.oak, -0.1), { at: [0, 0, pz + 1.5] }); // the apron of the stage
    b.box(14.0, 0.9, 0.3, tint(red, -0.15), { at: [0, 0, pz + 5.6] }); // the orchestra pit rail
    b.box(1.8, 1.2, 1.1, tint(P.oakDark, 0.05), { at: [0, 0, pz + 4.4] }); // the organ console
    b.box(1.6, 0.25, 0.4, P.white, { at: [0, 1.0, pz + 4.1] });
    b.sym((s) => {
      // the organ chambers: tall grilles framed in gilt, with a balconette of Spanish ironwork
      b.panel(4.4, 10.0, tint(gold, -0.1), { at: [s * 12.6, 3.0, pz], shape: 'round', depth: 0.1 });
      b.panel(3.4, 8.4, tint(P.bronze, -0.15), { at: [s * 12.6, 3.6, pz], shape: 'round', depth: 0.14 });
      for (let i = 0; i < 5; i++) b.panel(0.1, 7.4, gold, { at: [s * 12.6 - 1.2 + i * 0.6, 3.8, pz], depth: 0.17 });
      b.box(3.2, 0.25, 0.8, gold, { at: [s * 12.6, 3.3, pz + 0.4] });
    });

    // ------------------------------------------------ the orchestra seats, raked toward the stage
    for (let r = 0; r < 14; r++) {
      const z = -4.6 + r * 0.95;
      const y = 0.15 + r * 0.06;
      const c = r % 2 ? red : tint(red, -0.06);
      b.box(10.0, 0.55, 0.55, c, { at: [0, y, z] });
      b.sym((s) => b.box(5.2, 0.55, 0.55, c, { at: [s * 10.4, y, z] }));
    }

    // ------------------------------------------------ the balcony: a stepped mass on a girder, with a curved front
    const bz0 = 0.0; // the front of the balcony
    for (let i = 0; i < 10; i++) {
      const z0 = bz0 + 0.4 + i * 0.85;
      const top = BAL_Y + 1.0 + i * 0.55;
      b.box(AX * 2 - 2 * wt, top - BAL_Y, Math.min(0.85, ZL - wt - z0), i % 2 ? red : tint(red, -0.07), { at: [0, BAL_Y, z0 + 0.42] });
    }
    const curve = Array.from({ length: 9 }, (_, i) => {
      const x = -AX + wt + (i / 8) * (AX - wt) * 2;
      return [x, bz0 + 0.4 + 1.2 * Math.cos((x / (AX - wt)) * (Math.PI / 2))] as [number, number];
    });
    strip(b, curve.map(([x, z]) => [x, z, BAL_Y - 0.3, BAL_Y + 1.2] as [number, number, number, number]), cream);
    strip(b, curve.map(([x, z]) => [x, z, BAL_Y + 1.0, BAL_Y + 1.2] as [number, number, number, number]), gold);
    strip(b, curve.map(([x, z]) => [x, z, BAL_Y - 0.3, BAL_Y - 0.1] as [number, number, number, number]), gold);
    b.box(AX * 2 - 2 * wt, 0.2, ZL - wt - bz0, tint(P.plaster, -0.12), { at: [0, BAL_Y - 0.2, (ZL - wt + bz0) / 2] }); // soffit
    b.box(0.3, 7.0, 0.6, gold, { at: [0, AH - 7.6, ZL - wt - 0.3] }); // the projection ports in the back wall
    for (const x of [-1.2, 1.2]) b.panel(0.6, 0.4, P.black, { at: [x, AH - 4.0, ZL - wt], facing: '-z', depth: 0.08 });

    // ------------------------------------------------ the roof: whole in the town, lifted off to show the hall
    if (cutaway) {
      for (const z of [ZP + 4, ZP + 9.5, ZP + 15]) {
        b.box(AX * 2 - 2 * wt, 0.25, 0.3, steel, { at: [0, AH - 1.6, z] }); // bottom chord
        b.box(AX * 2 - 2 * wt, 0.25, 0.3, steel, { at: [0, AH - 0.5, z] }); // top chord
        for (let i = 0; i < 8; i++) {
          const x0 = -AX + wt + i * ((AX - wt) / 4);
          b.beam([x0, AH - 1.5, z], [x0 + (AX - wt) / 4, AH - 0.5, z], 0.12, 0.12, steel);
        }
      }
    } else {
      b.box(AX * 2 - 2 * wt, 0.4, ad - 2 * wt, tint(P.plaster, -0.08), { at: [0, AH - 1.2, az] }); // the ceiling
      b.box(AX * 2 - 0.2, 0.3, ad - 0.2, tint(P.asphalt, 0.05), { at: [0, AH - 0.8, az] }); // the flat roof
      b.box(3.0, 1.6, 2.4, tint(P.tinRoof, 0.04), { at: [6.0, AH - 0.5, 0.0] }); // ventilators
      b.box(3.0, 1.6, 2.4, tint(P.tinRoof, 0.04), { at: [-6.0, AH - 0.5, 0.0] });
    }

    // ------------------------------------------------ the front block in cream terracotta
    const fd = ZF - ZL;
    b.box(FX * 2, FH, fd, cream, { at: [0, 0, (ZF + ZL) / 2] });
    b.box(FX * 2 + 0.2, 0.8, fd + 0.2, tint(P.granite, -0.05), { at: [0, 0, (ZF + ZL) / 2] }); // granite base
    b.box(FX * 2 + 0.3, 0.4, fd + 0.3, creamDk, { at: [0, 5.9, (ZF + ZL) / 2] }); // belt over the shopfront
    // twisted piers at the corners, the deep Florentine eaves on carved brackets, and a red tile roof
    b.sym((s) => {
      b.box(1.2, FH - 1.0, 0.5, creamDk, { at: [s * (FX - 0.6), 0.8, ZF + 0.25] });
      for (let j = 0; j < 9; j++) b.box(1.3, 0.12, 0.6, cream, { at: [s * (FX - 0.6), 6.6 + j * 0.95, ZF + 0.25], rotY: j * 0.35, jitter: false });
    });
    for (let i = 0; i < 11; i++) b.box(0.35, 0.7, 1.4, creamDk, { at: [-FX + 0.5 + i * ((FX * 2 - 1) / 10), FH - 0.75, ZF + 0.5] });
    b.box(FX * 2 + 2.0, 0.35, fd + 2.0, tint(P.oak, -0.1), { at: [0, FH - 0.05, (ZF + ZL) / 2] });
    b.hip(FX * 2 + 2.0, fd + 2.0, 1.6, tile, { at: [0, FH + 0.3, (ZF + ZL) / 2] });
    // the upper front: a loggia of round arches under the eaves, and three tall arched windows below
    for (let i = 0; i < 7; i++) {
      const x = -6.0 + i * 2.0;
      flatOpening(b, 1.4, 2.3, tint(P.windowDark, 0.04), { at: [x, FH - 3.3, ZF], facing: 0, shape: 'round', depth: 0.1 });
      b.box(0.3, 2.0, 0.3, creamDk, { at: [x + 1.0, FH - 3.3, ZF + 0.1] });
    }
    b.box(FX * 2 - 1.2, 0.3, 0.7, creamDk, { at: [0, FH - 3.6, ZF + 0.3] });
    for (const x of [-4.2, 0, 4.2]) {
      flatOpening(b, 3.0, 6.0, creamDk, { at: [x, 6.6, ZF], facing: 0, shape: 'round', depth: 0.1 });
      flatOpening(b, 2.4, 5.6, glass, { at: [x, 6.8, ZF], facing: 0, shape: 'round', depth: 0.14 });
      b.box(2.4, 0.1, 0.12, gold, { at: [x, 9.0, ZF + 0.16], jitter: false });
      b.box(0.1, 5.0, 0.12, gold, { at: [x, 6.8, ZF + 0.16], jitter: false });
      b.box(2.6, 0.5, 0.6, creamDk, { at: [x, 6.4, ZF + 0.3] }); // balconette
    }
    b.panel(3.2, 1.6, tint(P.cladBlue, 0.1), { at: [0, FH - 5.6, ZF], shape: 'circle', depth: 0.1 }); // a tiled medallion
    // the side and back walls of the front block above the auditorium roof
    b.sym((s) => {
      for (const z of [ZL + 1.5, ZF - 1.5]) b.window(1.2, 1.8, { at: [s * FX, 10.5, z], facing: s > 0 ? '+x' : '-x', frame: creamDk });
    });
    // the entrance: bronze and glass doors, poster frames, the ticket booth
    for (let i = 0; i < 6; i++) {
      const x = -4.5 + i * 1.8;
      b.panel(1.6, 2.6, tint(P.bronze, -0.05), { at: [x, 0.8, ZF], depth: 0.06 });
      b.panel(1.2, 2.0, glass, { at: [x, 1.0, ZF], depth: 0.09 });
    }
    b.panel(10.8, 1.0, glass, { at: [0, 3.6, ZF], depth: 0.06 }); // transom
    b.sym((s) => {
      for (const x of [6.4]) {
        b.panel(1.6, 2.4, gold, { at: [s * x, 1.2, ZF], depth: 0.08 });
        b.panel(1.3, 2.1, b.pick([P.cladYellow, P.cladRed, P.doorBlue, P.cream]), { at: [s * x, 1.35, ZF], depth: 0.11 });
      }
    });
    b.group({ at: [0, 0, ZF + 1.6] }, () => {
      b.cyl(1.0, 1.0, tint(P.bronze, 0.05), { segs: 8 });
      b.cyl(0.95, 1.4, mix(P.glass, P.windowLit, 0.3), { at: [0, 1.0, 0], segs: 8, mat: 'glass' });
      b.cyl(1.1, 0.25, tint(P.bronze, 0.05), { at: [0, 2.4, 0], segs: 8 });
      b.dome(1.0, gold, { at: [0, 2.65, 0], squash: 0.6, segs: 8 });
    });
    b.box(FX * 2 + 3.0, 0.08, 3.0, tint(P.paving, -0.03), { at: [0, 0, ZF + 1.5], jitter: false }); // the sidewalk

    // ------------------------------------------------ the marquee
    const mz0 = ZF;
    const mz1 = ZF + 2.8;
    const mw = 15.0;
    const my = 4.5;
    const mh = 1.5;
    b.box(mw, mh, mz1 - mz0, tint(P.white, -0.05), { at: [0, my, (mz0 + mz1) / 2] });
    b.box(mw - 0.4, 0.05, mz1 - mz0 - 0.3, lit, { at: [0, my - 0.05, (mz0 + mz1) / 2], jitter: false }); // lit soffit
    b.box(mw + 0.2, 0.25, mz1 - mz0 + 0.1, signColour, { at: [0, my, (mz0 + mz1) / 2 + 0.05] });
    b.box(mw + 0.2, 0.25, mz1 - mz0 + 0.1, signColour, { at: [0, my + mh - 0.25, (mz0 + mz1) / 2 + 0.05] });
    // rows of bulbs along the edges
    for (const y of [my + 0.12, my + mh - 0.12]) {
      b.box(mw + 0.3, 0.1, 0.1, lit, { at: [0, y - 0.05, mz1 + 0.12], jitter: false });
      b.sym((s) => b.box(0.1, 0.1, mz1 - mz0, lit, { at: [s * (mw / 2 + 0.12), y - 0.05, (mz0 + mz1) / 2], jitter: false }));
    }
    letters(b, 'VAUDEVILLE', 0.6, P.black, { at: [0, my + 0.42, mz1 + 0.05], depth: 0.05 });
    b.sym((s) => {
      for (const y of [0.45, 0.85]) b.panel(1.8, 0.24, P.black, { at: [s * (mw / 2 + 0.01), my + y, (mz0 + mz1) / 2], facing: s > 0 ? '+x' : '-x', depth: 0.03 });
      b.beam([s * 6.5, my + mh, mz1 - 0.2], [s * 6.5, 9.4, ZF + 0.05], 0.06, 0.06, steel); // hanging rods
    });
    b.box(mw * 0.7, 0.9, 1.0, signColour, { at: [0, my + mh, mz1 - 0.6] }); // the name board over the marquee
    letters(b, 'STATE', 0.6, lit, { at: [0, my + mh + 0.15, mz1 - 0.08], depth: 0.05 });

    // ------------------------------------------------ the vertical sign
    const vx = 5.5;
    b.group({ at: [vx, 0, ZF] }, () => {
      b.box(0.5, 12.5, 2.4, signColour, { at: [0, 6.6, 1.5] });
      b.box(0.6, 0.3, 2.6, cream, { at: [0, 19.1, 1.5] });
      b.box(0.3, 0.3, 1.2, steel, { at: [0, 18.0, 0.1] });
      b.box(0.3, 0.3, 1.2, steel, { at: [0, 8.0, 0.1] });
      for (const s of [1, -1]) {
        letters(b, 'STATE', 1.5, lit, { at: [s * 0.25, 7.6, 1.5], rotY: s * Math.PI / 2, depth: 0.08, vertical: true });
        // a border of bulbs round each face
        b.box(0.08, 12.3, 0.1, lit, { at: [s * 0.27, 6.7, 0.4], jitter: false });
        b.box(0.08, 12.3, 0.1, lit, { at: [s * 0.27, 6.7, 2.6], jitter: false });
        b.box(0.08, 0.1, 2.3, lit, { at: [s * 0.27, 18.9, 1.5], jitter: false });
        b.box(0.08, 0.1, 2.3, lit, { at: [s * 0.27, 6.75, 1.5], jitter: false });
      }
      b.box(0.1, 0.1, 2.3, lit, { at: [0, 6.6, 2.72], jitter: false });
    });

    // ------------------------------------------------ walk collisions: the blocks; the sidewalk under the marquee is open
    b.collider(AX * 2, ad, { at: [0, 0, az] });
    b.collider(SX * 2, sd, { at: [0, 0, (ZP + ZB) / 2] });
    b.collider(FX * 2, fd, { at: [0, 0, (ZF + ZL) / 2] });
    b.collider(2.0, 2.0, { at: [0, 0, ZF + 1.6] });
  },
};
