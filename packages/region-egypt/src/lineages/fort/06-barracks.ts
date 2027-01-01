import { P, camel, car, datePalm, lamp, mix, tint, waterJars, type Builder, type BuildingDef } from '@ah/kit';
import { Bag, arches, bellTent, block, fr, horse, oven, ridgeTent, ringWall, sideOf, torch, well, type Pt } from './shared';

/** Half-width of the whole, the depth of a range, its storeys, and the back and front lines. */
const X = 28.6, D = 7.6, H1 = 4, H = 7.8, ZB = -24.6, ZF = 20.6;

/** A long two-storey range, front at local +Z: walls, bands, parapet, and the same window over and over. */
function range(b: Builder, len: number, at: [number, number, number], rotY: number, doors: number[], ends: [boolean, boolean]) {
  const ochre = P.khedivalOchre, W = new Bag(), F = new Bag(), C = new Bag(), G = new Bag(), S = new Bag(), R = new Bag(), Dr = new Bag();
  const HX = len / 2, HZ = D / 2;
  ringWall(W, HX, HZ, [[0, 0], [0, H + 0.6], [-0.35, H + 0.6], [-0.35, H]]);
  R.flat(-HX + 0.3, HX - 0.3, H, -HZ + 0.3, HZ - 0.3);
  ringWall(F, HX, HZ, [[0.12, 0], [0.1, 0.8], [0, 0.85]]);
  ringWall(C, HX, HZ, [[0, H1 - 0.12], [0.1, H1 - 0.1], [0.1, H1 + 0.12], [0, H1 + 0.14]]);
  ringWall(C, HX, HZ, [[0, H - 0.1], [0.2, H], [0.2, H + 0.2], [0, H + 0.25]]);
  const win = (f: ReturnType<typeof fr>, x: number, y: number) => {
    G.pane(f, x, y, 0.95, 1.6, 0.03);
    S.pane(f, x - 0.74, y, 0.48, 1.6, 0.06);
    S.pane(f, x + 0.74, y, 0.48, 1.6, 0.06);
  };
  for (const s of ['+z', '-z'] as const) {
    const { f, hl } = sideOf(HX, HZ, s), n = Math.round((hl * 2) / 3.4), p = (hl * 2) / n;
    for (let i = 0; i < n; i++) {
      const x = -hl + (i + 0.5) * p;
      win(f, x, H1 + 1.1);
      if (s === '+z' && doors.includes(i)) Dr.pane(f, x, 0, 1.3, 2.5, 0.04);
      else win(f, x, 1.15);
    }
  }
  for (const [i, s] of (['+x', '-x'] as const).entries()) if (ends[i]) {
    const { f } = sideOf(HX, HZ, s);
    for (const x of [-1.8, 1.8]) for (const y of [1.15, H1 + 1.1]) win(f, x, y);
  }
  const q = { at, rotY };
  W.add(b, ochre, q);
  R.add(b, tint(P.mudPlasterNile, -0.03), q);
  F.add(b, tint(P.romanBrickEgypt, 0.02), q);
  C.add(b, P.stuccoIvory, q);
  G.add(b, P.windowDark, q);
  S.add(b, P.shutterGreenNile, q);
  Dr.add(b, tint(P.palmLog, -0.15), q);
}

