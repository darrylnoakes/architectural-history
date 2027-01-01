import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { NJ, bank, drainSlabs, ironGate, mortarCaps, quad, road, roomZ, soup } from './shared';

export const dugGate: BuildingDef = {
  id: 'dug-gate',
  name: 'The gate dug out',
  style: 'Archaeological site',
  date: '1970 to today',
  summary:
    'The mound was given over to vines, olives and threshing floors for two thousand years, and earth covered the gate. In 1902 R. A. S. Macalister began to cut trenches through the mound for the Palestine Exploration Fund, met half of this gate and took it for a castle of the Maccabees. ' +
    'Between 1964 and 1974 an American expedition, backed by Hebrew Union College, dug it out layer by layer, and all six rooms could be seen again. ' +
    'The walls stand 1 to 2 m high. Everything the gate was above that, brick, beams and roof, is gone, so every picture of it whole is partly guesswork. The mound is now a national park.',
  materials: ['Excavated field stone and ashlar', 'Earth', 'Gravel', 'Modern mortar', 'Steel'],
  modelledOn:
    'The gate of Gezer in Tel Gezer National Park. The dig of 1964 to 1974 was led in turn by G. Ernest Wright, William Dever and Joe Seger; Steven Ortiz and Samuel Wolff dug beside the gate from 2006 to 2017. The corner of the Bronze Age tower is brought closer than it is on the site, and the sign and railings are only typical.',
  lookFor: [
    { label: 'Six rooms, three a side', note: 'The plan that Yigael Yadin recognised by laying Macalister’s drawing beside the gates of Hazor and Megiddo.', at: [5, 0.8, roomZ(1)] },
    { label: 'Open drain', note: 'Many of the covering slabs are gone, so you can look down into the channel that ran the length of the passage.', at: [0, 0.3, -4] },
    { label: 'Cut-stone tower', note: 'The lowest courses of the front towers, still in headers and stretchers.', at: [-4.7, 1.2, 5.6] },
    { label: 'Stones of the older tower', note: 'A corner of the Middle Bronze Age tower, some seven centuries older than the gate and built of far bigger stones.', at: [12.3, 1.3, 4.95] },
    { label: 'Side of the trench', note: 'The earth that covered the gate, cut straight down. Its layers of soil, ash and chalk are what archaeologists date by.', at: [-11.4, 0.9, -9.5] },
  ],
  revisions: [
    { year: 1992, note: 'Towards the end of the twentieth century the tops of the walls were capped with fresh mortar to keep out rain, the rooms were strewn with gravel, and a rail and a sign were put up. The exact date was not found; the year is a stand-in.' },
    { year: 2008, note: 'From 2006 to 2017 summer teams under Steven Ortiz and Samuel Wolff dug west of the gate, in squares under a shade net with sandbags along the edges.' },
  ],
  build(b) {
    const grass = mix(P.summerGrass, P.bathaScrub, 0.3), earth = tint(P.rendzinaSoil, -0.07), floor = tint(P.rendzinaSoil, 0.02), H = 1.7;
    const later = b.since(2008), kept = b.since(1992);
    road(b, [[0, 15], [0, 5]], 3.6, tint(floor, 0.03));
    road(b, [[0, -14], [0, -15]], 3.6, tint(floor, 0.03));
    b.box(39.6, 0.03, 22.6, floor, { at: [0, 0, -3.6], ...NJ });
    ironGate(b, 'dug');
    drainSlabs(b, [[0, 5.6], [0, 9.6]], P.mizziLimestone, 0.06, (i) => i !== 1);

    // the earth left standing: higher ground east of the gate, and low banks where the slope was cut
    b.collider(9.6, 9.4, { at: [15.2, 0, -10.2] });
    bank(b, [10.2, 20, -15, -5.4], [10.7, 20, -15, -5.9], H, earth, grass);
    b.sym((s) => bank(b, s > 0 ? [8.6, 20, 7.4, 15] : [-20, -8.6, 7.4, 15], s > 0 ? [9.4, 20, 8, 12.5] : [-20, -9.4, 8, 12.5], 0.9, earth, grass));
    // layers in the cut faces
    const L: number[] = [], C: number[] = [];
    const seam = (T: number[], y: number, t: number, k: number) => {
      const e = (v: number) => 0.5 * (v / H) - 0.02;
      quad(T, [10.7, y, -5.4 - e(y)], [20, y + k, -5.4 - e(y + k)], [20, y + k + t, -5.4 - e(y + k + t)], [10.7, y + t, -5.4 - e(y + t)]);
      quad(T, [10.2 + e(y), y, -15], [10.2 + e(y), y, -5.8], [10.2 + e(y + t), y + t, -5.8], [10.2 + e(y + t), y + t, -15]);
    };
    seam(C, 0.45, 0.13, 0.12);
    seam(L, 0.85, 0.1, -0.1);
    seam(C, 1.25, 0.12, 0.06);
    soup(b, L, 0x5c5148);
    soup(b, C, P.nariChalk);

    // a corner of the Bronze Age tower: great stones in front of the wall
    const great = tint(P.mizziLimestone, -0.04);
    const blocks: [number, number, number, number, number, number][] = [ // x, z, y, w, h, d
      [10.3, 4.2, 0, 1.7, 1, 1.5], [12.2, 4.3, 0, 1.9, 0.95, 1.3], [14.1, 4.2, 0, 1.7, 1.05, 1.5], [16, 4.3, 0, 1.9, 0.9, 1.3], [10.2, 2.5, 0, 1.4, 0.95, 1.7],
      [10.4, 4.1, 1, 1.6, 0.85, 1.4], [12.3, 4.2, 0.95, 1.8, 0.8, 1.2], [14, 4.1, 1.05, 1.5, 0.8, 1.3], [10.3, 2.6, 0.95, 1.3, 0.8, 1.6], [10.6, 4, 1.85, 1.5, 0.7, 1.3],
    ];
    blocks.forEach(([x, z, y, w, h, d], i) => b.box(w, h, d, tint(great, ((i * 3) % 5) * 0.02 - 0.04), { at: [x, y, z], rotY: ((i * 7) % 5) * 0.025 - 0.05, ...NJ }));
    b.collider(7.7, 1.6, { at: [13.2, 0, 4.2] });
    b.collider(1.6, 1.8, { at: [10.3, 0, 2.5] });
    for (const [x, z, r] of [[8.6, 6.2, 0.45], [18.6, 3.4, 0.6], [-9.6, 4, 0.4], [-15, 3.4, 0.35]]) b.blob(r, great, { at: [x, r * 0.5, z], detail: 0, ...NJ });
    for (const [x, z, y] of [[13, -12.6, H], [17, -9, H], [18.2, -13.6, H], [-17.6, 10.6, 0.9], [15.6, 10.8, 0.9]]) b.blob(0.55, P.bathaScrub, { at: [x, y + 0.2, z], stretch: [1.2, 0.7, 1], detail: 0, ...NJ });

    // ---- the west side: higher ground until the squares are opened in it
    b.collider(9.6, 9.4, { at: [-15.2, 0, -10.2] });
    if (!later) bank(b, [-20, -10.2, -15, -5.4], [-20, -10.7, -15, -5.9], H, earth, grass);
    else {
      // two squares cut down to the floor of the old gate, with a baulk of earth between and round them
      const xs = [-20, -19.2, -15.5, -14.7, -10.9, -10.2], z0 = -13.8, z1 = -6.6;
      b.solid(() => {
        for (const [a, c] of [[0, 1], [2, 3], [4, 5]]) b.box(xs[c] - xs[a], H, 9.6, earth, { at: [(xs[a] + xs[c]) / 2, 0, -10.2], ...NJ });
        for (const [a, c] of [[1, 2], [3, 4]]) for (const [p, q] of [[-15, z0], [z1, -5.4]]) b.box(xs[c] - xs[a], H, q - p, earth, { at: [(xs[a] + xs[c]) / 2, 0, (p + q) / 2], ...NJ });
        for (const [a, c] of [[0, 1], [2, 3], [4, 5]]) b.box(xs[c] - xs[a], 0.04, 9.6, grass, { at: [(xs[a] + xs[c]) / 2, H, -10.2], ...NJ });
        for (const [a, c] of [[1, 2], [3, 4]]) for (const [p, q] of [[-15, z0], [z1, -5.4]]) b.box(xs[c] - xs[a], 0.04, q - p, grass, { at: [(xs[a] + xs[c]) / 2, H, (p + q) / 2], ...NJ });
      });
      b.box(9, 0.05, 8, tint(floor, -0.03), { at: [-15.1, 0, -10.2], ...NJ });
      // a wall coming to light in one of them
      b.ashlar(3.6, 0.7, 0.8, P.fieldStone, { at: [-12.8, 0.04, -9.4], manner: 'rubble', stones: 30, only: ['+z', '-z'], ...NJ });
      b.ashlar(0.8, 0.5, 5, P.fieldStone, { at: [-17.8, 0.04, -10.4], manner: 'rubble', stones: 30, only: ['+x', '-x'], ...NJ });
      // sandbags along the edges, buckets, the net on its poles
      for (let i = 0; i < 13; i++) b.box(0.62, 0.2, 0.36, tint(P.linenSail, (i % 3) * 0.03 - 0.03), { at: [-19 + i * 0.68, H + 0.03, -6.35], rotY: ((i * 5) % 3) * 0.08 - 0.08, ...NJ });
      for (let i = 0; i < 9; i++) b.box(0.36, 0.2, 0.62, tint(P.linenSail, (i % 3) * 0.03 - 0.03), { at: [-10.62, H + 0.03, -13.3 + i * 0.72], ...NJ });
      for (const [x, z] of [[-13.6, -7.6], [-12, -12], [-16.6, -7.4]]) b.cyl(0.14, 0.28, P.black, { at: [x, 0.05, z], rTop: 0.18, segs: 8, ...NJ });
      const X = [-19.5, -15.1, -10.6], Z = [-14.6, -5.8];
      for (const x of X) for (const z of Z) b.cyl(0.05, 2.5, P.steel, { at: [x, H, z], segs: 5, ...NJ });
      const net: number[] = [];
      for (let i = 0; i < 2; i++) { const xm = (X[i] + X[i + 1]) / 2, y = H + 2.5, s = y - 0.35; quad(net, [X[i], y, Z[1]], [xm, s, Z[1] - 0.4], [xm, s, Z[0] + 0.4], [X[i], y, Z[0]]); quad(net, [xm, s, Z[1] - 0.4], [X[i + 1], y, Z[1]], [X[i + 1], y, Z[0]], [xm, s, Z[0] + 0.4]); }
      soup(b, net, 0x40463f);
    }

    // ---- made safe for visitors
    if (kept) {
      mortarCaps(b, tint(P.limePlasterLevant, -0.02));
      b.sym((s) => { for (let i = 0; i < 3; i++) b.box(3.1, 0.05, 2, P.gravel, { at: [s * 4.35, 0.04, roomZ(i)], ...NJ }); });
      b.sym((s) => {
        for (let i = 0; i < 4; i++) b.box(0.07, 1.05, 0.07, P.steel, { at: [s * 2.05, 0, 7 + i * 2.4], ...NJ });
        for (const y of [0.55, 1]) b.box(0.05, 0.05, 7.2, P.steel, { at: [s * 2.05, y, 10.6], ...NJ });
      });
      b.group({ at: [3.4, 0, 9.4], rotY: -0.25 }, () => {
        for (const x of [-0.55, 0.55]) b.box(0.08, 0.95, 0.08, P.steel, { at: [x, 0, 0], ...NJ });
        b.box(1.5, 0.06, 0.95, P.shikunPlaster, { at: [0, 0.98, 0], rot: [0.5, 0, 0], ...NJ });
      });
    }
  },
};
