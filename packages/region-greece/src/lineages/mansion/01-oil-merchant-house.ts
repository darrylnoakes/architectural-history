import { P, mix, pithos, tint, type BuildingDef } from '@ah/kit';
import { Flat, Mesh, Q, SHADE, block, hole, inset, jar, oilLamp, op, rect, rim, slab, wall, type Rect, type Side } from './shared';

export const oilMerchantHouse: BuildingDef = {
  id: 'oil-merchant-house',
  name: 'House of the oil jars',
  style: 'Mycenaean',
  date: 'about 1270 BC',
  summary:
    'Below the citadel stands a house built on a terrace of great rough blocks. Its lower floor is a passage with a row of store rooms full of oil jars. The family lives above, behind walls of timber and mud brick, in rooms with painted plaster. ' +
    'The people who dug the model for it called it the house of an oil merchant. Clay tablets found there and in the houses beside it list oil, wool and spices in the script of the palace, so the master may have been an official who looked after palace goods, and not a trader at all. ' +
    'In the open view the upper rooms on the right are taken away, so that the stores can be seen from above.',
  materials: ['rough limestone blocks', 'mud brick laced with timber', 'painted lime plaster', 'earth roof on beams and reeds'],
  modelledOn:
    'The House of the Oil Merchant at Mycenae, one of four houses that stand together outside the citadel. Alan Wace began to dig it for the British School at Athens in 1950, and in 1952 the first Linear B tablets known from Mycenae were found in it. It was built early in the thirteenth century BC and burnt about the middle of it, two or three generations before the last fires of the palaces. ' +
    'The terrace, the lower passage and the stores follow the ruin in general; seven stores and the number of jars are assumed. The upper floor is known only from what fell. Its plan, the hearth, the flat roof and the raised ground behind are restored.',
  influences: ['minoan-court'],
  lookFor: [
    { label: 'Terrace wall', note: 'Unworked blocks with small stones pushed into the gaps, laid without mortar. Later Greeks thought that only the Cyclopes could have lifted such stones, and the name cyclopean has stayed.', at: [-4.5, 1.7, 9.2] },
    { label: 'Row of stores with jars', note: 'Big jars stand in the stores and smaller ones with a false neck, called stirrup jars, were sealed with clay. The clay of many stirrup jars points to Crete.', at: [4.0, 1.2, 3.0] },
    { label: 'Timber in the mud brick', note: 'Beams laid along and across tie the brick together. They may have helped in an earthquake, and they fed the fire that destroyed the house.', at: [-8.6, 4.6, 9.0] },
    { label: 'Painted band', note: 'Plaster painted in red, blue and yellow bands. Painted pieces are found in houses near the citadel; this pattern is a guess.', at: [-9.3, 4.6, 2.2] },
    { label: 'Round hearth', note: 'A plastered hearth between wooden columns that narrow towards the foot, a small version of the king’s hall. None is recorded in this house: it is borrowed from the palaces.', at: [-6.0, 3.4, 2.4] },
  ],
  build(b) {
    const cut = b.cutaway, stone = P.citadelStone, mud = P.mudPlaster, brick = P.mudbrick, wood = P.oakDark;
    const X = 10, F = 2.9, H = 2.8; // half width, level of the upper floor, height of the upper rooms
    const zf = 9, zb = -5;
    // ---- the hill behind: earth to the level of the upper floor, falling away to the back
    const m = new Mesh(), e = -7.6, g = -12.6;
    m.quad([-X, F, -0.2], [X, F, -0.2], [X, F, e], [-X, F, e]);
    m.quad([-X, F, e], [X, F, e], [X - 1.5, 0, g], [-X + 1.5, 0, g]);
    for (const s of [1, -1]) { const a = [s * X, F, e], c = [s * X, 0, e], d = [s * (X - 1.5), 0, g]; s > 0 ? m.tri(a as never, c as never, d as never) : m.tri(a as never, d as never, c as never); }
    b.solid(() => m.add(b, mix(P.terraRossa, P.winterGrass, 0.75)));
    for (let i = 0; i < 9; i++) b.box(1.7, 0.18, 0.62, tint(stone, i % 2 ? 0.02 : -0.03), { at: [-1.4, (i + 1) * (F / 9.4) - 0.1, g + 0.35 + i * 0.55], jitter: false });
    b.collider(X * 2, zf + 0.2 - e + 1.5, { at: [0, 0, (zf + e) / 2 - 0.6] });

    // ---- the terrace of great stones
    b.cyclopean(X * 2, F, 1.1, stone, { at: [0, 0, zf - 0.55], only: ['+z'], stones: 44, seed: 3, openings: [{ side: '+z', x: 6.9, w: 1.25, h: 2.0, through: true, lintel: { h: 0.55, over: 0.6 } }] });
    for (const s of [1, -1]) b.cyclopean(1.0, F, zf - 1.1 - e, stone, { at: [s * (X - 0.5), 0, (zf - 1.1 + e) / 2], only: [s > 0 ? '+x' : '-x'], stones: 20, seed: 5 + s });
    b.box(1.15, 1.95, 0.1, wood, { at: [6.35, 0, 7.6], rotY: 1.2, jitter: false });

    // ---- the lower floor: passage in front, seven stores behind it
    slab(b, rect(-X + 1, X - 1, 0, zf - 1.1), 0, 0.06, mix(P.terraRossa, P.mudPlaster, 0.6));
    const n = 7, t = 0.36, x0 = -X + 1, cell = (X * 2 - 2 - t * (n - 1)) / n, zs = 5.2, back = 0.2;
    const left = (i: number) => x0 + i * (cell + t);
    wall(b, rect(-X + 1, X - 1, -0.5, back), 0, F, stone, { manner: 'rubble', only: ['+z'], stones: 34, course: 0.5, solid: false });
    const split = left(2) + cell + t; // the open view lifts the upper floor to the right of this line
    for (let i = 0; i < n; i++) {
      const a = left(i);
      const shown = !cut || a > split - 0.5;
      if (i) wall(b, rect(a - t, a, back, zs), 0, F - 0.3, brick, { solid: false });
      wall(b, rect(a, a + cell, zs, zs + 0.4), 0, F - 0.3, brick, { solid: false, ops: [hole('+z', a + cell / 2, 1.0, 2.0)] });
      if (!cut || !shown) continue;
      // a clay-lined bench along the back, big jars on the floor
      slab(b, rect(a, a + cell, back, back + 0.75), 0, 0.3, mud);
      for (const [k, dx] of [[0, 0.42], [1, cell - 0.42]] as const) jar(b, [a + dx, 0.3, back + 0.4 + k * 0.02], 0.72, tint(P.terracotta, k ? 0.06 : 0.02));
      b.loose(() => { if (i % 2) pithos(b, [a + 0.65, 0.05, 1.75], i, { h: 1.35 }); else jar(b, [a + 0.65, 0.05, 1.75], 1.35, tint(P.terracotta, -0.05), 8); });
      jar(b, [a + cell - 0.62, 0.05, 1.8], 1.3, tint(P.terracotta, 0.03), 8);
      jar(b, [a + 0.6, 0.05, 3.3], 1.25, tint(P.terracotta, 0.01), 8);
      for (let k = 0; k < 2; k++) stirrup(a + cell - 0.35, 2.75 + k * 0.42, k);
    }
    function stirrup(x: number, z: number, k: number) {
      b.loose(() => { b.lathe([[0.07, 0], [0.17, 0.26], [0.13, 0.36], [0.03, 0.4], [0.05, 0.46]], tint(P.terracotta, k % 2 ? 0.12 : 0.05), { at: [x, 0.05, z], segs: 6 }); });
    }
    if (cut) { oilLamp(b, [6.2, 1.5, 5.75], 2.4); oilLamp(b, [0.6, 1.5, 5.75], 2.4); }

    // ---- the floor between, on beams, and the upper walls of brick in a timber frame
    const upFloor = (r: Rect) => { slab(b, r, F - 0.3, 0.3, tint(mud, -0.04)); };
    const laced = (r: Rect, h: number, face: Side[], ops = [] as ReturnType<typeof op>[]) => {
      wall(b, r, F, h, brick, { ops, upper: { from: 0.5, color: mud }, only: face, manner: 'plain' });
      // beams along the wall and posts, flush in the plaster: timber, which a ruin does not keep
      const alongX = r.x1 - r.x0 > r.z1 - r.z0;
      b.loose(() => { for (const s of face) {
        const out = s === '+z' ? r.z1 : s === '-z' ? r.z0 : s === '+x' ? r.x1 : r.x0, sg = s[0] === '+' ? 1 : -1, a = alongX ? r.x0 : r.z0, c = alongX ? r.x1 : r.z1, L = c - a;
        const put = (p: number, y: number, w: number, hh: number) => { if (s.endsWith('z')) b.box(w, hh, 0.08, wood, { at: [p, y, out + sg * 0.01], jitter: false }); else b.box(0.08, hh, w, wood, { at: [out + sg * 0.01, y, p], jitter: false }); };
        for (const y of [0.5, 1.95]) if (h > y + 0.2) { let from = a; for (const q of ops.filter((q) => q.s === s && (q.sill ?? 0) < y + 0.16 && (q.sill ?? 0) + q.h > y).sort((u, v) => u.p - v.p)) { put((from + q.p - q.w / 2) / 2, F + y, q.p - q.w / 2 - from, 0.16); from = q.p + q.w / 2; } put((from + c) / 2, F + y, c - from, 0.16); }
        const k = Math.max(2, Math.round(L / 2.4));
        for (let i = 0; i <= k; i++) { const p = a + 0.1 + ((L - 0.2) * i) / k; if (!ops.some((q) => q.s === s && Math.abs(q.p - p) < q.w / 2 + 0.1)) put(p, F + 0.5, 0.18, h - 0.5); }
      } });
    };
    const win = (s: Side, p: number) => op(s, p, 0.7, 0.65, 1.2, { color: SHADE, reveal: 0.25 });
    const T = 0.55, xs = split - 0.36; // wall of the upper rooms along the cut
    const hall = rect(-X + 0.2, xs + 0.36, 0, zf - 0.2);
    const lowH = 0.8;
    upFloor(rect(-X + 0.2, xs + 0.36, 0, zf - 0.15));
    if (!cut) upFloor(rect(xs + 0.36, X - 0.2, 0, zf - 0.15));
    slab(b, rect(-X + 0.2, X - 0.2, zb, 0), F - 0.02, 0.06, tint(mud, -0.04));
    // the hall over the first stores
    laced(rect(-X + 0.2, xs + 0.36, hall.z1 - T, hall.z1), cut ? 1.0 : H, ['+z'], cut ? [] : [win('+z', -7.8), win('+z', -4.4)]);
    laced(rect(-X + 0.2, -X + 0.2 + T, zb, hall.z1 - T), H, ['-x'], [win('-x', 5.5), win('-x', -2.6)]);
    wall(b, rect(xs - 0.09, xs + 0.36, 0, hall.z1 - T), F, cut ? lowH : H, mud, { ops: [hole('+x', 1.2, 1.0, 2.0)] });
    wall(b, rect(-X + 0.2 + T, xs + 0.36, -0.45, 0), F, H, mud, { ops: [hole('+z', -6.0, 1.3, 2.1)] });
    // the rooms on the right
    if (!cut) {
      laced(rect(xs + 0.36, X - 0.2, hall.z1 - T, hall.z1), H, ['+z'], [-0.2, 3.2, 6.6].map((p) => win('+z', p)));
      laced(rect(X - 0.2 - T, X - 0.2, zb + T, hall.z1 - T), H, ['+x'], [win('+x', 5.5), win('+x', -2.6)]);
    } else laced(rect(X - 0.2 - T, X - 0.2, zb + T, 0), H, ['+x'], [win('+x', -2.6)]);
    laced(rect(-X + 0.2 + T, X - 0.2, zb, zb + T), H, ['-z'], [hole('-z', -1.4, 1.5, 2.1), win('-z', -7), win('-z', 3.6), win('-z', 7.2)]);
    // back rooms, seen in the open view with their roof off
    wall(b, rect(xs + 0.36, X - 0.2 - T, -0.45, 0), F, cut ? lowH : H, mud, { ops: [hole('+z', 0, 1.0, 2.0), hole('+z', 6, 1.0, 2.0)] });
    for (const x of [-3.4, 2.6]) wall(b, rect(x, x + 0.4, zb + T, -0.45), F, H, mud, { ops: [hole('+x', -1.6, 1.0, 2.0)] });

    // ---- the hall: hearth, columns, painted walls
    if (cut) {
      const cx = -5.95, cz = 4.3, fy = F + 0.02;
      slab(b, rect(-X + 0.2 + T, xs - 0.09, 0, hall.z1 - T), F, 0.03, P.stucco);
      b.megaronHearth(0.75, { at: [cx, fy, cz], h: H - 0.05, spacing: 2.7, colR: 0.13 });
      const band = (face: Side, from: number, to: number, at: number) => {
        const p = (c: number, y: number, h: number, d: number) => b.panel(to - from, h, c, { at: face.endsWith('z') ? [(from + to) / 2, F + y, at] : [at, F + y, (from + to) / 2], facing: face, depth: d });
        p(P.stucco, 0.03, H - 0.1, 0.02); p(tint(P.frescoOchre, 0.06), 0.03, 0.55, 0.03); p(P.frescoRed, 1.45, 0.12, 0.035); p(P.egyptianBlue, 1.57, 0.32, 0.035); p(P.frescoRed, 1.89, 0.12, 0.035);
        const n = Math.max(2, Math.round((to - from) / 0.9));
        for (let i = 0; i < n; i++) { const q = from + ((to - from) * (i + 0.5)) / n; b.panel(0.26, 0.26, P.stucco, { at: face.endsWith('z') ? [q, F + 1.61, at] : [at, F + 1.61, q], facing: face, depth: 0.045, shape: 'circle' }); }
      };
      band('+x', 0, hall.z1 - T, -X + 0.2 + T);
      band('+z', -X + 0.2 + T, -6.75, 0); band('+z', -5.25, xs - 0.1, 0);
      const f = new Flat();
      for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2 === 0) f.rect(tint(P.frescoOchre, 0.14), 0, -9.1 + i * 1.55, -7.6 + i * 1.55, 0.1 + j * 1.6, 1.65 + j * 1.6);
      f.put(b, [0, F + 0.045, 0]);
      b.loose(() => {
        b.box(0.8, 0.45, 0.7, P.oak, { at: [-3.6, F + 0.04, cz], jitter: false });
        b.box(0.12, 0.6, 0.7, P.oak, { at: [-3.26, F + 0.49, cz], jitter: false });
      });
      // the writing room and a bedroom in the back
      band('+z', -2.9, 2.5, zb + T);
      b.loose(() => {
        b.box(1.5, 0.7, 0.55, P.oak, { at: [0.6, F + 0.04, -3.9], jitter: false });
        for (let i = 0; i < 5; i++) b.box(0.2, 0.03, 0.08, P.mudbrick, { at: [0.1 + i * 0.25, F + 0.74, -3.9], jitter: false });
        b.box(1.9, 0.4, 0.95, P.oakDark, { at: [7.9, F + 0.04, -3.7], jitter: false });
        b.box(1.8, 0.12, 0.85, P.stucco, { at: [7.9, F + 0.44, -3.7], jitter: false });
        for (let i = 0; i < 4; i++) stirrupUp(3.5 + i * 0.4);
      });
      oilLamp(b, [1.2, F + 0.74, -3.9], 2.4);
      b.light([cx, F, cz], 3.5, 0xff9a50);
    }
    function stirrupUp(x: number) { b.lathe([[0.07, 0], [0.17, 0.26], [0.13, 0.36], [0.05, 0.46]], tint(P.terracotta, 0.08), { at: [x, F + 0.04, -4.1], segs: 6 }); }

    // ---- low earth roofs on beams
    const y = F + H, earth = mix(P.mudPlaster, P.terraRossa, 0.25);
    const roof = (r: Rect) => { slab(b, r, y, 0.34, mud); slab(b, inset(r, 0.05), y + 0.34, 0.03, earth); rim(b, r, y + 0.34, 0.16, 0.3, tint(mud, 0.02)); };
    const ends = (from: number, to: number, z: number, k: number) => { for (let i = 0; i < k; i++) b.box(0.17, 0.17, 0.4, wood, { at: [from + ((to - from) * (i + 0.5)) / k, y + 0.05, z], jitter: false }); };
    if (!cut) {
      roof(rect(-X + 0.05, X - 0.05, zb - 0.15, zf - 0.05));
      ends(-X, X, zf - 0.05, 12); ends(-X, X, zb - 0.15, 12);
      // the clay pipe over the hearth
      b.cyl(0.32, 0.75, P.terracotta, { at: [-5.95, y + 0.37, 4.3], segs: 10 });
      b.cyl(0.4, 0.1, tint(P.terracotta, -0.05), { at: [-5.95, y + 1.1, 4.3], segs: 10 });
      for (let i = 0; i < 5; i++) b.box(0.5, 0.05, 0.36, tint(P.mudbrick, i % 2 ? 0.05 : 0), { at: [4.0 + i * 0.7, y + 0.37, 2.4], ...Q });
    }
    // ---- outside: loading at the lower door
    b.loose(() => {
      pithos(b, [8.6, 0, 9.9], 0.4, { h: 1.2, lid: true });
      for (let i = 0; i < 3; i++) b.lathe([[0.07, 0], [0.18, 0.28], [0.13, 0.38], [0.05, 0.48]], tint(P.terracotta, 0.06), { at: [4.9 + i * 0.45, 0, 9.75], segs: 6 });
    });
    block(b, rect(8.2, 9.0, 9.5, 10.3));
  },
};
