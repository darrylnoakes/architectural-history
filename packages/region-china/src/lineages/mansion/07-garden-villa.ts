import { P, car, tint, type Builder, type BuildingDef } from '@ah/kit';
import { broadTree, peak, rock } from './shared';

const HALF = 18; // the villa's own plot, 36 × 36

/** A steel window: thin dark frames in a grid of small panes. */
function steelWindow(b: Builder, w: number, h: number, at: [number, number, number], facing: '+z' | '-z' | '+x' | '-x'): void {
  b.window(w, h, { at, facing, frame: 0x3c4246, glass: P.windowDark, bars: [2, 3], border: 0.06 });
  // a render sill under it
  const off = facing === '+z' ? [0, 0.06] : facing === '-z' ? [0, -0.06] : facing === '+x' ? [0.06, 0] : [-0.06, 0];
  const alongX = facing === '+z' || facing === '-z';
  b.box(alongX ? w + 0.2 : 0.14, 0.08, alongX ? 0.14 : w + 0.2, P.concreteWhite, { at: [at[0] + off[0], at[1] - 0.08, at[2] + off[1]] });
}

function villa(b: Builder): void {
  const x = -2.0;
  const z = -3.5;
  const W = 14.0;
  const D = 10.5;
  const base = 0.6;
  const g = 3.8;
  const f = 3.5;
  const H = base + g + f;
  const render = P.pebbledash;
  const brick = P.brickRed;
  // plinth of granite, ground storey of red brick, upper storey rendered, string course between
  b.box(W + 0.3, base, D + 0.3, P.jinshanGranite, { at: [x, 0, z] });
  b.box(W, g, D, brick, { at: [x, base, z] });
  b.box(W, f, D, render, { at: [x, base + g, z] });
  b.box(W + 0.16, 0.22, D + 0.16, P.concreteWhite, { at: [x, base + g - 0.1, z] });
  b.box(W + 0.3, 0.25, D + 0.3, P.concreteWhite, { at: [x, H - 0.25, z] });
  b.collider(W + 0.3, D + 0.3, { at: [x, 0, z] });
  // a projecting bay on the left of the front, rising both storeys
  const bx = x - 3.8;
  const bz = z + D / 2 + 0.9;
  b.box(4.4, g, 1.8, brick, { at: [bx, base, bz] });
  b.box(4.4, f, 1.8, render, { at: [bx, base + g, bz] });
  b.box(4.56, 0.22, 1.96, P.concreteWhite, { at: [bx, base + g - 0.1, bz] });
  b.hip(5.2, 2.6, 1.3, P.tileRed, { at: [bx, H, bz + 0.1] });
  for (const y of [base + 0.9, base + g + 0.7]) {
    steelWindow(b, 2.6, 1.9, [bx, y, bz + 0.9], '+z');
    b.sym((s) => steelWindow(b, 0.8, 1.9, [bx + s * 2.2, y, bz], s > 0 ? '+x' : '-x'));
  }
  // the veranda on round columns across the right of the front, with a balcony on top
  const vx = x + 2.4;
  const vw = 8.6;
  const vz = z + D / 2 + 1.4;
  b.box(vw, base, 2.8, P.jinshanGranite, { at: [vx, 0, vz] });
  b.box(vw - 0.2, 0.03, 2.6, tint(P.terracotta, 0.05), { at: [vx, base, vz] });
  for (let i = 0; i < 4; i++) b.column(0.2, g - 0.35, P.concreteWhite, { at: [vx - vw / 2 + 0.35 + (i * (vw - 0.7)) / 3, base, vz + 1.15], order: 'tuscan', segs: 8 });
  b.box(vw, 0.35, 2.8, P.concreteWhite, { at: [vx, base + g - 0.35, vz] });
  b.box(vw, 0.9, 0.12, P.concreteWhite, { at: [vx, base + g, vz + 1.34] });
  b.sym((s) => b.box(0.12, 0.9, 2.8, P.concreteWhite, { at: [vx + s * (vw / 2 - 0.06), base + g, vz] }));
  b.deck(vw, 2.8, base, { at: [vx, 0, vz] });
  b.stairs(2.4, base, 1.0, 3, P.jinshanGranite, { at: [vx, 0, vz + 1.9] });
  // the front door and French windows under the veranda, windows above
  b.panel(1.4, 2.5, P.doorBlack, { at: [vx, base, z + D / 2], facing: '+z', depth: 0.06 });
  b.window(0.8, 0.5, { at: [vx, base + 2.6, z + D / 2], facing: '+z', frame: 0x3c4246, glass: P.windowDark, bars: [2, 1], border: 0.05 });
  b.sym((s) => steelWindow(b, 1.4, 2.4, [vx + s * 2.6, base + 0.2, z + D / 2], '+z'));
  for (const px of [vx - 2.6, vx + 2.6]) steelWindow(b, 1.4, 2.4, [px, base + g + 0.25, z + D / 2], '+z');
  b.panel(1.2, 2.4, 0x3c4246, { at: [vx, base + g, z + D / 2], facing: '+z', depth: 0.04 });
  // the sides and back
  for (const y of [base + 0.9, base + g + 0.7]) {
    for (const s of [-1, 1]) for (const u of [-2.6, 2.6]) steelWindow(b, 1.4, 1.8, [x + s * (W / 2), y, z + u], s > 0 ? '+x' : '-x');
    for (const u of [-4.2, 0, 4.2]) steelWindow(b, 1.4, 1.8, [x + u, y, z - D / 2], '-z');
  }
  b.panel(1.0, 2.2, P.doorBlack, { at: [x + 2.2, base, z - D / 2], facing: '-z', depth: 0.05 });
  // a hipped roof of red machine tiles, broad eaves, two chimneys
  b.hip(W + 1.2, D + 1.2, 3.4, P.tileRed, { at: [x, H, z] });
  b.chimney(0.8, 2.8, 0.8, brick, { at: [x - 4.0, H + 0.4, z - 1.6] });
  b.chimney(0.8, 2.6, 0.8, brick, { at: [x + 4.4, H + 0.4, z - 2.4] });
}

