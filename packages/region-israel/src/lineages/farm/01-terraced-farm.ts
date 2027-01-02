import { P, cisternHead, donkey, goat, mix, oliveTree, roofRoller, sheep, tabun, tint, vineRow, waterJars, type Builder, type BuildingDef } from '@ah/kit';
import { Mass, SHADE, dryWall, roundWall, type V } from './shared';

/** The three terraces: the line of each front wall and the height of its top. */
const STEPS = [{ z: 8, y: 1.2 }, { z: -3.4, y: 2.3 }, { z: -9.4, y: 3.4 }] as const;
const BACK = -14.2; // where the topmost terrace runs out into the slope
/** Half the width of the hill at height y. */
const half = (y: number) => 17.8 - y * 0.9;

/** The stepped slope the farm stands on. Once the farm is left (`left`) its walls have slumped and grass covers the beds. */
export function terraces(b: Builder, stone: number, left = false): void {
  const earth = left ? P.summerGrass : tint(P.rendzinaSoil, -0.03), field = left ? P.summerGrass : mix(P.terraRossa, P.rendzinaSoil, 0.45), bank = P.bathaScrub;
  const T3 = STEPS[2];

  // ---- the hill: three level beds, each behind its wall, its ends running out in a scrubby slope
  const H = new Mass();
  H.floor(-17.8, 5.6, 8, 17.8, 0.03, P.summerGrass);
  H.floor(13.2, 17.8, 8, 17.8, 0.03, P.summerGrass);
  H.floor(5.6, 13.2, 16.6, 17.8, 0.03, P.summerGrass);
  STEPS.forEach((s, i) => {
    const z1 = s.z, z0 = STEPS[i + 1]?.z ?? BACK, X = half(s.y);
    H.floor(-X, X, z0, z1, s.y, i === 0 ? earth : field);
    H.face([[-17.8, 0, z1], [17.8, 0, z1], [X, s.y, z1], [-X, s.y, z1]], tint(stone, -0.14));
    for (const k of [-1, 1]) H.face([[k * X, s.y, z1], [k * 17.8, 0, z1], [k * 17.8, 0, z0], [k * X, s.y, z0]], bank);
  });
  const X3 = half(T3.y);
  H.face([[-X3, T3.y, BACK], [X3, T3.y, BACK], [17.8, 0, -17.8], [-17.8, 0, -17.8]], bank);
  for (const k of [-1, 1]) H.tri([k * X3, T3.y, BACK], [k * 17.8, 0, BACK], [k * 17.8, 0, -17.8], bank);
  H.put(b);

  // scrub on the slope behind
  for (const [x, k, r] of [[-13, 0.3, 0.8], [-8.5, 0.6, 0.6], [-2.5, 0.35, 0.9], [4, 0.65, 0.7], [8.2, 0.3, 0.6], [13.5, 0.55, 0.9]] as const) b.blob(r, tint(P.bathaScrub, -0.05), { at: [x, T3.y * (1 - k), BACK - 3.6 * k], stretch: [1.3, 0.6, 1.1], detail: 0 });
}

