import { P, linspace, tint, type Builder, type BuildingDef } from '@ah/kit';
import { bicycle, lorry, mulberryTree, strokes } from './shared';

/*
 * A township enterprise among the fields, about 1985 (stands alone, 36 × 26): a two-storey block of
 * brick and precast concrete with steel windows and its name painted across the front, an outside
 * stair, a small boiler house and its chimney, a yard of bales and drums with a lorry and a walking
 * tractor, a low wall and a gate on the road; paddy behind, mulberry along one side.
 */

/** A walking tractor (shoulijia) hitched to a small trailer, along local Z, the engine at +Z. */
function walkingTractor(b: Builder, at: [number, number, number], rotY: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.sym((s) => b.log(0.42, 0.2, 0x1d1d1f, { at: [s * 0.55, 0, 1.6], segs: 8 }));
      b.box(0.6, 0.5, 0.9, 0x3a6b4a, { at: [0, 0.45, 1.6] }); // the engine
      b.box(0.35, 0.3, 0.35, 0x2a2a2c, { at: [0, 0.95, 1.85] });
      b.cyl(0.05, 0.5, P.castIron, { at: [0.2, 1.0, 1.4], segs: 5 }); // the exhaust
      b.sym((s) => b.beam([s * 0.25, 0.8, 2.0], [s * 0.35, 1.05, 3.1], 0.05, 0.05, P.castIron)); // the handlebars
      b.box(1.5, 0.12, 2.0, tint(P.tungOilWood, -0.05), { at: [0, 0.55, -0.1] }); // the trailer
      b.box(1.5, 0.4, 0.06, tint(P.tungOilWood, -0.05), { at: [0, 0.67, -1.1] });
      b.sym((s) => b.box(0.06, 0.4, 2.0, tint(P.tungOilWood, -0.05), { at: [s * 0.75, 0.67, -0.1] }));
      b.sym((s) => b.log(0.32, 0.15, 0x1d1d1f, { at: [s * 0.85, 0, -0.2], segs: 8 }));
      b.box(1.2, 0.5, 1.4, P.white, { at: [0, 0.67, -0.2] }); // a load of sacks
    });
  });
}

