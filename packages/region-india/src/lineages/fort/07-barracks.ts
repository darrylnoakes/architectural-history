import { P, lamp, mix, neem, roofTank, tint, type BuildingDef, type Builder } from '@ah/kit';
import { Bag, arches, blindArch, fr, garrisonChurch, horse, stationGround, well, type Fr } from './shared';

const BRICK = P.brickRed, TRIM = P.chunam;

/** A barrack range L long with an arcaded veranda on every side, one or two storeys, and a raised ridge that lets hot air out. */
function range(b: Builder, x: number, z: number, L: number, core: number, floors: 1 | 2) {
  const v = 3, D = core + 2 * v, fh = 4.9, H = floors * fh, base = 0.7, electric = b.since(1948);
  b.group({ at: [x, 0, z] }, () => {
    b.box(L + 0.8, base, D + 0.8, P.lakhauri);
    b.box(L - 2 * v, H + 1.7, core, mix(TRIM, P.pwdYellow, 0.35), { at: [0, base, 0] });
    const A = new Bag(), C = new Bag(), W = new Bag(), S = new Bag(), LIT = new Bag();
    const sides: [Fr, number, number][] = [
      [fr([0, base, D / 2]), L, Math.round(L / 3.8)],
      [fr([0, base, -D / 2], Math.PI), L, Math.round(L / 3.8)],
      [fr([L / 2, base, 0], Math.PI / 2), D, Math.round(D / 4)],
      [fr([-L / 2, base, 0], -Math.PI / 2), D, Math.round(D / 4)],
    ];
    for (const [k, [f, len, n]] of sides.entries()) for (let j = 0; j < floors; j++) {
      const y0 = j * fh;
      arches(A, f, -len / 2, len / 2, y0, y0 + fh - 0.35, n, { open: 2.35, openH: j ? 3.4 : 3.75, t: 0.45, shape: j ? 'segmental' : 'round' });
      C.box(f, -len / 2 - 0.12, len / 2 + 0.12, y0 + fh - 0.35, y0 + fh, -0.5, 0.16);
      if (j) for (let i = 0; i < n; i++) {
        // the balustrade of the upper veranda
        const c = -len / 2 + ((i + 0.5) * len) / n;
        S.box(f, c - 1.18, c + 1.18, y0, y0 + 0.95, -0.32, -0.14);
      }
      // the doors of the rooms behind, one to every other arch
      if (k < 2) for (let i = 1; i < n - 1; i++) {
        const c = -len / 2 + ((i + 0.5) * len) / n, d = -v + 0.05;
        const lit = (i * 5 + j * 3 + k) % 7 === 0;
        const lo = y0 + (lit ? 0.9 : 0), hi = y0 + 2.7;
        (lit ? LIT : W).quad(f(c - 0.55, lo, d), f(c + 0.55, lo, d), f(c + 0.55, hi, d), f(c - 0.55, hi, d));
      }
    }
    A.add(b, BRICK);
    C.add(b, TRIM);
    S.add(b, tint(BRICK, 0.04));
    W.add(b, P.doorGreen);
    LIT.add(b, P.windowLit);
    if (floors === 2) b.box(L - 0.5, 0.24, D - 0.5, P.limewashOld, { at: [0, base + fh - 0.35, 0] });
    // the lean-to roof of the veranda, then a row of high vents, then the main roof
    const R = new Bag(), y = base + H, ym = y + 1.05;
    const o = [L / 2 + 0.5, D / 2 + 0.5], i0 = [L / 2 - v, core / 2];
    const ring = (X: number, Z: number, h: number) => [[-X, h, Z], [X, h, Z], [X, h, -Z], [-X, h, -Z]] as [number, number, number][];
    const a = ring(o[0], o[1], y - 0.12), c = ring(i0[0], i0[1], ym);
    for (let k = 0; k < 4; k++) R.quad(a[k], a[(k + 1) % 4], c[(k + 1) % 4], c[k]);
    R.quad(a[3], a[2], a[1], a[0]);
    R.add(b, P.khaprail);
    const V = new Bag();
    for (const s of [0, Math.PI]) for (let k = 0; k < Math.round(L / 5); k++) {
      const px = -L / 2 + v + 1.4 + (k * (L - 2 * v - 2.8)) / (Math.round(L / 5) - 1);
      const f = fr([0, ym, 0], s), d = core / 2 + 0.05;
      V.quad(f(px - 0.5, 0.1, d), f(px + 0.5, 0.1, d), f(px + 0.5, 0.5, d), f(px - 0.5, 0.5, d));
    }
    V.add(b, P.windowDark);
    b.gable(L - 2 * v + 0.6, core + 0.3, 2.5, P.khaprail, { at: [0, y + 1.7, 0], ridge: 'x', overhang: 0.5, wall: TRIM, thick: 0.18 });
    // the ridge vent: a little roof raised clear along the whole ridge
    b.box(L - 2 * v - 3, 0.75, 0.9, P.windowDark, { at: [0, y + 3.75, 0] });
    b.gable(L - 2 * v - 2.4, 1.7, 0.6, P.khaprail, { at: [0, y + 4.5, 0], ridge: 'x', overhang: 0.1, thick: 0.1 });
    // steps up to the veranda, front and back
    b.sym((s) => b.stairs(3, base, 1.2, 4, P.dholpurBeige, { at: [s * L * 0.26, 0, D / 2 + 0.9] }));
    if (floors === 2) {
      // a stair tower at one end
      b.box(3.6, H + 0.6, 4.4, BRICK, { at: [-L / 2 - 1.6, 0, 0] });
      b.pyramid(4.4, 5.2, 1.5, P.khaprail, { at: [-L / 2 - 1.6, H + 0.6, 0] });
      b.panel(1.1, 2.3, P.doorGreen, { at: [-L / 2 - 3.4, 0, 0], facing: '-x', depth: 0.04 });
      b.panel(0.9, 1.8, P.windowDark, { at: [-L / 2 - 3.4, 5.8, 0], facing: '-x', shape: 'round', depth: 0.04 });
    }
    b.sym((s) => b.light([s * L * 0.28, 3.2, D / 2 - 1.2], 4, electric ? 0xffd9a0 : 0xffa858));
    b.collider(L, D, { at: [x, 0, z] });
  });
}

