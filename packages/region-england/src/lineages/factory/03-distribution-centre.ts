import { P, car, lamp, linspace, mix, spread, tint, type BuildingDef, type Builder } from '@ah/kit';
import { bays, fence, tractorUnit, trailer } from './shared';
import { lettering as sign } from '../market/retail';

/** The shed: its ends, back and front (where the docks are), eaves height and the rise of the roof. */
const S = { x0: -31, x1: 31, z0: -21.7, z1: -1, h: 13, rise: 1.6 };
const SW = S.x1 - S.x0;
const SD = S.z1 - S.z0;
const SZ = (S.z0 + S.z1) / 2;
/** The dock doors along the front, 4 m apart. */
const DOCKS = linspace(9, -12, 20);
/** The office in the front corner. */
const O = { x: -24, z: 3, w: 14, d: 8, h: 7.6 };

/** A shallow circular arc over a span of 2·half rising `rise`: height above the eaves at offset u. */
function arc(half: number, rise: number) {
  const R = (half * half + rise * rise) / (2 * rise);
  return (u: number) => rise - R + Math.sqrt(Math.max(0, R * R - u * u));
}

/** An articulated lorry or a lone trailer backed on to a dock: the trailer's back is at `at`. */
function atDock(b: Builder, at: [number, number, number], box: number, stripe: number, cab: number | null): void {
  b.group({ at }, () => {
    trailer(b, box, stripe, cab !== null);
    if (cab !== null) b.group({ at: [0, 0, 12.4] }, () => tractorUnit(b, cab));
  });
}

