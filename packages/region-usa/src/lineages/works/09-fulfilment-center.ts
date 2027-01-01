import { P, car, lamp, tint, type BuildingDef, type Builder } from '@ah/kit';
import { lin } from './shared';

// the warehouse: one corner of a much larger building, its tilt-up walls 13.5 m high
const X0 = -30.0;
const X1 = 8.0;
const Z0 = -13.0;
const Z1 = 12.0;
const H = 13.5;

/** A 53-foot trailer backed up to a dock, its nose (with the landing legs) toward +X. */
function trailer(b: Builder, z: number, x0: number, color: number) {
  return b.loose(() => {
    const L = 16.2;
    b.box(L, 2.9, 2.6, color, { at: [x0 + L / 2, 1.2, z] });
    b.box(L, 0.3, 2.4, P.castIron, { at: [x0 + L / 2, 0.9, z] });
    for (const x of [x0 + 1.4, x0 + 2.6]) for (const s of [-1, 1]) b.log(0.5, 0.5, P.timberBlack, { at: [x, 0, z + s * 0.9], axis: 'z', segs: 8 });
    for (const s of [-1, 1]) b.box(0.15, 1.2, 0.15, P.castIron, { at: [x0 + L - 3.0, 0, z + s * 0.9] });
    b.box(L - 0.4, 0.4, 0.04, tint(color, -0.1), { at: [x0 + L / 2, 3.0, z + 1.31], jitter: false });
  });
}

/** A highway tractor (cab-behind-engine) coupled to the trailer whose nose is at x. */
function tractor(b: Builder, x: number, z: number, color: number) {
  return b.loose(() => {
    b.box(6.4, 0.6, 2.4, P.castIron, { at: [x + 2.4, 0.9, z] });
    b.box(2.6, 2.8, 2.5, color, { at: [x + 3.2, 1.2, z] }); // the cab
    b.box(2.0, 1.4, 2.4, color, { at: [x + 5.1, 1.2, z] }); // the hood
    b.box(0.1, 1.0, 2.0, P.glassDark, { at: [x + 4.55, 2.6, z], jitter: false });
    b.box(1.4, 0.9, 2.5, tint(color, -0.06), { at: [x + 1.6, 4.0, z] }); // the sleeper fairing
    for (const s of [-1, 1]) b.cyl(0.12, 3.0, P.stainless, { at: [x + 1.7, 1.6, z + s * 1.3], segs: 6 });
    for (const xx of [x + 0.8, x + 2.0, x + 5.2]) for (const s of [-1, 1]) b.log(0.5, 0.5, P.timberBlack, { at: [xx, 0, z + s * 0.95], axis: 'z', segs: 8 });
  });
}