/** Horse lines: a long tiled shelter open on both sides, on brick piers, with a manger down the middle. */
function horseLines(b: Builder, cx: number, cz: number, L: number, horses: boolean) {
  const n = Math.round(L / 4);
  b.group({ at: [cx, 0, cz], rotY: -Math.PI / 2 }, () => {
  const Q = new Bag(), f = fr([0, 0, 0]);
  for (let i = 0; i <= n; i++) for (const s of [-1, 1]) {
    const px = -L / 2 + 0.3 + (i * (L - 0.6)) / n;
    Q.box(f, px - 0.22, px + 0.22, 0, 2.6, s * 2.3 - 0.22, s * 2.3 + 0.22);
  }
  Q.add(b, BRICK);
  b.box(L, 0.8, 0.7, P.limewashOld, { at: [0, 0, 0] });
  b.gable(L, 5, 1.4, P.khaprail, { at: [0, 2.6, 0], ridge: 'x', overhang: 0.4, wall: BRICK, thick: 0.16 });
  if (horses) for (let i = 0; i < 5; i++) horse(b, [-L / 2 + 3 + i * 5, 0, 1.5], Math.PI, [0x6b4630, 0x3f2c22, 0x7a5a3c][i % 3]);
  b.collider(L, 5, { at: [cx, 0, cz], rotY: -Math.PI / 2 });
  });
}

