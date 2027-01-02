import { P, mix, tint, type SiteProp } from '@ah/kit';
import { claim, spans } from './claims';
import { ground } from './plan';
import { block } from './sizes';
import { Layers, awning, frame, jars, lowTree, rng, type Fr } from './small';
import { reserve } from './taken';

/*
 * What stands on the market place between the big buildings. At Corinth the open ground south of the temple was a
 * racecourse with a starting line of stone until the Romans came; the colony set a row of shops and a marble platform for
 * speakers across the middle of its forum. Later the medieval town was built over it, and under the Ottomans the street
 * with the market ran by.
 */
interface Thing {
  id: string;
  x: number;
  z: number;
  w: number;
  d: number;
  rotY: number;
  since: number;
  until: number;
  draw(L: Layers, f: Fr, w: number, d: number, seed: number): void;
}
const MARBLE = P.marble;
const PORO = P.porosStone;
const statue = (L: Layers, f: Fr, x: number, z: number, metal: number, h = 1.3) => {
  L.box(PORO, f, x - 0.55, x + 0.55, 0, 0.25, z - 0.55, z + 0.55);
  L.box(MARBLE, f, x - 0.4, x + 0.4, 0.25, h, z - 0.4, z + 0.4);
  L.heap(metal, f, x, z, [[0.24, h], [0.3, h + 0.9], [0.2, h + 1.45], [0.13, h + 1.55], [0.15, h + 1.8], [0, h + 1.95]], 6, 0.7);
};
/** A hall open along one side behind columns. */
const stoa = (wallColor: number, roof: number, shaft: number) => (L: Layers, f: Fr, w: number, d: number) => {
  const [a, c] = [w / 2, d / 2];
  for (const e of [0, 1]) L.box(PORO, f, -a + e * 0.35, a - e * 0.35, -1, 0.2 + e * 0.2, -c, c - e * 0.35);
  L.box(wallColor, f, -a + 0.5, a - 0.5, 0.4, 4.4, -c + 0.3, -c + 0.9);
  for (const s of [-1, 1]) L.box(wallColor, f, s * (a - 0.8) - 0.3, s * (a - 0.8) + 0.3, 0.4, 4.4, -c + 0.3, c - 0.8);
  const n = Math.round((w - 2) / 2.5);
  for (let i = 0; i <= n; i++) {
    const x = -a + 1 + ((w - 2) * i) / n;
    L.heap(shaft, f, x, c - 0.9, [[0.34, 0.4], [0.27, 3.6], [0.4, 3.85]], 7);
  }
  L.box(shaft, f, -a + 0.5, a - 0.5, 3.85, 4.4, c - 1.25, c - 0.55);
  const T = L.of(roof);
  const [y, r] = [4.4, 1.5];
  T.quad(f(-a, y, c), f(a, y, c), f(a, y + r, 0), f(-a, y + r, 0));
  T.quad(f(a, y, -c), f(-a, y, -c), f(-a, y + r, 0), f(a, y + r, 0));
  L.of(tint(roof, -0.15)).quad(f(-a, y - 0.02, -c), f(a, y - 0.02, -c), f(a, y - 0.02, c), f(-a, y - 0.02, c));
  for (const s of [-1, 1]) {
    const [p, q] = s > 0 ? [c, -c] : [-c, c];
    L.of(wallColor).tri(f(s * (a - 0.1), y, p), f(s * (a - 0.1), y, q), f(s * (a - 0.1), y + r, 0));
  }
};
/** A row of shops back to back with nothing behind, a floor of planks over the doors. */
const shops = (L: Layers, f: Fr, w: number, d: number) => {
  const [a, c] = [w / 2, d / 2];
  const wall = mix(P.plaster, P.terracotta, 0.12);
  L.box(wall, f, -a, a, -0.8, 4.2, -c, c);
  L.of(mix(P.terracotta, P.mudbrick, 0.3)).quad(f(-a - 0.3, 4.1, c + 0.5), f(a + 0.3, 4.1, c + 0.5), f(a + 0.3, 5.3, -c - 0.2), f(-a - 0.3, 5.3, -c - 0.2));
  L.of(wall).quad(f(a, 4.2, -c), f(-a, 4.2, -c), f(-a, 5.25, -c), f(a, 5.25, -c));
  for (const s of [-1, 1]) L.of(wall).tri(f(s * a, 4.2, s * c), f(s * a, 4.2, -s * c), f(s * a, 5.2, -c));
  const n = Math.round(w / 3.6);
  for (let i = 0; i < n; i++) {
    const x = -a + (w * (i + 0.5)) / n;
    L.box(MARBLE, f, x - 1.3, x + 1.3, 0, 2.9, c, c + 0.06);
    L.box(0x2e2a26, f, x - 1.05, x + 1.05, 0, 2.6, c + 0.06, c + 0.09);
    if (i % 2) L.box(P.plaster, f, x - 1, x + 0.2, 0, 0.9, c + 0.09, c + 0.6);
  }
};
/** Traders under awnings with jars, baskets and cloth. */
const stalls = (L: Layers, f: Fr, w: number, d: number, seed: number) => {
  const r = rng(seed);
  for (let x = -w / 2 + 2; x < w / 2 - 1; x += 4.2) for (let z = -d / 2 + 1.6; z < d / 2 - 1; z += 5) {
    const [k, q] = [r(), r()];
    if (k < 0.16) continue;
    const g: Fr = (u, y, v) => f(x + u, y, z + v);
    awning(L, g, 2.8, 2.2, [P.linenSail, P.reedMat, mix(P.linenSail, P.terracotta, 0.3)][Math.floor(q * 3)]);
    L.box(P.oak, g, -1.1, 1.1, 0.55, 0.7, 0.4, 1);
    if (k < 0.5) jars(L, (u, y, v) => g(u, y, v - 0.3), 4);
    else for (let i = 0; i < 3; i++) L.heap([0xb5793f, 0x7d8f4b, 0xa8553f][i], g, -0.8 + i * 0.8, 0.7, [[0.26, 0.7], [0.34, 0.9], [0, 1.02]], 6);
  }
};
const THINGS: Thing[] = [
  // the racecourse: the line of slabs with grooves for the toes, posts, and the turning post at the far end
  { id: 'start', x: 52, z: 176, w: 4, d: 20, rotY: 0, since: -500, until: -146, draw(L, f) {
    L.box(PORO, f, -0.7, 0.7, -0.3, 0.1, -9, 9);
    for (const x of [-0.25, 0.1]) L.box(tint(PORO, -0.25), f, x, x + 0.1, 0.1, 0.105, -8.9, 8.9);
    for (let i = 0; i < 12; i++) L.box(P.oak, f, 0.45, 0.55, 0.1, 1.1, -8.5 + i * 1.54, -8.4 + i * 1.54);
  } },
  { id: 'post', x: -84, z: 176, w: 3, d: 3, rotY: 0, since: -500, until: -146, draw(L, f) {
    L.heap(MARBLE, f, 0, 0, [[0.6, 0], [0.5, 0.3], [0.3, 0.35], [0.24, 3.2], [0, 3.6]], 8);
  } },
  { id: 'north-stoa', x: -30, z: 125, w: 46, d: 8, rotY: 0, since: -450, until: -146, draw: stoa(mix(P.plaster, PORO, 0.3), mix(P.terracotta, 0xd9bf94, 0.6), mix(P.plaster, P.white, 0.2)) },
  { id: 'altar', x: -14, z: 157, w: 8, d: 5, rotY: 0, since: -540, until: -146, draw(L, f) {
    L.box(PORO, f, -3, 3, -0.3, 0.35, -1.9, 1.9);
    L.box(PORO, f, -2.3, 2.3, 0.35, 1.3, -1, 1);
    L.box(MARBLE, f, -2.5, 2.5, 1.3, 1.48, -1.2, 1.2);
    for (const s of [-1, 1]) L.box(0x6b8fa8, f, s * 2 - 0.2, s * 2 + 0.2, 0.5, 1.2, 1, 1.03);
  } },
  { id: 'bases-greek', x: 14, z: 152, w: 30, d: 4, rotY: 0, since: -430, until: -146, draw(L, f) {
    for (let i = 0; i < 7; i++) statue(L, f, -13 + i * 4.3, (i % 2) * 0.6, i % 3 ? P.bronze : MARBLE, 1 + (i % 2) * 0.5);
  } },
  { id: 'rostrum', x: -62, z: 156, w: 9, d: 9, rotY: 0, since: -420, until: -146, draw(L, f) {
    L.heap(PORO, f, 0, 0, [[4, -0.3], [4, 0.35], [3.6, 0.35], [3.6, 0.9], [0, 0.9]], 16);
    L.heap(P.bronze, f, 0, 0, [[0.3, 0.9], [0.1, 1.2], [0.1, 2.4], [0.5, 2.7], [0, 2.7]], 8);
  } },
  { id: 'stalls-greek', x: 30, z: 196, w: 34, d: 9, rotY: 0, since: -480, until: -300, draw: stalls },
  { id: 'stalls-late', x: 78, z: 168, w: 13, d: 26, rotY: 0, since: -300, until: -146, draw: stalls },
  // the colony: shops and the speakers' platform across the middle, statues of emperors and priests
  { id: 'central-shops-west', x: -42, z: 186, w: 40, d: 6, rotY: Math.PI, since: 45, until: 396, draw: shops },
  { id: 'central-shops-east', x: 36, z: 186, w: 38, d: 6, rotY: Math.PI, since: 60, until: 396, draw: shops },
  { id: 'bema', x: -3, z: 184, w: 17, d: 8, rotY: Math.PI, since: 44, until: 396, draw(L, f, w, d) {
    L.box(P.limestone, f, -w / 2, w / 2, -0.5, 0.5, -d / 2, d / 2);
    L.box(MARBLE, f, -w / 2 + 1, w / 2 - 1, 0.5, 2.3, -d / 2 + 0.5, d / 2 - 1.4);
    L.box(tint(MARBLE, 0.03), f, -w / 2 + 0.8, w / 2 - 0.8, 2.3, 2.5, -d / 2 + 0.3, d / 2 - 1.2);
    L.box(0xb9c9c4, f, -w / 2 + 1.6, w / 2 - 1.6, 0.8, 2, d / 2 - 1.4, d / 2 - 1.36);
    for (const s of [-1, 1]) L.box(MARBLE, f, s * (w / 2 - 1.2) - 0.2, s * (w / 2 - 1.2) + 0.2, 2.5, 3.3, -d / 2 + 0.5, d / 2 - 1.6);
    L.box(MARBLE, f, -w / 2 + 1, w / 2 - 1, 2.5, 3.3, -d / 2 + 0.4, -d / 2 + 0.7);
  } },
  { id: 'statues-north', x: -16, z: 147, w: 64, d: 3, rotY: 0, since: 30, until: 410, draw(L, f) {
    for (let i = 0; i < 12; i++) statue(L, f, -29 + i * 5.2 + (i > 5 ? 3 : 0), 0, i % 4 === 1 ? P.bronze : MARBLE, 1.2 + (i % 3) * 0.35);
  } },
  { id: 'statues-middle', x: 20, z: 164, w: 40, d: 3, rotY: 0, since: 70, until: 410, draw(L, f) {
    for (let i = 0; i < 8; i++) statue(L, f, -17 + i * 4.9, 0, i % 3 ? MARBLE : P.bronze, 1.4);
  } },
  { id: 'rider', x: -40, z: 166, w: 7, d: 4, rotY: 0.02, since: 110, until: 400, draw(L, f) {
    L.box(MARBLE, f, -2.2, 2.2, 0, 2.2, -1.1, 1.1);
    L.box(P.bronze, f, -1.2, 0.9, 3.2, 4, -0.32, 0.32);
    for (const [x, z] of [[-1, 0.2], [-1, -0.2], [0.7, 0.2], [0.7, -0.2]]) L.box(P.bronze, f, x - 0.1, x + 0.1, 2.2, 3.3, z - 0.1, z + 0.1);
    L.box(P.bronze, f, 0.7, 1.2, 3.7, 4.9, -0.16, 0.16);
    L.heap(P.bronze, f, -0.2, 0, [[0.28, 3.9], [0.32, 4.8], [0.15, 5], [0.17, 5.3], [0, 5.45]], 6);
  } },
  { id: 'stalls-forum', x: 64, z: 164, w: 9, d: 22, rotY: 0, since: 25, until: 540, draw: stalls },
  // the fair under the walls in the last Ottoman century
  { id: 'fair', x: 190, z: 28, w: 42, d: 15, rotY: 0, since: 1690, until: 1821, draw: stalls },
  { id: 'fair-medieval', x: -22, z: 30, w: 30, d: 16, rotY: 0, since: 1080, until: 1310, draw: stalls },
];
/** The stretch of a thing's years in which its ground is free, the longest one. */
const placed = THINGS.flatMap((t, i) => {
  const b = block(t.x, t.z, t.w, t.d, t.rotY);
  const best = spans(b, t.since, t.until).sort((p, q) => q[1] - q[0] - (p[1] - p[0]))[0];
  if (!best || best[1] - best[0] < 30) return [];
  claim(b, best[0], best[1]);
  reserve(t.x, t.z, t.w, t.d, t.rotY, best[0], best[1]);
  return [{ t, i, since: best[0], until: best[1] }];
});
export const agoraPlaced = placed.map(({ t, since, until }) => `${t.id} ${since}..${until}`);
export const agoraProps: SiteProp[] = [
  ...placed.map(({ t, i, since, until }): SiteProp => ({
    id: `agora-${t.id}`, since, until, solid: /shops|stoa|bema/.test(t.id),
    build(b) {
      const L = new Layers();
      const q = block(t.x, t.z, t.w, t.d, t.rotY);
      const paved = since >= 20 && since < 600 && t.x > -76 && t.x < 70 && t.z > 142 && t.z < 190;
      const y = Math.max(...[[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]].map(([u, v]) => ground(t.x + q.cos * u * q.w + q.sin * v * q.d, t.z - q.sin * u * q.w + q.cos * v * q.d)));
      t.draw(L, frame(t.x, y + (paved ? 0.07 : 0.02), t.z, t.rotY), t.w, t.d, 400 + i);
      if (/shops|stoa|bema/.test(t.id)) b.collider(t.w, t.d, { at: [t.x, y, t.z], rotY: t.rotY });
      L.add(b);
    },
  })),
  {
    id: 'agora-planes', since: -470, until: -146,
    build(b) {
      const L = new Layers();
      for (const [x, z, h] of [[-50, 146, 9], [-38, 147, 8], [44, 148, 9], [-74, 190, 8], [-60, 197, 8.5]]) if (spans(block(x, z, 2, 2, 0), -470, -146).some(([a, c]) => a === -470 && c === -146)) lowTree(L, 'street', x, ground(x, z), z, h, (x * 0.37 + 30) % 1);
      L.add(b);
    },
  },
];
