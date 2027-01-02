import { P, linspace, spread, tint, type Builder, type BuildingDef } from '@ah/kit';
import { CANAL, canalStrip, plaque, rickshaw, strips, strokes } from './shared';

/*
 * A Republican hotel for travellers off the train: three storeys in the Shanghai manner, a rendered
 * ground floor with round-arched openings, red brick above with tall glazed windows in rendered
 * surrounds, a cornice and a balustraded parapet with a pediment carrying the name-board; a porch on
 * columns with a balcony over it; a roof garden with a pergola and potted plants. Behind, a kitchen
 * yard runs down to the canal.
 */

const X0 = -10.0;
const X1 = 10.0;
const ZF = 7.5; // the street front
const ZB = -2.1; // the back
const H0 = 0.45; // ground-floor level (a few steps up)
const F1 = 4.2; // ground storey
const F2 = 3.6; // upper storeys
const TOP = H0 + F1 + 2 * F2; // the roof
const PAR = 1.1; // parapet

/** A balustrade along X (or Z) from x0 to x1 on a ledge at y, line z: plinth, rail and flat balusters. */
function balustrade(b: Builder, x0: number, x1: number, y: number, z: number, color: number, h = 1.0, along: 'x' | 'z' = 'x'): void {
  const len = Math.abs(x1 - x0);
  const c = (x0 + x1) / 2;
  b.group({ at: along === 'x' ? [c, y, z] : [z, y, c], rotY: along === 'x' ? 0 : Math.PI / 2 }, () => {
    b.box(len, 0.16, 0.34, color);
    b.box(len + 0.06, 0.14, 0.38, color, { at: [0, h - 0.14, 0] });
    strips(b, -len / 2, len / 2, 0.16, h - 0.14, 0, Math.round(len / 0.3), 0.12, color);
  });
}

