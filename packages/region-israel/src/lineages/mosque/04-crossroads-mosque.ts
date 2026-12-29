import { P, cisternHead, oliveTree, tint, type BuildingDef, type Vec3 } from '@ah/kit';
import { STILL, Sheet, arched, archRow, flat, groin, hangingLamp, inscription, oldColumn, pulpit, rect, slab, squareTower, stack, strokes, stump, swelling, towerHeights, type TowerOpts } from './shared';

/*
 * The mosque beside the ruined church. The prayer wall is at -Z and looks 156 degrees in the town, so -X is
 * roughly EAST: there the hall and the court lean on what is left of the west end of the cathedral.
 */
const X = 11.2, Z0 = -15, Z1 = -2, T = 1.1; // the hall, outside
const CX = 6.8, CZ = 12; // the court: x from -X to CX, z from Z1 to CZ
const PX = (2 * X - T) / 5, PZ = (Z1 - Z0 - T) / 3;
const xs = (i: number) => -X + T / 2 + i * PX, zs = (j: number) => Z0 + T / 2 + j * PZ;
const SP = 2.4, RI = 1.9, ROOF = 4.75, GX = -2.2;
const M: Vec3 = [9.1, 0, -0.05];
const BASE: TowerOpts = { r: 1.9, sh: 4.1, n: 2, color: tint(P.mizziLimestone, 0.02), niches: 1, bare: true, door: '+z' };
const UPPER: TowerOpts = { r: 1.65, sh: 3.7, n: 1, color: tint(P.mizziLimestone, 0.03), niches: 1, door: Math.PI / 4 };

