import * as THREE from 'three';
import { P, car, eucalyptus, mix, solarHeater, tint, type BuildingDef, type Builder } from '@ah/kit';
import { Q, SHADE, bx, flats, floors, solid, type Rect } from './shared';

/*
 * The front to +Z. Behind, left: the sports hall under its curved roof. Behind, right: the changing
 * rooms, which are also the way in to the pool. In front, right: the 25 m pool with its slide, sails
 * and lawns inside a fence. In front, left: the forecourt. The pool's water stands just above the
 * ground inside a raised deck, so that nothing is dug.
 */
const X0 = -29, X1 = 7, Z0 = -24, Z1 = 0, H = 7.6; // the hall
const PX0 = -4, PX1 = 21, PZ0 = 5.4, PZ1 = 17.9, DK = 0.45; // the pool and its deck height
const FX0 = -11, FX1 = 29.2, FZ1 = 24; // the fence

export const sportsCentre: BuildingDef = {
  id: 'sports-centre',
  name: 'Sports centre and pool',
  style: 'Municipal steel-frame building',
  date: '1992',
  summary:
    'Washing had long been done at home, and people came to the water again for pleasure. By the 1990s most towns had a covered hall for basketball and handball and an open pool for the long summer. ' +
    'Part of the money for many such buildings came from the profits of the national lottery (Mifal HaPayis, founded in 1951), handed out to town councils. ' +
    'The hall is a steel frame wrapped in coloured metal sheet, quick to put up and the same in any country. Only the sails that shade the lawns, and the empty months from November to April, belong to this one.',
  materials: ['steel frame', 'coated metal sheet', 'concrete', 'ceramic tile', 'shade cloth'],
  modelledOn: 'No single building. Halls and pools of this kind stand in most Israeli towns.',
  revisions: [
    { year: 2015, note: 'About 2015 a light roof with open sides is put over the pool. It keeps off the sun, and with heated water the pool can stay open all the year.' },
  ],
  lookFor: [
    { label: 'Curved steel roof', note: 'Shallow steel arches cross 24 metres without a post, enough for a full basketball court.', at: [-11, 10.7, -11] },
    { label: 'Strip window', note: 'A band of glazing high under the eaves gives even light and keeps the glare out of the players’ eyes.', at: [-11, 6.5, 0.2] },
    { label: 'Metal panels', note: 'Blue and white sheets with a foam core, fixed to the frame from outside.', at: [-22, 3, 0.2] },
    { label: '25 metre pool', note: 'Six lanes, half the length of an Olympic pool. It is where the town’s children learn to swim.', at: [13, 0.8, 11.6] },
    { label: 'Water slide', note: 'A plastic channel in a spiral, the reason most children came.', at: [24.6, 4.6, 14.6] },
    { label: 'Shade sails', note: 'Stretched cloth that stops most of the sun and lets the wind through.', at: [-7.4, 3.3, 10.4] },
  ],
  build(b) {
    const roofed = b.since(2015);
    const blue = P.cladBlue, white = P.cladWhite, conc = P.concrete;
    floors(b, [[-29.6, FX0, 0, 24.4]], 0.05, tint(P.paving, 0.03));
    floors(b, [[FX0, FX1, 0, FZ1]], 0.06, P.turf);
    floors(b, [[X1, 29.2, -24.4, 0]], 0.05, tint(P.concrete, -0.03));

    // ---- the hall
    const cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2, w = X1 - X0, d = Z1 - Z0;
    b.box(w, 1.2, d, conc, { at: [cx, 0, cz], ...Q });
    b.box(w - 0.1, H - 1.2, d - 0.1, white, { at: [cx, 1.2, cz], ...Q });
    // blue panels, the strip window and the joints of the frame
    const bays = 6, bw = w / bays;
    for (const [z, f] of [[Z1, '+z'], [Z0, '-z']] as const) {
      flats(b, [[0, 1.2, w, 1.5]], blue, [cx, 0, z], f, 0.0);
      flats(b, [[-w / 2 + bw, 2.7, bw * 2, 2.9]], blue, [cx, 0, z], f, 0.0);
      flats(b, Array.from({ length: bays * 3 }, (_, i): Rect => [-w / 2 + ((i + 0.5) * w) / (bays * 3), 5.8, w / (bays * 3) - 0.14, 1.2]), P.windowDark, [cx, 0, z], f, 0.02);
      for (let i = 0; i <= bays; i++) b.box(0.3, H, 0.3, P.steel, { at: [X0 + i * bw, 0, z], ...Q });
    }
    b.sym((s) => {
      const f = s > 0 ? '+x' : '-x';
      flats(b, [[0, 1.2, d, 1.5]], blue, [cx + (s * w) / 2, 0, cz], f, 0.0);
      flats(b, Array.from({ length: 4 }, (_, i): Rect => [-9 + i * 6, 5.8, 5.4, 1.2]), P.windowDark, [cx + (s * w) / 2, 0, cz], f, 0.02);
    });
    // the roof: a shallow arch across the depth, with a deep eave
    const R = 2.9, e = 1.1, n = 10, a = d / 2 + e, up: [number, number][] = [];
    for (let i = 0; i <= n; i++) { const t = -1 + (2 * i) / n; up.push([t * a, R * (1 - t * t)]); }
    b.extrude([...up.map(([x, y]): [number, number] => [x, y + 0.28]), ...up.slice().reverse()], w + 1.4, P.aluminium, { at: [cx, H - 0.45, cz], rotY: Math.PI / 2, ...Q });
    b.extrude([[-d / 2, 0], ...up.slice(1, -1).map(([x, y]): [number, number] => [x, y]), [d / 2, 0]], w - 0.2, tint(blue, 0.05), { at: [cx, H - 0.45, cz], rotY: Math.PI / 2, ...Q });
    for (const x of [-22, -14.5, -7, 0.5]) { b.cyl(0.5, 0.5, P.steel, { at: [x, H + 2.6, cz], segs: 8, ...Q }); b.cyl(0.7, 0.12, P.aluminium, { at: [x, H + 3.1, cz], segs: 8, ...Q }); }
    solid(b, X0, X1, Z0, Z1);
    // the entrance: a glazed porch under a red frame
    bx(b, -21.5, -14.5, 0, 3.4, Z1, Z1 + 2.6, P.glassDark, { mat: 'glass' });
    bx(b, -22, -14, 3.4, 3.8, Z1, Z1 + 3.6, P.cladRed);
    b.sym((s) => bx(b, -18 + s * 3.8 - 0.2, -18 + s * 3.8 + 0.2, 0, 3.4, Z1 + 3.2, Z1 + 3.6, P.cladRed));
    bx(b, -20.6, -15.4, 3.8, 4.8, Z1 + 3.3, Z1 + 3.45, P.neonBlue);
    flats(b, [[-19.4, 0.05, 1.6, 2.3], [-16.6, 0.05, 1.6, 2.3]], P.aluminium, [0, 0, Z1 + 2.6], '+z', 0.03);
    b.light([-18, 0.06, 4.4], 4.5, 0xdde8f4);
    solid(b, -21.5, -14.5, 0, 2.6);

    // ---- changing rooms, along the way to the pool
    bx(b, X1, 27, 0, 3.4, -11, -2.4, P.whiteCityPlaster);
    bx(b, X1, 27.3, 3.4, 3.7, -11.3, -1.2, conc);
    solid(b, X1, 27, -11, -2.4);
    flats(b, [[10, 0.05, 1.4, 2.3], [17, 0.05, 1.4, 2.3], [24, 0.05, 1.4, 2.3]], blue, [0, 0, -2.4], '+z', 0.03);
    flats(b, [[13.5, 2.1, 3.6, 0.7], [20.5, 2.1, 3.6, 0.7]], P.windowDark, [0, 0, -2.4], '+z', 0.03);
    flats(b, [[-10, 2.1, 3.6, 0.7], [-17, 2.1, 3.6, 0.7], [-23.6, 2.1, 3.6, 0.7]], P.windowDark, [0, 0, -11], '-z', 0.03);
    flats(b, [[17, 0, 20, 0.7]], P.cladYellow, [0, 0, -2.4], '+z', 0.015);
    for (let i = 0; i < 6; i++) solarHeater(b, [10 + i * 2.8, 3.7, -7.4], 0);
    // the filter house and its tank behind
    bx(b, 18, 25, 0, 2.8, -21, -15.6, conc);
    bx(b, 17.8, 25.2, 2.8, 3, -21.2, -15.4, tint(conc, -0.08));
    flats(b, [[-21, 0.05, 2.2, 2.2]], SHADE, [0, 0, -21], '-z', 0.03);
    flats(b, [[21, 0.05, 2.2, 2.2]], P.cladGrey, [0, 0, -15.6], '+z', 0.03);
    solid(b, 18, 25, -21, -15.6);

    pool(b, roofed);
    grounds(b, roofed);
  },
};

