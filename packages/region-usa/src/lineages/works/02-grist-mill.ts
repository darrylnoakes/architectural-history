import { P, tint, type BuildingDef, type Builder } from '@ah/kit';
import { WATER, germanRoof, lin, millRace, railFence, rise, waterwheel } from './shared';

/** A wall of hewn logs with pale chinking between them, w long and h high, centred on `at`, along X or Z. */
function logWall(b: Builder, w: number, h: number, at: [number, number, number], alongZ: boolean, log: number) {
  b.box(alongZ ? 0.3 : w, h, alongZ ? w : 0.3, P.chinking, { at });
  const n = Math.round(h / 0.36);
  for (let i = 0; i < n; i++) {
    const y = at[1] + (i + 0.5) * (h / n) - 0.13;
    b.box(alongZ ? 0.36 : w + 0.3, 0.26, alongZ ? w + 0.3 : 0.36, tint(log, ((i * 7) % 5) * 0.012 - 0.02), { at: [at[0], y, at[2]], jitter: false });
  }
}

export const gristMill: BuildingDef = {
  id: 'grist-mill',
  name: 'Grist mill and sawmill',
  style: 'Colonial, Moravian settlement',
  date: 'c. 1743',
  summary:
    'The first thing a new settlement needed after shelter was a mill: grain ground by hand takes hours a day, and boards sawn by hand take two men a day for a few planks. ' +
    'So within a year or two of laying out their town the settlers dammed off a race along the river bank and built a grist mill, its ground storey of fieldstone and its upper storey of hewn logs, with an undershot wheel turning one pair of millstones. ' +
    'Beside it an open shed holds an up-and-down saw: the wheel cranks a frame with a single upright blade, and a log on a carriage creeps forward a little at each stroke. ' +
    'The ground had been the Lenape fishing place; the stones of the weir were left in the river, or taken up for the mill.',
  materials: ['fieldstone', 'hewn oak logs with lime chinking', 'cedar shakes', 'oak frame', 'millstones'],
  modelledOn:
    'Generic. The Moravians of Bethlehem, who arrived in 1741, built their first grist mill, of wood, on the Monocacy Creek in 1743 and had a sawmill by the same year; the form here is the common Pennsylvania country mill of the period',
  lookFor: [
    { label: 'Undershot waterwheel', note: 'Paddles dipped in the race are pushed round by the current; the wheel turns the millstones inside through wooden gears.', at: [5.0, 1.6, -14.4] },
    { label: 'Mill race and sluice', note: 'A crib wall of logs and stone built out in the river makes a channel; the gate at its head lets the miller start and stop the wheel.', at: [-17.5, 1.4, -14.3] },
    { label: 'Stone and log walls', note: 'A fieldstone ground storey takes the damp and the weight of the machinery; the upper storey is hewn logs, quicker to raise.', at: [8.6, 4.6, -5.1] },
    { label: 'Up-and-down saw', note: 'A single blade in a sliding frame, cranked up and down by the wheel, cuts a log into boards on a moving carriage.', at: [-8.4, 2.8, -7.9] },
    { label: 'Steep shake roof', note: 'Split cedar shakes on a steep roof, as the German-speaking settlers built at home.', at: [4.0, 9.0, -7.0] },
  ],
  influences: ['pennsylvania-germans'],
  build(b) {
    const stone = b.pick([P.fieldstone, P.fieldstoneWarm, tint(P.fieldstone, 0.03)]);
    const log = P.hewnLog;
    const shake = P.cedarShake;

    b.box(40, 0.04, 26, tint(P.earth, 0.08), { at: [0, 0, 0], jitter: false });
    const rc = millRace(b, -18, 12, { stone });

    // ---- the grist mill: fieldstone ground storey, hewn log upper storey, steep shake roof
    const mx = 4.0;
    const mz = -8.6;
    const W = 9.0;
    const D = 7.6;
    const sH = 3.3;
    const lH = 2.9;
    const front = mz + D / 2;
    const back = mz - D / 2;
    b.box(W, sH, D, stone, { at: [mx, 0, mz] });
    logWall(b, W, lH, [mx, sH, front - 0.15], false, log);
    logWall(b, W, lH, [mx, sH, back + 0.15], false, log);
    logWall(b, D - 0.6, lH, [mx - W / 2 + 0.15, sH, mz], true, log);
    logWall(b, D - 0.6, lH, [mx + W / 2 - 0.15, sH, mz], true, log);
    b.box(W - 0.6, lH, D - 0.6, P.chinking, { at: [mx, sH, mz] }); // fills the core so nothing shows through
    const eave = sH + lH;
    germanRoof(b, W, D, rise(D, 50), shake, { at: [mx, eave, mz], kick: 0.5, wall: log });
    // the front: a door under a shake hood, small windows of many panes
    b.panel(1.3, 2.1, P.oakDark, { at: [mx - 1.6, 0, front], facing: '+z' });
    b.box(2.0, 0.08, 0.7, shake, { at: [mx - 1.6, 2.35, front + 0.35], rot: [0.25, 0, 0] });
    for (const x of [mx + 1.2, mx + 3.2]) b.window(0.8, 0.9, { at: [x, 1.2, front], facing: '+z', frame: P.oak, bars: [3, 3] });
    for (const x of [mx - 2.4, mx + 0.4, mx + 2.8]) b.window(0.7, 0.8, { at: [x, sH + 0.9, front + 0.1], facing: '+z', frame: P.oak, bars: [3, 3] });
    // the east gable: the loading door for sacks, under a hoist beam
    b.panel(1.2, 1.8, P.oakDark, { at: [mx + W / 2 + 0.1, sH + 0.4, mz], facing: '+x' });
    b.box(1.4, 0.25, 0.25, P.oakDark, { at: [mx + W / 2 + 0.6, eave + 1.2, mz] });
    b.window(0.7, 0.8, { at: [mx + W / 2, 1.4, mz + 2.0], facing: '+x', frame: P.oak, bars: [3, 3] });
    b.window(0.7, 0.8, { at: [mx - W / 2, 1.4, mz], facing: '-x', frame: P.oak, bars: [3, 3] });
    b.window(0.7, 0.8, { at: [mx - W / 2 - 0.1, sH + 0.9, mz], facing: '-x', frame: P.oak, bars: [3, 3] });
    // the back: the wheel in the race, its shaft into the mill
    b.panel(0.8, 0.8, P.timberBlack, { at: [mx + 1.0, 0.6, back], facing: '-z' });
    b.window(0.7, 0.8, { at: [mx - 2.6, sH + 0.9, back - 0.1], facing: '-z', frame: P.oak, bars: [3, 3] });
    waterwheel(b, { at: [mx + 1.0, WATER + 1.75, rc], r: 2.2, width: 1.1, paddles: 14, spin: b.rand(), axle: 2.8, axleDir: 1 });
    // a chimney for the miller's stove at the west end
    b.chimney(0.8, 2.2, 0.8, stone, { at: [mx - W / 2 + 0.9, eave + 1.6, mz - 1.2] });

    // ---- the sawmill: an open shed over the saw, its own small wheel in the race
    const sx = -10.0;
    const sz = -8.6;
    const SW = 12.0;
    const SD = 5.0;
    const SH = 3.0;
    for (const x of lin(4, sx - SW / 2 + 0.15, sx + SW / 2 - 0.15)) b.sym((s) => b.box(0.28, SH, 0.28, P.oak, { at: [x, 0, sz + s * (SD / 2 - 0.15)] }));
    b.sym((s) => b.box(SW, 0.28, 0.3, P.oak, { at: [sx, SH - 0.28, sz + s * (SD / 2 - 0.15)] }));
    b.gable(SW, SD, rise(SD, 45), shake, { at: [sx, SH, sz], overhang: 0.45, thick: 0.12 });
    b.box(SW, 1.1, 0.12, tint(P.oak, 0.1), { at: [sx, 0, sz - SD / 2 + 0.1] }); // boarded on the river side, low
    // the carriage running the length of the shed, with a log on it
    b.box(SW - 1, 0.3, 1.0, P.oak, { at: [sx, 0.7, sz], jitter: false });
    for (const x of lin(6, sx - SW / 2 + 1, sx + SW / 2 - 1)) b.box(0.25, 0.7, 1.4, P.oakDark, { at: [x, 0, sz] });
    b.loose(() => {
      b.log(0.42, 7.0, P.bark, { at: [sx - 2.0, 1.0, sz], segs: 8 });
    });
    // the sash: two guide posts, the frame and its single blade, the crank below
    b.sym((s) => b.box(0.3, SH, 0.3, P.oakDark, { at: [sx + 1.6, 0, sz + s * 0.85] }));
    b.box(0.2, 1.8, 1.4, P.oak, { at: [sx + 1.6, 1.0, sz], jitter: false });
    b.box(0.22, 1.5, 0.9, P.timberBlack, { at: [sx + 1.6, 1.15, sz], jitter: false });
    b.box(0.03, 1.6, 0.18, P.steel, { at: [sx + 1.6, 1.1, sz], jitter: false });
    b.log(0.12, 3.4, P.oakDark, { at: [sx + 1.6, 0.2, sz - 1.9], axis: 'z', segs: 6 });
    waterwheel(b, { at: [sx + 1.6, WATER + 1.55, rc], r: 1.9, width: 0.9, paddles: 12, spin: b.rand(), axle: 2.2, axleDir: 1 });
    // boards sawn and stacked to season, logs waiting
    b.loose(() => {
      for (let i = 0; i < 6; i++) b.box(4.2, 0.08, 1.4, tint(P.pine, -0.05 + (i % 2) * 0.04), { at: [sx - 1.0, 0.25 + i * 0.12, sz + 4.6], jitter: false });
      for (const x of [sx - 2.6, sx + 0.6]) b.box(0.15, 0.25, 1.6, P.oakDark, { at: [x, 0, sz + 4.6] });
      for (let i = 0; i < 5; i++) b.log(0.38, 5.5, tint(P.bark, b.range(-0.04, 0.04)), { at: [sx - 4.0 + (i % 3) * 0.1, Math.floor(i / 3) * 0.66, sz + 7.4 + (i % 3) * 0.78 - (i > 2 ? 0.4 : 0)], segs: 7 });
    });

    // ---- the yard: a cart with sacks of grain, a rail fence along the road
    b.loose(() => {
      b.group({ at: [8.5, 0, 2.5], rotY: 0.2 }, () => {
        b.box(1.6, 0.2, 3.2, P.oak, { at: [0, 0.75, 0] });
        b.sym((s) => b.box(0.08, 0.5, 3.2, P.oak, { at: [s * 0.78, 0.95, 0] }));
        b.sym((s) => b.log(0.6, 0.1, P.oakDark, { at: [s * 0.9, 0, 0.2], axis: 'x', segs: 10 }));
        b.beam([0, 0.8, 1.6], [0, 0.6, 3.6], 0.12, 0.12, P.oak);
        for (const [x, z] of [
          [-0.4, -0.8],
          [0.4, -0.6],
          [-0.3, 0.3],
          [0.35, 0.6],
        ]) b.blob(0.36, P.cream, { at: [x, 1.25, z], stretch: [1, 0.8, 1.2], detail: 0 });
      });
    });
    railFence(b, -19.5, -4, 12.4);
    railFence(b, 2, 19.5, 12.4);
    b.tree(10, { at: [16.5, 0, -6.0], kind: 'round' });
    b.tree(8, { at: [-17.0, 0, 6.0], kind: 'round' });

    b.collider(W, D, { at: [mx, 0, mz] });
    b.collider(SW, SD, { at: [sx, 0, sz] });
  },
};
