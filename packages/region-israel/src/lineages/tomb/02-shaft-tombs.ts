import { P, goat, tent, tint, type BuildingDef } from '@ah/kit';
import { Bag, apron, boxes, dug, hash, lamp, mound, ovalLine, pots, rectLine, scrub, stones, type V2 } from './shared';

/* Six shafts 2 m deep in bare rock, with the bottom of the open chamber at -2.2. All of it is dug in one cut under one skin of rock. */
const Y = 0.12, DEEP = 2.0;
interface Shaft { x: number; z: number; round?: boolean; full?: boolean; door: '-z' | '+x' | '-x' }
const SHAFTS: Shaft[] = [
  { x: -4.6, z: -1.6, door: '-z' }, // the one that is shown open
  { x: -0.6, z: -5.2, round: true, door: '-x' },
  { x: 0.9, z: -0.8, door: '+x' },
  { x: 4.0, z: -4.6, door: '-z' },
  { x: 6.6, z: -1.4, round: true, door: '-z' },
  { x: -1.9, z: 2.2, round: true, full: true, door: '-z' },
];

export const shaftTombs: BuildingDef = {
  id: 'shaft-tombs',
  name: 'Shaft tombs',
  style: 'Intermediate Bronze Age, rock-cut',
  date: 'about 2400 to 2000 BC',
  summary:
    'For some four centuries nobody lived in a town here. People moved with their flocks or settled in small villages, and it is mostly by their cemeteries that they are known. ' +
    'Each tomb is a shaft cut straight down through the hard crust, with a small room hollowed out of the softer chalk at the bottom and a slab to close it. As a rule it was made for one person, where the towns before and after buried whole families together. ' +
    'Often only a bundle of bones was laid there, brought from wherever the person had died: a sign that one particular place mattered, even to people on the move.',
  materials: ['living chalk and its hard crust (nari)', 'stone slabs', 'clay pots', 'goat hair and poles for the tent'],
  modelledOn:
    'Large cemeteries of the kind were dug at Jericho by Kathleen Kenyon in the 1950s and at Jebel Qa’aqir, in the foothills west of Hebron, by William Dever in the years around 1970. Others lie along the edge of the hills near this town. The arrangement here is invented, and the shafts are drawn a little shallower than many real ones.',
  revisions: [
    { year: -1990, note: 'The herders have gone. By about 2000 BC towns were growing again on the plain, and the dead were buried in other ways: the shafts lie open or filled on the bare rock.' },
  ],
  lookFor: [
    { label: 'Shaft', note: 'About 1.2 m across, square or round, and just wide enough to work in with a pick. The marks of the pick are often still on the walls.', at: [4.0, 0.2, -4.0] },
    { label: 'Blocking slab', note: 'A flat stone was leaned against the little door at the bottom, and the shaft was then filled up.', at: [0.9, -1.2, -0.7] },
    { label: 'Side chamber', note: 'A low room about 2 m square, opened here from above. Grave goods are few: two jars, a cup, now and then a copper dagger.', at: [-4.6, -1.4, -4.1] },
    { label: 'Lamp with four spouts', note: 'A square clay dish pinched into a spout at each corner, set in a niche in the wall. The shape is typical of these centuries.', at: [-5.55, -1.0, -3.6] },
    { label: 'Goat-hair tent', note: 'Tents leave almost nothing to find. This one follows those of herding families in recent times, and is a guess. It stands only while the cemetery is in use.', at: [5.4, 1.9, 8.4] },
  ],
  build(b) {
    const cut = b.cutaway, left = b.since(-1990), rock = P.nariChalk, chalk = P.chalkCut;
    dug(b, [-6.2, 7.3, -6.2, 0], DEEP + 0.1);
    // the filled shaft is only a hollow in the crust
    const W = new Bag(), F = new Bag(), D = new Bag(), holes: V2[][] = [];
    for (const s of SHAFTS) {
      const line = s.round ? ovalLine(s.x, s.z, 0.62, 0.62, 12) : rectLine([s.x - 0.6, s.x + 0.6, s.z - 0.6, s.z + 0.6]);
      if (s.full) {
        stones(b, Array.from({ length: 9 }, (_, i): [number, number, number, number] => [s.x - 0.4 + (i % 3) * 0.4, s.z - 0.4 + Math.floor(i / 3) * 0.4, 0.42, 0.06 + 0.06 * hash(i, 4)]), P.fieldStone);
        continue;
      }
      if (cut && s === SHAFTS[0]) {
        // shaft, doorway and chamber as one hollow
        const c: V2[] = [[s.x - 0.6, s.z + 0.6], [s.x + 0.6, s.z + 0.6], [s.x + 0.6, s.z - 0.6], [s.x + 0.32, s.z - 0.6], [s.x + 0.32, s.z - 1.05], [s.x + 1.05, s.z - 1.15], [s.x + 1.12, s.z - 3.1], [s.x - 1.08, s.z - 3.15], [s.x - 1.1, s.z - 1.1], [s.x - 0.32, s.z - 1.05], [s.x - 0.32, s.z - 0.6], [s.x - 0.6, s.z - 0.6]];
        holes.push(c);
        W.walls(c, -DEEP - 0.1, Y);
        F.sheet(c, -DEEP - 0.1);
        continue;
      }
      holes.push(line);
      W.walls(line, -DEEP, Y);
      F.sheet(line, -DEEP);
      // the door at the foot and the slab that shuts it
      const a = s.door === '-z' ? Math.PI : s.door === '+x' ? Math.PI / 2 : -Math.PI / 2;
      D.box([s.x + Math.sin(a) * 0.5, -DEEP, s.z + Math.cos(a) * 0.5, 0.72, 0.85, 0.14], a);
    }
    W.put(b, tint(chalk, -0.05), { jitter: false });
    F.put(b, tint(P.rendzinaSoil, -0.02), { jitter: false });
    D.put(b, P.mizziLimestone);
    // (the ground is hollowed to about 2 m outside the shafts, and slopes for 2 m more: the rock covers all of that)
    apron(b, [-10.4, 11.4, -10, 4.3], holes, { lift: Y, seed: 8 });

    if (cut) {
      const s = SHAFTS[0], y = -DEEP - 0.1;
      pots(b, [['jar', 0.75, [s.x + 0.72, y, s.z - 2.75]], ['jar', 0.62, [s.x + 0.2, y, s.z - 2.8]], ['bowl', 0.8, [s.x - 0.25, y, s.z - 2.7]]], tint(P.terracotta, 0.06));
      // a niche for the lamp, a mat where the dead lay, the slab pulled aside
      b.box(0.1, 0.4, 0.42, tint(chalk, -0.22), { at: [s.x - 1.06, y + 0.72, s.z - 2.0], jitter: false });
      b.box(0.2, 0.06, 0.46, tint(chalk, -0.02), { at: [s.x - 0.99, y + 0.68, s.z - 2.0], jitter: false });
      lamp(b, [s.x - 0.97, y + 0.74, s.z - 2.0], 1.2, 4);
      b.box(0.8, 0.03, 1.3, P.reedMat, { at: [s.x + 0.1, y, s.z - 1.85], rotY: 0.12 });
      b.box(0.72, 0.85, 0.12, P.mizziLimestone, { at: [s.x + 0.42, -DEEP - 0.1, s.z + 0.05], rotY: 1.45 });
    } else {
      b.box(0.72, 0.85, 0.14, P.mizziLimestone, { at: [SHAFTS[0].x, -DEEP, SHAFTS[0].z - 0.5] });
    }

    // ---- low ledges of rock behind, spoil beside the shafts, slabs waiting
    mound(b, { hw: 8.4, zf: -8.6, zb: -12.6, yc: 0.4, H: 1.15, must: [-1, 2], seed: 12 }, false);
    const S = new Bag();
    for (const [x, z, r] of [[2.7, 0.9, 1.0], [-2.6, -3.4, 0.85], [6.0, -6.6, 0.9], [-7.2, -0.4, 0.9]]) S.turn([[r, 0.06], [r * 0.62, r * 0.32], [0, r * 0.46]], 8, [x, 0, z]);
    S.put(b, tint(chalk, -0.02));
    boxes(b, [[2.3, Y, -3.1, 1.3, 0.16, 1.1], [7.9, Y, -3.2, 1.2, 0.15, 1.2]], P.mizziLimestone);
    // ---- the people who come here with their flock
    if (!left) {
      tent(b, [5.2, 0, 8.4], 0.12, { w: 7, d: 3.2, h: 1.9 });
      b.cyl(0.42, 0.08, 0x57504a, { at: [0.2, 0, 8.4], segs: 8 });
      stones(b, [[0.2, 8.9, 0.24], [0.65, 8.5, 0.24], [0.5, 8.0, 0.24], [-0.1, 7.95, 0.24], [-0.28, 8.4, 0.24]], P.fieldStone);
      b.cone(0.13, 0.3, P.windowLit, { at: [0.2, 0.08, 8.4], segs: 5, jitter: false });
      b.light([0.2, 0, 8.4], 4, 0xff9a48);
      goat(b, [-4.6, 0, 7.6], 1.1);
      goat(b, [-6.4, 0, 8.9], 2.6, { grazing: true });
      goat(b, [-7.6, 0, 6.6], -0.4, { grazing: true });
      goat(b, [-3.2, 0, 9.8], 0.2);
    }
    scrub(b, [[-9.6, 4.8, 0.55], [-10.6, -3.6, 0.5], [10.4, 3.6, 0.5], [10.6, -6.8, 0.6], [-8.8, 10.4, 0.45], [2.0, 5.4, 0.4], [-10.2, 1.2, 0.4]]);
    stones(b, [[9.6, 1.6, 0.8], [-9.6, -6.6, 0.9], [-5.6, 4.6, 0.6], [10.6, -1.8, 0.6]], tint(rock, -0.03));
    b.collider(16, 3, { at: [0, 0, -10] });
    if (!left) b.collider(6.6, 2.6, { at: [5.2, 0, 8.2], rotY: 0.12 });
  },
};
