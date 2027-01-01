import { P, bays, spread, tint, type BuildingDef } from '@ah/kit';
import { lantern, plaque, pond, roundTree, wall, type Pt } from './shared';

/*
 * A Ming garden stage for Kunqu, about 1580: a square pavilion with strongly upswept eaves standing
 * on stone piers at the edge of a pond, its back to a small dressing room on the bank, facing a
 * three-bay viewing hall across the water. A half-corridor runs along the west wall with leak
 * windows, rocks and bamboo fill the east, all inside a white garden wall.
 */

const CX = 17.3; // garden wall, half width
const ZF = 17.0;
const ZBK = -17.3;

const SZ = 4.6; // centre of the stage pavilion
const SC = 2.8; // half its column spacing
const FLOOR = 0.8; // its floor, over the water
const SCOL = 3.4;

const HZ = -11.6; // centre of the viewing hall
const HXS = bays([3.4, 4.0, 3.4]);
const HZS = bays([1.4, 3.4, 1.4]);
const HW = HXS[3] - HXS[0];
const HD = HZS[3] - HZS[0];
const HB = 0.55;
const HCOL = 3.7;

const POND: Pt[] = [
  [-12.5, -6.2], [-6.5, -7.4], [0, -7.0], [6.5, -7.6], [12.0, -6.0], [13.4, -1.5], [12.4, 3.6], [8.6, 6.2],
  [3.0, 6.4], [-3.0, 6.4], [-8.6, 6.4], [-12.6, 3.4], [-13.6, -1.6],
];

