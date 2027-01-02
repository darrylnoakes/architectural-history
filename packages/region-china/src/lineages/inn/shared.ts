import * as THREE from 'three';
import { P, facingAngle, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';

/*
 * Local helpers for the inn lineage. The plot is 24 m along the street (X) and 22 m deep (Z), its
 * front (+Z) on the street. From the Tang on the back of the plot is on a canal: the strip from the
 * back edge (z = -11) to the bank at z = -8.5 is water, dug the same way in every stage that has it
 * (`canalStrip`), so it stays put when the buildings in front of it are rebuilt.
 */

export const PLOT = { W: 24, D: 22 };

/** The canal along the back of the plot. */
export const CANAL = {
  back: -11, // the back edge of the plot: the canal runs on beyond it
  face: -8.5, // the face of the bank
  edge: -6.5, // the outline of the cut, 2 m behind the face (under the top of the bank)
  depth: 2.4,
  water: -1.2,
  stepX: 6.5, // the flight of steps down to the water (the same in every stage)
};

/**
 * The canal strip at the back of the plot: the cut (open along the back and at both ends, so it runs
 * on into the canal beyond), the water, the bank with a walk along its top, and steps down to the
 * water (a hebu). `stone` is the facing of the bank: from the Song on dressed stone; in the Tang an
 * earth bank (`earth: true`) held by a row of timber piles.
 */
export function canalStrip(b: Builder, stone: number, o?: { earth?: boolean; walk?: number }): void {
  const { back, face, edge, depth, water, stepX } = CANAL;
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
  // the bank: a solid from the bed to the ground, its top a walk
  b.box(W, depth + 0.04, edge - face, stone, { at: [0, -depth, (face + edge) / 2], jitter: false });
  if (o?.earth) {
    // a row of timber piles along the foot of an earth bank
    for (let i = 0; i < 16; i++) b.cyl(0.09, depth - 0.6, P.oakDark, { at: [-W / 2 + 0.7 + i * 1.5, -depth, face - 0.08], segs: 5, jitter: false });
  } else {
    b.box(W, 0.1, 0.5, tint(stone, 0.06), { at: [0, 0, face + 0.25], jitter: false });
  }
  b.box(W, 0.05, edge - face - 0.5, o?.walk ?? tint(P.qingLimestone, 0.1), { at: [0, 0, (face + 0.5 + edge) / 2], jitter: false });
  // the steps down to the water, built out from the face and running along it
  b.stairs(1.0, 1.45, 3.2, 8, tint(stone, 0.03), { at: [stepX, water - 0.3, face - 0.5], rotY: -Math.PI / 2 });
  b.box(1.2, water - 0.3 + depth, 1.0, stone, { at: [stepX - 2.2, -depth, face - 0.5], jitter: false });
}

/**
 * Abstract brush strokes on a board, a cloth or a wall: `n` characters' worth of short bars, in a
 * column (`vertical`) or a row, filling w × h. They stand for writing without being writing: no real
 * or fake characters. `at` is the bottom centre of the area on the surface; `facing` the way it faces.
 */
export function strokes(
  b: Builder,
  w: number,
  h: number,
  ink: number,
  o: { at: Vec3; facing?: Facing; n?: number; vertical?: boolean; weight?: number; glow?: boolean },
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
        b.box(len, t, 0.03, ink, { at: [x, y - t / 2, 0.01], rot: [0, 0, a], jitter: false, glow: o.glow });
      }
    }
  });
}

/** A signboard flat on a wall: a framed board with abstract strokes (`at` its bottom centre on the surface). */
export function plaque(
  b: Builder,
  w: number,
  h: number,
  board: number,
  ink: number,
  o: { at: Vec3; facing?: Facing; n?: number; vertical?: boolean; frame?: number },
): void {
  b.group({ at: o.at, rotY: facingAngle(o.facing) }, () => {
    b.box(w + 0.12, h + 0.12, 0.08, o.frame ?? tint(board, -0.12), { at: [0, -0.06, 0.04] });
    b.box(w, h, 0.04, board, { at: [0, 0, 0.1], jitter: false });
    strokes(b, w * 0.86, h * 0.86, ink, { at: [0, h * 0.07, 0.14], n: o.n, vertical: o.vertical });
  });
}

