import { construct, revisionYear } from '@ah/kit';
import { plotSchedule } from '@ah/engine';
import region from '@ah/israel';
const P = region.site.detailPatches!; const D = region.site.detail!;
for (const plot of region.plots) {
  const lin = region.lineages.find((l) => l.id === plot.lineage)!;
  const [c, s] = [Math.cos(plot.rotY), Math.sin(plot.rotY)];
  for (const e of plotSchedule(plot, lin, region.end)) {
    const def = lin.stages[e.index].def;
    const cuts = construct(def, plot.seed, 0, false, revisionYear(def, e.from)).cuts ?? [];
    for (const k of cuts) {
      const pts = k.pts.map(([x, z]: [number, number]) => [plot.x + x * c + z * s, plot.z - x * s + z * c]);
      const [x0, x1, z0, z1] = [Math.min(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[1]))];
      const inside = P.find((q) => x0 > q.x0 && x1 < q.x1 && z0 > q.z0 && z1 < q.z1);
      const d = x0 > D.x0 && x1 < D.x1 && z0 > D.z0 && z1 < D.z1;
      if (!inside && !d) console.log(plot.id, def.id, Math.round(e.from), Math.round(e.to), [x0, x1, z0, z1].map((v) => v.toFixed(1)).join(' '), 'deep', k.depth);
      else if (process.env.ALL && inside) console.log('ok', plot.id, def.id, [x0, x1, z0, z1].map((v) => v.toFixed(1)).join(' '), 'step', inside.step, 'size', (x1 - x0).toFixed(1), (z1 - z0).toFixed(1));
    }
  }
}
