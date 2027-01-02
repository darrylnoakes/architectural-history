import { P, datePalm, mix, sycamoreFig, utilityPole, waterJars, type Builder, type BuildingDef } from '@ah/kit';
import { Q, asphaltColliders, asphaltYard, bales, bars, boxes, estateCar, roundBus, shade, strokes, tables, turned, wallRects, type Bx } from './shared';

/*
 * Stands alone on 44 x 36, with the main road in front (+Z). The asphalt, the concrete canopy and the ticket
 * office come from shared.ts and are the same pieces in the microbus yard that follows.
 */

function buildTaxiRank(b: Builder): void {
  asphaltYard(b);
  // a kerb of whitewashed stones round the yard, open to the road
  const st: Bx[] = [];
  for (let x = -21; x <= 21.1; x += 1.4) st.push([x, 0, -17.4, 0.55, 0.4, 0.45]);
  for (let z = -16; z <= 16; z += 1.6) st.push([-21.4, 0, z, 0.45, 0.4, 0.55], [21.4, 0, z, 0.45, 0.4, 0.55]);
  boxes(b, st, P.whitewashAged);
  // painted bays for the cars
  boxes(b, Array.from({ length: 7 }, (_, i): Bx => [-14.4 + i * 3.4, 0.06, 7.2, 0.12, 0.012, 5]), P.white);

  // ---- six estate cars nose-out, two buses behind the canopy
  const paint = [P.white, mix(P.steelRoofBlue, P.white, 0.45), P.cream, P.white, mix(P.berseemGreen, P.white, 0.6), P.cream];
  paint.forEach((c, i) => estateCar(b, [-12.7 + i * 3.4, 0.06, 7.1], 0, c, { load: [4, 5, 3, 0, 4, 0][i] }));
  roundBus(b, [-5.4, 0.06, -9.4], Math.PI / 2, P.steelRoofBlue, P.cream);
  roundBus(b, [6.6, 0.06, -9.4], Math.PI / 2, P.doorRed, P.cream);
  // bundles waiting on the canopy's kerb
  bales(b, [[-7, 0.24, -1.2], [-6.2, 0.24, -2], [2.4, 0.24, -1.6], [7.4, 0.24, -1.4]], P.linenSail, 0.8, 0.5, 0.6);
  b.loose(() => boxes(b, [[-8.0, 0.24, -1.6, 0.7, 0.45, 0.4], [3.4, 0.24, -1.5, 0.75, 0.5, 0.4]], P.doorRed));

  // ---- the tea stall under a reed roof
  b.group({ at: [17, 0, -10.6], rotY: -Math.PI / 2 }, () => {
    b.box(5.2, 2.5, 2.6, P.limewashNile, { at: [0, 0.06, -1.4], ...Q });
    b.box(5.6, 0.16, 3, P.concrete, { at: [0, 2.56, -1.4], ...Q });
    wallRects(b, [[-0.8, 1.05, 2.6, 1.15]], P.windowDark, [0, 0.06, -0.1], '+z', 0.03);
    wallRects(b, [[1.75, 0, 0.9, 2.0]], P.hajjBlue, [0, 0.06, -0.1], '+z', 0.03);
    boxes(b, [[-0.8, 1.02, 0.12, 2.9, 0.08, 0.5]], P.oak, { under: true });
    b.loose(() => turned(b, [[0.16, 0], [0.18, 0.28], [0.08, 0.4], [0, 0.42]], 7, [[-1.5, 1.1, 0.12], [-1.0, 1.1, 0.12]], P.aluminium));
  });
  shade(b, 7, 4, 2.9, P.reedMat, { at: [13.6, 0, -10.6], rotY: -Math.PI / 2, poles: 3, drop: 0.25 });
  tables(b, [[13.4, -12.6], [13.2, -10.2], [13.4, -8.0]], P.bronze);
  b.light([14.4, 0, -10.6], 3.6, 0xffdca0);

  // ---- the petrol pump on its island, with a hut
  b.box(4.4, 0.2, 1.5, P.concrete, { at: [15, 0.06, 6.4], ...Q });
  b.box(0.75, 1.75, 0.55, P.doorRed, { at: [14.2, 0.26, 6.4], ...Q });
  b.box(0.8, 0.32, 0.6, P.white, { at: [14.2, 2.01, 6.4], glow: true, ...Q });
  for (const f of ['+z', '-z'] as const) wallRects(b, [[0, 1.5, 0.5, 0.36]], P.white, [14.2, 0, f === '+z' ? 6.675 : 6.125], f, 0.02);
  bars(b, [[[14.6, 1.3, 6.4], [14.85, 0.6, 6.5]], [[14.85, 0.6, 6.5], [14.65, 1.6, 6.6]]], 0.03, P.black);
  b.loose(() => turned(b, [[0.29, 0], [0.29, 0.85], [0, 0.85]], 8, [[16.1, 0.26, 6.1], [16.7, 0.26, 6.6]], P.steelRoofBlue));
  b.box(2.6, 2.5, 2.6, P.stuccoIvory, { at: [19, 0.06, 6.4], ...Q });
  b.box(3.2, 0.16, 3.2, P.concrete, { at: [19, 2.56, 6.4], ...Q });
  wallRects(b, [[0, 1.05, 1.3, 1]], P.windowDark, [17.7, 0.06, 6.4], '-x', 0.03);
  wallRects(b, [[0, 0, 0.9, 2]], P.shutterGreenNile, [19, 0.06, 7.7], '+z', 0.03);

  waterJars(b, [-19.4, 0.06, 6], Math.PI / 2, { kind: 'zir', n: 3, roof: true });
  sycamoreFig(b, 7.5, [-18.6, 0, 11.6], { seed: 5 });
  datePalm(b, 9, [18.4, 0, 14.0], { seed: 6 });
  utilityPole(b, 'timber', [-20.4, 0, -3], Math.PI / 2, { h: 7.5, wires: 0, lamp: true });
  // a board at the road with the towns' names as strokes
  boxes(b, [[-9, 0, 15.6, 0.12, 3.4, 0.12], [-5, 0, 15.6, 0.12, 3.4, 0.12]], P.steel);
  b.box(4.4, 1.5, 0.1, P.white, { at: [-7, 1.9, 15.6], ...Q });
  for (const f of ['+z', '-z'] as const) strokes(b, 4, 1.4, P.black, [-7, 1.95, f === '+z' ? 15.65 : 15.55], f, 3);

  asphaltColliders(b);
  b.collider(2.8, 5.4, { at: [18.4, 0, -10.6] });
  b.collider(2.7, 2.7, { at: [19, 0, 6.4] });
  b.collider(4.4, 1.5, { at: [15, 0, 6.4] });
}

