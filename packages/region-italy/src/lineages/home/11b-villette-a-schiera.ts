import { P, tint, spread, type Builder, type BuildingDef, type Facing, type Vec3 } from '@ah/kit';
import { coppiRoof, hole, onWall } from './shared';

// A row of three terraced houses, fronts to +Z, on a plot of their own at the edge of town.
const UW = 4.55; // width of one house
const X = (UW * 3) / 2; // half the length of the row
const ZF = 3.2; // house front
const ZB = -4.6; // house back
const D = ZF - ZB;
const ZC = (ZF + ZB) / 2;
const GL = -1.1; // floor of the half-sunk garages
const DIG = 1.25; // how deep the front yards are dug (a little below the garage floor)
const G1 = 1.4; // raised ground floor
const F1 = 4.2; // first floor
const EAVE = 7.3; // top of the walls: the attic is in the roof
const RISE = 2.0;
const STREET = 8.95; // the street edge of the plot, where the ramps start
const RW = 2.5; // width of a ramp
/** Which way each house is turned: +1 has its ramp on its right (+X), -1 on its left. */
const MIRROR = [1, -1, -1] as const;
const PITCH = Math.atan2(RISE, D / 2);

/** A window with a roller shutter (tapparella) let down to `down` of its height and the box it rolls into. */
function shutterWin(b: Builder, w: number, h: number, at: Vec3, facing: Facing, down: number, shutter: number, frame: number): void {
  onWall(b, at, facing, () => {
    b.window(w, h, { frame, glass: P.glassDark, border: 0.07 });
    const hh = Math.max(0.12, h * down);
    b.panel(w - 0.1, hh, shutter, { at: [0, h - hh - 0.02, 0.03], depth: 0.07 });
    b.box(w + 0.08, 0.2, 0.14, tint(shutter, 0.08), { at: [0, h - 0.02, 0.07] }); // the box the shutter rolls into
  });
}

/** An iron railing from p0 to p1 (level), h high, with bars about `gap` apart. */
function railing(b: Builder, p0: Vec3, p1: Vec3, h: number, color: number, gap = 0.2): void {
  b.beam([p0[0], p0[1] + h, p0[2]], [p1[0], p1[1] + h, p1[2]], 0.05, 0.05, color);
  b.beam([p0[0], p0[1] + 0.12, p0[2]], [p1[0], p1[1] + 0.12, p1[2]], 0.04, 0.04, color);
  const len = Math.hypot(p1[0] - p0[0], p1[2] - p0[2]);
  const n = Math.max(2, Math.round(len / gap));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    b.box(0.03, h, 0.03, color, { at: [p0[0] + (p1[0] - p0[0]) * t, p0[1], p0[2] + (p1[2] - p0[2]) * t], jitter: false });
  }
}

