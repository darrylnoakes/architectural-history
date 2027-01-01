import { P, car, jeep, mix, satelliteDish, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Bag, RING, fr, innerOf, ringCollide, ringWall, sideOf, tower, type Fr, type Pt } from './shared';

/** Half the ring, the depth of its ranges, one storey, the roof, the parapet, and how far the ring stands back on its plot. */
const X = 28, Z = 21, D = 8.2, S = 4, H = 8.1, PA = 0.75, ZC = -1.6;
/** The tower on the front corner: half its side, its middle, its height. */
const TH = 3.7, TX = X - TH + 0.7, TZ = Z - TH + 0.7, TT = 15.4;
/** The fence, and the gateway for lorries in the front. */
const FX = 35.4, FZ = 29.4, GX = -4.6, GW = 2.3, GH = 4;
const q = { jitter: false };

/** A strip of tall slits between narrow piers, sunk in the wall: the windows of the ground floor. */
function slits(dark: Bag, rim: Bag, f: Fr, x0: number, x1: number, y: number, h: number) {
  const n = Math.max(1, Math.round((x1 - x0) / 0.95)), p = (x1 - x0) / n;
  for (let i = 0; i < n; i++) dark.pane(f, x0 + (i + 0.5) * p, y, p * 0.46, h, 0.03);
  rim.box(f, x0 - 0.1, x1 + 0.1, y + h + 0.02, y + h + 0.2, 0, 0.32);
  rim.box(f, x0 - 0.1, x1 + 0.1, y - 0.16, y - 0.02, 0, 0.16);
}

/** A row of wide steel windows under one lip: the upper floor. */
function wide(dark: Bag, rim: Bag, bars: Bag, f: Fr, x0: number, x1: number, n: number, y: number, h: number) {
  const p = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const c = x0 + (i + 0.5) * p, w = p * 0.76;
    dark.pane(f, c, y, w, h, 0.03);
    for (const u of [-0.25, 0, 0.25]) bars.pane(f, c + u * w, y, 0.06, h, 0.05);
    bars.pane(f, c, y + h * 0.5, w, 0.05, 0.05);
  }
  rim.box(f, x0, x1, y + h + 0.03, y + h + 0.2, 0, 0.35);
  rim.box(f, x0, x1, y - 0.18, y - 0.03, 0, 0.16);
}

