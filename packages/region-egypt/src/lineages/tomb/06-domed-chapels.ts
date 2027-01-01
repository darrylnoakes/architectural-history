import { P, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Bag, archBand, archFlat, block, boxes, oilLamp, roundGrave, turned, type Bx, type V } from './shared';

const TAU = Math.PI * 2;

interface Chapel { w: number; h: number; rise: number; color: number; arches: number; cols: boolean; cornice?: boolean; apse?: boolean; open?: boolean }

/** A square mud-brick chapel with a dome on pendentives, its door in +z. With `open`, a quarter of the dome is off and the inside is drawn. */
function chapel(b: Builder, x: number, z: number, o: Chapel): void {
  const { w, h, color } = o, a = w / 2, R = a - 0.45, seg = o.w > 5 ? 20 : 14, rows = o.w > 5 ? 6 : 4;
  b.group({ at: [x, 0, z] }, () => {
    const T = new Bag(), D = new Bag(), N = new Bag(), Dk = new Bag(), C = new Bag(), Gd = new Bag();
    // walls, a parapet a little above the roof, and the roof with a round hole under the dome
    for (let i = 0; i < 4; i++) {
      const f = turned((i * Math.PI) / 2, 0, 0);
      T.flat(-a, a, 0, h + 0.3, a, f);
      T.quad(f(-a, h + 0.3, a), f(a, h + 0.3, a), f(a - 0.3, h + 0.3, a - 0.3), f(-a + 0.3, h + 0.3, a - 0.3));
      T.quad(f(a - 0.3, h, a - 0.3), f(-a + 0.3, h, a - 0.3), f(-a + 0.3, h + 0.3, a - 0.3), f(a - 0.3, h + 0.3, a - 0.3));
      if (o.cornice) {
        // a hollow cornice, still made in the old way
        const p: [number, number][] = [[0, h - 0.32], [0.05, h - 0.12], [0.2, h + 0.12], [0.24, h + 0.3]];
        for (let k = 0; k < 3; k++) C.quad(f(-a - p[k][0], p[k][1], a + p[k][0]), f(a + p[k][0], p[k][1], a + p[k][0]), f(a + p[k + 1][0], p[k + 1][1], a + p[k + 1][0]), f(-a - p[k + 1][0], p[k + 1][1], a + p[k + 1][0]));
        C.quad(f(-a - 0.24, h + 0.3, a + 0.24), f(a + 0.24, h + 0.3, a + 0.24), f(a, h + 0.3, a), f(-a, h + 0.3, a));
      }
    }
    const e = a - 0.3, sq = (i: number): V => { const t = ((i + 0.5) / seg) * TAU, s = Math.sin(t), c = Math.cos(t), m = e / Math.max(Math.abs(s), Math.abs(c)); return [s * m, h, c * m]; };
    const ring = (i: number, r: number, y: number): V => { const t = ((i + 0.5) / seg) * TAU; return [Math.sin(t) * r, y, Math.cos(t) * r]; };
    for (let i = 0; i < seg; i++) T.quad(sq(i), sq(i + 1), ring(i + 1, R, h), ring(i, R, h));
    // the dome, steep below and round on top
    const prof = (r: number, H: number) => Array.from({ length: rows + 1 }, (_, k) => { const c = Math.cos((k / rows) * (Math.PI / 2)); return [c * r, h + H * (1 - Math.pow(c, 2.1))] as [number, number]; });
    const O = prof(R, o.rise), I = prof(R - 0.28, o.rise - 0.24);
    const gone = (i: number) => !!o.open && i < seg / 4; // from +z round to +x
    for (let i = 0; i < seg; i++) {
      if (gone(i)) continue;
      for (let k = 0; k < rows; k++) {
        D.quad(ring(i, ...O[k]), ring(i + 1, ...O[k]), ring(i + 1, ...O[k + 1]), ring(i, ...O[k + 1]));
        if (o.open) N.quad(ring(i + 1, ...I[k]), ring(i, ...I[k]), ring(i, ...I[k + 1]), ring(i + 1, ...I[k + 1]));
      }
    }
    if (o.open) {
      const p0 = Math.ceil(seg / 4);
      for (let k = 0; k < rows; k++) {
        T.quad(ring(p0, ...I[k]), ring(p0, ...O[k]), ring(p0, ...O[k + 1]), ring(p0, ...I[k + 1]));
        T.quad(ring(0, ...O[k]), ring(0, ...I[k]), ring(0, ...I[k + 1]), ring(0, ...O[k + 1]));
      }
      // inside: walls with their arches, pendentives, painted bands in the dome
      const q = R - 0.05, lo = h - q * 0.62;
      const Wi = new Bag(), Pn = new Bag(), Pa = new Bag(), Pb = new Bag();
      for (let i = 0; i < 4; i++) {
        const f = turned((i * Math.PI) / 2);
        // the wall on this side, facing in, with a round arch under the dome
        Wi.flat(-q, q, 0, lo, 0, (u, y, v) => f(-u, y, q - v));
        const m = 8, pt = (k: number): [number, number] => { const t = (k / m) * Math.PI; return [Math.cos(t) * q, lo + Math.sin(t) * (h - lo) * 0.98]; };
        for (let k = 0; k < m; k++) Wi.tri(f(0, lo, q), f(pt(k + 1)[0], pt(k + 1)[1], q), f(pt(k)[0], pt(k)[1], q));
        // the pendentive to the right: from the corner up to the ring of the dome
        const r2 = R - 0.28, ang = (k: number) => (k / 6) * (Math.PI / 2);
        for (let k = 0; k < 6; k++) {
          const A = f(Math.sin(ang(k)) * r2, h, Math.cos(ang(k)) * r2), B = f(Math.sin(ang(k + 1)) * r2, h, Math.cos(ang(k + 1)) * r2);
          const side = (n: number): V => (n <= 3 ? f(q * (n / 3), lo + Math.sqrt(Math.max(0, 1 - (n / 3) ** 2)) * (h - lo) * 0.98, q) : f(q, lo + Math.sqrt(Math.max(0, 1 - ((6 - n) / 3) ** 2)) * (h - lo) * 0.98, q * ((6 - n) / 3)));
          Pn.quad(side(k + 1), side(k), A, B);
        }
        Pa.flat(-q, q, lo - 0.5, lo - 0.36, 0.02, (u, y, v) => f(-u, y, q - v));
        Pa.flat(-q, q, 0.9, 1.0, 0.02, (u, y, v) => f(-u, y, q - v));
      }
      const band = (B: Bag, k: number, u0: number, u1: number) => {
        const mix = (u: number): [number, number] => [I[k][0] + (I[k + 1][0] - I[k][0]) * u - 0.03, I[k][1] + (I[k + 1][1] - I[k][1]) * u];
        for (let i = 0; i < seg; i++) if (!gone(i)) B.quad(ring(i + 1, ...mix(u0)), ring(i, ...mix(u0)), ring(i, ...mix(u1)), ring(i + 1, ...mix(u1)));
      };
      band(Pa, 0, 0.75, 0.95); band(Pb, 1, 0.6, 0.98); band(Pa, 3, 0.2, 0.4);
      Wi.put(b, P.limewashNile); Pn.put(b, tint(P.limewashNile, -0.05));
      Pa.put(b, P.reliefRed); Pb.put(b, P.reliefGreen);
      N.put(b, tint(P.limewashNile, -0.03));
      const back = turned(Math.PI), inn = (u: number, y: number, v: number): V => back(-u, y, q - v);
      const Ap = new Bag();
      archFlat(Ap, inn, 0, 0.9, 1.5, 1.9, 0.04);
      Ap.put(b, tint(P.reliefYellow, 0.05));
      archBand(Pa, inn, 0, 0.9, 1.5, 1.9, 0.12, 0.06, false);
      b.box(q * 2, 0.06, q * 2, tint(P.mudPlasterNile, -0.03));
      boxes(b, [[0, 0.06, -q + 0.35, 1.6, 0.75, 0.6]], P.mudPlasterNile);
    }

    // ---- outside: half-columns, blind arches, the door and its two little triangular niches for incense or a lamp
    for (let i = 0; i < 4; i++) {
      const f = turned((i * Math.PI) / 2), fw = (u: number, y: number, v: number): V => f(u, y, a + v);
      if (i === 2 && o.apse) continue;
      const n = o.arches, p = w / n, aw = p * 0.62, base = 0.55, ah = h * 0.72;
      for (let k = 0; k < n; k++) {
        const u = -a + (k + 0.5) * p, door = i === 0 && k === (n - 1) / 2;
        if (door) {
          archFlat(Dk, fw, u, 0, 1.0, 2.05, 0.02);
          archBand(T, fw, u, 0, 1.0, 2.05, 0.17, 0.12);
        } else archFlat(Gd, fw, u, base, aw, ah - base, 0.015);
        archBand(T, fw, u, door ? h * 0.62 : base, aw, door ? ah - h * 0.62 : ah - base, 0.16, 0.1, false);
        if (i === 0 && !door && Math.abs(k - (n - 1) / 2) === 1) Dk.tri(fw(u - 0.17, 1.45, 0.03), fw(u + 0.17, 1.45, 0.03), fw(u, 1.82, 0.03));
      }
      if (o.cols) for (let k = 0; k <= n; k++) {
        const u = Math.max(-a + 0.16, Math.min(a - 0.16, -a + k * p)), r = 0.17, y0 = 0.35, y1 = h * 0.72 - aw * 0.3;
        for (let m = 0; m < 4; m++) {
          const c = (j: number, y: number, rr: number): V => fw(u - Math.cos((j / 4) * Math.PI) * rr, y, Math.sin((j / 4) * Math.PI) * rr);
          T.quad(c(m, y0, r), c(m + 1, y0, r), c(m + 1, y1, r * 0.9), c(m, y1, r * 0.9));
        }
        T.box([u, 0, a + 0.1, 0.42, y0, 0.24], f);
        T.box([u, y1, a + 0.1, 0.44, 0.2, 0.26], f);
      }
    }
    if (o.apse) b.lathe([[a * 0.62, 0], [a * 0.62, h * 0.72], [a * 0.42, h * 0.92], [0.01, h * 0.98]], color, { at: [0, 0, -a + 0.05], start: Math.PI / 2, sweep: Math.PI, segs: 8 });
    T.put(b, color); D.put(b, tint(color, 0.02)); C.put(b, tint(color, 0.03));
    Dk.put(b, tint(P.mudBrickEgypt, -0.4), { glow: false });
    Gd.put(b, tint(color, -0.07));
  });
}