/**
 * A wine flag (jiuqi) on a tall pole standing on the ground at `at`: a long cloth hung from a short
 * arm at the top, blowing a little away from the pole along local +X. `field` is the cloth, `band` its
 * border and the bands across it. `rotY` turns the arm.
 */
export function wineFlag(b: Builder, at: Vec3, h: number, field: number, band: number, o?: { rotY?: number; len?: number; w?: number; ink?: number }): void {
  return b.loose(() => {
    const len = o?.len ?? 3.4;
    const w = o?.w ?? 0.75;
    b.group({ at, rotY: o?.rotY ?? 0 }, () => {
      b.cyl(0.08, h, P.bamboo, { rTop: 0.05, segs: 6 });
      b.cyl(0.16, 0.4, P.greyBrickDark, { segs: 6 }); // a stone socket
      b.beam([0, h - 0.35, 0], [1.3, h - 0.05, 0], 0.05, 0.05, P.bamboo);
      // the cloth in three panels, each swung a little further out by the wind
      const seg = len / 3;
      let x = 0.35;
      let y = h - 0.15;
      for (let i = 0; i < 3; i++) {
        const lean = 0.08 + i * 0.09;
        const dx = Math.sin(lean) * seg;
        b.group({ at: [x + w / 2 + dx / 2, y - seg, 0], rot: [0, 0, lean] }, () => {
          b.box(w, seg + 0.02, 0.03, field);
          // a border down each side and a band across the head of the top panel
          b.box(0.1, seg + 0.02, 0.05, band, { at: [-w / 2 + 0.05, 0, 0], jitter: false });
          b.box(0.1, seg + 0.02, 0.05, band, { at: [w / 2 - 0.05, 0, 0], jitter: false });
          if (i === 0) b.box(w, 0.22, 0.05, band, { at: [0, seg - 0.2, 0], jitter: false });
          if (i === 1 && o?.ink !== undefined) {
            for (const f of [1, -1]) b.group({ at: [0, 0.15, f * 0.03], rotY: f > 0 ? 0 : Math.PI }, () => strokes(b, w * 0.55, seg * 0.7, o.ink!, { at: [0, 0, 0], n: 1, weight: 0.18 }));
          }
        });
        // a fringe at the foot
        if (i === 2) b.box(w, 0.2, 0.04, band, { at: [x + w / 2 + dx * 1.05, y - seg - 0.18, 0], rot: [0, 0, lean], jitter: false });
        x += dx;
        y -= seg * Math.cos(lean);
      }
    });
  });
}

/** A cloth banner hanging from a short pole leaning out from a wall: `at` is the foot of the pole on the wall, the pole points along local +Z. */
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

/**
 * A lantern hanging at `at` (the top of its cord): paper or gauze on a frame, dim and warm at night.
 * `color` is the paper (it glows); `light` throws a small pool of light on the ground below.
 */
export function lantern(b: Builder, at: Vec3, color: number = P.windowLit, o?: { r?: number; light?: boolean; ground?: number }): void {
  return b.loose(() => {
    const r = o?.r ?? 0.18;
    b.box(0.02, 0.3, 0.02, P.lacquerBlack, { at: [at[0], at[1] - 0.3, at[2]] });
    b.cyl(r * 0.6, 0.05, P.lacquerBlack, { at: [at[0], at[1] - 0.35, at[2]], segs: 6 });
    b.lathe(
      [
        [r * 0.6, 0],
        [r, r * 0.6],
        [r, r * 1.6],
        [r * 0.6, r * 2.2],
      ],
      color,
      { at: [at[0], at[1] - 0.35 - r * 2.2, at[2]], segs: 6, glow: true },
    );
    b.cyl(r * 0.6, 0.05, P.lacquerBlack, { at: [at[0], at[1] - 0.4 - r * 2.2, at[2]], segs: 6 });
    if (o?.light ?? true) b.light([at[0], o?.ground ?? 0, at[2]], 2.6, 0xffb060);
  });
}

