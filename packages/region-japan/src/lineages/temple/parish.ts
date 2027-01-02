import { P, bays, bracketBandHeight, curvedRoofHeight, mix, pine, stoneLantern, tint, type Builder, type CurvedRoofOpts, type Vec3 } from '@ah/kit';
import { SIDES, Tri, bonsho, lightRoof, onSide, panelDoors, plankDoors, posts, ringPts, shoji, slab, stepStones } from './shared';

/*
 * The parish temple of 1652: the hall, bell tower, drum tower, gate, priests' house, scripture store,
 * walls and graves, built once from fixed numbers for `parish-temple` and `kindergarten-temple`.
 * The options are what changed: the gate (1840), the bell (1942, 1949), the tiles and the stiffened
 * walls (2010). Those pieces are built last and without jitter.
 */

export interface ParishOpts {
  /** The carved two-storey gate given in 1840, in place of the first plain one. */
  bigGate: boolean;
  bell: 'old' | 'stones' | 'new';
  /** Re-tiled, and the walls stiffened. */
  retiled: boolean;
  /** The temple of 1968: some graves, the garden and the well have made way for new buildings. */
  modern: boolean;
}

export const HALL = { x: 0, z: -10, W: 19.6, D: 16.5, floor: 1.2, H: 3.9 };
const br = { size: 0.32, tiers: 2 as const };
export const HALL_ROOF_Y = HALL.floor + HALL.H + bracketBandHeight(br) + 0.2;
const RISE = 5.2;
const hallRoof: CurvedRoofOpts = { overhang: 2.4, drop: 0.7, sag: 0.3, upturn: 0.2, sweep: 1, gableAt: 0.36, verge: 1.0 };
/** Front edge of the hall's wall and of the porch (kohai) roof. */
export const HALL_F = HALL.z + HALL.D / 2;
export const PORCH_F = HALL_F + 4.9;
export const GATE_Z = 26.3;
export const BELL_AT: Vec3 = [17.6, 0, 17];
export const DRUM_AT: Vec3 = [-18.4, 0, 25.4];
export const KURI = { x: -18.1, z: -12, w: 9.2, d: 14 };

const wood = mix(P.hinokiAged, P.sugiBoard, 0.5);
const white = P.shikkui;
const stone = P.ishigaki;
const tileOld = mix(P.ibushiTileOld, P.ibushiTile, 0.35);
const ridgeOld = tint(P.ibushiTileOld, -0.05);

