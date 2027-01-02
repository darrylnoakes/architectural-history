import { P, tint, type BuildingDef, type Builder } from '@ah/kit';
import { CLOTH, arc, crest, lantern, nobori, prism, sitter, stander } from './shared';

/*
 * A provincial kabuki playhouse of the 1830s, after the plan of the one at Kotohira: gable to the street,
 * a drum tower over the low door; inside, a pit of boxes with a walkway through it, galleries on both sides
 * and across the back, and a stage with a turntable pushed round by men in the cellar.
 *
 * The audience looks towards -Z. `b.cutaway` leaves off the roof, the upper part of the right-hand (+X)
 * wall with the gallery on it, and the front right quarter of the stage floor, so that the cellar shows.
 * The pieces the revisions touch are built last (`dress`).
 */

const X = 10; // half the width of the house
const ZF = 11; // the street front
const ZG = 8.4; // the inner face of the entrance block, under the back gallery
const ZS = -2.4; // front edge of the stage
const ZR = -10.4; // back of the stage; dressing rooms behind
const ZB = -13.2; // the back wall
const EAVE = 6.4;
const T = 0.18;
const PIT = 0.25; // floor of the pit
const ST = 1.15; // the stage, and the walkways level with it
const GX = 7.7; // the inner edge of the side galleries
const G1 = 0.85; // lower gallery floor
const G2 = 3.35; // upper gallery floor
const RZ = -6.5; // the turntable
const RR = 3.6;
const CELLAR = 1.05; // how far the cellar goes below ground

