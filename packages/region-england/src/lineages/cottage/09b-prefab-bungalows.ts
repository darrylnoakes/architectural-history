import { P, tint, type Builder, type BuildingDef } from '@ah/kit';
import { gardenShed, postWire, washingLine } from './postwar';

const W = 9.4; // bungalow width (X)
const D = 6.6; // depth (Z)
const SL = 0.3; // concrete slab
const WH = 2.4; // wall height to the shoulder of the roof
const YT = SL + WH;
const R = 0.55; // radius of the curved eaves
const PITCH = (9 * Math.PI) / 180;
const GX = 6.5; // each bungalow's centre, either side of the middle
const ZC = 0.5; // its centre in depth
const RISE = (D / 2 + 0.04 - R + R * Math.sin(PITCH)) * Math.tan(PITCH) + R * Math.cos(PITCH);

/**
 * The Arcon roof: corrugated asbestos-cement sheets curved over the eaves, so the wall bends into the
 * roof with a rounded shoulder; a very shallow pitch to a ridge along X. `yT` is the top of the walls.
 */
function arconRoof(b: Builder, color: number): void {
  const half = D / 2 + 0.04;
  const cz = half - R;
  const pts: [number, number][] = [[half, YT - 0.2], [half, YT]];
  const steps = 5;
  for (let i = 1; i <= steps; i++) {
    const a = ((Math.PI / 2 - PITCH) * i) / steps;
    pts.push([cz + R * Math.cos(a), YT + R * Math.sin(a)]);
  }
  pts.push([0, YT + RISE]);
  const n = pts.length;
  for (let i = n - 2; i >= 0; i--) pts.push([-pts[i][0], pts[i][1]]);
  b.group({ rotY: Math.PI / 2 }, () => b.extrude(pts, W + 0.12, color));
  // the ridge capping and the bolted joints between sheets, running down the slopes
  b.box(W + 0.16, 0.08, 0.3, tint(color, -0.08), { at: [0, YT + RISE - 0.02, 0] });
}

/** Vertical ribs of the corrugated sheet along one wall, leaving the openings clear. */
function ribs(b: Builder, face: '+z' | '-z' | '+x' | '-x', len: number, gaps: [number, number][], color: number): void {
  const n = Math.round(len / 0.48);
  for (let i = 0; i <= n; i++) {
    const u = -len / 2 + 0.12 + ((len - 0.24) * i) / n;
    if (gaps.some(([a, c]) => u > a - 0.08 && u < c + 0.08)) continue;
    const at: [number, number, number] =
      face === '+z' ? [u, SL, D / 2] : face === '-z' ? [-u, SL, -D / 2] : face === '+x' ? [W / 2, SL, -u] : [-W / 2, SL, u];
    b.panel(0.06, WH, color, { at, facing: face, depth: 0.035 });
  }
}

