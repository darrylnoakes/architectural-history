import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { burner, hallAt, paving, rangeAt, wall } from './shared';

/*
 * A Tang county school, front (south, +Z) to back:
 *   gate house in the front wall          z 20.0
 *   court, students' rooms east and west
 *   shrine hall of Confucius on its platform z 5.0
 *   lecture hall                           z -12.5
 *   back wall                              z -20.5
 * Walls of rammed earth with tiled copings; the timber red-brown, the plaster white.
 */
const WX = 14.6;
const FRONT = 20.0;
const BACK = -20.5;

/** Tang settings: a low roof, a gentle sag and lift over the whole eave, very deep eaves, owl-tail ridge ends. */
const TANG = { sag: 0.2, upturn: 0.42, sweep: 1, reach: 0.4, ridgeEnds: 'owl' as const };

export const countySchool: BuildingDef = {
  id: 'county-school',
  name: 'County school and shrine of Confucius',
  style: 'Tang',
  date: 'c. 700',
  summary:
    'In 630 the Tang emperor Taizong ordered every prefectural and county school to put up a temple to Confucius, so that the students who learned the classics also honoured the sage who taught them. ' +
    'A county school was small: a walled court of rammed earth, a gate, a shrine hall with the image of Confucius and his disciples, a lecture hall behind it, and rows of rooms where the students lived. ' +
    'No Tang timber building survives in Jiangnan, so the halls are drawn from the oldest survivors in Shanxi (the halls of the Nanchan and Foguang temples, 782 and 857) and from Dunhuang wall paintings: big bracket sets, a low roof with very deep eaves, plain barred windows, red-brown timber and white plaster.',
  materials: ['rammed earth', 'China fir, painted red-brown', 'lime plaster', 'grey tiles', 'granite'],
  lookFor: [
    {
      label: 'Shrine hall (miao)',
      note: 'The hall where Confucius was honoured with offerings in spring and autumn: three bays, the middle one wider, on a low platform of rammed earth faced in stone.',
      at: [0, 2.6, 10.0],
    },
    {
      label: 'Tang bracket sets (dougong)',
      note: 'Big, plain sets of blocks and arms, about a third of the height of the columns, carrying the deep eaves out from the walls.',
      at: [5.5, 5.3, 9.7],
    },
    {
      label: 'Owl-tail ridge ends (chiwei)',
      note: 'The fins at the ends of the main ridge, curling back over it; Tang and Song roofs have them, later roofs have dragons or curls instead.',
      at: [-3.6, 9.4, 5.0],
    },
    {
      label: 'Lecture hall (jiangtang)',
      note: 'Behind the shrine, the hall where the master taught the classics: five bays under a plain gable roof, without the shrine hall’s rank.',
      at: [0, 3.0, -8.9],
    },
    {
      label: 'Students’ rooms (zhai)',
      note: 'Long low ranges of rooms down both sides of the court, where the students lived while they studied for the examinations.',
      at: [-12.0, 2.6, 4.0],
    },
  ],
  build(b) {
    const timber = mix(P.lacquerRed, P.tungOilWood, b.range(0.3, 0.45));
    const plaster = tint(P.whitewash, -0.02);
    const earth = tint(P.rammedEarth, b.range(-0.03, 0.03));
    const stone = tint(P.jinshanGranite, -0.04);

    // ---- the enclosure: rammed-earth walls with tiled copings, the gate house in the front wall
    const wh = 3.0;
    const wt = 0.7;
    wall(b, -WX, BACK, WX, BACK, wh, wt, earth, { plinth: null });
    wall(b, -WX, BACK, -WX, FRONT, wh, wt, earth, { plinth: null });
    wall(b, WX, BACK, WX, FRONT, wh, wt, earth, { plinth: null });
    wall(b, -WX, FRONT, -4.6, FRONT, wh, wt, earth, { plinth: null });
    wall(b, 4.6, FRONT, WX, FRONT, wh, wt, earth, { plinth: null });

    hallAt(b, 0, FRONT, 0, {
      xw: [2.6, 3.4, 2.6],
      zw: [2.0, 2.0],
      base: 0.45,
      colH: 3.6,
      r: 0.2,
      timber,
      wall: plaster,
      stone,
      pad: 0.8,
      terrace: { stairs: ['+z', '-z'], stairW: 3.0 },
      front: 'gate',
      roof: { h: 1.25, form: 'xuanshan', overhang: 1.5, verge: 0.6, ...TANG, upturn: 0.25, segs: 3 },
    });

    // ---- the shrine hall: three bays, Tang brackets, hip-and-gable roof
    const shrine = hallAt(b, 0, 5.0, 0, {
      xw: [3.6, 4.4, 3.6],
      zw: [2.4, 3.2, 2.4],
      base: 0.9,
      colH: 4.0,
      r: 0.26,
      timber,
      wall: plaster,
      stone,
      pad: 1.4,
      terrace: { stairs: [{ side: '+z', w: 3.4 }], top: tint(P.greyBrick, 0.1) },
      bracket: { size: 0.5, tiers: 3, perBay: 1 },
      front: 'bars',
      plaque: true,
      roof: { h: 1.9, form: 'xieshan', overhang: 2.3, verge: 0.6, ...TANG, wall: plaster },
    });
    void shrine;

    // ---- the lecture hall: five bays, a smaller bracket, an overhanging gable roof
    hallAt(b, 0, -12.5, 0, {
      xw: [3.0, 3.0, 3.6, 3.0, 3.0],
      zw: [3.1, 3.1],
      base: 0.6,
      colH: 3.9,
      r: 0.22,
      timber,
      wall: plaster,
      stone,
      pad: 1.0,
      bracket: { size: 0.38, tiers: 1, perBay: 0 },
      front: 'bars',
      roof: { h: 1.6, form: 'xuanshan', overhang: 1.9, verge: 0.9, ...TANG, upturn: 0.3 },
    });

    // ---- students' rooms down both sides of the court
    for (const s of [-1, 1] as const) {
      rangeAt(b, s * (WX - 2.45), 3.2, s < 0 ? Math.PI / 2 : -Math.PI / 2, 5, 3.3, 3.6, 2.9, timber, plaster, { form: 'xuanshan', sag: 0.15, upturn: 0.1 });
    }

    // ---- the court: a paved walk on the axis, a burner before the shrine, two old cypresses
    paving(b, 0, 13.0, 2.4, 11.6, tint(P.greyBrick, 0.08));
    paving(b, 0, -3.0, 2.0, 2.6, tint(P.greyBrick, 0.08));
    burner(b, 0, 12.0);
    b.tree(7.5, { kind: 'cypress', at: [-5.6, 0, 13.6] });
    b.tree(7.0, { kind: 'cypress', at: [5.6, 0, 13.6] });
    b.tree(6.0, { kind: 'round', at: [-9.5, 0, -15.5] });

    b.collider(WX * 2 + 0.7, 1.0, { at: [0, 0, BACK] });
    b.collider(1.0, FRONT - BACK, { at: [-WX, 0, (FRONT + BACK) / 2] });
    b.collider(1.0, FRONT - BACK, { at: [WX, 0, (FRONT + BACK) / 2] });
    b.collider(12.6, 10.4, { at: [0, 0, 5.0] });
    b.collider(15.6, 6.4, { at: [0, 0, -12.5] });
    b.sym((s) => b.collider(4.2, 16.6, { at: [s * (WX - 2.45), 0, 3.2] }));
    b.sym((s) => b.collider(WX - 4.6, 1.0, { at: [s * (4.6 + (WX - 4.6) / 2), 0, FRONT] }));
  },
};
