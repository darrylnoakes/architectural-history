import { P, car, spread, tint, type Builder, type BuildingDef } from '@ah/kit';
import { arrow, ground, neon, star } from './shared';

const OZ = -3.2; // the stand sits back from the road behind its parking lot
const W = 7.4; // the stand
const ZB = -5.4; // back wall (local)
const ZF = 5.6; // foot of the glass front (local)
const LEAN = 0.2; // the front glass leans out
const YF = 4.15; // underside of the roof at the front
const YB = 3.05; // underside of the roof at the back
const RZF = 7.2; // front edge of the roof
const RZB = -6.0;
const AH = 7.6; // the arches (25 ft)
const AX = W / 2 + 0.55; // where they stand
const AS = 12.6; // their span, front to back
const AZ = 0.3; // their middle

/** Height of the underside of the roof at local z. */
const roofY = (z: number) => YB + ((z - RZB) / (RZF - RZB)) * (YF - YB);

/** Outline of a parabolic arch band of span s and height h, `t` thick, in the X-Y plane (x along the span). */
function archBand(s: number, h: number, t: number): [number, number][] {
  const n = 12;
  const outer: [number, number][] = [];
  const inner: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const u = -1 + (2 * i) / n;
    outer.push([(u * s) / 2, h * (1 - u * u)]);
  }
  const si = s - 2 * t * 1.3;
  const hi = h - t;
  for (let i = n; i >= 0; i--) {
    const u = -1 + (2 * i) / n;
    inner.push([(u * si) / 2, hi * (1 - u * u)]);
  }
  return [...outer, ...inner];
}

/** Red and white tile in horizontal bands on a wall face: `n` red stripes over a white ground, w wide from y0 to y1. */
function stripes(b: Builder, w: number, y0: number, y1: number, n: number, at: [number, number, number], facing: number, red: number): void {
  b.group({ at, rotY: facing }, () => {
    const pitch = (y1 - y0) / (2 * n);
    for (let i = 0; i < n; i++) b.panel(w, pitch, red, { at: [0, y0 + pitch * (2 * i + 0.5), 0], depth: 0.05, jitter: false });
  });
}

