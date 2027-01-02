import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { Q, SHADE, acUnit, bx, dish, doorSide, flats, floors, leaves, parkedCar, oneOf, scooter, tank, trait, washing, wire } from './shared';

/** 2010: a contractor's stack of flats on one house's plot. */
export const builderFloor: BuildingDef = {
  id: 'builder-floor',
  name: 'Builder floors on stilts',
  style: 'Contractor’s modern',
  date: 'c. 2010',
  summary:
    'One family’s plot, now a stack of flats. The owner gives a contractor the old house and its land; the contractor pulls it down, builds three or four floors at his own cost, hands the family their share, often two, and sells the rest. ' +
    'The ground is left open on concrete columns for cars and scooters, there is a lift, and each flat covers the whole plot from side wall to side wall. ' +
    'Money goes on the front, in tile, stone slabs, glass and steel. The sides, which the next builder is expected to hide, are left as bare brick in a concrete frame. From the 1990s bank loans, cement and tiles were easier to get, and buildings of this kind replaced houses in great numbers in and round Delhi, and then in the towns near it.',
  materials: ['reinforced concrete frame', 'machine-made brick', 'vitrified tile and stone slabs', 'aluminium windows', 'stainless steel and glass railings'],
  lookFor: [
    { label: 'Stilts', note: 'An open ground floor of columns for parking. The upper floors are stiffened by brick walls and this one is not, which is a weakness in an earthquake.', at: [0, 1.9, 5.4] },
    { label: 'Dressed front', note: 'Brown tile and slabs of stone are fixed to the street side only.', at: [2.6, 8.9, 5.9] },
    { label: 'Bare side wall', note: 'Brick filling a concrete frame, unplastered. It is the old blank party wall again, built four floors high.', at: [4.6, 7.5, 0] },
    { label: 'Roof tanks', note: 'Black plastic tanks, filled by pump whenever the mains run, one or more to a flat. Beside them a solar panel heats water for baths.', at: [-1.7, 16.5, -5.0] },
    { label: 'Ramp over the drain', note: 'The ramp for cars is built out over the open drain at the edge of the road, which makes the drain hard to clean, and a blocked drain floods the lane in the monsoon.', at: [1.4, 0.35, 8.6] },
  ],
  modelledOn: 'Generic.',
  build(b) {
    const s = doorSide(b); // the side with the stair and the clad pier
    const n = b.variant !== 0 && trait(b, 'floors') < 0.3 ? 3 : 4;
    const G = 2.75, fh = 3.05; // the stilt floor and each flat
    const zf = 5.3, zb = -7.4, top = G + n * fh;
    const clad = oneOf(b, 'clad', [0x7a5844, P.claddingRed, 0x9a7a5c, mix(P.dholpurBeige, P.concrete, 0.2), 0x5f5a55]);
    const wall = oneOf(b, 'paint', [P.cream, P.whiteRender, P.dholpurBeige, mix(P.cream, P.distemperPink, 0.4), mix(P.white, P.concrete, 0.4)]);
    const slabC = oneOf(b, 'slab', [P.white, P.rccGrey, tint(wall, -0.08)]);
    const rail = Math.floor(trait(b, 'rail') * 3); // 0 tinted glass, 1 steel bars, 2 solid below and steel above
    const glass = oneOf(b, 'glass', [P.glassGreen, P.mirrorGlass, P.glassDark]);
    const brick = tint(mix(P.rajBrick, P.concrete, 0.2), (trait(b, 'brick') - 0.5) * 0.06);
    const lay = Math.floor(trait(b, 'lay') * 3); // the balconies: full width, staggered, or one bay with a box window

    // ---- the ground: tiled parking, the drain along the lane, the ramp over it, the front wall
    floors(b, [[-4.5, 4.5, -9, 7.9]], 0.05, P.cementPatch);
    floors(b, [[-4.5, 4.5, 8.35, 8.75]], 0.03, 0x2f332c);
    floors(b, [[-4.5, 4.5, 8.22, 8.32], [-4.5, 4.5, 8.75, 8.85]], 0.12, P.rccGrey);
    const rx = -s * 1.0;
    b.extrude([[7.9, 0], [7.9, 0.26], [8.2, 0.26], [9, 0.02], [9, 0]], 5.2, P.concrete, { at: [rx, 0, 0], rotY: -Math.PI / 2, ...Q });
    bx(b, s > 0 ? 1.75 : -4.5, s > 0 ? 4.5 : -1.75, 0, 1.35, 7.75, 7.95, clad);
    for (const x of [-s * 4.35, s * 1.75]) b.box(0.32, 2.0, 0.32, clad, { at: [x, 0, 7.85], ...Q });
    // the steel gate, slid half open
    const gx = -s * 2.95;
    b.box(2.5, 1.55, 0.05, tint(P.iron, 0.05), { at: [gx, 0.3, 7.78], ...Q });
    flats(b, [-0.9, -0.45, 0, 0.45, 0.9].map((x): [number, number, number, number] => [x, 0.12, 0.12, 1.3]), P.kalashGold, [gx, 0.3, 7.81], '+z', 0.015);
    for (const k of [1, -1]) bx(b, k * 4.4 - 0.1, k * 4.4 + 0.1, 0, 1.6, -8.95, k === s ? 7.75 : 7.7, brick, Q);
    bx(b, -4.5, 4.5, 0, 1.8, -9, -8.85, brick, Q);

    // ---- the stilts: columns, a tiled lobby with the lift, tube lights
    for (const x of [-4.2, 0, 4.2]) for (const z of b.variant ? [zf - 0.3, 0, zb + 0.3] : [zf - 0.3, 1.2, -3, zb + 0.3]) if (!(x * s > 1 && z < 1) && !(z === -3 && !x) && !(b.variant && !x && z < 1)) b.box(0.35, G - 0.02, 0.6, P.rccGrey, { at: [x, 0.04, z], ...Q });
    const l0 = s > 0 ? 0.9 : -4.45, l1 = s > 0 ? 4.45 : -0.9;
    bx(b, l0, l1, 0, G, zb + 0.05, -0.2, tint(wall, -0.03));
    leaves(b, 0.95, 2.1, P.steel, [s * 1.9, 0.05, -0.2], '+z');
    flats(b, [[0, 0, 0.9, 2.1]], P.glassDark, [s * 3.4, 0.05, -0.2], '+z', 0.03);
    b.box(1.2, 0.05, 0.07, P.windowLit, { at: [-s * 1.9, G - 0.07, 2.2], ...Q });
    b.box(1.2, 0.05, 0.07, P.windowLit, { at: [s * 2.4, G - 0.07, 3.2], ...Q });
    b.light([-s * 1.9, 0.05, 2.2], 3.8, 0xe8f2ff);
    b.light([s * 2.4, 0.05, 3.2], 3.4, 0xe8f2ff);
    const parked = b.variant === 0 || trait(b, 'parked') < 0.4;
    if (parked) parkedCar(b, [-s * 2.2, 0.05, 2.3], trait(b, 'nose') < 0.5 ? 0 : Math.PI, oneOf(b, 'car', [P.cladWhite, P.steel, P.cladRed, 0x3a3f45]));
    const cols = [P.black, P.cladRed, P.doorBlue, P.steel];
    const k0 = Math.floor(trait(b, 'bikes') * 4);
    const bikes = parked ? 0 : 1 + Math.floor(trait(b, 'nbikes') * 1.25);
    for (let i = 0; i < bikes; i++) scooter(b, [s * (1.0 + i * 0.95), 0.05, 1.6 + (i % 2) * 0.25], Math.PI + 0.15, cols[(k0 + i) % 4]);

    // ---- the flats: one block, bare brick at the sides with the frame showing
    bx(b, -4.5, 4.5, G, top, zb, zf, brick);
    bx(b, -4.48, 4.48, G - 0.04, G, zb + 0.02, zf - 0.02, P.rccGrey, Q); // the underside of the first slab
    for (const [x, f] of [[4.5, '+x'], [-4.5, '-x']] as const) {
      const q: [number, number, number, number][] = [];
      for (let i = 0; i <= n; i++) q.push([0, G + i * fh - (i === n ? 0.4 : i ? 0.2 : 0), zf - zb, 0.4]);
      const mid = (zf + zb) / 2;
      for (const z of [zf - 0.2, 1.2, -3, zb + 0.2]) q.push([(f === '+x' ? -1 : 1) * (z - mid), G, 0.4, top - G]);
      flats(b, q, P.rccGrey, [x, 0, mid], f, 0.015);
      // a stain below the slab, a stretch somebody plastered
      flats(b, [[1.6 * (f === '+x' ? 1 : -1), G + fh + 0.25, 3.2, fh - 0.5]], P.cementPatch, [x, 0, mid], f, 0.01);
    }
    // the front and back are plastered and painted
    flats(b, [[0, G, 9, top - G]], wall, [0, 0, zf], '+z', 0.02);
    flats(b, [[0, G, 9, top - G]], tint(wall, -0.06), [0, 0, zb], '-z', 0.02);

    // the clad pier, running up past the roof
    const pw = 2.3, px = s * (4.5 - pw / 2);
    const pt = top + 1.5;
    bx(b, px - pw / 2, px + pw / 2, G - 0.1, pt, zf, zf + 0.5, clad);
    const joints: [number, number, number, number][] = [];
    for (let y = 0.9; y < pt - G; y += b.variant ? 1.5 : 0.9) joints.push([0, y, pw, 0.025]);
    joints.push([-pw / 6, 0, 0.025, pt - G + 0.1], [pw / 6, 0, 0.025, pt - G + 0.1]);
    flats(b, joints, tint(clad, 0.1), [px, G - 0.1, zf + 0.5], '+z', 0.012);
    const slot: [number, number, number, number][] = [];
    for (let i = 0; i < n; i++) slot.push([0, G + i * fh + 0.8, 0.75, 1.5]);
    flats(b, slot, P.glassDark, [px, 0, zf + 0.5], '+z', 0.03);

    // ---- balconies
    const w0 = 4.5 * -s, w1 = s * (4.5 - pw); // the bay left for them
    const xa = Math.min(w0, w1), xb = Math.max(w0, w1);
    const wm = (xa + xb) / 2, W = xb - xa;
    for (let i = 0; i < n; i++) {
      const y = G + i * fh;
      const half = lay === 1;
      const left = i % 2 === 0;
      const bx0 = half ? (left ? xa : wm - 0.5) : lay === 2 ? (s > 0 ? wm - 0.6 : xa) : xa;
      const bx1 = half ? (left ? wm + 0.5 : xb) : lay === 2 ? (s > 0 ? xb : wm + 0.6) : xb;
      const zd = zf + (half ? 1.7 : 1.5);
      if (lay) bx(b, xa, xb, y - 0.16, y + 0.04, zf, zf + 0.75, slabC, Q);
      bx(b, bx0, bx1, y - 0.16, y + 0.04, lay ? zf + 0.75 : zf, zd, slabC, Q);
      // sliding doors and a window behind
      flats(b, [[-W / 4, 0.04, W * 0.36, 2.2], [W / 4, 0.7, W * 0.3, 1.5]], P.aluminium, [wm, y, zf], '+z', 0.035);
      flats(b, [[-W / 4 - W * 0.088, 0.1, W * 0.16, 2.05], [-W / 4 + W * 0.088, 0.1, W * 0.16, 2.05], [W / 4, 0.76, W * 0.27, 1.38]], P.windowDark, [wm, y, zf], '+z', 0.05);
      // the rail
      const bw = bx1 - bx0, bm = (bx0 + bx1) / 2;
      if (rail === 0) {
        b.box(bw - 0.1, 0.8, 0.04, glass, { at: [bm, y + 0.1, zd - 0.06], mat: 'glass', glow: false, ...Q });
        for (const x of [bx0 + 0.05, bx1 - 0.05]) b.box(0.04, 0.8, zd - zf - 0.1, glass, { at: [x, y + 0.1, (zd + zf) / 2], mat: 'glass', glow: false, ...Q });
        b.box(bw, 0.06, 0.07, P.stainless, { at: [bm, y + 0.95, zd - 0.06], ...Q });
      } else {
        if (rail === 2) bx(b, bx0, bx1, y + 0.04, y + 0.5, zd - 0.14, zd, i % 2 ? clad : wall, Q);
        const r: [number, number, number, number][] = [];
        for (const h of rail === 2 ? [0.68, 0.88] : b.variant ? [0.3, 0.52, 0.74, 0.95] : [0.25, 0.42, 0.59, 0.76, 0.95]) r.push([0, h, bw, 0.05]);
        const m = Math.max(2, Math.round(bw / 1.1));
        for (let j = 0; j <= m; j++) r.push([-bw / 2 + 0.03 + ((bw - 0.06) * j) / m, 0.04, 0.06, 0.94]);
        flats(b, r, P.stainless, [bm, y, zd - 0.05], '+z', 0);
        const e: [number, number, number, number][] = [[0, 0.95, zd - zf, 0.05], [0, 0.52, zd - zf, 0.05]];
        flats(b, e, P.stainless, [bx0 + 0.03, y, (zd + zf) / 2], '-x', 0);
        flats(b, e, P.stainless, [bx1 - 0.03, y, (zd + zf) / 2], '+x', 0);
      }
      if (trait(b, `ac${i}`) < 0.6) acUnit(b, [wm + W * 0.32 * (left ? 1 : -1), y + 2.35, zf], '+z');
      if (trait(b, `cl${i}`) < 0.45) washing(b, [bx0 + 0.3, y + 2.35, zd - 0.35], [bx1 - 0.3, y + 2.35, zd - 0.35], `cloth${i}`, 2);
      // the back: a kitchen window, a bathroom vent, waste pipes, an air-conditioner
      flats(b, [[-2.4, 1.0, 1.1, 1.2], [0.2, 1.0, 1.1, 1.2], [2.6, 1.7, 0.5, 0.5]], P.windowDark, [0, y, zb], '-z', 0.04);
      if (i === 1) acUnit(b, [1.1, y + 0.3, zb], '-z');
    }
    flats(b, [[-1.2, 0.3, 0.1, top - 0.3], [-1.45, 0.3, 0.1, top - 0.3]], P.concreteWhite, [0, 0, zb], '-z', 0.1);
    flats(b, [[-3.4, 0.3, 0.1, top - 0.3]], P.terracotta, [0, 0, zb], '-z', 0.1);

    // ---- the roof: slab edge, parapet, stair and lift tower, tanks, a solar heater
    bx(b, xa, xb, top - 0.16, top + 0.04, zf, zf + 1.5, slabC, Q);
    floors(b, [[-4.4, 4.4, zb, zf]], top + 0.03, P.concrete);
    for (const k of [1, -1]) bx(b, k * 4.41 - 0.09, k * 4.41 + 0.09, top, top + 1.05, zb, zf, brick, Q);
    bx(b, -4.3, 4.3, top, top + 1.05, zb, zb + 0.15, brick, Q);
    bx(b, xa, xb, top, top + 1.0, zf - 0.15, zf, wall, Q);
    const tx = s * 2.7;
    bx(b, tx - 1.75, tx + 1.75, top, top + 2.5, -5.6, -0.6, wall, Q);
    bx(b, tx - 1.8, tx + 1.8, top + 2.5, top + 2.62, -5.8, -0.2, slabC, Q);
    bx(b, tx - 1.0, tx + 1.0, top + 2.62, top + 3.9, -5.4, -3.2, tint(wall, -0.05), Q); // the lift machine
    leaves(b, 0.85, 2.0, P.steel, [tx - s * 0.6, top + 0.03, -0.6], '+z');
    flats(b, [[0, 0.4, 1.0, 0.6]], SHADE, [tx, top + 2.62, -3.2], '+z', 0.03);
    // three tanks on a frame of brick piers
    const tn = -s * 1.7;
    for (const i of b.variant === 0 ? [-1, 0, 1] : [-0.5, 0.5]) tank(b, [tn + i * 1.35, top + 0.03, -5.7 + (trait(b, 'tanks') < 0.5 ? 0 : Math.abs(i) * 0.5)], 0.55 + 0.04 * i, 0.75);
    // the heater: a tilted panel and its drum
    b.box(1.9, 0.08, 1.3, P.solar, { at: [tn, top + 0.55, -2.1], rot: [0.5, 0, 0], mat: 'glass', glow: false, ...Q });
    b.log(0.24, 1.7, P.steel, { at: [tn, top + 0.95, -2.85], segs: 6, ...Q });
    if (!b.variant) for (const x of [-0.8, 0.8]) b.box(0.06, 0.95, 0.06, P.steel, { at: [tn + x, top, -2.8], ...Q });
    if (b.variant === 0 || trait(b, 'dish1') < 0.6) dish(b, [-s * 3.9, top + 1.0, zf - 0.6], 0.3);
    if (b.variant === 0 || trait(b, 'dishes') < 0.2) dish(b, [-s * 3.0, top + 1.0, zf - 0.08], 0.3);
    if (trait(b, 'wash') < 0.6) washing(b, [-s * 4.0, top + 2.0, 0.6], [-s * 0.4, top + 2.0, 1.4], 'cloth', 4);

    // ---- the lane's cables, and the bundle that feeds the meters
    for (let i = 0; i < 4; i += b.variant === 0 ? 1 : 2) wire(b, [-4.5, 5.0 + i * 0.16, 8.2], [4.5, 5.15 + i * 0.12, 8.2], 0.2 + 0.15 * i, 0.035);
    wire(b, [s * 1.4, 4.85, 8.2], [s * 1.9, 3.0, zf + 0.5], 0.2, 0.06);
    b.box(1.1, 0.7, 0.15, P.concreteDark, { at: [s * 2.9, 1.2, -0.12], ...Q });

    b.collider(3.6, 7.2, { at: [s * 2.68, 0, -3.8] });
    b.collider(0.4, 9.8, { at: [-4.3, 0, -1] });
    b.collider(0.4, 9.8, { at: [4.3, 0, -1] });
    b.collider(9, 0.3, { at: [0, 0, -8.9] });
    b.collider(1.9, 4.3, { at: [-s * 2.2, 0, 2.3] });
    b.deck(5.2, 0.9, 0.2, { at: [rx, 0, 8.4] });
  },
};
