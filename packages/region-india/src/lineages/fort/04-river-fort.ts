import { P, bays, mix, neem, tint, type BuildingDef, type Builder, type Vec3 } from '@ah/kit';
import { Bag, arches, blindArch, bracketPosts, flatBlock, fr, merlonRing, merlons, flight, mound, patches, ringWall, sideOf, torch, type Pt } from './shared';

/*
 * The Mughal fort on the bank. Heights: the land is 0, the court inside is filled to COURT, the
 * river terrace to TERR, and the wall walk is at TOP. The river wall and its bastions are carried
 * down to FOOT, because the bank falls away in front of them (its top is at local z = +29).
 * What the sale of 1856 leaves (the filled platform, the river wall, the lower walls) is drawn by the
 * same code before and after.
 */
const X = 30, ZF = 27.4, ZB = -15.5;
const ZC = (ZF + ZB) / 2, HZ = (ZF - ZB) / 2;
const COURT = 5, TERR = 9.4, TOP = 10.5, FOOT = -3.2;
const out = (y: number) => 1 + ((TOP - y) / (TOP - FOOT)) * 1.0;
const GATE = 4.4; // half-width of the opening in the landward wall
const RAMP = 2.7; // half-width of the elephant ramp
const T0 = 13.4; // the court edge of the river terrace

const RED = P.sikriRed, PALE = tint(P.sikriRed, 0.05), CORE = P.lakhauri;
const TRIM = mix(P.sikriRed, P.buffSandstone, 0.5);

/** A roof kiosk drawn simply, 1.9 m across and 3 m high at k = 1: about 140 triangles. */
function kiosk(b: Builder, at: Vec3, k: number, plinth = 0.18) {
  b.group({ at, scale: k }, () => {
    const T = new Bag(), f = fr([0, 0, 0]);
    T.box(f, -0.95, 0.95, 0, plinth, -0.95, 0.95);
    for (const x of [-0.76, 0.76]) for (const z of [-0.76, 0.76]) T.box(f, x - 0.1, x + 0.1, plinth, 1.75, z - 0.1, z + 0.1);
    T.box(f, -0.9, 0.9, 1.75, 1.95, -0.9, 0.9);
    ringWall(T, 0.88, 0.88, [[0, 1.86], [0.42, 1.68], [0.42, 1.75], [0, 2.02]]);
    T.add(b, RED);
    b.lathe([[0.76, 1.95], [0.78, 2.2], [0.62, 2.56], [0.3, 2.82], [0, 2.95]], P.chunam, { segs: 10, jitter: false });
    b.cone(0.07, 0.5, P.kalashGold, { at: [0, 2.9, 0], segs: 4, jitter: false });
  });
}

/** An eight-sided bastion of stone, r at the top, from FOOT or the ground to y1. */
function bastion(b: Builder, x: number, z: number, r: number, y0: number, y1: number, segs = 8) {
  const foot = r * 1.14;
  b.cyl(foot, y1 - y0, RED, { at: [x, y0, z], rTop: r, segs, rotY: Math.PI / segs, jitter: false });
  for (const y of [COURT, TERR - 0.32]) if (y1 > COURT) {
    const k = r + ((foot - r) * (y1 - y)) / (y1 - y0) + 0.09;
    b.cyl(k, 0.26, TRIM, { at: [x, y, z], segs, rotY: Math.PI / segs, jitter: false });
  }
}

/** A sloping stone eave round a box, cheap: four mitred slabs. */
function eave(T: Bag, w: number, d: number, y: number, reach: number, drop: number) {
  ringWall(T, w / 2, d / 2, [[-0.05, y], [reach, y - drop], [reach, y - drop + 0.09], [-0.05, y + 0.14], [-0.05, y]].map(([a, h]) => [a, h] as Pt));
}

/** A hall of posts and brackets under a flat roof with a deep eave. */
function pillaredHall(b: Builder, at: Vec3, nx: number, nz: number, bay: number, h: number) {
  const xs = bays(Array(nx).fill(bay)), zs = bays(Array(nz).fill(bay));
  const w = nx * bay, d = nz * bay;
  b.group({ at }, () => {
    const Q = new Bag();
    bracketPosts(Q, fr([0, 0, 0]), xs, [zs[0], zs[nz]], 0.36, h, 0.75);
    bracketPosts(Q, fr([0, 0, 0]), [xs[0], xs[nx]], zs.slice(1, nz), 0.36, h, 0.75);
    Q.add(b, RED);
    for (const z of zs) b.box(w + 0.36, 0.38, 0.34, PALE, { at: [0, h, z] });
    b.sym((s) => b.box(0.34, 0.36, d, PALE, { at: [(s * w) / 2, h, 0] }));
    b.box(w + 0.6, 0.3, d + 0.6, RED, { at: [0, h + 0.38, 0] });
    const E = new Bag();
    eave(E, w + 0.5, d + 0.5, h + 0.5, 1.25, 0.45);
    E.add(b, PALE);
    b.box(w + 0.7, 0.4, d + 0.7, PALE, { at: [0, h + 0.68, 0] });
    b.box(w, 0.03, d, P.limewashOld, { at: [0, h + 1.08, 0] });
  });
}

