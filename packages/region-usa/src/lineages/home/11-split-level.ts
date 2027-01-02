import { P, car, mix, tint, type BuildingDef } from '@ah/kit';
import { shadeTree } from '../../thin';
import { courses, pave, pitched, sash, shrub, xFace } from './shared';

export const splitLevel: BuildingDef = {
  id: 'split-level',
  name: 'Split-level house',
  style: 'Postwar suburban',
  date: 'c. 1966',
  summary:
    'In the 1960s the family that had started in a Levitt house moved up, to a bigger lot further out, reached by the new highways. ' +
    'The split-level was the builder\'s answer to a sloping lot and a growing family: three floors set half a storey apart, the living room and kitchen at the middle level, the bedrooms up a short flight over the garage, and a "family room" for the television behind the garage, down a short flight from the kitchen. ' +
    'Brick veneer below and aluminium siding above, sold as never needing paint, a picture window to the street, and the two-car garage built into the house. The lawn is wide and open and there is no porch: the family now spends its evenings at the back, on the patio.',
  materials: ['timber frame', 'brick veneer', 'aluminium siding', 'asphalt shingles', 'sliding and picture windows'],
  lookFor: [
    { label: 'Three levels', note: 'The living wing is half a storey above the garage level and half a storey below the bedrooms: hence the name.', at: [-3.2, 4.4, 3.1] },
    { label: 'Garage under the bedrooms', note: 'The garage is part of the house now, on the lowest level, with the bedrooms over it.', at: [3.6, 1.2, 3.2] },
    { label: 'Picture window', note: 'One big fixed pane in the living room, looking out over the lawn to the street.', at: [-3.6, 2.6, 3.1] },
    { label: 'Brick veneer and aluminium siding', note: 'A single skin of brick laid against the wooden frame, with siding of painted aluminium above it.', at: [3.6, 4.0, 3.4] },
    { label: 'Driveway and lawn', note: 'A wide drive for two cars and an open lawn with no fence: the street is now something you drive along, not walk.', at: [5.8, 0.3, 8.6] },
  ],
  build(b) {
    const m = b.variant === 0 ? 1 : b.chance(0.5) ? 1 : -1; // the side of the two-storey wing and garage
    const brick = tint(b.pick([P.brickRed, P.brickOrange, P.brickBuff, tint(P.brickDark, 0.06)]), b.range(-0.03, 0.02));
    const siding = tint(b.pick([P.aluminiumSiding, 0xe8dca8, 0xb9d6cf, mix(P.olive, P.aluminiumSiding, 0.4), 0xe6e0d0]), b.range(-0.02, 0.01));
    const trim = P.white;
    const roof = tint(b.pick([P.asphaltShingle, tint(P.asphaltShingle, 0.08), mix(P.asphaltShingle, P.cedarShake, 0.4)]), b.range(-0.02, 0.03));
    const shut = b.pick([P.doorBlack, P.shutterGreen, tint(P.doorBlue, -0.05)]);
    const door = b.pick([P.doorRed, P.doorYellow, P.oak, P.doorBlack, tint(P.cladBlue, 0.05)]);
    const carCol = b.pick([0x6a8a9a, 0xb8a058, 0x8a2f2a, 0xe8e2d0, 0x3a5a40]);

    const zf = 3.0;
    const D = 8.4;
    const zb = zf - D;
    const zc = (zf + zb) / 2;
    const W1 = 7.2; // the living wing
    const W2 = 6.4; // the two-storey wing over the garage
    const x1 = -m * (6.8 - W1 / 2);
    const x2 = m * (6.8 - W2 / 2);
    const mid = 1.3; // the living level
    const up = 2.6; // the bedroom level
    const lw = 2.55;
    const g = { frame: trim, sill: trim };

    // the lot: open lawn, a wide concrete drive, a walk to the door
    b.box(15.9, 0.02, 19.9, P.grass, { at: [0, 0, 0], jitter: false });
    pave(b, 5.4, 6.9, P.concrete, [x2, 0, 6.5]);
    pave(b, 1.0, 4.6, P.concrete, [m * 0.2, 0, 7.6]);

    // the living wing, half a storey up, brick to the sills
    b.box(W1, 0.5, D, P.concrete, { at: [x1, 0, zc] });
    b.box(W1, mid, D, brick, { at: [x1, 0.5, zc] });
    b.box(W1, lw - 0.5, D, siding, { at: [x1, mid + 0.5, zc] });
    courses(b, W1, lw - 0.6, [x1, mid + 0.5, zf], '+z', tint(siding, -0.06), 0.25);
    courses(b, W1, lw - 0.6, [x1, mid + 0.5, zb], '-z', tint(siding, -0.06), 0.25);
    courses(b, D, lw - 0.6, [x1 - m * W1 / 2, mid + 0.5, zc], xFace(-m), tint(siding, -0.06), 0.25);
    const t1 = mid + lw;
    pitched(b, W1, D, 1.3, roof, { at: [x1, t1, zc], overhang: 0.6, ends: 0.5, wall: siding, thick: 0.1, courses: 4 });
    // the picture window with narrow sashes either side
    const px = x1 - m * 0.4;
    b.panel(3.6, 1.75, trim, { at: [px, mid + 0.55, zf], facing: '+z', depth: 0.05 });
    b.panel(2.3, 1.6, P.glassDark, { at: [px, mid + 0.62, zf], facing: '+z', depth: 0.08, mat: 'glass' });
    b.sym((s) => sash(b, 0.55, 1.6, [px + s * 1.5, mid + 0.62, zf], '+z', '1/1', { frame: trim }));
    b.box(3.8, 0.1, 0.18, P.concrete, { at: [px, mid + 0.5, zf + 0.08] });
    // the front door at the joint of the wings, up a stoop with an iron railing
    const dx = x1 + m * (W1 / 2 - 0.8);
    b.panel(1.0, 2.1, door, { at: [dx, mid, zf], facing: '+z', depth: 0.06 });
    b.panel(0.25, 1.6, P.glassDark, { at: [dx - m * 0.65, mid + 0.25, zf], facing: '+z', depth: 0.06 });
    b.box(1.6, mid, 1.2, P.concrete, { at: [dx, 0, zf + 0.6] });
    b.stairs(1.2, mid, 1.2, 5, P.concrete, { at: [dx, 0, zf + 1.8] });
    b.sym((s) => {
      b.beam([dx + s * 0.6, 0.9, zf + 2.4], [dx + s * 0.6, mid + 0.85, zf + 1.2], 0.04, 0.04, P.castIron, { jitter: false });
      b.box(0.04, 0.9, 0.04, P.castIron, { at: [dx + s * 0.6, 0, zf + 2.4], jitter: false });
    });
    // the back of the living wing: kitchen windows, a sliding door to the patio
    sash(b, 1.2, 1.0, [x1 + m * 1.6, mid + 1.0, zb], '-z', '1/1', g);
    b.panel(2.0, 2.05, trim, { at: [x1 - m * 1.4, mid, zb], facing: '-z', depth: 0.05 });
    b.sym((s) => b.panel(0.92, 1.95, P.glassDark, { at: [x1 - m * 1.4 + s * 0.48, mid + 0.05, zb], facing: '-z', depth: 0.08, mat: 'glass' }));
    b.stairs(2.0, mid, 1.4, 5, P.concrete, { at: [x1 - m * 1.4, 0, zb - 0.7], rotY: Math.PI });
    pave(b, 4.4, 3.0, P.paving, [x1 - m * 1.4, 0, zb - 2.9]);
    sash(b, 1.0, 1.0, [x1 - m * W1 / 2, mid + 1.0, zc], xFace(-m), '1/1', g);

    // the two-storey wing: garage and family room below in brick, bedrooms above in siding, jutting a little
    b.box(W2, up, D, brick, { at: [x2, 0, zc] });
    b.box(W2, lw + 0.1, D + 0.3, siding, { at: [x2, up, zc + 0.15] });
    b.box(W2, 0.12, D + 0.3, tint(siding, -0.1), { at: [x2, up, zc + 0.15] });
    courses(b, W2, lw, [x2, up, zf + 0.3], '+z', tint(siding, -0.06), 0.25);
    courses(b, W2, lw, [x2, up, zb], '-z', tint(siding, -0.06), 0.25);
    courses(b, D + 0.3, lw, [x2 + m * W2 / 2, up, zc + 0.15], xFace(m), tint(siding, -0.06), 0.25);
    const t2 = up + lw + 0.1;
    pitched(b, W2, D + 0.3, 1.3, roof, { at: [x2, t2, zc + 0.15], overhang: 0.6, ends: 0.5, wall: siding, thick: 0.1, courses: 4 });
    b.chimney(0.6, 1.4, 0.6, P.brickRed, { at: [x2 - m * 1.4, t2 + 0.5, zc - 1.2] });
    // the garage door: panels of an overhead door
    b.panel(4.8, 2.15, P.white, { at: [x2, 0, zf], facing: '+z', depth: 0.06 });
    for (let i = 1; i < 4; i++) b.panel(4.8, 0.04, tint(P.white, -0.12), { at: [x2, i * 0.54, zf], facing: '+z', depth: 0.08 });
    for (let i = 0; i < 4; i++) b.panel(0.9, 0.3, P.glassDark, { at: [x2 - 1.65 + i * 1.1, 1.72, zf], facing: '+z', depth: 0.08 });
    b.box(0.25, 0.25, 0.06, P.castIron, { at: [x2 + m * 2.7, 2.2, zf + 0.04] });
    // bedroom windows with decorative shutters, front, side and back
    for (const k of [-1.5, 1.5]) sash(b, 1.0, 1.25, [x2 + k, up + 0.85, zf + 0.3], '+z', '1/1', { frame: trim, shutters: 'louvre', shutterColor: shut });
    sash(b, 1.0, 1.25, [x2 + m * W2 / 2, up + 0.85, zc + 1.4], xFace(m), '1/1', g);
    sash(b, 0.8, 1.0, [x2 + m * W2 / 2, 0.9, zc - 2.0], xFace(m), '1/1', g);
    for (const k of [-1.4, 1.4]) sash(b, 1.0, 1.25, [x2 + k, up + 0.85, zb], '-z', '1/1', g);
    // the family room at the back of the garage level
    sash(b, 1.6, 1.1, [x2, 0.9, zb], '-z', '1/1', g);
    b.panel(0.9, 2.0, door, { at: [x2 + m * 2.2, 0, zb], facing: '-z', depth: 0.06 });

    // the car in the drive, a lamp post by the walk, shrubs, a maple
    car(b, 'sixties', carCol, [x2 + m * 1.2, 0, 6.6], 0);
    b.cyl(0.05, 1.8, P.castIron, { at: [m * 0.2 - m * 0.9, 0, 8.4], segs: 6 });
    b.box(0.3, 0.4, 0.3, P.windowLit, { at: [m * 0.2 - m * 0.9, 1.8, 8.4] });
    b.pyramid(0.4, 0.4, 0.2, P.castIron, { at: [m * 0.2 - m * 0.9, 2.2, 8.4] });
    for (const x of [-2.4, -1.6, -5.4, -6.2]) shrub(b, [x * m, 0, zf + 0.7], 0.42, b.chance(0.5) ? P.hedge : P.leafDark);
    shadeTree(b, b.range(6.6, 7.0), { at: [-m * 4.8, 0, 7.2], kind: 'round', color: P.leaf });
    shadeTree(b, b.range(5.4, 6.0), { at: [m * 5.4, 0, -8.2], kind: 'conifer' });
  },
};
