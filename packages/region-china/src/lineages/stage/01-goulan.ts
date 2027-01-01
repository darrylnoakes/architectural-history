import { P, linspace, mix, tint, type BuildingDef } from '@ah/kit';
import { banner, lantern, plaque, strokes } from './shared';

/*
 * A Song pleasure-ground theatre (goulan) of about 1140, one booth of a washe: a big shed of posts and
 * a plank fence under one tiled roof, the stage raised at the north end with the dressing room behind
 * it, tiered benches round the other three sides, banners and stalls at the gate. The cut-away lifts
 * the roof to show the stage and the stands.
 */

const HX = 13; // half width of the booth
const ZF = 11; // its front (south) wall
const ZB = -13; // its back wall
const EAVE = 4.4; // top of the posts round the stands
const EAVE2 = 7.2; // top of the posts round the stage end
const HIGH = 4.2; // the boarding round the stage end
const Z2 = -3.6; // the tall row of posts across the hall at the stage front
const FENCE = 2.4; // the plank fence; railings above it
const SZF = -3.0; // front edge of the stage
const SZB = -9; // the back of the stage, the partition with the ghost doors
const SX = 5.2; // half width of the stage
const SH = 1.3; // stage height

export const goulan: BuildingDef = {
  id: 'goulan',
  name: 'Pleasure-ground theatre (goulan)',
  style: 'Southern Song',
  date: 'c. 1140',
  summary:
    'In the Song cities, entertainment moved out of palaces and temple fairs into the pleasure grounds (washe), quarters of permanent booths where anyone who paid could watch variety acts, storytellers, puppets, acrobats and the first true plays. ' +
    'Each booth was a goulan, named after the railings round its stage: a big timber shed fenced with boards, a raised stage at one end with a dressing room behind it, entered through two curtained doors, and stands of benches on the other three sides. ' +
    'No goulan survives and none was ever drawn in detail: the model follows the descriptions of Kaifeng in the Dongjing meng hua lu, where the biggest booths held several thousand, and of Hangzhou, the Southern Song capital, which had more than twenty pleasure grounds.',
  materials: ['fir posts and boards', 'grey clay tiles', 'rammed-earth floor', 'cloth banners and curtains'],
  modelledOn:
    'Generic. Built from written descriptions: the Dongjing meng hua lu (Kaifeng before 1127, written about 1147) and the Hangzhou memoirs Mengliang lu and Wulin jiushi. The names of the parts (the stage, the dressing room, the "ghost doors", the stands) are those of the Song and Yuan texts; the shape of the shed is a reconstruction.',
  lookFor: [
    {
      label: 'Railed stage',
      note: 'The stage stands raised above the crowd, fenced along its edge by the low railing (goulan) that gave the whole booth its name.',
      at: [-3.6, SH + 0.6, SZF + 0.2],
    },
    {
      label: 'Ghost doors (guimen dao)',
      note: 'Two curtained doorways from the dressing room behind: players came on by one and went off by the other. The name is said to come from the dead heroes the actors played.',
      at: [-2.7, SH + 1.2, SZB + 0.3],
    },
    {
      label: 'Stands',
      note: 'Benches rising in tiers along both sides and across the back; the audience paid at the door and sat or stood.',
      at: [-HX + 1.6, 1.5, 4],
    },
    {
      label: 'Plank fence and shed roof',
      note: 'A fence of boards keeps out those who have not paid; above it, open railings between the posts let light and air in under the big tiled roof.',
      at: [HX + 0.2, FENCE + 0.4, 0],
    },
    {
      label: 'Banners and playbill',
      note: 'Cloth banners on poles and a board of the day\'s acts at the gate call in the crowd from the lanes of the pleasure ground.',
      at: [-3.6, 4.2, ZF + 2.4],
    },
  ],
  build(b) {
    const cutaway = b.cutaway;
    const timber = b.pick([P.tungOilWood, tint(P.tungOilWood, -0.05)]);
    const board = tint(timber, 0.05);
    const red = mix(P.lacquerRed, P.intonacoSienna, 0.3);
    const tile = P.greyTile;
    const earth = mix(P.earth, P.gravel, 0.35);
    const clothA = b.pick([P.lacquerRed, tint(P.doorBlue, 0.15)]);
    const clothB = b.pick([P.templeYellow, tint(P.glazeGreen, 0.1)]);

    const xs = linspace(7, -HX, HX);
    // the tall row across the hall at the stage front: its middle two posts are the stage posts
    const xsMid = [-HX, xs[1], -SX, SX, xs[5], HX];
    const zsRear = linspace(3, ZB, Z2);
    const zsFront = linspace(5, Z2, ZF);

    // ---- the floor of beaten earth, and the forecourt
    b.box(HX * 2, 0.05, ZF - ZB, earth, { at: [0, 0, (ZF + ZB) / 2], jitter: false });
    b.box(HX * 2 + 6, 0.03, 6.5, mix(P.earth, P.gravel, 0.55), { at: [0, 0, ZF + 3.25], jitter: false });

    // ---- the posts: tall round the stage end, low round the stands
    for (const x of xs) {
      b.cyl(0.18, EAVE2, timber, { at: [x, 0, ZB], segs: 6 });
      b.cyl(0.16, EAVE, timber, { at: [x, 0, ZF], segs: 6 });
    }
    for (const x of xsMid) {
      const onStage = x === -SX || x === SX;
      b.cyl(0.18, onStage ? EAVE2 - SH : EAVE2, onStage ? red : timber, { at: [x, onStage ? SH : 0, Z2], segs: 6 });
    }
    for (const x of [-HX, HX]) {
      for (const z of zsRear.slice(1, -1)) b.cyl(0.18, EAVE2, timber, { at: [x, 0, z], segs: 6 });
      for (const z of zsFront.slice(1, -1)) b.cyl(0.16, EAVE, timber, { at: [x, 0, z], segs: 6 });
    }
    // ---- the plank fence between them, and a railing over it; the stage end is boarded higher
    const balusters = (x0: number, z0: number, x1: number, z1: number, y: number, skip = 0) => {
      const n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.2));
      b.beam([x0, y + 0.7, z0], [x1, y + 0.7, z1], 0.14, 0.1, timber);
      for (let i = 1; i < n; i++) {
        const t = i / n;
        const x = x0 + (x1 - x0) * t;
        if (skip && Math.abs(x) < skip) continue;
        b.box(0.06, 0.7, 0.06, timber, { at: [x, y, z0 + (z1 - z0) * t], jitter: false });
      }
    };
    b.sym((s) => {
      b.box(0.12, FENCE, ZF - Z2, board, { at: [s * HX, 0, (ZF + Z2) / 2] });
      b.box(0.12, HIGH, Z2 - ZB, board, { at: [s * HX, 0, (Z2 + ZB) / 2] });
      balusters(s * HX, Z2, s * HX, ZF, FENCE);
      balusters(s * HX, ZB, s * HX, Z2, HIGH);
    });
    b.box(HX * 2, HIGH, 0.12, board, { at: [0, 0, ZB] });
    balusters(-HX, ZB, HX, ZB, HIGH);
    b.sym((s) => b.box(HX - 1.6, FENCE, 0.12, board, { at: [s * (HX + 1.6) / 2, 0, ZF] }));
    b.sym((s) => balusters(s * 1.8, ZF, s * HX, ZF, FENCE));
    // the beams along the post tops
    b.sym((s) => {
      b.box(0.22, 0.3, ZF - Z2 + 0.3, timber, { at: [s * HX, EAVE - 0.3, (ZF + Z2) / 2] });
      b.box(0.24, 0.34, Z2 - ZB + 0.3, timber, { at: [s * HX, EAVE2 - 0.34, (Z2 + ZB) / 2] });
    });
    b.box(HX * 2 + 0.3, 0.3, 0.22, timber, { at: [0, EAVE - 0.3, ZF] });
    b.box(HX * 2 + 0.3, 0.3, 0.22, timber, { at: [0, EAVE - 0.3, Z2] });
    for (const z of [ZB, Z2]) b.box(HX * 2 + 0.3, 0.34, 0.24, timber, { at: [0, EAVE2 - 0.34, z] });

    // ---- the roofs: a tall hip-and-gable over the stage end, a long low shed over the stands;
    // both lifted off in the cut-away
    if (cutaway) {
      for (const x of xs.slice(1, -1)) {
        b.box(0.24, 0.3, ZF - Z2, timber, { at: [x, EAVE - 0.3, (ZF + Z2) / 2] });
        b.box(0.26, 0.34, Z2 - ZB, timber, { at: [x, EAVE2 - 0.34, (Z2 + ZB) / 2] });
      }
    } else {
      b.curvedRoof(HX * 2, Z2 - ZB, 3.3, tile, {
        at: [0, EAVE2, (Z2 + ZB) / 2],
        form: 'xieshan',
        ridge: 'x',
        overhang: 1.3,
        sag: 0.3,
        upturn: 0.9,
        sweep: 0.6,
        ridgeEnds: 'owl',
        ridgeH: 0.5,
        ridgeColor: P.greyTileLight,
        wall: board,
      });
      b.curvedRoof(HX * 2, ZF - Z2, 2.6, tile, {
        at: [0, EAVE, (ZF + Z2) / 2],
        form: 'xuanshan',
        ridge: 'x',
        overhang: 1.1,
        verge: 0.7,
        sag: 0.3,
        upturn: 0.3,
        sweep: 0.6,
        ridgeEnds: 'none',
        ridgeColor: P.greyTileLight,
        wall: board,
        segs: 3,
      });
    }

    // ---- the dressing room behind the stage, and the partition with the two ghost doors
    b.box(SX * 2 + 3, EAVE - 0.3, 0.14, board, { at: [0, 0, SZB] });
    b.sym((s) => b.box(0.14, EAVE - 0.3, SZB - ZB, board, { at: [s * (SX + 1.5), 0, (SZB + ZB) / 2] }));
    b.box(SX * 2 + 3, 0.12, SZB - ZB, timber, { at: [0, EAVE - 0.42, (SZB + ZB) / 2] }); // its ceiling
    b.sym((s) => {
      b.loose(() => {
        b.box(1.3, 2.3, 0.06, s > 0 ? clothB : clothA, { at: [s * 2.7, SH, SZB + 0.1] }); // curtains
      });
      b.box(1.6, 0.18, 0.12, red, { at: [s * 2.7, SH + 2.3, SZB + 0.12] });
    });
    // a painted hanging between the doors
    b.loose(() => {
      b.box(2.6, 2.4, 0.05, tint(P.paperWindow, -0.05), { at: [0, SH + 0.4, SZB + 0.1] });
      b.box(1.8, 0.8, 0.04, tint(P.glazeGreen, 0.15), { at: [0, SH + 1.0, SZB + 0.14] });
      b.box(1.2, 0.5, 0.04, tint(P.qingLimestone, -0.05), { at: [0.2, SH + 1.8, SZB + 0.14] });
    });

    // ---- the stage: a boarded platform with railings on three sides and a cloth valance on two posts
    b.box(SX * 2, SH, SZF - SZB, tint(timber, -0.06), { at: [0, 0, (SZF + SZB) / 2] });
    b.box(SX * 2 + 0.2, 0.08, SZF - SZB + 0.2, board, { at: [0, SH, (SZF + SZB) / 2] });
    b.deck(SX * 2, SZF - SZB, SH + 0.08, { at: [0, 0, (SZF + SZB) / 2] });
    // the railing: corner posts, a top rail and a bottom rail, balusters between
    const rail = (x0: number, z0: number, x1: number, z1: number) => {
      b.beam([x0, SH + 0.75, z0], [x1, SH + 0.75, z1], 0.08, 0.08, red);
      b.beam([x0, SH + 0.2, z0], [x1, SH + 0.2, z1], 0.06, 0.06, red);
      const n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.6));
      for (let i = 1; i < n; i++) {
        const t = i / n;
        b.box(0.05, 0.55, 0.05, red, { at: [x0 + (x1 - x0) * t, SH + 0.2, z0 + (z1 - z0) * t], jitter: false });
      }
    };
    rail(-SX, SZF, -1.2, SZF);
    rail(1.2, SZF, SX, SZF);
    rail(-SX, SZF, -SX, SZB + 1.6);
    rail(SX, SZF, SX, SZB + 1.6);
    for (const x of [-SX, SX]) for (const z of [SZF]) b.box(0.14, 1.0, 0.14, red, { at: [x, SH, z] });
    // the stage posts and a valance between them
    b.loose(() => { b.box(SX * 2, 0.7, 0.06, clothA, { at: [0, EAVE + 0.2, Z2 + 0.15] }); });
    b.box(SX * 2, 0.24, 0.22, red, { at: [0, EAVE + 0.9, Z2] });
    // steps down from the dressing room side
    b.sym((s) => b.stairs(1.1, SH, 1.6, 4, timber, { at: [s * (SX + 0.75), 0, SZB + 1.5], rotY: s * Math.PI / 2 }));
    // the musicians' drum and bench at the back of the stage
    b.loose(() => {
      b.cyl(0.35, 0.5, red, { at: [-3.8, SH + 0.08, SZB + 1.0], segs: 8 });
      b.box(1.4, 0.45, 0.4, timber, { at: [-2.6, SH + 0.08, SZB + 0.9] });
    });

    // ---- the stands: tiers of benches along both sides and across the back, either side of the gate
    const tier = tint(timber, -0.1);
    for (let i = 0; i < 4; i++) {
      const h = 0.45 * (i + 1);
      const inset = 0.9 * (3 - i);
      b.sym((s) => {
        // along the sides, from the stage to the back
        const x = s * (HX - 0.55 - inset);
        b.box(0.9, h, 13.4, tier, { at: [x, 0, 3.6] });
        b.box(0.9, 0.06, 13.4, board, { at: [x, h, 3.6], jitter: false });
        // across the back
        const xs0 = 2.0;
        const xs1 = HX - 4.2;
        b.box(xs1 - xs0, h, 0.9, tier, { at: [s * (xs0 + xs1) / 2, 0, ZF - 0.55 - inset] });
        b.box(xs1 - xs0, 0.06, 0.9, board, { at: [s * (xs0 + xs1) / 2, h, ZF - 0.55 - inset], jitter: false });
      });
    }
    // a few stools on the floor in front of the stage
    b.loose(() => {
      for (const [x, z] of [[-3, 0.6], [-1.2, 1.4], [1.0, 0.9], [2.8, 1.8], [-2.2, 3.0], [0.4, 3.4], [2.4, 4.4], [-0.8, 5.2]] as const) {
        b.box(0.9, 0.45, 0.32, board, { at: [x, 0, z] });
      }
    });

    // ---- the gate: a small tiled roof over the opening, a playbill and lanterns
    b.sym((s) => b.cyl(0.15, 3.0, red, { at: [s * 1.8, 0, ZF + 0.2], segs: 6 }));
    b.box(4.0, 0.3, 0.3, red, { at: [0, 2.7, ZF + 0.2] });
    b.curvedRoof(3.8, 1.2, 0.8, tile, { at: [0, 3.0, ZF + 0.2], form: 'xuanshan', ridge: 'x', overhang: 0.45, verge: 0.3, sag: 0.3, upturn: 0.15, ridgeEnds: 'none', ridgeH: 0.2, ridgeW: 0.18, ridgeColor: P.greyTileLight, segs: 2, wall: red });
    plaque(b, [-3.6, 0.5, ZF + 0.08], '+z', 1.4, 1.9, tint(P.whitewash, -0.04), P.lacquerBlack, 3, true);
    plaque(b, [3.6, 0.5, ZF + 0.08], '+z', 1.4, 1.9, tint(P.whitewash, -0.04), P.lacquerBlack, 3, true);
    lantern(b, [-1.7, 2.2, ZF + 0.55], 0.2, 2.6);
    lantern(b, [1.7, 2.2, ZF + 0.55], 0.2, 0);
    lantern(b, [0, EAVE - 0.6, Z2 + 0.3], 0.2, 0);

    // ---- banners on poles in front, of two colours, and a pair of stalls selling food and medicines
    for (const [x, c] of [[-7.5, clothA], [-4.2, clothB], [4.2, clothA], [7.5, clothB]] as const) {
      banner(b, [x, 0, ZF + 2.4], 5.6, c, { rotY: x < 0 ? Math.PI : 0, w: 0.6, len: 2.6 });
    }
    b.loose(() => {
      b.sym((s) => {
        b.group({ at: [s * 12.6, 0, ZF + 4.0] }, () => {
          b.box(2.2, 0.85, 0.9, timber);
          for (const [x, z] of [[-1.1, -0.7], [1.1, -0.7], [-1.1, 0.9], [1.1, 0.9]] as const) b.box(0.08, 2.4, 0.08, P.bamboo, { at: [x, 0, z], jitter: false });
          b.shed(2.6, 2.0, 0.35, s > 0 ? tint(P.reed, -0.05) : tint(P.whitewash, -0.08), { at: [0, 2.4, 0.1], high: '-z' });
          b.cyl(0.25, 0.4, tint(P.terracotta, -0.1), { at: [-0.5, 0.85, 0], segs: 6 });
          b.cyl(0.22, 0.3, tint(P.bamboo, -0.15), { at: [0.5, 0.85, 0], segs: 6 });
        });
      });
    });
    plaque(b, [0, 2.38, ZF + 0.35], '+z', 1.8, 0.5, P.lacquerBlack, P.gold, 3);

    // ---- walking: the fence and the dressing room are solid; the gate, the floor and the stands are open
    b.collider(HX * 2, 0.3, { at: [0, 0, ZB] });
    b.sym((s) => b.collider(0.3, ZF - ZB, { at: [s * HX, 0, (ZF + ZB) / 2] }));
    b.sym((s) => b.collider(HX - 1.6, 0.3, { at: [s * (HX + 1.6) / 2, 0, ZF] }));
    b.collider(SX * 2 + 3, SZB - ZB, { at: [0, 0, (SZB + ZB) / 2] });
  },
};
