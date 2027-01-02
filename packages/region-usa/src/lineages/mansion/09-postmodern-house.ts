import { P, car, mix, tint, type BuildingDef } from '@ah/kit';
import { shadeTree } from '../../thin';
import { flat, onFace, quads, sash, type Pt } from './shared';

export const postmodernHouse: BuildingDef = {
  id: 'postmodern-house',
  name: 'Postmodern house',
  style: 'Postmodern',
  date: 'c. 1964',
  summary:
    'An architect builds a small house for his mother and makes it an argument. After thirty years of flat roofs and glass boxes it has the oldest sign of a house there is, a pitched gable, but drawn so big that it becomes a billboard, and split down the middle. ' +
    'A broad chimney rises through the gap, an arch is drawn in mouldings over the door though nothing rests on it, and the windows are placed where the rooms need them, a long strip on one side and squares on the other, so the front is symmetrical and not symmetrical at once. ' +
    'Its message, that buildings may be ambiguous, witty and full of memories, went round the world as Postmodernism. It is much smaller than the mansions before it: the richest household now spends its money on ideas.',
  materials: ['timber frame', 'painted stucco', 'asphalt shingles', 'wood windows'],
  modelledOn:
    'The Vanna Venturi House, Chestnut Hill, Philadelphia (Robert Venturi, for his mother, designed from 1959, built 1962 to 1964): the split gable on the long front, the chimney rising through the split, the applied arch and lintel over the recessed entrance, the strip window on one side and square windows on the other, and the soft green paint it was given after a first coat of taupe grey. Proportions approximate; the back and the garden are simplified',
  influences: ['postmodernism'],
  lookFor: [
    { label: 'Split gable', note: 'One wide gable, like a child’s drawing of a house, cut down the middle by a slot over the door.', at: [0, 8.0, 5.0] },
    { label: 'Big chimney', note: 'A chimney as broad as the slot it rises through, out of scale on purpose.', at: [0, 9.6, 3.0] },
    { label: 'Applied arch', note: 'An arch drawn in a thin moulding above the flat lintel of the entrance. It carries nothing: it is a sign.', at: [-1.2, 4.35, 5.35] },
    { label: 'Strip window', note: 'A long horizontal window of five panes for the kitchen, the modernist’s window, set beside old-fashioned squares.', at: [4.4, 1.9, 5.35] },
    { label: 'Square windows', note: 'Windows like holes cut in a cardboard house, sized for the bedroom and bathroom behind them.', at: [-4.6, 2.2, 5.35] },
  ],
  build(b) {
    const green = b.pick([mix(P.cladGreen, P.white, 0.55), mix(P.cladGreen, P.cream, 0.5), mix(P.olive, P.white, 0.45)]);
    const trim = tint(green, 0.06);
    const roofC = P.asphaltShingle;
    const frame = P.white;

    const W = 15.0;
    const D = 8.4;
    const zc = 0.6;
    const zf = zc + D / 2; // 4.8
    const zb = zc - D / 2;
    const eave = 3.4;
    const peak = 8.6;
    const rise = peak - eave;
    const gap = 1.0;

    // ---- the body and its roof
    b.box(W, eave, D, green, { at: [0, 0, zc] });
    b.box(W + 0.1, 0.25, D + 0.1, tint(green, -0.12), { at: [0, 0, zc] });
    b.gable(W, D + 0.6, rise, roofC, { at: [0, eave, zc], ridge: 'x', overhang: 0.25, wall: green });

    // ---- the front: a screen wall with the split gable, standing a little proud of the house
    const sz = zf + 0.35;
    const t = 0.3;
    const half = W / 2 + 0.3;
    for (const s of [-1, 1] as const) {
      // each half of the front, minus the entrance opening
      const x0 = s * gap / 2;
      const open = 1.5; // half-width of the entrance opening
      const pts: Pt[] = s > 0
        ? [[x0, 3.15], [open, 3.15], [open, 0], [half, 0], [half, eave], [x0, eave + rise * (1 - gap / 2 / half)]]
        : [[-half, 0], [-open, 0], [-open, 3.15], [x0, 3.15], [x0, eave + rise * (1 - gap / 2 / half)], [-half, eave]];
      b.extrude(pts, t, green, { at: [0, 0, sz] });
    }
    // the band under the opening's head, and the entrance recess behind it
    b.box(3.0, 0.4, t, green, { at: [0, 2.75, sz] });
    b.box(3.0, 2.75, 0.4, tint(green, -0.18), { at: [0, 0, zf - 0.2] });
    b.box(1.0, 2.2, 0.06, P.doorBlack, { at: [0.8, 0, zf + 0.02] });
    b.box(3.0, 0.05, sz - zf + 0.3, P.concrete, { at: [0, 0, zf + (sz - zf) / 2] });

    // ---- the mouldings: lintel, applied arch (cut by the slot) and a thin cornice line
    const fz = sz + t / 2;
    onFace(b, '+z', [0, 0, fz], () => {
      quads(b, [[-2.6, 3.15, -gap / 2, 3.33], [gap / 2, 3.15, 2.6, 3.33]], 0.03, trim);
      const R = 2.3;
      for (const s of [-1, 1]) {
        const outer: Pt[] = [];
        const inner: Pt[] = [];
        const a1 = Math.acos(gap / 2 / R);
        for (let i = 0; i <= 10; i++) {
          const a = s > 0 ? (i / 10) * a1 : Math.PI - (i / 10) * a1;
          outer.push([Math.cos(a) * R, 3.33 + Math.sin(a) * R * 0.55]);
          inner.push([Math.cos(a) * (R - 0.16), 3.33 + Math.sin(a) * (R - 0.16) * 0.55]);
        }
        const pts = [...outer, ...inner.reverse()];
        flat(b, s > 0 ? pts : pts.reverse(), 0.03, trim);
      }
      // windows: a strip of five panes on one side, two squares on the other
      sash(b, 4.4, 1.35, 4.2, 1.05, { bars: [5, 1], frame, border: 0.08 });
      sash(b, -4.6, 1.5, 1.4, 1.4, { bars: [2, 2], frame, border: 0.08 });
      sash(b, -2.6, 2.0, 0.75, 0.75, { bars: [1, 1], frame, border: 0.07 });
    });
    // the screen's sloping tops carry a thin coping, and the gap shows the dark recess behind
    for (const s of [-1, 1]) {
      b.beam([s * half, eave + 0.05, fz - 0.15], [s * gap / 2, eave + rise * (1 - gap / 2 / half) + 0.05, fz - 0.15], 0.1, t + 0.06, trim, { jitter: false });
    }
    b.box(gap, peak - 3.33, 0.1, tint(green, -0.25), { at: [0, 3.33, sz - 0.35] });

    // ---- the chimney, rising through the slot
    b.box(2.2, peak + 1.6, 1.2, green, { at: [0, 0, zf - 1.5] });
    b.box(2.4, 0.18, 1.4, trim, { at: [0, peak + 1.6, zf - 1.5] });

    // ---- the sides: a square window or two, plainly cut
    for (const s of [-1, 1] as const) {
      onFace(b, s > 0 ? '+x' : '-x', [s * W / 2, 0, zc], () => {
        sash(b, s > 0 ? 1.6 : -1.2, 1.1, 1.2, 1.4, { bars: [2, 2], frame, border: 0.08 });
        sash(b, 0, eave + 0.9, 0.9, 0.9, { bars: [1, 1], frame, border: 0.07 });
      });
    }
    // ---- the back: a big lunette in the upper room, a terrace door and windows below
    const lz = zb - 0.02;
    b.box(5.0, 2.4, 2.2, green, { at: [0, eave, zb + 1.1] });
    b.shed(5.0, 2.2, 0.6, roofC, { at: [0, eave + 2.4, zb + 1.1], high: '+z' });
    onFace(b, '-z', [0, 0, lz], () => {
      const lun: Pt[] = [];
      for (let i = 0; i <= 10; i++) {
        const a = Math.PI - (i / 10) * Math.PI;
        lun.push([Math.cos(a) * 1.8, eave + 0.3 + Math.sin(a) * 1.8]);
      }
      flat(b, [[-1.95, eave + 0.15], ...lun.map(([x, y]) => [x * 1.08, eave + 0.15 + (y - eave - 0.3) * 1.08] as Pt), [1.95, eave + 0.15]], 0.04, frame);
      flat(b, lun, 0.06, P.windowDark);
      quads(b, [[-0.03, eave + 0.3, 0.03, eave + 2.1]], 0.07, frame);
      sash(b, -4.0, 0.9, 2.2, 1.6, { bars: [3, 1], frame, border: 0.08 });
      b.box(1.8, 2.3, 0.06, P.glassDark, { at: [1.6, 0, 0.03], mat: 'glass' });
      sash(b, 5.0, 1.2, 1.0, 1.0, { bars: [1, 1], frame, border: 0.07 });
    });

    // ---- the garden: a lawn, a gravel drive with the family car, a few old trees
    b.box(3.0, 0.05, 8.0, P.gravel, { at: [-8.9, 0, 9.4] });
    b.box(4.4, 0.05, 3.6, P.gravel, { at: [-8.2, 0, 3.4] });
    b.box(1.4, 0.05, 13.4 - sz, P.paving, { at: [0, 0, (13.4 + sz) / 2 + 0.2] });
    car(b, 'sixties', b.pick([P.cladBlue, P.cream, P.cladRed]), [-8.4, 0, 3.6], Math.PI);
    shadeTree(b, 9, { at: [9.6, 0, -0.6], kind: 'round', color: P.leafDark });
    shadeTree(b, 9, { at: [-9.6, 0, -9.4], kind: 'round' });
    shadeTree(b, 9, { at: [9.0, 0, -8.0], kind: 'conifer' });
    shadeTree(b, 1.6, { at: [-6.6, 0, 6.0], kind: 'bush', color: P.hedge });
    b.collider(W + 0.6, D + 1.0, { at: [0, 0, zc + 0.3] });
  },
};