/** The public hall outside the wall: three aisles behind an arcade. It outlives the fort. */
function audienceHall(b: Builder) {
  b.group({ at: [-19, 0, -26.4], rotY: Math.PI }, () => {
    const w = 21, d = 9.6, h = 4.6;
    b.terrace(w + 2, d + 2, 0.8, tint(RED, -0.02), { top: P.buffSandstone, stairs: [{ side: '+z', w: 5 }] });
    b.box(w, h, 0.6, RED, { at: [0, 0.8, -d / 2 + 0.3] });
    const D = new Bag();
    b.sym((s) => {
      b.box(0.6, h, d, RED, { at: [s * (w / 2 - 0.3), 0.8, 0] });
      for (const z of [-3, 0, 3]) blindArch(D, fr([(s * w) / 2, 1.5, 0], (s * Math.PI) / 2), z, 0, 1.4, 2.6);
    });
    D.add(b, tint(RED, -0.06));
    const A = new Bag();
    arches(A, fr([0, 0.8, d / 2]), -w / 2, w / 2, 0, h, 7, { open: 2.2, openH: 3.7, shape: 'pointed', t: 0.6, both: true });
    A.add(b, RED);
    for (let i = 0; i < 7; i++) b.panel(2.75, 0.1, PALE, { at: [-9 + i * 3, 4.75, d / 2], depth: 0.05 });
    const Q = new Bag();
    bracketPosts(Q, fr([0, 0.8, 0]), bays([3, 3, 3, 3, 3]), [-1.5, 1.7], 0.4, h - 0.02, 0.9);
    Q.add(b, RED);
    b.box(w + 0.2, 0.35, d + 0.2, RED, { at: [0, 0.8 + h, 0] });
    b.chhajja(w + 0.2, 1.2, PALE, { at: [0, 0.8 + h, d / 2 + 0.1], spacing: 3, bracketH: 0.6 });
    const E = new Bag();
    ringWall(E, w / 2, d / 2, [[-0.3, 5.75], [-0.3, 6.35], [0.1, 6.35], [0.1, 5.75]]);
    E.add(b, PALE);
    b.box(1.6, 2.6, 0.1, P.oakDark, { at: [0, 0.8, -d / 2 - 0.02] });
  });
  b.collider(21, 1, { at: [-19, 0, -21.9] });
  b.sym((s) => b.collider(0.6, 9.6, { at: [-19 + s * 10.2, 0, -26.4] }));
  b.deck(23, 11.6, 0.8, { at: [-19, 0, -26.4] });
}

/** The mouth of the great well, on top of its tower at height y. */
function wellMouth(b: Builder, y: number) {
  b.lathe([[2.75, 0], [2.75, 0.5], [2.35, 0.5], [2.35, 0.05]], P.buffSandstone, { at: [-X, y, ZF - 0.4], segs: 14, jitter: false });
  b.cyl(2.36, 0.06, 0x1c2a30, { at: [-X, y, ZF - 0.4], segs: 14, jitter: false });
}

