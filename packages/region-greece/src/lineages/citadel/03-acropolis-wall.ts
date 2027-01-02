import { P, entablatureSize, goat, orderSize, pitchRise, tint, type Builder, type BuildingDef } from '@ah/kit';
import { LINE, Mesh, PEAK, Q, SHADE, WARD, along, ancientTower, backWalls, bx, hole, rock, rockH, scrub, solid, straightWay, type Pt } from './shared';

/** The small temple on the peak, its front to the east (local -Z). */
function temple(b: Builder): void {
  const st = P.stucco, open = b.cutaway, x = 16.2, zc = -12.4, y = PEAK, W = 6, D = 11.4, h = 3.8;
  const s = orderSize(h), e = s.entablature, E = entablatureSize(e), t = s.top * 2;
  b.group({ at: [x, y, zc], rotY: Math.PI }, () => {
    for (let i = 0; i < 3; i++) b.box(W + 1.5 - i * 0.5, 0.24, D + 1.3 - i * 0.5, tint(P.porosStone, i * 0.015), { at: [0, i * 0.24 - 0.04, 0], ...Q });
    const y0 = 0.68, X = W / 2, zf = D / 2 - 0.35, wz = zf - 2.3, xs = [-X + 0.35, -0.95, 0.95, X - 0.35];
    for (const cx of xs) b.orderColumn(s.r, h, st, { at: [cx, y0, zf], detail: 'low' });
    const M = new Mesh();
    for (const k of [-1, 1]) M.box(k < 0 ? -X + 0.05 : X - 0.55, k < 0 ? -X + 0.55 : X - 0.05, y0, y0 + h, -zf - 0.3, wz);
    M.box(-X + 0.55, X - 0.55, y0, y0 + h, -zf - 0.3, -zf + 0.2).box(-X + 0.55, -0.8, y0, y0 + h, wz - 0.5, wz).box(0.8, X - 0.55, y0, y0 + h, wz - 0.5, wz).box(-0.8, 0.8, y0 + 2.9, y0 + h, wz - 0.5, wz);
    M.add(b, st);
    b.entablature(xs, e, st, { at: [0, y0 + h, 0], zs: [-zf, zf], t, detail: 'low' });
    const w = xs[3] * 2 + t + E.out * 2, d = zf * 2 + t + E.out * 2, rise = pitchRise(w, 14), top = y0 + h + e;
    b.pediment(w, rise, st, { at: [0, top, d / 2 - 0.4], out: 0.4, field: P.frescoRed });
    b.pediment(w, rise, st, { at: [0, top, -d / 2 + 0.4], facing: '-z', out: 0.4 });
    if (open) {
      bx(b, -X + 0.55, X - 0.55, y0, y0 + 0.05, -zf + 0.2, wz - 0.5, tint(P.porosStone, 0.03));
      // the image of the goddess: a plain draped block on a base
      bx(b, -0.6, 0.6, y0, y0 + 0.8, -zf + 0.8, -zf + 1.9, P.marble);
      b.cyl(0.32, 1.7, P.marble, { at: [0, y0 + 0.8, -zf + 1.35], rTop: 0.2, segs: 7, ...Q });
      b.sphere(0.17, P.marble, { at: [0, y0 + 2.4, -zf + 1.35], segs: 6, ...Q });
    } else b.tileRoof(w, d - 0.8, rise, P.corinthTile, { at: [0, top, 0], ridge: 'z', overhang: 0.05, wall: false, detail: 'low' });
  });
  b.box(1.4, 0.95, 0.8, P.porosStone, { at: [x, y - 0.02, -19 + 0.9] });
  b.collider(W + 1, D + 1, { at: [x, 0, zc] });
}

