import { P, bus, kafeneioSet, lamp, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Q, SHADE, bars, benches, boxes, onWall, people, quad, range, soup, wall, type Bx, type Rect, type V } from './shared';

/*
 * 30 x 20 m: a low block across the back, x -15 to 15, z -10 to -4, and six thin vaults of 5 m in front of it over the
 * platform and the noses of the buses. The street is at +Z. Opened, the roof of the block and the two right-hand vaults
 * come off.
 */
const X = 15, ZB = -10, ZF = -4, H = 3.5, SPAN = 5, SPRING = 4.1, RISE = 1.05, V0 = -4.3, V1 = 6.4, KERB = 0.22, POST = 1.4;

/** Thin barrel shells side by side, each curved over X and running along Z. */
function shells(b: Builder, from: number, to: number, color: number): void {
  const n = 8, t = 0.11, top: number[] = [], under: number[] = [], R = (RISE * RISE + (SPAN / 2) ** 2) / (2 * RISE), a0 = Math.asin(SPAN / 2 / R);
  for (let i = from; i < to; i++) {
    const xc = -X + SPAN * (i + 0.5), p = range(n + 1, -a0, a0).map((a): [number, number] => [xc + Math.sin(a) * R, SPRING + RISE - R + Math.cos(a) * R]);
    for (let k = 0; k < n; k++) {
      const [[xa, ya], [xb, yb]] = [p[k], p[k + 1]];
      quad(top, [xa, ya + t, V1], [xb, yb + t, V1], [xb, yb + t, V0], [xa, ya + t, V0]);
      quad(under, [xa, ya, V0], [xb, yb, V0], [xb, yb, V1], [xa, ya, V1]);
      quad(top, [xa, ya, V1], [xb, yb, V1], [xb, yb + t, V1], [xa, ya + t, V1]);
      quad(top, [xb, yb, V0], [xa, ya, V0], [xa, ya + t, V0], [xb, yb + t, V0]);
    }
  }
  soup(b, top, color);
  soup(b, under, tint(color, 0.05));
}

