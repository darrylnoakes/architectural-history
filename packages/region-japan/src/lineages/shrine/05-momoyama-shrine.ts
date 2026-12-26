import { P, mix, type BuildingDef } from '@ah/kit';
import { HONDEN_AT, Q, bellTower, buddhistHall, fence, gallery, gravel, plainRoof, posts, renewedPrecinct, tahoto, Bag } from './shared';

const FZ = -4.6;

export const momoyamaShrine: BuildingDef = {
  id: 'momoyama-shrine',
  name: 'Shrine rebuilt after the wars',
  style: 'Azuchi-Momoyama to early Edo',
  date: '1602',
  summary:
    'Peace, and money from the new rulers, brought a wave of rebuilding. The main hall keeps the flowing roof of five centuries before, but the taste is new: black lacquer, gilt metal and carved flowers and birds painted in strong colours, as in the castles and palaces of the same years. ' +
    'A two-storey gate, a stage for sacred dance and a worship hall with an undulating porch gable stand in a line before it. ' +
    'On the left the Buddhist hall, pagoda and bell have been rebuilt too, and priests and monks go on sharing the ground as they had for centuries.',
  materials: ['lacquered and painted cypress', 'cypress bark', 'gilt copper fittings', 'grey clay tile on the Buddhist buildings', 'granite lanterns'],
  modelledOn:
    'Tsukubusuma Shrine on Chikubu island, Lake Biwa, for the carving, lacquer and gilt: the core of its hall was moved there in 1602 into outer aisles of 1567. By the old account, which the shrine keeps, it came from Fushimi castle; many scholars now think it came from the mausoleum of Hideyoshi in Kyoto. Neither is proved. The gate follows those of Hiyoshi Taisha, Sakamoto, rebuilt from 1586. The arrangement is generic.',
  lookFor: [
    { label: 'Painted carving', note: 'Peonies, birds and leaves in high relief fill panels and struts that earlier builders left plain.', at: [3.1, 3.3, HONDEN_AT[2] + 0.8] },
    { label: 'Undulating gable (karahafu)', note: 'A gable that swells in the middle and dips to the sides, a sign of rank on gates, palaces and shrines of this age.', at: [0, 4.6, FZ + 5.1] },
    { label: 'Two-storey gate (romon)', note: 'A balcony on brackets, and only one roof, above it. Seated archers guard it where a temple gate would have muscular kings.', at: [2.4, 5.0, 20.3] },
    { label: 'Dance stage (maidono)', note: 'An open floor where shrine maidens danced for the god, set on the line between gate and hall. Many shrines of Omi have an open hall in this place.', at: [2.5, 1.5, 11.1] },
    { label: 'Buddhist side of the precinct', note: 'Hall, pagoda and bell stood here until 1868. After that year look for their foundation stones.', at: [-11.2, 1.0, 11] },
  ],
  influences: ['shoin-tea', 'castle-town'],
  revisions: [
    {
      year: 1868,
      note:
        'In the spring of 1868 the new government ordered buddhas out of the shrines. Here the bell and the pagoda were sold, the images were carried off or burnt, the monks became laymen or Shinto priests, and a gap was left in the precinct with only the foundation stones in the grass. ' +
        'At Hiyoshi, across the lake, a crowd led by Shinto priests burnt or smashed Buddhist images, scriptures and fittings, more than a thousand by the usual count.',
    },
  ],
  build(b) {
    renewedPrecinct(b);
    const wood = P.hinokiAged;
    b.torii(4.4, 5.8, P.shuNuri, { at: [0, 0, 26.5], cap: P.black, base: P.black, tablet: P.lacquerBlack });

    // ---- the worship hall: three wide bays, shutters hung open, a porch with an undulating gable
    b.group({ at: [0, 0, FZ] }, () => {
      const W = 8.4, D = 4.2, fl = 0.95, h = 2.75;
      const xs = [-4.2, -1.5, 1.5, 4.2], zs = [-2.1, 2.1];
      b.box(W + 1.8, 0.25, D + 1.8, P.ishigaki, Q);
      b.box(W, 0.16, D, wood, { at: [0, 0.25 + fl - 0.16, 0], ...Q });
      posts(b, xs.flatMap((x) => zs.map((z) => [x, z] as [number, number])), 0.14, 0.25, 0.25 + fl + h, wood);
      gallery(b, W, D, 0.9, 0.25 + fl - 0.06, wood, P.lacquerBlack, 2.6, 0.25, [0, 0, FZ]);
      const T = new Bag();
      const y0 = 0.25 + fl;
      for (const y of [y0 + h - 0.24, y0 + 1.95]) {
        for (const z of zs) T.box(0, y, z, W + 0.4, 0.22, 0.2);
        for (const x of [-4.2, 4.2]) T.box(x, y, 0, 0.2, 0.22, D + 0.4);
      }
      T.put(b, wood);
      for (const z of zs) b.box(W, h - 2.17, 0.07, P.shikkui, { at: [0, y0 + 2.17, z], ...Q });
      b.sym((s) => {
        b.box(0.07, h - 2.17, D, P.shikkui, { at: [s * 4.2, y0 + 2.17, 0], ...Q });
        b.box(0.07, 1.95, D, wood, { at: [s * 4.2, y0, 0], ...Q });
        // hinged shutters (shitomi): the lower half in place, the upper swung up and hooked
        b.lattice(2.4, 0.85, P.lacquerBlack, { at: [s * 2.85, y0, 2.08], facing: '+z', pattern: 'grid', cells: [9, 3], backing: P.shikkuiAged, ...Q });
        b.box(2.4, 0.05, 1.0, P.lacquerBlack, { at: [s * 2.85, y0 + 1.82, 2.75], ...Q });
        b.beam([s * 2.85, y0 + 1.85, 3.2], [s * 2.85, y0 + 2.6, 2.95], 0.03, 0.03, P.gold, Q);
      });
      plainRoof(b, { at: [0, y0 + h, 0], w: W, d: D, rise: 2.35, overhang: 1.3, edge: 0.24, color: P.hiwada, under: wood, gable: P.shikkui, gableAt: 0.27, verge: 0.6, ridge: P.ibushiTileOld });
      b.karahafu(4.4, 3.4, 0.95, P.hiwada, { at: [0, 0.25 + 3.15, 3.55], edge: 0.2, wall: P.gold, barge: P.lacquerBlack, posts: { h: 3.15, color: P.lacquerBlack, r: 0.12 }, ...Q });
    });
    b.collider(9.6, 5.4, { at: [0, 0, FZ] });

    // ---- the priests' house: plaster and shingle, behind a low fence
    b.group({ at: [13.4, 0, -1.6] }, () => {
      const W = 5.4, D = 8.6, H = 2.7;
      b.box(W, H, D, P.shikkuiAged, Q);
      b.box(W + 0.06, 0.95, D + 0.06, P.sugiBoard, { at: [0, 0, 0], ...Q });
      b.box(1.0, 0.45, 6, wood, { at: [-W / 2 - 0.5, 0, -1], ...Q });
      for (const z of [-3, -1, 1]) b.lattice(1.8, 1.8, wood, { at: [-W / 2 - 0.03, 0.45, z], facing: '-x', preset: 'shoji', cells: [4, 5], ...Q });
      b.panel(1.4, 1.9, P.oakDark, { at: [-W / 2 - 0.03, 0.1, 3.3], facing: '-x', ...Q });
      b.panel(1.8, 0.8, P.sugiBoard, { at: [0, 1.4, D / 2], facing: '+z', ...Q });
      b.panel(1.8, 0.8, P.sugiBoard, { at: [W / 2, 1.4, 1], facing: '+x', ...Q });
      plainRoof(b, { at: [0, H, 0], w: D, d: W, rise: 2.1, overhang: 1.0, edge: 0.14, color: P.kokera, under: wood, gable: P.shikkuiAged, gableAt: 0.35, verge: 0.4, ridge: P.sugiBoard, rotY: Math.PI / 2 });
    });
    b.collider(6.2, 8.8, { at: [13.2, 0, -1.6] });
    fence(b, [[[9.6, -7.2], [9.6, -4.4]], [[9.6, -2.8], [9.6, 3.6], [16.6, 3.6]]], 1.1, P.sugiBoard, { gap: 0 });

    // ---- the buddhas' side, until 1868; then the stones they stood on
    const ground = mix(P.gravel, P.earth, 0.3);
    gravel(b, -8.1, 7, 6.5, 2, ground, 0.045);
    if (!b.since(1868)) {
      buddhistHall(b, { at: [-13, 0, -4], timber: wood, wall: P.shikkui, roof: 'tile' });
      tahoto(b, { at: [-13.5, 0, 8.5], timber: mix(P.shuNuri, P.lacquerRed, 0.25), wall: P.shikkui });
      bellTower(b, { at: [-13.5, 0, 19], timber: wood, roof: P.kokera });
    } else footings(b);
  },
};

/** What the Buddhist buildings left behind: rows of post stones in worn grass. Used by the next stage too. */
export function footings(b: Parameters<BuildingDef['build']>[0]): void {
  const worn = mix(P.grass, P.earth, 0.55);
  b.box(8.6, 0.06, 8, worn, { at: [-13, 0, -4], ...Q });
  b.box(5.8, 0.06, 5.8, worn, { at: [-13.5, 0, 8.5], ...Q });
  b.box(4, 0.06, 4, worn, { at: [-13.5, 0, 19], ...Q });
  const T = new Bag();
  for (const x of [-3.3, -1.2, 1.2, 3.3]) for (const z of [-3, -1, 1, 3]) T.box(-13 + x, 0, -4 + z, 0.6, 0.2, 0.6);
  for (const x of [-1.95, -0.65, 0.65, 1.95]) for (const z of [-1.95, -0.65, 0.65, 1.95]) T.box(-13.5 + x, 0, 8.5 + z, 0.5, 0.2, 0.5);
  for (const x of [-1.45, 1.45]) for (const z of [-1.45, 1.45]) T.box(-13.5 + x, 0, 19 + z, 0.6, 0.25, 0.6);
  T.put(b, P.ishigaki);
}
