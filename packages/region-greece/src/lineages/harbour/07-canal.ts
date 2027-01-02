import { P, mix, tint, type BuildingDef, type Vec3 } from '@ah/kit';
import { BED, Mesh, Q, SHADE, WATER, boxes, discWheels, hull, onWall, people, type Bx, type Pt } from './shared';

/** Half the width at the water. */
const HW = 7;
/** Height of the ground along the cut: a ridge, sliced through. */
const RIDGE: Pt[] = [[-20, 0], [-18.6, 6], [-14, 15.5], [-8, 21.4], [-3, 22.8], [3, 22.8], [8, 21.4], [14, 15.5], [18.6, 6], [20, 0]];
const TOP = 22.8;
const height = (z: number) => {
  for (let i = 0; i + 1 < RIDGE.length; i++) {
    const [a, c] = [RIDGE[i], RIDGE[i + 1]];
    if (z <= c[0]) return a[1] + ((c[1] - a[1]) * (z - a[0])) / (c[0] - a[0]);
  }
  return 0;
};
/** The rock face leans back one in ten. */
const face = (y: number) => HW + (y - WATER) * 0.1;
const DECK = TOP + 0.35;

/** One lattice girder from x0 to x1, its foot at y. */
function lattice(b: Parameters<BuildingDef['build']>[0], x0: number, x1: number, y: number, z: number, h: number, color: number): void {
  const n = Math.round((x1 - x0) / 1.9), s = (x1 - x0) / n;
  boxes(b, [[(x0 + x1) / 2, y, z, x1 - x0, 0.26, 0.34], [(x0 + x1) / 2, y + h - 0.26, z, x1 - x0, 0.26, 0.34], ...Array.from({ length: n + 1 }, (_, i): Bx => [x0 + i * s, y, z, 0.16, h, 0.2])], color, true);
  const m = new Mesh(), w = 0.09;
  for (let i = 0; i < n; i++) for (const up of [0, 1]) {
    const a = x0 + i * s, c = a + s, y0 = y + (up ? 0.2 : h - 0.2), y1 = y + (up ? h - 0.2 : 0.2), zz = z + (up ? 0.05 : -0.05);
    m.quad([a - w, y0, zz], [a + w, y0, zz], [c + w, y1, zz], [c - w, y1, zz]);
  }
  m.add(b, tint(color, 0.05));
}

