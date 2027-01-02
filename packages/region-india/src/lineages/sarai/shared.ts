import * as THREE from 'three';
import { P, tint, type Builder } from '@ah/kit';

/*
 * Pieces shared by the sarai lineage. The kit's arcades and merlons are drawn for a front seen close
 * to; a walled inn needs three hundred metres of battlement and fifty arches, so this file has plain
 * versions of both at about 30 and 14 triangles each.
 */

type At = [number, number, number];

const TRIS = (t: number[]): THREE.BufferGeometry => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(t), 3));
  g.computeVertexNormals();
  return g;
};

/** The outline of one arched opening from its left foot to its right foot, centred on x = c. */
function archLine(c: number, open: number, openH: number, shape: 'point' | 'cusp' | 'flat'): [number, number][] {
  const a = open / 2;
  if (shape === 'flat') return [[c - a, 0], [c - a, openH], [c + a, openH], [c + a, 0]];
  const rise = open * (shape === 'cusp' ? 0.5 : 0.46);
  const s = openH - rise;
  const half: [number, number][] =
    shape === 'point'
      ? [[1, 0], [0.8, 0.52]]
      : [[1, 0], [0.98, 0.3], [0.68, 0.42], [0.62, 0.72], [0.3, 0.78]];
  const left = half.map(([x, y]) => [c - a * x, s + rise * y] as [number, number]);
  const right = half.map(([x, y]) => [c + a * x, s + rise * y] as [number, number]).reverse();
  return [[c - a, 0], ...left, [c, openH], ...right, [c + a, 0]];
}

/** A plain wall `len` long (along X, centred on `at`) with n arched openings down to its foot. */
export function arches(
  b: Builder, len: number, h: number, n: number, color: number,
  o: { at: At; rotY?: number; open: number; openH: number; t?: number; shape?: 'point' | 'cusp' | 'flat' },
): void {
  const pts: [number, number][] = [[-len / 2, 0]];
  for (let i = 0; i < n; i++) pts.push(...archLine(-len / 2 + (len * (i + 0.5)) / n, o.open, o.openH, o.shape ?? 'point'));
  pts.push([len / 2, 0], [len / 2, h], [-len / 2, h]);
  b.extrude(pts, o.t ?? 0.4, color, { at: o.at, rotY: o.rotY });
}

/** Pentagonal merlons with no underside, in a line along X or, with `radius`, round a circle. */
export function merlons(b: Builder, len: number, color: number, o: { at: At; rotY?: number; w?: number; h?: number; t?: number; spacing?: number; radius?: number; count?: number }): void {
  const w = o.w ?? 1.3, h = o.h ?? 1.2, t = (o.t ?? 0.45) / 2;
  const n = o.count ?? Math.max(1, Math.floor(len / (o.spacing ?? 2)));
  const out: number[] = [];
  const prof: [number, number][] = [[-w / 2, 0], [-w / 2, h * 0.58], [0, h], [w / 2, h * 0.58], [w / 2, 0]];
  for (let i = 0; i < n; i++) {
    const ang = o.radius ? ((i + 0.5) / n) * Math.PI * 2 : 0;
    const cx = o.radius ? 0 : -len / 2 + (len * (i + 0.5)) / n;
    const q = (k: number, s: number): number[] => {
      const x = cx + prof[k]![0], y = prof[k]![1], z = s * t + (o.radius ?? 0);
      return [x * Math.cos(ang) + z * Math.sin(ang), y, -x * Math.sin(ang) + z * Math.cos(ang)];
    };
    const tri = (a: number[], c: number[], d: number[]) => out.push(...a, ...c, ...d);
    for (const k of [1, 2, 3]) {
      tri(q(0, 1), q(k + 1, 1), q(k, 1));
      tri(q(0, -1), q(k, -1), q(k + 1, -1));
    }
    for (let k = 0; k < 4; k++) {
      tri(q(k, 1), q(k + 1, 1), q(k + 1, -1));
      tri(q(k, 1), q(k + 1, -1), q(k, -1));
    }
  }
  b.add(TRIS(out), color, { at: o.at, rotY: o.rotY });
}

