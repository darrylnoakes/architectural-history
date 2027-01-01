import { P, car, cow, goat, mix, solarHeater, tint, type Builder } from '@ah/kit';
import { Q, SOUTH, semantron } from '../church/shared';
import { D, EARTH, OLD_LIME, RUBBLE, T, TIMBER, WOOD, WX, ZE, ZF, beds, cell, church, court, enclosure, galleryStair, gateHouse, spring, well, wing, type WingOpts } from './shared';

/*
 * The walled house of 1620 in its four states, on the same numbers: 'walled'; 'burnt', the east wing
 * without its roof; 'closed', the south and east wings fallen in; 'convent', rebuilt.
 */
export type State = 'walled' | 'burnt' | 'closed' | 'convent';

/** An olive press with a wooden screw between two posts, and the stone basin where a wheel crushes the fruit. */
function press(b: Builder, x: number, z: number): void {
  const w = tint(P.oak, -0.04);
  for (const s of [1, -1]) b.box(0.24, 2.5, 0.28, w, { at: [x + s * 0.8, 0, z], ...Q });
  b.box(2.2, 0.42, 0.36, w, { at: [x, 2.1, z], ...Q });
  b.cyl(0.62, 0.36, P.citadelStone, { at: [x, 0, z], segs: 10, ...Q });
  b.cyl(0.36, 0.5, P.reedMat, { at: [x, 0.36, z], segs: 8, ...Q });
  b.box(0.9, 0.14, 0.5, w, { at: [x, 0.86, z], ...Q });
  b.cyl(0.09, 1.9, tint(w, 0.1), { at: [x, 1, z], segs: 6, ...Q });
  b.box(1.5, 0.08, 0.08, tint(w, 0.1), { at: [x, 1.25, z], ...Q });
}

