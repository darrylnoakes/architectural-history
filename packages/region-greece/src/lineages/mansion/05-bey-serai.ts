import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { Flat, Q, SHADE, carpet, hipRoof, hole, inset, iron, jar, oilLamp, op, rect, rim, slab, tiles, wall, type Op, type Side } from './shared';

export const beySerai: BuildingDef = {
  id: 'bey-serai',
  name: 'The bey’s house',
  style: 'Ottoman provincial',
  date: 'about 1740',
  summary:
    'One family governs the district for the sultan and owns much of its land. Its house stands on the edge of the terrace over the spring. The ground floor is thick rubble with few openings, for stores, horses and guards. The family and its guests live above, in rooms of timber and plaster that lean out on brackets and have windows on three sides. ' +
    'A gallery at the back joins the rooms. The garden is in two parts: one with a pool, where the bey receives, and a walled one for the women and children of the house. ' +
    'In the open view the roof over the right-hand rooms is taken off.',
  materials: ['rubble masonry', 'timber frame with plaster', 'red brick chimneys', 'clay tiles'],
  modelledOn:
    'The house of the beys of Corinth. Edward Dodwell saw a large house at the north-east edge of the town in 1805, and William Leake in 1806 called the palace of Nuri Bey, in a large enclosure near the middle of the cliff, the most remarkable thing in the place. Leake wrote that the family had held power there for nearly a century. George Finlay calls its last master, Kamil Bey, the wealthiest Turkish landlord in Greece. ' +
    'Carl Haller sketched the ground near the palace in 1810 or 1811. The town was burnt in 1822, and the house probably fell then, though no source found says so. A great stair down to the garden spring still stands; it may be Venetian work of 1687 to 1715. No plan of the house is known: its form here comes from governors’ houses elsewhere in Ottoman Europe, on a smaller scale. ' +
    'The Muslims of the town took refuge on the rock in 1821. They surrendered in January 1822 on terms that they might leave for Asia Minor. George Finlay, who joined the war in 1823 and wrote its history, says that they were attacked and killed while they waited for ships at Kenchreai. After the last Ottoman garrison left the rock in 1823 no Muslim community lived here.',
  influences: ['ottoman-house'],
  lookFor: [
    { label: 'Projecting rooms', note: 'A room carried out over the wall on curved struts (sachnisi). It gains space, light and a breeze, and lets those inside see along the front.', at: [-7.9, 4.6, -0.8] },
    { label: 'Divan round the walls', note: 'People sat on a low cushioned bench under the windows, on a floor a step above the door. The hearth has a plaster hood.', at: [7.9, 4.6, -4.4] },
    { label: 'Pool', note: 'Water from the spring line below the town feeds a pool and a small jet. The garden of the beys reached down to the spring now called the Baths of Aphrodite.', at: [-4.6, 0.6, 4.2] },
    { label: 'Cypresses with cut tops', note: 'Dodwell noted that the cypresses in the bey’s garden had lost their heads, and still lived, although ancient writers said that a cypress dies if it is topped.', at: [-10.2, 4.4, 2.0] },
    { label: 'Women’s court', note: 'A high wall and its own door keep it apart from the garden where visitors come. The kitchen is here.', at: [5.0, 2.7, 6.0] },
  ],
  build(b) {
    const cut = b.cutaway, stone = P.rubble, pl = P.limewash, wood = P.oakDark, tile = P.coppi, brick = P.brickRed;
    const X = 10.4, zb = -9.8, zf = -2.4, F = 3.6, H = 3.0, t = 0.7, u = 0.26, xc = 2.7;
    const S = [-7.9, 0, 7.9], W = [4.2, 4.8, 4.2], out = 1.25;

    // ---- the ground floor of rubble
    slab(b, rect(-X + 0.1, X - 0.1, zb + 0.1, zf - 0.1), 0, 0.06, tint(P.fieldStone, 0.05));
    const bar = (s: Side, p: number): Op => op(s, p, 0.7, 0.8, 1.9, { color: SHADE, reveal: 0.35 });
    const lay = (n: number, s: Side) => ({ manner: 'rubble' as const, only: [s], stones: n });
    wall(b, rect(-X, X, zf - t, zf), 0, F, stone, { ...lay(66, '+z'), ops: [hole('+z', 0, 2.0, 2.8, 0, 'round'), bar('+z', -8.6), bar('+z', -5.0), bar('+z', 5.0), bar('+z', 8.6)] });
    wall(b, rect(-X, X, zb, zb + t), 0, F, stone, { ...lay(50, '-z'), ops: [hole('-z', -5.5, 1.4, 2.3), bar('-z', 1.5), bar('-z', 5.2), bar('-z', 8.6)] });
    for (const s of [1, -1]) wall(b, rect(s > 0 ? X - t : -X, s > 0 ? X : -X + t, zb + t, zf - t), 0, F, stone, { ...lay(22, s > 0 ? '+x' : '-x'), ops: [bar(s > 0 ? '+x' : '-x', -6)] });
    for (const p of [-8.6, -5, 5, 8.6]) { b.box(0.72, 0.04, 0.04, P.iron, { at: [p, 2.3, zf - 0.04], ...Q }); for (const d of [-0.17, 0.17]) b.box(0.04, 0.8, 0.04, P.iron, { at: [p + d, 1.9, zf - 0.04], ...Q }); }
    // dressed stones round the great door
    for (let i = 0; i < 9; i++) { const a = (Math.PI * (i + 0.5)) / 9; b.box(0.34, 0.34, 0.12, i % 2 ? P.porosStone : tint(P.porosStone, -0.05), { at: [Math.cos(a) * 1.17, 1.8 + Math.sin(a) * 1.17 - 0.17, zf + 0.01], ...Q }); }
    for (const s of [1, -1]) { b.box(0.32, 1.8, 0.12, P.porosStone, { at: [s * 1.17, 0, zf + 0.01], ...Q }); b.box(0.98, 2.35, 0.08, wood, { at: [s * 0.5, 0, zf - 0.5], ...Q }); }

    // ---- the upper floor: light plastered frame, a band of windows
    slab(b, rect(-X, X, zb, zf), F - 0.02, 0.2, P.oak);
    const up = F + 0.18, h = H - 0.18;
    const w2 = (s: Side, p: number): Op => op(s, p, 0.8, 1.45, 0.95, { reveal: 0.1 });
    const bays = S.map((x, i) => [x - W[i] / 2, x + W[i] / 2] as const);
    // front wall between the projecting rooms, with an open bay behind each of them
    const gaps: [number, number][] = [[-X, bays[0][0]], [bays[0][1], bays[1][0]], [bays[1][1], bays[2][0]], [bays[2][1], X]];
    for (const [a, e] of gaps) wall(b, rect(a, e, zf - u, zf), up, h, pl, { ops: e - a > 1.2 ? [w2('+z', (a + e) / 2)] : [] });
    for (const s of [1, -1]) wall(b, rect(s > 0 ? X - u : -X, s > 0 ? X : -X + u, zb, zf - u), up, h, pl, { ops: [-3.7, -5.0, -6.3].map((p) => w2(s > 0 ? '+x' : '-x', p)) });
    // timbers of the frame at the corners and along the foot
    for (const s of [1, -1]) for (const z of [zb, zf]) b.box(0.3, h, 0.3, wood, { at: [s * (X - 0.1), up, z + (z === zf ? -0.1 : 0.1)], ...Q });
    slab(b, rect(-X - 0.04, X + 0.04, zf - 0.1, zf + 0.05), F - 0.04, 0.24, wood);
    for (const s of [1, -1]) slab(b, rect(s * X - 0.06, s * X + 0.06, zb, zf), F - 0.04, 0.24, wood);
    S.forEach((x, i) => b.sachnisi(W[i], H - 0.02, out, pl, { at: [x, F, zf], roof: false, windows: i === 1 ? 5 : 4, sideWindows: 1 }));
    // the gallery along the back: posts, a rail, the wall of the rooms behind it
    const zg = zb + 2.0;
    for (let i = 0; i <= 8; i++) b.box(0.2, h, 0.2, wood, { at: [-X + 0.5 + ((X * 2 - 1.0) * i) / 8, up, zb + 0.12], ...Q });
    slab(b, rect(-X, X, zb + 0.06, zb + 0.18), up + 0.85, 0.1, wood);
    iron(b, [-X + 0.3, zb + 0.12], [X - 0.3, zb + 0.12], up, 0.9, { step: 0.3, color: P.oakSilver });
    wall(b, rect(-X + u, X - u, zg, zg + u), up, h, pl, { ops: [-7.9, 0, 7.9].map((p) => hole('-z', p, 1.0, 2.1)).concat([-5.6, 2.6, 5.6].map((p) => op('-z', p, 0.8, 1.2, 0.95, { reveal: 0.1 }))) });
    for (const x of [-4.9, 4.9]) wall(b, rect(x - 0.12, x + 0.12, zg + u, zf - u), up, h, pl, { ops: [hole('+x', -4.3, 0.95, 2.05)] });
    // stair up to the gallery from the yard behind
    b.stairs(1.3, F, 5.4, 14, P.oakSilver, { at: [-8.3, 0, zb - 0.75], rotY: Math.PI / 2 });
    b.collider(5.4, 1.4, { at: [-8.3, 0, zb - 0.75] });
    slab(b, rect(-11.9, -10.6, zb - 1.4, zb + 0.4), F, 0.18, P.oak);
    for (const z of [zb - 1.3, zb + 0.3]) b.box(0.16, F, 0.16, wood, { at: [-11.75, 0, z], ...Q });

    // ---- inside: the right-hand rooms
    if (cut) {
      const f0 = up + 0.02, blue = tint(P.egyptianBlue, 0.05);
      const bench = (x0: number, x1: number, z0: number, z1: number, c: number) => { slab(b, rect(x0, x1, z0, z1), f0, 0.34, P.oak); b.loose(() => { slab(b, inset(rect(x0, x1, z0, z1), 0.04), f0 + 0.34, 0.16, c); }); };
      slab(b, rect(5.02, X - u, -5.4, zf - 0.02), up, 0.16, tint(P.oak, 0.05)); // the raised end
      bench(5.05, 5.75, -5.3, zf - 0.3, P.frescoRed); bench(X - u - 0.7, X - u, -5.3, zf - 0.3, P.frescoRed);
      bench(5.95, X - u - 0.75, zf + 0.3, zf + 1.0, P.frescoRed);
      b.loose(() => { for (let i = 0; i < 6; i++) b.box(0.14, 0.42, 0.5, i % 2 ? P.frescoOchre : P.frescoRed, { at: [i < 3 ? 5.12 : X - u - 0.08, f0 + 0.5, -4.9 + (i % 3) * 0.75], ...Q }); });
      carpet(b, rect(6.2, 8.9, -5.1, -1.9), up + 0.17, P.frescoRed, P.frescoOchre);
      b.loose(() => { b.cyl(0.5, 0.06, P.brickOrange, { at: [7.6, up + 0.32, -3.4], segs: 12 }); b.cyl(0.12, 0.28, P.brickOrange, { at: [7.6, up + 0.38, -3.4], segs: 8, rTop: 0.04 }); });
      // hearth with a pointed hood on the back wall, cupboards beside it, a painted frieze
      b.box(1.3, 0.12, 0.6, stone, { at: [9.1, up, zg + u + 0.3], ...Q });
      b.panel(0.9, 1.0, P.black, { at: [9.1, up + 0.12, zg + u], facing: '+z', depth: 0.03 });
      b.cyl(0.62, 1.0, pl, { at: [9.1, up + 1.05, zg + u + 0.05], segs: 8, rTop: 0.12, ...Q });
      for (const p of [5.7, 6.6]) { b.panel(0.8, 2.0, P.oak, { at: [p, up, zg + u], facing: '+z', depth: 0.06 }); b.panel(0.55, 0.8, blue, { at: [p, up + 1.0, zg + u], facing: '+z', depth: 0.08 }); }
      const frieze = (s: Side, a: number, e: number, at: number) => { const L = e - a, n = Math.round(L / 0.8); b.panel(L, 0.42, tint(P.frescoOchre, 0.14), { at: s.endsWith('z') ? [(a + e) / 2, up + 2.35, at] : [at, up + 2.35, (a + e) / 2], facing: s, depth: 0.03 }); for (let i = 0; i < n; i++) { const p = a + (L * (i + 0.5)) / n; b.panel(0.36, 0.28, i % 2 ? P.frescoRed : P.vineLeaf, { at: s.endsWith('z') ? [p, up + 2.42, at] : [at, up + 2.42, p], facing: s, depth: 0.045, shape: 'circle' }); } };
      frieze('+z', 5.05, X - u, zg + u); frieze('+x', zg + u, zf - u, 5.02); frieze('-x', zg + u, zf - u, X - u);
      // the edge of the middle hall
      carpet(b, rect(2.9, 4.6, -6.4, -3.2), up + 0.02, blue, P.white);
      oilLamp(b, [7.6, up + 0.72, -3.4], 2.8);
    }
    // painted boards under the ceiling of the closed part, seen from below at the cut and in the gallery
    const f = [P.vineLeaf, P.frescoRed, tint(P.frescoOchre, 0.1)];
    const hung = cut ? xc : X;
    for (let i = 0; i < Math.round((hung + X) / 1.5); i++) slab(b, rect(-X + 0.35 + i * 1.5, -X + 1.5 + i * 1.5, zb + 0.35, zg - 0.15), F + H - 0.05, 0.05, f[i % 3]);

    // ---- one wide low roof over all of it, and the chimneys
    hipRoof(b, rect(-X, X, zb, zf), F + H, 2.0, tile, { overhang: 1.45, cutAt: cut ? xc : undefined, soffit: P.oakSilver, pitch: 0.95 });
    const stack = (x: number, z: number, top: number) => { b.box(0.8, top - (cut && x > xc ? F + H : F + H + 0.6), 0.62, brick, { at: [x, cut && x > xc ? F + H : F + H + 0.6, z], ...Q }); b.box(1.0, 0.16, 0.8, tint(brick, 0.06), { at: [x, top - 0.55, z], ...Q }); b.box(0.96, 0.12, 0.76, pl, { at: [x, top, z], ...Q }); b.pyramid(1.0, 0.8, 0.4, tile, { at: [x, top + 0.12, z], ...Q }); };
    stack(-7.9, -7.2, 10.2); stack(-2.4, -7.2, 10.4); stack(1.9, -7.2, 10.4);
    if (!cut) stack(9.1, -7.2, 10.2);
    else { b.box(0.8, 0.5, 0.62, brick, { at: [9.1, F + H - 0.3, -7.75], ...Q }); }

    // ---- the garden: walls, gate, pool, paths, beds, topped cypresses
    const Z1 = 10, gw = 2.4;
    const gate = -4.6;
    wall(b, rect(-11.4, X + 1.0, Z1 - 0.5, Z1), 0, gw, stone, { ...lay(58, '+z'), ops: [hole('+z', gate, 2.2, 2.35), hole('+z', 8.4, 1.1, 2.0)] });
    for (const s of [1, -1]) { wall(b, rect(s > 0 ? 10.9 : -11.4, s > 0 ? 11.4 : -10.9, zf, Z1 - 0.5), 0, gw, stone, { ...lay(26, s > 0 ? '+x' : '-x') }); slab(b, s > 0 ? rect(10.85, 11.45, zf, Z1 - 0.5) : rect(-11.45, -10.85, zf, Z1 - 0.5), gw, 0.1, tile); }
    for (const [a, e] of [[-11.45, gate - 1.2], [gate + 1.2, 11.45]] as const) slab(b, rect(a, e, Z1 - 0.55, Z1 + 0.05), gw, 0.1, tile);
    for (const s of [1, -1]) { b.box(0.45, 3.0, 0.7, P.porosStone, { at: [gate + s * 1.3, 0, Z1 - 0.25], ...Q }); b.box(1.0, 2.5, 0.08, wood, { at: [gate + s * 1.0, 0.03, Z1 - 0.95], rotY: s * -1.35, ...Q }); }
    b.box(3.2, 0.3, 0.75, P.porosStone, { at: [gate, 3.0, Z1 - 0.25], ...Q });
    tiles(b, rect(gate - 1.6, gate + 1.6, Z1 - 0.7, Z1 + 0.2), 3.3, 0.5, tile, { overhang: 0.25, wall: pl });
    b.box(0.95, 1.95, 0.08, wood, { at: [8.4, 0, Z1 - 0.3], ...Q });
    for (const s of [1, -1]) slab(b, s > 0 ? rect(X, 10.95, zf - 0.5, zf) : rect(-10.95, -X, zf - 0.5, zf), 0, gw, stone);
    const inner = 5.0;
    wall(b, rect(inner, inner + 0.4, zf, Z1 - 0.5), 0, 2.6, pl, { ops: [hole('+x', 0.2, 1.1, 2.0)] });
    slab(b, rect(inner - 0.06, inner + 0.46, zf, Z1 - 0.5), 2.6, 0.1, tile);
    const g = new Flat(), soil = mix(P.terraRossa, P.winterGrass, 0.35);
    g.rect(tint(P.wadiGravel, 0.03), 0, -10.9, inner, zf, Z1 - 0.5).rect(tint(P.fieldStone, 0.06), 0, inner + 0.4, 10.9, zf, Z1 - 0.5);
    for (const [x0, x1, z0, z1] of [[-10.4, -8.8, 0.2, 9.0], [-0.6, 4.6, 0.6, 2.2], [-0.6, 4.6, 6.4, 9.0]] as const) g.rect(soil, 1, x0, x1, z0, z1).frame(tint(P.porosStone, 0.02), 2, x0, x1, z0, z1, 0.14);
    g.put(b, [0, 0.03, 0]);
    const pool = rect(-7.2, -2.0, 2.7, 5.7);
    slab(b, inset(pool, 0.3), 0, 0.3, P.water); rim(b, pool, 0, 0.48, 0.36, P.marble);
    b.cyl(0.09, 0.75, P.marble, { at: [-4.6, 0.28, 4.2], segs: 7 }); b.lathe([[0.06, 0], [0.42, 0.14], [0.46, 0.2], [0.3, 0.16]], P.marble, { at: [-4.6, 1.0, 4.2], segs: 10 });
    b.collider(5.2, 3.0, { at: [-4.6, 0, 4.2] });
    const cyp = (x: number, z: number, hh: number) => { b.cyl(0.12, 0.7, P.bark, { at: [x, 0, z], segs: 5 }); b.cyl(0.5, hh * 0.45, P.cypress, { at: [x, 0.5, z], segs: 7, rTop: 0.62 }); b.cyl(0.62, hh * 0.55, tint(P.cypress, 0.02), { at: [x, 0.5 + hh * 0.45, z], segs: 7, rTop: 0.4 }); };
    b.lasting(() => { for (const [x, z, hh] of [[-10.2, 1.4, 4.4], [-9.6, 4.6, 4.0], [-9.6, 7.8, 4.6], [1.2, 1.4, 4.1], [3.6, 1.4, 4.5]] as const) cyp(x, z, hh); });
    for (const [x, z] of [[0.6, 7.7], [3.2, 7.7]] as const) b.tree(2.8, { kind: 'round', color: P.citrusLeaf, at: [x, 0, z] });
    // the women's court: kitchen with its own chimney, a well, jars
    wall(b, rect(8.0, 10.9, 3.6, 7.4), 0, 2.4, stone, { manner: 'plain', ops: [op('-x', 5.5, 0.9, 1.9, 0, { color: P.oakDark })] });
    tiles(b, rect(7.9, 10.9, 3.5, 7.5), 2.4, 0.8, tile, { form: 'shed', high: '+x', overhang: 0.2, wall: stone });
    b.box(0.6, 1.8, 0.5, brick, { at: [10.4, 2.8, 4.4], ...Q });
    b.cyl(0.55, 0.7, stone, { at: [6.8, 0.03, 2.0], segs: 10 }); b.cyl(0.4, 0.02, SHADE, { at: [6.8, 0.74, 2.0], segs: 10 });
    b.collider(1.1, 1.1, { at: [6.8, 0, 2.0] });
    for (let i = 0; i < 3; i++) jar(b, [7.6 - i * 0.6, 0.05, 6.2 + i * 0.4], 0.8, tint(P.terracotta, i * 0.03));
    oilLamp(b, [gate + 1.3, 2.0, Z1 + 0.16], 2.4); oilLamp(b, [1.6, 2.5, zf + 0.12], 2.4);
  },
};
