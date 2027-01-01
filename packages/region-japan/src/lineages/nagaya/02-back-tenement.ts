import { P, tint, type Builder, type BuildingDef } from '@ah/kit';
import { boxes, patch, slope, soup, washing, type BoxSpec } from './shared';

/*
 * A back-alley tenement: two rows of five one-room dwellings (2.7 × 3.6 m each) facing one another
 * across an alley 2.4 m wide with a covered gutter down the middle, entered by a wicket gate from
 * the street (+Z). At the far end are the things all ten households share. Opened up, the right-hand
 * row loses its roof and shows the rooms.
 */

const N = 5;
const UW = 2.7; // each dwelling along the alley
const UD = 3.6; // and deep
const ALLEY = 1.25; // half the width of the alley
const Z1 = 8.0; // street end of the rows
const Z0 = Z1 - N * UW; // -5.5
const EAVE = 2.3;
const CUT = 1.15; // height of the walls where the row is opened up
const RISE = 0.95;

function row(b: Builder, side: 1 | -1): void {
  const open = side > 0 && b.cutaway;
  const xi = side * ALLEY; // the front wall, on the alley
  const xo = side * (ALLEY + UD); // the back wall
  const xm = (xi + xo) / 2;
  const L = N * UW;
  const cz = (Z0 + Z1) / 2;
  const mud = P.tsuchikabe;
  const board = P.sugiBoard;
  const dark = tint(P.sugiBoard, -0.12);
  const f = side > 0 ? '-x' : '+x';
  const fo = side > 0 ? '+x' : '-x';

  // ---- thin walls: the back, the ends and the party walls; the front is posts, doors and boards
  const H = open ? CUT : EAVE;
  b.box(0.09, H, L, mud, { at: [xo, 0, cz] });
  for (let i = 0; i <= N; i++) {
    const z = Z0 + i * UW;
    const end = i === 0 || i === N;
    b.box(UD, H, 0.08, mud, { at: [xm, 0, z] });
    if (end && !open) soup(b, [xi, EAVE, z, xo, EAVE, z, xm, EAVE + RISE, z], mud);
  }
  boxes(b, Array.from({ length: N + 1 }, (_, i): BoxSpec => [xi, 0, Z0 + i * UW, 0.13, EAVE, 0.13]), dark);
  b.box(0.12, 0.16, L, dark, { at: [xi, 1.95, cz] });
  b.box(0.06, EAVE - 2.1, L, mud, { at: [xi, 2.1, cz] });
  // boarded weather skirts to the back and the street end
  b.box(0.13, CUT, L + 0.04, board, { at: [xo, 0, cz] });
  b.box(UD + 0.1, CUT, 0.14, board, { at: [xm, 0, Z1] });

  for (let i = 0; i < N; i++) {
    const zc = Z0 + (i + 0.5) * UW;
    // the door (one paper leaf with a boarded foot) and beside it the kitchen window over a boarded front
    b.lattice(0.95, 1.85, dark, { at: [xi, 0.08, zc + 0.62], facing: f, preset: 'shoji', cells: [3, 5], lower: 0.3 });
    b.box(0.07, 1.05, 1.45, board, { at: [xi, 0, zc - 0.6] });
    b.lattice(1.35, 0.85, dark, { at: [xi, 1.08, zc - 0.6], facing: f, pattern: 'bars', cells: [8, 1], backing: P.black });
    if (!open) b.panel(0.8, 0.6, dark, { at: [xo, 1.25, zc], facing: fo, depth: 0.05 });
    if (open) {
      // earth floor and stove by the door, a board step, then the one mat room of 4½ mats
      const fx = (u: number) => side * (ALLEY + u);
      b.box(2.45, 0.32, UW - 0.1, P.hinokiAged, { at: [fx(2.3), 0, zc] });
      b.box(2.2, 0.05, UW - 0.3, P.tatami, { at: [fx(2.4), 0.32, zc], jitter: false });
      boxes(b, [[fx(2.4), 0.36, zc, 2.2, 0.02, 0.05], [fx(1.7), 0.36, zc, 0.05, 0.02, UW - 0.3]], P.norenIndigo);
      b.box(0.6, 0.45, 0.85, P.tsuchikabe, { at: [fx(0.55), 0, zc - 0.75] });
      b.loose(() => { b.cyl(0.19, 0.18, P.black, { at: [fx(0.55), 0.45, zc - 0.75], segs: 7 }); });
      b.loose(() => { b.cyl(0.26, 0.5, P.hinokiAged, { at: [fx(0.45), 0, zc - 0.05], segs: 7 }); });
      b.loose(() => { b.box(0.7, 0.35, 1.0, i % 2 ? P.norenIndigo : P.norenBrown, { at: [fx(3.1), 0.37, zc + 0.7] }); });
      b.loose(() => { b.box(0.4, 0.6, 0.7, P.sugiBoard, { at: [fx(3.2), 0.37, zc - 0.85] }); });
    }
  }
  // tubs and pots under the eaves
  b.loose(() => { boxes(b, [0, 2, 3].map((i) => [side * (ALLEY - 0.25), 0, Z0 + i * UW + 0.35, 0.3, 0.45, 0.35]), P.hinokiAged); });
}

