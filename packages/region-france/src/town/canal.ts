import { P, mix, tint, type Builder, type SiteProp } from '@ah/kit';
import { along, lengthOf, offset } from './lines';
import { CANAL, type P2 } from './plan';
import { Layers, fine, frame, horse, type Fr } from './small';

/*
 * The lateral canal (1841). It was carried a little above the meadows between two low banks, as such canals were, with a
 * towpath on the one next to the river and poplars planted along both. One lock lets boats down into the river above the
 * town. Its chamber took boats of 30.4 m by 5.2 m at first (the Becquey gauge); under the law of 1879 (Freycinet) the locks
 * were lengthened to 39 m for the péniche of 300 tonnes, here in about 1890. The boats are towed by horses until about 1930.
 */
const zero = () => 0;
const MUD = 0x7c705a;
const END = CANAL.pts[CANAL.pts.length - 1];
/** The lock lies along the last piece of the canal, its lower gates towards the river. */
export const LOCK = { x: END[0] + 21, z: END[1] + 0.6, rotY: Math.atan2(43, 1.4), long: 42, short: 33, half: 2.7 };
/** The year the lock was lengthened. */
const LONGER = 1890;
/** The cut from the lock to the river. */
export const TAIL: P2[] = [[END[0] + 42, END[1] + 1.4], [-206, 158], [-196, 149]];
const LEVEL = CANAL.water + 0.9;

function banks(b: Builder): void {
  const L = new Layers();
  const pts = fine(CANAL.pts, 40);
  const grass = mix(P.grass, P.meadow, 0.5);
  const h = LEVEL + 0.45;
  L.strip(mix(MUD, 0x52695a, 0.6), pts, -CANAL.half, CANAL.half, zero, LEVEL - 0.25);
  for (const s of [-1, 1] as const) {
    const edge = offset(pts, s * CANAL.half);
    const T = L.of(grass);
    // the bank in section: a low revetment of stone at the water, the top, and the slope outside
    const run = (d0: number, y0: number, d1: number, y1: number, color: number) => {
      const [p, q] = [offset(edge, s * d0), offset(edge, s * d1)];
      const B = color === grass ? T : L.of(color);
      for (let i = 0; i + 1 < p.length; i++) {
        const k: [number, number, number][] = [[p[i][0], y0, p[i][1]], [p[i + 1][0], y0, p[i + 1][1]], [q[i + 1][0], y1, q[i + 1][1]], [q[i][0], y1, q[i][1]]];
        if (s > 0) B.quad(k[3], k[2], k[1], k[0]);
        else B.quad(k[0], k[1], k[2], k[3]);
      }
    };
    run(0, LEVEL - 0.3, 0.35, h, P.craie);
    run(0.35, h, 3.4, h, s < 0 ? mix(P.gravel, P.craie, 0.3) : grass);
    run(3.4, h, 5.6, -0.1, grass);
  }
  L.add(b);
  for (let i = 0; i + 1 < pts.length; i++) {
    const [p, q] = [pts[i], pts[i + 1]];
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    b.box(CANAL.half * 2, 0.04, len + 0.5, P.water, { at: [(p[0] + q[0]) / 2, LEVEL - 0.04, (p[1] + q[1]) / 2], rotY: Math.atan2(q[0] - p[0], q[1] - p[1]), mat: 'glass', jitter: false });
  }
}

