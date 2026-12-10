import { P, tint, mix, type BuildingDef } from '@ah/kit';
import { BANK, FOOT, band, side, boat, canalWalls, stair, stairPts, stairLine, lineBand, stairDecks, nosings, steps, soup, boxSoup, type ZY } from './shared';

export const stoneBeamBridge: BuildingDef = {
  id: 'stone-beam-bridge',
  name: 'Stone beam bridge',
  style: 'Northern Song',
  date: 'c. 1050',
  summary:
    'Under the Song the town rebuilds its bridges in stone. Long slabs of purplish Wukang stone, quarried at Deqing in Zhejiang and brought by boat, lie across slender stone piers in three spans; the middle span is level and the highest, and the side spans rise to it in long, low steps. ' +
    'The canal itself is now walled in squared stone, with steps down to the water. ' +
    'Wukang stone was the first stone Suzhou built its bridges of, and the Pingjiang map, cut in 1229, shows 359 bridges in the city. Stone beam bridges of the Song still stand in Jiangnan, among them the Bazi Bridge at Shaoxing, rebuilt in 1256.',
  materials: ['Wukang stone (a purplish volcanic tuff)', 'squared stone canal walls', 'stone paving'],
  modelledOn: 'Generic: the stone beam bridges of the Song in Suzhou and Shaoxing',
  lookFor: [
    { label: 'Stone beams', note: 'Slabs of stone about six metres long span from pier to pier; stone is strong in compression but weak in bending, so the spans stay short.', at: [1.65, 2.05, 0] },
    { label: 'Pier', note: 'Each pier is a stack of stone with a cap slab, pointed up and down the canal.', at: [2.5, 0.4, -2.9] },
    { label: 'Steps', note: 'The roadway climbs to the middle span in shallow steps, easy for porters and wheelbarrows.', at: [0, 1.6, 6.0] },
    { label: 'Stone railing', note: 'Low panels of stone between square posts.', at: [-1.6, 2.9, -1.5] },
    { label: 'Canal wall', note: 'From the Song the canals were walled in squared stone, with steps down to the water for washing and boats.', at: [-6.4, -0.6, 7.6] },
  ],
  build(b) {
    b.noCollide();
    const stone = P.wukangStone;
    const dark = tint(stone, -0.07);
    const light = tint(stone, 0.06);
    const W = 3.2;
    const H = 2.4;
    const PZ = 2.9; // piers
    const s = stair(H, PZ + 0.45, 0.15, 12);
    stairDecks(b, s, W - 0.5);
    canalWalls(b);

    const slabT = 0.42;
    const capY = H - slabT;
    // piers: a stack of stone with pointed ends, and a cap slab
    for (const z of [-PZ, PZ]) {
      const L = W + 0.2;
      const t = 0.32;
      const h = capY - 0.22 - FOOT;
      b.group({ at: [0, FOOT, z], rot: [-Math.PI / 2, 0, 0] }, () => {
        b.extrude([[-L / 2 - 0.45, 0], [-L / 2, -t], [L / 2, -t], [L / 2 + 0.45, 0], [L / 2, t], [-L / 2, t]], h, stone, { at: [0, 0, h / 2] });
      });
      b.box(W + 0.5, 0.22, 0.9, light, { at: [0, capY - 0.22, z] });
      const courses: number[] = [];
      for (const y of [-1.4, -0.6, 0.2, 1.0]) boxSoup(courses, -L / 2 - 0.02, L / 2 + 0.02, y, y + 0.03, z - t - 0.015, z + t + 0.015);
      soup(b, courses, dark);
    }
    // the middle span: four slabs side by side, with joints between them
    for (let i = 0; i < 4; i++) {
      const x = -W / 2 + W / 8 + (i * W) / 4;
      b.box(W / 4 - 0.03, slabT, 2 * PZ + 0.9, tint(stone, i % 2 ? 0.02 : -0.02), { at: [x, capY, 0] });
    }

    // the side spans and approaches: a stepped mass whose underside is the sloping slab from the
    // pier cap down to the abutment at the canal wall, and solid masonry on the bank
    const AB = BANK - 0.05;
    const z0 = PZ + 0.45;
    const zA = AB - 0.7;
    const top = stairPts(s).filter(([z]) => z >= z0 - 1e-6);
    const soffit = (z: number) => capY - ((Math.abs(z) - z0) / (zA - z0)) * (capY - 0.35);
    const poly: ZY[] = [...top, [12, -0.35], [AB, -0.35], [AB, FOOT], [zA, FOOT], [zA, soffit(zA)], [z0, capY]];
    for (const k of [-1, 1]) {
      side(b, poly.map(([z, y]) => [k * z, y] as ZY), W, stone);
      // the slab of the side span, showing on each face
      b.sym((x) => band(b, x * (W / 2 + 0.01), 0.04, k > 0 ? z0 : -zA, k > 0 ? zA : -z0, soffit, (z) => soffit(z) + slabT, light, 2));
      // the abutment against the canal wall
      b.box(W + 0.4, 0.3 - FOOT, 0.7, dark, { at: [0, FOOT, k * (zA + 0.35)] });
    }
    nosings(b, s, W - 0.1, light);

    // low stone railings: square posts and panels following the steps
    const zR = 11.6;
    const posts = steps(16, -zR, zR);
    b.sym((x) => {
      const xr = x * (W / 2 - 0.1);
      lineBand(b, s, xr, 0.12, zR, -0.2, 0.5, tint(stone, 0.03));
      lineBand(b, s, xr, 0.18, zR, 0.5, 0.58, light);
      for (const z of posts) {
        const y = stairLine(s, z);
        const end = Math.abs(Math.abs(z) - zR) < 0.01;
        b.box(end ? 0.34 : 0.22, end ? 0.95 : 0.82, end ? 0.34 : 0.22, light, { at: [xr, y - 0.15, z] });
        b.box(end ? 0.24 : 0.16, 0.1, end ? 0.24 : 0.16, light, { at: [xr, y + (end ? 0.8 : 0.67), z] });
      }
    });
    // stone paving on to the street
    b.sym((k) => b.box(W, 0.04, 6, mix(P.wukangStone, P.jinshanGranite, 0.4), { at: [0, 0, k * 15] }));

    // a sampan under the middle span, and a tree on the bank
    boat(b, 'sampan', [1.0, 0, 0.6], true);
    b.tree(7, { kind: 'round', at: [-5.2, 0, -13.8] });
  },
};