/** What is never pulled down: the filled platform, the river wall and the lower part of the land walls. */
function substructure(b: Builder) {
  b.solid(() => {
    const L = new Bag(), S = new Bag();
    b.group({ at: [0, 0, ZC] }, () => {
      ringWall(L, X, HZ, [[out(COURT), COURT], [out(0), 0], [out(FOOT), FOOT]], { gaps: { '-z': [[-GATE, GATE]] } });
      ringWall(L, X, HZ, [[out(TERR), TERR], [out(COURT), COURT]], { sides: ['+z'] });
      for (const y of [COURT, TERR - 0.32]) ringWall(S, X, HZ, [[out(y) + 0.1, y], [out(y) + 0.1, y + 0.26], [out(y), y + 0.26]], { sides: y === COURT ? undefined : ['+z'], gaps: { '-z': [[-GATE, GATE]] } });
      L.add(b, RED);
      S.add(b, TRIM);
      // dressed blocks picked out on the red facing
      for (const [s, n] of [['+z', 84], ['+x', 22], ['-x', 22], ['-z', 20]] as const) {
        const { f, hl } = sideOf(X, HZ, s);
        if (s === '-z') for (const g of [-1, 1]) patches(b, f, g < 0 ? -hl + 4 : 9.5, g < 0 ? -9.5 : hl - 4, 0.3, COURT, out, n / 2, RED, { w: 1.2, h: 0.5, seed: g + 5, spread: 0.028 });
        else patches(b, f, -hl + 4, hl - 4, s === '+z' ? -2 : 0.3, s === '+z' ? TERR - 0.2 : COURT, out, n, RED, { w: 1.2, h: 0.5, seed: n, spread: 0.028 });
      }
    });
    // sunk arched panels between the bastions, and slits low down to air the vaults
    const A1 = new Bag(), A2 = new Bag(), A3 = new Bag(), rf = fr([0, 0, ZF]);
    const zo = (y: number) => out(y) + 0.06;
    for (const x of [-20.4, -16.4, -4.4, 0, 4.4, 16.4, 20.4, 24.4]) {
      blindArch(A1, rf, x, 5.55, 2.6, 3.3, zo(5.55), zo(8.85));
      blindArch(A2, rf, x, 5.55, 2.0, 2.95, zo(5.55) + 0.05, zo(8.5) + 0.05);
      A3.box(rf, x - 0.17, x + 0.17, 6.2, 7.2, 1, out(6.2) + 0.13);
      A3.box(rf, x - 0.15, x + 0.15, 2.6, 3.5, 1, out(2.6) + 0.05);
    }
    A1.add(b, TRIM);
    A2.add(b, tint(RED, -0.04));
    A3.add(b, P.black);
    // the fill: court and terrace floors, the wall that holds the terrace, the ramp in its cutting
    const F = new Bag(), W = new Bag(), R = new Bag();
    const xi = X - 1.2, z1 = 7.5;
    for (const s of [-1, 1]) F.flat(Math.min(s * RAMP, s * xi), Math.max(s * RAMP, s * xi), COURT, ZB + 1.2, T0);
    F.flat(-RAMP, RAMP, COURT, z1, T0);
    F.flat(-xi, xi, TERR, T0, ZF);
    F.add(b, mix(P.earth, P.sand, 0.3));
    W.quad([-xi, COURT, T0], [xi, COURT, T0], [xi, TERR, T0], [-xi, TERR, T0]);
    for (const s of [-1, 1]) W.tri([s * RAMP, 0, ZB - 1], [s * RAMP, COURT, ZB - 1], [s * RAMP, COURT, z1]);
    W.add(b, tint(CORE, -0.02));
    R.quad([-RAMP, 0, ZB - 1], [RAMP, 0, ZB - 1], [RAMP, COURT, z1], [-RAMP, COURT, z1]);
    R.add(b, mix(P.gravel, P.sikriRed, 0.25));
    // where it can be walked
    const n = 12, run = z1 - ZB + 1;
    for (let i = 0; i < n; i++) b.deck(RAMP * 2, run / n + 0.05, ((i + 0.5) / n) * COURT, { at: [0, 0, ZB - 1 + ((i + 0.5) / n) * run] });
    b.sym((s) => b.deck(xi - RAMP, T0 - ZB - 1.2, COURT, { at: [(s * (xi + RAMP)) / 2, 0, (T0 + ZB + 1.2) / 2] }));
    b.deck(RAMP * 2, T0 - z1, COURT, { at: [0, 0, (T0 + z1) / 2] });
    b.deck(xi * 2, ZF - T0, TERR, { at: [0, 0, (ZF + T0) / 2] });
    // two flights up to the terrace, against its wall
    b.sym((s) => {
      b.group({ at: [s * 6.6, COURT, T0 - 1.1], rotY: (s * Math.PI) / 2 }, () => flight(b, 2.2, TERR - COURT, 7, 16, tint(RED, 0.02)));
      for (let i = 0; i < 6; i++) b.deck(1.2, 2.2, COURT + ((i + 0.5) / 6) * (TERR - COURT), { at: [s * (10.1 - ((i + 0.5) / 6) * 7), 0, T0 - 1.1] });
    });
    // the river bastions, half of each standing out from the wall, and the well tower at the west end
    for (const x of [-10.4, 10.4]) bastion(b, x, ZF + 0.6, 3.56, FOOT, TERR);
    bastion(b, X, ZF, 3.96, FOOT, TERR);
    bastion(b, X, ZB, 3.9, 0, COURT);
    bastion(b, -X, ZB, 3.9, 0, COURT);
    // the well tower: solid masonry round a shaft; the mouth of the shaft is drawn as a dark disc in its kerb
    const wx = -X, wz = ZF - 0.4;
    b.lathe([[5.4, FOOT], [4.77, TERR], [0, TERR]], RED, { at: [wx, 0, wz], segs: 18, jitter: false });
    for (const [y, r] of [[COURT, 5.12], [TERR - 0.32, 4.88]] as const) b.cyl(r, 0.26, TRIM, { at: [wx, y, wz], segs: 18, jitter: false });
  });
}

