import { P, cisternHead, donkey, mix, tint, waterJars, type BuildingDef, type Builder } from '@ah/kit';
import { AX, FL, OLD, R1, SP1, Tri, WI, ZA, ZC, altar, apseFloor, apseInside, arch, cross, crypt, doorWall, eastFloor, lamp, rect, pane, skin, slab, wallX, wallZ, type Pt } from './shared';

const Q = { jitter: false as const };
/** West wall of the nave, the front of the porch behind the court, and the front of the court. */
const ZN = 8.1, ZP = 11.4, ZF = 24.4;
const TW = 0.9, WO = WI + TW;
const HA = 5.7, HAT = 7.9, HN = 11.7, RISE = 3.2;
const COLS = Array.from({ length: 10 }, (_, i) => ZC + ((i + 1) * (ZN - ZC)) / 11);
const PITCH = (ZN - ZC) / 11;
const TILE = P.romanTile, WALL = mix(P.mizziLimestone, P.limePlasterLevant, 0.3);

/** One slope of a tiled roof, from the eave (x0, y0) to the top (x1, y1), between two values of z. */
function slope(b: Builder, x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, color: number) {
  const t = 0.2;
  wallX(b, [[x0, y0], [x1, y1], [x1, y1 + t], [x0, y0 + t]], (z0 + z1) / 2, z1 - z0, color);
  // rows of cover tiles
  const T = new Tri(), n = Math.round((z1 - z0) / 0.95), k = 0.07;
  for (let i = 0; i <= n; i++) {
    const z = z0 + 0.1 + ((z1 - z0 - 0.2) * i) / n, y = 0.13;
    T.quad([x0, y0 + t, z - k], [x1, y1 + t, z - k], [x1, y1 + t + y, z], [x0, y0 + t + y, z]);
    T.quad([x0, y0 + t, z + k], [x1, y1 + t, z + k], [x1, y1 + t + y, z], [x0, y0 + t + y, z]);
  }
  T.put(b, tint(color, -0.05));
}

/** A plain light column: base, shaft and block capital in one piece. */
function shaft(b: Builder, r: number, h: number, color: number, at: [number, number, number]) {
  b.lathe([[r * 1.5, 0], [r * 1.1, 0.2], [r, h - 0.35], [r * 1.7, h]], color, { at, segs: 6, ...Q });
}

