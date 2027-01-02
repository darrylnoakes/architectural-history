import { P, cisternHead, citrusTree, mix, tint, type BuildingDef, type Builder } from '@ah/kit';
import { Tri, altar, arch, bell, cross, doorWall, lamp, pane, rect, skin, wallX, wallZ, type Pt } from './shared';

const Q = { jitter: false as const };
const PALE = mix(P.melekeLimestone, P.marble, 0.35), TRIM = tint(PALE, 0.06), TILE = P.marseillesTile, SHUT = P.shutterBlueLevant;
/** The church: middle line, half-width outside, west front and east end. */
const CX = 14, CW = 7, ZF = 16, ZE = -14, HW = 10.4, RISE = 4.6;
/** The tower. */
const TX = 3.6, TZ = 13, TS = 5.8, TH = 22;

/** A window with a round head, a trim and, where it has them, open shutters. `f` is the way it faces. */
function win(b: Builder, x: number, y: number, z: number, f: 0 | 1 | 2 | 3, o: { w?: number; h?: number; lit?: boolean; shutters?: boolean } = {}) {
  const w = o.w ?? 1, h = o.h ?? 1.8, a = (f * Math.PI) / 2;
  b.group({ at: [x, y, z], rotY: a }, () => {
    pane(b, w + 0.3, h + 0.15, TRIM, [0, 0, 0.02], 0, true);
    pane(b, w, h, o.lit ? P.windowLit : P.windowDark, [0, 0, 0.05], 0, true);
    if (o.shutters === false) return;
    const S = new Tri(), y = h - 0.2;
    for (const s of [1, -1]) {
      const x0 = s * (w / 2 + 0.06), x1 = s * (w + 0.06);
      S.quad([x0, 0, 0.05], [x1, 0, 0.12], [x1, y, 0.12], [x0, y, 0.05]);
      S.quad([x1, 0, 0], [x1, 0, 0.12], [x1, y, 0.12], [x1, y, 0]);
    }
    S.put(b, SHUT);
  });
}

/** One wing of the convent: storeys of windows on the two long sides and a tiled roof. */
function wing(b: Builder, x0: number, x1: number, z0: number, z1: number, n: number, seed: number, sides: (0 | 1 | 2 | 3)[]) {
  const w = x1 - x0, d = z1 - z0, x = (x0 + x1) / 2, z = (z0 + z1) / 2, H = 3.8;
  b.box(w, n * H + 0.3, d, PALE, { at: [x, 0, z], ...Q });
  b.box(w + 0.3, 0.3, d + 0.3, TRIM, { at: [x, n * H + 0.3, z], ...Q });
  b.hip(w, d, 1.9, TILE, { at: [x, n * H + 0.6, z], overhang: 0.35, ...Q });
  for (const f of sides) {
    const along = f % 2 ? d : w, m = Math.max(1, Math.round(along / 3.1));
    const edge = f === 0 ? z1 : f === 2 ? z0 : f === 1 ? x1 : x0;
    for (let s = 0; s < n; s++) {
      if (s) b.box(f % 2 ? 0.1 : w, 0.16, f % 2 ? d : 0.1, TRIM, { at: [f % 2 ? edge : x, s * H + 0.2, f % 2 ? z : edge], ...Q });
      for (let i = 0; i < m; i++) {
        const u = ((i + 0.5) / m - 0.5) * along;
        win(b, f % 2 ? edge : x + u, s * H + 1.25, f % 2 ? z + u : edge, f, { lit: (i * 3 + s * 5 + f + seed) % 7 === 0 });
      }
    }
  }
}

