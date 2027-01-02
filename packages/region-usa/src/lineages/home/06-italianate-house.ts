import { P, tint, type Builder, type BuildingDef } from '@ah/kit';
import { shadeTree, sticks } from '../../thin';
import { cantedBay, courses, pave, sash, xFace } from './shared';

/** A scrolled eaves bracket under an overhang, its back on a wall facing `rotY`. */
function bracket(b: Builder, x: number, y: number, z: number, rotY: number, color: number, s = 1): void {
  b.extrude(
    [[0, 0], [0, 0.62 * s], [0.62 * s, 0.62 * s], [0.2 * s, 0.22 * s]],
    0.14,
    color,
    { at: [x, y, z], rotY: rotY - Math.PI / 2 },
  );
}

export const italianateHouse: BuildingDef = {
  id: 'italianate-house',
  name: 'Italianate house',
  style: 'Italianate',
  date: 'c. 1868',
  summary:
    'After the Civil War the railroad and the iron furnaces made the town rich, and the house of a prosperous shopkeeper or furnace clerk took its fashion from the villas of Tuscany by way of the pattern books of A. J. Downing and Samuel Sloan of Philadelphia. ' +
    'It is a tall square block under a low hipped roof that hardly shows, with deep eaves carried on pairs of carved brackets. ' +
    'The windows are tall and narrow, with two big panes to each sash now that sheet glass came larger and cheaper, and heavy hoods over them; a pair of doors opens onto a front porch with chamfered posts, and a bay window pushes out from the parlour at the side.',
  materials: ['red brick', 'cast-iron window hoods', 'sawn and turned wooden brackets', 'standing-seam tin roof', 'large panes of sheet glass'],
  influences: ['balloon-frame'],
  lookFor: [
    { label: 'Paired brackets', note: 'Big scrolled brackets set two by two under the deep eaves: the mark of the Italianate style.', at: [2.4, 7.0, 4.7] },
    { label: 'Low hipped roof', note: 'The roof slopes gently on all four sides and is almost hidden by the eaves, unlike the steep gables before it.', at: [0, 9.0, 0.5] },
    { label: 'Two-over-two sash', note: 'Larger, cheaper panes of glass mean each sash now has just two, divided by one upright bar.', at: [0.0, 5.6, 4.35] },
    { label: 'Window hoods', note: 'Arched hoods over each window, cast in a foundry or cut at a planing mill, and bought by the dozen.', at: [-2.6, 6.75, 4.5] },
    { label: 'Bay window', note: 'A three-sided bay pushes the parlour out into the side yard for more light.', at: [-5.5, 2.4, -2.3] },
  ],
  build(b) {
    const m = b.variant === 0 ? 1 : b.chance(0.5) ? 1 : -1; // the side the door is on; the bay is on the other side
    const frameHouse = b.variant !== 0 && b.chance(0.35);
    const wall = frameHouse
      ? tint(b.pick([P.clapboardBuff, P.clapboardGrey, tint(P.cream, -0.06)]), b.range(-0.03, 0.01))
      : tint(b.pick([P.brickRed, P.brickDark, tint(P.brickRed, -0.04)]), b.range(-0.03, 0.02));
    const trim = frameHouse ? tint(wall, -0.25) : b.pick([P.cream, tint(P.clapboardBuff, -0.04), P.brownstone]);
    const wood = b.pick([tint(P.clapboardBuff, -0.08), P.cream, tint(P.oakSilver, 0.05)]);
    const roof = tint(b.pick([P.tinRoof, P.tinRoofRed, P.slate]), b.range(-0.03, 0.02));
    const door = b.pick([P.oakDark, P.oak, tint(P.doorGreen, -0.05)]);
    const shut = b.pick([P.shutterGreen, tint(P.oakDark, 0.06)]);

    const W = 9.0;
    const D = 9.6;
    const zf = 4.3;
    const zb = zf - D;
    const zc = (zf + zb) / 2;
    const fl = 0.75;
    const f2 = 4.3;
    const eaves = 7.7;

    // the lot
    b.box(15.6, 0.02, 19.6, P.grass, { at: [0, 0, 0], jitter: false });
    pave(b, 1.4, 4.0, P.paving, [m * 2.4, 0, 8.0]);

    // the block on a stone base, with a frieze band under the eaves
    b.box(W + 0.12, fl, D + 0.12, P.brownstone, { at: [0, 0, zc] });
    b.box(W, eaves - fl, D, wall, { at: [0, fl, zc] });
    if (frameHouse) {
      courses(b, W, eaves - fl - 0.8, [0, fl, zf], '+z', tint(wall, -0.07), 0.4);
      courses(b, D, eaves - fl - 0.8, [W / 2, fl, zc], '+x', tint(wall, -0.07), 0.4);
      courses(b, D, eaves - fl - 0.8, [-W / 2, fl, zc], '-x', tint(wall, -0.07), 0.4);
      courses(b, W, eaves - fl - 0.8, [0, fl, zb], '-z', tint(wall, -0.07), 0.4);
    }
    b.box(W + 0.1, 0.6, D + 0.1, wood, { at: [0, eaves - 0.6, zc] });
    // the deep eaves and the low hipped roof
    const ov = 0.95;
    b.box(W + ov * 2, 0.16, D + ov * 2, wood, { at: [0, eaves, zc] });
    b.hip(W + ov * 2, D + ov * 2, 1.7, roof, { at: [0, eaves + 0.16, zc] });
    // paired brackets on all four sides
    const pairs = (len: number) => [-len / 2 + 0.6, -len / 4 + 0.15, len / 4 - 0.15, len / 2 - 0.6, 0];
    for (const x of pairs(W)) {
      for (const d of [-0.2, 0.2]) {
        bracket(b, x + d, eaves - 0.8, zf + 0.05, 0, wood, 1.3);
        bracket(b, x + d, eaves - 0.8, zb - 0.05, Math.PI, wood, 1.3);
      }
    }
    for (const z of pairs(D)) {
      for (const d of [-0.2, 0.2]) {
        bracket(b, W / 2 + 0.05, eaves - 0.8, zc + z + d, Math.PI / 2, wood, 1.3);
        bracket(b, -W / 2 - 0.05, eaves - 0.8, zc + z + d, -Math.PI / 2, wood, 1.3);
      }
    }
    // tall chimneys on the side walls
    for (const s of [1, -1]) b.chimney(0.9, 3.0, 0.6, frameHouse ? P.brickRed : wall, { at: [s * (W / 2 - 0.5), eaves + 0.3, zc - 1.6], pots: 0 });

    // front: double doors under a transom to one side, two tall windows; three above
    const dx = m * 2.6;
    const wins = [-m * 0.1, -m * 2.6];
    const hood = { frame: P.white, sill: trim, hood: trim, shutters: 'louvre' as const, shutterColor: shut };
    for (const x of wins) sash(b, 0.95, 2.5, [x, fl + 0.45, zf], '+z', '2/2', hood);
    for (const x of [dx, ...wins]) sash(b, 0.9, 2.0, [x, f2 + 0.35, zf], '+z', '2/2', hood);
    b.panel(1.7, 3.15, trim, { at: [dx, fl, zf], facing: '+z', depth: 0.05, shape: 'segmental' });
    b.sym((s) => {
      b.panel(0.66, 2.45, door, { at: [dx + s * 0.35, fl, zf], facing: '+z', depth: 0.08 });
      b.panel(0.42, 1.0, P.windowDark, { at: [dx + s * 0.35, fl + 1.2, zf], facing: '+z', depth: 0.1, shape: 'round' });
      b.panel(0.42, 0.65, tint(door, 0.07), { at: [dx + s * 0.35, fl + 0.25, zf], facing: '+z', depth: 0.1 });
    });
    b.window(1.4, 0.5, { at: [dx, fl + 2.5, zf], facing: '+z', frame: P.white, shape: 'segmental', border: 0.05 });

    // the front porch across the whole front: chamfered posts with brackets, a low roof
    const pd = 2.4;
    const pz = zf + pd / 2;
    b.box(W + 0.3, fl - 0.05, pd, P.brownstone, { at: [0, 0, pz] });
    b.box(W + 0.4, 0.08, pd + 0.1, tint(P.oakSilver, 0.06), { at: [0, fl - 0.05, pz] });
    b.stairs(1.8, fl, 0.9, 4, P.brownstone, { at: [dx, 0, zf + pd + 0.45] });
    const posts = [-W / 2, -W / 4, W / 4, W / 2].map((x) => x * 0.96);
    const ph = 3.0;
    for (const x of posts) {
      b.cyl(0.13, ph, wood, { at: [x, fl, zf + pd - 0.2], segs: 8 });
      b.box(0.3, 0.2, 0.3, wood, { at: [x, fl, zf + pd - 0.2] });
      for (const s of [1, -1]) if (Math.abs(x + s * 0.4) < W / 2) b.extrude([[0, 0], [0.5, 0], [0, -0.5]], 0.08, wood, { at: [x + s * 0.12, fl + ph - 0.3, zf + pd - 0.2], rotY: s > 0 ? 0 : Math.PI });
    }
    b.box(W + 0.4, 0.4, pd + 0.1, wood, { at: [0, fl + ph - 0.3, pz] });
    b.shed(W + 0.6, pd + 0.4, 0.45, roof, { at: [0, fl + ph + 0.1, pz + 0.15], high: '-z' });
    // a railing between the posts, open at the steps
    for (let i = 0; i < posts.length - 1; i++) {
      const x0 = posts[i];
      const x1 = posts[i + 1];
      if (dx > Math.min(x0, x1) && dx < Math.max(x0, x1)) continue;
      b.box(Math.abs(x1 - x0) - 0.2, 0.08, 0.1, wood, { at: [(x0 + x1) / 2, fl + 0.85, zf + pd - 0.2] });
      b.box(Math.abs(x1 - x0) - 0.2, 0.06, 0.1, wood, { at: [(x0 + x1) / 2, fl + 0.15, zf + pd - 0.2] });
      sticks(b, Array.from({ length: 8 }, (_, k): [number, number, number, number] => [x0 + ((x1 - x0) * (k + 1)) / 9, fl + 0.15, zf + pd - 0.2, 0.7]), 0.06, wood);
    }

    // the bay window on the far side from the door
    const bs = -m;
    cantedBay(b, [bs * (W / 2), fl, zc - 1.8], xFace(bs), 3.2, 1.0, 3.2, wall, roof, '2/2', { frame: P.white, sill: trim, winY: 0.45 });
    for (const s of [1, -1]) {
      const sx = s * (W / 2);
      if (s !== bs) sash(b, 0.9, 2.4, [sx, fl + 0.5, zc - 1.8], xFace(s), '2/2', { frame: P.white, sill: trim, hood: trim });
      sash(b, 0.9, 2.4, [sx, fl + 0.5, zc + 1.6], xFace(s), '2/2', { frame: P.white, sill: trim, hood: trim });
      for (const z of [zc + 1.6, zc - 1.8]) sash(b, 0.9, 2.0, [sx, f2 + 0.35, z], xFace(s), '2/2', { frame: P.white, sill: trim, hood: trim });
    }
    // back: the kitchen wing, two storeys under a low roof
    const kw = 5.2;
    const kd = 4.0;
    const kx = m * (W / 2 - kw / 2);
    const kz = zb - kd / 2;
    b.box(kw, 6.4, kd, wall, { at: [kx, 0, kz] });
    b.box(kw + 0.6, 0.14, kd + 0.6, wood, { at: [kx, 6.4, kz] });
    b.hip(kw + 0.6, kd + 0.6, 0.9, roof, { at: [kx, 6.54, kz] });
    b.chimney(0.7, 1.6, 0.7, frameHouse ? P.brickRed : wall, { at: [kx, 6.6, kz - 0.8] });
    for (const y of [1.0, 4.0]) sash(b, 0.85, 1.9, [kx - m * 1.2, y, zb - kd], '-z', '2/2', { frame: P.white, sill: trim });
    b.panel(0.95, 2.2, door, { at: [kx + m * 1.1, 0.2, zb - kd], facing: '-z', depth: 0.06 });
    for (const y of [fl + 0.5, f2 + 0.35]) sash(b, 0.9, 2.0, [-m * 2.4, y, zb], '-z', '2/2', { frame: P.white, sill: trim, hood: trim });

    // a cast-iron fence along the sidewalk, a woodshed and a shade tree
    for (const [x0, x1] of [[-7.6, dx - 0.9], [dx + 0.9, 7.6]] as [number, number][]) {
      b.box(x1 - x0, 0.3, 0.25, P.brownstone, { at: [(x0 + x1) / 2, 0, 9.5] });
      b.box(x1 - x0, 0.05, 0.05, P.castIron, { at: [(x0 + x1) / 2, 1.1, 9.5] });
      const k = Math.round((x1 - x0) / 0.34);
      sticks(b, Array.from({ length: k + 1 }, (_, i): [number, number, number, number] => [x0 + ((x1 - x0) * i) / k, 0.3, 9.5, 0.8]), 0.04, P.castIron);
    }
    b.box(3.0, 2.3, 2.2, tint(P.oakSilver, -0.08), { at: [-m * 5.6, 0, -8.6] });
    b.shed(3.2, 2.4, 0.4, roof, { at: [-m * 5.6, 2.3, -8.6], high: '-z' });
    b.panel(1.0, 1.9, tint(P.oakSilver, -0.2), { at: [-m * 5.6, 0, -7.5], facing: '+z' });
    shadeTree(b, b.range(6.6, 7.0), { at: [m * 5.4, 0, -7.2], kind: 'round', color: P.leafDark });
  },
};
