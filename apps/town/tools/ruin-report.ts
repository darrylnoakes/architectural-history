// What is left of every building at each age of its ruin, and whether it can stand.
//   cd apps/town && npx tsx tools/ruin-report.ts <region> [lineage] [building] [--all]
// For a fresh wreck, a shell, broken walls and old stumps (5, 60, 200 and 900 years) it gives the
// triangles against those of the whole building, and lists what is wrong:
//   HANGS    a lump of fabric that touches nothing that reaches the ground: how big, and where
//   SPILLS   rubble more than a metre and a half beyond the building
//   COSTS    more than twice the triangles of the building, and more than 6,000
//   NUMBERS  a position or colour that is not a number
// `--all` prints a line for every building, not only those with something to say. Exit code 1 for NUMBERS.
import { construct, constructRuin, type Region } from '@ah/kit';

const args = process.argv.slice(2).filter((a) => !a.startsWith('--')), all = process.argv.includes('--all');
const [id, onlyLineage, onlyBuilding] = args;
if (!id) { console.error('usage: npx tsx tools/ruin-report.ts <region> [lineage] [building] [--all]'); process.exit(2); }
const region = (await import(`@ah/${id}`)).default as Region;
const AGES = [5, 60, 200, 900], CELL = 0.3;

/** Lumps of a model that touch nothing reaching the ground: how many cells they fill, and where they are. */
function hanging(pos: Float32Array): { n: number; x: number; y: number; z: number }[] {
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < pos.length; i++) { const a = i % 3; if (pos[i] < lo[a]) lo[a] = pos[i]; if (pos[i] > hi[a]) hi[a] = pos[i]; }
  const nx = Math.ceil((hi[0] - lo[0]) / CELL) + 3, ny = Math.ceil((hi[1] - lo[1]) / CELL) + 3, nz = Math.ceil((hi[2] - lo[2]) / CELL) + 3, room = new Uint8Array(nx * ny * nz);
  for (let t = 0; t + 8 < pos.length; t += 9) {
    const ax = pos[t + 3] - pos[t], ay = pos[t + 4] - pos[t + 1], az = pos[t + 5] - pos[t + 2], bx = pos[t + 6] - pos[t], by = pos[t + 7] - pos[t + 1], bz = pos[t + 8] - pos[t + 2];
    const n = Math.max(1, Math.ceil(Math.sqrt(Math.max(ax * ax + ay * ay + az * az, bx * bx + by * by + bz * bz, (ax - bx) ** 2 + (ay - by) ** 2 + (az - bz) ** 2)) / (CELL * 0.9)));
    for (let i = 0; i <= n; i++) for (let j = 0; i + j <= n; j++) {
      const u = i / n, v = j / n;
      room[(Math.floor((pos[t + 1] + ay * u + by * v - lo[1]) / CELL + 1) * nz + Math.floor((pos[t + 2] + az * u + bz * v - lo[2]) / CELL + 1)) * nx + Math.floor((pos[t] + ax * u + bx * v - lo[0]) / CELL + 1)] = 1;
    }
  }
  const out: { n: number; x: number; y: number; z: number }[] = [], ground = Math.floor((0.35 - lo[1]) / CELL + 1), todo: number[] = [];
  for (let start = 0; start < room.length; start++) {
    if (room[start] !== 1) continue;
    room[start] = 2; todo.push(start);
    let n = 0, sx = 0, sy = 0, sz = 0, grounded = false;
    while (todo.length) {
      const c = todo.pop()!, i = c % nx, k = Math.floor(c / nx) % nz, j = Math.floor(c / (nx * nz));
      n++; sx += i; sy += j; sz += k;
      if (j <= ground) grounded = true;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let d = -1; d <= 1; d++) { const q = c + (a * nz + b) * nx + d; if (room[q] === 1) { room[q] = 2; todo.push(q); } }
    }
    if (!grounded && n > 3) out.push({ n, x: lo[0] + (sx / n - 0.5) * CELL, y: lo[1] + (sy / n - 0.5) * CELL, z: lo[2] + (sz / n - 0.5) * CELL });
  }
  return out;
}

let bad = 0, hangs = 0, seen = 0, was = 0;
const now = [0, 0, 0, 0];
for (const l of region.lineages) {
  if (onlyLineage && l.id !== onlyLineage) continue;
  for (const { def } of l.stages) {
    if (onlyBuilding && def.id !== onlyBuilding) continue;
    const whole = construct(def, 3, 0, false), wrong: string[] = [], tris: number[] = [];
    seen++; was += whole.triangles;
    AGES.forEach((years, i) => {
      const r = constructRuin(def, 3, 0, -Infinity, { years, dry: !!region.site.barren });
      tris.push(r.triangles); now[i] += r.triangles;
      for (const o of r.object.children) {
        const g = (o as unknown as { geometry: { attributes: Record<string, { array: Float32Array }> } }).geometry.attributes;
        for (const name of ['position', 'color']) if (g[name].array.some((v) => !Number.isFinite(v))) { wrong.push(`NUMBERS ${years} y: ${name}`); bad++; }
        const lumps = hanging(g.position.array);
        hangs += lumps.length;
        if (lumps.length) wrong.push(`HANGS ${years} y: ${lumps.sort((a, b) => b.n - a.n).slice(0, 4).map((h) => `${h.n} at ${h.x.toFixed(1)}, ${h.y.toFixed(1)}, ${h.z.toFixed(1)}`).join('; ')}${lumps.length > 4 ? `; and ${lumps.length - 4} more` : ''}`);
      }
      const over = Math.max(whole.bounds.min.x - r.bounds.min.x, r.bounds.max.x - whole.bounds.max.x, whole.bounds.min.z - r.bounds.min.z, r.bounds.max.z - whole.bounds.max.z);
      if (over > 1.5) wrong.push(`SPILLS ${years} y: ${over.toFixed(1)} m`);
      if (r.triangles > 2 * whole.triangles && r.triangles > 6000) wrong.push(`COSTS ${years} y: ${r.triangles} against ${whole.triangles}`);
    });
    if (all || wrong.length) console.log(`${l.id}/${def.id}  ${whole.triangles} -> ${tris.join(', ')}${wrong.map((w) => `\n    ${w}`).join('')}`);
  }
}
console.log(`${id}: ${seen} buildings, ${was} triangles whole, ${now.join(', ')} as ruins of ${AGES.join(', ')} years; ${hangs} hanging lumps`);
process.exit(bad ? 1 : 0);
