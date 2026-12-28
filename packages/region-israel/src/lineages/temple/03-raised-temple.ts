import { P, goat, mix, tint, waterJars, type BuildingDef } from '@ah/kit';
import { flame, hash, heap, offeringStand, rowZ, stoneRow } from './shared';

export const raisedTemple: BuildingDef = {
  id: 'raised-temple',
  name: 'Temple with a raised shrine',
  style: 'Late Bronze Age, Canaanite with Egyptian details',
  date: 'about 1350 BC',
  summary:
    'Canaan now belongs to the kings of Egypt, and local temples borrow from the Nile: painted plaster, columns with a plant-shaped head, a flight of steps up to the holy place at the back. The plan, with its benches for offerings, stays Canaanite. ' +
    'Temples of this age have been excavated at Lachish, one in the old moat below the mound and one on its summit, and at Beth Shean, where Egypt kept a garrison. None is known at Gezer. ' +
    'Offerings were found in heaps: bowls, jars, beads and bones of young sheep and goats. Beth Shean has carved stones that name gods in Egyptian; for a temple in a town like this one the god is not known. ' +
    'The old stones are shown still standing, half buried. That is a guess: when they were covered is not recorded.',
  materials: ['mud brick', 'field stone footings', 'whitewash and paint', 'cedar', 'limestone column bases'],
  influences: ['egyptian-rule'],
  modelledOn:
    'Generic, after the temple on the summit of Lachish (David Ussishkin’s excavations, 1973 to 1994), its Fosse Temples (James Starkey, 1930s) and the temples of Beth Shean. The walls above the footings, the outside paint and the form of the wooden columns are worked out from fragments and from Egypt.',
  lookFor: [
    { label: 'Steps to the raised shrine', note: 'Seven steps lead from the hall to a small room at the back. A raised holy place is found at Lachish and Beth Shean, and in Egypt.', at: [0, 1.0, -11.6] },
    { label: 'Painted columns', note: 'Two wooden columns on stone bases carry the roof, painted like a bundle of papyrus in the Egyptian manner.', at: [2.1, 3.9, -7.6] },
    { label: 'Benches and stands', note: 'Offerings were set on low benches round the walls and on tall pottery stands.', at: [-4.0, 0.7, -7.5] },
    { label: 'Painted band', note: 'Lines of red, blue and ochre on whitewash. Scraps of painted plaster were found at Lachish; their place on the wall is a guess.', at: [3.6, 4.45, -3.5] },
    { label: 'Old stones', note: 'The row of the earlier high place, here up to its waist in the rubbish of the old town.', at: [4.9, 2.55, 5.95] },
  ],
  build(b) {
    const q = { jitter: false as const }, stone = P.fieldStone, white = mix(P.limePlasterLevant, P.mudPlasterLevant, 0.12), mud = P.mudPlasterLevant;
    const X = 5.3, t = 0.8, H = 5, zf = -3.8, zs = -12.6, zb = -16.5; // hall 9 by 8 m; the shrine behind it
    const up = 1.4, Hs = 6.1;
    const wall = { manner: 'rubble' as const, upper: { from: 0.7, color: white }, course: 0.36, ...q };

    // ---- the old stones first, exactly where they stood, and the earth that has gathered round them
    stoneRow(b, 0.1);
    heap(b, -12.6, 12.6, 2.3, 11.8, 32, 13, mix(P.rendzinaSoil, P.mudBrickCanaan, 0.45), (x, z) => {
      const r = Math.hypot((Math.abs(x) > 6 ? (Math.abs(x) - 6) / 6.4 : 0), (z - rowZ(x) - 0.4) / (z > rowZ(x) + 0.4 ? 5 : 3.6)), v = Math.max(0, 1 - r);
      const edge = Math.abs(x) > 12.5 || z < 2.35 || z > 11.75;
      return edge || v === 0 ? -0.05 : (0.7 + 0.6 * Math.min(1, Math.abs(x) / 5)) * v * v * (3 - 2 * v) * (0.85 + 0.25 * hash(Math.round(x * 5), Math.round(z * 5)));
    });

    // ---- the hall and the shrine
    b.box(X * 2 - t, 0.1, zf - zs - 0.2, tint(white, -0.06), { at: [0, 0, (zf + zs) / 2], ...q });
    b.sym((s) => {
      const side = s > 0 ? ('+x' as const) : ('-x' as const);
      b.ashlar(t, H, zf - zs - t, stone, { at: [s * (X - t / 2), 0, (zf + zs - t) / 2], ...wall, stones: 50, only: [side], openings: [-2, 1.8].map((x) => ({ side, x, sill: 3.3, w: 0.5, h: 0.6, reveal: 0.35, color: tint(mud, -0.42) })), seed: 31 + s });
      b.ashlar(X - 0.95, H, t, stone, { at: [s * (X + 0.95) / 2, 0, zf - t / 2], ...wall, stones: 26, only: ['+z'], seed: 33 + s });
      b.ashlar(t, Hs, zs - zb, stone, { at: [s * (3.6 - t / 2), 0, (zs + zb) / 2], ...wall, stones: 24, only: [side], seed: 36 + s });
      // the wall between hall and shrine, open in the middle above the steps
      b.box(X - 1.2 - t, H, 0.6, white, { at: [s * (X - t + 1.2) / 2, 0, zs + 0.3], ...q });
      b.box(X - 3.6, H, 0.7, white, { at: [s * (X + 3.6) / 2, 0, zs - 0.05], ...q });
    });
    b.box(2.4, H - 4, 0.6, white, { at: [0, 4, zs + 0.3], ...q });
    b.box(2.9, 0.26, 0.7, P.cedarBeam, { at: [0, 3.78, zs + 0.3], ...q });
    b.ashlar(7.2, Hs, 0.7, stone, { at: [0, 0, zb + 0.35], ...wall, stones: 40, only: ['-z'], seed: 39 });
    // the doorway: stone jambs and lintel, cedar leaves standing open
    b.box(1.9, H - 2.7, t, white, { at: [0, 2.7, zf - t / 2], ...q });
    b.sym((s) => {
      b.box(0.28, 2.45, t + 0.16, P.melekeLimestone, { at: [s * 0.86, 0, zf - t / 2], ...q });
      b.box(0.72, 2.35, 0.08, P.cedarBeam, { at: [s * 0.75, 0.08, zf - t - 0.4], rotY: s * 1.45, ...q });
    });
    b.box(2.3, 0.36, t + 0.18, P.melekeLimestone, { at: [0, 2.42, zf - t / 2], ...q });
    b.box(1.6, 0.12, t + 0.4, P.melekeLimestone, { at: [0, 0.02, zf - t / 2 + 0.1], ...q });
    // ---- the painted bands
    const bands: [number, number, number][] = [[4.2, 0.12, P.reliefRed], [4.36, 0.2, P.egyptianBlue], [4.6, 0.12, P.reliefYellow]];
    for (const [y, h, c0] of bands) {
      const c = mix(c0, white, 0.18);
      b.box(X * 2 + 0.08, h, 0.05, c, { at: [0, y, zf + 0.015], ...q });
      b.sym((s) => b.box(0.05, h, zf - zs, c, { at: [s * (X + 0.015), y, (zf + zs) / 2], ...q }));
    }
    b.sym((s) => b.box(0.05, 2.95, 0.18, mix(P.reliefRed, white, 0.2), { at: [s * 1.08, 0.05, zf + 0.02], rotY: Math.PI / 2, ...q }));

    // ---- inside: benches, two painted columns, the steps, the shrine with an empty pedestal
    b.sym((s) => {
      b.box(0.6, 0.45, 6.6, tint(white, 0.01), { at: [s * (X - t - 0.3), 0.08, -8.1], ...q });
      b.cyl(0.48, 0.24, P.melekeLimestone, { at: [s * 2.1, 0.08, -7.6], segs: 12, ...q });
      b.egyptColumn(0.27, H - 0.72, P.reliefYellow, { at: [s * 2.1, 0.32, -7.6], form: 'papyrus-bud', capColor: P.reliefGreen, capColor2: P.reliefRed, low: true });
      offeringStand(b, [s * 1.7, 0.1, -10.1]);
      for (let i = 0; i < 4; i++) b.cyl(0.08, 0.12, P.terracotta, { at: [s * (X - t - 0.3), 0.53, -10.4 + i * 1.3], rTop: 0.16, segs: 7, ...q });
    });
    b.box(X * 2 - t * 2, 0.24, 0.28, P.cedarBeam, { at: [0, H - 0.4, -7.6], ...q });
    b.stairs(2.2, up, 2.1, 7, P.melekeLimestone, { at: [0, 0.05, zs + 1.65] });
    b.box(5.6, up, zs - zb - 0.4, tint(white, -0.03), { at: [0, 0.04, (zs + zb) / 2 + 0.4], ...q });
    b.box(1.1, 0.8, 0.8, P.melekeLimestone, { at: [0, up, zb + 1.3], ...q });
    flame(b, [-0.9, up + 0.05, zb + 1.8], 1, 0);
    // ---- roofs; the shrine's stands higher
    if (!b.cutaway) {
      b.mudRoof(X * 2, zf - zs, mud, { at: [0, H, (zf + zs) / 2], logs: 0.2, spacing: 0.8, only: ['+x', '-x'], parapet: 0.42, logColor: P.cedarBeam });
      b.box(7.2, Hs - H, 0.6, white, { at: [0, H, zs - 0.3], ...q });
      b.mudRoof(7.2, zs - zb, mud, { at: [0, Hs, (zs + zb) / 2], logs: 0.2, spacing: 0.8, parapet: 0.4, logColor: P.cedarBeam });
    }

    // ---- the forecourt: a low wall, a small altar of brick, jars, a goat
    const cx = 6, cf = 1.6, ch = 1.6, cw = { manner: 'rubble' as const, upper: { from: 0.6, color: tint(white, -0.04) }, course: 0.34, ...q };
    b.box(cx * 2 - 0.4, 0.06, cf - zf - 0.2, tint(P.rendzinaSoil, 0.02), { at: [0, 0, (cf + zf) / 2], ...q });
    b.sym((s) => {
      b.ashlar(cx - 0.9, ch, 0.5, stone, { at: [s * (cx + 0.9) / 2, 0, cf - 0.25], ...cw, stones: 26, only: ['+z'], seed: 42 + s });
      b.ashlar(0.5, ch, cf - zf - 0.5, stone, { at: [s * (cx - 0.25), 0, (cf + zf - 0.5) / 2], ...cw, stones: 26, only: [s > 0 ? '+x' : '-x'], seed: 45 + s });
      b.box(0.5, 1.95, 0.6, white, { at: [s * 1.15, 0, cf - 0.25], ...q });
      offeringStand(b, [s * 1.9, 0.06, -2.9]);
    });
    b.box(1.3, 0.85, 1.3, white, { at: [-3.6, 0, -1.0], ...q });
    b.box(1.45, 0.12, 1.45, tint(white, -0.05), { at: [-3.6, 0.85, -1.0], ...q });
    b.cyl(0.42, 0.04, tint(P.mosaicBlack, 0.1), { at: [-3.6, 0.97, -1.0], segs: 9, ...q });
    flame(b, [-3.6, 1.0, -1.0], 1.2, 2.8);
    waterJars(b, [4.6, 0.06, -2.9], 0, { kind: 'zir', n: 3 });
    goat(b, [3.4, 0.06, 0.1], 2.5);
    b.light([0, 0.1, zf + 0.7], 2.2, 0xffb060);

    b.sym((s) => {
      b.collider(t, zf - zs, { at: [s * (X - t / 2), 0, (zf + zs) / 2] });
      b.collider(X - 0.75, t, { at: [s * (X + 0.75) / 2, 0, zf - t / 2] });
      b.collider(X - 1.2, 0.7, { at: [s * (X + 1.2) / 2, 0, zs + 0.2] });
      b.collider(t, zs - zb, { at: [s * (3.6 - t / 2), 0, (zs + zb) / 2] });
      b.collider(cx - 0.9, 0.5, { at: [s * (cx + 0.9) / 2, 0, cf - 0.25] });
      b.collider(0.5, cf - zf, { at: [s * (cx - 0.25), 0, (cf + zf) / 2] });
      b.collider(0.6, 0.6, { at: [s * 2.1, 0, -7.6] });
    });
    b.collider(7.2, 0.7, { at: [0, 0, zb + 0.35] });
    b.collider(1.4, 1.4, { at: [-3.6, 0, -1.0] });
    b.deck(5.6, 3.4, up + 0.04, { at: [0, 0, (zs + zb) / 2 + 0.4] });
  },
};
