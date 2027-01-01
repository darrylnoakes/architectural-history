import { P, orderSize, tint, type BuildingDef } from '@ah/kit';
import { Bag, Q, SHADE, TURN, blocks, oilLamp, people, ringRoof, row, type Gap, type Side } from './shared';

/*
 * One quarter of the building, 38.2 m square. From the outer wall inwards on every side: wall, rooms, wall,
 * porch, court. Each wing takes in the corner at its own left end, so that the four turn round the court
 * like the arms of a mill and every corner room has a door at the end of a porch.
 */
const S = 19.1, T = 0.6, ROOM = S - T - 5; // the wall between rooms and porch has its outer face at ROOM
const IN = ROOM - 0.5, COL = 9.8, UP = 4.15, EAVE = 7.05, RIDGE = 8.6;
const WINGS: Side[] = ['+z', '+x', '-z', '-x'];

export const sanctuaryGuestHouse: BuildingDef = {
  id: 'sanctuary-guest-house',
  name: 'Guest house of the sanctuary',
  style: 'Early Hellenistic, Doric',
  date: 'about 300 BC',
  summary:
    'People came to a sanctuary for days at a time, to be healed, to compete or to watch the games, and by the late fourth century BC the larger ones built houses to lodge them. The rooms open only on a court, so that a guest had shade, quiet and one guarded door. ' +
    'The model shows only one quarter of the guest house at Epidauros. That had four such courts, each with its own street door, and 160 rooms on two floors. The other three courts are left out here, and so is the inner door by which this court was joined to one of them. ' +
    'We know of no earlier inn in this district.',
  materials: ['soft limestone (poros)', 'mud brick with clay plaster', 'timber', 'pale fired tiles'],
  modelledOn:
    'The Katagogion at Epidauros, 76.3 m square, of the late fourth or early third century BC. The size, the four courts with Doric porches and the number of rooms come from accounts of its remains. The courts there were joined in pairs, the two northern ones and the two southern ones; the model has a closed wall instead. The upper floor, the timber gallery, the roof, the stair and the exact place of rooms and columns here are restored or assumed. A smaller guest house at Nemea, about 85 by 20 m with 14 rooms, belongs to the same years.',
  influences: ['macedonian-court'],
  lookFor: [
    { label: 'Street door', note: 'One wide door to each quarter. All the other openings to the street are small and high.', at: [0, 2, S + 0.3] },
    { label: 'Doric porch', note: 'Columns without bases on all four sides of the court (a peristyle) keep sun and rain off the doors of the rooms.', at: [-2.4, 3.2, -COL + 0.4] },
    { label: 'Equal rooms', note: 'Each has a single door on the porch and space for a few guests. At Epidauros the rooms were of different sizes. The couches along the walls are assumed.', at: [10.5, 1.4, 16] },
    { label: 'Two materials', note: 'Squared stone carries the ground floor. The upper walls are shown in plastered mud brick, lighter and cheaper, as was usual.', at: [-14, 4.6, S + 0.2] },
    { label: 'Upper gallery', note: 'A timber walk to the rooms of the second floor. Posts and rail are a restoration.', at: [-COL, 5.2, -3] },
  ],
  build(b) {
    const cut = b.cutaway, B = new Bag(b), stone = P.porosStone, mud = P.mudPlaster, wood = P.oak, floor = tint(P.rendzinaSoil, -0.03);
    B.box(-S - 0.3, S + 0.3, 0, 0.1, -S - 0.3, S + 0.3, tint(stone, -0.05));
    B.floor(-COL - 0.5, COL + 0.5, -COL - 0.5, COL + 0.5, 0.14, tint(P.rendzinaSoil, 0.05));
    const s = orderSize(3.2, { order: 'doric', age: 'classical' });
    for (const [q, side] of WINGS.entries()) {
      const front = q === 0, right = q === 1, noUp = cut && front, noRoof = cut && (front || right);
      // rooms on the ground floor: the front wing gives one bay to the entrance passage
      const parts = front ? [-11.1, -6.3, -1.6, 1.6, 7.5] : [-11.1, -4.95, 1.2, 7.35], ups = [-11.1, -4.95, 1.2, 7.35];
      const mid = (list: number[]) => [-S + T, ...list, IN].slice(0, -1).map((a, i, l) => [a, l[i + 1] ?? IN] as const);
      const rooms = mid(parts), upper = mid(ups), gTop = noUp ? 2.5 : UP - 0.25;
      const doorAt = ([a, e]: readonly [number, number]) => (a < -13 ? -12.05 : (a + e) / 2);
      B.at(0, 0, 0, () => {
        // ---- ground floor
        const lights: Gap[] = rooms.filter((_, i) => !front || i !== 3).map(([a, e]) => [(Math.max(a, -17) + e) / 2, 0.45, 2.45, 0.6]);
        const gate: Gap[] = front ? [[0, 2.2, 0.1, 2.9]] : [];
        if (noUp) { B.wall(-S, -1.1, S - T, S, 0.1, gTop, stone); B.wall(1.1, S, S - T, S, 0.1, gTop, stone); }
        else B.wall(-S, S, S - T, S, 0.1, UP, stone, [...lights, ...gate]);
        blocks(B, '+z', S, -S, S, [[0.1, 1.15, 1.45], [1.15, 1.65, 1.2], [1.65, 2.15, 1.3], ...(noUp ? [] : [[3.1, 3.6, 1.25], [3.6, 4.1, 1.4]] as [number, number, number][])], stone, 11 + q, gate.map(([p, w, a, h]) => [p, w + 0.6, a, h + 0.3]));
        const doors: Gap[] = rooms.filter((_, i) => !front || i !== 3).map((r) => [doorAt(r), 1.05, 0.05, 2.1]);
        B.wall(-S + T, IN, IN, ROOM, 0.1, noUp ? gTop : UP - 0.25, stone, noUp ? [...doors.map(([p, w]) => [p, w, 0, 9] as Gap), [0, 2.2, 0, 9]] : [...doors, ...(front ? [[0, 2.2, 0.05, 2.7] as Gap] : [])]);
        for (const p of parts) B.box(p - 0.2, p + 0.2, 0.1, gTop, ROOM, S - T, tint(mud, -0.02));
        B.box(IN, ROOM, 0.1, gTop, ROOM, S - T, stone);
        B.floor(-S + T, IN, ROOM, S - T, 0.13, floor);
        if (front) {
          B.floor(-1.4, 1.4, IN, S, 0.14, P.citadelStone);
          if (!noUp) { B.box(-1.4, 1.4, 3.0, 3.35, S, S + 0.1, tint(stone, 0.04)); }
          B.sym(1.1, S, 0.1, noUp ? 2.5 : 3.0, tint(stone, 0.04));
          for (const x of [-1, 1]) B.box(Math.min(x * 1.02, x * 1.09), Math.max(x * 1.02, x * 1.09), 0.15, 2.4, S - T - 1, S - T, wood);
        }
        for (const [p] of doors) if (!noUp) B.pane('-z', p, -IN - 0.001 + 0.25, 1.05, 0.15, 2.1, p % 2 > 0.9 ? wood : SHADE);
        // couches, a table and a lamp in the rooms that can be seen
        if (noUp) for (const [i, [a, e]] of rooms.entries()) {
          if (i === 3) continue;
          if (i === 2) { // the stair to the upper floor
            for (let k = 0; k < 9; k++) B.box(a + 0.5 + k * 0.42, a + 0.92 + k * 0.42, 0.1, 0.4 + k * 0.24, S - T - 1.3, S - T, wood);
            continue;
          }
          const n = e - a > 5.5 ? 2 : 1;
          for (let k = 0; k < n; k++) B.bed(a + 1.5 + k * 2.3, 0.13, S - T - 0.6, 0, wood, k ? P.frescoOchre : P.frescoRed);
          B.bed(a + 0.75, 0.13, S - T - 2.7, Math.PI / 2, wood, P.frescoRed); B.bed(e - 0.75, 0.13, S - T - 2.4, Math.PI / 2, wood, P.egyptianBlue);
          B.loose(() => { B.box((a + e) / 2 - 0.3, (a + e) / 2 + 0.3, 0.13, 0.6, S - T - 2.6, S - T - 1.9, P.pine); });
        }
        // ---- porch: columns and beam
        B.box(-COL - 0.45, COL + 0.45, 0.1, 0.32, COL - 0.4, COL + 0.45, tint(stone, 0.03));
        B.box(-COL - s.top, COL + s.top, 3.52, 3.84, COL - s.top, COL + s.top, P.stucco, { under: true });
        B.box(-COL - s.top, COL + s.top, 3.84, UP - 0.02, COL - s.top - 0.04, COL + s.top, P.stucco);
        for (let k = 0; k < 29; k++) { const x = -COL + (k * 2 * COL) / 28; B.pane('-z', x, -COL + s.top + 0.06, 0.26, 3.86, 0.25, P.egyptianBlue); }
        B.box(-COL - 0.1, COL + 0.1, UP - 0.04, UP + 0.08, COL - s.top - 0.2, COL + s.top, tint(P.stucco, 0.03), { under: true });
        // ---- upper floor
        if (!noUp) {
          B.box(-S + T, IN, UP - 0.25, UP, ROOM - 0.01, S - T, tint(floor, 0.04));
          B.box(-IN, IN, UP - 0.2, UP, COL, ROOM, wood, { under: true });
          const low = noRoof ? UP + 1.1 : EAVE;
          const win: Gap[] = upper.map(([a, e]) => [(Math.max(a, -17) + e) / 2, 0.7, 1.1, 0.95]);
          B.wall(-S, S, S - 0.5, S, UP, low, mud, noRoof ? [] : win);
          if (!noRoof) for (const [p] of win) B.box(p - 0.35, p + 0.35, UP + 1.1, UP + 2.05, S - 0.3, S - 0.22, tint(wood, -0.03));
          B.box(-S - 0.04, S + 0.04, UP - 0.08, UP + 0.1, S - 0.02, S + 0.07, tint(stone, 0.05));
          B.wall(-S + 0.5, -ROOM, IN + 0.1, ROOM, UP, noRoof ? UP + 2.1 : EAVE, mud);
          B.wall(-ROOM, IN, IN + 0.1, ROOM, UP, noRoof ? UP + 2.1 : EAVE + 0.6, mud, upper.map((r) => [doorAt(r), 0.95, 0, noRoof ? 9 : 2]));
          for (const p of ups) B.box(p - 0.15, p + 0.15, UP, noRoof ? UP + 1.6 : EAVE, ROOM, S - 0.5, tint(mud, -0.03));
          B.box(IN + 0.1, ROOM, UP, noRoof ? UP + 1.6 : EAVE, ROOM, S - 0.5, mud);
          if (noRoof) for (const [i, [a, e]] of upper.entries()) {
            B.bed(a + 1.5, UP, S - 1.15, 0, wood, i % 2 ? P.frescoRed : P.egyptianBlue); B.bed(a + 3.9, UP, S - 1.15, 0, wood, P.frescoOchre);
            B.bed(e - 0.75, UP, S - 3.4, Math.PI / 2, wood, P.frescoRed);
          }
          else for (const r of upper) B.pane('-z', doorAt(r), -IN - 0.1 + 0.14, 0.95, UP, 2, SHADE);
          // timber gallery
          for (const x of row(8, -COL, COL)) B.box(x - 0.09, x + 0.09, UP, noRoof ? UP + 2.2 : 6.7, COL - 0.09, COL + 0.09, wood);
          B.box(-COL, COL, UP + 0.85, UP + 0.95, COL - 0.05, COL + 0.05, wood, { under: true });
          B.box(-COL, COL, UP + 0.45, UP + 0.51, COL - 0.03, COL + 0.03, wood, { under: true });
          B.box(-COL, COL, noRoof ? UP + 2.2 : 6.7, noRoof ? UP + 2.38 : 6.88, COL - 0.1, COL + 0.1, wood, { under: true });
        }
      }, TURN[side]);
    }
    // columns, one for each corner and six between
    for (const x of row(8, -COL, COL)) for (const z of row(8, -COL, COL)) if (Math.abs(x) > COL - 0.1 || Math.abs(z) > COL - 0.1) b.orderColumn(s.r, 3.2, P.stucco, { at: [x, 0.32, z], detail: 'low', ...Q });
    ringRoof(B, {
      X: S, Z: S, ridge: (S - COL) / 2, inner: S - COL, y: EAVE, yIn: 6.88, top: RIDGE, color: P.corinthTile, rows: 1.3, wall: mud,
      sides: cut ? { '-z': [-ROOM, Infinity], '-x': [-Infinity, IN + 0.3] } : { '+z': true, '-z': true, '+x': true, '-x': true },
    });
    // ---- the court: a well, an altar, guests
    b.cyl(0.75, 0.8, stone, { at: [3.4, 0.1, 2.2], segs: 10, ...Q }).cyl(0.5, 0.03, SHADE, { at: [3.4, 0.9, 2.2], segs: 10, ...Q });
    B.lasting(() => { B.box(-1.3, -0.1, 0.1, 1.0, -2.6, -1.8, tint(stone, 0.04)); B.box(-1.4, 0, 1.0, 1.15, -2.7, -1.7, tint(stone, 0.07)); });
    B.flush();
    for (const [x, z] of [[0, 11.4], [-11.4, 0], [11.4, 0], [0, -11.4]]) oilLamp(b, x, 2.7, z, 3.95, 0.14, 2.8);
    people(b, [[-4.6, 0.12, 3.8, P.stucco], [-3.9, 0.12, 4.3, P.frescoRed], [4.3, 0.12, 3.1, P.frescoOchre], [0.6, 0.14, S + 1.0 - 1.8, P.stucco], [-COL - 1.6, UP, -4.2, P.stucco]]);
    for (const [x, z, w, d] of [[-10.2, 16, 17.8, 6.2], [10.2, 16, 17.8, 6.2], [0, -16, 38.2, 6.2], [-16, 0, 6.2, 26], [16, 0, 6.2, 26]] as const) b.collider(w, d, { at: [x, 0, z] });
    b.collider(1.5, 1.5, { at: [3.4, 0, 2.2] });
  },
};
