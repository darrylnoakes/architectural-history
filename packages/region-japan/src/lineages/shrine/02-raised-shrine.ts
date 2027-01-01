import { P, mix, type BuildingDef } from '@ah/kit';
import { Bag, Q, fence, gravel, holyGround } from './shared';

const HX = 6.6, HZ = -11.6; // the hall
const EX = -6.0; // the empty plot of its predecessor
const FLOOR = 1.8;

export const raisedShrine: BuildingDef = {
  id: 'raised-shrine',
  name: 'Raised shrine hall',
  style: 'Asuka, the granary form',
  date: 'c. 690',
  summary:
    'The god has been given a house, and it is a granary: a small hall of plain boards on posts set straight in the ground, its floor as high as a man, its gabled thatch held down by billets and crossed timbers. ' +
    'Rice was the greatest treasure a village had, and the store that kept it dry is thought to have been the model for the holiest building. ' +
    'Permanent halls for gods seem to have become usual only in the later seventh century, when the state was ordering its gods as well as its land, and many places had none until long after. ' +
    'Posts set in earth rot, so the hall was rebuilt new on the plot beside it and the old one taken down. At Ise this has been done, by tradition since 690, about every twenty years, with a break of more than a century in the wars before 1585.',
  materials: ['cypress, unpainted', 'miscanthus thatch', 'posts set in the earth', 'white pebbles'],
  modelledOn:
    'The manner of the shrines of Ise (shinmei-zukuri), much smaller and plainer: the present buildings there date from 2013 and carry finer work than a district shrine would have had. No shrine hall of the seventh century survives, and none is known in Omi.',
  lookFor: [
    { label: 'Raised floor', note: 'The floor stands about 1.8 m up on round posts, as in a rice store, and is reached by a stair cut from a single plank.', at: [HX + 1.8, 1.7, HZ + 2.0] },
    { label: 'Crossed finials (chigi)', note: 'The end timbers of the roof run on past the ridge and cross. Once a way to hold the thatch, they became the sign of a shrine.', at: [HX + 3.1, 6.7, HZ] },
    { label: 'Ridge billets (katsuogi)', note: 'Short round logs laid across the ridge as weights. Later ages counted them as a mark of rank.', at: [HX, 5.9, HZ + 0.4] },
    { label: 'Free-standing ridge post', note: 'A single post under each gable, outside the wall, goes from the ground to the ridge and helps to carry it.', at: [HX + 3.25, 2.6, HZ + 0.2] },
    { label: 'Empty plot', note: 'Ground of the same size, spread with pebbles, where the last hall stood and the next will stand. A tiny hut covers the place of the centre post.', at: [EX, 1.2, HZ] },
  ],
  influences: ['wet-rice'],
  build(b) {
    holyGround(b);
    const wood = b.pick([P.hinoki, mix(P.hinoki, P.hinokiAged, 0.3)]);
    const old = mix(P.hinoki, P.hinokiAged, 0.6);

    // ---- pebbled ground: the path, the two plots
    gravel(b, 0, 13.4, 2.6, 32.8, P.gravel);
    gravel(b, HX / 2, -2.2, HX + 2.6, 2.6, P.gravel, 0.045);
    gravel(b, HX, -3.7, 2.6, 3.4, P.gravel, 0.05);
    gravel(b, HX, HZ, 12.4, 12.4, P.gravel, 0.05);
    gravel(b, HX, HZ, 8.8, 8.8, P.rakedGravel, 0.09);
    gravel(b, EX, HZ, 8.8, 8.8, P.rakedGravel, 0.06);

    // ---- the hall: 5 by 3.5 m, entered in the middle of a long side
    const W = 5, D = 3.5, wallH = 2.0;
    b.group({ at: [HX, 0, HZ] }, () => {
      const xs = [-W / 2, -0.85, 0.85, W / 2], zs = [-D / 2, D / 2];
      b.raisedFloor(W + 0.3, D + 0.3, FLOOR, wood, { r: 0.17, xs, zs: [-D / 2, 0, D / 2], postsTo: FLOOR + wallH, ladder: { side: '+z', kind: 'ladder', w: 0.7 } });
      // a narrow gallery all round, with a low rail
      b.veranda(W + 0.3, D + 0.3, 0.7, wood, { only: ['+z', '-z', '+x', '-x'], h: FLOOR - 0.08, rail: wood, railH: 0.5, stones: null, spacing: 2.1, steps: [] });
      // walls of thick boards laid level, dropped between the posts
      const T = new Bag();
      for (let i = 0; i < 5; i++) {
        const y = FLOOR + (i * wallH) / 5;
        const t = i % 2 ? 0.1 : 0.15;
        T.box(0, y, zs[0], W, wallH / 5, t);
        for (const s of [1, -1]) {
          T.box((s * W) / 2, y, 0, t, wallH / 5, D);
          T.box(s * 1.67, y, zs[1], 1.65, wallH / 5, t);
        }
      }
      T.put(b, mix(wood, P.hinoki, 0.4));
      b.box(1.6, 1.75, 0.09, old, { at: [0, FLOOR, D / 2 - 0.02] });
      b.box(0.05, 1.75, 0.13, P.hinokiAged, { at: [0, FLOOR, D / 2 - 0.02] });
      b.box(1.9, 0.2, 0.2, wood, { at: [0, FLOOR + 1.75, D / 2] });
      for (const z of zs) b.box(W + 1.3, 0.24, 0.24, wood, { at: [0, FLOOR + wallH, z] });
      b.sym((s) => b.box(0.2, 0.22, D + 0.5, wood, { at: [(s * W) / 2, FLOOR + wallH - 0.02, 0] }));
      const roofY = FLOOR + wallH + 0.2;
      const rise = 2.15;
      // the ridge posts stand free of the walls
      b.sym((s) => b.cyl(0.2, roofY + rise + 0.05, wood, { at: [s * (W / 2 + 0.55), 0, 0], rTop: 0.17, segs: 8 }));
      b.thatchRoof(W, D, rise, P.kayaThatch, { at: [0, roofY, 0], form: 'kirizuma', overhang: 0.85, verge: 0.95, thick: 0.4, sag: 0, ridge: 'chigi', ridgeColor: wood, billets: 6, wall: wood });
    });
    b.collider(W + 1.6, D + 1.6, { at: [HX, 0, HZ] }); // colliders do not follow a group

    // ---- two board fences round it, one inside the other, open in front
    const ring = (r: number, h: number, g: number, gap: number) =>
      fence(b, [[[HX - g, HZ + r], [HX - r, HZ + r], [HX - r, HZ - r], [HX + r, HZ - r], [HX + r, HZ + r], [HX + g, HZ + r]]], h, old, { gap, pale: gap ? 0.13 : 0, post: 2.2 });
    ring(4.7, 1.55, 0.9, 0);
    ring(6.1, 1.3, 1.0, 0.2);
    // plain gate posts with a lintel in each opening
    for (const [r, h] of [[4.7, 2.4], [6.1, 2.4]]) {
      b.sym((s) => b.cyl(0.1, h, wood, { at: [HX + s * 1.0, 0, HZ + r], segs: 6 }));
      b.log(0.09, 2.6, wood, { at: [HX, h - 0.05, HZ + r], segs: 6 });
    }

    // ---- the plot of the last hall: the holes of its posts, and the hut over the centre one
    const holes = new Bag();
    for (const x of [-2.5, -0.85, 0.85, 2.5]) for (const z of [-1.75, 0, 1.75]) if (x !== 0.85 || z) holes.box(EX + x, 0.05, HZ + z, 0.42, 0.02, 0.42);
    holes.put(b, P.soil);
    b.box(0.8, 0.8, 0.8, old, { at: [EX, 0, HZ] });
    b.gable(0.8, 0.8, 0.45, old, { at: [EX, 0.8, HZ], overhang: 0.2, thick: 0.08 });
    // a stack of timber saved from the old hall
    b.loose(() => { for (let i = 0; i < 5; i++) b.log(0.16, 3.6, P.hinokiAged, { at: [EX - 0.4 + (i % 3) * 0.05, i < 3 ? 0.05 : 0.33, HZ + 6 + (i % 3) * 0.34 + (i > 2 ? 0.17 : 0)], segs: 6, ...Q }); });

    // ---- the torii: three straight logs and a tie
    b.torii(3.6, 4.4, wood, { at: [0, 0, 22], style: 'shinmei', r: 0.19 });
    // a stream-side washing place: a hollowed stone by the path
    b.box(1.1, 0.45, 0.75, P.ishigaki, { at: [3.2, 0, 15.5], rotY: 0.2 });
    b.box(0.8, 0.02, 0.45, P.water, { at: [3.2, 0.45, 15.5], rotY: 0.2, mat: 'glass' });
  },
};
