import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { Bag, J, boxes, hash, jar, pool, rect, type V, type V2 } from './shared';

/*
 * Stands alone: 20 x 12 m. The citadel is on the +X side. Its wall runs along Z, x 1.5 to 6.5, and goes on beyond the plot at both ends.
 *   first flight   x 6.5 to 1.5, z 1.75 to 3.25, through the wall, from 1.6 down to -0.2
 *   second flight  x 0 to 1.5, z 1.75 to -0.75, down to -0.8
 *   third flight   x 0 to -4.4, z -2.25 to -0.75, down to -1.76, the last steps under water
 *   tank           x -4.4 to -7.2, z -2.7 to -0.3, floor at -2.6
 * Dug: x -9 to 3, z -4.7 to 5, 2.65 m deep. A hump of earth covers it; opened, the front half of the vault and the hump is off.
 */
const A = 0.75, H = 2.15, FLOOR = -2.6, WET = -1.2;
const EARTH = mix(P.bathaScrub, P.summerGrass, 0.5), CUT = mix(P.terraRossa, P.rendzinaSoil, 0.55), STONE = P.citadelStone;

/** Half the stepped section of the passage: distance from the axis and height. */
const SEC: V2[] = [[A, 0], [A, 0.95], [A * 0.82, 0.95], [A * 0.82, 1.28], [A * 0.6, 1.28], [A * 0.6, 1.6], [A * 0.34, 1.6], [A * 0.34, 1.9], [0, 1.9], [0, H]];