export function house(b: Builder, s: State): void {
  const cut = b.cutaway, ruin = s === 'closed', nun = s === 'convent', late = ruin || nun;
  const wall = nun ? mix(P.limewash, P.porosStone, 0.35) : OLD_LIME, H = 7, gw = 1.7, gh = 2.5, door: number = nun ? tint(P.shutterGreen, 0.06) : WOOD, tile = P.coppi;
  court(b, -WX + T, WX - T, ZE + T, ZF - T, ruin ? P.grassDry : nun ? mix(P.paving, P.rendzinaSoil, 0.4) : EARTH);
  church(b, { paint: true, bell: late });
  enclosure(b, { H, color: mix(RUBBLE, P.porosStone, 0.2), slits: true, gateW: gw, gateH: gh, west: ruin, stones: 64, ruin: ruin ? 3 : undefined });

  const two = { floors: 2 as const, hF: 5.7, hB: 6.75, color: wall, door, tile };
  const LN = ZF - D - (ZE + D), zn = (ZF - D + ZE + D) / 2, LE = (WX - T) * 2, LF = WX - T - 2.3, xf = (WX - T + 2.3) / 2, g = WX - D;
  // ---- north
  wing(b, { ...two, at: [-g, 0, zn], rotY: SOUTH, L: LN, n: 9, roof: 'tile', gallery: ruin ? [-LN / 2 + 13, LN / 2] : [-LN / 2, LN / 2], seed: 2 });
  if (!ruin) galleryStair(b, [-g + 2.05, 0, 3], SOUTH);
  // ---- east
  const eastRoof: WingOpts['roof'] = s === 'burnt' ? 'burnt' : ruin ? 'none' : 'tile';
  wing(b, { ...two, tile: nun ? P.marseillesTile : tile, at: [0, 0, ZE + D], rotY: 0, L: LE, n: 11, roof: eastRoof, gallery: ruin ? undefined : [-g, g], open: cut && eastRoof === 'tile' ? 3 : 0, seed: 3,
    room: ruin ? undefined : (x, _i, w, y) => cell(b, x, y, w, nun ? P.whiteRender : P.goatHair) });
  // ---- south: stores, stable and olive press below, cells above. In the cutaway only the ground floor is left
  wing(b, { ...two, tile: nun ? P.marseillesTile : tile, at: [g, 0, zn], rotY: -SOUTH, L: LN, n: 6, roof: ruin ? 'none' : 'tile', gallery: ruin ? undefined : [-LN / 2, LN / 2], open: cut ? 'plan' : 0, seed: 5,
    room: ruin ? undefined : (x, i, w, y) => {
      if (nun) { if (i % 2) cell(b, x, y, w - 1, P.whiteRender); else b.loose(() => { b.box(2.2, 0.75, 0.85, P.pine, { at: [x, y, -2.2], ...Q }); for (const k of [-0.7, 0.7]) b.box(0.42, 0.45, 0.42, P.oakSilver, { at: [x + k, y, -1.2], ...Q }); }); return; }
      if (i === 3) press(b, x, -2.4);
      else if (i === 2) b.crushBasin(0.85, { at: [x - 0.3, y, -2.1], stone: P.citadelStone, wood: P.oakSilver });
      else if (i > 3) b.loose(() => { for (const k of [-1.3, 0, 1.3]) b.lathe([[0.16, 0], [0.45, 0.62], [0.42, 0.95], [0.24, 1.1], [0.29, 1.22], [0, 1.2]], tint(P.terracotta, k ? -0.04 : 0.02), { at: [x + k, y, -2.9], segs: 8, ...Q }); });
      else b.box(w - 1.2, 0.5, 0.7, TIMBER, { at: [x, y, -3.2], ...Q });
    } });
  // ---- west, on both sides of the gate
  const school = (x: number, i: number, w: number, y: number) => {
    if (i > 2) return;
    b.loose(() => { for (const z of [-1.3, -2.3]) { b.box(w - 0.9, 0.08, 0.36, P.pine, { at: [x, y + 0.72, z], ...Q }); b.box(w - 0.9, 0.08, 0.26, tint(P.pine, -0.08), { at: [x, y + 0.42, z + 0.42], ...Q }); for (const k of [-1, 1]) b.box(0.08, 0.72, 0.7, P.oak, { at: [x + k * (w / 2 - 0.6), y, z + 0.2], ...Q }); } });
  };
  wing(b, { ...two, at: [-xf, 0, ZF - D], rotY: Math.PI, L: LF, n: 5, roof: 'tile', blind: true, open: cut && ruin ? 'plan' : 0, seed: 7, room: school });
  wing(b, { ...two, at: [xf, 0, ZF - D], rotY: Math.PI, L: LF, n: 5, roof: 'tile', blind: true, seed: 8 });
  gateHouse(b, { h: 7.6, hood: 1.15, color: mix(RUBBLE, P.porosStone, 0.35), tile, barred: true, leaf: tint(P.oak, -0.14) }, gw, gh);
  spring(b, 8, ZF + 1.4);

  // ---- the court
  well(b, 9.4, 4.4);
  b.tree(9.5, { at: [9.4, 0, -11.2], kind: 'cypress' });
  if (!late) {
    b.tree(5.4, { at: [9.2, 0, 9.4], kind: 'round', color: P.mulberry });
    b.beam([9.3, 2.5, 9.5], [6.9, 2.7, 10.4], 0.13, 0.13, TIMBER, Q);
    semantron(b, [7.6, 1.5, 10.1], 1.1, 0.36);
  }
  if (ruin) {
    cow(b, [9.8, 0, 0.4], 0.5, { color: 0x8a5c3c });
    cow(b, [-8.6, 0, 9.4], -1.2, { color: 0x6f5844 });
    goat(b, [8.2, 0, 8.6], 2.2);
    goat(b, [10.6, 0, 9.8], -0.6, { grazing: true });
    for (const [x, z, h] of [[-9, -18.6, 2.2], [3.4, -18.4, 3.2], [16.4, -9, 2.6], [16.8, -2.2, 1.6]]) b.tree(h, { at: [x, 0, z], kind: 'bush', color: P.bathaScrub });
    // fallen stone and tile in the roofless wings
    for (const [x, z] of [[-14.6, -18], [-3.4, -17.6], [9, -18.2], [16.4, 6], [16.6, -13]]) { b.cone(1.1, 0.7, tint(RUBBLE, -0.03), { at: [x, 0.05, z], segs: 6, ...Q }); b.box(0.9, 0.2, 0.6, P.coppi, { at: [x + 0.5, 0.35, z + 0.3], rotY: 0.6, ...Q }); }
  }
  if (nun) {
    // roses, and a paved way from the gate to the church
    b.box(2.2, 0.08, 7.6, P.paving, { at: [0, 0.02, 9.7], ...Q });
    for (const z of [-4.6, 0]) {
      beds(b, 9.6, z, 3.4, 3.4, 3, P.leafDark);
      b.lasting(() => { for (let i = 0; i < 9; i++) b.cone(0.19, 0.24, [0xc24a5a, 0xe8b3b6, 0xb8303c][i % 3], { at: [8.3 + (i % 5) * 0.65, 0.32, z - 1.13 + (i % 3) * 1.13], segs: 5, ...Q }); });
    }
    b.tree(3.2, { at: [9.4, 0, 9.4], color: P.citrusLeaf });
  }
}

/** Solar water heaters on the north wing, whose roof slopes south, and cars at the gate. */
export function visitors(b: Builder): void {
  for (const z of [-9, -3, 3]) solarHeater(b, [-WX + 2.3, 6.35, z], SOUTH);
  car(b, 'modern', 0xb9bec2, [-6.6, 0, ZF + 1.9], SOUTH);
  car(b, 'modern', 0x8f3a34, [-12.4, 0, ZF + 1.9], SOUTH);
}
