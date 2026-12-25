import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { flat, path, pines, rect, shrub, smooth } from './shared';

const X = -1, Z = -3.2, W = 11.6, D = 8.4, F = 0.55, H = 5.7; // the house: middle, size, floor, eaves above the floor

export const voriesHouse: BuildingDef = {
  id: 'vories-house',
  name: 'Vories house',
  style: 'Early Showa, American house adapted to Japan',
  date: '1931',
  summary:
    'William Merrell Vories came to Omihachiman from the United States in 1905 to teach English, stayed, and from 1908 ran an architects’ office, though he had no training in the art, that built some 1,500 buildings across Japan. ' +
    'His houses bring the American suburb to Omi: rooms with a purpose each, a fireplace, big sash windows for light and air, and a porch upstairs to sleep in, thought good for the lungs. ' +
    'They keep one or two rooms with mats and paper screens, and he asked for steps, cupboards and seats to suit women, children and the old. ' +
    'Where the shoin house has one floor and rooms that change their use, this has two floors and a corridor.',
  materials: ['timber frame', 'cream stucco', 'red-brown clay tiles', 'red brick', 'painted wooden sash windows'],
  lookFor: [
    { label: 'Sleeping porch', note: 'A room walled with windows on three sides, so that the family could sleep in fresh air all the year.', at: [X + 4.2, F + 4.3, Z + D / 2 + 1.3] },
    { label: 'Brick chimney', note: 'The fireplace was the middle of family life in his houses; a Japanese house had had none.', at: [X + W / 2 + 0.4, 6.2, Z - 1.4] },
    { label: 'Windows in groups', note: 'White sashes, set two and three together where the light is wanted.', at: [X - 2.9, F + 1.9, Z + D / 2 + 0.1] },
    { label: 'Mat room', note: 'One room keeps paper screens, a narrow veranda and mats, for guests and grandparents.', at: [X - W / 2 - 1.2, F + 1.3, Z - 1.6] },
    { label: 'Easy steps', note: 'Wide and low, to suit children and the old.', at: [X + 0.6, 0.4, Z + D / 2 + 2.6] },
  ],
  revisions: [
    { year: 2000, note: 'By about 2000 a trust looks after the house and opens it to visitors. There is a notice at the gate and a ramp with a rail to the front door.' },
  ],
  modelledOn: 'Generic, after the houses of W. M. Vories and Company at Omihachiman, from the group at Ikeda-cho (from 1913) to the Vories Memorial House (1931), which itself is clad in boards, not stucco.',
  influences: ['vories'],
  build(b) {
    const wall = P.cream, trim = P.white, roof = mix(P.brickRed, P.sugiBoard, 0.35);
    const x0 = X - W / 2, x1 = X + W / 2, zf = Z + D / 2, zb = Z - D / 2;
    const win = (x: number, y: number, n: number, facing: '+z' | '-z' | '+x' | '-x', z: number, h = 1.5) => {
      // n sashes in one frame
      const w = 0.86;
      for (let i = 0; i < n; i++) {
        const o = (i - (n - 1) / 2) * w;
        const at: [number, number, number] = facing === '+z' || facing === '-z' ? [x + o, y, z] : [x, y, z + o];
        b.window(w, h, { at, facing, frame: trim, bars: [2, 2], border: 0.08 });
      }
      const L = n * w + 0.24, ns = facing === '+z' || facing === '-z';
      b.box(ns ? L : 0.2, 0.09, ns ? 0.2 : L, trim, { at: [x, y - 0.09, z] });
    };
    // ---- lawn, paths
    flat(b, rect(-11.2, 11.2, zf + 0.2, 12), 0.02, mix(P.leaf, P.paddyGreen, 0.35));
    path(b, smooth([[-4.6, 13], [-3.8, 8.6], [X + 0.6, zf + 3.1]], 3), 1.5, mix(P.ishigaki, P.sand, 0.5), 0.035);

    // ---- the house
    b.box(W + 0.2, F, D + 0.2, P.brickRed, { at: [X, 0, Z] });
    b.box(W, H, D, wall, { at: [X, F, Z] });
    b.box(W + 0.1, 0.16, D + 0.1, trim, { at: [X, F + 2.85, Z] });
    b.gable(W, D, 3.0, roof, { at: [X, F + H, Z], overhang: 0.7, thick: 0.2, wall });
    b.box(W + 1.4, 0.16, 0.28, tint(roof, -0.12), { at: [X, F + H + 3.12, Z] });
    b.sym((s) => b.window(0.75, 1.0, { at: [X + s * (W / 2), F + H + 0.9, Z], facing: s > 0 ? '+x' : '-x', frame: trim, bars: [2, 2] }));
    // a gabled dormer window over the front
    b.box(2.6, 1.5, 2.4, wall, { at: [X - 2.9, F + H + 0.35, Z + 2.2] });
    b.gable(2.6, 2.6, 0.95, roof, { at: [X - 2.9, F + H + 1.85, Z + 2.1], ridge: 'z', overhang: 0.3, thick: 0.14, wall });
    win(X - 2.9, F + H + 0.65, 2, '+z', Z + 3.4, 1.05);

    // ---- the windows
    win(X - 2.9, F + 0.85, 3, '+z', zf, 1.65);
    win(X - 2.9, F + 3.7, 3, '+z', zf);
    win(X + 0.6, F + 3.7, 1, '+z', zf);
    win(x1, F + 0.95, 2, '+x', Z + 1.5, 1.6);
    win(x1, F + 3.7, 2, '+x', Z + 1.2);
    win(x1, F + 3.7, 1, '+x', Z - 3.0);
    win(x0, F + 3.7, 2, '-x', Z + 1.6);
    win(x0, F + 3.7, 2, '-x', Z - 2.0);
    win(x0, F + 0.95, 2, '-x', Z + 2.4, 1.6);
    win(X + 3.4, F + 1.0, 2, '-z', zb, 1.3);
    win(X - 0.3, F + 2.3, 1, '-z', zb, 1.9);
    win(X - 3.4, F + 3.7, 2, '-z', zb);
    win(X + 3.4, F + 3.7, 2, '-z', zb);
    b.box(0.95, 2.1, 0.1, P.sugiBoard, { at: [X + 1.4, F, zb - 0.03] });
    b.box(1.6, F, 1.0, P.ishigaki, { at: [X + 1.4, 0, zb - 0.5] });
    b.gable(1.9, 1.4, 0.45, roof, { at: [X + 1.4, F + 2.3, zb - 0.5], ridge: 'z', overhang: 0.15, thick: 0.1, wall });

    // ---- the front door under its porch
    b.box(1.15, 2.15, 0.12, P.oak, { at: [X + 0.6, F, zf + 0.02] });
    b.box(0.6, 0.7, 0.16, P.windowDark, { at: [X + 0.6, F + 1.2, zf + 0.02], jitter: false });
    b.box(2.8, F, 1.9, P.brickRed, { at: [X + 0.6, 0, zf + 0.95] });
    b.deck(2.8, 1.9, F, { at: [X + 0.6, 0, zf + 0.95] });
    for (let i = 0; i < 3; i++) b.box(2.4, F - 0.14 * (i + 1), 0.42, P.ishigaki, { at: [X + 0.6, 0, zf + 2.1 + i * 0.4] });
    b.deck(2.4, 1.3, 0, { at: [X + 0.6, 0, zf + 2.5], yEnds: 0 });
    b.sym((s) => b.box(0.2, 2.35, 0.2, trim, { at: [X + 0.6 + s * 1.15, F, zf + 1.7] }));
    b.gable(2.7, 2.1, 0.95, roof, { at: [X + 0.6, F + 2.35, zf + 1.0], ridge: 'z', overhang: 0.28, thick: 0.12, wall: trim });
    b.light([X + 0.6, F + 2.1, zf + 1.1], { color: P.windowLit, intensity: 0.6, distance: 6 });
    b.box(0.2, 0.24, 0.2, P.windowLit, { at: [X + 0.6, F + 2.2, zf + 1.1], jitter: false });

    // ---- the living-room bay with the sleeping porch over it, glazed all round
    const px = X + 4.2, pw = 3.0, pd = 2.2, pz = zf + pd / 2;
    b.box(pw, F, pd, P.brickRed, { at: [px, 0, pz] });
    b.box(pw, 2.85, pd, wall, { at: [px, F, pz] });
    win(px, F + 0.55, 3, '+z', zf + pd, 1.95);
    win(px + pw / 2, F + 0.55, 2, '+x', pz, 1.95);
    b.box(pw + 0.2, 0.18, pd + 0.2, trim, { at: [px, F + 2.85, pz] });
    b.box(pw, 0.75, pd, wall, { at: [px, F + 3.0, pz] });
    b.box(pw - 0.1, 1.6, pd - 0.1, P.windowDark, { at: [px, F + 3.75, pz], jitter: false });
    for (let i = 0; i <= 5; i++) b.box(0.09, 1.6, 0.09, trim, { at: [px - pw / 2 + 0.05 + (i * (pw - 0.1)) / 5, F + 3.75, zf + pd - 0.04] });
    for (const s of [-1, 1]) for (let i = 0; i <= 3; i++) b.box(0.09, 1.6, 0.09, trim, { at: [px + s * (pw / 2 - 0.04), F + 3.75, zf + 0.1 + (i * (pd - 0.2)) / 3] });
    b.box(pw + 0.02, 0.07, pd + 0.02, trim, { at: [px, F + 4.5, pz] });
    b.box(pw + 0.1, 0.35, pd + 0.06, trim, { at: [px, F + 5.35, pz] });
    b.gable(pw, pd + 1.6, 1.1, roof, { at: [px, F + H, zf + pd / 2 - 0.8], ridge: 'z', overhang: 0.4, thick: 0.15, wall });
    b.collider(pw, pd, { at: [px, 0, pz] });

    // ---- the chimney, outside the end wall
    b.box(1.7, 4.0, 0.95, P.brickRed, { at: [x1 + 0.4, 0, Z - 1.4], rotY: Math.PI / 2 });
    b.beam([x1 + 0.4, 3.9, Z - 1.4], [x1 + 0.4, 4.5, Z - 1.4], 0.9, 1.2, P.brickRed);
    b.chimney(0.8, 6.4, 1.0, P.brickRed, { at: [x1 + 0.4, 4.0, Z - 1.4], pots: 1 });

    // ---- the mat room: a low wing at the left with paper screens and a narrow veranda
    const mx = x0 - 1.2, mz = Z - 1.6;
    b.box(2.4, F, 4.4, P.ishigaki, { at: [mx, 0, mz] });
    b.box(2.4, 2.35, 4.4, wall, { at: [mx, F, mz] });
    b.lattice(3.9, 1.85, P.hinokiAged, { at: [mx - 1.21, F + 0.05, mz], facing: '-x', preset: 'shoji' });
    b.lattice(1.8, 1.85, P.hinokiAged, { at: [mx, F + 0.05, mz + 2.21], facing: '+z', preset: 'shoji' });
    b.box(0.8, 0.12, 4.4, P.hinokiAged, { at: [mx - 1.6, F - 0.14, mz] });
    for (const z of [-2, 0, 2]) b.box(0.1, F - 0.14, 0.1, P.hinokiAged, { at: [mx - 1.9, 0, mz + z] });
    b.group({ at: [mx - 0.1, F + 2.35, mz] }, () => b.beam([1.3, 0.95, 0], [-1.75, 0.02, 0], 5.3, 0.14, roof));
    b.sym((s) => b.extrude([[-1.2, 0], [1.2, 0], [1.2, 0.85]], 0.1, wall, { at: [mx, F + 2.35, mz + s * 2.15] }));
    b.collider(3.2, 4.4, { at: [mx - 0.3, 0, mz] });
    b.collider(W, D, { at: [X, 0, Z] });

    // ---- hedge, brick piers, garden
    b.sym((s) => b.box(0.7, 1.25, 23.6, P.hedge, { at: [s * 11.5, 0, -0.4] }));
    b.box(23.6, 1.25, 0.7, P.hedge, { at: [0, 0, -12.4] });
    b.box(5.6, 1.1, 0.7, P.hedge, { at: [-8.8, 0, 12.3] });
    b.box(15.0, 1.1, 0.7, P.hedge, { at: [4.2, 0, 12.3] });
    for (const x of [-5.8, -3.5]) {
      b.box(0.55, 1.6, 0.55, P.brickRed, { at: [x, 0, 12.3] });
      b.box(0.68, 0.12, 0.68, P.ishigaki, { at: [x, 1.6, 12.3] });
    }
    for (let i = 0; i < 6; i++) b.box(0.07, 1.05, 0.04, trim, { at: [-5.4 + i * 0.3, 0.15, 12.15 - i * 0.02] });
    b.box(1.7, 0.08, 0.05, trim, { at: [-4.65, 0.9, 12.1] });
    b.tree(7.5, { at: [8.2, 0, 8.6] });
    b.tree(5, { at: [-9.2, 0, -10], color: P.leafDark });
    b.tree(8, { at: [8.8, 0, -9.8], kind: 'conifer', color: P.leafDark });
    pines(b, [[-8.6, 6.6, 4.2, 5]]);
    [[7.6, 1.2, 0.6], [X - 4.6, zf + 0.8, 0.55], [X - 2.9, zf + 0.75, 0.5], [X - 1.3, zf + 0.8, 0.5], [9.2, 4.6, 0.7]].forEach(([x, z, r], i) => shrub(b, x, z, r, 0, i % 2 ? P.hedge : mix(P.hedge, P.leaf, 0.5)));
    // a child's swing on the lawn
    b.sym((s) => {
      b.beam([3 + s * 1.2, 0, 7.4], [3 + s * 1.2, 2.2, 8], 0.08, 0.08, trim);
      b.beam([3 + s * 1.2, 0, 8.6], [3 + s * 1.2, 2.2, 8], 0.08, 0.08, trim);
      b.box(0.03, 1.7, 0.03, P.black, { at: [3 + s * 0.28, 0.5, 8] });
    });
    b.box(2.6, 0.09, 0.09, trim, { at: [3, 2.16, 8] });
    b.box(0.65, 0.05, 0.25, P.oak, { at: [3, 0.48, 8] });
    b.collider(5.6, 0.7, { at: [-8.8, 0, 12.3] });
    b.collider(15, 0.7, { at: [4.2, 0, 12.3] });
    b.collider(23.6, 0.7, { at: [0, 0, -12.4] });
    b.sym((s) => b.collider(0.7, 23.6, { at: [s * 11.5, 0, -0.4] }));

    // ================= from 2000 (built last)
    if (b.since(2000)) {
      b.box(1.3, 0.85, 0.07, P.sugiBoard, { at: [-7.6, 1.25, 12.75], jitter: false });
      b.box(1.1, 0.65, 0.09, P.white, { at: [-7.6, 1.35, 12.76], jitter: false });
      b.sym((s) => b.box(0.08, 1.9, 0.08, P.sugiBoard, { at: [-7.6 + s * 0.6, 0, 12.7], jitter: false }));
      // the ramp to the porch, along the front from the left
      b.beam([X - 5.4, 0.02, zf + 1.5], [X - 0.75, F - 0.04, zf + 1.5], 1.1, 0.1, P.concrete, { jitter: false });
      for (const z of [zf + 0.98, zf + 2.02]) {
        b.beam([X - 5.4, 0.95, z], [X - 0.75, F + 0.9, z], 0.05, 0.05, P.steel, { jitter: false });
        for (const t of [0.04, 0.35, 0.66, 0.97]) b.box(0.05, 0.92, 0.05, P.steel, { at: [X - 5.4 + 4.65 * t, F * t, z], jitter: false });
      }
    }
  },
};
