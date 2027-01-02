import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { D, Q, carpets, domedMosque, grave, lampRing, mihrab, minbar, washing } from './shared';

export const domedMosqueStage: BuildingDef = {
  id: 'domed-mosque',
  name: 'One dome on a square',
  style: 'Classical Ottoman, provincial',
  date: 'about 1580',
  summary:
    'The town mosque in the form that the sultans’ architects had settled in Istanbul and Edirne: a cube, one dome, a porch of three small domes and a thin round minaret. The hall is 11 metres square outside, and no post stands in it. ' +
    'In each corner the wall leans in to make eight sides of four, and the dome rests on those. The walls are squared soft limestone with bands of brick, a habit of the Byzantine masons of this country. The domes are covered with tiles, for lead was dear: Evliya says in 1668 that the mosque in the market of Corinth had no lead on its roof.',
  materials: ['soft local limestone', 'bands of brick', 'clay tiles on the domes', 'reused marble columns', 'lead on the minaret'],
  modelledOn:
    'The old mosque on the main square of Nafplio, now called the Trianon, put in the late 16th century or shortly before 1667. Its square hall, eight-sided drum, tiled domes and three-arched porch are followed, at sizes of our own. The minaret stands on the right of the porch, as it does at the small domed mosque on Acrocorinth, which was largely renewed after 1715; the shape of the lost minaret at Nafplio is not known. The dates of 1687 and 1715 are those of Nafplio.',
  influences: ['sinan-dome'],
  lookFor: [
    { label: 'Single dome', note: 'It covers the whole hall. The rows of tiles run up to the crown.', at: [-2.6, 9.6, -0.6] },
    { label: 'Eight-sided drum', note: 'The step between the square walls and the round dome, with small windows.', at: [-2.4, 6.9, 1.9] },
    { label: 'Porch of three domes', note: 'Latecomers pray here. Its arches stand on four reused columns.', at: [-1.775, 3.4, 6] },
    { label: 'Minaret', note: 'The man who calls to prayer climbs a winding stair inside to the balcony.', at: [6.45, 6.8, 2.1] },
    { label: 'Prayer niche', note: 'The mihrab, in the wall towards Mecca. The stepped pulpit stands on its right.', at: [0, 3, -7.2] },
  ],
  revisions: [
    { year: 1687, note: 'Venice takes the Morea. The mosque becomes a Catholic church of Saint Anthony of Padua, given at Nafplio by the commander Francesco Morosini to Franciscan friars. Some side windows are walled up. The minaret is shown cut down, which is assumed.' },
    { year: 1715, note: 'The Ottomans return and the building is a mosque again. It is given a new minaret. The look of this second tower is assumed.' },
    { year: 1822, note: 'The mosque is out of use. At Nafplio a charitable society took over the building about 1823 for the poor and for orphans, and taught children in it. The broken minaret is assumed.' },
  ],
  build(b) {
    const church = b.since(1687) && !b.since(1715), empty = b.since(1822), use = empty ? 'empty' : church ? 'church' : 'mosque', FL = D.FL;
    domedMosque(b, { use, minaret: empty ? 'broken' : church ? 'cut' : b.since(1715) ? 'second' : 'first', blocked: b.since(1687), porch: null });
    if (b.cutaway) {
      const zq = D.B + D.T + 0.05;
      mihrab(b, [0, FL, zq], 2.2, 3.3, tint(P.marble, -0.02), mix(P.egyptianBlue, P.stucco, church ? 0.7 : 0.3));
      if (!church) {
        if (!empty) carpets(b, -4.3, 4.3, zq + 0.6, D.F - D.T - 0.4, FL + 0.02);
        minbar(b, [2.55, FL, zq], 1, 1.75, 2.1, tint(P.marble, -0.04));
        if (!empty) lampRing(b, 1.5, [0, FL + 2.7, D.ZC], 6.6);
      } else {
        b.box(4, 0.2, 2.2, tint(P.citadelStone, 0.08), { at: [0, FL, zq + 1.5], ...Q });
        b.box(2, 1, 0.8, P.marble, { at: [0, FL + 0.2, zq + 1.1], ...Q });
        b.box(2.2, 0.06, 0.95, P.white, { at: [0, FL + 1.2, zq + 1.1], ...Q });
        b.loose(() => {
          b.box(0.07, 0.9, 0.07, P.gold, { at: [0, FL + 1.26, zq + 0.9], ...Q });
          b.box(0.5, 0.07, 0.068, P.gold, { at: [0, FL + 1.8, zq + 0.9], ...Q });
          for (const x of [-0.7, 0.7]) { b.cyl(0.04, 0.55, P.gold, { at: [x, FL + 1.26, zq + 1], segs: 6, ...Q }); b.cyl(0.03, 0.12, P.windowLit, { at: [x, FL + 1.81, zq + 1], segs: 5, ...Q }); }
          for (const z of [-2.6, -1.3, 0]) for (const s of [-1, 1]) b.box(2.6, 0.45, 0.32, P.oak, { at: [s * 1.95, FL, z], ...Q });
        });
      }
      b.loose(() => { if (empty) for (const [x, z] of [[-3, -2], [-3, -0.4], [-1.2, -2.2], [-1.2, -0.6]]) { b.box(0.8, 0.18, 1.35, P.reed, { at: [x, FL, z], ...Q }); b.box(0.75, 0.07, 0.8, mix(P.oakSilver, P.frescoRed, 0.35), { at: [x, FL + 0.18, z + 0.2], ...Q }); } });
      if (!church) b.box(3.4, 0.12, 1.5, P.oak, { at: [-2.7, FL + 2.5, D.F - D.T - 0.8], ...Q });
      if (!church) for (const x of [-4.2, -2.7, -1.15]) b.box(0.14, 2.5, 0.14, P.oak, { at: [x, FL, D.F - D.T - 1.45], ...Q });
      if (!church) b.box(3.4, 0.7, 0.07, tint(P.oak, 0.05), { at: [-2.7, FL + 2.62, D.F - D.T - 1.52], ...Q });
    }
    // ---- the yard: washing place, graves, a tree and paving
    b.box(4.4, 0.07, 4.4, tint(P.citadelStone, 0.05), { at: [0, 0, 9.2], ...Q });
    washing(b, [-6.3, 0, 9.3], 1, true);
    for (const [z, h] of [[-8.4, 1.1], [-6.9, 0.85], [-4.2, 1.2], [-2.7, 0.95]]) grave(b, [8.5, 0, z], Math.PI / 4, h);
    b.tree(9, { at: [8.7, 0, -10.8], kind: 'cypress' });
    b.tree(7.5, { at: [-8.6, 0, -10.6], kind: 'cypress' });
    b.collider(2.1, 2.1, { at: [-6.3, 0, 9.3] });
    if (!empty) b.light([0, D.FL, 5], 2.4, 0xffc890);
  },
};