export const townshipWorkshop: BuildingDef = {
  id: 'township-workshop',
  name: 'Township silk workshop',
  style: 'Reform era, vernacular industrial',
  date: 'c. 1985',
  summary:
    'After 1978 the townships and villages of southern Jiangsu set up their own factories, owned by the collective and run by local cadres (the “Sunan model”), and by the mid-1980s they rivalled the state mills in many trades, silk reeling and weaving among them. ' +
    'They were built quickly and cheaply by local builders, among the paddy fields: brick walls, floors of precast concrete planks, steel windows, a flat roof, the enterprise’s name painted large across the front. ' +
    'Cocoons came from the farms round about, machines were often second-hand from the state factories, and the workers were the farmers’ sons and daughters, “leaving the land but not the village”.',
  materials: ['brick', 'precast concrete planks', 'cement render', 'steel-framed windows', 'asbestos-cement sheet'],
  modelledOn: 'Generic: the township enterprises of the Sunan region (Suzhou, Wuxi and Changzhou) in the 1980s',
  lookFor: [
    { label: 'Painted name', note: 'The enterprise’s name in big red characters on a white band across the front, the commonest sign of the 1980s.', at: [-4, 7.4, -0.7] },
    { label: 'Steel windows', note: 'Rows of steel-framed windows of small panes, painted green, lighting the reeling and weaving floors.', at: [-9.2, 4.9, -0.9] },
    { label: 'Outside stair', note: 'A concrete stair up the end of the block to an open walkway, cheaper than a stair inside.', at: [6.9, 2.6, -4.2] },
    { label: 'Boiler chimney', note: 'A small boiler for the steam of the reeling basins, with a thin chimney of steel.', at: [12.4, 13, -9.4] },
    { label: 'Walking tractor', note: 'A two-wheeled tractor hitched to a trailer: in the 1980s the lorry of the countryside, carrying sacks of cocoons to the works.', at: [-11, 1.2, 4.6] },
  ],
  build(b) {
    const brick = b.pick([P.brickRed, tint(P.brickRed, -0.04), P.greyBrick]);
    const render = P.cementRender;
    const sash = tint(P.doorGreen, 0.06);

    // ---- the ground: paddy behind, a concrete yard inside a low wall, a strip of road verge in front
    b.box(36, 0.04, 26, P.grassDry, { at: [0, 0, 0], jitter: false });
    b.box(36, 0.06, 3.0, P.paddyWater, { at: [0, 0, -11.5], jitter: false });
    for (const x of linspace(24, -17.5, 17.5)) b.box(0.5, 0.3, 2.8, P.paddy, { at: [x, 0, -11.5], jitter: false });
    b.box(30, 0.05, 19.4, tint(P.concrete, -0.06), { at: [-1, 0, 0.3], jitter: false });
    for (const z of linspace(7, -11.6, 11.6)) mulberryTree(b, [16.6, 0, z], 2.6);

    // ---- the wall round the yard, and the gate on the road
    const wz = 10.0;
    const wallH = 1.9;
    b.box(14, wallH, 0.24, render, { at: [-9, 0, wz] });
    b.box(9.0, wallH, 0.24, render, { at: [9.5, 0, wz] });
    b.box(0.24, wallH, 19.6, render, { at: [-16, 0, 0.2] });
    b.box(0.24, wallH, 19.6, render, { at: [14, 0, 0.2] });
    b.box(30, wallH, 0.24, render, { at: [-1, 0, -9.6] });
    b.sym((s) => b.box(0.8, 2.6, 0.8, brick, { at: [2.5 + s * 2.9, 0, wz] }));
    b.box(0.5, 2.0, 0.06, P.white, { at: [-0.7, 0.4, wz + 0.43] });
    strokes(b, 0.4, 1.9, P.black, { at: [-0.7, 0.45, wz + 0.47], n: 7, vertical: true });
    for (const x of linspace(8, 0.2, 4.8)) b.box(0.04, 1.6, 0.04, P.castIron, { at: [x, 0, wz], jitter: false });
    b.box(4.6, 0.06, 0.06, P.castIron, { at: [2.5, 1.5, wz], jitter: false });

    // ---- the workshop: two storeys of brick and precast floors, a flat roof behind a parapet
    const x0 = -14, x1 = 6, zb = -9.2, zf = -0.8, fl = 3.5;
    const W = x1 - x0, D = zf - zb, xc = (x0 + x1) / 2, zc = (zb + zf) / 2;
    b.box(W, fl * 2, D, brick, { at: [xc, 0, zc] });
    for (const y of [0, fl, fl * 2]) b.box(W + 0.16, 0.3, D + 0.16, P.concrete, { at: [xc, y, zc] });
    b.box(W + 0.16, 0.9, D + 0.16, brick, { at: [xc, fl * 2 + 0.3, zc] });
    b.box(W + 0.26, 0.1, D + 0.26, P.concrete, { at: [xc, fl * 2 + 1.2, zc] });
    // the name painted on a white band along the parapet and upper wall
    b.box(14, 1.2, 0.06, P.white, { at: [xc, fl * 2 - 0.1, zf + 0.08] });
    strokes(b, 13, 1.0, P.sloganRed, { at: [xc, fl * 2, zf + 0.13], n: 8, weight: 0.16 });
    // steel windows, a pair of doors
    const winX = linspace(7, x0 + 1.6, x1 - 1.6);
    for (const [i, x] of winX.entries()) {
      for (const f of [0, 1]) {
        const y = f * fl + 1.0;
        if (!(f === 0 && (i === 2 || i === 5))) b.window(2.0, 1.8, { at: [x, y, zf], facing: '+z', frame: sash, bars: [3, 2] });
        b.window(2.0, 1.8, { at: [x, y, zb], facing: '-z', frame: sash });
      }
    }
    for (const i of [2, 5]) b.panel(1.8, 2.5, tint(sash, -0.06), { at: [winX[i], 0.3, zf], facing: '+z' });
    for (const y of [1.0, 1.0 + fl]) b.window(1.6, 1.8, { at: [x0, y, zc], facing: '-x', frame: sash });
    // the outside stair up the east end to a walkway with an iron rail
    b.stairs(1.2, fl, 5.6, 14, P.concrete, { at: [x1 + 0.7, 0, -4.4] });
    b.box(1.4, 0.2, 2.0, P.concrete, { at: [x1 + 0.7, fl - 0.2, -8.2] });
    b.beam([x1 + 1.33, 1.0, -1.6], [x1 + 1.33, fl + 1.0, -7.2], 0.05, 0.05, P.castIron);
    b.box(0.05, 0.05, 2.0, P.castIron, { at: [x1 + 1.38, fl + 1.0, -8.2] });
    for (const z of [-1.6, -4.4, -7.2, -9.1]) b.box(0.05, 1.0, 0.05, P.castIron, { at: [x1 + 1.33, z < -7 ? fl : fl * ((-1.6 - z) / 5.6), z] });
    b.panel(1.0, 2.1, sash, { at: [x1, fl, -8.1], facing: '+x' });

    // ---- the boiler house and its thin steel chimney
    b.box(4.6, 3.4, 4.0, brick, { at: [10.4, 0, -6.6] });
    b.shed(4.8, 4.2, 0.6, P.concreteDark, { at: [10.4, 3.4, -6.6] });
    b.panel(1.4, 2.2, P.doorBlack, { at: [10.4, 0, -4.6], facing: '+z' });
    b.cyl(0.38, 14.5, P.steel, { at: [12.4, 0, -9.0], segs: 8, rTop: 0.32 });
    b.cyl(0.42, 0.4, tint(P.steel, -0.15), { at: [12.4, 14.1, -9.0], segs: 8 });
    b.log(0.16, 1.9, P.steel, { at: [11.6, 2.6, -8.9], segs: 6 });
    b.cone(1.6, 1.0, 0x2a2a2c, { at: [8.6, 0, -2.8], segs: 7 });

    // ---- the yard: bales of cocoons and raw silk, oil drums, a lorry, a walking tractor, bicycles
    b.loose(() => {
      for (const [x, z, n] of [[-6, 3.2, 3], [-3.6, 3.2, 2], [-6, 5.0, 2]] as [number, number, number][]) {
        for (let k = 0; k < n; k++) b.box(1.8, 0.7, 1.2, tint(P.white, -0.06 - k * 0.02), { at: [x, k * 0.7, z] });
      }
    });
    b.loose(() => {
      for (const [x, z, c] of [[-13.6, -0.2, P.cladBlue], [-12.8, -0.2, P.cladBlue], [-13.2, 0.6, P.cladRed], [-12.4, 0.6, P.cladBlue], [-14.4, 0.6, P.cladRed]] as [number, number, number][]) {
        b.cyl(0.3, 0.9, c, { at: [x, 0, z], segs: 8 });
      }
    });
    lorry(b, 'bonnet', 0x3d5f8a, [6.5, 0, 5.4], -Math.PI / 2 + 0.08, P.white);
    walkingTractor(b, [-10.8, 0, 5.4], Math.PI / 2);
    for (const x of [-1.8, -1.1, -0.4]) bicycle(b, [x, 0, 0.6], Math.PI / 2 - 0.1, P.black);
    b.tree(6.5, { at: [-14.4, 0, 8.4], kind: 'poplar' });

    b.collider(W, D, { at: [xc, 0, zc] });
    b.collider(4.6, 4.0, { at: [10.4, 0, -6.6] });
    b.collider(14, 0.24, { at: [-9, 0, wz] });
    b.collider(9.0, 0.24, { at: [9.5, 0, wz] });
    b.collider(0.24, 19.6, { at: [-16, 0, 0.2] });
    b.collider(0.24, 19.6, { at: [14, 0, 0.2] });
  },
};
