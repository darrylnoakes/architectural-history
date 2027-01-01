import { P, mix, tint, type BuildingDef, type Vec3 } from '@ah/kit';
import { Q, SIDE, TILE, carpets, mihrab, minaretStump, minbar, pane, rect, wallX, wallZ, washing } from './shared';

const X = 5.2, B = -6, F = 2.2, T = 0.8, H = 3.7, HR = 5.7, FL = 0.25, PZ = 4.9, ZR = (B + F) / 2;
const RUB = mix(P.rubble, P.porosStone, 0.35), WOOD = P.oakSilver, MIN: Vec3 = [6.3, 0, 1.2];

export const garrisonMosque: BuildingDef = {
  id: 'garrison-mosque',
  name: 'Mosque of the garrison',
  style: 'Early Ottoman hall mosque',
  date: 'about 1460',
  summary:
    'In August 1458 the rock surrendered to Sultan Mehmed II, and the soldiers left to hold it needed a place for the Friday prayer. They built with what lay about: rubble walls, a timber roof under curved tiles, and a porch on columns taken from older buildings. ' +
    'The back wall faces Mecca, to the south-east. A short tower serves for the call to prayer. In 1668 the traveller Evliya Çelebi still found a mosque of Sultan Mehmed on the rock, and called it small, serviceable and of the old sort.',
  materials: ['rubble in lime mortar', 'reused columns and blocks', 'timber roof', 'clay tiles', 'reed mats and carpets'],
  modelledOn:
    'No mosque of these years stands at Corinth, and the shape of this one is a general type. Evliya named four chief mosques in the castle and two small ones, and five in the town. One of the four had been a church. On the summit the diggers of 1926 found that a temple, a church and two small mosques had followed one another; the later mosque was about 6 metres square. The hall, porch and tower here are assumed.',
  lookFor: [
    { label: 'Old columns', note: 'The porch stands on shafts of different heights from Roman or Byzantine buildings, made level with blocks under them.', at: [-1.7, 1.9, PZ] },
    { label: 'Low minaret', note: 'A square stump with a wooden platform. The slender pencil tower comes with the next mosque. This form is assumed.', at: [6.3, 4.6, 2.3] },
    { label: 'Prayer niche', note: 'The mihrab, in the middle of the back wall. It shows the direction of Mecca.', at: [0, 2.3, B + T + 0.4] },
    { label: 'Pulpit', note: 'The minbar, a wooden stair from which the Friday sermon is given. Only a mosque used for the Friday prayer has one.', at: [2.1, 2.2, -4.2] },
    { label: 'Washing basin', note: 'Hands, face and feet are washed before prayer. The seats are old blocks, one of them a capital turned upside down.', at: [-7.2, 1, 6.6] },
  ],
  build(b) {
    const cut = b.cutaway, h = H - FL;
    b.box(X * 2 + 0.4, FL, PZ - B + 0.9, tint(P.citadelStone, 0.02), { at: [0, 0, (PZ + B) / 2 + 0.15], ...Q });
    const lay = { manner: 'rubble' as const, course: 0.34, stones: 120, ...Q };
    const win = (x: number) => ({ x, sill: 1.15, w: 0.6, h: 1, color: P.windowDark, reveal: 0.3, surround: tint(P.porosStone, 0.03) });
    for (const s of [1, -1] as const) {
      if (cut && s > 0) b.ashlar(F - B, 0.75, T, RUB, { at: [s * (X - T / 2), FL, ZR], facing: '+x', ...lay, stones: 40, seed: 2 });
      else {
        b.ashlar(F - B, h, T, RUB, { at: [s * (X - T / 2), FL, ZR], facing: s > 0 ? '+x' : '-x', only: ['+z', '+x', '-x'], openings: [win(-2.1), win(1.9)], seed: 3 + s, ...lay });
        wallZ(b, [[B, H], [F, H], [ZR, HR]], s * (X - T / 2), T - 0.05, RUB);
      }
    }
    b.ashlar(X * 2 - T * 2, h, T, RUB, { at: [0, FL, B + T / 2], facing: '-z', only: ['+z'], openings: [win(-2.7), win(2.7)], seed: 7, ...lay });
    const xr = cut ? 1.1 : X - T, w = xr + X - T, mx = (xr - X + T) / 2;
    b.ashlar(w, h, T, RUB, { at: [mx, FL, F - T / 2], only: ['+z'], seed: 8, ...lay, stones: 80, openings: [{ x: -mx, w: 1.25, h: 2.2, color: tint(P.oak, -0.06), surround: P.marble }, win(-2.8 - mx), ...(cut ? [] : [win(2.8 - mx)])] });
    if (cut) b.ashlar(X - T - xr, 0.75, T, RUB, { at: [(xr + X - T) / 2, FL, F - T / 2], ...lay, stones: 20, seed: 9 });
    // squared blocks and one carved piece in the corners
    for (const s of [1, -1]) if (!(cut && s > 0)) for (let i = 0; i < 4; i++) b.box(0.7, 0.34, 0.1, i === 1 ? P.marble : P.porosStone, { at: [s * (X - 0.36 - (i % 2) * 0.14), FL + 0.1 + i * 0.86, B - 0.05], ...Q });
    b.box(1.1, 0.42, 0.09, tint(P.marble, -0.02), { at: [0, FL + 2.45, F + 0.06], ...Q });
    // ---- the main roof: the front slope is lifted off in the cutaway
    const half = (F - B) / 2, tr = { form: 'shed' as const, system: 'laconian' as const, overhang: 0.32, wall: false as const, pitch: 0.55, ...Q };
    b.tileRoof(X * 2, half, HR - H, TILE, { at: [0, H, B + half / 2], high: '+z', ...tr });
    if (!cut) b.tileRoof(X * 2, half, HR - H, TILE, { at: [0, H, F - half / 2], high: '-z', ...tr });
    b.box(X * 2 + 0.5, 0.16, 0.34, tint(TILE, 0.05), { at: [0, HR + 0.07, ZR], ...Q });
    // ---- the porch: a lean-to on four old shafts
    const cs: [number, number, number][] = [[-4.8, 0.34, P.marble], [-1.7, 0.14, tint(P.marbleGreen, 0.25)], [1.7, 0.42, P.marble], [4.8, 0.2, tint(P.citadelStone, 0.08)]];
    cs.forEach(([x, y, c], i) => {
      b.box(0.62, y, 0.62, i % 2 ? P.porosStone : tint(P.marble, -0.05), { at: [x, FL, PZ - 0.1], ...Q });
      b.orderColumn(0.17, 2.55 - y, c, { at: [x, FL + y, PZ - 0.1], order: i === 2 ? 'ionic' : 'corinthian', detail: 'low', cap: tint(P.marble, -0.03), ...Q });
    });
    const px = cut ? 1.7 : X;
    b.box(X + px + 0.1, 0.24, 0.26, WOOD, { at: [(px - X) / 2, FL + 2.55, PZ - 0.1], ...Q });
    b.tileRoof(X + px, PZ - F + 0.1, 0.62, TILE, { at: [(px - X) / 2, FL + 2.8, (PZ + F) / 2 + 0.05], high: '-z', ...tr, overhang: 0.25 });
    if (cut) b.box(X - px, 0.24, 0.26, WOOD, { at: [(X + px) / 2, FL + 2.55, PZ - 0.1], ...Q });
    b.box(2.6, 0.42, 0.7, tint(P.porosStone, -0.03), { at: [-3.4, FL, F + 0.4], ...Q });
    // ---- the stump of a minaret, with a wooden platform and a small roof
    minaretStump(b, 1, 5.2, 0, mix(RUB, P.porosStone, 0.4), MIN, null);
    for (const y of [1.6, 3.4]) b.box(2.06, 0.1, 2.06, tint(P.brickOrange, 0.02), { at: [MIN[0], y, MIN[2]], ...Q });
    b.box(2.5, 0.12, 2.5, WOOD, { at: [MIN[0], 5.2, MIN[2]], ...Q });
    for (const s of [1, -1]) for (const k of [1, -1]) b.box(0.12, 1.9, 0.12, WOOD, { at: [MIN[0] + s * 1.1, 5.3, MIN[2] + k * 1.1], ...Q });
    for (const s of [1, -1]) { b.box(2.3, 0.09, 0.09, WOOD, { at: [MIN[0], 6.1, MIN[2] + s * 1.1], ...Q }); b.box(0.09, 0.09, 2.3, WOOD, { at: [MIN[0] + s * 1.1, 6.1, MIN[2]], ...Q }); }
    b.pyramid(2.4, 2.4, 0.9, TILE, { at: [MIN[0], 7.2, MIN[2]], overhang: 0.25, ...Q });
    // ---- inside: two old columns under the beams, mats, niche and pulpit
    if (cut) {
      const IX = X - T, W = P.limewash;
      wallZ(b, [[B + T, FL], [F - T, FL], [F - T, H], [ZR, HR - 0.2], [B + T, H]], -IX + 0.03, 0.05, W);
      for (const z of [ZR + 2.1, ZR - 1.9]) pane(b, 0.6, 1, P.windowDark, [-IX + 0.07, FL + 1.15, z], SIDE);
      wallX(b, rect(-IX, IX, FL, H), B + T + 0.03, 0.05, W);
      for (const x of [-2.7, 2.7]) pane(b, 0.6, 1, P.windowDark, [x, FL + 1.15, B + T + 0.07]);
      wallX(b, [[-IX, FL], [-0.63, FL], [-0.63, FL + 2.2], [0.63, FL + 2.2], [0.63, FL], [xr, FL], [xr, H], [-IX, H]], F - T - 0.03, 0.05, W);
      b.loose(() => { b.box(IX * 2, 0.02, F - B - T * 2, tint(P.reed, 0.02), { at: [0, FL, ZR], ...Q }); });
      carpets(b, -IX + 0.1, IX - 0.1, B + T + 0.5, F - T - 0.2, FL, undefined, 1.3);
      for (const x of [-1.9, 1.9]) b.orderColumn(0.18, 3.35, x < 0 ? P.marble : tint(P.citadelStone, 0.1), { at: [x, FL, ZR], order: 'corinthian', detail: 'low', ...Q });
      b.box(X * 2 - 0.3, 0.26, 0.26, WOOD, { at: [0, H - 0.1, ZR], ...Q });
      for (const x of [-3.4, -1.9, 0, 1.9, 3.4]) { b.box(0.18, 0.2, F - B - 1.4, WOOD, { at: [x, H + 0.15, ZR], ...Q }); b.box(0.14, HR - H - 0.5, 0.14, WOOD, { at: [x, H + 0.3, ZR], ...Q }); b.beam([x, H + 0.1, F - 0.2], [x, HR - 0.08, ZR], 0.12, 0.14, WOOD, Q); }
      mihrab(b, [0, FL, B + T + 0.05], 1.9, 2.7, tint(P.stucco, -0.03), mix(P.egyptianBlue, P.stucco, 0.35));
      minbar(b, [2, FL, B + T + 0.06], 0.9, 1.35, 1.7, P.oak, false);
      for (const x of [-2.6, 0.9]) { b.box(0.03, 0.8, 0.03, P.iron, { at: [x, H - 0.9, ZR + 1.2], ...Q }); b.cyl(0.09, 0.16, P.windowLit, { at: [x, H - 1.05, ZR + 1.2], rTop: 0.14, segs: 6, ...Q }); }
    }
    // ---- the yard
    washing(b, [-7.4, 0, 6.8], 0.85, false);
    b.orderColumn(0.26, 0.95, tint(P.marble, -0.02), { at: [-5.2, 0, 8.4], order: 'corinthian', broken: 0.9, detail: 'low', ...Q });
    b.box(3, 0.07, 3.6, tint(P.citadelStone, 0.03), { at: [0, 0, PZ + 2.3], ...Q });
    b.tree(7, { at: [-8.6, 0, -4.5], kind: 'cypress' });
    b.light([0, 0, PZ + 0.6], 2, 0xffc890);
    b.collider(X * 2, F - B, { at: [0, 0, ZR] });
    b.collider(2, 2, { at: MIN });
    b.collider(1.7, 1.7, { at: [-7.4, 0, 6.8] });
    b.deck(X * 2 + 0.4, PZ - F + 0.5, FL, { at: [0, 0, (PZ + F) / 2 + 0.2] });
  },
};
