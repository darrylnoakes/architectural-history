import { P, tint, mix, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { FOOT, approach, band, boxSoup, horse, level, levelDecks, person, plankJoints, railing, reeds, soup, steps } from './shared';

/**
 * A pier footing: a crib of squared logs laid crosswise in the outline of a boat, long along the
 * river and pointed at both ends, weighted with stones. The posts of the pier stand in it.
 */
function crib(b: Builder, z: number, y0: number, layers: number, color: number): void {
  const L = 4.7;
  const B = 3.0;
  const W = 1.35;
  const t = 0.3;
  const hex: [number, number][] = [[-L, 0], [-B, -W], [B, -W], [L, 0], [B, W], [-B, W]];
  for (let i = 0; i < layers; i++) {
    const y = y0 + (i + 0.5) * t;
    if (i % 2 === 0) {
      for (let k = 0; k < 6; k++) {
        const [xa, za] = hex[k];
        const [xb, zb] = hex[(k + 1) % 6];
        const e = 0.22 / Math.hypot(xb - xa, zb - za);
        const p: Vec3 = [xa - (xb - xa) * e, y, z + za - (zb - za) * e];
        const q: Vec3 = [xb + (xb - xa) * e, y, z + zb + (zb - za) * e];
        b.beam(p, q, 0.3, t - 0.02, tint(color, b.range(-0.05, 0.03)));
      }
    } else for (const x of [-3.0, -1.5, 0, 1.5, 3.0]) b.box(0.3, t - 0.02, 2 * W + 0.7, tint(color, b.range(-0.05, 0.02)), { at: [x, y - t / 2, z] });
  }
  // river stones packed inside and heaped over the logs
  b.extrude([[-L + 0.5, -0.1], [-B, -W + 0.2], [B, -W + 0.2], [L - 0.5, 0.1], [B, W - 0.2], [-B, W - 0.2]], layers * t - 0.12, tint(P.fukiishi, -0.12), { at: [0, y0 + (layers * t - 0.12) / 2, z], rot: [-Math.PI / 2, 0, 0] });
  for (let i = 0; i < 22; i++) {
    const x = -3.6 + (i % 11) * 0.72 + b.range(-0.15, 0.15);
    const zz = (i < 11 ? -0.6 : 0.6) * (Math.abs(x) > 3 ? 0.4 : 1) + b.range(-0.2, 0.2);
    b.blob(b.range(0.24, 0.36), b.pick([P.fukiishi, P.ishigaki, P.ishigakiMoss]), { at: [x, y0 + layers * t - 0.02, z + zz], stretch: [1.2, 0.7, 1], detail: 0 });
  }
}

export const stateBridge: BuildingDef = {
  id: 'state-bridge',
  name: 'Bridge of the state road',
  style: 'Asuka and Nara',
  date: 'late 7th century',
  summary:
    'The new state on the Chinese model needed roads that carried tax, orders and armies at a known speed, and the road east from the capital had to cross this river. ' +
    'So the first real bridge is a government work: a level deck wide enough for troops, on piers of heavy posts that stand in cribs of squared logs loaded with stones. ' +
    'Two such footings, boat-shaped in plan, were found in 1988 on the bed of the Seta River, about 80 m below the present bridge; tree rings date them to the seventh century, and their likeness to a bridge excavated at Gyeongju, the capital of Silla in Korea, has suggested where the method came from. ' +
    'In the war of 672 the defenders of the Seta bridge pulled up the planks in the middle, and lost it all the same. Only the footings survive, so the deck and railings here are conjecture. This river is a small one: the crossing at Seta is thought to have been about 250 m long.',
  materials: ['squared cypress logs', 'river stones', 'thick sawn-faced planks', 'rammed earth approaches'],
  modelledOn: 'The seventh-century pier footings of the Seta bridge, Otsu (excavated 1988); everything above the water is conjecture',
  lookFor: [
    { label: 'Boat-shaped footing', note: 'A crib of crossed logs, pointed up and down stream. The real ones lay on the bed, out of sight; these are built up to the surface so that you can see them.', at: [4.6, -0.5, 3.6] },
    { label: 'Stone ballast', note: 'Stones heaped in the crib hold it down, so that no pile has to be driven into the bed.', at: [-3.2, -0.5, -2.9] },
    { label: 'Trestle pier', note: 'Two rows of posts tied by rails, under a pair of cross beams.', at: [3.1, 0.6, -4.2] },
    { label: 'Level deck', note: 'Planks laid crosswise on seven beams, six metres wide: two carts can pass.', at: [0, 1.8, 0] },
    { label: 'Guard hut', note: 'A board-roofed hut for the men who watched the crossing. Travellers and goods on state roads were checked.', at: [-5.6, 3.0, 14.4] },
  ],
  influences: ['paekche-temple', 'grid-capital'],
  build(b) {
    b.noCollide();
    const H = 1.55;
    const flat = 9.0;
    const f = level(H, flat);
    const W = 6.0;
    levelDecks(b, W - 0.5, H, flat);
    const timber = mix(P.hinokiAged, P.hinoki, 0.35);
    const dark = mix(P.hinokiAged, P.sugiBoard, 0.6);
    const earth = mix(P.earth, P.tsuchikabe, 0.4);
    const T = 0.14; // planks
    const BD = 0.42; // beams
    const under = H - T - BD;

    // the approaches: rammed earth, held at the river end by posts and boards
    for (const s of [-1, 1] as const) {
      approach(b, s, (z) => f(z) - 0.02, { w: W + 0.7, z0: 8.3, batter: 0.75, color: mix(P.grass, P.earth, 0.35), top: earth });
      b.box(W + 3.4, 0.5 - FOOT, 0.16, dark, { at: [0, FOOT, s * 8.24] });
      b.box(W + 0.9, under - 0.5, 0.16, dark, { at: [0, 0.5, s * 8.24] });
      const rows: number[] = [];
      for (const y of [-0.9, -0.4, 0.1]) boxSoup(rows, -(W + 3.4) / 2, (W + 3.4) / 2, y, y + 0.03, s * 8.15 - 0.02, s * 8.15 + 0.02);
      soup(b, rows, tint(dark, -0.16));
      for (const x of steps(6, -4.5, 4.5)) b.cyl(0.17, (Math.abs(x) > 3.4 ? 0.65 : under - 0.1) - FOOT, timber, { at: [x, FOOT, s * 8.02], segs: 6 });
      b.box(W + 0.7, 0.3, 0.4, timber, { at: [0, under - 0.3, s * 8.15] });
    }

    // the piers in their cribs
    const piers = [-3.6, 3.6];
    const cribTop = FOOT + 5 * 0.3;
    for (const z of piers) {
      crib(b, z, FOOT, 5, dark);
      for (const dz of [-0.55, 0.55]) {
        for (const x of [-2.5, -0.85, 0.85, 2.5]) b.cyl(0.2, under - 0.36 - cribTop + 0.3, timber, { at: [x, cribTop - 0.3, z + dz], segs: 8 });
        b.box(W + 0.5, 0.36, 0.36, timber, { at: [0, under - 0.36, z + dz] });
        b.box(5.7, 0.2, 0.12, dark, { at: [0, -0.35, z + dz] });
      }
      for (const x of [-2.5, 2.5]) b.box(0.14, 0.2, 1.7, dark, { at: [x, -0.12, z] });
    }

    // seven beams, the planks, and a kerb log along each side
    for (const x of steps(6, -2.7, 2.7)) b.box(0.32, BD, 16.9, tint(timber, b.range(-0.04, 0.02)), { at: [x, under, 0] });
    b.box(W, T, 2 * flat, tint(timber, 0.03), { at: [0, H - T, 0] });
    plankJoints(b, f, W - 0.04, -flat + 0.2, flat - 0.2, 0.42, tint(dark, -0.14));
    // the railing: square posts and two plain rails
    b.sym((k) => {
      band(b, k * (W / 2 - 0.14), 0.24, -flat, flat, f, (z) => f(z) + 0.18, timber, 1);
      railing(b, { x: k * (W / 2 - 0.14), f, posts: steps(8, -flat + 0.15, flat - 0.15), color: timber, h: 1.0, r: 0.1, square: true, postH: 1.12, rails: [[0.88, 0.14, 0.13], [0.48, 0.1, 0.09]] });
    });

    // the guard hut on the south bank, boards on the roof held by poles and stones
    b.group({ at: [-5.75, 0, 14.6], rotY: Math.PI / 2 }, () => {
      const w = 3.4;
      const d = 2.5;
      b.sym((k) => { for (const z of [-d / 2, d / 2]) b.cyl(0.11, 2.2, timber, { at: [(k * w) / 2, 0, z], segs: 6 }); });
      b.box(w, 2.1, 0.08, P.sugiBoard, { at: [0, 0, -d / 2] });
      b.sym((k) => b.box(0.08, 2.1, d, P.sugiBoard, { at: [(k * w) / 2, 0, 0] }));
      b.box(1.25, 1.1, 0.08, P.sugiBoard, { at: [-w / 2 + 0.65, 0, d / 2] });
      b.box(w, 0.12, 0.14, timber, { at: [0, 2.08, d / 2] });
      b.box(w - 0.2, 0.35, 1.1, timber, { at: [0, 0, -0.55] });
      b.gable(w, d, 0.85, P.sugiBoard, { at: [0, 2.15, 0], overhang: 0.55, thick: 0.08, wall: P.sugiBoard });
      for (const z of [-1.2, -0.55, 0.55, 1.2]) b.box(w + 1.0, 0.07, 0.09, P.bark, { at: [0, 2.15 + 0.85 * (1 - Math.abs(z) / (d / 2)) + 0.1, z] });
    });
    person(b, [-3.95, 0, 13.6], Math.PI / 2, P.bengara, { legs: P.shikkuiAged });
    b.cyl(0.03, 2.6, P.hinokiAged, { at: [-3.85, 0, 13.25], segs: 4 });

    // tax rice going up to the capital
    horse(b, [1.3, H, -2.4], Math.PI, mix(P.bark, P.keyaki, 0.4), P.kayaThatch);
    person(b, [1.2, H, -4.3], Math.PI, mix(P.shikkuiAged, P.rushMat, 0.4));
    horse(b, [1.5, H, 1.4], Math.PI, mix(P.oakDark, P.bark, 0.5), P.kayaThatch);

    for (const [x, z] of [[-7.0, 8.9], [6.6, 9.0], [-6.8, -8.9], [7.0, -9.0]]) reeds(b, x, z);
    b.tree(7.5, { at: [5.9, 0, 15.2], color: mix(P.leaf, P.leafDark, 0.4) });
    b.tree(8.5, { kind: 'pine', at: [-5.8, 0, -15.6] });
  },
};
