import { P, car, lamp, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { boxes, quad, soup, strokes } from './shared';

/*
 * A station on the high-speed line, on new ground at the edge of town. It stands alone on a plot of
 * 90 × 50 (x ±45, z ±25), street front at +Z.
 *
 * The line runs along X on a viaduct across the back of the plot and on out of both ends: two tracks
 * at z = -12 and z = -17, the top of the viaduct deck at y = 4.6, the rail tops at about y = 4.95,
 * the platforms at y = 6.2. Its piers stand on the ground at z ≈ -17.
 *
 * The hall stands in front of the viaduct, its upper floor level with the platforms. In front of it an
 * elevated road at the same level (y = 6.2) lets taxis and cars set down at the upper doors; it is
 * reached by two ramps along the front of the plot, which come down to the ground at the two ends
 * (x = ±45, z 18 to 22). So roads must meet the plot at both ends of its front, at z ≈ 20.
 * Under the elevated road, at ground level, is the taxi rank for arriving passengers.
 */

const HXS = 45;
const HZS = 25;
const LEVEL = 6.2; // the platforms, the departure floor and the elevated road
const SLAB = 4.6; // the top of the viaduct deck
const TRACKS = [-12.0, -17.0];
const NEAR = { z0: -6.0, z1: -10.25 }; // the platform beside the hall
const FAR = { z0: -18.75, z1: -23.8 }; // the far platform
const HALL = { hx: 30, z0: -6.0, z1: 10.0 };
const ROOF = { hx: 35, z0: -9.0, z1: 19.5, y: 19.0, rise: 3.0, t: 1.1 };
const ROAD = { hx: 26, z0: 10.0, z1: 18.0 }; // the elevated set-down road in front of the hall
const RAMP = { z0: 18.0, z1: 22.0, x0: 4.0, x1: 44.6 }; // the ramps along the front, either side of the middle

/** Height of the underside of the roof at z. */
function roofY(z: number): number {
  const t = (z - ROOF.z0) / (ROOF.z1 - ROOF.z0);
  return ROOF.y + ROOF.rise * Math.sin(Math.PI * t);
}

/** Height of the ramp's surface at |x|. */
function rampY(ax: number): number {
  if (ax <= RAMP.x0) return LEVEL;
  return LEVEL - ((ax - RAMP.x0) / (RAMP.x1 - RAMP.x0)) * (LEVEL - 0.05);
}

/**
 * A high-speed train of white aluminium, a blue stripe, a long nose at each end: three cars here of a
 * train of eight or sixteen. Centred on its track at local z = 0, rail tops at local y = 0, from x0 to x1.
 */
function train(b: Builder, x0: number, x1: number): void {
  return b.loose(() => {
    const W = 3.3;
    const y0 = 0.4;
    const H = 3.4;
    const NOSE = 10.0;
    const white = mix(P.white, P.aluminium, 0.15);
    const blue = mix(P.cladBlue, P.doorBlue, 0.4);
    const body0 = x0 + NOSE;
    const body1 = x1 - NOSE;
    const L = body1 - body0;
    const xc = (body0 + body1) / 2;
    b.box(L, H - 0.35, W, white, { at: [xc, y0, 0], jitter: false });
    b.vault(W, L, white, { at: [xc, y0 + H - 0.35, 0], axis: 'x', squash: 0.2, segs: 6, jitter: false });
    // the noses, in side view, either end
    const nose: [number, number][] = [[0, y0], [0, y0 + H], [-2.6, y0 + H - 0.15], [-5.5, y0 + 2.6], [-8.2, y0 + 1.3], [-NOSE, y0 + 0.45], [-NOSE, y0]];
    b.group({ at: [body0, 0, 0] }, () => b.extrude(nose, W, white, { jitter: false }));
    b.group({ at: [body1, 0, 0], rotY: Math.PI }, () => b.extrude(nose, W, white, { jitter: false }));
    // the window band, the stripe, the skirt over the bogies, the joints between cars, the cab windows
    const band: [number, number, number, number, number, number][] = [];
    const stripe: [number, number, number, number, number, number][] = [];
    const dark: [number, number, number, number, number, number][] = [];
    for (const s of [-1, 1]) {
      band.push([xc, y0 + 1.55, s * (W / 2 + 0.01), L - 1.0, 0.75, 0.04]);
      stripe.push([xc, y0 + 1.05, s * (W / 2 + 0.015), L + 2 * NOSE - 6.0, 0.22, 0.04]);
      stripe.push([xc, y0 + 2.4, s * (W / 2 + 0.015), L, 0.07, 0.04]);
    }
    dark.push([xc, 0.05, 0, L + 2 * NOSE - 4, y0 - 0.05 + 0.1, W - 0.5]);
    const cars = 3;
    for (let i = 1; i < cars; i++) {
      const x = x0 + ((x1 - x0) * i) / cars;
      for (const s of [-1, 1]) dark.push([x, y0 + 0.3, s * (W / 2 + 0.02), 0.25, H - 0.6, 0.04]);
    }
    boxes(b, band, P.glassDark, { mat: 'glass', glow: false });
    boxes(b, stripe, blue);
    boxes(b, dark, P.black);
    for (const [x, f] of [[body0 - 3.6, 1], [body1 + 3.6, -1]] as const) {
      b.beam([x - f * 1.3, y0 + 2.75, 0], [x + f * 1.3, y0 + 3.3, 0], W - 0.7, 0.06, P.glassDark, { mat: 'glass' });
    }
  });
}

export const highSpeedStation: BuildingDef = {
  id: 'high-speed-station',
  name: 'High-speed railway station',
  style: 'Contemporary: steel and glass',
  date: '2011',
  summary:
    'The high-speed railway from Beijing to Shanghai opened in June 2011, a year after the intercity line from Shanghai to Nanjing; trains on it ran at up to 300 km/h, and Suzhou, once a day and a night from Shanghai by steam launch, was now under half an hour away. ' +
    'Most of the line runs on viaducts, and the new stations were built on open ground at the edge of town, on the scale of airports: a hall of glass under one long roof on columns that branch like trees, the tracks on a viaduct behind it, and in front an elevated road where taxis set passengers down at the upper doors. ' +
    'Passengers pass a security check and wait in the hall until the gate to their platform opens a few minutes before the train arrives.',
  materials: ['steel', 'glass', 'aluminium panels', 'granite paving', 'reinforced concrete viaduct', 'slab track'],
  modelledOn:
    'Suzhou North, on the Beijing to Shanghai high-speed railway (opened 2011), and the other new stations of the line, much reduced and in general terms; the roof, the hall and the ramps here are generic',
  lookFor: [
    { label: 'One long roof', note: 'A single roof of steel and aluminium spans the hall and runs out over the road in front, gently curved and carried on few supports.', at: [0, roofY(5) + ROOF.t + 0.4, 5.0] },
    { label: 'Branching columns', note: 'Steel columns that open into four struts like the branches of a tree, so that a wide roof needs few of them.', at: [-24.0, 14.0, 16.5] },
    { label: 'Glass walls', note: 'The hall is walled in glass from floor to roof; the name of the station is lit along the top of the front at night (abstract strokes here).', at: [12.0, 10.0, HALL.z1 + 0.2] },
    { label: 'Elevated road', note: 'Taxis and cars climb a ramp to set passengers down at the departure floor; arriving passengers find the taxi rank underneath, at ground level.', at: [-20.0, rampY(20) + 0.8, 20.0] },
    { label: 'Viaduct and platforms', note: 'The line runs on a concrete viaduct, the rails fixed to concrete slabs instead of sleepers and ballast. Most of the railway is built this way; the bridge that carries it past Suzhou, from Danyang to Kunshan, is about 165 km long.', at: [30.0, LEVEL + 0.4, FAR.z0 - 1.5] },
    { label: 'High-speed train', note: 'A Hexie (Harmony) train in white with a blue stripe and a long nose to cut the pressure wave in tunnels; three cars of a train of eight or sixteen are shown.', at: [-30.0, SLAB + 4.6, TRACKS[0]] },
  ],
  build(b) {
    const steel = mix(P.white, P.steel, 0.25);
    const glass = P.glass; // a glass wall of the kit's own colour, so that it lights up after dark
    const metal = mix(P.aluminium, P.white, 0.35);
    const soffit = mix(P.white, P.aluminium, 0.5);
    const concrete = mix(P.concrete, P.concreteWhite, 0.4);
    const granite = mix(P.paving, P.granite, 0.5);

    // ---------------------------------------------------- the ground: granite paving, grass under the viaduct
    b.box(HXS * 2, 0.05, HZS - NEAR.z0, granite, { at: [0, 0, (HZS + NEAR.z0) / 2], jitter: false });
    b.box(HXS * 2, 0.04, HZS + NEAR.z1, mix(P.grass, P.grassDry, 0.4), { at: [0, 0, (-HZS + NEAR.z1) / 2], jitter: false });
    // the taxi lane under the elevated road, and the bus and car stands at the two ends of the forecourt
    b.box(ROAD.hx * 2, 0.07, ROAD.z1 - ROAD.z0 - 2.6, P.asphalt, { at: [0, 0, (ROAD.z0 + ROAD.z1) / 2 + 0.8], jitter: false });
    for (const s of [-1, 1]) b.box(14.0, 0.07, 22.0, P.asphalt, { at: [s * 37.6, 0, 6.0], jitter: false });
    const marks: number[] = [];
    for (let i = 0; i <= 5; i++) {
      const z = -3.0 + i * 2.6;
      quad(marks, [31.2, 0.08, z], [31.2, 0.08, z + 0.1], [36.0, 0.08, z + 0.1], [36.0, 0.08, z]);
      quad(marks, [39.2, 0.08, z], [39.2, 0.08, z + 0.1], [44.0, 0.08, z + 0.1], [44.0, 0.08, z]);
    }
    for (const z of [-2.0, 6.0, 14.0]) quad(marks, [-44.0, 0.08, z], [-44.0, 0.08, z + 0.12], [-31.0, 0.08, z + 0.12], [-31.0, 0.08, z]);
    soup(b, marks, P.white);

    // ---------------------------------------------------- the viaduct, the slab track, the platforms
    const vz0 = FAR.z1 - 0.5;
    const vz1 = NEAR.z1;
    b.box(HXS * 2, SLAB - 3.0, vz1 - vz0, concrete, { at: [0, 3.0, (vz0 + vz1) / 2], jitter: false });
    b.box(HXS * 2, 0.9, 0.35, concrete, { at: [0, SLAB, vz0 + 0.18], jitter: false });
    const piers: [number, number, number, number, number, number][] = [];
    for (const x of [-40, -24, -8, 8, 24, 40]) piers.push([x, 0, -17.0, 2.4, 3.0, 9.0]);
    boxes(b, piers, tint(concrete, -0.06));
    for (const [x, , z, w, , d] of piers) b.collider(w, d, { at: [x, 0, z] });
    for (const z of TRACKS) {
      b.box(HXS * 2, 0.2, 2.8, mix(P.concrete, P.concreteDark, 0.3), { at: [0, SLAB, z], jitter: false });
      for (const s of [-1, 1]) b.box(HXS * 2, 0.15, 0.08, P.steel, { at: [0, SLAB + 0.2, z + s * 0.7175], jitter: false });
    }
    // the near platform rises from the ground as a block of rooms; the far one stands on the viaduct
    const px = 42.0;
    b.box(px * 2, LEVEL, NEAR.z0 - NEAR.z1, mix(P.cladGrey, P.concrete, 0.5), { at: [0, 0, (NEAR.z0 + NEAR.z1) / 2] });
    b.collider(px * 2, NEAR.z0 - NEAR.z1, { at: [0, 0, (NEAR.z0 + NEAR.z1) / 2] });
    b.box(px * 2, LEVEL - SLAB, FAR.z0 - FAR.z1, tint(concrete, -0.04), { at: [0, SLAB, (FAR.z0 + FAR.z1) / 2], jitter: false });
    for (const [z0, z1, f] of [[NEAR.z0, NEAR.z1, -1], [FAR.z0, FAR.z1, 1]] as const) {
      b.box(px * 2, 0.06, Math.abs(z0 - z1), granite, { at: [0, LEVEL, (z0 + z1) / 2], jitter: false });
      b.box(px * 2, 0.02, 0.6, P.cladYellow, { at: [0, LEVEL + 0.06, (f < 0 ? z1 : z0) - f * 1.1], jitter: false });
      b.deck(px * 2, Math.abs(z0 - z1), LEVEL + 0.06, { at: [0, 0, (z0 + z1) / 2] });
    }
    // stair and lift housings on the far platform, down to the passage under the tracks
    boxes(b, [[-14, LEVEL, -21.6, 6.0, 3.0, 2.6], [14, LEVEL, -21.6, 6.0, 3.0, 2.6]], glass, { mat: 'glass' });
    boxes(b, [[-14, LEVEL + 3.0, -21.6, 6.4, 0.3, 3.0], [14, LEVEL + 3.0, -21.6, 6.4, 0.3, 3.0]], steel);
    // flat canopies over the platforms, each on one row of columns
    const cy = LEVEL + 4.6;
    const canopies: [number, number, number, number, number, number][] = [];
    const posts: [number, number, number, number, number, number][] = [];
    for (const [z0, z1] of [[NEAR.z0 - 1.5, NEAR.z1 + 0.1], [FAR.z0 - 0.1, FAR.z1 + 0.3]]) {
      const zc = (z0 + z1) / 2;
      canopies.push([0, cy, zc, px * 2 - 2.0, 0.4, Math.abs(z0 - z1) + 0.6]);
      for (let x = -36; x <= 36; x += 12) posts.push([x, LEVEL, zc, 0.35, cy - LEVEL, 0.35]);
    }
    boxes(b, canopies, metal);
    boxes(b, posts, steel);
    // the masts and wires that feed the trains, along the far edge of the viaduct
    const masts: [number, number, number, number, number, number][] = [];
    for (let x = -40; x <= 40; x += 16) masts.push([x, SLAB, vz0 + 0.25, 0.3, 8.4, 0.3]);
    boxes(b, masts, P.steel);
    const wires: [number, number, number, number, number, number][] = [];
    for (const z of TRACKS) wires.push([0, SLAB + 5.7, z, HXS * 2, 0.04, 0.04], [0, SLAB + 6.9, z, HXS * 2, 0.04, 0.04]);
    boxes(b, wires, P.black);
    for (let x = -40; x <= 40; x += 16) b.beam([x, SLAB + 7.9, vz0 + 0.25], [x, SLAB + 7.9, TRACKS[0] - 0.4], 0.12, 0.12, P.steel);
    // the train at the near platform, heading west
    b.group({ at: [0, SLAB + 0.35, TRACKS[0]] }, () => train(b, -41.0, 36.0));

    // ---------------------------------------------------- the hall: glass walls, a departure floor level with the platforms
    const hw = HALL.hx * 2;
    const hd = HALL.z1 - HALL.z0;
    const hzc = (HALL.z0 + HALL.z1) / 2;
    b.box(hw, 0.1, hd, granite, { at: [0, 0, hzc], jitter: false });
    b.box(hw - 0.4, 0.7, hd - 0.4, soffit, { at: [0, LEVEL - 0.7, hzc], jitter: false });
    b.deck(hw - 0.4, hd - 0.4, LEVEL, { at: [0, 0, hzc] });
    const yf = roofY(HALL.z1);
    const yb = roofY(HALL.z0);
    b.box(hw, yf, 0.1, glass, { at: [0, 0, HALL.z1], mat: 'glass' });
    b.box(hw, yb, 0.1, glass, { at: [0, 0, HALL.z0], mat: 'glass' });
    const side: [number, number][] = [[-HALL.z0, 0], [-HALL.z1, 0]];
    for (let i = 0; i <= 8; i++) {
      const z = HALL.z1 + ((HALL.z0 - HALL.z1) * i) / 8;
      side.push([-z, roofY(z)]);
    }
    for (const s of [-1, 1]) b.group({ at: [s * HALL.hx, 0, 0], rotY: Math.PI / 2 }, () => b.extrude(side, 0.1, glass, { mat: 'glass' }));
    b.collider(hw, hd, { at: [0, 0, hzc] });
    // mullions and transoms
    const grid: [number, number, number, number, number, number][] = [];
    for (const [z, h] of [[HALL.z1 + 0.08, yf], [HALL.z0 - 0.08, yb]] as const) {
      for (let x = -HALL.hx; x <= HALL.hx + 0.01; x += 4) grid.push([x, 0, z, 0.18, h, 0.18]);
      for (const y of [LEVEL - 0.6, LEVEL + 4.8, LEVEL + 9.6]) grid.push([0, y, z, hw, 0.22, 0.2]);
    }
    for (const s of [-1, 1]) {
      for (let z = HALL.z0 + 4; z < HALL.z1; z += 4) grid.push([s * (HALL.hx + 0.08), 0, z, 0.18, roofY(z), 0.18]);
      grid.push([s * (HALL.hx + 0.08), LEVEL - 0.6, hzc, 0.2, 0.22, hd]);
    }
    boxes(b, grid, steel);
    // inside: the security gates and rows of seats on the departure floor, the boards above the gates to the platforms
    const seats: [number, number, number, number, number, number][] = [];
    for (const x of [-20, -10, 10, 20]) for (const z of [-2.0, 0.5, 3.0]) seats.push([x, LEVEL, z, 7.0, 0.5, 0.6]);
    b.loose(() => { boxes(b, seats, P.cladBlue); });
    boxes(b, [[0, LEVEL, 7.6, 14.0, 1.6, 0.8]], P.cladGrey);
    boxes(b, [[-18, LEVEL + 3.4, HALL.z0 + 0.4, 8.0, 1.2, 0.2], [18, LEVEL + 3.4, HALL.z0 + 0.4, 8.0, 1.2, 0.2]], P.black);
    boxes(b, [[-18, LEVEL + 3.55, HALL.z0 + 0.52, 7.4, 0.9, 0.04], [18, LEVEL + 3.55, HALL.z0 + 0.52, 7.4, 0.9, 0.04]], P.cladRed, { glow: true });
    // the name of the station along the top of the front, lit at night
    b.box(24.0, 4.4, 0.3, mix(P.cladGrey, P.black, 0.5), { at: [0, yf - 5.6, HALL.z1 + 0.3] });
    strokes(b, 21.0, 3.6, P.sloganRed, { at: [0, yf - 5.2, HALL.z1 + 0.46], facing: '+z', n: 4, glow: true });
    for (const x of [-16, 0, 16]) b.light([x, LEVEL, hzc], 10, 0xfff1dc);
    // the lit interior, seen through the glass: the soffit of the departure floor and the inner walls
    boxes(b, [[0, LEVEL + 0.4, HALL.z0 + 0.35, hw - 1.0, yb - LEVEL - 2.0, 0.1], [0, 0.1, HALL.z0 + 0.35, hw - 1.0, LEVEL - 1.0, 0.1]], mix(P.white, P.cream, 0.4), { glow: true });
    boxes(b, [[0, LEVEL - 0.75, hzc, hw - 0.6, 0.04, hd - 0.6]], mix(P.white, P.cream, 0.3), { glow: true });

    // ---------------------------------------------------- the roof: one long curved span, overhanging the road in front
    const NZ = 12;
    const top: number[] = [];
    const under: number[] = [];
    const edge: number[] = [];
    const rx = ROOF.hx;
    for (let i = 0; i < NZ; i++) {
      const za = ROOF.z0 + ((ROOF.z1 - ROOF.z0) * i) / NZ;
      const zb = ROOF.z0 + ((ROOF.z1 - ROOF.z0) * (i + 1)) / NZ;
      const ya = roofY(za);
      const yb2 = roofY(zb);
      const t = ROOF.t;
      quad(top, [-rx, ya + t, za], [-rx, yb2 + t, zb], [rx, yb2 + t, zb], [rx, ya + t, za]);
      quad(under, [-rx, ya, za], [rx, ya, za], [rx, yb2, zb], [-rx, yb2, zb]);
      quad(edge, [rx, ya, za], [rx, ya + t, za], [rx, yb2 + t, zb], [rx, yb2, zb]);
      quad(edge, [-rx, ya, za], [-rx, yb2, zb], [-rx, yb2 + t, zb], [-rx, ya + t, za]);
    }
    for (const [z, f] of [[ROOF.z0, -1], [ROOF.z1, 1]] as const) {
      const y = roofY(z);
      if (f > 0) quad(edge, [-rx, y, z], [rx, y, z], [rx, y + ROOF.t, z], [-rx, y + ROOF.t, z]);
      else quad(edge, [rx, y, z], [-rx, y, z], [-rx, y + ROOF.t, z], [rx, y + ROOF.t, z]);
    }
    soup(b, top, metal);
    soup(b, under, soffit);
    soup(b, edge, tint(metal, -0.12));
    // a band of rooflights down the middle of the span
    const sky: number[] = [];
    for (let i = 4; i < 8; i++) {
      const za = ROOF.z0 + ((ROOF.z1 - ROOF.z0) * i) / NZ;
      const zb = ROOF.z0 + ((ROOF.z1 - ROOF.z0) * (i + 1)) / NZ;
      for (const [x0, x1] of [[-30, -2], [2, 30]]) {
        quad(sky, [x0, roofY(za) + ROOF.t + 0.05, za], [x0, roofY(zb) + ROOF.t + 0.05, zb], [x1, roofY(zb) + ROOF.t + 0.05, zb], [x1, roofY(za) + ROOF.t + 0.05, za]);
      }
    }
    soup(b, sky, mix(P.glass, P.white, 0.25), { mat: 'glass' });
    // the tree columns: one row inside the hall, one on the road in front, each opening into four struts
    for (const [z, y0] of [[1.0, 0], [16.6, LEVEL]] as const) {
      for (const x of [-24, -8, 8, 24]) {
        const trunk = 13.0;
        b.cyl(0.55, trunk - y0, steel, { at: [x, y0, z], segs: 8, rTop: 0.4 });
        for (const [dx, dz] of [[-5.0, -4.2], [5.0, -4.2], [-5.0, 4.2], [5.0, 4.2]] as const) {
          const zz = Math.min(z + dz, ROOF.z1 - 0.5);
          b.beam([x, trunk, z], [x + dx, roofY(zz) + 0.05, zz], 0.3, 0.3, steel);
        }
        if (y0 === 0) b.collider(1.2, 1.2, { at: [x, 0, z] });
      }
    }

    // ---------------------------------------------------- the elevated road and its ramps
    const rd = ROAD.z1 - ROAD.z0;
    const rzc = (ROAD.z0 + ROAD.z1) / 2;
    b.box(ROAD.hx * 2, 1.0, rd, concrete, { at: [0, LEVEL - 1.0, rzc], jitter: false });
    b.box(RAMP.x0 * 2, 1.0, RAMP.z1 - RAMP.z0, concrete, { at: [0, LEVEL - 1.0, (RAMP.z0 + RAMP.z1) / 2], jitter: false });
    const asphalt: number[] = [];
    quad(asphalt, [-ROAD.hx, LEVEL + 0.02, ROAD.z0 + 2.4], [-ROAD.hx, LEVEL + 0.02, ROAD.z1], [ROAD.hx, LEVEL + 0.02, ROAD.z1], [ROAD.hx, LEVEL + 0.02, ROAD.z0 + 2.4]);
    quad(asphalt, [-RAMP.x0, LEVEL + 0.02, RAMP.z0], [-RAMP.x0, LEVEL + 0.02, RAMP.z1], [RAMP.x0, LEVEL + 0.02, RAMP.z1], [RAMP.x0, LEVEL + 0.02, RAMP.z0]);
    soup(b, asphalt, P.asphalt);
    b.deck(ROAD.hx * 2, rd, LEVEL, { at: [0, 0, rzc] });
    // the ramps: concrete decks falling from the middle to the ground at the two ends of the front
    const rw = RAMP.z1 - RAMP.z0;
    const rz = (RAMP.z0 + RAMP.z1) / 2;
    const rampTop: number[] = [];
    for (const s of [-1, 1]) {
      const xa = s * RAMP.x0;
      const xb = s * RAMP.x1;
      b.beam([xa, LEVEL - 0.5, rz], [xb, 0.05 - 0.5, rz], rw, 1.0, concrete);
      if (s > 0) quad(rampTop, [xa, LEVEL + 0.02, RAMP.z0], [xa, LEVEL + 0.02, RAMP.z1], [xb, 0.07, RAMP.z1], [xb, 0.07, RAMP.z0]);
      else quad(rampTop, [xa, LEVEL + 0.02, RAMP.z1], [xa, LEVEL + 0.02, RAMP.z0], [xb, 0.07, RAMP.z0], [xb, 0.07, RAMP.z1]);
      for (const z of [RAMP.z0 + 0.12, RAMP.z1 - 0.12]) b.beam([xa, LEVEL + 0.5, z], [xb, 0.55, z], 0.25, 0.9, tint(concrete, 0.04));
    }
    soup(b, rampTop, P.asphalt);
    b.deck(RAMP.x1 * 2, rw, LEVEL, { at: [0, 0, rz], rotY: Math.PI / 2, yEnds: 0.05 });
    // the parapets of the road, its piers, and the piers of the ramps
    const parapet: [number, number, number, number, number, number][] = [
      [-(ROAD.hx + RAMP.x0) / 2, LEVEL, ROAD.z1 - 0.12, ROAD.hx - RAMP.x0, 0.9, 0.25],
      [(ROAD.hx + RAMP.x0) / 2, LEVEL, ROAD.z1 - 0.12, ROAD.hx - RAMP.x0, 0.9, 0.25],
      [-ROAD.hx + 0.12, LEVEL, rzc, 0.25, 0.9, rd],
      [ROAD.hx - 0.12, LEVEL, rzc, 0.25, 0.9, rd],
      [0, LEVEL, ROAD.z0 + 2.3, ROAD.hx * 2, 0.25, 0.3],
    ];
    boxes(b, parapet, tint(concrete, 0.04));
    const legs: [number, number, number, number, number, number][] = [];
    for (const x of [-20, -12, 0, 12, 20]) legs.push([x, 0, ROAD.z0 + 1.0, 1.0, LEVEL - 1.0, 1.0], [x, 0, ROAD.z1 - 1.2, 1.0, LEVEL - 1.0, 1.0]);
    for (const ax of [12, 20, 28]) for (const s of [-1, 1]) legs.push([s * ax, 0, rz, 1.0, rampY(ax) - 1.0, 1.2]);
    boxes(b, legs, tint(concrete, -0.06));
    for (const [x, , z] of legs) b.collider(1.1, 1.2, { at: [x, 0, z] });
    // taxis on the road above and in the rank beneath it, a bus at the west stands, cars at the east
    const taxi = [mix(P.cladGreen, P.cladYellow, 0.3), P.cladBlue, mix(P.cladGreen, P.cladYellow, 0.3)];
    for (const [i, x] of [-14, -4.0, 9.0].entries()) car(b, 'modern', taxi[i], [x, LEVEL + 0.02, ROAD.z1 - 3.2], -Math.PI / 2);
    car(b, 'modern', P.white, [-26.0, rampY(26) + 0.02, rz], -Math.PI / 2);
    for (const x of [-18.0, -13.0, -8.0, -3.0, 2.0]) car(b, 'modern', taxi[Math.abs(x) % 2 === 0 ? 1 : 0], [x, 0.07, ROAD.z0 + 4.4], -Math.PI / 2);
    const parked: [number, number, number, number, number, number][] = [];
    const roofs: [number, number, number, number, number, number][] = [];
    for (let i = 0; i < 5; i++) {
      for (const x of [33.6, 41.6]) {
        if ((i + (x > 40 ? 1 : 0)) % 3 === 2) continue;
        const z = -1.7 + i * 2.6;
        parked.push([x, 0.2, z, 4.1, 0.75, 1.75]);
        roofs.push([x + 0.2, 0.95, z, 2.1, 0.55, 1.55]);
      }
    }
    b.loose(() => { boxes(b, parked, mix(P.white, P.cladGrey, 0.35)); });
    b.loose(() => { boxes(b, roofs, P.glassDark); });
    b.loose(() => {
      b.group({ at: [-37.6, 0.07, 2.0] }, () => {
        const L = 11.8;
        b.box(2.5, 2.9, L, mix(P.white, P.aluminium, 0.2), { at: [0, 0.35, 0] });
        b.sym((s) => b.box(0.04, 1.1, L - 1.6, P.glassDark, { at: [s * 1.26, 1.55, 0.4], mat: 'glass', jitter: false }));
        b.box(2.52, 0.35, L, P.cladGreen, { at: [0, 0.45, 0], jitter: false });
      });
    });
    b.collider(2.5, 11.8, { at: [-37.6, 0, 2.0] }); // the bus: colliders do not follow a group
    // lamps, figures with luggage, trees along the front and the ends
    for (const x of [-36, -18, 18, 36]) lamp(b, 'modern', [x, 0.05, 23.6], Math.PI);
    for (const x of [-12, 12]) b.light([x, 0, ROAD.z0 + 4.0], 7, 0xfff1dc);
    for (const [x, z, y] of [[-6, 11.6, LEVEL], [-5.2, 12.0, LEVEL], [4, 11.4, LEVEL], [-20, 11.4, 0.07], [6, 23.0, 0.05], [7, 23.4, 0.05], [-30, -8.0, LEVEL + 0.06], [22, -8.4, LEVEL + 0.06], [10, -21.0, LEVEL + 0.06]] as const) {
      b.figure({ at: [x, y, z], color: b.pick([P.doorBlue, P.cladGrey, P.cladRed, P.black, P.cream]) });
    }
    for (const [x, z] of [[-41, 23.5], [-29, 23.5], [29, 23.5], [41, 23.5], [-42, -4], [42, -4.5]] as const) {
      b.tree(6, { kind: 'round', at: [x, 0, z] });
    }
  },
};
