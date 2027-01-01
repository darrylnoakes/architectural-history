import { P, bullockCart, mix, neem, tint, type BuildingDef } from '@ah/kit';
import { Bag, bars, boxes, ground, heap, lorry, panes, posts, sign, smoke, track, windows, type Bx, type V } from './shared';

/*
 * Stands alone, 62 x 50. The road and gate at +z, the railway siding along the back at z = -21.5.
 * Left to right: chimney, engine and boiler house, the long gin shed, the tall press house, the bale
 * platform by the siding; in front the cotton yard, the weighbridge and the manager's bungalow.
 */
type Win = [V, number, number];

export const ginMill: BuildingDef = {
  id: 'gin-mill',
  name: 'Cotton gin and press',
  style: 'Raj industrial',
  date: 'late nineteenth century',
  summary:
    'Raw cotton comes in on bullock carts; clean fibre, squeezed hard into bales, goes out by rail. In between, steam turns rows of gins that tear the seed from the lint, and a press as high as a house packs it. The railway made this pay: a loose cartload fills a wagon with air, a pressed bale does not. ' +
    'In 1911 there were ten such gins and presses in the district, most of them at Kosi, and two in Mathura city employing 130 and 112 hands. The work was seasonal, from the picking in autumn to the spring, and many hands were paid by the day.',
  materials: ['machine-pressed red brick in lime mortar', 'corrugated iron', 'iron columns and trusses', 'cast-iron machinery from Lancashire or Bombay agents', 'tile on the bungalow'],
  modelledOn:
    'A general example of the ginning and pressing mills of the upper Doab. The district gazetteer of 1911 gives the numbers of mills and hands and calls some of them of old standing, without dates, so no founding year is claimed here.',
  influences: ['cotton-cloth', 'railway'],
  revisions: [
    { year: 1938, note: 'By the late 1930s mains current was replacing steam in many mills. Here electric motors drive the gins, the engine has been sold and the chimney is cold, and a flour and oil mill in reinforced concrete stands beside the press.' },
    { year: 1980, note: 'By about 1980 the ginning had stopped. The sheds are let as godowns (warehouses) behind steel shutters, lorries stand where the cotton was heaped, and small trees grow from the brickwork.' },
  ],
  lookFor: [
    { label: 'Chimney', note: 'Square and tapering, 25 m of brick, to pull a draught through the boiler fire. For decades it was among the tallest things in town.', at: [-28, 25.6, 5] },
    { label: 'Gin shed', note: 'A long brick hall for a double row of machines, with a raised iron ridge to let out heat and flying lint.', at: [-12, 9.7, -8] },
    { label: 'Press house', note: 'The baling press needs height above and a pit below, so it has a tower of its own.', at: [9.5, 14.6, -8.5] },
    { label: 'Cotton yard', note: 'Heaps of raw cotton (kapas) wait on a paved floor. A spark would take the lot, so fires and pipes were forbidden.', at: [-6, 3.0, 9] },
    { label: 'Railway siding', note: 'Bales are rolled straight from the platform into goods wagons.', at: [20, 1.9, -17.2] },
  ],
  build(b) {
    const later = b.since(1938), shut = b.since(1980);
    const brick = P.rajBrick, trim = tint(P.buffSandstone, 0.02), iron = shut ? mix(P.giSheet, P.giSheetRust, 0.55) : P.giSheet;
    ground(b, [[-30.6, -19.4], [30.6, -19.4], [30.6, 24.6], [-30.6, 24.6]], mix(P.dungFloor, P.brickRed, 0.15));

    // ---- the gin shed, 30 x 13, a ventilator along its ridge
    const G = { x: -12, z: -8, w: 30, d: 13, h: 5.4 };
    b.box(G.w + 0.3, 0.7, G.d + 0.3, tint(brick, -0.05), { at: [G.x, 0, G.z] });
    b.box(G.w, G.h, G.d, brick, { at: [G.x, 0, G.z] });
    const gx = Array.from({ length: 7 }, (_, i) => G.x - 12.6 + i * 4.2);
    const pil: Bx[] = [];
    for (const s of [1, -1]) for (let i = 0; i < 8; i++) pil.push([G.x - 14.7 + i * 4.2, 0, G.z + (s * G.d) / 2, 0.6, G.h - 0.3, 0.36]);
    for (const s of [1, -1]) for (const u of [-6.2, -2.1, 2.1, 6.2]) pil.push([G.x + (s * G.w) / 2, 0, G.z + u, 0.36, G.h - 0.3, 0.6]);
    boxes(b, pil, tint(brick, 0.02));
    boxes(b, [[G.x, G.h - 0.35, G.z, G.w + 0.45, 0.35, G.d + 0.45], [G.x, 0.7, G.z, G.w + 0.4, 0.12, G.d + 0.4]], trim);
    b.gable(G.w, G.d, 3.0, iron, { at: [G.x, G.h, G.z], overhang: 0.45, thick: 0.1, wall: brick });
    b.box(20, 1.0, 1.7, tint(iron, -0.12), { at: [G.x, G.h + 2.55, G.z] });
    b.gable(20, 1.9, 0.55, iron, { at: [G.x, G.h + 3.55, G.z], overhang: 0.3, thick: 0.08 });
    const doors = [3, 5];
    windows(b, gx.filter((_, i) => i > 1 && !doors.includes(i)).map((x) => [[x, 1.5, G.z + G.d / 2], 1.7, 2.6] as Win), '+z', trim);
    windows(b, gx.map((x) => [[x, 1.5, G.z - G.d / 2], 1.7, 2.6] as Win), '-z', trim);
    windows(b, [-4.1, 4.1].map((u) => [[G.x - G.w / 2, 1.5, G.z + u], 1.5, 2.6] as Win), '-x', trim);
    for (const i of doors) {
      b.panel(2.7, 3.6, trim, { at: [gx[i], 0, G.z + G.d / 2], facing: '+z', shape: 'segmental', depth: 0.05 });
      b.panel(2.2, 3.3, shut ? P.steel : P.doorGreen, { at: [gx[i], 0, G.z + G.d / 2], facing: '+z', shape: shut ? 'rect' : 'segmental', depth: 0.1 });
    }
    b.panel(1.6, 1.6, trim, { at: [G.x - G.w / 2, G.h + 0.5, G.z], facing: '-x', shape: 'circle', depth: 0.05 });
    b.panel(1.2, 1.2, P.windowDark, { at: [G.x - G.w / 2, G.h + 0.7, G.z], facing: '-x', shape: 'circle', depth: 0.08 });

    // ---- the engine and boiler house in front of its left end, and the chimney
    const E = { x: -21.5, z: 4.6, w: 9.4, d: 11.6, h: 5.8 };
    b.box(E.w, E.h, E.d, brick, { at: [E.x, 0, E.z] });
    boxes(b, [[E.x, E.h - 0.35, E.z, E.w + 0.3, 0.35, E.d + 0.3], [E.x, 0.7, E.z, E.w + 0.2, 0.12, E.d + 0.2]], trim);
    b.gable(E.w, E.d, 2.4, iron, { at: [E.x, E.h, E.z], ridge: 'z', overhang: 0.4, thick: 0.1, wall: brick });
    // tall round-headed windows show the engine off: it was the mill's pride
    for (const u of [-2.7, 2.7]) b.window(1.6, 3.6, { at: [E.x + u, 1.2, E.z + E.d / 2], facing: '+z', shape: 'round', frame: trim, bars: [2, 3] });
    b.panel(2.0, 3.3, trim, { at: [E.x, 0, E.z + E.d / 2], facing: '+z', shape: 'round', depth: 0.05 });
    b.panel(1.6, 3.0, P.doorGreen, { at: [E.x, 0, E.z + E.d / 2], facing: '+z', shape: 'round', depth: 0.1 });
    b.window(1.3, 1.3, { at: [E.x, 6.1, E.z + E.d / 2], facing: '+z', shape: 'circle', frame: trim });
    windows(b, [-1.6, 1.6, 4.4].map((u) => [[E.x + E.w / 2, 1.4, E.z + u], 1.4, 2.8] as Win), '+x', trim);
    b.panel(2.4, 2.8, 0x2b2422, { at: [E.x - E.w / 2, 0, E.z - 2.6], facing: '-x' });
    const C: V = [-28, 0, 5];
    b.box(3.2, 3.4, 3.2, brick, { at: C });
    b.box(3.4, 0.3, 3.4, trim, { at: [C[0], 3.4, C[2]] });
    b.cyl(1.7, 20.3, tint(brick, 0.01), { at: [C[0], 3.7, C[2]], rTop: 1.0, segs: 4, rotY: Math.PI / 4 });
    b.cyl(1.16, 0.4, trim, { at: [C[0], 22.4, C[2]], segs: 4, rotY: Math.PI / 4 });
    b.cyl(1.05, 1.1, brick, { at: [C[0], 23.9, C[2]], rTop: 1.4, segs: 4, rotY: Math.PI / 4 });
    b.cyl(1.0, 0.05, 0x1f1c1a, { at: [C[0], 25.0, C[2]], segs: 4, rotY: Math.PI / 4 });
    b.box(1.4, 1.2, 1.4, brick, { at: [-26.3, 0, 3.0] });
    if (!later) {
      smoke(b, [C[0], 25.1, C[2]], 1.3, 0x77736d, 5);
      heap(b, -28.6, -0.4, 1.4, 1.1, 0x2b2928, { sz: 1.4 });
    }

    // ---- the press house
    const R = { x: 9.5, z: -8.5, w: 9.4, d: 10, h: 11.6 };
    b.box(R.w, R.h, R.d, tint(brick, -0.02), { at: [R.x, 0, R.z] });
    const rp: Bx[] = [];
    for (const s of [1, -1]) { for (const u of [-4.45, 4.45]) rp.push([R.x + u, 0, R.z + (s * R.d) / 2, 0.7, R.h, 0.3]); for (const u of [-4.7, 4.7]) rp.push([R.x + (s * R.w) / 2, 0, R.z + u, 0.3, R.h, 0.7]); }
    boxes(b, rp, brick);
    boxes(b, [5.4, 8.6, 11.25].map((y) => [R.x, y, R.z, R.w + 0.36, 0.3, R.d + 0.36] as Bx), trim);
    b.gable(R.w, R.d, 2.6, iron, { at: [R.x, R.h, R.z], ridge: 'z', overhang: 0.45, thick: 0.1, wall: brick });
    for (const [f, s] of [['+z', 1], ['-z', -1]] as const) windows(b, [6.2, 9.2].flatMap((y) => [-2.6, 2.6].map((u) => [[R.x + u, y, R.z + (s * R.d) / 2], 1.3, 1.6] as Win)), f, trim);
    windows(b, [[[R.x + R.w / 2, 6.2, R.z - 2.4], 1.3, 1.6], [[R.x + R.w / 2, 6.2, R.z + 2.4], 1.3, 1.6], [[R.x + R.w / 2, 9.2, R.z], 1.3, 1.6]], '+x', trim);
    for (const [f, s] of [['+z', 1], ['-z', -1]] as const) b.panel(3.2, 3.8, shut ? P.doorBlue : P.oakDark, { at: [R.x, 0, R.z + (s * R.d) / 2], facing: f, shape: 'segmental', depth: 0.09 });
    bars(b, [[[R.x, 12.4, R.z + 4.8], [R.x, 12.4, R.z + 7.0], 0.26], [[R.x, 12.4, R.z + 6.6], [R.x, 9.4, R.z + 6.6], 0.05]], P.iron);
    // the gallery that carries clean cotton across from the gins
    b.box(1.9, 2.2, 2.2, iron, { at: [3.9, 3.2, -8.5] });

    // ---- the siding, the bale platform and its roof
    track(b, -31, 31, -21.5, 1.0);
    b.box(18, 0.95, 5.4, tint(brick, -0.03), { at: [20.5, 0, -16.7] });
    b.box(18.2, 0.12, 5.6, P.kotaStone, { at: [20.5, 0.95, -16.7] });
    posts(b, [12.6, 17.8, 23.2, 28.4].flatMap((x) => [[x, -18.6], [x, -14.8]] as [number, number][]), 3.3, 0.09, P.castIron, { y: 1.05 });
    b.gable(17.4, 5.2, 1.1, iron, { at: [20.5, 4.3, -16.7], overhang: 0.5, thick: 0.08, wall: iron });
    const bale: Bx[] = [];
    if (!shut) for (let i = 0; i < 4; i++) for (let k = 0; k < (i === 3 ? 1 : 2); k++) for (const z of [-17.6, -16.2]) bale.push([14.6 + i * 2.6, 1.07 + k * 0.72, z, 1.5, 0.68, 1.1]);
    b.loose(() => {
      boxes(b, bale, P.gobarPlaster);
      boxes(b, bale.flatMap(([x, y, z, w, h, d]) => [-0.45, 0, 0.45].map((u) => [x + u, y, z, 0.05, h + 0.02, d + 0.04] as Bx)), P.iron, { jitter: false });
    });
    if (!shut) for (const x of [-8, 0]) {
      b.loose(() => {
        boxes(b, [[x, 1.0, -21.5, 6.4, 0.25, 2.2], [x, 1.25, -21.5, 6.2, 2.0, 2.2]], x ? P.brickDark : tint(P.brickDark, -0.05));
        b.vault(2.4, 6.4, P.cladGrey, { at: [x, 3.25, -21.5], axis: 'x', squash: 0.3, segs: 6 });
        panes(b, [[[x, 1.35, -20.4], 1.6, 1.8]], '+z', P.oakDark);
        for (const u of [-1.9, 1.9]) b.log(0.42, 1.1, P.castIron, { at: [x + u, 0.24, -21.5], axis: 'z', segs: 8 });
      });
    }

    // ---- the cotton yard
    b.box(23, 0.14, 13, mix(brick, P.limewashOld, 0.35), { at: [-4.5, 0.02, 9.4] });
    if (!shut) {
      for (const [x, z, r, h, sx] of [[-9.5, 7.6, 3.4, 2.5, 1.25], [-1.4, 9.6, 3.9, 2.9, 1.1], [-10.2, 13.4, 2.4, 1.6, 1.2], [4.2, 6.2, 2.0, 1.3, 1.1]] as [number, number, number, number, number][]) heap(b, x, z, r, h, P.whitewash, { y: 0.14, n: 11, sx });
      bullockCart(b, [3.4, 0.16, 13.2], Math.PI, { load: P.whitewash });
    }

    // ---- weighbridge and its hut by the gate
    b.box(3.0, 0.12, 5.4, P.oakSilver, { at: [9.5, 0.04, 17.2] });
    b.box(2.6, 2.6, 3.0, brick, { at: [12.9, 0, 17.2] });
    b.hip(2.6, 3.0, 0.9, P.khaprail, { at: [12.9, 2.6, 17.2], overhang: 0.35 });
    windows(b, [[[11.6, 1.0, 17.2], 1.2, 1.1]], '-x', trim);
    b.panel(0.8, 1.9, P.doorGreen, { at: [12.9, 0, 18.7], facing: '+z' });

    // ---- the manager's bungalow
    const M = { x: 22.6, z: 14, w: 8.6, d: 7.2, h: 3.7 };
    b.box(M.w + 4.4, 0.5, M.d + 4.4, tint(brick, 0.02), { at: [M.x, 0, M.z] });
    b.box(M.w, M.h, M.d, P.pwdYellow, { at: [M.x, 0.5, M.z] });
    const vp: [number, number][] = [];
    for (const s of [1, -1]) { for (const u of [-6.1, -3.05, 0, 3.05, 6.1]) vp.push([M.x + u, M.z + s * 5.4]); for (const v of [-1.8, 1.8]) vp.push([M.x + s * 6.1, M.z + v]); }
    boxes(b, vp.map(([x, z]) => [x, 0.5, z, 0.36, 2.5, 0.36] as Bx), P.limewash);
    // a lower tiled skirt over the veranda, the main roof above it
    new Bag().quad([M.x - 6.7, 2.85, M.z + 6], [M.x + 6.7, 2.85, M.z + 6], [M.x + 4.3, 3.9, M.z + 3.6], [M.x - 4.3, 3.9, M.z + 3.6]).quad([M.x + 6.7, 2.85, M.z - 6], [M.x - 6.7, 2.85, M.z - 6], [M.x - 4.3, 3.9, M.z - 3.6], [M.x + 4.3, 3.9, M.z - 3.6])
      .quad([M.x + 6.7, 2.85, M.z + 6], [M.x + 6.7, 2.85, M.z - 6], [M.x + 4.3, 3.9, M.z - 3.6], [M.x + 4.3, 3.9, M.z + 3.6]).quad([M.x - 6.7, 2.85, M.z - 6], [M.x - 6.7, 2.85, M.z + 6], [M.x - 4.3, 3.9, M.z + 3.6], [M.x - 4.3, 3.9, M.z - 3.6]).put(b, P.khaprail);
    b.hip(M.w, M.d, 1.9, tint(P.khaprail, -0.02), { at: [M.x, 4.2, M.z], overhang: 0.45 });
    b.panel(1.2, 2.3, P.doorGreen, { at: [M.x, 0.5, M.z + 3.6], facing: '+z' });
    panes(b, [-2.8, 2.8].map((u) => [[M.x + u, 1.1, M.z + 3.6], 1.0, 1.6] as Win), '+z', P.doorGreen);
    panes(b, [-2.8, 0, 2.8].map((u) => [[M.x + u, 1.1, M.z - 3.6], 1.0, 1.6] as Win), '-z', P.doorGreen);
    panes(b, [[[M.x + 4.3, 1.1, M.z], 1.0, 1.6]], '+x', P.doorGreen); panes(b, [[[M.x - 4.3, 1.1, M.z], 1.0, 1.6]], '-x', P.doorGreen);
    b.stairs(2.2, 0.5, 0.9, 3, P.kotaStone, { at: [M.x, 0, M.z + 6.2] });

    // ---- the wall, the gate, trees
    const gate = [1.4, 6.6], wh = 2.0;
    const W: Bx[] = [[(-30.6 + gate[0]) / 2, 0, 24.5, gate[0] + 30.6, wh, 0.35], [(30.6 + gate[1]) / 2, 0, 24.5, 30.6 - gate[1], wh, 0.35], [-30.6, 0, 2.6, 0.35, wh, 43.6], [30.6, 0, 2.6, 0.35, wh, 43.6]];
    boxes(b, W, brick);
    boxes(b, W.map(([x, , z, w, , d]) => [x, wh, z, w + 0.12, 0.12, d + 0.12]), trim);
    boxes(b, gate.map((x) => [x, 0, 24.5, 0.9, 3.0, 0.9]), brick); boxes(b, gate.map((x) => [x, 3.0, 24.5, 1.1, 0.25, 1.1]), trim);
    b.sym((s) => b.box(2.2, 2.1, 0.08, P.iron, { at: [4 + s * 2.6, 0.1, 23.3], rotY: s * 1.4 }));
    boxes(b, [[1.4, 3.25, 24.5, 0.3, 0.42, 0.3]], P.windowLit, { jitter: false }); b.light([2, 0, 24], 4.5, 0xffc070);
    neem(b, 11, [27.8, 0, 5.4], { seed: 3 }); neem(b, 9.5, [15.2, 0, 22.2], { seed: 8 }); neem(b, 10, [-27.6, 0, 19.6], { seed: 12 });

    b.collider(G.w, G.d, { at: [G.x, 0, G.z] }); b.collider(E.w, E.d, { at: [E.x, 0, E.z] }); b.collider(3.4, 3.4, { at: C }); b.collider(R.w, R.d, { at: [R.x, 0, R.z] });
    b.collider(18, 5.4, { at: [20.5, 0, -16.7] }); b.collider(M.w, M.d, { at: [M.x, 0, M.z] }); b.collider(2.6, 3, { at: [12.9, 0, 17.2] });
    for (const [x, , z, w, , d] of W) b.collider(w, d, { at: [x, 0, z] });

    // ================= 1938: the concrete flour and oil mill, and the current that drives it
    if (later) {
      const F = { x: 22.4, z: -5, w: 9.6, d: 8, h: 10 }, cem = mix(P.cream, P.rccGrey, 0.3);
      b.box(F.w, F.h, F.d, cem, { at: [F.x, 0, F.z], jitter: false });
      boxes(b, [[F.x, F.h, F.z, F.w + 0.3, 0.6, F.d + 0.3], ...[3.1, 6.3, 9.3].map((y) => [F.x, y, F.z, F.w + 0.8, 0.14, F.d + 0.8] as Bx), [F.x + 3.2, F.h + 0.5, F.z - 2, 2.6, 2.4, 2.8]], tint(cem, -0.05), { jitter: false });
      boxes(b, [-0.5, 0, 0.5].map((u) => [F.x + u, 3.3, F.z + F.d / 2 + 0.3, 0.16, 8.6, 0.6] as Bx), tint(cem, 0.05), { jitter: false });
      for (const [f, s] of [['+z', 1], ['-z', -1]] as const) windows(b, [1.2, 4.2, 7.4].flatMap((y) => [-3, 3].map((u) => [[F.x + u, y, F.z + (s * F.d) / 2], 2.1, 1.4] as Win)), f, P.doorGreen);
      windows(b, [1.2, 4.2, 7.4].flatMap((y) => [-2, 2].map((u) => [[F.x + F.w / 2, y, F.z + u], 1.6, 1.4] as Win)), '+x', P.doorGreen);
      b.panel(1.7, 2.5, P.doorGreen, { at: [F.x, 0, F.z + F.d / 2], facing: '+z' });
      bars(b, [[[16.6, 0, 1.2], [16.6, 8, 1.2], 0.2], [[15.6, 7.4, 1.2], [17.6, 7.4, 1.2], 0.12], [[15.8, 7.55, 1.2], [14.2, 9.5, -4.2], 0.04], [[17.4, 7.55, 1.2], [20.0, 9.0, -1.0], 0.04]], P.steel, { jitter: false });
      b.box(1.0, 1.2, 0.8, P.cladGrey, { at: [16.6, 4.2, 1.6], jitter: false });
      boxes(b, [[17.4, 3.6, -1.2, 0.24, 0.24, 0.2], [2.6, 4.0, -1.3, 0.24, 0.24, 0.2]], P.windowLit, { jitter: false });
      b.light([17.4, 0, 0.5], 5, 0xffe0b0); b.light([2.6, 0, 1], 6, 0xffe0b0);
      b.collider(F.w, F.d, { at: [F.x, 0, F.z] });
    }
    // ================= 1980: shut, and let as godowns
    if (shut) {
      sign(b, 5.4, 1.2, P.hoardingYellow, P.hoardingRed, [gx[3], 3.9, G.z + G.d / 2 + 0.25]);
      sign(b, 4.4, 1.1, P.tarpBlue, P.white, [gx[5], 3.9, G.z + G.d / 2 + 0.25]);
      lorry(b, P.hoardingRed, P.saffron, [-8, 0.16, 6.6], 0.25, { load: P.gobarPlaster });
      lorry(b, P.doorBlue, P.cladGreen, [2.4, 0.16, 8.8], Math.PI + 0.1);
      b.loose(() => boxes(b, [[-14.6, 0.16, 11.6, 2.4, 1.4, 1.8], [-14.4, 1.56, 11.6, 1.8, 0.8, 1.6]], P.tarpBlue, { jitter: false }));
      b.tree(2.4, { at: [C[0] + 0.6, 3.6, C[2] + 1.3], kind: 'bush', jitter: false });
      b.tree(1.6, { at: [-20.4, 2.1, 24.5], kind: 'bush', jitter: false });
      b.tree(4.5, { at: [-29, 0, -11], kind: 'round', jitter: false });
    }
  },
};
