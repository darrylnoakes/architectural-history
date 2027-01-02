import { P, mix, mulberry32, tint, type BuildingDef, type Builder } from '@ah/kit';
import { Q, SHADE, amphora, basket, boxes, crowd, flats, floors, goods, hangings, jarRow, mesh, opening, person, poles, sack, stones, type Box6, type Trade } from './shared';

const TIMBER = tint(P.oak, -0.02), EARTH = mix(P.rendzinaSoil, P.cobble, 0.3);

/** A booth of boards, open along +Z in its own frame: a counter flap below, a folding shutter held up above, a deep eave. */
function booth(b: Builder, x: number, z: number, facing: 1 | -1, w: number, h: number, trade: Trade, k: number, o: { shut?: boolean; open?: boolean; both?: boolean; cloth?: number }): void {
  const D = 3.4, wood = tint(TIMBER, (k % 3) * 0.03 - 0.03), inside = tint(SHADE, 0.1);
  b.group({ at: [x, 0.04, z], rotY: facing > 0 ? 0 : Math.PI }, () => {
    // frame of four posts, plank walls, a floor of boards one step up
    boxes(b, [[-w / 2, w / 2, 0, 0.35, -D / 2, D / 2]], tint(P.rubble, (k % 2) * 0.04));
    boxes(b, [-1, 1].flatMap((s): Box6[] => [[s * w / 2 - 0.08, s * w / 2 + 0.08, 0.35, h, D / 2 - 0.16, D / 2], [s * w / 2 - 0.08, s * w / 2 + 0.08, 0.35, h, -D / 2, -D / 2 + 0.16]]), P.oakDark);
    boxes(b, [[-w / 2 + 0.02, -w / 2 + 0.09, 0.35, h - 0.02, -D / 2 + 0.16, D / 2 - 0.16], [w / 2 - 0.09, w / 2 - 0.02, 0.35, h - 0.02, -D / 2 + 0.16, D / 2 - 0.16], ...(o.both ? [] : [[-w / 2 + 0.08, w / 2 - 0.08, 0.35, h - 0.02, -D / 2 + 0.02, -D / 2 + 0.1] as Box6])], wood);
    if (!o.both) flats(b, Array.from({ length: Math.floor(w / 0.5) }, (_, i): [number, number, number, number] => [-w / 2 + 0.45 + i * 0.5, 0.35, 0.03, h - 0.4]), tint(wood, -0.08), [0, 0, -D / 2 + 0.02], '-z', 0.01);
    boxes(b, [[-w / 2, w / 2, h - 0.18, h, D / 2 - 0.16, D / 2]], P.oakDark);
    const front = (dir: 1 | -1, shut: boolean): void => {
      const f = (dir * D) / 2;
      if (shut) { // a wall of folding leaves
        boxes(b, [[-w / 2 + 0.1, w / 2 - 0.1, 0.35, h - 0.18, Math.min(f, f - dir * 0.08), Math.max(f, f - dir * 0.08)]], wood);
        flats(b, Array.from({ length: 5 }, (_, i): [number, number, number, number] => [-w / 2 + (w * (i + 1)) / 6, 0.4, 0.035, h - 0.65]), P.oakDark, [0, 0, f], dir > 0 ? '+z' : '-z', 0.012);
        return;
      }
      const a = Math.min(f - dir * 0.3, f + dir * 0.6), c = Math.max(f - dir * 0.3, f + dir * 0.6);
      boxes(b, [[-w / 2 + 0.12, w / 2 - 0.12, 0.84, 0.91, a, c]], P.pine);
      if (dir > 0) for (const s of [-1, 1]) b.beam([s * (w / 2 - 0.25), 0.4, f + dir * 0.02], [s * (w / 2 - 0.25), 0.84, f + dir * 0.5], 0.06, 0.06, P.oakDark, Q);
      b.box(w - 0.3, 0.05, 0.75, wood, { at: [0, h - 0.42, f + dir * 0.4], rot: [-dir * 0.3, 0, 0], ...Q });
      if (dir > 0 || k % 3 === 0) goods(b, trade, [0, 0, f + dir * 0.2], dir > 0 ? '+z' : '-z', 0.91, k);
    };
    front(1, !!o.shut);
    if (o.both) front(-1, false);
    if (!o.open && !o.shut && !o.both) boxes(b, [[-w / 2 + 0.12, w / 2 - 0.12, 1.5, 1.55, -D / 2 + 0.1, -D / 2 + 0.45]], P.pine);
    if (o.open) { // shelves and stock, seen from above
      boxes(b, [[-w / 2 + 0.12, w / 2 - 0.12, 1.2, 1.25, -D / 2 + 0.1, -D / 2 + 0.5]], P.pine);
      if (k % 2) { sack(b, [-0.7, 0.35, -0.7], P.linenSail); sack(b, [0.2, 0.35, -0.8], tint(P.linenSail, -0.08)); } else jarRow(b, -0.8, 0.8, 3, 0.35, -0.8, 0.8, P.terracotta);
    }
    if (o.cloth !== undefined) hangings(b, -w / 2 + 0.2, w / 2 - 0.2, h - 0.5, 0.4, [o.cloth, P.linenSail, tint(o.cloth, 0.08)], 1.1, null);
    if (!o.both || k % 2) person(b, [w * 0.18, 0.35, 0.3], [0x3f5a7a, 0x8a3a34, 0x5b6b45, P.linenSail][k % 4], { head: k % 3 ? P.linenSail : 0xa3392f });
    if (!o.open) {
      // boards laid down the slope, with deep eaves on the open side
      const y = h + 0.02, e = 1.0;
      b.box(w + 0.16, 0.08, D + e + 0.35, tint(P.oak, (k % 2) * 0.05), { at: [0, y + 0.3, (e - 0.35) / 2 + (o.both ? -0.1 : 0)], rot: [0.13, 0, 0], ...Q });
      boxes(b, [[-w / 2, w / 2, h, h + 0.44, -D / 2, -D / 2 + 0.1]], wood);
      for (let i = 0; i < 4; i++) b.box(0.07, 0.06, D + e + 0.35, tint(P.oak, -0.1), { at: [-w / 2 + (w * (i + 0.5)) / 4, y + 0.38, (e - 0.35) / 2 + (o.both ? -0.1 : 0)], rot: [0.13, 0, 0], ...Q });
    }
  });
  b.collider(w, D, { at: [x, 0, z] }); // outside the group: colliders do not follow it (a half turn changes nothing)
}

