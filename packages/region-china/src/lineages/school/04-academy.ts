import { P, bays, mix, spread, tint, type BuildingDef, type Builder } from '@ah/kit';
import { HALL_Z, MING, TX, hallAt, mingCompound, mingRevisions, paving, rangeAt } from './shared';

/*
 * The Qing academy, built over the school garden behind the temple and the prefectural school
 * (z -13.6 .. -27.6), entered from the school through a door in the cross wall:
 *   students' rooms down the west side           x -17.4
 *   lecture hall, open to its court, fire gables  x -5.5, z -22.0
 *   two-storey library                            x  8.0, z -22.6
 *   tower of the god of literature (Kuixing)      x 16.0, z -17.8
 * Everything in front of the cross wall is the Ming temple and school, unchanged.
 */
const LECT_X = -5.5;
const LECT_Z = -22.0;
const LIB_X = 8.0;
const LIB_Z = -22.6;
const KUI_X = 16.0;
const KUI_Z = -17.8;

/** The two-storey library (cangshu lou): a plastered ground storey, a pent eave, an upper storey of lattice, a hip-and-gable roof. */
function library(b: Builder, timber: number, plaster: number): void {
  const xs = bays([2.6, 3.2, 2.6]);
  const W = 8.4;
  const D = 5.0;
  const base = 0.45;
  const h1 = 3.4;
  const h2 = 2.9;
  b.group({ at: [LIB_X, 0, LIB_Z] }, () => {
    b.terrace(W + 1.4, D + 1.4, base, P.jinshanGranite, { stairs: [{ side: '+z', w: 2.4 }], top: tint(P.jinshanGranite, 0.04) });
    // ground storey: brick walls (fire was the enemy of books), a door and two small windows
    b.box(W, h1, D, plaster, { at: [0, base, 0] });
    b.pillars(xs, [D / 2 + 0.05], 0.16, h1, timber, { at: [0, base, 0], base: null, segs: 5 });
    b.box(1.5, 2.2, 0.1, tint(timber, -0.05), { at: [0, base, D / 2 + 0.02] });
    b.sym((s) => b.lattice(1.3, 1.0, timber, { at: [s * 2.9, base + 1.2, D / 2 + 0.02], facing: '+z', pattern: 'grid', cells: [4, 3], backing: P.paperWindow }));
    // the pent eave round the ground storey, and the upper storey set on it
    const y1 = base + h1;
    b.eaveSkirt(W - 0.6, D - 0.6, 1.3, 0.75, P.greyTile, { at: [0, y1 - 0.25, 0], ...MING, upturn: 0.6, ridgeColor: P.greyTileLight, segs: 2 });
    b.box(W - 0.6, h2, D - 0.6, plaster, { at: [0, y1 + 0.4, 0] });
    b.box(W - 0.4, 0.3, D - 0.4, timber, { at: [0, y1 + 0.4 + h2 - 0.3, 0] });
    for (const x of spread(3, -(W - 0.6) / 2, (W - 0.6) / 2)) {
      b.lattice(2.2, 1.6, timber, { at: [x, y1 + 0.95, (D - 0.6) / 2], facing: '+z', pattern: 'diamond', cells: [5, 4], backing: P.paperWindow });
    }
    b.sym((s) => b.lattice(1.6, 1.3, timber, { at: [s * ((W - 0.6) / 2), y1 + 1.1, 0], facing: s > 0 ? '+x' : '-x', pattern: 'grid', cells: [4, 3], backing: P.paperWindow }));
    b.curvedRoof(W - 0.6, D - 0.6, 1.9, P.greyTile, { at: [0, y1 + 0.4 + h2, 0], form: 'xieshan', overhang: 1.0, ...MING, upturn: 0.85, ridgeColor: P.greyTileLight, wall: plaster });
  });
  b.collider(W + 1.4, D + 1.4, { at: [LIB_X, 0, LIB_Z] });
}

/**
 * The Kuixing tower: three hexagonal storeys of plastered brick with lattice windows, a pent eave at
 * each storey and a six-sided pyramid roof with a finial. Kuixing, the star-god of examination
 * success, stood with his brush on its top floor.
 */
