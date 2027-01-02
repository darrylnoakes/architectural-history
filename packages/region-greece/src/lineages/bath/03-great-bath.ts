import { P, mix, orderSize, tint, type BuildingDef, type Vec3 } from '@ah/kit';
import { Q, SHADE, barrelX, bx, flats, floors, heap, oilLamp, pilae, pool, prism, quads, rounds, shell, smoke, solid, stokeHole, wall } from './shared';

/*
 * 32 x 34 m of a larger block, the street at +Z. In front the court, its back wall a curve cut into the building; behind
 * that the cold hall under a barrel vault lying across; behind the hall the warm room (left) and the hot room (right)
 * under domes, and at the very back the furnace yard. Cut open, everything to the right of x = 1.6 is taken down to
 * about a metre, so that the left half shows the vault in section and the right half the plan with its raised floor.
 */
const CX = 1.6; // the cut
const ZC = 15, RC = 11.6, A = (70 * Math.PI) / 180, N = 9; // centre and radius of the curved front, half its sweep, bays
const E = 16, ZF = 16.4, HZ1 = 3.2, HZ0 = -4.6, BZ = -13.2, ZE = -16.8; // sides, street, hall, back of the rooms, yard
const HX = 12, MASS = 9.15, HH = 7.9; // half the hall, height of the front block, springing of the hall
const P1 = 0.6, C1 = 3.9, E1 = 0.75, C2 = 3, E2 = 0.65; // podium, lower columns and beam, upper ones
const FL = 0.3, HOT = 1.05; // floors: the cold hall, the heated rooms
const ang = (i: number) => -A + (i * 2 * A) / N;
const on = (a: number, r: number): [number, number] => [Math.sin(a) * r, ZC - Math.cos(a) * r];