export const latinChurch: BuildingDef = {
  id: 'latin-church',
  name: 'The Franciscan church and convent',
  style: 'Late Ottoman Latin mission church',
  date: 'about AD 1902',
  summary:
    'About 1900 the Franciscans rebuilt their old hospice at Ramla, with a church and convent of smooth pale stone dedicated to Saints Nicodemus and Joseph of Arimathea. A guidebook of 1907 calls them newly rebuilt. ' +
    'Catholic orders from Europe were building all over Palestine, many of them under the protection of a foreign consul: Trappist monks settled at Latrun, on the road to Jerusalem, in 1890, planted vines, made wine, and began their great church in 1926. ' +
    'Tall bell towers had become usual again after the Ottoman reforms of 1856. Most of those who prayed here were expelled in July 1948, on the Israeli army’s order. About a thousand Arabs, Muslim and Christian, stayed in the town, and the parish is still Arab and Catholic.',
  materials: ['sawn limestone', 'red roof tiles from Marseilles', 'iron beams', 'coloured window glass', 'painted wooden shutters'],
  modelledOn: 'The Franciscan church and convent at Ramla, with its square clock tower. The exact year of the rebuilding was not found, and 1902 is approximate. The rose window, the cloister and the sizes are drawn after other Franciscan houses of those years.',
  influences: ['marseilles-tiles'],
  revisions: [{ year: 1920, note: 'A school wing for boys closes the back of the cloister garden. The friars had taught boys at Ramla since before the First World War; the wing and its date are supposed.' }],
  lookFor: [
    { label: 'Bell tower', note: 'Square, with open arches for the bells and a clock below them, under a pyramid of tiles.', at: [3.6, 20, 16.1] },
    { label: 'Rose window', note: 'A round window with stone spokes and coloured glass, a form taken from medieval France and Italy.', at: [14, 8.6, 16.3] },
    { label: 'Buttresses', note: 'Thick piers along the side walls that steady them against the push of the vault inside.', at: [21.4, 5.4, 4.6] },
    { label: 'Cloister', note: 'A garden with an arched walk round it, between the church and the friars’ rooms.', at: [-4.6, 2.6, 1.2] },
    { label: 'Shuttered windows', note: 'Glass came by ship and rail with the roof tiles. Shutters keep out the summer sun.', at: [-9, 6, 16.2] },
  ],
  build(b) {
    const cut = b.cutaway, gi = [CX - CW, CX + CW] as const, T = 0.9;
    const bays = [0, 1, 2, 3, 4].map((i) => ZE + 3.4 + i * 5.7);
    b.box(43, 0.06, 38, tint(P.mizziLimestone, -0.04), { at: [0, 0, 0], ...Q });
    // ---- the church: walls
    wallX(b, [...doorWall(gi[0], gi[1], 0, [arch(CX, 0, 2.2, 4.2, 1.1, 5)]).slice(0, -2), [gi[1], HW + 0.4], [CX, HW + RISE + 0.9], [gi[0], HW + 0.4]], ZF - T / 2, T, tint(PALE, -0.02));
    skin(b, CW * 2, HW, [CX, 0, ZF], 0, PALE, { stones: 90, course: 0.5, seed: 4, gaps: [{ x: 0, sill: 0, w: 3.6, h: 5.4, round: true }, { x: 0, sill: 6.6, w: 4.4, h: 4.3, round: true }, { x: -4.4, sill: 3, w: 1.5, h: 3.3, round: true }, { x: 4.4, sill: 3, w: 1.5, h: 3.3, round: true }] });
    wallX(b, [[gi[0], 0], [gi[1], 0], [gi[1], HW], [CX, HW + RISE], [gi[0], HW]], ZE + T / 2, T, PALE, []);
    for (const s of [1, -1] as const) {
      const low = cut && s > 0, h = low ? 1.2 : HW, x = CX + s * (CW - T / 2);
      wallZ(b, rect(ZE, ZF, 0, h), x, T, tint(PALE, -0.02), low ? [] : bays.map((z) => arch(z, 3.6, 1.3, 4.4, 0.65, 4)));
      if (!low) for (const [i, z] of bays.entries()) pane(b, 1.3, 4.4, i % 2 ? P.windowLit : P.mosaicBlue, [x, 3.6, z], (s * Math.PI) / 2, true);
      for (let i = 0; i < 6; i++) {
        const z = ZE + 0.6 + i * 5.7, bh = low ? 1.2 : 7.6;
        b.box(0.8, bh, 1, PALE, { at: [CX + s * (CW + 0.4), 0, z], ...Q });
        if (!low) b.shed(0.8, 1, 0.9, TRIM, { at: [CX + s * (CW + 0.4), bh, z], high: s > 0 ? '-x' : '+x', ...Q });
      }
      if (!low) b.box(0.3, 0.35, ZF - ZE, TRIM, { at: [CX + s * (CW + 0.05), HW - 0.35, (ZF + ZE) / 2], ...Q });
      // the coping of the gable
      b.beam([CX + s * CW, HW + 0.42, ZF - T / 2], [CX, HW + RISE + 0.95, ZF - T / 2], 0.25, T + 0.2, TRIM, Q);
    }
    // ---- the east end: a round apse
    b.lathe([[3.6, 0], [3.6, 7.4], [3.85, 7.45], [3.85, 7.7], [0, 9.9]], PALE, { at: [CX, 0, ZE], start: Math.PI / 2, sweep: Math.PI, segs: 10, ...Q });
    // ---- the front: door, rose window, two lancets, a cross
    pane(b, 2.2, 4.2, P.oakDark, [CX, 0, ZF - 0.5], 0, true);
    for (const [k, d] of [[0, 0.16], [1, 0.3]] as const) {
      const w0 = 2.2 + k * 0.6, h0 = 4.2 + k * 0.3;
      wallX(b, [...arch(CX, 0, w0 + 0.6, h0 + 0.3, w0 / 2 + 0.3, 6), ...arch(CX, 0, w0, h0, w0 / 2, 6).reverse()], ZF + d / 2, d, k ? TRIM : tint(PALE, -0.05));
    }
    b.box(5, 0.15, 1.5, TRIM, { at: [CX, 0, ZF + 0.8], ...Q }).box(4.2, 0.15, 1, TRIM, { at: [CX, 0.15, ZF + 0.6], ...Q });
    const ry = 8.6, ring = (r0: number, r1: number, d: number, c: number, z: number) => {
      const circle = (r: number): Pt[] => Array.from({ length: 16 }, (_, i) => [CX + r * Math.cos((i / 16) * Math.PI * 2), ry + r * Math.sin((i / 16) * Math.PI * 2)] as Pt);
      wallX(b, circle(r1), z, d, c, r0 ? [circle(r0).reverse()] : []);
    };
    ring(0, 1.7, 0.06, P.mosaicBlue, ZF + 0.02);
    ring(0, 0.55, 0.05, P.windowLit, ZF + 0.07);
    ring(1.6, 2.05, 0.26, TRIM, ZF + 0.1);
    ring(0.45, 0.62, 0.2, TRIM, ZF + 0.1);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      b.beam([CX + Math.cos(a) * 0.55, ry + Math.sin(a) * 0.55, ZF + 0.12], [CX + Math.cos(a) * 1.7, ry + Math.sin(a) * 1.7, ZF + 0.12], 0.12, 0.16, TRIM, Q);
    }
    for (const x of [-4.4, 4.4]) win(b, CX + x, 3.1, ZF, 0, { w: 1, h: 3, shutters: false });
    for (const s of [1, -1]) b.box(0.9, HW + 0.2, 0.5, PALE, { at: [CX + s * (CW - 0.45), 0, ZF + 0.22], ...Q });
    b.box(CW * 2, 0.18, 0.16, TRIM, { at: [CX, 6, ZF + 0.06], ...Q });
    cross(b, 1.5, P.iron, [CX, HW + RISE + 1.05, ZF - T / 2]);
    // ---- its roof
    const slope = (s: number, z0: number, z1: number) => wallX(b, [[CX, HW + RISE], [CX + s * (CW + 0.4), HW - 0.25], [CX + s * (CW + 0.4), HW - 0.05], [CX, HW + RISE + 0.22]], (z0 + z1) / 2, z1 - z0, TILE);
    slope(-1, ZE - 0.2, ZF - T);
    if (!cut) slope(1, ZE - 0.2, ZF - T);
    // ---- inside: a barrel ceiling on ribs, benches, altar
    if (cut) {
      b.box(CW * 2 - 1.6, 0.12, ZF - ZE - 1.6, tint(P.marble, -0.05), { at: [CX, 0.05, (ZF + ZE) / 2], ...Q });
      b.box(CW * 2 - 1.8, 0.4, 5.4, tint(P.marble, 0.02), { at: [CX, 0.1, ZE + 3.6], ...Q });
      const a = CW - T;
      for (let i = 1; i < 5; i++) {
        const z = ZE + 0.6 + i * 5.7;
        wallX(b, [...arch(CX, 8, a * 2, a * 0.92, a * 0.92, 6), ...arch(CX, 8, a * 2 - 0.7, a * 0.92 - 0.35, a * 0.92 - 0.35, 6).reverse()], z, 0.55, P.limePlasterLevant);
        for (const s of [1, -1]) b.box(0.45, 8, 0.7, P.limePlasterLevant, { at: [CX + s * (a - 0.2), 0.1, z], ...Q });
      }
      pane(b, 6, 8, tint(P.limePlasterLevant, 0.03), [CX, 0.4, ZE + T + 0.02], 0, true);
      altar(b, CX, ZE + 2.2, 2.8, 0.5);
      b.panel(2.2, 3, P.gold, { at: [CX, 2.6, ZE + T + 0.05], facing: '+z' }).panel(1.8, 2.6, P.frescoRed, { at: [CX, 2.8, ZE + T + 0.1], facing: '+z' });
      for (let i = 0; i < 7; i++) for (const s of [1, -1]) {
        b.loose(() => {
          b.box(4, 0.45, 0.42, P.cedarBeam, { at: [CX + s * 2.7, 0.15, -4 + i * 2.1], ...Q });
          b.box(4, 0.5, 0.08, P.cedarBeam, { at: [CX + s * 2.7, 0.55, -3.75 + i * 2.1], ...Q });
        });
      }
      for (const z of [-5, 4]) lamp(b, [CX, 5, z], 8);
      b.light([CX, 4, 0], 7, 0xffd9a0);
    }
    // ---- the tower
    b.box(TS, TH, TS, PALE, { at: [TX, 0, TZ], ...Q });
    skin(b, TS, 15, [TX, 0, TZ + TS / 2], 0, PALE, { stones: 60, course: 0.5, seed: 9, gaps: [{ x: 0, sill: 4.4, w: 1.4, h: 2.4, round: true }, { x: 0, sill: 9.4, w: 1.4, h: 2.4, round: true }] });
    for (const y of [7.6, 14.8, TH - 0.1]) b.box(TS + 0.35, 0.3, TS + 0.35, TRIM, { at: [TX, y, TZ], ...Q });
    for (const f of [0, 1, 2, 3] as const) {
      const a = (f * Math.PI) / 2, nx = Math.sin(a), nz = Math.cos(a), at = (d: number, y: number): [number, number, number] => [TX + nx * (TS / 2 + d), y, TZ + nz * (TS / 2 + d)];
      if (f !== 1) for (const y of [4.5, 9.5]) win(b, ...at(0, y), f, { w: 0.9, h: 2, shutters: false, lit: y > 9 && f === 0 });
      // the belfry arches: dark recesses with a bell in each, and the clock face, left blank
      for (const u of [-1.25, 1.25]) {
        const [px, , pz] = at(0.03, 0), q = [px + nz * u, 15.7, pz - nx * u] as [number, number, number];
        pane(b, 1.9, 3.3, TRIM, q, a, true);
        pane(b, 1.5, 3.1, DARK, [q[0] + nx * 0.04, q[1], q[2] + nz * 0.04], a, true);
      }
      const [kx, , kz] = at(0.1, 0);
      b.group({ at: [kx, 20.5, kz], rotY: a }, () => {
        b.cyl(1, 0.14, TRIM, { at: [0, 0, -0.05], rot: [Math.PI / 2, 0, 0], segs: 14, ...Q });
        b.cyl(0.82, 0.18, P.marble, { at: [0, 0, -0.05], rot: [Math.PI / 2, 0, 0], segs: 14, ...Q });
      });
    }
    for (const u of [-1.25, 1.25]) bell(b, 0.42, [TX + u, 17, TZ + TS / 2 + 0.1]);
    b.pyramid(TS, TS, 5.4, TILE, { at: [TX, TH + 0.2, TZ], overhang: 0.35, ...Q });
    cross(b, 1.2, P.iron, [TX, TH + 5.5, TZ]);
    // ---- the convent, three storeys on two sides of the garden
    wing(b, -21, 0.7, 9.6, 16, 3, 1, [0, 2]);
    wing(b, -21, -14.6, -8, 9.6, 3, 3, [1, 3]);
    b.box(2.6, 3.4, 0.3, TRIM, { at: [-10.2, 0, 16.05], ...Q });
    pane(b, 1.7, 2.9, P.doorGreenLevant, [-10.2, 0, 16.23], 0, true);
    // ---- the cloister walk along the wings and the church
    const walk = (L: number, n: number, at: [number, number, number], rotY: number) => b.group({ at, rotY }, () => {
      wallX(b, [[-L / 2, 0], ...Array.from({ length: n }, (_, i) => arch((i - (n - 1) / 2) * (L / n), 0, L / n - 0.6, 3, (L / n - 0.6) / 2, 4)).flat(), [L / 2, 0], [L / 2, 3.7], [-L / 2, 3.7]], 0, 0.4, PALE);
      b.shed(L, 2.7, 0.9, TILE, { at: [0, 3.6, -1.35], high: '-z', ...Q });
    });
    walk(15, 5, [-4.4, 0, 6.9], Math.PI);
    walk(17.4, 6, [-11.9, 0, 0.9], Math.PI / 2);
    b.box(17.5, 0.08, 14, P.hamraSoil, { at: [-3.1, 0.02, -0.2], ...Q });
    b.box(17.5, 0.06, 1.5, tint(P.mizziLimestone, -0.06), { at: [-3.1, 0.06, -0.2], ...Q }).box(1.5, 0.06, 14, tint(P.mizziLimestone, -0.06), { at: [-3.1, 0.06, -0.2], ...Q });
    for (const [x, z, s] of [[-7.6, 3.4, 1], [1.4, 3.4, 4], [-7.6, -4, 6], [1.4, -4, 9]] as const) citrusTree(b, 3.1, [x, 0.1, z], { seed: s, fruit: true });
    for (const z of [-5.6, 5]) b.tree(7, { kind: 'cypress', at: [5, 0, z] });
    cisternHead(b, [-3.1, 0.1, -0.2], 0, { r: 0.75, h: 0.8, trough: false });
    // ---- the walls round the rest, and the school of 1920
    const y0 = 2.8;
    b.box(17.4, y0, 0.5, PALE, { at: [-2.2, 0, -17.6], ...Q });
    b.box(0.5, y0, 9.6, PALE, { at: [-20.75, 0, -12.8], ...Q });
    b.box(10, y0, 0.5, PALE, { at: [-15.8, 0, -17.6], ...Q });
    b.box(0.5, y0, 3.6, PALE, { at: [6.3, 0, -15.9], ...Q });
    b.box(0.24, 0.36, 0.24, P.windowLit, { at: [CX + 2.4, 3.6, ZF + 0.3], ...Q });
    b.light([CX, 2.6, ZF + 2], 4.5, 0xffd49a);
    b.light([-10.2, 2.4, 17.6], 3.4, 0xffd49a);
    if (b.since(1920)) wing(b, -14, 5, -17, -10.4, 2, 5, [0, 2, 1]);
    b.collider(CW * 2 + 1.6, ZF - ZE, { at: [CX, 0, (ZF + ZE) / 2] }).collider(7.4, 3.6, { at: [CX, 0, ZE - 1.8] }).collider(TS, TS, { at: [TX, 0, TZ] });
    b.collider(21.7, 6.4, { at: [-10.15, 0, 12.8] }).collider(6.4, 17.6, { at: [-17.8, 0, 0.8] });
    if (b.since(1920)) b.collider(19, 6.6, { at: [-4.5, 0, -13.7] });
    b.collider(27.4, 0.5, { at: [-7.2, 0, -17.6] }).collider(0.5, 9.6, { at: [-20.75, 0, -12.8] }).collider(0.5, 3.6, { at: [6.3, 0, -15.9] });
  },
};
const DARK = 0x3a332b;