export const martyrBasilica: BuildingDef = {
  id: 'martyr-basilica',
  name: 'The basilica of Saint George',
  style: 'Byzantine basilica',
  date: 'about AD 490',
  summary:
    'A nave and two aisles under a tiled timber roof, a round apse to the east, and under the chancel a crypt with one tomb. The pilgrim Theodosius, writing between about 518 and 530, is the first to mention the tomb of Saint George here, at Diospolis, as Lydda was then called; the city was also known as Georgiopolis. Who George was history cannot say: tradition makes him a soldier executed about 303. ' +
    'Pilgrims’ gifts paid for marble columns, few of them a matching pair, and for mosaic floors. ' +
    'In 1009 the Fatimid caliph al-Hakim ordered the church of the Holy Sepulchre in Jerusalem pulled down; Ademar of Chabannes, a French monk writing far away about 1030, names a church of Saint George, taken to be this one, among the others destroyed.',
  materials: ['limestone rubble and ashlar', 'columns of marble and limestone, many reused', 'timber roof with clay tiles', 'mosaic', 'lime plaster'],
  modelledOn:
    'The martyr’s church at Lydda, of which little is known but its site; the year here is a guess. Denys Pringle holds that the later cathedral used some of its masonry and kept its inner size of about 47 by 24 m, and a second, smaller church stood to the south-west. The crypt is supposed from the later church; the single apse, side rooms and court are drawn after other basilicas of the plain, above all those at Emmaus-Nicopolis, dug from 1924 to 1930 by Vincent and Abel.',
  influences: ['basilica', 'pilgrim-copies'],
  revisions: [
    { year: 614, note: 'A Persian army took Jerusalem in 614. Some histories say that it destroyed this church on the way, but no source of the time is known to describe it. A stretch of roof is shown mended with newer tiles.' },
    { year: 700, note: 'There is no longer a cross outside. Under the caliphs Christians kept their churches and paid a poll tax, and crosses in public view were at times forbidden.' },
  ],
  lookFor: [
    { label: 'Clerestory', note: 'The row of windows high in the nave wall, above the aisle roofs, which lights the middle of the church.', at: [6.2, 9.4, -3] },
    { label: 'Apse', note: 'The half-round end behind the altar, turned to the east. The later churches on this plot are shown on the same curve.', at: [0, 6, -27] },
    { label: 'Crypt', note: 'Two narrow stairs, one for going down and one for coming up, lead to a chamber with a single tomb under the chancel.', at: [3.05, 0.4, -12.2] },
    { label: 'Atrium', note: 'A walled court with a covered walk and a well, where pilgrims waited and washed before going in.', at: [-3.4, 1.4, 18.4] },
    { label: 'Pilgrims’ rooms', note: 'Low flat-roofed rooms along the south side for travellers who stayed the night. They are supposed here from other pilgrim churches.', at: [15.9, 1.8, -2] },
  ],
  build(b) {
    const cut = b.cutaway, inner = P.limePlasterLevant;
    crypt(b);
    apseInside(b, 0, inner);
    // ---- outside of the apse, round
    const half = { start: Math.PI / 2, sweep: Math.PI, segs: 14, ...Q };
    b.lathe([[R1 + TW, 0], [R1 + TW, SP1 + 2.1]], WALL, { at: [0, 0, ZA], ...half });
    b.lathe([[R1 + TW + 0.3, SP1 + 2.05], [R1 + TW + 0.3, SP1 + 2.2], [2.6, SP1 + 4.35], [0, SP1 + 4.75]], TILE, { at: [0, 0, ZA], ...half });
    for (const a of [-0.75, 0, 0.75]) {
      const r = R1 + TW - 0.02;
      b.window(1, 2.3, { at: [Math.sin(a) * r, 3.4, ZA - Math.cos(a) * r], facing: Math.PI - a, shape: 'round', frame: tint(WALL, 0.05) });
    }
    // ---- east wall, with the triumphal arch
    const ze = (ZC + ZA) / 2, te = ZC - ZA;
    wallX(b, [...doorWall(-AX - 0.45, AX + 0.45, HN, [arch(0, 0, R1 * 2, SP1 + R1, R1, 6)]).slice(0, -1), [0, HN + RISE], [-AX - 0.45, HN]], ze, te, WALL);
    for (const s of [1, -1] as const) {
      wallX(b, [[s * AX, 0], [s * WO, 0], [s * WO, HA], [s * AX, HAT]], ze, te, WALL);
      b.window(0.8, 1.6, { at: [s * 9, 2.6, ZA], facing: '-z', shape: 'round', frame: tint(WALL, 0.05) });
    }
    // ---- side walls, the south one low where the church is opened
    const wz = [0, 1, 2, 3, 4, 5].map((i) => ZC + 2.6 + i * 4.72);
    for (const s of [1, -1] as const) {
      const low = cut && s > 0, h = low ? 1.1 : HA;
      wallZ(b, rect(ZC, ZN, 0, h), s * (WI + TW / 2), TW, tint(WALL, -0.05), low ? [] : wz.map((z) => arch(z, 3.2, 0.95, 1.7, 0.47, 4)));
      const L = ZN - ZA;
      skin(b, L, h, [s * WO, 0, (ZN + ZA) / 2], (s * Math.PI) / 2, WALL, { stones: 130, course: 0.55, seed: 4, gaps: low ? undefined : wz.map((z) => ({ x: s * ((ZN + ZA) / 2 - z), sill: 3.2, w: 1, h: 1.75, round: true })) });
      if (!low) for (const z of wz) pane(b, 0.95, 1.7, P.windowDark, [s * (WI + 0.5), 3.2, z], (s * Math.PI) / 2, true);
      // nave wall: arcade below (only where it can be seen), clerestory above
      const cz = COLS.map((z) => z - PITCH / 2).concat(ZN - PITCH / 2), hi = cut && s > 0 ? 7.6 : HN, y0 = 4.9;
      const pts: Pt[] = [[ZC, y0], ...cz.flatMap((z) => arch(z, y0, PITCH - 0.62, 1, 1, 3)), [ZN, y0], [ZN, hi], [ZC, hi]];
      wallZ(b, pts, s * AX, 0.8, WALL, hi === HN ? cz.filter((_, i) => i % 2 === 0).map((z) => arch(z, 8.7, 1, 1.7, 0.5, 4)) : []);
      if (hi === HN) for (const z of cz.filter((_, i) => i % 2 === 0)) pane(b, 1, 1.7, P.windowDark, [s * AX, 8.7, z], (s * Math.PI) / 2, true);
    }
    // ---- west wall and the porch in front of it
    const wm = ZN + TW / 2;
    wallX(b, [...doorWall(-WO, WO, 0, [[-8.8, 1.3], [0, 1.9], [8.8, 1.3]].map(([x, w]) => arch(x, 0, w, x ? 2.7 : 3.4, w / 2, 3))).slice(0, -2), [WO, HA], [AX + 0.4, HAT], [AX + 0.4, HN], [0, HN + RISE], [-AX - 0.4, HN], [-AX - 0.4, HAT], [-WO, HA]], wm, TW, WALL, [-2.3, 0, 2.3].map((x) => arch(x, 7.6, 1.1, 2.4 + (x ? 0 : 0.5), 0.55, 4)));
    for (const x of [-2.3, 0, 2.3]) pane(b, 1.1, x ? 2.4 : 2.9, P.windowDark, [x, 7.6, wm], 0, true);
    for (const [x, w, h] of [[-8.8, 1.3, 2.7], [0, 1.9, 3.4], [8.8, 1.3, 2.7]] as const) pane(b, w, h, P.cedarBeam, [x, 0, wm - 0.1], 0, true);
    b.shed(WO * 2 + 0.4, ZP - ZN + 0.1, 1.5, TILE, { at: [0, 4.2, (ZP + ZN + TW) / 2 + 0.1], high: '-z', ...Q });
    for (const x of [-WO + 0.35, WO - 0.35]) b.box(0.7, 4.2, ZP - ZN - TW, WALL, { at: [x, 0, (ZP + ZN + TW) / 2], ...Q });
    b.box(WO * 2, 0.45, 0.6, P.cedarBeam, { at: [0, 3.8, ZP - 0.2], ...Q });
    const marbles = [P.marble, OLD, mix(P.marble, P.taihuStone, 0.6), P.mizziLimestone, mix(P.marble, P.marbleGreen, 0.35)];
    for (let i = 0; i < 6; i++) b.column(0.24, 3.8, marbles[i % 5], { at: [-WO + 2.7 + i * ((WO * 2 - 5.4) / 5), 0, ZP - 0.2], order: 'tuscan', segs: 8 });
    // ---- roofs
    for (const s of [1, -1] as const) {
      const gone = cut && s > 0;
      if (!gone) {
        slope(b, s * (AX + 0.75), HN - 0.2, 0, HN + RISE, ZA - 0.2, ZN + TW + 0.25, TILE);
        slope(b, s * (WO + 0.35), HA - 0.08, s * (AX + 0.3), HAT, ZA - 0.1, ZN + TW + 0.2, TILE);
      }
    }
    if (cut) for (let i = 0; i < 6; i++) {
      const z = ZC + 2.4 + i * 4.9;
      b.box(AX * 2 + 0.6, 0.3, 0.26, P.cedarBeam, { at: [0, HN - 0.35, z], ...Q });
      b.beam([AX + 0.3, HN - 0.1, z], [0, HN + RISE - 0.05, z], 0.22, 0.24, P.cedarBeam, Q);
      b.beam([0, HN - 0.1, z], [0, HN + RISE - 0.1, z], 0.2, 0.2, P.cedarBeam, Q);
    }
    // ---- inside
    const pave = tint(P.mizziLimestone, 0.03);
    eastFloor(b, ZC + 12, pave, cut);
    apseFloor(b, 0, pave);
    b.box(WO * 2, 0.16, ZP - ZN + 0.1, pave, { at: [0, 0, (ZP + ZN) / 2], ...Q });
    slab(b, [[-AX, ZN], [AX, ZN], [AX, ZC + 12], [-AX, ZC + 12]], FL, 0.2, pave);
    for (const s of [1, -1]) slab(b, [[s * AX, ZN], [s * WI, ZN], [s * WI, ZC], [s * AX, ZC]], FL, 0.2, pave);
    if (cut) {
      // the south row in full, none alike; the north row, seen between them, plainer
      COLS.forEach((z, i) => {
        b.column(0.33, 4.7, marbles[(i * 2 + 1) % 5], { at: [AX, FL, z], order: i % 3 ? 'corinthian' : 'tuscan', segs: 8 });
        shaft(b, 0.33, 4.7, marbles[(i * 3) % 5], [-AX, FL, z]);
      });
      b.mosaicFloor(9.4, 14.6, { at: [0, FL, 0.2], field: 'grid', cell: 1.25 });
      b.mosaicFloor(5, 26, { at: [-8.9, FL, -6.2], field: 'grid', borders: ['line'], cell: 2 });
      b.mosaicFloor(5, 14.6, { at: [8.9, FL, 0.2], field: 'grid', borders: ['line'], cell: 1.6 });
      b.mosaicFloor(5, 9.4, { at: [8.9, FL, -12.6], field: 'scales', borders: ['line'], cell: 1.7 });
      // the chancel screen of marble panels, and the altar in the apse
      for (const x of [-1.55, 1.55]) b.box(1.7, 0.95, 0.16, P.marble, { at: [x, FL, -11.4], ...Q });
      for (const x of [-2.4, -0.7, 0.7, 2.4]) b.box(0.2, 1.15, 0.22, tint(P.marble, -0.04), { at: [x, FL, -11.4], ...Q });
      altar(b, 0, -21.6, 1.7);
      for (const z of [-19, -8, 2]) lamp(b, [0, 5.4, z], HN - 6);
    }
    if (!b.since(700)) cross(b, 1.5, P.bronze, [0, HN + RISE + 0.1, ZN + 0.4]);
    // ---- the atrium
    const cw = tint(WALL, -0.02), mid = (ZP + ZF) / 2, ah = 3.4;
    b.box(WO * 2 - 0.6, 0.12, ZF - ZP, tint(P.mizziLimestone, -0.02), { at: [0, 0, mid], ...Q });
    for (const s of [1, -1]) {
      b.box(0.6, ah, ZF - ZP + 1, cw, { at: [s * (WO - 0.3), 0, mid - 0.5], ...Q });
      b.shed(3, ZF - ZP - 0.6, 0.9, TILE, { at: [s * (WO - 2), 2.75, mid - 0.2], high: s > 0 ? '+x' : '-x', ...Q });
      b.box(0.26, 0.26, ZF - ZP - 0.6, P.cedarBeam, { at: [s * (WO - 3.3), 2.55, mid - 0.2], ...Q });
      for (let i = 0; i < 4; i++) shaft(b, 0.19, 2.45, marbles[(i + (s > 0 ? 0 : 2)) % 5], [s * (WO - 3.3), 0.1, ZP + 2 + i * 3.4]);
    }
    wallX(b, doorWall(-WO, WO, ah, [arch(0, 0, 2.4, 3, 1.2, 4)]), ZF - 0.3, 0.6, cw);
    b.box(4.2, 0.7, 0.9, cw, { at: [0, ah, ZF - 0.3], ...Q });
    b.gable(4.4, 1.3, 0.8, TILE, { at: [0, ah + 0.7, ZF - 0.3], ridge: 'z', overhang: 0.1, wall: cw, ...Q });
    skin(b, 9.6, ah, [7.2, 0, ZF], 0, WALL, { stones: 50, seed: 9 });
    skin(b, 9.6, ah, [-7.2, 0, ZF], 0, WALL, { stones: 50, seed: 11 });
    cisternHead(b, [-3.4, 0.12, 18.4], 0, { r: 0.6, h: 0.75 });
    waterJars(b, [-5.2, 0.12, 19.2], 0.3, { n: 2 });
    b.light([0, 0.3, ZF + 0.8], 3, 0xffc890);
    b.box(0.2, 0.28, 0.2, P.windowLit, { at: [1.75, 2.2, ZF + 0.08], ...Q });
    // ---- rooms for pilgrims along the south side
    const rx = 14.35, rw = 2.9, rz0 = -13, rz1 = 7;
    b.box(rw, 2.8, rz1 - rz0, mix(WALL, P.mudPlasterLevant, 0.4), { at: [rx, 0, (rz0 + rz1) / 2], ...Q });
    b.mudRoof(rw, rz1 - rz0, P.mudPlasterLevant, { at: [rx, 2.8, (rz0 + rz1) / 2], parapet: 0.3 });
    for (let i = 0; i < 5; i++) {
      const z = rz0 + 2 + i * 4;
      b.panel(0.9, 1.8, i % 2 ? P.cedarBeam : DARKDOOR, { at: [rx + rw / 2, 0, z - 0.6], facing: '+x' });
      b.panel(0.4, 0.45, P.windowDark, { at: [rx + rw / 2, 1.7, z + 0.9], facing: '+x' });
    }
    donkey(b, [14.6, 0, 9.6], 0.4, { panniers: true });
    // ---- the mended roof, on the side seen from the north
    const m = b.since(614) ? tint(TILE, 0.12) : TILE, F = (AX + 0.75);
    const at = (t: number) => [-F * (1 - t), HN - 0.2 + (RISE + 0.2) * t + 0.215] as const;
    const [xa, ya] = at(0.12), [xb, yb] = at(0.78), M = new Tri();
    for (const [z0, z1] of [[-6, -1.2]] as const) M.quad([xa, ya + 0.14, z1], [xb, yb + 0.14, z1], [xb, yb + 0.14, z0], [xa, ya + 0.14, z0]);
    if (b.since(614)) M.put(b, m);
    b.collider(WO * 2, ZP - ZA + 6, { at: [0, 0, (ZP + ZA - 6) / 2] });
    for (const s of [1, -1]) b.collider(0.8, ZF - ZP, { at: [s * (WO - 0.3), 0, mid] }).collider(WO - 1.3, 0.7, { at: [s * (WO / 2 + 0.6), 0, ZF - 0.3] });
    b.collider(rw, rz1 - rz0, { at: [rx, 0, (rz0 + rz1) / 2] });
  },
};
const DARKDOOR = 0x4a3a2c;
