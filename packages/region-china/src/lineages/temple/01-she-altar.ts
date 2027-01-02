import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { camphor, wall } from './shared';

/*
 * The neighbourhood earth altar of the Qin and Han village: a square mound of rammed earth under an
 * old tree, a stone for the god of the soil, a small tiled shed for the offerings, inside a low earth
 * bank. It stands in the middle of the plot, where the temple's main hall will later stand.
 */

const M = 7.2; // the mound, square
const MH = 1.1; // its height

export const sheAltar: BuildingDef = {
  id: 'she-altar',
  name: 'Earth-god altar (she)',
  style: 'Qin and Han',
  date: 'c. 200 BC',
  summary:
    'Before Buddhism reached the town, the sacred place of the neighbourhood was the she: an altar to the god of the soil, a square mound of rammed earth open to the sky with a tree growing beside it. ' +
    'Han texts tell how every village and ward had one, where the neighbours sacrificed in spring and autumn and feasted together afterwards. ' +
    'Nothing of one survives; this is pieced together from Han writings on the rites and from the earth-god shrines that went on being built in every Jiangnan village into the twentieth century.',
  materials: ['rammed earth', 'unworked stone', 'timber', 'grey clay tiles', 'thatch'],
  lookFor: [
    { label: 'The altar mound', note: 'A square platform of earth rammed hard in layers between boards (hangtu), with steps cut up its front; the god of the soil was worshipped in the open air.', at: [M / 2 + 0.1, MH * 0.6, M / 2 + 0.1] },
    { label: 'The sacred tree', note: 'An old tree, the god\'s own, grew at every she; the texts say each was planted with the tree that best suited its soil.', at: [-2.6, 6.4, -2.2] },
    { label: 'The earth-god stone', note: 'A rough upright stone stood on the altar as the god\'s seat (the she "master").', at: [0.6, MH + 1.0, -0.6] },
    { label: 'Offering shed', note: 'A small shed with a straight, unswept tiled roof, as the Han tomb models show, sheltering the offering table and the vessels.', at: [6.8, 2.6, -5.0] },
    { label: 'Earth bank', note: 'A low bank of rammed earth marks off the sacred ground from the fields and houses round it.', at: [0, 1.1, 11.3] },
  ],
  build(b) {
    const earth = P.rammedEarth;
    const bare = mix(P.earth, P.grassDry, 0.35);

    // the trodden ground of the precinct, a thin pad so it reads against the grass
    b.box(22, 0.04, 22, bare, { at: [0, 0, 0] });
    // the low earth bank round it, open on the front for a path
    const R = 11;
    const bank = (x0: number, z0: number, x1: number, z1: number) => wall(b, x0, z0, x1, z1, 0.9, earth, { t: 0.9, coping: null });
    bank(-R, -R, R, -R);
    bank(-R, -R, -R, R);
    bank(R, -R, R, R);
    bank(-R, R, -2, R);
    bank(2, R, R, R);
    // gate posts
    b.sym((s) => b.box(0.3, 1.8, 0.3, P.oakDark, { at: [s * 2.1, 0, R] }));
    // a path to the mound
    b.box(2.2, 0.06, 6.8, tint(bare, 0.06), { at: [0, 0, R - 3.4] });

    // the mound: two layers of rammed earth, the upper set back, steps up the front
    b.terrace(M, M, MH * 0.55, earth, { stairs: [{ side: '+z', w: 1.6 }], top: tint(earth, 0.05) });
    b.terrace(M - 1.6, M - 1.6, MH * 0.45, tint(earth, 0.03), { at: [0, MH * 0.55, 0], stairs: [{ side: '+z', w: 1.4 }], top: tint(earth, 0.08) });
    // the earth-god stone and an offering slab before it
    b.lasting(() => { b.extrude([[-0.45, 0], [0.5, 0], [0.42, 1.2], [0.15, 1.75], [-0.25, 1.6], [-0.48, 0.9]], 0.45, P.taihuStone, { at: [0.2, MH, -0.6], rotY: 0.2 }); });
    b.box(1.4, 0.4, 0.7, P.jinshanGranite, { at: [0.2, MH, 0.8] });
    b.loose(() => { b.box(0.5, 0.12, 0.3, P.terracotta, { at: [-0.1, MH + 0.4, 0.8] }); });

    b.collider(M, M);
    b.collider(2.8, 3.6, { at: [6.8, 0, -5.0] });
    b.collider(2.8, 2.2, { at: [-7.2, 0, 6.4] });
    b.collider(1.2, 1.2, { at: [-2.6, 0, -2.6] });
    // the sacred tree, behind and to one side of the mound
    camphor(b, [-2.6, 0, -2.6], 11);

    // the offering shed: one bay, earth walls, a straight tiled gable roof on short eaves
    b.group({ at: [6.8, 0, -5.0], rotY: -Math.PI / 2 }, () => {
      b.box(3.6, 0.3, 2.8, P.jinshanGranite);
      b.box(3.2, 1.9, 2.4, P.mudPlaster, { at: [0, 0.3, -0.1] });
      b.box(1.4, 1.7, 0.1, P.windowDark, { at: [0, 0.3, 1.11], glow: false });
      b.sym((s) => b.box(0.18, 1.9, 0.18, P.oakDark, { at: [s * 1.45, 0.3, 1.2] }));
      b.curvedRoof(3.2, 2.6, 1.0, P.greyTile, { at: [0, 2.2, 0], ridge: 'x', form: 'xuanshan', overhang: 0.55, verge: 0.35, sag: 0, upturn: 0, segs: 2, ridgeEnds: 'none', ridgeColor: P.greyTileLight, wall: P.mudPlaster });
    });
    // a thatched store for the feast and a few young trees of the grove
    b.group({ at: [-7.2, 0, 6.4] }, () => {
      b.box(2.8, 1.6, 2.2, P.mudPlaster);
      b.gable(2.8, 2.2, 1.4, P.thatch, { at: [0, 1.6, 0], overhang: 0.35, thick: 0.3, wall: P.mudPlaster });
    });
    camphor(b, [8.4, 0, 8.2], 4.6, P.leaf);
    camphor(b, [-8, 0, -8], 7.5);
    b.tree(5, { at: [8.2, 0, -8.6], kind: 'round' });
  },
};
