import { P, oliveTree, tint, type BuildingDef } from '@ah/kit';
import { SLICE, Bag, apron, boxes, court, doorWall, dug, hash, lamp, mound, pots, rectLine, scrub, stones, type Bx, type Rect } from './shared';

/* Forecourt 1.2 m deep (z = 1 to 4.6), low door in a double frame, chamber 3.4 m square with its floor at -1.9. Sliced at 0.14. */
const ZC = 1.0, YC = 0.14, CT = 1.2, FL = -1.9, BT = -1.05;
const ROOM: Rect = [-1.7, 1.7, -3.2, 0.2], PITR: Rect = [0.85, 1.65, -0.95, 0.05];

export const benchTomb: BuildingDef = {
  id: 'bench-tomb',
  name: 'Judahite bench tomb',
  style: 'Iron Age II, rock-cut',
  date: 'about 800 to 586 BC',
  summary:
    'A tomb of the kingdom of Judah, cut square like the room of a house. The dead were laid on benches along three walls with a lamp, a jug and a bowl or two. When a bench was needed again the bones were gathered into a pit in the corner, on top of those of earlier generations. ' +
    'The Bible’s phrase that a man was “gathered to his fathers” may come from this custom. ' +
    'Only families with means could pay for a tomb in the rock. Most people were buried in the earth, and their graves are rarely found.',
  materials: ['living chalk, dressed smooth', 'stone slab for the door', 'clay lamps, jugs and bowls'],
  modelledOn:
    'Bench tombs at Beth Shemesh and Khirbet el-Qom, and those of Ketef Hinnom at Jerusalem, where Gabriel Barkay in 1979 found the bone store of one chamber unrobbed. It held the remains of at least 95 people, more than a thousand objects and two small silver scrolls with words close to the priestly blessing of the Book of Numbers.',
  lookFor: [
    { label: 'Forecourt', note: 'A square court cut into the slope, where the family could stand together.', at: [-1.2, -0.7, 3.2] },
    { label: 'Low door', note: 'About 70 by 90 cm, set in a recessed frame. Everyone had to stoop to go in; a slab closed it.', at: [0, -0.6, 1.1] },
    { label: 'Benches', note: 'Waist high, on three sides, with a passage between: room for three or four of the dead at a time.', at: [-1.3, -0.9, -1.6] },
    { label: 'Headrests', note: 'Raised horseshoes of rock to hold the head. Some tombs have them, most do not.', at: [-1.25, -0.9, -2.0] },
    { label: 'Bone pit', note: 'The hollow in the corner where older bones and their pots were put together. It is shown empty.', at: [1.25, -1.8, -0.4] },
  ],
  build(b) {
    const cut = b.cutaway, rock = P.nariChalk, chalk = P.chalkCut;
    dug(b, [-1.8, 1.8, -3.3, 4.0], 2.6, 0.8);
    const top = mound(b, { hw: 8.6, zf: ZC, zb: -8.6, yc: YC, H: 1.9, must: [-1.8, 1.8], seed: 33 }, cut);
    court(b, [-1.8, 1.8, ZC, 4.6], CT, chalk, { sw: 1.5, n: 5 });
    // the recessed frame, then the door itself
    const T = new Bag(), L = new Bag();
    doorWall(T, L, -1.8, 1.8, -CT, 0.05, ZC, 0.14, [-0.72, 0.72, -CT, -0.02], false);
    doorWall(T, L, -0.72, 0.72, -CT, 0.05, ZC - 0.14, 0.12, [-0.54, 0.54, -CT, -0.14], false);
    doorWall(T, L, -0.54, 0.54, -CT, 0.05, ZC - 0.26, 0.54, [-0.35, 0.35, -CT, -0.3], false);
    T.put(b, tint(chalk, 0.0), { jitter: false });
    L.put(b, tint(chalk, -0.1), { jitter: false });
    apron(b, [-5.2, 5.2, ZC - 0.8, 6.0], [[[-1.8, 4.6], [1.8, 4.6], [1.8, ZC], [1.79, ZC - 0.3], [-1.79, ZC - 0.3], [-1.8, ZC]]], { seed: 24, lift: 0.1 });

    if (cut) {
      // the door slab, set aside
      b.box(0.8, 1.0, 0.14, P.mizziLimestone, { at: [1.28, -CT, ZC + 0.14], rotY: 0.06 });
      const S = new Bag(), W = new Bag(), F = new Bag(), R = rectLine(ROOM), Q = rectLine(PITR);
      S.sheet(top, YC, [R]);
      S.put(b, SLICE, { jitter: false });
      W.walls(R, FL, YC, [0]);
      const Li = new Bag();
      doorWall(W, Li, ROOM[0], ROOM[1], FL, YC, ROOM[3], 0.01, [-0.35, 0.35, -CT, -0.3], false);
      W.walls(Q, -2.6, FL);
      W.put(b, tint(chalk, -0.06), { jitter: false });
      F.sheet(R, FL, [Q]);
      F.put(b, tint(chalk, -0.12), { jitter: false });
      const G = new Bag();
      G.sheet(Q, -2.6);
      G.put(b, tint(P.rendzinaSoil, 0.02), { jitter: false });
      const h = BT - FL;
      boxes(b, [[-1.28, FL, -1.5, 0.84, h, 3.4], [0, FL, -2.78, 1.72, h, 0.84], [1.28, FL, -2.08, 0.84, h, 2.24], [0, FL, 0.0, 0.7, 0.35, 0.4]], tint(chalk, 0.0), { jitter: false });
      // horseshoe headrests: a low pad with a gap for the neck
      const hr: Bx[] = [];
      for (const [x, z, a] of [[-1.28, -1.95, 0], [-1.28, -0.2, 0], [0.45, -2.78, 1], [1.28, -1.75, 0]]) {
        const p: Bx[] = [[0, BT, -0.13, 0.62, 0.12, 0.16], [-0.23, BT, 0.06, 0.16, 0.12, 0.26], [0.23, BT, 0.06, 0.16, 0.12, 0.26]];
        for (const [u, y, v, w, k, d] of p) hr.push(a ? [x - v, y, z + u, d, k, w] : [x + u, y, z + v, w, k, d]);
      }
      boxes(b, hr, tint(chalk, 0.04), { jitter: false });
      pots(b, [['jug', 1.1, [-1.5, BT, -2.9]], ['bowl', 0.9, [-1.1, BT, -2.95]], ['jug', 1.0, [1.5, BT, -2.95]], ['bowl', 0.9, [1.1, BT, -2.95]], ['jug', 1.0, [-1.5, BT, -0.85]], ['jar', 0.75, [-0.55, FL, -0.15]], ['bowl', 0.8, [1.05, -2.6, -0.7]], ['jug', 0.9, [1.4, -2.6, -0.65]], ['bowl', 0.8, [1.35, -2.6, -0.2]]], tint(P.terracotta, 0.03));
      pots(b, [['flask', 1.1, [0.1, BT, -3.05]], ['flask', 1, [1.55, BT, -1.2]]], P.marble);
      lamp(b, [-0.35, BT, -2.75], 2.0);
      lamp(b, [1.5, BT, -2.4], 1.4);
    } else {
      b.box(0.74, 0.94, 0.12, P.mizziLimestone, { at: [0, -CT, ZC - 0.3] });
      scrub(b, [[-3, -2.4, 0.5, 1.75], [3.0, -1.8, 0.5, 1.7], [0.4, -5, 0.55, 1.85], [-5, -4.2, 0.45, 1.4], [5.0, -4.6, 0.5, 1.3]]);
      stones(b, [[1.2, -2.4, 0.7, 1.8]], tint(rock, -0.04));
    }

    // ---- a terraced slope of the farm the family owned: a dry wall, olives
    const w: [number, number, number, number][] = [];
    for (let i = 0; i < 26; i++) w.push([4.6 + (i % 13) * 0.46, 6.9 + hash(i, 2) * 0.12, 0.52, i < 13 ? 0 : 0.28]);
    for (let i = 0; i < 24; i++) w.push([-10.4 + (i % 12) * 0.46, 6.7 + hash(i, 3) * 0.12, 0.52, i < 12 ? 0 : 0.28]);
    stones(b, w, P.fieldStone);
    oliveTree(b, 4.8, [9.0, 0, 9.3], { seed: 3 });
    oliveTree(b, 4.2, [-7.8, 0, 9.2], { seed: 9 });
    oliveTree(b, 4.2, [-9.6, 0, 1.6], { seed: 5 });
    scrub(b, [[-7.6, 3.6, 0.5], [9.4, 1.4, 0.5], [6.6, 4.8, 0.4], [-9.4, -6.6, 0.5], [9.8, -5.4, 0.5]]);
    b.collider(15, 9.2, { at: [0, 0, -3.8] });
    b.collider(6, 0.7, { at: [7.4, 0, 6.9] });
    b.collider(5.6, 0.7, { at: [-7.8, 0, 6.7] });
  },
};
