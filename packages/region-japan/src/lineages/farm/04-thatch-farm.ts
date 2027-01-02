import { P, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { FH, FIELDS, farmGround, farmer, farmhouse, fowl, hedge, jar, paddy, patch, persimmon, powerTiller, quad, roofY, sheafRack, soup, strawStack, vegetables, well, type FieldState, type P2 } from './shared';

/*
 * The farmhouse of Omi under its reed thatch. The house and the ground are built in shared.ts, because
 * the sheet-metal farm (06) is the same building altered; this file adds what belongs to its first
 * two and a half centuries.
 */

/** A darker or fresher piece let into a slope of the thatch, on the side `s` of the ridge (1 front, -1 back). */
function patchThatch(b: Builder, x0: number, x1: number, z0: number, z1: number, s: 1 | -1, color: number): void {
  const out: number[] = [];
  const lift = 0.1;
  const p = (x: number, z: number, l: number) => [x, roofY(z) + l, s * z];
  if (s > 0) quad(out, p(x0, z1, lift), p(x1, z1, lift), p(x1, z0, lift), p(x0, z0, lift));
  else quad(out, p(x1, z1, lift), p(x0, z1, lift), p(x0, z0, lift), p(x1, z0, lift));
  quad(out, p(x0, z1, -0.1), p(x1, z1, -0.1), p(x1, z1, lift), p(x0, z1, lift));
  soup(b, out, color, { at: [FH.x, 0, FH.z] });
}

export const thatchFarm: BuildingDef = {
  id: 'thatch-farm',
  name: 'Thatched farmhouse of Omi',
  style: 'Edo period farmhouse (minka)',
  date: 'c. 1750',
  summary:
    'The farmhouse that filled the plain of Omi for two centuries. One steep hip-and-gable roof, thatched with reed cut at the edge of the lake, covers people, ox and work under a single frame, and its weight is carried by posts that now stand on stones. ' +
    'You enter an earth-floored kitchen with the stove and the ox stall; beyond it a raised floor is divided into four rooms, the last with mats and the household altar, kept for the visit of the priest. ' +
    'The farmer paid his lord in rice and was not allowed tile or show. The thatch had to be renewed every twenty or thirty years, a slope at a time, and the whole village turned out to do it.',
  materials: ['lake reed thatch (yoshi)', 'pine beams and cedar posts on foundation stones', 'earth walls with cedar boarding', 'paper screens', 'tatami in the best rooms'],
  modelledOn:
    'A typical house of the plain, with its door in the long side and four rooms in a square. North-east of the lake the same roof more often has its door in the gable end, as in the Miyaji house, now in the open-air park at Azuchi. The Nakamura house at Yagihama, Nagahama, of the mid eighteenth century, is one of the largest of that kind, 22.8 by 7.7 metres.',
  revisions: [
    {
      year: 1948,
      note:
        'The land reform that followed the war, carried out from 1946 to 1950, made this tenant the owner of his fields. Reed and labour are short, so the thatch is patched, not renewed. Rice is threshed with a treadle-driven drum, and electric light comes in on a pole.',
    },
    {
      year: 1959,
      note:
        'The ox has been sold. A walk-behind power tiller, a machine that swept through Japanese farming in the late 1950s and early 1960s, stands in the yard, and the tool shed has a roof of corrugated iron.',
    },
  ],
  lookFor: [
    { label: 'Hip-and-gable thatch (irimoya)', note: 'Hipped slopes below and a small gable at each end above, where smoke from the hearth and stove finds its way out. The smoke also kept insects out of the reed.', at: [FH.x + 7.4, 7.2, FH.z + 0.4] },
    { label: 'Bundled ridge', note: 'The ridge is the weak point of a thatched roof: a roll of bark and reed held down with bamboo poles, tied through and renewed more often than the rest.', at: [FH.x - 1.5, 8.8, FH.z] },
    { label: 'Black beams and leaning poles (sasu)', note: 'Pairs of poles lean together from the wall beams and carry the thatch, so there are no posts in the loft; below them run crooked pine beams, black with smoke.', at: [FH.x - 4.2, 4.6, FH.z + 1.6] },
    { label: 'Great door (odo) and earth floor (doma)', note: 'The working half of the house: kitchen, threshing floor on wet days, and the stall of the ox, which shared the roof.', at: [FH.x - 3.2, 1.4, FH.z + 4.7] },
    { label: 'Mat rooms and veranda', note: 'The rooms on the right open through paper screens to a narrow veranda. The parlour at the end was for guests, funerals and the priest.', at: [FH.x + 5.5, 1.5, FH.z + 5.2] },
  ],
  build(b) {
    const late = b.since(1948);
    const motor = b.since(1959);
    farmGround(b);
    farmhouse(b, { skin: 'thatch', open: b.cutaway, ox: !motor });
    b.group({ at: [14.4, 0, -11.6] }, () => b.thatchRoof(3.7, 3.1, 1.7, P.kayaThatchOld, { at: [0, 3.0, 0], form: 'kirizuma', overhang: 0.6, verge: 0.55, thick: 0.4, wall: tint(P.tsuchikabe, 0.02), ridge: 'bamboo', jitter: false }));

    // ---- the paddies in ear, some cut, and the sheaves on their rack
    const field = (i: number, s: FieldState) => {
      const [x0, x1] = FIELDS.xs;
      paddy(b, [[x0, FIELDS.zs[i]], [x1, FIELDS.zs[i]], [x1, FIELDS.zs[i + 1]], [x0, FIELDS.zs[i + 1]]] as [P2, P2, P2, P2], s, { inset: 0.3 });
    };
    field(0, 'stubble');
    field(1, 'ripe');
    sheafRack(b, [12.3, 0, 1.4], 0, 7.0, { tiers: 3 });

    // ---- the yard: grain drying on straw mats, the persimmon, the well by the kitchen
    b.loose(() => {
      for (const [x, z] of [[-3.4, 4.2], [-0.9, 4.2], [1.6, 4.2], [-3.4, 6.6], [-0.9, 6.6]]) {
        patch(b, 2.1, 1.9, tint(P.rushMat, -0.05), [x, z], 0.06);
        patch(b, 1.8, 1.6, mix(P.paddyStubble, P.crop, 0.5), [x, z], 0.1);
      }
    });
    farmer(b, [-2.2, 0, 5.5], 1.3);
    b.loose(() => { b.beam([-2.0, 0.9, 5.6], [-0.9, 0.12, 6.2], 0.04, 0.04, P.bamboo, { jitter: false }); });
    persimmon(b, 5.8, [5.7, 0, 8.0], { leaf: true, seed: 5 });
    well(b, [-14.0, 0, -5.6], { roof: P.sugiBoard, stone: true });
    jar(b, [-13.6, 0, -2.6], 0.32, 0x8a5a40);
    vegetables(b, -5.6, 6.8, 10.6, 15.0);
    hedge(b, [-5.8, 15.6], [7.4, 15.6], 0.75, 0.45, tint(P.hedge, -0.02));
    hedge(b, [-16.4, 15.6], [-10.4, 15.6], 1.2, 0.6, tint(P.hedge, -0.02));
    hedge(b, [-16.6, -11.6], [-16.6, 0.4], 1.6, 0.6, tint(P.hedge, -0.03));
    strawStack(b, [10.4, 0, -6.6]);
    strawStack(b, [12.8, 0, -7.0], 0.85, 2.2);
    fowl(b, [-7.4, 0, 4.0], 0.7);
    fowl(b, [-6.6, 0, 5.2], 2.4, 0xe6e0d2);
    fowl(b, [-9.6, 0, 6.4], -1.0, 0x4a3a30);

    // ---- the privy by the gate, where its contents were saved for the fields
    b.group({ at: [-15.0, 0, 13.4] }, () => {
      b.box(1.5, 1.9, 1.7, tint(P.sugiBoard, 0.02));
      b.panel(0.7, 1.55, tint(P.sugiBoard, -0.1), { at: [0.75, 0.1, 0], facing: '+x', depth: 0.05 });
      b.shed(2.1, 2.3, 0.5, tint(P.sugiBoard, -0.05), { at: [0, 1.9, 0], high: '+x' });
    });

    // ---- the tool shed, open to the yard
    const TX = -14.2;
    const TZ = 6.2;
    b.group({ at: [TX, 0, TZ] }, () => {
      const wood = tint(P.sugiBoard, -0.08);
      for (const z of [-3.2, -1.05, 1.05, 3.2]) for (const x of [-1.9, 1.9]) b.box(0.16, 2.3, 0.16, wood, { at: [x, 0, z], jitter: false });
      b.box(0.1, 2.2, 6.4, tint(P.sugiBoard, 0.03), { at: [-1.9, 0, 0] });
      b.sym((s) => b.box(3.8, 2.2, 0.1, tint(P.sugiBoard, 0.03), { at: [0, 0, s * 3.2] }));
      b.box(0.1, 2.2, 2.1, tint(P.sugiBoard, 0.0), { at: [1.9, 0, 2.1] });
      // tools and straw inside
      b.loose(() => { b.box(1.2, 1.1, 2.0, tint(P.paddyStubble, -0.05), { at: [-1.1, 0, 1.9] }); });
      b.loose(() => { for (const z of [-2.4, -2.0, -1.6]) b.beam([-1.0, 0, z], [-1.7, 1.7, z], 0.05, 0.05, P.oak, { jitter: false }); });
      b.group({ rotY: Math.PI / 2 }, () => {
        if (motor) {
          b.gable(6.4, 3.8, 1.0, P.totanRust, { at: [0, 2.3, 0], overhang: 0.45, thick: 0.05, wall: tint(P.sugiBoard, -0.03), jitter: false });
        } else {
          b.thatchRoof(6.4, 3.8, 2.3, P.kayaThatchOld, { at: [0, 2.3, 0], form: 'kirizuma', overhang: 0.6, verge: 0.5, thick: 0.42, wall: tint(P.sugiBoard, -0.03), jitter: false });
        }
      });
    });
    b.collider(3.8, 6.4, { at: [TX, 0, TZ] });

    // ---- after the war
    if (late) {
      const fresh = mix(P.kayaThatchOld, P.kayaThatch, 0.6);
      const older = mix(P.kayaThatchOld, P.kayaThatch, 0.35);
      if (!b.cutaway) {
        patchThatch(b, -5.4, -2.6, 2.6, 4.4, 1, fresh);
        patchThatch(b, 2.4, 4.3, 1.4, 3.2, 1, older);
      }
      patchThatch(b, -3.8, -0.6, 2.2, 4.2, -1, fresh);
      patchThatch(b, 2.0, 5.0, 3.0, 4.6, -1, older);
      // the pole with its wire to the house, and a shaded bulb over the door
      b.cyl(0.13, 7.4, P.oakDark, { at: [-9.6, 0, 14.6], rTop: 0.09, segs: 6, jitter: false });
      b.box(1.1, 0.09, 0.09, P.oakDark, { at: [-9.6, 6.9, 14.6], jitter: false });
      b.beam([-9.6, 7.0, 14.6], [-7.4, 2.75, FH.z + 5.0], 0.03, 0.03, P.black, { jitter: false });
      b.cone(0.17, 0.12, P.cladGrey, { at: [-6.55, 2.12, FH.z + 4.75], segs: 7, jitter: false });
      b.sphere(0.07, P.windowLit, { at: [-6.55, 2.1, FH.z + 4.75], segs: 5, jitter: false });
      b.light([-6.55, 0, FH.z + 5.2], 3.2, 0xffd090);
      // the treadle thresher: a drum of wire loops in a wooden frame
      b.group({ at: [-8.6, 0, 8.6], rotY: 0.5 }, () => {
        b.sym((s) => b.box(0.08, 0.95, 0.75, P.sugiBoard, { at: [s * 0.45, 0, 0], jitter: false }));
        b.log(0.24, 0.8, P.iron, { at: [0, 0.55, 0], segs: 8, jitter: false });
        b.box(1.0, 0.06, 0.2, P.sugiBoard, { at: [0, 0.12, 0.55], jitter: false });
      });
    }
    if (motor) powerTiller(b, [-10.6, 0, 6.2], 1.9);
  },
};
