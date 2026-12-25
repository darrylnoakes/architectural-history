import { P, car, keiTruck, tint, mix, type Builder, type BuildingDef } from '@ah/kit';
import { END, FOOT, approach, band, boxSoup, giboshi, hump, person, quad, railing, soup, steps } from './shared';

/** A Japanese traffic signal: three lenses side by side on an arm, seen by traffic coming from local +Z. */
function signal(b: Builder, x: number, z: number, y: number, rotY: number): void {
  b.group({ at: [x, 0, z], rotY }, () => {
    b.cyl(0.13, y + 0.5, P.aluminium, { segs: 8, rTop: 0.1 });
    b.box(3.7, 0.1, 0.1, P.aluminium, { at: [1.75, y + 0.2, 0] });
    b.beam([0, y - 0.5, 0], [1.4, y + 0.2, 0], 0.06, 0.06, P.aluminium);
    b.box(1.25, 0.42, 0.24, P.cladGrey, { at: [3.0, y, 0.14], jitter: false });
    // green on the left, red nearest the middle of the road
    const lens: [number, number, boolean][] = [[2.6, 0x35c79a, true], [3.0, 0x5c4a20, false], [3.4, 0x5a2420, false]];
    for (const [lx, c, on] of lens) {
      b.panel(0.3, 0.3, c, { at: [lx, y + 0.06, 0.26], facing: '+z', shape: 'circle', depth: 0.02, glow: on });
      b.box(0.34, 0.03, 0.2, P.cladGrey, { at: [lx, y + 0.37, 0.34], jitter: false });
    }
  });
}

/** A tall steel street lamp, its arm over the roadway. Its pool of light is kept to the width of the deck. */
function streetLamp(b: Builder, k: number, x: number, y: number, z: number): void {
  b.cyl(0.09, 7.0, P.steel, { at: [k * x, y, z], segs: 6, rTop: 0.06 });
  b.box(1.7, 0.08, 0.1, P.steel, { at: [k * (x - 0.75), y + 7.0, z] });
  b.box(0.6, 0.1, 0.24, P.aluminium, { at: [k * (x - 1.5), y + 6.92, z] });
  b.box(0.5, 0.03, 0.18, P.windowLit, { at: [k * (x - 1.5), y + 6.89, z], jitter: false });
  b.light([k * 1.9, y - 0.05, z], 3.9, 0xffe0b0);
}

