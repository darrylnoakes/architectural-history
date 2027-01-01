import { P, bays, bracketBandHeight, mix, spread, tint, type Builder, type BuildingDef } from '@ah/kit';
import { BOLLARDS, CANAL, HX, QUAY_STONE, awningBoat, bollards, boxes, canalBoat, canalQuay, flag, plaque, quaySteps, strokes } from './shared';

/*
 * A Ming customs station (chaoguan) on the Grand Canal: a walled compound on the bank with a gate on
 * the street (+Z), the office hall facing south across its court, a range of clerks' rooms, and on
 * the quay (the canal behind, its face at z = -6) a gate tower from which a boom of chained logs is
 * swung out across the water to stop the boats. The boom runs out to the back edge of the plot; in
 * the town it would reach the far bank.
 */

const xs = bays([3.0, 3.4, 4.0, 3.4, 3.0]); // the office hall's column lines across the front
const zs = bays([1.6, 2.8, 2.8, 1.6]);
const HZ = 1.0; // the hall's centre
const W = xs[xs.length - 1] - xs[0];
const D = zs[zs.length - 1] - zs[0];
const BASE = 0.6;
const COL = 4.0;

/** The gate tower on the quay. */
const TX = 15.1;
const TZ = -3.95;
const TW = 5.0;
const TD = 4.3;
const TH = 3.2;
/** Where the boom swings out from the quay. */
const BOOM_X = 12.6;

/** The compound wall along the street and the gate in it. */
const WALL_Z = 9.4;
const GATE_D = 3.6;

function officeHall(b: Builder, timber: number, plaster: number): void {
  b.group({ at: [0, 0, HZ] }, () => {
    b.terrace(W + 2.2, D + 2.2, BASE, P.jinshanGranite, { stairs: [{ side: '+z', w: 4.0 }], top: tint(P.jinshanGranite, 0.05) });
    const front = zs[zs.length - 1];
    const doorZ = zs[zs.length - 2];
    b.pillars(xs, zs, 0.2, COL, timber, { at: [0, BASE, 0], only: 'perimeter' });
    b.pillars(xs.slice(1, -1), [doorZ], 0.2, COL, timber, { at: [0, BASE, 0] });
    const beamY = BASE + COL - 0.34;
    const beams: [number, number, number, number, number, number][] = [];
    for (const z of [front, doorZ, zs[0]]) beams.push([0, beamY, z, W + 0.3, 0.34, 0.26]);
    for (const x of [xs[0], xs[xs.length - 1]]) beams.push([x, beamY, 0, 0.26, 0.34, D + 0.3]);
    boxes(b, beams, timber);
    // walls between the columns: the back, the sides, and the outer bays of the front
    const wallH = beamY - BASE;
    b.box(W, wallH, 0.3, plaster, { at: [0, BASE, zs[0]] });
    b.sym((s) => b.box(0.3, wallH, doorZ - zs[0], plaster, { at: [s * xs[xs.length - 1], BASE, (doorZ + zs[0]) / 2] }));
    b.sym((s) => b.box(xs[1] - xs[0], wallH, 0.28, plaster, { at: [s * (xs[0] + xs[1]) / 2 * -1, BASE, doorZ] }));
    // doors in the middle bay, lattice windows over brick sills either side of it
    for (const x of spread(4, xs[2], xs[3])) {
      b.lattice((xs[3] - xs[2] - 0.2) / 4, 2.8, timber, { at: [x, BASE, doorZ], facing: '+z', pattern: 'grid', cells: [3, 6], lower: 0.36, backing: P.paperWindow });
    }
    b.sym((s) => {
      const x0 = s > 0 ? xs[3] : xs[1];
      const x1 = s > 0 ? xs[4] : xs[2];
      const bw = x1 - x0 - 0.2;
      b.box(bw, 1.0, 0.24, P.greyBrick, { at: [(x0 + x1) / 2, BASE, doorZ] });
      b.lattice(bw, 1.8, timber, { at: [(x0 + x1) / 2, BASE + 1.0, doorZ], facing: '+z', pattern: 'bars', cells: [10, 1], backing: P.shellWindow });
    });
    // small windows in the side and back walls
    b.sym((s) => b.lattice(1.1, 0.9, timber, { at: [s * (xs[xs.length - 1] + 0.15), BASE + 1.6, -0.6], facing: s > 0 ? '+x' : '-x', pattern: 'bars', cells: [6, 1], backing: P.windowDark }));
    for (const x of [-4.6, 4.6]) b.lattice(1.2, 0.9, timber, { at: [x, BASE + 1.7, zs[0] - 0.15], facing: '-z', pattern: 'bars', cells: [6, 1], backing: P.windowDark });
    // the board with the name of the office over the doors
    plaque(b, 2.6, 0.75, P.lacquerBlack, P.gold, { at: [0, beamY - 0.95, doorZ + 0.12], facing: '+z', n: 4 });
    // a band of small bracket sets along the front only, then the hip-and-gable roof of an office
    const bracket = { size: 0.24, tiers: 2, xs, zs, perBay: 1, only: ['+z' as const] };
    const bandY = BASE + COL;
    b.bracketBand(W, D, timber, { at: [0, bandY, 0], ...bracket });
    const roofY = bandY + bracketBandHeight(bracket);
    b.curvedRoof(W, D, 3.0, P.greyTile, {
      at: [0, roofY, 0],
      form: 'xieshan',
      overhang: 1.25,
      sag: 0.44,
      upturn: 1.2,
      sweep: 0.5,
      ridgeColor: P.greyTileLight,
      ridgeEnds: 'curl',
      wall: plaster,
    });
  });
  b.collider(W + 0.5, D + 0.5, { at: [0, 0, HZ] });
}