/** A one-humped camel, standing or sitting, facing local +Z. */
export function camel(b: Builder, at: At, rotY: number, o?: { sitting?: boolean; load?: number }): void {
  return b.loose(() => {
    const c = tint(P.cob, -0.08);
    b.group({ at, rotY }, () => {
      const y = o?.sitting ? 0.35 : 1.3;
      if (o?.sitting) b.sym((s) => b.box(0.22, 0.3, 1.7, c, { at: [s * 0.32, 0, 0] }));
      else for (const z of [-0.62, 0.62]) b.sym((s) => b.box(0.15, 1.4, 0.17, c, { at: [s * 0.24, 0, z] }));
      b.box(0.68, 0.72, 1.75, c, { at: [0, y, 0] });
      b.cone(0.42, 0.55, c, { at: [0, y + 0.68, -0.05], segs: 5 });
      b.beam([0, y + 0.35, 0.8], [0, y + 0.42, 1.35], 0.26, 0.3, c);
      b.beam([0, y + 0.3, 1.3], [0, y + 1.25, 1.55], 0.2, 0.24, c);
      b.box(0.2, 0.22, 0.52, c, { at: [0, y + 1.18, 1.7] });
      if (o?.load) b.sym((s) => b.box(0.34, 0.6, 0.95, o.load!, { at: [s * 0.5, y + 0.15, -0.05] }));
    });
  });
}

/** Three clay lumps, a pot and embers. */
export function hearth(b: Builder, at: At, lit = true): void {
  b.group({ at }, () => {
    b.box(0.7, 0.22, 0.12, P.gobarPlaster, { at: [0, 0, -0.25] });
    b.sym((s) => b.box(0.12, 0.22, 0.5, P.gobarPlaster, { at: [s * 0.29, 0, 0] }));
    b.loose(() => {
      if (lit) b.box(0.3, 0.08, 0.3, P.saffron, { at: [0, 0.02, 0.02], glow: true });
      b.cyl(0.12, 0.3, P.kiln, { at: [0, 0.2, -0.05], rTop: 0.2, segs: 6 });
    });
  });
}

/** A masonry well: a ring kerb with dark water inside, two posts and a pulley beam. */
export function well(b: Builder, at: At, r: number, stone: number, o?: { kerb?: number; frame?: number }): void {
  const k = o?.kerb ?? 0.75;
  b.group({ at }, () => {
    b.lathe([[r + 0.32, 0], [r + 0.32, k], [r, k], [r, 0.1]], stone, { segs: 12 });
    b.cyl(r, 0.12, tint(P.water, -0.28), { segs: 12, jitter: false });
    if (o?.frame) {
      b.sym((s) => b.box(0.16, k + 1.5, 0.16, o.frame!, { at: [s * (r + 0.16), 0, 0] }));
      b.box(r * 2 + 0.7, 0.16, 0.16, o.frame, { at: [0, k + 1.5, 0] });
      b.log(0.16, 0.14, o.frame, { at: [0, k + 1.18, 0], segs: 8 });
    }
  });
}

/** A long-distance coach, nose toward local +Z. */
export function coach(b: Builder, at: At, rotY: number, body: number, band: number, o?: { len?: number; old?: boolean }): void {
  return b.loose(() => {
    const L = o?.len ?? 10.5, H = o?.old ? 2.3 : 2.9;
    b.group({ at, rotY }, () => {
      b.box(2.45, H - 0.05, L, body, { at: [0, 0.5, 0], jitter: false });
      b.box(2.5, 0.4, L - 0.3, band, { at: [0, 0.8, 0], jitter: false });
      b.sym((s) => b.panel(L - (o?.old ? 1.4 : 0.8), o?.old ? 0.75 : 1.1, P.windowDark, { at: [s * 1.225, 1.55, o?.old ? -0.3 : 0], facing: s > 0 ? '+x' : '-x', glow: false }));
      b.panel(2.2, o?.old ? 0.8 : 1.5, P.windowDark, { at: [0, 1.4, L / 2], facing: '+z', glow: false });
      b.panel(2.0, 0.7, P.windowDark, { at: [0, 1.7, -L / 2], facing: '-z', glow: false });
      b.sym((s) => b.panel(0.3, 0.2, 0xe8e2c0, { at: [s * 0.9, 0.75, L / 2], facing: '+z' }));
      if (o?.old) b.box(1.9, 0.22, L * 0.55, P.aluminium, { at: [0, H + 0.45, -0.5] }); // luggage rack
      for (const z of [-L * 0.28, L * 0.32]) b.sym((s) => b.log(0.48, 0.28, 0x1d1d1f, { at: [s * 1.1, 0, z], segs: 10 }));
    });
  });
}

