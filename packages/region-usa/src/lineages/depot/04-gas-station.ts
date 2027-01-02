import { P, car, mix, tint, type Builder, type BuildingDef, type Facing } from '@ah/kit';
import { shadeTree } from '../../thin';
import { wallRects } from './shared';

const BX0 = 1; // the building runs from here...
const BX1 = 14; // ...to here
const BZ0 = -9.5; // back
const BZ1 = -3; // front
const H = 4.2; // parapet
const OX = 5.5; // the office runs from BX0 to here, the two bays from here to BX1
const CZ = 3.6; // the canopy reaches out to here
const CY = 3.9; // underside of the canopy
const ISLAND = 0.6; // the pump island's centre line
const DX = -4; // the building, canopy and pumps are set this far along X on the lot

type Rect = [number, number, number, number];

/** A five-pointed star, flat on a wall. */
function star(b: Builder, r: number, color: number, at: [number, number, number], facing: Facing): void {
  const pts: [number, number][] = [];
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.4;
    pts.push([rr * Math.cos(a), r + rr * Math.sin(a)]);
  }
  const ang = typeof facing === 'number' ? facing : { '+z': 0, '+x': Math.PI / 2, '-z': Math.PI, '-x': -Math.PI / 2 }[facing];
  b.group({ at, rotY: ang }, () => b.extrude(pts, 0.05, color, { at: [0, 0, 0.1], jitter: false }));
}

/** A gasoline pump of the 1930s: a tall enamelled case with a clock-face dial and a lit glass globe. */
function pump(b: Builder, x: number, z: number, color: number): void {
  b.box(0.7, 0.2, 0.55, P.concreteDark, { at: [x, 0.18, z] });
  b.box(0.6, 1.8, 0.45, color, { at: [x, 0.38, z] });
  b.box(0.66, 0.12, 0.5, P.white, { at: [x, 2.18, z], jitter: false });
  for (const s of [-1, 1]) b.panel(0.42, 0.42, P.white, { at: [x, 1.45, z + s * 0.225], facing: s > 0 ? '+z' : '-z', shape: 'circle', depth: 0.03 });
  b.cyl(0.08, 0.15, P.white, { at: [x, 2.3, z], segs: 6 });
  b.sphere(0.24, mix(P.white, P.windowLit, 0.3), { at: [x, 2.65, z], segs: 8 });
  b.box(0.5, 0.06, 0.06, P.cladRed, { at: [x, 2.62, z], jitter: false });
  b.beam([x + 0.3, 1.3, z], [x + 0.45, 0.8, z + 0.2], 0.05, 0.05, P.black); // the hose
}

