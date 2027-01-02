import { P, cisternHead, vineRow, oliveTree, donkey, goat, mix, tint, type BuildingDef } from '@ah/kit';
import { Bag, BIGJAR, DARK, STILL, bars, baskets, boxes, ground, heap, pots, sunk, yard, type Hole, type P2, type V } from './shared';

/*
 * The house stands across the back, z -14 to -7.6. Under the yard in front of it, z -5.6 to 13, the chalk is
 * hollowed out: the press room on the right (centre PX, PZ), the dovecote on the left (centre DX, DZ), the
 * stair down on the far right. In the town the crust is whole and only the stair shows.
 */
const D = 2.4; // depth of the floors; in life about twice as much
const PX = 2.4, PZ = 3.6, DX = -7.4, DZ = 3.6;
const SX0 = 7.0, SX1 = 10.8; // the stair, from the doorway to its top

/** The press room: a rounded oblong, narrower at the top than on the floor. */
const room = (hx: number, hz: number): P2[] => Array.from({ length: 16 }, (_, i) => {
  const a = ((i + 0.5) / 16) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), f = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), 0.62);
  return [PX + f(s) * hx, PZ + f(c) * hz] as P2;
});
/** The dovecote: a cross, with arms 2 m wide. */
const CROSS: P2[] = ([[-1, 4], [1, 4], [1, 1], [3.6, 1], [3.6, -1], [1, -1], [1, -4], [-1, -4], [-1, -1], [-3.6, -1], [-3.6, 1], [-1, 1]] as P2[]).map(([x, z]) => [DX + x, DZ + z]);

