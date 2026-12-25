import { P, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { bank, bamboo, brushFence, ditch, farmer, fieldGrid, fowl, jar, ox, patch, vegetables } from './shared';

/*
 * A farm on the state's land grid. The homestead stands square inside its fence at the front left; the
 * fields and the ditch by the path are ruled straight, parallel with the edges of the plot.
 */

const YARD = { x0: -16.2, x1: 3.4, z0: -4.6, z1: 12.4 };
const POST = tint(P.hinokiAged, -0.06);

/** A house of posts set in the ground: boarded or mud walls, a doorway hung with a mat, thatch with a straight ridge. */
function house(b: Builder, w: number, d: number, at: [number, number], o: { wall: number; hip?: boolean; thatch: number; bays: number }): void {
  const H = 2.15;
  b.group({ at: [at[0], 0, at[1]] }, () => {
    b.box(w, H, d, o.wall);
    for (let i = 0; i <= o.bays; i++) for (const s of [1, -1]) b.cyl(0.1, H + 0.05, POST, { at: [-w / 2 + (w * i) / o.bays, 0, s * (d / 2 + 0.03)], segs: 6, jitter: false });
    for (const s of [1, -1]) b.box(w + 0.3, 0.14, 0.18, POST, { at: [0, H - 0.1, s * (d / 2 + 0.03)], jitter: false });
    // the doorway: dark, a rush mat rolled half way up
    const dx = -w / 2 + (w / o.bays) * (o.bays > 3 ? 1.5 : 0.5);
    b.panel(1.05, 1.75, P.windowDark, { at: [dx, 0.02, d / 2], facing: '+z', depth: 0.03, glow: false });
    b.panel(1.05, 0.6, P.rushMat, { at: [dx, 1.2, d / 2], facing: '+z', depth: 0.08 });
    // bars of a small window (renji) further along
    b.lattice(1.0, 0.6, POST, { at: [w / 2 - w / o.bays / 2, 1.1, d / 2 + 0.02], facing: '+z', pattern: 'bars', cells: [6, 1], backing: P.windowDark });
    b.thatchRoof(w, d, d * 0.62, o.thatch, { at: [0, H, 0], form: o.hip ? 'yosemune' : 'kirizuma', overhang: 0.75, verge: 0.6, thick: 0.42, ridge: 'boards', wall: tint(o.wall, -0.04) });
  });
  b.collider(w, d, { at: [at[0], 0, at[1]] });
}

export const gridFarm: BuildingDef = {
  id: 'grid-farm',
  name: 'Farm on the land grid',
  style: 'Nara period, post-in-ground houses',
  date: 'c. 750',
  summary:
    'The new state has measured the plain and ruled it into squares about 109 metres a side, the jori grid, whose lines can still be followed in the fields and lanes of Omi. ' +
    'In principle every man, woman and slave from the age of six is lent a share of paddy for life and it goes back at death to be shared out again; in return the household owes rice, cloth and labour. ' +
    'The house has come up out of the ground: posts set in holes carry the roof, and walls of board or mud stand between them, though pit houses have not gone everywhere, least of all in the provinces to the east. ' +
    'The harvest is stored in a board-walled building on posts, as before, and the richer farms keep an ox for ploughing.',
  materials: ['posts set in the ground', 'boards and mud plaster', 'reed thatch', 'brushwood fence', 'earth banks'],
  modelledOn:
    'No single farm: the houses follow post-hole plans from excavated villages of the period, and their walls and roofs are reconstructed. The fields follow the grid drawn on the map of the Minuma (or Mizunuma) estate of Todai-ji, thought to lie in present-day Taga, next to Hikone, dated 751.',
  influences: ['grid-capital'],
  lookFor: [
    { label: 'Fields on the grid (jori)', note: 'Straight banks and square corners in place of the crooked plots of before: the land has been surveyed, numbered and entered in a register.', at: [10.2, 0.4, 1.8] },
    { label: 'Post-built house (hottate-bashira)', note: 'The floor is at ground level and the walls stand upright; the posts are planted in holes, without foundation stones, and rot after a few decades.', at: [-10.4, 1.4, -0.1] },
    { label: 'Raised store', note: 'Seed rice and the rice owed in tax are kept off the ground in a store of boards, a smaller version of the state granaries at the district office.', at: [-1.0, 2.6, 2.6] },
    { label: 'Ox shed', note: 'Oxen draw the plough and harrow on the farms that can afford one; a neighbour may hire the beast and pay for it in work.', at: [-13.4, 1.0, 7.9] },
    { label: 'Ditch along the path', note: 'Water and paths follow the lines of the grid, so each field can be filled and drained without crossing a neighbour’s.', at: [6.0, 0.35, 14.3] },
  ],
  build(b) {
    const thatch = b.pick([P.kayaThatch, tint(P.kayaThatchOld, 0.06)]);

    // ---- the fields, square and level, and the ditch by the path
    fieldGrid(b, [4.4, 10.4, 16.4], [-15.4, -9.8, -4.0, 1.8, 7.6, 13.4], [['green', 'green'], ['green', 'flooded'], ['green', 'green'], ['green', 'green'], ['flooded', 'green']]);
    fieldGrid(b, [-16.4, -9.4, -2.5, 4.4], [-15.4, -9.8, -5.6], [['green', 'green', 'flooded'], ['green', 'green', 'green']]);
    ditch(b, 33, 0.95, [0, 14.4]);
    bank(b, [[-16.4, 13.7], [4.4, 13.7]], { w: 0.5 });
    bank(b, [[-16.4, 15.2], [16.4, 15.2]], { w: 0.6 });
    // boards across the ditch at the gateway
    for (const x of [-6.75, -6.25, -5.75]) b.box(0.45, 0.1, 2.3, P.hinokiAged, { at: [x, 0.28, 14.45] });

    // ---- the homestead inside its brush fence
    const { x0, x1, z0, z1 } = YARD;
    patch(b, x1 - x0, z1 - z0, mix(P.earth, P.sand, 0.3), [(x0 + x1) / 2, (z0 + z1) / 2]);
    brushFence(b, [x0, z0], [x1, z0]);
    brushFence(b, [x0, z0], [x0, z1]);
    brushFence(b, [x1, z0], [x1, z1]);
    brushFence(b, [x0, z1], [-7.4, z1]);
    brushFence(b, [-5.1, z1], [x1, z1]);
    b.sym((s) => b.cyl(0.12, 2.1, P.bark, { at: [-6.25 + s * 1.15, 0, z1], segs: 6 }));
    b.box(2.7, 0.14, 0.14, P.bark, { at: [-6.25, 1.95, z1] });

    house(b, 8.4, 4.8, [-10.4, -1.3], { wall: tint(P.tsuchikabe, 0.02), hip: true, thatch, bays: 5 });
    house(b, 5.0, 3.6, [-12.6, 9.6], { wall: tint(P.sugiBoard, 0.06), thatch: tint(thatch, 0.03), bays: 3 });

    // ---- the raised store: boards laid flat between grooved posts
    b.group({ at: [-1.0, 0, 0.6] }, () => {
      const wood = tint(P.hinokiAged, -0.02);
      b.raisedFloor(4.2, 3.2, 1.25, wood, { xs: [-1.95, 0, 1.95], zs: [-1.45, 0, 1.45], r: 0.14, ladder: { side: '+z', at: 0, kind: 'ladder' } });
      b.box(3.8, 1.75, 2.8, tint(P.sugiBoard, 0.08), { at: [0, 1.25, 0] });
      for (const y of [0.3, 0.65, 1.0, 1.35]) b.box(3.86, 0.05, 2.86, tint(P.sugiBoard, -0.06), { at: [0, 1.25 + y, 0], jitter: false });
      for (const x of [-1.85, 1.85]) for (const z of [-1.38, 1.38]) b.cyl(0.13, 1.8, wood, { at: [x, 1.25, z], segs: 6, jitter: false });
      b.panel(0.85, 1.25, tint(P.sugiBoard, -0.13), { at: [0, 1.35, 1.4], facing: '+z', depth: 0.08 });
      b.box(0.5, 0.08, 0.08, P.iron, { at: [0, 1.95, 1.5], jitter: false });
      b.thatchRoof(3.9, 2.9, 1.8, thatch, { at: [0, 3.0, 0], form: 'kirizuma', verge: 0.7, overhang: 0.65, thick: 0.38, sag: 0, ridge: 'boards', wall: tint(P.sugiBoard, 0.05) });
    });
    b.collider(4.0, 3.0, { at: [-1.0, 0, 0.6] });

    // ---- the ox shed, open to the yard under a lean roof of thatch
    b.group({ at: [-14.4, 0, 5.3] }, () => {
      for (const [x, z] of [[-1.4, -1.5], [1.4, -1.5], [-1.4, 1.5], [1.4, 1.5]]) b.cyl(0.09, x < 0 ? 1.8 : 2.4, POST, { at: [x, 0, z], segs: 6, jitter: false });
      b.box(0.08, 1.5, 3.0, tint(P.wattle, -0.06), { at: [-1.4, 0, 0] });
      b.box(2.8, 1.5, 0.08, tint(P.wattle, -0.06), { at: [0, 0, -1.5] });
      b.shed(3.6, 3.9, 0.9, thatch, { at: [0, 1.75, 0], high: '+x' });
      b.box(0.08, 0.08, 3.0, POST, { at: [1.4, 1.0, 0], jitter: false });
      ox(b, [-0.1, 0, 0.1], 1.45, { color: 0x4a3b30 });
    });

    // ---- a kitchen garden, a hemp-cloth line, jars, people
    vegetables(b, -4.2, 2.6, 6.6, 11.4);
    jar(b, [-5.2, 0, 1.6], 0.34, 0x7d7a74); // grey stoneware
    jar(b, [-4.5, 0, 1.9], 0.26, 0x86827a);
    farmer(b, [-7.8, 0, 5.2], 0.5, { color: P.shikkuiAged });
    farmer(b, [7.2, 0.05, -1.2], 2.2, { color: tint(P.wattle, 0.03) });
    fowl(b, [-8.6, 0, 7.3], 1.2);
    fowl(b, [-6.4, 0, 3.4], 2.7, 0xe6e0d2);
    bamboo(b, [2.4, 0, -3.4], 6, 3);
    b.light([-11.7, 0, 2.2], 2.0, 0xff9a48);
  },
};
