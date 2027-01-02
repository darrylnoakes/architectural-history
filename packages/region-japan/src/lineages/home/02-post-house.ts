import { P, tint, type BuildingDef } from '@ah/kit';
import { Geo, fence, firewood, jar, look, mats, plate, shrub, stove, vegBed, well } from './shared';

const Z = 6.2;
const W = 6.0;
const D = 4.5;
const EAVE = 2.1;

export const postHouse: BuildingDef = {
  id: 'post-house',
  name: 'Commoner’s house on posts',
  style: 'Nara, vernacular',
  date: 'c. 750',
  summary:
    'The household has come up out of the ground. Posts are set straight into holes in the earth (hottate-bashira), the floor is level with the yard, and for the first time there are walls to stand beside, here of wattle daubed with earth, under a gabled roof of thatch. ' +
    'In the Kinai, the provinces round the capital, such houses take over from pit houses during the seventh and eighth centuries; in eastern Japan many people went on living in pit houses for centuries more. ' +
    'What survives is rows of post-holes, and the registers in which the new state listed every household for its tax: the walls and roof here are a reconstruction.',
  materials: ['posts set in the ground', 'wattle and earth', 'reed thatch', 'split boards'],
  influences: ['kiln-and-stove'],
  lookFor: [
    { label: 'Posts set in the ground', note: 'The feet of the posts are buried, with no stones under them, so they rot in the damp and the house is rebuilt every generation or so.', at: [-3.0, 0.7, Z + D / 2 + 0.1] },
    { label: 'Gabled thatch, off the ground', note: 'The roof now stands on walls, with a ridge pole along the top and boards held over it by crossed timbers.', at: [1.6, 3.6, Z + 1.2] },
    { label: 'Earth floor and raised end', note: 'Most of the floor is beaten earth, with the stove on it. One end is raised in boards for sitting and sleeping.', at: [1.9, 0.6, Z + 0.4] },
    { label: 'Shared well', note: 'A square wooden curb round a dug shaft. Several houses used one well.', at: [2.2, 0.8, 11.2] },
    { label: 'Vegetable bed', note: 'Greens and roots by the house; the household’s rice land lay outside the hamlet, allotted by the state.', at: [-1.7, 0.4, -3.4] },
  ],
  build(b) {
    const L = look(b);
    const s = L.s;
    const wood = b.pick([P.hinokiAged, tint(P.hinokiAged, -0.06), P.sugiBoard]);
    const earth = b.pick([P.tsuchikabe, tint(P.tsuchikabe, 0.05), tint(P.tsuchikabe, -0.04)]);
    const thatch = b.pick([P.kayaThatch, P.kayaThatchOld]);
    const cut = b.cutaway;
    const X = W / 2, zf = Z + D / 2, zb = Z - D / 2;
    // ---- walls: earth between the posts, boards on the gable end where the floor is raised
    const door = -s * 0.75; // the doorway, off centre
    const wallF = (x0: number, x1: number) => plate(b, x0, x1, 0.06, EAVE, zf + 0.04, earth, 0.1);
    wallF(-X, door - 0.6);
    wallF(door + 0.6, X);
    plate(b, door - 0.6, door + 0.6, 1.8, EAVE, zf + 0.04, earth, 0.1);
    plate(b, -X, X, 0.06, EAVE, zb + 0.06, earth, 0.1);
    for (const e of [1, -1]) {
      if (cut && e === 1) {
        b.box(0.1, 0.5, D, earth, { at: [X, 0, Z], jitter: false });
        continue;
      }
      b.box(0.1, EAVE, D, e === s ? P.sugiBoard : earth, { at: [e * X, 0, Z], jitter: false });
    }
    // ---- the posts, standing in the earth and showing on both faces of the wall
    const G = new Geo();
    for (const x of [-X, -X / 3, X / 3, X]) for (const z of [zf, zb]) G.box(x - 0.09, x + 0.09, 0, EAVE + 0.05, z - 0.09, z + 0.09);
    for (const x of [-X, X]) G.box(x - 0.09, x + 0.09, 0, EAVE + (cut && x > 0 ? 0 : 1.2), Z - 0.09, Z + 0.09);
    for (const z of [zf, zb]) G.box(-X - 0.25, X + 0.25, EAVE, EAVE + 0.15, z - 0.08, z + 0.08, true);
    G.box(door - 0.68, door - 0.56, 0, 1.84, zf - 0.08, zf + 0.08).box(door + 0.56, door + 0.68, 0, 1.84, zf - 0.08, zf + 0.08).box(door - 0.7, door + 0.7, 1.78, 1.9, zf - 0.08, zf + 0.1, true);
    G.put(b, wood);
    // the door: a plank leaf standing open, a mat rolled above it
    b.box(1.1, 1.76, 0.03, P.black, { at: [door, 0.02, zf - 0.25], jitter: false });
    b.box(0.95, 1.6, 0.05, P.sugiBoard, { at: [door + s * 1.12, 0.12, zf + 0.12], jitter: false });
    // a small window with upright bars
    b.lattice(0.9, 0.55, wood, { at: [s * 1.9, 1.05, zf + 0.04], facing: '+z', pattern: 'bars', cells: [5, 1], backing: P.black });
    b.lattice(0.8, 0.5, wood, { at: [-s * 1.6, 1.1, zb - 0.04], facing: '-z', pattern: 'bars', cells: [4, 1], backing: P.black });
    // ---- the roof, or half of it
    const roof = (w: number, x: number) => b.thatchRoof(w, D, 2.75, thatch, { at: [x, EAVE + 0.1, Z], form: 'kirizuma', thick: 0.42, overhang: 0.75, verge: 0.55, sag: 0, ridge: 'boards', wall: earth });
    if (cut) {
      b.group({ at: [-1.85, 0, 0] }, () => roof(2.3, 0));
      // the timbers of the open half
      const y1 = EAVE + 0.15, yr = EAVE + 2.8;
      b.beam([-0.2, yr, Z], [X + 0.4, yr, Z], 0.12, 0.12, wood);
      for (const x of [0.3, 1.3, 2.2, X]) for (const e of [1, -1]) b.beam([x, y1 - 0.45, Z + e * (D / 2 + 0.45)], [x, yr, Z], 0.08, 0.08, wood, { jitter: false });
      b.beam([X, y1, zf], [X, y1, zb], 0.12, 0.14, wood);
      b.box(W - 0.1, 0.03, D - 0.1, tint(P.earth, -0.02), { at: [0, 0, Z], jitter: false });
      // the raised end, the stove, jars
      mats(b, s > 0 ? 1.0 : -X + 0.1, s > 0 ? X - 0.1 : -1.0, zb + 0.15, zf - 0.15, 0.35, 'boards');
      b.loose(() => { b.box(1.2, 0.05, 1.9, P.kayaThatch, { at: [s * 2.1, 0.35, Z - 0.6], jitter: false }); });
      stove(b, [s * 0.1, 0, zb + 0.6], '+z', 1);
      jar(b, [-s * 0.8, 0, zb + 0.5], 0.27, P.ibushiTile);
      jar(b, [-s * 1.5, 0, zb + 0.45], 0.22);
      b.light([0, 0, zb + 1.2], 1.8, 0xff9a50);
    } else roof(W, 0);

    // ---- the yard: a well by the lane, a brushwood fence, a small store, vegetables, a persimmon
    well(b, [s * 2.2, 0, 11.2]);
    const f = L.rnd;
    fence(b, [-3.8, -8.6], [3.8, -8.6], 1.1, 'brush', f);
    fence(b, [-3.8, -8.6], [-3.8, 2.2], 1.1, 'brush', f);
    fence(b, [3.8, -8.6], [3.8, 2.2], 1.1, 'brush', f);
    vegBed(b, 3.4, 5.6, [-s * 1.7, 0, -3.6], f);
    vegBed(b, 2.0, 3.2, [s * 2.2, 0, -5.0], f);
    firewood(b, [s * 2.4, 0, zb - 0.55], 1.6, 0.8);
    // a little store of boards on low posts, with its own thatch
    b.group({ at: [s * 2.35, 0, -0.6] }, () => {
      const S = new Geo();
      for (const x of [-0.65, 0.65]) for (const z of [-0.5, 0.5]) S.box(x - 0.07, x + 0.07, 0, 0.55, z - 0.07, z + 0.07);
      S.put(b, wood);
      b.box(1.6, 1.15, 1.25, P.sugiBoard, { at: [0, 0.5, 0], jitter: false });
      b.panel(0.55, 0.85, tint(P.sugiBoard, -0.1), { at: [0, 0.65, 0.625], depth: 0.04 });
      b.thatchRoof(1.6, 1.25, 0.75, thatch, { at: [0, 1.62, 0], form: 'kirizuma', thick: 0.22, overhang: 0.25, verge: 0.25, sag: 0, ridge: 'none' });
    });
    shrub(b, [-s * 2.9, 0, 2.0], 3.4, L.style === 2 ? P.leafAutumn : P.leaf);
    b.box(0.8, 0.03, 4.8, tint(P.earth, 0.06), { at: [door, 0, 11.1], jitter: false });
    b.collider(W, D, { at: [0, 0, Z] });
  },
};
