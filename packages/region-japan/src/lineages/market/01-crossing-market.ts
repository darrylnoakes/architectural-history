import { P, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { bales, basket, cloth, coil, fish, horse, jar, matRolls, person, well } from './shared';

type Goods = 'rice' | 'salt' | 'cloth' | 'fish' | 'jars' | 'greens' | 'mats' | 'iron';

/** A stall: four poles, a reed mat laid sloping over them, and another mat on the ground for the goods. The open side is local +Z. */
function stall(b: Builder, at: Vec3, rotY: number, goods: Goods, w: number, seller: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const d = 1.9;
      for (const x of [-w / 2, w / 2]) {
        b.cyl(0.05, 2.05, P.bark, { at: [x, 0, d / 2], segs: 5 });
        b.cyl(0.05, 1.55, P.bark, { at: [x, 0, -d / 2], segs: 5 });
      }
      const mat = b.pick([P.rushMat, P.reed, tint(P.rushMat, -0.06), P.kayaThatch]);
      b.beam([0, 2.13, d / 2 + 0.3], [0, 1.5, -d / 2 - 0.25], w + 0.5, 0.06, mat);
      for (const z of [-0.6, 0.5]) b.beam([-w / 2 - 0.3, 1.88 + z * 0.255, z], [w / 2 + 0.3, 1.88 + z * 0.255, z], 0.06, 0.05, P.bamboo);
      if (b.chance(0.5)) b.box(w, 1.25, 0.04, tint(mat, -0.05), { at: [0, 0.28, -d / 2] });
      b.box(w - 0.1, 0.05, 1.7, tint(P.tatami, -0.05), { at: [0, 0.03, 0.1] });
      const y = 0.08;
      if (goods === 'rice') {
        bales(b, [-w / 4, y, -0.1], 2, 2, Math.PI / 2);
        basket(b, [w / 4, y, 0.35], P.cream, 0.32);
        b.box(0.3, 0.2, 0.3, P.hinoki, { at: [w / 4 + 0.05, y, -0.35] }); // the measuring box (masu)
      } else if (goods === 'salt') {
        for (const x of [-0.75, 0, 0.7]) basket(b, [x, y, 0.3], P.white, 0.28);
        jar(b, [-0.35, y, -0.4], 0.8, P.greyBrick);
      } else if (goods === 'cloth') {
        cloth(b, [-0.65, y, 0.2], [P.daub, P.norenIndigo, P.bengara], 5);
        cloth(b, [0.1, y, 0.25], [P.cream, P.daub], 4);
        b.box(1.0, 0.85, 0.03, P.daub, { at: [0.55, 0.85, -0.5] });
        b.box(0.45, 0.7, 0.03, P.kawaraBrown, { at: [-0.6, 0.95, -0.5] });
      } else if (goods === 'fish') {
        fish(b, [-0.5, y, 0.25], 1.0);
        fish(b, [0.6, y, 0.25], 0.8);
        for (let i = 0; i < 4; i++) b.box(0.06, 0.4, 0.05, P.oakSilver, { at: [-0.7 + i * 0.4, 1.3, 0.75] });
      } else if (goods === 'jars') {
        for (const [x, z, s] of [[-0.8, 0.3, 1.1], [-0.15, 0.35, 0.8], [0.45, 0.25, 1.0], [-0.45, -0.35, 0.9], [0.85, -0.3, 0.7]] as const) jar(b, [x, y, z], s, tint(P.greyBrick, s * 0.06 - 0.05));
      } else if (goods === 'greens') {
        basket(b, [-0.6, y, 0.3], P.leaf, 0.32);
        basket(b, [0.15, y, 0.35], P.white, 0.28);
        basket(b, [0.75, y, 0.1], P.leafAutumn, 0.28);
      } else if (goods === 'mats') {
        matRolls(b, [-0.5, y, 0], 5);
        coil(b, [0.45, y, 0.3]);
        coil(b, [0.8, y, -0.2]);
      } else {
        b.box(1.3, 0.12, 0.5, P.sugiBoard, { at: [-0.1, y, 0.3] });
        for (let i = 0; i < 5; i++) b.box(0.16, 0.05, 0.3, P.iron, { at: [-0.6 + i * 0.25, y + 0.12, 0.3] });
      }
      person(b, [0.15, 0.08, -0.55], seller, { sit: true, hat: b.chance(0.3) });
    });
  });
}

