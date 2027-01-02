import { roads } from './roads';
import { HALF, freeOfPlots, rng } from './taken';

/** Points beside roads: `off` metres from the middle, on one side or both, with the direction of the road. */
export function roadside(ids: (string | RegExp)[], step: number, off: number | null, from: number, to: number, o: { sides?: (1 | -1)[]; seed?: number; shake?: number; m?: number } = {}): { x: number; z: number; a: number; side: number }[] {
  const out: { x: number; z: number; a: number; side: number }[] = [];
  const r = rng(o.seed ?? 5);
  for (const road of roads) {
    if (!ids.some((k) => (typeof k === 'string' ? k === road.id : k.test(road.id)))) continue;
    if ((road.since ?? -Infinity) > from || (road.until ?? Infinity) < to) continue;
    let at = step * 0.5;
    for (let i = 0; i + 1 < road.pts.length; i++) {
      const [ax, az] = road.pts[i];
      const [bx, bz] = road.pts[i + 1];
      const L = Math.hypot(bx - ax, bz - az);
      const [ux, uz] = [(bx - ax) / L, (bz - az) / L];
      for (; at < L; at += step) {
        const u = at + (r() - 0.5) * step * (o.shake ?? 0);
        for (const side of o.sides ?? [-1, 1]) {
          const d = off ?? HALF[road.kind] - 0.7;
          const x = ax + ux * u - uz * d * side;
          const z = az + uz * u + ux * d * side;
          if (!freeOfPlots(x, z, o.m ?? 0.4, from, to)) continue;
          const crosses = roads.some((q) => q !== road && !(q.kind === road.kind && Math.abs((q.until ?? 9999) - (road.since ?? -9999)) < 1) && (q.since ?? -Infinity) < to && (q.until ?? Infinity) > from && q.pts.some((p, k) => {
            if (!k) return false;
            const [px, pz] = q.pts[k - 1];
            const l2 = (p[0] - px) ** 2 + (p[1] - pz) ** 2;
            const t = Math.max(0, Math.min(1, ((x - px) * (p[0] - px) + (z - pz) * (p[1] - pz)) / l2));
            return Math.hypot(x - px - t * (p[0] - px), z - pz - t * (p[1] - pz)) < HALF[q.kind] + 0.6;
          }));
          if (!crosses) out.push({ x, z, a: Math.atan2(ux, uz), side });
        }
      }
      at -= L;
    }
  }
  return out;
}
