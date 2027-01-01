import { P, car, flagMast, lamp, mix, tint, type BuildingDef } from '@ah/kit';
import { Sheet, pane, paving, rect, slab, type Rect } from './shared';

/* An office block of the state about 1970, 34 x 18 m and four floors: a type. Seven bays by three on a concrete frame. */
export const prefecture: BuildingDef = {
  id: 'prefecture',
  name: 'The prefecture',
  style: 'Late modern concrete',
  date: 'about 1972',
  summary:
    'The central state has its house in every chief town: a prefect named in Athens, with floors of clerks for passports, farm loans, health and roads. ' +
    'A group of army officers seized power on 21 April 1967 and ruled until July 1974. A law of 1968 let builders put 20 to 40 per cent more floor space on a plot. Prefects were chosen by vote from 1994, and prefectures were abolished as a tier of government at the end of 2010. ' +
    'Remains: this is a type, put together from Greek state offices of 1960 to 1980. It does not copy the building at Corinth.',
  materials: ['bare reinforced concrete', 'aluminium and glass', 'terrazzo', 'marble paving'],
  modelledOn: 'State offices of about 1960 to 1980 in Greece in general',
  influences: ['bauhaus-concrete'],
  lookFor: [
    { label: 'Sun fins', note: 'Upright blades a metre deep keep the high summer sun off the glass and cut the glare from the side.', at: [-9, 9.5, 6.6] },
    { label: 'Open ground floor', note: 'The offices stand on columns, with shade and a way through beneath. Engineers later called such a floor soft: in an earthquake it bends first.', at: [-12.6, 2.4, 5.4] },
    { label: 'Bare concrete', note: 'The marks of the boards are left in view, a taste taken from Le Corbusier. Sea air has since rusted the steel near the surface of many such buildings.', at: [-16.9, 12.4, 0] },
    { label: 'Wide stair', note: 'Everyone comes up the same steps to the counters. A ramp was seldom thought of then.', at: [0, 1.0, 8.6] },
    { label: 'Rows of desks', note: 'Files, stamps and typewriters. A form often needed several signatures, each on a different floor.', at: [10, 6.4, 0] },
  ],
  revisions: [
    { year: 1981, note: 'After the earthquakes of February and March 1981 the ground-floor columns are cased in thicker concrete and the end bays braced.' },
    { year: 1995, note: 'Air conditioners hang from the front, one for each office that could pay for it.' },
    { year: 2011, note: 'The prefecture gives way to a regional office under a law of 2010. A ramp leads up beside the stair and solar panels stand on the roof.' },
  ],
  build(b) {
    const cut = b.cutaway, braced = b.since(1981), air = b.since(1995), now = b.since(2011);
    const X = 17, Zf = 6, Zb = -12, cz = -3, PL = 0.9, G = 4.3, FH = 3.3, T = 0.32, xc = 2.43, n = 7, bay = (X * 2 - 0.6) / n;
    const raw = P.concreteRaw, pale = tint(raw, 0.05), deep = tint(raw, -0.08), alu = P.steel, glass = P.glassDark, y = (k: number) => PL + G + FH * k, TOP = y(3);
    const S = new Sheet(), D = new Sheet(), A = new Sheet(), g1 = new Sheet(), g2 = new Sheet();
    const add = (Q: Sheet, r: Rect, yy: number, h: number) => Q.box((r.x0 + r.x1) / 2, yy, (r.z0 + r.z1) / 2, r.x1 - r.x0, h, r.z1 - r.z0, true);

    // ---- forecourt and the raised floor under the block
    slab(b, rect(-17.8, 17.8, -14.6, 19.6), 0, 0.05, P.asphalt); paving(b, rect(-9, 9, 6.4, 19.6), 0.05, tint(P.marble, -0.1), 1.5);
    slab(b, rect(-X, X, Zb, Zf), 0, PL, deep); slab(b, rect(-X + 0.1, X - 0.1, Zb + 0.1, Zf - 0.1), PL, 0.03, P.terrazzo); b.deck(X * 2, Zf - Zb, PL, { at: [0, 0, cz] });
    b.stairs(13, PL, 2.4, 6, tint(P.marble, -0.05), { at: [0, 0, Zf + 1.2], jitter: false }); b.sym((s) => b.box(0.4, 1.15, 2.4, raw, { at: [s * 6.7, 0, Zf + 1.2], jitter: false }));

    // ---- the frame: columns on the ground floor, slabs and edge beams above
    const xs = Array.from({ length: n + 1 }, (_, i) => -X + 0.3 + i * bay), zs = [Zf - 1.5, -0.3, -5.7, Zb + 1.2];
    for (const x of xs) for (const z of zs) { const e = braced ? 0.82 : 0.52; add(S, rect(x - e / 2 + (x < -16 ? 0.2 : x > 16 ? -0.2 : 0), x + e / 2 + (x < -16 ? 0.2 : x > 16 ? -0.2 : 0), z - e / 2, z + e / 2), PL, G - 0.4); b.collider(e, e, { at: [x, 0, z] }); }
    for (const z of zs) add(S, rect(-X, X, z - 0.2, z + 0.2), PL + G - 0.75, 0.4);
    for (let k = 0; k <= 3; k++) {
      if (k < 3 || !cut) add(S, rect(-X, X, Zb, Zf), y(k) - T, T); else add(S, rect(-X, xc, Zb, Zf), y(k) - T, T);
      if (k < 3) for (const z of zs) for (const x of xs) if (x > xc - 0.1 || !cut) add(S, rect(x - 0.2 + (x < -16 ? 0.2 : x > 16 ? -0.2 : 0), x + 0.2 + (x < -16 ? 0.2 : x > 16 ? -0.2 : 0), z - 0.2, z + 0.2), y(k), FH - T);
    }

    // ---- fronts: sill band, glass, fins
    const nf = 21, st = (X * 2) / nf;
    for (let k = 0; k < 3; k++) for (const [f, q] of [[Zf, 1], [Zb, -1]] as const) {
      const x1 = cut && q > 0 ? xc : X, zg = f - q * 0.55;
      add(D, rect(-X + 0.05, x1 - (x1 < X ? 0 : 0.05), Math.min(zg, zg - q * 0.14), Math.max(zg, zg - q * 0.14)), y(k), 0.85);
      for (let i = 0; i < nf; i++) { const a = -X + i * st, c = a + st; if (c > x1 + 0.1) continue; ((i * 5 + k * 3) % 7 < 4 ? g1 : g2).on(q > 0 ? '+z' : '-z', zg - q * 0.05, pane((a + c) / 2, y(k) + 0.85, st, FH - T - 0.85), 0); A.box(a + 0.02, y(k) + 0.85, zg, 0.07, FH - T - 0.85, 0.09); }
      A.box((x1 - X) / 2, y(k) + 0.83, zg, x1 + X, 0.07, 0.14).box((x1 - X) / 2, y(k) + 2.1, zg, x1 + X, 0.06, 0.09);
    }
    for (const [f, q] of [[Zf, 1], [Zb, -1]] as const) for (let i = 0; i <= nf; i++) { const x = -X + i * st; if (cut && q > 0 && x > xc + 0.1) continue; const xx = Math.min(X - 0.08, Math.max(-X + 0.08, x)); add(S, rect(xx - 0.08, xx + 0.08, q > 0 ? f - 0.45 : f - 0.65, q > 0 ? f + 0.65 : f + 0.45), y(0) - T, TOP - y(0) + 0.25); }
    // end walls: board-marked concrete with one slot of window
    const end = (s: number) => { for (const [a, c] of [[Zb + 0.45, -3.9], [-2.1, Zf - 0.45]]) add(S, rect(s > 0 ? X - 0.25 : -X, s > 0 ? X : -X + 0.25, a, c), y(0), TOP - y(0) - T); for (let k = 0; k < 3; k++) { add(D, rect(s > 0 ? X - 0.22 : -X + 0.02, s > 0 ? X - 0.02 : -X + 0.22, -3.9, -2.1), y(k), 0.9); g1.on(s > 0 ? '+x' : '-x', s * (X - 0.12), pane(-3, y(k) + 0.9, 1.8, FH - T - 0.9), 0); } };
    end(-1); if (!cut) end(1);
    const jt = new Sheet(); for (let k = 0; k < 3; k++) for (const h of [0.02, 1.1, 2.2]) for (const s of cut ? [-1] : [-1, 1]) for (const [p, l] of [[-7.7, 7.6], [1.7, 7.6]]) jt.on(s > 0 ? '+x' : '-x', s * X, pane(p, y(k) + h, l, 0.05), 0.012); jt.put(b, deep);
    // parapet, stair and lift tower
    const px = cut ? xc : X; add(S, rect(-X, px, Zf - 0.3, Zf), TOP, 0.7); add(S, rect(-X, X, Zb, Zb + 0.3), TOP - (cut ? T : 0), 0.7 + (cut ? T : 0)); add(S, rect(-X, -X + 0.3, Zb + 0.3, Zf - 0.3), TOP, 0.7); if (!cut) add(S, rect(X - 0.3, X, Zb + 0.3, Zf - 0.3), TOP, 0.7);
    add(D, rect(-7.0, -2.4, -11.4, -6.2), TOP, 2.7); add(S, rect(-7.3, -2.1, -11.7, -5.9), TOP + 2.7, 0.22);

    // ---- the lobby behind the open bays; offices where the block is opened
    add(D, rect(-4.8, -4.5, -11.4, 1.6), PL, G - 0.75); add(D, rect(4.5, 4.8, -11.4, 1.6), PL, G - 0.75); add(D, rect(-4.5, 4.5, -11.4, -11.1), PL, G - 0.75);
    g1.on('+z', 1.6, pane(-2.9, PL + 0.03, 3.2, G - 0.78), 0).on('+z', 1.6, pane(2.9, PL + 0.03, 3.2, G - 0.78), 0); for (const x of [-4.5, -2.9, -1.3, 1.3, 2.9, 4.5]) A.box(x, PL, 1.6, 0.09, G - 0.75, 0.12); A.box(0, PL + 2.4, 1.6, 9, 0.12, 0.14); b.collider(3.2, 0.3, { at: [-2.9, 0, 1.6] }); b.collider(3.2, 0.3, { at: [2.9, 0, 1.6] });
    b.box(9, 0.3, 2.6, pale, { at: [0, PL + 2.75, 3.0], jitter: false });
    const wd = new Sheet(), pp = new Sheet(), mt = new Sheet();
    wd.box(0, PL, -4, 5.2, 1.1, 0.7);
    for (let k = 0; k < 3; k++) {
      add(D, rect(xc - 0.12, xc + 0.02, Zb + 0.7, Zf - 0.7), y(k), FH - T); // the wall where the opened rooms begin
      add(D, rect(xc + 0.02, X - 0.3, -5.8, -5.68), y(k), 1.1); 
      for (let i = 0; i < 5; i++) for (const z of [3.2, 0.6, -2.6]) { const x = 4.6 + i * 2.6; wd.box(x, y(k) + 0.68, z, 1.5, 0.06, 0.75, true).box(x - 0.55, y(k), z, 0.36, 0.68, 0.66); if ((i + k) % 2) pp.box(x + 0.3, y(k) + 0.74, z, 0.4, 0.16, 0.3); mt.box(x + 0.2, y(k), z + 0.75, 0.42, 0.46, 0.4).box(x + 0.2, y(k) + 0.46, z + 0.93, 0.42, 0.42, 0.06); }
      for (let i = 0; i < 9; i++) mt.box(3.6 + i * 1.45, y(k), -10.6, 0.95, 1.7, 0.45);
    }
    b.loose(() => { wd.put(b, tint(P.pine, -0.02)); pp.put(b, P.white, { glow: false }); mt.put(b, P.slate); });
    S.put(b, raw); D.put(b, deep); A.put(b, alu); g1.put(b, glass, { mat: 'glass' }); g2.put(b, tint(P.windowDark, 0.05), { mat: 'glass' });

    // ---- later works
    if (braced) { const c = pale, br = (x0: number, x1: number, z: number) => { b.beam([x0, PL + 0.1, z], [x1, PL + G - 0.8, z], 0.38, 0.38, c, { jitter: false }); b.beam([x1, PL + 0.1, z], [x0, PL + G - 0.8, z], 0.36, 0.36, c, { jitter: false }); }; for (const z of [zs[0], zs[3]]) { br(xs[0] + 0.2, xs[1], z); br(xs[6], xs[7] - 0.2, z); } for (const s of [-1, 1]) { b.beam([s * 16.5, PL + 0.1, zs[1]], [s * 16.5, PL + G - 0.8, zs[2]], 0.36, 0.36, c, { jitter: false }); b.beam([s * 16.5, PL + 0.1, zs[2]], [s * 16.5, PL + G - 0.8, zs[1]], 0.34, 0.34, c, { jitter: false }); } }
    if (air) { const u = new Sheet(), v = new Sheet(); for (const [i, k] of [[1, 0], [3, 0], [4, 1], [6, 2], [7, 0], [8, 1], [9, 2], [10, 1], [2, 2], [13, 0], [15, 1], [16, 0], [18, 2], [19, 1]]) { const x = -X + (i + 0.5) * st; if (!cut || x < xc - 0.5) { u.box(x, y(k) + 0.12, Zf - 0.2, 0.86, 0.6, 0.34, true); v.on('+z', Zf - 0.03, pane(x - 0.12, y(k) + 0.2, 0.44, 0.44), 0.02); } u.box(-x, y(k) + 0.12, Zb + 0.2, 0.86, 0.6, 0.34, true); v.on('-z', Zb + 0.03, pane(-x + 0.12, y(k) + 0.2, 0.44, 0.44), 0.02); } u.put(b, P.white); v.put(b, P.concreteDark, { glow: false }); }
    if (now) { b.extrude([[0, 0], [7.6, 0], [0, PL]], 1.5, pale, { at: [8.7, 0, Zf + 1.55], jitter: false }); b.box(1.9, PL, 1.5, pale, { at: [7.8, 0, Zf + 0.76], jitter: false }); b.beam([8.7, PL + 0.9, Zf + 1.55], [16.3, 0.9, Zf + 1.55], 0.05, 0.05, alu); for (let i = 0; i < 5; i++) b.box(0.05, 0.9, 0.05, alu, { at: [8.8 + i * 1.85, PL * (1 - (i * 1.85) / 7.6), Zf + 1.55], jitter: false }); const p = new Sheet(); for (const z of [3.6, 1.2, -1.2, -3.6]) for (let i = 0; i < 5; i++) { const x = -15 + i * 2.6; p.poly([x - 1.1, TOP + 0.2, z + 0.8], [x + 1.1, TOP + 0.2, z + 0.8], [x + 1.1, TOP + 1.0, z - 0.7], [x - 1.1, TOP + 1.0, z - 0.7]).poly([x + 1.1, TOP + 0.18, z + 0.8], [x - 1.1, TOP + 0.18, z + 0.8], [x - 1.1, TOP + 0.98, z - 0.7], [x + 1.1, TOP + 0.98, z - 0.7]); } p.put(b, P.solar, { glow: false }); }

    // ---- before the door: masts with plain cloths, cars, planting
    for (const [x, c] of [[-10.0, P.shutterBlueLevant], [-8.4, now ? P.egyptianBlue : P.linenSail]] as const) flagMast(b, 9.5, [x, 0.05, 11.4], { color: P.white, pennants: [c], len: 1.7 });
    b.sym((s) => { b.box(4.6, 0.55, 1.6, raw, { at: [s * 13.6, 0.05, 17.4], jitter: false }); for (const e of [-1.4, 0, 1.4]) b.tree(1.3, { at: [s * 13.6 + e, 0.5, 17.4], kind: 'bush', color: P.oliveLeaf }); lamp(b, 'modern', [s * 9.8, 0.05, 15.4], 0); b.light([s * 9.8, 0, 15.4], 5, 0xfff0d0); });
    car(b, now ? 'modern' : 'sixties', P.frescoOchre, [13.4, 0.05, 12.2], Math.PI / 2); car(b, now ? 'modern' : 'sixties', P.white, [-13.8, 0.05, 13], Math.PI / 2); car(b, now ? 'modern' : 'sixties', mix(P.slate, P.egyptianBlue, 0.4), [-13.8, 0.05, 10], Math.PI / 2);
    b.light([0, 0, 3], 5, 0xe9f1ff);
  },
};
