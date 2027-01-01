import { P, acacia, tukTuk, utilityPole, type Builder, type BuildingDef } from '@ah/kit';
import { Q, asphaltColliders, asphaltYard, bars, boxes, microbus, shade, soup, strokes, tables, wallRects, type Bx, type Rect } from './shared';

/* The taxi rank's plot (44 x 36, the road in front) a generation later; its asphalt, canopy and ticket office are kept. */
const SHOPS = [P.khedivalOchre, P.stuccoIvory, P.hajjBlue, P.distemperPink, P.concreteRaw];

function buildMicrobusYard(b: Builder): void {
  asphaltYard(b);
  const steelRoof = b.since(2020), tuk = b.since(2008);
  // ---- a wall of raw brick and concrete round three sides, and in front either side of the gate
  const wl: Bx[] = [[0, 0, -17.5, 43.4, 2.4, 0.25], [-21.6, 0, 0, 0.25, 2.4, 35], [21.6, 0, -4.4, 0.25, 2.4, 26.2], [-16.8, 0, 17.4, 9.6, 2.4, 0.25]];
  boxes(b, wl, P.redBrickInfill);
  const pc: Bx[] = [];
  for (let x = -21; x <= 21.2; x += 4.2) pc.push([x, 0, -17.5, 0.35, 2.55, 0.35]);
  for (let z = -13.2; z <= 17; z += 4.3) { pc.push([-21.6, 0, z, 0.35, 2.55, 0.35]); if (z < 9) pc.push([21.6, 0, z, 0.35, 2.55, 0.35]); }
  pc.push([-12.1, 0, 17.4, 0.6, 3, 0.6], [-16.8, 0, 17.4, 0.35, 2.55, 0.35], [2.4, 0, 17.4, 0.6, 3, 0.6]);
  boxes(b, pc, P.concreteRaw);
  boxes(b, wl.map(([x, , z, w, , d]): Bx => [x, 2.4, z, w + 0.06, 0.12, d + 0.06]), P.concreteRaw);

  // ---- lanes of microbuses: a full rank before the canopy, more behind it
  const stripes = [P.steelRoofBlue, P.doorRed, P.berseemGreen, P.steelRoofBlue, P.doorYellow, P.doorRed];
  [-14.6, -11.6, -8.6, -5.6, -2.6].forEach((x, i) => microbus(b, [x, 0.06, 6.6], 0, stripes[i]!, { load: i % 2 ? 0 : 4 }));
  microbus(b, [-3.2, 0.06, 12.6], 0.15, P.berseemGreen, { load: 3 });
  [[-9.4, 0], [-3.4, 1], [2.6, 2], [8.6, 3]].forEach(([x, i]) => microbus(b, [x!, 0.06, -8.4], Math.PI / 2, stripes[(i! + 2) % 6]!, { load: i === 1 ? 4 : 0, color: i === 2 ? P.cream : undefined }));
  [1.6, 5.2, 8.8].forEach((x, i) => microbus(b, [x, 0.06, -13.6], 0, stripes[i]!, { load: i === 1 ? 3 : 0 }));
  boxes(b, Array.from({ length: 6 }, (_, i): Bx => [-16.1 + i * 3, 0.06, 6.6, 0.12, 0.012, 5]), P.doorYellow);

  // ---- the filling station where the one pump used to be: a flat lit canopy, two pumps, a kiosk
  const fx = 13.2, fz = 9.6;
  b.group({ at: [fx, 0, fz] }, () => {
    b.box(12, 0.16, 6.2, P.concrete, { at: [0, 0.06, 0], ...Q });
    b.sym((s) => b.cyl(0.24, 4.7, P.white, { at: [s * 3.6, 0.2, 0], segs: 8 }));
    b.box(13, 0.85, 8.4, P.white, { at: [0, 4.8, 0], ...Q });
    boxes(b, [[0, 5.0, 0, 13.08, 0.4, 8.48]], P.berseemGreen);
    boxes(b, [-4, 0, 4].flatMap((x): Bx[] => [[x, 4.74, -1.8, 1.5, 0.06, 0.6], [x, 4.74, 1.8, 1.5, 0.06, 0.6]]), P.windowLit, { under: true });
    b.sym((s) => {
      b.box(2.4, 0.2, 1.0, P.concreteWhite, { at: [s * 2.1, 0.2, 0], ...Q });
      b.box(0.8, 1.7, 0.5, P.white, { at: [s * 2.1, 0.4, 0], ...Q });
      b.box(0.84, 0.4, 0.54, P.berseemGreen, { at: [s * 2.1, 1.7, 0], ...Q });
      for (const f of ['+z', '-z'] as const) wallRects(b, [[s * 2.1 * (f === '+z' ? 1 : -1), 1.2, 0.55, 0.35]], P.black, [0, 0, f === '+z' ? 0.25 : -0.25], f, 0.02);
    });
  });
  b.light([fx, 0.1, fz], 9, 0xeaf2ff);

  // ---- phone and food shops along the +X wall, facing the yard, under blue plastic sheet
  b.group({ at: [21.2, 0, -7.4], rotY: -Math.PI / 2 }, () => {
    const n = 5, w = 3.4;
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * w;
      b.box(w - 0.04, 3.3, 3.2, SHOPS[i]!, { at: [x, 0.06, 1.6], ...Q });
      wallRects(b, [[x, 0.1, w - 0.7, 2.2]], P.windowLit, [0, 0, 3.2], '+z', 0.03);
      b.loose(() => boxes(b, [[x - 0.7, 0.1, 3.3, 1.2, 0.95, 0.5]], i % 2 ? P.aluminium : P.oak));
      b.box(w - 0.3, 0.72, 0.12, [P.doorRed, P.steelRoofBlue, P.berseemGreen, P.doorYellow, P.hoardingRed][i]!, { at: [x, 2.5, 3.28], glow: true, ...Q });
      strokes(b, w - 0.8, 0.7, i === 3 ? P.black : P.white, [x, 2.51, 3.34], '+z', 2);
    }
    b.box(n * w + 0.4, 0.2, 3.6, P.concreteRaw, { at: [0, 3.36, 1.6], ...Q });
    bars(b, Array.from({ length: 5 }, (_, i) => [[(i - 2) * w + 0.4, 3.5, 1 + (i % 2)], [(i - 2) * w + 0.4, 4.3, 1 + (i % 2)]] as const), 0.025, P.rust);
  });
  shade(b, 16.6, 2.0, 2.5, P.tarpBlue, { at: [16.4, 0, -7.4], rotY: -Math.PI / 2, poles: 5, drop: 0.3, pole: P.steel });
  tables(b, [[15.0, -13.4], [15.0, -2.4]], P.aluminium);
  b.light([16.6, 0, -10.8], 4, 0xe6eeff);
  b.light([16.6, 0, -4], 4, 0xe6eeff);

  // ---- a small tiled prayer room beside the ticket office
  const mx = -7.2, mz = -14.6;
  b.box(5, 0.3, 4.6, P.concreteWhite, { at: [mx, 0.06, mz], ...Q });
  b.box(4.6, 3.3, 4.2, P.white, { at: [mx, 0.36, mz], ...Q });
  boxes(b, [[mx, 0.36, mz, 4.68, 1.5, 4.28]], P.glazeTileGreen);
  b.box(5, 0.22, 4.6, P.concreteWhite, { at: [mx, 3.66, mz], ...Q });
  b.kangura(4.8, 0.5, P.white, { at: [mx, 3.88, mz + 2.15], form: 'stepped', spacing: 0.8, t: 0.2 });
  b.archway(1.5, 2.7, P.white, { at: [mx, 0.36, mz + 2.27], t: 0.24, open: 1.0, openH: 2.3, shape: 'pointed', blind: P.oakDark, surround: P.glazeTileGreen });
  wallRects(b, [[-1.5, 2.0, 0.8, 1.0], [1.5, 2.0, 0.8, 1.0]], P.windowLit, [mx, 0.1, mz + 2.1], '+z', 0.05);
  wallRects(b, [[-0.9, 2.0, 0.8, 1.0], [0.9, 2.0, 0.8, 1.0]], P.windowLit, [mx + 2.3, 0.1, mz], '+x', 0.05);
  boxes(b, [[mx, 4.0, mz + 2.5, 1.5, 0.12, 0.08]], P.berseemGreen, { glow: true });
  boxes(b, [[mx + 3.6, 0.06, mz - 0.4, 1.0, 0.5, 2.6], [mx + 3.2, 0.56, mz - 0.4, 0.2, 0.9, 2.6]], P.tileWhite);

  utilityPole(b, 'concrete', [-20.4, 0, -3], Math.PI / 2, { h: 8.5, wires: 0, lamp: true });
  acacia(b, 5.5, [-18.8, 0, 13.4], { seed: 5 });

  asphaltColliders(b);
  b.collider(43.4, 0.4, { at: [0, 0, -17.5] });
  b.collider(0.4, 35, { at: [-21.6, 0, 0] });
  b.collider(0.4, 26.2, { at: [21.6, 0, -4.4] });
  b.collider(9.6, 0.4, { at: [-16.8, 0, 17.4] });
  b.collider(3.3, 17, { at: [19.6, 0, -7.4] });
  b.collider(4.8, 4.4, { at: [mx, 0, mz] });
  b.sym((s) => b.collider(2.4, 1.0, { at: [fx + s * 2.1, 0, fz] }));
  b.sym((s) => b.collider(0.6, 0.6, { at: [fx + s * 3.6, 0, fz] }));

  // ---- what later years add
  if (tuk) {
    [[0.4, 14.6, 1.4], [-6.6, 14.8, 1.6], [-9.4, 14.6, 1.5]].forEach(([x, z, r], i) => tukTuk(b, [x!, 0.06, z!], r!, { color: [P.black, P.doorRed, P.steelRoofBlue][i], top: [P.doorYellow, P.black, P.black][i] }));
  }
  if (steelRoof) {
    // a second, higher canopy in steel over the front rank, with strip lights
    const x0 = -16.6, x1 = -0.6, out: number[] = [], zc = 6.8;
    const L = x1 - x0, xm = (x0 + x1) / 2;
    const z0 = zc - 3.4, z1 = zc + 3.4, y0 = 4.85, y1 = 5.65;
    out.push(x0, y0, z0, x0, y1, z1, x1, y1, z1, x0, y0, z0, x1, y1, z1, x1, y0, z0);
    out.push(x0, y0 - 0.12, z0, x1, y1 - 0.12, z1, x0, y1 - 0.12, z1, x0, y0 - 0.12, z0, x1, y0 - 0.12, z0, x1, y1 - 0.12, z1);
    {
      boxes(b, [-16.1, -11, -5.8, -1.1].map((x): Bx => [x, 0.06, zc - 2.7, 0.2, 4.7, 0.2]), P.steel);
      boxes(b, [-16.1, -11, -5.8, -1.1].map((x): Bx => [x, 0.06, zc + 2.7, 0.2, 5.3, 0.2]), P.steel);
      boxes(b, [[xm, 4.55, zc - 3.4, L, 0.3, 0.1], [xm, 5.35, zc + 3.4, L, 0.3, 0.1]], P.steelRoofBlue, { under: true });
      boxes(b, [-13.5, -8.5, -3.5].map((x): Bx => [x, 4.78, zc, 1.5, 0.08, 0.14]), P.windowLit, { under: true });
    }
    b.light([-8.6, 0.1, zc], 8, 0xeaf2ff);
    soup(b, out, P.giSheet);
    // the blue sign for the ring road, on two posts by the gate
    boxes(b, [[4.0, 0, 16.9, 0.18, 5.6, 0.18], [8.6, 0, 16.9, 0.18, 5.6, 0.18]], P.steel);
    b.box(5.4, 2.5, 0.12, P.steelRoofBlue, { at: [6.3, 3.4, 16.9], ...Q });
    for (const f of ['+z', '-z'] as const) {
      const at: [number, number, number] = [6.3, 3.4, f === '+z' ? 16.96 : 16.84], w: Rect[] = [[-0.5, 1.75, 3.2, 0.3], [-0.8, 1.1, 2.6, 0.3], [-0.6, 0.45, 3.0, 0.3], [1.9, 0.45, 0.16, 1.5], [1.9, 1.85, 0.5, 0.2]];
      wallRects(b, w, P.white, at, f, 0.02);
    }
  }
}

