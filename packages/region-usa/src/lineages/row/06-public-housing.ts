import { P, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { shadeTree } from '../../thin';
import { boxes, clothesPost, patch, quad, soup, wallRects, washing, windows, type Rect } from './shared';

const FH = 2.8; // floor to floor
const BASE = 0.45;

/**
 * A flat-roofed walk-up block in its own frame: L along X, d deep, fronts on z = +d / 2, `floors`
 * storeys. Stair halls behind each entrance (`doors`, as positions along X) show as strips of
 * staggered windows; the flats have wide steel casements, the corners wrap round in glass.
 */
function walkup(b: Builder, L: number, d: number, floors: number, doorXs: number[], o: { brick: number; trim: number; steel: number; door: number; terrace: boolean }): void {
  const H = BASE + floors * FH;
  const zf = d / 2;
  const { brick, trim, steel } = o;
  b.box(L, H, d, brick);
  b.box(L + 0.06, BASE, d + 0.06, trim);
  // concrete coping, and a slim concrete band at each floor
  b.box(L - 0.3, 0.04, d - 0.3, tint(P.tarmac, 0.1), { at: [0, H, 0] });
  boxes(b, [[0, H, zf - 0.09, L + 0.12, 0.35, 0.3], [0, H, -zf + 0.09, L + 0.12, 0.35, 0.3], [L / 2 - 0.09, H, 0, 0.3, 0.35, d - 0.3], [-L / 2 + 0.09, H, 0, 0.3, 0.35, d - 0.3]], trim);
  for (let f = 1; f < floors; f++) b.box(L + 0.04, 0.12, d + 0.04, mix(trim, brick, 0.15), { at: [0, BASE + f * FH - 0.12, 0] });
  const flats: Rect[] = [];
  const stair: Rect[] = [];
  const backs: Rect[] = [];
  // bays between the stair halls, each with a pair of wide casements per floor
  const step = 3.2;
  const nb = Math.floor((L - 1.0) / step);
  for (let k = 0; k < nb; k++) {
    const u = -L / 2 + 0.5 + (k + 0.5) * ((L - 1.0) / nb);
    if (doorXs.some((x) => Math.abs(x - u) < 1.1)) continue;
    if (Math.abs(u) > L / 2 - 1.6) continue; // the corners get wrap-round windows instead
    for (let f = 0; f < floors; f++) flats.push([u, BASE + f * FH + 0.75, 1.9, 1.35]);
  }
  for (let k = 0; k < nb; k++) {
    const u = -L / 2 + 0.5 + (k + 0.5) * ((L - 1.0) / nb);
    if (Math.abs(u) > L / 2 - 1.6) continue;
    for (let f = 0; f < floors; f++) backs.push([u, BASE + f * FH + 0.75, 1.9, 1.35]);
  }
  for (const x of doorXs) {
    // the stair windows light the half landings, so they sit between the floors
    for (let f = 0; f < floors - 1; f++) stair.push([x, BASE + (f + 1) * FH - 0.45, 0.9, 1.2]);
    // the door, a glazed panel beside it, and a flat cantilevered concrete canopy
    b.panel(1.1, 2.2, o.door, { at: [x, BASE, zf], facing: '+z', depth: 0.06 });
    b.panel(0.8, 1.5, P.glassDark, { at: [x, BASE + 0.4, zf + 0.04], facing: '+z', depth: 0.04 });
    b.box(2.2, 0.16, 1.3, P.concreteWhite, { at: [x, BASE + 2.45, zf + 0.65] });
    b.box(1.6, BASE, 1.1, P.concrete, { at: [x, 0, zf + 0.55] });
    wallRects(b, [[0, BASE + 2.2, 0.15, 0.2]], P.windowLit, [x, 0, zf], '+z', 0.05);
  }
  windows(b, [0, 0, zf], '+z', flats, { frame: steel, bars: [4, 3], border: 0.06, sill: trim });
  windows(b, [0, 0, zf], '+z', stair, { frame: steel, bars: [3, 3], border: 0.06 });
  windows(b, [0, 0, -zf], '-z', backs, { frame: steel, bars: [4, 3], border: 0.06, sill: trim });
  // the corner windows: steel casements meeting at the corner with no post, the modern touch
  for (const s of [-1, 1]) {
    const cf: Rect[] = [];
    for (let f = 0; f < floors; f++) {
      cf.push([s * (L / 2 - 0.75), BASE + f * FH + 0.75, 1.5, 1.35]);
    }
    windows(b, [0, 0, zf], '+z', cf, { frame: steel, bars: [3, 3], border: 0.06 });
    // on the end wall, the casement that meets it at the front corner, and one at the back
    const endAt: [number, number, number] = [(s * L) / 2, 0, 0];
    const f = s > 0 ? '+x' : '-x';
    const ends: Rect[] = [];
    for (let k = 0; k < floors; k++) {
      // u runs to the right as you face the end wall: for +x that is toward -z
      ends.push([(s > 0 ? -1 : 1) * (zf - 0.75), BASE + k * FH + 0.75, 1.5, 1.35]);
      ends.push([(s > 0 ? 1 : -1) * (zf - 1.4), BASE + k * FH + 0.75, 1.1, 1.35]);
    }
    windows(b, endAt, f, ends, { frame: steel, bars: [3, 3], border: 0.06 });
  }
  if (o.terrace) {
    // part of the flat roof railed in as a terrace for the tenants
    const tL = Math.min(8, L * 0.45);
    const rail: number[] = [];
    const y0 = H + 0.3;
    const pts: [number, number][] = [[-tL / 2, -d / 2 + 0.6], [tL / 2, -d / 2 + 0.6], [tL / 2, d / 2 - 0.6], [-tL / 2, d / 2 - 0.6]];
    for (let e = 0; e < 4; e++) {
      const [ax, az] = pts[e];
      const [cx, cz] = pts[(e + 1) % 4];
      const len = Math.hypot(cx - ax, cz - az);
      const n = Math.round(len / 1.2);
      for (let k = 0; k <= n; k++) {
        const x = ax + ((cx - ax) * k) / n;
        const z = az + ((cz - az) * k) / n;
        quad(rail, [x - 0.03, y0, z], [x + 0.03, y0, z], [x + 0.03, y0 + 1.0, z], [x - 0.03, y0 + 1.0, z]);
      }
      b.beam([ax, y0 + 1.0, az], [cx, y0 + 1.0, cz], 0.05, 0.05, steel, { jitter: false });
      b.beam([ax, y0 + 0.5, az], [cx, y0 + 0.5, cz], 0.03, 0.03, steel, { jitter: false });
    }
    soup(b, rail, steel);
    b.box(tL - 0.2, 0.05, d - 1.4, P.concreteWhite, { at: [0, H + 0.3, 0] });
    // the stair house that opens on to it
    b.box(2.4, 2.5, 2.2, brick, { at: [tL / 2 + 1.5, H + 0.3, 0] });
    b.box(2.6, 0.2, 2.4, trim, { at: [tL / 2 + 1.5, H + 2.8, 0] });
    b.panel(0.9, 2.0, o.door, { at: [tL / 2 + 0.3, H + 0.3, 0], facing: '-x', depth: 0.05 });
  }
}

/** Swings, a slide, a sandbox and a see-saw, round the given point. */
function playground(b: Builder, x: number, z: number, steel: number): void {
  patch(b, 6.4, 4.6, mix(P.sand, P.gravel, 0.4), [x, z], 0.05);
  // swings: an A-frame at each end, a bar, three seats on chains
  for (const ex of [x - 2.6, x + 0.2]) {
    b.beam([ex, 0, z - 2.2], [ex, 2.4, z - 1.6], 0.07, 0.07, steel);
    b.beam([ex, 0, z - 1.0], [ex, 2.4, z - 1.6], 0.07, 0.07, steel);
  }
  b.beam([x - 2.6, 2.4, z - 1.6], [x + 0.2, 2.4, z - 1.6], 0.07, 0.07, steel);
  for (const sx of [-2.0, -1.2, -0.4]) {
    b.beam([x + sx, 2.4, z - 1.6], [x + sx, 0.5, z - 1.6], 0.02, 0.02, P.iron, { jitter: false });
    b.box(0.45, 0.05, 0.2, P.oak, { at: [x + sx, 0.45, z - 1.6] });
  }
  // a slide with its ladder
  b.beam([x + 2.2, 0.05, z + 1.6], [x + 2.2, 1.9, z - 0.3], 0.5, 0.06, P.aluminium);
  b.beam([x + 2.0, 0, z - 0.6], [x + 2.0, 2.0, z - 0.4], 0.05, 0.05, steel);
  b.beam([x + 2.4, 0, z - 0.6], [x + 2.4, 2.0, z - 0.4], 0.05, 0.05, steel);
  b.box(0.6, 0.06, 0.5, steel, { at: [x + 2.2, 1.9, z - 0.45] });
  // a sandbox and a see-saw
  boxes(b, [[x - 1.8, 0, z + 1.2, 2.0, 0.3, 0.12], [x - 1.8, 0, z + 2.2, 2.0, 0.3, 0.12], [x - 2.8, 0, z + 1.7, 0.12, 0.3, 1.1], [x - 0.8, 0, z + 1.7, 0.12, 0.3, 1.1]], P.oak);
  patch(b, 1.9, 1.0, P.sand, [x - 1.8, z + 1.7], 0.15);
  b.box(0.3, 0.45, 0.2, steel, { at: [x + 0.4, 0, z + 1.4] });
  b.beam([x - 0.9, 0.2, z + 1.4], [x + 1.7, 0.6, z + 1.4], 0.25, 0.06, P.cladRed);
}

export const publicHousing: BuildingDef = {
  id: 'public-housing',
  name: 'New Deal public housing',
  style: 'Early Modern (International Style)',
  date: 'c. 1939',
  summary:
    'In the Depression Washington paid for housing for the first time in peacetime: first through the Public Works Administration, then, after the Housing Act of 1937, through local housing authorities. Old rows judged to be slums were cleared and replaced by new estates. ' +
    'The architects had studied the workers’ housing of Germany and the Netherlands, and they built in its manner: plain flat-roofed blocks of two and three storeys, narrow, so that most apartments had windows on two sides for light and air, set in open courts instead of along the street. ' +
    'Steel casement windows, concrete door canopies and wrap-round corner windows are the modern touches; the courts held playgrounds and drying yards. One of the first, the Carl Mackley Houses in Philadelphia, was built with federal money for a hosiery workers’ union in 1933 to 1934 and opened in 1935.',
  materials: ['brick', 'concrete', 'steel casement windows', 'tar and gravel roofs'],
  modelledOn: 'The Carl Mackley Houses, Philadelphia (Oskar Stonorov and Alfred Kastner, with W. Pope Barney, 1933 to 1935), for the flat roofs, open courts and roof terrace, in general terms',
  lookFor: [
    { label: 'Flat roof and parapet', note: 'No pitched roof at all: a flat roof behind a concrete coping, the sign of the new, European-inspired architecture.', at: [-4.0, 9.2, -0.7] },
    { label: 'Steel casements', note: 'Wide windows of thin steel bars, mass-produced, opening outward like doors.', at: [-8.4, 4.4, -0.6] },
    { label: 'Corner windows', note: 'Windows that turn the corner with no post, showing that the walls carry no weight there.', at: [-11.85, 4.7, -0.6] },
    { label: 'Concrete canopy', note: 'A thin flat slab cantilevered over each entrance, instead of a porch.', at: [-3.7, 3.1, 0.0] },
    { label: 'Playground and drying yard', note: 'The open court between the blocks gave the children somewhere to play and every household a place to hang washing.', at: [-6.8, 1.0, 4.4] },
  ],
  influences: ['modernists-arrive'],
  build(b) {
    const hero = b.variant === 0;
    const brick = b.pick([P.brickRed, P.brickBuff, mix(P.brickRed, P.brickOrange, 0.4), tint(P.brickBuff, -0.05)]);
    const trim = P.concreteWhite;
    const steel = b.pick([P.iron, P.doorGreen, mix(P.iron, P.doorBlue, 0.4)]);
    const door = b.pick([P.doorBlue, P.doorRed, P.oak, P.doorGreen]);

    // the courts: lawn, concrete walks, and the sidewalk
    patch(b, 25.6, 15.6, P.grass, [0, 0], 0.03);
    patch(b, 25.6, 1.3, P.concrete, [0, 7.25], 0.07);
    patch(b, 18.0, 1.4, P.concreteWhite, [-3.6, 0.6], 0.05);
    patch(b, 1.4, 6.0, P.concreteWhite, [3.2, 3.9], 0.05);

    // the long block across the back: three storeys, three stair halls
    const AL = 17.4;
    const AD = 7.0;
    const ax = -12.6 + AL / 2;
    const az = -7.7 + AD / 2;
    b.group({ at: [ax, 0, az] }, () => walkup(b, AL, AD, 3, [-5.6, 0.2, 5.8], { brick, trim, steel, door, terrace: hero || b.chance(0.5) }));
    b.collider(AL, AD + 1.2, { at: [ax, 0, az + 0.6] });
    // a lower block along the side, two storeys, facing into the court
    const BL = 10.2;
    const BD = 6.4;
    const bx = 12.45 - BD / 2;
    const bz = 6.4 - BL / 2;
    b.group({ at: [bx, 0, bz], rotY: -Math.PI / 2 }, () => walkup(b, BL, BD, 2, [-1.4, 3.0], { brick: tint(brick, 0.02), trim, steel, door, terrace: false }));
    b.collider(BD + 1.2, BL, { at: [bx - 0.6, 0, bz] });

    // the playground in the open court, the drying yard beside it
    playground(b, -6.8, 4.4, steel);
    const posts: [number, number][] = [[-1.6, 2.4], [-1.6, 5.8], [1.8, 2.4], [1.8, 5.8]];
    for (const [px, pz] of posts) clothesPost(b, px, pz, steel);
    for (const pz of [2.4, 5.8]) washing(b, [-1.6 + 0.4, 2.0, pz], [1.8 - 0.4, 2.0, pz], 4);
    patch(b, 4.2, 4.2, mix(P.grass, P.grassDry, 0.5), [0.1, 4.1], 0.04);
    // young trees planted along the walk
    shadeTree(b, 4.5, { kind: 'round', at: [-11.6, 0, 2.2], color: P.leaf });
    shadeTree(b, 4.0, { kind: 'round', at: [4.6, 0, 6.4], color: tint(P.leaf, 0.04) });
  },
};
