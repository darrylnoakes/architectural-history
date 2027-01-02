import * as THREE from 'three';
import { P, facingAngle, type Builder, type Facing } from '@ah/kit';

/*
 * Windows and railings with only the faces that can be seen. There are thousands of them in the town, and closed
 * boxes three and four deep cost more triangles than all its walls.
 */
type WindowOpts = NonNullable<Parameters<Builder['window']>[2]>;

/** Flat faces in the plane of a wall, put together as one piece. */
class Faces {
  private p: number[] = [];
  rect(x0: number, x1: number, y0: number, y1: number, z: number): void {
    this.p.push(x0, y0, z, x1, y0, z, x1, y1, z, x0, y0, z, x1, y1, z, x0, y1, z);
  }
  /** The top and the two sides of something that stands out from the wall. */
  edges(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): void {
    this.p.push(x0, y1, z1, x1, y1, z1, x1, y1, z0, x0, y1, z1, x1, y1, z0, x0, y1, z0);
    this.p.push(x0, y0, z0, x0, y0, z1, x0, y1, z1, x0, y0, z0, x0, y1, z1, x0, y1, z0);
    this.p.push(x1, y0, z1, x1, y0, z0, x1, y1, z0, x1, y0, z1, x1, y1, z0, x1, y1, z1);
  }
  /** A face with an arched head, its outline going round the same way as a rect's, and if `z0` is given its edge back to there. */
  head(pts: [number, number][], z: number, z0?: number): void {
    for (let i = 1; i + 1 < pts.length; i++) this.p.push(...pts[0], z, ...pts[i], z, ...pts[i + 1], z);
    if (z0 === undefined) return;
    for (let i = 1; i < pts.length; i++) {
      const [[ax, ay], [bx, by]] = [pts[i], pts[(i + 1) % pts.length]];
      this.p.push(ax, ay, z, ax, ay, z0, bx, by, z0, ax, ay, z, bx, by, z0, bx, by, z);
    }
  }
  geometry(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.computeVertexNormals();
    return g;
  }
}

/** The outline of an opening with an arched head, from its left foot, as the builder draws them. */
function arched(shape: string, w: number, h: number, y0: number): [number, number][] {
  const a = w / 2;
  const pts: [number, number][] = [[-a, y0], [a, y0]];
  const arc = (cx: number, cy: number, r: number, from: number, to: number, n: number) => {
    for (let i = 0; i <= n; i++) {
      const t = from + ((to - from) * i) / n;
      pts.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]);
    }
  };
  if (shape === 'round') arc(0, y0 + Math.max(0, h - a), a, 0, Math.PI, 7);
  else if (shape === 'segmental') {
    const rise = Math.min(h * 0.5, w * 0.18);
    const r = (a * a + rise * rise) / (2 * rise);
    const phi = Math.asin(a / r);
    arc(0, y0 + h - r, r, Math.PI / 2 - phi, Math.PI / 2 + phi, 4);
  } else {
    const rise = Math.min(h * 0.6, w * 0.866);
    const r = (a * a + rise * rise) / (2 * a);
    const phi = Math.atan2(rise, r - a);
    arc(a - r, y0 + h - rise, r, 0, phi, 4);
    arc(r - a, y0 + h - rise, r, Math.PI - phi, Math.PI, 4);
  }
  return pts;
}

/** As `Builder.window`. Round and glass ones are left to it. */
export function flatWindow(b: Builder, w: number, h: number, o: WindowOpts = {}): void {
  if (o.shape === 'circle' || o.mat || o.rot) return void b.window(w, h, o);
  const border = o.border ?? Math.min(0.12, w * 0.12);
  const [F, G] = [new Faces(), new Faces()];
  const shape = o.shape ?? 'rect';
  const [a, y0, y1] = [w / 2 - border, border, h - border];
  if (shape === 'rect') {
    F.rect(-w / 2, w / 2, 0, h, 0.05);
    F.edges(-w / 2, w / 2, 0, h, -0.03, 0.05);
    G.rect(-a, a, y0, y1, 0.075);
  } else {
    F.head(arched(shape, w, h, 0), 0.05, -0.03);
    G.head(arched(shape, 2 * a, y1 - y0, y0), 0.075);
  }
  // (a bar stops where the head begins to curve)
  const straight = shape === 'rect' ? y1 : y1 - a;
  if (o.bars) {
    const t = Math.min(0.05, a * 0.12) / 2;
    for (let i = 1; i < o.bars[0]; i++) {
      const x = -a + (2 * a * i) / o.bars[0];
      F.rect(x - t, x + t, y0, y1, 0.09);
    }
    for (let j = 1; j < o.bars[1]; j++) {
      const y = y0 + ((y1 - y0) * j) / o.bars[1];
      if (y > straight) continue;
      F.rect(-a, a, y, y + 2 * t, 0.09);
    }
  }
  const at = { at: o.at, rotY: facingAngle(o.facing as Facing | undefined) + (o.rotY ?? 0), jitter: false } as const;
  b.add(F.geometry(), o.frame ?? P.white, at);
  b.add(G.geometry(), o.glass ?? P.windowDark, at);
}

