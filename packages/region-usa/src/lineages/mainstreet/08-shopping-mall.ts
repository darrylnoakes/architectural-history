import { P, car, lamp, tint, type BuildingDef, type Builder } from '@ah/kit';
import { cart, letters, stalls } from './shared';

// The site is 60 × 50 m: the mall in the middle, parking in front (+Z) and down both sides, a service road behind.
const CX = 11; // the concourse block runs from -CX to CX
const CZ0 = -19; // back of the concourse block
const CZ1 = 1; // front of the concourse block
const KZ0 = -12.5; // the concourse itself, between the two ranges of shops
const KZ1 = -5.5;
const SH = 6.0; // height of the shop ranges
const KH = 8.4; // top of the clerestory walls
const AX = 25; // outer face of the anchors
const AZ0 = -21;
const AZ1 = 3;
const AH = 11;

/** One anchor department store: a blank box with its entrance under a canopy. s = -1 west, 1 east. */
function anchor(b: Builder, s: 1 | -1, wall: number, band: number): void {
  const x0 = s * CX;
  const x1 = s * AX;
  const xc = (x0 + x1) / 2;
  const w = AX - CX;
  const d = AZ1 - AZ0;
  const zc = (AZ0 + AZ1) / 2;
  b.box(w, AH, d, wall, { at: [xc, 0.06, zc] });
  b.collider(w, d, { at: [xc, 0, zc] });
  b.box(w + 0.3, 1.4, d + 0.3, band, { at: [xc, AH - 0.8, zc] }); // a band round the top
  b.box(w - 0.6, 0.1, d - 0.6, P.asphalt, { at: [xc, AH + 0.6, zc] });
  b.box(3.0, 1.6, 2.4, P.aluminium, { at: [xc - s * 2, AH + 0.6, zc - 3] });
  // ribs on the long blank walls, so they are not quite blank
  for (let z = AZ0 + 2; z < AZ1 - 1; z += 4) b.box(0.3, AH - 1.0, 0.6, tint(wall, -0.05), { at: [x1 + s * 0.15, 0.06, z] });
  for (let x = Math.min(x0, x1) + 2; x < Math.max(x0, x1) - 1; x += 4) b.box(0.6, AH - 1.0, 0.3, tint(wall, -0.05), { at: [x, 0.06, AZ0 - 0.15] });
  // the entrance: glass doors in a recess, a deep canopy
  const ex = xc + s * 1.5;
  b.box(6.0, 3.2, 0.1, P.glassDark, { at: [ex, 0.06, AZ1 + 0.05], mat: 'glass' });
  for (let k = 0; k <= 4; k++) b.box(0.1, 3.2, 0.16, P.aluminium, { at: [ex - 3 + k * 1.5, 0.06, AZ1 + 0.08] });
  b.box(8.0, 0.5, 3.0, band, { at: [ex, 3.4, AZ1 + 1.5] });
  for (const dx of [-3.6, 3.6]) b.box(0.3, 3.4, 0.3, band, { at: [ex + dx, 0.06, AZ1 + 2.8] });
  // a loading dock at the back
  b.box(6.0, 1.2, 1.5, P.concrete, { at: [xc, 0.06, AZ0 - 0.75] });
  b.panel(3.0, 3.2, P.aluminium, { at: [xc - 1.5, 1.2, AZ0], facing: '-z', depth: 0.05 });
  b.panel(3.0, 3.2, P.aluminium, { at: [xc + 1.5, 1.2, AZ0], facing: '-z', depth: 0.05 });
}

/** The anchor's name: big letters on its front and its outer side. */
function anchorSigns(b: Builder, s: 1 | -1, color: number, n: number): void {
  const xc = (s * CX + s * AX) / 2;
  letters(b, n, 1.6, color, [xc, 7.4, AZ1 + 0.02]);
  letters(b, n, 1.6, color, [s * AX + s * 0.02, 7.4, (AZ0 + AZ1) / 2 + 2], s > 0 ? '+x' : '-x');
}

