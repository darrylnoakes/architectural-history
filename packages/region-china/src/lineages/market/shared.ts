import { P, facingAngle, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';

/*
 * Local helpers for the Market Street lineage. The plot is 26 m along the street (X) and 22 m deep
 * (Z), front (+Z) on the street. From the Song on, the back of the plot is on a canal: the strip
 * from z = -11 to the stone embankment at z = -7.5 is water, dug the same way in every stage that
 * has it (`canalStrip`), so it stays put when the shops in front of it are rebuilt.
 */

export const PLOT = { W: 26, D: 22 };

/** The canal along the back of the plot: water from the back edge to the embankment face. */
export const CANAL = {
  back: -11, // the back edge of the plot: the canal carries on beyond it
  face: -7.5, // the face of the stone embankment
  edge: -5.5, // the outline of the cut, 2 m behind the face (under the paved top of the embankment)
  depth: 2.4,
  water: -1.2,
};

/**
 * The canal strip at the back of the plot: the cut (open along the back and at both ends, so it
 * runs on into the canal and the neighbouring plots), the water, the stone embankment with a paved
 * top, and a flight of steps down to the water (a hebu) at `stepX`. `stone` dates it: purplish
 * Wukang stone in the Song, grey limestone in the Ming, granite in the Qing.
 */
export function canalStrip(b: Builder, stone: number, stepX: number): void {
  const { back, face, edge, depth, water } = CANAL;
  const W = PLOT.W;
  b.dig(
    [
      [-W / 2, back],
      [W / 2, back],
      [W / 2, edge],
      [-W / 2, edge],
    ],
    depth,
    { color: P.mud, open: [0, 1, 3] },
  );
  b.box(W, 0.04, face - back, P.water, { at: [0, water - 0.04, (face + back) / 2], mat: 'glass', jitter: false });
  // the embankment: a solid of dressed stone from the bed to the street, its top paved
  b.box(W, depth + 0.04, edge - face, stone, { at: [0, -depth, (face + edge) / 2], jitter: false });
  b.box(W, 0.1, 0.5, tint(stone, 0.06), { at: [0, 0, face + 0.25], jitter: false });
  // a paved path along the top of the bank, up to the backs of the buildings
  b.box(W, 0.05, 1.3, tint(P.qingLimestone, 0.1), { at: [0, 0, edge + 0.65], jitter: false });
  // the steps down to the water, built out from the face and running along it
  b.stairs(1.0, 1.45, 3.2, 8, tint(stone, 0.03), { at: [stepX, water - 0.3, face - 0.5], rotY: -Math.PI / 2 });
  b.box(1.2, water - 0.3 + depth, 1.0, stone, { at: [stepX - 2.2, -depth, face - 0.5], jitter: false });
}

/**
 * Abstract brush strokes on a board or wall: `n` characters' worth of short bars, in a column
 * (`vertical`) or a row, filling w × h. They stand for writing without being writing: no real or
 * fake characters. `at` is the bottom centre of the area on the surface; `facing` the way it faces.
 */
export function strokes(
  b: Builder,
  w: number,
  h: number,
  ink: number,
  o: { at: Vec3; facing?: Facing; n?: number; vertical?: boolean; weight?: number },
): void {
  const n = o.n ?? 3;
  const vertical = o.vertical ?? false;
  const c = vertical ? Math.min(w * 0.85, (h / n) * 0.85) : Math.min(h * 0.85, (w / n) * 0.85);
  const t = c * (o.weight ?? 0.13);
  b.group({ at: o.at, rotY: facingAngle(o.facing) }, () => {
    for (let i = 0; i < n; i++) {
      const k = i - (n - 1) / 2;
      const cx = vertical ? 0 : (k * w) / n;
      const cy = vertical ? h / 2 - (k * h) / n : h / 2;
      const m = 2 + Math.floor(b.rand() * 3);
      for (let j = 0; j < m; j++) {
        const kind = b.rand();
        let len = c * 0.75;
        let a = 0;
        if (kind < 0.35) len = c * b.range(0.5, 0.8);
        else if (kind < 0.6) {
          a = Math.PI / 2;
          len = c * b.range(0.55, 0.85);
        } else if (kind < 0.85) {
          a = b.pick([0.75, -0.75, 0.55]);
          len = c * b.range(0.35, 0.55);
        } else {
          len = t * 1.3;
          a = 0.6;
        }
        const x = cx + b.range(-0.22, 0.22) * c;
        const y = cy + b.range(-0.25, 0.25) * c;
        b.box(len, t, 0.03, ink, { at: [x, y - t / 2, 0.01], rot: [0, 0, a], jitter: false });
      }
    }
  });
}

/** A signboard: a framed board with abstract strokes, flat on a wall (`at` its bottom centre on the surface). */
export function plaque(
  b: Builder,
  w: number,
  h: number,
  board: number,
  ink: number,
  o: { at: Vec3; facing?: Facing; n?: number; vertical?: boolean; frame?: number },
): void {
  const ang = facingAngle(o.facing);
  b.group({ at: o.at, rotY: ang }, () => {
    b.box(w + 0.12, h + 0.12, 0.08, o.frame ?? tint(board, -0.12), { at: [0, -0.06, 0.04] });
    b.box(w, h, 0.04, board, { at: [0, 0, 0.1], jitter: false });
    strokes(b, w * 0.86, h * 0.86, ink, { at: [0, h * 0.07, 0.14], n: o.n, vertical: o.vertical });
  });
}

/**
 * A board hung from a bracket on a pole or wall, edge-on to the street so it can be read from up
 * and down it: `at` is the top of the hanging point; the board hangs w wide (along Z) and h tall.
 */
export function hangingSign(b: Builder, w: number, h: number, board: number, ink: number, at: Vec3, rotY = 0): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(0.06, 0.06, w + 0.5, P.lacquerBlack, { at: [0, 0, w / 2 + 0.1] });
      b.box(0.02, 0.25, 0.02, P.lacquerBlack, { at: [0, -0.25, 0.4] });
      b.box(0.02, 0.25, 0.02, P.lacquerBlack, { at: [0, -0.25, w + 0.1] });
      b.box(0.1, h, w, board, { at: [0, -0.25 - h, w / 2 + 0.25] });
      for (const s of [-1, 1]) {
        b.group({ at: [s * 0.05, -0.25 - h, w / 2 + 0.25], rotY: (s * Math.PI) / 2 }, () =>
          strokes(b, w * 0.7, h * 0.85, ink, { at: [0, h * 0.07, 0], n: 3, vertical: true }),
        );
      }
    });
  });
}

