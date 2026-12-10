import { P, tint, type BuildingDef } from '@ah/kit';
import {
  FRONT_Z,
  GATE_Z,
  HALL_Z,
  POOL_R,
  POOL_Z,
  SX,
  TX,
  burner,
  enclosure,
  galleries,
  garden,
  ginkgo,
  hallAt,
  lantern,
  lingxingGate,
  panchi,
  paving,
  studentRooms,
} from './shared';

/*
 * The Song prefectural school, as rebuilt after 1130. Two axes side by side, front (south, +Z) to back:
 *   temple (east, x = 6): gate of posts and lattice, half-moon pool and bridge, gate hall, court
 *     with galleries, the hall of Confucius on its platform
 *   school (west, x = -13.4): school gate, students' rooms both sides, lecture hall
 *   garden behind both (z < -13.6)
 */

/** Song settings in the south: steeper than the Tang, the corners swept up hard, owl-tail ridge ends. */
const SONG = { sag: 0.3, upturn: 0.9, sweep: 0.6, reach: 0.15, ridgeEnds: 'owl' as const };

export const templeAndSchool: BuildingDef = {
  id: 'temple-and-school',
  name: 'Prefectural school and temple of Confucius',
  style: 'Song',
  date: '1035, rebuilt from the 1140s',
  summary:
    'In 1035 Fan Zhongyan, then prefect of Suzhou, gave the land he had bought for his own house to found a prefectural school, and set the temple of Confucius and the school side by side in one compound, the temple to the east and the school to the west. ' +
    'Other prefectures copied the "temple-school" (miaoxue), and it became the plan of government schools across China. ' +
    'The Jin army burnt this one with the rest of the city in 1130; it was rebuilt from the 1140s, and the rebuilt school is drawn on the Pingjiang map engraved in 1229. ' +
    'The halls follow the Song building manual (Yingzao Fashi, 1103) and the few Song halls that survive in the south: slenderer than the Tang, with steeper roofs, corners swept up hard, lattice doors and smaller bracket sets.',
  materials: ['China fir, lacquered red', 'lime-plastered brick', 'grey tiles', 'granite', 'Lake Tai limestone'],
  modelledOn:
    'The Suzhou prefectural school founded by Fan Zhongyan in 1035, as the Pingjiang map of 1229 records its plan: the temple and school side by side. The buildings are generic Southern Song halls, not copies; none of the Song buildings survives.',
  influences: ['yingzao-fashi', 'pingjiang-map'],
  lookFor: [
    {
      label: 'Temple and school in one (miaoxue)',
      note: 'Two compounds side by side behind one front wall: the temple of Confucius on the east, the school with its lecture hall and students’ rooms on the west.',
      at: [SX, 5.0, 22.0],
    },
    {
      label: 'Half-moon pool (panchi)',
      note: 'A semicircular pool with a bridge on the axis, in front of the temple: its name recalls the schools of the Zhou lords (pangong), which stood beside a half-ring of water.',
      at: [TX + 2.6, 1.0, POOL_Z + 2.8],
    },
    {
      label: 'Hall of Confucius',
      note: 'Five bays on a stone platform under a hip-and-gable roof: the hall where the image or tablet of Confucius received offerings each spring and autumn.',
      at: [TX + 5.0, 6.8, HALL_Z + 5.6],
    },
    {
      label: 'Swept-up corners and owl-tail ridge ends',
      note: 'Song roofs in the south lift strongly at the corners; the fins at the ridge ends (chiwei) are still the Tang kind.',
      at: [TX - 9.8, 6.4, HALL_Z + 6.3],
    },
    {
      label: 'Lecture hall',
      note: 'The school’s hall for lectures on the classics, with the students’ rooms (zhai) down both sides of its court.',
      at: [SX, 4.2, -0.2],
    },
  ],
  build(b) {
    const timber = tint(P.lacquerRed, b.range(-0.03, 0.02));
    const plaster = P.whitewash;
    const stone = P.jinshanGranite;
    const rail = tint(P.qingLimestone, 0.06);

    // ---- walls: whitewashed, with tiled copings
    enclosure(b, 3.0, 0.55, plaster, 4.9, 3.7);

    // ---- temple: the gate of posts and lattice in the front wall, the pool, the gate hall
    lingxingGate(b, TX, FRONT_Z, 9.6, { stone: false, timber });
    panchi(b, TX, POOL_Z, POOL_R, P.qingLimestone, rail);
    paving(b, TX, (FRONT_Z + POOL_Z + POOL_R + 2.2) / 2, 2.4, FRONT_Z - POOL_Z - POOL_R - 2.2, tint(P.greyBrick, 0.1));
    hallAt(b, TX, GATE_Z, 0, {
      xw: [2.2, 2.6, 3.0, 2.6, 2.2],
      zw: [2.2, 2.2],
      base: 0.6,
      colH: 3.8,
      r: 0.2,
      timber,
      wall: plaster,
      stone,
      pad: 0.7,
      terrace: { stairs: ['+z', '-z'], stairW: 3.0 },
      front: 'gate',
      roof: { h: 1.6, form: 'xieshan', overhang: 1.2, ...SONG, upturn: 0.7 },
    });
    paving(b, TX, (GATE_Z - 4.4 + HALL_Z + 6.6) / 2, 2.4, GATE_Z - 4.4 - HALL_Z - 6.6, tint(P.greyBrick, 0.1));
    galleries(b, timber, plaster);

    // ---- the hall of Confucius: five bays, a veranda, two-tier brackets, hip-and-gable roof
    hallAt(b, TX, HALL_Z, 0, {
      xw: [3.0, 3.4, 4.0, 3.4, 3.0],
      zw: [2.0, 3.0, 3.0, 2.0],
      base: 0.9,
      colH: 4.4,
      r: 0.24,
      timber,
      wall: plaster,
      stone,
      pad: 1.3,
      terrace: { stairs: [{ side: '+z', w: 3.6 }], top: tint(P.greyBrick, 0.12) },
      bracket: { size: 0.38, tiers: 2, perBay: 1 },
      front: 'lattice',
      porch: true,
      plaque: true,
      roof: { h: 3.0, form: 'xieshan', overhang: 1.5, ...SONG },
    });
    burner(b, TX, 3.8);
    lantern(b, TX - 2.0, 5.0, HALL_Z + 5.0);
    lantern(b, TX + 2.0, 5.0, HALL_Z + 5.0);
    // ginkgos planted in the court, still young
    ginkgo(b, TX - 4.4, 8.6, 6.0);
    ginkgo(b, TX + 4.4, 8.6, 6.0);
    b.collider(19.4, 12.6, { at: [TX, 0, HALL_Z] });
    b.collider(13.6, 5.6, { at: [TX, 0, GATE_Z] });

    // ---- school: its gate, the students' rooms, the lecture hall
    hallAt(b, SX, FRONT_Z, 0, {
      xw: [2.0, 3.0, 2.0],
      zw: [1.8, 1.8],
      base: 0.45,
      colH: 3.4,
      r: 0.18,
      timber,
      wall: plaster,
      stone,
      pad: 0.5,
      terrace: { stairs: ['+z', '-z'], stairW: 2.6 },
      front: 'gate',
      roof: { h: 1.3, form: 'xuanshan', overhang: 0.9, verge: 0.5, ...SONG, upturn: 0.3, ridgeEnds: 'none' },
    });
    studentRooms(b, timber, plaster);
    paving(b, SX, 10.0, 2.0, 18.4, tint(P.greyBrick, 0.1));
    hallAt(b, SX, -3.6, 0, {
      xw: [1.8, 2.1, 2.4, 2.1, 1.8],
      zw: [2.0, 2.6, 2.0],
      base: 0.7,
      colH: 4.0,
      r: 0.2,
      timber,
      wall: plaster,
      stone,
      pad: 0.6,
      front: 'lattice',
      porch: true,
      roof: { h: 2.2, form: 'xieshan', overhang: 0.95, ...SONG, upturn: 0.6, ridgeEnds: 'curl' },
    });
    b.collider(11.4, 7.8, { at: [SX, 0, -3.6] });
    b.collider(7.6, 4.2, { at: [SX, 0, FRONT_Z] });

    // ---- the garden behind
    garden(b);
  },
};
