import * as THREE from 'three';
import type { Builder, BuildingDef, Lineage } from '@ah/kit';

/*
 * The plots of the town that no story stops at are built without the faces nobody can see: the backs and the finger-thick
 * edges of panels and glazing bars laid on a wall, the far sides of rods and rails, and the undersides
 * of what stands on the ground; their smallest trees have fewer facets. A street of apartment blocks then
 * takes half the triangles and looks the same. The heroes (variant 0) are built whole.
 */
/** Keep the triangles of a geometry whose normal passes. */
function keep(g: THREE.BufferGeometry, ok: (x: number, y: number, z: number) => boolean): THREE.BufferGeometry {
  const s = g.index ? g.toNonIndexed() : g;
  if (!s.attributes.normal) s.computeVertexNormals();
  const [p, n] = [s.attributes.position.array, s.attributes.normal.array];
  const [pos, nor]: [number[], number[]] = [[], []];
  for (let i = 0; i < p.length; i += 9) if (ok(n[i], n[i + 1], n[i + 2])) for (let k = 0; k < 9; k++) pos.push(p[i + k]), nor.push(n[i + k]);
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return out;
}
const THIN = 0.075;
function slim(b: Builder): Builder {
  if (b.variant === 0) return b;
  const add = b.add.bind(b);
  let depth = -1;
  b.add = (g, color, o, turn) => {
    if (depth >= 0) return add(keep(g, depth <= 0.1 ? (_x, _y, z) => z > 0.5 : (_x, _y, z) => z > -0.5), color, o, turn);
    if (g instanceof THREE.BoxGeometry) {
      const { width: w, height: h, depth: d } = g.parameters;
      // rods: along z or x without their ends, upright ones as three-sided bars
      if (w < THIN && d < THIN) {
        const t = new THREE.CylinderGeometry(w * 0.62, w * 0.62, h, 3, 1, true).toNonIndexed();
        return add(t.translate(0, h / 2, 0), color, o, turn);
      }
      if (h < THIN && d < THIN) return add(keep(g, (x) => Math.abs(x) < 0.5), color, o, turn);
      if (h < THIN && w < THIN) return add(keep(g, (_x, _y, z) => Math.abs(z) < 0.5), color, o, turn);
    }
    // what stands on the ground or on another piece has no underside to show, nor has a chimney pot
    const level = !o?.rot && (o?.at?.[1] ?? 0) <= 0.02;
    if (g instanceof THREE.BoxGeometry && level) return add(keep(g, (_x, y) => y > -0.5), color, o, turn);
    if (g instanceof THREE.CylinderGeometry && !o?.rot && g.parameters.radiusBottom < 0.3) return add(keep(g, (_x, y) => y > -0.9), color, o, turn);
    // the crown of a small garden tree
    if (g instanceof THREE.IcosahedronGeometry && g.parameters.detail === 1 && g.parameters.radius < 1.3) {
      const few = new THREE.IcosahedronGeometry(g.parameters.radius * 1.12, 0);
      const [now, was] = [few, g].map((q) => (q.computeBoundingBox(), q.boundingBox!.getSize(new THREE.Vector3())));
      return add(few.scale((was.x / now.x) * 1.08, (was.y / now.y) * 1.08, (was.z / now.z) * 1.08), color, o, turn);
    }
    return add(g, color, o, turn);
  };
  const panel = b.panel.bind(b);
  b.panel = (w, h, color, o) => {
    depth = o?.depth ?? 0.06;
    panel(w, h, color, o);
    depth = -1;
    return b;
  };
  return b;
}
const done = new Map<BuildingDef, BuildingDef>();
const lean = (def: BuildingDef): BuildingDef => {
  if (!done.has(def)) done.set(def, { ...def, build: (b) => def.build(slim(b)) });
  return done.get(def)!;
};
export const leanLineage = (l: Lineage): Lineage => ({ ...l, stages: l.stages.map((s) => ({ ...s, def: lean(s.def) })) });
