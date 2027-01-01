import * as THREE from 'three';
import { P, tint, mix, spread, car, type BuildingDef, type Builder, type Vec3 } from '@ah/kit';
import { cow } from '../lineages/home/shared';
import { BARN, HOUSE, TRACK, ROAD_Z, barn, barnDoors, farmhouse, pond, roadHedge } from './farm-shared';

const FIBRE = mix(P.concrete, P.zinc, 0.35);
const BOARD = tint(P.larch, -0.06);
const STEEL = 0x5f6e68;

/**
 * Spaced ("Yorkshire") boarding on a wall `len` long, from y0 to y1, facing `facing`, centred on
 * `at`: a dark backing with vertical boards and narrow gaps between them. Each board is a flat
 * plane, which keeps a long shed wall cheap.
 */
function boarding(b: Builder, len: number, y0: number, y1: number, at: Vec3, facing: '+x' | '-x' | '+z' | '-z') {
  const rotY = facing === '+z' ? 0 : facing === '-z' ? Math.PI : facing === '+x' ? Math.PI / 2 : -Math.PI / 2;
  const h = y1 - y0;
  b.group({ at, rotY }, () => {
    b.box(len, h, 0.08, 0x2c2622, { at: [0, y0, -0.04] });
    const n = Math.max(1, Math.round(len / 0.5));
    for (let i = 0; i < n; i++) {
      const g = new THREE.PlaneGeometry(len / n - 0.08, h);
      g.translate(0, h / 2, 0);
      b.add(g, tint(BOARD, ((i * 7) % 5) * 0.008 - 0.016), { at: [-len / 2 + (i + 0.5) * (len / n), y0, 0.02], jitter: false });
    }
  });
}

/** A tractor, bonnet toward local +Z: a small open one of the 1960s, or a big one with a glazed cab. */
function tractor(b: Builder, at: Vec3, rotY: number, big: boolean) {
  return b.loose(() => {
    const body = big ? P.cladRed : 0x8a8f8c;
    const s = big ? 1.35 : 1;
    b.group({ at, rotY, scale: s }, () => {
      b.box(0.8, 0.75, 1.9, body, { at: [0, 0.55, 0.35], jitter: false });
      b.box(1.0, 0.25, 0.9, tint(body, -0.1), { at: [0, 0.75, -0.55], jitter: false });
      for (const sd of [-1, 1]) {
        b.log(0.62, 0.38, 0x1d1d1f, { at: [sd * 0.72, 0, -0.6], segs: 10, jitter: false });
        b.log(0.36, 0.26, 0x1d1d1f, { at: [sd * 0.58, 0, 1.05], segs: 8, jitter: false });
        b.box(0.5, 0.06, 0.9, tint(body, -0.05), { at: [sd * 0.72, 1.3, -0.6], jitter: false });
      }
      b.cyl(0.05, 0.6, P.iron, { at: [0.25, 1.3, 0.95], segs: 5, jitter: false });
      if (big) {
        b.box(1.1, 1.25, 1.1, P.glassDark, { at: [0, 1.0, -0.6], mat: 'glass', jitter: false });
        b.box(1.2, 0.1, 1.2, body, { at: [0, 2.25, -0.6], jitter: false });
      } else {
        b.box(0.4, 0.4, 0.15, 0x2a2a2a, { at: [0, 1.0, -0.75], jitter: false });
        b.beam([0, 1.0, -0.3], [0, 1.4, 0.0], 0.04, 0.04, P.iron, { jitter: false });
      }
    });
  });
}