/** The walls, gate, palace and garden of 1590. */
function palace(b: Builder) {
  // upper land walls: red outside, thin brick inside
  const U = new Bag(), I = new Bag(), M = new Bag(), S = new Bag(), N = new Bag();
  const gaps = { '-z': [[-GATE, GATE] as Pt] };
  b.group({ at: [0, 0, ZC] }, () => {
    ringWall(U, X, HZ, [[out(TOP), TOP], [out(COURT), COURT]], { sides: ['+x', '-z', '-x'], gaps });
    ringWall(U, X, HZ, [[out(TOP), TOP], [out(TERR), TERR]], { sides: ['+z'] });
    ringWall(I, X, HZ, [[-1.2, COURT], [-1.2, TOP]], { sides: ['+x', '-z', '-x'], gaps });
    ringWall(I, X, HZ, [[-1.2, TOP], [1, TOP]], { gaps });
    ringWall(I, X, HZ, [[-1.2, TERR], [-1.2, TOP]], { sides: ['+z'] });
    ringWall(S, X, HZ, [[out(TERR) + 0.1, TERR - 0.32], [out(TERR) + 0.1, TERR - 0.06], [out(TERR), TERR - 0.06]], { sides: ['+x', '-z', '-x'], gaps });
    const o = { h: 1.35, step: 2.25, t: 0.55, z: 0.72 };
    for (const s of ['+z', '+x', '-z', '-x'] as const) {
      const { f, hl } = sideOf(X, HZ, s);
      for (const [x0, x1] of (s === '+z' ? [[-hl + 4.6, -13.6], [-7.2, 7.2], [13.6, hl - 3.4]] : s === '-z' ? [[-hl + 3.6, -8.6], [8.6, hl - 3.6]] : [[-hl + 3.6, hl - 3.6]]) as Pt[]) merlons(N, f, x0, x1, TOP, o);
    }
    U.add(b, RED);
    I.add(b, CORE);
    S.add(b, TRIM);
    N.add(b, PALE);
  });
  // bastion tops: the land corners rise to full height; merlons, and a kiosk on each
  for (const x of [-X, X]) {
    b.cyl(3.9, TOP + 0.7 - COURT, RED, { at: [x, COURT, ZB], rTop: 3.7, segs: 8, rotY: Math.PI / 8, jitter: false });
    merlonRing(M, x, ZB, TOP + 0.7, 3.6, 9, { h: 1.35 });
  }
  b.cyl(3.96, TOP + 0.7 - TERR, RED, { at: [X, TERR, ZF], rTop: 3.9, segs: 8, rotY: Math.PI / 8, jitter: false });
  for (const x of [-10.4, 10.4]) b.cyl(3.56, TOP + 0.7 - TERR, RED, { at: [x, TERR, ZF + 0.6], rTop: 3.5, segs: 8, rotY: Math.PI / 8, jitter: false });
  b.lathe([[4.77, TERR], [4.7, TOP + 0.2], [0, TOP + 0.2]], RED, { at: [-X, 0, ZF - 0.4], segs: 18, jitter: false });
  wellMouth(b, TOP + 0.2);
  merlonRing(M, X, ZF, TOP + 0.7, 3.8, 9, { h: 1.35 });
  for (const x of [-10.4, 10.4]) merlonRing(M, x, ZF + 0.6, TOP + 0.7, 3.4, 9, { h: 1.35 });
  merlonRing(M, -X, ZF - 0.4, TOP + 0.2, 4.7, 12, { h: 1.35 });
  for (const [x, z] of [[X, ZF], [-10.4, ZF + 0.6], [10.4, ZF + 0.6], [X, ZB], [-X, ZB]] as Pt[]) {
    b.box(3.3, 0.7, 3.3, PALE, { at: [x, TOP + 0.7, z] });
    kiosk(b, [x, TOP + 1.4, z], 1.5);
  }
  // the gear for drawing water: beams and a wheel over the well shaft
  b.sym((s) => b.box(0.3, 2.6, 0.3, P.oakDark, { at: [-X + s * 2.9, TOP + 0.2, ZF - 0.4] }));
  b.box(6.6, 0.26, 0.3, P.oakDark, { at: [-X, TOP + 2.8, ZF - 0.4] });
  b.log(0.55, 0.22, P.oak, { at: [-X, TOP + 1.6, ZF - 0.4], axis: 'x', segs: 10 });

  // ---- the landward gate: a framed arch between two eight-sided towers
  b.pishtaq(6.4, 12, 3.2, RED, {
    at: [0, 0, ZB - 1.2], facing: '-z', open: 4, openH: 8.6, recess: 1.3, recessForm: 'flat',
    door: { w: 3.2, h: 6.2, through: true }, spandrel: PALE, surround: P.buffSandstone, boss: P.makrana, window: false,
  });
  const B1 = new Bag(), B2 = new Bag();
  merlons(M, fr([0, 0, ZB - 1.2], Math.PI), -3.1, 3.1, 12, { h: 1.3, step: 1.24, t: 0.45, z: 1.2 });
  b.sym((s) => {
    const x = s * 6, z = ZB - 1.4;
    b.cyl(3.3, 13, RED, { at: [x, 0, z], rTop: 2.9, segs: 8, rotY: Math.PI / 8, jitter: false });
    for (const [y, r] of [[4.4, 3.27], [8.8, 3.13], [12.5, 3.02]] as const) b.cyl(r, 0.28, TRIM, { at: [x, y, z], segs: 8, rotY: Math.PI / 8, jitter: false });
    merlonRing(M, x, z, 13, 2.85, 7, { h: 1.3, t: 0.45 });
    kiosk(b, [x, 13, z], 1.5, 0.6);
    // blind arches in two storeys on the outer faces, picked out in paler stone
    for (const y of [1, 5.4]) {
      const bf = fr([x, y, z - (3.3 - y * 0.031) * Math.cos(Math.PI / 8)], Math.PI);
      blindArch(B1, bf, 0, 0, 1.7, 3, 0.04, -0.03);
      blindArch(B2, bf, 0, 0, 1.25, 2.65, 0.08, 0.02);
    }
    b.box(0.16, 5.4, 1.5, P.oakDark, { at: [s * 1.68, 0, ZB + 1.0] });
  });
  M.add(b, PALE);
  B1.add(b, P.buffSandstone);
  B2.add(b, tint(RED, -0.04));

  // ---- the river terrace: the prince's pavilion, open to the water, with two kiosks on the roof
  b.box(15, 0.6, 9.6, RED, { at: [0, TERR, 20.6] });
  b.stairs(3, 0.6, 0.9, 3, PALE, { at: [0, TERR, 15.4], rotY: Math.PI });
  pillaredHall(b, [0, TERR + 0.6, 20.8], 5, 3, 2.5, 3.5);
  b.sym((s) => {
    b.jali(2.1, 1.0, PALE, { at: [s * 5, TERR + 0.6, 24.55], pattern: 'diagonal', backing: null });
    kiosk(b, [s * 4.6, TERR + 5.18, 20.8], 1.1, 0.4);
  });
  // the women's rooms: closed walls, and pierced screens towards the river
  const zx = 19.6, zz = 20.4;
  b.box(12.4, 4.4, 8, RED, { at: [zx, TERR, zz], jitter: false });
  const K = new Bag();
  for (const x of [-4, 0, 4]) {
    b.jali(2.4, 2.4, PALE, { at: [zx + x, TERR + 1, zz + 4], pattern: 'diagonal', cell: 0.5 });
    blindArch(K, fr([zx, TERR + 0.2, zz - 4], Math.PI), x, 0, 1.9, 2.7);
  }
  K.add(b, tint(RED, -0.06));
  b.panel(1.1, 2.1, P.oakDark, { at: [zx, TERR + 0.2, zz - 4.03], facing: '-z', depth: 0.03 });
  const E = new Bag();
  b.group({ at: [zx, 0, zz] }, () => {
    eave(E, 12.4, 8, TERR + 4.2, 1.1, 0.4);
    ringWall(E, 6.2, 4, [[-0.3, TERR + 4.4], [-0.3, TERR + 5], [0, TERR + 5], [0, TERR + 4.4]]);
    E.add(b, PALE);
    b.box(11.8, 0.05, 7.4, P.chunam, { at: [0, TERR + 4.4, 0] });
  });
  // the bath-house: thick plain walls and two low domes
  b.box(9, 3.6, 7, P.limewashOld, { at: [-19, TERR, 20.4] });
  b.box(9.3, 0.25, 7.3, PALE, { at: [-19, TERR + 3.6, 20.4] });
  b.panel(1, 2, P.oakDark, { at: [-19, TERR, 16.9], facing: '-z', depth: 0.03 });
  b.sym((s) => b.indoDome(1.7, P.limewashOld, { at: [-19 + s * 2.2, TERR + 3.85, 20.4], segs: 12, rows: 4, rise: 0.8, finial: 'none' }));

  // ---- the court: a four-part garden on one side, stables and stores on the other
  const G = new Bag(), W = new Bag();
  for (const [x, z] of [[11, -7.4], [21, -7.4], [11, 2.8], [21, 2.8]] as Pt[]) G.flat(x - 4.3, x + 4.3, COURT + 0.12, z - 4.4, z + 4.4);
  G.add(b, P.grass);
  b.box(19.4, 0.08, 19.8, P.buffSandstone, { at: [16, COURT, -2.3], jitter: false });
  W.flat(6.4, 25.6, COURT + 0.13, -2.7, -1.9);
  W.flat(15.6, 16.4, COURT + 0.13, -12, 7.4);
  W.add(b, P.water, { mat: 'glass' });
  b.box(3.4, 0.35, 3.4, PALE, { at: [16, COURT, -2.3] });
  b.box(2.6, 0.04, 2.6, P.water, { at: [16, COURT + 0.35, -2.3], mat: 'glass' });
  for (const [x, z] of [[11, -7.4], [21, -7.4], [11, 2.8], [21, 2.8]] as Pt[]) b.tree(4.4, { at: [x, COURT + 0.1, z], kind: 'cypress' });
  const A = new Bag();
  b.box(4.6, 3.6, 22, tint(CORE, 0.02), { at: [-26.4, COURT, -2.2] });
  arches(A, fr([-23.6, COURT, -2.2], Math.PI / 2), -11, 11, 0, 3.6, 7, { open: 2.2, openH: 2.8, shape: 'pointed', t: 0.5 });
  A.add(b, P.limewashOld);
  b.box(5.4, 0.25, 22.3, P.limewashOld, { at: [-26.2, COURT + 3.6, -2.2] });
  flatBlock(b, 9, 3.2, 4.4, P.limewashOld, { at: [-12, COURT, -11], doors: [-2.4, 2.4] });
  neem(b, 8, [-13.6, COURT, 0.6], { seed: 4 });
  torch(b, [3.6, 0, ZB - 5.4], 1.9);
  torch(b, [-3.6, 0, ZB - 5.4], 1.9);
  for (const x of [-3.75, 3.75]) b.cone(0.12, 0.3, P.windowLit, { at: [x, TERR + 0.62, 23.9], segs: 5 });
  b.light([0, TERR + 0.6, 21], 5, 0xffa050);
  torch(b, [4.4, COURT, 9.6], 1.8, 4);
}