/** One Arcon Mark V on its slab, centred on the origin of the current frame, front to +Z. */
function arcon(b: Builder, sheet: number, roof: number, steel: number, door: number, flip: boolean): void {
  const rib = tint(sheet, -0.07);
  b.box(W + 0.4, SL, D + 0.4, P.concrete, { at: [0, 0, 0] });
  b.box(W, WH, D, sheet, { at: [0, SL, 0] });
  arconRoof(b, roof);
  const win = (w: number, h: number, at: [number, number, number], facing: '+z' | '-z' | '+x' | '-x', bars: [number, number]) =>
    b.window(w, h, { at, facing, frame: steel, bars, border: 0.06 });

  // front: the door in the middle under a little flat hood, windows wrapping both corners
  const fw = 1.6;
  const sw = 1.05;
  b.sym((s) => {
    win(fw, 1.25, [s * (W / 2 - fw / 2 - 0.04), SL + 0.8, D / 2], '+z', [3, 2]);
    win(sw, 1.25, [s * (W / 2), SL + 0.8, D / 2 - sw / 2 - 0.04], s > 0 ? '+x' : '-x', [2, 2]);
    // bedroom windows further back on each side
    win(1.3, 1.1, [s * (W / 2), SL + 0.95, -1.4], s > 0 ? '+x' : '-x', [2, 2]);
  });
  b.panel(1.1, 2.15, steel, { at: [0, SL, D / 2], facing: '+z', depth: 0.04 });
  b.panel(0.85, 2.0, door, { at: [0, SL, D / 2], facing: '+z', depth: 0.08 });
  b.window(0.4, 0.5, { at: [0, SL + 1.2, D / 2 + 0.09], facing: '+z', frame: door, border: 0.05 });
  b.box(1.5, 0.08, 0.6, P.concreteWhite, { at: [0, SL + 2.25, D / 2 + 0.3] });
  b.box(1.3, 0.15, 0.5, P.concrete, { at: [0, 0, D / 2 + 0.45] });
  ribs(b, '+z', W, [[-W / 2, -W / 2 + fw + 0.1], [-0.6, 0.6], [W / 2 - fw - 0.1, W / 2]], rib);

  // back: kitchen window and back door (the kitchen and bathroom came as one factory unit), bathroom, bedroom
  const k = flip ? -1 : 1;
  win(1.5, 1.05, [k * 1.6, SL + 1.0, -D / 2], '-z', [3, 1]);
  b.panel(0.85, 2.0, door, { at: [k * 3.2, SL, -D / 2], facing: '-z', depth: 0.08 });
  b.box(1.1, 0.15, 0.5, P.concrete, { at: [k * 3.2, 0, -D / 2 - 0.45] });
  win(0.6, 0.7, [-k * 0.3, SL + 1.4, -D / 2], '-z', [1, 1]);
  win(1.3, 1.1, [-k * 2.9, SL + 0.95, -D / 2], '-z', [2, 2]);
  const backGaps: [number, number][] = [
    [-k * 1.6 - 0.75, -k * 1.6 + 0.75],
    [-k * 3.2 - 0.45, -k * 3.2 + 0.45],
    [k * 0.3 - 0.3, k * 0.3 + 0.3],
    [k * 2.9 - 0.65, k * 2.9 + 0.65],
  ].map(([a, c]) => [Math.min(a, c), Math.max(a, c)]);
  ribs(b, '-z', W, backGaps, rib);
  ribs(b, '+x', D, [[-D / 2, -D / 2 + sw + 0.1], [0.75, 2.05]], rib);
  ribs(b, '-x', D, [[D / 2 - sw - 0.1, D / 2], [-2.05, -0.75]], rib);

  // the stove's steel flue through the roof
  const fx = flip ? 1.2 : -1.2;
  const fz = -0.9;
  const ry = YT + RISE - Math.abs(fz) * Math.tan(PITCH);
  b.cyl(0.08, 1.0, P.iron, { at: [fx, ry - 0.1, fz], segs: 6 });
  b.cyl(0.2, 0.06, P.iron, { at: [fx, ry + 1.02, fz], segs: 6 });
  b.cyl(0.2, 0.05, P.iron, { at: [fx, ry + 0.86, fz], segs: 6 });
}

