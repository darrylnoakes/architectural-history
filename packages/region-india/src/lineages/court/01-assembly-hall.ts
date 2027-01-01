import { P, bays, bullockCart, mix, neem, tint, type BuildingDef } from '@ah/kit';
import { torch, wall, yard, EARTH } from './shared';

/* Forty posts in eight rows of five. The nave is roofed by a thatched barrel, the aisles by lean-tos. */
const XS = bays([2.86, 2.86, 2.86, 2.86, 2.86, 2.86, 2.86]);
const ZS = [-6, -3, 0, 3, 6];
const HZ = -4; // the middle of the hall
const FL = 0.6;
const AISLE = 3.0;
const NAVE = 4.7;
const RISE = 3.0;

/** The barrel roof of the reliefs: a round arch drawn up to a slight point, as a shell `t` thick. */
function barrel(a: number, rise: number, t: number): [number, number][] {
  const N = 9;
  const arc = (aa: number, r: number, y0: number) =>
    Array.from({ length: N * 2 + 1 }, (_, i): [number, number] => {
      const u = -1 + i / N;
      const k = Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 2.3));
      return [u * aa, y0 + r * (k * 0.9 + (1 - Math.abs(u)) * 0.1)];
    });
  return [...arc(a, rise, 0), ...arc(a - t, rise - t, 0).reverse()];
}

