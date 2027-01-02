import { P, milestone, mix, oliveTree, tint, waterJars, type Builder, type BuildingDef } from '@ah/kit';
import { Q, SHADE, bars, benches, boxes, cart, horses, people, quad, range, soup, wall, type Bx, type V } from './shared';

/*
 * 24 x 18 m: four ranges round a yard, x -12 to 12, z -12 to 6. The road passes in front, beyond the paved verge.
 * Opened, the roofs of the back range, the bath and the right-hand side come off, and
 * the outer walls at the right are cut down.
 */
const X = 12, ZB = -12, ZF = 6, IN = 7, YB = -6.6, YF = 1.6, T = 0.5;
const H = 3.6, HS = 2.9;
/** The height the near walls are cut down to when the building is opened. */
const LOW = 1.3;
const plaster = P.stucco, stone = P.porosStone, tile = P.romanTile, wood = P.oak;

function stable(b: Builder, s: 1 | -1, open: boolean): void {
  // the outer wall has only slits; the yard side stands open between posts
  const xo = s * (X - T / 2), L = YF - YB;
  const slits = range(3, 1.5, L - 1.5).map((u) => ({ u, y: 1.9, w: 0.3, h: 0.55, fill: SHADE }));
  if (s > 0) wall(b, [xo, YF], [xo, YB], 0, open ? LOW : HS, T, plaster, open ? [] : slits);
  else wall(b, [xo, YB], [xo, YF], 0, HS, T, plaster, slits);
  const zs = range(6, YB + 0.12, YF - 0.12);
  boxes(b, zs.map((z): Bx => [s * IN, 0, z, 0.24, HS - 0.22, 0.24]), wood);
  boxes(b, [[s * IN, HS - 0.24, (YB + YF) / 2, 0.28, 0.26, L]], wood, { under: true });
  // stalls: a partition at every post, a manger along the wall
  boxes(b, zs.slice(1, -1).map((z): Bx => [s * (IN + 2.7), 0.3, z, 3, 0.9, 0.08]), tint(wood, 0.08), { under: true });
  boxes(b, [[s * (X - 0.85), 0.5, (YB + YF) / 2, 0.6, 0.4, L - 0.3], [s * (X - 0.85), 0, (YB + YF) / 2, 0.4, 0.5, L - 0.3]], tint(stone, -0.05));
  boxes(b, [[s * (X - 0.85), 0.9, (YB + YF) / 2, 0.44, 0.03, L - 0.5]], P.thatch);
  b.box(X - IN - 0.6, 0.05, L, mix(P.earth, P.thatch, 0.35), { at: [s * (IN + 2.2), 0, (YB + YF) / 2], ...Q });
  const mids = zs.slice(0, -1).map((z, i) => (z + zs[i + 1]) / 2), coats = [0x6b4a32, 0x8a6a48, 0x4a3a30, 0x9a8568, 0x5c4030];
  horses(b, mids.map((z, i) => [s * (IN + 2.2), z, (s * Math.PI) / 2, coats[(i + (s > 0 ? 0 : 2)) % 5]] as const).filter((_, i) => (s > 0 ? i !== 3 : i !== 1 && i !== 4)), 0.05);
  if (!(open && s > 0)) b.tileRoof(X - IN, L, 1.25, tile, { at: [s * (X + IN) / 2, HS, (YB + YF) / 2], ridge: 'z', detail: 'low', overhang: 0.3, wall: false });
}

