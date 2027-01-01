import { P, donkey, mix, pithos, tint, type BuildingDef } from '@ah/kit';
import { Q, SHADE, block, carpet, cx, cz, hole, jar, local, oilLamp, op, paving, rect, slab, tiles, wall, type Op, type Side } from './shared';

export const archonHouse: BuildingDef = {
  id: 'archon-house',
  name: 'House of a landed officer',
  style: 'Middle Byzantine',
  date: 'about 1090',
  summary:
    'The empire that historians call Byzantine, and that its own people called Roman, is rich again, and Corinth sells oil, silk and glazed pots. The leading families, the archontes, own land and hold offices, and writers of the time complain that they press their poorer neighbours. ' +
    'Their houses keep the harvest below and the family above: vaulted stores and a stable open on a yard with a well, and one long hall runs over them with windows in brick frames. A small domed chapel stands in the yard, so that the household need not go out to pray. ' +
    'In the open view the right-hand end of the long range is cut away, from the roof down to the stores.',
  materials: ['stone framed in thin bricks (cloisonne)', 'rubble with reused ancient blocks', 'brick vaults', 'clay tiles'],
  modelledOn:
    'The larger houses of the tenth to twelfth centuries dug up at Corinth by the American School, and published by Robert Scranton in 1957; another has been dug since south of the South Stoa. They stand round yards with wells, stores and big sunken jars, but most of the walls are only low stumps. ' +
    'Everything above the ground floor here is borrowed: the long hall on vaults from the great houses at Mystras, which are some three centuries later, and the brickwork and windows from churches of the time. Scranton took one painted room in the market place for the private chapel of a governor’s house. A domed chapel in the yard, as here, is assumed.',
  influences: ['constantinople-dome'],
  lookFor: [
    { label: 'Two-light windows', note: 'Two small arches share a thin column, and bricks frame the whole. The form is copied from churches of the eleventh century, because no upper wall of a house survives at Corinth.', at: [-5.2, 5.0, -3.1] },
    { label: 'Vaulted stores', note: 'Stone and brick vaults keep oil, wine and grain cool and carry the hall above. They do not burn, which a timber floor would.', at: [9.0, 1.7, -6.0] },
    { label: 'Private chapel', note: 'About four metres by six, with a dome on a drum of eight sides. The curved end with the altar looks to the east.', at: [6.1, 5.2, 4.3] },
    { label: 'Yard with a well', note: 'Wells and cisterns are common in the houses at Corinth. The yard, not the street, is where the work of the house was done.', at: [-1.6, 0.9, 3.6] },
    { label: 'Old stones at the gate', note: 'Pieces of ancient marble and big blocks of soft limestone, picked from the ruins of the Roman town, make the door frame.', at: [-2.0, 2.9, 9.8] },
  ],
  build(b) {
    const cut = b.cutaway, stone = P.rubble, brick = P.brickOrange, tile = P.coppi, pl = P.stucco;
    const X = 11, zb = -9.6, zf = -3.4, F = 3.5, H = 3.1, t = 0.6; // the long range
    const c0 = 3.2; // the open view cuts the range to the right of this line
    slab(b, rect(-X + 0.1, X - 0.1, zb + 0.1, 9.6), 0, 0.05, mix(P.terraRossa, P.mudPlaster, 0.62));
    paving(b, rect(-6.2, 3.2, -3.2, 9.3), 0.03, tint(P.rubble, 0.07), 1.3);

    // ---- the lower floor: an arcade to the yard, vaulted stores behind it
    const arch = (p: number): Op => hole('+z', p, 1.9, 2.55, 0, 'round');
    const ps = [-9.3, -6.6, -3.9, -1.2, 1.5, 4.2, 6.9, 9.4];
    const front = (x0: number, x1: number) => {
      const r = rect(x0, x1, zf - t, zf), ops = ps.filter((p) => p > x0 && p < x1).map(arch);
      b.ashlar(x1 - x0, F, t, stone, { at: [cx(r), 0, cz(r)], manner: 'rubble', only: ['+z'], stones: Math.round((x1 - x0) * 1.9), jitter: false, openings: local(ops, cx(r), cz(r)) });
      block(b, r, ops);
      for (const q of ops) ring(q.p, zf);
    };
    // thin bricks round each arch
    const ring = (p: number, z: number, r = 0.95, y = 1.6, n = 7) => { for (let i = 0; i < n; i++) { const a = (Math.PI * (i + 0.5)) / n; b.box(0.11, 0.32, 0.07, i % 2 ? brick : tint(brick, 0.07), { at: [p + Math.cos(a) * (r + 0.02), y + Math.sin(a) * (r + 0.02), z + 0.02], rot: [0, 0, a - Math.PI / 2], ...Q }); } };
    front(-X, X);
    const side = (x0: number, x1: number, s: Side, ops: Op[] = []) => wall(b, rect(x0, x1, zb, zf - t), 0, F, stone, { manner: 'rubble', only: [s], stones: 14, ops });
    side(-X, -X + t, '-x', [op('-x', -7.4, 0.5, 0.5, 2.0, { color: SHADE })]);
    if (!cut) side(X - t, X, '+x', [op('+x', -7.4, 0.5, 0.5, 2.0, { color: SHADE })]);
    wall(b, rect(-X + t, X - t, zb, zb + t), 0, F, stone, { manner: 'rubble', only: ['-z'], stones: 34, ops: [-8.4, -3, 3, 8.4].map((p) => op('-z', p, 0.5, 0.5, 2.0, { color: SHADE })) });
    // stores: cross walls carry barrel vaults that run from front to back
    const zi = -5.6;
    const bays = [-10.4, -5.05, 0.3, 5.65, 10.4];
    for (let i = 1; i < 4; i++) wall(b, rect(bays[i] - 0.25, bays[i] + 0.25, zb + t, zf - t), 0, 2.0, stone, { ops: [] });
    wall(b, rect(-X + t, X - t, zi - 0.4, zi), 0, 2.3, pl, { ops: [-7.8, -2.4, 3.0, 8.0].map((p) => hole('+z', p, 1.2, 2.0)) });
    if (cut) {
      // the vaults seen from their cut end: the last bay stands open on its east side
      for (const [i, w] of [[2, 4.85], [3, 4.5]] as const) b.vault(w, 3.3, tint(brick, 0.04), { at: [(bays[i] + bays[i + 1]) / 2, 1.85, -7.5], squash: 0.56, segs: 10 });
    }
    // ---- the hall over it
    const fl = F + 0.02;
    const floorR = rect(-X + 0.1, X - 0.1, zb + 0.1, zf - 0.05);
    slab(b, floorR, F - 0.22, 0.24, tint(P.oak, 0.02));
    const two = (p: number) => ({ x: p, w: 1.25, h: 1.6, sill: 0.95, lights: 2 as const, color: P.windowDark });
    const wx = [-5.2, -1.0];
    const face = (x0: number, x1: number, h: number, wins: number[], facing: Side) => {
      const m = (x0 + x1) / 2, back = facing === '-z';
      b.cloisonne(x1 - x0, h, t, stone, { at: [m, F, back ? zb + t / 2 : zf - t / 2], only: [facing], base: 0, stones: Math.round((x1 - x0) * h * 0.8), dogtooth: back ? [] : [0.55], openings: h > 2 ? wins.map((p) => ({ ...two(back ? m - p : p - m), side: facing })) : [], jitter: false });
    };
    face(-X, c0, H, wx, '+z');
    if (cut) face(c0, X, 0.8, [], '+z'); else face(c0, X, H, [4.9, 9.0], '+z');
    face(-X, X, H, [-8.0, 0.0, 8.0], '-z');
    const gable = (s: 1 | -1) => b.cloisonne(t, H, zf - zb - t * 2, stone, { at: [s * (X - t / 2), F, (zf + zb) / 2], only: [s > 0 ? '+x' : '-x'], base: 0, stones: 18, dogtooth: [], openings: [{ side: s > 0 ? '+x' : '-x', x: 0, w: 1.25, h: 1.6, sill: 0.95, lights: 2, color: P.windowDark }], jitter: false });
    gable(-1);
    if (!cut) gable(1);
    const roof = (x0: number, x1: number) => tiles(b, rect(x0, x1, zb, zf), F + H, 1.55, tile, { system: 'laconian', overhang: 0.32, wall: stone });
    if (cut) { roof(-X + 0.35, c0 - 0.35); for (const x of [c0 + 1.2, c0 + 3.4]) { b.beam([x, F + H, zb + 0.3], [x, F + H, zf - 0.3], 0.2, 0.22, P.oakDark, Q); for (const [a, e] of [[zb, 1], [zf, -1]] as const) b.beam([x, F + H + 0.05, a + e * 0.2], [x, F + H + 1.5, (zb + zf) / 2], 0.16, 0.18, P.oakDark, Q); } }
    else roof(-X + 0.35, X - 0.35);

    // the outside stair to the hall, against the front, with its landing
    b.stairs(1.4, F, 5.2, 14, tint(stone, 0.05), { at: [-9.6, 0, zf + 3.6 + 0.6] });
    slab(b, rect(-10.4, -8.7, zf, zf + 1.05), F - 0.25, 0.25, P.oak);
    for (const x of [-10.3, -8.8]) b.box(0.18, F - 0.25, 0.18, P.oakDark, { at: [x, 0, zf + 0.95], ...Q });
    b.panel(1.1, 2.0, P.oakDark, { at: [-9.4, F, zf], facing: '+z', depth: 0.1 });
    b.box(0.07, 0.07, 5.2, P.oakDark, { at: [-8.85, F * 0.5 + 0.85, zf + 4.0], rot: [Math.atan2(F, 5.2), 0, 0], ...Q });

    // ---- inside the hall
    if (cut) {
      for (const z of [zb + t]) { b.panel(X - t - c0, 0.7, tint(P.frescoRed, 0.03), { at: [(c0 + X - t) / 2, F, z], facing: '+z', depth: 0.03 }); b.panel(X - t - c0, 0.12, P.frescoOchre, { at: [(c0 + X - t) / 2, F + 0.7, z], facing: '+z', depth: 0.04 }); }
      carpet(b, rect(5.0, 9.0, -7.9, -5.2), fl + 0.02, tint(P.frescoRed, -0.04), P.frescoOchre);
      b.loose(() => { b.box(2.2, 0.72, 0.8, P.oak, { at: [6.9, fl, -6.6], ...Q }); });
      for (const z of [-7.5, -5.7]) b.box(2.0, 0.44, 0.3, P.oakDark, { at: [6.9, fl, z], ...Q });
      b.box(1.3, 0.7, 0.55, P.oakDark, { at: [4.4, fl, zb + t + 0.4], ...Q });
      b.loose(() => { b.box(1.4, 0.55, 2.0, P.oak, { at: [9.4, fl, -7.9], ...Q }); b.box(1.3, 0.14, 1.9, P.egyptianBlue, { at: [9.4, fl + 0.55, -7.9], ...Q }); });
      oilLamp(b, [6.9, fl + 0.72, -6.6], 2.6);
      // jars sunk in the floor of the stores, sacks and a rack
      for (const [x, z] of [[8.9, -8.1], [8.9, -6.7], [7.2, -8.2]] as const) pithos(b, [x, 0.05, z], 0.3, { h: 1.6, sunk: true });
      b.loose(() => { for (let i = 0; i < 4; i++) b.blob(0.42, tint(P.mudPlaster, 0.06), { at: [9.6 - i * 0.7, 0.3, -5.0], stretch: [0.9, 1, 0.8], detail: 0, ...Q }); });
      for (let i = 0; i < 3; i++) jar(b, [6.4 + i * 0.55, 0.05, -6.3], 0.85, tint(P.terracotta, i * 0.03));
      oilLamp(b, [7.4, 1.4, -5.45], 2.4);
    }

    // ---- the west side: a low stable and shed
    const S = rect(-X, -7.4, 2.8, 9.3);
    wall(b, rect(-X, -X + 0.5, zf, 9.6), 0, 2.7, stone, { manner: 'rubble', only: ['-x'], stones: 24 });
    wall(b, rect(S.x0 + 0.5, S.x1, S.z0, S.z0 + 0.4), 0, 2.3, stone);
    for (const z of [5.0, 7.2, 9.0]) b.box(0.24, 2.2, 0.24, P.oakDark, { at: [S.x1 - 0.1, 0, z], ...Q });
    b.box(0.2, 0.22, S.z1 - S.z0, P.oakDark, { at: [S.x1 - 0.1, 2.12, cz(S)], ...Q });
    tiles(b, rect(S.x0 + 0.02, S.x1, S.z0, 9.6), 2.32, 0.95, tile, { form: 'shed', high: '-x', system: 'laconian', overhang: 0.22, wall: stone });
    b.box(0.5, 0.65, 4.6, P.oak, { at: [-10.1, 0, 6.6], ...Q });
    donkey(b, [-8.6, 0.05, 6.4], -Math.PI / 2 + 0.2);

    // ---- the chapel: a small cross-shaped roof with a dome, its apse to the right (east)
    const C = rect(3.5, 8.7, 2.3, 6.3), ch = 3.3, mz = cz(C), mx = 6.0;
    b.cloisonne(C.x1 - C.x0, ch, C.z1 - C.z0, stone, { at: [cx(C), 0, mz], only: ['+z', '-x', '-z', '+x'], base: 0.75, crosses: true, stones: 44, dogtooth: [], openings: [{ side: '-x', x: 0, w: 1.0, h: 2.1, color: P.oakDark }, { side: '+z', x: 0.0, w: 0.5, h: 1.2, sill: 1.5 }], jitter: false });
    b.collider(C.x1 - C.x0 + 1.2, C.z1 - C.z0, { at: [cx(C) + 0.6, 0, mz] });
    b.lathe([[1.25, 0], [1.25, 2.6]], stone, { at: [C.x1, 0, mz], segs: 8, start: 0, sweep: Math.PI });
    b.cone(1.45, 0.75, tile, { at: [C.x1, 2.6, mz], segs: 8 });
    b.panel(0.36, 0.95, P.windowDark, { at: [C.x1 + 1.16, 1.1, mz], facing: '+x', depth: 0.05, shape: 'round' });
    tiles(b, rect(C.x0 + 0.2, C.x1 - 0.2, C.z0, C.z1), ch, 0.95, tile, { system: 'laconian', overhang: 0.22, wall: stone });
    b.box(2.1, 1.25, 2.1, stone, { at: [mx, ch, mz], ...Q });
    b.tileDome(0.95, 1.15, stone, { at: [mx, ch + 1.25, mz], finial: 'cross', eaves: 'arched', column: false, brick, tile });
    b.box(1.0, 0.2, 0.5, tint(P.marble, -0.02), { at: [C.x0 - 0.08, 2.15, mz], rotY: Math.PI / 2, ...Q });

    // ---- the yard: well with an old column drum for a kerb, a bench, a vine
    b.cyl(0.62, 0.8, tint(P.marble, -0.03), { at: [-1.6, 0.05, 3.6], segs: 12, jitter: false });
    b.cyl(0.42, 0.02, SHADE, { at: [-1.6, 0.85, 3.6], segs: 12, jitter: false });
    b.collider(1.3, 1.3, { at: [-1.6, 0, 3.6] });
    for (const s of [1, -1]) b.box(0.14, 2.1, 0.14, P.oakDark, { at: [-1.6 + s * 0.85, 0.05, 3.6], ...Q });
    b.box(2.1, 0.14, 0.14, P.oakDark, { at: [-1.6, 2.1, 3.6], ...Q });
    b.loose(() => { b.box(0.03, 1.1, 0.03, P.oak, { at: [-1.6, 1.0, 3.6], ...Q }); });
    jar(b, [-0.5, 0.08, 4.1], 0.6, P.terracotta);

    // ---- the wall to the street and the gate made of old stones
    const gx = -2.0;
    for (const [a, e] of [[-X, gx - 1.5], [gx + 1.5, X]] as const) wall(b, rect(a, e, 9.6, 10.1), 0, 2.7, stone, { manner: 'rubble', only: ['+z'], stones: Math.round((e - a) * 2.1) });
    wall(b, rect(X - 0.5, X, zf, 9.6), 0, 2.7, stone, { manner: 'rubble', only: ['+x'], stones: 24 });
    for (const [a, e] of [[-X, gx - 1.5], [gx + 1.5, X]] as const) tiles(b, rect(a, e, 9.6, 10.1), 2.7, 0.22, tile, { overhang: 0.08, wall: stone });
    for (const s of [1, -1]) { b.box(0.6, 2.5, 0.7, s > 0 ? tint(P.marble, -0.02) : P.porosStone, { at: [gx + s * 1.2, 0, 9.85], ...Q }); b.box(0.86, 2.3, 0.07, P.oakDark, { at: [gx + s * 0.8, 0.05, 9.1], rotY: s * -1.25, ...Q }); }
    b.box(3.4, 0.55, 0.8, tint(P.marble, -0.03), { at: [gx, 2.5, 9.85], ...Q });
    for (let i = 0; i < 5; i++) b.panel(0.3, 0.2, tint(P.marble, -0.1), { at: [gx - 1.2 + i * 0.6, 2.68, 10.25], facing: '+z', depth: 0.03, shape: 'circle' });
    tiles(b, rect(gx - 1.7, gx + 1.7, 9.45, 10.25), 3.05, 0.4, tile, { overhang: 0.12, wall: stone });
    for (const x of [-9.6, 1.4, 6.5]) b.box(1.3, 0.62, 0.1, P.porosStone, { at: [x, 0.02, 10.1], ...Q });
    b.collider(0.7, 0.7, { at: [gx - 1.25, 0, 9.85] }); b.collider(0.7, 0.7, { at: [gx + 1.25, 0, 9.85] });
    oilLamp(b, [gx + 1.2, 1.7, 9.4], 2.2);
    b.tree(3.0, { kind: 'olive', at: [9.4, 0, 8.2] });
  },
};
