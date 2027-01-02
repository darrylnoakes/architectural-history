import { P, stoneLantern, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { basket, bales, boardRoof, cloth, coil, drawers, fish, jar, lantern, matRolls, person, shopMark, strokes, MARKS, type Mark } from './shared';

const KEN = 1.97;
const LANE = 3.3; // half the width of the market street
const DEEP = 6.6; // depth of a shop


/** A board-roofed shop `bays` ken wide; its open front is local +Z, the origin the middle of that front. */
function shop(b: Builder, at: Vec3, rotY: number, bays: number, goods: number, o: { wall: number; cloth: number; mark: Mark; seed: number }): void {
  const w = bays * KEN;
  const EAVE = 2.62 + (o.seed % 3) * 0.13; // neighbours never matched exactly
  const wood = P.hinokiAged;
  b.group({ at, rotY }, () => {
    const room = 2.7; // depth of the open shop room
    // the closed back part, the side walls of the shop room, the frame
    b.box(w - 0.1, EAVE, DEEP - room, o.wall, { at: [0, 0, -room - (DEEP - room) / 2] });
    for (const s of [-1, 1]) b.box(0.1, EAVE, room, o.wall, { at: [s * (w / 2 - 0.05), 0, -room / 2] });
    b.box(w - 0.02, 0.9, DEEP - room + 0.08, P.sugiBoard, { at: [0, 0, -room - (DEEP - room) / 2] });
    for (let i = 0; i <= bays; i++) {
      const x = -w / 2 + 0.07 + ((w - 0.14) * i) / bays;
      b.box(0.14, EAVE, 0.14, wood, { at: [x, 0, -0.07] });
      b.box(0.13, EAVE, 0.08, wood, { at: [x, 0, -DEEP] });
    }
    b.box(w, 0.2, 0.18, wood, { at: [0, EAVE - 0.2, -0.05] });
    b.box(w, 0.14, 0.1, wood, { at: [0, 1.75, -DEEP - 0.02] });
    // the raised shop floor and the board let down in front of it as a counter
    b.box(w - 0.2, 0.42, room, P.sugiBoard, { at: [0, 0, -room / 2 - 0.12] });
    const sw = w - KEN - 0.15;
    b.box(sw, 0.06, 0.62, P.hinoki, { at: [-KEN / 2, 0.5, 0.33] });
    for (const s of [-1, 1]) b.box(0.06, 0.5, 0.06, wood, { at: [-KEN / 2 + s * (sw / 2 - 0.1), 0, 0.56] });
    // the back: a door and a small window, a pent of boards over the front
    b.panel(0.9, 1.75, P.sugiBoard, { at: [w / 4, 0.05, -DEEP - 0.0], facing: '-z', depth: 0.05 });
    b.lattice(1.0, 0.6, wood, { at: [-w / 4, 1.1, -DEEP], facing: '-z', pattern: 'bars', backing: P.windowDark, cells: [5, 1] });
    boardRoof(b, w, DEEP, 1.35, { at: [0, EAVE, -DEEP / 2], overhang: 0.6, wall: o.wall, seed: o.seed, rows: 2, every: 1.5, color: o.seed % 2 ? P.kokera : tint(P.sugiBoard, 0.04) });
    // a short curtain over the way in, with the shop's mark
    b.loose(() => b.noren(KEN - 0.2, 0.7, o.cloth, { at: [w / 2 - KEN / 2, 1.72, 0.03], facing: '+z', crest: 'none', panels: 3 }));
    shopMark(b, o.mark, 0.42, P.shikkui, { at: [w / 2 - KEN / 2, 2.02, 0.1], facing: '+z' });
    // goods
    const x0 = -KEN / 2;
    const y = 0.56;
    if (goods === 0) {
      cloth(b, [x0 - 0.9, y, 0.35], [P.norenIndigo, P.daub, P.bengara], 5);
      cloth(b, [x0, y, 0.35], [P.cream, P.greyTileLight], 3);
      b.loose(() => { for (const [x, c] of [[-0.9, P.norenIndigo], [0, P.bengara], [0.8, P.daub]] as const) b.box(0.6, 1.1, 0.03, c, { at: [x0 + x, 1.25, -room + 0.15] }); });
    } else if (goods === 1) {
      fish(b, [x0, y, 0.34], Math.min(1.7, sw - 0.3));
      for (let i = 0; i < 3; i++) jar(b, [x0 - 0.8 + i * 0.75, 0.42, -0.9], 0.9, tint(P.tileBrown, -0.1));
    } else if (goods === 2) {
      drawers(b, sw * 0.8, 1.5, [x0, 0.42, -room + 0.3]);
      basket(b, [x0 - 0.5, y, 0.34], P.leafAutumn, 0.24);
      basket(b, [x0 + 0.4, y, 0.34], P.bark, 0.24);
    } else if (goods === 3) {
      bales(b, [x0, 0.42, -1.3], 3, 2, Math.PI / 2);
      basket(b, [x0, y, 0.34], P.cream, 0.26);
    } else {
      matRolls(b, [x0 - 0.6, 0.42, -0.8], 5);
      coil(b, [x0, y, 0.34]);
      coil(b, [x0 + 0.55, y, 0.34]);
    }
    person(b, [x0 + 0.1, 0.42, -0.6], b.pick([P.norenIndigo, P.oakSilver, P.bengara]), { sit: true });
  });
}

export const freeMarket: BuildingDef = {
  id: 'free-market',
  name: 'Free market under the castle',
  style: 'Warring States',
  date: 'c. 1550',
  summary:
    'In the age of the warlords the market became a street that people lived in. On the ground below his castle the lord declares a free market (rakuichi): anyone may trade, no guild may claim a monopoly, and market dues are remitted. ' +
    'Traders build permanent shops two or three bays wide, with earth-plastered walls and roofs of board weighted with stones, and still leave room for stalls between them. ' +
    'Omi has the earliest known mention of such a market: Ishidera, below the castle of Kannonji, already called a free market in a document of the Rokkaku house in 1549. Oda Nobunaga’s decree of 1577 for his new town at Azuchi, a few kilometres away, is the most famous.',
  materials: ['timber', 'earth plaster', 'roof boards', 'stones', 'bamboo'],
  modelledOn: 'Generic. The setting is that of Ishidera and Azuchi, neither of which has a shop of the period standing; the form follows painted screens of Kyoto in the sixteenth century, where board roofs held by stones line the streets.',
  lookFor: [
    { label: 'Board roof with stones', note: 'Thin boards laid without nails, held down by poles and stones: the ordinary town roof of Japan until tile became cheap in the eighteenth century.', at: [-6.6, 4.2, 5.4] },
    { label: 'Let-down counter', note: 'The lower shutter swings down to make a shelf in front of the raised floor. The Japanese word for shop, mise, comes from “showing” goods on such a shelf.', at: [-3.0, 0.65, -5.2] },
    { label: 'Street gate (kido)', note: 'The people of the street shut the gate at night and guarded it themselves.', at: [0, 3.2, 11.6] },
    { label: 'Notice board (kosatsu)', note: 'The lord’s terms for the market were painted on wooden boards under a little roof, set where everyone passed.', at: [5.0, 2.0, 11.9] },
    { label: 'Shrine of the market god (ichigami)', note: 'A small shrine at the head of the street; markets had kept a god of trade and fair measure for centuries.', at: [0, 2.6, -10.2] },
  ],
  influences: ['guns-and-castles'],
  build(b) {
    const walls = [P.tsuchikabe, tint(P.tsuchikabe, 0.05), P.jurakuWall, P.mudPlaster];
    const cloths = [P.norenIndigo, P.norenBrown, P.bengara, P.doorGreen];
    const shift = Math.floor(b.rand() * 5);
    // ---- the street, bare and drained by a gutter each side
    b.box(25.4, 0.03, 24.6, tint(P.earth, -0.01), { at: [0, 0, 0], jitter: false });
    b.box(LANE * 2, 0.04, 25.6, tint(P.earth, 0.07), { at: [0, 0, 0], jitter: false });
    for (const s of [-1, 1]) b.box(0.3, 0.05, 25.6, P.soil, { at: [s * (LANE - 0.35), 0.01, 0], jitter: false });

    // ---- the shops: left row three, right row two and a gap with stalls
    const put = (side: 1 | -1, z: number, bays: number, i: number) =>
      shop(b, [side * (LANE + 0.35), 0, z], side < 0 ? Math.PI / 2 : -Math.PI / 2, bays, (i + shift) % 5, { wall: walls[i % 4], cloth: cloths[(i + shift) % 4], mark: MARKS[(i + shift) % 6], seed: i + 1 });
    put(-1, 7.8, 3, 0);
    put(-1, 1.2, 3, 1);
    put(-1, -5.2, 3, 2);
    put(1, 6.6, 3, 3);
    put(1, -5.6, 3, 4);

    // ---- the gap in the right row: two stalls with mats, open to the lane
    b.loose(() => {
      for (const [z, k] of [[2.0, 0], [-0.6, 1]] as const) {
        b.group({ at: [LANE + 1.6, 0, z], rotY: -Math.PI / 2 }, () => {
          for (const x of [-1, 1]) {
            b.cyl(0.05, 2.0, P.bamboo, { at: [x, 0, 0.9], segs: 5 });
            b.cyl(0.05, 1.6, P.bamboo, { at: [x, 0, -0.9], segs: 5 });
          }
          b.beam([0, 2.05, 1.2], [0, 1.55, -1.15], 2.4, 0.05, k ? P.rushMat : P.reed);
          b.box(1.9, 0.4, 0.7, P.sugiBoard, { at: [0, 0, 0.35] });
          if (k) {
            basket(b, [-0.5, 0.4, 0.35], P.leaf, 0.28);
            basket(b, [0.4, 0.4, 0.35], P.leafAutumn, 0.26);
          } else fish(b, [0, 0.4, 0.35], 1.5);
          person(b, [0, 0, -0.5], k ? P.daub : P.greyTileLight, { hat: !k });
        });
      }
    });

    // ---- backs of the plots: brushwood fences, a kitchen garden, privies, firewood
    for (const s of [-1, 1]) {
      b.box(0.08, 1.3, 24.4, P.wattle, { at: [s * 12.75, 0, 0] });
      b.box(2.2, 1.3, 0.08, P.wattle, { at: [s * 11.65, 0, 12.2] });
      b.box(2.2, 1.3, 0.08, P.wattle, { at: [s * 11.65, 0, -12.2] });
    }
    b.lasting(() => { for (let i = 0; i < 4; i++) b.box(1.3, 0.14, 0.4, i % 2 ? P.leaf : P.leafDark, { at: [11.7, 0, 5.4 + i * 0.75] }); });
    b.box(3.2, 0.1, 5.0, P.soil, { at: [9.4, 0, 0.6], jitter: false });
    b.lasting(() => { for (let i = 0; i < 5; i++) b.box(2.8, 0.22, 0.3, i % 2 ? P.leaf : tint(P.leaf, -0.06), { at: [9.4, 0.08, -1.4 + i * 1.0] }); });
    for (const [x, z] of [[-11.8, 9.6], [-11.8, -1.0], [11.8, -9.4]] as const) {
      b.box(1.1, 1.7, 1.2, P.sugiBoard, { at: [x, 0, z] });
      b.beam([x, 1.95, z - 0.8], [x, 1.7, z + 0.8], 1.4, 0.07, P.kokera);
    }
    b.loose(() => { for (const z of [3.5, -6.5]) for (let r = 0; r < 3; r++) b.box(0.5, 0.28, 1.6, tint(P.bark, r * 0.03), { at: [-12.2, r * 0.28, z] }); });
    b.tree(4.6, { at: [10.6, 0, -10.6], color: P.leaf });

    // ---- the gate at the end of the street: two posts, a tie, a small board roof, both leaves open
    const gz = 11.7;
    for (const s of [-1, 1]) {
      b.box(0.26, 3.0, 0.26, P.hinokiAged, { at: [s * 2.2, 0, gz] });
      b.box(0.08, 2.2, 1.9, P.sugiBoard, { at: [s * 2.2, 0.12, gz - 1.1] });
      for (const y of [0.5, 1.8]) b.box(0.12, 0.12, 1.9, P.hinokiAged, { at: [s * 2.2, y, gz - 1.1] });
      b.box(0.9, 1.8, 0.1, P.sugiBoard, { at: [s * 2.8, 0, gz] });
      lantern(b, [s * 1.7, 2.6, gz + 0.1], { light: s > 0 ? 3 : 0 });
    }
    b.box(5.4, 0.22, 0.2, P.hinokiAged, { at: [0, 2.65, gz] });
    b.gable(5.2, 0.7, 0.32, P.kokera, { at: [0, 2.98, gz], overhang: 0.25, thick: 0.08, wall: P.hinokiAged });

    // ---- the notice board beside it
    b.group({ at: [5.0, 0, 12.0] }, () => {
      b.box(2.4, 0.35, 0.9, P.ishigaki);
      for (const s of [-1, 1]) b.box(0.12, 2.3, 0.12, P.hinokiAged, { at: [s * 0.95, 0.35, 0] });
      for (const [x, y, w, h] of [[-0.4, 1.35, 0.95, 0.7], [0.5, 1.3, 0.7, 0.8]] as const) {
        b.box(w, h, 0.06, P.hinoki, { at: [x, y, 0.05] });
        strokes(b, w * 0.8, h * 0.8, P.black, shift + 3 + w * 10, { at: [x, y + h * 0.1, 0.09], n: 3, vertical: false, weight: 0.12 });
      }
      b.gable(2.4, 0.8, 0.3, P.kokera, { at: [0, 2.6, 0], overhang: 0.12, thick: 0.07 });
    });

    // ---- the market god at the head of the street: a small torii, a board fence, a hall the size of a cupboard, an old tree
    b.torii(1.9, 2.3, P.hinokiAged, { at: [0, 0, -8.4], style: 'shinmei' });
    b.box(3.4, 0.45, 2.4, P.ishigaki, { at: [0, 0, -10.6] });
    b.group({ at: [0, 0.45, -10.7] }, () => {
      b.box(1.0, 0.45, 0.9, P.sugiBoard);
      b.box(0.85, 0.85, 0.75, P.hinoki, { at: [0, 0.45, 0] });
      b.panel(0.55, 0.6, P.hinokiAged, { at: [0, 0.55, 0.38] });
      b.gable(1.0, 0.95, 0.5, P.kokera, { at: [0, 1.3, 0], overhang: 0.3, thick: 0.1, wall: P.hinoki });
    });
    b.box(1.3, 0.12, 0.05, P.thatch, { at: [0, 1.75, -8.4] });
    for (const x of [-0.4, 0, 0.4]) b.box(0.1, 0.3, 0.02, P.white, { at: [x, 1.45, -8.4], jitter: false });
    stoneLantern(b, 'kasuga', [1.6, 0, -8.6], { h: 1.5, lit: true });
    b.tree(7, { at: [-4.4, 0, -10.2], color: P.leafDark });

    // ---- people in the street
    person(b, [-1.6, 0.04, 7.4], P.norenIndigo, { hat: true, load: P.reed, rotY: -1.5 });
    person(b, [-1.8, 0.04, 1.2], P.bengara, { rotY: -1.6 });
    person(b, [1.4, 0.04, 2.2], P.oakSilver, { rotY: 1.5 });
    person(b, [0.6, 0.04, -4.8], P.greyTileLight, { hat: true });

    b.collider(DEEP, 19.8, { at: [-LANE - 0.35 - DEEP / 2, 0, 1.2] });
    b.collider(DEEP, 6, { at: [LANE + 0.35 + DEEP / 2, 0, 6.6] });
    b.collider(DEEP, 6, { at: [LANE + 0.35 + DEEP / 2, 0, -5.6] });
    b.collider(3.4, 2.4, { at: [0, 0, -10.6] });
  },
};
