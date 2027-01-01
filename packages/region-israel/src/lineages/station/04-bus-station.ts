import { P, bus, car, citrusTree, eucalyptus, lamp, mix, tinHut, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { Q, SHADE, bars, benches, boxes, disc, people, quad, range, soup, wallRects, type Bx, type Rect, type V } from './shared';

/*
 * Stands alone on 44 x 40, tarred all over, the street in front (+Z). The garage is at the back; the
 * block with the cafe and offices is at the front left; the canopy runs off from its rounded end in a
 * flat curve about (CX, CZ), with six bays behind it. Buses come in at the right and leave at the left.
 */
const CX = 5.2, CZ = -27, RI = 31.4, RO = 36.4, A = 0.375, TOP = 4.1;
const white = P.whiteCityPlaster, BX0 = -20.5, BX1 = -11.6, BZ = 10.2, BR = 4, FH = 3.5;
const at = (a: number, r: number, y: number): V => [CX + Math.sin(a) * r, y, CZ + Math.cos(a) * r];

/** A curved slab about the common centre, between two radii and two heights. */
function sector(b: Builder, r0: number, r1: number, y0: number, y1: number, a0: number, a1: number, n: number, color: number): void {
  const o: number[] = [];
  for (let i = 0; i < n; i++) {
    const p = a0 + ((a1 - a0) * i) / n, q = a0 + ((a1 - a0) * (i + 1)) / n;
    quad(o, at(p, r0, y1), at(p, r1, y1), at(q, r1, y1), at(q, r0, y1));
    quad(o, at(p, r0, y0), at(q, r0, y0), at(q, r1, y0), at(p, r1, y0));
    quad(o, at(p, r1, y0), at(q, r1, y0), at(q, r1, y1), at(p, r1, y1));
    quad(o, at(q, r0, y0), at(p, r0, y0), at(p, r0, y1), at(q, r0, y1));
  }
  for (const a of [a0, a1]) quad(o, at(a, r0, y0), at(a, r1, y0), at(a, r1, y1), at(a, r0, y1));
  soup(b, o, color);
}

/** The outline of the block, [x, z] from the back left round the bow at its right end; k makes it larger. */
function bow(k: number, n = 10): [number, number][] {
  const p: [number, number][] = [[BX0 - k, BZ + BR + k], [BX0 - k, BZ - BR - k]];
  for (let i = 0; i <= n; i++) {
    const t = -Math.PI / 2 + (i / n) * Math.PI;
    p.push([BX1 + Math.cos(t) * (BR + k), BZ + Math.sin(t) * (BR + k)]);
  }
  return p;
}
/** That outline as an upright block between two heights. */
function bowed(b: Builder, k: number, y0: number, y1: number, color: number): void {
  b.extrude(bow(k).map(([x, z]): [number, number] => [x, -z]), y1 - y0, color, { at: [0, (y0 + y1) / 2, 0], rot: [-Math.PI / 2, 0, 0], ...Q });
}
/** A band of glass wrapping the front and the bow, with its bars. */
function ribbon(b: Builder, y: number, h: number, from: number): void {
  const pts = bow(0.05, 10).slice(3), line: [number, number][] = [...pts, [from, BZ + BR + 0.05]], glass: number[] = [], bar: number[] = [];
  for (let i = 0; i + 1 < line.length; i++) {
    const [x0, z0] = line[i]!, [x1, z1] = line[i + 1]!, L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 1.25));
    for (let j = 0; j < n; j++) {
      const p = (t: number, yy: number, out: number): V => { const u = (j + t) / n; return [x0 + (x1 - x0) * u - ((z0 - z1) / L) * out, yy, z0 + (z1 - z0) * u - ((x1 - x0) / L) * out]; };
      quad(glass, p(0.05, y, 0), p(0.95, y, 0), p(0.95, y + h, 0), p(0.05, y + h, 0));
      quad(bar, p(-0.04, y, 0.03), p(0.05, y, 0.03), p(0.05, y + h, 0.03), p(-0.04, y + h, 0.03));
    }
  }
  soup(b, glass, P.windowDark);
  soup(b, bar, P.white);
}

