import { P, bus, car, goat, mix, tint, type BuildingDef } from '@ah/kit';
import { FOOT, GROUND, approach, band, boulders, boxSoup, decks, oleander, reeds, soup, steps, strip, through, torrent } from './shared';

const E = 17.8;
const T = 1.35;
const W = 9;
const SLAB = 0.25;
const BEAM = 0.85;
const ZA = 6.4;
const f = through([[-E, 0], [-15.5, 0.16], [-7.2, T], [7.2, T], [15.5, 0.16], [E, 0]]);

export const concreteBridge: BuildingDef = {
  id: 'concrete-bridge',
  name: 'Concrete beam bridge',
  style: 'Post-war road engineering',
  date: '1955',
  summary:
    'After ten years of war and civil war the roads are rebuilt, in part with American money. American aid began in 1947 and the Marshall Plan followed from 1948. ' +
    'The old iron bridge gives way to the plainest thing that will carry a lorry: three straight beams and a slab, all cast in one piece on concrete walls. ' +
    'Steel rods inside take the pull that would crack plain concrete. ' +
    'It is wide enough for two lorries to pass, and it asks for no skill that a small contractor does not have.',
  materials: ['reinforced concrete', 'steel tube rails', 'asphalt'],
  modelledOn: 'Generic: the small road bridge of the 1950s, common on the country’s older roads. No one bridge was measured for it',
  lookFor: [
    { label: 'Three beams', note: 'Deep ribs under the slab, one below each side and one in the middle. A beam gains far more strength from depth than from width.', at: [4.4, 0.7, 2.2] },
    { label: 'Steel rods', note: 'Opened, a corner of the slab is off. The rods lie near the bottom of the slab, where bending stretches it.', at: [2.4, 1.35, 4.2] },
    { label: 'Tube rails', note: 'Steel pipes through short posts, enough to stop a walker but not a car.', at: [4.35, 2.2, -4.5] },
    { label: 'Roadside shrine', note: 'A small box with an oil lamp and an icon, here left blank. Families put them up in thanks for an escape, or where someone was killed. They are called kandylakia, little lamps.', at: [6.75, 1.6, 12.0] },
  ],
  influences: ['marshall-aid'],
  revisions: [
    { year: 1995, note: 'A steel crash barrier now stands inside the old rails, the road has been laid again with painted lines, and rust from the rods has begun to stain the beams. These are typical of such bridges, not recorded for one.' },
  ],
  build(b) {
    b.noCollide();
    const late = b.since(1995), open = b.cutaway, c = P.concrete, X = W / 2;
    torrent(b, { X: 8, toe: 4.7, trickle: (x) => Math.sin(x * 0.45) * 0.8 });
    decks(b, W - 0.4, f, -E, E, 20);
    for (const s of [-1, 1]) {
      const y1 = T - SLAB - BEAM;
      b.box(W, y1 - FOOT, 0.9, tint(c, -0.02), { at: [0, FOOT, s * (ZA + 0.45)], jitter: false });
      b.box(W - 0.02, SLAB + BEAM, 0.35, tint(c, -0.03), { at: [0, y1, s * (ZA + 0.72)], jitter: false });
      // the marks of the boards it was cast in
      for (const y of [-0.75, -0.4, -0.05]) b.box(W - 0.4, 0.025, 0.02, tint(c, -0.12), { at: [0, y, s * (ZA - 0.005)], jitter: false });
      for (const k of [-1, 1]) band(b, k * (X - 0.15), 0.32, Math.min(s * 7.2, s * 11), Math.max(s * 7.2, s * 11), () => -0.2, (z) => f(z) + 0.04, tint(c, 0.01), 2);
      approach(b, s, 7.25, E, W - 0.7, f, GROUND, 1.25);
    }
    // three beams with cross ribs, and the slab
    const B: number[] = [];
    for (const x of [-3.7, 0, 3.7]) boxSoup(B, x - 0.24, x + 0.24, T - SLAB - BEAM, T - SLAB, -ZA - 0.5, ZA + 0.5, true);
    for (const z of [-3.2, 0, 3.2]) boxSoup(B, -3.6, 3.6, T - SLAB - BEAM * 0.7, T - SLAB, z - 0.12, z + 0.12, true);
    soup(b, B, tint(c, -0.03));
    const [oz0, oz1, ox] = [1.6, 6.0, 0.5];
    const slab: number[] = [];
    const top = T - 0.05;
    if (!open) boxSoup(slab, -X, X, T - SLAB, top, -7.2, 7.2, true);
    else {
      boxSoup(slab, -X, X, T - SLAB, top, -7.2, oz0, true);
      boxSoup(slab, -X, X, T - SLAB, top, oz1, 7.2, true);
      boxSoup(slab, -X, ox, T - SLAB, top, oz0, oz1, true);
      boxSoup(slab, X - 0.75, X, T - SLAB, top, oz0, oz1, true);
      const R: number[] = [];
      for (const x of steps(10, ox + 0.1, X - 0.85)) boxSoup(R, x - 0.018, x + 0.018, T - 0.19, T - 0.155, oz0 - 0.02, oz1 + 0.02);
      for (const z of steps(16, oz0 + 0.12, oz1 - 0.12)) boxSoup(R, ox - 0.02, X - 0.74, T - 0.225, T - 0.19, z - 0.018, z + 0.018);
      soup(b, R, P.rust);
    }
    soup(b, slab, P.concreteWhite);
    // raised edges for walkers, and the road between them
    for (const k of [-1, 1]) band(b, k * (X - 0.37), 0.74, -10.8, 10.8, (z) => f(z) - 0.1, (z) => f(z) + 0.14, tint(P.concreteWhite, -0.02), [-10.8, -7.2, 7.2, 10.8]);
    const Z = [-E, -15.5, -7.2, oz0, oz1, 7.2, 15.5, E], road = P.tarmac;
    const r = X - 0.75;
    strip(b, -r, open ? ox : r, Z, (z) => f(z) + 0.012, road);
    if (open) { strip(b, ox, r, Z.slice(0, 4), (z) => f(z) + 0.012, road); strip(b, ox, r, Z.slice(4), (z) => f(z) + 0.012, road); }
    // tube rails
    const zs = steps(8, -10.4, 10.4);
    const R: number[] = [];
    for (const k of [-1, 1]) for (const z of zs) boxSoup(R, k * (X - 0.14) - 0.05, k * (X - 0.14) + 0.05, f(z) + 0.14, f(z) + 1.08, z - 0.05, z + 0.05);
    soup(b, R, P.steel);
    for (const k of [-1, 1]) for (const y of [0.5, 0.96]) band(b, k * (X - 0.14), 0.06, zs[0], zs[8], (z) => f(z) + y, (z) => f(z) + y + 0.06, P.steel, [-10.4, -7.2, 7.2, 10.4]);

    // the shrine
    b.box(0.5, 0.12, 0.5, P.concreteRaw, { at: [6.75, 0, 12], jitter: false });
    b.box(0.1, 1.15, 0.1, P.steel, { at: [6.75, 0.1, 12], jitter: false });
    b.box(0.46, 0.5, 0.4, P.limewash, { at: [6.75, 1.25, 12], jitter: false });
    b.gable(0.56, 0.48, 0.2, P.terracotta, { at: [6.75, 1.75, 12], jitter: false });
    b.box(0.32, 0.36, 0.02, P.windowDark, { at: [6.75, 1.31, 12.21], jitter: false, glow: false });
    b.box(0.05, 0.08, 0.03, P.windowLit, { at: [6.7, 1.34, 12.22], jitter: false });
    b.box(0.03, 0.2, 0.03, P.iron, { at: [6.75, 1.93, 12], jitter: false });
    b.box(0.13, 0.03, 0.03, P.iron, { at: [6.75, 2.04, 12], jitter: false });

    boulders(b, [[6.2, 1.8, 0.45], [7.0, -2.2, 0.5], [-6.0, 2.0, 0.42], [-6.8, -1.9, 0.5], [5.8, -4.9, 0.4], [-5.8, 4.9, 0.4]], 4.7);
    reeds(b, 6.6, -0.5, 6);
    reeds(b, -6.6, 0.7, 6);
    oleander(b, 6.8, 8.6, 1.4);
    oleander(b, -6.7, -9.0, 1.7);
    oleander(b, -6.9, 12.4, 1.3);
    goat(b, [6.6, 0.03, -11.6], 0.6, { grazing: true });

    // last, what changed in the 1990s, and the traffic, which keeps right
    if (late) {
      for (const k of [-1, 1]) {
        const x = k * (X - 0.72), p: number[] = [];
        for (const z of steps(12, -13, 13)) boxSoup(p, x - 0.05, x + 0.05, f(z), f(z) + 0.7, z - 0.05, z + 0.05);
        soup(b, p, P.giSheet);
        band(b, x - k * 0.08, 0.07, -13.4, 13.4, (z) => f(z) + 0.44, (z) => f(z) + 0.76, P.giSheet, [-13.4, -7.2, 7.2, 13.4]);
        // rust creeping up from the rods along the foot of the outer beams
        const S: number[] = [], y = T - SLAB - BEAM + 0.01, sx = k * 3.955;
        for (const [z, w, h] of [[-4.4, 0.5, 0.2], [-3.9, 0.3, 0.32], [-0.9, 0.6, 0.24], [-0.4, 0.35, 0.13], [2.4, 0.45, 0.3], [2.9, 0.5, 0.16]]) S.push(sx, y, z + k * 0.6 - w, sx, y, z + k * 0.6 + w, sx, y + h, z + k * 0.6 + w * 0.2);
        soup(b, S, mix(c, P.rust, 0.55));
      }
      for (const [z0, z1] of [[-15.4, -12.4], [-10.4, -7.4], [-5.4, -2.4], [7.4, 10.4], [12.4, 15.4]]) strip(b, -0.07, 0.07, [z0, z1], (z) => f(z) + 0.024, P.white);
      for (const k of [-1, 1]) strip(b, k * 3.25 - 0.06, k * 3.25 + 0.06, open && k > 0 ? [-E, -15.5, -7.2, oz0] : Z, (z) => f(z) + 0.024, P.white);
      car(b, 'modern', P.white, [-1.8, T + 0.02, 1.5], 0);
      car(b, 'modern', P.doorRed, [1.8, T + 0.02, -3.2], Math.PI);
    } else {
      bus(b, [-1.8, T + 0.02, 0.6], 0, {});
      car(b, 'sixties', mix(P.shutterGreen, P.white, 0.4), [1.8, T + 0.02, -3.4], Math.PI);
    }
  },
};
