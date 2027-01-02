// What a building digs (cellars, cisterns, presses, tombs) where the ground's grid is too coarse to show it.
//   cd apps/town && npx tsx tools/dig-audit.ts <region>
// A hollow has to lie wholly inside the fine part of the land (site.detail) or one of its patches (site.detailPatches):
// outside them it stays full of grass, or becomes a ditch across the fields. Lists plot, stage, years, extent and depth.
import { construct, revisionYear } from '@ah/kit';
import { plotSchedule } from '@ah/engine';
import england from '@ah/england';
import italy from '@ah/italy';
import france from '@ah/france';
import usa from '@ah/usa';
import china from '@ah/china';
import japan from '@ah/japan';
import india from '@ah/india';
import egypt from '@ah/egypt';
import israel from '@ah/israel';

const region = [england, italy, france, usa, china, japan, india, egypt, israel].find((r) => r.id === process.argv[2]);
if (!region) throw new Error('which region?');
const P = region.site.detailPatches ?? []; 
const D = region.site.detail ?? { x0: 0, x1: 0, z0: 0, z1: 0 };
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
    }
  }
}