/** Sawai Jai Singh's instruments, on the roof of the women's rooms. */
function observatory(b: Builder) {
  const y = TERR + 4.45, c = P.chunam, x = 19.6, z = 20.4;
  // the great gnomon: a stair whose slope points at the pole star (north is -z), between two quadrants
  b.extrude([[-2.9, 0], [2.7, 0], [2.7, 2.95]], 0.75, c, { at: [x, y, z], rotY: Math.PI / 2, jitter: false });
  b.sym((s) => {
    const pts: Pt[] = [];
    for (let i = 0; i <= 8; i++) pts.push([Math.sin((i / 8) * 1.45) * 2.3, 2.3 - Math.cos((i / 8) * 1.45) * 2.3 + 0.3]);
    for (let i = 8; i >= 0; i--) pts.push([Math.sin((i / 8) * 1.45) * 2.3 + 0.02 * i, 0]);
    b.extrude(s > 0 ? pts : pts.map(([u, v]) => [-u, v] as Pt), 0.7, tint(c, -0.03), { at: [x + s * 0.38, y, z - 0.2], jitter: false });
  });
  // a ring wall with a central post, for height and direction, and a hollow half-sphere sunk in a block
  b.lathe([[1.25, 0], [1.25, 1.3], [1.05, 1.3], [1.05, 0.1]], c, { at: [x + 4.3, y, z + 1.6], segs: 14, jitter: false });
  b.cyl(0.1, 1.5, c, { at: [x + 4.3, y, z + 1.6], segs: 6, jitter: false });
  b.lathe([[1.4, 0], [1.4, 0.95], [1.15, 0.95], [0.9, 0.5], [0.45, 0.2], [0, 0.12]], c, { at: [x - 4.3, y, z + 1.6], segs: 14, jitter: false });
  // a wall in the plane of north and south, with its two scribed arcs
  b.box(0.45, 2.3, 3.2, c, { at: [x - 4.4, y, z - 2], jitter: false });
  b.panel(2.4, 1.4, tint(P.lakhauri, 0.03), { at: [x - 4.17, y + 0.4, z - 2], facing: '+x', shape: 'round', depth: 0.02 });
}

