import { P, tint, mix, spread, type BuildingDef, type Builder } from '@ah/kit';
import { shadeTree } from '../../thin';
import { headstone, railings } from './shared';

const W = 13.6; // width (X)
const Z1 = 7.0; // front wall
const Z0 = -14.0; // back wall
const H = 8.4; // eaves: tall enough for galleries on three sides
const RISE = 3.9;
const ZC = (Z0 + Z1) / 2;
const L = Z1 - Z0;
// the tower stands half out of the front wall
const TW = 5.4;
const TZ = Z1 + 1.6;
const T1 = 13.4; // top of the stuccoed stone stage
const T2 = T1 + 3.3; // top of the timber clock stage
const BELFRY_R = 1.95;
const COL_H = 3.1;

/** A door with a fanlight over it in a round-headed opening, in a white surround. */
function fanDoor(b: Builder, x: number, z: number, w: number, h: number, leaf: number) {
  b.panel(w + 0.4, h + w / 2 + 0.25, P.white, { at: [x, 0.3, z], facing: '+z', shape: 'round', depth: 0.05 });
  b.panel(w, h, leaf, { at: [x, 0.3, z], facing: '+z', depth: 0.1 });
  b.panel(0.04, h, tint(leaf, -0.12), { at: [x, 0.3, z], facing: '+z', depth: 0.12 });
  // the fanlight: a half circle of glass with radiating bars
  b.panel(w, w / 2 + 0.02, P.windowDark, { at: [x, 0.3 + h, z], facing: '+z', shape: 'round', depth: 0.08 });
  for (const a of [-0.9, -0.3, 0.3, 0.9]) {
    b.group({ at: [x, 0.3 + h, z + 0.1], rot: [0, 0, a] }, () => b.box(0.035, w / 2 - 0.04, 0.03, P.white, { jitter: false }));
  }
}

