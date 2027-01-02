import { P, tint, mix, utilityPole, type Builder, type BuildingDef } from '@ah/kit';
import { END, FOOT, approach, band, giboshi, hump, person, railing, steps, type Line } from './shared';

/** Reinforced-concrete ribs from support to support, deeper towards the piers. */
function haunched(b: Builder, xs: number[], width: number, sup: number[], top: Line, mid: number, end: number, color: number): void {
  for (let i = 0; i < sup.length - 1; i++) {
    const [za, zb] = [sup[i], sup[i + 1]];
    const lo = (z: number) => top(z) - mid - (end - mid) * Math.pow((2 * (z - za)) / (zb - za) - 1, 2);
    for (const x of xs) band(b, x, width, za, zb, lo, top, color, 8, false);
  }
}

/** A street lamp of the 1920s on an iron standard with one globe. */
function standard(b: Builder, x: number, y: number, z: number): void {
  b.cyl(0.13, 0.5, P.castIron, { at: [x, y, z], segs: 8 });
  b.cyl(0.07, 2.5, P.castIron, { at: [x, y + 0.5, z], rTop: 0.05, segs: 6 });
  b.cyl(0.13, 0.08, P.castIron, { at: [x, y + 3.0, z], segs: 8 });
  b.sphere(0.23, P.windowLit, { at: [x, y + 3.28, z], segs: 8 });
  b.cone(0.12, 0.14, P.castIron, { at: [x, y + 3.47, z], segs: 6 });
  b.light([x * 0.42, y - 1.15, z], 3, 0xffd9a0);
}