export const bazaar: BuildingDef = {
  id: 'bazaar',
  name: 'Bazaar',
  style: 'Ottoman',
  date: '17th and 18th century',
  summary:
    'Corinth was now a scattered place at the foot of the rock, its houses in small groups with gardens and cornfields between. George Wheler, who came in 1676, wrote that the biggest quarter lay round “the Bazar, or Market-place”, of about eighty or a hundred houses. ' +
    'No plan of it is known. This street is put together from bazaars elsewhere in Greece: a cobbled lane, wooden booths on both sides, a fountain, a coffee house. ' +
    'Wheler counted two mosques and one small church, so Muslims and Christians are both shown trading here.',
  materials: ['oak and pine boards', 'field stone', 'lath and plaster', 'curved clay tiles'],
  lookFor: [
    { label: 'Folding shutters', note: 'By day the lower leaf is a counter and the upper one a shade. At night the front is a wall of boards again, as on the shut booth.', at: [-14.6, 1.0, -1.9] },
    { label: 'Vine over the street', note: 'Trained on poles from eave to eave. It is the cheapest awning, thick in summer and bare when the winter sun is wanted.', at: [-6, 3.7, -0.2] },
    { label: 'Coffee house', note: 'The upper room leans out over the lane on struts, with shuttered windows on three sides and no glass. That Corinth’s bazaar had one like this is assumed.', at: [12.4, 4.6, -1.1] },
    { label: 'Fountain', note: 'Water in a pointed niche with a trough below. Edward Dodwell, here in 1805, praised the fountains of Corinth.', at: [15.4, 1.6, 3.4] },
    { label: 'Deep eaves', note: 'Boards run a metre past the counters, so that goods and buyers stay dry.', at: [0.6, 2.9, 2.6] },
  ],
  modelledOn:
    'Generic. The setting is from George Wheler, A Journey into Greece (1682), and Edward Dodwell (1819). Nothing of the bazaar of Corinth has been recorded on the ground.',
  build(b) {
    const cut = b.cutaway, r = mulberry32(77);
    floors(b, [[-18, 18, -8, 8]], 0.02, EARTH);
    // the cobbled lane with a gutter down its middle
    floors(b, [[-18, 18, -2.2, 2.2]], 0.035, tint(P.cobble, -0.03));
    const cob: [number, number, number, number][][] = [[], []];
    for (let i = 0; i < 40; i++) for (let j = 0; j < 4; j++) { if ((i + j) % 4 === 3) continue; const x = -17.9 + i * 0.9 + (j % 2) * 0.3, z = [-1.95, -1.05, 0.35, 1.25][j] + r() * 0.1; if (x < 17.2) cob[(i + j * 2 + (r() > 0.5 ? 1 : 0)) % 2].push([x, x + 0.62, z, z + 0.6]); }
    floors(b, cob[0], 0.05, tint(P.cobble, 0.05)); floors(b, cob[1], 0.05, tint(P.cobble, 0.0));
    floors(b, [[-18, 18, -0.22, 0.12]], 0.052, tint(P.cobble, -0.1));

    // ---- the far side: six booths, the coffee house at the end
    const far: [Trade, number, number, object][] = [
      ['leather', 3.2, 2.7, {}], ['cotton', 3.2, 2.6, { cloth: 0x8a3a34 }], ['grain', 3.1, 2.8, {}], ['copper', 3.2, 2.6, {}], ['soap', 3.0, 2.7, { shut: true }], ['cotton', 3.2, 2.7, { cloth: 0x3f5a7a }], ['fruit', 3.1, 2.6, {}],
    ];
    let x = -17.6;
    far.forEach(([t, w, h, o], i) => { booth(b, x + w / 2, -3.9, 1, w, h, t, i, { ...o, open: cut && i > 2 }); x += w + 0.22; });

    // ---- the near side: booths with a counter on the lane and another on the street in front
    const near: [Trade, number, number][] = [['jars', 3.4, 2.4], ['bread', 3.4, 2.35], ['fruit', 3.3, 2.4], ['figs', 3.4, 2.35], ['grain', 3.3, 2.4], ['jars', 3.4, 2.4]];
    x = -16.6;
    near.forEach(([t, w, h], i) => { if (i === 2 || i === 5) x += 1.7; booth(b, x + w / 2, 4.6, 1, w, h, t, i + 1, { both: true, open: cut && i > 1 }); x += w + 0.2; });

    // ---- the coffee house: a stone ground floor, an upper room of lath and plaster leaning out over the lane
    const X0 = 9.0, X1 = 15.8, Z0 = -7.6, Z1 = -2.3, F = 3.0, U = 2.7, cx = (X0 + X1) / 2, wall = P.rubble, plaster = tint(P.whitewash, -0.03);
    boxes(b, [[X0, X1, 0, F, Z0, Z0 + 0.5], [X0, X0 + 0.5, 0, F, Z0 + 0.5, Z1 - 0.5], [X1 - 0.5, X1, 0, F, Z0 + 0.5, Z1 - 0.5], [X0, X0 + 0.9, 0, F, Z1 - 0.5, Z1], [X1 - 0.9, X1, 0, F, Z1 - 0.5, Z1], [X0 + 0.9, X1 - 0.9, 2.5, F, Z1 - 0.5, Z1], [cx - 0.3, cx + 0.3, 0, 2.5, Z1 - 0.5, Z1]], wall);
    stones(b, -(Z1 - Z0) / 2, (Z1 - Z0) / 2, 0, F, wall, [X1, 0, (Z0 + Z1) / 2], '+x', { stone: 0.7, course: 0.4, seed: 5 });
    stones(b, -(X1 - X0) / 2, (X1 - X0) / 2, 0, F, wall, [cx, 0, Z0], '-z', { stone: 0.9, course: 0.45, seed: 6 });
    boxes(b, [[X0 + 0.9, X1 - 0.9, 0.05, 0.06, Z1 - 1.4, Z1 - 0.5]], tint(EARTH, 0.05));
    if (cut) b.box(X1 - X0 - 1, 0.02, Z1 - Z0 - 1, SHADE, { at: [cx, 0.05, (Z0 + Z1) / 2], ...Q });
    boxes(b, [[X0 + 0.5, X1 - 0.5, 0.05, 2.5, Z0 + 1.6, Z0 + 1.7]], SHADE);
    // low stools round a low table
    b.loose(() => { for (const [sx, sz, sr, sh] of [[X0 + 1.9, Z1 - 0.95, 0.36, 0.42], [X0 + 1.25, Z1 - 0.7, 0.19, 0.32], [X0 + 2.55, Z1 - 0.7, 0.19, 0.32], [X0 + 5.0, Z1 - 0.95, 0.36, 0.42], [X0 + 5.6, Z1 - 0.7, 0.19, 0.32]]) b.cyl(sr, sh, P.oak, { at: [sx, 0.06, sz], segs: 7, ...Q }); });
    boxes(b, [[X0 - 0.05, X1 + 0.05, F, F + 0.18, Z0 - 0.05, Z1 + 0.05]], P.oak);
    const y = F + 0.18;
    boxes(b, [[X0, X1, y, y + U, Z0, Z0 + 0.2], [X0, X0 + 0.2, y, y + U, Z0 + 0.2, Z1], [X1 - 0.2, X1, y, y + (cut ? 1.0 : U), Z0 + 0.2, Z1]], plaster);
    boxes(b, [[X0, cx - 2.1, y, y + U, Z1 - 0.2, Z1], [cx + 2.1, X1, y, y + (cut ? 1.0 : U), Z1 - 0.2, Z1]], plaster);
    b.sachnisi(4.2, U, 1.1, plaster, { at: [cx, y, Z1], facing: '+z', roof: false, support: 'curved', windows: 4, kind: 'shutters', shutter: P.oak, timber: P.oakDark });
    for (const wx of [X0 + 0.7, X1 - 0.7]) if (!cut || wx < cx) b.box(0.7, 1.15, 0.06, P.shutterGreen, { at: [wx, y + 0.75, Z1 + 0.03], ...Q });
    if (!cut) for (const wz of [-6.2, -4.0]) { b.box(0.06, 1.15, 0.8, P.shutterGreen, { at: [X1 + 0.03, y + 0.75, wz], ...Q }); }
    for (const wx of [-1.8, 1.8]) b.box(0.8, 1.1, 0.06, P.oakDark, { at: [cx + wx, y + 0.8, Z0 - 0.03], ...Q });
    if (!cut) b.tileRoof(X1 - X0, Z1 - Z0 + 1.1, 1.35, P.coppi, { at: [cx, y + U, (Z0 + Z1 + 1.1) / 2], form: 'hip', system: 'laconian', overhang: 0.6, detail: 'low' });
    else { // the upper room: divan under the windows, low tables, a hearth
      boxes(b, [[X0 + 0.2, X0 + 0.95, y, y + 0.4, Z0 + 0.3, Z1 - 0.3], [X0 + 0.95, X1 - 1.0, y, y + 0.4, Z0 + 0.2, Z0 + 0.95]], 0x8a3a34);
      boxes(b, [[cx - 2, cx + 2, y + 0.02, y + 0.42, Z1 + 0.35, Z1 + 0.95]], 0x8a3a34);
      b.loose(() => {
        floors(b, [[cx - 1.7, cx + 1.7, -5.6, -3.4]], y + 0.03, 0x7a4a3a);
        b.cyl(0.4, 0.35, P.oak, { at: [cx, y + 0.02, -4.4], segs: 8, ...Q });
        boxes(b, [-0.18, 0.12].map((k): Box6 => [cx + k, cx + k + 0.1, y + 0.37, y + 0.46, -4.5, -4.4]), P.white);
      });
      person(b, [X0 + 0.65, y + 0.12, -5.0], 0x3f5a7a, { sit: true, head: P.linenSail }); person(b, [cx - 1.0, y + 0.12, Z0 + 0.65], 0x5b6b45, { sit: true, head: P.linenSail }); person(b, [cx + 0.9, y + 0.12, Z1 + 0.6], P.linenSail, { sit: true, head: 0xa3392f });
    }
    b.collider(X1 - X0, Z1 - Z0, { at: [cx, 0, (Z0 + Z1) / 2] });

    // ---- the fountain at the corner, facing the lane end
    b.group({ at: [15.4, 0, 4.4], rotY: Math.PI }, () => {
      boxes(b, [[-1.25, 1.25, 0, 2.7, -0.5, 0.5]], P.limestone);
      boxes(b, [[-1.4, 1.4, 2.7, 2.9, -0.62, 0.62], [-1.2, 1.2, 2.9, 3.05, -0.45, 0.45]], tint(P.limestone, 0.04));
      for (const f of ['+z', '-z'] as const) {
        const s = f === '+z' ? 1 : -1;
        opening(b, 1.6, 1.75, 'pointed', P.marble, [0, 0.62, s * 0.5], f, 0.02);
        opening(b, 1.3, 1.55, 'pointed', tint(P.limestone, -0.14), [0, 0.62, s * 0.5], f, 0.035);
        b.beam([0, 1.2, s * 0.5], [0, 1.16, s * 0.72], 0.07, 0.07, P.bronze, Q);
        b.beam([0, 1.13, s * 0.72], [0, 0.55, s * 0.78], 0.04, 0.04, P.water, Q);
        boxes(b, [[-0.95, 0.95, 0, 0.5, Math.min(s * 0.5, s * 1.15), Math.max(s * 0.5, s * 1.15)]], P.marble);
        floors(b, [[-0.8, 0.8, Math.min(s * 0.6, s * 1.02), Math.max(s * 0.6, s * 1.02)]], 0.51, P.water);
      }
    });
    b.collider(2.5, 2.3, { at: [15.4, 0, 4.4] });
    amphora(b, [13.6, 0.04, 3.4], 0.6, P.terracotta);

    // ---- the vine: poles from eave to eave and leaves on them, with gaps
    const span: [number, number][] = [[-17.4, -9.6], [-8.2, -0.4]];
    for (const [a, c] of span) {
      poles(b, [a, (a + c) / 2, c].flatMap((p): [number, number, number, number][] => [[p, 0.04, -1.95, 3.5], [p, 0.04, 1.95, 3.5]]), P.oakDark, 0.05);
      boxes(b, [-1.95, -0.7, 0.6, 1.95].map((z): Box6 => [a - 0.2, c + 0.2, 3.5, 3.56, z - 0.03, z + 0.03]), P.oakDark);
      const leaf: number[][] = [[], []];
      for (let i = 0; i < 62; i++) {
        const px = a + r() * (c - a), pz = -2.0 + r() * 4.0, s = 0.3 + r() * 0.3, t = r() * Math.PI, py = 3.6 + r() * 0.16, tilt = (r() - 0.5) * 0.3;
        const p = (u: number, v: number): number[] => [px + (Math.cos(t) * u - Math.sin(t) * v) * s, py + u * tilt, pz + (Math.sin(t) * u + Math.cos(t) * v) * s];
        const q = [p(-1, -0.7), p(1, -0.8), p(0.9, 0.8), p(-0.8, 0.9)], l = leaf[i % 2];
        l.push(...q[0], ...q[2], ...q[1], ...q[0], ...q[3], ...q[2], ...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]);
      }
      b.lasting(() => {
        mesh(b, leaf[0], P.vineLeaf); mesh(b, leaf[1], tint(P.vineLeaf, -0.07));
        b.beam([a + 0.1, 0.04, -1.9], [a + 0.25, 3.55, -1.7], 0.1, 0.1, P.bark, Q);
      });
    }
    for (const [px, pz, c] of [[-10.4, 1.6, 0xb23b32], [-9.8, 1.75, 0x5b7f3a], [3.3, -1.5, P.wheatRipe]]) basket(b, [px, 0.05, pz], 0.3, c);
    crowd(b, [
      [-15.4, -1.2, 0x5b6b45, P.linenSail], [-12.2, -0.9, P.linenSail, 0xa3392f], [-11.3, 1.3, 0x3f5a7a, P.linenSail], [-5.6, -1.1, 0x8a3a34, P.linenSail], [1.6, -1.2, P.linenSail, 0xa3392f],
      [3.0, 1.0, 0x5b6b45, P.linenSail], [7.4, -0.6, 0x3f5a7a, P.linenSail], [13.9, 2.6, 0x8a7a5a, P.linenSail], [-12.6, 7.2, 0x8a3a34, P.linenSail], [-2.4, 7.3, P.linenSail, 0x3b2c22],
    ]);
  },
};
