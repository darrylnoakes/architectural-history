import * as THREE from 'three';
import { P, mix, pine, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { block, ground, person, sash } from './shared';

/*
 * A museum in the hills (stands alone, 66 × 54 m; the visitor arrives at +Z, over a slim bridge across a
 * dug hollow 3 m deep). The hill is part of the model: a mound of earth that begins behind the front
 * wall, rises to 7 m and comes down to the ground on the other three sides, so the plot stays level. Out
 * of it stand the glazed hall under a hip-and-gable frame of steel tube, two low limestone wings with
 * earth and trees on their roofs, and, on the left, a walled court with one pine.
 */
const Q = { jitter: false } as const;
const stone = 0xe0cda6; // honey-coloured French limestone
const tube = 0xc9cdcc;
const wood = 0xc08d5c;
const FL = 1.4; // the terrace and the hall floor
const HX = 8.6, HZ0 = -9, HZ1 = 5.2; // the hall: half-width, back, front
const HW = 4.0; // its wall height over the floor
const WF = 3.2; // front face of the wings
const WT = 5.3; // top of their front walls
const CT: [number, number, number, number] = [-23.6, -14.4, -10.4, -1.6]; // the court with the pine

export const hillMuseum: BuildingDef = {
  id: 'hill-museum',
  name: 'Museum in the hill',
  style: 'Late modern, steel, glass and limestone',
  date: '1997',
  summary:
    'A private museum of ancient art in the wooded hills south-east of the lake. The law protecting the landscape limited what might be seen above the trees, so most of the building was dug into the hill and the earth and the wood put back over it. ' +
    'What does show is roof: hipped and gabled frames of steel tube and glass with the outline of an old farmhouse or temple. ' +
    'The architect, I. M. Pei, born in China and working in New York, took the approach from a Chinese tale of a fisherman who follows a stream of peach blossom through a cave and finds a hidden valley: one comes by a path, a tunnel and a bridge, and the roof appears at the end. ' +
    'His next museum of this kind, at Suzhou in 2006, takes the idea back to China.',
  materials: ['steel-tube space frame', 'glass', 'wood-coloured louvres', 'honey-coloured limestone', 'reinforced concrete', 'earth and trees'],
  modelledOn:
    'The Miho Museum near Shigaraki, Shiga (I. M. Pei with Leslie E. Robertson Associates as engineers; opened November 1997), of which this is a small echo and not a copy: the real one has 17,400 square metres, three-quarters or more of it below ground, and a bridge 120 m long.',
  influences: ['pei-miho', 'pritzker-generation'],
  lookFor: [
    { label: 'Roof of steel and glass', note: 'Tubes joined in triangles and glazed, in the hip-and-gable form (irimoya) of a Japanese hall. Nothing in it is timber, and yet the outline is known at once.', at: [0, 9.6, 1.6] },
    { label: 'Louvres', note: 'Slim bars the colour of wood hang close under the glass, showing through it, and break the sun into stripes, doing the work of reed blinds and paper screens.', at: [4.6, 7.4, 5.3] },
    { label: 'Limestone walls', note: 'Warm French limestone, the kind Pei had used at the Louvre in Paris, runs from outside to inside without a break.', at: [17, 3.6, 3.4] },
    { label: 'Buried wings', note: 'The galleries lie under terraces of earth planted with trees, so from the air there is almost nothing to see.', at: [19, 7.4, -8] },
    { label: 'Court with one pine', note: 'A walled garden of raked gravel open to the sky brings daylight into the buried rooms.', at: [-19, 3.8, -6] },
    { label: 'Suspended bridge', note: 'The deck hangs by steel cables from a leaning arch and touches the hollow below nowhere.', at: [0, 4.2, 22.2] },
  ],
  build(b) {
    // ---- the hollow and the bridge's far end
    b.dig([[-27, 11.5], [27, 11.5], [27, 23.5], [-27, 23.5]], 3, { slope: 3.4, color: P.leafDark });

    b.solid(() => { hill(b); });
    wings(b);
    hall(b);
    court(b);
    bridge(b);

    // ---- the round forecourt terrace in front of the hall, steps down to the bridge
    ground(b, -14, 14, WF + 0.2, 11.0, P.rakedGravel, 0.07);
    block(b, -9.4, 9.4, HZ1, 7.6, 0, FL, stone, Q);
    b.stairs(11, FL, 2.4, 8, tint(stone, 0.03), { at: [0, 0, 8.8] });
    b.deck(18.8, 2.4, FL, { at: [0, 0, 6.4] });
    b.sym((s) => {
      block(b, s * 7.6 - 0.9, s * 7.6 + 0.9, 7.6, 10.0, 0, 0.9, stone, Q);
      // low lamps
      b.box(0.24, 0.7, 0.24, P.iron, { at: [s * 3.6, 0, 10.6], ...Q });
      b.box(0.2, 0.18, 0.2, P.windowLit, { at: [s * 3.6, 0.7, 10.6], ...Q });
      b.light([s * 3.6, 0, 10.6], 3.4, 0xffe2b4);
      pine(b, 4.6, [s * 11.6, 0, 7.2], { seed: s > 0 ? 7 : 9, rotY: s > 0 ? 2.8 : 0.4 });
    });
    person(b, 1.6, 10.2, 1.65, P.cladBlue);
    person(b, 2.3, 10.5, 1.6, P.cladRed);

    // ---- the wood on the hill and along the sides
    const dark = [P.leafDark, P.leaf, tint(P.leafDark, 0.05)];
    const wild: [number, number, number][] = [
      [-28, -8, 6], [-26, -15, 7], [-20, -17.6, 6.4], [-13, -16, 7.4], [-5.6, -17.8, 7], [1.4, -16.6, 6.4], [8.4, -18, 7.4], [14, -13.4, 6], [20.4, -16.4, 7], [26.4, -12.6, 6.2],
      [27.8, -4.6, 5.6], [17.4, -6.6, 5], [22.8, -1.6, 4.6], [-28.6, -0.8, 5.2], [-11.4, -11.8, 5.4],
    ];
    wild.forEach(([x, z, h], i) => b.tree(h, { at: [x, height(x, z) - 0.15, z], kind: i % 4 === 1 ? 'conifer' : 'round', color: dark[i % 3] }));
    for (const [x, z, h] of [[-29.6, 9.4, 5], [29.4, 9.2, 5.4], [-23.2, 9, 4.4], [23.6, 8.8, 4.6], [-29.8, 25, 5], [29.6, 24.8, 5.2]]) b.tree(h, { at: [x, 0, z], color: dark[(x > 0 ? 1 : 2) % 3] });

    b.collider(17.8, HZ1 - HZ0, { at: [0, 0, (HZ0 + HZ1) / 2] });
    b.sym((s) => b.collider(22.6, 27, { at: [s * 20, 0, -10.2] }));
    b.collider(18, 14, { at: [0, 0, -17] });
  },
};

/** Height of the mound at (x, z): the roof terraces behind the front walls, rising to the back and falling to the edges. */
function height(x: number, z: number): number {
  const ease = (t: number) => { const u = Math.min(1, Math.max(0, t)); return u * u * (3 - 2 * u); };
  const side = ease((32.4 - Math.abs(x)) / 6.5);
  const back = ease((z + 26.4) / 8.5);
  const crest = WT - 0.1 + 1.9 * ease((-z - 2) / 11) + 0.35 * Math.sin(x * 0.31 + 1) * ease((-z - 5) / 6);
  return Math.max(0, crest * Math.min(side, 1) * back);
}

/** The mound: a mesh of turf over the galleries, open where the hall and the court stand. */
function hill(b: Builder): void {
  const xs = [-32.4, -30.6, -28.6, -26, -23.6, -21.3, -19, -16.7, -14.4, -11.6, -9.2, -4.6, 0, 4.6, 9.2, 12, 15, 18, 21, 24, 26.4, 28.6, 30.6, 32.4];
  const zs = [-26.4, -24.2, -22, -19.6, -17, -14.4, -12, -10.4, -7.4, -4.4, -1.6, 0.6, WF - 0.2];
  const turf: number[] = [], shade: number[] = [];
  for (let i = 0; i + 1 < xs.length; i++) for (let j = 0; j + 1 < zs.length; j++) {
    const x0 = xs[i], x1 = xs[i + 1], z0 = zs[j], z1 = zs[j + 1];
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    if (Math.abs(cx) < 9.2 && cz > -10.4) continue; // the hall
    if (cx > CT[0] && cx < CT[1] && cz > CT[2] && cz < CT[3]) continue; // the court
    const v = (x: number, z: number): Vec3 => [x, height(x, z), z];
    const T = (i * 7 + j * 5) % 4 === 0 ? shade : turf;
    T.push(...v(x0, z0), ...v(x0, z1), ...v(x1, z1), ...v(x0, z0), ...v(x1, z1), ...v(x1, z0));
  }
  for (const [T, c] of [[turf, P.grass], [shade, mix(P.grass, P.leaf, 0.14)]] as const) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(T), 3));
    g.computeVertexNormals();
    b.add(g, c, Q);
  }
}

