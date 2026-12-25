import { P, bays, pine, spread, tint, type Builder, type BuildingDef, type CurvedRoofOpts } from '@ah/kit';
import { block, ground, person, screens } from './shared';

/*
 * The lord's school (stands alone, 56 × 46 m, the street at +Z). Inside a plastered wall: the gate; the
 * lecture hall at the back of a gravel court, with its raised seat (the roof comes off in the
 * cut-away); a long range of rooms by subject on the left and the small hall for Confucius behind it;
 * on the right the fencing and spear hall and, along the wall, a 28 m archery range.
 */
const HX = -2.5; // centre of the lecture hall
const HZ = -10.0;
const KEN = 1.84; // the unit measured on the site of Hikone's school
const tile = P.ibushiTile;
const quiet = { sag: 0.24, upturn: 0.1, sweep: 1, ridgeColor: P.ibushiTileOld, ridgeEnds: 'oni' } as const;

export const domainSchool: BuildingDef = {
  id: 'domain-school',
  name: 'Domain school (hanko)',
  style: 'Late Edo, samurai official building',
  date: '1799',
  summary:
    'The lord’s school for the sons of his samurai, the domain school or hanko (藩校). By 1800 the samurai had been officials for two centuries, and domains short of money wanted able ones, so more than two hundred lords founded schools, most of them after the middle of the eighteenth century. ' +
    'The morning was for the Chinese classics, read aloud, and calligraphy; later came Japanese studies, mathematics, medicine and more, and there was sword, spear and bow practice for the body and for rank’s sake. ' +
    'The buildings are those of the class: a walled precinct with a tiled gate, a large matted hall with a raised seat for the lord, white plaster and unpainted timber. Children of townsmen did not come here.',
  materials: ['smoked grey tile', 'cypress and cedar, unpainted', 'white lime plaster', 'paper screens', 'raked gravel'],
  modelledOn:
    'Hikone’s school, founded in 1799 as the Keikokan and renamed Kodokan in 1830. Its lecture hall was moved in 1923 to the town centre, where it still stands as the Konki Kaikan, the only building of the school to survive. The hall here echoes it; the arrangement of the rest is a typical one, not a copy of Hikone’s plan.',
  lookFor: [
    { label: 'Tiled gate', note: 'A roofed gate in a white wall marks a place of rank; the school, like a retainer’s house, was entered through it from the street of the samurai quarter.', at: [-2.5, 4.4, 20.6] },
    { label: 'Lecture hall (kodo)', note: 'One large matted room opening through paper screens to a veranda, where the whole school heard the classics expounded.', at: [HX, 2.4, -4.9] },
    { label: 'Raised seat (jodan)', note: 'A floor one step higher at the end of the hall, kept for the lord, who came to listen and to watch examinations.', at: [HX - 7.0, 1.5, HZ] },
    { label: 'Hall for Confucius (seibyo)', note: 'A small tiled hall on a stone platform, where offerings were made to Confucius in spring and autumn.', at: [-20.4, 4.2, -15.2] },
    { label: 'Fencing and spear hall', note: 'A boarded building with a sprung board floor instead of mats, and barred windows set high for light and air.', at: [13.6, 3.0, 13.2] },
    { label: 'Archery range (yaba)', note: 'Arrows were shot from an open shed at small targets set in a bank of sand, 28 m away.', at: [23.2, 1.3, -16.9] },
  ],
  build(b) {
    const timber = P.hinokiAged;
    const plaster = P.shikkui;
    ground(b, -27.4, 27.4, -22.4, 22.0, tint(P.earth, 0.12), 0.04);
    ground(b, -18, 9, -3.4, 20.6, P.rakedGravel, 0.08);
    ground(b, HX - 1.1, HX + 1.1, -2.6, 20.8, P.paving, 0.11);

    // ---- the boundary: tiled plaster walls, with boards on the street side, and the gate
    const GX = HX, GZ = 20.8;
    b.plasterWall(27.4 + GX - 3.1, 1.9, { at: [(-27.4 + GX - 3.1) / 2, 0, GZ], boards: P.yakisugi, boardsTo: 0.45 });
    b.plasterWall(27.4 - GX - 3.1, 1.9, { at: [(27.4 + GX + 3.1) / 2, 0, GZ], boards: P.yakisugi, boardsTo: 0.45 });
    b.plasterWall(54.8, 1.9, { at: [0, 0, -22.2] });
    b.sym((s) => b.plasterWall(43, 1.9, { at: [s * 27.2, 0, -0.7], facing: '+x' }));
    gate(b, GX, GZ, timber);

    lectureHall(b, timber, plaster);

    // ---- the rooms by subject: a long range on the left, open to the court, its veranda facing it
    b.group({ at: [-22.6, 0, 4.4], rotY: Math.PI / 2 }, () => {
      const xs = spread(8, -11, 11);
      block(b, -11, 11, -2.6, 2.6, 0, 0.5, timber);
      block(b, -10.95, 10.95, -2.55, 2.55, 0.5, 3.0, plaster);
      block(b, -11, 11, -2.62, 2.58, 0.5, 1.3, P.sugiBoard);
      for (let i = 0; i < 9; i++) for (const z of [2.6, -2.6]) b.box(0.16, 3.0, 0.16, timber, { at: [-11 + i * 2.75, 0.02, z], jitter: false });
      b.box(22.2, 0.2, 0.22, timber, { at: [0, 2.35, 2.58] });
      for (const x of xs) screens(b, 2.45, 1.82, timber, [x, 0.52, 2.56], '+z', { cols: 6, rows: 4 });
      for (const x of [xs[1], xs[4], xs[6]]) screens(b, 1.5, 0.8, timber, [x, 1.45, -2.56], '-z', { cols: 4, rows: 2 });
      b.veranda(22, 5.2, 1.0, timber, { only: ['+z'], h: 0.46, spacing: 2.75, steps: [{ side: '+z', at: -5, w: 1.3, kind: 'stone' }, { side: '+z', at: 5, w: 1.3, kind: 'stone' }] });
      b.curvedRoof(22, 5.2, 1.7, tile, { at: [0, 3.0, 0], form: 'xuanshan', overhang: 1.25, drop: 0.35, verge: 0.5, ridgeH: 0.3, ridgeW: 0.24, soffit: P.sugiBoard, barge: timber, gegyo: false, wall: plaster, segs: 3, ...quiet });
    });

    // ---- the hall for Confucius: three metres square on a dressed platform, painted doors
    b.group({ at: [-20.4, 0, -16.2] }, () => {
      b.terrace(6.4, 6.0, 0.7, P.jinshanGranite, { stairs: [{ side: '+z', w: 1.9 }] });
      const w = 4.2, d = 3.9, y = 0.7;
      b.box(w, 2.8, d, plaster, { at: [0, y, 0] });
      for (const x of [-w / 2, -0.75, 0.75, w / 2]) for (const z of [-d / 2, d / 2]) b.cyl(0.12, 2.9, P.shuNuri, { at: [x, y, z], segs: 6, jitter: false });
      b.box(w + 0.3, 0.24, d + 0.3, P.shuNuri, { at: [0, y + 2.55, 0] });
      b.lattice(1.35, 2.2, P.lacquerRed, { at: [0, y + 0.08, d / 2], facing: '+z', pattern: 'grid', lower: 0.4, backing: P.windowDark });
      b.sym((s) => b.lattice(0.95, 1.3, P.glazeGreen, { at: [s * 1.42, y + 0.95, d / 2], facing: '+z', pattern: 'bars', cells: [5, 1], backing: P.windowDark }));
      b.curvedRoof(w, d, 1.9, tile, { at: [0, y + 2.8, 0], form: 'xieshan', overhang: 1.2, drop: 0.35, gableAt: 0.3, verge: 0.5, ridgeForm: 'noshi', ridgeH: 0.34, soffit: timber, barge: timber, wall: plaster, segs: 3, ...quiet });
    });

    // ---- the fencing and spear hall: boarded walls, high barred windows, a wide door to the court
    b.group({ at: [13.6, 0, 5.6] }, () => {
      const w = 8.6, d = 15, h = 3.8;
      const boards = tint(P.sugiBoard, -0.03);
      b.box(w, 0.55, d, P.ishigaki, { at: [0, 0, 0] });
      b.box(w - 0.1, h - 0.55, d - 0.1, plaster, { at: [0, 0.55, 0] });
      b.box(w, 1.75, d, boards, { at: [0, 0.55, 0] });
      for (const x of [-w / 2, w / 2]) for (let i = 0; i <= 6; i++) b.box(0.18, h, 0.18, timber, { at: [x, 0.02, -d / 2 + i * 2.5], jitter: false });
      for (const z of [-d / 2, d / 2]) for (const x of [-1.45, 1.45]) b.box(0.18, h, 0.18, timber, { at: [x, 0.02, z], jitter: false });
      for (let i = 0; i < 6; i++) b.sym((s) => {
        const z = -d / 2 + 1.25 + i * 2.5;
        if (s < 0 && (i === 2 || i === 3)) return;
        b.lattice(2.1, 0.8, timber, { at: [s * (w / 2 - 0.05), 2.5, z], facing: s > 0 ? '+x' : '-x', pattern: 'bars', cells: [9, 1], backing: P.windowDark });
      });
      b.box(0.08, 2.1, 4.6, P.black, { at: [-w / 2 - 0.02, 0.6, 0], jitter: false });
      b.sym((s) => b.box(0.1, 2.05, 1.15, boards, { at: [-w / 2 - 0.09, 0.62, s * 1.75] }));
      b.box(1.0, 0.3, 2.4, P.ishigaki, { at: [-w / 2 - 0.6, 0, 0] });
      for (const f of [1, -1]) b.lattice(2.4, 0.8, timber, { at: [0, 2.5, f * (d / 2 - 0.05)], facing: f > 0 ? '+z' : '-z', pattern: 'bars', cells: [9, 1], backing: P.windowDark });
      b.curvedRoof(w, d, 3.0, tile, { at: [0, h, 0], form: 'xieshan', ridge: 'z', overhang: 1.1, drop: 0.32, gableAt: 0.25, verge: 0.6, ridgeForm: 'noshi', ridgeH: 0.36, soffit: P.sugiBoard, barge: timber, gableGrid: timber, wall: plaster, segs: 3, ...quiet });
      // a rack of practice spears and swords by the door
      b.box(0.08, 0.08, 1.8, timber, { at: [-w / 2 - 0.3, 1.2, 4.6], jitter: false });
      for (let i = 0; i < 6; i++) b.beam([-w / 2 - 0.55, 0, 3.9 + i * 0.28], [-w / 2 - 0.15, i % 2 ? 2.7 : 1.5, 3.9 + i * 0.28], 0.045, 0.045, P.oak, { jitter: false });
    });

    // ---- the archery range along the right-hand wall: shed, grass, targets in a sand bank under a roof
    ground(b, 19.6, 26.6, -19, 16, P.grass, 0.07);
    b.group({ at: [23.1, 0, 14.6] }, () => {
      block(b, -3.2, 3.2, -1.6, 1.6, 0, 0.45, timber);
      for (const x of [-3.1, 0, 3.1]) b.box(0.16, 2.6, 0.16, timber, { at: [x, 0.2, 1.5] });
      b.sym((s) => b.box(0.16, 2.6, 0.16, timber, { at: [s * 3.1, 0.2, -1.5] }));
      b.box(6.2, 2.2, 0.1, plaster, { at: [0, 0.45, 1.5] });
      b.box(6.5, 0.2, 0.2, timber, { at: [0, 2.7, -1.5] });
      b.gable(6.4, 3.2, 1.0, tile, { at: [0, 2.8, 0], overhang: 0.5, thick: 0.14, wall: plaster });
      b.box(1.6, 1.1, 0.1, timber, { at: [-1.4, 0.45, 1.36] });
      for (let i = 0; i < 4; i++) b.beam([-2 + i * 0.4, 0.5, 1.2], [-2 + i * 0.4, 2.5, 1.35], 0.035, 0.05, P.oakDark, { jitter: false });
      person(b, 1.0, -0.9, 1.6, P.norenIndigo, 0.45);
    });
    b.group({ at: [23.1, 0, -17.6] }, () => {
      b.shed(6.4, 1.7, 1.5, P.sand, { high: '-z' });
      for (const x of [-2.1, -0.7, 0.7, 2.1]) {
        b.group({ at: [x, 0.62, 0.32], rot: [-0.72, 0, 0] }, () => {
          b.panel(0.42, 0, P.white, { shape: 'circle', at: [0, -0.1, 0], depth: 0.05 });
          b.panel(0.28, 0, P.black, { shape: 'circle', at: [0, -0.03, 0], depth: 0.07 });
          b.panel(0.14, 0, P.white, { shape: 'circle', at: [0, 0.04, 0], depth: 0.09 });
        });
      }
      for (const x of [-3.3, 3.3]) for (const z of [-1.1, 1.0]) b.box(0.15, 2.5, 0.15, timber, { at: [x, 0, z] });
      b.box(6.8, 2.4, 0.1, P.sugiBoard, { at: [0, 0, -1.1] });
      b.gable(6.8, 2.2, 0.7, tile, { at: [0, 2.5, 0], overhang: 0.35, thick: 0.14, wall: P.sugiBoard });
    });

    // ---- a kitchen and well behind the hall, pines, students in the court
    b.box(6.5, 2.7, 4.4, plaster, { at: [13.4, 0, -14.6] });
    b.box(6.56, 1.1, 4.46, P.sugiBoard, { at: [13.4, 0, -14.6] });
    b.panel(1.7, 1.95, P.oakDark, { at: [12.2, 0, -12.4], facing: '+z' });
    b.lattice(1.8, 0.8, timber, { at: [14.8, 1.3, -12.37], facing: '+z', pattern: 'bars', backing: P.windowDark });
    b.lattice(1.8, 0.8, timber, { at: [13.4, 1.3, -16.83], facing: '-z', pattern: 'bars', backing: P.windowDark });
    b.curvedRoof(6.5, 4.4, 1.5, tile, { at: [13.4, 2.7, -14.6], form: 'xuanshan', overhang: 0.7, verge: 0.4, segs: 2, ridgeH: 0.28, ridgeW: 0.22, wall: plaster, ...quiet });
    b.box(1.2, 0.75, 1.2, P.ishigaki, { at: [9.6, 0, -18.6] });
    b.box(0.9, 0.02, 0.9, P.black, { at: [9.6, 0.75, -18.6], jitter: false });
    pine(b, 5.2, [5.6, 0, 16.4], { seed: 3, rotY: 2.6 });
    pine(b, 4.4, [-15.2, 0, 17.2], { seed: 6, rotY: 0.5 });
    b.tree(6.5, { at: [-12.8, 0, -18.6], color: P.leafDark });
    b.tree(5.5, { at: [18.2, 0, -18.4], color: P.leafDark });
    person(b, -0.6, 6.2, 1.6, P.norenIndigo);
    person(b, -4.8, 9.4, 1.45, P.sugiBoard);
    person(b, 7.2, 5.6, 1.6, P.cladGrey);
    person(b, 6.6, 3.8, 1.55, P.norenIndigo);

    b.sym((s) => b.collider(s < 0 ? 27.4 + GX - 1.6 : 27.4 - GX - 1.6, 0.6, { at: [s < 0 ? (-27.4 + GX - 1.6) / 2 : (27.4 + GX + 1.6) / 2, 0, GZ] }));
    b.collider(54.8, 0.6, { at: [0, 0, -22.2] });
    b.sym((s) => b.collider(0.6, 43, { at: [s * 27.2, 0, -0.7] }));
    b.collider(10 * KEN, 6 * KEN, { at: [HX, 0, HZ] });
    b.collider(5.4, 22, { at: [-22.6, 0, 4.4] });
    b.collider(6.4, 6, { at: [-20.4, 0, -16.2] });
    b.collider(8.6, 15, { at: [13.6, 0, 5.6] });
    b.collider(6.6, 3, { at: [23.1, 0, 14.6] });
    b.collider(6.8, 2.4, { at: [23.1, 0, -17.6] });
    b.collider(6.5, 4.4, { at: [13.4, 0, -14.6] });
  },
};

