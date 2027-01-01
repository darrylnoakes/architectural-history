import { P, datePalm, donkey, tint, waterJars, type BuildingDef } from '@ah/kit';
import { F, STILL, archRow, flat, hangingLamp, oldColumn, pulpit, rect, slab } from './shared';

/*
 * The first Friday mosque, 22 x 26 m: a walled court and a shaded hall three rows deep. Its prayer
 * wall stands where the later mosques keep theirs (z = -16).
 */

const X = 11, Q = F.Q, HZ = -6, FZ = 10; // half width, prayer wall, front of the hall, street wall
const H = 3.9, W = 3.0; // roof of the hall, walls of the court
const ROWS = [-12.6, -9.3, HZ];

export const palmMosque: BuildingDef = {
  id: 'palm-mosque',
  name: 'First Friday mosque',
  style: 'Early Islamic, court and columned hall',
  date: 'c. 680',
  summary:
    'A mosque for a small garrison and its families, in a town where most people were still Christian. It needs little: a clean court, a wall that shows the direction of Mecca, and shade in front of it. ' +
    'The roof of palm logs, reed and mud rests on palm trunks and on a few odd columns taken from older buildings. The enclosing walls are of sun-dried mud brick. There is no minaret; the call to prayer was given from the roof or the door. ' +
    'No building of this kind survives in the region, and that a town of this size had a Friday mosque so early is likely, not proven.',
  materials: ['mud brick and mud plaster', 'palm trunks, palm logs and reed matting', 'reused stone columns', 'reed mats'],
  modelledOn:
    'After written accounts of the mosque of Amr ibn al-As at Fustat (641 to 642), at first a plain hall of about 29 by 17 metres. Mosques called al-Amri in Upper Egypt, such as that at Qus, claim the same age by tradition. The court and the arrangement here are generic.',
  influences: ['hypostyle-mosque'],
  lookFor: [
    { label: 'Palm trunks as columns', note: 'Whole trunks carry the roof, three rows deep. Such a hall can be made longer or deeper by adding another row.', at: [-5.5, 2.5, HZ + 0.3] },
    { label: 'Reused columns', note: 'Some supports are stone shafts from Roman or church buildings, cut to no common height, so some stand on a block.', at: [1.4, 2.0, HZ + 0.35] },
    { label: 'Palm-log roof', note: 'Split palm logs, reed mats and a layer of mud: the roof of every house in the town. The log ends show under the edge.', at: [6, H + 0.1, HZ + 0.9] },
    { label: 'Prayer wall', note: 'The wall at the back faces Mecca. A flat painted panel marks the direction, with a plain wooden pulpit of three steps beside it; the hollow niche comes later.', at: [0, 2.6, Q + 0.7] },
    { label: 'Water jars', note: 'Porous clay jars on a stand by the door hold water for drinking and for washing before prayer.', at: [-8.6, 1.4, 7.6] },
  ],
  revisions: [{ year: 860, note: 'By about 860 the palm trunks have been replaced by arches on mud-brick piers, and a hollow niche marks the direction of prayer. Niches had come into use after the one built at Medina about 707 to 709.' }],
  build(b) {
    const mud = P.mudPlasterNile, brick = P.mudBrickEgypt, late = b.since(860);
    // ---- floors: beaten earth, mats in the hall
    slab(b, -X, X, Q, FZ, 0, 0.05, tint(P.mudBrickPale, 0.03));
    for (const z of [-14.4, -11, -7.7]) slab(b, -X + 1, X - 1, z - 1.05, z + 1.05, 0.05, 0.08, tint(P.reedMat, z < -14 ? 0.03 : -0.02));

    // ---- walls, a little uneven along the top
    b.batterWall(2 * X, H, 0.8, mud, { at: [0, 0, Q + 0.4], batter: 0.03 });
    b.collider(2 * X, 0.8, { at: [0, 0, Q + 0.4] });
    b.sym((s) => {
      slab(b, s > 0 ? X - 0.7 : -X, s > 0 ? X : -X + 0.7, Q + 0.75, HZ + 0.4, 0, H, mud, { solid: true });
      for (let i = 0; i < 4; i++) {
        const z0 = HZ + 0.4 + i * 3.9, z1 = i === 3 ? FZ : z0 + 3.9;
        slab(b, s > 0 ? X - 0.6 : -X, s > 0 ? X : -X + 0.6, z0, z1, 0, W + [0.1, -0.05, 0.06, 0][(i + (s > 0 ? 1 : 0)) % 4], tint(mud, i % 2 ? -0.012 : 0.012), { solid: true });
      }
      slab(b, s > 0 ? 1.0 : -X + 0.6, s > 0 ? X - 0.6 : -1.0, FZ - 0.6, FZ, 0, W + s * 0.05, mud, { solid: true });
    });
    // the bricks show where the plaster has gone
    flat(b, [rect(-6.6, 0, 3.2, 0.7), rect(-7.2, 0.7, 1.4, 0.45), rect(4.6, 0, 2.2, 0.5)], brick, { at: [0, 0, FZ], z: 0.02 });
    flat(b, [rect(3.6, 0.05, 3.6, 0.6), rect(-6, 0.05, 2.4, 0.4)], brick, { at: [0, 0, Q - 0.02], facing: '-z' });
    flat(b, [rect(1, 0, 3, 0.6), rect(9, 0, 4, 0.5)], brick, { at: [X, 0, 0], facing: '+x' });

    // ---- the door on the street: palm-wood lintel, bench outside
    b.sym((s) => b.box(0.35, 2.6, 0.75, mud, { at: [s * 1.17, 0, FZ - 0.3] }));
    b.box(3.0, 0.28, 0.8, P.palmLog, { at: [0, 2.6, FZ - 0.3] });
    b.box(3.0, 0.5, 0.75, mud, { at: [0, 2.88, FZ - 0.3] });
    b.box(1.0, 2.2, 0.08, P.cedarMast, { at: [-0.75, 0.05, FZ - 1.05], rotY: 1.25 });
    b.box(3.2, 0.45, 0.6, mud, { at: [3.4, 0, FZ + 0.3] });

    // ---- the roof in two halves: the right one is lifted off when the building is studied
    const d = HZ + 0.6 - Q, cz = (HZ + 0.6 + Q) / 2;
    for (const z of ROWS) if (!late) b.log(0.15, 2 * X - 1.2, P.palmLog, { at: [0, H - 0.38, z], axis: 'x', segs: 6 });
    for (let i = 0; i < 9; i++) b.log(0.09, d - 0.2, P.palmLog, { at: [0.9 + i * 1.15, H - 0.13, cz], axis: 'z', segs: 5 });
    b.mudRoof(X, d, mud, { at: [-X / 2, H, cz], parapet: 0.32, only: ['+z'], spacing: 0.75 });
    if (!b.cutaway) b.mudRoof(X, d, tint(mud, 0.012), { at: [X / 2, H, cz], parapet: 0.32, only: ['+z'], spacing: 0.75 });

    // ---- the prayer wall: flat panel, pulpit, lamp
    b.box(1.5, 2.3, 0.08, P.limewashNile, { at: [0, 0.3, Q + 0.78] });
    flat(b, [rect(0, 0.45, 1.1, 2.0)], P.reliefRed, { at: [0, 0, Q + 0.84] });
    flat(b, [rect(0, 0.6, 0.8, 1.7)], P.limewashNile, { at: [0, 0, Q + 0.86] });
    pulpit(b, [2.1, 0.05, Q + 1.1], P.palmLog, true);
    hangingLamp(b, [0, 2.7, Q + 2.4], 3.2);
    hangingLamp(b, [-5.4, 2.7, -7.7], 2.6);

    // ---- the court
    waterJars(b, [-8.6, 0.05, 7.8], Math.PI, { kind: 'zir', n: 3, roof: true });
    datePalm(b, 7.5, [7.2, 0.05, 4.6]);
    datePalm(b, 5.6, [8.3, 0.05, 6.1]);
    // a ladder to the roof, for the call to prayer
    b.loose(() => b.sym((s) => b.beam([-9.7 + s * 0.25, 0, HZ + 2.3], [-9.7 + s * 0.25, H + 0.9, HZ + 0.72], 0.09, 0.09, P.palmLog)));
    b.loose(() => {
      for (let i = 1; i < 9; i++) b.box(0.55, 0.06, 0.08, P.palmLog, { at: [-9.7, i * 0.5, HZ + 2.3 - i * 0.165] });
    });
    donkey(b, [6.6, 0, FZ + 1.6], -1.3, { panniers: true });

    // ---- supports, drawn last: trunks and old columns, then piers and arches
    const n = 8, p = (2 * X) / n;
    ROWS.forEach((z, j) => {
      if (late) {
        archRow(b, 2 * X - 1.2, 6, tint(mud, 0.03), { at: [0, 0, z], spring: 2.15, rise: 1.05, top: H - 0.2, pier: 0.85, t: 0.6, shape: 'pointed' });
        for (let i = 1; i < 6; i++) b.box(0.85, 2.15, 0.6, tint(mud, 0.03), { at: [-X + 0.6 + (i * (2 * X - 1.2)) / 6, 0, z], ...STILL });
        return;
      }
      for (let i = 1; i < n; i++) {
        const x = -X + i * p, k = (i * 5 + j * 3) % 7;
        if ((j === 2 && (i === 4 || i === 5)) || k === 2) {
          const low = k === 2 ? 0.45 : 0;
          if (low) b.box(0.75, low, 0.75, P.thebanLimestone, { at: [x, 0, z] });
          b.group({ at: [x, low, z] }, () => oldColumn(b, 0, 0, H - 0.5 - low, i % 2 ? P.aswanGranite : P.marble, P.thebanLimestone, 0.21));
        } else b.cyl(0.24, H - 0.5, i % 2 ? P.palmLog : tint(P.palmLog, -0.03), { at: [x, 0, z], rTop: 0.19, segs: 7 });
      }
    });
    if (late) {
      b.archway(2.3, 3.0, P.limewashNile, { at: [0, 0.05, Q + 1.0], t: 0.3, open: 1.2, openH: 2.3, shape: 'pointed', blind: tint(P.limewashNile, -0.12), jitter: false });
      b.lathe([[1.1, 0], [1.05, 2.9], [0, 3.3]], mud, { at: [0, 0, Q + 0.1], start: Math.PI / 2, sweep: Math.PI, segs: 8, ...STILL });
    }
  },
};
