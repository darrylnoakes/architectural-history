import { P, lamp, mix, pine, tint, utilityPole, type Builder, type BuildingDef } from '@ah/kit';
import { HX, HZ, LINE, archSashes, bales, boxes, compartmentCoach, goodsVan, mainLine, people, platform, platformSign, clock, quad, rickshaw, soup, tankEngine, wallRects, type Bx } from './shared';

/*
 * The first station on the main line. The town is at +Z; the two tracks run along X behind the
 * building, straight through the plot (see LINE in shared.ts). The platform beside the building is z -2.95
 * to 0, the one across the line z -12.6 to -9.85, joined by an iron footbridge at x = 12.
 */
const X0 = -13.5, X1 = 8.5; // the main building
const Z0 = 0.3, Z1 = 6.7;
const EAVE = 3.7;
const PLAT = 0.85;

/** The iron footbridge: two flights of steps along the platforms and a lattice span between them. */
function footbridge(b: Builder, x: number, iron: number): void {
  const zn = -1.0, zf = -11.5, top = 5.7, w = 1.7;
  const steps: Bx[] = [], rail: number[] = [], post: Bx[] = [];
  const n = 18, run = 0.36;
  const L = n * run;
  for (const z of [zn, zf]) {
    for (let i = 0; i < n; i++) steps.push([x + w / 2 + L - (i + 0.5) * run, PLAT + ((i + 1) * (top - PLAT)) / n - 0.1, z, run + 0.04, 0.1, w - 0.1]);
    for (const s of [-1, 1]) {
      const zz = z + (s * w) / 2;
      b.beam([x + w / 2 + L, PLAT + 0.05, zz], [x + w / 2, top - 0.08, zz], 0.08, 0.34, iron);
      b.beam([x + w / 2 + L, PLAT + 1.15, zz], [x + w / 2, top + 1.0, zz], 0.07, 0.07, iron);
      for (let i = 1; i < 9; i++) {
        const k = i / 9;
        post.push([x + w / 2 + L * (1 - k), PLAT + (top - PLAT) * k, zz, 0.04, 1.05, 0.04]);
      }
      for (const sx of [-1, 1]) post.push([x + (sx * w) / 2, 0, zz, 0.16, top + 1.1, 0.16]);
      post.push([x + w / 2 + L * 0.5, 0, zz, 0.13, (PLAT + top) / 2 - 0.1, 0.13], [x + w / 2 + L, PLAT, zz, 0.1, 1.2, 0.1]);
    }
    // the closed end of the landing
    post.push([x - w / 2, top + 1.0, z, 0.07, 0.07, w], [x - w / 2, top + 0.45, z, 0.05, 0.05, w]);
  }
  // the span: a floor and two lattice girders as high as the handrail
  steps.push([x, top - 0.1, (zn + zf) / 2, w, 0.1, zn - zf + w]);
  const za = zn - w / 2, zb = zf + w / 2;
  for (const s of [-1, 1]) {
    const xx = x + (s * w) / 2;
    post.push([xx, top - 0.22, (za + zb) / 2, 0.1, 0.2, za - zb], [xx, top + 1.0, (za + zb) / 2, 0.1, 0.12, za - zb]);
    const m = 8;
    for (let i = 0; i < m; i++) {
      const a = zb + ((za - zb) * i) / m, c = zb + ((za - zb) * (i + 1)) / m;
      for (const [ya, yb] of [[top, top + 1.02], [top + 1.02, top]]) quad(rail, [xx, ya - 0.04, a], [xx, yb - 0.04, c], [xx, yb + 0.04, c], [xx, ya + 0.04, a]);
    }
  }
  boxes(b, steps, P.sugiBoard, { under: true });
  boxes(b, post, iron, { under: true });
  soup(b, rail, iron);
}

