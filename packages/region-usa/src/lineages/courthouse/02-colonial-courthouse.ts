import { P, mix, tint, type BuildingDef, type Facing } from '@ah/kit';
import { Flat, sash, steps, type V3 } from './helpers';

/** The block: x -W/2..W/2, z -D/2..D/2, a stone water table, two storeys and a hipped roof. */
const W = 12;
const D = 9;
const BASE = 0.6;
const F2 = 4.6;
const TOP = 8.0;
const CORN = 0.45;
const RISE = 3.0;
const EAVES = TOP + CORN;
/** The cupola: base on the roof, an open belfry, a bell-cast cap. */
const CUP = { base: EAVES + RISE - 1.0, w: 2.2 };
const BELFRY = CUP.base + 1.4;
const BELL_H = 2.0;

export const colonialCourthouse: BuildingDef = {
  id: 'colonial-courthouse',
  name: 'Colonial county courthouse',
  style: 'Georgian',
  date: '1766',
  summary:
    'When the county is set off, the proprietors give it the middle of the square for its courthouse, as in York, Lancaster and Easton. ' +
    'It is a plain Georgian box of brick laid in Flemish bond, taken from English pattern books: five bays of small-paned sash windows, a pedimented doorway, a hipped roof and a cupola with the court bell. ' +
    'The courtroom fills the ground floor, with the judges’ bench at the back; the jury and the county commissioners meet in rooms upstairs. Outside stand the pillory and the whipping post, for punishment was public. ' +
    'On 8 July 1776 the Declaration of Independence was read to the people of Easton from the steps of a courthouse like this one, on the same day as the readings in Philadelphia and Trenton, among the first anywhere.',
  materials: ['red brick in Flemish bond', 'limestone water table and belt course', 'cedar shingles', 'painted sash windows'],
  lookFor: [
    { label: 'Cupola and bell', note: 'An open lantern on the roof holds the bell that rang to open the court and to call the town together.', at: [0, BELFRY + 1.0, CUP.w / 2 + 0.2] },
    { label: 'Twelve-over-twelve sashes', note: 'Each window has two sliding sashes of twelve small panes: glass came in small, costly pieces.', at: [-4.6, BASE + 1.6, D / 2 + 0.15] },
    { label: 'Pedimented doorway', note: 'A small triangular pediment over the door, the one piece of classical ornament on the front.', at: [0, BASE + 2.9, D / 2 + 0.35] },
    { label: 'Courthouse steps', note: 'Proclamations, sales and the Declaration of Independence were read to the crowd from these steps.', at: [0, 0.6, D / 2 + 1.2] },
    { label: 'Pillory and whipping post', note: 'Offenders were locked by neck and wrists in the pillory, or tied to the post and flogged, in front of the whole town.', at: [-7.0, 2.3, 4.6] },
  ],
  modelledOn:
    'The colonial courthouses in the centre squares of York (1754 to 1756, demolished 1841) and Easton (1765, demolished 1862), from whose steps Robert Levers read the Declaration on 8 July 1776; generic in its details',
  influences: ['penn-grid', 'georgian-pattern-books'],
  build(b) {
    const brick = tint(P.brickRed, b.range(-0.03, 0.02));
    const stone = P.indianaLimestone;
    const lime = mix(P.limestone, P.fieldstone, 0.35);
    const f = new Flat(b);

    // ---------------------------------------------------------- the block
    b.box(W + 0.2, BASE, D + 0.2, lime);
    b.box(W, TOP - BASE, D, brick, { at: [0, BASE, 0] });
    b.box(W + 0.14, 0.22, D + 0.14, stone, { at: [0, F2 - 0.1, 0], jitter: false }); // belt course
    b.box(W + 0.5, CORN, D + 0.5, P.white, { at: [0, TOP, 0] }); // modillion cornice
    b.box(W + 0.2, 0.16, D + 0.2, tint(P.white, -0.08), { at: [0, TOP - 0.16, 0], jitter: false });
    b.hip(W + 0.4, D + 0.4, RISE, P.cedarShake, { at: [0, EAVES, 0], overhang: 0.1 });
    for (const s of [-1, 1]) b.chimney(1.0, 1.9, 0.7, brick, { at: [s * 3.6, EAVES + RISE * 0.55, -1.0] });

    // windows: twelve-over-twelve below, nine-over-nine above, rubbed-brick flat arches over them
    const arch = tint(brick, 0.08);
    const win = (at: V3, fc: Facing, low: boolean) => {
      if (low) sash(f, [at[0], BASE + 0.85, at[2]], fc, 1.1, 2.3, { bars: [3, 8], sill: stone, lintel: arch });
      else sash(f, [at[0], F2 + 0.7, at[2]], fc, 1.1, 1.85, { bars: [3, 6], sill: stone, lintel: arch });
    };
    for (const x of [-4.6, -2.3, 0, 2.3, 4.6]) {
      if (x !== 0) win([x, 0, D / 2], '+z', true);
      win([x, 0, D / 2], '+z', false);
      if (x !== 0) win([x, 0, -D / 2], '-z', true);
      win([x, 0, -D / 2], '-z', false);
    }
    for (const s of [-1, 1])
      for (const z of [-2.6, 0, 2.6]) {
        win([s * (W / 2), 0, z], s > 0 ? '+x' : '-x', true);
        win([s * (W / 2), 0, z], s > 0 ? '+x' : '-x', false);
      }

    // the front door: six-panelled, a transom light, pilasters and a pediment
    const fz = D / 2;
    b.panel(1.2, 2.3, P.doorGreen, { at: [0, BASE, fz], facing: '+z', depth: 0.08 });
    sash(f, [0, BASE + 2.35, fz + 0.06], '+z', 1.2, 0.45, { bars: [4, 1] });
    for (const s of [-1, 1]) b.box(0.22, 2.9, 0.16, P.white, { at: [s * 0.78, BASE, fz + 0.08], jitter: false });
    b.box(2.0, 0.22, 0.3, P.white, { at: [0, BASE + 2.9, fz + 0.12], jitter: false });
    b.extrude([[-1.05, 0], [1.05, 0], [0, 0.55]], 0.3, P.white, { at: [0, BASE + 3.12, fz + 0.12], jitter: false });
    // the back door, plainer
    b.panel(1.1, 2.2, P.doorGreen, { at: [0, BASE, -fz], facing: '-z', depth: 0.08 });
    b.panel(1.5, 0.25, stone, { at: [0, BASE + 2.25, -fz], facing: '-z', depth: 0.1 });

    // the steps: a stone landing and a short flight, where the crowd was addressed
    b.box(3.4, BASE, 1.0, lime, { at: [0, 0, fz + 0.5] });
    b.deck(3.4, 1.0, BASE, { at: [0, 0, fz + 0.5] });
    steps(b, 3.4, BASE * 0.66, 0.8, 2, lime, [0, 0, fz + 1.4]);
    for (const s of [-1, 1]) {
      // iron handrails
      b.beam([s * 1.6, BASE + 0.9, fz + 0.05], [s * 1.6, BASE + 0.9, fz + 1.0], 0.05, 0.05, P.castIron);
      b.beam([s * 1.6, BASE + 0.9, fz + 1.0], [s * 1.6, 0.9, fz + 1.8], 0.05, 0.05, P.castIron);
      b.box(0.05, BASE + 0.9, 0.05, P.castIron, { at: [s * 1.6, 0, fz + 1.0], jitter: false });
      b.box(0.05, 0.9, 0.05, P.castIron, { at: [s * 1.6, 0, fz + 1.8], jitter: false });
    }
    steps(b, 2.0, BASE, 0.9, 3, lime, [0, 0, -fz - 0.45], Math.PI);

    // ---------------------------------------------------------- the cupola
    const cw = CUP.w;
    b.box(cw, BELFRY - CUP.base, cw, P.white, { at: [0, CUP.base, 0] });
    b.box(cw + 0.3, 0.18, cw + 0.3, P.white, { at: [0, BELFRY - 0.18, 0], jitter: false });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.22, BELL_H, 0.22, P.white, { at: [sx * (cw / 2 - 0.15), BELFRY, sz * (cw / 2 - 0.15)], jitter: false });
    // arched openings: a white arch board across each face
    for (const fc of ['+z', '-z', '+x', '-x'] as Facing[]) {
      const a = fc === '+z' ? 0 : fc === '-z' ? Math.PI : fc === '+x' ? Math.PI / 2 : -Math.PI / 2;
      f.poly(P.white, [Math.sin(a) * (cw / 2 - 0.05), BELFRY + BELL_H - 0.55, Math.cos(a) * (cw / 2 - 0.05)], fc, [[-cw / 2 + 0.1, 0], [-0.75, 0], [-0.55, 0.3], [0, 0.42], [0.55, 0.3], [0.75, 0], [cw / 2 - 0.1, 0], [cw / 2 - 0.1, 0.55], [-cw / 2 + 0.1, 0.55]], 0);
      f.rect(P.white, [Math.sin(a) * (cw / 2 - 0.05), BELFRY, Math.cos(a) * (cw / 2 - 0.05)], fc, 0, 0, cw - 0.2, 0.45, 0); // the rail
    }
    b.cone(0.38, 0.55, P.bronze, { at: [0, BELFRY + 0.75, 0], segs: 8 }); // the bell
    b.box(0.08, 0.5, 0.08, P.oakDark, { at: [0, BELFRY + 1.3, 0], jitter: false });
    b.box(cw + 0.3, 0.2, cw + 0.3, P.white, { at: [0, BELFRY + BELL_H, 0] });
    // the bell-cast cap and a weathervane
    b.lathe([[cw * 0.72, 0], [cw * 0.62, 0.15], [cw * 0.45, 0.45], [cw * 0.22, 0.95], [0.08, 1.35], [0.0, 1.45]], P.cedarShake, { at: [0, BELFRY + BELL_H + 0.2, 0], segs: 4, start: Math.PI / 4 });
    const vane = BELFRY + BELL_H + 1.65;
    b.cyl(0.035, 1.3, P.iron, { at: [0, vane - 0.1, 0], segs: 4 });
    b.sphere(0.12, P.gold, { at: [0, vane + 0.3, 0], segs: 6 });
    b.extrude([[-0.45, 0], [0.35, 0], [0.5, 0.18], [0.35, 0.3], [-0.3, 0.25]], 0.04, P.gold, { at: [0, vane + 0.8, 0], rotY: 0.6, jitter: false });

    // ---------------------------------------------------------- the pillory and the whipping post
    const pw = P.oakSilver;
    b.group({ at: [-7.0, 0, 4.4] }, () => {
      b.box(1.5, 0.35, 1.5, P.oak);
      b.box(0.24, 2.3, 0.24, pw, { at: [0, 0.35, 0] });
      b.box(1.4, 0.36, 0.14, pw, { at: [0, 1.95, 0.1] });
      for (const x of [-0.45, 0, 0.45]) b.panel(x === 0 ? 0.2 : 0.13, x === 0 ? 0.2 : 0.13, P.black, { at: [x, x === 0 ? 2.03 : 2.06, 0.17], shape: 'circle', depth: 0.02 });
    });
    b.box(0.26, 2.6, 0.26, pw, { at: [7.0, 0, 4.4] });
    b.box(0.06, 0.2, 0.2, P.iron, { at: [7.0, 2.0, 4.56], jitter: false });
    f.flush();

    // ---------------------------------------------------------- colliders
    b.collider(W + 0.2, D + 0.2);
    b.collider(1.5, 1.5, { at: [-7.0, 0, 4.4] });
    b.collider(0.4, 0.4, { at: [7.0, 0, 4.4] });
  },
};