/** 1884: a wooden veranda of two floors on the parade side of the back range, a tank on an iron stand, an officers' hut. */
function british(b: Builder) {
  const wood = tint(P.palmLog, 0.05), V = new Bag(), f = fr([0, 0, ZB + D]), L = 19.6, d = 2.3;
  for (let i = 0; i <= 12; i++) V.box(f, -L + (i * L) / 6 - 0.09, -L + (i * L) / 6 + 0.09, 0, 7, d - 0.2, d - 0.02);
  V.box(f, -L - 0.1, L + 0.1, H1 - 0.1, H1 + 0.08, 0.1, d);
  V.box(f, -L, L, H1 + 0.95, H1 + 1.05, d - 0.16, d - 0.06);
  V.box(f, -L, L, H1 + 0.5, H1 + 0.57, d - 0.14, d - 0.08);
  V.box(f, -L, L, 6.9, 7.08, d - 0.2, d);
  V.add(b, wood);
  b.shed(L * 2 + 0.6, d + 0.4, 0.6, tint(P.zinc, 0.02), { at: [0, 7.05, ZB + D + d / 2 + 0.2], jitter: false });
  // the tank
  const tx = 15.4, tz = 12.6;
  for (const x of [-1, 1]) for (const z of [-1, 1]) b.beam([tx + x * 1.25, 0, tz + z * 1.25], [tx + x, 5, tz + z], 0.16, 0.16, P.iron, { jitter: false });
  for (const [x0, z0, x1, z1] of [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]]) b.beam([tx + x0 * 1.2, 1, tz + z0 * 1.2], [tx + x1 * 1.02, 4.6, tz + z1 * 1.02], 0.07, 0.07, P.iron, { jitter: false });
  b.box(2.6, 0.15, 2.6, P.iron, { at: [tx, 5, tz], jitter: false });
  b.box(2.4, 1.7, 2.4, mix(P.iron, P.brickRed, 0.35), { at: [tx, 5.15, tz], jitter: false });
}

/** 1884 to 1956: the officers' hut, raised off the ground under an iron roof. */
function officersHut(b: Builder) {
  b.group({ at: [-14.4, 0, 9.6], rotY: Math.PI / 2 }, () => {
    b.box(7.4, 0.5, 5.6, P.romanBrickEgypt, { jitter: false });
    b.box(6.6, 2.7, 3.6, P.stuccoIvory, { at: [0, 0.5, -0.8], jitter: false });
    b.gable(6.6, 3.6, 1.4, P.zinc, { at: [0, 3.2, -0.8], overhang: 0.35, wall: P.stuccoIvory, thick: 0.08, jitter: false });
    b.shed(7.3, 1.9, 0.5, P.zinc, { at: [0, 2.75, 1.85], jitter: false });
    for (const x of [-3.4, -1.15, 1.15, 3.4]) b.box(0.12, 2.3, 0.12, P.white, { at: [x, 0.5, 2.6], jitter: false });
    b.panel(0.95, 2, P.shutterGreenNile, { at: [0, 0.5, 1] });
    for (const x of [-2.1, 2.1]) b.panel(0.9, 1.1, P.windowDark, { at: [x, 1.3, 1] });
  });
}

/** An army lorry, nose to local +Z. About 110 triangles. */
function lorry(b: Builder, at: [number, number, number], rotY: number, color: number) {
  return b.loose(() => {
    const q = { jitter: false };
    b.group({ at, rotY }, () => {
      b.box(2, 0.3, 5.8, P.castIron, { at: [0, 0.65, 0], ...q });
      b.box(1.5, 0.75, 1.2, color, { at: [0, 0.95, 2.5], ...q });
      b.box(2, 1.45, 1.1, color, { at: [0, 0.95, 1.35], ...q });
      b.panel(1.7, 0.6, P.windowDark, { at: [0, 1.7, 1.9], glow: false });
      b.box(2.1, 0.7, 3.5, color, { at: [0, 0.95, -1.1], ...q });
      b.vault(2.1, 3.5, mix(P.olive, P.linenSail, 0.35), { at: [0, 1.65, -1.1], squash: 0.95, segs: 6, ...q });
      for (const z of [2.2, -0.9, -2]) b.sym((s) => b.log(0.45, 0.3, P.castIron, { at: [s * 0.85, 0, z], segs: 8, ...q }));
    });
  });
}

