import { P, tint, type Builder, type BuildingDef } from '@ah/kit';
import { shadeTree, sticks } from '../../thin';
import { courses, pave, pitched, sash, xFace } from './shared';

/** Body, upper shingles, trim and sash: the three or four colours of a painted lady. */
const PAINTS = [
  { body: 0x7f7c52, upper: 0x8e4b33, trim: 0xe6dcb8, sash: 0x4a2a22 },
  { body: 0xc9a65a, upper: 0x5f6b4a, trim: 0x7a2e26, sash: 0x2c2a22 },
  { body: 0x6f7f86, upper: 0x9b6a4a, trim: 0xefe5c8, sash: 0x7a2e26 },
  { body: 0x9a5a48, upper: 0x5a6a52, trim: 0xe8dcc0, sash: 0x2f3a30 },
  { body: 0x8a9a7a, upper: 0x6a4a3a, trim: 0xf0e6c8, sash: 0x8a3a2a },
];

/** A turned porch post: a square foot, a bulbous turned shaft and a square head. */
function turnedPost(b: Builder, x: number, y: number, z: number, h: number, color: number): void {
  b.box(0.2, 0.5, 0.2, color, { at: [x, y, z] });
  b.lathe([[0.06, 0], [0.11, 0.3], [0.06, 0.7], [0.07, h - 0.9]], color, { at: [x, y + 0.5, z], segs: 4 });
  b.box(0.2, 0.4, 0.2, color, { at: [x, y + h - 0.4, z] });
}

