import { P, mix, tint, updraughtKiln, type BuildingDef } from '@ah/kit';
import { Bag, EMBER, STILL, bars, boxes, frame, fuel, ground, heap, kilnCut, people, pots, sheets, sherds, smoke, walls, type Bx, type P2, type Side, type V } from './shared';

const BOWL: P2[] = [[0.08, 0], [0.09, 0.05], [0.24, 0.16], [0.2, 0.16], [0, 0.08]];

export const glassAndSilkYard: BuildingDef = {
  id: 'glass-and-silk-yard',
  name: 'Glass furnace and silk loom',
  style: 'Middle Byzantine',
  date: 'about AD 1100',
  summary:
    'After some 700 years with little sign of large workshops, the old forum fills with furnaces. A glass furnace and a kiln for glazed bowls stand in yards side by side, with sheds round them and a shop on the street. Good stones from the ruins are built into the walls. ' +
    'Silk is known at Corinth from texts and not from digging. In 1147 the Norman fleet of Roger II of Sicily carried weavers away to Palermo. ' +
    'Benjamin of Tudela, a Jewish traveller of the 1160s, found some 300 Jews here. He names silk as the work of the Jews of Thebes and Salonica, not of Corinth.',
  materials: ['rubble with reused marble and poros', 'fired brick and clay', 'curved clay tiles', 'timber'],
  modelledOn:
    'The glass and pottery factories on the south side of the old forum of Corinth, dug in the 1930s. Gladys Davidson Weinberg published the glass works in 1940 and put it in the 11th and 12th centuries. David Whitehouse and others later put glass of this kind in the 13th or 14th. The yards, sheds, shop and its wooden porch follow the excavation in outline. The furnace is restored, and the loom and the dye vats are added from texts about silk.',
  influences: ['silk-to-palermo'],
  lookFor: [
    { label: 'Glass furnace', note: 'Kept burning day and night. The glass melts in pots above the fire, and the blower gathers it through a hole in the side.', at: [-7.4, 1.9, 3.6] },
    { label: 'Wide loom', note: 'Patterned silk needs a wide frame, treadles and two or more pairs of hands. This loom is restored from later ones.', at: [-7.6, 2.2, -5.2] },
    { label: 'Bowls on stilts', note: 'Small three-legged clay stands keep glazed bowls from sticking together in the kiln. They leave three scars inside the bowl.', at: [4.6, 1.5, -5.4] },
    { label: 'Old marble', note: 'White blocks and a column drum from the Roman forum, set among field stones.', at: [0.55, 1.1, -5.8] },
    { label: 'Mulberry', note: 'Silkworms eat its leaves. That silk was reared here, and not only woven, is likely but not proved.', at: [1.8, 3.4, -0.6] },
  ],
  build(b) {
    const open = b.cutaway, stone = P.rubble, earth = mix(P.rendzinaSoil, P.cobble, 0.35), oak = P.oak, S: Side[] = ['+z', '-z', '+x', '-x'], roof = P.coppi;
    const silk = [0x7a2f4a, 0xc9973f, 0x3f6a55, 0x5a3f78], glaze = [0x9aa85c, 0xe0cd94, 0xb98b3e];
    ground(b, [[-12, 9], [12, 9], [12, -9], [-12, -9]], earth, 0.05);

    // ---- the weavers' shed along the back
    const H = 2.9;
    walls(b, [-11.8, 0.5, -8.8, -3.4], 0, H, 0.5, stone, [['+z', -8.4, 3.4, 2.3], ['+z', -2.6, 1.1, 2.1], ['+z', -5.0, 0.9, 1.0, 1.2], ['-z', -8, 0.8, 0.7, 1.6], ['-x', -6, 0.8, 0.7, 1.6]], { stones: S, stone: 0.65, course: 0.36, fleck: [0.09, P.marble], seed: 3 });
    boxes(b, [[-8.4, 2.28, -3.65, 4.0, 0.18, 0.56], [-2.6, 2.08, -3.65, 1.6, 0.16, 0.56], [-5.0, 2.18, -3.65, 1.4, 0.14, 0.56]], oak, STILL);
    if (!open) b.tileRoof(12.3, 5.4, 1.35, roof, { at: [-5.65, H, -6.1], system: 'laconian', detail: 'low', overhang: 0.4, wall: stone, jitter: false }); else boxes(b, [-9.9, -5.9, -2].map((x) => [x, H - 0.05, -6.1, 0.2, 0.2, 5] as Bx), oak, STILL);
    // the loom: 2.6 m wide, 3 m long, the warp stretched along it
    b.loose(() => {
      { const x = -7.7, z = -6.2, w = 1.4, T: [V, V, number][] = []; for (const s of [-1, 1]) for (const u of [-1.4, 0.2, 1.4]) T.push([[x + s * w, 0.05, z + u], [x + s * w, u === 0.2 ? 2.1 : 1.05, z + u], 0.14]); for (const s of [-1, 1]) T.push([[x + s * w, 0.95, z - 1.5], [x + s * w, 0.95, z + 1.5], 0.12]); T.push([[x - w - 0.1, 2.05, z + 0.2], [x + w + 0.1, 2.05, z + 0.2], 0.13]); bars(b, T, P.pine, STILL);
        new Bag().roll(x, 0.98, z - 1.4, 0.13, 2.7, 'x', 7).roll(x, 0.98, z + 1.35, 0.15, 2.7, 'x', 7).put(b, oak, STILL);
        sheets(b, [[[x - 1.2, 1.12, z + 0.5], [x + 1.2, 1.12, z + 0.5], [x + 1.2, 1.1, z - 1.4], [x - 1.2, 1.1, z - 1.4]]], P.linenSail); sheets(b, [[[x - 1.2, 1.13, z + 1.35], [x + 1.2, 1.13, z + 1.35], [x + 1.2, 1.12, z + 0.5], [x - 1.2, 1.12, z + 0.5]]], silk[0]); boxes(b, [-0.8, 0, 0.8].flatMap((u) => [0.72, 1.1].map((v) => [x + u, 1.125, z + v, 0.3, 0.02, 0.22] as Bx)), silk[1], STILL);
        boxes(b, [[x, 1.15, z + 0.15, 2.4, 0.75, 0.04], [x, 1.15, z + 0.3, 2.4, 0.75, 0.04]], tint(P.linenSail, -0.12), STILL); boxes(b, [[x, 0.05, z + 1.95, 1.8, 0.45, 0.35]], oak, STILL);
        people(b, [[x - 0.4, 0.4, z + 1.95, 0x6d7f8a, P.linenSail, true], [x + 1.9, 0.05, z - 0.3, 0x9c5a3e]]); }
    });
    for (const [i, x] of [-3.9, -2.4, -0.9].entries()) { b.cyl(0.55, 0.75, P.cisternPlaster, { at: [x, 0.05, -7.6], segs: 9, ...STILL }); b.cyl(0.45, 0.03, silk[i], { at: [x, 0.79, -7.6], segs: 9, jitter: false }); }
    // skeins and lengths of silk on a line before the door
    bars(b, [[[-4.2, 0.05, -2.2], [-4.2, 2.3, -2.2], 0.1], [[0.2, 0.05, -2.2], [0.2, 2.3, -2.2], 0.1], [[-4.2, 2.25, -2.2], [0.2, 2.25, -2.2], 0.05]], oak, STILL); b.loose(() => { silk.forEach((c, i) => boxes(b, [[-3.6 + i * 1.05, 0.95 + (i % 2) * 0.3, -2.2, 0.78, 1.3 - (i % 2) * 0.3, 0.05]], c, STILL)); });

    // ---- the glass-makers: a furnace under a roof on posts
    const gx = -7.4, gz = 2.6, fc = mix(P.brickOrange, P.mudbrick, 0.5);
    frame(b, [-11.2, -3.6, -0.4, 5.8], 0.05, 3.3, 3.3, 2, oak, { w: 0.2 });
    if (!open) b.tileRoof(7.8, 6.4, 1.1, roof, { at: [-7.4, 3.35, 2.7], system: 'laconian', detail: 'low', overhang: 0.35, wall: false, ridge: 'x', jitter: false }); else bars(b, [-11.2, -7.4, -3.6].map((x) => [[x, 3.25, -0.4], [x, 3.25, 5.8], 0.16] as [V, V, number]), oak, STILL);
    b.box(2.1, 1.15, 2.1, fc, { at: [gx, 0.05, gz], ...STILL }); new Bag().loft([[gx - 0.95, gz + 0.95], [gx + 0.95, gz + 0.95], [gx + 0.95, gz - 0.95], [gx - 0.95, gz - 0.95]], 1.2, [[gx - 0.55, gz + 0.55], [gx + 0.55, gz + 0.55], [gx + 0.55, gz - 0.55], [gx - 0.55, gz - 0.55]], 2.15).put(b, tint(fc, 0.04), STILL);
    boxes(b, [[gx, 0.05, gz + 1.06, 0.7, 0.62, 0.04], [gx, 1.4, gz + 0.86, 0.46, 0.42, 0.06], [gx + 0.87, 1.4, gz, 0.06, 0.42, 0.46], [gx - 0.87, 1.4, gz, 0.06, 0.42, 0.46]], EMBER, { jitter: false, glow: true }); boxes(b, [[gx, 1.24, gz + 1.0, 0.8, 0.08, 0.35], [gx + 1.0, 1.24, gz, 0.35, 0.08, 0.8]], tint(fc, -0.08), STILL); b.light([gx, 0.1, gz + 2.2], 4.2, 0xff8a3a); b.collider(2.2, 2.2, { at: [gx, 0, gz] });
    if (!open) smoke(b, [gx - 0.4, 4.7, gz], 0.45, 0xa8a49b, 3);
    b.loose(() => { boxes(b, [[-10.2, 0.05, 3.2, 1.0, 0.75, 2.2], [-4.6, 0.05, 1.4, 0.8, 0.8, 2.2]], oak, STILL); });
    { const G: V[] = []; for (let i = 0; i < 9; i++) G.push([-10.45 + (i % 3) * 0.26, 0.8, 2.5 + Math.floor(i / 3) * 0.55]); pots(b, G, [[0.06, 0], [0.09, 0.14], [0.03, 0.26], [0.05, 0.36], [0, 0.36]], 0x7fb0a4, { n: 5, mat: 'glass', jitter: false }); pots(b, [0, 1, 2, 3, 4, 5].map((i) => [-4.75 + (i % 2) * 0.3, 0.85, 0.7 + Math.floor(i / 2) * 0.55] as V), [[0.05, 0], [0.07, 0.24], [0, 0.22]], 0x9cc0a8, { n: 6, mat: 'glass', jitter: false }); }
    heap(b, -10.6, 7.2, 0.9, 0.45, 0x8fb7a8, { y: 0.04, jitter: false }); sherds(b, -10.6, 7.2, 0.9, 0.45, 14, 0x5f9488, { seed: 3, size: 0.2 }); b.loose(() => { heap(b, -8.6, 7.4, 0.7, 0.4, 0xe2d8bd, { y: 0.04, jitter: false }); }); fuel(b, -5.4, 7.4, 2.4, 1.3, 0.9);
    // the blower at the hole, with his iron pipe and a bubble on it
    people(b, [[gx + 0.2, 0.05, gz + 2.0, P.linenSail], [gx + 2.7, 0.05, gz + 0.4, 0x7a5a3a]]); bars(b, [[[gx + 0.15, 1.3, gz + 1.85], [gx + 0.05, 1.55, gz + 0.8], 0.045], [[gx + 2.5, 1.35, gz + 0.5], [gx + 1.8, 0.75, gz + 1.2], 0.045]], P.iron, STILL); b.blob(0.13, 0xe8a05a, { at: [gx + 1.75, 0.7, gz + 1.25], detail: 0, jitter: false, glow: true });

    // ---- the potters: a kiln and bowls stacked on stilts
    const kc = mix(P.brickOrange, P.mudbrick, 0.35);
    if (open) kilnCut(b, 8.4, -4.6, 2.3, kc, { ware: glaze[1], prof: BOWL, fire: true, rot: -0.5 }); else updraughtKiln(b, [8.4, 0.04, -4.6], -0.1, { d: 2.3, lit: true, color: kc, seed: 9 }); b.light([8.4, 0.1, -2.4], 2.6, 0xff9a4a);
    b.loose(() => { boxes(b, [[4.6, 0.05, -5.4, 2.8, 0.75, 0.8]], oak, STILL); });
    b.loose(() => { glaze.forEach((c, i) => { const L: V[] = [], T: Bx[] = [], x = 3.7 + i * 0.85; for (let k = 0; k < 4; k++) { const y = 0.8 + k * 0.17; L.push([x, y, -5.4]); if (k < 3) for (let q = 0; q < 3; q++) T.push([x + Math.sin(q * 2.1) * 0.07, y + 0.1, -5.4 + Math.cos(q * 2.1) * 0.07, 0.035, 0.09, 0.035]); } pots(b, L, BOWL, c, { n: 8, jitter: false, vary: 0 }); boxes(b, T, P.terracotta, STILL); }); });
    heap(b, 10.6, -7.6, 1.1, 0.6, mix(P.terracotta, earth, 0.4), { y: 0.03 }); sherds(b, 10.6, -7.6, 1.1, 0.6, 16, glaze[0], { seed: 6, size: 0.2 }); fuel(b, 5.0, -7.9, 2.2, 1.3, 0.85);
    people(b, [[5.0, 0.05, -4.3, 0x8a6a4a], [10.3, 0.05, -2.0, 0x9c5a3e]]);

    // ---- the shop on the street, with a light porch on wooden posts
    walls(b, [4.2, 11.8, 1.4, 6.2], 0, 2.8, 0.5, stone, [['+z', 6.2, 2.0, 1.4, 0.85], ['+z', 9.6, 2.0, 1.4, 0.85], ['-z', 8, 1.0, 2.05], ['-x', 3.8, 0.7, 0.7, 1.5]], { stones: S, stone: 0.65, course: 0.36, fleck: [0.12, P.marble], seed: 12 });
    boxes(b, [[6.2, 0.84, 6.3, 2.2, 0.08, 0.7], [9.6, 0.84, 6.3, 2.2, 0.08, 0.7]], P.pine, STILL); boxes(b, [[6.2, 2.23, 5.95, 2.6, 0.16, 0.56], [9.6, 2.23, 5.95, 2.6, 0.16, 0.56]], oak, STILL);
    if (!open) b.tileRoof(7.6, 4.8, 1.2, roof, { at: [8, 2.8, 3.8], system: 'laconian', detail: 'low', overhang: 0.3, wall: stone, jitter: false }); else boxes(b, [[8, 2.7, 3.8, 0.2, 0.2, 4.4], [6.2, 0.05, 2.2, 3.0, 0.9, 0.5]], oak, STILL);
    frame(b, [4.4, 11.6, 6.3, 8.6], 0.05, 2.15, 2.6, 3, oak, { w: 0.15, rows: ['front'] }); b.tileRoof(7.5, 2.4, 0.45, tint(roof, 0.03), { at: [8, 2.24, 7.5], form: 'shed', high: '-z', system: 'laconian', detail: 'low', overhang: 0.1, wall: false, jitter: false });
    pots(b, [0, 1, 2, 3, 4].map((i) => [5.4 + i * 0.4, 0.92, 6.4] as V), [[0.06, 0], [0.09, 0.14], [0.03, 0.26], [0.05, 0.36], [0, 0.36]], 0x8fb7c4, { n: 5, mat: 'glass', jitter: false }); pots(b, [0, 1, 2, 3].map((i) => [8.9 + i * 0.5, 0.92, 6.4] as V), BOWL, glaze[0], { n: 7, jitter: false });
    people(b, [[6.2, 0.05, 5.0, silk[2]], [9.0, 0.05, 7.6, silk[3], P.linenSail], [2.6, 0.05, 7.4, 0x7a5a3a]]);

    // ---- mulberries, and a drum and block of marble left lying
    b.lasting(() => { for (const [x, z, h] of [[1.8, -0.6, 4.4], [1.2, 5.0, 3.8]] as const) { b.cyl(0.18, h * 0.5, P.bark, { at: [x, 0.04, z], rTop: 0.11, segs: 5, ...STILL }); b.blob(h * 0.3, P.mulberry, { at: [x, h * 0.68, z], stretch: [1.15, 0.9, 1.1], detail: 1, jitter: false }); } });
    b.lasting(() => { b.cyl(0.42, 0.7, P.marble, { at: [3.0, 0.04, 2.4], segs: 10, ...STILL }); b.log(0.4, 0.9, tint(P.marble, -0.03), { at: [-2.2, 0.04, 6.9], segs: 10, axis: 'z', ...STILL }); }); boxes(b, [[2.6, 0.04, -2.6, 0.9, 0.45, 0.6]], P.marble, STILL);
  },
};
