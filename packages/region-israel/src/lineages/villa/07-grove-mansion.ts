import { P, car, citrusTree, coach, tint, type BuildingDef } from '@ah/kit';
import { Flat, frescoes, oilLamp, op, paving, quoins, rect, rim, slab, wall, type Side } from './shared';

export const groveMansion: BuildingDef = {
  id: 'grove-mansion',
  name: 'Orange merchant’s mansion',
  style: 'Late Ottoman, central-hall house',
  date: 'about 1890',
  summary:
    'Oranges shipped from Jaffa to Europe made fortunes from the 1850s on. Palestinian Arab families who owned groves built well houses among the trees, called bayyaras, and the richest turned them into mansions for the summer or the whole year. ' +
    'The new plan has a long hall through the middle with a triple arch at each end and rooms on both sides, under a pyramid of red tiles brought by ship from Marseilles. Marble, iron and window glass were imported too; the honey-coloured stone and the masons were local. ' +
    'In the open view the roof is lifted off to show the painted rooms.',
  materials: ['dressed limestone', 'Marseilles roof tiles', 'marble', 'iron', 'painted plaster', 'patterned cement tiles'],
  modelledOn:
    'Grove houses round Jaffa, Ramla and Lod, recorded in surveys and in the memories of families since the 1990s. Many are in ruins. Painted walls and ceilings are known in houses of the region from this time. This model is a type and copies no one house; the ceilings are left out because the roof is off.',
  influences: ['central-hall', 'marseilles-tiles'],
  lookFor: [
    { label: 'Triple arch', note: 'Three pointed arches on thin marble columns light the central hall. The same window faces the grove at the back, so air blows through.', at: [0, 8.2, 4.6] },
    { label: 'Pyramid roof (lifted off here)', note: 'Red interlocking tiles were made near Marseilles and came by ship, often, it is said, as ballast. They let builders cover a wide house without vaults. A lantern on top lets out hot air.', at: [0, 11.4, 0.4] },
    { label: 'Painted rooms', note: 'Bands and panels in colour on plaster, over floors of patterned tiles. The best rooms also had painted ceilings.', at: [-6.4, 7.6, -9.7] },
    { label: 'Well house and pool', note: 'An animal or, later, an engine raised water from the well into the pool. Channels then led it to each tree.', at: [-13.4, 1.9, -13.2] },
    { label: 'Orange grove', note: 'The Shamouti orange, with a thick skin, survived weeks at sea. Every tree stands in its own earth basin.', at: [13.6, 2.6, -8] },
    { label: 'Marble stair', note: 'Family and guests entered above the packing and storage rooms of the ground floor.', at: [0, 1.6, 7.3] },
  ],
  revisions: [
    { year: 1935, note: 'The citrus trade is at its height. A concrete terrace on round posts and a garage for a motor car are added, and electric light.' },
    { year: 1950, note: 'In July 1948 Israeli forces took the town, and on the army\'s order most of its Arab inhabitants, this family among them, were expelled eastwards. The house and grove passed to the state custodian of absentees\' property. In this invented example the house serves as a clinic and then a school; most of the trees have been cut down for housing.' },
  ],
  build(b) {
    const stone = tint(P.mizziLimestone, 0.03 + b.range(-0.01, 0.01)), trim = tint(P.melekeLimestone, 0.03), tile = P.marseillesTile, shut = P.shutterBlueLevant;
    const cut = b.cutaway, terrace = b.since(1935), school = b.since(1950);
    const cz = -3, X = 8.5, z0 = cz - 7.5, z1 = cz + 7.5; // the house, 17 by 15
    const g = 1.1, F = g + 4.4, E = F + 4.8; // ground floor, upper floor, eaves
    const lay = { manner: 'block' as const, course: 0.44, stone: 0.85 };

    // ---- ground
    slab(b, rect(-19.6, 19.6, -19.6, 19.6), 0, 0.03, school ? P.gravel : tint(P.hamraSoil, 0.04));
    slab(b, rect(-2.2, 2.2, z1, 19.6), 0.03, 0.05, P.gravel);
    slab(b, rect(-X - 2.6, X + 2.6, z0 - 2.4, z1 + 4.6), 0.03, 0.05, P.gravel);

    // ---- the house: a plinth, the lower storey as a block, the upper as four walls
    const H = rect(-X, X, z0, z1);
    slab(b, rect(-X - 0.12, X + 0.12, z0 - 0.12, z1 + 0.12), 0, g, tint(trim, -0.06));
    b.collider(17.2, 15.2, { at: [0, 0, cz] });
    slab(b, H, g, F - g, stone);
    const face = (s: Side, y: number, h: number, stones: number) => {
      const w = s.endsWith('z') ? 17 : 15, at: [number, number, number] = s === '+z' ? [0, y, z1] : s === '-z' ? [0, y, z0] : s === '+x' ? [X, y, cz] : [-X, y, cz];
      b.ashlar(w, h, 0, stone, { ...lay, stones, at, facing: s, jitter: false });
    };
    for (const s of ['+z', '-z', '+x', '-x'] as const) { face(s, g, F - g, 38); face(s, F, E - F, 38); }
    const t = 0.45;
    for (const r of [rect(-X, X, z1 - t, z1), rect(-X, X, z0, z0 + t), rect(-X, -X + t, z0 + t, z1 - t), rect(X - t, X, z0 + t, z1 - t)]) slab(b, r, F, E - F, P.limePlasterLevant);
    for (const sx of [1, -1]) for (const sz of [1, -1]) quoins(b, sx * (X + 0.02), sz > 0 ? z1 + 0.02 : z0 - 0.02, sx, sz, E - g, trim, g, 0.62);
    // bands at the floor and under the eaves
    rim(b, rect(-X - 0.12, X + 0.12, z0 - 0.12, z1 + 0.12), F - 0.14, 0.26, 0.3, trim);
    rim(b, rect(-X - 0.18, X + 0.18, z0 - 0.18, z1 + 0.18), E - 0.26, 0.26, 0.3, trim);

    // ---- windows with blue shutters
    const win = (s: Side, p: number, y: number, w: number, h: number, shape: 'segmental' | 'rect') => {
      const f = s === '+z' ? z1 : s === '-z' ? z0 : s === '+x' ? X : -X, at = (d: number, yy: number): [number, number, number] => s.endsWith('z') ? [p + d, yy, f] : [f, yy, p + d];
      b.window(w, h, { at: at(0, y), facing: s, frame: trim, shape, bars: [2, 1] });
      for (const q of [1, -1]) b.panel(w * 0.5, h - 0.1, shut, { at: at(q * (w * 0.78), y + 0.03), facing: s, depth: 0.09 });
      b.panel(w + 0.4, 0.14, trim, { at: at(0, y - 0.14), facing: s, depth: 0.16 });
    };
    for (const s of ['+z', '-z'] as const) for (const q of [1, -1]) { win(s, q * 5.6, F + 1.1, 1.15, 2.4, 'rect'); win(s, q * 5.6, g + 1.1, 1.0, 1.9, 'rect'); }
    for (const s of ['+x', '-x'] as const) for (const p of [cz - 5, cz, cz + 5]) { win(s, p, F + 1.1, 1.1, 2.4, 'rect'); win(s, p, g + 1.1, 0.95, 1.7, 'rect'); }
    // the triple arches and their balconies
    b.tripleArch(4.8, 3.7, trim, { at: [0, F + 0.14, z1], shape: 'pointed', balcony: false, doors: true });
    b.ironBalcony(5.6, 1.5, P.iron, { at: [0, F + 0.14, z1], spacing: 0.3 });
    b.tripleArch(4.8, 3.7, trim, { at: [0, F + 0.14, z0], facing: '-z', shape: 'pointed', balcony: false, doors: true });
    b.ironBalcony(5.2, 1.2, P.iron, { at: [0, F + 0.14, z0], facing: '-z', spacing: 0.3 });
    // the front door under the balcony, and the stair of marble
    b.panel(2.3, 3.4, trim, { at: [0, g, z1], shape: 'pointed', depth: 0.12 });
    b.panel(1.7, 3.0, P.doorGreenLevant, { at: [0, g, z1], shape: 'pointed', depth: 0.17 });
    slab(b, rect(-1.9, 1.9, z1 + 0.1, z1 + 1.4), 0.08, g - 0.08, P.marble);
    b.stairs(3.8, g - 0.08, 1.9, 6, P.marble, { at: [0, 0.08, z1 + 2.35] });
    b.sym((s) => { b.box(0.35, 1.25, 1.3, trim, { at: [s * 2.05, 0.08, z1 + 0.78], jitter: false }); b.sphere(0.2, trim, { at: [s * 2.05, 1.5, z1 + 1.15], segs: 7 }); });
    b.panel(1.3, 2.3, P.doorGreenLevant, { at: [0, g, z0], facing: '-z', depth: 0.1 });
    b.stairs(1.6, g, 1.4, 5, trim, { at: [0, 0, z0 - 0.8], rotY: Math.PI });

    // ---- the roof, or the rooms under it
    if (!cut) {
      b.pyramid(17, 15, 4.3, tile, { at: [0, E, cz], overhang: 0.55 });
      for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) b.beam([sx * X, E + 0.1, cz + sz * 7.5], [0, E + 4.36, cz], 0.26, 0.16, tint(tile, -0.05), { jitter: false });
      b.box(1.9, 1.3, 1.9, P.limePlasterLevant, { at: [0, E + 3.55, cz], jitter: false });
      for (const s of ['+z', '-z', '+x', '-x'] as const) b.panel(1.2, 0.6, P.windowDark, { at: s === '+z' ? [0, E + 4.05, cz + 0.95] : s === '-z' ? [0, E + 4.05, cz - 0.95] : [s === '+x' ? 0.95 : -0.95, E + 4.05, cz], facing: s, depth: 0.05 });
      b.pyramid(1.9, 1.9, 0.8, tile, { at: [0, E + 4.85, cz], overhang: 0.22 });
      b.cone(0.07, 0.8, P.iron, { at: [0, E + 5.6, cz], segs: 5 });
    } else {
      const hx = 2.7, hz0 = z0 + t, hz1 = z1 - t, y = F + 0.02, pl = P.limePlasterLevant;
      const top = E - F - 0.04;
      for (const s of [1, -1]) {
        const w = rect(s > 0 ? hx : -hx - 0.25, s > 0 ? hx + 0.25 : -hx, hz0, hz1);
        slab(b, w, F, top, pl);
        for (const p of [cz - 5, cz, cz + 5]) for (const [q, fc] of [[-0.125, '-x'], [0.125, '+x']] as const) { b.panel(1.4, 2.7, 0xb9a98a, { at: [s * (hx + 0.125) + q, F, p], facing: fc, depth: 0.05 }); b.panel(1.1, 2.5, P.oakDark, { at: [s * (hx + 0.125) + q, F, p], facing: fc, depth: 0.07 }); }
        for (const z of [cz - 2.6, cz + 2.4]) slab(b, rect(s > 0 ? hx + 0.25 : -X + t, s > 0 ? X - t : -hx - 0.25, z, z + 0.2), F, top, pl);
      }
      b.mosaicFloor(hx * 2, hz1 - hz0, { at: [0, y, cz], field: 'grid', cell: 1.3, borders: ['line', 'line'], colors: [0x7f5a4a, 0x5d7480], ground: 0xe4dccb });
      const tones: [number, number][] = [[0x6f8f92, 0xb5765c], [0x8a9a6c, 0xc8a35c], [0xa4685a, 0x6f8494]];
      const rooms: [number, number][] = [[hz0, cz - 2.6], [cz - 2.4, cz + 2.4], [cz + 2.6, hz1]];
      for (const s of [1, -1]) rooms.forEach(([a, c], i) => {
        const x0 = s > 0 ? hx + 0.25 : -X + t, x1 = s > 0 ? X - t : -hx - 0.25, [p, q] = tones[(i + (s > 0 ? 1 : 0)) % 3];
        b.mosaicFloor(x1 - x0, c - a, { at: [(x0 + x1) / 2, y, (a + c) / 2], field: i === 1 ? 'grid' : 'plain', cell: 1.3, borders: ['line'], borderW: 0.3, colors: [p, q], ground: 0xe4dccb });
        const o = { a: tint(p, 0.12), b: tint(p, 0.12), dado: q, ground: tint(p, 0.24) };
        frescoes(b, '+z', x0, x1, a, y, 4.4, 3, o);
        if (s < 0) frescoes(b, '+x', a, c, x0, y, 4.4, 3, o);
        else frescoes(b, '+x', a, c, x0, y, 4.4, 0, o);
      });
      // a few things of the house: divans, a table, beds
      b.loose(() => {
        b.box(0.8, 0.45, 4.2, 0x8c4438, { at: [-7.5, y + 0.05, cz], jitter: false });
        b.box(1.3, 0.75, 1.3, P.oakDark, { at: [-4.9, y + 0.05, cz + 0.2], jitter: false });
        for (const z of [z0 + 1.8, z1 - 1.7]) b.box(2.0, 0.5, 1.5, P.limePlasterLevant, { at: [6.7, y + 0.05, z], jitter: false });
        b.box(1.6, 0.76, 0.9, P.oakDark, { at: [0, y + 0.05, cz], jitter: false });
      });
      b.light([0, F + 0.1, cz], 4);
      b.light([-5.5, F + 0.1, cz], 3);
    }

    // ---- the garden wall and its iron gate
    const wh = 2.1, W = 19.7, ws = { manner: 'block' as const, stones: 26, stone: 1.4, course: 0.6 };
    for (const s of [1, -1]) {
      wall(b, rect(s > 0 ? 2.4 : -W, s > 0 ? W : -2.4, W - 0.4, W), 0, wh, stone, { ...ws, only: ['+z'] });
      wall(b, rect(s > 0 ? W - 0.4 : -W, s > 0 ? W : -W + 0.4, -W, W - 0.4), 0, wh, tint(stone, -0.02));
      b.box(0.8, 3.2, 0.8, trim, { at: [s * 2.4, 0, W - 0.2], jitter: false });
      b.pyramid(0.95, 0.95, 0.5, trim, { at: [s * 2.4, 3.2, W - 0.2] });
      b.group({ at: [s * 1.98, 0.1, W - 0.2], rotY: s * 1.05 }, () => {
        for (let i = 0; i < 6; i++) b.box(0.05, 2.4 - i * 0.06, 0.05, P.iron, { at: [-s * (0.08 + i * 0.34), 0, 0], jitter: false });
        for (const y of [0.25, 1.9]) b.box(1.8, 0.07, 0.06, P.iron, { at: [-s * 0.92, y, 0], jitter: false });
      });
    }
    wall(b, rect(-W + 0.4, W - 0.4, -W, -W + 0.4), 0, wh, tint(stone, -0.02));

    // ---- the well house, its pool, and the channel to the trees
    const wx = -14.6;
    wall(b, rect(wx - 2, wx + 2, -18.8, -15.0), 0, 3.1, stone, { ...ws, stones: 22, only: ['+z', '+x'], ops: [op('+z', wx, 1.5, 2.3, 0, { shape: 'pointed', reveal: 0.4 }), op('+x', -17, 0.6, 0.7, 1.6)] });
    rim(b, rect(wx - 2, wx + 2, -18.8, -15.0), 3.1, 0.35, 0.3, stone);
    slab(b, rect(wx - 1.7, wx + 1.7, -18.5, -15.3), 3.1, 0.06, P.limePlasterLevant);
    const pool = rect(wx - 2.6, wx + 3.4, -14.6, -10.6);
    slab(b, pool, 0, 0.3, P.cisternPlaster); rim(b, pool, 0.3, 1.1, 0.35, stone);
    b.collider(6, 4, { at: [wx + 0.4, 0, -12.6] });
    b.box(5.3, 0.05, 3.3, school ? P.cisternPlaster : P.water, { at: [wx + 0.4, school ? 0.32 : 1.1, -12.6], jitter: false, mat: school ? 'matte' : 'glass' });
    slab(b, rect(wx - 0.2, wx + 0.2, -15.0, -14.3), 1.4, 0.18, trim);
    slab(b, rect(wx + 0.3, wx + 0.6, -10.6, 13), 0.03, 0.2, P.cisternPlaster);

    // ---- the coach house
    const k = rect(12.6, 18.8, 10.6, 17.6);
    wall(b, k, 0, 3.4, stone, { ...ws, stones: 50, only: ['-x', '-z'], ops: [op('-x', 14.1, 2.9, 2.8, 0, { shape: 'segmental', reveal: 0.6 }), op('-z', 15.7, 0.8, 0.9, 1.5)] });
    b.gable(6.2, 7, 1.7, tile, { at: [15.7, 3.4, 14.1], ridge: 'z', overhang: 0.3, wall: stone });
    if (!terrace) coach(b, [9.2, 0.08, 13.6], -Math.PI / 2 + 0.25);

    // ---- the grove: citrus in rows, thinned out after 1948
    const spots: [number, number][] = [];
    for (const x of [-17, -12.4]) for (const z of [-6.6, -1.6, 3.4, 8.4, 13.4]) spots.push([x, z]);
    for (const x of [13.2, 17.2]) for (const z of [-16.6, -11.6, -6.6, -1.6, 3.4, 8.2]) spots.push([x, z]);
    for (const x of [-8, 8]) spots.push([x, -16.4]);
    for (const x of [-7.2]) for (const z of [11.6, 16]) spots.push([x, z]);
    const f = new Flat();
    spots.forEach(([x, z], i) => {
      if (school && ![4, 9, 11, 15, 20, 22].includes(i)) return;
      f.disc(tint(P.rendzinaSoil, -0.06), 0, x, z, 1.15, 9);
      citrusTree(b, 2.9 + ((i * 37) % 10) * 0.07, [x, 0.04, z], { fruit: i % 4 === 0, seed: i + 1 });
    });
    f.put(b, [0, 0.045, 0]);
    if (!terrace) { oilLamp(b, [1.55, g + 2.2, z1 + 0.12], 2.6); }

    // ---- 1935: a concrete terrace, a garage, electric light
    if (terrace) {
      const c = P.concrete, tx = X + 3.6;
      slab(b, rect(X, tx, cz - 5.5, cz + 5.5), F - 0.16, 0.2, c);
      for (const z of [cz - 5.2, cz, cz + 5.2]) b.cyl(0.17, F - 0.16, c, { at: [tx - 0.3, 0, z], segs: 8 });
      rim(b, rect(X, tx, cz - 5.5, cz + 5.5), F + 0.04, 0.35, 0.14, P.whiteCityPlaster, ['-x']);
      for (const y of [0.65, 0.95]) { b.beam([tx - 0.07, F + y, cz - 5.45], [tx - 0.07, F + y, cz + 5.45], 0.05, 0.05, P.iron); for (const z of [cz - 5.45, cz + 5.45]) b.beam([X, F + y, z], [tx - 0.07, F + y, z], 0.05, 0.05, P.iron); }
      slab(b, rect(6.6, 10.6, 12.4, 18.2), 0, 2.6, P.whiteCityPlaster); slab(b, rect(6.4, 10.8, 12.0, 18.4), 2.6, 0.18, c);
      b.collider(4, 5.8, { at: [8.6, 0, 15.3] });
      b.panel(2.7, 2.2, P.doorGreenLevant, { at: [8.6, 0.05, 12.4], facing: '-z', depth: 0.06 });
      if (!school) car(b, 'thirties', 0x3c4a44, [4.4, 0.08, 8.6], 0.5);
      b.box(0.3, 0.34, 0.3, P.windowLit, { at: [0, F - 0.55, z1 + 0.9], jitter: false });
      b.light([0, 0.1, z1 + 2.6], 4.5);
    }
    // ---- 1950: clinic and school
    if (school) {
      paving(b, rect(-10, -3, 8.6, 18.6), 0.04, 0x9a968c, 2.4);
      const sign = 0xdfe3e0; b.box(3.4, 0.8, 0.08, sign, { at: [0, F - 1.0 + 0.1, z1 + 1.62], jitter: false });
      for (const [x, z] of [[-17, 3], [-17, 9]] as const) { slab(b, rect(x - 1.6, x + 1.6, z - 2.4, z + 2.4), 0.03, 2.5, 0xcfc8b6); b.shed(3.5, 5.1, 0.5, 0x9a9c98, { at: [x, 2.53, z], high: '-x', jitter: false }); b.panel(0.9, 1.9, 0x6d8796, { at: [x + 1.6, 0.05, z - 1.2], facing: '+x' }); b.panel(1.1, 0.9, P.windowDark, { at: [x + 1.6, 1.1, z + 1], facing: '+x' }); b.collider(3.2, 4.8, { at: [x, 0, z] }); }
      for (const z of [10, 13.4, 16.8]) b.box(1.9, 0.42, 0.35, P.oakDark, { at: [-6.5, 0.1, z], jitter: false });
      b.cyl(0.05, 6.5, P.iron, { at: [4.6, 0, 9.5], segs: 6 });
    }
  },
};