export const villetteASchiera: BuildingDef = {
  id: 'villette-a-schiera',
  name: 'Terraced houses (villette a schiera)',
  style: 'Late twentieth-century suburban',
  date: 'c. 1984',
  summary:
    'In the 1980s and 1990s many families who would once have bought a flat in a palazzina chose instead a house of their own at the edge of town, and builders met them with rows of terraced houses, the villette a schiera: each a narrow slice of two storeys and an attic with a garden in front and behind. ' +
    'A concrete frame and hollow-brick walls are dressed to recall a farmhouse of the region: render in ochre and salmon, a roof of clay coppi with deep eaves on timber rafters, small arches of exposed brick at the porch. ' +
    'Beneath each house is a half-sunk basement reached by a ramp from the street, with the garage and often a tavernetta, a rustic room for parties; the ground floor is raised half a storey above the garden, up a flight of steps.',
  materials: ['reinforced concrete frame', 'hollow clay block', 'render', 'facing brick', 'clay coppi', 'timber eaves', 'PVC roller shutters', 'wrought-iron railings'],
  lookFor: [
    {
      label: 'Ramp to the garage',
      note: 'A steep concrete ramp drops from the street to an up-and-over door in the half-sunk basement under each house.',
      at: [-3.6, 0.2, 6.2],
    },
    {
      label: 'Brick porch arch',
      note: 'A round arch of exposed brick frames each front door at the top of the steps, a nod to the farmhouses of the countryside the houses were built on.',
      at: [-5.8, 3.0, 4.4],
    },
    {
      label: 'Balcony with iron railing',
      note: 'The roof of the porch is the balcony of the main bedroom, behind a railing of plain iron bars.',
      at: [5.8, 5.2, 4.4],
    },
    {
      label: 'Deep eaves on timber rafters',
      note: 'The coppi roof runs out well beyond the walls on exposed wooden rafter ends, the look of an old farmhouse roof on a new concrete house.',
      at: [0, 7.1, 4.1],
    },
    {
      label: 'Front garden and laurel hedge',
      note: 'A low wall, an iron gate and a laurel hedge close each little front garden off from the street and from the neighbours.',
      at: [1.3, 1.0, 8.4],
    },
  ],
  build(b) {
    const renders = b.pick([
      [P.intonacoOchre, P.intonacoRose],
      [tint(P.intonacoOchre, 0.05), 0xe0a07c],
      [P.intonacoRose, P.intonacoOchre],
    ]).map((c) => tint(c, b.range(-0.03, 0.02)));
    const brick = tint(P.brickOrange, b.range(-0.04, 0.02));
    const shutter = b.pick([0x6d4b3a, 0x8a8a80, 0x5d6b5a, 0xa58a68]);
    const frame = b.pick([P.white, P.cream]);
    const iron = b.pick([P.iron, 0x3a4a3a, 0x4a3a32]);
    const tile = tint(P.coppi, b.range(-0.04, 0.03));
    const wood = b.pick([P.oak, P.cedar, 0x6a4a34]);

    // the front yards are dug down to the garages; everything over the hollow is drawn below
    b.dig([[-X, ZF - 1.6], [X, ZF - 1.6], [X, STREET], [-X, STREET]], DIG, { color: P.concreteDark });

    for (let i = 0; i < 3; i++) {
      const xc = (i - 1) * UW;
      const m = MIRROR[i];
      const f = (u: number) => xc + m * u;
      const render = renders[i % 2];
      const xr = f(1.0); // ramp and garage
      const xp = f(-1.26); // path, steps, porch and front door
      const pw = 2.0; // width of the garden strip beside the ramp

      // ---- the house: rendered body from the garage floor to the eaves, a brick plinth to the raised ground floor
      b.box(UW, EAVE - GL, D, render, { at: [xc, GL, ZC] });
      b.box(UW, G1 - GL, 0.04, brick, { at: [xc, GL, ZF + 0.02] });
      b.box(UW, G1, 0.04, brick, { at: [xc, 0, ZB - 0.02] });
      b.box(UW, 0.12, 0.08, P.white, { at: [xc, F1 - 0.1, ZF + 0.04] }); // band at the first floor
      b.box(UW, 0.12, 0.08, P.white, { at: [xc, F1 - 0.1, ZB - 0.04] });

      // garage: an up-and-over steel door under a concrete lintel
      b.panel(2.3, 2.2, tint(P.aluminium, -0.12), { at: [xr, GL, ZF], facing: '+z', depth: 0.09 });
      for (const v of [0.55, 1.1, 1.65]) b.panel(2.2, 0.04, tint(P.aluminium, -0.28), { at: [xr, GL + v, ZF], facing: '+z', depth: 0.11 });
      b.box(2.6, 0.22, 0.1, P.concrete, { at: [xr, GL + 2.2, ZF + 0.05] });

      // windows with roller shutters
      shutterWin(b, 1.3, 1.4, [xr, G1 + 0.9, ZF], '+z', [0.25, 0.6, 0.15][i], shutter, frame);
      shutterWin(b, 1.3, 1.3, [xr, F1 + 0.95, ZF], '+z', [0.5, 0.2, 0.85][i], shutter, frame);
      shutterWin(b, 1.0, 2.2, [xp, F1 + 0.05, ZF], '+z', [0.15, 0.45, 0.2][i], shutter, frame);

      // the front door and the porch: a landing on a brick base, a brick arch, the balcony on top
      b.panel(1.0, 2.2, wood, { at: [xp, G1, ZF], facing: '+z', depth: 0.08 });
      b.panel(0.06, 0.3, P.gold, { at: [xp + 0.35, G1 + 1.0, ZF + 0.08], facing: '+z', depth: 0.04 });
      b.box(1.9, G1 - 0.05, 1.1, brick, { at: [xp, 0.05, ZF + 0.55] });
      b.box(2.0, 0.06, 1.15, P.travertine, { at: [xp, G1 - 0.06, ZF + 0.57] });
      const archTop = F1 - 0.15;
      b.extrude(
        [[-0.98, G1], [0.98, G1], [0.98, archTop], [-0.98, archTop]],
        0.25,
        brick,
        { at: [xp, 0, ZF + 0.97], holes: [hole(0, G1, 1.3, 2.25, true)] },
      );
      for (const s of [-1, 1]) b.box(0.18, archTop - G1, 0.85, brick, { at: [xp + s * 0.89, G1, ZF + 0.43] });
      b.box(2.1, 0.2, 1.3, P.concreteWhite, { at: [xp, archTop, ZF + 0.6] }); // balcony slab
      railing(b, [xp - 1.0, archTop + 0.2, ZF + 1.2], [xp + 1.0, archTop + 0.2, ZF + 1.2], 1.0, iron, 0.4);
      for (const s of [-1, 1]) railing(b, [xp + s * 1.0, archTop + 0.2, ZF + 0.05], [xp + s * 1.0, archTop + 0.2, ZF + 1.2], 1.0, iron, 1.2);
      b.box(0.24, 0.24, 0.12, P.windowLit, { at: [xp + m * 0.62, G1 + 2.0, ZF + 0.06] }); // porch lamp
      b.light([xp, G1, ZF + 0.6], 2.6);

      // ---- the front yard over the hollow: a solid garden strip beside the ramp, the ramp itself
      const yardD = STREET - ZF;
      const yz = (ZF + STREET) / 2;
      b.box(pw, DIG + 0.05, yardD, P.concrete, { at: [xp, -DIG, yz] });
      b.box(pw - 0.05, 0.04, yardD - 0.1, P.grass, { at: [xp, 0.05, yz] });
      b.box(1.1, 0.03, STREET - 7.0, P.paving, { at: [xp, 0.09, (7.0 + STREET) / 2], jitter: false });
      b.stairs(1.2, G1 - 0.05, 2.6, 6, P.travertine, { at: [xp, 0.05, ZF + 1.1 + 1.3] });
      // a parapet along the top of the retaining wall on the ramp side
      b.box(0.2, 0.5, yardD - 1.2, render, { at: [f(-0.37), 0.05, yz + 0.45] });
      // the laurel hedge along the neighbour's side, the low wall, the gate
      b.box(0.4, 1.4, 4.0, P.hedge, { at: [f(-2.05), 0.05, 6.45] });
      for (const s of [-1, 1]) b.box(0.46, 0.7, 0.25, render, { at: [xp + s * 0.76, 0.05, STREET - 0.2] });
      for (const s of [-1, 1]) b.box(0.3, 1.4, 0.3, brick, { at: [xp + s * 0.62, 0.05, STREET - 0.2] });
      b.box(0.94, 0.05, 0.04, iron, { at: [xp, 1.2, STREET - 0.2] });
      b.box(0.94, 0.05, 0.04, iron, { at: [xp, 0.2, STREET - 0.2] });
      for (const x of spread(4, -0.36, 0.36)) b.box(0.03, 1.0, 0.03, iron, { at: [xp + x, 0.2, STREET - 0.2], jitter: false });
      // the ramp, falling about one in five to the garage door, with a gutter grating at the bottom
      b.beam([xr, -0.08, STREET], [xr, GL + 0.02 - 0.08, ZF], RW, 0.16, P.concrete);
      b.box(RW, 0.03, 0.25, P.iron, { at: [xr, GL + 0.02, ZF + 0.35], jitter: false });
      // gate posts at the top of the ramp, a lamp on one of them, a sliding gate
      for (const u of i === 1 ? [-0.3] : [-0.3, UW / 2]) b.box(0.32, 1.6, 0.32, brick, { at: [f(u), 0.0, STREET - 0.2] });
      b.sphere(0.14, P.windowLit, { at: [f(-0.3), 1.74, STREET - 0.2], segs: 6 });
      b.light([f(-0.3), 0, STREET], 3.2);
      b.box(RW, 0.06, 0.05, iron, { at: [xr, 1.3, STREET - 0.35] });
      b.box(RW, 0.06, 0.05, iron, { at: [xr, 0.12, STREET - 0.35] });
      for (const x of spread(5, -RW / 2 + 0.25, RW / 2 - 0.25)) b.box(0.03, 1.2, 0.03, iron, { at: [xr + x, 0.12, STREET - 0.35], jitter: false });

      // ---- the roof window of the attic, a chimney
      const zv = ZF - 1.6;
      const yv = EAVE + RISE * (1.6 / (D / 2)) + 0.16;
      b.box(0.8, 0.1, 1.0, P.glassDark, { at: [f(0.9), yv, zv], rot: [PITCH, 0, 0], mat: 'glass' });
      b.box(0.9, 0.08, 1.1, P.cladGrey, { at: [f(0.9), yv - 0.04, zv], rot: [PITCH, 0, 0] });
      const zch = ZC - 1.2;
      b.chimney(0.5, 1.7, 0.5, render, { at: [f(-1.4), EAVE + RISE * (1 - 1.2 / (D / 2)) - 0.3, zch] });
      b.gable(0.8, 0.8, 0.25, tile, { at: [f(-1.4), EAVE + RISE * (1 - 1.2 / (D / 2)) + 1.45, zch] });

      // ---- the back: French window on to a terrace, steps down to the garden, windows above
      shutterWin(b, 1.4, 2.3, [f(-0.9), G1, ZB], '-z', [0.1, 0.3, 0.1][i], shutter, frame);
      shutterWin(b, 0.8, 1.2, [f(1.5), G1 + 1.0, ZB], '-z', 0.6, shutter, frame);
      shutterWin(b, 1.2, 1.3, [f(-0.9), F1 + 0.95, ZB], '-z', [0.3, 0.9, 0.45][i], shutter, frame);
      shutterWin(b, 0.8, 1.2, [f(1.5), F1 + 1.05, ZB], '-z', 0.25, shutter, frame);
      b.box(2.6, G1, 1.5, brick, { at: [f(-0.9), 0, ZB - 0.75] });
      b.box(2.7, 0.06, 1.55, P.travertine, { at: [f(-0.9), G1 - 0.06, ZB - 0.77] });
      railing(b, [f(-2.2), G1, ZB - 1.5], [f(0.4), G1, ZB - 1.5], 0.95, iron, 0.65);
      b.stairs(1.0, G1, 1.8, 6, P.travertine, { at: [f(1.3), 0, ZB - 1.0], rotY: (m * Math.PI) / 2 });
    }

    // the wall between the two ramps that run side by side
    b.box(0.2, DIG + 0.45, STREET - ZF, renders[0], { at: [-UW / 2, -DIG, (ZF + STREET) / 2] });

    // ---- the roof over the whole row: clay coppi, deep eaves on timber rafters, attic windows in the end gables
    coppiRoof(b, 2 * X, D, RISE, tile, { at: [0, EAVE, ZC], overhang: 0.8, ends: 0.1, wall: renders[0], step: 0.85 });
    for (const z of [ZF, ZB]) {
      const s = z > 0 ? 1 : -1;
      if (s > 0) for (const x of spread(13, -X + 0.2, X - 0.2)) b.box(0.1, 0.14, 0.75, P.oak, { at: [x, EAVE - 0.18, z + s * 0.37], jitter: false });
      b.box(2 * X + 0.2, 0.04, 0.78, tint(P.pine, -0.05), { at: [0, EAVE - 0.05, z + s * 0.39] }); // boarding over the rafters
    }
    for (const s of [-1, 1] as const) {
      const fc: Facing = s > 0 ? '+x' : '-x';
      b.window(0.7, 0.7, { at: [s * X, EAVE + 0.35, ZC], facing: fc, frame, glass: P.glassDark, border: 0.06 });
      shutterWin(b, 0.8, 1.2, [s * X, G1 + 1.0, ZC - 1.2], fc, 0.4, shutter, frame);
      shutterWin(b, 0.8, 1.2, [s * X, F1 + 1.0, ZC - 1.2], fc, 0.7, shutter, frame);
    }

    // ---- the back gardens: lawn, fences between them, a hedge at the end, a tree in each
    const gz = (ZB - 8.9) / 2;
    b.box(2 * X, 0.04, ZB + 8.9 - 1.5, P.grass, { at: [0, 0, gz - 0.75] });
    for (const x of [-UW / 2, UW / 2]) {
      b.box(0.05, 1.0, ZB + 8.9, P.oakSilver, { at: [x, 0, gz] });
    }
    b.lasting(() => { b.box(2 * X, 1.6, 0.6, P.hedge, { at: [0, 0, -8.6] }); });
    b.lasting(() => { for (const s of [-1, 1]) b.box(0.5, 1.3, ZB + 8.9 - 0.6, P.hedge, { at: [s * (X - 0.25), 0, gz - 0.3] }); });
    b.tree(b.range(3.2, 3.8), { at: [-5.0, 0, -7.4], kind: 'olive' });
    b.tree(b.range(4.2, 5.0), { at: [1.2, 0, -7.2], kind: 'round' });
    b.tree(b.range(3.0, 3.6), { at: [5.6, 0, -7.0], kind: b.pick(['olive', 'round'] as const) });
    // a garden table under an umbrella
    b.loose(() => {
      b.cyl(0.5, 0.04, P.white, { at: [-1.4, 0.72, -7.0], segs: 8 });
      b.cyl(0.03, 2.2, P.white, { at: [-1.4, 0, -7.0], segs: 4 });
      b.cone(1.2, 0.4, b.pick([P.cream, 0x3f6f5a, P.cladRed]), { at: [-1.4, 2.0, -7.0], segs: 8 });
    });

    b.collider(2 * X, D, { at: [0, 0, ZC] });
  },
};
