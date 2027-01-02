import { P, car, tint, type BuildingDef } from '@ah/kit';
import { shadeTree } from '../../thin';
import { battens, pave, pitched, sash, shrub, xFace } from './shared';

export const modernFarmhouse: BuildingDef = {
  id: 'modern-farmhouse',
  name: 'Modern farmhouse',
  style: 'Modern farmhouse',
  date: 'c. 2018',
  summary:
    'The house of the 2010s looks back past the suburb to the barn and the farmhouse, made popular by television renovation shows: plain steep gables, white board-and-batten walls, black window frames and a porch roof of standing-seam metal. ' +
    'The boards are fibre cement, not wood, the walls are thick with insulation and the windows double or triple glazed, and solar panels on the roof feed a charger for an electric car. ' +
    'Some new neighbourhoods are laid out again in the older pattern of narrow lots and back alleys, so the garage has gone back where it was in 1920, at the end of the yard, and the front of the house is a porch and a door again.',
  materials: ['fibre-cement board and batten', 'standing-seam steel', 'black-framed insulated windows', 'solar panels'],
  lookFor: [
    { label: 'Board and batten', note: 'Wide vertical boards with narrow strips over the joints, borrowed from barns; here made of fibre cement.', at: [-3.2, 4.6, 4.45] },
    { label: 'Black window frames', note: 'Big windows with thin black frames and few or no glazing bars, the most recognisable touch of the style.', at: [3.2, 4.4, 5.65] },
    { label: 'Metal porch roof', note: 'A porch roof of standing-seam steel on plain posts, like a farm shed.', at: [-2.2, 3.4, 6.5] },
    { label: 'Solar panels', note: 'Panels on the roof make electricity for the house and the car.', at: [-2.8, 7.6, 2.4] },
    { label: 'Car charger', note: 'A charging point on the garage wall for an electric car; the garage is back on the alley.', at: [-1.3, 1.4, -7.0] },
  ],
  build(b) {
    const m = b.variant === 0 ? 1 : b.chance(0.5) ? 1 : -1; // the side of the front gable
    const dark = b.variant !== 0 && b.chance(0.2);
    const wall = dark ? tint(0x3a3d40, b.range(-0.02, 0.02)) : tint(b.pick([P.cladWhite, P.white, tint(P.clapboardGrey, 0.12)]), b.range(-0.02, 0.01));
    const line = tint(wall, dark ? 0.05 : -0.06);
    const frame = dark ? P.white : P.black;
    const metal = tint(b.pick([P.black, 0x2e3236, tint(P.zinc, -0.1), P.black]), b.range(-0.02, 0.02));
    const metalRoof = b.chance(0.5);
    const roof = metalRoof ? metal : tint(P.asphaltShingle, b.range(-0.04, 0.0));
    const wood = tint(b.pick([P.cedar, P.larch, P.oak]), b.range(-0.03, 0.03));
    const door = b.pick([wood, P.black, P.doorBlue, P.doorGreen]);
    const g = { frame, border: 0.06 };

    const W = 10.4;
    const zf = 4.4;
    const D = 7.6;
    const zb = zf - D;
    const zc = (zf + zb) / 2;
    const fl = 0.5;
    const f2 = 3.3;
    const eaves = 6.0;
    const rise = D / 2; // a steep, 45-degree roof

    // the lot: lawn, a path to the porch, a gravel strip down the side to the garden
    b.box(15.9, 0.02, 19.9, P.grass, { at: [0, 0, 0], jitter: false });
    pave(b, 1.2, 3.2, P.concrete, [-m * 1.6, 0, 8.4]);

    // the main block: two storeys under one steep gable
    b.box(W, fl, D, P.concreteDark, { at: [0, 0, zc] });
    b.box(W, eaves - fl, D, wall, { at: [0, fl, zc] });
    battens(b, W, eaves - fl, [0, fl, zf], '+z', line, 0.55);
    battens(b, W, eaves - fl, [0, fl, zb], '-z', line, 0.55);
    battens(b, D, eaves - fl, [W / 2, fl, zc], '+x', line, 0.55);
    battens(b, D, eaves - fl, [-W / 2, fl, zc], '-x', line, 0.55);
    pitched(b, W, D, rise, roof, { at: [0, eaves, zc], overhang: 0.3, ends: 0.25, wall, thick: 0.1, ridgeCap: tint(roof, -0.05) });
    // standing seams if the roof is metal
    if (metalRoof) {
      for (let i = 0; i < 16; i++) {
        const x = -W / 2 + 0.3 + (i * (W - 0.6)) / 15;
        for (const s of [1, -1]) b.beam([x, eaves - 0.25, zc + s * (D / 2 + 0.3)], [x, eaves + rise + 0.08, zc], 0.04, 0.06, tint(roof, 0.06), { jitter: false });
      }
    }
    // the gable ends: a tall window high in each
    for (const s of [1, -1]) {
      sash(b, 0.8, 1.6, [s * (W / 2), eaves + 0.4, zc], xFace(s), '1/1', g);
      sash(b, 1.2, 1.7, [s * (W / 2), f2 + 0.5, zc + 1.6], xFace(s), '1/1', g);
      sash(b, 1.2, 1.9, [s * (W / 2), fl + 0.6, zc - 1.6], xFace(s), '1/1', g);
    }
    // solar panels on the front slope, on the side away from the gable
    const sx = -m * 2.4;
    const slope = Math.atan2(rise, D / 2);
    for (const along of [1.3, 3.0]) {
      const u = along * Math.cos(slope);
      for (let c = 0; c < 4; c++) {
        b.box(1.0, 0.05, 1.6, P.solar, { at: [sx - 1.6 + c * 1.07, eaves + (rise * u) / (D / 2) + 0.2, zf - u], rot: [slope, 0, 0], mat: 'glass' });
      }
    }
    // a black chimney flue
    b.box(0.5, 1.2, 0.5, metal, { at: [m * 2.8, eaves + rise - 1.4, zc - 0.6] });

    // the front gable wing, standing forward on side m
    const gw = 4.2;
    const gx = m * (W / 2 - gw / 2);
    const gz1 = zf + 1.2;
    b.box(gw, fl, 1.2, P.concreteDark, { at: [gx, 0, zf + 0.6] });
    b.box(gw, eaves - fl, 1.2, wall, { at: [gx, fl, zf + 0.6] });
    battens(b, gw, eaves - fl, [gx, fl, gz1], '+z', line, 0.55);
    pitched(b, gw, 5.0, 2.6, roof, { at: [gx, eaves, gz1 - 2.5], ridge: 'z', overhang: 0.25, ends: 0.25, wall, thick: 0.1 });
    b.panel(2.6, 2.3, frame, { at: [gx, fl + 0.5, gz1], facing: '+z', depth: 0.05 });
    for (const k of [-1, 0, 1]) b.panel(0.78, 2.15, P.glassDark, { at: [gx + k * 0.84, fl + 0.57, gz1], facing: '+z', depth: 0.08, mat: 'glass' });
    for (const k of [-0.65, 0.65]) sash(b, 1.1, 1.7, [gx + k, f2 + 0.4, gz1], '+z', '1/1', g);
    sash(b, 0.7, 0.9, [gx, eaves + 0.6, gz1], '+z', '1/1', g);

    // the porch across the rest of the front: a standing-seam metal roof on plain timber posts
    const px0 = -m * (W / 2);
    const px1 = m * (W / 2 - gw);
    const pcx = (px0 + px1) / 2;
    const pw = Math.abs(px1 - px0);
    const pd = 2.2;
    b.box(pw, fl - 0.05, pd, P.concreteDark, { at: [pcx, 0, zf + pd / 2] });
    b.box(pw, 0.06, pd, wood, { at: [pcx, fl - 0.05, zf + pd / 2] });
    b.stairs(1.6, fl, 0.6, 3, P.concrete, { at: [-m * 1.6, 0, zf + pd + 0.3] });
    for (const x of [px0 + m * 0.2, pcx, px1 - m * 0.2]) b.box(0.2, 2.7, 0.2, wood, { at: [x, fl, zf + pd - 0.2] });
    b.box(pw + 0.2, 0.25, 0.2, wood, { at: [pcx, fl + 2.7, zf + pd - 0.2] });
    b.shed(pw + 0.4, pd + 0.3, 0.5, metal, { at: [pcx, fl + 2.95, zf + pd / 2 + 0.1], high: '-z' });
    for (let i = 0; i < 11; i++) b.beam([pcx - pw / 2 + 0.1 + (i * pw) / 10, fl + 2.97, zf + pd + 0.25], [pcx - pw / 2 + 0.1 + (i * pw) / 10, fl + 3.47, zf - 0.05], 0.04, 0.05, tint(metal, 0.08), { jitter: false });
    // the door and windows under the porch; windows above
    b.panel(1.0, 2.3, door, { at: [-m * 1.6, fl, zf], facing: '+z', depth: 0.07 });
    b.panel(0.5, 1.6, P.glassDark, { at: [-m * 1.6, fl + 0.5, zf], facing: '+z', depth: 0.09 });
    b.sym((s) => b.box(0.12, 0.25, 0.12, P.black, { at: [-m * 1.6 + s * 0.75, fl + 1.9, zf + 0.06] }));
    sash(b, 1.6, 2.0, [-m * 3.8, fl + 0.5, zf], '+z', '1/1', g);
    sash(b, 1.0, 2.0, [m * 0.0, fl + 0.5, zf], '+z', '1/1', g);
    for (const x of [-m * 3.8, -m * 1.6]) sash(b, 1.2, 1.7, [x, f2 + 0.4, zf], '+z', '1/1', g);
    // back: a wide glass door to the patio, kitchen and bedroom windows
    b.panel(2.8, 2.3, frame, { at: [-m * 2.0, fl, zb], facing: '-z', depth: 0.05 });
    b.sym((s) => b.panel(1.32, 2.2, P.glassDark, { at: [-m * 2.0 + s * 0.68, fl + 0.05, zb], facing: '-z', depth: 0.08, mat: 'glass' }));
    sash(b, 1.6, 1.1, [m * 2.4, fl + 1.3, zb], '-z', '1/1', g);
    for (const x of [-m * 3.0, 0, m * 3.0]) sash(b, 1.1, 1.6, [x, f2 + 0.45, zb], '-z', '1/1', g);
    pave(b, 5.0, 2.0, P.paving, [-m * 2.0, 0, zb - 1.0]);
    b.box(1.2, fl, 0.8, P.concrete, { at: [-m * 2.0, 0, zb - 0.4] });

    // the garage at the end of the yard, on the alley, with the car charger
    const gaw = 6.4;
    const gad = 4.2;
    const gax = -m * (7.8 - gaw / 2);
    const gaz = -9.8 + gad / 2;
    b.box(gaw, 2.9, gad, wall, { at: [gax, 0, gaz] });
    battens(b, gaw, 2.9, [gax, 0, gaz + gad / 2], '+z', line, 0.55);
    battens(b, gad, 2.9, [gax + m * gaw / 2, 0, gaz], xFace(m), line, 0.55);
    pitched(b, gaw, gad, 2.0, metal, { at: [gax, 2.9, gaz], overhang: 0.12, ends: 0.25, wall, thick: 0.08 });
    b.panel(4.8, 2.2, wood, { at: [gax, 0, gaz - gad / 2], facing: '-z', depth: 0.06 });
    for (let i = 1; i < 4; i++) b.panel(4.8, 0.04, tint(wood, -0.15), { at: [gax, i * 0.55, gaz - gad / 2], facing: '-z', depth: 0.08 });
    b.panel(0.95, 2.15, P.black, { at: [gax - m * 1.6, 0, gaz + gad / 2], facing: '+z', depth: 0.06 });
    sash(b, 1.2, 1.0, [gax + m * 1.2, 1.1, gaz + gad / 2], '+z', '1/1', g);
    // the charger on the garage's side wall, its cable to the car on its pad
    const cxw = gax + m * gaw / 2;
    b.box(0.35, 0.5, 0.15, P.cladGrey, { at: [cxw + m * 0.08, 1.15, gaz + 0.8] });
    b.panel(0.2, 0.06, P.cladGreen, { at: [cxw + m * 0.16, 1.5, gaz + 0.8], facing: xFace(m), depth: 0.02 });
    b.beam([cxw + m * 0.15, 1.15, gaz + 0.8], [cxw + m * 0.9, 0.7, gaz + 1.4], 0.04, 0.04, P.black, { jitter: false });
    pave(b, 2.6, gad + 0.2, P.concrete, [cxw + m * 1.5, 0, gaz]);
    car(b, 'modern', b.pick([0xe8e6e0, 0x8a2a2a, 0x2a4a6a, 0x5a6066, 0x1d1f22]), [cxw + m * 1.5, 0, gaz + 0.3], Math.PI);
    pave(b, 1.0, 3.2, P.gravel, [cxw + m * 1.5, 0, zb - 2.2]);

    // planting: ornamental grasses along the porch, a young tree in the front lawn
    for (const x of [-4.6, -3.6, -2.6, -0.6, 0.4]) shrub(b, [m * x, 0, zf + pd + 0.5], 0.32, b.chance(0.5) ? P.grassDry : P.hedge);
    shadeTree(b, b.range(4.0, 4.6), { at: [m * 5.6, 0, 8.0], kind: 'round', color: P.leaf });
  },
};
