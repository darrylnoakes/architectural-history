import { P, goat, mix, mulberry32, tint, type BuildingDef, type Vec3 } from '@ah/kit';
import { Mesh, Q, SHADE, fire, hand, jar, maybe, pit, quern, size, trait, trodden } from './shared';

/** About 3300 BC: one room with rounded ends under a roof of reeds. */
export const ovalHouse: BuildingDef = {
  id: 'oval-house',
  name: 'Oval house',
  style: 'Early Bronze Age I village',
  date: 'about 3300 BC',
  summary:
    'One long room with rounded ends, for a family of farmers in a village without a wall. Two courses of field stone keep the damp from walls of sun-dried mud brick, and posts down the middle carry a low roof of reeds and brush. ' +
    'Only the stone footings and the stones under the posts are ever found, so the height of the walls and the whole of the roof are worked out. ' +
    'Cooking, grinding and storing were done in the open yard, and water was carried up from the spring in jars. At Gezer some people of this age lived in caves in the rock.',
  materials: ['field stone', 'sun-dried mud brick', 'timber posts', 'reeds and brush'],
  lookFor: [
    { label: 'Rounded ends', note: 'There is no corner anywhere. Within a few centuries houses in this country turn square-cornered, and it is not agreed why.', at: [3.75, 1.2, -2.3] },
    { label: 'Post stones', note: 'Two posts in line, each standing on a flat stone so that its foot stays dry, hold up the ridge.', at: [1.15, 1.6, -2.5] },
    { label: 'Reed roof', note: 'Reeds and brush over light poles. No roof of this age survives; the shape follows from the plan and the posts.', at: [-1.5, 2.6, -1.4] },
    { label: 'Storage pit', note: 'Grain was kept in pits in the yard, lined with stones or clay and closed with a lid.', at: [-2.4, 0.3, 2.6] },
    { label: 'Goat pen', note: 'A ring of thorny brush. Pens leave no trace in the ground, so this one is a guess.', at: [3.4, 1.0, 4.4] },
  ],
  modelledOn:
    'Generic, from the stone foundations of oval and long round-ended houses at Yiftah’el in Galilee and at Palmahim on the coast. No house of this kind has been published from Gezer.',
  build(b) {
    const s = hand(b), z0 = -2.5;
    const hw = size(b, 'len', 3.2, 4.1, 3.6), r = size(b, 'wide', 1.95, 2.25, 2.1), L = hw - r, t = 0.42;
    const wh = size(b, 'wall', 1.65, 1.9, 1.8), foot = 0.46, ridge = size(b, 'ridge', 3.0, 3.6, 3.3);
    const mud = [P.mudBrickCanaan, tint(P.mudBrickCanaan, 0.04), mix(P.mudBrickCanaan, P.mudPlasterLevant, 0.5)][Math.floor(trait(b, 'mud') * 3)];
    const reed = mix(mix(P.thatch, P.thatchOld, b.variant ? trait(b, 'reed') : 0.4), P.rendzinaSoil, 0.45);
    const rnd = mulberry32(b.seed * 31 + 5);

    trodden(b, s * 0.3, 2.2, 5.3, 4.9, 0.02, tint(P.rendzinaSoil, -0.03), 14);

    // ---- the house, turned a little as no two were in line
    b.group({ at: [-s * 0.4, 0, z0], rotY: s * size(b, 'turn', -0.12, 0.16, 0.05) }, () => {
      // the plan: two straight sides and two half-circles, from the front right-hand side round
      type Q2 = { x: number; z: number; nx: number; nz: number };
      const line: Q2[] = [];
      for (const x of [-L, -0.48, 0.48, L]) line.push({ x, z: r, nx: 0, nz: 1 });
      for (let i = 1; i < 6; i++) { const a = (i / 6) * Math.PI; line.push({ x: L + Math.sin(a) * r, z: Math.cos(a) * r, nx: Math.sin(a), nz: Math.cos(a) }); }
      for (const x of [L, 0, -L]) line.push({ x, z: -r, nx: 0, nz: -1 });
      for (let i = 1; i < 6; i++) { const a = Math.PI + (i / 6) * Math.PI; line.push({ x: -L + Math.sin(a) * r, z: Math.cos(a) * r, nx: Math.sin(a), nz: Math.cos(a) }); }
      const n = line.length, p = (i: number, y: number, k = 0): Vec3 => { const q = line[i % n]; return [q.x + q.nx * k, y, q.z + q.nz * k]; };
      const S = [new Mesh(), new Mesh()], J = new Mesh(), W = new Mesh(), I = new Mesh(), T = new Mesh();
      for (let i = 0; i < n; i++) {
        const j = i + 1;
        if (i === 1) continue; // the doorway
        J.quad(p(i, 0, 0.03), p(j, 0, 0.03), p(j, foot), p(i, foot));
        W.quad(p(i, foot), p(j, foot), p(j, wh, -0.05), p(i, wh, -0.05));
        I.quad(p(j, 0, -t), p(i, 0, -t), p(i, wh, -t), p(j, wh, -t));
        T.quad(p(i, wh, -0.05), p(j, wh, -0.05), p(j, wh, -t), p(i, wh, -t));
        // two courses of field stones
        const a = p(i, 0, 0.055), c = p(j, 0, 0.055), len = Math.hypot(c[0] - a[0], c[2] - a[2]), m = Math.max(2, Math.round(len / 0.5));
        for (let row = 0; row < 2; row++)
          for (let k = 0; k < m; k++) {
            const u0 = (k + 0.05 + rnd() * 0.08) / m, u1 = (k + 0.95 - rnd() * 0.08) / m, y = row * (foot / 2) + 0.02, h = foot / 2 - 0.04 - rnd() * 0.03;
            const g = (u: number, v: number): Vec3 => [a[0] + (c[0] - a[0]) * u, v, a[2] + (c[2] - a[2]) * u];
            S[(k + row + i) % 2].quad(g(u0, y), g(u1, y), g(u1, y + h), g(u0, y + h));
          }
      }
      for (const i of [1, 2]) { const q = line[i].x; W.quad([q, 0, r + 0.02], [q, 0, r - t], [q, wh, r - t], [q, wh, r - 0.05]); }
      S[0].add(b, P.fieldStone);
      S[1].add(b, tint(P.fieldStone, 0.045));
      J.add(b, tint(P.fieldStone, -0.1));
      W.add(b, mud);
      T.add(b, tint(mud, 0.03));
      I.add(b, tint(mud, 0.02));
      b.box(1.35, 0.12, t - 0.04, P.cedarBeam, { at: [0, wh - 0.13, r - t / 2 - 0.02], ...Q });
      b.box(0.96, 0.08, t, P.fieldStone, { at: [0, 0, r - t / 2], ...Q });

      // ---- posts in line on flat stones, the ridge pole, and the things on the floor
      const px = Math.max(0.75, L * 0.8), out = b.cutaway;
      for (const x of [px, -px]) {
        b.cyl(0.3, 0.1, P.fieldStone, { at: [x, 0.02, 0], segs: 6, ...Q });
        b.cyl(0.09, ridge - 0.22, P.cedarBeam, { at: [x, 0.12, 0], segs: 5, ...Q });
      }
      b.beam([-L - 0.2, ridge - 0.12, 0], [L + 0.2, ridge - 0.12, 0], 0.13, 0.13, P.cedarBeam, Q);
      jar(b, [-L - 0.7, 0.02, -0.7], 0.3, tint(P.mudBrickCanaan, -0.02), 1.15);
      jar(b, [-L - 1.1, 0.02, 0.1], 0.26, tint(P.terracotta, -0.04));
      b.loose(() => { b.box(1.7, 0.05, 1.0, P.reedMat, { at: [L + 0.3, 0.02, -0.9], ...Q }); });
      if (out) for (const x of [-L, -L / 3, L / 3, L]) b.beam([x, ridge - 0.08, 0], [x, wh - 0.02, r - 0.1], 0.07, 0.07, P.cedarBeam, Q);

      // ---- the roof: bundles of reed from the eaves to the ridge; looked at closely, the front slope is left off
      const R = [new Mesh(), new Mesh(), new Mesh()], E = new Mesh(), rl = L + 0.25;
      const clamp = (x: number) => Math.max(-rl, Math.min(rl, x));
      const eave = (i: number): Vec3 => { const e = p(i, wh - 0.24 - ((i % n) % 2) * 0.07, 0.5); return e; };
      const mid = (i: number): Vec3 => { const e = eave(i), x = clamp(line[i % n].x); return [e[0] + (x - e[0]) * 0.5, wh - 0.24 + (ridge - wh + 0.24) * 0.56, e[2] * 0.5]; };
      const top = (i: number): Vec3 => [clamp(line[i % n].x), ridge + 0.05, 0];
      for (let i = 0; i < n; i++) {
        const j = i + 1, front = (line[i].nz + line[j % n].nz) / 2 > 0.15;
        if (out && front) continue;
        const M = R[i % 3];
        M.quad(eave(i), eave(j), mid(j), mid(i));
        const a = top(i), c = top(j);
        if (Math.abs(a[0] - c[0]) < 1e-3) R[(i + 1) % 3].tri(mid(i), mid(j), a);
        else R[(i + 1) % 3].quad(mid(i), mid(j), c, a);
        const a0 = eave(i), c0 = eave(j);
        E.quad([a0[0], a0[1] - 0.17, a0[2]], [c0[0], c0[1] - 0.17, c0[2]], c0, a0);
        // the under side, seen from the yard
        E.quad(p(i, wh, -0.05), p(j, wh, -0.05), [c0[0], c0[1] - 0.17, c0[2]], [a0[0], a0[1] - 0.17, a0[2]]);
      }
      R[0].add(b, reed); R[1].add(b, tint(reed, -0.035)); R[2].add(b, tint(reed, 0.03));
      E.add(b, tint(reed, -0.13));
      b.beam([-rl - 0.1, ridge + 0.08, 0], [rl + 0.1, ridge + 0.08, 0], 0.34, 0.2, tint(reed, -0.07), Q);
    });

    // ---- the yard: a fire, a grain pit, a jar sunk to its neck, a grinding stone
    fire(b, [s * 0.5, 0.02, 2.7], 0.36);
    pit(b, [-s * 2.4, 0.02, 2.6], 0.55, P.fieldStone, maybe(b, 'lid', 0.5, false) ? P.wattle : undefined);
    if (maybe(b, 'pit2', 0.5)) pit(b, [-s * 3.7, 0.02, 3.9], 0.45, P.fieldStone, P.wattle);
    b.loose(() => {
      b.lathe([[0.26, 0], [0.17, 0.14], [0.2, 0.22]], tint(P.terracotta, -0.03), { at: [-s * 1.0, 0.02, 1.4], segs: 8, ...Q });
      b.cyl(0.16, 0.12, SHADE, { at: [-s * 1.0, 0.02, 1.4], segs: 6, ...Q });
    });
    quern(b, [s * 1.9, 0.02, 1.2], 0.6);
    for (let i = 0; i < 2; i++) jar(b, [-s * (1.9 + i * 0.6), 0.02, 0.5 + i * 0.1], 0.24, i ? P.terracotta : tint(P.mudBrickCanaan, 0.03));

    // ---- a pen of thorny brush with its gap, and on some plots a small round store as well
    const pr = size(b, 'pen', 1.2, 1.7, 1.55), gx = s * (5.6 - pr), gz = 4.4;
    b.lathe([[pr + 0.18, 0], [pr + 0.24, 0.45], [pr + 0.04, 0.92], [pr - 0.12, 0.85], [pr - 0.2, 0.4], [pr - 0.14, 0]], mix(P.wattle, P.bathaScrub, 0.45), { at: [gx, 0, gz], segs: 11, start: s > 0 ? -1.2 : 1.95, sweep: Math.PI * 1.75, ...Q });
    goat(b, [gx, 0, gz - 0.2], s * 2.2);
    if (maybe(b, 'goat2', 0.4, false)) goat(b, [gx - 0.5, 0, gz + 0.5], 0.7, { color: 0xa08a6c });
    if (maybe(b, 'store', 0.4, false)) {
      const x = -s * 4.1, z = 5.6;
      b.cyl(0.95, 1.2, mud, { at: [x, 0, z], segs: 9, ...Q });
      b.cone(1.25, 0.95, reed, { at: [x, 1.15, z], segs: 9, ...Q });
      b.panel(0.6, 0.9, SHADE, { at: [x + s * 0.4, 0.05, z - 0.8], facing: Math.PI - s * 0.46 });
    }

    b.collider(hw * 2, r * 2, { at: [-s * 0.4, 0, z0] });
    b.collider(pr * 2, pr * 2, { at: [gx, 0, gz] });
  },
};
