import * as THREE from 'three';
import { P, cycleRickshaw, mix, neem, tint, type Builder, type BuildingDef } from '@ah/kit';
import { bars, board, boxes, bundles, people, quad, roadwaysBus, soup, wallRects, type Bx, type Rect } from './shared';

/*
 * The state roadways' bus stand: plot 50 x 40 (x ±25, z ±20), the highway in front (+Z). A platform under
 * eight barrel shells (x -18 to 18, z -5 to 5); buses draw up nose-in from the yard behind (-Z), which they
 * reach by the open lanes at both ends.
 */
const BAY = 4.5, N = 8, X = (BAY * N) / 2;
const SPRING = 4.7;

/** A barrel shell along Z with thickness, its underside visible; closed at the ends only by the edge of the slab. */
function shell(b: Builder, x: number, w: number, y: number, rise: number, z0: number, z1: number, t: number, color: number): void {
  const n = 7, out: number[] = [], r = w / 2;
  const p = (i: number, k: number, z: number): [number, number, number] => {
    const a = Math.PI - (Math.PI * i) / n;
    return [x + Math.cos(a) * r, y + Math.sin(a) * rise + k, z];
  };
  for (let i = 0; i < n; i++) {
    quad(out, p(i, t, z1), p(i + 1, t, z1), p(i + 1, t, z0), p(i, t, z0));
    quad(out, p(i, 0, z0), p(i + 1, 0, z0), p(i + 1, 0, z1), p(i, 0, z1));
    quad(out, p(i, 0, z1), p(i + 1, 0, z1), p(i + 1, t, z1), p(i, t, z1));
    quad(out, p(i + 1, 0, z0), p(i, 0, z0), p(i, t, z0), p(i + 1, t, z0));
  }
  soup(b, out, color);
}