export const canal: BuildingDef = {
  id: 'canal',
  name: 'The Corinth Canal',
  style: 'Nineteenth-century engineering',
  date: '1882 to 1893',
  summary:
    'A straight cut through the isthmus joins the two gulfs at sea level, without locks, and spares ships the voyage round the Peloponnese. ' +
    'Nero began one in AD 67, and the work stopped at about the time of his fall in 68. Work started again in 1882 to the plans of Béla Gerster, for a company formed by István Türr. It ran out of money, and a Greek company finished the canal in 1893. ' +
    'It is 6.3 km long and only 24.6 m wide at the water, too narrow for many ships, and its walls slip. ' +
    'German parachute troops took the canal bridge on 26 April 1941, and it blew up in the fighting. Italian and German garrisons held the town until October 1944, when the retreating Germans blew in the sides of the canal and blocked it with wreckage.',
  materials: ['limestone and marl, cut through', 'masonry banks', 'iron lattice'],
  modelledOn:
    'The Corinth Canal at its deepest part, much reduced: the model is 40 m long, 14 m wide at the water and 24 m high, where the real walls rise to about 79 m. The proportions of the slot are kept. The first bridge and its replacements are simplified, since no drawing of them was found',
  lookFor: [
    { label: 'Walls of rock', note: 'The sides stand nearly upright, which saved digging. Water and the wash of ships loosen them, and falls have closed the canal many times. Slides in 2021 led to repairs that have shut it for months at a time since.', at: [8.7, 14, 8.6] },
    { label: 'Beds and faults', note: 'The cut shows the layers of an old sea floor. Where the bands step up or down, the ground has slipped along a fault.', at: [-8.5, 12.5, 10] },
    { label: 'Bridge', note: 'Road and railway crossed together on one steel bridge until 1941. The bridges of today hang about 45 m above the water.', at: [9.9, 23.6, 2.6] },
    { label: 'Masonry banks', note: 'Stone facing at the water’s edge protects the foot of the rock from the waves of passing ships.', at: [7, 0.2, 16] },
    { label: 'Small ship', note: 'Larger ships are towed through by a tug, with little room to spare on either side.', at: [0, 1.6, 9] },
  ],
  influences: ['suez-panama'],
  revisions: [
    { year: 1944, note: 'October 1944: the bridges put up after the fighting of 1941 are down, the sides have been blown in, and railway wagons lie in the cut. One count gives 130 wagons and six locomotives thrown in; the model shows three wagons.' },
    { year: 1948, note: 'Cleared by engineers of the United States Army from late 1947, the canal takes small ships again from July 1948 and all traffic from that autumn. New bridges replace the lost ones. A pale scar marks the fall.' },
  ],
  build(b) {
    const fallen = b.since(1944), clear = b.since(1948), blocked = fallen && !clear;
    b.sym((s) => b.collider(22, 40, { at: [s * 18.6, 0, 0] }));
    b.dig([[-HW, -20], [HW, -20], [HW, 20], [-HW, 20]], -BED, { slope: 0.3, color: mix(P.sand, P.water, 0.35), open: [0, 1, 2, 3] });
    new Mesh().quad([-HW, WATER + 0.05, 20], [HW, WATER + 0.05, 20], [HW, WATER + 0.05, -20], [-HW, WATER + 0.05, -20]).add(b, 0x5f9bb0, { mat: 'glass' });

    // ---- the two walls, in bands of rock that step at the faults
    const rock = [mix(P.limestone, P.sand, 0.45), tint(mix(P.limestone, P.porosStone, 0.6), -0.03), mix(P.limestone, P.white, 0.25), mix(P.porosStone, P.rendzinaSoil, 0.35)];
    const beds = [-3, 0.6, 2.9, 4.1, 6.8, 8.2, 11.1, 12.3, 14.9, 16.1, 18.6, 20.2, 24];
    const cols = [-20, -18.6, -16.2, -14, -11.4, -8, -5.4, -3, 0, 3, 5.6, 8, 10.8, 14, 16.4, 18.6, 20];
    for (const s of [-1, 1]) {
      const m = rock.map(() => new Mesh());
      const wob = (y: number, k: number) => Math.sin(y * 0.8 + k * 2.1 + s) * 0.16 + Math.sin(k * 1.3 - s) * 0.14;
      const p = (y: number, k: number): Vec3 => {
        const z = cols[k], h = Math.max(height(z), -0.02), yy = Math.min(y, h);
        return [s * (face(yy) + (yy > 0.3 ? wob(yy, k) : 0)), yy, z];
      };
      // three faults cross the slice, not at the same places on either side
      const step = (k: number) => (k < (s > 0 ? 4 : 6) ? 0 : k < (s > 0 ? 9 : 10) ? 1.3 : k < 13 ? -0.7 : 0.5);
      for (let k = 0; k + 1 < cols.length; k++) for (let j = 0; j + 1 < beds.length; j++) {
        const d = step(k), y0 = j === 0 ? -3 : beds[j] + d, y1 = j + 2 === beds.length ? 30 : beds[j + 1] + d;
        if (y0 >= Math.max(height(cols[k]), height(cols[k + 1]))) continue;
        m[j % 4].quad(p(y0, k), p(y0, k + 1), p(y1, k + 1), p(y1, k));
      }
      b.solid(() => m.forEach((q, i) => q.add(b, rock[i])));
      // the hillside behind, falling to the ground on the far side
      const g = [new Mesh(), new Mesh()];
      const out = (t: number, k: number): Vec3 => {
        const z = cols[k], h = Math.max(height(z), 0), x0 = face(h) + (h > 0.3 ? wob(h, k) : 0);
        const prof: Pt[] = [[0, 1], [0.3, 0.985], [0.55, 0.66], [0.8, 0.27], [1, 0]];
        const [u, v] = prof[t], x1 = 29.6 - 3.4 * Math.abs(z / 20) ** 2 + Math.sin(k * 1.9 + s) * 0.35;
        return [s * (x0 + (x1 - x0) * u), h * v + (t === 2 || t === 3 ? Math.sin(k * 2.3 + t * 2) * 0.35 * Math.min(1, h / 8) : 0), z];
      };
      for (let k = 0; k + 1 < cols.length; k++) for (let t = 0; t < 4; t++) g[(k + t) % 2].quad(out(t, k), out(t, k + 1), out(t + 1, k + 1), out(t + 1, k));
      const scrub = mix(mix(P.bathaScrub, P.oliveLeaf, 0.45), P.rendzinaSoil, 0.2);
      b.solid(() => {
        g[0].add(b, scrub);
        g[1].add(b, tint(scrub, 0.035));
      });
      for (const [x, z, h] of [[14.6, 8, 0.9], [18.5, 3, 1.1], [21.5, -4, 1], [17.8, -9, 0.9], [24.4, 6, 1], [22, 11, 0.8], [13.2, -5.4, 0.8], [26, -1, 1], [16, 13, 0.8], [19.6, -13, 0.9], [15.4, -1.5, 1.1], [24, -8, 0.9], [27, 4, 0.8], [20, 7.4, 1]] as const) {
        const zz = z * s, H = Math.max(height(zz), 0), x0 = face(H), u = (x - x0) / (29.6 - 3.4 * (zz / 20) ** 2 - x0);
        const v = u < 0.3 ? 1 - u * 0.05 : u < 0.55 ? 0.985 - (u - 0.3) * 1.3 : u < 0.8 ? 0.66 - (u - 0.55) * 1.56 : 0.27 - (u - 0.8) * 1.35;
        b.tree(h * 1.3, { at: [s * x, Math.max(0, H * v - 0.4), zz], kind: 'bush', color: P.oliveLeaf });
      }
      // facing at the water's edge, with a ledge to walk on
      b.solid(() => b.box(0.55, 1.75, 40, tint(P.limestone, -0.02), { at: [s * (HW + 0.02), WATER - 0.2, 0], ...Q }));
      const j = new Mesh();
      for (let i = 0; i < 16; i++) j.quad([s * (HW - 0.27), WATER, -18.8 + i * 2.5], [s * (HW - 0.27), WATER, -18.72 + i * 2.5], [s * (HW - 0.27), 0.5, -18.72 + i * 2.5], [s * (HW - 0.27), 0.5, -18.8 + i * 2.5]);
      b.solid(() => j.add(b, tint(P.limestone, -0.16)));
    }

    // ---- the bridge and its abutments, and the road that leads to it
    const X = 11.4;
    b.sym((s) => {
      b.solid(() => b.box(3.4, 2.4, 6.4, tint(P.limestone, -0.05), { at: [s * 11.5, TOP - 2.05, 0], ...Q }));
      const r = new Mesh();
      r.quad([s * 13, DECK, 2.4], [s * 13, DECK, -2.4], [s * 16.4, TOP + 0.02, -2.4], [s * 16.4, TOP + 0.02, 2.4]);
      r.quad([s * 13, DECK, 2.4], [s * 16.4, TOP + 0.02, 2.4], [s * 16.4, TOP - 1.4, 2.4], [s * 13, TOP - 1.4, 2.4]).quad([s * 13, DECK, -2.4], [s * 16.4, TOP + 0.02, -2.4], [s * 16.4, TOP - 1.4, -2.4], [s * 13, TOP - 1.4, -2.4]);
      b.solid(() => r.add(b, tint(P.gravel, 0.04)));
    });
    const iron = tint(P.castIron, 0.1);
    if (!fallen) {
      for (const z of [-2.5, 2.5]) lattice(b, -X, X, DECK - 0.15, z, 2.3, iron);
      b.box(X * 2, 0.16, 4.8, P.oakSilver, { at: [0, DECK - 0.02, 0], ...Q });
      boxes(b, Array.from({ length: 9 }, (_, i): Bx => [-10 + i * 2.5, DECK - 0.42, 0, 0.24, 0.4, 5.2]), iron, true);
      boxes(b, [[0, DECK + 0.14, 0.3, X * 2, 0.1, 0.09], [0, DECK + 0.14, 1.74, X * 2, 0.1, 0.09]], P.steel);
      b.deck(X * 2, 4.8, DECK + 0.14, { at: [0, 0, 0] });
      people(b, [[-3.2, DECK + 0.14, -1.2, P.black], [-2.4, DECK + 0.14, -1.4, 0x55708a], [5.4, DECK + 0.14, -1.2, P.white]]);
    } else if (blocked) {
      // the span has broken in the middle; its halves hang down from either side
      for (const [s, a, l] of [[-1, 1.25, 12], [1, 1.2, 10.5]]) b.group({ at: [s * 10.2, TOP - 0.2, 0], rot: [0, 0, s * a] }, () => {
        const [x0, x1] = s < 0 ? [0, l] : [-l, 0];
        for (const z of [-2.5, 2.5]) lattice(b, x0, x1, 0, z, 2.3, tint(iron, -0.03));
        boxes(b, Array.from({ length: 6 }, (_, i): Bx => [s < 0 ? 0.4 + i * 1.9 : -0.4 - i * 1.9, 0.02, 0, 0.8 + (i % 2) * 0.7, 0.14, 4.7]), P.oakSilver, true);
      });
    } else {
      // plain steel girders with a road on top
      const steel = mix(P.steel, P.white, 0.15);
      for (const z of [-2, 2]) {
        b.box(X * 2, 1.7, 0.3, steel, { at: [0, DECK - 1.75, z], ...Q });
        boxes(b, Array.from({ length: 13 }, (_, i): Bx => [-10.2 + i * 1.7, DECK - 1.7, z, 0.12, 1.6, 0.5]), tint(steel, -0.05));
      }
      b.box(X * 2, 0.24, 5.4, P.concrete, { at: [0, DECK - 0.1, 0], ...Q });
      for (const z of [-2.6, 2.6]) boxes(b, [[0, DECK + 1.05, z, X * 2, 0.07, 0.07], [0, DECK + 0.6, z, X * 2, 0.05, 0.05], ...Array.from({ length: 13 }, (_, i): Bx => [-10.8 + i * 1.8, DECK + 0.1, z, 0.08, 1, 0.08])], steel, true);
      b.deck(X * 2, 5.2, DECK + 0.14, { at: [0, 0, 0] });
      people(b, [[2.2, DECK + 0.14, 1.9, 0x55708a], [3, DECK + 0.14, 2, P.white]]);
    }

    // ---- what is in the water
    b.loose(() => {
      if (!blocked) b.group({ at: [0, WATER, clear ? 6 : 8.5] }, () => {
        // a small steamer, or after the war a motor coaster
        const side = clear ? 0x3d5566 : 0x2b2c2e;
        hull(b, [[-7.4, 0.9, 2.1, 0.4], [-6.6, 1.6, 1.9, -0.5], [-3, 1.95, 1.6, -0.9], [2, 1.95, 1.6, -0.95], [5.4, 1.2, 2, -0.8], [7.5, 0.06, 2.6, -0.3]], side, clear ? P.white : mix(side, P.white, 0.1), P.pine, { sink: 0.55, flat: 0.75, band: 0.85 });
        boxes(b, [[0, 1, -3.8, 2.3, 2, 3], ...(clear ? [[0, 3, -4.1, 1.7, 1.3, 1.8] as Bx] : [])], P.cream);
        b.box(2.7, 0.1, 3.4, clear ? P.white : P.pine, { at: [0, 3, -3.8], ...Q });
        onWall(b, [[-0.7, 0, 0.5, 0.5], [0, 0, 0.5, 0.5], [0.7, 0, 0.5, 0.5]], P.windowDark, [0, 2.1, -2.3]);
        b.cyl(0.34, clear ? 1.4 : 2.9, clear ? P.frescoRed : 0x2b2c2e, { at: [0, clear ? 4.2 : 3.05, -4.4], segs: 9, ...Q });
        b.cyl(0.1, 5.4, P.pine, { at: [0, 1, 2.4], rTop: 0.06, segs: 6, ...Q });
        b.box(1.7, 0.45, 2.2, P.oakSilver, { at: [0, 1, 0.4], ...Q });
        people(b, [[0.5, 1.4, 4, 0x34405a]]);
      });
    });

    if (fallen) {
      // the bite out of the left-hand wall, and what fell from it
      const scar = new Mesh(), pale = mix(P.limestone, P.white, 0.35);
      const at = (y: number, z: number): Vec3 => [0.42 - face(y), y, z];
      const L: [number, number, number][] = [[0.6, 7, 17.4], [6, 7.6, 16.8], [11, 8.6, 15.4], [15.4, 9.8, 13.2]];
      for (let i = 0; i + 1 < L.length; i++) {
        const [a, c] = [L[i], L[i + 1]], ma = (a[1] + a[2]) / 2 + 0.6, mc = (c[1] + c[2]) / 2 - 0.5;
        scar.quad(at(a[0], ma), at(a[0], a[1]), at(c[0], c[1]), at(c[0], mc)).quad(at(a[0], a[2]), at(a[0], ma), at(c[0], mc), at(c[0], c[2]));
      }
      b.solid(() => scar.add(b, pale));
    }
    if (blocked) {
      const heap = (cx: number, cz: number, r: number, h: number, c: number, seed: number) => {
        const m = new Mesh(), n = 11, R = (k: number, f: number) => r * f * (1 + 0.14 * Math.sin(k * 2.2 + seed));
        const p = (k: number, f: number, y: number): Vec3 => {
          const a = ((k % n) / n) * Math.PI * 2, q = R(k % n, f);
          return [Math.max(0.1 - face(y), Math.min(face(y) - 0.1, cx + Math.cos(a) * q)), y, cz + Math.sin(a) * q];
        };
        for (let k = 0; k < n; k++) m.quad(p(k, 1, BED), p(k + 1, 1, BED), p(k + 1, 0.58, h * 0.42), p(k, 0.58, h * 0.42)).quad(p(k, 0.58, h * 0.42), p(k + 1, 0.58, h * 0.42), p(k + 1, 0.2, h * 0.86), p(k, 0.2, h * 0.86)).tri(p(k, 0.2, h * 0.86), p(k + 1, 0.2, h * 0.86), [cx, h, cz]);
        b.solid(() => m.add(b, c));
      };
      heap(-5.2, 11.2, 7.6, 7.2, mix(rock[2], rock[0], 0.5), 1);
      heap(4.6, -7.6, 8, 5.4, rock[0], 3);
      const stones = new Mesh();
      for (let i = 0; i < 22; i++) {
        const x = b.range(-5.5, 5), z = b.range(4, 17), r = b.range(0.35, 0.9);
        stones.turn([[r, -0.5 * r], [r * 0.9, r * 0.5], [r * 0.3, r]], 5, x, z, WATER + b.range(0, 0.5));
      }
      b.solid(() => stones.add(b, tint(rock[2], -0.06)));
      // goods wagons, tipped in
      b.loose(() => {
        for (const [x, y, z, rx, ry, rz] of [[2.8, -1.1, 6.8, 0.25, -0.5, -0.35], [3.2, -0.6, 13.4, -0.4, -1.2, -0.2], [-2, 1, 1.6, 0.1, -0.2, -1.25]]) b.group({ at: [x, y, z], rot: [rx, ry, rz] }, () => {
          const c = tint(P.brickRed, -0.12);
          b.box(2.2, 2, 5.2, c, { at: [0, 0.75, 0], ...Q });
          b.box(2.3, 0.2, 5.6, P.iron, { at: [0, 0.55, 0], ...Q });
          boxes(b, [-1.12, 1.12].flatMap((u): Bx[] => [[u, 0.85, 0, 0.08, 1.8, 1.4], [u, 0.78, 2.3, 0.08, 1.95, 0.12], [u, 0.78, -2.3, 0.08, 1.95, 0.12]]), tint(c, 0.07));
          discWheels(b, [[-0.6, 0.4, 1.7], [0.6, 0.4, 1.7], [-0.6, 0.4, -1.7], [0.6, 0.4, -1.7]], 0.42, 'x', SHADE, 0.12, 9);
        });
      });
    }
  },
};