export const hamburgerStand: BuildingDef = {
  id: 'hamburger-stand',
  name: 'Walk-up hamburger stand',
  style: 'Googie roadside',
  date: 'c. 1962',
  summary:
    'In 1948 the McDonald brothers of San Bernardino, California, cut their menu to a few items built round a fifteen-cent hamburger (fries and shakes soon among them), made them on a kitchen line like a factory and sold them over a counter with no carhops and no plates. In 1952 and 1953 the architect Stanley Meston drew them a stand to match; the first opened at Phoenix in May 1953, and franchisees across the country built it to his plans until the later 1960s. ' +
    'It is a glass box on a base of red and white tile, its front leaning out, under a roof that slants up towards the order windows; a yellow parabolic arch, lined with neon, rises through the roof on each side. There are no seats inside: you queue at the windows and eat in the car, and the kitchen is on show through the glass. ' +
    'Built to the same drawings everywhere and easy to spot at speed, it was a building as advertisement, and the forerunner of the fast-food chains that now line every highway.',
  materials: ['red and white ceramic tile', 'plate glass', 'stainless steel', 'painted sheet metal', 'neon'],
  modelledOn: 'The walk-up stand designed by Stanley Meston, with his draughtsman Charles Fish, for the McDonald brothers in 1952 and 1953 (the first was built at Phoenix, Arizona, in May 1953; the oldest survivor opened at Downey, California, in August 1953). The model is a generic version, without names or emblems.',
  lookFor: [
    { label: 'Parabolic arches', note: 'Two tall yellow arches of sheet metal edged in neon, one each side, rising through the roof: structure as sign.', at: [AX + 0.2, AH - 0.3, OZ + AZ] },
    { label: 'Slanted roof', note: 'The roof rises towards the front over the order windows, so the whole stand seems to lean towards the road.', at: [-2.4, YF + 0.5, OZ + RZF - 0.4] },
    { label: 'Leaning glass front', note: 'The front windows tilt outward at the top; through them customers watch their food being made.', at: [1.2, 2.6, OZ + ZF + 0.6] },
    { label: 'Red and white tile', note: 'Bands of glazed tile on the walls, bright, cheap to keep clean and the same at every stand.', at: [-W / 2 - 0.1, 1.6, OZ - 3.0] },
    { label: 'Walk-up windows', note: 'Customers order and pay at windows in the glass front; there is nowhere to sit inside.', at: [-1.6, 1.4, OZ + ZF + 0.5] },
  ],
  influences: ['roadside'],
  build(b) {
    const red = b.pick([P.cladRed, tint(P.neonRed, -0.06)]);
    const white = P.porcelainEnamel;
    const yellow = b.pick([P.cladYellow, tint(P.cladYellow, 0.04)]);
    const steel = P.stainless;

    // the lot: asphalt parking with stall lines, a concrete apron round the stand
    ground(b, 23.8, 23.8, P.tarmac, [0, 0], 0.03);
    ground(b, W + 4.0, RZF - RZB + 1.6, P.concrete, [0, OZ + (RZF + RZB) / 2 + 0.4], 0.1);
    for (const x of [-9.6, -6.6, -3.6, 3.6, 6.6, 9.6]) ground(b, 0.1, 4.6, P.white, [x, 8.6], 0.04);
    ground(b, 23.8, 0.6, P.grass, [0, 11.6], 0.05);

    b.group({ at: [0, 0.1, OZ] }, () => {
      // ---------------- the walls: tile below, glass above, the back and the rear of the sides solid tile
      const sideProfile: [number, number][] = [[ZB, 0], [1.4, 0], [1.4, roofY(1.4)], [ZB, roofY(ZB)]];
      for (const s of [1, -1] as const) {
        b.extrude(sideProfile, 0.25, white, { at: [s * (W / 2 - 0.125), 0, 0], rotY: -Math.PI / 2 });
        stripes(b, 1.4 - ZB, 0.2, 2.6, 4, [s * W / 2, 0, (1.4 + ZB) / 2], s * Math.PI / 2, red);
        // the glazed front part of the side, over a tiled base
        b.box(0.25, 0.9, ZF - 1.4, white, { at: [s * (W / 2 - 0.125), 0, (ZF + 1.4) / 2] });
        stripes(b, ZF - 1.4, 0.15, 0.85, 1, [s * W / 2, 0, (ZF + 1.4) / 2], s * Math.PI / 2, red);
        b.extrude([[1.4, 0.9], [ZF, 0.9], [ZF + Math.sin(LEAN) * (roofY(ZF) - 0.9), roofY(ZF + 0.6)], [1.4, roofY(1.4)]], 0.08, P.glassDark, { at: [s * (W / 2 - 0.04), 0, 0], rotY: -Math.PI / 2, mat: 'glass' });
        for (const z of [2.8, 4.2]) b.box(0.1, roofY(z) - 0.9, 0.1, steel, { at: [s * (W / 2 + 0.02), 0.9, z], jitter: false });
      }
      b.box(W, roofY(ZB), 0.25, white, { at: [0, 0, ZB + 0.125] });
      stripes(b, W, 0.2, 2.6, 4, [0, 0, ZB], Math.PI, red);
      b.panel(1.0, 2.1, steel, { at: [1.8, 0, ZB], facing: '-z', depth: 0.08 });
      // the front: a tiled base with a stainless counter ledge, then the leaning glass with its mullions
      b.box(W, 0.9, 0.3, white, { at: [0, 0, ZF - 0.15] });
      stripes(b, W, 0.1, 0.85, 1, [0, 0, ZF], 0, red);
      b.box(W + 0.1, 0.08, 0.6, steel, { at: [0, 0.9, ZF + 0.05] });
      const gh = (roofY(ZF + 0.6) - 0.98) / Math.cos(LEAN);
      b.box(W - 0.1, gh, 0.06, P.glassDark, { at: [0, 0.98, ZF], rot: [LEAN, 0, 0], mat: 'glass' });
      for (const x of spread(5, -W / 2, W / 2)) b.box(0.08, gh, 0.12, steel, { at: [x, 0.98, ZF], rot: [LEAN, 0, 0], jitter: false });
      b.box(W, 0.12, 0.14, steel, { at: [0, 0.98 + 1.3 * Math.cos(LEAN), ZF + 1.3 * Math.sin(LEAN)], jitter: false });
      // the order windows: two sliding panes at counter height, picked out in steel
      for (const x of [-1.6, 1.6]) b.panel(1.2, 1.0, steel, { at: [x, 1.0, ZF + 0.16], facing: '+z', depth: 0.03 });

      // ---------------- the slanted roof: a thin slab rising towards the front, edged in white and red
      const t = 0.32;
      const rw = W + 1.2;
      b.extrude([[RZB, YB], [RZF, YF], [RZF, YF + t], [RZB, YB + t]], rw, white, { rotY: -Math.PI / 2 });
      b.extrude([[RZB - 0.02, YB + t * 0.35], [RZF + 0.02, YF + t * 0.35], [RZF + 0.02, YF + t * 0.7], [RZB - 0.02, YB + t * 0.7]], rw + 0.04, red, { rotY: -Math.PI / 2, jitter: false });
      // a soffit light strip under the front edge
      b.box(rw - 0.4, 0.06, 0.3, P.windowLit, { at: [0, YF - 0.06, RZF - 0.4], jitter: false });
      // a rooftop vent
      b.box(1.4, 0.6, 1.2, steel, { at: [-1.2, roofY(-3.0) + t - 0.1, -3.0] });

      // ---------------- the arches: yellow sheet-metal parabolas edged with neon, through the roof edge
      for (const s of [1, -1] as const) {
        b.extrude(archBand(AS, AH, 0.42), 0.36, yellow, { at: [s * AX, 0, AZ], rotY: -Math.PI / 2 });
        const pts: [number, number][] = [];
        for (let i = 0; i <= 12; i++) {
          const u = -1 + i / 6;
          pts.push([(u * AS) / 2, AH * (1 - u * u) - 0.12]);
        }
        neon(b, pts.map(([x, y]) => [x, Math.max(0.3, y)] as [number, number]), P.neonRed, { at: [s * AX, 0, AZ], facing: s > 0 ? '+x' : '-x', out: 0.2, t: 0.07 });
        b.box(0.5, 0.25, 0.5, P.concrete, { at: [s * AX, 0, AZ - AS / 2 + 0.25] });
        b.box(0.5, 0.25, 0.5, P.concrete, { at: [s * AX, 0, AZ + AS / 2 - 0.25] });
      }
      // trash cans by the walk
      b.loose(() => {
        for (const x of [-W / 2 - 1.2, W / 2 + 1.2]) b.cyl(0.3, 0.9, P.white, { at: [x, 0, ZF + 1.2], segs: 8 });
      });
    });

    // ---------------- the road sign: a striped box on a pole, a star and an arrow pointing in
    b.group({ at: [-9.4, 0, 10.4] }, () => {
      b.box(1.0, 0.4, 1.0, P.concrete);
      b.cyl(0.18, 8.0, white, { at: [0, 0.4, 0], segs: 8 });
      b.box(3.6, 2.2, 0.5, white, { at: [0, 5.6, 0] });
      for (const y of [5.85, 6.55, 7.25]) b.box(3.62, 0.35, 0.52, red, { at: [0, y, 0], jitter: false });
      star(b, 0.7, yellow, { at: [0, 8.6, 0], facing: '+z', depth: 0.2 });
      for (const f of ['+z', '-z'] as const) {
        const z = f === '+z' ? 0.26 : -0.26;
        arrow(b, 3.0, 0.45, yellow, { at: [1.6, 4.6, z], facing: f, dir: f === '+z' ? -0.4 : Math.PI + 0.4, depth: 0.1 });
        neon(b, [[-1.7, 5.5], [1.7, 5.5], [1.7, 7.9], [-1.7, 7.9]].map(([x, y]) => [x, y - 0.0] as [number, number]), P.neonRed, { at: [0, 0, z], facing: f, out: 0.04, closed: true, t: 0.06 });
      }
    });

    // ---------------- two cars of the day in the lot
    car(b, 'sixties', b.pick([0x8fc0c8, 0xe0a0a8, P.cream]), [-5.1, 0, 8.4], Math.PI);
    car(b, 'sixties', b.pick([0xc94a3a, 0x6a8fb0, 0x9aa07a]), [8.1, 0, 8.4], Math.PI);

    // ---------------- colliders: the stand, the arch feet, the sign, the cars
    b.collider(W, ZF - ZB + 0.6, { at: [0, 0, OZ + (ZF + ZB) / 2 + 0.3] });
    for (const s of [1, -1]) for (const z of [AZ - AS / 2 + 0.25, AZ + AS / 2 - 0.25]) b.collider(0.5, 0.5, { at: [s * AX, 0, OZ + z] });
    b.collider(1.0, 1.0, { at: [-9.4, 0, 10.4] });
    b.collider(1.6, 4.0, { at: [-5.1, 0, 8.4] });
    b.collider(1.6, 4.0, { at: [8.1, 0, 8.4] });
  },
};
