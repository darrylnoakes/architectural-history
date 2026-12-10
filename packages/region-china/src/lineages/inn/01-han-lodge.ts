import { P, bays, spread, tint, type Builder, type BuildingDef } from '@ah/kit';
import { cart, horse, jar, tileEnds, well } from './shared';

/*
 * A Han lodging house on the road: a court inside a rammed-earth wall capped with tiles, entered by
 * a gate-house on the street (+Z); the hall across the back, a range of guest rooms down the east
 * side, the stable down the west side, a well in the court. Straight tiled roofs, no upturn, round
 * tile-ends along the eaves, no brackets.
 */

const WX = 10.6; // the enclosing wall, outer faces
const WZF = 9.6;
const WZB = -9.6;
const WT = 0.7;
const WH = 2.9;
const HAN = { sag: 0, upturn: 0, ridgeEnds: 'none' as const, ridgeColor: P.greyTileLight, segs: 2 };

/** A rammed-earth wall along X from x0 to x1 at z, with a tiled cap. */
function earthWall(b: Builder, x0: number, x1: number, z: number, along: 'x' | 'z'): void {
  const len = Math.abs(x1 - x0);
  const c = (x0 + x1) / 2;
  const at: [number, number, number] = along === 'x' ? [c, 0, z] : [z, 0, c];
  b.group({ at, rotY: along === 'x' ? 0 : Math.PI / 2 }, () => {
    b.box(len, WH, WT, P.rammedEarth);
    // the courses of ramming show as faint bands
    for (const y of [0.75, 1.5, 2.25]) b.box(len + 0.02, 0.05, WT + 0.02, tint(P.rammedEarth, -0.05), { at: [0, y, 0], jitter: false });
    b.coping(len, WT, P.greyTile, { at: [0, WH, 0], ridge: P.greyTileLight, curl: false, overhang: 0.18 });
  });
}

