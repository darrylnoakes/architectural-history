import { P, roofTank, tint, type BuildingDef } from '@ah/kit';
import { STILL, archOutline, flat, rectOutline } from './shared';

/*
 * A mosque in the newer quarters, on a plot 16 x 24 m. The hall fills it from wall to wall; the old
 * shapes (pointed arch, dome, minaret) are put on a concrete frame that does not need them.
 */

const HX = 7.6; // half width
const ZB = -11.6, ZF = 5.2; // the hall, back and front
const F = 4.1, H = 7.8; // first floor, roof

export const colonyMosque: BuildingDef = {
  id: 'colony-mosque',
  name: 'Neighbourhood mosque',
  style: 'Reinforced concrete with revived forms',
  date: 'c. 1986',
  summary:
    'A mosque for the families of a new colony, built bit by bit as money came in: from the Friday collection, from shops let on the street front, and sometimes from men of the quarter working in the Gulf. ' +
    'The structure is an ordinary concrete frame filled with brick, two floors of hall one above the other because the plot is small. The arch, dome and minarets hold nothing up; they are there so that everyone can see what the building is. ' +
    'Paint, glazed bathroom tiles and terrazzo take the place of carved stone, and loudspeakers that of the man who climbed the tower.',
  materials: ['reinforced concrete', 'brick infill, cement plaster and paint', 'glazed ceramic tile', 'terrazzo', 'steel shutters'],
  modelledOn: 'A generic building of the kind put up in towns across Uttar Pradesh from the 1970s on.',
  lookFor: [
    { label: 'Concrete minaret', note: 'A thin tube about 20 m high, cast in lifts. It carries loudspeakers, so nobody needs to climb it.', at: [7.2, 14.6, 6.35] },
    { label: 'Dome in cement', note: 'A shell of concrete painted green, resting on the flat roof slab. The room below it has a flat ceiling.', at: [0, 10.9, 0.3] },
    { label: 'Pointed arches', note: 'The arches are thin panels of concrete between straight columns: a shape remembered, not a way of carrying weight.', at: [0, 3.4, 5.5] },
    { label: 'Washing taps', note: 'A row of taps with a seat before each has replaced the pool in the court. The tank on the roof feeds them.', at: [-6.9, 1.3, 8.0] },
    { label: 'Shops', note: 'Two small shops on the street are let to pay for the lamps and the prayer leader, as the shops under the great mosque have been since 1661.', at: [5.4, 2.9, 11.75] },
  ],
  build(b) {
    const wall = b.pick([P.whiteRender, P.whitewash, tint(P.distemperGreen, 0.14)]), green = P.islamicGreen, slab = P.rccGrey;
    const tile = tint(P.distemperGreen, 0.02), dark = tint(P.cementPatch, -0.3);

    b.box(15.4, 0.35, 23.4, P.cementPatch);
    b.box(14.8, 0.02, 6.2, P.terrazzo, { at: [0, 0.35, 8.2] });
    b.deck(15.4, 23.4, 0.35);

    // ---- the hall: party walls and back in brick, slabs, columns
    b.box(HX * 2, H - 0.35, 0.3, wall, { at: [0, 0.35, ZB + 0.15] });
    b.sym((s) => b.box(0.3, H - 0.35, ZF - ZB - 0.3, wall, { at: [s * (HX - 0.15), 0.35, (ZF + ZB) / 2 + 0.15] }));
    b.box(HX * 2 - 0.6, 0.25, ZF - ZB - 0.6, slab, { at: [0, F - 0.25, (ZF + ZB) / 2] });
    b.box(HX * 2 + 0.3, 0.25, ZF - ZB + 0.2, slab, { at: [0, H, (ZF + ZB) / 2] });
    b.box(HX * 2 - 0.7, 0.03, ZF - ZB - 0.4, P.terrazzo, { at: [0, 0.35, (ZF + ZB) / 2] });
    for (const x of [-2.5, 2.5]) for (const z of [0, -5.8]) b.box(0.35, F - 0.6, 0.35, tile, { at: [x, 0.35, z] });
    b.collider(HX * 2, 0.3, { at: [0, 0, ZB + 0.15] });
    b.sym((s) => b.collider(0.3, ZF - ZB, { at: [s * (HX - 0.15), 0, (ZF + ZB) / 2] }));

    // ---- the front: three pointed arches below, three windows above, a pointed crest in the middle
    b.arcade(14.6, F - 0.35, 3, wall, { at: [0, 0.35, ZF - 0.15], t: 0.3, shape: 'pointed', open: 3.4, openH: 3.15, surround: green });
    b.arcade(14.6, H - F, 3, wall, { at: [0, F, ZF - 0.15], t: 0.3, shape: 'pointed', open: 2.2, openH: 2.5, sill: 0.9, surround: green });
    b.box(14.4, 2.6, 0.06, P.windowDark, { at: [0, F + 0.7, ZF - 0.42] });
    for (const x of [-4.87, 0, 4.87]) flat(b, [-0.55, 0, 0.55].map((d) => rectOutline(x + d, F + 0.9, 0.05, 2.3)).concat([rectOutline(x, F + 2.0, 2.1, 0.05)]), P.white, { at: [0, 0, ZF - 0.36] });
    // a thin flat eave of concrete over the arches
    b.box(15.4, 0.12, 0.95, slab, { at: [0, F - 0.05, ZF + 0.42] });
    // tiles to shoulder height on the piers
    flat(b, [-7.05, -2.43, 2.43, 7.05].map((x) => rectOutline(x, 0.35, Math.abs(x) > 5 ? 0.5 : 1.3, 1.45)), tile, { at: [0, 0, ZF] });
    flat(b, [-7.05, -2.43, 2.43, 7.05].map((x) => rectOutline(x, 1.8, Math.abs(x) > 5 ? 0.5 : 1.3, 0.1)), green, { at: [0, 0, ZF] });
    // parapet and crest
    b.sym((s) => b.box(0.15, 0.9, ZF - ZB, wall, { at: [s * (HX - 0.05), H + 0.25, (ZF + ZB) / 2] }));
    b.box(HX * 2, 0.9, 0.15, wall, { at: [0, H + 0.25, ZB + 0.1] });
    b.extrude([[-7.6, 0], [7.6, 0], [7.6, 0.9], [2.6, 0.9], [2.2, 1.7], [0, 2.7], [-2.2, 1.7], [-2.6, 0.9], [-7.6, 0.9]], 0.18, wall, { at: [0, H + 0.25, ZF - 0.05] });
    flat(b, [rectOutline(-5.1, H + 0.95, 5, 0.12), rectOutline(5.1, H + 0.95, 5, 0.12), archOutline(0, H + 0.45, 2.4, 2.0)], green, { at: [0, 0, ZF + 0.05] });
    // an eight-pointed star
    flat(b, [0, Math.PI / 4].map((t) => [0, 1, 2, 3].map((k): [number, number] => [Math.cos(t + (k * Math.PI) / 2) * 0.55, H + 1.3 + Math.sin(t + (k * Math.PI) / 2) * 0.55])), P.white, { at: [0, 0, ZF + 0.05], z: 0.05 });
    b.sym((s) => b.kangura(4.6, 0.5, wall, { at: [s * 5.1, H + 1.15, ZF - 0.05], spacing: 0.92 }));

    // ---- one dome in cement, a little over the front half of the roof
    b.indoDome(2.7, green, { at: [0, H + 0.25, -2.6], profile: 'bulb', swell: 0.1, rise: 1.2, drum: { h: 1.1, sides: 8, color: wall }, lotus: false, finial: 'crescent', finialColor: P.stainless, segs: 18, rows: 7 });

    // ---- two thin minarets at the front corners
    b.sym((s) => b.minaret(0.55, 19.2, wall, { at: [s * 6.98, 0, ZF + 0.5], form: 'modern', segs: 10, capColor: green, balconyColor: slab, finialColor: P.stainless, speakers: true }));
    b.sym((s) => b.collider(1.1, 1.1, { at: [s * 6.98, 0, ZF + 0.5] }));

    // ---- inside: the niche in the back wall, tiled; mats in rows; a tube light and ceiling fans
    b.archway(2.2, 3.1, tile, { at: [0, 0.38, ZB + 0.4], t: 0.2, open: 1.2, openH: 2.5, shape: 'pointed', blind: green });
    b.stairs(0.7, 0.7, 0.9, 3, P.terrazzo, { at: [1.7, 0.38, ZB + 0.85] });
    b.loose(() => {
      for (const z of [-8.6, -6.6, -4.6, -2.6, -0.6, 1.4]) b.box(13.4, 0.02, 1.15, green, { at: [0, 0.38, z], ...STILL });
    });
    flat(b, [rectOutline(0, 0.8, 5.4, 5.2)], tint(wall, -0.05), { at: [0, 0, ZB], facing: '-z' });
    for (const [x, y] of [[-5.2, 1.9], [5.2, 1.9], [-5.2, 5.4], [5.2, 5.4]] as const) b.window(1.1, 1.3, { at: [x, y, ZB], facing: '-z', frame: slab });

    // ---- the forecourt: taps along one side under a sheet, shops at the street with the gate between them
    b.group({ at: [-HX + 0.1, 0.35, 8.1], rotY: Math.PI / 2 }, () => {
      b.box(5.6, 2.3, 0.2, wall);
      flat(b, [rectOutline(0, 0, 5.6, 1.45)], tile, { z: 0.115 });
      b.box(5.4, 0.12, 0.7, P.terrazzo, { at: [0, 0, 0.45] });
      b.beam([-2.6, 0.95, 0.16], [2.6, 0.95, 0.16], 0.05, 0.05, P.steel);
      for (const x of [-2.2, -1.32, -0.44, 0.44, 1.32, 2.2]) {
        b.box(0.05, 0.12, 0.14, P.stainless, { at: [x, 0.84, 0.22], ...STILL });
        b.box(0.34, 0.32, 0.3, P.terrazzo, { at: [x, 0, 1.1] });
      }
      b.box(5.8, 0.05, 1.5, P.giSheet, { at: [0, 2.35, 0.65], rot: [0.08, 0, 0] });
    });
    b.collider(1.2, 5.6, { at: [-HX + 0.5, 0, 8.1] });
    b.sym((s) => {
      b.box(4.4, 2.9, 2.5, wall, { at: [s * 5.3, 0.2, 10.35] });
      b.box(4.6, 0.14, 3.2, slab, { at: [s * 5.3, 3.1, 10.6] });
      b.collider(4.4, 2.5, { at: [s * 5.3, 0, 10.35] });
      // one shop open, one with its shutter down
      flat(b, [rectOutline(s * 5.3, 0.35, 3.4, 2.3)], s > 0 ? dark : P.giSheet, { at: [0, 0, 11.6] });
      b.box(3.8, 0.42, 0.08, s > 0 ? P.hoardingYellow : P.tarpBlue, { at: [s * 5.3, 2.68, 11.66], ...STILL });
    });
    flat(b, [0.8, 1.15, 1.5, 1.85, 2.2].map((y) => rectOutline(-5.3, y, 3.4, 0.04)), tint(P.giSheet, -0.12), { at: [0, 0, 11.6], z: 0.05 });
    flat(b, [rectOutline(4.6, 1.2, 1.2, 0.08), rectOutline(6.0, 1.7, 1.2, 0.08)], P.pine, { at: [0, 0, 11.6], z: 0.05 });
    b.loose(() => flat(b, [rectOutline(4.3, 1.28, 0.3, 0.3), rectOutline(4.9, 1.28, 0.4, 0.22), rectOutline(5.8, 1.78, 0.5, 0.3)], P.marigold, { at: [0, 0, 11.6], z: 0.06 }));
    b.box(3.2, 0.9, 0.5, P.tungOilWood, { at: [5.3, 0.2, 11.55] });
    // the gate: a pointed arch between the shops, its iron leaves open
    b.archway(6.2, 4.4, wall, { at: [0, 0.2, 11.3], t: 0.35, open: 2.6, openH: 3.4, shape: 'pointed', surround: green });
    b.sym((s) => b.box(1.1, 2.1, 0.06, green, { at: [s * 1.45, 0.35, 10.7], rotY: s * 1.25 }));
    b.box(3.0, 0.2, 0.5, P.cementPatch, { at: [0, 0, 11.85] });

    // ---- on the roof: stair head, water tank
    b.box(2.6, 2.4, 3.4, wall, { at: [-5.6, H + 0.25, -9.2] });
    b.box(3.0, 0.14, 3.8, slab, { at: [-5.6, H + 2.65, -9.2] });
    b.panel(0.9, 1.9, P.doorGreen, { at: [-4.3, H + 0.3, -9.0], facing: '+x' });
    roofTank(b, [-5.6, H + 2.79, -9.3], { r: 0.6, stand: 0.3 });

    // ---- tube lights, and a string of small green lamps on the crest
    const tube = (x: number, y: number, z: number) => { b.box(1.2, 0.07, 0.07, P.windowLit, { at: [x, y, z], ...STILL }); b.light([x, 0.35, z + 0.6], 3.8, 0xdfe8ff); };
    for (const x of [-4.87, 0, 4.87]) tube(x, F - 0.4, ZF - 1.6);
    tube(0, 3.9, 11.55);
    tube(5.3, 2.55, 11.75);
    b.box(1.2, 0.07, 0.07, P.windowLit, { at: [0, 3.6, ZB + 0.45], ...STILL });
    for (let i = 0; i < 9; i++) { const u = (i - 4) / 4; b.box(0.1, 0.1, 0.1, i % 2 ? P.glazeTileGreen : P.windowLit, { at: [u * 2.3, H + 0.3 + 2.68 - Math.abs(u) * 1.0, ZF + 0.08], glow: true, ...STILL }); }
  },
};
