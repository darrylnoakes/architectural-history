import { P, tint, type BuildingDef, type Builder } from '@ah/kit';
import { lin, track } from './shared';

// the factory block: six bays by three, five storeys of 4.2 m
const X0 = -18.0;
const X1 = 16.0;
const Z0 = -11.0;
const Z1 = 5.0;
const NX = 6;
const NZ = 3;
const BX = (X1 - X0) / NX;
const BZ = (Z1 - Z0) / NZ;
const F = 4.2;
const N = 5;
const H = F * N;
/** The cut-away: the top two storeys of the two west bays of the front, one bay deep. */
const CUT_Y = F * 3;

/**
 * One wall of the factory: the concrete frame left bare (columns and floor spandrels) with steel sash
 * filling every bay. Built along local X from -len/2 to len/2, facing +Z; `open(i)` says whether bay
 * i is left open above CUT_Y for the cut-away.
 */
function wall(b: Builder, len: number, bays: number, conc: number, sash: number, open: (i: number) => boolean) {
  const bay = len / bays;
  const glassY = (top: number) => top;
  // glass, one panel per bay, and the upright glazing bars of each bay
  for (let i = 0; i < bays; i++) {
    const x = -len / 2 + (i + 0.5) * bay;
    const top = open(i) ? CUT_Y : H;
    b.box(bay - 0.5, glassY(top), 0.08, P.glassDark, { at: [x, 0, -0.1], mat: 'glass', jitter: false });
    for (const xx of lin(5, x - bay / 2 + 0.25, x + bay / 2 - 0.25).slice(1, -1)) b.box(0.06, top, 0.08, sash, { at: [xx, 0, 0.0], jitter: false });
  }
  // the level glazing bars and the spandrels, run along the wall (split where the cut opens it)
  const firstShut = (() => {
    let k = 0;
    while (k < bays && open(k)) k++;
    return k;
  })();
  for (let k = 0; k < N; k++) {
    const y0 = k * F;
    const cut = y0 >= CUT_Y && firstShut > 0;
    const xa = cut ? -len / 2 + firstShut * bay : -len / 2;
    const run = len / 2 - xa;
    const mid = (xa + len / 2) / 2;
    for (const y of [y0 + 2.1, y0 + 3.0]) b.box(run, 0.06, 0.08, sash, { at: [mid, y, 0.0], jitter: false });
    b.box(run, 1.15, 0.3, conc, { at: [mid, y0, 0.05] }); // spandrel: the slab edge and the sill wall
  }
  // the columns of the frame, standing a little proud, and the parapet
  for (let i = 0; i <= bays; i++) b.box(0.6, H + 1.3, 0.5, conc, { at: [-len / 2 + i * bay, 0, 0.1] });
  b.box(len, 1.3, 0.3, conc, { at: [0, H, 0.05] });
}

/** A mushroom column: a round shaft flaring into a capital that carries a square drop panel under the slab. */
function mushroom(b: Builder, x: number, y: number, z: number, h: number, conc: number) {
  b.cyl(0.32, h - 1.1, conc, { at: [x, y, z], segs: 8 });
  b.cyl(0.32, 0.8, conc, { at: [x, y + h - 1.1, z], rTop: 1.1, segs: 8 });
  b.box(2.2, 0.3, 2.2, conc, { at: [x, y + h - 0.3, z] });
}

