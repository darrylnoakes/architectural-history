import { P, lamp, mix, spread, utilityPole, type Builder, type BuildingDef } from '@ah/kit';
import { NJ, bell, ground, ladder } from './shared';

const WAR = 1942;
/** The street with its footways passes along Z through the middle: everything keeps clear of it. */
const CLEAR = 5.4;

/** The lookout: four legs drawing together, a platform with a roof, the bell and the siren. In steel, or in wartime of poles. */
function tower(b: Builder, wartime: boolean) {
  const top = wartime ? 12.4 : 13.6;
  const foot = 1.75;
  const head = wartime ? 0.95 : 0.75;
  const col = wartime ? P.sugiBoard : P.steel;
  const t = wartime ? 0.2 : 0.13;
  const half = (y: number) => foot + ((head - foot) * y) / top;
  b.group({ at: [-8.6, 0, 9.2] }, () => {
    b.box(4.3, 0.25, 4.3, P.concrete, { ...NJ });
    const lv = wartime ? [0.25, 3.3, 6.3, 9.3, top] : [0.25, 2.9, 5.4, 7.7, 9.8, 11.8, top];
    b.sym((sx) => b.sym((sz) => b.beam([sx * foot, 0.1, sz * foot], [sx * head, top + 0.1, sz * head], t, t, col, NJ)));
    lv.forEach((y, i) => {
      const a = half(y);
      if (i) b.sym((s) => {
        b.box(a * 2, t * 0.8, t * 0.6, col, { at: [0, y - 0.06, s * a], ...NJ });
        b.box(t * 0.6, t * 0.8, a * 2, col, { at: [s * a, y - 0.06, 0], ...NJ });
      });
      if (i + 1 < lv.length) {
        const y2 = lv[i + 1];
        const c = half(y2);
        const k = t * 0.45;
        b.sym((s) => {
          b.beam([-a, y, s * a], [c, y2, s * c], k, k, col, NJ);
          b.beam([s * a, y, -a], [s * c, y2, c], k, k, col, NJ);
          if (!wartime) {
            b.beam([a, y, s * a], [-c, y2, s * c], k, k, col, NJ);
            b.beam([s * a, y, a], [s * c, y2, -c], k, k, col, NJ);
          }
        });
      }
    });
    ladder(b, [foot + 0.1, 0.25, 0], [head + 0.16, top + 0.2, 0], 0.45, wartime ? P.hinokiAged : P.iron, 0.55, [0, 1]);
    // the platform, its rail and its little roof
    const p = 1.25;
    b.box(p * 2, 0.1, p * 2, wartime ? P.sugiBoard : P.steel, { at: [0, top + 0.05, 0], ...NJ });
    b.sym((sx) => b.sym((sz) => b.box(0.08, 2.35, 0.08, col, { at: [sx * (p - 0.08), top + 0.1, sz * (p - 0.08)], ...NJ })));
    for (const y of [0.5, 0.95]) b.sym((s) => {
      b.box(p * 2, 0.06, 0.05, col, { at: [0, top + y, s * (p - 0.06)], ...NJ });
      b.box(0.05, 0.06, p * 2, col, { at: [s * (p - 0.06), top + y, 0], ...NJ });
    });
    if (wartime) {
      b.gable(2.4, 2.4, 0.7, P.sugiBoard, { at: [0, top + 2.4, 0], overhang: 0.35, thick: 0.08, wall: P.sugiBoard, ...NJ });
      // a thick board struck with a mallet does duty for the bell
      b.box(0.8, 0.42, 0.09, P.hinoki, { at: [0, top + 1.45, 0], ...NJ });
      b.sym((s) => b.box(0.03, 0.55, 0.03, P.black, { at: [s * 0.3, top + 1.85, 0], ...NJ }));
    } else {
      b.cone(2.0, 0.95, P.tinRoof, { at: [0, top + 2.4, 0], segs: 6, ...NJ });
      b.cyl(0.05, 1.0, P.iron, { at: [0, top + 3.2, 0], segs: 5, ...NJ });
      bell(b, [0, top + 2.35, 0], 0.3);
      // the electric siren under the platform
      b.cyl(0.24, 0.5, P.doorRed, { at: [0.2, top - 0.75, 0.9], segs: 8, ...NJ });
      b.cone(0.42, 0.3, P.iron, { at: [0.2, top - 0.3, 0.9], segs: 8, ...NJ });
    }
  });
}