export const hotel: BuildingDef = {
  id: 'hotel',
  name: 'Republican hotel',
  style: 'Treaty-port Western, Republic',
  date: 'c. 1925',
  summary:
    'Once the Shanghai to Nanjing railway opened (as far as Suzhou in 1906, the whole line in 1908), travellers came for business, for the gardens and the temples, and for a night out from Shanghai, and Chinese owners built hotels for them in the Shanghai manner. ' +
    'This one has three storeys of red brick over a rendered ground floor, tall windows of glass in place of paper lattice, a porch on columns with a balcony over it, electric light, and a dining room and a bath-house on the ground floor. ' +
    'On top is a roof garden for taking the air above the tiled roofs of the old town, a fashion set by Shanghai’s Sincere and Wing On department stores (1917 and 1918), each with a hotel and a roof garden. The name is on a board over the porch and down the corner pier. Generic.',
  materials: ['red brick', 'cement render', 'reinforced concrete floors', 'plate and sheet glass', 'cast iron', 'timber'],
  lookFor: [
    { label: 'Porch and balcony', note: 'A porch on paired columns where rickshaws set travellers down, with a balcony above it for the best room.', at: [0, 4.7, ZF + 2.4] },
    { label: 'Tall glazed windows', note: 'Sash and casement windows of glass, which were replacing paper and shell in the towns by the 1920s.', at: [-6.4, 7.0, ZF + 0.15] },
    { label: 'Roof garden', note: 'A flat roof behind a balustrade, with a pergola, potted plants and tables, for summer evenings above the town.', at: [4.0, TOP + 2.4, 3.0] },
    { label: 'Name-board', note: 'The hotel’s name in large characters on the pediment and down the corner; here they are abstract strokes.', at: [X0 + 0.5, 8.0, ZF + 0.3] },
    { label: 'Rickshaws', note: 'The rickshaw, brought from Japan by way of Shanghai in the 1870s, carried travellers from the station.', at: [-3.8, 1.2, ZF + 2.6] },
  ],
  influences: ['treaty-ports'],
  build(b) {
    canalStrip(b, P.jinshanGranite);

    const brick = b.pick([P.brickShikumenRed, tint(P.brickShikumenRed, -0.03), P.brickRed]);
    const render = b.pick([P.shanghaiPlaster, tint(P.shanghaiPlaster, 0.05), P.cementRender]);
    const trim = tint(render, 0.12);
    const W = X1 - X0;
    const D = ZF - ZB;
    const zc = (ZF + ZB) / 2;

    // ---- the block: a rendered ground storey on a granite plinth, brick above
    b.box(W + 0.2, H0, D + 0.2, P.jinshanGranite, { at: [0, 0, zc] });
    b.box(W, F1, D, render, { at: [0, H0, zc] });
    b.box(W, 2 * F2, D, brick, { at: [0, H0 + F1, zc] });
    // rustication bands on the ground floor front, string courses, a cornice and a parapet
    for (const y of linspace(5, H0 + 0.6, H0 + F1 - 0.6)) b.box(W + 0.06, 0.06, 0.06, tint(render, -0.06), { at: [0, y, ZF + 0.02], jitter: false });
    b.box(W + 0.3, 0.3, D + 0.3, trim, { at: [0, H0 + F1 - 0.05, zc] });
    b.box(W + 0.16, 0.16, D + 0.16, trim, { at: [0, H0 + F1 + F2, zc] });
    b.box(W + 0.6, 0.42, D + 0.6, trim, { at: [0, TOP - 0.1, zc] });
    b.box(W + 0.2, 0.05, D + 0.2, P.concrete, { at: [0, TOP, zc], jitter: false });
    // corner piers of render, the full height
    for (const x of [X0 + 0.35, X1 - 0.35]) for (const z of [ZF, ZB]) b.box(0.8, 2 * F2, 0.1, trim, { at: [x, H0 + F1, z + (z > 0 ? 0.04 : -0.04)] });

    // ---- the parapet: solid ends, a balustrade between, a pediment over the middle with the name
    balustrade(b, X0 + 1.4, -2.6, TOP + 0.32, ZF + 0.12, trim);
    balustrade(b, 2.6, X1 - 1.4, TOP + 0.32, ZF + 0.12, trim);
    balustrade(b, ZB + 0.3, ZF - 0.3, TOP + 0.32, X0 + 0.15, trim, 1.0, 'z');
    balustrade(b, ZB + 0.3, ZF - 0.3, TOP + 0.32, X1 - 0.15, trim, 1.0, 'z');
    b.box(W - 0.3, PAR, 0.3, trim, { at: [0, TOP + 0.32, ZB + 0.15] });
    for (const x of [X0 + 0.7, X1 - 0.7]) b.box(1.4, PAR + 0.2, 0.5, trim, { at: [x, TOP + 0.32, ZF - 0.05] });
    b.box(5.2, PAR + 0.6, 0.4, trim, { at: [0, TOP + 0.32, ZF - 0.02] });
    b.extrude([[-2.9, 0], [2.9, 0], [0, 1.2]], 0.45, trim, { at: [0, TOP + 0.32 + PAR + 0.6, ZF - 0.02] });
    plaque(b, 4.2, 0.9, P.cream, P.lacquerBlack, { at: [0, TOP + 0.55, ZF + 0.18], facing: '+z', n: 4, frame: tint(trim, -0.1) });

    // ---- windows: tall and glazed, in rendered surrounds; seven bays to the front
    const bayX = spread(7, X0 + 0.8, X1 - 0.8);
    for (let k = 0; k < 2; k++) {
      const y = H0 + F1 + k * F2 + 0.75;
      bayX.forEach((x, i) => {
        if (k === 0 && i === 3) return; // the balcony door, below
        b.panel(1.5, 2.45, trim, { at: [x, y - 0.12, ZF], facing: '+z', depth: 0.05 });
        b.window(1.2, 2.2, { at: [x, y, ZF + 0.04], facing: '+z', frame: P.white, bars: [2, 3] });
        b.panel(1.7, 0.22, trim, { at: [x, y + 2.28, ZF], facing: '+z', depth: 0.12 });
      });
      for (const x of spread(6, X0 + 0.8, X1 - 0.8)) {
        b.window(1.1, 1.9, { at: [x, y, ZB - 0.02], facing: '-z', frame: P.white });
      }
      for (const z of spread(3, ZB + 0.5, ZF - 0.5)) {
        b.window(1.0, 1.9, { at: [X0 - 0.02, y, z], facing: '-x', frame: P.white });
        b.window(1.0, 1.9, { at: [X1 + 0.02, y, z], facing: '+x', frame: P.white });
      }
    }
    // ground floor: round-arched windows and the doors in the middle
    bayX.forEach((x, i) => {
      if (i === 3) return;
      b.window(1.5, 2.8, { at: [x, H0 + 0.6, ZF + 0.02], facing: '+z', frame: P.white, shape: 'round', bars: [2, 3] });
    });
    b.panel(2.6, 3.4, trim, { at: [0, H0, ZF], facing: '+z', depth: 0.05, shape: 'round' });
    b.panel(2.2, 3.1, P.glassDark, { at: [0, H0, ZF + 0.03], facing: '+z', depth: 0.06, shape: 'round' });
    b.panel(0.06, 2.4, P.lacquerBrown, { at: [0, H0, ZF + 0.1], facing: '+z', depth: 0.04 });
    for (const x of spread(5, X0 + 1, X1 - 1)) b.window(1.2, 1.4, { at: [x, H0 + 1.3, ZB - 0.02], facing: '-z', frame: P.white });

    // ---- the porch: paired columns, an entablature, a balcony with a balustrade, the balcony door
    const pz = ZF + 2.3;
    b.box(6.4, H0, 2.6, P.jinshanGranite, { at: [0, 0, ZF + 1.3] });
    b.stairs(3.0, H0, 0.9, 3, P.jinshanGranite, { at: [0, 0, ZF + 3.05] });
    for (const x of [-2.75, -2.25, 2.25, 2.75]) b.column(0.17, F1 - 0.5, trim, { at: [x, H0, pz - 0.15], order: 'tuscan' });
    b.box(6.4, 0.5, 2.6, trim, { at: [0, H0 + F1 - 0.5, ZF + 1.3] });
    b.box(6.6, 0.12, 2.8, tint(trim, -0.06), { at: [0, H0 + F1, ZF + 1.3] });
    balustrade(b, -3.1, 3.1, H0 + F1 + 0.12, ZF + 2.5, trim, 0.95);
    balustrade(b, ZF + 0.1, ZF + 2.5, H0 + F1 + 0.12, -3.1, trim, 0.95, 'z');
    balustrade(b, ZF + 0.1, ZF + 2.5, H0 + F1 + 0.12, 3.1, trim, 0.95, 'z');
    b.panel(1.6, 2.6, trim, { at: [0, H0 + F1 + 0.1, ZF], facing: '+z', depth: 0.05, shape: 'round' });
    b.window(1.3, 2.4, { at: [0, H0 + F1 + 0.2, ZF + 0.04], facing: '+z', frame: P.white, shape: 'round', bars: [2, 3] });
    // electric globes either side of the door
    for (const x of [-1.7, 1.7]) {
      b.box(0.08, 0.5, 0.3, P.castIron, { at: [x, H0 + 2.7, ZF + 0.15] });
      b.sphere(0.17, P.windowLit, { at: [x, H0 + 3.0, ZF + 0.4], segs: 6 });
    }
    b.light([0, 0, ZF + 1.5], 5.5, 0xffe0a0);
    // the vertical name-board down the west corner pier
    b.group({ at: [X0 + 0.35, H0 + F1 + 0.6, ZF + 0.12] }, () => {
      b.box(0.9, 5.6, 0.12, P.lacquerBlack, { at: [0, 0, 0.06] });
      b.box(0.74, 5.4, 0.04, P.cream, { at: [0, 0.1, 0.14], jitter: false });
      strokes(b, 0.6, 5.0, P.lacquerBlack, { at: [0, 0.3, 0.17], n: 4, vertical: true });
    });

    // ---- the roof garden: a pergola, potted plants, tables, a water tank, the stair house
    const RG = TOP + 0.05;
    b.box(3.0, 2.6, 3.2, trim, { at: [X0 + 2.2, RG, ZB + 2.0] });
    b.box(3.3, 0.2, 3.5, tint(trim, -0.08), { at: [X0 + 2.2, RG + 2.6, ZB + 2.0] });
    b.panel(0.9, 2.0, P.lacquerBrown, { at: [X0 + 3.7, RG, ZB + 2.0], facing: '+x' });
    b.cyl(0.9, 1.6, P.concreteDark, { at: [X1 - 1.8, RG, ZB + 1.4], segs: 8 });
    for (const x of linspace(5, -1.0, 7.0)) for (const z of [0.8, 4.6]) b.box(0.14, 2.5, 0.14, P.white, { at: [x, RG, z], jitter: false });
    for (const z of [0.8, 4.6]) b.box(8.4, 0.14, 0.14, P.white, { at: [3.0, RG + 2.5, z], jitter: false });
    for (const x of linspace(9, -1.0, 7.0)) b.box(0.08, 0.1, 4.4, P.white, { at: [x, RG + 2.64, 2.7], jitter: false });
    b.loose(() => {
      b.box(7.6, 0.3, 3.4, P.leaf, { at: [3.0, RG + 2.7, 2.7], rot: [0.05, 0, 0] }); // a vine over the pergola
    });
    b.loose(() => {
      for (const [x, z] of [[0.6, 2.7], [4.4, 2.7]] as const) {
        b.cyl(0.45, 0.72, P.white, { at: [x, RG, z], segs: 6 });
        for (const s of [-1, 1]) b.box(0.4, 0.45, 0.4, P.lacquerBrown, { at: [x + s * 0.8, RG, z] });
      }
    });
    b.loose(() => {
      for (const [x, z] of [[-6.5, 6.3], [7.5, 6.3], [-8.6, 3.6]] as const) {
        b.cyl(0.32, 0.5, P.terracotta, { at: [x, RG, z], rTop: 0.4, segs: 6 });
        b.blob(0.55, P.leafDark, { at: [x, RG + 0.9, z], stretch: [1, 1.1, 1] });
      }
    });

    // ---- behind: a kitchen wing in the yard, a wall to each side, a back gate to the canal path
    b.box(5.0, 3.4, 3.8, render, { at: [X0 + 2.5, 0, ZB - 1.9] });
    b.box(5.2, 0.2, 4.0, P.concrete, { at: [X0 + 2.5, 3.4, ZB - 1.9] });
    b.chimney(0.7, 2.0, 0.7, brick, { at: [X0 + 1.0, 3.6, ZB - 2.6] });
    b.window(1.0, 1.2, { at: [X0 + 3.6, 1.2, ZB - 3.82], facing: '-z', frame: P.white });
    b.panel(1.0, 2.1, P.lacquerBrown, { at: [X0 + 5.02, 0, ZB - 1.9], facing: '+x' });
    for (const s of [-1, 1]) b.box(0.3, 2.2, ZB - CANAL.edge, render, { at: [s * 11.85, 0, (ZB + CANAL.edge) / 2] });
    b.box(16.45, 2.2, 0.3, render, { at: [-3.625, 0, CANAL.edge + 0.15] });
    b.box(5.25, 2.2, 0.3, render, { at: [9.225, 0, CANAL.edge + 0.15] });
    b.box(16.6, 0.12, 0.42, P.greyTile, { at: [-3.625, 2.2, CANAL.edge + 0.15] });
    b.box(5.4, 0.12, 0.42, P.greyTile, { at: [9.225, 2.2, CANAL.edge + 0.15] });
    b.box(0.08, 0.08, 6.0, P.castIron, { at: [3.0, 2.0, ZB - 2.5], rotY: Math.PI / 2 });
    for (const x of [0.4, 5.6]) b.box(0.1, 2.0, 0.1, P.castIron, { at: [x, 0, ZB - 2.5] });
    b.loose(() => { for (const x of [1.2, 2.2, 3.5, 4.6]) b.box(0.7, 0.9, 0.03, b.pick([P.white, P.cream, P.doorBlue]), { at: [x, 1.1, ZB - 2.5] }); });
    b.tree(6.0, { at: [7.6, 0, ZB - 2.6], kind: 'round' });

    // ---- rickshaws waiting at the porch
    rickshaw(b, [-4.4, 0, ZF + 2.4], Math.PI / 2 + 0.2);
    rickshaw(b, [4.6, 0, ZF + 2.0], Math.PI / 2 - 0.15);

    b.collider(W, D, { at: [0, 0, zc] });
    b.collider(6.4, 2.6, { at: [0, 0, ZF + 1.3] });
    b.collider(5.0, 3.8, { at: [X0 + 2.5, 0, ZB - 1.9] });
  },
};
