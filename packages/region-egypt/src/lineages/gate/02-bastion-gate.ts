import { P, donkey, mix, sycamoreFig, tint, type BuildingDef } from '@ah/kit';
import { Bag, EDGE, NJ, bench, flame, flight, fr, jar, merlons, openLeaf, patches, road, towerMerlons, uTower, wallX, type Pt } from './shared';

/** The town wall: 4.6 m thick at the foot, its walk at 6.1 m, its parapet at 7 m. */
const WALK = 6.1, TOP = 7;
const SEC: Pt[] = [[2.3, 0], [1.9, TOP], [1.35, TOP], [1.35, WALK], [-1.95, WALK], [-2.3, 0]];
const LEAN = 0.4 / TOP, front = (y: number) => 2.3 - LEAN * y;
const GAP = 1.9, PH = 3.7; // half the passage and its height to the logs
const TX = 5.5, TR = 2.2, TH = 7.5; // the pair of towers at the gate
const OX = 11.6; // the next towers along

export const bastionGate: BuildingDef = {
  id: 'bastion-gate',
  name: 'Town wall with round towers',
  style: 'Old Kingdom mud-brick fortification',
  date: 'c. 2650 to 2050 BC',
  summary:
    'As capital of a province the town now has a wall that would stop an army: mud brick more than 4 m thick and 7 m high, plastered with mud, with half-round towers jutting from its face. ' +
    'The brick is simply dried in the sun, so the wall must be thick, and must lean in, to stand at all. ' +
    'A passage roofed with palm logs leads through it, with wooden doors that open inwards. For people on foot there is a narrow side door that turns a corner through the guards’ hands. ' +
    'An older, thinner wall still stands a few metres in front, left to crumble when the town outgrew it. After about 2050 BC the kings of a reunited country seem to have had less use for walled provincial towns, and many such walls were built over or let go.',
  materials: ['Sun-dried mud brick', 'Mud plaster', 'Palm logs', 'Acacia-wood doors', 'Limestone door sills'],
  modelledOn:
    'The Old Kingdom town walls on the east side of the mound at Edfu, studied by a University of Chicago team under Nadine Moeller and Gregory Marouard, and the town wall of Elephantine, which began as a fort with half-round towers about 3000 BC; the towers here are taken from there. The Edfu wall was about 3 m thick and still stands some 5 m high, and the one that followed it was about 6 m thick: the size here lies between. No gate of this kind survives whole: the passage, the doors, the side door and the parapet are reconstructed, the parapet from Middle Kingdom forts and tomb pictures.',
  lookFor: [
    { label: 'Half-round tower', note: 'From its sides archers can shoot along the foot of the wall. Solid brick, with no room inside.', at: [TX, 4.4, 4.3] },
    { label: 'Batter', note: 'The faces lean inwards. Mud brick is weak and rain and wind eat its foot, so the wall is thickest at the ground.', at: [-8.6, 3.2, 2.2] },
    { label: 'Passage roofed with logs', note: 'Palm trunks laid side by side carry the brickwork over the gate. There is no arch: Egyptians could build a brick vault, but over a gate this wide they used timber.', at: [0, 3.95, 2.4] },
    { label: 'Bent side entrance', note: 'With the great doors barred, those on foot squeezed through one at a time and turned a corner under the eyes of the guard. Such bends are known from enclosures of the first dynasties; this one is a guess.', at: [-2.55, 1.6, 2.35] },
    { label: 'The older wall', note: 'Towns often built a new wall outside or inside the last one. The old one was robbed for its bricks and worn down by the wind.', at: [8.2, 1.9, 8.6] },
  ],
  build(b) {
    const brick = b.pick([P.mudBrickPale, mix(P.mudBrickPale, P.mudBrickEgypt, 0.35)]);
    const mud = mix(P.mudPlasterNile, brick, 0.3), wood = tint(P.palmLog, -0.03);
    road(b, 1.7, -12, 12);

    b.sym((s) => {
      const T = new Bag();
      wallX(b, T, s * GAP, s * EDGE, SEC, 0.12);
      T.add(b, mud);
      const a = s > 0 ? 3.2 : -EDGE, c = s > 0 ? EDGE : -3.2;
      const onTower = (x: number) => Math.abs(Math.abs(x) - TX) < TR + 0.5 || Math.abs(Math.abs(x) - OX) < 2.2;
      patches(b, fr([0, 0, 0]), a, c, 0.1, 6.5, 46, mix(mud, brick, 0.5), { w: 1.1, h: 0.32, out: front, skip: onTower });
      patches(b, fr([0, 0, 0], Math.PI), -c, -a, 0.1, 5.8, 34, mix(mud, brick, 0.5), { w: 1.1, h: 0.32, out: (y) => 2.3 - (0.35 * y) / WALK });
      const M = new Bag();
      merlons(M, fr([0, 0, 1.62]), s * (TX + TR), s * (OX - 1.75), TOP - 0.05, 0.6, 0.95, 'round', 0.26);
      merlons(M, fr([0, 0, 1.62]), s * 0.05, s * (TX - TR), TOP - 0.05, 0.6, 0.95, 'round', 0.26);

      // towers: solid, half-round, a little higher than the wall
      const U = new Bag();
      uTower(U, s * TX, 2, 0.2, TR, 0, TH, 0.045, 10);
      uTower(U, s * OX, 2, 0.2, 1.8, 0, TH - 0.2, 0.045, 10);
      U.add(b, tint(mud, 0.015));
      towerMerlons(M, s * TX, 2, 0.2, TR - 0.045 * TH, TH - 0.03, 0.6, 0.85, 'round', 0.2);
      towerMerlons(M, s * OX, 2, 0.2, 1.8 - 0.045 * TH, TH - 0.23, 0.6, 0.85, 'round', 0.2);
      M.add(b, tint(mud, 0.02));
      // plaster fallen from the towers in places
      for (const [tx, r, k] of [[TX, TR, 12], [OX, 1.8, 9]]) {
        const A = new Bag();
        for (let i = 0; i < k; i++) {
          const y = 0.1 + Math.floor(b.rand() * 20) * 0.33, w = 0.3 + b.rand() * 0.2, an = (b.rand() - 0.5) * 2.4, R = r - 0.045 * y + 0.03;
          A.pane(fr([s * tx + Math.sin(an) * R, 0, 2 + Math.cos(an) * R], an), 0, y, w * 1.6, 0.27, 0.01);
        }
        A.add(b, tint(brick, -0.05));
      }
      openLeaf(b, s * (GAP - 0.09), -1.95, -0.25, PH - 0.35, -s, wood);
      // jamb where the doors shut, and the stone sill they turn on
      b.box(0.14, PH, 0.35, tint(mud, 0.04), { at: [s * (GAP - 0.06), 0, 0], ...NJ });
      b.box(0.36, 0.1, 0.4, P.thebanLimestone, { at: [s * (GAP - 0.12), 0, -0.3], ...NJ });
    });

    // over the passage: a floor of palm logs, the brickwork on it, and the walk carried across
    const L = new Bag(), f0 = fr([0, 0, 0]);
    for (let i = 0; i < 11; i++) L.box(f0, -GAP - 0.35, GAP + 0.35, PH - 0.02, PH + 0.32, -2.3 + i * 0.44, -1.98 + i * 0.44);
    L.add(b, wood);
    const C = new Bag();
    C.box(f0, -GAP, GAP, PH + 0.25, PH + 0.4, -2.05, 2.05);
    wallX(b, C, -GAP, GAP, [[2.3 - LEAN * (PH + 0.3), PH + 0.3], [1.9, TOP], [1.35, TOP], [1.35, WALK], [-1.95, WALK], [-2.1, PH + 0.3]]);
    C.add(b, mud);
    // the ends of the logs over the front
    for (let i = 0; i < 7; i++) b.box(0.2, 0.2, 0.3, tint(wood, -0.06), { at: [-1.5 + i * 0.5, PH + 0.42, 2.12], ...NJ });
    b.box(4.4, 0.24, 0.3, wood, { at: [0, PH + 0.04, 2.14], ...NJ });

    // the side door and the turn it takes: in at the front, out into the passage behind the doors
    const dark = tint(P.nileMud, -0.2);
    b.group({ at: [-2.55, 0, front(1)], rot: [-LEAN, 0, 0] }, () => {
      b.box(0.8, 1.75, 0.08, dark, { at: [0, 0, 0.02], ...NJ });
      b.box(1.15, 0.2, 0.2, wood, { at: [0, 1.75, 0.04], ...NJ });
    });
    b.box(0.08, 1.75, 0.75, dark, { at: [-GAP + 0.02, 0, 1.1], ...NJ });
    b.box(0.14, 0.18, 1.1, wood, { at: [-GAP + 0.03, 1.75, 1.1], ...NJ });

    // inside: the guard room, and the stair up to the walk
    b.batterWall(4.6, 2.8, 3.4, mix(mud, P.nileMud, 0.12), { at: [-5.2, 0, -3.7], batter: 0.03 });
    b.mudRoof(4.4, 3.2, mud, { at: [-5.2, 2.8, -3.7], parapet: 0.35, only: ['-z'], spacing: 0.7 });
    b.panel(0.9, 1.8, dark, { at: [-4.2, 0, -5.38], facing: '-z', depth: 0.08 });
    b.panel(0.45, 0.35, dark, { at: [-6.3, 1.7, -5.36], facing: '-z', depth: 0.08 });
    bench(b, 1.9, 0.5, [-6.2, 0, -5.65], mud);
    flight(b, f0, 11.6, 4.8, WALK, -3.5, -2.0, 20, mud);
    b.box(1.5, WALK, 1.5, mud, { at: [4.05, 0, -2.75], ...NJ });

    // the older wall in front, thin and worn low, broken off before the plot's edge
    const heights = (s: number) => (s > 0 ? [1.5, 2.1, 2.4, 2.2, 1.7, 1.2, 0.3] : [1.2, 1.9, 2.2, 1.6, 1.9, 1.0, 0.25]);
    b.sym((s) => {
      const O = new Bag(), hs = heights(s), w = (12.8 - 2.6) / (hs.length - 1);
      for (let i = 0; i + 1 < hs.length; i++) {
        const x0 = s * (2.6 + i * w), x1 = s * (2.6 + (i + 1) * w), p = (x: number, h: number): [number, number, number][] => [[x, 0, 9.0], [x, h, 8.6], [x, h, 7.7], [x, 0, 7.3]];
        const A = s > 0 ? p(x0, hs[i]) : p(x1, hs[i + 1]), B = s > 0 ? p(x1, hs[i + 1]) : p(x0, hs[i]);
        for (let k = 0; k < 3; k++) O.quad(A[k], B[k], B[k + 1], A[k + 1]);
        if (i === 0) {
          const E = p(x0, hs[0]);
          if (s > 0) O.quad(E[0], E[1], E[2], E[3]);
          else O.quad(E[3], E[2], E[1], E[0]);
        }
      }
      O.add(b, brick);
      patches(b, fr([0, 0, 0]), s > 0 ? 3 : -10.6, s > 0 ? 10.6 : -3, 0.05, 1.2, 18, brick, { w: 0.7, h: 0.24, out: (y) => 9.0 - 0.22 * y, spread: 0.05 });
      patches(b, fr([0, 0, 0], Math.PI), s > 0 ? -10.6 : 3, s > 0 ? -3 : 10.6, 0.05, 1.2, 12, brick, { w: 0.7, h: 0.24, out: (y) => -7.3 - 0.22 * y, spread: 0.05 });
      // fallen brick at its foot
      b.lathe([[1.5, 0], [0.8, 0.35], [0, 0.45]], tint(brick, -0.03), { at: [s * 9.8, 0, 9.4], segs: 7 });
    });

    // by the gate: jars, a donkey, a fig tree inside
    jar(b, [3.0, 0, -5.2], 1.1);
    jar(b, [3.6, 0, -5.5], 0.95);
    donkey(b, [4.6, 0, 6.0], -1.9, { panniers: true });
    sycamoreFig(b, 5.6, [-10.4, 0, -7.6]);
    flame(b, [-3.2, 2.0, -5.55], [-3.0, 0.05, -6.2]);
    flame(b, [1.76, 2.4, 1.3], [0.6, 0.06, 1.6]);

    b.sym((s) => {
      b.collider(EDGE - GAP, 4.6, { at: [s * (EDGE + GAP) / 2, 0, 0] });
      b.collider(4.3, 2.2, { at: [s * TX, 0, 3.1] });
      b.collider(3.5, 1.9, { at: [s * OX, 0, 2.9] });
      b.collider(9.6, 1.6, { at: [s * 7.4, 0, 8.15] });
    });
    b.collider(4.6, 3.4, { at: [-5.2, 0, -3.7] });
    b.collider(8.3, 1.5, { at: [7.45, 0, -2.75] });
  },
};