/** A hand-worked pump on a cart, as used from the 1890s: a brass air vessel between two long bars. */
function handPump(b: Builder) {
  return b.loose(() => {
    b.box(0.8, 0.35, 1.6, P.doorRed, { at: [0, 0.45, 0] });
    b.lathe([[0.16, 0], [0.24, 0.15], [0.22, 0.45], [0.08, 0.62], [0, 0.66]], P.gold, { at: [0, 0.8, 0], segs: 8 });
    b.sym((s) => {
      b.log(0.035, 1.9, P.hinokiAged, { at: [s * 0.5, 1.25, 0], segs: 5, axis: 'z' });
      for (const z of [-0.55, 0.55]) b.log(0.34, 0.08, P.oakDark, { at: [s * 0.48, 0, z], segs: 10 });
    });
  });
}

/** A motor pump of the 1920s: open cab, bonnet, brass rail and coiled hose; nose toward local +Z. */
function motorPump(b: Builder) {
  return b.loose(() => {
    const red = P.doorRed;
    b.box(1.5, 0.16, 4.3, P.black, { at: [0, 0.5, 0] });
    b.box(0.95, 0.72, 1.25, red, { at: [0, 0.66, 1.35] });
    b.box(0.8, 0.6, 0.08, P.gold, { at: [0, 0.72, 2.0] });
    b.box(1.5, 0.5, 0.8, red, { at: [0, 0.66, 0.3] });
    b.box(1.4, 0.5, 0.14, P.black, { at: [0, 1.1, -0.05] });
    b.box(1.5, 0.75, 1.9, red, { at: [0, 0.66, -1.15] });
    b.log(0.33, 1.2, P.rushMat, { at: [0, 1.4, -0.7], segs: 9 });
    b.sym((s) => {
      b.box(0.05, 0.06, 2.3, P.gold, { at: [s * 0.78, 1.62, -1.1] });
      b.box(0.1, 0.08, 2.9, P.hinokiAged, { at: [s * 0.68, 1.75, -0.9] });
      b.sphere(0.14, P.cream, { at: [s * 0.42, 1.25, 1.98], segs: 6 });
      for (const z of [-1.35, 1.35]) b.log(0.42, 0.14, 0x1d1d1f, { at: [s * 0.76, 0, z], segs: 10 });
    });
  });
}

