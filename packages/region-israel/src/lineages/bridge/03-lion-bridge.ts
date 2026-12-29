import { P, camel, car, donkey, mix, tint, type BuildingDef } from '@ah/kit';
import { FOOT, archedBody, band, boulders, boxSoup, cutwater, decks, hump, paving, quad, reeds, rough, soup, steps, tamariskBush, strip, wadi } from './shared';

const W = 10;
const E = 21.5; // where the road comes down to the ground
const ZP = 15; // the ends of the parapets: 30 m of bridge
const f = hump(2.3, 6, E);
const PH = 0.95;
const arches = [
  { z: -6.05, a: 1.95, ys: -1.05, rise: 2.15 },
  { z: 0, a: 2.75, ys: -1.05, rise: 2.95 },
  { z: 6.05, a: 1.95, ys: -1.05, rise: 2.15 },
];
const PIER = 3.425; // centre of each pier
const parapet = (z: number) => f(z) + (Math.abs(z) <= ZP ? PH : 0);

export const lionBridge: BuildingDef = {
  id: 'lion-bridge',
  name: 'The sultan’s bridge',
  style: 'Mamluk',
  date: '1273',
  summary:
    'The Mamluk sultan Baybars rules from Cairo and needs Damascus within reach of his couriers and his army, so the road between them gets bridges that a flood cannot stop. ' +
    'This one has three pointed arches on two thick piers, and a roadway that rises gently to the middle. An inscription on each face, between two lions, names him and gives the date, the year 671 of the Muslim calendar. ' +
    'Many of its blocks seem to have come from the Crusader cathedral of Saint George at Lydda, broken down in the wars of the century before. ' +
    'The bridge at Lod still carries a road, seven and a half centuries later.',
  materials: ['limestone blocks, many reused', 'rubble and lime mortar', 'fine limestone panels'],
  modelledOn:
    'Jisr Jindas, on the wadi north of Lod, built in AH 671 (March or April 1273) for Baybars under the oversight of Ala al-Din Ali al-Suwwaq (the name is also read al-Sawwaq). The arches, the width, the panel and the lions follow it at about full size; heights and parapets are estimates, and its position over a narrower bed is ours',
  lookFor: [
    { label: 'Pointed arch', note: 'The middle arch is the widest, 5.5 m. A pointed arch pushes outward less than a round one of the same span, so the piers are under less strain.', at: [5.2, 1.6, 0] },
    { label: 'Inscription and lions', note: 'A carved panel between two lions, on both faces. The lion, which some call a panther, was the badge of Baybars; on the bridge it holds a paw over a small animal, taken to be a rat. Here the lions are plain blocks and the letters only strokes.', at: [5.35, 2.75, 1.0] },
    { label: 'Cutwater', note: 'Each pier has a pointed nose towards the hills, where the floods come from.', at: [6.7, 0.1, PIER] },
    { label: 'Reused blocks', note: 'Paler, finer stones scattered in the faces stand for those taken from the cathedral. The French scholar Charles Clermont-Ganneau, who saw the bridge in 1871, judged most of its stone to be Crusader work.', at: [5.15, 1.35, 9.3] },
    { label: 'Hump', note: 'The road climbs to clear the middle arch and sheds rain to both ends. Low solid parapets keep animals from going over.', at: [0, 2.5, 0] },
  ],
  influences: ['mamluk-manner'],
  revisions: [
    { year: 1870, note: 'The parapets have been mended and the way spread with broken stone for wheeled traffic, which came back to this road after the carriage road from Jaffa to Jerusalem was made in the late 1860s. The repair is typical, not recorded.' },
    { year: 1920, note: 'Under the British Mandate the roadway is surfaced with tar, and iron rails are set on the parapets for safety. The date and the details are typical of the time, not recorded.' },
    { year: 1990, note: 'The bridge carries a busy town road: it has lamps, painted lines and a road sign. The year is a round one, not a record. Its name in Arabic, Jisr Jindas, comes from a village that stood beside it.' },
  ],
  build(b) {
    b.noCollide();
    const [c19, c20, now] = [b.since(1870), b.since(1920), b.since(1990)];
    const st = tint(P.mizziLimestone, -0.015);
    const pale = P.melekeLimestone;
    wadi(b, { X: 9, toe: 4.5, trickle: (x) => Math.sin(x * 0.45) * 0.6 });
    decks(b, W - 1, f, -E, E, 28);
    archedBody(b, {
      w: W, z0: -E, z1: E, road: f, top: (z) => (Math.abs(z) <= ZP ? parapet(z) : f(z)), arches,
      ring: 0.42, course: 0.4, stone: 0.92, color: st, blocks: [st, tint(st, 0.015), tint(st, -0.02), mix(st, P.fieldStone, 0.4), st, tint(st, 0.02), tint(pale, 0.02)], voussoir: tint(pale, -0.02), seed: 5,
    });
    for (const s of [-1, 1]) {
      cutwater(b, W / 2, s * PIER, 0.72, 1.75, 0.3, 1.3, 0.4, tint(st, 0.01));
      b.box(W + 0.4, -0.92 - FOOT, 1.75, tint(st, -0.05), { at: [0.1, FOOT, s * PIER], jitter: false });
    }
    // the parapets, their outer faces already laid with the wall below
    const zs = steps(16, -ZP, ZP);
    b.sym((k) => band(b, k * (W / 2 - 0.22), 0.44, -ZP, ZP, (z) => f(z) - 0.1, (z) => f(z) + PH, tint(st, -0.03), zs));

    // on each face: a framed panel between two lions
    for (const k of [-1, 1]) {
      const x = (d: number) => k * (W / 2 + d);
      const slab = (T: number[], d0: number, d1: number, y0: number, y1: number, z0: number, z1: number) => boxSoup(T, Math.min(x(d0), x(d1)), Math.max(x(d0), x(d1)), y0, y1, z0, z1, true);
      const [frame, field, ink, lion]: number[][] = [[], [], [], []];
      const [y0, y1, hw] = [2.36, 3.06, 1.3];
      slab(field, 0, 0.09, y0, y1, -hw, hw);
      slab(frame, 0, 0.15, y0 - 0.08, y0, -hw - 0.08, hw + 0.08);
      slab(frame, 0, 0.15, y1, y1 + 0.08, -hw - 0.08, hw + 0.08);
      for (const s of [-1, 1]) slab(frame, 0, 0.15, y0, y1, s * (hw + 0.04) - 0.04, s * (hw + 0.04) + 0.04);
      for (let r = 0; r < 4; r++) {
        const y = y0 + 0.07 + r * 0.165;
        for (let z = -hw + 0.1; z < hw - 0.12;) {
          const q = rough(z * 3, r + 1);
          const [w, h] = q > 0.35 ? [0.14, 0.035] : [0.035, 0.08 + (q + 1) * 0.035];
          quad(ink, [x(0.1), y, z], [x(0.1), y, z + w], [x(0.1), y + h, z + w], [x(0.1), y + h, z]);
          z += w + 0.045;
        }
      }
      for (const s of [-1, 1]) {
        // a low block for the body, a smaller one for the head, turned to the panel
        const at = (a: number, c: number): [number, number] => (s > 0 ? [a, c] : [-c, -a]);
        slab(lion, 0, 0.17, 2.34, 2.8, ...at(1.85, 2.75));
        slab(lion, 0, 0.23, 2.52, 3.02, ...at(1.5, 1.96));
      }
      soup(b, frame, tint(pale, -0.03));
      soup(b, field, tint(pale, 0.03));
      soup(b, ink, tint(st, -0.33));
      soup(b, lion, tint(pale, 0.04));
    }

    boulders(b, [[7.6, 1.4, 0.4], [6.4, -1.7, 0.35], [-6.3, 2.2, 0.55], [-7.3, -1.7, 0.42], [-6.2, -3.6, 0.5], [7.6, -4.6, 0.5], [7.4, 5.0, 0.42], [-7.5, 4.6, 0.4]], 4.5);
    reeds(b, 7.7, -2.6, 6);
    reeds(b, -6.6, -2.7);
    reeds(b, -7.4, 1.0, 5);
    tamariskBush(b, 7.3, -8.6, 2.8);
    tamariskBush(b, -7.2, 9.4, 2.3);

    // last, what changes: the roadway, the coping, and what is on the bridge
    if (!c19) {
      paving(b, W - 0.95, -E, E, f, 1.25, [P.fieldStone, tint(st, -0.02), mix(st, P.earth, 0.25)], mix(P.earth, st, 0.35), 0.03);
      camel(b, [-1.9, f(1) + 0.03, 1], 0, { load: true });
      camel(b, [-1.7, f(-3.6) + 0.03, -3.6], 0, { load: P.reedMat });
      donkey(b, [2.1, f(-9) + 0.03, -9], Math.PI, { panniers: true });
    } else {
      strip(b, -W / 2 + 0.44, W / 2 - 0.44, steps(18, -E, E), (z) => f(z) + 0.02, c20 ? tint(P.gravel, -0.03) : tint(P.gravel, 0.03));
      b.sym((k) => band(b, k * (W / 2 - 0.22), 0.56, -ZP - 0.06, ZP + 0.06, (z) => f(z) + PH, (z) => f(z) + PH + 0.12, mix(P.kurkarSandstone, pale, 0.7), zs));
    }
    if (c19 && !c20) {
      for (const x of [-0.8, 0.8]) strip(b, x - 0.2, x + 0.2, steps(18, -E, E), (z) => f(z) + 0.035, tint(P.earth, 0.12));
      camel(b, [-2.6, f(4) + 0.03, 4], 0, { load: true });
      donkey(b, [2.4, f(-6) + 0.03, -6], Math.PI, { panniers: P.goatHair });
    }
    if (c20) {
      strip(b, -3.6, 3.6, steps(18, -E, E), (z) => f(z) + 0.05, now ? P.tarmac : tint(P.tarmac, 0.07));
      const rail = steps(12, -ZP + 0.3, ZP - 0.3);
      b.sym((k) => {
        const T: number[] = [];
        const x = k * (W / 2 - 0.22);
        for (const z of rail) boxSoup(T, x - 0.03, x + 0.03, f(z) + PH + 0.1, f(z) + PH + 0.62, z - 0.03, z + 0.03);
        soup(b, T, P.iron);
        for (const y of [0.32, 0.6]) band(b, x, 0.045, rail[0], rail[12], (z) => f(z) + PH + y, (z) => f(z) + PH + y + 0.045, P.iron, rail);
      });
      const [style, z] = now ? (['modern', 5] as const) : (['thirties', 7] as const);
      const sl = f(z - 0.5) - f(z + 0.5);
      b.group({ at: [1.75, f(z) + 0.05, z], rot: [sl, 0, 0] }, () => car(b, style, now ? P.white : P.doorGreenLevant, [0, 0, 0], Math.PI));
    }
    if (now) {
      const T: number[] = [];
      for (let z = -20; z < 20.5; z += 3) for (const [p, q] of [[z - 0.75, z], [z, z + 0.75]]) quad(T, [-0.06, f(p) + 0.065, p], [-0.06, f(q) + 0.065, q], [0.06, f(q) + 0.065, q], [0.06, f(p) + 0.065, p]);
      soup(b, T, P.white);
      b.sym((k) => strip(b, k * 3.4 - 0.05, k * 3.4 + 0.05, steps(18, -E, E), (z) => f(z) + 0.062, P.white));
      // the kit's lamp throws one level pool of light, which a sloping road would cut in two: three small ones instead
      for (const k of [-1, 1]) {
        const [x, z] = [k * 4.1, -k * 10];
        const y = f(z) + 7.4;
        b.cyl(0.09, 7.5, P.steel, { at: [x, f(z), z], rTop: 0.06, segs: 6, jitter: false });
        b.box(1.6, 0.08, 0.1, P.steel, { at: [x - k * 0.7, y + 0.08, z], jitter: false });
        b.box(0.6, 0.1, 0.24, P.aluminium, { at: [x - k * 1.35, y, z], jitter: false });
        b.box(0.5, 0.03, 0.18, P.windowLit, { at: [x - k * 1.35, y - 0.03, z], jitter: false });
        for (const d of [-3.4, 0, 3.4]) b.light([k * 1.6, f(z + d) + 0.22, z + d], d ? 2.6 : 3, 0xffe0b0);
      }
      b.cyl(0.05, 2.7, P.steel, { at: [4.45, f(17.5), 17.5], segs: 6, jitter: false });
      b.box(1.3, 0.75, 0.05, P.shinkansenBlue, { at: [4.45, 1.9 + f(17.5), 17.55], jitter: false });
    }
  },
};