export const girderBridge: BuildingDef = {
  id: 'girder-bridge',
  name: 'Steel girder road bridge',
  style: 'High growth and after',
  date: '1974 to 1979',
  summary:
    'With a car in about half of all households, and lorries besides, the bridge of 1924 was a bottleneck, and it was replaced by a road bridge of the standard kind: welded steel plate girders on concrete piles, a concrete deck, two lanes and a footway on each side. ' +
    'Finials had by now been part of the bridge, through every rebuilding, for four hundred years, so slender painted rails were shaped after the timber ones, with old finials and new castings on their posts. ' +
    'The bridge at Seta, begun in 1974 and finished in 1979, is about 224 m long in two parts and 12 m wide, and still gently arched. ' +
    'Published figures for its traffic run from about 12,000 to 30,000 vehicles a day.',
  materials: ['welded steel plate girders', 'concrete-filled pile piers', 'asphalt', 'painted steel railings', 'cast finials'],
  modelledOn: 'The present Seta bridge (Seta no Karahashi), Otsu, 1974 to 1979, simplified',
  lookFor: [
    { label: 'Plate girder', note: 'A deep steel I-beam welded from plate, with upright stiffeners on its web. Five lie side by side under the deck.', at: [5.75, 0.6, -1.6] },
    { label: 'Pile bents', note: 'Columns carried straight up from the piles to a cross beam. It is quick to build, but the river code has since asked for fewer and wider spans.', at: [4.9, -0.4, 4.2] },
    { label: 'Railings with finials', note: 'Steel tubes in the outline of the old timber railing. They were painted cream at first.', at: [5.95, 3.1, 2.4] },
    { label: 'Old finials on their stone', note: 'Finials too worn to go back are set in a granite block at the end of the bridge.', at: [-7.0, 1.6, 15.2] },
    { label: 'Traffic signals', note: 'Japanese signals lie on their side, with red nearest the middle of the road.', at: [-3.1, 5.6, 18.75] },
  ],
  revisions: [
    { year: 2012, note: 'Repainted in 2012. A plan to renew the cream paint of the railings at Seta met protests, a committee was set up, and after a survey a tea-brown called karacha was chosen to suit the view.' },
  ],
  build(b) {
    b.noCollide();
    const crown = 1.65;
    const f = hump(crown);
    const ROAD = 7.0;
    const FW = 2.4;
    const W = ROAD + 2 * FW + 0.5;
    b.deck(W - 0.8, 2 * END, crown, { yEnds: 0 });
    const conc = P.concrete;
    const brown = b.since(2012);
    const rail = brown ? 0x8c6b4f : P.cream;
    const steel = brown ? 0x594233 : 0x9fb0a6;
    const S = 0.24;
    const GD = 0.78;
    const Z0 = 7.8;
    const slab = (z: number) => f(z) - S;
    const gb = (z: number) => slab(z) - GD;

    for (const s of [-1, 1] as const) {
      approach(b, s, (z) => f(z) - 0.06, { w: W, z0: Z0 + 0.35, batter: 0, color: tint(conc, -0.02), top: conc });
      b.box(W + 0.3, gb(Z0) - 0.12 - FOOT, 0.9, conc, { at: [0, FOOT, s * (Z0 + 0.1)] });
    }
    // pile bents: five columns in the river under a cross beam
    const gx = steps(4, -5.3, 5.3);
    for (const z of [-3.9, 3.9]) {
      const top = gb(z) - 0.12;
      for (const x of steps(4, -4.7, 4.7)) b.cyl(0.36, top - 0.55 - FOOT, tint(conc, -0.03), { at: [x, FOOT, z], segs: 12, jitter: false });
      b.box(W - 0.9, 0.6, 1.05, conc, { at: [0, top - 0.6, z] });
      for (const x of gx) b.box(0.45, 0.12, 0.45, P.black, { at: [x, top, z] });
    }

    // slab, asphalt, footways
    band(b, 0, W, -Z0 - 0.6, Z0 + 0.6, slab, (z) => f(z) - 0.05, conc, 16);
    band(b, 0, ROAD, -END, END, (z) => f(z) - 0.08, f, P.tarmac, 12);
    const kerb = (z: number) => f(z) + Math.min(0.15, (END - Math.abs(z)) * 0.15);
    b.sym((k) => {
      band(b, k * (ROAD / 2 + FW / 2 + 0.125), FW + 0.25, -END, END, (z) => f(z) - 0.2, kerb, mix(P.paving, P.concrete, 0.5), 12);
      band(b, k * (ROAD / 2 + 0.08), 0.16, -END, END, (z) => f(z) - 0.1, (z) => kerb(z) + 0.012, P.concreteWhite, 12, false);
      band(b, k * W / 2, 0.14, -END + 0.3, END - 0.3, (z) => slab(z) - 0.04, (z) => f(z) + 0.2, P.concreteWhite, 12, false);
      band(b, k * (ROAD / 2 - 0.25), 0.12, -END, 16.2, f, (z) => f(z) + 0.012, P.white, 12, false);
    });
    // a yellow centre line: no overtaking on the bridge; a stop line and a crossing at the south end
    band(b, 0, 0.14, -END, 15.4, f, (z) => f(z) + 0.012, P.doorYellow, 12, false);
    const paint: number[] = [];
    const stripe = (x0: number, x1: number, z0: number, z1: number) => quad(paint, [x0, f(z0) + 0.014, z0], [x0, f(z1) + 0.014, z1], [x1, f(z1) + 0.014, z1], [x1, f(z0) + 0.014, z0]);
    stripe(-3.2, -0.1, 15.4, 15.75);
    for (const x of steps(6, -3.0, 3.0)) stripe(x - 0.22, x + 0.22, 16.4, 18.3);
    soup(b, paint, P.white);

    // girders: web, two flanges, stiffeners on the outer pair, cross frames
    for (const x of gx) {
      band(b, x, 0.05, -Z0, Z0, gb, slab, steel, 12, false);
      band(b, x, 0.4, -Z0, Z0, gb, (z) => gb(z) + 0.05, tint(steel, -0.04), 12, false);
    }
    const stiff: number[] = [];
    for (const k of [-1, 1]) for (const z of steps(16, -Z0 + 0.3, Z0 - 0.3)) boxSoup(stiff, k * 5.3 - 0.15, k * 5.3 + 0.15, gb(z) + 0.05, slab(z), z - 0.025, z + 0.025, false);
    soup(b, stiff, tint(steel, -0.05));
    for (const z of [-Z0 + 0.3, -3.9, 0, 3.9, Z0 - 0.3]) b.box(10.6, 0.5, 0.1, tint(steel, -0.06), { at: [0, gb(z) + 0.15, z] });

    // the painted railings and their finials
    const x = W / 2 - 0.12;
    const cast = mix(P.bronze, P.copperGreen, 0.25);
    b.sym((k) => railing(b, {
      x: k * x, f, posts: steps(7, -16.8, 16.8), color: rail, h: 1.1, r: 0.11, postH: 1.3, mids: 4, down: 0.05,
      rails: [[1.02, 0.1, 0.13], [0.72, 0.06, 0.07], [0.26, 0.08, 0.1]],
      finial: (at, r) => giboshi(b, at, r * 1.15, cast, false, 6),
    }));
    for (const [k, z] of [[1, -4.6], [-1, 4.6]]) streetLamp(b, k, W / 2 - 0.35, f(z) + 0.1, z);

    // signals for traffic coming on to the bridge at each end
    signal(b, -6.5, 18.4, 5.4, 0);
    signal(b, 6.5, -18.4, 5.4, Math.PI);

    // the stone with the old finials
    b.group({ at: [-7.0, 0, 15.2], rotY: Math.PI / 2 }, () => {
      b.box(1.9, 0.18, 0.95, P.ishigaki);
      b.box(1.6, 0.8, 0.65, P.jinshanGranite, { at: [0, 0.18, 0] });
      for (const [px, r] of [[-0.5, 0.13], [0, 0.15], [0.5, 0.13]]) giboshi(b, [px, 0.98, 0], r, mix(P.bronze, P.copperGreen, 0.55));
      b.panel(1.0, 0.36, P.kuroShikkui, { at: [0, 0.4, 0.325], facing: '+z', depth: 0.02 });
    });

    // traffic keeps to the left
    car(b, 'sixties', P.white, [1.75, f(-3.4), -3.4], 0);
    car(b, 'sixties', P.totanBlue, [-1.75, f(1.6), 1.6], Math.PI);
    b.group({ at: [1.75, f(9.2), 9.2], rot: [0.09, 0, 0] }, () => keiTruck(b, P.white, [0, 0, 0], 0, { load: P.paddyStubble }));
    person(b, [4.8, f(3.4) + 0.15, 3.4], 0, P.norenIndigo, { legs: P.cladGrey });
    person(b, [-4.8, f(-5.5) + 0.15, -5.5], Math.PI, P.totanRed, { legs: P.cladGrey });
    b.tree(1.3, { kind: 'bush', at: [-7.1, 0, 12.6], color: P.hedge });
    b.tree(1.2, { kind: 'bush', at: [7.1, 0, 14.6], color: P.hedge });
    b.tree(1.3, { kind: 'bush', at: [7.1, 0, -13.4], color: P.hedge });
  },
};
