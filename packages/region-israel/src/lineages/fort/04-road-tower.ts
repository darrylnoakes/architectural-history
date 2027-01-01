import { P, mix, tint, waterJars, type Builder, type BuildingDef } from '@ah/kit';
import { Bag, flame, fr, horse, merlons, ringWall, rubble, sideOf, stump, wallStair, type SideName } from './shared';

/** Half the side of the tower, its wall, the upper floor, where the upper walls begin, the roof, the top of the parapet, and its middle. */
const X = 3.5, T = 0.9, F2 = 3.5, UP = 4.6, ROOF = 6.2, TOP = 7.1, ZC = -2.4;
const SIDES4: SideName[] = ['+z', '+x', '-z', '-x'];

function build(b: Builder) {
  const wall = tint(P.mizziLimestone, -0.02), fine = P.melekeLimestone, q = { jitter: false }, open = b.since(1885), at: [number, number, number] = [0, 0, ZC], black = tint(wall, -0.5);
  b.box(17, 0.04, 3.4, mix(P.wadiGravel, P.rendzinaSoil, 0.5), { at: [0, 0, 7.1], ...q }); // the road
  b.box(9.6, 0.04, 9.4, mix(P.rendzinaSoil, P.summerGrass, 0.35), { at: [0.6, 0, 1], ...q });

  // ---- the lower part of the tower, which outlasts the rest: a vaulted room without a door, and the floor over it
  const W = new Bag();
  ringWall(W, X, X, [[0.16, 0], [0, 0.9], [0, UP], [-T, UP], [-T, F2]]);
  W.flat(-X + T, X - T, F2, -X + T, X - T);
  W.add(b, wall, { at });
  const slit = { sill: 1.9, w: 0.2, h: 0.85, color: black };
  for (const [i, s] of SIDES4.entries()) {
    const { f, yaw } = sideOf(X, X, s), p = f(0, 0.9, 0.012);
    b.ashlar(X * 2 - 1.3, UP - 0.9, 0, wall, { at: [p[0], p[1], p[2] + ZC], facing: yaw, manner: 'rubble', stones: 95, openings: s === '+z' ? [{ x: -0.2, sill: F2 - 0.9, w: 1, h: UP - F2, color: tint(wall, -0.44) }] : [{ ...slit, x: -1.4, sill: 1.2 }, { ...slit, x: 1.4, sill: 1.2 }], ...q, seed: 3 + i });
    // dressed corners
    for (const e of [-1, 1]) { const c = f(e * (X - 0.33), 0.9, 0.014); b.ashlar(0.66, UP - 0.9, 0, fine, { at: [c[0], c[1], c[2] + ZC], facing: yaw, manner: 'block', course: 0.42, stone: 0.62, stones: 12, ...q, seed: 20 + i + e }); }
  }
  // the outside stair to the door on the upper floor
  const st = new Bag();
  wallStair(st, fr([6.6, 0, ZC + X], Math.PI), 5.6, F2, 1.25, 14);
  st.box(fr([0, 0, ZC + X]), -1, 1, 0, F2, 0, 1.25);
  st.add(b, tint(fine, -0.03));
  b.ashlar(2, F2 - 0.1, 0, wall, { at: [0, 0, ZC + X + 1.262], manner: 'block', course: 0.42, stone: 0.7, stones: 24, ...q });

  if (!open) {
    // ---- whole: the upper walls, the door, the loopholes, a flat roof and its parapet
    const U = new Bag(), S = new Bag();
    ringWall(U, X, X, [[0, UP], [0, TOP], [-0.5, TOP], [-0.5, ROOF]]);
    U.add(b, wall, { at });
    S.flat(-X + 0.4, X - 0.4, ROOF, -X + 0.4, X - 0.4);
    S.add(b, P.vaultPlaster, { at });
    const M = new Bag();
    for (const s of SIDES4) merlons(M, sideOf(X, X, s).f, -X, X, TOP, { h: 0.45, step: 1.4, t: 0.5, z: -0.25 });
    M.add(b, wall, { at });
    b.lathe([[2, 0], [1.4, 0.3], [0.6, 0.48], [0, 0.5]], P.vaultPlaster, { at: [0, ROOF, ZC], segs: 9, ...q });
    for (const [i, s] of SIDES4.entries()) {
      const { f, yaw } = sideOf(X, X, s), p = f(0, UP, 0.012);
      b.ashlar(X * 2 - 1.3, TOP - UP, 0, wall, { at: [p[0], p[1], p[2] + ZC], facing: yaw, manner: 'rubble', stones: 58, openings: s === '+z' ? [{ x: 1.7, sill: 0.1, w: 0.2, h: 0.8, color: black }] : [-1.7, 0, 1.7].map((x) => ({ x, sill: 0.1, w: 0.2, h: 0.8, color: black })), ...q, seed: 13 + i });
      for (const e of [-1, 1]) { const c = f(e * (X - 0.33), UP, 0.014); b.ashlar(0.66, TOP - UP, 0, fine, { at: [c[0], c[1], c[2] + ZC], facing: yaw, manner: 'block', course: 0.42, stone: 0.62, stones: 8, ...q, seed: 30 + i + e }); }
    }
    b.box(1.5, 0.28, 0.16, fine, { at: [-0.2, F2 + 1.95, ZC + X + 0.05], ...q });
    b.box(1.02, 1.95, 0.12, P.cedarBeam, { at: [-0.2, F2, ZC + X + 0.02], ...q });
    b.beam([-X + 0.6, ROOF, ZC - X + 0.7], [-X + 0.6, ROOF + 4, ZC - X + 0.7], 0.1, 0.1, P.cedarBeam, q);
    b.box(1.3, 0.8, 0.04, P.reliefRed, { at: [-X + 1.3, ROOF + 3.15, ZC - X + 0.7], ...q });

    // ---- the horsemen's things: a brushwood shelter, a rail, two horses, water
    b.loose(() => {
      b.group({ at: [-5.9, 0, 0.6], rotY: Math.PI / 2 }, () => {
        for (const x of [-1.9, 0, 1.9]) for (const z of [-1.1, 1.1]) b.cyl(0.07, z < 0 ? 2.3 : 1.95, P.cedarBeam, { at: [x, 0, z], segs: 5 });
        b.box(4.4, 0.24, 2.8, tint(P.summerGrass, -0.1), { at: [0, 2.02, 0], rot: [0.12, 0, 0] });
        b.box(4, 1.7, 0.1, tint(P.reedMat, -0.04), { at: [0, 0, -1.15] });
        b.box(1.7, 0.4, 0.8, tint(P.summerGrass, 0.02), { at: [-0.9, 0, -0.5] });
      });
    });
    b.beam([2.2, 0.95, 5], [6.4, 0.95, 5], 0.1, 0.1, P.cedarBeam);
    for (const x of [2.3, 4.3, 6.3]) b.box(0.14, 1.05, 0.14, P.cedarBeam, { at: [x, 0, 5] });
    horse(b, [3.3, 0, 3.72], 0.05, 0x5d4030);
    horse(b, [5.3, 0, 3.7], -0.08, 0x9a8f82);
    waterJars(b, [-2.6, 0, 1.9], 0, { kind: 'zir', n: 2 });
    flame(b, [-1.1, F2 + 1.9, ZC + X + 0.3], 3.5);
  } else {
    // ---- 1885: the roof and most of the upper walls have fallen in
    const y = UP - 0.02, lo = 0.05, hi = TOP - UP;
    stump(b, -X, X, ZC - X, ZC - X + T, lo, hi, wall, { y, profile: [0.9, 0.7, 0.75, 0.4, 0.1] });
    stump(b, -X, -X + T, ZC - X + T, ZC + X, lo, hi, wall, { y, profile: [1, 0.8, 0.35, 0.2] });
    stump(b, X - T, X, ZC - X + T, ZC + X, lo, hi, wall, { y, profile: [0, 0.25, 0.1, 0] });
    b.group({ at: [0, F2, ZC] }, () => rubble(b, 0.3, 0, 2.1, 10, wall, 0.9));
    rubble(b, 4.7, -3, 1.4, 9, wall, 0.7);
    rubble(b, -2.8, 2, 1.1, 6, wall, 0.5);
    for (const [x, z, h] of [[-4.6, -4, 0.9], [-5.6, 1.6, 0.7], [5.6, 2.6, 0.8]] as const) b.tree(h, { kind: 'bush', at: [x, 0, z], color: P.bathaScrub });
  }
  b.collider(7, 7, { at });
  b.collider(7.6, 1.25, { at: [2.8, 0, ZC + X + 0.62] });
  if (!open) b.collider(2.8, 4.2, { at: [-5.9, 0, 0.6] });
}

