import { P, bays, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { boat, field, flats, paddies, patch, reeds, strawStack, strokes, water } from './shared';

/*
 * The headquarters of a production brigade of a people's commune, about 1958, on a plot of its own
 * (44 × 36: x from -22 to 22, z from -18 to 18). The village road runs along the front (+Z); a canal
 * along the back, dug into the plot. The brigade office stands at the front left, the collective
 * granary behind it with a slogan along its wall; the threshing floor fills the middle; the old
 * ancestral hall at the back, made the public canteen, faces it; the pumping station on the canal at
 * the back right feeds a concrete flume running out between the fields on the right.
 */

const CZ0 = -17.8; // the canal along the back
const CZ1 = -12.4;
const CDEPTH = 1.5;
const CWATER = -0.9;

const OX = -13.4; // brigade office
const OZ = 10.0;
const OXS = bays([2.8, 2.8, 3.0, 2.8, 2.8]);
const OD = 6.0;
const OE = 3.4;

const GX = -12.8; // granary
const GZ = -5.8;
const GW = 15.0;
const GD = 7.0;
const GE = 4.2;
const GPL = 0.6; // its raised floor

const HX = 2.4; // ancestral hall, now the canteen
const HZ = -7.3;
const HXS = bays([3.4, 4.2, 3.4]);
const HD = 6.6;
const HE = 4.0;

const FX0 = -5.2; // threshing floor
const FX1 = 10.8;
const FZ0 = -1.4;
const FZ1 = 13.6;

const PX = 16.0; // pumping station
const PZ = -9.8;
const FLX = 17.0; // the flume

/** A plain single-storey building of whitewashed brick on a grey brick footing, with a straight grey tile gable roof. */
function brickRange(b: Builder, w: number, d: number, eave: number, at: [number, number, number], o: { rise?: number; plinth?: number; wall?: number } = {}): void {
  const lime = o.wall ?? tint(P.whitewash, -0.03);
  const pl = o.plinth ?? 0.6;
  b.box(w + 0.06, pl, d + 0.06, P.greyBrick, { at });
  b.box(w, eave - pl, d, lime, { at: [at[0], at[1] + pl, at[2]] });
  b.curvedRoof(w, d, o.rise ?? d * 0.3, P.greyTile, { at: [at[0], at[1] + eave, at[2]], form: 'yingshan', sag: 0.1, upturn: 0, overhang: 0.55, ridgeEnds: 'none', ridgeH: 0.28, ridgeColor: P.greyTileLight, wall: lime, segs: 2 });
}

/** A window of the 1950s: a painted timber frame with glass in small panes. */
function sash(b: Builder, w: number, h: number, at: [number, number, number], facing: '+z' | '-z' | '+x' | '-x'): void {
  b.window(w, h, { at, facing, frame: 0x6f8a8a, bars: [3, 3] });
}

export const commune: BuildingDef = {
  id: 'commune',
  name: 'Production brigade of a people’s commune',
  style: 'Mao era, southern Jiangsu',
  date: 'c. 1958',
  summary:
    'In the autumn of 1958 the collective farms of the whole country were merged into people’s communes. Each was divided into production brigades of a village or two, and the brigade into production teams; the land, the buffalo and the tools were held in common and work was paid in work points. ' +
    'This is a brigade’s centre in the canal country of southern Jiangsu: a plain office of whitewashed brick with a loudspeaker on a pole, the collective granary with a slogan painted along its wall, a threshing floor where the teams thresh and dry the grain, and an electric pumping station on the canal feeding a concrete channel out to the fields. ' +
    'The old ancestral hall of the village has become the public canteen, where at first everyone ate free, from 1958 until the famine years forced the canteens to close in 1961.',
  materials: ['brick, whitewashed', 'grey clay tiles', 'concrete', 'China fir', 'glass in timber frames'],
  modelledOn:
    'No particular brigade. The layout follows the brigade headquarters, granaries, threshing floors and electric drainage and irrigation stations described in county and village histories of the Wuxi and Suzhou countryside; the canteen in an ancestral hall follows the common practice of the time.',
  revisions: [
    { year: 1961, note: 'In 1961, after the famine of 1959 to 1961, the public canteens are closed and families cook at home again. The hall is used as the brigade’s store and meeting room.' },
    {
      year: 1983,
      note: 'In 1983 and 1984 the communes are dissolved and the land is contracted to households. The brigade becomes a village, its office the village committee’s, and the slogans on the granary wall are painted over with new ones, about family planning.',
    },
  ],
  lookFor: [
    { label: 'Slogan wall', note: 'Large characters in red painted along the whitewashed granary: the slogans of the campaign of the day, such as "take grain as the key link".', at: [GX, 2.6, GZ + GD / 2 + 0.2] },
    { label: 'Loudspeaker', note: 'Horn speakers on a pole relayed the county radio, news and orders to the fields, and called the teams out to work.', at: [-5.2, 7.3, 13.4] },
    { label: 'Threshing floor', note: 'A hard, level floor where the teams threshed the rice and spread it to dry before it went into the granary or to the state as the grain levy.', at: [3.0, 0.2, 6.0] },
    { label: 'Electric pumping station', note: 'An electric pump on the canal lifts water into a concrete channel that runs out between the fields, doing the work of the treadle pumps.', at: [PX - 2.2, 2.2, PZ + 1.5] },
    { label: 'Public canteen', note: 'The village’s ancestral hall, its tablets cleared out, served as the canteen where the whole brigade ate together from 1958 to 1961.', at: [HX, 3.0, HZ + HD / 2 + 0.3] },
  ],
  build(b) {
    const lime = tint(P.whitewash, -0.03);
    const timber = P.lacquerBrown;
    const concrete = tint(P.concrete, 0.02);

    // ---- the canal along the back: dug, with water, a concrete landing and a ferro-cement boat
    b.dig([[-21.6, CZ0], [21.6, CZ0], [21.6, CZ1], [-21.6, CZ1]], CDEPTH, { slope: 1.5, color: tint(P.mud, -0.06) });
    const ins = ((CDEPTH + CWATER) / CDEPTH) * 1.5 + 0.1;
    water(b, 43.2 - ins * 2, CZ1 - CZ0 - ins * 2, [0, CWATER, (CZ0 + CZ1) / 2]);
    for (let i = 0; i < 6; i++) {
      const top = -((i + 1) / 6) * CDEPTH + 0.06;
      b.box(2.4, 0.2 + CDEPTH + top, 0.34, concrete, { at: [-4.0, -CDEPTH - 0.2, CZ1 - 0.17 - i * 0.34], jitter: false });
    }
    boat(b, [-0.6, CWATER - 0.12, CZ1 - 2.3], 0, 6.0, { concrete: true });
    boat(b, [-12.0, CWATER - 0.12, CZ1 - 2.4], 0.05, 5.2, { hood: true });
    for (const x of [-19.5, 8.5, 20.5]) reeds(b, [x, -0.45, CZ1 - 0.55], 0.6, 1.5);
    patch(b, 2.4, 3.0, tint(P.earth, 0.04), [-4.0, CZ1 + 1.4], 0.035);

    // ---- the brigade office: five bays of whitewashed brick, glazed windows, a board over the door
    brickRange(b, OXS[5] - OXS[0], OD, OE, [OX, 0, OZ], { rise: 1.9 });
    const ofz = OZ + OD / 2;
    for (let i = 0; i < 5; i++) {
      const cx = OX + (OXS[i] + OXS[i + 1]) / 2;
      if (i === 2) {
        b.panel(1.5, 2.3, 0x6f8a8a, { at: [cx, 0.6, ofz], facing: '+z', depth: 0.05 });
        b.panel(1.3, 2.2, tint(P.oak, -0.05), { at: [cx, 0.6, ofz], facing: '+z', depth: 0.08 });
        b.box(2.4, 0.15, 1.2, concrete, { at: [cx, 0, ofz + 0.6] });
      } else sash(b, 1.4, 1.4, [cx, 1.4, ofz], '+z');
      sash(b, 1.2, 1.2, [cx, 1.6, OZ - OD / 2], '-z');
    }
    // the blackboard news on the gable end, under a little tiled hood
    b.panel(3.0, 1.6, 0x2e3a34, { at: [OX + OXS[5], 1.0, OZ], facing: '+x', depth: 0.06 });
    flats(b, [[-0.9, 1.25, 0.9, 0.08], [0.5, 1.25, 1.3, 0.08], [-0.6, 0.95, 1.4, 0.05], [0.4, 0.75, 1.6, 0.05], [-0.5, 0.55, 1.2, 0.05], [0.2, 0.35, 1.8, 0.05]], 0xe8e6dc, [OX + OXS[5], 1.0, OZ], '+x', 0.08);
    b.collider(OXS[5] - OXS[0] + 0.2, OD + 0.2, { at: [OX, 0, OZ] });
    // the loudspeaker pole: two horns at the top, the wire from the office
    const lx = -5.2;
    const lz = 13.4;
    b.cyl(0.11, 7.6, tint(P.oak, -0.05), { at: [lx, 0, lz], segs: 6, rTop: 0.08 });
    b.box(1.0, 0.08, 0.08, P.iron, { at: [lx, 7.0, lz] });
    b.sym((s) => b.cyl(0.07, 0.6, 0xc8ccc4, { at: [lx + s * 0.4, 6.95, lz + 0.05], rTop: 0.28, segs: 8, rot: [1.3, s * 0.5, 0] }));
    b.beam([lx, 6.6, lz], [OX + OXS[5] - 0.3, OE + 0.4, ofz - 0.4], 0.02, 0.02, P.castIron, { jitter: false });
    b.collider(0.4, 0.4, { at: [lx, 0, lz] });

    // ---- the collective granary: a long brick store on a raised floor, three pairs of doors, high vents
    brickRange(b, GW, GD, GE, [GX, 0, GZ], { rise: 2.1, plinth: GPL + 0.3 });
    const gfz = GZ + GD / 2;
    for (const dx of [-5.0, 0, 5.0]) {
      b.panel(1.9, 2.6, tint(P.oak, -0.06), { at: [GX + dx, GPL, gfz], facing: '+z', depth: 0.07 });
      b.panel(0.05, 2.6, tint(P.oak, -0.2), { at: [GX + dx, GPL, gfz], facing: '+z', depth: 0.1 });
      // a ramp of concrete up to each door, for the carrying poles and barrows
      b.extrude([[0, 0], [1.6, 0], [0, GPL]], 2.2, concrete, { at: [GX + dx, 0, gfz], rotY: -Math.PI / 2 });
    }
    // small barred vents high up, front and back
    const vents: [number, number, number, number][] = [];
    for (const dx of [-6.8, -2.5, 2.5, 6.8]) vents.push([dx, GE - 1.0, 0.7, 0.45]);
    flats(b, vents, 0x2b2723, [GX, 0, gfz], '+z', 0.03);
    flats(b, [-6, -3, 0, 3, 6].map((dx) => [dx, GE - 1.0, 0.7, 0.45] as [number, number, number, number]), 0x2b2723, [GX, 0, GZ - GD / 2], '-z', 0.03);
    // the brigade's stock painted on the end: a number and abstract strokes
    b.collider(GW + 0.2, GD + 0.2, { at: [GX, 0, GZ] });

    // ---- the threshing floor: concrete, the new rice spread to dry, a pedal thresher, a winnower, straw
    patch(b, FX1 - FX0, FZ1 - FZ0, concrete, [(FX0 + FX1) / 2, (FZ0 + FZ1) / 2], 0.08);
    b.deck(FX1 - FX0, FZ1 - FZ0, 0.08, { at: [(FX0 + FX1) / 2, 0, (FZ0 + FZ1) / 2] });
    const grain = mix(P.crop, P.gold, 0.2);
    b.loose(() => {
      for (const [x, z, w, d] of [[-1.0, 6.5, 6.0, 4.0], [5.6, 6.5, 5.0, 4.0], [2.4, 11.2, 9.0, 2.4]] as const) {
        patch(b, w, d, grain, [x, z], 0.11);
      }
    });
    // a pedal thresher: a drum of wire teeth turned by a treadle, in a wooden tub
    const tx = 4.4;
    const tz = 1.2;
    b.loose(() => {
      b.box(1.6, 0.55, 1.1, tint(P.oak, -0.04), { at: [tx, 0.08, tz] });
      b.log(0.3, 1.3, P.iron, { at: [tx, 0.5, tz + 0.1], segs: 8 });
      b.box(1.8, 0.7, 0.06, tint(P.oak, -0.04), { at: [tx, 0.6, tz - 0.55] });
      b.beam([tx - 0.3, 0.1, tz + 0.9], [tx - 0.3, 0.35, tz + 0.3], 0.1, 0.04, P.iron);
    });
    // a winnowing machine: a wooden box with a hopper on top and the fan drum at one end
    const wx = 8.6;
    const wz = 2.0;
    b.loose(() => {
      b.box(1.8, 0.9, 0.6, tint(P.oak, 0.04), { at: [wx, 0.38, wz] });
      b.extrude([[-0.35, 0], [0.35, 0], [0.5, 0.5], [-0.5, 0.5]], 0.6, tint(P.oak, 0.04), { at: [wx + 0.2, 1.28, wz] });
      b.log(0.55, 0.62, tint(P.oak, 0.02), { at: [wx - 0.9, 0.35, wz], axis: 'x', segs: 10, rotY: Math.PI / 2 });
      b.sym((s) => b.box(0.08, 0.4, 0.08, tint(P.oak, -0.1), { at: [wx + s * 0.8, 0.08, wz] }));
    });
    for (const [x, z] of [[-3.6, 0.6], [9.6, 12.2], [-3.8, 12.0], [11.8, -0.4]] as const) strawStack(b, [x, 0.08, z], 1.2, 3.0);
    // carrying baskets and a handcart
    b.loose(() => {
      b.box(0.9, 0.12, 2.0, tint(P.oak, 0.02), { at: [-1.4, 0.45, 1.0] });
      b.sym((s) => b.log(0.32, 0.08, P.castIron, { at: [-1.4 + s * 0.5, 0.08, 1.0], axis: 'x', segs: 8 }));
      b.beam([-1.4, 0.55, 2.0], [-1.4, 0.35, 3.4], 0.6, 0.06, tint(P.oak, 0.02));
    });

    // ---- the ancestral hall, now the canteen: three bays, curved fire gables, a lattice front
    const hw = HXS[3] - HXS[0];
    b.box(hw + 0.6, 0.45, HD + 0.6, P.jinshanGranite, { at: [HX, 0, HZ] });
    b.box(hw, HE, HD, lime, { at: [HX, 0.45, HZ] });
    b.curvedRoof(hw, HD, 2.4, P.greyTile, { at: [HX, HE + 0.45, HZ], form: 'yingshan', sag: 0.38, upturn: 0.3, overhang: 0.7, ridgeEnds: 'curl', ridgeColor: P.greyTileLight, wall: lime });
    b.sym((s) => b.stepGable(HD, HE + 0.45, HE + 2.85, lime, { at: [HX + s * (hw / 2 + 0.03), 0, HZ], facing: s > 0 ? '+x' : '-x', form: 'guanyin', sag: 0.38 }));
    const hfz = HZ + HD / 2;
    const leafW = (HXS[2] - HXS[1] - 0.2) / 6;
    for (let i = 0; i < 6; i++) {
      b.lattice(leafW - 0.03, 3.0, timber, { at: [HX + HXS[1] + 0.1 + leafW * (i + 0.5), 0.45, hfz], facing: '+z', pattern: 'grid', lower: 0.35, cells: [3, 6], backing: P.paperWindow });
    }
    b.sym((s) => {
      const cx = HX + s * (HXS[2] + HXS[3]) / 2;
      b.lattice(2.4, 1.4, timber, { at: [cx, 1.6, hfz], facing: '+z', pattern: 'grid', cells: [8, 4], backing: P.paperWindow });
    });
    b.box(hw + 0.4, 0.3, 0.3, timber, { at: [HX, HE + 0.15, hfz] });
    // the kitchen added on the east for the canteen: big stoves and a tall brick chimney
    const kx = HX + hw / 2 + 2.2;
    brickRange(b, 4.0, 5.0, 3.2, [kx, 0, HZ - 0.6], { rise: 1.3, plinth: 0.4 });
    b.panel(1.0, 2.0, tint(P.oak, -0.08), { at: [kx - 0.6, 0.4, HZ - 0.6 + 2.5], facing: '+z', depth: 0.06 });
    sash(b, 1.1, 1.0, [kx + 1.0, 1.4, HZ - 0.6 + 2.5], '+z');
    b.box(0.9, 7.6, 0.9, P.greyBrick, { at: [kx + 1.2, 0, HZ - 2.4] });
    b.box(1.1, 0.25, 1.1, P.greyBrickDark, { at: [kx + 1.2, 7.6, HZ - 2.4] });
    b.collider(hw + 0.6, HD + 0.6, { at: [HX, 0, HZ] });
    b.collider(4.2, 5.2, { at: [kx, 0, HZ - 0.6] });

    // ---- the pumping station on the canal bank, its pipe into the water, the flume to the fields
    brickRange(b, 4.2, 3.6, 3.3, [PX, 0, PZ], { rise: 1.1, plinth: 0.5 });
    b.panel(1.0, 2.1, 0x4d6a6a, { at: [PX - 0.8, 0.5, PZ + 1.8], facing: '+z', depth: 0.06 });
    sash(b, 1.0, 0.9, [PX + 0.9, 1.5, PZ + 1.8], '+z');
    sash(b, 1.0, 0.9, [PX + 2.1, 1.5, PZ], '+x');
    // the suction pipe down into the canal, on a concrete footing
    b.beam([PX - 0.6, 1.0, PZ - 1.8], [PX - 0.6, CWATER - 0.4, CZ1 - 1.4], 0.32, 0.32, P.castIron);
    b.box(1.0, 1.2, 0.8, concrete, { at: [PX - 0.6, -0.2, PZ - 2.2] });
    // the delivery pipe over to the outlet basin, the basin and the flume running out to +Z
    b.beam([PX + 1.0, 1.4, PZ + 1.8], [FLX, 1.2, PZ + 3.0], 0.28, 0.28, P.castIron);
    b.box(2.2, 1.0, 1.8, concrete, { at: [FLX, 0, PZ + 3.4] });
    water(b, 1.8, 1.4, [FLX, 0.95, PZ + 3.4], P.paddyWater);
    const fl0 = PZ + 4.3;
    const fl1 = 17.6;
    b.box(1.0, 0.7, fl1 - fl0, concrete, { at: [FLX, 0, (fl0 + fl1) / 2] });
    water(b, 0.6, fl1 - fl0, [FLX, 0.62, (fl0 + fl1) / 2], P.paddyWater);
    b.collider(4.4, 3.8, { at: [PX, 0, PZ] });
    // the power line: poles from the road, a transformer on a two-pole frame by the station
    for (const z of [17.4, 6.0, -4.6]) b.cyl(0.12, 8.0, tint(P.concrete, -0.04), { at: [20.6, 0, z], segs: 6, rTop: 0.09 });
    b.sym((s) => b.cyl(0.12, 6.0, tint(P.concrete, -0.04), { at: [20.6 + s * 0.9, 0, PZ + 0.4], segs: 6, rTop: 0.09 }));
    b.box(2.2, 0.14, 0.5, P.castIron, { at: [20.6, 3.0, PZ + 0.4] });
    b.box(0.9, 1.0, 0.7, tint(P.steel, -0.15), { at: [20.6, 3.14, PZ + 0.4] });
    for (const z of [17.4, 6.0, -4.6]) b.box(0.08, 0.08, 1.2, P.oak, { at: [20.6, 7.6, z] });
    b.beam([20.6, 7.7, 17.4], [20.6, 7.7, -4.6], 0.02, 0.02, P.castIron, { jitter: false });
    b.beam([20.6, 7.7, -4.6], [20.6, 5.8, PZ + 0.4], 0.02, 0.02, P.castIron, { jitter: false });
    b.beam([20.6, 4.0, PZ + 0.4], [PX + 2.1, 3.0, PZ], 0.02, 0.02, P.castIron, { jitter: false });

    // ---- the fields either side of the flume
    paddies(b, [12.6, 16.3], [-4.4, 4.0, 11.0, 17.6], [['ripe'], ['stubble'], ['ripe']]);
    paddies(b, [17.7, 21.6], [-4.4, 4.0, 11.0, 17.6], [['stubble'], ['ripe'], ['ripe']]);
    field(b, -21.4, -7.0, 14.4, 17.6, 'green');

    // ---- trees by the road and the hall
    for (const x of [-20.6, -7.2, 0.6, 9.0]) b.tree(b.range(7, 9), { at: [x, 0, 16.4], kind: 'poplar' });
    b.tree(9, { at: [-6.0, 0, -10.6], kind: 'round' });

    // (built last: the revisions change only these pieces)
    if (!b.since(1961)) {
      // the canteen's red board over the door, and its long tables and benches out front
      b.panel(3.4, 0.8, P.sloganRed, { at: [HX, HE - 0.7, hfz + 0.15], facing: '+z', depth: 0.06, jitter: false });
      strokes(b, 4, 0.5, P.gold, [HX, HE - 0.55, hfz + 0.2], '+z', 7, 0.25);
      b.loose(() => {
        for (const x of [-2.6, 2.4, 7.4]) {
          b.box(3.6, 0.08, 0.8, tint(P.oak, 0.04), { at: [x, 0.72, -3.0], jitter: false });
          b.sym((s) => b.box(0.08, 0.72, 0.7, tint(P.oak, -0.04), { at: [x + s * 1.6, 0, -3.0], jitter: false }));
          b.sym((s) => b.box(3.4, 0.42, 0.25, tint(P.oak, -0.02), { at: [x, 0, -3.0 + s * 0.65], jitter: false }));
        }
      });
    } else {
      b.panel(2.2, 0.55, P.white, { at: [HX, HE - 0.55, hfz + 0.15], facing: '+z', depth: 0.06, jitter: false });
      strokes(b, 3, 0.36, P.black, [HX, HE - 0.47, hfz + 0.2], '+z', 3, 0.3);
    }
    // the slogan along the granary and the name board of the office
    const later = b.since(1983);
    strokes(b, later ? 8 : 6, later ? 1.0 : 1.4, P.sloganRed, [GX, GPL + 1.3, gfz + 0.02], '+z', later ? 11 : 5, later ? 0.4 : 0.35);
    // the name board hung upright beside the door: white with black strokes (red for the village committee)
    const nx = OX + (OXS[2] + OXS[3]) / 2 + 1.05;
    b.panel(0.42, 1.9, P.white, { at: [nx, 0.8, ofz], facing: '+z', depth: 0.05, jitter: false });
    for (let i = 0; i < (later ? 5 : 4); i++) {
      const sz = later ? 0.28 : 0.32;
      strokes(b, 1, sz, later ? P.sloganRed : P.black, [nx, 2.55 - (i + 1) * (sz + 0.08), ofz + 0.02], '+z', (later ? 20 : 30) + i, 0);
    }
  },
};
