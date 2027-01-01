import { P, tint, type BuildingDef } from '@ah/kit';
import { CLOTH, fireBasket, sitter, stander } from './shared';

/*
 * The feast-day platform before a village shrine in the fourteenth century: a square of boards on posts
 * under a reed roof, open on every side; a hut to dress in; a stand for the people who mattered.
 */

const S = 2.5; // half the platform
const PZ = -2.0; // its centre
const FL = 0.8; // its floor
const TOP = 3.5; // the beams on the posts

export const dancePlatform: BuildingDef = {
  id: 'dance-platform',
  name: 'Dance platform',
  style: 'Medieval shrine precinct',
  date: 'c. 1350',
  summary:
    'A square of boards on posts under a reed roof, standing in the open before a village shrine. On feast days it carried field music (dengaku) and sarugaku, a mixture of mime, song, dance and jokes, performed for the gods first and for the people sitting on the ground second. ' +
    'Omi had sarugaku troupes of its own, tied to the Hiyoshi and Taga shrines, and in the fourteenth century they were the rivals of the troupes of Yamato, from whose playing the Noh drama grew: Zeami praised the Omi actor Inuo and learned from him. ' +
    'No such platform survives. This one is put together from picture scrolls and from later shrine stages.',
  materials: ['cedar posts and boards', 'lake reed thatch', 'straw rope', 'rush mats', 'brushwood'],
  lookFor: [
    { label: 'Open platform', note: 'Four posts, a board floor at waist height and no walls, so the play can be seen from all round and by the god in the hall opposite.', at: [2.5, 0.8, 0.5] },
    { label: 'Reed thatch', note: 'A hipped roof of reed from the lake shore, the roof of ordinary buildings; many platforms were put up for one feast and had no roof at all.', at: [1.2, 5.2, -0.4] },
    { label: 'Sacred rope (shimenawa)', note: 'A straw rope with folded paper streamers marks the space inside it as belonging to the gods.', at: [0, 2.75, 0.55] },
    { label: 'Dressing hut (gakuya)', note: 'Performers put on masks and robes in a hut behind and came out along a plank, the forerunner of the bridgeway of the Noh stage.', at: [-4.6, 2.2, -9.4] },
    { label: 'Raised stand (sajiki)', note: 'Priests and headmen watched from a boarded stand under a roof of planks and stones; everyone else sat on the earth.', at: [9.0, 2.6, 0.2] },
  ],
  build(b) {
    const timber = b.pick([P.hinokiAged, tint(P.hinokiAged, -0.05), P.sugiBoard]);
    const thatch = b.pick([P.kayaThatch, P.kayaThatchOld]);

    // the ground beaten bare round the platform
    b.cyl(10.4, 0.05, tint(P.earth, 0.05), { at: [0.4, 0, 1.6], segs: 18, jitter: false });

    // ---- the platform
    b.group({ at: [0, 0, PZ] }, () => {
      b.raisedFloor(S * 2, S * 2, FL, timber, { xs: [-S + 0.1, S - 0.1], zs: [-S + 0.1, S - 0.1], r: 0.13, postsTo: TOP, postColor: timber });
      for (const p of [-0.8, 0.8]) {
        for (const e of [-S + 0.12, S - 0.12]) {
          b.cyl(0.09, FL - 0.1, timber, { at: [p, 0, e], segs: 5 });
          b.cyl(0.09, FL - 0.1, timber, { at: [e, 0, p], segs: 5 });
        }
      }
      for (const e of [-S + 0.1, S - 0.1]) {
        b.box(S * 2 + 0.4, 0.2, 0.18, timber, { at: [0, TOP - 0.1, e] });
        b.box(0.18, 0.2, S * 2 + 0.4, timber, { at: [e, TOP - 0.12, 0] });
      }
      b.thatchRoof(S * 2, S * 2, 2.7, thatch, { at: [0, TOP + 0.05, 0], thick: 0.45, overhang: 0.85, ridgeLen: 1.6, round: 0.8 });
      // the rope and its paper streamers, sagging a little between the posts
      const y = 2.75;
      const rope = P.reed;
      const run = (p: (t: number) => [number, number]) => {
        for (let i = 0; i < 3; i++) {
          const f = (t: number) => y - 0.16 * Math.sin(Math.PI * t);
          const [x0, z0] = p(i / 3);
          const [x1, z1] = p((i + 1) / 3);
          b.beam([x0, f(i / 3), z0], [x1, f((i + 1) / 3), z1], 0.08, 0.08, rope);
          const [xm, zm] = p((i + 0.5) / 3);
          b.box(0.13, 0.34, 0.13, P.white, { at: [xm, y - 0.52, zm], rotY: Math.PI / 4, jitter: false });
        }
      };
      const e = S - 0.1;
      run((t) => [-e + 2 * e * t, e]);
      run((t) => [e, -e + 2 * e * t]);
      run((t) => [-e, -e + 2 * e * t]);
      // steps at the front corner
      b.stairs(1.1, FL - 0.1, 0.8, 3, timber, { at: [-1.5, 0, S + 0.4] });
      // the musicians' mat at the back, three players and a big drum on its stand
      b.loose(() => {
        b.box(3.6, 0.04, 1.2, P.tatami, { at: [0, FL, -1.6], jitter: false });
        for (const [x, c] of [[-1.2, P.shikkuiAged], [-0.3, P.norenIndigo], [0.6, P.shikkuiAged]] as const) sitter(b, [x, FL + 0.04, -1.6], c);
        b.log(0.3, 0.5, P.bengara, { at: [1.5, FL + 0.25, -1.6], axis: 'z', segs: 8 });
        b.box(0.5, 0.26, 0.4, timber, { at: [1.5, FL, -1.6] });
      });
      // the dancer: a wide robe, a white mask, a tall black hat, a fan
      b.loose(() => {
        b.group({ at: [0.3, FL, 0.5] }, () => {
          b.cone(0.55, 1.3, P.shuNuri, { segs: 6 });
          b.box(1.5, 0.42, 0.14, tint(P.gold, 0.02), { at: [0, 0.8, 0] });
          b.blob(0.15, P.whiteRender, { at: [0, 1.4, 0.02], detail: 0, jitter: false });
          b.cyl(0.12, 0.32, P.black, { at: [0, 1.5, -0.02], rTop: 0.08, segs: 5, jitter: false });
          b.cyl(0.26, 0.02, P.white, { at: [0.86, 0.95, 0.02], rot: [Math.PI / 2, 0, 0], segs: 6, jitter: false });
        });
      });
    });

    // ---- the dressing hut and the plank to the platform
    b.group({ at: [-4.6, 0, -10.6] }, () => {
      b.box(4.6, 2.0, 3.0, P.sugiBoard);
      for (const x of [-2.3, -0.8, 0.8, 2.3]) b.box(0.16, 2.0, 0.16, timber, { at: [x, 0, 1.5] });
      b.box(1.4, 1.75, 0.05, P.black, { at: [0, 0.05, 1.51], jitter: false });
      b.loose(() => b.noren(1.45, 1.5, P.norenIndigo, { at: [0, 0.35, 1.6], facing: '+z', crest: 'ring', panels: 3 }));
      b.thatchRoof(4.6, 3.0, 1.9, thatch, { at: [0, 2.0, 0], form: 'kirizuma', thick: 0.35, overhang: 0.6, verge: 0.5, wall: P.sugiBoard, ridge: 'boards' });
    });
    b.beam([-4.2, 0.36, -8.6], [-1.9, FL - 0.1, -4.6], 1.0, 0.08, timber);
    b.box(1.2, 0.34, 0.3, timber, { at: [-4.1, 0, -8.5] });
    b.box(0.9, 0.5, 0.2, timber, { at: [-3.0, 0, -6.5], rotY: 0.5 });

    // ---- the stand for priests and headmen, on the right, open to the platform
    b.group({ at: [9.4, 0, 0.2], rotY: -Math.PI / 2 }, () => {
      b.raisedFloor(7.2, 2.2, 0.9, timber, { r: 0.09, xs: [-3.5, -1.2, 1.2, 3.5], zs: [-1.0, 1.0], postsTo: 2.65 });
      b.box(7.2, 1.55, 0.06, P.sugiBoard, { at: [0, 0.95, -1.0] });
      b.box(7.2, 0.28, 0.06, P.sugiBoard, { at: [0, 0.95, 1.06] });
      b.group({ at: [0, 2.62, 0], rot: [-0.14, 0, 0] }, () => {
        b.box(8.0, 0.08, 3.0, tint(P.kokera, -0.02));
        for (const z of [-0.9, 0.2, 1.2]) b.box(8.0, 0.06, 0.09, P.bamboo, { at: [0, 0.08, z] });
        for (let i = 0; i < 7; i++) b.blob(0.13, P.ishigaki, { at: [-3.4 + i * 1.13, 0.16, i % 2 ? -0.7 : 1.0], detail: 0 });
      });
      for (const [x, c] of [[-2.4, P.shikkuiAged], [-1.3, P.shikkuiAged], [0.2, P.norenBrown], [1.4, P.norenIndigo], [2.6, P.norenBrown]] as const) sitter(b, [x, 0.9, 0.1], c);
    });

    // ---- the people on the ground, in rough arcs before the platform
    for (let r = 0; r < 3; r++) {
      const n = 5 + r * 2;
      for (let i = 0; i < n; i++) {
        const a = -0.75 + (1.5 * i) / (n - 1) + b.range(-0.05, 0.05);
        const d = 5.4 + r * 1.55 + b.range(-0.2, 0.2);
        if (b.chance(0.12)) continue;
        const x = Math.sin(a) * d;
        if (Math.abs(x) < 0.5 && r === 2) continue;
        sitter(b, [x, 0.04, PZ + Math.cos(a) * d], b.pick(CLOTH), b.chance(0.2) ? 0.75 : 1);
      }
    }
    for (const x of [-5.4, 5.0]) stander(b, [x, 0, 9.3], b.pick(CLOTH));
    b.loose(() => { b.box(2.0, 0.03, 1.2, P.tatami, { at: [-7.6, 0.05, 1.2], rotY: 0.2 }); });
    sitter(b, [-7.9, 0.06, 1.2], P.norenBrown);

    // ---- fire baskets for a play that runs on after dark
    fireBasket(b, [-3.7, 0, 1.4]);
    fireBasket(b, [3.9, 0, 1.2]);

    // ---- the grove: old cedars behind and at the sides, and a brushwood fence at the back
    for (const [x, z, h] of [[-12.0, -11.6, 12], [2.6, -12.2, 12.5], [8.8, -11.4, 10.5], [12.6, -7.2, 9], [-12.4, -3.6, 10.5]] as const) b.tree(h, { kind: 'conifer', at: [x, 0, z], color: tint(P.leafDark, -0.04) });
    b.tree(4.6, { at: [-12.0, 0, 7.6], color: P.leaf });
    b.box(26, 1.1, 0.16, tint(P.wattle, -0.1), { at: [0, 0, -14.2] });
    for (let i = 0; i <= 8; i++) b.cyl(0.06, 1.35, P.bark, { at: [-13 + i * 3.25, 0, -14.1], segs: 4 });

    b.collider(S * 2, S * 2, { at: [0, 0, PZ] });
    b.collider(4.6, 3.0, { at: [-4.6, 0, -10.6] });
    b.collider(2.2, 7.2, { at: [9.4, 0, 0.2] });
  },
};