export function parish(b: Builder, o: ParishOpts): void {
  const small = { sag: 0.24, upturn: 0.1, ridgeColor: ridgeOld };

  // ---- the main hall: a wide veranda, seven bays of sliding screens and doors, white plaster above
  b.group({ at: [HALL.x, 0, HALL.z] }, () => {
    const { W, D, floor: f, H } = HALL;
    const xs = bays([2.6, 2.8, 2.9, 3.0, 2.9, 2.8, 2.6]), zs = bays([2.75, 2.75, 2.75, 2.75, 2.75, 2.75]);
    b.box(W + 3.8, 0.24, D + 3.8, stone);
    b.veranda(W, D, 1.65, wood, { only: ['+z', '+x', '-x'], h: f - 0.05, spacing: 3.3, stones: null });
    b.box(W - 0.2, f - 0.15, D - 0.2, tint(P.sugiBoard, -0.2), { at: [0, 0.1, 0] });
    b.box(W, H, D, white, { at: [0, f, 0] });
    posts(b, ringPts(xs, zs), 0.19, f, H, wood, 5);
    for (const [y, t] of [[f, 0.22], [f + 2.45, 0.24], [f + H - 0.28, 0.28]]) b.box(W + 0.34, t, D + 0.34, wood, { at: [0, y, 0] });
    onSide(b, '+z', W, D, () => {
      for (let i = 0; i < 7; i++) {
        const c = (xs[i] + xs[i + 1]) / 2, w = xs[i + 1] - xs[i] - 0.4;
        if (i >= 2 && i <= 4) panelDoors(b, c, f + 0.22, w, 2.2, wood);
        else for (const s of [-1, 1]) shoji(b, c + (s * w) / 4, f + 0.22, w / 2, 2.2, wood, s > 0 ? 0.09 : 0.05, 0.3, [3, 3]);
      }
    });
    for (const s of ['+x', '-x'] as const) {
      onSide(b, s, W, D, () => {
        const k = s === '+x' ? -1 : 1; // towards the front
        for (let i = 0; i < 6; i++) {
          const c = k * (6.875 - i * 2.75);
          if (i < 3) shoji(b, c, f + 0.22, 2.32, 2.2, wood, 0.06, 0.3, [6, 4]);
          else if (i === 4) plankDoors(b, c, f + 0.2, 1.9, 2.2, tint(wood, -0.06), wood);
        }
      });
    }
    onSide(b, '-z', W, D, () => {
      plankDoors(b, 0, f + 0.2, 2.2, 2.2, tint(wood, -0.06), wood);
      for (const x of [-5.7, 5.7]) shoji(b, x, f + 1.0, 1.9, 1.1, wood, 0.05, 0, [5, 4]);
    });
    b.bracketBand(W, D, wood, { at: [0, f + H, 0], ...br, xs, zs: [zs[0], zs[2], zs[4], zs[6]], perBay: 0, only: ['+z'] });
    // along the sides, deep in the shadow of the eave, only the beam the brackets carry and a plate
    const by0 = f + H, bh = bracketBandHeight(br);
    b.sym((s) => b.box(0.18, 0.2, D + 1.0, wood, { at: [s * (W / 2 + 0.55), by0 + bh - 0.22, 0] }));
    for (const z of [zs[2], zs[4], zs[6]]) b.box(W + 1.2, bh - 0.3, 0.26, wood, { at: [0, by0 + 0.08, z] });
    b.box(W - 0.1, 0.65, D - 0.1, white, { at: [0, f + H, 0] });
    // the porch over the steps (kohai): two posts, a bowed beam with elephant-nosed ends, wide timber steps
    const pz = D / 2 + 3.9, px = 4.35;
    b.stairs(8.0, f - 0.05, 1.9, 5, wood, { at: [0, 0.02, D / 2 + 1.65 + 0.95] });
    const py = 3.95;
    for (const s of [1, -1]) {
      b.box(0.66, 0.24, 0.66, stone, { at: [s * px, 0, pz] });
      b.box(0.34, py - 0.24, 0.34, wood, { at: [s * px, 0.24, pz] });
      // the nose: a curling trunk carved on the beam's end
      b.extrude([[0, 0], [0.5, 0.02], [0.78, -0.16], [0.98, -0.04], [0.96, 0.2], [0.72, 0.36], [0.4, 0.46], [0, 0.48]].map(([u, v]) => [s * u, v] as [number, number]), 0.24, tint(wood, 0.06), { at: [s * (px + 0.16), py - 0.62, pz] });
      b.extrude([[0, 0], [0.4, 0.02], [0.62, -0.12], [0.78, 0], [0.74, 0.2], [0.3, 0.4], [0, 0.42]], 0.24, tint(wood, 0.06), { at: [s * px, py - 0.6, pz + 0.16], rotY: -Math.PI / 2 });
      b.box(0.24, 0.3, pz - D / 2, wood, { at: [s * px, py - 0.4, (pz + D / 2) / 2] });
    }
    // the bowed beam and the carved frog-leg strut on it
    b.extrude([[-px, 0], [-px * 0.7, 0.1], [0, 0.16], [px * 0.7, 0.1], [px, 0], [px, 0.42], [0, 0.56], [-px, 0.42]], 0.26, wood, { at: [0, py - 0.62, pz] });
    b.extrude([[-0.85, 0], [-0.45, 0.1], [0, 0.2], [0.45, 0.1], [0.85, 0], [0.5, 0.34], [0.2, 0.52], [-0.2, 0.52], [-0.5, 0.34]], 0.2, tint(wood, 0.1), { at: [0, py - 0.08, pz] });
  });
  b.collider(HALL.W, HALL.D, { at: [HALL.x, 0, HALL.z] });

  // ---- the priests' house (kuri): its gable to the front, the kitchen frame showing in white plaster
  b.group({ at: [KURI.x, 0, KURI.z] }, () => {
    const { w, d } = KURI, h = 3.3;
    b.box(w, 0.35, d, stone);
    b.box(w, h - 0.35, d, white, { at: [0, 0.35, 0] });
    b.box(w + 0.08, 1.2, d + 0.08, tint(P.sugiBoard, -0.05), { at: [0, 0.3, 0] });
    posts(b, ringPts([-4.6, -2.3, 0, 2.3, 4.6], [-7, -3.5, 0, 3.5, 7]).filter(([x, z]) => z > -7 || Math.abs(x) > 4), 0.12, 0.3, h - 0.3, wood, 4);
    for (const y of [2.35, h - 0.22]) b.box(w + 0.2, 0.2, d + 0.2, wood, { at: [0, y, 0] });
    onSide(b, '+z', w, d, () => {
      slab(b, -1.15, 0.35, 1.9, 2.0, 0.03, P.black);
      for (const s of [-1, 1]) shoji(b, -1.15 + s * 0.72, 0.38, 0.5, 1.95, wood, 0.05, 0.4, [2, 4]);
      for (const c of [1.15, 3.45, -3.45]) shoji(b, c, 0.9, 2.0, 1.42, wood, 0.11, 0.2, [6, 4]);
    });
    for (const s of ['+x', '-x'] as const) onSide(b, s, w, d, () => {
      for (const c of [-5.2, -1.75, 1.75, 5.2]) shoji(b, c, 1.3, 2.0, 1.0, wood, 0.1, 0, [6, 3]);
    });
    onSide(b, '-z', w, d, () => plankDoors(b, 1.15, 0.35, 1.5, 1.95, tint(wood, -0.06), wood));
    const rise = 3.5;
    lightRoof(b, w, d, rise, tileOld, { at: [0, h, 0], form: 'gable', ridge: 'z', overhang: 0.95, drop: 0.3, verge: 0.95, ...small, upturn: 0, sag: 0.14, ridgeH: 0.4, barge: wood, bargeH: 0.36, wall: white });
    // the beams and struts of the kitchen roof, seen in the front gable
    const T = new Tri();
    const z = d / 2 + 0.02;
    for (const [y, hw] of [[0.55, 3.7], [1.4, 2.6], [2.2, 1.45]]) T.box(-hw, hw, h + y, h + y + 0.24, z, z + 0.14);
    for (const x of [-3, -1.8, -0.6, 0.6, 1.8, 3]) T.box(x - 0.07, x + 0.07, h, h + (Math.abs(x) > 2.4 ? 0.6 : Math.abs(x) > 1 ? 1.45 : 2.5), z, z + 0.1);
    T.put(b, wood);
    // the little raised roof that lets the smoke out
    b.box(1.3, 0.75, 2.4, wood, { at: [0, h + rise - 0.15, 0] });
    b.gable(1.4, 2.5, 0.5, tileOld, { at: [0, h + rise + 0.6, 0], ridge: 'z', overhang: 0.4, thick: 0.1, wall: white });
  });
  b.collider(KURI.w, KURI.d, { at: [KURI.x, 0, KURI.z] });
  // the covered way from the house to the hall
  b.box(3.6, 0.16, 1.5, wood, { at: [-11.9, 1.0, -13.5] });
  b.gable(2.6, 1.7, 0.55, tileOld, { at: [-11.8, 3.25, -13.5], ridge: 'x', overhang: 0.25, thick: 0.1 });

  // ---- the store for the scriptures: a small square fireproof house in white plaster
  b.group({ at: [18.2, 0, -13.5] }, () => {
    b.box(6.2, 0.6, 6.2, stone);
    b.box(4.8, 3.6, 4.8, white, { at: [0, 0.6, 0] });
    b.box(4.9, 0.5, 4.9, P.namako, { at: [0, 0.6, 0] });
    b.box(1.8, 0.4, 0.8, stone, { at: [0, 0, 3.4] });
    onSide(b, '+z', 4.8, 4.8, () => plankDoors(b, 0, 0.65, 1.5, 2.1, tint(P.sugiBoard, -0.08), wood));
    for (const s of ['+x', '-x', '-z'] as const) onSide(b, s, 4.8, 4.8, () => slab(b, 0, 2.2, 0.8, 0.8, 0.08, wood));
    lightRoof(b, 4.8, 4.8, 2.3, tileOld, { at: [0, 4.25, 0], form: 'pyramid', overhang: 1.2, drop: 0.35, ...small, soffit: white });
  });
  b.collider(4.8, 4.8, { at: [18.2, 0, -13.5] });

  // ---- the drum tower at the street corner, whose drum called the hours of service
  b.group({ at: DRUM_AT }, () => {
    b.box(5.0, 0.7, 5.0, stone);
    b.box(4.2, 5.2, 4.2, white, { at: [0, 0.7, 0] });
    b.box(4.3, 1.5, 4.3, tint(P.sugiBoard, -0.08), { at: [0, 0.7, 0] });
    b.eaveSkirt(4.2, 4.2, 0.85, 0.5, tileOld, { at: [0, 3.4, 0], sag: 0.1, segs: 2, ridgeColor: ridgeOld });
    for (const s of SIDES) onSide(b, s, 4.2, 4.2, () => {
      slab(b, 0, 4.45, 1.9, 1.0, 0.03, P.black);
      const T = new Tri();
      for (let i = 0; i < 6; i++) T.box(-0.95 + i * 0.36, -0.85 + i * 0.36, 4.45, 5.45, 0.03, 0.1, false);
      T.put(b, white);
    });
    b.box(4.4, 0.2, 4.4, wood, { at: [0, 5.7, 0] });
    lightRoof(b, 4.2, 4.2, 1.9, tileOld, { at: [0, 5.95, 0], ridge: 'x', overhang: 1.0, drop: 0.3, gableAt: 0.3, verge: 0.45, ...small, ridgeH: 0.34, barge: wood, wall: white });
  });
  b.collider(4.4, 4.4, { at: DRUM_AT });

  // ---- the bell tower: four leaning posts on a stone base, open all round
  b.group({ at: BELL_AT }, () => {
    b.terrace(5.0, 5.0, 1.0, stone, { stairs: ['-x'], stairW: 1.3 });
    for (const x of [1, -1]) for (const z of [1, -1]) b.beam([x * 1.75, 1.0, z * 1.75], [x * 1.45, 4.5, z * 1.45], 0.28, 0.28, wood);
    for (const [y, r] of [[1.55, 1.7], [3.55, 1.55], [4.3, 1.5]]) for (const s of [1, -1]) {
      if (y > 2) b.box(2 * r + 0.7, 0.2, 0.14, wood, { at: [0, y, s * r] });
      b.box(0.14, 0.2, 2 * r + 0.7, wood, { at: [s * r, y, 0] });
    }
    b.box(3.3, 0.3, 0.3, wood, { at: [0, 4.35, 0] });
    lightRoof(b, 3.0, 3.0, 1.9, tileOld, { at: [0, 4.65, 0], ridge: 'x', overhang: 1.5, drop: 0.42, gableAt: 0.3, verge: 0.5, ...small, ridgeH: 0.34, soffit: wood, barge: wood, wall: white });
  });
  b.collider(4.4, 4.4, { at: BELL_AT });

  // ---- the plastered walls round the precinct
  const wall = { cap: 'tile' as const, capColor: tileOld, color: P.shikkuiAged, t: 0.42 };
  const run = (x0: number, x1: number, z: number) => {
    b.plasterWall(x1 - x0, 1.9, { at: [(x0 + x1) / 2, 0, z], ...wall });
    b.collider(x1 - x0, 0.5, { at: [(x0 + x1) / 2, 0, z] });
  };
  run(-15.9, -5.3, GATE_Z);
  run(5.3, 23.3, GATE_Z);
  run(-23.3, 23.3, -31.3);
  b.sym((s) => b.plasterWall(57.6, 1.9, { at: [s * 23.3, 0, -2.5], ...wall, facing: s > 0 ? '+x' : '-x' }));
  b.sym((s) => b.collider(0.5, 57.6, { at: [s * 23.3, 0, -2.5] }));

  // ---- the approach: a broad flagged way from the gate to the steps, two lanterns, an old pine
  const F = new Tri();
  for (let i = 0; i < 13; i++) for (const s of [-1, 1]) {
    const z0 = PORCH_F + 0.2 + i * 1.42;
    const x0 = s > 0 ? 0.04 : -1.3;
    F.quad([x0, 0.07, z0 + 1.34], [x0 + 1.26, 0.07, z0 + 1.34], [x0 + 1.26, 0.07, z0], [x0, 0.07, z0]);
  }
  b.box(2.6, 0.05, 13 * 1.42 - 0.08, tint(stone, -0.12), { at: [0, 0, PORCH_F + 0.2 + 6.5 * 1.42 - 0.04] });
  F.put(b, tint(stone, 0.07));
  for (const s of [1, -1]) stoneLantern(b, 'kasuga', [s * 5.2, 0, 5.2], { h: 2.3, lit: true });
  pine(b, 6, [6.8, 0, 19.2], { seed: 12, lean: 0.2 });

  // ---- the graves behind the hall: rows of upright stones on kerbs
  const K = new Tri(), G1 = new Tri(), G2 = new Tri();
  const row = (x0: number, x1: number, z: number) => {
    K.box(x0 - 0.5, x1 + 0.5, 0, 0.22, z - 0.45, z + 0.45);
    const n = Math.round((x1 - x0) / 1.4);
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, h = 0.85 + ((i * 7 + Math.round(z * 3)) % 5) * 0.12, w = 0.17;
      ((i * 3 + Math.round(z)) % 4 ? G1 : G2).box(x - w, x + w, 0.22, 0.22 + h, z - w, z + w);
    }
  };
  for (const z of [-24.2, -26.6, -29.0]) row(-20.5, 12.5, z);
  K.put(b, tint(stone, -0.05));
  b.lasting(() => { G1.put(b, tint(stone, 0.05)); });
  b.lasting(() => { G2.put(b, P.ishigakiMoss); });

  // ---- what the later centuries moved out of the way
  if (!o.modern) {
    // the priests' garden and well, and the ground where the graves of the wealthier families stood
    stepStones(b, [[-9, 0, 9], [-10.6, 0, 7.6], [-12, 0, 5.8], [-13.4, 0, 3.8], [-14.8, 0, 1.6], [-16.4, 0, -0.6], [-18, 0, -2.6]], 0.55, stone);
    pine(b, 4.4, [-17.5, 0, 12.5], { seed: 4 });
    pine(b, 3.2, [-12.6, 0, 16], { seed: 9, rotY: 2.2 });
    for (const [x, z, r] of [[-19.6, 8, 0.9], [-20.6, 9.4, 0.7], [-15.6, 10, 0.6]]) b.blob(r, stone, { at: [x, r * 0.35, z], detail: 0, stretch: [1.2, 0.9, 0.9] });
    for (const [x, z, r] of [[-20.8, 15.5, 1.0], [-19.2, 17, 0.8], [-14.6, 7, 0.75], [-21, 5, 0.9]]) b.blob(r, P.hedge, { at: [x, r * 0.45, z], stretch: [1.15, 0.75, 1.1], detail: 0 });
    b.box(1.5, 0.7, 1.5, stone, { at: [-14.4, 0, 0.6] });
    b.box(1.1, 0.02, 1.1, P.black, { at: [-14.4, 0.7, 0.6], jitter: false });
    for (const x of [-15.2, -13.6]) b.box(0.12, 2.2, 0.12, wood, { at: [x, 0, 0.6] });
    b.gable(2.0, 1.5, 0.5, P.kokera, { at: [-14.4, 2.2, 0.6], ridge: 'x', overhang: 0.25, thick: 0.08 });
    const A = new Tri(), B = new Tri();
    for (const [x, z] of [[17, -24.4], [20.2, -24.6], [17.2, -28], [20.4, -28.2]]) {
      A.box(x - 0.9, x + 0.9, 0, 0.35, z - 0.9, z + 0.9);
      B.box(x - 0.42, x + 0.42, 0.35, 0.7, z - 0.42, z + 0.42);
      B.box(x - 0.26, x + 0.26, 0.7, 2.0, z - 0.26, z + 0.26);
    }
    A.put(b, stone);
    b.lasting(() => { B.put(b, tint(stone, 0.05)); });
  }

  // ---- the gate
  b.group({ at: [0, 0, GATE_Z] }, () => {
    const q = { jitter: false as const };
    if (!o.bigGate) {
      // the first gate: two main posts and two behind, a tiled gable roof, plain walls to either side
      posts(b, [[-1.7, 0.3], [1.7, 0.3]], 0.22, 0, 3.4, wood, 4);
      posts(b, [[-1.7, -1.5], [1.7, -1.5]], 0.15, 0, 3.2, wood, 4);
      b.box(4.6, 0.34, 0.3, wood, { at: [0, 3.0, 0.3], ...q });
      b.sym((s) => b.box(0.18, 0.24, 2.9, wood, { at: [s * 1.7, 3.2, -0.5], ...q }));
      b.sym((s) => b.box(0.1, 2.7, 1.45, tint(wood, -0.06), { at: [s * 1.42, 0.1, -0.55], ...q }));
      b.box(3.4, 0.12, 0.6, stone, { at: [0, 0, 0.3], ...q });
      lightRoof(b, 4.0, 2.6, 1.4, tileOld, { at: [0, 3.5, -0.45], form: 'gable', ridge: 'x', overhang: 0.95, drop: 0.32, verge: 0.6, ...small, ridgeH: 0.36, barge: wood, wall: white, ...q });
      b.sym((s) => b.plasterWall(3.5, 1.9, { at: [s * 3.6, 0, 0], ...wall, ...q }));
      return;
    }
    // the gate of 1840: two storeys and two roofs, three bays by two, a balcony round the upper room
    const w = 8.4, d = 4.6, base = 0.4, h = 3.7;
    const xs = bays([2.6, 3.2, 2.6]), zs = [-d / 2, 0, d / 2];
    b.terrace(w + 1.8, d + 1.6, base, stone, { stairs: ['+z', '-z'], stairW: 4, ...q });
    posts(b, xs.flatMap((x) => zs.map((z) => [x, z] as [number, number])), 0.21, base, h, wood, 5);
    for (const z of zs) for (const y of [base + h - 0.32, base + h - 0.95]) b.box(w + 0.5, 0.24, 0.2, wood, { at: [0, y, z], ...q });
    b.sym((s) => b.box(0.2, 0.24, d + 0.5, wood, { at: [(s * w) / 2, base + h - 0.32, 0], ...q }));
    b.sym((s) => b.box(2.4, h - 1, 0.1, tint(P.sugiBoard, -0.04), { at: [s * 2.9, base, 0], ...q }));
    b.sym((s) => b.box(0.12, 2.75, 1.5, tint(wood, -0.05), { at: [s * 1.45, base, -0.85], ...q }));
    // carved panels over the openings: abstract, in relief
    const C = new Tri();
    for (let i = 0; i < 9; i++) for (const z of [d / 2 + 0.1, -d / 2 - 0.1]) {
      const x = -1.35 + i * 0.34, s = z > 0 ? 1 : -1, y = base + h - 0.68;
      C.quad([x - s * 0.13, y - 0.05, z], [x + s * 0.13, y + 0.05 * (i % 2), z], [x + s * 0.1, y + 0.32, z], [x - s * 0.12, y + 0.24 + 0.06 * (i % 3), z]);
    }
    C.put(b, tint(P.keyaki, 0.12), q);
    const w2 = 7.4, d2 = 3.7;
    const eave = base + h - 0.05;
    b.eaveSkirt(w2, d2, 2.0, 1.15, tileOld, { at: [0, eave, 0], sag: 0.18, upturn: 0.14, sweep: 1, horn: 0, segs: 2, ridgeColor: ridgeOld, soffit: wood, ...q });
    const y2 = eave + 1.0, h2 = 2.1;
    b.box(w2 + 1.3, 0.14, d2 + 1.3, wood, { at: [0, y2 + 0.12, 0], ...q });
    b.box(w2, h2, d2, white, { at: [0, y2, 0], ...q });
    posts(b, ringPts(bays([2.3, 2.8, 2.3]), [-d2 / 2, 0, d2 / 2]), 0.14, y2, h2, wood, 4);
    b.box(w2 + 0.24, 0.2, d2 + 0.24, wood, { at: [0, y2 + h2 - 0.2, 0], ...q });
    for (const s of ['+z', '-z'] as const) onSide(b, s, w2, d2, () => {
      // towards the temple the upper room is plainly shuttered
      if (s === '-z') return slab(b, 0, y2 + 0.28, 2.3, 1.45, 0.06, tint(wood, -0.08));
      panelDoors(b, 0, y2 + 0.28, 2.3, 1.45, wood);
      for (const x of [-2.55, 2.55]) shoji(b, x, y2 + 0.5, 1.5, 1.1, wood, 0.05, 0, [5, 4]);
    });
    const R = new Tri();
    for (const y of [0.5, 0.78]) for (const s of [1, -1]) {
      R.box(-w2 / 2 - 0.75, w2 / 2 + 0.75, y2 + y, y2 + y + 0.07, s * (d2 / 2 + 0.6) - 0.04, s * (d2 / 2 + 0.6) + 0.04);
      R.box(s * (w2 / 2 + 0.6) - 0.04, s * (w2 / 2 + 0.6) + 0.04, y2 + y, y2 + y + 0.07, -d2 / 2 - 0.75, d2 / 2 + 0.75);
    }
    R.put(b, wood, q);
    // brackets: a block on an arm at each post and between, under one beam
    const Bk = new Tri();
    const yb = y2 + h2;
    for (const s of [1, -1]) {
      Bk.box(-w2 / 2 - 0.45, w2 / 2 + 0.45, yb + 0.36, yb + 0.5, s * (d2 / 2 + 0.36) - 0.07, s * (d2 / 2 + 0.36) + 0.07);
      Bk.box(s * (w2 / 2 + 0.36) - 0.07, s * (w2 / 2 + 0.36) + 0.07, yb + 0.36, yb + 0.5, -d2 / 2 - 0.45, d2 / 2 + 0.45);
      for (let i = 0; i < 6; i++) Bk.box(-w2 / 2 + (i * w2) / 5 - 0.12, -w2 / 2 + (i * w2) / 5 + 0.12, yb + 0.05, yb + 0.36, Math.min(s * d2 / 2, s * (d2 / 2 + 0.44)), Math.max(s * d2 / 2, s * (d2 / 2 + 0.44)), false);
      for (const z of [-0.6, 0.6]) Bk.box(Math.min(s * w2 / 2, s * (w2 / 2 + 0.44)), Math.max(s * w2 / 2, s * (w2 / 2 + 0.44)), yb + 0.05, yb + 0.36, z - 0.12, z + 0.12, false);
    }
    Bk.put(b, wood, q);
    b.box(w2 - 0.05, 0.55, d2 - 0.05, white, { at: [0, yb, 0], ...q });
    lightRoof(b, w2, d2, 2.5, tileOld, { at: [0, y2 + h2 + 0.55, 0], ridge: 'x', overhang: 1.75, drop: 0.5, gableAt: 0.3, verge: 0.65, ...small, upturn: 0.16, ridgeH: 0.5, soffit: wood, barge: wood, wall: white, ...q });
  });
  b.sym((s) => b.collider(3.4, 4.6, { at: [s * 3.2, 0, GATE_Z] }));

  // ---- the bell
  const by: Vec3 = [BELL_AT[0], 2.35, BELL_AT[2]];
  if (o.bell === 'stones') {
    // a bundle of stones hung in its place keeps the frame weighted
    b.cyl(0.03, 0.9, P.castIron, { at: [by[0], 3.5, by[2]], segs: 4, jitter: false });
    b.blob(0.46, P.ishigaki, { at: [by[0], 3.05, by[2]], detail: 0, stretch: [1, 1.25, 0.9], jitter: false });
    for (const a of [0, Math.PI / 2]) b.box(0.94, 1.1, 0.05, P.oakDark, { at: [by[0], 2.55, by[2]], rotY: a, jitter: false });
  } else {
    bonsho(b, by, 1.9, o.bell === 'old' ? mix(P.bronze, P.copperGreen, 0.45) : tint(P.bronze, 0.03));
    // the hanging beam that strikes it
    b.log(0.1, 1.9, wood, { at: [by[0] - 1.75, 2.72, by[2]], segs: 6, jitter: false });
    for (const x of [-2.3, -1.2]) b.box(0.03, 1.65, 0.03, P.kayaThatch, { at: [by[0] + x, 2.85, by[2]], jitter: false });
  }

  // ---- the hall's roof and its porch, re-laid with new tiles in 2010
  const tile = o.retiled ? P.ibushiTile : tileOld;
  const ridge = o.retiled ? P.ibushiTileOld : ridgeOld;
  b.curvedRoof(HALL.W, HALL.D, RISE, tile, {
    at: [HALL.x, HALL_ROOF_Y, HALL.z], ...hallRoof, horn: 0, segs: 3, ribs: 1.35, ribColor: tint(tile, 0.05), ridgeEnds: 'oni', ridgeForm: 'noshi', ridgeH: 0.72, ridgeW: 0.5, ridgeColor: ridge,
    soffit: wood, barge: wood, bargeH: 0.5, gableGrid: wood, wall: white, jitter: false,
  });
  const start = HALL.D / 2 + 1.7;
  const yJoin = HALL_ROOF_Y + curvedRoofHeight(HALL.D, RISE, start, hallRoof);
  b.eaveSkirt(9.8, 2 * start, 3.2, 1.0, tile, { at: [HALL.x, yJoin - 1.0 - 0.2, HALL.z], only: ['+z'], sag: 0.12, segs: 3, ribs: 1.35, ribColor: tint(tile, 0.05), soffit: wood, ridgeColor: ridge, jitter: false });
  if (o.retiled) {
    // walls stiffened against earthquakes: boarded panels closing the end bays and part of the sides
    b.group({ at: [HALL.x, 0, HALL.z] }, () => {
      const f = HALL.floor + 0.22;
      onSide(b, '+z', HALL.W, HALL.D, () => b.sym((s) => slab(b, s * 8.5, f, 2.24, 2.2, 0.17, P.hinoki)));
      for (const s of ['+x', '-x'] as const) onSide(b, s, HALL.W, HALL.D, () => slab(b, (s === '+x' ? -1 : 1) * 4.125, f, 2.36, 2.2, 0.17, P.hinoki));
    });
  }
}