/** The fronts of the buried wings: limestone in broad courses, long low windows, retaining walls stepping down at the ends. */
function wings(b: Builder): void {
  b.sym((s) => {
    const x0 = 9.2, x1 = 26;
    b.box(x1 - x0, WT, 0.6, stone, { at: [(s * (x0 + x1)) / 2, 0, WF - 0.3], ...Q });
    b.box(x1 - x0 + 0.2, 0.22, 0.9, tint(stone, 0.05), { at: [(s * (x0 + x1)) / 2, WT, WF - 0.35], ...Q });
    // joints between the courses
    for (const y of [1.3, 2.6, 3.9]) b.box(x1 - x0, 0.035, 0.62, tint(stone, -0.12), { at: [(s * (x0 + x1)) / 2, y, WF - 0.3], ...Q });
    // the end of the wall steps down into the slope
    b.box(3.2, 3.4, 0.6, stone, { at: [s * 27.6, 0, WF - 0.3], ...Q });
    b.box(2.6, 1.7, 0.6, stone, { at: [s * 30.5, 0, WF - 0.3], ...Q });
    // turf closing the gap behind the lower walls is the mound itself; windows to the forecourt side
    for (const x of [13, 21]) {
      b.panel(5.2, 1.9, stone, { at: [s * x, 1.35, WF], depth: 0.12 });
      sash(b, 4.8, 1.55, P.steel, [s * x, 1.55, WF + 0.12], '+z', { cols: 4, rows: 1, border: 0.07, bar: 0.06, pane: P.glassDark });
    }
    // a skylight over each gallery: a small glass hip
    if (s > 0) for (const [x, z] of [[14.6, -3.2], [21.4, -8.4]]) skylight(b, x, z);
    else skylight(b, -26.6, -11.6);
  });
}

