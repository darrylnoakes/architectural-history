import { P, datePalm, lamp, mix, satelliteDish, tint, utilityPole, type Builder, type BuildingDef } from '@ah/kit';
import { Q, SHADE, TUBE, acUnit, awning, basket, boxes, flats, floors, hangings, leaves, mesh, person, pierced, poles, strokes, tank, turn, type Box6, type Hole } from './shared';

/*
 * Visitors leave their coach at the front (+z), walk up the aisle along Z between two rows of seven
 * booths, and come at the back (-z) to the barrier: beyond it lies the way to the temple.
 */
const A = 4, D = 4.6, XB = A + D, PITCH = 3.2, Z1 = 7.6;
const BZ = [0, 1, 2, 3, 4, 5, 6].map((i) => Z1 - PITCH * (i + 0.5));
const Z0 = Z1 - PITCH * 7, H = 3.7;

/** A motor coach 11.5 m long, its nose towards local +z. */
function coach(b: Builder, x: number, z: number, rotY: number, body: number, line: number): void {
  b.collider(2.5, 11.4, { at: [x, 0, z], rotY });
  return b.loose(() => {
    b.group({ at: [x, 0, z], rotY }, () => {
      boxes(b, [[-1.25, 1.25, 0.45, 1.75, -5.7, 5.7], [-1.22, 1.22, 2.75, 3.2, -5.6, 5.45], [-0.9, 0.9, 3.2, 3.42, -3.6, 1.0]], body);
      boxes(b, [[-1.2, 1.2, 1.75, 2.75, -5.6, 5.55]], P.glassDark);
      boxes(b, [-1, 1].map((s): Box6 => [s * 1.25 - 0.02, s * 1.25 + 0.02, 0.95, 1.35, -5.6, 5.6]), line);
      boxes(b, [-1, 1].flatMap((s): Box6[] => [-3.7, -1.8, 0.1, 2.0, 3.9].map((k): Box6 => [s * 1.21 - 0.03, s * 1.21 + 0.03, 1.75, 2.75, k - 0.05, k + 0.05])), body);
      for (const s of [-1, 1]) for (const k of [-3.4, 3.5]) b.cyl(0.48, 0.3, 0x1d1d1f, { at: [s * 1.12 + 0.15, 0.48, k], rot: [0, 0, Math.PI / 2], segs: 7, ...Q });
      flats(b, [[-0.85, 0.7, 0.35, 0.22], [0.85, 0.7, 0.35, 0.22]], P.white, [0, 0, 5.7], '+z', 0.02);
      flats(b, [[0, 1.85, 2.2, 0.85]], P.glass, [0, 0, 5.55], '+z', 0.02);
    });
  });
}

