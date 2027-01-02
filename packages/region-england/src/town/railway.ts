import { P, mix, tint, type Builder, type SiteProp } from '@ah/kit';
import { BRIDGE_BAYS, GOODS, RAIL_EAST, RAIL_WEST, VIADUCT, type P2 } from './plan';
import { FIRST_GAS } from './wharfland';
import { Layers, frame, roof, type Fr } from './small';

/*
 * The railway of 1848: a brick viaduct of round arches from the hill west of the town to the bank east of it, with the
 * station plot laying three of its bays. Four arches were taken out in 1972 and two spans of steel put in, with
 * a pier between the carriageways, to let the by-pass through.
 */
const { z: Z, bay, h: H, station } = VIADUCT;
const BRICK = P.brickDark;
const Q = { jitter: false } as const;
const RAIL = H + 0.5;

function length(b: Builder, x0: number, x1: number): void {
  const [len, cx] = [x1 - x0, (x0 + x1) / 2];
  const n = Math.round(len / bay);
  b.archWall(len, H, 5.2, BRICK, { at: [cx, 0, Z], openings: n, openW: 10.4, openH: 12.6, shape: 'round', ...Q });
  b.box(len, 0.5, 6, P.sandstone, { at: [cx, H, Z], ...Q });
  for (const s of [-1, 1]) {
    b.box(len, 0.9, 0.3, BRICK, { at: [cx, RAIL, Z + s * 2.8], ...Q });
    b.box(len, 0.12, 0.14, P.iron, { at: [cx, RAIL, Z + s * 0.75], ...Q });
  }
  for (let i = 0; i <= n; i++) {
    const end = i === 0 || i === n;
    b.collider(end ? 1.8 : 3.6, 5.2, { at: [x0 + i * bay + (i === 0 ? 0.9 : i === n ? -0.9 : 0), 0, Z] });
  }
}
/** A stouter pier where two lengths meet, which hides the join: a pilaster up each face and a cap in each parapet. */
function pier(b: Builder, x: number, color: number = BRICK, w = 1.6): void {
  b.box(w, H, 5.6, color, { at: [x, 0, Z], ...Q });
  b.box(w, 0.54, 6.2, P.sandstone, { at: [x, H, Z], ...Q });
  for (const s of [-1, 1]) {
    b.box(w, 1, 0.5, color, { at: [x, H + 0.54, Z + s * 2.8], ...Q });
    b.box(w + 0.2, 0.12, 0.7, P.gritstone, { at: [x, H + 1.54, Z + s * 2.8], ...Q });
  }
}

/** Ballast, sleepers and two rails along a line on the land. */
function track(L: Layers, pts: P2[], y = RAIL): void {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [[ax, az], [bx, bz]] = [pts[i], pts[i + 1]];
    const len = Math.hypot(bx - ax, bz - az);
    const f = frame((ax + bx) / 2, y, (az + bz) / 2, Math.atan2(-(bz - az), bx - ax));
    const a = len / 2 + 0.6;
    L.box(P.gravel, f, -a, a, -1.4, -0.14, -1.7, 1.7);
    const S = L.of(P.oakDark);
    for (let x = -a + 0.6; x < a; x += 1.5) S.quad(f(x - 0.14, -0.1, 1.25), f(x + 0.14, -0.1, 1.25), f(x + 0.14, -0.1, -1.25), f(x - 0.14, -0.1, -1.25));
    for (const s of [-0.75, 0.75]) L.box(P.iron, f, -a, a, -0.14, 0.1, s - 0.05, s + 0.05);
  }
}

// ------------------------------------------------------------------ trains