/** The raised deck, the water with its lanes, the starting blocks, the slide, and after 2015 the roof. */
function pool(b: Builder, roofed: boolean) {
  const m = 2.6, tile = 0xe2dccd, wy = DK - 0.12;
  const x0 = PX0 - m, x1 = PX1 + m, z0 = PZ0 - m, z1 = PZ1 + m;
  for (const [a, c, e, f] of [[x0, x1, PZ1, z1], [x0, x1, z0, PZ0], [x0, PX0, PZ0, PZ1], [PX1, x1, PZ0, PZ1]]) { bx(b, a, c, 0, DK, e, f, tile); b.deck(c - a, f - e, DK, { at: [(a + c) / 2, 0, (e + f) / 2] }); }
  floors(b, [[PX0, PX1, PZ0, PZ1]], wy, 0x4fb0c6, { mat: 'glass' });
  solid(b, PX0, PX1, PZ0, PZ1);
  const lw = (PZ1 - PZ0) / 6;
  floors(b, Array.from({ length: 6 }, (_, i): [number, number, number, number] => [PX0 + 1.5, PX1 - 1.5, PZ0 + (i + 0.5) * lw - 0.12, PZ0 + (i + 0.5) * lw + 0.12]), wy + 0.012, 0x2f7791);
  floors(b, Array.from({ length: 5 }, (_, i): [number, number, number, number] => [PX0, PX1, PZ0 + (i + 1) * lw - 0.06, PZ0 + (i + 1) * lw + 0.06]), wy + 0.03, P.cladRed);
  for (const [a, c, e, f] of [[PX0 - 0.35, PX1 + 0.35, PZ1, PZ1 + 0.35], [PX0 - 0.35, PX1 + 0.35, PZ0 - 0.35, PZ0]]) floors(b, [[a, c, e, f]], DK + 0.015, 0x3a86ad);
  for (let i = 0; i < 6; i++) b.box(0.5, 0.45, 0.5, white(i), { at: [PX0 - 0.55, DK, PZ0 + (i + 0.5) * lw], ...Q });
  // the slide: a tower with a stair, and a channel winding down to the water
  const tx = 25.4, tz = 12.6, c = P.cladYellow;
  b.sym((s) => b.sym((r) => b.cyl(0.09, 4.3, P.steel, { at: [tx + s * 0.8, 0, tz + r * 0.8], segs: 6, ...Q })));
  b.box(2, 0.14, 2, P.steel, { at: [tx, 3.9, tz], ...Q });
  b.box(2.1, 0.08, 2.1, P.cladRed, { at: [tx, 5.9, tz], ...Q });
  b.sym((s) => b.sym((r) => b.cyl(0.05, 2, P.steel, { at: [tx + s * 0.9, 4, tz + r * 0.9], segs: 5, ...Q })));
  b.beam([tx + 0.3, 0.1, tz - 5], [tx + 0.3, 3.95, tz - 1], 0.9, 0.14, P.aluminium, Q);
  const at = (t: number): [number, number, number] => { const a = t * Math.PI * 1.5; return [tx - 0.6 - 2.2 * Math.sin(a) * 0.9, 3.85 - t * 2.7, tz + 1 + 2.4 - 2.4 * Math.cos(a)]; };
  let p = at(0);
  for (let i = 1; i <= 9; i++) { const q = at(i / 9); b.beam(p, q, 0.95, 0.4, i % 2 ? c : tint(c, -0.05), Q); p = q; }
  b.beam(p, [PX1 - 0.5, wy + 0.25, 15.2], 0.95, 0.4, c, Q);
  for (const t of [0.35, 0.7]) { const q = at(t); b.cyl(0.08, q[1] - 0.1, P.steel, { at: [q[0], 0, q[2]], segs: 6, ...Q }); }
  solid(b, 24.4, 26.4, 11.6, 13.6);
  if (!roofed) return;
  const a = (PZ1 - PZ0) / 2 + 2.2, cz = (PZ0 + PZ1) / 2, cx = (PX0 + PX1) / 2, L = PX1 - PX0 + 3.6, y = 4.6, n = 8, up = Array.from({ length: n + 1 }, (_, i): [number, number] => { const t = -1 + (2 * i) / n; return [t * a, 2.4 * (1 - t * t)]; });
  b.extrude([...up.map(([x, v]): [number, number] => [x, v + 0.16]), ...up.slice().reverse()], L, 0xeceee9, { at: [cx, y, cz], rotY: Math.PI / 2, ...Q });
  for (let i = 0; i <= 5; i++) {
    const x = cx - L / 2 + 0.5 + (i * (L - 1)) / 5;
    b.sym((s) => bx(b, x - 0.14, x + 0.14, DK, y + 0.1, cz + s * (a - 0.3) - 0.14, cz + s * (a - 0.3) + 0.14, P.steel));
    b.beam([x, y - 0.05, cz - a + 0.3], [x, y - 0.05, cz + a - 0.3], 0.1, 0.1, P.steel, Q);
  }
  b.light([cx - 6, DK, cz], 6, 0xe4f0f6);
  b.light([cx + 6, DK, cz], 6, 0xe4f0f6);
}
const white = (i: number) => (i % 2 ? P.cladWhite : P.cladBlue);

