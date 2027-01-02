// What stands on every plot, and when: one line per plot.
//   cd apps/town && npx tsx tools/plot-schedule.ts <region> [plotIdPrefix]
// Adding a stage to a lineage can change plots that were never meant to have it (any plot with no
// `keep` takes up every later stage). Save this list before the change and compare it after:
//   npx tsx tools/plot-schedule.ts england > before.txt   …   diff before.txt after.txt
import type { Region } from '@ah/kit';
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
import greece from '@ah/greece';

const regions: Record<string, Region> = { england, italy, france, usa, china, japan, india, egypt, israel, greece };
const region = regions[process.argv[2] ?? 'england'];
const prefix = process.argv[3] ?? '';

for (const plot of region.plots) {
  if (!plot.id.startsWith(prefix)) continue;
  const lineage = region.lineages.find((l) => l.id === plot.lineage);
  if (!lineage) {
    console.log(`${plot.id}: no lineage "${plot.lineage}"`);
    continue;
  }
  const parts = plotSchedule(plot, lineage, region.end).map((e) => {
    const to = e.to === Infinity ? '' : String(e.to);
    return `${lineage.stages[e.index].def.id}${e.state === 'ruin' ? ' (ruin)' : ''} ${e.from}-${to}`;
  });
  console.log(`${plot.id} [${plot.lineage}]: ${parts.join(', ') || 'never built on'}`);
}
