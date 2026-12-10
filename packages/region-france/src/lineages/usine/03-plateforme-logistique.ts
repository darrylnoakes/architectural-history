import { P, car, lamp, tint, type BuildingDef } from '@ah/kit';
import { artic, lin, meshFence } from './shared';

// the warehouse: one end of a much longer box, its docks along the front (+Z)
const X0 = -31.6;
const X1 = 12.0;
const Z0 = -21.6;
const Z1 = 0.0;
const H = 12.5;
const DOCK = 1.2; // the warehouse floor, at the height of a trailer bed
const FW = -9.0; // a firewall across the box

export const plateformeLogistique: BuildingDef = {
  id: 'plateforme-logistique',
  name: 'Logistics platform',
  style: 'Contemporary logistics shed',
  date: 'c. 2005',
  summary:
    'From the 1990s the goods for the shops of a whole region pass through great warehouses by the motorways and by-passes: retailers and carriers moved their stock out of the shops and town depots into platforms that take in full lorries, sort the loads and send them on, often overnight. ' +
    'This one, near the rocade, is a box of a size the town has never seen, often several hectares under one roof (only one end of it is shown here): a steel frame clad in insulated panels of grey and white, high enough inside for racks of pallets many levels high, with a row of docks where trailers back up to doors at the height of their floor. ' +
    'Fire is the great danger in a building full of cardboard and plastic, so the floor is divided into cells by firewalls that stand up through the roof, the roof has smoke vents, and a tank holds water for the sprinklers. ' +
    'There are almost no windows; the work goes on under rooflights and lamps, often night and day, and a guard checks each lorry in and out at the gate.',
  materials: ['steel frame', 'insulated steel panels', 'concrete', 'roof membrane', 'asphalt', 'welded-mesh fencing'],
  lookFor: [
    { label: 'Loading docks', note: 'Trailers back up to doors at the height of their floor, sealed round with a black shelter, so pallets roll straight in and out.', at: [-12.3, DOCK + 3.2, 0.6] },
    { label: 'Firewall', note: 'A wall that will stand through a fire divides the warehouse into cells; it rises above the roof and stands out from the walls so the flames cannot get round it.', at: [FW, H + 1.0, 0.4] },
    { label: 'Sprinkler tank', note: 'A steel tank holds the water for the sprinklers in the roof, with its own pumps beside it.', at: [24.0, 9.0, -8.8] },
    { label: 'Office block', note: 'The only part with windows: offices for the managers and a waiting room for the drivers, at the corner by the car park.', at: [22.3, 4.0, -1.0] },
    { label: 'Guard post', note: 'Every lorry stops at the barrier to be checked in and sent to its dock.', at: [26.0, 2.6, 19.0] },
  ],
  build(b) {
    const white = b.pick([P.cladWhite, tint(P.cladWhite, -0.03)]);
    const grey = b.pick([P.cladGrey, tint(P.cladGrey, 0.08)]);
    const stripe = b.pick([P.cladBlue, P.cladGreen, P.cladRed]);
    const joint = tint(white, -0.12);
    const W = X1 - X0;
    const D = Z1 - Z0;
    const mx = (X0 + X1) / 2;
    const mz = (Z0 + Z1) / 2;

    // the ground: the truck court and the car park in asphalt, verges of grass at the edges
    b.box(64, 0.04, 44, P.tarmac, { jitter: false });
    b.box(9.0, 0.06, 44, P.grass, { at: [27.5, 0, 0], jitter: false });
    b.box(10.2, 0.07, 17.0, P.tarmac, { at: [26.8, 0, 1.6], jitter: false }); // the staff car park
    b.box(7.0, 0.07, 6.0, P.tarmac, { at: [27.5, 0, 18.8], jitter: false }); // the gate lane

    // ---- the box: a grey plinth, white panels with their joints, a stripe, a flat roof
    b.box(W, 3.0, D, grey, { at: [mx, 0, mz] });
    b.box(W - 0.04, H - 3.0, D - 0.04, white, { at: [mx, 3.0, mz] });
    for (const y of lin(6, 4.5, H - 1.5)) {
      b.box(W + 0.04, 0.06, 0.04, joint, { at: [mx, y, Z1 + 0.01], jitter: false });
      b.box(W + 0.04, 0.06, 0.04, joint, { at: [mx, y, Z0 - 0.01], jitter: false });
      b.box(0.04, 0.06, D + 0.04, joint, { at: [X1 + 0.01, y, mz], jitter: false });
    }
    b.box(W + 0.06, 0.6, D + 0.06, stripe, { at: [mx, H - 1.0, mz], jitter: false });
    b.box(W + 0.1, 0.4, D + 0.1, grey, { at: [mx, H, mz] }); // the parapet
    b.box(W - 0.4, 0.06, D - 0.4, tint(P.cladGrey, 0.25), { at: [mx, H + 0.2, mz], jitter: false }); // the membrane
    // smoke vents: rows of rooflights that open in a fire
    for (const x of lin(7, X0 + 3.0, X1 - 3.0)) {
      if (Math.abs(x - FW) < 1.5) continue;
      for (const z of lin(3, Z0 + 4.0, Z1 - 4.0)) b.box(1.4, 0.45, 2.6, P.glass, { at: [x, H + 0.2, z], mat: 'glass', jitter: false });
    }
    for (const [x, z] of [[X1 - 6, Z0 + 3.0], [X0 + 8, Z0 + 3.5]] as [number, number][]) b.box(3.0, 1.6, 2.0, P.aluminium, { at: [x, H + 0.2, z] });
    // the firewall: through the roof and out beyond the walls
    b.box(0.5, H + 1.0, D + 0.8, P.concrete, { at: [FW, 0, mz] });
    b.box(0.7, 0.12, D + 0.8, P.concreteDark, { at: [FW, H + 1.0, mz], jitter: false });
    // the end wall toward the yard: a fire door and a door for the forklifts
    b.panel(1.0, 2.2, grey, { at: [X1, 0, Z0 + 4.0], facing: '+x' });
    b.panel(4.0, 4.5, P.aluminium, { at: [X1, 0, Z0 + 9.0], facing: '+x' });
    b.panel(1.0, 2.2, grey, { at: [mx, 0, Z0], facing: '-z' });
    b.collider(W, D, { at: [mx, 0, mz] });

    // ---- the docks along the front: doors at trailer height, black shelters, yellow bumpers
    const docks = lin(10, X0 + 3.0, X1 - 4.0).filter((x) => Math.abs(x - FW) > 1.8);
    for (const x of docks) {
      b.panel(3.0, 3.0, P.aluminium, { at: [x, DOCK, Z1], facing: '+z', depth: 0.06 });
      for (const y of lin(5, DOCK + 0.6, DOCK + 2.4)) b.panel(3.0, 0.04, tint(P.aluminium, -0.15), { at: [x, y, Z1], facing: '+z', depth: 0.08 });
      b.box(3.8, 0.5, 0.5, P.timberBlack, { at: [x, DOCK + 3.0, Z1 + 0.25] }); // the shelter head
      b.sym((s) => b.box(0.4, 3.0, 0.5, P.timberBlack, { at: [x + s * 1.7, DOCK, Z1 + 0.25] }));
      b.sym((s) => b.box(0.3, 0.45, 0.3, P.timberBlack, { at: [x + s * 1.1, DOCK - 0.5, Z1 + 0.15] })); // bumpers
      b.box(3.4, DOCK, 0.2, P.concrete, { at: [x, 0, Z1 + 0.1] });
      b.box(0.4, 0.02, 12.0, P.cladYellow, { at: [x + 2.0, 0.04, Z1 + 6.5], jitter: false }); // lines
    }
    b.box(W - 1.0, 0.5, 1.4, grey, { at: [mx, DOCK + 3.9, Z1 + 0.7] }); // a canopy over the docks
    // trailers backed in, one left on its legs, tractors of several colours
    const tc = [P.white, P.cladRed, P.doorBlue, P.white, P.cladGreen];
    const used = [0, 1, 3, 6, 7];
    used.forEach((k, i) => {
      if (k >= docks.length) return;
      artic(b, [docks[k], 0, Z1 + 0.6], 0, i % 2 ? P.cladWhite : tint(P.cladGrey, 0.3), tc[i], { noCab: i === 2 });
      b.collider(2.6, i === 2 ? 13.8 : 17.8, { at: [docks[k], 0, Z1 + 0.6 + (i === 2 ? 6.9 : 8.9)] });
    });

    // ---- the office block at the corner: two storeys, glass and grey panels, a canopy
    const ox = 17.0;
    const oz = -2.0;
    const OW = 10.0;
    const OD = 10.0;
    const OH = 8.0;
    b.box(OW, OH, OD, grey, { at: [ox, 0, oz] });
    b.box(OW - 2.0, OH - 1.6, 0.1, P.glassDark, { at: [ox + 1.0, 0.5, oz + OD / 2 + 0.02], mat: 'glass', jitter: false });
    b.box(0.1, OH - 1.6, OD - 2.0, P.glassDark, { at: [ox + OW / 2 + 0.02, 0.5, oz - 1.0], mat: 'glass', jitter: false });
    for (const x of lin(7, ox - 3.0, ox + 5.0)) b.box(0.1, OH - 1.6, 0.16, P.aluminium, { at: [x, 0.5, oz + OD / 2 + 0.06], jitter: false });
    for (const z of lin(7, oz - 5.0, oz + 3.0)) b.box(0.16, OH - 1.6, 0.1, P.aluminium, { at: [ox + OW / 2 + 0.06, 0.5, z], jitter: false });
    b.box(OW + 0.1, 0.5, OD + 0.1, white, { at: [ox, 3.6, oz], jitter: false }); // the floor band
    b.box(OW + 0.3, 0.6, OD + 0.3, stripe, { at: [ox, OH, oz] });
    b.box(5.0, 0.3, 3.0, white, { at: [ox + OW / 2 + 1.4, 3.0, oz + 2.0], rotY: Math.PI / 2 }); // the entrance canopy
    b.sym((s) => b.cyl(0.08, 3.0, P.steel, { at: [ox + OW / 2 + 2.6, 0, oz + 2.0 + s * 2.2], segs: 6 }));
    b.collider(OW, OD, { at: [ox, 0, oz] });

    // ---- the sprinkler tank and its pump house, behind
    const kx = 24.0;
    const kz = -13.6;
    b.cyl(4.6, 11.0, tint(P.cladGreen, 0.1), { at: [kx, 0, kz], segs: 16 });
    b.cone(4.7, 1.0, tint(P.cladGreen, 0.02), { at: [kx, 11.0, kz], segs: 16 });
    for (const y of [3.0, 6.0, 9.0]) b.cyl(4.65, 0.1, tint(P.cladGreen, -0.12), { at: [kx, y, kz], segs: 16, jitter: false });
    b.beam([kx - 4.7, 0, kz + 1.0], [kx - 4.7, 11.3, kz + 1.0], 0.5, 0.1, P.steel); // the ladder
    const px = 16.4;
    const pz = -16.6;
    b.box(4.2, 3.2, 3.4, white, { at: [px, 0, pz] });
    b.box(4.4, 0.3, 3.6, grey, { at: [px, 3.2, pz] });
    b.panel(1.0, 2.2, grey, { at: [px + 2.1, 0, pz], facing: '+x' });
    b.box(2.6, 0.3, 0.3, P.cladRed, { at: [X1 + 1.2, 0.6, pz], jitter: false }); // the main to the sprinklers
    b.box(1.6, 0.3, 0.3, P.cladRed, { at: [px + 2.9, 0.6, pz + 1.0], jitter: false });
    b.collider(9.4, 9.4, { at: [kx, 0, kz] });
    b.collider(4.2, 3.4, { at: [px, 0, pz] });

    // ---- the staff car park, the guard post and barrier at the gate, the fence round it all
    for (const [i, z] of lin(5, -5.0, 8.0).entries()) {
      if (i === 2) continue;
      car(b, 'modern', b.pick([P.white, P.cladGrey, P.black, P.cladRed, P.doorBlue, P.aluminium]), [29.2, 0.07, z], -Math.PI / 2);
    }
    for (const z of lin(6, -6.6, 9.6)) b.box(4.4, 0.02, 0.1, P.white, { at: [29.4, 0.08, z], jitter: false });
    b.group({ at: [26.0, 0, 17.6] }, () => {
      b.box(3.2, 2.8, 2.6, white, {});
      b.box(3.6, 0.3, 3.0, stripe, { at: [0, 2.8, 0] });
      b.panel(2.4, 1.1, P.glassDark, { at: [0, 1.1, 1.3], facing: '+z', mat: 'glass' });
      b.panel(1.8, 1.1, P.glassDark, { at: [-1.6, 1.1, 0], facing: '-x', mat: 'glass' });
      b.panel(1.8, 1.1, P.glassDark, { at: [1.6, 1.1, 0], facing: '+x', mat: 'glass' });
    });
    b.collider(3.2, 2.6, { at: [26.0, 0, 17.6] });
    b.box(0.35, 1.0, 0.35, P.cladYellow, { at: [24.0, 0, 18.4] });
    b.box(5.4, 0.12, 0.12, P.white, { at: [21.2, 1.0, 18.4], jitter: false }); // the barrier arm
    for (const x of [19.4, 21.0, 22.6]) b.box(0.6, 0.13, 0.13, P.cladRed, { at: [x, 1.0, 18.4], jitter: false });
    const fence = 0x3f6650;
    meshFence(b, -31.8, 21.7, 17.8, 21.7, 2.0, fence);
    meshFence(b, 30.6, 21.7, 31.8, 21.7, 2.0, fence);
    meshFence(b, 31.8, 21.7, 31.8, -21.7, 2.0, fence);
    meshFence(b, 31.8, -21.7, X1 + 0.4, -21.7, 2.0, fence);
    meshFence(b, -31.8, 21.7, -31.8, Z1 + 0.6, 2.0, fence);
    for (const [x, z] of [[-24.0, 20.6], [-4.0, 20.6], [14.0, 20.6], [22.0, 6.0]] as [number, number][]) lamp(b, 'modern', [x, 0.05, z], Math.PI);
  },
};
