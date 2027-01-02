import { P, tint, type BuildingDef } from '@ah/kit';
import { FRONT, Geo, boardRoof, doorway, fence, jar, look, mats, plate, posts, sideWall, slopeY, stove, vegBed, washing, well, type Shell } from './shared';

const ZB = FRONT - 8;

export const scrollHouse: BuildingDef = {
  id: 'scroll-house',
  name: 'Town house of the picture scrolls',
  style: 'Late Heian and Kamakura, vernacular',
  date: 'c. 1180',
  summary:
    'The first true town house: narrow, about 5 by 8 m, and right on the street, because its people now live partly by selling. ' +
    'An earth passage runs from front to back beside a raised room of boards. In the front wall a shutter is hinged so that its lower half drops to make a shelf for goods, and a cloth hangs in the doorway. The roof is of thin split boards, held down by poles and stones because nails are dear. ' +
    'None survives. We know them from two painted scrolls, the Annual Rites of the late twelfth century (Nenju gyoji emaki, known from copies) and the Life of Ippen of 1299, which mostly show bigger places than this.',
  materials: ['split cedar boards', 'poles and stones', 'wattle and earth', 'posts set in the ground'],
  lookFor: [
    { label: 'Boards weighted with stones', note: 'Thin boards lie loose on the rafters. Bamboo poles across them and stones from the river keep them from blowing away.', at: [-1.2, 3.55, FRONT - 1.6] },
    { label: 'Drop-down shutter', note: 'The opening closes with two shutters: the upper one is propped up under the eaves, and the lower one drops on legs to become a shop shelf.', at: [-1.0, 0.75, FRONT + 0.45] },
    { label: 'Doorway with a cloth', note: 'A short hanging in the door keeps out dust and eyes but lets people through. It will grow into the shop curtain (noren).', at: [1.45, 1.75, FRONT + 0.1] },
    { label: 'Passage to the back', note: 'A strip of beaten earth goes right through the house, so that water, firewood and night soil need not cross the living room.', at: [1.6, 0.4, FRONT - 5] },
    { label: 'Shared well and garden', note: 'Behind the row of houses lie a common well, washing and vegetable plots.', at: [0.2, 0.8, 1.6] },
  ],
  build(b) {
    const L = look(b);
    const { s } = L;
    const W = L.slip ? 4.6 : L.W > 7 ? 5.9 : 5.2;
    const xc = -s * ((7.4 - W) / 2) * (b.variant === 0 ? 0 : 0.8);
    const cut = b.cutaway;
    const wood = b.pick([P.hinokiAged, P.sugiBoard, tint(P.sugiBoard, -0.05)]);
    const earth = b.pick([P.tsuchikabe, tint(P.tsuchikabe, 0.05)]);
    const LW = 1.5; // the passage
    const X = (u: number) => xc + s * (u - W / 2); // u runs from the far wall (0) to the passage wall (W)
    const o: Shell = { zf: FRONT, zb: ZB, eave: 2.35, h: 1.55, ovF: 0.75, ovB: 0.6, thick: 0.08 };
    // ---- side walls and back
    sideWall(b, o, X(0.07), -s as 1 | -1, earth, P.sugiBoard);
    sideWall(b, o, X(W - 0.07), s, earth, P.sugiBoard, cut);
    plate(b, X(0), X(W - LW), 0, o.eave, ZB + 0.12, earth);
    plate(b, X(W - LW), X(W), 1.85, o.eave, ZB + 0.12, earth);
    b.box(LW - 0.2, 1.85, 0.04, P.black, { at: [X(W - LW / 2), 0, ZB + 0.15], jitter: false });
    b.lattice(1.0, 0.6, wood, { at: [X(1.6), 1.1, ZB], facing: '-z', pattern: 'bars', cells: [5, 1], backing: P.black });
    // ---- the front: posts, a boarded foot, the shop opening, the doorway
    posts(b, [X(0.09), X(W - LW), X(W - 0.09)], 0, o.eave, FRONT, wood, 0.15);
    plate(b, X(0), X(W), o.eave - 0.4, o.eave, FRONT, earth, 0.1);
    const G = new Geo().box(Math.min(X(0), X(W)), Math.max(X(0), X(W)), 1.86, 1.98, FRONT - 0.14, FRONT + 0.05, true);
    G.box(Math.min(X(0), X(W - LW)), Math.max(X(0), X(W - LW)), 0.62, 0.74, FRONT - 0.14, FRONT + 0.05, true);
    G.put(b, wood);
    plate(b, X(0.1), X(W - LW), 0, 0.64, FRONT - 0.02, P.sugiBoard, 0.08);
    // left of the opening a panel of wicker (ajiro), then the opening itself
    const ow = Math.min(2.2, W - LW - 0.9);
    const ox = X(W - LW - 0.12 - ow / 2);
    const px = X((W - LW - 0.12 - ow) / 2 + 0.05);
    plate(b, X(0.1), X(W - LW - 0.12 - ow), 0.7, 1.9, FRONT - 0.02, tint(P.kayaThatch, -0.05), 0.08);
    const net = new Geo();
    const pw = W - LW - 0.22 - ow;
    for (let i = 0; i < 6; i++) net.quad([px - pw / 2, 0.76 + i * 0.19, FRONT - 0.015], [px + pw / 2, 0.76 + i * 0.19, FRONT - 0.015], [px + pw / 2, 0.8 + i * 0.19, FRONT - 0.01], [px - pw / 2, 0.8 + i * 0.19, FRONT - 0.01]);
    net.put(b, tint(P.kayaThatch, -0.2));
    if (!cut) b.box(ow, 1.14, 0.04, P.black, { at: [ox, 0.74, FRONT - 0.9], jitter: false });
    b.box(ow, 0.05, 0.85, P.hinokiAged, { at: [ox, 0.66, FRONT - 0.5], jitter: false });
    // the lower shutter let down as a shelf, on two legs, and the upper one propped out
    b.box(ow - 0.06, 0.06, 0.66, P.hinokiAged, { at: [ox, 0.62, FRONT + 0.38], jitter: false });
    const LG = new Geo();
    for (const e of [-1, 1]) LG.box(ox + e * (ow / 2 - 0.15) - 0.03, ox + e * (ow / 2 - 0.15) + 0.03, 0, 0.62, FRONT + 0.6, FRONT + 0.66);
    LG.put(b, wood);
    b.group({ at: [ox, 1.84, FRONT + 0.05], rot: [-1.12, 0, 0] }, () => {
      b.box(ow - 0.06, 0.04, 0.05, wood, { at: [0, -0.62, 0], jitter: false });
      b.box(ow - 0.06, 0.62, 0.03, P.sugiBoard, { at: [0, -0.62, 0], jitter: false });
      const B2 = new Geo();
      for (let i = 0; i <= 6; i++) B2.box(-ow / 2 + 0.05 + ((ow - 0.1) * i) / 6 - 0.015, -ow / 2 + 0.05 + ((ow - 0.1) * i) / 6 + 0.015, -0.6, 0, 0.015, 0.035);
      B2.put(b, wood);
    });
    // goods on the shelf: sandals, pots or cloth
    if (L.style === 0) for (let i = 0; i < 4; i++) jar(b, [ox - 0.72 + i * 0.48, 0.68, FRONT + 0.35], 0.12 + (i % 2) * 0.03, i % 2 ? P.ibushiTile : P.haniwa);
    else b.loose(() => { for (let i = 0; i < 4; i++) b.box(0.32, 0.1 + (i % 2) * 0.08, 0.36, [P.norenIndigo, P.kayaThatch, P.bengara, P.shikkuiAged][i], { at: [ox - 0.72 + i * 0.48, 0.68, FRONT + 0.32], jitter: false }); });
    // the doorway: a plank door slid aside, and the cloth
    const dx = X(W - LW / 2);
    doorway(b, dx, FRONT, LW - 0.3, 1.86, P.sugiBoard, { leaf: 'none' });
    b.loose(() => b.noren(LW - 0.34, 0.62, b.pick([P.shikkuiAged, P.norenBrown, tint(P.norenIndigo, 0.12)]), { at: [dx, 1.22, FRONT + 0.02], facing: '+z', panels: 2, crest: L.style === 1 ? 'bars' : 'none' }));
    // ---- the roof: a strip over the room always, the rest unless the house is cut open
    const x0 = X(-0.25), x1 = X(W - LW - 1.2), x2 = X(W + 0.25);
    boardRoof(b, o, Math.min(x0, x1), Math.max(x0, x1), b.seed);
    if (!cut) boardRoof(b, o, Math.min(x1, x2), Math.max(x1, x2), b.seed);
    else {
      const zc = (FRONT + ZB) / 2;
      const R = new Geo();
      for (const z of [ZB + 0.06, zc, FRONT - 0.06]) R.box(Math.min(x1, X(W)), Math.max(x1, X(W)), slopeY(o, z) - 0.12, slopeY(o, z), z - 0.06, z + 0.06, true);
      for (const u of [W - LW, W - 0.1]) R.box(X(u) - 0.07, X(u) + 0.07, 0, slopeY(o, zc) - 0.1, zc - 0.07, zc + 0.07);
      R.put(b, wood);
      for (const z of [-1, 1]) b.beam([X(W - LW), slopeY(o, zc), zc], [X(W - LW), o.eave - 0.05, zc + z * 4], 0.08, 0.1, wood, { jitter: false });
      // inside: board floor, a hearth sunk in it, a partition, the stove in the passage
      mats(b, X(0.15), X(W - LW), ZB + 0.2, FRONT - 0.95, 0.42, 'boards');
      b.box(LW, 0.02, 7.8, tint(P.earth, -0.04), { at: [dx, 0, (FRONT + ZB) / 2], jitter: false });
      plate(b, X(0.15), X(W - LW - 0.9), 0.42, 1.85, zc + 0.5, tint(P.kayaThatch, -0.05), 0.06);
      b.box(0.9, 0.06, 0.9, P.black, { at: [X(1.9), 0.4, ZB + 1.7], jitter: false });
      b.box(0.3, 0.05, 0.3, P.windowLit, { at: [X(1.9), 0.45, ZB + 1.7], jitter: false });
      stove(b, [X(W - 0.5), 0, ZB + 1.6], s > 0 ? '-x' : '+x', 2);
      jar(b, [X(W - 0.42), 0, ZB + 3.1], 0.27, tint(P.bengara, 0.02));
      b.light([X(2), 0.42, ZB + 1.7], 1.8, 0xff9a50);
    }
    // ---- behind: the common well, washing, vegetables, a fence of brushwood
    well(b, [-s * 0.2 + s * 0.4, 0, 1.6]);
    washing(b, [-s * 1.9, 0, 3.0], 2.4, L.rnd);
    vegBed(b, 3.2, 6.4, [-s * 1.9, 0, -4.2], L.rnd);
    vegBed(b, 2.4, 4.2, [s * 2.3, 0, -5.4], L.rnd);
    fence(b, [-3.8, -8.4], [3.8, -8.4], 1.15, 'brush', L.rnd);
    b.collider(W, 8, { at: [xc, 0, FRONT - 4] });
  },
};