/** The lock: a chamber of dressed stone, two pairs of gates, the keeper's house and the cut to the river. */
function lock(b: Builder, long: number): void {
  const stone = P.pierreBlonde;
  const { half } = LOCK;
  // (it was lengthened at the upper end: the lower gates, by the river, stay where they are)
  const up = (LOCK.long - long) / 2;
  const [hx, hz] = [Math.sin(LOCK.rotY) * up, Math.cos(LOCK.rotY) * up];
  b.dig([...offset(TAIL, -4.6), ...offset(TAIL, 4.6).reverse()], 2.6, { slope: 1.6, color: mix(P.earth, P.grass, 0.4) });
  if (up) {
    // the canal comes on to the head of the shorter chamber
    b.group({ at: [LOCK.x, 0, LOCK.z], rotY: LOCK.rotY }, () => {
      for (const s of [-1, 1]) b.box(1.2, 1.6, up * 2 + 1, mix(P.grass, P.meadow, 0.5), { at: [s * (half + 0.6), -0.1, -LOCK.long / 2 + up], jitter: false });
      b.box(half * 2, 0.05, up * 2 + 5, P.water, { at: [0, LEVEL - 0.05, -LOCK.long / 2 + up - 1.5], mat: 'glass', jitter: false });
    });
  }
  b.group({ at: [LOCK.x + hx, 0, LOCK.z + hz], rotY: LOCK.rotY }, () => {
    // (local +z runs downstream)
    b.dig([[-half - 1.4, -long / 2 + 1], [half + 1.4, -long / 2 + 1], [half + 1.4, long / 2 + 1], [-half - 1.4, long / 2 + 1]], 2.8, { slope: 0.3, color: MUD });
    for (const s of [-1, 1]) {
      b.box(1.9, 4, long, stone, { at: [s * (half + 0.95), -2.9, 0] });
      b.box(2.1, 0.16, long + 0.2, tint(stone, 0.04), { at: [s * (half + 0.95), 1.1, 0] });
      // the ground is made up to the coping
      b.box(5, 1.2, long - 2, mix(P.grass, P.gravel, 0.4), { at: [s * (half + 4.3), -0.05, -1] });
      for (const z of [-long / 2 + 3, long / 2 - 5]) {
        // a leaf of each pair of gates, closed to a blunt point, and its balance beam
        b.beam([s * half, 1.1, z], [0, 1.1, z - 0.9], 0.3, z < 0 ? 2.2 : 3.6, P.oakDark);
        b.beam([s * (half - 0.3), 1.55, z + 0.1], [s * (half + 4.4), 1.55, z + 1.4], 0.28, 0.3, P.oak);
      }
    }
    b.box(half * 2, 0.05, 4.5, P.water, { at: [0, LEVEL - 0.05, -long / 2 + 0.6], mat: 'glass', jitter: false });
    b.box(half * 2, 0.05, long - 9, P.water, { at: [0, -0.6, -1.2], mat: 'glass', jitter: false });
    b.box(half * 2, 0.05, 6, P.water, { at: [0, -1.24, long / 2 - 2], mat: 'glass', jitter: false });
    // the keeper's house, all alike along a canal: three bays, one floor and a number
    b.group({ at: [13, 0, -4], rotY: -Math.PI / 2 }, () => {
      b.box(9, 3.4, 6, P.enduitGris);
      b.gable(9, 6, 2.6, P.tuilePlate, { at: [0, 3.4, 0], ridge: 'x', overhang: 0.3, wall: P.enduitGris });
      b.box(1, 2.2, 0.08, P.voletBleu, { at: [0, 0, 3.02] });
      for (const x of [-2.8, 2.8]) {
        b.box(1, 1.4, 0.06, P.windowDark, { at: [x, 1, 3.02] });
        for (const s of [-1, 1]) b.box(0.5, 1.4, 0.08, P.voletBleu, { at: [x + s * 0.78, 1, 3.04] });
      }
      b.box(0.7, 1.2, 0.7, P.briqueNord, { at: [-3.6, 5.2, 0] });
      b.collider(9, 6, { at: [0, 0, 0] });
    });
  });
  for (let i = 0; i + 1 < TAIL.length; i++) {
    const [p, q] = [TAIL[i], TAIL[i + 1]];
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    b.box(9.4, 0.04, len + 3, P.water, { at: [(p[0] + q[0]) / 2, -1.25, (p[1] + q[1]) / 2], rotY: Math.atan2(q[0] - p[0], q[1] - p[1]), mat: 'glass', jitter: false });
  }
}