function build(b: Builder) {
  const police = b.since(1948), court = b.since(1980), now = b.since(2005);
  const pale = now ? P.whiteCityCream : mix(P.concrete, P.whiteCityCream, 0.5), trim = now ? tint(P.concrete, 0.03) : tint(pale, 0.05), steel = police ? mix(P.shutterBlueLevant, P.iron, 0.35) : mix(P.olive, P.iron, 0.45);

  b.group({ at: [0, 0, ZC] }, () => {
    // ---- the ring: two storeys of concrete round a yard, blank below and barely less blank above
    const W = new Bag(), R = new Bag(), dark = new Bag(), rim = new Bag(), bars = new Bag(), gun = new Bag(), foot = new Bag(), gate = { '+z': [[GX - GW, GX + GW]] as Pt[] };
    ringWall(W, X, Z, [[0, 0], [0, H + PA], [-0.3, H + PA], [-0.3, H]], { gaps: gate });
    ringWall(W, X, Z, [[-D + 0.3, H], [-D + 0.3, H + 0.5], [-D, H + 0.5], [-D, 0]], { gaps: gate });
    ringWall(R, X, Z, [[-0.3, H], [-D + 0.3, H]]);
    ringWall(foot, X, Z, [[0.07, 0], [0.07, 0.7], [0, 0.72]], { gaps: gate });
    const f0 = fr([GX, 0, Z]);
    W.box(f0, -GW, GW, GH, H + PA, -0.3, 0); // the storey over the gateway, front and back, and its ceiling
    W.box(f0, -GW, GW, GH, H + 0.5, -D, -D + 0.3);
    W.quad(f0(-GW, GH, -D), f0(GW, GH, -D), f0(GW, GH, 0), f0(-GW, GH, 0));
    W.quad(f0(-GW, 0, 0), f0(-GW, 0, -D), f0(-GW, GH, -D), f0(-GW, GH, 0));
    W.quad(f0(GW, 0, -D), f0(GW, 0, 0), f0(GW, GH, 0), f0(GW, GH, -D));

    // front: slits below, one long row of windows above, the lorry gate and the public door
    const F = sideOf(X, Z, '+z').f;
    slits(dark, rim, F, -26.4, -8.2, 1.1, 1.75);
    slits(dark, rim, F, 4.4, 19.6, 1.1, 1.75);
    wide(dark, rim, bars, F, -26.4, 19.8, 13, S + 1.35, 1.55);
    rim.box(F, GX - GW - 0.55, GX - GW, 0, GH + 0.5, 0, 0.55);
    rim.box(F, GX + GW, GX + GW + 0.55, 0, GH + 0.5, 0, 0.55);
    rim.box(F, GX - GW - 0.55, GX + GW + 0.55, GH, GH + 0.5, 0, 0.55);
    rim.box(F, 0.1, 3.1, 2.75, 2.95, 0, 1.5); // a slab over the door
    rim.box(F, 0.3, 2.9, 0, 0.3, 0, 1.2);
    // the two sides: small slits below, small windows above, none in reach of the ground
    for (const s of ['+x', '-x'] as const) {
      const f = sideOf(X, Z, s).f;
      for (let i = 0; i < 12; i++) {
        const x = -Z + 1.9 + i * 3.4;
        if (s === '+x' ? x < -Z + 7.6 : false) continue;
        for (const u of [-0.45, 0.45]) gun.pane(f, x + u, 1.7, 0.24, 1, 0.03);
        dark.pane(f, x, S + 1.6, 1.15, 0.95, 0.03);
        bars.pane(f, x, S + 1.6, 0.06, 0.95, 0.05);
      }
      rim.box(f, -Z + (s === '+x' ? 7.8 : 0.6), Z - 0.6, S + 2.6, S + 2.75, 0, 0.24);
    }
    // the back: the married quarters, with shuttered windows like a block of flats
    const B = sideOf(X, Z, '-z').f, sh = new Bag();
    for (let i = 0; i < 12; i++) {
      const x = -X + 2.6 + i * 4.62;
      for (const y of [1.5, S + 1.4]) {
        dark.pane(B, x, y, 1.15, 1.25, 0.03);
        sh.pane(B, x - 0.87, y, 0.55, 1.25, 0.06);
        sh.pane(B, x + 0.87, y, 0.55, 1.25, 0.06);
      }
      if (i % 3 === 1) rim.box(B, x + 2.25, x + 2.37, 0, H, 0, 0.12); // drain pipes
    }

    // ---- faces to the yard: doors and windows, a gallery with stairs along the back
    const xi = X - D, zi = Z - D, door = new Bag();
    for (const s of RING) {
      const f = innerOf(xi, zi, s), hl = s === '+z' || s === '-z' ? xi : zi, n = Math.round((hl * 2) / 3.4), p = (hl * 2) / n;
      for (let i = 0; i < n; i++) {
        const x = -hl + (i + 0.5) * p;
        if (s === '+z' && Math.abs(x + GX) < GW + 1) { dark.pane(f, x, S + 1.2, 1.3, 1.4, 0.03); continue; }
        if (i % 3 === 1) door.pane(f, x, 0.05, 1, 2.1, 0.04); else dark.pane(f, x, 1.1, 1.3, 1.3, 0.03);
        if (s === '-z' && i % 3 === 0) door.pane(f, x, S + 0.1, 0.95, 2.1, 0.04); else dark.pane(f, x, S + 1.2, 1.3, 1.4, 0.03);
      }
    }
    const Y = innerOf(xi, zi, '-z');
    rim.box(Y, -xi, xi, S - 0.12, S + 0.08, 0, 1.5);
    rim.box(Y, -xi, xi, S + 0.08, S + 0.95, 1.38, 1.5);
    for (let i = 0; i <= 8; i++) rim.box(Y, -xi + 0.15 + (i * (xi * 2 - 0.3)) / 8 - 0.12, -xi + 0.15 + (i * (xi * 2 - 0.3)) / 8 + 0.12, 0, S - 0.1, 1.25, 1.48);

    // ---- garages across the middle of the yard, with a way past at one end
    const G0 = new Bag(), gx = -2.4, gw = 14.4, gz = -2.9;
    tower(G0, [gx, 0, gz], gw, 3.1, 3.7, 0.35, { t: 0.25 });
    G0.add(b, pale);
    for (let i = 0; i < 7; i++) door.pane(fr([gx, 0, gz + 3.1]), -gw + 2.1 + i * 4.1, 0.05, 3.3, 2.9, 0.04);
    for (let i = 0; i < 7; i++) dark.pane(fr([gx, 0, gz - 3.1], Math.PI), -gw + 2.1 + i * 4.1, 2, 1.4, 0.7, 0.03);
    rim.box(fr([gx, 0, gz + 3.1]), -gw, gw, 3.05, 3.2, 0, 0.9);

    // ---- the tower
    const TW = new Bag(), C: [number, number, number] = [TX, 0, TZ];
    tower(TW, C, TH, TH, TT, 0.9, { t: 0.3 });
    TW.add(b, tint(pale, 0.008));
    for (const s of RING) {
      const f = sideOf(TH, TH, s).f, V = new Bag();
      for (const u of [-2.1, -0.7, 0.7, 2.1]) V.pane(f, u, TT - 1.7, 0.3, 0.7, 0.03);
      if (s === '+z' || s === '+x') { for (const u of [-1.5, 0, 1.5]) { V.pane(f, u, 1.6, 0.24, 1, 0.03); } for (const y of [5.8, 9.6]) V.pane(f, 0, y, 0.3, 0.9, 0.03); }
      else V.pane(f, 0, 10.4, 0.3, 0.9, 0.03);
      gun.join(V, C);
    }
    // on its roof: a searchlight, the wireless mast, a flag
    b.cyl(0.35, 0.9, P.iron, { at: [TX + 2.2, TT + 0.9, TZ + 2.2], segs: 7, ...q });
    b.group({ at: [TX + 2.2, TT + 2.1, TZ + 2.2], rotY: 0.6 }, () => {
      b.cyl(0.52, 0.7, P.iron, { at: [0, 0, -0.35], rot: [Math.PI / 2, 0, 0], segs: 10, ...q });
      b.cyl(0.46, 0.05, P.windowLit, { at: [0, 0, 0.36], rot: [Math.PI / 2, 0, 0], segs: 10, ...q });
    });
    const mx = TX - 1.7, mz = TZ - 1.7, M = new Bag(), mh = 8.5;
    for (const [u, v] of [[-0.35, -0.35], [0.35, -0.35], [0, 0.4]]) b.beam([mx + u, TT, mz + v], [mx, TT + mh, mz], 0.07, 0.07, P.iron, q);
    for (let i = 1; i < 6; i++) { const k = 1 - i / 7; M.box(fr([mx, 0, mz]), -0.35 * k, 0.35 * k, TT + i * 1.2, TT + i * 1.2 + 0.06, -0.35 * k, 0.4 * k); }
    M.add(b, P.iron);
    b.beam([mx, TT + mh, mz], [mx, TT + mh + 2.2, mz], 0.04, 0.04, P.iron, q);

    W.add(b, pale);
    R.add(b, tint(P.concreteDark, 0.06));
    foot.add(b, tint(pale, -0.09));
    rim.add(b, trim);
    dark.add(b, P.windowDark);
    bars.add(b, P.iron);
    gun.add(b, tint(P.concreteDark, -0.42));
    sh.add(b, police ? P.shutterBlueLevant : P.doorGreenLevant);
    door.add(b, steel);
    b.panel(1.7, 2.45, steel, { at: [1.6, 0.3, Z], depth: 0.05 });
    // steel leaves of the lorry gate, folded back into the passage
    b.sym((s) => b.box(0.1, GH - 0.2, 2.1, steel, { at: [GX + s * (GW - 0.1), 0.05, Z - 1.3], ...q }));

    // ---- the ground: concrete in the yard and passage; tanks, chimneys and a stair head on the roof
    b.box(xi * 2, 0.06, zi * 2, tint(P.concrete, -0.06), q);
    b.box(GW * 2, 0.07, D + 1, tint(P.concrete, -0.06), { at: [GX, 0, Z - D / 2 + 0.4], ...q });
    for (const [x, z] of [[-24, -17], [-24, 14], [10, -17]]) { b.box(3.2, 2.1, 3, pale, { at: [x, H, z], ...q }); b.box(3.5, 0.15, 3.3, trim, { at: [x, H + 2.1, z], ...q }); }
    for (const x of [-14, 0, 20]) b.box(0.8, 1.7, 0.8, trim, { at: [x, H, -Z + 1.6], ...q });
    b.tree(5.2, { at: [15.4, 0, -9.6], color: P.leafDark });
    // washing behind the garages
    b.loose(() => {
      b.beam([-12, 2.1, -9.2], [-4, 2.1, -9.2], 0.03, 0.03, P.iron, q);
      for (const x of [-12, -4]) b.cyl(0.05, 2.15, P.iron, { at: [x, 0, -9.2], segs: 5, ...q });
      for (const [i, x] of [-11, -9.7, -8.5, -6.6, -5.3].entries()) b.box(0.9, 0.85, 0.03, [P.whitewash, P.khakiCanvas, P.whitewash, P.shutterBlueLevant, P.khakiCanvas][i], { at: [x, 1.24, -9.2], ...q });
    });
  });

  // ---- the fence: concrete posts leaning out at the top, seven wires, a gate
  const post = new Bag(), wire = new Bag(), gap = GX;
  for (const s of RING) {
    const { f, hl } = sideOf(FX, FZ, s), n = Math.round((hl * 2) / 3.6);
    for (let i = 0; i <= n; i++) {
      const x = -hl + (i * hl * 2) / n;
      if (s === '+z' && Math.abs(x - gap) < 3.4) continue;
      if (i < n) post.box(f, x - 0.07, x + 0.07, 0, 2.5, -0.07, 0.07);
    }
    for (const y of [0.35, 0.75, 1.15, 1.55, 1.95, 2.35]) for (const [a, c] of (s === '+z' ? [[-hl, gap - 3.5], [gap + 3.5, hl]] : [[-hl, hl]]) as Pt[]) wire.box(f, a, c, y, y + 0.035, -0.017, 0.017);
  }
  for (const e of [-3.5, 3.5]) post.box(fr([gap + e, 0, FZ]), -0.18, 0.18, 0, 2.8, -0.18, 0.18);
  post.add(b, P.concreteDark);
  wire.add(b, tint(P.iron, 0.12));
  b.box(6.6, 0.05, FZ - (Z + ZC), tint(P.gravel, -0.04), { at: [GX, 0, (FZ + Z + ZC) / 2], ...q });

  // ---- lamps, on brackets at the corners and over the gate
  const lit: [number, number, number, number][] = [[GX, 4.75, Z + ZC + 0.75, 6], [-X - 0.4, 6.8, Z + ZC - 1, 6], [-X - 0.4, 6.8, -Z + ZC + 1, 6], [X + 0.4, 6.8, -Z + ZC + 1, 6], [-12, 3.5, 2.2 + ZC, 5], [4, 3.5, 2.2 + ZC, 5]];
  for (const [x, y, z, r] of lit) { b.box(0.4, 0.22, 0.4, P.windowLit, { at: [x, y, z], ...q }); b.light([x, 0, z + (Math.abs(x) > 20 ? 0 : 0.6)], r, now ? 0xe8f0ff : 0xffe0a8); }

  // ---- what stands about in each decade
  const mast: [number, number, number] = [TX + 2.5, TT, TZ + ZC - 2.4];
  b.beam([mast[0], TT, mast[2]], [mast[0], TT + 5, mast[2]], 0.09, 0.09, P.white, q);
  b.box(0.04, 1.05, 1.7, police ? P.white : P.linenSail, { at: [mast[0], TT + 3.9, mast[2] - 0.95], ...q });
  if (!police) {
    lorry(b, [-10, 0, 7.4 + ZC], Math.PI / 2, mix(P.olive, P.khakiCanvas, 0.4));
    lorry(b, [GX + 0.2, 0, 24], 0, mix(P.olive, P.khakiCanvas, 0.4));
    car(b, 'thirties', P.black, [7, 0, 23.2], Math.PI / 2);
  } else if (!court) {
    jeep(b, [7, 0, 23.4], Math.PI / 2, { color: mix(P.shutterBlueLevant, P.iron, 0.4) });
    jeep(b, [-10, 0, 7.4 + ZC], 0.3, { top: true });
    car(b, 'thirties', P.black, [12.4, 0, 23.4], Math.PI / 2);
  }
  if (court) {
    // 1980: a flat-roofed annexe for the court beside the ring, and a car park along the front
    const ax = X + 3.6, az = -8.4, aw = 5.4, ad = 18, A = new Bag(), g = new Bag(), r = new Bag(), c2 = now ? P.whiteCityCream : P.shikunPlaster;
    tower(A, [ax, 0, az], aw / 2, ad / 2, 3.3, 0.35, { t: 0.2 });
    const fa = fr([ax + aw / 2, 0, az], Math.PI / 2), fz = fr([ax, 0, az + ad / 2]);
    for (let i = 0; i < 5; i++) { g.pane(fa, -7.2 + i * 3.6, 1.1, 2.2, 1.2, 0.03); r.box(fa, -8.5 + i * 3.6, -8.3 + i * 3.6, 0.6, 2.8, 0, 0.4); }
    r.box(fz, -1.3, 1.3, 2.5, 2.68, 0, 1.5);
    A.add(b, c2);
    g.add(b, P.windowDark);
    r.add(b, P.concrete);
    b.panel(1.7, 2.25, P.glassDark, { at: [ax, 0, az + ad / 2], depth: 0.05 });
    b.box(29.5, 0.04, 8, P.asphalt, { at: [13.45, 0, 24.8], ...q });
    const L = new Bag();
    for (let i = 0; i <= 9; i++) L.box(fr([2 + i * 2.75, 0, 26.2]), -0.05, 0.05, 0.03, 0.055, -2.3, 2.3);
    L.add(b, P.white);
    const paint = [P.white, P.shutterBlueLevant, tint(P.sand, -0.05), P.brickRed, P.steel];
    for (const [k, i] of [0, 1, 3, 4, 6, 8].entries()) car(b, now ? 'modern' : 'sixties', paint[k % 5], [3.4 + i * 2.75, 0, 26.2], k % 2 ? 0 : Math.PI);
    car(b, now ? 'modern' : 'sixties', P.white, [-10, 0, 7.6 + ZC], Math.PI / 2);
    b.collider(aw, ad, { at: [ax, 0, az] });
  }
  if (now) {
    // 2005: an air-conditioner under many a window, a thicker mast of aerials, dishes
    const U = new Bag();
    b.sym((s) => { const f = sideOf(X, Z, s > 0 ? '+x' : '-x').f; for (let i = 3; i < 12; i += 2) U.box((x, y, z) => { const p = f(x, y, z); return [p[0], p[1], p[2] + ZC]; }, -Z + 1.5 + i * 3.4, -Z + 2.4 + i * 3.4, S + 0.7, S + 1.35, 0, 0.35); });
    const F = sideOf(X, Z, '+z').f;
    for (let i = 0; i < 13; i += 2) { const x = -26.4 + (i + 0.5) * 3.554; U.box((u, y, z) => { const p = F(u, y, z); return [p[0], p[1], p[2] + ZC]; }, x - 0.45, x + 0.45, S + 0.45, S + 1.05, 0, 0.36); }
    for (let i = 0; i < 9; i++) U.box(fr([-22 + i * 4.6, H, Z + ZC - 4.5]), -0.45, 0.45, 0, 0.8, -0.25, 0.25);
    U.add(b, P.whitewash);
    for (const [x, z] of [[-20, Z + ZC - 6.4], [16, -Z + ZC + 3]]) satelliteDish(b, [x, H, z], 0.6, { r: 0.55 });
    for (const y of [4, 5.6, 7]) b.box(1.5, 0.9, 0.18, P.concreteWhite, { at: [TX - 1.7, TT + y, TZ - 1.4 + ZC], ...q });
  }

  // ---- what stops a walker: the ring but for its gate, the garages, the fence
  b.sym((s) => b.collider(D, Z * 2, { at: [s * (X - D / 2), 0, ZC] }));
  b.collider(X * 2, D, { at: [0, 0, ZC - Z + D / 2] });
  b.collider(GX - GW + X, D, { at: [(GX - GW - X) / 2, 0, ZC + Z - D / 2] });
  b.collider(X - GX - GW, D, { at: [(GX + GW + X) / 2, 0, ZC + Z - D / 2] });
  b.collider(TH * 2, TH * 2, { at: [TX, 0, TZ + ZC] });
  b.collider(28.8, 6.2, { at: [-2.4, 0, -2.9 + ZC] });
  ringCollide(b, FX, FZ, 0.3, GX - 3.4, GX + 3.4);
}

