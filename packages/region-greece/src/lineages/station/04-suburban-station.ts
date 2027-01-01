import { P, bus, lamp, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Q, RAIL, SHADE, STANDARD, bars, benches, boxes, carBody, onWall, parked, people, quad, range, soup, track, wall, wheels, type Bx, type Rect, type Sect, type V } from './shared';

/*
 * Stands alone on 60 x 26 m, x -30 to 30, z -13 to 13, the forecourt at +Z. Two tracks run along X at z = -3.8 and -8,
 * a platform outside each. Two flights go down from the platforms toward the subway; the model shows only their tops,
 * so nothing is dug. Opened, the roof of the station house comes off.
 */
const E = 30, PY = RAIL + 0.55, T1 = -3.8, T2 = -8, A0 = -2.2, A1 = 1.7, B0 = -13, B1 = -9.6, W0 = 5, W1 = 9.5;

/** A platform with a well for the stairs, 1.5 m wide, at its outer side. */
function island(b: Builder, z0: number, z1: number, edge: 1 | -1): void {
  const zc = (z0 + z1) / 2, d = z1 - z0, zs = edge < 0 ? z1 - 0.25 - 0.75 : z0 + 0.25 + 0.75, face = P.concrete, top = P.paving;
  const rects: [number, number, number, number][] = [[-E, W0, z0, z1], [W1, E, z0, z1], [W0, W1, z0, zs - 0.75], [W0, W1, zs + 0.75, z1]];
  boxes(b, rects.map(([x0, x1, a, c]): Bx => [(x0 + x1) / 2, 0, (a + c) / 2, x1 - x0, PY, c - a]), top);
  const ez = edge < 0 ? z0 : z1;
  boxes(b, [[0, 0, ez + edge * 0.01, E * 2, PY - 0.12, 0.02]], face);
  boxes(b, [[0, PY - 0.12, ez - edge * 0.12, E * 2, 0.135, 0.3]], P.white, { under: true });
  boxes(b, [[0, PY, ez - edge * 0.85, E * 2, 0.012, 0.35]], 0xe0b63a);
  b.deck(E * 2, d, PY, { at: [0, 0, zc] });
  // the flight, falling toward +X
  boxes(b, range(6, 0, 5).map((i): Bx => [W0 + 0.2 + i * 0.4, 0, zs, 0.4, PY - 0.16 * (i + 1), 1.5]), P.concreteDark);
  b.box(W1 - W0 - 2.4, 0.03, 1.5, SHADE, { at: [(W0 + W1) / 2 + 1.2, 0, zs], ...Q });
  // the glass hood
  const h = 2.6, xc = (W0 + W1) / 2, L = W1 - W0 + 0.2, frame = P.cladGrey;
  b.box(L, h - 1.0, 0.05, P.glassBlue, { at: [xc, PY + 1, zs + 0.82], mat: 'glass', ...Q });
  b.box(L, h - 1.0, 0.05, P.glassBlue, { at: [xc, PY + 1, zs - 0.82], mat: 'glass', ...Q });
  boxes(b, [[xc, PY, zs + 0.82, L, 1, 0.1], [xc, PY, zs - 0.82, L, 1, 0.1], [W1 + 0.1, PY, zs, 0.1, h, 1.7], [xc - 0.2, PY + h, zs, L + 0.7, 0.14, 2.1]], P.cladWhite, { under: true });
  boxes(b, range(4, W0, W1).flatMap((x): Bx[] => [[x, PY + 1, zs + 0.82, 0.08, h - 1, 0.1], [x, PY + 1, zs - 0.82, 0.08, h - 1, 0.1]]), frame);
  b.collider(W1 - W0, 1.75, { at: [xc + 0.3, 0, zs] });
  // the lift
  b.box(2, 2.9, 1.7, P.cladWhite, { at: [W1 + 2.4, PY, zs], ...Q });
  b.box(2.3, 0.12, 2, frame, { at: [W1 + 2.4, PY + 2.9, zs], ...Q });
  onWall(b, [[0, PY, 1, 2.1]], P.steel, [W1 + 3.4, 0, zs], '+x', 0.02);
  boxes(b, [[W1 + 3.45, PY + 2.3, zs, 0.08, 0.36, 0.36]], 0x2f5f9a);
  b.collider(2, 1.7, { at: [W1 + 2.4, 0, zs] });
}