export const busStation: BuildingDef = {
  id: 'bus-station',
  name: 'Bus station',
  style: 'Post-war concrete',
  date: '1958',
  summary:
    'A law of 1952 grouped the bus owners of each prefecture into a joint fund for fares, the KTEL. Early buses had each been a business of their own. The owners still owned the buses, and the fund ran the services. There were 104 funds, 59 for travel between towns and 45 inside them. ' +
    'From the 1950s the bus, not the train, tied most villages to the town and its market. ' +
    'No record of an early bus station at Corinth was found for this model. The building is a type: it shows what such a place needed, in the concrete of its time.',
  materials: ['reinforced concrete', 'rendered brick', 'steel windows', 'terrazzo', 'asphalt'],
  modelledOn: 'No single building. The canopy of thin vaults is assumed from roofs of this kind built in many countries in the 1950s, and the plan and the colours of the buses are assumed too',
  lookFor: [
    { label: 'Thin vaults', note: 'A concrete shell about 10 cm thick covers five metres because it is curved. A flat slab of that span would have to be thicker, with more steel.', at: [-7.5, 5.3, 6.4] },
    { label: 'Buses in bays', note: 'Each bus stands with its nose to the platform, one bay for each road out of town.', at: [-7.5, 2.2, 4.4] },
    { label: 'Coffee bar', note: 'The first bus might leave at dawn and the last come in after dark. Tables stand where the bays can be watched.', at: [11, 2.6, -3.8] },
    { label: 'Waiting room', note: 'Benches, a ticket window and a parcels counter behind one long wall of steel windows.', at: [-2.5, 2.4, -3.9] },
    { label: 'Kiosk', note: 'A booth hung with papers, cigarettes and matches. For decades the state gave the licences to people disabled in war and to the families of war victims.', at: [18.4, 2.6, 7.4] },
  ],
  influences: ['marshall-aid'],
  revisions: [{ year: 1980, note: 'Longer coaches, with the engine inside the body and flat fronts, had replaced the buses with bonnets. The year is approximate.' }],
  build(b) {
    const open = b.cutaway, later = b.since(1980), white = P.whiteRender, conc = P.concreteWhite, blue = 0x4d7f93;
    // ---- the things that stand round about
    for (const [x, z, h] of [[-19.4, -8.5, 6.6], [19.6, -9, 6]] as const) b.tree(h, { at: [x, 0, z], kind: 'pine' });
    for (const x of [-18.4, 18.4]) lamp(b, 'modern', [x, 0, 11.6], 0);
    b.box(43.4, 0.06, 27.4, mix(P.asphalt, P.gravel, 0.2), { at: [0, 0, 0], ...Q });
    boxes(b, [[0, 0.06, 13.55, 24, 0.12, 0.35]], P.paving);
    boxes(b, range(7, -X, X).map((x): Bx => [x, 0.06, 5.6, 0.12, 0.012, 9.4]), P.white);

    // ---- platform
    b.box(X * 2 + 1.4, KERB, 5.4, P.paving, { at: [0, 0, ZF + 2.3], ...Q });
    b.deck(X * 2 + 1.4, 5.4, KERB, { at: [0, 0, ZF + 2.3] });
    boxes(b, [[0, KERB - 0.05, 0.92, X * 2 + 1.4, 0.07, 0.3]], P.concrete);

    // ---- the block: office and parcels at the left, waiting room, coffee bar at the right
    const y = KERB, T = 0.25;
    b.box(X * 2, y + 0.02, ZF - ZB, P.terrazzo, { at: [0, 0, (ZB + ZF) / 2], ...Q });
    b.deck(X * 2, ZF - ZB, y + 0.02, { at: [0, 0, (ZB + ZF) / 2] });
    const high = (u: number, w = 1.8) => ({ u, y: 2.1, w, h: 0.8, fill: P.windowDark });
    wall(b, [X, ZB + T / 2], [-X, ZB + T / 2], y, H, T, white, [high(3), high(6.4), { u: 9, w: 0.9, h: 2.1, fill: blue }, high(13), high(17), high(21), high(25.5), { u: 28.4, w: 0.9, h: 2.1, fill: blue }]);
    wall(b, [-X + T / 2, ZB], [-X + T / 2, ZF], y, H, T, white, [high(3, 2.4)]);
    wall(b, [X - T / 2, ZF], [X - T / 2, ZB], y, H, T, white, [{ u: 2, y: 0.9, w: 2.6, h: 1.9, fill: P.windowDark }]);
    // the front: glass between slim posts; two doors; the coffee bar open to the platform
    wall(b, [-X, ZF - T / 2], [-9, ZF - T / 2], y, H, T, blue, [{ u: 1.7, w: 1, h: 2.2, fill: P.oakDark }, { u: 4, y: 1, w: 1.8, h: 1.1, fill: P.windowDark }]);
    wall(b, [-9, ZF - T / 2], [5, ZF - T / 2], y, H, T, white, [...[1.6, 4.4, 9.6, 12.4].map((u) => ({ u, y: 0.75, w: 2.5, h: 2.2, fill: P.windowDark })), { u: 7, w: 1.9, h: 2.95 }]);
    wall(b, [5, ZF - T / 2], [X, ZF - T / 2], y, H, T, white, [{ u: 5.2, w: 8, h: 2.75 }]);
    boxes(b, [-7.4, -4.6, 0.6, 3.4].flatMap((x): Bx[] => [[x, y + 0.75, ZF + 0.02, 0.06, 2.2, 0.08], [x, y + 2.2, ZF + 0.02, 2.5, 0.06, 0.08]]), P.steel);
    for (const x of [-9, 5]) wall(b, [x, ZB + T], [x, ZF - T], y, H - 0.2, 0.16, white, [{ u: 4.4, w: 1, h: 2.2 }]);
    b.loose(() => {
      boxes(b, [[-9.35, y, -7.7, 0.5, 1.05, 3], [-13.6, y + 0.72, -8.4, 1.6, 0.06, 0.8], [-13.6, y, -8.4, 1.3, 0.72, 0.6]], P.oak);
      boxes(b, range(4, -13.4, -10.4).map((x, i): Bx => [x, y, -5, 0.7, 0.45 + (i % 2) * 0.3, 0.5]), P.pine);
      benches(b, [-6.4, -2, 2.4].flatMap((x): V[] => [[x, y, -5.4], [x, y, -7.2], [x, y, -9.2]]), P.oak, 2.6);
    });
    // the bar: counter, shelves, coffee stove
    boxes(b, [[10, y, -8.1, 7, 1.05, 0.65]], blue);
    boxes(b, [[10, y + 1.05, -8.1, 7.2, 0.07, 0.8], [10, y + 1.3, -9.6, 7, 0.06, 0.35], [10, y + 1.8, -9.6, 7, 0.06, 0.35]], P.marble);
    b.loose(() => { boxes(b, range(12, 6.8, 13.2).flatMap((x, i): Bx[] => [[x, y + 1.36, -9.6, 0.12, 0.3, 0.12], ...(i % 2 ? [[x, y + 1.86, -9.6, 0.14, 0.24, 0.14] as Bx] : [])]), 0x5d7a52); });
    b.box(0.8, 0.35, 0.45, P.steel, { at: [12.4, y + 1.12, -8.1], ...Q });
    b.loose(() => {
      kafeneioSet(b, [7.4, y, -5.9], 0.3, { chairs: 2, square: true, top: P.marble, seed: 2 });
      kafeneioSet(b, [12.4, y, -5.8], 1.2, { chairs: 2, square: true, top: P.marble, seed: 3 });
      for (const [x, r, s] of [[8.4, 0.5, 4], [12.2, 0.2, 6]] as const) kafeneioSet(b, [x, y, -2.4], r, { chairs: 2, square: true, top: P.marble, seed: s });
    });

    // ---- posts of the canopy, wider at the top, and the edge beams between the vaults
    for (const x of range(7, -X, X)) {
      b.extrude([[-0.16, 0], [0.16, 0], [0.42, SPRING], [-0.42, SPRING]], 0.34, conc, { at: [x, 0, POST], ...Q });
      b.collider(0.4, 0.4, { at: [x, 0, POST] });
    }
    boxes(b, range(7, -X, X).map((x): Bx => [x, SPRING - 0.06, (V0 + V1) / 2, 0.42, 0.24, V1 - V0]), conc, { under: true });
    bars(b, [[[-X, SPRING + 0.1, V1 - 0.2], [X, SPRING + 0.1, V1 - 0.2]], [[-X, SPRING + 0.1, 0.9], [X, SPRING + 0.1, 0.9]]], 0.03, P.steel);
    // lamps and blank boards, one to a bay
    const mids = range(6, -X + SPAN / 2, X - SPAN / 2);
    boxes(b, mids.map((x): Bx => [x, SPRING - 0.35, 0.9, 1.3, 0.42, 0.08]), blue, { under: true });
    boxes(b, mids.map((x): Bx => [x, SPRING - 0.02, -1.6, 1.2, 0.08, 0.16]), P.windowLit, { under: true });
    bars(b, mids.map((x): [V, V] => [[x, SPRING + 0.06, -1.6], [x, SPRING + RISE, -1.6]]), 0.02, P.steel);
    for (const x of [-10, 0, 10]) b.light([x, y, -1.6], 6, 0xffe0b0);
    b.loose(() => { benches(b, [-12.5, -7, 1.5].map((x): V => [x, y, -3.3]), P.oak, 1.9); });
    people(b, [[-11, y, -1.4], [-6.2, y, -0.6], [-5.5, y, -0.9], [2.6, y, -1.9], [-0.6, y, -6.3], [9.6, y, -9], [14.2, 0.06, 9.8]], [0x5b4a3e, P.linenSail, 0x2d3440, 0x7a4a44, 0x4f6a72]);
    b.loose(() => { boxes(b, [[-10.2, y, -1.5, 0.7, 0.5, 0.4], [3.4, y, -1.9, 0.6, 0.45, 0.4], [3.4, y + 0.45, -1.9, 0.4, 0.25, 0.3]], P.cedar); });

    // ---- the kiosk in the corner by the street
    const kx = 18.4, kz = 6.6;
    b.box(1.9, 1.05, 1.6, 0xc9a24a, { at: [kx, 0.06, kz], ...Q });
    boxes(b, range(4, 0, 3).map((i): Bx => [kx + (i % 2 ? 0.88 : -0.88), 1.1, kz + (i < 2 ? 0.72 : -0.72), 0.1, 1.2, 0.1]), 0xc9a24a);
    b.box(1.6, 1.15, 1.2, SHADE, { at: [kx, 1.1, kz], ...Q });
    boxes(b, [[kx, 2.3, kz, 2.9, 0.12, 2.5], [kx, 2.42, kz, 2.1, 0.45, 1.7]], 0xc9a24a, { under: true });
    b.loose(() => {
      onWall(b, range(5, -0.72, 0.72).flatMap((u): Rect[] => [[u, 1.2, 0.26, 0.36], [u, 1.62, 0.26, 0.3]]), P.cream, [kx, 0, kz + 0.62], '+z', 0.03);
      onWall(b, range(3, -0.5, 0.5).map((u): Rect => [u, 0.35, 0.36, 0.5]), P.white, [kx, 0, kz + 0.8], '+z', 0.03);
    });
    b.collider(1.9, 1.6, { at: [kx, 0, kz] });
    b.loose(() => { b.awning(2.6, 0.9, P.awningCanvas, { at: [kx, 2.32, kz + 1.25], stripe: P.white, valance: 0.15 }); });

    // ---- roofs
    shells(b, 0, 4, conc);
    if (!open) {
      shells(b, 4, 6, conc);
      boxes(b, [[0, y + H, (ZB + ZF) / 2 - 0.1, X * 2 + 0.7, 0.24, ZF - ZB + 0.5]], conc, { under: true });
      boxes(b, [[-3, y + H + 0.24, -8, 1.6, 0.9, 1.6]], white);
    }

    // ---- the buses
    const paint = [[0x6b8fa0, P.cream], [0x7f9a6a, P.cream], [0x6b8fa0, P.cream], [0xb0683f, P.cream]] as const, bays = [0, 1, 3, 4];
    bays.forEach((n, i) => {
      const L = later ? 12 : 8.6, x = mids[n], z = 1.35 + L / 2;
      bus(b, [x, 0.06, z], Math.PI, { modern: later, color: later ? [0xd9d6c8, 0x5f8fa8, 0xd9d6c8, 0xd9d6c8][i] : paint[i][0], trim: later ? 0x3f7d9a : paint[i][1] });
      b.collider(2.4, L, { at: [x, 0, z] });
    });
  },
};
