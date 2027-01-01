import { P, tint, type BuildingDef } from '@ah/kit';
import { FL, H, Q, ROOM_E, ROOM_W, SW, XS, YR, ZC, ZS, altar, beams, bx, hall, peristyle, pot, roof, steps, wall, votive } from './shared';

/*
 * The same temple (shared.ts) in the Roman colony, with one side of its court on the south (-X), towards
 * the forum. The covered walk stood farther off than the plot allows. The inner columns, set up again at
 * the forum, are not in this model: they belong on the forum's ground.
 */
const def: BuildingDef = {
  id: 'temple-restored',
  name: 'Old temple under Rome',
  style: 'Archaic Doric, repaired in Roman times',
  date: 'c. 30 BC to AD 390',
  summary:
    'Caesar’s colonists found a temple five centuries old and kept it. In time it was given new plaster and a new roof, worn steps were mended, and covered walks were built round its court. In the first century AD they took out the columns inside the hall and set them up again as a row by the forum. Old stone was useful, and an old temple gave a new town a past.',
  materials: ['Poros limestone', 'New stucco', 'Fired clay tiles', 'Timber', 'Marble threshold'],
  modelledOn:
    'The temple of Apollo at Corinth in Roman use. Tool marks of Roman kind on the steps show repairs. The main work is put in the early first century AD; an earlier start under the first colonists is assumed. The inner columns were found re-used west of the upper forum, moved about the time of Claudius or Nero. Pausanias saw the temple about AD 160. What stood in each room, the tile colour and the look of the court are assumed.',
  influences: ['roman-colony'],
  revisions: [
    { year: 50, note: 'About the middle of the first century AD the two rows of columns inside are taken out. The roof must have been carried in a new way, here by long trusses. The columns are used again at the west end of the forum.' },
    { year: 80, note: 'Repairs after the earthquake of the 70s. New marble at the door and fresh plaster and tiles are shown. How far this temple was damaged is not known.' },
  ],
  lookFor: [
    { label: 'New roof', note: 'The old pale tiles give way to red ones here, to show the repair. The true colour of the Roman roof is not recorded.', at: [-5, 13.5, ZC + 8] },
    { label: 'Hall without columns', note: 'By about AD 60 the inner columns had been carried off. It was once thought the two rooms were joined as well. Mary Walbank argues that they stayed apart.', at: [0, 3, ROOM_E] },
    { label: 'A side of the court', note: 'Covered walks ran along the south and the north of the holy ground. One is drawn, and it is drawn too near.', at: [-13.4, 4, 4] },
    { label: 'Steps mended', note: 'Blocks low on the west and south sides were dressed with a toothed Roman chisel. The lower steps may even be a Roman addition.', at: [-11.6, 0.8, -20] },
    { label: 'Old front, new taste', note: 'Romans of the day built slimmer columns on high platforms. This heavy front must have looked very old to them.', at: [2, 6, ZC + 27] },
  ],
  build(b) {
    const cut = b.cutaway, st = tint(P.stucco, 0.02), mb = P.marble;
    steps(b, tint(P.porosStone, 0.02));
    // mended blocks in the steps
    for (const [z, l, i] of [[-24, 3.2, 0], [-18, 2.4, 1], [-11, 3, 0], [2, 2.6, 1]]) bx(b, -SW / 2 - (3 - i) * 0.4 - 0.03, -SW / 2 - (3 - i) * 0.4 + 0.2, i * 0.36, (i + 1) * 0.36 + 0.01, z - l / 2, z + l / 2, tint(P.stucco, -0.04));
    peristyle(b, st, { near: (i, k) => k === 14 || i === 5, show: [4, 14] });
    beams(b, st, cut);
    roof(b, st, P.romanTile, cut, { ornaments: 'none', field: tint(st, -0.05) });
    hall(b, st, cut, { inner: false, door: P.bronze });
    // each room has a plain base with a draped block
    for (const [z, c] of [[ZC - 1.8, P.frescoRed], [ROOM_W + 2.4, P.egyptianBlue]] as const) {
      b.box(2.6, 1.1, 1.9, mb, { at: [0, FL, z], ...Q });
      b.loose(() => {
        b.box(1.05, 2.3, 0.85, c, { at: [0, FL + 1.1, z], ...Q });
      });
    }
    altar(b, P.porosStone, 'whole');
    // ---- the covered walk on the south of the court, its back wall to the forum
    const x0 = -14.85, x1 = -12.45, za = -29, zb = 21, h = 3.7;
    bx(b, x0, x1, 0, 0.2, za, zb, tint(P.porosStone, -0.04));
    wall(b, 'z', x0 + 0.2, za, zb, 0.2, h + 0.5, 0.4, st, { foot: 0.9, footColor: P.frescoRed });
    for (let i = 0; i < 14; i++) b.orderColumn(0.24, h - 0.3, st, { at: [x1 - 0.3, 0.2, za + 0.6 + i * ((zb - za - 1.2) / 13)], age: 'hellenistic', detail: 'low', seed: i });
    bx(b, x1 - 0.55, x1 - 0.05, h - 0.1, h + 0.55, za, zb, st);
    b.tileRoof(zb - za, x1 - x0, 0.75, P.romanTile, { at: [(x0 + x1) / 2, h + 0.6, (za + zb) / 2], rotY: Math.PI / 2, form: 'shed', high: '-z', overhang: 0.12, detail: 'low', wall: st, ...Q });
    // three plain bases for gifts to the god; the paving in front
    for (const [x, z] of [[-13.7, 24], [6.8, 28.8], [-6.8, 28.8]]) { b.box(1, 1.1, 0.8, mb, { at: [x, 0, z], ...Q }); b.box(1.15, 0.12, 0.95, mb, { at: [x, 1.1, z], ...Q }); }
    b.deck(SW + 1.2, 54.4, FL, { at: [0, 0, ZC] });
    b.collider(11.8, 30, { at: [0, 0, ZC + 0.4] }).collider(8.4, 1.6, { at: [0, 0, 29.4] }).collider(0.6, 50, { at: [x0 + 0.2, 0, -4] });
    for (const x of XS) for (const s of [1, -1]) b.collider(1.7, 1.7, { at: [x, 0, ZC + s * ZS[14]] });
    for (const z of ZS.slice(1, -1)) for (const s of [1, -1]) b.collider(1.7, 1.7, { at: [s * XS[5], 0, ZC + z] });

    // ---- about 50: the inner columns go
    if (!b.since(50)) {
      const zs = [-11, -7.8, -1.2, 2.7, 6.6, 10.5].map((v) => ZC + v);
      for (const x of [-2.5, 2.5]) for (const z of zs) b.orderColumn(0.62, 5.2, st, { at: [x, FL, z], age: 'archaic', entasis: 0, detail: 'low', seed: 9 });
      for (const x of cut ? [-2.5] : [-2.5, 2.5]) {
        for (const [a, c] of [[-14, -5], [-4.2, 14.8]]) bx(b, x - 0.42, x + 0.42, FL + 5.2, FL + 5.8, ZC + a, ZC + c, st);
        for (const z of zs) b.orderColumn(0.4, H * 0.99 - 4.15, st, { at: [x, FL + 5.8, z], age: 'archaic', entasis: 0, detail: 'low', seed: 9 });
      }
    } else for (let i = 0; i < 6; i++) { // struts that make the roof beams into trusses
      const z = ZC - 16 + i * 6.4;
      for (const s of [1, -1]) b.beam([s * 4.6, YR - 0.2, z], [0, YR + 1.9, z], 0.22, 0.26, P.oakDark, Q);
      b.box(0.5, 0.12, 0.5, P.iron, { at: [0, YR - 0.68, z], ...Q });
    }
    // ---- about 80: marble at the east door, new tiles in a patch, a new red band along the hall wall
    if (b.since(80)) {
      const z = ZC + 15.2;
      for (const s of [1, -1]) b.box(0.45, 5.2, 1, mb, { at: [s * 1.5, FL, z], ...Q });
      b.box(3.9, 0.55, 1.1, mb, { at: [0, FL + 5.1, z], ...Q });
      b.box(4.2, 0.16, 1.3, mb, { at: [0, FL + 5.65, z], ...Q });
      b.box(2.7, 0.08, 1.5, mb, { at: [0, FL, z], ...Q });
      bx(b, -5.95, -5.88, FL, FL + 1.5, ZC - 20, ZC + 20, P.frescoRed);
      if (!cut) bx(b, 5.88, 5.95, FL, FL + 1.5, ZC - 20, ZC + 20, P.frescoRed);
      for (const s of [1, -1]) { b.box(0.7, 0.9, 0.7, mb, { at: [s * 3.4, FL, ZC + 17.4], ...Q }); votive(b, [s * 3.4, FL + 0.9, ZC + 17.4], 1.1, mb); }
      b.box(2.8, 0.2, 1.6, mb, { at: [0, 0, 26.7], ...Q });
      b.box(9.2, 0.18, 1.7, mb, { at: [0, 1.32, 29.45], ...Q });
    }
  },
};
export default def;
