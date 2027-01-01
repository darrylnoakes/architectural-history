import { P, car, solarHeater, tint, type BuildingDef } from '@ah/kit';
import { Bag, Q, hand, maybe, oneOf, people, row, type Gap, type Side } from './shared';

/*
 * 16 x 12 m, x -8 to 8, z -9.5 to 2.5, in a plot about 27 m deep. A frame of concrete on columns 5.3 m apart;
 * three rooms to a floor, each with its balcony, off an open stair and landing at the back. The whole plan
 * may be built as its mirror image (`h`).
 */
const X = 8, Z0 = -9.5, Z1 = 2.5, FL = [0.25, 3.35, 6.35], H = 2.8, TOP = 9.2, T = 0.25;

export const roomsToLet: BuildingDef = {
  id: 'rooms-to-let',
  name: 'Rooms to let by the sea',
  style: 'Postwar vernacular',
  date: '1979',
  summary:
    'From the 1970s families along the Gulf coasts built rooms for summer guests above or beside their own homes. The house is a concrete frame filled with brick, the same as any block of flats of its time, but every room gets a balcony, a shower and a corner to cook in. ' +
    'Steel bars often stand up from the roof, ready for a further floor that may never come. ' +
    'A law of 2016, since amended, gives lets for short stays a registration number, and many guests now book online and never meet the owner.',
  materials: ['reinforced concrete', 'hollow brick, rendered white', 'aluminium windows', 'canvas', 'terrazzo'],
  modelledOn:
    'The common small pension of the Corinthian and Argolic coasts. It is not a portrait of one house: plan, pool and furniture are typical forms.',
  influences: ['domino-frame'],
  revisions: [
    { year: 2015, note: 'A small safe by the gate holds the keys. Each room has an air conditioner on its balcony.' },
  ],
  lookFor: [
    { label: 'Balcony for every room', note: 'Shaded by an awning, it is the living room of the holiday.', at: [0, 4.3, Z1 + 1.2] },
    { label: 'Solar water heaters', note: 'A tank over a dark panel, one for each few rooms. They became common in Greece in the late 1970s.', at: [-4.4, TOP + 1, -2.6] },
    { label: 'Bars for another floor', note: 'Column steel left standing on the roof keeps the choice open.', at: [-7.6, TOP + 0.8, 2.1] },
    { label: 'Pool the size of a car', note: 'The sea is near, but guests look for a pool in the photographs.', at: [4.8, 0.4, 8.6] },
    { label: 'One room, all in', note: 'Two beds, a table, a cooking corner and a shower behind the door.', at: [5.4, 7, -1] },
  ],
  build(b) {
    const cut = b.cutaway, late = b.since(2015), h = hand(b), B = new Bag(b, h);
    const render = oneOf(b, 'render', [P.whiteRender, P.whiteRender, P.whiteCityCream, P.intonacoCream]), trim = P.white;
    const shut = oneOf(b, 'shutter', [P.shutterBlueLevant, P.shutterGreen, P.oak]), canvas = oneOf(b, 'canvas', [P.awningCanvas, P.shutterBlueLevant, P.shutterGreen]);
    const pool = maybe(b, 'pool', 0.55), bay = 16 / 3;
    B.box(-13, 13, 0, 0.1, Z0 - 0.6, 13, tint(P.concrete, 0.12)); B.box(-X, X, 0.1, FL[0], Z0, Z1, P.terrazzo);
    B.floor(-12.6, -6.4, 4.6, 12.6, 0.13, P.gravel);
    // ---- the boundary: a low white wall and a gate
    for (const [a, e] of [[-13, -11.8], [-7.4, 0.2], [1.6, 13]]) B.box(a, e, 0.1, 0.95, 12.75, 13, render);
    for (const s of [-1, 1]) B.box(s * 13 - (s > 0 ? 0.25 : 0), s * 13 + (s > 0 ? 0 : 0.25), 0.1, 0.95, Z0 - 0.6, 12.75, render);
    // ---- three floors
    const glass = (s: Side, d: number, p: number, w: number, y: number, hh: number, parts: number) => {
      B.pane(s, p, d - 0.14, w, y, hh, P.windowDark);
      for (let k = 0; k <= parts; k++) B.pane(s, p - w / 2 + 0.035 + (k * (w - 0.07)) / parts, d - 0.12, 0.07, y, hh, trim);
      B.pane(s, p, d - 0.12, w, y + hh - 0.07, 0.07, trim); B.pane(s, p, d - 0.12, w, y, 0.07, trim);
    };
    const mids = [-bay, 0, bay];
    FL.forEach((y, f) => {
      const open = cut && f === 2, top = open ? y + 1.1 : y + H;
      const doors: Gap[] = mids.map((x) => [x, 2.3, 0.02, 2.25]);
      const fw = (x: number) => open && x > -bay / 2;
      if (open) { B.wall(-X, -bay / 2, Z1 - T, Z1, y, y + H, render, [doors[0]]); B.wall(-bay / 2, X, Z1 - T, Z1, y, top, render, doors); }
      else B.wall(-X, X, Z1 - T, Z1, y, y + H, render, doors);
      for (const x of mids) if (!fw(x)) {
        glass('+z', Z1, x, 2.3, y + 0.02, 2.25, 2);
        for (const k of [-1, 1]) B.box(x + k * 1.62 - 0.45, x + k * 1.62 + 0.45, y + 0.02, y + 2.27, Z1, Z1 + 0.05, shut);
      }
      const sideW: Gap[] = [[-0.9, 1.0, 0.95, 1.2], [-5.6, 0.6, 1.5, 0.6]];
      B.wall(Z0 + 2, Z1 - T, -X, -X + T, y, y + H, render, sideW, true); for (const [p, w, s, hh] of sideW) glass('-x', X, p, w, y + s, hh, w > 0.8 ? 2 : 1);
      B.wall(Z0 + 2, Z1 - T, X - T, X, y, top, render, open ? [] : sideW, true); if (!open) for (const [p, w, s, hh] of sideW) glass('+x', X, p, w, y + s, hh, w > 0.8 ? 2 : 1);
      // the back wall: doors to the landing
      const back: Gap[] = [...mids.map((x) => [x + 1.6, 0.9, 0.02, 2.1] as Gap), ...mids.map((x) => [x - 1.3, 0.6, 1.5, 0.6] as Gap)];
      B.wall(-X, X, Z0 + 2, Z0 + 2 + T, y, y + H, render, back);
      for (const x of mids) { B.pane('-z', x + 1.6, -(Z0 + 2) - 0.1, 0.9, y + 0.02, 2.1, shut); glass('-z', -(Z0 + 2), x - 1.3, 0.6, y + 1.5, 0.6, 1); }
      // slab, balconies, landing
      if (f) {
        B.box(-X, X, y - 0.3, y, Z0 + 2, Z1, trim, { under: true });
        for (const x of mids) {
          B.box(x - 2.35, x + 2.35, y - 0.2, y, Z1, Z1 + 1.6, trim, { under: true });
          B.box(x - 2.35, x + 2.35, y, y + 0.35, Z1 + 1.52, Z1 + 1.6, render);
          for (const q of [0.6, 0.85, 1.0]) B.rod([x - 2.32, y + q, Z1 + 1.56], [x + 2.32, y + q, Z1 + 1.56], q === 1 ? 0.06 : 0.035, P.steel);
          for (const k of [-2.32, 0, 2.32]) B.rod([x + k, y + 0.35, Z1 + 1.56], [x + k, y + 1, Z1 + 1.56], 0.045, P.steel);
          for (const k of [-1, 1]) { B.box(x + k * 2.33 - 0.03, x + k * 2.33 + 0.03, y, y + 1.0, Z1, Z1 + 1.52, render); }
          B.loose(() => { b.loose(() => {
            b.box(0.7, 0.05, 0.7, P.white, { at: [h * x, y + 0.66, Z1 + 0.85], ...Q }); B.box(x - 0.04, x + 0.04, y, y + 0.66, Z1 + 0.81, Z1 + 0.89, P.white);
            for (const k of [-0.75, 0.75]) { B.box(x + k - 0.21, x + k + 0.21, y + 0.4, y + 0.45, Z1 + 0.64, Z1 + 1.06, P.white, { under: true }); B.box(x + k * 1.28 - 0.02, x + k * 1.28 + 0.02, y, y + 0.85, Z1 + 0.64, Z1 + 1.06, P.white); }
          }); });
        }
        B.box(-X, X, y - 0.2, y, Z0, Z0 + 2, trim, { under: true });
        for (const q of [0.5, 1.0]) B.rod([-X + 2.6, y + q, Z0 + 0.05], [X, y + q, Z0 + 0.05], 0.05, P.steel);
        for (const x of row(7, -X + 2.6, X)) B.rod([x, y, Z0 + 0.05], [x, y + 1, Z0 + 0.05], 0.045, P.steel);
      }
      for (const x of [-X + 0.2, -bay / 2, bay / 2, X - 0.2]) if (f < 2 || !cut || x < 0) B.box(x - 0.15, x + 0.15, y, y + H, Z0, Z0 + 0.3, trim);
      // ---- a floor of rooms
      if (f !== 1) for (const x of [-bay / 2, bay / 2]) B.box(x - 0.08, x + 0.08, y, open ? y + 1.35 : y + H, Z0 + 2 + T, Z1 - T, render);
      if (open) for (const x of [0, bay]) {
        B.wall(x - 2.58, x - 0.1, -4.55, -4.43, y, y + 1.35, P.shutterBlueLevant === shut ? P.white : P.whiteCityCream, [[x - 0.75, 0.75, 0, 9]]); B.box(x - 0.1, x + 0.02, y, y + 1.35, Z0 + 2 + T, -4.43, P.white);
        B.box(x - 2.4, x - 1.6, y, y + 0.12, -7.1, -6.3, P.white); B.box(x - 1.2, x - 0.75, y, y + 0.42, -7.15, -6.55, P.white); // shower and WC
        B.bed(x - 1.6, y, -1.8, 0, P.oak, canvas, 0.9, 1.95, 0.32); B.bed(x - 1.6, y, -0.5, 0, P.oak, canvas, 0.9, 1.95, 0.32);
        B.box(x + 2.0, x + 2.55, y, y + 0.88, -6.6, -4.4, P.oak); B.box(x + 1.97, x + 2.55, y + 0.88, y + 0.93, -6.6, -4.4, P.marble); B.box(x + 2.05, x + 2.5, y + 0.93, y + 0.97, -5.2, -4.7, P.castIron);
        B.loose(() => { B.box(x + 1.3, x + 2.1, y + 0.7, y + 0.75, -0.9, -0.1, P.oak, { under: true }); B.box(x + 1.66, x + 1.74, y, y + 0.7, -0.54, -0.46, P.oak); });
      }
    });
    // the open stair: out along the outer lane to a half landing, and back along the inner one
    const zs = Z0 + 1.1, l1 = -X - 1.35, l2 = -X - 2.7;
    for (const y of [FL[0], FL[1]]) {
      for (let k = 0; k < 7; k++) {
        B.box(l2, l1 - 0.05, y + k * 0.19 - (k ? 0.06 : 0.15), y + (k + 1) * 0.19, zs + k * 0.3, zs + k * 0.3 + 0.32, trim, { under: true });
        B.box(l1 + 0.05, -X, y + 1.55 + k * 0.194 - 0.06, y + 1.55 + (k + 1) * 0.194 - 0.01, zs + 1.8 - k * 0.3, zs + 2.12 - k * 0.3, trim, { under: true });
      }
      B.box(l2, -X, y + 1.35, y + 1.55, zs + 2.1, zs + 3.3, trim, { under: true });
      B.box(l2, -X + 0.02, y + 2.9, y + 3.1, Z0, zs, trim, { under: true });
    }
    B.box(l2 - 0.12, l2, 0.1, FL[2] + 1, Z0, zs + 3.4, render); B.box(l2, -X, 0.1, FL[2] - 0.5, zs + 3.3, zs + 3.4, render);
    B.rod([l2, FL[2] + 1, Z0 + 0.05], [-X + 2.6, FL[2] + 1, Z0 + 0.05], 0.05, P.steel); B.rod([l2, FL[1] + 1, Z0 + 0.05], [-X + 2.6, FL[1] + 1, Z0 + 0.05], 0.05, P.steel);
    // ---- the roof: slab, bars, heaters
    if (cut) { B.box(-X - 0.1, -bay / 2, TOP - 0.05, TOP + 0.2, Z0, Z1 + 1.6, trim, { under: true }); }
    else B.box(-X - 0.1, X + 0.1, TOP - 0.05, TOP + 0.2, Z0, Z1 + 1.6, trim, { under: true });
    const e = cut ? -bay / 2 : X;
    for (const x of [-X + 0.25, -bay / 2 - 0.1, bay / 2, X - 0.25]) for (const z of [Z1 - 0.3, Z0 + 2.2]) if (x <= e) { B.box(x - 0.15, x + 0.15, TOP + 0.2, TOP + 0.5, z - 0.15, z + 0.15, P.concrete); for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) B.rod([x + i * 0.1, TOP + 0.5, z + j * 0.1], [x + i * 0.1, TOP + 1.25, z + j * 0.1], 0.025, P.brickRed); }
    for (const x of [-6.2, -4.4, 1, 4]) if (x < e - 0.8) solarHeater(b, [h * x, TOP + 0.2, -3], 0);
    // ---- awnings
    b.loose(() => { mids.forEach((x, i) => { for (const f of [1, 2]) if ((f === 1 || !cut || x < -1) && (i + f) % 3 !== 2) b.awning(3.9, 1.5, canvas, { at: [h * x, FL[f] + 2.62, Z1 + 0.02], facing: '+z', drop: 0.55, stripe: P.white, ...Q }); }); });
    // ---- the owner's terrace: vine-red bougainvillea up one side, tables, pool or parking
    const bx = X + 0.1, pink = 0xb8396f;
    // the stem is put in here, not left in the big bag, so that the ruin judges it and the flowers as one plant
    b.lasting(() => {
      const V = new Bag(b, h);
      V.rod([bx + 0.25, 0.1, 2.9], [bx + 0.05, 5.4, 2.6], 0.14, P.oak);
      for (const [y, r, dx, dz] of [[2.6, 0.75, 0.25, 0.35], [3.9, 1.0, 0, 0.3], [5.2, 0.95, -0.35, 0.3], [5.9, 0.7, -1.3, 0.35], [1.5, 0.5, 0.35, 0.3]]) b.blob(r, (y * 10) % 2 < 1 ? pink : tint(pink, 0.06), { at: [h * (bx + dx - 0.2), y, 2.75 + dz], detail: 0, ...Q });
      V.flush();
    });
    if (pool) {
      B.box(2.6, 9.6, 0.1, 0.3, 6.6, 11, P.white); B.floor(3, 9.2, 7, 10.6, 0.305, 0x59a9bd);
      B.loose(() => { for (const x of [3.7, 5.6, 7.5]) { B.box(x - 0.32, x + 0.32, 0.35, 0.43, 4.6, 6.2, P.white, { under: true }); B.quad([x - 0.32, 0.43, 5.1], [x + 0.32, 0.43, 5.1], [x + 0.32, 0.85, 4.5], [x - 0.32, 0.85, 4.5], P.white); for (const z of [4.8, 6]) B.box(x - 0.3, x + 0.3, 0.1, 0.35, z - 0.03, z + 0.03, P.white); } });
      B.rod([8.9, 0.3, 6.9], [8.9, 1.0, 6.85], 0.05, P.steel); B.rod([8.4, 0.3, 6.9], [8.4, 1.0, 6.85], 0.05, P.steel);
    } else for (const [x, z] of [[4, 6], [7, 8.5], [4.4, 10]]) b.tree(3 + (x % 2), { at: [h * x, 0.1, z], kind: 'olive', ...Q });
    b.tree(4.2, { at: [h * 11.6, 0.1, 11.4], kind: 'palm', ...Q });
    car(b, 'sixties', oneOf(b, 'car', [P.white, P.frescoRed, P.egyptianBlue]), [h * -9.5, 0.13, 8.4], 0);
    B.flush();
    people(b, [[h * 0.8, 0.1, 9.4, P.frescoOchre], [h * 7.6, 0.1, 5.6, P.frescoRed]]);
    if (late) {
      const N = new Bag(b, h);
      N.box(1.72, 1.98, 0.95, 1.35, 12.8, 12.95, P.castIron); N.pane('+z', 1.85, 12.96, 0.17, 1.08, 0.16, P.steel); // the key safe on the gate's wall
      FL.forEach((y, f) => { for (const x of mids) if (!(cut && f === 2 && x > -1)) { N.box(x + 1.45, x + 2.2, y + 0.05, y + 0.6, Z1 + 0.08, Z1 + 0.38, P.whiteRender); N.pane('+z', x + 1.75, Z1 + 0.39, 0.4, y + 0.12, 0.4, P.steel); } });
      N.flush();
    }
    b.collider(16, 12, { at: [0, 0, -3.5] }); b.collider(2.9, 4.5, { at: [h * -9.4, 0, Z0 + 2.2] });
    if (pool) b.collider(7, 4.4, { at: [h * 6.1, 0, 8.8] });
  },
};