export const domedChapels: BuildingDef = {
  id: 'domed-chapels',
  name: 'Christian tomb chapels',
  style: 'Late antique, mud brick',
  date: 'c. 420 to 700',
  summary:
    'By now most people here were Christians, and the dead were wrapped in linen and buried facing east without mummy cases or furniture. Families who could afford it built a chapel over the grave, where the living met to pray and eat together on days of remembrance. ' +
    'A dome on a square room needs no timber, which the desert edge does not have, and mud brick can do it with great skill: curved triangles in the corners carry the round on the square. ' +
    'The outside copies a town building in stone, with half-columns and arches modelled in mud and whitened.',
  materials: ['mud brick', 'mud plaster and limewash', 'painted plaster inside', 'palm-wood doors'],
  modelledOn:
    'The cemetery of Bagawat at Kharga Oasis, some 200 km to the west in the desert, where 263 mud-brick chapels of about the fourth to the seventh century remain, some of them in ruins. In the valley such cemeteries are mostly ruined or lost, so the oasis is the evidence for this town. The coloured bands inside stand for painted Bible scenes there, which are not copied.',
  lookFor: [
    { label: 'Dome on pendentives', note: 'Curved triangles of brick fill the corners and turn the square into a circle. The dome is laid in rings without a wooden frame.', at: [-7.3, 5.3, 3.85] },
    { label: 'Half-columns and blind arches', note: 'A church front in relief, made of mud: columns that carry nothing and arches that open on nothing.', at: [-10.75, 2.1, 5.55] },
    { label: 'Triangular niches', note: 'Small three-cornered recesses beside the door probably held incense or a lamp.', at: [-5.4, 1.65, 5.35] },
    { label: 'Hollow cornice', note: 'The curved top edge of the old temples, five centuries after the last great ones were begun. Some chapels at Bagawat still have it.', at: [-4.1, 4.05, 1.0] },
    { label: 'Apse', note: 'A half-round niche built out to the east, as in a church, marks the direction of prayer.', at: [4.4, 2.3, -3.6] },
  ],
  build(b) {
    const mud = P.mudPlasterNile;
    chapel(b, -7.6, 2.0, { w: 6.6, h: 3.9, rise: 2.5, color: P.limewashNile, arches: 3, cols: true, cornice: true, open: b.cutaway });
    chapel(b, 4.4, 0.4, { w: 5.0, h: 3.2, rise: 1.9, color: tint(mud, 0.05), arches: 3, cols: false, apse: true });
    chapel(b, 11.6, 6.4, { w: 3.8, h: 2.6, rise: 1.45, color: mud, arches: 1, cols: true });
    // a lower room joined to the large chapel, with a vault
    b.brickVault(3.0, 4.6, 1.1, tint(mud, 0.02), { at: [-0.35, 0, 0.1], walls: 2.0, profile: 'round', front: { kind: 'door', w: 0.8, h: 1.75, color: tint(P.mudBrickEgypt, -0.4) } });
    // ---- the shared yard wall behind and at the sides
    const wall = new Bag();
    const runs: [number, number, number, number][] = [[-16, 16, -15.8, -15.3], [-16, -15.5, -15.3, 9.5], [15.5, 16, -15.3, 2.0], [-16, -11.2, 9.5, 10.0]];
    for (const r of runs) block(wall, r, 0, 1.3, [0.04, 0.04, 0.04, 0.04]);
    wall.put(b, tint(P.mudBrickEgypt, 0.05));
    // ---- the graves: low, round-backed, lying east and west
    const G = new Bag(), H = new Bag(), K: Bx[] = [];
    for (let r = 0; r < 3; r++) for (let i = 0; i < 11; i++) {
      const x = -13.6 + i * 2.65 + (r % 2) * 0.5, z = -13.2 + r * 3.3;
      if (b.rand() < 0.2 || (z > -8 && Math.abs(x - 4.4) < 3.2) || x > 14.6) continue;
      const len = b.range(1.5, 2.1);
      roundGrave((r + i) % 3 ? G : H, [x, z], 0.85, len, 0.62, b.range(-0.07, 0.07));
      if ((i + r) % 2) K.push([x, 0, z + len / 2 + 0.16, 0.42, 0.5, 0.22]);
    }
    for (const [x, z] of [[-2.2, 9.0], [0.4, 9.6], [2.8, 8.8], [5.4, 9.4], [-13.6, 13.4], [-10.8, 13.9], [-7.6, 13.2], [8.0, 13.6], [10.8, 14.0], [13.6, 13.2], [5.2, 14.4]]) roundGrave(G, [x, z], 0.9, 1.9, 0.66, (x % 0.13) - 0.05);
    G.put(b, tint(mud, 0.02));
    H.put(b, tint(P.limewashNile, -0.04));
    boxes(b, K, tint(mud, -0.05));
    // a bench for the meal of remembrance, a water jar, lamps at two doors
    boxes(b, [[-4.0, 0, 7.6, 0.55, 0.42, 3.0], [-11.4, 0, 7.4, 0.55, 0.42, 2.6]], mud);
    b.loose(() => b.lathe([[0.12, 0], [0.32, 0.45], [0.27, 0.8], [0.16, 0.9]], P.terracotta, { at: [-3.95, 0, 5.75], segs: 8 }));
    oilLamp(b, [-9.35, 0.36, 5.72], 3.0);
    oilLamp(b, [5.5, 0.02, 3.1], 2.4);

    b.collider(6.8, 6.8, { at: [-7.6, 0, 2.0] });
    b.collider(3.0, 4.6, { at: [-0.35, 0, 0.1] });
    b.collider(5.0, 6.4, { at: [4.4, 0, -0.4] });
    b.collider(3.8, 3.8, { at: [11.6, 0, 6.4] });
    for (const [x0, x1, z0, z1] of runs) b.collider(x1 - x0, z1 - z0, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2] });
  },
};