/** The roof of a row: boards held down by poles and stones, the eaves nearly meeting over the alley. */
function rowRoof(b: Builder, side: 1 | -1): void {
  const xm = side * (ALLEY + UD / 2);
  const L = N * UW;
  const cz = (Z0 + Z1) / 2;
  const dark = tint(P.sugiBoard, -0.12);
  const pole = tint(P.reed, -0.06);
  const roof = tint(P.kokera, side * 0.02);
  b.group({ at: [xm, 0, cz], rotY: Math.PI / 2 }, () => {
    const x0 = -L / 2 - 0.3, x1 = L / 2 + 0.3;
    const h = UD / 2, ov = 0.55, k = RISE / h;
    for (const s of [1, -1]) {
      slope(b, x0, x1, 0, EAVE + RISE, s * (h + ov), EAVE - ov * k, roof, { thick: 0.07, lines: 0.62, lineColor: tint(P.kokera, -0.08) });
      for (const u of [0.45, 1.25, 2.05]) {
        const y = EAVE + RISE - u * k + 0.1;
        b.beam([x0, y + 0.05, s * u], [x1, y + 0.05, s * u], 0.07, 0.07, pole, { jitter: false });
        const st: BoxSpec[] = [];
        for (let i = 0; i < 8; i++) st.push([x0 + 0.9 + i * 1.8 + (u > 1 ? 0.5 : 0) + b.range(-0.2, 0.2), y + 0.02, s * (u - 0.13), 0.28, 0.16, 0.2]);
        boxes(b, st, P.ishigaki);
      }
    }
    b.box(L + 0.6, 0.09, 0.34, dark, { at: [0, EAVE + RISE + 0.06, 0] });
  });
}