/** The riding school: one great brick shed, lit by round-headed windows high in the walls. */
function ridingSchool(b: Builder, x: number, z: number) {
  const W = 13.6, D = 25, H = 6;
  b.group({ at: [x, 0, z] }, () => {
    const GL = new Bag();
    b.box(W, H, D, BRICK);
    b.box(W + 0.4, 0.35, D + 0.4, TRIM, { at: [0, H - 0.35, 0] });
    b.gable(W, D, 4, P.khaprail, { at: [0, H, 0], ridge: 'z', overhang: 0.5, wall: BRICK, thick: 0.2 });
    b.box(1.6, 0.9, D - 6, P.windowDark, { at: [0, H + 3.7, 0] });
    b.gable(2.5, D - 5, 0.8, P.khaprail, { at: [0, H + 4.6, 0], ridge: 'z', overhang: 0.1, thick: 0.1 });
    b.sym((s) => {
      for (let i = 0; i < 5; i++) {
        const k = -9.6 + i * 4.8;
        blindArch(GL, fr([(s * W) / 2, 3.3, k], (s * Math.PI) / 2), 0, 0, 1.7, 1.9, 0.05, 0.05, true);
        if (i < 4) b.box(0.5, H - 0.4, 0.8, tint(BRICK, 0.03), { at: [s * (W / 2 + 0.2), 0, k + 2.4] });
      }
    });
    GL.add(b, P.windowDark);
    b.panel(4.3, 4.9, TRIM, { at: [0, 0, D / 2], shape: 'round', depth: 0.05 });
    b.panel(3.7, 4.6, P.doorGreen, { at: [0, 0, D / 2 + 0.05], shape: 'round', depth: 0.05 });
    b.panel(1.7, 1.7, P.windowDark, { at: [0, H + 0.9, D / 2 + 0.02], shape: 'circle', depth: 0.05 });
    b.collider(W, D, { at: [x, 0, z] });
  });
}

/** An iron water cart, drawn by a bullock or a horse. */
function waterCart(b: Builder, x: number, z: number, rotY: number) {
  return b.loose(() => {
    b.group({ at: [x, 0, z], rotY }, () => {
      b.log(0.55, 1.7, P.iron, { at: [0, 0.72, 0], segs: 9 });
      b.box(2, 0.14, 0.9, P.oakDark, { at: [0, 0.62, 0] });
      b.sym((s) => {
        b.log(0.6, 0.1, P.oakDark, { at: [0, 0, s * 0.65], axis: 'z', segs: 10 });
        b.beam([0.9, 0.7, s * 0.4], [2.9, 0.55, s * 0.4], 0.08, 0.08, P.oakDark);
      });
    });
  });
}

/** After 1947: a gate with a pair of crossed lances over it, a guard hut, and the memorial. */
function indianGate(b: Builder) {
  const wall = mix(P.chunam, P.pwdYellow, 0.4);
  b.group({ at: [17.5, 0, 37.6] }, () => {
    b.sym((s) => {
      b.box(1.3, 4.6, 1.3, wall, { at: [s * 3.2, 0, 0] });
      b.box(1.6, 0.3, 1.6, P.brickRed, { at: [s * 3.2, 4.6, 0] });
      b.box(1.5, 0.7, 1.5, P.brickRed, { at: [s * 3.2, 0, 0] });
      b.box(2.4, 1.1, 0.3, wall, { at: [s * 5, 0, 0] });
      // the lances, with their two-coloured pennons
      b.beam([-s * 2.4, 5.3, 0.1 * s], [s * 2.2, 7.9, 0.1 * s], 0.09, 0.09, P.oak);
      b.cone(0.1, 0.5, P.iron, { at: [s * 2.25, 7.85, 0.1 * s], segs: 4 });
      b.loose(() => {
        b.box(0.9, 0.24, 0.05, 0xb8402f, { at: [s * 2.55, 7.35, 0.1 * s] });
        b.box(0.9, 0.24, 0.05, P.whitewash, { at: [s * 2.55, 7.11, 0.1 * s] });
      });
    });
    b.box(7.8, 0.55, 0.8, wall, { at: [0, 4.9, 0] });
    b.box(2.2, 2.5, 2.2, wall, { at: [7.6, 0, -1.4] });
    b.box(2.8, 0.2, 2.8, P.rccGrey, { at: [7.6, 2.5, -1.4] });
    b.panel(0.9, 1.1, P.windowLit, { at: [7.6, 1, -0.3], depth: 0.03 });
    b.light([5.2, 2.4, 0.4], 4, 0xffe2b4);
    b.collider(1.4, 1.4, { at: [17.5 + 3.2, 0, 37.6] });
    b.collider(1.4, 1.4, { at: [17.5 - 3.2, 0, 37.6] });
  });
  // the memorial: a plain tapering stone on steps at the edge of the parade ground
  b.group({ at: [6, 0, 19.5] }, () => {
    b.lasting(() => {
      for (const [i, w] of [5.4, 4.3, 3.2].entries()) b.box(w, 0.3, w, P.dholpurBeige, { at: [0, i * 0.3, 0] });
      b.cyl(1.05, 4.8, P.buffSandstone, { at: [0, 0.9, 0], rTop: 0.7, segs: 4, rotY: Math.PI / 4 });
      b.pyramid(1, 1, 0.6, P.buffSandstone, { at: [0, 5.7, 0] });
      b.panel(0.8, 1.2, P.black, { at: [0, 1.7, 0.72], depth: 0.04 });
    });
    b.collider(3.4, 3.4, { at: [6, 0, 19.5] });
  });
}

