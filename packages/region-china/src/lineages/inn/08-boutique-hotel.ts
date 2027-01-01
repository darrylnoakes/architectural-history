import { P, bays, spread, tint, type Builder, type BuildingDef } from '@ah/kit';
import { CANAL, bicycle, canalStrip, lantern, plaque, strips, strokes } from './shared';

/*
 * Two old Qing houses on a lane, joined and made into a small hotel. On the lane (+Z) the two front
 * ranges stand as they were, whitewashed walls repaired, stepped fire gables, a stone-framed gate,
 * the old lattice of the east house now glazed. Behind each a skywell: the west one roofed in glass
 * as the lounge, the east one open with a tree. At the back a new two-storey range with big
 * steel-framed windows looks over the canal, and the café has its tables on the walk by the steps.
 */

const ZF = 9.4; // the lane front
const ZM = 4.4; // back of the front ranges
const ZR = 0.8; // front of the rear range (the skywells lie between)
const ZB = -5.4; // back of the rear range, on the canal walk
const BASE = 0.3;
const EAVE = 6.0; // front ranges, two low storeys
const LOFT = 3.2;
const REAR = 6.6; // rear range eaves
const QING = { sag: 0.35, upturn: 0.2, sweep: 0.5, ridgeColor: P.greyTileLight };

/** A steel-framed window wall on a face: thin black mullions and transoms over dark glass. */
function steelWall(b: Builder, x: number, y: number, z: number, w: number, h: number, cols: number, rows: number, facing: '+z' | '-z'): void {
  b.panel(w, h, P.glassDark, { at: [x, y, z], facing, depth: 0.04 });
  const out = facing === '+z' ? 0.06 : -0.06;
  b.group({ at: [x, y, z + out], rotY: facing === '+z' ? 0 : Math.PI }, () => {
    strips(b, -w / 2, w / 2, 0, h, 0, cols + 1, 0.06, P.black);
    for (let j = 0; j <= rows; j++) b.box(w, 0.06, 0.04, P.black, { at: [0, (h * j) / rows - (j === rows ? 0.06 : 0), 0], jitter: false });
  });
}

