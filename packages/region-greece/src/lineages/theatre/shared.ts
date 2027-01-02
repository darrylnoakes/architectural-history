import { P, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';

export const Q = { jitter: false as const };
export type Pt = [number, number];

/** A box given by its limits. */
export function bx(b: Builder, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, color: number, o: object = {}): void {
  if (Math.abs(x1 - x0) < 0.01 || y1 - y0 < 0.005 || Math.abs(z1 - z0) < 0.01) return;
  b.box(Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0), color, { at: [(x0 + x1) / 2, y0, (z0 + z1) / 2], ...Q, ...o });
}

/** The same as a solid block for walkers. */
export function solid(b: Builder, x0: number, x1: number, z0: number, z1: number): void {
  b.collider(Math.abs(x1 - x0), Math.abs(z1 - z0), { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2] });
}

/** A flat panel on a wall. */
export function flat(b: Builder, x: number, y: number, z: number, w: number, h: number, facing: Facing, color: number, depth = 0.05, o: object = {}): void {
  b.panel(w, h, color, { at: [x, y, z], facing, depth, ...Q, ...o });
}

/** A point at radius r and angle a (0 = +Z, turning towards +X) round [0, z0]. */
export const polar = (r: number, a: number, y: number, z0: number): Vec3 => [Math.sin(a) * r, y, z0 + Math.cos(a) * r];

/** An upright slab on a radius: `pts` are [distance from the middle, height]. */
export function radial(b: Builder, a: number, z0: number, pts: Pt[], t: number, color: number, holes: Pt[][] = []): void {
  b.extrude(pts, t, color, { at: [0, 0, z0], rotY: a - Math.PI / 2, holes, ...Q });
}

/** A round-headed opening as an outline. */
export function arch(x: number, y: number, w: number, h: number, n = 6): Pt[] {
  const r = w / 2, out: Pt[] = [[x - r, y]];
  for (let i = 0; i <= n; i++) out.push([x - Math.cos((i / n) * Math.PI) * r, y + h - r + Math.sin((i / n) * Math.PI) * r]);
  out.push([x + r, y]);
  return out;
}

/** The rows that are drawn: lower and upper part, the size of a step, and where the first one stands. */
export interface Bowl { r: number; y0?: number; rows: number; upper: number; rowD: number; rowH: number; wedges: number; arc?: number; turn?: number; color: number }

/** Seating without its earth bank, round [0, z0]. `turn` (degrees) swings it, for a bowl with a slice left out. */
export function seats(b: Builder, z0: number, o: Bowl): void {
  b.cavea(o.r, o.rows, o.color, {
    at: [0, o.y0 ?? 0, z0], upper: o.upper, rowD: o.rowD, rowH: o.rowH, wedges: o.wedges, arc: o.arc ?? 180, rotY: ((o.turn ?? 0) * Math.PI) / 180,
    steps: 60, bank: false, collide: true, ...Q,
  });
}

/**
 * A stage wall seen from the seats: storeys of Corinthian columns before a wall with three doors. The
 * face looks to -Z at z = zf. When it is cut the half at +X stands only `low` high.
 */
export function stageWall(b: Builder, o: { zf: number; y0: number; half: number; storeys: number; h: number; xs: number[]; wall: number; column: number; doors: Pt[]; cut: boolean; t?: number; panels?: number[] }): void {
  const t = o.t ?? 1.2, H = o.y0 + o.storeys * o.h, ent = 0.62, ped = 0.5;
  bx(b, -o.half, o.cut ? 0 : o.half, 0, H, o.zf, o.zf + t, o.wall);
  if (o.cut) bx(b, 0, o.half, 0, o.y0 + 0.5, o.zf, o.zf + t, tint(o.wall, -0.05));
  b.group({ at: [0, 0, o.zf], rotY: Math.PI }, () => {
    // seen from the seats, +X lies on the left: the half that is kept is the local x > 0
    const sides = o.cut ? [1] : [1, -1];
    for (let s = 0; o.xs.length && s < o.storeys; s++) {
      const y = o.y0 + s * o.h, hc = o.h - ent - ped, r = hc / 20;
      for (const k of sides) {
        const xs = o.xs.map((x) => x * k).sort((a, c) => a - c), x0 = xs[0] - 0.5, x1 = xs[xs.length - 1] + 0.5;
        bx(b, x0, x1, y, y + ped, 0.02, 1.15, tint(o.column, -0.06));
        for (const x of xs) b.orderColumn(r, hc, o.column, { at: [x, y + ped, 0.78], order: 'corinthian', detail: 'low', ...Q });
        bx(b, x0, x1, y + o.h - ent, y + o.h - 0.2, 0.02, 1.02, o.column);
        bx(b, x0 - 0.1, x1 + 0.1, y + o.h - 0.2, y + o.h, 0.02, 1.25, tint(o.column, 0.03));
        o.xs.forEach((x, i) => {
          const n = o.xs[i + 1];
          if (n === undefined) return;
          const m = (x + n) / 2, door = s === 0 && o.doors.some(([d]) => Math.abs(d - m) < 0.6);
          if (!door && n - x > 1.6) flat(b, k * m, y + ped + 0.35, 0.02, Math.min(1.5, n - x - 0.9), hc - 1, '+z', o.panels ? o.panels[(i + s) % o.panels.length] : tint(o.wall, -0.12), 0.05);
        });
      }
    }
    for (const [x, w] of o.doors) for (const k of x ? sides : [1]) {
      if (!x && o.cut) { flat(b, w / 4, o.y0, 0.02, w / 2, o.h - 1.2, '+z', P.oak, 0.08); continue; }
      flat(b, k * x, o.y0, 0.02, w + 0.5, o.h - 0.95, '+z', o.column, 0.07);
      flat(b, k * x, o.y0, 0.02, w, o.h - 1.2, '+z', P.oak, 0.11);
    }
  });
}

/** A plain draped block for a statue, never a likeness. */
export function statue(b: Builder, at: Vec3, h: number, color: number = P.marble): void {
  b.lasting(() => {
    b.box(0.7, 0.8, 0.7, tint(color, -0.08), { at, ...Q });
    b.cyl(h * 0.17, h, color, { at: [at[0], at[1] + 0.8, at[2]], rTop: h * 0.1, segs: 6, ...Q });
  });
}