function build(b: Builder) {
  const ochre = P.khedivalOchre, british84 = b.since(1884), army = b.since(1956), police = b.since(1975);
  const zs = -1.7, sl = 30.6; // the side ranges: middle and length

  // ---- three ranges round the parade ground
  range(b, X * 2, [0, 0, ZB + D / 2], 0, [3, 8, 13], [true, true]);
  b.sym((s) => range(b, sl, [s * (X - D / 2), 0, zs], -s * (Math.PI / 2), [2, 6], [s > 0, s < 0]));
  b.box(41, 0.03, 34, tint(P.mudPlasterNile, -0.02), { at: [0, 0, 1.6], jitter: false });

  // ---- the front: a wall, and in the middle the gatehouse with its arch and guardroom
  b.sym((s) => {
    b.box(X - 5, 3.2, 0.6, ochre, { at: [s * (X + 5) / 2, 0, ZF - 0.3] });
    b.box(X - 5, 0.2, 0.85, P.stuccoIvory, { at: [s * (X + 5) / 2, 3.2, ZF - 0.3] });
    // and the short walls from it back to the side ranges
    b.box(0.6, 3.2, ZF - 0.6 - (zs + sl / 2), ochre, { at: [s * (X - 0.3), 0, (ZF - 0.6 + zs + sl / 2) / 2] });
  });
  const A = new Bag(), gz = ZF + 0.4;
  arches(A, fr([0, 0, gz]), -2.4, 2.4, 0, 5.6, 1, { open: 3.2, openH: 4.4, shape: 'round', t: 5.4, both: true });
  A.box(fr([0, 0, gz]), -2.4, 2.4, 5.2, 5.6, -5.38, -0.02);
  A.add(b, ochre);
  b.sym((s) => {
    block(b, 3.6, 4.9, 5.4, ochre, { at: [s * 4.2, 0, gz - 2.7], lean: 0, parapet: 0.7 });
    b.window(1, 1.7, { at: [s * 4.2, 1.3, gz], frame: P.stuccoIvory });
    b.box(0.5, 5.6, 0.16, P.stuccoIvory, { at: [s * 2.2, 0, gz + 0.03] });
    b.panel(1, 2.2, tint(P.palmLog, -0.15), { at: [s * 4.2, 0, gz - 5.4], facing: '-z' });
    if (!police) b.box(0.12, 3.5, 1.5, P.shutterGreenNile, { at: [s * 1.5, 0, gz - 4.5], jitter: false });
  });
  b.box(4.9, 0.35, 5.7, P.stuccoIvory, { at: [0, 5.6, gz - 2.7] });
  b.extrude([[-2.5, 0], [2.5, 0], [0, 1.3]], 0.5, ochre, { at: [0, 5.95, gz - 0.3] });
  b.loose(() => b.cyl(0.07, 5.5, P.white, { at: [0, 5.9, gz - 2.7], segs: 6 }));

  // ---- the cookhouse with its chimneys, and the mosque room with its niche at the back
  const kz = 16.8;
  block(b, 6.2, 3.3, 5, P.mudPlasterNile, { at: [-23.8, 0, kz], doors: [1.8], windows: [[-1.6, 1.7]], rotY: Math.PI / 2 });
  for (const z of [-1.8, 1.4]) b.box(0.8, 2, 0.8, tint(P.romanBrickEgypt, 0.02), { at: [-25.2, 3.3, kz + z] });
  oven(b, [-19.4, 0, 18.2], 2.6, 0.9);
  waterJars(b, [-18.4, 0, 14.4], 0.6, { kind: 'zir', n: 4, roof: true });
  block(b, 6, 4.2, 4, P.limewashNile, { at: [23.4, 0, 16.6], rotY: 0, doors: [0], doorW: 1.2, doorH: 2.3, windows: [[-2, 2], [2, 2]] });
  b.cyl(0.75, 2.8, P.limewashNile, { at: [23.4, 0, 14.6], segs: 8 });
  b.dome(0.75, P.limewashNile, { at: [23.4, 2.8, 14.6], squash: 0.7, segs: 8 });
  well(b, 1.1, [15.2, 0, 5.6], P.romanBrickEgypt, { posts: !army });

  // ---- a few palms inside, set in line
  for (const [i, x] of [-11.5, 11.5].entries()) datePalm(b, 7.6 + i, [x, 0, 17.8], { seed: 4 + i });

  // ---- the life of the yard changes with its army
  if (!british84) {
    // the conscripts' camp: bell tents in line
    for (const z of [-9.6, -4.9]) for (const x of [-14, -9.4, -4.8]) bellTent(b, 1.85, 2.9, [x, 0, z], 0, tint(P.linenSail, 0.02));
    ridgeTent(b, 4, 5, 2.9, [-13.2, 0, 2], Math.PI / 2, P.linenSail);
    horse(b, [9, 0, 9], -2, 0x6b4630);
    camel(b, [12.6, 0, 11.2], 2.4, { kneeling: true, load: true });
  } else british(b);
  if (british84 && !army) officersHut(b);
  if (!army) {
    for (const x of [-3, 3]) torch(b, [x, 0, 14.6], 2, 4.5);
    torch(b, [-17, 0, -12.6], 2, 4);
    torch(b, [17, 0, -12.6], 2, 4);
  } else {
    // ---- 1956: sheds of concrete, lorries, electric light
    const q = { jitter: false }, green = mix(P.olive, P.leafDark, 0.35);
    b.box(6.2, 0.3, 17, P.concrete, { at: [-15.6, 3.9, 3.2], ...q });
    for (let i = 0; i < 5; i++) b.sym((s) => b.box(0.35, 3.9, 0.35, P.concreteRaw, { at: [-15.6 + s * 2.6, 0, -4.8 + i * 4], ...q }));
    b.box(0.2, 3.9, 16.4, P.redBrickInfill, { at: [-18.4, 0, 3.2], ...q });
    for (const z of [-2.8, 1.2, 5.2]) lorry(b, [-15.4, 0, z], Math.PI / 2, green);
    lorry(b, [6.4, 0, -8.6], 0, green);
    for (const [x, z, r] of [[-9, 13.6, 0], [9, 13.6, 0], [16.6, -9, -1.57]] as const) lamp(b, 'modern', [x, 0, z], r);
    if (!police) car(b, 'sixties', tint(P.sand, -0.08), [4.6, 0, 11.2], 0.2);
  }
  if (police) {
    // ---- 1975: a high wall right round, a box on legs at each corner, a steel gate
    const q = { jitter: false }, w = P.concreteDark, QX = 31.6, QZ = 27.2, Q = new Bag(), Wi = new Bag();
    ringWall(Q, QX, QZ, [[0, 0], [0, 4.3], [-0.28, 4.3], [-0.28, 0]], { gaps: { '+z': [[-2.8, 2.8]] } });
    for (const s of ['+z', '+x', '-z', '-x'] as const) {
      const { f, hl } = sideOf(QX, QZ, s), n = 10;
      for (let i = 0; i <= n; i++) {
        const x = -hl + (i * hl * 2) / n;
        if (s === '+z' && Math.abs(x) < 3) continue;
        Wi.box(f, x - 0.04, x + 0.04, 4.3, 5, -0.18, -0.1);
      }
      for (const y of [4.55, 4.8, 4.98]) for (const [x0, x1] of (s === '+z' ? [[-hl, -2.8], [2.8, hl]] : [[-hl, hl]]) as Pt[]) Wi.pane(f, (x0 + x1) / 2, y, x1 - x0, 0.035, -0.12);
    }
    Q.add(b, P.concrete);
    Wi.add(b, P.steel);
    b.sym((s) => {
      b.box(0.7, 4.8, 0.8, w, { at: [s * 3, 0, QZ - 0.2], ...q });
      b.box(2.6, 3.2, 0.12, P.cladBlue, { at: [s * 1.33, 0.1, QZ - 0.2], ...q });
      for (const z of [-1, 1]) {
        const x0 = s * (QX - 1.15), z0 = z * (QZ - 1.15);
        for (const u of [-0.7, 0.7]) for (const v of [-0.7, 0.7]) b.box(0.22, 5, 0.22, w, { at: [x0 + u, 0, z0 + v], ...q });
        b.box(2.1, 1.1, 2.1, P.concrete, { at: [x0, 5, z0], ...q });
        for (const u of [-0.9, 0.9]) for (const v of [-0.9, 0.9]) b.box(0.18, 1.2, 0.18, w, { at: [x0 + u, 6.1, z0 + v], ...q });
        b.box(2.3, 0.16, 2.3, w, { at: [x0, 7.3, z0], ...q });
        b.box(0.35, 0.25, 0.3, P.windowLit, { at: [x0 - s * 0.95, 7.05, z0 - z * 0.95], ...q });
        b.light([x0 - s * 3, 0, z0 - z * 3], 6, 0xf0f4ff);
      }
    });
    lorry(b, [11, 0, -8.6], 0, P.cladBlue);
    b.sym((s) => {
      b.collider(0.5, QZ * 2, { at: [s * (QX - 0.15), 0, 0] });
      b.collider(QX - 2.8, 0.5, { at: [s * (QX + 2.8) / 2, 0, QZ - 0.15] });
    });
    b.collider(QX * 2, 0.5, { at: [0, 0, -QZ + 0.15] });
    b.collider(5.6, 0.5, { at: [0, 0, QZ - 0.15] });
  }

  // ---- what stops a walker
  b.collider(X * 2, D, { at: [0, 0, ZB + D / 2] });
  b.sym((s) => {
    b.collider(D, sl, { at: [s * (X - D / 2), 0, zs] });
    b.collider(X - 5, 0.8, { at: [s * (X + 5) / 2, 0, ZF - 0.3] });
    b.collider(4.4, 5.4, { at: [s * 3.8, 0, gz - 2.7] });
    b.collider(0.8, 7, { at: [s * (X - 0.3), 0, 17] });
  });
  b.collider(5, 6.2, { at: [-23.8, 0, kz] });
  b.collider(6, 4.6, { at: [23.4, 0, 16.3] });
  b.collider(3, 3, { at: [15.2, 0, 5.6] });
  if (british84) b.collider(2.8, 2.8, { at: [15.4, 0, 12.6] });
  if (british84 && !army) b.collider(5.6, 7.4, { at: [-14.4, 0, 9.6] });
  if (army) b.collider(6.2, 17, { at: [-15.6, 0, 3.2] });
}

