import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { FL, Q, bell, domed, drumFoot, pane, type Face } from './shared';

const WALL = mix(P.rubble, P.fieldStone, 0.3), BLOCK = mix(P.porosStone, P.citadelStone, 0.35);

/** Reused blocks below, rubble with some brick above. */
const face: Face = (b, w, h, at, facing, o) => {
  b.ashlar(w, h, 0.65, BLOCK, {
    at, facing, only: ['+z'], manner: 'rubble', course: 0.34, stones: o.stones, seed: o.seed, ...Q,
    upper: o.upper ? { from: 0, color: WALL } : o.low ? undefined : { from: 1.3, color: WALL },
    openings: (o.openings ?? []).map((q) => ({ x: q.x, sill: q.sill, w: q.lights && q.lights > 1 ? 0.55 : q.w, h: q.h, color: q.color, through: q.through, shape: 'round' as const, surround: P.brickOrange })),
  });
  // two or three courses of brick, the way rubble was levelled
  if (!o.low) for (const y of o.upper ? [0.06] : [1.32, h - 0.3]) b.group({ at, rotY: facing }, () => {
    // the courses stop at a doorway and at windows
    const cuts = (o.openings ?? []).filter((q) => (q.sill ?? 0) < y + 0.11 && (q.sill ?? 0) + q.h > y).map((q) => [(q.x ?? 0) - q.w / 2 - 0.1, (q.x ?? 0) + q.w / 2 + 0.1]).sort((p, q) => p[0] - q[0]);
    let x = -w / 2 + 0.01;
    for (const [p, q] of [...cuts, [w / 2 - 0.01, 0]]) { if (p > x) b.box(p - x, 0.11, 0.03, tint(P.brickOrange, -0.03), { at: [(p + x) / 2, y, 0.33], ...Q }); x = q; }
  });
  if (o.gable) b.group({ at, rotY: facing }, () => b.extrude([[-w / 2, h], [w / 2, h], [0, h + o.gable!]], 0.65, tint(WALL, 0.02), { ...Q }));
};

const X = 4.35, D = { z0: -5, zn: 2.3, z1: 5.4, zc: -1.1, a: 1.5, r: 1.6, dh: 1.75, hL: 3.9, hA: 6.05, g: 0.95 };
const spolia = [P.marble, mix(P.marble, P.marbleGreen, 0.5), P.porosStone, mix(P.marble, P.slate, 0.35)];

export const crossInSquare: BuildingDef = {
  id: 'cross-in-square',
  name: 'Domed church of the market place',
  style: 'Middle Byzantine',
  date: 'about AD 1000',
  summary:
    'A small church among the workshops that filled the old Roman forum. Four columns taken from older buildings carry a dome 3 metres across. Four short arms with gables lean against it, and low corner rooms make up the square. ' +
    'Robert Scranton published the churches in and round the forum in 1957. They were known from footings and floors, and he found no evidence that any of them had a dome. The plan with four columns, the dome and all the upper parts are borrowed here from standing churches of the Argolid.',
  materials: ['reused limestone and marble blocks', 'rubble with brick', 'reused columns', 'clay tiles'],
  modelledOn:
    'No single church. The footings in the forum of Corinth show small halls with two aisles and apses. One church there has a second phase of the 11th or 12th century, and Saint John the Theologian belongs after the middle of the 12th by its coins.',
  influences: ['constantinople-dome'],
  revisions: [
    { year: 1700, note: 'Venice held the town from 1687 to 1715. A small arch with a bell is shown over the west door. It is assumed, not recorded.' },
    { year: 1715, note: 'The Ottomans took the town back in 1715. The bell is shown taken down and the arch left empty.' },
    { year: 1830, note: 'A bell hangs in the arch again in the new Greek state.' },
  ],
  lookFor: [
    { label: 'Dome on a drum', note: 'Eight sides, a narrow window in each, and tiles laid straight on the curve. It is borrowed: none is proved for the churches of the forum.', at: [0, 9.1, -1.1] },
    { label: 'Four columns', note: 'No two match. They stand for shafts picked out of Roman ruins and cut to one height.', at: [1.5, 1.9, 0.4] },
    { label: 'Reused blocks', note: 'The lowest part of the wall is squared stone from older buildings. The rubble above is levelled with courses of brick.', at: [-2.8, 0.8, 5.4] },
    { label: 'Porch room', note: 'The narthex, a room across the west end. People gathered here before entering, and some were buried here.', at: [2.6, 1.2, 3.8] },
  ],
  build(b) {
    domed(b, {
      X, ...D, R: [1.35, 0.8], hR: 3.7, steps: 1, stepColor: BLOCK, face,
      inner: mix(P.limewashOld, P.stucco, 0.4), outer: WALL, paint: true, lights: 1,
      column: (x, z, h, i) => {
        const k = (i + 2) / 2 + (x > 0 ? 1 : 0), base = [0.25, 0, 0.42, 0.12][k % 4];
        if (base) b.box(0.78, base, 0.78, BLOCK, { at: [x, FL, z], ...Q });
        b.orderColumn(0.23, h - base, spolia[k % 4], { at: [x, FL + base, z], order: k % 2 ? 'corinthian' : 'ionic', detail: 'low', flutes: false, ...Q });
      },
      door: { w: 1.15, h: 2.35, color: tint(P.oak, -0.1), frame: P.marble },
      apseWindow: (at, f, w, main) => pane(b, main ? 0.4 : 0.26, main ? 1.2 : 0.8, P.windowDark, [at[0], 1.7, at[2] - 0.36], f),
      drum: () => { b.tileDome(D.r, D.dh, mix(WALL, P.brickOrange, 0.35), { at: [0, drumFoot(D), D.zc], column: false, eaves: 'flat', window: { w: 0.38, h: 1.1 }, finial: 'cross', finialColor: P.iron, ...Q }); },
    });
    b.light([0, 0, D.z1 + 0.9], 2.2, 0xffc890);
    // the bell arch, over the door
    if (b.since(1700)) {
      const y = D.hL + 0.15, c = tint(WALL, 0.04);
      for (const s of [1, -1]) b.box(0.32, 1.15, 0.42, c, { at: [s * 0.5, y, D.z1 - 0.3], ...Q });
      b.extrude([[-0.66, 0], [-0.34, 0], [-0.24, 0.22], [0, 0.32], [0.24, 0.22], [0.34, 0], [0.66, 0], [0, 0.8]], 0.42, c, { at: [0, y + 1.15, D.z1 - 0.3], ...Q });
      if (!b.since(1715) || b.since(1830)) bell(b, 0.24, [0, y + 0.72, D.z1 - 0.3]);
    }
  },
};
