import { P, tint, type BuildingDef } from '@ah/kit';
import { shadeTree } from '../../thin';
import { pave, pitched, sash } from './shared';

export const federalRowHouse: BuildingDef = {
  id: 'federal-row-house',
  name: 'Federal row house',
  style: 'Federal',
  date: 'c. 1805',
  summary:
    'As the town filled up, builders bought a lot on the main streets and put up a row of brick houses sharing their side walls, the Philadelphia way of building a town. ' +
    'Each house is only one room wide and two deep, two storeys and an attic lit by a dormer, with a narrower back building for the kitchen. ' +
    'The Federal taste of the new republic, learned from British pattern books, shows in the light details: a fanlight over the door, flat marble lintels, white marble steps scrubbed by the household, and six-over-six sashes with larger panes than before. ' +
    'The family lives in the middle house, with the bright door.',
  materials: ['red brick laid in Flemish bond', 'white marble steps, sills and lintels', 'wood shingles', 'painted pine sashes and shutters'],
  modelledOn:
    'The rows of Society Hill and Elfreth\'s Alley in Philadelphia, built from the 1720s to the 1830s and copied in the county towns. The model is a generic row, not a particular one.',
  influences: ['adam-style', 'penn-grid'],
  lookFor: [
    { label: 'Fanlight', note: 'A half-round window over the door lights the narrow hall; its fan of glazing bars is the mark of the Federal style.', at: [-1.15, 3.55, 7.5] },
    { label: 'Marble steps', note: 'White marble from quarries near Philadelphia; scrubbing the steps every morning was a famous habit of Philadelphia and Baltimore.', at: [-1.15, 0.6, 8.0] },
    { label: 'Six-over-six sash', note: 'Glass now came in larger sheets, so each sash has six panes instead of twelve.', at: [1.15, 5.0, 7.45] },
    { label: 'Shutters', note: 'Solid panelled shutters on the ground floor for safety at night, louvred ones above to let air in on hot nights.', at: [2.0, 2.0, 7.45] },
    { label: 'Alley door', note: 'A narrow door at the party wall opens on a covered passage through to the yards behind, so coal, wood and the privy cart need not go through the house.', at: [2.6, 1.6, 7.45] },
  ],
  build(b) {
    const brick = tint(b.pick([P.brickRed, tint(P.brickRed, -0.03), tint(P.brickOrange, -0.06)]), b.range(-0.03, 0.02));
    const marble = P.marble;
    const shingle = tint(b.pick([P.cedarShake, tint(P.cedarShake, -0.08), P.cedarShake, P.slate]), b.range(-0.03, 0.02));
    const trim = b.pick([P.white, P.cream]);
    const shut = b.pick([P.shutterGreen, tint(P.shutterGreen, -0.04), P.doorBlack, tint(P.doorGreen, -0.05)]);
    const ours = b.pick([P.postRed, P.doorYellow, tint(P.doorBlue, 0.12), P.cladGreen]);

    const n = 3;
    const hw = 5.2;
    const W = n * hw;
    const zf = 7.4;
    const D = 9.0;
    const zb = zf - D;
    const zc = (zf + zb) / 2;
    const fl = 0.75; // the floor over the cellar, up the marble steps
    const f2 = 3.95;
    const eaves = 7.2;

    // the brick sidewalk in front, the yards behind
    pave(b, W + 0.4, 1.7, tint(P.brickRed, 0.04), [0, 0, 9.1]);
    pave(b, W, 8.0, tint(P.grassDry, -0.02), [0, 0, -5.6]);

    // the block of three houses: blank outer side walls, a marble water table across the front
    b.box(W, eaves, D, brick, { at: [0, 0, zc] });
    b.box(W + 0.02, fl, 0.06, marble, { at: [0, 0, zf + 0.01] });
    b.box(W + 0.02, 0.12, 0.08, marble, { at: [0, fl - 0.12, zf + 0.03] });
    // a white modillion cornice front and back
    for (const s of [1, -1]) {
      const z = s > 0 ? zf : zb;
      b.box(W, 0.32, 0.36, trim, { at: [0, eaves - 0.32, z + s * 0.16] });
      b.box(W, 0.1, 0.5, trim, { at: [0, eaves - 0.02, z + s * 0.23] });
      if (s > 0) for (let i = 0; i < 20; i++) b.box(0.12, 0.1, 0.32, trim, { at: [-W / 2 + 0.3 + (i * (W - 0.6)) / 19, eaves - 0.42, z + s * 0.18], jitter: false });
    }
    const rise = 3.2;
    pitched(b, W, D, rise, shingle, { at: [0, eaves, zc], overhang: 0.32, ends: 0, wall: brick, thick: 0.12, ridgeCap: tint(shingle, -0.1), courses: 9 });
    // party-wall chimneys, two flues to a stack, front and back of the ridge
    for (let i = 0; i <= n; i++) {
      const x = -W / 2 + i * hw;
      const xi = i === 0 ? x + 0.35 : i === n ? x - 0.35 : x;
      b.chimney(i === 0 || i === n ? 0.7 : 1.0, 2.0, 1.5, brick, { at: [xi, eaves + rise - 0.6, zc] });
    }

    for (let i = 0; i < n; i++) {
      const cx = (i - (n - 1) / 2) * hw;
      const isOurs = i === 1;
      const dx = cx - 1.15;
      const wx = cx + 1.15;
      const door = isOurs ? ours : b.pick([P.doorBlack, P.doorGreen, tint(P.oakDark, 0.05), tint(P.doorRed, -0.1)]);

      // the door: a round-headed opening with a fanlight and a marble keystone, up four marble steps
      b.panel(1.3, 3.0, tint(brick, -0.25), { at: [dx, fl, zf], facing: '+z', shape: 'round', depth: 0.02 });
      b.panel(1.0, 2.2, door, { at: [dx, fl, zf], facing: '+z', depth: 0.06 });
      for (const y of [0.2, 1.15]) b.sym((s) => b.panel(0.34, 0.8, tint(door, 0.07), { at: [dx + s * 0.22, fl + y, zf], facing: '+z', depth: 0.08 }));
      b.window(1.0, 0.5, { at: [dx, fl + 2.24, zf], facing: '+z', shape: 'round', frame: trim, bars: [5, 1], border: 0.05 });
      b.panel(0.24, 0.32, marble, { at: [dx, fl + 2.82, zf], facing: '+z', depth: 0.08 });
      b.stairs(1.3, fl, 1.0, 4, marble, { at: [dx, 0, zf + 0.5] });
      if (isOurs) b.box(0.07, 0.07, 0.04, P.gold, { at: [dx + 0.32, fl + 1.05, zf + 0.08] });

      // ground floor window with panelled shutters, a barred cellar light below it
      sash(b, 0.9, 1.85, [wx, fl + 0.55, zf], '+z', '6/6', { frame: trim, shutters: 'panel', shutterColor: shut, sill: marble, lintel: marble });
      b.panel(0.9, 0.42, marble, { at: [wx, 0.14, zf], facing: '+z', depth: 0.04 });
      b.panel(0.7, 0.28, P.windowDark, { at: [wx, 0.21, zf], facing: '+z', depth: 0.06 });
      // first floor: two windows with louvred shutters
      for (const x of [dx, wx]) sash(b, 0.9, 1.75, [x, f2 + 0.6, zf], '+z', '6/6', { frame: trim, shutters: 'louvre', shutterColor: shut, sill: marble, lintel: marble });

      // a dormer to the attic, front and back
      for (const s of [1, -1]) {
        const zF = zc + s * 3.0; // the face of the dormer, where it meets the slope
        const yb = eaves + rise * (1 - 3.0 / (D / 2)) - 0.05;
        const dz = zF - (s * 0.9);
        b.box(1.2, 1.4, 1.8, trim, { at: [cx, yb, dz] });
        pitched(b, 1.2, 1.8, 0.6, shingle, { at: [cx, yb + 1.4, dz], ridge: 'z', overhang: 0.1, ends: 0.06, wall: trim, thick: 0.08 });
        sash(b, 0.75, 1.1, [cx, yb + 0.15, zF], s > 0 ? '+z' : '-z', '6/6', { frame: trim, border: 0.07 });
      }

      // the back building: kitchen below, a chamber above, against the right-hand party wall
      const bw = 3.0;
      const bd = 4.6;
      const bx = cx + hw / 2 - bw / 2;
      const bz = zb - bd / 2;
      const bh = 5.6;
      b.box(bw, bh, bd, brick, { at: [bx, 0, bz] });
      b.shed(bw + 0.2, bd + 0.15, 0.7, shingle, { at: [bx, bh, bz - 0.05], high: '+x' });
      b.chimney(0.6, 1.2, 0.6, brick, { at: [bx + bw / 2 - 0.3, bh + 0.5, zb - bd + 0.5] });
      sash(b, 0.8, 1.5, [bx - bw / 2, 0.9, bz - 0.9], '-x', '6/6', { frame: trim, sill: marble });
      sash(b, 0.8, 1.4, [bx - bw / 2, 3.4, bz - 0.9], '-x', '6/6', { frame: trim, sill: marble });
      b.panel(0.9, 2.05, door === ours ? tint(ours, -0.1) : P.oakDark, { at: [bx - bw / 2, 0.15, bz + 1.2], facing: '-x', depth: 0.06 });
      // back of the main house: the back parlour and chamber windows beside the back building
      sash(b, 0.85, 1.75, [cx - 1.4, fl + 0.55, zb], '-z', '6/6', { frame: trim, sill: marble, shutters: 'panel', shutterColor: shut });
      sash(b, 0.85, 1.6, [cx - 1.4, f2 + 0.6, zb], '-z', '6/6', { frame: trim, sill: marble });

      // the yard: a board fence to the next one, a privy at the far end
      if (i > 0) {
        b.box(0.08, 1.8, -9.6 - zb, tint(P.oakSilver, -0.1), { at: [cx - hw / 2, 0, (zb - 9.6) / 2] });
      }
      b.box(1.1, 2.1, 1.1, tint(P.oakSilver, -0.05), { at: [cx - 1.6, 0, -9.0] });
      b.shed(1.3, 1.3, 0.3, shingle, { at: [cx - 1.6, 2.1, -9.0], high: '-z' });
      b.panel(0.6, 1.8, tint(P.oakSilver, -0.18), { at: [cx - 1.6, 0, -8.45], facing: '+z' });
      shadeTree(b, b.range(1.0, 1.5), { at: [cx - 0.4, 0, -7.4], kind: 'bush', color: P.hedge });
    }
    // the back fence along the alley
    b.box(W, 1.8, 0.08, tint(P.oakSilver, -0.1), { at: [0, 0, -9.65] });

    // the alley door at the party wall between the middle and right-hand houses
    const ax = hw / 2;
    b.panel(0.9, 2.4, tint(brick, -0.25), { at: [ax, 0, zf], facing: '+z', shape: 'round', depth: 0.02 });
    b.panel(0.75, 2.05, tint(P.oakDark, 0.04), { at: [ax, 0, zf], facing: '+z', depth: 0.06 });
    for (const y of [0.3, 1.2]) b.panel(0.6, 0.06, tint(P.oakDark, -0.05), { at: [ax, y, zf], facing: '+z', depth: 0.08 });
    b.panel(0.75, 2.05, tint(P.oakDark, 0.04), { at: [ax + 0.6, 0, zb], facing: '-z', depth: 0.06 });
  },
};