export const microbusYard: BuildingDef = {
  id: 'microbus-yard',
  name: 'Microbus yard',
  style: 'Informal, concrete and plastic sheet',
  date: '1998',
  summary:
    'The estate cars have grown old, and white vans with fourteen seats have taken over their work. They run all day to the next towns, the villages and the hospital, each owned by a man with a loan to pay. ' +
    'There is still no timetable: a tout shouts the name of a place until the seats are full. The yard is walled now, and every edge of it earns money. There is a filling station, a row of phone shops and a small prayer room. ' +
    'The concrete canopy of the 1960s still stands in the middle, with nobody’s luggage under it, because the buses that needed it have mostly gone.',
  materials: ['reinforced concrete', 'raw brick', 'steel and sheet metal', 'glazed tiles', 'plastic sheet'],
  modelledOn: 'Generic: the microbus yards of Upper Egyptian towns about the year 2000, not one particular yard',
  influences: ['tuk-tuk'],
  revisions: [
    { year: 2008, note: 'Tuk-tuks from India wait at the gate for the last kilometre into the lanes. They came in the early 2000s. A traffic law of 2008 provided for licences, but most have been driven without one.' },
    { year: 2020, note: 'A second canopy in steel covers the front rank, and a blue sign points to the new ring road, which takes the through traffic round the town.' },
  ],
  lookFor: [
    { label: 'Microbuses', note: 'Fourteen seats, most of them bought second-hand or on credit. The fare is passed forward from hand to hand, and the change comes back the same way.', at: [-8.6, 2.2, 8.2] },
    { label: 'Old canopy', note: 'The folded concrete slab of the bus yard of 1965, unchanged on its V-shaped posts.', at: [3, 4.4, 2.6] },
    { label: 'Filling station', note: 'A flat lit roof stands where there was a single pump. Fuel was sold far below its cost for decades, which kept fares low and the roads full.', at: [13.2, 5.3, 13.9] },
    { label: 'Phone shops', note: 'At first they sold calls by the minute. A state mobile network opened in 1996 and private companies took over in 1998, and the shops turned to handsets, cards and repairs.', at: [17.8, 2.9, -7.4] },
    { label: 'Prayer room', note: 'One tiled room with a tap beside it for washing. Drivers keep it up from their own pockets.', at: [-7.2, 3.4, -12.2] },
  ],
  build: buildMicrobusYard,
};