/** After the sale: stumps of the land walls and heaps of broken brick on the platform. */
function ruin(b: Builder) {
  const grass = mix(P.grassDry, P.earth, 0.45), brick = mix(P.lakhauri, P.earth, 0.35);
  const T = new Bag();
  // ragged lengths of the walls, their brick core showing
  const stump = (f: ReturnType<typeof fr>, x0: number, x1: number, hs: number[]) => {
    const n = hs.length - 1;
    for (let i = 0; i < n; i++) {
      const a = x0 + ((x1 - x0) * i) / n, c = x0 + ((x1 - x0) * (i + 1)) / n, p = COURT + hs[i], q = COURT + hs[i + 1];
      T.quad(f(a, COURT, 1.35), f(c, COURT, 1.35), f(c, q, 1.1), f(a, p, 1.1));
      T.quad(f(a, COURT, -1.1), f(c, COURT, -1.1), f(c, q, -0.8), f(a, p, -0.8));
      T.quad(f(a, p, 1.1), f(c, q, 1.1), f(c, q, -0.8), f(a, p, -0.8));
    }
  };
  stump(sideOf(X, HZ, '+x').f, -20 + 0, 20, [5.2, 3.6, 2.2, 2.6, 0.9, 1.4, 0.5, 0.2]);
  stump(sideOf(X, HZ, '-x').f, -20, 20, [0.3, 1.2, 0.6, 2.4, 1.5, 3.2, 3.9, 5.2]);
  stump(sideOf(X, HZ, '-z').f, -27, -8, [0.4, 1.9, 1.2, 0.5, 0.9]);
  stump(sideOf(X, HZ, '-z').f, 8, 27, [1.6, 0.7, 2.6, 1.1, 0.4]);
  // what is left of the parapet on the river side, and the earth slumping at the terrace's ends
  const up = (hs: number[]) => hs.map((h) => TERR - COURT + h);
  stump(sideOf(X, HZ, '+z').f, -26, -13.6, up([0.9, 0.3, 0.5, 0.1, 0.2]));
  stump(sideOf(X, HZ, '+z').f, -7.4, 7.4, up([0.2, 0.8, 0.4, 0.1, 0.6, 0.9]));
  stump(sideOf(X, HZ, '+z').f, 13.6, 26.4, up([0.1, 0.3, 1, 0.6]));
  T.add(b, brick, { at: [0, 0, ZC] });
  const E = new Bag();
  for (const s of [-1, 1]) {
    E.quad([s * (X - 1.2), TERR, T0], [s * (X + 1.35), COURT, T0], [s * (X + 1.35), COURT, ZF], [s * (X - 1.2), TERR, ZF]);
    E.tri([s * (X - 1.2), TERR, T0], [s * (X + 1.35), COURT, T0], [s * (X - 1.2), COURT, T0]);
  }
  E.add(b, grass);
  wellMouth(b, TERR);
  // the red facing robbed in patches, and rubble on the bastions
  patches(b, fr([0, 0, ZF]), -26, 26, 0.5, TERR - 0.4, out, 46, tint(P.lakhauri, 0.05), { w: 2.1, h: 0.85, seed: 3, spread: 0.02 });
  for (const [i, x] of [-10.4, 10.4].entries()) mound(b, 3, 3, 0.8, i ? grass : brick, [x, TERR, ZF + 0.6], i + 20);
  mound(b, 3.4, 3.4, 0.9, brick, [X, TERR, ZF], 22);
  mound(b, 3.2, 3.2, 0.7, grass, [X, COURT, ZB], 23);
  mound(b, 3.2, 3.2, 0.9, brick, [-X, COURT, ZB], 24);
  // the two gate towers, broken off
  b.sym((s) => {
    b.cyl(3.3, s > 0 ? 6.4 : 4.6, RED, { at: [s * 6, 0, ZB - 1.4], rTop: 3.1, segs: 8, rotY: Math.PI / 8, jitter: false });
    mound(b, 2.6, 2.6, 1.0, brick, [s * 6, s > 0 ? 6.3 : 4.5, ZB - 1.4], s + 8);
  });
  for (const [x, z, rx, rz, h, y, i] of [
    [0, 20.6, 7.6, 4.6, 1.5, TERR, 1], [19, 20.2, 6.4, 4.4, 2.2, TERR, 2], [-19, 20.6, 5.2, 4, 1.7, TERR, 3],
    [16, -4, 7, 6, 1.3, COURT, 4], [-23.4, -4, 4, 8.4, 1.8, COURT, 5], [-11, -10, 5, 3.2, 1.1, COURT, 6],
  ] as const) mound(b, rx, rz, h, i % 2 ? grass : brick, [x, y, z], i);
  for (const [x, z, y] of [[8.6, 6.4, COURT], [-9.4, 5.2, COURT], [12.2, 24.4, TERR], [-9.6, 17.2, TERR]] as const) b.tree(1.7, { at: [x, y, z], kind: 'bush', color: P.leafDark });
  neem(b, 8, [-13.6, COURT, 0.6], { seed: 4 });
}

