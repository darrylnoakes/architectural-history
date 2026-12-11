import * as THREE from 'three';
import { P, bays, bracketBandHeight, linspace, mix, tint, type BuildingDef, type Builder } from '@ah/kit';
import { buddha, censer, ginkgo, hallFrame, range, roofSeat, wall } from './shared';

/*
 * The main hall of a Song temple, after the hall of Baoguo Temple, Ningbo (1013): three bays square,
 * deeper than it is wide, on lobed columns, with slender bracket sets in three tiers and a steeper
 * hip-and-gable roof swept up hard at the corners. Revision 1684: a lower eave and an outer aisle
 * added round the front and sides, as at Baoguo, which makes it look double-eaved; built last.
 */

const XS = bays([3.1, 5.8, 3.1]); // across the front
const ZS = bays([3.2, 5.8, 4.4]); // back to front: the deep front bay
const W = XS[3] - XS[0]; // 12.0
const D = ZS[3] - ZS[0]; // 13.4
const HZ = -2; // centre of the hall
const BASE = 0.8;
const COLH = 4.3;
const R = 0.26;
const RISE = 4.0;
const SAG = 0.3;
const BRACKET = { size: 0.4, tiers: 3, perBay: 1, height: 1.4, xs: XS, zs: ZS };
const BAND = BASE + COLH;
const ROOF_Y = roofSeat(BAND + bracketBandHeight(BRACKET), RISE, SAG, D / 2, BRACKET);
const AISLE = 3.0; // the outer aisle of 1684
const CX = 18;
const ZF = 29;
const ZBK = -29;

/** A column of lobed ("melon") section: two eight-sided shafts turned against each other, on a stone drum. */
function lobedColumn(b: Builder, x: number, z: number, y: number, h: number, r: number, timber: number): void {
  b.cyl(r * 1.5, 0.22, P.jinshanGranite, { at: [x, y, z], rTop: r * 1.25, segs: 8 });
  for (const turn of [0, Math.PI / 8]) {
    const g = new THREE.CylinderGeometry(r * 0.95, r, h, 8, 1, true);
    g.translate(0, h / 2, 0);
    b.add(g, timber, { at: [x, y + 0.2, z], rotY: turn });
  }
}