export const roadTower: BuildingDef = {
  id: 'road-tower',
  name: 'Guard tower on the Jerusalem road',
  style: 'Ottoman, reform period',
  date: '1859 to 1860',
  summary:
    'A stone block seven metres square for a few horsemen, set where it can see the road from Jaffa to Jerusalem and, in clear weather, the next tower. Pilgrims were many, robberies were common, and the foreign consuls complained. ' +
    'Seventeen such posts were put up along the road under Surayya Pasha, the governor of Jerusalem, whose engineer, the Italian Ermete Pierotti, had charge of work on the road. The guards were irregular cavalry, some posted and some riding between. ' +
    'It is a peasant’s vaulted house made taller and harder to get into. The road itself was only a track; carriages came with the new road of 1867 to 1869.',
  materials: ['limestone rubble', 'squared corner stones', 'lime mortar and plaster', 'timber door', 'brushwood shelter'],
  lookFor: [
    { label: 'Door on the upper floor', note: 'A stair against the wall climbs to it, and whoever comes up is seen from above. The room below is a closed vault reached from inside. This is an assumption: the tower that stands at Sha’ar HaGai has an arched door at the foot.', at: [-0.2, 5, 1.3] },
    { label: 'Loopholes', note: 'Slits narrow outside and wide within, for a man with a musket. They are the only windows.', at: [3.6, 5.1, -2.4] },
    { label: 'Dressed corners', note: 'Only the corners are of squared stone. The rest is rubble as it came from the hillside.', at: [3.3, 3, 1.2] },
    { label: 'Tethering rail', note: 'The horses mattered more than the walls: patrols covered the stretches of road that could not be seen from a tower.', at: [4.3, 1.1, 5] },
  ],
  modelledOn:
    'Generic. Four of the seventeen are reported to survive, among them one at Beit Dagan and one at Sha’ar HaGai, where the road enters the hills. That one is larger than this, about 10 by 9 metres, with two storeys, a vaulted ground floor, a stone stair and a terrace with firing slits. The smaller plan, the door upstairs and the height here are assumptions.',
  revisions: [
    {
      year: 1885,
      note: 'This tower is no longer manned. The roof and the upper walls have fallen in, and the timber has been carried off. Carriages pass on the road below. The year is an assumption: a guidebook of 1894 calls the whole chain abandoned and ruined.',
    },
  ],
  build,
};
