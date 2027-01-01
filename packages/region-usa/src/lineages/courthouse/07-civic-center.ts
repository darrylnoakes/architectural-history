import { P, mix, spread, tint, type BuildingDef, type Builder } from '@ah/kit';
import { Flat, flagpole, pave, rectCollider, steps, type V3 } from './helpers';

/** The plaza: a paved deck a little above the street, over the whole plot. */
const PLAZA = 0.45;
const EDGE = 21.8;
/** The city hall slab: x SX0..SX1, z SZ0..SZ1; a glazed ground floor and five office floors. */
const SX0 = -20;
const SX1 = 8;
const SZ0 = -20.5;
const SZ1 = -9;
const LOBBY = 4.6;
const FL = 3.5;
const NF = 5;
const SLAB_TOP = PLAZA + LOBBY + FL * NF;
/** The round council chamber, joined to the slab by a glass link. */
const ROT = { x: -11, z: 4, r: 6.8, h: 7.2 };
/** The public library: a low pavilion under a deep roof. */
const LIB = { x0: 4, x1: 20.5, z0: -5, z1: 11, h: 8.4 };

/** An abstract sculpture of welded weathering-steel plates, on a low base. */
function sculpture(b: Builder, x: number, z: number): void {
  return b.lasting(() => {
    const steel = P.rust;
    b.box(3.2, 0.4, 3.2, P.concreteDark, { at: [x, PLAZA, z] });
    b.group({ at: [x, PLAZA + 0.4, z] }, () => {
      b.extrude([[-0.3, 0], [0.3, 0], [0.9, 4.2], [0.3, 7.4], [0.0, 7.0], [0.2, 4.4]], 0.18, steel, { rotY: 0.3 });
      b.extrude([[-0.4, 0], [0.2, 0], [-0.4, 3.6], [-1.6, 5.6], [-1.9, 5.3], [-0.8, 3.4]], 0.18, steel, { rotY: -0.9 });
      b.extrude([[0, 0], [0.5, 0], [1.6, 2.6], [2.2, 3.0], [2.0, 3.3], [1.2, 2.8]], 0.18, tint(steel, -0.05), { rotY: 1.9 });
      b.box(0.9, 0.18, 0.9, steel, { at: [0.6, 4.1, 0.1], rot: [0.3, 0.4, 0.5] });
    });
  });
}