/** The town moves in: houses, a wrestling ground, a tea stall, a pole with its wires. */
function squatters(b: Builder) {
  const house = (x: number, y: number, z: number, w: number, d: number, h: number, c: number, rotY = 0) =>
    flatBlock(b, w, h, d, c, { at: [x, y, z], rotY, doors: [-w / 4], windows: [w / 5], parapet: 0.8, roof: P.cementPatch, door: P.doorBlue });
  house(20.4, COURT, -10.6, 7, 5, 3.1, P.distemperBlue);
  house(20.4, COURT + 3.1, -11.4, 4, 3.4, 2.8, tint(P.distemperBlue, 0.04));
  house(11.6, COURT, -11, 6.4, 5, 3, P.whitewashAged);
  house(24.2, COURT, 5.6, 6, 6, 3.1, P.distemperPink, -Math.PI / 2);
  house(-19.4, COURT, 8.6, 7, 4.6, 3, P.pwdYellow, Math.PI);
  house(-12, COURT, 9.2, 5, 4.4, 3, P.rajBrick, Math.PI);
  house(-4.4, TERR, 17, 6, 4.4, 3, P.whitewash, Math.PI);
  house(9.6, TERR, 17.2, 5.4, 4.6, 3, P.distemperGreen, Math.PI);
  // the wrestling ground: a pit of dug, oiled earth inside a low kerb, a shed and two clubs
  b.box(8, 0.35, 8, P.distemperGreen, { at: [2.6 - 10, COURT, -6.4] });
  b.box(7.2, 0.06, 7.2, tint(P.soil, 0.06), { at: [-7.4, COURT + 0.33, -6.4] });
  b.sym((s) => b.sym((q) => b.box(0.2, 3, 0.2, P.rccGrey, { at: [-7.4 + s * 3.8, COURT, -6.4 + q * 3.8] })));
  b.box(8.6, 0.12, 8.6, P.giSheetRust, { at: [-7.4, COURT + 3, -6.4] });
  // the tea stall on the approach, on the way in
  b.loose(() => {
    b.box(2.8, 0.9, 1.4, P.doorGreen, { at: [10.6, 0, -22] });
    for (const x of [9.2, 12]) for (const z of [-23.4, -20.6]) b.box(0.1, 2.3, 0.1, P.bamboo, { at: [x, 0, z] });
    b.box(3.6, 0.07, 3.4, P.tarpBlue, { at: [10.6, 2.3, -22], rot: [-0.08, 0, 0] });
    b.box(2.2, 0.42, 0.5, P.oak, { at: [10.6, 0, -24.2] });
    b.cyl(0.24, 0.4, P.aluminium, { at: [10.1, 0.9, -22], segs: 8 });
  });
  b.cyl(0.09, 7, P.concrete, { at: [5.6, 0, -25.4], segs: 6 });
  b.box(1.4, 0.1, 0.1, P.iron, { at: [5.6, 6.4, -25.4] });
  b.box(0.2, 0.1, 0.5, P.windowLit, { at: [5.6, 5.9, -25.7] });
  b.light([5.6, 0, -25.8], 6, 0xffe0b0);
}