/** A small glazed hip standing out of the turf over a buried gallery. */
function skylight(b: Builder, x: number, z: number): void {
  const y = height(x, z) - 0.25;
  b.box(3.8, 0.7, 3.8, stone, { at: [x, y, z], ...Q });
  b.pyramid(3.5, 3.5, 1.6, P.glass, { at: [x, y + 0.7, z], mat: 'glass', ...Q });
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) b.beam([x + sx * 1.75, y + 0.72, z + sz * 1.75], [x, y + 2.32, z], 0.09, 0.09, tube, Q);
}

/** The glazed hall: limestone piers, a glass front with a round doorway, and the hip-and-gable roof of steel tube. */
function hall(b: Builder): void {
  block(b, -HX, HX, HZ0, HZ1, 0, FL, stone, Q);
  // side and back walls, up out of the mound; the sides show above the turf only at the front
  const top = FL + HW + 0.6;
  b.sym((s) => block(b, s * HX - 0.3 + s * 0.3, s * HX + 0.3 + s * 0.3, HZ0, HZ1, 0, top, stone, Q));
  block(b, -HX - 0.6, HX + 0.6, HZ0 - 0.6, HZ0, 0, height(0, HZ0 - 1.4) + 0.5, stone, Q);
  // the front: piers, dark glass between tube mullions, a round-headed way in like a moon gate
  b.sym((s) => block(b, s * 7.7 - 0.9, s * 7.7 + 0.9, HZ1 - 0.5, HZ1 + 0.1, FL, top, stone, Q));
  b.sym((s) => sash(b, 3.9, HW + 0.5, tube, [s * 4.85, FL, HZ1 - 0.1], '+z', { cols: 3, rows: 4, border: 0.09, bar: 0.07, pane: P.glassDark }));
  block(b, -2.9, 2.9, HZ1 - 0.45, HZ1, FL, top, stone, Q);
  b.panel(3.5, 0, P.glassDark, { at: [0, FL + 0.1, HZ1], shape: 'circle', depth: 0.05 });
  b.panel(3.9, 0, tube, { at: [0, FL - 0.1, HZ1], shape: 'circle', depth: 0.03 });
  b.panel(0.08, 3.4, tube, { at: [0, FL + 0.15, HZ1], depth: 0.08 });
  b.panel(3.4, 0.08, tube, { at: [0, FL + 1.85, HZ1], depth: 0.08 });

  // ---- the roof. Eave rectangle, then the foot of the gable, then the ridge, which runs across
  const y0 = top, y1 = top + 2.0, y2 = top + 4.1;
  const ex = HX + 1.5, ez0 = HZ0 - 1.0, ez1 = HZ1 + 1.5; // eaves
  const gx = HX - 2.0; // where the gables stand
  const span = (ez1 - ez0) / 2, mz = (ez0 + ez1) / 2;
  const k = (y1 - y0) / (y2 - y0); // how far up the front slope the hip ends
  const hz = span * (1 - k); // half-depth of the roof at the foot of the gable
  const f = (x: number, y: number, z: number): Vec3 => [x, y, z];
  const slopeZ = (t: number, s: number) => mz + s * span * (1 - t); // t 0 at the eave, 1 at the ridge
  const Y = (t: number) => y0 + (y2 - y0) * t;
  const X = (t: number) => (t < k ? ex - (ex - gx) * (t / k) : gx); // half-width of the front slope at t

  // glass: front and back slopes, the two hips, the two gables
  const G: number[] = [];
  const quad = (a: Vec3, c: Vec3, d: Vec3, e: Vec3) => G.push(...a, ...c, ...d, ...a, ...d, ...e);
  for (const s of [1, -1]) {
    quad(f(-X(0), y0, slopeZ(0, s)), f(X(0), y0, slopeZ(0, s)), f(gx, y1, slopeZ(k, s)), f(-gx, y1, slopeZ(k, s)));
    quad(f(-gx - 0.7, y1, slopeZ(k, s)), f(gx + 0.7, y1, slopeZ(k, s)), f(gx + 0.7, y2, mz), f(-gx - 0.7, y2, mz));
    quad(f(s * ex, y0, ez0), f(s * ex, y0, ez1), f(s * gx, y1, mz + hz), f(s * gx, y1, mz - hz));
    G.push(s * gx, y1, mz - hz, s * gx, y1, mz + hz, s * gx, y2, mz);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(G), 3));
  g.computeVertexNormals();
  b.add(g, P.glass, { mat: 'glass', ...Q });

  // tubes: triangles over the front and back slopes, the hips, ridge, verges and eaves
  const bar = (p: Vec3, q: Vec3, t = 0.13) => b.beam(p, q, t, t, tube, Q);
  const up = 0.05;
  const rows = [0, k / 2, k, (1 + k) / 2, 1];
  const cols = 6;
  for (const s of [1, -1]) {
    const pt = (r: number, c: number): Vec3 => {
      const t = rows[r], w = t < k ? X(t) : gx + (r > 2 ? 0.7 : 0);
      return [(-1 + (2 * c) / cols) * w, Y(t) + up, slopeZ(t, s)];
    };
    for (let r = 0; r < 4; r++) for (let c = 0; c <= cols; c++) {
      bar(pt(r, c), pt(r + 1, c), c === 0 || c === cols ? 0.18 : 0.1);
      if (c < cols && s > 0) bar(pt(r, c + ((r + c) % 2)), pt(r + 1, c + 1 - ((r + c) % 2)), 0.08);
    }
    for (let r = 0; r < 4; r++) bar(pt(r, 0), pt(r, cols), r === 0 ? 0.2 : 0.1);
    // side hips and gables
    const h = (u: number, v: number): Vec3 => [s * (ex + (gx - ex) * v), y0 + (y1 - y0) * v + up, mz + u * (span + (hz - span) * v)];
    bar(h(-1, 0), h(1, 0), 0.2);
    bar(h(-1, 1), h(1, 1), 0.14);
    for (const u of [-0.5, 0, 0.5]) bar(h(u, 0), h(u, 1), 0.1);
    bar(h(-0.5, 0), h(0, 1), 0.08);
    bar(h(0.5, 0), h(0, 1), 0.08);
    bar([s * gx, y1, mz], [s * gx, y2, mz], 0.12);
    for (const e of [1, -1]) bar([s * (gx + 0.7), y1, mz + e * hz], [s * (gx + 0.7), y2, mz], 0.2);
  }
  bar([-gx - 0.9, y2 + 0.08, mz], [gx + 0.9, y2 + 0.08, mz], 0.24);
  // louvres: wood-coloured bars. They hang under the glass; the kit's glass is opaque, so they are drawn
  // a hair above it, as they show through it from outside
  for (let i = 1; i < 26; i++) {
    const t = i / 26;
    if (Math.abs(t - k) < 0.01) continue;
    const w = 2 * (t < k ? X(t) : gx + 0.7) - 0.4;
    for (const s of [1, -1]) if (s > 0 || i % 2) b.box(w, 0.03, 0.09, wood, { at: [0, Y(t) - 0.005, slopeZ(t, s)], ...Q });
    if (t < k) b.sym((s) => b.box(0.09, 0.03, 2 * (span + (hz - span) * (t / k)) - 0.4, wood, { at: [s * X(t), Y(t) - 0.005, mz], ...Q }));
  }
  b.box(2 * HX, 0.3, 0.3, wood, { at: [0, y0 - 0.32, HZ1 + 0.1], ...Q });
  // branching struts carry the eave from the piers
  b.sym((s) => { for (const dx of [-1.6, 0, 1.6]) bar([s * 7.7, y0 - 1.5, HZ1 + 0.1], [s * 7.7 + dx, y0 + 0.02, ez1 - 0.1], 0.11); });
  b.light([0, FL, HZ1 + 1.6], 7, 0xffe6bc);
}

