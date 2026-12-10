import { P, type Builder, type BuildingDef } from '@ah/kit';
import { MERCHANT, PLAN, broadTree, dividingWall, gardenWalls, hall, merchantFront, mingGarden, paving, theatreCourt, wallX, wallZ } from './shared';

/** One side of the rear court: a two-storey gallery against a wall along Z at `x`, opening on the court. */
function sideGallery(b: Builder, x: number, side: 1 | -1, z0: number, z1: number): void {
  const w = 1.9;
  const len = z1 - z0;
  const zc = (z0 + z1) / 2;
  const px = x + side * (0.18 + w);
  const timber = P.lacquerBrown;
  const up = 3.5;
  for (const pz of [z0 + 0.15, zc, z1 - 0.15]) b.box(0.18, 6.2, 0.18, timber, { at: [px, 0.15, pz] });
  b.box(w + 0.1, 0.15, len, P.greyBrick, { at: [x + side * (0.18 + w / 2), 0, zc] });
  b.box(w + 0.2, 0.2, len, timber, { at: [x + side * (0.18 + w / 2), up, zc] });
  b.box(0.08, 0.08, len, timber, { at: [px, up + 1.0, zc] });
  b.box(0.06, 0.85, len - 0.3, timber, { at: [px + side * 0.02, up + 0.2, zc] });
  b.box(0.16, 0.22, len, timber, { at: [px, 6.15, zc] });
  b.eaveSkirt(0.36, len, w + 0.6, 0.7, P.greyTile, { at: [x, 6.3, zc], only: [side > 0 ? '+x' : '-x'], sag: 0.3, segs: 2, ridgeColor: P.greyTileLight });
}

/** The rear of the merchant's house: the women's hall and the rear court ringed by two-storey ranges. */
export function merchantRear(b: Builder): void {
  const { AX, DIV, LANE, X1, Z0, HOUSE_H } = PLAN;
  const timber = P.lacquerBrown;
  hall(b, {
    at: [AX, -11.8],
    bays: MERCHANT.BAYS,
    depth: 6.0,
    base: 0.3,
    colH: 6.8,
    upper: 3.6,
    skirt: true,
    roof: { rise: 2.6, overhang: 0.8, sag: 0.42, upturn: 0.2 },
    front: 'mixed',
    back: 'windows',
    fire: 'horse',
    fireSteps: 3,
    leaves: [4, 2],
    cells: [2, 4],
    timber,
  });
  // the rear building, two storeys, with an open gallery upstairs facing the court
  hall(b, {
    at: [AX, -21.75],
    bays: MERCHANT.BAYS,
    depth: 4.7,
    base: 0.2,
    colH: 6.4,
    upper: 3.4,
    upperFront: 'balcony',
    roof: { rise: 2.1, overhang: 0.6, sag: 0.4 },
    front: 'mixed',
    back: 'blank',
    leaves: [4, 2],
    cells: [2, 4],
    timber,
  });
  // the "running-horse" galleries down both sides of the rear court, joining the upper floors
  wallZ(b, -19.4, -14.8, DIV, 7.0);
  wallZ(b, -19.4, -14.8, LANE, 7.0);
  sideGallery(b, DIV, 1, -19.4, -14.8);
  sideGallery(b, LANE, -1, -19.4, -14.8);
  paving(b, DIV + 2.2, LANE - 2.2, -19.2, -15.0);
  // the third court, and the lane walls and back wall
  dividingWall(b, [[-8.8, -4.8]], [0, 0]);
  wallZ(b, -8.8, -4.8, LANE, HOUSE_H);
  paving(b, DIV + 0.18, LANE - 0.18, -8.6, -5.0);
  broadTree(b, 8.0, 0, -6.8, 4.2, P.leafDark);
  wallX(b, LANE, X1 + 0.18, Z0, HOUSE_H);
  b.collider(0.4, 4.0, { at: [LANE, 0, -6.8] });
  b.collider(0.4, 4.6, { at: [LANE, 0, -17.1] });
  b.collider(0.4, 4.6, { at: [DIV, 0, -17.1] });
  b.collider(X1 - LANE, 0.4, { at: [(X1 + LANE) / 2, 0, Z0] });
}

export const merchantMansion: BuildingDef = {
  id: 'merchant-mansion',
  name: 'Qing merchant’s mansion',
  style: 'Qing, Suzhou',
  date: 'c. 1770',
  summary:
    'By the eighteenth century the great fortunes of Suzhou were made in trade: silk, cotton cloth, rice and salt. A merchant buys the old official’s estate and rebuilds the house five courts deep: gate-room, sedan hall, main hall, a two-storey hall for the women, and at the back a court closed on all four sides by two-storey ranges whose upper floors run into one another (a "running-horse" gallery). ' +
    'The walls to the street stay blank and the halls stay within the rank rules; the display is inside, where each hall faces a gate-tower of carved brick across its court. ' +
    'The front of the old garden is built over with a stage for family performances of opera and a hall to watch from; the pond, the rock mountain and the walks are kept as a side garden.',
  materials: ['whitewashed brick', 'carved grey brick', 'China fir, lacquered', 'grey clay tiles', 'granite', 'Lake Tai limestone'],
  modelledOn:
    'The house of the Master of the Nets Garden (Wangshi Yuan), Suzhou, rebuilt by the retired official Song Zongyuan from about 1770: halls on one axis, each facing a carved brick gate-tower, with the garden to the west. Much reduced; the stage, the galleries of the rear court and the garden here are generic',
  influences: ['scholar-garden'],
  lookFor: [
    { label: 'Carved brick gate-tower (menlou)', note: 'A gateway faced with brick carved into mouldings, panels, brackets and a little tiled roof, turned to face the hall behind it so that only the household and its guests saw it.', at: [11.2, 4.4, 9.2] },
    { label: 'Horse-head gables', note: 'The end walls of the main hall rise above the roof in five tiled steps, to stop a fire spreading from house to house.', at: [17.9, 9.2, 0.6] },
    { label: '"Running-horse" gallery', note: 'Two-storey ranges round the rear court, whose upper floors are joined so that one can walk all the way round upstairs.', at: [6.0, 4.4, -17.1] },
    { label: 'Family stage', note: 'A small stage for performances of Kunqu opera, facing a hall where the family and guests sat.', at: [-9.5, 3.0, 18.6] },
    { label: 'The old rock garden', note: 'The pond and the rock mountain of the Ming garden, kept beside the new house.', at: [-12.4, 3.2, -13.0] },
  ],
  build(b) {
    mingGarden(b, { waterPavilion: false, frontPlanting: false, frontWalk: false, belvedere: false });
    gardenWalls(b);
    merchantFront(b);
    merchantRear(b);
    theatreCourt(b);
  },
};