/** 1985: a retired tank on a plinth, and a clipped hedge whose blocks only suggest lettering. */
function tankOnPlinth(b: Builder) {
  const ol = mix(P.olive, P.leafDark, 0.45), dark = tint(ol, -0.1);
  b.group({ at: [6, 0, 28.6], rotY: Math.PI / 2 }, () => {
    b.box(5, 1.1, 8.4, P.dholpurBeige);
    b.box(5.3, 0.2, 8.7, P.brickRed);
    b.group({ at: [0, 1.1, 0] }, () => {
      b.sym((s) => {
        b.box(0.62, 0.62, 5.2, 0x33342f, { at: [s * 1.35, 0.14, 0] });
        b.box(0.66, 0.34, 6.2, 0x33342f, { at: [s * 1.35, 0.42, 0] });
        for (let i = 0; i < 5; i++) b.log(0.36, 0.08, dark, { at: [s * 1.7, 0.14, -2 + i], segs: 8 });
        b.box(0.8, 0.1, 6.3, ol, { at: [s * 1.36, 0.8, 0] });
      });
      b.box(2.2, 0.8, 5.6, ol, { at: [0, 0.35, 0] });
      b.cyl(1.25, 0.75, tint(ol, 0.02), { at: [0, 1.12, -0.3], rTop: 0.85, segs: 8 });
      b.log(0.11, 4.4, dark, { at: [0, 1.4, 2.6], axis: 'z', segs: 6 });
    });
    b.collider(5.2, 8.6, { at: [6, 0, 28.6], rotY: Math.PI / 2 });
  });
  // low clipped blocks on a sloping bed facing the road, evenly spaced: no letters are meant
  const T = new Bag(), f = fr([-26, 0, 28.6]);
  for (let i = 0; i < 9; i++) {
    const x = -10 + i * 2.5;
    T.box(f, x - 0.8, x - 0.35, 0.1, 0.75, -0.9, 0.9);
    if (i % 2) T.box(f, x - 0.35, x + 0.7, 0.1, 0.75, 0.45, 0.9);
    else T.box(f, x - 0.35, x + 0.7, 0.1, 0.75, -0.9, -0.45);
    if (i % 3 === 0) T.box(f, x + 0.3, x + 0.7, 0.1, 0.75, -0.45, 0.9);
  }
  b.lasting(() => T.add(b, P.hedge));
  b.box(24, 0.12, 2.8, P.brickRed, { at: [-26, 0, 28.6], jitter: false });
}