export const postingStation: BuildingDef = {
  id: 'posting-station',
  name: 'Posting station',
  style: 'Roman provincial roadside building',
  date: 'about AD 125',
  summary:
    'The Roman state post moved messengers and officials along the main roads. They changed animals at one kind of stop, later called a mutatio, and could sleep at another, a mansio. ' +
    'The towns nearby had to supply it, and its stations were built little by little until the 200s or 300s. A traveller needed the right rank or a written warrant, paid a fixed rate for animals and lodged free; others found an ordinary inn. ' +
    'Here four ranges of rooms close a yard with a single gate, which would have kept the horses safe at night. ' +
    'A Roman road map, known from a medieval copy, names Cleonae, Mycenae and Argos as stops on the way south from Corinth. No such station has been identified by excavation in this district, and the building is assumed from other provinces.',
  materials: ['plastered mud brick on a stone footing', 'poros limestone', 'fired roof tiles', 'timber', 'Roman concrete (bath vault)', 'limestone paving'],
  modelledOn: 'No single building. Rooms round a yard, with a bath house, were excavated at Chelmsford and Wall in Britain, and a bath at Ad Quintum in Albania. Stables are harder to prove: at Wall they are only probable. The size, 24 by 18 m, the arrangement and the round date of AD 125 are assumed',
  lookFor: [
    { label: 'Stalls', note: 'Open sheds down both sides of the yard, with a stone manger along the wall. Procopius, writing in the 500s, says that each station of the old post had forty horses standing ready. This model has stalls for ten.', at: [9.4, 1.5, -3.2] },
    { label: 'Milestone', note: 'A round stone post beside the road gave the distance and the name of the emperor who had the road built or mended.', at: [4.6, 1.6, 7.4] },
    { label: 'Gate', note: 'One gate, wide enough for a cart. An office is placed beside it here, so that the man in charge could see who came and went.', at: [0, 2.8, 6.1] },
    { label: 'Small bath', note: 'A vaulted room with a hot tub in a rounded recess. The floor stands on short brick piers, and hot air from a furnace passes under it.', at: [12.2, 2.6, -9.3] },
    { label: 'Paved verge', note: 'Carts and pack mules could pull off the road here without sinking into mud.', at: [-7, 0.15, 7.6] },
  ],
  influences: ['roman-colony'],
  build(b) {
    const open = b.cutaway;
    // ---- ground: the paved verge, the yard, the drain down its middle
    b.box(32, 0.05, 4.2, mix(P.earth, P.wadiGravel, 0.5), { at: [0, 0, 8.1], ...Q });
    const slabs: number[][] = [[], [], []];
    for (let i = 0; i < 22; i++) for (let j = 0; j < 3; j++) {
      const x = -15.4 + i * 1.4 + (j % 2) * 0.35, z = 6.35 + j * 1.18, w = 1.24 + b.range(-0.06, 0.06);
      quad(slabs[(i * 5 + j * 2) % 3], [x, 0.1, z], [x, 0.1, z + 1.08], [x + w, 0.1, z + 1.08], [x + w, 0.1, z]);
    }
    slabs.forEach((s, i) => soup(b, s, tint(P.fieldStone, [-0.05, 0.02, 0.07][i])));
    b.box(IN * 2, 0.06, YF - YB, tint(P.wadiGravel, -0.04), { at: [0, 0, (YB + YF) / 2], ...Q });

    // ---- footing of poros blocks round the outside, 0.6 m high
    boxes(b, [[-(X + 1.7) / 2, 0, ZF - T / 2, X - 1.7, 0.6, T + 0.12], [(X + 1.7) / 2, 0, ZF - T / 2, X - 1.7, 0.6, T + 0.12], [0, 0, ZB + T / 2, X * 2 + 0.12, 0.6, T + 0.12], [-X + T / 2, 0, (ZB + ZF) / 2, T + 0.12, 0.6, ZF - ZB], [X - T / 2, 0, (ZB + ZF) / 2, T + 0.12, 0.6, ZF - ZB]], stone);

    // ---- the front range: office at the right of the gate, forge and store at the left
    const slit = (u: number) => ({ u, y: 2, w: 0.5, h: 0.7, fill: SHADE });
    wall(b, [-X, ZF - T / 2], [-3, ZF - T / 2], 0, H, T, plaster, [slit(2.4), slit(6.4)]);
    wall(b, [3, ZF - T / 2], [X, ZF - T / 2], 0, open ? LOW : H, T, plaster, open ? [] : [slit(2.6), slit(6.6)]);
    wall(b, [-IN, YF + T / 2], [-3, YF + T / 2], 0, H, T * 0.8, plaster, [{ u: 2, w: 1.1, h: 2.1 }]);
    wall(b, [3, YF + T / 2], [IN, YF + T / 2], 0, H, T * 0.8, plaster, [{ u: 2, w: 1.1, h: 2.1 }]);
    for (const s of [1, -1]) {
      const h = open && s > 0 ? LOW : H;
      wall(b, [s * (X - T / 2), ZF], [s * (X - T / 2), YF], 0, h, T, plaster);
      wall(b, [s * IN, YF + T / 2], [s * X, YF + T / 2], 0, h, T * 0.8, plaster);
      if (!(open && s > 0)) b.tileRoof(X - 3, ZF - YF, 1.35, tile, { at: [s * (X + 3) / 2, H, (ZF + YF) / 2], detail: 'low', overhang: 0.35, wall: plaster });
    }
    // the gate: a passage through a taller block, with a round arch at each end
    const GH = 4.7;
    b.box(5, 0.07, ZF - YF + 0.6, tint(P.fieldStone, -0.02), { at: [0, 0, (ZF + YF) / 2], ...Q });
    wall(b, [-3, ZF + 0.05], [3, ZF + 0.05], 0, GH, 0.7, plaster, [{ u: 3, w: 2.9, h: 3.5, round: true, frame: stone }]);
    wall(b, [-3, YF + 0.1], [3, YF + 0.1], 0, GH, 0.6, plaster, [{ u: 3, w: 2.9, h: 3.5, round: true }]);
    for (const s of [1, -1]) wall(b, [s * 2.75, ZF - 0.2], [s * 2.75, YF + 0.3], 0, GH, 0.5, plaster);
    for (const s of [1, -1]) b.box(1.4, 2.6, 0.1, P.oakDark, { at: [s * 2.02, 0.05, ZF - 1.05], rotY: s * 1.35, ...Q });
    b.tileRoof(6, ZF - YF + 0.7, 1.35, tile, { at: [0, GH, (ZF + YF) / 2 + 0.07], ridge: 'z', detail: 'low', overhang: 0.35, wall: plaster });
    b.extrude([[-1.7, 0], [1.7, 0], [1.7, 0.5], [-1.7, 0.5]], 0.08, stone, { at: [0, 3.98, ZF + 0.44], ...Q });
    // the office: a table, a chest and shelves for the registers
    b.loose(() => {
      boxes(b, [[6.4, 0.78, 4.1, 1.7, 0.08, 0.8], [5.7, 0, 4.1, 0.1, 0.78, 0.6], [7.1, 0, 4.1, 0.1, 0.78, 0.6], [10.6, 0, 4.9, 1.2, 0.7, 0.6], [11.2, 1.5, 3.4, 0.4, 0.06, 1.8], [11.2, 2, 3.4, 0.4, 0.06, 1.8]], wood, { under: true });
      boxes(b, range(6, 2.7, 4.1).map((z): Bx => [11.2, 1.56, z, 0.26, 0.24, 0.14]), P.cream);
    });
    b.box(8.4, 0.06, 3.4, tint(P.earth, 0.08), { at: [7.4, 0, 3.8], ...Q });

    stable(b, 1, open);
    stable(b, -1, open);

    // ---- the back range: dining room and bedrooms opening on the yard, the bath at the right
    const BX = 5, B = tint(plaster, -0.02), HB = 3.9;
    wall(b, [BX, ZB + T / 2], [-X, ZB + T / 2], 0, HB, T, plaster, range(4, 2.4, 14.6).map((u) => ({ u, y: 2.1, w: 0.6, h: 0.7, fill: SHADE })));
    wall(b, [-X + T / 2, ZB], [-X + T / 2, YB], 0, HB, T, plaster, [{ u: 2.7, y: 2.1, w: 0.6, h: 0.7, fill: SHADE }]);
    wall(b, [-X, YB - T / 2], [BX, YB - T / 2], 0, HB, T, plaster, [{ u: 6.6, w: 1.1, h: 2.2 }, { u: 8.8, y: 1.3, w: 0.8, h: 1, fill: P.oakDark }, { u: 11.2, w: 1.5, h: 2.4 }, { u: 14.8, w: 1.1, h: 2.2 }]);
    for (const x of [-7.4, -4, 1.4]) wall(b, [x, ZB + T], [x, YB - T], 0, HB - 0.3, 0.3, B);
    b.box(X + BX - 0.6, 0.06, YB - ZB - 0.8, tint(P.brickRed, 0.12), { at: [(BX - X) / 2, 0, (ZB + YB) / 2], ...Q });
    // couches round three sides of the dining room, beds in the others
    boxes(b, [[-1.3, 0.06, -11, 4.6, 0.55, 0.9], [-3.3, 0.06, -9.6, 0.9, 0.55, 1.8], [0.7, 0.06, -9.6, 0.9, 0.55, 1.8]], tint(plaster, -0.05));
    b.loose(() => {
      boxes(b, [[-1.3, 0.61, -11, 4.4, 0.12, 0.75], [-3.3, 0.61, -9.6, 0.75, 0.12, 1.7], [0.7, 0.61, -9.6, 0.75, 0.12, 1.7], [-6.7, 0.45, -10.3, 0.85, 0.16, 1.9], [-4.8, 0.45, -10.3, 0.85, 0.16, 1.9], [2.3, 0.45, -10.3, 0.85, 0.16, 1.9], [4.1, 0.45, -10.3, 0.85, 0.16, 1.9]], P.frescoRed);
      boxes(b, [[-6.7, 0.06, -10.3, 0.95, 0.4, 2], [-4.8, 0.06, -10.3, 0.95, 0.4, 2], [2.3, 0.06, -10.3, 0.95, 0.4, 2], [4.1, 0.06, -10.3, 0.95, 0.4, 2]], wood);
    });
    b.loose(() => { b.cyl(0.5, 0.7, wood, { at: [-1.3, 0.06, -9.5], segs: 10, ...Q }); });
    // the kitchen at the left end, with a raised hearth
    boxes(b, [[-10.4, 0.06, -11, 2.2, 0.8, 0.9]], P.brickRed);
    b.box(1.2, 0.08, 0.5, 0x3a322c, { at: [-10.4, 0.86, -11], ...Q });
    waterJars(b, [-8.4, 0.06, -10.9], 0);
    if (!open) b.tileRoof(X + BX, YB - ZB, 1.6, tile, { at: [(BX - X) / 2, HB, (ZB + YB) / 2], detail: 'low', overhang: 0.35, wall: plaster });
    // a lean-to roof on posts along the front of the rooms
    const o: number[] = [], z1 = YB + 1.7, ya = 3.1, yb = 2.55;
    quad(o, [-IN + 0.1, ya, YB], [-IN + 0.1, yb, z1], [IN - 0.1, yb, z1], [IN - 0.1, ya, YB]);
    quad(o, [-IN + 0.1, ya - 0.12, YB], [IN - 0.1, ya - 0.12, YB], [IN - 0.1, yb - 0.12, z1], [-IN + 0.1, yb - 0.12, z1]);
    quad(o, [-IN + 0.1, yb - 0.12, z1], [IN - 0.1, yb - 0.12, z1], [IN - 0.1, yb, z1], [-IN + 0.1, yb, z1]);
    soup(b, o, tile);
    bars(b, range(16, -IN + 0.4, IN - 0.4).map((x): [V, V] => [[x, ya + 0.02, YB], [x, yb + 0.02, z1]]), 0.07, tint(tile, 0.06));
    boxes(b, range(5, -IN + 0.7, IN - 0.7).map((x): Bx => [x, 0, z1 - 0.25, 0.2, yb - 0.1, 0.2]), wood);

    // ---- the bath: a hot room under a vault, with a tub in a rounded recess at the end
    const bz = (ZB + YB) / 2, bd = YB - ZB, HV = 2.7;
    wall(b, [X, ZB + T / 2], [BX, ZB + T / 2], 0, HV, T, plaster, [{ u: 3.4, w: 0.9, h: 0.8, fill: 0x2a1c16 }]);
    wall(b, [BX, YB - T / 2], [X, YB - T / 2], 0, HV, T, plaster, [{ u: 1.2, w: 0.95, h: 2.05 }], false);
    b.collider(X - BX, T, { at: [(X + BX) / 2, 0, YB - T / 2] });
    wall(b, [BX - 0.01, ZB], [BX - 0.01, YB], 0, HB, T, plaster);
    const half = (y: number): [number, number][] => range(9, Math.PI, 0).map((a) => [Math.cos(a) * bd / 2, y + Math.sin(a) * bd * 0.27]);
    b.extrude([[-bd / 2, 0], [-1.6, 0], [-1.6, 1.3], ...range(7, Math.PI, 0).map((a): [number, number] => [Math.cos(a) * 1.6, 1.3 + Math.sin(a) * 1.5]), [1.6, 1.3], [1.6, 0], [bd / 2, 0], [bd / 2, HV], ...half(HV).slice(1, -1).reverse(), [-bd / 2, HV]], T, plaster, { at: [X - T / 2, 0, bz], rotY: Math.PI / 2, ...Q });
    b.collider(T, bd, { at: [X - T / 2, 0, bz] });
    b.lathe([[1.85, 0], [1.85, 1.9], ...(open ? [[1.55, 1.9], [1.55, 0.3]] : [[1.75, 2.3], [1.2, 3.05], [0, 3.4]]) as [number, number][]], plaster, { at: [X - 0.05, 0, bz], start: 0, sweep: Math.PI, segs: 10, ...Q });
    b.collider(1.8, 3.4, { at: [X + 0.9, 0, bz] });
    // the raised floor; opened, a corner is taken up to show the piers
    const fy = 0.75;
    boxes(b, [[8.1, fy - 0.12, bz, 5.6, 0.12, bd - 1.1], [11.1, fy - 0.12, bz + 1.2, 0.5, 0.12, bd - 3.4]], tint(P.marble, -0.04), { under: true });
    boxes(b, [5.8, 6.9, 8, 9.1, 10.2, 11.1].flatMap((x) => [bz - 1.7, bz, bz + 1.7].map((z): Bx => [x, 0.05, z, 0.3, 0.58, 0.3])), P.brickRed);
    b.lathe([[1.5, 0.05], [1.5, 1.25], [1.1, 1.25], [1.1, 1.15], [0, 1.15]], tint(P.marble, 0.02), { at: [X, 0, bz], start: 0, sweep: Math.PI, segs: 10, ...Q });
    b.lathe([[1.12, 1.17], [0, 1.17]], P.water, { at: [X + 0.02, 0, bz], start: 0, sweep: Math.PI, segs: 10, ...Q });
    boxes(b, [[7.2, fy, -11, 3.4, 0.42, 0.5]], P.marble);
    if (!open) b.vault(bd, X - BX, tint(plaster, -0.03), { at: [(X + BX) / 2, HV, bz], axis: 'x', squash: 0.54, segs: 10, ...Q });

    // ---- the yard: a cart being loaded, a trough, men and spare horses
    cart(b, [-3.2, 0.06, -1.2], 0.5, wood);
    boxes(b, [[4.4, 0.06, -3.4, 0.7, 0.55, 2.2]], stone);
    boxes(b, [[4.4, 0.62, -3.4, 0.46, 0.02, 1.9]], P.water);
    horses(b, [[2.6, -3, Math.PI / 2, 0x6b4a32], [6.6, 8.6, -Math.PI / 2, 0x4a3a30]], 0.08);
    people(b, [[1.8, 0.06, -1.9], [-1.4, 0.06, -0.6], [8, 0.1, 7.6], [-5.6, 0.1, 7.4], [6.4, 0.06, 5]], [P.linenSail, P.frescoRed, P.frescoOchre, P.earth, P.stucco]);
    benches(b, [[-7.4, 0.1, 6.75], [8.6, 0.1, 6.75]], stone, 2);
    milestone(b, [4.6, 0, 8], { h: 1.9, color: P.citadelStone });
    b.collider(0.6, 0.6, { at: [4.6, 0, 8] });
    // firewood by the furnace, hay behind, olive trees
    b.loose(() => { boxes(b, range(5, 9.6, 12.8).flatMap((x, i): Bx[] => [[x, 0, -12.9, 0.7, 0.3 + (i % 2) * 0.12, 1.1], [x, 0.3, -12.9, 0.6, 0.3, 0.9]]), P.bark); });
    b.loose(() => { b.lathe([[1.5, 0], [1.6, 0.9], [1.1, 2], [0, 2.8]], P.thatchOld, { at: [-14.6, 0, -9.4], segs: 9, ...Q }); });
    for (const [x, z, h] of [[-17.5, -4, 4.6], [-16.6, 3.2, 3.8], [17.6, -3.4, 4.8], [16.8, 3.6, 4]] as const) oliveTree(b, h, [x, 0, z], { seed: Math.round(x * 3 + 90) });
    b.light([0, 0.1, 6.9], 4, 0xffb060);
  },
};
