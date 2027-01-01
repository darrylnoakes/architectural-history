import * as THREE from 'three';
import { P, mix, mulberry32, tint, type BuildingDef, type Builder } from '@ah/kit';
import { Soup, type V3 } from './shared';

/*
 * Stands alone on a plot of 64 x 104. The round part is at the back (-Z), the squared front at +Z,
 * where a causeway crosses the ditch: only that end needs a path. The plot must be level.
 *
 * The mound is one shape for all its dates: only colours, haniwa, trees and the later shrine,
 * steps and signs change with the revisions.
 */

/** Plan: a circle joined to a flaring front. All widths are half-widths. */
const R = 24;
const ZC = -20;
const NECK = 13.5; // half-width at z = 0
const FRONT = 21; // half-width at the front end
const ZF = 44;
const FOOT = -0.95; // the mound goes down to the bottom of the ditch

/** The tiers: inset from the foot line and height, at the foot and the head of each slope. */
const Y1 = 2.3;
const Y2 = 5.0;
const Y3 = 9.0;
const IN1 = 3.7;
const IN1B = 5.5;
const IN2 = 8.7;
const R3 = R - IN2 - 1.8;
const R4 = R3 - 5.2;

const ARC = 56;
const SIDE = 20;
const END = 20;

/** The keyhole outline drawn in by `d` metres: a fixed number of points, so two outlines can be joined. */
function keyhole(d: number): [number, number][] {
  const r = R - d;
  const len = Math.hypot(FRONT - NECK, ZF);
  // the side line x = m z + c, moved in by d square to itself
  const m = (FRONT - NECK) / ZF;
  const c = NECK - (d * len) / ZF;
  const zf = ZF - d;
  // where it meets the circle, on the front side
  const A = 1 + m * m, B = 2 * (m * c - ZC), C = c * c + ZC * ZC - r * r;
  const zi = (-B + Math.sqrt(B * B - 4 * A * C)) / (2 * A);
  const xi = m * zi + c;
  const a0 = Math.atan2(xi, zi - ZC); // from +z towards +x
  const out: [number, number][] = [];
  for (let i = 0; i < ARC; i++) {
    const a = a0 + ((Math.PI * 2 - a0 * 2) * i) / ARC;
    out.push([Math.sin(a) * r, ZC + Math.cos(a) * r]);
  }
  const xf = m * zf + c;
  for (let i = 0; i < SIDE; i++) out.push([-(xi + ((xf - xi) * i) / SIDE), zi + ((zf - zi) * i) / SIDE]);
  for (let i = 0; i < END; i++) out.push([-xf + (2 * xf * i) / END, zf]);
  for (let i = 0; i < SIDE; i++) out.push([xf + ((xi - xf) * i) / SIDE, zf + ((zi - zf) * i) / SIDE]);
  return out;
}

const circle = (r: number, n: number): [number, number][] =>
  Array.from({ length: n }, (_, i) => [Math.sin((i / n) * Math.PI * 2) * r, ZC + Math.cos((i / n) * Math.PI * 2) * r]);

/** Points about `step` metres apart along a closed line. */
function along(line: [number, number][], step: number): { x: number; z: number; nx: number; nz: number }[] {
  const out: { x: number; z: number; nx: number; nz: number }[] = [];
  let carry = step / 2;
  for (let i = 0; i < line.length; i++) {
    const [x0, z0] = line[i];
    const [x1, z1] = line[(i + 1) % line.length];
    const L = Math.hypot(x1 - x0, z1 - z0);
    while (carry < L) {
      const t = carry / L;
      out.push({ x: x0 + (x1 - x0) * t, z: z0 + (z1 - z0) * t, nx: (z1 - z0) / L, nz: -(x1 - x0) / L });
      carry += step;
    }
    carry -= L;
  }
  return out;
}