export const songHall: BuildingDef = {
  id: 'song-hall',
  name: 'Song Buddha hall',
  style: 'Northern Song, Jiangnan',
  date: '1013',
  summary:
    'In the Song the hall grows slenderer and steeper: three bays square, its columns of lobed ("melon") section built up from pieces, its bracket sets smaller and more numerous, its hip-and-gable roof rising higher and sweeping up hard at the corners in the southern manner. ' +
    'The front opens in lattice doors, and the hall stands on a broad platform for the crowds at festivals. ' +
    'It is modelled on the main hall of Baoguo Temple near Ningbo, finished in 1013 and the oldest timber building in Jiangnan; the Song building manual, the Yingzao Fashi of 1103, sets out the same system of bracket sets and proportions. ' +
    'Halls like it were built across the region for two centuries: the Sanqing Hall of the Xuanmiao Daoist temple in Suzhou (1179), nine bays and double-eaved, is the largest Song timber hall south of the Yangtze.',
  materials: ['timber frame (fir), oiled and painted', 'lime-plastered walls', 'grey clay tiles', 'granite'],
  modelledOn:
    'The main hall of Baoguo Temple, Ningbo (1013): three bays by three, deeper than wide, lobed columns, tall bracket sets of several tiers, a single hip-and-gable roof, as built. Its interior ceilings and exact dimensions are not modelled. ' +
    'The revision of 1684 follows Baoguo too, where a lower eave and an outer aisle were added round the front and sides in the Kangxi reign.',
  influences: ['yingzao-fashi'],
  revisions: [
    {
      year: 1684,
      note: 'In 1684 a lower eave and an outer aisle on new columns were added round the front and both sides, as at Baoguo Temple: the Song hall now stands inside a Qing shell and looks double-eaved from the front.',
    },
  ],
  lookFor: [
    { label: 'Upswept corners', note: 'The eave rises steeply to each corner, much more than on a Tang roof: the southern way, which later Jiangnan roofs pushed further still.', at: [W / 2 + 1.9, ROOF_Y + 0.3, HZ + D / 2 + 2.0] },
    { label: 'Lobed columns', note: 'The columns are made of several pieces bound together, giving a fluted section like a melon; Baoguo\'s were built this way because whole logs of the size were scarce.', at: [XS[1] - 0.35, BASE + 2.0, HZ + D / 2 + 0.3] },
    { label: 'Bracket sets', note: 'Tiers of arms on each column and one set between each pair, slenderer than the Tang sets. The module system that sets out such brackets was written down ninety years after Baoguo, in the Yingzao Fashi of 1103.', at: [XS[2] + 1.4, BAND + 0.7, HZ + D / 2 + 0.7] },
    { label: 'Lattice doors', note: 'Leaves of square lattice over boarded panels fill the middle bay: the Song brought fine lattice where the Tang had plank doors.', at: [0, BASE + 1.6, HZ + D / 2 + 0.3] },
    { label: 'Steeper roof', note: 'The roof rises about a third of the depth of the hall, against a fifth on the Tang hall, and sags more towards the eaves.', at: [-2.2, ROOF_Y + RISE * 0.6, HZ + 1.5] },
  ],
  build(b) {
    const timber = b.pick([mix(P.lacquerRed, P.tungOilWood, 0.45), mix(P.lacquerRed, P.tungOilWood, 0.6)]);
    const plaster = P.whitewash;
    const tile = P.greyTile;
    const ridge = P.greyTileLight;
    const stone = P.jinshanGranite;
    const roofCurve = { sag: SAG, upturn: 1.0, sweep: 0.6, reach: 0.15 };

    // ---- court and walls
    b.box(2 * CX - 0.6, 0.03, ZF - ZBK - 0.6, mix(P.gravel, P.jinshanGranite, 0.3), { at: [0, 0, (ZF + ZBK) / 2] });
    b.box(3, 0.06, 13.4, stone, { at: [0, 0, 18.4] });
    const wh = 3.4;
    wall(b, -CX, ZBK, CX, ZBK, wh, plaster);
    wall(b, -CX, ZBK, -CX, ZF, wh, plaster);
    wall(b, CX, ZBK, CX, ZF, wh, plaster);
    wall(b, -CX, ZF, -6, ZF, wh, plaster);
    wall(b, 6, ZF, CX, ZF, wh, plaster);

    // ---- gate hall: three bays, the middle a passage, a small upswept roof
    b.collider(12, 5.4, { at: [0, 0, ZF - 1.6] });
    b.group({ at: [0, 0, ZF - 1.6] }, () => {
      const xs = bays([3.2, 4.2, 3.2]);
      const zs = [-2.0, 2.0];
      b.terrace(12, 5.4, 0.45, stone, { stairs: [{ side: '-z', w: 3.4 }] });
      b.pillars(xs, zs, 0.2, 3.7, timber, { at: [0, 0.45, 0], segs: 6 });
      for (const z of zs) b.box(11, 0.34, 0.26, timber, { at: [0, 3.8, z] });
      b.sym((s) => b.box(3.0, 3.4, 0.3, plaster, { at: [s * 3.7, 0.45, 0] }));
      b.sym((s) => b.lattice(1.5, 1.3, timber, { at: [s * 3.7, 1.5, 0.15], facing: '+z', pattern: 'grid', cells: [6, 5] }));
      b.box(4.2, 0.25, 0.3, tint(timber, -0.1), { at: [0, 0.45, 0] });
      b.curvedRoof(10.6, 4.0, 2.0, tile, { at: [0, 4.1, 0], form: 'xieshan', overhang: 1.2, ...roofCurve, upturn: 0.7, segs: 3, ridgeColor: ridge, ridgeEnds: 'owl', ridgeH: 0.32, wall: plaster });
    });

    // ---- the hall, on a broad platform (room enough in front for festivals)
    b.collider(W + 2 * (AISLE + 1.6), D + AISLE + 3.0, { at: [0, 0, HZ + (AISLE + 1.6 - 1.4) / 2] });
    b.group({ at: [0, 0, HZ] }, () => {
      b.terrace(W + 2 * (AISLE + 1.6), D + AISLE + 1.6 + 1.4, BASE, tint(stone, -0.04), {
        at: [0, 0, (AISLE + 1.6 - 1.4) / 2],
        stairs: [{ side: '+z', w: 4.2 }],
        top: stone,
      });
      for (let i = 0; i < XS.length; i++) {
        for (let j = 0; j < ZS.length; j++) {
          const edge = i === 0 || i === XS.length - 1 || j === 0 || j === ZS.length - 1;
          if (edge || b.cutaway) lobedColumn(b, XS[i], ZS[j], BASE, COLH, R, timber);
        }
      }
      hallFrame(b, {
        xs: XS,
        zs: ZS,
        base: BASE,
        colH: COLH,
        r: R,
        timber,
        plaster,
        doors: 'lattice',
        windows: 'grid',
        doorBays: 1,
        bracket: BRACKET,
        noPillars: true,
        backWindow: true,
      });
      b.curvedRoof(W, D, RISE, tile, { at: [0, ROOF_Y, 0], ridge: 'x', form: 'xieshan', overhang: 1.5, ...roofCurve, ridgeColor: ridge, ridgeEnds: 'owl', ridgeH: 0.5, wall: plaster });
      if (b.cutaway) buddha(b, [0, BASE, -1.5], 0.85);
    });
    censer(b, [0, 0, HZ + D / 2 + AISLE + 5], 0.9);

    // ---- the rear hall (dharma hall), plainer
    range(b, [0, 0, ZBK + 4.4], 0, 17, 6.4, 3.6, 2.4, { wall: plaster, timber, form: 'xieshan', sag: SAG, upturn: 0.6, sweep: 0.6, overhang: 1.0, ridgeEnds: 'owl', rooms: 4, base: 0.4, segs: 3 });
    ginkgo(b, [-8.5, 0, 22], 11);
    ginkgo(b, [8.5, 0, 22], 10.5);

    // ---- 1684: the lower eave and the outer aisle round the front and sides (built last)
    if (b.since(1684)) {
      const q = { jitter: false as const };
      b.group({ at: [0, 0, HZ] }, () => {
        const ox = W / 2 + AISLE;
        const oz = D / 2 + AISLE;
        const colTop = BASE + 2.75;
        const outerXs = [-ox, ...XS, ox];
        // new columns: along the front, and down both sides to the back corners
        b.pillars(outerXs, [oz], 0.2, colTop - BASE, timber, { at: [0, BASE, 0], segs: 6, ...q });
        b.pillars([-ox, ox], linspace(4, ZS[0], ZS[3]), 0.2, colTop - BASE, timber, { at: [0, BASE, 0], segs: 6, ...q });
        b.box(2 * ox + 0.3, 0.3, 0.24, timber, { at: [0, colTop - 0.3, oz], ...q });
        b.sym((s) => b.box(0.24, 0.3, D + AISLE + 0.3, timber, { at: [s * ox, colTop - 0.3, ZS[0] + (D + AISLE) / 2], ...q }));
        // the sides walled in, the front left open as a porch
        b.sym((s) => b.box(0.24, colTop - 0.3 - BASE, D + AISLE, plaster, { at: [s * ox, BASE, ZS[0] + (D + AISLE) / 2], ...q }));
        // the back of the aisle closed against the old hall's back corners
        b.sym((s) => b.box(AISLE, colTop - BASE, 0.24, plaster, { at: [s * (W / 2 + AISLE / 2), BASE, ZS[0]], ...q }));
        b.eaveSkirt(W, D, AISLE + 1.1, 1.6, tile, { at: [0, colTop - 0.2, 0], only: ['+z', '+x', '-x'], sag: 0.35, upturn: 0.9, sweep: 0.5, ridgeColor: ridge, ...q });
      });
    }
  },
};
