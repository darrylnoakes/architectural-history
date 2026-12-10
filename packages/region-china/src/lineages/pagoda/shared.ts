import * as THREE from 'three';
import { P, mix, type Builder, type Vec3 } from '@ah/kit';

/*
 * Shared pieces of "Pagoda".
 *
 * The brick-and-timber pagoda of 961, its bare core of 1550 and the Qing galleries of 1900 are one
 * tower. Its octagonal brick core (`brickCore`) is built here once, from fixed numbers and with no
 * random positions, so that it stays exactly where it is while the timber eaves, balconies and
 * galleries come and go round it. Colours may change from stage to stage (plaster weathers, the
 * timber goes); positions must not.
 *
 * Orientation: the front faces +Z. A regular polygon of N sides here always has a flat facing +Z,
 * like the kit's `eaveSkirt` and `curvedRoof` pyramids: face k has its outward normal at the angle
 * 2πk/N from +Z, turning towards +X.
 */

// ------------------------------------------------------------------ hand-built triangles

/** A bag of triangles added to the model as one piece. */
export class Tri {
  readonly p: number[] = [];
  tri(a: Vec3, b: Vec3, c: Vec3): void {
    this.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  }
  quad(a: Vec3, b: Vec3, c: Vec3, d: Vec3): void {
    this.tri(a, b, c);
    this.tri(a, c, d);
  }
  put(b: Builder, color: number, o?: { jitter?: boolean; mat?: 'matte' | 'glass'; glow?: boolean }): void {
    if (!this.p.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.computeVertexNormals();
    b.add(g, color, o);
  }
}

/** A point on face k of a regular N-gon `w` across the flats: x along the face (to the right seen from outside), y up, `out` off the face. */
export type FaceFn = (x: number, y: number, out: number) => Vec3;
export function face(N: number, w: number, k: number): FaceFn {
  const phi = (k / N) * Math.PI * 2;
  const nx = Math.sin(phi);
  const nz = Math.cos(phi);
  const tx = Math.cos(phi);
  const tz = -Math.sin(phi);
  return (x, y, out) => [nx * (w / 2 + out) + tx * x, y, nz * (w / 2 + out) + tz * x];
}

/** Half the length of one face of a regular N-gon `w` across the flats. */
export const halfSide = (N: number, w: number) => (w / 2) * Math.tan(Math.PI / N);
/** Radius to the corners of a regular N-gon `w` across the flats. */
export const corner = (N: number, w: number) => w / 2 / Math.cos(Math.PI / N);

/** A block standing proud of a face from `o0` to `o1`: front and two sides, and its underside unless `bottom` is false. */
export function block(T: Tri, f: FaceFn, x0: number, x1: number, y0: number, y1: number, o0: number, o1: number, bottom = true, top = false): void {
  T.quad(f(x0, y0, o1), f(x1, y0, o1), f(x1, y1, o1), f(x0, y1, o1));
  T.quad(f(x0, y0, o0), f(x0, y0, o1), f(x0, y1, o1), f(x0, y1, o0));
  T.quad(f(x1, y0, o1), f(x1, y0, o0), f(x1, y1, o0), f(x1, y1, o1));
  if (bottom) T.quad(f(x0, y0, o0), f(x1, y0, o0), f(x1, y0, o1), f(x0, y0, o1));
  if (top) T.quad(f(x0, y1, o1), f(x1, y1, o1), f(x1, y1, o0), f(x0, y1, o0));
}

/** A corbel on a face: narrow at its foot (`oFoot` out), reaching `o1` at its top, like a bracket arm in profile. 8 triangles. */
export function corbel(T: Tri, f: FaceFn, x0: number, x1: number, y0: number, y1: number, oFoot: number, o1: number): void {
  T.quad(f(x0, y0, oFoot), f(x1, y0, oFoot), f(x1, y1, o1), f(x0, y1, o1));
  for (const x of [x0, x1]) T.quad(f(x, y0, 0), f(x, y0, oFoot), f(x, y1, o1), f(x, y1, 0));
  T.quad(f(x0, y0, 0), f(x1, y0, 0), f(x1, y0, oFoot), f(x0, y0, oFoot));
}

/** A flat round-headed opening on a face (a door seen as a dark void): w wide, h to the crown, at `out` off the face. */
export function archFlat(T: Tri, f: FaceFn, x: number, y0: number, w: number, h: number, out: number, segs = 3): void {
  const a = w / 2;
  const ys = y0 + h - a;
  T.quad(f(x - a, y0, out), f(x + a, y0, out), f(x + a, ys, out), f(x - a, ys, out));
  for (let i = 0; i < segs; i++) {
    const t0 = (i / segs) * Math.PI;
    const t1 = ((i + 1) / segs) * Math.PI;
    T.tri(f(x, ys, out), f(x + a * Math.cos(t0), ys + a * Math.sin(t0), out), f(x + a * Math.cos(t1), ys + a * Math.sin(t1), out));
  }
}

/** A flat rectangle on a face. */
export function rectFlat(T: Tri, f: FaceFn, x0: number, x1: number, y0: number, y1: number, out: number): void {
  T.quad(f(x0, y0, out), f(x1, y0, out), f(x1, y1, out), f(x0, y1, out));
}

/**
 * A regular N-gon turned as a lathe with its flats facing the axes: `profile` is [across-the-flats
 * width, height] pairs from the bottom up (widths, not radii).
 */
export function polyLathe(b: Builder, N: number, profile: [number, number][], color: number, o?: { at?: Vec3; jitter?: boolean; mat?: 'matte' | 'glass'; glow?: boolean }): void {
  b.lathe(
    profile.map(([w, y]) => [corner(N, w), y] as [number, number]),
    color,
    { segs: N, start: Math.PI / N, at: o?.at, jitter: o?.jitter, mat: o?.mat, glow: o?.glow },
  );
}

/** An upright N-gon prism (closed), `w` across the flats, from y0 up h. */
export function polyPrism(b: Builder, N: number, w: number, y0: number, h: number, color: number, o?: { jitter?: boolean; mat?: 'matte' | 'glass'; glow?: boolean }): void {
  b.cyl(corner(N, w), h, color, { segs: N, rotY: Math.PI / N, at: [0, y0, 0], jitter: o?.jitter, mat: o?.mat, glow: o?.glow });
}

/**
 * An open railing round an N-gon `w` across the flats, standing on y: a low solid band, a top rail
 * and posts at the corners (and `mid` more along each side). About 70 to 110 triangles.
 */
export function polyRailing(b: Builder, N: number, w: number, y: number, h: number, color: number, mid = 0): void {
  polyLathe(b, N, [[w, y], [w, y + h * 0.32]], color);
  polyLathe(b, N, [[w, y + h - 0.08], [w, y + h]], color);
  const T = new Tri();
  for (let k = 0; k < N; k++) {
    const f = face(N, w, k);
    const hs = halfSide(N, w);
    const xs = [hs];
    for (let j = 1; j <= mid; j++) xs.push(-hs + (2 * hs * j) / (mid + 1));
    for (const x of xs) block(T, f, x - 0.05, x + 0.05, y, y + h, -0.05, 0.05, false);
  }
  T.put(b, color);
}

// ------------------------------------------------------------------ the octagonal tower of 961

/** Height of the stone platform (a Sumeru base) and its width across the flats. */
export const BASE_H = 1.2;
export const PLAT_W = 18.6;
/** Height of the brick bracket band, the corbelled brick cornice over it, and the balcony band (pingzuo) under each storey above the first. */
export const BAND_H = 0.55;
export const CORN_H = 0.45;
export const PZ_H = 0.7;
const WALL = [5.2, 3.9, 3.7, 3.5, 3.3, 3.1, 2.9];

export interface Storey {
  i: number;
  /** Across the flats of the brick wall of the storey. */
  w: number;
  /** Floor, wall top, cornice top, where a timber eave meets the core, the next floor. */
  y0: number;
  yW: number;
  yC: number;
  yR: number;
  yN: number;
}

export const STOREYS: Storey[] = (() => {
  const out: Storey[] = [];
  let y0 = BASE_H;
  for (let i = 0; i < WALL.length; i++) {
    const w = 10.4 - 0.62 * i;
    const yW = y0 + WALL[i];
    const yC = yW + BAND_H + CORN_H;
    const yN = i < WALL.length - 1 ? yC + PZ_H : yC;
    out.push({ i, w, y0, yW, yC, yR: yC + 0.4, yN });
    y0 = yN;
  }
  return out;
})();

/** The top of the brick core (the top of the seventh cornice), about 38 m up. */
export const CORE_TOP = STOREYS[STOREYS.length - 1].yC;

/** Doors face the four points on alternate storeys, as at the Yunyan pagoda, so the stair turns. */
export const isDoor = (i: number, k: number) => (k + i) % 2 === 0;

export interface CoreTone {
  /** The plastered walls. */
  plaster: number;
  /** Columns, lintels and bracket sets drawn in brick (and painted). */
  brick: number;
  /** The corbelled cornices and balcony bands. */
  cornice: number;
  /** Platform, steps and the stone of the base. */
  stone: number;
  /** The dark of the doorways. */
  dark: number;
}

/** The core as built in 961: white plaster, brick details washed red ochre. */
export const TONE_961: CoreTone = {
  plaster: mix(P.whitewash, P.whitewashAged, 0.4),
  brick: mix(P.templeRed, P.rammedEarth, 0.35),
  cornice: mix(P.greyBrick, P.rammedEarth, 0.25),
  stone: P.jinshanGranite,
  dark: P.lacquerBlack,
};

/** The same core after four centuries of weather with no eaves to keep the rain off. */
export const TONE_BARE: CoreTone = {
  plaster: mix(P.whitewashAged, P.rammedEarth, 0.5),
  brick: mix(P.greyBrick, P.rammedEarth, 0.55),
  cornice: mix(P.greyBrickDark, P.rammedEarth, 0.35),
  stone: mix(P.jinshanGranite, P.greyBrickDark, 0.25),
  dark: P.lacquerBlack,
};

/**
 * The brick core of the octagonal pagoda: the stone platform and its steps, seven storeys of
 * plastered brick wall with columns, a lintel, a band of brick bracket sets and a corbelled brick
 * cornice drawn on every face, a brick balcony band under each storey above the first, a doorway on
 * four faces of each storey and a blind window on the other four, and a low brick cap on top. It
 * carries no timber. Built from fixed numbers: every stage that uses it gets exactly the same pieces.
 * `cornices: false` leaves out the bracket bands and cornices, for a stage whose timber shell hides
 * them entirely (they would only cost triangles); everything else is the same.
 */
export function brickCore(b: Builder, t: CoreTone, o?: { cornices?: boolean }): void {
  const cornices = o?.cornices ?? true;
  const N = 8;
  // ---- the platform: a Sumeru base (a moulded plinth with a deep waist), steps on the front
  polyLathe(b, N, [
    [PLAT_W + 0.3, 0],
    [PLAT_W + 0.3, 0.22],
    [PLAT_W - 0.3, 0.34],
    [PLAT_W - 0.3, 0.86],
    [PLAT_W + 0.1, 0.98],
    [PLAT_W + 0.1, BASE_H],
    [0, BASE_H],
  ], t.stone);
  b.stairs(3.4, BASE_H, 2.0, 6, t.stone, { at: [0, 0, PLAT_W / 2 + 0.25 + 1.0] });

  for (const s of STOREYS) {
    const { i, w, y0, yW, yC } = s;
    const hs = halfSide(N, w);
    // the plastered wall of the storey, carried up behind the bracket band (open at both ends: the
    // balcony bands and the platform close it)
    polyLathe(b, N, [[w, y0], [w, yW + BAND_H]], t.plaster);
    // the lintel (e'fang) drawn round the top of the wall
    polyLathe(b, N, [[w + 0.12, yW - 0.42], [w + 0.12, yW]], t.brick);
    const cols = new Tri();
    const brackets = new Tri();
    const doors = new Tri();
    const bars = new Tri();
    for (let k = 0; k < N; k++) {
      const f = face(N, w, k);
      // a column drawn in brick at the corner (its two halves on the two faces)
      block(cols, f, hs - 0.24, hs, y0, yW - 0.42, 0, 0.07, false);
      block(cols, f, -hs, -hs + 0.24, y0, yW - 0.42, 0, 0.07, false);
      // brick bracket sets: one over each column, one in the middle of the face
      for (const x of [-hs + 0.2, 0]) corbel(brackets, f, x - 0.2, x + 0.2, yW, yW + BAND_H, 0.12, 0.42);
      // a doorway, or a blind window of upright bars drawn in brick
      if (isDoor(i, k)) archFlat(doors, f, 0, y0, Math.min(1.3, w * 0.13), Math.min(2.5, (yW - y0) * 0.62), 0.02);
      else {
        const wy0 = y0 + (yW - y0) * 0.3;
        const wy1 = yW - 0.75;
        rectFlat(doors, f, -0.55, 0.55, wy0, wy1, 0.02);
        for (const x of [-0.33, -0.11, 0.11, 0.33]) block(bars, f, x - 0.05, x + 0.05, wy0, wy1, 0, 0.06, false);
      }
    }
    cols.put(b, t.brick);
    if (cornices) brackets.put(b, t.brick);
    doors.put(b, t.dark);
    bars.put(b, t.brick);
    // the corbelled brick cornice: courses stepping out over the bracket sets
    const yb = yW + BAND_H;
    if (cornices) polyLathe(b, N, [[w, yb], [w + 0.84, yb], [w + 0.84, yb + 0.14], [w + 1.1, yb + 0.22], [w + 1.1, yC], [w, yC]], t.cornice);
    // the brick balcony band (pingzuo) under the next storey
    if (i < STOREYS.length - 1) polyPrism(b, N, w, yC, PZ_H, t.cornice);
  }
  // ---- the top: a low brick cap stepping in to the foot of the mast
  const w6 = STOREYS[STOREYS.length - 1].w;
  polyLathe(b, N, [[w6, CORE_TOP], [w6 * 0.6, CORE_TOP + 0.8], [0.7, CORE_TOP + 1.4], [0.02, CORE_TOP + 1.45]], t.cornice);
}

/** Where the joists of the timber balconies and the rafters of the eaves went into the core: points on the balcony bands and cornices. */
export function socketPoints(): { f: FaceFn; x: number; y: number }[] {
  const out: { f: FaceFn; x: number; y: number }[] = [];
  for (const s of STOREYS) {
    if (s.i === STOREYS.length - 1) continue;
    for (let k = 0; k < 8; k++) {
      const f = face(8, s.w, k);
      const hs = halfSide(8, s.w);
      for (const x of [-hs * 0.55, 0, hs * 0.55]) out.push({ f, x, y: s.yC + PZ_H * 0.45 });
    }
  }
  return out;
}

/** The stone drums of the ring of columns round the ground storey (the veranda, fujie): they outlast the timber. */
export const FUJIE_W = STOREYS[0].w + 4.4;
export function fujieBases(b: Builder, stone: number): void {
  const T = new Tri();
  const R = corner(8, FUJIE_W);
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
    const cx = Math.sin(a) * R;
    const cz = Math.cos(a) * R;
    // a squat octagonal drum
    for (let j = 0; j < 8; j++) {
      const a0 = (j / 8) * Math.PI * 2;
      const a1 = ((j + 1) / 8) * Math.PI * 2;
      const p = (aa: number, r: number, y: number): Vec3 => [cx + Math.sin(aa) * r, y, cz + Math.cos(aa) * r];
      T.quad(p(a0, 0.38, BASE_H), p(a1, 0.38, BASE_H), p(a1, 0.3, BASE_H + 0.25), p(a0, 0.3, BASE_H + 0.25));
      T.tri(p(a0, 0.3, BASE_H + 0.25), p(a1, 0.3, BASE_H + 0.25), [cx, BASE_H + 0.25, cz]);
    }
  }
  T.put(b, stone);
}