const wheels = (L: Layers, f: Fr, xs: number[], r = 0.45) => {
  for (const x of xs) L.box(P.black, f, x - r, x + r, 0.12, 0.12 + r * 2, -0.85, 0.85);
};
function carriage(L: Layers, f: Fr, x: number, len: number, body: number, top: number, roofing: number, band?: number): void {
  const a = len / 2;
  L.box(P.black, f, x - a + 0.2, x + a - 0.2, 0.75, 1.05, -1.1, 1.1);
  L.box(body, f, x - a, x + a, 1.05, 3.1, -1.32, 1.32);
  if (top !== body) for (const s of [0, 1]) L.face(top, f, x - a, x + a, 1.9, 3.1, s ? 1.34 : -1.34, !s);
  for (const s of [0, 1]) {
    L.face(P.windowDark, f, x - a + 0.5, x + a - 0.5, 2.05, 2.8, s ? 1.36 : -1.36, !s);
    const W = Math.round(len / 1.9);
    for (let i = 1; i < W; i++) L.face(top, f, x - a + 0.5 + ((len - 1) * i) / W - 0.13, x - a + 0.5 + ((len - 1) * i) / W + 0.13, 2.05, 2.8, s ? 1.38 : -1.38, !s);
    if (band !== undefined) L.face(band, f, x - a, x + a, 1.5, 1.72, s ? 1.37 : -1.37, !s);
  }
  L.box(roofing, f, x - a - 0.05, x + a + 0.05, 3.1, 3.4, -1.25, 1.25);
  wheels(L, f, len > 10 ? [-a + 1.6, -a + 3.4, a - 3.4, a - 1.6].map((u) => u + x) : [x - a + 1.5, x + a - 1.5]);
}
function engine(b: Builder, L: Layers, f: Fr, x: number, green: number, tall: boolean): void {
  // boiler, chimney and dome, cab, and the tender behind
  const at = (u: number, y: number): [number, number, number] => f(x + u, y, 0);
  b.cyl(0.78, 5, green, { at: at(-1.6, 2.1), rot: [0, 0, -Math.PI / 2], segs: 10, ...Q });
  b.cyl(0.84, 0.8, P.black, { at: at(3.3, 2.1), rot: [0, 0, -Math.PI / 2], segs: 10, ...Q });
  b.cyl(0.22, tall ? 1.7 : 0.9, P.black, { at: at(3.7, 2.75), rTop: 0.28, segs: 8, ...Q });
  b.cyl(0.35, 0.6, P.gold, { at: at(1, 2.75), rTop: 0.2, segs: 8, ...Q });
  L.box(P.black, f, x - 3.6, x + 4.2, 0.95, 1.3, -1.15, 1.15);
  L.box(green, f, x - 3.4, x - 1.6, 1.3, 3.3, -1.2, 1.2);
  L.box(P.black, f, x - 3.7, x - 1.3, 3.3, 3.45, -1.3, 1.3);
  L.box(green, f, x - 8.6, x - 4.1, 1, 2.5, -1.2, 1.2);
  L.box(P.black, f, x - 8.4, x - 4.3, 2.5, 2.8, -1, 1);
  wheels(L, f, [x + 3.2, x - 5, x - 7.6]);
  wheels(L, f, [x + 1.2, x - 1.1], 0.8);
}
type Train = 'first' | 'steam' | 'green' | 'blue' | 'modern';
function train(b: Builder, kind: Train, x: number): void {
  const L = new Layers();
  const f = frame(x, RAIL, Z);
  if (kind === 'first') {
    engine(b, L, f, 0, P.doorGreen, true);
    for (let i = 0; i < 5; i++) carriage(L, f, -12.6 - i * 6.9, 6.4, i < 2 ? P.doorRed : P.oak, i < 2 ? P.cream : P.oak, P.slate);
  } else if (kind === 'steam') {
    engine(b, L, f, 0, 0x2f5a3c, false);
    for (let i = 0; i < 4; i++) carriage(L, f, -18.6 - i * 18, 17.2, 0x6e3a2a, i % 2 ? 0x6e3a2a : P.cream, P.slate);
  } else {
    const [body, top, band] = kind === 'green' ? [0x2f5138, 0x2f5138, P.cream] : kind === 'blue' ? [0x2b5f78, 0x2b5f78, P.cream] : [0x24304a, 0xe4e6e8, 0xc8442f];
    for (let i = 0; i < 3; i++) carriage(L, f, -i * 20.6, 20, body, top, kind === 'modern' ? 0x9aa0a6 : P.slate, band);
    for (const [u, s] of [[10, 1], [-51.2, -1]] as const) {
      L.box(0xe7b93a, f, u - 0.03, u + 0.03, 1.1, 2, -1.25, 1.25);
      L.box(P.windowDark, f, u - 0.04, u + 0.04 * s + 0.02, 2.1, 2.9, -1.1, 1.1);
    }
  }
  L.add(b);
}

// ------------------------------------------------------------------ the goods yard

