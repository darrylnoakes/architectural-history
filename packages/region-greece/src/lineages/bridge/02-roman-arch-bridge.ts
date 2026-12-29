import { P, donkey, mix, tint, type BuildingDef } from '@ah/kit';
import { FOOT, across, archedBody, band, boulders, decks, oleander, paving, reeds, steps, through, torrent } from './shared';

const W = 5.3;
const E = 17.8;
const A = { z: 0, a: 4, ys: FOOT, rise: 4 };
const f = through([[-E, 0], [-8, 1.95], [-5, 2.2], [5, 2.2], [8, 1.95], [E, 0]]);
const ZP = 8.2; // the ends of the parapets
const CUT = 6.4;

export const romanArchBridge: BuildingDef = {
  id: 'roman-arch-bridge',
  name: 'Roman bridge',
  style: 'Roman engineering',
  date: 'about AD 120',
  summary:
    'The colony lays a paved road south, and one round arch of cut stone takes it over the torrent. ' +
    'Each block of the arch is a wedge, so its own weight locks it in place and it can leap 8 m where a stone beam would crack. ' +
    'Timber held the blocks up until the keystone was in. The way is level over the arch and comes down gently at both ends. ' +
    'No Roman road bridge of this date is known here, so this one is assumed. Bridges of the same time are known close by: Hadrian’s aqueduct from Stymphalos to Corinth, begun about 125 or 130, crossed its valleys on many, and 22 could still be counted in the 1990s.',
  materials: ['poros blocks', 'lime mortar, rubble and brick inside', 'hard limestone paving'],
  modelledOn:
    'Generic. The width of 5.3 m, the level middle and the sloping ends follow the road bridge at Eleusis, dated to about 125 and found by Ioannis Travlos in 1950, which has four arches and is of a harder stone; the faces of squared blocks over a core of rubble and mortar follow the best of the aqueduct bridges, at Stroggylo, published by William Biers in 1978 and Yannis Lolos in 1997, though its own date is debated',
  lookFor: [
    { label: 'Round arch', note: 'Part of a half circle, its feet hidden in the gravel. The old bridge of boulders here had no true arch.', at: [2.8, 0.7, 3.4] },
    { label: 'Keystone', note: 'The top wedge, set last. With it in place the arch stands without its timber frame.', at: [2.85, 1.8, 0] },
    { label: 'Parapet', note: 'A low wall of upright slabs, with a post at each end.', at: [2.6, 2.95, -4] },
    { label: 'Paved road', note: 'Large slabs of hard stone, laid close. There is room for two carts to pass.', at: [0, 2.3, -5] },
    { label: 'Core', note: 'Opened, the end shows what the blocks hide: rubble in lime mortar, with levelling courses of brick.', at: [0.3, 1.0, 8.5] },
  ],
  influences: ['roman-colony'],
  build(b) {
    b.noCollide();
    const st = P.porosStone;
    const cut = b.cutaway ? CUT : undefined;
    torrent(b, { X: 8, toe: 4.6, trickle: (x) => 0.4 + Math.sin(x * 0.5) * 0.6 });
    decks(b, W - 0.7, f, -E, E, 24);
    archedBody(b, {
      w: W, z0: -E, z1: E, road: f, top: f, arches: [A], ring: 0.62, course: 0.45, stone: 1.1, color: st,
      blocks: [st, tint(st, 0.03), tint(st, -0.025), mix(st, P.stucco, 0.25)], voussoir: tint(st, 0.055), seed: 4, cut, fill: [P.rubble, P.fieldStone, tint(P.rubble, -0.05)],
    });
    // the keystone stands a little proud on each face
    for (const k of [-1, 1]) across(b, [[-0.27, 1.5], [0.27, 1.5], [0.36, 2.16], [-0.36, 2.16]], 0.12, tint(st, 0.08), k * (W / 2 + 0.07));
    if (cut) {
      // levelling courses of brick in the core
      for (const y of [0.62, 1.3]) {
        const end = steps(40, CUT, E).filter((z) => f(z) > y + 0.2).pop() ?? CUT;
        band(b, 0.02, 0.06, CUT + 0.02, end, () => y, () => y + 0.12, P.brickRed, 1);
        b.box(W / 2 - 0.45, 0.12, 0.06, P.brickRed, { at: [W / 4 - 0.2, y, CUT + 0.02], jitter: false });
      }
    }
    // paving, and a kerb of long blocks along each edge
    const cols = [P.citadelStone, tint(P.citadelStone, 0.05), tint(P.citadelStone, 0.09)], joint = tint(P.citadelStone, -0.14);
    const X = W / 2 - 0.42;
    paving(b, -X, X, -E, CUT, f, 1.0, cols, joint, 0.03);
    paving(b, -X, cut ? 0 : X, CUT, E, f, 1.0, cols, joint, 0.03);
    for (const k of [-1, 1]) band(b, k * (W / 2 - 0.21), 0.46, -E, k > 0 && cut ? CUT : E, (z) => f(z) - 0.12, (z) => f(z) + 0.1, tint(st, -0.02), 12);
    // the parapets
    const n = 12;
    for (const k of [-1, 1]) {
      for (let i = 0; i < n; i++) {
        const [z0, z1] = [-ZP + (i * 2 * ZP) / n + 0.015, -ZP + ((i + 1) * 2 * ZP) / n - 0.015];
        if (cut && k > 0 && z1 > CUT) continue;
        band(b, k * (W / 2 - 0.19), 0.34, z0, z1, (z) => f(z) + 0.08, (z) => f(z) + 0.8, tint(st, i % 2 ? 0.035 : 0.005), 1);
      }
      for (const s of [-1, 1]) {
        if (cut && k > 0 && s > 0) continue;
        b.box(0.52, 1.15, 0.52, tint(st, 0.045), { at: [k * (W / 2 - 0.19), f(ZP) - 0.05, s * (ZP + 0.26)], jitter: false });
        b.box(0.64, 0.12, 0.64, tint(st, 0.02), { at: [k * (W / 2 - 0.19), f(ZP) + 1.1, s * (ZP + 0.26)], jitter: false });
      }
    }
    boulders(b, [[6.2, -3.3, 0.45], [7.0, 0.2, 0.38], [-5.4, -2.0, 0.42], [-6.6, 2.2, 0.55], [5.0, 4.8, 0.35], [-4.6, -4.5, 0.42], [4.4, -4.9, 0.38]], 4.6);
    reeds(b, 6.3, 2.6, 6);
    reeds(b, -6.9, -0.6, 6);
    oleander(b, 6.3, -8.0, 1.9);
    oleander(b, -6.0, 8.2, 1.7);
    // a pair of laden donkeys
    donkey(b, [-0.9, f(-1) + 0.05, -1], Math.PI, { panniers: P.terracotta });
    donkey(b, [-0.75, f(2.4) + 0.05, 2.4], Math.PI, { panniers: P.terracotta });
  },
};