export const gardenVilla: BuildingDef = {
  id: 'garden-villa',
  name: 'Republican garden villa',
  style: 'Republican, Western villa',
  date: 'c. 1930',
  summary:
    'In the Republic the rich leave the old walled compound for a villa outside the town by the station road: a detached house of two storeys in a garden, as the bankers and officials of Shanghai built them. Red brick below and render above, steel windows, a veranda on round columns with a balcony over it, a hipped roof of red machine-made tiles. ' +
    'The garden is a lawn behind railings, with a rockery in one corner, the old taste kept in small. The car has its own garage.',
  materials: ['red brick', 'pebbledash render', 'reinforced concrete', 'steel windows', 'red machine-made tiles', 'granite', 'iron railings'],
  modelledOn: 'Generic: the detached villas built for bankers, officials and merchants in the 1920s and 1930s in Shanghai, Suzhou, Nanjing and the treaty-port suburbs',
  influences: ['treaty-ports'],
  lookFor: [
    { label: 'Veranda on round columns', note: 'A veranda across the front carried on plain round columns, with a balcony on its flat roof.', at: [0.4, 2.4, 3.6] },
    { label: 'Red machine tiles', note: 'Interlocking clay tiles pressed by machine, made in China by the 1920s, on a hipped roof of Western type.', at: [-2.0, 9.8, -3.5] },
    { label: 'Steel windows', note: 'Thin steel frames in small panes, made in Shanghai by the 1930s.', at: [-5.8, 2.2, 3.4] },
    { label: 'Rockery', note: 'A few Lake Tai rocks heaped in a corner of the lawn: the scholar’s garden in miniature.', at: [-12.6, 1.2, 10.4] },
    { label: 'Garage', note: 'A garage for the family car, with a drive from the road.', at: [12.4, 1.6, 4.0] },
  ],
  build(b) {
    villa(b);
    // ---- the boundary: a low wall with iron railings to the road, plain walls round the rest
    const H = HALF;
    const fence = (x0: number, x1: number) => {
      const len = x1 - x0;
      b.box(len, 0.7, 0.36, P.pebbledash, { at: [(x0 + x1) / 2, 0, H - 0.2] });
      b.box(len, 1.1, 0.04, P.castIron, { at: [(x0 + x1) / 2, 0.7, H - 0.2], jitter: false });
      const n = Math.round(len / 3);
      for (let i = 0; i <= n; i++) b.box(0.45, 1.9, 0.45, P.pebbledash, { at: [x0 + (i * len) / n, 0, H - 0.2] });
      b.collider(len, 0.4, { at: [(x0 + x1) / 2, 0, H - 0.2] });
    };
    fence(-H, -0.6);
    fence(1.4, 7.6);
    b.box(1.9, 1.5, 0.05, P.castIron, { at: [0.4, 0.1, H - 0.2], jitter: false });
    fence(15.4, H);
    b.box(7.4, 1.6, 0.05, P.castIron, { at: [11.5, 0.1, H - 0.2], jitter: false });
    b.sym((s) => b.box(0.7, 2.4, 0.7, P.pebbledash, { at: [11.5 + s * 3.9, 0, H - 0.2] }));
    for (const [x0, x1, z0, z1] of [[-H, H, -H, -H], [-H, -H, -H, H - 0.4], [H, H, -H, H - 0.4]] as const) {
      const alongX = z0 === z1;
      const len = alongX ? x1 - x0 : z1 - z0;
      b.box(alongX ? len : 0.3, 2.2, alongX ? 0.3 : len, P.pebbledash, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2] });
      b.box(alongX ? len : 0.4, 0.1, alongX ? 0.4 : len, P.concreteWhite, { at: [(x0 + x1) / 2, 2.2, (z0 + z1) / 2] });
      b.collider(alongX ? len : 0.4, alongX ? 0.4 : len, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2] });
    }
    // ---- the garage and the drive, with the car
    b.box(4.4, 3.0, 6.4, P.pebbledash, { at: [12.4, 0, 1.6] });
    b.box(4.7, 0.25, 6.7, P.concreteWhite, { at: [12.4, 3.0, 1.6] });
    b.panel(3.0, 2.3, P.doorGreen, { at: [12.4, 0, 4.8], facing: '+z', depth: 0.05 });
    b.collider(4.4, 6.4, { at: [12.4, 0, 1.6] });
    b.box(3.4, 0.04, 12.4, P.concrete, { at: [12.4, 0, 11.4] });
    car(b, 'thirties', 0x1d2a3a, [12.4, 0, 9.4], 0);
    // ---- the lawn, paths, flower borders, the rockery and trees
    b.box(16.0, 0.03, 9.4, tint(P.grass, 0.03), { at: [-6.0, 0, 11.2] });
    b.box(1.6, 0.04, 12.4, P.gravel, { at: [0.4, 0, 11.6] });
    b.lasting(() => { b.box(16.6, 0.08, 0.9, tint(P.leafAutumn, -0.1), { at: [-9.4, 0, 16.9] }); });
    const [rx, rz] = [-12.6, 10.4];
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9;
      rock(b, [rx + Math.cos(a) * 1.6, 0.4, rz + Math.sin(a) * 1.3], 0.7 + (i % 3) * 0.2, [1.3, 0.9, 1.0], a);
    }
    peak(b, rx, rz, 2.6, 1930);
    broadTree(b, -14.6, 0, -13.6, 8.0, P.leaf);
    broadTree(b, 14.0, 0, -12.8, 7.0, P.leafDark);
    broadTree(b, -15.4, 0, 2.4, 5.0, tint(P.leafDark, 0.04));
    b.lasting(() => { for (let i = 0; i < 5; i++) b.blob(0.8, P.hedge, { at: [-15.4 + i * 2.2, 0.6, -14.8 + (i % 2) * 0.3], stretch: [1.4, 0.9, 1.0], detail: 0 }); });
    // electric lights: lamps on the gate piers and over the door
    b.sym((s) => b.box(0.3, 0.4, 0.3, P.windowLit, { at: [11.5 + s * 3.9, 2.4, H - 0.2] }));
    b.light([11.5, 2.8, H - 0.2], 6, 0xfff0d0);
    b.light([0.4, 3.6, 3.4], 6, 0xfff0d0);
  },
};
