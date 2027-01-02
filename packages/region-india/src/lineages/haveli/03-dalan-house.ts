import { P, charpoy, linspace, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { flight, gardenTree, niche, oilLamp, openRange, parapet, pots, quad, range, rect, slab, solid, well } from './shared';

/** A length of battered outer wall: its foot stands out beyond its top. Runs along X, its outer face to +Z. */
function batteredWall(b: Builder, len: number, h: number, color: number, at: [number, number, number], rotY: number, out = 0.55, t = 0.7) {
  b.extrude([[-out, 0], [0, h], [t, h], [t, 0]], len, color, { at, rotY: rotY + Math.PI / 2 });
}

export const dalanHouse: BuildingDef = {
  id: 'dalan-house',
  name: 'Sultanate house with a dalan',
  style: 'Tughluq',
  date: 'c. 1390',
  summary:
    'The house of an officer posted here by the Sultan of Delhi. From the lane it is a blank, slightly sloping wall of plastered rubble with one pointed gate. ' +
    'Inside, a hall with three arches, the dalan, fills the north side of the court and faces south, so that the low winter sun warms it and the high summer sun does not reach in. ' +
    'True arches, a dome and strong lime mortar are the new things since the chief’s house; the flat roofs and the inward plan are old. ' +
    'No house of this kind is known to survive in this town or the country round it. Its parts follow ruins at Delhi, which are much larger.',
  materials: ['rubble stone in lime mortar', 'thick lime plaster', 'reused stone pillars and brackets', 'timber and earth roofs', 'grey stone at the gate'],
  modelledOn: 'No single building. The sloping plastered walls, plain arches and low dome follow Tughluq work in Delhi, such as the palace ruin called Bijay Mandal; the scale and the plan of the house are a reconstruction',
  influences: ['arch-and-dome'],
  lookFor: [
    { label: 'Dalan', note: 'A deep hall open to the court through three pointed arches. It stays the chief room of a north Indian courtyard house for the next five centuries.', at: [0, 4.7, 0.2] },
    { label: 'Sloping walls', note: 'The outer walls lean inward as they rise, a habit of builders under the Tughluq sultans that makes even a house look like a fort.', at: [9.5, 3.0, 17.7] },
    { label: 'Pointed gate', note: 'A plain arch in a plain wall, high enough for a rider. Two arcs meet in a point; carved figures are gone.', at: [0, 4.5, 18.2] },
    { label: 'Domed corner room', note: 'A low dome on eight sides, probably the coolest room in the house. The dome came to this country with the first sultans, two centuries before.', at: [-10.2, 8.6, -4.2] },
    { label: 'Garden pavilion', note: 'A small open shelter in the walled garden, on old temple-style pillars and beams, which local masons went on using.', at: [0, 3.5, -12.4] },
  ],
  build(b) {
    const wall = b.pick([P.limewashOld, tint(P.limewashOld, 0.02), mix(P.limewashOld, P.chunam, 0.35)]);
    const inner = mix(wall, P.chunam, 0.5), stone = P.ghatStone, roof = tint(P.dungFloor, 0.06), shade = tint(wall, -0.22);
    const H = 5.0;

    slab(b, rect(-13, 13, -7, 16.8), 0, 0.1, P.dungFloor);
    slab(b, rect(-7.2, 7.2, 0, 11.4), 0.1, 0.05, mix(P.ghatStone, P.limewashOld, 0.5));

    // ---- the battered outer wall round the house (its face to the lane, its back carried up as a parapet)
    const X = 13, zF = 17.2, zB = -7.4;
    b.sym((s) => {
      // an upright wall with a sloping face laid against it, mitred at the corner
      const h = H + 1, o = 0.55, zr = zB - 0.9;
      slab(b, s > 0 ? rect(3.2, X, zF - 0.7, zF) : rect(-X, -3.2, zF - 0.7, zF), 0, h, wall, { jitter: false });
      slab(b, s > 0 ? rect(X - 0.7, X, zr, zF - 0.7) : rect(-X, -X + 0.7, zr, zF - 0.7), 0, h, wall, { jitter: false });
      const face = (p: [number, number, number][]) => quad(b, s > 0 ? p : [...p].reverse(), wall);
      face([[s * 3.2, 0, zF + o], [s * (X + o), 0, zF + o], [s * X, h, zF], [s * 3.2, h, zF]]);
      face([[s * (X + o), 0, zF + o], [s * (X + o), 0, zr - o], [s * X, h, zr], [s * X, h, zF]]);
      face([[s * (X + o), 0, zr - o], [s * (X - 0.7), 0, zr - o], [s * (X - 0.7), h, zr], [s * X, h, zr]]);
    });
    // ---- closed ranges inside it
    range(b, rect(-12.4, -3.1, 11.8, 16.7), 0, H, inner, { roof, rail: 0 });
    range(b, rect(3.1, 12.4, 11.8, 16.7), 0, H, inner, { roof, rail: 0 });
    range(b, rect(-12.4, -7.6, -0.4, 11.8), 0, H, inner, { roof, rail: 0 });
    range(b, rect(7.6, 12.4, -0.4, 11.8), 0, H, inner, { roof, rail: 0 });
    // low parapets towards the court
    for (const r of [rect(-7.9, -7.6, -0.4, 11.8), rect(7.6, 7.9, -0.4, 2.9), rect(7.6, 7.9, 4.4, 11.8), rect(-7.9, -3.1, 11.8, 12.1), rect(3.1, 7.9, 11.8, 12.1)]) slab(b, r, H, 0.7, inner);
    // rooms open to the court through small pointed doorways with a niche for a lamp beside each
    b.sym((s) => {
      for (const z of s > 0 ? [2.2] : [2.2, 6, 9.6]) niche(b, [s * 7.6, 0.1, z], s > 0 ? '-x' : '+x', 1.7, 2.9, 1.05, 2.25, tint(inner, 0.02), P.oakDark);
      niche(b, [s * 5.4, 0.1, 11.8], '-z', 1.7, 2.9, 1.05, 2.25, tint(inner, 0.02), P.oakDark);
      for (const z of s > 0 ? [] : [4.1, 7.8]) b.panel(0.32, 0.45, shade, { at: [s * 7.6, 1.5, z], facing: s > 0 ? '-x' : '+x', shape: 'pointed', depth: 0.02 });
      if (s < 0) oilLamp(b, [-7.5, 1.55, 4.1], 2.2);
      // a few slits to the lane, high up, and waterspouts
      for (const x of [5.8, 8.8, 11.6]) b.box(0.3, 0.9, 0.5, P.windowDark, { at: [s * x, 3.6, zF + 0.02], jitter: false });
      for (const z of [-3, 4, 10]) b.box(0.9, 0.16, 0.24, stone, { at: [s * 13.2, H - 0.1, z] });
    });

    // ---- the gate block, higher than the walls, between tapering corner turrets
    b.archway(6.4, 7.0, wall, { at: [0, 0, 17.4], shape: 'pointed', t: 0.9, open: 2.9, openH: 4.6, surround: stone });
    b.archway(6.4, 7.0, wall, { at: [0, 0, 12.0], facing: '-z', shape: 'pointed', t: 0.5, open: 2.6, openH: 3.9 });
    b.sym((s) => slab(b, s > 0 ? rect(1.5, 3.2, 12.2, 17) : rect(-3.2, -1.5, 12.2, 17), 0, 7.0, inner));
    b.sym((s) => solid(b, s > 0 ? rect(1.45, 3.2, 12, 17.8) : rect(-3.2, -1.45, 12, 17.8)));
    b.box(6.2, 2.0, 4.9, inner, { at: [0, 5.0, 14.6] });
    b.sym((s) => b.cyl(0.75, 7.9, wall, { at: [s * 3.2, 0, 17.5], rTop: 0.45, segs: 12 }));
    b.sym((s) => b.dome(0.47, wall, { at: [s * 3.2, 7.9, 17.5], segs: 10, squash: 0.9 }));
    b.box(6.5, 0.18, 6.0, tint(wall, 0.03), { at: [0, 7.0, 14.9] });
    parapet(b, rect(-3.2, 3.2, 11.8, 17.85), 7.18, 0.45, wall);
    b.kangura(6.0, 0.65, wall, { at: [0, 7.6, 17.7], form: 'rounded', spacing: 0.75, t: 0.24 });
    b.sym((s) => b.panel(0.55, 1.1, shade, { at: [s * 2.25, 5.0, 17.85], shape: 'pointed', depth: 0.03 }));
    b.panel(0.9, 0.7, P.windowDark, { at: [0, 5.4, 17.85], depth: 0.03 });
    b.sym((s) => b.box(0.14, 3.2, 1.35, P.oakDark, { at: [s * 1.38, 0.1, 16.2] }));
    b.sym((s) => oilLamp(b, [s * 1.95, 2.3, 17.95], 3));

    // ---- the dalan: three arches on the north side, on a low plinth, looking south
    const DY = 0.6, DH = 5.6;
    b.box(15, DY, 7.2, mix(stone, wall, 0.4), { at: [0, 0, -3.6] });
    b.stairs(3.6, DY, 0.9, 3, stone, { at: [0, 0, 0.45] });
    b.deck(15, 7, DY, { at: [0, 0, -3.5] });
    openRange(b, rect(-7.6, 7.6, -7.4, 0), DY, DH - DY, inner, { roof, t: 0.7, floor: mix(P.sindoor, P.dungFloor, 0.6) });
    b.arcade(15.2, DH - DY, 3, wall, { at: [0, DY, -0.35], shape: 'pointed', t: 0.7, open: 3.4, openH: 3.7, frame: true, surround: stone });
    b.sym((s) => solid(b, rect(s * 2.25 - 0.55, s * 2.25 + 0.55, -0.7, 0)));
    for (const x of [-5.2, 0, 5.2]) niche(b, [x, DY, -6.7], '+z', 2.2, 3.0, 1.2, 2.3, inner, x ? shade : P.oakDark);
    b.chhajja(15.4, 0.8, stone, { at: [0, DH - 0.35, 0], spacing: 1.9, bracketH: 0.5 });
    parapet(b, rect(-7.6, 7.6, -7.9, 0.05), DH, 0.65, wall);
    b.loose(() => b.box(3.0, 0.08, 2.2, P.sindoor, { at: [-4.6, DY + 0.08, -3.4] }));
    b.log(0.18, 1.5, P.chunam, { at: [-4.6, DY + 0.16, -4.2], segs: 8 });

    // ---- corner rooms flanking it: one with a dome, one with a roof terrace and a stair
    b.sym((s) => {
      const r = s > 0 ? rect(7.6, 12.6, -7.4, -0.4) : rect(-12.6, -7.6, -7.4, -0.4);
      slab(b, r, 0, DH + 0.5, inner);
      solid(b, r);
      slab(b, rect(r.x0 + 0.1, r.x1 - 0.1, r.z0 + 0.1, r.z1 - 0.1), DH + 0.5, 0.05, roof);
    });
    parapet(b, rect(7.6, 12.9, -7.9, -0.4), DH + 0.5, 0.6, wall);
    b.box(5.0, 0.3, 6.6, wall, { at: [-10.2, DH + 0.5, -4.1] });
    b.indoDome(2.1, P.chunam, { at: [-10.2, DH + 0.8, -4.1], profile: 'pointed', rise: 0.82, drum: { h: 0.75, sides: 8, color: wall }, finialColor: stone, segs: 14, rows: 6 });
    flight(b, [7.0, 0.15, 10.9], '-z', 1.15, H - 0.1, 6.6, tint(wall, -0.03));

    // ---- the back wall to the garden, and the garden within its own wall
    b.sym((s) => batteredWall(b, X - 1.4, H + 1, wall, [s * (1.4 + (X - 1.4) / 2), 0, zB - 0.5], 0, 0.3, 0.5));
    b.archway(2.8, H + 1, wall, { at: [0, 0, zB - 0.25], facing: '-z', shape: 'pointed', t: 0.5, open: 1.5, openH: 2.7, blind: P.oakDark });
    const gz = -18.6;
    for (const [r, k] of [[rect(-13.2, -12.6, gz, zB - 0.4), 1], [rect(12.6, 13.2, gz, zB - 0.4), 1], [rect(-13.2, 13.2, gz, gz + 0.6), 2]] as const) {
      slab(b, r, 0, 2.7, wall);
      slab(b, rect(r.x0 - 0.1, r.x1 + 0.1, r.z0 - 0.1, r.z1 + 0.1), 2.7, 0.18, tint(wall, -0.05));
      solid(b, r);
      if (k === 2) for (const x of linspace(4, -9, 9)) b.panel(1.7, 1.9, shade, { at: [x, 0.3, gz], facing: '-z', shape: 'pointed', depth: 0.02 });
    }
    slab(b, rect(-12.6, 12.6, gz + 0.6, zB - 0.5), 0, 0.05, P.grass);
    slab(b, rect(-1, 1, -15.6, zB - 0.5), 0.05, 0.05, mix(stone, wall, 0.5));
    slab(b, rect(-12.4, 12.4, -13.9, -12.5), 0.05, 0.04, mix(stone, wall, 0.5));
    // the pavilion: four old pillars, stone beams, a slab and an eave
    b.box(4.6, 0.5, 4.2, stone, { at: [0, 0, -14.2] });
    b.bracketPillar(0.32, 2.4, P.buffSandstone, { at: [0, 0.5, 0], xs: [-1.7, 1.7], zs: [-15.8, -12.6], section: 'mixed', reach: 0.65 });
    b.box(4.0, 0.3, 3.8, P.buffSandstone, { at: [0, 2.9, -14.2] });
    b.chhajja(4.0, 0.6, stone, { at: [0, 3.18, -14.2], d: 3.8, spacing: 0 });
    b.box(3.8, 0.35, 3.6, wall, { at: [0, 3.18, -14.2] });
    b.collider(3.8, 3.6, { at: [0, 0, -14.2] });
    b.sym((s) => {
      gardenTree(b, [s * 6.2, 0, -10.4], 4.2);
      gardenTree(b, [s * 9.6, 0, -16.2], 4.8, P.leaf);
      b.tree(1.2, { at: [s * 4.2, 0, -16.4], kind: 'bush', color: P.leaf });
      b.lasting(() => b.box(4.4, 0.25, 2.0, P.leafDark, { at: [s * 8.6, 0.05, -11.2] }));
    });

    // string cots carried up for the hot nights
    charpoy(b, [-10.4, H + 0.05, 4.5], Math.PI / 2);
    charpoy(b, [9.9, H + 0.05, 7.6], 0.2);

    // ---- in the court: the well, and a cloth awning by the gate rooms
    well(b, [-4.4, 0.1, 6.4], 0.9, stone);
    pots(b, [-6.4, 0.15, 8.0], 4);
    gardenTree(b, [4.0, 0.1, 3.8], 5.0, P.leaf);
    b.box(1.5, 0.4, 1.5, stone, { at: [4.0, 0.1, 3.8] });
    const aw = P.saffron;
    b.loose(() => {
      quad(b, [[3.3, 3.2, 11.75], [7.5, 3.2, 11.75], [7.3, 2.5, 8.9], [3.5, 2.5, 8.9]], mix(aw, P.limewash, 0.5));
      b.sym((s) => b.cyl(0.05, 2.5, P.oak, { at: [5.4 + s * 1.9, 0.1, 8.9], segs: 5 }));
    });
  },
};