export const playhouse: BuildingDef = {
  id: 'playhouse',
  name: 'Kabuki playhouse',
  style: 'Late Edo playhouse',
  date: 'c. 1835',
  summary:
    'A licensed theatre for a paying public: a big barn of timber and tile where touring companies played kabuki for a season at a time, from morning to dusk, by daylight let in through high shutters. The audience sat on mats in square boxes, ate and drank there, and watched actors make their entrances through the middle of them along the flower path (hanamichi). ' +
    'Everything mechanical is worked by hand: the turntable changes the scene while the audience watches, and men in the cellar push it round. ' +
    'Few towns of this size had a permanent playhouse before the Meiji period, and many made do with a temporary one of poles and matting; it is shown here as a lucky town would have had it. Select it to see in.',
  materials: ['pine and cedar frame', 'grey tiles', 'cedar boarding and lime plaster', 'rush mats', 'bamboo', 'paper lanterns'],
  modelledOn:
    'The Kanamaru-za (the old Konpira Oshibai) at Kotohira, Shikoku, of 1835, the oldest surviving kabuki playhouse: the drum tower, low doors, boxes, two walkways, galleries and hand-turned stage (7.3 m across) are taken from it, at about four fifths of its width. It was later used as a cinema, was moved and restored in 1972 to 1976, and has had a yearly season since 1985. No playhouse of this date stands in Omi; Nagahama had one called the Choei-za in the Meiji period, said to be of 1883.',
  revisions: [
    {
      year: 1912,
      note: 'Moving pictures: a screen now hangs on the stage, a projector stands in a fire-proof box in the back gallery, and a narrator (benshi) at a desk beside the screen speaks all the parts. Painted film boards hang on the front, under electric lamps.',
    },
    {
      year: 1970,
      note: 'Shut. Television has emptied it; the boards and lanterns are gone, the doors are nailed up, sheet metal patches the roof and raking props hold up a side wall.',
    },
    {
      year: 1998,
      note: 'Restored by townspeople, who raised part of the money and give their time as stagehands and ushers. The turntable is pushed by hand again, for one short season of kabuki a year; steel bracing is hidden in the walls. The date is this town’s own.',
    },
  ],
  lookFor: [
    { label: 'Drum tower (yagura)', note: 'A box hung with a crested curtain over the door, for the drum that announced a performance: the sign that this theatre had its licence.', at: [0, 5.2, ZF + 1.9] },
    { label: 'Mouse door (nezumi-kido)', note: 'The public ducked in one at a time through a door barely 1.3 m high, so that nobody slipped past without paying.', at: [0, 0.9, ZF + 0.2] },
    { label: 'Flower path (hanamichi)', note: 'A walkway level with the stage running through the audience to the back; the great entrances and exits are made on it. A second, narrower one could be laid on the other side.', at: [-4.75, 1.6, 4.4] },
    { label: 'Boxes (masu)', note: 'The pit is divided by low rails into squares about 1.4 m across, sold by the box to parties of four or five.', at: [0.3, 0.7, 3.6] },
    { label: 'Revolving stage (mawari-butai)', note: 'A turntable cut out of the stage floor, with two scenes set back to back; four men in the cellar below push it round by its beams.', at: [-1.2, 1.4, RZ + 1.4] },
  ],
  build(b) {
    const cut = b.cutaway;
    const timber = P.sugiBoard;
    const dark = tint(P.sugiBoard, -0.12);
    const board = tint(P.sugiBoard, -0.05);
    const plaster = P.shikkuiAged;
    const floor = tint(P.hinokiAged, 0.04);
    const mat = P.tatami;
    const zm = (ZF + ZB) / 2;
    const D = ZF - ZB;

    // ================================================= the cellar and the stage
    // ground let down under the turntable; the pit and stage floors cover its edges
    b.dig([[-4.6, RZ - 4.4], [4.6, RZ - 4.4], [4.6, RZ + 3.9], [-4.6, RZ + 3.9]], CELLAR, { slope: 1.2, color: P.mud });
    b.cyl(0.24, CELLAR + ST - 0.12, P.keyaki, { at: [0, -CELLAR, RZ], segs: 8 });
    b.box(6.6, 0.22, 0.2, P.keyaki, { at: [0, ST - 0.42, RZ] });
    b.box(0.2, 0.22, 6.6, P.keyaki, { at: [0, ST - 0.42, RZ] });
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + (i * Math.PI) / 2;
      b.beam([Math.cos(a) * 0.2, 0.05, RZ + Math.sin(a) * 0.2], [Math.cos(a) * 2.5, 0.05, RZ + Math.sin(a) * 2.5], 0.13, 0.13, P.hinokiAged);
      b.beam([Math.cos(a) * 2.2, 0.1, RZ + Math.sin(a) * 2.2], [Math.cos(a) * 2.2, ST - 0.4, RZ + Math.sin(a) * 2.2], 0.12, 0.12, P.hinokiAged);
      stander(b, [Math.cos(a + 0.22) * 2.3, -CELLAR, RZ + Math.sin(a + 0.22) * 2.3], [P.norenIndigo, tint(P.norenIndigo, 0.1), P.norenBrown, P.norenIndigo][i], 0.92);
    }
    // the stage floor round the turntable; in the open form the front right quarter is left off
    const y0 = ST - 0.14;
    const L = -X + T;
    const R = X - T;
    if (cut) {
      prism(b, [[L, ZR], [R, ZR], [R, RZ], [RR + 0.04, RZ], ...arc(0, RZ, RR + 0.04, 0, -Math.PI * 1.5, 24), [0, ZS], [L, ZS]], y0, 0.14, floor, { jitter: false });
      prism(b, [[0, RZ], ...arc(0, RZ, RR, 0, -Math.PI * 1.5, 24)], y0, 0.17, tint(floor, 0.05), { jitter: false });
      b.box(R - 6.6, 0.14, ZS - RZ, floor, { at: [(R + 6.6) / 2, y0, (ZS + RZ) / 2], jitter: false });
      b.box(X - T, ST - 0.05, 0.12, dark, { at: [(L + 0) / 2, 0, ZS], jitter: false });
      b.box(X - T, 0.4, 0.12, dark, { at: [R / 2, 0, ZS], jitter: false });
    } else {
      prism(b, [[L, ZR], [R, ZR], [R, ZS], [L, ZS]], y0, 0.14, floor, { jitter: false, holes: [arc(0, RZ, RR + 0.04, 0, Math.PI * 2, 32).slice(0, 32)] });
      prism(b, arc(0, RZ, RR, 0, Math.PI * 2, 32).slice(0, 32), y0, 0.17, tint(floor, 0.05), { jitter: false });
      b.box((X - T) * 2, ST - 0.05, 0.12, dark, { at: [0, 0, ZS], jitter: false });
    }
    // the set on the turntable: a gilt room towards us, a seashore on its back
    b.box(6.2, 2.7, 0.12, P.hinokiAged, { at: [0, ST + 0.03, RZ - 0.2] });
    for (let i = 0; i < 4; i++) b.box(1.4, 1.9, 0.05, i % 2 ? P.gold : tint(P.gold, 0.05), { at: [-2.25 + i * 1.5, ST + 0.28, RZ - 0.11], jitter: false });
    b.beam([-2.6, ST + 0.6, RZ - 0.06], [-0.9, ST + 1.7, RZ - 0.06], 0.03, 0.2, P.bark, { jitter: false });
    for (const [x, y, w] of [[-2.2, 1.7, 0.9], [-1.1, 1.95, 1.1], [0.2, 1.75, 0.8]]) b.box(w, 0.3, 0.05, P.leafDark, { at: [x, ST + y - 0.35, RZ - 0.07], jitter: false });
    b.box(6.2, 0.25, 0.9, P.hinokiAged, { at: [0, ST + 0.03, RZ + 0.3 - 0.4] });
    for (let i = 0; i < 4; i++) b.box(6.2, 0.55 - i * 0.04, 0.04, [P.shinkansenBlue, P.giyofuBlue, P.sand, P.shikkui][i], { at: [0, ST + 0.15 + i * 0.6, RZ - 0.29], jitter: false });
    // a room for the off-stage musicians on the left, a narrator's platform on the right
    b.box(2.6, 2.4, 0.1, dark, { at: [-8.2, ST, ZS - 0.9] });
    b.lattice(1.7, 1.0, P.black, { at: [-8.2, ST + 0.9, ZS - 0.84], facing: '+z', pattern: 'bars', cells: [9, 1], backing: P.timberBlack });
    b.box(2.2, 0.5, 1.4, timber, { at: [8.3, ST, ZS - 2.4] });
    // tall posts at the corners of the stage, the beam above it, boards behind
    for (const x of [-6.7, 6.7]) b.box(0.32, EAVE - ST, 0.32, P.keyaki, { at: [x, ST, ZS - 0.2] });
    if (cut) b.box(X + 6.8, 0.4, 0.3, P.keyaki, { at: [-X / 2 + 3.4, EAVE - 0.5, ZS - 0.2] });
    else b.box(X * 2 - 0.3, 0.4, 0.3, P.keyaki, { at: [0, EAVE - 0.5, ZS - 0.2] });
    b.box((X - T) * 2, EAVE - ST, 0.12, board, { at: [0, ST, ZR] });

    // ================================================= dressing rooms behind, on two floors
    b.box((X - T) * 2, 0.12, ZR - ZB, floor, { at: [0, G1, (ZR + ZB) / 2] });
    b.box((X - T) * 2, 0.12, ZR - ZB - 0.1, mat, { at: [0, G2, (ZR + ZB) / 2] });
    for (const x of [-5.9, -2, 2, 5.9]) b.box(0.08, EAVE - G2 - 0.6, ZR - ZB, plaster, { at: [x, G2 + 0.1, (ZR + ZB) / 2] });

    // ================================================= the pit
    b.box(GX * 2, PIT, ZG - ZS, mat, { at: [0, 0, (ZG + ZS) / 2], jitter: false });
    const walk = (x: number, w: number) => {
      b.box(w, ST - 0.12, ZG - ZS, dark, { at: [x, 0, (ZG + ZS) / 2], jitter: false });
      b.box(w + 0.1, 0.13, ZG - ZS + 0.3, floor, { at: [x, ST - 0.13, (ZG + ZS) / 2], jitter: false });
    };
    walk(-4.75, 1.4);
    walk(5.1, 0.8);
    // the rails between the boxes: broad enough for the tea sellers to walk along
    // (rails and people are inside the closed house, where nobody can see them, so only the open form has them)
    const zs: number[] = [];
    for (let i = 0; i <= 8; i++) zs.push(ZS + 0.5 + (i * (ZG - ZS - 0.6)) / 8);
    const rail = tint(P.hinokiAged, -0.02);
    if (cut) for (const z of zs) {
      b.box(8.7, 0.24, 0.1, rail, { at: [0.33, PIT, z], jitter: false });
      b.box(2.2, 0.24, 0.1, rail, { at: [-6.6, PIT, z], jitter: false });
      b.box(2.15, 0.24, 0.1, rail, { at: [6.6, PIT, z], jitter: false });
    }
    if (cut) for (let i = 1; i < 6; i++) b.box(0.1, 0.24, ZG - ZS - 0.6, rail, { at: [-4.05 + i * 1.46, PIT, (zs[0] + zs[8]) / 2], jitter: false });

    // ================================================= the galleries, left and right, and across the back
    const gallery = (s: 1 | -1, y: number, wall: boolean) => {
      const w = X - T - GX;
      b.box(w, 0.14, ZG - ZS, floor, { at: [s * (GX + w / 2), y - 0.14, (ZG + ZS) / 2], jitter: false });
      b.box(w - 0.2, 0.03, ZG - ZS - 0.1, mat, { at: [s * (GX + w / 2 + 0.1), y, (ZG + ZS) / 2], jitter: false });
      b.box(0.12, 0.34, ZG - ZS, P.bengara, { at: [s * GX, y - 0.2, (ZG + ZS) / 2] });
      for (const z of [-0.4, 1.8, 4.0, 6.2]) b.box(w, wall ? 0.35 : 0.25, 0.06, rail, { at: [s * (GX + w / 2), y, z], jitter: false });
    };
    const posts = (s: 1 | -1, h: number) => {
      for (const z of [-0.4, 1.8, 4.0, 6.2, ZG]) b.box(0.16, h, 0.16, timber, { at: [s * GX, 0.2, z] });
    };
    gallery(-1, G1, false);
    gallery(-1, G2, false);
    posts(-1, EAVE - 0.2);
    gallery(1, G1, false);
    if (!cut) gallery(1, G2, false);
    posts(1, cut ? 2.4 : EAVE - 0.2);
    if (cut) for (const z of [-0.4, 1.8, 4.0, 6.2]) b.box(0.18, 0.05, 0.18, dark, { at: [GX, 2.6, z], jitter: false });
    // the back gallery over the entrance, its floor and tiers; the lobby below
    b.box((X - T) * 2, 0.16, ZF - ZG, floor, { at: [0, G2 - 0.16, (ZF + ZG) / 2] });
    b.box((X - T) * 2, 0.36, 0.12, P.bengara, { at: [0, G2 - 0.2, ZG] });
    b.box((X - T) * 2, 0.4, 1.2, mat, { at: [0, G2, ZF - 0.8] });
    b.box((X - T) * 2, 0.12, ZF - ZG, tint(P.earth, 0.04), { at: [0, 0, (ZF + ZG) / 2] });
    for (const x of [-6.8, 6.9]) b.box(5.6, G2 - 0.2, 0.1, board, { at: [x, 0.1, ZG + 0.1] });
    b.box(4.0, G2 - 0.2, 0.1, board, { at: [0.6, 0.1, ZG + 0.1] });

    // ================================================= the outer walls
    const bx = X + 0.15;
    prism(b, [[-bx, ZB - 0.15], [bx, ZB - 0.15], [bx, ZF + 0.15], [-bx, ZF + 0.15]], 0, 0.2, P.ishigaki, { jitter: false, holes: [[[-4.7, RZ - 3.8], [4.7, RZ - 3.8], [4.7, ZS - 0.1], [-4.7, ZS - 0.1]]] });
    const side = (s: 1 | -1, h: number) => {
      b.box(T, h - 0.2, D, h > 3 ? plaster : board, { at: [s * (X - T / 2), 0.2, zm], jitter: false });
      b.box(T + 0.1, Math.min(h, 2.9) - 0.2, D, board, { at: [s * (X - T / 2), 0.2, zm] });
      for (let i = 0; i <= 8; i++) b.box(T + 0.2, h - 0.2, 0.2, timber, { at: [s * (X - T / 2), 0.2, ZB + 0.1 + (i * (D - 0.2)) / 8] });
      if (h > 3) {
        const f = s > 0 ? '+x' : '-x';
        // the high openings that light the house, with boarded shutters slid half across
        for (let i = 3; i < 7; i++) {
          const z = ZB + 0.1 + ((i + 0.5) * (D - 0.2)) / 8;
          b.lattice(2.2, 1.0, timber, { at: [s * X, 4.3, z], facing: f, preset: 'shoji', cells: [6, 3] });
          b.box(0.1, 1.1, 1.0, board, { at: [s * (X + 0.12), 4.25, z - 0.65] });
        }
        for (const i of [0, 1]) b.lattice(1.8, 0.9, timber, { at: [s * X, 4.3, ZB + 0.1 + ((i + 0.5) * (D - 0.2)) / 8], facing: f, pattern: 'bars', cells: [8, 1], backing: P.windowDark });
        b.panel(1.1, 1.9, dark, { at: [s * (X + 0.05), 0.25, ZB + 4.6], facing: f });
      }
    };
    side(-1, EAVE);
    side(1, cut ? 1.6 : EAVE);
    b.box(X * 2, EAVE - 0.2, T, plaster, { at: [0, 0.2, ZB + T / 2], jitter: false });
    b.box(X * 2, 2.7, T + 0.1, board, { at: [0, 0.2, ZB + T / 2] });
    for (let i = 0; i <= 6; i++) b.box(0.2, EAVE - 0.2, T + 0.2, timber, { at: [-X + 0.1 + (i * (X * 2 - 0.2)) / 6, 0.2, ZB + T / 2] });
    for (const x of [-6.6, -3.3, 0, 3.3, 6.6]) b.lattice(1.6, 1.0, timber, { at: [x, 4.2, ZB], facing: '-z', pattern: 'bars', cells: [7, 1], backing: P.windowDark });
    b.panel(1.4, 2.0, dark, { at: [5.0, 0.25, ZB - 0.05], facing: '-z' });
    b.eaveSkirt(4.4, 0.4, 1.0, 0.4, P.ibushiTile, { at: [5.0, 2.45, ZB + 0.2], only: ['-z'], sag: 0, thick: 0.1 });
    // the street front: boards below, plaster above, posts
    b.box(X * 2, EAVE - 0.2, T, plaster, { at: [0, 0.2, ZF - T / 2], jitter: false });
    b.box(X * 2, 2.8, T + 0.1, board, { at: [0, 0.2, ZF - T / 2] });
    for (const x of [-9.9, -6.6, -3.3, 3.3, 6.6, 9.9]) b.box(0.22, EAVE - 0.2, T + 0.22, timber, { at: [x, 0.2, ZF - T / 2] });
    b.box(X * 2 + 0.2, 0.26, 0.34, timber, { at: [0, 3.4, ZF] });

    // ================================================= the front: door, pent roof, drum tower
    b.box(1.2, 1.35, 0.1, P.black, { at: [0, 0.2, ZF + 0.03], jitter: false }); // the mouse door
    b.box(1.6, 0.24, 0.24, P.keyaki, { at: [0, 1.55, ZF + 0.08] });
    b.sym((s) => b.box(0.2, 1.5, 0.24, P.keyaki, { at: [s * 0.72, 0.1, ZF + 0.08] }));
    b.sym((s) => {
      // the larger doors at the sides, for guests of rank and for actors, and the ticket lattice
      b.box(1.7, 2.1, 0.08, P.timberBlack, { at: [s * 4.95, 0.2, ZF + 0.03], jitter: false });
      b.lattice(1.7, 1.2, P.bengara, { at: [s * 2.2, 0.9, ZF + 0.06], facing: '+z', pattern: 'bars', cells: [10, 1], backing: P.shojiPaper });
      b.lattice(2.4, 1.3, P.bengara, { at: [s * 8.2, 0.8, ZF + 0.06], facing: '+z', pattern: 'bars', cells: [12, 1], backing: P.timberBlack });
    });
    b.eaveSkirt(X * 2 + 0.2, 1, 1.75, 0.7, P.ibushiTile, { at: [0, 2.72, ZF - 0.5], only: ['+z'], sag: 0.05, thick: 0.12, soffit: timber, rafters: 0.9 });
    for (const x of [-9.8, -3.3, 3.3, 9.8]) b.box(0.18, 2.75, 0.18, timber, { at: [x, 0, ZF + 1.55] });
    // the drum tower: a railed box on the pent roof
    b.group({ at: [0, 3.55, ZF + 1.0] }, () => {
      b.box(3.1, 0.18, 1.7, timber);
      for (const x of [-1.4, 1.4]) for (const z of [-0.65, 0.65]) b.box(0.16, 2.2, 0.16, timber, { at: [x, 0, z] });
      b.box(3.1, 0.14, 1.7, timber, { at: [0, 2.1, 0] });
      b.sym((s) => b.box(0.1, 0.6, 0.1, timber, { at: [s * 1.1, -0.6, 0.7] }));
    });

    // ================================================= the roof
    if (cut) {
      for (const z of [ZG, 3.0]) b.box(X - 0.4, 0.34, 0.3, P.pine, { at: [-X / 2, EAVE - 0.34, z] });
    } else {
      b.curvedRoof(X * 2, D, 5.2, P.ibushiTile, {
        at: [0, EAVE, zm], form: 'xieshan', ridge: 'z', overhang: 1.15, drop: 0.45, sag: 0.16, upturn: 0.1, sweep: 1, gableAt: 0.3, verge: 0.7,
        ridgeEnds: 'oni', ridgeForm: 'noshi', ridgeH: 0.55, ridgeW: 0.4, ridgeColor: P.ibushiTileOld, soffit: timber,
        barge: timber, bargeH: 0.45, wall: plaster, ribs: 1.5, ribColor: P.ibushiTileOld,
      });
    }

    b.collider(X * 2, D, { at: [0, 0, zm] });
    dress(b, cut);
  },
};