/** A cloth banner hanging from a pole leaning out from a wall: `at` is the foot of the pole on the wall. */
export function banner(b: Builder, cloth: number, ink: number, at: Vec3, h = 2.2, rotY = 0): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.beam([0, 0, 0], [0, 0.4, 1.3], 0.06, 0.06, P.bamboo);
      b.box(0.03, h, 0.7, cloth, { at: [0, 0.35 - h, 1.0] });
      b.box(0.03, 0.18, 0.78, tint(cloth, -0.15), { at: [0, 0.35 - 0.18, 1.0] });
      b.group({ at: [0.02, 0.35 - h, 1.0], rotY: Math.PI / 2 }, () => strokes(b, 0.5, h * 0.75, ink, { at: [0, h * 0.08, 0], n: 3, vertical: true }));
      b.group({ at: [-0.02, 0.35 - h, 1.0], rotY: -Math.PI / 2 }, () => strokes(b, 0.5, h * 0.75, ink, { at: [0, h * 0.08, 0], n: 3, vertical: true }));
    });
  });
}

/** A pottery storage jar on the ground. */
export function jar(b: Builder, at: Vec3, s = 1, color: number = P.terracotta): void {
  return b.loose(() => {
    b.lathe(
      [
        [0.01, 0],
        [0.18 * s, 0],
        [0.3 * s, 0.3 * s],
        [0.22 * s, 0.6 * s],
        [0.14 * s, 0.66 * s],
        [0.01, 0.66 * s],
      ],
      color,
      { at, segs: 6 },
    );
  });
}

/** A round shallow basket of produce. */
export function basket(b: Builder, at: Vec3, fill: number, r = 0.32): void {
  return b.loose(() => {
    b.cyl(r, 0.22, P.bamboo, { at, rTop: r * 1.15, segs: 7 });
    b.cyl(r * 1.05, 0.06, fill, { at: [at[0], at[1] + 0.18, at[2]], segs: 7 });
  });
}

/**
 * A canal boat about 6 m long along local X, floating with its deck at `at` (y the waterline). `cover`
 * gives it the arched black mat awning of a covered boat (wupeng).
 */
