import { P, tint, mix, spread, type BuildingDef, type Builder, type Facing } from '@ah/kit';
import { flatWindow } from '../detail';
import { cow } from '../lineages/home/shared';
import { BARN, HOUSE, TRACK, ROAD_Z, barn, barnDoors, cart, farmhouse, fieldGate, pond, quickset, roadHedge, roundRick } from './farm-shared';

/** Outline of a round-headed opening w wide and h high to the crown, base centre at the origin. */
function roundHead(w: number, h: number, n = 8): [number, number][] {
  const a = w / 2;
  const pts: [number, number][] = [[a, 0], [a, h - a]];
  for (let i = 1; i < n; i++) {
    const t = (i / n) * Math.PI;
    pts.push([a * Math.cos(t), h - a + a * Math.sin(t)]);
  }
  pts.push([-a, h - a], [-a, 0]);
  return pts;
}

/** A window with a flat gauged arch of contrasting brick over it. */
function win(b: Builder, w: number, h: number, at: [number, number, number], facing: Facing, dress: number, panes: [number, number] = [2, 2]) {
  flatWindow(b, w, h, { at, facing, frame: P.white, bars: panes, border: 0.08 });
  b.panel(w + 0.3, 0.26, dress, { at: [at[0], at[1] + h, at[2]], facing, depth: 0.03 });
}