function build(b: Builder): void {
  const conc = P.rccGrey, pale = P.concreteWhite;
  b.box(49.6, 0.06, 39.6, P.cementPatch, { at: [0, 0, 0] });
  // oil where the buses stand
  const oil: number[] = [];
  for (let i = 0; i < N; i++) {
    const cx = -X + (i + 0.5) * BAY, cz = -8.2 - (i % 3) * 0.7, r = 0.7 + 0.15 * (i % 2);
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * 6.283, c = ((k + 1) / 7) * 6.283;
      oil.push(cx, 0.075, cz, cx + Math.sin(a) * r, 0.075, cz + Math.cos(a) * r * 1.5, cx + Math.sin(c) * r, 0.075, cz + Math.cos(c) * r * 1.5);
    }
  }
  soup(b, oil, P.tarmac);

  // the platform
  b.box(X * 2 + 1, 0.3, 8.6, P.terrazzo, { at: [0, 0, 0.2] });
  b.deck(X * 2 + 1, 8.6, 0.3, { at: [0, 0, 0.2] });
  boxes(b, Array.from({ length: N + 1 }, (_, i): Bx => [-X + i * BAY, 0.06, -7.2, 0.12, 0.02, 5.6]), P.hoardingYellow);

  // the shells on Y-shaped columns, one row front and one back
  const col: [number, number][] = [];
  for (let i = 0; i <= N; i++) for (const z of [-2.6, 2.8]) col.push([-X + i * BAY, z]);
  for (const [x, z] of col) {
    b.cyl(0.2, 2.9, pale, { at: [x, 0.3, z], segs: 8, rTop: 0.26, jitter: false });
    for (const s of [-1, 1]) b.beam([x, 3.1, z], [x + s * 0.55, SPRING + 0.05, z], 0.2, 0.3, pale, { jitter: false });
    b.collider(0.5, 0.5, { at: [x, 0, z] });
  }
  for (let i = 0; i < N; i++) shell(b, -X + (i + 0.5) * BAY, BAY - 0.02, SPRING + 0.1, 1.25, -5.4, 5.4, 0.13, pale);
  boxes(b, Array.from({ length: N + 1 }, (_, i): Bx => [-X + i * BAY, SPRING - 0.05, 0, i % N ? 1.35 : 0.7, 0.16, 10.8]), conc, { under: true });

  // benches, bay signs, tube lights
  b.loose(() => boxes(b, Array.from({ length: N }, (_, i): Bx[] => [[-X + (i + 0.5) * BAY, 0.7, 1.2, 2.4, 0.09, 0.5], [-X + (i + 0.5) * BAY - 0.9, 0.3, 1.2, 0.12, 0.4, 0.4], [-X + (i + 0.5) * BAY + 0.9, 0.3, 1.2, 0.12, 0.4, 0.4]]).flat(), P.concrete));
  boxes(b, Array.from({ length: N }, (_, i): Bx => [-X + (i + 0.5) * BAY, 3.5, -4.6, 1.5, 0.45, 0.08]), P.steelRoofBlue, { under: true });
  bars(b, Array.from({ length: N }, (_, i) => [-0.6, 0.6].map((s) => [[-X + (i + 0.5) * BAY + s, 3.95, -4.6], [-X + (i + 0.5) * BAY + s, 5.6, -4.6]] as const)).flat(), 0.02, P.steel);
  boxes(b, [-11.25, -2.25, 6.75, 15.75].map((x): Bx => [x, 4.7, 0, 1.3, 0.08, 0.1]), P.windowLit, { under: true, glow: true });
  for (const x of [-11.25, -2.25, 6.75, 15.75]) b.light([x, 0.3, 0], 5.5, 0xdfeaff);

  // buses at the bays
  const blue = P.steelRoofBlue, yel = P.schoolBus;
  roadwaysBus(b, [-X + 1.5 * BAY, 0.06, -9.4], 0, yel, blue);
  roadwaysBus(b, [-X + 2.5 * BAY, 0.06, -9.4], 0, blue, yel, { rack: false });
  roadwaysBus(b, [-X + 5.5 * BAY, 0.06, -9.4], 0, yel, blue);
  roadwaysBus(b, [22, 0.06, 2], Math.PI, blue, yel);
  for (const x of [-X + 1.5 * BAY, -X + 2.5 * BAY, -X + 5.5 * BAY]) b.collider(2.5, 8.7, { at: [x, 0, -9.4] });
  b.collider(2.5, 8.7, { at: [22, 0, 2] });

  // the ticket office: a flat-roofed block with a rounded front
  const up = b.since(1990);
  b.group({ at: [-10, 0, 13.4] }, () => {
    const wall = P.pwdYellow;
    const plan = (r: number, dx: number): [number, number][] => {
      // rounded at both ends, seen from above: straight along X, half-circles at ±dx
      const o: [number, number][] = [];
      for (let k = 0; k <= 8; k++) o.push([dx + Math.sin((k / 8) * Math.PI) * r, Math.cos((k / 8) * Math.PI) * r]);
      for (let k = 0; k <= 8; k++) o.push([-dx - Math.sin((k / 8) * Math.PI) * r, -Math.cos((k / 8) * Math.PI) * r]);
      return o;
    };
    const slab = (r: number, dx: number, y: number, h: number, c: number) => {
      const s = new THREE.Shape(plan(r, dx).map(([x, z]) => new THREE.Vector2(x, -z)));
      const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false });
      g.rotateX(-Math.PI / 2);
      b.add(g, c, { at: [0, y, 0], jitter: false });
    };
    slab(3.0, 4.2, 0.06, 0.3, P.terrazzo);
    slab(2.7, 4.2, 0.36, 3.5, wall);
    slab(3.6, 4.2, 2.75, 0.14, conc);
    slab(2.95, 4.2, 3.86, 0.3, conc);
    // ticket windows under the sunshade, toward the road and toward the platform
    for (const [f, z] of [['+z', 2.7], ['-z', -2.7]] as const) {
      wallRects(b, [-3, -1, 1, 3].map((u): Rect => [u, 1.35, 1.1, 0.95]), P.windowDark, [0, 0, z], f, 0.04);
      boxes(b, [[0, 1.2, z + Math.sign(z) * 0.15, 7.8, 0.08, 0.35]], P.terrazzo, { under: true });
    }
    // curved strips of glass round the ends
    for (const s of [-1, 1]) b.lathe([[2.74, 0], [2.74, 0.95]], P.windowDark, { at: [s * 4.2, 1.35, 0], start: s > 0 ? 0.5 : Math.PI + 0.5, sweep: Math.PI - 1, segs: 8, jitter: false });
    if (!up) {
      board(b, 6.4, 0.9, blue, P.white, [0, 4.16, 2.4], '+z', 1);
      b.box(6.4, 0.9, 0.1, blue, { at: [0, 4.16, 2.35], jitter: false });
    } else {
      slab(2.7, 4.2, 4.16, 3.1, P.distemperGreen);
      slab(3.5, 4.2, 6.5, 0.12, conc);
      slab(2.95, 4.2, 7.26, 0.55, conc);
      for (const [f, z] of [['+z', 2.7], ['-z', -2.7]] as const) wallRects(b, [-3, -1, 1, 3].map((u): Rect => [u, 5.0, 1.2, 1.3]), P.windowDark, [0, 0, z], f, 0.04);
      boxes(b, [[0, 7.8, 0.6, 7.6, 1.9, 0.12]], P.hoardingYellow);
      wallRects(b, [[-2.2, 8.0, 2.2, 1.4], [1.4, 8.7, 4, 0.5], [1.4, 8.1, 3.2, 0.3]], P.hoardingRed, [0, 0, 0.66], '+z', 0.02);
    }
  });
  b.collider(13.8, 5.4, { at: [-10, 0, 13.4] });

  // the tea stall
  b.group({ at: [8.6, 0, 14.2] }, () => {
    b.loose(() => {
      b.box(3.2, 1.0, 1.9, P.distemperBlue, { at: [0, 0.06, 0], jitter: false });
      b.box(3.4, 0.08, 2.1, P.steel, { at: [0, 1.06, 0], jitter: false });
      boxes(b, [[-1.6, 0.06, 0.95, 0.09, 2.4, 0.09], [1.6, 0.06, 0.95, 0.09, 2.4, 0.09], [-1.6, 0.06, -0.95, 0.09, 2.7, 0.09], [1.6, 0.06, -0.95, 0.09, 2.7, 0.09]], P.oak);
      b.group({ at: [0, 2.6, 0.2], rot: [0.14, 0, 0] }, () => b.box(4, 0.07, 3, P.giSheetRust, { jitter: false }));
      b.cyl(0.26, 0.4, P.kiln, { at: [-0.9, 1.14, 0], segs: 8 });
      b.cyl(0.2, 0.26, P.aluminium, { at: [-0.9, 1.54, 0], segs: 8 });
      b.sym((s) => b.cyl(0.13, 0.3, P.glassGreen, { at: [0.5 + s * 0.3, 1.14, 0.3], segs: 6 }));
      boxes(b, [[0, 0.5, 2.2, 2.6, 0.08, 0.35], [-1.1, 0.06, 2.2, 0.08, 0.44, 0.3], [1.1, 0.06, 2.2, 0.08, 0.44, 0.3]], P.oak);
    });
    b.box(0.14, 0.2, 0.14, P.windowLit, { at: [0, 2.3, 0.4] });
    b.light([0, 0, 1.4], 4, 0xffc880);
  });
  b.collider(3.4, 2, { at: [8.6, 0, 14.2] });

  neem(b, 9.5, [14.6, 0, 14.8], { seed: 8 });
  cycleRickshaw(b, [0.4, 0.06, 16.4], Math.PI / 2);
  cycleRickshaw(b, [3.6, 0.06, 17.2], Math.PI / 2, { color: P.doorGreen });
  people(b, [[-7.6, 0.06, 9.0], [-9.2, 0.06, 9.3], [2.4, 0.3, 0.2], [9.8, 0.06, 16.9], [-14, 0.3, -1], [11.6, 0.3, -3]]);
  bundles(b, [[3.1, 0.3, 0.5], [-8.4, 0.06, 8.7], [12.3, 0.3, -3]]);

  // the yard wall behind; from about 1990 shops take its place on two sides
  if (!up) {
    boxes(b, [[0, 0, -19.6, 49.4, 1.9, 0.24], [-24.6, 0, -6, 0.24, 1.9, 27], [24.6, 0, -6, 0.24, 1.9, 27]], P.pwdYellow);
    boxes(b, [[0, 1.9, -19.6, 49.6, 0.1, 0.34], [-24.6, 1.9, -6, 0.34, 0.1, 27.2], [24.6, 1.9, -6, 0.34, 0.1, 27.2]], conc);
  } else {
    const ads = [P.hoardingRed, P.hoardingYellow, P.tarpBlue, P.saffron, P.islamicGreen, P.white];
    const row = (n: number, d: number, at: [number, number, number], rotY: number) => b.group({ at, rotY }, () => {
      const w = 3.3, L = n * w;
      b.box(L, 3.5, d, P.whitewashAged, { jitter: false });
      boxes(b, [[0, 2.75, d / 2 + 0.35, L, 0.1, 0.8], [0, 3.5, 0, L + 0.1, 0.35, d + 0.1]], conc, { under: true });
      wallRects(b, Array.from({ length: n }, (_, i): Rect => [(i + 0.5 - n / 2) * w, 0.35, w - 0.6, 2.2]), mix(P.oakDark, P.black, 0.5), [0, 0, d / 2], '+z', 0.03);
      wallRects(b, Array.from({ length: n }, (_, i): Rect => [(i + 0.5 - n / 2) * w, 0.35, w - 0.9, 0.85]), P.oak, [0, 0, d / 2], '+z', 0.06);
      for (let k = 0; k < 6; k++) {
        const m = Array.from({ length: n }, (_, i) => i).filter((i) => i % 6 === k);
        boxes(b, m.map((i): Bx => [(i + 0.5 - n / 2) * w, 3.5, d / 2 + 0.08, w - 0.15, 0.9, 0.1]), ads[k]!);
        wallRects(b, m.map((i): Rect => [(i + 0.5 - n / 2) * w, 3.78, w * 0.6, 0.34]), k === 1 || k === 5 ? P.hoardingRed : P.white, [0, 0, d / 2 + 0.13], '+z', 0.02);
      }
    });
    row(14, 2.4, [0, 0, -18.55], 0);
    row(7, 3.4, [-23, 0, -3.6], Math.PI / 2);
    b.collider(46.2, 2.4, { at: [0, 0, -18.55] });
    b.collider(3.4, 23.1, { at: [-23, 0, -3.6] });
    boxes(b, [[24.6, 0, -6, 0.24, 1.9, 27]], P.pwdYellow);
    boxes(b, [-15, -3, 9].map((x): Bx => [x, 2.6, -17.1, 1.2, 0.06, 0.08]), P.windowLit, { under: true, glow: true });
    for (const x of [-15, -3, 9]) b.light([x, 0, -16], 4, 0xdfeaff);
    // painted advertisements on the platform's front edge
    boxes(b, [[0, 6.4, 5.3, 12, 1.3, 0.1]], P.white, { under: true });
    wallRects(b, [[-3.6, 6.6, 3.6, 0.9], [2.0, 7.0, 6, 0.45], [2.0, 6.6, 4.4, 0.25]], P.tarpBlue, [0, 0, 5.35], '+z', 0.02);
    boxes(b, [[-5, 5.9, 5.3, 0.1, 0.6, 0.1], [5, 5.9, 5.3, 0.1, 0.6, 0.1]], P.steel);
  }
  // the gate posts to the road
  boxes(b, [[-24, 0, 19, 0.6, 2.2, 0.6], [-17.8, 0, 19, 0.6, 2.2, 0.6], [17.8, 0, 19, 0.6, 2.2, 0.6], [24, 0, 19, 0.6, 2.2, 0.6]], tint(P.pwdYellow, -0.04));
}