/** A cylinder haniwa: five sides and a dark mouth. `flare` makes the trumpet-necked kind; `broken` a jagged stump. */
function haniwa(s: Soup, x: number, y: number, z: number, o?: { flare?: boolean; broken?: number }): void {
  const n = 5;
  const r = 0.27;
  const h = o?.broken ?? 1.05;
  const p = (i: number, rr: number, yy: number): V3 => [x + Math.sin((i / n) * Math.PI * 2) * rr, y + yy, z + Math.cos((i / n) * Math.PI * 2) * rr];
  for (let i = 0; i < n; i++) {
    const d0 = o?.broken ? (i % 2) * 0.16 : 0;
    const d1 = o?.broken ? ((i + 1) % n % 2) * 0.16 : 0;
    s.quad(P.haniwa, p(i, r, 0), p(i + 1, r, 0), p(i + 1, r, h - d1), p(i, r, h - d0));
    if (o?.flare) s.quad(tint(P.haniwa, 0.03), p(i, r * 0.8, h), p(i + 1, r * 0.8, h), p(i + 1, r * 1.7, h + 0.42), p(i, r * 1.7, h + 0.42));
  }
  const yy = o?.flare ? h + 0.3 : h - (o?.broken ? 0.18 : 0.04);
  const rr = o?.flare ? r * 1.4 : r * 0.98;
  for (let i = 1; i + 1 < n; i++) s.tri(tint(P.haniwa, -0.3), p(0, rr, yy), p(i, rr, yy), p(i + 1, rr, yy));
}

/** A house-shaped haniwa: walls and a steep gabled roof that flares past its ends. */
function houseHaniwa(s: Soup, x: number, y: number, z: number, k: number): void {
  const c = P.haniwa;
  s.block(c, 1.5 * k, 0.8 * k, 1.0 * k, [x, y, z]);
  for (const e of [1, -1]) s.rect(tint(c, -0.28), [x, y, z + e * 0.5 * k], e > 0 ? '+z' : '-z', 0, 0.12 * k, 0.4 * k, 0.55 * k, 0.03);
  const ye = y + 0.72 * k, yr = y + 1.55 * k;
  const E = 0.85 * k, T = 1.15 * k, D = 0.68 * k;
  const roof = tint(c, -0.05);
  for (const e of [1, -1]) s.quad(roof, [x - E, ye, z + e * D], [x + E, ye, z + e * D], [x + T, yr, z], [x - T, yr, z]);
  for (const e of [1, -1]) s.tri(tint(c, -0.12), [x + e * 0.8 * k, ye, z - D * 0.9], [x + e * 0.8 * k, ye, z + D * 0.9], [x + e * 0.95 * k, yr, z]);
}

/** A shield haniwa: a flat board with a notched head on a cylinder. */
function shieldHaniwa(s: Soup, x: number, y: number, z: number, side: 1 | -1): void {
  s.block(tint(P.haniwa, 0.03), 0.12, 1.25, 0.85, [x, y + 0.35, z], true);
  s.block(P.haniwa, 0.34, 0.6, 0.34, [x, y, z]);
  s.rect(tint(P.haniwa, -0.16), [x + side * 0.06, y, z], side > 0 ? '+x' : '-x', 0, 0.6, 0.5, 0.78, 0.02);
}

