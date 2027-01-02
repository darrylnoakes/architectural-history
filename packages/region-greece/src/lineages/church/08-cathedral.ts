import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { FL, Q, SOUTH, altar, arch, bell, cross, doorWall, lamp, pane, paving, pitch, rect, shaft, wallX, wallZ, type Pt } from './shared';

/*
 * Two square towers at the west, a gabled front between them, a cross arm with the same gabled front on
 * each side, and an eight-sided dome over the crossing: after the postcard of old Saint Paul's.
 */
const X = 6.4, XA = 7.8, Z0 = -12.4, Z1 = 14.6, ZC = -3.6, AW = 3.6, T = 0.7, HA = 6.4, HN = 9.6, RISE = 1.7, NV = 3, TW = 3.7, TX = 6.35, TZ = 12.6;
const WALL = P.intonacoCream, LINE = tint(WALL, -0.07), TRIM = mix(P.marble, WALL, 0.35);

export const cathedral: BuildingDef = {
  id: 'cathedral',
  name: 'Cathedral of the new kingdom',
  style: 'Greek church in the round-arched manner of Munich',
  date: 'about 1870',
  summary:
    'After the earthquake of 1858 the town moved to the shore, and its bishop had a cathedral built there. A dome stands over the crossing as in the old churches. The two square towers, the gables and the round-arched windows in threes come from the new architecture taught in Munich and Athens. ' +
    'After independence bells and domes could stand high over a Greek town again, and this church shows both.',
  materials: ['stone and brick', 'lime render', 'marble doorway', 'clay tiles', 'timber'],
  modelledOn:
    'The first church of Saint Paul in new Corinth, built under the bishop Amfilochios Gardellis (1854 to 1875) and lost in 1928. The outside follows an old postcard, at a reduced size. Argos built its cathedral of Saint Peter from 1859 to 1865, 35 by 15 metres. The year here is approximate and the inside is restored on the usual plan.',
  influences: ['munich-athens', 'constantinople-dome'],
  revisions: [
    { year: 1890, note: 'The roofs are laid again with flat machine-made tiles of the Marseilles kind. Their use here, and the year, are assumed.' },
  ],
  lookFor: [
    { label: 'Two towers', note: 'Square towers at the west end. Each belfry has a tall arch over two narrow ones on every side.', at: [-6.4, 13.4, 14.5] },
    { label: 'Dome on eight sides', note: 'A wide drum with paired windows and a low tiled dome.', at: [0, 13.6, -3.6] },
    { label: 'Windows in threes', note: 'Three round-headed windows under one great arch, on the front and on both arms.', at: [-7.8, 4.6, -3.6] },
    { label: 'Marble doorway', note: 'A classical frame such as a town mason of the 1870s could order from a pattern.', at: [0, 3.6, 14.8] },
    { label: 'Three aisles', note: 'Two rows of columns part the middle hall from the aisles. A tall screen of pictures, shown as fields of colour, hides the altar.', at: [3, 2.4, 4.5] },
  ],
  build(b) {
    const cut = b.cutaway, tile = b.since(1890) ? P.marseillesTile : P.coppi, step = b.since(1890) ? 0.7 : 0.46;
    b.box(XA * 2 + 0.8, 0.12, Z1 - Z0 + 1, tint(P.porosStone, -0.04), { at: [0, 0, (Z0 + Z1) / 2], ...Q });
    b.box(X * 2 - 0.2, FL, Z1 - Z0 - 0.2, P.porosStone, { at: [0, 0, (Z0 + Z1) / 2], ...Q });
    for (let i = 0; i < 3; i++) b.box(5.6 - i * 0.6, 0.1 * (i + 1), 0.4, P.marble, { at: [0, 0, Z1 + 1.1 - i * 0.36], ...Q });
    // flat courses drawn in the render
    const lines = (w: number, at: [number, number, number], f: number, ys: number[]) => b.group({ at, rotY: f }, () => { for (const y of ys) b.box(w, 0.05, 0.04, LINE, { at: [0, y, 0], ...Q }); });
    // the gabled front with three windows under one arch: on the west and on both arms
    const front = (w: number, h: number, at: [number, number, number], f: number, door: boolean) => b.group({ at, rotY: f }, () => {
      const y = door ? 4.7 : 2.6, wh = door ? 2.5 : 3.3, big = arch(0, 0, w - 1.6, h - 0.6 + 0.9, (w - 1.6) / 2, 7);
      b.extrude([[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + RISE], [-w / 2, h]], T, WALL, { at: [0, 0, -T / 2], ...Q });
      // the raised arch
      const inn = arch(0, 0, w - 2.2, h - 0.6 + 0.6, (w - 2.2) / 2, 7);
      b.extrude([...big, ...[...inn].reverse()], 0.14, tint(WALL, 0.03), { at: [0, 0, 0.05], ...Q });
      for (const x of [-1.15, 0, 1.15]) {
        const hh = wh + (x ? 0 : 0.35);
        pane(b, 0.95, hh + 0.14, TRIM, [x, y - 0.08, 0.02]);
        pane(b, 0.7, hh, P.windowDark, [x, y, 0.04]);
      }
      b.cyl(0.42, 0.06, P.windowDark, { at: [0, h - 0.1, 0.02], rot: [Math.PI / 2, 0, 0], segs: 10, ...Q });
      for (const s of [1, -1]) {
        b.box(0.55, h + 0.1, 0.16, tint(WALL, 0.03), { at: [s * (w / 2 - 0.28), 0, 0.06], ...Q });
        b.beam([s * (w / 2 + 0.25), h, 0.06], [0, h + RISE + 0.12, 0.06], 0.3, 0.24, TRIM, Q);
      }
      for (const yy of [1, 2]) for (const s of [1, -1]) b.box(w / 2 - (door ? 1.5 : 0.6), 0.05, 0.03, LINE, { at: [s * (w / 4 + (door ? 0.6 : 0.2)), yy, 0.01], ...Q });
      cross(b, 0.8, P.iron, [0, h + RISE + 0.15, 0]);
    });
    front(AW * 2, 8, [0, 0, Z1], 0, true);
    front(AW * 2, 7.6, [-XA, 0, ZC], -SOUTH, false);
    if (!cut) front(AW * 2, 7.6, [XA, 0, ZC], SOUTH, false);
    else { wallZ(b, rect(ZC - AW, ZC + AW, 0, 1), XA - T / 2, T, WALL); }
    // ---- side walls
    const wz = [Z0 + 2.2, ZC + AW + 1.9, ZC + AW + 4.9];
    for (const s of [1, -1]) {
      const open = cut && s > 0, x = s * (X - T / 2), h = open ? 1 : HA;
      for (const [p, q] of [[Z0, ZC - AW], [ZC + AW, TZ - TW / 2]] as const) {
        const w = wz.filter((z) => z > p && z < q);
        wallZ(b, rect(p, q, 0, h), x, T, WALL);
        if (open) continue;
        for (const z of w) { pane(b, 1.35, 2.75, TRIM, [s * (X + 0.02), 2, z], s * SOUTH); pane(b, 1, 2.5, P.windowDark, [s * (X + 0.04), 2.1, z], s * SOUTH); }
        lines(q - p, [s * X, 0, (p + q) / 2], s * SOUTH, [1, 1.8, 5.4]);
        b.box(0.36, 0.3, q - p, TRIM, { at: [s * (X + 0.05), HA - 0.1, (p + q) / 2], ...Q });
        b.box(0.26, 0.62, q - p, WALL, { at: [s * (X - 0.05), HA + 0.2, (p + q) / 2], ...Q });
      }
      for (const z of [ZC - AW + T / 2, ZC + AW - T / 2]) wallX(b, s > 0 ? rect(X - T, XA - 0.05, 0, open ? 1 : 7.6) : rect(-XA + 0.05, -X + T, 0, 7.6), z, T, WALL);
    }
    // ---- east end with the apse
    wallX(b, [...doorWall(-X, cut ? NV + 0.6 : X, HA, [arch(0, FL, 4.4, 5.6)])], Z0 + T / 2, T, WALL);
    if (cut) wallX(b, rect(NV + 0.6, X, 0, 1), Z0 + T / 2, T, WALL);
    wallX(b, [[-NV - 0.4, HA], [NV + 0.4, HA], [NV + 0.4, HN - 1.45], [0, HN + 0.6], [-NV - 0.4, HN - 1.45]], Z0 + T / 2, T, WALL);
    const half = { start: SOUTH, sweep: Math.PI, segs: 8, ...Q };
    b.lathe([[2.2, FL], [2.2, 5.8], [2.8, 5.8], [2.8, 0]], WALL, { at: [0, 0, Z0], ...half });
    b.lathe([[3.05, 5.7], [3.05, 5.85], [1.4, 6.9], [0, 7.2]], tile, { at: [0, 0, Z0], ...half });
    for (const a of [-0.8, 0.8]) pane(b, 0.75, 2.2, P.windowDark, [Math.sin(a) * 2.8, 2.6, Z0 - Math.cos(a) * 2.8], Math.PI - a);
    // ---- the towers
    for (const s of [1, -1]) b.group({ at: [s * TX, 0, TZ + 0.4] }, () => {
      const h1 = 9.4, h2 = 5.6, w2 = TW - 0.35;
      b.box(TW, h1, TW, WALL, { at: [0, 0, 0], ...Q });
      b.box(TW + 0.35, 0.3, TW + 0.35, TRIM, { at: [0, h1, 0], ...Q });
      b.box(w2, h2, w2, WALL, { at: [0, h1 + 0.3, 0], ...Q });
      b.box(TW + 0.3, 0.35, TW + 0.3, TRIM, { at: [0, h1 + h2 + 0.3, 0], ...Q });
      b.box(TW, 0.6, TW, WALL, { at: [0, h1 + h2 + 0.65, 0], ...Q });
      for (const f of [0, SOUTH, -SOUTH, Math.PI]) b.group({ rotY: f }, () => {
        const outer = f === 0 || f === s * SOUTH;
        if (outer) {
          pane(b, 0.95, 2.6, TRIM, [0, 2.2, TW / 2 + 0.02]); pane(b, 0.65, 2.35, P.windowDark, [0, 2.3, TW / 2 + 0.04]);
          b.cyl(0.42, 0.05, P.windowDark, { at: [0, 7, TW / 2], rot: [SOUTH, 0, 0], segs: 10, ...Q });
          for (const y of [1, 2, 5.6, 8.3]) b.box(TW, 0.05, 0.04, LINE, { at: [0, y, TW / 2], ...Q });
        }
        // belfry: one great arch, two narrow openings in it
        pane(b, 2.5, 4.4, tint(WALL, 0.04), [0, h1 + 0.55, w2 / 2 + 0.03]);
        for (const x of [-0.55, 0.55]) pane(b, 0.75, 3.4, DARKB, [x, h1 + 0.7, w2 / 2 + 0.05]);
        shaft(b, 0.09, 2.95, P.marble, [0, h1 + 0.7, w2 / 2 + 0.1]);
      });
    });
    bell(b, 0.42, [-TX, 11.7, TZ + 0.4 + TW / 2 - 0.02]);
    // ---- doorway
    b.box(2.9, 3.5, 0.16, P.marble, { at: [0, FL, Z1 + 0.04], ...Q });
    pane(b, 1.9, 2.9, tint(P.oak, -0.1), [0, FL, Z1 + 0.14], 0, 0);
    b.pediment(3.3, 0.7, P.marble, { at: [0, FL + 3.5, Z1 + 0.12], ...Q });
    // ---- nave walls on columns, and the four arches under the dome
    const S = 3.9, cz = [ZC + AW, 2.1, 4.2, 6.3, 8.4, 10.5], E = [Z0 + T, ZC - AW];
    for (const s of [1, -1]) {
      const x = s * NV, line: Pt[] = [[ZC + AW - 0.3, S], ...cz.slice(1).flatMap((z, i) => arch((z + cz[i]) / 2, S, 1.6, 0.8, 0.8, 3)), [Z1 - T, S]], top = cut && s > 0 ? S + 1.3 : HN - 1.4;
      wallZ(b, [...line, [Z1 - T, top], [ZC + AW - 0.3, top]], x, 0.5, WALL);
      wallZ(b, [[E[0], FL], ...arch((E[0] + E[1]) / 2, FL, 2.6, 4.4), [E[1] + 0.3, FL], [E[1] + 0.3, top], [E[0], top]], x, 0.5, WALL);
      cz.slice(1).forEach((z) => shaft(b, 0.24, S - FL, P.marble, [x, FL, z], 8));
    }
    for (const x of [NV, -NV]) for (const z of [ZC + AW, ZC - AW]) b.box(0.9, HN - 2.1, 0.9, WALL, { at: [x, FL, z], ...Q });
    const ah = HN - FL, ar = arch(0, FL + 3.5, NV * 2 - 1, ah - 4.2, NV - 0.5, 6);
    for (const z of [ZC + AW, ZC - AW]) wallX(b, [[-NV, FL + 3.5], ...ar, [NV, FL + 3.5], [NV, HN - 1.4], [1, HN - 0.1], [-1, HN - 0.1], [-NV, HN - 1.4]], z, 0.8, WALL);
    for (const s of [1, -1]) wallZ(b, [[ZC - AW, FL + 3.5], ...arch(ZC, FL + 3.5, AW * 2 - 1, ah - 4.2, AW - 0.5, 6), [ZC + AW, FL + 3.5], [ZC + AW, HN], [ZC - AW, HN]], s * NV, 0.8, WALL);
    // ---- roofs
    const ne = NV + 0.55, ny = HN - 1.5;
    for (const s of [1, -1]) {
      if (!(cut && s > 0)) {
        for (const [p, q] of [[Z0 - 0.1, ZC - AW], [ZC + AW, Z1 - 0.6]] as const) { pitch(b, 'x', s * ne, ny, 0, HN + 0.7, p, q, tile, step); pitch(b, 'x', s * (X - 0.1), HA + 0.05, s * NV, ny - 0.1, p, q - (p > 0 ? 0 : 0), tile, step); }
        for (const k of [1, -1]) pitch(b, 'z', ZC + k * (AW + 0.15), 7.6, ZC, 7.6 + RISE - 0.1, s > 0 ? NV : -XA + 0.3, s > 0 ? XA - 0.3 : -NV, tile, step);
      }
    }
    b.box(NV * 2 + 1, 0.9, AW * 2 + 1, WALL, { at: [0, HN - 0.3, ZC], ...Q });
    // ---- drum and dome
    const R = 3.35, y = HN + 0.6, dh = 2.5, R8 = R / Math.cos(Math.PI / 8), oct = { at: [0, y, ZC] as [number, number, number], segs: 8, start: Math.PI / 8, ...Q };
    b.lathe([[R8, 0], [R8, dh]], WALL, oct);
    b.lathe([[R8, dh - 0.25], [R8 + 0.3, dh - 0.1], [R8 + 0.3, dh + 0.1], [R8 * 0.9, dh + 0.55], [R8 * 0.68, dh + 1.35], [R8 * 0.36, dh + 1.9], [0, dh + 2.1]], tile, { ...oct, segs: 16, start: Math.PI / 16 });
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; b.group({ at: [0, y, ZC], rotY: a }, () => { for (const x of [-0.42, 0.42]) { pane(b, 0.72, 1.55, TRIM, [x, 0.45, R + 0.02]); pane(b, 0.5, 1.38, P.windowDark, [x, 0.52, R + 0.04]); } }); }
    cross(b, 1.2, P.iron, [0, y + dh + 2.1, ZC]);
    if (cut) {
      paving(b, -NV + 0.6, NV - 0.6, ZC + AW + 0.6, Z1 - 1, FL + 0.02, 1.1, P.marble, mix(P.marble, P.slate, 0.55));
      const zs = ZC - AW + 1.1;
      b.box(NV * 2 - 1.1, 3.6, 0.2, P.marble, { at: [0, FL, zs], ...Q });
      for (const px of [-1.75, -0.95, 0.95, 1.75]) { pane(b, 0.66, 1.7, P.gold, [px, FL + 1.1, zs + 0.115]); pane(b, 0.36, 1.2, Math.abs(px) > 1 ? P.frescoRed : P.egyptianBlue, [px, FL + 1.1, zs + 0.13]); }
      pane(b, 0.95, 2.3, tint(P.oak, -0.05), [0, FL, zs + 0.115]);
      altar(b, 0, Z0 + 1.6, 1.4, FL);
      b.loose(() => { for (let i = 0; i < 4; i++) for (const s of [1, -1]) b.box(1.7, 0.5, 0.4, P.oak, { at: [s * 1.35, FL, 3.2 + i * 1.7], ...Q }); });
      for (const z of [2, 7]) lamp(b, [0, 4.4, z], 3.6);
      for (const z of [2.2, 5.2, 8.2, 11.2]) { b.box(NV * 2, 0.2, 0.18, P.oak, { at: [0, HN - 1.5, z], ...Q }); b.beam([NV, HN - 1.4, z], [0, HN + 0.62, z], 0.14, 0.16, P.oak, Q); }
    }
    b.light([0, 0, Z1 + 1.8], 3, 0xffd9a0);
    b.collider(XA * 2, Z1 - Z0 + 3, { at: [0, 0, (Z0 + Z1 - 3) / 2] });
  },
};
const DARKB = 0x2c2a2a;
