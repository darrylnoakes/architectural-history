import { P, mix, type Builder, type SiteProp, type Vec3 } from '@ah/kit';
import { lengthOf, along } from './lines';
import { own } from './places';
import { RIVER, field, type P2 } from './plan';
import { Layers, frame, rng, type Lie } from './small';
import { block } from './sizes';
import { hits } from './taken';
import { tree } from './trees';

/*
 * The meadows by the river: grass too wet to plough, cut for hay in June and grazed after it. The hay stood in cocks until
 * it was baled, in round bales since about 1976. Ditches drain the meadows, with pollard willows along them, and reeds
 * stand in the edge of the water wherever there is no quay.
 */
const END = Infinity;
const HAY = 0xc9b56b;
const MOWN = [0xa3ab62, 0x95a258];

const hay = (id: string, near: P2, w: number, d: number, turn: number): SiteProp[] =>
  ([[`${id}-cocks`, -250, 1958, false], [`${id}-bales`, 1976, END, true]] as const).flatMap(([name, from, to, bales]) =>
    own(name, near, w, d, from, to, (b, [x, z], rotY, g) => {
      const L = new Layers();
      const q = rng(Math.round(near[0] * 3 + 5000));
      const flat = frame(x, 0, z, rotY);
      const at = (u: number, v: number): Vec3 => {
        const [a, , c] = flat(u, 0, v);
        return [a, g(a, c) + 0.1, c];
      };
      // (the strips as they were mown, up and down)
      const wide = bales ? 4.4 : 2.9;
      for (let v = -d / 2, i = 0; v + wide <= d / 2 + 0.1; v += wide, i++) for (let u = -w / 2; u + 1 < w / 2; u += w / 6) L.of(MOWN[i % 2]).quad(at(u, v + wide), at(u + w / 6, v + wide), at(u + w / 6, v), at(u, v));
      for (let v = -d / 2 + wide; v < d / 2 - 1; v += wide * 2) for (let u = -w / 2 + 3 + q() * 3; u < w / 2 - 1; u += bales ? 11 + q() * 5 : 5 + q() * 1.5) {
        const [a, , c] = flat(u, 0, v);
        if (bales) {
          const f = frame(a, g(a, c) + 0.72, c, rotY + 1.57);
          L.heap(HAY, (p, y, r) => f(p, r, y), 0, 0, [[0, -0.61], [0.75, -0.6], [0.75, 0.6], [0, 0.61]], 9);
        } else L.heap(HAY, frame(a, g(a, c), c), 0, 0, [[0.95, 0], [0.8, 0.8], [0, 1.75]], 6);
      }
      L.add(b);
    }, { rotY: [turn, turn + 0.2, turn - 0.2], reach: 70, water: 5, m: 1, slope: 3 }),
  );

/** A ditch from the foot of the slope to the river, with its willows. */
const DITCHES: P2[][] = [[[-470, 60], [-462, 92]], [[-352, 190], [-340, 142]], [[392, 92], [404, 128]], [[520, 150], [500, 190]]];
const ditches: SiteProp = {
  id: 'meadow-ditches',
  build(b: Builder, g: Lie) {
    const L = new Layers();
    DITCHES.forEach((pts, i) => {
      const q = rng(70 + i);
      for (let s = 2; s < lengthOf(pts) - 2; s += 3.4) {
        const [p, n] = [along(pts, s), along(pts, s + 3.4)];
        if (Math.min(field.edge(n.x, n.z), field.edge(p.x + 1.9, p.z)) < 2.5 || hits(block(p.x, p.z, 4, 4, 0), 0, 2026)) continue;
        L.strip(0x46584f, [[p.x, p.z], [n.x, n.z]], -0.7, 0.7, g, 0.07);
        for (const k of [-1, 1]) L.strip(mix(P.grass, P.leafDark, 0.45), [[p.x, p.z], [n.x, n.z]], k < 0 ? -1.5 : 0.7, k < 0 ? -0.7 : 1.5, g, 0.13);
        if (Math.round(s / 3.4) % 2) tree(L, frame(p.x + 1.9, g(p.x + 1.9, p.z), p.z), 0, 0, 5 + q() * 1.5, 'pollard', q());
      }
    });
    L.add(b);
  },
};

const REEDS = [mix(P.leaf, 0xa9b36a, 0.55), 0x9a9a5e];
/** Stretches of bank, by places near their two ends, and the side of the river. */
const BEDS: [P2, P2, 1 | -1][] = [[[-560, 90], [-420, 90], 1], [[-470, 90], [-330, 90], -1], [[-270, 95], [-215, 115], 1], [[-60, 140], [-24, 128], -1], [[190, 112], [330, 122], 1], [[250, 120], [300, 124], -1], [[400, 120], [560, 220], 1], [[440, 120], [520, 200], -1]];
const reeds: SiteProp = {
  id: 'reeds',
  build(b: Builder) {
    const L = new Layers();
    const q = rng(411);
    for (const [a, c, side] of BEDS) {
      for (const p of field.line(field.along(a[0], a[1]), field.along(c[0], c[1]), side, -0.5, { step: 2.8 })) {
        // (they stand in beds, with open water between)
        if (Math.sin(p[0] * 0.09 + p[1] * 0.07) < -0.25 || hits(block(p[0], p[1], 2, 2, 0), 1000, 2026, 0, (t) => t.what === 'prop')) continue;
        const f = frame(p[0], -1.3, p[1], q() * 6);
        for (let i = 0; i < 4; i++) {
          const [x, z, h] = [(q() - 0.5) * 2, (q() - 0.5) * 1.3, 1.2 + q() * 0.9];
          L.heap(REEDS[i % 3 ? 0 : 1], f, x, z, [[0.13, 0], [0.09, h * 0.6], [0, h]], 3);
        }
      }
    }
    L.add(b);
  },
};

/** On the quays: iron rings let into the face, and posts on the edge to make fast to. */
const moorings = (RIVER.quays ?? []).filter((k) => k.style === 'stone' || k.style === 'brick').map((k, i): SiteProp => ({
  id: `quay-moorings-${i + 1}`,
  since: k.since,
  build(b: Builder, g: Lie) {
    const L = new Layers();
    const s = k.side === 'left' ? -1 : 1;
    const [a, c] = [field.along(...k.from), field.along(...k.to)];
    const [inner, face] = [0.55, -0.1].map((e) => field.line(a, c, s, e, { step: 9 }));
    face.forEach(([x, z], n) => {
      if (!n || n === face.length - 1) return;
      const [u, v] = inner[n];
      const y = g(u, v);
      L.heap(P.castIron, frame(u, y, v), 0, 0, [[0.15, 0], [0.11, 0.35], [0.19, 0.5], [0, 0.58]], 6);
      const turn = Math.atan2(x - u, z - v);
      const f = frame(x, y - 0.75, z, turn);
      const p = (t: number): Vec3 => f(Math.cos(t) * 0.17, Math.sin(t) * 0.17, 0.06);
      for (let j = 0; j < 6; j++) L.beam(0x4a3a30, p((j * Math.PI) / 3), p(((j + 1) * Math.PI) / 3), 0.045, 0.045);
    });
    L.add(b);
  },
}));

export const meadowProps: SiteProp[] = [
  ...hay('hay-amont', [-440, 130], 44, 24, 0.1),
  ...hay('hay-de-la-boucle', [-330, 120], 36, 18, -0.2),
  ...hay('hay-aval', [360, 150], 44, 24, 0.4),
  ...hay('hay-aval-nord', [430, 90], 40, 20, 0.5),
  ditches,
  reeds,
  ...moorings,
];