/** A canvas-topped lorry of the 1940s, nose to local +Z. About 230 triangles. */
function lorry(b: Builder, at: [number, number, number], rotY: number, color: number) {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(1.9, 0.3, 5.4, P.castIron, { at: [0, 0.6, 0], ...q });
      b.box(1.3, 0.75, 1.3, color, { at: [0, 0.9, 2.2], ...q });
      b.box(1.9, 1.35, 1.1, color, { at: [0, 0.9, 1], ...q });
      b.panel(1.6, 0.5, P.windowDark, { at: [0, 1.65, 1.55], glow: false });
      b.box(2, 0.65, 3.2, color, { at: [0, 0.9, -1.2], ...q });
      b.vault(2, 3.2, P.khakiCanvas, { at: [0, 1.55, -1.2], squash: 0.9, segs: 6, ...q });
      for (const z of [1.9, -1.6]) b.sym((s) => b.log(0.43, 0.28, P.castIron, { at: [s * 0.82, 0, z], segs: 8, ...q }));
    });
  });
}

export const policeFort: BuildingDef = {
  id: 'police-fort',
  name: 'Tegart fort',
  style: 'British Mandate, reinforced concrete',
  date: '1940 to 1941',
  summary:
    'A two-storey ring of reinforced concrete round a yard, with a square watch tower at one corner. It was built by the British government of Palestine as a police station. ' +
    'During the Arab revolt of 1936 to 1939 many rural police posts were attacked or given up. Sir Charles Tegart, who had been head of the police in Calcutta, was sent to advise in 1937 and proposed a chain of strong stations on the main roads. ' +
    'The Public Works Department worked from a few standard plans. Foster Turner and Otto Hoffman were among the architects. Counts of the stations vary from about 55 to 63. The contractors were local firms, Solel Boneh among them. ' +
    'Inside were offices, a radio room, stores, stables or garages and family quarters, so that the garrison could shut the gate and hold out. A fort of this family at Latrun is now a museum and memorial of the Israeli armoured corps, and many others are still police stations.',
  materials: ['reinforced concrete', 'steel doors, windows and shutters', 'barbed wire on concrete posts', 'asphalted flat roofs'],
  lookFor: [
    { label: 'Watch tower', note: 'A plain square shaft with slits under its flat top, for looking out and for firing along two sides of the fort. It is the mark of the standard plan.', at: [25, 13.9, 19.2] },
    { label: 'Slit windows', note: 'On the ground floor the windows are strips of narrow openings between concrete piers. They let in air and light, and nobody can climb through.', at: [-17, 2, 19.7] },
    { label: 'Steel windows upstairs', note: 'Out of reach from the ground, the offices and barrack rooms have one long row of ordinary steel windows, much as a school or a factory of the 1930s would.', at: [-12, 6.2, 19.7] },
    { label: 'Lorry gate', note: 'The one way into the yard, under the building, closed by steel leaves.', at: [-4.6, 3.6, 19.8] },
    { label: 'Married quarters', note: 'Families lived in the range at the back. Its shuttered windows and gallery make it look like a small block of flats.', at: [0.3, 5.9, -22.8] },
    { label: 'Searchlight and wireless', note: 'The tower swept the road with light and kept in touch with the other forts by radio when telephone wires were cut.', at: [27.2, 17.6, 18.2] },
  ],
  modelledOn:
    'The police stations at Lydda, Ramla and Latrun, of 1940 to 1941, drawn from photographs: a tower at one corner of the front, slits below and wide windows above. The ring, 56 by 42 metres, follows the general plan and not the measurements of any one of them.',
  influences: ['police-forts'],
  revisions: [
    {
      year: 1948,
      note: 'The British police left in the spring of 1948. In July Israeli forces took the town, and most of its Arab inhabitants were expelled on the army’s order. The fort became a station of the Israeli police. Doors and shutters are painted blue.',
    },
    {
      year: 1980,
      note: 'The town has grown round the fort. A low annexe for a court stands beside it, and part of the ground inside the fence is a car park. The year is typical.',
    },
    {
      year: 2005,
      note: 'Still a police station. The concrete has been painted, air-conditioners hang under the windows and the mast carries telephone aerials.',
    },
  ],
  build,
};