/** About 720 to 586 BC: a pillared house and its yard on a stepped slope of olives and vines. */
export const terracedFarm: BuildingDef = {
  id: 'terraced-farm',
  name: 'Terraced hill farm',
  style: 'Late Iron Age',
  date: 'about 700 BC',
  summary:
    'One family’s farm outside the walls. The slope has been cut into steps, each held up by a wall of stones picked off the field, so that rain soaks in and soil stays for vines, olives and a little barley. ' +
    'The house is the pillared one of the towns with a walled yard beside it; the grapes were trodden in a press cut in the rock below. ' +
    'Single farms were rare before the eighth century BC. Round Jerusalem they were most numerous in the seventh. In the foothills east of Lod many are thought to have been founded only after the Assyrians conquered the kingdom of Israel about 720 BC, though the date is debated. ' +
    'What survives is footings, presses, cisterns and terrace walls. Terraces are hard to date, since they were rebuilt for as long as they were farmed; most of those tested near Jerusalem proved to be far later than this. This is an invented example.',
  materials: ['field stone laid dry', 'sun-dried mud brick and mud plaster', 'timber, brush and rolled earth', 'rock-cut chalk'],
  lookFor: [
    { label: 'Terrace wall', note: 'Unmortared stones hold back a bed of earth over rubble. Water seeps out between them, so that the wall is not pushed over in a wet winter.', at: [3.5, 0.7, 8.15] },
    { label: 'Four-room house', note: 'Two rows of stone posts divide the front into three; a broad room lies across the back. Here the middle space is left open to the sky, which is one of two views held.', at: [-9.6, 3.4, 6.5] },
    { label: 'Rock-cut wine press', note: 'Grapes were trodden with bare feet on the shallow floor and the juice ran through a channel into the round vat.', at: [9.4, 0.7, 13.2] },
    { label: 'Watch hut', note: 'A ring of stones under a roof of brush. Somebody slept here when the grapes were ripe, to keep off foxes, birds and thieves.', at: [11.6, 5.3, -11.4] },
    { label: 'Cistern and oven', note: 'Rain from the yard and roof ran into a plastered hollow in the rock. The clay oven stands in the open, out of the way of the straw.', at: [0.4, 1.9, 1.4] },
  ],
  modelledOn: 'Generic, after farms excavated and surveyed round Jerusalem and in the foothills east of Lod. None is known beneath this invented town.',
  revisions: [{ year: -586, note: 'The farm has been left. The roofs have fallen in, the vines and olives are gone, and grass grows over the beds; the terrace walls still hold most of the earth.' }],
  build(b) {
    const stone = b.pick([P.fieldStone, tint(P.fieldStone, 0.03), P.mizziLimestone]);
    const mud = b.pick([P.mudPlasterLevant, tint(P.mudPlasterLevant, -0.025), tint(P.mudPlasterLevant, 0.02)]);
    const earth = tint(P.rendzinaSoil, -0.03);
    const [T1, T2, T3] = STEPS;
    // (a ruin is cut off at a ragged height: it would take the terraces too, so scenery.ts draws those under it)
    const left = b.since(-586);

    if (!left) terraces(b, stone);
    STEPS.forEach((s, i) => {
      const low = STEPS[i - 1]?.y ?? 0, X = half(s.y), z0 = STEPS[i + 1]?.z ?? BACK;
      if (!left) b.ashlar(X * 2, s.y - low + 0.12, 0.4, stone, { at: [0, low, s.z - 0.1], manner: 'rubble', only: ['+z'], stones: 62, course: 0.4, stone: 0.6, seed: i + 2, top: tint(stone, -0.03), jitter: false });
      b.deck(X * 2, s.z - z0, s.y, { at: [0, 0, (s.z + z0) / 2] });
    });

    // ---- the ways up
    const steps = (x: number, z: number, y0: number, h: number) => {
      b.stairs(1.5, h, 1.9, 5, tint(stone, 0.03), { at: [x, y0, z + 0.95] });
      for (let i = 0; i < 5; i++) b.deck(1.5, 0.38, y0 + (h * (i + 1)) / 5, { at: [x, 0, z + 1.9 - 0.38 * (i + 0.5)] });
    };
    steps(-1.6, T1.z + 0.1, 0, T1.y);
    steps(9, T2.z + 0.1, T1.y, T2.y - T1.y);
    steps(5, T3.z + 0.1, T2.y, T3.y - T2.y);

    // ---- the house, 8 by 9 m: wings and a broad room round a middle left open
    const hx = -9.7, hz = 1.75;
    b.group({ at: [hx, T1.y, hz] }, () => {
      const X = 4, Z = 4.5, t = 0.55, low = 2.45, top = 4.5, zb = -1.9, px = 1.35;
      const wall = { manner: 'rubble' as const, upper: { from: 0.95, color: mud }, stones: 60, jitter: false };
      b.box(X * 2 - 0.3, 0.06, Z * 2 - 0.3, tint(earth, 0.03));
      b.sym((s) => {
        const side = s > 0 ? ('+x' as const) : ('-x' as const);
        b.ashlar(t, low, Z - zb, stone, { at: [s * (X - t / 2), 0, (Z + zb) / 2], ...wall, only: [side], openings: [{ side, x: 0, sill: 1.6, w: 0.4, h: 0.45, reveal: 0.2, color: SHADE }] });
        b.box(X - px + 0.2, 0.28, Z - zb, mud, { at: [s * (X + px - 0.2) / 2, low, (Z + zb) / 2], jitter: false });
        b.box(0.24, 0.32, Z - zb, mud, { at: [s * (X - 0.12), low + 0.28, (Z + zb) / 2], jitter: false });
        b.box(X - px - 0.04, 0.32, 0.24, mud, { at: [s * (X + px - 0.2) / 2, low + 0.28, Z - 0.12], jitter: false });
        b.pillarRow(Z - t - zb, low - 0.24, stone, { at: [s * px, 0.05, (Z - t + zb) / 2], axis: 'z', n: 4, size: 0.4, between: s > 0 ? 'troughs' : 'wall', gaps: [s > 0 ? 0 : 1], lintel: 'timber', seed: s + 3 });
      });
      b.ashlar(X * 2, low, t, stone, { at: [0, 0, Z - t / 2], ...wall, only: ['+z', '-z'], openings: [{ w: 1, h: 1.75, through: true }] });
      b.box(1.5, 0.16, t + 0.06, P.cedarBeam, { at: [0, 1.75, Z - t / 2] });
      // the broad room, with the family's room over it
      b.ashlar(X * 2, top, Z + zb, stone, {
        at: [0, 0, (-Z + zb) / 2], ...wall, stones: 70, only: ['-z', '+x', '-x', '+z'],
        openings: [{ w: 0.9, h: 1.75 }, { x: 0.95, sill: low + 0.3, w: 0.8, h: 1.45, color: SHADE }, { side: '-z', x: -2, sill: 3.2, w: 0.45, h: 0.5 }, { side: '-z', x: 2, sill: 3.2, w: 0.45, h: 0.5 }, { side: '+x', sill: 3.2, w: 0.45, h: 0.5 }, { side: '-x', sill: 3.2, w: 0.45, h: 0.5 }],
      });
      b.mudRoof(X * 2, Z + zb, mud, { at: [0, top, (-Z + zb) / 2], logs: 0.22, spacing: 0.8, parapet: 0.35, only: ['+z'], logColor: P.cedarBeam });
      const L = new Mass();
      for (const x of [0.72, 1.16]) L.rod([x, 0.06, zb + 1.2], [x, low + 1.1, zb + 0.12], 0.09, P.cedarBeam);
      for (let i = 1; i < 9; i++) L.rod([0.7, 0.06 + (low + 1.04) * (i / 9), zb + 1.2 - 1.08 * (i / 9)], [1.18, 0.06 + (low + 1.04) * (i / 9), zb + 1.2 - 1.08 * (i / 9)], 0.06, P.cedarBeam);
      // figs and grain spread to dry on the low roof
      L.floor(-3.5, -1.8, 0.6, 3.4, low + 0.31, tint(P.barleyField, -0.04));
      L.put(b);
      roofRoller(b, [2.7, low + 0.29, 2.4], 0.4);
    });
    b.collider(0.55, 9, { at: [hx - 3.7, 0, hz] });
    b.collider(0.55, 9, { at: [hx + 3.7, 0, hz] });
    b.collider(8, 2.6, { at: [hx, 0, hz - 3.2] });
    for (const s of [-1, 1]) b.collider(3.4, 0.55, { at: [hx + s * 2.25, 0, hz + 4.2] });

    // ---- the yard to the right of it: wall, pen, oven, cistern
    const D = new Mass(), y = T1.y;
    dryWall(D, [[-14.6, 7.5], [-2.7, 7.5]], 1.25, 0.5, stone, 3, y);
    dryWall(D, [[-0.5, 7.5], [6.2, 7.5], [6.2, -3.1]], 1.25, 0.5, stone, 4, y);
    dryWall(D, [[-14.6, 7.5], [-14.6, 6.2]], 1.25, 0.5, stone, 5, y);
    // the pen, half under a roof of brush
    dryWall(D, [[1.6, -3], [1.6, 0.9], [3.6, 0.9]], 1, 0.42, tint(stone, 0.02), 6, y);
    D.lean(1.4, 6.1, -3.1, -0.8, y + 1.75, y + 2.05, tint(P.thatch, -0.08));
    for (const x of [1.6, 3.8, 5.9]) D.rod([x, y, -0.9], [x, y + 1.78, -0.9], 0.13, P.cedarBeam);
    // a loom-weighted cloth drying, and stacked firewood
    for (let i = 0; i < 5; i++) D.rod([-5.1, y + 0.1 + i * 0.13, -1.5 + (i % 2) * 0.1], [-3.4, y + 0.1 + i * 0.13, -1.6 + (i % 2) * 0.1], 0.14, P.bark);
    D.put(b);
    b.collider(11.9, 0.5, { at: [-8.65, 0, 7.5] });
    b.collider(6.7, 0.5, { at: [2.85, 0, 7.5] });
    b.collider(0.5, 10.6, { at: [6.2, 0, 2.2] });
    cisternHead(b, [0.4, y, 1.6], 0.2, { r: 0.42, h: 0.45, color: tint(stone, 0.05) });
    if (!left) tabun(b, [-3.3, y, 3.4], 0.5, { r: 0.6, color: tint(mud, -0.06), lit: true });
    if (!left) b.light([-3.3, y, 4.2], 2.6, 0xff9a50);
    if (!left) waterJars(b, [-5, y, 1.2], Math.PI / 2, { kind: 'zir', n: 3 });
    if (!left) for (const [x, z, r] of [[3.2, -0.2, 0.6], [4.8, 0.4, 2.7]] as const) goat(b, [x, y, z], r);
    if (!left) donkey(b, [3.8, y, 5], -1.1);

    // ---- vines and olives on the beds
    if (!left) {
    const seedOf = (i: number) => b.seed * 7 + i;
    for (const [i, z] of [-5.2, -7.6].entries()) vineRow(b, 13, [-7.4, T2.y, z], 0, { spacing: 1.9, seed: seedOf(i) });
    oliveTree(b, 4, [10.4, T1.y, 3.9], { seed: seedOf(2) });
    oliveTree(b, 4.2, [11.4, T2.y, -6.8], { seed: seedOf(3), ancient: true });
    oliveTree(b, 3.7, [1.8, T2.y, -6.8], { seed: seedOf(4) });
    vineRow(b, 12, [-5.6, T3.y, -11.6], 0, { spacing: 1.9, seed: seedOf(5) });
    oliveTree(b, 3.6, [3.2, T3.y, -12], { seed: seedOf(6) });
    }

    // ---- the watch hut
    const W = new Mass(), wx = 11.6, wz = -11.6;
    roundWall(W, wx, T3.y, wz, 1.5, 1.35, 1.6, stone, { segs: 14, course: 0.4, seed: 8, door: { a: 0.45, h: 1.3, k: 2 } });
    W.turn([[1.95, -0.05], [1.0, 0.45], [0, 0.62]], 9, wx, T3.y + 1.6, wz, tint(P.thatch, -0.1));
    for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.2, p: V = [wx + Math.sin(a) * 2.15, T3.y + 1.5, wz + Math.cos(a) * 2.15]; W.rod(p, [wx - Math.sin(a) * 0.3, T3.y + 2.3, wz - Math.cos(a) * 0.3], 0.08, tint(P.oliveLeaf, -0.1)); }
    W.put(b);
    b.collider(2.8, 2.8, { at: [wx, 0, wz] });

    // ---- below the terraces: the press in the bare rock, barley, and sheep on the stubble
    b.winePress(3.2, 4.2, { at: [9.4, 0, 12.8], form: 'rock' });
    const F = new Mass();
    if (!left) F.floor(-16.6, -3.4, 10.4, 17, 0.045, P.barleyField);
    if (!left) for (let i = 0; i < 9; i++) F.box(-16.4, -3.6, 0.04, 0.42, 10.7 + i * 0.7, 11.1 + i * 0.7, i % 2 ? P.barleyField : tint(P.barleyField, 0.03));
    if (!left) F.put(b);
    if (!left) for (const [x, z, r] of [[1.4, 14.6, 1.2], [3, 16, 2.2]] as const) sheep(b, [x, 0.03, z], r, { grazing: true });
  },
};
