import { P, eucalyptus, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Bag, DARK, STILL, bars, boxes, ground, type Bx, type Side, type V } from './shared';

/*
 * Cheap boxes, few pieces. The hall lies behind, the office in front of it on the left, silos and chimney on
 * the right, the rail siding along the back. Opened, the right-hand third of the hall loses its roof, its
 * front and its end wall.
 */
const X0 = -32, X1 = 16, Z0 = -20, Z1 = 10, H = 6.2, T = (Z1 - Z0) / 6, UP = 2.7, CUT = 0; // hall, height to the gutter, one tooth, its rise, where the cut begins

/** Windows and doors as single flat panes just off the wall: two triangles each. */
function panes(b: Builder, list: readonly [V, number, number][], facing: Side, color: number, out = 0.06): void {
  const B = new Bag(), s = facing[0] === '+' ? 1 : -1;
  for (const [[x, y, z], w, h] of list) {
    if (facing[1] === 'z') B.quad([x - (s * w) / 2, y, z + s * out], [x + (s * w) / 2, y, z + s * out], [x + (s * w) / 2, y + h, z + s * out], [x - (s * w) / 2, y + h, z + s * out]);
    else B.quad([x + s * out, y, z + (s * w) / 2], [x + s * out, y, z - (s * w) / 2], [x + s * out, y + h, z - (s * w) / 2], [x + s * out, y + h, z + (s * w) / 2]);
  }
  B.put(b, color, STILL);
}

/** Piers on a wall: three faces each, no top and no back. */
function piers(b: Builder, list: readonly Bx[], facing: Side, color: number): void {
  const B = new Bag(), s = facing[0] === '+' ? 1 : -1;
  for (const [x, y, z, w, h, d] of list) {
    const f = facing[1] === 'z', p = (u: number, v: number, yy: number): V => (f ? [x + (s * u * w) / 2, yy, z + (s * v * d) / 2] : [x + (s * v * w) / 2, yy, z - (s * u * d) / 2]);
    for (const [u0, v0, u1, v1] of [[-1, 1, 1, 1], [1, 1, 1, -1], [-1, -1, -1, 1]]) B.quad(p(u0, v0, y), p(u1, v1, y), p(u1, v1, y + h), p(u0, v0, y + h));
  }
  B.put(b, color, STILL);
}