/** The clerks' range along the west side of the court: plain, a flush gable roof, no brackets. */
function clerksRange(b: Builder, timber: number, plaster: number): void {
  const x = -15.6;
  const z = 3.2;
  const w = 4.8;
  const d = 10.4;
  const eave = 3.4;
  b.box(w + 0.4, 0.3, d + 0.4, P.jinshanGranite, { at: [x, 0, z] });
  b.box(w, eave - 0.3, d, plaster, { at: [x, 0.3, z] });
  b.curvedRoof(w, d, 1.7, P.greyTile, { at: [x, eave, z], form: 'yingshan', ridge: 'z', overhang: 0.6, sag: 0.35, upturn: 0.15, ridgeEnds: 'none', ridgeColor: P.greyTileLight, wall: plaster, segs: 3 });
  for (const zz of [-3.4, 0.2, 3.8]) {
    b.panel(1.0, 2.0, tint(timber, -0.05), { at: [x + w / 2, 0.3, z + zz - 1.2], facing: '+x', depth: 0.08 });
    b.lattice(1.3, 1.0, timber, { at: [x + w / 2, 1.2, z + zz + 0.4], facing: '+x', pattern: 'grid', cells: [5, 4], backing: P.paperWindow });
  }
  b.collider(w + 0.4, d + 0.4, { at: [x, 0, z] });
}

/** The gate tower on the quay: a brick base with a pavilion on it, and the winch for the boom. */
function gateTower(b: Builder, timber: number, plaster: number): void {
  b.group({ at: [TX, 0, TZ] }, () => {
    b.box(TW, TH, TD, P.greyBrick, { at: [0, 0, 0] });
    b.box(TW + 0.2, 0.2, TD + 0.2, tint(P.greyBrick, 0.08), { at: [0, TH, 0] });
    // the opening on the water side through which the chain runs to the winch inside
    b.panel(1.4, 1.8, P.windowDark, { at: [-1.2, 0.6, -TD / 2], facing: '-z', shape: 'round', depth: 0.04 });
    b.panel(1.6, 2.4, P.lacquerBlack, { at: [0.8, 0.0, TD / 2], facing: '+z', shape: 'round', depth: 0.05 });
    // the pavilion: three bays by two, a railing, a hip-and-gable roof with sharply raised corners
    const px = bays([1.3, 1.9, 1.3]);
    const pz = bays([1.6, 1.6]);
    const pw = px[3] - px[0];
    const pd = pz[2] - pz[0];
    b.pillars(px, pz, 0.15, 2.7, timber, { at: [0, TH + 0.2, 0], only: 'perimeter', baseH: 0.15 });
    b.box(pw + 0.25, 0.28, pd + 0.25, timber, { at: [0, TH + 2.62, 0] });
    b.box(pw - 0.2, 2.4, pd - 0.2, plaster, { at: [0, TH + 0.2, 0] });
    for (const [z, f] of [[pd / 2 - 0.1, '+z'], [-pd / 2 + 0.1, '-z']] as const) {
      b.lattice(1.6, 1.5, timber, { at: [0, TH + 0.9, z], facing: f, pattern: 'grid', cells: [6, 5], backing: P.paperWindow });
    }
    const rail: [number, number, number, number, number, number][] = [];
    for (const z of [pd / 2 + 0.5, -pd / 2 - 0.5]) rail.push([0, TH + 0.2, z, pw + 1.0, 0.75, 0.08]);
    for (const x of [pw / 2 + 0.5, -pw / 2 - 0.5]) rail.push([x, TH + 0.2, 0, 0.08, 0.75, pd + 1.0]);
    boxes(b, rail, timber);
    b.curvedRoof(pw, pd, 1.6, P.greyTile, { at: [0, TH + 2.9, 0], form: 'xieshan', overhang: 1.0, sag: 0.42, upturn: 1.0, sweep: 0.5, ridgeColor: P.greyTileLight, ridgeEnds: 'curl', wall: plaster, segs: 3 });
    // a stair up the west side of the base, climbing from the quay
    b.stairs(1.1, TH, 3.9, 14, tint(P.greyBrick, -0.05), { at: [-TW / 2 - 0.6, 0, -0.05], rotY: Math.PI });
    // paper lanterns under the eaves
    b.loose(() => { b.sym((s) => b.cyl(0.22, 0.45, P.windowLit, { at: [s * (pw / 2), TH + 1.95, pd / 2 + 0.35], segs: 6 })); });
  });
  b.light([TX, 0, TZ + TD / 2 + 1.5], 4, 0xffb060);
  b.collider(TW + 1.5, TD, { at: [TX - 0.6, 0, TZ] });
}