export const kunquPavilion: BuildingDef = {
  id: 'kunqu-pavilion',
  name: 'Garden stage for Kunqu',
  style: 'Ming, Jiangnan garden',
  date: 'c. 1580',
  summary:
    'In the middle of the sixteenth century the singer Wei Liangfu and his circle, working in Taicang and Kunshan near Suzhou, refined the local Kunshan tunes into a slow, ornate style sung to the flute, and Kunqu became the opera of the Jiangnan rich. ' +
    'Gentry families kept their own troupes and staged plays at home, and the garden was the theatre: a pavilion set at the edge of a pond, facing a hall across the water, so that the voices and the flute carried softly over it to the guests. ' +
    'The stage is a garden pavilion like any other, small, open on three sides and roofed with corners swept up hard in the Jiangnan way; a lattice screen with two doors closes the back, where the actors dress in a little room on the bank.',
  materials: ['fir frame lacquered dark brown', 'granite piers and paving', 'whitewashed brick', 'grey clay tiles', 'Lake Tai rock', 'paper lattice'],
  modelledOn:
    'Generic. Kunqu was performed in the halls and pavilions of private gardens across Jiangnan; pavilions over or beside water used for performances survive in several Suzhou gardens, all rebuilt in the Qing or later. Nothing here copies a particular garden.',
  influences: ['scholar-garden'],
  lookFor: [
    {
      label: 'Stage over the water',
      note: 'The pavilion stands on granite piers at the edge of the pond: the water was thought to carry the singing and the flute softly across to the listeners.',
      at: [SC + 0.3, FLOOR - 0.6, SZ - SC - 0.2],
    },
    {
      label: 'Upswept corners',
      note: 'The eaves rise steeply at the corners, the Jiangnan "tender corner" (nenqiang): lighter and more strongly curved than any roof of the north.',
      at: [-SC - 1.6, FLOOR + SCOL + 1.0, SZ - SC - 1.6],
    },
    {
      label: 'Viewing hall',
      note: 'Across the pond the hosts and their guests sat in the open-fronted hall, its lattice doors lifted out for the evening.',
      at: [0, HB + 1.8, HZ + HD / 2 + 0.3],
    },
    {
      label: 'Half-corridor and leak windows',
      note: 'A covered walk against the garden wall, with openings of lattice (lou chuang) that let glimpses through without opening the view.',
      at: [-CX + 0.4, 2.0, 2.0],
    },
    {
      label: 'Lake Tai rocks',
      note: 'Limestone dredged from Lake Tai, pitted and holed by the water, heaped into a little mountain beside the pond.',
      at: [11.2, 1.6, -11.6],
    },
  ],
  build(b) {
    const timber = b.pick([P.lacquerBrown, tint(P.lacquerBrown, -0.04)]);
    const plaster = P.whitewash;
    const stone = P.jinshanGranite;
    const tile = P.greyTile;
    const ridge = P.greyTileLight;
    const jn = { sag: 0.42, sweep: 0.5, ridgeColor: ridge, ridgeEnds: 'curl' as const, wall: plaster };

    // ---- the garden wall, white under a tiled coping, with a plain gate in the street front
    const wh = 3.6;
    wall(b, -CX, ZBK, CX, ZBK, wh, plaster);
    wall(b, -CX, ZBK, -CX, ZF, wh, plaster);
    wall(b, CX, ZBK, CX, ZF, wh, plaster);
    wall(b, -CX, ZF, -11.6, ZF, wh, plaster);
    wall(b, -8.4, ZF, CX, ZF, wh, plaster);
    b.group({ at: [-10, 0, ZF] }, () => {
      b.sym((s) => b.box(0.7, wh + 0.3, 0.6, plaster, { at: [s * 1.25, 0, 0] }));
      b.box(3.2, 1.2, 0.6, plaster, { at: [0, 2.7, 0] });
      b.box(2.0, 0.25, 0.7, P.greyBrick, { at: [0, 2.5, 0] });
      b.panel(1.7, 2.4, P.lacquerBlack, { at: [0, 0.05, 0.3], facing: '+z', depth: 0.04 });
      b.panel(0.04, 2.4, tint(P.lacquerBlack, 0.1), { at: [0, 0.05, 0.3], facing: '+z', depth: 0.06 });
      b.curvedRoof(3.6, 0.8, 0.7, tile, { at: [0, wh + 0.3, 0], form: 'xuanshan', ridge: 'x', overhang: 0.45, verge: 0.2, sag: 0.35, upturn: 0.25, ridgeEnds: 'curl', ridgeH: 0.24, ridgeColor: ridge, segs: 2, wall: plaster });
      plaque(b, [0, 2.95, 0.32], '+z', 1.3, 0.5, P.lacquerBlack, P.gold, 2);
    });

    // ---- the pond, dug out and edged with Lake Tai rocks; a paved path round the north
    pond(b, POND, { depth: 1.2, water: -0.45, rocks: 3.0 });

    // ---- the half-corridor along the west wall, from the gate to the hall, with leak windows
    const wz0 = -14.2;
    const wz1 = 15.6;
    b.box(2.6, 0.3, wz1 - wz0, stone, { at: [-CX + 1.5, 0, (wz0 + wz1) / 2] });
    for (const z of spread(8, wz0, wz1)) b.cyl(0.12, 2.75, timber, { at: [-CX + 2.6, 0.3, z], segs: 6 });
    b.box(0.18, 0.22, wz1 - wz0, timber, { at: [-CX + 2.6, 2.85, (wz0 + wz1) / 2] });
    b.eaveSkirt(0.4, wz1 - wz0, 2.6, 0.75, tile, { at: [-CX, 3.0, (wz0 + wz1) / 2], only: ['+x'], sag: 0.35, upturn: 0.3, ridgeColor: ridge, segs: 2 });
    for (const [z, pat] of [[6.6, 'ice'], [-4.2, 'diamond']] as const) {
      b.lattice(1.0, 1.2, P.greyBrick, { at: [-CX + 0.21, 1.1, z], facing: '+x', pattern: pat, backing: tint(P.whitewashAged, -0.1), cells: [5, 6] });
    }

    // ---- the dressing room on the south bank, two small bays under a gable roof
    b.group({ at: [0, 0, 10.2] }, () => {
      b.box(7.0, 0.35, 4.6, stone, { at: [0, 0, 0] });
      b.box(6.4, 3.1, 3.8, plaster, { at: [0, 0.35, 0] });
      b.sym((s) => b.lattice(1.4, 1.2, timber, { at: [s * 1.6, 1.4, 1.9], facing: '+z', pattern: 'grid', cells: [5, 4] }));
      b.panel(1.0, 2.1, timber, { at: [2.2, 0.35, -1.9], facing: '-z', depth: 0.05 });
      b.curvedRoof(6.4, 3.8, 1.5, tile, { at: [0, 3.45, 0], form: 'xuanshan', ridge: 'x', overhang: 0.6, verge: 0.4, sag: 0.35, upturn: 0.3, sweep: 0.5, ridgeEnds: 'curl', ridgeH: 0.3, ridgeColor: ridge, segs: 3, wall: plaster });
    });

    // ---- the stage pavilion on its granite piers
    b.collider(SC * 2 + 0.6, SC * 2 + 0.6, { at: [0, 0, SZ] });
    b.group({ at: [0, 0, SZ] }, () => {
      for (const x of [-SC, 0, SC]) for (const z of [-SC, SC]) b.box(0.6, FLOOR + 1.0, 0.6, stone, { at: [x, -1.0, z] });
      for (const x of [-SC, SC]) b.box(0.6, FLOOR + 1.0, 0.6, stone, { at: [x, -1.0, 0] });
      b.box(SC * 2 + 0.6, 0.3, SC * 2 + 0.6, stone, { at: [0, FLOOR - 0.3, 0] });
      b.box(SC * 2 + 0.2, 0.05, SC * 2 + 0.2, tint(P.tungOilWood, -0.05), { at: [0, FLOOR, 0], jitter: false });
      b.deck(SC * 2 + 0.4, SC * 2 + 0.4, FLOOR + 0.05, { at: [0, 0, SZ] }); // decks do not follow the group
      // a short bridge from the bank behind to the dressing room door
      b.box(2.2, 0.3, 1.2, stone, { at: [0, FLOOR - 0.3, SC + 0.9] });
      // columns, beams, and the lattice screen across the back with its two doors
      b.pillars([-SC, SC], [-SC, SC], 0.15, SCOL, timber, { at: [0, FLOOR, 0], segs: 6 });
      const beamY = FLOOR + SCOL - 0.3;
      for (const z of [-SC, SC]) b.box(SC * 2 + 0.3, 0.3, 0.22, timber, { at: [0, beamY, z] });
      for (const x of [-SC, SC]) b.box(0.22, 0.3, SC * 2 + 0.3, timber, { at: [x, beamY, 0] });
      // hanging lattice fringe under the front beam (guazi)
      b.lattice(SC * 2 - 0.3, 0.45, timber, { at: [0, beamY - 0.45, -SC - 0.02], facing: '-z', pattern: 'grid', cells: [9, 1], backing: null });
      b.box(SC * 2, 2.6, 0.12, tint(timber, 0.04), { at: [0, FLOOR, SC] });
      b.loose(() => {
        b.sym((s) => {
          b.box(1.0, 2.1, 0.06, s > 0 ? P.lacquerRed : P.templeYellow, { at: [s * 1.6, FLOOR, SC - 0.08] }); // door curtains
        });
      });
      b.lattice(SC * 2 - 0.3, beamY - FLOOR - 2.6, timber, { at: [0, FLOOR + 2.6, SC - 0.07], facing: '-z', pattern: 'grid', cells: [10, 1] });
      plaque(b, [0, FLOOR + 1.0, SC - 0.07], '-z', 1.0, 1.0, tint(P.paperWindow, -0.06), P.lacquerBlack, 2);
      // low railings along the two sides; the front is open to the water
      b.sym((s) => {
        b.box(0.1, 0.55, SC * 2 - 0.4, timber, { at: [s * SC, FLOOR, -0.2] });
        b.box(0.22, 0.08, SC * 2 - 0.4, timber, { at: [s * SC, FLOOR + 0.55, -0.2] });
      });
      // a table and two chairs, and the flute player's stool
      b.loose(() => { b.box(1.0, 0.8, 0.55, tint(P.lacquerBrown, 0.06), { at: [0, FLOOR, 0.6] }); });
      b.loose(() => { b.sym((s) => b.box(0.45, 0.9, 0.45, tint(P.lacquerBrown, 0.1), { at: [s * 0.9, FLOOR, 0.9] })); });
      // the roof: hip-and-gable, the Jiangnan corners swept up hard
      b.curvedRoof(SC * 2, SC * 2, 2.5, tile, { at: [0, FLOOR + SCOL, 0], form: 'xieshan', ridge: 'x', overhang: 1.15, upturn: 1.25, ...jn });
      b.sym((s) => lantern(b, [s * (SC - 0.4), FLOOR + SCOL - 1.1, -SC + 0.1], 0.17, s > 0 ? 3 : 0));
    });

    // ---- the viewing hall across the pond, on a low terrace that steps down to the water
    b.collider(HW + 1.2, HD + 1.2, { at: [0, 0, HZ] });
    b.group({ at: [0, 0, HZ] }, () => {
      b.terrace(HW + 1.2, HD + 1.2, HB, stone, { top: tint(stone, 0.03) });
      b.terrace(HW - 2.4, 2.2, HB - 0.1, stone, { at: [0, 0, HD / 2 + 1.7], top: tint(stone, 0.03) });
      b.pillars(HXS, HZS, 0.17, HCOL, timber, { at: [0, HB, 0], only: 'perimeter', segs: 6 });
      const beamY = HB + HCOL - 0.3;
      for (const z of [HZS[0], HZS[3]]) b.box(HW + 0.3, 0.3, 0.22, timber, { at: [0, beamY, z] });
      for (const x of [HXS[0], HXS[3]]) b.box(0.22, 0.3, HD + 0.3, timber, { at: [x, beamY, 0] });
      const wH = beamY - HB;
      b.box(HW, wH, 0.28, plaster, { at: [0, HB, HZS[0]] });
      b.sym((s) => b.box(0.28, wH, HD, plaster, { at: [s * HXS[3], HB, 0] }));
      // the front: the middle bay open, its doors lifted out; lattice leaves in the side bays
      const fz = HZS[3];
      b.sym((s) => {
        const x0 = s > 0 ? HXS[2] : HXS[0];
        const x1 = s > 0 ? HXS[3] : HXS[1];
        for (const x of spread(2, x0, x1)) b.lattice((x1 - x0 - 0.2) / 2, 2.9, timber, { at: [x, HB, fz], facing: '+z', pattern: 'grid', cells: [4, 7], lower: 0.33 });
      });
      b.box(HW, wH - 2.9, 0.16, tint(timber, 0.05), { at: [0, HB + 2.9, fz - 0.1] });
      // guests at a table, seen through the open bay
      b.loose(() => { b.box(1.6, 0.8, 0.9, tint(P.lacquerBrown, 0.05), { at: [0, HB, -0.6] }); });
      b.figure({ at: [-0.8, HB, 0.4], color: tint(P.doorBlue, 0.2) });
      b.figure({ at: [0.9, HB, 0.2], color: tint(P.shellWindow, -0.15) });
      b.curvedRoof(HW, HD, 2.3, tile, { at: [0, HB + HCOL, 0], form: 'xieshan', overhang: 1.1, upturn: 1.0, ...jn });
      plaque(b, [0, beamY - 0.62, fz + 0.12], '+z', 1.8, 0.55, P.lacquerBrown, P.gold, 4);
    });

    // ---- the east: a heap of Lake Tai rock with bamboo and a pine, a willow by the water
    for (const [x, z, r, sy] of [[11.0, -12.4, 1.6, 1.3], [13.6, -10.2, 1.3, 1.6], [9.0, -10.4, 1.0, 1.1], [12.2, -14.4, 1.2, 1.2], [14.2, -13.4, 0.9, 2.2]] as const) {
      b.solid(() => { b.blob(r, tint(P.taihuStone, b.range(-0.05, 0.05)), { at: [x, r * 0.5 * sy, z], stretch: [1.1, sy, 0.95], rotY: b.rand() * 6, detail: 0 }); });
    }
    b.tree(7, { at: [9.4, 0, -14.6], kind: 'pine' });
    b.lasting(() => {
      for (const [x, z] of [[15.6, 6.4], [14.8, 9.8], [15.8, 12.6], [-14.2, -15.8]] as const) {
        for (let i = 0; i < 4; i++) b.cyl(0.05, b.range(3.5, 5.0), P.bamboo, { at: [x + b.range(-0.6, 0.6), 0, z + b.range(-0.6, 0.6)], segs: 4 });
        b.blob(1.0, tint(P.bamboo, -0.12), { at: [x, 3.6, z], stretch: [0.8, 1.6, 0.8], detail: 0 });
      }
    });
    roundTree(b, [-12.6, 0, 11.6], 6.5, P.leafDark);
    // a paved terrace by the wall gate and a path along the north of the pond
    b.box(6.0, 0.05, 2.4, tint(stone, -0.05), { at: [-10, 0, ZF - 1.4], jitter: false });
    b.box(24, 0.04, 1.6, tint(stone, -0.08), { at: [0, 0, -8.6], jitter: false });
  },
};