export const greatBath: BuildingDef = {
  id: 'great-bath',
  name: 'Great public bath',
  style: 'Roman imperial',
  date: 'about 200',
  summary:
    'Under the emperors a rich town was judged by its baths. This one put a front of coloured marble, two storeys high, on a plain body of concrete and brick. ' +
    'Behind it one moved from a cold hall with pools to a warm room and a hot one. Fires in the yard sent smoke under floors that stand on little brick stacks, and up through hollow walls. ' +
    'Vaults and domes of concrete carried the wide rooms, since steam rots timber. Entry was cheap or free, and in some baths women came in the morning and men after noon.',
  materials: ['brick-faced concrete', 'marble, white and coloured', 'fired brick and tile', 'waterproof plaster', 'black and white mosaic'],
  influences: ['roman-colony'],
  modelledOn:
    'The Great Bath on the Lechaion Road at Corinth, last dug in 1968 and published by Jane Biers in 1985. It stood out in the town from the early third century AD. Found there were an entrance court with a marble front in two storeys, three main rooms and working spaces round them, and much was never cleared. ' +
    'The curve of the front, the order of the rooms, the domes and all heights are assumed here. The mosaic is of the kind found in the bath at Isthmia, about AD 150.',
  lookFor: [
    { label: 'Marble front in two storeys', note: 'Columns, beams and coloured slabs are a skin, hung on a wall of brick and concrete. Statues stood in such fronts; they are shown here as plain draped figures.', at: [-7.6, 6.2, 5.4] },
    { label: 'Barrel vault', note: 'Concrete laid over a timber mould. It roofs the cold hall without a single column inside.', at: [-6, 11.1, -0.7] },
    { label: 'Cold hall (frigidarium)', note: 'The largest room, with a pool of cold water at each end for a last plunge.', at: [9.6, 1.1, -0.7] },
    { label: 'Sea creatures', note: 'Black shapes on white ground, laid in small stones. The hall at Isthmia has a great floor of sea gods and beasts; this is a small patch in its manner.', at: [4.6, 0.6, 0.4] },
    { label: 'Raised floor (hypocaust)', note: 'Part of the hot floor is up. The smoke passed between brick stacks and warmed the slabs above.', at: [4, 0.9, -6.4] },
    { label: 'Furnace yard', note: 'Slaves fed the fires from behind, out of the bathers’ sight.', at: [6.8, 1.2, -14.6] },
  ],
  build(b) {
    const cut = b.cutaway, brick = mix(P.brickRed, P.stucco, 0.3), conc = tint(P.concrete, 0.04), plaster = mix(P.stucco, P.brickRed, 0.12), marble = P.marble;
    const low = cut ? 1.35 : 99, xr = cut ? CX : HX; // how high things stand right of the cut, and where roofs end
    const pave = mix(P.marble, P.paving, 0.4);

    // ---- floors
    floors(b, [[-E, E, HZ1, ZF]], 0.05, tint(P.paving, 0.02));
    bx(b, -HX, HX, 0, FL, HZ0, HZ1 + 0.4, pave);
    floors(b, [[-E, E, ZE, BZ]], 0.04, tint(P.rendzinaSoil, -0.05));
    floors(b, [[HX, E, BZ, HZ1], [-E, -HX, BZ, HZ1]], 0.04, tint(P.rendzinaSoil, 0.02));

    // ---- the front block: a mass hollowed by the curve
    const arc = (i0: number, i1: number, r: number, k = 2) => Array.from({ length: (i1 - i0) * k + 1 }, (_, j) => on(ang(i0 + j / k), r));
    const left = [...arc(0, 5, RC, 1)], endL = on(-A, RC), endR = on(A, RC), pr = on(ang(5), RC);
    prism(b, [[-E, HZ1], [-E, ZF], [endL[0], ZF], ...left, [pr[0], HZ1]], 0, MASS - 0.12, brick);
    prism(b, [[-E, HZ1], [-E, ZF], [endL[0], ZF], ...left, [pr[0], HZ1]], MASS - 0.12, MASS, conc);
    const right: [number, number][] = [[pr[0], HZ1], ...arc(5, N, RC, 1), [endR[0], ZF], [E, ZF], [E, HZ1]];
    if (!cut) { prism(b, right, 0, MASS - 0.12, brick); prism(b, right, MASS - 0.12, MASS, conc); }
    else {
      // the rooms behind the right half of the curve, taken down: benches where people undressed
      const inner = arc(5, N, RC, 1), outer = arc(5, N, RC + 0.8, 1).reverse();
      prism(b, [...inner, ...outer], 0, low, brick);
      bx(b, endR[0], endR[0] + 0.8, 0, low, endR[1], ZF, brick);
      bx(b, E - 0.7, E, 0, low, HZ1, ZF, brick);
      bx(b, endR[0] + 0.8, E - 0.7, 0, low, ZF - 0.7, ZF, brick);
      bx(b, endR[0] + 0.8, E - 0.7, 0, low, 9.6, 10.1, brick);
      prism(b, [...outer.slice(0, -1).reverse(), [endR[0] + 0.8, ZF - 0.7], [E - 0.7, ZF - 0.7], [E - 0.7, HZ1], [outer[outer.length - 1][0], HZ1]], 0.02, 0.12, pave);
      bx(b, E - 1.2, E - 0.7, 0.12, 0.6, HZ1 + 0.5, 9.2, plaster);
      bx(b, E - 1.2, E - 0.7, 0.12, 0.6, 10.5, ZF - 1, plaster);
      for (const [z, c] of [[5, 0xe6dcc8], [6.6, 0x9a5a4a], [8.2, 0xd8cbb0], [12, 0x8a93a0]]) b.box(0.45, 0.2, 0.5, c, { at: [E - 0.95, 0.6, z], ...Q });
    }
    b.sym((s) => solid(b, Math.min(s * E, s * endR[0]), Math.max(s * E, s * endR[0]), HZ1, ZF));
    for (let i = 1; i < N - 1; i++) if (i !== 4) { const [x, z] = on(ang(i + 0.5), RC); solid(b, x - 1.7, x + 1.7, HZ1, Math.max(z, HZ1 + 0.4)); }
    // cornice along the roof edge and the street face
    const rim = (i0: number, i1: number, r0: number, r1: number, y0: number, y1: number, c: number) => prism(b, [...arc(i0, i1, r0, 1), ...arc(i0, i1, r1, 1).reverse()], y0, y1, c);
    b.sym((s) => {
      if (cut && s > 0) return;
      const x0 = Math.min(s * E, s * endR[0]), x1 = Math.max(s * E, s * endR[0]);
      bx(b, x0, x1, 0, 0.9, ZF, ZF + 0.12, marble);
      bx(b, x0 - 0.02, x1 + 0.02, MASS - 0.45, MASS + 0.1, ZF, ZF + 0.25, marble);
      rounds(b, [[0, 1.4, 2.1, 3.2]], 'arch', tint(marble, -0.02), [(x0 + x1) / 2, 0, ZF], '+z', 0.02);
      rounds(b, [[0, 1.4, 1.6, 2.9]], 'arch', mix(P.marbleRed, marble, 0.35), [(x0 + x1) / 2, 0, ZF], '+z', 0.03);
      flats(b, [[0, 5.5, 3, 2.4]], tint(marble, -0.02), [(x0 + x1) / 2, 0, ZF], '+z', 0.02);
      flats(b, [[0, 5.8, 2.4, 1.8]], mix(P.marbleGreen, marble, 0.45), [(x0 + x1) / 2, 0, ZF], '+z', 0.04);
      // the plain long side: two rows of brick arches, the upper ones open
      const f = s > 0 ? '+x' : '-x', zs = [5.6, 9.8, 14];
      rounds(b, zs.map((z) => [-s * z, 0.6, 2.6, 4]), 'arch', tint(brick, -0.05), [s * E, 0, 0], f, 0.02);
      rounds(b, zs.map((z) => [-s * z, 5.7, 1.8, 2.2]), 'arch', tint(brick, -0.07), [s * E, 0, 0], f, 0.02);
      rounds(b, zs.map((z) => [-s * z, 5.9, 1.2, 1.8]), 'arch', SHADE, [s * E, 0, 0], f, 0.04);
    });

    // ---- the marble front: podium, two orders, beams, coloured bays
    const parts: [number, number][] = cut ? [[0, 4], [5, N]] : [[0, 4], [5, N]];
    for (const [i0, i1] of parts) rim(i0, i1, RC - 1.2, RC, 0, cut && i0 > 0 ? 0.6 : P1, marble);
    const last = cut ? 5 : N, y1 = P1 + C1, y2 = y1 + E1, y3 = y2 + 0.35, y4 = y3 + C2;
    rim(0, last, RC - 1.12, RC, y1, y2 - 0.22, tint(marble, -0.03));
    rim(0, last, RC - 1.3, RC, y2 - 0.22, y2, marble);
    rim(0, last, RC - 1.0, RC, y4, y4 + E2 - 0.2, tint(marble, -0.03));
    rim(0, last, RC - 1.25, RC + 0.3, y4 + E2 - 0.2, y4 + E2, marble);
    const s1 = orderSize(C1, { order: 'corinthian' }).r, s2 = orderSize(C2, { order: 'corinthian' }).r;
    const shafts = [mix(P.marbleGreen, marble, 0.25), tint(marble, 0.02), P.marbleRed];
    for (let i = 0; i <= N; i++) {
      const a = ang(i), [x, z] = on(a, RC - 0.68);
      const c = shafts[Math.min(i, N - i) % 3];
      if (cut && i > 5) { b.cyl(s1, 0.6, c, { at: [x, 0.6, z], segs: 8, ...Q }); continue; }
      b.orderColumn(s1, C1, c, { at: [x, P1, z], order: 'corinthian', detail: 'low' });
      b.orderColumn(s2, C2, tint(marble, -0.01), { at: [x, y3, z], order: 'corinthian', detail: 'low' });
    }
    const slabs = [P.marbleYellow, P.marbleGreen, P.marbleRed];
    for (let i = 0; i < last; i++) {
      const a = ang(i + 0.5), flat = RC * Math.cos(A / N), [x, z] = on(a, flat);
      b.group({ at: [x, 0, z], rotY: -a }, () => {
        const k = Math.min(i, N - 1 - i) % 3, w = 2 * RC * Math.sin(A / N) - 0.7;
        const at0: Vec3 = [0, 0, 0];
        if (i === 4) {
          flats(b, [[0, 0.05, 1.7, 3.3]], SHADE, at0, '+z', 0.06);
          b.sym((s) => b.box(0.28, 3.4, 0.2, marble, { at: [s * 1, 0, 0.1], ...Q }));
          b.box(2.5, 0.4, 0.3, marble, { at: [0, 3.4, 0.1], ...Q });
        } else {
          flats(b, [[0, P1, w, C1]], mix(marble, slabs[k], 0.22), at0, '+z', 0.03);
          flats(b, [[0, P1 + 0.25, 1.5, 0.5]], slabs[(k + 1) % 3], at0, '+z', 0.05);
          rounds(b, [[0, P1 + 0.9, 1.4, 2.6]], 'arch', tint(slabs[k], 0.02), at0, '+z', 0.05);
          if (i % 2) {
            // a statue: a plain draped block
            b.lasting(() => {
              b.box(0.8, 0.5, 0.55, marble, { at: [0, P1, 0.5], ...Q });
              b.cyl(0.3, 1.35, tint(marble, 0.02), { at: [0, P1 + 0.5, 0.5], rTop: 0.2, segs: 6, ...Q });
              b.sphere(0.16, tint(marble, 0.02), { at: [0, P1 + 1.98, 0.5], segs: 6, ...Q });
            });
          }
        }
        flats(b, [[0, y3, w, C2]], mix(marble, slabs[(k + 2) % 3], 0.25), at0, '+z', 0.03);
        flats(b, [[0, y3 + 0.7, 1.25, 1.6]], i === 4 ? SHADE : slabs[(k + 1) % 3], at0, '+z', 0.05);
      });
    }

    // ---- the cold hall
    const hallWall = (axis: 'x' | 'z', c: number, a0: number, a1: number, h: number, holes: { at: number; w: number; h: number }[] = []) => wall(b, axis, c, a0, a1, h, 0.9, brick, holes);
    const doors = [{ at: 0, w: 1.7, h: 3.35 }];
    hallWall('x', HZ1 - 0.45, -HX, cut ? CX : HX, HH, doors);
    const warm = { at: -4, w: 1.4, h: 3.2 }, hot = { at: 6.8, w: 1.4, h: 3.2 };
    hallWall('x', HZ0 + 0.45, -HX, cut ? CX : HX, HH, cut ? [warm] : [warm, hot]);
    hallWall('z', -HX + 0.45, HZ0 + 0.9, HZ1 - 0.9, HH);
    if (cut) {
      hallWall('x', HZ1 - 0.45, CX, HX, 0.95);
      hallWall('x', HZ0 + 0.45, CX, HX, low, [{ ...hot, h: 9 }]);
      hallWall('z', HX - 0.45, HZ0 + 0.9, HZ1 - 0.9, low);
    } else hallWall('z', HX - 0.45, HZ0 + 0.9, HZ1 - 0.9, HH);
    const hz = (HZ0 + HZ1) / 2, hd = HZ1 - HZ0;
    barrelX(b, hz, -HX, xr, HH, hd, 3.3, conc, { t: 0.55, n: 12 });
    // the end walls under the vault, each with a great half-round window in three lights
    for (const s of cut ? [-1] : [-1, 1]) {
      barrelX(b, hz, s < 0 ? -HX + 0.06 : HX - 0.6, s < 0 ? -HX + 0.6 : HX - 0.06, HH, hd - 0.2, 3.2, brick, { lid: true, n: 12 });
      const f = s < 0 ? '-x' : '+x';
      rounds(b, [[0, HH + 0.1, 5, 2.4]], 'arch', P.windowDark, [s * HX, 0, hz], f, 0.02);
      for (const x of [-0.85, 0.85]) flats(b, [[x, HH + 0.1, 0.3, 2.15]], brick, [s * HX, 0, hz], f, 0.05);
    }
    if (cut) {
      flats(b, [[0, FL, 5.6, 1.6]], P.marbleGreen, [-HX + 0.9, 0, hz], '+x', 0.03);
      pool(b, HX - 4.4, HX - 0.9, HZ0 + 0.9, HZ1 - 0.9, FL, 0.75, marble, 0.35);
      b.stairs(1.8, 0.5, 0.6, 3, marble, { at: [HX - 4.7, FL, hz], rotY: -Math.PI / 2 });
      pool(b, -HX + 0.9, -HX + 4.4, HZ0 + 0.9, HZ1 - 0.9, FL, 0.75, marble, 0.35);
      seaCreatures(b, 4.4, hz, FL + 0.02);
    } else seaCreatures(b, 4.4, hz, FL + 0.02);

    // ---- the warm room (left) and the hot room (right)
    const wx = -4.2, WH = 5.6, HHt = 6.3, hx = 6.8, zc = (HZ0 + BZ) / 2;
    wall(b, 'x', BZ + 0.45, -HX, CX, WH, 0.9, brick);
    wall(b, 'z', -HX + 0.45, BZ + 0.9, HZ0, WH, 0.9, brick);
    wall(b, 'z', CX - 0.45, BZ + 0.9, HZ0, cut ? low : HHt, 0.9, brick, [{ at: zc, w: 1.2, h: 9 }]);
    if (!cut) bx(b, CX - 0.9, CX, 4, HHt, zc - 0.6, zc + 0.6, brick);
    if (cut) {
      // the dome of the warm room rests on this wall: it is left standing behind the door line
      bx(b, CX - 0.9, CX, low, WH, BZ, zc - 0.6, brick);
    }
    const R1 = 3.9;
    const slab = (x0: number, x1: number, x: number, r: number, y: number) => {
      const p: [number, number][] = Array.from({ length: 13 }, (_, i) => [x - Math.cos((i / 12) * Math.PI) * r, zc - Math.sin((i / 12) * Math.PI) * r]);
      prism(b, [[x0, zc], [x0, BZ], [x1, BZ], [x1, zc], ...p.slice().reverse()], y, y + 0.35, conc);
      const q: [number, number][] = p.map(([u, v]) => [u, 2 * zc - v]);
      return () => prism(b, [[x0, zc], ...q, [x1, zc], [x1, HZ0], [x0, HZ0]], y, y + 0.35, conc);
    };
    const back = { start: Math.PI / 2, sweep: Math.PI }, fore = { start: -Math.PI / 2, sweep: Math.PI };
    const dome = (x: number, r: number, y: number, front: boolean) => {
      for (const p of front ? [back, fore] : [back]) {
        b.lathe([[r + 0.45, 0], [r + 0.45, 0.7], [r + 0.2, 0.7], [r + 0.2, 1.15], [r - 0.1, 1.15]], brick, { at: [x, y + 0.3, zc], segs: 8, ...p, ...Q });
        shell(b, [x, y + 1.4, zc], r, 0.62, conc, { ...p, segs: 9, eye: 0.6 });
        b.lathe([[0.85, -0.1], [0.85, 0.25], [0.6, 0.25], [0.6, -0.1]], brick, { at: [x, y + 1.4 + r * 0.62, zc], segs: 6, ...p, ...Q });
      }
    };
    const frontSlab = slab(-HX, CX, wx, R1, WH);
    if (!cut) frontSlab();
    dome(wx, R1, WH, !cut);
    if (!cut) {
      wall(b, 'x', BZ + 0.45, CX, HX, HHt, 0.9, brick);
      wall(b, 'z', HX - 0.45, BZ + 0.9, HZ0, HHt, 0.9, brick);
      slab(CX, HX, hx, 4.1, HHt)();
      dome(hx, 4.1, HHt, true);
      flats(b, [[-1.4, 3, 1, 1.9], [1.4, 3, 1, 1.9]], P.windowDark, [HX, 0, zc], '+x', 0.03);
    } else {
      wall(b, 'x', BZ + 0.45, CX, HX, low + 0.5, 0.9, brick);
      wall(b, 'z', HX - 0.45, BZ + 0.9, HZ0, low, 0.9, brick);
      // the hot floor: the front part is up, the pillars bare
      const x0 = CX, x1 = HX - 0.9, z0 = BZ + 0.9, z1 = HZ0, zm = -8;
      floors(b, [[x0, x1, z0, z1], [x0 - 0.9, x0, zc - 0.7, zc + 0.7]], 0.05, P.mosaicBlack);
      pilae(b, x0, 5.6, zm, z1, HOT - 0.2, brick, 0.8);
      bx(b, x0, x1, HOT - 0.2, HOT, z0, zm, pave);
      bx(b, 5.6, x1, HOT - 0.2, HOT, zm, z1, pave);
      bx(b, 2.4, 4, HOT - 0.18, HOT - 0.08, zm, zm + 1.6, brick);
      pool(b, 4.6, 9.4, z0 + 0.05, z0 + 2, HOT, 0.7, marble);
      b.lathe([[0.32, 0], [0.18, 0.2], [0.2, 0.6], [0.8, 0.85], [0.6, 0.8], [0, 0.78]], marble, { at: [9.6, HOT, -6.6], segs: 10, ...Q });
      // the warm room: floor, a bench, hollow tiles on the wall
      bx(b, -HX + 0.9, CX - 0.9, HOT - 0.2, HOT, BZ + 0.9, HZ0, pave);
      bx(b, -HX + 0.9, CX - 0.9, HOT, HOT + 0.45, BZ + 0.9, BZ + 1.4, marble);
    }
    // windows and buttresses of the plain sides
    flats(b, [[0, 3, 1.1, 1.8], [-5, 3, 1.1, 1.8]], P.windowDark, [-HX, 0, -6.4], '-x', 0.03);
    b.sym((s) => { if (!(cut && s > 0)) for (const z of [HZ0 + 0.6, HZ1 - 0.8]) bx(b, Math.min(s * HX, s * (HX + 0.8)), Math.max(s * HX, s * (HX + 0.8)), 0, HH - 0.6, z - 0.6, z + 0.6, tint(brick, -0.03)); });

    // ---- left side: a corridor of the staff; right side: the water tank
    bx(b, -E, -HX, 0, 3.2, BZ + 1, HZ0 - 0.6, tint(brick, -0.02));
    solid(b, -E, -HX, BZ + 1, HZ0 - 0.6);
    quads(b, [[[-E - 0.05, 3.2, HZ0 - 0.4], [-HX, 4, HZ0 - 0.4], [-HX, 4, BZ + 0.8], [-E - 0.05, 3.2, BZ + 0.8]]], P.romanTile);
    prism(b, [[-E, HZ0 - 0.6], [-HX, HZ0 - 0.6], [-HX, BZ + 1], [-E, BZ + 1]], 3.1, 3.2, P.romanTile);
    b.sym((s) => b.extrude([[-2, 0], [2, 0], [2, 0.78]], 0.05, brick, { at: [-14, 3.2, s > 0 ? HZ0 - 0.63 : BZ + 1.03], ...Q }));
    flats(b, [[0, 0, 1.2, 2.2]], SHADE, [-E, 0, -10], '-x', 0.03);
    const th = cut ? 1.9 : 4.4;
    bx(b, HX + 0.3, E - 0.2, 0, th - 0.5, -10.6, -5.2, tint(brick, 0.02));
    solid(b, HX, E, -10.6, -5.2);
    pool(b, HX + 0.3, E - 0.2, -10.6, -5.2, th - 0.5, 0.5, P.cisternPlaster, 0.35);

    // ---- the furnace yard
    wall(b, 'x', ZE + 0.2, -E, E, 2.8, 0.4, tint(brick, 0.03), [{ at: -11, w: 2.2, h: 2.8 }]);
    wall(b, 'z', -E + 0.2, ZE + 0.4, BZ + 1, 2.8, 0.4, tint(brick, 0.03));
    wall(b, 'z', E - 0.2, ZE + 0.4, -10.6, cut ? 1 : 2.8, 0.4, tint(brick, 0.03));
    stokeHole(b, [7, 0, BZ], '-z', 1.3, 1.4, tint(brick, -0.1));
    stokeHole(b, [-4.2, 0, BZ], '-z', 1.1, 1.3, tint(brick, -0.1));
    const copper = mix(P.bronze, P.terracotta, 0.45);
    b.cyl(0.75, 1.7, copper, { at: [10.4, cut ? low + 0.5 : 0, BZ - (cut ? -0.45 : 1)], segs: 10, ...Q });
    b.loose(() => {
      b.beam([2.4, 0.4, ZE + 0.9], [6, 0.4, ZE + 0.9], 0.8, 0.8, tint(P.bark, 0.08), Q);
      for (let i = 0; i < 3; i++) b.log(0.2, 3.4, i % 2 ? P.bark : P.oak, { at: [4.2, 0.8 + (i === 2 ? 0.34 : 0), ZE + 0.7 + (i % 2) * 0.4 + (i === 2 ? 0.2 : 0)], axis: 'x', segs: 6, ...Q });
    });
    heap(b, [13.4, 0, -14.6], 1, 0.55, P.concreteDark);
    for (const [x, y, z] of cut ? [[-7.4, WH, BZ + 0.5], [-1, WH, BZ + 0.5]] : [[-7.4, WH, BZ + 0.5], [-1, WH, BZ + 0.5], [3.2, HHt, BZ + 0.5], [10.4, HHt, BZ + 0.5]]) {
      bx(b, x - 0.35, x + 0.35, y, y + 2, z - 0.35, z + 0.35, brick);
      b.loose(() => { smoke(b, [x, y + 2, z], 0.42, 0xd6d2ca, 3, -0.4); });
    }
    b.sym((s) => { if (!(cut && s > 0)) oilLamp(b, [s * 12.2, 3.1, ZF + 0.2], 2.6, 0.05); });
  },
};

