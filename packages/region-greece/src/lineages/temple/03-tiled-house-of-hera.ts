import { BufferGeometry, Float32BufferAttribute } from 'three';
import { P, tint, type BuildingDef } from '@ah/kit';
import { ASH, Q, SHADE, bx, pot } from './shared';

type Side = '+z' | '-z' | '+x' | '-x';

/*
 * The Old Temple on Temple Hill, 33.2 x 10.9 m, on a low footing, with a small altar in front.
 * Hall from z = -18.6 to 14.6; altar at z = 19.5.
 */
const W = 10.9, L = 33.2, Z = -2, T = 0.62, F = 0.3, WH = 5.2, OV = 0.55;
/** Tiles lie at a slope of about 1 in 7. */
const RH = (W / 2 + OV) / 7 + 0.05;

const def: BuildingDef = {
  id: 'tiled-house-of-hera',
  name: 'Tiled house of the god',
  style: 'Early Archaic (Corinthian)',
  date: 'c. 675 BC',
  summary:
    'A plain long hall, and a great change. It has squared stone in its walls and fired clay tiles on its roof, the first after the Bronze Age that can be dated with some certainty. Builders of Corinth are credited with the new roof, though they may have copied an earlier one elsewhere. Such weight called for straight walls and heavy timber. No outer columns are known, so none are shown.',
  materials: ['Squared poros limestone', 'Mud brick, by one view', 'Fired clay tiles', 'Timber', 'Painted lime plaster'],
  modelledOn:
    'The Old Temple on Temple Hill, Corinth, built between about 680 and soon after 650 BC and burnt in the next century. Only thrown-out blocks and tiles were found (Mary Roebuck 1954; Henry Robinson, 1968 to 1978; studies by Robin Rhodes and Philip Sapirstein). No wall was found in place, so the size here, about 33 by 11 m, is an estimate. Wall height, posts and the place of the panels are assumed.',
  influences: ['corinthian-tile'],
  lookFor: [
    { label: 'The first clay tiles', note: 'Each tile joins a hollow pan and a raised cover in one piece, about 65 cm square. They only fit one way, so the whole house had to be measured out to suit them.', at: [3.2, 6.2, 4] },
    { label: 'Black tiles among the pale', note: 'About one tile in five was painted black. They made some pattern, perhaps stripes. The stripes here are one way to lay them.', at: [2.6, 6.3, -4] },
    { label: 'Roof sloped on every side', note: 'Special tiles made for the hips show that the roof had sloping ends and almost certainly no gables. The temple gable came later.', at: [0, 6.1, 13.8] },
    { label: 'Squared blocks', note: 'Small blocks of equal height, light enough for two men. Mary Roebuck thought only the foot of the wall was stone, with mud brick above. Later study favours stone to the top.', at: [5.5, 2, 6] },
    { label: 'Painted panels', note: 'Pieces of white plaster with coloured edges were found in the rubbish. What the panels showed is not known. They are left as plain fields.', at: [5.5, 3.6, -2] },
  ],
  build(b) {
    const cut = b.cutaway, st = P.porosStone, x = W / 2, z0 = Z - L / 2, z1 = Z + L / 2;
    b.box(W + 0.9, F, L + 0.9, tint(st, -0.07), { at: [0, 0, Z], ...Q });
    bx(b, -x + T, x - T, F, F + 0.05, z0 + T, z1 - T, tint(P.rendzinaSoil, 0.08));
    // ---- walls of small squared blocks
    const long = (side: Side, h: number, stones: number) => b.ashlar(T, h, L - T * 2, st, { at: [(side === '+x' ? 1 : -1) * (x - T / 2), F, Z], manner: 'block', course: 0.44, stone: 1.5, stones, only: [side], ...Q });
    long('-x', WH, 210);
    long('+x', cut ? 1.35 : WH, cut ? 90 : 210);
    b.ashlar(W, WH, T, st, { at: [0, F, z0 + T / 2], manner: 'block', course: 0.44, stone: 1.5, stones: 90, only: ['-z', '+x', '-x'], ...Q });
    b.ashlar(W, WH, T, st, { at: [0, F, z1 - T / 2], manner: 'block', course: 0.44, stone: 1.5, stones: 90, only: ['+z', '+x', '-x'], openings: [{ w: 2, h: 3.5, through: true, color: null }], ...Q });
    // door: frame, and two leaves standing open
    for (const s of [1, -1]) {
      b.box(0.22, 3.5, 0.72, P.oak, { at: [s * 1.02, F, z1 - T / 2], ...Q });
      b.box(0.08, 3.3, 0.9, P.oakDark, { at: [s * 0.94, F + 0.05, z1 - T - 0.45], ...Q });
    }
    b.box(2.7, 0.3, 0.76, P.oak, { at: [0, F + 3.5, z1 - T / 2], ...Q });
    if (!cut) b.box(1.8, 3.4, 0.04, SHADE, { at: [0, F, z1 - T - 0.95], ...Q });
    b.box(2.6, 0.15, 0.7, tint(st, -0.03), { at: [0, 0, z1 + 0.8], ...Q });
    // ---- plaster panels with a coloured edge
    const panel = (at: [number, number, number], facing: Side, w: number, i: number) => {
      const n = facing === '+z' ? [0, 0, 1] : [facing === '+x' ? 1 : -1, 0, 0], c = i % 2 ? P.frescoRed : P.black;
      b.panel(w, 1.7, P.stucco, { at, facing, depth: 0.05, ...Q });
      for (const v of [0.1, 1.48]) b.panel(w - 0.2, 0.12, c, { at: [at[0] + n[0] * 0.05, at[1] + v, at[2] + n[2] * 0.05], facing, depth: 0.03, ...Q });
      b.panel(w - 0.9, 0.86, i % 2 ? P.frescoOchre : P.frescoRed, { at: [at[0] + n[0] * 0.05, at[1] + 0.42, at[2] + n[2] * 0.05], facing, depth: 0.03, ...Q });
    };
    const lowSide = !cut;
    for (let i = 0; i < 7; i++) {
      const z = z0 + 2.9 + i * 4.57;
      panel([-x - 0.02, F + 2.7, z], '-x', 2.9, i);
      if (lowSide) panel([x + 0.02, F + 2.7, z], '+x', 2.9, i);
    }
    for (const s of [1, -1]) panel([s * 3.3, F + 2.7, z1 + 0.02], '+z', 2.6, 1);
    // ---- timber inside: two rows of posts on stone bases, beams, rafters
    for (const s of [1, -1]) {
      for (let i = 0; i < 6; i++) {
        const z = z0 + 4 + i * 5;
        b.box(0.62, 0.16, 0.62, st, { at: [s * 2.15, F + 0.05, z], ...Q });
        b.box(0.32, WH - 0.3, 0.32, P.oak, { at: [s * 2.15, F + 0.21, z], ...Q });
      }
      b.box(0.34, 0.38, L - T * 2, P.oakDark, { at: [s * 2.15, F + WH - 0.09, Z], ...Q });
    }
    for (let i = 0; i < 6; i++) b.box(W - T, 0.32, 0.3, P.oak, { at: [0, F + WH + 0.02 - 0.32, z0 + 4 + i * 5], ...Q });
    // ---- the roof: hipped, in pale tiles with black ones among them
    const yr = F + WH + 0.12, X = x + OV, hl = L / 2 + OV, ridge = L - W;
    b.box(W, 0.14, 0.62, tint(st, 0.02), { at: [0, F + WH, z1 - 0.31], ...Q });
    b.box(W, 0.14, 0.62, tint(st, 0.02), { at: [0, F + WH, z0 + 0.31], ...Q });
    for (const s of cut ? [-1] : [1, -1]) b.box(0.62, 0.14, L - 1.24, tint(st, 0.02), { at: [s * (x - 0.31), F + WH, Z], ...Q });
    const stripe = (p0: [number, number, number], p1: [number, number, number]) => b.beam(p0, p1, 0.62, 0.17, tint(P.black, 0.1), Q);
    const y = (d: number) => yr + 0.12 + RH * (1 - d / X); // level of the slope at d metres from the ridge line
    if (!cut) b.tileRoof(L, W, RH, P.corinthTile, { at: [0, yr, Z], rotY: Math.PI / 2, form: 'hip', ridgeLen: ridge, overhang: OV, pitch: 0.62, wall: false, ...Q });
    else {
      // the south slope and the back hip only, laid from plain slabs with cover ridges
      const tile = P.corinthTile, th = 0.12, r = ridge / 2;
      b.group({ at: [0, yr, Z] }, () => {
        const flat = (pts: [number, number, number][], k: number) => { // a flat piece of roof, given its corners
          const [p, q, s, t] = pts;
          b.add(slab(p, q, s, t ?? s, th), k, Q);
        };
        flat([[-X, 0, -hl], [-X, 0, hl], [0, RH, r], [0, RH, -r]], tile);
        flat([[0, 0, -hl], [-X, 0, -hl], [0, RH, -r], [0, RH, -r]], tile);
        flat([[-X, 0, hl], [0, 0, hl], [0, RH, r], [0, RH, r]], tile);
        for (let i = 0; i < 52; i++) { const z = -hl + 0.33 + i * 0.66, d = Math.max(0, Math.abs(z) - r) / (hl - r) * X; b.beam([-X, th + 0.03, z], [-d, th + 0.03 + RH * (1 - d / X), z], 0.16, 0.08, tint(tile, 0.05), Q); }
        for (const s of [1, -1]) for (let i = 0; i < 8; i++) { const px = -0.33 - i * 0.66; b.beam([px, th + 0.03, s * hl], [px, th + 0.03 + RH * (1 - Math.abs(px) / X), s * (hl - (hl - r) * (1 - Math.abs(px) / X))], 0.16, 0.08, tint(tile, 0.05), Q); }
      });
      // rafters on the open side
      for (let i = 0; i < 11; i++) { const z = Z - 13 + i * 2.6, d = Math.max(0, Math.abs(z - Z) - r) / (hl - r) * X; b.beam([x, yr, z], [d, yr + RH * (1 - d / X) - 0.1, z], 0.18, 0.2, P.oak, Q); }
      b.box(0.24, 0.26, ridge, P.oak, { at: [0, yr + RH - 0.3, Z], ...Q });
    }
    for (let i = 0; i < 11; i++) {
      const z = Z - 15.5 + i * 3.1, d = (Math.max(0, Math.abs(z - Z) - ridge / 2 + 0.35) / (hl - ridge / 2)) * X + 0.2;
      for (const s of cut ? [-1] : [1, -1]) stripe([s * X, y(X), z], [s * d, y(d), z]);
    }
    // ---- inside: a stone base with a draped block, benches of gifts, the bronze
    b.box(1.7, 0.6, 1.3, st, { at: [0, F + 0.05, z0 + 3], ...Q });
    b.loose(() => {
      b.box(0.75, 1.5, 0.6, P.frescoRed, { at: [0, F + 0.65, z0 + 3], ...Q });
    });
    for (const s of [-1, 1]) b.box(0.6, 0.45, 9, tint(st, -0.03), { at: [s * (x - T - 0.32), F + 0.05, z0 + 6.5], ...Q });
    for (let i = 0; i < 7; i++) pot(b, [-x + T + 0.32, F + 0.5, z0 + 2.8 + i * 1.2], 0.35 + (i % 3) * 0.1, i % 3 === 1 ? P.bronze : tint(P.terracotta, 0.1));
    for (let i = 0; i < 4; i++) pot(b, [x - T - 0.32, F + 0.5, z0 + 3.4 + i * 1.7], 0.3 + (i % 2) * 0.12, tint(P.terracotta, 0.06));
    b.box(1.1, 0.3, 1.1, P.citadelStone, { at: [0, F + 0.05, Z + 2], ...Q });
    b.box(0.9, 0.05, 0.9, ASH, { at: [0, F + 0.35, Z + 2], ...Q });
    // ---- the altar in front
    b.box(3.4, 0.2, 2, tint(st, -0.06), { at: [0, 0, 19.4], ...Q });
    b.box(2.6, 0.75, 1.1, st, { at: [0, 0.2, 19.6], ...Q });
    b.box(2.2, 0.08, 0.8, ASH, { at: [0, 0.95, 19.6], ...Q });
    b.collider(W + 0.5, L + 0.5, { at: [0, 0, Z] }).collider(3.2, 1.8, { at: [0, 0, 19.4] });
  },
};
export default def;

/** A flat four-sided (or three-sided) sheet of even thickness, its corners given anticlockwise from above. */
function slab(p: V, q: V, r: V, s: V, th: number) {
  const up = (v: V): V => [v[0], v[1] + th, v[2]], pos: number[] = [];
  const quad = (a: V, c: V, d: V, e: V) => pos.push(...a, ...c, ...d, ...a, ...d, ...e);
  quad(up(p), up(q), up(r), up(s));
  quad(s, r, q, p);
  for (const [a, c] of [[p, q], [q, r], [r, s], [s, p]]) quad(a, c, up(c), up(a));
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}
type V = [number, number, number];