export const hanLodge: BuildingDef = {
  id: 'han-lodge',
  name: 'Han lodging house',
  style: 'Han',
  date: 'c. 100 BC',
  summary:
    'The Han state kept stations along its roads where officials and couriers on government business could eat, sleep and change horses; other travellers put up at private inns. ' +
    'This one is a court inside a wall of rammed earth, entered through a gate-house from the road: the hall across the back, a row of rooms for guests down one side, the stable down the other and a well in the middle. ' +
    'No Han lodging survives, and none has been dug in Jiangnan. The model follows Han texts, tomb reliefs and pottery models, and the post station excavated at Xuanquan near Dunhuang in the far north-west, a walled compound with rooms and stables round a yard. Its roofs are straight, with round tile-ends and no lift at the corners.',
  materials: ['rammed earth', 'timber frame', 'mud plaster', 'grey clay tiles'],
  lookFor: [
    { label: 'Gate-house', note: 'The only way in: a roofed gate through the wall, with board doors shut at night.', at: [0, 3.8, WZF + 0.4] },
    { label: 'Straight tiled roof', note: 'Han roofs run in straight lines from ridge to eave, with no curve and no upturned corners; those came centuries later.', at: [0, 6.2, -5.4] },
    { label: 'Round tile-ends (wadang)', note: 'Each row of tiles ends at the eave in a round disc of fired clay, often stamped with a pattern or a lucky phrase.', at: [-2.4, 3.6, -2.0] },
    { label: 'Stable', note: 'An open shed along the west wall where travellers’ horses were fed and watered: a lodging lived by its stable.', at: [-8.6, 2.0, 1.5] },
    { label: 'Rammed-earth wall', note: 'Earth packed hard between boards in layers, the bands of each lift still visible, under a cap of tiles to keep the rain off.', at: [WX, 2.0, -4] },
  ],
  modelledOn:
    'Generic. The plan follows the Han post station excavated at Xuanquan, near Dunhuang (Gansu), in 1990 to 1992; the roofs, tile-ends and gate follow Han tomb reliefs and pottery models of courtyard houses. None of this evidence is from Jiangnan',
  influences: ['rammed-earth'],
  build(b) {
    const wood = b.pick([P.tungOilWood, tint(P.tungOilWood, -0.06), tint(P.lacquerBrown, 0.06)]);
    const plaster = b.pick([P.mudPlaster, tint(P.mudPlaster, 0.04)]);
    const tile = P.greyTile;

    // ---- the yard: beaten earth inside the wall
    b.box(2 * WX - 2 * WT, 0.04, WZF - WZB - 2 * WT, tint(P.earth, 0.08), { at: [0, 0, (WZF + WZB) / 2], jitter: false });

    // ---- the enclosing wall, with a gap in the front for the gate-house
    const GW = 5.2; // gate-house width
    earthWall(b, -WX, -GW / 2, WZF - WT / 2, 'x');
    earthWall(b, GW / 2, WX, WZF - WT / 2, 'x');
    earthWall(b, -WX, WX, WZB + WT / 2, 'x');
    earthWall(b, WZB + WT, WZF - WT, WX - WT / 2, 'z');
    earthWall(b, WZB + WT, WZF - WT, -WX + WT / 2, 'z');

    // ---- the gate-house: two earth cheeks, a timber frame, plank doors set half open, a straight roof
    const GD = 4.0;
    const gz = WZF - GD / 2 + 0.4;
    b.sym((s) => b.box(1.3, 3.0, GD, plaster, { at: [s * (GW / 2 - 0.65), 0, gz] }));
    b.box(GW - 2.6, 0.35, 0.3, wood, { at: [0, 2.65, gz + GD / 2 - 0.2] });
    b.box(GW - 2.6, 0.35, 0.3, wood, { at: [0, 2.65, gz - GD / 2 + 0.2] });
    b.box(GW - 2.6, 0.12, GD, tint(P.earth, 0.02), { at: [0, 0, gz] });
    b.sym((s) => b.box(1.15, 2.4, 0.1, tint(wood, -0.1), { at: [s * 1.05, 0.12, gz + 0.6], rotY: s * 0.6 }));
    b.curvedRoof(GW, GD, 1.4, tile, { at: [0, 3.0, gz], form: 'xuanshan', ridge: 'x', overhang: 0.8, verge: 0.4, wall: plaster, ...HAN });
    tileEnds(b, -GW / 2 - 0.3, GW / 2 + 0.3, 3.0 - 0.28, gz + GD / 2 + 0.75, P.greyTileLight);
    // a small board by the gate (unpainted), and a mounting block
    b.box(0.6, 0.45, 0.6, P.jinshanGranite, { at: [-GW / 2 - 1.0, 0, WZF + 0.6] });

    // ---- the hall across the back: three bays on a low earth platform, straight gable roof
    const hx = bays([3.6, 4.4, 3.6]);
    const HD = 5.4;
    const hz = WZB + WT + 0.6 + HD / 2;
    const base = 0.45;
    const colH = 3.0;
    const HWi = hx[3] - hx[0];
    b.box(HWi + 1.6, base, HD + 1.8, tint(P.rammedEarth, 0.05), { at: [0, 0, hz + 0.3] });
    b.stairs(2.4, base, 0.9, 3, tint(P.rammedEarth, 0.08), { at: [0, 0, hz + HD / 2 + 1.65] });
    b.box(HWi, colH, HD, plaster, { at: [0, base, hz] });
    // posts and a head beam showing on the front, the middle bay open with doors
    for (const x of hx) b.box(0.26, colH, 0.26, wood, { at: [x, base, hz + HD / 2] });
    b.box(HWi + 0.3, 0.3, 0.3, wood, { at: [0, base + colH - 0.3, hz + HD / 2] });
    b.panel(2.6, 2.2, tint(wood, -0.12), { at: [0, base, hz + HD / 2], facing: '+z', depth: 0.05 });
    b.panel(0.05, 2.2, tint(wood, -0.3), { at: [0, base, hz + HD / 2 + 0.05], facing: '+z', depth: 0.05 });
    b.sym((s) => b.lattice(1.5, 0.9, wood, { at: [s * (hx[1] - 1.8) + 0, base + 1.1, hz + HD / 2], facing: '+z', pattern: 'bars', cells: [6, 1], backing: P.windowDark }));
    b.curvedRoof(HWi, HD, 1.6, tile, { at: [0, base + colH, hz], form: 'xuanshan', ridge: 'x', overhang: 1.0, verge: 0.5, wall: plaster, ...HAN });
    tileEnds(b, hx[0] - 0.5, hx[3] + 0.5, base + colH - 0.3, hz + HD / 2 + 1.0, P.greyTileLight);
    // the ridge ends turned up a little in a round tile, as the models show
    b.sym((s) => b.cyl(0.14, 0.32, P.greyTileLight, { at: [s * (HWi / 2 + 0.5), base + colH + 1.6 + 0.05, hz], segs: 6 }));

    // ---- the guest rooms down the east side: four rooms under one straight roof, doors to the court
    const RW = 3.6;
    const rx = WX - WT - RW / 2;
    const rz0 = hz + HD / 2 + 1.6;
    const rz1 = WZF - WT - 0.4;
    const RL = rz1 - rz0;
    const rzc = (rz0 + rz1) / 2;
    b.box(RW + 0.6, 0.25, RL, tint(P.rammedEarth, 0.05), { at: [rx - 0.3, 0, rzc] });
    b.box(RW, 2.7, RL, plaster, { at: [rx, 0.25, rzc] });
    spread(4, rz0, rz1).forEach((z, i) => {
      b.panel(0.9, 1.9, tint(wood, -0.1), { at: [rx - RW / 2, 0.25, z - 0.5], facing: '-x' });
      b.lattice(0.7, 0.6, wood, { at: [rx - RW / 2, 1.3, z + 0.7], facing: '-x', pattern: 'bars', cells: [4, 1], backing: P.windowDark });
      if (i > 0) b.box(0.24, 2.7, 0.24, wood, { at: [rx - RW / 2, 0.25, z - (rz1 - rz0) / 8], jitter: false });
    });
    b.curvedRoof(RW, RL, 1.15, tile, { at: [rx, 2.95, rzc], form: 'xuanshan', ridge: 'z', overhang: 0.7, verge: 0.3, wall: plaster, ...HAN });

    // ---- the stable down the west side: an open shed on posts under a lean-to roof
    const SW = 3.4;
    const sx = -WX + WT + SW / 2;
    const sz0 = rz0 - 0.4;
    const sz1 = WZF - WT - 1.0;
    const SL = sz1 - sz0;
    const szc = (sz0 + sz1) / 2;
    for (const z of spread(4, sz0, sz1).concat([sz0 + 0.1, sz1 - 0.1])) b.box(0.2, 2.3, 0.2, wood, { at: [sx + SW / 2 - 0.1, 0, z] });
    b.box(0.22, 0.24, SL, wood, { at: [sx + SW / 2 - 0.1, 2.3, szc] });
    // the roof: a slope of tiles from the wall top down to the posts
    b.group({ at: [sx, 0, szc] }, () => {
      const run = SW + 0.9;
      const drop = WH + 0.1 - 2.45;
      const a = Math.atan2(drop, run);
      b.box(run / Math.cos(a), 0.16, SL + 0.6, tile, { at: [0.15, 2.45 + drop / 2 - 0.05, 0], rot: [0, 0, -a] });
    });
    // stalls: a manger along the back wall, two horses, straw
    b.box(SL - 0.6, 0.6, 0.5, tint(wood, -0.1), { at: [-WX + WT + 0.3, 0, szc], rotY: Math.PI / 2 });
    b.box(SL - 0.4, 0.06, SW - 0.2, P.thatch, { at: [sx, 0, szc], jitter: false });
    horse(b, [sx - 0.2, 0, szc - 1.6], -Math.PI / 2, b.pick([0x7a5a3a, 0x5a4232, 0x9a7a58]));
    horse(b, [sx - 0.2, 0, szc + 1.4], -Math.PI / 2, b.pick([0x4a3a2e, 0x8a6a4a]));
    b.box(SL * 0.4, 0.8, 0.12, wood, { at: [sx + SW / 2 - 0.1, 0.2, szc], rotY: Math.PI / 2 });

    // ---- the court: a well with a pulley frame, a covered cart, jars
    well(b, [-1.8, 0, 1.2], tint(P.greyBrick, 0.05), wood, tile);
    cart(b, [2.8, 0, 3.6], -0.4, tint(wood, 0.04), P.lacquerBlack);
    for (const [x, z] of [[4.2, -1.0], [4.8, -0.6], [4.3, -0.2]] as const) jar(b, [x, 0, z], 0.9, b.pick([P.terracotta, tint(P.terracotta, -0.1), P.greyBrickDark]));

    // ---- outside: a tree by the road
    b.tree(7.0, { at: [WX + 0.4, 0, WZF + 0.9], kind: 'round' });

    // walls and ranges are solid; the court is open to walk in
    b.collider(2 * WX, WT, { at: [0, 0, WZB + WT / 2] });
    b.collider(WX - GW / 2, WT, { at: [-(WX + GW / 2) / 2, 0, WZF - WT / 2] });
    b.collider(WX - GW / 2, WT, { at: [(WX + GW / 2) / 2, 0, WZF - WT / 2] });
    b.collider(WT, WZF - WZB, { at: [WX - WT / 2, 0, 0] });
    b.collider(WT, WZF - WZB, { at: [-WX + WT / 2, 0, 0] });
    b.collider(HWi, HD, { at: [0, 0, hz] });
    b.collider(RW, RL, { at: [rx, 0, rzc] });
    b.collider(1.3, GD, { at: [-(GW / 2 - 0.65), 0, gz] });
    b.collider(1.3, GD, { at: [GW / 2 - 0.65, 0, gz] });
  },
};