/** The canopy: ribbed sheet rising toward the rails, on a row of round concrete columns. */
function canopy(b: Builder, zIn: number, zOut: number, x0: number, x1: number): void {
  const yo = PY + 4, yi = PY + 3.2, zc = (zIn + zOut) / 2, o: number[] = [], u: number[] = [], face = (l: number[], a: V, c: V, d: V, e: V) => (zOut > zIn ? quad(l, a, c, d, e) : quad(l, e, d, c, a));
  face(o, [x0, yo + 0.1, zOut], [x1, yo + 0.1, zOut], [x1, yi + 0.1, zIn], [x0, yi + 0.1, zIn]);
  face(u, [x0, yi, zIn], [x1, yi, zIn], [x1, yo, zOut], [x0, yo, zOut]);
  soup(b, o, P.cladGrey);
  soup(b, u, P.cladWhite);
  const xs = range(7, x0 + 2.4, x1 - 2.4), ym = (yo + yi) / 2;
  bars(b, range(28, x0 + 0.1, x1 - 0.1).map((x): [V, V] => [[x, yi - 0.03, zIn], [x, yo - 0.03, zOut]]), 0.05, tint(P.cladGrey, 0.03));
  boxes(b, [[(x0 + x1) / 2, yo - 0.12, zOut, x1 - x0, 0.26, 0.1], [(x0 + x1) / 2, yi - 0.12, zIn, x1 - x0, 0.26, 0.1], [(x0 + x1) / 2, ym - 0.34, zc, x1 - x0, 0.26, 0.2]], P.steel, { under: true });
  for (const x of xs) {
    b.cyl(0.24, ym - 0.3 - PY, P.concrete, { at: [x, PY, zc], segs: 10, ...Q });
    b.collider(0.5, 0.5, { at: [x, 0, zc] });
  }
  boxes(b, [[(x0 + x1) / 2, yo - 0.24, zOut + (zIn - zOut) * 0.12, x1 - x0 - 1, 0.09, 0.12]], P.windowLit, { under: true });
}

/** Two cars with a sloping nose at each end, 50 m in all. */
function train(b: Builder, z: number, nose: number, band: number, door: number, electric: boolean): void {
  const y = RAIL + 0.42, w = 1.45, L = 24.6, white = P.cladWhite, dark = 0x222830;
  for (const s of [1, -1] as const) b.group({ at: [s * 0.25, 0, z], rotY: s > 0 ? 0 : Math.PI }, () => {
    const at = (x: number, k: number, top: number): Sect => [x, w * k, y, y + 1.5, y + 2.65, y + top];
    const secs = [at(0, 1, 3.35), at(L - 3.1, 1, 3.35), at(L - 2.2, 0.98, 3.25), at(L - 1.0, 0.93, 2.75), [L - 0.25, w * 0.84, y, y + 1.2, y + 1.6, y + 1.72], [L, w * 0.76, y + 0.15, y + 0.7, y + 0.95, y + 1.05]] as Sect[];
    carBody(b, secs, (i) => (i === 0 ? [white, white, band] : i === 1 ? [nose, nose, band] : i < 4 ? [nose, i === 3 ? dark : nose, dark] : [nose, nose, nose]));
    for (const f of ['+z', '-z'] as const) {
      const k = f === '+z' ? 1 : -1;
      onWall(b, [2.2, 7.4, 9.4, 14.6, 16.6].map((u): Rect => [u * k, y + 1.25, 1.75, 1.05]), P.windowDark, [0, 0, k * w], f, 0.02);
      onWall(b, [4.8, 12, 19].map((u): Rect => [u * k, y + 0.1, 1.5, 2.4]), door, [0, 0, k * w], f, 0.02);
      onWall(b, [4.8, 12, 19].flatMap((u): Rect[] => [[(u - 0.36) * k, y + 1.1, 0.5, 1.1], [(u + 0.36) * k, y + 1.1, 0.5, 1.1]]), dark, [0, 0, k * w], f, 0.035);
    }
    boxes(b, [-0.85, 0.85].map((d): Bx => [L - 0.12, y + 0.68, d, 0.26, 0.16, 0.3]), P.windowLit, { under: true });
    b.box(L - 3, 0.4, 2, P.black, { at: [L / 2 - 1, RAIL + 0.1, 0], ...Q });
    wheels(b, [1.4, 3.6, L - 6.6, L - 4.2], 0.42, STANDARD / 2, P.black, 8);
    boxes(b, [[8, y + 3.3, 0, 6, 0.32, 1.7], [15.6, y + 3.3, 0, 3.4, 0.28, 1.6]], P.cladGrey);
    if (electric && s > 0) bars(b, [[[3.6, y + 3.35, 0], [2.4, y + 4.1, 0]], [[2.4, y + 4.1, 0], [3.6, RAIL + 5.44, 0]], [[3.6, RAIL + 5.46, -0.75], [3.6, RAIL + 5.46, 0.75]]], 0.05, P.iron);
  });
  b.box(0.6, 2.7, 2.3, 0x33383d, { at: [0, y + 0.1, z], ...Q });
}