export const acropolisWall: BuildingDef = {
  id: 'acropolis-wall',
  name: 'Wall of the high rock',
  style: 'Greek, late Archaic to Hellenistic',
  date: 'about 480 BC',
  summary:
    'The city has moved to the terrace, and its strong place is now the great rock behind, 575 metres high. No one had to live there: it was a refuge in war, a lookout and the seat of Aphrodite, whose small temple stood on the summit. ' +
    'The wall follows the cliffs and is thickest where the path comes up from the west. Its hard grey blocks have many sides and are cut to fit one another, with no mortar and no small stones between. ' +
    'The stretch is restored: the first walls of the rock are put in the seventh or sixth century BC, little is left that is surely so old, and most of the ancient stones that can be seen now are of the fourth century BC. ' +
    'Whoever held the rock held the road between the Peloponnese and the north, and from 338 BC a Macedonian garrison did.',
  materials: ['hard grey limestone from the rock itself', 'poros, a softer yellow limestone', 'white stucco on the temple', 'fired clay tiles', 'timber gates'],
  lookFor: [
    { label: 'Polygonal masonry', note: 'Blocks with five or six sides, each cut to the shape of its neighbours.', at: [-13, 6, -1] },
    { label: 'Gate', note: 'A plain opening under a single beam of stone. Where the ancient gate stood is not known; this one is put where the later ones are.', at: [0, 6, -0.9] },
    { label: 'Square bastion', note: 'It stands forward of the wall, so that men on it can shoot along the foot. Restored.', at: [-9.6, 8, 1.8] },
    { label: 'Temple of Aphrodite', note: 'Only loose blocks of it were found, built into later walls. The excavator thought of a building about 10 by 13 or 16 metres with no columns along its sides; the one here is smaller, and its porch and order are assumed.', at: [16.2, 12.6, -7] },
  ],
  modelledOn:
    'The ancient courses under the medieval walls of Acrocorinth, studied by Rhys Carpenter in Corinth III.2 (1936). The great square tower is still there, to the right of the innermost gate, and Carpenter compared it with Attic forts of the fourth century BC. The temple was looked for by Carl Blegen’s excavation of 1926 (Corinth III.1, 1930): not one of its stones was left in place.',
  influences: ['macedonian-court'],
  revisions: [
    {
      year: -330,
      note:
        'In the later fourth century BC, under the Macedonian garrison or not long before, the wall is raised in level courses and a great square tower is set beside the gate, with narrow slits for archers and a window between them. A small catapult may have stood at the window: that is a guess. The tower still flanks the gate today.',
    },
  ],
  build(b) {
    const late = b.since(-330), c = P.citadelStone, h = rockH(), y0 = 3.2, y1 = 8.6;
    rock(b, { ward: tint(P.rendzinaSoil, 0.02) });
    straightWay(b, tint(P.wadiGravel, 0.02));
    temple(b);
    // ---- the wall, three metres thick
    const poly = (p: Pt, q: Pt, seed: number) => along(b, p, q, y0, (l) => b.cyclopean(l, y1 - y0, 3, c, { at: [0, 0, -1.5], manner: 'polygonal', only: ['+z'], stones: Math.round(l * 5.6), stone: 1.15, course: 0.85, seed, ...Q }));
    poly([-21, LINE], [-2.2, LINE], 3);
    poly([2.2, LINE], [21, LINE], 4);
    b.cyclopean(5, 9.6 - y0, 4.6, c, { at: [-9.6, y0, LINE + 0.4], manner: 'polygonal', only: ['+z', '+x', '-x'], stones: 78, seed: 5, ...Q });
    b.cyclopean(4.4, y1 - 4.2, 2.6, c, { at: [0, 4.2, LINE - 1.3], manner: 'coursed', course: 0.8, stones: 30, seed: 6, openings: [{ w: 2.2, h: 2.9, through: true, color: null, lintel: { h: 0.75, over: 0.6 } }], ...Q });
    b.sym((s) => b.box(1.05, 2.85, 0.12, P.oakDark, { at: [s * 1.02, 4.45, LINE - 2.9], rotY: s * 1.35, ...Q }));
    backWalls(b, 6.6, tint(c, 0.02), { crenel: false, breast: 0.7, fill: 0.5, course: 0.7, stone: 1.2 });
    solid(b, [-21, LINE], [-1.1, LINE], 3);
    solid(b, [1.1, LINE], [21, LINE], 3);
    // a guard house against the wall, and a cistern head
    b.box(6, 2.6, 3.4, tint(P.mudPlaster, 0.03), { at: [-15.4, WARD, -6.6], ...Q });
    b.tileRoof(6, 3.4, 0.9, P.terracotta, { at: [-15.4, WARD + 2.6, -6.6], form: 'gable', system: 'laconian', detail: 'low', overhang: 0.3, wall: tint(P.mudPlaster, 0.03) });
    b.group({ at: [-15.4, WARD, -8.3], rotY: Math.PI }, () => { hole(b, 0, 0, 1, 1.9, 0, P.oakDark, P.oakSilver); hole(b, 1.9, 1.3, 0.5, 0.5, 0, SHADE); });
    b.cyl(0.8, 0.6, P.porosStone, { at: [-9, WARD, -12], segs: 10, ...Q });
    b.cyl(0.55, 0.05, SHADE, { at: [-9, WARD + 0.6, -12], segs: 10, ...Q });
    goat(b, [-14, WARD, -12.4], 0.8, { grazing: true });
    goat(b, [-4, WARD, -14.4], 2.2);
    scrub(b, h, [[-12, 8], [-7, 12], [8, 13], [11, 9], [-15, 12], [6, 4.4], [-6, 5.4], [14, 15]]);
    // ---- the tops: a plain breast wall, or the raised wall and the tower
    const face = tint(P.porosStone, -0.03);
    if (!late) {
      for (const s of [-1, 1]) bx(b, s < 0 ? -21 : 2.2, s < 0 ? -12.1 : 21, y1, y1 + 1, LINE - 0.6, LINE, tint(c, 0.02));
      bx(b, -7.1, 2.2, y1, y1 + 1, LINE - 0.6, LINE, tint(c, 0.02));
      const M = new Mesh();
      M.box(-12.1, -7.1, 9.6, 10.5, LINE + 2.1, LINE + 2.7).box(-12.1, -11.5, 9.6, 10.5, LINE - 1.9, LINE + 2.1).box(-7.7, -7.1, 9.6, 10.5, LINE - 1.9, LINE + 2.1);
      M.add(b, tint(c, 0.02));
    } else {
      const course = (x0: number, x1: number, seed: number) => {
        b.ashlar(x1 - x0, 1.8, 3, face, { at: [(x0 + x1) / 2, y1, LINE - 1.5], course: 0.6, stone: 1.3, only: ['+z'], stones: 45, seed, ...Q });
        bx(b, x0, x1, y1 + 1.8, y1 + 2.8, LINE - 0.6, LINE, tint(c, 0.03));
      };
      course(-21, -12.1, 1);
      course(-7.1, 2.2, 2);
      course(7.7, 21, 3);
      b.ashlar(5, 1.9, 4.6, face, { at: [-9.6, 9.6, LINE + 0.4], course: 0.6, stone: 1.2, only: ['+z', '+x', '-x'], stones: 50, seed: 4, ...Q });
      bx(b, -12.1, -7.1, 11.5, 12.4, LINE + 2.1, LINE + 2.7, tint(c, 0.03));
      for (const x of [-12.1, -7.7]) bx(b, x, x + 0.6, 11.5, 12.4, LINE - 1.9, LINE + 2.15, tint(c, 0.03));
      ancientTower(b, 13.6);
      const M = new Mesh();
      M.box(2.2, 7.7, 13.6, 14.5, 1, 1.6).box(2.2, 2.8, 13.6, 14.5, -5.2, 1).box(7.1, 7.7, 13.6, 14.5, -5.2, 1).box(2.8, 7.1, 13.6, 14.5, -5.2, -4.6);
      M.add(b, tint(c, 0.03));
      b.collider(5.5, 6.8, { at: [4.95, 0, -1.8] });
    }
  },
};