export function boat(b: Builder, at: Vec3, rotY: number, cover = true, hull: number = P.tungOilWood): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.extrude(
        [
          [-3.1, 0.35],
          [-2.4, -0.25],
          [2.3, -0.25],
          [3.0, 0.45],
          [2.6, 0.5],
          [2.1, 0.2],
          [-2.1, 0.2],
          [-2.7, 0.42],
        ],
        1.4,
        hull,
        { rot: [0, 0, 0] },
      );
      b.box(4.4, 0.05, 1.3, tint(hull, 0.08), { at: [0, 0.15, 0] });
      if (cover) b.vault(1.4, 2.2, P.lacquerBlack, { at: [-0.2, 0.2, 0], axis: 'x', squash: 0.7, segs: 6 });
      b.beam([2.2, 0.3, 0], [4.4, 0.9, 0], 0.06, 0.06, P.timberBlack);
    });
  });
}

/** A bicycle, about 1.8 m long along local X. */
export function bicycle(b: Builder, at: Vec3, rotY: number, color: number = P.black): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      for (const x of [-0.55, 0.55]) b.log(0.33, 0.04, 0x1d1d1f, { at: [x, 0, 0], axis: 'z', segs: 7, jitter: false });
      b.beam([-0.55, 0.33, 0], [0.05, 0.75, 0], 0.04, 0.04, color);
      b.beam([0.55, 0.33, 0], [0.4, 0.85, 0], 0.04, 0.04, color);
      b.beam([0.05, 0.75, 0], [0.4, 0.8, 0], 0.04, 0.04, color);
      b.box(0.08, 0.05, 0.55, P.steel, { at: [0.42, 0.88, 0] });
      b.box(0.25, 0.06, 0.12, P.black, { at: [-0.05, 0.8, 0] });
    });
  });
}

/** A rickshaw, shafts toward local +X. */
export function rickshaw(b: Builder, at: Vec3, rotY: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      for (const s of [-1, 1]) b.log(0.55, 0.05, P.lacquerBlack, { at: [0, 0, s * 0.55], axis: 'z', segs: 8 });
      b.box(0.8, 0.5, 1.0, P.lacquerBlack, { at: [-0.1, 0.65, 0] });
      b.box(0.35, 0.6, 1.0, P.lacquerBlack, { at: [-0.4, 1.1, 0] });
      b.vault(1.0, 0.7, P.lacquerBlack, { at: [-0.35, 1.55, 0], axis: 'x', squash: 0.6, segs: 5 });
      for (const s of [-1, 1]) b.beam([0.2, 0.75, s * 0.45], [1.9, 0.55, s * 0.45], 0.05, 0.05, P.tungOilWood);
    });
  });
}

/** An electric street lamp on a pole, the lamp at local +Z; from about 1900. */
export function electricLamp(b: Builder, at: Vec3, rotY = 0): void {
  b.group({ at, rotY }, () => {
    b.cyl(0.08, 5.2, P.castIron, { segs: 6 });
    b.box(0.06, 0.06, 0.9, P.castIron, { at: [0, 5.0, 0.4] });
    b.cone(0.25, 0.18, P.castIron, { at: [0, 4.82, 0.82], segs: 6 });
    b.sphere(0.12, P.windowLit, { at: [0, 4.78, 0.82], segs: 6 });
    b.light([0, 0, 0.8], 6, 0xffd9a0);
  });
}

/** A paper lantern hanging at `at` (its top): dim and warm at night. */
export function lantern(b: Builder, at: Vec3, color: number = P.windowLit, light = true): void {
  return b.loose(() => {
    b.box(0.02, 0.3, 0.02, P.lacquerBlack, { at: [at[0], at[1] - 0.3, at[2]] });
    b.cyl(0.18, 0.4, color, { at: [at[0], at[1] - 0.7, at[2]], segs: 6 });
    b.cyl(0.13, 0.05, P.lacquerBlack, { at: [at[0], at[1] - 0.75, at[2]], segs: 6 });
    if (light) b.light([at[0], 0, at[2]], 2.5, 0xffb060);
  });
}

/**
 * Removable shutter boards across a shopfront w wide and h tall (`at` the bottom centre on the front
 * line, facing +Z): a sill beam, a head beam and upright boards slotted between them.
 */
export function shutterBoards(b: Builder, w: number, h: number, wood: number, at: Vec3): void {
  const [x, y, z] = at;
  b.box(w, 0.18, 0.2, tint(wood, -0.1), { at: [x, y, z] });
  b.box(w, 0.2, 0.2, tint(wood, -0.1), { at: [x, y + h - 0.2, z] });
  b.box(w, h - 0.38, 0.08, wood, { at: [x, y + 0.18, z] });
  const n = Math.max(2, Math.round(w / 0.36));
  for (let i = 1; i < n; i++) b.box(0.025, h - 0.38, 0.03, tint(wood, -0.2), { at: [x - w / 2 + (w * i) / n, y + 0.18, z + 0.05], jitter: false });
}
