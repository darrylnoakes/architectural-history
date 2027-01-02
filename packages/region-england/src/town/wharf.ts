import { P, tint, type Builder, type SiteProp } from '@ah/kit';
import { house, light, sideWall } from './burgage';
import { E, N, STREETS, W, type P2 } from './plan';
import { Layers, crown, frame, lowCar, rng, roof, type Fr } from './small';
import { HOUSE, SHED, STORE, YARD } from './wharfland';

/*
 * The town wharf. Coal, timber, salt and corn came by water once the river was made navigable in 1768, and a yard with its
 * warehouse, sheds and wharfinger's house grew up behind the quay. The railway of 1848 took the trade: the yard across
 * the lane was sold for building about 1860, the last coal came by boat in the 1920s, the strip by the water lay as a cinder
 * yard and a car park, and in the 1980s it was made a walk and the warehouse flats.
 */
type Lie = (x: number, z: number) => number;
const laneZ = (x: number): number => {
  const l = STREETS.station;
  for (let i = 1; i < l.length; i++) if (x <= l[i][0]) return l[i - 1][1] + ((l[i][1] - l[i - 1][1]) * (x - l[i - 1][0])) / (l[i][0] - l[i - 1][0]);
  return l[l.length - 1][1];
};
const prop = (id: string, since: number, until: number | undefined, draw: (L: Layers, at: (x: number, z: number, rotY?: number) => Fr, b: Builder, lie: Lie) => void, solid = false): SiteProp => ({
  id,
  since,
  ...(until === undefined ? {} : { until }),
  ...(solid ? { solid } : {}),
  build(b, ground) {
    const L = new Layers();
    draw(L, (x, z, rotY = 0) => frame(x, ground(x, z) + 0.1, z, rotY), b, ground);
    L.add(b);
  },
});

/** The strip from the quay to the lane. */
const surface = (id: string, since: number, until: number | undefined, color: number, edge: number, speck: number): SiteProp => ({
  id,
  since,
  ...(until === undefined ? {} : { until }),
  build(b, ground) {
    const L = new Layers();
    const top = crown(ground);
    const q = (x: number, z: number, up = 0.13): [number, number, number] => [x, top(x, z) + up, z];
    const z0 = (x: number) => 89.9 + (x - 16) * 0.011;
    for (let x = 12; x < 104; x += 2) {
      const [a, e] = [laneZ(x) - edge, laneZ(x + 2) - edge];
      for (let k = 0; k < 3; k++) {
        const m = (u: number, v: number, j: number) => u + ((v - u) * j) / 3;
        L.of(color).quad(q(x, m(z0(x), a, k + 1)), q(x + 2, m(z0(x + 2), e, k + 1)), q(x + 2, m(z0(x + 2), e, k)), q(x, m(z0(x), a, k)));
      }
    }
    const r = rng(since);
    for (let i = 0; i < 150; i++) {
      const x = 14 + r() * 88;
      const z = z0(x) + 0.5 + r() * (laneZ(x) - edge - z0(x) - 1);
      const [w, d] = [0.2 + r() * 0.5, 0.12 + r() * 0.25];
      L.of(tint(color, r() < 0.5 ? -speck : speck)).quad(q(x - w, z + d, 0.145), q(x + w, z + d * 0.7, 0.145), q(x + w, z - d, 0.145), q(x - w, z - d, 0.145));
    }
    L.add(b, true);
  },
});