/** A pottery wine or storage jar standing on `at`, s about its height in metres. */
export function jar(b: Builder, at: Vec3, s = 1, color: number = P.terracotta, lid?: number): void {
  return b.loose(() => {
    b.lathe(
      [
        [0.01, 0],
        [0.18 * s, 0],
        [0.32 * s, 0.32 * s],
        [0.24 * s, 0.62 * s],
        [0.14 * s, 0.68 * s],
        [0.01, 0.68 * s],
      ],
      color,
      { at, segs: 6 },
    );
    if (lid !== undefined) b.cyl(0.16 * s, 0.06 * s, lid, { at: [at[0], at[1] + 0.68 * s, at[2]], rTop: 0.06 * s, segs: 6 });
  });
}

/** A square table w across and h high, with four legs, on `at`. */
export function table(b: Builder, at: Vec3, w: number, h: number, color: number, d = w): void {
  return b.loose(() => {
    b.group({ at }, () => {
      b.box(w, 0.06, d, color, { at: [0, h - 0.06, 0] });
      for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) b.box(0.06, h - 0.06, 0.06, tint(color, -0.1), { at: [(x * (w - 0.12)) / 2, 0, (z * (d - 0.12)) / 2], jitter: false });
    });
  });
}

/** A long bench along local X, `len` long, on `at`. */
export function bench(b: Builder, at: Vec3, len: number, color: number, rotY = 0, h = 0.45): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(len, 0.06, 0.28, color, { at: [0, h - 0.06, 0] });
      for (const s of [-1, 1]) b.box(0.06, h - 0.06, 0.24, tint(color, -0.1), { at: [(s * (len - 0.3)) / 2, 0, 0], jitter: false });
    });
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
      );
      b.box(4.4, 0.05, 1.3, tint(hull, 0.08), { at: [0, 0.15, 0] });
      if (cover) b.vault(1.4, 2.2, P.lacquerBlack, { at: [-0.2, 0.2, 0], axis: 'x', squash: 0.7, segs: 6 });
      b.beam([2.2, 0.3, 0], [4.4, 0.9, 0], 0.06, 0.06, P.timberBlack);
    });
  });
}

/** A horse standing, facing local +Z. */
export function horse(b: Builder, at: Vec3, rotY: number, color: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(0.5, 0.62, 1.45, color, { at: [0, 0.82, 0] });
      for (const [x, z] of [[-0.17, 0.58], [0.17, 0.58], [-0.17, -0.58], [0.17, -0.58]] as const) b.box(0.12, 0.84, 0.12, tint(color, -0.08), { at: [x, 0, z] });
      b.box(0.26, 0.78, 0.32, color, { at: [0, 1.25, 0.72], rot: [0.5, 0, 0] });
      b.box(0.22, 0.24, 0.58, color, { at: [0, 1.68, 1.0], rot: [0.3, 0, 0] });
      b.box(0.08, 0.6, 0.1, tint(color, -0.25), { at: [0, 0.72, -0.78], rot: [-0.3, 0, 0] });
    });
  });
}

/** A two-wheeled cart with shafts toward local +Z, standing on `at`. `hood` gives it the arched cover of a Han carriage. */
export function cart(b: Builder, at: Vec3, rotY: number, wood: number, hood?: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      for (const s of [-1, 1]) {
        b.log(0.62, 0.08, tint(wood, -0.15), { at: [s * 0.82, 0, 0], axis: 'x', segs: 10 });
        b.box(0.03, 1.1, 0.03, tint(wood, -0.2), { at: [s * 0.82, 0.07, 0], jitter: false });
      }
      b.box(1.8, 0.06, 0.08, tint(wood, -0.2), { at: [0, 0.6, 0] });
      b.box(1.3, 0.12, 1.4, wood, { at: [0, 0.72, 0] });
      b.box(1.3, 0.35, 0.06, wood, { at: [0, 0.84, -0.67] });
      for (const s of [-1, 1]) b.beam([s * 0.4, 0.75, 0.6], [s * 0.35, 0.5, 2.6], 0.07, 0.07, wood);
      if (hood !== undefined) b.vault(1.3, 1.2, hood, { at: [0, 0.84, -0.05], axis: 'z', squash: 0.8, segs: 6 });
    });
  });
}