/** The boom: logs chained end to end, swung out from the quay across the canal. */
function boom(b: Builder): void {
  const wl = CANAL.water;
  const z0 = CANAL.face - 0.6;
  const z1 = CANAL.back + 0.3;
  const n = 4;
  const L = (z0 - z1) / n;
  for (let i = 0; i < n; i++) {
    b.log(0.22, L - 0.35, P.oakDark, { at: [BOOM_X, wl - 0.2, z0 - (i + 0.5) * L], axis: 'z', segs: 6 });
  }
  // the iron chain along the logs, from the winch in the tower
  b.beam([TX - 1.2, 0.8, TZ - TD / 2], [BOOM_X, wl + 0.2, z0 + 0.2], 0.07, 0.07, P.iron);
  b.box(0.07, 0.07, z0 - z1, P.iron, { at: [BOOM_X, wl + 0.22, (z0 + z1) / 2], jitter: false });
  // a stone post on the quay the boom is hinged to
  b.box(0.5, 1.0, 0.5, QUAY_STONE, { at: [BOOM_X, 0.05, CANAL.face + 0.35] });
}

export const customsBarrier: BuildingDef = {
  id: 'customs-barrier',
  name: 'Customs barrier (chaoguan)',
  style: 'Ming, Jiangnan official',
  date: '1429',
  summary:
    'In 1429 the Ming court set up toll stations on the Grand Canal between Nanjing and Beijing, where boats paid in the paper money (baochao) the government was trying to keep in use; hence their name, chaoguan, "paper-money barriers". ' +
    'Every boat had to stop at the boom, and paid by the size of the boat and later by its cargo. The canal customs became some of the richest offices of the empire. ' +
    'The station is a small walled office on the bank: a gate on the street, an office hall with a hip-and-gable roof facing south across its court, a range for the clerks, and on the quay a gate tower that works the boom.',
  materials: ['China fir, lacquered', 'grey brick', 'whitewashed plaster', 'grey clay tiles', 'granite', 'iron chain'],
  modelledOn:
    'Hushu Pass on the Grand Canal north-west of Suzhou, one of the canal customs stations of the Ming (founded in 1429 by most accounts; some give 1450), in general terms; its halls are long gone and the layout here is generic',
  influences: ['grand-canal'],
  lookFor: [
    { label: 'Boom', note: 'Logs chained end to end and swung out across the canal: no boat could pass until it had paid and the boom was opened.', at: [BOOM_X, -0.7, -9.2] },
    { label: 'Gate tower', note: 'A pavilion on a brick base on the quay, where the guards watched the canal and the winch for the boom chain was housed.', at: [TX, 6.0, TZ + TD / 2 + 0.6] },
    { label: 'Office hall', note: 'Five bays on a granite platform, with a hip-and-gable roof and a band of small bracket sets along the front: the marks of a government office.', at: [7.0, 6.2, HZ + D / 2 + 1.0] },
    { label: 'Name board', note: 'The board over the doors carries the name of the office (here abstract gilded strokes).', at: [0, BASE + COL - 0.6, HZ + zs[3] + 0.3] },
    { label: 'Boats waiting', note: 'Grain boats and passenger boats queue at the boom while their size is measured and the toll is reckoned.', at: [-3, 0.6, -8.4] },
  ],
  build(b) {
    const timber = b.pick([P.lacquerBrown, mix(P.lacquerBrown, P.lacquerBlack, 0.4)]);
    const plaster = b.pick([P.whitewash, P.whitewashAged]);

    // the quay, laid in the Sui and kept: the same stones in the same places
    canalQuay(b, QUAY_STONE);
    quaySteps(b, -11.0, -1, QUAY_STONE);
    quaySteps(b, 9.0, 1, QUAY_STONE);
    bollards(b, BOLLARDS, QUAY_STONE);

    // the court, paved in brick, and a granite path from the gate to the hall
    b.box(HX * 2 - 1.2, 0.03, WALL_Z + 3.6, mix(P.greyBrick, P.earth, 0.35), { at: [0, 0, (WALL_Z - 3.8) / 2 + 0.2], jitter: false });
    b.box(3.0, 0.05, WALL_Z - (HZ + D / 2 + 3.0), tint(P.jinshanGranite, 0.04), { at: [0, 0, (WALL_Z + HZ + D / 2 + 3.0) / 2], jitter: false });

    officeHall(b, timber, plaster);
    clerksRange(b, timber, plaster);
    gateTower(b, timber, plaster);
    boom(b);

    // ---- the street wall and its gate: a three-bay gate hall with black doors and lanterns
    const gw = 7.4;
    b.sym((s) => {
      const len = HX - gw / 2 - 0.2;
      const x = s * (gw / 2 + len / 2);
      b.box(len, 3.0, 0.4, plaster, { at: [x, 0, WALL_Z] });
      b.coping(len, 0.4, P.greyTile, { at: [x, 3.0, WALL_Z], ridge: P.greyTileLight });
      b.collider(len, 0.5, { at: [x, 0, WALL_Z] });
      // the side walls of the compound, back to the quay
      const sl = WALL_Z + 2.0;
      b.box(0.4, 3.0, sl, plaster, { at: [s * (HX - 0.4), 0, WALL_Z - sl / 2] });
      b.coping(sl, 0.4, P.greyTile, { at: [s * (HX - 0.4), 3.0, WALL_Z - sl / 2], rotY: Math.PI / 2, ridge: P.greyTileLight });
      b.collider(0.5, sl, { at: [s * (HX - 0.4), 0, WALL_Z - sl / 2] });
    });
    const gz = WALL_Z;
    const gx = bays([2.1, 3.2, 2.1]);
    b.box(gw + 0.6, 0.35, GATE_D + 0.8, P.jinshanGranite, { at: [0, 0, gz] });
    b.pillars(gx, [gz - GATE_D / 2, gz + GATE_D / 2], 0.18, 3.6, timber, { at: [0, 0.35, 0] });
    b.sym((s) => b.box(2.1 - 0.2, 3.3, 0.3, plaster, { at: [s * 2.65, 0.35, gz] }));
    b.sym((s) => b.panel(1.45, 2.8, P.lacquerBlack, { at: [s * 0.74, 0.35, gz + 0.15], facing: '+z', depth: 0.1 }));
    b.box(gw + 0.2, 0.3, 0.24, timber, { at: [0, 3.65, gz - GATE_D / 2] });
    b.box(gw + 0.2, 0.3, 0.24, timber, { at: [0, 3.65, gz + GATE_D / 2] });
    plaque(b, 1.8, 0.55, P.lacquerBlack, P.gold, { at: [0, 3.05, gz + 0.2], facing: '+z', n: 3 });
    b.curvedRoof(gw, GATE_D, 1.6, P.greyTile, { at: [0, 3.95, gz], form: 'yingshan', ridge: 'x', overhang: 0.9, sag: 0.4, upturn: 0.5, sweep: 0.45, ridgeEnds: 'curl', ridgeColor: P.greyTileLight, wall: plaster, segs: 3 });
    b.loose(() => { b.sym((s) => b.cyl(0.24, 0.5, P.windowLit, { at: [s * 2.0, 2.9, gz + GATE_D / 2 + 0.25], segs: 6 })); });
    b.light([0, 0, gz + GATE_D / 2 + 1.5], 4.5, 0xffb060);
    b.sym((s) => b.collider(2.2, GATE_D, { at: [s * 2.65, 0, gz] }));

    // a banner pole on the quay with the toll notice
    flag(b, [6.0, 0, -4.6], 9.0, P.cream, { w: 0.9, d: 3.2, mast: P.oakDark });
    b.loose(() => { strokes(b, 0.7, 2.8, P.lacquerBlack, { at: [6.06 + 0.45, 5.7, -4.6 + 0.02], facing: '+z', n: 4, vertical: true }); });

    // ---- the boats: the tollkeepers' boat at the end of the boom, and boats waiting
    canalBoat(b, [9.0, -10.6], 6.0, 2.2, { cabin: P.lacquerBlack, oar: false });
    canalBoat(b, [-3.0, -8.4], 14.0, 3.4, { cabin: mix(P.bamboo, P.reed, 0.6), load: mix(P.reed, P.mudPlaster, 0.4), mast: true });
    awningBoat(b, [-15.0, -10.6]);
    for (const [x, z] of [[11.8, -4.6], [8.6, -4.0], [0.8, 7.4], [-12.0, 5.5]] as const) b.figure({ at: [x, 0.03, z], color: mix(P.doorBlue, P.lacquerBlack, 0.3) });
    b.tree(8, { kind: 'round', at: [-9.5, 0, 7.4] });
    b.tree(7, { kind: 'round', at: [12.5, 0, 7.2] });
  },
};
