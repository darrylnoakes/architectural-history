import { P, mix, tint, type BuildingDef, type Vec3 } from '@ah/kit';
import { Bag, Q, ROCK, SACRED_TREE, gravel, holyGround, rope } from './shared';

const PLOT: [number, number] = [-7.2, -12.4]; // middle of the roped square
const BANK: Vec3 = [9.2, 0, -8.5]; // the bank where the bells are being buried

export const sacredRock: BuildingDef = {
  id: 'sacred-rock',
  name: 'Sacred rock and roped clearing',
  style: 'Yayoi and Kofun, before shrine buildings',
  date: 'c. 100 BC',
  summary:
    'For centuries, as far as is known, the gods here had no house. They were thought to come down to a place, a great rock or an old tree at the foot of the hills, and were called there for a rite and sent away again. ' +
    'So there is nothing to see but a rope of rice straw round the rock, a pebbled square marked off by four posts and a cord, and the jars and food set out in it. ' +
    'In the slope beside it people are burying bronze bells, the great treasures of the Yayoi villages; nobody knows for certain why. ' +
    'Rites changed a good deal over the eight centuries this scene stands for, and its details are pieced together from later custom and from offerings excavated at such rocks, most of them of the fourth century AD and after.',
  materials: ['natural rock', 'rice-straw rope', 'river pebbles', 'unglazed pottery', 'bronze'],
  modelledOn:
    'A composite. The rock follows the kind still revered above Hiyoshi Taisha at Sakamoto, Otsu, between the Ushio and Sannomiya shrines. The bells follow those of Oiwayama, Yasu, Shiga, where 14 were found in 1881 and 10 more in 1962. The roped square is known only from later practice.',
  lookFor: [
    { label: 'Rock seat (iwakura)', note: 'A rock into which a god was believed to descend. It is not an image of the god and nothing is carved on it.', at: [ROCK[0] + 1.2, 3.6, ROCK[2] + 2.6] },
    { label: 'Straw rope (shimenawa)', note: 'A twisted rope of rice straw marks what is set apart. The hanging strips are cloth here; folded paper came much later.', at: [SACRED_TREE[0], 1.9, SACRED_TREE[2] + 1.2] },
    { label: 'Roped square (himorogi)', note: 'Four posts, a cord and an evergreen branch make a holy place for the length of a rite, then are taken away.', at: [PLOT[0], 1.9, PLOT[1]] },
    { label: 'Offerings', note: 'Jars of rice, water and drink. Pots like these, left where they were used, are how archaeologists find such places.', at: [PLOT[0] + 0.2, 0.9, PLOT[1] + 3.6] },
    { label: 'Bronze bell (dotaku)', note: 'Cast from the continent’s metal but in a form found only in Japan, and buried on its side in a pit dug in a hillside, away from the houses.', at: [BANK[0], 0.75, BANK[2] + 0.4] },
  ],
  influences: ['wet-rice'],
  build(b) {
    holyGround(b);

    // ---- the pebbled square before the rock
    const [px, pz] = PLOT;
    gravel(b, px, pz + 0.8, 8.4, 9.2, mix(P.gravel, P.earth, 0.35), 0.04);
    gravel(b, px, pz, 5.2, 5.2, P.rakedGravel, 0.1);
    // a ragged edge of bigger stones
    const E = new Bag();
    for (let i = 0; i < 28; i++) {
      const s = Math.floor(i / 7), u = ((i % 7) / 7) * 5.4 - 2.7, r = b.range(0.13, 0.24);
      const [x, z] = s === 0 ? [u, 2.7] : s === 1 ? [2.7, -u] : s === 2 ? [-u, -2.7] : [-2.7, u];
      E.box(px + x, 0, pz + z, r * 2, r, r * 1.7);
    }
    E.put(b, P.fukiishi);
    const c = 2.2;
    const corners: Vec3[] = [[-c, 2.05, c], [c, 2.05, c], [c, 2.05, -c], [-c, 2.05, -c]].map(([x, y, z]) => [px + x, y, pz + z] as Vec3);
    for (const [x, , z] of corners) b.cyl(0.07, 2.4, P.hinokiAged, { at: [x, 0, z], segs: 6, ...Q });
    for (let i = 0; i < 4; i++) {
      const p = corners[i], q = corners[(i + 1) % 4];
      const m: Vec3 = [(p[0] + q[0]) / 2, 1.9, (p[2] + q[2]) / 2];
      rope(b, [p, m, q], { r: 0.045, strips: 2, hang: 0.42 });
    }
    // the evergreen branch standing in the middle, where the god is called down
    b.box(0.7, 0.35, 0.7, P.hinokiAged, { at: [px, 0.1, pz] });
    b.cyl(0.05, 2.0, P.bark, { at: [px, 0.4, pz], segs: 5 });
    for (const [x, y, z, r] of [[0, 2.35, 0, 0.5], [0.25, 1.75, 0.1, 0.42], [-0.25, 1.55, -0.05, 0.4]] as const) b.blob(r, P.leafDark, { at: [px + x, y, pz + z], stretch: [1, 0.9, 0.9], detail: 0 });

    // ---- the offerings: a board on trestles with jars and dishes, more jars on the ground
    const oz = pz + 3.7;
    b.loose(() => {
      b.box(2.2, 0.08, 0.7, P.hinokiAged, { at: [px, 0.5, oz] });
      b.sym((s) => b.box(0.1, 0.5, 0.6, P.hinokiAged, { at: [px + s * 0.9, 0, oz] }));
      const jar = (x: number, y: number, z: number, h: number, col: number) =>
        b.lathe([[h * 0.12, 0], [h * 0.36, h * 0.4], [h * 0.3, h * 0.68], [h * 0.15, h * 0.8], [h * 0.25, h], [0.01, h * 0.9]], col, { at: [x, y, z], segs: 8 });
      const clay = [P.haniwa, tint(P.haniwa, 0.06), tint(P.haniwa, -0.06)];
      [-0.75, -0.2, 0.3].forEach((x, i) => jar(px + x, 0.58, oz, 0.42 + i * 0.05, clay[i]));
      b.lathe([[0.16, 0], [0.05, 0.12], [0.05, 0.2], [0.24, 0.32], [0.01, 0.24]], clay[1], { at: [px + 0.8, 0.58, oz], segs: 8 }); // a footed dish
      b.sphere(0.16, P.shikkui, { at: [px + 0.8, 0.86, oz], segs: 6 });
      [[-2.2, 0.2, 0.75], [-1.75, 0.75, 0.6], [2.0, 0.1, 0.8], [2.6, 0.5, 0.55]].forEach(([x, z, h], i) => jar(px + x, 0, oz + z, h, clay[i % 3]));
    });
    // a small fire for the rite
    b.loose(() => {
      for (let i = 0; i < 5; i++) b.beam([px + 3.6 + Math.sin(i * 1.26) * 0.5, 0.05, pz + 4.6 + Math.cos(i * 1.26) * 0.5], [px + 3.6, 0.45, pz + 4.6], 0.1, 0.1, P.oakDark);
      b.cone(0.22, 0.55, P.windowLit, { at: [px + 3.6, 0.15, pz + 4.6], segs: 5 });
    });
    b.light([px + 3.6, 0, pz + 4.6], 5, 0xff9a50);

    // ---- the bank with the bells: an earth slope cut open, one bell laid in it, two waiting
    const [x0, , z0] = BANK;
    const earth = P.earth, turf = mix(P.leaf, P.grass, 0.4);
    b.solid(() => { b.blob(3.4, turf, { at: [x0 - 3.3, 0, z0 - 1.6], stretch: [1.1, 0.4, 0.95], detail: 1, rotY: 0.3 }); });
    b.solid(() => { b.blob(3.6, turf, { at: [x0 + 3.5, 0, z0 - 1.8], stretch: [1.05, 0.43, 0.95], detail: 1, rotY: 1.1 }); });
    b.solid(() => { b.blob(3.8, turf, { at: [x0, 0, z0 - 3.7], stretch: [1.4, 0.42, 0.75], detail: 1, rotY: 2.1 }); });
    b.box(3.4, 0.35, 3.4, earth, { at: [x0, 0, z0 - 0.2] });
    b.box(2.5, 0.04, 2.0, P.soil, { at: [x0, 0.35, z0 + 0.1] });
    b.blob(1.0, P.soil, { at: [x0 + 2.4, 0, z0 + 2.4], stretch: [1.2, 0.6, 0.9], detail: 1 });
    const dotaku = (h: number) => {
      return b.loose(() => {
        // an oval body, wide thin fins running round it, a flat loop on top
        const w = h * 0.3;
        const gold = mix(P.bronze, P.gold, 0.55);
        b.group({ scale: [1, 1, 0.68] }, () => b.lathe([[w, 0], [w * 0.9, h * 0.3], [w * 0.72, h * 0.72], [0.01, h * 0.74]], gold, { segs: 10 }));
        const loop: [number, number][] = [[-w * 1.28, 0], [w * 1.28, 0], [w * 0.98, h * 0.72], [w * 0.72, h * 0.92], [w * 0.3, h], [-w * 0.3, h], [-w * 0.72, h * 0.92], [-w * 0.98, h * 0.72]];
        b.extrude(loop, 0.03, tint(gold, -0.05), { holes: [[[-w * 0.3, h * 0.78], [-w * 0.2, h * 0.9], [w * 0.2, h * 0.9], [w * 0.3, h * 0.78]]] });
        for (const y of [0.05, 0.3, 0.52]) b.group({ at: [0, h * y, 0], scale: [1, 1, 0.68] }, () => b.cyl(w * (1.03 - y * 0.4), h * 0.045, tint(gold, -0.12), { segs: 10 }));
      });
    };
    // laid on its side, fins upright, mouth to the left
    // (bells of about 100 BC are small, 0.4 to 0.6 m: the metre-high ones are three centuries later)
    b.group({ at: [x0 + 0.3, 0.39 + 0.6 * 0.384, z0 + 0.1], rot: [Math.PI / 2, 0, Math.PI / 2] }, () => dotaku(0.6));
    b.group({ at: [x0 - 2.3, 0, z0 + 2.7], rotY: 0.3 }, () => dotaku(0.55));
    b.group({ at: [x0 - 3.4, 0, z0 + 2.2], rotY: -0.2 }, () => dotaku(0.42));
    // digging sticks, blade down, left in the spoil
    b.beam([x0 + 2.2, 0.4, z0 + 2.3], [x0 + 2.0, 1.9, z0 + 1.7], 0.05, 0.05, P.oak);
    b.beam([x0 + 2.7, 0.4, z0 + 2.2], [x0 + 3.2, 1.8, z0 + 1.9], 0.05, 0.05, P.oak);

    // ---- a trodden path up from the fields
    for (const [x, z, w, d, r] of [[1.5, 23.5, 2, 13, 0.08], [-0.2, 12, 1.9, 11, 0.24], [-3.6, 1.8, 1.8, 11.5, 0.42]] as const) b.box(w, 0.03 + r * 0.02, d, mix(P.earth, P.gravel, 0.3), { at: [x, 0, z], rotY: r, ...Q });
    b.noCollide();
  },
};