/** A tiled two-post gate with small back posts (yakuimon), one leaf standing open, a guard's box beside it. */
function gate(b: Builder, x: number, z: number, timber: number): void {
  b.group({ at: [x, 0, z] }, () => {
    b.sym((s) => {
      b.box(0.36, 3.3, 0.3, timber, { at: [s * 1.6, 0, 0.3] });
      b.box(0.24, 3.3, 0.24, timber, { at: [s * 1.6, 0, -1.3] });
      b.box(0.2, 0.2, 2.1, timber, { at: [s * 1.6, 2.7, -0.5] });
      b.box(1.2, 2.3, 0.18, P.sugiBoard, { at: [s * 2.4, 0, 0.2] });
      b.box(0.1, 2.5, 1.45, tint(P.sugiBoard, -0.05), { at: [s * 1.42, 0.12, -0.55] });
      for (const y of [0.6, 1.9]) b.box(0.12, 0.12, 1.45, P.iron, { at: [s * 1.42, y, -0.55], jitter: false });
    });
    b.box(4.6, 0.34, 0.34, timber, { at: [0, 2.75, 0.3] });
    b.box(4.4, 0.26, 0.24, timber, { at: [0, 3.1, -1.3] });
    b.curvedRoof(4.4, 2.6, 1.45, tile, { at: [0, 3.3, -0.4], form: 'xuanshan', overhang: 0.8, verge: 0.55, ribs: 0.42, ribColor: P.ibushiTileOld, ridgeForm: 'noshi', ridgeH: 0.36, soffit: timber, barge: timber, wall: timber, segs: 2, ...quiet });
  });
}