/** The court: four limestone walls sunk in the turf, raked gravel, three stones and one pine. */
function court(b: Builder): void {
  const [x0, x1, z0, z1] = CT;
  const y = 0.9;
  block(b, x0, x1, z0, z1, 0, y, P.rakedGravel, Q);
  const wall = (ax: number, bx: number, az: number, bz: number) => block(b, ax, bx, az, bz, 0, Math.max(height((ax + bx) / 2, az), height((ax + bx) / 2, bz)) + 0.45, stone, Q);
  wall(x0 - 0.35, x1 + 0.35, z0 - 0.35, z0);
  wall(x0 - 0.35, x1 + 0.35, z1, z1 + 0.35);
  wall(x0 - 0.35, x0, z0, z1);
  wall(x1, x1 + 0.35, z0, z1);
  sash(b, 6.4, 2.6, P.steel, [(x0 + x1) / 2, y + 0.1, z0], '+z', { cols: 5, rows: 1, border: 0.08, bar: 0.07, pane: P.glassDark });
  sash(b, 5.8, 2.6, P.steel, [x1, y + 0.1, (z0 + z1) / 2], '-x', { cols: 4, rows: 1, border: 0.08, bar: 0.07, pane: P.glassDark });
  for (let i = 1; i < 9; i++) b.box(x1 - x0 - 0.5, 0.02, 0.05, tint(P.rakedGravel, -0.12), { at: [(x0 + x1) / 2, y, z0 + i * 0.98], ...Q });
  for (const [x, z, r] of [[-17.2, -3.8, 0.6], [-16.4, -4.5, 0.38], [-21.6, -8.2, 0.5]]) b.blob(r, P.taihuStone, { at: [x, y + r * 0.35, z], stretch: [1.2, 0.9, 0.9] });
  b.cyl(1.7, 0.12, P.moss, { at: [-19.4, y, -5.8], segs: 9, ...Q });
  pine(b, 5.4, [-19.6, y, -5.8], { seed: 12, rotY: 0.6, lean: 0.34, pads: 6 });
}