/** The dish of a satellite aerial on a short post, tipped up towards local +Z. */
export function dish(b: Builder, at: At, rotY: number, r = 0.55): void {
  b.group({ at, rotY }, () => {
    b.box(0.07, 0.8, 0.07, P.steel);
    b.group({ at: [0, 0.95, 0.05], rot: [0.9, 0, 0] }, () => {
      b.cyl(r * 0.25, r * 0.3, P.cladGrey, { at: [0, -r * 0.15, 0], rTop: r, segs: 10 });
    });
  });
}

/** An air-conditioner's outside unit on a wall. */
export function acUnit(b: Builder, at: At, facing: '+z' | '-z' | '+x' | '-x'): void {
  b.panel(0.8, 0.55, P.whiteRender, { at, facing, depth: 0.32 });
  const off = { '+z': [0, 0, 0.32], '-z': [0, 0, -0.32], '+x': [0.32, 0, 0], '-x': [-0.32, 0, 0] }[facing];
  b.panel(0.36, 0.36, P.cladGrey, { at: [at[0] + off[0]!, at[1] + 0.1, at[2] + off[2]!], facing, depth: 0.02 });
}

/**
 * Dark pointed (or square) openings painted on a wall face, five triangles each and all in one piece.
 * Each is [x along the wall, y of its foot, width, height]; `at` and `rotY` place the wall face, which
 * looks to local +Z.
 */
export function voids(b: Builder, color: number, list: [number, number, number, number][], o: { at: At; rotY?: number; square?: boolean; glow?: boolean }): void {
  const t: number[] = [];
  const z = 0.03;
  for (const [x, y, w, h] of list) {
    const a = w / 2, s = o.square ? h : h - w * 0.55;
    const p = o.square ? [[-a, 0], [a, 0], [a, h], [-a, h]] : [[-a, 0], [a, 0], [a, s], [a * 0.72, s + w * 0.32], [0, h], [-a * 0.72, s + w * 0.32], [-a, s]];
    for (let k = 1; k < p.length - 1; k++) for (const q of [p[0]!, p[k]!, p[k + 1]!]) t.push(x + q[0]!, y + q[1]!, z);
  }
  b.add(TRIS(t), color, { at: o.at, rotY: o.rotY, jitter: false, glow: o.glow });
}

/** A plain domed kiosk of four posts, w across and h high: the kit's chhatri at about half the triangles, for skylines seen from far off. */
export function kiosk(b: Builder, w: number, h: number, stone: number, dome: number, at: At): void {
  b.group({ at }, () => {
    const p = w * 0.36, post = h * 0.52;
    b.box(w * 0.94, h * 0.07, w * 0.94, stone);
    for (const x of [-p, p]) for (const z of [-p, p]) b.box(w * 0.1, post, w * 0.1, stone, { at: [x, h * 0.07, z] });
    b.box(w * 0.86, h * 0.07, w * 0.86, stone, { at: [0, h * 0.07 + post, 0] });
    b.pyramid(w * 0.86, w * 0.86, h * 0.09, stone, { at: [0, h * 0.14 + post, 0], overhang: w * 0.22 });
    const r = w * 0.34;
    b.lathe([[r, 0], [r * 1.02, r * 0.5], [r * 0.72, r * 1.0], [r * 0.12, r * 1.32], [0, r * 1.75]], dome, { at: [0, h * 0.17 + post, 0], segs: 10 });
  });
}

/** A black plastic roof tank on a block: a cheap one, for roofs that carry many. */
export function blackTank(b: Builder, at: At, r = 0.6): void {
  b.box(r * 1.7, 0.4, r * 1.7, P.rccGrey, { at, jitter: false });
  b.cyl(r, 1.3, P.sintexBlack, { at: [at[0], at[1] + 0.4, at[2]], segs: 8, jitter: false });
}
