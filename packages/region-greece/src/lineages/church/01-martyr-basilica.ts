import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { FL, Q, SOUTH, altar, arch, cross, doorWall, lamp, pane, paving, pitch, rect, shaft, wallX, wallZ, type Pt } from './shared';

/*
 * The middle line of the church is x = CX, so that the baptistery finds room on the north side. In the
 * frame of the church: nave columns at x = -NV and NV, outer faces of the aisles at -WV and WV, of the
 * transept at -WT and WT. From the east: apse (middle ZA), transept (ZA to ZT), nave (ZT to ZW),
 * porch room (ZW to ZN), and from about 520 the court (ZN to ZF).
 */
const CX = 5.2, NV = 7.2, WV = 15.4, WT = 17.2, ZA = -50, ZT = -37.5, ZW = 16, ZN = 22, ZF = 58.5, RA = 6, T = 0.9;
const HA = 9.6, HAT = 12.4, HN = 16.6, RISE = 3.9, G1 = 5.7, N = 17, PITCH = (ZW - ZT) / (N + 1);
const COLS = Array.from({ length: N }, (_, i) => ZT + (i + 1) * PITCH), MIDS = Array.from({ length: N + 1 }, (_, i) => ZT + (i + 0.5) * PITCH);
const WALL = mix(P.rubble, P.stucco, 0.45), BRICK = P.brickOrange, TILE = P.romanTile, INNER = tint(P.stucco, 0.04), MAR = P.marble;