function build(b: Builder) {
  const indian = b.since(1948), late = b.since(1985);
  stationGround(b);
  garrisonChurch(b);
  // two ranges, set far apart so that air can move between them
  range(b, -18, -5, 50, 7, 2);
  range(b, -20, -31.4, 48, 6.6, 1);
  if (indian) for (const x of [-36, -14]) roofTank(b, [x, 10.1, 1.9 - 6.5], { r: 0.7, stand: 0.6 });
  horseLines(b, 44.4, -23.4, 26, !late);
  ridingSchool(b, 32.8, -23);
  // the canteen, across the road
  b.group({ at: [27, 0, 0.4], rotY: -Math.PI / 2 }, () => {
    const A = new Bag();
    b.box(9.4, 0.5, 7.4, P.lakhauri);
    b.box(9, 4, 4.6, BRICK, { at: [0, 0.5, -1.2] });
    arches(A, fr([0, 0.5, 3.4]), -4.5, 4.5, 0, 3.2, 3, { open: 2.2, openH: 2.7, t: 0.4, both: true });
    A.add(b, BRICK);
    b.shed(9.4, 2.7, 0.8, P.khaprail, { at: [0, 3.7, 2.3] });
    b.gable(9, 4.6, 1.7, P.khaprail, { at: [0, 4.5, -1.2], ridge: 'x', overhang: 0.4, wall: BRICK, thick: 0.16 });
    b.sym((s) => b.panel(1, 1.6, P.windowLit, { at: [s * 3, 1.3, 1.1], depth: 0.03 }));
    b.panel(1.2, 2.3, P.doorGreen, { at: [0, 0.5, 1.1], depth: 0.03 });
    b.light([0, 2.6, 2.6], 3.5, indian ? 0xffd9a0 : 0xffa858);
  });
  b.collider(9.4, 7.4, { at: [27, 0, 0.4], rotY: -Math.PI / 2 });
  well(b, 1.4, [22.6, 0, -9.4], P.lakhauri);
  // young trees in straight lines along the roads and between the ranges
  for (const [i, x] of [-38, -18, 2].entries()) neem(b, 7.5 + (i % 2) * 0.6, [x, 0, 5.2], { seed: 30 + i });
  for (const [i, z] of [-26, -13].entries()) neem(b, 8, [13.2, 0, z], { seed: 40 + i });
  if (!indian) {
    waterCart(b, 12.4, 1.8, 1.4);
    waterCart(b, 14.2, -5.5, -1.6);
    for (const [x, z] of [[15.2, 31.8], [15.2, 4.6], [10, -25.5]] as const) lamp(b, 'gas', [x, 0, z], 0);
  } else {
    indianGate(b);
    for (const [x, z] of [[15.2, 31.8], [15.2, 4.6], [10, -25.5], [-40, 33]] as const) lamp(b, 'modern', [x, 0, z], Math.PI / 2);
  }
  if (late) tankOnPlinth(b);
}

export const barracks: BuildingDef = {
  id: 'barracks',
  name: 'Cavalry barracks',
  style: 'British military, Public Works',
  date: 'c. 1862',
  summary:
    'In 1857 offices and houses of the station were burned, and after the rising was put down the British Crown took over the rule of India from the Company. The army was changed so that it should not happen again. As a commission advised in 1859, about one soldier in three in the north was now British, and most of the guns were in British hands. ' +
    'Mathura became a station for a regiment of British cavalry, drawn by the good grass of the country. More of these soldiers died of disease than of war, so the new barracks are built high, airy and far apart. F. S. Growse, who served here in the 1870s, thought the men’s good health was owed to that spacing.',
  materials: ['brick', 'lime plaster', 'clay tile', 'timber', 'iron'],
  lookFor: [
    { label: 'Double veranda', note: 'Two storeys of brick arches keep the sun off the rooms on all sides, and the men sleep there in the hot months.', at: [-14, 7.6, 2] },
    { label: 'Ridge vent', note: 'A small raised roof along the ridge lets the hot air out. Doctors believed that stale air bred disease.', at: [-18, 15.3, -5] },
    { label: 'Wide spacing', note: 'Open ground is left between the ranges for fear of cholera. That it travels in water was not yet generally accepted.', at: [-10, 0.6, -18] },
    { label: 'Horse lines', note: 'A cavalry regiment needs a stall for every horse and tons of grass a day.', at: [44.4, 4.2, -18] },
    { label: 'Riding school', note: 'A great shed where horse and rider train out of the sun.', at: [32.8, 7.8, -10.4] },
    { label: 'Garrison church', note: 'It is older than the barracks and stands where it stood in 1856.', at: [21.6, 17, 27] },
  ],
  modelledOn: 'Generic, after the standard barrack plans of the Public Works Department in the 1860s; the church after Christ Church, Mathura.',
  revisions: [
    {
      year: 1948,
      note: 'India is independent, and the regiments and all their officers will soon be Indian. The buildings stay in use, with electric light, a new gate with crossed lances, and a memorial to the regiment’s dead by the parade ground.',
    },
    {
      year: 1985,
      note: 'Tanks have long since replaced the horses. A retired one stands on a plinth beside the parade ground, as at many Indian army stations, and hedges are clipped into blocks like lettering.',
    },
  ],
  build,
};
