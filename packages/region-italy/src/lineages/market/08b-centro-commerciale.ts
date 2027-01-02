import { P, car, lamp, tint, type Builder, type BuildingDef } from '@ah/kit';

// A shopping centre on a lot of its own by the ring road: up to 62 m along X by 48 m deep, front to +Z.
const SX = 31; // half width of the lot
const SZ = 24; // half depth of the lot
const BX = 27; // half length of the shed
const BZ0 = -17; // back of the shed
const BZ1 = 2; // front of the shed
const H = 7.6; // height of the shed walls
const EW = 6; // half width of the entrance pavilion
const EZ = 6.5; // front of the entrance pavilion
const EH = 7.0; // eaves of the entrance pavilion
const ER = 3.6; // rise of its glazed gable

/** A wire shopping trolley, handle toward local -Z. */
function trolley(b: Builder, at: [number, number, number], rotY: number, handle: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(0.5, 0.42, 0.8, P.aluminium, { at: [0, 0.45, 0] });
      b.box(0.54, 0.05, 0.05, handle, { at: [0, 1.0, -0.46] });
      b.beam([0, 0.08, 0.3], [0, 0.45, 0.3], 0.4, 0.03, P.aluminium);
    });
  });
}

/** A low box lorry backed up to the dock, cab toward local +X. */
function lorry(b: Builder, at: [number, number, number], body: number): void {
  return b.loose(() => {
    b.group({ at }, () => {
      b.box(8.0, 2.9, 2.5, body, { at: [-1.2, 1.0, 0] }); // the box body
      b.box(8.1, 0.25, 2.4, P.iron, { at: [-1.2, 0.75, 0] }); // chassis
      b.box(2.0, 2.3, 2.4, P.cladWhite, { at: [3.9, 0.75, 0] }); // cab
      b.box(0.08, 0.9, 2.0, P.glassDark, { at: [4.92, 1.9, 0], mat: 'glass', glow: false });
      for (const x of [-4.0, -2.8, 3.8]) for (const s of [-1, 1]) b.log(0.48, 0.35, P.black, { at: [x, 0, s * 1.05], segs: 8 });
    });
  });
}

