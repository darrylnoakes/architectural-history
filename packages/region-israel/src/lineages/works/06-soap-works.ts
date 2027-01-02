import { P, camel, crossVaultSize, donkey, mix, oliveTree, tint, type BuildingDef } from '@ah/kit';
import { Bag, BIGJAR, DARK, EMBER, STILL, bars, baskets, boxes, grid, ground, heap, panes, pots, smoke, type Bx, type P2, type V } from './shared';

/*
 * The hall stands on the left, two bays wide and three deep, vaulted on both floors; the yard with the olive
 * mill is on the right. Opened, the two front bays on the yard side come off, both floors, so that the vat and
 * the drying floor can be seen together, and the roof comes off the two bays beside them.
 */
const BX = -7.3; // middle of the hall
const LOW = { bays: [2, 3] as [number, number], t: 1.1 };
const L0 = crossVaultSize(6.4, 8.2, 4.4, LOW), Y1 = L0.roof, HX = L0.w / 2, HZ = L0.d / 2; // upper floor, half sizes
const RX = BX + 3.2, LX = BX - 3.2; // middles of the right and left bays
const YX = 14.4, YZ = 13; // the yard's far wall and front

/** Towers of soap bars, hollow, each course set back a little from the last. */
function towers(b: import('@ah/kit').Builder, list: readonly P2[], y: number, soap: number): void {
  const A = new Bag(), D = new Bag();
  for (const [x, z] of list) {
    const pr: P2[] = [];
    for (let i = 0; i < 5; i++) { const r = 0.62 - i * 0.05; pr.push([r, y + i * 0.36], [r, y + i * 0.36 + 0.29]); D.turn(x, z, [[r - 0.05, y + i * 0.36 + 0.29], [r - 0.05, y + i * 0.36 + 0.36]], 7); }
    A.turn(x, z, [...pr, [0.2, y + 1.73]], 7);
  }
  A.put(b, soap); D.put(b, tint(soap, -0.3), STILL);
}