export const civicCenter: BuildingDef = {
  id: 'civic-center',
  name: 'Civic center',
  style: 'Modernist',
  date: '1967',
  summary:
    'Urban renewal, with federal money for buying and clearing the land, sweeps away blocks of old houses and shops, and the city builds a civic center in their place, as Bethlehem did in 1967. ' +
    'Instead of one palace it is a group of separate modern buildings on an open paved plaza: an office slab for the city’s departments, a round council chamber where the public can watch the council at work, and a new public library. ' +
    'The forms are plain and the materials industrial, precast concrete, glass in aluminium frames and steel, with a large abstract sculpture in the middle of the plaza. ' +
    'Planners hoped the plaza would become the town’s new square; on most days it stood windswept, and what had been cleared for it is still argued over.',
  materials: ['precast concrete', 'aluminium-framed glass', 'brick', 'weathering steel', 'concrete paving'],
  lookFor: [
    { label: 'Office slab', note: 'A long, thin block of offices with closely spaced concrete fins, raised over a glass-walled lobby.', at: [SX1 - 4, SLAB_TOP - 5, SZ1 + 0.4] },
    { label: 'Council chamber drum', note: 'The council meets in a round building of its own, so its most public room is the easiest to find.', at: [ROT.x + ROT.r * 0.7, PLAZA + 4.6, ROT.z + ROT.r * 0.75] },
    { label: 'Library pavilion', note: 'A low library under a deep flat roof that shades a glass ground floor.', at: [LIB.x1 - 2, PLAZA + 2.4, LIB.z1 + 0.3] },
    { label: 'Plaza', note: 'An open paved square with planters and a fountain, laid over the streets and blocks that urban renewal swept away.', at: [-2, PLAZA + 0.3, 16] },
    { label: 'Abstract sculpture', note: 'Welded steel shapes with no figure in them, whose meaning is left to the title: the plaza’s monument is to modernity itself.', at: [1.0, PLAZA + 5.5, 13] },
  ],
  modelledOn:
    'The City Center of Bethlehem, Pennsylvania (1967): a city hall, a round council chamber (the Town Hall Rotunda) and a public library on a plaza with a steel sculpture about 18 m high, Symbol of Progress by Joseph J. Greenberg (1967); the forms here are generic',
  build(b) {
    const conc = tint(P.concreteWhite, b.range(-0.02, 0.01));
    const concD = tint(conc, -0.12);
    const glass = mix(P.glassDark, P.glass, 0.25);
    const f = new Flat(b);

    // ---------------------------------------------------------- the plaza deck, with steps all along the front
    b.box(EDGE * 2, PLAZA, EDGE * 2 - 2, mix(P.paving, P.concrete, 0.5), { at: [0, 0, -1] });
    b.deck(EDGE * 2, EDGE * 2 - 2, PLAZA, { at: [0, 0, -1] });
    steps(b, EDGE * 2, PLAZA, 2, 3, P.concrete, [0, 0, EDGE - 1]);
    // a grid of joints in the paving
    for (const x of spread(11, -EDGE + 2, EDGE - 2)) b.box(0.08, 0.02, EDGE * 2 - 2.4, concD, { at: [x, PLAZA, -1], jitter: false });
    for (const z of spread(9, -EDGE + 2, EDGE - 3)) b.box(EDGE * 2 - 0.4, 0.02, 0.08, concD, { at: [0, PLAZA, z], jitter: false });

    // ---------------------------------------------------------- the city hall slab
    const SW = SX1 - SX0;
    const SD = SZ1 - SZ0;
    const sxc = (SX0 + SX1) / 2;
    const szc = (SZ0 + SZ1) / 2;
    // glazed lobby set back under the slab, between round columns
    b.box(SW - 3, LOBBY, SD - 3, glass, { at: [sxc, PLAZA, szc], mat: 'glass' });
    for (const x of spread(8, SX0 + 0.8, SX1 - 0.8)) for (const z of [SZ0 + 0.8, SZ1 - 0.8]) b.cyl(0.4, LOBBY, conc, { at: [x, PLAZA, z], segs: 8 });
    const y1 = PLAZA + LOBBY;
    b.box(SW, FL * NF, SD, glass, { at: [sxc, y1, szc], mat: 'glass' });
    for (let i = 0; i <= NF; i++) b.box(SW + 0.1, 0.7, SD + 0.1, conc, { at: [sxc, y1 + i * FL - (i === 0 ? 0 : 0.35), szc], jitter: false });
    // the fins: precast, close-set, full height on the long faces
    for (const x of spread(19, SX0 + 0.75, SX1 - 0.75)) for (const s of [-1, 1]) b.box(0.35, FL * NF, 0.7, conc, { at: [x, y1, szc + s * (SD / 2 + 0.3)], jitter: false });
    // solid end walls of brick, and the roof with its plant room
    for (const s of [-1, 1]) b.box(0.6, FL * NF + 0.7, SD + 0.6, P.brickBuff, { at: [s > 0 ? SX1 + 0.3 : SX0 - 0.3, y1, szc] });
    b.box(SW + 0.8, 0.9, SD + 1.2, conc, { at: [sxc, SLAB_TOP, szc] });
    b.box(9, 3.0, 6, concD, { at: [sxc + 3, SLAB_TOP + 0.9, szc] });
    // the city's name in steel letters over the entrance
    for (let i = 0; i < 8; i++) f.rect(P.stainless, [SX1 - 9 + i * 0.9, y1 - 0.1, SZ1 + 0.06], '+z', 0, -0.05, 0.6, 0.5, 0.01);

    // ---------------------------------------------------------- the council chamber, round, with a glass link
    const { x: rx, z: rz, r, h } = ROT;
    b.cyl(r - 0.8, 2.6, glass, { at: [rx, PLAZA, rz], segs: 20, mat: 'glass' });
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      b.box(0.4, 2.6, 0.4, conc, { at: [rx + Math.sin(a) * (r - 0.4), PLAZA, rz + Math.cos(a) * (r - 0.4)], jitter: false });
    }
    b.cyl(r, h - 2.6, conc, { at: [rx, PLAZA + 2.6, rz], segs: 20 });
    // vertical ribs and slot windows round the drum
    for (let i = 0; i < 20; i++) {
      const a = ((i + 0.5) / 20) * Math.PI * 2;
      const at: V3 = [rx + Math.sin(a) * r, PLAZA + 2.6, rz + Math.cos(a) * r];
      if (i % 2) f.rect(P.glassDark, at, a, 0, 0.5, 0.45, h - 3.8, 0.02);
      else f.rect(concD, at, a, 0, 0, 0.3, h - 2.6, 0.04);
    }
    b.cyl(r + 0.5, 0.7, conc, { at: [rx, PLAZA + h, rz], segs: 20 });
    b.dome(r - 0.3, P.concrete, { at: [rx, PLAZA + h + 0.7, rz], segs: 20, squash: 0.22 });
    // the glass link to the slab
    const lz0 = SZ1 + 0.4;
    const lz1 = rz - r + 0.6;
    b.box(3.6, 3.2, lz1 - lz0, glass, { at: [rx, PLAZA, (lz0 + lz1) / 2], mat: 'glass' });
    b.box(4.0, 0.4, lz1 - lz0, conc, { at: [rx, PLAZA + 3.2, (lz0 + lz1) / 2] });

    // ---------------------------------------------------------- the library pavilion
    const lw = LIB.x1 - LIB.x0;
    const ld = LIB.z1 - LIB.z0;
    const lxc = (LIB.x0 + LIB.x1) / 2;
    const lzc = (LIB.z0 + LIB.z1) / 2;
    b.box(lw - 2.4, 3.6, ld - 2.4, glass, { at: [lxc, PLAZA, lzc], mat: 'glass' });
    b.box(lw, LIB.h - 3.6 - 1.0, ld, P.brickBuff, { at: [lxc, PLAZA + 3.6, lzc] });
    // narrow vertical windows in the brick upper floor
    for (const x of spread(9, LIB.x0 + 1.2, LIB.x1 - 1.2)) {
      f.rect(P.glassDark, [x, PLAZA + 3.6, LIB.z1], '+z', 0, 0.6, 0.5, 2.6, 0.02);
      f.rect(P.glassDark, [x, PLAZA + 3.6, LIB.z0], '-z', 0, 0.6, 0.5, 2.6, 0.02);
    }
    for (const z of spread(9, LIB.z0 + 1.2, LIB.z1 - 1.2)) {
      f.rect(P.glassDark, [LIB.x1, PLAZA + 3.6, z], '+x', 0, 0.6, 0.5, 2.6, 0.02);
      f.rect(P.glassDark, [LIB.x0, PLAZA + 3.6, z], '-x', 0, 0.6, 0.5, 2.6, 0.02);
    }
    // the deep roof: a thick concrete fascia standing out all round
    b.box(lw + 2.4, 1.0, ld + 2.4, conc, { at: [lxc, PLAZA + LIB.h - 1.0, lzc] });
    b.box(lw + 2.0, 0.08, ld + 2.0, concD, { at: [lxc, PLAZA + LIB.h - 1.05, lzc], jitter: false });
    for (const [x, z] of [
      [LIB.x0 + 0.4, LIB.z1 - 0.4],
      [LIB.x1 - 0.4, LIB.z1 - 0.4],
      [LIB.x0 + 0.4, LIB.z0 + 0.4],
      [LIB.x1 - 0.4, LIB.z0 + 0.4],
    ] as [number, number][])
      b.box(0.8, 3.6, 0.8, conc, { at: [x, PLAZA, z] });
    f.rect(P.stainless, [lxc, PLAZA, LIB.z1 - 1.2], '+z', 0, 0, 3.2, 2.6, 0.02); // the doors

    // ---------------------------------------------------------- the plaza: sculpture, fountain, flags, planters
    sculpture(b, 1, 13);
    b.box(9, 0.5, 4.4, conc, { at: [-10, PLAZA, 15.5] });
    b.box(8.4, 0.05, 3.8, P.water, { at: [-10, PLAZA + 0.42, 15.5], mat: 'glass', jitter: false });
    b.loose(() => {
      for (const x of [-12.5, -10, -7.5]) b.cyl(0.08, 1.4, P.white, { at: [x, PLAZA + 0.45, 15.5], segs: 4, rTop: 0.02 });
    });
    for (const x of [-19.5, -17, -14.5]) flagpole(b, [x, PLAZA, 19.2], 12, { w: 2.2, h: 1.3 });
    for (const [x, z] of [
      [-18, 9],
      [-18, 15],
      [-3, 4],
      [8, 16.5],
      [19, 16.5],
    ] as [number, number][]) {
      b.box(2.4, 0.7, 2.4, concD, { at: [x, PLAZA, z] });
      b.tree(5.5, { kind: 'round', at: [x, PLAZA + 0.7, z] });
      b.collider(2.4, 2.4, { at: [x, 0, z] });
    }
    // benches
    for (const [x, z] of [
      [-4, 10],
      [5, 9.5],
      [-1, 18.5],
    ] as [number, number][])
      b.box(3, 0.45, 0.7, concD, { at: [x, PLAZA, z] });
    f.flush();

    // ---------------------------------------------------------- colliders
    rectCollider(b, SX0 + 1.5, SX1 - 1.5, SZ0 + 1.5, SZ1 - 1.5);
    for (const s of [-1, 1]) b.collider(0.6, SD + 0.6, { at: [s > 0 ? SX1 + 0.3 : SX0 - 0.3, 0, szc] });
    for (const x of spread(8, SX0 + 0.8, SX1 - 0.8)) for (const z of [SZ0 + 0.8, SZ1 - 0.8]) b.collider(0.8, 0.8, { at: [x, 0, z] });
    b.collider(r * 2, r * 2, { at: [rx, 0, rz] });
    b.collider(3.6, lz1 - lz0, { at: [rx, 0, (lz0 + lz1) / 2] });
    rectCollider(b, LIB.x0 + 1.2, LIB.x1 - 1.2, LIB.z0 + 1.2, LIB.z1 - 1.2);
    b.collider(3.2, 3.2, { at: [1, 0, 13] });
    b.collider(9, 4.4, { at: [-10, 0, 15.5] });
  },
};
