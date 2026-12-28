import { P, car, datePalm, lamp, mix, satelliteDish, tint, type BuildingDef } from '@ah/kit';
import { boxes, flag, hash, panes, yard, type Bx, type Pane } from './shared';

/* Stands alone, 56 x 44: the slab along the back, the party hall forward on the left, the square on the right and in front. */
const SX0 = -20, SX1 = 24; // the slab, 44 m
const Z0 = -17, Z1 = -5; // 12 m deep
const GF = 3.9; // height of the open ground floor
const FL = 3.35;
const N = 6; // storeys, the open ground floor included
const UP = N - 1;
const TOP = GF + FL * UP;
const W = SX1 - SX0, XC = (SX0 + SX1) / 2, ZC = (Z0 + Z1) / 2;
const NB = 11, BAY = W / NB;
const TX = SX0 - 1.6; // the stair tower at the left end

export const governorate: BuildingDef = {
  id: 'governorate',
  name: 'Governorate building (muhafaza)',
  style: 'Modern, Nasser period',
  date: '1966',
  summary:
    'After the revolution of 1952 the republic built for itself in concrete. A law of 1960 reorganised local government: provinces became governorates, each under a governor named by the president, with offices for health, supply, housing, schools and farming in one block. ' +
    'It is the modern architecture of the whole world in those years, adjusted for the sun: a thin slab raised on posts, one room deep on each side of a corridor so that air can cross it, with a white grid of concrete fins to keep the sun off the glass. ' +
    'Beside it a low hall served the Arab Socialist Union, the single party from 1962 until the later 1970s.',
  materials: ['reinforced concrete frame', 'plastered brick', 'precast concrete sun breakers and screens', 'steel windows', 'terrazzo'],
  lookFor: [
    { label: 'Sun breakers', note: 'Upright concrete fins and thin shelves stand in front of the windows and shade them. The idea came by way of Le Corbusier and Brazil; Egyptian architects were using it by the 1950s.', at: [8, 12, Z1 + 1.0] },
    { label: 'Posts', note: 'The slab stands clear of the ground on concrete posts (pilotis), leaving shade to wait and park in.', at: [14, 2.2, Z1 + 0.3] },
    { label: 'Pierced screen', note: 'The stairs climb behind a wall of hollow concrete blocks, which works as the old lattice windows did: air passes, the sun does not.', at: [TX, 12, Z1 + 1.7] },
    { label: 'Folded roof', note: 'Bent like paper, a thin concrete roof can cross a hall without columns. This one covers the party’s meeting room.', at: [-17.5, 6.6, 9.4] },
    { label: 'Plain disc', note: 'The place of the state’s crest, an eagle, shown here only as a disc.', at: [XC, TOP + 1.9, Z1 + 1.3] },
    { label: 'Black and white kerbs', note: 'Painted in blocks so that drivers see them: a habit of public squares all over Egypt.', at: [6.4, 0.5, 14.6] },
  ],
  modelledOn: 'No single building: the common type of government office block put up in Egyptian provincial capitals in the 1960s, with standard features of that decade’s public architecture',
  revisions: [
    { year: 1995, note: 'By 1995 air conditioners hang from the windows by the dozen, each bought by its own department, and dishes stand on the roof.' },
    { year: 2012, note: 'About 2012 the middle of the front is covered with blue reflecting glass and metal panels, and a steel fence closes off the square.' },
  ],
  build(b) {
    const cool = b.since(1995), clad = b.since(2012);
    const conc = P.concreteWhite, wall = b.pick([P.stuccoIvory, mix(P.stuccoIvory, P.khedivalOchre, 0.15)]), white = P.whiteRender, raw = P.concreteRaw;
    const q = { jitter: false as const };
    yard(b, -27.6, 27.6, -21.6, 21.6, tint(P.paving, 0.02));
    b.box(W - 2, 0.05, 11, P.terrazzo, { at: [XC, 0.02, ZC], ...q });

    // ---- the posts, the glazed lobby set back between them
    const cols: Bx[] = [];
    for (let i = 0; i <= NB; i++) for (const z of [Z0 + 0.6, Z1 - 0.6]) cols.push([SX0 + BAY * i + (i === 0 ? 0.3 : i === NB ? -0.3 : 0), 0, z, 0.55, GF, 0.8]);
    boxes(b, cols, conc);
    for (const z of [Z0 + 0.6, Z1 - 0.6]) b.collider(W, 0.8, { at: [XC, 0, z] });
    b.box(BAY * 5, GF, 7.4, wall, { at: [XC, 0, ZC - 0.6], ...q });
    b.collider(BAY * 5, 7.4, { at: [XC, 0, ZC - 0.6] });
    const lz = ZC - 0.6 + 3.7;
    panes(b, [-2, -1, 0, 1, 2].map((i) => ({ x: XC + i * BAY, y: 0.1, z: lz, w: BAY - 0.4, h: GF - 0.8, f: '+z' as const })), P.windowDark, { out: 0.05 });
    panes(b, [-2, -1, 0, 1, 2].flatMap((i) => [-1, 1].map((s) => ({ x: XC + i * BAY + s * 0.6, y: 0.1, z: lz, w: 0.08, h: GF - 0.8, f: '+z' as const }))), P.steel, { out: 0.08 });
    panes(b, [-1.5, 0, 1.5].map((i) => ({ x: XC + i * BAY, y: 1.2, z: ZC - 4.3, w: 2, h: 1.4, f: '-z' as const })), P.windowDark, { out: 0.05 });

    // ---- the slab of offices
    b.box(W, TOP - GF, Z1 - Z0, wall, { at: [XC, GF, ZC], ...q });
    b.box(W + 0.5, 0.35, Z1 - Z0 + 0.4, conc, { at: [XC, GF - 0.1, ZC], ...q });
    boxes(b, [[XC, TOP, Z1 - 0.1, W + 0.3, 0.9, 0.25], [XC, TOP, Z0 + 0.1, W + 0.3, 0.9, 0.25], [SX0 + 0.1, TOP, ZC, 0.25, 0.9, Z1 - Z0], [SX1 - 0.1, TOP, ZC, 0.25, 0.9, Z1 - Z0]], conc);
    b.box(W - 0.4, 0.05, Z1 - Z0 - 0.4, P.cementPatch, { at: [XC, TOP + 0.05, ZC], ...q });
    // glass in long strips behind the breakers; plain windows at the back
    const gl: Pane[] = [], bk: Pane[] = [];
    for (let k = 0; k < UP; k++) for (let i = 0; i < NB; i++) {
      const x = SX0 + (i + 0.5) * BAY, y = GF + FL * k;
      gl.push({ x, y: y + 0.95, z: Z1, w: BAY - 0.5, h: 1.75, f: '+z' });
      bk.push({ x: x - 0.95, y: y + 1.0, z: Z0, w: 1.4, h: 1.55, f: '-z' }, { x: x + 0.95, y: y + 1.0, z: Z0, w: 1.4, h: 1.55, f: '-z' });
    }
    for (let k = 0; k < UP; k++) bk.push({ x: SX1, y: GF + FL * k + 0.5, z: ZC, w: 1.5, h: 2.3, f: '+x' });
    panes(b, [...gl, ...bk], P.windowDark, { out: 0.04 });
    // thin ledges over the back windows
    boxes(b, Array.from({ length: UP }, (_, k): Bx => [XC, GF + FL * k + 2.65, Z0 - 0.3, W, 0.12, 0.6]), conc);
    // the sun breakers: shelves and fins, one mesh
    const br: Bx[] = [];
    const inner = (x: number) => clad && Math.abs(x - XC) < BAY * 1.5 + 0.1;
    for (let k = 0; k <= UP; k++) {
      if (!clad) br.push([XC, GF + FL * k - (k === UP ? 0.1 : 0), Z1 + 0.5, W, 0.14, 1.0]);
      else for (const s of [-1, 1]) br.push([XC + s * (W / 2 + BAY * 1.5) / 2, GF + FL * k - (k === UP ? 0.1 : 0), Z1 + 0.5, W / 2 - BAY * 1.5, 0.14, 1.0]);
    }
    for (let i = 0; i <= NB * 3; i++) { const x = SX0 + (BAY / 3) * i; if (!inner(x) || Math.abs(Math.abs(x - XC) - BAY * 1.5) < 0.05) br.push([Math.min(SX1 - 0.07, Math.max(SX0 + 0.07, x)), GF, Z1 + 0.55, 0.13, TOP - GF, 0.9]); }
    boxes(b, br, white);

    // ---- the stair tower with its pierced screen
    const TH = TOP + 3.2, TZ = Z1 + 1.4;
    b.box(4.0, TH, 0.3, raw, { at: [TX, 0, TZ - 7.4], ...q });
    b.sym((s) => b.box(0.35, TH, 7.6, conc, { at: [TX + s * 2.0, 0, TZ - 3.8], ...q }));
    b.box(3.7, TH - 0.2, 0.15, P.concreteDark, { at: [TX, 0, TZ - 0.5], ...q });
    b.lattice(3.65, TH - 4.0, conc, { at: [TX, 3.4, TZ - 0.25], cells: [5, 21], bar: 0.16, border: 0.12, backing: null, ...q });
    b.box(4.7, 0.3, 8.2, conc, { at: [TX, TH, TZ - 3.8], ...q });
    panes(b, [{ x: TX, y: 0, z: TZ - 0.42, w: 1.8, h: 2.4, f: '+z' }], P.shutterGreenNile, { out: 0.06 });
    b.box(3.6, 0.2, 1.6, conc, { at: [TX, 2.8, TZ + 0.3], ...q });
    b.collider(4.4, 7.8, { at: [TX, 0, TZ - 3.8] });
    // roof: lift house, tanks, aerial
    boxes(b, [[6, TOP, ZC, 5, 2.6, 4.4], [16, TOP + 0.05, ZC - 1, 3.4, 1.7, 2.4]], raw);
    b.cyl(0.06, 7, P.steel, { at: [6, TOP + 2.6, ZC], segs: 5, ...q });

    // ---- the entrance canopy, on two legs, and the disc above the cornice
    b.box(9.6, 0.28, 6.4, conc, { at: [XC, 3.35, Z1 + 3.4], ...q });
    b.sym((s) => { b.beam([XC + s * 3.4, 0, Z1 + 5.4], [XC + s * 4.2, 3.4, Z1 + 5.0], 0.35, 0.35, conc, q); b.collider(0.6, 0.6, { at: [XC + s * 3.4, 0, Z1 + 5.4] }); });
    b.box(12, 0.12, 8, P.terrazzo, { at: [XC, 0.02, Z1 + 2.8], ...q });
    boxes(b, [[XC, 3.27, Z1 + 3.4, 2.4, 0.08, 0.14]], P.windowLit);
    b.light([XC, 0, Z1 + 3.6], 6, 0xdce8ff);
    b.box(4.4, 3.2, 0.3, conc, { at: [XC, TOP + 0.3, Z1 + 0.95], ...q });
    b.panel(2.3, 2.3, P.giltElectrum, { at: [XC, TOP + 0.75, Z1 + 1.1], shape: 'circle', depth: 0.12, ...q });

    // ---- the hall of the party: brick ends, a roof folded in five pleats
    const HX = -17.6, HZ = 7.4, hw = 15, hd = 15, hh = 4.6;
    b.box(hw, hh, hd, wall, { at: [HX, 0, HZ], ...q });
    b.box(hw + 0.3, 0.5, hd + 0.3, P.cementRender, { at: [HX, 0, HZ], ...q });
    b.collider(hw, hd, { at: [HX, 0, HZ] });
    const folds = 5, fw = (hw + 1) / folds, fr = 1.7, prof: [number, number][] = [];
    for (let i = 0; i <= folds * 2; i++) prof.push([-(hw + 1) / 2 + (i * fw) / 2, i % 2 ? fr : 0]);
    b.extrude([...prof, ...prof.map(([x, y]): [number, number] => [x, y + 0.24]).reverse()], hd + 2.2, white, { at: [HX, hh, HZ + 0.2], ...q });
    for (let i = 0; i < folds; i++) for (const [z, c] of [[HZ + hd / 2 - 0.1, P.windowDark], [HZ - hd / 2 + 0.1, wall]] as const)
      b.extrude([[-fw / 2 + 0.05, 0], [fw / 2 - 0.05, 0], [0, fr - 0.05]], 0.16, c, { at: [HX - (hw + 1) / 2 + fw * (i + 0.5), hh + 0.02, z], ...q });
    const hs: Pane[] = [];
    for (const u of [-6.2, -4.8, -3.4, 3.4, 4.8, 6.2]) hs.push({ x: HX + u, y: 0.9, z: HZ + hd / 2, w: 0.6, h: 3.0, f: '+z' });
    for (const u of [-5.4, -2.7, 0, 2.7, 5.4]) hs.push({ x: HX + hw / 2, y: 2.4, z: HZ + u, w: 1.6, h: 1.4, f: '+x' }, { x: HX - hw / 2, y: 2.4, z: HZ + u, w: 1.6, h: 1.4, f: '-x' });
    panes(b, hs, P.windowDark, { out: 0.04 });
    b.box(4.4, 2.7, 0.16, P.shutterGreenNile, { at: [HX, 0.1, HZ + hd / 2], ...q });
    b.box(6, 0.2, 2.2, conc, { at: [HX, 3.1, HZ + hd / 2 + 1.0], ...q });

    // ---- the square: a round fountain in clipped grass, kerbs in black and white, palms, a flag
    const FX = 11, FZ = 11.2, R = 5.4;
    b.cyl(R, 0.16, P.berseemGreen, { at: [FX, 0, FZ], segs: 24, ...q });
    for (const [c, m] of [[P.white, 0], [P.black, 1]] as const) for (let i = 0; i < 24; i++) if (i % 2 === m) { const a = (i / 24) * Math.PI * 2; b.box(1.44, 0.28, 0.24, c, { at: [FX + Math.sin(a) * (R + 0.05), 0, FZ + Math.cos(a) * (R + 0.05)], rotY: a, ...q }); }
    b.cyl(2.7, 0.55, P.terrazzo, { at: [FX, 0.1, FZ], segs: 16, ...q });
    b.cyl(2.4, 0.04, P.hajjBlue, { at: [FX, 0.63, FZ], segs: 16, ...q });
    b.cyl(0.3, 1.3, P.terrazzo, { at: [FX, 0.3, FZ], segs: 8, ...q });
    b.cyl(0.35, 0.3, P.terrazzo, { at: [FX, 1.5, FZ], rTop: 1.0, segs: 10, ...q });
    b.collider(5.6, 5.6, { at: [FX, 0, FZ] });
    b.box(44, 0.03, 4.6, P.tarmac, { at: [5, 0.04, 1.8], ...q });
    b.box(4.6, 0.03, 18, P.tarmac, { at: [24, 0.045, 12.4], ...q });
    const kw: Bx[] = [], kb: Bx[] = [];
    for (let i = 0; i < 32; i++) { const x = -9.4 + i * 0.97; if (x > 21.4) break; (i % 2 ? kb : kw).push([x, 0, 4.4, 0.97, 0.24, 0.24]); }
    boxes(b, kw, P.white); boxes(b, kb, P.black);
    datePalm(b, 8, [FX - 4, 0.1, FZ + 2.6], { seed: 2 });
    datePalm(b, 7.2, [FX + 4, 0.1, FZ - 2.4], { seed: 3 });
    datePalm(b, 7.6, [-5.2, 0, 18.4], { seed: 4 });
    for (const [x, z] of [[-7, 9], [-7, 13.4], [2.6, 18.4], [19.4, 18.6]]) b.box(2.0, 0.42, 0.55, raw, { at: [x, 0, z], ...q });
    flag(b, [0.2, 0, 9.6], 12, [P.sloganRed, P.white, P.black], { w: 3.0, fh: 2.0, pole: P.aluminium });
    b.cyl(1.0, 0.4, P.terrazzo, { at: [0.2, 0, 9.6], segs: 10, ...q });
    lamp(b, 'modern', [-8.2, 0, 6.6], 0);
    lamp(b, 'modern', [20.4, 0, 19.2], Math.PI);
    car(b, 'sixties', P.white, [16.5, 0.05, ZC + 0.6], 0);
    car(b, 'sixties', P.black, [20.5, 0.05, ZC + 0.4], 0);
    car(b, clad ? 'modern' : 'sixties', P.hajjBlue, [-3.6, 0.07, 1.8], Math.PI / 2);

    // ================ 1995: air conditioners, a few dishes
    if (cool) {
      const ac: Bx[] = [];
      for (let k = 0; k < UP; k++) for (let i = 0; i < NB; i++) {
        const x = SX0 + (i + 0.5) * BAY, y = GF + FL * k;
        if (hash(i, k + 60) < 0.62 && !inner(x)) ac.push([x + (hash(i, k) < 0.5 ? -1.33 : 1.33) * 0.98, y + 0.18, Z1 + 0.85, 0.85, 0.62, 0.6]);
        if (hash(i, k + 70) < 0.6) ac.push([x, y + 1.1, Z0 - 0.35, 0.8, 0.6, 0.55]);
      }
      for (const u of [-5.4, 0, 2.7]) ac.push([HX + hw / 2 + 0.35, 1.6, HZ + u, 0.55, 0.6, 0.85]);
      boxes(b, ac, P.giSheet);
      panes(b, ac.map(([x, y, z, w, h, d]) => (d > w ? { x: x + w / 2, y: y + 0.08, z, w: 0.5, h: h - 0.16, f: '+x' as const } : { x, y: y + 0.08, z: z > ZC ? z + d / 2 : z - d / 2, w: 0.5, h: h - 0.16, f: z > ZC ? '+z' as const : '-z' as const })), P.castIron, { out: 0.02 });
      for (const [x, z] of [[-14, -8], [-11.4, -8.6], [20, -12]] as [number, number][]) satelliteDish(b, [x, TOP + 0.1, z], 0.6, { r: 0.8 });
    }
    // ================ 2012: blue glass on the middle of the front, a steel fence
    if (clad) {
      const gw = BAY * 3;
      b.box(gw, TOP - GF + 0.6, 1.2, P.glassBlue, { at: [XC, GF, Z1 + 0.6], mat: 'glass', ...q });
      const mull: Pane[] = [];
      for (let i = 0; i <= 9; i++) mull.push({ x: XC - gw / 2 + (gw * i) / 9, y: GF, z: Z1 + 1.2, w: 0.08, h: TOP - GF + 0.6, f: '+z' });
      for (let k = 0; k <= UP * 2; k++) mull.push({ x: XC, y: GF + (k * FL) / 2, z: Z1 + 1.2, w: gw, h: 0.08, f: '+z' });
      panes(b, mull, P.acpSilver, { out: 0.04 });
      b.sym((s) => b.box(1.1, TOP - GF + 1.5, 1.4, P.acpSilver, { at: [XC + s * (gw / 2 + 0.55), GF, Z1 + 0.65], ...q }));
      const fence: Bx[] = [];
      const run = (x0: number, x1: number, z: number) => { for (let x = x0; x <= x1; x += 0.62) fence.push([x, 0.35, z, 0.05, 1.75, 0.05]); fence.push([(x0 + x1) / 2, 0.55, z, x1 - x0, 0.07, 0.07], [(x0 + x1) / 2, 1.9, z, x1 - x0, 0.07, 0.07]); };
      run(-27.4, 4.2, 21.5); run(9.8, 21, 21.5);
      boxes(b, fence, P.iron);
      const base: Bx[] = [[-11.6, 0, 21.5, 31.8, 0.4, 0.3], [15.4, 0, 21.5, 11.4, 0.4, 0.3]];
      for (const x of [-27.4, -19.5, -11.6, -3.7, 4.2, 9.8, 21]) base.push([x, 0, 21.5, 0.55, 2.3, 0.5]);
      boxes(b, base, P.cairoLimestone);
      b.collider(31.8, 0.4, { at: [-11.6, 0, 21.5] });
      b.collider(11.4, 0.4, { at: [15.4, 0, 21.5] });
    }
  },
};