/** Fence, sails, floodlights, benches, trees and cars. */
function grounds(b: Builder, roofed: boolean) {
  // shade sails: thin triangles stretched between posts
  const sail = (x: number, z: number, c: number, turn: number) => b.group({ at: [x, 0, z], rotY: turn }, () => {
    const c3: [number, number][] = [[-2.2, -2], [2.2, -2], [0, 2.4]], hs = [3.4, 2.7, 3.5];
    c3.forEach(([u, v], i) => b.cyl(0.07, hs[i] + 0.1, P.steel, { at: [u, 0, v], segs: 5, ...Q }));
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(c3.flatMap(([u, v], i) => [u * 1.02, hs[i], v * 1.02]), 3));
    g.computeVertexNormals();
    b.add(g, c, Q);
  });
  sail(-8.4, 10.4, 0xe0a23c, 0.3);
  sail(-8.2, 16.4, 0x4f8fae, 2.4);
  sail(26, 5.4, 0xc4573f, 1.2);
  // the fence
  const y = 2, mesh = mix(P.cladGreen, P.black, 0.2);
  const run = (a: [number, number], c: [number, number]) => {
    const l = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.round(l / 3.4);
    for (let i = 0; i <= n; i++) b.box(0.07, y, 0.07, mesh, { at: [a[0] + ((c[0] - a[0]) * i) / n, 0, a[1] + ((c[1] - a[1]) * i) / n], ...Q });
    for (const h of [0.15, 1, 1.9]) b.beam([a[0], h, a[1]], [c[0], h, c[1]], 0.05, 0.05, mesh, Q);
    b.collider(Math.abs(c[0] - a[0]) + 0.2, Math.abs(c[1] - a[1]) + 0.2, { at: [(a[0] + c[0]) / 2, 0, (a[1] + c[1]) / 2] });
  };
  run([FX0, 0.3], [FX0, FZ1]);
  run([FX0, FZ1], [FX1, FZ1]);
  run([FX1, FZ1], [FX1, -23.8]);
  run([FX1, -23.8], [X1 + 0.4, -23.8]);
  // floodlights at the corners of the pool
  for (const [x, z] of roofed ? [[-9.8, 22.6]] : [[-9.8, 22.6], [27.8, 22.6]]) {
    b.cyl(0.13, 9, P.steel, { at: [x, 0, z], rTop: 0.08, segs: 6, ...Q });
    b.box(1.6, 0.5, 0.25, P.windowLit, { at: [x, 8.9, z - 0.1], ...Q });
    b.light([x + (x < 0 ? 3 : -3), 0.08, z - 3], 7, 0xe8f0f4);
  }
  // loungers on the grass
  for (const [x, z] of [[2, 22], [4.4, 22.2], [6.8, 21.9], [12, 22.1], [14.4, 22]]) b.box(0.7, 0.35, 1.8, P.cladWhite, { at: [x, 0.06, z], ...Q });
  // the forecourt: parking and trees
  floors(b, Array.from({ length: 6 }, (_, i): [number, number, number, number] => [-28 + i * 2.8, -27.88 + i * 2.8, 17.6, 23]), 0.07, P.cladWhite);
  car(b, 'modern', 0x7e2f2c, [-26.6, 0.05, 20.2], 0);
  car(b, 'modern', 0xc8ccce, [-21, 0.05, 20.2], Math.PI);
  eucalyptus(b, 8, [-26, 0, 9.4], { seed: 3 });
  b.tree(4.4, { at: [-14.4, 0, 12], color: P.leaf });
  b.tree(4, { at: [22.6, 0, 22], color: P.leaf });
}
