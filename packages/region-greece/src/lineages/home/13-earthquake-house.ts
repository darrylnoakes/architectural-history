import { P, mix, roofTank, tint, type BuildingDef } from '@ah/kit';
import { Q, bed, block, bx, door, flats, flight, floors, hand, maybe, onPlane, oneOf, paving, railing, shuttered, size, table, trait, washing, yardWall, type Rect } from './shared';

/** About 1930: one storey on a high basement, a concrete frame showing at the corners, a porch and a front garden. */
export const earthquakeHouse: BuildingDef = {
  id: 'earthquake-house',
  name: 'House after the earthquake',
  style: 'Reinforced concrete, 1930s',
  date: 'about 1930',
  summary:
    'On 22 April 1928 an earthquake destroyed over 2,000 houses in Corinth and the towns near it. The state set up a body to rebuild them, led by Bishop Damaskinos. It built on borrowed money, which the owners were to pay back over 46 years. ' +
    'Greece’s first earthquake code, of November 1928, was written for Corinth and Loutraki. It asked for bands to tie the walls together below and above the windows. ' +
    'In January 1931 another shock hit the district. The new houses stood, while more than 200 older ones in the villages fell or could not be lived in.',
  materials: ['reinforced concrete', 'stone or brick walls', 'render', 'pressed roof tiles', 'iron'],
  lookFor: [
    { label: 'Concrete frame', note: 'Posts at the corners and a beam round the top hold the walls together when the ground shakes. The model lets them stand out a little.', at: [4.8, 2.6, 3.65] },
    { label: 'Low and compact', note: 'One floor and a plain rectangle: the less there is above, the less there is to fall.', at: [-3.3, 3.2, 3.55] },
    { label: 'Porch', note: 'Two square posts and a slab over the steps. Its form is assumed.', at: [0, 3.9, 5.0] },
    { label: 'Iron gate and front garden', note: 'The house no longer stands on the street line but behind a low wall and flowers.', at: [0, 0.9, 7.4] },
  ],
  modelledOn:
    'Generic. The code, the rebuilding body and the behaviour of its houses in 1931 are recorded, but no drawing of a standard house was found. The plan, the porch and the garden follow small Greek town houses of the 1930s in general.',
  revisions: [
    { year: 1965, note: 'A second floor in concrete frame and brick, for a married son or daughter. Iron rods are left standing on the roof for a third floor that may never come. The change is typical of the time and assumed here.' },
  ],
  build(b) {
    const s = hand(b), cut = b.cutaway, late = b.since(1965), X = 4.75, zb = -5.3, zf = 3.5, B = 1.15, H = B + 3.1, T = late ? H + 0.2 : 0, H2 = T + 2.95;
    const wall = oneOf(b, 'wall', [P.concreteWhite, mix(P.concreteWhite, P.intonacoOchre, 0.4), mix(P.concreteWhite, P.intonacoRose, 0.3), P.whiteRender]), frame = mix(P.concrete, wall, 0.35), base = mix(P.concrete, P.porosStone, 0.35), shut = oneOf(b, 'shut', [P.shutterGreen, 0x6b5a44, 0x55707f, 0x8a9a8c]), flat = !b.variant ? false : trait(b, 'roof') < 0.35, Hw = cut && !late ? H - 1.1 : H, floor = P.terrazzo;

    bx(b, -X - 0.05, X + 0.05, 0, B, zb - 0.05, zf + 0.05, base);
    block(b, -X, X, B, Hw, zb, zf, wall, { open: cut && !late, t: 0.3, inside: P.limewash, floor });
    // one storey's windows, posts and beam; `top` is where it stops
    const storey = (y: number, top: number, full: number, w: number, open: boolean) => {
      const wh = Math.min(1.45, top - y - 0.85 - 0.12);
      onPlane(b, '+z', zf, (u) => { shuttered(b, [[u(-3.0), y + 0.85, 1.15, wh], [u(3.0), y + 0.85, 1.15, wh]], shut, w, { shut: maybe(b, `sh${y > 3}`, 0.4, false) ? [1] : [] }); });
      onPlane(b, '-z', zb, (u) => { shuttered(b, [[u(-3.0), y + 0.85, 1.0, wh], [u(3.0), y + 0.85, 1.0, wh]], shut, w); });
      for (const f of [1, -1] as const) onPlane(b, f > 0 ? '+x' : '-x', f * X, (u) => shuttered(b, [[u(-2.6), y + 0.95, 0.9, wh - 0.15], [u(1.6), y + 0.95, 0.9, wh - 0.15]], shut, w, { shut: [f > 0 ? 0 : 1] }));
      for (const x of [X, -X]) for (const z of [zf, zb]) bx(b, x - 0.17, x + 0.17, y, top, z - 0.17, z + 0.17, frame);
      if (!open) { for (const z of [zf, zb]) bx(b, -X - 0.06, X + 0.06, full - 0.32, full, z - 0.06, z + 0.06, frame); for (const x of [X, -X]) bx(b, x - 0.06, x + 0.06, full - 0.32, full, zb, zf, frame); }
      for (const z of [zf, zb]) bx(b, -X - 0.05, X + 0.05, y + 0.68, y + 0.8, z - 0.05, z + 0.05, frame);
    };
    storey(B, Hw, H, P.whiteRender, cut && !late);
    // basement: small barred windows
    const cell: Rect[] = [[-3.0, 0.4, 0.8, 0.4], [3.0, 0.4, 0.8, 0.4]];
    for (const [f, z] of [['+z', zf], ['-z', zb]] as const) onPlane(b, f, z, () => { flats(b, cell, P.windowDark, 0.07); flats(b, cell.flatMap(([u, v, , h]): Rect[] => [-0.2, 0, 0.2].map((k): Rect => [u + k, v, 0.04, h])), P.iron, 0.085); });
    onPlane(b, '-z', zb, (u) => door(b, u(0), B, 0.9, Math.min(2.05, Hw - B - 0.18), { leaf: shut, jamb: P.whiteRender, jw: 0.1 }));
    flight(b, 1.2, B, 1.5, 6, base, [0, 0, zb - 1.55], Math.PI);

    // ---- the porch on its two posts, the steps, the front door
    bx(b, -1.45, 1.45, 0, B, zf, zf + 1.5, base);
    floors(b, [[-1.4, 1.4, zf, zf + 1.45]], B + 0.015, floor);
    flight(b, 1.7, B, 1.55, 6, tint(base, 0.03), [0, 0, zf + 3.05]);
    for (const f of [1, -1]) { bx(b, f * 1.27 - 0.13, f * 1.27 + 0.13, B, B + 2.45, zf + 1.17, zf + 1.43, frame); railing(b, [f * 1.4, zf + 0.05], [f * 1.4, zf + 1.2], B, 0.85, P.iron, 0.16); }
    bx(b, -1.6, 1.6, B + 2.45, B + 2.68, zf - 0.02, zf + 1.65, frame);
    onPlane(b, '+z', zf, () => { door(b, 0, B, 1.05, Math.min(2.1, Hw - B - 0.18), { leaf: oneOf(b, 'leaf', [P.oakDark, shut, 0x5a3326]), jamb: P.whiteRender, jw: 0.12 }); flats(b, [[-0.26, B + 1.0, 0.3, 0.85], [0.26, B + 1.0, 0.3, 0.85]], P.windowDark, 0.075); });
    b.light([0, B + 2.2, zf + 0.7], 2.2);

    // ---- roof or, later, the second floor
    if (!late && !cut) {
      if (flat) { bx(b, -X - 0.35, X + 0.35, H, H + 0.2, zb - 0.35, zf + 0.35, frame); for (const [x0, x1, z0, z1] of [[-X - 0.3, X + 0.3, zf + 0.12, zf + 0.3], [-X - 0.3, X + 0.3, zb - 0.3, zb - 0.12], [-X - 0.3, -X - 0.12, zb, zf], [X + 0.12, X + 0.3, zb, zf]] as Rect[]) bx(b, x0, x1, H + 0.2, H + 0.7, z0, z1, wall); }
      else {
        bx(b, -X - 0.3, X + 0.3, H, H + 0.12, zb - 0.3, zf + 0.3, frame);
        b.tileRoof(X * 2, zf - zb, 1.6, P.marseillesTile, { at: [0, H + 0.15, (zb + zf) / 2], form: 'hip', system: 'corinthian', detail: 'low', overhang: 0.35, cover: tint(P.marseillesTile, 0.015) });
      }
      bx(b, s * 2.6 - 0.25, s * 2.6 + 0.25, H + 0.1, H + 2.0, -3.6, -3.1, wall);
    }
    // the rooms of the floor that is open: a hall, two rooms on each side
    const rooms = (y: number, top: number, modern: boolean) => {
      const z0 = zb + 0.3, z1 = zf - 0.3, zc = -0.9;
      for (const f of [1, -1]) {
        bx(b, f * 1.1 - 0.06, f * 1.1 + 0.06, y, top, z0, -2.9, P.limewash);
        bx(b, f * 1.1 - 0.06, f * 1.1 + 0.06, y, top, -2.05, 1.0, P.limewash);
        bx(b, f * 1.1 - 0.06, f * 1.1 + 0.06, y, top, 1.85, z1, P.limewash);
        bx(b, Math.min(f * 1.1, f * (X - 0.3)), Math.max(f * 1.1, f * (X - 0.3)), y, top, zc - 0.06, zc + 0.06, P.limewash);
      }
      table(b, s * 2.8, 1.3, 1.4, 0.9, y, 0.74, modern ? 0xc9b48a : P.oakDark);
      b.loose(() => { for (const e of [-0.75, 0.75]) for (const k of [-0.4, 0.4]) bx(b, s * 2.8 + k - 0.18, s * 2.8 + k + 0.18, y, y + 0.45, 1.3 + e - 0.18, 1.3 + e + 0.18, modern ? 0x9a4a3a : P.pine); });
      bed(b, -s * 4.35, -s * 2.9, 0.9, 2.9, y, modern ? 0xd8a03c : 0x8a3f35, '+z', P.oakDark);
      bed(b, -s * 4.35, -s * 3.4, z0 + 0.1, z0 + 2.0, y, 0x5f7f8c, '-z', P.oakDark);
      // kitchen
      bx(b, s * 1.5, s * 4.4, y, y + 0.88, z0 + 0.02, z0 + 0.6, P.whiteRender);
      floors(b, [[s * 1.5, s * 4.4, z0 + 0.02, z0 + 0.6]], y + 0.895, P.marble);
      if (modern) b.loose(() => { bx(b, s * 3.75, s * 4.4, y, y + 1.4, -2.6, -2.0, 0xe8e6df); });
      else b.loose(() => { bx(b, s * 3.8, s * 4.4, y, y + 1.1, -2.6, -1.9, P.castIron); });
    };
    if (cut && !late) rooms(B + 0.05, Hw, false);

    // ---- front garden, wall and gate
    paving(b, -0.7, 0.7, zf + 3.05, 7.5, 0.03, tint(P.concrete, 0.04), 1.4);
    for (const f of [1, -1]) {
      const e = f * 5.5;
      yardWall(b, Math.min(f * 0.85, e), 7.6, Math.max(f * 0.85, e), 7.6, 0.6, base, { t: 0.25, key: `f${f}` });
      railing(b, [f * 0.95, 7.6], [f * 5.4, 7.6], 0.58, 0.6, P.iron, 0.3);
      bx(b, f * 0.9 - 0.17, f * 0.9 + 0.17, 0, 1.45, 7.43, 7.77, frame);
      yardWall(b, e, zb - 2.2, e, 7.7, 0.95, base, { t: 0.22, key: `g${f}` });
      floors(b, [[Math.min(f * 1.9, f * 5.1), Math.max(f * 1.9, f * 5.1), 4.6, 7.2]], 0.025, mix(P.earth, P.terraRossa, 0.4));
      b.lasting(() => { for (let i = 0; i < 3; i++) b.blob(0.32, oneOf(b, `fl${f}${i}`, [0xb8475a, P.leaf, 0xd97b4a, P.oliveLeaf]), { at: [f * (2.4 + i * 1.05), 0.28, 6.5 - (i % 2) * 0.9], detail: 0, ...Q }); });
    }
    b.group({ at: [-0.72, 0, 7.6], rotY: 0.9 }, () => railing(b, [0, 0], [1.4, 0], 0.1, 1.2, P.iron, 0.17, 0.035));
    if (maybe(b, 'tree', 0.75)) b.tree(3.0, { at: [s * 3.9, 0, 5.7], kind: 'round', color: oneOf(b, 'tc', [P.citrusLeaf, P.oliveLeaf, 0x5f7a3a]) });
    yardWall(b, -5.5, -7.6, 5.5, -7.6, 1.1, base, { t: 0.22, key: 'back' });
    if (maybe(b, 'wash', 0.6)) washing(b, [s * 1.4, 1.95, -6.7], [s * 4.8, 1.95, -6.6], [0xf0ead8, 0x9a4a3a, 0x5f7f8c], 'w', 1.9);

    if (late) {
      // the slab of the first floor, a second floor on it with a balcony, and the rods left for a third
      const V = cut ? T + 1.95 : H2, w2 = oneOf(b, 'w2', [P.whiteRender, P.concreteWhite, tint(wall, 0.03)]);
      bx(b, -X - 0.12, X + 0.12, H, T, zb - 0.12, zf + 0.12, P.concrete);
      block(b, -X, X, T, V, zb, zf, w2, { open: cut, t: 0.25, inside: P.limewash, floor });
      storey(T, V, H2, P.whiteRender, cut);
      bx(b, -2.0, 2.0, H, T, zf + 0.1, zf + 1.3, P.concrete);
      railing(b, [-1.95, zf + 1.25], [1.95, zf + 1.25], T, 0.95, P.iron, 0.26);
      for (const f of [1, -1]) railing(b, [f * 1.95, zf + 0.05], [f * 1.95, zf + 1.25], T, 0.95, P.iron, 0.26);
      onPlane(b, '+z', zf, () => { flats(b, [[0, T, 1.5, V - T > 2.3 ? 2.2 : 1.75]], P.whiteRender, 0.03); flats(b, [[-0.33, T + 0.08, 0.6, V - T > 2.3 ? 2.0 : 1.6], [0.33, T + 0.08, 0.6, V - T > 2.3 ? 2.0 : 1.6]], P.windowDark, 0.05); });
      // an outside stair down the back
      flight(b, 1.0, T - B, 3.9, 13, P.concrete, [-s * 0.7 + s * 4.4, B, zb - 0.65], s * Math.PI / 2);
      bx(b, -s * 0.2 - 0.6, -s * 0.2 + 0.6, T - 0.16, T, zb - 1.15, zb - 0.1, P.concrete);
      onPlane(b, '-z', zb, (u) => door(b, u(-s * 0.2), T, 0.9, 1.75, { leaf: shut, jamb: P.whiteRender, jw: 0.1 }));
      if (cut) rooms(T + 0.05, V, true);
      else {
        bx(b, -X - 0.3, X + 0.3, H2, H2 + 0.2, zb - 0.3, zf + 0.3, P.concrete);
        for (const x of [X - 0.2, 0, -X + 0.2]) for (const z of [zf - 0.2, zb + 0.2]) {
          bx(b, x - 0.15, x + 0.15, H2 + 0.2, H2 + 0.55, z - 0.15, z + 0.15, P.concreteRaw);
          for (const e of [1, -1]) b.beam([x + e * 0.09, H2 + 0.5, z + e * 0.09], [x + e * 0.13, H2 + 1.45, z + e * 0.06], 0.035, 0.035, P.rust, Q);
        }
        roofTank(b, [s * 2.4, H2 + 0.2, -2.6]);
      }
    }
    b.collider(X * 2, zf - zb, { at: [0, 0, (zf + zb) / 2] });
    b.collider(2.9, 3.0, { at: [0, 0, zf + 1.5] });
    for (const f of [1, -1]) { b.collider(4.7, 0.3, { at: [f * 3.2, 0, 7.6] }); b.collider(0.3, 15.2, { at: [f * 5.5, 0, 0] }); }
    b.collider(11, 0.3, { at: [0, 0, -7.6] });
  },
};