export const centroCommerciale: BuildingDef = {
  id: 'centro-commerciale',
  name: 'Shopping centre (centro commerciale)',
  style: 'Commercial shed with a Postmodern entrance',
  date: 'c. 1992',
  summary:
    'The car takes the town’s shopping out to the ring road. On cheap land beside the tangenziale a developer puts a hypermarket and a gallery of small shops under one roof, with a free car park all round. ' +
    'Italy came to the formula late: the first hypermarkets opened at Castellanza, north-west of Milan, in 1971 and at Carugate, east of it, in 1972, and the commerce law of 1971, which made every large shop need the approval of the region as well as the town, kept them few; only from the late 1980s did shopping centres spread round the provincial capitals. ' +
    'The building is a cheap, windowless shed of precast concrete panels. All its architecture goes into the entrance, a glazed gable on brightly painted steel tubes in the Postmodern manner of the day, and into a sign on a tall mast that drivers can read from the road. ' +
    'The covered market in the centre lost much of its trade to it.',
  materials: ['precast concrete panels', 'steel frame', 'painted steel tubes', 'glass', 'asphalt'],
  lookFor: [
    {
      label: 'Postmodern entrance',
      note: 'A glazed gable held up by steel tubes painted in bright colours: a house-shaped front door for a building with no other face.',
      at: [0, EH + 1.0, EZ + 0.4],
    },
    {
      label: 'Precast concrete panels',
      note: 'The shed is walled in factory-made concrete panels hung on a frame, with only a coloured band along the top to relieve them.',
      at: [-20.0, 3.5, BZ1 + 0.2],
    },
    {
      label: 'Sign on a mast',
      note: 'The name stands on a mast taller than the building so that it can be read from the ring road; it is lit at night.',
      at: [27.6, 17.0, 20.6],
    },
    {
      label: 'Trolley shelter',
      note: 'Trolleys are parked under small roofs among the cars and need a coin to be taken out, so that shoppers bring them back.',
      at: [-5.0, 2.6, 13.2],
    },
    {
      label: 'Car park with young pines',
      note: 'Umbrella pines planted in islands among the parking bays: they will shade the cars when they grow up.',
      at: [16.0, 1.6, 12.0],
    },
  ],
  influences: [],
  build(b) {
    const panel = tint(P.concreteWhite, b.range(-0.03, 0.02));
    const joint = tint(panel, -0.1);
    const [band, tube1, tube2] = b.pick([
      [P.cladGreen, P.cladRed, P.cladBlue],
      [P.cladBlue, P.cladRed, P.cladYellow],
      [P.doorGreen, P.cladYellow, P.cladBlue],
    ]);
    const zc = (BZ0 + BZ1) / 2;

    // ---- the ground: asphalt over the whole lot, a pavement along the front of the shed
    b.box(2 * SX, 0.05, 2 * SZ, P.tarmac, { jitter: false });
    b.box(2 * BX + 2.0, 0.14, 4.0, P.paving, { at: [0, 0, BZ1 + 1.6], jitter: false });

    // ---- the shed: precast panels with their joints, a coloured band at the top, a parapet
    b.box(2 * BX, H, BZ1 - BZ0, panel, { at: [0, 0.05, zc] });
    b.collider(2 * BX, BZ1 - BZ0, { at: [0, 0, zc] });
    b.box(2 * BX + 0.12, 1.0, BZ1 - BZ0 + 0.12, band, { at: [0, H - 1.0, zc] });
    b.box(2 * BX + 0.16, 0.18, BZ1 - BZ0 + 0.16, tube1, { at: [0, H - 1.25, zc] });
    b.box(2 * BX + 0.2, 0.2, BZ1 - BZ0 + 0.2, panel, { at: [0, H + 0.05, zc] }); // coping
    for (let x = -BX + 3.0; x < BX - 1; x += 3.0) {
      if (Math.abs(x) > EW + 0.5) b.box(0.08, H - 1.3, 0.06, joint, { at: [x, 0.15, BZ1 + 0.02], jitter: false });
      b.box(0.08, H - 1.3, 0.06, joint, { at: [x, 0.05, BZ0 - 0.02], jitter: false });
    }
    for (let z = BZ0 + 3.2; z < BZ1 - 1; z += 3.2) for (const s of [-1, 1]) b.box(0.06, H - 1.3, 0.08, joint, { at: [s * (BX + 0.02), 0.05, z], jitter: false });
    b.box(2 * BX, 0.05, BZ1 - BZ0, P.asphalt, { at: [0, H + 0.06, zc] });
    // the glazed ridge over the gallery of shops, plant on the roof
    b.box(9.0, 1.2, BZ1 - BZ0 - 3.0, panel, { at: [0, H, zc - 1.0] });
    b.gable(8.6, BZ1 - BZ0 - 3.0, 2.0, P.glass, { at: [0, H + 1.2, zc - 1.0], ridge: 'z', mat: 'glass', thick: 0.08 });
    for (const [x, z, w] of [[-18, -9, 4.0], [-11, -12, 2.4], [15, -8, 3.2]] as [number, number, number][]) b.box(w, 1.4, 2.4, P.aluminium, { at: [x, H + 0.1, z] });

    // ---- the hypermarket's name on the front, lit at night (letters are blocks of colour, no real brand)
    b.box(14.0, 2.2, 0.2, P.white, { at: [-17.0, 3.9, BZ1 + 0.1] });
    for (let k = 0; k < 9; k++) b.box(1.0, 1.3, 0.1, k % 3 === 2 ? P.neonBlue : P.neonRed, { at: [-21.4 + k * 1.1, 4.35, BZ1 + 0.24] });
    // two shops that open on to the car park, a pharmacy cross
    for (const x of [14.0, 21.0]) {
      b.box(5.6, 2.9, 0.12, P.glassDark, { at: [x, 0.14, BZ1 + 0.04], mat: 'glass' });
      b.box(5.8, 0.6, 0.2, tube2, { at: [x, 3.1, BZ1 + 0.1] });
    }
    b.box(0.9, 0.3, 0.1, P.neonBlue, { at: [21.0, 4.6, BZ1 + 0.06] });
    b.box(0.3, 0.9, 0.1, P.neonBlue, { at: [21.0, 4.3, BZ1 + 0.06] });
    // a canopy along the front over the pavement, on round columns
    for (const s of [-1, 1]) b.box(BX - 1.0 - EW - 0.3, 0.3, 2.6, P.cladWhite, { at: [s * (BX - 1.0 + EW + 0.3) / 2, 3.3, BZ1 + 1.3] });
    for (const x of [-25, -19, -13, -7.5, 7.5, 13, 19, 25]) {
      b.cyl(0.14, 3.2, tube2, { at: [x, 0.14, BZ1 + 2.4], segs: 6 });
      b.collider(0.3, 0.3, { at: [x, 0, BZ1 + 2.4] });
    }

    // ---- the entrance pavilion: a glazed gable on painted steel tubes
    const ez = (BZ1 + EZ) / 2;
    const ed = EZ - BZ1;
    b.extrude([[-EW, 0], [EW, 0], [EW, EH], [0, EH + ER], [-EW, EH]], 0.12, P.glass, { at: [0, 0.14, EZ], mat: 'glass' });
    for (const s of [-1, 1]) b.box(0.12, EH, ed, P.glass, { at: [s * EW, 0.14, ez], mat: 'glass' });
    b.gable(2 * EW, ed, ER, P.glass, { at: [0, EH + 0.14, ez], ridge: 'z', overhang: 0.4, thick: 0.1, mat: 'glass' });
    // the sliding doors and the mat in front of them
    b.box(4.4, 2.6, 0.14, P.glassDark, { at: [0, 0.14, EZ + 0.04], mat: 'glass' });
    b.box(4.6, 0.2, 0.2, P.steel, { at: [0, 2.74, EZ + 0.08] });
    // the tubes: columns at the corners and mullions, a tube along each eave, the ridge and the rafters of the gable
    for (const x of [-EW, -EW / 2, EW / 2, EW]) {
      b.cyl(0.22, EH, Math.abs(x) === EW ? tube1 : tube2, { at: [x, 0.14, EZ + 0.25], segs: 8 });
      b.collider(0.5, 0.5, { at: [x, 0, EZ + 0.25] });
    }
    for (const s of [-1, 1]) {
      b.cyl(0.22, EH, tube1, { at: [s * EW, 0.14, BZ1 + 0.3], segs: 8 });
      b.beam([s * EW, EH + 0.14, BZ1 + 0.3], [s * EW, EH + 0.14, EZ + 0.6], 0.3, 0.3, tube2);
      b.beam([s * (EW + 0.3), EH - 0.1, EZ + 0.6], [0, EH + ER + 0.35, EZ + 0.6], 0.32, 0.32, tube1);
    }
    b.beam([-EW, EH * 0.5 + 0.14, EZ + 0.4], [EW, EH * 0.5 + 0.14, EZ + 0.4], 0.2, 0.2, tube2);
    b.beam([0, EH + ER + 0.3, BZ1 + 0.3], [0, EH + ER + 0.3, EZ + 0.6], 0.26, 0.26, tube2);
    b.panel(1.6, 1.6, tube2, { at: [0, EH + 0.6, EZ + 0.08], facing: '+z', shape: 'circle', depth: 0.06 });
    b.panel(1.2, 1.2, P.white, { at: [0, EH + 0.8, EZ + 0.1], facing: '+z', shape: 'circle', depth: 0.06 }); // the clock
    b.box(0.06, 0.45, 0.05, P.black, { at: [0, EH + 1.4, EZ + 0.2] });
    b.collider(0.1, ed, { at: [-EW, 0, ez] });
    b.collider(0.1, ed, { at: [EW, 0, ez] });

    // ---- the car park: kerbed islands with young umbrella pines, white bays, lamp columns
    const rows: [number, number][] = [[9.6, 1], [23.8, -1]]; // the outer edge of each row of bays, and which way the row runs from it
    for (const [z0, dir] of rows) {
      const zm = z0 + dir * 2.4; // middle of the row
      for (let x = -28.5; x <= 28.6; x += 2.5) {
        if ([-16, 16].some((ix) => Math.abs(x - ix) < 2.0) || (dir > 0 && Math.abs(x) < EW + 1.5)) continue;
        b.box(0.1, 0.02, 4.6, P.white, { at: [x, 0.05, zm], jitter: false });
      }
      for (const ix of [-16, 16]) {
        b.box(3.0, 0.18, 4.8, P.concrete, { at: [ix, 0.05, zm] });
        b.box(2.8, 0.04, 4.6, P.grass, { at: [ix, 0.23, zm], jitter: false });
        b.tree(b.range(3.2, 4.2), { at: [ix, 0.25, zm + 1.0], kind: 'pine' });
        b.tree(b.range(2.8, 3.6), { at: [ix, 0.25, zm - 1.2], kind: 'pine' });
      }
    }
    // a zebra crossing to the doors, lamp columns along the sides of the lot
    for (let k = 0; k < 6; k++) b.box(0.5, 0.02, 3.2, P.white, { at: [-2.5 + k * 1.0, 0.05, EZ + 2.2], jitter: false });
    for (const [x, z] of [[-30.4, 12.0], [-30.4, 21.4], [30.4, 12.0], [30.4, 4.0]] as [number, number][]) lamp(b, 'modern', [x, 0.05, z], x < 0 ? Math.PI / 2 : -Math.PI / 2);

    // cars of the early 1990s in the bays (each seed parks them differently)
    const colours = [P.cladRed, P.white, 0x9aa3a8, P.doorBlue, P.cladYellow, 0x5d6b5a, P.black, 0x8a2f3a];
    const bays = [
      [-27.2, 1], [-24.7, 1], [-22.2, 1], [-19.7, 1], [-12.2, 1], [-9.7, 1], [9.7, 1], [12.2, 1], [19.7, 1], [22.2, 1], [24.7, 1], [27.2, 1],
      [-27.2, -1], [-24.7, -1], [-19.7, -1], [-9.7, -1], [-7.2, -1], [-4.7, -1], [-2.2, -1], [0.3, -1], [2.8, -1], [5.3, -1], [12.2, -1], [19.7, -1], [22.2, -1]
    ] as [number, number][];
    for (const [x, dir] of bays) {
      if (!b.chance(0.75)) continue;
      const z0 = dir > 0 ? 9.6 : 23.8;
      car(b, 'modern', b.pick(colours), [x, 0.05, z0 + dir * 2.4], dir > 0 ? Math.PI : 0);
    }

    // trolley shelters: steel posts, a shallow roof of clear sheet, a row of trolleys nested inside
    for (const [x, z] of [[-5.0, 12.0], [8.6, 21.4]] as [number, number][]) {
      b.group({ at: [x, 0.05, z] }, () => {
        for (const dx of [-0.8, 0.8]) for (const dz of [-2.2, 2.2]) b.box(0.1, 2.3, 0.1, P.steel, { at: [dx, 0, dz] });
        b.box(2.0, 0.1, 4.8, P.glass, { at: [0, 2.3, 0], mat: 'glass', rot: [0, 0, 0.08], glow: false });
        b.box(2.0, 0.3, 0.08, tube1, { at: [0, 2.1, 2.3] });
        for (let i = 0; i < 6; i++) trolley(b, [0, 0, -1.6 + i * 0.6], 0, tube1);
      });
      b.collider(2.0, 4.8, { at: [x, 0, z] });
    }

    // ---- the sign on its mast at the corner of the lot, lit at night
    b.group({ at: [27.6, 0.05, 20.6] }, () => {
      b.box(1.0, 0.5, 1.0, P.concrete);
      b.box(0.5, 14.5, 0.5, P.steel, { at: [0, 0.5, 0] });
      b.box(5.2, 3.6, 0.6, P.white, { at: [0, 14.5, 0] });
      b.box(5.4, 0.3, 0.7, tube1, { at: [0, 18.1, 0] });
      for (const s of [-1, 1]) {
        b.box(4.4, 1.0, 0.06, P.neonRed, { at: [0, 16.6, s * 0.32] });
        b.box(3.2, 0.7, 0.06, P.neonBlue, { at: [0, 15.2, s * 0.32] });
      }
    });
    b.collider(1.0, 1.0, { at: [27.6, 0, 20.6] });

    // ---- the service yard behind: a loading dock with roller doors, a lorry at it
    b.box(18.0, 1.2, 2.0, P.concrete, { at: [-12.0, 0.05, BZ0 - 1.0] });
    b.collider(18.0, 2.0, { at: [-12.0, 0, BZ0 - 1.0] });
    for (const x of [-18.0, -12.0, -6.0]) {
      b.box(3.2, 3.6, 0.08, P.aluminium, { at: [x, 1.25, BZ0 - 0.04] });
      for (const y of [2.15, 3.05, 3.95]) b.box(3.2, 0.04, 0.1, tint(P.aluminium, -0.15), { at: [x, y, BZ0 - 0.06], jitter: false });
    }
    b.box(20.0, 0.2, 2.6, band, { at: [-12.0, 5.2, BZ0 - 1.3] });
    lorry(b, [-12.0, 0.05, BZ0 - 3.6], b.pick([P.white, P.cladWhite, 0xd9d4c6]));
    b.collider(10.0, 2.6, { at: [-12.0, 0, BZ0 - 3.6] });
    // bins and a container for card by the dock
    b.loose(() => {
      b.box(3.0, 1.6, 1.8, P.cladGreen, { at: [5.0, 0.05, BZ0 - 1.4] });
      b.box(1.2, 1.2, 1.0, P.cladGrey, { at: [8.0, 0.05, BZ0 - 0.8] });
    });
  },
};