/** One booth, its front along local +z: a pointed arch in a painted screen before a concrete box. */
function booth(b: Builder, i: number, s: 1 | -1, cloth: boolean): void {
  const w = PITCH, k = (i * 2 + (s > 0 ? 0 : 3)) % 7;
  const sand = [0xd9bf92, 0xe3cda6, 0xd2b283, 0xdec59a][(i + (s > 0 ? 1 : 0)) % 4], h = H + (i % 3 === 1 ? 0.45 : 0);
  const hole: Hole = { x: 0, w: 2.35, h: 3.0, head: 'pointed' };
  pierced(b, -w / 2 + 0.01, w / 2 - 0.01, h + 0.5, 0.25, sand, [hole], [0, 0, 0.02], '+z', Q);
  const trim = [P.doorTurquoise, P.white, P.reliefRed][k % 3];
  // stepped teeth along the top, a stripe of paint, a board
  boxes(b, [-0.9, 0.9].map((x): Box6 => [x - 0.4, x + 0.4, h + 0.5, h + 0.8, -0.2, 0.0]), sand);
  flats(b, [[-1.38, 0.1, 0.1, 3.2], [1.38, 0.1, 0.1, 3.2]], trim, [0, 0, 0.02], '+z', 0.02);
  flats(b, [[0, 3.24, 2.6, 0.52]], [P.white, P.doorYellow, P.doorBlue, P.reliefGreen][k % 4], [0, 0, 0.02], '+z', 0.03);
  strokes(b, 2.1, 0.3, k % 4 < 2 ? P.reliefRed : P.white, [0, 3.36, 0.02], '+z', 'b' + i + s, { off: 0.05 });
  // the room behind
  const d = -2.7, p: number[] = [], a = w / 2 - 0.15;
  for (const x of [-a, a]) p.push(x, 0, -0.2, x, 0, d, x, 3.3, d, x, 0, -0.2, x, 3.3, d, x, 3.3, -0.2);
  p.push(-a, 0, d, a, 0, d, a, 3.3, d, -a, 0, d, a, 3.3, d, -a, 3.3, d);
  mesh(b, p, tint(SHADE, 0.14));
  floors(b, [[-a, a, d, 0]], 0.07, 0xb9a98c);
  const shelf = (ys: number[], cols: number[], hh: number, ww = 0.2) => { flats(b, ys.map((y): [number, number, number, number] => [0, y - 0.05, 2.7, 0.05]), P.cedarMast, [0, 0, d], '+z', 0.1); cols.forEach((c, q) => flats(b, ys.flatMap((y, j) => [0, 1, 2].map((m): [number, number, number, number] => [-1.15 + ((m * cols.length + q + j) % (cols.length * 3)) * (2.3 / (cols.length * 3 - 1)), y, ww, hh * (0.75 + ((q + j) % 3) * 0.13)])), c, [0, 0, d], '+z', 0.12)); };
  // a counter or cabinet before the front, from x0 to x1 and `out` metres into the aisle, placed in the building's frame
  const solid = (x0: number, x1: number, out: number) => b.collider(out, x1 - x0, { at: [s * (A - out / 2), 0, BZ[i] + (s * (x0 + x1)) / 2] });
  const table = (z = 0.55) => { boxes(b, [[-1.05, 1.05, 0.05, 0.78, z - 0.35, z + 0.35]], [P.reliefRed, P.egyptianBlue, 0x7a5a3c][k % 3]); solid(-1.05, 1.05, z + 0.35); };
  b.loose(() => {
    if (k === 0 || k === 5) { // scarves
      hangings(b, -1.1, 1.1, 2.35, -0.3, k ? [P.neonBlue, P.white, 0xc75c8a, P.doorYellow, P.doorTurquoise] : [P.reliefRed, P.doorYellow, P.doorTurquoise, 0x7a4a88, P.white], 1.5, P.iron);
      table(); boxes(b, [[-0.95, -0.35, 0.78, 0.95, 0.3, 0.8], [-0.25, 0.35, 0.78, 0.92, 0.3, 0.8], [0.4, 0.95, 0.78, 0.98, 0.3, 0.8]], k ? 0xc75c8a : P.doorTurquoise);
    } else if (k === 1 || k === 4) { // alabaster
      table();
      [0xf1e6cc, 0xe2cfa4, 0xf4ecd8].forEach((c, q) => { const x = -0.7 + q * 0.7; turn(b, x, 0.55, 0.78, 0.98, 0.08, 0.17, c, 5); turn(b, x, 0.55, 0.98, 1.24, 0.17, 0.08, c, 5); });
      shelf([0.9, 1.5, 2.1], [0xf1e6cc, 0xe2cfa4, k === 1 ? P.greyGranite : 0x6f8f6a], 0.42);
    } else if (k === 2) { // papyrus prints on boards
      const fr: [number, number, number, number][] = [[-0.95, 1.6, 0.6, 0.85], [0, 1.75, 0.8, 0.6], [0.95, 1.6, 0.6, 0.85], [-0.6, 0.6, 0.8, 0.6], [0.6, 0.55, 0.6, 0.85]];
      flats(b, fr, 0xe6cf95, [0, 0, d], '+z', 0.08);
      [P.reliefRed, P.egyptianBlue, P.reliefGreen].forEach((c, q) => flats(b, fr.map(([x, y, u, v]): [number, number, number, number] => [x + (q - 1) * u * 0.26, y + v * 0.15, u * 0.16, v * (0.45 + q * 0.1)]), c, [0, 0, d], '+z', 0.1));
      mesh(b, [-1.0, 0.1, 0.35, 0.0, 0.1, 0.35, 0.0, 1.4, 0.05, -1.0, 0.1, 0.35, 0.0, 1.4, 0.05, -1.0, 1.4, 0.05], 0xe6cf95);
      flats(b, [[-0.5, 0.5, 0.6, 0.6]], P.egyptianBlue, [0, 0, 0.3], '+z', 0.03);
    } else if (k === 3) { // little statues and pyramids
      table(); shelf([0.9, 1.5, 2.1], [P.greyGranite, P.egyptianBlue, P.khedivalOchre], 0.38, 0.13);
      [0, 1, 2].forEach((q) => b.cone(0.17, 0.25, [P.khedivalOchre, P.greyGranite, 0xe2cfa4][q], { at: [-0.7 + q * 0.4, 0.78, 0.6], segs: 4, rotY: Math.PI / 4, ...Q }));
      boxes(b, [[0.6, 0.72, 0.78, 1.25, 0.5, 0.62], [0.82, 0.94, 0.78, 1.15, 0.5, 0.62]], P.greyGranite);
    } else { // drinks and hats
      boxes(b, [[-1.35, -0.6, 0.05, 1.95, -0.1, 0.6]], P.reliefRed);
      flats(b, [[-0.975, 0.35, 0.6, 1.2]], TUBE, [0, 0, 0.6], '+z', 0.02, { glow: true });
      flats(b, [0.5, 0.85, 1.2].map((y): [number, number, number, number] => [-0.975, y, 0.5, 0.2]), P.reliefRed, [0, 0, 0.6], '+z', 0.035);
      shelf([0.9, 1.5, 2.1], [P.white, P.neonBlue, P.doorYellow], 0.3);
      boxes(b, [[-0.4, 1.05, 0.05, 0.9, 0.2, 0.6]], P.white);
      solid(-1.35, 1.05, 0.6);
      [0, 1].forEach((q) => b.cyl(0.2, 0.12, q % 2 ? P.linenSail : P.wheatRipe, { at: [-0.1 + q * 0.45, 0.9, 0.4], rTop: 0.1, segs: 6, ...Q }));
    }
  });
  b.box(1.3, 0.07, 0.1, cloth ? 0xfff1d6 : TUBE, { at: [0, 2.95, -0.9], glow: true, ...Q });
  if (i % 2 === (s > 0 ? 0 : 1)) person(b, [0.95, 0.07, 1.25], [P.linenSail, 0x6f8fae, 0x9a9488][k % 3], { head: k % 2 ? P.white : 0x2b2320 });
  if (!cloth && k % 3 === 0) awning(b, -w / 2 + 0.1, w / 2 - 0.1, 0.05, 3.2, 1.5, 2.75, [P.doorBlue, P.reliefRed][k % 2], { stripe: P.white, valance: 0.15 });
}