/** What the revisions change: curtains, boards, lanterns, the audience, the screen, the props. Built last. */
function dress(b: Builder, cut: boolean): void {
  const shut = b.since(1970) && !b.since(1998);
  const film = b.since(1912) && !b.since(1970);
  const again = b.since(1998);
  const J = { jitter: false as const };

  if (shut) {
    // doors nailed up, props against the left wall, sheet metal on the roof, weeds
    for (const x of [-4.95, 0, 4.95]) for (let i = 0; i < 3; i++) b.box(x ? 2.1 : 1.6, 0.2, 0.06, tint(P.pine, -0.1), { at: [x, 0.4 + i * 0.5, ZF + 0.2], rot: [0, 0, i % 2 ? 0.08 : -0.1], ...J });
    for (const z of [-9.2, -3.2, 2.8, 8.6]) {
      b.beam([-X - 2.6, 0, z], [-X, 4.0, z], 0.2, 0.2, tint(P.pine, -0.08), J);
      b.box(0.5, 0.3, 0.5, P.concrete, { at: [-X - 2.6, 0, z], ...J });
    }
    b.box(2.6, 2.2, 0.06, P.totanRust, { at: [6.4, 3.75, ZF + 0.06], ...J });
    b.box(1.8, 1.6, 0.06, P.totanBlue, { at: [-7.4, 3.9, ZF + 0.06], ...J });
    if (!cut) for (const [x, z, y] of [[6.2, 1.5, 8.42], [-6.0, -4.5, 8.52]] as const) b.box(3.0, 0.1, 3.6, x > 0 ? P.totanRust : P.totanBlue, { at: [x, y, z], rot: [0, 0, x > 0 ? -0.5 : 0.5], ...J });
    for (const [x, z] of [[-9.0, 12.2], [8.4, 12.4], [3.0, 12.9], [-3.0, 13.2]]) b.tree(0.9, { kind: 'bush', at: [x, 0, z], color: P.grassDry });
    return;
  }

  // the drum tower's curtain, with crests, and its two white tufts
  const cloth = tint(P.norenIndigo, 0.02);
  b.loose(() => {
    b.group({ at: [0, 3.55, ZF + 1.0] }, () => {
      b.box(3.0, 1.5, 0.05, cloth, { at: [0, 0.3, 0.78], ...J });
      b.sym((s) => b.box(0.05, 1.5, 1.5, cloth, { at: [s * 1.5, 0.3, 0], ...J }));
      b.box(3.02, 0.14, 0.06, P.shikkui, { at: [0, 0.42, 0.79], ...J });
      crest(b, [0, 1.12, 0.81], 0.42, P.shikkui, cloth);
      b.sym((s) => {
        b.cyl(0.05, 1.6, P.bamboo, { at: [s * 1.2, 2.1, 0.5], segs: 4, ...J });
        b.blob(0.3, P.white, { at: [s * 1.2, 3.7, 0.5], detail: 0, stretch: [1, 0.8, 1], ...J });
      });
    });
  });
  // the row of painted boards above the pent roof: actors as patches of colour, or film scenes
  const cols = film ? [P.cladBlue, P.bengara, P.leafDark, P.kawaraBrown] : [P.shuNuri, P.gold, P.shinkansenBlue, P.glazeGreen];
  b.sym((s) => {
    for (let i = 0; i < 4; i++) {
      const x = s * (2.85 + i * 1.95);
      const c = cols[(i + (s > 0 ? 1 : 0)) % 4];
      if (film && i % 2) continue;
      const w = film ? 3.5 : 1.5;
      const px = film ? x + s * 0.95 : x;
      b.box(w + 0.16, 2.0, 0.1, P.timberBlack, { at: [px, 3.95, ZF + 0.12], ...J });
      b.box(w, 1.84, 0.12, film ? tint(c, 0.12) : tint(P.jurakuWall, 0.12), { at: [px, 4.03, ZF + 0.13], ...J });
      const n = film ? 2 : 1;
      for (let k = 0; k < n; k++) {
        const fx = px + (k - (n - 1) / 2) * 1.5;
        // a robe with a broad collar, a white face under a mass of black hair
        b.extrude([[-0.4, 0.1], [-0.44, 0.5], [-0.26, 0.68], [-0.1, 0.7], [0, 0.86], [0.1, 0.7], [0.26, 0.68], [0.44, 0.5], [0.4, 0.1]], 0.05, P.black, { at: [fx, 4.8, ZF + 0.2], ...J });
        b.extrude([[-0.7, 0], [0.7, 0], [0.66, 0.5], [0.28, 0.85], [-0.28, 0.85], [-0.66, 0.5]], 0.05, cols[(i + k * 2 + 1) % 4], { at: [fx, 4.05, ZF + 0.25], ...J });
        b.extrude([[-0.2, 0.85], [0.2, 0.85], [0, 0.35]], 0.05, P.shikkui, { at: [fx, 4.05, ZF + 0.27], ...J });
        b.panel(0.56, 0.56, P.whiteRender, { at: [fx, 4.8, ZF + 0.23], shape: 'circle', depth: 0.05, ...J });
      }
    }
  });
  // lanterns under the pent roof; electric globes from 1912
  for (let i = 0; i < 8; i++) {
    const x = -8.4 + i * 2.4;
    if (film) b.sphere(0.14, P.windowLit, { at: [x, 2.35, ZF + 1.75], segs: 6, ...J });
    else lantern(b, [x, 1.95, ZF + 1.75], 0.21, { band: P.shuNuri });
  }
  for (const x of [-6, 0, 6]) b.light([x, 0, ZF + 1.9], film || again ? 4 : 3, film || again ? 0xffdca6 : 0xffb468);
  if (!film) {
    const nc = [P.shuNuri, tint(P.norenIndigo, 0.1), P.glazeGreen, P.cladYellow];
    [-12.4, -11.0, 10.6, 12.0].forEach((x, i) => nobori(b, [x, 0, ZF + 2.2 - (i % 2) * 0.8], 6.2, nc[i]));
  }

  if (again) {
    // a green exit lamp and a ramp at the side door
    b.box(0.5, 0.2, 0.08, P.glazeGreen, { at: [4.95, 2.38, ZF + 0.08], glow: true, ...J });
    b.box(1.5, 0.14, 1.5, P.steel, { at: [4.95, 0.02, ZF + 0.9], rot: [0.1, 0, 0], ...J });
  }
  if (cut) inside(b, film, again);
}

