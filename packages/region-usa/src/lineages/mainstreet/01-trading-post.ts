import { P, tint, type BuildingDef, type Builder, type Vec3 } from '@ah/kit';
import { barrel, hitchingPost, horse } from './shared';

const HIDE = 0xc9a274;

/** A deerskin laced into a square frame of poles. Frame faces local +Z. */
function hideFrame(b: Builder, at: Vec3, rotY: number, s = 1): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const pole = P.oakSilver;
      for (const x of [-0.85, 0.85]) b.box(0.08, 2.1 * s, 0.08, pole, { at: [x * s, 0, 0] });
      for (const y of [0.35, 1.95]) b.box(1.9 * s, 0.07, 0.07, pole, { at: [0, y * s, 0] });
      // the hide: a rough outline of a deerskin, legs to the corners
      const k = s;
      b.extrude(
        [
          [-0.2 * k, 0.45 * k], [-0.62 * k, 0.5 * k], [-0.5 * k, 0.75 * k], [-0.55 * k, 1.2 * k], [-0.72 * k, 1.8 * k],
          [-0.25 * k, 1.6 * k], [0, 1.85 * k], [0.25 * k, 1.6 * k], [0.72 * k, 1.8 * k], [0.55 * k, 1.2 * k],
          [0.5 * k, 0.75 * k], [0.62 * k, 0.5 * k], [0.2 * k, 0.45 * k], [0, 0.6 * k],
        ],
        0.03,
        HIDE,
        { at: [0, 0, 0.02] },
      );
      // lacing to the frame
      for (const [x0, y0, x1, y1] of [
        [-0.62, 0.5, -0.85, 0.35], [0.62, 0.5, 0.85, 0.35], [-0.72, 1.8, -0.85, 1.95], [0.72, 1.8, 0.85, 1.95], [0, 1.85, 0, 1.95], [-0.55, 1.2, -0.85, 1.2], [0.55, 1.2, 0.85, 1.2],
      ]) b.beam([x0 * k, y0 * k, 0.02], [x1 * k, y1 * k, 0.02], 0.015, 0.015, P.oakDark);
    });
  });
}

/** A pressed pack of skins bound with cord. */
function pack(b: Builder, at: Vec3, rotY = 0, color = tint(HIDE, -0.12)): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(0.8, 0.42, 0.55, color);
      for (const x of [-0.22, 0.22]) b.box(0.05, 0.44, 0.57, P.oakDark, { at: [x, -0.01, 0], jitter: false });
    });
  });
}

