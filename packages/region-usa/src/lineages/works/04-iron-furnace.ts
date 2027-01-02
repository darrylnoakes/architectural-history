import { P, tint, type BuildingDef, type Builder } from '@ah/kit';
import { BANK, WATER, archWindow, boat, heap, lin, millRace, pipe, rise, riverWall, waterwheel } from './shared';

/** A tapering square stack: a frustum `base` wide at the bottom and `top` wide at the top, `h` high. */
function frustum(b: Builder, base: number, top: number, h: number, color: number, at: [number, number, number]) {
  b.cyl((base / 2) * Math.SQRT2, h, color, { at, rTop: (top / 2) * Math.SQRT2, segs: 4, rotY: Math.PI / 4 });
}

/** Pigs of iron stacked crosswise in a square pile. */
function pigPile(b: Builder, x: number, z: number, layers: number) {
  for (let j = 0; j < layers; j++) {
    for (let i = 0; i < 4; i++) {
      const o = (i - 1.5) * 0.3;
      if (j % 2 === 0) b.box(1.0, 0.12, 0.14, P.castIron, { at: [x, j * 0.13, z + o], jitter: false });
      else b.box(0.14, 0.12, 1.0, tint(P.castIron, 0.05), { at: [x + o, j * 0.13, z], jitter: false });
    }
  }
}

