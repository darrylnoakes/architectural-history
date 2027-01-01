import { P, linspace, tint, type Builder, type BuildingDef } from '@ah/kit';
import { SILK, plaque, seated } from './shared';

/*
 * A steam filature by the railway, about 1904 (stands alone, 50 × 36): a long single-storey reeling
 * hall of brick lit by a raised clerestory along its ridge, rows of steam-heated reeling basins
 * inside; a boiler house and a tall round brick chimney; a cocoon warehouse three storeys high with
 * rows of small shuttered windows to air its drying floors; a gate with the firm's board, an office.
 * The cut-away takes the hall's roof and clerestory off (built last) to show the basins.
 */

const HALL = { x: -4, z: 1, W: 34, D: 13, H: 4.6, rise: 2.6 };
const WARE = { x: -15, z: -12.5, W: 14, D: 9, fl: 3.7 };
const BOIL = { x: 19, z: 1, W: 8, D: 10, H: 6.2 };
const CHIM = { x: 19, z: -9.5, h: 31 };

/** A tall segment-headed window with a stone sill, on a wall facing `facing`. */
function archWin(b: Builder, x: number, y: number, z: number, facing: '+z' | '-z' | '+x' | '-x', w: number, h: number, sill: number): void {
  b.panel(w, h, P.windowDark, { at: [x, y, z], facing, shape: 'segmental', depth: 0.05 });
  const ang = facing === '+z' ? 0 : facing === '-z' ? Math.PI : facing === '+x' ? Math.PI / 2 : -Math.PI / 2;
  b.group({ at: [x, y, z], rotY: ang }, () => b.box(w + 0.3, 0.12, 0.16, sill, { at: [0, -0.12, 0.05], jitter: false }));
}

