import { P, tint, type Builder, type BuildingDef } from '@ah/kit';
import { PLAN, broadTree, plainHall, wallX, wallZ, well } from './shared';

const AX = 4.0; // the axis of the gate, court and hall
const WALL_H = 4.2;

/** Rammed-earth walls with a little tiled coping, as on the tomb models. */
function earthWallX(b: Builder, x0: number, x1: number, z: number): void {
  wallX(b, x0, x1, z, WALL_H, { t: 0.7, color: P.rammedEarth });
}
function earthWallZ(b: Builder, z0: number, z1: number, x: number): void {
  wallZ(b, z0, z1, x, WALL_H, { t: 0.7, color: P.rammedEarth });
}

/**
 * The watchtower of the tomb models: three storeys, each set in a little from the one below, with
 * pent roofs on bracket arms, a balcony round the top storey carried on more arms, and a roof over all.
 */
function watchtower(b: Builder, x: number, z: number): void {
  const timber = P.tungOilWood;
  const wall = P.whitewash;
  b.box(5.4, 0.5, 5.4, P.rammedEarth, { at: [x, 0, z] });
  // ground storey, with its door on the court side
  b.box(4.6, 4.3, 4.6, wall, { at: [x, 0.5, z] });
  b.panel(1.2, 2.1, timber, { at: [x + 2.3, 0.5, z], facing: '+x', depth: 0.06 });
  b.bracketBand(4.6, 4.6, timber, { at: [x, 4.0, z], tiers: 1, size: 0.3, spacing: 2.3, height: 0.5 });
  b.eaveSkirt(4.6, 4.6, 1.2, 0.7, P.greyTile, { at: [x, 4.6, z], sag: 0, upturn: 0 });
  // middle storey, with barred windows
  b.box(4.0, 3.4, 4.0, wall, { at: [x, 4.6, z] });
  for (const f of ['+x', '-x', '+z', '-z'] as const) {
    const o = f === '+x' ? [2.0, 0] : f === '-x' ? [-2.0, 0] : f === '+z' ? [0, 2.0] : [0, -2.0];
    b.window(1.0, 0.8, { at: [x + o[0], 6.0, z + o[1]], facing: f, frame: timber, glass: P.windowDark, bars: [4, 1], border: 0.08 });
  }
  // the balcony floor on bracket arms, its railing, and the look-out storey
  b.bracketBand(4.0, 4.0, timber, { at: [x, 7.5, z], tiers: 2, size: 0.3, spacing: 2.0, height: 0.6 });
  b.box(5.6, 0.18, 5.6, timber, { at: [x, 8.1, z] });
  for (const sd of [-1, 1]) {
    b.box(5.6, 0.85, 0.08, timber, { at: [x, 8.28, z + sd * 2.76] });
    b.box(0.08, 0.85, 5.6, timber, { at: [x + sd * 2.76, 8.28, z] });
  }
  b.box(3.4, 2.9, 3.4, wall, { at: [x, 8.28, z] });
  b.sym((s) => b.window(1.4, 1.1, { at: [x + s * 1.7, 9.4, z], facing: s > 0 ? '+x' : '-x', frame: timber, glass: P.windowDark, bars: [5, 1], border: 0.08 }));
  b.window(1.4, 1.1, { at: [x, 9.4, z + 1.7], facing: '+z', frame: timber, glass: P.windowDark, bars: [5, 1], border: 0.08 });
  b.bracketBand(3.4, 3.4, timber, { at: [x, 10.85, z], tiers: 1, size: 0.28, spacing: 1.7, height: 0.4 });
  b.curvedRoof(3.4, 3.4, 1.8, P.greyTile, { at: [x, 11.2, z], form: 'pyramid', sides: 4, overhang: 1.3, sag: 0, upturn: 0, finial: 0, segs: 1 });
  b.collider(5.4, 5.4, { at: [x, 0, z] });
}