export const ironFurnace: BuildingDef = {
  id: 'iron-furnace',
  name: 'Anthracite iron furnace',
  style: 'Early industrial',
  date: 'c. 1840',
  summary:
    'For a century American iron had been smelted with charcoal in furnaces deep in the woods. Anthracite, the hard coal that had been coming down the canal since 1829, would not burn well in a cold blast, until in 1837, at George Crane’s Yniscedwyn works in Wales, the ironmaster David Thomas showed that it would if the air blown into the furnace was first heated. ' +
    'Brought over by the Lehigh Crane Iron Company, he blew in the first successful furnace of the kind in the valley at Catasauqua in July 1840, and within twenty years the river was lined with them. ' +
    'The stack is a tapering tower of limestone, filled from the top with layers of coal, ore and limestone wheeled across a bridge; air from blowing cylinders worked by a waterwheel is heated in a coal-fired oven and forced in at the foot. ' +
    'Twice a day the furnace is tapped and the iron runs out across a bed of sand into moulds that branch from a main channel like piglets from a sow, which is why it is called pig iron.',
  materials: ['limestone', 'firebrick', 'cast and wrought iron', 'oak frame', 'cedar shingles', 'sand'],
  modelledOn:
    'Furnace No. 1 of the Lehigh Crane Iron Company, Catasauqua (David Thomas, blown in July 1840): a limestone stack about 14 m (45 ft) high with a short chimney on top, blown by a waterwheel and heated by coal-fired ovens. The casting house, bridge and yard follow Lock Ridge Furnace, Alburtis (1868), whose casting house and furnace base survive, and other furnaces of the valley; the details are generic',
  lookFor: [
    { label: 'Stone stack', note: 'A tapering tower of limestone lined with firebrick, about 14 m high, with a short chimney, the tunnel head, on top.', at: [-4.5, 9.0, 0.0] },
    { label: 'Casting arch and pig beds', note: 'Iron tapped from the arch at the foot runs into channels pressed in sand: a main channel, the sow, and side moulds, the pigs.', at: [0.0, 3.0, 6.0] },
    { label: 'Charging bridge', note: 'Barrows of coal, ore and limestone came up the hoist tower and were wheeled across the bridge to be tipped into the top.', at: [-6.5, 14.6, -5.0] },
    { label: 'Hot-blast oven', note: 'The air for the furnace passes through iron pipes in this coal-fired oven: the hot blast that made anthracite iron possible.', at: [-9.2, 3.2, 4.7] },
    { label: 'Blowing house and wheel', note: 'A waterwheel in the race works the great blowing cylinders that drive air into the furnace.', at: [10.0, 4.6, -14.4] },
  ],
  influences: ['anthracite-iron', 'coal-canal'],
  build(b) {
    const lime = b.pick([P.limestone, tint(P.limestone, -0.05), P.fieldstone]);
    const brick = P.brickRed;
    const shingle = P.cedarShake;
    const coal = 0x2a2a2c;
    const ore = 0x7a4a32;
    const flux = 0xcac6ba;

    b.box(40, 0.04, 26, tint(P.earth, -0.06), { at: [0, 0, 0], jitter: false });
    riverWall(b, -20, 3, tint(lime, -0.08), { coping: lime, top: 0.25 });
    const rc = millRace(b, 3, 20, { stone: lime });

    // ---- the stack: a frustum of limestone with arches at its foot and a short chimney on top
    const fx = 0.0;
    const fz = -5.0;
    const base = 11.0;
    const top = 7.4;
    const H = 13.7;
    b.box(base + 0.6, 0.6, base + 0.6, tint(lime, -0.06), { at: [fx, 0, fz] });
    frustum(b, base, top, H - 0.6, lime, [fx, 0.6, fz]);
    // iron binders round the stack
    for (const y of [3.4, 7.0, 10.4]) {
      const wy = base - ((base - top) * (y - 0.6)) / (H - 0.6);
      b.box(wy + 0.08, 0.14, wy + 0.08, P.iron, { at: [fx, y, fz], jitter: false });
    }
    // the casting arch (front) and the tuyere arches (sides and back): deep recesses with brick heads
    const arch = (facing: '+z' | '-z' | '+x' | '-x', w: number, h: number) => {
      const off = base / 2 - 0.25;
      const at: [number, number, number] =
        facing === '+z' ? [fx, 0.6, fz + off] : facing === '-z' ? [fx, 0.6, fz - off] : facing === '+x' ? [fx + off, 0.6, fz] : [fx - off, 0.6, fz];
      b.panel(w + 0.7, h + 0.4, brick, { at, facing, shape: 'round', depth: 0.4 });
      b.panel(w, h, P.timberBlack, { at: [at[0], at[1], at[2]], facing, shape: 'round', depth: 0.45 });
    };
    arch('+z', 3.6, 5.2);
    arch('-x', 2.6, 4.0);
    arch('+x', 2.6, 4.0);
    arch('-z', 2.6, 4.0);
    // the tuyeres: iron pipes entering at the back of each side arch
    for (const sx of [-1, 1]) pipe(b, [fx + sx * (base / 2 + 0.8), 2.2, fz], [fx + sx * (base / 2 - 0.4), 1.8, fz], 0.18, P.castIron, 6);
    // the tunnel head: a platform round the top, and the short chimney with its charging door
    b.box(top + 1.4, 0.2, top + 1.4, P.oak, { at: [fx, H, fz] });
    for (const [x, z] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) b.box(0.12, 1.0, 0.12, P.oak, { at: [fx + x * (top / 2 + 0.6), H + 0.2, fz + z * (top / 2 + 0.6)] });
    for (const s of [-1, 1]) {
      b.box(top + 1.4, 0.08, 0.08, P.oak, { at: [fx, H + 1.15, fz + s * (top / 2 + 0.6)], jitter: false });
      b.box(0.08, 0.08, top + 1.4, P.oak, { at: [fx + s * (top / 2 + 0.6), H + 1.15, fz], jitter: false });
    }
    b.cyl(2.2, 3.7, brick, { at: [fx, H + 0.2, fz], rTop: 1.8, segs: 10 });
    b.panel(1.2, 1.6, P.timberBlack, { at: [fx - 2.05, H + 0.25, fz], facing: '-x' });
    b.cyl(1.9, 0.2, P.iron, { at: [fx, H + 3.9, fz], segs: 10 });

    // ---- the charging bridge and the hoist tower beside the stack
    const hx = -11.0;
    b.box(3.6, H + 1.4, 3.6, tint(P.oak, 0.05), { at: [hx, 0, fz] });
    for (const [x, z] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) b.box(0.3, H + 1.6, 0.3, P.oakDark, { at: [hx + x * 1.8, 0, fz + z * 1.8] });
    b.frame(3.6, H + 1.4, P.oakDark, { at: [hx, 0, fz + 1.8], facing: '+z', studs: 1, rails: 4, brace: 'corner' });
    b.frame(3.6, H + 1.4, P.oakDark, { at: [hx - 1.8, 0, fz], facing: '-x', studs: 1, rails: 4, brace: 'corner' });
    b.gable(4.2, 4.2, 1.6, shingle, { at: [hx, H + 1.4, fz], overhang: 0.3, wall: tint(P.oak, 0.05) });
    b.panel(1.4, 2.2, P.oakDark, { at: [hx, 0, fz + 1.85], facing: '+z' });
    const bx0 = hx + 1.8;
    const bx1 = fx - top / 2 - 0.7;
    b.box(bx1 - bx0, 0.3, 2.4, P.oak, { at: [(bx0 + bx1) / 2, H - 0.1, fz] });
    for (const s of [-1, 1]) {
      b.box(bx1 - bx0, 0.1, 0.1, P.oak, { at: [(bx0 + bx1) / 2, H + 1.0, fz + s * 1.15], jitter: false });
      for (const x of lin(4, bx0, bx1)) b.box(0.1, 1.0, 0.1, P.oak, { at: [x, H + 0.2, fz + s * 1.15], jitter: false });
      b.beam([bx0, H - 3.5, fz + s * 1.0], [(bx0 + bx1) / 2, H - 0.1, fz + s * 1.0], 0.2, 0.2, P.oakDark);
    }
    // a barrow on the bridge
    b.loose(() => {
      b.box(0.7, 0.4, 1.0, P.oak, { at: [(bx0 + bx1) / 2 + 0.5, H + 0.2, fz + 0.3] });
      b.box(0.6, 0.15, 0.9, ore, { at: [(bx0 + bx1) / 2 + 0.5, H + 0.6, fz + 0.3] });
    });

    // ---- the casting house: an open timber shed against the casting arch, the pig beds in its sand floor
    const cz0 = fz + base / 2;
    const CD = 9.0;
    const CW = 12.0;
    const cz = cz0 + CD / 2;
    const cH = 4.4;
    b.box(CW, 0.25, CD, P.sand, { at: [fx, 0, cz] });
    for (const x of lin(4, fx - CW / 2 + 0.15, fx + CW / 2 - 0.15)) for (const z of lin(3, cz0 + 0.3, cz0 + CD - 0.15)) b.box(0.3, cH, 0.3, P.oak, { at: [x, 0, z] });
    for (const s of [-1, 1]) b.box(0.3, 0.3, CD, P.oak, { at: [fx + s * (CW / 2 - 0.15), cH - 0.3, cz] });
    b.box(CW, 1.4, 0.15, tint(P.oak, 0.08), { at: [fx, cH - 1.4, cz0 + CD - 0.1] });
    // the sow and the pigs: a main channel from the arch, side moulds branching off it
    b.box(0.35, 0.06, CD - 1.2, 0x4a4644, { at: [fx, 0.25, cz + 0.3], jitter: false });
    for (const z of lin(9, cz0 + 1.2, cz0 + CD - 0.8)) b.sym((s) => b.box(2.4, 0.05, 0.22, z < cz0 + 4 ? 0xb84a28 : 0x4a4644, { at: [fx + s * 1.5, 0.25, z], jitter: false }));
    if (!b.cutaway) {
      b.gable(CW, CD, rise(CW, 35), shingle, { at: [fx, cH, cz], ridge: 'z', overhang: 0.4, wall: tint(P.oak, 0.08) });
      b.box(1.8, 1.0, CD - 1.5, tint(P.oak, 0.05), { at: [fx, cH + rise(CW, 35) - 0.3, cz] });
      b.gable(2.4, CD - 1.2, 0.6, shingle, { at: [fx, cH + rise(CW, 35) + 0.7, cz], ridge: 'z', overhang: 0.1 });
    } else {
      for (const s of [-1, 1]) b.box(0.25, 0.25, CD, P.oak, { at: [fx + s * 2.2, cH + 1.0, cz] });
    }

    // ---- the hot-blast oven: a brick oven over iron pipes, its chimney, and the hot-blast pipe to the tuyere
    const ox = -9.2;
    const oz = 3.0;
    b.box(4.4, 2.2, 3.0, brick, { at: [ox, 0, oz] });
    b.vault(3.0, 4.4, brick, { at: [ox, 2.2, oz], axis: 'x', squash: 0.5, segs: 8 });
    for (const x of [ox - 1.0, ox + 1.0]) b.panel(0.7, 0.8, P.timberBlack, { at: [x, 0.4, oz + 1.5], facing: '+z', shape: 'round' });
    b.box(1.3, 12.0, 1.3, brick, { at: [ox - 2.6, 0, oz - 0.4] });
    b.box(1.6, 0.3, 1.6, tint(brick, -0.1), { at: [ox - 2.6, 12.0, oz - 0.4] });
    pipe(b, [ox + 1.6, 1.6, oz - 1.2], [fx - base / 2 - 0.8, 2.2, fz + 0.3], 0.3, P.castIron, 8);
    // the cold blast main from the blowing house, behind the stack, to the oven
    pipe(b, [6.0, 2.4, -11.2], [-7.5, 2.4, -11.2], 0.35, P.castIron, 8);
    pipe(b, [-7.5, 2.4, -11.2], [ox, 1.8, oz - 1.5], 0.35, P.castIron, 8);

    // ---- the blowing house: stone, two storeys, its breast wheel in the race behind
    const bxx = 10.5;
    const bz = -9.3;
    const BW = 8.0;
    const BD = 6.6;
    const bH = 6.2;
    b.box(BW, bH, BD, lime, { at: [bxx, 0, bz] });
    b.gable(BW, BD, rise(BD, 40), shingle, { at: [bxx, bH, bz], overhang: 0.35, wall: lime });
    b.panel(1.6, 2.4, P.oakDark, { at: [bxx - 1.6, 0, bz + BD / 2], facing: '+z' });
    for (const x of [bxx + 1.8]) archWindow(b, 1.0, 1.5, [x, 1.0, bz + BD / 2], '+z', { arch: brick, bars: [2, 3] });
    for (const x of [bxx - 1.8, bxx + 1.8]) archWindow(b, 1.0, 1.3, [x, 3.8, bz + BD / 2], '+z', { arch: brick, bars: [2, 3] });
    for (const sx of [-1, 1]) archWindow(b, 1.0, 1.4, [bxx + sx * (BW / 2), 3.6, bz], sx > 0 ? '+x' : '-x', { arch: brick, bars: [2, 3] });
    waterwheel(b, { at: [bxx, WATER + 3.0, rc], r: 3.4, width: 1.6, kind: 'breast', paddles: 18, spokes: 8, spin: b.rand(), axle: 3.0, axleDir: 1 });

    // ---- the yard: heaps of coal, ore and limestone by the hoist, pig iron stacked for the boats
    heap(b, [-16.8, 0, -7.0], 3.0, 2.4, coal);
    heap(b, [-16.4, 0, -0.4], 2.8, 2.1, ore);
    heap(b, [-16.8, 0, 5.4], 2.4, 1.7, flux);
    heap(b, [-13.6, 0, 9.0], 2.0, 1.2, tint(ore, 0.06));
    b.loose(() => {
      for (const [x, z] of [
        [9.0, 3.0],
        [10.6, 3.0],
        [12.2, 3.0],
        [9.0, 5.0],
        [10.6, 5.0],
      ]) pigPile(b, x, z, 5);
    });
    // a wagon for the pigs
    b.loose(() => {
      b.group({ at: [14.6, 0, 7.6], rotY: -0.3 }, () => {
        b.box(1.7, 0.25, 3.6, P.oak, { at: [0, 0.85, 0] });
        b.sym((s) => b.box(0.08, 0.45, 3.6, P.oak, { at: [s * 0.82, 1.1, 0] }));
        b.sym((s) => b.log(0.6, 0.1, P.oakDark, { at: [s * 0.95, 0, 1.1], axis: 'x', segs: 10 }));
        b.sym((s) => b.log(0.6, 0.1, P.oakDark, { at: [s * 0.95, 0, -1.1], axis: 'x', segs: 10 }));
        b.box(1.2, 0.3, 2.0, P.castIron, { at: [0, 1.1, 0] });
      });
    });

    // ---- a canal boat of coal moored at the quay, a plank to the bank
    boat(b, [-8.0, 0, BANK - 2.4], 22, 3.2, tint(P.oak, 0.02), 0, coal, true);
    b.box(1.0, 0.08, 2.6, P.oak, { at: [-6.0, 0.25, BANK - 0.9], rot: [0.12, 0, 0] });

    b.collider(base + 0.6, base + 0.6, { at: [fx, 0, fz] });
    b.collider(3.6, 3.6, { at: [hx, 0, fz] });
    b.collider(BW, BD, { at: [bxx, 0, bz] });
    b.collider(4.4, 3.0, { at: [ox, 0, oz] });
  },
};