export const prefabBungalows: BuildingDef = {
  id: 'prefab-bungalows',
  name: 'Prefab bungalows',
  style: 'Post-war temporary housing (factory-made)',
  date: 'c. 1946',
  summary:
    'Bombing had destroyed or damaged hundreds of thousands of homes, and the men coming home from the war needed somewhere to live at once. ' +
    'Under the Housing (Temporary Accommodation) Act of 1944 the government had bungalows made in factories, some of which had built aircraft in the war, and about 156,000 were put up between 1945 and 1949, each on a concrete slab in its own garden. ' +
    'This one is the Arcon Mark V: a light steel frame bolted together on site and clad in corrugated asbestos-cement sheet, which curves over at the eaves into the shallow roof. ' +
    'They were meant to last ten years, but many stood for twenty or thirty, as these do, and a few are lived in still. With a fitted kitchen, a fridge, a bathroom and hot water they were better homes than many of the terraces they replaced, and their tenants were often sorry to see them go.',
  materials: ['steel frame', 'corrugated asbestos-cement sheet', 'concrete slab', 'steel windows'],
  modelledOn: 'The Arcon Mark V at the Avoncroft Museum of Historic Buildings, Bromsgrove; the gardens after the Excalibur Estate, Catford',
  lookFor: [
    { label: 'Curved eaves', note: 'The corrugated sheets bend over the top of the wall into the roof, giving the Arcon its rounded shoulders.', at: [-GX - 2.5, YT + 0.3, ZC + D / 2 + 0.05] },
    { label: 'Wrap-round corner windows', note: 'Steel windows turn the corner of the living room and the main bedroom, a modern touch borrowed from the 1930s.', at: [-GX + W / 2 + 0.05, SL + 1.5, ZC + D / 2 + 0.05] },
    { label: 'Central front door', note: 'The door in the middle opens into a tiny hall, with the living room to one side and a bedroom to the other.', at: [GX, SL + 2.5, ZC + D / 2 + 0.35] },
    { label: 'Concrete slab', note: 'Each bungalow was lorried in in parts and bolted down on a concrete base laid ready for it, so the slab often outlived the house.', at: [GX + 3.6, 0.25, ZC + D / 2 + 0.22] },
    { label: 'Garden and shed', note: 'Every prefab stood in its own garden, and the habit of digging for victory went on in rows of vegetables behind.', at: [GX - 3.6, 2.5, -5.6] },
  ],
  influences: [],
  build(b) {
    const doors = [P.doorGreen, P.doorBlue, P.doorRed, P.cream];
    const steels = [P.doorGreen, P.cream, P.white, tint(P.doorGreen, 0.1)];
    const roof = b.pick([P.concrete, tint(P.concrete, -0.04), P.concreteDark]);
    // the ground: lawns over the whole of both gardens
    b.box(26, 0.02, 14, P.grass, { at: [0, 0, 0], jitter: false });
    for (const s of [-1, 1] as const) {
      const gx = s * GX;
      const flip = b.variant === 0 ? s > 0 : b.chance(0.5);
      const sheet = b.pick([P.concreteWhite, tint(P.concreteWhite, -0.03), P.cream, tint(P.cream, 0.03)]);
      b.group({ at: [gx, 0, ZC] }, () => arcon(b, sheet, roof, b.pick(steels), b.pick(doors), flip));
      b.collider(W + 0.4, D + 0.4, { at: [gx, 0, ZC] });

      // front garden: privet hedge with a gate, a concrete path to the door, a flower bed
      const zh = 6.55;
      const gate = 0.55;
      const e0 = s < 0 ? -12.9 : 0.15;
      const e1 = s < 0 ? -0.15 : 12.9;
      b.lasting(() => b.box(gx - gate - e0, 0.9, 0.5, P.hedge, { at: [(e0 + gx - gate) / 2, 0, zh] }));
      b.lasting(() => b.box(e1 - gx - gate, 0.9, 0.5, P.hedge, { at: [(gx + gate + e1) / 2, 0, zh] }));
      b.sym((k) => b.box(0.18, 1.0, 0.18, P.concrete, { at: [gx + k * gate, 0, zh] }));
      b.box(0.95, 0.85, 0.04, b.pick([P.white, P.cream, P.doorGreen]), { at: [gx, 0.05, zh] });
      b.box(0.9, 0.04, zh - (ZC + D / 2 + 0.7), P.paving, { at: [gx, 0, (zh + ZC + D / 2 + 0.7) / 2] });
      b.box(4.0, 0.12, 0.7, P.soil, { at: [gx + (flip ? 2.8 : -2.8), 0, 5.6] });
      for (let i = 0; i < 4; i++) {
        b.lasting(() => b.blob(0.28, b.pick([P.leaf, P.postRed, P.doorYellow, P.leafDark]), { at: [gx + (flip ? 1.4 : -4.2) + i * 0.95, 0.3, 5.6], detail: 0 }));
      }

      // back garden: rows of vegetables, a shed, a washing line, a fence of posts and wire
      const vs = flip ? 1 : -1;
      for (let r = 0; r < 4; r++) {
        const z = -6.2 + r * 0.55;
        b.box(3.8, 0.1, 0.4, P.soil, { at: [gx + vs * 2.6, 0, z] });
        b.lasting(() => b.box(3.6, 0.28, 0.24, r % 2 ? P.leaf : P.leafDark, { at: [gx + vs * 2.6, 0.08, z] }));
      }
      gardenShed(b, [gx - vs * 3.6, 0, -5.6], 0, {
        w: 1.9,
        d: 1.4,
        wall: b.pick([P.oakSilver, P.concreteWhite, P.oak]),
        roof: P.concreteDark,
        door: b.pick(doors),
      });
      b.collider(2.1, 1.6, { at: [gx - vs * 3.6, 0, -5.6] });
      washingLine(b, [gx - 4.2, -3.75], [gx + 1.4, -3.75], b.chance(0.6) ? [P.white, P.cladBlue, P.white, P.cream] : []);
      if (b.chance(0.5)) b.tree(3.2, { at: [gx + vs * 5.4, 0, -6.2], kind: 'round', color: P.leafDark });
    }
    // the boundaries between the gardens and round the back
    postWire(b, [0, 6.5], [0, -6.9], { h: 1.0 });
    postWire(b, [-12.95, -6.9], [12.95, -6.9], { h: 1.0 });
    postWire(b, [-12.95, 6.5], [-12.95, -6.9], { h: 1.0 });
    postWire(b, [12.95, 6.5], [12.95, -6.9], { h: 1.0 });
  },
};