export const queenAnneHouse: BuildingDef = {
  id: 'queen-anne-house',
  name: 'Queen Anne house',
  style: 'Queen Anne',
  date: 'c. 1890',
  summary:
    'The steel works and the silk mills paid well, and a foreman or a store owner could now build a house that looked expensive. ' +
    'It is balloon framed, nailed together from thin machine-sawn studs, so it can have any shape the owner likes: a gable to the front, another to the side, a round corner turret and a porch that wraps round two sides. ' +
    'Every surface is dressed differently, clapboards below and patterned shingles above, picked out in three or four colours, and the porch has turned posts and a frieze of spindles bought ready-made from the planing mill. ' +
    'The name comes from an English style of the 1870s, but the American version, all wood and porch, is very much its own.',
  materials: ['balloon frame of sawn studs', 'clapboards and patterned shingles', 'slate roof', 'turned and sawn millwork', 'stained glass'],
  influences: ['balloon-frame', 'centennial'],
  lookFor: [
    { label: 'Corner turret', note: 'A round tower with a conical roof at the corner of the house, the mark of a Queen Anne house.', at: [-4.4, 9.6, 4.1] },
    { label: 'Wraparound porch', note: 'The porch runs across the front and round the side: where the family sat in the evening, and greeted the street.', at: [-2.6, 2.4, 6.3] },
    { label: 'Spindle frieze', note: 'A row of short turned spindles under the porch roof, made by the thousand on a lathe at the planing mill.', at: [-1.5, 3.4, 6.25] },
    { label: 'Patterned shingles', note: 'The upper storey and the gables are clad in shingles cut to shape and laid in bands, a different texture from the clapboards below.', at: [2.3, 8.0, 5.55] },
    { label: 'Stained-glass window', note: 'A window of coloured glass lights the stair landing on the side of the house.', at: [4.4, 3.7, 1.0] },
  ],
  build(b) {
    const m = b.variant === 0 ? 1 : b.chance(0.5) ? 1 : -1; // the front gable's side; the turret is on the other
    const paint = b.variant === 0 ? PAINTS[0] : b.pick(PAINTS);
    const body = tint(paint.body, b.range(-0.02, 0.02));
    const upper = tint(paint.upper, b.range(-0.02, 0.02));
    const trim = paint.trim;
    const sashC = paint.sash;
    const slate = tint(b.pick([P.slate, P.slateBlue, tint(P.slate, -0.05)]), b.range(-0.02, 0.02));
    const door = b.pick([P.oak, P.oakDark, tint(sashC, 0.05)]);
    const glass = { frame: sashC, sill: trim, lintel: trim };

    const W = 8.6;
    const D = 10.0;
    const zf = 4.0;
    const zb = zf - D;
    const zc = (zf + zb) / 2;
    const fl = 0.7;
    const f2 = 3.8;
    const eaves = 6.8;

    // the lot
    b.box(15.6, 0.02, 19.6, P.grass, { at: [0, 0, 0], jitter: false });
    pave(b, 1.3, 2.6, P.paving, [-m * 1.8, 0, 8.6]);

    // the main block: clapboards below, shingles above
    b.box(W + 0.1, fl, D + 0.1, P.brickRed, { at: [0, 0, zc] });
    b.box(W, f2 - fl, D, body, { at: [0, fl, zc] });
    b.box(W + 0.12, eaves - f2, D + 0.12, upper, { at: [0, f2, zc] });
    b.box(W + 0.16, 0.18, D + 0.16, trim, { at: [0, f2 - 0.09, zc] });
    courses(b, W, f2 - fl - 0.1, [0, fl, zb], '-z', tint(body, -0.07), 0.3);
    courses(b, D, f2 - fl - 0.1, [m * W / 2, fl, zc], xFace(m), tint(body, -0.07), 0.3);
    courses(b, W, eaves - f2 - 0.3, [0, f2, zb - 0.06], '-z', tint(upper, -0.08), 0.24);
    courses(b, D, eaves - f2 - 0.3, [m * (W / 2 + 0.06), f2, zc], xFace(m), tint(upper, -0.08), 0.24);
    courses(b, D, eaves - f2 - 0.3, [-m * (W / 2 + 0.06), f2, zc], xFace(-m), tint(upper, -0.08), 0.24);
    courses(b, W, eaves - f2 - 0.3, [0, f2, zf + 0.06], '+z', tint(upper, -0.08), 0.24);
    // a steep hipped roof of slate with the cornice and frieze
    b.box(W + 0.3, 0.3, D + 0.3, trim, { at: [0, eaves - 0.3, zc] });
    b.hip(W + 0.9, D + 0.9, 3.9, slate, { at: [0, eaves, zc] });
    b.box(0.12, 0.25, 1.4, P.castIron, { at: [0, eaves + 3.85, zc] }); // iron cresting on the ridge
    // a tall corbelled chimney
    b.chimney(0.9, 5.2, 0.9, P.brickRed, { at: [m * 1.6, eaves + 1.0, zc - 2.0], pots: 2 });
    b.box(1.15, 0.18, 1.15, P.brickRed, { at: [m * 1.6, eaves + 5.0, zc - 2.0] });

    // the front gable wing, on side m, standing forward of the front
    const gw = 4.0;
    const gx = m * (W / 2 - gw / 2);
    const gp = 1.4;
    const gz0 = zf;
    const gz1 = zf + gp;
    b.box(gw, f2 - fl, gp, body, { at: [gx, fl, (gz0 + gz1) / 2] });
    b.box(gw + 0.12, eaves - f2, gp + 0.06, upper, { at: [gx, f2, (gz0 + gz1) / 2 + 0.03] });
    b.box(gw + 0.16, 0.18, gp + 0.1, trim, { at: [gx, f2 - 0.09, (gz0 + gz1) / 2] });
    b.box(gw + 0.25, 0.3, gp + 0.1, trim, { at: [gx, eaves - 0.3, (gz0 + gz1) / 2] });
    courses(b, gw, f2 - fl - 0.1, [gx, fl, gz1], '+z', tint(body, -0.07), 0.3);
    const grise = 3.5;
    pitched(b, gw, 6.0, grise, slate, { at: [gx, eaves, gz1 - 3.0], ridge: 'z', overhang: 0.35, ends: 0.45, wall: upper, thick: 0.12 });
    b.box(gw + 0.2, 0.16, 0.2, trim, { at: [gx, eaves, gz1 + 0.05] });
    // patterned shingles in the gable: a band of diamonds, and a little attic window
    for (let r = 0; r < 2; r++) {
      const y = eaves + 0.5 + r * 0.45;
      const half = (gw / 2) * (1 - (y - eaves + 0.2) / grise);
      const k = Math.floor((half * 2) / 0.36);
      for (let i = 0; i < k; i++) {
        b.box(0.24, 0.24, 0.04, i % 2 ? trim : tint(upper, 0.12), { at: [gx - half + 0.18 + i * 0.36, y, gz1 + 0.02], rot: [0, 0, Math.PI / 4], jitter: false });
      }
    }
    sash(b, 0.8, 0.9, [gx, eaves + 1.5, gz1], '+z', '1/1', { frame: sashC });
    // a wide front window with a transom of small coloured panes, and a pair above
    sash(b, 1.8, 2.2, [gx, fl + 0.6, gz1], '+z', '1/1', glass);
    for (let i = 0; i < 6; i++) b.panel(0.26, 0.3, [0xb5453a, 0xd9b04a, 0x4f7a9a, 0x5f8a4a][i % 4], { at: [gx - 0.75 + i * 0.3, fl + 2.45, gz1], facing: '+z', depth: 0.06 });
    b.panel(1.9, 0.08, sashC, { at: [gx, fl + 2.42, gz1], facing: '+z', depth: 0.07 });
    for (const d of [-0.6, 0.6]) sash(b, 0.85, 1.9, [gx + d, f2 + 0.45, gz1 + 0.06], '+z', '1/1', glass);

    // the round corner turret, on the other front corner
    const tx = -m * (W / 2);
    const tz = zf;
    const tr = 1.45;
    const ttop = eaves + 1.4;
    b.cyl(tr, f2 - fl, body, { at: [tx, fl, tz], segs: 12 });
    b.cyl(tr + 0.07, ttop - f2, upper, { at: [tx, f2, tz], segs: 12 });
    b.cyl(tr + 0.12, 0.18, trim, { at: [tx, f2 - 0.09, tz], segs: 12 });
    b.cyl(tr + 0.2, 0.3, trim, { at: [tx, ttop - 0.3, tz], segs: 12 });
    b.cyl(tr + 0.1, fl, P.brickRed, { at: [tx, 0, tz], segs: 12 });
    b.cone(tr + 0.4, 3.6, slate, { at: [tx, ttop, tz], segs: 12 });
    b.cyl(0.04, 0.9, P.castIron, { at: [tx, ttop + 3.5, tz], segs: 4 });
    b.sphere(0.1, P.castIron, { at: [tx, ttop + 4.1, tz], segs: 6 });
    for (const th of [0, Math.PI / 4, Math.PI / 2]) {
      const a = -m * th;
      const px = tx + Math.sin(a) * (tr + 0.07);
      const pz = tz + Math.cos(a) * (tr + 0.07);
      sash(b, 0.7, 1.9, [px, f2 + 0.5, pz], a, '1/1', { frame: sashC, sill: trim });
      sash(b, 0.7, 2.0, [tx + Math.sin(a) * tr, fl + 0.55, tz + Math.cos(a) * tr], a, '1/1', { frame: sashC });
    }

    // the wraparound porch: across the front from the turret to the gable wing, and down the side
    const ph = 2.9;
    const roofY = fl + ph;
    const pd = 2.2;
    const fx0 = -m * 6.5;
    const fx1 = m * (W / 2 - gw);
    const fcx = (fx0 + fx1) / 2;
    const fw = Math.abs(fx1 - fx0);
    const sz0 = zf;
    const sz1 = zf - 6.0;
    const scx = -m * (W / 2 + pd / 2);
    const floor = tint(P.oakSilver, 0.02);
    // floors on a lattice skirt
    b.box(fw, fl, pd, tint(trim, -0.15), { at: [fcx, 0, zf + pd / 2] });
    b.box(pd, fl, sz0 - sz1, tint(trim, -0.15), { at: [scx, 0, (sz0 + sz1) / 2] });
    b.box(fw + 0.1, 0.07, pd + 0.1, floor, { at: [fcx, fl - 0.02, zf + pd / 2] });
    b.box(pd + 0.1, 0.07, sz0 - sz1, floor, { at: [scx, fl - 0.02, (sz0 + sz1) / 2] });
    b.stairs(1.6, fl, 0.9, 4, floor, { at: [-m * 1.8, 0, zf + pd + 0.45] });
    // turned posts
    const fposts = [fx0 + m * 0.15, -m * 3.6, -m * 2.6, -m * 1.0, fx1 - m * 0.15];
    const sposts = [zf - 1.8, zf - 3.9, sz1 + 0.15];
    for (const x of fposts) turnedPost(b, x, fl, zf + pd - 0.15, ph, trim);
    for (const z of sposts) turnedPost(b, fx0 + m * 0.15, fl, z, ph, trim);
    // beams, spindle friezes and the porch roofs
    b.box(fw, 0.24, 0.2, trim, { at: [fcx, roofY - 0.24, zf + pd - 0.15] });
    b.box(0.2, 0.24, sz0 - sz1 + pd, trim, { at: [fx0 + m * 0.15, roofY - 0.24, (sz0 + sz1 + pd) / 2] });
    const spindles: [number, number, number, number][] = [];
    for (let i = 0; i < Math.floor(fw / 0.33); i++) spindles.push([fx0 + m * (0.3 + i * 0.33), roofY - 0.62, zf + pd - 0.15, 0.32]);
    for (let i = 0; i < Math.floor((sz0 - sz1) / 0.33); i++) spindles.push([fx0 + m * 0.15, roofY - 0.62, zf + pd - 0.4 - i * 0.33, 0.32]);
    sticks(b, spindles, 0.05, trim);
    b.box(fw, 0.05, 0.08, trim, { at: [fcx, roofY - 0.66, zf + pd - 0.15] });
    b.box(0.08, 0.05, sz0 - sz1 + pd, trim, { at: [fx0 + m * 0.15, roofY - 0.66, (sz0 + sz1 + pd) / 2] });
    b.shed(fw + 0.3, pd + 0.4, 0.55, slate, { at: [fcx, roofY, zf + pd / 2 + 0.1], high: '-z' });
    b.shed(pd + 0.4, sz0 - sz1, 0.55, slate, { at: [scx - m * 0.1, roofY, (sz0 + sz1) / 2], high: m > 0 ? '+x' : '-x' });
    // railings with balusters, open at the steps
    const rail = (x0: number, z0: number, x1: number, z1: number) => {
      const len = Math.hypot(x1 - x0, z1 - z0);
      b.group({ at: [(x0 + x1) / 2, fl, (z0 + z1) / 2], rotY: Math.atan2(x1 - x0, z1 - z0) }, () => {
        b.box(0.1, 0.08, len, trim, { at: [0, 0.85, 0] });
        b.box(0.08, 0.06, len, trim, { at: [0, 0.12, 0] });
        const k = Math.floor(len / 0.4);
        sticks(b, Array.from({ length: k - 1 }, (_, i): [number, number, number, number] => [0, 0.14, -len / 2 + ((i + 1) * len) / k, 0.72]), 0.06, trim);
      });
    };
    rail(fposts[0], zf + pd - 0.15, fposts[1], zf + pd - 0.15);
    rail(fposts[1], zf + pd - 0.15, fposts[2], zf + pd - 0.15);
    rail(fposts[3], zf + pd - 0.15, fposts[4], zf + pd - 0.15);
    rail(fx0 + m * 0.15, zf + pd - 0.15, fx0 + m * 0.15, sz1 + 0.15);

    // the front door under the porch: glazed upper panel and a transom
    const dx = -m * 1.8;
    b.panel(1.25, 2.85, trim, { at: [dx, fl, zf], facing: '+z', depth: 0.05 });
    b.panel(1.0, 2.2, door, { at: [dx, fl, zf], facing: '+z', depth: 0.08 });
    b.panel(0.6, 0.8, P.windowDark, { at: [dx, fl + 1.2, zf], facing: '+z', depth: 0.1 });
    b.window(1.0, 0.45, { at: [dx, fl + 2.3, zf], facing: '+z', frame: sashC, border: 0.05 });
    sash(b, 0.85, 1.9, [-m * 0.2, f2 + 0.45, zf + 0.06], '+z', '1/1', glass);

    // the side with the gable wing: a side gable bay at the back and the stair window
    const sx = m * (W / 2);
    const bayZ = zc - 2.4;
    b.box(0.9, f2 - fl, 3.4, body, { at: [sx + m * 0.45, fl, bayZ] });
    b.box(0.96, eaves - f2, 3.46, upper, { at: [sx + m * 0.48, f2, bayZ] });
    b.box(1.0, fl, 3.5, P.brickRed, { at: [sx + m * 0.45, 0, bayZ] });
    pitched(b, 3.4, 3.4, 1.9, slate, { at: [sx - m * 0.75, eaves, bayZ], ridge: 'x', overhang: 0.3, ends: 0.3, wall: upper, thick: 0.12 });
    b.box(0.2, 0.16, 3.6, trim, { at: [sx + m * 1.0, eaves, bayZ] });
    sash(b, 1.0, 2.1, [sx + m * 0.9, fl + 0.55, bayZ], xFace(m), '1/1', glass);
    sash(b, 1.0, 1.9, [sx + m * 0.96, f2 + 0.45, bayZ], xFace(m), '1/1', glass);
    sash(b, 0.6, 0.7, [sx + m * 0.97, eaves + 0.5, bayZ], xFace(m), '1/1', { frame: sashC });
    // the stained-glass stair window, at the landing between the floors
    const sw = 1.1;
    const swz = 1.0;
    b.panel(sw + 0.24, 2.3, trim, { at: [sx, 2.6, swz], facing: xFace(m), depth: 0.05, shape: 'round' });
    const hues = [0xb5453a, 0xd9b04a, 0x4f7a9a, 0x5f8a4a, 0x8a4a8a, 0xe0c890];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) {
        b.panel(sw / 3 - 0.06, 0.42, hues[(r * 3 + c + (r % 2)) % hues.length], { at: [sx + 0, 2.72 + r * 0.46, swz + m * ((c - 1) * (sw / 3))], facing: xFace(m), depth: 0.08, mat: 'glass' });
      }
    }
    sash(b, 0.85, 2.1, [sx, fl + 0.55, zf - 1.3], xFace(m), '1/1', glass);
    // the porch side: windows behind the porch and above
    for (const z of [zf - 2.4, zf - 4.6]) {
      sash(b, 0.85, 2.1, [-m * (W / 2), fl + 0.55, z], xFace(-m), '1/1', glass);
      sash(b, 0.85, 1.9, [-m * (W / 2 + 0.06), f2 + 0.45, z], xFace(-m), '1/1', glass);
    }
    sash(b, 0.85, 1.9, [-m * (W / 2 + 0.06), f2 + 0.45, zb + 1.4], xFace(-m), '1/1', glass);
    // back: the kitchen wing, and windows
    const kw = 4.4;
    const kd = 3.0;
    const kx = -m * (W / 2 - kw / 2 - 0.4);
    b.box(kw, 3.2, kd, body, { at: [kx, 0, zb - kd / 2] });
    courses(b, kw, 3.0, [kx, 0, zb - kd], '-z', tint(body, -0.07), 0.3);
    pitched(b, kw, kd, 1.6, slate, { at: [kx, 3.2, zb - kd / 2], overhang: 0.3, ends: 0.25, wall: upper, thick: 0.1 });
    b.panel(0.9, 2.1, door, { at: [kx + m * 1.2, 0.3, zb - kd], facing: '-z', depth: 0.06 });
    b.stairs(1.2, 0.3, 0.5, 2, floor, { at: [kx + m * 1.2, 0, zb - kd - 0.25], rotY: Math.PI });
    sash(b, 0.8, 1.4, [kx - m * 0.8, 1.0, zb - kd], '-z', '1/1', glass);
    for (const x of [m * 2.4, m * 0.6]) {
      sash(b, 0.85, 2.0, [x, fl + 0.6, zb], '-z', '1/1', glass);
      sash(b, 0.85, 1.8, [x, f2 + 0.45, zb - 0.06], '-z', '1/1', glass);
    }

    // the lot: a low iron fence, a tree, a carriage step
    b.box(15.4, 0.25, 0.2, P.brownstone, { at: [0, 0, 9.6] });
    shadeTree(b, b.range(6.4, 7.0), { at: [m * 5.6, 0, -7.6], kind: 'round' });
    shadeTree(b, b.range(1.2, 1.6), { at: [m * 6.2, 0, 7.4], kind: 'bush', color: P.hedge });
    shadeTree(b, b.range(1.0, 1.4), { at: [m * 4.0, 0, 7.6], kind: 'bush', color: tint(P.hedge, 0.05) });
  },
};
