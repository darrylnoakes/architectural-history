import { P, cisternHead, citrusTree, donkey, goat, mix, oliveTree, pricklyPear, tabun, threshingFloor, tint, vineRow, waterJars, type BuildingDef } from '@ah/kit';
import { Mass, SHADE, dryWall, furrows, ox, roundWall, tree, type V } from './shared';

/** About 1700 to 1948: the land of a village family. There is no farmhouse: they lived in the village. */
export const villageFarm: BuildingDef = {
  id: 'village-farm',
  name: 'Threshing floor and walled garden',
  style: 'Palestinian Arab village farming, Ottoman and British Mandate periods',
  date: 'about 1700 to 1948',
  summary:
    'There is no farmhouse, because farmers lived in the village and walked out to their land. Here are a floor for threshing, a garden behind a hedge of prickly pear, old olives, and a stone tower where a family slept in the harvest of figs and grapes. ' +
    'Much of the grain land of the plains was held in common: each household owned a share, not a field, and the strips were dealt out again every few years. Orchards and gardens stayed with one family. ' +
    'The family who farmed here were Palestinian Arabs of the town. In July 1948 Israeli forces took the town, and on the army’s order most of its Arab inhabitants, this family among them, were expelled eastwards. ' +
    'They were not allowed back. Their land passed to a state custodian under regulations of December 1948 and the Absentees’ Property Law of March 1950, and was farmed by others or built over.',
  materials: ['field stone laid dry', 'clay and straw', 'prickly pear', 'brushwood'],
  lookFor: [
    { label: 'Threshing floor', note: 'A round of trodden earth where the wind is steady. An ox drags a board set with sharp stones over the sheaves; then the grain is thrown up with forks and the chaff blows aside.', at: [-9.5, 0.9, 7.5] },
    { label: 'Watch tower', note: 'Two storeys of field stones laid without mortar. Tools and dried figs were kept in the cool room below; the family slept above in late summer, up the stair that winds round the outside.', at: [13.4, 5.6, -10.4] },
    { label: 'Prickly pear hedge', note: 'A cactus from Mexico, which reached the Mediterranean after 1500. It keeps goats out, needs no water and gives fruit in July and August.', at: [2.2, 1.9, 1.1] },
    { label: 'Figs and pomegranates', note: 'Trees that wanted care and a little water stood inside the hedge, with beans and onions between them.', at: [10, 3.2, -3.2] },
    { label: 'Well and trough', note: 'Water was drawn by hand or by an animal walking away with the rope. The stone lip is worn into grooves.', at: [5.6, 0.9, 10.6] },
    { label: 'Clay oven', note: 'Bread was baked on hot stones inside a dome of clay, under dung and straw smouldering outside.', at: [-1.6, 1, -8.6] },
  ],
  modelledOn: 'Generic. Field towers of this kind, called qasr or mintar, still stand by the hundred in the hills round Ramallah and Bethlehem; they belong to the stony hills more than to the plain, and none is recorded for this place. The rest follows photographs and descriptions of village farming of about 1870 to 1940, and the earlier part of its long life is assumed to have looked much the same.',
  revisions: [
    { year: 1890, note: 'By 1890 young orange trees stand in rows where barley grew. Oranges from the groves round Jaffa went by steamer to Liverpool, and owners who could pay for a well planted more each year.' },
    { year: 1935, note: 'By 1935 an oil engine drives a pump in a tin shed over the well, and a concrete tank feeds channels to the orange trees.' },
  ],
  build(b) {
    const stone = b.pick([P.fieldStone, tint(P.fieldStone, 0.03), tint(P.mizziLimestone, -0.03)]), earth = mix(P.hamraSoil, P.rendzinaSoil, 0.5), dust = tint(P.rendzinaSoil, 0.03);
    const oranges = b.since(1890), pump = b.since(1935);
    const G = new Mass();

    // ---- the ground: a path, the floor's trodden earth, the garden's soil
    G.floor(-1.9, 0.7, -17, 19.6, 0.04, dust);
    G.floor(0.7, 7.6, 8.4, 12.8, 0.04, dust);
    G.floor(3.2, 18.4, -6.4, 5.8, 0.03, earth);
    G.floor(-18.8, -2.6, -18.4, -9.6, 0.02, P.summerGrass);

    // ---- the threshing floor, 12 m across, with an ox drawing the board round it
    threshingFloor(b, 6, [-10.4, 0.02, 9], { seed: b.seed });
    const a = 0.7, ox0 = -10.4, oz0 = 9, r = 3.7, px = ox0 + Math.sin(a) * r, pz = oz0 + Math.cos(a) * r;
    ox(G, px, pz, a + Math.PI / 2, tint(P.mudBrickCanaan, -0.1), { y: 0.14 });
    G.loose(() => {
      G.at(px, 0.14, pz, a + Math.PI / 2, () => {
        const wood = P.cedarBeam;
        G.rod([0, 1.4, 0.55], [0, 0.35, -2], 0.09, wood);
        G.rod([-0.4, 1.42, 0.55], [0.4, 1.42, 0.55], 0.11, wood);
        G.box(-0.45, 0.45, 0.04, 0.14, -3.7, -2, wood);
        G.face([[-0.45, 0.04, -2], [0.45, 0.04, -2], [0.45, 0.34, -1.75], [-0.45, 0.34, -1.75]], wood);
      });
    });
    // stooks waiting, a wooden fork and a sieve
    G.loose(() => {
      for (const [x, z] of [[-3.8, 4.4], [-4.6, 3.1], [-3, 2.8]] as const) G.turn([[0.65, 0], [0.35, 0.8], [0.5, 1.25], [0, 1.2]], 7, x, 0.03, z, P.barleyField);
      G.rod([-4, 0.05, 11.4], [-3.4, 1.55, 11.2], 0.06, P.cedarBeam);
    });

    // ---- the garden behind its hedge
    let k = 0;
    const hedge = (x0: number, z0: number, x1: number, z1: number) => {
      const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 2.7);
      for (let i = 0; i < n; i++) { k++; const u = (i + 0.5) / n; pricklyPear(b, 1.95 + ((k * 7) % 5) * 0.12, [x0 + (x1 - x0) * u, 0, z0 + (z1 - z0) * u], { w: 2.9, seed: b.seed + k }); }
      b.collider(Math.abs(x1 - x0) + 0.9, Math.abs(z1 - z0) + 0.9, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2] });
    };
    hedge(2.4, -6.6, 2.4, 6);
    hedge(3.4, 6.4, 7.4, 6.4);
    hedge(9.8, 6.4, 18.4, 6.4);
    hedge(18.6, -6.6, 18.6, 5.4);
    dryWall(G, [[2.4, -7], [18.8, -7]], 1.1, 0.55, stone, 5);
    b.collider(16.4, 0.55, { at: [10.6, 0, -7] });
    // a hurdle for a gate
    for (let i = 0; i < 5; i++) G.rod([7.7, 0.25 + i * 0.22, 6.5], [9.4, 0.25 + i * 0.22, 6.35], 0.06, P.cedarBeam);
    for (const x of [7.7, 8.6, 9.4]) G.rod([x, 0, 6.42], [x, 1.35, 6.42], 0.09, P.cedarBeam);
    tree(b, 5.6, -3.6, 4, tint(P.leaf, -0.03), { wide: 1.25, seed: 2 });
    tree(b, 10.4, -4, 4.3, tint(P.leaf, -0.02), { wide: 1.3, seed: 4 });
    tree(b, 15.8, -3.4, 3.1, tint(P.leaf, 0.04), { seed: 5, dots: P.brickRed });
    tree(b, 5.4, 3.2, 2.9, tint(P.leaf, 0.05), { seed: 6, dots: P.brickRed });
    G.lasting(() => { furrows(G, 8, 17.2, -1.4, 4.8, 0.95, 0.3, P.leaf, 'x', 0.05); });

    // ---- the tower: dry stone, battered, two storeys, a stair up the outside
    const tx = 13.4, tz = -12.6, R = 3, h1 = 2.7, h2 = 2.35;
    roundWall(G, tx, 0, tz, R, R - 0.3, h1, stone, { segs: 22, course: 0.45, seed: 3, door: { a: 0, h: 1.5, k: 2 }, ragged: 0.05 });
    G.turn([[R - 0.3, 0], [0, 0.02]], 22, tx, h1, tz, tint(stone, 0.04));
    roundWall(G, tx, h1, tz, 2.05, 1.9, h2, tint(stone, 0.02), { segs: 16, course: 0.45, seed: 4, door: { a: -0.5, h: 1.5, k: 2 }, cap: tint(P.mudPlasterLevant, 0.01), ragged: 0.1 });
    const n = 12;
    for (let i = 0; i < n; i++) {
      const a0 = -2.15 + i * 0.145, a1 = a0 + 0.165, y = (h1 * (i + 1)) / n, q = (aa: number, rr: number, yy: number): V => [tx + Math.sin(aa) * rr, yy, tz + Math.cos(aa) * rr], r0 = R - 0.35, r1 = R + 0.75, c = i % 2 ? tint(stone, 0.02) : tint(stone, -0.03);
      G.face([q(a0, r0, y), q(a0, r1, y), q(a1, r1, y), q(a1, r0, y)], tint(stone, 0.05));
      G.face([q(a0, r1, 0), q(a1, r1, 0), q(a1, r1, y), q(a0, r1, y)], c);
      G.face([q(a0, r0, 0), q(a0, r1, 0), q(a0, r1, y), q(a0, r0, y)], c);
      if (i === n - 1) G.face([q(a1, r1, 0), q(a1, r0, 0), q(a1, r0, y), q(a1, r1, y)], c);
    }
    // a booth of branches on the terrace for the hot nights
    for (const [x, z] of [[-1.1, 2.35], [1.3, 2.25]] as const) G.rod([tx + x, h1, tz + z], [tx + x, h1 + 1.9, tz + z], 0.09, P.cedarBeam);
    G.lean(tx - 1.6, tx + 1.8, tz + 1.5, tz + 2.8, h1 + 1.85, h1 + 2.15, tint(P.oliveLeaf, -0.08));
    b.collider(5.8, 5.8, { at: [tx, 0, tz] });

    // ---- vines and old olives round about
    dryWall(G, [[-18.6, -9.4], [-2.8, -9.4]], 0.85, 0.5, stone, 7);
    for (const [i, z] of [-11.6, -13.6].entries()) vineRow(b, 7.4, [6, 0, z], 0, { spacing: 1.85, seed: b.seed + i });
    for (const [i, [x, z, h]] of ([[-15.4, -14.2, 4.6], [-9.8, -12.6, 4.4], [-5, -15.6, 4.2]] as const).entries()) oliveTree(b, h, [x, 0, z], { ancient: i < 2, seed: b.seed + 9 + i });
    for (const [x, z, rr] of [[-12.4, -16.6, 1], [-7.4, -16.8, 2.6]] as const) goat(b, [x, 0.02, z], rr, { grazing: true });

    // ---- the oven and the well
    tabun(b, [-1.4, 0.04, -8.4], 0.4, { r: 0.62, lit: true });
    b.light([-1.4, 0, -7.6], 2.6, 0xff9a50);
    if (!pump) {
      cisternHead(b, [5.2, 0.04, 10.6], 0, { r: 0.6, h: 0.65, trough: true, color: tint(stone, 0.04) });
      waterJars(b, [3, 0.04, 12], 0, { kind: 'zir', n: 2 });
    }
    donkey(b, [1.6, 0.04, 14.6], 0.7, { panniers: true });
    G.put(b);

    // ---- the field on the left: barley, and from 1890 oranges
    const F = new Mass(), fx0 = -18.6, fx1 = -3, fz0 = -8, fz1 = 1.4;
    if (!oranges) {
      F.floor(fx0, fx1, fz0, fz1, 0.03, tint(P.barleyField, -0.05));
      F.lasting(() => { for (let i = 0; i < 8; i++) F.box(fx0 + 0.3, fx1 - 0.3, 0.03, 0.45, fz0 + 0.4 + i * 1.12, fz0 + 1 + i * 1.12, i % 2 ? P.barleyField : tint(P.barleyField, 0.03)); });
    } else {
      F.floor(fx0, fx1, fz0, fz1, 0.03, earth);
      if (pump) for (const z of [-6.3, -3.1, 0.1]) F.floor(fx0 + 0.6, fx1, z - 0.12, z + 0.12, 0.07, P.water);
    }
    if (pump) {
      // the engine house, the tank and its channel
      F.box(4, 7.2, 0, 2.3, 9.2, 11.8, P.tinSheet);
      for (let i = 1; i < 6; i++) F.pane('+z', 11.8, 4 + i * 0.53, 0, 0.05, 2.3, tint(P.tinSheet, -0.08), 0.015);
      F.pane('+z', 11.8, 5, 0, 0.95, 1.85, SHADE, 0.03);
      F.lean(3.8, 7.4, 9, 12.1, 2.3, 2.7, tint(P.rust, 0.08));
      F.rod([6.6, 2.4, 9.7], [6.6, 3.9, 9.7], 0.12, P.iron);
      F.box(8.4, 11.8, 0, 1.25, 8.6, 11.8, P.concrete);
      F.floor(8.65, 11.55, 8.85, 11.55, 1.27, P.water);
      F.rod([7.2, 1.5, 10.4], [8.9, 1.45, 10.4], 0.13, P.iron);
      F.box(-2.6, -2.3, 0, 0.16, -6.4, 1.9, P.concrete);
      b.collider(3.2, 2.6, { at: [5.6, 0, 10.5] });
      b.collider(3.4, 3.2, { at: [10.1, 0, 10.2] });
    }
    F.put(b);
    if (oranges) for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) citrusTree(b, pump ? 2.7 : 1.6, [fx0 + 1.7 + i * 3.1, 0.03, fz0 + 1.7 + j * 3.1], { fruit: pump, seed: b.seed + i * 3 + j });
  },
};