export const crossingMarket: BuildingDef = {
  id: 'crossing-market',
  name: 'Market at the crossing',
  style: 'Nara',
  date: 'c. 760',
  summary:
    'An open market where a local track crosses the state road, under the eye of the district office. There is no building to speak of: a piece of ground trodden bare, a dozen stalls of poles and reed mats that go home with their owners, a well and a hitching rail. ' +
    'The state had minted copper coins since 708, but away from the capital most things were paid for in cloth and rice. ' +
    'Markets like this are known from laws, poems and tales, not from excavation in this town, so the layout is a reconstruction.',
  materials: ['poles', 'reed and rush mats', 'thatch', 'trodden earth'],
  modelledOn: 'Texts of the eighth century that mention country markets, and the well-documented East and West Markets of the capital at Nara. No provincial market of this kind has been excavated here.',
  lookFor: [
    { label: 'Mat stalls', note: 'Four poles and a sloping reed mat, put up in the morning and carried away at night.', at: [-5.0, 2.2, 6.2] },
    { label: 'Post with a sacred branch', note: 'A post dressed with an evergreen branch and strips of cloth marks the ground as the market’s; the god of the place was asked to witness fair dealing.', at: [0, 3.2, 2.6] },
    { label: 'Grey jars (Sue ware)', note: 'Hard grey pottery, fired hot in tunnel kilns in the hills and used for storing water, seed and drink.', at: [4.4, 0.7, 5.4] },
    { label: 'Bales of rice', note: 'Rice in straw bales was food, tax and money at once: prices were reckoned in sheaves of rice or lengths of cloth.', at: [-9.0, 0.8, 5.6] },
    { label: 'Officer’s hut', note: 'A small thatched shelter for the man the district office sent to keep the peace and check the measures.', at: [8.6, 2.6, -7.0] },
  ],
  influences: ['grid-capital'],
  build(b) {
    const robes = [P.daub, P.oakSilver, P.norenIndigo, P.bengara, P.greyTileLight, P.cream];
    // ---- the trodden ground, irregular at the edges, and the track worn across it from the front
    b.extrude([[-12.6, -9], [-10, -12.4], [2, -11.6], [9, -12.6], [12.7, -8], [12.2, 4], [12.8, 11], [8, 12.6], [-3, 12.2], [-11, 12.7], [-12.8, 7], [-11.9, -1]], 0.04, tint(P.earth, 0.04), { at: [0, 0.02, 0], rot: [Math.PI / 2, 0, 0], jitter: false });
    b.extrude([[-1.7, 12.6], [1.6, 12.6], [2.1, 4], [1.3, -4], [2.0, -12], [-1.2, -12], [-1.9, -4], [-1.2, 4]], 0.03, tint(P.earth, 0.1), { at: [0, 0.035, 0], rot: [Math.PI / 2, 0, 0], jitter: false });

    // ---- the stalls: two loose rows facing the road and a double row behind, never quite in line
    const g: Goods[] = ['rice', 'cloth', 'jars', 'salt', 'fish', 'greens', 'mats', 'cloth', 'iron', 'rice', 'fish', 'greens'];
    const spots: [number, number, number][] = [
      [-9.0, 6.0, 0.06], [-5.0, 5.4, -0.08], [4.4, 5.2, 0.05], [8.6, 6.2, -0.1],
      [-10.2, 0.6, Math.PI / 2 - 0.1], [-4.6, -0.4, 0.12], [5.4, 0.0, -0.12], [10.0, 1.2, -Math.PI / 2 + 0.1],
      [-7.8, -5.0, 0.1], [-3.6, -5.8, -0.05], [4.0, -5.4, 0.08], [-9.8, 10.0, Math.PI / 2 + 0.2],
    ];
    spots.forEach(([x, z, r], i) => stall(b, [x, 0.04, z], r, g[i], b.range(2.3, 2.9), robes[i % robes.length]));

    // ---- the post with the sacred branch, on a small heap of stones, with a straw rope and strips of cloth
    b.group({ at: [0, 0.05, 2.0] }, () => {
      b.cyl(0.8, 0.28, P.fukiishi, { rTop: 0.55, segs: 8 });
      b.cyl(0.1, 2.7, P.hinokiAged, { at: [0, 0.2, 0], segs: 6 });
      b.blob(0.5, P.leafDark, { at: [0, 3.15, 0], stretch: [0.9, 1.25, 0.9] });
      b.cyl(0.15, 0.14, P.thatch, { at: [0, 2.2, 0], segs: 7 });
      b.loose(() => {
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + 0.5;
          b.box(0.12, 0.55, 0.02, P.white, { at: [Math.sin(a) * 0.17, 1.7, Math.cos(a) * 0.17], rotY: a, jitter: false });
        }
      });
    });

    // ---- the well and the hitching rail with packhorses, a big old tree for shade
    well(b, [7.4, 0.04, -3.6], P.oakSilver);
    for (const x of [-12, -9.6, -7.2]) b.cyl(0.07, 1.1, P.bark, { at: [x, 0, -9.6], segs: 5 });
    b.box(5.2, 0.1, 0.1, P.bark, { at: [-9.6, 0.95, -9.6] });
    horse(b, [-10.8, 0.04, -10.7], -Math.PI / 2 + Math.PI, P.bark);
    horse(b, [-8.5, 0.04, -8.4], -Math.PI / 2, P.oakSilver, P.thatch);
    b.tree(8, { at: [-2.2, 0, -10.2], kind: 'round', color: P.leafDark });

    // ---- the hut of the district office's man: posts in the ground, a gabled thatch, a mat to sit on
    b.group({ at: [9.0, 0, -8.6], rotY: -0.35 }, () => {
      const w = 3.6, d = 2.8, h = 2.0;
      for (const x of [-w / 2, 0, w / 2]) for (const z of [-d / 2, d / 2]) if (x || z < 0) b.cyl(0.09, h, P.hinokiAged, { at: [x, 0, z], segs: 6 });
      b.box(w, h - 0.1, 0.08, P.wattle, { at: [0, 0, -d / 2] });
      for (const s of [-1, 1]) b.box(0.08, h - 0.1, d, P.wattle, { at: [(s * w) / 2, 0, 0] });
      b.box(w - 0.2, 0.32, d - 0.8, P.sugiBoard, { at: [0, 0, -0.3] });
      b.thatchRoof(w, d, 1.5, P.kayaThatch, { at: [0, h, 0], form: 'kirizuma', thick: 0.3, overhang: 0.55, verge: 0.45, ridge: 'boards', wall: P.wattle });
      person(b, [0, 0.32, -0.2], P.doorGreen, { sit: true });
      b.loose(() => { b.box(0.5, 0.35, 0.35, P.hinoki, { at: [0.9, 0.32, 0.1] }); });
    });

    // ---- buyers, a man with a pack, a low fire
    for (const [x, z, i, hat] of [[-6.6, 8.3, 0, 1], [-1.0, 7.4, 3, 0], [2.6, 7.6, 1, 1], [6.8, 8.4, 5, 0], [-1.4, -2.4, 4, 1], [7.0, 2.8, 2, 0], [1.0, -8.0, 0, 0]] as const) person(b, [x, 0.04, z], robes[i], { hat: !!hat, load: i === 0 ? P.reed : undefined, rotY: x });
    b.cyl(0.4, 0.1, P.black, { at: [2.6, 0.04, -8.6], segs: 7 });
    b.loose(() => { b.cone(0.16, 0.3, P.windowLit, { at: [2.6, 0.1, -8.6], segs: 5 }); });
    b.light([2.6, 0, -8.6], 3.5, 0xff9040);

    b.collider(3.8, 3, { at: [9.0, 0, -8.6], rotY: -0.35 });
    b.collider(1.6, 1.6, { at: [7.4, 0, -3.6] });
  },
};
