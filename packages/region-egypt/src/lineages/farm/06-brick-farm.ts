import { P, buffalo, cow, mix, satelliteDish, tint, tukTuk, type BuildingDef } from '@ah/kit';
import { flats, maybe, oneOf, trait, washing, type Rect } from '../home/shared';
import { E, Q, SHADE, Soup, canePile, crop, heap, land, pigeonTowers, plan, tractor } from './shared';

/** From 2005: the family builds up, because the field cannot grow. */
export const brickFarm: BuildingDef = {
  id: 'brick-farm',
  name: 'Four storeys on the family field',
  style: 'Contemporary self-built',
  date: 'c. 2005',
  summary:
    'Three brothers share one narrow house on their father’s field: a concrete frame filled with red brick, a floor for each and one to spare. Only the first is plastered. The others wait for a wedding or for money sent from the Gulf, and the steel stands ready on the roof. ' +
    'The house goes up because the land cannot spread, and it can stand here at all because the flood has not come since 1964. Building on farmland has been forbidden by law since 1983, with a few exceptions, and much has been built all the same, above all in the months after January 2011. ' +
    'Cane still goes to the factory every winter, on a trailer now. The old pigeon tower has been left in the yard.',
  materials: ['reinforced concrete frame', 'hollow red brick', 'cement blocks', 'plastic pipe', 'mud brick in the old tower'],
  lookFor: [
    { label: 'Unfinished floors', note: 'Bare brick, openings without windows, and bars left standing for a storey that may come.', at: [-8.9, 9.0, -0.8] },
    { label: 'Pigeon loft', note: 'Planks and wire on the roof: the same birds, a floor nearer the sky.', at: [-10.8, 15.0, -8.4] },
    { label: 'Mud pigeon tower', note: 'Nobody builds these here now, and once the plaster is not renewed every few years they fall.', at: [0.8, 7.6, -11.6] },
    { label: 'Drip hoses', note: 'Black pipes with small holes, fed by an electric pump, give water to each plant and not to the whole bed.', at: [-2, 0.6, 9.6] },
    { label: 'Cane trailer', note: 'Loaded higher than its sides, pulled by the farm’s own tractor to the weighbridge.', at: [5.0, 2.6, 4.0] },
  ],
  modelledOn: 'Generic: such houses stand along every road between Qena and Nag Hammadi.',
  influences: ['tuk-tuk'],
  build(b) {
    const m = plan(b);
    const brick = oneOf(b, 'brick', [P.redBrickInfill, tint(P.redBrickInfill, -0.04), mix(P.redBrickInfill, P.brickOrange, 0.25)]);
    const conc = P.concreteRaw, paint = oneOf(b, 'paint', [mix(P.hajjBlue, P.white, 0.45), mix(P.khedivalOchre, P.white, 0.4), mix(P.berseemGreen, P.white, 0.6)]);
    land(m, mix(P.floodSilt, P.earth, 0.72));
    m.flat([[-15.4, 3.2, -14.6, 3.4], [3.2, 6.8, -14.6, E]], 0.05, tint(mix(P.earth, P.desertSand, 0.4), 0.02));

    // ---- the house: a brick box, slabs and columns standing a little proud, openings floor by floor
    const [x0, x1, z0, z1] = [-12.4, -5.4, -11, -1.4];
    const floors = 4, F = 3.0, top = floors * F + 0.2;
    m.box(x0, x1, 0, top - 0.06, z0, z1, brick);
    m.solid(x0, x1, z0, z1);
    const C = new Soup();
    const [a, c] = m.lim(x0, x1);
    for (let i = 1; i <= floors; i++) C.box(a - 0.07, c + 0.07, i * F - 0.1, i * F + 0.2, z0 - 0.07, z1 + (i < floors ? 1.15 : 0.07));
    const w = 0.32;
    for (const x of [a, (a + c) / 2, c]) for (const z of [z0, z1]) C.box(x - (x === c ? w - 0.05 : x === a ? 0.05 : w / 2), x + (x === a ? w - 0.05 : x === c ? 0.05 : w / 2), 0, top + 0.9, z === z0 ? z - 0.05 : z - w + 0.05, z === z0 ? z + w - 0.05 : z + 0.05);
    for (const x of [a, c]) for (const z of [z0 + 3.2, z0 + 6.4]) C.box(x === a ? x - 0.05 : x - w + 0.05, x === a ? x + w - 0.05 : x + 0.05, 0, top + 0.9, z - w / 2, z + w / 2);
    C.add(b, conc);
    // the steel left standing on the columns
    const S = new Soup();
    for (const x of [a + 0.12, (a + c) / 2, c - 0.12]) for (const z of [z0 + 0.12, z1 - 0.12]) for (const [dx, dz] of [[-0.08, 0.08], [0.08, -0.08]]) S.quad([x + dx - 0.03, top + 0.9, z + dz], [x + dx + 0.03, top + 0.9, z + dz], [x + dx * 1.7 + 0.03, top + 1.8, z + dz], [x + dx * 1.7 - 0.03, top + 1.8, z + dz]);
    S.add(b, P.rust);
    // balconies: a low brick front on each slab
    const B = new Soup();
    for (let i = 1; i < floors; i++) { const y = i * F + 0.2; B.box(a, c, y, y + 0.85, z1 + 1.0, z1 + 1.15); for (const x of [a, c - 0.12]) B.box(x, x + 0.12, y, y + 0.85, z1, z1 + 1.0); }
    B.add(b, tint(brick, 0.03));
    // openings: each face's floors, those lived in with glass and frames
    const lived = b.variant === 0 ? 1 : 1 + Math.floor(trait(b, 'lived') * 2);
    const face = (at: [number, number, number], rotY: number, us: number[], half: number, front: boolean): void => {
      b.group({ at, rotY }, () => {
        const frames: Rect[] = [], glass: Rect[] = [], dark: Rect[] = [];
        for (let i = 0; i < floors; i++) for (const u of us) {
          const y = i * F + 0.2 + (front && i ? 0 : 1.05), h = front && i ? 2.15 : 1.25;
          if (front && i === 0) continue;
          if (i < lived) { frames.push([u, y - 0.07, 1.24, h + 0.14]); glass.push([u, y, 1.06, h]); } else dark.push([u, y, 1.1, h]);
        }
        flats(b, [[0, 0, half * 2, front ? 2.9 : 0.6]], front ? paint : tint(conc, 0.03), 0.055);
        if (front && lived > 1) flats(b, [[0, F + 0.2, half * 2, F - 0.3]], tint(paint, 0.02), 0.055);
        flats(b, frames, P.cladWhite, 0.065);
        flats(b, glass, P.windowDark, 0.08);
        flats(b, dark, SHADE, 0.06);
        // a drawn curtain with the lamp on behind it
        if (!front && us.length > 2) flats(b, [[0.27, 1.25, 0.5, 1.25]], P.windowLit, 0.09);
      });
    };
    const cx = m.s * (x0 + x1) / 2, cz = (z0 + z1) / 2, hx = (x1 - x0) / 2, hz = (z1 - z0) / 2;
    face([cx, 0, z1], 0, [-1.75, 1.75], hx, true);
    face([cx, 0, z0], Math.PI, [-1.75, 1.75], hx, false);
    face([cx + hx, 0, cz], Math.PI / 2, [-3.2, 0, 3.2], hz, false);
    if (maybe(b, 'party', 0.5)) face([cx - hx, 0, cz], -Math.PI / 2, [-3.2, 3.2], hz, false);
    // the ground floor front: a steel door, a store with a rolling shutter
    b.group({ at: [cx, 0, z1] }, () => {
      flats(b, [[-m.s * 1.9, 0, 1.15, 2.2]], P.doorTurquoise, 0.075);
      flats(b, [[m.s * 1.4, 0, 2.3, 2.4]], P.steel, 0.075);
      flats(b, [0.4, 0.8, 1.2, 1.6, 2.0].map((y): Rect => [m.s * 1.4, y, 2.3, 0.05]), tint(P.steel, -0.1), 0.085);
      flats(b, [[-m.s * 1.9, 2.42, 0.9, 0.1]], P.windowLit, 0.1);
    });
    b.light(m.p(-10.8, 0, z1 + 1.3), 3.4, 0xeef5ff);

    // ---- the roof: stair hut, tank, dishes, washing, the pigeon loft
    m.box(-7.9, -5.7, top, top + 2.3, -10.6, -7.4, tint(brick, -0.02));
    m.box(-8.0, -5.6, top + 2.3, top + 2.45, -10.7, -7.3, conc);
    b.cyl(0.6, 1.25, P.hajjBlue, { at: m.p(-6.8, top + 2.45, -9), segs: 9, ...Q });
    for (let i = 0, n = b.variant === 0 ? 2 : 1 + Math.floor(trait(b, 'dish') * 2.5); i < n; i++) satelliteDish(b, m.p(-6.4 - i * 1.2, top, -5.4 + i * 0.7), m.r(0.8), { r: 0.5, h: 0.8 });
    const PL = new Soup(), K = new Soup();
    const [l0, l1] = m.lim(-12.0, -9.6);
    for (const x of [l0, l1 - 0.1]) for (const z of [-10.4, -7.0]) PL.box(x, x + 0.1, top, top + 1.0, z, z + 0.1);
    PL.box(l0, l1, top + 1.0, top + 1.1, -10.4, -6.9);
    for (let i = 0; i < 3; i++) PL.box(l0, l1, top + 1.1 + i * 0.6, top + 1.42 + i * 0.6, -10.4, -10.3).box(l0, l0 + 0.08, top + 1.1 + i * 0.6, top + 1.42 + i * 0.6, -10.3, -6.9).box(l1 - 0.08, l1, top + 1.1 + i * 0.6, top + 1.42 + i * 0.6, -10.3, -6.9);
    PL.box(l0, l1, top + 1.1, top + 1.9, -7.0, -6.9);
    PL.add(b, P.sugiBoard);
    K.quad([l0 - 0.15, top + 3.05, -10.6], [l1 + 0.15, top + 3.05, -10.6], [l1 + 0.15, top + 2.75, -6.7], [l0 - 0.15, top + 2.75, -6.7]).quad([l0 + 0.1, top + 1.12, -10.2], [l1 - 0.1, top + 1.12, -10.2], [l1 - 0.1, top + 2.9, -10.25], [l0 + 0.1, top + 2.9, -10.25]);
    K.add(b, P.giSheetRust);
    if (maybe(b, 'wash', 0.6)) washing(b, m.p(-11.9, top + 1.7, -2.2), m.p(-6.0, top + 1.7, -2.2), [P.hajjBlue, P.white, P.reliefRed, P.khedivalOchre], 'cloth');

    // ---- the cowshed of cement blocks, roofed with cane tops
    const block = tint(P.concrete, -0.03);
    m.box(-3.6, 2.8, 0, 2.2, -7.9, -7.7, block);
    m.box(-3.6, -3.4, 0, 2.2, -7.7, -4.6, block);
    m.box(2.6, 2.8, 0, 2.2, -7.7, -4.6, block);
    for (const x of [-0.4, 2.7, -3.5]) m.box(x - 0.08, x + 0.08, 0, 2.2, -4.7, -4.54, P.palmLog);
    m.box(-3.9, 3.1, 2.2, 2.42, -8.1, -4.3, mix(P.reedMat, P.caneGreen, 0.3));
    m.box(-3.3, 2.5, 0, 0.6, -7.6, -7.0, block);
    b.loose(() => m.flat([[-3.2, 2.4, -7.5, -7.1]], 0.61, P.berseemGreen));
    m.solid(-3.6, 2.8, -7.9, -7.0);
    const herd = b.variant === 0 ? 0 : Math.floor(trait(b, 'herd') * 3);
    if (herd !== 1) buffalo(b, m.p(-1.9, 0.05, -5.6), m.r(Math.PI + 0.1));
    if (herd !== 2) cow(b, m.p(1.0, 0.05, -5.7), m.r(Math.PI - 0.1), { color: 0xb48a66 });

    // ---- the old tower on the stump of the old house
    const mud = oneOf(b, 'mud', [P.mudPlasterNile, P.mudBrickPale]);
    m.block(-1.4, 3.0, -13.8, -9.4, 1.5, tint(mud, -0.03), { key: 'stump', parapet: 0 });
    m.solid(-1.4, 3.0, -13.8, -9.4);
    pigeonTowers(b, m.p(0.8, 1.45, -11.6), 1.6, 6.6, tint(mud, 0.02), { rows: 5, lime: P.limewashNile, dome: trait(b, 'cap') < 0.7 });
    heap(b, m.p(2.4, 0.05, -8.7), 0.6, 0.4, tint(P.floodSilt, 0.08));

    // ---- wheels: the tuk-tuk, the tractor and its trailer of cane
    if (maybe(b, 'tuk', 0.6)) tukTuk(b, m.p(-3.2, 0.05, 0.4), m.r(0.5));
    const tz = b.variant === 0 ? 8.0 : 4 + trait(b, 'tz') * 6;
    tractor(b, m.p(5.0, 0.05, tz), 0, oneOf(b, 'tractor', [P.hajjBlue, P.brickRed, P.brickRed]));
    const T = new Soup(), Y = new Soup();
    for (const e of [1, -1]) for (const z of [-1.0, 1.0]) Y.wheel(e * 0.85, 0.42, z, 0.42, 0.24, 8);
    Y.box(-0.05, 0.05, 0.5, 0.6, 1.8, 2.9);
    T.box(-0.98, 0.98, 0.78, 0.92, -2.0, 1.9);
    for (const e of [1, -1]) T.box(e * 0.95 - 0.04, e * 0.95 + 0.04, 0.92, 1.45, -2.0, 1.9);
    for (const z of [-1.96, 1.86]) T.box(-0.95, 0.95, 0.92, z > 0 ? 2.1 : 1.45, z - 0.04, z + 0.04);
    b.loose(() => Y.add(b, 0x26262a, m.p(5.0, 0.05, tz - 4.0)));
    b.loose(() => T.add(b, P.reliefGreen, m.p(5.0, 0.05, tz - 4.0)));
    canePile(b, m.p(5.0, 1.0, tz - 4.05), 0, 1.85, 3.6, 1.45);

    // ---- the electric pump, and the hoses it feeds
    m.box(1.4, 2.4, 0, 1.3, 2.2, 3.0, block);
    m.box(1.3, 2.5, 1.3, 1.4, 2.1, 3.1, conc);
    b.cyl(0.13, 0.55, P.hajjBlue, { at: m.p(0.9, 0.05, 2.7), segs: 7, ...Q });
    m.box(2.66, 2.8, 0, 6.2, 2.5, 2.64, conc);
    m.box(2.2, 3.26, 5.8, 5.88, 2.53, 2.61, P.steel);
    crop(b, m, [-6.6, 2.8, 4.3, 16.5], 'greens');
    const H = new Soup();
    for (let i = 0; i < 9; i++) { const x = m.s * (-6.1 + i * 1.04); H.box(x - 0.045, x + 0.045, 0.05, 0.13, 3.9, 16.3); }
    H.box(...m.lim(-6.4, 2.5), 0.05, 0.19, 3.75, 3.9);
    b.loose(() => H.add(b, 0x232325));

    // ---- the field at the foot of the wall
    crop(b, m, [-16.5, -7.2, 4.3, 16.5], maybe(b, 'left', 0.5) ? 'clover' : 'maize');
    crop(b, m, [7.2, 16.5, -16.5, 16.5], 'cane');
    crop(b, m, [-16.5, 6.4, -16.5, -14.9], 'clover');
    crop(b, m, [-16.5, -13.2, -14.6, 3.6], maybe(b, 'left', 0.5) ? 'maize' : 'clover');
  },
};
