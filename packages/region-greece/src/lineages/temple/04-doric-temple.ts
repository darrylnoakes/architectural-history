import { P, tint, type BuildingDef } from '@ah/kit';
import { FL, Q, ROOM_E, ROOM_W, SW, XS, YC, YR, ZC, ZS, altar, beams, bx, hall, peristyle, pot, roof, steps, votive } from './shared';

/*
 * The Archaic temple at Corinth: 21.5 x 53.8 m on the top step, 23.9 x 56.2 on the ground, about 12.5 m
 * high, with its altar in front (+Z, the east). The parts and their numbers are in shared.ts.
 */
const def: BuildingDef = {
  id: 'doric-temple',
  name: 'Doric temple',
  style: 'Archaic Doric',
  date: 'c. 560 to 540 BC',
  summary:
    'The burnt hall is replaced by a house of stone with columns on every side: six across the ends and fifteen along the flanks. Each shaft is one block of the hill’s own soft limestone, over six metres long, under a coat of fine white plaster. The columns are thick and set close, and the capitals spread wide and flat, because builders were still learning how much stone a beam needs. The front faces the sunrise and the altar.',
  materials: ['Poros limestone', 'White lime stucco', 'Painted plaster', 'Timber roof', 'Fired clay tiles'],
  modelledOn:
    'The temple of Apollo at Corinth, about 560 to 540 BC by the pottery in its building chips; Nancy Bookidis would start it no earlier than about 550. Seven columns stand. The plan was recovered from cuttings in the rock by Wilhelm Dörpfeld in 1886 and the American School (Richard Stillwell 1932, Henry Robinson in the 1970s). The name rests on Pausanias and on a broken clay plaque found in 1902, now lost, that seemed to name the god. The upper walls, the roof timbers and the altar are restored. No sculpture is known from the gables. Some broken clay sphinxes may have stood on the roof; they are not drawn.',
  influences: ['egypt-stone', 'doric-west'],
  revisions: [
    { year: -146, note: 'After Mummius took the town the temple stood without priests or a city for a century. That it was stripped and its altar broken is assumed. Much of the building stayed sound enough to repair.' },
  ],
  lookFor: [
    { label: 'Shafts in one piece', note: 'Later Greek columns are piles of drums. These are single stones about 6.3 m long, from 1.6 to 1.7 m thick at the foot. They taper in a straight line, without the swelling of later work.', at: [XS[5], 5.5, ZC + 18.7] },
    { label: 'Wide flat capitals', note: 'The round cushion spreads far beyond the shaft before it meets the square slab. Steeper, narrower ones mark later temples.', at: [XS[1], YC - 0.4, ZC + 26.9] },
    { label: 'Closer at the corners', note: 'The last gap on each side is narrower. This lets the last grooved panel of the frieze sit at the very corner. Seen again and again, it became a rule.', at: [7.9, FL + 3.5, ZC + 26] },
    { label: 'A floor that is not flat', note: 'The top step rises about 2 cm towards the middle of the west front. It is the oldest known case of a trick later used on the Parthenon. It is far too slight to draw.', at: [0, FL, ZC - 26.8] },
    { label: 'Colour on the upper parts', note: 'Red is attested on the band above the beam. Blue panels follow what is usual on Greek temples. A trace of black was found on the cornice of another temple at Corinth. Almost all of the paint has gone.', at: [XS[4], YR - 1.2, ZC + 27.2] },
  ],
  build(b) {
    const cut = b.cutaway, st = P.stucco;
    steps(b, P.porosStone);
    peristyle(b, st, { near: (i, k) => k === 14 || i === 5, show: [4, 14] });
    beams(b, st, cut);
    roof(b, st, P.corinthTile, cut, { ornaments: 'palmette', ornament: tint(P.corinthTile, -0.08), field: tint(st, -0.05) });
    hall(b, st, cut, { inner: true });
    // the eastern room: a base with a draped block; gifts along the walls
    b.box(2.6, 0.9, 2, P.citadelStone, { at: [0, FL, ZC - 1.8], ...Q });
    b.loose(() => {
      b.box(1.1, 2.3, 0.9, P.frescoRed, { at: [0, FL + 0.9, ZC - 1.8], ...Q });
    });
    for (let i = 0; i < 5; i++) pot(b, [-4.35, FL, ROOM_E - 5 + i * 2.6], 0.7 + (i % 2) * 0.35, i % 2 ? P.bronze : tint(P.terracotta, 0.05));
    // the western room, perhaps the treasury: chests and bronzes
    for (const [x, z] of [[-4.2, -2.6], [-4.2, 0.2], [3.9, 0]]) {
      b.loose(() => {
        b.box(1.1, 0.65, 1.7, P.oakDark, { at: [x, FL, ROOM_W + z], ...Q });
        b.box(1.16, 0.12, 1.76, P.bronze, { at: [x, FL + 0.65, ROOM_W + z], ...Q });
      });
    }
    for (const x of [-1, 0, 1]) pot(b, [x, FL, ROOM_W + 3.6], 0.9, P.bronze);
    b.deck(SW + 1.2, 54.4, FL, { at: [0, 0, ZC] });
    b.collider(11.8, 30, { at: [0, 0, ZC + 0.4] }).collider(8.4, 1.6, { at: [0, 0, 29.4] });
    for (const x of XS) for (const s of [1, -1]) b.collider(1.7, 1.7, { at: [x, 0, ZC + s * ZS[14]] });
    for (const z of ZS.slice(1, -1)) for (const s of [1, -1]) b.collider(1.7, 1.7, { at: [s * XS[5], 0, ZC + z] });
    // ---- after 146 BC: the altar broken, tiles gone from the south slope, weeds on the steps
    if (!b.since(-146)) {
      altar(b, P.porosStone, 'whole');
      for (const s of [1, -1]) { b.cyl(0.42, 0.5, P.citadelStone, { at: [s * 6.6, 0, 28.6], segs: 10, ...Q }); votive(b, [s * 6.6, 0.5, 28.6], 0.9, P.bronze); }
    } else {
      altar(b, P.porosStone, 'robbed');
      for (const [u, z, w, d] of [[0.3, 14, 1.8, 3.2], [0.62, 4.5, 2.2, 2.4], [0.2, -9, 1.5, 4], [0.7, -16, 1.8, 2]]) hole(b, u, z, w, d);
      b.lasting(() => { for (const [x, z, r] of [[-7, 25.4, 0.5], [3.4, 25.2, 0.42], [11.2, 9, 0.5], [-11.2, -8, 0.55], [11.3, -14, 0.4], [8, 25.5, 0.36]]) b.blob(r, P.bathaScrub, { at: [x, FL * 0.55, z], stretch: [1.3, 0.8, 1.1], detail: 0, ...Q }); });
      b.box(2.6, 0.45, 0.8, tint(st, -0.08), { at: [9.4, 0, 27.4], rotY: 0.5, ...Q });
      bx(b, 4.4, 5.6, 0, 0.5, 27, 27.8, tint(P.porosStone, -0.04));
    }
  },
};
export default def;

/** A patch where tiles are gone and the boards show, on the southern slope: u from the eaves (0) to the ridge (1). */
function hole(b: Parameters<BuildingDef['build']>[0], u: number, z: number, w: number, d: number): void {
  const X = XS[5] + 1.45, rise = 2.62, n = Math.hypot(X, rise), k = w / 2 / n;
  const p = (v: number): [number, number, number] => [-X * (1 - v), YR + rise * v + 0.2, ZC + z];
  b.beam(p(u - k), p(u + k), d, 0.1, tint(P.oakDark, -0.05), Q);
  b.beam(p(u - k * 0.5), p(u + k * 0.4), d + 0.9, 0.1, tint(P.oakDark, -0.02), Q);
}
