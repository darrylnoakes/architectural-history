import { P, car, mix, tint, type BuildingDef } from '@ah/kit';
import { courses, pave, pitched, sash, shrub, youngTree } from './shared';

const PASTELS = [0xc9dcc4, 0xe6cfc4, 0xc4d4e0, 0xe8dfb0, 0xd8d8cc, 0xd9c8dc];

export const levittowner: BuildingDef = {
  id: 'levittowner',
  name: 'Levitt house',
  style: 'Postwar tract house',
  date: 'c. 1952',
  summary:
    'After the war millions of families needed houses, and federally insured mortgages let them buy with little down. In 1952 William Levitt began building a whole new town of some 17,300 houses in the fields of Bucks County, the work done in a fixed sequence by gangs who moved from lot to lot as on an assembly line turned inside out. ' +
    'This is his commonest model there, the Levittowner: one storey on a concrete slab with the heating pipes cast into it, so there is no cellar to dig, walls clad in asbestos-cement shingles, a carport instead of a garage. ' +
    'The kitchen is at the front, so a parent can watch the children in the yard, and the living room is at the back, with a wall of glass on the garden. ' +
    'Levitt sold the houses to white buyers only. When the first Black family, Daisy and William Myers, bought one second-hand in 1957, crowds gathered outside night after night and the harassment went on for a year, until the state took the ringleaders to court.',
  materials: ['concrete slab with radiant heating pipes', 'asbestos-cement shingles', 'asphalt shingle roof', 'large panes of glass'],
  modelledOn:
    'The "Levittowner", the most numerous of the six models built by Levitt and Sons at Levittown, Pennsylvania (1952 to 1958): one storey, slab floor with radiant heating, carport, kitchen at the front and a glass wall to the back garden. Simplified; the colour of each house was one of a few set by the builder.',
  influences: ['levittown'],
  lookFor: [
    { label: 'Slab on the ground', note: 'The house sits on a concrete slab with hot-water pipes cast in it: no cellar, no footings to dig, and warm floors.', at: [-5.2, 0.2, 2.5] },
    { label: 'Carport', note: 'A roof on posts for the car, cheaper than a garage: by now nearly every family here has one.', at: [5.4, 2.5, 2.5] },
    { label: 'Kitchen at the front', note: 'The kitchen window looks onto the street and the front lawn, where the children play.', at: [0.4, 1.8, 2.5] },
    { label: 'Picture window', note: 'At the back the living room opens onto the garden through a wall of big panes of glass.', at: [-3.4, 1.4, -5.3] },
    { label: 'Young tree', note: 'Levitt planted trees on the lots of what had been open farmland.', at: [-3.4, 1.8, 6.6] },
  ],
  build(b) {
    const wall = tint(b.variant === 0 ? PASTELS[0] : b.pick(PASTELS), b.range(-0.02, 0.02));
    const trim = b.pick([P.white, P.cream]);
    const roof = tint(b.pick([P.asphaltShingle, tint(P.asphaltShingle, 0.08), tint(P.slate, 0.05), mix(P.asphaltShingle, P.leafDark, 0.3)]), b.range(-0.02, 0.03));
    const door = b.pick([P.doorRed, P.white, tint(P.doorBlue, 0.1), P.doorYellow]);
    const carCol = b.pick([0x3b4a5a, 0x5a3a32, 0x2d3f33, 0x6a6a62, 0x1f2328]);

    const xc = -1.2;
    const W = 9.8;
    const zf = 2.4;
    const D = 7.6;
    const zb = zf - D;
    const zc = (zf + zb) / 2;
    const slab = 0.2;
    const wallH = 2.45;

    // the lot: lawn, a concrete walk, an asphalt drive to the carport
    b.box(15.9, 0.02, 19.9, P.grass, { at: [0, 0, 0], jitter: false });
    pave(b, 1.0, 7.4, P.concrete, [xc + 1.6, 0, 6.2]);
    pave(b, 3.0, 13.4, P.tarmac, [5.4, 0, 3.3]);

    // the slab and the walls of asbestos-cement shingles
    b.box(W + 0.2, slab, D + 0.2, P.concrete, { at: [xc, 0, zc] });
    b.box(W, wallH, D, wall, { at: [xc, slab, zc] });
    courses(b, W, wallH - 0.1, [xc, slab, zf], '+z', tint(wall, -0.07), 0.3);
    courses(b, W, wallH - 0.1, [xc, slab, zb], '-z', tint(wall, -0.07), 0.3);
    courses(b, D, wallH - 0.1, [xc - W / 2, slab, zc], '-x', tint(wall, -0.07), 0.3);
    // a low gable roof, a fireplace chimney and the television aerial
    const top = slab + wallH;
    pitched(b, W, D, 1.4, roof, { at: [xc, top, zc], overhang: 0.5, ends: 0.35, wall, thick: 0.1, courses: 4, ridgeCap: tint(roof, -0.06) });
    b.chimney(0.7, 1.5, 0.7, P.brickRed, { at: [xc + 0.6, top + 0.8, zc - 0.6] });
    b.cyl(0.025, 2.0, P.aluminium, { at: [xc - 2.4, top + 1.3, zc], segs: 4 });
    for (const [y, w] of [[1.6, 1.5], [1.85, 1.2], [2.05, 0.9]] as [number, number][]) b.box(w, 0.03, 0.03, P.aluminium, { at: [xc - 2.4, top + 1.3 + y, zc], jitter: false });

    // front: the kitchen window over the sink, the door, a bedroom window
    const g = { frame: trim, sill: trim };
    sash(b, 1.8, 0.9, [xc + 1.6 - 1.7, slab + 1.2, zf], '+z', '1/1', g);
    b.panel(0.95, 2.05, door, { at: [xc + 1.6, slab, zf], facing: '+z', depth: 0.06 });
    for (let i = 0; i < 3; i++) b.panel(0.18, 0.18, P.windowDark, { at: [xc + 1.6, slab + 1.3 + i * 0.22, zf], facing: '+z', depth: 0.08 });
    b.box(1.4, 0.15, 1.0, P.concrete, { at: [xc + 1.6, 0, zf + 0.6] });
    sash(b, 1.3, 1.1, [xc - 3.4, slab + 1.0, zf], '+z', '1/1', g);
    b.box(1.6, 0.06, 0.12, trim, { at: [xc - 3.4, slab + 2.12, zf + 0.04] });
    // back: the living room's wall of glass, and a bedroom window
    b.panel(3.9, 2.15, trim, { at: [xc - 2.2, slab + 0.15, zb], facing: '-z', depth: 0.05 });
    for (const k of [-1, 0, 1]) b.panel(1.18, 1.95, P.glassDark, { at: [xc - 2.2 + k * 1.24, slab + 0.25, zb], facing: '-z', depth: 0.08, mat: 'glass' });
    sash(b, 1.3, 1.1, [xc + 2.6, slab + 1.0, zb], '-z', '1/1', g);
    b.panel(0.9, 2.0, trim, { at: [xc + 0.6, slab, zb], facing: '-z', depth: 0.06 });
    // the side away from the carport: two bedroom windows
    for (const z of [zc + 1.6, zc - 1.8]) sash(b, 1.1, 1.0, [xc - W / 2, slab + 1.1, z], '-x', '1/1', g);

    // the carport: a flat roof on slim posts against the house, a storage closet at the back
    const cx = xc + W / 2 + 1.6;
    const cz0 = zf + 0.2;
    const cz1 = zb + 1.6;
    const cw = 3.2;
    b.box(cw, 0.15, cz0 - cz1, P.concrete, { at: [cx, 0, (cz0 + cz1) / 2] });
    for (const z of [cz0 - 0.15, (cz0 + cz1) / 2, cz1 + 0.15]) b.box(0.1, wallH, 0.1, trim, { at: [cx + cw / 2 - 0.1, 0.15, z] });
    b.box(cw + 0.3, 0.2, cz0 - cz1 + 0.3, trim, { at: [cx, top - 0.05, (cz0 + cz1) / 2] });
    b.box(cw, wallH, 1.4, wall, { at: [cx, 0.15, cz1 + 0.7] });
    b.panel(0.85, 1.95, trim, { at: [cx, 0.15, cz1 + 1.4], facing: '+z', depth: 0.05 });
    car(b, 'thirties', carCol, [cx - 0.1, 0.15, cz0 - 2.2], 0);

    // the garden: foundation shrubs, the young tree, a rotary clothes line at the back
    for (const x of [-5.4, -4.4, -2.2]) shrub(b, [xc + x + 2.2, 0, zf + 0.6], 0.38);
    youngTree(b, [-3.4, 0, 6.6], 2.6);
    youngTree(b, [-5.0, 0, -8.0], 2.4, P.leafDark);
    b.cyl(0.04, 1.9, P.aluminium, { at: [1.6, 0, -8.0], segs: 4 });
    for (let i = 0; i < 4; i++) b.box(2.0, 0.03, 0.03, P.aluminium, { at: [1.6, 1.85, -8.0], rotY: (i * Math.PI) / 4, jitter: false });
  },
};
