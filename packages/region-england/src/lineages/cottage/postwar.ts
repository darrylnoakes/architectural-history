import { P, tint, type Builder } from '@ah/kit';

/** Concrete or timber posts with two or three strands of wire between them, from p0 to p1 on the ground. */
export function postWire(
  b: Builder,
  p0: [number, number],
  p1: [number, number],
  o: { h?: number; post?: number; wire?: number; strands?: number; gap?: number } = {},
): void {
  const h = o.h ?? 1.0;
  const post = o.post ?? P.concrete;
  const wire = o.wire ?? P.steel;
  const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
  const n = Math.max(1, Math.round(len / (o.gap ?? 2.6)));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    b.box(0.1, h + 0.05, 0.1, post, { at: [p0[0] + (p1[0] - p0[0]) * t, 0, p0[1] + (p1[1] - p0[1]) * t] });
  }
  const strands = o.strands ?? 2;
  for (let k = 1; k <= strands; k++) {
    const y = (h * k) / (strands + 0.4);
    b.beam([p0[0], y, p0[1]], [p1[0], y, p1[1]], 0.025, 0.025, wire);
  }
}

/** A close-boarded timber fence (boards on arris rails between posts, a gravel board at the foot). */
export function closeBoard(
  b: Builder,
  p0: [number, number],
  p1: [number, number],
  o: { h?: number; color?: number } = {},
): void {
  const h = o.h ?? 1.8;
  const color = o.color ?? P.larch;
  const dx = p1[0] - p0[0];
  const dz = p1[1] - p0[1];
  const len = Math.hypot(dx, dz);
  const n = Math.max(1, Math.round(len / 1.83));
  b.group({ at: [(p0[0] + p1[0]) / 2, 0, (p0[1] + p1[1]) / 2], rotY: Math.atan2(-dz, dx) }, () => {
    b.box(len, h - 0.15, 0.05, color, { at: [0, 0.15, 0] });
    b.box(len, 0.15, 0.06, P.concreteDark, { at: [0, 0, 0] });
    for (let i = 0; i <= n; i++) b.box(0.1, h + 0.05, 0.1, tint(color, -0.12), { at: [-len / 2 + (len * i) / n, 0, 0] });
  });
}

/** A washing line between two T-shaped posts, with a little washing pegged out. */
export function washingLine(b: Builder, p0: [number, number], p1: [number, number], washing: number[] = []): void {
  const h = 2.0;
  const dx = p1[0] - p0[0];
  const dz = p1[1] - p0[1];
  const ang = Math.atan2(-dz, dx);
  for (const p of [p0, p1]) {
    b.box(0.08, h, 0.08, P.oakSilver, { at: [p[0], 0, p[1]] });
    b.group({ at: [p[0], h - 0.08, p[1]], rotY: ang }, () => b.box(0.06, 0.06, 0.5, P.oakSilver));
  }
  b.loose(() => {
    b.beam([p0[0], h - 0.06, p0[1]], [p1[0], h - 0.06, p1[1]], 0.02, 0.02, P.white);
    washing.forEach((c, i) => {
      const t = (i + 1) / (washing.length + 1);
      b.group({ at: [p0[0] + dx * t, h - 0.08 - 0.62, p0[1] + dz * t], rotY: ang }, () => b.box(0.55, 0.6, 0.02, c));
    });
  });
}

/** A small garden shed w × d with a lean-to roof falling to the back (-Z of the group), door on the front. */
export function gardenShed(
  b: Builder,
  at: [number, number, number],
  rotY: number,
  o: { w?: number; d?: number; wall?: number; roof?: number; door?: number } = {},
): void {
  const w = o.w ?? 1.8;
  const d = o.d ?? 1.3;
  const wall = o.wall ?? P.oak;
  b.group({ at, rotY }, () => {
    b.box(w, 1.9, d, wall);
    b.shed(w + 0.2, d + 0.2, 0.3, o.roof ?? P.asphalt, { at: [0, 1.9, 0], high: '+z' });
    b.panel(0.7, 1.7, o.door ?? tint(wall, -0.1), { at: [w * 0.22, 0, d / 2], facing: '+z' });
    b.window(0.5, 0.4, { at: [-w * 0.25, 1.2, d / 2], facing: '+z', frame: tint(wall, 0.08), border: 0.05 });
  });
}

/** A wheelie bin (from the late 1980s): green, black or blue. */
export function wheelieBin(b: Builder, at: [number, number, number], rotY: number, color: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(0.58, 1.0, 0.72, color);
      b.box(0.62, 0.06, 0.78, tint(color, -0.05), { at: [0, 1.0, 0.02] });
      b.log(0.1, 0.62, 0x1d1d1f, { at: [0, 0, -0.3], segs: 6 });
    });
  });
}