export const filature: BuildingDef = {
  id: 'filature',
  name: 'Steam filature',
  style: 'Late Qing industrial, brick',
  date: 'c. 1904',
  summary:
    'Reeling silk by machine came to China through Shanghai, where foreign firms and then Chinese merchants set up steam filatures from the 1860s to the 1890s; in the 1890s and 1900s they spread up the canals to Suzhou, Wuxi and the cocoon country round Lake Tai. ' +
    'Hundreds of women and girls sat at basins of water heated by steam from the boilers, finding the ends of the cocoons’ filaments and feeding them to reels turned by a steam engine, in long brick halls lit from above by a raised clerestory. ' +
    'Cocoons bought from the farms each spring were dried to kill the pupae and stored for the year in a tall warehouse with many small windows to air them. ' +
    'Wuxi became the filature town of China; in 1937 many of its mills were bombed or shut by the war.',
  materials: ['red and grey brick', 'grey clay tiles', 'timber trusses', 'window glass', 'cast-iron basins and steam pipes'],
  modelledOn:
    'Generic, after the Wuxi filatures. Wuxi’s first steam filatures date from about 1904 (the first is usually said to be Zhou Shunqing’s Yuchang); the Yongtai Filature of the Xue family, whose Wuxi works (by different accounts of 1919 or the mid-1920s) keeps its workshops and cocoon warehouse, has been the China Silk Industry Museum since 2007',
  influences: ['treaty-ports'],
  lookFor: [
    { label: 'Reeling basins', note: 'Rows of basins of hot water, a woman at each, drawing the filaments of several cocoons together on to the reels above.', at: [-4, 1.3, -2.2] },
    { label: 'Clerestory', note: 'A raised strip of roof along the ridge with windows down both sides, to light the middle of the wide hall, where the reelers need to see a thread finer than a hair.', at: [-4, 7.6, 2.9] },
    { label: 'Chimney', note: 'A tall round brick stack to draw the boiler fires and carry the smoke clear of the cocoons and the town.', at: [CHIM.x, 28, CHIM.z + 1.2] },
    { label: 'Cocoon warehouse', note: 'Three storeys of drying floors behind rows of small shuttered windows, opened to let the air through the stored cocoons.', at: [WARE.x, 7.5, WARE.z + WARE.D / 2 + 0.2] },
    { label: 'Boiler house', note: 'The coal-fired boilers raised steam to heat the basins and drive the engine that turned the reels.', at: [BOIL.x, 4.5, BOIL.z + BOIL.D / 2 + 0.2] },
  ],
  build(b) {
    const brick = b.pick([P.brickShikumenRed, tint(P.brickShikumenRed, -0.03), P.brickRed]);
    const grey = P.greyBrick;
    const arch = tint(brick, -0.1);
    const sill = P.jinshanGranite;
    const tile = P.greyTile;

    // ---- the ground: a yard of cinders and earth, a brick path from the gate
    b.box(50, 0.04, 36, tint(P.gravel, -0.08), { at: [0, 0, 0], jitter: false });
    b.box(4.0, 0.06, 9.5, P.greyBrick, { at: [1, 0, 12.6], jitter: false });

    // ---- the compound wall, with the gate on the road
    const wz = 17.4, wh = 2.6;
    b.box(22.6, wh, 0.35, grey, { at: [-13.7, 0, wz] });
    b.box(19.6, wh, 0.35, grey, { at: [15.2, 0, wz] });
    b.sym((s) => b.box(0.35, wh, 34.8, grey, { at: [s * 24.6, 0, 0] }));
    b.box(49.2, wh, 0.35, grey, { at: [0, 0, -17.4] });
    b.sym((s) => {
      b.box(1.0, 5.2, 1.0, grey, { at: [1 + s * 3.0, 0, wz] });
      b.box(1.2, 0.3, 1.2, tint(grey, -0.1), { at: [1 + s * 3.0, 5.2, wz] });
    });
    b.box(7.0, 1.1, 0.4, tint(grey, -0.08), { at: [1, 4.1, wz] });
    plaque(b, 4.6, 0.75, P.white, P.black, { at: [1, 4.25, wz + 0.2], facing: '+z', n: 5 });
    for (const x of linspace(14, -1.4, 3.4)) b.box(0.05, 2.2, 0.05, P.castIron, { at: [x, 0, wz], jitter: false });
    for (const y of [0.2, 2.1]) b.box(5.0, 0.08, 0.08, P.castIron, { at: [1, y, wz], jitter: false });
    // an electric lamp over the gate
    b.box(0.08, 0.08, 1.0, P.castIron, { at: [1, 5.0, wz + 0.6] });
    b.sphere(0.16, P.windowLit, { at: [1, 4.8, wz + 1.05], segs: 6 });
    b.light([1, 0, wz + 1.6], 6, 0xffe2a8);

    // ---- the office: two storeys by the gate, brick with arched windows and a hipped roof
    const ox = 13.5, oz = 12.3, OW = 11, OD = 6.4, OH = 7.0;
    b.box(OW, OH, OD, brick, { at: [ox, 0, oz] });
    b.box(OW + 0.2, 0.3, OD + 0.2, P.jinshanGranite, { at: [ox, 0, oz] });
    b.box(OW + 0.12, 0.18, OD + 0.12, P.jinshanGranite, { at: [ox, 3.5, oz] });
    b.hip(OW + 0.4, OD + 0.4, 2.2, tile, { at: [ox, OH, oz], overhang: 0.4 });
    for (const x of linspace(4, ox - 4, ox + 4)) {
      for (const y of [1.0, 4.3]) archWin(b, x, y, oz + OD / 2, '+z', 1.1, 1.9, sill);
      archWin(b, x, 4.3, oz - OD / 2, '-z', 1.1, 1.9, sill);
    }
    b.panel(1.2, 2.3, P.doorBlack, { at: [ox - 4, 0.3, oz - OD / 2], facing: '-z', shape: 'segmental' });
    for (const z of [oz - 1.4, oz + 1.4]) for (const y of [1.0, 4.3]) archWin(b, ox - OW / 2, y, z, '-x', 1.1, 1.9, sill);

    // ---- the reeling hall: long, single-storey, windows all round
    const h = HALL;
    const hx0 = h.x - h.W / 2;
    const hx1 = h.x + h.W / 2;
    const hf = h.z + h.D / 2;
    const hb = h.z - h.D / 2;
    b.box(h.W, h.H, 0.4, brick, { at: [h.x, 0, hf - 0.2] });
    b.box(h.W, h.H, 0.4, brick, { at: [h.x, 0, hb + 0.2] });
    b.sym((s) => b.box(0.4, h.H, h.D - 0.8, brick, { at: [s > 0 ? hx1 - 0.2 : hx0 + 0.2, 0, h.z] }));
    b.box(h.W - 0.8, 0.06, h.D - 0.8, tint(P.concrete, -0.05), { at: [h.x, 0, h.z], jitter: false });
    b.box(h.W + 0.12, 0.5, 0.52, grey, { at: [h.x, 0, hf - 0.2] });
    b.box(h.W + 0.12, 0.5, 0.52, grey, { at: [h.x, 0, hb + 0.2] });
    b.box(h.W + 0.2, 0.25, 0.6, arch, { at: [h.x, h.H - 0.25, hf - 0.2] });
    b.box(h.W + 0.2, 0.25, 0.6, arch, { at: [h.x, h.H - 0.25, hb + 0.2] });
    for (const x of linspace(10, hx0 + 1.8, hx1 - 1.8)) {
      archWin(b, x, 1.1, hf, '+z', 1.4, 2.7, sill);
      archWin(b, x, 1.1, hb, '-z', 1.4, 2.7, sill);
    }
    for (const z of linspace(3, hb + 2.4, hf - 2.4)) {
      archWin(b, hx0, 1.1, z, '-x', 1.4, 2.7, sill);
      if (Math.abs(z - h.z) > 1) archWin(b, hx1, 1.1, z, '+x', 1.4, 2.7, sill);
    }
    b.panel(2.4, 3.2, P.doorBlack, { at: [hx1, 0.2, h.z], facing: '+x', shape: 'segmental' });
    b.panel(2.2, 3.0, P.doorBlack, { at: [hx0 + 6, 0.2, hf], facing: '+z', shape: 'segmental' });
    // the gable ends of the main roof, with a round vent
    b.sym((s) => {
      const gx = s > 0 ? hx1 : hx0;
      b.extrude([[-h.D / 2, 0], [h.D / 2, 0], [0, h.rise]], 0.3, brick, { at: [gx - s * 0.15, h.H, h.z], rotY: Math.PI / 2 });
      b.panel(0.9, 0.9, P.windowDark, { at: [gx, h.H + 0.6, h.z], facing: s > 0 ? '+x' : '-x', shape: 'circle' });
    });

    // inside: two rows of reeling basins, each worked from both sides, reels above, steam pipes below
    const basinX = linspace(18, hx0 + 2.6, hx1 - 3.2);
    for (const rz of [h.z - 3.2, h.z + 3.2]) {
      b.box(h.W - 5, 0.75, 1.3, tint(P.tungOilWood, -0.08), { at: [h.x - 0.3, 0, rz] });
      b.log(0.08, h.W - 5, P.castIron, { at: [h.x - 0.3, 0.3, rz], segs: 6 });
      for (const sz of [-0.42, 0.42]) {
        for (const x of basinX) b.box(0.55, 0.18, 0.45, tint(P.white, -0.12), { at: [x, 0.75, rz + sz] });
        b.log(0.17, h.W - 5.2, tint(P.tungOilWood, 0.08), { at: [h.x - 0.3, 1.35, rz + sz * 1.3], segs: 6 });
        b.box(h.W - 5.2, 0.05, 0.12, SILK, { at: [h.x - 0.3, 1.66, rz + sz * 1.3], jitter: false });
      }
      for (const x of linspace(5, hx0 + 3, hx1 - 4)) b.box(0.12, 1.4, 0.12, P.castIron, { at: [x, 0.75, rz] });
      for (const [i, x] of linspace(3, hx0 + 5, hx1 - 7).entries()) {
        seated(b, [x, 0, rz + 0.95], Math.PI, i % 2 ? P.doorBlue : tint(P.doorBlue, 0.15));
        seated(b, [x + 1.5, 0, rz - 0.95], 0, i % 2 ? tint(P.doorBlue, 0.15) : P.doorBlue);
      }
    }
    // the line shaft and steam main from the boiler house
    b.log(0.12, BOIL.x - BOIL.W / 2 - hx1 + 0.2, P.castIron, { at: [(hx1 + BOIL.x - BOIL.W / 2) / 2, 3.6, h.z + 2], segs: 6 });

    // ---- the boiler house and the chimney
    const bo = BOIL;
    b.box(bo.W, bo.H, bo.D, brick, { at: [bo.x, 0, bo.z] });
    b.box(bo.W + 0.12, 0.5, bo.D + 0.12, grey, { at: [bo.x, 0, bo.z] });
    b.gable(bo.W + 0.2, bo.D + 0.4, 2.2, tile, { at: [bo.x, bo.H, bo.z], ridge: 'z', overhang: 0.3, wall: brick });
    b.box(1.6, 1.0, bo.D * 0.5, tile, { at: [bo.x, bo.H + 1.8, bo.z] }); // a louvred ventilator on the ridge
    b.panel(3.0, 3.8, P.doorBlack, { at: [bo.x, 0.2, bo.z + bo.D / 2], facing: '+z', shape: 'segmental' });
    for (const z of [bo.z - 2.6, bo.z + 2.6]) archWin(b, bo.x + bo.W / 2, 1.6, z, '+x', 1.5, 3.0, sill);
    archWin(b, bo.x, 2.0, bo.z - bo.D / 2, '-z', 1.5, 3.0, sill);
    b.cone(2.6, 1.7, 0x2a2a2c, { at: [bo.x - 1.2, 0, bo.z + bo.D / 2 + 3.2], segs: 7 });
    b.box(1.2, 0.6, 2.6, P.castIron, { at: [bo.x, 1.2, bo.z - bo.D / 2 - 1.3] }); // the flue to the stack
    const c = CHIM;
    b.box(3.4, 4.2, 3.4, brick, { at: [c.x, 0, c.z] });
    b.box(3.7, 0.35, 3.7, P.jinshanGranite, { at: [c.x, 4.2, c.z] });
    b.cyl(1.45, c.h - 4.5, brick, { at: [c.x, 4.55, c.z], rTop: 0.95, segs: 14 });
    b.cyl(1.1, 0.9, tint(brick, -0.15), { at: [c.x, c.h - 0.4, c.z], rTop: 1.15, segs: 14 });
    for (const y of [10, 17, 24]) b.cyl(1.45 - (y - 4.5) * 0.019 + 0.05, 0.25, P.castIron, { at: [c.x, y, c.z], segs: 14 });

    // ---- the cocoon warehouse: three storeys of drying floors, small shuttered windows, a hipped roof
    const w = WARE;
    const WH = w.fl * 3;
    const wf = w.z + w.D / 2;
    b.box(w.W, WH, w.D, grey, { at: [w.x, 0, w.z] });
    b.box(w.W + 0.12, 0.5, w.D + 0.12, tint(grey, -0.12), { at: [w.x, 0, w.z] });
    for (const y of [w.fl, w.fl * 2]) b.box(w.W + 0.1, 0.2, w.D + 0.1, brick, { at: [w.x, y - 0.1, w.z] });
    b.box(w.W + 0.3, 0.4, w.D + 0.3, brick, { at: [w.x, WH, w.z] });
    b.hip(w.W + 0.6, w.D + 0.6, 2.4, tile, { at: [w.x, WH + 0.4, w.z], overhang: 0.4 });
    for (const x of [w.x - 3.5, w.x + 3.5]) {
      b.box(1.4, 1.0, 1.4, tint(grey, 0.05), { at: [x, WH + 1.6, w.z] });
      b.pyramid(1.9, 1.9, 0.6, tile, { at: [x, WH + 2.6, w.z] });
    }
    const shutter = P.shutterGreen;
    const win = (x: number, y: number, z: number, f: '+z' | '-z' | '+x' | '-x') => {
      b.panel(0.9, 1.1, P.windowDark, { at: [x, y, z], facing: f, depth: 0.04 });
      const ang = f === '+z' ? 0 : f === '-z' ? Math.PI : f === '+x' ? Math.PI / 2 : -Math.PI / 2;
      b.group({ at: [x, y, z], rotY: ang }, () => b.box(0.45, 1.1, 0.08, shutter, { at: [-0.68, 0, 0.2], rotY: -0.5 }));
    };
    for (let f = 0; f < 3; f++) {
      const y = f * w.fl + 1.3;
      for (const x of linspace(6, w.x - w.W / 2 + 1.4, w.x + w.W / 2 - 1.4)) {
        if (!(f === 0 && Math.abs(x - w.x) < 1.5)) win(x, y, wf, '+z');
        win(x, y, w.z - w.D / 2, '-z');
      }
      for (const z of linspace(3, w.z - w.D / 2 + 1.6, w.z + w.D / 2 - 1.6)) {
        win(w.x - w.W / 2, y, z, '-x');
        win(w.x + w.W / 2, y, z, '+x');
      }
    }
    b.panel(2.2, 2.8, P.doorBlack, { at: [w.x + 0.6, 0.3, wf], facing: '+z' });
    // baskets of cocoons and a wheelbarrow at its door
    b.loose(() => {
      for (const [x, z] of [[-12.4, -6.6], [-11.4, -6.9], [-11.9, -5.9], [-17.5, -6.7]] as [number, number][]) {
        b.cyl(0.38, 0.55, P.bamboo, { at: [x, 0, z], segs: 7, rTop: 0.45 });
        b.cyl(0.4, 0.06, P.white, { at: [x, 0.55, z], segs: 7 });
      }
    });
    b.loose(() => {
      b.group({ at: [-9.4, 0, -6.4], rotY: 0.4 }, () => {
        b.log(0.45, 0.12, P.oakDark, { at: [0, 0, 0.7], axis: 'x', segs: 8 });
        b.box(0.9, 0.12, 1.6, P.tungOilWood, { at: [0, 0.6, -0.1] });
        b.sym((s) => b.box(0.06, 0.06, 2.4, P.tungOilWood, { at: [s * 0.38, 0.55, -0.4] }));
        b.sym((s) => b.cyl(0.32, 0.5, P.bamboo, { at: [s * 0.55, 0.65, -0.1], segs: 7 }));
      });
    });

    // ---- a few trees along the wall
    for (const [x, z] of [[-21, 13], [-14, 14.5], [22, -14], [-6, -15]] as [number, number][]) b.tree(7.5, { at: [x, 0, z], kind: 'round' });

    b.collider(h.W, h.D, { at: [h.x, 0, h.z] });
    b.collider(bo.W, bo.D, { at: [bo.x, 0, bo.z] });
    b.collider(w.W, w.D, { at: [w.x, 0, w.z] });
    b.collider(OW, OD, { at: [ox, 0, oz] });
    b.collider(3.4, 3.4, { at: [c.x, 0, c.z] });
    b.collider(22.6, 0.35, { at: [-13.7, 0, wz] });
    b.collider(19.6, 0.35, { at: [15.2, 0, wz] });
    b.sym((s) => b.collider(0.35, 34.8, { at: [s * 24.6, 0, 0] }));
    b.collider(49.2, 0.35, { at: [0, 0, -17.4] });

    // ---- the roof of the reeling hall and its clerestory (off in the cut-away)
    if (!b.cutaway) {
      b.gable(h.W + 0.4, h.D, h.rise, tile, { at: [h.x, h.H, h.z], overhang: 0.5 });
      const my = h.H + h.rise - 0.9;
      b.box(h.W - 4, 1.6, 3.6, brick, { at: [h.x, my, h.z] });
      b.box(h.W - 4.6, 0.95, 3.7, P.glass, { at: [h.x, my + 0.95, h.z], mat: 'glass' });
      for (const x of linspace(16, hx0 + 2.4, hx1 - 2.4)) b.box(0.08, 0.95, 3.78, P.white, { at: [x, my + 0.95, h.z], jitter: false });
      b.gable(h.W - 3.6, 4.0, 0.9, tile, { at: [h.x, my + 1.6, h.z], overhang: 0.25, wall: brick });
    }
  },
};