/** A patch of floor in black on white: a wave border, a long-tailed fish and a horse-headed swimmer, all as plain curves. */
function seaCreatures(b: Parameters<BuildingDef['build']>[0], x: number, z: number, y: number) {
  const w = 5, d = 4.6;
  b.mosaicFloor(w, d, { at: [x, y, z], field: 'plain', borders: ['line', 'wave', 'line'], borderW: 0.3, ground: P.mosaicWhite, colors: [P.mosaicBlack] });
  const ink = P.mosaicBlack, h = y + 0.075;
  const body = (cx: number, cz: number, s: number, dir: number) => {
    // a tail in coils, thinning, with a fork at the end; then fins
    const mid = Array.from({ length: 9 }, (_, i): [number, number, number] => [cx + dir * (-1.3 + i * 0.32) * s, cz + Math.sin(i * 1.05) * 0.28 * s, (0.05 + i * 0.028) * s]);
    for (let i = 0; i < 8; i++) { const [a, c, r] = mid[i], [e, f, q] = mid[i + 1]; prism(b, [[a, c + r], [e, f + q], [e, f - q], [a, c - r]], h - 0.02, h, ink); }
    const [tx, tz] = mid[0], [nx, nz, nr] = mid[8];
    prism(b, [[tx, tz], [tx - dir * 0.35 * s, tz - 0.3 * s], [tx - dir * 0.18 * s, tz], [tx - dir * 0.35 * s, tz + 0.3 * s]], h - 0.02, h, ink);
    prism(b, [[nx, nz + nr], [nx + dir * 0.45 * s, nz + 0.05], [nx + dir * 0.4 * s, nz - 0.12 * s], [nx, nz - nr]], h - 0.02, h, ink);
    prism(b, [[mid[5][0], mid[5][1] - mid[5][2]], [mid[4][0], mid[4][1] - 0.55 * s], [mid[6][0], mid[6][1] - mid[6][2]]], h - 0.02, h, ink);
  };
  body(x, z - 0.75, 1, 1);
  body(x + 0.1, z + 0.75, 0.95, -1);
}