export const fireTower: BuildingDef = {
  id: 'fire-tower',
  name: 'Fire brigade station and lookout',
  style: 'Taisho and early Showa, mortar-faced',
  date: '1928',
  summary:
    'The town’s fire brigade, volunteers under the police since a national order of 1894, now has a proper station: two bays for its pumps, a meeting hall above, and a front of cement mortar over a timber frame, in the plain Western manner of the 1920s. ' +
    'Houses are still nearly all timber, so somebody still has to look for smoke. The ladder on the roof has grown into a tower of steel angles about 17 m high with a bell and an electric siren. ' +
    'Piped water and a petrol engine mean that a fire can be put out and not only cut off by pulling houses down. ' +
    'A police box (koban or chuzaisho) stands across the way, with a red lamp over its door.',
  materials: ['timber frame faced with cement mortar', 'steel angles, riveted', 'pantiles behind the parapet', 'concrete footings', 'glass'],
  modelledOn:
    'The type, not one building: many Japanese towns and villages put up steel fire towers between the 1920s and the 1950s, and some still stand unused. The hexagonal tin hat, the outside ladder and the hung bell are common features of them.',
  revisions: [
    { year: WAR, note: 'Under the wartime collection of metal many places gave up bells and ironwork, and here the steel tower is supposed to have gone too: a lookout of poles stands in its place, with a board to strike for a bell. The windows are screened for the blackout, and sand and water stand ready against incendiary bombs.' },
  ],
  lookFor: [
    { label: 'Fire tower (hinomi-yagura)', note: 'Four legs of steel angle laced with bars, a ladder up the side and a platform for the lookout.', at: [-7.0, 8.0, 9.9] },
    { label: 'Bell and siren', note: 'The bell gave the distance of the fire by the number and speed of its strokes; the electric siren could call the whole brigade at once.', at: [-8.6, 15.3, 10.6] },
    { label: 'Pump bays', note: 'Double doors for the motor pump and, beside it, the hand pump it replaced.', at: [-5.9, 1.9, 1.8] },
    { label: 'Mortar front', note: 'Cement mortar on laths makes a timber building look like stone and slows a fire next door.', at: [-5.8, 7.0, -1.0] },
    { label: 'Police box', note: 'One or two policemen lived at or by their post and knew every household on the beat; the red lamp is its sign.', at: [6.4, 2.7, 4.2] },
  ],
  build(b) {
    const war = b.since(WAR);
    const mortar = P.mortarGrey;
    const trim = P.cementRender;
    ground(b, -16.5, -CLEAR, -9, 12, P.gravel, 0.04);
    ground(b, CLEAR, 13, 0.6, 8.0, P.gravel, 0.04);

    // ---- the station: front to the street, +X. Local frame turned so its front is +Z
    const W = 11.0, D = 8.6, h1 = 3.7, h2 = 3.3;
    b.group({ at: [-CLEAR - 0.6 - D / 2, 0, -1.0], rotY: Math.PI / 2 }, () => {
      const zf = D / 2;
      // the body: ends and back solid, the ground floor front open where the two bays are
      b.box(W, h2, D, mortar, { at: [0, h1, 0] });
      b.box(W, h1, 0.25, mortar, { at: [0, 0, -zf + 0.125] });
      b.sym((s) => b.box(0.25, h1, D, mortar, { at: [s * (W / 2 - 0.125), 0, 0] }));
      b.box(3.4, h1, D, mortar, { at: [W / 2 - 1.7, 0, 0] });
      for (const x of [-W / 2 + 0.3, -1.65, W / 2 - 3.4]) b.box(0.6, h1, 0.5, trim, { at: [x, 0, zf - 0.2] });
      b.box(7.6, 0.6, 0.4, trim, { at: [-1.7, h1 - 0.55, zf - 0.18] });
      b.box(7.4, 0.1, D - 0.4, P.concreteDark, { at: [-1.7, 0, 0] });
      // bay doors folded back, red
      for (const [x0, x1] of [[-4.9, -1.95], [-1.35, 1.8]]) for (const x of [x0 + 0.06, x1 - 0.06]) b.box(0.1, 2.9, 1.3, P.doorRed, { at: [x, 0.1, zf + 0.62] });
      b.group({ at: [-3.4, 0.1, 1.2] }, () => motorPump(b));
      b.group({ at: [0.2, 0.1, 2.2] }, () => handPump(b));
      // hoses hung to dry and coats on the back wall
      b.loose(() => { for (let i = 0; i < 6; i++) b.box(0.24, 1.3, 0.06, i % 2 ? P.norenIndigo : P.rushMat, { at: [-0.9 + i * 0.4, 1.2, -zf + 0.3] }); });
      // the door to the hall, with a small canopy
      b.box(1.5, 0.14, 0.8, trim, { at: [3.8, 2.55, zf + 0.4] });
      b.box(1.7, 0.16, 0.6, P.concrete, { at: [3.8, 0, zf + 0.3] });
      b.panel(1.2, 2.2, P.doorGreen, { at: [3.8, 0.16, zf], facing: '+z' });
      b.panel(0.9, 0.6, P.windowDark, { at: [3.8, 1.55, zf], facing: '+z', depth: 0.09 });
      // the hall above: tall windows between pilasters, a parapet with a stepped centre and a blank roundel
      for (const x of [-5.25, -1.8, 1.8, 5.25]) b.box(0.4, h2 + 0.1, 0.16, trim, { at: [x, h1, zf + 0.06] });
      b.box(W + 0.3, 0.22, 0.35, trim, { at: [0, h1 - 0.02, zf + 0.05] });
      b.extrude([[-W / 2 - 0.1, 0], [W / 2 + 0.1, 0], [W / 2 + 0.1, 0.9], [2.1, 0.9], [1.7, 1.75], [-1.7, 1.75], [-2.1, 0.9], [-W / 2 - 0.1, 0.9]], 0.3, mortar, { at: [0, h1 + h2, zf - 0.1] });
      b.box(W + 0.5, 0.2, 0.5, trim, { at: [0, h1 + h2 - 0.1, zf - 0.02] });
      b.box(3.7, 0.14, 0.44, trim, { at: [0, h1 + h2 + 1.72, zf - 0.1] });
      b.panel(0.95, 0.95, P.gold, { at: [0, h1 + h2 + 0.42, zf + 0.05], facing: '+z', shape: 'circle' });
      b.box(1.0, 0.05, 0.26, P.iron, { at: [3.8, 3.0, zf + 0.2] });
      b.sphere(0.2, P.neonRed, { at: [3.8, 3.2, zf + 0.45], segs: 8, ...NJ });
      b.light([3.8, 0, zf + 0.7], 2.6, 0xff7050);
      // back and ends
      for (const x of [-3.5, 0, 3.5]) b.window(1.1, 1.4, { at: [x, h1 + 0.9, -zf], facing: '-z', frame: P.giyofuWhite, bars: [2, 2] });
      b.panel(0.95, 2.0, P.sugiBoard, { at: [3.9, 0, -zf], facing: '-z' });
      for (const x of [-3.2, 0.2]) b.window(1.1, 1.0, { at: [x, 1.7, -zf], facing: '-z', frame: P.giyofuWhite, bars: [2, 1] });
      b.gable(W - 0.1, D - 0.4, 2.0, P.ibushiTile, { at: [0, h1 + h2, -0.35], overhang: 0.35, thick: 0.13, wall: mortar });
      b.box(W + 0.7, 0.26, 0.26, P.ibushiTileOld, { at: [0, h1 + h2 + 2.08, -0.35] });
      // windows that are screened in wartime, so built last of the house
      for (const x of [-3.55, 0, 3.55]) for (const dx of spread(2, -1.25, 1.25)) {
        b.window(0.95, 2.0, { at: [x + dx, h1 + 0.75, zf], facing: '+z', frame: P.giyofuWhite, bars: [2, 3], glass: P.windowDark });
        if (war) b.panel(0.85, 1.9, P.black, { at: [x + dx, h1 + 0.8, zf], facing: '+z', depth: 0.12, glow: false });
      }
      for (const s of [-1, 1] as const) for (const z of [-1.9, 1.6]) {
        b.window(1.0, 1.6, { at: [(s * W) / 2, h1 + 0.85, z], facing: s > 0 ? '+x' : '-x', frame: P.giyofuWhite, bars: [2, 2] });
        if (war) b.panel(0.9, 1.5, P.black, { at: [(s * W) / 2, h1 + 0.9, z], facing: s > 0 ? '+x' : '-x', depth: 0.12, glow: false });
      }
    });
    b.collider(D, W, { at: [-CLEAR - 0.6 - D / 2, 0, -1.0] });

    // ---- the yard: a cistern, a fence, a pole
    b.box(3.2, 0.7, 2.6, P.concrete, { at: [-13.4, 0, 7.6] });
    b.box(2.7, 0.03, 2.1, P.water, { at: [-13.4, 0.7, 7.6], mat: 'glass', ...NJ });
    b.collider(3.2, 2.6, { at: [-13.4, 0, 7.6] });
    b.box(0.1, 1.5, 21, P.sugiBoard, { at: [-16.4, 0, 1.4] });
    b.box(10.8, 1.5, 0.1, P.sugiBoard, { at: [-11, 0, -9] });
    for (let i = 0; i < 8; i++) b.box(0.16, 1.7, 0.16, P.hinokiAged, { at: [-16.4, 0, -9 + i * 3] });
    b.tree(5, { at: [-14.6, 0, -7.4], kind: 'round' });
    utilityPole(b, 'timber', [CLEAR + 0.5, 0, 9.6], 0, { h: 8, wires: 0 });
    lamp(b, 'gas', [CLEAR + 0.5, 0, -1.2], -Math.PI / 2);

    // ---- across the street: the police box, a yard and a small quarters behind
    b.group({ at: [8.2, 0, 4.2], rotY: -Math.PI / 2 }, () => {
      const w = 3.6, d = 3.2, h = 2.9;
      b.box(w, h, d, P.giyofuWhite);
      b.box(w + 0.14, 0.7, d + 0.14, P.brickRed);
      b.box(w + 0.4, 0.18, d + 0.4, trim, { at: [0, h, 0] });
      b.box(w + 0.1, 0.55, d + 0.1, P.giyofuWhite, { at: [0, h + 0.18, 0] });
      b.box(w + 0.3, 0.12, d + 0.3, trim, { at: [0, h + 0.7, 0] });
      b.panel(1.1, 2.2, P.doorGreen, { at: [-0.75, 0, d / 2 + 0.07], facing: '+z' });
      b.panel(0.8, 0.9, P.windowDark, { at: [-0.75, 1.1, d / 2 + 0.07], facing: '+z', depth: 0.09 });
      b.window(1.1, 1.3, { at: [0.85, 1.0, d / 2], facing: '+z', bars: [2, 2], frame: P.doorGreen });
      b.sym((s) => b.window(1.1, 1.3, { at: [(s * w) / 2, 1.0, 0], facing: s > 0 ? '+x' : '-x', bars: [2, 2], frame: P.doorGreen }));
      b.window(0.9, 0.9, { at: [0, 1.3, -d / 2], facing: '-z', bars: [2, 1], frame: P.doorGreen });
      b.box(0.05, 0.05, 0.5, P.iron, { at: [-0.75, 2.62, d / 2 + 0.2] });
      b.sphere(0.19, P.neonRed, { at: [-0.75, 2.5, d / 2 + 0.45], segs: 8, ...NJ });
      b.light([-0.75, 0, d / 2 + 0.7], 2.4, 0xff7050);
      b.box(0.6, 1.0, 0.08, P.sugiBoard, { at: [0.85, 0.1, d / 2 + 0.35] });
      // quarters
      b.box(3.6, 2.6, 3.0, P.tsuchikabe, { at: [0, 0, -3.3] });
      b.box(3.7, 1.2, 3.1, P.sugiBoard, { at: [0, 0, -3.3] });
      b.gable(3.8, 3.2, 1.1, P.ibushiTile, { at: [0, 2.6, -3.3], overhang: 0.4, thick: 0.13, wall: P.tsuchikabe });
      b.window(1.2, 0.9, { at: [1.8, 1.3, -3.3], facing: '+x', frame: P.sugiBoard, bars: [2, 2] });
      b.window(1.2, 0.9, { at: [0, 1.3, -4.8], facing: '-z', frame: P.sugiBoard, bars: [2, 2] });
      b.panel(0.8, 1.9, P.sugiBoard, { at: [-1.85, 0, -3.3], facing: '-x' });
    });
    b.collider(6.6, 3.8, { at: [9.8, 0, 4.2] });

    // ---- last: the tower, and what the war brought
    tower(b, war);
    b.collider(4.2, 4.2, { at: [-8.6, 0, 9.2] });
    if (war) {
      b.loose(() => { for (let i = 0; i < 6; i++) b.cyl(0.19, 0.34, i % 2 ? P.tinRoof : P.sugiBoard, { at: [-5.75, 0.04, -7.9 + i * 0.44], rTop: 0.23, segs: 8, ...NJ }); });
      b.loose(() => { for (let r = 0; r < 3; r++) for (let i = 0; i < 5 - r; i++) b.blob(0.3, mix(P.sand, P.earth, 0.4), { at: [6.0, 0.17 + r * 0.27, 6.9 + (i - (4 - r) / 2) * 0.55 + 0.6], stretch: [0.75, 0.5, 1], detail: 0, ...NJ }); });
      b.box(1.6, 0.75, 0.9, P.concrete, { at: [-6.6, 0, 6.3], ...NJ });
      b.box(1.3, 0.03, 0.6, P.water, { at: [-6.6, 0.75, 6.3], mat: 'glass', ...NJ });
      // fire-beaters: rope mops on poles by the door
      b.loose(() => {
        for (let i = 0; i < 3; i++) {
          b.beam([-5.85, 0.05, -5.9 + i * 0.3], [-6.0, 2.0, -5.9 + i * 0.3], 0.04, 0.04, P.bamboo, NJ);
          b.cone(0.13, 0.45, P.rushMat, { at: [-5.99, 1.75, -5.9 + i * 0.3], segs: 6, ...NJ });
        }
      });
    }
  },
};
