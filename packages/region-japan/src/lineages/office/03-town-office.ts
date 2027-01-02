import { P, bays, curvedRoofHeight, tint, type BuildingDef, type Builder, type CurvedRoofOpts } from '@ah/kit';
import { Soup, gatePine, recordStore, type V3 } from './shared';

/*
 * The hero plot (40 x 44) at the main crossing of the merchants' streets: the street along +Z, with the
 * notice boards on it. The storehouse (KURA) and the pine stay for the county office.
 */

const KEN = 1.97;
const WALL_Z = 14.6;
const GATE_X = -5.4;

/** The notice-board place: a stone base with a railing, and on it a roofed rack of boards (until 1873). */
function noticeBoards(b: Builder, at: V3, rack: boolean): void {
  b.group({ at }, () => {
    const s = new Soup(b);
    b.stoneBase(6.2, 2.0, 0.95, P.ishigaki, { style: 'uchikomi', batter: 0.14, stone: 0.62, top: P.gravel, deck: false });
    if (rack) {
      const t = P.hinokiAged;
      const y = 0.95;
      for (const x of [-2.6, 0, 2.6]) s.block(t, 0.18, 2.75, 0.18, [x, y, -0.25]);
      for (const yy of [1.05, 2.45]) s.block(t, 5.5, 0.13, 0.1, [0, y + yy, -0.25], true);
      // the boards: slabs of cypress with a small gabled top, each with columns of strokes
      const boards: [number, number, number, number][] = [[-2.0, 1.1, 1.15, 0.8], [-0.78, 1.15, 1.0, 0.62], [0.62, 1.1, 1.0, 0.95], [1.95, 1.18, 0.95, 0.78]];
      for (const [x, yy, w, h] of boards) {
        s.block(P.hinoki, w, h, 0.06, [x, y + yy, -0.14], true);
        s.block(P.sugiBoard, w + 0.16, 0.08, 0.2, [x, y + yy + h, -0.12], true);
        const n = Math.round(w / 0.16);
        for (let i = 0; i < n; i++) s.rect(P.black, [x, y + yy, -0.11], '+z', -w / 2 + 0.12 + ((w - 0.24) * i) / Math.max(1, n - 1), 0.1 + ((i * 7) % 3) * 0.07, 0.035, h - 0.24 - ((i * 7) % 3) * 0.07, 0.01);
      }
      // the rail that keeps people off the base
      for (const x of [-3.0, -1.5, 0, 1.5, 3.0]) s.block(t, 0.1, 0.75, 0.1, [x, y, 0.88]);
      for (const yy of [0.35, 0.66]) s.block(t, 6.1, 0.07, 0.06, [0, y + yy, 0.88], true);
      for (const e of [1, -1]) s.block(t, 0.06, 0.07, 1.8, [e * 3.0, y + 0.66, 0], true);
      s.flush();
      b.curvedRoof(5.4, 1.1, 0.62, P.ibushiTile, { at: [0, y + 2.75, -0.2], form: 'xuanshan', overhang: 0.4, verge: 0.35, sag: 0.05, thick: 0.1, segs: 2, ridgeEnds: 'oni', ridgeH: 0.22, ridgeW: 0.2, ridgeColor: P.ibushiTileOld, soffit: t, barge: t, bargeH: 0.16, gegyo: false, wall: t });
    }
  });
}