/** The curtain, the lamps, the audience and the players: seen only when the house is open. */
function inside(b: Builder, film: boolean, again: boolean): void {
  const J = { jitter: false as const };
  // inside: the striped draw-curtain bunched at the left of the stage, lanterns along the galleries
  const stripe = [P.black, 0xb8653a, P.leafDark];
  b.loose(() => { for (let i = 0; i < 6; i++) b.box(0.24, 3.9, 0.16, stripe[i % 3], { at: [-6.35 + i * 0.24, ST, ZS - 0.1 - (i % 2) * 0.12], ...J }); });
  for (const z of [0.7, 2.9, 5.1, 7.3]) {
    lantern(b, [-GX + 0.25, G2 - 0.85, z], 0.17, { band: P.shuNuri });
  }
  // the house, two thirds full
  const w = CLOTH;
  for (let r = 0; r < 8; r++) {
    for (let i = 0; i < 6; i++) if ((r * 5 + i * 3) % 7 > 1) sitter(b, [-3.35 + i * 1.46, PIT, ZS + 1.2 + r * 1.27], w[(r * 2 + i) % 6]);
    if (r % 2) for (const x of [-6.7, 6.6]) sitter(b, [x, PIT, ZS + 1.2 + r * 1.27], w[(r + 3) % 6]);
  }
  for (let i = 0; i < 4; i++) {
    sitter(b, [-8.4, G1, 0.8 + i * 2.2], w[i]);
    sitter(b, [-8.5, G2, 0.5 + i * 2.2], w[(i + 2) % 6]);
    sitter(b, [8.5, G1, 0.8 + i * 2.2], w[(i + 4) % 6]);
  }
  if (film) {
    // the screen in front of the set, the narrator at his desk, the projection box at the back
    b.loose(() => {
      b.box(5.6, 0.12, 0.12, P.timberBlack, { at: [-0.4, ST + 3.75, ZS - 0.7], ...J });
      b.box(5.2, 3.4, 0.06, P.white, { at: [-0.4, ST + 0.35, ZS - 0.7], glow: true, ...J });
      for (const x of [-3.1, 2.3]) b.box(0.14, 3.9, 0.14, P.timberBlack, { at: [x, ST, ZS - 0.7], ...J });
    });
    b.loose(() => { b.box(0.8, 0.9, 0.5, P.oakDark, { at: [-4.2, ST, ZS - 1.0], ...J }); });
    stander(b, [-4.2, ST, ZS - 1.6], P.black);
    b.box(2.6, 2.1, 1.7, P.totanRust, { at: [0, G2 + 0.02, ZG + 1.4], ...J });
    b.box(0.35, 0.35, 0.1, P.windowLit, { at: [0, G2 + 1.3, ZG + 0.52], ...J });
  } else {
    // three actors: two on the turntable, one making his entrance along the flower path
    for (const [x, y, z, c, c2] of [[-2.1, ST, RZ + 1.7, P.shuNuri, P.gold], [-0.9, ST, RZ + 2.4, P.shinkansenBlue, P.white], [-4.75, ST, 2.9, P.black, P.shuNuri]] as const) {
      b.cone(0.6, 1.3, c, { at: [x, y, z], segs: 6, ...J });
      b.box(1.5, 0.5, 0.18, c2, { at: [x, y + 0.75, z], rotY: x < -4 ? 0.7 : 0, ...J });
      b.blob(0.17, P.whiteRender, { at: [x, y + 1.42, z], detail: 0, ...J });
      b.blob(0.22, P.black, { at: [x, y + 1.6, z - 0.06], detail: 0, ...J });
    }
  }
  if (again) {
    // spotlights on the gallery front
    for (const z of [1.8, 6.2]) b.box(0.25, 0.25, 0.35, P.black, { at: [-GX + 0.2, G2 + 0.5, z], ...J });
  }
}