/** A granary raised on posts above the damp, as on the models from the south. */
function granary(b: Builder, x: number, z: number): void {
  const timber = P.tungOilWood;
  for (const px of [-1.5, 1.5]) for (const pz of [-1.2, 1.2]) b.box(0.22, 1.4, 0.22, timber, { at: [x + px, 0, z + pz] });
  b.box(3.6, 0.16, 3.0, timber, { at: [x, 1.4, z] });
  b.box(3.2, 2.2, 2.6, P.mudPlaster, { at: [x, 1.56, z] });
  b.panel(0.8, 1.2, timber, { at: [x, 1.8, z + 1.3], facing: '+z', depth: 0.05 });
  b.beam([x, 0, z + 2.6], [x, 1.4, z + 1.5], 0.4, 0.08, timber);
  b.curvedRoof(3.2, 2.6, 1.3, P.greyTile, { at: [x, 3.76, z], form: 'xuanshan', overhang: 0.6, sag: 0, upturn: 0, ridgeEnds: 'none', segs: 1 });
  b.collider(3.6, 3.0, { at: [x, 0, z] });
}

export const hanManor: BuildingDef = {
  id: 'han-manor',
  name: 'Han walled manor',
  style: 'Eastern Han',
  date: 'c. 100',
  summary:
    'A landowner’s manor of the Han, known almost entirely from the pottery models buried in tombs, most of them from the Central Plain and from Guangdong. A rammed-earth wall closes the household in; a tiled gate leads to a court with the main hall at the back and side ranges, and a watchtower of three storeys stands in the corner, its roofs and balcony carried on bracket arms. ' +
    'The roofs are straight: the curved eave is centuries away. Behind are the granary, the kitchen, the pigsty, the well and the fields.',
  materials: ['rammed earth', 'timber frame', 'lime plaster', 'grey clay tiles'],
  modelledOn:
    'Glazed and painted pottery models of manors, courtyard houses and watchtowers from Eastern Han tombs, mostly in Henan and around Guangzhou. No Han manor survives above ground, so the plan and proportions are a reading of the models',
  influences: ['rammed-earth', 'ganlan'],
  lookFor: [
    { label: 'Watchtower', note: 'Three storeys of look-out over the wall under straight four-sloped roofs, the proudest thing in the tomb models; the household could see trouble coming across the fields.', at: [-16.8, 11.5, 18.6] },
    { label: 'Bracket arms', note: 'Timber arms stacked out from the walls carry the eaves and the balcony: the bracket set in its early, simple form.', at: [-14.2, 8.0, 18.6] },
    { label: 'Straight roofs', note: 'Tiled roofs with straight slopes and no lift at the corners. The curve comes later.', at: [AX, 7.2, -3.0] },
    { label: 'Granary on stilts', note: 'Raised on posts against damp and rats, as in the models from the south.', at: [13.0, 3.2, -16.0] },
  ],
  build(b) {
    const { X0, X1, Z0, Z1 } = PLAN;
    const timber = P.tungOilWood;
    // ---- the outer wall, the gate-house in it, and the corner tower
    earthWallX(b, X0, AX - 3.2, Z1);
    earthWallX(b, AX + 3.2, X1, Z1);
    earthWallX(b, X0, X1, Z0);
    earthWallZ(b, Z0, Z1, X0);
    earthWallZ(b, Z0, Z1, X1);
    b.collider(X1 - X0, 0.8, { at: [0, 0, Z1] });
    b.collider(X1 - X0, 0.8, { at: [0, 0, Z0] });
    b.collider(0.8, Z1 - Z0, { at: [X0, 0, 0] });
    b.collider(0.8, Z1 - Z0, { at: [X1, 0, 0] });
    plainHall(b, { at: [AX, Z1 - 1.5], w: 6.4, d: 3.0, h: 4.0, base: 0.2, posts: 2, rise: 1.6, overhang: 0.8, wall: P.rammedEarth, door: true });
    watchtower(b, -16.8, 18.6);

    // ---- the inner court: a middle gate, the main hall at the back, a range down each side
    earthWallX(b, -8.4, AX - 1.2, 11.0);
    earthWallX(b, AX + 1.2, 16.4, 11.0);
    b.box(2.6, 0.5, 0.9, P.greyTile, { at: [AX, 3.3, 11.0] });
    b.panel(1.4, 2.4, timber, { at: [AX, 0, 11.38], facing: '+z', depth: 0.06 });
    plainHall(b, { at: [AX, -2.4], w: 14.0, d: 6.4, h: 4.0, base: 0.8, veranda: 1.8, posts: 6, rise: 3.0, overhang: 1.1, windows: 2 });
    plainHall(b, { at: [-5.6, 4.6], rotY: Math.PI / 2, w: 9.0, d: 4.0, h: 3.2, base: 0.4, veranda: 1.2, posts: 4, rise: 2.0, windows: 1 });
    plainHall(b, { at: [13.6, 4.6], rotY: -Math.PI / 2, w: 9.0, d: 4.0, h: 3.2, base: 0.4, veranda: 1.2, posts: 4, rise: 2.0, windows: 1 });
    earthWallZ(b, -1.0, 11.0, -8.4);
    earthWallZ(b, -1.0, 11.0, 16.4);
    b.box(8.0, 0.04, 8.6, P.rammedEarth, { at: [AX, 0, 5.2] });

    // ---- the back yard: kitchen, granary, pigsty with its latrine, well, and a tree
    plainHall(b, { at: [AX - 1.0, -16.0], w: 8.0, d: 4.2, h: 3.0, base: 0.2, rise: 1.8, posts: 3, windows: 1 });
    b.chimney(0.6, 1.4, 0.6, P.rammedEarth, { at: [AX + 1.6, 4.5, -16.8] });
    granary(b, 13.0, -16.0);
    b.box(5.0, 1.1, 0.3, P.rammedEarth, { at: [-7.0, 0, -19.6] });
    b.box(0.3, 1.1, 3.6, P.rammedEarth, { at: [-9.35, 0, -21.4] });
    b.box(0.3, 1.1, 3.6, P.rammedEarth, { at: [-4.65, 0, -21.4] });
    b.box(2.2, 2.2, 2.0, P.whitewash, { at: [-5.8, 0, -22.6] });
    b.curvedRoof(2.2, 2.0, 0.9, P.greyTile, { at: [-5.8, 2.2, -22.6], form: 'xuanshan', overhang: 0.4, sag: 0, upturn: 0, ridgeEnds: 'none', segs: 1 });
    b.loose(() => { b.blob(0.45, 0xd9b8a8, { at: [-7.8, 0.35, -21.0], stretch: [1.5, 0.8, 0.9], detail: 0 }); });
    well(b, 6.0, -9.6);
    b.box(1.6, 0.12, 1.6, P.greyTile, { at: [6.0, 2.3, -9.6] });
    b.sym((s) => b.box(0.12, 2.3, 0.12, timber, { at: [6.0 + s * 0.6, 0, -9.6] }));
    broadTree(b, 18.6, 0, -8.0, 6.5, P.leafDark);

    // ---- the fields and the mulberry trees on the west side, inside the wall
    const crop = [P.crop, tint(P.crop, -0.06), P.grassDry];
    b.lasting(() => {
      for (let i = 0; i < 5; i++) {
        for (let j = 0; j < 2; j++) {
          b.box(4.6, 0.12, 4.8, b.pick(crop), { at: [-18.2 + j * 5.4, 0, 6.6 - i * 6.0] });
        }
      }
    });
    for (let i = 0; i < 4; i++) broadTree(b, -15.5, 0, 9.0 - i * 7.0, 4.2, P.mulberry);
    // a dim lamp at the gate and one in the hall
    b.light([AX, 2.6, Z1 + 0.4], 4, 0xffc070);
    b.light([AX, 2.4, 2.0], 5, 0xffc070);
  },
};
