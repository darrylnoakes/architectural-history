import { P, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { boardRoof, brushFence, farmer, fieldGrid, fowl, hedge, jar, patch, persimmon, quad, sheafRack, soup, stooks, strawStack, vegetables, well } from './shared';

/*
 * A farmhouse of a self-governing village. The house stands across the middle of the plot, its thatch
 * running down nearly to the ground at the back; the village's common hall takes the front right
 * corner; the winter fields lie behind and to the right.
 */

const HX = -7.2;
const HZ = -1.0;
const W = 11.6;
const D = 6.8;
const H = 2.35;
const RISE = 4.1;

export const villageFarm: BuildingDef = {
  id: 'village-farm',
  name: 'Farm of a self-governing village',
  style: 'Muromachi, medieval farmhouse',
  date: 'c. 1400',
  summary:
    'The state’s grid of allotments is long gone, and the villages of Omi now run themselves. An assembly of the farming households, the so, meets at the shrine or the common hall, shares out water and woodland, and writes its own laws. ' +
    'At Imabori the rules of 1489 forbid dogs, bar outsiders without a guarantor and strike off any member who cuts wood in the common forest. ' +
    'The house is a hall of earth walls under one thatched roof that sweeps down almost to the ground at the back. Half of it is a kitchen with an earth floor, the rest one or two rooms with boards to sit on. ' +
    'Better drained fields carry barley through the winter after the rice is cut.',
  materials: ['earth walls on a split-bamboo core', 'chestnut and pine posts', 'reed and straw thatch', 'board floors', 'shingles held by stones'],
  modelledOn:
    'No farmhouse of this date survives in Omi. The form is drawn from picture scrolls and from the oldest farmhouses standing in the hills west and north of Kobe, of about the fourteenth to sixteenth centuries. The village life comes from the records of Imabori (now in Higashiomi) and Sugaura, on the north shore of the lake.',
  lookFor: [
    { label: 'Thatch to the ground', note: 'At the back the roof runs on down over a low earth wall, out of the wind, with straw heaped against its foot.', at: [HX + 1.5, 1.6, HZ - 5.2] },
    { label: 'Earth walls, few openings', note: 'Thick walls of mud on a lattice of split bamboo, with a boarded door and small barred windows: a dark, warm house, still without mats or paper screens.', at: [HX + 4.4, 1.2, HZ + D / 2 + 0.15] },
    { label: 'Common hall and its bell', note: 'Village meetings, prayers and feasts were held in a small hall like this. The bell called the members, and was rung in alarm.', at: [10.0, 2.3, 13.0] },
    { label: 'Persimmon tree', note: 'Hung with fruit after the leaves have fallen; astringent kinds were peeled and dried in strings for the winter.', at: [-1.4, 4.4, 8.4] },
    { label: 'Winter barley', note: 'A second crop on ridges in the drained paddy. Double cropping spread from the thirteenth century in the home provinces and fed more people from the same land.', at: [12.6, 0.4, -6.4] },
  ],
  build(b) {
    const thatch = b.pick([P.kayaThatchOld, mix(P.kayaThatchOld, P.kayaThatch, 0.35)]);
    const earth = tint(P.tsuchikabe, b.range(-0.03, 0.03));
    const post = tint(P.sugiBoard, -0.12);

    // ---- the house
    b.group({ at: [HX, 0, HZ] }, () => {
      b.box(W, H, D, earth);
      for (let i = 0; i <= 6; i++) b.box(0.2, H, 0.16, post, { at: [-W / 2 + (W * i) / 6, 0, D / 2 + 0.03], jitter: false });
      for (const s of [1, -1]) for (const z of [-1.1, 1.1, D / 2]) b.box(0.16, H, 0.2, post, { at: [s * (W / 2 + 0.03), 0, z], jitter: false });
      b.box(W + 0.2, 0.18, 0.2, post, { at: [0, H - 0.2, D / 2 + 0.03], jitter: false });
      // the door of the earth-floored end, on the left, and the board-floored rooms on the right
      const bay = W / 6;
      b.panel(1.5, 1.85, P.windowDark, { at: [-W / 2 + bay * 1.5, 0.03, D / 2], facing: '+z', depth: 0.03, glow: false });
      b.box(0.95, 1.8, 0.07, tint(P.sugiBoard, 0.03), { at: [-W / 2 + bay * 1.02, 0.05, D / 2 + 0.17], jitter: false });
      b.lattice(1.3, 0.75, post, { at: [-W / 2 + bay * 2.5, 1.05, D / 2 + 0.02], facing: '+z', pattern: 'bars', cells: [8, 1], backing: P.windowDark });
      // a hanging board shutter propped open, and a ledge of boards before the rooms
      for (const k of [3.5, 4.5]) {
        b.panel(1.6, 1.0, P.windowDark, { at: [-W / 2 + bay * k, 0.85, D / 2], facing: '+z', depth: 0.03 });
        b.box(1.65, 0.06, 0.95, tint(P.sugiBoard, 0.04), { at: [-W / 2 + bay * k, 1.78, D / 2 + 0.5], rot: [-0.35, 0, 0], jitter: false });
      }
      b.box(bay * 3, 0.1, 0.8, tint(P.hinokiAged, -0.05), { at: [bay * 1.5, 0.42, D / 2 + 0.45], jitter: false });
      for (const x of [0.15, bay * 1.5, bay * 3 - 0.15]) b.box(0.12, 0.42, 0.12, post, { at: [x, 0, D / 2 + 0.75], jitter: false });
      b.lattice(0.9, 0.55, post, { at: [-W / 2 - 0.02, 1.25, 0.2], facing: '-x', pattern: 'bars', cells: [6, 1], backing: P.windowDark });
      b.panel(0.95, 1.7, tint(P.sugiBoard, -0.06), { at: [W / 2, 0.05, 0.2], facing: '+x', depth: 0.08 });

      b.thatchRoof(W, D, RISE, thatch, { at: [0, H, 0], form: 'yosemune', overhang: 0.8, thick: 0.65, sag: 0.1, ridge: 'bamboo', ridgeColor: tint(P.kayaThatchOld, -0.12) });
      // the back slope carried on down over an outshot, nearly to the ground: one thick slab of thatch
      const zt = -(D / 2 + 0.55);
      const zb = -(D / 2 + 2.9);
      const yt = H + 0.18;
      const yb = 0.55;
      const t = 0.5;
      const hw = W / 2 + 0.1;
      const top: number[] = [];
      const eave: number[] = [];
      quad(top, [hw, yt, zt], [-hw, yt, zt], [-hw - 0.2, yb + t, zb], [hw + 0.2, yb + t, zb]);
      quad(eave, [hw + 0.2, yb + t, zb], [-hw - 0.2, yb + t, zb], [-hw - 0.15, yb, zb + 0.12], [hw + 0.15, yb, zb + 0.12]);
      for (const s of [1, -1]) quad(eave, [s * hw, yt, zt], [s * (hw + 0.2), yb + t, zb], [s * (hw + 0.15), yb, zb + 0.12], [s * hw, yt - t, zt]);
      quad(eave, [hw + 0.15, yb, zb + 0.12], [-hw - 0.15, yb, zb + 0.12], [-hw, yt - t, zt], [hw, yt - t, zt]);
      soup(b, top, thatch);
      soup(b, eave, tint(thatch, 0.05));
      b.box(W - 0.2, 0.85, 0.3, earth, { at: [0, 0, -(D / 2 + 2.4)] });
      for (const s of [1, -1]) {
        const w: number[] = [];
        const x = s * (W / 2 - 0.05);
        quad(w, [x, 0, -D / 2], [x, 0, -(D / 2 + 2.5)], [x, 0.75, -(D / 2 + 2.5)], [x, H - 0.25, -D / 2]);
        soup(b, w, earth);
      }
      // straw banked against the foot
      b.loose(() => { b.box(W + 0.2, 0.42, 0.35, tint(P.paddyStubble, -0.05), { at: [0, 0, -(D / 2 + 2.85)], jitter: false }); });
      b.light([-W / 2 + bay * 1.5, 0, D / 2 + 1], 2.2, 0xff9a48);
    });
    b.collider(W, D + 2.6, { at: [HX, 0, HZ - 1.3] });

    // ---- the winter fields: barley on ridges, and stubble
    fieldGrid(b, [2.6, 9.4, 16.5], [-15.4, -9.6, -3.2, 3.6], [['stubble', 'barley'], ['stubble', 'barley'], ['stubble', 'stubble']], { w: 0.65 });
    fieldGrid(b, [-16.5, -7.0, 2.6], [-15.4, -8.6], [['barley', 'stubble']], { w: 0.65 });
    stooks(b, [[5.4, 1.6], [7.2, 0.2], [12.4, 1.8], [14.2, 0.4], [-2.0, -12.6]]);
    sheafRack(b, [6.0, 0, -6.4], 0.05, 5.2, { tiers: 3 });

    // ---- the yard: the persimmon, the straw stack, a well, a vegetable patch
    patch(b, 15.4, 7.2, mix(P.earth, P.sand, 0.25), [-7.4, 6.3]);
    patch(b, 2.0, 5.6, mix(P.earth, P.sand, 0.25), [-6.0, 12.7]);
    persimmon(b, 6.2, [-1.4, 0, 7.6], { fruit: true, seed: 3 });
    strawStack(b, [-14.8, 0, 3.6]);
    well(b, [-12.4, 0, 8.6]);
    vegetables(b, -16.2, -8.2, 10.8, 15.0);
    vegetables(b, -4.0, 2.6, 11.2, 14.4); // greens inside the fence, off the yard
    jar(b, [-12.0, 0, 3.2], 0.36, 0x8a5a40); // a big jar of Shigaraki ware
    jar(b, [-11.2, 0, 3.3], 0.28, 0x94644a);
    farmer(b, [-7.4, 0, 5.4], 2.2);
    fowl(b, [-5.2, 0, 7.6], 0.4);
    fowl(b, [-9.0, 0, 7.2], 2.0, 0x4a3a30);
    hedge(b, [-16.6, 15.6], [-7.2, 15.6], 0.9, 0.5, tint(P.hedge, 0.02));
    brushFence(b, [-4.8, 15.6], [3.2, 15.6], 1.0);
    brushFence(b, [3.2, 4.4], [3.2, 15.6], 1.0);
    // strings of persimmons under the eave
    for (const x of [HX + 1.2, HX + 3.1, HX + 5.0]) b.box(0.09, 0.62, 0.09, 0xc4622a, { at: [x, 1.28, HZ + D / 2 + 1.05], jitter: false });
    b.box(4.8, 0.05, 0.05, P.bamboo, { at: [HX + 3.1, 1.9, HZ + D / 2 + 1.05], jitter: false });

    // ---- the edge of the village: its common hall, one room with a floor and an open front, and the bell
    b.group({ at: [10.0, 0, 9.6] }, () => {
      const w = 6.0;
      const d = 4.4;
      patch(b, 12.6, 11.0, mix(P.earth, P.sand, 0.4), [0.2, 0.3]);
      b.raisedFloor(w, d, 0.55, tint(P.hinokiAged, -0.04), { square: true, r: 0.09, stones: P.ishigaki, xs: [-3, 0, 3], zs: [-2.2, 2.2] });
      for (const x of [-3, -1, 1, 3]) for (const z of [-2.2, 2.2]) b.box(0.18, 2.45, 0.18, post, { at: [x, 0.55, z], jitter: false });
      b.box(w, 2.3, 0.1, tint(P.sugiBoard, 0.03), { at: [0, 0.55, -2.2] });
      b.sym((s) => b.box(0.1, 2.3, d, tint(P.sugiBoard, 0.03), { at: [s * 3, 0.55, 0] }));
      // the front: board doors in the outer bays, open in the middle
      b.sym((s) => b.box(1.85, 2.0, 0.08, tint(P.sugiBoard, -0.04), { at: [s * 2, 0.55, 2.2] }));
      b.box(w + 0.2, 0.2, 0.2, post, { at: [0, 2.85, 2.2], jitter: false });
      b.box(w + 0.2, 0.2, 0.2, post, { at: [0, 2.85, -2.2], jitter: false });
      b.box(0.9, 0.9, 0.5, tint(P.sugiBoard, -0.1), { at: [0, 0.55, -1.8] });
      boardRoof(b, w, d, 1.45, [0, 3.05, 0], { overhang: 0.75 });
      b.box(1.5, 0.28, 0.6, P.ishigaki, { at: [0, 0, 2.7] });
      // the bell under the front eave
      b.box(0.07, 0.07, 0.9, post, { at: [0, 2.86, 2.6], jitter: false });
      b.cyl(0.02, 0.22, P.iron, { at: [0, 2.66, 2.95], segs: 4, jitter: false });
      b.lathe([[0.2, 0], [0.18, 0.12], [0.16, 0.36], [0.1, 0.46], [0, 0.48]], P.bronze, { at: [0, 2.2, 2.95], segs: 9 });
      farmer(b, [-1.6, 0, 4.0], 2.6, { hat: false });
      farmer(b, [-0.6, 0, 4.4], -2.5, { color: tint(P.wattle, -0.12), hat: false });
      farmer(b, [0.5, 0, 4.2], -2.9, { color: P.norenBrown, hat: false });
    });
    b.collider(6.2, 4.6, { at: [10.0, 0, 9.6] });
    b.tree(8.5, { at: [14.8, 0, 4.4], kind: 'conifer', color: tint(P.leafDark, -0.03) });
  },
};
