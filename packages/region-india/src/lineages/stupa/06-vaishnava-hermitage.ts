import { P, charpoy, cow, linspace, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Tri } from './shared';

/** A kadamba or tamal: a straight dark stem and a dense round crown in two or three masses. */
function groveTree(b: Builder, x: number, z: number, h: number, dark: boolean, flowers = false) {
  return b.lasting(() => {
    const leaf = dark ? mix(P.leafDark, P.cypress, 0.5) : P.leafDark;
    b.group({ at: [x, 0, z] }, () => {
      b.cyl(h * 0.032, h * 0.5, dark ? P.lacquerBlack : P.bark, { rTop: h * 0.022, segs: 6 });
      b.blob(h * 0.27, leaf, { at: [0, h * 0.66, 0], stretch: [1.1, 0.95, 1.1] });
      b.blob(h * 0.18, tint(leaf, 0.04), { at: [h * 0.15, h * 0.52, h * 0.08], detail: 0 });
      b.blob(h * 0.17, tint(leaf, -0.02), { at: [-h * 0.14, h * 0.56, -h * 0.1], detail: 0 });
      if (flowers) {
        // the round orange flower-heads of the kadamba
        const T = new Tri();
        for (let i = 0; i < 12; i++) {
          const a = i * 2.4, y = h * (0.58 + 0.018 * i), r = h * 0.295 * Math.sqrt(Math.max(0.1, 1 - ((y / h - 0.66) / 0.27) ** 2));
          const s = 0.11, px = Math.sin(a) * r, pz = Math.cos(a) * r;
          T.box(px - s, px + s, y - s, y + s, pz - s, pz + s, true);
        }
        T.put(b, P.marigold);
      }
    });
  });
}