/** Masts outside the platforms, arms over the tracks, a contact wire at 5.5 m and the cable that carries it. */
function wires(b: Builder): void {
  const xs = [-26, 1.2, 26], line: [V, V][] = [], arm: [V, V][] = [];
  const masts: readonly (readonly [number, number])[] = [[A1 + 0.35, T1], [B0 - 0.05, T2]];
  for (const [zm, zt] of masts) {
    boxes(b, xs.map((x): Bx => [x, 0, zm, 0.26, RAIL + 7.6, 0.26]), P.steel);
    for (const x of xs) {
      arm.push([[x, RAIL + 7.3, zm], [x, RAIL + 6.7, zt]], [[x, RAIL + 5.9, zm], [x, RAIL + 6.7, zt]], [[x, RAIL + 6.7, zt], [x, RAIL + 5.5, zt]]);
      b.collider(0.3, 0.3, { at: [x, 0, zm] });
    }
    line.push([[-E, RAIL + 5.5, zt], [E, RAIL + 5.5, zt]]);
    const hang = (x: number) => { const u = x < 1.2 ? Math.abs(x + 26) / 27.2 : Math.abs(26 - x) / 24.8; return RAIL + 6.7 - 3 * u * (1 - u); }, pts = range(21, -E, E);
    for (let i = 0; i < 20; i++) line.push([[pts[i], hang(pts[i]), zt], [pts[i + 1], hang(pts[i + 1]), zt]]);
    for (const x of pts.filter((_, i) => i % 2)) line.push([[x, hang(x), zt], [x, RAIL + 5.5, zt]]);
  }
  bars(b, arm, 0.06, P.steel);
  bars(b, line, 0.025, P.iron);
}