export const martyrBasilica: BuildingDef = {
  id: 'martyr-basilica',
  name: 'The basilica at the harbour',
  style: 'Early Byzantine basilica',
  date: 'about AD 470 to 525',
  summary:
    'One of the longest churches of its age, on the strip of sand between the sea and the harbour basins. Tradition says that Leonides and seven women, drowned for their faith, were washed ashore here. A ship coming in would have seen it first. ' +
    'Its columns, leaf capitals and carved screens were cut on Proconnesus, the marble island near Constantinople, which suggests a gift from the emperor. ' +
    'Demetrios Pallas dug it from 1956. By coins he set its start after about 450 and its last work under Justin I, 518 to 527. He held that the earthquake of 551 or 552 threw it down. Kathleen Slane and Guy Sanders argued in 2005, from pots in graves beside the apse, that it was built after about 525 and still stood about 600.',
  materials: ['rubble banded with brick', 'Proconnesian marble', 'cut marble floors', 'timber roof with clay tiles'],
  modelledOn:
    'The basilica of Leonides at Lechaion. With its courts the real one was about 180 metres long. This model is 116 metres and has one court, not two. Only the lower parts survive: the heights, the windows, the number of columns and the size of the baptistery are assumed.',
  influences: ['constantinople-marble', 'constantine-basilica'],
  revisions: [
    { year: 520, note: 'A court with covered walks is added at the west end. A coin of Justin I, 518 to 527, was found with its walls.' },
  ],
  lookFor: [
    { label: 'Length', note: 'Nave, transept and court follow each other in one line. The church proper was some 117 metres long, longer than the model of it.', at: [CX + 9, 0.6, 16] },
    { label: 'Transept', note: 'A hall set across the church before the apse, which gave the clergy room round the altar.', at: [CX - 12, 15, -44] },
    { label: 'Marble screens', note: 'Low carved panels close off the altar and part the nave from the aisles. The people stood behind them.', at: [CX + 2.6, 1, -34.6] },
    { label: 'Baptistery', note: 'A separate building with eight sides on the north, for baptising adults. It is probably older than the church, and a church was made in it after the great one fell.', at: [-18, 5.4, 6] },
    { label: 'Galleries', note: 'Upper floors over the aisles, reached by stairs from outside.', at: [CX - 7.2, 8.4, -10] },
  ],
  build(b) {
    const cut = b.cutaway, court = b.since(520);
    // a strip of brick courses round a wall, standing out a little
    const bandZ = (x: number, z0: number, z1: number, y: number) => b.box(0.07, 0.32, z1 - z0, BRICK, { at: [x, y, (z0 + z1) / 2], ...Q });
    const bandX = (z: number, x0: number, x1: number, y: number) => b.box(x1 - x0, 0.32, 0.07, BRICK, { at: [(x0 + x1) / 2, y, z], ...Q });
    b.group({ at: [CX, 0, 0] }, () => {
      // ---- floors
      b.box(WV * 2, FL, ZN - ZT, tint(MAR, -0.09), { at: [0, 0, (ZN + ZT) / 2], ...Q });
      b.box(WT * 2, FL, ZT - ZA, tint(MAR, -0.09), { at: [0, 0, (ZT + ZA) / 2], ...Q });
      if (cut) {
        paving(b, -NV + 0.8, NV - 0.8, ZT + 5, ZW - 1, FL + 0.02, 3.1, tint(MAR, -0.01), mix(MAR, P.marbleGreen, 0.4));
        paving(b, NV + 0.8, WV - T - 0.1, ZT + 1, ZW - 1, FL + 0.02, 3.3, tint(MAR, -0.05), mix(MAR, P.marbleRed, 0.3));
      }
      // ---- apse
      const half = { start: SOUTH, sweep: Math.PI, segs: 14, ...Q }, hE = 11.4;
      b.lathe([[RA, FL], [RA, hE], [RA + T, hE], [RA + T, 0]], WALL, { at: [0, 0, ZA], ...half });
      b.lathe([[RA + T + 0.4, hE - 0.1], [RA + T + 0.4, hE + 0.15], [3.6, hE + 2.4], [0, hE + 3.1]], TILE, { at: [0, 0, ZA], ...half });
      for (const y of [2.2, 4.4, 9.8]) b.lathe([[RA + T, y], [RA + T + 0.05, y], [RA + T + 0.05, y + 0.32], [RA + T, y + 0.32]], BRICK, { at: [0, 0, ZA], ...half });
      for (const a of [-0.9, -0.3, 0.3, 0.9]) pane(b, 1.7, 3.6, P.windowDark, [Math.sin(a) * (RA + T + 0.03), 5.4, ZA - Math.cos(a) * (RA + T + 0.03)], Math.PI - a);
      for (const [r, h] of [[RA, 1.1], [RA - 0.7, 0.55]]) b.lathe([[r, FL], [r, FL + h], [r - 0.7, FL + h], [r - 0.7, FL]], tint(MAR, -0.04), { at: [0, 0, ZA], ...half });
      // ---- transept: its long walls east and west, its two ends
      const te = ZA + T / 2;
      wallX(b, [...doorWall(-WT, cut ? NV + 1 : WT, HN, [arch(0, FL, RA * 2, hE - 0.4, RA, 7)])], te, T, WALL, (cut ? [-12] : [-12, 12]).map((x) => arch(x, 10, 1.7, 3)));
      if (cut) wallX(b, rect(NV + 1, WT, 0, 1.2), te, T, WALL);
      for (const x of cut ? [-12] : [-12, 12]) pane(b, 1.7, 3, P.windowDark, [x, 10, ZA + 0.3], Math.PI);
      for (const y of [2.2, 4.4, 9.2]) { bandX(ZA - 0.02, -WT, -RA - T, y); if (!cut) bandX(ZA - 0.02, RA + T, WT, y); }
      const zt = (ZA + ZT) / 2, hw = (ZT - ZA) / 2;
      for (const s of [1, -1]) {
        const open = cut && s > 0, x = s * (WT - T / 2);
        if (open) { wallZ(b, rect(ZA, ZT, 0, 1.2), x, T, WALL); wallX(b, rect(WV, WT, 0, 1.2), ZT - T / 2, T, WALL); continue; }
        wallZ(b, [[ZA, 0], [ZT, 0], [ZT, HN], [zt, HN + RISE], [ZA, HN]], x, T, WALL, [-3.2, 0, 3.2].flatMap((d) => [arch(zt + d, 5.4, 1.7, 3), arch(zt + d, 10.4, 1.7, d ? 2.8 : 4)]));
        for (const d of [-3.2, 0, 3.2]) { pane(b, 1.7, 3, P.windowDark, [x + s * 0.2, 5.4, zt + d], s * SOUTH); pane(b, 1.7, d ? 2.8 : 4, P.windowDark, [x + s * 0.2, 10.4, zt + d], s * SOUTH); }
        for (const y of [2.2, 4.4, 9.2]) bandZ(s * (WT + 0.02), ZA, ZT, y);
        // west wall of the arm: over the aisle roof
        wallX(b, s > 0 ? [[NV + 0.4, HA], [WV, HA], [WV, 0], [WT, 0], [WT, HN], [NV + 0.4, HN]] : [[-NV - 0.4, HA], [-WV, HA], [-WV, 0], [-WT, 0], [-WT, HN], [-NV - 0.4, HN]], ZT - T / 2, T, WALL);
      }
      // the great arch between nave and transept
      wallX(b, [[-NV - 0.4, FL], ...arch(0, FL, 11, 13.4, 5.5, 7), [NV + 0.4, FL], [NV + 0.4, HN], [-NV - 0.4, HN]], ZT - T / 2, T, INNER);
      for (const s of [1, -1]) shaft(b, 0.5, 7.6, mix(MAR, P.marbleGreen, 0.45), [s * 5, FL, ZT + 0.5], 8);
      // ---- aisles and nave walls
      const win = MIDS.filter((_, i) => i % 2 === 0);
      for (const s of [1, -1]) {
        const open = cut && s > 0, x = s * (WV - T / 2);
        wallZ(b, rect(ZT, ZN, 0, open ? 1.2 : HA), x, T, WALL, open ? [] : win.flatMap((z) => [arch(z, 2.7, 1.4, 1.65, 0.7, 3), arch(z, 6.6, 1.4, 2, 0.7, 3)]));
        if (!open) {
          for (const z of win) { pane(b, 1.4, 1.65, P.windowDark, [x + s * 0.2, 2.7, z], s * SOUTH); pane(b, 1.4, 2, P.windowDark, [x + s * 0.2, 6.6, z], s * SOUTH); }
          for (const y of [2.1, 4.7, 9]) bandZ(s * (WV + 0.02), ZT, ZN, y);
          // gallery floor
          b.box(WV - T - NV, 0.3, ZW - ZT, P.oak, { at: [s * (NV + WV - T) / 2, G1, (ZW + ZT) / 2], ...Q });
        }
        const line = (y: number, rise: number, w = PITCH - 0.7): Pt[] => MIDS.flatMap((z) => arch(z, y, w, rise, rise, 3));
        // lower arcade: not to be seen when the church is closed
        if (cut) {
        const low = 4.1;
        wallZ(b, [[ZT, low], ...line(low, 1.05), [ZW, low], [ZW, G1 + 0.35], [ZT, G1 + 0.35]], s * NV, 0.75, INNER);
        COLS.forEach((z, i) => {
          if (cut && s > 0 && i >= N - 4) b.orderColumn(0.33, low - FL, MAR, { at: [s * NV, FL, z], order: 'corinthian', detail: 'low', plinth: true, flutes: false, ...Q });
          else shaft(b, 0.34, low - FL, i % 4 === 1 ? tint(MAR, -0.06) : MAR, [s * NV, FL, z]);
        });
        b.box(0.7, 0.42, ZW - ZT, tint(MAR, -0.05), { at: [s * NV, FL, (ZW + ZT) / 2], ...Q });
        b.box(0.14, 0.95, ZW - ZT, tint(MAR, 0.02), { at: [s * NV, FL + 0.4, (ZW + ZT) / 2], ...Q });
        }
        if (open) continue;
        // upper arcade and the windows over it
        const up = 8.3;
        wallZ(b, [[ZT, up], ...line(up, 0.95), [ZW, up], [ZW, HN], [ZT, HN]], s * NV, 0.7, INNER, win.map((z) => arch(z, 13, 1.8, 2.6, 0.9, 3)));
        for (const z of win) pane(b, 1.8, 2.6, P.windowDark, [s * (NV + 0.1), 13, z], s * SOUTH);
        if (cut) for (const z of COLS) b.box(0.42, up - G1 - 0.3, 0.42, tint(MAR, -0.03), { at: [s * NV, G1 + 0.3, z], ...Q });
        bandZ(s * (NV + 0.36), ZT, ZN - 5.5, 12.5);
      }
      // ---- west end of the nave, and the porch room
      const xe = cut ? NV + 0.4 : WV - T;
      wallX(b, [[-NV - 0.4, 0], ...[-4, 0, 4].flatMap((x) => arch(x, FL, x ? 2.4 : 3, x ? 4.2 : 5)), [NV + 0.4, 0], [NV + 0.4, HN], [0, HN + RISE], [-NV - 0.4, HN]], ZW + T / 2, T, WALL, [-4, 0, 4].map((x) => arch(x, 12.7, 2, x ? 3 : 4.2)));
      for (const x of [-4, 0, 4]) pane(b, 2, x ? 3 : 4.2, P.windowDark, [x, 12.7, ZW + 0.7]);
      bandX(ZW + T + 0.02, -NV - 0.4, NV + 0.4, 12.2);
      wallX(b, doorWall(-WV + T, -NV - 0.4, HA, [arch(-11, FL, 1.9, 3.4)]), ZW + T / 2, T, WALL);
      if (!cut) wallX(b, doorWall(NV + 0.4, xe, HA, [arch(11, FL, 1.9, 3.4)]), ZW + T / 2, T, WALL);
      const HW = 6.4, doors = [-11, -4, 0, 4], dw = (x: number) => (x ? 1.9 : 2.8), dh = (x: number) => (x ? 3.4 : 4.4);
      wallX(b, doorWall(-WV, NV + 0.4, HW, doors.map((x) => arch(x, 0, dw(x), dh(x)))), ZN - T / 2, T, WALL);
      wallX(b, cut ? rect(NV + 0.4, WV, 0, 1.2) : doorWall(NV + 0.4, WV, HW, [arch(11, 0, 1.9, 3.4)]), ZN - T / 2, T, WALL);
      for (const x of cut ? doors : [...doors, 11]) pane(b, dw(x), dh(x), tint(P.oak, -0.1), [x, 0, ZN - 0.4]);
      for (const y of [4.8]) bandX(ZN + 0.02, -WV, cut ? NV + 0.4 : WV, y);
      // ---- roofs
      for (const s of [1, -1]) if (!(cut && s > 0)) {
        pitch(b, 'x', s * (NV + 0.9), HN - 0.2, 0, HN + RISE, ZT - 0.2, ZW + T + 0.3, TILE, 1.15);
        pitch(b, 'x', s * (WV + 0.45), HA - 0.05, s * (NV + 0.3), HAT, ZT, ZW + T, TILE, 1.15);
      }
      for (const s of [1, -1]) pitch(b, 'z', zt + s * (hw + 0.45), HN - 0.2, zt, HN + RISE, -WT - 0.3, cut ? NV + 1 : WT + 0.3, TILE, 1.15);
      pitch(b, 'z', ZN + 0.4, HW - 0.05, ZW + T, HAT - 2.6, -WV - 0.2, cut ? NV + 0.4 : WV + 0.2, TILE, 1.15);
      cross(b, 1.8, P.bronze, [0, HN + RISE + 0.1, ZW + 0.5]);
      if (cut) {
        for (let i = 0; i < 9; i++) {
          const z = ZT + 3 + i * 6;
          b.box(NV * 2 + 0.6, 0.42, 0.36, P.oak, { at: [0, HN - 0.4, z], ...Q });
          b.beam([NV + 0.5, HN - 0.1, z], [0, HN + RISE - 0.1, z], 0.3, 0.34, P.oak, Q);
          b.beam([0, HN, z], [0, HN + RISE - 0.2, z], 0.26, 0.26, P.oak, Q);
        }
        // the altar, its screen in the shape of a U, and the pulpit in the middle of the nave
        b.box(10, 0.3, 6.4, tint(MAR, -0.03), { at: [0, FL, ZT + 0.2], ...Q });
        altar(b, 0, -44.5, 2.6, FL + 0.02, true);
        for (const [x, z] of [[-1.7, -45.6], [1.7, -45.6], [-1.7, -43.4], [1.7, -43.4]]) shaft(b, 0.13, 3.2, MAR, [x, FL, z]);
        b.pyramid(4, 2.8, 1.5, tint(MAR, -0.02), { at: [0, FL + 3.2, -44.5], ...Q });
        const pan = (x: number, z: number, along: boolean) => { b.box(along ? 0.14 : 1.8, 1, along ? 1.8 : 0.14, MAR, { at: [x, FL + 0.3, z], ...Q }); b.box(along ? 0.05 : 0.9, 0.5, along ? 0.9 : 0.05, tint(MAR, -0.12), { at: [x + (along ? 0.07 : 0), FL + 0.55, z + (along ? 0 : 0.07)], ...Q }); };
        for (const x of [-4, -2.1, 2.1, 4]) pan(x, ZT + 3.2, false);
        for (const x of [-5, -3.05, -1.15, 1.15, 3.05, 5]) b.box(0.22, 1.25, 0.22, tint(MAR, -0.05), { at: [x, FL + 0.3, ZT + 3.2], ...Q });
        for (const s of [1, -1]) for (const z of [ZT + 0.3, ZT + 2.2]) pan(s * 5, z, true);
        b.cyl(1.15, 1.5, tint(MAR, -0.02), { at: [0, FL, -14], segs: 10, ...Q });
        b.cyl(1.25, 0.9, MAR, { at: [0, FL + 1.5, -14], segs: 10, ...Q });
        for (const s of [1, -1]) b.stairs(1.1, 1.5, 2, 5, tint(MAR, -0.06), { at: [0, FL, -14 + s * 2.1], rotY: s > 0 ? Math.PI : 0, ...Q });
        for (const z of [-40, -26, -4, 8]) lamp(b, [0, 6.4, z], HN - 6.9);
      }
      // ---- the court of about 520
      if (court) {
        const hc = 4.4, zc = (ZN + ZF) / 2, dep = 4.6;
        b.box(WV * 2, 0.14, ZF - ZN, tint(P.porosStone, 0.02), { at: [0, 0, zc], ...Q });
        for (const s of [1, -1]) {
          b.box(0.7, hc, ZF - ZN, WALL, { at: [s * (WV - 0.35), 0, zc], ...Q });
          bandZ(s * (WV + 0.02), ZN, ZF, 2.2);
          pitch(b, 'x', s * (WV - 0.7 - dep), 3.5, s * (WV - 0.6), 4.7, ZN, ZF - 0.7, TILE, 1.15);
          b.box(0.36, 0.32, ZF - ZN - 0.7, P.oak, { at: [s * (WV - 0.5 - dep), 3.2, zc - 0.35], ...Q });
          for (let i = 0; i < 10; i++) shaft(b, 0.24, 3.1, MAR, [s * (WV - 0.5 - dep), 0.1, ZN + 2 + i * 3.1]);
        }
        const xi = WV - 0.7;
        wallX(b, doorWall(-WV, WV, hc, [-7, 0, 7].map((x) => arch(x, 0, x ? 1.8 : 3, x ? 3 : 3.9))), ZF - 0.35, 0.7, WALL);
        bandX(ZF + 0.02, -WV, WV, 4.05);
        for (const x of [-7, 0, 7]) pane(b, x ? 1.8 : 3, x ? 3 : 3.9, tint(P.oak, -0.1), [x, 0, ZF - 0.35]);
        pitch(b, 'z', ZF - 0.7 - dep, 3.5, ZF - 0.6, 4.7, -xi, xi, TILE, 1.15);
        b.box(xi * 2 - dep * 2, 0.32, 0.36, P.oak, { at: [0, 3.2, ZF - 0.5 - dep], ...Q });
        for (let i = 0; i < 6; i++) shaft(b, 0.24, 3.1, MAR, [-7.6 + i * 3.04, 0.1, ZF - 0.5 - dep]);
        // the washing basin
        b.cyl(1.9, 0.75, tint(MAR, -0.03), { at: [0, 0.14, zc - 2], segs: 12, ...Q });
        b.cyl(1.6, 0.03, P.water, { at: [0, 0.88, zc - 2], segs: 12, ...Q });
        b.cyl(0.3, 1.5, MAR, { at: [0, 0.14, zc - 2], segs: 8, ...Q });
      }
      b.light([0, 0, (court ? ZF : ZN) + 1.5], 3.4, 0xffc890);
      // stairs to the gallery, outside on the north
      b.box(2, 6.2, 5.4, WALL, { at: [-WV - 1, 0, ZN - 2.7], ...Q });
      pitch(b, 'x', -WV - 2.25, 6.1, -WV, 6.9, ZN - 5.5, ZN + 0.1, TILE, 1);
      pane(b, 0.9, 1.9, tint(P.oak, -0.1), [-WV - 1, 0, ZN + 0.02]);
    });
    // ---- the baptistery, eight-sided, with a hall before it, joined to the church by a short passage
    const bx = -18, bz = 6, r = 3.9, h = 5.2, R8 = r / Math.cos(Math.PI / 8), side = 2 * r * Math.tan(Math.PI / 8);
    b.lathe([[R8, 0], [R8, h], [R8 - 0.6, h]], WALL, { at: [bx, 0, bz], segs: 8, start: Math.PI / 8, ...Q });
    b.lathe([[R8 + 0.05, 2.1], [R8 + 0.06, 2.1], [R8 + 0.06, 2.42], [R8 + 0.05, 2.42]], BRICK, { at: [bx, 0, bz], segs: 8, start: Math.PI / 8, ...Q });
    b.lathe([[R8 + 0.45, h - 0.12], [R8 + 0.45, h + 0.08], [0, h + 2.6]], TILE, { at: [bx, 0, bz], segs: 8, start: Math.PI / 8, ...Q });
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; if (i !== 0) pane(b, side * 0.36, 1.7, P.windowDark, [bx + Math.sin(a) * (r + 0.03), 2.8, bz + Math.cos(a) * (r + 0.03)], a); }
    cross(b, 0.9, P.bronze, [bx, h + 2.6, bz]);
    b.box(5, 3.9, 8.6, WALL, { at: [bx + 0.6, 0, bz + 8], ...Q });
    b.box(5.06, 0.3, 8.66, BRICK, { at: [bx + 0.6, 2.1, bz + 8], ...Q });
    b.tileRoof(5, 8.6, 1.25, TILE, { at: [bx + 0.6, 3.9, bz + 8], ridge: 'z', detail: 'low', wall: WALL, ...Q });
    pane(b, 1.5, 2.8, tint(P.oak, -0.1), [bx + 0.6, 0, bz + 12.33]);
    for (const z of [bz + 6, bz + 10]) pane(b, 0.9, 1.4, P.windowDark, [bx - 1.93, 2.1 + 0.4, z], -SOUTH);
    b.box(CX - WV - bx - 2, 2.9, 2.2, WALL, { at: [(CX - WV + bx + 2) / 2, 0, bz + 6], ...Q });
    b.gable(CX - WV - bx - 2, 2.2, 0.7, TILE, { at: [(CX - WV + bx + 2) / 2, 2.9, bz + 6], ridge: 'x', overhang: 0.15, ...Q });
    // ---- what stops a walker
    b.collider(WV * 2, ZN - ZT, { at: [CX, 0, (ZN + ZT) / 2] }).collider(WT * 2, ZT - ZA + 7, { at: [CX, 0, (ZT + ZA - 7) / 2] }).collider(8, 17, { at: [bx, 0, bz + 4] });
    if (court) { for (const s of [1, -1]) b.collider(0.8, ZF - ZN, { at: [CX + s * (WV - 0.35), 0, (ZF + ZN) / 2] }).collider(6.5, 0.8, { at: [CX + s * 11.2, 0, ZF - 0.35] }); }
  },
};
