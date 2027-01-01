import { P, tint, type BuildingDef } from '@ah/kit';
import { Bag, Paint, blackTop, boxes, faceHoles, floor, hash, oilLamp, pitWalls, turned, type Bx, type V } from './shared';

/*
 * The piece of cliff fills x -13 to 13 and z -18 to about -4.5, and is about 13.2 m high. The planner sets
 * it against the escarpment. Floors are at y = 1.2, the terrace runs from the cliff to z = 5 and the causeway
 * goes down to the ground at z = 17.8. In the cutaway all rock with x > 2.6 is taken away.
 */
const FL = 1.2, TOP = 13.2, CUT = 2.6;
const FX = 5.6, FY = 7.4; // the dressed face: half its width, and its top
const PX = 3.6, PTOP = 5.1, PZ1 = -7.8; // the porch
const CX = 4.2, CZ0 = -8.6, CZ1 = -16.6, SPR = 5.35; // the chapel, and the springing of its ceiling
const XS = [-13, -10.8, -8.2, -FX, -CUT, 0, CUT, FX, 8.2, 10.8, 13], YS = [0, 1.7, 3.4, 5.4, FY, 8.9, 10.4, 11.9, TOP];
const NI = XS.length - 1, NJ = YS.length - 1;
const face = (y: number) => -5 - 0.06 * y; // plane of the dressed face

