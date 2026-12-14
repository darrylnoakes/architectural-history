import { P, tint, type BuildingDef } from '@ah/kit';
import { PLAN, bamboo, broadTree, coveredWalk, peak, pine, plainHall, pond, rock, slabPath, wallX, wallZ, willow, type Pt } from './shared';

const AX = 9.0;
const WALL_H = 3.8;

/** The pond of the Jin garden: rounder and simpler than the Ming one, with a few rocks at the edge. */
const JIN_POND: Pt[] = [
  [-4.0, 8.4], [-7.6, 9.6], [-11.8, 9.0], [-15.0, 6.4], [-16.0, 2.2], [-14.6, -2.0], [-11.2, -3.8], [-7.2, -3.2], [-4.4, -0.6], [-3.2, 3.6],
];

export const aristocratVilla: BuildingDef = {
  id: 'aristocrat-villa',
  name: 'Eastern Jin aristocrat’s house and garden',
  style: 'Eastern Jin',
  date: 'c. 380',
  summary:
    'After the north fell in 316 the great families followed the Jin court south to Jiankang and the Wu country, and built low houses of halls with verandas round a court. The eaves have begun to lift a little at the ends. ' +
    'Beside the house is something new: a garden made for looking at, with a pond, groves of bamboo and rocks stood upright like mountains in small, the taste of men who wrote poems about retreat. Nothing of the kind survives; the house and garden are pieced together from writings and later paintings.',
  materials: ['timber frame', 'lime plaster', 'grey clay tiles', 'rammed earth', 'bamboo'],
  modelledOn:
    'No building of the period survives in the south. The garden of Gu Pijiang in Suzhou, of the fourth century, is the earliest private garden recorded there; it is known from an anecdote about a visitor who walked in uninvited, and what grew in it is not recorded. The bamboo, pond and rocks here follow the gardens described in later Six Dynasties writing',
  influences: ['rammed-earth'],
  lookFor: [
    { label: 'Halls with verandas', note: 'Low halls open to the court behind a row of posts, with bamboo blinds against the sun.', at: [AX, 2.4, -2.6] },
    { label: 'Eaves beginning to curve', note: 'Look along the eave of the main hall: the ends lift a little. Han roofs were straight.', at: [AX + 7.0, 4.4, -1.2] },
    { label: 'Upright rocks', note: 'Single stones stood on end as mountains in small, an early form of the Chinese taste for strange rocks, which flowered under the Tang.', at: [-6.4, 1.6, -6.6] },
    { label: 'Bamboo grove', note: 'Bamboo, the plant of the gentleman who bends and does not break, planted in groves to walk among.', at: [-17.0, 3.0, -14.0] },
  ],
  build(b) {
    const { X0, X1, Z0, Z1 } = PLAN;
    const DIV = 1.0;
    // ---- the outer wall and the gate-house
    wallX(b, X0, AX - 3.0, Z1, WALL_H);
    wallX(b, AX + 3.0, X1, Z1, WALL_H);
    wallX(b, X0, X1, Z0, WALL_H);
    wallZ(b, Z0, Z1, X0, WALL_H);
    wallZ(b, Z0, Z1, X1, WALL_H);
    b.collider(X1 - X0, 0.4, { at: [0, 0, Z1] });
    b.collider(X1 - X0, 0.4, { at: [0, 0, Z0] });
    b.collider(0.4, Z1 - Z0, { at: [X0, 0, 0] });
    b.collider(0.4, Z1 - Z0, { at: [X1, 0, 0] });
    const curve = { sag: 0.18, upturn: 0.35, ridgeEnds: 'none' as const };
    plainHall(b, { at: [AX, Z1 - 1.6], w: 6.0, d: 3.0, h: 3.4, base: 0.3, posts: 2, rise: 1.6, overhang: 0.8, ...curve });

    // ---- the court: the main hall at the back, a side hall to the east, a covered walk to the west
    plainHall(b, { at: [AX, -4.2], w: 15.0, d: 6.4, h: 3.6, base: 0.7, veranda: 2.2, posts: 6, rise: 2.8, overhang: 1.3, blinds: true, windows: 2, ...curve, upturn: 0.5 });
    plainHall(b, { at: [15.8, 7.6], rotY: -Math.PI / 2, w: 11.0, d: 4.2, h: 3.2, base: 0.45, veranda: 1.6, posts: 5, rise: 2.0, blinds: true, windows: 1, ...curve });
    wallZ(b, -1.0, 18.6, DIV, WALL_H);
    coveredWalk(b, DIV, 0.2, 17.6, { side: 1, timber: P.tungOilWood, h: 2.8 });
    b.collider(0.4, 19.6, { at: [DIV, 0, 8.8] });
    // a gate in the walk's wall into the garden, and a gravel court
    b.box(0.5, WALL_H, 1.6, P.windowDark, { at: [DIV, 0, 8.8], jitter: false });
    b.box(11.6, 0.04, 14.0, P.gravel, { at: [8.6, 0, 9.2] });
    wallX(b, DIV, X1, 19.0, WALL_H);
    b.box(2.0, 2.6, 0.5, P.windowDark, { at: [AX, 0, 19.0], jitter: false });
    // ---- the private hall behind, and the service yard
    plainHall(b, { at: [AX + 1.0, -16.8], w: 12.0, d: 5.2, h: 3.4, base: 0.5, veranda: 1.8, posts: 5, rise: 2.4, windows: 2, ...curve });
    wallX(b, DIV, X1, -10.6, WALL_H);
    b.box(2.0, 2.6, 0.5, P.windowDark, { at: [AX, 0, -10.6], jitter: false });
    wallZ(b, Z0, -1.0, DIV, WALL_H);
    b.box(0.5, 2.6, 1.6, P.windowDark, { at: [DIV, 0, -17.0], jitter: false });
    broadTree(b, 18.6, 0, -21.6, 6.0, P.leafDark);

    // ---- the garden: a pond, groves of bamboo, upright rocks, a pine and a willow, a small open hall
    pond(b, JIN_POND, { depth: 1.0, water: -0.4, rocks: 3.2, rockSize: 0.9, seed: 380 });
    bamboo(b, -17.0, -14.0, 3.4, 4.6, 16, 381, 6.2);
    bamboo(b, -8.4, -20.0, 5.0, 2.2, 12, 382, 5.6);
    bamboo(b, -18.2, 15.6, 2.6, 4.0, 12, 383, 5.8);
    bamboo(b, -3.0, 16.6, 2.2, 2.2, 8, 384, 5.2);
    peak(b, -6.4, -6.6, 3.0, 385);
    peak(b, -2.6, -9.0, 2.2, 386);
    peak(b, -12.6, 13.0, 2.6, 387);
    rock(b, [-15.6, 0.3, -6.2], 0.9, [1.4, 0.7, 1.0], 0.6);
    pine(b, -18.6, 0, 1.6, 6.5, 388);
    willow(b, -4.2, 10.4, 6.0);
    broadTree(b, -11.0, 0, -11.6, 5.2, tint(P.leaf, 0.03));
    plainHall(b, { at: [-12.0, -6.8], w: 5.0, d: 3.2, h: 2.8, base: 0.4, posts: 4, rise: 1.5, overhang: 0.8, door: false, wall: P.whitewash, veranda: 1.4, ...curve });
    slabPath(b, [DIV - 0.6, 8.8], [-3.6, 9.6]);
    slabPath(b, [-3.4, -1.0], [-9.6, -4.6]);
    // dim lamps
    b.light([AX, 2.6, Z1 + 0.6], 4, 0xffc070);
    b.light([AX, 2.4, -0.4], 5, 0xffc070);
  },
};
