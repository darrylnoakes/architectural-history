import type { Era, FieldStyle, Site } from './types';

/**
 * How the farmland round a town is parted into fields. The ground's shader draws the pattern
 * (`FIELD_GLSL`), so that every edge is a clean line whatever the grid of the terrain; `FieldPattern`
 * is the same arithmetic in TypeScript, for hedges and walls that must stand on those edges. The two
 * must be changed together.
 *
 * The land is turned a little from the compass and laid off in blocks (furlongs), the rows of blocks
 * staggered. Each block is ploughed one way or the other and cut into strips along that way, each
 * strip into fields. `wander` bows the lines and makes the sizes uneven.
 */

const ANGLE = 0.35;
const COS = Math.cos(ANGLE);
const SIN = Math.sin(ANGLE);

/** A repeatable number 0..1 for a pair of whole numbers: the same here and in the shader. */
export function cellHash(x: number, y: number): number {
  let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 8) / 16777216;
}

export interface FieldLayout {
  /** Side of a block, and how many strips across it and fields along a strip. */
  block: number;
  across: number;
  along: number;
  wander: number;
}

export function fieldLayout(size: [number, number] | undefined, style: FieldStyle | undefined): FieldLayout {
  const [w, l] = size ?? [78, 62];
  const big = Math.max(w, l);
  const block = big * Math.max(1, Math.round(150 / big));
  return { block, across: Math.max(1, Math.round(block / w)), along: Math.max(1, Math.round(block / l)), wander: style?.wander ?? 0.5 };
}

const changed = new Map<Era, Map<number, Era>>();
/** An era with its fields as they are in one of its years (see `Era.env.fieldChanges`): the era itself if nothing has changed yet. */
export function fieldsIn(era: Era, year: number): Era {
  const past = era.env.fieldChanges?.filter((c) => c.from <= year);
  if (!past?.length) return era;
  let of = changed.get(era);
  if (!of) changed.set(era, (of = new Map()));
  let now = of.get(past.length);
  if (!now) {
    const env = { ...era.env };
    for (const { from: _, ...fields } of past) Object.assign(env, fields);
    of.set(past.length, (now = { ...era, id: `${era.id}@${past[past.length - 1].from}`, env }));
  }
  return now;
}

export interface FieldAt {
  /** Which field: a number 0..1 that is its own. */
  id: number;
  /** Distance to the nearest edge of the field, and to the nearer end of its strip (where the plough turns). */
  edge: number;
  end: number;
  /** Place across the strip in metres: the furrows run along lines of equal `across`. */
  across: number;
}

const wx = (v: number) => 6.5 * Math.sin(v * 0.0213 + 1.3) + 2.6 * Math.sin(v * 0.0571 + 0.2);
const wy = (u: number) => 6.5 * Math.sin(u * 0.0191 + 0.4) + 2.6 * Math.sin(u * 0.0513 + 2.1);

export class FieldPattern {
  readonly layout: FieldLayout;
  constructor(size: [number, number] | undefined, style: FieldStyle | undefined) {
    this.layout = fieldLayout(size, style);
  }

  /** The pattern of an era in a site. */
  static of(era: Era, site: Site): FieldPattern {
    return new FieldPattern(era.env.fieldSize, { ...site.fieldStyle, ...era.env.fieldStyle });
  }

  private line(k: number, n: number, a: number, b: number): number {
    const { block, wander } = this.layout;
    return k <= 0 ? 0 : k >= n ? block : ((k + (cellHash(a * 31 + k, b) - 0.5) * 0.62 * wander) * block) / n;
  }

  at(x: number, z: number): FieldAt {
    const { block: S, across: nu, along: nv, wander } = this.layout;
    let u = x * COS + z * SIN;
    let v = -x * SIN + z * COS;
    const u0 = u;
    u += wander * wx(v);
    v += wander * wy(u0);
    const bv = Math.floor(v / S);
    u += cellHash(bv, 17) * S;
    const bu = Math.floor(u / S);
    const key = bu * 57 + bv * 131;
    const turned = cellHash(bu + 7, bv - 3) > 0.5;
    const lu = u - bu * S;
    const lv = v - bv * S;
    const p = turned ? lv : lu;
    const q = turned ? lu : lv;
    let i = Math.min(nu - 1, Math.floor((p / S) * nu));
    if (p < this.line(i, nu, key, 1)) i--;
    else if (p >= this.line(i + 1, nu, key, 1)) i++;
    const [p0, p1] = [this.line(i, nu, key, 1), this.line(i + 1, nu, key, 1)];
    let j = Math.min(nv - 1, Math.floor((q / S) * nv));
    if (q < this.line(j, nv, key + i * 7, 2)) j--;
    else if (q >= this.line(j + 1, nv, key + i * 7, 2)) j++;
    const [q0, q1] = [this.line(j, nv, key + i * 7, 2), this.line(j + 1, nv, key + i * 7, 2)];
    const end = Math.min(q - q0, q1 - q);
    return { id: cellHash(key * 3 + i, j * 5 + 11), edge: Math.min(p - p0, p1 - p, end), end, across: p };
  }