/** The bridge: a slim deck over the hollow, hung by a fan of cables from an arch that leans back at the far end. */
function bridge(b: Builder): void {
  const z0 = 11.0, z1 = 25.4, y = 0.32;
  b.box(3.0, 0.16, z1 - z0, P.stainless, { at: [0, y - 0.18, (z0 + z1) / 2], ...Q });
  b.box(2.7, 0.04, z1 - z0, P.concreteWhite, { at: [0, y - 0.03, (z0 + z1) / 2], ...Q });
  b.deck(3.0, z1 - z0, y, { at: [0, 0, (z0 + z1) / 2] });
  // the truss under the deck
  b.beam([0, y - 1.5, z0 + 3], [0, y - 1.5, z1 - 3.4], 0.14, 0.14, tube, Q);
  b.sym((s) => {
    b.beam([s * 1.4, y - 0.15, z0], [0, y - 1.5, z0 + 3], 0.1, 0.1, tube, Q);
    b.beam([s * 1.4, y - 0.15, z1 - 0.6], [0, y - 1.5, z1 - 3.4], 0.1, 0.1, tube, Q);
    for (let i = 0; i < 5; i++) b.beam([s * 1.4, y - 0.15, z0 + 3 + i * 2], [0, y - 1.5, z0 + 3 + i * 2], 0.07, 0.07, tube, Q);
    // railing
    b.box(0.05, 0.05, z1 - z0, P.stainless, { at: [s * 1.42, y + 1.0, (z0 + z1) / 2], ...Q });
    b.box(0.03, 0.03, z1 - z0, P.stainless, { at: [s * 1.42, y + 0.5, (z0 + z1) / 2], ...Q });
    for (let i = 0; i <= 8; i++) b.box(0.05, 1.05, 0.05, P.stainless, { at: [s * 1.42, y - 0.03, z0 + (i * (z1 - z0)) / 8], ...Q });
  });
  // the arch: a half-ellipse leaning over the road end, its feet either side of the deck
  const A = 10, R = 3.3, H = 6.4, lean = -3.2, foot = 25.2;
  const at = (i: number): Vec3 => { const a = (i / A) * Math.PI; return [Math.cos(a) * R, Math.sin(a) * H, foot + Math.sin(a) * lean]; };
  for (let i = 0; i < A; i++) b.beam(at(i), at(i + 1), 0.3, 0.3, tube, Q);
  for (let i = 2; i <= A - 2; i++) {
    if (i === A / 2) continue;
    const s = i < A / 2 ? 1 : -1;
    const n = s > 0 ? i - 2 : A - 2 - i;
    for (const d of [0, 1]) b.beam(at(i), [s * 1.4, y, 21.4 - n * 3.2 - d * 1.6], 0.035, 0.035, P.white, Q);
  }
  b.sym((s) => block(b, s * 2.6 - 0.9, s * 2.6 + 0.9, 24.6, 26.4, 0, 0.5, stone, Q));
  ground(b, -4, 4, 25, 26.9, P.paving, 0.06);
}
