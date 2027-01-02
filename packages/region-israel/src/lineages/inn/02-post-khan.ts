import { P, camel, cisternHead, donkey, mix, spread, tint, waterJars, type BuildingDef } from '@ah/kit';
import { DARK, Q, bales, hall, horse, hung } from './shared';

/*
 * One ring of cross-vaulted halls round a square court. The front and back halls run the whole width
 * (seven bays), the side halls fit between them (five bays). OUT is the outer face, IN the court's edge.
 */
const T = 0.9, BAY = 5, DP = 5.4, VH = 5.5;
const OUT = (7 * BAY + T) / 2, IN = OUT - DP - T, TOP = VH + 0.45;
const ZC = OUT - (DP + T) / 2, SIDE = (IN * 2) / 5;

export const postKhan: BuildingDef = {
  id: 'post-khan',
  name: 'Khan on the post road',
  style: 'Mamluk',
  date: 'about AD 1320',
  summary:
    'Sultan Baybars set up relays of horses between Cairo and Damascus about 1261, and a letter could make the journey in four days. Governors then built walled inns along the same road, a day’s march apart for a caravan, where merchants, soldiers and pilgrims were safe at night. ' +
    'The khan is a square of vaulted halls that turns its back on the country: thick buttressed walls, almost no windows and one gate, shut at dusk. People slept in the same halls as their animals and goods. ' +
    'It is built wholly of stone, since there was little timber, and only the gate has any show.',
  materials: ['local limestone in lime mortar', 'red and cream stone at the gate', 'lime plaster', 'timber doors with iron plates'],
  modelledOn:
    'The type of Khan Jaljuliya, north of Lydda, which carries the name of Tankiz, governor of Damascus from 1312 to 1340, and whose great round well a visitor of the 1800s described. Its halls are too ruined to copy, and the size here, 36 m a side, is supposed. Khan Yunis on the road to Egypt was built in 1387 or 1388, and part of a khan of this age stands at Ramla.',
  influences: ['mamluk-manner'],
  lookFor: [
    { label: 'Striped gate', note: 'Courses of red and cream stone (ablaq) and a hood of small hanging niches, the manner of Cairo and Damascus. The band with abstract marks stands for the founder’s inscription.', at: [0, 7.6, 20.3] },
    { label: 'Buttresses', note: 'The vaults push outwards. Blocks of masonry outside each pier hold them in, and make the inn look like a fort.', at: [-12.5, 3.6, 19] },
    { label: 'Vaulted halls', note: 'Bay after bay of cross vaults on square piers, open to the court through pointed arches. Low stone mangers stand along the back wall.', at: [-11.4, 4.3, 0] },
    { label: 'Raised mosque', note: 'A small prayer room on a platform, clear of the animals. The niche in its closed side shows the direction of prayer, roughly south.', at: [1.6, 3.6, -2.6] },
    { label: 'Well', note: 'A wide well with a trough beside it. A caravan of fifty camels needs several tonnes of water at a halt.', at: [-5.6, 1.4, 5.6] },
  ],
  build(b) {
    const stone = P.mizziLimestone, trim = P.melekeLimestone, roof = P.vaultPlaster, cut = b.cutaway;
    b.box(OUT * 2 - 0.6, 0.03, OUT * 2 - 0.6, mix(P.rendzinaSoil, P.mizziLimestone, 0.4), { ...Q });
    // ---- the ring of halls
    // (the bays of the cutaway are on the sides one looks at from the front right)
    b.group({ at: [0, 0, ZC], rotY: Math.PI }, () => hall(b, 7, BAY, DP, VH, T, stone, { gate: 3.2, roofColor: roof }));
    b.group({ at: [0, 0, -ZC] }, () => hall(b, 7, BAY, DP, VH, T, stone, { open: cut ? [1, 2] : undefined, roofColor: roof }));
    b.group({ at: [ZC, 0, 0], rotY: -Math.PI / 2 }, () => hall(b, 5, SIDE, DP, VH, T, stone, { ends: false, roofColor: roof }));
    b.group({ at: [-ZC, 0, 0], rotY: Math.PI / 2 }, () => hall(b, 5, SIDE, DP, VH, T, stone, { ends: false, open: cut ? [2, 3] : undefined, roofColor: roof }));
    // squared stone on the front, and a course at the foot and under the parapet all round
    for (const s of [1, -1]) b.ashlar(OUT - 3.6, TOP, 0, stone, { at: [s * (OUT + 3.6) / 2, 0, OUT + 0.01], manner: 'block', course: 0.5, stone: 1.2, stones: 130, seed: s + 4 });
    for (const r of [1, 2, 3]) b.group({ rotY: (r * Math.PI) / 2 }, () => {
      b.box(OUT * 2, 0.7, 0.12, tint(stone, -0.03), { at: [0, 0, OUT + 0.05], ...Q });
      b.ashlar(OUT * 2, 2, 0, stone, { at: [0, 0.7, OUT + 0.01], manner: 'block', course: 0.5, stone: 1.3, stones: 60, seed: r });
    });
    for (let r = 0; r < 4; r++) b.group({ rotY: (r * Math.PI) / 2 }, () => b.box(OUT * 2 + 0.2, 0.22, 0.12, trim, { at: [0, TOP - 0.1, OUT + 0.05], ...Q }));
    // ---- buttresses, with sloping heads; the corners have a pair each
    const butt = (rot: number, xs: number[]) => b.group({ rotY: rot }, () => {
      for (const x of xs) {
        b.box(1.25, 4.1, 0.95, tint(stone, -0.02), { at: [x, 0, OUT + 0.45], ...Q });
        b.shed(1.25, 0.95, 0.9, tint(stone, 0.02), { at: [x, 4.1, OUT + 0.45], high: '-z', ...Q });
      }
    });
    const E = OUT - 0.62;
    butt(0, [-E, -12.5, -7.5, 7.5, 12.5, E]);
    for (const r of [1, 2, 3]) butt((r * Math.PI) / 2, [-E, -10, -5, 0, 5, 10, E]);
    // a slit of light high in some bays
    for (const r of [1, 2, 3]) b.group({ rotY: (r * Math.PI) / 2 }, () => { for (const x of [-12.5, -7.5, -2.5, 2.5, 7.5, 12.5]) b.panel(0.22, 0.9, DARK, { at: [x, 3.6, OUT + 0.03], depth: 0.03 }); });
    // ---- the gate
    const gz = OUT + 1.25, gw = 7.4, gh = 9;
    b.pishtaq(gw, gh, 2.5, trim, {
      at: [0, 0, gz], recessForm: 'stalactite', tiers: 3, open: 4.2, openH: 7.2, recess: 1.3, stripes: P.ablaqRed, course: 0.5, benches: trim,
      door: { w: 2.9, h: 3.9, through: true, shape: 'pointed' }, window: false,
    });
    b.box(gw + 0.25, 0.3, 2.75, tint(trim, 0.03), { at: [0, gh, gz], ...Q });
    // the panel of lettering, as marks only
    b.box(3.4, 0.62, 0.06, tint(trim, 0.04), { at: [0, 8, gz + 1.29], ...Q });
    for (const [i, x] of spread(15, -1.5, 1.5).entries()) b.box(0.08, 0.28 + ((i * 7) % 4) * 0.06, 0.03, tint(stone, -0.28), { at: [x, 8.09, gz + 1.33], ...Q });
    // leaves folded back in the passage, plated with iron
    for (const s of [1, -1]) {
      b.box(0.14, 3.2, 1.6, P.oakDark, { at: [s * 1.68, 0.05, OUT - 1.9], ...Q });
      for (const y of [0.6, 1.5, 2.4]) b.box(0.18, 0.14, 1.6, P.iron, { at: [s * 1.68, y, OUT - 1.9], ...Q });
      b.box(0.14, 0.4, 0.14, P.windowLit, { at: [s * 2.75, 2.7, gz + 1.36], ...Q }).box(0.1, 0.5, 0.1, P.iron, { at: [s * 2.75, 2.2, gz + 1.36], ...Q });
    }
    b.light([0, 0, gz + 2.6], 5, 0xffa855);
    b.box(3.2, 0.07, 7.5, P.cobble, { at: [0, 0.02, ZC + 0.4], ...Q });
    // ---- stair to the roof walk, in a corner of the court
    b.stairs(1.4, TOP, 8, 18, tint(stone, 0.02), { at: [IN - 0.75, 0, -IN + 4.1], ...Q });
    // ---- the mosque on its platform: one vaulted bay, closed on the side of prayer (+X)
    b.group({ at: [1.6, 0, -2.6] }, () => {
      b.box(6.2, 1.1, 6.2, tint(stone, 0.02), { ...Q }).box(6.45, 0.16, 6.45, trim, { at: [0, 1, 0], ...Q });
      b.crossVault(4.1, 4.1, 3.4, trim, { at: [0, 1.17, 0], arch: 'pointed', t: 0.75, roof: 'domed', parapet: 0.2, swell: 0.9, sides: { '+z': 'open', '-z': 'open', '-x': 'open', '+x': 'wall' }, floor: P.reedMat });
      b.box(0.5, 2.1, 1.5, trim, { at: [2.6, 1.12, 0], ...Q });
      b.panel(1, 1.9, P.ablaqRed, { at: [1.67, 1.2, 0], facing: '-x', shape: 'pointed', depth: 0.05 }).panel(0.66, 1.65, tint(stone, -0.2), { at: [1.67, 1.2, 0], facing: '-x', shape: 'pointed', depth: 0.09 });
      b.stairs(1.4, 1.1, 1.5, 5, stone, { at: [-3.85, 0, 0], rotY: -Math.PI / 2, ...Q });
      b.box(0.14, 0.2, 0.14, P.windowLit, { at: [0, 3.3, 0], ...Q }).box(0.03, 0.95, 0.03, P.iron, { at: [0, 3.5, 0], ...Q });
      b.light([-1.4, 1.16, 0], 2.6, 0xffb060);
    });
    // ---- the well and its trough
    b.cyl(1.55, 0.18, trim, { at: [-5.6, 0.04, 5.6], segs: 16, ...Q });
    cisternHead(b, [-5.6, 0.2, 5.6], 0, { r: 1.15, h: 0.8 });
    for (const s of [1, -1]) b.box(0.24, 2.4, 0.24, P.cedarBeam, { at: [-5.6 + s * 1.3, 0.1, 5.6], ...Q });
    b.box(3, 0.2, 0.24, P.cedarBeam, { at: [-5.6, 2.5, 5.6], ...Q });
    b.box(0.8, 0.5, 3.6, trim, { at: [-8.6, 0.04, 5.4], ...Q }).box(0.5, 0.03, 3.3, P.water, { at: [-8.6, 0.53, 5.4], ...Q });
    // ---- stabling: mangers along the back wall, post horses in the left hall
    const mx = OUT - T - 0.45, fodder = P.barleyField;
    b.box(0.7, 0.75, 22.4, tint(stone, 0.03), { at: [-mx, 0.05, 0], ...Q });
    b.loose(() => { b.box(0.42, 0.08, 21.6, fodder, { at: [-mx, 0.76, 0], ...Q }); });
    b.box(24, 0.75, 0.7, tint(stone, 0.03), { at: [0, 0.05, -mx], ...Q });
    b.loose(() => { b.box(23.6, 0.08, 0.42, fodder, { at: [0, 0.76, -mx], ...Q }); });
    for (const [z, c] of [[-7.6, 0x6b4a34], [-2.6, 0x8a6b4d], [2.2, 0x4f3a2d]] as const) horse(b, [-14.6, 0.05, z], -Math.PI / 2, c, z === -2.6 ? P.ablaqRed : undefined);
    donkey(b, [-7.4, 0.05, -14.6], Math.PI);
    // ---- who is staying: camels unloaded in the court, bales, a hearth in the right-hand hall
    camel(b, [6.6, 0.05, 6.4], -0.7, { kneeling: true, load: true });
    camel(b, [8.9, 0.05, 2.4], -1.5, { kneeling: true, load: P.goatHair });
    bales(b, [-6.8, 0.05, -5.6], 8, [P.linenSail, P.goatHair, tint(P.linenSail, -0.08)], 0.3);
    bales(b, [14.4, 0.05, 6.6], 7, [P.linenSail, P.ablaqRed, P.goatHair], Math.PI / 2);
    waterJars(b, [12.7, 0.05, -9.6], -Math.PI / 2, { n: 3 });
    b.loose(() => {
      for (const z of [-4.8, 0.2]) b.box(2, 0.06, 1, z > 0 ? P.ablaqRed : P.reedMat, { at: [15.4, 0.06, z], ...Q });
      b.cyl(0.4, 0.12, 0x3b3430, { at: [13.8, 0.05, -2.4], segs: 7, ...Q }).cone(0.2, 0.32, 0xe07a35, { at: [13.8, 0.14, -2.4], segs: 5, glow: true, ...Q });
    });
    b.light([13.8, 0, -2.4], 4, 0xff9a4c);
    hung(b, [-11.6, 3, -5], 1.4, 3.4);
    // ---- colliders: outer walls, and the piers along the court
    for (const s of [1, -1]) {
      b.collider(OUT - 1.6, T, { at: [s * (OUT + 1.6) / 2, 0, OUT - T / 2] }).collider(T, OUT * 2, { at: [s * (OUT - T / 2), 0, 0] });
      for (let i = 0; i <= 7; i++) b.collider(T, T, { at: [(i - 3.5) * BAY, 0, s * (IN + T / 2)] });
      for (let i = 1; i < 5; i++) b.collider(T, T, { at: [s * (IN + T / 2), 0, (i - 2.5) * SIDE] });
    }
    b.collider(OUT * 2, T, { at: [0, 0, T / 2 - OUT] });
    b.collider(6.2, 6.2, { at: [1.6, 0, -2.6] }).collider(3, 3, { at: [-5.6, 0, 5.6] }).collider(1.4, 8, { at: [IN - 0.75, 0, -IN + 4.1] });
    for (const s of [1, -1]) b.collider(gw / 2 - 1.45, 2.5, { at: [s * (gw / 4 + 0.72), 0, gz] });
  },
};