export const fulfilmentCenter: BuildingDef = {
  id: 'fulfilment-center',
  name: 'Fulfilment center',
  style: 'Contemporary logistics',
  date: 'c. 2016',
  summary:
    'The valley lies on Interstate 78 and the turnpike, within a day’s truck drive, it is often said, of a third of the people of the United States, and when the mills had gone its farmland along the highways filled with warehouses. Online shopping made them fulfilment centers, where goods are stored, picked from shelves by people and robots, packed and sent out within hours. ' +
    'They are among the biggest buildings ever put up in the valley, some covering more than nine hectares (a million square feet), and the plainest: walls of concrete panels cast flat on the floor slab and tilted up into place by crane, a flat roof on steel joists, a coloured stripe for the operator, and a row of truck docks. ' +
    'The only windows are in the small glass office at the corner; the great tank holds water for the sprinklers that a building full of cardboard needs.',
  materials: ['tilt-up concrete panels', 'steel columns and roof joists', 'single-ply roof membrane', 'glass', 'asphalt'],
  modelledOn: 'Generic. The large warehouses and fulfilment centers built along Interstate 78 in the Lehigh Valley from the 2000s; this shows one corner of such a building',
  lookFor: [
    { label: 'Tilt-up concrete panels', note: 'Each wall panel was cast flat on the floor slab, then lifted upright by a crane: the joints between them run floor to roof.', at: [X0 + 9.0, 7.0, Z1 + 0.1] },
    { label: 'Truck docks', note: 'Trailers back up to doors at their floor height, sealed against the weather; a big center has a hundred or more.', at: [X1 + 0.4, 3.2, 4.0] },
    { label: 'Glass office', note: 'The managers’ and drivers’ offices are the only part of the building with windows.', at: [-21.0, 4.0, 16.6] },
    { label: 'Sprinkler tank', note: 'A steel tank of water for the sprinklers: a fire among millions of cardboard boxes would be hard to stop.', at: [22.0, 9.0, -3.4] },
    { label: 'Guard hut', note: 'Every truck is checked in and out at the gate.', at: [25.0, 2.6, 19.6] },
  ],
  influences: ['turnpike'],
  build(b) {
    const panel = b.pick([P.concreteWhite, tint(P.concreteWhite, -0.03), P.porcelainEnamel]);
    const stripe = b.pick([P.cladBlue, P.cladGreen, P.cladRed]);
    const joint = tint(panel, -0.18);
    const W = X1 - X0;
    const D = Z1 - Z0;
    const mx = (X0 + X1) / 2;
    const mz = (Z0 + Z1) / 2;

    // the ground: the truck court in asphalt, the car park and the walks in front
    b.box(60, 0.04, 35, P.tarmac, { at: [0, 0, 4.5], jitter: false });
    b.box(W, 0.06, 1.6, P.paving, { at: [mx, 0, Z1 + 0.8], jitter: false });

    // ---- the warehouse: tilt-up walls with their joints, a stripe, a flat roof with vents and plant
    b.box(W, H, D, panel, { at: [mx, 0, mz] });
    for (const y of [9.6, 10.6]) b.box(W + 0.06, y === 9.6 ? 0.7 : 0.25, D + 0.06, stripe, { at: [mx, y, mz], jitter: false });
    b.box(W, 0.3, D, tint(panel, -0.06), { at: [mx, H, mz] }); // the coping
    for (const x of lin(Math.round(W / 9.5) + 1, X0, X1).slice(1, -1)) {
      for (const s of [-1, 1]) b.box(0.1, H, 0.08, joint, { at: [x, 0, mz + s * (D / 2 + 0.01)], jitter: false });
    }
    for (const z of lin(Math.round(D / 9.5) + 1, Z0, Z1).slice(1, -1)) {
      for (const s of [-1, 1]) b.box(0.08, H, 0.1, joint, { at: [mx + s * (W / 2 + 0.01), 0, z], jitter: false });
    }
    b.box(W - 0.6, 0.1, D - 0.6, P.cladWhite, { at: [mx, H, mz], jitter: false }); // the roof membrane
    for (const x of lin(5, X0 + 4, X1 - 4)) for (const z of lin(3, Z0 + 5, Z1 - 5)) b.box(1.2, 0.5, 2.4, P.glass, { at: [x, H + 0.05, z], mat: 'glass', jitter: false });
    for (const [x, z] of [
      [X0 + 8, Z0 + 3],
      [X1 - 6, Z0 + 4],
    ]) b.box(3.0, 1.6, 2.0, P.aluminium, { at: [x, H, z] });
    // man doors and a fire door on the other walls
    b.panel(1.0, 2.2, tint(panel, -0.1), { at: [X0 + 10.0, 0, Z0], facing: '-z' });
    b.panel(1.0, 2.2, tint(panel, -0.1), { at: [X0, 0, Z0 + 6.0], facing: '-x' });
    b.panel(3.6, 4.2, tint(panel, -0.1), { at: [X0, 0, Z0 + 14.0], facing: '-x' });

    // ---- the truck docks on the east wall: doors with seals and bumpers, trailers backed in
    const docks = lin(5, Z0 + 11.0, Z1 - 1.6);
    for (const z of docks) {
      b.panel(2.8, 3.0, P.aluminium, { at: [X1, 1.2, z], facing: '+x' });
      for (const y of lin(6, 1.6, 3.8)) b.box(0.05, 0.04, 2.6, tint(P.aluminium, -0.12), { at: [X1 + 0.08, y, z], jitter: false });
      b.box(0.5, 3.8, 3.6, P.timberBlack, { at: [X1 + 0.25, 0.8, z] }); // the dock seal
      b.box(0.5, 3.0, 2.6, P.timberBlack, { at: [X1 + 0.25, 1.2, z] });
      b.box(0.4, 0.5, 3.0, P.cladYellow, { at: [X1 + 0.2, 0.5, z] }); // bumpers
      b.box(0.3, 0.6, 0.3, P.cladYellow, { at: [X1 + 4.0, 0, z + 1.8], jitter: false }); // a bollard
    }
    b.box(0.6, 0.6, docks[4] - docks[0] + 4, P.concrete, { at: [X1 + 0.3, 4.6, (docks[0] + docks[4]) / 2] }); // a canopy over the doors
    const tcol = [P.white, P.cladGrey, P.white, P.cladBlue];
    for (const [i, z] of [docks[0], docks[1], docks[3], docks[4]].entries()) trailer(b, z, X1 + 0.5, tcol[i]);
    tractor(b, X1 + 0.5 + 16.2 - 3.6, docks[4], P.cladRed);
    // stripes painted on the truck court
    for (const z of docks) b.box(14.0, 0.02, 0.15, P.cladYellow, { at: [X1 + 9.0, 0.04, z + 2.0], jitter: false });

    // ---- the sprinkler tank and its pump house at the back of the court
    const kx = 22.0;
    const kz = -8.4;
    b.cyl(4.4, 12.0, tint(P.cladWhite, -0.08), { at: [kx, 0, kz], segs: 16 });
    b.cone(4.5, 1.2, tint(P.cladWhite, -0.12), { at: [kx, 12.0, kz], segs: 16 });
    for (const y of [3.0, 6.0, 9.0]) b.cyl(4.45, 0.12, tint(P.cladWhite, -0.2), { at: [kx, y, kz], segs: 16, jitter: false });
    b.beam([kx + 3.6, 0, kz + 2.6], [kx + 3.6, 12.2, kz + 2.6], 0.1, 0.5, P.steel); // the ladder
    b.box(5.0, 3.2, 3.6, panel, { at: [kx - 6.0, 0, kz - 2.6] });
    b.box(5.2, 0.2, 3.8, tint(panel, -0.06), { at: [kx - 6.0, 3.2, kz - 2.6] });
    b.panel(1.0, 2.2, stripe, { at: [kx - 6.0, 0, kz - 0.8], facing: '+z' });

    // ---- the glass office at the front corner: two storeys, a canopy over the entrance
    const ox = -21.0;
    const ow = 14.0;
    const od = 4.6;
    const oz = Z1 + od / 2;
    const oH = 7.6;
    b.box(ow, oH, od, P.glass, { at: [ox, 0, oz], mat: 'glass', jitter: false });
    for (const x of lin(8, ox - ow / 2, ox + ow / 2)) b.box(0.12, oH, 0.12, P.aluminium, { at: [x, 0, Z1 + od], jitter: false });
    for (const z of lin(3, Z1 + 0.2, Z1 + od)) for (const s of [-1, 1]) b.box(0.12, oH, 0.12, P.aluminium, { at: [ox + s * (ow / 2), 0, z], jitter: false });
    b.box(ow + 0.2, 0.5, od + 0.2, P.cladGrey, { at: [ox, 3.6, oz] });
    b.box(ow + 0.6, 0.6, od + 0.6, P.cladGrey, { at: [ox, oH, oz] });
    b.box(5.0, 0.3, 2.2, P.cladGrey, { at: [ox + 3.0, 3.2, Z1 + od + 1.1] });
    b.box(ow * 0.6, 1.2, 0.1, stripe, { at: [ox - 2.0, oH - 1.3, Z1 + od + 0.08], jitter: false });

    // ---- the car park in front, with light poles, and the guard hut and barrier at the truck gate
    for (const [i, x] of lin(6, -28.0, -8.0).entries()) {
      if (i === 2) continue;
      car(b, 'modern', b.pick([P.white, P.cladGrey, P.black, P.cladRed, P.cladBlue, P.aluminium]), [x, 0, 19.2], Math.PI);
    }
    for (const x of lin(7, -29.0, -7.0)) b.box(0.12, 0.02, 4.8, P.white, { at: [x, 0.04, 19.2], jitter: false });
    for (const x of [-23.0, -12.0]) lamp(b, 'modern', [x, 0, 16.8], 0);
    b.group({ at: [25.0, 0, 18.6] }, () => {
      b.box(3.0, 2.8, 2.4, panel, {});
      b.box(3.2, 0.25, 2.6, stripe, { at: [0, 2.8, 0] });
      for (const f of ['+z', '-x', '+x'] as const) {
        const at: [number, number, number] = f === '+z' ? [0, 1.0, 1.2] : f === '+x' ? [1.5, 1.0, 0] : [-1.5, 1.0, 0];
        b.panel(f === '+z' ? 2.2 : 1.6, 1.2, P.glassDark, { at, facing: f, mat: 'glass' });
      }
    });
    b.box(0.3, 1.0, 0.3, P.cladYellow, { at: [22.6, 0, 18.0] });
    b.box(0.12, 0.12, 5.6, P.white, { at: [22.6, 1.0, 15.2] }); // the barrier arm
    for (const z of [17.2, 21.0]) b.box(0.4, 0.15, 0.4, P.cladYellow, { at: [22.6, 0, z] });

    b.collider(W, D, { at: [mx, 0, mz] });
    b.collider(ow, od, { at: [ox, 0, oz] });
    b.collider(9.0, 9.0, { at: [kx, 0, kz] });
  },
};
