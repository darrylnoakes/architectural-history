import { P, datePalm, mix, tint, waterJars, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { Bag, boxes, digRect, floor, patch, river, shaft, sheet, type Bx, type Rect, type XZ } from './shared';

/*
 * Stands alone, 30 x 36, its gate on the road at +Z, its back (-Z) on the river bank.
 * Dug: the edge of the river, 2.4 m (x -15 to 15, z -18 to -13.4); three filter beds in one pit, 1.5 m
 * (x -14.6 to -1.4, z -11.6 to 6.4). Water in the beds at -0.25.
 */
const TX = 4.6, TZ = -7.6;
const BEDS: Rect[] = [[-12.6, -3.4, -9.6, -5.6], [-12.6, -3.4, -4.6, -0.6], [-12.6, -3.4, 0.4, 4.4]];
const TAU = Math.PI * 2;

export const waterTower: BuildingDef = {
  id: 'water-tower',
  name: 'Municipal waterworks',
  style: 'Interwar concrete',
  date: '1935',
  summary:
    'Until now the town drank from the river. Water carriers brought it in goatskins, and it was left to clear in porous jars of Qena clay. Now a motor pump lifts it to open beds of sand, which strain out silt and most germs, and then to a tank 20 m up, from which it runs down by its own weight to taps in the streets and in some of the houses. ' +
    'The tower is reinforced concrete, still a new material in the province, and it is one of the tallest things in town. Provincial towns got works like this between the 1920s and the 1950s; most villages waited longer and went on drinking from the canal. ' +
    'When the High Dam ended the flood in 1964 the river lost nearly all its red-brown silt. The sand now tended to clog less with mud and more with green algae, and the works no longer had to cope with a river that rose and fell by several metres every year.',
  materials: ['reinforced concrete', 'cement render', 'sand and gravel', 'cast-iron pipes', 'steel railings'],
  modelledOn:
    'A general example. Schemes for the smaller provincial towns were described to the Institution of Civil Engineers in London in 1925, but the plan and the tower here follow no single works.',
  revisions: [
    { year: 1970, note: 'By 1970 the town has several times as many people as in 1935, and electricity from the High Dam. A second, taller tank on a single hollow stem is built beside the first.' },
    { year: 1998, note: 'In the 1990s closed steel filters painted blue take over from one of the open beds. They clean the same water in a small part of the space.' },
  ],
  lookFor: [
    { label: 'Water tower', note: 'The higher the tank, the further its water runs without a pump. It fills by night and empties by day.', at: [4.6, 23.2, -3.1] },
    { label: 'Legs and ring beams', note: 'Eight slender legs tied together by rings at three levels, so that none can bend outward under some three hundred tonnes of water.', at: [4.6, 10.1, -4.0] },
    { label: 'Spiral stair', note: 'It winds up round the pipe that feeds the tank, for the man who reads the level.', at: [4.6, 6.6, -6.2] },
    { label: 'Filter beds', note: 'Water sinks slowly through a metre of sand. One bed is always drained, so that the dirty top layer can be scraped off.', at: [-8, 0.5, -2.6] },
    { label: 'Pump room', note: 'A flat roof, a rounded corner and a band of windows: the modern style of the 1930s, in plaster on brick.', at: [11.2, 3.0, 10.4] },
    { label: 'Street tap', note: 'A public tap outside the railings. Women fill the same jars here that they once filled at the river.', at: [-3.6, 1.3, 17.2] },
  ],
  build(b) {
    const c = P.concreteWhite, cd = tint(P.concrete, 0.03), render = P.stuccoIvory, J = { jitter: false };
    const later = b.since(1970), last = b.since(1998);
    river(b, 15, -18, -13.4);
    digRect(b, [-14.6, -1.4, -11.6, 6.4], 1.5);

    // ---- ground: paving round the beds, clipped lawn, a gravel drive
    floor(b, [-14.75, -1.25, -11.75, 6.55], 0.1, 0.3, cd, BEDS);
    patch(b, [-1.25, 15, -12.6, 2.6], 0.05, P.desertGravel);
    patch(b, [-1.25, 2.4, 2.6, 17.0], 0.05, tint(P.desertGravel, 0.03));
    patch(b, [2.45, 14.6, 2.6, 11.8], 0.05, P.desertGravel);
    patch(b, [-14.6, -1.3, 6.55, 16.4], 0.07, mix(P.berseemGreen, P.grassDry, 0.45));
    patch(b, [2.45, 14.6, 11.8, 16.4], 0.07, mix(P.berseemGreen, P.grassDry, 0.45));

    // ---- the filter beds: two at work, one drained to its sand and half scraped
    BEDS.forEach((r, i) => {
      shaft(b, r, -1.5, 0.1, tint(cd, -0.04));
      const [x0, x1, z0, z1] = r, xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, k = 0.3;
      boxes(b, [[xm, 0.1, z0 - k / 2, x1 - x0 + 2 * k, 0.4, k], [xm, 0.1, z1 + k / 2, x1 - x0 + 2 * k, 0.4, k], [x0 - k / 2, 0.1, zm, k, 0.4, z1 - z0], [x1 + k / 2, 0.1, zm, k, 0.4, z1 - z0]], c, J);
      if (i < 2) sheet(b, r, -0.25, mix(P.nileWater, P.water, 0.35 + i * 0.3));
      else {
        patchAt(b, r, -0.75, P.desertSand);
        patchAt(b, [x0, x0 + 4.6, z0, z1], -0.68, mix(P.floodSilt, P.algaeGreen, 0.4));
        for (const [u, v] of [[0.8, 0.2], [1.8, -0.9], [2.9, 0.7]] as const) b.lathe([[0.5, 0], [0.01, 0.38]], mix(P.floodSilt, P.algaeGreen, 0.25), { at: [xm + u, -0.75, zm + v], segs: 7, ...J });
        b.beam([x0 + 5.0, -0.7, zm + 1.6], [x0 + 5.3, 0.55, z1 + 0.1], 0.06, 0.06, P.palmLog, J);
      }
      // inlet pipe and valve wheel on the side of the river main
      b.beam([x1 + 1.3, 0.35, zm], [x1 - 0.35, 0.35, zm], 0.2, 0.2, P.castIron, J);
      b.cyl(0.05, 0.75, P.iron, { at: [x1 + 0.95, 0.4, zm], segs: 5, ...J });
      b.cyl(0.26, 0.05, P.postRed, { at: [x1 + 0.95, 1.12, zm], segs: 10, ...J });
    });
    // the main from the river
    b.beam([-2.1, 0.35, 4.6], [-2.1, 0.35, -12.6], 0.3, 0.3, P.castIron, J);
    b.beam([-2.1, 0.35, -12.6], [-2.1, -2.0, -16.6], 0.3, 0.3, P.castIron, J);
    boxes(b, [[-2.1, -1.2, -14.2, 0.9, 1.0, 0.5], [-2.1, 0, -12.6, 1.2, 0.65, 1.0]], cd, J);
    b.beam([-2.1, 0.35, -8.2], [TX - 0.4, 0.35, TZ], 0.26, 0.26, P.castIron, J);

    tower(b, c, cd);

    // ---- the pump room: one storey, its street corner rounded, a band of steel windows running round it
    const px0 = 3.4, px1 = 12.8, pz0 = 4.4, pz1 = 10.4, rr = 2.2, h = 3.9;
    const plan = (o: number): XZ[] => {
      const q: XZ[] = [[px0 - o, pz0 - o], [px1 + o, pz0 - o]];
      for (let i = 0; i <= 6; i++) { const a = (i / 6) * (Math.PI / 2); q.push([px1 - rr + Math.cos(a) * (rr + o), pz1 - rr + Math.sin(a) * (rr + o)]); }
      q.push([px0 - o, pz1 + o]);
      return q;
    };
    const slab = (o: number, y: number, t: number, col: number) => b.extrude(plan(o).map(([x, z]) => [x, -z] as XZ), t, col, { at: [0, y + t / 2, 0], rot: [-Math.PI / 2, 0, 0], ...J });
    slab(0.06, 0, 0.5, P.khedivalOchre);
    slab(0, 0.05, h, render);
    slab(0.55, h - 0.05, 0.2, c);
    slab(0.02, h + 0.1, 0.55, render);
    slab(0.05, 1.32, 0.12, c);
    slab(0.05, 2.62, 0.12, c);
    // the window band follows the curve
    const G = new Bag(), Mu = new Bag(), pts = plan(0.04), from: XZ = [7.6, pz1 + 0.04];
    const line: XZ[] = [[px1 + 0.04, 6.0], ...pts.slice(2, 9), from];
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, d] = [line[i], line[i + 1]], L = Math.hypot(d[0] - a[0], d[1] - a[1]);
      G.quad([a[0], 1.44, a[1]], [d[0], 1.44, d[1]], [d[0], 2.62, d[1]], [a[0], 2.62, a[1]]);
      const k = Math.max(1, Math.round(L / 0.8));
      for (let j = 0; j < k; j++) { const x = a[0] + ((d[0] - a[0]) * j) / k, z = a[1] + ((d[1] - a[1]) * j) / k; Mu.box([x, 1.44, z, 0.09, 1.18, 0.09]); }
    }
    G.put(b, P.windowDark, J);
    Mu.put(b, P.shutterGreenNile, J);
    b.panel(1.5, 2.45, P.shutterGreenNile, { at: [5.2, 0.05, pz1], facing: '+z', depth: 0.08 });
    b.box(2.6, 0.14, 1.3, c, { at: [5.2, 2.75, pz1 + 0.65], ...J });
    b.box(2.2, 0.12, 0.9, cd, { at: [5.2, 0, pz1 + 0.5], ...J });
    for (const x of [5.0, 8.1, 11.2]) b.window(1.5, 1.15, { at: [x, 1.45, pz0], facing: '-z', frame: P.shutterGreenNile, bars: [3, 1], ...J });
    b.window(1.5, 1.15, { at: [px0, 1.45, 7.4], facing: '-x', frame: P.shutterGreenNile, bars: [3, 1], ...J });
    b.beam([4.6, 0.35, TZ + 0.4], [4.6, 0.35, pz0], 0.26, 0.26, P.castIron, J);
    boxes(b, [[6.0, h + 0.1, 5.8, 1.6, 1.0, 1.2]], render, J);

    // ---- hedge and railings on the street, walls on the other sides, a gate
    const hedge = P.hedge, iron = P.shutterGreenNile;
    boxes(b, [[-8.1, 0, 16.3, 12.9, 0.95, 0.7], [8.6, 0, 16.3, 12.2, 0.95, 0.7], [2.2, 0, 13.9, 0.6, 0.7, 4.2], [-1.2, 0, 11.8, 0.6, 0.7, 8.6]], hedge, J);
    const pier: Bx[] = [], rail: Bx[] = [];
    for (const [a, d] of [[-14.7, -1.5], [2.7, 14.7]] as const) {
      const m = (a + d) / 2, L = d - a, n = Math.round(L / 3.2);
      pier.push([m, 0, 17.2, L, 0.45, 0.3]);
      for (let i = 0; i <= n; i++) pier.push([a + (L * i) / n, 0, 17.2, 0.4, 1.75, 0.4]);
      rail.push([m, 1.4, 17.2, L, 0.06, 0.06], [m, 0.62, 17.2, L, 0.05, 0.05]);
      const k = Math.round(L / 0.62);
      for (let i = 1; i < k; i++) rail.push([a + (L * i) / k, 0.45, 17.2, 0.035, 1.05, 0.035]);
      b.collider(L, 0.5, { at: [m, 0, 17.2] });
    }
    for (const x of [-1.5, 2.7]) pier.push([x, 0, 17.2, 0.6, 2.4, 0.6], [x, 2.4, 17.2, 0.8, 0.14, 0.8]);
    boxes(b, pier, render, J);
    boxes(b, rail, iron, J);
    b.sym((s) => b.box(1.9, 1.6, 0.06, iron, { at: [0.6 + s * 1.75, 0.15, 16.2], rotY: s * 1.35, ...J }));
    for (const s of [1, -1]) { b.box(0.25, 1.7, 29.6, render, { at: [s * 14.8, 0, 2.4], ...J }); b.box(0.36, 0.1, 29.6, c, { at: [s * 14.8, 1.7, 2.4], ...J }); b.collider(0.3, 29.6, { at: [s * 14.8, 0, 2.4] }); }
    // lawn: a round bed with a palm
    b.lasting(() => {
      b.lathe([[1.7, 0], [1.6, 0.35], [0.01, 0.35]], tint(hedge, 0.05), { at: [-8, 0.05, 11.8], segs: 12, ...J });
      b.lathe([[1.35, 0.36], [0.9, 0.5], [0.4, 0.5]], P.intonacoRose, { at: [-8, 0.05, 11.8], segs: 12, ...J });
    });
    datePalm(b, 8, [-8, 0, 11.8], { seed: 4 });
    // the street tap and its jars
    boxes(b, [[-3.6, 0, 17.55, 1.3, 0.14, 0.7], [-3.6, 0.1, 17.42, 0.5, 1.15, 0.24]], cd, J);
    boxes(b, [[-3.6, 0.9, 17.62, 0.08, 0.08, 0.2]], P.bronze, J);
    waterJars(b, [-5.4, 0, 17.65], 0, { kind: 'ballas', n: 3 });

    // ---- electric light: globes on the gate, one over the pump-room door
    for (const x of [-1.5, 2.7]) b.sphere(0.24, P.windowLit, { at: [x, 2.78, 17.2], segs: 7, ...J });
    b.light([0.6, 0.05, 17.0], 6, 0xffe0b0);
    b.sphere(0.13, P.windowLit, { at: [5.2, 2.62, pz1 + 0.6], segs: 6, ...J });
    b.light([5.2, 0.1, pz1 + 1.0], 3.5, 0xffe0b0);

    b.collider(px1 - px0, pz1 - pz0, { at: [(px0 + px1) / 2, 0, (pz0 + pz1) / 2] });
    b.collider(3.4, 3.4, { at: [TX, 0, TZ] });
    b.collider(9.9, 14.7, { at: [-8, 0, -2.6] });

    // ================= the revisions, built last
    if (later) {
      const x = 10.4, z = -0.8;
      b.lathe([[2.3, -0.05], [2.3, 0.5], [1.45, 0.9], [1.3, 25.5], [1.8, 27.2], [4.2, 30.0], [4.35, 30.4], [4.35, 33.6], [4.0, 33.9], [1.2, 34.7], [0.01, 34.7]], P.concreteRaw, { at: [x, 0, z], segs: 20, ...J });
      b.lathe([[4.37, 32.9], [4.46, 32.95], [4.46, 33.4], [4.37, 33.45]], P.hajjBlue, { at: [x, 0, z], segs: 20, ...J });
      b.cyl(0.5, 0.7, P.concreteRaw, { at: [x, 34.6, z], segs: 8, ...J });
      b.panel(0.9, 2.0, P.shutterGreenNile, { at: [x, 0.5, z + 1.62], facing: '+z', depth: 0.2 });
      for (const y of [6, 12, 18, 24]) b.panel(0.4, 0.9, P.windowDark, { at: [x, y, z + 1.33], facing: '+z', depth: 0.05 });
      b.beam([TX + 0.4, 0.3, TZ + 0.3], [x - 1.4, 0.3, z - 1], 0.26, 0.26, P.castIron, J);
      b.sphere(0.12, P.neonRed, { at: [x, 35.4, z], segs: 5, ...J });
      b.collider(4.4, 4.4, { at: [x, 0, z] });
    }
    if (last) {
      const [x0, x1, z0, z1] = BEDS[2], zm = (z0 + z1) / 2, blue = P.cladBlue;
      b.box(x1 - x0 + 0.5, 0.2, z1 - z0 + 0.5, P.concrete, { at: [(x0 + x1) / 2, 0.42, zm], ...J });
      for (let i = 0; i < 3; i++) {
        const x = x0 + 1.7 + i * 2.9;
        b.lathe([[0.5, 0.35], [1.15, 0.65], [1.15, 2.7], [0.6, 3.15], [0.01, 3.2]], blue, { at: [x, 0.6, zm - 0.35], segs: 12, ...J });
        boxes(b, [-0.75, 0.75].flatMap((u) => [-0.75, 0.75].map((v) => [x + u, 0.6, zm - 0.35 + v, 0.14, 0.8, 0.14] as Bx)), tint(blue, -0.1), J);
        b.beam([x, 1.4, zm + 0.7], [x, 1.4, zm + 1.5], 0.18, 0.18, P.steel, J);
        b.cyl(0.2, 0.05, P.postRed, { at: [x, 1.85, zm + 1.3], segs: 8, ...J });
      }
      b.beam([x0 + 0.6, 1.4, zm + 1.5], [x1 + 1.2, 1.4, zm + 1.5], 0.22, 0.22, P.steel, J);
      b.beam([x1 + 1.2, 1.4, zm + 1.5], [x1 + 1.2, 0.3, zm + 1.5], 0.22, 0.22, P.steel, J);
      b.box(1.0, 1.5, 0.45, P.cladGrey, { at: [x1 - 0.3, 0.6, zm - 1.2], ...J });
    }
  },
};