function build(b: Builder) {
  substructure(b);
  audienceHall(b);
  // the approach from the land side
  b.box(6.4, 0.05, 15.4, mix(P.gravel, P.earth, 0.5), { at: [0, 0, -25], jitter: false });
  if (!b.since(1856)) {
    palace(b);
    if (b.since(1735)) observatory(b);
  } else {
    ruin(b);
    if (b.since(1970)) squatters(b);
  }
  // colliders: the walls (the platform is reached by the ramp)
  b.sym((s) => {
    b.collider(3, ZF - ZB, { at: [s * X, 0, ZC] });
    b.collider(X - GATE, 3, { at: [(s * (X + GATE)) / 2, 0, ZB] });
  });
  b.collider(X * 2, 3, { at: [0, 0, ZF] });
}

export const riverFort: BuildingDef = {
  id: 'river-fort',
  name: 'Mughal river fort',
  style: 'Mughal, Akbar’s reign',
  date: 'c. 1590',
  summary:
    'Raja Man Singh of Amber, chief among the Hindu princes at Akbar’s court and builder of the great temple at Vrindavan, rebuilds an old fort on the high bank between Agra and Delhi. Walls of thin brick faced with red sandstone hold up a platform of earth, and the prince’s rooms stand along its river edge, high above the water, where the air moves. ' +
    'Inside, posts, brackets and stone eaves carry the pavilions, while the gate is a tall framed arch: the mixed style of Agra Fort and Fatehpur Sikri. ' +
    'Outside the gate stands a hall of audience in three aisles. People call the place Kans ka Kila, the fort of Kans, the tyrant king of the Krishna story.',
  materials: ['thin brick (lakhauri) in lime mortar', 'red sandstone facing', 'earth fill', 'buff sandstone', 'lime plaster'],
  lookFor: [
    { label: 'River wall', note: 'A retaining wall as much as a rampart. It holds up the platform and keeps the flood off the bank; from the water it looks far taller than from the land.', at: [15.6, 7, 28.9] },
    { label: 'Open pavilion', note: 'A flat-roofed hall of square posts with bracket capitals and a deep stone eave (chhajja), set where it catches the river breeze.', at: [3.8, 13.4, 24.9] },
    { label: 'Kiosks (chhatris)', note: 'Small domed shelters on the bastions, for a lookout and for the skyline.', at: [10.4, 16.2, 28] },
    { label: 'Elephant ramp', note: 'The gate opens on a slope between walls, easy for elephants and horses and easy to defend from above.', at: [0, 3, -4] },
    { label: 'Well tower', note: 'A round bastion built about a deep shaft, so that the garrison can draw water inside its own walls.', at: [-30, 11.6, 31.6] },
    { label: 'Hall of audience', note: 'Two rows of red stone pillars make three aisles behind an arched front. It stands outside the fort proper, where the public could come.', at: [-19, 4.4, -31.6] },
  ],
  modelledOn:
    'Kans ka Kila, Mathura, rebuilt by Raja Man Singh of Amber in Akbar’s reign. The site, the massive base, the observatory and the three-aisled hall outside it are recorded by Joseph Tieffenthaler (1740s) and F. S. Growse (1883). Thomas and William Daniell drew the fort from the river in 1789, but the model does not follow their view: the gate, pavilions and garden are taken, much reduced, from Agra Fort.',
  influences: ['akbari-synthesis'],
  revisions: [
    {
      year: 1735,
      note:
        'Sawai Jai Singh of Jaipur, governor of the province of Agra in the 1720s and the best-known astronomer of his age, has an observatory of plastered brick set up on top of the fort, one of five. The Jesuit Joseph Tieffenthaler, here in the 1740s, saw a gnomon about 4 m high and some smaller dials on the roof, and thought them a feeble imitation of those at Jaipur but better placed, being so high. The date of the instruments is not recorded. It is usually taken to be the last of his five observatories, set up in the 1730s, after his star tables of about 1728. Their shapes here are borrowed from Jaipur and Delhi.',
    },
    {
      year: 1856,
      note:
        'A little before the rising of 1857, Growse writes, the government sold the buildings to the contractor Joti Prasad, who pulled them down for their materials, observatory and all. The massive base and the river wall stayed. The hall of audience outside the walls stayed too, and soon after the rising became a school, its arches blocked with mud until Growse had them opened again in the 1870s.',
    },
    {
      year: 1970,
      note: 'The platform has long been part of the town. Families live on it, in brick and cement houses; the wrestling ground and the tea stall are the model’s own. The base still helps to keep the river out.',
    },
  ],
  build,
};
