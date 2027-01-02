import { P, lamp, tint, type BuildingDef, type Builder, type Vec3 } from '@ah/kit';
import { CB, awning, brickPaving, castIronBlock, letters, sidewalk, streetTree } from './shared';

/** A café table with two chairs. */
function cafeTable(b: Builder, at: Vec3): void {
  return b.loose(() => {
    b.cyl(0.35, 0.04, P.timberBlack, { at: [at[0], at[1] + 0.74, at[2]], segs: 8 });
    b.cyl(0.04, 0.74, P.timberBlack, { at, segs: 4 });
    for (const s of [-1, 1]) {
      b.box(0.42, 0.05, 0.42, P.castIron, { at: [at[0] + s * 0.6, at[1] + 0.45, at[2]] });
      b.box(0.05, 0.45, 0.42, P.castIron, { at: [at[0] + s * 0.8, at[1] + 0.45, at[2]] });
      b.box(0.04, 0.45, 0.04, P.castIron, { at: [at[0] + s * 0.6, at[1], at[2]] });
    }
  });
}

export const mainStreetToday: BuildingDef = {
  id: 'main-street-today',
  name: 'The block restored',
  style: 'Italianate commercial, restored',
  date: '1868; restored 2014',
  summary:
    'For most of the twentieth century the block was altered and then neglected: its shops lost trade to the mall, its upper floors stood empty, and much of downtown round it was cleared for parking. ' +
    'Federal tax credits for restoring historic buildings, and a Main Street programme to bring people back downtown, made it worth saving. ' +
    'The iron front was repaired and painted, the brick cleaned and repointed, the upper floors turned into apartments and a coffee shop opened below, while the street got brick sidewalks, trees and new lamps. ' +
    'It is the same building as in 1868; what changed is that the town now values it.',
  materials: ['red brick, cleaned and repointed', 'cast iron, repaired and painted', 'new glass', 'brick paving'],
  lookFor: [
    { label: 'The iron front, repaired', note: 'The 1868 columns and lintel, stripped of later cladding and painted again.', at: [-3.3, 2.4, 8.45] },
    { label: 'Apartments upstairs', note: 'Offices and the lodge hall are now apartments, which put people living downtown again.', at: [-4.1, 6.4, 8.6] },
    { label: 'Coffee shop', note: 'A café spills out onto the sidewalk under a new awning, with a sign hung out over the street.', at: [-6.0, 1.2, 10.3] },
    { label: 'Brick sidewalk and street trees', note: 'The sidewalk is relaid in brick and planted with trees, in imitation of an older Main Street than this one ever was.', at: [3.8, 0.4, 10.4] },
    { label: 'Cornice of 1868', note: 'The cornice with the owner’s name and the date survives, repaired and repainted.', at: [0, 14.0, 9.1] },
  ],
  influences: ['preservation', 'cast-iron-front'],
  build(b) {
    const { Z1, G } = CB;
    castIronBlock(b, true);

    // ---- a brick sidewalk with a granite kerb, trees in grates, new lamps in the old manner
    sidewalk(b, 29.6, 3.4, [0, 0, Z1 + 1.7], tint(P.brickRed, -0.06), P.granite, 0.12);
    brickPaving(b, 29.2, 3.0, [0, 0.12, Z1 + 1.6], tint(P.brickRed, -0.06));
    for (const x of [-11.6, 1.2, 11.6]) streetTree(b, [x, 0.12, Z1 + 2.6], 6.5);
    for (const x of [-4.0, 8.2]) lamp(b, 'gas', [x, 0.12, Z1 + 2.9], 0);

    // ---- the coffee shop: a fixed awning with its name, a hanging sign, tables on the sidewalk
    awning(b, 9.8, [-6.0, G - 0.55, Z1], P.doorGreen, undefined, 1.4, 0.55);
    letters(b, 11, 0.18, P.cream, [-6.0, G - 1.06, Z1 + 1.43]);
    b.loose(() => {
      b.box(0.06, 0.06, 1.1, P.castIron, { at: [-10.4, G + 0.6, Z1 + 0.55] });
      b.box(0.9, 0.7, 0.06, P.cream, { at: [-10.4, G - 0.2, Z1 + 0.9], rotY: Math.PI / 2 });
      b.box(0.92, 0.12, 0.08, P.doorGreen, { at: [-10.4, G - 0.32, Z1 + 0.9], rotY: Math.PI / 2 });
    });
    for (const x of [-9.2, -6.0, -2.8]) cafeTable(b, [x, 0.12, Z1 + 1.15]);
    b.loose(() => {
      b.extrude([[-0.3, 0], [0.3, 0], [0.1, 1.0], [-0.1, 1.0]], 0.5, P.timberBlack, { at: [-1.2, 0.12, Z1 + 1.7], rotY: Math.PI / 2 }); // A-frame board
    });

    // ---- the other shop: a bookshop under a striped awning, planters, a bicycle rack
    awning(b, 9.6, [6.0, G - 0.6, Z1], P.doorBlue, P.cream, 1.6, 0.7);
    for (const x of [1.8, 10.4]) {
      b.box(0.8, 0.6, 0.8, P.concreteDark, { at: [x, 0.12, Z1 + 0.6] });
      b.lasting(() => {
        b.blob(0.45, P.leafDark, { at: [x, 0.95, Z1 + 0.6], stretch: [1, 0.7, 1], detail: 0 });
      });
    }
    for (let i = 0; i < 3; i++) {
      const x = 4.2 + i * 0.8;
      b.beam([x, 0.12, Z1 + 2.7], [x, 0.9, Z1 + 2.7], 0.05, 0.05, P.steel);
      b.beam([x, 0.9, Z1 + 2.7], [x + 0.5, 0.9, Z1 + 2.7], 0.05, 0.05, P.steel);
      b.beam([x + 0.5, 0.9, Z1 + 2.7], [x + 0.5, 0.12, Z1 + 2.7], 0.05, 0.05, P.steel);
    }
    b.panel(0.5, 0.4, P.bronze, { at: [1.1, 1.3, Z1 - 1.2 + 0.1], depth: 0.04 }); // the historic marker by the stair door
    // window boxes on the apartments' sills
    for (const x of [-9.6, -4.1, 4.1, 9.6]) {
      b.box(1.3, 0.25, 0.3, P.doorGreen, { at: [x, G + 1.0, Z1 + 0.25] });
      b.blob(0.3, P.leaf, { at: [x, G + 1.3, Z1 + 0.25], stretch: [2.0, 0.6, 0.8], detail: 0 });
    }
  },
};
