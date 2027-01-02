// What becomes of each building when it stands as a ruin, and a fingerprint of its shape.
//   cd apps/town && npx tsx tools/ruin-report.ts <region> [lineage]
//     one line per building: its triangles, how many are carried off (loose), how many go as floors and
//     flat roofs (slab), how many stand whole (lasting), and a sum over every corner and colour that does
//     not depend on the order the pieces were made in. Marking a helper loose or lasting must leave the
//     triangle count and the sum of every building as they were: compare two runs with diff. The last
//     figure is how tall the ruin takes the building to have stood, against a house of two storeys.
//   cd apps/town && npx tsx tools/ruin-report.ts <region> <lineage> <building>
//     the pieces of one building, largest first, with the fate of each
//   cd apps/town && npx tsx tools/ruin-report.ts <region> [lineage] --tall
//     pieces that may be solid ground and are not marked so: broad, squat, taller than a man, standing on
//     the ground, and cut down like a wall in the ruin. Rock, a bank, a mound or a filled podium among
//     them wants `b.solid(...)`; the body of a house does not.
import * as THREE from 'three';
import { construct, type Built, type Region } from '@ah/kit';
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
const tall = process.argv.includes('--tall');
const [regionId, onlyLineage, onlyStage] = process.argv.slice(2).filter((x) => !x.startsWith('--'));
const region = regions[regionId];
if (!region) {
  console.error(`usage: ruin-report <${Object.keys(regions).join('|')}> [lineage] [building]`);
  process.exit(1);
}

const GONE = -32768;
const SLAB = -32767;
const WHOLE = 32767;
const MASS = 32766;

function meshes(b: Built): THREE.Mesh[] {
  const out: THREE.Mesh[] = [];
  b.object.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh && m.geometry.attributes.ruin) out.push(m);
  });
  return out;
}

/** Triangles by fate, and the order-free sum. */
function tally(b: Built) {
  let tris = 0, loose = 0, slab = 0, lasting = 0, mass = 0, small = 0, sum = 0;
  for (const m of meshes(b)) {
    const pos = m.geometry.attributes.position.array as Float32Array;
    const col = m.geometry.attributes.color.array as Float32Array;
    const ruin = m.geometry.attributes.ruin.array as Int16Array;
    const n = pos.length / 3;
    tris += n / 3;
    for (let i = 0; i < n; i++) {
      const z = ruin[i * 4 + 2];
      if (z === GONE) loose += 1 / 3;
      else if (z === SLAB) slab += 1 / 3;
      else if (z === WHOLE) lasting += 1 / 3;
      else if (z === MASS) mass += 1 / 3;
      else if (z > 0) small += 1 / 3;
      // one number per corner from its place (to the millimetre) and colour, summed
      let h = 2166136261;
      for (const v of [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]]) h = Math.imul(h ^ Math.round(v * 1000), 16777619);
      for (const v of [col[i * 3], col[i * 3 + 1], col[i * 3 + 2]]) h = Math.imul(h ^ Math.round(v * 4096), 16777619);
      sum = (sum + (h >>> 0)) % 4294967296;
    }
  }
  return { tris: Math.round(tris), loose: Math.round(loose), slab: Math.round(slab), lasting: Math.round(lasting), mass: Math.round(mass), small: Math.round(small), sum };
}

