import type { Lineage } from '@ah/kit';
import { alaric396, mummius146, renewedBy } from '../../ends';
import { rockTheatre } from './01-rock-theatre';
import { greatTheatre } from './02-great-theatre';
import { romanTheatre } from './03-roman-theatre';
import { odeion } from './04-odeion';
import { summerCinema } from './05-summer-cinema';
import { cultureHall } from './06-culture-hall';

// Notes for the town plan
//
// Real footprints, width x depth x height in metres. The seats lie at -Z and the stage at +Z. Every theatre looks from
// the slope over the plain: north here (rotY 180). Nothing is dug: all stand on level ground at y = 0 and carry
// their own bank of earth, so no hole is cut in the terrace. If the ground rises behind the seats, it may cover the bank.
//
// rock-theatre, -460: 43.6 x 38.2 x 11 with its bit of hill (rows 34 x 21). Fits the plot of 44 x 40. Free-standing, seats
//   against the slope at the west end of the terrace. Its back is a bare hillside 10 m high: keep it to the hill. At -310 it goes.
// great-theatre, -310: 87.9 x 65 x 12; allow 90 x 80 centred on the same origin (z -40 to 26 is used). The same slope, open
//   ground 6 m wide in front of the stage house and at both gateways. No houses on the bank behind. Ends -146.
// roman-theatre, 20: 89.2 x 62 x 11, from 80 15 to 19 (masts to 19), z -40 to 22. Revisions 80 (steeper seats, covered walk), 130
//   (stage wall), 215 (arena). The SAME SPOT as great-theatre, same origin and
//   turn: the round floor has the same centre. The plot is empty, or a grassed ruin, from -146 to 20. Closed at 396.
// odeion, 95: 63.9 x 46.7 x 23, and 63.9 x 57.7 from 175 with its court (z -29 to 29). Allow 64 x 58. Its OWN PLOT: it stands
//   at the same time as roman-theatre, 95 to 396. It belongs just south of (above) the theatre, front (+Z) to it, with a
//   street between; the court of 175 runs to that street. Free-standing.
// summer-cinema, 1936: garden 22 x 32 and a neighbour's house on its left, 28.2 x 32.8 x 11 in all. New town, front to any
//   street but best with the screen away from the evening sun. May stand between houses; the -X side has windows, so leave
//   a lane there. Leave the +X side blank against a neighbour.
// culture-hall, 2006: 34.1 x 38.1 x 15 with its square in front (building 34 x 25). Same plot as the cinema. Free-standing.
//
// Three plots: one of 90 x 80 on the slope (rock-theatre, great-theatre, roman-theatre), one of 64 x 58 (odeion), one of
// 44 x 40 in the new town (summer-cinema, culture-hall). Nothing of this lineage stands from 396 to 1936: after 396 the
// theatre may be robbed for stone and built over by plain houses; it must not come back as a ruin before the digs of the 1920s.

const lineage: Lineage = {
  id: 'theatre',
  kind: 'culture',
  name: 'Theatre, Odeion and Cinema',
  role: 'Where the town has sat together to watch, from steps cut in a hillside to an open-air cinema and a culture hall.',
  plotSize: [44, 40],
  stages: [
    { from: -460, end: renewedBy(-310), def: rockTheatre },
    // stands alone, on a plot of 90 x 80
    { from: -310, end: mummius146, def: greatTheatre },
    // stands alone, on the same plot of 90 x 80
    { from: 20, end: alaric396, def: romanTheatre },
    // stands alone, on a plot of its own of 64 x 58
    { from: 95, end: alaric396, def: odeion },
    { from: 1936, builtUntil: 1965, end: renewedBy(2006), def: summerCinema },
    { from: 2006, def: cultureHall },
  ],
};

export default lineage;
