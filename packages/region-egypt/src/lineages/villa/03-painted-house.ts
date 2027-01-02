import { P, donkey, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { door, fuel, mudRange, mudWall, oilLamp, oven, pots, rect, slab, solid, vents, type V3 } from './shared';

const DOME: [number, number][] = [[2.5, 0], [2.42, 0.6], [2.16, 1.25], [1.72, 1.85], [1.08, 2.32], [0.46, 2.55], [0, 2.6]];

/** A cross in a ring, in red paint on a whitened disc: a flat pattern over a door. */
function cross(b: Builder, at: V3, facing: '+z' | '-z', r: number) {
  b.panel(r * 2, 0, P.reliefRed, { at, facing, shape: 'circle', depth: 0.09, jitter: false });
  b.panel(r * 1.68, 0, P.limewashNile, { at: [at[0], at[1] + r * 0.16, at[2]], facing, shape: 'circle', depth: 0.11, jitter: false });
  b.panel(r * 0.2, r * 1.66, P.reliefRed, { at: [at[0], at[1] + r * 0.17, at[2]], facing, depth: 0.13, jitter: false });
  b.panel(r * 1.1, r * 0.2, P.reliefRed, { at: [at[0], at[1] + r * 1.12, at[2]], facing, depth: 0.135, jitter: false });
}

export const paintedHouse: BuildingDef = {
  id: 'painted-house',
  name: 'Councillor’s painted house',
  style: 'Late Roman Egyptian',
  date: 'c. 340',
  summary:
    'The house of a landowner who sat on the town council, a costly duty by this time. Seen from the lane it is nothing: one storey of mud brick, spread wide, with vaults and a dome over the better rooms because timber was dear. ' +
    'The money went inside, on paint. The dining room, under the dome, was covered from floor to crown with bright patterns and, in the best houses, scenes from the Greek stories that an educated man was expected to know. ' +
    'The evidence comes from the western oases, where dry sand kept the painted plaster. Houses like this must have stood in the towns of the valley, but damp ground, digging for fertiliser and later building have destroyed nearly all of them.',
  materials: ['mud brick and mud plaster', 'brick columns, plastered', 'painted lime and mud plaster', 'mud-brick vaults and dome', 'palm logs over the lesser rooms'],
  modelledOn:
    'The house of Serenos, a town councillor, at Amheida (ancient Trimithis) in Dakhla Oasis, painted in the second quarter of the fourth century and dug from 2004 by a Columbia, later New York University, team under Roger Bagnall. The domed, painted room beside an inner court comes from there; the plan is freely rearranged and the paintings are shown as plain panels of colour.',
  lookFor: [
    { label: 'Domed dining room', note: 'The room for dinners and guests is square, with a dome of mud brick over it. In the open view you can see the painted walls and the bands of pattern in the dome.', at: [0, 5.1, -5.6] },
    { label: 'Court with columns', note: 'Rooms open on a small inner court whose roofs rest on brick columns, plastered to look like stone. The dining room lies on its south side and faces north.', at: [3.2, 2.2, 8.4] },
    { label: 'Whitened rims', note: 'The street door, like the doors and niches inside, is outlined with a broad band of white. It threw a little light into dark rooms and may have kept insects and scorpions off.', at: [0.95, 2.1, 17.25] },
    { label: 'Barrel vaults', note: 'The rooms either side of the dining room have vaults of leaning brick rings, built without timber supports, as in the time of the pharaohs.', at: [-5.0, 4.0, -4.5] },
    { label: 'Vaulted entrance', note: 'A vaulted passage leads in from the street, with rooms for the doorkeeper and for storage on each side.', at: [0, 4.0, 14.5] },
    { label: 'Mangers', note: 'Donkeys were kept inside the house walls. Low mud troughs run along the back of the stable yard.', at: [-9.5, 0.9, -16.0] },
  ],
  revisions: [
    { year: 450, note: 'By about 450 the family is Christian, like most of the town: crosses in red paint stand over the street door and the dining room. The rooms east of the court have lost their roofs to a mill and a press for oil, a common fate of large houses in these centuries. (This change is typical, not recorded of one house.)' },
  ],
  build(b) {
    const mud = b.pick([P.mudPlasterNile, tint(P.mudPlasterNile, -0.03), mix(P.mudPlasterNile, P.mudBrickEgypt, 0.25)]);
    const white = P.gypsumWhite, roof = mix(mud, P.mudBrickEgypt, 0.5), vaultC = mix(mud, P.mudBrickPale, 0.5);
    const X = 13.6, zF = 17, zB = -17, zc = -0.2;

    slab(b, rect(-X + 0.2, X - 0.2, zB + 0.2, zF - 0.4), 0, 0.05, mix(P.mudBrickPale, P.desertSand, 0.4));

    // ---- the street range, with its vaulted way in
    b.sym((s) => mudRange(b, s > 0 ? rect(1.9, X, 11, zF) : rect(-X, -1.9, 11, zF), 3.2, mud, { roof }));
    b.brickVault(3.8, 5.9, 1.5, vaultC, { at: [0, 0, 14.0], profile: 'round', walls: 2.4, front: 'wall', back: 'open', wallColor: mud, low: true });
    b.collider(3.8, 0.5, { at: [0, 0, 16.8] });
    b.archway(2.3, 2.95, white, { at: [0, 0, zF + 0.06], t: 0.14, open: 1.35, openH: 2.4, shape: 'round', back: P.cedarMast });
    b.box(2.6, 0.42, 0.6, mud, { at: [3.6, 0, zF + 0.28] });
    vents(b, [[-10, 2.3, zF - 0.05], [-5.5, 2.3, zF - 0.05], [6.5, 2.3, zF - 0.05], [10.8, 2.3, zF - 0.05]], '+z', 0.42, 0.4);

    // ---- the court: a walk on brick columns round an open middle
    const cx = 3.2, z0 = 2.4, z1 = 8.8, wh = 2.9;
    for (const x of [-cx, cx]) for (const z of [z0, (z0 + z1) / 2, z1]) {
      b.box(0.72, 0.22, 0.72, white, { at: [x, 0.05, z] });
      b.cyl(0.27, wh - 0.55, P.limewashNile, { at: [x, 0.27, z], segs: 8, rTop: 0.23 });
      b.cyl(0.27, 0.12, P.reliefRed, { at: [x, 0.27, z], segs: 8, rTop: 0.27, jitter: false });
      b.box(0.62, 0.3, 0.62, white, { at: [x, wh - 0.3, z] });
    }
    const ring: [number, number, number, number][] = [[-6, 6, z1 - 0.3, 11], [-6, 6, zc, z0 + 0.3], [-6, -cx + 0.3, z0 + 0.3, z1 - 0.3], [cx - 0.3, 6, z0 + 0.3, z1 - 0.3]];
    for (const [a, c, d, e] of ring) slab(b, rect(a, c, d, e), wh, 0.3, roof);
    for (const [a, c, d, e] of [[-cx - 0.3, cx + 0.3, z1 - 0.35, z1 + 0.05], [-cx - 0.3, cx + 0.3, z0 - 0.05, z0 + 0.35], [-cx - 0.3, -cx + 0.36, z0, z1], [cx - 0.36, cx + 0.3, z0, z1]]) slab(b, rect(a, c, d, e), wh + 0.28, 0.14, mud);
    slab(b, rect(-cx + 0.5, cx - 0.5, z0 + 0.5, z1 - 0.5), 0.04, 0.05, P.limewashNile);
    pots(b, [-1.6, 0.09, 4.2], 3, 0.24);
    b.cyl(0.5, 0.6, P.thebanLimestone, { at: [0.9, 0.09, 6.6], segs: 10, rTop: 0.55 }); // a stone water basin
    b.cyl(0.42, 0.02, P.nileWater, { at: [0.9, 0.69, 6.6], segs: 10, jitter: false });

    // ---- the west range of the court
    mudRange(b, rect(-X, -6, zc, 11), 3.2, mud, { roof });
    for (const z of [4, 8.4]) door(b, [-5.95, 0.05, z], '+x', 0.95, 1.95, white, P.cedarMast);
    fuel(b, [-10.6, 3.25, 8.4], 2.2, 1.8, 0.8);
    b.loose(() => {
      b.box(0.1, 1.9, 0.1, P.palmLog, { at: [-8, 3.2, 2] });
      b.sym((s) => b.sym((k) => b.box(0.1, 1.8, 0.1, P.palmLog, { at: [-9.6 + s * 1.7, 3.22, 3.2 + k * 1.3] })));
      b.box(3.8, 0.1, 3, P.reedMat, { at: [-9.6, 5.0, 3.2] });
    });

    // ---- the dining room: painted walls, and a dome on an eight-sided ring
    const R = 3.1, t = 0.55, h = 3.6, dz = zc - R, cut = b.cutaway;
    slab(b, rect(-R, R, dz - R, dz - R + t), 0, h, mud);
    b.sym((s) => slab(b, s > 0 ? rect(R - t, R, dz - R + t, dz + R) : rect(-R, -R + t, dz - R + t, dz + R), 0, h, mud));
    solid(b, rect(-R, R, dz - R, dz - R + t));
    b.sym((s) => b.collider(t, R * 2, { at: [s * (R - t / 2), 0, dz] }));
    // the front, with its wide arched doorway: lowered in the open view
    const wide = 1.7;
    b.sym((s) => slab(b, s > 0 ? rect(wide / 2, R - t, dz + R - t, dz + R) : rect(-R + t, -wide / 2, dz + R - t, dz + R), 0, cut ? 0.9 : h, mud));
    if (!cut) {
      slab(b, rect(-wide / 2, wide / 2, dz + R - t, dz + R), 2.7, h - 2.7, mud);
      b.archway(2.5, 2.95, white, { at: [0, 0.05, zc + 0.08], t: 0.14, open: 1.5, openH: 2.55, shape: 'round' });
    }
    slab(b, rect(-R + t, R - t, dz - R + t, dz + R), 0.02, 0.1, P.limewashNile);
    // the square made round: a slab over the walls with an eight-sided hole
    const oct = Array.from({ length: 8 }, (_, i): [number, number] => { const a = ((i + 0.5) * Math.PI) / 4; return [Math.cos(a) * 2.62, Math.sin(a) * 2.62]; });
    if (cut) {
      const inner = oct.filter((p) => p[1] > 0);
      b.extrude([[-R, 0], [-2.42, 0], ...inner.reverse(), [2.42, 0], [R, 0], [R, R], [-R, R]], 0.45, mud, { at: [0, h + 0.225, dz], rot: [-Math.PI / 2, 0, 0] });
    } else b.extrude([[-R, -R], [R, -R], [R, R], [-R, R]], 0.45, mud, { at: [0, h + 0.225, dz], rot: [-Math.PI / 2, 0, 0], holes: [oct] });
    const y = h + 0.4;
    const half = cut ? { start: Math.PI / 2, sweep: Math.PI, segs: 9 } : { segs: 16 };
    b.lathe([[2.72, 0], [2.66, 0.35], ...DOME.map(([r, v]): [number, number] => [r + 0.12, v + 0.42])], vaultC, { at: [0, y, dz], ...half });
    if (cut) {
      // paint: a dado of panels like coloured marble, a frieze, the picture zone, and rings in the dome
      const soft = (c: number) => mix(c, P.limewashNile, 0.22);
      const cols = [P.reliefYellow, P.reliefRed, P.faienceBlue, P.reliefGreen].map(soft);
      const iz = dz - R + t, ix = R - t;
      for (let i = 0; i < 5; i++) b.panel(0.88, 0.95, cols[i % 4], { at: [-2.0 + i, 0.2, iz], jitter: false });
      b.panel(5.1, 0.14, P.reliefRed, { at: [0, 1.25, iz], jitter: false });
      for (let i = 0; i < 3; i++) b.panel(1.5, 1.5, [tint(P.egyptianBlue, 0.1), P.reliefYellow, tint(P.reliefGreen, 0.08)][i], { at: [-1.68 + i * 1.68, 1.5, iz], jitter: false });
      b.panel(5.1, 0.2, P.reliefRed, { at: [0, 3.2, iz], jitter: false });
      b.sym((s) => {
        const f = s > 0 ? '-x' : '+x';
        for (let i = 0; i < 5; i++) b.panel(0.88, 0.95, cols[(i + 2) % 4], { at: [s * ix, 0.2, dz - 1.9 + i], facing: f, jitter: false });
        b.panel(5.1, 0.14, P.reliefRed, { at: [s * ix, 1.25, dz + 0.1], facing: f, jitter: false });
        for (let i = 0; i < 3; i++) b.panel(1.5, 1.5, [P.reliefYellow, tint(P.reliefRed, 0.1), tint(P.egyptianBlue, 0.1)][i], { at: [s * ix, 1.5, dz - 1.6 + i * 1.68], facing: f, jitter: false });
        b.panel(5.1, 0.2, P.reliefRed, { at: [s * ix, 3.2, dz + 0.1], facing: f, jitter: false });
      });
      const rings = [P.limewashNile, P.reliefYellow, P.reliefRed, P.faienceBlue, P.reliefYellow, P.reliefRed];
      b.lathe([[2.55, -0.4], [2.5, 0.42]], P.reliefGreen, { at: [0, y, dz], ...half, jitter: false });
      for (let i = 0; i < 6; i++) b.lathe([DOME[i], DOME[i + 1]], soft(rings[i]), { at: [0, y + 0.42, dz], ...half, jitter: false });
      // the cut edge of the dome
      const o = DOME.map(([r, v]): [number, number] => [r + 0.12, v + 0.42]), n = DOME.map(([r, v]): [number, number] => [r, v + 0.42]);
      b.sym((s) => b.extrude([[2.72 * s, 0], [2.66 * s, 0.35], ...o.map(([r, v]): [number, number] => [r * s, v]), ...[...n].reverse().map(([r, v]): [number, number] => [r * s, v]), [2.5 * s, 0]], 0.04, P.mudBrickEgypt, { at: [0, y, dz + 0.02], jitter: false }));
      // couches of brick on three sides, and a low table
      slab(b, rect(-2.4, 2.4, iz + 0.05, iz + 1.1), 0.1, 0.5, P.limewashNile);
      b.sym((s) => slab(b, s > 0 ? rect(1.45, 2.5, iz + 1.1, dz + 1.7) : rect(-2.5, -1.45, iz + 1.1, dz + 1.7), 0.1, 0.5, P.limewashNile));
      b.loose(() => b.cyl(0.5, 0.5, P.cedarMast, { at: [0, 0.1, dz + 0.1], segs: 8, rTop: 0.62 }));
    }

    // ---- vaulted rooms either side of it
    b.sym((s) => {
      b.brickVault(3.35, 8.8, 1.45, vaultC, { at: [s * 6.55, 0, -4.65], n: 2, walls: 2.6, rings: 4, front: 'wall', back: 'wall', wallColor: mud, low: true });
      solid(b, s > 0 ? rect(3.15, 9.9, -9.05, zc) : rect(-9.9, -3.15, -9.05, zc));
      mudRange(b, s > 0 ? rect(9.9, X, -9.05, zc) : rect(-X, -9.9, -9.05, zc), 3.0, mud, { roof });
      door(b, [s * 4.85, 0.05, zc], '+z', 0.95, 1.95, white, P.cedarMast);
      vents(b, [[s * 4.88, 3.0, -9.06], [s * 8.22, 3.0, -9.06]], '-z', 0.42, 0.4, true);
    });
    // ---- the yard behind: kitchen to the east, stable to the west
    mudWall(b, [-X, zB + 0.25], [X, zB + 0.25], 0, 2.7, 0.5, mud, { collide: true });
    b.sym((s) => mudWall(b, [s * (X - 0.25), zB + 0.5], [s * (X - 0.25), -9.05], 0, 2.7, 0.5, mud, { collide: true }));
    mudWall(b, [0.6, zB + 0.5], [0.6, -11.4], 0, 2.1, 0.4, mud, { collide: true });
    for (const x of [-12.8, -9.8, -6.8, -3.8]) b.box(0.15, 2.2, 0.15, P.palmLog, { at: [x, 0, -13.7] });
    b.box(9.6, 0.14, 3.2, P.reedMat, { at: [-8.3, 2.2, -15.1] });
    slab(b, rect(-12.9, -3.6, -16.4, -15.8), 0, 0.65, mud);
    b.loose(() => {
      for (let i = 0; i < 5; i++) b.box(1.3, 0.05, 0.36, P.wheatStubble, { at: [-12 + i * 1.85, 0.64, -16.1], jitter: false });
    });
    donkey(b, [-10.8, 0.05, -14.6], Math.PI);
    donkey(b, [-7, 0.05, -12.4], 1.1, { panniers: true, color: 0x8d7f72 });
    oven(b, [12.2, 0.05, -11.2], '-x', 0.6);
    oven(b, [12.2, 0.05, -13], '-x', 0.6);
    mudRange(b, rect(4.6, X - 0.4, zB + 0.4, -14.4), 2.5, mud, { roof, rail: 0.3 });
    for (const x of [6.6, 10.6]) door(b, [x, 0.05, -14.43], '+z', 0.9, 1.75, null, P.cedarMast);
    fuel(b, [2.4, 0.05, -15.4], 1.8, 1.6, 1.1);
    pots(b, [3.4, 0.05, -11], 6, 0.26);

    oilLamp(b, [-1.35, 1.9, zF + 0.2], 2.6);
    oilLamp(b, [2.6, 1.8, zc + 0.12], 2.8);
    b.light([0, 0.14, dz], 3, 0xffa850);

    // ---- the rooms east of the court: roofed at first; from about 450 an open mill yard
    const e = { x0: 6, x1: X, z0: zc, z1: 11 };
    const same = { jitter: false };
    mudWall(b, [e.x0 + 0.25, e.z0], [e.x0 + 0.25, e.z1], 0, 3.2, 0.5, mud, { ...same, collide: true, wear: 0.05 });
    mudWall(b, [e.x1 - 0.25, e.z0], [e.x1 - 0.25, e.z1], 0, 3.2, 0.5, mud, { ...same, collide: true, wear: 0.05 });
    for (const z of [4, 8.4]) door(b, [e.x0 - 0.03, 0.05, z], '-x', 0.95, 1.95, white, P.cedarMast);
    if (b.since(450)) {
      cross(b, [0, 2.62, zF + 0.12], '+z', 0.3);
      cross(b, [2.0, 2.1, zc + 0.02], '+z', 0.28);
      // the mill: a round trough of stone with an upright stone rolling in it, turned by a donkey
      b.cyl(1.25, 0.6, P.thebanLimestone, { at: [9.8, 0.05, 7.4], segs: 12, ...same });
      b.cyl(1.05, 0.04, mix(P.olive, P.nileMud, 0.5), { at: [9.8, 0.64, 7.4], segs: 12, ...same });
      b.cyl(0.13, 1.7, P.palmLog, { at: [9.8, 0.6, 7.4], segs: 6, ...same });
      b.log(0.52, 0.34, P.greyGranite, { at: [10.4, 0.66, 7.4], segs: 12, ...same });
      b.beam([9.8, 1.2, 7.4], [12.4, 1.2, 7.4], 0.12, 0.12, P.palmLog, same);
      // the press: a long beam hinged in the wall, pulled down on a stack of baskets
      b.box(1.3, 0.35, 1.3, P.thebanLimestone, { at: [9.4, 0.05, 2.2], ...same });
      b.cyl(0.42, 0.7, P.reedMat, { at: [9.4, 0.4, 2.2], segs: 9, ...same });
      b.beam([6.4, 1.05, 2.2], [12.6, 1.75, 2.2], 0.3, 0.34, P.palmLog, same);
      b.box(0.8, 0.8, 0.8, P.greyGranite, { at: [12.3, 0.35, 2.2], ...same });
      b.cyl(0.05, 0.6, P.linenSail, { at: [12.3, 1.1, 2.2], segs: 4, ...same });
      b.loose(() => {
        for (const [x, z] of [[7.4, 9.9], [8.1, 10], [7.6, 9.3]]) b.lathe([[0.1, 0], [0.3, 0.35], [0.28, 0.62], [0.12, 0.8], [0.15, 0.9]], P.terracotta, { at: [x, 0.05, z], segs: 7, ...same });
      });
      slab(b, rect(6.6, 12.9, 0.3, 0.9), 0.05, 0.35, mix(mud, P.mudBrickEgypt, 0.6), same); // fallen roof mud swept to the wall
    } else {
      slab(b, rect(e.x0 + 0.3, e.x1 - 0.3, e.z0, e.z1), 2.8, 0.24, roof, same);
      b.loose(() => {
        b.box(2.2, 0.08, 2.2, P.reedMat, { at: [10.4, 3.04, 7.6], ...same });
        b.box(1.9, 0.08, 1.9, mix(P.reliefRed, P.mudBrickEgypt, 0.6), { at: [10.4, 3.1, 7.6], ...same });
      });
    }
  },
};