export const daylightFactory: BuildingDef = {
  id: 'daylight-factory',
  name: 'Daylight factory',
  style: 'Reinforced concrete industrial',
  date: 'c. 1917',
  summary:
    'In Detroit from 1905 the architect Albert Kahn, with his brother Julius, an engineer, built car factories of reinforced concrete: a frame of columns and floor slabs that carried all the weight, so the walls between could be almost all glass. ' +
    'The daylight factory is fireproof, cheap to build and bright enough to work in by day without lamps, and it spread to industrial towns across the country, this valley among them. ' +
    'The bare concrete grid is the whole facade, filled with steel sash; inside, columns flare out at the top like mushrooms to carry the floors without beams. A tower holds the stairs and a water tank for the sprinklers, a painted sign runs along the parapet, and goods go out by rail and, more and more, by motor truck.',
  materials: ['reinforced concrete', 'steel window sash', 'glass', 'brick', 'steel water tank'],
  modelledOn:
    'Generic. The type follows Albert Kahn’s Packard plant, Detroit (Building No. 10, 1905) and Ford’s Highland Park plant (1910); the mushroom columns are the flat-slab system developed by C. A. P. Turner of Minneapolis from 1905, used in many such factories. Select it to see inside',
  lookFor: [
    { label: 'Exposed concrete frame', note: 'Columns and floor edges of bare concrete make a grid; the walls carry no weight at all.', at: [X0 + 2 * BX, 8.0, Z1 + 0.5] },
    { label: 'Steel sash', note: 'Every bay is filled with steel windows of many small panes, some of them pivoting open for air.', at: [4.0, 6.0, Z1 + 0.2] },
    { label: 'Mushroom columns', note: 'Inside, each column spreads into a wide capital so the floor slab needs no beams: open, well-lit floors for machines.', at: [X0 + BX, 15.6, Z1 - BZ] },
    { label: 'Stair and tank tower', note: 'The stair is kept in a tower at the corner, with the steel tank that feeds the sprinklers on top.', at: [13.6, 33.0, 8.9] },
    { label: 'Loading dock and siding', note: 'Boxcars on the siding are loaded straight from a dock at their floor height; a motor truck waits beside it.', at: [-9.0, 1.4, 6.6] },
  ],
  influences: ['american-factories'],
  build(b) {
    const conc = b.pick([P.concrete, tint(P.concrete, 0.04), P.concreteWhite]);
    const sash = b.pick([P.castIron, P.doorGreen, tint(P.castIron, 0.1)]);
    const cut = b.cutaway;
    const mx = (X0 + X1) / 2;
    const mz = (Z0 + Z1) / 2;

    b.box(40, 0.04, 26, tint(P.concreteDark, 0.06), { at: [0, 0, 0], jitter: false });
    // a core so nothing shows through the glass, with the cut corner left out
    b.box(X1 - X0 - 1.2, H, Z1 - Z0 - 1.6 - BZ, tint(P.concreteDark, -0.2), { at: [mx, 0, mz - BZ / 2] });
    b.box(X1 - X0 - 1.2 - 2 * BX, H, BZ, tint(P.concreteDark, -0.2), { at: [mx + BX, 0, Z1 - 0.8 - BZ / 2] });
    if (!cut) b.box(2 * BX - 0.6, H - CUT_Y, BZ, tint(P.concreteDark, -0.2), { at: [X0 + BX, CUT_Y, Z1 - 0.8 - BZ / 2] });
    b.box(2 * BX - 0.6, CUT_Y, BZ, tint(P.concreteDark, -0.2), { at: [X0 + BX, 0, Z1 - 0.8 - BZ / 2] });

    // the four walls
    b.group({ at: [mx, 0, Z1] }, () => wall(b, X1 - X0, NX, conc, sash, (i) => cut && i < 2));
    b.group({ at: [mx, 0, Z0], rotY: Math.PI }, () => wall(b, X1 - X0, NX, conc, sash, () => false));
    b.group({ at: [X1, 0, mz], rotY: Math.PI / 2 }, () => wall(b, Z1 - Z0, NZ, conc, sash, () => false));
    b.group({ at: [X0, 0, mz], rotY: -Math.PI / 2 }, () => wall(b, Z1 - Z0, NZ, conc, sash, (i) => cut && i === NZ - 1));
    // the roof slab, with the corner over the cut-away left off
    b.box(X1 - X0, 0.4, Z1 - Z0 - BZ, conc, { at: [mx, H, mz - BZ / 2] });
    b.box(X1 - X0 - 2 * BX, 0.4, BZ, conc, { at: [mx + BX, H, Z1 - BZ / 2] });
    if (!cut) b.box(2 * BX, 0.4, BZ, conc, { at: [X0 + BX, H, Z1 - BZ / 2] });
    else {
      // inside the cut: the floor slabs of the top two storeys and their mushroom columns
      for (const y of [CUT_Y, CUT_Y + F]) b.box(2 * BX - 0.4, 0.3, BZ - 0.4, tint(conc, -0.04), { at: [X0 + BX, y - 0.3, Z1 - BZ / 2] });
      for (const y of [CUT_Y, CUT_Y + F]) {
        mushroom(b, X0 + BX, y, Z1 - BZ, F - 0.3, conc);
        mushroom(b, X0 + 2 * BX, y, Z1 - BZ, F - 0.3, conc);
      }
      // machines on the floor: lathes in a row, a line shaft overhead
      for (const x of lin(3, X0 + 1.8, X0 + 2 * BX - 1.8)) {
        b.box(1.8, 1.0, 0.7, P.doorGreen, { at: [x, CUT_Y, Z1 - 1.6] });
        b.box(0.5, 0.5, 0.6, P.castIron, { at: [x - 0.6, CUT_Y + 1.0, Z1 - 1.6] });
      }
      b.log(0.06, 2 * BX - 0.6, P.steel, { at: [X0 + BX, CUT_Y + F - 1.1, Z1 - 1.6], segs: 5 });
    }

    // ---- the stair and tank tower at the front east corner, with the steel tank on legs
    const tx = 13.6;
    const tz = Z1 + 1.8;
    const tw = 4.8;
    const tH = H + 4.6;
    b.box(tw, tH, 3.6, conc, { at: [tx, 0, tz - 0.6] });
    for (const y of lin(6, 1.2, tH - 3.0)) b.box(1.0, 2.2, 0.1, P.glassDark, { at: [tx, y, tz + 1.22], mat: 'glass', jitter: false });
    b.panel(1.6, 2.4, P.doorGreen, { at: [tx - 1.2, 0, tz + 1.2], facing: '+z' });
    b.box(tw + 0.3, 0.5, 3.9, conc, { at: [tx, tH, tz - 0.6] });
    for (const [dx, dz] of [
      [-1.6, -1.6],
      [1.6, -1.6],
      [1.6, 1.0],
      [-1.6, 1.0],
    ]) b.box(0.25, 4.4, 0.25, P.castIron, { at: [tx + dx, tH + 0.5, tz - 0.6 + dz + 0.3] });
    b.cyl(2.5, 4.4, tint(P.castIron, 0.12), { at: [tx, tH + 4.9, tz - 0.6], segs: 12 });
    b.cone(2.6, 1.4, P.castIron, { at: [tx, tH + 9.3, tz - 0.6], segs: 12 });
    b.cyl(0.25, tH + 4.9, P.castIron, { at: [tx + 2.0, 0, tz - 2.1], segs: 6 }); // the riser

    // ---- the painted sign along the front parapet: a cream board with dark lettering
    b.box(20.0, 1.0, 0.08, P.cream, { at: [-4.0, H + 0.15, Z1 + 0.38], jitter: false });
    let lx = -13.4;
    for (const w of [0.7, 0.5, 0.7, 0.6, 0.7, 0, 0.6, 0.7, 0.5, 0.7, 0.7, 0.6, 0, 0.7, 0.5, 0.7, 0.6, 0.7, 0.5, 0.6]) {
      if (w > 0) b.box(w * 0.8, 0.62, 0.04, P.doorRed, { at: [lx + w / 2, H + 0.34, Z1 + 0.44], jitter: false });
      lx += w > 0 ? w + 0.2 : 0.6;
    }

    // ---- the loading dock along the front, its canopy, the siding with a boxcar, a motor truck
    b.box(20.0, 1.2, 2.8, conc, { at: [-6.0, 0, Z1 + 1.9] });
    b.box(20.4, 0.25, 3.4, P.castIron, { at: [-6.0, 4.2, Z1 + 1.9] });
    for (const x of lin(5, -15.6, 3.6)) b.beam([x, 4.2, Z1 + 3.4], [x, 5.4, Z1 + 0.3], 0.15, 0.15, P.castIron);
    track(b, -20, 20, 10.2);
    b.loose(() => {
      b.group({ at: [-9.0, 0.3, 10.2] }, () => {
        b.box(12.0, 0.5, 2.6, P.timberBlack, { at: [0, 0.6, 0] });
        b.box(12.0, 3.0, 2.8, P.barnRed, { at: [0, 1.1, 0] });
        b.box(12.2, 0.2, 3.0, tint(P.barnRed, -0.1), { at: [0, 4.1, 0] });
        b.panel(1.8, 2.4, tint(P.barnRed, -0.06), { at: [0, 1.3, -1.4], facing: '-z' });
        for (const x of [-4.4, 4.4]) b.sym((s) => b.log(0.42, 0.15, P.timberBlack, { at: [x, -0.3, s * 0.75], axis: 'x', segs: 8 }));
      });
    });
    // a chain-drive truck of the 1910s, its sloping hood ahead of the radiator, crates on the bed
    b.loose(() => {
      b.group({ at: [7.0, 0, 8.6], rotY: Math.PI / 2 }, () => {
        b.box(1.7, 0.3, 6.0, P.timberBlack, { at: [0, 0.75, 0] });
        b.extrude([[0, 0], [1.5, 0], [1.5, 0.9], [0, 1.2]], 1.4, P.doorGreen, { at: [0, 1.05, 2.0], rot: [0, -Math.PI / 2, 0] });
        b.box(1.6, 1.3, 0.1, P.castIron, { at: [0, 1.05, 1.95] }); // the radiator behind the hood
        b.box(1.6, 0.1, 1.4, P.doorGreen, { at: [0, 2.6, 1.2] });
        for (const s of [-1, 1]) b.box(0.08, 1.5, 0.08, P.timberBlack, { at: [s * 0.75, 1.05, 0.6] });
        b.box(1.7, 0.15, 3.6, P.oak, { at: [0, 1.05, -1.2] });
        for (const [x, z] of [
          [-0.4, -0.4],
          [0.4, -0.4],
          [0, -1.6],
          [-0.4, -2.6],
        ]) b.box(0.75, 0.7, 0.9, P.pine, { at: [x, 1.2, z] });
        for (const z of [2.4, -2.0]) b.sym((s) => b.log(0.45, 0.25, P.timberBlack, { at: [s * 0.8, 0, z], axis: 'x', segs: 8 }));
      });
    });

    b.collider(X1 - X0, Z1 - Z0, { at: [mx, 0, mz] });
    b.collider(tw, 3.6, { at: [tx, 0, tz - 0.6] });
    b.collider(20.0, 2.8, { at: [-6.0, 0, Z1 + 1.9] });
  },
};