export const citadelCistern: BuildingDef = {
  id: 'citadel-cistern',
  name: 'Stair to the water',
  style: 'Mycenaean corbelled passage',
  date: 'about 1220 BC',
  summary:
    'A citadel on a dry hill falls when its water runs out. Late in the thirteenth century BC the lords of Mycenae had a passage built through their wall and down under the ground outside, to a tank filled in secret from a spring. ' +
    'The real stair goes down 18 m in three flights. Counts of its steps run from 83 to just over 100, since many are broken or uneven. The model has 17 and goes down 3.4 m. ' +
    'Two passages at Tiryns, of about the same years, also run under the wall to water. No text tells of a siege: the fear is inferred from the work.',
  materials: ['limestone boulders and hammered blocks', 'waterproof lime plaster', 'clay pipes', 'earth over the vault'],
  lookFor: [
    { label: 'Pointed passage', note: 'Each course juts a little over the one below until the two sides meet. It is not a true arch: that came to Greece some nine hundred years later.', at: [6.6, 3.2, 2.5] },
    { label: 'Great wall', note: 'Limestone boulders with small stones wedged between them, here 5 m thick. Later Greeks said that giants, the Cyclopes, had laid them.', at: [6.7, 4.6, -1.6] },
    { label: 'Turns', note: 'The stair turns twice, with a landing at each turn. Below the second it was dark. The lamps are assumed.', at: [0.75, 0.6, 2.5] },
    { label: 'Tank', note: 'At the foot of the stair the last steps and the tank are coated in fine plaster to hold water. Its depth is given as 3.5 m by one source and 5 m by another.', at: [-5.8, -1.0, -1.5] },
    { label: 'Clay pipes', note: 'They brought water under the ground from a spring outside the walls, usually taken to be the one that later Greeks called Perseia. An enemy who did not know where to dig could not cut them.', at: [-8.6, 0.2, -1.5] },
  ],
  modelledOn:
    'The underground cistern in the north-east extension of the citadel of Mycenae, late thirteenth century BC, much foreshortened. The turns of the real stair lie at other angles, and it runs downhill, which a level plot cannot show.',
  build(b) {
    const open = b.cutaway;
    b.dig([[-9, -4.7], [3, -4.7], [3, 5], [-9, 5]], 2.65, { slope: 1.7, color: CUT });

    // ---- the stair as one list of treads: [x0, x1, z0, z1, y]
    const treads: [number, number, number, number, number][] = [];
    for (let i = 0; i < 9; i++) treads.push([6.5 - (i + 1) * (5 / 9), 6.5 - i * (5 / 9), 2.5 - A, 2.5 + A, 1.6 - (i + 1) * 0.2]);
    treads.push([0, 1.5, 2.5 - A, 2.5 + A, -0.2]);
    for (let i = 0; i < 3; i++) treads.push([0, 1.5, 1.75 - (i + 1) * 0.83, 1.75 - i * 0.83, -0.4 - i * 0.2]);
    treads.push([0, 1.5, -2.25, -0.74, -0.8]);
    for (let i = 0; i < 5; i++) treads.push([-(i + 1) * 0.88, -i * 0.88, -2.25, -0.75, -1.0 - i * 0.19]);
    const S = new Bag(), L = new Bag();
    treads.forEach(([x0, x1, z0, z1, y], i) => { (i % 2 ? S : L).box([x0, x1, i < 9 ? Math.min(-0.1, y - 0.45) : y - 0.45, y, z0, z1]); b.deck(x1 - x0 + 0.02, z1 - z0 + 0.02, y, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2] }); });
    S.put(b, tint(STONE, 0.05)); L.put(b, tint(STONE, 0.11));

    // ---- the lining, swept along each flight. `cut` leaves off the side nearer the viewer
    const I = new Bag(), D = new Bag();
    type St = { at: V; n: V2 }; // middle of the passage at floor level, and the direction to its left across it
    const sweep = (st: St[], sides: number[]) => {
      for (let k = 0; k + 1 < st.length; k++) for (const s of sides) for (let i = 0; i + 1 < SEC.length; i++) {
        const f = (q: St, [u, v]: V2): V => [q.at[0] + q.n[0] * u * s, q.at[1] + v, q.at[2] + q.n[1] * u * s];
        ((i % 2) ? D : I).quad(f(st[k], SEC[i]), f(st[k + 1], SEC[i]), f(st[k + 1], SEC[i + 1]), f(st[k], SEC[i + 1]));
      }
    };
    const both = open ? [-1] : [1, -1];
    const line = (from: V, to: V, n: V2, m: number): St[] => Array.from({ length: m + 1 }, (_, i) => ({ at: [0, 1, 2].map((q) => from[q] + ((to[q] - from[q]) * i) / m) as V, n }));
    sweep(line([6.5, 1.5, 2.5], [1.5, -0.2, 2.5], [0, 1], 3), both);
    sweep(line([1.5, -0.2, 2.5], [0, -0.2, 2.5], [0, 1], 1), open ? [] : [1]);
    sweep(line([0.75, -0.2, 1.75], [0.75, -0.8, -0.75], [1, 0], 2), open ? [] : [1, -1]);
    sweep(line([1.5, -0.8, -1.5], [0, -0.8, -1.5], [0, 1], 1), [-1]);
    sweep(line([0, -0.8, -1.5], [-4.4, -1.35, -1.5], [0, 1], 3), both);
    sweep(line([-4.4, -1.35, -1.5], [-7.2, -1.35, -1.5], [0, 1.45], 1), both);
    I.put(b, tint(STONE, -0.02)); D.put(b, tint(STONE, -0.12));

    // ---- walls below ground: the landings, the sides of the flights down to the bottom, the tank in plaster
    const W = new Bag(), T = new Bag(), e = 0.03;
    const up = (x0: number, z0: number, x1: number, z1: number, y0: number, y1: number) => W.quad([x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0]);
    const g = open ? 0.12 : 1.1;
    up(0, 1.75, 0, 3.25, -0.7, open ? 0.12 : 1.9); up(0, 3.25, 1.5, 3.25, -0.7, g);
    up(0, 1.75, 0, -0.75, -1.3, open ? 0.12 : 0.9); up(1.5, 1.75, 1.5, -2.25, -1.3, 0.95);
    up(0, -0.75, -4.4, -0.75, FLOOR, open ? -1.1 : -0.4); up(0, -2.25, -4.4, -2.25, FLOOR, -0.4); up(1.5, -2.25, 0, -2.25, -1.3, 0.2);
    up(1.5, 3.25, 6.5, 3.25, -0.7, open ? 0.12 : 0.4); up(1.5, 1.75, 6.5, 1.75, -0.7, 0.4);
    W.put(b, tint(STONE, -0.05));
    T.walls([[-4.4, -0.4 + e], [-7.2, -0.4 + e], [-7.2, -2.6], [-4.4, -2.6]], FLOOR, open ? 0.12 : 0.6, open ? [0, 3] : [3]);
    if (open) T.quad([-4.4, FLOOR, -0.37], [-7.2, FLOOR, -0.37], [-7.2, -1.08, -0.37], [-4.4, -1.08, -0.37]);
    for (const [z0, z1] of [[-0.4 + e, -0.75], [-2.25, -2.6]]) { const h = open && z0 > -1 ? -1.08 : 0.12; T.quad([-4.4, FLOOR, z0], [-4.4, FLOOR, z1], [-4.4, h, z1], [-4.4, h, z0]); }
    T.sheet(rect(-7.2, -4.4, -2.6, -0.37), FLOOR);
    T.quad([-4.4, FLOOR, -2.25], [-4.4, FLOOR, -0.75], [-4.4, -1.76, -0.75], [-4.4, -1.76, -2.25]);
    T.quad([-7.2, 0.1, -2.6], [-7.2, 0.1, -1.5], [-7.2, 0.8, -1.5], [-7.2, 0.8, -2.2]);
    T.put(b, P.cisternPlaster);
    pool(b, [rect(-7.2, -4.4, -2.6, -0.37), rect(-4.4, -1.76, -2.25, -0.75)], WET);

    // ---- the earth over it: a flat sheet with the hollows cut out, and the hump
    const G = new Bag(), C = new Bag();
    const rim: V2[] = [[1.5, 5.9], [1.5, -5.9], [-4, -5.7], [-8.6, -5.2], [-9.9, -2.6], [-9.9, 1.4], [-8.8, 4.8], [-3, 5.7]];
    if (open) {
      // the ground before the third flight is cut back to a slope, to look down on the steps and the water
      const wide: V2[] = [[0, 3.25], [1.5, 3.25], [1.5, -2.25], [-4.4, -2.25], [-4.4, -2.6], [-7.2, -2.6], [-7.2, 1.9], [0, 1.9]];
      C.sheet(rim, 0.12, [wide]); C.walls(rim, -0.1, 0.12);
      C.quad([0, 0.12, 1.9], [-4.4, 0.12, 1.9], [-4.4, -1.08, -0.75], [0, -0.98, -0.75]);
      C.quad([-4.4, 0.12, 1.9], [-7.2, 0.12, 1.9], [-7.2, -1.08, -0.37], [-4.4, -1.08, -0.37]);
      C.quad([-4.4, -1.08, -0.37], [-4.4, -1.08, -0.75], [-4.4, -1.6, -0.75], [-4.4, -1.6, -0.37]);
      C.tri([-7.2, 0.12, 1.9], [-7.2, 0.12, -0.37], [-7.2, -1.08, -0.37]);
      C.tri([0, 0.12, 1.9], [0, 0.12, -0.75], [0, -0.98, -0.75]);
    }
    /** Height of the hump. */
    const hump = (x: number, z: number): number => {
      const u = Math.max(0, Math.min(1, (x + 9.9) / 11.4)), zm = -1.5 + Math.max(0, Math.min(1, (x + 3) / 3.5)) * 1.6, r = 3.2 + 1.2 * u, v = Math.min(1, Math.abs(z - zm) / r);
      return 0.12 + (2.35 * u ** 0.75 - 0.05 * u) * (1 - v * v) ** 0.8 + (v < 0.9 && u > 0.05 ? 0.12 * Math.sin(x * 2.1 + z * 3.3) * u : 0);
    };
    const xs = [1.5, 0, -1.6, -3.2, -4.8, -6.4, -8, -9.9], z1 = open ? -1.5 : 5.9, zs = (open ? [-5.9, -4.6, -3.6, -2.6, -1.5] : [-5.9, -4.6, -3.4, -2.2, -1.2, 0, 1.2, 2.5, 3.7, 4.8, 5.9]);
    for (let i = 0; i + 1 < xs.length; i++) for (let k = 0; k + 1 < zs.length; k++) {
      const f = (x: number, z: number): V => [x, hump(x, z), z];
      G.quad(f(xs[i], zs[k]), f(xs[i], zs[k + 1]), f(xs[i + 1], zs[k + 1]), f(xs[i + 1], zs[k]));
    }
    if (open) for (let i = 0; i + 1 < xs.length; i++) {
      // the cut through the hump, down to the crown of the vault
      const crown = (x: number) => (x > 0 ? -0.8 + H : x > -4.4 ? -0.8 + (x / 4.4) * 0.55 + H : x >= -7.2 ? -1.35 + H : 0.12);
      const [a, c] = [xs[i], xs[i + 1]], low = (x: number) => Math.min(hump(x, z1) - 0.05, crown(x));
      C.quad([a, low(a), z1], [c, low(c), z1], [c, hump(c, z1), z1], [a, hump(a, z1), z1]);
    }
    b.solid(() => { G.put(b, EARTH); C.put(b, CUT); });

    // ---- the citadel wall
    const mouth = { w: A * 2, h: H, shape: 'corbel' as const, color: null, sill: 1.6 };
    if (!open) {
      b.cyclopean(5, 6, 12, STONE, { at: [4, 0, 0], only: ['+x', '+z', '-z'], stones: 95, seed: 4, top: tint(STONE, 0.05), openings: [{ side: '+x', x: -2.5, through: false, reveal: 0.6, ...mouth }] });
    } else {
      b.cyclopean(5, 6, 7.75, STONE, { at: [4, 0, -2.125], only: ['+x', '-z'], stones: 60, seed: 4, top: tint(STONE, 0.05) });
      b.box(5, 0.5, 2.75, tint(STONE, -0.06), { at: [4, 0, 4.625], ...J });
      b.box(5, 0.13, 2.75, tint(STONE, 0.02), { at: [4, 0.5, 4.625], ...J });
      // the core of the wall over the passage, seen in section
      const K = new Bag(), y = (x: number) => -0.2 + ((x - 1.5) / 5) * 1.7;
      K.quad([1.5, y(1.5) + H, 2.5], [6.5, y(6.5) + H, 2.5], [6.5, 6, 2.5], [1.5, 6, 2.5]);
      K.quad([1.5, y(1.5) + H, 2.5], [1.5, y(1.5) + H, 1.75], [1.5, 6, 1.75], [1.5, 6, 2.5]);
      K.quad([6.5, y(6.5) + H, 2.5], [6.5, y(6.5) + H, 1.75], [6.5, 6, 1.75], [6.5, 6, 2.5]);
      K.sheet(rect(1.5, 6.5, 1.75, 2.5), 6);
      K.put(b, tint(P.rubble, -0.06));
      const R = new Bag();
      for (let i = 0; i < 40; i++) { const x = 1.9 + hash(i, 1) * 4.2, v = y(x) + H + 0.3 + hash(i, 2) * (5.3 - y(x) - H), r = 0.18 + hash(i, 3) * 0.22; R.quad([x - r, v, 2.52], [x, v - r * 0.7, 2.52], [x + r, v, 2.52], [x, v + r * 0.7, 2.52]); }
      R.put(b, tint(STONE, 0.04));
    }
    // ---- inside the citadel: a terrace at the height of the entrance
    b.cyclopean(3.4, 1.6, 12, STONE, { at: [8.2, 0, 0], only: ['+x', '+z', '-z'], stones: 46, seed: 9, top: mix(P.rendzinaSoil, P.earth, 0.3) });
    b.deck(3.4, 12, 1.6, { at: [8.2, 0, 0] });

    // ---- the pipes, laid in a trench from the spring; opened, they are uncovered
    if (open) {
      const pipe = tint(P.terracotta, 0.02);
      for (let i = 0; i < 4; i++) b.log(0.13, 0.66, i % 2 ? pipe : tint(pipe, -0.05), { at: [-9.45 + i * 0.66, 0.02, -1.5 + 0.35], axis: 'x', segs: 8, ...J });
      boxes(b, [[-9.8, -7.2, 0.12, 0.2, -1.5, -1.36], [-9.8, -7.2, 0.12, 0.2, -0.94, -0.8]], tint(STONE, 0.06));
    }
    const lamp = (x: number, y: number, z: number, f: number) => { b.sphere(0.07, P.windowLit, { at: [x, y, z], segs: 5, ...J }); b.light([x, f, z], 1.8, 0xffa850); };
    lamp(3.4, 1.55, 1.83, 0.4); lamp(-2.2, 0.1, -2.12, -1.1);
    for (const [x, y, z, h] of [[7.2, 1.6, 0.9, 0.55], [7.8, 1.6, 0.5, 0.5], [7.3, 1.6, 4.4, 0.55], [1.15, -0.2, 2.1, 0.42]] as const) jar(b, h, [x, y, z], tint(P.terracotta, 0.05));
    for (const [x, z, h] of [[-9.0, -4.4, 0.8], [-1, -5.2, 0.9], ...(open ? [] : [[-6.4, 4.6, 0.8], [0.3, 5.2, 0.8]])] as [number, number, number][]) b.tree(h, { kind: 'bush', at: [x, 0.1, z], color: P.bathaScrub });
    // solid
    b.collider(5, 7.75, { at: [4, 0, -2.125] });
    b.collider(5, 2.75, { at: [4, 0, 4.625] });
  },
};
