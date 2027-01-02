import { P, tint, mix, type BuildingDef, type Builder, type Vec3 } from '@ah/kit';
import { shadeTree } from '../../thin';
import { addTris, prism, quad } from './shared';

// A hexagon in plan with a corner pointing to the front (+Z); the three steel beams of the tripod
// rise from corners 0, 2 and 4 (front, back right, back left) along the ridges of the roof.
const R0 = 11.8; // centre to corner of the base
const BASE_H = 3.4; // the concrete base
const APEX = 19.2; // apex of the translucent roof
const CANOPY = 4.2; // how far the entrance canopy reaches out beyond the front corner

/** The base is not a regular hexagon: the three corners between the beams are drawn in. */
const rad = (k: number) => (((k % 6) + 6) % 2 === 0 ? R0 : R0 * 0.84);
const corner = (k: number, r = rad(k)): [number, number] => {
  const a = (k * Math.PI) / 3;
  return [r * Math.sin(a), r * Math.cos(a)];
};
/** A point on ridge k at distance r from the centre, lifted `up` above the roof. */
const ridge = (k: number, r: number, up = 0): Vec3 => {
  const [x, z] = corner(k, r);
  return [x, BASE_H + (rad(k) - r) * ((APEX - BASE_H) / rad(k)) + up, z];
};
/** A point a fraction f of the way up ridge k. */
const ridgeF = (k: number, f: number, up = 0): Vec3 => ridge(k, rad(k) * (1 - f), up);

/** A point in the middle of the face between ridges k and k + 1, a fraction f of the way up, just outside it. */
function faceAt(k: number, f: number): Vec3 {
  const a = ridgeF(k, f);
  const c = ridgeF(k + 1, f);
  const m: Vec3 = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2 + 0.4, (a[2] + c[2]) / 2];
  const l = Math.hypot(m[0], m[2]) || 1;
  return [m[0] + (m[0] / l) * 0.5, m[1], m[2] + (m[2] / l) * 0.5];
}

/** A seven-branched lamp standing on a beam at p. */
function menorah(b: Builder, p: Vec3, color: number, rotY: number) {
  b.group({ at: p, rotY }, () => {
    b.box(0.09, 0.55, 0.09, color, { jitter: false });
    b.box(0.86, 0.07, 0.07, color, { at: [0, 0.55, 0], jitter: false });
    for (let i = 0; i < 7; i++) b.box(0.05, i === 3 ? 0.42 : 0.32, 0.05, color, { at: [-0.39 + i * 0.13, 0.6, 0], jitter: false });
  });
}

