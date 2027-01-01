import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { bicycle, boxes, patch, quad, soup, strokes, wallRects, washing, windows, type BoxSpec, type Rect } from './shared';

/*
 * A factory's housing block of the 1970s (stands alone, 44 × 14), inside the compound wall: five
 * storeys of red brick with concrete ring beams and floors of precast planks, an open gallery along
 * the front serving every flat from one stair in the middle, coal stoves and washing on bamboo poles
 * on the galleries, a flat roof, a red slogan down each end wall and a bicycle shed.
 */

const L = 37.6; // the block between its end walls
const ZB = -4.6; // back wall
const ZG = 2.2; // the flats' front wall, on the galleries
const ZF = 3.7; // the gallery fronts
const FH = 2.9;
const BASE = 0.3;
const FLOORS = 5;
const H = BASE + FLOORS * FH;

export const workUnitBlock: BuildingDef = {
  id: 'work-unit-block',
  name: 'Work-unit housing block',
  style: 'Mao era, work unit (danwei)',
  date: 'c. 1975',
  summary:
    'Under the planned economy most town people were housed by their work unit (danwei): the factory, office or school built flats beside its works, inside its own compound wall, and allotted them by rank, years of service and the size of the family. ' +
    'The blocks of the 1960s and 1970s were built as cheaply as possible: five storeys of brick with floors of precast concrete planks, and instead of a stair to every pair of flats, one stair and an open gallery along the front at every floor. ' +
    'A flat was one or two rooms. The gallery became everyone’s kitchen, store and drying ground, with a coal stove by each door and washing on bamboo poles; slogans painted in red on the end walls quoted Chairman Mao or urged on production.',
  materials: ['red brick', 'precast concrete floor planks', 'concrete ring beams and parapets', 'timber and steel windows', 'asbestos-cement sheet'],
  lookFor: [
    { label: 'Open gallery (access balcony)', note: 'One stair in the middle and an open gallery at every floor lead to all the flats: cheaper than a stair for every two flats.', at: [-9.0, BASE + 3 * FH + 0.9, ZF + 0.1] },
    { label: 'Coal stoves on the gallery', note: 'Cooking was done on small stoves burning coal briquettes, set outside each door on the gallery.', at: [-12.6, BASE + FH * 2 + 1.1, ZF - 0.5] },
    { label: 'Washing on bamboo poles', note: 'Bamboo poles pushed out from the galleries carried the family’s washing over the yard.', at: [6.2, BASE + 4 * FH + 0.7, ZF + 0.7] },
    { label: 'Slogan on the end wall', note: 'Huge red characters painted down the end wall, here drawn as strokes: a quotation or a call to production that everyone in the compound passed every day.', at: [L / 2 + 0.3, 9.0, -1.0] },
    { label: 'Bicycle shed', note: 'A long shelter of asbestos-cement sheet on steel posts: in the 1970s almost every worker rode to the factory gate.', at: [-11.0, 2.3, 5.9] },
  ],
  build(b) {
    const brick = b.pick([P.brickRed, mix(P.brickRed, P.brickDark, 0.25), tint(P.brickRed, 0.03)]);
    const beam = mix(P.concrete, P.cementRender, 0.5);
    const frame = b.pick([P.doorGreen, mix(P.doorBlue, P.concrete, 0.4), P.oak]);
    const door = b.pick([P.oak, mix(P.oak, P.doorGreen, 0.5)]);

    // ---- the yard: beaten earth and cinders, a concrete apron along the block
    patch(b, 43.8, 13.8, mix(P.earth, P.gravel, 0.45), [0, 0], 0.02);
    patch(b, L + 1, 1.4, P.concrete, [0, ZF + 0.7], 0.05);

    // ---- the block: brick body, end walls run forward to close the galleries, a concrete band at every floor
    b.box(L, H, ZG - ZB, brick, { at: [0, 0, (ZG + ZB) / 2] });
    for (const s of [-1, 1]) b.box(0.36, H, ZF - ZG, brick, { at: [s * (L / 2 - 0.18), 0, (ZF + ZG) / 2] });
    const bands: BoxSpec[] = [];
    for (let f = 1; f <= FLOORS; f++) bands.push([0, BASE + f * FH - 0.22, (ZB + ZF) / 2, L + 0.06, 0.22, ZF - ZB + 0.06]);
    boxes(b, bands, beam);
    // the galleries: a slab and a parapet of precast panels at every floor; the roof slab over the top one
    const slabs: BoxSpec[] = [];
    const parapets: BoxSpec[] = [];
    const joints: Rect[] = [];
    for (let f = 0; f < FLOORS; f++) {
      const y = BASE + f * FH;
      if (f > 0) parapets.push([0, y, ZF - 0.05, L - 0.72, 1.0, 0.1]);
      for (let x = -L / 2 + 0.36 + 2.6; x < L / 2 - 0.4; x += 2.6) if (f > 0) joints.push([x, y + 0.05, 0.05, 0.9]);
    }
    slabs.push([0, 0, (ZG + ZF) / 2, L - 0.72, BASE, ZF - ZG]);
    boxes(b, slabs, beam);
    boxes(b, parapets, P.concreteWhite);
    wallRects(b, joints, tint(P.concreteWhite, -0.12), [0, 0, ZF], '+z', 0.01);
    // the flat roof behind a brick parapet with a concrete coping
    b.box(L + 0.06, 0.7, 0.24, brick, { at: [0, H, ZF - 0.09] });
    b.box(L + 0.06, 0.7, 0.24, brick, { at: [0, H, ZB + 0.09] });
    for (const s of [-1, 1]) b.box(0.24, 0.7, ZF - ZB, brick, { at: [s * (L / 2 - 0.09), H, (ZF + ZB) / 2] });
    b.box(L - 0.4, 0.05, ZF - ZB - 0.4, mix(P.asphalt, P.concrete, 0.4), { at: [0, H, (ZF + ZB) / 2] });
    boxes(b, [[0, H + 0.7, ZF - 0.09, L + 0.16, 0.1, 0.32], [0, H + 0.7, ZB + 0.09, L + 0.16, 0.1, 0.32]], beam);

    // ---- the stair in the middle: a brick tower, its walls pierced by a lattice of open bricks
    const SW = 3.2;
    b.box(SW, H + 2.6, ZF - ZG + 0.2, brick, { at: [0, 0, (ZF + ZG) / 2 + 0.1] });
    b.box(SW + 0.2, 0.18, ZF - ZG + 0.4, beam, { at: [0, H + 2.6, (ZF + ZG) / 2 + 0.1] });
    const holes: Rect[] = [];
    for (let f = 0; f < FLOORS; f++) {
      const y = BASE + f * FH + 1.4;
      for (let i = -3; i <= 3; i++) for (let j = 0; j < 4; j++) holes.push([i * 0.32, y + j * 0.3, 0.16, 0.16]);
    }
    wallRects(b, holes, P.lacquerBlack, [0, 0, ZF + 0.3], '+z', 0.01, { glow: false });
    b.panel(1.2, 2.2, door, { at: [0, BASE, ZF + 0.3], facing: '+z', depth: 0.05 });
    b.box(1.4, 1.2, 1.6, mix(P.concrete, P.asphalt, 0.2), { at: [0, H + 0.05, ZB + 1.2] }); // water tank on the roof

    // ---- the flats along each gallery: a door, a kitchen window beside it, a stove and briquettes outside
    const doors: Rect[] = [];
    const kit: Rect[] = [];
    const stoves: BoxSpec[] = [];
    const coal: BoxSpec[] = [];
    const bulbs: BoxSpec[] = [];
    const flatW = 3.4;
    const xs: number[] = [];
    for (let x = -L / 2 + 0.36 + flatW / 2; x < L / 2 - flatW / 2; x += flatW) if (Math.abs(x) > SW / 2 + 1.0) xs.push(x);
    for (let f = 0; f < FLOORS; f++) {
      const y = BASE + f * FH;
      for (const [i, x] of xs.entries()) {
        doors.push([x - 0.8, y, 0.9, 2.0]);
        kit.push([x + 0.55, y + 1.1, 1.1, 0.9]);
        if ((i + f) % 3 !== 1) stoves.push([x - 0.05, y, ZG + 0.35, 0.38, 0.62, 0.38]);
        if ((i + f) % 2 === 0) coal.push([x + 1.25, y, ZG + 0.3, 0.5, 0.45, 0.35]);
        if (i % 3 === 0) bulbs.push([x, y + FH - 0.3, (ZG + ZF) / 2, 0.12, 0.1, 0.12]);
      }
    }
    wallRects(b, doors, door, [0, 0, ZG], '+z', 0.03);
    windows(b, [0, 0, ZG], '+z', kit, { frame, bars: [2, 2], border: 0.07 });
    b.loose(() => { boxes(b, stoves, mix(P.castIron, P.rust, 0.25)); });
    b.loose(() => { boxes(b, coal, mix(P.asphalt, P.black, 0.5)); });
    boxes(b, bulbs, P.windowLit);
    // the back: two windows to each flat on every floor
    const back: Rect[] = [];
    for (let f = 0; f < FLOORS; f++) for (const x of xs) for (const k of [-0.8, 0.8]) back.push([-x + k, BASE + f * FH + 0.85, 1.2, 1.35]);
    windows(b, [0, 0, ZB], '-z', back, { frame, bars: [2, 3], border: 0.07, sill: beam });

    // ---- washing on bamboo poles carried on iron brackets out from the gallery parapets
    const hang: [number, number][] = [[-15.6, 1], [-8.6, 3], [-5.2, 2], [6.2, 4], [9.6, 1], [13.0, 3], [16.0, 2], [-12.0, 4], [-15.6, 3]];
    const brackets: BoxSpec[] = [];
    for (const [x, f] of hang) {
      const y = BASE + f * FH + 1.0;
      for (const dx of [-1.3, 1.3]) brackets.push([x + dx, y - 0.04, ZF + 0.3, 0.05, 0.05, 0.7]);
      washing(b, [x - 1.5, y, ZF + 0.6], [x + 1.5, y, ZF + 0.6], 5);
    }
    boxes(b, brackets, P.iron);

    // ---- slogans in red, painted down both end walls on a whitewashed ground
    for (const s of [-1, 1]) {
      const at: [number, number, number] = [s * (L / 2), 0, (ZB + ZF) / 2];
      const f = s > 0 ? '+x' : '-x';
      wallRects(b, [[0, 2.4, 2.6, 11.2]], P.whitewash, at, f, 0.02);
      strokes(b, 2.2, 10.6, P.sloganRed, { at: [at[0], 2.7, at[2]], facing: f, n: 6, vertical: true, weight: 0.16, push: 0.04 });
    }

    // ---- the bicycle shed: asbestos-cement sheet on steel posts, bicycles under it
    const sx0 = -18.4;
    const sx1 = -3.8;
    const sz = 5.9;
    const posts: BoxSpec[] = [];
    for (let x = sx0; x <= sx1 + 0.01; x += (sx1 - sx0) / 4) {
      posts.push([x, 0, sz + 0.75, 0.08, 2.3, 0.08]);
      posts.push([x, 0, sz - 0.75, 0.08, 2.0, 0.08]);
    }
    boxes(b, posts, P.steel);
    const roof: number[] = [];
    quad(roof, [sx0 - 0.2, 2.05, sz - 1.0], [sx1 + 0.2, 2.05, sz - 1.0], [sx1 + 0.2, 2.4, sz + 1.0], [sx0 - 0.2, 2.4, sz + 1.0]);
    soup(b, roof, mix(P.concreteWhite, P.concrete, 0.5));
    for (let i = 0; i < 8; i++) bicycle(b, [sx0 + 1.0 + i * 1.75, 0, sz + b.range(-0.1, 0.1)], Math.PI / 2 + b.range(-0.12, 0.12), b.pick([P.black, P.black, P.doorGreen, P.doorBlue]));
    bicycle(b, [6.0, 0, ZF + 1.1], 0.2);

    // ---- the compound wall behind and at the ends, whitewashed brick with a grey coping
    const wz = -6.75;
    b.box(43.6, 2.4, 0.3, P.whitewashAged, { at: [0, 0, wz] });
    for (const s of [-1, 1]) b.box(0.3, 2.4, 13.4, P.whitewashAged, { at: [s * 21.75, 0, 0] });
    boxes(b, [[0, 2.4, wz, 43.8, 0.12, 0.42], [-21.75, 2.4, 0, 0.42, 0.12, 13.4], [21.75, 2.4, 0, 0.42, 0.12, 13.4]], P.greyBrickDark);
    // a tap on a concrete post and a heap of briquettes in the yard
    b.box(0.3, 1.0, 0.3, P.concrete, { at: [12.0, 0, 5.6] });
    b.cyl(0.04, 0.25, P.iron, { at: [12.0, 0.8, 5.78], segs: 5 });
    b.loose(() => { b.cone(0.9, 0.6, mix(P.asphalt, P.black, 0.5), { at: [17.4, 0, 5.2], segs: 7 }); });
    b.tree(6.0, { kind: 'poplar', at: [19.6, 0, 5.4] });
    b.tree(6.4, { kind: 'poplar', at: [-20.2, 0, 5.2] });
    b.light([0, 0, ZF + 1.0], 5, 0xffd9a0);

    b.collider(L, ZF - ZB, { at: [0, 0, (ZF + ZB) / 2] });
    b.collider(43.6, 0.3, { at: [0, 0, wz] });
    b.collider(sx1 - sx0 + 0.4, 2.0, { at: [(sx0 + sx1) / 2, 0, sz] });
  },
};
