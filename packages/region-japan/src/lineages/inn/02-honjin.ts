import { P, linspace, pine, stoneLantern, tint, type BuildingDef, type CurvedRoofOpts } from '@ah/kit';
import { Quads, basin, boardFence, bush, kura, lantern, palanquin, pent, plainRoof, posts, screens, sign, slotWindow, steppingStones, strokes, tileRoof, well } from './shared';

/*
 * Stands alone, 28 x 56, its short front (+Z) on the highway. Seen from the road the guests' side is
 * on the left (-X): gate, gravelled court, formal entrance, a string of mat rooms along a garden, and
 * the raised room at the far end. The innkeeper's side is on the right: shop front with low upper
 * storey, the big kitchen, the family's rooms, and the stores and stable at the back.
 */
export const honjin: BuildingDef = {
  id: 'honjin',
  name: 'Lords’ inn (honjin)',
  style: 'Edo highway town',
  date: 'c. 1635',
  summary:
    'From 1635 the shogunate required the lords (daimyo) to travel to Edo and back at fixed times, and every post town on the highways had to house them. ' +
    'The honjin was the inn kept for lords, imperial envoys and high officials: the house of a leading townsman, who might be allowed a surname and a sword. ' +
    'For its guests’ sake this commoner’s house was allowed what rank forbade his neighbours: a gate, a formal entrance and a room with a raised floor. ' +
    'The guests’ rooms run back on the left along a garden, the innkeeper’s on the right round the kitchen. After 1870 most honjin were broken up; the one at Kusatsu is among the largest left in Japan.',
  materials: ['cypress and cedar', 'thin wooden shingles, later grey tiles', 'white lime plaster', 'earth walls', 'tatami and paper screens'],
  modelledOn:
    'The Kusatsu honjin, Shiga, kept by the Tanaka family from 1635 to 1870: its narrow frontage of about 26 m, the guests’ wing on the left and the household on the right, and the stable and stores behind. The real plot is twice as deep as this one, with over thirty rooms. After a fire in 1718 its main part was rebuilt with a pavilion brought from the lord of Zeze’s villa, and the raised room was rebuilt in 1839. Details and garden are generic.',
  lookFor: [
    { label: 'Formal entrance (genkan) with a low step (shikidai)', note: 'A lord stepped from his palanquin straight on to this wide board, under a gable of its own. A commoner’s house was not normally allowed one.', at: [-7.6, 3.5, 20.6] },
    { label: 'Gate and name boards (sekifuda)', note: 'While a lord was staying, a wooden board with his name and rank stood at the gate, so that no rival party tried to stop here.', at: [-5.2, 3.2, 27.6] },
    { label: 'Raised room (jodan-no-ma)', note: 'The lord sat alone on a floor one step higher than the rest, before an alcove, at the end farthest from the road.', at: [-8.2, 1.6, -17.0] },
    { label: 'Innkeeper’s front', note: 'Fine lattice below and a low plastered upper storey, like any prosperous town house: the household’s half of the building.', at: [6.8, 2.4, 26.6] },
    { label: 'Kitchen roof', note: 'The highest roof covers an earth-floored kitchen with a row of clay stoves; the little roof on its ridge lets out the smoke.', at: [6.6, 9.0, 8.4] },
  ],
  influences: ['shoin-tea', 'pantile'],
  revisions: [
    { year: 1718, note: 'Burnt with much of the post town and rebuilt. At Kusatsu a pavilion from a lord’s villa was moved here for the guests; on this model the roofs change from shingles to grey tile.' },
    { year: 1870, note: 'The office of honjin was abolished in 1870. The rooms became a county office and later a public hall: glazed doors, an iron stove, a noticeboard and a boarded annexe in the yard.' },
    { year: 1996, note: 'Restored to its late Edo state after seven years’ work and opened to visitors.' },
  ],
  build(b) {
    const tiled = b.since(1718);
    const office = b.since(1870) && !b.since(1996);
    const open = b.since(1996);
    const wood = tint(P.hinokiAged, -0.05);
    const dark = P.sugiBoard;
    const plaster = P.shikkui;
    const roofC = tiled ? P.ibushiTile : P.kokera;
    const ridgeC = tiled ? P.ibushiTileOld : tint(P.kokera, -0.08);
    const roof: CurvedRoofOpts = { overhang: 1.2, drop: 0.36, sag: 0.16, upturn: 0.06, sweep: 1, gableAt: 0.26, verge: 0.6, segs: 3, ridgeEnds: 'oni', ridgeH: 0.36, ridgeColor: ridgeC, wall: plaster, barge: wood, bargeH: 0.24, gegyo: false };
    const Q = { jitter: false };

    // ---- the ground: a raked forecourt, earth yard, moss garden
    b.box(27.6, 0.04, 55.6, tint(P.earth, 0.05), Q);
    b.box(12.6, 0.07, 9.6, P.rakedGravel, { at: [-7.4, 0, 22.6], ...Q });
    b.box(4.6, 0.07, 35.4, P.moss, { at: [-11.4, 0, -9.8], ...Q });
    b.box(3.0, 0.1, 7.6, P.paving, { at: [-7.6, 0, 23.6], ...Q });

    // ---- the boundary: a plastered wall with the gate to the road, board fences round the rest
    b.plasterWall(4.5, 2.1, { at: [-11.55, 0, 27.4] });
    b.plasterWall(4.6, 2.1, { at: [-3.5, 0, 27.4] });
    boardFence(b, 45, 1.8, [-13.75, 0, 4.9], '-x');
    boardFence(b, 9.8, 1.8, [-13.75, 0, -22.9], '-x');
    boardFence(b, 27.4, 1.8, [0, 0, -27.75], '-z');
    boardFence(b, 42.6, 1.8, [13.75, 0, -6.4], '+x');
    // the gate: two stout posts, two smaller behind, a tiled or shingled gable with its ridge along the wall
    const gx = -7.6;
    b.sym((s) => {
      b.box(0.3, 2.9, 0.3, wood, { at: [gx + s * 1.55, 0, 27.3] });
      b.box(0.18, 2.6, 0.18, wood, { at: [gx + s * 1.55, 0, 26.0] });
      b.box(0.12, 0.14, 1.5, wood, { at: [gx + s * 1.55, 2.3, 26.6] });
      b.box(1.4, 2.3, 0.08, dark, { at: [gx + s * 1.45, 0.1, 26.45], rotY: Math.PI / 2 - s * 0.05 });
    });
    b.box(3.9, 0.34, 0.26, wood, { at: [gx, 2.6, 27.3] });
    plainRoof(b, 3.3, 1.5, 0.85, [gx, 3.0, 26.75], { overhang: 0.55, verge: 0.5, bulge: -0.04, color: roofC, ridgeColor: ridgeC, wall: wood });

    // ---- the guests' entrance hall: hip-and-gable, ridge across, with the gabled porch before it
    const floor = 0.6, lintel = 2.45, plate = 3.35;
    const ex = -7.2, ew = 10.4, ez = 12.6, ed = 9.0; // z 8.1 .. 17.1
    b.box(ew, plate, ed, plaster, { at: [ex, 0, ez] });
    b.box(ew + 0.06, 0.55, ed + 0.06, dark, { at: [ex, 0, ez] });
    b.curvedRoof(ew, ed, 3.3, roofC, { at: [ex, plate, ez], ...roof, overhang: 1.1, barge: undefined });
    const fz = ez + ed / 2;
    posts(b, linspace(7, -ew / 2 + 0.08, ew / 2 - 0.08), plate, wood, [ex, 0, fz], '+z', { ys: [lintel + 0.06, plate - 0.08] });
    posts(b, linspace(6, -ed / 2 + 0.08, ed / 2 - 0.08), plate, wood, [ex - ew / 2, 0, ez], '-x', { ys: [lintel + 0.06, plate - 0.08] });
    screens(b, 3.4, lintel - floor, wood, [gx, floor, fz + 0.02], '+z', { leaves: 4, open: office || open ? [] : [1, 2], ...(office ? { cells: [2, 3], pane: P.glassDark } : {}) });
    b.sym((s) => screens(b, 1.6, lintel - floor, wood, [gx + s * 3.8 + 0.2, floor, fz], '+z', { leaves: 2, cells: [6, 1], pane: P.shojiPaper, lower: 0.4 }));
    screens(b, 6.8, lintel - floor, wood, [ex - ew / 2, floor, ez], '-x', { leaves: 8, lower: 0.2 });
    // the porch: broad step, low board, posts, triangular gable to the front
    b.box(4.6, 0.36, 2.6, wood, { at: [gx, 0, fz + 1.3] });
    b.box(4.2, 0.5, 0.9, wood, { at: [gx, 0, fz + 0.5] });
    b.box(4.4, 0.16, 0.9, P.ishigaki, { at: [gx, 0, fz + 3.0] });
    b.pillars([gx - 2.4, gx + 2.4], [fz + 2.7], 0.13, 3.0, wood, { segs: 4, base: P.ishigaki, baseH: 0.14 });
    b.box(5.4, 0.24, 0.2, wood, { at: [gx, 2.85, fz + 2.7] });
    b.chidori(6.2, 5.6, 1.9, roofC, { at: [gx, 3.12, fz + 1.4], barge: wood, bargeH: 0.26, wall: plaster, grid: wood, soffit: dark, ridge: ridgeC, sag: 0.18, recess: 0.6 });
    // the lord's curtain with a crest across the porch while he is here
    if (!office) b.loose(() => b.noren(4.5, 0.75, P.norenIndigo, { at: [gx, 2.05, fz + 2.62], crest: 'diamond', panels: 6 }));
    if (!b.since(1870)) palanquin(b, [-10.9, 0.05, 21.6], 0.1);
    b.sym((s) => lantern(b, [gx + s * 1.95, 2.75, fz + 2.85], { h: 0.62, pool: 2.6 }));

    // ---- the string of guest rooms along the garden: one long tiled roof, a veranda and paper screens
    const lx = -4.9, lw = 6.4, l0 = -12.6, l1 = 8.6, ld = l1 - l0, lz = (l0 + l1) / 2;
    b.box(lw, plate - 0.1, ld, plaster, { at: [lx, 0, lz] });
    plainRoof(b, lw, ld, 2.0, [lx, plate - 0.1, lz], { ridge: 'z', overhang: 1.35, verge: 0.2, bulge: -0.08, color: roofC, ridgeColor: ridgeC, wall: plaster });
    const gw = lx - lw / 2; // the garden face
    b.veranda(lw, ld, 1.05, wood, { at: [lx, 0, lz], only: ['-x'], h: floor - 0.06, stones: null, steps: [{ side: '-x', at: 4.0, w: 1.4, kind: 'stone' }] });
    posts(b, linspace(12, -ld / 2 + 0.1, ld / 2 - 0.1), plate - 0.1, wood, [gw, 0, lz], '-x', { ys: [lintel + 0.06, floor - 0.04] });
    screens(b, ld - 0.4, lintel - floor, wood, [gw, floor, lz], '-x', { leaves: 22, lower: 0.16, cells: [2, 4], open: [15] });
    b.box(0.3, 1.85, 0.95, dark, { at: [gw - 0.9, floor - 0.06, l0 + 1.4] }); // the box for the rain shutters
    const back = lx + lw / 2;
    screens(b, 5.6, 1.0, wood, [back, 1.4, -8.6], '+x', { leaves: 6, cells: [2, 3] });
    posts(b, linspace(5, -4.2, 4.2), plate - 0.1, wood, [back, 0, -8.4], '+x', { ys: [2.5] });

    // ---- the raised room at the far end: its own roof, floor a step higher, open to the garden
    const jx = -6.2, jz = -17.0, jw = 8.4, jd = 7.4, jf = 0.85, jp = 3.7;
    b.box(jw, jf - 0.1, jd, dark, { at: [jx, 0, jz] });
    b.veranda(jw, jd, 1.15, wood, { at: [jx, 0, jz], only: ['-x', '-z'], h: jf - 0.12, stones: null, steps: [{ side: '-x', at: 0, w: 1.6, kind: 'stone' }] });
    const jp4 = new Quads();
    for (const x of linspace(5, -jw / 2, jw / 2)) for (const z of [-jd / 2, jd / 2]) jp4.slab(x - 0.08, x + 0.08, 0, jp, z - 0.08, z + 0.08);
    b.add(jp4.geometry(), wood, { at: [jx, 0, jz] });
    b.box(0.1, jp - jf, jd, plaster, { at: [jx + jw / 2, jf, jz] });
    b.box(jw, jp - jf, 0.1, plaster, { at: [jx, jf, jz + jd / 2] });
    b.box(jw, jp - lintel - 0.35, 0.1, plaster, { at: [jx, lintel + 0.35, jz - jd / 2] });
    b.box(0.1, jp - lintel - 0.35, jd, plaster, { at: [jx - jw / 2, lintel + 0.35, jz] });
    b.box(0.2, 0.14, jd + 0.2, wood, { at: [jx - jw / 2, lintel + 0.28, jz] });
    b.box(jw + 0.2, 0.14, 0.2, wood, { at: [jx, lintel + 0.28, jz - jd / 2] });
    screens(b, jw - 0.3, lintel + 0.28 - jf, wood, [jx, jf, jz - jd / 2], '-z', { leaves: 8, lower: 0.18 });
    // on the garden side the middle screens are slid away
    b.sym((s) => screens(b, 1.9, lintel + 0.28 - jf, wood, [jx - jw / 2, jf, jz + s * 2.6], '-x', { leaves: 2, lower: 0.18 }));
    // mats, the dais, the alcove, a folding screen and the lord's cushion
    b.box(jw - 0.2, 0.06, jd - 0.2, P.tatami, { at: [jx, jf - 0.1, jz], ...Q });
    const mats = new Quads();
    for (const z of [-2.7, -0.9, 0.9, 2.7]) mats.slab(-jw / 2 + 0.1, jw / 2 - 0.1, 0, 0.015, z - 0.03, z + 0.03);
    for (const x of [-2.4, 0]) mats.slab(x - 0.03, x + 0.03, 0, 0.015, -jd / 2 + 0.1, jd / 2 - 0.1);
    b.add(mats.geometry(), P.lacquerBlack, { at: [jx, jf - 0.04, jz], ...Q });
    b.box(3.6, 0.2, 3.9, P.tatami, { at: [jx + 2.2, jf - 0.05, jz - 1.55], ...Q });
    b.box(0.1, 0.22, 3.9, P.lacquerBlack, { at: [jx + 0.38, jf - 0.05, jz - 1.55], ...Q });
    b.box(3.6, 0.22, 0.1, P.lacquerBlack, { at: [jx + 2.2, jf - 0.05, jz + 0.42], ...Q });
    b.box(0.06, 1.9, 2.4, P.jurakuWall, { at: [jx + jw / 2 - 0.1, jf + 0.25, jz - 1.9], ...Q });
    b.loose(() => {
      b.box(0.04, 1.1, 0.5, P.white, { at: [jx + jw / 2 - 0.16, jf + 0.8, jz - 1.9], ...Q });
      b.box(0.7, 0.1, 0.7, P.doorRed, { at: [jx + 2.0, jf + 0.15, jz - 1.8], ...Q });
      for (let i = 0; i < 4; i++) b.box(0.62, 1.3, 0.04, P.gold, { at: [jx + 0.9 + i * 0.58, jf - 0.04, jz + 2.9], rotY: i % 2 ? 0.45 : -0.45, ...Q });
    });
    if (!b.cutaway) b.curvedRoof(jw, jd, 2.9, roofC, { at: [jx, jp, jz], ...roof, overhang: 1.5, drop: 0.45, barge: undefined });
    else for (const z of [jz - jd / 2, jz, jz + jd / 2]) b.box(jw + 0.4, 0.2, 0.16, wood, { at: [jx, jp - 0.1, z] });

    // ---- the innkeeper's house on the road: lattice, low plastered upper storey
    const hx = 6.6, hw = 13.4, hz1 = 26.4, hd = 9.6, hz = hz1 - hd / 2, eave = 4.5;
    b.box(hw, eave, hd, P.jurakuWall, { at: [hx, 0, hz] });
    b.box(hw - 0.02, 1.35, 0.08, plaster, { at: [hx, 3.1, hz1] });
    tileRoof(b, hw, hd, 2.6, [hx, eave, hz], { color: roofC, ridgeColor: ridgeC, wall: P.jurakuWall });
    pent(b, hw, 1.05, 0.45, roofC, [hx, 3.08, hz1], '+z', { under: dark });
    posts(b, [-6.6, -3.7, -1.1, 1.1, 3.9, 6.6], 2.75, wood, [hx, 0, hz1], '+z', { ys: [2.35], t: 0.17 });
    b.box(hw, 0.14, 0.3, P.ishigaki, { at: [hx, 0, hz1 + 0.05] });
    for (const [x, w] of [[-5.15, 2.7], [-2.4, 2.4], [2.5, 2.6], [5.25, 2.5]] as const) screens(b, w, 2.1, P.bengara, [hx + x, 0.16, hz1 + 0.02], '+z', { leaves: 2, cells: [9, 1], pane: P.shojiPaper, lower: 0.2, bar: 0.045 });
    b.panel(2.0, 2.2, P.black, { at: [hx, 0.1, hz1], depth: 0.03 });
    b.loose(() => b.noren(1.9, 0.75, P.norenBrown, { at: [hx, 1.55, hz1 + 0.1], crest: 'ring' }));
    for (const x of [-4.6, -1.6, 1.6, 4.6]) slotWindow(b, 1.7, 0.62, [hx + x, 3.42, hz1 + 0.04], '+z');
    lantern(b, [hx - 1.45, 2.45, hz1 + 0.55], { h: 0.7, pool: 2.6 });
    // link between the two halves on the road side of the entrance court
    b.box(0.14, 2.2, 9.0, dark, { at: [-0.95, 0, 22.4] });

    // ---- the kitchen behind it: a tall open roof with a smoke vent
    const kx = 6.6, kw = 11.0, kz = 8.4, kd = 16.8;
    b.box(kw, 4.2, kd, P.tsuchikabe, { at: [kx, 0, kz] });
    plainRoof(b, kw, kd, 3.6, [kx, 4.2, kz], { ridge: 'z', overhang: 0.8, verge: 0.6, bulge: 0.08, thick: 0.18, color: roofC, ridgeColor: ridgeC, wall: plaster, ridgeH: 0.34 });
    b.group({ at: [kx, 7.55, kz] }, () => {
      b.box(1.5, 0.95, 3.2, P.oakDark);
      plainRoof(b, 1.5, 3.2, 0.6, [0, 0.95, 0], { ridge: 'z', overhang: 0.4, verge: 0.3, thick: 0.1, color: roofC, ridgeColor: ridgeC, wall: dark, ridgeH: 0.16 });
    });
    for (const f of ['+x', '-x'] as const) posts(b, linspace(7, -kd / 2 + 0.1, kd / 2 - 0.1), 4.2, wood, [kx + (f === '+x' ? 1 : -1) * kw / 2, 0, kz], f, { ys: [2.3, 4.05], t: 0.17 });
    posts(b, linspace(5, -kw / 2 + 0.1, kw / 2 - 0.1), 4.2, wood, [kx, 0, kz - kd / 2], '-z', { ys: [2.3, 4.05], t: 0.17 });
    b.panel(1.8, 2.1, P.black, { at: [kx + kw / 2, 0, kz + 1.6], facing: '+x' });
    for (const z of [-4.6, 5.4]) screens(b, 2.3, 0.9, wood, [kx + kw / 2, 1.2, kz + z], '+x', { leaves: 2, cells: [5, 1], pane: P.shojiPaper });
    b.panel(1.6, 2.1, P.black, { at: [kx - 1.4, 0, kz - kd / 2], facing: '-z' });
    screens(b, 3.4, 1.1, wood, [kx + 2.6, 1.1, kz - kd / 2], '-z', { leaves: 4, cells: [2, 3] });

    // ---- the family's rooms, one storey, round the inner yard
    const mx = 9.2, mz = -6.6, mw = 7.2, md = 9.0;
    b.box(mw, 3.0, md, plaster, { at: [mx, 0, mz] });
    plainRoof(b, mw, md, 2.1, [mx, 3.0, mz], { ridge: 'z', overhang: 0.9, verge: 0.5, color: roofC, ridgeColor: ridgeC, wall: plaster });
    b.veranda(mw, md, 0.9, wood, { at: [mx, 0, mz], only: ['-x'], h: 0.5 });
    screens(b, 7.6, 1.85, wood, [mx - mw / 2, 0.55, mz], '-x', { leaves: 8, lower: 0.16, cells: [2, 4] });
    screens(b, 3.0, 1.0, wood, [mx, 1.3, mz - md / 2], '-z', { leaves: 3, cells: [2, 3] });
    well(b, [2.2, 0, -3.4], { roof: true });

    // ---- the lord's bath, a small house joined to the raised room by a covered way
    b.box(2.8, 2.4, 3.2, dark, { at: [1.6, 0, -15.6] });
    plainRoof(b, 2.8, 3.2, 1.0, [1.6, 2.4, -15.6], { ridge: 'z', overhang: 0.5, color: roofC, ridgeColor: ridgeC, wall: plaster });
    screens(b, 1.5, 0.6, wood, [1.6, 1.5, -14.0], '+z', { leaves: 1, cells: [7, 1] });
    b.box(2.2, 0.5, 1.3, wood, { at: [-0.95, 0, -16.2] });
    b.sym((s) => b.box(0.1, 2.3, 0.1, wood, { at: [-0.95, 0, -16.2 + s * 0.6] }));
    b.gable(2.4, 1.5, 0.4, roofC, { at: [-0.95, 2.3, -16.2], overhang: 0.2, thick: 0.1 });

    // ---- at the back: the stable, and two storehouses
    kura(b, 4.2, 5.0, 4.4, [10.9, 0, -18.4]);
    kura(b, 3.8, 4.4, 4.0, [6.2, 0, -18.8]);
    b.box(9.6, 2.4, 0.12, P.tsuchikabe, { at: [8.3, 0, -26.9] });
    b.sym((s) => b.box(0.12, 2.4, 3.2, P.tsuchikabe, { at: [8.3 + s * 4.8, 0, -25.3] }));
    const st = new Quads();
    for (const x of linspace(6, -4.8, 4.8)) st.slab(x - 0.08, x + 0.08, 0, 2.4, 1.5, 1.66).slab(x - 0.04, x + 0.04, 0.6, 1.2, -1.5, 1.5);
    st.slab(-4.9, 4.9, 2.25, 2.42, 1.48, 1.68).slab(-4.8, 4.8, 0.4, 0.8, 1.0, 1.4);
    b.add(st.geometry(), wood, { at: [8.3, 0, -25.3] });
    plainRoof(b, 9.6, 3.2, 1.2, [8.3, 2.4, -25.3], { color: roofC, ridgeColor: ridgeC, wall: P.tsuchikabe });

    // ---- the garden: pond, pine, lantern, stepping stones, clipped bushes
    b.cyl(1.2, 0.09, P.ishigakiMoss, { at: [-11.9, 0, -5.4], segs: 9 });
    b.cyl(1.0, 0.1, P.water, { at: [-11.9, 0, -5.4], segs: 9, ...Q });
    steppingStones(b, [[-10.0, 1.6], [-10.7, 0.6], [-11.3, -0.6], [-11.9, -1.8], [-11.4, -3.2], [-10.8, -8.0], [-11.3, -9.6], [-11.9, -11.2], [-12.3, -13.0], [-12.2, -14.8], [-11.8, -16.4]]);
    stoneLantern(b, 'yukimi', [-12.6, 0, -8.4], { lit: true });
    basin(b, [-12.5, 0, -18.6]);
    pine(b, 4.6, [-12.2, 0, 2.6], { seed: 3, rotY: 0.4 });
    pine(b, 3.6, [-11.6, 0, -24.4], { seed: 5, rotY: 2.0 });
    for (const [x, z, r] of [[-13.0, -2.6, 0.55], [-12.9, 6.0, 0.7], [-13.0, -11.4, 0.6], [-13.0, -21.4, 0.7], [-6.0, -25.6, 0.8], [-3.6, -26.4, 0.6]] as const) bush(b, x, z, r);
    b.tree(5.0, { at: [-4.4, 0, -24.8], color: P.leafDark });
    b.tree(3.6, { at: [-3.0, 0, 25.4], color: P.leafDark });

    // ---- what the dates changed
    if (office) {
      sign(b, 0.42, 1.9, [-9.75, 0.7, 27.64], '+z', { board: P.white, n: 5 });
      b.box(0.09, 2.6, 0.09, dark, { at: [-3.2, 0, 27.0], ...Q });
      b.cyl(0.09, 3.4, P.castIron, { at: [-11.6, 3.6, 15.0], segs: 6, ...Q });
      b.box(4.0, 2.5, 5.0, P.weatherboard, { at: [1.3, 0, -24.0], ...Q });
      b.gable(4.0, 5.0, 1.1, P.ibushiTile, { at: [1.3, 2.5, -24.0], ridge: 'z', overhang: 0.35, wall: P.weatherboard, ...Q });
      for (const z of [-25.3, -22.7]) b.window(0.9, 1.3, { at: [-0.7, 0.9, z], facing: '-x', bars: [2, 2] });
    } else {
      // the name boards on their tall poles at the gate
      for (const [x, h] of [[-5.35, 3.6], [-9.85, 3.3]] as const) {
        b.box(0.08, h, 0.08, dark, { at: [x, 0, 27.72], ...Q });
        b.box(0.36, 1.15, 0.05, P.hinoki, { at: [x, h - 1.2, 27.78], ...Q });
        strokes(b, 0.18, 0.95, P.timberBlack, [x, h - 1.1, 27.8], '+z', 4, true);
      }
    }
    if (open) {
      b.box(1.5, 0.9, 0.08, P.keyaki, { at: [-2.6, 0.75, 26.4], rot: [-0.25, 0, 0], ...Q });
      b.sym((s) => b.box(0.07, 0.9, 0.07, P.castIron, { at: [-2.6 + s * 0.6, 0, 26.3], ...Q }));
      strokes(b, 1.2, 0.5, P.white, [-2.6, 0.95, 26.5], '+z', 5);
      b.box(1.0, 0.1, 1.0, P.white, { at: [12.9, 0, 27.0], glow: true, ...Q });
    }

    // ---- solids for a walker: the forecourt and the gardens stay open
    b.collider(ew, ed, { at: [ex, 0, ez] });
    b.collider(lw, ld, { at: [lx, 0, lz] });
    b.collider(jw, jd, { at: [jx, 0, jz] });
    b.collider(hw, hd, { at: [hx, 0, hz] });
    b.collider(kw, kd, { at: [kx, 0, kz] });
    b.collider(mw, md, { at: [mx, 0, mz] });
    b.collider(9, 5.2, { at: [8.7, 0, -18.6] });
    b.collider(9.8, 3.4, { at: [8.3, 0, -25.3] });
    b.collider(2.8, 3.2, { at: [1.6, 0, -15.6] });
    b.collider(4.5, 0.5, { at: [-11.55, 0, 27.4] });
    b.collider(4.6, 0.5, { at: [-3.5, 0, 27.4] });
    b.sym((s) => b.collider(0.2, 45, { at: [s * 13.75, 0, -5] }));
    b.collider(27.4, 0.2, { at: [0, 0, -27.75] });
  },
};