export const modelFarm: BuildingDef = {
  id: 'model-farm',
  name: 'Victorian model farm',
  style: 'Victorian "high farming"',
  date: 'c. 1862',
  summary:
    'In the 1850s and 1860s corn and meat sold well, and landlords spent heavily on what was called high farming: drains, fertilisers, ' +
    'new breeds and farmsteads rebuilt to a plan, so that straw, fodder and manure travelled the shortest way. The Georgian house and barn are kept, ' +
    'but new ranges of brick and Welsh slate, brought cheaply by the railways, now close the yard. Half the yard is roofed over, so the cattle keep dry ' +
    'and the rain does not wash the goodness out of their manure, and a steam engine beside the barn drives the threshing machine and the chaff and root cutters ' +
    'through a shaft in the wall. Cheap grain from the American prairies brought on a long farming depression from the late 1870s, and building like this stopped.',
  materials: ['red brick with yellow brick dressings', 'Welsh slate', 'cast-iron columns', 'timber louvres', 'the Georgian house and barn, kept'],
  lookFor: [
    {
      label: 'Covered yard',
      note: 'A slate roof on cast-iron columns over the cattle yard: dry beasts fattened faster and their manure kept its value.',
      at: [8.8, 4.6, 2.3],
    },
    {
      label: 'Louvred ventilator',
      note: 'Slatted openings along the ridge let the warm, damp air of the cattle out without letting the rain in.',
      at: [6.7, 8.2, -3.7],
    },
    {
      label: 'Engine house and chimney',
      note: 'A boiler and stationary steam engine; a shaft through the barn wall drove the threshing machine inside.',
      at: [15.2, 12, -15.5],
    },
    {
      label: 'Archway and clock',
      note: 'The carts came in under a clock and a louvred turret: a landlord’s farm was meant to look orderly from the road.',
      at: [TRACK, 5.4, 6.4],
    },
    {
      label: 'Cart shed with granary over',
      note: 'Carts stood in the open bays below; the corn was kept upstairs, dry and out of reach of rats.',
      at: [2.25, 3.9, 6.3],
    },
  ],
  build(b) {
    farmhouse(b);
    barn(b);
    barnDoors(b, false);
    pond(b);
    roadHedge(b);

    const brick = b.pick([P.brickRed, tint(P.brickRed, 0.03), tint(P.brickOrange, -0.06)]);
    const dress = P.brickYellow;
    const slate = b.pick([P.slate, P.slateBlue]);
    const muck = mix(P.mud, P.crop, 0.3);
    const barnFront = BARN.z + BARN.d / 2;

    // ---- the south range: an archway under a clock, a workshop and a cart shed with a granary over
    const sz0 = 2;
    const sz1 = 6;
    const szc = (sz0 + sz1) / 2;
    const ax = TRACK;
    const eav = 5.0;
    // archway block
    b.archWall(4, 6.2, 0.4, brick, { at: [ax, 0, sz1], facing: '+z', openings: 1, openW: 3.2, openH: 4.0, shape: 'round' });
    b.archWall(4, 6.2, 0.4, brick, { at: [ax, 0, sz0], facing: '-z', openings: 1, openW: 3.2, openH: 4.0, shape: 'round' });
    for (const s of [-1, 1]) b.box(0.4, 6.2, sz1 - sz0, brick, { at: [ax + s * 1.8, 0, szc] });
    b.box(3.2, 2.2, sz1 - sz0 - 0.4, brick, { at: [ax, 4.0, szc] });
    b.extrude([...roundHead(3.8, 4.3), ...roundHead(3.2, 4.0).reverse()], 0.06, dress, { at: [ax, 0, sz1 + 0.21] });
    b.gable(4, sz1 - sz0 + 0.4, 1.8, slate, { at: [ax, 6.2, szc], ridge: 'z', overhang: 0.3, wall: brick });
    b.box(4.2, 0.18, 0.12, dress, { at: [ax, 6.0, sz1 + 0.2] });
    b.panel(0.95, 0.95, P.white, { at: [ax, 4.55, sz1 + 0.2], facing: '+z', shape: 'circle', depth: 0.04 });
    b.panel(0.05, 0.34, P.black, { at: [ax, 5.02, sz1 + 0.2], facing: '+z', depth: 0.06 });
    b.panel(0.26, 0.05, P.black, { at: [ax + 0.13, 5.0, sz1 + 0.2], facing: '+z', depth: 0.06 });
    // louvred turret on the ridge with a weathervane
    b.box(1.0, 1.0, 1.0, P.white, { at: [ax, 7.4, szc] });
    for (const f of ['+z', '-z', '+x', '-x'] as const) {
      const off = f === '+z' ? [0, 0.5] : f === '-z' ? [0, -0.5] : f === '+x' ? [0.5, 0] : [-0.5, 0];
      b.panel(0.6, 0.65, P.timberBlack, { at: [ax + off[0], 7.55, szc + off[1]], facing: f, depth: 0.03 });
    }
    b.pyramid(1.3, 1.3, 0.8, P.lead, { at: [ax, 8.4, szc] });
    b.cyl(0.03, 0.9, P.iron, { at: [ax, 9.2, szc], segs: 4 });
    b.box(0.7, 0.05, 0.05, P.iron, { at: [ax, 9.8, szc] });
    // west wing: a closed range, workshop below and granary above
    const wx = -7.25;
    b.box(5.5, eav, sz1 - sz0, brick, { at: [wx, 0, szc] });
    b.gable(5.5, sz1 - sz0, 1.5, slate, { at: [wx, eav, szc], overhang: 0.3, wall: brick });
    b.box(5.6, 0.16, sz1 - sz0 + 0.06, dress, { at: [wx, 2.85, szc] });
    for (const x of [-1.4, 1.4]) {
      win(b, 1.0, 1.4, [wx + x, 0.9, sz1], '+z', dress);
      b.panel(0.7, 0.6, P.oakDark, { at: [wx + x, 3.4, sz1], facing: '+z' });
    }
    b.panel(1.3, 2.3, P.oakDark, { at: [wx, 0, sz0], facing: '-z' });
    b.panel(1.0, 1.0, P.oakDark, { at: [wx + 1.6, 3.2, sz0], facing: '-z' });
    // east wing: two open cart bays under a segmental arcade, the granary above
    const ex = 2.25;
    b.archWall(5.5, 2.9, 0.35, brick, { at: [ex, 0, sz1 - 0.18], facing: '+z', openings: 2, openW: 2.3, openH: 2.55, shape: 'segmental' });
    b.box(5.5, 2.9, 0.35, brick, { at: [ex, 0, sz0 + 0.18] });
    b.box(0.35, 2.9, sz1 - sz0, brick, { at: [ex + 2.57, 0, szc] });
    b.box(5.5, eav - 2.9, sz1 - sz0, brick, { at: [ex, 2.9, szc] });
    b.box(5.6, 0.16, sz1 - sz0 + 0.06, dress, { at: [ex, 2.85, szc] });
    b.gable(5.5, sz1 - sz0, 1.5, slate, { at: [ex, eav, szc], overhang: 0.3, wall: brick });
    for (const x of [-1.38, 1.38]) b.panel(0.7, 0.6, P.oakDark, { at: [ex + x, 3.4, sz1], facing: '+z' });
    b.box(5.1, 0.03, 3.4, P.earth, { at: [ex, 0, szc], jitter: false });
    cart(b, [ex - 1.38, 0, szc - 0.3], 0, P.doorBlue);
    cart(b, [ex + 1.38, 0, szc - 0.3], 0);

    // ---- the west range: stables, with ventilators on the ridge
    const wrx = -16.75;
    const wrz = -3;
    const wrw = 5.5;
    const wrl = 18;
    const wrh = 3.4;
    b.box(wrw, wrh, wrl, brick, { at: [wrx, 0, wrz] });
    b.gable(wrw, wrl, 1.7, slate, { at: [wrx, wrh, wrz], ridge: 'z', overhang: 0.3, wall: brick });
    for (const z of [-5, 3]) {
      b.box(0.9, 0.7, 0.9, P.oakDark, { at: [wrx, wrh + 1.2, wrz + z] });
      b.gable(1.2, 1.2, 0.4, slate, { at: [wrx, wrh + 1.9, wrz + z], ridge: 'z' });
    }
    for (const z of [-7.5, -2.5, 2.5, 7.5]) {
      b.panel(1.2, 2.2, P.doorGreen, { at: [wrx + wrw / 2, 0, wrz + z], facing: '+x' });
      b.panel(1.2, 0.06, P.black, { at: [wrx + wrw / 2, 1.15, wrz + z], facing: '+x', depth: 0.09 });
      b.panel(1.5, 0.26, dress, { at: [wrx + wrw / 2, 2.2, wrz + z], facing: '+x', depth: 0.03 });
    }
    for (const z of [-5, 0, 5]) win(b, 0.9, 1.1, [wrx + wrw / 2, 1.2, wrz + z], '+x', dress, [2, 2]);
    for (const z of [-6, 0, 6]) win(b, 0.9, 0.8, [wrx - wrw / 2, 1.8, wrz + z], '-x', dress, [2, 1]);
    flatWindow(b, 0.8, 0.8, { at: [wrx, wrh + 0.3, wrz + wrl / 2], facing: '+z', shape: 'circle', frame: dress, bars: [2, 2] });
    b.panel(1.2, 2.2, P.doorGreen, { at: [wrx, 0, wrz + wrl / 2], facing: '+z' });
    for (const s of [-1, 1]) b.box(0.3, wrh, 0.08, dress, { at: [wrx + s * (wrw / 2 - 0.15), 0, wrz + wrl / 2 + 0.03] });

    // ---- the open fold yard and the cobbled cartway to the barn
    b.box(8.5, 0.03, sz0 - barnFront, muck, { at: [-9.75, 0, (sz0 + barnFront) / 2], jitter: false });
    b.box(6, 0.04, sz0 - BARN.z - BARN.d / 2 - BARN.porchD, P.cobble, { at: [TRACK, 0, (sz0 + barnFront + BARN.porchD) / 2], jitter: false });
    b.box(3.2, 0.03, ROAD_Z - sz1, P.gravel, { at: [TRACK, 0, (ROAD_Z + sz1) / 2], jitter: false });
    b.box(4, 1.6, 0.35, brick, { at: [-12, 0, sz0 + 0.18] });
    b.box(4.05, 0.12, 0.45, dress, { at: [-12, 1.6, sz0 + 0.18] });
    for (const [z0, z1] of [[barnFront + BARN.porchD, -3.1], [0.1, sz0]]) {
      b.box(0.35, 1.5, z1 - z0, brick, { at: [-5.6, 0, (z0 + z1) / 2] });
      b.box(0.45, 0.12, z1 - z0 + 0.05, dress, { at: [-5.6, 1.5, (z0 + z1) / 2] });
    }
    fieldGate(b, [-5.6, 0, -1.5], 3.0, Math.PI / 2);
    b.blob(1.2, tint(P.soil, -0.04), { at: [-11.5, 0.2, -5.5], stretch: [1.5, 0.5, 1.2] });
    cow(b, [-9.5, 0, -2.5], 0.6, b.pick([0x7a5a42, 0x5a4a3c, 0x8e6e50]));
    cow(b, [-12.2, 0, 0.0], 2.6, b.pick([0xe6dccb, 0x6a4a34, 0x3a302a]));

    // ---- the covered yard: a slate roof on cast-iron columns, a louvred ventilator along the ridge
    const cx0 = 0.8;
    const cx1 = 12.6;
    const cz0 = barnFront + 0.1;
    const cz1 = sz0;
    const cxc = (cx0 + cx1) / 2;
    const czc = (cz0 + cz1) / 2;
    const cH = 4.2;
    const cRise = 3.0;
    b.box(cx1 - cx0, 0.04, cz1 - cz0, tint(P.crop, -0.1), { at: [cxc, 0, czc], jitter: false });
    b.box(0.35, 1.5, cz1 - cz0, brick, { at: [cx0 + 0.18, 0, czc] });
    b.box(cx1 - 5.2, 1.5, 0.35, brick, { at: [(5.2 + cx1) / 2, 0, cz1 - 0.18] });
    const cols: [number, number][] = [
      [cx0 + 0.18, cz0 + 0.2], [cx0 + 0.18, -5.6], [cx0 + 0.18, -1.8], [cx0 + 0.18, cz1 - 0.2],
      [5.2, cz1 - 0.18], [8.9, cz1 - 0.18], [cx1 - 0.2, cz1 - 0.18],
      [cx1 - 0.2, -1.8], [cx1 - 0.2, -5.6], [cx1 - 0.2, cz0 + 0.2],
    ];
    for (const [x, z] of cols) b.cyl(0.11, cH, P.castIron, { at: [x, 0, z], segs: 6 });
    b.box(cx1 - cx0, 0.28, 0.22, P.oakDark, { at: [cxc, cH - 0.28, cz1 - 0.18] });
    b.box(0.22, 0.28, cz1 - cz0, P.oakDark, { at: [cx0 + 0.18, cH - 0.28, czc] });
    b.box(0.22, 0.28, cz1 - cz0, P.oakDark, { at: [cx1 - 0.2, cH - 0.28, czc] });
    b.gable(cx1 - cx0, cz1 - cz0, cRise, slate, { at: [cxc, cH, czc], overhang: 0.3, wall: P.timberBlack });
    const t = (0.16 * Math.hypot((cz1 - cz0) / 2, cRise)) / ((cz1 - cz0) / 2);
    b.box(cx1 - cx0 - 1.2, 0.55, 0.9, P.oakDark, { at: [cxc, cH + cRise + t - 0.05, czc] });
    for (const s of [-1, 1]) {
      for (const x of spread(5, cx0 + 1.2, cx1 - 1.2)) {
        b.panel(1.4, 0.07, P.timberBlack, { at: [x, cH + cRise + t + 0.2, czc + s * 0.45], facing: s > 0 ? '+z' : '-z', depth: 0.03 });
      }
    }
    b.gable(cx1 - cx0 - 0.8, 1.5, 0.4, slate, { at: [cxc, cH + cRise + t + 0.5, czc], overhang: 0.1 });
    cow(b, [4.0, 0, -2.0], 1.2, b.pick([0x7a5a42, 0x3a302a]));
    cow(b, [7.5, 0, -6.0], -0.4, b.pick([0xe6dccb, 0x8e6e50]));
    cow(b, [10.0, 0, -1.0], 2.2, 0x5a4a3c);

    // ---- the east range: cow house and mixing house, feeding into the covered yard
    const erx = 15.1;
    const erz = (cz0 + 6) / 2;
    const erw = 5;
    const erl = 6 - cz0;
    const erh = 3.3;
    b.box(erw, erh, erl, brick, { at: [erx, 0, erz] });
    b.gable(erw, erl, 1.6, slate, { at: [erx, erh, erz], ridge: 'z', overhang: 0.3, wall: brick });
    for (const z of [-6, 0]) {
      b.panel(1.2, 2.2, P.doorGreen, { at: [erx + erw / 2, 0, z], facing: '+x' });
      b.panel(1.5, 0.26, dress, { at: [erx + erw / 2, 2.2, z], facing: '+x', depth: 0.03 });
    }
    for (const z of [-8, -3, 3]) win(b, 0.9, 1.0, [erx + erw / 2, 1.3, z], '+x', dress, [2, 2]);
    flatWindow(b, 0.8, 0.8, { at: [erx, erh + 0.25, 6], facing: '+z', shape: 'circle', frame: dress, bars: [2, 2] });
    b.panel(1.2, 2.2, P.doorGreen, { at: [erx, 0, 6], facing: '+z' });
    for (const s of [-1, 1]) b.box(0.3, erh, 0.08, dress, { at: [erx + s * (erw / 2 - 0.15), 0, 6.03] });
    for (const z of [-7.5, -4.5, -1.5]) b.panel(0.9, 0.6, P.timberBlack, { at: [cx1, 1.0, z], facing: '-x' });

    // ---- the engine house against the barn's east end, and its chimney
    const gx0 = BARN.x + BARN.l / 2;
    const gx1 = gx0 + 4.4;
    const gxc = (gx0 + gx1) / 2;
    const gz = -14;
    const gd = 6;
    const gh = 4.6;
    b.box(gx1 - gx0, gh, gd, brick, { at: [gxc, 0, gz] });
    b.gable(gx1 - gx0, gd, 1.9, slate, { at: [gxc, gh, gz], overhang: 0.3, wall: brick });
    b.box(gx1 - gx0 + 0.06, 0.16, gd + 0.06, dress, { at: [gxc, 3.1, gz] });
    for (const x of [-1.0, 1.0]) {
      flatWindow(b, 0.9, 2.4, { at: [gxc + x, 1.1, gz + gd / 2], facing: '+z', shape: 'round', bars: [2, 4], frame: P.white });
      b.panel(1.2, 0.6, dress, { at: [gxc + x, 2.95, gz + gd / 2], facing: '+z', shape: 'round', depth: 0.02 });
    }
    b.panel(1.2, 2.3, P.oakDark, { at: [gx1, 0, gz - 1.0], facing: '+x' });
    flatWindow(b, 0.9, 1.6, { at: [gx1, 2.4, gz + 1.4], facing: '+x', shape: 'round', bars: [2, 3] });
    const chx = 15.2;
    const chz = -15.5;
    b.box(1.4, 1.2, 0.9, brick, { at: [(gx1 + chx) / 2, 0, chz] });
    b.box(1.9, 1.6, 1.9, brick, { at: [chx, 0, chz] });
    b.box(2.0, 0.18, 2.0, dress, { at: [chx, 1.6, chz] });
    b.cyl(1.1, 14.2, brick, { at: [chx, 1.6, chz], rTop: 0.78, segs: 4, rotY: Math.PI / 4 });
    b.cyl(1.0, 0.3, dress, { at: [chx, 8.0, chz], rTop: 0.98, segs: 4, rotY: Math.PI / 4 });
    b.box(1.35, 0.45, 1.35, dress, { at: [chx, 15.8, chz] });
    b.blob(0.9, 0x2a2a2c, { at: [gxc + 0.6, 0.15, gz + gd / 2 + 0.9], stretch: [1.4, 0.5, 0.7] });

    // ---- the stackyard by the engine, and the orchard beyond the stables
    roundRick(b, 20.2, -16.2, 1.7);
    roundRick(b, 20.2, -11.9, 1.6);
    quickset(b, 22.5, -18.5, 22.5, -9.6);
    quickset(b, 17.8, -18.5, 22.5, -18.5);
    for (const [x, z] of [[-21.3, -12.5], [-20.6, 12.0]] as const) {
      b.tree(b.range(3.8, 4.8), { at: [x, 0, z], color: tint(P.leaf, b.range(-0.04, 0.04)) });
    }
    // a pump and trough at the corner of the yard
    b.box(2.0, 0.55, 0.7, P.limestone, { at: [8.6, 0, 3.6] });
    b.box(1.8, 0.04, 0.5, P.water, { at: [8.6, 0.53, 3.6], mat: 'glass', jitter: false });
    b.box(0.25, 1.5, 0.25, P.castIron, { at: [9.9, 0, 3.6] });
    b.beam([9.9, 1.45, 3.6], [10.6, 1.25, 3.6], 0.06, 0.06, P.castIron);

    b.collider(HOUSE.w, HOUSE.d, { at: [HOUSE.x, 0, HOUSE.z] });
    b.collider(BARN.l, BARN.d, { at: [BARN.x, 0, BARN.z] });
    b.collider(wrw, wrl, { at: [wrx, 0, wrz] });
    b.collider(erw, erl, { at: [erx, 0, erz] });
    b.collider(5.5, 4, { at: [wx, 0, szc] });
    b.collider(gx1 - gx0, gd, { at: [gxc, 0, gz] });
    b.collider(2, 2, { at: [chx, 0, chz] });
    for (const s of [-1, 1]) b.collider(0.4, 4, { at: [ax + s * 1.8, 0, szc] });
  },
};