/** A canal boat, bow toward local +Z, `y` its water line: a long box with round ends. */
export function peniche(L: Layers, f: Fr, o: { long?: number; hull: number; trim: number; deck: 'hatches' | 'coal' | 'house'; motor?: boolean }): void {
  const [l, w] = [(o.long ?? 38) / 2, 2.5];
  const T = L.of(o.hull);
  const ring: P2[] = [[-w * 0.5, l], [w * 0.5, l], [w, l - 2.2], [w, -l + 2], [w * 0.55, -l], [-w * 0.55, -l], [-w, -l + 2], [-w, l - 2.2]];
  const D = L.of(tint(o.trim, -0.05));
  for (let i = 0; i < 8; i++) {
    const [p, q] = [ring[i], ring[(i + 1) % 8]];
    T.quad(f(q[0], -0.5, q[1]), f(p[0], -0.5, p[1]), f(p[0], 1, p[1]), f(q[0], 1, q[1]));
    L.of(o.trim).quad(f(q[0] * 1.01, 0.85, q[1]), f(p[0] * 1.01, 0.85, p[1]), f(p[0] * 1.01, 1.12, p[1]), f(q[0] * 1.01, 1.12, q[1]));
    D.tri(f(0, 1.02, 0), f(q[0], 1.02, q[1]), f(p[0], 1.02, p[1]));
  }
  const [a, c] = [-l + 7.5, l - 4];
  if (o.deck === 'coal') {
    L.box(P.oakDark, f, -2, 2, 1, 1.4, a, c);
    for (let z = a + 3; z < c; z += 6) L.heap(0x232427, f, 0, z, [[2, 1.35], [1.2, 1.9], [0, 2.1]], 7);
  } else {
    L.box(o.deck === 'house' ? P.white : tint(o.hull, 0.14), f, -1.9, 1.9, 1, o.deck === 'house' ? 2.1 : 1.65, a, c);
    if (o.deck === 'house') for (let z = a + 1.5; z < c - 1; z += 3) for (const s of [-1, 1]) L.box(P.windowDark, f, s < 0 ? -1.93 : 1.9, s < 0 ? -1.9 : 1.93, 1.35, 1.85, z, z + 1.3);
  }
  // the cabin aft, and on a motor boat the wheelhouse
  L.box(P.white, f, -1.7, 1.7, 1, 1.9, -l + 1.6, a - 1);
  if (o.motor) {
    L.box(o.trim, f, -1.2, 1.2, 1.9, 3.3, a - 3.2, a - 1.2);
    L.box(P.windowDark, f, -1.22, 1.22, 2.5, 3.1, a - 3.0, a - 1.18);
  } else L.box(P.oakDark, f, -0.06, 0.06, 1, 2.3, -l - 1.6, -l + 0.4);
}
/** A place on the canal `s` metres from its upper end, `d` metres to the right, facing down it. */
const berth = (s: number, d: number, y = LEVEL, turn = 0): Fr => {
  const p = along(CANAL.pts, s);
  return frame(p.x - p.dz * d, y, p.z + p.dx * d, Math.atan2(p.dx, p.dz) + turn);
};
const ALL = lengthOf(CANAL.pts);

export const canalProps: SiteProp[] = [
  { id: 'canal', since: CANAL.since, build: banks },
  { id: 'canal-lock', since: CANAL.since, until: LONGER, solid: true, build: (b) => lock(b, LOCK.short) },
  { id: 'canal-lock-long', since: LONGER, solid: true, build: (b) => lock(b, LOCK.long) },
  // the boats of the horse age: of oak, tarred, with a hut for the horse or a cabin, and a pair of horses on the towpath
  ...([['canal-boats-towed', CANAL.since + 2, LONGER, 30], ['canal-boats-towed-long', LONGER, 1930, 38]] as const).map(([id, since, until, long]): SiteProp => ({
    id,
    since,
    until,
    build(b) {
      const L = new Layers();
      peniche(L, berth(ALL - 120, 1.6), { long, hull: 0x2c2622, trim: 0x8a5a34, deck: 'hatches' });
      peniche(L, berth(ALL - 30, 2.2), { long, hull: 0x30302c, trim: 0x53705c, deck: 'coal' });
      peniche(L, berth(ALL - 250, 2.6), { long, hull: 0x2c2622, trim: 0x9a4a38, deck: 'coal' });
      for (const k of [0, 3.2]) horse(L, berth(ALL - 78 + k, -CANAL.half - 1.8, LEVEL + 0.45), k ? 0x6b4a33 : 0x9a8c78);
      L.add(b);
    },
  })),
  {
    id: 'canal-boats-motor',
    since: 1930,
    until: 1992,
    build(b) {
      const L = new Layers();
      peniche(L, berth(ALL - 130, 1.2), { hull: 0x22262a, trim: 0x3f6f8c, deck: 'hatches', motor: true });
      peniche(L, berth(ALL - 30, 2.8), { hull: 0x2b2b2b, trim: 0xb0483a, deck: 'hatches', motor: true });
      peniche(L, berth(ALL - 320, -1.4, LEVEL, Math.PI), { hull: 0x1f2a26, trim: 0xc9a23e, deck: 'coal', motor: true });
      L.add(b);
    },
  },
  {
    // the trade goes to the motorway; the boats that are left are lived in or let to visitors
    id: 'canal-boats-pleasure',
    since: 1992,
    build(b) {
      const L = new Layers();
      peniche(L, berth(ALL - 30, 3), { hull: 0x274a5c, trim: 0xe9e2cf, deck: 'house', motor: true });
      peniche(L, berth(ALL - 78, 3), { hull: 0x5c2b2b, trim: 0xe9e2cf, deck: 'house', motor: true });
      peniche(L, berth(ALL - 170, -0.6), { long: 15, hull: 0xeef0ee, trim: 0x2f5a86, deck: 'house' });
      L.add(b);
    },
  },
];
