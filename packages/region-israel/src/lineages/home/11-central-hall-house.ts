import { P, citrusTree, datePalm, mix, solarHeater, tint, type BuildingDef, type Vec3 } from '@ah/kit';
import { Mesh, Q, SHADE, archFlats, archFrame, bx, flats, flight, floors, hand, jar, lampNiche, maybe, onPlane, oneOf, paving, shuttered, size, stoneSkin, trait, washing, waterTank, type Rect } from './shared';

/** An iron railing along x at plane z: thin uprights and two rails, two triangles each. */
function railing(b: Parameters<BuildingDef['build']>[0], x0: number, x1: number, y: number, z: number, h: number, color: number, step = 0.22, side = false): void {
  const m = new Mesh(), n = Math.max(1, Math.round((x1 - x0) / step)), p = (u: number, v: number): Vec3 => (side ? [z, y + v, u] : [u, y + v, z]);
  const q = (a: number, c: number, v0: number, v1: number) => m.quad(p(a, v0), p(c, v0), p(c, v1), p(a, v1));
  for (let i = 0; i <= n; i++) { const u = x0 + ((x1 - x0) * i) / n; q(u - 0.015, u + 0.015, 0, h); }
  q(x0, x1, h - 0.05, h);
  q(x0, x1, 0.06, 0.1);
  m.add(b, color);
}