export const boutiqueHotel: BuildingDef = {
  id: 'boutique-hotel',
  name: 'Courtyard boutique hotel',
  style: 'Restoration and new Chinese style',
  date: 'c. 2014',
  summary:
    'From the 2000s the old towns of Jiangnan were restored for visitors, and courtyard houses that had been divided among many families since the 1950s were emptied, repaired and turned into guesthouses, bars and small hotels. ' +
    'Here two Qing houses on a lane are joined into one: their whitewashed walls are patched and repainted, the stepped fire gables and grey tile roofs mended, and the old lattice windows kept with glass set behind them. The western skywell is roofed in glass as the lounge; the eastern one is left open to the sky. ' +
    'At the back, where outbuildings stood, a new two-storey range has big steel-framed windows over the canal, and the café puts its tables out on the walk by the old water steps. Generic.',
  materials: ['whitewashed brick, repaired', 'grey clay tiles, relaid', 'China fir lattice with glass', 'granite', 'steel windows', 'laminated glass'],
  lookFor: [
    { label: 'Glass in the old lattice', note: 'The lattice leaves of the old shop front are kept, with sheets of glass fixed behind them in place of paper and shell.', at: [5.6, 2.0, ZF + 0.1] },
    { label: 'Skywell roofed in glass', note: 'The western court (tianjing) is covered by a glass roof on a light steel frame, making it a lounge without hiding the sky.', at: [-5.6, EAVE - 0.3, (ZM + ZR) / 2] },
    { label: 'Stepped fire gables', note: 'The old brick fire walls between the houses and at the ends, stepped and coped with tiles, repaired and limewashed.', at: [0, 8.0, (ZF + ZM) / 2] },
    { label: 'Steel-framed windows', note: 'The new rear range has tall windows in thin black steel frames, a sign that it is new work and not a copy of the old.', at: [-4.0, 4.6, ZB - 0.1] },
    { label: 'Café on the canal', note: 'Tables and umbrellas on the stone walk by the water steps, where boats once unloaded.', at: [-3.0, 1.2, -7.2] },
  ],
  influences: ['new-chinese-style'],
  build(b) {
    canalStrip(b, P.jinshanGranite);

    const wood = b.pick([P.lacquerBrown, tint(P.tungOilWood, -0.06)]);
    const white = P.whitewash;
    const aged = P.whitewashAged;
    const tile = P.greyTile;
    const W = 22.8;
    const HW = W / 2; // 11.4
    const xsW = bays([3.4, 4.2, 3.4]).map((x) => x - HW / 2 - 0.1);
    const xsE = bays([3.4, 4.2, 3.4]).map((x) => x + HW / 2 + 0.1);
    const fd = ZF - ZM;
    const fz = (ZF + ZM) / 2;

    // ---- ground: a granite plinth under everything, the skywells paved
    b.terrace(W, ZF - ZB, BASE, P.jinshanGranite, { at: [0, 0, (ZF + ZB) / 2], top: tint(P.qingLimestone, 0.1) });

    // ---- the two front ranges: end walls, party wall, roofs and fire gables
    for (const x of [-HW + 0.15, 0, HW - 0.15]) b.box(0.3, EAVE - BASE, fd, white, { at: [x, BASE, fz] });
    for (const s of [-1, 1]) {
      b.curvedRoof(HW - 0.3, fd, 2.6, tile, { at: [s * HW / 2, EAVE, fz], form: 'yingshan', ridge: 'x', overhang: 0.6, ...QING, ridgeEnds: 'none', wall: white });
    }
    for (const [x, f] of [[-HW + 0.15, '-x'], [HW - 0.15, '+x'], [0, '+x']] as const) {
      b.stepGable(fd, EAVE, EAVE + 2.6, white, { at: [x, 0, fz], facing: f, steps: 3, sag: QING.sag });
    }
    // a granite dado along the lane where the plaster was repaired, a darker band of old whitewash under the eaves
    b.box(W, 0.6, 0.06, P.jinshanGranite, { at: [0, BASE, ZF + 0.03], jitter: false });
    b.box(W - 0.4, 0.35, 0.04, aged, { at: [0, EAVE - 0.55, ZF + 0.04], jitter: false });

    // west house: a blank front with a stone-framed gate (now the hotel door) and two small high windows
    b.box(HW - 0.3, EAVE - BASE, 0.3, white, { at: [-HW / 2, BASE, ZF - 0.15] });
    b.box(2.2, 3.0, 0.16, P.jinshanGranite, { at: [xsW[1] + 2.1, BASE, ZF + 0.05] });
    b.panel(1.6, 2.6, P.glassDark, { at: [xsW[1] + 2.1, BASE, ZF + 0.12], facing: '+z', depth: 0.04 });
    b.panel(0.04, 2.5, P.steel, { at: [xsW[1] + 2.1, BASE, ZF + 0.17], facing: '+z', depth: 0.03 });
    b.box(2.6, 0.16, 0.5, P.jinshanGranite, { at: [xsW[1] + 2.1, BASE + 3.0, ZF + 0.1] });
    b.curvedRoof(3.0, 0.8, 0.45, tile, { at: [xsW[1] + 2.1, BASE + 3.2, ZF + 0.3], form: 'xuanshan', ridge: 'x', overhang: 0.15, ...QING, ridgeEnds: 'none' });
    for (const x of [xsW[0] + 1.7, xsW[2] - 1.7]) {
      b.lattice(1.1, 0.8, wood, { at: [x, LOFT + 0.9, ZF + 0.02], facing: '+z', pattern: 'grid', cells: [4, 3], backing: P.glassDark });
    }
    // a small brass plate with the name, warm lights either side of the gate
    b.box(0.5, 0.8, 0.03, P.bronze, { at: [xsW[1] + 0.55, BASE + 1.3, ZF + 0.02] });
    strokes(b, 0.36, 0.6, P.lacquerBlack, { at: [xsW[1] + 0.55, BASE + 1.4, ZF + 0.05], n: 3, vertical: true });
    for (const s of [-1, 1]) lantern(b, [xsW[1] + 2.1 + s * 1.45, BASE + 2.9, ZF + 0.4], P.windowLit, { r: 0.12 });

    // east house: the old shop front, ground floor of lattice leaves glazed behind, upper floor lattice windows
    const x0 = 0.15;
    const x1 = HW - 0.3;
    b.box(x1 - x0, 0.3, 0.28, wood, { at: [(x0 + x1) / 2, LOFT - 0.3, ZF - 0.1] });
    for (const x of xsE.slice(1, -1)) b.cyl(0.13, EAVE - BASE, wood, { at: [x, BASE, ZF - 0.2], segs: 6 });
    for (let k = 0; k < 3; k++) {
      const a = xsE[k] + (k === 0 ? 0.15 : 0.15);
      const c = xsE[k + 1] - (k === 2 ? 0.3 : 0.15);
      const n = 3;
      for (const x of spread(n, a, c)) {
        b.lattice((c - a) / n - 0.02, LOFT - 0.3 - BASE, wood, { at: [x, BASE, ZF - 0.1], facing: '+z', pattern: 'grid', cells: [2, 4], lower: 0.3, backing: P.glassDark });
      }
      b.box(c - a, 0.8, 0.12, tint(wood, 0.05), { at: [(a + c) / 2, LOFT, ZF - 0.1] });
      b.lattice(c - a, EAVE - LOFT - 1.1, wood, { at: [(a + c) / 2, LOFT + 0.8, ZF - 0.1], facing: '+z', pattern: 'grid', cells: [Math.round((c - a) / 0.6), 2], backing: P.glassDark });
    }
    b.eaveSkirt(x1 - x0, fd, 0.8, 0.5, tile, { at: [(x0 + x1) / 2, LOFT - 0.25, fz], only: ['+z'], ...QING, upturn: 0.1, segs: 2 });
    plaque(b, 2.2, 0.55, P.lacquerBlack, P.gold, { at: [xsE[1] + 2.1, LOFT + 0.15 - 0.95, ZF + 0.6], facing: '+z', n: 3 });

    // back walls of the front ranges, onto the skywells: lattice doors glazed
    for (const xs of [xsW, xsE]) {
      for (let k = 0; k < 3; k++) {
        const a = xs[k] + 0.15;
        const c = xs[k + 1] - 0.15;
        if (k === 1) {
          for (const x of spread(3, a, c)) b.lattice((c - a) / 3 - 0.02, 2.6, wood, { at: [x, BASE, ZM], facing: '-z', pattern: 'grid', cells: [2, 3], lower: 0.3, backing: P.glassDark });
          b.box(c - a, EAVE - BASE - 2.6, 0.2, white, { at: [(a + c) / 2, BASE + 2.6, ZM] });
        } else {
          b.box(c - a, EAVE - BASE, 0.2, white, { at: [(a + c) / 2, BASE, ZM] });
          b.lattice(1.4, 1.0, wood, { at: [(a + c) / 2, BASE + 1.2, ZM - 0.1], facing: '-z', pattern: 'grid', cells: [4, 3], backing: P.glassDark });
        }
      }
    }

    // ---- the skywells: side walls, the west one roofed in glass, the east one open with a tree
    const sd = ZM - ZR;
    const sz = (ZM + ZR) / 2;
    for (const x of [-HW + 0.15, 0, HW - 0.15]) b.box(0.3, EAVE - 0.6 - BASE, sd, white, { at: [x, BASE, sz] });
    for (const x of [-HW + 0.15, 0, HW - 0.15]) b.box(0.44, 0.14, sd, tile, { at: [x, EAVE - 0.6, sz] });
    b.group({ at: [-HW / 2, EAVE - 0.5, sz] }, () => {
      const gw = HW - 0.4;
      for (const z of [-sd / 2 + 0.1, sd / 2 - 0.1]) b.box(gw, 0.14, 0.12, P.black, { at: [0, 0, z], jitter: false });
      for (const x of spread(6, -gw / 2 + 0.2, gw / 2 - 0.2)) b.beam([x, 0.1, -sd / 2 + 0.1], [x, 0.7, 0], 0.08, 0.1, P.black);
      for (const x of spread(6, -gw / 2 + 0.2, gw / 2 - 0.2)) b.beam([x, 0.1, sd / 2 - 0.1], [x, 0.7, 0], 0.08, 0.1, P.black);
      for (const s of [-1, 1]) b.box(gw, 0.04, Math.hypot(sd / 2, 0.6), P.glass, { at: [0, 0.4, s * sd / 4], rot: [s * Math.atan2(0.6, sd / 2), 0, 0], mat: 'glass', jitter: false });
    });
    // the lounge under the glass: low sofas and a table
    b.loose(() => {
      for (const x of [-7.6, -3.6]) {
        b.box(2.0, 0.42, 0.8, P.cream, { at: [x, BASE, sz + 0.6] });
        b.box(1.0, 0.4, 0.7, wood, { at: [x, BASE, sz - 0.4] });
      }
    });
    // the open skywell: a stone basin, a tree, potted plants
    b.cyl(0.6, 0.6, P.qingLimestone, { at: [3.4, BASE, sz], segs: 8 });
    b.tree(5.6, { at: [7.6, BASE, sz], kind: 'round' });
    b.loose(() => { for (const x of [1.4, 9.8]) b.cyl(0.28, 0.5, P.terracotta, { at: [x, BASE, sz + 1.1], segs: 6 }); });

    // ---- the new rear range: two storeys, white walls, steel windows to the canal and the skywells
    const rd = ZR - ZB;
    const rz = (ZR + ZB) / 2;
    b.box(W, REAR - BASE, rd, white, { at: [0, BASE, rz] });
    b.box(W + 0.1, 0.18, rd + 0.1, P.concrete, { at: [0, BASE + 3.1, rz] });
    b.gable(W, rd, 2.0, tile, { at: [0, REAR, rz], ridge: 'x', overhang: 0.5, wall: white });
    b.box(W + 1.0, 0.12, 0.3, P.steel, { at: [0, REAR - 0.12, ZB - 0.45] });
    b.box(W + 1.0, 0.12, 0.3, P.steel, { at: [0, REAR - 0.12, ZR + 0.45] });
    // the canal side: full-height glazing below (the café), tall windows above
    steelWall(b, -3.4, BASE + 0.05, ZB - 0.02, 14.0, 2.8, 10, 2, '-z');
    for (const x of spread(6, -10.0, 10.0)) steelWall(b, x, BASE + 3.6, ZB - 0.02, 2.0, 2.3, 2, 3, '-z');
    b.panel(1.2, 2.4, P.steel, { at: [8.2, BASE, ZB - 0.02], facing: '-z' });
    // the skywell side
    for (const x of [-7.6, -3.6, 3.6, 7.6]) {
      steelWall(b, x, BASE + 0.05, ZR + 0.02, 2.4, 2.6, 3, 2, '+z');
      steelWall(b, x, BASE + 3.6, ZR + 0.02, 2.0, 2.0, 2, 2, '+z');
    }

    // ---- the café on the canal walk: tables, chairs, umbrellas, a counter of planters, warm string lights
    b.loose(() => {
      for (const x of [-9.6, -6.4, -3.2, 0.0, 3.2]) {
        const z = -7.25 + (x === 0 ? 0.15 : 0);
        b.cyl(0.42, 0.05, P.white, { at: [x, 0.72, z], segs: 8 });
        b.cyl(0.05, 0.72, P.steel, { at: [x, 0, z], segs: 4 });
        for (const s of [-1, 1]) b.box(0.42, 0.45, 0.42, P.lacquerBrown, { at: [x + s * 0.7, 0, z] });
        b.cyl(0.03, 2.3, P.steel, { at: [x, 0.77, z], segs: 4 });
        b.cone(1.25, 0.45, P.cream, { at: [x, 2.65, z], segs: 8 });
      }
    });
    b.box(16.4, 0.5, 0.4, P.greyBrickDark, { at: [-3.0, 0, -6.0] });
    b.lasting(() => { b.box(16.2, 0.22, 0.3, P.leaf, { at: [-3.0, 0.5, -6.0] }); });
    for (const x of spread(10, -10.6, 3.8)) b.box(0.1, 0.1, 0.1, P.windowLit, { at: [x, 2.95 + 0.12 * Math.cos(x * 1.3), -6.0], jitter: false });
    b.light([-3.4, 0, -7.2], 8, 0xffd8a0);
    // a boat for guests tied at the steps
    b.loose(() => {
      b.group({ at: [CANAL.stepX - 5.2, CANAL.water, CANAL.face - 1.1] }, () => {
        b.box(5.2, 0.45, 1.5, P.tungOilWood, { at: [0, -0.25, 0] });
        b.box(1.6, 0.08, 1.6, P.cream, { at: [0.4, 0.2, 0] });
      });
    });

    // ---- the lane: a bicycle against the wall, potted bamboo by the gate
    bicycle(b, [-9.0, 0, ZF + 0.45], 0, P.doorGreen);
    b.loose(() => {
      for (const x of [xsW[1] + 0.4, xsW[2] + 0.2]) {
        b.cyl(0.32, 0.6, P.greyBrickDark, { at: [x, 0, ZF + 0.5], segs: 6 });
        for (const d of [-0.1, 0.1]) b.beam([x + d, 0.6, ZF + 0.5], [x + d * 3, 2.4, ZF + 0.5], 0.04, 0.04, P.bamboo);
        b.blob(0.4, P.leaf, { at: [x, 2.2, ZF + 0.5], stretch: [1, 1.6, 1] });
      }
    });

    b.collider(W, ZF - ZB, { at: [0, 0, (ZF + ZB) / 2] });
  },
};
