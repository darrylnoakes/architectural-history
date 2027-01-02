import { P, car, mix, spread, tint, type BuildingDef, type Facing } from '@ah/kit';
import { flatWindow } from '../../detail';

export const eightiesEstateHouse: BuildingDef = {
  id: 'eighties-estate-house',
  name: 'Detached estate house',
  style: 'Neo-vernacular',
  date: 'c. 1982',
  summary:
    'From the late 1970s the big volume builders covered the edges of towns with estates of detached houses on winding cul-de-sacs. ' +
    'After the tower blocks and flat roofs of the 1960s, buyers and planners alike wanted houses that looked traditional, and the ' +
    'Essex Design Guide of 1973 showed councils how to ask for them: steep pitched roofs, brick, render, weatherboarding and small windows, after ' +
    'the old cottages of the county. Behind the cottage dress is a standard plan repeated across the estate, with the garage built into ' +
    'the house, an open lawn in front and a drive of concrete blocks. The shared, unfenced landscape of the 1960s has shrunk to the front ' +
    'lawn, and the back garden is fenced in.',
  materials: ['facing brick', 'clay tile-hanging', 'concrete interlocking tiles', 'stained softwood windows', 'concrete block paving'],
  lookFor: [
    {
      label: 'Front gable',
      note: 'The wing with the garage comes forward under its own gable, its upper storey hung with tiles or dressed in mock timbering like an old cottage.',
      at: [2.8, 5.7, 3.32],
    },
    {
      label: 'Integral garage',
      note: 'The garage is built into the house, closed by a steel up-and-over door that swings up and slides in under its ceiling.',
      at: [2.8, 1.0, 3.32],
    },
    {
      label: 'Small-paned windows',
      note: 'Windows divided into small panes to look cottage-like; by the 1980s many were double glazed, with the bars between or on the glass.',
      at: [-3.2, 1.5, 1.92],
    },
    {
      label: 'Porch on posts',
      note: 'A little tiled canopy on two timber posts shelters the front door: the porch reduced to a sign of welcome.',
      at: [0.1, 2.75, 3.15],
    },
    {
      label: 'Block-paved drive',
      note: 'Small concrete blocks laid in a pattern on sand, new for drives in these years; the front lawn has no fence or wall at all.',
      at: [1.55, 0.1, 6.0],
    },
  ],
  build(b) {
    const xm0 = -5.8;
    const xm1 = 5.0;
    const Wm = xm1 - xm0;
    const cxm = (xm0 + xm1) / 2;
    const D = 7.2;
    const zf = 1.8;
    const zb = zf - D;
    const zc = zf - D / 2;
    const g1 = 2.5;
    const He = 5.0;
    const k = 0.75; // roof slope, about 37 degrees
    const rise = (D / 2) * k;
    const brick = b.pick([P.brickOrange, mix(P.brickRed, P.brickBuff, 0.4), mix(P.brickOrange, P.brickBuff, 0.3)]);
    const tile = b.pick([P.tileBrown, tint(P.tileBrown, -0.06), mix(P.tileBrown, P.slate, 0.3)]);
    const hang = b.pick([mix(P.tileRed, P.tileBrown, 0.45), mix(P.tileRed, P.tileBrown, 0.7), P.tileBrown]);
    const timbered = b.variant > 0 && b.chance(0.4);
    const frame = b.pick([P.oakDark, P.oakDark, P.white]);
    const doorCol = b.pick([P.oak, P.oakDark, P.white]);
    const garageCol = b.pick([P.white, P.oakDark, P.doorGreen, P.cream]);
    const glass = P.windowDark;
    const lintel = tint(brick, -0.1);

    /** A small-paned window with a soldier course of brick over it. */
    const win = (x: number, y: number, w: number, h: number, z: number, facing: Facing, bars: [number, number], head = true) => {
      flatWindow(b, w, h, { at: [x, y, z], facing, frame, glass, bars, border: 0.07 });
      if (head) b.panel(w + 0.2, 0.22, lintel, { at: [x, y + h, z], facing, depth: 0.03 });
    };

    // the main block under one pitched roof
    b.box(Wm, He, D, brick, { at: [cxm, 0, zc] });
    b.gable(Wm, D, rise, tile, { at: [cxm, He, zc], overhang: 0.3, thick: 0.14, wall: brick });
    b.box(Wm + 0.6, 0.2, 0.04, P.white, { at: [cxm, He - 0.42, zf + 0.3] });
    b.box(Wm + 0.6, 0.2, 0.04, P.white, { at: [cxm, He - 0.42, zb - 0.3] });
    if (b.variant === 0 || b.chance(0.6)) b.chimney(0.55, 1.5, 0.75, brick, { at: [xm0 + 0.9, He + 2.0, zc], pots: 1 });

    // the garage wing, brought forward under its own gable
    const wx = 2.8;
    const ww = 3.4;
    const pd = 1.4;
    const zw = zf + pd;
    const wr = (ww / 2) * k;
    const wd = pd + (wr / k) + 0.1;
    b.box(ww, He, pd, brick, { at: [wx, 0, zf + pd / 2] });
    const upper = timbered ? P.whiteRender : hang;
    b.gable(ww, wd, wr, tile, { at: [wx, He, zw - wd / 2], ridge: 'z', overhang: 0.25, thick: 0.14, wall: upper });
    // white bargeboards on the verges
    b.sym((s) => b.beam([wx + s * (ww / 2 + 0.3), He - 0.25, zw + 0.27], [wx, He + wr + 0.05, zw + 0.27], 0.06, 0.24, P.white));
    // the upper storey of the wing, tile-hung or mock-timbered on its three faces
    const uh = He - g1 - 0.1;
    b.panel(ww, uh, upper, { at: [wx, g1 + 0.1, zw], facing: '+z', depth: 0.05 });
    b.sym((s) => b.panel(pd, uh, upper, { at: [wx + s * (ww / 2), g1 + 0.1, zf + pd / 2], facing: s > 0 ? '+x' : '-x', depth: 0.05 }));
    if (!timbered) {
      for (let y = g1 + 0.24; y < He - 0.05; y += 0.13) {
        b.panel(ww, 0.025, tint(hang, -0.08), { at: [wx, y, zw + 0.05], facing: '+z', depth: 0.02 });
        b.sym((s) => b.panel(pd, 0.025, tint(hang, -0.08), { at: [wx + s * (ww / 2 + 0.05), y, zf + pd / 2], facing: s > 0 ? '+x' : '-x', depth: 0.02 }));
      }
      for (let y = He + 0.1; y < He + wr - 0.15; y += 0.13) {
        const w = ww * (1 - (y - He) / wr);
        b.panel(w, 0.025, tint(hang, -0.08), { at: [wx, y, zw], facing: '+z', depth: 0.02 });
      }
    } else {
      for (const x of spread(6, -ww / 2 + 0.15, ww / 2 - 0.15)) {
        if (Math.abs(x) < 0.9) continue;
        b.panel(0.12, uh, P.timberBlack, { at: [wx + x, g1 + 0.1, zw + 0.05], facing: '+z', depth: 0.03 });
      }
      b.panel(ww, 0.14, P.timberBlack, { at: [wx, g1 + 0.1, zw + 0.05], facing: '+z', depth: 0.03 });
      b.panel(0.12, wr - 0.1, P.timberBlack, { at: [wx, He, zw], facing: '+z', depth: 0.03 });
      b.panel(ww - 0.2, 0.12, P.timberBlack, { at: [wx, He, zw], facing: '+z', depth: 0.03 });
    }
    win(wx, g1 + 0.65, 1.5, 1.1, zw + 0.05, '+z', [3, 2], false);
    // the up-and-over garage door under a soldier-course lintel
    b.panel(2.3, 2.05, garageCol, { at: [wx, 0, zw], facing: '+z' });
    for (let y = 0.3; y < 2.0; y += 0.28) b.panel(2.2, 0.03, tint(garageCol, -0.12), { at: [wx, y, zw + 0.06], facing: '+z', depth: 0.02 });
    b.panel(2.6, 0.22, lintel, { at: [wx, 2.05, zw], facing: '+z', depth: 0.03 });

    // the front door under its porch on posts
    const dx = 0.1;
    b.panel(0.9, 2.05, doorCol, { at: [dx, 0.1, zf], facing: '+z' });
    flatWindow(b, 0.42, 0.5, { at: [dx, 1.35, zf + 0.06], facing: '+z', frame: doorCol, glass: tint(P.glass, -0.1), shape: 'round', border: 0.04 });
    b.box(1.5, 0.1, 1.2, P.concrete, { at: [dx, 0, zf + 0.6] });
    b.gable(1.7, 1.25, 0.6, tile, { at: [dx, 2.5, zf + 0.62], ridge: 'z', overhang: 0.1, thick: 0.1, wall: P.white });
    b.sym((s) => b.box(0.12, 2.5, 0.12, P.oakDark, { at: [dx + s * 0.75, 0, zf + 1.15] }));
    b.box(1.62, 0.14, 0.12, P.oakDark, { at: [dx, 2.38, zf + 1.15] });
    // a carriage lamp by the door
    b.box(0.05, 0.25, 0.12, P.castIron, { at: [dx - 0.75, 1.65, zf + 0.06] });
    b.box(0.16, 0.24, 0.16, P.windowLit, { at: [dx - 0.75, 1.75, zf + 0.2] });
    b.cone(0.13, 0.1, P.castIron, { at: [dx - 0.75, 1.99, zf + 0.2], segs: 4 });
    b.light([dx - 0.75, 0, zf + 1.0], 3.0);

    // front windows: the lounge below, two bedrooms and the landing above
    win(-3.2, 0.85, 2.4, 1.25, zf, '+z', [4, 2]);
    win(-1.3, 0.85, 0.9, 1.25, zf, '+z', [1, 2]);
    win(-4.1, g1 + 0.6, 1.2, 1.1, zf, '+z', [2, 2]);
    win(-1.6, g1 + 0.6, 1.2, 1.1, zf, '+z', [2, 2]);
    win(dx, g1 + 0.7, 0.6, 0.95, zf, '+z', [1, 2]);

    // back: sliding patio doors, kitchen window, garage side door, bedrooms above
    win(-3.4, 0.05, 2.4, 2.05, zb, '-z', [2, 1]);
    win(-0.4, 1.0, 1.4, 1.0, zb, '-z', [2, 2]);
    b.panel(0.85, 2.0, doorCol, { at: [3.9, 0.05, zb], facing: '-z' });
    for (const x of [-4.2, -1.2, 1.6, 3.9]) win(x, g1 + 0.6, x === 1.6 ? 0.7 : 1.2, x === 1.6 ? 0.8 : 1.1, zb, '-z', x === 1.6 ? [1, 2] : [2, 2]);
    // sides: a landing window on the left gable, a garage window on the right
    win(xm0, g1 + 0.7, 0.7, 0.95, zc + 0.6, '-x', [1, 2]);
    win(xm0, 1.0, 0.7, 1.0, zc - 1.6, '-x', [1, 2]);
    win(xm1, 1.0, 1.0, 0.8, zc - 1.0, '+x', [2, 1]);

    // block-paved drive and path, open-plan lawn, dwarf conifers, a flowering tree
    const fz = 8.9;
    const block = b.pick([mix(P.brickRed, P.paving, 0.35), mix(P.brickOrange, P.paving, 0.45)]);
    const dl = fz - zw;
    b.box(ww, 0.04, dl, block, { at: [wx, 0, zw + dl / 2], jitter: false });
    b.box(ww - 0.4, 0.045, dl - 0.2, tint(block, 0.03), { at: [wx, 0, zw + dl / 2], jitter: false });
    for (let z = zw + 0.45; z < fz - 0.2; z += 0.45) b.box(ww - 0.4, 0.05, 0.02, tint(block, -0.08), { at: [wx, 0, z], jitter: false });
    for (const x of spread(7, -ww / 2 + 0.45, ww / 2 - 0.45)) b.box(0.02, 0.05, dl - 0.2, tint(block, -0.08), { at: [wx + x, 0, zw + dl / 2], jitter: false });
    b.box(1.0, 0.04, zw - zf + 0.6, block, { at: [dx + 0.2, 0, zf + (zw - zf + 0.6) / 2], jitter: false });
    b.box(wx - ww / 2 - dx - 0.3, 0.04, 1.0, block, { at: [(dx + 0.3 + wx - ww / 2) / 2, 0, zw - 0.3], jitter: false });
    b.box(wx - ww / 2 + 6.9, 0.03, fz - zf, P.grass, { at: [(wx - ww / 2 - 6.9) / 2, 0, (fz + zf) / 2], jitter: false });
    b.box(2.6, 0.06, 0.9, P.soil, { at: [-3.4, 0, zf + 0.75], jitter: false });
    for (const x of [-4.3, -2.5]) b.tree(b.range(1.4, 1.9), { at: [x, 0, zf + 0.75], kind: 'conifer', color: P.leafDark });
    b.tree(1.0, { at: [-3.4, 0, zf + 0.8], kind: 'bush', color: P.hedge });
    b.tree(b.range(3.2, 4.0), { at: [-4.2, 0, 6.6], kind: 'round', color: b.pick([P.leaf, P.leafAutumn]) });
    car(b, 'modern', b.pick([P.cladRed, P.white, 0x9a8a5a, P.cladBlue]), [wx + 0.6, 0, 6.3], Math.PI);

    // back garden: lap-panel fence, patio, a rotary washing line
    const fence = tint(P.cedar, -0.05);
    const fenceRun = (x0: number, z0: number, x1: number, z1: number) => {
      const len = Math.hypot(x1 - x0, z1 - z0);
      b.group({ at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], rotY: Math.atan2(x1 - x0, z1 - z0) }, () => {
        b.box(0.05, 1.8, len, fence);
        for (const z of spread(Math.max(2, Math.round(len / 1.83) + 1), -len / 2, len / 2)) b.box(0.1, 1.85, 0.1, P.concrete, { at: [0, 0, z] });
      });
    };
    fenceRun(-6.8, zb + 1.0, -6.8, -8.8);
    fenceRun(-6.8, -8.8, 6.8, -8.8);
    fenceRun(6.8, zb + 1.0, 6.8, -8.8);
    fenceRun(xm1, zb + 1.0, 6.8, zb + 1.0);
    b.box(5.2, 0.08, 2.0, P.paving, { at: [-2.6, 0, zb - 1.0], jitter: false });
    b.group({ at: [2.4, 0, -7.2] }, () => {
      b.cyl(0.03, 1.9, P.aluminium, { segs: 5 });
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + 0.4;
        b.beam([0, 1.55, 0], [Math.cos(a) * 1.2, 1.8, Math.sin(a) * 1.2], 0.025, 0.025, P.aluminium);
      }
    });
    b.tree(b.range(3.5, 4.5), { at: [-5.0, 0, -7.1] });
  },
};