function build(b: Builder): void {
  const crowded = b.since(1950), steel = b.since(1990);
  b.box(43.6, 0.06, 39.6, mix(P.tarmac, P.gravel, 0.25), { ...Q });

  // the pavement along the street, open where the buses turn in and out
  boxes(b, [[-1, 0.06, 18.9, 30, 0.12, 1.7]], P.paving);
  boxes(b, [[-1, 0.06, 19.8, 30, 0.14, 0.2], [-1, 0.06, 18.0, 30, 0.14, 0.2]], P.concrete);
  const zebra: number[] = [];
  for (const x of range(5, 1.2, 4.8)) quad(zebra, [x - 0.25, 0.075, 10.4], [x - 0.25, 0.075, 17.6], [x + 0.25, 0.075, 17.6], [x + 0.25, 0.075, 10.4]);
  soup(b, zebra, P.white);
  for (const x of [-14.6, -1, 12.6]) lamp(b, 'gas', [x, 0.18, 18.6], 0);
  // ---- the garage: concrete frame, three wide doors, a low saw of roof lights
  const G0 = -19.4, G1 = -10.2, gx = 0.5, gw = 29, gh = 5.6, gz = (G0 + G1) / 2;
  b.box(gw, gh, G1 - G0, P.whiteCityCream, { at: [gx, 0, gz], ...Q });
  boxes(b, [[gx, gh, gz, gw + 0.5, 0.3, G1 - G0 + 0.5]], white, { under: true });
  boxes(b, [[gx, gh + 0.3, G1 - 0.1, gw, 0.75, 0.25], [gx, gh + 0.3, G0 + 0.1, gw, 0.45, 0.25]], P.whiteCityCream);
  for (const u of [-9, 0, 9]) {
    b.shed(6.5, 5.5, 1.3, P.asbestosSheet, { at: [gx + u, gh + 0.3, gz - 0.2], high: '-z', ...Q });
    wallRects(b, [[0, 0.2, 6, 0.95]], P.windowDark, [gx + u, gh + 0.3, gz - 2.95], '-z', 0.03);
  }
  wallRects(b, [[-9.4, 0.06, 6.6, 4.5], [0, 0.06, 6.6, 4.5], [9.4, 0.06, 6.6, 4.5]], SHADE, [gx, 0, G1], '+z', 0.03);
  // folding doors: one shut, the others pushed half aside
  const leaves: Rect[] = [...range(6, -12.15, -6.65).map((u): Rect => [u, 0.06, 1.0, 4.4]), [-2.7, 0.06, 1.0, 4.4], [2.7, 0.06, 1.0, 4.4], [6.7, 0.06, 1.0, 4.4], [12.1, 0.06, 1.0, 4.4]];
  wallRects(b, leaves, P.shutterBlueLevant, [gx, 0, G1], '+z', 0.08);
  wallRects(b, leaves.map(([u]): Rect => [u, 2.9, 0.7, 0.9]), P.windowDark, [gx, 0, G1], '+z', 0.1);
  boxes(b, [[gx, 4.65, G1 + 0.45, gw, 0.16, 0.95]], white, { under: true });
  wallRects(b, range(7, -12, 12).map((u): Rect => [u, 3.1, 2.6, 1.2]), P.windowDark, [gx, 0, G0], '-z', 0.04);
  wallRects(b, range(7, -12, 12).flatMap((u): Rect[] => [[u - 0.45, 3.1, 0.07, 1.2], [u + 0.45, 3.1, 0.07, 1.2]]), P.white, [gx, 0, G0], '-z', 0.06);
  wallRects(b, [[11.8, 0.06, 1, 2.1]], P.doorGreenLevant, [gx, 0, G0], '-z', 0.05);
  for (const f of ['+x', '-x'] as const) wallRects(b, [[-2.2, 3.1, 2.4, 1.2], [2.2, 3.1, 2.4, 1.2]], P.windowDark, [gx + (f === '+x' ? gw / 2 : -gw / 2), 0, gz], f, 0.04);

  // ---- the block: a cafe below, offices above, its right end a half circle
  bowed(b, 0.25, 0, 0.2, P.terrazzo);
  bowed(b, 0, 0.2, FH * 2 + 0.3, white);
  bowed(b, 0.9, FH + 0.05, FH + 0.27, white);
  bowed(b, 0.35, FH * 2 - 0.35, FH * 2 - 0.2, white);
  bowed(b, 0.12, FH * 2 + 0.3, FH * 2 + 0.85, white);
  bowed(b, -0.15, FH * 2 + 0.851, FH * 2 + 0.86, P.limePlasterLevant);
  ribbon(b, FH + 1.3, 1.35, BX0 + 3.4);
  ribbon(b, 0.75, 2.05, BX0 + 4.4);
  const fz = BZ + BR;
  wallRects(b, [[BX0 + 2, 0.2, 1.3, 2.4]], P.doorGreenLevant, [0, 0, fz], '+z', 0.05);
  wallRects(b, [[BX0 + 2, 1.2, 0.9, 1.2]], P.windowDark, [0, 0, fz], '+z', 0.07);
  // the tall window of the stair, carried up into a slab with the clock
  b.box(2.6, 9.9, 1.6, white, { at: [BX0 + 1.5, 0.2, fz - 0.65], ...Q });
  wallRects(b, [[BX0 + 1.5, 4.0, 0.9, 3.4]], P.windowDark, [0, 0, fz + 0.15], '+z', 0.04);
  boxes(b, range(6, 4.4, 7.0).map((y): Bx => [BX0 + 1.5, y, fz + 0.18, 0.95, 0.06, 0.06]), P.white);
  wallRects(b, [[BX0 + 1.5, 0.2, 1.3, 2.4]], P.doorGreenLevant, [0, 0, fz + 0.15], '+z', 0.04);
  for (const [f, z] of [['+z', fz + 0.15], ['-z', fz - 1.45]] as const) {
    disc(b, 1.6, P.iron, [BX0 + 1.5, 8.1, z], f, 0.04);
    disc(b, 1.4, P.white, [BX0 + 1.5, 8.2, z], f, 0.06, { glow: true });
    wallRects(b, [[0, 0.78, 0.07, 0.55], [0.17, 0.76, 0.36, 0.07]], P.black, [BX0 + 1.5, 8.1, z], f, 0.08);
  }
  // back and end
  wallRects(b, range(3, -1, -7).map((u): Rect => [-(BX1 + u), FH + 1.3, 1.6, 1.35]), P.windowDark, [0, 0, BZ - BR], '-z', 0.04);
  wallRects(b, [[-(BX1 - 2), 0.2, 1.1, 2.2], [-(BX1 - 6.6), 0.2, 1.1, 2.2]], P.doorGreenLevant, [0, 0, BZ - BR], '-z', 0.04);
  wallRects(b, [[-(BX1 - 4.3), 1.2, 1.4, 1.2]], P.windowDark, [0, 0, BZ - BR], '-z', 0.04);
  wallRects(b, [[-2, FH + 1.3, 1.6, 1.35], [-2, 1.2, 1.6, 1.3]], P.windowDark, [BX0, 0, BZ], '-x', 0.04);
  // tables outside the cafe
  b.loose(() => {
    for (const [x, z] of [[-7.3, 16.4], [-10.4, 16.8], [-13.4, 16.5]] as const) {
      b.cyl(0.42, 0.05, P.white, { at: [x, 0.75, z], segs: 8, ...Q });
      boxes(b, [[x, 0.06, z, 0.07, 0.7, 0.07], [x - 0.8, 0.06, z, 0.4, 0.45, 0.4], [x + 0.8, 0.06, z, 0.4, 0.45, 0.4]], P.shutterBlueLevant, { under: true });
    }
  });

  // ---- the platform under the canopy, and the kerbs between the bays
  sector(b, RI + 0.2, RO - 0.5, 0, 0.24, -A + 0.02, A - 0.02, 10, P.concrete);
  const bay = range(6, -0.29, 0.29);
  soup(b, range(7, -0.348, 0.348).flatMap((a) => {
    const o: number[] = [], w = 0.05;
    const p = (r: number, s: number): V => { const v = at(a, r, 0.075); return [v[0] + Math.cos(a) * w * s, v[1], v[2] - Math.sin(a) * w * s]; };
    quad(o, p(RI - 9.4, -1), p(RI, -1), p(RI, 1), p(RI - 9.4, 1));
    return o;
  }), P.white);
  benches(b, [-0.2, 0, 0.2].map((a) => { const v = at(a, 34, 0.24); return [v[0], v[1], v[2]] as V; }), P.oak, 2.2);

  // ---- the petrol pump on its island, trees along the street
  const px = 19.2, pz = 5.5;
  boxes(b, [[px, 0.06, pz, 1.2, 0.18, 3]], P.concrete);
  boxes(b, [[px, 0.24, pz - 0.6, 0.55, 1.6, 0.45], [px, 0.24, pz + 0.7, 0.55, 1.6, 0.45]], P.hoardingRed);
  boxes(b, [[px, 1.84, pz - 0.6, 0.42, 0.42, 0.4], [px, 1.84, pz + 0.7, 0.42, 0.42, 0.4]], P.windowLit);
  boxes(b, [[px - 0.29, 1.1, pz - 0.6, 0.04, 0.45, 0.3], [px - 0.29, 1.1, pz + 0.7, 0.04, 0.45, 0.3]], P.white);
  b.light([px, 0.1, pz], 3.5, 0xffe0b0);
  eucalyptus(b, 9.5, [-19.3, 0, -3], { seed: 4 });
  citrusTree(b, 2.8, [19.6, 0, 16.8], { seed: 2, fruit: true });

  b.collider(gw, G1 - G0, { at: [gx, 0, gz] });
  b.collider(BX1 - BX0 + BR * 0.8, BR * 2, { at: [(BX0 + BX1 + BR * 0.8) / 2, 0, BZ] });
  for (const a of range(5, -0.32, 0.32)) { const v = at(a, 34.6, 0); b.collider(0.6, 0.6, { at: [v[0], 0, v[2]] }); }
  b.collider(1.2, 3, { at: [px, 0, pz] });

  // ---- the canopy: a slab a hand thick on five round posts, white and later stained
  sector(b, RI, RO, TOP, TOP + 0.24, -A, A, 14, steel ? tint(white, -0.07) : white);
  for (const a of range(5, -0.32, 0.32)) {
    const v = at(a, 34.6, 0.24);
    b.cyl(0.26, TOP - 0.24, white, { at: [v[0], v[1], v[2]], segs: 10, ...Q });
    b.cyl(0.26, 0.5, white, { at: [v[0], TOP - 0.5, v[2]], rTop: 0.85, segs: 10, ...Q });
  }
  const lights = [-0.24, -0.08, 0.08, 0.24].map((a) => at(a, 33, 0));
  boxes(b, lights.map(([x, , z]): Bx => [x, TOP - 0.1, z, steel ? 1.3 : 0.35, 0.09, steel ? 0.14 : 0.35]), P.windowLit, { under: true });
  for (const [x, , z] of lights) b.light([x, 0.24, z], 4.5, steel ? 0xe0ecff : 0xffd8a0);

  // ---- buses and people
  const colors = steel ? [P.hoardingRed, P.hoardingRed, P.whitewash] : crowded ? [0x5f8a9c, 0x5f8a9c, 0x8a9a6a] : [0x5f8a9c, 0x8a5a48];
  const which = steel ? [0, 2, 4] : crowded ? [0, 1, 3] : [1, 3];
  which.forEach((i, k) => {
    const a = bay[i]!, r = steel ? RI - 6.4 : RI - 4.9, v = at(a, r, 0.06);
    bus(b, [v[0], v[1], v[2]], a, { modern: steel, color: colors[k], trim: steel ? P.whitewash : undefined });
  });
  const wait: V[] = [[-0.26, 33], [-0.15, 33.4], [-0.05, 32.4], [0.06, 33.3], [0.14, 32.5], [0.27, 33.2]].map(([a, r]) => at(a!, r!, 0.24));
  if (crowded && !steel) for (const [i, a] of range(12, -0.33, 0.33).entries()) wait.push(at(a, 32 + (i % 3) * 0.7, 0.24));
  people(b, [...wait, [-8.6, 0.06, 17], [2, 0.06, 13.2], [10.4, 0.06, 13]], steel ? [P.steelRoofBlue, P.whitewash, P.claddingRed, P.iron] : [P.khakiCanvas, P.whitewash, P.shutterBlueLevant, P.oakSilver]);
  if (!crowded) car(b, 'thirties', P.doorGreen, [9.5, 0.06, 16.2], Math.PI / 2);
  else car(b, steel ? 'modern' : 'sixties', steel ? P.white : P.shutterBlueLevant, [9.5, 0.06, 16.2], Math.PI / 2);
  if (crowded && !steel) {
    // the waiting shed of tin on the street side
    tinHut(b, [17.4, 0.06, 13.4], -Math.PI / 2, { roof: 'pitched', w: 3.6, d: 5.6, h: 2.5, color: P.tinSheet });
  }
  if (steel) {
    // a flat steel roof on thin columns over the whole of the bays
    const r0 = RI - 13.2, xs = [-0.36, -0.12, 0.12, 0.36];
    sector(b, r0, RI - 0.3, 5.0, 5.16, -0.4, 0.4, 8, P.steelRoofBlue);
    sector(b, r0 - 0.06, r0, 4.75, 5.18, -0.4, 0.4, 8, P.cladWhite);
    boxes(b, xs.flatMap((a) => [r0 + 0.8, RI - 0.6].map((r): Bx => { const v = at(a, r, 0); return [v[0], 0, v[2], 0.24, 5, 0.24]; })), P.steel);
    bars(b, xs.map((a): [V, V] => [at(a, r0 + 0.3, 4.85), at(a, RI - 0.4, 4.85)]), 0.12, P.steel);
    for (const a of [-0.2, 0.2]) b.light(at(a, RI - 6, 0.1) as unknown as Vec3, 6, 0xe0ecff);
    boxes(b, [-0.2, 0.2].map((a): Bx => { const v = at(a, RI - 6, 0); return [v[0], 4.85, v[2], 1.6, 0.09, 0.2]; }), P.windowLit, { under: true });
  }
}