export const soapWorks: BuildingDef = {
  id: 'soap-works',
  name: 'Soap works (masbana)',
  style: 'Ottoman Palestine, vaulted stone',
  date: 'about 1750',
  summary:
    'Olive oil, lime and the ash of desert plants, boiled for days in a copper vat, make a hard white soap. The heavy work is on the ground floor, under thick cross vaults; upstairs is one long airy room, where the hot soap was poured over the whole floor, cut into bars and built into hollow towers to dry for a month or more, often three. ' +
    'Bedouin brought the ash from east of the Jordan, and the soap went by camel to Egypt. The French traveller Volney, in the 1780s, saw a soap works at Ramla that sent nearly all it made to Egypt. Such works belonged to a few rich families, who also lent farmers money against next year’s oil. ' +
    'Work here went on until 1948. In July of that year Israeli forces took the town, and most of its Arab inhabitants, the owners and workers among them, were expelled on the Israeli army’s order; the building passed to a state custodian.',
  materials: ['limestone', 'lime plaster', 'copper', 'timber', 'iron'],
  modelledOn:
    'The soap works of Nablus, 45 km to the north-east, which had thirty to forty of them and where some still stand and a few still work. The trade is recorded at Lydda, Ramla and Jaffa too, and two Ottoman soap works have been uncovered at Jaffa. In Lod the works of the Hassuna family, which made olive oil, sesame oil and soap, still stands with its mills and presses and has been empty since the late 1940s. The arrangement here follows Nablus; the size is that of a middling works.',
  influences: ['ottoman-manner'],
  revisions: [
    { year: 1900, note: 'About 1900 an iron screw press and a steam boiler with a brick chimney were added in the yard, and the wooden press went.' },
    { year: 1955, note: 'In the 1950s the building, now held by the state, was let as a workshop. A tin roof was put up over the yard, and the vat and the soap were gone.' },
    { year: 2000, note: 'About 2000 the tin roof was taken down and the stone cleaned. The hall stood empty.' },
  ],
  lookFor: [
    { label: 'Boiling vat', note: 'Copper below and masonry above, over a furnace fed with crushed olive stones. One boiling took about a week.', at: [RX, 1.9, 8.2] },
    { label: 'Oil wells', note: 'Seven plastered cisterns under the paving, each with a small round mouth, held the oil bought at the harvest.', at: [RX + 0.2, 0.5, 0.4] },
    { label: 'Drying floor', note: 'The whole upper storey. Soap was spread on the floor a few centimetres thick, then marked, stamped and cut.', at: [LX, Y1 + 0.35, 8.6] },
    { label: 'Towers of soap', note: 'Bars stacked in rings with gaps between them, narrowing to the top, as tall as a man. The air goes up through the middle.', at: [LX, Y1 + 1.9, 0.2] },
    { label: 'Domed roof', note: 'Six low swellings, one over each cross vault, plastered so that the winter rain runs off to a cistern.', at: [LX, Y1 + 5.8, -8.2] },
    { label: 'Olive mill', note: 'A mule or a donkey walked round and round, turning the stone. Many works pressed part of their own oil.', at: [8.2, 1.7, -7.6] },
  ],
  build(b) {
    const stone = b.pick([P.mizziLimestone, tint(P.mizziLimestone, -0.02), tint(P.mizziLimestone, 0.015)]), open = b.cutaway, clean = b.since(2000), shop = b.since(1955), steam = b.since(1900), soap = P.whitewash, earth = tint(P.rendzinaSoil, -0.02);
    ground(b, [[-14.7, 13.6], [14.7, 13.6], [14.7, -13.6], [-14.7, -13.6]], earth, 0.04);

    // ---- the hall: two storeys of thick walls, the same opened or shut but for the two front bays on the yard side
    const t = LOW.t, T0 = Y1 + 5.1, wall = { manner: 'block' as const, course: 0.55, stones: 45, jitter: false };
    const low = (side: '+z' | '-z' | '+x' | '-x', xs: number[]) => xs.map((x) => ({ side, x, sill: 2.3, w: 0.7, h: 1.0, shape: 'round' as const, color: DARK, reveal: 0.5 }));
    const high = (side: '+z' | '-z' | '+x' | '-x', xs: number[]) => xs.flatMap((x) => [-0.9, 0.9].map((e) => ({ side, x: x + e, sill: 1.0, w: 1.0, h: 1.75, shape: 'round' as const, color: P.windowDark, reveal: 0.45 })));
    const door = (side: '+z' | '+x', x: number) => ({ side, x, w: 2.1, h: 3.0, shape: 'round' as const, color: P.doorGreenLevant, reveal: 0.45, surround: P.melekeLimestone });
    b.ashlar(2 * HX, Y1, t, stone, { at: [BX, 0, HZ - t / 2], ...wall, only: ['+z'], openings: [...low('+z', [-3.2]), door('+z', 3.2)] });
    b.ashlar(2 * HX, T0 - Y1, t, stone, { at: [BX, Y1, HZ - t / 2], ...wall, only: ['+z'], openings: high('+z', [-3.2, 3.2]), seed: 2 });
    b.ashlar(2 * HX, Y1, t, stone, { at: [BX, 0, -HZ + t / 2], ...wall, only: ['-z'], openings: low('-z', [-3.2, 3.2]), seed: 3 });
    b.ashlar(2 * HX, T0 - Y1, t, stone, { at: [BX, Y1, -HZ + t / 2], ...wall, only: ['-z'], openings: high('-z', [-3.2, 3.2]), seed: 4 });
    b.ashlar(t, Y1, 2 * (HZ - t), stone, { at: [BX - HX + t / 2, 0, 0], ...wall, stones: 65, only: ['-x'], openings: low('-x', [-8.2, 0, 8.2]), seed: 5 });
    b.ashlar(t, T0 - Y1, 2 * (HZ - t), stone, { at: [BX - HX + t / 2, Y1, 0], ...wall, stones: 65, only: ['-x'], openings: high('-x', [-7.7, 0, 7.7]), seed: 6 });
    const back = HZ - t - 4.1, bz = -(HZ - t + 4.1) / 2, fr = HZ - t + 4.1, fz = (HZ - t - 4.1) / 2, sx = BX + HX - t / 2;
    b.ashlar(t, Y1, back, stone, { at: [sx, 0, bz], ...wall, stones: 28, only: ['+x', '+z'], openings: [door('+x', -1.0)], seed: 7 });
    b.ashlar(t, T0 - Y1, back, stone, { at: [sx, Y1, bz], ...wall, stones: 28, only: ['+x', '+z'], openings: [{ side: '+x', x: -2.4, w: 1.1, h: 2.1, shape: 'round', color: P.doorGreenLevant }, ...high('+x', [1.4])], seed: 8 });
    if (!open) {
      b.ashlar(t, Y1, fr, stone, { at: [sx, 0, fz], ...wall, only: ['+x'], openings: [door('+x', -4.2), ...low('+x', [0, 4.2])], seed: 9 });
      b.ashlar(t, T0 - Y1, fr, stone, { at: [sx, Y1, fz], ...wall, only: ['+x'], openings: high('+x', [-4.2, 4.2]), seed: 10 });
    }
    // the roof: a flat terrace with a parapet, a low plastered dome over each bay
    const domes = (js: number[], z0: number, z1: number) => {
      boxes(b, [[BX, T0 - 0.3, (z0 + z1) / 2, 2 * HX - 0.7, 0.32, z1 - z0]], tint(P.vaultPlaster, -0.02), STILL);
      for (const j of js) for (const x of [LX, RX]) b.group({ at: [x, T0, j * 8.2], scale: [1, 0.24, 1.3] }, () => b.dome(2.75, P.vaultPlaster, { segs: 10 }));
    };
    domes(open ? [-1] : [-1, 0, 1], -HZ + 0.35, open ? -4.1 : HZ - 0.35);
    const pr: Bx[] = [[BX, T0, HZ - 0.18, 2 * HX, 0.45, 0.36], [BX, T0, -HZ + 0.18, 2 * HX, 0.45, 0.36], [BX - HX + 0.18, T0, 0, 0.36, 0.45, 2 * HZ - 0.72], [BX + HX - 0.18, T0, bz - 0.18, 0.36, 0.45, back + t - 0.36]]; if (!open) pr.push([BX + HX - 0.18, T0, fz + 0.36, 0.36, 0.45, fr + t - 0.72]);
    boxes(b, pr, stone, STILL);
    if (open) {
      // inside: the vaults of the back bays, seen through their arches; the piers and arches that carry the drying floor
      const v = { bays: [2, 1] as [number, number], t, roof: 'none' as const, floor: false as const, collide: false, sides: { '+z': 'open' as const, '-z': 'none' as const, '+x': 'none' as const, '-x': 'none' as const } };
      b.crossVault(6.4, 8.2, 4.4, tint(P.vaultPlaster, -0.04), { ...v, at: [BX, 0, -8.2] }); b.crossVault(6.4, 8.2, 4.5, tint(P.vaultPlaster, -0.02), { ...v, at: [BX, Y1, -8.2] });
      b.archWall(15.8, Y1 - 0.55, t, tint(P.vaultPlaster, -0.05), { at: [BX, 0, 4.0], facing: '+x', openings: 2, openW: 6.4, openH: 4.1, shape: 'round', jitter: false });
      boxes(b, [[BX - HX / 2 - 0.0, Y1 - 0.55, 4.0, HX - t, 0.55, 15.9], [BX + 0.1, Y1 - 0.55, 4.0, 0.95, 0.55, 15.9]], soap, STILL); boxes(b, [[BX, Y1, 4.1, 1.0, 1.1, 1.0]], tint(P.vaultPlaster, -0.04), STILL);
      boxes(b, [[BX, 0.03, 0, 2 * HX - 1, 0.03, 2 * HZ - 1]], tint(stone, -0.04), STILL);
    }
    // a string course, spouts, and an outside stair up the back half of the yard side
    const YT = Y1 + 0.02; boxes(b, [[BX, YT, HZ + 0.05, 2 * HX + 0.14, 0.2, 0.14], [BX, YT, -HZ - 0.05, 2 * HX + 0.14, 0.2, 0.14], [BX - HX - 0.05, YT, 0, 0.14, 0.2, 2 * HZ]], P.melekeLimestone, STILL);

    if (open) {
      // ---- the ground floor, front bay: the vat over its furnace, with steps up to it
      const m = tint(stone, -0.02);
      boxes(b, [[RX + 0.2, 0.05, 8.3, 4.4, 1.2, 4.2]], m, STILL); b.stairs(1.0, 1.2, 1.8, 5, m, { at: [RX + 3.3, 0.05, 9.2], rotY: Math.PI / 2 });
      if (!shop) {
        new Bag().turn(RX + 0.2, 8.3, [[1.75, 1.25], [1.75, 1.7], [1.5, 1.7], [1.4, 1.35]], 16).put(b, P.coppi, STILL); b.cyl(1.45, 0.03, mix(soap, P.mosaicOchre, 0.25), { at: [RX + 0.2, 1.5, 8.3], segs: 16, ...STILL });
        panes(b, [[[RX + 2.4, 0.05, 7.4], 0.8, 0.85]], '+x', DARK, STILL); panes(b, [[[RX + 2.4, 0.05, 7.4], 0.55, 0.4]], '+x', EMBER, { out: 0.09, glow: true, jitter: false }); b.light([RX + 3.4, 0.05, 7.4], 3.4, 0xff9a4a);
        heap(b, RX + 3.2, 5.6, 0.7, 0.5, 0x3f3128); bars(b, [[[RX - 0.6, 1.4, 8.2], [RX - 1.7, 3.3, 9.0], 0.08]], P.cedarBeam);
        // sacks of ash and lime
        const S = new Bag(); for (let i = 0; i < 9; i++) S.turn(RX - 2.0 + (i % 5) * 0.72, -2.6 - Math.floor(i / 5) * 0.75, [[0.3, 0.05], [0.36, 0.4], [0.22, 0.75], [0, 0.8]], 7); b.loose(() => { S.put(b, P.goatHair); });
        pots(b, [[RX + 1.9, 0.05, 3.1], [RX + 1.0, 0.05, 3.3], [RX + 2.3, 0.05, -3.0]], BIGJAR, P.terracotta, { n: 8 });
        // ---- the upper floor: a white sheet of soap scored for cutting, then the towers
        boxes(b, [[LX + 0.1, Y1, 8.3, 4.9, 0.1, 7.0]], soap, STILL);
        boxes(b, [...Array.from({ length: 9 }, (_, i) => [LX + 0.1 - 2 + i * 0.5, Y1 + 0.1, 9.9, 0.035, 0.006, 3.6] as Bx), ...Array.from({ length: 9 }, (_, i) => [LX + 0.1, Y1 + 0.1, 8.2 + i * 0.43, 4.8, 0.006, 0.035] as Bx)], tint(soap, -0.22), STILL);
        towers(b, [[LX - 1.7, 2.3], [LX, 2.5], [LX + 1.6, 2.2], [LX - 1.7, 0.2], [LX, 0.2], [LX + 1.6, 0.1], [LX - 1.6, -2.1], [LX, -2.2], [LX + 1.6, -2.0]], Y1, tint(soap, -0.02));
      }
      // the mouths of the seven oil wells
      const O = new Bag(), K = new Bag(); for (let i = 0; i < 7; i++) { const x = RX - 1.6 + (i % 4) * 1.15 + (i > 3 ? 0.55 : 0), z = i > 3 ? 1.3 : -0.2; O.turn(x, z, [[0.42, 0.05], [0.4, 0.2], [0.27, 0.2], [0.26, 0.1]], 10); K.turn(x, z, [[0.26, 0.12], [0, 0.12]], 10); }
      O.put(b, P.melekeLimestone, STILL); K.put(b, shop ? DARK : mix(P.mosaicOchre, P.oliveLeaf, 0.5), STILL);
    }

    // ---- the yard: a wall with a gate, paving, a stair to the upper floor
    const w: Bx[] = [[YX - 0.3, 0, 0, 0.6, 3, 2 * YZ], [(YX + BX + HX - 0.6) / 2, 0, -YZ + 0.3, YX - BX - HX - 0.6, 3, 0.6], [2.45, 0, YZ - 0.3, 5.7, 3, 0.6], [11.6, 0, YZ - 0.3, 4.4, 3, 0.6]];
    boxes(b, w, stone, STILL); boxes(b, w.map(([x, , z, ww, , d]) => [x, 3, z, ww + 0.1, 0.15, d + 0.1]), tint(P.vaultPlaster, -0.03), STILL);
    b.ashlar(2 * YZ, 1.8, 0, stone, { at: [YX + 0.01, 0, 0], facing: '+x', manner: 'rubble', stones: 100 });
    b.archway(5.0, 4.6, stone, { at: [7.35, 0, YZ - 0.35], t: 0.9, open: 2.9, openH: 3.4, surround: P.melekeLimestone, shape: 'round' });
    b.group({ at: [0.4, 0, -8.2] }, () => b.stairs(1.35, Y1 + 0.1, 7.4, 20, tint(stone, -0.02), { at: [0, 0, 0] }));

    // the lean-to over mill and press: posts, beams and a flat roof, taken off to look in
    const mx = 8.2, mz = -7.4; ground(b, [[1.4, -3.4], [13.8, -3.4], [13.8, -12.6], [1.4, -12.6]], tint(stone, -0.05), 0.08);
    b.archWall(8.6, 3.9, 0.6, stone, { at: [9.4, 0, -3.3], openings: 2, openW: 3.4, openH: 3.2, shape: 'round', jitter: false });
    if (!open) { b.mudRoof(8.6, 9.6, P.vaultPlaster, { at: [9.4, 3.9, -7.8], parapet: 0.35, logs: 0, only: [] }); }
    boxes(b, [[5.3, 0, -8.1, 0.4, 3.9, 0.5], [5.3, 0, -12.2, 0.4, 3.9, 0.6]], stone, STILL); bars(b, [[[5.3, 3.75, -3.3], [5.3, 3.75, -12.4], 0.28]], P.cedarBeam);

    // ---- what the years change, drawn last
    if (!shop) {
      b.crushBasin(1.15, { at: [mx + 0.4, 0.08, mz], rotY: 0.6, stone: P.basaltGalilee }); donkey(b, [mx + 2.6, 0.08, mz - 1.0], 0.4, { color: 0x6f6259 });
      if (!steam) b.screwPress({ at: [mx + 3.4, 0.08, -11.2] });
      heap(b, 6.6, 1.2, 1.7, 0.8, 0x55502f, { n: 10 }); baskets(b, [[4.4, 0.05, 2.0], [4.8, 0.05, 0.6], [8.6, 0.05, 2.6]], 0x55502f, 0.4); heap(b, 12.4, -0.6, 1.1, 0.7, 0x3f3128);
      pots(b, grid(12.6, 13.4, 2, 4.4, 8.4, 5, 0.05), BIGJAR, P.terracotta, { n: 7 });
      camel(b, [9.6, 0.05, 6.4], 0.5, { kneeling: true, load: P.goatHair }); donkey(b, [4.0, 0.05, 6.8], 0.9, { panniers: 0x55502f });
      boxes(b, [[2.2, 0.05, 8.9, 1.6, 0.55, 1.0]], P.cedarBeam); boxes(b, [[2.2, 0.6, 8.9, 1.4, 0.4, 0.8]], soap);
    }
    if (steam) {
      // a square brick stack on a boiler house, and the iron press
      boxes(b, [[2.9, 0, -11.6, 2.2, 2.4, 1.6]], P.brickYellow, STILL); const C = new Bag(); C.loft([[2.35, -12.15], [3.45, -12.15], [3.45, -11.05], [2.35, -11.05]], 2.4, [[2.55, -11.95], [3.25, -11.95], [3.25, -11.25], [2.55, -11.25]], 13.4); C.put(b, P.brickYellow, STILL);
      boxes(b, [[2.9, 12.5, -11.6, 0.98, 0.3, 0.98], [2.9, 13.3, -11.6, 0.95, 0.2, 0.95]], tint(P.brickYellow, -0.06), STILL); boxes(b, [[2.9, 13.5, -11.6, 0.45, 0.02, 0.45]], DARK, STILL);
      if (!shop) { b.screwPress({ at: [mx + 3.4, 0.08, -11.2], kind: 'iron' }); smoke(b, [2.9, 13.6, -11.6], 0.7, 0x9b968e, 4, 0.2, 0.12); }
    }
    if (shop && !clean) {
      // a workshop under corrugated tin: posts, sheets, a bench, oil drums, crates
      const T = new Bag(); for (let i = 0; i < 14; i++) { const x0 = 0.4 + (i * 13.2) / 14, x1 = x0 + 13.2 / 14, y = i % 2 ? 3.5 : 3.58; T.quad([x0, y, 9.4], [x1, i % 2 ? 3.58 : 3.5, 9.4], [x1, i % 2 ? 4.38 : 4.3, -2.9], [x0, y + 0.8, -2.9]); } T.put(b, P.tinSheet, STILL);
      T.p.length = 0; for (const x of [0.6, 5, 9.3, 13.5]) for (const z of [9.2, 3.2]) T.box(x, 0, z, 0.12, z > 5 ? 3.5 : 3.9, 0.12); T.put(b, P.iron, STILL);
      b.loose(() => { boxes(b, [[11.8, 0.05, 6.4, 1.0, 0.9, 3.6], [3.6, 0.05, 7.4, 1.3, 1.1, 1.3], [3.4, 1.15, 7.5, 1.0, 0.8, 1.0], [4.9, 0.05, 7.0, 0.9, 0.8, 0.9]], P.oakSilver, STILL); }); const D = new Bag(); for (const [x, z] of [[8.2, 7.9], [8.9, 8.1], [8.5, 7.2]]) D.cyl(x, 0.05, z, 0.3, 0.88, 9); b.loose(() => { D.put(b, P.totanBlue, STILL); });
      b.box(0.9, 0.06, 0.12, P.windowLit, { at: [7, 3.3, 5], jitter: false }); b.light([7, 0.05, 6], 5, 0xeaf0ff);
    }
    if (clean) { ground(b, [[1.4, 11.8], [13.4, 11.8], [13.4, -2.8], [1.4, -2.8]], tint(P.stoneCladding, -0.05), 0.09); oliveTree(b, 4.6, [10.6, 0.05, 4.2], { seed: 4 }); boxes(b, [[5.6, 0.05, 4.2, 2.2, 0.45, 0.6]], stone, STILL); panes(b, [[[4.1, 1.4, YZ], 0.9, 0.6]], '+z', P.steel, STILL); }
    if (!clean) { b.box(0.22, 0.3, 0.22, P.windowLit, { at: [4.6, 2.5, YZ + 0.12], jitter: false }); b.light([5.2, 0.05, YZ + 1], 3.4, 0xffb868); }

    // ---- solids
    b.collider(2 * HX, 2 * HZ, { at: [BX, 0, 0] }); b.collider(0.6, 2 * YZ, { at: [YX - 0.3, 0, 0] }); b.collider(14, 0.6, { at: [7, 0, -YZ + 0.3] }); b.collider(5.7, 0.6, { at: [2.45, 0, YZ - 0.3] }); b.collider(4.8, 0.6, { at: [11.4, 0, YZ - 0.3] }); b.collider(1.4, 7.4, { at: [0.4, 0, -8.2] });
    b.collider(2.4, 2.4, { at: [mx + 0.4, 0, mz] }); b.collider(2.2, 1.6, { at: [2.9, 0, -11.6] }); for (const x of [5.4, 9.4, 13.4]) b.collider(0.9, 0.6, { at: [x, 0, -3.3] });
  },
};