export const vaishnavaHermitage: BuildingDef = {
  id: 'vaishnava-hermitage',
  name: 'Hermitage of Krishna’s devotees',
  style: 'Mughal, Vaishnava',
  date: 'c. 1560',
  summary:
    'A community of Krishna’s devotees (Vaishnavas) has settled in a grove by the river. They live in thatched cells, share a well, and meet on a round platform to sing. ' +
    'When followers of Chaitanya of Bengal, who came about 1515, and of Vallabha reached this country, much of it was forest. By vision, scripture and local tradition they found again the places of Krishna’s childhood, and Vrindavan grew up round their hermitages. ' +
    'The shrine is one small flat-roofed room in red sandstone, built as gifts allowed. The famous temples came a generation later, when nobles of Akbar’s court became patrons.',
  materials: ['mud brick and mud plaster', 'grass thatch', 'red sandstone', 'lime plaster'],
  modelledOn:
    'No hermitage of the 1560s survives unaltered. The layout is put together from the old groves and memorials (samadhis) of Vrindavan, such as Nidhivan and the Radha Damodar enclosure, which have been much rebuilt; the stonework follows small buildings of Akbar’s reign.',
  revisions: [
    {
      year: 1780,
      note: 'After the troubles of the 1750s money returned with the Jat rajas and the Marathas. The thatched cells have been rebuilt in small lakhauri bricks under a flat roof, with a veranda of plain arches, and a stone kiosk gives shade by the singing platform.',
    },
  ],
  lookFor: [
    { label: 'Singing platform', note: 'Devotees sit in a ring and sing Krishna’s names and stories (kirtan) to drum and cymbals, often through the night. Its shape recalls the circle of his dance.', at: [2.2, 0.9, 4.6] },
    { label: 'Red stone shrine', note: 'One room for the image under a flat roof with a deep stone eave. The scalloped edge of the door is a cusped arch.', at: [0, 4.0, -9.3] },
    { label: 'Guru’s memorial (samadhi)', note: 'Most Hindus are cremated, but an ascetic may be buried where he lived. A domed kiosk (chhatri) over the spot keeps his memory.', at: [9.6, 3.2, 7.6] },
    { label: 'Row of cells', note: 'One small room for each devotee, for sleep, study and private prayer.', at: [-9.6, 2.7, 1.6] },
    { label: 'The grove', note: 'Kadamba trees with round orange flowers and dark-stemmed tamal trees belong to the stories of Krishna, and the hermits planted and guarded them.', at: [-6.2, 6.2, 11.4] },
  ],
  build(b) {
    const late = b.since(1780);
    const red = P.sikriRed;
    const mud = P.gobarPlaster;
    // ---- the enclosure wall, mud on a brick footing, with a rounded cap and a gate in front
    const W = 14.4, D = 17.3;
    const wall = new Tri(), cap = new Tri();
    const run = (x0: number, x1: number, z0: number, z1: number) => {
      wall.box(x0, x1, 0, 1.75, z0, z1);
      cap.box(x0 - 0.08, x1 + 0.08, 1.75, 1.92, z0 - 0.08, z1 + 0.08, true);
    };
    run(-W, -W + 0.5, -D, D);
    run(W - 0.5, W, -D, D);
    run(-W + 0.5, W - 0.5, -D, -D + 0.5);
    run(-W + 0.5, -1.7, D - 0.5, D);
    run(1.7, W - 0.5, D - 0.5, D);
    wall.put(b, P.mudWall);
    cap.put(b, tint(P.thatchOld, -0.03));
    b.sym((s) => b.box(0.7, 2.5, 0.8, mud, { at: [s * 1.55, 0, D - 0.25] }));
    b.box(4.2, 0.22, 1.0, P.oakDark, { at: [0, 2.5, D - 0.25] });
    b.thatchRoof(3.9, 1.3, 0.75, P.thatchOld, { at: [0, 2.75, D - 0.25], form: 'kirizuma', thick: 0.22, overhang: 0.35, verge: 0.3, ridge: 'none', wall: mud });
    // swept paths
    b.box(2.2, 0.05, 9.4, P.dungFloor, { at: [0, 0, 12.4] });
    b.cyl(5.6, 0.05, P.dungFloor, { at: [0, 0, 4], segs: 20 });
    b.box(3, 0.05, 6, P.dungFloor, { at: [0, 0, -3.6] });

    // ---- the round platform, with a tulsi bush in a pot at its middle
    b.cyl(3.4, 0.7, P.lakhauri, { at: [0, 0, 4], segs: 20 });
    b.cyl(3.5, 0.12, tint(red, 0.05), { at: [0, 0.7, 4], segs: 20 });
    b.stairs(1.5, 0.55, 0.7, 2, red, { at: [0, 0, 7.6] });
    b.box(0.7, 0.75, 0.7, P.chunam, { at: [0, 0.82, 4] });
    b.lasting(() => b.blob(0.36, P.leaf, { at: [0, 1.75, 4], detail: 0 }));
    b.deck(5, 5, 0.82, { at: [0, 0, 4] });
    b.box(0.13, 0.1, 0.13, P.windowLit, { at: [0.55, 0.82, 4.2], jitter: false });
    b.light([0.6, 0.83, 4.3], 2.6, 0xffa850);
    b.group({ at: [-1.4, 0.82, 3.2] }, () => {
      b.loose(() => {
        b.log(0.17, 0.6, P.sindoor, { segs: 7 }); // a drum left on a mat
        b.box(1.7, 0.03, 1.1, P.rushMat);
      });
    });

    // ---- the shrine: a stone room, a flat roof, a deep eave, a cusped door
    b.group({ at: [0, 0, -11.6] }, () => {
      b.terrace(8.4, 7.4, 0.8, red, { at: [0, 0, 0.5], stairs: [{ side: '+z', w: 2.4 }], top: tint(red, 0.05) });
      b.box(5.2, 3.3, 4.2, red, { at: [0, 0.8, -0.5] });
      b.archway(2.6, 3.0, tint(red, 0.04), { at: [0, 0.8, 1.62], shape: 'cusped', t: 0.3, open: 1.3, openH: 2.35, blind: P.oakDark, frame: true, boss: P.buffSandstone });
      b.sym((s) => {
        b.panel(0.95, 1.7, tint(red, -0.05), { at: [s * 1.95, 1.4, 1.6], depth: 0.04 });
        b.panel(0.4, 0.5, P.lacquerBlack, { at: [s * 1.95, 1.9, 1.64], depth: 0.04 });
        for (const z of [-1.7, 0.6]) b.panel(1.4, 1.9, tint(red, 0.05), { at: [s * 2.6, 1.3, z], facing: s > 0 ? '+x' : '-x' });
      });
      for (const x of [-1.6, 0, 1.6]) b.panel(1.15, 1.9, tint(red, 0.05), { at: [x, 1.3, -2.6], facing: '-z' });
      b.chhajja(5.2, 0.85, tint(red, 0.04), { at: [0, 3.95, -0.5], d: 4.2, spacing: 1.3, bracketH: 0.42 });
      b.box(5.3, 0.3, 4.3, red, { at: [0, 4.1, -0.5] });
      b.kangura(5.3, 0.4, tint(red, 0.03), { at: [0, 4.4, -0.5], d: 4.3, spacing: 0.85, form: 'rounded' });
      b.sym((s) => b.box(0.14, 0.1, 0.14, P.windowLit, { at: [s * 1.95, 1.98, 1.72], jitter: false }));
      b.light([0, 0.82, 2.5], 3.2, 0xffa850);
      b.collider(5.2, 4.2, { at: [0, 0, -12.1] });
    });
    // a pennant on a bamboo beside the shrine
    b.loose(() => {
      b.beam([3.3, 0.8, -8.6], [3.3, 6.8, -8.6], 0.07, 0.07, P.bamboo);
      const flag = new Tri();
      flag.tri([3.33, 6.7, -8.6], [3.33, 5.8, -8.6], [4.9, 6.15, -8.45]);
      flag.put(b, P.saffron);
    });

    // ---- the guru's memorial
    b.group({ at: [9.6, 0, 7.6] }, () => {
      b.box(4.0, 0.6, 4.0, P.lakhauri);
      b.box(4.1, 0.12, 4.1, tint(red, 0.05), { at: [0, 0.6, 0] });
      b.chhatri(2.5, 3.8, red, { at: [0, 0.72, 0], domeColor: P.chunam, finialColor: red, detailed: false });
      b.box(0.9, 0.35, 1.2, P.chunam, { at: [0, 0.94, 0] });
      b.stairs(1.4, 0.6, 0.8, 3, red, { at: [0, 0, 2.4] });
      b.collider(2.2, 2.2, { at: [9.6, 0, 7.6] });
    });

    // ---- the well with its two posts and pulley
    b.group({ at: [9.4, 0, -4.6] }, () => {
      b.cyl(2.0, 0.25, P.lakhauri, { segs: 14 });
      b.lathe([[1.15, 0.25], [1.15, 0.85], [0.85, 0.85], [0.85, 0.3]], P.chunam, { segs: 14 });
      b.cyl(0.85, 0.02, P.lacquerBlack, { at: [0, 0.3, 0], segs: 14, jitter: false });
      b.sym((s) => b.box(0.2, 2.1, 0.25, red, { at: [s * 1.3, 0.2, 0] }));
      b.beam([-1.5, 2.2, 0], [1.5, 2.2, 0], 0.13, 0.13, P.oakDark);
      b.loose(() => b.sphere(0.18, P.kalashGold, { at: [1.6, 0.42, 0.9], segs: 6 }));
      b.collider(2.3, 2.3, { at: [9.4, 0, -4.6] });
    });
    // a cooking place and wood pile, and the community's cow
    b.box(1.4, 0.35, 0.8, mud, { at: [9.8, 0, -11.4] });
    b.loose(() => b.log(0.28, 1.6, P.bark, { at: [11.6, 0, -13.6], segs: 6 }));
    b.box(4.6, 0.05, 3.6, P.dungFloor, { at: [9.8, 0, -12] });
    cow(b, [11.2, 0, 1.4], -2.2, { lying: true, color: 0xe6e1d6 });
    charpoy(b, [-6.3, 0, -3.2], Math.PI / 2);

    // ---- the grove
    groveTree(b, -6.2, 11.4, 8.4, false, true);
    groveTree(b, 5.6, 13.0, 7.2, true);
    groveTree(b, -6.6, -11.4, 8.0, true);
    groveTree(b, 6.4, -14.2, 7.6, false, true);
    groveTree(b, 11.4, 14.2, 7.0, false);
    groveTree(b, -11.4, 14.4, 7.4, true);
    groveTree(b, 5.4, -1.4, 7.0, true);

    // ---- the cells last, since they are what 1780 rebuilds
    const J = { jitter: false };
    b.group({ at: [-11.4, 0, 0.6], rotY: Math.PI / 2 }, () => {
      const len = 17, n = 6;
      b.box(len + 0.6, 0.35, 5.0, late ? P.lakhauri : mud, { at: [0, 0, 0.5], ...J });
      if (!late) {
        b.box(len, 2.1, 3.0, P.mudWall, { at: [0, 0.35, -0.3], ...J });
        for (const x of linspace(n, -len / 2 + 1.4, len / 2 - 1.4)) b.panel(0.75, 1.6, P.oakDark, { at: [x, 0.35, 1.2], ...J });
        b.pillars(linspace(7, -len / 2 + 0.2, len / 2 - 0.2), [2.3], 0.07, 1.6, P.oak, { at: [0, 0.35, 0], base: null, segs: 5, ...J });
        b.thatchRoof(len, 3.0, 1.75, P.thatch, { at: [0, 2.4, -0.3], form: 'kirizuma', thick: 0.28, overhang: 1.25, verge: 0.4, ridge: 'none', wall: P.mudWall, ...J });
      } else {
        b.box(len, 2.9, 3.0, P.lakhauri, { at: [0, 0.35, -0.3], ...J });
        for (const x of linspace(n, -len / 2 + 1.4, len / 2 - 1.4)) b.panel(0.75, 1.75, P.doorGreen, { at: [x, 0.35, 1.2], ...J });
        b.arcade(len, 2.9, n, tint(P.lakhauri, 0.04), { at: [0, 0.35, 2.5], t: 0.4, shape: 'four-centred', openH: 2.2, ...J });
        b.box(len + 0.3, 0.28, 5.0, P.limewashOld, { at: [0, 3.25, 0.45], ...J });
        b.box(len + 0.1, 0.4, 0.2, P.lakhauri, { at: [0, 3.53, 2.75], ...J });
      }
    });
    b.collider(17, 3.2, { at: [-11.7, 0, 0.6], rotY: Math.PI / 2 });
    if (late) b.group({ at: [5.1, 0, 6.4] }, () => {
      b.box(2.6, 0.7, 2.6, tint(P.buffSandstone, -0.05), J);
      b.chhatri(2.1, 3.3, P.buffSandstone, { at: [0, 0.7, 0], roof: 'bangla', arches: 'cusped', finialColor: P.buffSandstone, ...J });
    });
  },
};