/** A heap with a ragged foot. */
function heap(L: Layers, f: Fr, rx: number, rz: number, h: number, color: number, r: () => number): void {
  const ring = Array.from({ length: 9 }, (_, i) => { const t = (i / 9) * Math.PI * 2; const s = 0.85 + r() * 0.3; return [Math.cos(t) * rx * s, Math.sin(t) * rz * s] as const; });
  const crest = [f(-rx * 0.3, h, 0), f(rx * 0.25, h * 0.88, 0)] as const;
  ring.forEach(([x, z], i) => {
    const [u, v] = ring[(i + 1) % 9];
    const c = x + u > 0 ? crest[1] : crest[0];
    L.of(tint(color, (r() - 0.5) * 0.03)).tri(f(u, 0, v), f(x, 0, z), c);
    if ((x + u > 0) !== (u + ring[(i + 2) % 9][0] > 0)) L.of(color).tri(f(u, 0, v), crest[x + u > 0 ? 1 : 0], crest[x + u > 0 ? 0 : 1]);
  });
}
/** Sawn deals in a stack, crosswise in layers. */
function deals(L: Layers, f: Fr, w: number, d: number, h: number): void {
  for (let y = 0, i = 0; y < h; y += 0.42, i++) L.box(i % 2 ? 0xc9a877 : 0xb99562, f, -w / 2 + (i % 2) * 0.12, w / 2 - (i % 2) * 0.12, y, y + 0.34, -d / 2 + (i % 3) * 0.05, d / 2);
}
const cask = (L: Layers, f: Fr, x: number, z: number, y = 0) => { L.box(P.oak, f, x - 0.34, x + 0.34, y, y + 0.9, z - 0.34, z + 0.34); L.box(P.iron, f, x - 0.36, x + 0.36, y + 0.2, y + 0.27, z - 0.36, z + 0.36, false); L.box(P.iron, f, x - 0.36, x + 0.36, y + 0.62, y + 0.69, z - 0.36, z + 0.36, false); };

/** The warehouse: three floors of loading doors one over another under a hoist, its gable to the water. */
function warehouse(L: Layers, f: Fr, w: number, d: number, flats: boolean): void {
  const wall = P.brickRed;
  const [a, H] = [w / 2, 8.4];
  L.box(wall, f, -a, a, -0.8, H, -d, 0);
  roof(L, f, -a, a, H, -d, 0, 2.3, P.slate, wall, { over: 0.15 });
  // the hoist stands in a gabled dormer over the doors
  L.box(flats ? P.portland : P.weatherboard, f, -1.3, 1.3, H, H + 1.6, -2.2, 0.35);
  roof(L, f, -1.3, 1.3, H + 1.6, -2.8, 0.35, 1.1, P.slate, P.weatherboard, { deep: true, over: 0.2 });
  L.box(P.oakDark, f, -0.1, 0.1, H + 1.25, H + 1.5, 0.35, 1.7);
  if (!flats) {
    L.box(P.iron, f, -0.03, 0.03, 3, H + 1.25, 1.5, 1.56, false);
    L.box(P.iron, f, -0.14, 0.14, 2.7, 3, 1.4, 1.66);
  }
  for (const y of [0.1, 2.9, 5.7]) {
    L.face(P.portland, f, -1.05, 1.05, y, y + 2.15, 0.02);
    L.face(flats && y > 1 ? P.windowDark : P.doorGreen, f, -0.9, 0.9, y, y + 2, 0.05);
    if (y > 1) L.box(flats ? 0x4a4d50 : P.oak, f, -1.15, 1.15, y - 0.14, y, 0, flats ? 1.2 : 0.55);
    if (flats && y > 1) for (const e of [-1.12, -0.56, 0, 0.56, 1.12]) L.box(0x4a4d50, f, e - 0.02, e + 0.02, y, y + 1, 1.14, 1.18);
    if (flats && y > 1) L.box(0x4a4d50, f, -1.15, 1.15, y + 1, y + 1.05, 1.12, 1.2);
    for (const x of [-a + 1.1, -a + 3, a - 3, a - 1.1]) {
      for (const back of [false, true]) {
        if (flats) light(L, f, x, y + 0.6, back ? -d : 0, 1.1, 1.35, P.castIron, 'casement', back);
        else {
          L.face(P.timberBlack, f, x - 0.5, x + 0.5, y + 0.9, y + 1.85, back ? -d - 0.03 : 0.03, back);
          for (const e of [-0.25, 0, 0.25]) L.face(P.iron, f, x + e - 0.025, x + e + 0.025, y + 0.9, y + 1.85, back ? -d - 0.05 : 0.05, back);
        }
        L.face(P.brickBuff, f, x - 0.62, x + 0.62, y + (flats ? 1.95 : 1.85), y + (flats ? 2.12 : 2.02), back ? -d - 0.03 : 0.03, back);
      }
    }
  }
  for (const y of [2.55, 5.35]) L.face(tint(wall, -0.08), f, -a, a, y, y + 0.16, 0.03);
  if (!flats) L.face(P.limewash, f, -a + 0.6, a - 0.6, H - 0.62, H - 0.18, 0.035);
}

