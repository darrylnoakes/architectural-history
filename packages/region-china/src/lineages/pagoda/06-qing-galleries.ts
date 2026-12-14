import { P, mix, type BuildingDef } from '@ah/kit';
import { BASE_H, CORE_TOP, STOREYS, TONE_BARE, Tri, block, brickCore, corner, face, halfSide, polyLathe, polyPrism, polyRailing, rectFlat } from './shared';

const S = STOREYS;
/** The gallery runs this far out from the brick wall of each storey. */
const GAP = 1.3;
const shellW = (i: number) => S[i].w + GAP * 2;
/** The top of the open gallery of storey i, where the closed tier above it begins. */
const galleryTop = (i: number) => S[i].yW - 0.9;
const ROOF_Y = CORE_TOP + 0.2;

export const qingGalleries: BuildingDef = {
  id: 'qing-galleries',
  name: 'Pagoda with Qing timber galleries',
  style: 'Late Qing (a Song brick core in new timber)',
  date: '1900',
  summary:
    'The same brick core, given new timber at last, when money was found for it: a timber shell built round the old tower, with a gallery round every storey and a sealed tier between each gallery and the next. ' +
    'So there are thirteen eaves outside for seven storeys inside. The eaves are steeper than the Song ones and swept up more sharply at the corners, in the late Qing manner of Jiangnan, and the columns and balustrades are painted red. ' +
    'The model follows the Liuhe Pagoda in Hangzhou, whose brick core of the Southern Song received its present thirteen timber eaves in 1900.',
  materials: ['brick core of the tenth century', 'China fir shell, painted', 'grey clay tiles', 'granite platform'],
  modelledOn:
    'The Liuhe (Six Harmonies) Pagoda, Hangzhou: a brick core of 1165 with an outer timber structure of thirteen eaves added in 1900. Its proportions here are those of our tower, not of Liuhe, which is broader and about 60 m high.',
  lookFor: [
    { label: 'Thirteen eaves, seven storeys', note: 'Each storey inside has an open gallery and a sealed tier outside, each with its own eave.', at: [0, galleryTop(3) + 0.5, shellW(3) / 2 + 1.4] },
    { label: 'Open gallery', note: 'A walk round the outside of the brick core on every storey, behind a red balustrade, open to the view.', at: face(8, shellW(1), 0)(1.4, S[1].y0 + 1.1, 0.2) },
    { label: 'Sharply raised corners', note: 'Late Qing carpenters in Jiangnan swept the eave corners up more steeply than the Song builders had.', at: face(8, shellW(2), 1)(halfSide(8, shellW(2)) + 1.2, S[2].yN + 0.2, 1.4) },
    { label: 'Old brick core', note: 'The tenth-century tower is still there inside, carrying the timber shell; its doors open on to the galleries.', at: face(8, S[2].w, 0)(0, S[2].y0 + 2.6, 0.1) },
  ],
  influences: ['stupa'],
  build(b) {
    const tile = P.greyTile;
    const ridge = P.greyTileLight;
    const red = b.pick([P.lacquerRed, mix(P.lacquerRed, P.templeRed, 0.5)]);
    const wall = mix(P.whitewash, P.whitewashAged, 0.3);
    const lattice = mix(P.paperWindow, P.tungOilWood, 0.25);
    const eave = { sides: 8, sag: 0.46, upturn: 1.0, sweep: 0.42, flare: 0.45, segs: 2, ridgeColor: ridge };

    // the old core, washed over where the galleries let it be seen
    // (its bracket bands and cornices are shut inside the sealed tiers, so they are left out)
    brickCore(b, { ...TONE_BARE, plaster: mix(P.whitewashAged, P.rammedEarth, 0.3) }, { cornices: false });

    for (const s of S) {
      const i = s.i;
      const W = shellW(i);
      const hs = halfSide(8, W);
      const gT = galleryTop(i);
      const top = i < S.length - 1 ? s.yN : ROOF_Y;
      // ---- the open gallery: red columns at the corners and two more on each face, a balustrade
      const cols = new Tri();
      for (let k = 0; k < 8; k++) {
        const f = face(8, W, k);
        for (const x of i < 4 ? [hs - 0.1, -hs * 0.33, hs * 0.33] : [hs - 0.1]) block(cols, f, x - 0.11, x + 0.11, s.y0, gT, -0.22, 0, false);
      }
      cols.put(b, red);
      polyRailing(b, 8, W - 0.1, s.y0, 0.95, red);
      // ---- the sealed tier: a plastered shell with red posts and a lattice window on each face
      polyPrism(b, 8, W, gT, top - gT, wall);
      const posts = new Tri();
      const wins = new Tri();
      for (let k = 0; k < 8; k++) {
        const f = face(8, W, k);
        rectFlat(posts, f, hs - 0.14, hs, gT, top, 0.03);
        rectFlat(posts, f, -hs, -hs + 0.14, gT, top, 0.03);
        // the window sits in the strip between the gallery eave and the next one up
        const wy = gT + 1.0;
        if (top - wy > 0.7) rectFlat(wins, f, -0.6, 0.6, wy, Math.min(top - 0.12, wy + 0.65), 0.03);
      }
      posts.put(b, red);
      wins.put(b, lattice);
      // ---- the eave over the gallery, and the eave over the sealed tier
      b.eaveSkirt(W, W, 1.35, 0.8, tile, { at: [0, gT, 0], ...eave });
      if (i < S.length - 1) b.eaveSkirt(W, W, 1.15, 0.8, tile, { at: [0, top - 0.85, 0], ...eave, upturn: 0.85 });
    }

    // ---- the roof, a gourd finial on a short mast
    const W6 = shellW(S.length - 1);
    b.curvedRoof(W6, W6, 3.4, tile, { at: [0, ROOF_Y, 0], form: 'pyramid', sides: 8, overhang: 1.4, sag: 0.48, upturn: 1.1, sweep: 0.42, finial: 0, ridgeColor: ridge });
    const yT = ROOF_Y + 3.4;
    b.cyl(0.6, 0.6, ridge, { at: [0, yT - 0.1, 0], rTop: 0.35, segs: 8 });
    b.cyl(0.08, 4.2, P.iron, { at: [0, yT, 0], segs: 5 });
    for (let k = 0; k < 5; k++) b.cyl(0.42 - k * 0.04, 0.09, P.iron, { at: [0, yT + 0.8 + k * 0.45, 0], segs: 8 });
    b.sphere(0.32, P.bronze, { at: [0, yT + 3.6, 0], segs: 6 });
    b.sphere(0.22, P.bronze, { at: [0, yT + 4.15, 0], segs: 6 });

    // the base of the gallery shell on the platform
    polyLathe(b, 8, [[shellW(0) + 0.3, BASE_H], [shellW(0) + 0.3, BASE_H + 0.12], [shellW(0) - 0.2, BASE_H + 0.12]], TONE_BARE.stone);
    b.collider(corner(8, shellW(0)) * 2, corner(8, shellW(0)) * 2);
  },
};