export const townOffice: BuildingDef = {
  id: 'town-office',
  name: 'Town office',
  style: 'Early Edo',
  date: 'c. 1610',
  summary:
    'From here the lord’s town magistrate, a samurai, governed the townsmen; in practice he told their own elders what was wanted and they saw to it. Taxes, permits, quarrels and crimes among merchants and craftsmen all came through this gate. ' +
    'It is a samurai house put to public use: a gatehouse, a formal entrance and matted rooms, with a gravelled court beside them where petitioners knelt while officials sat above on the boards. ' +
    'Unlike the district office of nine centuries before, nothing is painted, nothing is symmetrical, and the building faces the street and not the south.',
  materials: ['cedar and cypress, unpainted', 'grey clay tiles', 'white lime plaster over earth', 'charred cedar boards', 'paper screens', 'raked gravel'],
  lookFor: [
    { label: 'Notice-board place (kosatsu-ba)', note: 'The shogun’s and the lord’s laws, brushed on boards and hung under a roof at the busiest crossing, for all to read or have read to them.', at: [11.5, 2.5, 19.9] },
    { label: 'Gatehouse (nagaya-mon)', note: 'A gate built through a row of small rooms for porters and guards. As a rule townspeople were not allowed a gate of this kind.', at: [GATE_X, 3.6, 17.2] },
    { label: 'Court for petitions (shirasu)', note: 'Named after its white gravel. Townsmen knelt on mats out here, below the officials on the veranda: rank was shown by height and by what was under one’s knees.', at: [3.6, 0.5, 6.0] },
    { label: 'Formal entrance (genkan)', note: 'A board step under its own gable, for samurai visitors only. Everyone else went round to the side.', at: [-6.9, 3.0, 4.7] },
    { label: 'Storehouse for the registers (dozo)', note: 'Thick earth walls plastered white, fireproof when the doors were shut, for the tax rolls and the registers of households.', at: [15, 3.9, -12.8] },
  ],
  modelledOn:
    'No single building: the town offices of the castle towns of Omi are gone. The hall and gatehouse follow surviving samurai gatehouses and a surviving local government office of the period, Takayama Jinya in Hida, much reduced; the notice-board place follows old photographs and drawings',
  influences: ['castle-town'],
  revisions: [
    { year: 1873, note: 'In February 1873 the new government ordered the notice boards taken down. Laws were to be printed and passed from office to office instead, and the stone base was left empty on the street.' },
  ],
  build(b) {
    const timber = P.hinokiAged;
    const plaster = P.shikkui;
    // ------------------------------------------------ the hall: nine by five bays, floor raised, set back and off centre
    const xs = bays(Array(9).fill(KEN) as number[]);
    const zs = bays(Array(5).fill(KEN) as number[]);
    const W = 9 * KEN, D = 5 * KEN, X = W / 2, Z = D / 2;
    const floor = 0.6, lintel = 2.45, beam = 3.35;
    const hx = -2.0, hz = -2.8;
    b.group({ at: [hx, 0, hz] }, () => {
      const s = new Soup(b);
      const f: V3 = [0, 0, Z], bk: V3 = [0, 0, -Z], rt: V3 = [X, 0, 0], lf: V3 = [-X, 0, 0];
      // posts on stones round the edge
      for (const x of xs) for (const z of [-Z, Z]) { s.block(timber, 0.18, beam, 0.18, [x, 0.1, z]); s.block(P.ishigaki, 0.42, 0.12, 0.42, [x, 0, z]); }
      for (const z of zs.slice(1, -1)) for (const x of [-X, X]) { s.block(timber, 0.18, beam, 0.18, [x, 0.1, z]); s.block(P.ishigaki, 0.42, 0.12, 0.42, [x, 0, z]); }
      for (const e of [1, -1]) {
        s.block(timber, W + 0.3, 0.26, 0.2, [0, beam - 0.2, e * Z], true);
        s.block(timber, 0.2, 0.26, D + 0.3, [e * X, beam - 0.2, 0], true);
        s.block(timber, W + 0.2, 0.13, 0.24, [0, lintel, e * Z], true);
        s.block(timber, 0.24, 0.13, D + 0.2, [e * X, lintel, 0], true);
      }
      s.block(timber, W, 0.14, D, [0, floor - 0.14, 0], true);
      s.block(P.black, W - 0.3, floor - 0.14, D - 0.3, [0, 0, 0]);
      // plaster above the lintel all round; below it boards and plaster on the closed sides
      s.box(plaster, -X, X, lintel, beam, Z - 0.05, Z + 0.03);
      s.box(plaster, X - 0.05, X + 0.03, lintel, beam, -Z, Z);
      s.box(plaster, -X, X, floor, beam, -Z - 0.03, -Z + 0.05);
      s.box(plaster, -X - 0.03, -X + 0.05, floor, beam, -Z, Z);
      s.box(P.sugiBoard, -X, X, 0.35, 1.45, -Z - 0.07, -Z);
      s.box(P.sugiBoard, -X - 0.07, -X, 0.35, 1.45, -Z, Z);
      // the front: the entrance takes the second and third bays; right of it paper screens, one bay in the round
      const leaf = (KEN - 0.18) / 2;
      const pair = (at: V3, face: '+z' | '+x' | '-z' | '-x', u: number) => {
        for (const e of [-1, 1]) s.shoji(at, face, u + (e * leaf) / 2, floor, leaf, lintel - floor, timber, e > 0 ? 0.06 : 0.02);
      };
      s.box(plaster, xs[0], xs[1], floor, lintel, Z - 0.05, Z + 0.03);
      s.box(P.sugiBoard, xs[0], xs[1], 0.35, 1.45, Z - 0.05, Z + 0.07);
      for (let i = 3; i < 9; i++) pair(f, '+z', (xs[i] + xs[i + 1]) / 2);
      for (const i of [2, 3, 4]) pair(rt, '+x', -(zs[i] + zs[i + 1]) / 2);
      s.box(plaster, X - 0.05, X + 0.03, floor, lintel, zs[0], zs[2]);
      s.box(P.sugiBoard, X - 0.05, X + 0.07, 0.35, 1.45, zs[0], zs[2]);
      for (const i of [2, 5, 7]) s.shoji(bk, '-z', (xs[i] + xs[i + 1]) / 2, 1.5, 1.6, 0.85, timber, 0.05, 0.05);
      for (const i of [1, 3]) s.shoji(lf, '-x', (zs[i] + zs[i + 1]) / 2, 1.5, 1.6, 0.85, timber, 0.05, 0.05);
      // the entrance: dark within, sliding boarded doors pushed aside
      const ex = (xs[1] + xs[3]) / 2;
      s.rect(P.black, f, '+z', ex, floor, 2 * KEN - 0.2, lintel - floor, 0.01);
      for (const e of [-1, 1]) s.rect(P.sugiBoard, f, '+z', ex + e * 1.42, floor, 0.95, lintel - floor, 0.05);
      s.flush();
      b.box(2.9, 0.32, 1.1, timber, { at: [ex, 0, Z + 0.62], jitter: false });
      b.box(3.2, 0.13, 0.8, P.ishigaki, { at: [ex, 0, Z + 1.7], jitter: false });
      // the boards the officials sat on, along the court side and round the corner
      b.veranda(W - 3 * KEN, D, 1.3, timber, { at: [(xs[3] + X) / 2, 0, 0], only: ['+z', '+x'], h: floor - 0.05, spacing: 2.3 });
      // roof
      const roof: CurvedRoofOpts = { form: 'xieshan', overhang: 1.75, drop: 0.52, sag: 0.24, upturn: 0.1, sweep: 1, gableAt: 0.26, verge: 0.8 };
      b.curvedRoof(W, D, 4.1, P.ibushiTile, { at: [0, beam + 0.06, 0], ...roof, ridgeEnds: 'oni', ridgeForm: 'noshi', ridgeH: 0.5, ridgeColor: P.ibushiTileOld, soffit: timber, barge: timber, gableGrid: timber, wall: plaster });
      const edge = Z + 1.2;
      const eave = beam + 0.06 + curvedRoofHeight(D, 4.1, edge, roof) - 0.3;
      for (const x of [xs[3] + 0.1, xs[5], xs[7], X + 1.2]) b.box(0.13, eave - 0.1, 0.13, timber, { at: [x, 0.1, edge], jitter: false });
      // the porch: a plain gable on two posts
      b.chidori(4.3, 2.9, 1.25, P.ibushiTile, { at: [ex, 2.65, Z + 1.25], facing: '+z', barge: timber, wall: plaster, grid: timber, ridge: P.ibushiTileOld });
      for (const e of [-1, 1]) b.box(0.2, 2.65, 0.2, timber, { at: [ex + e * 1.75, 0, Z + 2.25], jitter: false });
      b.box(3.9, 0.24, 0.2, timber, { at: [ex, 2.42, Z + 2.25], jitter: false });
      b.collider(W, D, { at: [hx, 0, hz] });
    });

    // ------------------------------------------------ the court for petitions, before the right half of the hall
    b.box(12.0, 0.06, 6.4, P.rakedGravel, { at: [3.6, 0, 6.7], jitter: false });
    b.box(3.0, 0.05, 12.0, tint(P.gravel, -0.02), { at: [-6.9, 0, 8.3], jitter: false });
    const s = new Soup(b);
    for (const x of [1.6, 3.6, 5.6]) s.block(P.thatch, 1.4, 0.04, 0.85, [x, 0.06, 6.0]);
    b.loose(() => s.flush()); // the petitioners' mats
    // a bamboo fence between the court and the entrance path, and one to the garden
    for (let i = 0; i < 9; i++) s.block(P.bamboo, 0.07, 1.5, 0.07, [-3.2, 0, 4.6 + i * 0.75]);
    for (const y of [0.35, 0.9, 1.35]) s.block(tint(P.bamboo, -0.08), 0.05, 0.06, 6.2, [-3.2, y, 7.6], true);
    // the waiting bench under a lean-to along the front wall
    s.block(P.sugiBoard, 7.0, 0.08, 0.6, [5.6, 0.42, WALL_Z - 0.75], true);
    for (const x of [2.4, 5.6, 8.8]) { s.block(timber, 0.12, 2.1, 0.12, [x, 0, WALL_Z - 1.5]); s.block(timber, 0.1, 0.42, 0.5, [x, 0, WALL_Z - 0.75]); }
    s.flush();
    b.box(7.6, 0.08, 1.8, P.kokera, { at: [5.6, 2.2, WALL_Z - 1.05], rot: [0.2, 0, 0], jitter: false });

    // ------------------------------------------------ the kitchen wing at the back, under shingles, joined to the hall
    b.group({ at: [-9.4, 0, -14.4] }, () => {
      const w = 11, d = 6.6, h = 2.9;
      const k = new Soup(b);
      k.block(P.tsuchikabe, w, h, d, [0, 0, 0]);
      k.block(P.sugiBoard, w + 0.1, 1.1, d + 0.1, [0, 0, 0]);
      for (const x of [-5.5, -2.75, 0, 2.75, 5.5]) for (const e of [1, -1]) k.block(timber, 0.18, h, 0.18, [x, 0, (e * d) / 2]);
      k.rect(P.sugiBoard, [0, 0, -d / 2], '-z', 1.4, 0.05, 1.7, 1.95, 0.1, true);
      k.rect(P.black, [0, 0, -d / 2], '-z', 0.95, 0.1, 0.75, 1.85, 0.12);
      for (const u of [-3.9, 4.1]) { k.rect(timber, [0, 0, -d / 2], '-z', u, 1.35, 1.6, 0.9, 0.08, true); k.rect(P.black, [0, 0, -d / 2], '-z', u, 1.42, 1.46, 0.76, 0.09); for (let i = 0; i < 6; i++) k.rect(timber, [0, 0, -d / 2], '-z', u - 0.6 + i * 0.24, 1.42, 0.07, 0.76, 0.11); }
      k.shoji([w / 2, 0, 0], '+x', 0.6, 0.4, 1.7, 1.9, timber, 0.07);
      k.shoji([-w / 2, 0, 0], '-x', 0, 1.3, 1.6, 0.9, timber, 0.07, 0.05);
      k.flush();
      b.curvedRoof(w, d, 2.3, P.kokera, { at: [0, h, 0], form: 'xuanshan', edge: 0.14, overhang: 0.8, verge: 0.6, sag: 0.08, segs: 2, ridgeEnds: 'none', ridgeH: 0.18, ridgeW: 0.5, ridgeColor: P.sugiBoard, wall: P.tsuchikabe });
      // the smoke vent astride the ridge
      b.box(1.7, 0.6, 1.1, P.black, { at: [-2, h + 2.2, 0], jitter: false });
      b.gable(1.9, 1.3, 0.45, P.kokera, { at: [-2, h + 2.8, 0], overhang: 0.25, thick: 0.1, wall: P.sugiBoard, jitter: false });
      b.collider(w, d, { at: [-9.4, 0, -14.4] });
    });
    // the passage from the hall
    b.box(2.4, 2.4, 4.2, P.sugiBoard, { at: [-6.6, 0, -9.4], jitter: false });
    b.gable(2.4, 4.2, 0.7, P.kokera, { at: [-6.6, 2.4, -9.4], ridge: 'z', overhang: 0.35, thick: 0.1, wall: P.sugiBoard, jitter: false });
    // a well under a little roof
    b.group({ at: [2.6, 0, -13.6] }, () => {
      b.cyl(0.7, 0.75, P.ishigaki, { segs: 8, jitter: false });
      b.cyl(0.52, 0.02, P.black, { at: [0, 0.75, 0], segs: 8, jitter: false });
      for (const e of [1, -1]) b.box(0.13, 2.4, 0.13, timber, { at: [e * 1.0, 0, 0], jitter: false });
      b.gable(2.4, 1.5, 0.5, P.kokera, { at: [0, 2.4, 0], overhang: 0.15, thick: 0.08, wall: P.sugiBoard, jitter: false });
      b.cyl(0.2, 0.3, P.hinoki, { at: [0.75, 0, 0.8], segs: 7, jitter: false });
    });
    recordStore(b);
    b.collider(5.6, 7, { at: [15, 0, -16.2] });

    // ------------------------------------------------ the gatehouse: rooms either side of a boarded gate
    const gw = 13.6, gd = 3.7, gh = 3.1;
    b.group({ at: [GATE_X, 0, WALL_Z] }, () => {
      const g = new Soup(b);
      const open = 3.4;
      const room = (gw - open) / 2;
      for (const e of [1, -1]) {
        const cx = e * (open / 2 + room / 2);
        g.block(plaster, room, gh, gd, [cx, 0, 0]);
        g.block(P.yakisugi, room + 0.08, 1.55, gd + 0.08, [cx, 0.12, 0]);
        g.block(P.ishigaki, room + 0.2, 0.2, gd + 0.2, [cx, 0, 0]);
        // a barred window to the street, a door and a paper window to the yard
        g.rect(timber, [cx, 0, gd / 2], '+z', 0, 1.75, 1.9, 0.75, 0.08, true);
        g.rect(P.black, [cx, 0, gd / 2], '+z', 0, 1.82, 1.76, 0.61, 0.09);
        for (let i = 0; i < 9; i++) g.rect(timber, [cx, 0, gd / 2], '+z', -0.76 + i * 0.19, 1.82, 0.08, 0.61, 0.13);
        g.rect(P.sugiBoard, [cx, 0, -gd / 2], '-z', e * 1.2, 0.2, 0.95, 1.85, 0.08, true);
        g.shoji([cx, 0, -gd / 2], '-z', -e * 0.8, 1.7, 1.4, 0.8, timber, 0.06, 0.04);
        g.block(timber, 0.34, gh - 0.1, 0.34, [e * (open / 2 - 0.05), 0, gd / 2 - 0.35]);
        g.block(timber, 0.2, gh - 0.1, 0.2, [e * (open / 2 - 0.05), 0, -gd / 2 + 0.3]);
        // the leaf, swung in
        g.block(P.keyaki, 0.1, 2.45, 1.5, [e * (open / 2 - 0.3), 0.08, 0.55], true);
        for (const y of [0.5, 1.3, 2.1]) g.block(P.iron, 0.13, 0.1, 1.5, [e * (open / 2 - 0.3), y, 0.55], true);
      }
      g.block(timber, open + 0.4, 0.36, 0.36, [0, 2.55, gd / 2 - 0.35], true);
      g.block(plaster, open, gh - 2.9, 0.1, [0, 2.9, gd / 2 - 0.35], true);
      g.block(timber, gw + 0.2, 0.2, 0.18, [0, gh - 0.1, gd / 2], true);
      g.block(timber, gw + 0.2, 0.2, 0.18, [0, gh - 0.1, -gd / 2], true);
      g.flush();
      b.curvedRoof(gw, gd, 1.6, P.ibushiTile, { at: [0, gh + 0.08, 0], form: 'xieshan', overhang: 0.95, drop: 0.35, sag: 0.18, upturn: 0.06, sweep: 1, gableAt: 0.36, verge: 0.5, segs: 2, ridgeEnds: 'oni', ridgeH: 0.4, ridgeColor: P.ibushiTileOld, soffit: timber, barge: timber, wall: plaster });
      for (const e of [1, -1]) b.collider(5.1, 3.9, { at: [GATE_X + e * 4.25, 0, WALL_Z] });
    });

    // ------------------------------------------------ the plastered wall round the rest
    const wall = { t: 0.4 } as const;
    const x0 = -19.2, x1 = 19.2, zb = -21.2;
    const gl = GATE_X - gw / 2, gr = GATE_X + gw / 2;
    b.plasterWall(gl - x0, 2.0, { at: [(gl + x0) / 2, 0, WALL_Z], ...wall });
    b.plasterWall(x1 - gr, 2.0, { at: [(gr + x1) / 2, 0, WALL_Z], ...wall, gate: { w: 1.3, at: -4.0, h: 1.8, leaves: true, roof: false } });
    for (const x of [x0, x1]) b.plasterWall(WALL_Z - zb, 2.0, { at: [x, 0, (WALL_Z + zb) / 2], facing: '+x', ...wall });
    b.plasterWall(x1 - x0, 2.0, { at: [0, 0, zb], ...wall });
    // charred boards over the lower half, plain boxes to save triangles
    const w = new Soup(b);
    const yb = 0.34, yt = 1.2;
    w.box(P.yakisugi, x0, gl, yb, yt, WALL_Z - 0.24, WALL_Z + 0.24);
    const cx = (gr + x1) / 2 - 4.0;
    w.box(P.yakisugi, gr, cx - 0.72, yb, yt, WALL_Z - 0.24, WALL_Z + 0.24);
    w.box(P.yakisugi, cx + 0.72, x1, yb, yt, WALL_Z - 0.24, WALL_Z + 0.24);
    for (const x of [x0, x1]) w.box(P.yakisugi, x - 0.24, x + 0.24, yb, yt, zb, WALL_Z);
    w.box(P.yakisugi, x0, x1, yb, yt, zb - 0.24, zb + 0.24);
    w.flush();
    b.collider(gl - x0, 0.5, { at: [(gl + x0) / 2, 0, WALL_Z] });
    b.collider(4.7, 0.5, { at: [gr + 2.35, 0, WALL_Z] });
    b.collider(9.0, 0.5, { at: [x1 - 4.5, 0, WALL_Z] });
    for (const x of [x0, x1]) b.collider(0.5, WALL_Z - zb, { at: [x, 0, (WALL_Z + zb) / 2] });
    b.collider(x1 - x0, 0.5, { at: [0, 0, zb] });

    gatePine(b);
    b.tree(6.5, { at: [6.6, 0, -18.2], kind: 'round' });
    b.tree(1.4, { at: [11.6, 0, 1.5], kind: 'bush', color: P.hedge });
    b.tree(1.1, { at: [12.8, 0, 3.4], kind: 'bush', color: P.hedge });

    // ------------------------------------------------ on the street: the notice boards. Last, because 1873 removes them
    noticeBoards(b, [11.5, 0, 18.9], !b.since(1873));
    b.collider(6.4, 2.2, { at: [11.5, 0, 18.9] });
  },
};