function kuixingTower(b: Builder, timber: number, plaster: number): void {
  const r6 = (w: number) => w / 2 / Math.cos(Math.PI / 6);
  b.group({ at: [KUI_X, 0, KUI_Z] }, () => {
    b.cyl(r6(4.0), 0.6, P.jinshanGranite, { segs: 6, rotY: Math.PI / 6 });
    let y = 0.6;
    let wf = 3.0;
    const hs = [3.2, 2.6, 2.4];
    for (let i = 0; i < 3; i++) {
      const h = hs[i];
      b.cyl(r6(wf), h, plaster, { at: [0, y, 0], segs: 6, rotY: Math.PI / 6 });
      // a door below, lattice windows above, on the face to the court
      if (i === 0) b.box(0.9, 2.0, 0.1, tint(timber, -0.05), { at: [0, y, wf / 2 + 0.02] });
      else b.lattice(0.9, 1.1, timber, { at: [0, y + 0.7, wf / 2], facing: '+z', pattern: 'grid', cells: [3, 3], backing: P.paperWindow });
      b.lattice(0.8, 1.0, timber, { at: [Math.sin(Math.PI / 3) * (wf / 2), y + 0.8, Math.cos(Math.PI / 3) * (wf / 2)], facing: Math.PI / 3, pattern: 'grid', cells: [3, 3], backing: P.paperWindow });
      b.lattice(0.8, 1.0, timber, { at: [-Math.sin(Math.PI / 3) * (wf / 2), y + 0.8, Math.cos(Math.PI / 3) * (wf / 2)], facing: -Math.PI / 3, pattern: 'grid', cells: [3, 3], backing: P.paperWindow });
      y += h;
      if (i < 2) {
        b.eaveSkirt(wf, wf, 0.9, 0.6, P.greyTile, { at: [0, y - 0.2, 0], sides: 6, ...MING, upturn: 0.55, ridgeColor: P.greyTileLight, segs: 2 });
        y += 0.2;
        wf -= 0.35;
      }
    }
    b.curvedRoof(wf, wf, 2.0, P.greyTile, { at: [0, y, 0], form: 'pyramid', sides: 6, overhang: 1.0, ...MING, upturn: 0.7, ridgeColor: P.greyTileLight, finial: 1.0 });
  });
  b.collider(4.6, 4.6, { at: [KUI_X, 0, KUI_Z] });
}

