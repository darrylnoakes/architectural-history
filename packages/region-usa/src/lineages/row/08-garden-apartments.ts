import { P, car, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { boxes, patch, quad, soup, wallRects, windows, type BoxSpec, type Rect } from './shared';

const L = 21.6;
const D = 8.6;
const ZF = 1.0; // front wall; the parking lot is in front
const ZB = ZF - D;
const ZC = (ZF + ZB) / 2;
const BASE = 0.3;
const FH = 2.75;
const BRICK_TOP = BASE + 2 * FH; // two storeys of brick...
const TOP = BASE + 3 * FH; // ...and the third inside the false mansard
const MOV = 0.35; // the mansard's foot stands out this far
const MIN = 0.75; // its top is set back this far
const MTOP = TOP + 0.5;

/** The false mansard: a steep shingled skirt round the top storey, a flat roof inside it. */
function mansard(b: Builder, color: number, roof: number): void {
  const x0 = -L / 2 - MOV;
  const x1 = L / 2 + MOV;
  const z0 = ZB - MOV;
  const z1 = ZF + MOV;
  const y0 = BRICK_TOP - 0.15;
  const ix0 = -L / 2 + MIN;
  const ix1 = L / 2 - MIN;
  const iz0 = ZB + MIN;
  const iz1 = ZF - MIN;
  const out: number[] = [];
  quad(out, [x0, y0, z1], [x1, y0, z1], [ix1, MTOP, iz1], [ix0, MTOP, iz1]);
  quad(out, [x1, y0, z0], [x0, y0, z0], [ix0, MTOP, iz0], [ix1, MTOP, iz0]);
  quad(out, [x1, y0, z1], [x1, y0, z0], [ix1, MTOP, iz0], [ix1, MTOP, iz1]);
  quad(out, [x0, y0, z0], [x0, y0, z1], [ix0, MTOP, iz1], [ix0, MTOP, iz0]);
  soup(b, out, color);
  // the soffit under the foot of the skirt, and the flat roof
  b.box(L + 2 * MOV, 0.12, D + 2 * MOV, P.white, { at: [0, y0 - 0.12, ZC] });
  b.box(ix1 - ix0, 0.1, iz1 - iz0, roof, { at: [0, MTOP - 0.05, ZC] });
}

/** A dormer for a top-floor window standing out of the mansard on the wall facing ±z (or ±x). */
function dormers(b: Builder, list: { x: number; z: number; f: '+z' | '-z' | '+x' | '-x'; w: number }[], wall: number, roof: number): void {
  const bx: BoxSpec[] = [];
  const caps: BoxSpec[] = [];
  for (const d of list) {
    const along = d.f === '+z' || d.f === '-z';
    const depth = MOV + 0.9;
    const s = d.f === '+z' || d.f === '+x' ? 1 : -1;
    const y0 = BRICK_TOP + 0.2;
    const h = 2.0;
    if (along) {
      bx.push([d.x, y0, d.z + s * (MOV - depth / 2), d.w + 0.4, h, depth]);
      caps.push([d.x, y0 + h, d.z + s * (MOV - depth / 2 + 0.05), d.w + 0.6, 0.14, depth + 0.1]);
    } else {
      bx.push([d.x + s * (MOV - depth / 2), y0, d.z, depth, h, d.w + 0.4]);
      caps.push([d.x + s * (MOV - depth / 2 + 0.05), y0 + h, d.z, depth + 0.1, 0.14, d.w + 0.6]);
    }
  }
  boxes(b, bx, wall);
  boxes(b, caps, roof);
}

export const gardenApartments: BuildingDef = {
  id: 'garden-apartments',
  name: 'Garden apartments',
  style: 'Suburban vernacular of the 1970s',
  date: 'c. 1972',
  summary:
    'By the 1970s the mills were still working but their hands no longer lived beside them. Young families, single workers and retirees rented apartments in "garden apartment" complexes put up by developers on cheap land at the edge of town, where zoning allowed them and a car was taken for granted. ' +
    'The blocks are three-storey walk-ups with no elevator: brick below, and the top floor tucked inside a false mansard of asphalt shingles that gives a flat-roofed box the look of a pitched roof. ' +
    'Each apartment has a balcony or patio with a sliding glass door and an air conditioner set through the wall. The parking lot takes up as much ground as the building, and the trash goes in a dumpster.',
  materials: ['brick veneer', 'asphalt shingles', 'aluminium sliding doors and railings', 'asphalt paving'],
  lookFor: [
    { label: 'False mansard', note: 'A steep skirt of asphalt shingles round the top storey: it looks like a roof but hides a flat one.', at: [-6.0, BRICK_TOP + 1.2, ZF + 0.4] },
    { label: 'Balconies and sliding doors', note: 'Each apartment gets a small outdoor room with an aluminium railing and a sliding glass door.', at: [4.8, BASE + FH + 0.9, ZF + 1.4] },
    { label: 'Through-wall air conditioners', note: 'A box under the window cools one room: cheaper than central air.', at: [-9.0, BASE + FH + 0.5, ZF + 0.35] },
    { label: 'Parking lot', note: 'A space for every apartment, in front of the door: the complex is built for people who drive.', at: [2.0, 0.2, 5.4] },
    { label: 'Dumpster', note: 'A steel bin emptied by a truck with forks replaced the garbage cans of the row.', at: [11.6, 1.5, 3.6] },
  ],
  build(b) {
    const brick = b.pick([P.brickRed, mix(P.brickRed, P.brickBuff, 0.35), P.brickDark, P.brickBuff]);
    const shingle = b.pick([P.asphaltShingle, mix(P.asphaltShingle, P.tileBrown, 0.4), tint(P.asphaltShingle, -0.05)]);
    const trim = P.white;
    const rail = b.pick([P.doorBlack, P.white, P.tileBrown]);
    const ac = mix(P.cream, P.aluminium, 0.5);

    // the block
    b.box(L, BRICK_TOP, D, brick, { at: [0, 0, ZC] });
    b.box(L + 0.05, BASE, D + 0.05, P.concrete, { at: [0, 0, ZC] });
    mansard(b, shingle, P.tarmac);
    b.collider(L, D, { at: [0, 0, ZC] });

    // bays: four flats a floor, two each side of the central stair hall
    const bays = [-8.1, -3.6, 3.6, 8.1];
    const front: Rect[] = [];
    const back: Rect[] = [];
    const sliders: Rect[] = [];
    const sliderBars: Rect[] = [];
    const units: BoxSpec[] = [];
    const slabs: BoxSpec[] = [];
    const railsTop: BoxSpec[] = [];
    const pickets: number[] = [];
    const dorm: { x: number; z: number; f: '+z' | '-z' | '+x' | '-x'; w: number }[] = [];
    for (const x of bays) {
      for (let f = 0; f < 2; f++) {
        const y = BASE + f * FH;
        front.push([x - 1.3, y + 0.85, 1.3, 1.3]);
        sliders.push([x + 0.9, y + 0.05, 1.9, 2.1]);
        sliderBars.push([x + 0.9, y + 0.1, 0.06, 2.0]);
        back.push([-(x - 1.0), y + 0.85, 1.3, 1.3], [-(x + 1.2), y + 0.85, 0.9, 1.1]);
        units.push([x - 1.3, y + 0.25, ZF + 0.2, 0.7, 0.45, 0.4]);
        units.push([x + 1.0, y + 0.25, ZB - 0.2, 0.7, 0.45, 0.4]);
        // a balcony (upstairs) or a patio slab (ground floor) before each sliding door
        const bw = 2.6;
        const bd = 1.4;
        const by = f === 0 ? 0.02 : y - 0.05;
        slabs.push([x + 0.9, by, ZF + bd / 2, bw, f === 0 ? 0.12 : 0.18, bd]);
        const ry = by + 0.18;
        railsTop.push([x + 0.9, ry + 0.95, ZF + bd - 0.03, bw, 0.06, 0.06], [x + 0.9 - bw / 2 + 0.03, ry + 0.95, ZF + bd / 2, 0.06, 0.06, bd], [x + 0.9 + bw / 2 - 0.03, ry + 0.95, ZF + bd / 2, 0.06, 0.06, bd]);
        if (f > 0) {
          for (let k = 0; k <= 16; k++) {
            const px = x + 0.9 - bw / 2 + (bw * k) / 16;
            quad(pickets, [px - 0.02, ry, ZF + bd - 0.03], [px + 0.02, ry, ZF + bd - 0.03], [px + 0.02, ry + 0.95, ZF + bd - 0.03], [px - 0.02, ry + 0.95, ZF + bd - 0.03]);
          }
          for (const s of [-1, 1]) {
            for (let k = 1; k <= 5; k++) {
              const pz = ZF + (bd * k) / 6;
              const px = x + 0.9 + s * (bw / 2 - 0.03);
              quad(pickets, [px, ry, pz - 0.02], [px, ry, pz + 0.02], [px, ry + 0.95, pz + 0.02], [px, ry + 0.95, pz - 0.02]);
            }
          }
        }
      }
      dorm.push({ x: x - 1.3, z: ZF, f: '+z', w: 1.3 }, { x: x + 0.9, z: ZF, f: '+z', w: 1.3 }, { x: x - 1.0, z: ZB, f: '-z', w: 1.3 });
    }
    windows(b, [0, 0, ZF], '+z', front, { frame: trim, meeting: true, sill: P.concrete });
    windows(b, [0, 0, ZF], '+z', sliders, { frame: P.aluminium, glass: P.glassDark, border: 0.07, mat: 'glass' });
    wallRects(b, sliderBars, P.aluminium, [0, 0, ZF], '+z', 0.08);
    windows(b, [0, 0, ZB], '-z', back, { frame: trim, meeting: true, sill: P.concrete });
    boxes(b, units, ac);
    boxes(b, slabs, P.concrete);
    boxes(b, railsTop, rail);
    soup(b, pickets, rail);
    // the top floor's windows, in dormers standing out of the mansard
    dorm.push({ x: L / 2, z: ZC + 1.5, f: '+x', w: 1.1 }, { x: -L / 2, z: ZC - 1.5, f: '-x', w: 1.1 });
    dormers(b, dorm, P.vinylSiding, shingle);
    for (const d of dorm) {
      const s = d.f === '+z' || d.f === '+x' ? 1 : -1;
      const along = d.f === '+z' || d.f === '-z';
      const at: [number, number, number] = along ? [d.x, 0, d.z + s * MOV] : [d.x + s * MOV, 0, d.z];
      windows(b, at, d.f, [[0, BRICK_TOP + 0.55, d.w, 1.3]], { frame: trim, meeting: true });
    }
    // end walls: a window and an air conditioner to each floor
    for (const s of [-1, 1]) {
      const f = s > 0 ? '+x' : '-x';
      const ends: Rect[] = [];
      for (let k = 0; k < 2; k++) ends.push([1.5, BASE + k * FH + 0.85, 1.2, 1.3], [-1.8, BASE + k * FH + 0.85, 0.9, 1.1]);
      windows(b, [(s * L) / 2, 0, ZC], f, ends, { frame: trim, meeting: true, sill: P.concrete });
    }

    // the stair hall: a recessed entrance with a glass door, a little pediment, the stair window above
    b.box(3.0, BRICK_TOP, 0.5, tint(brick, 0.04), { at: [0, 0, ZF + 0.25] });
    windows(b, [0, 0, ZF + 0.5], '+z', [[0, BASE, 1.4, 2.3]], { frame: P.aluminium, glass: P.glassDark, bars: [2, 1], mat: 'glass' });
    windows(b, [0, 0, ZF + 0.5], '+z', [[0, BASE + FH + 0.4, 1.2, 1.6]], { frame: trim, bars: [1, 2] });
    b.box(2.4, 0.15, 1.0, trim, { at: [0, BASE + 2.55, ZF + 0.9] });
    b.extrude([[-1.25, 0], [1.25, 0], [0, 0.45]], 0.2, trim, { at: [0, BASE + 2.7, ZF + 1.3] });
    boxes(b, [[-1.05, 0, ZF + 1.3, 0.12, BASE + 2.55, 0.12], [1.05, 0, ZF + 1.3, 0.12, BASE + 2.55, 0.12]], trim);
    b.box(2.4, BASE, 1.6, P.concrete, { at: [0, 0, ZF + 1.0] });

    // foundation shrubs, the walk, the parking lot with its stripes, cars, a dumpster, a lamp
    patch(b, 25.6, 15.6, P.grass, [0, 0], 0.03);
    b.lasting(() => {
      for (const x of [-10.2, -6.0, -1.8, 1.8, 6.0, 10.2]) b.blob(0.6, P.hedge, { at: [x, 0.35, ZF + 0.5], stretch: [1.6, 0.8, 0.9], detail: 0 });
    });
    const lotZ0 = ZF + 1.7;
    patch(b, 25.0, 7.9 - lotZ0, P.tarmac, [0, (lotZ0 + 7.9) / 2], 0.05);
    const stripes: number[] = [];
    for (let k = 0; k <= 8; k++) {
      const x = -11.2 + k * 2.5;
      if (Math.abs(x) < 1.0) continue;
      quad(stripes, [x - 0.05, 0.065, lotZ0 + 0.2], [x + 0.05, 0.065, lotZ0 + 0.2], [x + 0.05, 0.065, lotZ0 + 4.9], [x - 0.05, 0.065, lotZ0 + 4.9]);
    }
    soup(b, stripes, P.white);
    boxes(b, [[-6.0, 0, lotZ0 + 0.4, 9.0, 0.12, 0.25], [6.0, 0, lotZ0 + 0.4, 9.0, 0.12, 0.25]], P.concrete);
    const cols = [P.cladYellow, mix(P.copperGreen, P.leafDark, 0.4), P.tileBrown, P.cream, P.cladBlue, P.doorRed];
    for (const [k, x] of [[0, -8.7], [1, -3.7], [2, 4.9], [3, 9.9]] as const) {
      if (k === 3 && b.chance(0.4)) continue;
      car(b, 'sixties', b.pick(cols), [x + (k % 2 ? 0.1 : -0.1), 0.05, lotZ0 + 2.5], Math.PI);
    }
    // the dumpster in a board enclosure at the end of the lot
    b.box(1.9, 1.3, 1.2, P.cladGreen, { at: [11.6, 0.05, 3.6] });
    b.box(2.0, 0.08, 1.3, tint(P.cladGreen, -0.1), { at: [11.6, 1.35, 3.6], rot: [0.12, 0, 0] });
    boxes(b, [[11.6, 0, 2.75, 2.6, 1.8, 0.1], [12.85, 0, 3.6, 0.1, 1.8, 1.8]], P.oakSilver);
    boxes(b, [[-12.2, 0, 5.0, 0.12, 4.5, 0.12]], P.iron);
    b.box(0.5, 0.25, 0.5, P.iron, { at: [-12.2, 4.5, 5.0] });
  },
};