export const crossroadsMosque: BuildingDef = {
  id: 'crossroads-mosque',
  name: 'The mosque beside the church',
  style: 'Mamluk',
  date: '1269',
  summary:
    'A small town’s Friday mosque: a walled court with a pointed gate and a cistern, and a low prayer hall of three aisles under stone vaults. ' +
    'Many of its stones, and part of its ground, came from the Crusader cathedral of Saint George next door, which Saladin had pulled down in 1191. The inscription over the door says that the sultan Baybars ordered the mosque and dates it to Ramadan of the year 667, which is May 1269. ' +
    'The hall is broad and shallow and its door is in the long side, as in the great mosques, but it stands on only eight short piers.',
  materials: ['limestone from the ruined cathedral', 'a marble column of the Byzantine church', 'rubble vaults under lime plaster'],
  modelledOn:
    'The great mosque of Lod, often called the Umari mosque, beside the Church of Saint George. Its three aisles, two rows of four piers and inscribed column are followed here; the gate, the roof and the minaret are simplified. The real hall also takes in the apse of a small Byzantine church. Some scholars doubt that the inscription of 1269 was made for this building, as slabs have been moved between the mosques of the town and texts mention this one only from the early 1400s.',
  influences: ['mamluk-manner'],
  lookFor: [
    { label: 'Column of the old church', note: 'One of the eight supports is a marble column of a Byzantine church, with a Greek inscription, drawn here as plain strokes. At Lod it is built into a square pier.', at: [xs(3), 2.2, zs(2) + 0.6] },
    { label: 'Inscription over the door', note: 'It names Baybars and gives the month and year. Written stones like this were the public notices of the Mamluk sultans.', at: [GX, 4.0, Z1 + 0.15] },
    { label: 'Pointed gate', note: 'The gate of the court is a plain pointed arch with voussoirs in two colours, about as much ornament as a country town paid for.', at: [GX, 4.7, CZ + 0.8] },
    { label: 'Wall of the cathedral', note: 'The large, finely cut blocks on the east side belong to the church of the 1150s. The mosque leans on them.', at: [-13.3, 4.4, Z1 + 0.9] },
    { label: 'Minaret', note: 'A square tower at the corner of the court. The real one was taller: Felix Fabri, a pilgrim of the 1480s, called it lofty. It stands on a pillar of the cathedral.', at: [M[0], 6.2, M[2] + 1.95] },
  ],
  revisions: [
    { year: 1700, note: 'The top of the minaret rebuilt as a slim round shaft with a balcony, in the Ottoman manner. The date is a guess.' },
    { year: 1927, note: 'Vaults repaired in cement and tied with iron rods, whose square end plates show on the walls, after the earthquake of 11 July 1927, which hit Lydda hard.' },
    {
      year: 1948,
      note:
        'Israeli forces entered Lydda on the evening of 11 July 1948, and held several thousand men in the great mosque and in the church beside it. In another mosque of the town, the Dahmash mosque, many were killed on 12 July. Historians disagree about how: Benny Morris writes that dozens of unarmed detainees were shot there, and Aref al-Aref counted 176 dead; Alon Kadish and Avraham Sela hold that the deaths in the town came in fighting. Most of those who prayed here were expelled in July 1948, on the Israeli army’s order. About a thousand Arabs, Muslim and Christian, stayed in the town. This is the mosque of its Muslims; no year was found for its opening again.',
    },
  ],
  build(b) {
    const c = P.mizziLimestone, big = tint(P.melekeLimestone, 0.01), inside = P.vaultPlaster, dark = tint(c, -0.45);
    const slim = b.since(1700), tied = b.since(1927), now = b.since(1948);
    const m = { manner: 'block' as const, course: 0.5, stone: 1.1, jitter: false }, H = 5.35, hz = Z1 - Z0;

    // ---- the hall: walls
    const win = (x: number, side: '+z' | '-z' | '+x') => ({ side, x, sill: 1.7, w: 0.8, h: 1.5, shape: 'pointed' as const, color: dark, reveal: 0.4 });
    b.ashlar(2 * X, H, T, c, { at: [0, 0, Z1 - T / 2], ...m, stones: 170, only: ['+z'], openings: [{ x: GX, w: 1.9, h: 3.1, shape: 'pointed', through: true, surround: P.ablaqCream }, win(-6.6, '+z'), win(3.2, '+z')] });
    b.ashlar(2 * X, H, T, c, { at: [0, 0, Z0 + T / 2], ...m, stones: 170, only: ['-z'], openings: [-8.4, -4.2, 4.2, 8.4].map((x) => win(x, '-z')) });
    b.ashlar(T, H, hz - 2 * T, c, { at: [X - T / 2, 0, (Z0 + Z1) / 2], ...m, stones: 100, only: ['+x'], openings: [win(-3.6, '+x'), win(3.6, '+x')] });
    b.ashlar(T, H, hz - 2 * T, big, { at: [-X + T / 2, 0, (Z0 + Z1) / 2], manner: 'block', course: 0.75, stone: 1.6, jitter: false, stones: 80, only: ['-x'] });
    b.collider(X + GX - 0.95, T, { at: [(-X + GX - 0.95) / 2, 0, Z1 - T / 2] });
    b.collider(X - GX - 0.95, T, { at: [(X + GX + 0.95) / 2, 0, Z1 - T / 2] });
    b.collider(2 * X, T, { at: [0, 0, Z0 + T / 2] });
    b.sym((s) => b.collider(T, hz, { at: [s * (X - T / 2), 0, (Z0 + Z1) / 2] }));
    inscription(b, 2.6, 2, [GX, 3.7, Z1]);
    slab(b, -X + T, X - T, Z0 + T, Z1 - T, 0, 0.12, tint(P.mizziLimestone, 0.05));
    slab(b, GX - 0.95, GX + 0.95, Z1 - T, Z1 + 0.3, 0, 0.13, tint(P.mizziLimestone, 0.02));
    slab(b, GX - 0.9, GX + 0.9, CZ - 1.2, CZ + 0.6, 0, 0.1, tint(P.mizziLimestone, 0.02));
    // ---- piers, arches, vaults. Looked at closely, the roof is off the two western bays of each aisle
    const cut = b.cutaway ? 3 : 5, t = 0.95, V = new Sheet(), S = new Sheet(), R = new Sheet();
    for (const j of [1, 2]) {
      archRow(b, 5 * PX, 5, inside, { at: [0, 0, zs(j)], spring: SP, rise: RI, top: ROOF, shape: 'pointed', t, pier: t, low: true });
      for (let i = 1; i < 5; i++) {
        if (i === 3 && j === 2) {
          oldColumn(b, xs(i), zs(j), SP, 0);
          b.box(1.05, 0.2, 1.05, P.melekeLimestone, { at: [xs(i), SP - 0.08, zs(j)] });
          flat(b, strokes(0, 1.35, 0.32, 0.22).concat(strokes(0, 1.65, 0.32, 0.22), strokes(0, 1.05, 0.32, 0.22)), dark, { at: [xs(i), 0, zs(j) + 0.27], z: 0.02, glow: false });
        } else {
          b.box(t, SP, t, tint(c, 0.03), { at: [xs(i), 0, zs(j)] });
          b.box(t + 0.16, 0.16, t + 0.16, tint(c, 0.07), { at: [xs(i), SP - 0.14, zs(j)] });
        }
        b.collider(t, t, { at: [xs(i), 0, zs(j)] });
      }
    }
    for (let i = 1; i < 5; i++) for (let j = 0; j < 3; j++) {
      const a = zs(j) + (j ? t : T) / 2, d = zs(j + 1) - (j < 2 ? t : T) / 2;
      archRow(b, d - a, 1, tint(inside, -0.04), { at: [xs(i), 0, (a + d) / 2], rotY: Math.PI / 2, spring: SP, rise: RI, top: ROOF, shape: 'pointed', t, pier: 0.02, low: true, bare: true });
    }
    for (let i = 0; i < cut; i++) for (let j = 0; j < 3; j++) {
      if (!(i === 2 && j === 0)) { groin(V, xs(i) + t / 2, xs(i + 1) - t / 2, zs(j) + t / 2, zs(j + 1) - t / 2, SP, RI); swelling(i < 3 ? S : R, xs(i), xs(i + 1), zs(j), zs(j + 1), ROOF + 0.3, 0.7); }
    }
    V.put(b, inside);
    slab(b, -X + 0.35, cut === 5 ? X - 0.35 : xs(3) + t / 2, Z0 + 0.35, Z1 - 0.35, ROOF, ROOF + 0.3, tint(P.vaultPlaster, -0.03), STILL);
    S.put(b, P.vaultPlaster);
    R.put(b, tied ? P.concrete : P.vaultPlaster, tied ? STILL : {});
    // the dome before the niche, on an eight-sided drum
    const dz = zs(0.5);
    b.lathe([[2.05, 0], [2.05, 1.0], [1.85, 1.0]], inside, { at: [0, ROOF + 0.3, dz], segs: 8, rotY: Math.PI / 8 });
    b.lathe([[1.85, 0], [1.78, 0.62], [1.42, 1.25], [0.8, 1.72], [0, 1.95]], P.vaultPlaster, { at: [0, ROOF + 1.3, dz], segs: 14 });
    for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2, q = 2.05 * Math.cos(Math.PI / 8); flat(b, [arched(0, 0.2, 0.45, 0.65)], dark, { at: [Math.sin(a) * q, ROOF + 0.3, dz + Math.cos(a) * q], facing: a, glow: false }); }
    flat(b, [arched(0, 0.1, 2.6, 3.4)], tint(c, 0.06), { at: [0, 0, Z0 + T], z: 0.04 });
    flat(b, [arched(0, 0.1, 1.5, 2.6)], tint(c, -0.15), { at: [0, 0, Z0 + T], z: 0.08 });
    pulpit(b, [2.4, 0.12, Z0 + T + 0.35]);
    const carpet = new Sheet();
    for (const [j, z] of [Z0 + 2.2, zs(1) + 0.9, zs(2) + 0.9].entries()) for (const [x0, x1] of [[-9.6, GX - 1.3], [GX + 1.3, j ? 9.6 : 1.6]]) carpet.poly([x0, 0.14, z], [x1, 0.14, z], [x1, 0.14, z + 2], [x0, 0.14, z + 2]);
    carpet.put(b, now ? 0x8c4a44 : P.reedMat, STILL);
    for (const [i, j] of [[0.5, 1.5], [2.5, 1.5], [4.5, 1.5]]) hangingLamp(b, [xs(i), 2.8, zs(j)], 3.4, now ? 0xffe2b0 : 0xffb066);

    // ---- the court: paving, walls, the gate, the cistern and a bench
    slab(b, -X, CX, Z1, CZ - 0.6, 0, 0.08, tint(P.mizziLimestone, 0.04), STILL);
    const J = new Sheet();
    for (let z = Z1 + 2; z < CZ - 1; z += 2.1) J.poly([-X + 0.7, 0.092, z], [CX - 0.6, 0.092, z], [CX - 0.6, 0.092, z + 0.06], [-X + 0.7, 0.092, z + 0.06]);
    J.put(b, tint(c, -0.08), STILL);
    const wh = 3.3;
    b.ashlar(X + GX - 2.3, wh, 0.7, c, { at: [(-X + GX - 2.3) / 2, 0, CZ - 0.35], ...m, stones: 50, only: ['+z'] });
    b.ashlar(CX - GX - 2.3, wh, 0.7, c, { at: [(CX + GX + 2.3) / 2, 0, CZ - 0.35], ...m, stones: 50, only: ['+z'] });
    b.collider(X + GX - 1, 0.7, { at: [(-X + GX - 1) / 2, 0, CZ - 0.35] });
    b.collider(CX - GX - 1, 0.7, { at: [(CX + GX + 1) / 2, 0, CZ - 0.35] });
    b.ashlar(0.6, wh, CZ - 0.7 - 1.85, c, { at: [CX - 0.3, 0, (CZ - 0.7 + 1.85) / 2], ...m, stones: 70, only: ['+x'] });
    b.collider(0.6, CZ - 1.85, { at: [CX - 0.3, 0, (CZ + 1.85) / 2] });
    b.ashlar(0.8, wh, CZ - 0.7 - Z1, big, { at: [-X + 0.4, 0, (CZ - 0.7 + Z1) / 2], manner: 'block', course: 0.75, stone: 1.6, stones: 60, jitter: false, only: ['-x'] });
    b.collider(0.8, CZ - Z1, { at: [-X + 0.4, 0, (CZ + Z1) / 2] });
    // the gate: two piers, a pointed arch, its voussoirs in two colours, a level top
    b.sym((s) => b.box(1.4, 2.7, 1.5, c, { at: [GX + s * 1.6, 0, CZ - 0.25], ...STILL }));
    archRow(b, 4.6, 1, c, { at: [GX, 0, CZ - 0.25], spring: 2.7, rise: 1.25, top: 5.4, t: 1.5, pier: 2.8, shape: 'pointed' });
    b.box(5.0, 0.28, 1.8, tint(c, 0.05), { at: [GX, 5.4, CZ - 0.25] });
    {
      const V2 = [new Sheet(), new Sheet()], n = 9;
      const p = (k: number, q: number): Vec3 => { const u = (k / n) * 2 - 1, a = Math.acos(Math.min(1, Math.abs(u))) , x = Math.cos(a) * (u < 0 ? -1 : 1); return [GX + x * (0.9 + q), 2.7 + Math.pow(1 - Math.abs(u), 0.62) * 1.25 * (1 + q * 0.55) + (Math.abs(u) > 0.99 ? 0 : q * 0.12), CZ + 0.53]; };
      for (let k = 0; k < n; k++) V2[k % 2].poly(p(k, 0), p(k + 1, 0), p(k + 1, 0.5), p(k, 0.5));
      V2[0].put(b, P.ablaqRed, STILL); V2[1].put(b, P.ablaqCream, STILL);
    }
    for (const s of [-1, 1]) b.box(0.9, 2.6, 0.09, P.cedarBeam, { at: [GX + s * 1.15, 0.08, CZ - 1.35], rotY: s * 1.35 });
    cisternHead(b, [2.6, 0.08, 5.2], 0.2, { r: 0.55, h: 0.6 });
    b.box(0.5, 0.45, 6, tint(c, 0.03), { at: [-X + 1.05, 0.08, 6] });
    oliveTree(b, 4.4, [-7.6, 0.05, 7.4], { seed: 5 });

    // ---- the minaret
    squareTower(b, M, BASE);
    const y = BASE.n * BASE.sh, sq = Math.SQRT2;
    b.lathe([[1.78 * sq, y - 0.1], [2.0 * sq, y + 0.05], [2.0 * sq, y + 0.3], [0, y + 0.3]], tint(c, 0.06), { at: M, segs: 4, rotY: Math.PI / 4 });
    let lampY: number;
    if (!slim) {
      squareTower(b, [M[0], y + 0.3, M[2]], UPPER);
      lampY = y + 0.3 + towerHeights(UPPER).floor + 0.7;
    } else {
      const yb = y + 0.3, top = yb + 6.6;
      b.lathe([[1.62, yb], [1.2, yb + 1.0], [1.12, top - 0.7], [1.6, top - 0.1], [1.72, top - 0.1], [1.72, top + 0.95], [1.58, top + 0.95], [1.58, top + 0.05], [0.8, top + 0.05]], tint(P.limePlasterLevant, -0.03), { at: M, segs: 12 });
      b.lathe([[0.8, top], [0.76, top + 2.1], [0.95, top + 2.2], [0.95, top + 2.35], [0.8, top + 2.45], [0, top + 3.7]], tint(P.limePlasterLevant, -0.03), { at: M, segs: 12 });
      flat(b, [arched(0, top + 0.05, 0.6, 1.6)], dark, { at: [M[0], 0, M[2] + 0.77], glow: false });
      for (const [i, a] of [0, 1.6, 3.2].entries()) flat(b, [rect(0, yb + 1.6 + i * 1.3, 0.2, 0.7)], dark, { at: [M[0] + Math.sin(a) * 1.13, 0, M[2] + Math.cos(a) * 1.13], facing: a, glow: false });
      b.lathe([[0.07, 0], [0.16, 0.25], [0.05, 0.5], [0.12, 0.7], [0, 1.0]], P.bronze, { at: [M[0], top + 3.65, M[2]], segs: 6 });
      lampY = top + 0.95;
    }
    b.box(0.24, 0.3, 0.24, P.windowLit, { at: [M[0] - 1.55 * (slim ? 0.72 : 1), lampY, M[2] + 1.55 * (slim ? 0.72 : 1)], ...STILL });

    // ---- the side yard on the west: a low wall, the place for washing, stones left over
    slab(b, CX, 14.4, CZ - 0.7, CZ, 0, 1.6, tint(c, -0.02), { solid: true });
    slab(b, 13.8, 14.4, Z1 + 0.6, CZ - 0.7, 0, 1.6, tint(c, -0.02), { solid: true });
    slab(b, X, 13.8, Z1, Z1 + 0.6, 0, 1.6, tint(c, -0.02), { solid: true });
    slab(b, CX, CX + 0.55, 4.6, 9.4, 0, 0.75, tint(c, 0.05), { solid: true });
    for (const z of [5.4, 7, 8.6]) b.cyl(0.24, 0.42, tint(c, -0.02), { at: [CX + 1.15, 0, z], segs: 8 });
    stack(b, 11.8, 9.4, big);

    // ---- what is left of the cathedral on the east: a stretch of wall with a pier, the curve of an apse
    stump(b, -15.6, -X, Z1 - 0.9, Z1 + 0.9, 3.4, 7.0, big, 2.2, 0.9);
    b.ashlar(3.6, 3.1, 0, big, { at: [-13.1, 0, Z1 + 0.91], manner: 'block', course: 0.62, stone: 1.1, stones: 28 });
    b.box(1.3, 3.9, 0.5, tint(big, 0.03), { at: [-13.5, 0, Z1 + 1.1] });
    b.cyl(0.32, 3.7, tint(big, 0.05), { at: [-13.5, 0, Z1 + 1.4], segs: 8 });
    b.box(0.95, 0.35, 0.8, tint(big, 0.07), { at: [-13.5, 3.7, Z1 + 1.35] });
    for (const [q, h] of [[0, 3.6], [1, 2.9], [2, 3.3], [3, 1.9]] as const) b.lathe([[2.9, 0], [2.9, h], [2.1, h], [2.1, 0]], tint(big, -0.02), { at: [-X, 0, -10.2], start: -Math.PI + (q * Math.PI) / 4, sweep: Math.PI / 4, segs: 3 });
    b.collider(3, 5.8, { at: [-X - 1.45, 0, -10.2] });

    // ---- later alterations
    if (tied) for (const x of [xs(1), xs(2), xs(3), xs(4)]) for (const f of x === xs(2) ? [Z0 - 0.05] : [Z1 + 0.05, Z0 - 0.05]) b.box(0.5, 0.5, 0.1, P.iron, { at: [x, 4.1, f], ...STILL });
    if (now) {
      for (const [x, z] of [[GX - 3, CZ - 0.95], [CX - 0.8, 4]] as const) { b.box(0.3, 0.3, 0.3, P.windowLit, { at: [x, 3.0, z], ...STILL }); b.light([x, 0.1, z - 0.4], 4.2, 0xffe2b0); }
      b.box(4.6, 0.12, 1.7, P.asbestosSheet, { at: [CX + 1.2, 2.4, 7], rotY: Math.PI / 2, ...STILL });
      for (const z of [4.9, 9.1]) b.box(0.09, 2.4, 0.09, P.iron, { at: [CX + 1.9, 0, z], ...STILL });
    }
  },
};