  /** From the pattern's own coordinates back to the land. */
  private world(u: number, v: number, bv: number): [number, number] {
    const { block: S, wander } = this.layout;
    const ur = u - cellHash(bv, 17) * S;
    let [a, b] = [ur, v];
    for (let k = 0; k < 6; k++) {
      a = ur - wander * wx(b);
      b = v - wander * wy(a);
    }
    return [a * COS - b * SIN, a * SIN + b * COS];
  }

  /**
   * The lines between the fields inside a circle, each a polyline of [x, z] points about `step`
   * metres apart: for `hedge`, `dryStoneWall` and the like.
   */
  edges(cx: number, cz: number, r: number, step = 8): [number, number][][] {
    const { block: S, across: nu, along: nv } = this.layout;
    const out: [number, number][][] = [];
    const cu = cx * COS + cz * SIN;
    const cv = -cx * SIN + cz * COS;
    const n = Math.max(2, Math.round(S / step));
    for (let bv = Math.floor((cv - r) / S) - 1; bv <= Math.floor((cv + r) / S) + 1; bv++) {
      const shift = cellHash(bv, 17) * S;
      for (let bu = Math.floor((cu + shift - r) / S) - 1; bu <= Math.floor((cu + shift + r) / S) + 1; bu++) {
        const mid = this.world((bu + 0.5) * S, (bv + 0.5) * S, bv);
        if (Math.hypot(mid[0] - cx, mid[1] - cz) > r + S * 0.8) continue;
        const key = bu * 57 + bv * 131;
        const turned = cellHash(bu + 7, bv - 3) > 0.5;
        const put = (p: number, q: number) => (turned ? this.world(bu * S + q, bv * S + p, bv) : this.world(bu * S + p, bv * S + q, bv));
        const run = (p0: number, q0: number, p1: number, q1: number, m: number) => {
          let line: [number, number][] = [];
          for (let k = 0; k <= m; k++) {
            const w = put(p0 + ((p1 - p0) * k) / m, q0 + ((q1 - q0) * k) / m);
            if (Math.hypot(w[0] - cx, w[1] - cz) <= r) line.push(w);
            else if (line.length) {
              if (line.length > 1) out.push(line);
              line = [];
            }
          }
          if (line.length > 1) out.push(line);
        };
        // (each block draws the two of its own edges that its neighbours do not)
        for (let i = 0; i < nu; i++) {
          const p = this.line(i, nu, key, 1);
          const pn = this.line(i + 1, nu, key, 1);
          run(p, 0, p, S, n);
          for (let j = 0; j < nv; j++) {
            const q = this.line(j, nv, key + i * 7, 2);
            run(p, q, pn, q, Math.max(1, Math.round((pn - p) / step)));
          }
        }
      }
    }
    return out;
  }
}

/** The same in GLSL ES 3: `fieldAt(land, layout)` gives (id, edge, end, across); layout is (block, across, along, wander). */
export const FIELD_GLSL = /* glsl */ `
float cellHash(int x, int y) {
  uint n = uint(x) * 374761393u + uint(y) * 668265263u;
  n = (n ^ (n >> 13)) * 1274126177u;
  return float((n ^ (n >> 16)) >> 8) / 16777216.0;
}
float fieldLine(int k, int n, int a, int b, vec4 L) {
  return k <= 0 ? 0.0 : k >= n ? L.x : (float(k) + (cellHash(a * 31 + k, b) - 0.5) * 0.62 * L.w) * L.x / float(n);
}
vec4 fieldAt(vec2 w, vec4 L) {
  float S = L.x;
  int nu = int(L.y + 0.5);
  int nv = int(L.z + 0.5);
  float u = w.x * ${COS.toFixed(8)} + w.y * ${SIN.toFixed(8)};
  float v = -w.x * ${SIN.toFixed(8)} + w.y * ${COS.toFixed(8)};
  float u0 = u;
  u += L.w * (6.5 * sin(v * 0.0213 + 1.3) + 2.6 * sin(v * 0.0571 + 0.2));
  v += L.w * (6.5 * sin(u0 * 0.0191 + 0.4) + 2.6 * sin(u0 * 0.0513 + 2.1));
  int bv = int(floor(v / S));
  u += cellHash(bv, 17) * S;
  int bu = int(floor(u / S));
  int key = bu * 57 + bv * 131;
  bool turned = cellHash(bu + 7, bv - 3) > 0.5;
  float lu = u - float(bu) * S;
  float lv = v - float(bv) * S;
  float p = turned ? lv : lu;
  float q = turned ? lu : lv;
  int i = min(nu - 1, int(p / S * float(nu)));
  if (p < fieldLine(i, nu, key, 1, L)) i--;
  else if (p >= fieldLine(i + 1, nu, key, 1, L)) i++;
  float p0 = fieldLine(i, nu, key, 1, L);
  float p1 = fieldLine(i + 1, nu, key, 1, L);
  int j = min(nv - 1, int(q / S * float(nv)));
  if (q < fieldLine(j, nv, key + i * 7, 2, L)) j--;
  else if (q >= fieldLine(j + 1, nv, key + i * 7, 2, L)) j++;
  float q0 = fieldLine(j, nv, key + i * 7, 2, L);
  float q1 = fieldLine(j + 1, nv, key + i * 7, 2, L);
  float end = min(q - q0, q1 - q);
  return vec4(cellHash(key * 3 + i, j * 5 + 11), min(min(p - p0, p1 - p), end), end, p);
}
`;
