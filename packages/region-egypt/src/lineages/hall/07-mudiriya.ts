import { P, acacia, car, donkey, lamp, mix, sycamoreFig, tint, type BuildingDef, type Vec3 } from '@ah/kit';
import { DARK, EARTH, boxes, flag, hash, mat, panes, posts, torch, yard, type Bx, type Pane } from './shared';

/*
 * Stands alone, 46 x 34. The long range lies across the plot, its front to the road (+Z); the law court wing
 * goes back on the left and the lock-up on the right, with a yard between them.
 */
const HL = 21.8; // half the length
const Z0 = -5.0, Z1 = 5.6; // back and front of the range
const PL = 0.7;
const F1 = 4.6, F2 = 4.4;
const TOP = PL + F1 + F2;
const ZC = (Z0 + Z1) / 2, D = Z1 - Z0;
const BAY = 3.3; // thirteen bays, the middle three under the raised centre
const CW = BAY * 3; // the raised centre
const CZ = Z1 + 0.9;
const CTOP = TOP + 2.0;

export const mudiriya: BuildingDef = {
  id: 'mudiriya',
  name: 'Provincial directorate (mudiriya)',
  style: 'Khedivial official',
  date: '1835',
  summary:
    'Muhammad Ali, governor and then master of Egypt from 1805, ended the farming of taxes and divided the country into districts and provinces that answered to Cairo. By the 1830s a province was a mudiriya and its director a mudir, usually a Turkish speaker. ' +
    'His office stands outside the old town on a straight new road: a long plastered range with rows of tall windows, a kind of building that could be a barracks, a school or a palace. ' +
    'Tax rolls, land registers, conscription lists, corvee gangs and the law courts are all run from here. The people wait outside under the trees, where men with a pen and a box turn their troubles into petitions.',
  materials: ['fired and mud brick, plastered and painted ochre', 'timber floors and shutters', 'limestone steps and sills', 'flat roof of beams and lime'],
  lookFor: [
    { label: 'Thirteen bays', note: 'Regular rows of tall windows on two floors, the same from end to end: the look of the new state, borrowed through Istanbul and Italy from Europe.', at: [-13.2, PL + F1 + 1.9, Z1 + 0.2] },
    { label: 'Raised centre', note: 'The middle three bays step forward and rise above the roof, with the director’s room over the arched entrance.', at: [0, CTOP - 1.0, CZ + 0.15] },
    { label: 'Law court wing', note: 'A lower wing with its own door. National courts on a French model were set up in Upper Egypt in 1889; before that the director and the religious judge heard most cases.', at: [-HL + 4, 3.4, Z0 - 6.4] },
    { label: 'Lock-up', note: 'A low block with small barred openings, for prisoners and for villagers held until their taxes or conscripts were delivered.', at: [15.6, 2.7, Z0 - 6.0] },
    { label: 'Petition writers', note: 'They sit on mats or at small tables under umbrellas. Most of the people they write for could not read: the census of 1907 counted well over nine Egyptians in ten as illiterate.', at: [9.4, 1.9, 12.6] },
  ],
  modelledOn:
    'No single building: the common type of provincial government offices in Egypt in the 1800s, known from photographs. The first directorates often used old houses, so a purpose-built one of 1835 is an early example',
  influences: ['italian-builders'],
  revisions: [
    { year: 1895, note: 'About 1895, with British advisers in the ministries at Cairo, the front is done over in the Italian manner: a columned portico with a balcony, mouldings round the windows, louvred shutters painted grey-green, and a clock.' },
    { year: 1935, note: 'By 1935 there is electric light on a tall standard in the forecourt, a new block of offices on the roof, and the green flag of the kingdom, adopted in 1923.' },
    { year: 2005, note: 'By 2005 the offices have long since moved to the governorate building. The old one is listed and empty: plaster falls from the brick, the upper roof is down in places, and trees root in the window openings.' },
  ],
  build(b) {
    const ital = b.since(1895), kingdom = b.since(1935), ruin = b.since(2005);
    const wash = P.khedivalOchre, trim = P.stuccoIvory, brick = P.redBrickInfill;
    const q = { jitter: false as const };
    yard(b, -22.6, 22.6, Z1 + 0.2, 16.6, EARTH);
    yard(b, -13.4, 11.6, -16.6, Z0, EARTH);
    b.box(6, 0.03, 9.6, P.gravel, { at: [0, 0.03, 12], ...q });

    // ================ the range
    b.box(HL * 2 + 0.4, PL, D + 0.4, P.cairoLimestone, { at: [0, 0, ZC], ...q });
    b.box(HL * 2, F1 + F2, D, wash, { at: [0, PL, ZC], ...q });
    b.box(CW, CTOP - PL, CZ - Z1 + 4, wash, { at: [0, PL, (CZ + Z1 - 4) / 2], ...q });
    b.box(CW + 0.3, PL, CZ - Z1 + 0.4, P.cairoLimestone, { at: [0, 0, (CZ + Z1 + 0.2) / 2], ...q });
    b.collider(HL * 2 + 0.4, D + 0.4, { at: [0, 0, ZC] });
    // bands and cornices
    boxes(b, [
      [0, PL + F1 - 0.12, ZC, HL * 2 + 0.24, 0.26, D + 0.24], [0, TOP - 0.1, ZC, HL * 2 + 0.7, 0.3, D + 0.7],
      [0, PL + F1 - 0.12, CZ - 0.5, CW + 0.24, 0.26, 1.24], [0, CTOP - 0.1, (CZ + Z1 - 4) / 2, CW + 0.6, 0.3, CZ - Z1 + 4.6],
    ], trim);
    b.sym((s) => boxes(b, [[s * (HL - 0.3), PL, Z1 + 0.04, 0.6, F1 + F2, 0.14], [s * (CW / 2 - 0.3), PL, CZ + 0.04, 0.6, CTOP - PL - 0.1, 0.14], [s * (HL - 0.3), PL, Z0 - 0.04, 0.6, F1 + F2, 0.14]], trim));

    // ---- roof and parapet; in the ruin part of the roof is down
    const pr: Bx[] = [[0, TOP + 0.2, Z0 + 0.15, HL * 2, 0.75, 0.3]];
    for (const s of [-1, 1]) pr.push([s * (HL + CW / 2) / 2, TOP + 0.2, Z1 - 0.15, HL - CW / 2, 0.75, 0.3], [s * (HL - 0.15), TOP + 0.2, ZC, 0.3, 0.75, D - 0.6]);
    boxes(b, pr, wash);
    b.box(HL * 2 - 0.6, 0.06, D - 0.6, P.limewashOld, { at: [0, TOP + 0.2, ZC], ...q });
    b.box(CW - 0.4, 0.06, CZ - Z1 + 3.6, P.limewashOld, { at: [0, CTOP + 0.2, (CZ + Z1 - 4) / 2], ...q });

    // ---- windows and shutters: front thirteen bays, back thirteen, ends three
    const front: Pane[] = [], back: Pane[] = [];
    for (let i = 0; i < 13; i++) {
      const x = (i - 6) * BAY, mid = Math.abs(i - 6) <= 1, z = mid ? CZ : Z1;
      if (i !== 6) front.push({ x, y: PL + 0.9, z, w: 1.25, h: 2.4, f: '+z' });
      front.push({ x, y: PL + F1 + 0.8, z, w: 1.25, h: 2.4, f: '+z' });
      if (i > 2 && i < 10 && i !== 6) back.push({ x, y: PL + 1.1, z: Z0, w: 1.2, h: 2.2, f: '-z' });
      back.push({ x, y: PL + F1 + 0.8, z: Z0, w: 1.2, h: 2.2, f: '-z' });
    }
    for (const s of [-1, 1] as const) for (const z of [-2.8, 0.3, 3.4]) for (const y of [PL + 0.9, PL + F1 + 0.8]) back.push({ x: s * HL, y, z, w: 1.2, h: 2.3, f: s > 0 ? '+x' : '-x' });
    const all = [...front, ...back];
    const shutter = ital ? mix(P.shutterGreenNile, P.voletGris, 0.25) : tint(P.cedarMast, -0.02);
    panes(b, all.map((p) => ({ ...p, y: p.y - 0.12, w: p.w + 0.34, h: p.h + 0.3 })), trim, { out: 0.03 });
    panes(b, all, ruin ? DARK : P.windowDark, { out: 0.06 });
    const leaves: Pane[] = [];
    all.forEach((p, i) => {
      const alongX = p.f === '+z' || p.f === '-z';
      const shut = !ruin && hash(i, 3) < 0.3;
      if (shut) leaves.push({ ...p, w: p.w });
      else for (const s of [-1, 1]) {
        if (ruin && hash(i, s + 8) < 0.72) continue;
        const o = s * (p.w * 0.5 + 0.34);
        leaves.push({ ...p, x: alongX ? p.x + o : p.x, z: alongX ? p.z : p.z + o, w: 0.6 });
      }
    });
    panes(b, leaves, shutter, { out: 0.1, glow: false });
    // the shadow lines of the louvres, front only
    panes(b, leaves.filter((p) => p.f === '+z').flatMap((p) => [0.35, 1.15, 1.95].map((v) => ({ ...p, y: p.y + v, h: 0.1, w: p.w * 0.8 }))), tint(shutter, -0.09), { out: 0.12 });
    if (ital) {
      // moulded heads and sills, Italian fashion
      boxes(b, front.flatMap((p): Bx[] => [[p.x, p.y + p.h + 0.18, p.z + 0.08, p.w + 0.6, 0.18, 0.26], [p.x, p.y - 0.24, p.z + 0.08, p.w + 0.44, 0.14, 0.22]]), trim);
      boxes(b, Array.from({ length: 6 }, (_, k) => k).flatMap((k): Bx[] => [-1, 1].map((s): Bx => [s * (HL - 0.35), PL + 0.3 + k * 0.72, Z1 + 0.1, 0.9 - (k % 2) * 0.25, 0.5, 0.2])), trim);
    }

    // ---- the entrance: an arched porch, later a portico with a balcony; steps
    if (!ital) {
      b.archway(4.4, 4.4, wash, { at: [0, PL, CZ + 1.35], t: 0.5, open: 2.4, openH: 3.6, shape: 'round', frame: trim, ...q });
      b.sym((s) => { b.box(0.5, 4.4, 1.4, wash, { at: [s * 1.95, PL, CZ + 0.6], ...q }); });
      b.box(4.8, 0.3, 2.1, trim, { at: [0, PL + 4.4, CZ + 0.75], ...q });
    } else {
      for (const x of [-3.6, -1.35, 1.35, 3.6]) b.column(0.26, 4.0, trim, { at: [x, PL, CZ + 2.1], segs: 9 });
      b.box(8.2, 0.55, 2.6, trim, { at: [0, PL + 4.0, CZ + 1.15], ...q });
      const rail: Bx[] = [[0, PL + 5.35, CZ + 2.3, 8.1, 0.12, 0.2]];
      for (let i = 0; i <= 16; i++) rail.push([-3.95 + i * 0.494, PL + 4.55, CZ + 2.3, 0.13, 0.8, 0.13]);
      for (const s of [-1, 1]) rail.push([s * 3.95, PL + 5.35, CZ + 1.2, 0.16, 0.12, 2.2], [s * 3.95, PL + 4.55, CZ + 1.4, 0.12, 0.8, 0.12], [s * 3.95, PL + 4.55, CZ + 0.6, 0.12, 0.8, 0.12]);
      boxes(b, rail, trim);
      // the clock, in a small curved gable on the parapet
      b.extrude([[-2.2, 0], [2.2, 0], [2.0, 0.5], [1.1, 0.8], [0.9, 1.9], [0.4, 2.3], [-0.4, 2.3], [-0.9, 1.9], [-1.1, 0.8], [-2.0, 0.5]], 0.4, wash, { at: [0, CTOP + 0.2, CZ - 0.2], ...q });
      b.panel(1.3, 1.3, P.white, { at: [0, CTOP + 0.75, CZ], shape: 'circle', depth: 0.06, ...q });
      boxes(b, [[0, CTOP + 1.38, CZ + 0.08, 0.07, 0.48, 0.03], [0.17, CTOP + 1.36, CZ + 0.08, 0.36, 0.07, 0.03]], P.black);
    }
    b.box(8.4, PL, 2.8, P.cairoLimestone, { at: [0, 0, CZ + 1.35], ...q });
    b.stairs(5.4, PL, 1.4, 5, P.cairoLimestone, { at: [0, 0, CZ + 3.4], ...q });
    b.panel(1.9, 3.2, ruin ? DARK : P.cedarMast, { at: [0, PL, CZ], shape: 'round', depth: 0.05, ...q });
    if (!ital) b.panel(2.2, 0.9, P.reliefGreen, { at: [0, PL + F1 + F2 + 0.35, CZ], depth: 0.05, ...q });

    // ================ the law court wing (left) and the lock-up (right), and the wall between
    const wx = -HL + 4.1;
    b.box(8.2, 4.6, 11.4, wash, { at: [wx, 0, Z0 - 5.7], ...q });
    boxes(b, [[wx, 4.5, Z0 - 5.8, 8.6, 0.24, 11.7], [wx + 4.0, 4.74, Z0 - 5.7, 0.25, 0.5, 11.4], [wx - 4.0, 4.74, Z0 - 5.7, 0.25, 0.5, 11.4], [wx, 4.74, Z0 - 11.3, 8, 0.5, 0.25]], trim);
    b.collider(8.2, 11.4, { at: [wx, 0, Z0 - 5.7] });
    const cw: Pane[] = [-2.4, -9.2].map((z) => ({ x: wx + 4.1, y: 1.1, z: Z0 + z, w: 1.2, h: 2.3, f: '+x' as const }));
    for (const z of [-2.4, -5.7, -9.2]) cw.push({ x: wx - 4.1, y: 1.1, z: Z0 + z, w: 1.2, h: 2.3, f: '-x' });
    for (const x of [-2, 2]) cw.push({ x: wx + x, y: 1.1, z: Z0 - 11.4, w: 1.2, h: 2.3, f: '-z' });
    panes(b, cw.map((p) => ({ ...p, y: p.y - 0.12, w: p.w + 0.3, h: p.h + 0.26 })), trim, { out: 0.03 });
    panes(b, cw, ruin ? DARK : P.windowDark, { out: 0.06 });
    b.archway(2.6, 3.6, trim, { at: [wx + 4.35, 0, Z0 - 5.7], facing: '+x', t: 0.4, open: 1.6, openH: 3.0, shape: 'round', back: DARK, ...q });
    boxes(b, [[wx + 5.0, 0, Z0 - 5.7, 1.4, 0.2, 2.8]], P.cairoLimestone);

    const lx = 15.7;
    b.box(7.6, 3.2, 10.4, mix(wash, P.mudPlasterNile, 0.55), { at: [lx, 0, Z0 - 6.0], ...q });
    b.box(7.9, 0.2, 10.7, P.mudPlasterNile, { at: [lx, 3.2, Z0 - 6.0], ...q });
    b.collider(7.6, 10.4, { at: [lx, 0, Z0 - 6.0] });
    const bars: Pane[] = [];
    for (const z of [-2.4, -4.8, -7.2, -9.6]) bars.push({ x: lx - 3.8, y: 2.2, z: Z0 + z, w: 0.8, h: 0.55, f: '-x' }, { x: lx + 3.8, y: 2.2, z: Z0 + z, w: 0.8, h: 0.55, f: '+x' });
    panes(b, bars, DARK, { out: 0.04 });
    boxes(b, bars.flatMap((p): Bx[] => [-0.2, 0, 0.2].map((u): Bx => [p.x + (p.f === '-x' ? -0.07 : 0.07), p.y, p.z + u, 0.05, 0.55, 0.05])), P.iron);
    panes(b, [{ x: lx - 3.8, y: 0, z: Z0 - 6, w: 1.05, h: 2.0, f: '-x' }], P.iron, { out: 0.07 });
    for (const [x0, x1] of [[-13.6, -2.4], [2.4, 11.9]]) { b.box(x1 - x0, 2.4, 0.4, wash, { at: [(x0 + x1) / 2, 0, -16.2], ...q }); b.box(x1 - x0, 0.14, 0.56, trim, { at: [(x0 + x1) / 2, 2.4, -16.2], ...q }); b.collider(x1 - x0, 0.4, { at: [(x0 + x1) / 2, 0, -16.2] }); }
    b.sym((s) => b.box(0.7, 3.0, 0.7, trim, { at: [s * 2.4, 0, -16.2], ...q }));
    panes(b, [{ x: 0, y: PL, z: Z0, w: 1.5, h: 2.7, f: '-z' }], P.cedarMast, { out: 0.08 });
    b.stairs(2.6, PL, 1.2, 4, P.cairoLimestone, { at: [0, 0, Z0 - 0.8], rotY: Math.PI, ...q });

    // ================ the forecourt: shade trees, petition writers, a waiting donkey, the guard's box
    for (const [x, z, h, s] of [[-18.6, 13.4, 6.4, 3], [18.9, 13.6, 6.0, 5]] as const) sycamoreFig(b, h, [x, 0, z], { seed: s });
    acacia(b, 6.6, [6.4, 0, -11.4], { seed: 4 });
    const table = (x: number, z: number, c: number, r: number) => b.group({ at: [x, 0, z], rotY: r }, () => {
      mat(b, [0, 0.03, 0], 2.3, 1.8, P.reedMat);
      boxes(b, [[0, 0.07, 0.15, 0.8, 0.42, 0.5]], P.cedarMast);
      boxes(b, [[0.05, 0.49, 0.15, 0.4, 0.03, 0.3]], P.white);
      b.cyl(0.03, 2.2, P.palmLog, { at: [0.6, 0, -0.5], segs: 4, ...q });
      b.cone(1.25, 0.5, c, { at: [0.6, 1.95, -0.5], segs: 8, ...q });
    });
    if (!ruin) {
      table(9.4, 12.6, P.linenSail, 0.2);
      table(12.4, 11.0, P.reliefRed, -0.3);
      table(-9.6, 12.4, P.shutterGreenNile, 0.1);
      donkey(b, [-12.6, 0, 9.8], 1.0, { panniers: true });
      b.box(1.2, 2.3, 1.2, trim, { at: [6.6, 0, 9.2], ...q });
      b.panel(0.8, 1.95, DARK, { at: [6.6, 0, 9.8], shape: 'round', depth: 0.03 });
      b.pyramid(1.2, 1.2, 0.6, shutter, { at: [6.6, 2.3, 9.2], overhang: 0.12, ...q });
      b.collider(1.2, 1.2, { at: [6.6, 0, 9.2] });
      const fc = kingdom ? [P.islamicGreen] : [P.reliefRed];
      flag(b, [0, CTOP + 0.2, CZ - 2.4], 6.4, fc, { w: 2.9, fh: 1.9, spot: P.white, pole: P.white });
      if (kingdom) { lamp(b, 'gas', [-4.6, 0, 12.6], 0); } else torch(b, [-3.4, 0, CZ + 4.6], 2.1);
      // a rail to tie animals to; a drum in a frame, beaten for the hours and at the change of guard
      posts(b, [-14, -11, -8].map((x) => ({ at: [x, 0, 8.4] as Vec3, r: 0.07, h: 1.1 })), P.palmLog, 5);
      boxes(b, [[-11, 1.05, 8.4, 6.2, 0.08, 0.1]], P.palmLog);
      if (!kingdom) b.group({ at: [-6.4, 0, 9.4] }, () => { boxes(b, [[-0.6, 0, 0, 0.1, 1.5, 0.1], [0.6, 0, 0, 0.1, 1.5, 0.1], [0, 1.42, 0, 1.3, 0.1, 0.1]], P.cedarMast); b.group({ at: [0, 0.85, 0.3], rot: [Math.PI / 2, 0, 0] }, () => b.cyl(0.42, 0.6, P.reliefRed, { segs: 10, at: [0, -0.3, 0], ...q })); });
    }
    if (kingdom && !ruin) {
      // the block of offices on the roof, and electric light at the door
      b.box(12.6, 3.3, 7.0, tint(wash, 0.04), { at: [-13.6, TOP + 0.2, ZC], ...q });
      b.box(13.0, 0.22, 7.4, trim, { at: [-13.6, TOP + 3.5, ZC], ...q });
      const rw = [-18, -15, -12.2, -9.4].flatMap((x): Pane[] => [{ x, y: TOP + 1.0, z: ZC + 3.5, w: 1.5, h: 1.7, f: '+z' }, { x, y: TOP + 1.0, z: ZC - 3.5, w: 1.5, h: 1.7, f: '-z' }]);
      panes(b, rw, P.windowDark, { out: 0.05 });
      boxes(b, [[0, PL + 3.55, CZ + 1.2, 0.4, 0.3, 0.4]], P.windowLit);
      b.light([0, PL, CZ + 1.6], 6);
      car(b, 'thirties', P.black, [3.6, 0.03, 13.4], -1.2);
    }

    // ================ 2005: listed, empty and falling down
    if (ruin) {
      const patch: Pane[] = [];
      for (let i = 0; i < 16; i++) {
        const x = (hash(i, 41) * 2 - 1) * (HL - 1.6), inC = Math.abs(x) < CW / 2 + 0.9;
        if (inC) continue;
        const w = 0.9 + hash(i, 42) * 2.0, h = 0.5 + hash(i, 43) * 1.1, y = i % 2 ? PL + 0.05 : PL + F1 + 3.35 - h * 0.2;
        patch.push({ x, y, z: Z1, w, h: Math.min(h, 0.75), f: '+z' }, { x: x * 0.9, y: i % 2 ? PL + 0.1 : PL + F1 + 3.1, z: Z0, w, h: 0.8, f: '-z' });
      }
      patch.push({ x: HL, y: PL + 3.6, z: 1.9, w: 2.4, h: 1.5, f: '+x' }, { x: -HL, y: PL + 2.6, z: -1.2, w: 1.6, h: 2.6, f: '-x' }, { x: 2.6, y: CTOP - 1.5, z: CZ, w: 2.2, h: 1.0, f: '+z' });
      panes(b, patch, brick, { out: 0.026 });
      panes(b, patch.map((p) => ({ ...p, y: p.y + p.h * 0.5, h: 0.05, w: p.w * 0.9 })), tint(brick, -0.1), { out: 0.033 });
      // holes in the roof with the beams showing
      for (const [x, w] of [[11.5, 7.5], [-15.5, 5]] as const) {
        b.box(w, 0.05, 5.2, 0x3a312a, { at: [x, TOP + 0.24, ZC + 0.4], ...q });
        const js: Bx[] = [];
        for (let i = 0; i < Math.round(w / 0.8); i++) js.push([x - w / 2 + 0.5 + i * 0.8, TOP + 0.27, ZC + 0.4 + (hash(i, 51) - 0.5), 0.14, 0.12, 5.2 - hash(i, 52) * 2.4]);
        boxes(b, js, P.palmLog);
      }
      // trees and weeds in the openings and on the parapet
      for (const [x, y, z, r] of [[9.9, PL + F1 + 1.3, Z1 + 0.35, 0.95], [-13.2, PL + F1 + 1.2, Z1 + 0.3, 0.75], [-16.5, TOP + 0.9, Z1 - 0.1, 0.8], [13.2, PL + 1.5, Z1 + 0.35, 0.85], [6.6, TOP + 0.9, Z0, 0.7], [-3.3, PL + F1 + 1.2, Z0 - 0.35, 0.8], [12, TOP + 1.1, ZC, 1.3]] as const) b.blob(r, mix(P.leafDark, P.grassDry, 0.3), { at: [x, y, z], stretch: [1, 0.9, 0.7], ...q });
      // rubble and a warning fence across the steps
      b.lathe([[2.4, 0], [1.2, 0.6], [0, 0.9]], mix(brick, P.gravel, 0.5), { at: [15.4, 0, 7.6], segs: 8, ...q });
      boxes(b, [[0, 0.1, 13.4, 9, 1.7, 0.06]], P.giSheet);
      panes(b, [{ x: -2.4, y: 0.7, z: 13.43, w: 1.6, h: 0.8, f: '+z' }], P.hajjBlue, { out: 0.03 });
    }
  },
};
