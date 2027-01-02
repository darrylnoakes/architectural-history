import { P, cow, mix, neem, tint, type BuildingDef } from '@ah/kit';
import { BED, WATER, boat, embank, person, reeds, ripple, soup, quad, steps, through } from './shared';

export const fordAndFerry: BuildingDef = {
  id: 'ford-and-ferry',
  name: 'Ford and ferry',
  style: 'Iron Age, before bridges',
  date: 'c. 600 BC',
  summary:
    'The Yamuna is a river of two seasons. From winter to early summer it shrinks between sandbanks, and people and cattle wade over where poles mark the firm sand; in the rains it runs deep and brown, and everything must go by boat. ' +
    'Nobody here thinks of a bridge: the bed is moving sand, and a flood can rise many metres. ' +
    'So the crossing is a worn track down each bank, two plank boats, a raft and a ferryman who lives beside his work. ' +
    'No landing of this date has been found. The scene is put together from the Arthashastra, a handbook of government compiled some centuries later, which speaks of fords, ferries and a scale of charges, from boats carved at Sanchi in the first century BC, and from ways of crossing still in use in modern times.',
  materials: ['planks sewn or pegged together', 'inflated goat skins and bamboo', 'mud, reeds and thatch', 'marker poles'],
  modelledOn: 'Generic; a reconstruction, not a known site',
  lookFor: [
    { label: 'Ford', note: 'Shoals of sand lie across the bed. The line of safe footing moves with every flood and has to be found again each autumn.', at: [-5.2, -0.6, 7.0] },
    { label: 'Marker poles', note: 'Poles with a wisp of grass at the head show waders where the firm sand runs.', at: [-7.6, 0.75, -4.4] },
    { label: 'Ferry boat', note: 'Flat-bottomed and square-ended, to slide over shoals and up a muddy bank. It is pushed with a pole, not rowed.', at: [4.2, 0.0, 6.0] },
    { label: 'Raft on skins', note: 'A bamboo frame tied over goat skins blown up like bladders. It carries little, but it cannot ground on a shoal.', at: [7.0, -0.5, -16.4] },
    { label: 'Ferryman’s hut', note: 'Reeds plastered with mud under thatch, on the high bank above the flood. It is soon rebuilt if the river takes it.', at: [6.2, 2.0, -26.2] },
    { label: 'Swimming cattle', note: 'Buffaloes and cows swim beside the ford with their herdsman behind them. The later tariff charges two coins for a cow and four for a buffalo.', at: [-2.4, -0.5, -9.4] },
  ],
  build(b) {
    b.noCollide();
    const mud = mix(P.earth, P.riverSand, 0.35);
    const sand = P.riverSand;
    const wet = tint(mix(P.riverSand, P.earth, 0.3), -0.04);
    const wood = mix(P.sugiBoard, P.bark, 0.35);

    // tracks worn down both banks: one to the ford (x = -5), one to the boats (x = 4.4)
    for (const s of [-1, 1]) {
      const c = s < 0 ? mud : sand;
      for (const [x, w] of [[-5, 3.4], [4.4, 3.8]]) {
        const f = through([[18.6, WATER - 0.35], [19.6, WATER - 0.1], [23.8, 0.05], [27.4, 0.05]]);
        embank(b, { x, w, f: (z) => f(Math.abs(z)), z0: s * 18.6, z1: s * 27.2, batter: 0.8, color: tint(c, -0.05), top: c, n: 8 });
        b.beam([x, 0.03, s * 27.0], [0, 0.03, s * 28.7], w * 0.7, 0.05, c);
      }
    }
    // loose sand on the far bank, broken mud on the near one
    for (const [x, z, r] of [[-7.4, 26.6, 1.1], [0.2, 25.4, 1.3], [7.6, 26.8, 0.9], [-0.4, 28.6, 1.0]]) b.blob(r, sand, { at: [x, 0, z], stretch: [1.4, 0.18, 1.1], detail: 1 });

    // the ford: long shoals, some just dry, the rest showing as pale shallows
    const strip: number[] = [];
    const bed = (z: number): [number, number] => {
      const m = -5.1 + Math.sin(z * 0.31) * 0.7;
      const w = 1.9 + 0.55 * Math.sin(z * 0.53 + 1) + 0.35 * Math.sin(z * 1.27);
      return [m - w, m + w * 0.9];
    };
    for (const [z0, z1] of [[-19.6, -1.6], [0.4, 19.6]]) {
      const zs = steps(14, z0, z1);
      for (let i = 0; i < 14; i++) {
        const taper = (j: number) => (j === 0 || j === 14 ? 0.6 : 1);
        const [a, c] = [bed(zs[i]), bed(zs[i + 1])];
        const mid = (q: [number, number], t: number): [number, number] => [(q[0] + q[1]) / 2 - ((q[1] - q[0]) / 2) * t, (q[0] + q[1]) / 2 + ((q[1] - q[0]) / 2) * t];
        const [p, q] = [mid(a, taper(i)), mid(c, taper(i + 1))];
        quad(strip, [p[0], WATER + 0.045, zs[i]], [q[0], WATER + 0.045, zs[i + 1]], [q[1], WATER + 0.045, zs[i + 1]], [p[1], WATER + 0.045, zs[i]]);
      }
    }
    soup(b, strip, mix(P.water, P.riverSand, 0.38));
    for (const [x, z, r, l] of [[-6.2, 9.6, 1.9, 2.0], [-4.2, 2.6, 1.2, 1.7], [-6.4, -6.6, 1.3, 1.6], [-4.6, -14.6, 1.1, 1.5]]) {
      b.blob(r, wet, { at: [x, WATER - 0.1, z], stretch: [1.0, 0.16, l], detail: 1 });
      b.blob(r * 0.75, sand, { at: [x, WATER - 0.02, z], stretch: [1.0, 0.18, l], detail: 1 });
    }
    for (let i = 0; i < 8; i++) ripple(b, -5 + b.range(-1.6, 1.6), -16 + i * 4.5, b.range(1.0, 1.9), 0.12, b.range(-0.3, 0.3));
    for (let i = 0; i < 8; i++) {
      const z = -18.4 + i * 4.9;
      const h = b.range(3.0, 3.5);
      b.cyl(0.055, h, P.bamboo, { at: [-7.6 + Math.sin(i * 1.3) * 0.3, BED, z], segs: 5 });
      b.cone(0.2, 0.5, P.thatch, { at: [-7.6 + Math.sin(i * 1.3) * 0.3, BED + h - 0.3, z], segs: 5 });
    }

    // waders on the shoals, cattle swimming on the deep side
    person(b, [-5.0, WATER - 0.4, 13.6], Math.PI, { load: P.thatch, head: P.black });
    person(b, [-4.6, WATER - 0.45, 15.2], Math.PI, { cloth: P.saffron, top: P.saffron, head: P.saffron, load: P.terracotta });
    const herd: [number, number, number, boolean][] = [[-2.2, -9.6, 0.05, true], [-1.0, -11.4, -0.1, true], [-2.6, -12.4, 0.1, false], [-1.2, -14.2, 0, true]];
    for (const [x, z, r, buff] of herd) {
      cow(b, [x, WATER - 0.98, z], r, { color: buff ? 0x4b443f : 0xc8b8a0 });
      ripple(b, x, z + 1.5, 0.9, 0.12);
    }
    person(b, [-2.2, WATER - 0.7, -16.0], 0, { pole: 1 });

    // the ferry under way, poled from the stern, with people, pots and a calf
    boat(b, [4.2, WATER, 5.0], 0.08, { L: 8.4, W: 2.3, color: wood, bow: 0.5, stern: 0.4, blunt: 0.62, thwarts: 0 });
    b.group({ at: [4.2, WATER, 5.0], rotY: 0.08 }, () => {
      person(b, [0.3, 0.42, -3.5], 0, { pole: 2.6 });
      person(b, [-0.5, 0.06, -1.4], 0.4, { sit: true, cloth: P.sindoor, top: P.sindoor, head: P.sindoor });
      person(b, [0.5, 0.06, -1.0], -0.3, { sit: true });
      person(b, [-0.4, 0.06, 2.0], 0.2, { cloth: P.limewashOld });
      cow(b, [0.45, 0.06, 0.8], 0, { lying: true, color: 0xb48a66 });
      b.loose(() => {
        for (const [x, z] of [[-0.65, 0.2], [-0.6, 0.75], [-0.25, 0.45]]) b.sphere(0.22, P.terracotta, { at: [x, 0.24, z], segs: 7 });
      });
    });
    for (const z of [0.2, 10.0]) ripple(b, 4.2, z, 1.8, 0.14);

    // the second boat, its bow on the near landing
    boat(b, [4.2, WATER + 0.02, -17.0], Math.PI, { L: 7.6, W: 2.1, color: tint(wood, -0.03), bow: 0.75, stern: 0.35, blunt: 0.62, thwarts: 2 });
    b.loose(() => b.beam([4.2, -0.2, -20.4], [2.6, 0.35, -23.8], 0.05, 0.05, P.rushMat));
    b.cyl(0.09, 0.9, wood, { at: [2.6, -0.4, -23.8], segs: 6 });

    // the raft: ten skins under a bamboo frame
    b.loose(() => {
      b.group({ at: [7.0, WATER, -17.0], rotY: 0.2 }, () => {
        for (let i = 0; i < 5; i++) for (const k of [-1, 1]) b.blob(0.32, tint(0x8a6a4e, (i % 3) * 0.03), { at: [k * 0.62, 0.05, -1.2 + i * 0.6], stretch: [1.6, 0.85, 0.85], detail: 1 });
        for (let i = 0; i < 6; i++) b.beam([-1.0, 0.36, -1.4 + i * 0.56], [1.0, 0.36, -1.4 + i * 0.56], 0.07, 0.07, P.bamboo);
        for (const x of [-0.85, -0.3, 0.3, 0.85]) b.beam([x, 0.43, -1.7], [x, 0.43, 1.7], 0.07, 0.07, tint(P.bamboo, -0.05));
        b.blob(0.42, P.thatch, { at: [0, 0.7, -0.4], stretch: [1.4, 0.7, 1.1], detail: 0 });
      });
    });

    // the ferryman's hut on the high bank
    b.group({ at: [6.1, 0, -27.4], rotY: 0.25 }, () => {
      b.cyl(1.75, 0.14, P.dungFloor, { segs: 12 });
      b.cyl(1.5, 1.65, P.gobarPlaster, { segs: 12 });
      b.cone(2.15, 1.75, P.thatchOld, { at: [0, 1.5, 0], segs: 12 });
      b.cone(0.5, 0.45, P.thatch, { at: [0, 2.9, 0], segs: 8 });
      b.panel(0.75, 1.45, tint(P.mudWall, -0.35), { at: [0, 0.14, 1.44], facing: '+z', depth: 0.07 });
      b.beam([-0.5, 0.14, 1.52], [-0.5, 1.62, 1.52], 0.08, 0.08, P.bark);
      b.beam([0.5, 0.14, 1.52], [0.5, 1.62, 1.52], 0.08, 0.08, P.bark);
    });
    // his cooking fire, water pots and a net hung to dry
    b.cyl(0.28, 0.12, P.mudWall, { at: [3.6, 0, -27.6], segs: 7 });
    b.loose(() => {
      b.cone(0.13, 0.26, P.windowLit, { at: [3.6, 0.1, -27.6], segs: 5, jitter: false });
      b.light([3.6, 0, -27.6], 3, 0xff9a40);
      for (const [x, z] of [[4.3, -28.6], [4.75, -28.8]]) b.sphere(0.24, P.terracotta, { at: [x, 0.22, z], segs: 7 });
    });
    for (const z of [-28.9, -25.8]) b.cyl(0.05, 1.9, P.bamboo, { at: [8.7, 0, z], segs: 5 });
    b.beam([8.7, 1.8, -28.9], [8.7, 1.8, -25.8], 0.04, 0.04, P.bamboo);
    b.loose(() => b.box(0.03, 1.1, 2.7, mix(P.reed, P.bark, 0.3), { at: [8.7, 0.68, -27.35] }));

    // people waiting on the far bank; reeds, tamarisk and a neem
    person(b, [3.6, 0.05, 25.8], Math.PI, { cloth: P.limewashOld, load: P.thatch });
    person(b, [5.0, 0.05, 26.4], Math.PI, { cloth: P.marigold, top: P.marigold, head: P.marigold });
    for (const [x, z] of [[-8.2, -23.6], [-1.2, -23.4], [0.6, -23.8], [8.2, -23.4], [-8.4, 23.2], [8.4, 23.4]]) reeds(b, x, z);
    neem(b, 7.5, [-6.2, 0, -26.8], { seed: 3 });
    for (const [x, z] of [[-7.6, 28.2], [7.6, 28.3]]) b.tree(1.7, { kind: 'bush', at: [x, 0, z], color: mix(P.leaf, P.olive, 0.5) });
  },
};
