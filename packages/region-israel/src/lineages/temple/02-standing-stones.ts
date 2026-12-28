import { P, mix, sheep, tint, waterJars, type BuildingDef } from '@ah/kit';
import { cobbles, flame, hash, stoneRow } from './shared';

export const standingStones: BuildingDef = {
  id: 'standing-stones',
  name: 'Row of standing stones',
  style: 'Middle Bronze Age, Canaanite',
  date: 'about 1600 BC',
  summary:
    'Ten rough stones stand in a line some seventeen metres long, on a floor of plastered field stones. The tallest is a little over three metres high, and beside the middle of the row lies a squared block with a hollow in it. ' +
    'R. A. S. Macalister found them at Gezer in 1902; William Dever’s team dug them again in 1968 and dated them to about 1650 to 1500 BC. ' +
    'No inscription explains them. Macalister found jars with the bones of infants under the floor and wrote of sacrifice; Dever holds that the jars and the stones are of different periods. He thinks the row may mark a treaty between ten towns or clans. Others think of ancestors or gods. ' +
    'The thick-walled temple behind is not from Gezer, where none has been found: it is borrowed from Shechem and Megiddo.',
  materials: ['undressed hard limestone', 'field stone', 'lime plaster', 'mud brick', 'cedar'],
  modelledOn:
    'The stones and the hollowed block: Gezer, at full size, from 1.65 to 3.25 m tall, in an order of heights that is only roughly that of the site. The temple: after the tower temples of Shechem (21 by 26 m, with walls about 5 m thick) and Megiddo, at a little over half size and with walls only 2 m thick. Their upper walls, roofs and towers are worked out from the thickness of the footings.',
  lookFor: [
    { label: 'Standing stones', note: 'Each is a single block, hauled here and set upright without being squared. No two are alike. The row runs north to south and curves slightly.', at: [1.2, 3.35, 6.25] },
    { label: 'Hollowed block', note: 'It may be a basin for offerings or washing, or the socket of a stone that is now lost. Both have been proposed.', at: [0.05, 0.9, 8.05] },
    { label: 'Plastered floor', note: 'A floor of field stones and lime plaster surrounds the stones, with a low kerb.', at: [-6.5, 0.3, 9.0] },
    { label: 'Tower temple', note: 'One long room with walls like a fort’s and a tower on each side of the door. Scholars take the type for a temple from its plan and the finds; none is known at Gezer.', at: [4.3, 7.6, -0.2] },
  ],
  build(b) {
    const q = { jitter: false as const }, stone = P.fieldStone;
    const lime = mix(P.limePlasterLevant, P.mudPlasterLevant, 0.35), floor = mix(P.limePlasterLevant, P.rendzinaSoil, 0.4);
    // ---- the pavement: field stones under lime plaster, worn through in patches, and a kerb
    const x0 = -10.6, x1 = 10.6, z0 = 2.2, z1 = 10.6;
    b.box(x1 - x0, 0.1, z1 - z0, floor, { at: [0, 0, (z0 + z1) / 2], ...q });
    cobbles(b, [[-6.6, 8.9, 3.4, 1.4], [6.6, 3.4, 3.2, 0.9], [6.2, 8.8, 3.2, 1.3], [-4.6, 3.6, 2.8, 0.9], [2.4, 9.6, 1.6, 0.7]], 0.1, tint(stone, 0.04));
    const kerb = (n: number, p: (u: number) => [number, number], a: number, len: number) => {
      for (let i = 0; i < n; i++) { const [x, z] = p((i + 0.5) / n); b.box((len / n) * 0.93, 0.2 + 0.08 * hash(i, n), 0.34, tint(stone, 0.08 * (hash(n, i) - 0.5)), { at: [x, 0, z], rotY: a + 0.08 * (hash(i, 7) - 0.5), ...q }); }
    };
    kerb(22, (u) => [x0 + (x1 - x0) * u, z1], 0, x1 - x0);
    b.sym((s) => kerb(9, (u) => [s * x1, z0 + (z1 - z0) * u], Math.PI / 2, z1 - z0));
    stoneRow(b, 0.1);

    // ---- the tower temple: a room of 8 by 11 m, walls two metres thick, a tower on each side of the door
    const X = 6, Z0 = -16.6, Z1 = -1.6, t = 2, H = 6.4, zm = (Z0 + Z1) / 2;
    const wall = { manner: 'rubble' as const, upper: { from: 1.5, color: lime }, course: 0.55, stone: 0.8, ...q };
    b.sym((s) => {
      const side = s > 0 ? ('+x' as const) : ('-x' as const);
      b.ashlar(t, H, Z1 - Z0 - t, stone, { at: [s * (X - t / 2), 0, zm - t / 2], ...wall, stones: 80, only: [side], openings: [-3.4, 1.6].map((x) => ({ side, x: x * s, sill: 4.7, w: 0.45, h: 0.7, reveal: 0.6, color: tint(P.mudPlasterLevant, -0.42) })), seed: 21 + s });
      // the towers, higher than the hall, with a string of beam ends under the roof
      b.ashlar(4.3, 8.4, 3.6, stone, { at: [s * 4.15, 0, -1.9], ...wall, stones: 110, only: ['+z', side], openings: [{ sill: 6, w: 0.45, h: 0.8, reveal: 0.5, color: tint(P.mudPlasterLevant, -0.42) }], seed: 25 + s });
      b.mudRoof(4.3, 3.6, tint(lime, -0.02), { at: [s * 4.15, 8.4, -1.9], logs: 0.24, spacing: 0.7, parapet: 0.55, logColor: P.cedarBeam });
    });
    b.ashlar(X * 2, H, t, stone, { at: [0, 0, Z0 + t / 2], ...wall, stones: 90, only: ['-z'], seed: 28 });
    // the head of the doorway between the towers, a cedar door half open, a stone sill
    b.box(4, H - 3.1, 1.5, lime, { at: [0, 3.1, Z1 - 0.95], ...q });
    b.box(4, 0.35, 1.6, P.cedarBeam, { at: [0, 2.85, Z1 - 0.95], ...q });
    b.sym((s) => {
      b.box(0.8, 2.85, 1.5, lime, { at: [s * 1.6, 0, Z1 - 0.95], ...q });
      b.box(1.1, 2.75, 0.1, P.cedarBeam, { at: [s * 1.25, 0.08, Z1 - 2.0], rotY: s * 1.1, ...q });
    });
    b.box(2.4, 0.14, 2.2, P.mizziLimestone, { at: [0, 0, Z1 - 0.8], ...q });
    b.box(4.6, 0.09, 4.6, tint(floor, -0.02), { at: [0, 0, 0.3], ...q });
    // inside: a plaster floor, a low platform against the back wall with a bowl, a bench each side
    b.box(X * 2 - t * 2, 0.08, Z1 - Z0 - t, tint(lime, -0.06), { at: [0, 0, zm], ...q });
    b.box(3, 0.7, 1.4, tint(lime, 0.03), { at: [0, 0.05, Z0 + t + 0.7], ...q });
    b.box(4.2, 0.35, 0.6, tint(lime, 0.01), { at: [0, 0.05, Z0 + t + 1.7], ...q });
    b.sym((s) => b.box(0.6, 0.42, 7.4, tint(lime, -0.02), { at: [s * (X - t - 0.3), 0.05, zm - 0.8], ...q }));
    for (const z of [-11.4, -6.8]) { b.cyl(0.45, 0.22, P.mizziLimestone, { at: [0, 0.05, z], segs: 10, ...q }); b.cyl(0.24, H - 0.5, P.cedarBeam, { at: [0, 0.27, z], rTop: 0.2, segs: 8, ...q }); }
    if (!b.cutaway) b.mudRoof(X * 2, Z1 - Z0 - 1.6, tint(lime, -0.03), { at: [0, H, zm - 0.8], logs: 0.24, spacing: 0.9, only: ['+x', '-x'], parapet: 0.5, logColor: P.cedarBeam });
    waterJars(b, [-8.4, 0, -1.2], 0.3, { kind: 'zir', n: 3 });
    sheep(b, [11.8, 0, -3.4], 0.6, { grazing: true });
    sheep(b, [10.2, 0, -5.4], 2.6);
    b.sym((s) => { b.cyl(0.05, 1.5, P.cedarBeam, { at: [s * 1.7, 0, 0.7], segs: 5, ...q }); flame(b, [s * 1.7, 1.5, 0.7], 1.2, 2.6); });

    b.sym((s) => {
      b.collider(4.3, 3.6, { at: [s * 4.15, 0, -1.9] });
      b.collider(0.8, 1.5, { at: [s * 1.6, 0, Z1 - 0.95] });
      b.collider(t, Z1 - Z0, { at: [s * (X - t / 2), 0, zm] });
    });
    b.collider(X * 2, t, { at: [0, 0, Z0 + t / 2] });
    b.collider(3, 1.4, { at: [0, 0, Z0 + t + 0.7] });
  },
};