export const undergroundPress: BuildingDef = {
  id: 'underground-press',
  name: 'Press under the ground',
  style: 'Hellenistic rock-cut industry',
  date: 'about 200 BC',
  summary:
    'A house with its works cut in the chalk below the yard. Under a hard crust the chalk is soft enough for a pick, and it stays cool in summer and mild in winter, when olives are pressed and oil must not set. ' +
    'Olives were crushed under a round stone turning in a basin, and pressed by two beams with stone weights. Next door is a dovecote: hundreds of small niches in a cross-shaped room, for birds raised for meat, for sacrifice and for their dung, which fed the fields. ' +
    'The rooms are shown 2.4 metres deep; the real ones were often twice that. Crushing by a turning stone was new here in these centuries and may have come with the Greeks.',
  materials: ['chalk', 'field stone', 'mud plaster', 'timber', 'limestone weights'],
  modelledOn:
    'Maresha, about 40 km south of Lod, where Amos Kloner and others explored the caves under the lower town from 1989. Oil works were found in 22 cave systems, and dovecotes by the score. Rock-cut presses and dovecotes are known in many villages of these foothills. The house above is a plain one of the time.',
  influences: ['greek-plan'],
  lookFor: [
    { label: 'Crushing basin', note: 'A stone wheel on edge rolls round the basin, pushed by a man or a donkey. It breaks far more olives in a day than a roller pushed by hand.', at: [5.0, -1.1, 4.5] },
    { label: 'Beam press', note: 'The end of the beam sits in a niche cut in the chalk, so the rock itself holds it down. Three stones hang from the other end.', at: [-0.2, -0.75, 4.2] },
    { label: 'Dovecote', note: 'Rows of niches the size of a pigeon’s nest. Maresha had tens of thousands. The birds flew in and out by a hole in the roof.', at: [DX, -1.0, DZ - 3.95] },
    { label: 'Stair', note: 'The only way in on foot. Jars and sacks went up and down by it, or by a rope through a hole.', at: [9.2, -0.7, PZ] },
    { label: 'House above', note: 'Built of the stone that came out of the caves, which is why quarry and cellar are the same hole.', at: [-2.5, 1.8, -7.5] },
  ],
  build(b) {
    const chalk = P.chalkCut, crust = tint(P.nariChalk, -0.03), stone = b.pick([P.mizziLimestone, tint(P.mizziLimestone, -0.03)]), mud = b.pick([P.mudPlasterLevant, P.limePlasterLevant]), open = b.cutaway;
    // ---- the crust of the yard and what is cut below it
    const edge: P2[] = [[-13.4, -5.4], [13.2, -5.4], [13.2, 13], [-13.4, 13]];
    const holes: Hole[] = [
      { pts: room(4.1, 3.3), foot: room(4.5, 3.7), depth: D, wall: chalk, floor: tint(chalk, -0.08), closed: !open },
      { pts: CROSS, depth: D, wall: chalk, floor: tint(chalk, -0.12), closed: !open },
      { pts: [[SX0, PZ - 0.65], [SX0, PZ + 0.65], [SX1, PZ + 0.65], [SX1, PZ - 0.65]], depth: D, wall: tint(chalk, -0.03), floor: tint(chalk, -0.1) },
    ];
    sunk(b, edge, holes, crust);
    // the stair, and the doorway at its foot
    const n = 11, run = 3.5, ST = new Bag();
    for (let i = 1; i < n; i++) ST.box(SX1 - ((i - 0.5) * run) / (n - 1), -D, PZ, run / (n - 1), D - (i * D) / n, 1.28);
    ST.put(b, tint(chalk, -0.05), STILL);
    b.panel(0.95, 1.75, DARK, { at: [SX0, -D, PZ], facing: '+x', shape: 'round', ...STILL });
    boxes(b, [[(SX0 + SX1) / 2 + 0.2, 0.09, PZ - 0.85, 4.2, 0.5, 0.3], [(SX0 + SX1) / 2 + 0.2, 0.09, PZ + 0.85, 4.2, 0.5, 0.3]], stone);
    for (let i = 1; i < n; i++) b.deck(run / (n - 1), 1.3, -(i * D) / n, { at: [SX1 - ((i - 0.5) * run) / (n - 1), 0, PZ] });

    if (open) {
      // ---- the press room: two beams with their ends in the rock, the crushing basin, jars
      for (const x of [-0.2, 1.9]) {
        b.beamPress({ at: [x, -D, PZ - 0.45], len: 5.2, weights: 3, wall: false });
        b.panel(0.75, 1.15, DARK, { at: [x, -D + 0.85, PZ - 3.55], facing: '+z', shape: 'round', depth: 0.1, ...STILL });
      }
      b.crushBasin(0.95, { at: [5.0, -D, PZ + 0.9], rotY: -1.9, stone: P.mizziLimestone });
      pots(b, [[5.2, -D, PZ - 2.4], [4.2, -D, PZ - 2.7], [6.0, -D, PZ - 1.6]], BIGJAR, P.terracotta, { n: 8 });
      heap(b, 3.6, PZ + 2.5, 0.6, 0.45, 0x3f3128, { y: -D }); baskets(b, [[-1.3, -D, PZ + 1.0], [-1.4, -D, PZ + 0.2]], 0x55502f);
      b.box(0.12, 0.1, 0.12, P.windowLit, { at: [3.4, -D + 1.5, PZ - 3.42] }); b.light([3.4, -D, PZ - 2], 3.5, 0xffb060); b.box(0.12, 0.1, 0.12, P.windowLit, { at: [DX, -D + 0.05, DZ] }); b.light([DX, -D, DZ], 3, 0xffb060);
      // ---- the dovecote: rows of niches in every wall of the cross, each with its ledge
      const N = new Bag(), L = new Bag();
      CROSS.forEach((p, i) => {
        const q = CROSS[(i + 1) % CROSS.length], len = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / len, uz = (q[1] - p[1]) / len, nx = uz, nz = -ux, m = Math.floor((len - 0.2) / 0.42);
        // the way into the room is on the inside of the outline
        const inside = Math.hypot((p[0] + q[0]) / 2 + nx * 0.5 - DX, (p[1] + q[1]) / 2 + nz * 0.5 - DZ) < Math.hypot((p[0] + q[0]) / 2 - DX, (p[1] + q[1]) / 2 - DZ) ? 1 : -1;
        const at = (u: number, y: number, e: number): V => [p[0] + ux * u + nx * e * inside, y, p[1] + uz * u + nz * e * inside];
        for (let r = 0; r < 4; r++) {
          const y = -D + 0.62 + r * 0.42;
          for (let k = 0; k < m; k++) { const u = (len - (m - 1) * 0.42) / 2 + k * 0.42; N.quad(at(u - 0.12, y, 0.02), at(u + 0.12, y, 0.02), at(u + 0.12, y + 0.24, 0.02), at(u - 0.12, y + 0.24, 0.02)); }
        }
      });
      N.put(b, 0x6d6558, STILL); L.put(b, tint(chalk, 0.02), STILL);
      // doves
      const V = new Bag(); for (const [x, z] of [[DX + 0.4, DZ + 2], [DX - 0.3, DZ + 0.4], [DX + 1.9, DZ + 0.3], [DX - 2, DZ - 0.4]]) V.turn(x, z, [[0, -D], [0.09, -D + 0.08], [0.05, -D + 0.18], [0, -D + 0.24]], 5);
      b.loose(() => { V.put(b, 0xc9c6c0); });
    } else {
      // the birds' hole in the crust, with a low ring of stones
      new Bag().turn(DX, DZ, [[0.75, 0.09], [0.7, 0.45], [0.45, 0.45], [0.42, 0.12]], 10).put(b, stone); b.cyl(0.42, 0.03, DARK, { at: [DX, 0.1, DZ], segs: 10, ...STILL });
      new Bag().turn(PX + 0.4, PZ + 0.6, [[0.65, 0.09], [0.6, 0.4], [0.4, 0.4], [0.38, 0.12]], 9).put(b, stone); b.cyl(0.38, 0.03, DARK, { at: [PX + 0.4, 0.1, PZ + 0.6], segs: 9, ...STILL });
    }

    // ---- the house: a low range of three rooms and an upper room, flat roofed
    ground(b, [[-13.4, -5.3], [13.2, -5.3], [13.2, -15.2], [-13.4, -15.2]], tint(P.rendzinaSoil, -0.02), 0.06);
    const w = { manner: 'rubble' as const, stones: 110, upper: { from: 1.1, color: mud }, jitter: false };
    b.ashlar(13, 3, 6.4, stone, { at: [-3.4, 0, -10.8], ...w, only: ['+z', '+x'], openings: [{ x: 0.9, w: 1.1, h: 1.9 }, { x: -4, w: 1.1, h: 1.9 }, { x: 4.2, sill: 1.4, w: 0.6, h: 0.7 }, { side: '+x', x: 0.5, sill: 1.5, w: 0.6, h: 0.7 }, { side: '-z', x: -3, sill: 1.7, w: 0.5, h: 0.5 }, { side: '-z', x: 2.5, sill: 1.7, w: 0.5, h: 0.5 }] });
    b.mudRoof(13, 6.4, mud, { at: [-3.4, 3, -10.8], parapet: 0.4, logColor: P.cedarBeam, spacing: 1, only: ['+z'] });
    b.ashlar(5, 2.6, 5, stone, { at: [-7.2, 3.2, -11.3], manner: 'plain', upper: { from: 0.02, color: tint(mud, 0.02) }, openings: [{ w: 0.95, h: 1.85 }, { side: '+x', w: 0.55, h: 0.75, sill: 1.1 }, { side: '-x', w: 0.55, h: 0.75, sill: 1.1 }] });
    b.mudRoof(5, 5, mud, { at: [-7.2, 5.8, -11.3], parapet: 0.35, logColor: P.cedarBeam, spacing: 1, only: ['+z'] });
    b.stairs(1.0, 3.25, 5.2, 13, tint(stone, -0.02), { at: [3.65, 0, -11.2] });
    pots(b, [[0.6, 3.27, -12.8], [1.2, 3.27, -12.9], [1.7, 3.27, -12.6]], BIGJAR, P.terracotta, { n: 7 });
    ground(b, [[-3.4, -9], [-0.4, -9], [-0.4, -11.4], [-3.4, -11.4]], P.reedMat, 3.33); heap(b, -1.9, -10.2, 0.9, 0.16, 0x8c5a3c, { y: 3.33 });

    // ---- the yard: walls, a cistern head, a shed for the donkey, spoil, spare weights
    yard(b, [-13.6, 13.4, -15.2, 13.2], 1.7, 0.5, stone, [['+z', 3, 3]]);
    cisternHead(b, [-11.6, 0.09, 11.0], 0.3, { r: 0.42, h: 0.5, color: stone, trough: true });
    b.group({ at: [9.4, 0.06, -12] }, () => { const P0: [V, V, number][] = [-3, 0, 3].map((x) => [[x, 0, 2.2], [x, 2.2, 2.2], 0.18]); P0.push([[-3.3, 2.2, 2.2], [3.3, 2.2, 2.2], 0.18]); bars(b, P0, P.cedarBeam); b.shed(6.8, 5.4, 0.45, mix(P.reed, mud, 0.4), { at: [0, 2.28, -0.2], high: '-z' }); boxes(b, [[0, 0, -2.5, 6, 0.6, 0.6]], stone); });
    donkey(b, [9.2, 0.06, -11.2], 2.6); goat(b, [6.0, 0.09, -7.0], 1.2);
    heap(b, -11.6, -8.0, 1.1, 0.8, chalk, { n: 8 }); heap(b, 11.7, 9.6, 1.1, 0.6, 0x3f3128);
    const G = new Bag(); for (const [x, z] of [[10.2, 11.7], [9.4, 11.9], [8.6, 11.6]]) G.turn(x, z, [[0.4, 0.09], [0.42, 0.6], [0.3, 0.85], [0, 0.85]], 8); G.put(b, tint(P.mizziLimestone, 0.02));
    baskets(b, [[7.0, 0.09, 11.8], [6.2, 0.09, 12.0]], 0x55502f, 0.36); pots(b, [[12.0, 0.09, 5.4], [12.1, 0.09, 6.2]], BIGJAR, P.terracotta);
    b.box(0.2, 0.14, 0.05, P.windowLit, { at: [-1.6, 1.5, -7.56] }); b.light([-1.6, 0.1, -6.4], 3.2, 0xffb060);

    // olives spread on mats, a vine on poles, a tree in a pocket of earth
    b.loose(() => { boxes(b, [[-9.6, 0.09, -3.0, 3.4, 0.04, 2.2], [-5.4, 0.09, -3.0, 3.4, 0.04, 2.2]], P.reedMat); boxes(b, [[-9.6, 0.13, -3.0, 2.9, 0.06, 1.8], [-5.4, 0.13, -3.0, 2.9, 0.06, 1.8]], 0x55502f); });
    vineRow(b, 8, [-6.2, 0.09, 11.4], 0, { trellis: true }); ground(b, [[-1.6, -3.9], [0.4, -4.1], [0.8, -2.2], [-1.2, -1.9]], P.terraRossa, 0.13); oliveTree(b, 4.4, [-0.4, 0.05, -3], { seed: 5 });

    // ---- the crust can be walked on; below, the floors (the kit's own cuts do this for boxes)
    b.collider(13, 6.4, { at: [-3.4, 0, -10.8] }); b.collider(4.2, 0.3, { at: [9.1, 0, PZ - 0.85] }); b.collider(4.2, 0.3, { at: [9.1, 0, PZ + 0.85] });
    if (open) {
      b.deck(8.4, 7, -D, { at: [PX, 0, PZ] }); b.deck(2, 8, -D, { at: [DX, 0, DZ] }); b.deck(7.2, 2, -D, { at: [DX, 0, DZ] });
      b.deck(26.6, 5.2, 0.09, { at: [-0.1, 0, -2.8] }); b.deck(26.6, 5.3, 0.09, { at: [-0.1, 0, 10.3] }); b.deck(2.4, 7.4, 0.09, { at: [-12.2, 0, PZ] }); b.deck(2, 7.4, 0.09, { at: [-2.8, 0, PZ] }); b.deck(2.4, 7.4, 0.09, { at: [12, 0, PZ] });
    } else { b.deck(20.4, 18.4, 0.09, { at: [-3.2, 0, 3.8] }); b.deck(6.2, 8.2, 0.09, { at: [10.1, 0, -1.3] }); b.deck(6.2, 8.4, 0.09, { at: [10.1, 0, 8.7] }); b.deck(2.4, 1.6, 0.09, { at: [12, 0, PZ] }); }
  },
};