export const busStand: BuildingDef = {
  id: 'bus-stand',
  name: 'Roadways bus stand',
  style: 'Public works modern, reinforced concrete',
  date: '1956',
  summary:
    'In May 1947 the provincial government began to run buses itself, and over the next years its Government Roadways took over route after route from private owners. Each town of any size got a bus stand on the main road. ' +
    'This one shows what the public works department could now do with cement and a little steel: thin barrel shells, open at the sides, on columns that fork like a Y, and a ticket office with rounded ends. The bus did what the railway had not: it stopped at the villages. ' +
    'In 1972 the Roadways became a state corporation.',
  materials: ['reinforced concrete', 'plastered brick', 'terrazzo', 'yellow distemper', 'corrugated iron'],
  modelledOn: 'Generic: the shell-roofed bus stands and markets that public works departments built in the 1950s and 1960s. The year and the bus colours are typical, not recorded for one building',
  influences: ['chandigarh'],
  revisions: [
    { year: 1990, note: 'Shops have been let on two sides of the yard, the ticket office has a second storey, and painted advertisements cover whatever faces the road.' },
  ],
  lookFor: [
    { label: 'Barrel shells', note: 'Curved slabs only centimetres thick. The curve gives them their stiffness, so they need little steel, which was scarce and rationed in the 1950s.', at: [2.25, 6.3, 5.5] },
    { label: 'Y-shaped columns', note: 'The column forks to carry the edges of two shells and leaves the platform clear for crowds and luggage.', at: [-4.5, 4.0, 3.0] },
    { label: 'Ticket office', note: 'Rounded ends and a thin continuous sunshade, a last touch of the streamlined 1930s on a government building.', at: [-10, 3.0, 17.0] },
    { label: 'Roadways buses', note: 'Lorry chassis with locally built bodies, barred windows without glass and a rack on the roof.', at: [22, 2.6, -2.2] },
    { label: 'Tea stall', note: 'A counter, a stove and a bench. No timetable has ever been needed to find one.', at: [8.6, 2.2, 15.6] },
  ],
  build,
};
