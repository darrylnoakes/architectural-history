import { P, goat, mix, sheep, tint, type BuildingDef } from '@ah/kit';
import { barrack } from './07-three-gates';
import { Q, WARD, bx, castle, climb, fallen, hole, house, mosque, rock, rockH, scrub, way } from './shared';

export const castleMonument: BuildingDef = {
  id: 'castle-monument',
  name: 'An empty castle',
  style: 'Ruin and ancient monument',
  date: 'about AD 1840',
  summary:
    'The rock changed hands three times in the War of Independence: it surrendered to the Greeks in January 1822, was left by its Greek garrison to the Ottoman army of Dramali that July, and was given up for the last time in the autumn of 1823. ' +
    'In a new kingdom whose frontier lay far to the north it guarded nothing. In the course of the nineteenth century soldiers and villagers left it, and the date when the last of them went is not known to us. ' +
    'The houses fell in or were taken for their stone, and shepherds brought their flocks. The walls were too thick to be worth pulling down. The highest courses are Venetian and the lowest are Greek, with every age between.',
  materials: ['the same walls', 'fallen stone and tile', 'dry grass and thorn scrub'],
  lookFor: [
    { label: 'Walls without a town', note: 'The three lines stand almost to their full height. Of the houses there are only low walls.', at: [-11, 6.6, -5] },
    { label: 'Mosque', note: 'It has lost its porch and most of its minaret, and the dome has held.', at: [3.3, 11.6, -13.2] },
    { label: 'Barrack', note: 'The Venetian soldiers’ range, without floors or roof.', at: [-11, 9.4, -10.8] },
    { label: 'Greek tower', note: 'The oldest thing in the picture: fitted grey blocks of the fourth century BC at the foot of the right-hand tower.', at: [5, 8, 1.8] },
    { label: 'Gun openings', note: 'The wide gaps in the wall tops are Venetian, for guns that faced west.', at: [-14.5, 12, -1] },
  ],
  modelledOn:
    'Acrocorinth as it stands. The first full study was made by Rhys Carpenter and Antoine Bon for the American School of Classical Studies (Corinth III.2, 1936).',
  revisions: [
    {
      year: 2009,
      note:
        'The Greek archaeological service carried out a programme of repairs and paths from 2006 to 2009. Visitors come through the three gates on foot. The hut and the rails here are typical and not copied. In 2025 the Ministry of Culture announced work on the walls and the mosque, and a way round the first gate because of falling stones.',
    },
  ],
  build(b) {
    const now = b.since(2009), dry = mix(P.summerGrass, P.bathaScrub, 0.3), c = tint(P.rubble, 0.03);
    rock(b, { ditch: true, soft: dry, ward: dry });
    way(b, [[0, 2.26, 13.8], [0, climb(6.5) + 0.07, 6.5], [0, climb(1) + 0.07, 1], [0, WARD + 0.07, -1.5], [0, WARD + 0.07, -5]], 3, tint(P.cobble, 0.05));
    // the houses, and the barrack
    const shells: [number, number, number, number, number, number][] = [[4.6, 3.8, 2.4, -16.6, -6.4, 0.8], [4.2, 3.6, 2.2, -11, -6.2, 0.9], [3.6, 3, 2, -5.6, -7.4, 0.85]];
    shells.forEach(([w, d, h, x, z, k], i) => { house(b, w, d, h, [x, WARD, z], { wall: tint(c, i * 0.02 - 0.02), form: 'none', broken: k, seed: 31 + i }); b.collider(w, d, { at: [x, 0, z] }); });
    house(b, 4.2, 3, 2, [9.4, 2.9, 3.4], { wall: c, form: 'none', broken: 0.9, seed: 27 });
    barrack(b, { roof: false });
    fallen(b, -13.6, WARD, -9.4, 1.8, 7, P.rubble, 3, 0.35);
    fallen(b, -8, WARD, -9.2, 1.4, 5, P.porosStone, 4, 0.35);
    fallen(b, 6.6, WARD, -7.4, 1.6, 7, P.rubble, 6, 0.35);
    mosque(b, { ruin: true });
    // sheep on the grass of the ward
    sheep(b, [-1.6, WARD, -7.6], 0.8, { grazing: true });
    sheep(b, [0.8, WARD, -8.8], 2.6);
    sheep(b, [-2.6, WARD, -9.6], -0.8, { grazing: true });
    goat(b, [6.8, WARD, -9.8], 1.9);
    scrub(b, rockH(true), [[-12, 10.2], [8, 10.6], [11, 10], [-15, 10.6], [6, 4.4], [-14, 3.6], [15, 3], [-19, -9], [-13.8, -7], [7.6, -16], [12, -7], [-8, 4], [-9, 11]], 5);
    castle(b, { second: 'venetian', first: true, guns: 'many', ditch: true, keep: true, empty: true });
    if (now) {
      // the path to the mosque, a ticket hut inside the first gate, rails and a sign
      way(b, [[0, WARD + 0.09, -5], [0.4, WARD + 0.09, -8.6]], 1.6, P.wadiGravel);
      b.group({ at: [5.2, climb(10) - 0.15, 10], rotY: -0.5 }, () => {
        bx(b, -1.3, 1.3, 0, 2.3, -1, 1, tint(P.oak, 0.03));
        b.shed(3.1, 2.6, 0.45, P.tinSheet, { at: [0, 2.3, 0], high: '-z', ...Q });
        hole(b, -0.3, 1, 1.2, 0.8, 1, P.windowDark, P.oakSilver);
      });
      const rail = (x: number, z0: number, z1: number) => {
        for (let i = 0; i < 4; i++) { const z = z0 + ((z1 - z0) * i) / 3; b.beam([x, climb(z), z], [x, climb(z) + 1, z], 0.06, 0.06, P.steel, Q); }
        b.beam([x, climb(z0) + 1, z0], [x, climb(z1) + 1, z1], 0.05, 0.05, P.steel, Q);
        b.beam([x, climb(z0) + 0.55, z0], [x, climb(z1) + 0.55, z1], 0.04, 0.04, P.steel, Q);
      };
      rail(-1.7, 11.4, 7.8);
      rail(1.7, 11.4, 7.8);
      rail(-1.8, 3.8, 0.6);
      b.beam([-2.6, climb(10) - 0.1, 10.4], [-2.6, climb(10) + 1.3, 10.4], 0.07, 0.07, P.steel, Q);
      b.box(1, 0.65, 0.05, tint(P.concreteWhite, -0.02), { at: [-2.6, climb(10) + 1, 10.44], ...Q });
      b.collider(2.8, 2.2, { at: [5.2, 0, 10], rotY: -0.5 });
    }
  },
};