/** About 1895: a square house round a central hall, with three arches, a balcony and a red tiled roof. */
export const centralHallHouse: BuildingDef = {
  id: 'central-hall-house',
  name: 'Central-hall house',
  style: 'Late Ottoman',
  date: 'about 1895',
  summary:
    'Orange money and the railway of 1892 bring a new kind of house to the edge of the old towns. It turns its back on the walled yard: four straight fronts of sawn stone, windows on every side and a tall red roof to be seen from afar. ' +
    'Upstairs a wide hall, the liwan, runs from front to back with two rooms on each side, and lights itself through three tall arches over an iron balcony. ' +
    'The plan spread down the coast from Beirut. The ground floor is still vaulted, and serves as a store or a shop.',
  materials: ['sawn limestone and kurkar', 'iron', 'timber', 'Marseilles roof tiles'],
  lookFor: [
    { label: 'Triple arch', note: 'The sign of the central hall behind. In grand houses it has coloured glass; here there is plain glass in timber frames.', at: [0, 6.6, 4.8] },
    { label: 'Marseilles tiles', note: 'Machine-made in the south of France, interlocking and light, and landed at Jaffa by the shipload.', at: [2.4, 9.6, 1.6] },
    { label: 'Iron balcony', note: 'Bars and brackets bought ready made. The family sits out over the street, which no older house here allowed.', at: [0, 4.8, 5.9] },
    { label: 'Louvred shutters', note: 'Slats keep out the sun and let the air through.', at: [-3.9, 6.0, 4.8] },
    { label: 'Shop', note: 'A wide door under a flat arch lets the vaulted ground floor to a trader.', at: [3.6, 1.7, 4.8] },
  ],
  modelledOn: 'Generic, from houses of about 1880 to 1914 in Jaffa, Haifa, Ramla and Lod.',
  influences: ['central-hall', 'marseilles-tiles'],
  revisions: [
    { year: 1925, note: 'By about 1925 there are electric wires, and a concrete stair at the back so that the upper floor can be let by itself.' },
    { year: 1950, note: 'In July 1948 Israeli forces took the town, and on the army’s order most of its Arab inhabitants, this family among them, were expelled eastwards. In 1949 the state let the house, room by room, to immigrant families from Bulgaria and North Africa. By 1950 half the balcony is boarded in as a kitchen and a second kitchen leans on the back wall.' },
    { year: 1980, note: 'By about 1980 there are solar water heaters and tanks on a steel frame behind the ridge, and part of the garden is paved for a car.' },
  ],
  build(b) {
    const s = hand(b), X = 5.5, zb = -6.6, zf = 4.6, g = 3.9, up = size(b, 'up', 3.9, 4.4, 4.2), H = g + up, W = X * 2, D = zf - zb, zc = (zf + zb) / 2;
    const stone = oneOf(b, 'stone', [mix(P.kurkarSandstone, P.mizziLimestone, 0.55), P.mizziLimestone, mix(P.kurkarSandstone, P.mizziLimestone, 0.2), tint(P.melekeLimestone, -0.04)]);
    const trim = tint(P.melekeLimestone, 0.0), joint = tint(stone, -0.055), shut = oneOf(b, 'shut', [P.shutterBlueLevant, P.doorGreenLevant, P.shutterBlueLevant, tint(P.shutterBlueLevant, -0.08)]), iron = P.iron;
    const lay = { stone: 1.25, course: 0.53, rough: 0.12, off: 0.012 };

    // ---- the block
    bx(b, -X, X, 0, H, zb, zf, joint);
    onPlane(b, '+z', zf, () => stoneSkin(b, -X + 0.35, X - 0.35, 0.3, H - 0.1, stone, { ...lay, key: 'f' }));
    onPlane(b, '-z', zb, () => flats(b, [[0, 0.3, W, H - 0.4]], stone, 0.012));
    for (const f of ['+x', '-x'] as const) onPlane(b, f, f === '+x' ? X : -X, (u) => flats(b, [[u(zc), 0.3, D, H - 0.4]], stone, 0.012));
    bx(b, -X - 0.06, X + 0.06, 0, 0.35, zb - 0.06, zf + 0.06, tint(stone, -0.07));
    bx(b, -X - 0.05, X + 0.05, g - 0.12, g + 0.08, zb - 0.05, zf + 0.05, trim);
    // corner stones, long and short in turn
    for (const f of ['+z', '-z'] as const) onPlane(b, f, f === '+z' ? zf : zb, () => {
      const r: Rect[] = [];
      for (let i = 0; i < 14; i++) for (const e of [1, -1]) { const w = i % 2 ? 0.34 : 0.58; r.push([e * (X - w / 2), 0.38 + (i * (H - 0.55)) / 14, w, (H - 0.55) / 14 - 0.05]); }
      flats(b, r, trim, 0.03);
    });

    // ---- the roof: four slopes of red tile with a boarded eave
    const rise = size(b, 'rise', 2.4, 3.0, 2.7), tile = oneOf(b, 'tile', [P.marseillesTile, tint(P.marseillesTile, -0.03), mix(P.marseillesTile, P.romanTile, 0.5)]);
    b.group({ at: [0, H, zc] }, () => {
      const e = 0.4, x = X + e, z = D / 2 + e, M = [new Mesh(), new Mesh()], E = new Mesh(), n = 7, top: Vec3 = [0, rise, 0];
      const c: Vec3[] = [[-x, 0, z], [x, 0, z], [x, 0, -z], [-x, 0, -z]], mixv = (p: Vec3, q: Vec3, k: number): Vec3 => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
      for (let i = 0; i < 4; i++) {
        const p = c[i], q = c[(i + 1) % 4];
        for (let k = 0; k < n; k++) {
          const l0 = mixv(p, top, k / n), r0 = mixv(q, top, k / n), l1 = mixv(p, top, (k + 1) / n), r1 = mixv(q, top, (k + 1) / n);
          if (k === n - 1) M[k % 2].tri(l0, r0, top); else M[k % 2].quad(l0, r0, r1, l1);
        }
        E.quad([p[0], -0.16, p[2]], [q[0], -0.16, q[2]], q, p);
      }
      E.quad([-x, -0.16, -z], [x, -0.16, -z], [x, -0.16, z], [-x, -0.16, z]);
      M[0].add(b, tile); M[1].add(b, tint(tile, -0.025)); E.add(b, P.white);
      for (const p of c) b.beam([p[0], 0.04, p[2]], [0, rise + 0.04, 0], 0.16, 0.12, tint(tile, 0.04), Q);
    });

    // ---- upstairs: three arches on a balcony, a shuttered window to each side
    const wy = g + 1.0, wh = 1.95, open = (k: string) => (maybe(b, k, 0.7) ? undefined : [0]);
    onPlane(b, '+z', zf, () => {
      const A: Rect[] = [[-1.15, g + 0.1, 0.92, 2.55], [0, g + 0.1, 1.05, 2.85], [1.15, g + 0.1, 0.92, 2.55]];
      flats(b, [[0, g + 0.1, 3.7, 3.25]], trim, 0.03);
      for (const a of A) { archFlats(b, [a], P.windowDark, 'pointed', 0.05); archFrame(b, a[0], a[1], a[2], a[3], tint(trim, 0.03), 'pointed', 0.12, 0.1); }
      flats(b, A.flatMap(([u, v, w, h]): Rect[] => [[u, v, 0.05, h - 0.1], [u, v + h * 0.62, w, 0.05], [u, v, w, 0.55]]), P.white, 0.065);
      shuttered(b, [[-3.7, wy, 0.95, wh]], shut, trim, { shut: open('s1') });
      shuttered(b, [[3.7, wy, 0.95, wh]], shut, trim, { shut: open('s2') });
      // downstairs: the house door and the shop
      const dx = 0;
      archFlats(b, [[dx, 0.3, 1.3, 2.75]], P.doorGreenLevant, 'pointed', 0.05);
      flats(b, [[dx, 0.3, 0.05, 2.6], [dx - 0.33, 0.6, 0.4, 0.7], [dx + 0.33, 0.6, 0.4, 0.7], [dx - 0.33, 1.5, 0.4, 0.7], [dx + 0.33, 1.5, 0.4, 0.7]], tint(P.doorGreenLevant, -0.06), 0.065);
      archFrame(b, dx, 0.3, 1.3, 2.75, trim, 'pointed', 0.24, 0.12);
      shuttered(b, [[-s * 3.6, 1.2, 0.95, 1.45]], shut, trim, { shut: open('s3') });
      const sx = s * 3.6;
      flats(b, [[sx, 0.12, 2.3, 2.75]], trim, 0.04);
      flats(b, [[sx, 0.12, 1.9, 2.45]], SHADE, 0.055);
      const shop = maybe(b, 'shop', 0.65);
      flats(b, shop ? [[sx - 1.18, 0.12, 0.46, 2.4], [sx + 1.18, 0.12, 0.46, 2.4]] : [[sx - 0.48, 0.12, 0.92, 2.42], [sx + 0.48, 0.12, 0.92, 2.42]], tint(P.cedarBeam, 0.03), 0.08);
      if (shop) b.loose(() => { bx(b, sx - 0.8, sx + 0.8, 0.1, 0.85, 0.05, 0.6, P.cedarBeam); flats(b, [[sx - 0.4, 0.86, 0.6, 0.35], [sx + 0.35, 0.86, 0.5, 0.25]], 0xe08a2e, 0.35); });
      lampNiche(b, -s * 1.15, 1.7);
    });
    // the balcony on its iron brackets
    const bw = 2.3, bz = zf + 1.15;
    bx(b, -bw, bw, g - 0.02, g + 0.1, zf, bz, trim);
    for (const x of [-1.9, -0.65, 0.65, 1.9]) b.beam([x, g - 0.8, zf + 0.02], [x, g - 0.04, bz - 0.2], 0.06, 0.08, iron, Q);
    railing(b, -bw, bw, g + 0.1, bz - 0.05, 0.95, iron);
    for (const e of [1, -1]) railing(b, zf, bz - 0.05, g + 0.1, e * (bw - 0.03), 0.95, iron, 0.25, true);
    // two windows to each side, and the back
    for (const f of ['+x', '-x'] as const) onPlane(b, f, f === '+x' ? X : -X, (u) => { for (const z of [2.6, -4.2]) shuttered(b, [[u(z), wy, 0.9, wh - 0.1]], shut, trim, { shut: maybe(b, f + z, 0.6) ? undefined : [0] }); });
    onPlane(b, '-z', zb, () => {
      shuttered(b, [[-3.7, wy, 0.95, wh]], shut, trim, { shut: [0] });
      shuttered(b, b.since(1925) ? [[3.7, wy, 0.95, wh]] : [[3.7, wy, 0.95, wh], [0, wy, 0.95, wh]], shut, trim);
      flats(b, [[3.6, 0.3, 1.1, 2.2]], P.cedarBeam, 0.05);
      flats(b, [[-2.5, 1.6, 0.7, 0.9]], P.windowDark, 0.05);
    });

    // ---- the front garden: a low wall with railings, a path, a palm or an orange tree
    paving(b, -0.9, 0.9, zf + 0.1, 7.75, 0.04, mix(P.mizziLimestone, P.nariChalk, 0.3), 1.1);
    floors(b, [[s * 0.9, s * 5.8, zf + 0.1, 7.7]], 0.03, mix(P.rendzinaSoil, P.nariChalk, 0.4));
    floors(b, [[-s * 0.9, -s * 5.8, zf + 0.1, 7.7]], 0.03, mix(P.rendzinaSoil, P.oliveLeaf, 0.35));
    bx(b, -s * 5.9, -s * 0.95, 0, 0.6, 7.5, 7.8, stone);
    railing(b, Math.min(-s * 5.7, -s * 1.1), Math.max(-s * 5.7, -s * 1.1), 0.6, 7.65, 0.8, iron, 0.28);
    for (const x of [-s * 5.75, -s * 1.05, s * 1.05]) bx(b, x - 0.2, x + 0.2, 0, 1.65, 7.45, 7.85, trim);
    const tree = oneOf(b, 'tree', ['palm', 'orange', 'jars', 'orange', 'palm']);
    if (tree === 'palm') datePalm(b, size(b, 'palm', 5.6, 6.9, 6.8), [-s * 3.95, 0, 6.3], { seed: 1 + (b.seed % 7), fronds: 9 });
    if (tree === 'orange') citrusTree(b, 3.2, [-s * 4.0, 0, 6.3], { fruit: true });
    for (let i = 0; i < 2; i++) jar(b, [-s * (1.4 + i * 0.6), 0.04, zf + 0.5], 0.2, P.terracotta);
    b.lasting(() => { if (tree === 'jars') for (let i = 0; i < 3; i++) b.blob(0.42, P.vineLeaf, { at: [-s * (2.4 + i * 1.0), 0.35, 6.9], detail: 0 }); });

    // ---- later
    if (b.since(1925)) {
      flight(b, 1.0, g + 0.05, 4.9, 13, P.concreteRaw, [s * 5.2, 0, zb - 0.62], s * (Math.PI / 2));
      bx(b, s * 0.35, -s * 0.7, g - 0.12, g + 0.05, zb - 1.15, zb, P.concreteRaw);
      onPlane(b, '-z', zb, (u) => flats(b, [[u(-s * 0.15), g + 0.05, 0.95, 2.2]], P.doorGreenLevant, 0.09));
      b.beam([s * 0.4, g + 0.95, zb - 1.12], [s * 5.2, 0.95, zb - 1.12], 0.05, 0.05, iron, Q);
      bx(b, s * 5.0, s * 5.1, H - 0.5, H + 1.3, zf + 0.05, zf + 0.15, iron);
      for (const k of [0, 1]) b.beam([s * 5.05, H + 1.2 - k * 0.25, zf + 0.1], [s * 5.9, H + 0.9 - k * 0.25, 7.9], 0.02, 0.02, P.black, Q);
    }
    if (b.since(1950)) {
      const e = -s;
      bx(b, e * 0.55, e * (bw + 0.02), g + 0.1, g + 2.4, bz - 0.12, bz, P.shikunPlaster);
      bx(b, e * (bw - 0.06), e * (bw + 0.02), g + 0.1, g + 2.4, zf, bz, P.shikunPlaster);
      b.box(1.95, 0.05, 1.45, P.tinSheet, { at: [e * 1.45, g + 2.42, zf + 0.62], rot: [0.09, 0, 0], ...Q });
      onPlane(b, '+z', bz, () => flats(b, [[e * 1.4, g + 1.15, 0.9, 0.8]], P.windowDark, 0.02));
      washing(b, [-e * 0.4, g + 1.75, bz + 0.08], [-e * 2.25, g + 1.75, bz + 0.08], [0xe8e4da, 0x3c5a80, 0xb04a3a], 'line', 0);
      bx(b, -s * 2.2, -s * 5.0, 0, 2.2, -7.85, zb, P.shikunPlaster);
      b.box(3.0, 0.06, 1.5, P.tinSheet, { at: [-s * 3.6, 2.26, -7.2], rot: [-0.08, 0, 0], ...Q });
      onPlane(b, '-z', -7.85, (u) => flats(b, [[u(-s * 3.0), 0, 0.75, 1.9], [u(-s * 4.2), 1.1, 0.6, 0.6]], P.doorGreenLevant, 0.02));
    }
    if (b.since(1980)) {
      const fy = H + rise * 0.42, fz = zb + 0.55;
      bx(b, -2.9, 2.9, fy, fy + 0.08, fz - 0.7, fz + 1.3, P.steel);
      for (const x of [-2.7, 2.7]) for (const z of [fz - 0.6]) bx(b, x - 0.04, x + 0.04, H, fy, z - 0.04, z + 0.04, P.steel);
      for (const x of [-1.9, 0.1]) solarHeater(b, [x, fy + 0.08, fz + 0.2], Math.PI * (1.0 + trait(b, 'sun') * 0.1));
      waterTank(b, [2.2, fy + 0.08, fz], P.white);
      floors(b, [[s * 1.4, s * 5.8, zf + 0.1, 7.9]], 0.05, tint(P.concreteRaw, 0.04));
    }

    b.collider(W, D, { at: [0, 0, zc] });
    b.collider(4.95, 0.3, { at: [-s * 3.42, 0, 7.65] });
  },
};
