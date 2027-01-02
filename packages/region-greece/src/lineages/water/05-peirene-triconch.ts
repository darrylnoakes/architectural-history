import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { Bag, COURT, COURT_LINE, J, LEDGE, PI, POROS, XE, ZF, boxes, chamber, digSpring, jar, rect, romanFront, springRock, sunkBasin, triconch, wall, type V2 } from './shared';
import { lateColumns } from './late';

/*
 * The spring with its court of three apses, 29.9 x 31.6 m. Court 14.7 x 13.5 m, apses 7.5 m wide and 5.1 m deep. Dug as in `spring-caves`.
 * From the last revision earth lies 1 m deep over the court, except before the one chamber still in use.
 */
export const peireneTriconch: BuildingDef = {
  id: 'peirene-triconch',
  name: 'Three apses round the basin',
  style: 'Late Roman, triconch court',
  date: 'fourth century AD',
  summary:
    'The court of the spring is rebuilt as one great room open to the sky, with a deep half-round apse on each of three sides and the old arches on the fourth. Rich houses of the time had dining rooms of this shape. Here it belonged to everyone who came for water. ' +
    'For most of the twentieth century the court was credited to Herodes Atticus, a very rich Athenian of about AD 150, because a statue base of his wife Regilla stood in it. Betsey Robinson (2011) argued from the layers in the ground and from the plan that it was built in the fourth century.',
  materials: ['reused poros blocks in mortar', 'marble slabs', 'conglomerate rock, left in place'],
  lookFor: [
    { label: 'Apses', note: 'Each is about 7.5 m wide, its floor one step above the court. The walls still stand 3 to almost 6 m high. Bert Hodge Hill thought that half-domes covered them; whether anything here had a roof is an open question, and the model leaves it off.', at: [-11, 3.0, 2.6] },
    { label: 'Empty niches', note: 'Three in every apse, about 1.4 m above its floor, made for statues. Many statues were found in the court, but which stood where is not known, so none is shown.', at: [-12.2, 2.5, 2.6] },
    { label: 'Marble skin', note: 'Holes for metal clamps cover the walls, and scraps of marble were found. The pattern of the slabs is assumed.', at: [-7.2, 0.9, -2.5] },
    { label: 'The Roman front', note: 'By now nearly four centuries old. It was kept, faced with marble again, and its arches were made narrower.', at: [4.87, 3.6, -3.6] },
    { label: 'Ways in', note: 'Two narrow passages beside the north apse. In fact ten marble steps led down each of them, because the street outside was higher than the court; the model stands on level ground.', at: [5.9, 2.2, 10.0] },
  ],
  modelledOn:
    'The court of Peirene at Corinth in late Roman times. After Bert Hodge Hill, Corinth I.6 (1964), and Betsey Robinson, Histories of Peirene (2011). The court is a little shorter than the real one, which is about 15 m square.',
  revisions: [
    { year: 475, note: 'Probably in the second half of the fifth century a row of marble columns is set up before the arches. Shafts, bases and capitals come from several older buildings and do not match. A painted text on the beam named Peirene. By then the sunk basin had become a round 6 m across.' },
    { year: 600, note: 'After the middle of the sixth century the statues are gone, earth gathers in the court and the first graves are made in it. Seven, built of stone and tile, were found in and near the north apse; their exact years are not known. The water still runs.' },
    { year: 950, note: 'By the tenth century, as Robert Scranton dated it, a small church stands before the two western arches. The court is a churchyard, the ground 1 m higher here and about 1.5 m in fact. People go on dipping water over a marble column laid across one arch, perhaps until the thirteenth century. The shape of the church above its foundations is assumed.' },
  ],
  build(b) {
    const cols = b.since(475), graves = b.since(600), church = b.since(950), open = b.cutaway;
    const age = church ? 0.22 : graves ? 0.12 : 0, face = mix(tint(P.marble, -0.03), POROS, age * 3), stone = mix(POROS, P.rubble, 0.45);
    digSpring(b);
    springRock(b, { open, walls: 'six', screen: 'ionic', low: 1.5, top: graves ? 'grass' : 'paved' });
    romanFront(b, { open, face, trim: mix(P.marble, POROS, age * 2.5), frieze: mix(P.marble, 0x7f9a8c, 0.4), brick: church ? P.brickRed : tint(P.marble, -0.08) });
    triconch(b, { open, h: church ? 5.4 : 6.2, face, band: church ? undefined : mix(P.marble, 0x8a9f97, 0.5), stone, floor: tint(P.marble, -0.07), ruined: church });
    sunkBasin(b, { line: COURT_LINE, paving: tint(P.marble, -0.06), wall: tint(P.marble, -0.1), pool: cols });

    if (cols) lateColumns(b, church ? [2, 3] : [1, 2, 3, 4, 5], !church);
    const earth = mix(P.rendzinaSoil, P.earth, 0.4);
    if (graves) {
      const y = church ? 1.0 : 0.38, G = new Bag();
      // earth in the apses; later over the whole court but for the approach to chamber IV
      G.sheet([[-3.7, COURT - (church ? 0 : 0.2)], [3.7, COURT - (church ? 0 : 0.2)], [3.7, 10.95], [3.3, 12.6], [2.3, 14], [0.8, 14.6], [-0.8, 14.6], [-2.3, 14], [-3.3, 12.6], [-3.7, 10.95]], y);
      if (!church) G.quad([-3.7, 0.22, COURT - 0.5], [3.7, 0.22, COURT - 0.5], [3.7, y, COURT - 0.2], [-3.7, y, COURT - 0.2]);
      if (church) {
        for (const s of [1, -1]) G.sheet([[s * XE, 6.3], [s * 8.7, 6.3], [s * 10.4, 5.8], [s * 11.7, 4.9], [s * 12.3, 3.5], [s * 12.3, 1.7], [s * 11.7, 0.3], [s * 10.4, -0.6], [s * 8.7, -1.1], [s * XE, -1.1]], y);
        const x0 = chamber(2) - 1.3, x1 = 0.1, z = -1.4;
        G.sheet([[-XE, COURT], [XE, COURT], [XE, ZF + 0.56], [x1, ZF + 0.56], [x1, z], [x1 - 0.2, 0.9], [x0 + 0.2, 0.9], [x0, z], [x0, ZF + 0.56], [-XE, ZF + 0.56]], y);
        G.quad([x0 + 0.2, y, 0.9], [x1 - 0.2, y, 0.9], [x1, 0.3, z], [x0, 0.3, z]);
        G.sheet(rect(x0, x1, ZF + 0.56, z), 0.3);
        G.tri([x0, 0.3, z], [x0, y, z], [x0 + 0.2, y, 0.9]); G.tri([x1, 0.3, z], [x1, y, z], [x1 - 0.2, y, 0.9]);
        // short walls that hold the earth back, and the column laid as a sill
        boxes(b, [[x0 - 0.35, x0, 0.2, 1.9, ZF + 0.56, z], [x1, x1 + 0.35, 0.2, 1.9, ZF + 0.56, z]], mix(P.rubble, POROS, 0.4));
        b.log(0.2, 1.7, P.marble, { at: [chamber(2), 0.84, ZF + 0.3], axis: 'x', segs: 8, ...J });
        b.deck(14.6, 8.6, y, { at: [0, 0, 5.2] });
      }
      G.put(b, church ? mix(P.summerGrass, earth, 0.4) : earth);
      // graves with their heads to the west, roofed with a low arch of tiles
      const list: V2[] = [[-1.2, 10.8], [1.3, 11.4], [-0.9, 12.3], [1.1, 13.0], ...(church ? ([[-5, 6.8], [-4.6, 8], [4.8, 7.6], [9.2, 2.2], [-9.6, 3.4]] as V2[]) : [])];
      for (const [i, [x, z]] of list.entries()) {
        const T = new Bag(), n = 4, r = 0.36;
        T.frame(x, y - 0.06, z, (i % 3) * 0.05 - 0.05);
        for (let k = 0; k < n; k++) { const p = (j: number): [number, number] => [r * Math.sin((j / n) * PI), r * Math.cos((j / n) * PI)]; const [u, v] = p(k), [U, V] = p(k + 1); T.quad([-0.95, u, v], [0.95, u, v], [0.95, U, V], [-0.95, U, V]); for (const s of [1, -1]) T.tri([s * 0.95, 0, 0], [s * 0.95, u, v], [s * 0.95, U, V]); }
        T.put(b, [P.coppi, tint(P.brickOrange, 0.03), tint(P.rubble, 0.02)][i % 3]);
      }
    }
    if (church) {
      // ---- the church before chambers I and II: door in the west, apse to the east, before chamber III
      const x0 = 2.3, x1 = 6.6, z0 = -3.4, z1 = -0.4, y = 0.95, h = 2.3, F = new Bag(), N = new Bag(), O = new Bag(), st = mix(P.rubble, POROS, 0.5);
      const xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
      const side = (len: number, x: number, z: number, r: number, o = {}) => { for (const G of [F, N, O]) G.frame(x, y, z, r); wall(F, N, O, len, h, 0.5, { seg: 4, ...o }); };
      side(w, xm, z1, 0, { through: [{ x: 0.2, w: 0.28, h: 0.9, sill: 1 }] });
      side(w, xm, z0, PI);
      side(d, x1, zm, PI / 2, { doors: [{ x: 0, w: 0.8, h: 1.7 }], top: [[-d / 2, h], [0, h + 1.1], [d / 2, h]] });
      side(d, x0, zm, -PI / 2, { top: [[-d / 2, h], [0, h + 1.1], [d / 2, h]] });
      F.put(b, st); N.put(b, tint(st, -0.25)); O.put(b, tint(st, -0.06));
      b.lathe([[0.85, 0], [0.85, 1.7], [0.98, 1.7], [0.02, 2.35]], tint(st, 0.03), { at: [x0 + 0.02, y, zm], segs: 6, start: PI, sweep: PI, ...J });
      const R = new Bag();
      for (const s of [1, -1]) { if (open && s > 0) continue; R.quad([x0 - 0.12, y + h - 0.1, zm + s * (d / 2 + 0.22)], [x1 + 0.12, y + h - 0.1, zm + s * (d / 2 + 0.22)], [x1 + 0.12, y + h + 1.18, zm], [x0 - 0.12, y + h + 1.18, zm]); }
      R.put(b, P.coppi);
      if (open) { b.box(0.7, 0.95, 0.6, P.marble, { at: [x0 + 0.65, y, zm], ...J }); b.box(0.1, 1.5, d - 1, tint(P.oak, -0.05), { at: [x0 + 1.4, y, zm], ...J }); }
      boxes(b, [[x0 + 0.5, x1 - 0.5, y, y + 0.05, z0 + 0.5, z1 - 0.5]], P.brickOrange);
      b.collider(w, d, { at: [xm, 0, zm] });
      b.tree(6.5, { kind: 'cypress', at: [9.6, y, 4.4] });
    } else {
      for (const [x, z, h] of [[-2.4, -3.1, 0.5], [2.6, -3.2, 0.5], [6.4, 7.4, 0.55]] as const) jar(b, h, [x, 0.07, z], P.terracotta);
    }
    for (const [x, z, h] of [[9.8, -7.4, 1.1], [-10, -7.8, 1.2], [12.3, -11, 1.3], [-4, -14.6, 0.9]] as const) if (graves) b.tree(h, { kind: 'bush', at: [x, LEDGE, z], color: P.bathaScrub });
    if (!graves) for (const [x, z] of [[9.6, -7.4], [-9.8, -7.6]] as const) b.tree(3.6, { kind: 'cypress', at: [x, LEDGE, z] });
  },
};
