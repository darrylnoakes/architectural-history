import { P, goat, mix, tint, type BuildingDef } from '@ah/kit';
import { Mesh, Q, bed, bx, door, fire, flats, floors, hand, jar, maybe, onPlane, oneOf, pit, quern, size, stoneSkin, trait, trodden, yardWall, type Pt, type Rect, type Side } from './shared';

/** About 640: two rough rooms built against the standing walls of a Roman building, and a yard among its fallen stones. */
export const ruinHouse: BuildingDef = {
  id: 'ruin-house',
  name: 'Rooms in a ruin',
  style: 'Early Byzantine',
  date: 'about 640',
  summary:
    'The big Roman buildings are roofless and part of the town is empty. A family has cleared the fallen masonry from one corner of a ruin and built two rooms against walls that still stand. ' +
    'The new walls are rough stones picked up on the spot. There is one hearth, a hand mill, a few jars and a yard for the animals. ' +
    'Some of the pots are made by hand without a wheel; others are ordinary wheel-made jugs and jars, so goods still came in from outside.',
  materials: ['standing Roman walls', 'rough stone in clay', 'old brick and roof tile', 'beaten earth'],
  lookFor: [
    { label: 'Roman wall', note: 'Rubble and mortar with bands of brick. It is the back wall of the new rooms and shelters them from the wind.', at: [-2.6, 3.9, -6.35] },
    { label: 'Rough new wall', note: 'Field stones, broken blocks and tile set in clay, without mortar.', at: [-3.0, 1.2, -2.1] },
    { label: 'Hearth and curved wall', note: 'Open the house. One room at Isthmia had a cooking hearth, and hand mills were found there. Others had small curved structures; what they were for is not clear.', at: [-0.6, 0.6, -4.4] },
    { label: 'Old floor', note: 'A patch of Roman mosaic, left bare in the yard. Several rooms of the bath at Isthmia had mosaic floors, but this patch is assumed.', at: [3.5, 0.1, -3.4] },
  ],
  modelledOn:
    'Rooms with rough stone walls built in the ruined Roman bath at Isthmia, about 10 km east of Corinth, dug from 1972 and described by Timothy Gregory in 1993. He dated them to the 600s and 700s; later studies put most of the pots in the 600s. Some stood on cleared floors, others on top of the fallen masonry. ' +
    'No house plan of these centuries is known from Corinth itself, though graves show that its old forum was used for burial into the 700s. The way the two rooms are joined, the clay in the walls, the roof, the yard and its mosaic, the pit for grain, the pieces of column and the goat are assumed.',
  build(b) {
    const s = hand(b), cut = b.cutaway, X = 5.4, zb = -7.2, zi = -6.4, xi = -s * 4.6, xa = s * size(b, 'xa', 0.6, 1.3, 1.0), za = -2.2;
    const old = oneOf(b, 'old', [mix(P.rubble, P.porosStone, 0.4), P.rubble, mix(P.rubble, P.stucco, 0.35)]), stone = oneOf(b, 'stone', [P.fieldStone, mix(P.fieldStone, P.porosStone, 0.4), mix(P.fieldStone, P.rubble, 0.5)]);
    const wall = tint(mix(stone, P.mudPlaster, 0.4), -0.02), tile = mix(P.romanTile, P.earth, 0.25), wood = P.oak, earth = mix(P.earth, P.bathaScrub, 0.12), low = 0.95;
    const H = size(b, 'h', 3.9, 5.0, 4.8), brush = maybe(b, 'brush', 0.45, false), wide = maybe(b, 'second', 0.7);

    floors(b, [[-5.6, 5.6, zb, 6.9]], 0.02, earth);
    trodden(b, s * 1.2, 1.2, 3.4, 3.0, 0.035, tint(earth, 0.04));

    // ---- the ruin: a thick wall whose top falls and rises, with bands of brick; `face` is the side the rooms see
    const ragged = (line: [number, number, number][], t: number, face: Side, back: Side, at: number, key: string) => {
      const W = new Mesh(), T = new Mesh(), along = face === '+z' || face === '-z';
      const p = (q: [number, number, number], f: number, top: boolean): [number, number, number] => (along ? [q[0], top ? q[2] : 0, q[1] + (f * t) / 2] : [q[0] + (f * t) / 2, top ? q[2] : 0, q[1]]);
      // walk so that the outside of the first face looks along +z or +x
      const L = along ? [...line].sort((m, n) => m[0] - n[0]) : [...line].sort((m, n) => n[1] - m[1]);
      for (let i = 0; i + 1 < L.length; i++) {
        const a = L[i], c = L[i + 1];
        W.quad(p(a, 1, false), p(c, 1, false), p(c, 1, true), p(a, 1, true)).quad(p(c, -1, false), p(a, -1, false), p(a, -1, true), p(c, -1, true));
        T.quad(p(a, 1, true), p(c, 1, true), p(c, -1, true), p(a, -1, true));
      }
      const e = L[L.length - 1], o = L[0];
      W.quad(p(e, 1, false), p(e, -1, false), p(e, -1, true), p(e, 1, true)).quad(p(o, -1, false), p(o, 1, false), p(o, 1, true), p(o, -1, true));
      W.add(b, old);
      T.add(b, tint(old, 0.06));
      for (const [side, f] of [[face, 1], [back, -1]] as [Side, number][])
        onPlane(b, side, at + (f * t) / 2 * (side === '+z' || side === '+x' ? 1 : -1) * f, (u) => {
          for (let i = 0; i + 1 < L.length; i++) {
            const v = along ? 0 : 1, m = u(L[i][v]), n = u(L[i + 1][v]), h = Math.min(L[i][2], L[i + 1][2]) - 0.12, r: Rect[] = [];
            const u0 = Math.min(m, n), u1 = Math.max(m, n);
            if (u1 - u0 < 0.45) { for (const y of [1.35, 2.75, 4.0]) if (y + 0.3 < h) r.push([(u0 + u1) / 2, y, u1 - u0, 0.24]); continue; }
            stoneSkin(b, u0 + 0.04, u1 - 0.04, 0.05, h, old, { stone: 1.15, course: 0.55, key: `${key}${side}${i}` });
            for (const y of [1.35, 2.75, 4.0]) if (y + 0.3 < h) r.push([(u0 + u1) / 2, y, u1 - u0, 0.24]);
            flats(b, r, mix(P.brickOrange, old, 0.45), 0.055);
          }
        });
    };
    const k = (n: string, j: number) => (trait(b, n) - 0.5) * j;
    ragged([[-s * X, -6.8, H - 0.3], [-s * 3.0, -6.8, H], [-s * 2.7, -6.8, H - 0.75], [-s * 0.6, -6.8, H - 0.85 + k('a', 0.4)], [-s * 0.4, -6.8, 3.75], [s * 1.7, -6.8, 3.5], [s * 2.1, -6.8, 2.5 + k('b', 0.5)], [s * 3.5, -6.8, 2.2 + k('c', 0.4)], [s * 3.8, -6.8, 1.25], [s * X, -6.8, 0.9]], 0.8, '+z', '-z', -6.8, 'n');
    ragged([[-s * 5.0, zi, H - 0.35], [-s * 5.0, -4.0, H - 0.6], [-s * 5.0, -3.7, 3.55], [-s * 5.0, -1.2, 3.2 + k('d', 0.4)], [-s * 5.0, -0.9, 2.8], [-s * 5.0, 1.0, 2.7], [-s * 5.0, 1.3, 1.6 + k('e', 0.5)], [-s * 5.0, 2.0, 1.1]], 0.8, s > 0 ? '+x' : '-x', s > 0 ? '-x' : '+x', -s * 5.0, 'w');

    // ---- the living room, against both old walls
    const Hf = 2.05, f = Math.min(xi, xa), g = Math.max(xi, xa), dx = xa - s * 1.3;
    const lay = { stone: 0.62, course: 0.38 };
    // the walls: front, end; the back and the other end are the ruin
    const front = (h: number) => {
      const j: Rect[] = [[Math.min(xi, dx - s * 0.45), Math.max(xi, dx - s * 0.45), za - 0.5, za], [Math.min(xa, dx + s * 0.45), Math.max(xa, dx + s * 0.45), za - 0.5, za]];
      for (const [x0, x1, z0, z1] of j) bx(b, x0, x1, 0, h, z0, z1, wall);
      onPlane(b, '+z', za, () => { for (const [x0, x1] of j) stoneSkin(b, x0 + 0.03, x1 - 0.03, 0.03, h - 0.03, stone, { ...lay, key: `f${x0 > 0}` }); });
    };
    front(cut ? low : Hf);
    if (!cut) bx(b, dx - 0.45, dx + 0.45, 1.75, Hf, za - 0.5, za, wall);
    onPlane(b, '+z', za, () => { if (!cut) door(b, dx, 0.03, 0.9, 1.72, { leaf: P.oakSilver, jamb: wood }); });
    // the end wall slopes up under the roof
    const top = 3.1;
    const E = new Mesh(), q = (x: number, y: number, z: number): [number, number, number] => [x, y, z], yb = cut ? low : top, yf = cut ? low : Hf, x1 = xa, x0 = xa - s * 0.5, O = s > 0 ? [x1, x0] : [x0, x1];
    E.quad(q(O[0], 0, za), q(O[0], 0, zi), q(O[0], yb, zi), q(O[0], yf, za)).quad(q(O[1], 0, zi), q(O[1], 0, za), q(O[1], yf, za), q(O[1], yb, zi)).quad(q(O[1], yf, za), q(O[0], yf, za), q(O[0], yb, zi), q(O[1], yb, zi));
    E.add(b, wall);
    onPlane(b, s > 0 ? '+x' : '-x', xa, (u) => stoneSkin(b, Math.min(u(zi), u(za)) + 0.05, Math.max(u(zi), u(za)) - 0.05, 0.03, (cut ? low : Hf) - 0.03, stone, { ...lay, key: 'end' }));

    // roofs: old tiles, or brush and clay on poles
    const roof = (r: Rect, y: number, rise: number, high: Side) => {
      if (!brush) { b.tileRoof(r[1] - r[0], r[3] - r[2], rise, tile, { at: [(r[0] + r[1]) / 2, y, (r[2] + r[3]) / 2], form: 'shed', high, system: 'laconian', detail: 'low', overhang: 0.18, wall: false }); return; }
      const M = [new Mesh(), new Mesh()], D = new Mesh(), n = 5, along = high === '-z', t = 0.26;
      const pt = (i: number, j: number, dy: number): [number, number, number] => {
        const a = i / n, v = j / 2, up = y + rise * v + dy + Math.sin(i * 2.3 + j) * 0.05;
        return along ? [r[0] - 0.12 + (r[1] - r[0] + 0.24) * a, up, r[3] + 0.3 - (r[3] - r[2] + 0.3) * v]
          : high === '-x' ? [r[1] + 0.3 - (r[1] - r[0] + 0.3) * v, up, r[3] + 0.12 - (r[3] - r[2] + 0.12) * a]
            : [r[0] - 0.3 + (r[1] - r[0] + 0.3) * v, up, r[2] + (r[3] - r[2] + 0.12) * a];
      };
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < 2; j++) M[(i + j) % 2].quad(pt(i, j, t), pt(i + 1, j, t), pt(i + 1, j + 1, t), pt(i, j + 1, t));
        D.quad(pt(i, 0, -0.02), pt(i + 1, 0, -0.02), pt(i + 1, 0, t), pt(i, 0, t));
      }
      for (const i of [0, n]) for (let j = 0; j < 2; j++) { const a = pt(i, j, 0), c = pt(i, j + 1, 0), d = pt(i, j + 1, t), e = pt(i, j, t); if (i) D.quad(a, c, d, e); else D.quad(c, a, e, d); }
      M[0].add(b, mix(P.reed, P.earth, 0.35));
      M[1].add(b, mix(P.reed, P.earth, 0.5));
      D.add(b, tint(mix(P.reed, P.earth, 0.5), -0.08));
      // stones to hold it down
      for (let i = 1; i < n; i += 2) { const c = pt(i, 1, t); b.blob(0.16, stone, { at: c, detail: 0, stretch: [1.2, 0.6, 1], ...Q }); }
    };
    if (!cut) roof([f, g, zi, za], Hf, top - Hf, '-z');

    // ---- a store down the side wall
    const x2 = -s * 2.2, zs = 1.3;
    if (wide) {
      const h = cut ? low : 1.9, side: Side = s > 0 ? '+x' : '-x', w = mix(wall, P.mudPlaster, 0.25);
      bx(b, x2 - s * 0.45, x2, 0, h, za + 0.02, -1.4, w);
      bx(b, x2 - s * 0.45, x2, 0, h, -0.6, zs, w);
      bx(b, xi, x2 - s * 0.45, 0, h, zs - 0.45, zs, w);
      if (!cut) bx(b, x2 - s * 0.45, x2, 1.62, 1.9, -1.4, -0.6, wood);
      onPlane(b, side, x2, (u) => {
        for (const [m, n] of [[za + 0.02, -1.4], [-0.6, zs]]) stoneSkin(b, Math.min(u(m), u(n)) + 0.03, Math.max(u(m), u(n)) - 0.03, 0.03, h - 0.03, stone, { ...lay, key: `s${m}` });
        if (!cut) flats(b, [[u(-1.0), 0.03, 0.8, 1.6]], 0x3d342c, -0.2);
      });
      onPlane(b, '+z', zs, () => stoneSkin(b, Math.min(xi, x2) + 0.03, Math.max(xi, x2) - 0.03, 0.03, h - 0.03, stone, { ...lay, key: 'sf' }));
      if (!cut) {
        roof([Math.min(xi, x2), Math.max(xi, x2), za + 0.05, zs], 1.9, 0.7, s > 0 ? '-x' : '+x');
        // the gable of the lean-to, on the yard side
        new Mesh().tri(...(s > 0 ? [q(xi, 1.9, zs - 0.05), q(x2, 1.9, zs - 0.05), q(xi, 2.58, zs - 0.05)] : [q(x2, 1.9, zs - 0.05), q(xi, 1.9, zs - 0.05), q(xi, 2.58, zs - 0.05)]) as [[number, number, number], [number, number, number], [number, number, number]]).add(b, w);
      } else {
        for (let i = 0; i < 3; i++) jar(b, [xi + s * 0.45, 0.03, -1.6 + i * 0.75], 0.27, i % 2 ? 0xb58a5a : P.terracotta, 1.4);
        b.loose(() => { floors(b, [[xi + s * 0.2, xi + s * 1.6, 0.0, 0.75]], 0.06, P.reed); });
      }
    }

    if (cut) {
      floors(b, [[f, g, zi, za - 0.5]], 0.04, tint(earth, -0.05));
      fire(b, [-s * 0.5, 0.05, -4.3], 0.32);
      jar(b, [-s * 0.95, 0.05, -4.75], 0.15, 0x5a463a); // the cooking pot beside the fire
      quern(b, [-s * 1.9, 0.05, -5.5], 0.5);
      bed(b, xi + s * 0.15, xi + s * 1.05, zi + 0.25, zi + 2.1, 0.02, 0x6e5a48, '-z');
      jar(b, [xa - s * 0.95, 0.05, zi + 0.5], 0.27, P.terracotta, 1.4);
      jar(b, [xa - s * 1.5, 0.05, zi + 0.45], 0.2, 0xb58a5a);
      // the small curved structure: a half ring of stones, knee high, open to the room
      const c: Pt = [-s * 3.2, za - 0.55], R = 0.95, m = new Mesh(), t = new Mesh(), n = 6;
      const r = (i: number, d: number, y: number): [number, number, number] => { const a = (i / n) * Math.PI; return [c[0] + Math.cos(a) * d, y, c[1] - Math.sin(a) * d]; };
      for (let i = 0; i < n; i++) {
        const h = 0.55 + (i % 2) * 0.06;
        m.quad(r(i + 1, R, 0), r(i, R, 0), r(i, R, h), r(i + 1, R, h)).quad(r(i, R, 0), r(i + 1, R, 0), r(i + 1, R, h), r(i, R, h));
        m.quad(r(i, R - 0.28, 0), r(i + 1, R - 0.28, 0), r(i + 1, R - 0.28, h), r(i, R - 0.28, h)).quad(r(i + 1, R - 0.28, 0), r(i, R - 0.28, 0), r(i, R - 0.28, h), r(i + 1, R - 0.28, h));
        t.quad(r(i, R, h), r(i + 1, R, h), r(i + 1, R - 0.28, h), r(i, R - 0.28, h)).quad(r(i + 1, R, h), r(i, R, h), r(i, R - 0.28, h), r(i + 1, R - 0.28, h));
      }
      m.add(b, stone);
      t.add(b, tint(stone, 0.05));
    }

    // ---- the yard: the old floor, fallen blocks, a pit for grain, a low wall of piled stones
    const mx = s * 3.5, mz = -4.2, M = new Mesh();
    floors(b, [[mx - 1.6, mx + 1.6, mz - 1.5, mz + 1.5]], 0.035, mix(P.mosaicWhite, P.earth, 0.25));
    for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) {
      if ((i + j) % 2 || trait(b, `m${i}${j}`) < 0.18) continue;
      const u = mx - 1.5 + i * 0.5, v = mz - 1.35 + j * 0.54;
      M.quad([u, 0.05, v + 0.5], [u + 0.46, 0.05, v + 0.5], [u + 0.46, 0.05, v], [u, 0.05, v]);
    }
    M.add(b, 0x6f6759);
    for (const [x, z, r, y] of [[4.6, -5.6, 0.5, 0.2], [3.7, -5.9, 0.36, 0.12], [5.0, -2.1, 0.4, 0.15], [4.4, 0.4, 0.3, 0.1], [-4.6, 2.6, 0.42, 0.15], [-4.0, 3.2, 0.26, 0.08]]) b.blob(r, x > 0 && z < -3 ? old : stone, { at: [s * x, y, z], detail: 0, stretch: [1.3, 0.75, 1], ...Q });
    // a drum and a broken shaft of a Roman column
    b.cyl(0.3, 0.55, P.marble, { at: [s * 2.6, 0.02, -1.5], segs: 9, ...Q });
    b.cyl(0.26, 1.7, tint(P.marble, -0.05), { at: [s * 4.9, 0.27, 2.6], rot: [Math.PI / 2, 0, 0], segs: 9, ...Q });
    pit(b, [s * 1.9, 0.03, 0.9], 0.5, stone, maybe(b, 'lid', 0.6) ? wood : undefined);
    if (!cut) { quern(b, [xa + s * 0.7, 0.03, -2.9], 0.9); jar(b, [dx - s * 0.95, 0.03, za + 0.35], 0.22, 0x6a4a3a); }
    const wz = size(b, 'wz', 5.2, 6.6, 6.0);
    yardWall(b, -s * 5.2, wz, -s * 0.8, wz + 0.2, 0.95, stone, { t: 0.55, foot: 0.75, stone, show: s > 0 ? -1 : 1, key: 'ya' });
    yardWall(b, s * 1.0, wz + 0.2, s * 5.2, wz, 0.8, stone, { t: 0.55, foot: 0.6, stone, show: s > 0 ? -1 : 1, key: 'yb' });
    yardWall(b, s * 5.25, wz, s * 5.25, 0.6, 0.7, stone, { t: 0.5, foot: 0.4, stone, key: 'yc' });
    if (maybe(b, 'tree', 0.65)) b.tree(3.2, { at: [-s * 3.9, 0, 4.2], kind: 'round', color: oneOf(b, 'leaf', [P.oliveLeaf, 0x6f8248, P.oliveLeaf]) });
    b.tree(0.7, { at: [s * 4.9, 0, -5.0], kind: 'bush', color: P.oliveLeaf });
    if (maybe(b, 'goat', 0.6)) goat(b, [s * 3.2, 0.02, 3.6], s * 2.2);
    for (let i = 0; i < 3; i++) b.beam([s * (0.1 + i * 0.16) + xa, 0.1 + (i % 2) * 0.12, za + 0.5], [s * (0.1 + i * 0.16) + xa, 0.1 + (i % 2) * 0.12, za + 1.6], 0.15, 0.15, P.bark, Q);
    b.collider(X * 2, 0.8, { at: [0, 0, -6.8] });
    b.collider(0.8, 8.2, { at: [-s * 5.0, 0, -2.3] });
    b.collider(Math.abs(xa - xi), za - zi, { at: [(xa + xi) / 2, 0, (za + zi) / 2] });
    if (wide) b.collider(2.4, zs - za, { at: [(xi + x2) / 2, 0, (za + zs) / 2] });
  },
};
