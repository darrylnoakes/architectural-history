import * as THREE from 'three';
import { P, tint, type Builder, type Vec3 } from '@ah/kit';

/*
 * Cheap pieces for things there are hundreds of in the town: lines on a wall, balusters and pickets, and the shade tree
 * in every yard. They look like the kit's own from two steps away and take a third to a sixth of the triangles.
 */

/** Flat faces a few centimetres proud of a wall, in the wall's own frame: [middle, foot, width, height]. Two triangles each. */
export function faces(b: Builder, rects: [number, number, number, number][], z: number, color: number, mat?: 'matte' | 'glass'): void {
  if (!rects.length) return;
  const p: number[] = [];
  for (const [x, y, w, h] of rects) {
    const [x0, x1, y1] = [x - w / 2, x + w / 2, y + h];
    p.push(x0, y, z, x1, y, z, x1, y1, z, x0, y, z, x1, y1, z, x0, y1, z);
  }
  add(b, p, color, mat);
}

function add(b: Builder, p: number[], color: number, mat?: 'matte' | 'glass'): void {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  b.add(g, color, { jitter: false, mat });
}

/** Upright sticks of three faces, `w` thick, each [x, foot, z, height]: balusters, spindles, pickets, railings. Six triangles each. */
export function sticks(b: Builder, list: readonly (readonly [number, number, number, number])[], w: number, color: number): void {
  if (!list.length) return;
  const p: number[] = [];
  const r = w * 0.62;
  const c = [0, 1, 2].map((k): [number, number] => [r * Math.sin((k * 2 * Math.PI) / 3), r * Math.cos((k * 2 * Math.PI) / 3)]);
  for (const [x, y, z, h] of list) {
    for (let k = 0; k < 3; k++) {
      const [a, e] = [c[k], c[(k + 1) % 3]];
      p.push(x + a[0], y, z + a[1], x + e[0], y, z + e[1], x + e[0], y + h, z + e[1], x + a[0], y, z + a[1], x + e[0], y + h, z + e[1], x + a[0], y + h, z + a[1]);
    }
  }
  add(b, p, color);
}

/** A tree for a yard or a street, h tall: the kit's `tree` at a third of its cost (70 triangles, a bush 20). */
export function shadeTree(b: Builder, h: number, o: { at: Vec3; kind?: 'round' | 'conifer' | 'poplar' | 'bush'; color?: number }): void {
  const kind = o.kind ?? 'round';
  if (kind === 'conifer') {
    b.tree(h, o);
    return;
  }
  const col = o.color ?? P.leaf;
  b.group({ at: o.at, rotY: b.range(0, 6.28) }, () => {
    if (kind === 'bush') {
      b.blob(h * 0.62, col, { at: [0, h * 0.42, 0], stretch: [1.2, 0.8, 1.2], detail: 0 });
      return;
    }
    b.cyl(h * 0.034, h * 0.5, P.bark, { segs: 4 });
    if (kind === 'poplar') {
      b.blob(h * 0.16, col, { at: [0, h * 0.55, 0], stretch: [1, 2.8, 1], detail: 0 });
      return;
    }
    b.blob(h * 0.3, col, { at: [0, h * 0.64, 0], stretch: [1.08, 1, 1.08], detail: 0 });
    b.blob(h * 0.21, tint(col, 0.025), { at: [h * 0.17, h * 0.5, h * 0.04], detail: 0 });
    b.blob(h * 0.2, tint(col, -0.02), { at: [-h * 0.12, h * 0.8, -h * 0.06], detail: 0 });
  });
}