export const modernSynagogue: BuildingDef = {
  id: 'modern-synagogue',
  name: 'Synagogue',
  style: 'Organic modernism',
  date: '1959',
  summary:
    'Jewish families from eastern Europe had come with the same tide of immigrants as the mill hands, many as peddlers and storekeepers; by the 1950s their children were moving out to the suburbs and building anew there, as everyone else was. ' +
    'At Elkins Park outside Philadelphia, Frank Lloyd Wright gave one such congregation the building this one follows: a mountain of light for a people who received their law on a mountain. ' +
    'A tripod of three great steel beams carries walls of wire glass outside and corrugated plastic within, so that the whole hall glows by day and shines like a lantern at night, over a hexagonal base of buff concrete. ' +
    'There is no tower and no cross; the only signs are the seven-branched lamps that climb the beams.',
  materials: ['steel', 'wire glass', 'corrugated fibreglass', 'reinforced concrete', 'aluminium'],
  modelledOn:
    'Beth Sholom Synagogue, Elkins Park, near Philadelphia, by Frank Lloyd Wright with Rabbi Mortimer J. Cohen, built 1954 to 1959. Taken from it are the tripod of beams, the translucent pyramid, the hexagonal concrete base, the triangular entrance canopy and the lamps on the beams. ' +
    'Reduced from about 53 m across and 30 m high to about 24 m and 21 m.',
  lookFor: [
    { label: 'Translucent roof', note: 'Two skins, wire glass outside and plastic inside with air between: soft daylight in, and a glow out after dark.', at: faceAt(0, 0.35) },
    { label: 'Steel tripod', note: 'Three beams lean together like the poles of a tent and carry the whole roof, so the hall inside has no columns.', at: ridge(2, 7.0, 1.1) },
    { label: 'Seven-branched lamps', note: 'Seven lamps of seven branches climb each beam, after the menorah of the Temple in Jerusalem.', at: ridge(0, 6.0, 1.6) },
    { label: 'Entrance canopy', note: 'A triangle of concrete over the doors, which Wright called the hands of the rabbi held out in blessing.', at: [0, BASE_H - 0.2, R0 + CANOPY * 0.55] },
    { label: 'Hexagonal base', note: 'Buff concrete sloping inward, holding the smaller halls; Wright liked to build on the triangle and the hexagon.', at: [(corner(2)[0] + corner(3)[0]) / 2 + 0.5, 1.8, (corner(2)[1] + corner(3)[1]) / 2 - 0.3] },
  ],
  build(b) {
    const concrete = b.pick([mix(P.concrete, P.sand, 0.45), mix(P.concreteWhite, P.sand, 0.35)]);
    const steel = b.pick([P.concreteDark, tint(P.steel, -0.05)]);
    const skin = mix(P.glass, P.white, 0.72);
    const rib = mix(P.aluminium, P.white, 0.3);
    const lamp = P.aluminium;

    // ---------------- the concrete base: a hexagon, its walls leaning in, with a cap
    const hexAt = (grow: number) => [0, 1, 2, 3, 4, 5].map((k) => corner(k, rad(k) + grow));
    for (let k = 0; k < 6; k++) {
      // the walls lean in a little: each face is a slab from the outer foot to the inner top
      const [a0, a1] = [corner(k, rad(k) + 0.45), corner(k + 1, rad(k + 1) + 0.45)];
      const [b0, b1] = [corner(k, rad(k)), corner(k + 1, rad(k + 1))];
      const t0: number[] = [];
      quad(t0, [a0[0], 0, a0[1]], [a1[0], 0, a1[1]], [b1[0], BASE_H - 0.3, b1[1]], [b0[0], BASE_H - 0.3, b0[1]]);
      addTris(b, t0, concrete);
    }
    prism(b, hexAt(0.15), BASE_H - 0.3, 0.3, tint(concrete, 0.04));
    // a band of windows low in the base on the four back faces
    for (const k of [1, 2, 3, 4]) {
      const [x0, z0] = corner(k, rad(k) + 0.2);
      const [x1, z1] = corner(k + 1, rad(k + 1) + 0.2);
      const a = Math.atan2(z0 - z1, x1 - x0) ;
      b.panel(Math.hypot(x1 - x0, z1 - z0) * 0.62, 0.9, P.glassDark, { at: [(x0 + x1) / 2, 1.5, (z0 + z1) / 2], facing: a, depth: 0.05 });
    }

    // ---------------- the translucent pyramid: six faces with horizontal ribs
    const t: number[] = [];
    const apex: Vec3 = [0, APEX, 0];
    for (let k = 0; k < 6; k++) {
      const [x0, z0] = corner(k);
      const [x1, z1] = corner(k + 1);
      t.push(...apex, ...([x0, BASE_H, z0] as Vec3), ...([x1, BASE_H, z1] as Vec3));
    }
    addTris(b, t, skin, { mat: 'glass', jitter: false });
    const rt: number[] = [];
    for (let k = 0; k < 6; k++) {
      for (let i = 1; i <= 6; i++) {
        const f = i / 7.3;
        const p0 = ridgeF(k, f, 0.02);
        const p1 = ridgeF(k + 1, f, 0.02);
        const q0 = ridgeF(k, f, 0.16);
        const q1 = ridgeF(k + 1, f, 0.16);
        quad(rt, p0, p1, q1, q0);
      }
      // the edge between faces
      quad(rt, ridgeF(k, 0, 0), ridgeF(k, 0.97, 0), ridgeF(k, 0.97, 0.2), ridgeF(k, 0, 0.2));
    }
    addTris(b, rt, rib, { jitter: false });

    // ---------------- the three beams of the tripod, on concrete piers at the corners
    for (const k of [0, 2, 4]) {
      const a = (k * Math.PI) / 3;
      const [px, pz] = corner(k, R0 + 1.3);
      b.box(1.5, 2.4, 1.5, concrete, { at: [px, 0, pz], rotY: a });
      b.beam(ridge(k, R0 + 1.9, 0.55), ridge(k, 0.9, 0.55), 1.0, 1.2, steel);
      for (let i = 0; i < 7; i++) {
        const r = R0 - 1.2 - i * ((R0 - 2.6) / 6.5);
        menorah(b, ridge(k, r, 1.1), lamp, a + Math.PI / 2);
      }
    }
    // the cap where the beams meet: a small aluminium pyramid on three sides
    b.cone(1.5, 2.2, rib, { at: [0, APEX - 0.6, 0], segs: 3 });
    b.cyl(0.06, 1.4, rib, { at: [0, APEX + 1.5, 0], segs: 4 });

    // ---------------- the entrance at the front corner: a triangular canopy over glass doors
    const fz = R0;
    const cy = BASE_H - 0.55;
    b.extrude([[-4.4, 0], [4.4, 0], [0, CANOPY + 0.6]], 0.35, concrete, { at: [0, cy, fz - 0.4], rot: [Math.PI / 2, 0, 0] });
    for (const s of [1, -1]) {
      // doors on the two faces either side of the corner
      const fa = s * (Math.PI / 6);
      const [cx0, cz0] = corner(0);
      const [cx1, cz1] = corner(s > 0 ? 1 : 5);
      const mx = cx0 + (cx1 - cx0) * 0.2;
      const mz = cz0 + (cz1 - cz0) * 0.2;
      b.panel(2.4, 2.4, mix(P.glassDark, P.bronze, 0.3), { at: [mx + Math.sin(fa) * 0.45, 0, mz + Math.cos(fa) * 0.45], facing: fa, depth: 0.08 });
    }
    b.box(5.0, 0.04, 20 - fz - 1.0, P.paving, { at: [0, 0, (fz + 1.0 + 20) / 2], jitter: false });

    // ---------------- grounds: lawn, low planting, a lamp at two corners of the base
    for (const [x, z, h] of [[-8.8, 14.5, 8.0], [9.0, 15.5, 7.5], [-8.8, -15.0, 8.5], [9.0, -15.5, 8]] as [number, number, number][]) {
      shadeTree(b, h, { at: [x, 0, z], kind: x < 0 ? 'round' : 'conifer' });
    }
    for (const k of [5, 1]) {
      const [x, z] = corner(k, rad(k) + 1.4);
      b.blob(0.9, P.hedge, { at: [x, 0.5, z], stretch: [2.2, 0.8, 1.2], rotY: (k * Math.PI) / 3 });
    }

    b.collider(R0 * 1.75, R0 * 1.5, { at: [0, 0, 0] });
    b.collider(R0 * 1.0, R0 * 1.0, { at: [0, 0, 0], rotY: Math.PI / 4 });
  },
};