function patchAt(b: Builder, [x0, x1, z0, z1]: Rect, y: number, color: number): void {
  const T = new Bag();
  T.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]);
  T.put(b, color, { jitter: false });
}

/** The tower: 28 m to the top of the vent, the tank's floor at 19.8 m. */
function tower(b: Builder, c: number, cd: number): void {
  const J = { jitter: false }, R = 3.75, top = 19.6;
  b.group({ at: [TX, 0, TZ] }, () => {
    b.lathe([[4.9, -0.05], [4.9, 0.3], [0.01, 0.3]], cd, { segs: 16, ...J });
    const p = (i: number, y: number, r = R): Vec3 => [Math.sin(((i + 0.5) / 8) * TAU) * r, y, Math.cos(((i + 0.5) / 8) * TAU) * r];
    for (let i = 0; i < 8; i++) {
      const [x, , z] = p(i, 0), a = ((i + 0.5) / 8) * TAU;
      b.box(0.52, top - 0.2, 0.62, c, { at: [x, 0.25, z], rotY: a, ...J });
      for (const y of [5.1, 10.0, 14.9]) b.beam(p(i, y), p(i + 1, y), 0.36, 0.5, c, J);
    }
    b.lathe([[3.3, top], [4.15, top], [4.15, top + 0.55], [4.35, top + 1.1], [4.35, 25.4], [4.75, 25.5], [4.75, 25.75], [4.3, 25.85], [2.9, 26.7], [0.8, 27.15]], c, { segs: 20, ...J });
    b.lathe([[4.3, top + 0.6], [2.2, top - 0.1], [0.01, top - 0.25]], cd, { segs: 16, ...J });
    for (const y of [21.4, 24.6]) b.lathe([[4.36, y], [4.46, y + 0.05], [4.46, y + 0.25], [4.36, y + 0.3]], tint(c, -0.08), { segs: 20, ...J });
    b.lathe([[0.75, 27.0], [0.75, 27.7], [1.0, 27.72], [0.01, 28.2]], c, { segs: 10, ...J });
    // the rising main, and the stair winding round it
    b.cyl(0.42, top, cd, { at: [0, 0.2, 0], segs: 10, ...J });
    const n = 66, dy = (top - 0.6) / n, da = TAU / 13, S = new Bag(), B = new Bag();
    const q = (r: number, i: number, y: number): [number, number, number] => [Math.sin(i * da) * r, y, Math.cos(i * da) * r];
    for (let i = 0; i < n; i++) {
      const y = 0.35 + (i + 1) * dy;
      S.quad(q(0.4, i, y), q(1.45, i, y), q(1.45, i + 1, y), q(0.4, i + 1, y));
      S.quad(q(0.4, i, y - dy), q(1.45, i, y - dy), q(1.45, i, y), q(0.4, i, y));
      if (i % 2 === 0) {
        B.quad(q(1.46, i, y - 0.22), q(1.46, i + 2, y - 0.22 + 2 * dy), q(1.46, i + 2, y + 0.05 + 2 * dy), q(1.46, i, y + 0.05));
        B.quad(q(1.46, i, y + 0.8), q(1.46, i + 2, y + 0.8 + 2 * dy), q(1.46, i + 2, y + 0.9 + 2 * dy), q(1.46, i, y + 0.9));
      }
    }
    S.put(b, cd, J);
    B.put(b, P.shutterGreenNile, J);
  });
}
