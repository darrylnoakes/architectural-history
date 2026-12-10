import { P, bays, mix, tint, type BuildingDef } from '@ah/kit';
import { bell, buddha, camphor, hallFrame, range, wall } from './shared';

/*
 * A gentleman's house given to the monks, about 330: the gate-room on the lane, a court, the hall
 * (now the image hall) and the side ranges (now the monks' rooms), with a bell hung in the court.
 * Eaves only just beginning to curve; no brackets yet on a house.
 */

const XS = bays([3.4, 4.2, 3.4]);
const ZS = bays([3.6, 3.6]);
const HZ = -7; // hall centre
const BASE = 0.55;
const COLH = 3.7;
const CW = 24; // compound width
const Z0 = -14.5; // back wall
const Z1 = 15; // front wall (gate)

export const houseTemple: BuildingDef = {
  id: 'house-temple',
  name: 'House given to be a temple',
  style: 'Eastern Jin and Southern Dynasties',
  date: 'c. 330',
  summary:
    'When Buddhism took hold in the south, a rich family often gave its house to the monks, and the house simply became a temple: the hall became the image hall, the side rooms the monks\' cells, and a bell was hung in the court. ' +
    'Several Suzhou temples claim to have been founded this way in the third and fourth centuries; the claims are tradition, written down centuries later, but the practice is well recorded. ' +
    'The building is still a house of timber and earth under tiled gable roofs whose eaves are only just beginning to curve up at the ends. Nothing of the kind survives: the model follows tomb models, reliefs and texts.',
  materials: ['timber frame', 'rammed earth and mud plaster, limewashed', 'grey clay tiles', 'bronze'],
  lookFor: [
    { label: 'Image hall', note: 'The family\'s main hall, its doors now opened on a gilded image of the Buddha on an altar.', at: [0, BASE + 1.6, HZ + 3.6 + 0.3] },
    { label: 'First curve of the eaves', note: 'The ends of the roof lift a little above a straight line: the beginning of the curved Chinese roof, which Han roofs did not have.', at: [XS[3] + 1.3, BASE + COLH + 0.2, HZ + 4.6] },
    { label: 'Monks\' rooms', note: 'The side ranges of the house, where the family\'s relatives and servants had lived, now cells for the monks.', at: [-8.2, 2.4, 2] },
    { label: 'Bronze bell', note: 'A bell hung on a timber frame in the court, struck at dawn and dusk.', at: [3.2, 2.6, 3.5] },
    { label: 'Gate-room', note: 'The house\'s entrance on the lane, a room with a passage through its middle bay, as on any house of the time.', at: [0, 2.2, Z1 + 0.3] },
  ],
  build(b) {
    const timber = b.pick([mix(P.lacquerRed, P.lacquerBrown, 0.6), P.lacquerBrown]);
    const plaster = mix(P.whitewash, P.mudPlaster, 0.35);
    const earth = P.rammedEarth;
    const roof = P.greyTile;
    const ridge = P.greyTileLight;
    const curve = { sag: 0.12, upturn: 0.2, sweep: 1, reach: 0.3 };

    // the beaten-earth court inside the walls
    b.box(CW - 0.5, 0.03, Z1 - Z0 - 0.5, mix(P.earth, P.gravel, 0.5), { at: [0, 0, (Z0 + Z1) / 2] });
    // ---- compound wall of rammed earth, plastered, under a little tiled coping
    const wh = 2.8;
    const wallC = tint(plaster, -0.04);
    wall(b, -CW / 2, Z0, CW / 2, Z0, wh, wallC);
    wall(b, -CW / 2, Z0, -CW / 2, Z1, wh, wallC);
    wall(b, CW / 2, Z0, CW / 2, Z1, wh, wallC);
    wall(b, -CW / 2, Z1, -5.6, Z1, wh, wallC);
    wall(b, 5.6, Z1, CW / 2, Z1, wh, wallC);

    // ---- gate-room on the lane: three bays, a passage through the middle
    b.sym((s) => b.collider(3.8, 4.2, { at: [s * 3.8, 0, Z1 - 2.2] }));
    b.group({ at: [0, 0, Z1 - 2.2] }, () => {
      const gw = 11.2;
      b.box(gw, 0.3, 4.6, P.jinshanGranite);
      b.sym((s) => b.box(3.6, 2.9, 4.0, plaster, { at: [s * 3.8, 0.3, 0] }));
      b.box(4.0, 0.3, 4.0, timber, { at: [0, 2.9, 0] });
      b.sym((s) => b.box(0.24, 2.9, 0.24, timber, { at: [s * 2.0, 0.3, 2.0] }));
      b.sym((s) => b.box(0.24, 2.9, 0.24, timber, { at: [s * 2.0, 0.3, -2.0] }));
      // the door leaves, folded back by day
      b.sym((s) => b.box(0.08, 2.2, 1.0, timber, { at: [s * 1.9, 0.3, 0.6] }));
      b.sym((s) => b.lattice(1.0, 0.8, timber, { at: [s * 3.8, 1.3, 2.0], facing: '+z', pattern: 'bars', cells: [5, 1] }));
      b.curvedRoof(gw, 4.0, 1.5, roof, { at: [0, 3.2, 0], form: 'xuanshan', ridge: 'x', overhang: 0.9, verge: 0.5, ...curve, segs: 3, ridgeColor: ridge, ridgeEnds: 'none', wall: plaster });
    });

    // ---- the hall: three bays on a low platform, board doors, barred windows, no brackets
    b.collider(XS[3] - XS[0] + 1.8, ZS[2] - ZS[0] + 1.8, { at: [0, 0, HZ] });
    b.group({ at: [0, 0, HZ] }, () => {
      const W = XS[3] - XS[0];
      const D = ZS[2] - ZS[0];
      b.terrace(W + 1.8, D + 1.8, BASE, P.jinshanGranite, { stairs: [{ side: '+z', w: 2.6 }], top: tint(P.jinshanGranite, 0.04) });
      const roofY = hallFrame(b, {
        xs: XS,
        zs: ZS,
        base: BASE,
        colH: COLH,
        r: 0.17,
        timber,
        plaster,
        doors: 'boards',
        windows: 'bars',
        doorBays: 1,
        bracket: null,
        openMiddle: true,
      });
      b.curvedRoof(W, D, 2.4, roof, { at: [0, roofY, 0], form: 'xuanshan', ridge: 'x', overhang: 1.25, verge: 0.6, ...curve, ridgeColor: ridge, ridgeEnds: 'none', wall: plaster });
      buddha(b, [0, BASE, -1.6], 0.62);
    });

    // ---- the side ranges, now the monks' rooms
    b.sym((s) => range(b, [s * 8.6, 0, 1.2], -s * Math.PI / 2, 10.5, 4.2, 2.7, 1.5, { wall: plaster, timber, form: 'xuanshan', ...curve, overhang: 0.8, rooms: 3 }));

    // ---- a kitchen and store behind, against the back wall
    range(b, [7, 0, Z0 + 2.6], 0, 7, 3.6, 2.5, 1.4, { wall: tint(earth, 0.08), timber, form: 'xuanshan', sag: 0.05, overhang: 0.6, rooms: 2 });

    // ---- the court: a paved path, the bell on its frame, a well
    b.box(2.4, 0.05, Z1 - 2.2 - 2.3 - (HZ + 4.5), tint(P.jinshanGranite, -0.05), { at: [0, 0, (Z1 - 4.5 + HZ + 4.5) / 2] });
    b.group({ at: [3.2, 0, 3.5] }, () => {
      b.sym((s) => b.box(0.22, 3.0, 0.22, timber, { at: [s * 0.9, 0, 0] }));
      b.box(2.4, 0.22, 0.26, timber, { at: [0, 3.0, 0] });
      b.curvedRoof(2.2, 1.2, 0.5, roof, { at: [0, 3.22, 0], form: 'xuanshan', ridge: 'x', overhang: 0.35, verge: 0.3, sag: 0.1, segs: 2, ridgeEnds: 'none', ridgeColor: ridge });
      bell(b, [0, 1.2, 0], 1.6);
    });
    b.group({ at: [-3.4, 0, 4.5] }, () => {
      b.cyl(0.55, 0.6, P.jinshanGranite, { segs: 8 });
      b.cyl(0.4, 0.02, P.windowDark, { at: [0, 0.6, 0], segs: 8, glow: false });
    });
    camphor(b, [-7.5, 0, Z0 + 3.5], 8);
  },
};