export const barracks: BuildingDef = {
  id: 'barracks',
  name: 'The Pasha’s barracks',
  style: 'Muhammad Ali period, military',
  date: 'c. 1826',
  summary:
    'In 1822 Muhammad Ali, governor and in practice ruler of Egypt, began to conscript peasants for a new army drilled in the European way, first of all from Upper Egypt. ' +
    'Conscription, forced labour and taxes led to risings in the province of Qena; the largest, usually dated to 1824, was put down by troops of the same new army. ' +
    'The barracks show what was new: one long range like another, one window like another, round a yard where hundreds of men learn to move as one. The plan is European; the walls are still of mud brick, under plaster. Recruits who find no room sleep in tents.',
  materials: ['mud brick on a foot of fired brick', 'ochre-washed plaster', 'timber shutters', 'palm-log floors and roofs'],
  lookFor: [
    { label: 'Equal windows', note: 'More than a hundred openings of one size, each with a pair of shutters. Older buildings here have few windows, small and high.', at: [20.9, 5.9, -3] },
    { label: 'Parade ground', note: 'The yard is the point of the plan: a level space for drill, overlooked from three sides.', at: [2, 0.2, 2] },
    { label: 'Gate and guardroom', note: 'One way in, under an arch, between two rooms for the guard.', at: [0, 4.7, 21.2] },
    { label: 'Cookhouse', note: 'Bread and beans for hundreds, with fired-brick chimneys and an oven in the yard.', at: [-25.2, 5.2, 17] },
    { label: 'Prayer room', note: 'A plain whitewashed room. The bulge at its back is the niche that shows the direction of Mecca.', at: [23.4, 2.4, 13.9] },
  ],
  modelledOn: 'Generic. The first conscripts of the 1820s are known to have trained in barracks and camps at Aswan and Farshut; no barracks of the time at Qena is known to us and no plan of one was found, so size and layout are typical.',
  revisions: [
    {
      year: 1884,
      note: 'British troops, in Egypt since 1882, go up the Nile in 1884 on the expedition to Khartoum. That some of them were quartered here, in a building like this one, is an assumption. A two-storey wooden veranda shades the back range, water is stored in an iron tank, and the officers have a hut with a metal roof.',
    },
    {
      year: 1956,
      note: 'The last British troops leave Egypt in June 1956. The Egyptian army keeps its lorries here under a concrete shed. The officers’ hut has gone, and electric lamps light the yard.',
    },
    {
      year: 1975,
      note: 'The barracks now serve the security police, a force of conscripts under the Ministry of the Interior set up in 1969. A high concrete wall with a watch box at each corner hides the old front from the street. The year is typical, not recorded.',
    },
  ],
  build,
};