export const rockTomb: BuildingDef = {
  id: 'rock-tomb',
  name: 'Governor’s rock tomb',
  style: 'Middle Kingdom rock-cut',
  date: 'c. 1950 BC',
  summary:
    'When the kings of the Old Kingdom lost their grip, the provinces were ruled by local families who handed down the office from father to son. Such men no longer asked for a grave beside a king: they had their own cut into the cliff above their own fields. ' +
    'Nothing here is built. The porch, its pillars and the chapel are what was left when the rest of the rock was carried out, from the ceiling down. ' +
    'On this bend of the river the governors’ tombs were poorer and mostly of brick, so this one shows what their richer neighbours to north and south could afford.',
  materials: ['living limestone', 'gypsum plaster', 'mineral paints', 'timber door', 'rubble causeway'],
  modelledOn:
    'The tomb of Khnumhotep II at Beni Hasan in Middle Egypt (about 1900 BC): its porch of two many-sided pillars, its chapel with four more, its painted walls and its statue niche, at a little under true size. Others like it are at Qau and Aswan. The nearest rock tombs to this bend are at Thebes and at Mo’alla, where the governor Ankhtifi was buried about 2100 BC.',
  influences: ['stone-to-greece'],
  revisions: [
    { year: 450, note: 'In the fifth century a hermit lives in the porch. He has walled it up with mud brick, leaving a door and a small window, and whitewashed the rock inside. At Beni Hasan at least ten of the old tombs were reused by Christians as cells, teaching rooms or churches.' },
  ],
  lookFor: [
    { label: 'Many-sided pillars', note: 'Square pillars with the corners cut off, and cut again, until they are almost round. They look much like Greek Doric columns, which are over a thousand years younger; a direct link is unproven.', at: [-1.3, 3.4, -5.35] },
    { label: 'Stone rafters', note: 'Block ends carved over the porch copy the log roof of a house. The mason repeats in rock what a carpenter had to do in wood.', at: [-2.4, 5.75, -4.9] },
    { label: 'Painted chapel', note: 'Rows of pictures in flat colour showed farming, hunting and craftsmen at work, so that the owner’s estate would go on for ever. Here they are plain bands and blocks.', at: [-4.0, 3.4, -11.8] },
    { label: 'Burial shaft', note: 'A pit in the chapel floor goes down to the coffin. Once filled with rubble it was meant never to be opened; the chapel stayed open to visitors.', at: [0, 1.3, -12.4] },
    { label: 'Causeway', note: 'A straight ramp from the edge of the fields, along which the coffin was dragged on a sledge.', at: [0, 0.9, 11] },
  ],
  build(b) {
    const cut = b.cutaway, hermit = b.since(450);
    const rock = P.cliffLimestone, dressed = tint(P.thebanLimestone, -0.01);
    const last = cut ? XS.indexOf(CUT) : NI; // the last column of the cliff that is drawn

    // ---- the cliff: beds of rock that step back unevenly, round a dressed face
    const inFace = (i: number, j: number) => Math.abs(XS[i]) <= FX && YS[j] <= FY;
    const F = (i: number, j: number): V => {
      const y = YS[j] + (j && j < NJ && !inFace(i, j) ? (hash(i, j + 40) - 0.5) * 0.7 : 0) + (j === NJ ? (hash(i, 77) - 0.5) * 1.2 : 0);
      if (inFace(i, j)) return [XS[i], y, face(y) + 0.75 + hash(i, j) * 0.25];
      return [XS[i], y, -4.3 - 0.13 * y - hash(i, j) * 1.1 - (j % 3 === 0 ? 0.35 : 0)];
    };
    const K = (i: number, j: number): V => [XS[i], F(i, j)[1], -18 + hash(i, j + 9) * 0.5];
    const M = (s: 0 | 1, j: number): V => [s ? 13 - hash(3, j) * 0.5 : -13 + hash(5, j) * 0.5, F(s ? NI : 0, j)[1], -11.5];
    const T = (i: number): V => (i === 0 ? M(0, NJ) : i === NI ? M(1, NJ) : [XS[i], TOP + (hash(i, 55) - 0.3) * 1.2, -11.5]);
    const beds = [new Bag(), new Bag(), new Bag()], bed = (j: number) => beds[[0, 1, 0, 2, 1, 0, 2, 1][j]];
    for (let i = 0; i < last; i++) {
      for (let j = 0; j < NJ; j++) {
        if (!(inFace(i, j) && inFace(i + 1, j + 1))) bed(j).quad(F(i, j), F(i + 1, j), F(i + 1, j + 1), F(i, j + 1));
        bed(j).quad(K(i + 1, j), K(i, j), K(i, j + 1), K(i + 1, j + 1));
      }
      beds[1].quad(F(i, NJ), F(i + 1, NJ), T(i + 1), T(i));
      beds[1].quad(T(i), T(i + 1), K(i + 1, NJ), K(i, NJ));
    }
    for (let j = 0; j < NJ; j++) {
      bed(j).quad(M(0, j), F(0, j), F(0, j + 1), M(0, j + 1));
      bed(j).quad(K(0, j), M(0, j), M(0, j + 1), K(0, j + 1));
      if (cut) continue;
      bed(j).quad(F(NI, j), M(1, j), M(1, j + 1), F(NI, j + 1));
      bed(j).quad(M(1, j), K(NI, j), K(NI, j + 1), M(1, j + 1));
    }
    // the edges where the dressed face is sunk into the rough rock
    {
      const il = XS.indexOf(-FX), ir = XS.indexOf(FX), jt = YS.indexOf(FY), E = beds[0];
      const flat = (v: V): V => [v[0], v[1], face(v[1])];
      for (let j = 0; j < jt; j++) {
        E.quad(F(il, j), flat(F(il, j)), flat(F(il, j + 1)), F(il, j + 1));
        if (!cut) E.quad(flat(F(ir, j)), F(ir, j), F(ir, j + 1), flat(F(ir, j + 1)));
      }
      for (let i = il; i < Math.min(ir, last); i++) E.quad(flat(F(i, jt)), flat(F(i + 1, jt)), F(i + 1, jt), F(i, jt));
    }
    b.solid(() => beds.forEach((B, i) => B.put(b, tint(rock, [0, -0.045, 0.03][i]))));

    // ---- the dressed face with the porch cut into it
    const xr = cut ? CUT : PX, fr = cut ? CUT : FX;
    const D = new Bag(), In = new Bag(), Bk = new Bag();
    const front = turned(0, 0, -5);
    faceHoles(D, In, null, front, -FX, fr, FY, 0.06, [{ x0: -PX, x1: xr, y0: FL, y1: PTOP }], -5 - PZ1);
    faceHoles(Bk, In, null, turned(0, 0, PZ1), -PX, xr, PTOP, 0, [{ x0: -0.75, x1: 0.75, y0: FL, y1: 3.8 }], PZ1 - CZ0);
    b.solid(() => {
      D.put(b, dressed);
      In.put(b, tint(dressed, -0.07));
      Bk.put(b, tint(dressed, -0.03));
      if (!cut) b.box(1.5, 2.6, 0.12, tint(rock, -0.42), { at: [0, FL, CZ0 + 0.1], glow: false, jitter: false });
    });
    b.solid(() => {
      // the frame of the door, with its band of strokes
      boxes(b, [[-0.95, FL, PZ1 + 0.05, 0.4, 2.6, 0.12], [0.95, FL, PZ1 + 0.05, 0.4, 2.6, 0.12], [0, 3.8, PZ1 + 0.05, 2.3, 0.45, 0.12]], tint(P.reliefRed, 0.12));
      const Mk: Bx[] = [];
      for (let i = 0; i < 9; i++) { Mk.push([-0.95, FL + 0.2 + i * 0.27, PZ1 + 0.12, i % 3 ? 0.14 : 0.22, 0.1, 0.03], [0.95, FL + 0.2 + i * 0.27, PZ1 + 0.12, i % 2 ? 0.2 : 0.12, 0.1, 0.03]); if (i < 8) Mk.push([-0.9 + i * 0.26, 3.94, PZ1 + 0.12, 0.13, i % 2 ? 0.2 : 0.14, 0.03]); }
      boxes(b, Mk, P.reliefYellow);
      // beam and carved rafter ends over the porch
      const raft: Bx[] = [], n = 13;
      for (let i = 0; i < n; i++) { const x = -3.9 + (i * 7.8) / (n - 1); if (x < fr - 0.15) raft.push([x, PTOP + 0.5, face(5.6) + 0.1, 0.3, 0.26, 0.45]); }
      boxes(b, raft, tint(dressed, 0.02));
      const bw = Math.min(fr, 4.2) + 4.2;
      boxes(b, [[-4.2 + bw / 2, PTOP + 0.76, face(5.9) + 0.18, bw, 0.32, 0.7], [-3.8 + (Math.min(fr, 3.8) + 3.8) / 2, PTOP + 0.04, face(5.2) + 0.03, Math.min(fr, 3.8) + 3.8, 0.4, 0.2]], tint(dressed, 0.04));
      b.egyptColumn(0.43, PTOP - FL, tint(dressed, 0.03), { at: [0, FL, -5.95], xs: [-1.3, 1.3], form: 'polygonal', sides: 16, abacus: 0.28 });
    });

    // ---- the terrace before it, banks of rock and scree on both sides, and the causeway
    b.solid(() => {
      b.box(13.0, FL, 13.1, tint(rock, 0.02), { at: [0, 0, -1.45] });
      boxes(b, [[-4.1, FL, 4.8, 4.9, 0.45, 0.45], [4.1, FL, 4.8, 4.9, 0.45, 0.45]], tint(rock, -0.05));
    });
    const S = new Bag(), us = [6.4, 9.6, 13], vs = [-6.2, -1.4, 3.4, 9.5], hs = [[3.2, 3.8, 3.3], [2.5, 2.9, 2.0], [1.75, 1.6, 0.9], [0, 0, 0]];
    b.solid(() => {
      b.sym((s) => {
        const p = (i: number, k: number): V => [s * us[i], hs[k][i] * (0.9 + 0.2 * hash(i + (s > 0 ? 5 : 0), k)), vs[k] + (k && k < 3 ? (hash(k, i) - 0.5) * 1.2 : 0)];
        const g = (v: V): V => [v[0], 0, v[2]];
        const q = (a: V, c: V, d: V, e: V) => (s > 0 ? S.quad(a, c, d, e) : S.quad(e, d, c, a));
        for (let k = 0; k < 3; k++) {
          for (let i = 0; i < 2; i++) q(p(i, k + 1), p(i + 1, k + 1), p(i + 1, k), p(i, k));
          q(g(p(0, k)), g(p(0, k + 1)), p(0, k + 1), p(0, k));
          q(g(p(2, k + 1)), g(p(2, k)), p(2, k), p(2, k + 1));
        }
        for (let i = 0; i < 2; i++) q(p(i, 0), p(i + 1, 0), g(p(i + 1, 0)), g(p(i, 0)));
      });
      S.put(b, tint(rock, -0.03));
    });
    const W = new Bag(), Wl = new Bag(), w = 1.5, z0 = 5.05, z1 = 17.8;
    W.quad([-w, 0.02, z1], [w, 0.02, z1], [w, FL, z0], [-w, FL, z0]);
    for (const s of [-1, 1]) {
      const a = s * w - 0.2, c = s * w + 0.2, h = 0.4;
      Wl.quad([a, h, z1], [c, h, z1], [c, FL + h, z0], [a, FL + h, z0]);
      Wl.quad([c, 0, z1], [c, 0, z0], [c, FL + h, z0], [c, h, z1]);
      Wl.quad([a, 0, z0], [a, 0, z1], [a, h, z1], [a, FL + h, z0]);
      Wl.quad([a, 0, z1], [c, 0, z1], [c, h, z1], [a, h, z1]);
    }
    b.solid(() => {
      W.put(b, tint(P.desertGravel, 0.03));
      Wl.put(b, tint(rock, -0.06));
    });
    const V0 = new Paint();
    for (const [x, z] of [[-1.6, -4.4], [1.75, -4.3], [2.1, -4.55]]) blackTop(V0, 0.16, [x, FL, z], 2.6);
    b.loose(() => V0.m.forEach((B) => B.put(b, P.terracotta)));

    // ---- the shaft, cut 4 m down from the chapel floor
    b.dig([[-2.6, -15.4], [2.6, -15.4], [2.6, -9.4], [-2.6, -9.4]], 3.15, { slope: 1.5, color: P.desertGravel });
    if (cut) {
      const sx = 0.6, sz = 0.95, zc = -12.4, Sh = new Bag();
      const dark = tint(rock, -0.1);
      floor(b, [[-CX, CZ0], [CUT, CZ0], [CUT, CZ1], [-CX, CZ1]], FL + 0.02, 0.1, tint(rock, 0.02), [[-sx, sx, zc - sz, zc + sz]]);
      pitWalls(Sh, [0, zc], [[sx, sz], [sx, -sz], [-sx, -sz], [-sx, sz]], -2.8, FL + 0.02);
      Sh.put(b, dark);
      b.box(sx * 2, 0.05, sz * 2, tint(rock, -0.22), { at: [0, -2.82, zc] });

      // ---- the painted chapel: dado, rows of coloured blocks, a frieze
      const Wp = new Bag(), C = new Paint(), H = SPR - FL;
      const paintWall = (f: (x: number, y: number, z: number) => V, x0: number, x1: number, seed: number, door?: number) => {
        const cols = [P.reliefRed, P.reliefYellow, P.reliefGreen, P.faienceBlue, 0xb98a5c];
        Wp.flat(x0, x1, FL, SPR, 0, f);
        const run = (a: number, c: number, y0: number, y1: number, col: number, z = 0.02) => {
          if (door !== undefined && y0 < 3.95) { const l = -door, r = door; if (a < l) C.of(col).flat(a, Math.min(c, l), y0, y1, z, f); if (c > r) C.of(col).flat(Math.max(a, r), c, y0, y1, z, f); }
          else C.of(col).flat(a, c, y0, y1, z, f);
        };
        run(x0, x1, FL, FL + 0.7, 0x6e4a3c);
        run(x0, x1, FL + 0.7, FL + 0.8, P.reliefYellow);
        const rows = 5, rh = (H - 1.15) / rows, m = Math.round((x1 - x0) / 0.62);
        for (let r = 0; r < rows; r++) {
          const y = FL + 0.88 + r * rh;
          run(x0, x1, y - 0.05, y, P.reliefRed);
          for (let i = 0; i < m; i++) {
            const g = hash(i + seed, r), u = x0 + ((i + 0.5) * (x1 - x0)) / m, ww = 0.1 + 0.16 * hash(i, r + seed);
            if (g < 0.16 || (door !== undefined && Math.abs(u) < door + 0.3 && y < 3.95)) continue;
            C.of(cols[Math.floor(g * 47) % 5]).flat(u - ww, u + ww, y + 0.02, y + rh * (0.55 + 0.3 * g), 0.02, f);
          }
        }
        run(x0, x1, SPR - 0.2, SPR - 0.04, P.egyptianBlue);
      };
      paintWall((x, y, z) => [-CX + z, y, (CZ0 + CZ1) / 2 - x], -4, 4, 3);
      paintWall((x, y, z) => [x, y, CZ1 + z], -CX, CUT, 21, 0.9);
      Wp.put(b, 0xe9dcbd);
      C.put(b);
      // the wall towards the porch, seen from behind
      const N = new Bag();
      faceHoles(N, N, null, turned(Math.PI, 0, CZ0), -CUT, CX, SPR, 0, [{ x0: -0.75, x1: 0.75, y0: FL, y1: 3.8 }], 0.01);
      N.put(b, 0xe2d3b0);
      // the statue niche with a plain block of a figure
      b.box(1.6, 2.6, 0.06, tint(rock, -0.3), { at: [0, FL + 0.02, CZ1 + 0.05], jitter: false });
      boxes(b, [[0, FL, CZ1 + 0.55, 0.8, 0.9, 0.95], [0, FL + 0.9, CZ1 + 0.35, 0.62, 0.75, 0.4], [0, FL + 1.65, CZ1 + 0.35, 0.3, 0.34, 0.3]], P.thebanLimestone);
      b.egyptColumn(0.4, SPR - 0.3 - FL, tint(P.thebanLimestone, 0.02), { at: [0, FL, 0], xs: [-1.6, 1.6], zs: [-11.0, -14.2], form: 'polygonal', sides: 16, abacus: 0.25 });
      boxes(b, [-1.6, 1.6].map((x) => [x, SPR - 0.3, (CZ0 + CZ1) / 2, 0.7, 0.32, CZ0 - CZ1] as Bx), tint(P.reliefRed, 0.1));
      // three painted barrel ceilings, seen from below
      const Ce = [new Bag(), new Bag()];
      for (const [a, c] of [[-CX, -1.6], [-1.6, 1.6], [1.6, CUT]]) {
        const full = c === CUT ? CX : c, k = 5;
        const at = (i: number): [number, number] => { const x = a + ((full - a) * i) / k; const u = (2 * (x - a)) / (full - a) - 1; return [Math.min(x, c), SPR + 0.55 * (1 - u * u)]; };
        for (let i = 0; i < k; i++) { const [p, y] = at(i), [q, Y] = at(i + 1); if (q > p + 1e-3) for (let m = 0; m < 6; m++) { const za = CZ0 - (m * 8) / 6, zb = za - 8 / 6; Ce[(i + m) % 2].quad([p, y, zb], [q, Y, zb], [q, Y, za], [p, y, za]); } }
      }
      Ce[0].put(b, P.reliefYellow);
      Ce[1].put(b, tint(P.egyptianBlue, 0.08));

      // ---- the cut through the rock
      const ic = XS.indexOf(CUT), jt = YS.indexOf(FY);
      const pts: [number, number][] = [[18, 0], [5, 0], [5.07, FL], [-PZ1, FL], [-PZ1, PTOP], [-face(PTOP), PTOP], [-face(FY), FY]];
      for (let j = jt; j <= NJ; j++) { const v = F(ic, j); pts.push([-v[2], v[1]]); }
      const t = T(ic), k = K(ic, NJ);
      pts.push([-t[2], t[1]], [-k[2], k[1]]);
      b.extrude(pts, 0.06, tint(rock, 0.05), { at: [CUT + 0.01, 0, 0], rotY: Math.PI / 2, holes: [[[-CZ0, FL], [-CZ1, FL], [-CZ1, SPR + 0.5], [-CZ0, SPR + 0.5]]] });
      b.box(13 - CUT, 0.22, 13.0, tint(rock, 0.05), { at: [(13 + CUT) / 2, 0, -11.45] });
      b.sphere(0.06, P.windowLit, { at: [-0.9, FL + 0.18, -16.0], segs: 5, jitter: false });
    }
    oilLamp(b, [0.9, FL, -7.2], 2.8);

    // ---- walking: the causeway, the terrace, the rock
    for (let i = 0; i < 8; i++) b.deck(w * 2, 1.62, FL * (1 - (i + 0.5) / 8), { at: [0, 0, z0 + (i + 0.5) * 1.6] });
    b.deck(12.8, 13, FL, { at: [0, 0, -1.4] });
    b.collider(9.4, 13, { at: [-8.3, 0, -11.5] });
    b.collider(9.4, 13, { at: [8.3, 0, -11.5] });
    b.collider(7.2, 10.2, { at: [0, 0, -12.9] });
    b.sym((s) => b.collider(6.6, 14.6, { at: [s * 9.7, 0, 1.9] }));

    // ---- the hermit, built last
    if (hermit) {
      const mud = P.mudPlasterNile, o = { jitter: false } as const, z = -5.75;
      const r = cut ? CUT : PX;
      const parts: Bx[] = [[-2.68, FL, z, 1.84, 2.5, 0.3], [-0.72, FL, z, 0.36, 2.3, 0.3], [0.66, FL, z, 0.5, 2.3, 0.3], [0, FL + 1.75, z, 1.1, 0.6, 0.3], [(1.7 + r) / 2, FL, z, r - 1.7, 1.15, 0.3], [(1.7 + r) / 2, FL + 1.7, z, r - 1.7, 0.8, 0.3], [(2.35 + r) / 2, FL + 1.15, z, r - 2.35, 0.55, 0.3], [-2.4, FL, -4.6, 1.7, 0.42, 0.55]];
      boxes(b, parts, mud, o);
      b.box(0.96, 1.72, 0.08, P.palmLog, { at: [-0.02, FL, z - 0.02], ...o });
      const wash = new Bag();
      wash.flat(-PX, -1.16, FL + 0.02, PTOP - 0.05, PZ1 + 0.03);
      wash.flat(1.16, r, FL + 0.02, PTOP - 0.05, PZ1 + 0.03);
      wash.put(b, P.whitewash, o);
      boxes(b, [[-2.3, FL + 1.5, PZ1 + 0.25, 1.4, 0.08, 0.45]], P.palmLog, o); // the shelf
      const j = new Bag();
      j.box([-2.6, FL + 1.58, PZ1 + 0.25, 0.3, 0.12, 0.22]); j.box([-2.1, FL + 1.58, PZ1 + 0.25, 0.18, 0.28, 0.18]);
      b.loose(() => j.put(b, P.terracotta, o));
      b.loose(() => b.lathe([[0.1, 0], [0.28, 0.4], [0.24, 0.72], [0.14, 0.8]], P.terracotta, { at: [3.6, FL, -4.4], segs: 7, ...o }));
      b.collider(PX * 2, 0.4, { at: [0, 0, z] });
    }
  },
};