export const busStation: BuildingDef = {
  id: 'bus-station',
  name: 'Bus station and garage',
  style: 'International Style in plastered concrete',
  date: 'c. 1938',
  summary:
    'By the 1930s tarred roads joined the towns of Palestine and the bus took passengers from the train. The companies of the Jewish towns were cooperatives, owned by the drivers themselves. Egged, formed in 1933 by joining four of them, grew to be the largest. Arab companies ran their own buses from the square of the old town. ' +
    'The building is as new as the bus: a thin roof of reinforced concrete curves over the platform on five round posts, and a white block with a rounded end holds a cafe and offices. The garage and its three wide doors are kept at the back.',
  materials: ['reinforced concrete', 'white cement plaster', 'steel windows', 'terrazzo', 'asbestos cement sheet', 'tarmac'],
  modelledOn: 'Generic, after the cafes, garages and bus stations built in the towns of the plain in the 1930s. No bus station of this form is recorded at Lydda or Ramle',
  influences: ['white-city'],
  revisions: [
    { year: 1950, note: 'The Jewish population of Israel about doubled between May 1948 and the end of 1951, and few people owned a car. A waiting shed of tin stands beside the canopy, and there are queues at every bay.' },
    { year: 1990, note: 'Longer city buses need more room. A steel roof has been put up over the bays, tube lamps hang beneath it, and the old canopy has turned grey.' },
  ],
  lookFor: [
    { label: 'Thin canopy', note: 'Steel bars inside the concrete let a slab as thick as a hand reach far beyond its posts. Stone could never do this.', at: [12, 4.4, 8.4] },
    { label: 'Rounded end', note: 'Curves like the bow of a ship were a fashion of the 1930s, and they suited a corner where vehicles turn.', at: [-7.4, 6.3, 10.4] },
    { label: 'Ribbon window', note: 'The posts stand inside, so the wall carries nothing and one long window can run round the bend.', at: [-13.5, 5.5, 14.4] },
    { label: 'Garage', note: 'The members of the cooperative repaired their buses here, behind doors that fold back so that a bus can drive straight in.', at: [0.5, 3.2, -9.9] },
    { label: 'Stair tower and clock', note: 'A tall strip of glass lights the stair, and the wall above it carries the clock where the whole street can see it.', at: [-19, 7, 14.6] },
  ],
  build,
};
