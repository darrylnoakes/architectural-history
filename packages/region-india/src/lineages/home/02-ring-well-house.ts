import { P, charpoy, mix, neem, tint, type BuildingDef } from '@ah/kit';
import { Q, SHADE, battered, bx, doorSide, flats, floors, leaves, oneOf, opening, pot, trait } from './shared';

/** c. 250 BC: a Mauryan town house of mud and bamboo on its platform, with a ring well in the yard. */
export const ringWellHouse: BuildingDef = {
  id: 'ring-well-house',
  name: 'Mud house with a ring well',
  style: 'Mauryan town building',
  date: 'c. 250 BC',
  summary:
    'A town house of the Mauryan age, when Mathura had grown into a walled city. Two or three rooms of mud and bamboo stand round a yard, raised on a platform of rammed earth above the wet of the rains. ' +
    'The roof is of thatch with a border of fired tiles, and part of the platform is faced with fired bricks, still rare and very large. ' +
    'In the yard is the great convenience of the age, a shaft lined with pottery rings. The excavations at Mathura between 1973 and 1977 found the platforms, the mud floors, one with rows of post-holes, the ring wells and the tiles; the walls and the shape of the roof are reconstruction.',
  materials: ['rammed earth', 'mud plaster on bamboo', 'grass thatch', 'fired roof tiles', 'large fired bricks', 'pottery rings'],
  lookFor: [
    { label: 'Ring well', note: 'Rings of fired clay were lowered one on another into a shaft. Those found at Mathura are 55 to 90 cm across. Some gave water; others were soak-pits for waste.', at: [0, 1.0, -1.4] },
    { label: 'Earth platform', note: 'Compact mud, built up high and dry. As houses were rebuilt on the fallen ones before them, the whole town slowly rose into a mound.', at: [3.2, 0.5, 6.35] },
    { label: 'Giant bricks', note: 'One platform at Mathura was faced with bricks 64 by 42 cm, far bigger than any made today. Fired brick was a new and costly material.', at: [-3.2, 0.4, 6.35] },
    { label: 'Tiled eave', note: 'Flat tiles protect the edge of the thatch, where the rain runs off and rot begins. The excavators at Mathura report that roofs of this period were of fired tile; a thatch with only its edge tiled is a guess.', at: [0, 2.5, 6.0] },
    { label: 'Bamboo posts', note: 'The posts carry the roof, and the mud between them only fills the wall. Rows of post-holes in one floor show the method.', at: [2.4, 1.6, 5.3] },
  ],
  modelledOn: 'Generic. Platforms, floors, wells, bricks and tiles from the Archaeological Survey’s excavations at Mathura, 1973 to 1977; the roof after houses carved on early Buddhist railings.',
  build(b) {
    const s = doorSide(b);
    const plan = Math.floor(trait(b, 'plan') * 3); // 0: range along the lane; 1: gable to the lane; 2: both
    const mud = oneOf(b, 'mud', [P.gobarPlaster, P.mudWall, mix(P.gobarPlaster, P.limewash, 0.45), mix(P.mudWall, P.ochreWash, 0.3)]);
    const thatch = oneOf(b, 'thatch', [P.thatch, P.thatchOld, tint(P.thatchOld, -0.05), mix(P.thatch, P.thatchOld, 0.4)]);
    const tiled = trait(b, 'tiled') < 0.3; // a roof tiled all over, on the better houses
    const cover = tiled ? P.khaprail : thatch;
    const brick = P.kushanBrick;
    const h0 = 0.5;

    // the platform, its foot spread by rain, the front corner faced in big bricks
    battered(b, 9, h0, 14.4, 0.2, tint(P.mudWall, -0.02), [0, 0, -1]);
    floors(b, [[-4.2, 4.2, -8, 6]], h0 + 0.015, P.dungFloor);
    bx(b, -4.45, -1.6, 0, h0 + 0.04, 5.85, 6.25, brick);
    flats(b, [[0, 0.165, 2.85, 0.02], [0, 0.34, 2.85, 0.02], [-0.9, 0, 0.02, 0.17], [-0.25, 0, 0.02, 0.17], [0.4, 0, 0.02, 0.17], [1.05, 0, 0.02, 0.17], [-0.6, 0.17, 0.02, 0.17], [0.1, 0.17, 0.02, 0.17], [0.75, 0.17, 0.02, 0.17], [-0.9, 0.35, 0.02, 0.17], [0.4, 0.35, 0.02, 0.17]], tint(brick, -0.12), [-3.02, 0, 6.25], '+z', 0.015);

    /** A range of rooms, its ridge along local X and its veranda at local +Z. */
    const range = (x: number, z: number, w: number, d: number, rotY: number, porch: number, doors: number[]) => {
      b.group({ at: [x, h0, z], rotY }, () => {
        const h = 2.05;
        b.box(w, h, d, mud);
        const W = w + 0.0;
        const D = d + porch;
        const rise = D * (tiled ? 0.3 : 0.36);
        const half = D / 2;
        const ov = 0.4;
        const zc = porch / 2;
        b.gable(W, D, rise, cover, { at: [0, h, zc], overhang: ov, thick: tiled ? 0.12 : 0.26, wall: tint(mud, -0.03) });
        // a border of flat tiles along both eaves, and the ridge roll
        const a = Math.atan2(rise, half);
        const t = ((tiled ? 0.12 : 0.26) * Math.hypot(half, rise)) / half;
        for (const k of [1, -1]) {
          const at = half + ov - 0.22;
          b.box(W + ov * 2 + 0.06, 0.06, 0.5, tiled ? tint(P.khaprail, -0.05) : P.khaprail, { at: [0, h + rise - (at * rise) / half + t - 0.01, zc + k * at], rot: [k * a, 0, 0] });
        }
        b.log(tiled ? 0.13 : 0.2, W + ov * 2, tint(cover, -0.06), { at: [0, h + rise + t - 0.16, zc], segs: 6 });
        if (tiled) for (const k of [1, -1]) for (const f of [0.3, 0.55, 0.8]) b.box(W + ov * 2, 0.05, 0.06, tint(P.khaprail, -0.07), { at: [0, h + rise * (1 - f) + t - 0.005, zc + k * half * f], rot: [k * a, 0, 0], ...Q });
        // posts of the veranda, and posts showing in the wall
        const n = Math.round(w / 1.6);
        for (let i = 0; i <= n; i++) {
          const px = -w / 2 + 0.12 + ((w - 0.24) * i) / n;
          if (porch > 0) b.cyl(0.07, h + 0.02, P.bamboo, { at: [px, 0, d / 2 + porch - 0.1], segs: 5, ...Q });
          b.cyl(0.06, h, tint(P.bamboo, -0.08), { at: [px, 0, d / 2 + 0.01], segs: 4, ...Q });
          b.cyl(0.06, h, tint(P.bamboo, -0.08), { at: [px, 0, -d / 2 - 0.01], segs: 4, ...Q });
        }
        if (porch > 0) b.box(w, 0.1, 0.1, P.bamboo, { at: [0, h - 0.06, d / 2 + porch - 0.1], ...Q });
        for (const dx of doors) {
          flats(b, [[0, 0, 1.0, 1.85]], P.oakDark, [dx, 0, d / 2], '+z', 0.05);
          leaves(b, 0.78, 1.72, P.oak, [dx, 0, d / 2], '+z', 0.07);
        }
        // small openings for air high in the wall
        for (const f of [-0.32, 0.3]) flats(b, [[0, 0, 0.35, 0.28]], SHADE, [w * f, 1.45, -d / 2], '-z', 0.03);
        // smoke hole in the gable ends
        for (const k of [1, -1]) opening(b, 0.4, 0.4, 'flat', SHADE, [k * (w / 2 + 0.01), h + 0.35, zc], k > 0 ? '+x' : '-x', 0.02);
      });
    };

    const wallTop = tint(mud, 0.03);
    const mudWall = (x0: number, x1: number, z0: number, z1: number) => {
      bx(b, x0, x1, h0, h0 + 1.55, z0, z1, mud);
      bx(b, x0 - 0.06, x1 + 0.06, h0 + 1.55, h0 + 1.68, z0 - 0.06, z1 + 0.06, wallTop, Q);
    };
    const gate = (x: number, z: number) => {
      for (const k of [-0.62, 0.62]) b.cyl(0.09, 2.2, P.oakDark, { at: [x + k, h0, z], segs: 5, ...Q });
      b.box(1.6, 0.12, 0.7, cover, { at: [x, h0 + 2.15, z], ...Q });
      leaves(b, 1.1, 1.7, P.oak, [x, h0, z - 0.02], '+z');
      b.box(1.3, 0.25, 0.6, tint(P.mudWall, 0.04), { at: [x, 0, 6.5], ...Q });
    };

    if (plan === 1) {
      // gable end to the lane, the veranda looking across the yard
      range(-s * 2.75, 1.0, 9.2, 2.9, (s * Math.PI) / 2, 0.9, [-2.4, 2.2]);
      opening(b, 0.5, 0.42, 'flat', SHADE, [-s * 2.75, h0 + 1.35, 5.6], '+z', 0.04);
      mudWall(s > 0 ? 0.3 : -2.0, s > 0 ? 2.0 : -0.3, 5.3, 5.6);
      mudWall(s > 0 ? 3.4 : -4.2, s > 0 ? 4.2 : -3.4, 5.3, 5.6);
      gate(s * 2.7, 5.45);
      range(s * 1.5, -6.3, 5.0, 2.3, 0, 0, [1.2]);
    } else {
      range(-s * 0.62, 3.3, 6.8, 2.9, 0, 0.95, [-s * 1.9, s * 1.6]);
      mudWall(s > 0 ? 2.78 : -4.2, s > 0 ? 3.1 : -3.95, 4.2, 4.5);
      mudWall(s > 0 ? 3.95 : -3.1, s > 0 ? 4.2 : -2.78, 4.2, 4.5);
      b.cyl(0.08, 2.1, P.oakDark, { at: [s * 3.5, h0, 4.34], segs: 5, ...Q });
      leaves(b, 0.85, 1.5, P.oak, [s * 3.52, h0, 4.4], '+z');
      b.box(1.0, 0.25, 0.5, tint(P.mudWall, 0.04), { at: [s * 3.5, 0, 6.4], ...Q });
      if (plan === 2) range(-s * 2.75, -4.3, 6.4, 2.4, (s * Math.PI) / 2, 0.7, [-1.6, 1.6]);
      else {
        range(s * 2.0, -6.5, 4.2, 2.2, 0, 0, [0.9]);
        neem(b, 5.2, [-s * 2.4, h0, -5.9], { seed: b.seed });
      }
    }
    // the yard walls: one on each side and one behind
    mudWall(-4.2, -3.95, -7.9, plan === 1 && s > 0 ? -4 : 3);
    mudWall(3.95, 4.2, -7.9, plan === 1 && s < 0 ? -4 : 3);
    mudWall(-3.9, 3.9, -7.95, -7.7);

    // the ring well: rings standing a little out of the ground, more of them stacked beside it
    const ring = (x: number, y: number, z: number, n: number, dark: boolean) => {
      const p: [number, number][] = [[0.36, 0]];
      for (let i = 0; i < n; i++) p.push([0.36, i * 0.17 + 0.12], [0.42, i * 0.17 + 0.13], [0.42, i * 0.17 + 0.17]);
      p.push([0.33, n * 0.17], [0.33, n * 0.17 - 0.25]);
      b.lathe(p, P.terracotta, { at: [x, y, z], segs: 10, ...Q });
      if (dark) b.cyl(0.34, 0.02, 0x2c2722, { at: [x, y + n * 0.17 - 0.16, z], segs: 10, ...Q });
    };
    b.cyl(1.05, 0.06, tint(brick, 0.03), { at: [0, h0, -1.4], segs: 10, ...Q });
    ring(0, h0 + 0.04, -1.4, 2, true);
    ring(s * 1.6, h0, -2.3, 3, true);
    pot(b, [s * 0.95, h0, -0.75], 0.24, P.terracotta);
    pot(b, [-s * 0.85, h0, -0.8], 0.2, 0x3a3634); // black polished ware
    // the hearth against the yard wall
    b.box(0.7, 0.3, 0.5, tint(mud, -0.08), { at: [s * 3.45, h0, -3.6], ...Q });
    b.loose(() => {
      b.box(0.25, 0.06, 0.25, P.windowLit, { at: [s * 3.45, h0 + 0.29, -3.6], ...Q });
      // an oil lamp in a saucer, set down beside the way in
      b.cyl(0.1, 0.05, P.terracotta, { at: [s * 1.75, h0, 6.05], segs: 6, ...Q });
      b.box(0.05, 0.08, 0.05, P.windowLit, { at: [s * 1.75, h0 + 0.05, 6.05], ...Q });
      b.light([s * 1.75, h0, 6.05], 1.8, 0xff9a48);
      b.light([s * 3.3, h0, -3.4], 2.2, 0xff8a3c);
    });
    if (trait(b, 'bed') < 0.6) charpoy(b, [s * 1.9, h0, 0.6], 0.3);

    b.collider(8.6, 3, { at: [0, 0, plan === 1 ? -6.3 : 3.3] });
    b.deck(9, 14.4, h0, { at: [0, 0, -1] });
  },
};
