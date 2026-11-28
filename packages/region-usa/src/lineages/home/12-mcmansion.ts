import { P, car, tint, type BuildingDef } from '@ah/kit';
import { courses, pave, pitched, sash, shrub, xFace, youngTree } from './shared';

export const mcmansion: BuildingDef = {
  id: 'mcmansion',
  name: 'Builder\'s colonial',
  style: 'Neo-colonial (late twentieth century)',
  date: 'c. 1998',
  summary:
    'In the boom of the 1990s developers turned the last farms at the edge of the county into cul-de-sacs of large houses for commuters. ' +
    'Families were smaller than ever, but the house is twice the size of the split-level: a two-storey hall behind an arched window, a roof broken into a cluster of gables and hips, a three-car garage pushed forward to face the street. ' +
    'It borrows the "colonial" look of the old stone houses, but only on the front: a veneer of cast stone on the street face, vinyl siding on the sides and back, which have few windows because nobody sees them, and window grilles snapped in to imitate small panes. Critics called such houses McMansions.',
  materials: ['timber frame and plywood sheathing', 'cast-stone veneer', 'vinyl siding', 'asphalt shingles', 'vinyl windows with snap-in grilles'],
  lookFor: [
    { label: 'Three-car garage', note: 'The garage is the biggest thing on the front of the house: three doors facing the street.', at: [3.3, 1.4, 4.3] },
    { label: 'Two-storey entrance', note: 'The front door and a tall arched window above it open into a hall two storeys high.', at: [-3.8, 5.0, 3.2] },
    { label: 'Many gables', note: 'The roof is broken into gables and hips of different sizes to make the house look grander from the street.', at: [-3.8, 8.6, 1.5] },
    { label: 'Stone veneer front', note: 'Thin cast stone stuck to the front wall only; round the corner the walls are plain vinyl siding.', at: [-6.4, 2.0, 2.7] },
    { label: 'Blank side wall', note: 'The sides, seen only by the neighbours, have hardly any windows.', at: [-7.65, 3.6, -2.4] },
  ],
  build(b) {
    const m = b.variant === 0 ? 1 : b.chance(0.5) ? 1 : -1; // the garage side
    const stone = tint(b.pick([tint(P.fieldstone, -0.06), P.fieldstoneWarm, tint(P.sandstone, -0.02), tint(P.brownstone, 0.12)]), b.range(-0.03, 0.02));
    const vinyl = tint(b.pick([P.vinylSiding, 0xd8d4c4, 0xc9cfc8, 0xe6dcc4, 0xd2c6ae]), b.range(-0.02, 0.01));
    const trim = P.white;
    const roof = tint(b.pick([P.asphaltShingle, tint(P.asphaltShingle, -0.06), tint(P.cedarShake, -0.08)]), b.range(-0.02, 0.02));
    const shut = b.pick([P.doorBlack, P.shutterGreen, tint(P.doorRed, -0.1), tint(P.doorBlue, -0.08)]);
    const door = b.pick([P.doorRed, P.oak, P.doorBlack, P.doorGreen]);
    const g = { frame: trim, sill: trim };
    const gs = { frame: trim, shutters: 'louvre' as const, shutterColor: shut };

    // the main block, two tall storeys
    const xa = -m * 7.6;
    const xb = -m * 1.0;
    const x0 = (xa + xb) / 2 + m * 1.2; // centre of the main block, which runs on behind the garage
    const W = 9.0;
    const zf = 2.6;
    const zb = -6.8;
    const D = zf - zb;
    const zc = (zf + zb) / 2;
    const fl = 0.4;
    const f2 = 3.4;
    const eaves = 6.4;
    // the garage wing, pushed forward of the house
    const gw = 8.6;
    const gx = m * (7.6 - gw / 2);
    const gz0 = 4.2;
    const gz1 = -3.4;
    const gh = 3.0;

    // the lot: a big asphalt drive, a walk, lawn
    b.box(15.9, 0.02, 19.9, P.grass, { at: [0, 0, 0], jitter: false });
    pave(b, gw, 10 - gz0 - 0.1, P.tarmac, [gx, 0, (10 + gz0) / 2]);
    pave(b, 1.3, 6.6, P.paving, [-m * 3.8, 0, 6.5]);

    // main block: vinyl siding all round, stone veneer over the front
    b.box(W, fl, D, P.concrete, { at: [x0, 0, zc] });
    b.box(W, eaves - fl, D, vinyl, { at: [x0, fl, zc] });
    courses(b, D, eaves - fl - 0.2, [x0 - m * W / 2, fl, zc], xFace(-m), tint(vinyl, -0.06), 0.25);
    courses(b, W, eaves - fl - 0.2, [x0, fl, zb], '-z', tint(vinyl, -0.06), 0.25);
    b.box(Math.abs(xb - xa), eaves - 0.05, 0.12, stone, { at: [(xa + xb) / 2, 0, zf + 0.06] });
    for (let i = 0; i < 18; i++) b.panel(b.range(0.3, 0.55), b.range(0.18, 0.3), tint(stone, b.range(-0.08, 0.06)), { at: [b.range(Math.min(xa, xb) + 0.4, Math.max(xa, xb) - 0.4), b.range(0.3, eaves - 0.5), zf + 0.12], facing: '+z', depth: 0.02 });
    b.box(W + 0.3, 0.25, D + 0.3, trim, { at: [x0, eaves - 0.25, zc] });
    b.hip(W + 0.7, D + 0.7, 3.6, roof, { at: [x0, eaves, zc] });

    // the two-storey entrance bay with its gable and arched window
    const ex = -m * 3.8;
    const ew = 3.0;
    const ez = zf + 0.5;
    b.box(ew, eaves, 0.6, stone, { at: [ex, 0, zf + 0.2] });
    pitched(b, ew + 0.2, 4.4, 2.4, roof, { at: [ex, eaves, ez - 2.2], ridge: 'z', overhang: 0.25, ends: 0.2, wall: stone, thick: 0.1 });
    b.box(ew + 0.5, 0.2, 0.3, trim, { at: [ex, eaves - 0.1, ez + 0.05] });
    b.panel(1.9, 2.8, trim, { at: [ex, fl, ez], facing: '+z', depth: 0.05 });
    b.panel(1.0, 2.2, door, { at: [ex, fl, ez], facing: '+z', depth: 0.08 });
    b.sym((s) => b.panel(0.3, 1.9, P.glassDark, { at: [ex + s * 0.72, fl + 0.2, ez], facing: '+z', depth: 0.08, mat: 'glass' }));
    b.window(1.7, 0.55, { at: [ex, fl + 2.25, ez], facing: '+z', frame: trim, shape: 'round', bars: [4, 1], border: 0.05 });
    b.window(1.5, 2.7, { at: [ex, f2 + 0.1, ez], facing: '+z', frame: trim, shape: 'round', bars: [3, 4], border: 0.08, mat: 'glass', glass: P.glassDark });
    b.box(2.6, fl, 1.6, P.paving, { at: [ex, 0, ez + 0.8] });
    // a smaller gable on the far side of the front, and windows with shutters
    const fx = -m * 6.3;
    pitched(b, 2.6, 3.6, 1.6, roof, { at: [fx, eaves, zf + 0.12 - 1.8], ridge: 'z', overhang: 0.25, ends: 0.25, wall: stone, thick: 0.1 });
    sash(b, 1.0, 1.9, [fx, fl + 0.65, zf + 0.12], '+z', '6/6', gs);
    sash(b, 1.0, 1.7, [fx, f2 + 0.5, zf + 0.12], '+z', '6/6', gs);
    sash(b, 0.75, 1.7, [-m * 1.65, f2 + 0.5, zf + 0.12], '+z', '6/6', g);
    sash(b, 0.7, 0.8, [fx, eaves + 0.35, zf + 0.12], '+z', '1/1', { frame: trim });
    // the sides and back: few windows; a family room bumped out at the back
    sash(b, 0.9, 1.4, [x0 - m * W / 2, f2 + 0.6, zc + 1.0], xFace(-m), '6/6', g);
    for (const x of [x0 - m * 3.0, x0 + m * 2.6]) sash(b, 1.0, 1.6, [x, f2 + 0.6, zb], '-z', '6/6', g);
    const rx = x0 - m * 0.4;
    b.box(5.6, 3.0, 2.6, vinyl, { at: [rx, 0, zb - 1.3] });
    b.hip(6.1, 3.1, 1.2, roof, { at: [rx, 3.0, zb - 1.3], ridge: 2.0 });
    b.panel(2.0, 2.1, trim, { at: [rx, fl, zb - 2.6], facing: '-z', depth: 0.05 });
    b.sym((s) => b.panel(0.92, 2.0, P.glassDark, { at: [rx + s * 0.48, fl + 0.05, zb - 2.6], facing: '-z', depth: 0.08, mat: 'glass' }));
    for (const s of [1, -1]) sash(b, 1.0, 1.6, [rx + s * 2.1, fl + 0.6, zb - 2.6], '-z', '6/6', g);
    pave(b, 2.6, 0.5, P.paving, [rx, 0, -9.65]);

    // the garage wing: stone wainscot and gable front, vinyl sides, a bonus room in the roof
    b.box(gw, fl, gz0 - gz1, P.concrete, { at: [gx, 0, (gz0 + gz1) / 2] });
    b.box(gw, gh, gz0 - gz1, vinyl, { at: [gx, 0, (gz0 + gz1) / 2] });
    courses(b, gz0 - gz1, gh - 0.1, [gx + m * gw / 2, 0, (gz0 + gz1) / 2], xFace(m), tint(vinyl, -0.06), 0.25);
    b.box(gw, gh, 0.1, stone, { at: [gx, 0, gz0 + 0.05] });
    pitched(b, gw, gz0 - gz1, 2.9, roof, { at: [gx, gh, (gz0 + gz1) / 2], ridge: 'z', overhang: 0.3, ends: 0.3, wall: vinyl, thick: 0.1 });
    b.box(gw + 0.4, 0.2, 0.25, trim, { at: [gx, gh - 0.1, gz0 + 0.12] });
    sash(b, 1.1, 1.1, [gx, gh + 0.5, gz0], '+z', '6/6', { frame: trim });
    for (const k of [-1, 0, 1]) {
      const dx = gx + k * 2.85;
      b.panel(2.5, 2.25, P.white, { at: [dx, 0, gz0 + 0.1], facing: '+z', depth: 0.06 });
      for (let i = 1; i < 4; i++) b.panel(2.5, 0.04, tint(P.white, -0.1), { at: [dx, i * 0.56, gz0 + 0.1], facing: '+z', depth: 0.08 });
      for (const j of [-0.6, 0.6]) b.panel(0.5, 0.25, P.glassDark, { at: [dx + j, 1.8, gz0 + 0.1], facing: '+z', depth: 0.08 });
      b.box(0.15, 0.25, 0.1, P.castIron, { at: [dx - 1.35, 2.3, gz0 + 0.15] });
    }

    // landscaping: mulch beds with shrubs, a young ornamental tree, two cars
    const bedX = (xa + xb) / 2;
    b.box(Math.abs(xb - xa) - 0.6, 0.06, 1.3, tint(P.soil, 0.05), { at: [bedX, 0, zf + 0.85], jitter: false });
    for (const x of [-7.0, -6.0, -5.4, -2.2, -1.6]) shrub(b, [m * x, 0.05, zf + 0.85], 0.38, b.chance(0.5) ? P.hedge : P.leafDark);
    youngTree(b, [-m * 5.2, 0, 7.4], 3.2, tint(P.leafAutumn, -0.1));
    car(b, 'modern', b.pick([0x8a9aa8, 0x2a3a5a, 0xe8e6e0, 0x5a1f22, 0x1d1f22]), [gx - m * 2.85, 0, 7.4], 0);
    car(b, 'modern', b.pick([0xc8c8c0, 0x3a4a3a, 0x7a2a22, 0x22262c]), [gx + m * 0.1, 0, 7.8], 0.05);
  },
};