const YARD_TRACKS = [209.5, 215, 232, 237.5];
function yard(b: Builder, ground: (x: number, z: number) => number): void {
  const L = new Layers();
  const y = ground(-385, 235);
  for (const z of YARD_TRACKS) track(L, [[GOODS.x0 + 12, z], [GOODS.x1 - 14, z]], y + 0.3);
  // the curves that join them to the line
  track(L, [[GOODS.x0 + 12, 209.5], [-486, 206.5], [-505, 199.6]], y + 0.3);
  track(L, [[GOODS.x0 + 12, 215], [-476, 211], [-488, 207]], y + 0.3);
  // the goods shed over one of them, of brick, with a loading bay on the road side
  const f = frame(-360, y, 223.5);
  L.box(P.brickRed, f, -17, 17, -0.5, 5.2, -4.6, 4.6);
  roof(L, f, -17, 17, 5.2, -4.6, 4.6, 2.4, P.slate, P.brickRed, { over: 0.5 });
  for (let i = -2; i <= 2; i++) {
    L.face(P.oakDark, f, i * 6.4 - 1.5, i * 6.4 + 1.5, 0.2, 3.6, 4.64);
    L.face(P.windowDark, f, i * 6.4 - 1.2, i * 6.4 + 1.2, 2.4, 4.2, -4.64, true);
  }
  b.collider(34, 9.2, { at: [-360, 0, 223.5] });
  // coal in its staithes, and wagons
  for (let i = 0; i < 6; i++) {
    const g = frame(-440 + i * 8, y, 245);
    L.box(P.oakDark, g, -3.6, -3.4, 0, 1.5, -3, 3);
    L.box(P.black, g, -3.1, 3.1, 0, 0.7 + (i % 3) * 0.3, -2.4, 2.2);
  }
  for (const [x, z, load] of [[-440, 232, 1], [-433.6, 232, 1], [-427.2, 232, 0], [-420.8, 232, 1], [-330, 209.5, 2], [-336.4, 209.5, 2], [-342.8, 209.5, 0], [-350, 237.5, 2], [-400, 215, 0], [-406.4, 215, 1]]) {
    const g = frame(x, y + 0.3, z);
    const c = load === 2 ? P.oak : tint(P.gritstone, -0.1);
    L.box(c, g, -2.9, 2.9, 0.95, load === 2 ? 3.1 : 2, -1.2, 1.2);
    if (load === 1) L.box(P.black, g, -2.6, 2.6, 2, 2.3, -0.95, 0.95);
    if (load === 2) L.box(P.slate, g, -3, 3, 3.1, 3.3, -1.3, 1.3);
    wheels(L, g, [-1.8, 1.8]);
  }
  L.add(b);
}
function signalBox(b: Builder): void {
  const L = new Layers();
  const f = frame(-296, H, Z + 8);
  L.box(P.brickRed, f, -3.4, 3.4, -1, 2.6, -1.9, 1.9);
  L.box(P.cream, f, -3.4, 3.4, 2.6, 4.8, -1.9, 1.9);
  for (const s of [0, 1]) L.face(P.windowDark, f, -3.2, 3.2, 3.1, 4.6, s ? 1.94 : -1.94, !s);
  roof(L, f, -3.4, 3.4, 4.8, -1.9, 1.9, 1.3, P.slate, P.cream, { over: 0.4 });
  // semaphores on their posts
  for (const [x, z] of [[-284, 1], [-420, -1]]) {
    const g = frame(x, H, Z + z * 3.6);
    L.box(P.white, g, -0.1, 0.1, 0, 7.5, -0.1, 0.1);
    L.box(P.postRed, g, 0.1, 1.4, 6.9, 7.2, -0.04, 0.04);
  }
  L.add(b);
  b.collider(6.8, 3.8, { at: [-296, 0, Z + 8] });
}