export const suburbanStation: BuildingDef = {
  id: 'suburban-station',
  name: 'Suburban railway station',
  style: 'Contemporary infrastructure',
  date: '2005',
  summary:
    'The suburban line from Athens reached a new station beside the motorway, near the village of Examilia, on 27 September 2005. It lies nearly 3 km from the middle of the town, so most people come by car, bus or taxi. ' +
    'The rails follow a new and straighter route at the standard gauge of 1.435 metres, and the old metre-gauge station in the town closed to regular trains in 2007. ' +
    'Corinth was the end of the line until 9 July 2007, when trains ran on to Kiato. The first trains here were diesel. ' +
    'The real station is much larger: eight tracks and seven platforms, of which two platforms are in regular use, raised above the forecourt. The model shows only two tracks and two platforms, close to the ground.',
  materials: ['reinforced concrete', 'steel', 'ribbed steel sheet', 'glass', 'concrete paving', 'asphalt'],
  modelledOn: 'Corinth station of the Athens suburban railway, 2005, after photographs, much shortened. The station house is simplified, and the arrangement of its rooms and the colours of the diesel train of 2005 are assumed',
  lookFor: [
    { label: 'Subway', note: 'Stairs and a lift lead down from each platform to a passage under the tracks. In the real one, copies of ancient objects found during the building work are on show.', at: [7.2, 3.9, 0.7] },
    { label: 'Canopy', note: 'Ribbed steel sheet on round concrete columns. It rises toward the rails, so rain runs away from the train doors.', at: [-10, 5, -2.1] },
    { label: 'Standard gauge', note: 'These rails are nearly half a metre further apart than those of the old station in the town. Trains can run through to the main lines of Greece.', at: [-27, 0.6, -3.8] },
    { label: 'Yellow strip', note: 'Raised studs in the paving tell a blind traveller, through the feet or a stick, where the edge is.', at: [16, 1.1, -1.4] },
    { label: 'Car park', note: 'A station beside a motorway is built for people who arrive by car.', at: [20, 1.4, 10.4] },
  ],
  influences: ['eu-roads'],
  revisions: [{ year: 2010, note: 'Overhead wires at 25,000 volts were switched on at about the end of 2010, and electric trains took over from the diesels.' }],
  build(b) {
    const open = b.cutaway, live = b.since(2010);
    // ---- forecourt, trees and lamps
    b.box(E * 2, 0.06, 13 - A1, P.asphalt, { at: [0, 0, (13 + A1) / 2], ...Q });
    for (const x of [-25, -20.5, 25.5]) b.tree(4.2, { at: [x, 0, 4.6], kind: 'round' });
    for (const x of [-16.6, 17]) lamp(b, 'modern', [x, 0, 7.6], 0);
    bus(b, [-7.6, 0.06, 11], Math.PI / 2, { modern: true, color: 0xe4e4df, trim: 0x3f7d9a });
    b.collider(12, 2.5, { at: [-7.6, 0, 11] });

    // ---- the bed and the two tracks
    const bed = mix(P.gravel, P.fieldStone, 0.4);
    boxes(b, [[0, 0, (A0 + B1) / 2, E * 2, 0.17, A0 - B1]], bed);
    for (const z of [T1, T2]) track(b, [[-E, z], [E, z]], STANDARD, { sleeper: P.concrete, rail: P.steel, bed, half: 1.35, pitch: 0.95 });
    island(b, A0, A1, -1);
    island(b, B0, B1, 1);
    canopy(b, A1 - 0.1, A0 + 0.1, -21, 21);
    canopy(b, B0 + 0.1, B1 - 0.1, -21, 21);
    // a fence behind the far platform
    boxes(b, [[0, PY, B0 + 0.06, E * 2, 0.9, 0.05]], P.cladGrey);
    boxes(b, [[0, PY + 0.9, B0 + 0.06, E * 2, 0.07, 0.1]], P.steel);
    b.collider(E * 2, 0.12, { at: [0, 0, B0 + 0.06] });

    // ---- the terrace with the station house: tickets, café, toilets
    const x0 = -14, x1 = 0, z0 = A1 + 0.35, z1 = 6.6, H = 3.3, T = 0.24, white = P.whiteRender;
    b.box(26, PY - 0.02, 5.9, P.paving, { at: [-1, 0, A1 + 2.95], ...Q });
    b.deck(26, 5.9, PY, { at: [-1, 0, A1 + 2.95] });
    b.stairs(8, PY, 1.8, 6, P.concrete, { at: [5.5, 0, A1 + 5.9 + 0.9] });
    const ramp: number[] = [], rx0 = 12, rx1 = 23.5, rz0 = 4.8, rz1 = 6.8;
    quad(ramp, [rx0, PY, rz1], [rx1, 0.06, rz1], [rx1, 0.06, rz0], [rx0, PY, rz0]);
    ramp.push(rx0, 0, rz1, rx1, 0, rz1, rx0, PY, rz1, rx1, 0, rz0, rx0, 0, rz0, rx0, PY, rz0);
    soup(b, ramp, P.concrete);
    range(6, 0, 5).forEach((i) => b.deck((rx1 - rx0) / 6, rz1 - rz0, PY * (1 - (i + 0.5) / 6), { at: [rx0 + ((i + 0.5) * (rx1 - rx0)) / 6, 0, (rz0 + rz1) / 2] }));
    const rail: [V, V][] = [[[rx0, PY + 0.95, rz1], [rx1, 1, rz1]], [[rx0, PY + 0.95, rz0], [rx1, 1, rz0]], [[9.6, PY + 0.95, 7.5], [rx0, PY + 0.95, 7.5]], [[-14, PY + 0.95, 7.5], [1.4, PY + 0.95, 7.5]]];
    for (const t of range(6, 0, 1)) for (const z of [rz0, rz1]) rail.push([[rx0 + (rx1 - rx0) * t, PY * (1 - t), z], [rx0 + (rx1 - rx0) * t, PY * (1 - t) + 0.95 + 0.05 * t, z]]);
    for (const x of [...range(7, -14, 1.4), 9.6, rx0]) rail.push([[x, PY, 7.5], [x, PY + 0.95, 7.5]]);
    bars(b, rail, 0.03, P.steel);
    // walls
    const glass = P.windowDark;
    wall(b, [x0, z1 - T / 2], [x1, z1 - T / 2], PY, H, T, white, [{ u: 2.2, y: 0.5, w: 3, h: 2.2, fill: glass }, { u: 5.6, w: 1.7, h: 2.5 }, { u: 9, w: 1.7, h: 2.5 }, { u: 12.2, y: 0.5, w: 2.4, h: 2.2, fill: glass }]);
    wall(b, [x1, z0 + T / 2], [x0, z0 + T / 2], PY, H, T, white, [{ u: 1.6, y: 2, w: 1.6, h: 0.6, fill: glass }, { u: 5, w: 1.7, h: 2.5 }, { u: 9.6, y: 0.9, w: 2.2, h: 1.6, fill: glass }]);
    wall(b, [x0 + T / 2, z0], [x0 + T / 2, z1], PY, H, T, white, [{ u: 2.2, y: 0.5, w: 2.8, h: 2.2, fill: glass }]);
    wall(b, [x1 - T / 2, z1], [x1 - T / 2, z0], PY, H, T, white, [{ u: 1.3, w: 0.9, h: 2.1, fill: P.steel }, { u: 3.3, w: 0.9, h: 2.1, fill: P.steel }]);
    for (const x of [-10, -3.4]) wall(b, [x, z0 + T], [x, z1 - T], PY, H - 0.2, 0.14, white, x < -5 ? [{ u: 2.2, w: 1.6, h: 2.4 }] : []);
    boxes(b, [[-7, PY, (z0 + z1) / 2, x1 - x0 - 0.4, 0.02, z1 - z0 - 0.4]], P.terrazzo);
    boxes(b, [[-4, PY, 3.4, 0.7, 1.1, 2.2], [-12.2, PY, 2.9, 2.6, 1.1, 0.6]], P.cladBlue);
    boxes(b, [[-8.6, PY, 2.6, 0.7, 1.6, 0.5], [-7.7, PY, 2.6, 0.7, 1.6, 0.5]], 0xe0b63a);
    b.loose(() => { for (const [x, z] of [[-12.6, 5.2], [-11.1, 4.7]] as const) { b.cyl(0.36, 0.05, P.white, { at: [x, PY + 0.7, z], segs: 8, ...Q }); b.cyl(0.05, 0.7, P.steel, { at: [x, PY, z], segs: 5, ...Q }); } });
    boxes(b, [[-1.7, PY, 4.3, 3.2, 2.2, 0.08]], P.cladGrey);
    boxes(b, [[-7, PY + H - 0.42, z1 + 0.06, 8, 0.5, 0.1]], 0x2f5f9a, { under: true });

    // ---- on the platforms and in the car park
    benches(b, [-17, -8, 1.2, 17.5].map((x): V => [x, PY, 0.9]), P.steel, 1.8);
    benches(b, [-14, -4, 17.5].map((x): V => [x, PY, -12.2]), P.steel, 1.8);
    people(b, [[-12.6, PY, -0.8], [-4.4, PY, -0.6], [-3.7, PY, -0.9], [13.6, PY, -0.9], [-9, PY, -11], [3.4, PY, -11.2], [4.8, PY, 5.6], [-7.2, PY, 4.4], [2, 0.06, 9]], [0x35506b, P.linenSail, 0x2d3440, 0x8a4a4a, 0x59705e]);
    boxes(b, range(9, 6.6, 28.6).map((x): Bx => [x, 0.06, 10.8, 0.1, 0.012, 4.4]), P.white);
    parked(b, [[8, 10.8, 1], [10.7, 10.7, -1], [13.5, 10.8, 1], [19, 10.8, 1], [21.7, 10.7, 1], [24.5, 10.8, -1], [-17, 10.6, 1], [-22, 10.8, 1], [-24.8, 10.7, -1], [-27.6, 10.8, 1]], 0.06);
    for (const x of [-14, 0, 14]) { b.light([x, PY, -0.6], 6, 0xe8f0ff); b.light([x, PY, -11.2], 6, 0xe8f0ff); }

    // ---- the roof of the house
    if (!open) {
      boxes(b, [[-7, PY + H, (z0 + z1) / 2 + 0.6, x1 - x0 + 0.8, 0.3, z1 - z0 + 1.4]], P.cladWhite, { under: true });
      boxes(b, [[-10.5, PY + H + 0.3, 3.8, 1.8, 0.8, 1.2], [-3, PY + H + 0.3, 3.8, 1.2, 0.6, 1.2]], P.cladGrey);
    }
    // ---- trains, and from 2010 the wires
    if (live) wires(b);
    b.loose(() => {
      if (live) train(b, T1, 0x4a4468, 0x5b5480, 0xe0b63a, true);
      else train(b, T1, 0x3c6c9c, P.cladGrey, 0x3c6c9c, false);
    });
  },
};
