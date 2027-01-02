import * as THREE from 'three';
import { P, tint, type BuildingDef } from '@ah/kit';
import { Q, arch, bx, flat, polar, radial, seats, solid, stageWall, type Pt } from './shared';

/*
 * True size: seats 63 m across, floor 17.2 m, 13 rows below the aisle and 13 above. The half-circle is
 * centred on [0, Z0]; the stage lies at +Z of it. Opened, the roof is off, a quarter of the seats at
 * +X is left out to show the vaults that carry them, and the walls on that side stand low.
 */
const Z0 = 2.8, R0 = 8.6, RD = 0.7, RH = 0.42, N = 13, AISLE = 1.9;
const RI = R0 + 2 * N * RD + AISLE, H = (2 * N + 2) * RH, RO = 31.4, TOP = 15.2, RISE = 7.8;
const GONE = 6, RA = R0 + GONE * RD, HA = GONE * RH;
const PF = Z0 + 2.6, ZW = PF + 7, ZF = ZW + 4.6;
/** The dark of an opening: not a window colour, so that it stays dark at night. */
const SHADE = 0x4d4236;
const Q4 = Math.PI / 4;

export const odeion: BuildingDef = {
  id: 'odeion',
  name: 'The covered hall for music',
  style: 'Roman imperial',
  date: 'about AD 95',
  summary:
    'A small theatre under a roof, for music, recitals and speeches in any weather. Only the lowest rows are cut in the rock; the rest stand on sloping vaults of rubble and mortar, with a vaulted passage behind them, so that a hall of this shape could be put up almost anywhere. ' +
    'It held about 3,000 people. The writer Philostratus, in the third century, speaks of the roofed theatre that Herodes Atticus made for the Corinthians. Whether the hall already had a roof before him is not known, and no trace of inner posts was found: the form of this roof is a guess.',
  materials: ['bedrock', 'rubble and mortar', 'poros blocks', 'timber roof', 'clay tiles', 'marble'],
  modelledOn:
    'The Odeion of Corinth, dug by the American School in 1927 and 1928 and published by Oscar Broneer (Corinth X, 1932). The width of 63 m, the floor of 17 m and the 26 rows follow the plan. The heights, the windows and the roof are assumed. Pausanias, who wrote in the second century, mentions an odeion beside the theatre.',
  influences: ['roman-colony'],
  revisions: [
    { year: 175, note: 'Herodes Atticus, a very rich senator from Marathon, pays for marble. The front to the theatre gets columns with Corinthian capitals, and a paved court with porches joins the two buildings.' },
    { year: 225, note: 'After a fire the hall is made into an arena for beast shows. The lowest seats are cut away, a plain wall about 2 m high rings the floor, and the floor runs on over the old stage. We assume that the great roof burnt and was not put back.' },
  ],
  lookFor: [
    { label: 'Vaults under the seats', note: 'Sloping vaults side by side, like slices of a cake, carry the upper seats. When the building is opened a quarter of the seats is left out to show them.', at: [22.6, 6, -10] },
    { label: 'Low seats of rock', note: 'The first rows were cut from the hill itself, which saved both stone and vaults.', at: [-8, 2.4, -3.4] },
    { label: 'Outer passage', note: 'A vaulted corridor runs round behind the seats. Its arches let in light and let out the crowd.', at: [-22.6, 3.2, -19.6] },
    { label: 'Stage wall', note: 'Behind the low stage stands a wall with three doors. Sound came back from it to the seats.', at: [-6, 6, 12] },
    { label: 'Front', note: 'The front looks towards the great theatre across a court. It was faced in marble about 175.', at: [-14, 8, 17.4] },
  ],
  build(b) {
    const c = P.porosStone, stone = tint(c, 0.04), cut = b.cutaway, y175 = b.since(175), arena = b.since(225), sand = tint(P.sand, 0.02), rough = tint(P.rubble, 0.02);
    // ---- seats, with a quarter left out when opened
    const bowl = { upper: N, rowD: RD, rowH: RH, color: y175 && !arena ? tint(P.marble, -0.03) : stone, wedges: cut ? 3 : 4, arc: cut ? 135 : 180, turn: cut ? 22.5 : 0 };
    // under its closed roof nothing of the inside can be seen, so it is not drawn
    const inside = cut || arena;
    if (arena) seats(b, Z0, { ...bowl, r: RA, y0: HA, rows: N - GONE });
    else if (inside) seats(b, Z0, { ...bowl, r: R0, rows: N });
    const start = Math.PI / 2, full = { start, sweep: Math.PI, segs: 24, ...Q }, part = cut ? { start: start + Q4, sweep: Math.PI - Q4, segs: 18, ...Q } : full;
    const rf = arena ? RA : R0;
    b.lathe([[0, 0.07], [rf, 0.07]], arena ? sand : tint(P.marble, -0.05), { at: [0, 0, Z0], ...full });
    if (!arena) b.lathe([[4.2, 0.09], [6.2, 0.09]], tint(P.marbleGreen, 0.2), { at: [0, 0, Z0], ...full });
    // the last rows run back to the outer wall
    b.lathe([[RI, H], [RO - 0.9, H]], tint(P.paving, 0.02), { at: [0, 0, Z0], ...part });

    b.lathe([[0, 0.03], [RO - 0.5, 0.03]], tint(P.rendzinaSoil, -0.02), { at: [0, 0, Z0], ...full });
    bx(b, -RO + 0.5, RO - 0.5, 0, 0.03, Z0, ZF - 0.2, tint(P.rendzinaSoil, -0.02));

    // ---- the outer wall with its two rows of openings
    const wt = arena ? TOP - 1.2 : TOP;
    b.lathe([[RO - 0.9, H], [RO - 0.9, wt], [RO, wt], [RO, 0]], c, { at: [0, 0, Z0], ...part });
    b.lathe([[RO, 6.1], [RO + 0.18, 6.15], [RO + 0.18, 6.5], [RO, 6.55]], stone, { at: [0, 0, Z0], ...part });
    b.lathe([[RO, wt - 0.5], [RO + 0.25, wt - 0.3], [RO + 0.25, wt], [RO - 0.9, wt]], stone, { at: [0, 0, Z0], ...part });
    const bays = 16;
    for (let i = 0; i <= bays; i++) {
      const a = start + (i / bays) * Math.PI;
      if (cut && a < start + Q4 - 0.01) continue;
      b.box(0.9, wt - 0.4, 0.45, stone, { at: polar(RO + 0.1, a, 0, Z0), rotY: a, ...Q });
      if (i === bays) continue;
      const m = a + Math.PI / bays / 2;
      b.panel(3, 4.7, tint(stone, 0.02), { at: polar(RO - 0.12, m, 0, Z0), facing: m, shape: 'round', depth: 0.22, ...Q });
      b.panel(2.4, 4.3, SHADE, { at: polar(RO - 0.12, m, 0, Z0), facing: m, shape: 'round', depth: 0.27, ...Q });
      b.panel(1.5, 2.2, SHADE, { at: polar(RO - 0.12, m, 9.6, Z0), facing: m, shape: 'round', depth: 0.22, ...Q });
    }
    // ---- the open quarter: rock below, sloping vault walls, the passage behind
    if (cut) {
      const rock = R0 + GONE * RD, yAt = (r: number) => (r - R0) / RD * RH, r2 = RI - 2.4;
      if (!arena) b.lathe(Array.from({ length: GONE * 2 + 1 }, (_, i): Pt => [R0 + Math.floor(i / 2) * RD, Math.ceil(i / 2) * RH]), P.citadelStone, { at: [0, 0, Z0], start, sweep: Q4, segs: 5, ...Q });
      b.lathe([[rock, 0], [rock, HA], [rock + 0.8, HA], [rock + 0.8, 0]], P.citadelStone, { at: [0, 0, Z0], start, sweep: Q4, segs: 5, ...Q });
      for (let i = 0; i < 4; i++) {
        const a = start + 0.02 + (i / 4) * Q4;
        radial(b, a, Z0, [[rock + 0.8, 0], [r2, 0], [r2, yAt(r2) - 1.4], [rock + 0.8, yAt(rock) - 0.3]], 0.9, rough, [arch(20.6, 0.01, 2.2, 3.4)]);
        radial(b, a, Z0, [[r2 + 2.7, 0], [RO, 0], [RO, 4.4], [r2 + 2.7, 4.4]], 0.9, rough);
      }
      // the vaults themselves, sloping with the seats, over two of the bays
      for (const i of [1, 2]) {
        const a = start + 0.02 + ((i + 0.5) / 4) * Q4, q0 = rock + 4, tri: number[] = [], n = 7;
        const ring = (q: number): number[][] => {
          const w = 2 * Math.tan(Q4 / 8) * q - 0.8, top = yAt(q) - 1.2;
          return Array.from({ length: n + 1 }, (_, j) => [-Math.cos((j / n) * Math.PI) * (w / 2), top - w / 2 + (Math.sin((j / n) * Math.PI) * w) / 2, q]);
        };
        const u = ring(q0), v = ring(r2);
        for (let j = 0; j < n; j++) tri.push(...u[j], ...u[j + 1], ...v[j + 1], ...u[j], ...v[j + 1], ...v[j]);
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(tri), 3));
        g.computeVertexNormals();
        b.add(g, tint(P.rubble, 0.08), { at: [0, 0, Z0], rotY: a, ...Q });
        // the mouth of the vault, turned in brick
        const w = 2 * Math.tan(Q4 / 8) * r2 - 0.8, y = yAt(r2) - 1.2 - w / 2;
        b.group({ at: polar(r2 - 0.2, a, 0, Z0), rotY: a }, () => b.extrude([...arch(0, y, w, w / 2), ...arch(0, y, w + 0.8, w / 2 + 0.4).reverse()], 0.45, P.brickRed, Q));
      }
      b.lathe([[r2 + 2.7, 0], [r2 + 2.7, 0.06], [r2, 0.06]], tint(P.paving, -0.04), { at: [0, 0, Z0], start, sweep: Q4, segs: 5, ...Q });
      b.lathe([[RO, 0], [RO, 1.1], [RO - 0.9, 1.1], [RO - 0.9, 0]], tint(c, -0.05), { at: [0, 0, Z0], start, sweep: Q4, segs: 6, ...Q });
    }

    // ---- the straight part: side walls, blocks beside the stage, stage wall, front
    b.sym((k) => {
      const low = cut && k > 0;
      bx(b, k * RO, k * (RO - 0.9), 0, low ? 1.1 : wt, Z0, ZF, c);
      if (!low) for (const z of [Z0 + 3.4, Z0 + 10.4]) { flat(b, k * RO, 0, z, 2.4, 4.3, k > 0 ? '+x' : '-x', SHADE, 0.06, { shape: 'round' }); flat(b, k * RO, 9.6, z, 1.5, 2.2, k > 0 ? '+x' : '-x', SHADE, 0.06, { shape: 'round' }); }
      // stairs rooms at each side of the stage, with a passage to the floor
      bx(b, k * 14, k * 14.9, 0, low ? 1.1 : 6.4, PF, ZW, c);
      if (!low) { bx(b, k * 14, k * (RO - 0.9), 6.1, 6.4, PF, ZW, tint(P.paving, -0.03)); bx(b, k * 14, k * (RO - 0.9), 0, 6.4, PF, PF + 0.7, stone); }
      else bx(b, k * 14, k * (RO - 0.9), 0, 1.1, PF, PF + 0.7, stone);
      bx(b, k * rf, k * (RO - 0.9), 0, 0.07, Z0, PF, tint(P.paving, -0.02));
      bx(b, k * 14.9, k * (RO - 0.9), 0, 0.07, PF + 0.7, ZF - 0.9, tint(P.paving, -0.02));
      if (arena) bx(b, k * (RA - 0.02), k * (RA + 0.6), 0, HA + 0.3, Z0, PF + 1, P.stucco);
    });
    if (!arena) bx(b, -14, 14, 0, 0.07, Z0, PF, tint(P.marble, -0.05));
    const front = y175 ? tint(P.marble, -0.03) : P.stucco;
    if (arena) bx(b, -13.4, 13.4, 0, 0.07, Z0, ZW, sand);
    else {
      bx(b, -13.4, 13.4, 0, 1.2, PF, ZW, stone);
      bx(b, -13.4, 13.4, 1.2, 1.28, PF + 0.3, ZW, tint(P.oak, 0.05));
      for (let i = 0; i < 9; i++) flat(b, -10.4 + i * 2.6, 0.2, PF, 1.4, 0.8, '-z', y175 ? tint(P.marbleRed, 0.05) : tint(P.frescoRed, 0.05), 0.04, { shape: i % 2 ? 'round' : 'rect' });
    }
    if (inside) stageWall(b, { zf: ZW, y0: arena ? 0.2 : 1.28, half: 14, storeys: 2, h: 5, xs: arena ? [] : [1.7, 4.6, 6.4, 9.2, 11, 13.2], wall: arena ? tint(c, 0.02) : tint(front, -0.04), column: y175 ? P.marble : stone, doors: [[0, 2], [7.8, 1.6]], cut, panels: [tint(P.frescoOchre, 0.08), P.frescoRed] });
    for (const x of [-8, 8]) bx(b, x - 0.35, x + 0.35, 0, cut && x > 0 ? 1.1 : 6, ZW + 1.2, ZF - 0.9, tint(c, -0.03));
    bx(b, -14, 14, 0, 0.07, ZW + 1.2, ZF - 0.9, tint(P.paving, -0.02));

    // the front wall, its doors and columns
    const x1 = cut ? 0 : RO;
    bx(b, -RO + 0.9, cut ? 0 : RO - 0.9, 0, wt, ZF - 0.9, ZF, front);
    if (cut) bx(b, 0, RO - 0.9, 0, 1.1, ZF - 0.9, ZF, tint(front, -0.04));
    bx(b, -RO, x1, wt - 0.6, wt, ZF, ZF + 0.3, stone);
    bx(b, -RO, x1, 7.4, 7.8, ZF, ZF + 0.2, stone);
    for (const x of [-12.4, -6.2, 0, 6.2, 12.4]) if (!cut || x < 0) {
      const w = x ? 2 : 2.8;
      flat(b, x, 0, ZF, w + 0.8, 4.6, '+z', stone, 0.08, { shape: 'round' });
      flat(b, x, 0, ZF, w, 4.2, '+z', P.oak, 0.12, { shape: 'round' });
    }
    for (const x of [-26, -21, -16, -9.3, -3.1, 3.1, 9.3, 16, 21, 26]) if (!cut || x < 0) {
      flat(b, x, 9.4, ZF, 1.6, 2.6, '+z', SHADE, 0.06, { shape: 'round' });
      if (y175) { bx(b, x - 0.55, x + 0.55, 0, 0.8, ZF, ZF + 1.1, stone); b.orderColumn(0.33, 6, P.marble, { at: [x, 0.8, ZF + 0.55], order: 'corinthian', detail: 'low', ...Q }); bx(b, x - 0.55, x + 0.55, 6.8, 7.7, ZF, ZF + 1.1, P.marble); }
    }
    if (y175) {
      // the court towards the theatre
      const Z1 = 28.6;
      bx(b, -22, 22, 0, 0.1, ZF, Z1, tint(P.paving, 0.05));
      b.sym((k) => {
        for (let i = 0; i < 4; i++) b.orderColumn(0.24, 4, P.marble, { at: [k * 18, 0.1, ZF + 2.4 + i * 2.8], order: 'ionic', detail: 'low', ...Q });
        bx(b, k * 17.7, k * 18.3, 4.1, 4.6, ZF + 1.2, Z1, P.marble);
        bx(b, k * 21.5, k * 22, 0.1, 4.9, ZF + 1.2, Z1, P.stucco);
        b.shed(4.6, Z1 - ZF - 1.2, 1, P.romanTile, { at: [k * 19.95, 4.6, (Z1 + ZF + 1.2) / 2], high: k > 0 ? '+x' : '-x', ...Q });
        solid(b, k * 21.5, k * 22, ZF + 1.2, Z1);
      });
    }
    // ---- the roof: a half-cone over the seats, running on as a gable over the stage
    if (!cut && !arena) {
      const tile = P.romanTile, e = RO + 0.5, y0 = TOP + 0.02;
      b.lathe([[0, y0 + RISE], [e, y0]], tile, { at: [0, 0, Z0], ...full });
      for (let i = 0; i <= 32; i++) { const a = start + (i / 32) * Math.PI; b.beam(polar(i % 2 ? 9 : 1.5, a, y0 + RISE * (1 - (i % 2 ? 9 : 1.5) / e) + 0.05, Z0), polar(e, a, y0 + 0.06, Z0), 0.22, 0.2, tint(tile, 0.04), Q); }
      b.tileRoof(e * 2, ZF - Z0 + 0.3, RISE, tile, { at: [0, TOP, (Z0 + ZF + 0.3) / 2], ridge: 'z', overhang: 0, wall: front, rows: 30, ...Q });
      b.sym((k) => b.beam([k * e, TOP + 0.1, ZF + 0.35], [0, TOP + RISE + 0.1, ZF + 0.35], 0.4, 0.6, stone, Q));
    }
    if (arena) {
      const HW = HA + 0.3;
      b.lathe([[RA, 0], [RA, HW], [RA + 0.4, HW], [RA + 0.4, HA]], P.stucco, { at: [0, 0, Z0], ...full });
      for (const a of [Math.PI - 0.8, Math.PI + 0.8]) b.panel(1.2, 1.7, tint(P.oak, -0.1), { at: polar(RA - 0.02, a, 0, Z0), facing: a + Math.PI, depth: 0.12, ...Q });
      // beasts' pens beside the old stage
      b.sym((k) => { bx(b, k * 13.4, k * 14, 0, cut && k > 0 ? 1.1 : 2.8, PF + 1, ZW, P.stucco); flat(b, k * 13.4, 0.07, PF + 3.6, 1.5, 1.7, k > 0 ? '-x' : '+x', P.iron, 0.06); });
    }
    solid(b, -RO, RO, PF, ZF);
  },
};
