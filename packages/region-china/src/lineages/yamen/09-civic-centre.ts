import { P, car, lamp, mix, spread, tint, type BuildingDef } from '@ah/kit';
import { Flat, flagpole, plaque } from './shared';

/*
 * Stands alone on a plot of 80 x 60 in the new district: the block across the back, the square in
 * front of it running out to a wide road along the front (+Z). Cars reach the building by a side
 * drive on the east to a car park beside the block; the back needs only a service lane.
 */

/** The long block: two wings of stone and glass either side of a glass atrium. */
const X1 = 33;
const AX = 7.5;
const Z0 = -25;
const Z1 = -7;
const ZC = (Z0 + Z1) / 2;
const D = Z1 - Z0;
const PL = 1.2;
const FL = 4.2;
const NF = 5;
const TOP = PL + FL * NF;
const ATOP = TOP + 3.6;
/** The atrium's glass front stands forward of the wings. */
const AZ1 = Z1 + 2.5;

export const civicCentre: BuildingDef = {
  id: 'civic-centre',
  name: 'Administrative centre',
  style: 'Contemporary civic',
  date: '2008',
  summary:
    'In the 2000s many county and city governments across China left their old offices in the town and moved to new administrative centres in the development districts, laid out on axes with a square in front. ' +
    'This one is generic: a long block faced in pale stone over glass, a full-height glass atrium in the middle, a canopy reaching out over the entrance, and before it a paved square with the flag on the axis, fountains, lawns and rows of young trees. ' +
    'The size of such buildings drew criticism, and from 2013 the central government restricted the building of new government offices.',
  materials: ['steel and reinforced concrete frame', 'pale granite cladding', 'glass curtain wall', 'aluminium', 'granite paving'],
  lookFor: [
    { label: 'Glass atrium', note: 'The middle of the block is a full-height hall of glass, higher than the wings, where the public enters.', at: [0, TOP - 2, AZ1 + 0.1] },
    { label: 'Projecting canopy', note: 'A thin flat roof reaching far out over the entrance steps on a few slender columns.', at: [8, PL + 9.6, 1.0] },
    { label: 'Stone over glass', note: 'The wings are faced with pale stone in a grid of piers and bands, with glass between them.', at: [-20, PL + 10, Z1 + 0.6] },
    { label: 'The square', note: 'A paved square far bigger than the crowds it receives, with the flag on the axis and fountains either side.', at: [0, 1, 16] },
    { label: 'Fountains', note: 'Two long pools with rows of jets, switched on for visitors and holidays.', at: [16, 1.2, 14] },
  ],
  modelledOn:
    'No single building: the administrative centres built by many Chinese counties and cities in the 2000s in their new districts, a long symmetrical block on an axis facing a large square',
  influences: ['industrial-park'],
  build(b) {
    const stone = mix(P.concreteWhite, P.jinshanGranite, 0.35);
    const stoneD = tint(stone, -0.1);
    const glass = P.glassDark;
    const glassA = P.glass;
    const f = new Flat(b);

    // ------------------------------------------------ the podium and the steps all along the front
    b.box(X1 * 2 + 2, PL, D + 6, stoneD, { at: [0, 0, ZC + 2] });
    b.deck(X1 * 2 + 2, D + 6, PL, { at: [0, 0, ZC + 2] });
    b.stairs(AX * 2 + 10, PL, 3.0, 7, stone, { at: [0, 0, Z1 + 5 + 1.5] });
    b.collider(X1 * 2 + 2, D + 6, { at: [0, 0, ZC + 2] });

    // ------------------------------------------------ the two wings: glass behind a grid of stone piers and floor bands
    for (const s of [-1, 1]) {
      const xa = s * AX;
      const xb = s * X1;
      const xc = (xa + xb) / 2;
      const w = Math.abs(xb - xa);
      b.box(w, FL * NF, D, glass, { at: [xc, PL, ZC], mat: 'glass' });
      for (let i = 0; i <= NF; i++) b.box(w + 0.3, i === NF ? 1.2 : 0.55, D + 0.6, stone, { at: [xc, PL + i * FL - (i === 0 ? 0 : 0.3), ZC], jitter: false });
      // piers on the long faces, a stone end wall with slit windows
      for (const x of spread(9, Math.min(xa, xb) + 1.4, Math.max(xa, xb) - 1.4)) {
        for (const z of [Z1 + 0.25, Z0 - 0.25]) b.box(0.7, FL * NF, 0.6, stone, { at: [x, PL, z], jitter: false });
      }
      b.box(1.0, FL * NF + 0.9, D + 0.6, stone, { at: [xb + s * 0.35, PL, ZC] });
      for (const z of spread(4, Z0 + 3, Z1 - 3)) f.rect(glass, [xb + s * 0.86, PL, z], s > 0 ? '+x' : '-x', 0, 1.0, 0.6, FL * NF - 2, 0.02, 'glass');
      // plant on the roof
      b.box(8, 2.4, 6, stoneD, { at: [s * 20, TOP + 0.9, ZC - 2] });
      b.box(4, 1.2, 3, P.aluminium, { at: [s * 27, TOP + 0.9, ZC + 3] });
    }
    b.collider(X1 * 2 + 1, D + 0.6, { at: [0, PL, ZC] });

    // ------------------------------------------------ the atrium: a taller glass box with mullions and a flat cap
    b.box(AX * 2, ATOP - PL, AZ1 - Z0, glassA, { at: [0, PL, (Z0 + AZ1) / 2], mat: 'glass' });
    for (const x of spread(7, -AX + 0.1, AX - 0.1)) b.box(0.14, ATOP - PL, 0.2, P.aluminium, { at: [x, PL, AZ1 + 0.05], jitter: false });
    for (let i = 1; i < 6; i++) b.box(AX * 2, 0.12, 0.2, P.aluminium, { at: [0, PL + i * (ATOP - PL) / 6, AZ1 + 0.05], jitter: false });
    b.box(AX * 2 + 2.4, 0.7, AZ1 - Z0 + 2.4, stone, { at: [0, ATOP, (Z0 + AZ1) / 2] });

    // ------------------------------------------------ the canopy over the entrance, on four slender columns
    const CZ0 = AZ1;
    const CZ1 = AZ1 + 9.5;
    const CY = PL + 9.0;
    b.box(AX * 2 + 9, 0.6, CZ1 - CZ0, P.aluminium, { at: [0, CY, (CZ0 + CZ1) / 2] });
    b.box(AX * 2 + 9.2, 0.12, CZ1 - CZ0 + 0.2, stoneD, { at: [0, CY + 0.6, (CZ0 + CZ1) / 2], jitter: false });
    for (const x of [-9, -3, 3, 9]) {
      b.cyl(0.22, CY, P.aluminium, { at: [x, 0, CZ1 - 1.6], segs: 8 });
      b.collider(0.5, 0.5, { at: [x, 0, CZ1 - 1.6] });
    }
    // downlights under the canopy
    for (const x of [-8, 0, 8]) b.box(0.6, 0.04, 0.6, P.windowLit, { at: [x, CY - 0.04, CZ0 + 4], jitter: false });
    b.light([0, PL + 1, CZ0 + 4], 9, 0xfff0d8);
    // the name of the government, in red characters along the canopy edge
    plaque(b, f, [0, CY + 0.02, CZ1], '+z', 13.0, 0.5, P.aluminium, P.sloganRed);
    // a revolving door and two leaves either side
    f.rect(P.glassDark, [0, PL, AZ1], '+z', 0, 0, 7, 3.4, 0.08);
    f.rect(P.aluminium, [0, PL, AZ1], '+z', 0, 3.4, 7.2, 0.2, 0.1);

    // ------------------------------------------------ the square: granite paving with joints, lawns, trees
    const SZ0 = Z1 + 3;
    const SZ1 = 29.5;
    b.box(80, 0.08, SZ1 - SZ0, P.paving, { at: [0, 0, (SZ0 + SZ1) / 2], jitter: false });
    for (const x of spread(9, -36, 36)) b.box(0.1, 0.02, SZ1 - SZ0, tint(P.paving, -0.12), { at: [x, 0.08, (SZ0 + SZ1) / 2], jitter: false });
    for (const z of spread(5, SZ0 + 4, SZ1 - 2)) b.box(80, 0.02, 0.1, tint(P.paving, -0.12), { at: [0, 0.08, z], jitter: false });
    for (const s of [-1, 1]) {
      b.box(6, 0.14, SZ1 - SZ0 - 4, P.grass, { at: [s * 31, 0, (SZ0 + SZ1) / 2 + 1.5], jitter: false });
      for (const z of spread(4, SZ0 + 4, SZ1 - 3)) b.tree(5.5, { at: [s * 31, 0, z] });
    }

    // ------------------------------------------------ the flag on the axis, the fountains either side, lamps
    flagpole(b, [0, 0, 16], 20, P.sloganRed, stone);
    for (const s of [-1, 1]) {
      const fx = s * 15;
      const fz = 15;
      b.box(9.4, 0.5, 15.4, stone, { at: [fx, 0, fz] });
      b.box(8.6, 0.06, 14.6, P.water, { at: [fx, 0.47, fz], mat: 'glass', jitter: false });
      b.collider(9.4, 15.4, { at: [fx, 0, fz] });
      for (const dx of [-2.4, 0, 2.4]) {
        for (const dz of spread(5, -6, 6)) {
          b.loose(() => {
            b.cyl(0.07, 1.6, 0xeaf3f5, { at: [fx + dx, 0.45, fz + dz], rTop: 0.02, segs: 4, jitter: false });
            b.cyl(0.3, 0.12, 0xeaf3f5, { at: [fx + dx, 0.45, fz + dz], rTop: 0.1, segs: 5, jitter: false });
          });
        }
      }
      for (const z of [6, 24]) lamp(b, 'modern', [s * 7, 0, z], s > 0 ? -Math.PI / 2 : Math.PI / 2);
    }

    // ------------------------------------------------ the east drive and car park, the service lane behind
    b.box(5.6, 0.07, 60, P.asphalt, { at: [37.2, 0, 0], jitter: false });
    b.box(5.5, 0.07, 4, P.asphalt, { at: [-37.2, 0, -27.5], jitter: false });
    b.box(80, 0.07, 4.2, P.asphalt, { at: [0, 0, -27.8], jitter: false });
    const cars = [P.doorBlack, P.aluminium, P.whiteRender, P.doorBlack, tint(P.glassDark, -0.2)];
    cars.forEach((c, i) => car(b, 'modern', c, [38.6, 0, -24 + i * 5.4], 0));
    f.flush();
  },
};
