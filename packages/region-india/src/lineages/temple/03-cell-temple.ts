import { P, mix, neem, templeFlag, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { Bag, niche, oilLamp, well, yardWall } from './shared';

const BASE = 1.5;
const CELL = 4.3;
const CZ = -7.2; // centre of the cell
const FRONT = CZ + CELL / 2;
const PZ = FRONT + 2.35; // line of the four porch pillars
const H = 3.3;

/** A Gupta pillar: square foot, eight- and sixteen-sided shaft, bell, and a block with lions back to back. */
function pillar(b: Builder, at: Vec3, h: number, color: number) {
  b.group({ at }, () => {
    const light = tint(color, 0.04);
    b.box(0.46, h * 0.34, 0.46, color);
    b.cyl(0.24, h * 0.17, light, { at: [0, h * 0.34, 0], segs: 8, rotY: Math.PI / 8 });
    b.cyl(0.21, h * 0.13, color, { at: [0, h * 0.51, 0], segs: 14, rTop: 0.19 });
    b.lathe([[0.18, 0], [0.31, h * 0.03], [0.3, h * 0.08], [0.2, h * 0.12]], light, { at: [0, h * 0.64, 0], segs: 14 });
    b.box(0.5, h * 0.06, 0.5, color, { at: [0, h * 0.76, 0] });
    // the lions, kept to two crouching blocks a side with a gap between
    const T = new Bag();
    for (const s of [-1, 1]) {
      T.box(s * 0.33 - 0.15, s * 0.33 + 0.15, 0, h * 0.13, -0.24, 0.24);
      T.box(s * 0.43 - 0.1, s * 0.43 + 0.1, h * 0.05, h * 0.18, -0.16, 0.16);
    }
    T.box(-0.18, 0.18, 0, h * 0.18, -0.2, 0.2);
    T.put(b, light, { at: [0, h * 0.82, 0] });
  });
}

export const cellTemple: BuildingDef = {
  id: 'cell-temple',
  name: 'Flat-roofed stone temple',
  style: 'Gupta',
  date: 'c. AD 430',
  summary:
    'Among the first temples built wholly of stone: a small square cell of smooth stone blocks laid without mortar, a flat roof of slabs, a porch on four pillars. It has no window. The god stands in the dark, and one worshipper at a time comes to the door to see and be seen. ' +
    'From this plain box the later temple grows. By about 500 a tower rises over the cell, in stone at Deogarh and in brick at Bhitargaon near Kanpur, where it is some 20 metres high. ' +
    'No Gupta temple stands at Mathura; what is left is sculpture and pillars, one of them with a date equal to 380 or 381.',
  materials: ['red and buff sandstone, laid dry', 'stone roof slabs', 'brick for the yard wall', 'mud and thatch for the priest’s hut'],
  lookFor: [
    { label: 'The cell (garbhagriha)', note: 'The Sanskrit means womb chamber: a dark cube with one door. Every Hindu temple after this one has it at its heart.', at: [CELL / 2 + 0.1, BASE + 2.0, CZ + 0.6] },
    { label: 'Flat slab roof', note: 'Long stones laid side by side, with a spout for the rain. There is no tower yet.', at: [1.6, BASE + H + 0.65, CZ + CELL / 2] },
    { label: 'Bell and lion capitals', note: 'Pillars that change from square to eight sides to sixteen, under a bell and a block of lions: an echo of Ashoka’s columns, seven hundred years older.', at: [-1.9, BASE + 2.55, PZ + 0.3] },
    { label: 'T-shaped door frame', note: 'The lintel runs out past the jambs on both sides, as in a timber frame. The bands beside the door are carved with leaves, vines and river goddesses, plain here.', at: [0.95, BASE + 2.55, FRONT + 0.3] },
    { label: 'Corner shrines', note: 'Four tiny cells round the main one, for lesser gods. The temple with four attendants has a name, panchayatana, and becomes a standard plan.', at: [4.9, BASE + 1.9, -1.4] },
  ],
  modelledOn:
    'Temple 17 at Sanchi in central India (early fifth century, itself perhaps Buddhist), for the cell, roof and porch. The moulded platform with corner shrines follows the Gupta temple at Deogarh, of about 500. The yard, well and hut are supplied.',
  build(b) {
    const stone = mix(P.buffSandstone, P.sikriRed, b.range(0.24, 0.34));
    const light = tint(stone, 0.04);
    const dark = tint(stone, -0.3);

    // ---- the platform, with a deep band of plain relief panels
    const W = 13, D = 16.4, Z = -5.2;
    for (const [y, h, g, c] of [[0, 0.28, 0.35, tint(stone, -0.03)], [0.28, 0.14, 0.2, light], [0.42, 0.72, 0, stone], [1.14, 0.12, 0.12, light], [1.26, 0.24, 0.24, stone]] as [number, number, number, number][]) b.box(W + g * 2, h, D + g * 2, c, { at: [0, y, Z] });
    const R = new Bag();
    for (let i = 0; i < 7; i++) {
      const u = -5.4 + i * 1.8;
      R.box(u - 0.6, u + 0.6, 0.5, 1.06, Z - D / 2 - 0.05, Z - D / 2);
      if (Math.abs(u) > 2) R.box(u - 0.6, u + 0.6, 0.5, 1.06, Z + D / 2, Z + D / 2 + 0.05);
    }
    for (let i = 0; i < 8; i++) {
      const u = Z - 6.65 + i * 1.9;
      for (const s of [-1, 1]) R.box(s * (W / 2 + 0.025) - 0.025, s * (W / 2 + 0.025) + 0.025, 0.5, 1.06, u - 0.65, u + 0.65);
    }
    R.put(b, tint(stone, -0.07));
    b.deck(W, D, BASE, { at: [0, 0, Z] });
    b.stairs(2.8, BASE, 3, 9, light, { at: [0, 0, Z + D / 2 + 1.6] });
    b.sym((s) => b.box(0.42, 0.8, 2.6, stone, { at: [s * 1.62, 0, Z + D / 2 + 1.4] }));

    // ---- the cell: courses of blocks, each a shade different, with no mortar shown
    const y0 = BASE;
    b.box(CELL + 0.36, 0.3, CELL + 0.36, stone, { at: [0, y0, CZ] });
    const n = 6, ch = (H - 0.3) / n;
    for (let i = 0; i < n; i++) b.box(CELL - (i % 2) * 0.02, ch, CELL - (i % 2) * 0.02, i % 2 ? light : stone, { at: [0, y0 + 0.3 + i * ch, CZ] });
    for (const [f, x, z] of [['-x', -CELL / 2, CZ], ['+x', CELL / 2, CZ], ['-z', 0, CZ - CELL / 2]] as const) niche(b, 1.0, 1.5, stone, [x, y0 + 0.95, z], f);
    // frieze and slabs, one band round cell and porch
    b.box(CELL + 0.2, 0.3, CELL + 0.2, light, { at: [0, y0 + H, CZ] });
    for (let i = 0; i < 4; i++) b.box(CELL + 0.7, 0.3, (CELL + 0.7) / 4 - 0.03, stone, { at: [0, y0 + H + 0.3, CZ - (CELL + 0.7) / 2 + ((i + 0.5) * (CELL + 0.7)) / 4] });
    b.box(0.24, 0.16, 0.7, light, { at: [0.9, y0 + H + 0.3, CZ - CELL / 2 - 0.55] });

    // ---- the porch
    const ph = H - 0.32;
    for (const x of [-1.9, -0.72, 0.72, 1.9]) pillar(b, [x, y0, PZ], ph, stone);
    b.sym((s) => b.box(0.42, ph, 0.3, stone, { at: [s * 1.9, y0, FRONT + 0.15] }));
    b.box(4.6, 0.32, 0.5, light, { at: [0, y0 + ph, PZ] });
    b.sym((s) => b.box(0.42, 0.32, 2.2, light, { at: [s * 1.95, y0 + ph, FRONT + 1.1] }));
    for (let i = 0; i < 3; i++) b.box(5.0, 0.26, 0.95, i % 2 ? light : stone, { at: [0, y0 + H, FRONT + 0.6 + i * 0.97] });

    // ---- the doorway: nested bands and the long lintel
    b.sym((s) => {
      b.box(0.24, 2.15, 0.22, light, { at: [s * 0.62, y0, FRONT + 0.11] });
      b.box(0.26, 2.15, 0.14, stone, { at: [s * 0.87, y0, FRONT + 0.07] });
      b.box(0.3, 0.6, 0.3, light, { at: [s * 0.78, y0, FRONT + 0.15] });
    });
    b.box(2.5, 0.42, 0.26, light, { at: [0, y0 + 2.15, FRONT + 0.13] });
    b.box(1.8, 0.18, 0.18, stone, { at: [0, y0 + 2.57, FRONT + 0.09] });
    b.box(1.0, 2.15, 0.06, dark, { at: [0, y0, FRONT + 0.02], jitter: false });
    b.box(1.5, 0.14, 0.5, stone, { at: [0, y0, FRONT + 0.4] });

    // ---- the four attendants
    for (const sx of [1, -1]) for (const z of [-11.6, -2.2]) {
      const at: Vec3 = [sx * 5.1, y0, z], front = z + 0.8;
      b.box(1.9, 0.2, 1.9, light, { at });
      b.box(1.6, 1.7, 1.6, stone, { at: [at[0], y0 + 0.2, z] });
      b.box(2.0, 0.2, 2.0, light, { at: [at[0], y0 + 1.9, z] });
      b.panel(0.95, 1.4, light, { at: [at[0], y0 + 0.2, front], facing: '+z', depth: 0.1 });
      b.panel(0.6, 1.2, dark, { at: [at[0], y0 + 0.2, front], facing: '+z', depth: 0.12 });
    }

    // ---- the yard: a brick wall, a single pillar before the steps, a well, the priest's hut, a tree
    const brick = P.kushanBrick;
    yardWall(b, 28, 42, 1.3, 0.5, mix(brick, P.gobarPlaster, 0.3), mix(brick, P.gobarPlaster, 0.5), 3.4, [0, 0, 0]);
    b.box(2.6, 0.06, 14, P.dungFloor, { at: [0, 0, 13.4] });
    b.group({ at: [0, 0, 12.2] }, () => {
      b.box(1.5, 0.35, 1.5, stone);
      b.box(1.1, 0.3, 1.1, light, { at: [0, 0.35, 0] });
      b.cyl(0.3, 4.6, stone, { at: [0, 0.65, 0], rTop: 0.25, segs: 8 });
      b.lathe([[0.25, 0], [0.42, 0.14], [0.4, 0.36], [0.27, 0.5]], light, { at: [0, 5.25, 0], segs: 14 });
      b.box(0.72, 0.22, 0.72, stone, { at: [0, 5.75, 0] });
      b.cyl(0.4, 0.12, light, { at: [0, 6.02, 0], segs: 12, rot: [Math.PI / 2, 0, 0] });
    });
    well(b, [-9.6, 0, 9.2], brick);
    // the hut
    b.group({ at: [9.6, 0, 11.4], rotY: -Math.PI / 2 }, () => {
      b.box(5.2, 0.3, 4, P.dungFloor);
      b.box(4.6, 2.1, 3.2, P.mudWall, { at: [0, 0.3, -0.2] });
      b.panel(0.9, 1.7, tint(P.mudWall, -0.3), { at: [0.6, 0.3, 1.4], facing: '+z' });
      b.gable(4.6, 3.6, 1.5, P.thatch, { at: [0, 2.35, 0], overhang: 0.5, thick: 0.3, wall: P.mudWall });
      b.collider(4.8, 3.4, { at: [9.6, 0, 11.4], rotY: -Math.PI / 2 });
    });
    neem(b, 10, [-9.6, 0, 17], { detail: 0, seed: 3 });
    templeFlag(b, 2.6, [1.7, y0 + H + 0.6, CZ - 1.7]);

    oilLamp(b, [0.95, y0 + 0.14, FRONT + 0.55], 1.8, y0);
    oilLamp(b, [-0.95, y0 + 0.14, FRONT + 0.55], 1.8, y0);
    b.sym((s) => oilLamp(b, [s * 1.62, 0.8, Z + D / 2 + 2.3], 1.8));
    b.collider(CELL + 0.3, CELL + 0.3, { at: [0, 0, CZ] });
    b.sym((s) => {
      for (const z of [-11.6, -2.2]) b.collider(1.8, 1.8, { at: [s * 5.1, 0, z] });
    });
    b.collider(1.5, 1.5, { at: [0, 0, 12.2] });
  },
};