const x0 = VIADUCT.west;
const x1 = VIADUCT.east;
export const railwayProps: SiteProp[] = [
  {
    id: 'viaduct-west',
    since: 1848,
    solid: true,
    build(b) {
      length(b, x0, station[0]);
      pier(b, station[0]);
    },
  },
  {
    id: 'viaduct-east',
    since: 1848,
    solid: true,
    build(b) {
      length(b, station[1], BRIDGE_BAYS[0]);
      pier(b, station[1]);
    },
  },
  {
    id: 'viaduct-end',
    since: 1848,
    solid: true,
    build: (b) => length(b, BRIDGE_BAYS[1], x1),
  },
  {
    id: 'viaduct-arches-1972',
    since: 1848,
    until: 1972,
    solid: true,
    build(b) {
      length(b, BRIDGE_BAYS[0], BRIDGE_BAYS[1]);
      for (const x of BRIDGE_BAYS) pier(b, x);
    },
  },
  {
    // plate girders on a concrete pier in the middle of the new road
    id: 'viaduct-girders',
    since: 1972,
    solid: true,
    build(b) {
      const [a, c] = BRIDGE_BAYS;
      const m = (a + c) / 2;
      const grey = P.concrete;
      for (const x of [a, c]) pier(b, x, P.brickDark, 4.4);
      b.box(1.5, H - 2, 5.4, grey, { at: [m, 0, Z], ...Q });
      b.box(2.4, 0.5, 6.4, grey, { at: [m, H - 2.5, Z], ...Q });
      for (const s of [-1, 1]) {
        b.box(c - a - 4.4, 3, 0.4, 0x4f6b62, { at: [m, H - 2, Z + s * 2.75], ...Q });
        b.box(c - a - 4.4, 0.12, 0.8, 0x4f6b62, { at: [m, H + 1, Z + s * 2.75], ...Q });
        b.box(c - a, 0.12, 0.14, P.iron, { at: [m, RAIL, Z + s * 0.75], ...Q });
      }
      b.box(c - a - 4.4, 0.6, 5.2, grey, { at: [m, H - 0.1, Z], ...Q });
      b.collider(1.6, 5.4, { at: [m, 0, Z] });
      for (const x of [a, c]) b.collider(4.4, 5.6, { at: [x, 0, Z] });
    },
  },
  {
    id: 'railway-track',
    since: 1848,
    build(b) {
      const L = new Layers();
      track(L, RAIL_WEST);
      track(L, RAIL_EAST);
      L.add(b);
    },
  },
  // general goods went over to lorries in the 1960s, as it did at most small stations after the report of 1963
  { id: 'goods-yard', since: 1850, until: 1965, solid: true, build: yard },
  { id: 'signal-box', since: 1872, until: 1984, solid: true, build: signalBox },
  { id: 'train-1848', since: 1848, until: 1882, build: (b) => train(b, 'first', -60) },
  { id: 'train-steam', since: 1882, until: 1963, build: (b) => train(b, 'steam', -60) },
  // the diesel units came in green with a yellow panel; Rail Blue was brought in from the middle of the 1960s
  { id: 'train-green', since: 1963, until: 1967, build: (b) => train(b, 'green', -70) },
  { id: 'train-blue', since: 1967, until: 1990, build: (b) => train(b, 'blue', -70) },
  { id: 'train-modern', since: 1990, build: (b) => train(b, 'modern', -70) },
  {
    // the poles of the telegraph, which went when the wires were put in the ground
    id: 'telegraph-poles',
    since: 1852,
    until: 1978,
    build(b, ground) {
      const L = new Layers();
      for (let x = -560; x <= -300; x += 32) {
        const z = x < -420 ? 205 + ((x + 420) / -200) * -15 : 205;
        const f = frame(x, ground(x, z - 7.5), z - 7.5);
        L.box(P.oakDark, f, -0.12, 0.12, -0.5, 7.4, -0.12, 0.12);
        for (const y of [6.2, 6.9]) L.box(P.oakDark, f, -0.07, 0.07, y, y + 0.14, -1, 1);
      }
      L.add(b);
    },
  },
  { id: 'gasworks-first', since: 1836, until: 1867, solid: true, build: firstGas },
  { id: 'gasworks', since: 1865, until: 1962, solid: true, build: retorts },
  // the frames of the old holders came down across the country in the 2010s
  { id: 'gasholder', since: 1865, until: 2016, solid: true, build: gasholder },
];

