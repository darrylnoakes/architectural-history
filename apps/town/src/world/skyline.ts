import * as THREE from 'three';

const CELL = 32;
/** How far off the nearest thing has to be looked for: beyond this the near plane gains nothing more. */
const REACH = 64;
/** The near plane at street level, in metres. */
export const NEAR = 0.3;

const _v = new THREE.Vector3();

/**
 * How high things stand in each square of the land, whatever the year: the ground, the scenery and every
 * building made so far.
 *
 * The camera's near plane is set from it. A depth buffer shares its steps out from the near plane, so with
 * that plane at 30 cm two surfaces 3 cm apart cannot be told from each other at 400 m, and a pavement seen
 * from above flickers through the street it lies on. High above the town nothing is near, and the plane can
 * move out.
 */
export class Skyline {
  private tops = new Map<number, number>();
  /** Squares whose ground has been looked up. */
  private seen = new Set<number>();

  constructor(private ground: (x: number, z: number) => number) {}

  private raise(x0: number, x1: number, z0: number, z1: number, y: number) {
    for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++)
      for (let j = Math.floor(z0 / CELL); j <= Math.floor(z1 / CELL); j++) {
        const k = (i + 512) * 1024 + j + 512;
        if (!(this.tops.get(k)! >= y)) this.tops.set(k, y);
      }
  }

  /** Something built where it stands, its origin at the world's. */
  add(object: THREE.Object3D) {
    const visit = (o: THREE.Object3D, m: THREE.Matrix4) => {
      if ((o as THREE.Mesh).isMesh) this.addMesh((o as THREE.Mesh).geometry, m);
      for (const c of o.children) {
        c.updateMatrix();
        visit(c, new THREE.Matrix4().multiplyMatrices(m, c.matrix));
      }
    };
    visit(object, new THREE.Matrix4());
  }

  private addMesh(g: THREE.BufferGeometry, m: THREE.Matrix4) {
    const pos = g.attributes.position;
    const n = g.index ? g.index.count : pos.count;
    for (let t = 0; t + 2 < n; t += 3) {
      let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, y = -Infinity;
      for (let c = 0; c < 3; c++) {
        _v.fromBufferAttribute(pos, g.index ? g.index.getX(t + c) : t + c).applyMatrix4(m);
        x0 = Math.min(x0, _v.x);
        x1 = Math.max(x1, _v.x);
        z0 = Math.min(z0, _v.z);
        z1 = Math.max(z1, _v.z);
        y = Math.max(y, _v.y);
      }
      this.raise(x0, x1, z0, z1, y);
    }
  }

  /** Something round that stands on the land: a tree, or a building known only by its size. */
  addRound(x: number, z: number, r: number, top: number) {
    this.raise(x - r, x + r, z - r, z + r, top);
  }

  private top(i: number, j: number): number {
    const k = (i + 512) * 1024 + j + 512;
    // (the lie of the land is looked up once, when the camera first comes near)
    if (!this.seen.has(k)) {
      this.seen.add(k);
      let y = -Infinity;
      for (let a = 0; a <= 4; a++) for (let b = 0; b <= 4; b++) y = Math.max(y, this.ground((i + a / 4) * CELL, (j + b / 4) * CELL));
      this.raise(i * CELL, i * CELL, j * CELL, j * CELL, y + 3);
    }
    return this.tops.get(k)!;
  }

  /** How far a point is from the nearest thing, at most `REACH`. Never more than it really is. */
  clearance(p: THREE.Vector3): number {
    let best = REACH;
    for (let i = Math.floor((p.x - REACH) / CELL); i <= Math.floor((p.x + REACH) / CELL); i++)
      for (let j = Math.floor((p.z - REACH) / CELL); j <= Math.floor((p.z + REACH) / CELL); j++) {
        const dx = Math.max(0, i * CELL - p.x, p.x - (i + 1) * CELL);
        const dz = Math.max(0, j * CELL - p.z, p.z - (j + 1) * CELL);
        const flat = Math.hypot(dx, dz);
        if (flat < best) best = Math.min(best, Math.hypot(flat, Math.max(0, p.y - this.top(i, j))));
      }
    return best;
  }

  /** Where the camera's near plane may stand without cutting into anything. */
  near(camera: THREE.PerspectiveCamera): number {
    // what is nearest may be in the corner of the picture, where the plane is further off than straight ahead
    // (a little more is allowed for a picture slid to one side)
    const t = Math.tan((camera.fov * Math.PI) / 360) * 1.35;
    const corner = Math.sqrt(1 + t * t * (1 + camera.aspect * camera.aspect));
    return Math.max(NEAR, (0.9 * this.clearance(camera.position)) / corner);
  }
}