export const backTenement: BuildingDef = {
  id: 'back-tenement',
  name: 'Back-alley tenement',
  style: 'Edo, townspeople’s lodging',
  date: 'c. 1700',
  summary:
    'Behind the shops of a merchants’ street a landlord could fill the ground with rented rooms (ura-nagaya, “back long house”) for porters, pedlars, day labourers and widows. ' +
    'Each dwelling here is about 2.7 by 3.6 m: an earth floor with a stove by the door, one room of four and a half mats, thin earth walls to the neighbours, and no garden, bath or privy of its own. ' +
    'Ten households share a well, a privy, a rubbish pit and a small shrine. ' +
    'Such tenements are known best from Edo and Osaka, where a large part of the townspeople lived in them. In a town of this size there were fewer; none is preserved here, and this one is a reconstruction.',
  materials: ['thin cedar posts and boards', 'earth walls', 'board roof with bamboo poles and stones', 'paper-covered sliding doors'],
  lookFor: [
    { label: 'Gutter boards', note: 'The drain of ten kitchens runs down the middle of the alley under loose planks.', at: [0, 0.15, 4.5] },
    { label: 'One door, one window', note: 'Each household has a front 2.7 m wide: a sliding door of paper over boards, and a barred opening above the stove to let out the smoke.', at: [-1.2, 1.6, 6.0] },
    { label: 'Shared well', note: 'The place where water was drawn, rice washed and news exchanged; in Japanese, gossip is still “a meeting at the well’s edge”.', at: [2.6, 1.0, -7.0] },
    { label: 'Shared privy', note: 'A half-height door and one or two stalls for everyone. The landlord sold the contents to farmers as manure.', at: [-3.6, 1.5, -6.7] },
    { label: 'Inari shrine', note: 'A miniature shrine with a red torii at the end of the alley, kept by the tenants.', at: [0.0, 1.2, -7.9] },
  ],
  build(b) {
    const dark = tint(P.sugiBoard, -0.12);
    // ---- the ground: trodden earth, the gutter with its planks
    patch(b, -8.6, 8.6, -8.8, 8.9, P.earth, 0.025);
    b.box(0.5, 0.06, 15.4, P.black, { at: [0, 0, 1.0], jitter: false });
    boxes(b, Array.from({ length: 11 }, (_, i): BoxSpec => [i % 3 === 1 ? 0.03 : -0.02, 0.03, 8.0 - i * 1.32, 0.42, 0.06, 1.2]), P.sugiBoard);

    // ---- the wicket gate from the street
    boxes(b, [[-1.05, 0, 8.4, 0.14, 2.3, 0.14], [1.05, 0, 8.4, 0.14, 2.3, 0.14], [0, 2.1, 8.4, 2.5, 0.16, 0.16]], dark);
    slope(b, -1.4, 1.4, 8.4, 2.5, 8.85, 2.3, P.sugiBoard, { thick: 0.06 });
    slope(b, -1.4, 1.4, 8.4, 2.5, 7.95, 2.3, P.sugiBoard, { thick: 0.06 });
    // the tenants' name boards and trades over the gate: blank slips of wood
    boxes(b, [-0.7, -0.35, 0, 0.35, 0.7].map((x, i) => [x, 1.72 - (i % 2) * 0.05, 8.5, 0.2, 0.42, 0.03]), P.hinoki);

    row(b, 1);
    row(b, -1);

    // ---- the shared end: well, privy, rubbish pit, shrine
    b.box(1.15, 0.7, 1.15, P.sugiBoard, { at: [2.6, 0, -7.0] });
    b.box(0.9, 0.04, 0.9, P.black, { at: [2.6, 0.69, -7.0], jitter: false });
    boxes(b, [[2.6, 0.06, -5.95, 1.7, 0.06, 0.8]], P.ishigaki);
    b.beam([3.25, 0, -7.0], [3.25, 2.3, -7.0], 0.12, 0.12, dark);
    b.beam([1.95, 0, -7.0], [1.95, 2.3, -7.0], 0.12, 0.12, dark);
    b.beam([1.8, 2.25, -7.0], [3.4, 2.25, -7.0], 0.12, 0.12, dark);
    b.beam([2.6, 2.25, -7.0], [2.6, 0.95, -7.0], 0.03, 0.03, P.thatchOld, { jitter: false });
    b.cyl(0.17, 0.28, P.hinoki, { at: [2.6, 0.8, -7.0], segs: 7 });
    for (const x of [1.4, 3.9]) b.cyl(0.32, 0.4, P.hinokiAged, { at: [x, 0, -5.9 - (x > 3 ? 1.6 : 0)], segs: 8 });
    // the privy: two stalls with half doors
    b.box(2.2, 1.95, 1.3, P.sugiBoard, { at: [-3.6, 0, -7.4] });
    boxes(b, [[-4.1, 0.95, -6.73, 0.7, 0.85, 0.02], [-3.1, 0.95, -6.73, 0.7, 0.85, 0.02]], P.black);
    boxes(b, [[-4.1, 0.1, -6.7, 0.75, 0.85, 0.06], [-3.1, 0.1, -6.7, 0.75, 0.85, 0.06]], dark);
    slope(b, -4.9, -2.3, -8.3, 2.3, -6.4, 1.95, P.kokera, { thick: 0.07, lines: 0.6 });
    // the rubbish pit, boxed with boards
    for (const [w, d, x, z] of [[1.5, 0.07, -1.55, -6.3], [1.5, 0.07, -1.55, -5.75], [0.07, 0.55, -2.3, -6.02], [0.07, 0.55, -0.8, -6.02]]) b.box(w, 0.5, d, dark, { at: [x, 0, z] });
    b.box(1.4, 0.3, 0.5, P.mud, { at: [-1.55, 0, -6.02] });
    // the little shrine
    b.torii(0.85, 1.35, P.shuNuri, { at: [0, 0, -7.2], style: 'shinmei' });
    b.box(0.8, 0.5, 0.7, P.ishigaki, { at: [0, 0, -8.2] });
    b.box(0.6, 0.6, 0.5, P.hinokiAged, { at: [0, 0.5, -8.2] });
    b.panel(0.36, 0.42, P.shojiPaper, { at: [0, 0.58, -7.95], facing: '+z', depth: 0.01 });
    b.gable(0.75, 0.75, 0.32, P.kokera, { at: [0, 1.1, -8.2], ridge: 'x', overhang: 0.15, thick: 0.06 });

    // ---- outside the rows: strips of yard with washing and firewood, and the neighbours' fences
    for (const s of [-1, 1]) {
      washing(b, [s * 6.5, 2.0, -3.6], [s * 6.5, 2.0, 1.4], 6, [P.norenIndigo, P.shikkuiAged, P.norenBrown, P.totanBlue]);
      boxes(b, [[s * 6.5, 0, -3.6, 0.09, 2.05, 0.09], [s * 6.5, 0, 1.4, 0.09, 2.05, 0.09]], P.oakSilver);
      // split firewood stacked under the back eave
      b.loose(() => { for (let i = 0; i < 4; i++) b.box(0.5, 0.21, 1.9 - i * 0.12, i % 2 ? P.oak : P.cedarShake, { at: [s * 5.25, 0.05 + i * 0.22, 5.4] }); });
      b.box(0.07, 1.6, 17.2, P.sugiBoard, { at: [s * 8.4, 0, 0.1] });
      boxes(b, Array.from({ length: 8 }, (_, i): BoxSpec => [s * 8.32, 0, -8.3 + i * 2.4, 0.1, 1.7, 0.1]), dark);
    }
    b.box(16.8, 1.6, 0.07, P.sugiBoard, { at: [0, 0, -8.75] });
    // the roofs last, so that opening up the right-hand row shifts nothing else
    rowRoof(b, -1);
    if (!b.cutaway) rowRoof(b, 1);

    b.collider(UD, N * UW, { at: [ALLEY + UD / 2, 0, (Z0 + Z1) / 2] });
    b.collider(UD, N * UW, { at: [-ALLEY - UD / 2, 0, (Z0 + Z1) / 2] });
    b.collider(2.2, 1.3, { at: [-3.6, 0, -7.4] });
    b.collider(1.2, 1.2, { at: [2.6, 0, -7.0] });
  },
};
