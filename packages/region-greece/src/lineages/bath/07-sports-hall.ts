import { P, lamp, mix, oliveTree, tint, type BuildingDef } from '@ah/kit';
import { Q, SHADE, bx, flats, floors, solid, wall, type Rect } from './shared';

/*
 * The hall 31 x 20.6 m at the back, the street at +Z; before it an outdoor court on the left and a small clay pitch on
 * the right. Inside, the playing floor runs left to right, with one concrete stand along the back wall. Cut open, the
 * roof sheets are off to the right of x = -6 with the trusses left bare, and the front and right walls between the posts are down to 1.2 m.
 */
const X = 15.5, Z0 = -16.8, Z1 = 3.8, H = 7, ZC = (Z0 + Z1) / 2, D = Z1 - Z0; // the hall
const RISE = 1.9, CUT = -6, FZ = 16.8; // rise of the roof, the cut, the street fence
const arch = (z: number) => RISE * (1 - ((z - ZC) / (D / 2 + 0.9)) ** 2); // height of the roof over the wall head
const FL = 0.12;

export const sportsHall: BuildingDef = {
  id: 'sports-hall',
  name: 'Municipal sports hall',
  style: 'Concrete and steel, public works',
  date: 'about 1984',
  summary:
    'In Greek the indoor hall is still called a kleisto gymnastirio, a closed gymnasium: the old word, and this time with a roof. ' +
    'Many towns got one in the 1980s, built with public money to much the same pattern. Concrete frames carry the stand, light steel trusses span the floor without a column, and windows set high keep the sun out of the players’ eyes. ' +
    'Basketball fills it, above all after Greece won the European championship in Athens in 1987. Outside are a painted court and a clay pitch for five a side. Between the hammam and this hall the town had no building for washing or sport on this ground: people went to the baths of Loutraki, or into the sea.',
  materials: ['reinforced concrete', 'steel trusses', 'profiled steel sheet', 'glass', 'plastic paint and clay (courts)'],
  modelledOn:
    'No single hall. The type is known from many towns; Argos, for one, had its hall in 1980. It is not a record of the hall at Corinth. The size is assumed, and so are the colours, and the floor is a little shorter than a full basketball court.',
  revisions: [
    { year: 2008, note: 'By about 2008 the clay pitch has a carpet of plastic grass, nets round it and lamps for playing in the evening. Such pitches are hired by the hour in every Greek town. The change is assumed here.' },
  ],
  lookFor: [
    { label: 'Long-span roof', note: 'Steel trusses 20 metres long under thin metal sheet. Nothing stands on the playing floor.', at: [3, 8, -6] },
    { label: 'High strip windows', note: 'A band of glass under the roof lets in light from above eye level.', at: [-11, 5.9, Z1 + 0.1] },
    { label: 'Concrete stand', note: 'Steps cast in place, with plastic seats bolted on. Changing rooms and showers fit underneath.', at: [6, 2, -14.4] },
    { label: 'Raking frames', note: 'The concrete posts lean outwards as they rise and take the push of the roof.', at: [-15.9, 3.5, ZC] },
    { label: 'Painted court', note: 'Asphalt with lines of paint, open to the children of the quarter at all hours.', at: [-9, 0.2, 10.6] },
    { label: 'Five-a-side pitch', note: 'Rolled clay and small goals.', at: [8.6, 0.3, 10.6] },
  ],
  build(b) {
    const cut = b.cutaway, turf = b.since(2008), conc = P.concreteRaw, white = P.concreteWhite, sheet = P.tinSheet, blue = P.cladBlue;
    const low = cut ? 1.2 : H, bays = 6, bw = (2 * X) / bays;

    // ---- ground
    floors(b, [[-16, 16, Z1, 17]], 0.03, tint(P.asphalt, 0.08));
    floors(b, [[-1.3, 1.3, Z1, 17], [-X, X, Z1, Z1 + 1.6]], 0.045, tint(P.concrete, 0.02));
    bx(b, -X, X, 0, FL, Z0, Z1, tint(conc, -0.04));

    // ---- walls: a plinth and blockwork, plastered; the strip of windows under the eave
    const doors = [{ at: 0, w: 4, h: 2.7 }];
    wall(b, 'x', Z0 + 0.15, -X, X, H, 0.3, white);
    wall(b, 'z', -X + 0.15, Z0 + 0.3, Z1 - 0.3, H, 0.3, white);
    if (cut) {
      wall(b, 'x', Z1 - 0.15, -X, CUT, H, 0.3, white);
      wall(b, 'x', Z1 - 0.15, CUT, X, low, 0.3, white, [{ ...doors[0], h: 9 }]);
    } else wall(b, 'x', Z1 - 0.15, -X, X, H, 0.3, white, doors);
    wall(b, 'z', X - 0.15, Z0 + 0.3, Z1 - 0.3, low, 0.3, white);
    const strip = (x0: number, x1: number): Rect[] => {
      const n = Math.round((x1 - x0) / 1.72), w = (x1 - x0) / n;
      return Array.from({ length: n }, (_, i): Rect => [x0 + (i + 0.5) * w, 5.1, w - 0.12, 1.4]);
    };
    flats(b, strip(-X + 0.3, cut ? CUT : X - 0.3), P.windowDark, [0, 0, Z1], '+z', 0.02);
    flats(b, strip(-X + 0.3, X - 0.3), P.windowDark, [0, 0, Z0], '-z', 0.02);
    // a band of colour above the plinth
    flats(b, [[(-X - 2.2) / 2, 0.02, X - 2.2, 1.1], ...(cut ? [] : [[(X + 2.2) / 2, 0.02, X - 2.2, 1.1] as Rect])], blue, [0, 0, Z1], '+z', 0.015);
    if (cut) flats(b, [[(X + 2.2) / 2, 0.02, X - 2.2, 1.1]], blue, [0, 0, Z1], '+z', 0.015);
    for (const f of ['+x', '-x', '-z'] as const) flats(b, [[0, 0.02, f === '-z' ? 2 * X : D, 1.1]], blue, [f === '+x' ? X : f === '-x' ? -X : 0, 0, f === '-z' ? Z0 : ZC], f, 0.015);
    flats(b, [[-6, 5.1, 4.6, 1.4], [0, 5.1, 4.6, 1.4], [6, 5.1, 4.6, 1.4]], P.windowDark, [-X, 0, ZC], '-x', 0.02);
    if (!cut) flats(b, [[-6, 5.1, 4.6, 1.4], [0, 5.1, 4.6, 1.4], [6, 5.1, 4.6, 1.4]], P.windowDark, [X, 0, ZC], '+x', 0.02);

    // ---- the frames: posts leaning out, trusses between them
    for (let i = 0; i <= bays; i++) {
      const x = Math.max(-X + 0.2, Math.min(X - 0.2, -X + i * bw));
      b.beam([x, 0, Z0 - 0.02], [x, H + 0.1, Z0 - 0.1], 0.4, 0.3, conc, Q);
      b.extrude([[0, 0], [0.35, 0], [0.8, H + 0.1], [0, H + 0.1]], 0.4, conc, { at: [x, 0, Z1], rotY: -Math.PI / 2, ...Q });
      if (cut && i > 0) truss(b, x);
    }
    for (const s of cut ? [-1] : [-1, 1]) for (const z of [Z0 + 5, ZC, Z1 - 5]) b.beam([s * (X + 0.12), 0, z], [s * (X + 0.12), H + 0.8, z], 0.3, 0.35, conc, Q);

    // ---- the roof: a shallow arch of sheet with a deep edge, gables of sheet below it
    const n = 10, z = Array.from({ length: n + 1 }, (_, i) => Z0 - 0.15 + (i * (D + 1.2)) / n);
    const roof = (x0: number, x1: number) => {
      const up = z.map((v): [number, number] => [-v, H + 0.12 + Math.max(0, arch(v))]);
      b.extrude([...up.map(([u, y]): [number, number] => [u, y + 0.22]), ...up.slice().reverse()], x1 - x0, sheet, { at: [(x0 + x1) / 2, 0, 0], rotY: Math.PI / 2, ...Q });
      for (let x = x0 + 1; x < x1; x += 1.55) for (let k = 0; k < n; k += 1) if (k % 2 === 0) b.beam([x, up[k][1] + 0.24, z[k]], [x, up[Math.min(n, k + 2)][1] + 0.24, z[Math.min(n, k + 2)]], 0.08, 0.06, tint(sheet, -0.07), Q);
    };
    roof(-X - 0.4, cut ? CUT : X + 0.4);
    const gable = (x: number) => {
      const g = z.filter((v) => v > Z0 && v < Z1).map((v): [number, number] => [-v, H + 0.12 + arch(v)]);
      b.extrude([[-Z0, H], ...g, [-Z1, H]], 0.2, tint(blue, 0.05), { at: [x, 0, 0], rotY: Math.PI / 2, ...Q });
    };
    gable(-X + 0.14);
    if (!cut) gable(X - 0.14);

    // ---- the entrance: glass doors under a flat slab, a blank plate for the name
    flats(b, Array.from({ length: 4 }, (_, i): Rect => [-1.5 + i, FL, 0.9, cut ? 1 : 2.5]), P.windowDark, [0, 0, Z1 - 0.2], '+z', 0.02);
    solid(b, -2, 2, Z1 - 0.3, Z1);
    if (!cut) {
      bx(b, -3.2, 3.2, 2.9, 3.15, Z1 - 0.1, Z1 + 1.9, conc);
      bx(b, -2.2, 2.2, 3.35, 4.2, Z1 + 0.02, Z1 + 0.12, P.cladWhite);
    }
    b.sym((s) => b.cyl(0.1, cut ? 1.2 : 2.9, P.steel, { at: [s * 2.9, 0, Z1 + 1.6], segs: 6, ...Q }));
    b.light([0, 0.05, Z1 + 2.2], 3.4, 0xe4ecf4);

    if (cut) inside(b, conc, blue);
    outside(b, turf);
  },
};