/** A cheap woodland tree: a trunk and one or two blobs, or a red pine with flat layers. */
function woodTree(b: Builder, kind: 'pine' | 'broad' | 'cedar', x: number, y: number, z: number, h: number, turn: number): void {
  return b.lasting(() => {
    b.group({ at: [x, y - 0.3, z], rotY: turn }, () => {
      if (kind === 'cedar') {
        b.cyl(h * 0.03, h * 0.3, P.bark, { segs: 4, jitter: false });
        b.cone(h * 0.2, h * 0.55, P.leafDark, { at: [0, h * 0.18, 0], segs: 6, jitter: false });
        b.cone(h * 0.14, h * 0.5, tint(P.leafDark, 0.02), { at: [0, h * 0.52, 0], segs: 6, jitter: false });
      } else if (kind === 'pine') {
        const lx = h * 0.12;
        b.beam([0, 0, 0], [lx, h * 0.8, 0], h * 0.05, h * 0.05, mix(P.bark, P.brickRed, 0.3), { jitter: false });
        b.blob(h * 0.3, P.leafDark, { at: [lx, h * 0.85, 0], stretch: [1.2, 0.4, 1.1], detail: 0, jitter: false });
        b.blob(h * 0.22, tint(P.leafDark, 0.03), { at: [lx * 0.6 - h * 0.18, h * 0.62, h * 0.06], stretch: [1.2, 0.4, 1], detail: 0, jitter: false });
      } else {
        b.cyl(h * 0.04, h * 0.45, P.bark, { segs: 4, jitter: false });
        b.blob(h * 0.34, P.leaf, { at: [0, h * 0.62, 0], stretch: [1.1, 0.9, 1.1], detail: 0, jitter: false });
        b.blob(h * 0.24, tint(P.leafDark, 0.02), { at: [h * 0.17, h * 0.5, h * 0.12], detail: 0, jitter: false });
      }
    });
  });
}

/** Height of the mound's surface: used to stand trees on it. */
function surface(x: number, z: number): number {
  // how far inside the foot line the point is
  const m = (FRONT - NECK) / ZF;
  const inFront = Math.min((NECK + m * z - Math.abs(x)) / Math.hypot(1, m), ZF - z);
  const r = Math.hypot(x, z - ZC);
  const d = Math.max(R - r, z > ZC ? inFront : -99);
  if (d < 0) return FOOT;
  const run = (a: number, b: number, y0: number, y1: number) => y0 + ((y1 - y0) * (d - a)) / (b - a);
  let y = d < IN1 ? run(0, IN1, FOOT, Y1) : d < IN1B ? Y1 : d < IN2 ? run(IN1B, IN2, Y1, Y2) : Y2;
  if (r < R3) y = Math.max(y, r < R4 ? Y3 : Y2 + ((Y3 - Y2) * (R3 - r)) / (R3 - R4));
  return y;
}

