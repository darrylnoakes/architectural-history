import { P, tint, type BuildingDef } from '@ah/kit';
import { shadeTree } from '../../thin';
import { courses, garden, pave, picket, pitched, sash, xFace } from './shared';

export const greekRevivalHouse: BuildingDef = {
  id: 'greek-revival-house',
  name: 'Greek Revival house',
  style: 'Greek Revival',
  date: 'c. 1842',
  summary:
    'For a generation Americans saw in ancient Greece a picture of their own democracy, and dressed banks, courthouses and then ordinary houses as temples. ' +
    'This frame house turns its gable end to the street so that the roof makes a pediment, closed across by a wide frieze board, with flat pilasters at the corners standing in for columns, all painted white like marble. ' +
    'The front door, at one side of the front with the stair hall behind it, has glass sidelights and a transom and a small porch on square columns; the windows are six over six with green louvred shutters. ' +
    'Such temple-fronted frame houses are most common in New England, upstate New York and the Midwest; in Pennsylvania towns the same taste was as often built in brick, as some houses on these plots are.',
  materials: ['sawn timber frame', 'painted clapboards', 'pine trim boards', 'wood shingles'],
  influences: ['greek-revival'],
  lookFor: [
    { label: 'Gable to the street', note: 'The house is turned end on, so the front reads as the end of a temple, with the roof as its pediment.', at: [0, 7.8, 4.25] },
    { label: 'Frieze board', note: 'A wide flat board under the eaves stands for the frieze of a Greek temple, and closes the pediment across the front.', at: [-2.0, 6.0, 4.3] },
    { label: 'Corner pilasters', note: 'Flat boards with a plain capital at each corner play the part of columns.', at: [3.85, 3.0, 4.15] },
    { label: 'Sidelights and transom', note: 'Narrow panes beside the door and a row above it bring daylight into the stair hall.', at: [-1.9, 2.3, 4.4] },
    { label: 'Attic window', note: 'A small window in the pediment lights the attic; in a real temple this triangle held sculpture.', at: [0, 7.0, 4.15] },
  ],
  build(b) {
    const m = b.variant === 0 ? -1 : b.chance(0.5) ? -1 : 1; // the side the door is on
    const brickHouse = b.variant !== 0 && b.chance(0.35);
    const wall = brickHouse ? tint(b.pick([P.brickRed, P.brickOrange]), b.range(-0.04, 0.02)) : tint(b.pick([P.clapboard, P.clapboard, P.white, P.clapboardBuff]), b.range(-0.02, 0.01));
    const trim = brickHouse ? P.white : tint(wall, 0.02);
    const shut = b.pick([P.shutterGreen, P.shutterGreen, tint(P.shutterGreen, 0.05), P.doorBlack]);
    const roof = tint(b.pick([P.cedarShake, tint(P.cedarShake, -0.06), P.slate]), b.range(-0.03, 0.02));
    const door = b.pick([P.doorGreen, P.oakDark, P.doorBlack, P.white]);

    const W = 7.6;
    const D = 10.5;
    const zf = 4.0;
    const zb = zf - D;
    const zc = (zf + zb) / 2;
    const fl = 0.6;
    const f2 = 3.6;
    const eaves = 6.3;
    const rise = 2.3;

    // the lot
    b.box(15.6, 0.02, 19.6, P.grass, { at: [0, 0, 0], jitter: false });
    pave(b, 1.2, 5.4, P.gravel, [m * 1.9, 0, 7.0]);

    // the house on a stone foundation
    b.box(W + 0.1, fl, D + 0.1, P.fieldstone, { at: [0, 0, zc] });
    b.box(W, eaves - fl, D, wall, { at: [0, fl, zc] });
    if (!brickHouse) {
      courses(b, W, eaves - fl - 0.7, [0, fl, zf], '+z', tint(wall, -0.06), 0.42);
      courses(b, W, eaves - fl - 0.7, [0, fl, zb], '-z', tint(wall, -0.06), 0.42);
      courses(b, D, eaves - fl - 0.7, [W / 2, fl, zc], '+x', tint(wall, -0.06), 0.42);
      courses(b, D, eaves - fl - 0.7, [-W / 2, fl, zc], '-x', tint(wall, -0.06), 0.42);
    }
    // corner pilasters with capitals
    for (const sx of [1, -1]) {
      for (const z of [zf, zb]) {
        const sz = z > 0 ? 1 : -1;
        b.box(0.4, eaves - fl - 0.7, 0.4, trim, { at: [sx * (W / 2 - 0.15), fl, z - sz * 0.15] });
        b.box(0.5, 0.22, 0.5, trim, { at: [sx * (W / 2 - 0.15), eaves - 0.92, z - sz * 0.15] });
      }
    }
    // the frieze board all round, the eaves and the closed pediment
    b.box(W + 0.12, 0.7, D + 0.12, trim, { at: [0, eaves - 0.7, zc] });
    b.box(W + 0.5, 0.14, D + 0.5, trim, { at: [0, eaves, zc] });
    b.box(W + 0.24, 0.1, D + 0.24, tint(trim, -0.12), { at: [0, eaves - 0.75, zc] });
    pitched(b, W, D, rise, roof, { at: [0, eaves + 0.14, zc], ridge: 'z', overhang: 0.35, ends: 0.3, wall, thick: 0.12, courses: 6 });
    // raking cornices front and back
    for (const s of [1, -1]) {
      const z = s > 0 ? zf + 0.3 : zb - 0.3;
      for (const k of [1, -1]) b.beam([k * (W / 2 + 0.25), eaves + 0.14, z], [0, eaves + 0.14 + rise + 0.06, z], 0.22, 0.3, trim, { jitter: false });
      sash(b, 1.2, 0.8, [0, eaves + 0.55, s > 0 ? zf : zb], s > 0 ? '+z' : '-z', '6/6', { frame: trim, border: 0.07 });
    }
    b.chimney(0.8, 1.4, 0.8, P.brickRed, { at: [0, eaves + rise - 0.2, zc - 1.0] });

    // front: door to one side with sidelights and transom, two windows on the other; three above
    const dx = m * 1.9;
    const wins = [-m * 0.4, -m * 2.4];
    const sh = { frame: trim, shutters: 'louvre' as const, shutterColor: shut, sill: trim, lintel: trim };
    for (const x of wins) sash(b, 0.95, 1.95, [x, fl + 0.5, zf], '+z', '6/6', sh);
    for (const x of [dx, ...wins]) sash(b, 0.95, 1.7, [x, f2 + 0.45, zf], '+z', '6/6', sh);
    b.panel(2.1, 2.9, trim, { at: [dx, fl, zf], facing: '+z', depth: 0.05 });
    b.panel(0.95, 2.15, door, { at: [dx, fl, zf], facing: '+z', depth: 0.08 });
    b.sym((s) => b.window(0.38, 1.7, { at: [dx + s * 0.75, fl + 0.4, zf], facing: '+z', frame: trim, bars: [1, 4], border: 0.05 }));
    b.window(1.9, 0.45, { at: [dx, fl + 2.25, zf], facing: '+z', frame: trim, bars: [5, 1], border: 0.05 });
    // the small porch on square columns, with a flat roof and an entablature
    const pz = zf + 0.85;
    b.box(2.7, fl, 1.7, P.fieldstone, { at: [dx, 0, pz] });
    b.box(2.8, 0.08, 1.8, tint(P.oakSilver, 0.05), { at: [dx, fl, pz] });
    b.stairs(1.6, fl, 0.8, 3, tint(P.oakSilver, 0.05), { at: [dx, 0, zf + 2.1] });
    b.sym((s) => b.box(0.28, 2.6, 0.28, trim, { at: [dx + s * 1.2, fl + 0.08, zf + 1.5] }));
    b.box(2.9, 0.5, 1.9, trim, { at: [dx, fl + 2.68, pz] });
    b.box(3.0, 0.1, 2.0, tint(trim, -0.06), { at: [dx, fl + 3.18, pz] });

    // sides: three windows on each floor; the back: two and two
    for (const sx of [1, -1]) {
      for (const z of [zc + 3.0, zc, zc - 3.0]) {
        sash(b, 0.95, 1.85, [sx * (W / 2), fl + 0.55, z], xFace(sx), '6/6', sh);
        sash(b, 0.95, 1.65, [sx * (W / 2), f2 + 0.45, z], xFace(sx), '6/6', { frame: trim, sill: trim });
      }
    }
    for (const x of [-1.8, 1.8]) {
      sash(b, 0.95, 1.85, [x, fl + 0.55, zb], '-z', '6/6', { frame: trim, sill: trim });
      sash(b, 0.95, 1.65, [x, f2 + 0.45, zb], '-z', '6/6', { frame: trim, sill: trim });
    }

    // the kitchen wing behind, a storey and a half
    const kw = 4.8;
    const kd = 3.2;
    const kx = m * (W / 2 - kw / 2);
    const kz = zb - kd / 2;
    b.box(kw, fl, kd, P.fieldstone, { at: [kx, 0, kz] });
    b.box(kw - 0.1, 3.4, kd, wall, { at: [kx, fl, kz] });
    if (!brickHouse) courses(b, kw - 0.1, 3.3, [kx, fl, zb - kd], '-z', tint(wall, -0.06), 0.42);
    pitched(b, kw - 0.1, kd, 1.5, roof, { at: [kx, fl + 3.4, kz], overhang: 0.3, ends: 0.25, wall, thick: 0.1 });
    b.chimney(0.7, 2.2, 0.7, P.brickRed, { at: [kx - m * 1.6, fl + 3.4, kz] });
    b.panel(0.9, 2.05, door, { at: [kx + m * 1.2, fl, zb - kd], facing: '-z', depth: 0.06 });
    sash(b, 0.85, 1.4, [kx - m * 0.6, fl + 0.9, zb - kd], '-z', '6/6', { frame: trim, sill: trim });

    // the yard: a picket fence to the street, a privy, a garden and a tree
    picket(b, -7.4, 9.4, dx - 0.8, 9.4, 1.0, P.white, 0.3);
    picket(b, dx + 0.8, 9.4, 7.4, 9.4, 1.0, P.white, 0.3);
    b.box(1.1, 2.1, 1.1, tint(P.oakSilver, -0.05), { at: [-m * 5.8, 0, -8.8] });
    b.shed(1.3, 1.3, 0.3, roof, { at: [-m * 5.8, 2.1, -8.8], high: '-z' });
    b.panel(0.6, 1.8, tint(P.oakSilver, -0.18), { at: [-m * 5.8, 0, -8.25], facing: '+z' });
    garden(b, -m * 5.6, -4.0, 2.8, 4.0, { rows: 4 });
    shadeTree(b, b.range(6.4, 7.0), { at: [m * 5.5, 0, -7.4], kind: 'round' });
    shadeTree(b, b.range(1.2, 1.6), { at: [m * 3.4, 0, 5.0], kind: 'bush', color: P.hedge });
  },
};
