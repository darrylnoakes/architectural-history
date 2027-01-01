import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { Flat, Sheet, arched, hole, oilLamp, op, pane, paving, rect, slab, strokes, tiles, wall, type Op, type V3 } from './shared';

export const basilicaHall: BuildingDef = {
  id: 'basilica-hall',
  name: 'Basilica and council hall',
  style: 'Roman, civic basilica',
  date: 'about 215',
  summary:
    'In the Roman town of Diospolis, which its own people still called Lod or Lydda, a council of local landowners governs in the emperor’s name: it collects his taxes, pays for the baths and hears the lesser cases. This hall serves it as court, exchange and meeting room. ' +
    'Texts: under Septimius Severus, in 199 or 200, Lydda became a city with a new name and struck its own coins. Rabbis who taught in the town in the same years mention its markets and its courts. ' +
    'Digs: nothing of Lydda’s public buildings is known for certain, and it is not known that it had a basilica. This one is supposed from towns of the same rank. In the open view the roof is taken off the nave and one aisle.',
  materials: ['limestone blocks', 'marble and limestone columns', 'plaster', 'timber trusses', 'fired clay tiles', 'mosaic and stone floors'],
  modelledOn:
    'Civic basilicas of the same years at Ashkelon and Samaria. Both were far larger: this hall is a small provincial version, about a third of the length of Ashkelon’s (about 115 m) and half of Samaria’s (about 68 m). The benches of the council in the apse are borrowed from council houses such as that of Ashkelon',
  influences: ['roman-city', 'basilica'],
  revisions: [
    { year: 380, note: 'By about 380 the emperors are Christian and the town has a bishop. The statues are gone from the hall and a cross is painted in the apse. In 415 fourteen bishops met in Diospolis and cleared the monk Pelagius of heresy; in which building is not recorded.' },
  ],
  lookFor: [
    { label: 'Apse with the judge’s seat', note: 'The magistrate sat in the middle on a raised platform, the tribunal, with the councillors on the curved benches beside him.', at: [0, 2.2, -18.6] },
    { label: 'Nave and aisles', note: 'Two rows of eight columns carry the high middle part. A hall of this shape gives shade and light to a crowd, whatever it has come for.', at: [4.2, 4.0, -2.4] },
    { label: 'Windows above the aisles', note: 'The middle rises over the side roofs so that daylight falls into it. Churches took over this shape in the 300s.', at: [4.5, 8.4, 4.6] },
    { label: 'Tiled roof', note: 'Flat tiles with round ones over the joints, on timber trusses. Before Rome, roofs here were flat and made of earth.', at: [-6.8, 6.4, 6] },
    { label: 'Notice board', note: 'Edicts and tax lists were painted on whitened boards or plaster where people passed. The marks here are strokes only.', at: [-6.4, 2.2, 15.1] },
    { label: 'Porch', note: 'Three steps and six columns towards the square. Money changers and letter writers worked in its shade.', at: [0, 4.6, 18.4] },
  ],
  build(b) {
    const cut = b.cutaway, christian = b.since(380);
    const X = 9, Z0 = -17, Z1 = 15, T = 0.8, PL = 0.5;
    const stone = P.melekeLimestone, pl = P.limePlasterLevant, tile = P.romanTile, shade = tint(stone, -0.5), marble = P.marble, red = P.frescoRed, wood = P.cedarBeam;
    const AH = 5.0, NH0 = 6.7, NH = 9.4, RZ = 11.5, nx = 4.2; // tops of the aisle wall, the aisle roof, the nave wall, the ridge
    const blk = { manner: 'block' as const, course: 0.6, stone: 1.5 };
    const win = (s: '+x' | '-x' | '+z' | '-z', p: number, y: number, w = 0.9, h = 1.3): Op => op(s, p, w, h, y, { shape: 'round', color: shade, reveal: 0.25 });

    // ---- the square before it, and the platform
    paving(b, rect(-15.6, 15.6, 18.5, 23.6), 0.02, tint(stone, -0.05), 1.6);
    slab(b, rect(-15.6, 15.6, -23.4, 18.5), 0.02, 0.04, mix(P.mudPlasterLevant, P.nariChalk, 0.5));
    slab(b, rect(-X - 0.35, X + 0.35, Z0 - 0.35, 18.9), 0, PL, stone);
    b.stairs(19.4, PL, 1.05, 3, tint(stone, 0.02), { at: [0, 0, 19.4] });
    b.deck(X * 2 + 0.7, 36.2, PL, { at: [0, 0, 0.8] });

    // ---- walls
    const w0 = PL, h = AH - PL;
    wall(b, rect(-X, X, Z1 - T, Z1), w0, h, stone, { ...blk, stones: 60, only: ['+z'], solid: false, ops: [hole('+z', 0, 2.4, 3.6), hole('+z', 6.4, 1.4, 2.6)] });
    for (const [x0, x1] of [[-X, -1.2], [1.2, 5.7], [7.1, X]]) b.collider(x1 - x0, T, { at: [(x0 + x1) / 2, 0, Z1 - T / 2] });
    for (const s of ['-x', '+x'] as const) {
      const r = s === '-x' ? rect(-X, -X + T, Z0, Z1 - T) : rect(X - T, X, Z0, Z1 - T);
      wall(b, r, w0, h, stone, { ...blk, stones: 64, only: [s], ops: [-13, -8, -3, 2, 7, 12].map((p) => win(s, p, 2.7)) });
      b.collider(T, Z1 - T - Z0, { at: [(r.x0 + r.x1) / 2, 0, (Z0 + Z1 - T) / 2] });
    }
    b.sym((s) => { wall(b, s < 0 ? rect(-X + T, -3.6, Z0, Z0 + T) : rect(3.6, X - T, Z0, Z0 + T), w0, h, stone, { ...blk, stones: 16, only: ['-z'], ops: [win('-z', s * 6.2, 2.7)] }); b.collider(5.4, T, { at: [s * 6.3, 0, Z0 + T / 2] }); });
    // the ends of the nave above the aisles
    const gableEnd = (z: number, top: number) => b.extrude([[-nx - 0.35, 0], [nx + 0.35, 0], [nx + 0.35, NH - top], [0, RZ - top - 0.1], [-nx - 0.35, NH - top]], T, pl, { at: [0, top, z], jitter: false });
    const lean = new Sheet();
    for (const z of [Z1 - T, Z0]) for (const s of [-1, 1]) { const o: V3[] = [[s * (nx + 0.3), AH, 0], [s * X, AH, 0], [s * (nx + 0.3), NH0 - 0.1, 0]]; const f = o.map(([x, y]): V3 => [x, y, z + T]), g = o.map(([x, y]): V3 => [x, y, z]); if (s > 0) lean.poly(...f).poly(...g.reverse()); else lean.poly(...f.reverse()).poly(...g); }
    lean.put(b, pl);
    gableEnd(Z1 - T, AH);
    const eb = Z0;
    // back: the arch of the apse
    const S = new Sheet(), ra = 3.2, spr = 4.6, m = 8;
    for (const z of [eb, eb + T]) for (let i = 0; i < m; i++) {
      const a0 = Math.PI * (1 - i / m), a1 = Math.PI * (1 - (i + 1) / m), p: V3[] = [[Math.cos(a0) * ra, spr + Math.sin(a0) * ra, z], [Math.cos(a1) * ra, spr + Math.sin(a1) * ra, z], [Math.cos(a1) * ra, NH, z], [Math.cos(a0) * ra, NH, z]];
      S.poly(...(z > eb ? p : p.reverse()));
      if (z > eb) S.poly([p[0][0], p[0][1], eb], [p[1][0], p[1][1], eb], p[1], p[0]);
    }
    for (const s of [-1, 1]) S.box(s * 3.88, PL, eb + T / 2, 1.36, NH - PL, T);
    S.put(b, pl);
    b.extrude([[-nx - 0.35, 0], [nx + 0.35, 0], [0, RZ - NH - 0.1]], T, pl, { at: [0, NH, eb], jitter: false });
    // the apse: a half drum outside and in, half a dome tiled
    const RA = 3.95, seg = { segs: 12, start: Math.PI / 2, sweep: Math.PI, jitter: false } as const;
    b.lathe([[RA + 0.3, 0], [RA + 0.3, PL], [RA, PL], [RA, 7.0], [RA + 0.2, 7.15], [RA + 0.2, 7.3]], stone, { at: [0, 0, eb], ...seg });
    b.lathe([[ra, PL], [ra, spr]], christian ? pl : tint(red, 0.1), { at: [0, 0, eb], ...seg });
    b.lathe([[ra, spr], [ra * 0.92, spr + 1.2], [ra * 0.7, spr + 2.2], [ra * 0.38, spr + 2.95], [0, spr + ra]], christian ? tint(P.egyptianBlue, 0.12) : pl, { at: [0, 0, eb], ...seg });
    b.lathe([[RA + 0.35, 7.2], [0, 8.9]], tile, { at: [0, 0, eb], ...seg });
    b.collider(RA * 2, RA, { at: [0, 0, eb - RA / 2] });

    // ---- the two rows of eight columns, the wall and windows over them
    for (const s of [-1, 1]) {
      for (let i = 0; i < 8; i++) { const z = -13.6 + i * 3.6; b.column(0.31, 4.6, (i + (s > 0 ? 1 : 0)) % 3 ? stone : marble, { at: [s * nx, PL, z], order: 'corinthian', segs: 8 }); b.collider(0.8, 0.8, { at: [s * nx, 0, z] }); }
      slab(b, rect(s * nx - 0.36, s * nx + 0.36, Z0 + T, Z1 - T), PL + 4.6, 0.6, pl);
      slab(b, rect(s * nx - 0.4, s * nx + 0.4, Z0 + T, Z1 - T), PL + 5.2, 0.1, stone);
      wall(b, rect(s * nx - 0.32, s * nx + 0.32, Z0 + T, Z1 - T), PL + 5.3, NH - PL - 5.3, pl, { ops: Array.from({ length: 7 }, (_, i) => op(s > 0 ? '+x' : '-x', -11.8 + i * 3.6, 1.1, 1.5, 1.35, { shape: 'round', through: true })) });
    }

    // ---- roofs
    const zA = Z0 - 0.35, zB = Z1 + 0.4, ov = 0.5;
    const eave = (s: number, y0: number, y1: number, x0: number, x1: number) => { const A: V3 = [s * x0, y0, zA], B: V3 = [s * x0, y0, zB], C: V3 = [s * x1, y1, zB], D: V3 = [s * x1, y1, zA]; if (s > 0) tiles(b, B, A, D, C, tile, 0.95); else tiles(b, A, B, C, D, tile, 0.95); };
    eave(-1, AH - 0.05, NH0, X + ov, nx + 0.32);
    if (!cut) eave(1, AH - 0.05, NH0, X + ov, nx + 0.32);
    if (!cut) { eave(1, NH - 0.12, RZ + 0.1, nx + 0.32 + ov, 0); eave(-1, NH - 0.12, RZ + 0.1, nx + 0.32 + ov, 0); b.beam([0, RZ + 0.12, zA], [0, RZ + 0.12, zB], 0.34, 0.18, tint(tile, -0.04)); }
    else for (const z of [-13, -5, 3, 11]) {
      b.box(nx * 2, 0.26, 0.22, wood, { at: [0, NH - 0.28, z], jitter: false });
      if (z < 12) b.sym((s) => b.beam([s * (nx + 0.2), NH - 0.05, z], [0, RZ - 0.15, z], 0.2, 0.22, wood));
      b.beam([0, NH - 0.05, z], [0, RZ - 0.25, z], 0.16, 0.16, wood);
    }

    // ---- floor, tribunal, council seats, statues
    paving(b, rect(-nx - 0.4, nx + 0.4, Z0 + T, Z1 - T), PL, mix(marble, stone, 0.4), 1.6);
    b.sym((s) => slab(b, s < 0 ? rect(-X + T, -nx - 0.4, Z0 + T, Z1 - T) : rect(nx + 0.4, X - T, Z0 + T, Z1 - T), PL, 0.06, P.mosaicWhite));
    const f = new Flat();
    for (const s of [-1, 1]) { f.frame(P.mosaicBlack, 0, s * 6.4 - 1.5, s * 6.4 + 1.5, -15.6, 13.6, 0.12); for (let i = 0; i < 13; i++) f.poly(i % 2 ? P.mosaicRed : P.mosaicBlack, 0, [[s * 6.4, -14.6 + i * 2.25 - 0.8], [s * 6.4 + 0.8, -14.6 + i * 2.25], [s * 6.4, -14.6 + i * 2.25 + 0.8], [s * 6.4 - 0.8, -14.6 + i * 2.25]]); }
    f.put(b, [0, PL + 0.075, 0]);
    slab(b, rect(-3.1, 3.1, eb, eb + 2.6), PL, 0.75, marble);
    b.stairs(1.6, 0.75, 0.9, 4, marble, { at: [0, PL, eb + 3.05] });
    b.lathe([[0.02, PL + 0.75], [ra - 0.02, PL + 0.75]], marble, { at: [0, 0, eb], ...seg });
    for (const [r0, y] of [[ra - 0.7, 1.2], [ra - 1.4, 0.98]]) b.lathe([[r0, PL + 0.75], [r0, PL + y], [r0 + 0.7, PL + y]], stone, { at: [0, 0, eb], ...seg });
    b.box(0.9, 0.55, 0.8, marble, { at: [0, PL + 0.75, eb - 1.6], jitter: false });
    b.box(0.9, 1.0, 0.16, marble, { at: [0, PL + 1.3, eb - 1.95], jitter: false });
    b.loose(() => { b.box(1.8, 0.08, 0.7, wood, { at: [0, PL + 1.5, eb + 0.7], jitter: false }); }); b.sym((s) => b.box(0.1, 0.75, 0.6, wood, { at: [s * 0.8, PL + 0.75, eb + 0.7], jitter: false }));
    if (christian) { b.box(0.14, 1.5, 0.05, P.frescoOchre, { at: [0, spr - 1.75, eb - ra + 0.1], jitter: false }); b.box(0.95, 0.14, 0.05, P.frescoOchre, { at: [0, spr - 0.85, eb - ra + 0.1], jitter: false }); }
    const base = (x: number, z: number, y: number, fig: boolean) => {
      b.box(0.95, 1.25, 0.95, marble, { at: [x, y, z], jitter: false }); b.box(1.12, 0.12, 1.12, marble, { at: [x, y + 1.25, z], jitter: false });
      strokes(b, 0.7, 3, 0.24, shade, [x, y + 0.3, z + 0.48]);
      b.collider(1, 1, { at: [x, 0, z] });
      if (fig) b[z > Z1 ? 'lasting' : 'loose'](() => { b.box(0.55, 1.7, 0.45, tint(marble, -0.04), { at: [x, y + 1.37, z], jitter: false }); });
    };
    b.sym((s) => base(s * 2.6, eb + 3.6, PL, !christian));
    b.sym((s) => base(s * 11.6, 21.2, 0.08, !christian));
    // money changers' tables in the aisles
    const tb = new Sheet();
    for (const z of [-8.5, -1.4, 5.8]) { tb.box(-6.6, PL + 0.75, z, 0.8, 0.07, 1.6); tb.box(-6.6, PL, z - 0.65, 0.6, 0.75, 0.1); tb.box(-6.6, PL, z + 0.65, 0.6, 0.75, 0.1); }
    for (const z of [-5, 2.2, 9.4]) { tb.box(7.4, PL + 0.42, z, 0.45, 0.07, 2.4); tb.box(7.4, PL, z - 0.9, 0.4, 0.42, 0.1); tb.box(7.4, PL, z + 0.9, 0.4, 0.42, 0.1); }
    b.loose(() => { tb.put(b, wood); });

    // ---- the porch
    for (const x of [-8.6, -5.2, -1.9, 1.9, 5.2, 8.6]) { b.column(0.33, 4.2, stone, { at: [x, PL, 18.35], order: 'corinthian', segs: 8 }); b.collider(0.8, 0.8, { at: [x, 0, 18.35] }); }
    slab(b, rect(-9.05, 9.05, 18.0, 18.7), PL + 4.2, 0.55, stone);
    slab(b, rect(-9.2, 9.2, 17.9, 18.85), PL + 4.75, 0.14, tint(stone, 0.02));
    tiles(b, [-9.4, 5.3, 19.15], [9.4, 5.3, 19.15], [9.4, 6.5, Z1], [-9.4, 6.5, Z1], tile, 0.95);
    const ends = new Sheet();
    for (const s of [-1, 1]) { const o: V3[] = [[s * 9.0, 5.2, 18.4], [s * 9.0, 5.2, Z1], [s * 9.0, 6.4, Z1]]; ends.poly(...(s > 0 ? o : o.reverse())); }
    ends.put(b, pl);
    // door frames, leaves, the notice board
    b.sym((s) => b.box(0.4, 3.7, 0.24, marble, { at: [s * 1.4, PL, Z1 + 0.05], jitter: false }));
    b.box(3.5, 0.45, 0.34, marble, { at: [0, PL + 3.6, Z1 + 0.08], jitter: false });
    b.sym((s) => b.box(1.15, 3.5, 0.1, wood, { at: [s * 1.35, PL, Z1 - T - 0.55], rotY: Math.PI / 2 + s * 0.2, jitter: false }));
    b.sym((s) => { if (s > 0) b.box(1.7, 0.3, 0.2, stone, { at: [6.4, PL + 2.6, Z1 + 0.06], jitter: false }); });
    b.panel(3.0, 1.8, wood, { at: [-6.4, PL + 0.95, Z1], depth: 0.05 }); b.panel(2.8, 1.6, pl, { at: [-6.4, PL + 1.05, Z1], depth: 0.08 });
    strokes(b, 1.2, 5, 0.28, red, [-7.05, PL + 1.15, Z1 + 0.06]); strokes(b, 1.1, 5, 0.28, shade, [-5.7, PL + 1.15, Z1 + 0.06]);
    const gw = new Sheet();
    gw.on('+z', Z1, arched(0, 7.1, 1.4, 1.9), 0.04).on('+z', Z1, pane(-2.4, 7.2, 0.8, 1.1), 0.04).on('+z', Z1, pane(2.4, 7.2, 0.8, 1.1), 0.04);
    gw.put(b, shade, { glow: false });
    // light() lies on the ground, so on the podium it is set at floor height
    for (const x of [-3.5, 3.5]) { oilLamp(b, [x, 2.4, Z1 + 0.14], 2.8); b.light([x, PL + 0.08, Z1 + 1.2], 2.8, 0xffb868); }
    for (const x of [-1.6, 1.6]) b.light([x, PL + 0.1, eb + 1.6], 3.2, 0xffb868);
    oilLamp(b, [1.6, PL + 1.3, eb + 1.6], 3.2); oilLamp(b, [-1.6, PL + 1.3, eb + 1.6], 3.2);
    // benches and a fountain basin on the square
    slab(b, rect(5.6, 9.2, 22.2, 22.8), 0.06, 0.45, stone); slab(b, rect(-9.2, -5.6, 22.2, 22.8), 0.06, 0.45, stone);
  },
};