export const shoppingMall: BuildingDef = {
  id: 'shopping-mall',
  name: 'Enclosed shopping mall',
  style: 'Late modern commercial',
  date: '1976',
  summary:
    'The mall turns Main Street inside out. Two department stores, branches of the big downtown names, are set at the ends as anchors: windowless boxes that draw shoppers through a heated, skylit concourse lined with smaller shops, with a fountain, planters and benches where the old street had sidewalks and trees. ' +
    'Outside there is only parking. The idea was Victor Gruen’s, first built at Southdale near Minneapolis in 1956, and it was meant as a new town centre for the suburbs. ' +
    'The Lehigh Valley Mall opened by the highway outside Allentown in 1976, and the downtown department stores closed one after another in the years that followed.',
  materials: ['concrete block faced with brick', 'precast concrete panels', 'steel roof deck', 'glass skylights', 'terrazzo', 'asphalt'],
  lookFor: [
    { label: 'Anchor stores', note: 'Department stores at each end, blank boxes with their names in giant letters, pull shoppers past every shop in between.', at: [18.0, 8.6, 3.2] },
    { label: 'Skylit concourse', note: 'The street of shops is indoors, heated in winter and cooled in summer, under a long skylight. It is left off here to show the inside.', at: [-6.0, 7.0, -9.0] },
    { label: 'Fountain and planters', note: 'A fountain, trees in planters and benches make the concourse a town square that a company owns.', at: [0, 1.6, -9.0] },
    { label: 'Entrance canopy', note: 'Doors from the parking lot lead straight into the concourse under a deep canopy.', at: [0, 4.2, 3.6] },
    { label: 'Parking all round', note: 'The mall sits in a sea of parking; almost everyone comes by car.', at: [-14.0, 0.4, 12.0] },
  ],
  modelledOn: 'Southdale Center, Edina, Minnesota (Victor Gruen, 1956), the first fully enclosed mall, and the Lehigh Valley Mall, Whitehall Township (opened 1976); both very much reduced, since a real mall of this kind covers several hectares',
  influences: ['shopping-mall'],
  revisions: [
    {
      year: 2019,
      note: 'The department store at the east end closed in 2019, as hundreds did across the country in these years. Its signs were taken down and its doors boarded up, and the parking in front of it stands empty.',
    },
  ],
  build(b) {
    const open = b.cutaway;
    const closed = b.since(2019);
    const brick = b.variant === 0 ? tint(P.brickDark, 0.04) : b.pick([P.brickDark, P.brickBuff, tint(P.brickDark, 0.04)]);
    const panelWall = tint(P.concrete, 0.06);
    const trim = P.concreteWhite;

    // ---- the ground: asphalt everywhere, a concrete walk along the mall front
    b.box(60, 0.06, 50, P.tarmac, { jitter: false });
    b.box(2 * CX, 0.16, 3.0, P.concrete, { at: [0, 0, CZ1 + 1.5] });
    b.box(2 * AX, 0.16, 1.6, P.concrete, { at: [0, 0, AZ1 + 0.8] });

    // ---- the concourse block: two ranges of shops either side of the concourse, a clerestory and skylight over it
    const half = (x0: number, x1: number, z0: number, z1: number, h: number, c: number) => {
      b.box(x1 - x0, h, z1 - z0, c, { at: [(x0 + x1) / 2, 0.06, (z0 + z1) / 2] });
      b.collider(x1 - x0, z1 - z0, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2] });
    };
    half(-CX, -2.2, KZ1, CZ1, SH, brick); // the front range, split by the entrance
    half(2.2, CX, KZ1, CZ1, SH, brick);
    half(-CX, CX, CZ0, KZ0, SH, brick); // the back range
    b.box(4.4, 1.2, CZ1 - KZ1, brick, { at: [0, SH - 1.14, (KZ1 + CZ1) / 2] }); // over the entrance passage
    b.box(2 * CX + 0.3, 0.5, CZ1 - KZ1 + 0.3, trim, { at: [0, SH, (KZ1 + CZ1) / 2] });
    b.box(2 * CX + 0.3, 0.5, KZ0 - CZ0 + 0.3, trim, { at: [0, SH, (CZ0 + KZ0) / 2] });
    for (const z of [KZ0 + 0.15, KZ1 - 0.15]) {
      b.box(2 * CX, KH - SH, 0.3, brick, { at: [0, SH, z] }); // clerestory walls
      for (let x = -CX + 1.5; x < CX - 1; x += 3.0) b.panel(2.2, 1.6, P.glassDark, { at: [x, SH + 0.5, z + (z > KZ1 - 1 ? 0.15 : -0.15)], facing: z > KZ1 - 1 ? '+z' : '-z', depth: 0.05 });
    }
    // the skylight: a long glazed vault on steel ribs
    const kzc = (KZ0 + KZ1) / 2;
    const kw = KZ1 - KZ0;
    if (!open) b.vault(kw, 2 * CX, P.glass, { at: [0, KH, kzc], axis: 'x', squash: 0.45, segs: 8, mat: 'glass' });
    for (let x = -CX + 1; x <= CX - 1 + 0.01; x += 2.5) {
      const n = 8;
      for (let k = 0; k < n; k++) {
        const a0 = (k / n) * Math.PI;
        const a1 = ((k + 1) / n) * Math.PI;
        b.beam([x, KH + Math.sin(a0) * (kw / 2) * 0.45, kzc + Math.cos(a0) * (kw / 2)], [x, KH + Math.sin(a1) * (kw / 2) * 0.45, kzc + Math.cos(a1) * (kw / 2)], 0.1, 0.1, P.steel);
      }
    }
    b.box(2 * CX, 0.15, 0.4, P.steel, { at: [0, KH, KZ0 + 0.2] });
    b.box(2 * CX, 0.15, 0.4, P.steel, { at: [0, KH, KZ1 - 0.2] });

    // ---- inside the concourse: shopfronts both sides, terrazzo, the fountain, planters and benches
    b.box(2 * CX, 0.04, kw, tint(P.concreteWhite, -0.03), { at: [0, 0.06, kzc], jitter: false });
    const signs = [P.cladRed, P.cladBlue, P.cladYellow, P.cladGreen, P.neonBlue, P.doorRed, P.white];
    for (const side of [-1, 1] as const) {
      const z = side > 0 ? KZ1 : KZ0;
      const facing = side > 0 ? '-z' : '+z';
      for (let i = 0; i < 6; i++) {
        const x = -CX + 1.85 + i * 3.66;
        if (side > 0 && Math.abs(x) < 2.6) continue; // the entrance passage
        b.panel(3.2, 3.0, P.glassDark, { at: [x, 0.1, z], facing, depth: 0.06, mat: 'glass' });
        b.panel(3.2, 0.6, b.pick(signs), { at: [x, 3.3, z], facing, depth: 0.08 });
        b.panel(3.4, 0.2, P.timberBlack, { at: [x, 3.1, z], facing, depth: 0.07 });
      }
    }
    // the fountain: a round basin, water, three jets
    b.cyl(2.0, 0.5, trim, { at: [0, 0.06, kzc], segs: 12 });
    b.cyl(1.8, 0.05, P.water, { at: [0, 0.52, kzc], segs: 12, mat: 'glass' });
    b.cyl(0.4, 0.6, trim, { at: [0, 0.5, kzc], segs: 8 });
    b.loose(() => {
      for (const [dx, h] of [[0, 2.2], [-0.9, 1.2], [0.9, 1.2]] as [number, number][]) b.cyl(0.07, h, P.white, { at: [dx, 0.5, kzc], segs: 5, rTop: 0.02 });
    });
    b.collider(4.0, 4.0, { at: [0, 0, kzc] });
    // planters with trees, benches
    for (const x of [-7.2, 7.2]) {
      b.box(2.4, 0.6, 1.6, brick, { at: [x, 0.06, kzc] });
      b.box(2.2, 0.06, 1.4, P.soil, { at: [x, 0.66, kzc] });
      b.tree(4.0, { at: [x, 0.66, kzc], kind: 'round' });
      b.collider(2.4, 1.6, { at: [x, 0, kzc] });
      b.loose(() => {
        for (const dz of [-1.6, 1.6]) {
          b.box(1.8, 0.08, 0.5, P.oak, { at: [x + (x > 0 ? -3.2 : 3.2), 0.5, kzc + dz] });
          b.box(1.8, 0.44, 0.1, trim, { at: [x + (x > 0 ? -3.2 : 3.2), 0.06, kzc + dz] });
        }
      });
    }
    for (const x of [-3.2, 3.2]) {
      b.cyl(0.5, 0.5, brick, { at: [x, 0.06, kzc + 2.2], segs: 8 });
      b.lasting(() => {
        b.blob(0.5, P.leafDark, { at: [x, 0.85, kzc + 2.2], stretch: [1, 0.8, 1], detail: 0 });
      });
    }

    // ---- the main entrance from the lot: a glass front to the passage, a deep canopy with the mall's name
    b.box(4.4, 3.0, 0.1, P.glassDark, { at: [0, 0.06, CZ1 - 0.05], mat: 'glass' });
    for (const dx of [-2.2, -1.1, 0, 1.1, 2.2]) b.box(0.1, 3.0, 0.16, P.aluminium, { at: [dx, 0.06, CZ1 - 0.02] });
    b.box(9.0, 0.6, 3.6, trim, { at: [0, 3.4, CZ1 + 1.8] });
    b.box(9.0, 0.3, 0.1, P.cladRed, { at: [0, 3.55, CZ1 + 3.62] });
    for (const dx of [-4.2, 4.2]) b.box(0.4, 3.4, 0.4, trim, { at: [dx, 0.06, CZ1 + 3.3] });
    letters(b, 4, 0.9, P.cladRed, [0, 4.05, CZ1 + 3.6]);
    // the outer faces of the shop ranges: blank brick with a few service doors at the back
    for (const x of [-7.0, 0.0, 7.0]) b.panel(1.0, 2.2, P.cladGrey, { at: [x, 0.06, CZ0], facing: '-z', depth: 0.05 });
    b.box(1.6, 1.4, 1.4, P.cladGreen, { at: [4.0, 0.06, CZ0 - 1.2] }); // dumpster

    // ---- the two anchors
    anchor(b, -1, brick, trim);
    anchor(b, 1, panelWall, P.cladGrey);
    anchorSigns(b, -1, P.cladRed, 6);

    // ---- the lot: stripes, lamp standards, a sign by the drive
    stalls(b, 16, 2.7, 5.0, [-7.0, 0.06, 8.6]);
    stalls(b, 16, 2.7, 5.0, [-7.0, 0.06, 13.6]);
    stalls(b, 5, 2.7, 5.0, [22.5, 0.06, 13.6]);
    for (const s of [-1, 1]) for (let z = -18; z <= 2; z += 2.7) b.box(5.0, 0.012, 0.12, P.white, { at: [s * 27.5, 0.06, z], jitter: false });
    for (const x of [-16.0, 2.0, 18.0]) lamp(b, 'modern', [x, 0.06, 11.1], Math.PI / 2);
    b.group({ at: [-26.0, 0.06, 22.5] }, () => {
      b.box(5.0, 0.6, 1.0, brick);
      b.box(4.4, 1.8, 0.6, trim, { at: [0, 0.6, 0] });
      letters(b, 4, 0.8, P.cladRed, [0, 1.1, 0.31]);
    });
    b.collider(5.0, 1.0, { at: [-26.0, 0, 22.5] });

    // ---- the east anchor's signs, until it closes in 2019; then its name comes down and its doors are boarded
    if (!closed) anchorSigns(b, 1, P.cladBlue, 7);
    else {
      const xc = (CX + AX) / 2;
      b.box(9.6, 1.9, 0.04, tint(P.concrete, 0.12), { at: [xc, 7.2, AZ1 + 0.02], jitter: false }); // the clean patch where the letters were
      b.box(0.04, 1.9, 9.6, tint(P.concrete, 0.12), { at: [AX + 0.02, 7.2, (AZ0 + AZ1) / 2 + 2], jitter: false });
      b.box(6.0, 3.2, 0.06, P.pine, { at: [xc + 1.5, 0.06, AZ1 + 0.14], jitter: false }); // plywood over the doors
    }

    // ---- cars: a busy lot in 1976, a thinner one, of newer cars, after the anchor closes
    const paint = [P.cladRed, P.cream, P.doorBlue, P.cladYellow, P.white, P.doorGreen, P.leafAutumn, P.brickBuff];
    const spots: [number, number, number][] = closed
      ? [[-20.5, 8.8, 0], [-17.8, 13.4, Math.PI], [-9.7, 8.6, 0], [-1.6, 8.8, 0], [-26.8, -6.0, Math.PI / 2]]
      : [[-20.5, 8.8, 0], [-17.8, 13.4, Math.PI], [-12.4, 8.6, 0], [-9.7, 8.6, 0], [-1.6, 8.8, 0], [3.8, 13.6, Math.PI], [9.2, 8.7, 0], [14.6, 8.6, 0], [17.3, 13.4, Math.PI], [27.0, -3.0, -Math.PI / 2]];
    for (const [x, z, r] of spots) car(b, closed ? 'modern' : 'sixties', b.pick(paint), [x, 0.06, z], r);
    if (!closed) {
      cart(b, [-12.0, 0.06, 4.5], 1.0);
      cart(b, [6.5, 0.06, 5.0], -0.6);
    }
  },
};
