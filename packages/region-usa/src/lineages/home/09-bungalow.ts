import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { shadeTree } from '../../thin';
import { alleyGarage, courses, garageSide, modelT, pave, pitched, sash, shrub, xFace } from './shared';

export const bungalow: BuildingDef = {
  id: 'bungalow',
  name: 'Craftsman bungalow',
  style: 'Arts and Crafts (Craftsman)',
  date: 'c. 1921',
  summary:
    'The bungalow came from California, where builders made a cheap, cosy type out of the Arts and Crafts movement and Gustav Stickley\'s magazine The Craftsman, and plan books and mail-order firms brought it east. ' +
    'It is a storey and a half under one broad, low roof that runs on down over the front porch, with a wide dormer to light the bedrooms upstairs. ' +
    'Everything shows how it is made: rafter ends left bare under the eaves, brackets propping the gables, tapered posts standing on brick piers. ' +
    'Inside, the rooms open into one another; there is no parlour kept for best. It was built in great numbers until the Depression stopped building almost altogether.',
  materials: ['cedar shingles', 'brick piers and chimney', 'timber frame', 'asphalt or wood shingle roof', 'grouped sash windows'],
  influences: ['houses-by-mail'],
  lookFor: [
    { label: 'Sweeping roof over the porch', note: 'One low roof covers the house and the porch together, its eaves coming down to the porch beam.', at: [2.6, 4.6, 5.6] },
    { label: 'Tapered posts on brick piers', note: 'Short, thick wooden posts that narrow towards the top, standing on piers of brick: solid and handmade looking.', at: [-4.7, 2.4, 6.3] },
    { label: 'Exposed rafter ends', note: 'The ends of the roof rafters are left showing under the eaves instead of being boxed in.', at: [0.0, 3.3, -4.3] },
    { label: 'Wide dormer', note: 'A broad shed dormer with a band of windows makes the attic into bedrooms.', at: [0, 5.6, 4.0] },
    { label: 'Grouped windows', note: 'Windows set side by side in threes, their upper sashes divided into upright panes, a Craftsman habit.', at: [-2.7, 1.9, 4.05] },
  ],
  build(b) {
    const gs = garageSide(b);
    const m = b.variant === 0 ? 1 : b.chance(0.5) ? 1 : -1; // the door and chimney sides
    const wall = tint(b.pick([tint(P.cedarShake, 0.06), mix(P.leaf, P.oakDark, 0.45), P.clapboardBuff, mix(P.cedarShake, P.clapboardGrey, 0.5), P.stucco]), b.range(-0.03, 0.02));
    const trim = b.pick([P.cream, tint(P.oakDark, 0.05), mix(P.doorGreen, P.cream, 0.3)]);
    const roof = tint(b.pick([mix(P.tileRed, P.asphaltShingle, 0.45), tint(P.asphaltShingle, 0.12), mix(P.leafDark, P.asphaltShingle, 0.5), P.cedarShake]), b.range(0.0, 0.04));
    const brick = tint(b.pick([P.brickRed, P.brickDark, P.brickOrange]), b.range(-0.03, 0.02));
    const door = b.pick([P.oak, P.oakDark, tint(P.oak, 0.06)]);

    const W = 10.0;
    const zf = 4.0;
    const zb = -3.6;
    const D = zf - zb;
    const zc = (zf + zb) / 2;
    const pd = 2.6;
    const fl = 0.6;
    const eaves = 3.3;
    const zr = (zf + pd + zb) / 2; // the ridge, over porch and house together
    const span = zf + pd - zb;
    const rise = 3.0;

    // the lot
    b.box(15.6, 0.02, 19.6, P.grass, { at: [0, 0, 0], jitter: false });
    pave(b, 1.2, 2.6, P.concrete, [m * 2.6, 0, 8.6]);

    // the body, low on a brick foundation, shingled
    b.box(W + 0.1, fl, D + 0.1, brick, { at: [0, 0, zc] });
    b.box(W, eaves - fl, D, wall, { at: [0, fl, zc] });
    courses(b, W, eaves - fl - 0.1, [0, fl, zf], '+z', tint(wall, -0.08), 0.26);
    courses(b, W, eaves - fl - 0.1, [0, fl, zb], '-z', tint(wall, -0.08), 0.26);
    courses(b, D, eaves - fl - 0.1, [W / 2, fl, zc], '+x', tint(wall, -0.08), 0.26);
    courses(b, D, eaves - fl - 0.1, [-W / 2, fl, zc], '-x', tint(wall, -0.08), 0.26);
    // the gable ends rise above, with a vent and three knee braces under each verge
    pitched(b, W, span, rise, roof, { at: [0, eaves, zr], overhang: 0.75, ends: 0.7, wall, thick: 0.12, courses: 7, ridgeCap: tint(roof, -0.08) });
    for (const s of [1, -1]) {
      const x = s * (W / 2);
      b.panel(1.2, 0.7, trim, { at: [x, eaves + 1.2, zr], facing: xFace(s), depth: 0.05 });
      for (let i = 1; i < 4; i++) b.panel(1.0, 0.05, tint(trim, -0.2), { at: [x, eaves + 1.2 + i * 0.16, zr], facing: xFace(s), depth: 0.07 });
      for (const dz of [-3.4, 0, 3.4]) {
        const yv = eaves + rise * (1 - Math.abs(dz) / (span / 2)) - 0.2;
        b.beam([x, yv - 0.9, zr + dz], [x + s * 0.65, yv, zr + dz], 0.12, 0.12, trim);
        b.box(0.7, 0.14, 0.14, trim, { at: [x + s * 0.3, yv - 0.05, zr + dz] });
      }
    }
    // exposed rafter ends along both eaves
    for (let i = 0; i < 18; i++) {
      const x = -W / 2 - 0.5 + (i * (W + 1.0)) / 17;
      b.box(0.08, 0.14, 0.75, trim, { at: [x, eaves - 0.36, zf + pd + 0.38], jitter: false });
      b.box(0.08, 0.14, 0.75, trim, { at: [x, eaves - 0.36, zb - 0.38], jitter: false });
    }
    // the wide shed dormer on the front slope, a band of windows
    const dw = 5.0;
    const dzF = zr + 2.4;
    const dyB = eaves + rise * (1 - 2.4 / (span / 2)) - 0.05;
    const dh = 1.25;
    b.box(dw, dh, 2.4, wall, { at: [0, dyB, dzF - 1.2] });
    courses(b, dw, dh - 0.1, [0, dyB, dzF], '+z', tint(wall, -0.08), 0.26);
    b.shed(dw + 0.5, 2.8, 0.25, roof, { at: [0, dyB + dh, dzF - 1.1], high: '-z' });
    for (let i = 0; i < 9; i++) b.box(0.07, 0.12, 0.35, trim, { at: [-dw / 2 + 0.1 + (i * (dw - 0.2)) / 8, dyB + dh - 0.1, dzF + 0.2], jitter: false });
    for (const x of [-1.4, 0, 1.4]) sash(b, 1.2, 0.85, [x, dyB + 0.18, dzF], '+z', '3/1', { frame: trim, border: 0.07 });
    // the chimney, outside on a gable end, tapering
    const cx = -m * (W / 2 + 0.35);
    b.box(1.5, 2.0, 0.9, brick, { at: [cx, 0, zc - 0.8] });
    b.box(1.1, 3.2, 0.7, brick, { at: [cx, 2.0, zc - 0.8] });
    b.chimney(0.75, 2.2, 0.6, brick, { at: [cx, 5.2, zc - 0.8] });

    // front: the door, grouped windows either side
    const dx = m * 2.6;
    const g = { frame: trim, sill: trim, lintel: trim };
    b.panel(1.2, 2.45, trim, { at: [dx, fl, zf], facing: '+z', depth: 0.05 });
    b.panel(0.95, 2.1, door, { at: [dx, fl, zf], facing: '+z', depth: 0.08 });
    for (let i = 0; i < 3; i++) b.panel(0.2, 0.3, P.windowDark, { at: [dx - 0.28 + i * 0.28, fl + 1.55, zf], facing: '+z', depth: 0.1 });
    for (const k of [-1, 0, 1]) sash(b, 0.9, 1.6, [-m * 2.7 + k * 0.95, fl + 0.7, zf], '+z', '3/1', g);
    sash(b, 0.8, 1.4, [m * 0.9, fl + 0.9, zf], '+z', '3/1', g);
    // the porch under the main roof: brick piers, tapered posts, a solid rail
    b.box(W + 0.2, fl, pd, brick, { at: [0, 0, zf + pd / 2] });
    b.box(W + 0.3, 0.08, pd + 0.1, tint(P.concrete, 0.02), { at: [0, fl, zf + pd / 2] });
    b.stairs(1.6, fl, 0.9, 3, P.concrete, { at: [dx, 0, zf + pd + 0.45] });
    const pz = zf + pd - 0.35;
    for (const x of [-W / 2 + 0.35, -W / 2 + 3.5, W / 2 - 3.5, W / 2 - 0.35]) {
      if (Math.abs(x - dx) < 0.9) continue;
      b.box(0.7, 1.0, 0.7, brick, { at: [x, fl, pz] });
      b.box(0.8, 0.1, 0.8, P.concrete, { at: [x, fl + 1.0, pz] });
      b.cyl(0.32, eaves - fl - 1.1 - 0.3, trim, { at: [x, fl + 1.1, pz], rTop: 0.2, segs: 4, rotY: Math.PI / 4 });
    }
    for (const [x0, x1] of [[-W / 2 + 0.7, -W / 2 + 3.15], [W / 2 - 3.15, W / 2 - 0.7], [-W / 2 + 3.85, dx - 0.9], [dx + 0.9, W / 2 - 3.85]] as [number, number][]) {
      if (x1 - x0 < 0.4) continue;
      b.box(x1 - x0, 0.85, 0.25, brick, { at: [(x0 + x1) / 2, fl, pz] });
      b.box(x1 - x0, 0.08, 0.35, P.concrete, { at: [(x0 + x1) / 2, fl + 0.85, pz] });
    }
    b.box(W + 0.2, 0.32, 0.3, trim, { at: [0, eaves - 0.32, pz] });

    // sides and back
    for (const s of [1, -1]) {
      const x = s * (W / 2);
      sash(b, 0.9, 1.5, [x, fl + 0.8, zc + 1.8], xFace(s), '3/1', g);
      if (s === m) {
        sash(b, 0.9, 1.5, [x, fl + 0.8, zc - 1.0], xFace(s), '3/1', g);
        sash(b, 0.9, 1.5, [x, fl + 0.8, zc - 2.1], xFace(s), '3/1', g);
      }
      sash(b, 0.8, 1.1, [x, eaves + 0.25, zr - 1.3], xFace(s), '3/1', { frame: trim, border: 0.07 });
    }
    for (const k of [-1, 0]) sash(b, 0.9, 1.4, [-m * 2.4 + k * 0.95, fl + 0.9, zb], '-z', '3/1', g);
    sash(b, 0.8, 1.0, [m * 0.6, fl + 1.3, zb], '-z', '3/1', g);
    b.panel(0.9, 2.1, door, { at: [m * 2.8, fl, zb], facing: '-z', depth: 0.06 });
    b.stairs(1.2, fl, 0.8, 3, P.concrete, { at: [m * 2.8, 0, zb - 0.4], rotY: Math.PI });

    // planting, the garage kept from before, and the car
    for (const x of [-4.2, -3.0, -1.8, 4.2]) shrub(b, [x * m, 0, zf + pd + 0.5], 0.4);
    shadeTree(b, b.range(6.4, 7.0), { at: [-gs * 5.4, 0, -6.6], kind: 'round' });
    alleyGarage(b, tint(wall, -0.04), roof, tint(trim, -0.05));
    modelT(b, [gs * 1.9, 0, -7.6], Math.PI);
    pave(b, 2.0, 4.4, P.gravel, [gs * 1.9, 0, -7.6]);
  },
};