/** The lecture hall: ten ken by six, with a formal entrance on its right, a veranda on three sides and the raised seat inside. */
function lectureHall(b: Builder, timber: number, plaster: number): void {
  const xs = bays(new Array(10).fill(KEN));
  const zs = bays(new Array(6).fill(KEN));
  const W = 10 * KEN, D = 6 * KEN, X = W / 2, Z = D / 2;
  const fl = 0.7, lintel = fl + 1.95, plate = 3.9;
  b.group({ at: [HX, 0, HZ] }, () => {
    b.pillars(xs.filter((_, i) => i % 2 === 0), [-Z, Z], 0.12, plate - 0.2, timber, { segs: 4, base: P.ishigaki, baseH: 0.12 });
    b.pillars([-X, X], zs.slice(1, -1), 0.12, plate - 0.2, timber, { segs: 4, base: P.ishigaki, baseH: 0.12 });
    b.box(W - 0.2, fl, D - 0.2, timber, {});
    b.box(W - 0.3, 0.04, D - 0.3, P.tatami, { at: [0, fl, 0], jitter: false });
    for (let i = 1; i < 10; i++) b.box(0.05, 0.012, D - 0.3, P.black, { at: [xs[i], fl + 0.036, 0], jitter: false });
    b.veranda(W, D, 1.3, timber, { only: ['+z', '-x'], h: fl - 0.06, steps: [{ side: '+z', at: 0, w: 2.4, kind: 'stone' }] });
    // screens to the front, plaster over the lintel, plaster and boards at the back
    for (let i = 0; i < 9; i++) {
      if (i === 4 || i === 5) continue; // the middle stands open
      screens(b, KEN - 0.12, lintel - fl, timber, [(xs[i] + xs[i + 1]) / 2, fl, Z - 0.02], '+z', { cols: 4, rows: 4 });
    }
    b.box(W, plate - lintel, 0.1, plaster, { at: [0, lintel, Z] });
    b.box(W, plate, 0.1, plaster, { at: [0, 0, -Z] });
    b.box(W, 1.6, 0.14, P.sugiBoard, { at: [0, 0.15, -Z] });
    for (const i of [2, 4, 6, 8]) screens(b, 1.5, 0.8, timber, [(xs[i] + xs[i + 1]) / 2, 1.85, -Z - 0.05], '-z', { cols: 4, rows: 2 });
    b.sym((s) => {
      b.box(0.1, plate, D, plaster, { at: [s * X, 0, 0] });
      b.box(0.14, 1.6, D, P.sugiBoard, { at: [s * X, 0.15, 0] });
      for (const z of [-3.7, 0, 3.7]) screens(b, 1.6, 0.8, timber, [s * (X + 0.05), 1.85, z], s > 0 ? '+x' : '-x', { cols: 4, rows: 2 });
    });
    b.box(W + 0.26, 0.15, 0.24, timber, { at: [0, lintel, Z] });
    for (const z of [Z, -Z]) b.box(W + 0.3, 0.24, 0.2, timber, { at: [0, plate - 0.2, z] });
    b.sym((s) => b.box(0.2, 0.24, D + 0.3, timber, { at: [s * X, plate - 0.2, 0] }));

    // inside: the raised seat with its alcove, the lecturer's desk, low book rests in rows
    const s0 = -X + 0.15;
    b.box(2 * KEN, 0.24, D - 2.6, P.lacquerBlack, { at: [s0 + KEN, fl + 0.02, -0.4], jitter: false });
    b.box(2 * KEN - 0.1, 0.03, D - 2.7, P.tatami, { at: [s0 + KEN - 0.05, fl + 0.26, -0.4], jitter: false });
    b.box(0.08, 1.9, 2.2, P.gold, { at: [s0 + 0.12, fl + 0.4, -0.4], jitter: false });
    b.box(0.1, 1.5, 0.7, P.shojiPaper, { at: [s0 + 0.14, fl + 0.7, -0.4], jitter: false, glow: false });
    b.box(1.0, 0.1, 1.0, P.norenBrown, { at: [s0 + 1.4, fl + 0.29, -0.4], jitter: false });
    b.box(0.45, 0.4, 1.0, P.lacquerBlack, { at: [-X + 5.0, fl + 0.04, -0.4], jitter: false });
    for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) {
      const x = -X + 7.1 + i * 1.75, z = -Z + 1.6 + j * 1.3;
      b.box(0.32, 0.3, 0.5, P.cedar, { at: [x, fl + 0.04, z], jitter: false });
    }
    if (b.cutaway) {
      person(b, -X + 4.4, -0.4, 1.05, P.norenBrown, fl + 0.04);
      for (const [i, j] of [[0, 1], [0, 4], [1, 2], [1, 5], [2, 0], [2, 3], [3, 5], [3, 1], [4, 4], [4, 2], [5, 3], [5, 6]]) person(b, -X + 7.65 + i * 1.75, -Z + 1.6 + j * 1.3, 0.85, (i + j) % 2 ? P.norenIndigo : P.cladGrey, fl + 0.04);
    }

    const roof: CurvedRoofOpts = { form: 'xieshan', overhang: 1.75, drop: 0.55, gableAt: 0.26, verge: 0.85, ridgeForm: 'noshi', ridgeH: 0.55, soffit: timber, rafters: 1.0, barge: timber, gableGrid: timber, wall: plaster, ...quiet };
    if (!b.cutaway) b.curvedRoof(W, D, 4.4, tile, { at: [0, plate, 0], ...roof });

    // the formal entrance: a gabled porch on the right end of the front
    const ex = X - KEN;
    b.box(2 * KEN - 0.3, 0.42, 1.5, timber, { at: [ex, 0, Z + 1.0] });
    b.box(2 * KEN, 0.16, 1.0, P.ishigaki, { at: [ex, 0, Z + 2.2] });
    b.chidori(4.3, 3.6, 1.35, tile, { at: [ex, 3.0, Z + 1.1], barge: timber, gegyo: true, wall: plaster, grid: timber, soffit: timber, ridge: P.ibushiTileOld });
    b.sym((s) => b.box(0.2, 3.0, 0.2, timber, { at: [ex + s * 1.75, 0, Z + 2.4] }));
    b.box(4.0, 0.24, 0.2, timber, { at: [ex, 2.72, Z + 2.4] });
  });
}