export const concreteBridge: BuildingDef = {
  id: 'concrete-bridge',
  name: 'Reinforced-concrete bridge',
  style: 'Taisho',
  date: '1924',
  summary:
    'Buses and lorries were too much for posts and planks, and the first national road standards of 1919 asked for wider, stronger bridges. The new bridge is of reinforced concrete: haunched girders on two piers with pointed cutwaters, a surfaced roadway and a footway on each side. ' +
    'But the old bridge was a famous sight, so the railing is cast in concrete to the shape of the timber one, and the bronze finials go back on its posts. ' +
    'Seta got its first concrete bridge in the same way in June 1924. Accounts of what sat on its posts differ: one says turned wooden finials, while some of those there today are said to have come down from that bridge. ' +
    'It was meant to last for generations, but lorries wore it hard, and at under seven metres the roadway was soon too narrow again.',
  materials: ['reinforced concrete', 'bronze finials from the timber bridge', 'cast-iron lamp standards', 'tar macadam'],
  modelledOn: 'The Seta bridge of 1924, Otsu, for its material and its timber-shaped railing; the piers, girders and lamps are generic: the real bridge had more than twenty short spans, and accounts differ on whether its beams were of concrete or steel',
  lookFor: [
    { label: 'Haunched girders', note: 'The beams grow deeper towards the piers, where the bending is greatest: a shape easily made by pouring concrete into a mould.', at: [5.25, 0.45, -1.9] },
    { label: 'Pier with cutwaters', note: 'Pointed at both ends to part the current. One solid pier replaces two rows of posts.', at: [6.4, -0.4, 3.8] },
    { label: 'Timber shapes in concrete', note: 'Round posts, a rounded top rail and a flat middle rail, copied from joinery into a material that has no need of them.', at: [5.0, 2.35, 4.4] },
    { label: 'Finials (giboshi)', note: 'The onion-shaped caps of the timber bridge, put back on the posts of the new one.', at: [5.0, 3.4, 2.3] },
    { label: 'Electric lamps', note: 'A glass globe on an iron standard over each pier. Electric light reached Otsu in the later 1890s and spread to the other towns of Omi after it.', at: [5.0, 5.7, -4.6] },
  ],
  revisions: [
    { year: 1942, note: 'In 1942 the bronze finials were given up to the wartime collection of metal, as happened to bells, statues and railings all over the country, and turned wooden ones took their place. This is what commonly happened, not a record of Seta, where old finials survive.' },
    { year: 1950, note: 'New bronze finials were cast about 1950, copied from one that had been kept back, and the wooden ones were taken down.' },
  ],
  build(b) {
    b.noCollide();
    const crown = 1.6;
    const f = hump(crown);
    const ROAD = 6.8;
    const FW = 1.6;
    const W = ROAD + 2 * FW + 0.4;
    b.deck(W - 0.8, 2 * END, crown, { yEnds: 0 });
    const conc = mix(P.concrete, P.mortarGrey, 0.4);
    const pale = tint(conc, 0.06);
    const S = 0.22;
    const Z0 = 7.8;
    const pierZ = 3.8;

    for (const s of [-1, 1] as const) {
      approach(b, s, (z) => f(z) - 0.07, { w: W, z0: Z0, batter: 0, color: conc, top: conc });
      // a bearing shelf and a plinth line on the abutment
      b.box(W + 0.4, 0.35, 0.5, pale, { at: [0, f(Z0) - S - 0.95 - 0.35, s * (Z0 - 0.1)] });
      b.box(W + 0.5, 1.7, 0.4, tint(conc, -0.04), { at: [0, FOOT, s * (Z0 - 0.08)] });
    }
    // the piers: a wall with pointed ends, on a wider footing, under a capping beam
    const L = 5.0;
    const plan = (l: number, n: number, t: number): [number, number][] => [[-l - n, 0], [-l, -t], [l, -t], [l + n, 0], [l, t], [-l, t]];
    for (const z of [-pierZ, pierZ]) {
      const top = f(pierZ) - S - 0.95;
      const lift = (y0: number, y1: number, p: [number, number][], c: number) => b.extrude(p, y1 - y0, c, { at: [0, (y0 + y1) / 2, z], rot: [-Math.PI / 2, 0, 0] });
      lift(FOOT, -1.5, plan(L + 0.2, 1.1, 0.85), tint(conc, -0.08));
      lift(-1.5, top - 0.3, plan(L, 0.9, 0.55), conc);
      lift(top - 0.3, top, plan(L + 0.05, 1.05, 0.68), pale);
    }
    haunched(b, [-4.9, -2.45, 0, 2.45, 4.9], 0.42, [-Z0, -pierZ, pierZ, Z0], (z) => f(z) - S, 0.45, 0.95, conc);

    // slab, roadway and raised footways
    band(b, 0, W, -Z0 - 0.3, Z0 + 0.3, (z) => f(z) - S, (z) => f(z) - 0.05, conc, 16);
    band(b, 0, ROAD, -END, END, (z) => f(z) - 0.09, (z) => f(z), 0x6f6b64, 18);
    b.sym((k) => {
      band(b, k * (ROAD / 2 + FW / 2 + 0.1), FW + 0.2, -END, END, (z) => f(z) - 0.2, (z) => f(z) + Math.min(0.14, (END - Math.abs(z)) * 0.14), pale, 16);
      band(b, k * (W / 2 + 0.03), 0.18, -END + 0.4, END - 0.4, (z) => f(z) - S - 0.06, (z) => f(z) + 0.18, tint(conc, 0.03), 16, false);
    });

    // the railing in the shape of the timber one
    const x = W / 2 - 0.2;
    const posts = steps(7, -16.1, 16.1);
    const war = b.since(1942) && !b.since(1950);
    const bronze = b.since(1950) ? mix(P.bronze, P.gold, 0.15) : mix(P.bronze, P.copperGreen, 0.5);
    b.sym((k) => {
      railing(b, { x: k * x, f, posts, color: pale, h: 1.05, r: 0.19, postH: 1.25, mids: 4, down: 0.2, rails: [[0.94, 0.2, 0.22], [0.6, 0.1, 0.14], [0.14, 0.2, 0.24]] });
      for (const z of [-4.6, 4.6]) {
        b.box(0.44, 1.1, 0.44, pale, { at: [k * x, f(z) + 0.1, z], jitter: false });
        standard(b, k * x, f(z) + 1.2, z);
      }
    });

    // traffic: a handcart of rice bales, a bicycle, people on the footways
    b.loose(() => {
      b.group({ at: [1.7, f(1.0), 1.0] }, () => {
        b.sym((k) => b.log(0.52, 0.09, P.oakDark, { at: [k * 0.62, 0, 0], segs: 12 }));
        b.box(1.0, 0.09, 2.9, P.sugiBoard, { at: [0, 0.6, 0.2] });
        for (const [bx, z] of [[-0.26, -0.7], [0.26, -0.7], [-0.26, 0.3], [0.26, 0.3]]) b.log(0.25, 0.9, P.kayaThatch, { at: [bx, 0.69, z], axis: 'z', segs: 7 });
        b.log(0.25, 0.9, P.kayaThatch, { at: [0, 1.12, -0.2], axis: 'z', segs: 7 });
      });
    });
    person(b, [1.7, f(3.1), 3.1], 0, P.norenIndigo, { hat: P.kayaThatch, legs: P.norenIndigo });
    b.loose(() => {
      b.group({ at: [-1.9, f(-2.6), -2.6], rotY: Math.PI }, () => {
        for (const z of [-0.52, 0.52]) b.lathe([[0.27, -0.02], [0.33, -0.02], [0.33, 0.02], [0.27, 0.02], [0.27, -0.02]], P.black, { at: [0, 0.33, z], rot: [0, 0, Math.PI / 2], segs: 12 });
        b.beam([0, 0.36, -0.5], [0, 0.82, -0.15], 0.04, 0.04, P.black);
        b.beam([0, 0.36, 0.5], [0, 0.95, 0.38], 0.04, 0.04, P.black);
        b.beam([0, 0.8, -0.15], [0, 0.85, 0.4], 0.04, 0.04, P.black);
        b.beam([0, 0.35, 0], [0, 0.8, 0.4], 0.04, 0.04, P.black);
        b.box(0.5, 0.04, 0.04, P.steel, { at: [0, 0.98, 0.36] });
        b.cyl(0.2, 0.62, P.kuroShikkui, { at: [0, 0.86, -0.12], rTop: 0.17, segs: 6 });
        b.sphere(0.13, 0xd9ac86, { at: [0, 1.62, -0.05], segs: 6 });
        b.cone(0.17, 0.12, P.kayaThatch, { at: [0, 1.68, -0.05], segs: 8 });
        b.sym((k) => b.beam([k * 0.1, 0.88, -0.05], [k * 0.1, 0.36, 0.1], 0.12, 0.12, P.cladGrey));
      });
    });
    person(b, [4.1, f(-7) + 0.14, -7], 0, P.bengara);
    b.loose(() => {
      b.cone(0.55, 0.28, P.shojiPaper, { at: [4.15, f(-7) + 1.95, -6.9], segs: 10, glow: false });
      b.cyl(0.015, 1.0, P.hinokiAged, { at: [4.2, f(-7) + 1.0, -6.9], segs: 4 });
    });
    person(b, [-4.2, f(7.5) + 0.14, 7.5], Math.PI, P.norenBrown);

    // the finials last: the revisions change nothing else
    for (const k of [-1, 1]) for (const z of posts) giboshi(b, [k * x, f(z) + 1.25, z], 0.15, war ? P.hinokiAged : bronze, war);

    // the name stone at the south end, timber poles for the electric supply, trees
    b.box(0.55, 1.7, 0.45, P.jinshanGranite, { at: [-6.3, 0, 16.6] });
    b.panel(0.07, 0.9, P.black, { at: [-6.3, 0.5, 16.83], facing: '+z', depth: 0.01 });
    utilityPole(b, 'timber', [6.7, 0, 12.6], 0, { h: 8, wires: 4 });
    utilityPole(b, 'timber', [6.7, 0, -12.6], 0, { h: 8, wires: 4 });
    b.tree(3.8, { at: [-6.9, 0, -14.4], color: mix(P.leaf, P.reed, 0.2) });
  },
};