export const academy: BuildingDef = {
  id: 'academy',
  name: 'Academy in the school grounds',
  style: 'Qing',
  date: '1713',
  summary:
    'By the Qing the government school taught little; candidates prepared for the examinations at academies (shuyuan), where a famous scholar lectured and the students lived and read. ' +
    'In 1713 the governor Zhang Boxing founded the Ziyang Academy inside the Suzhou prefectural school, to teach the philosophy of Zhu Xi; it grew into one of the leading academies of Jiangnan. ' +
    'Its buildings are those of a gentleman’s house rather than a temple: a lecture hall open to its court under a plain gable roof between stepped fire walls, a two-storey library, rows of students’ rooms, and a little hexagonal tower to Kuixing, the god of examination success. The temple of Confucius in front is unchanged.',
  materials: ['China fir, lacquered brown and red', 'lime-plastered brick', 'grey tiles', 'granite'],
  modelledOn:
    'The Ziyang Academy, founded in 1713 by Zhang Boxing, governor of Jiangsu, in the grounds of the Suzhou prefectural school. Its buildings do not survive; the plan and the forms here are those of a typical Jiangnan academy of the eighteenth century.',
  revisions: [
    {
      year: 1904,
      note: 'In 1904, as the examinations were being abolished (1905), the academy was closed and its buildings turned into a modern school to train teachers, with desks in rows, a blackboard and a flagpole. A school has occupied the grounds ever since.',
    },
    {
      year: 1966,
      note: 'In 1966 Red Guards smashed the images and tablets in the temple; it was closed and used as a store, and slogans went up along the front wall. The school behind went on.',
    },
    {
      year: 1985,
      note: 'Restored, the temple reopened in 1985 as the Suzhou Museum of Inscribed Stones: steles from across the city stand in its galleries and halls.',
    },
  ],
  lookFor: [
    {
      label: 'Lecture hall (jiangtang)',
      note: 'Open along its whole front to the court, where the master lectured to students seated in rows; its gable ends rise as stepped fire walls.',
      at: [LECT_X, 3.0, LECT_Z + 3.6],
    },
    {
      label: 'Library tower (cangshu lou)',
      note: 'Two storeys, with the books kept upstairs, away from the damp, behind thick brick walls against fire.',
      at: [LIB_X, 6.0, LIB_Z + 2.4],
    },
    {
      label: 'Kuixing tower',
      note: 'A small hexagonal tower to Kuixing, the star-god who decided who passed the examinations, set at a corner of the grounds by the rules of geomancy.',
      at: [KUI_X, 9.4, KUI_Z + 1.8],
    },
    {
      label: 'Students’ rooms',
      note: 'A range of small rooms where the students lived, read and copied out their essays.',
      at: [-17.0, 2.4, -19.0],
    },
    {
      label: 'Temple of Confucius',
      note: 'The temple in front is the Ming one, unchanged; the academy’s students joined in its sacrifices.',
      at: [TX, 13.0, HALL_Z],
    },
  ],
  build(b) {
    mingCompound(b, { garden: false });

    const brown = P.lacquerBrown;
    const plaster = P.whitewash;

    // ---- the academy court: paving from the door in the cross wall
    paving(b, -4.0, -16.0, 26.0, 2.0, tint(P.greyBrick, 0.1));
    paving(b, LECT_X, -17.8, 3.0, 1.6, tint(P.greyBrick, 0.1));

    // ---- students' rooms down the west side
    rangeAt(b, -17.4, -21.6, Math.PI / 2, 3, 3.4, 3.2, 2.9, brown, plaster);
    b.collider(3.8, 10.4, { at: [-17.4, 0, -21.6] });

    // ---- the lecture hall: five bays, open to the court, a flush gable roof between fire walls
    const lect = hallAt(b, LECT_X, LECT_Z, 0, {
      xw: [2.4, 2.8, 3.2, 2.8, 2.4],
      zw: [1.8, 2.6, 1.8],
      base: 0.5,
      colH: 4.0,
      r: 0.19,
      timber: brown,
      wall: plaster,
      pad: 0.5,
      front: 'open',
      porch: true,
      plaque: true,
      roof: { h: 2.3, form: 'yingshan', overhang: 0.8, sag: 0.38, upturn: 0, ridgeEnds: 'none' },
    });
    b.group({ at: [LECT_X, 0, LECT_Z] }, () => {
      b.sym((s) => b.stepGable(lect.D, lect.roofY, lect.ridgeY, plaster, { at: [s * (lect.W / 2 - 0.12), 0, 0], facing: s > 0 ? '+x' : '-x', steps: 3, sag: 0.38, extend: 0.9 }));
    });
    b.collider(lect.W + 1.2, lect.D + 1.0, { at: [LECT_X, 0, LECT_Z] });

    // ---- the library and the Kuixing tower
    library(b, brown, plaster);
    kuixingTower(b, mix(brown, P.lacquerRed, 0.4), plaster);
    // an osmanthus in the court
    b.blob(1.6, P.leafDark, { at: [3.2, 1.9, -16.4], stretch: [1, 1.1, 1] });
    b.cyl(0.12, 1.0, P.bark, { at: [3.2, 0, -16.4], segs: 5 });

    // ---- revisions, built last: 1904 the normal school, then the temple's fortunes
    if (b.since(1904)) {
      const q = { jitter: false };
      // desks in rows in the lecture hall, a blackboard on its back wall
      const back = LECT_Z + lect.zs[0] + 0.16;
      b.box(3.2, 1.2, 0.06, mix(P.lacquerBlack, P.glazeGreen, 0.25), { at: [LECT_X, 1.4, back], ...q });
      for (const z of [-0.6, 0.4, 1.4]) {
        for (const x of [-3.6, -1.2, 1.2, 3.6]) {
          b.box(1.6, 0.75, 0.5, P.tungOilWood, { at: [LECT_X + x, 0.5, LECT_Z + z], ...q });
          b.box(1.4, 0.45, 0.3, tint(P.tungOilWood, -0.08), { at: [LECT_X + x, 0.5, LECT_Z + z - 0.55], ...q });
        }
      }
      // a flagpole in the court
      b.box(0.8, 0.3, 0.8, P.jinshanGranite, { at: [-12.6, 0, -16.6], ...q });
      b.cyl(0.07, 9.0, P.white, { at: [-12.6, 0.3, -16.6], segs: 6, ...q });
      b.sphere(0.12, P.gold, { at: [-12.6, 9.35, -16.6], segs: 6, ...q });
    }
    if (b.since(1966)) {
      b.box(0.02, 1.0, 1.5, P.sloganRed, { at: [-12.6, 8.0, -15.8], jitter: false });
    }
    mingRevisions(b);
  },
};
