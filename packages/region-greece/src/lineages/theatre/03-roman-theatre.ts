import { P, tint, type BuildingDef } from '@ah/kit';
import { Q, bx, flat, polar, seats, solid, stageWall, statue } from './shared';
import { Z0 } from './02-great-theatre';

const RD = 0.76, RH = 0.42, LOW = 15, UP = 10, R0 = 10.7, AISLE = 1.9;
/** The height of a row before the seats were made steeper: that of the Greek theatre on the same spot. */
const RH1 = 0.36;
const RI = R0 + (LOW + UP) * RD + AISLE, H = (LOW + UP) * RH + 2 * RH, RO = RI + 3.8, TOP = H + 3.5, H1 = (LOW + UP) * RH1 + 2 * RH1;
/** Rows cut away for the arena, with the radius and height of its wall. */
const GONE = 8, RA = R0 + GONE * RD, HA = GONE * RH;
const PF = Z0 + 3.6, ZW = Z0 + 9.6, ZR = ZW + 7.2, HALF = 25;
const XS = [1.8, 4.2, 6.2, 9.4, 11.4, 14, 16.6];

export const romanTheatre: BuildingDef = {
  id: 'roman-theatre',
  name: 'The theatre with a wall',
  style: 'Roman, on a Greek theatre',
  date: 'about AD 20',
  summary:
    'The colony rebuilds the old Greek theatre in the manner of Rome. The floor shrinks to a half-circle, and side blocks join the seats to a long stage wall, so that the building closes round its public. At first the benches keep the gentle slope of the Greek ones. Later they were raised to a steeper one, with a covered walk above. ' +
    'The view over the plain is gone: the audience now looks at architecture. Plays, mime and speeches were given on a low, deep stage.',
  materials: ['limestone', 'poros blocks', 'rubble and mortar', 'marble columns', 'clay tiles', 'painted plaster'],
  modelledOn:
    'The theatre of Corinth, dug by Theodore Leslie Shear between 1925 and 1929, published by Richard Stillwell in 1952 (Corinth II), and dug further by Charles K. Williams in the 1980s; Mary Sturgeon published its sculpture. The real seating was about 120 m across and its stage wall is restored at about 20 m high. The first rebuilding is not closely dated: views run from soon after 44 BC to the time of Tiberius. The date of the steeper seats is argued: Stillwell, and Williams in 1988, put them late under Augustus or early under Tiberius; earth packed under the new cross-aisle is listed with finds of the later first century, and a few sherds are of the third. The model follows the later first century, when the theatre was also mended after the earthquake of 77. The model is about three fifths of the real width and draws 25 rows. The masts for an awning and the plain first stage wall are assumed.',
  influences: ['roman-colony'],
  revisions: [
    { year: 80, note: 'After the earthquake of the seventies the seats are rebuilt on walls of rubble and cement, at a steeper slope, so that the back rows see better. The outer wall is raised to hold them, and a covered walk runs along the top. The date is argued, and the work may be two generations older.' },
    { year: 130, note: 'Under the emperor Hadrian the stage wall is built anew in marble, with three storeys of columns. Its reliefs showed gods fighting giants, Greeks fighting Amazons and the labours of Herakles. Here they are plain panels of colour.' },
    { year: 215, note: 'The front rows are cut away for beast hunts and gladiators, and a wall about 3.5 m high now rings the floor. Its plaster was painted with lions, a bull, a leopard and men fighting them, shown here as fields of colour. A line scratched under one lion recalls the tale of Androcles.' },
  ],
  lookFor: [
    { label: 'Stage wall', note: 'The scaenae frons, a wall about as high as the seats, with three doors for the actors. From about 130 it carries three storeys of marble columns.', at: [-8, 8.2, 13.2] },
    { label: 'Half-round floor', note: 'The Greek chorus is gone. The floor held seats of honour, and from about 215 it was a killing ground.', at: [-3.5, 0.5, 2.5] },
    { label: 'Side entrance', note: 'The aditus: a vaulted passage under a block that ties the seats to the stage. In the Greek theatre there was open air here.', at: [-19.5, 3.4, 8.6] },
    { label: 'Covered walk', note: 'From about 80 a porch along the top of the seats gives shade and shelter from rain. Doric capitals of stuccoed limestone found near the theatre probably belong to it. At first this was an open walk behind a low wall.', at: [-24.4, 14.2, -16.6] },
    { label: 'Awning masts', note: 'From about 80, poles on the raised outer wall for a cloth that kept off the sun. They are borrowed from other Roman theatres.', at: [9.2, 18.4, -29.7] },
  ],
  build(b) {
    const c = P.porosStone, stone = tint(c, 0.04), steep = b.since(80), y130 = b.since(130), arena = b.since(215), cut = b.cutaway, plaster = P.stucco, sand = tint(P.sand, 0.02);
    const rh = steep ? RH : RH1, h0 = steep ? H : H1;
    // ---- the seats, whole or with the front rows cut away
    b.solid(() => {
      if (!arena) seats(b, Z0, { r: R0, rows: LOW, upper: UP, rowD: RD, rowH: rh, wedges: 6, color: stone });
      else seats(b, Z0, { r: RA, y0: HA, rows: LOW - GONE, upper: UP, rowD: RD, rowH: RH, wedges: 6, color: stone });
    });
    const half = { start: Math.PI / 2, sweep: Math.PI, segs: 24, ...Q };
    b.lathe([[0, 0.07], [arena ? RA : R0, 0.07]], arena ? sand : tint(P.marble, -0.04), { at: [0, 0, Z0], ...half });
    bx(b, arena ? -RA : -R0, arena ? RA : R0, 0, 0.07, Z0, PF, arena ? sand : tint(P.marble, -0.04));

    // ---- the walk along the top, the outer wall and the earth against it
    b.lathe([[RI, h0], [RO, h0]], tint(P.paving, 0.02), { at: [0, 0, Z0], ...half });
    b.solid(() => b.lathe([[44.6, 0], [40, 4], [36.6, 6.6], [RO - 0.05, 6.9]], P.bathaScrub, { at: [0, 0, Z0], ...half }));
    if (steep) coveredWalk(); else openWalk();

    /** From about 80: a porch on columns, the outer wall raised behind it, masts, and doors under the seats. */
    function coveredWalk(): void {
      b.lathe([[RO - 0.5, H], [RO - 0.5, TOP - 0.7], [RO, TOP - 0.7], [RO, 0]], c, { at: [0, 0, Z0], ...half });
      b.lathe([[RI + 0.05, TOP - 0.45], [RI + 0.05, TOP], [RI + 0.6, TOP]], stone, { at: [0, 0, Z0], ...half });
      b.lathe([[RI - 0.15, TOP + 0.05], [RO + 0.3, TOP - 0.85]], P.romanTile, { at: [0, 0, Z0], ...half });
      const n = 18;
      for (let i = 0; i < n; i++) {
        const a = Math.PI / 2 + ((i + 0.5) / n) * Math.PI;
        b.orderColumn(0.2, TOP - 0.45 - H, P.stucco, { at: polar(RI + 0.35, a, H, Z0), detail: 'low', age: 'hellenistic', ...Q });
        if (i % 3 !== 1) continue;
        b.beam(polar(RO + 0.18, a, 6.8, Z0), polar(RO + 0.18, a, TOP + 4.4, Z0), 0.2, 0.2, P.oakSilver, Q);
        b.box(0.5, 0.4, 0.5, stone, { at: polar(RO + 0.15, a, TOP - 1.4, Z0), rotY: a, ...Q });
      }
      for (let i = 0; i < 9; i++) { const a = Math.PI / 2 + ((i + 0.5) / 9) * Math.PI; b.panel(1.1, 2.3, tint(P.oak, -0.05), { at: polar(RO, a, 7, Z0), facing: a, shape: 'round', depth: 0.08, ...Q }); }
    }
    /** At first: an open walk behind a low wall, reached by steps that climb the outer wall. */
    function openWalk(): void {
      const gaps = [Math.PI - 0.62, Math.PI + 0.62], g = 0.022, top = H1 + 1, to = Math.PI * 1.5;
      b.lathe([[RO - 0.5, H1], [RO, H1], [RO, 0]], c, { at: [0, 0, Z0], ...half });
      for (const [a0, a1] of [[Math.PI / 2, gaps[0] - g], [gaps[0] + g, gaps[1] - g], [gaps[1] + g, to]]) b.lathe([[RO - 0.5, H1], [RO - 0.5, top], [RO + 0.06, top], [RO + 0.06, H1 - 0.1]], stone, { at: [0, 0, Z0], start: a0, sweep: a1 - a0, segs: Math.max(4, Math.round(((a1 - a0) / Math.PI) * 24)), ...Q });
      for (const [a, s] of [[gaps[0], 1], [gaps[1], -1]] as const) {
        // the flight runs along the wall, so it lies on a tangent, and ends in a landing at the gap
        b.group({ at: polar(RO + 0.8, a, 0, Z0), rotY: a }, () => {
          bx(b, -0.9, 0.9, 6, H1, -0.9, 0.7, stone);
          for (let i = 0; i < 11; i++) bx(b, s * (0.9 + i * 0.42), s * (1.32 + i * 0.42), 5.6, H1 - (i + 1) * 0.28, -0.9 - i * 0.02, 0.7, stone);
        });
      }
    }

    // ---- the side blocks with their vaulted passages
    const r1 = arena ? RA : R0;
    b.sym((k) => {
      const HB = 4.4, x0 = r1, x1 = RO;
      bx(b, k * x0, k * x1, 3.1, HB, Z0, PF, c);
      bx(b, k * x0, k * x1, 0, 3.1, Z0, Z0 + 0.6, tint(c, -0.02));
      bx(b, k * x0, k * x1, 0, 3.1, PF - 0.6, PF, tint(c, -0.02));
      bx(b, k * (x0 + 0.02), k * (x1 - 0.02), 0, 0.08, Z0 + 0.6, PF - 0.6, tint(P.paving, -0.03));
      const inner = k > 0 ? '-x' : '+x', outer = k > 0 ? '+x' : '-x', zm = (Z0 + PF) / 2;
      b.archWall(PF - Z0, 3.1, 0.5, stone, { at: [k * (x0 + 0.25), 0, zm], facing: inner, openings: 1, openW: 2.1, openH: 2.7 });
      b.archWall(PF - Z0, 3.1, 0.5, stone, { at: [k * (x1 - 0.25), 0, zm], facing: outer, openings: 1, openW: 2.1, openH: 2.7 });
      // seats of honour on the block, and a low coping
      for (let i = 0; i < 2; i++) bx(b, k * (x0 + 0.4), k * (x0 + 6), HB, HB + 0.45 * (2 - i), Z0 + 0.1 + i * 0.9, Z0 + 1 + i * 0.9, stone);
      bx(b, k * x0, k * x1, HB, HB + 0.35, PF - 0.3, PF, stone);
      // the earth's end beside the covered walk
      b.solid(() => b.extrude([[RO - 0.1, 0], [44.6, 0], [40, 4], [36.6, 6.6], [RO - 0.1, 6.9]], 0.6, tint(c, -0.05), { at: [0, 0, Z0 + 0.3], rotY: k > 0 ? 0 : Math.PI, ...Q }));
      bx(b, k * (RI + 0.1), k * RO, 4.4, steep ? TOP - 0.9 : H1 + 1, Z0, Z0 + 0.5, c);
      solid(b, k * x0, k * x1, Z0, PF);
    });

    // ---- the stage, with its wall
    const SY = 1.2, floor = tint(P.oak, 0.05);
    bx(b, -20, 20, 0, SY, PF, ZW, stone);
    bx(b, -20, 20, SY, SY + 0.08, PF + 0.3, ZW, floor);
    if (!arena) for (let i = 0; i < 9; i++) flat(b, -8.8 + i * 2.2, 0.15, PF, 1.2, 0.85, '-z', tint(P.frescoRed, 0.05), 0.04, { shape: i % 2 ? 'round' : 'rect' });
    const col = y130 ? P.marble : stone, storeys = y130 ? 3 : 2, h = 4.5, ST = SY + storeys * h, wall = y130 ? tint(P.marble, -0.06) : plaster;
    stageWall(b, { zf: ZW, y0: SY + 0.05, half: 20, storeys, h, xs: y130 ? XS : [1.8, 6.2, 9.4, 16.6], wall, column: col, doors: [[0, 2.2], [7.8, 1.7]], cut, panels: y130 ? [P.frescoRed, P.egyptianBlue, P.frescoOchre] : undefined });
    // wings at both ends of the stage, and the rooms behind
    b.sym((k) => {
      const low = cut && k > 0, wh = low ? 1.7 : ST;
      bx(b, k * 20, k * HALF, 0, wh, PF, ZR, c);
      if (!low) {
        flat(b, k * 20, SY + 0.1, (PF + ZW) / 2, 1.8, 2.9, k > 0 ? '-x' : '+x', P.oak, 0.08);
        bx(b, k * 19.7, k * (HALF + 0.3), ST, ST + 0.35, PF - 0.3, ZR + 0.3, stone);
        b.tileRoof(HALF - 20 + 0.5, ZR - PF + 0.5, 1.2, P.romanTile, { at: [k * (HALF + 20) / 2, ST + 0.35, (PF + ZR) / 2], ridge: 'z', wall: c, detail: 'low' });
        for (const y of [1.6, 5.8]) flat(b, k * 22.5, y, ZR, 1.1, 1.9, '+z', 0x4d4236, 0.05, { shape: 'round' });
      }
    });
    const B0 = ZW + 1.2, back = (x0: number, x1: number, top: number) => bx(b, x0, x1, 0, top, ZR - 0.8, ZR, c);
    if (cut) { back(-20, 0, ST); back(0, 20, 1.1); } else back(-20, 20, ST);
    bx(b, -20, 20, 0, 0.08, B0, ZR - 0.8, tint(P.paving, -0.02));
    for (const x of [-10, 0, 10]) bx(b, x - 0.3, x + 0.3, 0, cut && x >= 0 ? 1.1 : ST - 0.3, B0, ZR - 0.8, tint(c, -0.04));
    if (!cut) b.tileRoof(40, ZR - ZW, 1.5, P.romanTile, { at: [0, ST, (ZW + ZR) / 2], form: 'shed', high: '-z', wall: c, rows: 40 });
    else {
      b.loose(() => {
        bx(b, 3, 5.5, 0.08, 0.75, B0 + 1, B0 + 1.8, P.oak);
        bx(b, 12, 17, 0.45, 0.55, ZR - 1.6, ZR - 1.2, P.oak);
        for (const [x, q] of [[7.2, P.frescoRed], [8, P.frescoOchre]]) b.box(0.08, 2, 2.2, q, { at: [x, 0.08, B0 + 1.8], ...Q });
      });
    }
    for (const x of [-15, -5, 5, 15]) if (!cut || x < 0) {
      flat(b, x, 0, ZR, 2.2, 3.1, '+z', stone, 0.06, { shape: 'round' });
      flat(b, x, 0, ZR, 1.7, 2.8, '+z', P.oak, 0.1, { shape: 'round' });
      for (let s = 1; s < storeys; s++) flat(b, x, SY + s * h + 0.8, ZR, 1.1, 1.9, '+z', 0x4d4236, 0.05, { shape: 'round' });
    }
    for (let s = 1; s < storeys; s++) bx(b, -20, cut ? 0 : 20, SY + s * h - 0.15, SY + s * h + 0.15, ZR, ZR + 0.14, stone);
    if (y130 && !arena) b.sym((k) => statue(b, [k * 12.6, SY + 0.08, PF + 1.2], 1.9));

    // ---- the wall of the arena, painted, with the doors of the beasts
    if (arena) {
      const HW = HA + 0.35, band = [P.frescoRed, P.frescoOchre, P.egyptianBlue, tint(P.frescoOchre, 0.06), tint(P.frescoRed, 0.05), P.egyptianBlue];
      b.lathe([[RA, 0], [RA - 0.02, HW], [RA + 0.4, HW], [RA + 0.4, HA]], plaster, { at: [0, 0, Z0], ...half });
      for (let i = 0; i < 12; i++) b.lathe([[RA - 0.05, 0.7], [RA - 0.07, 2.9]], band[i % 6], { at: [0, 0, Z0], start: Math.PI / 2 + ((i + 0.06) / 12) * Math.PI, sweep: (0.88 / 12) * Math.PI, segs: 2, ...Q });
      for (const a of [Math.PI - 0.92, Math.PI, Math.PI + 0.92]) { b.panel(1.7, 2.3, stone, { at: polar(RA - 0.06, a, 0, Z0), facing: a + Math.PI, depth: 0.12, ...Q }); b.panel(1.2, 2, tint(P.oak, -0.12), { at: polar(RA - 0.06, a, 0, Z0), facing: a + Math.PI, depth: 0.18, ...Q }); }
      // the straight side, before the old stage
      const x1 = cut ? 0 : RA;
      bx(b, -RA, x1, 0, HW, PF - 0.4, PF, plaster);
      if (cut) bx(b, 0, RA, 0, SY, PF - 0.4, PF, plaster);
      for (let i = 0; i < 8; i++) { const x = -RA + 2.1 + i * 4.18; if (x < x1) flat(b, x, 0.7, PF - 0.4, 3.7, 2.2, '-z', band[(i + 2) % 6], 0.04); }
    }
    solid(b, -HALF, HALF, PF, ZR);
  },
};
