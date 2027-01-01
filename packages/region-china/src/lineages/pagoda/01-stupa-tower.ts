import { P, bays, bracketBandHeight, mix, type BuildingDef } from '@ah/kit';
import { Tri, face, polyPrism, polyRailing, rectFlat } from './shared';

const PLAT = 1.0;
const W = [7.2, 6.2, 5.2];
const H = [4.0, 3.3, 3.0];
const BR = { tiers: 1, size: 0.34, perBay: 0, beam: true };
const BH = bracketBandHeight(BR);

/** Floor and wall top of each storey. */
const LEVELS = (() => {
  const out: { y0: number; yW: number; yR: number }[] = [];
  let y0 = PLAT;
  for (let i = 0; i < W.length; i++) {
    const yW = y0 + H[i];
    const yR = yW + BH + 0.15;
    out.push({ y0, yW, yR });
    y0 = yR;
  }
  return out;
})();
const TOP = LEVELS[2].yR;

export const stupaTower: BuildingDef = {
  id: 'stupa-tower',
  name: 'Stupa tower',
  style: 'Han and Three Kingdoms',
  date: 'c. 250',
  summary:
    'The first Chinese pagodas were Chinese towers with an Indian crown. Buddhism brought the stupa, a relic mound under a mast of parasols; Chinese builders set its mast on the storeyed timber watchtower they already knew from the Han, with images on the ground floor and a straight tiled eave round each storey. ' +
    'The earliest one described, in the temple Ze Rong built at Xuzhou in the 190s, had storeyed halls below and a mast of piled gilded discs above (nine, in one account). ' +
    'No such tower survives; it is built here from that description and from the pottery models of towers found in Han tombs. The story that Sun Quan built a pagoda at Suzhou\'s Ruiguang Temple in 247 is a later legend.',
  materials: ['timber frame, painted red', 'earth-and-lime plastered walls', 'grey clay tiles', 'rammed-earth platform faced with brick', 'gilded bronze'],
  modelledOn:
    'No building survives. The accounts of Ze Rong\'s temple at Xuzhou in the Sanguozhi (Records of the Three Kingdoms) and the Hou Hanshu (which gives the nine discs), and Han pottery tower models from tombs, most of them from the Central Plain, not Jiangnan.',
  lookFor: [
    { label: 'Mast of discs', note: 'The crown of the Indian stupa, its parasols turned into a stack of gilded bronze discs on a mast.', at: [0.7, TOP + 2.6 + 3.0, 0] },
    { label: 'Straight eaves', note: 'Each storey has its own tiled eave, straight as on Han tomb models: curved roofs had not yet arrived.', at: [0, LEVELS[0].yR - 0.85, W[0] / 2 + 1.5] },
    { label: 'Bracket arms', note: 'Simple brackets on the column heads carry the eaves out, as on the towers of Han tomb models.', at: [0, LEVELS[1].yW + 0.25, W[1] / 2 + 0.4] },
    { label: 'Image hall', note: 'The ground floor holds the gilded image; the faithful walked round the tower to venerate it.', at: [0, PLAT + 1.6, W[0] / 2 + 0.3] },
  ],
  influences: ['stupa'],
  build(b) {
    const red = b.pick([P.lacquerRed, mix(P.lacquerRed, P.tungOilWood, 0.3)]);
    const plaster = b.pick([P.whitewash, P.whitewashAged]);
    const tile = P.greyTile;
    const earth = mix(P.rammedEarth, P.greyBrick, 0.35);

    // ---- the platform of rammed earth faced with brick, steps up the front
    b.terrace(13, 13, PLAT, earth, { stairs: [{ side: '+z', w: 3 }], top: mix(P.greyBrick, P.rammedEarth, 0.2) });

    for (let i = 0; i < W.length; i++) {
      const w = W[i];
      const { y0, yW, yR } = LEVELS[i];
      const xs = bays([w * 0.3, w * 0.4, w * 0.3]);
      // ---- the walls: open in the middle of the front on the ground floor, to show the image
      if (i === 0) {
        const t = 0.3;
        b.box(w, H[i], t, plaster, { at: [0, y0, -w / 2 + t / 2] });
        b.sym((sd) => b.box(t, H[i], w - t * 2, plaster, { at: [sd * (w / 2 - t / 2), y0, 0] }));
        b.sym((sd) => b.box(w * 0.3, H[i], t, plaster, { at: [sd * (w / 2 - w * 0.15), y0, w / 2 - t / 2] }));
        b.box(w * 0.4, 0.6, t, plaster, { at: [0, yW - 0.6, w / 2 - t / 2] });
        // the image on its altar, in the dark of the hall
        b.box(w - 0.6, H[i] - 0.6, 0.05, mix(P.lacquerBlack, P.lacquerBrown, 0.3), { at: [0, y0, -w / 2 + 0.33] });
        b.loose(() => {
          b.box(2.2, 0.9, 1.4, red, { at: [0, y0, -1.6] });
          b.cyl(0.62, 1.1, P.gold, { at: [0, y0 + 0.9, -1.6], rTop: 0.32, segs: 7 });
          b.sphere(0.3, P.gold, { at: [0, y0 + 2.25, -1.6], segs: 7 });
          b.cyl(0.8, 0.04, P.gold, { at: [0, y0 + 2.0, -1.85], segs: 8, rot: [Math.PI / 2, 0, 0] });
        });
      } else {
        polyPrism(b, 4, w, y0, H[i], plaster);
        // a railed balcony round the upper storeys, on the eave below
        polyPrism(b, 4, w + 1.6, y0 - 0.12, 0.12, P.tungOilWood);
        polyRailing(b, 4, w + 1.5, y0, 0.9, red, 2);
      }
      // ---- red columns at the bays, a beam on top, bracket arms on the column heads
      const cols = new Tri();
      const win = new Tri();
      for (let k = 0; k < 4; k++) {
        const f = face(4, w, k);
        for (const x of xs) {
          cols.quad(f(x - 0.14, y0, 0.06), f(x + 0.14, y0, 0.06), f(x + 0.14, yW, 0.06), f(x - 0.14, yW, 0.06));
        }
        // straight-barred windows in the side bays of the upper storeys, a door in the middle
        if (i > 0) {
          for (const x of [xs[0] + w * 0.15, xs[3] - w * 0.15]) {
            for (const bx of [-0.3, -0.1, 0.1, 0.3]) win.quad(f(x + bx - 0.04, y0 + 1.1, 0.05), f(x + bx + 0.04, y0 + 1.1, 0.05), f(x + bx + 0.04, y0 + 2.2, 0.05), f(x + bx - 0.04, y0 + 2.2, 0.05));
          }
          rectFlat(win, f, -0.55, 0.55, y0, y0 + 2.1, 0.05);
        }
      }
      cols.put(b, red);
      win.put(b, red);
      b.box(w + 0.2, 0.3, w + 0.2, red, { at: [0, yW - 0.3, 0] });
      b.bracketBand(w, w, red, { at: [0, yW, 0], ...BR, xs, zs: xs });
      // ---- the straight tiled eave of the storey
      if (i < W.length - 1) b.eaveSkirt(w, w, 1.6, 0.85, tile, { at: [0, yR - 0.85, 0], sag: 0, upturn: 0, segs: 2, ridgeColor: P.greyTileLight });
    }

    // ---- the top: a straight pyramid roof carrying the mast of nine gilded discs
    b.curvedRoof(W[2], W[2], 2.6, tile, { at: [0, TOP + 0.1, 0], form: 'pyramid', overhang: 1.6, sag: 0, upturn: 0, finial: 0, ridgeColor: P.greyTileLight, segs: 3 });
    const yM = TOP + 2.65;
    b.box(1.2, 0.6, 1.2, P.greyTileLight, { at: [0, yM - 0.2, 0] });
    b.cyl(0.1, 6.4, P.bronze, { at: [0, yM, 0], segs: 6 });
    for (let k = 0; k < 9; k++) b.cyl(0.85 - k * 0.04, 0.09, P.gold, { at: [0, yM + 0.9 + k * 0.52, 0], segs: 8 });
    b.sphere(0.28, P.gold, { at: [0, yM + 6.5, 0], segs: 6 });

    // ---- a bronze incense burner on the path
    b.cyl(0.5, 0.7, P.bronze, { at: [0, 0.35, 10.2], rTop: 0.62, segs: 8 });
    b.sym((sd) => b.cyl(0.06, 0.45, P.bronze, { at: [sd * 0.35, 0, 10.2], segs: 4 }));
    b.collider(13, 13);
  },
};
