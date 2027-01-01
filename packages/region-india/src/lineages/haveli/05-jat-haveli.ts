import { P, linspace, mix, tint, type BuildingDef } from '@ah/kit';
import { arches, door, flight, gardenTree, kiosk, lozenges, niche, oilLamp, pairs, parapet, pots, range, rect, slab, solid, stairHead, well } from './shared';

export const jatHaveli: BuildingDef = {
  id: 'jat-haveli',
  name: 'Garden house of the Jat years',
  style: 'Jat, late Mughal',
  date: 'c. 1765',
  summary:
    'The town was burnt and plundered in 1757, and the Jat rajas of Bharatpur and Deeg held the country in the years that followed. One of their officers has a house in the manner of their palaces: a long front of buff stone, open to a garden through cusped arches on paired columns, with a tank and fountains before it. ' +
    'Two stone eaves run one above the other, and a curved bangla roof, a shape taken long before from the thatched huts of Bengal, crowns the middle. ' +
    'The splendour is one range deep: behind it the family’s courts are plain plastered brick. It keeps the Mughal garden and eaves, but the arches are lighter and the lines curve.',
  materials: ['buff sandstone from the Bharatpur quarries', 'small bricks in lime mortar', 'burnished lime plaster', 'timber doors', 'water led in clay pipes'],
  modelledOn:
    'Gopal Bhavan in the palace garden at Deeg, built for Raja Suraj Mal of Bharatpur or soon after his death in 1763 (sources give dates from about 1760 to 1772), at perhaps a third of its size. The cusped arches, double eaves and curved roofs come from the palace, though at Gopal Bhavan the curved roofs cover small pavilions at either side, not the middle; the gate, the arrangement before the house and the plastered courts are generic',
  influences: ['charbagh'],
  lookFor: [
    { label: 'Cusped arches', note: 'The curve of each arch is broken into small lobes. Shah Jahan’s builders made the shape courtly in the 1600s; by now every rich house wants it.', at: [0, 5.1, 5.0] },
    { label: 'Paired columns', note: 'Slender stone columns stand two by two, so the hall behind is almost all opening.', at: [1.75, 3.0, 5.0] },
    { label: 'Double eaves', note: 'Two stone eaves run one above the other. The gap between them casts a second line of shadow. It is a mark of the palace at Deeg.', at: [-10.5, 6.8, 4.6] },
    { label: 'Bangla roof', note: 'A roof with a bowed ridge and drooping eaves, copied in stone from bent bamboo and thatch.', at: [0, 12.2, 1.9] },
    { label: 'Tank with fountains', note: 'At Deeg the jets work by the weight of water from a cistern set high up. Bullocks used to fill it, which was slow, so the fountains played only on special days.', at: [0, 1.5, 14.6] },
  ],
  build(b) {
    const buff = b.pick([P.buffSandstone, tint(P.buffSandstone, 0.02), tint(P.buffSandstone, -0.02)]);
    const light = tint(buff, 0.06), deep = tint(buff, -0.08), lime = mix(P.chunam, P.limewashOld, 0.35);
    const party = mix(P.limewashOld, P.lakhauri, 0.3), roof = mix(P.dungFloor, P.limewashOld, 0.5);
    const shade = tint(buff, -0.2), water = mix(P.water, P.algaeGreen, 0.25), wet = { mat: 'glass' as const, jitter: false };
    const X = 17;

    // ---- the garden wall and its gate
    slab(b, rect(-X + 0.4, X - 0.4, 4, 22.8), 0, 0.06, P.grass);
    b.sym((s) => {
      for (const r of [s > 0 ? rect(2.6, X, 22.7, 23.2) : rect(-X, -2.6, 22.7, 23.2), s > 0 ? rect(X - 0.4, X, 3, 22.7) : rect(-X, -X + 0.4, 3, 22.7)]) {
        slab(b, r, 0, 2.3, party);
        slab(b, rect(r.x0 - 0.08, r.x1 + 0.08, r.z0 - 0.08, r.z1 + 0.08), 2.3, 0.15, buff, { soffit: true });
        solid(b, r);
      }
      for (const x of linspace(4, 5, 15)) niche(b, [s * x, 0.35, 23.2], '+z', 2.3, 1.75, 1.7, 1.45, buff, tint(party, -0.05));
      kiosk(b, [s * (X - 0.75), 2.45, 22.4], 1.5, 2.4, buff, light);
      b.box(1.5, 2.45, 1.5, buff, { at: [s * (X - 0.75), 0, 22.4] });
    });
    b.archway(5.2, 4.9, buff, { at: [0, 0, 22.85], shape: 'cusped', t: 0.7, open: 2.6, openH: 3.7, frame: light, spandrel: light, boss: deep });
    b.sym((s) => solid(b, s > 0 ? rect(1.3, 2.6, 22.4, 23.3) : rect(-2.6, -1.3, 22.4, 23.3)));
    b.sym((s) => b.box(0.12, 2.9, 1.25, P.oakDark, { at: [s * 1.24, 0.05, 21.9] }));
    b.chhajja(5.2, 0.55, light, { at: [0, 4.75, 22.85], d: 0.7, spacing: 0 });
    b.banglaRoof(4.4, 0.8, 0.95, light, { at: [0, 4.9, 22.85], overhang: 0.2, droop: 0.5, finials: 0, segs: 6, wall: buff });
    b.sym((s) => oilLamp(b, [s * 1.75, 2.0, 23.35], 2.8));

    // ---- walks, beds and the tank with its line of jets
    for (const r of [rect(-1.5, 1.5, 19.0, 22.5), rect(-9.4, 9.4, 18.2, 19.4), rect(-9.4, 9.4, 9.4, 10.8), rect(-9.4, -8.0, 10.8, 18.2), rect(8.0, 9.4, 10.8, 18.2), rect(-1.8, 1.8, 7.6, 9.4)]) slab(b, r, 0.02, 0.12, deep);
    b.sym((s) => {
      b.box(15.0, 0.55, 0.5, light, { at: [0, 0, 14.5 + s * 3.0] });
      b.box(0.5, 0.55, 5.5, light, { at: [s * 7.25, 0, 14.5] });
      b.lasting(() => {
        b.box(4.4, 0.18, 8.6, P.leafDark, { at: [s * 12.8, 0.03, 14.5] });
        b.box(2.8, 0.24, 3.2, P.marigold, { at: [s * 12.8, 0.03, 16.6] });
        b.box(2.8, 0.24, 3.2, P.sindoor, { at: [s * 12.8, 0.03, 12.4] });
      });
      for (const z of [11.2, 14.5, 18.3]) gardenTree(b, [s * 15.6, 0, z], 4.2);
      for (const z of [10.1, 18.9]) gardenTree(b, [s * 10.6, 0, z], 3.4, P.leaf);
      gardenTree(b, [s * 5.2, 0, 21.0], 3.6);
    });
    b.box(14.0, 0.34, 5.5, water, { at: [0, 0, 14.5], ...wet });
    for (const x of linspace(5, -5.2, 5.2)) {
      b.box(0.3, 0.5, 0.3, light, { at: [x, 0, 14.5] });
      b.loose(() => b.lathe([[0.03, 0], [0.05, 0.7], [0.16, 1.15], [0.2, 0.95]], 0xdcebee, { at: [x, 0.5, 14.5], segs: 5, jitter: false }));
    }
    b.collider(15, 6.5, { at: [0, 0, 14.5] });

    // ---- the terrace and the long front
    const Y = 0.9, H = 5.2, zw = 3.4, zc = 4.6, top = Y + H;
    slab(b, rect(-X, X, -4, 3.2), 0, Y, buff);
    slab(b, rect(-X + 0.35, X - 0.35, 3.2, 7.2), 0, Y, buff);
    slab(b, rect(-X + 0.35, X - 0.35, 7.0, 7.26), Y - 0.16, 0.16, light, { soffit: true });
    lozenges(b, 28, 0.42, 28, light, [0, 0.2, 7.2]);
    b.deck(X * 2, 11.2, Y, { at: [0, 0, 1.6] });
    b.sym((s) => b.stairs(2.4, Y, 1.4, 5, light, { at: [s * 4.4, 0, 7.9] }));
    slab(b, rect(-X, X, -4, -3.5), Y, H, lime);
    solid(b, rect(-X, X, -4, -3.5));
    b.sym((s) => {
      slab(b, s > 0 ? rect(X - 0.5, X, -3.5, zw) : rect(-X, -X + 0.5, -3.5, zw), Y, H, party);
      solid(b, s > 0 ? rect(X - 0.5, X, -3.5, zw) : rect(-X, -X + 0.5, -3.5, zw));
      // wing: four cusped openings, a pair of columns at every pier
      const cx = s * 11.25;
      arches(b, 11.5, H, 4, 2.2, 4.1, 0.45, buff, [cx, Y, zw - 0.25], '+z', 'cusped');
      const px = linspace(5, cx - 5.5, cx + 5.5);
      pairs(b, px, Y, zw + 0.12, 3.0, 0.1, 0.36, light);
      for (const x of linspace(4, cx - 4.31, cx + 4.31)) lozenges(b, 1.9, 0.3, 4, light, [x, Y + 4.35, zw - 0.02]);
      // doors in the back wall seen through the arches
      for (const x of linspace(4, cx - 4.31, cx + 4.31)) niche(b, [x, Y, -3.5], '+z', 1.9, 3.1, 1.1, 2.3, tint(lime, -0.04), P.oakDark);
      // the two eaves
      b.chhajja(11.7, 1.05, light, { at: [cx, top - 0.35, zw], spacing: 1.44, bracketH: 0.55, bracketForm: 'strut' });
      b.chhajja(11.7, 0.7, light, { at: [cx, top + 0.45, zw], spacing: 0 });
      slab(b, rect(cx - 5.75, cx + 5.75, -4, zw), top - 0.1, 0.8, buff, { soffit: true });
      slab(b, rect(cx - 5.6, cx + 5.6, -3.9, zw - 0.1), top + 0.7, 0.05, roof);
      parapet(b, rect(cx - 5.75, cx + 5.75, -4, zw), top + 0.7, 0.75, buff, { t: 0.22, skip: s > 0 ? ['-x'] : ['+x'] });
      lozenges(b, 11.2, 0.45, 14, light, [cx, top + 0.85, zw]);
      // a kiosk at each end of the roof, and the oil lamps in the hall
      kiosk(b, [s * 15.3, top + 0.72, 1.7], 2.5, 3.9, buff, light);
      oilLamp(b, [s * 9, Y + 1.8, -3.35], 3.4, Y);
      oilLamp(b, [s * 5.5, Y + 2.2, zc + 0.35], 3, Y);
    });

    // ---- the middle: three wide arches on coupled columns, an upper room under a bangla roof
    arches(b, 11, H, 3, 2.75, 4.45, 0.5, buff, [0, Y, zc - 0.25], '+z', 'cusped');
    pairs(b, linspace(4, -5.35, 5.35), Y, zc + 0.14, 3.2, 0.13, 0.42, light);
    for (const x of [-3.6, 0, 3.6]) lozenges(b, 2.8, 0.34, 6, light, [x, Y + 4.62, zc - 0.02]);
    b.sym((s) => slab(b, s > 0 ? rect(5.2, 5.6, zw - 0.4, zc) : rect(-5.6, -5.2, zw - 0.4, zc), Y, H, buff));
    for (const x of [-3.5, 0, 3.5]) niche(b, [x, Y, -3.5], '+z', 2.4, 3.6, 1.5, 2.8, light, P.oakDark, 'cusped');
    slab(b, rect(-5.6, 5.6, -4, zc), top - 0.1, 0.8, buff, { soffit: true });
    b.chhajja(11.2, 1.25, light, { at: [0, top - 0.35, zc], spacing: 1.85, bracketH: 0.6, bracketForm: 'strut' });
    b.chhajja(11.2, 0.8, light, { at: [0, top + 0.45, zc], spacing: 0 });
    lozenges(b, 11, 0.4, 14, light, [0, top + 0.72, zc - 0.12]);
    const uy = top + 0.7, uh = 2.7, u0 = -2.2, u1 = 2.9;
    slab(b, rect(-5.5, 5.5, zc - 0.25, zc - 0.05), uy, 0.75, buff);
    b.box(9.2, uh, u1 - u0, buff, { at: [0, uy, (u0 + u1) / 2] });
    for (const x of [-3, 0, 3]) {
      niche(b, [x, uy, u1], '+z', 2.5, 2.5, 1.7, 2.15, light, P.windowDark, 'cusped');
      if (x) b.jali(1.7, 0.75, light, { at: [x, uy, u1 + 0.08], pattern: 'diagonal', backing: null, cell: 0.24, border: 0.05 });
      niche(b, [x, uy + 0.3, u0], '-z', 1.8, 2.0, 1.1, 1.6, light, P.windowDark, 'cusped');
    }
    b.sym((s) => niche(b, [s * 4.6, uy, 0.4], s > 0 ? '+x' : '-x', 1.8, 2.3, 1.1, 1.95, light, P.oakDark, 'cusped'));
    pairs(b, [-4.45, -1.5, 1.5, 4.45], uy, u1 + 0.16, 2.0, 0.09, 0.3, light);
    b.chhajja(9.2, 0.85, light, { at: [0, uy + uh, (u0 + u1) / 2], d: u1 - u0, spacing: 0 });
    b.banglaRoof(9.2, u1 - u0, 2.2, light, { at: [0, uy + uh, (u0 + u1) / 2], overhang: 0.35, droop: 1.0, bow: 0.55, segs: 8, wall: buff, finials: 3 });

    // ---- the plastered courts behind: one for the men's business, one for the women
    const hb = 4.2, x1 = 11.4, zb = -22.8, zi = -17.6;
    slab(b, rect(-X, X, zi, -4), 0, 0.1, P.dungFloor);
    b.sym((s) => {
      range(b, s > 0 ? rect(x1, X, zi, -4) : rect(-X, -x1, zi, -4), 0, hb, lime, { roof, rail: 0.75 });
      slab(b, s > 0 ? rect(X, X + 0.1, zb, -4) : rect(-X - 0.1, -X, zb, -4), 0, hb + 0.75, party);
      slab(b, s > 0 ? rect(X, X + 0.1, -4, zw) : rect(-X - 0.1, -X, -4, zw), 0, top + 0.7, party);
      const f = s > 0 ? '-x' : '+x';
      for (const z of [-15.6, -12.2, -8.8, -5.8]) niche(b, [s * x1, 0.1, z], f, 1.7, 2.8, 1.0, 2.1, tint(lime, 0.03), P.oakDark, 'cusped');
      b.chhajja(13.4, 0.7, buff, { at: [s * x1, hb - 0.3, -10.8], facing: f, spacing: 0 });
      for (const x of [2.9, 6.2, 9.4]) niche(b, [s * x, 0.1, zi], '+z', 1.7, 2.8, 1.0, 2.1, tint(lime, 0.03), P.oakDark, 'cusped');
      for (const x of [3, 7, 11, 15]) b.panel(0.6, 0.8, P.windowDark, { at: [s * x, 2.5, zb], facing: '-z', depth: 0.03 });
      for (const x of [2.6, 6.2, 9.6]) door(b, [s * x, 0.1, -4], '-z', 1.0, 2.0, tint(lime, 0.03));
    });
    range(b, rect(-X, X, zb, zi), 0, hb, lime, { roof, rail: 0.75 });
    slab(b, rect(-X, X, zb - 0.1, zb), 0, hb + 0.75, party);
    door(b, [9, 0, zb - 0.1], '-z', 1.1, 2.0, buff);
    b.chhajja(22.6, 0.7, buff, { at: [0, hb - 0.3, zi], spacing: 0 });
    slab(b, rect(-0.2, 0.2, zi, -4), 0, 3.0, lime);
    slab(b, rect(-0.3, 0.3, zi, -4), 3.0, 0.14, buff, { soffit: true });
    solid(b, rect(-0.2, 0.2, zi, -4));
    b.sym((s) => door(b, [s * 0.2, 0.1, -8], s > 0 ? '+x' : '-x', 1.0, 1.95, buff));
    flight(b, [10.8, 0.1, -10.6], '-z', 1.1, hb, 5.6, tint(lime, -0.05));
    range(b, rect(-X, -9.6, zb, zi), hb + 0.05, 3.2, lime, { roof, rail: 0.6, collide: false });
    for (const z of [-21.4, -19]) niche(b, [-9.6, hb + 0.1, z], '+x', 1.6, 2.4, 1.0, 1.9, buff, P.oakDark, 'cusped');
    b.panel(0.9, 1.2, P.windowDark, { at: [-13.4, hb + 1.1, zi], facing: '+z', depth: 0.04 });
    stairHead(b, [13.6, hb + 0.05, -20.6], 2.4, 2.6, 2.1, lime, '-x');
    well(b, [-7.4, 0.1, -13.4], 0.85, buff);
    pots(b, [-5.2, 0.1, -14.2], 4);
    gardenTree(b, [-4.2, 0.1, -8.4], 4.8, P.leaf);
    b.box(0.8, 1.0, 0.8, buff, { at: [5.2, 0.1, -10.6] });
    b.lasting(() => b.blob(0.42, P.leaf, { at: [5.2, 1.4, -10.6], detail: 0 }));
    b.box(1.8, 0.16, 1.8, buff, { at: [5.2, 0.05, -10.6] });
  },
};
