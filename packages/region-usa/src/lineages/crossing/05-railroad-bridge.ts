import { P, tint, mix, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { END, FOOT, GAUGE, BANK, steps, bar, cutwaterPier, soup, boxSoup } from './shared';

/** A riveted member from p0 to p1 with a flat cover plate on top (chords and end posts). */
function member(b: Builder, p0: Vec3, p1: Vec3, w: number, h: number, color: number): void {
  b.beam(p0, p1, w, h, color);
}

/** A trail bench of timber slats on two iron ends, facing local +Z. */
function bench(b: Builder, at: Vec3, rotY: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.sym((k) => b.box(0.06, 0.45, 0.5, P.iron, { at: [k * 0.75, 0, 0], jitter: false }));
      b.box(1.7, 0.06, 0.48, P.cedar, { at: [0, 0.45, 0], jitter: false });
      b.box(1.7, 0.35, 0.05, P.cedar, { at: [0, 0.6, -0.25], rot: [-0.15, 0, 0], jitter: false });
    });
  });
}

export const railroadBridge: BuildingDef = {
  id: 'railroad-bridge',
  name: 'Railroad truss bridge',
  style: 'Railroad engineering',
  date: '1903',
  summary:
    'A branch railroad, built to bring coal, iron ore and farm freight to the main line, crosses the river on a single steel span between two stone piers. ' +
    'It is a through truss of the Parker type: the train runs between two deep trusses whose top chords are bent into a polygon, deeper in the middle where the bending is greatest, braced to each other overhead. ' +
    'By about 1900 railroads had given up pinned joints for riveted ones, so every member is fastened to its neighbours by gusset plates and hundreds of hot rivets: heavier, but stiffer under pounding locomotives. ' +
    'Nothing is ornamental. The steel was painted black; untended, it has gone to rust.',
  materials: ['riveted steel', 'cut stone piers', 'oak ties', 'steel rails'],
  revisions: [
    {
      year: 2013,
      note:
        'The branch lost its last trains in the 1980s, when the railroads shed their little-used lines, and the bridge stood idle for a generation. In 2013 it reopened as part of a rail trail: the rails and ties were lifted and the bridge given a timber deck and railings for walkers and cyclists, while the old steel was left as it was.',
    },
  ],
  lookFor: [
    { label: 'Parker through truss', note: 'Two trusses with polygonal top chords, deepest at mid-span, and the track running between them.', at: [-2.6, 7.4, 0] },
    { label: 'Portal bracing', note: 'A braced frame between the sloping end posts keeps the two trusses square; trains pass beneath it.', at: [0, 5.7, -7.45] },
    { label: 'Riveted gusset plate', note: 'Flat steel plates at every joint, with the members riveted to them, in place of the pins of earlier bridges.', at: [2.9, -0.5, -3.6] },
    { label: 'Stone pier', note: 'The span rests on two cut-stone piers with pointed cutwaters standing at the water’s edge.', at: [-3.9, -0.95, 10.8] },
    { label: 'Deck', note: 'Open timber ties once carried the rails on steel stringers over the water; after 2013 a plank deck and railings for the trail.', at: [0.6, 0.6, 5.0] },
  ],
  build(b) {
    b.noCollide();
    b.deck(4.0, 34, 0, { yEnds: 0 });
    const rust = mix(P.rust, P.rustDark, 0.25);
    const rustD = P.rustDark;
    const rustL = tint(P.rust, 0.05);
    const stone = mix(P.fieldstone, P.brownstone, 0.3);

    const TX = 2.6; // truss planes
    const ZP = 10.8; // bearings on the piers
    const YB = -0.75; // bottom chord
    const nodes = steps(6, -ZP, ZP);
    const topY = (z: number): number => {
      const a = Math.abs(z);
      if (a > 7.2 + 1e-6) return YB + ((ZP - a) / 3.6) * (6.2 - YB);
      return a > 3.6 + 1e-6 ? 6.2 + ((7.2 - a) / 3.6) * 0.6 : 6.8 + ((3.6 - a) / 3.6) * 0.3;
    };
    const tops = nodes.slice(1, -1);

    // -------------------------------------------------------- piers and abutments
    b.sym((s) => {
      cutwaterPier(b, { z: s * ZP, len: 2 * TX + 1.2, thick: 2.0, nose: 1.1, y0: FOOT, h: -1.12 - FOOT, color: stone });
      cutwaterPier(b, { z: s * ZP, len: 2 * TX + 1.4, thick: 2.2, nose: 1.2, y0: -1.12, h: 0.14, color: tint(stone, 0.08) });
      for (const y of [-2.0, -1.5]) b.box(2 * TX + 1.24, 0.04, 2.04, tint(stone, -0.1), { at: [0, y, s * ZP], jitter: false });
      // bearings
      b.sym((k) => b.box(0.7, 0.12, 0.8, rustD, { at: [k * TX, -0.98, s * ZP] }));
      // abutment at the top of the bank, carrying the short approach girders
      b.box(4.6, -0.95 - FOOT, 1.2, stone, { at: [0, FOOT, s * (BANK + 0.8)] });
      b.box(4.6, 0.95, 2.0, stone, { at: [0, -0.95, s * (BANK + 2.4)] });
      b.sym((k) => b.box(0.6, -FOOT, 3.2, stone, { at: [k * 2.6, FOOT, s * (BANK + 1.6)] }));
      // approach girders from pier to abutment
      b.sym((k) => {
        b.box(0.08, 0.84, BANK + 1.3 - ZP, rust, { at: [k * 0.95, -0.84, s * ((ZP + BANK + 1.3) / 2)] });
        for (const y of [-0.87, -0.02]) b.box(0.36, 0.05, BANK + 1.3 - ZP, rustD, { at: [k * 0.95, y, s * ((ZP + BANK + 1.3) / 2)] });
      });
    });

    // -------------------------------------------------------- the trusses
    const gus: number[] = [];
    b.sym((k) => {
      const x = k * TX;
      // bottom chord: pairs of riveted channels, panel to panel
      for (const dx of [-0.13, 0.13]) b.box(0.12, 0.32, 2 * ZP + 0.4, rust, { at: [x + dx, YB - 0.16, 0] });
      // end posts and top chord, as one polygon
      const poly: Vec3[] = [[x, YB, -ZP], ...tops.map((z) => [x, topY(z), z] as Vec3), [x, YB, ZP]];
      for (let i = 0; i < poly.length - 1; i++) {
        member(b, poly[i], poly[i + 1], 0.46, 0.42, rust);
        // cover plate along the top
        const a = poly[i];
        const c = poly[i + 1];
        member(b, [a[0], a[1] + 0.23, a[2]], [c[0], c[1] + 0.23, c[2]], 0.56, 0.04, rustL);
      }
      // verticals and diagonals (Pratt pattern: the diagonals lean down toward mid-span), with counters in the middle
      for (const z of tops) b.box(0.26, topY(z) - YB - 0.2, 0.3, rust, { at: [x, YB + 0.1, z] });
      for (let i = 1; i < nodes.length - 2; i++) {
        const za = nodes[i];
        const zb = nodes[i + 1];
        const outerA = Math.abs(za) > Math.abs(zb);
        const [zt, zbot] = outerA ? [za, zb] : [zb, za];
        bar(b, [x, topY(zt) - 0.2, zt], [x, YB + 0.1, zbot], 0.1, 0.24, rustD);
        if (Math.abs(za) < 3.7 && Math.abs(zb) < 3.7) {
          bar(b, [x, topY(zbot) - 0.2, zbot], [x, YB + 0.1, zt], 0.07, 0.16, rustD);
        }
      }
      // gusset plates at every joint, either face of the truss
      for (const z of nodes) for (const f of [-1, 1]) boxSoup(gus, x + f * 0.24 - 0.015, x + f * 0.24 + 0.015, YB - 0.35, YB + 0.35, z - 0.45, z + 0.45, true);
      for (const z of tops) for (const f of [-1, 1]) boxSoup(gus, x + f * 0.24 - 0.015, x + f * 0.24 + 0.015, topY(z) - 0.5, topY(z) + 0.15, z - 0.5, z + 0.5, true);
    });
    soup(b, gus, rustL, true);

    // overhead: struts between the top chords at each node and crossed lateral rods between them
    for (const z of tops) b.box(2 * TX, 0.3, 0.22, rust, { at: [0, topY(z) - 0.15, z] });
    for (let i = 1; i < tops.length; i++) {
      const za = tops[i - 1];
      const zb = tops[i];
      bar(b, [-TX, topY(za), za], [TX, topY(zb), zb], 0.08, 0.08, rustD);
      bar(b, [TX, topY(za), za], [-TX, topY(zb), zb], 0.08, 0.08, rustD);
    }
    // portals: a braced plate frame between the end posts, at each end
    b.sym((s) => {
      const z0 = s * 7.45;
      const y0 = topY(7.45);
      b.box(2 * TX, 0.55, 0.12, rust, { at: [0, y0 - 0.95, z0] });
      b.box(2 * TX, 0.18, 0.12, rust, { at: [0, y0 - 0.1, z0] });
      const xs = steps(6, -TX + 0.2, TX - 0.2);
      for (let i = 0; i < xs.length - 1; i++) {
        bar(b, [xs[i], y0 - 0.4, z0], [xs[i + 1], y0 - 0.1, z0], 0.06, 0.08, rustD);
        bar(b, [xs[i], y0 - 0.1, z0], [xs[i + 1], y0 - 0.4, z0], 0.06, 0.08, rustD);
      }
      b.sym((k) => bar(b, [k * (TX - 1.0), y0 - 0.95, z0], [k * TX, y0 - 2.0, z0 - s * 0.55], 0.12, 0.14, rustD));
    });

    // the floor: a floor beam at every bottom node, and two lines of stringers under the rails
    for (const z of nodes) b.box(2 * TX + 0.2, 0.62, 0.3, rust, { at: [0, -0.87, z] });
    b.sym((k) => {
      b.box(0.1, 0.52, 2 * ZP, rust, { at: [k * 0.95, -0.49, 0] });
      b.box(0.32, 0.05, 2 * ZP, rustD, { at: [k * 0.95, -0.02, 0] });
    });

    // -------------------------------------------------------- what the bridge carries (built last)
    const ZB = BANK + 1.3; // the ballast begins at the abutment
    if (!b.since(2013)) {
      // open ties over the bridge, ballasted track on the banks, and the rails
      const ties: number[] = [];
      for (let z = -ZB + 0.25; z < ZB; z += 0.55) boxSoup(ties, -1.3, 1.3, 0.03, 0.28, z - 0.12, z + 0.12);
      for (let z = ZB + 0.4; z < END; z += 0.8) for (const s of [-1, 1]) boxSoup(ties, -1.1, 1.1, 0.18, 0.28, s * z - 0.12, s * z + 0.12);
      soup(b, ties, mix(P.oakDark, P.concreteDark, 0.3));
      b.sym((s) => b.box(2.3, 0.18, END - ZB, mix(P.gravel, P.concreteDark, 0.3), { at: [0, 0, s * ((END + ZB) / 2)], jitter: false }));
      for (const k of [-1, 1]) b.box(0.08, 0.15, 2 * END, P.steel, { at: [(k * GAUGE) / 2, 0.28, 0], jitter: false });
      // timber guard rails along the tie ends over the water
      b.sym((k) => b.box(0.16, 0.12, 2 * ZB, P.oakDark, { at: [k * 1.15, 0.28, 0], jitter: false }));
    } else {
      // the trail: nailers on the stringers, a plank deck, railings, and stone dust on the banks
      b.sym((k) => b.box(0.3, 0.06, 2 * ZB, P.oak, { at: [k * 0.95, 0.03, 0], jitter: false }));
      const planks: number[] = [];
      for (let z = -ZB + 0.08; z < ZB; z += 0.16) boxSoup(planks, -1.95, 1.95, 0.09, 0.14, z - 0.065, z + 0.065);
      soup(b, planks, mix(P.cedar, P.oakSilver, 0.3));
      b.sym((s) => b.box(3.0, 0.1, END - ZB, mix(P.gravel, P.sand, 0.35), { at: [0, 0, s * ((END + ZB) / 2)], jitter: false }));
      const posts: number[] = [];
      for (const k of [-1, 1]) for (const z of steps(16, -ZB, ZB)) boxSoup(posts, k * 2.0 - 0.06, k * 2.0 + 0.06, 0.14, 1.4, z - 0.06, z + 0.06);
      soup(b, posts, P.cedar);
      b.sym((k) => {
        b.box(0.14, 0.09, 2 * ZB, P.cedar, { at: [k * 2.0, 1.32, 0], jitter: false });
        for (const y of [0.45, 0.85]) b.box(0.06, 0.12, 2 * ZB, P.cedar, { at: [k * 1.95, y, 0], jitter: false });
      });
      // a bench, a trail sign and a bollard at the south end
      bench(b, [2.6, 0, 15.6], -Math.PI / 2);
      b.group({ at: [-2.4, 0, 15.2] }, () => {
        b.sym((k) => b.box(0.1, 2.1, 0.1, P.oakDark, { at: [k * 0.5, 0, 0], jitter: false }));
        b.box(1.2, 0.75, 0.06, mix(P.oak, P.brickDark, 0.35), { at: [0, 1.25, 0.06], jitter: false });
        for (const y of [1.45, 1.65, 1.8]) b.box(0.8, 0.05, 0.02, P.cream, { at: [0, y, 0.1], jitter: false });
      });
      b.cyl(0.11, 0.95, P.white, { at: [0, 0, 16.4], segs: 8, jitter: false });
    }
  },
};