/** The company's first works, by the wharf where its coal was landed: one retort house and one small holder. */
function firstGas(b: Builder, ground: (x: number, z: number) => number): void {
  const L = new Layers();
  const [x, z] = FIRST_GAS;
  const f = frame(x, ground(x, z), z, Math.PI);
  L.box(P.brickRed, f, -5.6, 1.6, -0.6, 3.8, -5, 1);
  roof(L, f, -5.6, 1.6, 3.8, -5, 1, 1.9, P.slate, P.brickRed, { over: 0.2 });
  L.box(P.slate, f, -3.4, -0.6, 5.5, 6.3, -2.5, -1.5);
  for (const u of [-4.2, -2, 0.2]) L.face(P.timberBlack, f, u - 0.7, u + 0.7, 0, 2.5, 1.04);
  L.box(P.brickRed, f, -4.9, -3.7, 0, 12.5, -6.3, -5.1);
  L.box(P.brickBuff, f, -5, -3.6, 11.7, 12.1, -6.4, -5);
  L.add(b);
  const q = f(4.6, 0, -2.6);
  b.cyl(3.1, 0.5, P.brickRed, { at: [q[0], q[1] - 0.1, q[2]], segs: 14 });
  b.cyl(2.85, 3.2, 0x6b7378, { at: [q[0], q[1] + 0.4, q[2]], segs: 14 });
  b.cyl(2.85, 0.5, P.iron, { at: [q[0], q[1] + 3.6, q[2]], segs: 14, rTop: 0.5 });
  for (let i = 0; i < 4; i++) {
    const t = i * 1.5708 + 0.5;
    b.box(0.22, 5, 0.22, P.castIron, { at: [q[0] + Math.cos(t) * 3.2, q[1], q[2] + Math.sin(t) * 3.2] });
  }
  const c = f(-2, 0, -2);
  b.collider(7.2, 6, { at: [c[0], 0, c[2]] });
  b.collider(5.6, 5.6, { at: [q[0], 0, q[2]] });
}


/** One column-guided holder, its bell rising and falling inside the frame. */
function gasholder(b: Builder, ground: (x: number, z: number) => number): void {
  const [x, z, r] = [-172, 180, 12.5];
  const color = 0x5d6b58;
  b.group({ at: [x, ground(x, z), z] }, () => {
    b.cyl(r + 0.6, 0.9, P.concreteDark, { at: [0, -0.3, 0], segs: 20 });
    b.cyl(r, 9, color, { at: [0, 0.6, 0], segs: 20 });
    b.cyl(r, 0.5, tint(color, -0.04), { at: [0, 9.6, 0], rTop: r - 2.5, segs: 20 });
    const [n, R, h] = [10, r + 1.1, 17];
    for (let i = 0; i < n; i++) {
      const [a, c] = [(i / n) * Math.PI * 2, ((i + 1) / n) * Math.PI * 2];
      b.box(0.7, h + 0.3, 0.7, color, { at: [Math.cos(a) * R, -0.3, Math.sin(a) * R], rotY: -a, ...Q });
      for (const y of [h * 0.5, h - 0.4]) b.beam([Math.cos(a) * R, y, Math.sin(a) * R], [Math.cos(c) * R, y, Math.sin(c) * R], 0.35, 0.6, color);
    }
  });
  b.collider(2 * r + 3, 2 * r + 3, { at: [x, 0, z] });
}
/** The retort house where coal was baked for its gas, with its chimney; closed when gas came by pipe from bigger works. */
function retorts(b: Builder, ground: (x: number, z: number) => number): void {
  const [x, z] = [-196, 168];
  const y = ground(x, z);
  const L = new Layers();
  const f = frame(x, y, z);
  const wall = mix(P.brickRed, P.black, 0.25);
  L.box(wall, f, -5, 5, -0.7, 7, -11, 5);
  roof(L, f, -5, 5, 7, -11, 5, 2.6, P.slate, wall, { deep: true });
  L.box(P.slate, f, -0.9, 0.9, 9.4, 10.4, -9, 3);
  for (const s of [0, 1]) for (const u of [-3, 3]) L.face(P.windowDark, f, u - 0.8, u + 0.8, 1.5, 4.5, s ? 5.04 : -11.04, !s);
  L.face(P.black, f, -1.4, 1.4, 0, 3.6, 5.04);
  L.box(P.black, f, -5, 3, -0.2, 1.1, 6.6, 11.5);
  L.add(b);
  b.cyl(1.15, 21.7, wall, { at: [x + 3, y - 0.7, z + 8.8], rTop: 0.75, segs: 10 });
  b.collider(10, 16, { at: [x, 0, z - 3] });
  b.collider(2.4, 2.4, { at: [x + 3, 0, z + 8.8] });
}