export const throughStation: BuildingDef = {
  id: 'through-station',
  name: 'Main-line station',
  style: 'Meiji government railway, timber',
  date: '1889',
  summary:
    'On 1 July 1889 the last gap in the main line, along the east side of the lake, was closed, and trains ran through from Tokyo to Kobe. The town’s new station was not at the harbour but on the far side of the old town, where the line could run straight, and the streets began to grow towards it. ' +
    'It is a railway-office design carried out by local carpenters: a long timber building with boards laid sideways like an English shed, glass windows, a clock, and an ordinary Japanese tiled roof. Such stations went up by the hundred, each much like the last. ' +
    'The lake steamers lost their passengers at once; goods took a little longer.',
  materials: ['painted weatherboards', 'grey pantiles', 'glass', 'wrought iron', 'brick and stone platforms'],
  modelledOn: 'Generic: the small timber stations of the government railway in the 1880s and 1890s. The line through Hikone opened on 1 July 1889; the footbridge, goods shed and water tower stand for equipment added over the first twenty years or so',
  influences: ['railway', 'giyofu'],
  lookFor: [
    { label: 'Weatherboards', note: 'Overlapping boards laid sideways and painted, a cheap foreign way of building a wall. Japanese houses had lapped boards too, but left them bare or blackened and held them with upright strips.', at: [-10.8, 1.2, Z1 + 0.2] },
    { label: 'Porch', note: 'A gabled porch on posts where rickshaws set their passengers down out of the rain; the clock over it kept a time that, since 1888, had been the same all over Japan.', at: [-3.0, 4.6, 9.0] },
    { label: 'Platform awning', note: 'A lean-to roof on slender posts, so that luggage and travellers stayed dry as far as the edge of the train.', at: [-8.0, 3.7, -1.6] },
    { label: 'Iron footbridge', note: 'Steps and a riveted lattice span carry passengers over the line to the trains going the other way.', at: [12.0, 6.6, -6.4] },
    { label: 'Water tower', note: 'A tank on a brick base, kept high so that a steam engine’s tanks could be filled in a few minutes.', at: [-18.6, 6.0, 3.4] },
  ],
  build(b) {
    const paint = mix(P.cladGreen, P.sidingGrey, 0.62); // grey-green
    const trim = P.giyofuWhite;
    const iron = mix(P.castIron, P.cladGreen, 0.25);
    const earth = mix(P.gravel, P.earth, 0.45);
    const W = X1 - X0, D = Z1 - Z0, xc = (X0 + X1) / 2, zc = (Z0 + Z1) / 2;

    // ---- the line, the platforms, the ground
    mainLine(b);
    const brick = mix(P.brickRed, P.brickDark, 0.3);
    platform(b, -HX, HX, LINE.near.edge, LINE.near.back, PLAT, { top: earth, face: brick, coping: P.granite, edges: ['-z'] });
    platform(b, -HX, HX, LINE.far.back, LINE.far.edge, PLAT, { top: earth, face: brick, coping: P.granite, edges: ['+z'] });
    b.box(HX * 2, 0.04, HZ, earth, { at: [0, 0, HZ / 2], jitter: false });

    // ---- the building
    b.box(W + 0.2, 0.4, D + 0.2, brick, { at: [xc, 0, zc] });
    b.box(W, EAVE - 0.4, D, paint, { at: [xc, 0.4, zc] });
    // the laps of the boards, as thin shadow lines; corner posts and a frieze in white
    const lap: Bx[] = [];
    for (let y = 0.7; y < EAVE - 0.3; y += 0.3) lap.push([xc, y, zc, W + 0.05, 0.035, D + 0.05]);
    boxes(b, lap, tint(paint, -0.12));
    const f: Bx[] = [];
    for (const x of [X0, -5.6, -0.4, X1]) for (const z of [Z0, Z1]) f.push([x, 0.4, z, 0.2, EAVE - 0.4, 0.2]);
    for (const z of [Z0, Z1]) f.push([xc, EAVE - 0.3, z, W + 0.15, 0.3, 0.16]);
    for (const x of [X0, X1]) f.push([x, EAVE - 0.3, zc, 0.16, 0.3, D + 0.1]);
    boxes(b, f, trim);
    // sashes and doors
    type R = [number, number, number, number];
    const sash = (us: number[], z: number, face: '+z' | '-z') => {
      const r: R[] = us.map((u) => [face === '+z' ? u : -u, 1.25, 1.15, 1.7]);
      archSashes(b, r, [0, 0, z], face, { surround: trim, margin: 0.12, frame: trim, pane: P.windowDark });
    };
    sash([-12.2, -10.1, -8.0, 2.0, 4.2, 6.4], Z1, '+z');
    sash([-12.2, -10.1, 4.6, 6.8], Z0, '-z');
    for (const x of [X0, X1]) archSashes(b, [[-1.5, 1.25, 1.15, 1.7], [1.5, 1.25, 1.15, 1.7]], [x, 0, zc], x < 0 ? '-x' : '+x', { surround: trim, margin: 0.12, frame: trim, pane: P.windowDark });
    // the ticket hall in the middle: wide glazed doors to the street and to the platform, open
    for (const [z, face] of [[Z1, '+z'], [Z0, '-z']] as const) {
      const at: [number, number, number] = [-3.0, 0, z];
      wallRects(b, [[0, 0.42, 4.6, 2.75]], trim, at, face, 0.05);
      wallRects(b, [[0, 0.42, 2.2, 2.1]], P.black, at, face, 0.07);
      wallRects(b, [[-1.65, 1.3, 0.95, 1.2], [1.65, 1.3, 0.95, 1.2], [-1.65, 2.6, 0.95, 0.42], [0, 2.6, 2.2, 0.42], [1.65, 2.6, 0.95, 0.42]], P.windowDark, at, face, 0.075);
    }
    wallRects(b, [[-1.6, 0.42, 1.0, 2.1], [6.2, 0.42, 1.0, 2.1]], P.sugiBoard, [0, 0, Z0], '-z', 0.05);

    // ---- the roof: a long plain gable of pantiles, louvred vents in the gable ends, one brick chimney
    const roof = { form: 'xuanshan' as const, overhang: 0.75, verge: 0.55, sag: 0.04 };
    b.curvedRoof(W, D, 2.2, P.ibushiTile, { at: [xc, EAVE, zc], ...roof, ridgeEnds: 'oni', ridgeH: 0.32, ridgeW: 0.28, ridgeColor: P.ibushiTileOld, wall: paint, barge: trim, bargeH: 0.24, gegyo: false, segs: 2 });
    for (const x of [X0, X1]) b.panel(1.0, 0.9, trim, { at: [x, EAVE + 0.5, zc], facing: x < 0 ? '-x' : '+x', shape: 'round', depth: 0.06 });
    b.box(0.6, 1.7, 0.6, brick, { at: [5.2, EAVE + 1.4, zc - 0.7] });
    b.box(0.76, 0.14, 0.76, P.granite, { at: [5.2, EAVE + 3.05, zc - 0.7] });

    // ---- the porch
    const pz = 9.0;
    const porch: Bx[] = [];
    for (const x of [-5.5, -0.5]) for (const z of [pz, 7.2]) porch.push([x, 0.1, z, 0.22, 3.1, 0.22]);
    porch.push([-3.0, 3.0, pz, 5.4, 0.26, 0.2], [-5.5, 3.0, 7.9, 0.2, 0.26, 2.4], [-0.5, 3.0, 7.9, 0.2, 0.26, 2.4]);
    boxes(b, porch, trim, { under: true });
    for (const s of [-1, 1]) b.beam([-3.0 + s * 2.4, 2.4, pz], [-3.0 + s * 1.7, 3.05, pz], 0.12, 0.12, trim);
    b.box(6.0, 0.16, 3.2, P.granite, { at: [-3.0, 0, 8.2] });
    b.chidori(5.4, 3.4, 1.35, P.ibushiTile, { at: [-3.0, 3.26, 7.9], facing: '+z', barge: trim, gegyo: false, wall: paint, sag: 0.05, recess: 0.3, ridge: P.ibushiTileOld });
    clock(b, 0.62, [-3.0, 3.45, 9.33], '+z');
    b.box(3.4, 0.55, 0.08, P.hinokiAged, { at: [-3.0, 2.42, pz + 0.12] });
    wallRects(b, [-0.9, 0, 0.9].map((u) => [u, 2.54, 0.55, 0.32]), P.black, [-3.0, 0, pz + 0.16], '+z', 0.02);

    // ---- the awning along the platform
    const ax0 = X0 - 1.0, ax1 = X1 + 1.0;
    b.beam([(ax0 + ax1) / 2, 3.42, Z0], [(ax0 + ax1) / 2, 3.05, -2.75], ax1 - ax0, 0.1, mix(P.tinRoof, P.sugiBoard, 0.35));
    const aw: Bx[] = [];
    for (let i = 0; i <= 8; i++) aw.push([ax0 + 0.4 + (i * (ax1 - ax0 - 0.8)) / 8, PLAT, -2.15, 0.14, 2.2, 0.14]);
    aw.push([(ax0 + ax1) / 2, 2.88, -2.15, ax1 - ax0, 0.2, 0.12]);
    boxes(b, aw, trim, { under: true });
    boxes(b, [[-9.5, PLAT, -0.3, 2.4, 0.42, 0.45], [2.4, PLAT, -0.3, 2.4, 0.42, 0.45]], P.sugiBoard);
    platformSign(b, 10.4 - 1.2, PLAT + 0.03, -0.9, { w: 1.9, ink: P.black });
    platformSign(b, -4.0, PLAT + 0.03, -11.8, { w: 1.9, ink: P.black });
    b.collider(W, D, { at: [xc, 0, zc] });

    // ---- across the line: a small open waiting shed; the footbridge
    b.group({ at: [-11.0, PLAT, -11.7] }, () => {
      b.box(6.0, 2.1, 0.1, paint, { at: [0, 0, -0.6] });
      b.sym((s) => b.box(0.1, 2.1, 1.2, paint, { at: [s * 3.0, 0, 0] }));
      boxes(b, [[-1, 0, 0.6, 0.12, 2.35, 0.12], [1, 0, 0.6, 0.12, 2.35, 0.12], [0, 0, -0.3, 5.6, 0.42, 0.42]], trim);
      b.gable(6.2, 1.5, 0.6, P.ibushiTile, { at: [0, 2.15, 0], overhang: 0.3, wall: paint, thick: 0.1 });
    });
    footbridge(b, 12.0, iron);

    // ---- the goods shed with its sliding doors, the water tower, the signal
    b.group({ at: [17.4, 0, 4.2] }, () => {
      const w = 8.0, d = 5.4, h = 3.5;
      b.box(w + 1.2, PLAT, d + 0.8, brick, { at: [0, 0, 0] });
      b.box(w, h - PLAT, d, P.yakisugi, { at: [0, PLAT, 0] });
      for (const face of ['+z', '-z'] as const) b.panel(2.6, 2.3, P.sugiBoard, { at: [face === '+z' ? -1.0 : 1.0, PLAT, face === '+z' ? d / 2 : -d / 2], facing: face, depth: 0.1 });
      b.curvedRoof(w, d, 1.7, P.ibushiTileOld, { at: [0, h, 0], form: 'xuanshan', overhang: 0.9, verge: 0.5, sag: 0, ridgeEnds: 'none', ridgeH: 0.26, wall: P.yakisugi, segs: 2 });
      bales(b, [2.2, PLAT, d / 2 + 0.05], 3, 2, 1);
      b.collider(w + 1.2, d + 0.8, { at: [17.4, 0, 4.2] }); // colliders do not follow the group
    });
    b.group({ at: [-18.6, 0, 3.4] }, () => {
      b.box(2.9, 3.4, 2.9, brick, {});
      b.box(3.2, 0.2, 3.2, P.granite, { at: [0, 3.4, 0] });
      b.panel(0.9, 1.8, P.doorGreen, { at: [0, 0.05, 1.45], facing: '+z', depth: 0.05 });
      b.box(3.0, 1.9, 3.0, iron, { at: [0, 3.6, 0] });
      const rib: Bx[] = [];
      for (const k of [-1.52, -0.5, 0.5, 1.52]) rib.push([k, 3.6, 0, 0.07, 1.95, 3.1], [0, 3.6, k, 3.1, 1.95, 0.07]);
      boxes(b, rib, tint(iron, 0.06));
      b.log(0.12, 2.6, iron, { at: [0, 3.3, -2.4], axis: 'z', segs: 6 });
      b.box(0.24, 1.2, 0.24, P.rushMat, { at: [0, 2.2, -3.6] });
    });
    b.collider(3.0, 3.0, { at: [-18.6, 0, 3.4] }); // colliders do not follow a group
    b.box(0.2, 6.6, 0.2, P.white, { at: [-20.6, 0, -2.3] });
    b.box(1.3, 0.26, 0.06, P.doorRed, { at: [-20.0, 5.9, -2.2] });
    b.box(0.22, 0.2, 0.2, P.windowLit, { at: [-20.75, 5.75, -2.3] });

    // ---- the train on the far line; people; rickshaws waiting for it
    const tz = LINE.tracks[1];
    tankEngine(b, -20.6, tz);
    goodsVan(b, -9.6, tz);
    compartmentCoach(b, -2.4, tz, mix(P.kawaraBrown, P.oak, 0.3), { L: 7.2, stripe: P.white });
    compartmentCoach(b, 5.6, tz, mix(P.kawaraBrown, P.oak, 0.25), { L: 7.2, stripe: P.doorRed });
    for (let i = 0; i < 4; i++) rickshaw(b, [2.6 + i * 1.7, 0.04, 9.6], 0.12 * (i % 2 ? 1 : -1));
    for (const x of [-7.4, 1.2]) lamp(b, 'gas', [x, 0.04, 9.6], 0);
    utilityPole(b, 'timber', [10.8, 0, 12.6], Math.PI / 2, { h: 7.5, wires: 4 });
    pine(b, 5.5, [-15.8, 0, 11.4], { seed: 6, rotY: 0.5 });
    pine(b, 4.2, [17.4, 0, 12.0], { seed: 9, rotY: 2.6 });
    people(b, [[-3.4, 0.16, 8.4], [-1.8, 0.04, 11.2], [3.6, 0.04, 11.4], [-7.0, PLAT, -1.4], [-6.1, PLAT, -1.7], [1.0, PLAT, -1.3], [0.4, PLAT, -11.2]], [P.black, P.norenIndigo, P.norenBrown, P.cladGrey, P.black]);
    // a low fence of sawn posts along the front, open for the road
    const fence: Bx[] = [];
    for (const [a, c] of [[-21.6, -8.6], [12.4, 21.6]]) {
      for (let x = a; x <= c + 0.01; x += 1.85) fence.push([x, 0, 14.6, 0.14, 1.0, 0.14]);
      fence.push([(a + c) / 2, 0.75, 14.6, c - a, 0.1, 0.08], [(a + c) / 2, 0.35, 14.6, c - a, 0.1, 0.08]);
    }
    boxes(b, fence, trim);
  },
};