function pieces(b: Built) {
  const rows: string[] = [];
  for (const m of meshes(b)) {
    const pos = m.geometry.attributes.position.array as Float32Array;
    const ruin = m.geometry.attributes.ruin.array as Int16Array;
    for (const p of b.parts.filter((q) => q.kind === m.userData.kind)) {
      const box = new THREE.Box3();
      const v = new THREE.Vector3();
      for (let i = p.start; i < p.start + p.count; i++) box.expandByPoint(v.fromArray(pos, i * 3));
      // the fourth number holds the ground under the corner (2 cm steps from 30 m down) above three bits of the building's height
      const z = ruin[p.start * 4 + 2];
      let base = Infinity, baseTop = -Infinity;
      for (let i = p.start; i < p.start + p.count; i++) { const g = (Math.floor((ruin[i * 4 + 3] + 32768) / 8) - 1500) * 2; if (g < base) base = g; if (g > baseTop) baseTop = g; }
      const fate = z === GONE ? 'gone' : z === SLAB ? 'slab, gone' : z === WHOLE ? 'whole' : z === MASS ? 'mass, not cut' : z > 0 ? `small, foot ${(z / 100).toFixed(2)}` : `fabric, foot ${(Math.max(0, -z - 1) / 100).toFixed(2)}`;
      const cut = z !== GONE && z !== SLAB && z !== WHOLE && z !== MASS;
      const on = (base || baseTop ? `, on ${(base / 100).toFixed(2)}${baseTop > base ? `..${(baseTop / 100).toFixed(2)}` : ''}` : '') + (cut && (ruin[p.start * 4 + 3] + 32768) % 8 === 0 ? ', leans' : '');
      const s = box.getSize(new THREE.Vector3());
      const col = m.geometry.attributes.color.array as Float32Array;
      const hex = [0, 1, 2].map((k) => Math.round(Math.min(1, Math.sqrt(col[p.start * 3 + k])) * 255).toString(16).padStart(2, '0')).join('');
      rows.push(
        `${String(p.count / 3).padStart(5)} tris  ${s.x.toFixed(1).padStart(5)} × ${s.y.toFixed(1).padStart(5)} × ${s.z.toFixed(1).padStart(5)}  y ${box.min.y.toFixed(2).padStart(6)}..${box.max.y.toFixed(2).padStart(6)}  at ${((box.min.x + box.max.x) / 2).toFixed(1)}, ${((box.min.z + box.max.z) / 2).toFixed(1)}  ${m.userData.kind} #${hex}  ${fate}${on}`,
      );
    }
  }
  rows.sort((a, c) => parseInt(c) - parseInt(a));
  return rows;
}

/** Pieces that are cut like walls but have the build of solid ground. */
function tallOnes(b: Built): string[] {
  const rows: string[] = [];
  for (const m of meshes(b)) {
    const pos = m.geometry.attributes.position.array as Float32Array;
    const ruin = m.geometry.attributes.ruin.array as Int16Array;
    const col = m.geometry.attributes.color.array as Float32Array;
    for (const p of b.parts.filter((q) => q.kind === m.userData.kind)) {
      const z = ruin[p.start * 4 + 2];
      if (z === GONE || z === SLAB || z === WHOLE || z === MASS) continue;
      const box = new THREE.Box3(), v = new THREE.Vector3();
      for (let i = p.start; i < p.start + p.count; i++) box.expandByPoint(v.fromArray(pos, i * 3));
      const s = box.getSize(new THREE.Vector3()), least = Math.min(s.x, s.z);
      if (box.min.y > 0.5 || s.y <= 1.7 || least < 3 || s.y > 0.9 * least) continue;
      const hex = [0, 1, 2].map((k) => Math.round(Math.min(1, Math.sqrt(col[p.start * 3 + k])) * 255).toString(16).padStart(2, '0')).join('');
      rows.push(`    ${s.x.toFixed(1)} × ${s.y.toFixed(1)} × ${s.z.toFixed(1)}  y ${box.min.y.toFixed(2)}..${box.max.y.toFixed(2)}  at ${((box.min.x + box.max.x) / 2).toFixed(1)}, ${((box.min.z + box.max.z) / 2).toFixed(1)}  #${hex}  ${p.count / 3} tris`);
    }
  }
  return rows;
}

for (const lineage of region.lineages) {
  if (onlyLineage && lineage.id !== onlyLineage) continue;
  for (const stage of lineage.stages) {
    const def = stage.def;
    if (onlyStage && def.id !== onlyStage) continue;
    if (tall) {
      const rows = tallOnes(construct(def, 1, 0, false));
      if (rows.length) console.log(`${lineage.id}/${def.id}\n${rows.join('\n')}`);
      continue;
    }
    for (const variant of onlyStage ? [0] : [0, 1]) {
      const built = construct(def, 1, variant, false);
      if (onlyStage) {
        console.log(pieces(built).join('\n'));
        continue;
      }
      const t = tally(built);
      // how tall the ruin takes the building to have stood, against a house of two storeys
      let level = 0;
      for (const m of meshes(built)) { const r = m.geometry.attributes.ruin.array as Int16Array; for (let i = 3; i < r.length; i += 4) level = Math.max(level, (r[i] + 32768) % 8); }
      console.log(
        `${lineage.id}/${def.id} v${variant}  ${t.tris} tris  loose ${t.loose}  slab ${t.slab}  lasting ${t.lasting}  mass ${t.mass}  small ${t.small}  sum ${t.sum.toString(16).padStart(8, '0')}  stood ×${[0, 0.6, 0.8, 1, 1.4, 1.8, 2.4, 3][level]}`,
      );
    }
  }
}