export const distributionCentre: BuildingDef = {
  id: 'distribution-centre',
  name: 'Distribution centre',
  style: 'Contemporary industrial',
  date: 'c. 2004',
  summary:
    'From the 1980s the big retailers took over their own distribution, sending goods from a few huge warehouses to their shops by lorry, and the warehouses went where the motorways and by-passes meet. ' +
    'The Midlands became the favourite place for them, since a lorry from there can reach most of the people of Great Britain in about four hours. ' +
    'The shed is a steel frame clad in composite panels, two skins of steel with insulating foam between, under a shallow curved roof, and it is tall enough inside for racking stacked a dozen metres high. ' +
    'Lorries back on to dock doors along one side, a glazed office at the corner is the only part built for people to sit in, and a fence and a gatehouse check everything in and out.',
  materials: ['steel portal frame', 'composite steel panels', 'standing-seam steel roof', 'glass', 'concrete yard'],
  lookFor: [
    { label: 'Dock doors', note: 'Each door has a rubber shelter that closes round the back of a trailer and a leveller that bridges to its floor, so pallets are driven straight in by forklift.', at: [DOCKS[2], 4.9, S.z1 + 0.7] },
    { label: 'Composite panels', note: 'Steel sheets bonded either side of a foam core, made in a factory and hung in long horizontal strips, grey at the foot and paler above so the great wall looks lower.', at: [S.x1 + 0.1, 7, SZ + 4] },
    { label: 'Curved roof', note: 'A shallow arch of steel sheet over the whole span, with long seams that stand up so rain runs off without the sheets needing holes to fix them.', at: [8, S.h + S.rise + 0.2, SZ] },
    { label: 'Glazed office', note: 'Two floors of offices in a glass box at the corner, with sunshades over the windows: the only part of the building made to look at.', at: [O.x + O.w / 2 + 0.2, 5, O.z + O.d / 2 + 0.2] },
    { label: 'Gatehouse', note: 'Every lorry is booked in and out here, at a barrier in the security fence that runs round the whole site.', at: [20, 3.3, 18.2] },
  ],
  build(b) {
    const low = P.cladGrey;
    const white = P.cladWhite;
    const pale = mix(P.cladWhite, P.cladGrey, 0.35);
    const brand = b.pick([P.cladBlue, P.cladGreen, P.cladRed]);
    const doorCol = b.pick([P.cladBlue, P.cladGrey, P.cladYellow]);
    const roofCol = P.zinc;

    // ---- the shed: banded walls of composite panels, darkest at the foot
    b.box(SW, 2.4, SD, low, { at: [0, 0, SZ] });
    b.box(SW - 0.04, 6.6, SD - 0.04, white, { at: [0, 2.4, SZ] });
    b.box(SW, S.h - 9, SD, pale, { at: [0, 9, SZ] });
    // panel joints on the front and the two ends, and silver corner flashings
    for (const y of [1.2, 3.5, 5.7, 7.9, 10.0, 12.0]) {
      b.box(SW + 0.04, 0.05, 0.04, tint(y < 2.4 ? low : white, -0.1), { at: [0, y, S.z1], jitter: false });
      b.sym((s) => b.box(0.04, 0.05, SD + 0.04, tint(y < 2.4 ? low : white, -0.1), { at: [s * (SW / 2), y, SZ], jitter: false }));
    }
    for (const [x, z] of [[S.x0, S.z1], [S.x1, S.z1], [S.x0, S.z0], [S.x1, S.z0]]) b.box(0.3, S.h, 0.3, P.aluminium, { at: [x, 0, z] });
    b.box(SW + 0.3, 0.45, 0.3, P.aluminium, { at: [0, S.h - 0.45, S.z1] });
    b.box(SW + 0.3, 0.45, 0.3, P.aluminium, { at: [0, S.h - 0.45, S.z0] });
    // the curved roof, and the curved tops of the end walls under it
    const half = SD / 2 + 0.4;
    const top = arc(half, S.rise);
    const n = 12;
    const outline: [number, number][] = [];
    for (let i = 0; i <= n; i++) {
      const u = -half + (2 * half * i) / n;
      outline.push([u, top(u)]);
    }
    for (let i = n; i >= 0; i--) {
      const u = -half + (2 * half * i) / n;
      outline.push([u, top(u) - 0.3]);
    }
    b.extrude(outline, SW + 0.6, roofCol, { at: [0, S.h, SZ], rotY: -Math.PI / 2 });
    const fill: [number, number][] = [[-SD / 2, 0], [SD / 2, 0]];
    for (let i = n; i >= 0; i--) {
      const u = -SD / 2 + (SD * i) / n;
      fill.push([u, top(u) - 0.29]);
    }
    b.extrude(fill, SW, pale, { at: [0, S.h, SZ], rotY: -Math.PI / 2 });
    // standing seams picked out on the roof, and a few rooflight strips
    for (let i = 1; i < 6; i++) {
      const x = S.x0 + (SW * i) / 6;
      for (let k = 0; k < n; k++) {
        const u0 = -half + (2 * half * k) / n;
        const u1 = u0 + (2 * half) / n;
        if (k > 1 && k < n - 2 && i % 2 === 1) b.beam([x, S.h + top(u0) + 0.02, SZ + u0], [x, S.h + top(u1) + 0.02, SZ + u1], 2.2, 0.04, P.glass, { mat: 'glass', jitter: false });
      }
    }
    // a fire exit and a louvre or two on the ends and back
    b.sym((s) => {
      b.panel(1.0, 2.1, low, { at: [s * (SW / 2), 0, SZ - 4], facing: s > 0 ? '+x' : '-x', depth: 0.08 });
      b.panel(3.0, 1.2, tint(low, -0.08), { at: [s * (SW / 2), 10.4, SZ + 3], facing: s > 0 ? '+x' : '-x', depth: 0.08 });
    });
    for (const x of [-20, 0, 20]) b.panel(1.0, 2.1, low, { at: [x, 0, S.z0], facing: '-z', depth: 0.08 });

    // ---- the company's name high on the front, lit at night
    b.box(2.6, 2.6, 0.12, brand, { at: [-7.6, 9.6, S.z1 + 0.06] });
    b.box(1.2, 1.2, 0.06, white, { at: [-7.6, 10.3, S.z1 + 0.14], rotY: Math.PI / 4, jitter: false });
    sign(b, 'MERETON FREIGHT', 1.3, P.neonBlue, [3.4, 10.2, S.z1 + 0.02]);

    // ---- the docks: door, rubber shelter, leveller, bumpers and a stop-go light at each
    DOCKS.forEach((x, k) => {
      const f = S.z1;
      b.box(3.0, 3.0, 0.08, doorCol, { at: [x, 1.2, f + 0.04] });
      for (const y of [1.95, 2.7, 3.45]) b.box(3.0, 0.04, 0.03, tint(doorCol, -0.15), { at: [x, y, f + 0.09], jitter: false });
      b.sym((s) => b.box(0.45, 3.4, 0.7, P.black, { at: [x + s * 1.75, 1.0, f + 0.35] }));
      b.box(3.95, 0.7, 0.7, P.black, { at: [x, 4.2, f + 0.35] });
      b.box(2.6, 1.2, 0.12, P.concreteDark, { at: [x, 0, f + 0.06] });
      b.sym((s) => b.box(0.3, 0.45, 0.3, P.black, { at: [x + s * 1.1, 0.75, f + 0.15] }));
      b.box(0.22, 0.5, 0.1, P.cladGrey, { at: [x + 2.25, 1.6, f + 0.05] });
      b.box(0.12, 0.12, 0.04, k % 3 === 1 ? P.neonBlue : P.neonRed, { at: [x + 2.25, 1.9, f + 0.12], jitter: false });
      // the bay lines painted on the yard
      b.sym((s) => b.box(0.12, 0.02, 14, P.cladYellow, { at: [x + s * 2.0, 0.03, f + 7.2], jitter: false }));
    });

    // ---- the glazed office in the front corner, two floors with sunshades
    const of = O.z + O.d / 2;
    const ox1 = O.x + O.w / 2;
    b.box(O.w, O.h, O.d, low, { at: [O.x, 0, O.z] });
    b.box(O.w - 0.2, O.h - 0.5, 0.08, P.glassDark, { at: [O.x, 0.3, of + 0.04], mat: 'glass' });
    b.box(0.08, O.h - 0.5, O.d - 0.2, P.glassDark, { at: [ox1 + 0.04, 0.3, O.z], mat: 'glass' });
    for (const x of spread(10, -O.w / 2 + 0.1, O.w / 2 - 0.1)) b.box(0.08, O.h - 0.5, 0.16, P.aluminium, { at: [O.x + x, 0.3, of + 0.08], jitter: false });
    for (const z of spread(6, -O.d / 2 + 0.1, O.d / 2 - 0.1)) b.box(0.16, O.h - 0.5, 0.08, P.aluminium, { at: [ox1 + 0.08, 0.3, O.z + z], jitter: false });
    for (const y of [0.3, 3.6]) {
      b.box(O.w, 0.5, 0.14, P.aluminium, { at: [O.x, y + 3.0, of + 0.07], jitter: false });
      b.box(0.14, 0.5, O.d, P.aluminium, { at: [ox1 + 0.07, y + 3.0, O.z], jitter: false });
      // brise-soleil: a shelf of louvres over each floor's windows
      b.box(O.w + 0.4, 0.06, 0.9, P.aluminium, { at: [O.x, y + 3.0, of + 0.5] });
    }
    b.box(O.w + 0.3, 0.6, O.d + 0.3, P.aluminium, { at: [O.x, O.h - 0.2, O.z] });
    // entrance: a canopy on steel posts over glass doors, and a sign
    b.box(4.4, 0.25, 2.6, white, { at: [O.x + 3, 2.9, of + 1.3] });
    b.sym((s) => b.cyl(0.08, 2.9, P.steel, { at: [O.x + 3 + s * 2.0, 0, of + 2.4], segs: 6 }));
    b.box(2.0, 2.3, 0.1, P.glass, { at: [O.x + 3, 0, of + 0.12], mat: 'glass' });
    b.box(1.2, 2.4, 0.3, P.cladGrey, { at: [-15.8, 0, 8.6] });
    b.box(1.0, 0.8, 0.32, brand, { at: [-15.8, 1.4, 8.6] });
    b.box(0.8, 0.12, 0.34, P.windowLit, { at: [-15.8, 0.9, 8.6], jitter: false });

    // ---- the ground: a concrete yard for the lorries, a tarmac car park, a grass strip between
    b.box(46.8, 0.03, 22.8, P.concrete, { at: [8.4, 0, 10.4], jitter: false });
    b.box(16.8, 0.03, 14.8, P.tarmac, { at: [-23.4, 0, 14.4], jitter: false });
    b.box(1.2, 0.08, 14.8, P.grass, { at: [-14.4, 0, 14.4], jitter: false });
    b.box(0.15, 0.15, 14.8, P.concrete, { at: [-13.75, 0, 14.4] });
    for (const z of [10.5, 15, 19.5]) b.tree(b.range(5, 7), { at: [-14.4, 0, z], kind: 'round' });
    bays(b, 6, 2.5, 4.8, [-23.5, 0.03, 10.0]);
    bays(b, 6, 2.5, 4.8, [-23.5, 0.03, 18.6]);
    const cars = [P.cladRed, 0x9aa0a6, P.cladBlue, P.black, P.white, 0x7a8a7a];
    for (const [x, z, r] of [[-29.75, 10.0, 0], [-27.25, 10.0, 0], [-22.25, 10.0, 0], [-24.75, 18.6, Math.PI], [-19.75, 18.6, Math.PI]] as const) {
      car(b, 'modern', b.pick(cars), [x, 0, z], r + Math.PI);
    }

    // ---- lorries at the docks, and trailers waiting in the yard
    const box = [P.cladWhite, P.white, mix(P.cladWhite, P.cladGrey, 0.15)];
    const dock = S.z1 + 0.75;
    atDock(b, [DOCKS[0], 0, dock], b.pick(box), brand, null);
    atDock(b, [DOCKS[1], 0, dock], b.pick(box), brand, b.pick([P.cladRed, P.white, P.cladBlue]));
    atDock(b, [DOCKS[4], 0, dock], b.pick(box), brand, null);
    atDock(b, [DOCKS[6], 0, dock], b.pick(box), P.cladYellow, null);
    atDock(b, [DOCKS[8], 0, dock], b.pick(box), brand, b.pick([P.cladGreen, P.white, P.cladYellow]));
    for (const x of [25.0, 28.4]) b.group({ at: [x, 0, 1.0] }, () => trailer(b, b.pick(box), b.pick([brand, P.cladYellow]), false));

    // ---- the gatehouse on its island, barriers, and the security fence
    const gx = 20;
    const gz = 18.2;
    b.box(2.2, 0.15, 6.0, P.concrete, { at: [gx, 0, gz + 0.3] });
    b.box(2.6, 2.7, 3.6, white, { at: [gx, 0.15, gz] });
    b.box(2.7, 1.2, 3.7, P.glassDark, { at: [gx, 1.2, gz], mat: 'glass' });
    b.box(3.6, 0.3, 4.8, P.cladGrey, { at: [gx, 2.85, gz] });
    b.panel(0.9, 2.0, low, { at: [gx - 1.3, 0.15, gz - 0.9], facing: '-x', depth: 0.06 });
    for (const [px, pz, dir] of [[gx - 1.2, gz + 2.7, -1], [gx + 1.2, gz - 2.3, 1]] as const) {
      b.box(0.35, 1.1, 0.35, P.white, { at: [px, 0, pz] });
      b.box(4.4, 0.1, 0.1, P.white, { at: [px + dir * 2.3, 0.95, pz] });
      for (const t of [0.6, 1.6, 2.6, 3.6]) b.box(0.4, 0.11, 0.11, P.cladRed, { at: [px + dir * (t + 0.2), 0.95, pz], jitter: false });
    }
    const fc = P.shutterGreen;
    fence(b, -31.8, 21.8, 13.6, 21.8, 2.4, fc);
    fence(b, 26.4, 21.8, 31.8, 21.8, 2.4, fc);
    b.sym((s) => {
      fence(b, s * 31.8, 21.8, s * 31.8, -1.5, 2.4, fc);
      fence(b, s * 31.8, -1.5, s * 31.0, -1.5, 2.4, fc);
    });
    lamp(b, 'modern', [-13.75, 0, 8.4], Math.PI / 2);
    lamp(b, 'modern', [2, 0, 21.2], Math.PI);
    lamp(b, 'modern', [31.2, 0, 16], -Math.PI / 2);

    b.collider(SW, SD, { at: [0, 0, SZ] });
    b.collider(O.w, O.d, { at: [O.x, 0, O.z] });
    b.collider(2.6, 3.6, { at: [gx, 0, gz] });
  },
};
