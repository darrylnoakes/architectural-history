import { P, datePalm, donkey, mix, tint, type BuildingDef } from '@ah/kit';
import { COLH, COLX, COLZ, CX, H, HS, IW, IZ0, IZ1, STONE, Z1, ZC, ZS, cellRow, churchColliders, keep, keepColliders, naveColumns, oldColumn, outerWalls, paving, sanctuaryBlock, shellNiches, well, yardWall } from './shared';

export const greatBasilica: BuildingDef = {
  id: 'great-basilica',
  name: 'The great basilica',
  style: 'Late antique Egyptian',
  date: 'c. AD 460',
  summary:
    'A church for hundreds of monks and the villagers who came on feast days. Outside it could be a temple: a plain leaning box of pale stone under a hollow cornice, built of blocks from older monuments. ' +
    'Inside it is a Roman basilica, a long nave between aisles with galleries over them, on columns taken from earlier buildings, and at the east end a sanctuary with three rounded sides. ' +
    'The way in is from the sides: a door in each long wall opens into the narthex, a cross hall at the west end, and three arches lead on into the nave. ' +
    'Monasteries were by now great landholders and could pay for such work. The mud-brick village of the first monks lay round it; only a few cells are shown.',
  materials: ['limestone blocks from older monuments', 'reused columns of granite and limestone', 'timber, tile and mud, for the roofs', 'painted plaster', 'mud brick, for the yard and the keep'],
  modelledOn:
    'The White Monastery church near Sohag, built for the abbot Shenoute about the middle of the fifth century (the exact date is disputed) and still standing: about 75 by 37 metres, here reduced to 47 by 26. ' +
    'Its walls, cornice, spouts, galleries and three-lobed sanctuary are followed; its long side hall is left out. The two side doors into the narthex are placed as in the basilica inside the temple wall at Dendera, close to this town. The White Monastery has its doors near the middle of the west front and of the long walls, and the west door here follows it. This bend had a great church of its own at Pbow (Faw Qibli), known from excavation: five-aisled, on reused columns, and dated to 459 by a sermon on its dedication. Its shafts still lie in the village.',
  revisions: [
    {
      year: 850,
      note:
        'A keep has been added: a mud-brick tower of three floors whose only door is 4 metres up, reached by a bridge that could be raised. Egyptian monasteries built such towers as a refuge from raiders. The year is a convention, for the earliest ones are hard to date.',
    },
  ],
  lookFor: [
    { label: 'Hollow cornice', note: 'The curved stone lip of an Egyptian temple, on a church. The walls lean inwards too, by about 1 in 12, as temple walls do.', at: [CX + 5, H + 0.9, Z1 - 0.2] },
    { label: 'Two rows of windows', note: 'Small and high, to keep out heat and glare. The upper row lights the galleries.', at: [CX + 12.6, 5.6, -1.6] },
    { label: 'Reused columns', note: 'Shafts of pink and grey granite and of limestone, no two quite alike, set on bases of different heights to bring them level.', at: [CX - COLX, 3.2, -8.9] },
    { label: 'Three-lobed sanctuary', note: 'A square with a round apse on three sides, called a triconch. Niches with shell-shaped heads stand round it in two tiers between small painted columns.', at: [CX, 6.4, -28] },
    { label: 'Side door', note: 'One of a pair, north and south, at the west end of the long walls. It leads into the narthex, where people wait and turn towards the altar. The jambs are red granite from Aswan, old blocks used again.', at: [CX + 13.0, 2.4, 11.9] },
  ],
  influences: ['basilica'],
  build(b) {
    const cut = b.cutaway;
    const inner = mix(STONE, P.gypsumWhite, 0.35);
    outerWalls(b, {});
    sanctuaryBlock(b, inner);
    naveColumns(b);
    paving(b, tint(P.thebanLimestone, -0.05));

    // stone beams on the columns, and the wall of the porch at the west end
    b.sym((s) => b.box(0.9, 0.55, 24.9, tint(inner, -0.03), { at: [CX + s * COLX, COLH, -3], jitter: false }));
    b.archWall(IW * 2, 4.95, 0.8, inner, { at: [CX, 0, 9.9], openings: 3, openW: 2, openH: 3.4, jitter: false });

    // ---- roofs. In the cut-away only the west end keeps them
    const zr = cut ? 6.9 : ZS, zl = IZ1 - zr, zm = (IZ1 + zr) / 2, mud = P.mudPlasterNile;
    const aw = IW + 0.8 - COLX;
    b.sym((s) => {
      b.box(aw, 0.3, zl, mud, { at: [CX + s * (COLX + aw / 2), H - 0.95, zm], jitter: false });
      b.box(0.8, 3.0, zl, inner, { at: [CX + s * COLX, 9.0, zm], jitter: false });
      for (const z of [9.5, 12.5].concat(cut ? [] : [-14.5, -11.5, -8.5, -5.5, -2.5, 0.5, 3.5, 6.5])) {
        b.panel(0.7, 1.0, tint(STONE, -0.42), { at: [CX + s * (COLX + 0.4), 10.5, z], facing: s > 0 ? '+x' : '-x', shape: 'round', depth: 0.03 });
      }
    });
    const gl = cut ? zl : IZ1 - ZC + 4.3;
    b.gable(COLX * 2 + 0.8, gl, 1.9, P.terracotta, { at: [CX, 12, IZ1 - gl / 2], ridge: 'z', overhang: 0.3, wall: inner, thick: 0.16, jitter: false });
    if (!cut) {
      // over the sanctuary: flat mud roofs, the high middle part carried on over the square
      b.box(IW * 2 + 1.6, 0.3, ZS - IZ0 + 0.8, mud, { at: [CX, H - 0.95, (ZS + IZ0) / 2 - 0.4], jitter: false });
      b.box(COLX * 2 + 0.8, 3, 4.3 + ZS - ZC, inner, { at: [CX, 9, (ZS + ZC - 4.3) / 2], jitter: false });
      for (const s of [1, -1]) b.panel(0.8, 1.1, tint(STONE, -0.42), { at: [CX + s * (COLX + 0.4), 10.5, ZC], facing: s > 0 ? '+x' : '-x', shape: 'round', depth: 0.03 });
    } else {
      // ---- the inside
      shellNiches(b, inner);
      // galleries over the aisles, on the same lines, with a small upper order
      let i = 40;
      b.sym((s) => {
        b.box(IW - COLX + 0.4, 0.22, 24.9, P.palmLog, { at: [CX + s * (COLX + (IW - COLX) / 2), COLH + 0.55, -3], jitter: false });
        for (const z of COLZ) oldColumn(b, i++, s * COLX, z, COLH + 0.77, 3.3, 0.24);
        b.box(0.8, 0.5, 24.9, tint(inner, -0.03), { at: [CX + s * COLX, 8.47, -3], jitter: false });
      });
      b.box(IW * 2, 0.22, 4, P.palmLog, { at: [CX, COLH + 0.55, 11.9], jitter: false });
      // the arch before the sanctuary, a low screen, the altar on its step
      b.archway(5.6, HS, tint(inner, 0.02), { at: [CX, 0, ZS - 0.45], t: 0.9, shape: 'round', open: 4.5, openH: 7.4, surround: P.reliefYellow });
      b.sym((s) => b.box(3.6, 1.05, 0.16, tint(P.thebanLimestone, 0.04), { at: [CX + s * 2.9, 0, ZS + 2.6], jitter: false }));
      b.box(6.6, 0.3, 6, tint(P.thebanLimestone, 0.03), { at: [CX, 0, ZC], jitter: false });
      b.box(1.5, 1, 1.1, P.gypsumWhite, { at: [CX, 0.3, ZC - 0.4], jitter: false });
      cornerPosts();
      // the pulpit, and trusses over the open part of the nave
      b.box(1.1, 1.7, 1.1, P.thebanLimestone, { at: [CX + 3.6, 0, -6], jitter: false });
      b.stairs(0.9, 1.7, 1.8, 6, P.thebanLimestone, { at: [CX + 3.6, 0, -4.55] });
      for (const z of [-9, -2.2]) {
        b.beam([CX - COLX, 9.1, z], [CX + COLX, 9.1, z], 0.26, 0.32, P.cedarMast, { jitter: false });
      }
      // oil lamps
      b.loose(() => {
        for (const z of [-12, -5, 2]) {
          b.cyl(0.35, 0.12, P.windowLit, { at: [CX, 3.4, z], segs: 8, jitter: false });
          b.box(0.03, 5.5, 0.03, P.cedarMast, { at: [CX, 3.5, z], jitter: false });
          b.light([CX, 0.1, z], 4, 0xffb060);
        }
      });
    }
    function cornerPosts() {
      // four columns carry a canopy over the altar
      for (const x of [-1.2, 1.2]) for (const z of [-1.4, 0.6]) b.cyl(0.12, 2.7, P.aswanGranite, { at: [CX + x, 0.3, ZC + z], segs: 6, jitter: false });
      b.pyramid(3, 2.6, 0.9, P.reliefYellow, { at: [CX, 3, ZC - 0.4], jitter: false });
    }

    // ---- the yard: a gate, cells, a well and trees
    yardWall(b, P.mudPlasterNile);
    cellRow(b, 18, 18, -1, 7, { w: 3, len: 5.4, walls: 2, h: 1.4 });
    well(b, [9.6, 0, 23.5]);
    datePalm(b, 8, [-19, 0, 24]);
    datePalm(b, 6.6, [-16.4, 0, 27]);
    datePalm(b, 7.2, [12.8, 0, 28.6]);
    donkey(b, [6.4, 0, 26], 2.2, { panniers: true });
    b.box(0.35, 0.35, 0.35, P.windowLit, { at: [CX + 1.7, 3.0, 32.05], jitter: false });
    b.light([CX, 0, 32.4], 3, 0xffa850);
    b.box(2.4, 0.05, 14.6, tint(P.desertSand, 0.06), { at: [CX, 0, 23.4], jitter: false });

    churchColliders(b, true);
    b.collider(5.4, 21, { at: [18, 0, 18] });
    if (b.since(850)) keep(b, { bridge: 'draw' });
    if (b.since(850)) keepColliders(b);
  },
};
