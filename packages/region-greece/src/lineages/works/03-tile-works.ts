import { P, donkey, mix, tint, updraughtKiln, type BuildingDef } from '@ah/kit';
import { Bag, DARK, EMBER, STILL, bars, boxes, frame, fuel, ground, heap, people, sheets, sherds, smoke, walls, type Bx, type V } from './shared';

/** Stacks of flat pan tiles, x, z and how many layers show; each layer lies a little out of true. */
const pans = (list: readonly [number, number, number][], y = 0.05): Bx[] =>
  list.flatMap(([x, z, n]) => Array.from({ length: n }, (_, i) => [x + 0.03 * Math.sin(i * 2.6 + x), y + i * 0.17, z + 0.03 * Math.sin(i * 4.1 + z), 0.62, 0.13, 0.72] as Bx));

export const tileWorks: BuildingDef = {
  id: 'tile-works',
  name: 'The tile works',
  style: 'Late Archaic and Classical',
  date: 'about 500 BC',
  summary:
    'A works for roofs. Pale clay is mixed with grit in basins, pressed over wooden forms, dried under long sheds and fired in large kilns: flat pans, angled covers, and painted edging for temples. Altars, mortars and basins came from the same hands. ' +
    'A city that sold pots by the boatload learnt to sell roofs too. Some of its pieces went to Delphi. ' +
    'The works dug at Corinth ran from the 6th to the 4th century BC, with a break about 400 BC. That one like it went on to 146 BC is assumed.',
  materials: ['pale Corinthian clay', 'mud brick and broken tile', 'timber posts', 'tile roofs'],
  modelledOn:
    'The Tile Works at Corinth, on the slope down to the coastal plain, dug in 1939 and 1940 by Carl Roebuck and Arthur Parsons and published by Gloria Merker in 2006. Three kilns were built there one after another; two are shown side by side here to explain them. The size of the kilns, their covers, the sheds and the basins are restored.',
  influences: ['corinthian-tile'],
  lookFor: [
    { label: 'Long kiln', note: 'A rectangular fire room with cross walls under a pierced floor. Tiles stand on edge on the floor, so that the heat passes between them.', at: [7.2, 2.6, -3.2] },
    { label: 'Pans and covers', note: 'Flat tiles with raised edges, and angled strips to cover the joints. This is the Corinthian system; “Laconian” tiles are curved.', at: [-0.4, 1.2, 9.0] },
    { label: 'Forms', note: 'Frames and blocks of wood give every tile the same size. The forms are assumed from the marks they leave on tiles.', at: [-9.8, 1.2, -7.6] },
    { label: 'Mixing basins', note: 'Fine clay warps and cracks in the fire if it is thick. Crushed stone in the mix prevents that.', at: [-1.6, 0.9, 4.2] },
    { label: 'Painted eaves', note: 'The front edge of a temple roof, in dark blue, red and cream, painted before firing.', at: [4.6, 1.1, 8.7] },
  ],
  build(b) {
    const open = b.cutaway, clay = 0xd3cda6, raw = 0xc6c19b, tile = P.corinthTile, earth = mix(P.rendzinaSoil, P.porosStone, 0.4), wood = P.oak, burnt = mix(P.mudbrick, P.brickOrange, 0.35);
    ground(b, [[-14, 11], [14, 11], [14, -11], [-14, -11]], earth, 0.05);

    // ---- the long shed: posts, a wall at the back, a roof of the works' own tiles
    const x0 = -13.2, x1 = 3.2, z0 = -10.4, z1 = -5.0, H = 2.9;
    walls(b, [x0 - 0.2, x1 + 0.2, z0 - 0.3, z1], 0, H, 0.45, P.rubble, [], { skip: ['+z', '+x', '-x'], upper: { from: 0.9, color: P.mudbrick }, stones: ['-z'], seed: 3 });
    frame(b, [x0, x1, z0, z1], 0.05, H - 0.05, H - 0.05, 5, wood, { w: 0.22 });
    bars(b, Array.from({ length: 6 }, (_, i) => { const x = x0 + (i * (x1 - x0)) / 5; return [[[x, H - 0.1, z0], [x, H - 0.1, z1], 0.18], [[x, H, z1], [x, H + 1.15, (z0 + z1) / 2], 0.14], [[x, H, z0], [x, H + 1.15, (z0 + z1) / 2], 0.14]] as [V, V, number][]; }).flat(), wood, STILL);
    if (!open) b.tileRoof(x1 - x0 + 0.5, z1 - z0 + 0.3, 1.3, tile, { at: [(x0 + x1) / 2, H + 0.02, (z0 + z1) / 2], overhang: 0.45, detail: 'low', wall: false, jitter: false });
    // tables with forms and tiles just turned out; shelves of drying tiles
    b.loose(() => { boxes(b, [[-10.6, 0.05, -7.6, 4.2, 0.72, 1.0], [-4.8, 0.05, -7.6, 4.2, 0.72, 1.0]], tint(wood, 0.05), STILL); });
    { const F = new Bag(), W: Bx[] = []; for (const x of [-12.1, -10.6, -9.1, -6.3, -4.8, -3.3]) { F.box(x, 0.77, -7.95, 0.8, 0.12, 0.08).box(x, 0.77, -7.25, 0.8, 0.12, 0.08).box(x - 0.38, 0.77, -7.6, 0.08, 0.12, 0.62).box(x + 0.38, 0.77, -7.6, 0.08, 0.12, 0.62); W.push([x, 0.77, -7.6, 0.68, 0.07, 0.62]); } b.loose(() => { F.put(b, P.pine, STILL); boxes(b, W, raw, STILL); }); }
    { const S: Bx[] = [], T: Bx[] = []; for (const y of [0.3, 0.95, 1.6]) { S.push([-5, y, -9.75, 15.4, 0.06, 0.8]); for (let i = 0; i < 13; i++) T.push([-12.2 + i * 1.2, y + 0.06, -9.75, 0.66, 0.12, 0.6]); } for (let i = 0; i < 6; i++) S.push([-12.6 + i * 3.04, 0.05, -9.75, 0.1, 2.0, 0.7]); b.loose(() => { boxes(b, S, P.oakSilver, STILL); if (open) boxes(b, T, raw, STILL); }); }
    b.loose(() => { boxes(b, pans([[0.4, -7.2, 7], [1.2, -7.2, 6], [2.0, -7.2, 7], [0.4, -6.2, 4], [1.2, -6.2, 5]]), raw, STILL); });

    // ---- the long kiln: X 4.9 to 9.5, Z -9.6 to -2.4; opened, its cover and the front of its right side are off
    const a = 4.9, c = 9.5, k0 = -9.6, k1 = -2.4, w = 0.45, fl = 1.15, top = 2.0, m = (a + c) / 2, zc = open ? -6.2 : k1;
    boxes(b, [[a + w / 2, 0, (k0 + k1) / 2, w, top, k1 - k0], [m, 0, k0 + w / 2, c - a - 2 * w, top, w], [c - w / 2, 0, (k0 + zc) / 2, w, top, zc - k0], [m - 1.4, 0, k1 - w / 2, 1.0, top, w], [m + 1.4, 0, k1 - w / 2, 1.0, top, w], [m, 1.1, k1 - w / 2, 1.8, top - 1.1, w]], burnt, STILL);
    boxes(b, [-8.2, -6.7, -5.2, -3.7].map((z) => [m, 0.02, z, c - a - 2 * w, fl - 0.16, 0.42] as Bx), tint(burnt, -0.06), STILL);
    b.box(c - a - 2 * w, 0.16, k1 - k0 - 2 * w, tint(burnt, 0.05), { at: [m, fl - 0.16, (k0 + k1) / 2], ...STILL });
    boxes(b, [[m - 1.05, 0, k1 + 0.95, 0.4, 1.15, 1.9], [m + 1.05, 0, k1 + 0.95, 0.4, 1.15, 1.9], [m, 1.1, k1 + 0.95, 2.5, 0.22, 1.9]], burnt, STILL);
    boxes(b, [[m, 0.06, k1 + 0.2, 1.3, 0.16, 1.2]], EMBER, { jitter: false, glow: true }); sheets(b, [[[m - 0.85, 0, k1 - 0.3], [m + 0.85, 0, k1 - 0.3], [m + 0.85, 1.1, k1 - 0.3], [m - 0.85, 1.1, k1 - 0.3]]], DARK); b.light([m, 0.1, k1 + 2.6], 3.4, 0xff9a4a);
    { const L = new Bag(); for (let i = 0; i < 14; i++) L.box(a - 0.02, 0.2 + (i % 4) * 0.46, k0 + 0.4 + i * 0.5, 0.04, 0.06, 0.62); for (let i = 0; i < 8; i++) L.box(a + 0.5 + i * 0.5, 0.3 + (i % 4) * 0.42, k0 - 0.02, 0.6, 0.06, 0.04); if (!open) for (let i = 0; i < 14; i++) L.box(c + 0.02, 0.2 + (i % 4) * 0.46, k0 + 0.4 + i * 0.5, 0.04, 0.06, 0.62); L.put(b, tile, STILL); }
    if (open) {
      const H0: Bx[] = [], T: Bx[] = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 9; j++) H0.push([a + 0.85 + i * 0.58, fl + 0.005, k0 + 0.8 + j * 0.7, 0.13, 0.012, 0.13]);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 11; i++) T.push([a + 0.75 + i * 0.31, fl, k0 + 0.95 + j * 0.95, 0.11, 0.66, 0.62]);
      boxes(b, H0, DARK, STILL); b.loose(() => { boxes(b, T, tile, STILL); });
    } else {
      b.vault(c - a, k1 - k0, tint(burnt, 0.03), { at: [m, top, (k0 + k1) / 2], squash: 0.42, segs: 9, ...STILL });
      boxes(b, [-8.4, -6, -3.6].map((z) => [m, top + 0.93, z, 0.4, 0.09, 0.4] as Bx), DARK, STILL); smoke(b, [m, top + 1.2, -6], 0.55, 0xa8a49b, 4);
    }
    b.collider(c - a, k1 - k0 + 1.9, { at: [m, 0, (k0 + k1) / 2 + 0.95] });

    // ---- the smaller, older kiln, half pulled down
    updraughtKiln(b, [11.8, 0.04, 2.0], 0, { d: 2.7, form: 'rect', state: 'ruin', color: tint(burnt, -0.02), seed: 5 }); b.collider(2.8, 2.8, { at: [11.8, 0, 2] });
    fuel(b, 12.0, -7.6, 2.6, 2.2, 1.3); fuel(b, 12.0, -4.6, 2.6, 1.8, 0.9, mix(P.oak, P.bathaScrub, 0.4)); b.collider(2.6, 5, { at: [12, 0, -6.3] });

    // ---- basins, clay, the yard where tiles lie in the sun
    for (const [x, col] of [[-3.8, mix(P.water, clay, 0.75)], [-1.6, clay], [0.6, tint(clay, -0.07)]] as const) {
      boxes(b, [[x - 0.9, 0.05, 4.2, 0.2, 0.55, 2.0], [x + 0.9, 0.05, 4.2, 0.2, 0.55, 2.0], [x, 0.05, 3.3, 1.6, 0.55, 0.2], [x, 0.05, 5.1, 1.6, 0.55, 0.2]], P.cisternPlaster, STILL); boxes(b, [[x, 0.05, 4.2, 1.6, 0.4, 1.6]], col, STILL); b.collider(2, 2, { at: [x, 0, 4.2] });
    }
    b.loose(() => { heap(b, -12, 0.4, 1.6, 1.2, clay, { y: 0.03 }); heap(b, -9.0, -1.4, 0.9, 0.6, P.concreteDark, { y: 0.03 }); });
    { const T: Bx[] = [], C = new Bag(); for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) T.push([-6.6 + i * 0.95, 0.05, -3.2 + j * 1.05, 0.66, 0.07, 0.76]); boxes(b, T, raw, STILL); sheets(b, T.flatMap(([x, , z]) => [-0.3, 0.3].map((u) => [[x + u - 0.05, 0.125, z + 0.38], [x + u + 0.05, 0.125, z + 0.38], [x + u + 0.05, 0.125, z - 0.38], [x + u - 0.05, 0.125, z - 0.38]] as [V, V, V, V])), tint(raw, 0.08));
      // fired ware by the road: pans in stacks, covers laid in rows
      b.loose(() => { boxes(b, pans([[-3.6, 9.4, 8], [-2.8, 9.4, 8], [-2.0, 9.4, 7], [-1.2, 9.4, 8], [-3.6, 8.5, 6], [-2.8, 8.5, 8], [-2.0, 8.5, 5], [-1.2, 8.5, 7]]), tile, STILL); });
      b.loose(() => { for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) C.gable(-0.3 + i * 0.36, 0.04 + i * 0.36, 8.5, 9.3, 0.05 + r * 0.2, 0.28 + r * 0.2, 'z'); C.put(b, tint(tile, 0.03), STILL); }); }
    // painted eaves tiles and an altar, ready to go
    b.loose(() => { for (let i = 0; i < 3; i++) { const x = 3.7 + i * 0.95; boxes(b, [[x, 0.05, 8.5, 0.86, 0.78, 0.12]], P.stucco, STILL); boxes(b, [[x, 0.62, 8.58, 0.86, 0.14, 0.05]], P.egyptianBlue, STILL); boxes(b, [[x, 0.12, 8.58, 0.86, 0.12, 0.05], ...[-0.28, 0, 0.28].map((u) => [x + u, 0.32, 8.58, 0.13, 0.22, 0.05] as Bx)], P.frescoRed, STILL); } });
    b.loose(() => { boxes(b, [[7.6, 0.05, 8.6, 0.9, 0.12, 0.7], [7.6, 0.17, 8.6, 0.74, 0.62, 0.56], [7.6, 0.79, 8.6, 0.94, 0.14, 0.72]], tile, STILL); });
    heap(b, 11.6, 8.6, 1.6, 0.8, mix(tile, earth, 0.3), { sz: 0.8, y: 0.03 }); sherds(b, 11.6, 8.6, 1.6, 0.8, 22, tint(tile, 0.04), { sz: 0.8, seed: 4, size: 0.36 });

    // ---- a small shed for the workmen, by the road
    walls(b, [-13.6, -7.6, 5.4, 9.8], 0, 2.4, 0.45, P.rubble, [['+z', -9.0, 1.0, 1.95], ['+x', 7.6, 1.6, 1.9], ['+z', -12, 0.7, 0.6, 1.4]], { upper: { from: 0.9, color: P.mudbrick }, stones: ['+z', '-z', '+x', '-x'], seed: 6 });
    if (!open) b.tileRoof(6, 4.4, 1.0, tile, { at: [-10.6, 2.4, 7.6], overhang: 0.35, detail: 'low', wall: P.mudbrick, jitter: false });
    else b.loose(() => { boxes(b, [[-12.4, 0.05, 6.8, 1.0, 0.45, 2.0], [-10, 0.05, 6.4, 1.4, 0.7, 0.7]], P.pine, STILL); });
    donkey(b, [2.6, 0.05, 6.6], 1.2, { panniers: true });
    people(b, [[-10.6, 0.05, -6.7, 0x9c5a3e], [-4.8, 0.05, -6.7, P.linenSail], [-1.6, 0.05, 5.9, 0x7a5a3a], [5.6, 0.05, 1.0, 0x6d7f8a], [-5.0, 0.05, 0.9, 0x9a8a6a], [4.4, 0.05, 7.2, 0x8c3b2c]]);
  },
};
