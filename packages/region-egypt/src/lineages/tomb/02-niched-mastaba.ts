import { P, tint, type BuildingDef } from '@ah/kit';
import { Bag, Paint, boxes, heap, jar, turned, type Bx, type Rect, type V } from './shared';

/*
 * The block is 54 x 27 m and 5 m high, true size. It is hollow: an outer wall, sixteen stores round five
 * chambers. The roof is left off half of it in the cutaway, and as a ruin (the walls cut down by the ruin
 * material) the whole plan shows. The drifts of sand in the rooms are there only for the ruin.
 */
const L = 54, D = 27, H = 5, BT = 0.03, FOOT = 0.4, HEAD = 0.65, PITCH = 2.7, DEEP = 0.95;

export const nichedMastaba: BuildingDef = {
  id: 'niched-mastaba',
  name: 'Great niched tomb (mastaba)',
  style: 'Early Dynastic niched brick',
  date: 'c. 3050 BC',
  summary:
    'A royal tomb in mud brick, 54 m long, from the first years of a united Egypt. Inside are five rooms in a row for the burial and sixteen stores round them, filled with jars and closed for ever; there is no door. ' +
    'All four sides fold in and out in deep stepped recesses, white with coloured patterns, as if hung with woven mats. The kings’ palaces probably looked like this, and the tomb was a palace for the dead. ' +
    'The recessed wall resembles brick temples of the same age and older in Mesopotamia; how the idea travelled is debated. Its height is not known: 5 m is a guess.',
  materials: ['sun-dried mud brick', 'mud and gypsum plaster', 'mineral paints', 'timber and mats for the roof'],
  modelledOn:
    'The royal tomb at Naqada, opened by Jacques de Morgan in 1896 to 1897 and examined again by Ludwig Borchardt in 1898 and John Garstang in 1904. It held labels and sealings with the names of King Aha and of Neithhotep, probably his mother or wife. Whether it was her tomb or that of a governor of the district is debated. ' +
    'The finds went to Cairo and other museums, and almost nothing of the walls can be seen today. The painted patterns are taken from tombs of the same dynasty at Saqqara, where the colour survives.',
  influences: ['niched-brick'],
  lookFor: [
    { label: 'Stepped niches', note: 'Each recess has a smaller one inside it. The folds stiffen a tall thin skin of brick and catch hard shadows in the sun.', at: [6.8, 2.6, 13.6] },
    { label: 'Matting patterns', note: 'Lozenges and bars in red, blue and yellow on white plaster imitate the coloured mats that hung on walls of reed and timber.', at: [-14.8, 2.9, 13.7] },
    { label: 'Burial chambers', note: 'Five rooms in a row, the middle one for the burial. Bodies, stone vessels, ivory and furniture went in from above before the roof was closed.', at: [3.8, 2.4, 0] },
    { label: 'Stores', note: 'Sixteen closed cells for wine, beer, grain and meat, each filled from the top.', at: [17, 2.4, 9.5] },
    { label: 'Outer wall', note: 'A low wall marks off a corridor of sacred ground round the tomb.', at: [-20, 1.15, 16.9] },
  ],
  build(b) {
    const white = P.limewashNile, brick = P.mudBrickEgypt;
    const cut = b.cutaway;
    const colours = [P.reliefRed, P.egyptianBlue, P.reliefYellow];

    // ---- the folded skin, round all four sides
    const W = new Bag(), Sh = new Bag(), C = new Paint();
    const sides: [number, number, number][] = [[0, L / 2, D / 2], [Math.PI / 2, D / 2, L / 2], [Math.PI, L / 2, D / 2], [-Math.PI / 2, D / 2, L / 2]];
    for (const [a, hl, dist] of sides) {
      const f = turned(a), n = Math.round((hl * 2 - 1) / PITCH), p = (hl * 2) / n, y0 = FOOT, y1 = H - HEAD;
      const at = (x: number, y: number, z: number): V => f(Math.abs(Math.abs(x) - hl) < 1e-6 ? x - Math.sign(x) * BT * y : x, y, dist + z - BT * y);
      const face = (T: Bag, xa: number, za: number, xb: number, zb: number) => T.quad(at(xa, y0, za), at(xb, y0, zb), at(xb, y1, zb), at(xa, y1, za));
      const w1 = p * 0.6, w2 = p * 0.26, m = DEEP * 0.5;
      let x = -hl;
      for (let i = 0; i < n; i++) {
        const c = -hl + (i + 0.5) * p, l = c - w1 / 2, r = c + w1 / 2, l2 = c - w2 / 2, r2 = c + w2 / 2;
        face(W, x, 0, l, 0); face(W, l, 0, l, -m); face(W, l, -m, l2, -m); face(W, l2, -m, l2, -DEEP);
        face(C.of(P.reliefRed), l2, -DEEP, r2, -DEEP);
        face(W, r2, -DEEP, r2, -m); face(W, r2, -m, r, -m); face(W, r, -m, r, 0);
        // paint: bars on the inner steps, a net of lozenges on the pier to the right
        const col = colours[i % 3];
        for (const [u0, u1] of [[l, l2], [r2, r]]) for (let k = 0; k < 4; k++) {
          const yy = 0.75 + k * 0.88, q = 0.06, T = C.of(k % 2 ? P.egyptianBlue : P.reliefYellow);
          T.quad(at(u0 + q, yy, 0.015 - m), at(u1 - q, yy, 0.015 - m), at(u1 - q, yy + 0.34, 0.015 - m), at(u0 + q, yy + 0.34, 0.015 - m));
        }
        if (i < n - 1) {
          const u = c + p / 2, hw = p * 0.4 * 0.36;
          for (let k = 0; k < 4; k++) {
            const yc = 1.1 + k * 0.86;
            C.of(k % 2 ? colours[(i + 1) % 3] : col).quad(at(u, yc - 0.4, 0.015), at(u + hw, yc, 0.015), at(u, yc + 0.4, 0.015), at(u - hw, yc, 0.015));
          }
        }
        x = r;
      }
      face(W, x, 0, hl, 0);
      W.quad(at(-hl, 0, 0), at(hl, 0, 0), at(hl, y0, 0), at(-hl, y0, 0));
      W.quad(at(-hl, y1, 0), at(hl, y1, 0), at(hl, H, 0), at(-hl, H, 0));
      W.quad(at(-hl, y0, 0), at(hl, y0, 0), f(hl - DEEP, y0, dist - DEEP - 0.05), f(-hl + DEEP, y0, dist - DEEP - 0.05));
      Sh.quad(f(-hl + DEEP, y1, dist - DEEP - 0.25), f(hl - DEEP, y1, dist - DEEP - 0.25), at(hl, y1, 0), at(-hl, y1, 0));
      // a painted band along the head, and the flat top of the outer wall
      C.of(P.reliefRed).quad(at(-hl, y1 + 0.2, 0.015), at(hl, y1 + 0.2, 0.015), at(hl, y1 + 0.36, 0.015), at(-hl, y1 + 0.36, 0.015));
      const t = 2.4;
      W.quad(at(-hl, H, 0), at(hl, H, 0), f(hl - t, H, dist - t), f(-hl + t, H, dist - t));
    }
    W.put(b, white);
    Sh.put(b, tint(white, -0.12));
    C.put(b);

    // ---- inside: the back of the outer wall, the stores and the five chambers
    const X = L / 2 - 2.4, Z = D / 2 - 2.4, hi = H - 0.55; // clear inside of the outer wall; wall tops under the roof
    const ring = 3.6; // width of a store
    const I = new Bag();
    for (const [a, hl, dist] of [[0, X, Z], [Math.PI / 2, Z, X], [Math.PI, X, Z], [-Math.PI / 2, Z, X]] as const) {
      const f = turned(a);
      I.quad(f(hl, 0, dist), f(-hl, 0, dist), f(-hl, H, dist), f(hl, H, dist));
    }
    const ix = X - ring, iz = Z - ring; // outside of the inner block
    const walls: Bx[] = [];
    const wall = (r: Rect) => walls.push([(r[0] + r[1]) / 2, 0, (r[2] + r[3]) / 2, r[1] - r[0], hi, r[3] - r[2]]);
    wall([-ix, ix, iz - 1.5, iz]); wall([-ix, ix, -iz, -iz + 1.5]);
    wall([ix - 1.5, ix, -iz + 1.5, iz - 1.5]); wall([-ix, -ix + 1.5, -iz + 1.5, iz - 1.5]);
    const cx = ix - 1.5, room = (cx * 2 - 4 * 1.1) / 5;
    // the walls between the chambers, with a doorway in each that was blocked after the burial
    for (let i = 1; i < 5; i++) { const x = -cx + i * room + (i - 0.5) * 1.1; wall([x - 0.55, x + 0.55, -iz + 1.5, -0.6]); wall([x - 0.55, x + 0.55, 0.6, iz - 1.5]); }
    for (const s of [1, -1]) {
      for (let i = 0; i <= 6; i++) { const x = -ix + ((ix * 2) / 6) * i; wall([x - 0.45, x + 0.45, s > 0 ? iz : -Z, s > 0 ? Z : -iz]); }
      const e: [number, number] = s > 0 ? [ix, X] : [-X, -ix];
      wall([e[0], e[1], -0.45, 0.45]);
    }
    I.put(b, tint(brick, 0.02));
    boxes(b, walls, brick);
    b.box(X * 2, 0.06, Z * 2, tint(P.nileMud, 0.04), { at: [0, 0, 0] });

    // ---- the roof: logs, mats and packed mud. Half of it is off in the cutaway
    const x0 = cut ? -X : -X, x1 = cut ? -6 : X, roof = P.mudBrickPale;
    b.box(x1 - x0, 0.42, Z * 2, roof, { at: [(x0 + x1) / 2, H - 0.45, 0] });
    if (cut) {
      for (let i = 0; i < 5; i++) b.log(0.13, 13.4, P.palmLog, { at: [-5.4 + i * 0.75, hi, 0], axis: 'z', segs: 6 });
      b.box(1.9, 0.05, 12.8, P.reedMat, { at: [-5.0, hi + 0.26, 0] });
      // what went in: jars in the stores, a wooden chest and stone vessels in the middle
      const J = new Bag(), S = new Bag();
      for (const [x, z, n] of [[2.8, 9.4, 6], [9.6, 9.6, 5], [16.8, 9.4, 6], [16.5, -9.5, 5], [9.4, -9.4, 6], [2.8, -9.6, 5], [22.8, 5.4, 5], [22.8, -5.6, 5]] as const) for (let i = 0; i < n; i++) jar(J, 0.26, 0.95, [x - 1.6 + (i % 4) * 0.72, 0.06, z + (i > 3 ? 0.75 : 0) - 0.4]);
      for (let i = 0; i < 6; i++) jar(S, 0.2, 0.42, [-2.0 + i * 0.6, 0.06, 4.0]);
      b.loose(() => {
        J.put(b, P.terracotta);
        S.put(b, P.egyptianAlabaster);
        b.box(2.3, 0.95, 1.2, P.cedarMast, { at: [0, 0.06, -0.6] });
        b.box(2.5, 0.12, 1.4, tint(P.cedarMast, -0.05), { at: [0, 1.01, -0.6] });
        b.box(1.5, 0.5, 0.8, tint(P.cedarMast, 0.05), { at: [8.0, 0.06, -3.4] });
        b.box(1.3, 0.45, 0.9, tint(P.cedarMast, 0.02), { at: [15.3, 0.06, 2.6] });
      });
    } else {
      // sand and melted brick in the rooms: under the roof while the tomb is whole, seen when it is a ruin
      const F = new Bag();
      for (let i = 0; i < 6; i++) for (const s of [1, -1]) heap(F, 6.6, 3.8, 1.3 + (i % 3) * 0.4, [-ix + ((ix * 2) / 6) * (i + 0.5), 0.02, s * (iz + ring / 2)], 0, i + (s > 0 ? 0 : 7));
      for (let i = 0; i < 5; i++) heap(F, room + 0.6, iz * 2 - 3, 1.1 + (i % 2) * 0.5, [-cx + room / 2 + i * (room + 1.1), 0.02, 0], 0, 20 + i);
      F.put(b, P.desertSand);
    }

    // ---- the low wall outside, with a way in at the end of the long front, and offerings before the middle
    const ox = 30.3, oz = 17.0, low: Bx[] = [
      [0, 0, -oz, ox * 2 + 0.7, 1.05, 0.7], [ox, 0, 0, 0.7, 1.05, oz * 2 - 0.7], [-ox, 0, 0, 0.7, 1.05, oz * 2 - 0.7],
      [-2.2, 0, oz, ox * 2 - 3.7, 1.05, 0.7],
    ];
    boxes(b, low, tint(white, -0.03));
    b.box(4.0, 0.14, 1.3, P.mudPlasterNile, { at: [0, 0, 15.1] });
    const O = new Bag();
    for (let i = 0; i < 6; i++) jar(O, 0.2, 0.62, [-1.5 + i * 0.6, 0.14, 15.0]);
    b.loose(() => O.put(b, P.terracotta));

    b.collider(L, D);
    for (const [x, , z, w, , d] of low) b.collider(w, d, { at: [x, 0, z] });
  },
};
