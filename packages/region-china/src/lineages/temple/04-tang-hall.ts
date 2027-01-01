import { P, bays, bracketBandHeight, mix, tint, type BuildingDef, type Builder } from '@ah/kit';
import { buddha, camphor, hallFrame, range, roofFrame, roofSeat, wall } from './shared';

/*
 * A Tang Buddha hall of about 780: five bays on a stone-faced platform, bracket sets nearly half as
 * tall as the columns, a low hip-and-gable roof with eaves reaching four metres out and tall
 * owl's-tail ornaments on the ridge; red-ochre timber and white walls, plank doors and windows of
 * upright bars. The cut-away takes the roof off to show the frame.
 */

const XS = bays([4.2, 4.6, 5.0, 4.6, 4.2]);
const ZS = bays([3.6, 3.6, 3.6, 3.6]);
const W = XS[5] - XS[0]; // 22.6
const D = ZS[4] - ZS[0]; // 14.4
const HZ = -1.5; // centre of the hall
const BASE = 1.2;
const COLH = 5.0;
const RISE = 3.0;
const SAG = 0.2;
const BRACKET = { size: 0.55, tiers: 3, perBay: 1, height: 2.1, xs: XS, zs: ZS };
const BAND = BASE + COLH;
const ROOF_Y = roofSeat(BAND + bracketBandHeight(BRACKET), RISE, SAG, D / 2, BRACKET);
const CX = 19; // compound wall, half width
const ZF = 29; // front wall
const ZBK = -26; // back wall

/** A dharani pillar (jingchuang): an octagonal stone shaft carved with a spell, on a lotus base, under a little canopy. */
function dharaniPillar(b: Builder, at: [number, number, number]): void {
  return b.lasting(() => {
    const stone = tint(P.jinshanGranite, -0.04);
    b.group({ at }, () => {
      b.cyl(0.9, 0.35, stone, { segs: 8 });
      b.cyl(0.62, 0.45, stone, { at: [0, 0.35, 0], rTop: 0.78, segs: 8 });
      b.cyl(0.32, 2.6, stone, { at: [0, 0.8, 0], segs: 8 });
      b.cyl(0.62, 0.22, stone, { at: [0, 3.4, 0], rTop: 0.55, segs: 8 });
      b.cyl(0.26, 0.7, stone, { at: [0, 3.62, 0], segs: 8 });
      b.cone(0.55, 0.5, stone, { at: [0, 4.32, 0], segs: 8 });
      b.sphere(0.16, stone, { at: [0, 4.9, 0], segs: 6 });
    });
  });
}