/** A shallow lattice truss across the hall. */
function truss(b: Parameters<BuildingDef['build']>[0], x: number) {
  const n = 8, c = P.steel, z = (i: number) => Z0 + 0.2 + (i * (D - 0.4)) / n, up = (i: number) => H + 0.02 + Math.max(0.1, arch(z(i)));
  b.beam([x, H + 0.05, z(0)], [x, H + 0.05, z(n)], 0.14, 0.14, c, Q);
  for (let i = 0; i < n; i++) {
    b.beam([x, up(i), z(i)], [x, up(i + 1), z(i + 1)], 0.14, 0.14, c, Q);
    b.beam(i % 2 ? [x, up(i), z(i)] : [x, H + 0.05, z(i)], i % 2 ? [x, H + 0.05, z(i + 1)] : [x, up(i + 1), z(i + 1)], 0.08, 0.08, c, Q);
  }
}

/** Playing floor, baskets and the stand. */
function inside(b: Parameters<BuildingDef['build']>[0], conc: number, blue: number) {
  const z0 = -11.3, z1 = 2.7, x = 13, zc = (z0 + z1) / 2, y = FL + 0.02, L = P.cladWhite;
  floors(b, [[-X + 0.3, X - 0.3, Z0 + 0.3, Z1 - 0.3]], FL + 0.01, mix(P.pine, P.cladYellow, 0.15));
  floors(b, [[-x, -x + 5.4, zc - 2.3, zc + 2.3], [x - 5.4, x, zc - 2.3, zc + 2.3]], y, blue);
  const w = 0.07;
  floors(b, [[-x, x, z0, z0 + w], [-x, x, z1 - w, z1], [-x, -x + w, z0, z1], [x - w, x, z0, z1], [-w / 2, w / 2, z0, z1]], y + 0.012, L);
  const ring = (cx: number, r: number, a0: number, a1: number, n: number) => {
    for (let i = 0; i < n; i++) { const p = a0 + ((a1 - a0) * i) / n, q = a0 + ((a1 - a0) * (i + 1)) / n; b.beam([cx + Math.cos(p) * r, y + 0.006, zc + Math.sin(p) * r], [cx + Math.cos(q) * r, y + 0.006, zc + Math.sin(q) * r], w, 0.012, L, Q); }
  };
  ring(0, 1.8, 0, Math.PI * 2, 14);
  ring(-x + 1.5, 6.1, -Math.PI / 2, Math.PI / 2, 10);
  ring(x - 1.5, 6.1, Math.PI / 2, (Math.PI * 3) / 2, 10);
  b.sym((s) => {
    b.box(0.9, 0.5, 0.8, blue, { at: [s * (x + 1.3), FL, zc], ...Q });
    b.beam([s * (x + 1.2), FL + 0.4, zc], [s * (x + 0.5), 3.2, zc], 0.16, 0.16, P.steel, Q);
    b.beam([s * (x + 0.5), 3.15, zc], [s * (x - 1.15), 3.3, zc], 0.12, 0.12, P.steel, Q);
    b.box(0.05, 1.05, 1.8, P.cladWhite, { at: [s * (x - 1.2), 2.95, zc], ...Q });
    b.cyl(0.23, 0.04, P.cladRed, { at: [s * (x - 1.5), 3.1, zc], segs: 8, ...Q });
  });
  // the stand: five steps with rows of seats, gangways left between them
  const n = 5, d = 0.82, zb = Z0 + 0.3;
  for (let i = 0; i < n; i++) bx(b, -12.5, 12.5, FL, 0.95 + i * 0.42, zb + (n - 1 - i) * d, zb + (n - i) * d, conc);
  for (let i = 0; i < n; i++) for (const [a, c, k] of [[-12.2, -7.2, 0], [-6.2, -0.6, 1], [0.6, 6.2, 1], [7.2, 12.2, 0]]) bx(b, a, c, 0.95 + i * 0.42, 1.2 + i * 0.42, zb + (n - 1 - i) * d + 0.12, zb + (n - 1 - i) * d + 0.5, k ? P.cladRed : blue);
  flats(b, [[-9.7, FL, 0.9, 0.8], [0, FL, 0.9, 0.8], [9.7, FL, 0.9, 0.8]], SHADE, [0, 0, zb + n * d], '+z', 0.02);
  b.beam([-12.5, 1.75, zb + n * d - 0.06], [12.5, 1.75, zb + n * d - 0.06], 0.06, 0.06, P.steel, Q);
  for (let i = 0; i <= 8; i++) b.box(0.05, 0.8, 0.05, P.steel, { at: [-12.4 + i * 3.1, 0.95, zb + n * d - 0.06], ...Q });
  // a scoreboard, dark
  bx(b, -X + 0.32, -X + 0.42, 4, 5, zc - 1.2, zc + 1.2, P.black);
  b.light([-6, FL + 0.03, zc], 6, 0xe8eef2);
  b.light([6, FL + 0.03, zc], 6, 0xe8eef2);
}