export const assemblyHall: BuildingDef = {
  id: 'assembly-hall',
  name: 'Pillared assembly hall',
  style: 'Mauryan timber building',
  date: 'c. 280 BC',
  summary:
    'A roofed hall where the elders and the king’s officers of a Mauryan town could meet, hear quarrels and receive the taxes, which were paid largely in grain. ' +
    'Forty timber posts stand in rows on a beaten earth platform; the middle rows are taller and carry a barrel roof of bent wood and thatch, and lean-to roofs cover the aisles. ' +
    'No such hall has been found in this town. Early texts speak of assemblies (sabha) and their halls; the shape of the roof is taken from town scenes carved on stupa railings and gateways one or two centuries later, and the plan is a guess.',
  materials: ['timber posts and bent ribs', 'grass thatch', 'beaten earth', 'mud walls', 'pottery finials'],
  lookFor: [
    { label: 'Posts in rows', note: 'Eight rows of five. In this century a wide floor could be roofed only by putting many posts under it: there is no arch and no truss.', at: [7.15, 2.4, 2.1] },
    { label: 'Barrel roof', note: 'Thatch over bent wooden ribs. Rock-cut halls in western India keep this shape in stone, with every rib copied.', at: [4, 7.75, -3.4] },
    { label: 'Horseshoe gable', note: 'The curved end of the roof is left open for air. This arch-shaped gable, made of wood, becomes one of the commonest ornaments of early Indian stone building.', at: [-3, 5.4, 4.8] },
    { label: 'Timber railing', note: 'Posts with rails let into them. The stone railings round stupas are copies of a fence like this.', at: [-5.7, 1.2, 2.15] },
    { label: 'Treasury', note: 'A mud-walled store with one door and no window, and a guard beside it. The clay bins hold grain paid as tax.', at: [15.4, 1.9, -4.8] },
  ],
  modelledOn:
    'No single building. The number of posts and the open sides recall the best-known pillared hall of the age to have been excavated, at Kumrahar (Pataliputra, now Patna), which had some eighty polished stone pillars and probably a timber roof; the roof shape comes from reliefs at Bharhut and Sanchi',
  build(b) {
    const wood = mix(P.bark, P.hinokiAged, 0.3);
    const thatch = b.pick([mix(P.thatch, P.kayaThatchOld, 0.5), mix(P.thatch, P.kayaThatchOld, 0.6)]);
    const mud = P.mudWall;

    b.group({ at: [-3, 0, HZ] }, () => {
      // ---- the platform, with steps at the front
      b.box(22.4, FL, 14.6, P.gobarPlaster, { at: [0, 0, 0] });
      b.box(22.0, 0.04, 14.2, P.dungFloor, { at: [0, FL, 0] });
      b.stairs(3.4, FL, 1.2, 3, P.gobarPlaster, { at: [0, 0, 7.9] });
      b.deck(22.4, 14.6, FL, { at: [-3, 0, HZ] });

      // ---- forty posts: the aisles low, the nave tall, the middle row up to the ridge
      for (const z of ZS) {
        const h = Math.abs(z) === 6 ? AISLE : z === 0 ? NAVE + RISE - 0.6 : NAVE;
        for (const x of XS) {
          b.cyl(0.17, h, wood, { at: [x, FL, z], rTop: 0.14, segs: 6 });
        }
        b.box(XS[7] * 2 + 0.7, 0.24, 0.24, tint(wood, 0.04), { at: [0, FL + h - 0.12, z] });
      }
      // tie beams across
      for (const x of XS) {
        b.box(0.2, 0.22, 6.4, tint(wood, 0.04), { at: [x, FL + NAVE - 0.3, 0] });
        b.sym((s) => b.beam([x, FL + NAVE - 0.55, s * 3], [x, FL + AISLE + 0.1, s * 6.2], 0.14, 0.16, wood));
      }

      // ---- the railing between the outer posts, open at the steps
      const rail = (x0: number, z0: number, x1: number, z1: number) => {
        for (const y of [0.3, 0.62, 0.94]) b.beam([x0, FL + y, z0], [x1, FL + y, z1], 0.09, 0.16, tint(wood, 0.05));
      };
      for (let i = 0; i < 7; i++) if (i !== 3) rail(XS[i], 6, XS[i + 1], 6);
      rail(XS[0], -6, XS[7], -6);
      b.sym((s) => rail(s * XS[7], -6, s * XS[7], 6));

      // ---- the roofs: lean-tos over the aisles, the barrel over the nave
      b.sym((s) => {
        b.beam([0, FL + NAVE + 0.12, s * 2.85], [0, FL + AISLE - 0.28, s * 7.25], XS[7] * 2 + 1.9, 0.36, thatch);
      });
      const L = XS[7] * 2 + 1.7;
      const y = FL + NAVE - 0.02;
      const shell = barrel(3.75, RISE, 0.42);
      b.extrude(shell, L, thatch, { at: [0, y, 0], rotY: Math.PI / 2 });
      // the bargeboards that finish the ends, and the fan of ribs behind them
      const board = barrel(3.86, RISE + 0.1, 0.22);
      b.sym((s) => {
        b.extrude(board, 0.14, tint(wood, 0.1), { at: [s * (L / 2 + 0.06), y, 0], rotY: Math.PI / 2 });
        const x = s * (XS[7] + 0.05);
        for (const r of [-0.62, -0.31, 0, 0.31, 0.62]) b.beam([x, y + 0.1, r * 1.2], [x, y + Math.cos(r * 1.15) * (RISE - 0.55), r * 4.3], 0.08, 0.1, wood);
        b.box(0.12, 0.16, 6.4, wood, { at: [x, y + 0.9, 0] });
      });
      // ridge pole and pottery finials
      b.box(L, 0.16, 0.4, tint(thatch, -0.08), { at: [0, y + RISE - 0.06, 0] });
      for (const x of [-9, -6, -3, 0, 3, 6, 9]) b.lathe([[0.16, 0], [0.24, 0.16], [0.08, 0.32], [0.12, 0.42], [0, 0.7]], P.terracotta, { at: [x, y + RISE + 0.08, 0], segs: 6 });

      // ---- the porch: a small barrel gable over the steps
      const py = FL + AISLE + 0.25;
      const small = barrel(1.95, 1.75, 0.3);
      b.extrude(small, 5.6, tint(thatch, 0.02), { at: [0, py, 5.9] });
      b.extrude(barrel(2.04, 1.84, 0.18), 0.12, tint(wood, 0.1), { at: [0, py, 8.74] });
      b.sym((s) => {
        b.cyl(0.16, py + 0.05, wood, { at: [s * 1.7, 0, 8.45], rTop: 0.13, segs: 6 });
        b.box(0.2, 0.22, 3, wood, { at: [s * 1.7, py - 0.16, 7.2] });
      });
      b.box(3.7, 0.18, 0.2, wood, { at: [0, py - 0.1, 8.45] });
      for (const r of [-0.6, 0, 0.6]) b.beam([r * 0.5, py + 0.05, 8.5], [r * 1.5, py + 1.5 - r * r * 0.5, 8.5], 0.07, 0.07, wood);
      b.lathe([[0.12, 0], [0.18, 0.12], [0.06, 0.26], [0, 0.5]], P.terracotta, { at: [0, py + 1.75, 8.5], segs: 6 });

      // ---- the raised seat at the back, and mats before it
      b.box(4.2, 0.55, 2.0, P.gobarPlaster, { at: [0, FL, -4.6] });
      b.box(1.8, 0.3, 1.2, tint(P.gobarPlaster, 0.05), { at: [0, FL + 0.55, -4.7] });
      b.loose(() => {
        b.box(1.7, 0.1, 1.1, P.saffron, { at: [0, FL + 0.85, -4.7] });
        for (const [x, z] of [[-3.4, -1.6], [0, -1.4], [3.4, -1.6], [-3.4, 1.4], [3.4, 1.4]]) b.box(2.0, 0.03, 1.3, P.sand, { at: [x, FL + 0.04, z] });
      });
      b.collider(4.2, 2, { at: [-3, 0, HZ - 4.6] });
    });

    // ---- the treasury: thick mud walls under a flat mud roof, one door, and the guard's shelter
    b.group({ at: [15.4, 0, -8] }, () => {
      b.box(6.6, 0.4, 5.8, P.gobarPlaster);
      b.box(5.6, 2.9, 4.8, mud, { at: [0, 0.4, 0] });
      b.box(5.9, 0.35, 5.1, tint(mud, -0.06), { at: [0, 3.3, 0] });
      b.box(5.2, 0.1, 4.4, P.gobarPlaster, { at: [0, 3.62, 0] });
      for (const x of [-2, -1, 0, 1, 2]) b.log(0.09, 0.7, wood, { at: [x, 3.0, 2.5], axis: 'z', segs: 5 });
      b.panel(1.35, 2.0, wood, { at: [0, 0.4, 2.4], depth: 0.1 });
      b.panel(1.05, 1.8, tint(wood, -0.08), { at: [0, 0.42, 2.42], depth: 0.12 });
      b.box(1.2, 0.12, 0.12, P.iron, { at: [0, 1.35, 2.6] });
      b.stairs(1.6, 0.4, 0.7, 2, P.gobarPlaster, { at: [0, 0, 3.2] });
      b.collider(6.6, 5.8, { at: [15.4, 0, -8] });
      // the guard's lean-to, with spears and a shield against the wall
      b.sym((s) => b.cyl(0.08, 2.1, wood, { at: [s * 1.1 + 4.0 - 6.4, 0, 5.0], segs: 5 }));
      b.beam([-2.4, 2.6, 2.4], [-2.4, 2.0, 5.4], 2.9, 0.2, thatch);
      b.loose(() => {
        for (const x of [-3.0, -2.6, -2.2]) b.beam([x, 0.2, 3.1], [x, 2.35, 2.6], 0.04, 0.04, P.hinokiAged);
      });
    });

    // ---- grain bins: the tax in kind
    for (const [x, z, r] of [[13.4, 3.8, 0.95], [15.8, 3.2, 1.1], [18.1, 3.9, 0.9]] as const) {
      b.cyl(r * 0.95, 0.3, P.gobarPlaster, { at: [x, 0, z], segs: 10 });
      b.lathe([[r * 0.8, 0], [r, 0.7], [r * 0.95, 1.6], [r * 0.6, 2.0]], tint(P.gobarPlaster, 0.03), { at: [x, 0.3, z], segs: 10 });
      b.cone(r * 0.95, 0.7, thatch, { at: [x, 2.2, z], segs: 9 });
      b.collider(r * 2, r * 2, { at: [x, 0, z] });
    }
    bullockCart(b, [13.6, 0, 9.6], -0.5, { load: P.wheatRipe });

    // ---- a low mud wall with a timber gateway to the street
    const cap = tint(P.gobarPlaster, 0.03);
    wall(b, -21, -19, 21, -19, 1.7, 0.5, mud, cap);
    b.sym((s) => wall(b, s * 21, -18.7, s * 21, 17.7, 1.7, 0.5, mud, cap));
    wall(b, -21.2, 18, -5.2, 18, 1.7, 0.5, mud, cap);
    wall(b, -0.8, 18, 21.2, 18, 1.7, 0.5, mud, cap);
    b.torana(3.4, 4.4, wood, { at: [-3, 0, 18], timber: true, beams: 2 });
    b.sym((s) => torch(b, [-3 + s * 2.6, 0, 19]));
    yard(b, -20.7, 20.7, -4, 17.7, EARTH);
    b.box(3.2, 0.03, 12.4, P.dungFloor, { at: [-3, 0.03, 11.4], jitter: false });
    neem(b, 7.5, [-15.5, 0, 10.5]);
    b.box(3.2, 0.45, 3.2, P.gobarPlaster, { at: [-15.5, 0, 10.5] });
    neem(b, 6, [8, 0, -15.6]);
  },
};
