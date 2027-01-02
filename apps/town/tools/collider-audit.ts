// Colliders and decks declared inside a moved or turned b.group().
// b.collider() and b.deck() take positions in the BUILDING's frame: unlike b.light() and b.dig() they
// do not follow the group they are called in. A call inside a group is right only if it was given
// the building's own coordinates. This lists every such call and counts the model's vertices inside
// the rectangle where it is now and where the group would have put it; far more geometry at the
// second place means the call is misplaced (walkers are blocked, or stand, in the wrong spot).
// The verdict is a guess: a rectangle that lands on other geometry (the main block at the origin)
// counts as right, so read the code of every call in a group when a building is new (-v).
//   cd apps/town && npx tsx tools/collider-audit.ts [region] [-v] [lineage]
//     -v lists every call inside a group, not only the doubtful ones
import * as THREE from 'three';
import { Builder, construct, type Region } from '@ah/kit';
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
type Rec = { kind: string; asIs: [number, number, number, number, number]; moved: [number, number, number, number, number]; y?: number; yMoved?: number };
let recs: Rec[] = [];
const P = Builder.prototype as any;
for (const name of ['collider', 'deck']) {
  const orig = P[name];
  P[name] = function (...a: any[]) {
    const m: THREE.Matrix4 = this.stack[this.stack.length - 1];
    const e = m.elements;
    const id = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    // the kit's own helpers (deckHere in indian.ts, terrace in chinese.ts) already convert to the building's frame
    const fromKit = name === 'deck' && /deckHere|\bterrace\b/.test(new Error().stack ?? '');
    if (!fromKit && e.some((v: number, i: number) => Math.abs(v - id[i]) > 1e-6)) {
      const o = name === 'collider' ? a[2] : a[3];
      const x = o?.at?.[0] ?? 0, z = o?.at?.[2] ?? 0, r = o?.rotY ?? 0;
      const v = new THREE.Vector3(x, name === 'deck' ? a[2] : 0, z).applyMatrix4(m);
      const yaw = Math.atan2(e[8], e[0]) ;
      recs.push({ kind: name, asIs: [x, z, a[0], a[1], r], moved: [v.x, v.z, a[0], a[1], r + yaw], y: name === 'deck' ? a[2] : undefined, yMoved: name === 'deck' ? v.y : undefined });
    }
    return orig.apply(this, a);
  };
}
function score(pos: Float32Array[], [cx, cz, w, d, r]: number[], y?: number): number {
  const c = Math.cos(r), s = Math.sin(r);
  let n = 0;
  for (const a of pos) for (let i = 0; i < a.length; i += 3) {
    const dx = a[i] - cx, dz = a[i + 2] - cz;
    const lx = dx * c - dz * s, lz = dx * s + dz * c;
    if (Math.abs(lx) > w / 2 + 0.3 || Math.abs(lz) > d / 2 + 0.3) continue;
    if (y === undefined ? a[i + 1] > 0.8 : Math.abs(a[i + 1] - y) < 0.4) n++;
  }
  return n;
}
const only = process.argv[2];
const verbose = process.argv[3] === '-v';
const onlyLineage = process.argv[verbose ? 4 : 3];
for (const [rid, region] of Object.entries(regions)) {
  if (only && only !== rid) continue;
  let wrong = 0, meantAbs = 0, same = 0, total = 0;
  const lines: string[] = [];
  for (const lin of region.lineages) for (const st of lin.stages) {
    if (onlyLineage && lin.id !== onlyLineage) continue;
    recs = [];
    const built = construct(st.def, 1, 0, false, 2030);
    if (!recs.length) continue;
    const pos: Float32Array[] = [];
    built.object.updateMatrixWorld(true);
    built.object.traverse((o) => { const g = (o as THREE.Mesh).geometry; if (g?.attributes?.position) pos.push(g.attributes.position.array as Float32Array); });
    for (const rc of recs) {
      total++;
      const shift = Math.hypot(rc.asIs[0] - rc.moved[0], rc.asIs[1] - rc.moved[1]) + Math.abs(rc.asIs[4] - rc.moved[4]) * 5 + Math.abs((rc.y ?? 0) - (rc.yMoved ?? 0));
      const a = score(pos, rc.asIs, rc.y), b = score(pos, rc.moved, rc.yMoved);
      let verdict = 'same';
      if (shift < 0.3 || Math.abs(a - b) <= 0.15 * Math.max(a, b, 8)) { same++; }
      else if (b > a) { wrong++; verdict = 'MISPLACED now'; }
      else { meantAbs++; verdict = 'right now (would break)'; }
      if (verbose || verdict !== 'same') lines.push(`  ${lin.id}/${st.def.id} ${rc.kind} now (${rc.asIs[0].toFixed(1)},${rc.asIs[1].toFixed(1)}) group puts it (${rc.moved[0].toFixed(1)},${rc.moved[1].toFixed(1)}) ${rc.asIs[2].toFixed(1)}x${rc.asIs[3].toFixed(1)}: geometry now ${a}, moved ${b}: ${verdict}`);
    }
  }
  console.log(`== ${rid}: ${total} in groups; misplaced now ${wrong}; right now ${meantAbs}; no difference ${same}`);
  lines.forEach((l) => console.log(l));
}