/** A row of thin upright posts between two points: two faces each way instead of a box. */
export function pales(b: Builder, x0: number, z0: number, x1: number, z1: number, h: number, color: number, gap: number, w = 0.07): void {
  const len = Math.hypot(x1 - x0, z1 - z0);
  const n = Math.max(2, Math.round(len / gap));
  const p: number[] = [];
  const [ux, uz] = [(x1 - x0) / len, (z1 - z0) / len];
  const quad = (ax: number, az: number, bx: number, bz: number) => p.push(ax, 0, az, bx, 0, bz, bx, h, bz, ax, 0, az, bx, h, bz, ax, h, az);
  for (let i = 0; i <= n; i++) {
    const [x, z] = [x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n];
    const [dx, dz, ex, ez] = [(ux * w) / 2, (uz * w) / 2, (-uz * w) / 2, (ux * w) / 2];
    quad(x - dx + ex, z - dz + ez, x + dx + ex, z + dz + ez);
    quad(x + dx - ex, z + dz - ez, x - dx - ex, z - dz - ez);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  b.add(g, color, { jitter: false });
}

/** A flat arch of blocks in two colours by turns over an opening `w` wide: the front of each, and the edge it throws a shadow with. */
export function voussoirs(b: Builder, x: number, y: number, z: number, w: number, colors: [number, number], n = 7): void {
  const bags = [new Faces(), new Faces()];
  for (let i = 0; i < n; i++) {
    const [t0, t1] = [Math.PI * (1 - i / n), Math.PI * (1 - (i + 1) / n)];
    const r = w / 2 + 0.02;
    const at = (t: number, k: number): [number, number] => [Math.cos(t) * (r + k), Math.sin(t) * (r + k) * 0.45 - 0.08];
    bags[i % 2].head([at(t0, 0), at(t1, 0), at(t1, 0.24), at(t0, 0.24)], 0.05);
  }
  bags.forEach((f, i) => b.add(f.geometry(), colors[i], { at: [x, y, z], jitter: false }));
}

/** As `Builder.chimney`, its pots five-sided and without a foot. */
export function stack(b: Builder, w: number, h: number, d: number, color: number, o: Parameters<Builder['chimney']>[4] = {}): void {
  b.chimney(w, h, d, color, { ...o, pots: 0 });
  const pots = o.pots ?? 0;
  if (!pots) return;
  const p: number[] = [];
  for (let i = 0; i < pots; i++) {
    const x = pots === 1 ? 0 : -w / 2 + 0.22 + ((w - 0.44) * i) / (pots - 1);
    const at = (k: number, r: number, y: number) => [x + Math.cos((k / 5) * Math.PI * 2) * r, h + 0.1 + y, Math.sin((k / 5) * Math.PI * 2) * r];
    for (let k = 0; k < 5; k++) p.push(...at(k, 0.11, 0), ...at(k, 0.09, 0.44), ...at(k + 1, 0.09, 0.44), ...at(k, 0.11, 0), ...at(k + 1, 0.09, 0.44), ...at(k + 1, 0.11, 0));
    for (let k = 1; k < 4; k++) p.push(...at(0, 0.09, 0.44), ...at(k + 1, 0.09, 0.44), ...at(k, 0.09, 0.44));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  b.add(g, o.potColor ?? P.terracotta, { at: o.at, rotY: o.rotY, jitter: false });
}