export const touristBazaar: BuildingDef = {
  id: 'tourist-bazaar',
  name: 'Tourist bazaar',
  style: 'Concrete vernacular with historical trim',
  date: 'about 1992; canopy 2018',
  summary:
    'Two rows of concrete booths between the coach park and the ticket gate, placed so that nobody can reach the temple, or leave it, without walking past every one. The booths are let by the town council. Pointed arches and sand-coloured paint borrow from the old market streets, though the walls are concrete frames filled with block. ' +
    'Dendera and other sites have a bazaar of this kind at their visitor centre. A good living depends on coaches: trade fell away after 58 visitors and four Egyptians were killed at Luxor in November 1997, and again after the revolution of 2011. ' +
    'Much that is sold is made elsewhere, but the alabaster is still turned across the river from Luxor.',
  materials: ['reinforced concrete', 'cement block', 'sand-coloured paint', 'steel and polyester cloth (2018)'],
  lookFor: [
    { label: 'Pointed-arch fronts', note: 'The arch is cut in a thin screen and holds up nothing. The shape says "old market" to people who have just got off a coach.', at: [-3.9, 2.9, 6.0] },
    { label: 'Alabaster', note: 'Vases of Egyptian alabaster, a banded calcite, hollowed by hand or on a lathe. Pharaonic workshops used the same stone.', at: [4.7, 1.3, 2.8] },
    { label: 'Ticket gate', note: 'A barrier, a kiosk and a policeman’s sunshade. Since 1997 visitors’ bags pass a check as well.', at: [0, 1.6, -16.4] },
    { label: 'Coach park', note: 'Coaches keep their engines running to cool the seats. At the busiest sites they came in a convoy, all within the same hour.', at: [-11.6, 3.4, 12.2] },
    { label: 'Unfinished tops', note: 'Reinforcing bars are left standing above the roof in case another floor is ever wanted.', at: [8.4, 4.8, -14.6] },
  ],
  modelledOn: 'Generic; the bazaars at the visitor entrances of Dendera and Edfu',
  revisions: [
    { year: 2018, note: 'By 2018 a wide canopy of steel and cloth shades the aisle, paid for as part of a new visitor entrance. Several booths are shut for want of trade.' },
  ],
  build(b) {
    const nu = b.since(2018);
    const block = 0xcdb48c, con = P.concrete;
    // ---- ground: asphalt for the coaches, paving in the aisle
    b.box(39.6, 0.05, 9.5, 0x6a6763, { at: [0, 0, 13.2], ...Q });
    b.sym((s) => b.box(10.8, 0.05, 2.7, 0x6a6763, { at: [s * 14.4, 0, 7.12], ...Q }));
    floors(b, Array.from({ length: 6 }, (_, i): [number, number, number, number] => [-17.66 + i * 4, -17.54 + i * 4, i > 2 ? 9.6 : 6.4, 17.4]), 0.056, P.white);
    b.box(A * 2 + 0.2, 0.06, 26.2, tint(P.cliffLimestone, nu ? 0.03 : -0.05), { at: [0, 0, -4.6], ...Q });
    floors(b, Array.from({ length: 13 }, (_, i): [number, number, number, number] => [-A, A, -17 + i * 2, -16.94 + i * 2]), 0.066, tint(P.cliffLimestone, -0.14));
    boxes(b, [[-9, -4.2, 0, 0.2, 8.3, 8.5], [4.2, 9, 0, 0.2, 8.3, 8.5], [-19.8, -9, 0, 0.2, 5.6, 5.8], [9, 19.8, 0, 0.2, 5.6, 5.8]], P.concreteWhite);

    // ---- the booths
    b.sym((s) => {
      BZ.forEach((z, i) => b.group({ at: [s * A, 0, z], rotY: (-s * Math.PI) / 2 }, () => {
        if (nu && (i * 3 + (s > 0 ? 1 : 0)) % 7 < 2) { // shut: a steel roller blind
          const sand = [0xd9bf92, 0xe3cda6, 0xd2b283][i % 3];
          boxes(b, [[-PITCH / 2 + 0.01, PITCH / 2 - 0.01, 0, H + 0.5, -0.23, 0.02]], sand);
          flats(b, [[0, 0.06, 2.4, 2.7]], P.tinRoof, [0, 0, 0.02], '+z', 0.03);
          flats(b, Array.from({ length: 6 }, (_, q): [number, number, number, number] => [0, 0.4 + q * 0.42, 2.4, 0.05]), tint(P.tinRoof, -0.1), [0, 0, 0.02], '+z', 0.045);
          return;
        }
        booth(b, i, s as 1 | -1, nu);
      }));
      const xa = Math.min(s * (A + 0.2), s * XB), xc = Math.max(s * (A + 0.2), s * XB), f = s > 0 ? '+x' : '-x';
      const xi = A + 2.75;
      boxes(b, [[Math.min(s * xi, s * XB), Math.max(s * xi, s * XB), 0, H, Z0, Z1], [xa, xc, 0, H, Z1 - 0.2, Z1], [xa, xc, 0, H, Z0, Z0 + 0.2], [xa, xc, H - 0.25, H, Z0, Z1]], block);
      // the concrete frame shows at the back and at the ends
      flats(b, [...Array.from({ length: 8 }, (_, i): [number, number, number, number] => [-11.05 + i * (22.1 / 7), 0, 0.28, H]), [0, H - 0.3, 22.4, 0.3]], con, [s * XB, 0, (Z0 + Z1) / 2], f, 0.03);
      for (const [z, g] of [[Z1, '+z'], [Z0, '-z']] as const) flats(b, [[-2.05, 0, 0.28, H], [2.05, 0, 0.28, H], [0, H - 0.3, 4.4, 0.3]], con, [s * (A + 2.35), 0, z], g, 0.03);
      BZ.forEach((z, i) => { if (i % 2 === 0) leaves(b, 0.9, 2.0, [P.doorBlue, P.doorGreen, P.rust][i % 3], [s * XB, 0.02, z + 0.7], f, 0.04); flats(b, [[0, 2.5, 0.7, 0.45]], SHADE, [s * XB, 0, z - 0.7], f, 0.03); });
      // bars left standing on the roof, tanks, dishes, clutter
      boxes(b, Array.from({ length: 8 }, (_, i) => i).filter((i) => i % 3 !== 1).flatMap((i): Box6[] => { const z = Z0 + 0.15 + i * (22.1 / 7), x = s * (XB - 0.18); return [-0.09, 0.09].map((u): Box6 => [x + u - 0.018, x + u + 0.018, H, H + 1.05 + (i % 2) * 0.2, z - 0.02, z + 0.02]); }), P.rust);
      tank(b, s * 7.4, H, s > 0 ? -2 : -9, s > 0 ? P.doorBlue : P.white);
      satelliteDish(b, [s * 7.0, H, s > 0 ? 4.4 : 1.2], Math.PI + s * 0.3, { r: 0.5 });
      boxes(b, [[s * 6.6 - 0.5, s * 6.6 + 0.5, H, H + 0.55, -6.4, -5.6], [s * 7.2 - 0.4, s * 7.2 + 0.4, H, H + 0.4, -12.6, -11.4]], P.palmLog);
      if (nu) { acUnit(b, [s * XB, 2.9, 3], f); acUnit(b, [s * XB, 2.9, -8.2], f); }
      b.collider(D, Z1 - Z0, { at: [(s * (A + XB)) / 2, 0, (Z0 + Z1) / 2] });
    });

    // ---- the ticket gate at the temple end
    boxes(b, [[-9.6, -3.2, 0, 1.1, -17.0, -16.75], [3.4, 9.6, 0, 1.1, -17.0, -16.75]], block);
    b.collider(6.4, 0.25, { at: [-6.4, 0, -16.875] }); b.collider(6.2, 0.25, { at: [6.5, 0, -16.875] });
    b.box(2.4, 2.7, 2.2, 0xe3cda6, { at: [-4.6, 0, -16.2] });
    b.collider(2.4, 2.2, { at: [-4.6, 0, -16.2] });
    b.box(3.0, 0.2, 2.8, con, { at: [-4.6, 2.7, -16.2], ...Q });
    flats(b, [[0, 1.05, 1.5, 1.0]], P.windowLit, [-3.4, 0, -16.2], '+x', 0.03); flats(b, [[0, 1.05, 0.05, 1.0], [0, 0.95, 1.8, 0.1]], P.concreteWhite, [-3.4, 0, -16.2], '+x', 0.05);
    flats(b, [[0, 1.2, 1.4, 0.8]], P.doorBlue, [-4.6, 0, -15.1], '+z', 0.03); strokes(b, 1.1, 0.55, P.white, [-4.6, 1.32, -15.1], '+z', 'price', { off: 0.05 });
    // turnstiles (their colliders a little slim, so that one can walk between them), and an arm across the way for carts
    for (const x of [-2.2, -0.9]) { b.box(0.3, 1.0, 1.0, P.tinRoof, { at: [x, 0.06, -16.4], ...Q }); b.collider(0.2, 1.0, { at: [x, 0, -16.4] }); b.beam([x + 0.15, 0.85, -16.4], [x + 0.85, 0.85, -16.4], 0.06, 0.06, P.iron, Q); }
    b.box(0.35, 1.05, 0.35, P.reliefRed, { at: [0.6, 0.06, -16.4], ...Q });
    b.collider(2.98, 0.35, { at: [1.91, 0, -16.4] }); // the post, and the arm, which is down
    boxes(b, Array.from({ length: 7 }, (_, i): Box6 => [0.6 + i * 0.4, 1.0 + i * 0.4, 0.95, 1.07, -16.46, -16.34]).filter((_, i) => i % 2 === 0), P.reliefRed);
    boxes(b, Array.from({ length: 7 }, (_, i): Box6 => [0.6 + i * 0.4, 1.0 + i * 0.4, 0.95, 1.07, -16.46, -16.34]).filter((_, i) => i % 2 === 1), P.white);
    // the police shade
    poles(b, [[5.2, 0, -16.2, 2.4], [7.8, 0, -16.2, 2.4], [5.2, 0, -14.6 - 0.2, 2.4], [7.8, 0, -14.8, 2.4]], P.iron, 0.045);
    b.box(3.2, 0.1, 2.0, P.doorBlue, { at: [6.5, 2.4, -15.5], ...Q });
    b.loose(() => boxes(b, [[5.7, 7.1, 0.7, 0.78, -15.6, -15.1], [5.75, 5.85, 0, 0.7, -15.4, -15.3], [6.95, 7.05, 0, 0.7, -15.4, -15.3]], P.cedarMast));
    person(b, [6.3, 0, -16.0], P.white, { head: 0x25282e }); person(b, [4.4, 0, -15.8], P.white, { head: 0x25282e });
    person(b, [-1.5, 0.06, -15.2], P.linenSail, { head: P.white });

    // ---- coaches, palms, lights
    coach(b, -15.6, 12.1, 0.0, P.white, P.doorBlue);
    coach(b, -11.6, 12.1, 0.0, nu ? 0xe9e4d6 : P.white, nu ? P.doorTurquoise : P.reliefRed);
    if (nu) coach(b, 12.3, 12.1, 0.0, P.white, P.doorYellow);
    datePalm(b, 6.4, [-13.0, 0, 2.6], { seed: 3, fronds: 7 }); datePalm(b, 7.2, [13.4, 0, 3.8], { seed: 5, fronds: 7 });
    boxes(b, [[3.2, 3.32, 0, 2.5, 10.0, 10.12], [6.0, 6.12, 0, 2.5, 10.0, 10.12]], P.iron);
    b.box(3.4, 1.5, 0.1, nu ? P.doorTurquoise : P.egyptianBlue, { at: [4.66, 2.4, 10.06], ...Q });
    strokes(b, 2.8, 1.0, P.white, [4.66, 2.65, 10.11], '+z', 'board');
    if (nu) { for (const x of [-18.6, 15.8]) { lamp(b, 'modern', [x, 0, 9.4], 0); b.light([x, 0, 11], 4.5, 0xfff4e0); } }
    else { lamp(b, 'modern', [-18.6, 0, 8.6], 0); utilityPole(b, 'concrete', [11.6, 0, 9.2], 0, { h: 8, lamp: true }); b.collider(0.35, 0.35, { at: [11.6, 0, 9.2] }); for (const x of [-18, 11.6]) b.light([x, 0, 10.4], 4.5, 0xffd8a0); }
    for (const z of [5, -1.4, -7.8, -13]) b.light([0, 0.06, z], 4.2, nu ? 0xffecd0 : 0xeef4ff);
    b.light([-2.6, 0.06, -15.6], 3.4, 0xffe6b8);

    // ---- people in the aisle
    ([[-1.2, 4.6, 0xb85c4a, 0xc9a45c], [-0.5, 4.2, 0x5f7f9a, 0x6b4a30], [1.4, 0.4, P.white, P.linenSail], [0.8, -5.4, 0x77856a, 0x2b2320], [-1.6, -8.4, P.linenSail, P.white], [-8.6, 10.2, P.doorYellow, 0xc9a45c], [-5.4, 9.8, 0x4d6f8f, P.white]] as const).slice(0, nu ? 5 : 7).forEach(([x, z, c, h]) => person(b, [x, 0.06, z], c, { head: h }));
    if (!nu) {
      // sunshades and postcard racks down the middle
      b.loose(() => {
        for (const z of [2.2, -10.6]) { b.cyl(0.04, 2.4, P.white, { at: [0, 0.06, z], segs: 4, ...Q }); b.cone(1.3, 0.55, z > 0 ? P.reliefRed : P.doorBlue, { at: [0, 2.2, z], segs: 8, ...Q }); b.cyl(0.5, 0.06, P.white, { at: [0, 0.75, z], segs: 8, ...Q }); }
      });
      basket(b, [-1.9, 0.06, -2.6], 0.4, P.wheatRipe);
    } else {
      // ---- the canopy: steel masts down both sides, cloth stretched between them
      const zs = [6.6, 0.2, -6.2, -12.6], yh = 6.5, yl = 5.3;
      const x = A - 0.35;
      for (const [i, z] of zs.entries()) {
        const hl = i % 2 ? yh : yl, hr = i % 2 ? yl : yh;
        for (const [s, y] of [[-1, hl], [1, hr]] as const) { b.cyl(0.11, y - 0.06, P.concreteWhite, { at: [s * x, 0.06, z], rTop: 0.08, segs: 7, ...Q }); b.box(0.5, 0.3, 0.5, con, { at: [s * x, 0.06, z], ...Q }); }
        b.beam([-x, hl, z], [x, hr, z], 0.12, 0.16, P.concreteWhite, Q);
        if (i + 1 < zs.length) {
          // a saddle of cloth: high at two opposite corners, low at the other two
          const z2 = zs[i + 1], n = 4, p: number[] = [], P2 = (u: number, v: number): [number, number, number] => {
            const ya = hl + (hr - hl) * u, yb = hr + (hl - hr) * u;
            return [-x + 2 * x * u, ya + (yb - ya) * v - Math.sin(u * Math.PI) * 0.25 - Math.sin(v * Math.PI) * 0.25 + 0.08, z + (z2 - z) * v];
          };
          for (let u = 0; u < n; u++) for (let v = 0; v < n; v++) p.push(...P2(u / n, v / n), ...P2((u + 1) / n, v / n), ...P2((u + 1) / n, (v + 1) / n), ...P2(u / n, v / n), ...P2((u + 1) / n, (v + 1) / n), ...P2(u / n, (v + 1) / n));
          b.loose(() => {
            if (!(b.cutaway && i === 0)) mesh(b, p, i % 2 ? 0xe9dcc0 : mix(P.white, P.linenSail, 0.4));
          });
        }
        b.box(0.3, 0.1, 0.3, TUBE, { at: [0, (hl + hr) / 2 - 0.3, z], glow: true, ...Q });
      }
      boxes(b, [[-0.9, 0.9, 0.06, 0.5, 2.0, 2.5], [-0.9, 0.9, 0.06, 0.5, -10.4, -9.9]], P.concreteWhite);
    }
  },
};