export const gasStation: BuildingDef = {
  id: 'gas-station',
  name: 'Gas station',
  style: 'Streamlined Moderne, after Walter Dorwin Teague',
  date: 'c. 1937',
  summary:
    'By the 1930s the car had taken the valley’s passengers from the railroad, and the oil companies fought for drivers along the main roads with stations that could be recognised in a second from a moving car. ' +
    'In the mid-1930s Texaco hired the industrial designer Walter Dorwin Teague, and his standard station, a crisp white box sheathed in porcelain-enamelled steel with three green stripes running round it, was put up in hundreds of copies by 1940 and thousands more after the war. ' +
    'The office has a wide corner window so the attendant sees every car pull in; beside it are two bays for greasing and repairs, and in front an island of pumps under a flat canopy, their glass globes lit at night. Washable, factory-made and the same everywhere, it was as much an advertisement as a building.',
  materials: ['porcelain-enamelled steel panels', 'steel frame', 'plate glass', 'concrete'],
  modelledOn:
    'Walter Dorwin Teague’s standard service station for Texaco (from the mid-1930s), in general terms; the company’s name is left off',
  influences: ['roadside'],
  lookFor: [
    { label: 'Porcelain-enamel panels', note: 'Steel sheets fired with a glassy white enamel, bolted on in a grid: they never need painting and wash clean with a hose.', at: [10.0 + DX, 2.4, BZ1 + 0.2] },
    { label: 'Speed stripes', note: 'Three green bands run all the way round the top, the streamlined look of trains and cars of the 1930s.', at: [BX0 - 0.2 + DX, H - 0.6, -6.5] },
    { label: 'Corner window', note: 'Plate glass wraps round the corner of the office so the attendant can watch the pumps and the road.', at: [BX0 + 0.3 + DX, 2.0, BZ1 + 0.3] },
    { label: 'Pumps with glass globes', note: 'Each pump wears a lit glass globe on top, so the brand can be read from far down the road at night.', at: [1.8 + DX, 2.9, ISLAND] },
    { label: 'Service bays', note: 'Two bays with overhead doors, for greasing, oil changes and tyre repairs; one has a car up on the lift.', at: [(OX + BX1) / 2 - 2.1 + DX, 3.3, BZ1 + 0.3] },
  ],
  build(b) {
    const white = P.porcelainEnamel;
    const green = mix(P.cladGreen, P.doorGreen, 0.5);
    const red = P.cladRed;
    const seam = tint(white, -0.1);
    const glass = mix(P.glassDark, P.glass, 0.25);
    const W = BX1 - BX0;
    const D = BZ1 - BZ0;
    const xc = (BX0 + BX1) / 2;
    const zc = (BZ0 + BZ1) / 2;

    // ------------------------------------------------ the lot: a concrete apron, grass at the back and the corner
    b.box(40, 0.04, 24, P.grass, { at: [0, 0, 0], jitter: false });
    b.box(30, 0.06, 21, P.concrete, { at: [3, 0, 1.5], jitter: false });
    for (const x of [-6, 4, 13]) b.box(0.06, 0.005, 21, tint(P.concrete, -0.08), { at: [x, 0.06, 1.5], jitter: false });
    b.box(30, 0.12, 0.3, P.concreteWhite, { at: [3, 0, 11.75], jitter: false }); // the kerb, with gaps for the drives
    shadeTree(b, 6.5, { kind: 'round', at: [-17, 0, -9] });
    shadeTree(b, 5.0, { kind: 'round', at: [17.5, 0, -10.5] });

    b.group({ at: [DX, 0, 0] }, () => {
      // ------------------------------------------------ the white box
      b.box(W + 0.1, 0.35, D + 0.1, green, { at: [xc, 0, zc] });
      b.box(W, H - 0.35, D, white, { at: [xc, 0.35, zc] });
      b.box(W + 0.1, 0.12, D + 0.1, tint(white, -0.04), { at: [xc, H, zc], jitter: false });
      b.collider(W, D, { at: [DX + xc, 0, zc] }); // colliders do not follow the group
      // the raised sign panel over the office
      b.box(OX - BX0, 1.0, D * 0.6, white, { at: [(BX0 + OX) / 2, H, BZ1 - D * 0.3] });
      b.box(OX - BX0 + 0.08, 0.1, D * 0.6 + 0.08, tint(white, -0.04), { at: [(BX0 + OX) / 2, H + 1.0, BZ1 - D * 0.3], jitter: false });
      b.panel(1.2, 1.2, white, { at: [(BX0 + OX) / 2, H + 0.0, BZ1], facing: '+z', shape: 'circle', depth: 0.06 });
      b.panel(0.95, 0.95, mix(P.white, P.cream, 0.2), { at: [(BX0 + OX) / 2, H + 0.12, BZ1], facing: '+z', shape: 'circle', depth: 0.08 });
      star(b, 0.42, red, [(BX0 + OX) / 2, H + 0.2, BZ1], '+z');
      // three green stripes running round the whole box near the top
      for (const y of [H - 0.95, H - 0.7, H - 0.45]) b.box(W + 0.06, 0.13, D + 0.06, green, { at: [xc, y, zc], jitter: false });
      // the seams of the enamel panels
      for (const [at, f, w] of [[[xc, 0, BZ1], '+z', W], [[xc, 0, BZ0], '-z', W], [[BX1, 0, zc], '+x', D], [[BX0, 0, zc], '-x', D]] as const) {
        const rects: Rect[] = [];
        const n = Math.round(w / 1.25);
        for (let i = 1; i < n; i++) rects.push([-w / 2 + (i * w) / n, 0.35, 0.03, H - 1.4]);
        rects.push([0, 1.6, w, 0.03]);
        wallRects(b, rects, seam, at as [number, number, number], f, 0.02);
      }

      // the office: glass wrapping round the front corner, and its door
      const gy = 0.95;
      const gh = 2.0;
      wallRects(b, [[(BX0 + 4.1) / 2, gy, 4.1 - BX0 - 0.1, gh]], glass, [0, 0, BZ1], '+z', 0.04, 'glass');
      wallRects(b, [[BZ1 - 1.55, gy, 3.0, gh]], glass, [BX0, 0, 0], '-x', 0.04, 'glass');
      for (const x of [2.0, 3.05]) b.box(0.06, gh, 0.06, P.aluminium, { at: [x, gy, BZ1 + 0.06], jitter: false });
      b.box(0.06, gh, 0.06, P.aluminium, { at: [BX0 - 0.06, gy, BZ1 - 1.6], jitter: false });
      b.box(4.1 - BX0 + 0.1, 0.08, 0.1, P.aluminium, { at: [(BX0 + 4.1) / 2, gy - 0.08, BZ1 + 0.05], jitter: false });
      b.box(0.1, 0.08, 3.1, P.aluminium, { at: [BX0 - 0.05, gy - 0.08, BZ1 - 1.55], jitter: false });
      b.window(0.95, 2.2, { at: [4.8, 0.35, BZ1], facing: '+z', frame: green, glass, border: 0.08, bars: [1, 2], mat: 'glass' });
      // the two service bays: one door rolled up to show a car on the lift, one shut
      const bw = (BX1 - OX) / 2;
      const b1 = OX + bw / 2;
      const b2 = OX + bw * 1.5;
      b.panel(bw - 0.6, 3.1, mix(P.windowDark, P.concreteDark, 0.4), { at: [b1, 0.0, BZ1], facing: '+z', depth: 0.03 });
      b.panel(bw - 0.6, 3.1, white, { at: [b2, 0.0, BZ1], facing: '+z', depth: 0.05 });
      const doorRects: Rect[] = [];
      for (let j = 1; j < 6; j++) doorRects.push([0, j * 0.52, bw - 0.6, 0.03]);
      wallRects(b, doorRects, seam, [b2, 0, BZ1], '+z', 0.09);
      wallRects(b, [-1.2, -0.4, 0.4, 1.2].map((u) => [u, 1.9, 0.6, 0.45] as Rect), glass, [b2, 0, BZ1], '+z', 0.09, 'glass');
      b.box(0.25, 3.1, 0.12, green, { at: [OX + bw, 0, BZ1 + 0.06], jitter: false });
      // inside bay one: the hydraulic lift with a car up on it
      b.box(bw - 0.8, 3.0, 0.1, P.concreteDark, { at: [b1, 0.05, BZ1 - 3.6], jitter: false });
      b.cyl(0.18, 1.3, P.steel, { at: [b1, 0, BZ1 - 1.7], segs: 8 });
      b.box(0.9, 0.12, 3.6, P.steel, { at: [b1, 1.3, BZ1 - 1.7] });
      car(b, 'thirties', mix(P.doorBlue, P.black, 0.2), [b1, 1.42, BZ1 - 1.7], 0);
      // the back and the ends: restroom doors on the west, small high windows to the bays
      for (const zz of [-8.3, -6.9]) b.panel(0.85, 2.1, green, { at: [BX0, 0.35, zz], facing: '-x' });
      for (const x of [b1, b2]) wallRects(b, [[-0.7, 2.3, 1.1, 0.7], [0.7, 2.3, 1.1, 0.7]], glass, [x, 0, BZ0], '-z', 0.04, 'glass');
      wallRects(b, [[0, 2.3, 1.4, 0.7]], glass, [BX1, 0, zc], '+x', 0.04, 'glass');
      b.panel(0.9, 2.1, green, { at: [3.2, 0.35, BZ0], facing: '-z' });

      // ------------------------------------------------ the canopy over the pumps, cantilevered from the office
      const cx0 = BX0 - 0.6;
      const cx1 = OX + 0.6;
      b.box(cx1 - cx0, 0.4, CZ - BZ1, white, { at: [(cx0 + cx1) / 2, CY, (CZ + BZ1) / 2] });
      for (const y of [CY + 0.06, CY + 0.24]) b.box(cx1 - cx0 + 0.04, 0.08, CZ - BZ1 + 0.02, green, { at: [(cx0 + cx1) / 2, y, (CZ + BZ1) / 2 + 0.01], jitter: false });
      b.sym((s) => b.cyl(0.11, CY, white, { at: [s > 0 ? cx1 - 0.35 : cx0 + 0.35, 0, CZ - 0.4], segs: 8 }));
      for (const x of [1.0, 3.2, 5.4]) b.box(0.5, 0.05, 0.5, P.windowLit, { at: [x, CY - 0.05, 0.8], jitter: false });
      // the pump island
      b.box(4.8, 0.18, 1.0, P.concreteWhite, { at: [(cx0 + cx1) / 2, 0, ISLAND] });
      pump(b, 1.8, ISLAND, red);
      pump(b, 4.4, ISLAND, red);
      b.collider(4.8, 1.0, { at: [DX + (cx0 + cx1) / 2, 0, ISLAND] });
      // an oil rack and a water can on the island, an air post at its end
      b.box(0.5, 0.9, 0.35, green, { at: [3.1, 0.18, ISLAND] });
      b.cyl(0.05, 1.1, red, { at: [5.7, 0, ISLAND], segs: 6 });
      b.sphere(0.12, red, { at: [5.7, 1.15, ISLAND], segs: 6 });
      // a car at the pump
      car(b, 'thirties', mix(P.cream, P.doorRed, 0.15), [3.0, 0.06, 2.6], Math.PI / 2);
    });

    // ------------------------------------------------ the tall sign at the corner, and lights along the road
    const sx = -14.5;
    const sz = 8.5;
    b.box(0.9, 0.5, 0.9, P.concreteWhite, { at: [sx, 0, sz] });
    b.cyl(0.13, 7.0, white, { at: [sx, 0.5, sz], segs: 8 });
    b.cyl(1.45, 0.3, green, { at: [sx, 7.7, sz - 0.15], segs: 20, rot: [Math.PI / 2, 0, 0] });
    for (const s of [-1, 1]) {
      b.panel(2.4, 2.4, white, { at: [sx, 6.5, sz + s * 0.16], facing: s > 0 ? '+z' : '-z', shape: 'circle', depth: 0.04 });
      star(b, 0.95, red, [sx, 6.75, sz + s * 0.16], s > 0 ? '+z' : '-z');
    }
    b.box(3.0, 0.5, 0.18, white, { at: [sx, 5.6, sz] });
    b.box(2.6, 0.2, 0.22, green, { at: [sx, 5.75, sz] });
    for (const x of [-11, 17]) {
      b.cyl(0.07, 5.0, P.steel, { at: [x, 0, 11.2], segs: 6 });
      b.box(0.3, 0.15, 0.8, P.white, { at: [x, 5.0, 10.9] });
    }
  },
};
