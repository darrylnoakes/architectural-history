import { P, charpoy, cow, mix, neem, tint, type BuildingDef } from '@ah/kit';
import { door, flight, oilLamp, pots, range, rect, slab, solid, well } from './shared';

export const chiefsHouse: BuildingDef = {
  id: 'chiefs-house',
  name: 'Chief’s house',
  style: 'Early medieval, stone hall in a mud-walled yard',
  date: 'c. 960',
  summary:
    'The seat of a landed chief (a thakur), who held villages in return for soldiers. The town is small now and the great man lives like a farmer on a larger scale: mud walls, flat mud roofs, a stable, grain bins and a strong gate. ' +
    'The one costly thing is the hall where he sits in public. Eight short stone pillars carry stone beams and slabs, cut by the masons who built temples. ' +
    'No house of this date survives here, so this is a careful guess: the hall is borrowed from temple halls of the time, the yard from village seats of much later centuries.',
  materials: ['mud and old bricks', 'buff sandstone pillars, beams and slabs', 'mud and dung plaster', 'timber doors', 'grass thatch on the stable and kitchen'],
  modelledOn: 'No surviving building. A reconstruction from pillared temple halls of the ninth and tenth centuries and from recent village seats of the Doab',
  lookFor: [
    { label: 'Pillared hall', note: 'Eight stone pillars, open to the yard. Here the chief heard disputes, took his share of the grain and received guests.', at: [1.7, 2.9, 2.0] },
    { label: 'Bracket capitals', note: 'The head of each pillar spreads into arms, which shorten the gap a stone beam must cross. No arch is used.', at: [-1.7, 3.45, 2.1] },
    { label: 'Seat with a sloping back', note: 'A low stone parapet leans outward along the edge of the hall, as in temple porches, and makes a long comfortable bench.', at: [-3.4, 1.6, 2.6] },
    { label: 'Strong gate', note: 'Two thick mud-brick piers, reused stone jambs and a heavy plank door: the yard could be held against raiders or rivals.', at: [0, 3.3, 16.1] },
    { label: 'Neem on its platform', note: 'The shade tree of the plain, with an earthen platform round its trunk where the village sits.', at: [-5.6, 1.1, 10.2] },
  ],
  build(b) {
    const mud = b.pick([P.gobarPlaster, tint(P.gobarPlaster, 0.02), mix(P.gobarPlaster, P.mudWall, 0.3)]);
    const wall = mix(mud, P.mudWall, 0.45), stone = P.buffSandstone, old = mix(P.kushanBrick, P.mudWall, 0.35);
    const roof = tint(P.dungFloor, 0.03);

    // the beaten floor of the yards
    slab(b, rect(-12.6, 12.6, -15.6, 15.2), 0, 0.06, P.dungFloor);

    // ---- the yard wall, on a footing of old bricks, with a rounded mud cap
    for (const r of [rect(-13, -2.9, 14.8, 15.4), rect(2.9, 13, 14.8, 15.4), rect(-13, -12.4, 3.2, 14.8), rect(12.4, 13, 3.2, 14.8), rect(-13, -12.4, -12, -3.4), rect(12.4, 13, -12, -3.4)]) {
      slab(b, r, 0, 2.7, wall);
      slab(b, rect(r.x0 - 0.06, r.x1 + 0.06, r.z0 - 0.06, r.z1 + 0.06), 0, 0.55, old);
      slab(b, rect(r.x0 - 0.12, r.x1 + 0.12, r.z0 - 0.12, r.z1 + 0.12), 2.7, 0.2, tint(P.mudWall, -0.03));
      solid(b, r);
    }

    // ---- the gate: two battered piers, stone jambs and lintel, a guard's room on top
    b.sym((s) => {
      b.cyl(1.72, 4.3, wall, { at: [s * 2.55, 0, 14.6], rTop: 1.45, segs: 4, rotY: Math.PI / 4 });
      b.cyl(1.8, 0.6, old, { at: [s * 2.55, 0, 14.6], rTop: 1.76, segs: 4, rotY: Math.PI / 4 });
      b.box(0.36, 2.7, 0.7, stone, { at: [s * 1.25, 0, 15.2] });
      b.box(0.5, 0.35, 0.8, tint(stone, -0.04), { at: [s * 1.25, 0, 15.2] });
      b.box(1.0, 2.6, 0.14, P.oakDark, { at: [s * 1.12, 0.06, 14.1], rotY: s * 1.15 });
      b.collider(2.4, 2.4, { at: [s * 2.45, 0, 14.6] });
      oilLamp(b, [s * 1.7, 1.75, 16.0], 2.4);
    });
    b.box(3.7, 0.42, 0.8, stone, { at: [0, 2.7, 15.2] });
    b.box(1.0, 0.24, 0.12, tint(stone, 0.05), { at: [0, 2.8, 15.62] });
    b.box(2.6, 0.9, 2.2, wall, { at: [0, 3.12, 14.6] });
    b.box(7.4, 0.2, 2.9, roof, { at: [0, 4.2, 14.6] });
    for (const [w, d, x, z] of [[7.4, 0.25, 0, 15.9], [7.4, 0.25, 0, 13.3], [0.25, 2.4, 3.57, 14.6], [0.25, 2.4, -3.57, 14.6]] as const) b.box(w, 0.7, d, wall, { at: [x, 4.4, z] });
    for (const x of [-2.4, 0, 2.4]) b.panel(0.28, 0.4, P.oakDark, { at: [x, 4.6, 16.03] });

    // ---- the hall: a stone plinth, eight pillars, beams, slabs and a stone eave
    const Y = 0.9, hx = 6.4;
    b.box(13.4, Y, 6.8, stone, { at: [0, 0, -0.4] });
    b.box(13.7, 0.2, 7.1, tint(stone, -0.05), { at: [0, 0, -0.4] });
    b.box(13.6, 0.16, 7.0, tint(stone, 0.04), { at: [0, Y - 0.2, -0.4] });
    b.deck(13.4, 6.8, Y, { at: [0, 0, -0.4] });
    b.stairs(2.6, Y, 1.2, 4, tint(stone, 0.03), { at: [0, 0, 3.6] });
    const xs = [-5.1, -1.7, 1.7, 5.1], zs = [2.1, -0.9];
    b.bracketPillar(0.44, 2.7, stone, { at: [0, Y, 0], xs, zs: [zs[0]], section: 'mixed', reach: 0.85, capH: 0.42 });
    b.bracketPillar(0.44, 2.7, stone, { at: [0, Y, 0], xs, zs: [zs[1]], section: 'mixed', reach: 0.85, capH: 0.42 });
    for (const z of [2.1, -0.9]) b.box(11.4, 0.36, 0.42, tint(stone, 0.03), { at: [0, Y + 2.7, z] });
    for (const x of xs) b.box(0.4, 0.34, 6, tint(stone, 0.02), { at: [x, Y + 2.7, -0.7] });
    b.box(11.8, 0.28, 6.3, stone, { at: [0, Y + 3.06, -0.6] });
    b.chhajja(11.8, 0.85, tint(stone, 0.03), { at: [0, Y + 3.08, -0.6], d: 6.3, only: ['+z', '+x', '-x'], spacing: 0, drop: 0.42, thick: 0.1 });
    b.box(11.4, 0.3, 5.9, roof, { at: [0, Y + 3.34, -0.6] });
    // the leaning seat backs between the outer pillars
    b.sym((s) => {
      b.box(3.0, 0.42, 0.5, stone, { at: [s * 3.4, Y, 2.05] });
      b.beam([s * 1.95, Y + 0.72, 2.5], [s * 4.85, Y + 0.72, 2.5], 0.12, 0.62, tint(stone, 0.05));
      for (const x of [2.4, 3.05, 3.75, 4.4]) b.box(0.14, 0.5, 0.06, tint(stone, -0.07), { at: [s * x, Y + 0.46, 2.57] });
      b.box(0.5, 0.42, 2.6, stone, { at: [s * 5.1, Y, 0.6] });
      b.box(0.12, 0.62, 2.6, tint(stone, 0.05), { at: [s * 5.45, Y + 0.42, 0.6] });
    });
    // the wall behind, of old bricks, and the chief's low seat with a bolster
    slab(b, rect(-hx, hx, -3.8, -3.3), Y, 2.9, old);
    solid(b, rect(-hx, hx, -3.8, -3.3));
    b.sym((s) => door(b, [s * 3.4, Y, -3.3], '+z', 1.0, 1.9, stone));
    b.loose(() => {
      b.box(2.4, 0.4, 1.4, P.oak, { at: [0, Y, -2.3] });
      b.box(2.2, 0.12, 1.3, P.sindoor, { at: [0, Y + 0.4, -2.3] });
      b.log(0.17, 1.2, P.limewashOld, { at: [0, Y + 0.52, -2.75], segs: 8 });
    });
    oilLamp(b, [2.1, Y + 1.7, -3.15], 3, Y);

    // ---- rooms of mud and old brick on both sides of the hall, and across the back
    b.sym((s) => {
      const r = s > 0 ? rect(7, 13, -3.4, 3.2) : rect(-13, -7, -3.4, 3.2);
      range(b, r, 0, 3.1, mud, { roof, rail: 0.45 });
      slab(b, rect(r.x0 - 0.05, r.x1 + 0.05, r.z0 - 0.05, r.z1 + 0.05), 0, 0.5, old);
      door(b, [s * 9.6, 0.05, 3.2], '+z', 0.95, 1.85, P.oak);
      b.box(3.0, 0.45, 0.9, mud, { at: [s * 9.6, 0, 3.7] });
      b.panel(0.4, 0.5, P.windowDark, { at: [s * 13, 1.9, 0], facing: s > 0 ? '+x' : '-x', depth: 0.03 });
      // rafter ends under the roof
      for (const x of [7.7, 8.7, 9.7, 10.7, 11.7, 12.5]) b.box(0.14, 0.14, 0.35, P.oak, { at: [s * x, 2.75, 3.3] });
    });
    range(b, rect(-13, 13, -16, -12), 0, 3.0, mud, { roof, rail: 0.45 });
    slab(b, rect(-13.05, 13.05, -16.05, -11.95), 0, 0.5, old);
    for (const x of [-9.5, -3.5, 3.5]) door(b, [x, 0.05, -12], '+z', 0.9, 1.8, P.oak);
    for (const x of [-10, -5, 0, 5, 10]) b.panel(0.35, 0.45, P.windowDark, { at: [x, 1.95, -16], facing: '-z', depth: 0.03 });
    b.box(5.4, 2.0, 3.0, tint(mud, 0.03), { at: [-9.2, 3.05, -14] });
    b.box(5.8, 0.18, 3.4, roof, { at: [-9.2, 5.05, -14] });
    door(b, [-9.2, 3.05, -12.5], '+z', 0.9, 1.7, P.oak);
    flight(b, [12.0, 0, -11.0], '-x', 1.1, 3.05, 4.6, old);
    b.box(1.1, 3.05, 1.1, old, { at: [6.9, 0, -11.45] });

    // ---- the kitchen, thatched, and the women's yard
    b.box(4.4, 1.9, 3.2, mud, { at: [-9.4, 0, -7.4] });
    b.thatchRoof(4.4, 3.2, 1.7, P.thatchOld, { at: [-9.4, 1.9, -7.4], overhang: 0.5, thick: 0.28, ridge: 'none' });
    door(b, [-7.2, 0.05, -7.4], '+x', 0.85, 1.6, P.oak);
    b.collider(4.4, 3.2, { at: [-9.4, 0, -7.4] });
    pots(b, [-5.8, 0.06, -8.6], 5);
    charpoy(b, [1.6, 0.06, -8.2], 0.4);
    b.sym((s) => b.lathe([[0.85, 0], [1.0, 0.5], [0.95, 1.6], [0.5, 2.1], [0, 2.25]], tint(mud, 0.02), { at: [5.6 + s * 1.15, 0.06, -5.6], segs: 9 }));

    // ---- the stable down one side of the yard: a thatched slope on posts, mangers, cattle
    slab(b, rect(8.4, 12.4, 5.2, 13.6), 0.06, 0.05, P.thatchOld);
    for (const z of [5.4, 8.1, 10.8, 13.4]) b.cyl(0.11, 2.1, P.oak, { at: [8.6, 0, z], segs: 6 });
    b.box(0.18, 0.18, 8.6, P.oak, { at: [8.65, 2.1, 9.4] });
    b.box(4.7, 0.2, 9.0, P.thatch, { at: [10.4, 2.62, 9.4], rot: [0, 0, 0.15] });
    b.box(0.6, 0.65, 7.6, mud, { at: [11.9, 0, 9.4] });
    cow(b, [10.3, 0.06, 7.0], Math.PI / 2, {});
    cow(b, [10.3, 0.06, 9.6], Math.PI / 2, {});
    cow(b, [10.1, 0.06, 12.0], 0.3, { lying: true });
    b.collider(4, 8.4, { at: [10.4, 0, 9.4] });

    // ---- the neem on its platform, and the well
    b.cyl(1.9, 0.75, mud, { at: [-5.6, 0, 9.4], rTop: 1.7, segs: 10 });
    b.cyl(1.74, 0.06, P.dungFloor, { at: [-5.6, 0.75, 9.4], segs: 10 });
    neem(b, 8.4, [-5.6, 0.6, 9.4], { seed: 3 });
    b.collider(3.4, 3.4, { at: [-5.6, 0, 9.4] });
    well(b, [4.6, 0, 8.2], 0.85, stone);
  },
};