export const steepledChurch: BuildingDef = {
  id: 'steepled-church',
  name: 'Steepled town church',
  style: 'Federal',
  date: 'c. 1806',
  summary:
    'Two generations on, the union congregation is rich enough to build in stone, and it builds the kind of church Philadelphia had taught it to want. ' +
    'The rubble walls are covered with smooth stucco and lit by two tiers of windows, the upper ones round-headed, over galleries on three sides of a plain bright room. ' +
    'The new thing is the steeple: a tower climbing in stages from stone to painted wood, a clock, then an open round belfry like a little temple under a dome. ' +
    'The type came out of James Gibbs\'s London churches by way of his Book of Architecture and the builders\' handbooks copied from it, and every town that could afford one put one up.',
  materials: ['limestone rubble under stucco', 'painted timber', 'split shingles', 'sheet copper'],
  modelledOn:
    'A generic Federal church of the Pennsylvania German towns. The stuccoed limestone, the round-headed windows and the round, columned belfry under a dome are taken from Central Moravian Church, Bethlehem (1803 to 1806), which carries its belfry on the middle of its roof rather than on a front tower. ' +
    'The tower rising in stages from the front is the Gibbs type, as on Holy Trinity Lutheran Church, Lancaster (steeple 1785 to 1794).',
  lookFor: [
    { label: 'Steeple in stages', note: 'A square stone tower, a lighter timber stage with the town clock, then the belfry: each stage smaller than the one below.', at: [TW / 2 + 0.2, T1 + 1.5, TZ + TW / 2 + 0.2] },
    { label: 'Round belfry', note: 'A ring of columns round the bells under a small dome, like a round classical temple set on top of the tower.', at: [BELFRY_R + 0.3, T2 + 0.4 + COL_H / 2, TZ + 0.6] },
    { label: 'Stucco', note: 'Rough limestone rubble covered with smooth lime plaster, so that a stone church looks as if it were built of fine cut blocks.', at: [W / 2 + 0.1, 3.4, ZC - 2] },
    { label: 'Round-headed windows', note: 'The upper tier lights the galleries; clear glass in small panes, so that everyone can read the hymnal.', at: [W / 2 + 0.15, 6.5, spread(5, Z0, Z1)[3]] },
    { label: 'Fanlight', note: 'A half circle of glass with radiating bars over the door, the favourite ornament of the Federal years.', at: [0, 3.6, TZ + TW / 2 + 0.2] },
  ],
  influences: ['georgian-pattern-books', 'adam-style'],
  build(b: Builder) {
    const stucco = b.pick([P.stucco, mix(P.stucco, P.limestoneWarm, 0.25), mix(P.stucco, P.pebbledash, 0.3)]);
    const wood = P.white;
    const roof = mix(P.cedarShake, P.slate, 0.25);
    const dome = b.pick([tint(P.copperGreen, -0.12), P.lead]);
    const leaf = b.pick([P.doorGreen, mix(P.oak, P.doorBlack, 0.35), P.doorRed]);

    // ---------------- the body: a low base, stuccoed walls, white cornice, a low roof
    b.box(W + 0.3, 0.3, L + 0.3, tint(P.limestone, -0.08), { at: [0, 0, ZC] });
    b.box(W, H, L, stucco, { at: [0, 0, ZC] });
    b.box(W + 0.5, 0.35, L + 0.5, wood, { at: [0, H - 0.35, ZC] });
    b.gable(W + 0.2, L + 0.2, RISE, roof, { at: [0, H, ZC], ridge: 'z', overhang: 0.3, wall: stucco });
    // the front and back gables made into pediments by a level cornice
    for (const s of [1, -1]) b.box(W + 0.5, 0.25, 0.3, wood, { at: [0, H, ZC + s * (L / 2 + 0.1)] });

    // ---------------- the long sides: five bays of two tiers
    const bays = spread(5, Z0, Z1);
    for (const s of [1, -1]) {
      const f = s > 0 ? '+x' : '-x';
      for (const z of bays) {
        b.window(1.25, 2.0, { at: [s * (W / 2), 1.3, z], facing: f, frame: wood, bars: [3, 2] });
        b.window(1.35, 3.3, { at: [s * (W / 2), 4.45, z], facing: f, frame: wood, shape: 'round', bars: [3, 4] });
      }
    }
    // the back: two tall windows either side of the pulpit, a lunette in the gable
    for (const x of [-3.4, 3.4]) b.window(1.35, 3.6, { at: [x, 3.6, Z0], facing: '-z', frame: wood, shape: 'round', bars: [3, 5] });
    b.window(2.2, 1.1, { at: [0, H + 0.6, Z0 - 0.1], facing: '-z', frame: wood, shape: 'round' });

    // ---------------- the front: two side doors flanking the tower, windows over them
    for (const x of [-4.6, 4.6]) {
      b.box(2.4, 0.3, 1.4, tint(P.limestone, -0.05), { at: [x, 0, Z1 + 0.7] });
      fanDoor(b, x, Z1, 1.3, 2.4, leaf);
      b.window(1.35, 3.0, { at: [x, 4.7, Z1], facing: '+z', frame: wood, shape: 'round', bars: [3, 4] });
    }

    // ---------------- the tower
    b.box(TW + 0.3, 0.3, TW + 0.3, tint(P.limestone, -0.08), { at: [0, 0, TZ] });
    b.box(TW, T1, TW, stucco, { at: [0, 0, TZ] });
    for (const y of [H - 0.35, T1 - 0.35]) b.box(TW + 0.4, 0.35, TW + 0.4, wood, { at: [0, y, TZ] });
    b.stairs(3.0, 0.45, 1.2, 3, tint(P.limestone, -0.05), { at: [0, 0, TZ + TW / 2 + 0.6] });
    b.group({ at: [0, 0.15, 0] }, () => fanDoor(b, 0, TZ + TW / 2, 1.6, 2.6, leaf));
    b.window(1.3, 2.6, { at: [0, 5.1, TZ + TW / 2], facing: '+z', frame: wood, shape: 'round', bars: [3, 4] });
    b.window(1.2, 1.2, { at: [0, 9.6, TZ + TW / 2], facing: '+z', frame: wood, shape: 'circle' });
    for (const s of [1, -1]) b.window(1.1, 1.1, { at: [s * (TW / 2), 9.6, TZ + 0.6], facing: s > 0 ? '+x' : '-x', frame: wood, shape: 'circle' });

    // timber clock stage, with a clock face on each side and urns at the corners
    const cw = TW - 1.0;
    b.box(cw, T2 - T1, cw, wood, { at: [0, T1, TZ] });
    b.box(cw + 0.4, 0.3, cw + 0.4, wood, { at: [0, T2 - 0.3, TZ] });
    for (const [f, dx, dz] of [['+z', 0, 1], ['-z', 0, -1], ['+x', 1, 0], ['-x', -1, 0]] as const) {
      const at: [number, number, number] = [(dx * cw) / 2, T1 + 0.65, TZ + (dz * cw) / 2];
      b.panel(1.75, 1.75, P.black, { at, facing: f, shape: 'circle', depth: 0.05 });
      b.panel(1.5, 1.5, P.cream, { at: [at[0] + dx * 0.0, at[1] + 0.125, at[2]], facing: f, shape: 'circle', depth: 0.08 });
    }
    b.sym((s) => {
      for (const sz of [1, -1]) {
        b.box(0.5, 0.35, 0.5, wood, { at: [s * (TW / 2 - 0.25), T1, TZ + sz * (TW / 2 - 0.25)] });
        b.lathe([[0.18, 0], [0.28, 0.25], [0.12, 0.6], [0.05, 0.85]], wood, { at: [s * (TW / 2 - 0.25), T1 + 0.35, TZ + sz * (TW / 2 - 0.25)], segs: 6 });
      }
    });

    // the round belfry: a ring of columns round a dark bell chamber, an entablature, a dome
    const by = T2;
    b.cyl(BELFRY_R + 0.15, 0.35, wood, { at: [0, by, TZ], segs: 12 });
    b.cyl(BELFRY_R - 0.55, COL_H, tint(P.windowDark, 0.05), { at: [0, by + 0.35, TZ], segs: 8 });
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
      b.column(0.15, COL_H, wood, { at: [Math.sin(a) * BELFRY_R, by + 0.35, TZ + Math.cos(a) * BELFRY_R], order: 'tuscan', segs: 6 });
    }
    const ey = by + 0.35 + COL_H;
    b.cyl(BELFRY_R + 0.25, 0.55, wood, { at: [0, ey, TZ], segs: 12 });
    b.dome(BELFRY_R + 0.05, dome, { at: [0, ey + 0.55, TZ], squash: 0.85, segs: 12 });
    // the little lantern, ball and vane
    const ly = ey + 0.55 + (BELFRY_R + 0.05) * 0.85 - 0.1;
    b.cyl(0.42, 1.1, wood, { at: [0, ly, TZ], segs: 8 });
    b.dome(0.5, dome, { at: [0, ly + 1.1, TZ], squash: 0.9, segs: 8 });
    b.cyl(0.04, 2.0, P.iron, { at: [0, ly + 1.5, TZ], segs: 4 });
    b.sphere(0.2, P.gold, { at: [0, ly + 1.85, TZ], segs: 6 });
    b.box(0.9, 0.35, 0.04, P.gold, { at: [0.2, ly + 2.5, TZ] });

    // ---------------- the churchyard: headstones along both sides, railings on the street
    const stones = [P.marble, tint(P.marble, -0.06), P.slate, mix(P.brownstone, P.sandstone, 0.4)];
    for (const s of [1, -1]) {
      for (const x of [s * 9.2, s * 11.3]) {
        for (let z = -17.5; z < 13.5; z += b.range(1.3, 2.0)) if (b.chance(0.55)) headstone(b, x + b.range(-0.15, 0.15), z, b.pick(stones));
      }
    }
    railings(b, -12.6, -1.6, 18.8, 1.1, P.castIron, 0.42);
    railings(b, 1.6, 12.6, 18.8, 1.1, P.castIron, 0.42);
    for (const s of [1, -1]) {
      b.box(0.5, 1.6, 0.5, tint(P.limestone, -0.05), { at: [s * 1.6, 0, 18.8] });
      b.pyramid(0.6, 0.6, 0.3, tint(P.limestone, -0.05), { at: [s * 1.6, 1.6, 18.8] });
    }
    b.box(3.0, 0.03, 18.8 - TZ - TW / 2 - 1.2, P.paving, { at: [0, 0, (18.8 + TZ + TW / 2 + 1.2) / 2], jitter: false });
    shadeTree(b, 10, { at: [-7.6, 0, 15.6], kind: 'round' });
    shadeTree(b, 9, { at: [8.0, 0, -18.0], kind: 'round' });

    b.collider(W + 0.6, L + 0.6, { at: [0, 0, ZC] });
    b.collider(TW + 0.4, TW + 0.4, { at: [0, 0, TZ] });
  },
};