export const modernFarm: BuildingDef = {
  id: 'modern-farm',
  name: 'Modern farm',
  style: 'Post-war agricultural',
  date: 'c. 1968',
  summary:
    'After the Second World War the Agriculture Act of 1947 guaranteed farmers’ prices, and from 1957 government grants paid for new farm buildings. ' +
    'Tractors and combine harvesters had replaced horses and the threshing barn, and the Victorian ranges, built for horses and hand labour, were pulled down. ' +
    'In their place stand wide sheds framed in steel portals, walled with concrete and spaced boarding that lets the air through, and roofed with corrugated ' +
    'asbestos-cement sheets, since replaced by fibre cement made without asbestos. The grain is dried and kept in round steel bins, and the grass is stored as silage in a tall sealed tower. ' +
    'The Georgian house is still the farmhouse, and the old barn stands empty beside the yard.',
  materials: ['steel portal frames', 'concrete panels', 'spaced timber boarding', 'corrugated asbestos-cement sheets', 'galvanised and glass-lined steel'],
  revisions: [
    {
      year: 2011,
      note:
        'The feed-in tariff, introduced in 2010, paid farms and householders for the electricity they generated, and the big shed is roofed with solar panels. The old barn, of no use to modern machines, ' +
        'has been converted into a house, its cart doors glazed; the straw is now made in big square bales, and a larger tractor with a cab stands in the yard.',
    },
  ],
  lookFor: [
    {
      label: 'Portal-frame shed',
      note: 'Steel frames, each a pair of columns and rafters joined rigidly, span the whole width without inner posts, leaving room for machines.',
      at: [4.4, 4.2, -2.3],
    },
    {
      label: 'Spaced boarding',
      note: 'Boards with gaps between them, often called Yorkshire boarding, let air through to keep stock and stored crops healthy but keep out the rain.',
      at: [22.7, 3.8, 0],
    },
    {
      label: 'Tower silo',
      note: 'A sealed tower of glass-lined steel, an American idea that reached British farms in the 1960s, keeps grass as silage for winter feed.',
      at: [-17.5, 12, -11.1],
    },
    {
      label: 'Grain bins',
      note: 'Round bins of corrugated steel hold the harvest after drying, filled from the top by an elevator.',
      at: [16, 6.5, -12.1],
    },
    {
      label: 'Old barn',
      note: 'The barn of 1790 survives, too small for a combine harvester; many like it have since been turned into houses.',
      at: [BARN.x - 7, 4.0, BARN.z + BARN.d / 2 + 0.2],
    },
  ],
  build(b) {
    farmhouse(b);
    barn(b);
    pond(b);
    roadHedge(b);

    const conc = tint(P.concrete, b.range(-0.03, 0.02));
    const barnFront = BARN.z + BARN.d / 2;

    // ---- the concrete yard and track
    b.box(18.5, 0.04, 8.5 - barnFront, tint(conc, 0.03), { at: [-4.75, 0, (8.5 + barnFront) / 2], jitter: false });
    b.box(3.2, 0.04, ROAD_Z - 8.5, tint(conc, 0.03), { at: [TRACK, 0, (ROAD_Z + 8.5) / 2], jitter: false });

    // ---- the big shed: a steel portal frame, three bays, open to the yard on two of them
    const sx0 = 4.5;
    const sx1 = 22.4;
    const sz0 = -8;
    const sz1 = 9;
    const sxc = (sx0 + sx1) / 2;
    const szc = (sz0 + sz1) / 2;
    const sH = 5.5;
    const sRise = 2.4;
    const frames = spread(4, sz0, sz1);
    b.box(sx1 - sx0, 0.06, sz1 - sz0, conc, { at: [sxc, 0, szc], jitter: false });
    // walls: concrete panels below, boarding above
    b.box(0.2, 2.0, sz1 - sz0, conc, { at: [sx1 - 0.1, 0, szc] });
    boarding(b, sz1 - sz0, 2.0, sH, [sx1 - 0.1, 0, szc], '+x');
    b.box(sx1 - sx0, 2.0, 0.2, conc, { at: [sxc, 0, sz0 + 0.1] });
    boarding(b, sx1 - sx0, 2.0, sH, [sxc, 0, sz0 + 0.1], '-z');
    const bayS = frames[2];
    b.box(0.2, 2.0, sz1 - bayS, conc, { at: [sx0 + 0.1, 0, (bayS + sz1) / 2] });
    boarding(b, sz1 - bayS, 2.0, sH, [sx0 + 0.1, 0, (bayS + sz1) / 2], '-x');
    const dW = 5.4;
    for (const s of [-1, 1]) {
      const x0 = s < 0 ? sx0 : sxc + dW / 2;
      const x1 = s < 0 ? sxc - dW / 2 : sx1;
      b.box(x1 - x0, 2.0, 0.2, conc, { at: [(x0 + x1) / 2, 0, sz1 - 0.1] });
      boarding(b, x1 - x0, 2.0, sH, [(x0 + x1) / 2, 0, sz1 - 0.1], '+z');
    }
    b.box(dW, sH - 4.6, 0.2, BOARD, { at: [sxc, 4.6, sz1 - 0.1] });
    b.panel(dW - 0.2, 4.6, P.cladGreen, { at: [sxc - 0.1, 0, sz1], facing: '+z', depth: 0.1 });
    b.panel(0.06, 4.5, tint(P.cladGreen, -0.12), { at: [sxc, 0, sz1], facing: '+z', depth: 0.14 });
    b.box(dW * 2 + 0.4, 0.2, 0.2, STEEL, { at: [sxc + dW / 2, 4.7, sz1 + 0.2] });
    // the frames: columns at the open side and the eaves beam
    for (const z of frames) {
      if (z >= bayS) continue;
      b.box(0.3, sH, 0.4, STEEL, { at: [sx0 + 0.15, 0, Math.max(z, sz0 + 0.2)] });
    }
    b.box(0.3, 0.45, bayS - sz0, STEEL, { at: [sx0 + 0.15, sH - 0.45, (sz0 + bayS) / 2] });
    b.gable(sx1 - sx0, sz1 - sz0, sRise, FIBRE, { at: [sxc, sH, szc], ridge: 'z', overhang: 0.35, wall: BOARD, thick: 0.12 });
    // clear rooflight sheets in the west slope
    const pitch = Math.atan2(sRise, (sx1 - sx0) / 2);
    const tR = (0.12 * Math.hypot((sx1 - sx0) / 2, sRise)) / ((sx1 - sx0) / 2);
    for (const z of [frames[0] + 2.8, frames[1] + 2.8, frames[2] + 2.8]) {
      const u = 4.6;
      const run = 7.4 / Math.cos(pitch);
      b.box(run, 0.03, 0.95, tint(FIBRE, 0.1), { at: [sxc - u, sH + tR + sRise * (1 - u / 9) - 0.01, z], rot: [0, 0, pitch], jitter: false });
    }
    // a yard floodlight under the eaves
    b.box(0.5, 0.3, 0.3, P.iron, { at: [sx0 - 0.1, sH - 0.8, -2.4] });
    b.box(0.4, 0.04, 0.22, P.windowLit, { at: [sx0 - 0.1, sH - 0.83, -2.4], jitter: false });
    b.light([sx0 - 1, 0, -2.4], 12, 0xffe6c0);

    // ---- the cattle shed on the west of the yard, open above a feed barrier
    const cx0 = -22.7;
    const cx1 = -14;
    const cz0 = -9;
    const cz1 = 6;
    const cxc = (cx0 + cx1) / 2;
    const czc = (cz0 + cz1) / 2;
    const cH = 4.0;
    b.box(cx1 - cx0, 0.06, cz1 - cz0, tint(P.crop, -0.12), { at: [cxc, 0, czc], jitter: false });
    b.box(0.2, 1.8, cz1 - cz0, conc, { at: [cx0 + 0.1, 0, czc] });
    boarding(b, cz1 - cz0, 1.8, cH, [cx0 + 0.1, 0, czc], '-x');
    for (const z of [cz0 + 0.1, cz1 - 0.1]) {
      b.box(cx1 - cx0, 1.8, 0.2, conc, { at: [cxc, 0, z] });
      boarding(b, cx1 - cx0, 1.8, cH, [cxc, 0, z], z > 0 ? '+z' : '-z');
    }
    b.box(0.3, 0.6, cz1 - cz0, conc, { at: [cx1 - 0.15, 0, czc] });
    for (const z of spread(4, cz0 + 0.2, cz1 - 0.2)) b.box(0.25, cH, 0.3, STEEL, { at: [cx1 - 0.15, 0, z] });
    b.box(0.25, 0.35, cz1 - cz0, STEEL, { at: [cx1 - 0.15, cH - 0.35, czc] });
    b.box(0.08, 0.08, cz1 - cz0, STEEL, { at: [cx1 - 0.15, 1.5, czc] });
    for (const z of spread(14, cz0 + 0.8, cz1 - 0.8)) b.beam([cx1 - 0.15, 0.6, z - 0.25], [cx1 - 0.15, 1.5, z + 0.25], 0.05, 0.05, STEEL);
    b.gable(cx1 - cx0, cz1 - cz0, 1.2, FIBRE, { at: [cxc, cH, czc], ridge: 'z', overhang: 0.3, wall: BOARD, thick: 0.12 });
    b.box(0.5, 0.25, cz1 - cz0 - 0.6, tint(FIBRE, -0.15), { at: [cxc, cH + 1.2, czc] });
    for (const [z, c] of [[-6.5, 0x2a2624], [-3.4, 0xe9e4da], [0.2, 0x2a2624], [3.4, 0x7a5a42]] as const) {
      cow(b, [cx1 - 1.5, 0, z], Math.PI / 2, c);
    }

    // ---- the tower silo at the end of the barn
    const tx = -17.5;
    const tz = -14;
    const blue = mix(P.cladBlue, P.doorBlue, 0.45);
    b.cyl(3.15, 0.5, conc, { at: [tx, 0, tz], segs: 16 });
    b.cyl(2.8, 17, blue, { at: [tx, 0.5, tz], segs: 16 });
    b.dome(2.85, tint(blue, 0.05), { at: [tx, 17.5, tz], squash: 0.35, segs: 16 });
    b.cyl(2.86, 0.35, P.white, { at: [tx, 15.6, tz], segs: 16 });
    for (const dx of [-0.25, 0.25]) b.box(0.06, 17.5, 0.06, P.steel, { at: [tx + dx, 0.5, tz + 2.95] });
    for (const y of spread(9, 2.5, 17)) b.box(0.6, 0.05, 0.6, P.steel, { at: [tx, y, tz + 3.0] });
    b.cyl(0.13, 17.5, P.steel, { at: [tx + 2.05, 0.5, tz + 2.05], segs: 6 });
    b.box(1.6, 1.0, 1.0, P.steel, { at: [tx + 2.4, 0.5, tz + 1.8], rotY: -0.7 });

    // ---- the grain store: round steel bins filled by an elevator
    const binX = [11.5, 16, 20.5];
    const bz = -14.2;
    b.box(13.6, 0.25, 5.4, conc, { at: [16, 0, bz], jitter: false });
    for (const x of binX) {
      b.cyl(2.05, 5.6, P.zinc, { at: [x, 0.25, bz], segs: 14 });
      for (const y of [1.8, 3.7]) b.cyl(2.08, 0.08, tint(P.zinc, -0.08), { at: [x, 0.25 + y, bz], segs: 14 });
      b.cone(2.2, 1.1, tint(P.zinc, 0.04), { at: [x, 5.85, bz], segs: 14 });
    }
    const ex = 9.3;
    b.box(0.6, 10, 0.6, P.cladYellow, { at: [ex, 0, bz] });
    b.box(0.9, 0.7, 0.9, P.cladYellow, { at: [ex, 10, bz] });
    for (const x of binX) b.beam([ex + 0.4, 10.1, bz], [x, 7.0, bz], 0.18, 0.18, P.steel);
    b.box(1.6, 1.0, 1.6, tint(P.zinc, -0.1), { at: [ex + 0.4, 0, bz + 3.0] });

    // ---- the orchard and garden beyond the house
    for (const [x, z] of [[-20.6, 10.5], [-21.2, 16.0]] as const) {
      b.tree(b.range(3.8, 4.8), { at: [x, 0, z], color: tint(P.leaf, b.range(-0.04, 0.04)) });
    }

    b.collider(HOUSE.w, HOUSE.d, { at: [HOUSE.x, 0, HOUSE.z] });
    b.collider(BARN.l, BARN.d, { at: [BARN.x, 0, BARN.z] });
    b.collider(0.6, sz1 - sz0, { at: [sx1, 0, szc] });
    b.collider(sx1 - sx0, 0.6, { at: [sxc, 0, sz0] });
    b.collider(sx1 - sx0, 0.6, { at: [sxc, 0, sz1] });
    b.collider(0.6, sz1 - bayS, { at: [sx0, 0, (bayS + sz1) / 2] });
    b.collider(cx1 - cx0, cz1 - cz0, { at: [cxc, 0, czc] });
    b.collider(6.4, 6.4, { at: [tx, 0, tz] });
    b.collider(13.6, 5.4, { at: [16, 0, bz] });

    // ---- what changed by 2011 (built last, so nothing else moves): the barn converted,
    // solar panels on the big shed, big bales in place of small ones, a newer tractor and car
    const today = b.since(2011);
    barnDoors(b, today);
    if (today) {
      // a garden fence in front of the converted barn
      for (const [x0, x1] of [[BARN.x - BARN.l / 2, TRACK - 1.8], [TRACK + 1.8, BARN.x + BARN.l / 2]]) {
        for (const x of spread(Math.round((x1 - x0) / 2) + 1, x0, x1)) b.box(0.1, 1.0, 0.1, P.oak, { at: [x, 0, -5.6], jitter: false });
        for (const y of [0.45, 0.85]) b.box(x1 - x0, 0.08, 0.05, P.oak, { at: [(x0 + x1) / 2, y, -5.6], jitter: false });
        b.box(x1 - x0, 0.05, -5.6 - (barnFront + 0.3), P.grass, { at: [(x0 + x1) / 2, 0, (-5.6 + barnFront + 0.3) / 2], jitter: false });
      }
      // solar panels on the east slope of the big shed
      const tS = tR;
      for (const u of [1.6, 4.3, 7.0]) {
        const y = sH + tS + sRise * (1 - u / 9) + 0.02;
        b.box(2.5, 0.06, sz1 - sz0 - 0.8, P.solar, { at: [sxc + u, y, szc], rot: [0, 0, -pitch], jitter: false });
        for (const z of spread(8, sz0 + 0.8, sz1 - 0.8)) {
          b.box(2.5, 0.07, 0.04, P.aluminium, { at: [sxc + u, y + 0.005, z], rot: [0, 0, -pitch], jitter: false });
        }
      }
      // big square bales stacked in the open bays
      b.loose(() => {
        for (let i = 0; i < 2; i++) {
          for (let j = 0; j < 4; j++) {
            for (let k = 0; k < 3 - (j === 3 ? 1 : 0); k++) {
              b.box(2.4, 0.88, 1.18, tint(P.crop, -0.06 + ((i + j + k) % 2) * 0.04), { at: [6.4 + i * 2.45, k * 0.9 + 0.06, -6.6 + j * 1.25], jitter: false });
            }
          }
        }
      });
      tractor(b, [-1.0, 0, 0.5], 0.7, true);
      car(b, 'modern', P.doorBlue, [-8.5, 0, 6.5], Math.PI / 2);
    } else {
      // small bales stacked in layers
      b.loose(() => {
        for (let k = 0; k < 7; k++) {
          b.box(4.4, 0.44, 4.6, tint(P.crop, ((k % 2) * 2 - 1) * 0.03), { at: [7.6, 0.06 + k * 0.45, -5.2], jitter: false });
        }
      });
      tractor(b, [-1.0, 0, 0.5], 0.7, false);
      car(b, 'sixties', 0x8c8f6a, [-8.5, 0, 6.5], Math.PI / 2);
    }
  },
};