export const factory: BuildingDef = {
  id: 'factory',
  name: 'Factory of the new state',
  style: 'Post-war industrial',
  date: 'about 1955',
  summary:
    'In its first ten years the State of Israel took in more people than it had begun with, and lacked cement, pipes, cloth, food and work. Factories went up beside the railway in the towns to which newcomers had been sent, helped by the state, the trade union federation and foreign loans, and from 1953 by payments from West Germany. ' +
    'The hall is a concrete frame with sheets of asbestos cement on top. It is roofed in six ridges like the teeth of a saw, each with a wall of glass to the north: even light all day, and no sun on the machines. ' +
    'For thousands of immigrant families, from Iraq, Romania, Morocco and elsewhere, a place at such a machine was the first steady wage. In time the towns’ Arab residents worked in the factories too.',
  materials: ['reinforced concrete', 'asbestos cement', 'silicate brick', 'steel', 'glass'],
  modelledOn:
    'A general type, drawn from factories of 1950 to 1965 along the railway. The large employers here were the cement works at Ramla, whose first kiln was fired in 1953, and the aircraft repair works founded at Lydda airport in the same year, which grew into the country’s aircraft industry. Both were very much larger than this.',
  revisions: [
    { year: 1980, note: 'About 1980 a warehouse of ribbed steel sheet was put up in the yard, and lorries took over from the railway.' },
    { year: 2010, note: 'About 2010 solar panels were laid on the south slopes of the roof, which face the sun at a good angle.' },
  ],
  lookFor: [
    { label: 'Saw-tooth roof', note: 'Six ridges with the long slope to the south and the glass to the north. The form came from the weaving sheds of England a century before.', at: [-20, H + 2.0, -1.5] },
    { label: 'Sun breakers', note: 'Upright fins and thin shelves of concrete in front of the office windows. They keep out the high summer sun.', at: [-19, 4.6, 19.0] },
    { label: 'Clocking-in gate', note: 'Workers passed a porter and stamped a card with the hour, in and out.', at: [2.2, 2.6, 21.4] },
    { label: 'Silos', note: 'A pair of concrete drums for what comes loose, by rail: cement, sand or grain.', at: [23.4, 13.6, -9] },
    { label: 'Rail siding', note: 'A short branch from the main line, with a loading bank at the height of a wagon floor.', at: [-8, 2.6, -22.3] },
    { label: 'Bicycle shed', note: 'Few workers had a car before the 1970s. They came by bicycle, on foot or in the works bus.', at: [9.4, 1.6, 18.4] },
  ],
  build(b) {
    const open = b.cutaway, ware = b.since(1980), sun = b.since(2010), wall = b.pick([P.silicateBrick, P.shikunPlaster, tint(P.silicateBrick, -0.03)]), con = P.concreteRaw, sheet = P.asbestosSheet, w = X1 - X0, zm = (Z0 + Z1) / 2;
    ground(b, [[-34.4, 24.2], [34.4, 24.2], [34.4, -24.4], [-34.4, -24.4]], mix(P.hamraSoil, P.rendzinaSoil, 0.72), 0.04);
    ground(b, [[-1, 24.2], [6, 24.2], [6, 17], [33.4, 17], [33.4, 11], [-1, 11]], P.asphalt, 0.08);

    // ---- the hall: panels of brick between concrete piers, a high band of window, the saw-tooth roof
    const e = 0.35, xe = open ? CUT : X1, box: Bx[] = [[X0 + e / 2, 0, zm, e, H, Z1 - Z0], [(X0 + X1) / 2, 0, Z0 + e / 2, w - 2 * e, H, e], [(X0 + xe) / 2, 0, Z1 - e / 2, xe - X0 - 2 * e, H, e]];
    if (!open) box.push([X1 - e / 2, 0, zm, e, H, Z1 - Z0]); boxes(b, box, wall, STILL);
    const F: Bx[] = [], Fb: Bx[] = [], Ff: Bx[] = [], Fl: Bx[] = [], Fr: Bx[] = [], bay = w / 8; for (let i = 0; i <= 8; i++) { const x = X0 + i * bay; Fb.push([x, 0, Z0 - 0.08, 0.5, H, 0.4]); if (open && x > CUT) F.push([x, 0, Z1 - 0.2, 0.4, H, 0.4]); else if (i === 0 || i > 4) Ff.push([x, 0, Z1 + 0.08, 0.5, H, 0.4]); }
    for (let i = 0; i <= 6; i++) { const z = Z0 + i * T; Fl.push([X0 - 0.08, 0, z, 0.4, H, 0.5]); if (open) F.push([X1 - 0.2, 0, z, 0.4, H, 0.4]); else Fr.push([X1 + 0.08, 0, z, 0.4, H, 0.5]); }
    piers(b, Fb, '-z', con); piers(b, Ff, '+z', con); piers(b, Fl, '-x', con); piers(b, Fr, '+x', con);
    F.push([(X0 + X1) / 2, H - 0.1, Z1, w + 0.5, 0.45, 0.6], [(X0 + X1) / 2, H - 0.1, Z0, w + 0.5, 0.45, 0.6]); boxes(b, F, con, STILL);
    const hi = (n0: number, n1: number, z: number) => Array.from({ length: n1 - n0 }, (_, i) => [[X0 + (n0 + i + 0.5) * bay, 3.7, z], bay - 1.1, 1.7] as [V, number, number]);
    panes(b, hi(0, 8, Z0), '-z', P.windowDark); if (!open) panes(b, hi(5, 8, Z1), '+z', P.windowDark);
    const tz = Array.from({ length: 6 }, (_, i) => Z0 + (i + 0.5) * T); panes(b, tz.map((z) => [[X0, 3.7, z], T - 1.4, 1.7]), '-x', P.windowDark); if (!open) panes(b, tz.map((z) => [[X1, 3.7, z], T - 1.4, 1.7]), '+x', P.windowDark);
    if (!open) panes(b, [[[X1 - 9, 0, Z1], 4, 3.4]], '+z', P.totanBlue);

    // each tooth: glass standing on its north edge, a long slope down to the south
    const S = new Bag(), G = new Bag(), E = new Bag(), M = new Bag(), y0 = H + 0.3, a = X0 - 0.2, c = open ? CUT : X1 + 0.2;
    for (let i = 0; i < 6; i++) {
      const n = Z0 + i * T + 0.15, s = n + T - 0.15;
      S.quad([a, y0, s], [c, y0, s], [c, y0 + UP, n], [a, y0 + UP, n]);
      S.quad([a, y0 + UP, n], [c, y0 + UP, n], [c, y0 + UP - 0.3, n - 0.16], [a, y0 + UP - 0.3, n - 0.16]);
      G.quad([c, y0 + 0.5, n], [a, y0 + 0.5, n], [a, y0 + UP, n], [c, y0 + UP, n]); M.quad([c, y0 - 0.2, n], [a, y0 - 0.2, n], [a, y0 + 0.5, n], [c, y0 + 0.5, n]);
      for (let k = 1; k < (open ? 6 : 9); k++) { const x = a + (k * w) / 9; M.quad([x + 0.08, y0 + 0.5, n - 0.04], [x - 0.08, y0 + 0.5, n - 0.04], [x - 0.08, y0 + UP - 0.1, n - 0.04], [x + 0.08, y0 + UP - 0.1, n - 0.04]); }
      E.tri([a, y0 - 0.1, n], [a, y0 - 0.1, s], [a, y0 + UP, n]); E.tri([c, y0 - 0.1, s], [c, y0 - 0.1, n], [c, y0 + UP, n]);
      if (open) { E.bar([CUT, y0, s], [X1, y0, s], 0.3, 0.4); E.bar([X1 - 0.2, y0, s], [X1 - 0.2, y0 + UP, n], 0.24); E.bar([X1 - 0.2, y0, n], [X1 - 0.2, y0 + UP, n], 0.24); }
    }
    S.put(b, sheet, STILL); G.put(b, P.windowDark, STILL); M.put(b, con, STILL); E.put(b, con, STILL);

    if (open) {
      // the floor: lines of machines, a travelling crane, a bench down the middle
      ground(b, [[CUT, Z1], [X1, Z1], [X1, Z0 + e], [CUT, Z0 + e]], tint(con, -0.05), 0.09);
      const A: Bx[] = [], B: Bx[] = []; for (let i = 0; i < 5; i++) for (const x of [3.4, 12.4]) { const z = Z0 + 3.4 + i * 5.2; A.push([x, 0.09, z, 1.5, 0.95, 3.0], [x, 1.04, z - 1.1, 1.1, 0.8, 0.8]); B.push([x, 1.04, z + 0.4, 0.4, 0.25, 1.9], [x + 1.4, 0.09, z, 0.5, 0.5, 0.5]); }
      boxes(b, A, P.shutterGreenNile, STILL); boxes(b, [...B, [7.9, 0.09, zm, 1.2, 0.85, 20]], P.steel, STILL); boxes(b, [[8, 5.2, -9, 15.4, 0.55, 0.6], [6.5, 4.6, -9, 1, 0.6, 1]], P.doorYellow, STILL); bars(b, [[[6.5, 2.2, -9], [6.5, 4.6, -9], 0.07]], DARK, STILL);
      boxes(b, [[3.4, 4.6, 2, 0.2, 0.1, 9], [12.4, 4.6, 2, 0.2, 0.1, 9]], P.windowLit, STILL);
    }

    // ---- the office: two storeys, with fins and shelves of concrete before the windows
    const ox = -19, ow = 24, oz = 14, od = 8, fz = oz + od / 2;
    b.box(ow, 7, od, P.shikunPlaster, { at: [ox, 0, oz], ...STILL }); boxes(b, [[ox, 7, oz, ow + 0.8, 0.3, od + 0.8], [ox - 6, 7.3, oz - 1, 4, 2, 3]], con, STILL);
    boxes(b, [[ox, 1.0, fz + 0.03, ow - 1, 1.6, 0.06], [ox, 4.4, fz + 0.03, ow - 1, 1.6, 0.06]], P.windowDark, STILL); panes(b, [0, 1].flatMap((f) => [-2, 2].map((u) => [[ox - ow / 2, 1 + f * 3.4, oz + u], 1.8, 1.5] as [V, number, number])), '-x', P.windowDark); panes(b, [0, 1].flatMap((f) => [-2, 2].map((u) => [[ox + ow / 2, 1 + f * 3.4, oz + u], 1.8, 1.5] as [V, number, number])), '+x', P.windowDark);
    const Q: Bx[] = [[ox, 6.1, fz + 0.5, ow - 0.6, 0.12, 1], [ox, 4.25, fz + 0.5, ow - 0.6, 0.12, 1], [ox, 2.7, fz + 0.4, ow - 0.6, 0.12, 0.8]]; boxes(b, Q, P.concreteWhite, STILL); piers(b, Array.from({ length: 15 }, (_, i) => [ox - ow / 2 + 0.4 + (i * (ow - 0.8)) / 14, 4.3, fz + 0.5, 0.12, 1.85, 0.95] as Bx), '+z', P.concreteWhite);
    boxes(b, [[ox + 8, 0, fz + 0.1, 2.4, 2.5, 0.12]], P.doorGreenLevant, STILL); boxes(b, [[ox + 8, 7.6, fz + 0.2, 6, 0.9, 0.12]], P.totanBlue, STILL);

    // ---- silos with their hoist, and the chimney
    const L = new Bag(); for (const x of [20.6, 26.2]) L.turn(x, -9, [[2.6, 0], [2.6, 12.6], [1.0, 13.6], [0, 13.6]], 10); L.put(b, con, STILL); boxes(b, [[23.4, 0, -9, 1.6, 15, 1.8], [23.4, 13.6, -9, 6.6, 0.2, 1.1]], tint(con, -0.06), STILL); boxes(b, [[23.4, 15, -9, 2.6, 1.6, 2.4]], sheet, STILL);
    const C = new Bag(); C.turn(30.4, -16, [[1.05, 0], [0.62, 20], [0.45, 20]], 8); C.put(b, P.brickYellow, STILL); boxes(b, [[27, 0, -17, 4.4, 3.4, 4]], wall, STILL); C.p.length = 0; C.turn(30.4, -16, [[0.68, 18.6], [0.68, 19.2]], 8); C.put(b, con, STILL);

    // ---- the siding: rails, sleepers and two wagons at a loading bank
    boxes(b, [[-8, 0, Z0 - 0.9, 30, 1.0, 1.4]], con, STILL); { const Y = new Bag(); for (let i = 0; i < 34; i++) { const x = -33 + i * 2; Y.quad([x - 0.14, 0.11, -21.8], [x + 0.14, 0.11, -21.8], [x + 0.14, 0.11, -24], [x - 0.14, 0.11, -24]); } Y.put(b, P.oakDark, STILL); } boxes(b, [[0, 0.12, -22.2, 68, 0.12, 0.09], [0, 0.12, -23.6, 68, 0.12, 0.09]], P.steel, STILL);

    // ---- the gate: a porter's lodge with the clock, a canopy, a turnstile, the fence
    boxes(b, [[2.2, 0, 21.4, 2.4, 2.6, 2.6]], P.silicateBrick, STILL); boxes(b, [[1.2, 2.6, 21.4, 6.4, 0.18, 3.6]], con, STILL); boxes(b, [[2.2, 1.0, 22.72, 1.6, 1.0, 0.06], [0.98, 1.0, 21.4, 0.06, 1.0, 1.6]], P.windowDark, STILL); boxes(b, [[-1.6, 0, 22.8, 0.14, 2.6, 0.14], [-1.6, 0, 20.0, 0.14, 2.6, 0.14], [-0.4, 0, 21.4, 0.1, 1.1, 0.1], [-0.4, 0.95, 21.4, 1.3, 0.08, 0.08], [0.93, 1.2, 20.9, 0.3, 0.5, 0.4]], P.steel, STILL);
    boxes(b, [[5.6, 0.95, 23.4, 4.2, 0.12, 0.12]], P.cladRed, STILL); const N: Bx[] = [[-18, 0, 24, 32, 0.5, 0.2], [21, 0, 24, 26, 0.5, 0.2], [34.2, 0, 1.4, 0.2, 0.5, 45], [-34.2, 0, 1.4, 0.2, 0.5, 45]]; boxes(b, N, con, STILL);
    const P0: Bx[] = N.map(([x, , z, ww, , d]) => [x, 1.75, z, ww < 1 ? 0.05 : ww, 0.05, d < 1 ? 0.05 : d]); for (let x = -34; x <= 34; x += 6.8) if (x < -1 || x > 7) P0.push([x, 0.5, 24, 0.08, 1.3, 0.08]); for (let z = -20; z < 24; z += 11) P0.push([34.2, 0.5, z, 0.08, 1.3, 0.08], [-34.2, 0.5, z, 0.08, 1.3, 0.08]); boxes(b, P0, P.steel, STILL);
    eucalyptus(b, 9, [-32, 0.05, 20.5], { seed: 6 });
    boxes(b, [[ox - 2, 0.03, 20.8, 17, 0.08, 3]], P.grass, STILL); boxes(b, [[2.2, 2.42, 22.9, 1.4, 0.1, 0.2], [ox + 8, 2.6, fz + 0.3, 1.4, 0.1, 0.2]], P.windowLit, STILL); b.light([1, 0.08, 23], 4.5, 0xeaf0ff); b.light([ox + 8, 0.08, fz + 1.6], 3.6, 0xeaf0ff);

    // bicycles under a tin roof: each a pair of thin wheels and a frame
    const K = new Bag(), D = new Bag(); boxes(b, [[11.4, 2.0, 18.6, 7.4, 0.08, 2.2]], P.tinSheet, STILL); boxes(b, [[7.9, 0, 18.6, 0.1, 2, 0.1], [11.4, 0, 18.6, 0.1, 2, 0.1], [14.9, 0, 18.6, 0.1, 2, 0.1]], P.steel, STILL);
    for (let i = 0; i < 6; i++) { const x = 8.6 + i * 1.12; for (const u of [-0.52, 0.52]) for (let k = 0; k < 6; k++) { const q = (j: number): V => [x, 0.42 + Math.cos((j * Math.PI) / 3) * 0.33, 18.6 + u + Math.sin((j * Math.PI) / 3) * 0.33]; K.tri([x, 0.42, 18.6 + u], q(k), q(k + 1)).tri([x, 0.42, 18.6 + u], q(k + 1), q(k)); } D.box(x, 0.5, 18.6, 0.05, 0.4, 0.95); } b.loose(() => { K.put(b, DARK, STILL); D.put(b, P.shutterBlueLevant, STILL); });

    // ---- what the years change, drawn last
    if (!ware) {
      // wagons on the siding, stacks of pipe and block in the yard
      b.loose(() => { boxes(b, [[-14, 0.95, -22.9, 8, 2.3, 2.5], [-3.4, 0.95, -22.9, 8, 1.1, 2.5]], P.rust, STILL); boxes(b, [-16.4, -11.6, -5.8, -1].map((x) => [x, 0.24, -22.9, 1.7, 0.72, 1.6] as Bx), P.iron, STILL); });
      const I = new Bag(); for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) I.roll(24 + (i + r / 2) * 1.2, 0.65 + r * 1.03, 2.4, 0.6, 5, 'z', 7); b.loose(() => { I.put(b, sheet, STILL); boxes(b, [[31, 0.05, 3, 2, 1.6, 3], [31, 0.05, 7, 2, 1.2, 3], [26, 0.05, 8.4, 4, 1.0, 1.6]], P.silicateBrick, STILL); });
    } else {
      // the warehouse: ribbed steel, a shallow roof, a roller door, a lorry
      const x = 26, z = 3.4, ww = 14.6, d = 13; b.box(ww, 6.4, d, P.cladGrey, { at: [x, 0, z], ...STILL }); new Bag().gable(x - ww / 2 - 0.2, x + ww / 2 + 0.2, z - d / 2 - 0.2, z + d / 2 + 0.2, 6.35, 7.6, 'z').put(b, P.totanBlue, STILL);
      const rib = (len: number, n: number, f: (u: number) => V): [V, number, number][] => Array.from({ length: n - 1 }, (_, i) => [f(-len / 2 + ((i + 1) * len) / n), 0.2, 6.3]), dark = tint(P.cladGrey, -0.07);
      for (const s of [1, -1] as const) { panes(b, rib(ww, 16, (u) => [x + u, 0, z + (s * d) / 2]), s > 0 ? '+z' : '-z', dark); panes(b, rib(d, 14, (u) => [x + (s * ww) / 2, 0, z + u]), s > 0 ? '+x' : '-x', dark); }
      boxes(b, [[x - 2, 0, z + d / 2 + 0.1, 4.4, 4.4, 0.16]], P.steel, STILL); b.loose(() => { boxes(b, [[27, 1.0, 18.6, 7, 2.6, 2.4]], P.concreteWhite, STILL); boxes(b, [[22.4, 0.5, 18.6, 1.9, 2.3, 2.3]], P.cladRed, STILL); boxes(b, [[21.42, 1.7, 18.6, 0.06, 0.8, 2]], DARK, STILL); }); const R = new Bag(); for (const u of [22.4, 27.8, 29.2]) for (const s of [17.5, 19.7]) R.roll(u, 0.5, s, 0.46, 0.3, 'z', 8); b.loose(() => { R.put(b, DARK, STILL); }); b.collider(ww, d, { at: [x, 0, z] });
    }
    if (sun) {
      const V0 = new Bag(), U = new Bag(), k = UP / (T - 0.15); for (let i = 0; i < 6; i++) { const n = Z0 + i * T + 0.15, y = (z: number) => y0 + UP - (z - n) * k + 0.14, za = n + 0.7, zb = n + T - 0.9; const e1 = open ? CUT - 0.6 : X1 - 1; for (let x = X0 + 1; x < e1 - 1; x += 7.8) { const q = Math.min(e1, x + 7.4); V0.quad([x, y(zb), zb], [q, y(zb), zb], [q, y(za), za], [x, y(za), za]); for (let u = 1; u < 4; u++) { const m = x + ((q - x) * u) / 4; U.quad([m - 0.04, y(zb) + 0.02, zb], [m + 0.04, y(zb) + 0.02, zb], [m + 0.04, y(za) + 0.02, za], [m - 0.04, y(za) + 0.02, za]); } } }
      V0.put(b, P.solarGlass, STILL); U.put(b, P.aluminium, STILL);
    }

    // ---- solids
    b.collider(w, Z1 - Z0, { at: [(X0 + X1) / 2, 0, zm] }); b.collider(ow, od, { at: [ox, 0, oz] }); b.collider(8, 5.2, { at: [23.4, 0, -9] }); b.collider(6.6, 4, { at: [28.4, 0, -17] }); b.collider(2.4, 2.6, { at: [2.2, 0, 21.4] }); b.collider(7.2, 1.8, { at: [11.4, 0, 18.6] }); b.collider(30, 1.4, { at: [-8, 0, Z0 - 0.9] });
    b.collider(32, 0.2, { at: [-18, 0, 24] }); b.collider(26, 0.2, { at: [21, 0, 24] }); b.collider(0.2, 45, { at: [34.2, 0, 1.4] }); b.collider(0.2, 45, { at: [-34.2, 0, 1.4] });
  },
};
