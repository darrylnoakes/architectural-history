import { P, mix, neem, tint, type BuildingDef } from '@ah/kit';
import { Bag, DUST, NJ, fr, merlonRing, merlons, openLeaf, patches, prismX, road, roundPatches, torch, type Pt } from './shared';

const H = 6.2; // the wall walk
const WF = 1.3, WB = -1.3; // faces of the curtain at the top; the outer one leans back
const TX = 5.7, TZ = 0.9, TH = 8.6, R0 = 3.35, R1 = 2.75; // the round towers

export const sultanateGate: BuildingDef = {
  id: 'sultanate-gate',
  name: 'Gate of a garrison town',
  style: 'Delhi Sultanate',
  date: 'c. 1290 to 1500',
  summary:
    'The Sultans of Delhi held the plain through small garrisons on the roads. The chronicler Barani says that Balban, sultan from 1266 to 1287, built forts at troubled places along the Doab and manned them. ' +
    'This gate is of that kind: rubble laid in strong lime mortar, thick at the foot and leaning back, between two round towers, with nothing on it for show. ' +
    'The outer opening is a true arch, wedge-shaped stones that hold one another up, still a new thing here; the inner one is bridged in the old way, by a stone beam on projecting corbels. ' +
    'No wall of this age is known at Mathura, so the model is generic, after what stands at Delhi and Bayana.',
  materials: ['quartzite and sandstone rubble', 'lime mortar', 'dressed red sandstone at the arch', 'lime plaster', 'timber doors with iron'],
  modelledOn:
    'No single building. The battered rubble walls, round bastions and rounded merlons follow the Sultanate defences of Delhi and the hill fort of Bayana, much altered later; sizes are scaled down to a small town.',
  influences: ['arch-and-dome'],
  lookFor: [
    { label: 'True pointed arch', note: 'Wedge-shaped stones (voussoirs) meet at a point and press against each other. The tomb of Sultan Balban at Delhi, of about 1287, is often given as the first in India.', at: [0, 4.9, 3.0] },
    { label: 'Corbelled lintel', note: 'On the town side the masons went back to what they knew: brackets stepping out from each jamb to carry a flat stone.', at: [0, 4.05, -3.3] },
    { label: 'Battered tower', note: 'The wall is thicker at the foot than at the top, which steadies loose rubble and leaves no upright face to hide under.', at: [-6.6, 2.4, 4.0] },
    { label: 'Arrow slits', note: 'Narrow outside and wide within, so that an archer can swing his bow. There were no cannon to fear yet.', at: [6.4, 5.4, 3.75] },
    { label: 'Guard room', note: 'A flat-roofed room against the wall for the men who shut the gate at dusk and questioned strangers.', at: [-8.2, 2.9, -3.9] },
  ],
  build(b) {
    const stone = b.pick([mix(P.ghatStone, P.limewashOld, 0.45), mix(P.dholpurBeige, P.ghatStone, 0.5)]);
    const dressed = P.sikriRed;
    const dark = tint(stone, -0.09);
    road(b, 1.75, -14, 14, DUST);

    // ---- the curtain wall, running out of the plot on both sides
    const sec: Pt[] = [[2.0, 0], [WF, H], [WB, H], [-1.55, 0]];
    b.sym((s) => {
      const T = new Bag();
      prismX(T, s * 4.2, s * 18, sec);
      T.add(b, stone);
      const a = s > 0 ? 8.4 : -18, c = s > 0 ? 18 : -8.4;
      b.box(c - a, 0.55, 0.5, tint(stone, 0.02), { at: [(a + c) / 2, H, WF - 0.25], ...NJ });
      const M = new Bag();
      merlons(M, fr([0, 0, WF - 0.25]), a, c, H + 0.55, 1.05, 1.12, 'round', 0.25);
      M.add(b, tint(stone, 0.03));
      // the merlons stand on the parapet's middle line
      patches(b, fr([0, 0, 0]), a, c, 0.1, H - 0.2, 60, stone, { out: (y) => 2.0 + ((WF - 2.0) * y) / H, w: 0.75, h: 0.4 });
      patches(b, fr([0, 0, 0], Math.PI), -c, -a, 0.1, H - 0.2, 40, stone, { out: (y) => 1.55 + ((-WB - 1.55) * y) / H, w: 0.75, h: 0.4 });
      // slits half way up
      for (const x of [10.6, 13.5, 16.4]) b.box(0.16, 1.0, 0.5, P.black, { at: [s * x, 3.0, 1.46], ...NJ });
    });

    // ---- the two towers
    b.sym((s) => {
      b.cyl(R0, TH, stone, { at: [s * TX, 0, TZ], rTop: R1, segs: 20, ...NJ });
      roundPatches(b, s * TX, TZ, R0, R1, TH - 0.4, 90, stone);
      b.cyl(R1 + 0.12, 0.28, tint(stone, 0.05), { at: [s * TX, TH - 0.5, TZ], segs: 20, ...NJ });
      const M = new Bag();
      merlonRing(M, s * TX, TZ, TH, R1, 13, 1.15, 'round');
      M.add(b, tint(stone, 0.03));
      for (const [y, as] of [[5.0, [-0.62, 0.05, 0.72]], [2.2, [-0.3, 0.45]]] as const) for (const a of as) {
        const r = R0 + ((R1 - R0) * (y + 0.5)) / TH;
        b.box(0.17, 1.05, 0.3, P.black, { at: [s * TX + Math.sin(a * s) * (r - 0.08), y, TZ + Math.cos(a) * (r - 0.08)], rotY: a * s, ...NJ });
      }
    });

    // ---- the gate block between them: arch outside, corbelled lintel inside, a chamber over the passage
    const gw = 6.4, gh = 7.6;
    b.archway(gw, gh, stone, { at: [0, 0, 1.85], t: 2.1, shape: 'pointed', open: 3.6, openH: 5.0 });
    // the dressed face of the arch: jambs and a band of voussoirs, with the joints drawn
    b.archway(5.0, 6.3, dressed, { at: [0, 0, 2.96], t: 0.16, shape: 'pointed', open: 3.6, openH: 5.0, surround: tint(dressed, 0.07) });
    const J = new Bag();
    const f = fr([0, 0, 3.05]);
    for (let y = 0.45; y < 6.2; y += 0.52) for (const s of [1, -1]) {
      const x0 = y < 3.0 ? 1.84 : y < 5.2 ? 2.2 : 0.2, x1 = 2.48;
      J.quad(f(s > 0 ? x0 : -x1, y, 0), f(s > 0 ? x1 : -x0, y, 0), f(s > 0 ? x1 : -x0, y + 0.04, 0), f(s > 0 ? x0 : -x1, y + 0.04, 0));
    }
    J.add(b, tint(dressed, -0.08));
    b.box(5.3, 0.22, 0.3, tint(dressed, 0.04), { at: [0, 6.3, 2.98], ...NJ });
    for (const x of [-1.4, 1.4]) b.box(0.18, 0.85, 0.12, P.black, { at: [x, 6.65, 2.9], ...NJ });
    // passage walls and the inner face
    b.sym((s) => {
      b.box(1.4, gh, 4.0, stone, { at: [s * 2.5, 0, -1.2], ...NJ });
      patches(b, fr([s * 1.8, 0, -1.2], s > 0 ? -Math.PI / 2 : Math.PI / 2), -1.9, 1.9, 0.1, 3.4, 12, stone);
      b.box(0.36, 3.1, 0.5, dressed, { at: [s * 1.72, 0, -3.1], ...NJ });
      for (let i = 0; i < 3; i++) b.box(0.42 + i * 0.32, 0.27, 0.62, tint(dressed, i * 0.025), { at: [s * (1.72 - i * 0.16 + 0.05), 3.1 + i * 0.27, -3.1], ...NJ });
    });
    b.box(4.2, 0.5, 0.66, tint(dressed, 0.04), { at: [0, 3.91, -3.12], ...NJ });
    b.box(3.7, gh - 4.41, 4.0, stone, { at: [0, 4.41, -1.2], ...NJ });
    patches(b, fr([0, 0, -3.2], Math.PI), -3.1, 3.1, 4.5, gh - 0.1, 16, stone);
    for (const x of [-1.2, 1.2]) b.box(0.18, 0.85, 0.1, P.black, { at: [x, 5.6, -3.2], ...NJ });
    b.box(gw + 0.1, 0.2, 6.2, tint(stone, 0.04), { at: [0, gh, -0.15], ...NJ });
    const G = new Bag();
    merlons(G, fr([0, 0, 2.6]), -2.7, 2.7, gh + 0.2, 1.1, 1.08, 'round', 0.24);
    merlons(G, fr([0, 0, -3.0], Math.PI), -3.2, 3.2, gh + 0.2, 0.75, 1.06, 'round', 0.18);
    G.add(b, tint(stone, 0.03));

    // ---- the doors, folded back in the passage
    b.sym((s) => openLeaf(b, s * 1.7, -1.7, 0.1, 3.7, -s, tint(P.oakDark, 0.02), { studs: P.iron }));

    // ---- inside: the guard room, and a stair along the wall to the walk
    b.box(5.4, 3.0, 3.0, tint(stone, 0.03), { at: [-9.6, 0, -2.95] });
    b.box(5.7, 0.2, 3.3, tint(stone, 0.06), { at: [-9.6, 3.0, -2.95], ...NJ });
    b.box(5.5, 0.4, 0.22, stone, { at: [-9.6, 3.2, -4.36], ...NJ });
    b.panel(0.95, 1.9, P.black, { at: [-8.2, 0.12, -4.45], facing: '-z' });
    b.panel(0.45, 0.55, P.black, { at: [-10.6, 1.5, -4.45], facing: '-z' });
    b.box(1.35, 0.2, 0.2, dressed, { at: [-8.2, 2.05, -4.5], ...NJ });
    b.box(2.4, 0.42, 0.7, dark, { at: [-10.9, 0, -4.9], ...NJ });
    const n = 24, x0 = 15.6, x1 = 8.6;
    for (let i = 0; i < n; i++) {
      const w = (x0 - x1) / n;
      b.box(w + 0.01, (H * (i + 1)) / n, 1.5, i % 2 ? stone : tint(stone, 0.03), { at: [x0 - w * (i + 0.5), 0, -2.2], ...NJ });
    }
    b.box(3.2, H, 1.5, stone, { at: [7.0, 0, -2.2], ...NJ });
    b.box(0.3, 0.6, 3.2, stone, { at: [3.4, H + 0.0, -0.3], ...NJ });

    // spears by the guards' door, a water jar, a horse trough, a heap of spare stones, a tree
    b.loose(() => {
      for (let i = 0; i < 4; i++) b.beam([-7.2 + i * 0.12, 0, -5.0], [-7.15 + i * 0.12, 2.5, -4.5], 0.045, 0.045, P.oakDark, NJ);
      b.lathe([[0.16, 0], [0.33, 0.25], [0.3, 0.45], [0.14, 0.56], [0.2, 0.64]], P.terracotta, { at: [-6.3, 0, -4.4], segs: 8, ...NJ });
    });
    b.box(2.6, 0.55, 0.8, dark, { at: [9.5, 0, -6.6], ...NJ });
    b.box(2.3, 0.02, 0.5, P.water, { at: [9.5, 0.55, -6.6], mat: 'glass', ...NJ });
    b.loose(() => {
      for (let i = 0; i < 7; i++) b.blob(b.range(0.22, 0.4), i % 2 ? stone : dark, { at: [12.6 + (i % 4) * 0.5, 0.15 + (i > 3 ? 0.35 : 0), 5.0 + (i % 3) * 0.4], detail: 0, ...NJ });
    });
    neem(b, 8.5, [-12.5, 0, -9.5]);

    torch(b, [-3.0, 2.7, 3.2], [0, 1], [-2.6, 0.05, 4.4]);
    torch(b, [2.6, 2.7, -3.5], [0, -1], [2.2, 0.05, -4.4]);

    // ---- walking
    b.sym((s) => {
      b.collider(1.5, 6.2, { at: [s * 2.55, 0, -0.1] });
      b.collider(6.2, 6.2, { at: [s * (TX + 0.2), 0, TZ] });
      b.collider(9.4, 3.6, { at: [s * 13.3, 0, 0.2] });
    });
    b.collider(5.5, 3.2, { at: [-9.6, 0, -2.95] });
    b.collider(10.2, 1.6, { at: [10.5, 0, -2.2] });
    b.collider(2.6, 0.8, { at: [9.5, 0, -6.6] });
  },
};
