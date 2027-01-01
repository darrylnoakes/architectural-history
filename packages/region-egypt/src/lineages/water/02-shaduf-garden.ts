import { P, datePalm, doumPalm, mix, shaduf, sycamoreFig, tint, type BuildingDef } from '@ah/kit';
import { Bag, boxes, canal, channel, digRect, floor, patch, pot, reeds, shaft, sheet, squares, type Bx, type Rect, type V } from './shared';

/*
 * Dug: the canal as before (2.3 m), and the garden pool (1.1 m under x -3.4 to 7.4, z -0.4 to 9.4 less its slopes).
 * The pool is filled by hand, so its water stands at -0.22. The canal's is at -1.2.
 */
const POOL: Rect = [-1.4, 5.4, 1.8, 6.6];

export const shadufGarden: BuildingDef = {
  id: 'shaduf-garden',
  name: 'Garden with a shaduf',
  style: 'New Kingdom garden',
  date: 'c. 1350 BC',
  summary:
    'A pole on a beam, a bucket at one end and a lump of clay at the other: the clay does the lifting, and the gardener only pulls the bucket down. The shaduf appears in tomb pictures late in the Eighteenth Dynasty, about 1350 BC. ' +
    'It is far too slow for a wheat field, but with it a walled plot at the foot of the town mound, just clear of an ordinary flood, can be watered all the year. ' +
    'Here two of them work in steps: the first fills a clay tank from the canal, the second lifts from that tank to a higher one, and the rest is done by the slope of a mud channel. Shadufs were still at work on this river in the 1960s; once the High Dam held back the flood, from 1964, canals ran full all year and pumps took their place.',
  materials: ['mud brick and mud plaster', 'palm trunks', 'clay', 'leather bucket', 'limestone pool edge'],
  modelledOn:
    'A general reconstruction from tomb paintings and reliefs. Shadufs are shown in the tomb of Meryra at Amarna and later in that of Ipuy at Deir el-Medina; the pool set round with trees, the vine arbour and the beds in small squares come from Theban tombs and from excavated beds of the same pattern at Amarna.',
  lookFor: [
    { label: 'Lower shaduf', note: 'It dips a leather bucket into the canal. When the river is low a second and even a third is set above it.', at: [6.4, 3.0, -7.0] },
    { label: 'Upper shaduf', note: 'It lifts the same water again, from the first tank to the one on the platform.', at: [2.4, 3.6, -4.35] },
    { label: 'Counterweight', note: 'A ball of river mud and straw as heavy as the full bucket. It is the whole machine.', at: [2.4, 4.27, -2.65] },
    { label: 'Beds in squares', note: 'Each bed is a grid of shallow pans with rims of earth. The gardener breaks a rim with his foot, fills the pan and closes it again. Onions, lettuce and flowers grow in them.', at: [-9.5, 0.4, 7.6] },
    { label: 'Pool', note: 'A tank edged with stone, with lotus and fish. It gives shade and coolness to the owner and a store of water to the gardener.', at: [2, 0.2, 4.2] },
    { label: 'Vine arbour', note: 'Vines trained over forked posts. Date palm, doum palm and sycamore fig shade the rest.', at: [9.6, 2.5, 9.4] },
  ],
  build(b) {
    const wall = P.mudPlasterNile, mud = mix(P.nileMud, P.mudBrickEgypt, 0.5);
    canal(b);
    digRect(b, [POOL[0] - 1.7, POOL[1] + 1.7, POOL[2] - 1.7, POOL[3] + 1.7], 1.1);

    // ---- the garden wall: uneven, leaning a little, a rounded limewashed top; a gate in front, a water hole behind
    const t = 0.55, H = 1.75, X = 13.4, Z0 = -3.4, Z1 = 13.4;
    const run = (x: number, z: number, len: number, alongX: boolean, h: number) => {
      b.batterWall(len, h, t, wall, { at: [x, -0.05, z], rotY: alongX ? 0 : Math.PI / 2, batter: { front: 0.04, back: 0.04, side: 0 }, jitter: false });
      b.box(alongX ? len : t - 0.05, 0.12, alongX ? t - 0.05 : len, P.limewashNile, { at: [x, h - 0.06, z], jitter: false });
      b.collider(alongX ? len : t, alongX ? t : len, { at: [x, 0, z] });
    };
    run(-4.95, Z0, 17.1, true, H);
    run(9.6, Z0, 7.6, true, H - 0.08);
    run(-X, 5, 17.3, false, H + 0.06);
    run(X, 5, 17.3, false, H - 0.04);
    run(-9.2, Z1, 8.9, true, H);
    run(6.0, Z1, 15.3, true, H + 0.04);
    // the gate: two mud piers and a limestone frame
    for (const x of [-4.55, -1.85]) b.batterWall(0.9, 2.9, 0.95, wall, { at: [x, -0.05, Z1], batter: 0.04, jitter: false });
    boxes(b, [[-4.0, 0, Z1, 0.26, 2.3, 0.7], [-2.4, 0, Z1, 0.26, 2.3, 0.7], [-3.2, 2.3, Z1, 2.1, 0.34, 0.8]], P.thebanLimestone, { jitter: false });
    b.box(0.08, 2.15, 1.25, P.cedarMast, { at: [-3.8, 0.05, Z1 - 0.85], rotY: 0.2, jitter: false });

    // ---- first step: from the canal to a clay tank on the bank
    const lx = 6.4, lz = -7.0, ux = 2.4;
    b.box(2.6, 0.32, 1.7, mud, { at: [lx, -0.05, lz + 0.2], jitter: false });
    shaduf(b, [lx, 0.25, lz], Math.PI, { h: 2.6, reach: 3.7, drop: 3.2 });
    const tank = ([x0, x1, z0, z1]: Rect, y: number, w: number, c: number) => {
      const r = 0.28;
      boxes(b, [[(x0 + x1) / 2, -0.05, z0 + r / 2, x1 - x0, y + 0.05, r], [(x0 + x1) / 2, -0.05, z1 - r / 2, x1 - x0, y + 0.05, r], [x0 + r / 2, -0.05, (z0 + z1) / 2, r, y + 0.05, z1 - z0 - 2 * r], [x1 - r / 2, -0.05, (z0 + z1) / 2, r, y + 0.05, z1 - z0 - 2 * r]], c, { jitter: false });
      sheet(b, [x0 + r, x1 - r, z0 + r, z1 - r], y - w);
    };
    tank([1.2, 5.0, -7.3, -5.5], 0.55, 0.15, mud);
    // ---- second step: from the clay tank to a tank on a platform, high enough for a channel over the wall's low part
    b.batterWall(2.0, 0.95, 1.5, mud, { at: [ux, -0.05, -4.35], batter: 0.05, jitter: false });
    shaduf(b, [ux, 0.88, -4.35], Math.PI, { h: 2.6, reach: 3.3, drop: 2.35 });
    tank([3.6, 5.8, -5.0, -2.9], 1.75, 0.12, mud);
    boxes(b, [[3.55, 0, -5.4, 0.7, 0.55, 0.5], [4.2, 0, -5.4, 0.6, 1.1, 0.5]], mud, { jitter: false });
    // the channel falls through the garden, past the pool, and divides between the beds
    channel(b, [[4.7, -2.95], [4.7, -0.6], [-7.0, -0.6]], 0.42, 1.55, mud, { y1: 0.42, batter: 0.3 });
    channel(b, [[-7.0, -0.9], [-7.0, 11.8]], 0.4, 0.4, mud, { y1: 0.28 });
    channel(b, [[-6.8, 8.6], [6.6, 8.6]], 0.36, 0.32, mud, { y1: 0.26 });

    // ---- the pool
    const [x0, x1, z0, z1] = POOL;
    floor(b, [x0 - 1.8, x1 + 1.8, z0 - 1.8, z1 + 1.55], 0.06, 0.25, tint(P.mudBrickPale, 0.01), [POOL]);
    shaft(b, POOL, -1.15, 0.1, P.thebanLimestone);
    boxes(b, [[(x0 + x1) / 2, 0.05, z0 - 0.2, x1 - x0 + 0.8, 0.16, 0.4], [(x0 + x1) / 2, 0.05, z1 + 0.2, x1 - x0 + 0.8, 0.16, 0.4], [x0 - 0.2, 0.05, (z0 + z1) / 2, 0.4, 0.16, z1 - z0], [x1 + 0.2, 0.05, (z0 + z1) / 2, 0.4, 0.16, z1 - z0]], P.thebanLimestone, { jitter: false });
    sheet(b, POOL, -0.22, mix(P.nileWater, P.faienceBlue, 0.45));
    const L = new Bag(), W = new Bag();
    for (const [x, z, r] of [[-0.6, 2.6, 0.32], [0.1, 3.2, 0.26], [-0.7, 5.7, 0.34], [0.2, 5.9, 0.24], [4.6, 2.6, 0.3], [4.8, 5.6, 0.34], [3.9, 6.0, 0.24], [4.0, 2.5, 0.2]] as const) {
      for (let i = 0; i < 5; i++) L.tri([x, -0.19, z], [x + Math.sin(i * 1.15) * r, -0.19, z + Math.cos(i * 1.15) * r], [x + Math.sin((i + 1) * 1.15) * r, -0.19, z + Math.cos((i + 1) * 1.15) * r]);
      if (r > 0.29) for (let i = 0; i < 3; i++) W.tri([x, -0.18, z], [x + Math.sin(i * 2.1) * 0.15, 0.06, z + Math.cos(i * 2.1) * 0.15], [x + Math.sin(i * 2.1 + 1) * 0.15, 0.06, z + Math.cos(i * 2.1 + 1) * 0.15]);
    }
    L.put(b, P.reliefGreen, { jitter: false });
    W.put(b, P.gypsumWhite, { jitter: false });

    // ---- the beds
    const green = mix(P.berseemGreen, P.caneGreen, 0.4), onion = mix(P.reliefGreen, P.papyrusGreen, 0.5), lettuce = tint(P.caneGreen, 0.08);
    squares(b, [-12.6, -8.0, 0.8, 5.4], 4, 4, mud, [onion, green, lettuce]);
    squares(b, [-12.6, -8.0, 6.4, 11.6], 4, 4, mud, [green, onion, mix(P.reliefYellow, green, 0.35)]);
    squares(b, [-5.8, 0.4, 9.4, 12.0], 5, 2, mud, [lettuce, onion, mix(P.reliefRed, green, 0.45)]);

    // ---- the vine arbour on forked posts
    const A: Bx[] = [];
    for (const x of [8.0, 10.1, 12.2]) for (const z of [6.4, 9.2, 12.0]) A.push([x, 0, z, 0.13, 2.25, 0.13]);
    for (const x of [8.0, 10.1, 12.2]) A.push([x, 2.25, 9.2, 0.11, 0.1, 6.2]);
    for (const z of [6.4, 9.2, 12.0]) A.push([10.1, 2.34, z, 4.8, 0.1, 0.11]);
    boxes(b, A, P.palmLog, { jitter: false });
    const vine = mix(P.reliefGreen, P.caneGreen, 0.35);
    b.lasting(() => {
      for (const [x, z, r] of [[8.4, 7.0, 0.95], [10.0, 7.5, 1.1], [11.8, 7.2, 0.95], [8.6, 9.0, 1.0], [11.5, 9.4, 1.1], [8.5, 11.2, 1.0], [10.2, 11.0, 1.05], [11.9, 11.6, 0.9]] as const) b.blob(r, tint(vine, (r - 1) * 0.3), { at: [x, 2.5, z], stretch: [1.15, 0.28, 1.2], detail: 0, rotY: x + z });
    });
    const G = new Bag();
    for (const [x, z] of [[8.7, 7.8], [9.7, 8.4], [11.0, 8.1], [9.2, 10.2], [10.9, 10.3], [11.4, 6.9], [8.9, 12.3], [10.8, 12.2]] as const) for (const a of [0, 1.57]) G.quad([x - Math.cos(a) * 0.13, 2.2, z - Math.sin(a) * 0.13], [x + Math.cos(a) * 0.13, 2.2, z + Math.sin(a) * 0.13], [x + Math.cos(a) * 0.03, 1.75, z + Math.sin(a) * 0.03], [x - Math.cos(a) * 0.03, 1.75, z - Math.sin(a) * 0.03]);
    b.lasting(() => G.put(b, P.porphyry, { jitter: false }));
    b.box(2.0, 0.38, 0.6, wall, { at: [10.1, 0, 12.75], jitter: false });

    // ---- trees and pots; each palm stands in its own ring of earth
    const trees: V[] = [[-3.2, 0, 1.2], [6.6, 0, 11.3], [10.9, 0, 1.4], [-10.9, 0, -1.7]];
    for (const [x, , z] of trees) b.lathe([[0.95, -0.02], [0.75, 0.2], [0.6, 0.06], [0.01, 0.05]], mud, { at: [x, 0, z], segs: 9, jitter: false });
    datePalm(b, 9, trees[0], { seed: 5 });
    datePalm(b, 8, trees[1], { seed: 8 });
    doumPalm(b, 8, trees[2], { seed: 3 });
    sycamoreFig(b, 5.4, trees[3], { seed: 6 });
    for (const [x, z] of [[-5.6, 13.0 - 1.6], [-1.0, 12.5], [6.6, -5.6]] as const) pot(b, 0.26, [x, 0, z]);
    patch(b, [-4.6, -1.8, 12.2, 14], 0.04, tint(P.mudBrickPale, 0.02));
    for (const [x, z] of [[-11.8, -8.8], [-7.2, -8.9], [-1.6, -8.8], [11.8, -8.9], [-9.8, -12.6], [1.6, -12.6], [9.6, -12.5]] as const) reeds(b, x, z, 8);
  },
};