export const tradingPost: BuildingDef = {
  id: 'trading-post',
  name: 'Fur trader’s post',
  style: 'Frontier log building',
  date: 'c. 1705',
  summary:
    'Before there was a town there was trade. In the early 1700s traders licensed by the province came up the Delaware and its rivers with woollen cloth, brass kettles, knives, guns, powder and rum, and took deerskins and furs from the Lenape in return. ' +
    'Traders are recorded in this valley from the early eighteenth century; this post is a typical one, not a known one. ' +
    'It is a storehouse of squared logs notched at the corners, the way Swedish and Finnish settlers had built on the lower Delaware, with a heavy door that could be barred and a shuttered opening to trade through. ' +
    'It stands here because the Lenape hamlet by the ford is here, and the traders were the first of the newcomers who would soon take the land itself.',
  materials: ['hewn oak and chestnut logs', 'clay chinking', 'riven boards', 'deerskins'],
  lookFor: [
    { label: 'Hewn logs and chinking', note: 'Logs squared with an axe, notched together at the corners, the gaps packed with clay and stones.', at: [-7.25, 1.6, -1.0] },
    { label: 'Shuttered counter', note: 'Trade passed through a window whose shutters open up as a hood and down as a shelf, so the door could stay barred.', at: [-1.6, 1.5, 1.7] },
    { label: 'Deerskins on frames', note: 'Hides laced into pole frames to dry. Deerskins were what the Lenape brought to trade above all.', at: [4.6, 1.8, -1.9] },
    { label: 'Packs and kegs', note: 'Bales of skins pressed for the journey to Philadelphia, and kegs of powder and rum that had come the other way.', at: [-5.2, 0.7, 1.9] },
    { label: 'Pack horses', note: 'Goods came and went on pack horses along the Lenape footpaths. There was no road for a wagon yet.', at: [9.4, 2.0, 6.6] },
  ],
  influences: ['log-building', 'lenape-paths'],
  build(b) {
    // the trodden yard
    b.box(22, 0.03, 17, tint(P.earth, 0.04), { at: [0, 0, 0.5], jitter: false });

    // ---- the storehouse: squared logs with chinking, riven-board roof held by weight poles
    const X = -3.2;
    const Z = -1.5;
    const W = 8.0;
    const D = 5.8;
    const H = 2.7;
    b.group({ at: [X, 0, Z] }, () => {
      b.box(W + 0.3, 0.3, D + 0.3, P.fieldstone); // stones under the sill logs
      b.box(W - 0.2, H, D - 0.2, P.chinking, { at: [0, 0.3, 0] });
      const n = 10;
      const ch = H / n;
      for (let i = 0; i < n; i++) {
        const y = 0.3 + i * ch;
        const lh = ch - 0.06;
        const odd = i % 2;
        // front and back logs, side logs; the ends run past the corners where they are notched
        for (const s of [-1, 1]) {
          b.box(W + (odd ? 0.5 : 0.25), lh, 0.26, tint(P.hewnLog, (i % 3) * 0.015 - 0.015), { at: [0, y + 0.03, s * (D / 2 - 0.13)] });
          b.box(0.26, lh, D + (odd ? 0.25 : 0.5), tint(P.hewnLog, ((i + 1) % 3) * 0.015 - 0.015), { at: [s * (W / 2 - 0.13), y + 0.03, 0] });
        }
      }
      const yt = 0.3 + H;
      // gable ends of upright boards
      for (const s of [-1, 1]) {
        b.extrude([[-D / 2, 0], [D / 2, 0], [0, 2.0]], 0.12, P.oakSilver, { at: [s * (W / 2 - 0.1), yt, 0], rotY: Math.PI / 2 });
      }
      // the roof: long riven boards in two courses, poles laid on them to hold them down
      b.gable(W + 0.9, D + 0.2, 2.0, tint(P.oakSilver, -0.06), { at: [0, yt, 0], overhang: 0.45, thick: 0.1 });
      const half = D / 2 + 0.1 + 0.45;
      for (const s of [-1, 1]) {
        for (const t of [0.3, 0.68]) {
          const zz = s * half * (1 - t);
          const yy = yt - 0.4 + (2.0 + 0.4) * t + 0.12;
          b.log(0.08, W + 1.4, P.oakSilver, { at: [0, yy, zz], segs: 5 });
        }
        b.box(W + 0.9, 0.04, 0.02, tint(P.oakSilver, -0.15), { at: [0, yt + 0.8, s * (half * 0.52)], jitter: false });
      }

      // ---- the front: heavy door with iron straps, the shuttered trading window
      const zf = D / 2;
      b.panel(1.25, 2.15, P.oakDark, { at: [-1.7, 0.3, zf], depth: 0.1 }); // door frame
      b.panel(1.0, 2.0, tint(P.oak, -0.05), { at: [-1.7, 0.3, zf + 0.04], depth: 0.1 });
      for (const y of [0.7, 1.9]) b.panel(0.9, 0.08, P.iron, { at: [-1.75, 0.3 + y, zf + 0.08], depth: 0.08 });
      b.box(1.6, 0.12, 0.12, P.oakDark, { at: [-1.7, 0.3 + 1.0, zf + 0.22] }); // the bar, leant ready
      // trading window
      const wx = 1.6;
      const wy = 1.15;
      b.panel(1.5, 0.9, P.windowDark, { at: [wx, wy, zf], depth: 0.08 });
      b.panel(1.7, 0.1, P.oakDark, { at: [wx, wy + 0.9, zf], depth: 0.12 });
      // the lower shutter let down as a shelf on two brackets, the upper one propped up as a hood
      b.box(1.6, 0.07, 0.62, P.oak, { at: [wx, wy - 0.07, zf + 0.33] });
      for (const s of [-1, 1]) b.beam([wx + s * 0.65, wy - 0.6, zf + 0.06], [wx + s * 0.65, wy - 0.07, zf + 0.58], 0.05, 0.05, P.oakDark);
      b.box(1.6, 0.06, 0.7, P.oak, { at: [wx, wy + 1.15, zf + 0.3], rot: [-0.55, 0, 0] });
      for (const s of [-1, 1]) b.beam([wx + s * 0.7, wy + 0.1, zf + 0.06], [wx + s * 0.7, wy + 1.0, zf + 0.6], 0.04, 0.04, P.oakDark);
      // goods on the shelf: a bolt of blue stroud, a bolt of red, a brass kettle
      b.loose(() => {
        b.box(0.36, 0.14, 0.3, P.doorBlue, { at: [wx - 0.5, wy, zf + 0.33] });
        b.box(0.36, 0.12, 0.3, P.doorRed, { at: [wx - 0.1, wy, zf + 0.33] });
        b.lathe([[0.01, 0], [0.14, 0], [0.18, 0.1], [0.15, 0.2], [0.12, 0.22]], tint(P.gold, -0.12), { at: [wx + 0.45, wy, zf + 0.33], segs: 8 });
      });
      // a single small window at the back, shuttered
      b.panel(0.7, 0.6, P.oakDark, { at: [1.5, 1.4, -zf], facing: '-z', depth: 0.1 });
    });
    b.collider(W + 0.6, D + 0.6, { at: [X, 0, Z] });

    // ---- packs and kegs by the door, a scale beam hung from a post
    for (const [x, y, z, r] of [[-5.5, 0, 1.9, 0.1], [-4.6, 0, 2.0, -0.1], [-5.1, 0.42, 1.95, 0.05], [-7.3, 0, 0.6, 1.4]] as [number, number, number, number][]) pack(b, [x, y, z], r);
    for (const [x, z] of [[-0.2, 2.0], [0.5, 2.3], [-0.6, 2.5]] as [number, number][]) barrel(b, [x, 0, z], 0.7);
    barrel(b, [1.2, 0, 2.6], 0.7, true);
    b.box(0.14, 2.4, 0.14, P.oakSilver, { at: [3.0, 0, 2.2] });
    b.box(1.2, 0.08, 0.08, P.oakDark, { at: [3.35, 2.25, 2.2] });
    b.loose(() => {
      b.beam([2.85, 2.25, 2.2], [2.85, 1.6, 2.2], 0.015, 0.015, P.oakDark);
      b.beam([3.85, 2.25, 2.2], [3.85, 1.6, 2.2], 0.015, 0.015, P.oakDark);
      b.box(0.4, 0.06, 0.4, P.oakDark, { at: [2.85, 1.55, 2.2] });
      b.box(0.4, 0.06, 0.4, P.oakDark, { at: [3.85, 1.55, 2.2] });
    });
    b.collider(0.3, 0.3, { at: [3.0, 0, 2.2] });

    // ---- the drying ground: hides on frames, a rack of skins over a pole
    hideFrame(b, [4.6, 0, -1.9], 0.2);
    hideFrame(b, [7.0, 0, -2.6], -0.25, 0.9);
    hideFrame(b, [5.6, 0, -4.6], 0.1, 0.95);
    b.collider(4.2, 3.4, { at: [5.8, 0, -3.0] });
    b.loose(() => {
      for (const x of [8.4, 11.0]) b.box(0.1, 1.6, 0.1, P.oakSilver, { at: [x, 0, -0.2] });
      b.log(0.06, 2.9, P.oakSilver, { at: [9.7, 1.55, -0.2], segs: 5 });
      for (let i = 0; i < 4; i++) {
        b.box(0.5, 0.9, 0.03, tint(HIDE, -0.04 * i), { at: [8.8 + i * 0.6, 0.8, -0.15], rotY: 0.1 * (i - 1.5) });
      }
    });

    // ---- a fire with a kettle on a tripod, a woodpile against the end wall
    b.loose(() => {
      b.cyl(0.6, 0.08, P.fieldstone, { at: [2.4, 0, 6.0], segs: 7 });
      b.cone(0.35, 0.3, P.soil, { at: [2.4, 0.04, 6.0], segs: 6 });
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2;
        b.beam([2.4 + Math.sin(a) * 0.8, 0, 6.0 + Math.cos(a) * 0.8], [2.4, 1.6, 6.0], 0.05, 0.05, P.oakDark);
      }
      b.lathe([[0.01, 0], [0.2, 0], [0.24, 0.16], [0.18, 0.3]], P.iron, { at: [2.4, 0.55, 6.0], segs: 7 });
      for (let i = 0; i < 4; i++) b.log(0.12, 1.6, P.oakDark, { at: [X - W / 2 - 0.5, i * 0.2, Z + 1.4 - (i % 2) * 0.15], axis: 'z', segs: 5 });
    });

    // ---- pack horses tied at a rail, ready to go down to the settlements
    hitchingPost(b, [9.6, 0, 5.4], 4.0);
    horse(b, [9.0, 0, 6.0], Math.PI - 0.08, P.oak, tint(HIDE, -0.12));
    horse(b, [10.4, 0, 6.9], Math.PI + 0.12, tint(P.oakDark, 0.1), tint(HIDE, -0.18));
    b.collider(4.2, 1.6, { at: [9.6, 0, 6.2] });

    // ---- stumps of the cleared trees, the woods behind
    for (const [x, z] of [[-9.6, 5.8], [6.5, 3.6], [-1.0, 7.4], [10.2, -6.0]] as [number, number][]) b.cyl(0.28, 0.4, P.bark, { at: [x, 0, z], segs: 6, rTop: 0.24 });
    for (const [x, z, h] of [[-11.4, -8.6, 7.5], [11.6, -8.8, 7], [-11.8, 3.6, 6]] as [number, number, number][]) {
      b.tree(h, { at: [x, 0, z], kind: 'round', color: b.pick([P.leaf, P.leafDark]) });
    }
  },
};
