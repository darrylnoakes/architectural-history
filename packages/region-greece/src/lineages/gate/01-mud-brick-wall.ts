import { P, donkey, mix, tint, updraughtKiln, type BuildingDef } from '@ah/kit';
import { HALF, Mesh, Q, SHADE, blocks, bx, leaf, pot, road, solid, torch, wallStair } from './shared';

const T = 1.2; // half the thickness: the wall is 2.4 m thick about z = 0
const FOOT = 0.95, WALK = 4.6, TOP = 5.65; // stone foot, wall walk, top of the breast wall under its tiles
const G = 1.5, GH = 3.4; // half the opening, its height

export const mudBrickWall: BuildingDef = {
  id: 'mud-brick-wall',
  name: 'The potters’ wall',
  style: 'Early Archaic',
  date: 'about 640 BC',
  summary:
    'The potters who sell their jars all over the Mediterranean work on the edge of the terrace, above a ravine. A wall runs along the brink beside their yards. It is made of what lies at hand: a foot of rough stones, and above it bricks of mud dried in the sun. ' +
    'Such a wall is cheap, and a battering ram sinks into it where stone would crack. Rain is its enemy, so its foot must be stone and its top must be covered. ' +
    'Only the stone foot has been found. The brick above it is inferred, and the height, the walk along the top and the tiles are assumed. It is also argued whether the whole city had a wall so early, or only this quarter.',
  materials: ['rough limestone and earth', 'sun-dried mud brick', 'mud plaster', 'fired clay tiles', 'oak'],
  modelledOn:
    'The early wall beside the Potters’ Quarter at Corinth, dug by Agnes Stillwell and published in 1948 (Corinth XV.1). About 70 metres were traced, 2.4 metres thick and nowhere more than 0.85 metres high. She dated it by its potsherds to before the middle of the seventh century BC, with a part built or mended later in that century. She thought there had been a gate, later blocked with cut stones. She could not say for certain that the wall was built for defence.',
  influences: ['corinthian-pottery', 'corinthian-tile'],
  lookFor: [
    { label: 'Stone foot', note: 'Two faces of rough stone, tied every five metres by a cross wall, with earth packed between. It keeps the brick out of the wet.', at: [-8, 0.6, T + 0.15] },
    { label: 'Mud brick', note: 'Earth and water, shaped in a frame and dried in the sun. Where the plaster has fallen the bricks show.', at: [-13.6, 3.1, T + 0.1] },
    { label: 'Tiled coping', note: 'Pale Corinthian tiles shed the rain from the top of the brick. Fired tiles were a new thing here at this date, and on this wall they are assumed.', at: [6, TOP + 0.4, T - 0.3] },
    { label: 'Gate', note: 'A plain opening under beams of oak, with two leaves of plank.', at: [0, GH, T + 0.1] },
    { label: 'Potter’s kiln', note: 'The fire burns in a tunnel below and the pots stand in the chamber above. Broken pots from it were tipped by the basketful beside the yards.', at: [-8.4, 1.8, -7] },
  ],
  build(b) {
    const open = b.cutaway, stone = tint(P.fieldStone, 0.02), brick = P.mudbrick, plaster = mix(P.mudbrick, P.mudPlaster, 0.6), earth = tint(P.terraRossa, 0.12), way = tint(P.rendzinaSoil, 0.02);
    const cut = open ? 11 : HALF;
    road(b, -11, 11, 3, way, 0.05);

    // ---- the foot: rough stones on both faces
    b.sym((s) => {
      const x0 = s < 0 ? -HALF : G, x1 = s < 0 ? -G : cut, len = x1 - x0;
      b.ashlar(len, FOOT, T * 2 + 0.1, stone, { at: [(x0 + x1) / 2, 0, 0], manner: 'rubble', only: ['+z', '-z'], stones: 80, seed: s + 3, ...Q });
      solid(b, s < 0 ? -HALF : G, s < 0 ? -G : HALF, -T, T);
    });

    // ---- the brick, with its plaster worn away in patches
    const body = (x0: number, x1: number, y0: number, y1: number) => bx(b, x0, x1, y0, y1, -T, T, plaster);
    body(-HALF, -G, FOOT, WALK);
    body(G, open ? 7 : HALF, FOOT, WALK);
    body(-G, G, GH, WALK);
    const bare = (x0: number, x1: number, y0: number, y1: number, seed: number, z = T) => blocks(b, x0, x1, y0, y1, z, brick, { course: 0.2, stone: 0.62, fill: 0.86, colors: [tint(brick, 0.03), tint(brick, -0.05)], seed });
    for (const [x0, x1, y0, y1] of [[-15.4, -12, 2.6, 3.6], [-14.6, -12.8, 3.6, 4.2], [-6.6, -4.4, 1, 1.8], [3.4, 5.6, 2, 3], [-20.4, -18.8, 1, 1.8]]) bare(x0, x1, y0, y1, x0 + 40);
    if (!open) { bare(10.4, 13.4, 1, 2, 5); bare(17, 20, 3.2, 4.2, 6); }
    b.group({ rotY: Math.PI }, () => { bare(5, 7.4, 1, 2, 8); bare(-6.6, -4.6, 2.4, 3.4, 9); });

    // ---- opened: the brick taken down in steps, then the foot with its cross walls and earth
    if (open) {
      const step = (x0: number, x1: number, y1: number, seed: number) => {
        bx(b, x0, x1, FOOT, y1, -T, T, tint(brick, -0.04));
        blocks(b, x0, x1, FOOT, y1, T, brick, { course: 0.2, stone: 0.62, colors: [tint(brick, 0.03), tint(brick, -0.05)], seed });
      };
      step(7, 8.4, 3.4, 11);
      step(8.4, 9.8, 2.2, 12);
      step(9.8, 11, 1.5, 13);
      for (const f of [1, -1]) b.ashlar(HALF - cut, FOOT, 0.42, stone, { at: [(cut + HALF) / 2, 0, f * (T - 0.16)], manner: 'rubble', stones: 50, only: f > 0 ? ['+z', '-z'] : ['-z', '+z'], seed: 7 + f, ...Q });
      for (const x of [cut + 0.2, 16.2, HALF - 0.2]) b.ashlar(0.4, FOOT, T * 2 - 0.7, stone, { at: [x, 0, 0], manner: 'rubble', stones: 14, only: ['+x', '-x'], ...Q });
      bx(b, cut + 0.4, 16, 0, FOOT - 0.12, -T + 0.35, T - 0.35, earth);
      bx(b, 16.4, HALF - 0.4, 0, 0.3, -T + 0.35, T - 0.35, tint(earth, -0.03));
    }

    // ---- the gate: posts and beams of oak, the leaves standing open
    b.sym((s) => bx(b, s > 0 ? G - 0.02 : -G - 0.3, s > 0 ? G + 0.3 : -G + 0.02, 0, GH, -T - 0.04, T + 0.06, tint(P.oak, -0.02)));
    for (let i = 0; i < 6; i++) b.box(G * 2 + 1.3, 0.3, 0.36, tint(P.oak, i % 2 ? 0.02 : -0.02), { at: [0, GH - 0.06, -T + 0.2 + i * 0.42], ...Q });
    b.sym((s) => leaf(b, s * (G - 0.06), 0.06, -T - 0.1, G - 0.1, GH - 0.2, s > 0 ? -1 : 1, 1.85, P.oak, P.oakDark));
    b.sym((s) => torch(b, [s * 2.2, 2.6, T + 0.22], [s * 1.6, 0.06, T + 1]));

    // ---- the walk, the breast wall and its tiles
    const xe = open ? 7 : HALF;
    bx(b, -HALF, xe, WALK, WALK + 0.06, -T - 0.12, T, tint(P.mudPlaster, -0.05));
    b.deck(HALF * 2, 1.7, WALK + 0.06, { at: [0, 0, -0.35] });
    bx(b, -HALF, xe, WALK, TOP, T - 0.6, T, plaster);
    b.tileRoof(xe + HALF, 0.95, 0.32, P.corinthTile, { at: [(xe - HALF) / 2, TOP, T - 0.3], pitch: 0.75, rows: 130, overhang: 0.08, thick: 0.08, ...Q });
    wallStair(b, -20.6, -14.6, WALK, -T - 1.3, -T, tint(stone, 0.02));
    solid(b, -20.6, -14.6, -T - 1.3, -T);

    // ---- the potters' yard behind
    updraughtKiln(b, [-8.4, 0, -7], Math.PI / 2, { d: 1.9, state: open ? 'open' : 'whole', lit: true });
    b.collider(2.2, 2.2, { at: [-8.4, 0, -7] });
    b.cone(1.25, 0.6, tint(P.terracotta, 0.06), { at: [-13.4, 0, -8.6], segs: 9, ...Q });
    const shards = new Mesh();
    for (let i = 0; i < 26; i++) { const a = b.range(0, 6.28), r = b.range(0.2, 1.7), y = Math.max(0.02, 0.6 * (1 - r / 1.25)) + 0.03, x = -13.4 + Math.cos(a) * r, z = -8.6 + Math.sin(a) * r; shards.tri([x, y, z], [x + 0.2, y + 0.06, z + 0.08], [x + 0.03, y + 0.02, z + 0.22]); }
    shards.add(b, P.corinthTile);
    for (let i = 0; i < 4; i++) b.loose(() => { b.log(0.09, 1.5, P.oakSilver, { at: [-4.9, 0.02 + (i > 2 ? 0.17 : 0), -8.2 - (i % 3) * 0.2], axis: 'x', segs: 5, ...Q }); });
    // a shed, open to the yard, with the wheel
    const sx = 8.6, sz = -7.6, W = 6.4, D = 3.8;
    b.ashlar(W, 2.6, 0.45, stone, { at: [sx, 0, sz - D / 2 + 0.2], manner: 'rubble', stones: 26, only: ['-z'], upper: { from: 0.6, color: plaster }, ...Q });
    b.sym((s) => bx(b, sx + (s > 0 ? W / 2 - 0.45 : -W / 2), sx + (s > 0 ? W / 2 : -W / 2 + 0.45), 0, 2.5, sz - D / 2, sz + D / 2 - 0.3, plaster));
    for (const x of [-1.1, 1.1]) b.cyl(0.09, 2.5, P.oak, { at: [sx + x, 0, sz + D / 2 - 0.35], segs: 6, ...Q });
    b.beam([sx - W / 2, 2.55, sz + D / 2 - 0.35], [sx + W / 2, 2.55, sz + D / 2 - 0.35], 0.16, 0.16, P.oak, Q);
    const rw = open ? W / 2 : W + 0.5;
    b.beam([open ? sx - W / 4 : sx, 3.15, sz - D / 2 - 0.25], [open ? sx - W / 4 : sx, 2.62, sz + D / 2 + 0.25], rw, 0.2, P.thatch, Q);
    b.cyl(0.42, 0.08, P.oakSilver, { at: [sx + 1.4, 0.5, sz + 0.2], segs: 10, ...Q });
    b.cyl(0.08, 0.5, P.oakDark, { at: [sx + 1.4, 0, sz + 0.2], segs: 5, ...Q });
    pot(b, [sx + 1.4, 0.58, sz + 0.2], 0.2, P.corinthTile);
    b.loose(() => {
      b.box(2.4, 0.08, 0.5, P.oakSilver, { at: [sx - 1.4, 0.8, sz - 1.2], ...Q });
      b.box(2.2, 0.8, 0.12, P.oak, { at: [sx - 1.4, 0, sz - 1.2], ...Q });
      for (let i = 0; i < 5; i++) pot(b, [sx - 2.3 + i * 0.45, 0.88, sz - 1.2], 0.15, i % 2 ? P.corinthTile : tint(P.corinthTile, -0.06));
    });
    b.collider(W, 0.45, { at: [sx, 0, sz - D / 2 + 0.2] });
    // jars set out to dry on boards
    for (let i = 0; i < 2; i++) { b.loose(() => { b.box(3, 0.06, 0.6, P.oakSilver, { at: [-4.6, 0.1, -4 - i * 1.1], ...Q }); }); for (let j = 0; j < 6; j++) pot(b, [-5.8 + j * 0.48, 0.16, -4 - i * 1.1], 0.17, tint(P.corinthTile, (j % 3) * 0.02 - 0.05)); }
    b.box(0.6, 0.02, 0.5, SHADE, { at: [-6.6, 0.01, -7], ...Q });
    donkey(b, [1, 0.05, 6.4], Math.PI * 0.96, { panniers: P.terracotta });
  },
};
