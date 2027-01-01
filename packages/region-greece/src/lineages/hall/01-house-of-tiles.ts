import { P, mix, mulberry32, tint, type BuildingDef } from '@ah/kit';
import { Flat, Sheet, hole, hull, op, pane, rect, slab, wall, yard, type Op, type Rect, type V3 } from './shared';

/*
 * The House of the Tiles at Lerna after the plan in John Caskey, "Excavations at Lerna, 1955" (Hesperia 25, 1956),
 * fig. 5: 25.0 to 25.1 m by 11.8 to 12.1 m. The long axis runs along Z, its east end, the main entrance, to +Z.
 * Everything above the ground floor is restored.
 */
export const houseOfTiles: BuildingDef = {
  id: 'house-of-tiles',
  name: 'The House of the Tiles',
  style: 'Early Bronze Age corridor house',
  date: 'about 2400 BC',
  summary:
    'One of the largest houses of its time on the mainland: two storeys, two halls and two smaller rooms in a line, and a long corridor on each side with the stairs. ' +
    'Nobody knows who used it. A ruler’s house, a common store and a meeting hall have all been argued. One small room that opened only to the outside held a pile of clay sealings from jars and boxes, so goods were counted here. ' +
    'Remains: the ground floor is known from walls that stood under the burnt debris. The upper floor, the galleries, the posts of the porch and the slope of the roof are restored.',
  materials: ['sun-dried mud brick', 'fieldstone footings', 'timber posts, beams and door frames', 'flat fired clay roof tiles', 'slabs of schist', 'lime stucco and clay plaster'],
  modelledOn:
    'The House of the Tiles at Lerna, dug by John Caskey for the American School of Classical Studies between 1952 and 1958. Houses of the same plan stood at Akovitika in Messenia, on Aegina and at Thebes',
  influences: ['corridor-houses'],
  lookFor: [
    { label: 'Corridor and stair', note: 'A passage about a metre wide runs down each long side. The stair climbs inside it, so the rooms were kept clear.', at: [4.45, 1.9, -3.2] },
    { label: 'Roof of flat tiles', note: 'Plain squares of fired clay bedded in earth, with slabs of schist, a stone that splits thin, along the edge. They are among the oldest roof tiles known anywhere. The low slope is assumed.', at: [-3.4, 6.65, -6] },
    { label: 'Clay benches', note: 'Low benches ran along the outside of both long walls. People sat and waited here, by the most common guess.', at: [6.3, 0.45, -3] },
    { label: 'The great room', note: 'About 6.4 by 8 metres, with stucco worked smooth and marked off in panels. The porch before it is badly broken; its two posts are the excavator’s suggestion, and no bases were found.', at: [-1, 1.6, 6.3] },
    { label: 'Room of the sealings', note: 'A store with its own door to the outside. The clay lumps found here had closed jars and boxes and carry stamped patterns.', at: [-6.1, 1.9, 0.9] },
    { label: 'Thick walls', note: 'Close to a metre of mud brick on stone. That is more than a low house needs, and with the stairs it is the proof of an upper floor.', at: [0.4, 4.6, -0.3] },
  ],
  revisions: [
    { year: -2200, note: 'The house burnt. The debris was levelled into a low round mound about 19 metres across, ringed with rounded stones and covered with small ones. There is no grave under it. For two or three generations nobody built on it, which some take for respect; its excavator would not say whether it was honoured or cursed.' },
  ],
  build(b) {
    const cut = b.cutaway, mound = b.since(-2200);
    const earth = mix(P.earth, P.mudPlaster, 0.45), brick = mix(P.mudPlaster, P.mudbrick, 0.5), stone = P.fieldStone, wood = P.oak, st = P.stucco, tile = mix(P.terracotta, P.mudbrick, 0.35), schist = mix(P.slate, P.fieldStone, 0.35);
    yard(b, rect(-10.5, 10.5, -15, 16.5), earth);

    if (mound) {
      const R = 9.5, cz = -0.3, S = new Sheet(), K = new Sheet(), rnd = mulberry32(7);
      b.lathe([[R, 0], [R * 0.86, 0.42], [R * 0.62, 0.85], [R * 0.32, 1.15], [0, 1.25]], mix(earth, P.frescoRed, 0.16), { at: [0, 0.03, cz], segs: 28, jitter: false });
      for (let i = 0; i < 56; i++) {
        const a = (i / 56) * Math.PI * 2, x = Math.sin(a) * R, z = cz + Math.cos(a) * R, w = 0.62 + rnd() * 0.3, d = 0.42 + rnd() * 0.18, h = 0.3 + rnd() * 0.16, c = Math.cos(a), s = Math.sin(a);
        const o = (k: number, y: number): V3[] => ([[-1, 1], [1, 1], [1, -1], [-1, -1]] as const).map(([p, q]): V3 => [x + (c * p * w * k + s * q * d * k) / 2, y, z + (-s * p * w * k + c * q * d * k) / 2]);
        hull(S, o(1, 0), o(0.7, h));
      }
      for (let i = 0; i < 300; i++) {
        const a = i * 2.39996, q = Math.sqrt((i + rnd()) / 300) * 0.95, r = q * R, y = 0.03 + 1.25 * (1 - q * q * 0.98) * 0.94, e = 0.16 + rnd() * 0.16, x = Math.sin(a) * r, z = cz + Math.cos(a) * r;
        S.poly([x - e, y, z + e * 0.7], [x + e, y - 0.02, z + e], [x, y + 0.1, z]).poly([x + e, y - 0.02, z + e], [x, y - 0.02, z - e], [x, y + 0.1, z]).poly([x, y - 0.02, z - e], [x - e, y, z + e * 0.7], [x, y + 0.1, z]);
        if (i % 5 === 0) K.box(x + 0.6, y - 0.05, z, 0.42, 0.1, 0.38);
      }
      S.put(b, stone); K.put(b, tile);
      return;
    }

    // ---- the plan
    const G = 3.0, F = 0.28, U = 5.75, fl = 0.12, L = 1.1, zc = -0.27, zs = -6.3;
    const XO = 6.05, xa = 4.99, xb = 3.92, xc = 2.91, xd = -2.99, xe = -3.95, xf = -5.07;
    slab(b, rect(-XO, XO, -12.5, 12.5), 0, fl, tint(P.mudPlaster, -0.04));
    const W = (r: Rect, ops: Op[] = [], h = G, footing = 0.75) => wall(b, r, fl, h - fl, stone, { ops, upper: { from: footing, color: brick } });
    const lo = cut ? L : G;
    // the outer walls: the right-hand one is cut low from the stair forward
    W(rect(xa, XO, -12.5, zs), [hole('+x', -7.0, 1.15, 2.1)]); W(rect(xa, XO, zs, 12.5), [], lo);
    W(rect(-XO, xf, -12.5, 12.5), [hole('-x', 0.9, 0.95, 1.95)]);
    W(rect(xf, xa, -12.5, -11.65), [hole('-z', -0.2, 1.1, 2.1)]);
    // the walls of the corridors
    W(rect(xc, xb, -11.65, zs), [], G); W(rect(xc, xb, zs, zc), [], G); W(rect(xc, xb, zc, 11.6), [hole('+x', 1.0, 1.1, 2.1)], lo);
    W(rect(xe, xd, -10.6, zc), [], G); W(rect(xf, xd, 1.8, 3.08), [], G);
    W(rect(xe, xd, zc, 1.8), [], G);
    // the cross walls
    W(rect(xd, xc, -8.45, -7.55), [hole('+z', 1.9, 1.2, 2.1)]);
    W(rect(xe, xc, -1.28, zc), [hole('+z', 1.9, 1.2, 2.1)]);
    W(rect(xd, xc, 2.07, 3.08), [hole('+z', 1.9, 1.2, 2.1)], lo);
    W(rect(xf, xc, 9.52, 10.42), [hole('+z', -0.95, 2.45, 2.4)], lo);
    W(rect(-1.9 - 3.17, -3.1, 11.6, 12.5), [], lo); W(rect(1.2, xa, 11.6, 12.5), [], lo);
    for (const x of [-1.7, -0.2]) { b.cyl(0.15, cut ? L : G - 0.2, wood, { at: [x, fl, 12.05], segs: 8, jitter: false }); b.box(0.5, 0.12, 0.5, stone, { at: [x, fl, 12.05], jitter: false }); }
    if (!cut) slab(b, rect(-3.1, 1.2, 11.65, 12.45), G - 0.3, 0.3, wood);
    // wooden sheathing of the door jambs
    const jam = new Sheet();
    const jz = (p: number, z: number, w: number, h: number) => { for (const e of [-1, 1]) jam.box(p + (e * (w - 0.1)) / 2, fl, z, 0.12, h, 1.02); };
    jz(1.9, -8.0, 1.2, 2.1); jz(1.9, -0.77, 1.2, 2.1); jz(1.9, 2.57, 1.2, cut ? L - fl : 2.1); jz(-0.95, 9.97, 2.45, cut ? L - fl : 2.4); jz(-0.2, -12.08, 1.1, 2.1);
    for (const [z, x, w, h] of [[-7.0, 5.52, 1.15, 2.1], [0.9, -5.56, 0.95, 1.95]] as const) for (const e of [-1, 1]) jam.box(x, fl, z + (e * (w - 0.1)) / 2, 1.1, h, 0.12);
    jam.put(b, wood);

    // ---- floors, stucco and its panels
    slab(b, rect(xf, xc, 3.08, 9.52), fl, 0.04, st); slab(b, rect(xd, xc, -7.55, -1.28), fl, 0.04, tint(st, -0.05));
    const pl = new Sheet(), gr = new Sheet(), dark = tint(st, -0.24);
    pl.on('+x', xf, pane(6.3, fl, 6.44, G - fl - 0.05), 0.03);
    for (let i = 0; i < 4; i++) for (const [y, h] of [[0.55, 1.0], [1.7, 1.0]]) { const p = 4.0 + i * 1.55, a = p - 0.6, c = p + 0.6; for (const q of [pane(p, y, 1.2, 0.05), pane(p, y + h, 1.2, 0.05), pane(a, y, 0.05, h), pane(c, y, 0.05, h + 0.05)]) gr.on('+x', xf, q, 0.045); }
    pl.on('+z', 3.08, pane(-1.6, fl, 5.4, (cut ? L : G) - fl), 0.03);
    pl.put(b, st); gr.put(b, dark, { glow: false });

    // ---- the stair in the right-hand corridor, and the one across it
    b.stairs(xa - xb, G + F - fl, 5.0, 12, tint(P.mudPlaster, 0.04), { at: [(xa + xb) / 2, fl, -3.75], rotY: Math.PI, jitter: false });
    // ---- the store of the sealings, jars, a low table
    const box = new Sheet();
    for (const [x, z, h] of [[-4.6, 0.2, 0.5], [-4.6, 1.4, 0.4], [-4.15, 1.45, 0.4]] as const) box.box(x, fl, z, 0.5, h, 0.45);
    b.loose(() => { box.put(b, wood); });
    b.loose(() => {
      for (const [x, z, h] of [[-4.4, 3.9, 0.95], [-4.4, 4.9, 0.8], [2.3, 3.7, 0.9], [2.3, 8.8, 1.0], [1.4, 8.95, 0.75], [-2.4, 0.4, 0.9], [-2.4, 1.4, 0.8], [2.3, -6.9, 0.9]] as const)
        b.lathe([[h * 0.14, 0], [h * 0.36, h * 0.5], [h * 0.3, h * 0.78], [h * 0.17, h * 0.9], [h * 0.21, h]], tint(P.terracotta, -0.05), { at: [x, fl + 0.04, z], segs: 8 });
      b.box(1.5, 0.35, 0.7, tint(P.mudPlaster, 0.05), { at: [-0.8, fl + 0.04, 6.0], jitter: false });
    });

    // ---- the clay benches outside
    for (const s of [1, -1]) for (const [z0, z1] of s > 0 ? [[-12.5, -7.8], [-6.2, 0.6]] : [[-12.6, 0.2]]) { slab(b, s > 0 ? rect(XO, XO + 0.42, z0, z1) : rect(-XO - 0.42, -XO, z0, z1), 0, 0.42, tint(brick, 0.05)); }

    // ---- the upper floor: rooms in the middle, galleries over the corridors
    const zf = cut ? zc : 12.5, zr = cut ? zs : 12.5, fc = tint(P.mudPlaster, -0.02);
    slab(b, rect(xe, xb, -12.5, zf), G, F, fc);
    slab(b, rect(-XO, xe, -12.5, zf), G, F, fc);
    slab(b, rect(xb, XO, -12.5, -6.3), G, F, fc);
    if (!cut) { slab(b, rect(xb, XO, -1.25, 12.5), G, F, fc); slab(b, rect(xa, XO, -6.3, -1.25), G, F, fc); }
    const y1 = G + F, hu = U - y1;
    const up = (r: Rect, ops: Op[] = [], h = hu) => wall(b, r, y1, h, brick, { ops, solid: false });
    const win = (s: Op['s'], p: number) => op(s, p, 0.6, 0.7, 1.1, { color: tint(brick, -0.5) });
    up(rect(xe, xe + 0.75, -11.75, zf), [hole('-x', -10, 0.95, 1.95), win('-x', -5), win('-x', -3), ...(cut ? [] : [win('-x', 5), hole('-x', 8, 0.95, 1.95)])]);
    up(rect(xb - 0.75, xb, -11.75, zf), [win('+x', -10), win('+x', -4), hole('+x', -1.95, 0.95, 1.95), ...(cut ? [] : [win('+x', 5), hole('+x', 8, 0.95, 1.95)])]);
    up(rect(-XO, XO, -12.5, -11.75), [win('-z', -2), win('-z', 2)]);
    up(rect(xe + 0.75, xb - 0.75, -8.4, -7.65), [hole('+z', 1.7, 1, 1.95)]);
    up(rect(xe + 0.75, xb - 0.75, zc - 0.75, zc), [hole('+z', 1.7, 1, 1.95)]);
    if (!cut) { up(rect(-XO, XO, 11.75, 12.5), [win('+z', -2.4), win('+z', 0), win('+z', 2.4)]); }
    // parapets, posts and plates of the galleries
    for (const s of [1, -1]) {
      const z1 = s > 0 ? zr : zf, r = s > 0 ? rect(XO - 0.35, XO, -11.75, cut ? z1 : 11.75) : rect(-XO, -XO + 0.35, -11.75, cut ? z1 : 11.75);
      slab(b, r, y1, 0.85, brick);
      const post = new Sheet(), zEnd = cut ? z1 - 0.15 : 11.0;
      for (let z = -10.0; z <= zEnd + 0.01; z += 2.1) post.box(s * (XO - 0.18), y1 + 0.85, z, 0.2, U - 0.25 - y1 - 0.85, 0.2);
      if (cut) post.box(s * (XO - 0.18), y1 + 0.85, z1 - 0.1, 0.2, U - 0.25 - y1 - 0.85, 0.2);
      post.box(s * (XO - 0.18), U - 0.25, (r.z0 + r.z1) / 2, 0.3, 0.25, r.z1 - r.z0, true);
      post.put(b, wood);
    }

    // ---- the roof: gable walls, tiles in earth, schist along the edges
    const ry = (x: number) => U + 1.62 - Math.abs(x) * 0.265, ex = 6.6;
    const gab = (z: number, x0: number, x1: number, t: number) => b.extrude([[x0, U], [x1, U], [x1, ry(x1)], [0, ry(0)], [x0, ry(x0)]], t, brick, { at: [0, 0, z], jitter: false });
    gab(-12.5, -XO, XO, 0.6); gab(zc - 0.75, xe, xb, 0.75);
    if (!cut) gab(11.9, -XO, XO, 0.6);
    const T = new Sheet(), D = new Sheet(), H = new Sheet(), zb = -13.0;
    for (const s of [1, -1]) {
      const ze = cut ? (s > 0 ? zs : zc) : 13.0, q = (x: number, z: number, u = 0): V3 => [s * x, ry(x) + u, z];
      const face = (S: Sheet, x0: number, x1: number, z0: number, z1: number, u: number) => { const p = [q(x1, z1, u), q(x1, z0, u), q(x0, z0, u), q(x0, z1, u)]; S.poly(...(s > 0 ? p : p.reverse())); };
      face(T, 0, ex, zb, ze, 0.16);
      const n = 11, m = Math.round((ze - zb) / 0.62);
      for (let i = 1; i < n; i++) { const x = (ex * i) / n; const p = [q(x, ze, 0.16), q(x, ze, 0.215), q(x, zb, 0.215), q(x, zb, 0.16)]; D.poly(...(s > 0 ? p : p.reverse())); face(D, x - 0.05, x, zb, ze, 0.215); }
      for (let i = 1; i < m; i++) { const z = zb + ((ze - zb) * i) / m; face(D, 0.1, ex - 0.6, z - 0.025, z + 0.025, 0.175); }
      // edges
      face(H, ex - 0.55, ex + 0.12, zb, ze, 0.23); face(H, 0, ex, zb - 0.02, zb + 0.4, 0.225); if (!cut) face(H, 0, ex, ze - 0.4, ze + 0.02, 0.225);
      const e = [q(ex + 0.12, ze, 0), q(ex + 0.12, zb, 0), q(ex + 0.12, zb, 0.23), q(ex + 0.12, ze, 0.23)]; H.poly(...(s > 0 ? e : e.reverse()));
      for (const [z, f] of [[ze, 1], [zb - 0.02, -1]] as const) { const v = [q(0, z, 0), q(ex + 0.12, z, 0), q(ex + 0.12, z, 0.23), q(0, z, 0.23)]; (f > 0 && cut ? T : H).poly(...(s * f > 0 ? v : v.reverse())); }
      const un = [q(0, ze), q(0, zb), q(ex + 0.12, zb), q(ex + 0.12, ze)]; const U2 = new Sheet().poly(...(s > 0 ? un : un.reverse())); U2.put(b, wood);
    }
    T.put(b, tile); D.put(b, tint(tile, -0.09)); H.put(b, schist);
    b.box(0.5, 0.12, (cut ? zs : 13) - zb, tint(tile, 0.03), { at: [0, ry(0) + 0.13, ((cut ? zs : 13) + zb) / 2], jitter: false });
    // rafters over the open galleries
    const raf = new Sheet();
    for (let z = -11; z < (cut ? zc : 12); z += 1.4) for (const s of [1, -1]) if (s < 0 || !cut || z < zs) raf.box(s * 6.3, ry(6.3) - 0.16, z, 0.6, 0.14, 0.14, true);
    raf.put(b, wood);
    const f = new Flat(); f.rect(tint(earth, 0.06), 0, -2.6, 0.8, 12.5, 16); f.put(b, [0, 0.075, 0]);
    b.box(1.5, 0.2, 1.0, stone, { at: [-0.9, 0.02, 13.6], rotY: 0.2, jitter: false });
    b.light([-1, 0, 6], 4, 0xffb868);
  },
};
