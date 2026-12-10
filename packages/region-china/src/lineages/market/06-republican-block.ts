import { P, tint, type BuildingDef } from '@ah/kit';
import { PLOT, canalStrip, electricLamp, plaque, rickshaw, strokes } from './shared';

/*
 * A Republican shop block on a widened street: three storeys of brick and concrete with a rendered
 * front, three shops below behind glass and folding boards, tall steel windows above, a Western
 * parapet with a pediment carrying the year, and signboards with abstract strokes.
 */

const ZF = 8.2; // the front, on the new pavement
const ZB = -3.4; // the back wall
const W = PLOT.W - 0.3;
const G = 4.4; // the shop storey
const F = 3.6; // each upper storey
const TOP = G + 2 * F; // 11.6: the cornice

export const republicanBlock: BuildingDef = {
  id: 'republican-block',
  name: 'Republican shop block',
  style: 'Republican, treaty-port manner',
  date: 'c. 1925',
  summary:
    'In the 1920s and 1930s Jiangnan towns cut wider streets through their old centres for rickshaws, carts and the first buses, and the shops along them were rebuilt in the manner of Shanghai’s Western streets. ' +
    'This block has a frame of reinforced concrete and walls of brick, a rendered front with pilasters, plate glass and folding boards in the shopfronts, and tall steel windows lighting offices and rooms to let above. ' +
    'A Western parapet with a pediment carries the year of building; the shop names hang on boards in Chinese, here as abstract strokes. ' +
    'It is not the arcaded shophouse (qilou) of Guangzhou and the far south: the pavement runs in front, open to the sky.',
  materials: ['brick', 'reinforced concrete', 'cement render', 'steel windows', 'plate glass'],
  lookFor: [
    { label: 'Parapet and pediment', note: 'A Western parapet hides the flat roof; the pediment over the middle carries the year of building.', at: [0, 13.2, ZF + 0.3] },
    { label: 'Steel windows', note: 'Tall windows of rolled-steel sections and glass, made in Shanghai, replace lattice and paper.', at: [-8.4, 7.0, ZF + 0.1] },
    { label: 'Glazed shopfront', note: 'Plate-glass display windows either side of a recessed door, closed at night with folding boards.', at: [0, 1.8, ZF + 0.1] },
    { label: 'Signboards', note: 'Long boards with the shop’s name in large characters hung on the front and out over the pavement; here abstract strokes stand for them.', at: [4.2, 7.5, ZF + 0.6] },
    { label: 'Widened street', note: 'A concrete pavement and an electric street lamp on the street widened for rickshaws and buses.', at: [11.2, 4.8, ZF + 1.9] },
  ],
  modelledOn:
    'The Republican shop blocks of the main shopping streets of Jiangnan towns, such as Guanqian Street in Suzhou, which were widened and rebuilt in the Republican years (the dates of the work are given differently in the sources). A typical block, not a particular one',
  influences: ['treaty-ports'],
  build(b) {
    const stepX = b.variant === 0 ? -6 : b.range(-8, 8);
    canalStrip(b, P.jinshanGranite, stepX);

    const render = b.pick([P.shanghaiPlaster, tint(P.shanghaiPlaster, 0.05), P.cementRender]);
    const trim = tint(render, 0.08);
    const brick = b.pick([P.greyBrick, tint(P.greyBrick, -0.04)]);
    const steel = P.castIron;
    const D = ZF - ZB;
    const zc = (ZF + ZB) / 2;
    const bayW = W / 3;
    const bayX = (i: number) => (i - 1) * bayW;

    // ---- the body: brick side and back walls, a rendered front, a flat roof behind a parapet
    b.box(W, TOP, D - 0.3, brick, { at: [0, 0, zc - 0.15] });
    b.box(W, TOP - G, 0.3, render, { at: [0, G, ZF - 0.15] });
    b.box(W, 0.1, D - 0.6, P.concreteDark, { at: [0, TOP, zc] });
    // parapet: solid on the sides and back, panelled on the front, the pediment over the middle bay
    for (const s of [-1, 1]) b.box(0.3, 1.0, D, brick, { at: [s * (W / 2 - 0.15), TOP, zc] });
    b.box(W, 1.0, 0.3, brick, { at: [0, TOP, ZB + 0.15] });
    b.box(W + 0.5, 0.35, 0.7, trim, { at: [0, TOP - 0.2, ZF + 0.15] }); // the cornice
    b.box(W, 1.1, 0.3, render, { at: [0, TOP + 0.15, ZF - 0.05] });
    for (let i = 0; i < 9; i++) if (i % 3 !== 1 || i === 1 || i === 7) b.panel(1.6, 0.6, trim, { at: [-W / 2 + (W / 9) * (i + 0.5), TOP + 0.35, ZF + 0.1], depth: 0.05 });
    b.box(W + 0.2, 0.15, 0.45, trim, { at: [0, TOP + 1.25, ZF] });
    b.extrude([[-3.4, 0], [3.4, 0], [3.4, 0.9], [2.6, 0.9], [0, 2.3], [-2.6, 0.9], [-3.4, 0.9]], 0.4, render, { at: [0, TOP + 1.4, ZF] });
    b.panel(2.0, 0.6, trim, { at: [0, TOP + 1.65, ZF + 0.2], depth: 0.06 });
    // the year, in four raised figures
    for (let k = 0; k < 4; k++) b.box(0.26, 0.42, 0.05, P.lacquerBlack, { at: [-0.6 + k * 0.4, TOP + 1.74, ZF + 0.3], jitter: false });
    for (const s of [-1, 1]) b.cyl(0.18, 0.5, trim, { at: [s * 3.4, TOP + 2.3, ZF], segs: 6 });
    // pilasters between the bays and at the ends, a band at each floor
    for (let i = 0; i <= 3; i++) b.box(0.7, TOP - G, 0.2, trim, { at: [-W / 2 + bayW * i + (i === 0 ? 0.35 : i === 3 ? -0.35 : 0), G, ZF + 0.1] });
    for (let i = 0; i <= 3; i++) b.box(0.9, G - 0.7, 0.3, trim, { at: [-W / 2 + bayW * i + (i === 0 ? 0.45 : i === 3 ? -0.45 : 0), 0, ZF - 0.1] });
    for (const y of [G + F]) b.box(W, 0.22, 0.14, trim, { at: [0, y - 0.1, ZF + 0.08] });

    // ---- upstairs: three tall steel windows in each bay on each floor
    for (let i = 0; i < 3; i++) {
      for (const y of [G + 0.8, G + F + 0.8]) {
        for (const dx of [-2.3, 0, 2.3]) {
          b.window(1.3, 2.3, { at: [bayX(i) + dx, y, ZF], frame: steel, bars: [2, 3] });
          b.panel(1.5, 0.12, trim, { at: [bayX(i) + dx, y - 0.12, ZF], depth: 0.1 });
        }
      }
    }

    // ---- the shopfronts: a fascia with the name board, glass either side of a recessed door, boards
    for (let i = 0; i < 3; i++) {
      const x = bayX(i);
      const sw = bayW - 1.0;
      b.box(sw + 0.4, 0.7, 0.26, trim, { at: [x, G - 0.7, ZF + 0.05] });
      plaque(b, sw - 1.2, 0.5, P.lacquerBlack, P.gold, { at: [x, G - 0.62, ZF + 0.18], n: 4 });
      b.box(sw, 0.55, 0.2, P.lacquerBlack, { at: [x, 0, ZF - 0.1] }); // bulkhead
      for (const s of [-1, 1]) {
        b.box(sw / 2 - 1.2, G - 1.85, 0.06, P.glassDark, { at: [x + s * (sw / 4 + 0.6), 0.55, ZF - 0.1], mat: 'glass' });
        b.box(0.08, G - 1.25, 0.12, steel, { at: [x + s * (sw / 2), 0.55, ZF - 0.08] });
        b.box(0.08, G - 1.25, 0.12, steel, { at: [x + s * 1.2, 0.55, ZF - 0.08] });
      }
      b.box(sw, 0.08, 0.14, steel, { at: [x, G - 1.3, ZF - 0.08] });
      b.box(2.3, G - 1.25, 0.1, P.windowDark, { at: [x, 0, ZF - 1.2] });
      b.box(2.2, 2.4, 0.06, P.glassDark, { at: [x, 0.05, ZF - 1.13], mat: 'glass' });
      for (const s of [-1, 1]) b.box(0.1, G - 1.25, 1.1, render, { at: [x + s * 1.15, 0, ZF - 0.65] });
      // one shop has its folding boards still across the windows
      if (i === (b.variant === 0 ? 2 : Math.floor(b.rand() * 3))) {
        for (const s of [-1, 1]) {
          for (let k = 0; k < 4; k++) b.box((sw / 2 - 1.3) / 4 - 0.03, G - 1.9, 0.06, tint(P.tungOilWood, -0.08), { at: [x + s * (1.25 + ((sw / 2 - 1.3) / 4) * (k + 0.5)), 0.58, ZF - 0.02] });
        }
      }
    }

    // ---- vertical signboards on the pilasters, out over the pavement
    for (const [x, col] of [
      [-W / 2 + bayW, P.cream],
      [-W / 2 + 2 * bayW, P.lacquerBlack],
    ] as [number, number][]) {
      b.box(0.12, 0.12, 0.9, steel, { at: [x, 9.0, ZF + 0.6] });
      b.box(0.12, 0.12, 0.9, steel, { at: [x, 5.8, ZF + 0.6] });
      b.box(0.12, 3.6, 0.8, col, { at: [x, 5.6, ZF + 0.9] });
      for (const s of [-1, 1]) {
        b.group({ at: [x + s * 0.07, 5.6, ZF + 0.9], rotY: (s * Math.PI) / 2 }, () => strokes(b, 0.6, 3.2, col === P.cream ? P.lacquerBlack : P.gold, { at: [0, 0.2, 0], n: 4, vertical: true }));
      }
    }

    // ---- the back: plain windows over the yard and the canal path, a door
    for (const x of [-8.4, -2.8, 2.8, 8.4]) {
      for (const y of [1.2, G + 0.9, G + F + 0.9]) b.window(1.1, y < 2 ? 1.5 : 1.9, { at: [x, y, ZB], facing: '-z', frame: steel, bars: [2, 2] });
    }
    b.panel(1.1, 2.2, P.lacquerBlack, { at: [0, 0, ZB], facing: '-z' });
    b.box(2.4, 2.6, 2.0, brick, { at: [5.6, TOP, ZB + 1.4] }); // the stair head on the roof
    b.box(2.6, 0.12, 2.2, P.concreteDark, { at: [5.6, TOP + 2.6, ZB + 1.4] });

    // ---- the pavement, a lamp, a rickshaw waiting
    b.box(W, 0.14, 2.6, P.concrete, { at: [0, 0, ZF + 1.3], jitter: false });
    b.box(W, 0.16, 0.25, P.jinshanGranite, { at: [0, 0, ZF + 2.48], jitter: false });
    electricLamp(b, [11.2, 0.14, ZF + 1.8], 0);
    rickshaw(b, [b.variant === 0 ? -5.0 : b.range(-9, 6), 0.14, ZF + 1.4], 0.15);

    b.collider(W, D, { at: [0, 0, zc] });
  },
};