/** The painted court, the pitch, the fence and what stands about. */
function outside(b: Parameters<BuildingDef['build']>[0], turf: boolean) {
  // the court: half a basketball floor
  const cx0 = -15, cx1 = -2.6, cz0 = 6.2, cz1 = 15.8, y = 0.05, L = P.cladWhite, w = 0.08;
  floors(b, [[cx0, cx1, cz0, cz1]], y, mix(P.cladGreen, P.asphalt, 0.4));
  const zm = (cz0 + cz1) / 2;
  floors(b, [[cx0 + 0.6, cx0 + 5.4, zm - 1.9, zm + 1.9]], y + 0.012, mix(P.cladRed, P.asphalt, 0.35));
  floors(b, [[cx0 + 0.6, cx1 - 0.5, cz0 + 0.4, cz0 + 0.4 + w], [cx0 + 0.6, cx1 - 0.5, cz1 - 0.4 - w, cz1 - 0.4], [cx0 + 0.6, cx0 + 0.6 + w, cz0 + 0.4, cz1 - 0.4], [cx1 - 0.5 - w, cx1 - 0.5, cz0 + 0.4, cz1 - 0.4], [cx0 + 5.4, cx0 + 5.4 + w, zm - 1.9, zm + 1.9]], y + 0.024, L);
  for (let i = 0; i < 9; i++) { const p = -Math.PI / 2 + (i * Math.PI) / 9, q = p + Math.PI / 9, r = 4.1, c = cx0 + 1.9; b.beam([c + Math.cos(p) * r, y + 0.02, zm + Math.sin(p) * r], [c + Math.cos(q) * r, y + 0.02, zm + Math.sin(q) * r], w, 0.012, L, Q); }
  b.cyl(0.09, 3.3, P.steel, { at: [cx0 + 0.3, 0, zm], segs: 6, ...Q });
  b.beam([cx0 + 0.3, 3.2, zm], [cx0 + 1.3, 3.3, zm], 0.1, 0.1, P.steel, Q);
  b.box(0.05, 1, 1.6, P.cladWhite, { at: [cx0 + 1.35, 2.9, zm], ...Q });
  b.cyl(0.23, 0.04, P.cladRed, { at: [cx0 + 1.62, 3.05, zm], segs: 8, ...Q });

  // the pitch
  const px0 = 2.4, px1 = 15.2, field = turf ? mix(P.cladGreen, P.turf, 0.4) : mix(P.terraRossa, P.sand, 0.45);
  floors(b, [[px0, px1, cz0, cz1]], y, field);
  if (turf) floors(b, [0, 2, 4].map((i): [number, number, number, number] => [px0 + 0.4 + i * 2, px0 + 2.4 + i * 2, cz0, cz1]), y + 0.012, tint(field, 0.03));
  const xm = (px0 + px1) / 2, line = turf ? L : tint(L, -0.03);
  floors(b, [[px0 + 0.4, px1 - 0.4, cz0 + 0.3, cz0 + 0.38], [px0 + 0.4, px1 - 0.4, cz1 - 0.38, cz1 - 0.3], [px0 + 0.4, px0 + 0.48, cz0 + 0.3, cz1 - 0.3], [px1 - 0.48, px1 - 0.4, cz0 + 0.3, cz1 - 0.3], [xm - 0.04, xm + 0.04, cz0 + 0.3, cz1 - 0.3]], y + 0.024, line);
  b.sym((s) => {
    const x = xm + s * ((px1 - px0) / 2 - 0.45);
    for (const z of [zm - 1.2, zm + 1.2]) { b.box(0.09, 1.7, 0.09, P.cladWhite, { at: [x, y, z], ...Q }); b.beam([x, 1.7, z], [x + s * 0.4, y + 0.05, z], 0.05, 0.05, P.steel, Q); }
    b.box(0.09, 0.09, 2.49, P.cladWhite, { at: [x, 1.7, zm], ...Q });
  });

  // fences: posts and rails; round the pitch they are high once it is let by the hour
  const run = (a: [number, number], c: [number, number], h: number, col: number) => {
    const l = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.max(1, Math.round(l / 3));
    for (let i = 0; i <= n; i++) b.box(0.07, h, 0.07, col, { at: [a[0] + ((c[0] - a[0]) * i) / n, 0, a[1] + ((c[1] - a[1]) * i) / n], ...Q });
    for (const f of h > 2 ? [0.06, 0.3, 0.55, 0.8, 1] : [0.1, 0.55, 1]) b.beam([a[0], h * f - 0.02, a[1]], [c[0], h * f - 0.02, c[1]], 0.04, 0.04, col, Q);
    b.collider(Math.abs(c[0] - a[0]) + 0.2, Math.abs(c[1] - a[1]) + 0.2, { at: [(a[0] + c[0]) / 2, 0, (a[1] + c[1]) / 2] });
  };
  run([-15.8, FZ], [-1.6, FZ], 1.5, P.steel);
  run([-15.8, Z1 + 0.6], [-15.8, FZ], 1.5, P.steel);
  if (!turf) { run([1.6, FZ], [15.8, FZ], 1.5, P.steel); run([15.8, Z1 + 0.6], [15.8, FZ], 1.5, P.steel); }
  else {
    const g = mix(P.cladGreen, P.black, 0.25);
    run([2, 16.4], [15.6, 16.4], 4, g); run([15.6, 5.8], [15.6, 16.4], 4, g); run([2, 5.8], [15.6, 5.8], 4, g); run([2, 5.8], [2, 13.6], 4, g);
    for (const [x, z] of [[2, 16.4], [15.6, 5.8]]) { b.cyl(0.09, 6, P.steel, { at: [x, 0, z], segs: 6, ...Q }); b.box(0.9, 0.3, 0.3, P.windowLit, { at: [x + (x < 8 ? 0.3 : -0.3), 5.8, z], rotY: x < 8 ? 0.7 : -0.7, ...Q }); }
    b.light([6, 0.09, 11], 4.5, 0xeaf2f6); b.light([11.6, 0.09, 11], 4.5, 0xeaf2f6);
  }
  lamp(b, 'modern', [-1.9, 0, 15.6], Math.PI / 2);
  oliveTree(b, 3, [-1.7, 0, 7.4], { seed: 5 });
}
