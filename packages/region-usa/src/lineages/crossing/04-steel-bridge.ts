import { P, tint, mix, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { END, FOOT, hump, band, steps, bar, cutwaterPier, soup, boxSoup } from './shared';

/** An electric street light: a fluted iron standard with a white globe. */
function streetLight(b: Builder, at: Vec3, iron: number): void {
  b.group({ at }, () => {
    b.lathe([[0.2, 0], [0.12, 0.4], [0.06, 3.3], [0.1, 3.4], [0.0001, 3.45]], iron, { segs: 6 });
    b.sphere(0.24, P.porcelainEnamel, { at: [0, 3.65, 0], segs: 6 });
  });
}

export const steelBridge: BuildingDef = {
  id: 'steel-bridge',
  name: 'Steel cantilever bridge',
  style: 'Gilded Age engineering',
  date: '1896',
  summary:
    'The covered bridge, nearly ninety years old, is too narrow for the electric trolley, so the bridge company pulls it down and puts up steel. ' +
    'It looks like a suspension bridge, its chains of eyebars slung over two tall towers, but it is a cantilever truss: each tower carries an arm reaching out over the river and an arm reaching back to the bank, and a short span hangs between the two river arms. The eyebars carry the pull, the stiff riveted posts the push. ' +
    'Ornament is part of the commission: finials on the towers, a gilded shield and plaque over the road, electric lights, sidewalks outside the trusses. The trolley track runs down the middle of the roadway.',
  materials: ['steel eyebars and riveted members', 'cut stone piers and abutments', 'timber deck', 'cast iron', 'gilding'],
  modelledOn:
    'The Northampton Street Bridge between Easton and Phillipsburg (James Madison Porter III, built by the Union Bridge Company, 1895 to 1896): a cantilever eyebar truss of 125, 300 and 125 feet dressed as a suspension bridge, with finialled towers on stone piers. Much shortened here; the colour and details are simplified',
  lookFor: [
    { label: 'Eyebar chain', note: 'Flat steel bars with an eye forged at each end, pinned together link by link; here they form the top of a truss, not a cable.', at: [3.7, 4.6, -4.4] },
    { label: 'Tower with finials', note: 'Each tower stands on a stone pier and carries the chains over its top; spiky finials make it look taller and lighter.', at: [3.7, 11.3, 8.0] },
    { label: 'Cantilever arms', note: 'Posts and diagonals tie the chain to the bottom chord, so each half is a stiff truss balanced on its tower, with a short span hung between the two halves.', at: [-3.7, 2.6, -2.0] },
    { label: 'Trolley track', note: 'Electric streetcars ran across the bridge between the two towns, on rails set in the middle of the road.', at: [0, 0.6, 5.0] },
    { label: 'Coat of arms', note: 'A gilded shield crowns the girder over the road, above a plaque for the bridge company’s first hundred years, 1795 to 1895. On the real bridge the shield stands between gilded figures of Liberty and Prosperity; the horses and eagle here are borrowed from the arms of Pennsylvania.', at: [0, 10.4, 8.2] },
  ],
  build(b) {
    b.noCollide();
    const crown = 0.5;
    const f = hump(crown);
    b.deck(11.0, 34, crown, { yEnds: 0 });

    const steel = b.variant === 0 ? mix(tint(P.shutterGreen, 0.22), P.steel, 0.3) : b.pick([mix(tint(P.shutterGreen, 0.22), P.steel, 0.3), mix(P.steel, P.white, 0.25)]);
    const steelD = tint(steel, -0.08);
    const iron = P.castIron;
    const stone = mix(P.brownstone, P.fieldstone, 0.45);
    const TX = 3.7; // truss planes
    const ZT = 8.0; // towers
    const ZA = 15.6; // ends of the trusses, at the anchorages
    const YT = f(ZT) + 9.2; // the chains pass over the towers here
    const bot = (z: number) => f(z) - 0.55;
    const girderTop = (z: number) => f(z) + 0.2;
    const chain = (z: number): number => {
      const a = Math.abs(z);
      if (a <= ZT) return f(z) + 1.4 + (YT - f(ZT) - 1.4) * (a / ZT) ** 2;
      const t = (a - ZT) / (ZA - ZT);
      return YT + (f(ZA) + 0.7 - YT) * t - 0.45 * Math.sin(Math.PI * t);
    };
    // panel points: eight panels between the towers, four in each side span
    const nodes = [...steps(4, -ZA, -ZT), ...steps(8, -ZT, ZT).slice(1, -1), ...steps(4, ZT, ZA)];

    // -------------------------------------------------------- piers and abutments
    for (const z of [-ZT, ZT]) {
      cutwaterPier(b, { z, len: 2 * TX + 1.6, thick: 2.6, nose: 1.4, y0: FOOT, h: bot(z) - 0.35 - FOOT, color: stone });
      cutwaterPier(b, { z, len: 2 * TX + 1.4, thick: 2.2, nose: 1.2, y0: bot(z) - 0.35, h: 0.35, color: tint(stone, 0.08) });
      for (const y of [-1.9, -1.3, -0.7]) b.box(2 * TX + 1.64, 0.04, 2.64, tint(stone, -0.1), { at: [0, y, z], jitter: false });
    }
    b.sym((s) => {
      const z0 = 11.4;
      b.box(2 * TX + 4.4, bot(ZA) - 0.1 - FOOT, END - z0, stone, { at: [0, FOOT, s * ((z0 + END) / 2)] });
      for (const y of [-1.9, -1.3]) b.box(2 * TX + 4.44, 0.04, 0.04, tint(stone, -0.1), { at: [0, y, s * z0], jitter: false });
    });

    // -------------------------------------------------------- the two trusses
    b.sym((k) => {
      const x = k * TX;
      // bottom chord: a riveted girder along the deck edge
      band(b, x, 0.4, -ZA - 0.3, ZA + 0.3, bot, girderTop, steel, 16);
      band(b, x + k * 0.21, 0.04, -ZA - 0.3, ZA + 0.3, (z) => girderTop(z) - 0.12, girderTop, steelD, 16, false);
      // the eyebar chains: a pair of flat bars in each panel, pinned at every node
      for (let i = 0; i < nodes.length - 1; i++) {
        const za = nodes[i];
        const zb = nodes[i + 1];
        bar(b, [x, chain(za), za], [x, chain(zb), zb], 0.3, 0.34, steel);
      }
      for (const z of nodes) b.log(0.13, 0.4, steelD, { at: [x, chain(z) - 0.13, z], segs: 6 });
      // posts from the bottom chord to the chain, capped with a small finial, and crossed diagonals
      for (const z of nodes) {
        if (Math.abs(Math.abs(z) - ZT) < 0.1) continue; // the tower stands there
        const y1 = chain(z);
        b.box(0.2, y1 - girderTop(z) + 0.3, 0.28, steel, { at: [x, girderTop(z), z] });
        b.cone(0.1, 0.45, steelD, { at: [x, y1 + 0.3, z], segs: 4 });
      }
      for (let i = 0; i < nodes.length - 1; i++) {
        const za = nodes[i];
        const zb = nodes[i + 1];
        if (chain(za) - girderTop(za) < 0.9 && chain(zb) - girderTop(zb) < 0.9) continue;
        bar(b, [x, girderTop(za), za], [x, chain(zb) - 0.15, zb], 0.07, 0.12, steelD);
        bar(b, [x, chain(za) - 0.15, za], [x, girderTop(zb), zb], 0.07, 0.12, steelD);
      }
      // pin joints where the short suspended span hangs from the two river arms
      b.sym((s) => b.box(0.5, 0.5, 0.12, steelD, { at: [x, bot(s * 1.0) + 0.1, s * 1.0] }));
    });

    // -------------------------------------------------------- the towers
    b.sym((s) => {
      const zt = s * ZT;
      const y0 = bot(zt);
      b.sym((k) => {
        const x = k * TX;
        // two legs of laced channels, braced to each other, with a finial on each
        for (const dz of [-0.85, 0.85]) {
          b.box(0.42, YT + 0.35 - y0, 0.42, steel, { at: [x, y0, zt + dz] });
          b.box(0.56, 0.18, 0.56, steelD, { at: [x, YT + 0.35, zt + dz] });
          b.cone(0.2, 1.9, steel, { at: [x, YT + 0.53, zt + dz], segs: 4 });
          b.sphere(0.1, steelD, { at: [x, YT + 2.45, zt + dz], segs: 6 });
        }
        const tiers = steps(3, girderTop(zt), YT);
        for (let i = 0; i < tiers.length - 1; i++) {
          bar(b, [x, tiers[i], zt - 0.85], [x, tiers[i + 1], zt + 0.85], 0.08, 0.14, steelD);
          bar(b, [x, tiers[i], zt + 0.85], [x, tiers[i + 1], zt - 0.85], 0.08, 0.14, steelD);
          b.box(0.2, 0.16, 1.7, steelD, { at: [x, tiers[i + 1] - 0.08, zt] });
        }
        // the saddle over which the chains pass
        b.box(0.6, 0.35, 1.9, steelD, { at: [x, YT - 0.2, zt] });
      });
      // the lattice girder across the road at the top, and a strut with knee braces below it
      const g0 = YT - 1.0;
      for (const y of [g0, YT - 0.2]) b.box(2 * TX, 0.2, 0.3, steel, { at: [0, y, zt] });
      const xs = steps(6, -TX + 0.2, TX - 0.2);
      for (let i = 0; i < xs.length - 1; i++) {
        bar(b, [xs[i], g0 + 0.2, zt], [xs[i + 1], YT - 0.2, zt], 0.07, 0.1, steelD);
        bar(b, [xs[i], YT - 0.2, zt], [xs[i + 1], g0 + 0.2, zt], 0.07, 0.1, steelD);
      }
      const st = f(zt) + 6.4;
      b.box(2 * TX, 0.26, 0.26, steel, { at: [0, st, zt] });
      b.sym((k) => bar(b, [k * (TX - 1.3), st, zt], [k * TX, st - 1.2, zt], 0.12, 0.12, steelD));
      // the gilded arms over the road, and the plaque
      b.group({ at: [0, YT, zt] }, () => {
        // a shield, two rearing horses as supporters, and an eagle with spread wings
        b.extrude([[-0.5, 0.15], [0.5, 0.15], [0.5, 0.75], [0.35, 0.95], [-0.35, 0.95], [-0.5, 0.75]], 0.12, P.gold);
        b.sym((k) => {
          b.extrude([[0, 0], [0.22, 0], [0.18, 0.45], [0.38, 0.8], [0.3, 0.92], [0.05, 0.62]], 0.1, P.gold, { at: [k * 0.55, 0, 0], rotY: k > 0 ? 0 : Math.PI });
          b.beam([0, 1.12, 0], [k * 0.55, 1.32, 0], 0.4, 0.06, P.gold);
        });
        b.box(0.18, 0.28, 0.12, P.gold, { at: [0, 0.95, 0] });
      });
      b.panel(1.2, 0.5, mix(P.gold, P.cream, 0.4), { at: [0, g0 + 0.24, zt + s * 0.16], facing: s > 0 ? '+z' : '-z' });
    });

    // -------------------------------------------------------- roadway, trolley track and sidewalks
    const deckTop = (z: number) => f(z);
    const beams: number[] = [];
    for (const z of steps(14, -ZA, ZA)) boxSoup(beams, -TX - 1.9, TX + 1.9, bot(z) + 0.05, f(z) - 0.22, z - 0.1, z + 0.1);
    soup(b, beams, steelD);
    band(b, 0, 2 * TX - 0.4, -END, END, (z) => f(z) - 0.22, deckTop, mix(P.oakSilver, P.asphalt, 0.35), 16);
    b.sym((k) => band(b, k * 0.72, 0.08, -END, END, deckTop, (z) => deckTop(z) + 0.03, P.steel, 24, false));
    b.sym((k) => {
      const xs = k * (TX + 1.05);
      band(b, xs, 1.7, -END, END, (z) => f(z) - 0.2, (z) => f(z) + 0.12, P.paving, 16);
      // brackets under the sidewalk
      for (const z of steps(8, -ZA, ZA)) bar(b, [k * (TX + 0.2), bot(z) + 0.1, z], [k * (TX + 1.85), f(z) - 0.2, z], 0.1, 0.12, steelD);
      // an iron railing along the outer edge
      const rx = k * (TX + 1.9);
      const posts: number[] = [];
      for (const z of steps(22, -END + 0.6, END - 0.6)) boxSoup(posts, rx - 0.03, rx + 0.03, f(z) + 0.1, f(z) + 1.15, z - 0.03, z + 0.03);
      soup(b, posts, iron);
      band(b, rx, 0.09, -END + 0.6, END - 0.6, (z) => f(z) + 1.1, (z) => f(z) + 1.2, iron, 16, false);
      band(b, rx, 0.05, -END + 0.6, END - 0.6, (z) => f(z) + 0.55, (z) => f(z) + 0.6, iron, 16, false);
      band(b, rx, 0.05, -END + 0.6, END - 0.6, (z) => f(z) + 0.2, (z) => f(z) + 0.25, iron, 16, false);
      // street lights at the towers and at the ends
      for (const z of [-15.8, -ZT - 1.6, ZT + 1.6, 15.8]) streetLight(b, [rx - k * 0.2, f(z) + 0.12, z], iron);
      // ornamental end posts where the trusses come down to the abutments
      b.sym((s) => {
        const z = s * (ZA + 0.25);
        b.box(0.7, 2.2, 0.7, steel, { at: [k * TX, f(z) - 0.1, z] });
        b.box(0.86, 0.2, 0.86, steelD, { at: [k * TX, f(z) + 2.1, z] });
        b.cone(0.3, 0.9, steel, { at: [k * TX, f(z) + 2.3, z], segs: 4 });
      });
    });
  },
};