export const wharfProps: SiteProp[] = [
  surface('paving-wharf-cobbles', 1768, 1848, 0x8a8478, 1.45, 0.025),
  surface('paving-wharf-setts', 1848, 1929, 0x77746c, 3.6, 0.022),
  surface('paving-wharf-cinders', 1929, 1987, 0x5f5d5a, 3.6, 0.02),
  surface('paving-wharf-walk', 1987, undefined, 0xb7a994, 4.1, 0.018),
  prop('wharf-house', 1769, undefined, (L, _at, b, lie) => {
    const f = frame(HOUSE.x, lie(HOUSE.x, HOUSE.z + 4), HOUSE.z, N);
    house(L, f, 'plain', HOUSE.w, HOUSE.d, 0.137);
    for (const s of [-1, 1] as const) sideWall(L, f, 'plain', s, HOUSE.w, HOUSE.d, 0.6);
    // its garden, walled
    const g = frame(HOUSE.x, lie(HOUSE.x, HOUSE.z + 12), HOUSE.z + HOUSE.d, 0);
    const [a, c] = [HOUSE.w / 2, tint(P.brickRed, -0.05)];
    L.box(c, g, -a, -a + 0.24, -0.5, 1.9, 0, 10);
    L.box(c, g, a - 0.24, a, -0.5, 1.9, 0, 10);
    L.box(c, g, -a, a, -0.5, 1.9, 9.76, 10);
    b.collider(HOUSE.w, HOUSE.d, { at: [HOUSE.x, 0, HOUSE.z + HOUSE.d / 2] });
  }, true),
  ...([['wharf-warehouse', 1771, 1986, false], ['wharf-warehouse-flats', 1986, undefined, true]] as const).map(([id, since, until, flats]) =>
    prop(id, since, until, (L, _at, b, lie) => {
      warehouse(L, frame(STORE.x, lie(STORE.x, STORE.z + 3), STORE.z, N), STORE.w, STORE.d, flats);
      b.collider(STORE.w, STORE.d, { at: [STORE.x, 0, STORE.z + STORE.d / 2] });
    }, true)),
  // an open shed for what must lie dry: salt, and corn in sacks
  prop('wharf-shed', 1784, 1931, (L, at) => {
    const f = at(SHED.x, SHED.z, N);
    const [a, d] = [SHED.w / 2, SHED.d];
    L.box(P.weatherboard, f, -a, a, -0.5, 2.9, -d, -d + 0.15);
    for (const x of [-a + 0.15, -a / 3, a / 3, a - 0.15]) L.box(P.oakDark, f, x - 0.13, x + 0.13, -0.4, 2.9, -0.28, -0.02, false);
    roof(L, f, -a, a, 2.9, -d, 0, 1.6, P.tileBrown, P.weatherboard, { over: 0.2 });
    for (const [x, z, w, h] of [[-3, -2.6, 2, 1.1], [-0.4, -2.8, 1.6, 0.7], [2.6, -2.5, 2.2, 1.4]]) L.box(0xcbb98f, f, x - w / 2, x + w / 2, 0, h, z - 0.7, z + 0.7);
    cask(L, f, 0.9, -1.2);
    cask(L, f, 1.7, -1.3);
  }),
  prop('wharf-coal', 1770, 1929, (L, at) => {
    const r = rng(70);
    // bays of old sleepers and planks, a merchant to each
    for (const x of [42, 48, 54, 60]) {
      for (const y of [0, 0.34, 0.68]) L.box(P.oakDark, at(x, 92), -0.1, 0.1, y, y + 0.3, -1.3, 1.5);
      if (x < 60) {
        heap(L, at(x + 3, 92.4), 2.3, 1.15, 1 + r() * 0.8, x === 54 ? 0xa9a294 : 0x2a2a2d, r);
        L.box(P.oakDark, at(x + 3, 93.5), -3, 3, 0, 0.95, -0.06, 0.06);
      }
    }
  }),
  prop('wharf-goods', 1768, 1929, (L, at) => {
    deals(L, at(70.5, 92, 0.04), 4.4, 1.5, 1.7);
    for (const [x, z] of [[24, 91.4], [24.9, 91.8], [24.3, 92.5], [25.7, 91.2], [66, 91.4], [66.4, 92.3]]) cask(L, at(x, z), 0, 0);
    for (const [x, z, h] of [[29, 91.6, 0.9], [30.6, 91.8, 1.4], [33, 92, 0.7]]) L.box(P.limewash, at(x, z), -0.7, 0.7, 0, h, -0.5, 0.5);
  }),
  // ---- the yard over the lane
  {
    id: 'paving-wharf-yard',
    since: YARD.since,
    until: YARD.until,
    build(b, ground) {
      const L = new Layers();
      const top = crown(ground);
      for (let x = YARD.x0; x < YARD.x1 - 1; x += 3.5) for (let z = YARD.z0; z < YARD.z1 - 1; z += 3.233) {
        const q = (u: number, v: number): [number, number, number] => [u, top(u, v) + 0.06, v];
        L.of(tint(0x7d7466, (((x * 3 + z) % 4) - 1.5) * 0.005)).quad(q(x, z + 3.233), q(x + 3.5, z + 3.233), q(x + 3.5, z), q(x, z));
      }
      // and the apron to the lane
      for (let x = YARD.x0; x < YARD.x1 - 1; x += 3.5) L.of(0x7d7466).quad([x, top(x, 102) + 0.06, YARD.z0], [x + 3.5, top(x, 102) + 0.06, YARD.z0], [x + 3.5, top(x, 101) + 0.06, laneZ(x) + 1.9], [x, top(x, 101) + 0.06, laneZ(x) + 1.9]);
      L.add(b, true);
    },
  },
  prop('wharf-yard-wall', YARD.since, YARD.until, (L, at) => {
    const c = tint(P.brickRed, -0.04);
    const run = (x0: number, x1: number, z: number) => L.box(c, at((x0 + x1) / 2, z), -(x1 - x0) / 2, (x1 - x0) / 2, -0.6, 2.2, -0.13, 0.13);
    run(YARD.x0, 50, YARD.z0 + 0.2);
    run(55.5, YARD.x1, YARD.z0 + 0.2);
    run(YARD.x0, YARD.x1, YARD.z1 - 0.2);
    for (const x of [YARD.x0 + 0.13, YARD.x1 - 0.13]) L.box(c, at(x, (YARD.z0 + YARD.z1) / 2), -0.13, 0.13, -0.6, 2.2, -(YARD.z1 - YARD.z0) / 2, (YARD.z1 - YARD.z0) / 2);
    for (const x of [50, 55.5]) {
      L.box(c, at(x, YARD.z0 + 0.2), -0.3, 0.3, -0.5, 2.7, -0.3, 0.3);
      L.box(P.limestone, at(x, YARD.z0 + 0.2), -0.38, 0.38, 2.7, 2.9, -0.38, 0.38);
    }
  }),
  prop('wharf-yard-buildings', 1788, YARD.until, (L, at, b) => {
    // a second warehouse, and the stable with its hayloft
    const f = at(44.5, 107, N);
    warehouse(L, f, 10, 7, false);
    b.collider(10, 7, { at: [44.5, 0, 110.5] });
    const s = at(70, 113, W);
    const [a, d] = [5.5, 4.6];
    L.box(P.brickBuff, s, -a, a, -0.6, 3.9, -d + 2, 2);
    roof(L, s, -a, a, 3.9, -d + 2, 2, 1.7, P.tileRed, P.brickBuff, { over: 0.2 });
    for (const x of [-4, -1.4, 1.4, 4]) {
      L.face(P.doorGreen, s, x - 0.6, x + 0.6, 0, 1.25, 2.04);
      L.face(P.timberBlack, s, x - 0.6, x + 0.6, 1.3, 2.25, 2.03);
    }
    L.face(P.oakDark, s, -0.7, 0.7, 2.6, 3.8, 2.05);
    b.collider(4.6, 11, { at: [70 + 0.3, 0, 113] });
  }, true),
  prop('wharf-timber', 1770, YARD.until, (L, at) => {
    const r = rng(7);
    for (const [x, z] of [[57, 112], [57, 115.4], [57, 118.8], [63, 112.2], [63, 117]]) deals(L, at(x, z, (r() - 0.5) * 0.06), 5, 1.9, 1.3 + r() * 1.7);
    // trunks waiting for the saw
    for (const [i, x] of [41, 42.1, 43.1, 44.2, 45.3].entries()) L.box(0x8a6b4a, at(x, 119.3, 0.05), -0.42, 0.42, 0, 0.8, -2.8 + (i % 2) * 0.3, 2.8);
    for (const x of [41.6, 42.7]) L.box(0x947450, at(x, 119.3, 0.05), -0.42, 0.42, 0.8, 1.55, -2.7, 2.7);
    heap(L, at(50.5, 117.8), 2.6, 2.2, 1.9, 0x2a2a2d, r);
  }),
  // ---- after the trade had gone
  prop('cars-wharf', 1960, 1987, (L, at) => {
    const r = rng(60);
    for (let x = 22; x < 74; x += 5.3) if (r() < 0.72) lowCar(L, at(x, 92.2, E + (r() < 0.5 ? Math.PI : 0)), [P.cladRed, 0x7fa3b8, P.cream, 0x5d7a52, 0xd9d4c6][Math.floor(r() * 5)], 'sixties');
  }),
  prop('wharf-walk', 1987, undefined, (L, at, _b, lie) => {
    for (let x = 20; x < 86; x += 11) {
      const f = at(x, 92.6, N);
      for (const u of [-0.75, 0.75]) L.box(P.castIron, f, u - 0.04, u + 0.04, 0, 0.45, -0.25, 0.22);
      L.box(P.oak, f, -0.9, 0.9, 0.43, 0.49, -0.24, 0.24);
      L.box(P.oak, f, -0.9, 0.9, 0.62, 0.92, -0.29, -0.24);
    }
    // a rail at the edge of the water
    const edge: P2[] = [[17, 88.3], [103, 89.2]];
    for (let i = 0; i <= 43; i++) {
      const t = i / 43;
      const [x, z] = [edge[0][0] + (edge[1][0] - edge[0][0]) * t, edge[0][1] + (edge[1][1] - edge[0][1]) * t];
      L.box(0x3a3d40, frame(x, lie(x, z), z), -0.04, 0.04, 0, 1.05, -0.04, 0.04);
    }
    const m = at(60, 88.75, -0.0105);
    for (const y of [0.45, 0.95]) L.box(0x3a3d40, m, -43, 43, y, y + 0.05, -0.02, 0.02);
  }),
];
