import { P, mix, type BuildingDef, type Builder } from '@ah/kit';
import { BASE_H, CORE_TOP, FUJIE_W, STOREYS, TONE_961, brickCore, corner, face, fujieBases, polyLathe, polyPrism, polyRailing } from './shared';

const S = STOREYS;
const COL_TOP = BASE_H + 0.25 + 3.35;

/** The deep timber eave of storey i, its root on the core just above the brick cornice. */
export function storeyEave(b: Builder, i: number, tile: number, ridge: number): void {
  const s = S[i];
  b.eaveSkirt(s.w, s.w, 2.1 - 0.06 * i, 1.1, tile, { at: [0, s.yR - 1.1, 0], sides: 8, sag: 0.32, upturn: 0.75, sweep: 0.6, segs: 3, ridgeColor: ridge });
}

/** The iron spire on the roof: a lotus base, rings, a canopy and a gourd. */
export function ironSpire(b: Builder, y: number, iron: number): void {
  b.cyl(0.75, 0.5, iron, { at: [0, y, 0], rTop: 0.45, segs: 8 });
  b.cyl(0.1, 8.2, iron, { at: [0, y, 0], segs: 6 });
  for (let k = 0; k < 7; k++) b.cyl(0.56 - k * 0.04, 0.1, iron, { at: [0, y + 1.0 + k * 0.62, 0], segs: 8 });
  b.cone(0.75, 0.5, iron, { at: [0, y + 5.5, 0], segs: 8 });
  b.sphere(0.3, iron, { at: [0, y + 6.6, 0], segs: 6 });
  b.sphere(0.2, iron, { at: [0, y + 7.25, 0], segs: 6 });
}

export const brickTimberPagoda: BuildingDef = {
  id: 'brick-timber-pagoda',
  name: 'Brick-and-timber pagoda',
  style: 'Wuyue and Northern Song',
  date: '961',
  summary:
    'The pagoda of Jiangnan from the tenth century on: an octagonal tower of seven storeys, about 45 m to the tip of its spire, whose structure is brick, with a stair climbing inside the thick walls. ' +
    'On every face the builders drew in brick the columns, lintels and bracket sets of a timber tower, and on those they hung real timber eaves and railed balconies, with a veranda round the ground storey, so that from a distance it looks like a wooden pagoda but cannot burn down like one. ' +
    'The eight-sided plan, rare before the tenth century, replaced the square of the Tang pagoda and became the rule. The timber needed renewing every century or two, and this is the tower as it looked new.',
  materials: ['brick, plastered and painted', 'China fir eaves and balconies', 'grey clay tiles', 'granite platform', 'iron spire'],
  modelledOn:
    'Generic, after two Suzhou pagodas: the Yunyan Pagoda on Tiger Hill (begun 959, finished 961 under the Wuyue kingdom; seven storeys and 47 m, now leaning and long without its timber) for the octagonal brick body with its columns and bracket sets drawn in brick; and the Ruiguang Pagoda (1004 to 1030) for the timber eaves, the balconies and the veranda round the ground storey, which were restored in the late twentieth century. ' +
    'Leifeng Pagoda in Hangzhou (975) was a tower of the same kind.',
  lookFor: [
    { label: 'Octagonal brick core', note: 'The tower that carries the load is brick, eight-sided, with a stair inside; the timber round it carries only itself.', at: face(8, S[1].w, 0)(1.1, S[1].y0 + 2.2, 0.15) },
    { label: 'Timber eaves (yaoyan)', note: 'A tiled timber eave round every storey, its rafters set into the brick and its corners swept up in the southern manner.', at: [0, S[2].yR - 1.0, S[2].w / 2 + 1.9] },
    { label: 'Balcony (pingzuo)', note: 'A walkway on brackets round each upper storey, reached through the doors from the stair, with a red railing.', at: [-2.2, S[3].y0 + 0.7, S[2].w / 2 + 0.95] },
    { label: 'Veranda (fujie)', note: 'A ring of columns and a lower eave round the ground storey, sheltering the people who walked round the tower.', at: [0, 3.6, FUJIE_W / 2 + 0.35] },
    { label: 'Iron spire', note: 'A mast of iron rings, a canopy and a gourd, standing for the parasols on top of the Indian stupa.', at: [0.5, CORE_TOP + 7.2, 0] },
  ],
  influences: ['stupa'],
  build(b) {
    const tile = P.greyTile;
    const ridge = P.greyTileLight;
    const red = b.pick([P.lacquerRed, mix(P.lacquerRed, P.templeRed, 0.5)]);
    const deck = P.tungOilWood;

    brickCore(b, TONE_961);
    fujieBases(b, TONE_961.stone);

    // ---- the veranda round the ground storey: columns on the stone drums, a beam, a lower eave
    const R = corner(8, FUJIE_W);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
      b.cyl(0.19, COL_TOP - BASE_H - 0.25, red, { at: [Math.sin(a) * R, BASE_H + 0.25, Math.cos(a) * R], segs: 6 });
    }
    polyLathe(b, 8, [[FUJIE_W + 0.3, COL_TOP - 0.35], [FUJIE_W + 0.3, COL_TOP + 0.25]], red);
    b.eaveSkirt(S[0].w, S[0].w, 3.5, 1.6, tile, { at: [0, COL_TOP - 0.3, 0], sides: 8, sag: 0.3, upturn: 0.85, sweep: 0.6, segs: 3, ridgeColor: ridge });

    // ---- a timber eave round each storey, and a balcony on brackets above it
    for (let i = 0; i < S.length - 1; i++) {
      storeyEave(b, i, tile, ridge);
      const below = S[i];
      const y = S[i + 1].y0;
      const bw = below.w + 1.8;
      polyLathe(b, 8, [[below.w, y - 0.55], [bw, y - 0.16]], red);
      polyPrism(b, 8, bw, y - 0.16, 0.16, deck);
      polyRailing(b, 8, bw - 0.1, y, 1.0, red);
    }

    // ---- the roof of the top storey, and the spire
    const top = S[S.length - 1];
    b.curvedRoof(top.w, top.w, 3.4, tile, { at: [0, CORE_TOP + 0.15, 0], form: 'pyramid', sides: 8, overhang: 1.9, sag: 0.38, upturn: 0.8, sweep: 0.6, finial: 0, ridgeColor: ridge });
    ironSpire(b, CORE_TOP + 3.45, P.iron);

    b.collider(FUJIE_W + 1, FUJIE_W + 1);
  },
};