export const keyholeTomb: BuildingDef = {
  id: 'keyhole-tomb',
  name: 'Keyhole tomb',
  style: 'Early Kofun',
  date: 'c. 360',
  summary:
    'The burial mound of a chief who ruled this shore in the fourth century: a round mound in three steps, where the body lay, joined to a long squared-off front, about 88 metres from end to end. Only from above does it make the shape of a keyhole, the name given to such tombs (zenpo-koen-fun, “square in front, round behind”). ' +
    'It is built of earth, dug largely from the ditch round it and carried up in baskets, then faced with river stones, so when new it was grey and bare, ringed with red clay cylinders. ' +
    'Tombs of this one form went up from about 250 to 600 over most of Japan, a sign that local chiefs were allied with the kings of Yamato. Nobody has built on it since.',
  materials: ['rammed and heaped earth', 'river stones', 'red unglazed clay (haniwa)', 'stone slabs and a wooden coffin'],
  lookFor: [
    { label: 'Round part', note: 'Three steps of earth, about 48 metres across at the foot. The dead chief was buried under its flat top, not at ground level.', at: [-12.6, 6.4, -20] },
    { label: 'Squared front', note: 'Lower than the round part and flaring towards the end. It probably began as the ramp up which the coffin was carried, and became a stage for the rites.', at: [13.5, 4, 38] },
    { label: 'Stone facing (fukiishi)', note: 'Stones from the river bed, packed over the slopes so that rain could not wash the earth away.', at: [18.5, 1.0, 38] },
    { label: 'Haniwa', note: 'Rows of hollow clay cylinders, some with trumpet mouths, fence off each step; at the neck stand clay houses and shields.', at: [0, 6.6, 4.5] },
    { label: 'Burial chamber', note: 'A narrow pit lined with stacked stone and roofed with slabs, just long enough for a coffin hollowed from a split log. Shown open here; it was sealed and buried.', at: [0, 9.3, -20] },
  ],
  modelledOn:
    'The slopes and haniwa follow Goshikizuka at Kobe (194 m, about 400), whose facing was rebuilt in work completed in 1975. The local model is Azuchi Hyotanyama at Omihachiman, mid fourth century and the largest in Shiga (length usually given as 134 m), which had stone-lined chambers in its round part and is wooded today; this one is about two-thirds of its size',
  influences: [],
  revisions: [
    { year: 700, note: 'By about 700 no one tends the mound. Great tombs are out of use, and chiefs build temples instead. The haniwa have broken off at the ground, soil and grass cover most of the stones, and pines have seeded themselves.' },
    { year: 1600, note: 'By 1600 the mound is a wood on a small hill, cut for fuel and kept because it is thought to be sacred ground. Villagers have set a small shrine on top, with a gate and steps; whose tomb it was has been forgotten.' },
    { year: 1975, note: 'By 1975 the tomb is a protected historic site. The front has been cleared, re-faced with stones and set with copies of the haniwa, to show how it looked when new; the round part, with its wood and its shrine, has been left alone. There are signs and a path.' },
  ],
  build(b) {
    const old = b.since(700);
    const wooded = b.since(1600);
    const site = b.since(1975);
    const rnd = mulberry32(4711);

    // ------------------------------------------------ the ditch, with an earth causeway to the front
    const outer = keyhole(-6.6).map(([x, z]) => [x, z] as [number, number]);
    b.dig(outer.filter((_, i) => i % 3 === 0 || i === ARC || i === ARC + SIDE || i === ARC + SIDE + END), 0.9, {
      slope: 2.2,
      color: old ? mix(P.grass, P.moss, 0.6) : mix(P.earth, P.moss, 0.35),
    });

    // ------------------------------------------------ the mound: slopes in facets of four shades, sorted into front and round
    const stone = [tint(P.fukiishi, 0.05), P.fukiishi, tint(P.fukiishi, -0.05), mix(P.fukiishi, P.earth, 0.3)];
    const green = [P.grass, mix(P.grass, P.moss, 0.3), mix(P.grass, P.grassDry, 0.5), mix(P.grassDry, P.fukiishi, 0.4)];
    const wood = [P.moss, mix(P.moss, P.soil, 0.2), mix(P.moss, P.leafDark, 0.3), mix(P.moss, P.soil, 0.38)];
    const shades = (front: boolean): number[] => (site && front ? stone : wooded ? wood : old ? green : stone);
    const flat = (front: boolean): number => (site ? (front ? P.gravel : P.grass) : wooded ? wood[1] : old ? P.grass : tint(P.gravel, 0.03));
    // eight buckets are kept apart (front or round, four shades) so that the pieces are the same at every date
    const parts: Record<string, V3[]> = {};
    const face = (front: boolean, k: number, p: V3, q: V3, r: V3, s: V3) => {
      (parts[`${front ? 'f' : 'r'}${k}`] ??= []).push(p, q, r, p, r, s);
    };
    const NSEAM = 2;
    const slope = (lo: [number, number][], hi: [number, number][], y0: number, y1: number, rows: number) => {
      const n = lo.length;
      const line = (i: number, t: number): V3 => {
        const a = lo[i % n], c = hi[i % n];
        const edge = t === 0 || t === 1;
        const j = edge ? 0 : (rnd() - 0.5) * 0.28;
        return [a[0] + (c[0] - a[0]) * t, y0 + (y1 - y0) * t + j, a[1] + (c[1] - a[1]) * t];
      };
      let below = lo.map((_, i) => line(i, 0));
      for (let r = 1; r <= rows; r++) {
        const above = lo.map((_, i) => line(i, r / rows));
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n;
          face((below[i][2] + below[j][2]) / 2 > NSEAM, Math.floor(rnd() * 4), below[i], below[j], above[j], above[i]);
        }
        below = above;
      }
    };
    const berm = (lo: [number, number][], hi: [number, number][], y: number) => {
      for (let i = 0; i < lo.length; i++) {
        const j = (i + 1) % lo.length;
        face((lo[i][1] + lo[j][1]) / 2 > NSEAM, 4, [lo[i][0], y, lo[i][1]], [lo[j][0], y, lo[j][1]], [hi[j][0], y, hi[j][1]], [hi[i][0], y, hi[i][1]]);
      }
    };
    const k0 = keyhole(0), k1 = keyhole(IN1), k1b = keyhole(IN1B), k2 = keyhole(IN2);
    slope(k0, k1, FOOT, Y1, 3);
    berm(k1, k1b, Y1);
    slope(k1b, k2, Y1, Y2, 2);
    const c3 = circle(R3, 40), c4 = circle(R4, 40);
    slope(c3, c4, Y2, Y3, 3);
    // the mound itself
    const plane = (line: [number, number][], y: number, color: number, hole?: [number, number][]) => {
      const sh = new THREE.Shape(line.map(([x, z]) => new THREE.Vector2(x, -z)));
      if (hole) sh.holes.push(new THREE.Path(hole.map(([x, z]) => new THREE.Vector2(x, -z))));
      const g = new THREE.ShapeGeometry(sh);
      g.rotateX(-Math.PI / 2);
      g.translate(0, y, 0);
      b.add(g, color, { jitter: false });
    };
    const rz0 = ZC + R3 + 4.5, rz1 = ZC + R4 + 0.3;
    b.solid(() => {
      for (const [key, pts] of Object.entries(parts)) {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pts.flat()), 3));
        g.computeVertexNormals();
        const front = key[0] === 'f';
        const k = Number(key[1]);
        b.add(g, k === 4 ? flat(front) : shades(front)[k], { jitter: false });
      }
      // the level tops: the front's, the round part's second step and its summit
      const isFront = ([, z]: [number, number]) => z > NSEAM;
      plane(k2.filter(isFront), Y2, flat(true));
      plane(k2.filter((p) => !isFront(p)), Y2, flat(false));
      // close the seam between the two, a strip one facet deep
      const fr = k2.filter(isFront), ro = k2.filter((p) => !isFront(p));
      const zr = Math.max(...ro.map((p) => p[1])), zf = Math.min(...fr.map((p) => p[1]));
      const xw = Math.max(...fr.filter((p) => p[1] === zf).map((p) => Math.abs(p[0])));
      b.box(xw * 2 + 0.1, 0.04, zf - zr + 0.4, flat(true), { at: [0, Y2 - 0.03, (zf + zr) / 2], jitter: false });
      // a ramp from the front up to the round part
      const ramp = new Soup(b);
      ramp.quad(flat(false), [-2.2, Y2, rz0], [2.2, Y2, rz0], [1.6, Y3, rz1], [-1.6, Y3, rz1]);
      for (const e of [1, -1]) ramp.tri(shades(false)[1], [e * 2.2, Y2, rz0], [e * 1.6, Y3, rz1], [e * 2.6, Y2, rz1]);
      ramp.flush();
    });

    // ------------------------------------------------ the summit, and under it the chamber (open only in the cut-away)
    const px = 1.7, pz = 4.2;
    const pit: [number, number][] = [[-px, ZC - pz], [px, ZC - pz], [px, ZC + pz], [-px, ZC + pz]];
    const top = flat(false);
    if (b.cutaway) {
      b.solid(() => plane(c4, Y3, top, pit));
      const s = new Soup(b);
      const y0 = Y3 - 2.3;
      // the pit's sides and floor, then the stacked-stone chamber with a coffin and half its roofing slabs
      const mud = P.earth;
      for (const e of [1, -1]) {
        s.quad(mud, [e * px, y0, ZC - pz], [e * px, y0, ZC + pz], [e * px, Y3, ZC + pz], [e * px, Y3, ZC - pz]);
        s.quad(mud, [-px, y0, ZC + e * pz], [px, y0, ZC + e * pz], [px, Y3, ZC + e * pz], [-px, Y3, ZC + e * pz]);
      }
      s.quad(tint(P.shuNuri, -0.05), [-px, y0, ZC - pz], [px, y0, ZC - pz], [px, y0, ZC + pz], [-px, y0, ZC + pz]);
      for (let i = 0; i < 4; i++) {
        const c = i % 2 ? tint(P.ishigaki, 0.05) : P.ishigaki;
        for (const e of [1, -1]) s.block(c, 0.55 + i * 0.03, 0.36, 6.9, [e * (0.95 - i * 0.04), y0 + i * 0.36, ZC]);
        for (const e of [1, -1]) s.block(c, 1.5, 0.36, 0.45, [0, y0 + i * 0.36, ZC + e * 3.35]);
      }
      s.flush();
      b.log(0.42, 5.2, P.hinokiAged, { at: [0, y0 + 0.08, ZC], axis: 'z', segs: 8, jitter: false });
      for (let i = 0; i < 4; i++) b.box(2.5, 0.24, 0.8, tint(P.ishigaki, (i % 2) * 0.06 - 0.02), { at: [0, y0 + 1.45, ZC - 3.1 + i * 0.86], jitter: false });
    } else b.solid(() => plane(c4, Y3, top));

    // ------------------------------------------------ haniwa
    const h = new Soup(b);
    if (!old) {
      let i = 0;
      for (const [line, y] of [[keyhole(IN1 + 0.45), Y1], [keyhole(IN2 + 0.45), Y2], [circle(R4 - 0.5, 40), Y3]] as [[number, number][], number][]) {
        for (const p of along(line, 1.75)) haniwa(h, p.x, y, p.z, { flare: i++ % 6 === 3 });
      }
      // the clay houses and shields at the neck, fenced with a square of smaller cylinders
      houseHaniwa(h, 0, Y2, 4.4, 1.15);
      houseHaniwa(h, -2.3, Y2, 6.6, 0.85);
      houseHaniwa(h, 2.3, Y2, 6.6, 0.85);
      for (const z of [2.6, 5.4, 8.2]) for (const e of [1, -1] as const) shieldHaniwa(h, e * 4.5, Y2, z, e);
      // on the summit, one more house over the grave (beside it, so the cut-away can open)
      houseHaniwa(h, 4.6, Y3, ZC, 1.1);
    } else if (!wooded) {
      for (const [line, y] of [[keyhole(IN1 + 0.45), Y1], [keyhole(IN2 + 0.45), Y2], [circle(R4 - 0.5, 40), Y3]] as [[number, number][], number][]) {
        for (const p of along(line, 1.75)) if (rnd() < 0.3) haniwa(h, p.x, y, p.z, { broken: 0.25 + rnd() * 0.45 });
      }
    } else if (site) {
      let i = 0;
      for (const [line, y] of [[keyhole(IN1 + 0.45), Y1], [keyhole(IN2 + 0.45), Y2]] as [[number, number][], number][]) {
        for (const p of along(line, 1.75)) if (p.z > NSEAM + 1) haniwa(h, p.x, y, p.z, { flare: i++ % 6 === 3 });
      }
    }
    b.lasting(() => { h.flush(); });

    // ------------------------------------------------ pines, and later a wood
    const trees = mulberry32(97);
    if (old) {
      let n = 0;
      for (let i = 0; i < 600 && n < 76; i++) {
        const x = (trees() * 2 - 1) * 23, z = -43 + trees() * 86;
        const hh = 4.5 + trees() * 4, turn = trees() * 6.28, k = trees();
        const y = surface(x, z);
        if (y <= FOOT + 0.5 || Math.abs(x) < 2.6 && z > -15) continue;
        if (Math.hypot(x, z - ZC) < 5.4) continue;
        n++;
        // the first fourteen are the pines of 700; the rest are the wood of 1600
        if (!wooded && n > 14) continue;
        if (site && z > -1) continue;
        woodTree(b, n <= 14 ? 'pine' : k < 0.5 ? 'broad' : k < 0.8 ? 'cedar' : 'pine', x, y, z, wooded ? hh * 1.25 : hh, turn);
      }
    }

    // ------------------------------------------------ the shrine on the summit, its steps and torii
    const cw = 3.2;
    b.box(cw, 1.0, 8.6, old ? P.grass : P.earth, { at: [0, -0.97, ZF + 3.4], jitter: false });
    if (wooded) {
      const s = new Soup(b);
      const steps = (z0: number, y0: number, z1: number, y1: number, w: number) => {
        const n = Math.round((y1 - y0) / 0.3);
        for (let i = 0; i < n; i++) {
          const t = (i + 0.5) / n;
          s.block(site ? P.concreteWhite : P.ishigakiMoss, w, 0.42, 0.5, [0, y0 + (y1 - y0) * ((i + 1) / n) - 0.36, z0 + (z1 - z0) * t]);
        }
      };
      steps(ZF + 0.2, 0, ZF - IN1, Y1, 2.0);
      steps(ZF - IN1B, Y1, ZF - IN2, Y2, 2.0);
      steps(rz0 + 0.1, Y2, rz1, Y3, 1.9);
      s.flush();
      b.torii(2.4, 2.9, P.hinokiAged, { at: [0, 0, ZF + 4.2], style: 'myojin', jitter: false });
      // a hokora: a box of a shrine with a bark roof, on a few stones
      const hz = ZC - pz - 1.6;
      b.box(2.0, 0.45, 1.9, P.ishigakiMoss, { at: [0, Y3, hz], jitter: false });
      b.box(1.1, 1.15, 0.9, P.hinokiAged, { at: [0, Y3 + 0.45, hz], jitter: false });
      b.panel(0.6, 0.8, P.sugiBoard, { at: [0, Y3 + 0.55, hz + 0.45], jitter: false });
      b.gable(1.3, 1.3, 0.62, P.hiwada, { at: [0, Y3 + 1.6, hz], overhang: 0.35, wall: P.hinokiAged, thick: 0.14, jitter: false });
    }
    if (site) {
      const s = new Soup(b);
      // a gravel path from the entrance along the front, a sign and an information board, a kerb of posts
      s.block(P.rakedGravel, 1.8, 0.05, 27.5, [0, Y2, ZF - IN2 - 14]);
      s.block(P.rakedGravel, 14, 0.05, 1.6, [6.4, 0, 51]);
      for (const x of [9.6, 11.8]) s.block(P.concreteDark, 0.14, 1.5, 0.14, [x, 0, 50]);
      s.block(P.white, 2.6, 1.15, 0.1, [10.7, 0.8, 50], true);
      s.rect(P.grass, [10.7, 0, 50.05], '+z', -0.65, 1.0, 0.9, 0.75, 0.02);
      for (let i = 0; i < 4; i++) s.rect(P.cladGrey, [10.7, 0, 50.05], '+z', 0.55, 1.05 + i * 0.18, 1.1 - (i % 2) * 0.25, 0.06, 0.02);
      s.flush();
      b.lasting(() => {
        // the stone marker of a designated historic site
        b.box(0.36, 2.0, 0.36, P.granite, { at: [-3.2, 0, 50.4], jitter: false });
        b.box(0.8, 0.25, 0.8, P.granite, { at: [-3.2, 0, 50.4], jitter: false });
      });
    }

    // solid: the slopes stop a walker; the causeway and the ground about it do not
    b.collider(34, 38, { at: [0, 0, 21] });
    b.collider(44, 20, { at: [0, 0, ZC] });
    b.collider(20, 44, { at: [0, 0, ZC] });
    b.collider(34, 34, { at: [0, 0, ZC] });
  },
};