export const taxiRank: BuildingDef = {
  id: 'taxi-rank',
  name: 'Taxi rank and bus yard',
  style: 'Concrete modern, 1960s',
  date: '1965',
  summary:
    'The road along the valley has been surfaced, and a car needs no timetable. Long French estate cars, Peugeots, stand in a row under the board of towns. They leave when seven passengers are aboard, or when somebody pays for the empty seats. ' +
    'The driver calls out where he is going, a boy ropes the bundles on the roof, and you sit in the back row if you came last. Two country buses take the heavier loads and those with more time than money. ' +
    'Many towns were given a yard of this kind: a ticket office, a floor of asphalt and one long concrete canopy, thin and tipped up at the edges, which cost little and looked like the future.',
  materials: ['reinforced concrete', 'asphalt', 'plastered brick', 'steel', 'reed mats'],
  modelledOn: 'Generic: the shared-taxi and bus yards of provincial towns in the 1960s, not one particular yard',
  lookFor: [
    { label: 'Peugeot estate cars', note: 'First the 403 and 404, later the 504, which was also assembled in Cairo. With a third row of seats each takes seven passengers, and so many worked this trade that a shared taxi was simply called a Peugeot.', at: [-5.9, 1.8, 8.6] },
    { label: 'Concrete canopy', note: 'A slab about as thick as a hand is long, folded like a book and carried on V-shaped posts. Rain is so rare that nobody worried much where it would run.', at: [3, 4.4, 2.6] },
    { label: 'Country buses', note: 'Rounded bodies of the time, often built on an imported frame. Sacks, crates and sometimes poultry rode on the roof.', at: [6.6, 3.2, -8.2] },
    { label: 'Water jars', note: 'Porous jars in a stand, kept filled for anyone who is thirsty. Water that seeps through the clay evaporates and cools the rest. To provide it is an act of charity.', at: [-19.2, 1.4, 6] },
    { label: 'Tea stall', note: 'Black tea, boiled with a great deal of sugar, for drivers who may wait hours for the seventh passenger.', at: [16.6, 2.0, -10] },
  ],
  build: buildTaxiRank,
};
