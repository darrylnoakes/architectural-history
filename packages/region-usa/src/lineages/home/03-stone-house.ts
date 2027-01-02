import { P, tint, type BuildingDef } from '@ah/kit';
import { shadeTree } from '../../thin';
import { garden, pave, picket, pitched, sash } from './shared';

export const stoneHouse: BuildingDef = {
  id: 'stone-house',
  name: 'Pennsylvania stone house',
  style: 'Pennsylvania Georgian',
  date: 'c. 1768',
  summary:
    'Once the farm or the trade paid, the log house gave way to stone, and the fieldstone of the valley made Pennsylvania a country of stone houses where New England built in wood. ' +
    'The front is two full storeys and nearly symmetrical, after the Georgian fashion of Philadelphia, with sash windows of many small panes, chimneys in the gable ends and panelled shutters. ' +
    'Running across the front between the storeys is a pent eave, a strip of roof that throws rain off the wall and shelters the door: a habit of the Welsh, English and German builders of the Philadelphia countryside, rarely seen outside the Delaware Valley.',
  materials: ['fieldstone laid in lime mortar', 'oak frame and floors', 'white pine sashes', 'riven shingles'],
  modelledOn:
    'The stone houses of Germantown and the Philadelphia countryside, such as Grumblethorpe, built for the merchant John Wister in 1744 of local stone. The model is a generic, smaller house of the kind, not a copy of any one.',
  influences: ['georgian-pattern-books', 'pennsylvania-germans'],
  lookFor: [
    { label: 'Pent eave', note: 'A narrow roof across the front between the storeys, which keeps the rain off the wall and the doorway.', at: [2.6, 3.6, 2.6] },
    { label: 'Door hood', note: 'Over the door the pent rises into a little pediment, the one piece of show on the front.', at: [0, 4.0, 2.75] },
    { label: 'Twelve-over-twelve sash', note: 'Each sliding sash holds twelve small panes, because crown glass could only be cut into small sheets; above, nine over six.', at: [-2.6, 2.0, 2.1] },
    { label: 'Gable-end chimneys', note: 'A fireplace in each end wall, with the stacks built into the stone gables.', at: [-4.2, 9.6, -1.6] },
    { label: 'Cellar door', note: 'Sloping wooden doors over the steps down to the cellar, where apples, cider and potatoes kept cool.', at: [5.0, 0.6, 0.4] },
  ],
  build(b) {
    const stone = tint(b.pick([P.fieldstone, P.fieldstoneWarm, tint(P.fieldstone, 0.04)]), b.range(-0.03, 0.03));
    const dressed = tint(stone, 0.1);
    const shingle = tint(b.pick([P.cedarShake, tint(P.cedarShake, -0.06)]), b.range(-0.04, 0));
    const trim = b.pick([P.white, P.cream, tint(P.cream, -0.04)]);
    const shut = b.pick([tint(P.barnRed, -0.05), P.shutterGreen, tint(P.doorBlue, 0.04), P.shutterGreen]);
    const door = b.pick([P.doorGreen, tint(P.barnRed, -0.08), P.oak, P.doorBlue]);

    const W = 9.0;
    const D = 7.2;
    const zf = 2.0;
    const zb = zf - D;
    const zc = (zf + zb) / 2;
    const fl = 0.4; // floor level over the cellar
    const f2 = 3.3;
    const eaves = 6.0;

    // the yard
    b.box(15.6, 0.02, 19.6, P.grass, { at: [0, 0, 0], jitter: false });
    pave(b, 1.3, 7.4, P.gravel, [0, 0, 5.85]);

    // walls of fieldstone, with larger dressed stones at the corners
    b.box(W, eaves, D, stone, { at: [0, 0, zc] });
    for (const s of [1, -1]) {
      for (const z of [zf, zb]) {
        for (let i = 0; i < 8; i++) {
          const long = i % 2 === 0;
          const y = 0.1 + i * 0.73;
          b.box(long ? 0.7 : 0.4, 0.62, 0.06, dressed, { at: [s * (W / 2 - (long ? 0.35 : 0.2)), y, z + (z > 0 ? 0.02 : -0.02)], jitter: false });
          b.box(0.06, 0.62, long ? 0.4 : 0.7, dressed, { at: [s * (W / 2 + 0.02), y, z + (z > 0 ? -1 : 1) * (long ? 0.2 : 0.35)], jitter: false });
        }
      }
    }
    // a scatter of larger stones in the walls
    for (let i = 0; i < 14; i++) {
      const x = b.range(-W / 2 + 0.8, W / 2 - 0.8);
      const y = b.range(0.3, eaves - 0.4);
      b.panel(b.range(0.35, 0.6), b.range(0.2, 0.32), tint(stone, b.range(-0.07, 0.06)), { at: [x, y, i % 2 ? zf : zb], facing: i % 2 ? '+z' : '-z', depth: 0.02 });
    }
    for (let i = 0; i < 6; i++) {
      const z = b.range(zb + 0.8, zf - 0.8);
      const y = b.range(0.3, eaves - 0.4);
      b.panel(b.range(0.35, 0.6), b.range(0.2, 0.32), tint(stone, b.range(-0.07, 0.06)), { at: [i % 2 ? W / 2 : -W / 2, y, z], facing: i % 2 ? '+x' : '-x', depth: 0.02 });
    }
    // a plain boxed cornice
    b.box(W + 0.2, 0.22, 0.3, trim, { at: [0, eaves - 0.2, zf + 0.1] });
    b.box(W + 0.2, 0.22, 0.3, trim, { at: [0, eaves - 0.2, zb - 0.1] });

    // roof, ridge along the front, the gables of stone; a chimney in each gable end
    const rise = 3.1;
    pitched(b, W, D, rise, shingle, { at: [0, eaves, zc], overhang: 0.35, ends: 0.15, wall: stone, thick: 0.12, ridgeCap: tint(shingle, -0.1), courses: 8 });
    for (const s of [1, -1]) {
      b.chimney(1.2, rise + 1.0, 0.8, stone, { at: [s * (W / 2 - 0.6), eaves + 0.4, zc] });
      b.window(0.55, 0.6, { at: [s * (W / 2 + 0.01), eaves + 0.8, zc - 1.3], facing: s > 0 ? '+x' : '-x', frame: trim, bars: [2, 2] });
    }

    // front: three bays, door in the middle up two stone steps
    const bays = [-2.6, 0, 2.6];
    const low = { frame: trim, shutters: 'panel' as const, shutterColor: shut, sill: dressed, lintel: dressed };
    for (const x of bays) sash(b, 0.95, 1.5, [x, f2 + 0.6, zf], '+z', '9/6', low);
    for (const x of [bays[0], bays[2]]) sash(b, 1.0, 1.9, [x, fl + 0.55, zf], '+z', '12/12', low);
    b.stairs(1.6, fl, 0.7, 2, dressed, { at: [0, 0, zf + 0.35] });
    b.panel(1.25, 2.75, trim, { at: [0, fl, zf], facing: '+z', depth: 0.05 });
    b.panel(1.0, 2.05, door, { at: [0, fl, zf], facing: '+z', depth: 0.08 });
    for (const y of [0.2, 1.1]) b.sym((s) => b.panel(0.36, 0.75, tint(door, 0.06), { at: [s * 0.22, fl + y, zf], facing: '+z', depth: 0.1 }));
    b.window(1.0, 0.45, { at: [0, fl + 2.15, zf], facing: '+z', frame: trim, bars: [4, 1], border: 0.05 });

    // the pent eave between the storeys, rising into a pediment over the door
    const py = 3.15;
    const pd = 0.8;
    b.shed(W + 0.3, pd, 0.4, shingle, { at: [0, py, zf + pd / 2], high: '-z' });
    b.box(W + 0.3, 0.12, 0.1, trim, { at: [0, py - 0.1, zf + pd - 0.02] });
    for (let i = 0; i < 7; i++) {
      const x = -W / 2 + 0.3 + (i * (W - 0.6)) / 6;
      if (Math.abs(x) < 0.9) continue;
      b.box(0.1, 0.22, pd - 0.05, trim, { at: [x, py - 0.2, zf + pd / 2] });
    }
    b.extrude([[-1.0, 0], [1.0, 0], [0, 0.7]], 0.12, trim, { at: [0, py + 0.05, zf + pd - 0.04] });
    pitched(b, 2.0, pd + 0.1, 0.7, shingle, { at: [0, py + 0.05, zf + pd / 2], ridge: 'z', overhang: 0.1, ends: 0.05, wall: trim, thick: 0.08 });

    // back: windows, a kitchen door under a hood on brackets
    for (const x of bays) sash(b, 0.95, 1.5, [x, f2 + 0.6, zb], '-z', '9/6', { frame: trim, sill: dressed });
    sash(b, 1.0, 1.9, [-2.6, fl + 0.55, zb], '-z', '12/12', { frame: trim, sill: dressed, shutters: 'panel', shutterColor: shut });
    sash(b, 1.0, 1.9, [2.6, fl + 0.55, zb], '-z', '12/12', { frame: trim, sill: dressed, shutters: 'panel', shutterColor: shut });
    b.panel(1.0, 2.1, door, { at: [0, fl, zb], facing: '-z', depth: 0.08 });
    b.stairs(1.3, fl, 0.6, 2, dressed, { at: [0, 0, zb - 0.3], rotY: Math.PI });
    b.shed(1.8, 0.8, 0.35, shingle, { at: [0, fl + 2.45, zb - 0.4], high: '+z' });
    b.sym((s) => b.beam([s * 0.8, fl + 1.95, zb], [s * 0.8, fl + 2.45, zb - 0.7], 0.08, 0.08, trim));
    // sides: one window each floor, toward the front
    for (const s of [1, -1]) {
      sash(b, 0.95, 1.5, [s * (W / 2), f2 + 0.6, zf - 1.8], s > 0 ? '+x' : '-x', '9/6', { frame: trim, sill: dressed });
      if (s < 0) sash(b, 1.0, 1.9, [s * (W / 2), fl + 0.55, zf - 1.8], '-x', '12/12', { frame: trim, sill: dressed, shutters: 'panel', shutterColor: shut });
    }

    // the cellar door on the side: two sloping boarded leaves on a stone curb
    const cz = 0.4;
    b.box(0.25, 0.3, 1.6, dressed, { at: [W / 2 + 1.05, 0, cz] });
    b.box(1.2, 0.3, 0.2, dressed, { at: [W / 2 + 0.6, 0, cz + 0.8] });
    b.box(1.2, 0.3, 0.2, dressed, { at: [W / 2 + 0.6, 0, cz - 0.8] });
    b.extrude([[0, 0.3], [1.15, 0.3], [0, 0.95]], 1.45, tint(door, -0.05), { at: [W / 2, 0, cz], rotY: 0 });
    b.box(0.04, 0.05, 1.4, tint(door, -0.2), { at: [W / 2 + 0.58, 0.64, cz] });

    // the kitchen garden behind, four beds in a paling fence; a picket fence to the road
    const gx = -3.4;
    const gz = -7.7;
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) garden(b, gx + dx * 1.15, gz + dz * 0.95, 1.9, 1.5, { rows: 3 });
    picket(b, gx - 2.4, gz - 2.0, gx + 2.4, gz - 2.0, 1.1, P.oakSilver, 0.34);
    picket(b, gx - 2.4, gz + 2.0, gx - 0.4, gz + 2.0, 1.1, P.oakSilver, 0.34);
    picket(b, gx + 0.6, gz + 2.0, gx + 2.4, gz + 2.0, 1.1, P.oakSilver, 0.34);
    picket(b, gx - 2.4, gz - 2.0, gx - 2.4, gz + 2.0, 1.1, P.oakSilver, 0.34);
    picket(b, gx + 2.4, gz - 2.0, gx + 2.4, gz + 2.0, 1.1, P.oakSilver, 0.34);
    picket(b, -7.4, 9.4, -0.8, 9.4, 1.1, trim, 0.28);
    picket(b, 0.8, 9.4, 7.4, 9.4, 1.1, trim, 0.28);
    shadeTree(b, b.range(7.5, 8.5), { at: [5.2, 0, -6.4], kind: 'round' });
    shadeTree(b, b.range(1.4, 1.8), { at: [-3.6, 0, 3.0], kind: 'bush', color: P.hedge });
  },
};