export const tangHall: BuildingDef = {
  id: 'tang-hall',
  name: 'Tang Buddha hall',
  style: 'Tang',
  date: 'c. 780',
  summary:
    'Under the Tang the temple is rebuilt round one great hall: five bays wide on a stone-faced platform, its roof carried far out on bracket sets almost half as tall as the columns, so that the eaves reach four metres beyond the walls. ' +
    'The roof is low and broad and curves gently up to the corners, with a tall fin, the owl\'s tail (chiwei), at each end of the ridge; the timber is painted red ochre, the walls are white, and the windows are plain upright bars. ' +
    'In 845 the emperor Wuzong closed most of the empire\'s monasteries, and many temples stood empty for years before they were allowed to rebuild. No Tang timber building stands in Jiangnan: the hall is modelled on two of the few Tang timber halls that survive, in Shanxi, far to the north.',
  materials: ['timber frame painted red ochre', 'lime-plastered walls', 'grey clay tiles', 'stone-faced earth platform'],
  modelledOn:
    'Generic. The proportions, the bracket sets, the plank doors and barred windows and the owl\'s-tail ridge ends follow the main hall of Nanchan Temple (782) and the East Hall of Foguang Temple (857) in Wutai county, Shanxi, the oldest and the best known of the few Tang timber buildings in China; neither is in Jiangnan, and the Nanchan hall is smaller (three bays).',
  influences: ['timber-to-japan'],
  lookFor: [
    { label: 'Bracket sets (dougong)', note: 'Three tiers of arms stepping out from each column head and one set between columns: nearly half the height of the column, they carry the eaves far out over the platform.', at: [XS[1], BAND + 1.0, HZ + D / 2 + 1.0] },
    { label: 'Deep eaves', note: 'The eave reaches about four metres beyond the column line, sheltering the walls and the platform from the rain.', at: [-W / 2 - 1.8, ROOF_Y - 0.4, HZ + D / 2 + 1.8] },
    { label: 'Owl\'s tail (chiwei)', note: 'The tall fin at each end of the main ridge, its tip curling back over the ridge: the ridge ornament of the Tang and Song.', at: [7.8, ROOF_Y + RISE + 1.6, HZ] },
    { label: 'Plank doors and barred windows', note: 'Doors of heavy boards studded with rows of nails, and windows of plain upright bars (zhilingchuang): Tang halls had no fine lattice.', at: [XS[0] + 2.1, BASE + 2.2, HZ + D / 2 + 0.3] },
    { label: 'Dharani pillar', note: 'An octagonal stone pillar carved with a Buddhist spell (a dharani), set up in front of the hall; one of 857 stands before the East Hall of Foguang Temple.', at: [0.4, 3.0, 13.5] },
  ],
  build(b) {
    const ochre = b.pick([mix(P.lacquerRed, P.intonacoSienna, 0.45), mix(P.lacquerRed, P.intonacoSienna, 0.35)]);
    const plaster = P.whitewash;
    const tile = P.greyTile;
    const ridge = P.greyTileLight;
    const stone = P.jinshanGranite;

    // ---- the swept court
    b.box(2 * CX - 0.6, 0.03, ZF - ZBK - 0.6, mix(P.gravel, P.earth, 0.3), { at: [0, 0, (ZF + ZBK) / 2] });
    b.box(3.2, 0.06, ZF - 4 - (HZ + D / 2 + 3.5), stone, { at: [0, 0, (ZF - 4 + HZ + D / 2 + 3.5) / 2] });

    // ---- compound walls, whitewashed earth under tiled copings
    const wh = 3.2;
    wall(b, -CX, ZBK, CX, ZBK, wh, plaster);
    wall(b, -CX, ZBK, -CX, ZF, wh, plaster);
    wall(b, CX, ZBK, CX, ZF, wh, plaster);
    wall(b, -CX, ZF, -5.4, ZF, wh, plaster);
    wall(b, 5.4, ZF, CX, ZF, wh, plaster);

    // ---- the gate: three bays, the middle a passage, brackets on the front only, a low roof
    b.collider(11, 5, { at: [0, 0, ZF - 1.4] });
    b.group({ at: [0, 0, ZF - 1.4] }, () => {
      const xs = bays([3.0, 4.0, 3.0]);
      const zs = [-1.9, 1.9];
      b.terrace(11, 5.0, 0.4, stone, { stairs: [{ side: '+z', w: 3.4 }, { side: '-z', w: 3.4 }] });
      b.pillars(xs, zs, 0.24, 3.8, ochre, { at: [0, 0.4, 0], segs: 6 });
      for (const z of zs) b.box(10.3, 0.36, 0.3, ochre, { at: [0, 3.84, z] });
      b.sym((s) => b.box(2.7, 3.4, 0.3, plaster, { at: [s * 3.5, 0.4, 0] }));
      b.sym((s) => b.lattice(1.6, 1.2, ochre, { at: [s * 3.5, 1.5, 0.15], facing: '+z', pattern: 'bars', cells: [7, 1] }));
      const br = { size: 0.42, tiers: 2, xs, zs, perBay: 0 };
      b.bracketBand(10, 3.8, ochre, { at: [0, 4.2, 0], ...br });
      b.curvedRoof(10, 3.8, 1.8, tile, { at: [0, roofSeat(4.2 + bracketBandHeight(br), 1.8, SAG, 1.9, br), 0], form: 'xieshan', overhang: 1.8, sag: SAG, upturn: 0.3, sweep: 1, reach: 0.4, segs: 3, ridgeColor: ridge, ridgeEnds: 'owl', ridgeH: 0.32, wall: plaster });
    });

    // ---- the hall
    b.collider(W + 4, D + 4, { at: [0, 0, HZ] });
    b.group({ at: [0, 0, HZ] }, () => {
      // the platform, faced in stone, with a broad flight in front and one behind
      b.terrace(W + 4, D + 4, BASE, tint(stone, -0.05), { stairs: [{ side: '+z', w: 5 }, { side: '-z', w: 3 }], top: stone });
      hallFrame(b, {
        xs: XS,
        zs: ZS,
        base: BASE,
        colH: COLH,
        r: 0.3,
        timber: ochre,
        plaster,
        doors: 'boards',
        windows: 'bars',
        doorBays: 3,
        bracket: BRACKET,
        inner: b.cutaway,
        segs: 6,
        openMiddle: true,
        backWindow: true,
      });
      if (b.cutaway) {
        // the roof off: the stacked beams (tailiang), purlins and rafters of the frame
        roofFrame(b, XS, D, ROOF_Y - 0.2, RISE, ochre, { tiers: 3, overhang: 2.6 });
      } else {
        b.curvedRoof(W, D, RISE, tile, {
          at: [0, ROOF_Y, 0],
          form: 'xieshan',
          overhang: 2.6,
          sag: SAG,
          upturn: 0.45,
          sweep: 1,
          reach: 0.4,
          gableAt: 0.45,
          ridgeColor: ridge,
          ridgeEnds: 'owl',
          ridgeH: 0.62,
          wall: plaster,
        });
      }
      // the image on its altar, seen through the open middle door
      buddha(b, [0, BASE, -1.0], 1.05);
    });

    // ---- before the hall: the dharani pillar
    dharaniPillar(b, [0, 0, 13.5]);

    // ---- the monks' range along the back wall
    range(b, [0, 0, ZBK + 3], 0, 20, 4.4, 3.0, 1.6, { wall: plaster, timber: ochre, form: 'xuanshan', sag: SAG, upturn: 0.25, sweep: 1, rooms: 5, segs: 2 });
    camphor(b, [-14.5, 0, 19], 8);
    camphor(b, [14, 0, -20], 7, P.leaf);
  },
};
