import { P, tint, mix, spread, type BuildingDef } from '@ah/kit';
import { cow } from '../lineages/home/shared';
import { BARN, HOUSE, TRACK, ROAD_Z, barn, barnDoors, cart, farmhouse, fieldGate, pond, quickset, roadHedge, roundRick } from './farm-shared';

export const enclosureFarm: BuildingDef = {
  id: 'enclosure-farm',
  name: 'Enclosure farmstead',
  style: 'Georgian',
  date: 'c. 1790',
  summary:
    'Between the 1750s and the 1820s Parliament passed thousands of Enclosure Acts, each sharing out a parish’s open fields and commons ' +
    'among its landowners as compact fields fenced with new hedges. Many farmers then built a new farmstead out on their own land, away from the village. ' +
    'The house is a plain brick box of three bays with sash windows and a hipped roof, the plain symmetrical pattern of Georgian building. ' +
    'Behind it the buildings stand round a fold yard where cattle were wintered on straw, trampling it into manure for the fields, ' +
    'and the barn, where the corn was threshed by hand with flails through the winter, is the largest of them. Unlike the longhouse, people and beasts no longer share a roof.',
  materials: ['red brick', 'handmade clay tiles', 'painted timber sashes', 'oak posts and doors', 'hawthorn hedges'],
  lookFor: [
    {
      label: 'Three-bay front',
      note: 'A central door between two windows, three windows above, all in line: the symmetrical front of the Georgian house, turned to the road.',
      at: [HOUSE.x, 4.6, HOUSE.z + HOUSE.d / 2 + 0.3],
    },
    {
      label: 'Cart doors',
      note: 'Doors tall enough for a laden wagon open on to the threshing floor; the smaller doors opposite let a draught through to blow the chaff from the grain.',
      at: [BARN.x, 4.9, BARN.z + BARN.d / 2 + BARN.porchD + 0.3],
    },
    {
      label: 'Breathers',
      note: 'Holes left in the brickwork in a diamond pattern let air through to keep the stored corn dry.',
      at: [BARN.x + 8.8, 3.7, BARN.z + BARN.d / 2 + 0.2],
    },
    {
      label: 'Shelter shed',
      note: 'An open-fronted shed on timber posts round the fold yard, where the cattle could get out of the weather.',
      at: [8.9, 2.0, 0.5],
    },
    {
      label: 'Quickset hedge',
      note: 'The new fields had to be fenced, usually with young hawthorn, called quick, planted on a bank; a quickset hedge rings the rickyard.',
      at: [13.4, 1.6, -10],
    },
  ],
  influences: ['dutch-classicism'],
  build(b) {
    farmhouse(b);
    barn(b);
    barnDoors(b, false);
    pond(b);
    roadHedge(b);

    const brick = b.pick([P.brickRed, tint(P.brickRed, -0.04), tint(P.brickOrange, -0.05)]);
    const tile = b.pick([P.tileRed, tint(P.tileRed, -0.05), P.tileBrown]);
    const yard = mix(P.mud, P.crop, 0.3);
    const barnFront = BARN.z + BARN.d / 2;

    // ---- the fold yard behind the house, walled from the house and the track
    const yz0 = barnFront;
    const yz1 = 5.2;
    b.box(22, 0.03, yz1 - yz0, yard, { at: [BARN.x, 0, (yz0 + yz1) / 2], jitter: false });
    b.loose(() => {
      for (const [x, z, w, d] of [[-8, -3, 4, 3], [3, 0.5, 3.5, 2.5], [-11, 1.5, 2.5, 3]] as const) {
        b.box(w, 0.04, d, tint(P.crop, -0.08), { at: [x, 0, z] });
      }
    });
    b.blob(1.3, tint(P.soil, -0.04), { at: [-8.5, 0.2, -2.5], stretch: [1.6, 0.55, 1.2] });
    for (const [x0, x1] of [[-14, TRACK - 1.7], [TRACK + 1.7, 8.5]]) {
      b.box(x1 - x0, 1.6, 0.35, brick, { at: [(x0 + x1) / 2, 0, yz1] });
      b.box(x1 - x0 + 0.05, 0.12, 0.45, tint(brick, -0.1), { at: [(x0 + x1) / 2, 1.6, yz1] });
    }
    fieldGate(b, [TRACK, 0, yz1], 3.2);
    // the track from the road
    b.box(3.2, 0.03, ROAD_Z - yz1, P.earth, { at: [TRACK, 0, (ROAD_Z + yz1) / 2], jitter: false });
    // a stone trough and the beasts
    b.box(2.2, 0.55, 0.7, P.limestone, { at: [4.5, 0, 3.8] });
    b.box(2.0, 0.04, 0.5, P.water, { at: [4.5, 0.53, 3.8], mat: 'glass', jitter: false });
    cow(b, [-4.5, 0, -1.5], 0.9, b.pick([0x7a5a42, 0x5a4a3c, 0x8e6e50]));
    cow(b, [1.5, 0, -4.0], -2.4, b.pick([0xe6dccb, 0x6a4a34, 0x3a302a]));
    cow(b, [5.5, 0, 1.0], 2.0, b.pick([0x8e6e50, 0xe6dccb]));
    cow(b, [10.0, 0, -5.5], -1.4, 0x7a5a42);

    // ---- the stable range on the west of the yard, with a hayloft in the roof
    const sx = -16.75;
    const sz = -4;
    const sw = 5.5;
    const sl = 16;
    const sh = 3.6;
    b.box(sw, sh, sl, brick, { at: [sx, 0, sz] });
    b.gable(sw, sl, 2.6, tile, { at: [sx, sh, sz], ridge: 'z', overhang: 0.3, wall: brick });
    for (const z of [-9, -3.5, 2]) {
      b.panel(1.2, 2.15, P.oakDark, { at: [sx + sw / 2, 0.02, sz + z], facing: '+x' });
      b.panel(1.2, 0.07, P.timberBlack, { at: [sx + sw / 2, 1.1, sz + z], facing: '+x', depth: 0.09 });
      b.panel(1.5, 0.25, tint(brick, 0.06), { at: [sx + sw / 2, 2.17, sz + z], facing: '+x', depth: 0.03 });
    }
    for (const z of [-6.2, -0.7, 4.8]) b.window(0.8, 0.7, { at: [sx + sw / 2, 1.5, sz + z], facing: '+x', frame: P.oak, bars: [3, 1] });
    for (const z of [-5, 3]) b.window(0.7, 0.6, { at: [sx - sw / 2, 1.8, sz + z], facing: '-x', frame: P.oak, bars: [2, 1] });
    // pitching door to the hayloft in the gable facing the house
    b.panel(1.0, 1.1, P.oakDark, { at: [sx, sh + 0.2, sz + sl / 2], facing: '+z' });
    b.panel(1.0, 2.0, P.oakDark, { at: [sx, 0.02, sz + sl / 2], facing: '+z' });

    // ---- open-fronted shelter sheds for the cattle on the east side
    const ex0 = 8.5;
    const ex1 = 12.6;
    const ez0 = barnFront + 0.2;
    const ez1 = yz1;
    const el = ez1 - ez0;
    const ezc = (ez0 + ez1) / 2;
    b.box(0.35, 2.4, el, brick, { at: [ex1 - 0.18, 0, ezc] });
    for (const z of [ez0 + 0.18, ez1 - 0.18]) b.box(ex1 - ex0, 2.4, 0.35, brick, { at: [(ex0 + ex1) / 2, 0, z] });
    b.shed(ex1 - ex0 + 0.4, el + 0.4, 1.0, tile, { at: [(ex0 + ex1) / 2, 2.4, ezc], high: '+x' });
    for (const z of spread(6, ez0 + 0.3, ez1 - 0.3)) {
      b.box(0.22, 2.4, 0.22, P.oak, { at: [ex0 + 0.25, 0, z] });
      b.box(0.36, 0.2, 0.36, P.limestone, { at: [ex0 + 0.25, 0, z] });
    }
    b.box(0.22, 0.22, el, P.oak, { at: [ex0 + 0.25, 2.2, ezc] });
    b.box(ex1 - ex0 - 0.5, 0.04, el - 0.6, tint(P.crop, -0.12), { at: [(ex0 + ex1) / 2, 0.02, ezc] });

    // ---- the cart shed, open to the south, with a cart and a plough
    const cx = 18;
    const cz = 2.5;
    const cw = 9;
    const cd = 5;
    b.box(cw, 2.6, 0.35, brick, { at: [cx, 0, cz - cd / 2 + 0.18] });
    for (const s of [-1, 1]) b.box(0.35, 2.6, cd, brick, { at: [cx + s * (cw / 2 - 0.18), 0, cz] });
    for (const x of [-1.5, 1.5]) {
      b.box(0.24, 2.6, 0.24, P.oak, { at: [cx + x, 0, cz + cd / 2 - 0.2] });
      b.box(0.4, 0.22, 0.4, P.limestone, { at: [cx + x, 0, cz + cd / 2 - 0.2] });
    }
    b.box(cw, 0.25, 0.25, P.oak, { at: [cx, 2.4, cz + cd / 2 - 0.2] });
    b.hip(cw + 0.2, cd + 0.2, 2.0, tile, { at: [cx, 2.6, cz], overhang: 0.35 });
    b.box(cw - 0.7, 0.03, cd - 0.5, P.earth, { at: [cx, 0, cz], jitter: false });
    cart(b, [cx - 3, 0, cz - 0.4], 0);
    cart(b, [cx + 0.2, 0, cz - 0.4], 0, tint(P.cedar, -0.1));
    b.loose(() => {
      b.beam([cx + 2.4, 0.15, cz - 1.5], [cx + 3.4, 0.9, cz + 0.8], 0.1, 0.1, P.oakDark);
      b.box(0.08, 0.5, 0.5, P.iron, { at: [cx + 2.4, 0.0, cz - 1.5] });
    });

    // ---- the rickyard, ringed by quickset hedges, with corn ricks on staddle stones
    const rx0 = 13.4;
    const rx1 = 22.5;
    const rz0 = -18.5;
    const rz1 = -2.4;
    quickset(b, rx0, rz0, rx0, rz1);
    quickset(b, rx1, rz0, rx1, rz1);
    quickset(b, rx0, rz0, rx1, rz0);
    quickset(b, rx0, rz1, 16.3, rz1);
    quickset(b, 19.7, rz1, rx1, rz1);
    fieldGate(b, [18, 0, rz1], 3.2);
    roundRick(b, 16.6, -14.8);
    roundRick(b, 19.6, -9.6, 1.7);
    // a long rick of hay with a thatched ridge
    b.loose(() => {
      b.box(2.8, 2.2, 5.2, tint(P.crop, -0.15), { at: [19.8, 0, -15.6], rotY: 0.05 });
      b.gable(2.8, 5.2, 1.7, P.thatch, { at: [19.8, 2.2, -15.6], ridge: 'z', overhang: 0.3, thick: 0.3, rotY: 0.05 });
    });

    // ---- a pigsty and the orchard beyond the stable
    b.box(3.4, 1.9, 3.0, brick, { at: [-21.2, 0, -9.5] });
    b.shed(3.8, 3.4, 0.6, tile, { at: [-21.2, 1.9, -9.5], high: '-x' });
    for (const [x, z, w, d] of [[-21.2, -7.0, 3.4, 0.25], [-22.8, -6.2, 0.25, 1.6], [-19.6, -6.2, 0.25, 1.6], [-21.2, -5.4, 3.4, 0.25]] as const) {
      b.box(w, 1.0, d, brick, { at: [x, 0, z] });
    }
    b.panel(0.7, 1.1, P.oakDark, { at: [-20.2, 0, -8.0], facing: '+z' });
    for (const [x, z] of [[-20.6, 9.6], [-21.0, 15.4], [-21.0, -14.5]] as const) {
      b.tree(b.range(3.8, 4.8), { at: [x, 0, z], color: tint(P.leaf, b.range(-0.04, 0.04)) });
    }

    b.collider(HOUSE.w, HOUSE.d, { at: [HOUSE.x, 0, HOUSE.z] });
    b.collider(BARN.l, BARN.d, { at: [BARN.x, 0, BARN.z] });
    b.collider(sw, sl, { at: [sx, 0, sz] });
    b.collider(cw, cd, { at: [cx, 0, cz] });
    b.collider(0.6, el, { at: [ex1 - 0.2, 0, ezc] });
  },
};