/** A square open well-head on `at`, with a frame and a pulley over it. */
export function well(b: Builder, at: Vec3, stone: number, wood: number, roof?: number): void {
  b.group({ at }, () => {
    b.cyl(0.55, 0.6, stone, { segs: 8 });
    b.cyl(0.4, 0.04, P.windowDark, { at: [0, 0.6, 0], segs: 8, glow: false });
    for (const s of [-1, 1]) b.box(0.1, 1.9, 0.1, wood, { at: [s * 0.6, 0, 0] });
    b.box(1.35, 0.1, 0.12, wood, { at: [0, 1.85, 0] });
    b.log(0.1, 0.16, tint(wood, -0.15), { at: [0, 1.62, 0], axis: 'x', segs: 6 });
    if (roof !== undefined) b.gable(1.6, 0.9, 0.45, roof, { at: [0, 1.95, 0], overhang: 0.15 });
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

/** A row of round tile-ends (wadang) along an eave from x0 to x1 at height y, facing `facing` at distance z out. */
export function tileEnds(b: Builder, x0: number, x1: number, y: number, z: number, color: number, step = 0.42, facing: Facing = '+z'): void {
  const n = Math.max(2, Math.round((x1 - x0) / step));
  b.group({ rotY: facingAngle(facing) }, () => {
    for (let i = 0; i <= n; i++) b.log(0.075, 0.08, color, { at: [x0 + ((x1 - x0) * i) / n, y - 0.075, z], axis: 'z', segs: 6, jitter: false });
  });
}

/** A weeping willow of height h by the water: a short leaning trunk and a bell of foliage hanging from it. */
export function willow(b: Builder, at: Vec3, h: number, lean = 0.3): void {
  return b.lasting(() => {
    const r = h * 0.36;
    b.group({ at, rotY: b.range(0, 6.28) }, () => {
      b.beam([0, 0, 0], [lean, h * 0.7, 0], 0.24, 0.24, P.bark);
      b.lathe(
        [
          [r * 0.85, h * 0.18],
          [r, h * 0.45],
          [r * 0.85, h * 0.78],
          [r * 0.45, h * 0.95],
          [0.01, h],
        ],
        tint(P.leaf, 0.08),
        { at: [lean, 0, 0], segs: 7 },
      );
    });
  });
}

/** A small pine of height h (a trunk that leans and two flat layers of needles), on `at`. */
export function pine(b: Builder, at: Vec3, h: number): void {
  return b.lasting(() => {
    b.group({ at, rotY: b.range(0, 6.28) }, () => {
      b.beam([0, 0, 0], [0.4, h * 0.75, 0.1], 0.22, 0.22, P.bark);
      b.blob(h * 0.24, P.leafDark, { at: [0.3, h * 0.62, 0.1], stretch: [1.5, 0.45, 1.2] });
      b.blob(h * 0.19, P.leafDark, { at: [0.45, h * 0.86, 0.05], stretch: [1.4, 0.45, 1.2] });
    });
  });
}

/**
 * A row of thin upright bars drawn as flat strips (two triangles each), merged into one piece: the
 * balusters of a railing, the slats of a screen. They run along local X from x0 to x1 at z, from y0
 * up to y1, `n` of them, each `t` wide. Wrap in `b.group` to place and turn them.
 */
export function strips(b: Builder, x0: number, x1: number, y0: number, y1: number, z: number, n: number, t: number, color: number): void {
  const pos: number[] = [];
  for (let i = 0; i < n; i++) {
    const x = x0 + ((x1 - x0) * (i + 0.5)) / n;
    pos.push(x - t / 2, y0, z, x + t / 2, y0, z, x + t / 2, y1, z, x - t / 2, y0, z, x + t / 2, y1, z, x - t / 2, y1, z);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.computeVertexNormals();
  b.add(g, color, { jitter: false });
}
