import * as THREE from 'three';
import { P, pine, tint, type Builder } from '@ah/kit';

export type V3 = [number, number, number];
export type Face = '+z' | '-z' | '+x' | '-x';

const ANG: Record<Face, number> = { '+z': 0, '+x': Math.PI / 2, '-z': Math.PI, '-x': -Math.PI / 2 };

/**
 * Loose triangles gathered by colour and added to the model as one piece a colour. It is how this
 * lineage keeps its long rows of haniwa, windows, posts and bars cheap: every face that nobody can
 * see is simply not made.
 */
export class Soup {
  private by = new Map<number, number[]>();
  constructor(private b: Builder) {}

  tri(c: number, p: V3, q: V3, r: V3): void {
    let a = this.by.get(c);
    if (!a) this.by.set(c, (a = []));
    a.push(...p, ...q, ...r);
  }

  quad(c: number, p: V3, q: V3, r: V3, s: V3): void {
    this.tri(c, p, q, r);
    this.tri(c, p, r, s);
  }

  /** A box from corner to corner; `bottom` false leaves its underside off. */
  box(c: number, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, bottom = false): void {
    this.quad(c, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
    this.quad(c, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
    this.quad(c, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);
    this.quad(c, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
    this.quad(c, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
    if (bottom) this.quad(c, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
  }

  /** A box w x h x d standing on the middle of its base, as `b.box`. */
  block(c: number, w: number, h: number, d: number, at: V3, bottom = false): void {
    this.box(c, at[0] - w / 2, at[0] + w / 2, at[1], at[1] + h, at[2] - d / 2, at[2] + d / 2, bottom);
  }

  /** A flat rectangle on a wall: `at` a point on the wall, u to the right and v up from it (bottom centre), standing `out` proud. */
  rect(c: number, at: V3, face: Face, u: number, v: number, w: number, h: number, out: number, sides = false): void {
    const a = ANG[face];
    const cs = Math.cos(a), sn = Math.sin(a);
    const pt = (uu: number, vv: number, o: number): V3 => [at[0] + cs * uu + sn * o, at[1] + vv, at[2] - sn * uu + cs * o];
    const l = u - w / 2, r = u + w / 2;
    this.quad(c, pt(l, v, out), pt(r, v, out), pt(r, v + h, out), pt(l, v + h, out));
    if (!sides) return;
    this.quad(c, pt(l, v + h, out), pt(r, v + h, out), pt(r, v + h, 0), pt(l, v + h, 0));
    this.quad(c, pt(l, v, 0), pt(r, v, 0), pt(r, v, out), pt(l, v, out));
    this.quad(c, pt(r, v, out), pt(r, v, 0), pt(r, v + h, 0), pt(r, v + h, out));
    this.quad(c, pt(l, v, 0), pt(l, v, out), pt(l, v + h, out), pt(l, v + h, 0));
  }

  /** A round-headed panel (h to the crown). */
  arch(c: number, at: V3, face: Face, u: number, v: number, w: number, h: number, out: number, n = 8): void {
    const a = ANG[face];
    const cs = Math.cos(a), sn = Math.sin(a);
    const pt = (uu: number, vv: number): V3 => [at[0] + cs * uu + sn * out, at[1] + vv, at[2] - sn * uu + cs * out];
    const R = w / 2, y = v + h - R;
    this.quad(c, pt(u - R, v), pt(u + R, v), pt(u + R, y), pt(u - R, y));
    for (let i = 0; i < n; i++) {
      const t0 = (i / n) * Math.PI, t1 = ((i + 1) / n) * Math.PI;
      this.tri(c, pt(u, y), pt(u + Math.cos(t0) * R, y + Math.sin(t0) * R), pt(u + Math.cos(t1) * R, y + Math.sin(t1) * R));
    }
  }

  /** A framed window: a frame with thin sides, one pane, and bars (columns, rows) over it. */
  window(at: V3, face: Face, u: number, v: number, w: number, h: number, o: { frame: number; glass?: number; bars?: [number, number]; border?: number; arch?: boolean }): void {
    const e = o.border ?? 0.08;
    const glass = o.glass ?? P.windowDark;
    if (o.arch) {
      this.arch(o.frame, at, face, u, v, w, h, 0.04);
      this.arch(glass, at, face, u, v + e, w - e * 2, h - e * 2, 0.07);
    } else {
      this.rect(o.frame, at, face, u, v, w, h, 0.05, true);
      this.rect(glass, at, face, u, v + e, w - e * 2, h - e * 2, 0.07);
    }
    const [nx, ny] = o.bars ?? [1, 1];
    const top = o.arch ? h - w / 2 : h - e;
    for (let i = 1; i < nx; i++) this.rect(o.frame, at, face, u - w / 2 + e + ((w - e * 2) * i) / nx, v + e, 0.05, (o.arch ? h - e * 2.2 : h - e) - e, 0.09);
    for (let j = 1; j < ny; j++) this.rect(o.frame, at, face, u, v + e + ((top - e) * j) / ny, w - e * 2, 0.05, 0.09);
  }

  /** A cheap paper screen (shoji): one lit or dark pane, a boarded foot and a few bars. */
  shoji(at: V3, face: Face, u: number, v: number, w: number, h: number, frame: number, out = 0.04, foot = 0.3): void {
    this.rect(frame, at, face, u, v, w, h, out);
    this.rect(P.shojiPaper, at, face, u, v + foot, w - 0.1, h - foot - 0.06, out + 0.02);
    this.rect(frame, at, face, u, v + foot, 0.025, h - foot, out + 0.035);
    const n = Math.max(2, Math.round((h - foot) / 0.42));
    for (let i = 1; i < n; i++) this.rect(frame, at, face, u, v + foot + ((h - foot) * i) / n, w - 0.08, 0.025, out + 0.035);
  }

  /** Add everything gathered to the model. */
  flush(o?: { jitter?: boolean }): void {
    for (const [c, a] of this.by) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(a), 3));
      g.computeVertexNormals();
      this.b.add(g, c, { jitter: o?.jitter ?? false });
    }
    this.by.clear();
  }
}

/** The national flag on its pole: white with a red disc on both faces. */
export function flagpole(b: Builder, at: V3, h: number, o?: { flag?: 'hinomaru' | 'plain' | 'none'; color?: number; pole?: number }): void {
  const s = new Soup(b);
  b.cyl(0.09, h, o?.pole ?? P.aluminium, { at, segs: 6, rTop: 0.05, jitter: false });
  b.sphere(0.13, P.gold, { at: [at[0], at[1] + h, at[2]], segs: 6, jitter: false });
  b.box(0.8, 0.35, 0.8, P.concreteWhite, { at, jitter: false });
  if (o?.flag === 'none') return;
  b.loose(() => {
    const w = 1.8, hh = 1.2, y = at[1] + h - hh - 0.25;
    const x0 = at[0] + 0.08;
    s.box(o?.color ?? P.white, x0, x0 + w, y, y + hh, at[2] - 0.015, at[2] + 0.015);
    if (o?.flag !== 'plain') {
      for (const e of [1, -1]) {
        const c: V3 = [x0 + w / 2, y + hh / 2, at[2] + e * 0.03];
        for (let i = 0; i < 10; i++) {
          const p = (k: number): V3 => [c[0] + Math.cos((k / 10) * Math.PI * 2) * 0.36, c[1] + Math.sin((k / 10) * Math.PI * 2) * 0.36, c[2]];
          s.tri(P.postRed, c, p(i), p(i + 1));
        }
      }
    }
    s.flush();
  });
}

/** The pine by the magistrate's gate, which the county office also kept. */
export function gatePine(b: Builder): void {
  pine(b, 6.4, [14.6, 0, 7.6], { seed: 6, rotY: 2.6, lean: 0.28 });
}

/** Where the magistrate's storehouse stands. The county office took over the site and kept it. */
export const KURA: V3 = [15, 0, -16.2];

/** The plastered storehouse (dozo) for the registers: thick walls, small shuttered windows, a tiled gable roof. */
export function recordStore(b: Builder): void {
  const w = 5.2, d = 6.6, h = 4.9;
  b.group({ at: KURA }, () => {
    const s = new Soup(b);
    b.box(w + 0.3, 0.45, d + 0.3, P.ishigaki, { jitter: false });
    b.box(w, h - 0.45, d, P.shikkui, { at: [0, 0.45, 0], jitter: false });
    // boarding over the foot of the walls, where the rain splashes
    b.box(w + 0.1, 1.5, d + 0.1, P.yakisugi, { at: [0, 0.45, 0], jitter: false });
    b.curvedRoof(w, d, 1.75, P.ibushiTile, {
      at: [0, h, 0], form: 'xuanshan', ridge: 'z', sag: 0.05, overhang: 0.55, verge: 0.45, thick: 0.14, segs: 2,
      ridgeEnds: 'oni', ridgeH: 0.3, ridgeW: 0.24, ridgeColor: P.ibushiTileOld, soffit: P.shikkui, wall: P.shikkui, jitter: false,
    });
    // the door: a thick plastered leaf standing open each side of a dark timber grille
    const f: V3 = [0, 0, d / 2];
    s.rect(P.shikkuiAged, f, '+z', 0, 0.45, 1.9, 2.35, 0.14, true);
    s.rect(P.sugiBoard, f, '+z', 0, 0.5, 1.3, 2.05, 0.16);
    for (const u of [-0.42, -0.14, 0.14, 0.42]) s.rect(tint(P.sugiBoard, -0.12), f, '+z', u, 0.5, 0.06, 2.05, 0.18);
    for (const e of [-1, 1]) s.block(P.shikkuiAged, 0.16, 2.1, 0.75, [e * 1.05, 0.48, d / 2 + 0.45], true);
    b.eaveSkirt(2.6, d, 1.05, 0.45, P.ibushiTile, { at: [0, 2.95, 0], only: ['+z'], sag: 0, upturn: 0, thick: 0.1, segs: 2, jitter: false });
    // upper windows with a hood and plastered shutters
    for (const [face, at] of [['+z', f], ['-z', [0, 0, -d / 2]], ['-x', [-w / 2, 0, 0]], ['+x', [w / 2, 0, 0]]] as [Face, V3][]) {
      s.rect(P.shikkuiAged, at, face, 0, 3.55, 1.1, 0.95, 0.1, true);
      s.rect(P.black, at, face, 0, 3.65, 0.62, 0.72, 0.12);
      for (const u of [-0.16, 0.0, 0.16]) s.rect(P.ishigaki, at, face, u, 3.65, 0.05, 0.72, 0.14);
    }
    s.flush();
    b.box(1.5, 0.22, 0.7, P.ishigaki, { at: [0, 0, d / 2 + 0.5], jitter: false });
  });
}
