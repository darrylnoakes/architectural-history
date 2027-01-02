import { P, bays, bracketBandHeight, mix, spread, tint, type BuildingDef, type Builder } from '@ah/kit';
import { bell, buddha, censer, ginkgo, guardian, hallFrame, range, roofSeat, strokes, wall } from './shared';

/*
 * The Ming temple, the set piece: an ochre wall along the street with the gate hall in it (two
 * guardians inside), bell tower to the east and drum tower to the west of the first court, the
 * Mahavira hall on a moulded platform with a double-eaved hip-and-gable roof and a band of small
 * bracket sets, a dharma hall behind; an incense burner and two ginkgos. Burnt in 1860.
 */

const CX = 19.4; // compound wall, half width
const ZF = 30; // street wall
const ZBK = -31; // back wall
// the Mahavira hall: a core of three bays inside an outer aisle (five bays across the front)
const CORE_X = bays([4.0, 5.6, 4.0]);
const CORE_Z = bays([3.6, 4.4, 3.6]);
const AISLE = 2.6;
const OUT_X = [CORE_X[0] - AISLE, ...CORE_X, CORE_X[3] + AISLE];
const OUT_Z = [CORE_Z[0] - AISLE, ...CORE_Z, CORE_Z[3] + AISLE];
const CW = CORE_X[3] - CORE_X[0]; // 13.6
const CD = CORE_Z[3] - CORE_Z[0]; // 11.6
const OW = CW + 2 * AISLE;
const OD = CD + 2 * AISLE;
const HZ = -3; // centre of the hall
const BASE = 1.4;
const COLH = 4.4; // outer columns
const COREH = 8.6; // core columns, platform to beam top
const UP_RISE = 4.2;
const UP_SAG = 0.42;
const UP_BR = { size: 0.24, tiers: 2, perBay: 1, xs: CORE_X, zs: CORE_Z };
const UP_Y = roofSeat(BASE + COREH + bracketBandHeight(UP_BR), UP_RISE, UP_SAG, CD / 2, UP_BR);

/** A two-storey tower for the bell or the drum: a plastered brick lower storey, a timber upper storey, a hip-and-gable roof. */
function tower(b: Builder, at: [number, number, number], kind: 'bell' | 'drum', timber: number, plaster: number, tile: number = P.greyTile, ridge: number = P.greyTileLight): void {
  b.collider(5.6, 5.6, { at });
  b.group({ at }, () => {
    const s = 5.2;
    b.terrace(s + 0.6, s + 0.6, 0.4, P.jinshanGranite, {});
    // the lower storey: brick, plastered, an arched door on the court side
    b.box(s, 3.6, s, plaster, { at: [0, 0.4, 0] });
    b.panel(1.4, 2.4, P.windowDark, { at: [-s / 2, 0.4, 0], facing: kind === 'bell' ? '-x' : '+x', shape: 'round', glow: false });
    b.panel(1.4, 2.4, P.windowDark, { at: [s / 2, 0.4, 0], facing: kind === 'bell' ? '+x' : '-x', shape: 'round', glow: false });
    b.eaveSkirt(s - 0.4, s - 0.4, 1.3, 0.8, tile, { at: [0, 3.65, 0], sag: 0.35, upturn: 0.7, sweep: 0.5, ridgeColor: ridge, segs: 2 });
    // the upper storey: four timber posts, a railing, the bell or drum hung inside
    const xs = [-1.9, 1.9];
    b.pillars(xs, xs, 0.16, 3.0, timber, { at: [0, 4.0, 0], base: null, segs: 6 });
    b.box(4.2, 0.25, 4.2, timber, { at: [0, 4.0, 0] });
    for (const f of ['+z', '-z', '+x', '-x'] as const) {
      const ang = { '+z': 0, '-z': Math.PI, '+x': Math.PI / 2, '-x': -Math.PI / 2 }[f];
      b.group({ rotY: ang }, () => {
        b.box(3.8, 0.08, 0.08, P.lacquerRed, { at: [0, 4.95, 1.95] });
        b.box(3.8, 0.5, 0.05, P.lacquerRed, { at: [0, 4.3, 1.95] });
      });
    }
    b.box(4.3, 0.3, 4.3, timber, { at: [0, 6.75, 0] });
    if (kind === 'bell') {
      b.box(2.8, 0.2, 0.2, timber, { at: [0, 6.5, 0] });
      bell(b, [0, 4.6, 0], 1.9);
    } else {
      b.loose(() => {
        b.log(0.9, 1.0, P.lacquerRed, { at: [0, 4.4, -0.5], axis: 'z', segs: 10 });
        b.box(1.8, 0.4, 0.3, timber, { at: [0, 4.25, 0] });
      });
    }
    b.curvedRoof(3.8, 3.8, 2.0, tile, { at: [0, 7.05, 0], form: 'xieshan', overhang: 1.2, sag: 0.42, upturn: 1.0, sweep: 0.5, segs: 2, ridgeColor: ridge, ridgeEnds: 'curl', ridgeH: 0.3, wall: plaster });
  });
}

export const mingTemple: BuildingDef = {
  id: 'ming-temple',
  name: 'Ming temple',
  style: 'Ming, Jiangnan',
  date: 'c. 1420',
  summary:
    'The temple as Jiangnan knew it for five hundred years, laid out on a plan that the Ming made standard: an ochre-yellow wall along the street, a gate hall with two guardian figures, a bell tower to the east and a drum tower to the west of the first court, then the main hall, the Mahavira hall (daxiongbaodian), and a dharma hall behind for preaching. ' +
    'The main hall stands on a moulded stone platform under a double-eaved hip-and-gable roof, the eaves now steep and swept sharply up at the corners; the bracket sets have shrunk to a small decorative band. ' +
    'Like most of the temples of Suzhou and the towns round it, it was burnt in the Taiping war in 1860.',
  materials: ['timber frame (fir), lacquered', 'brick walls, limewashed and ochre-washed', 'grey clay tiles', 'granite', 'bronze'],
  modelledOn: 'Generic: the standard Ming plan of the Chan monasteries of Jiangnan (gate hall, bell and drum towers, main hall, dharma hall on one axis). No Ming temple of the region survives complete; most were burnt in 1860.',
  lookFor: [
    { label: 'Double-eaved roof', note: 'A second, lower eave round the hall below the main roof: a mark of rank kept for the most important halls.', at: [OW / 2 + 0.6, BASE + COLH + 1.0, HZ + OD / 2 + 0.6] },
    { label: 'Bell and drum towers', note: 'The bell to the east and the drum to the west, struck at dawn and dusk to mark the monks\' day.', at: [12.2, 6.6, 13.6] },
    { label: 'Gate hall and guardians', note: 'The way in through the street wall, guarded inside by two fierce figures who keep evil out.', at: [0, 2.2, ZF + 0.4] },
    { label: 'Small bracket band', note: 'The bracket sets under the upper eave are now small and close-set, more ornament than structure.', at: [CW / 2 + 0.3, BASE + COREH + 0.3, HZ + CD / 2 + 0.3] },
    { label: 'Ochre wall', note: 'Temple walls along the street were washed ochre yellow, the colour that marked a Buddhist temple in the town.', at: [-13, 3.0, ZF + 0.3] },
  ],
  build(b) {
    const timber = b.pick([mix(P.lacquerRed, P.lacquerBrown, 0.5), mix(P.lacquerRed, P.lacquerBrown, 0.65)]);
    const plaster = P.whitewash;
    const ochre = P.templeYellow;
    const tile = P.greyTile;
    const ridge = P.greyTileLight;
    const stone = P.jinshanGranite;

    // ---- the courts, paved
    b.box(2 * CX - 0.6, 0.03, ZF - ZBK - 0.6, mix(P.jinshanGranite, P.gravel, 0.5), { at: [0, 0, (ZF + ZBK) / 2] });
    b.box(3.4, 0.06, 15, stone, { at: [0, 0, 16] });

    // ---- walls: ochre on the street, white round the sides and back
    wall(b, -CX, ZF, -6.4, ZF, 4.4, ochre, { t: 0.5, base: P.greyBrick });
    wall(b, 6.4, ZF, CX, ZF, 4.4, ochre, { t: 0.5, base: P.greyBrick });
    wall(b, -CX, ZBK, CX, ZBK, 4.0, plaster);
    wall(b, -CX, ZBK, -CX, ZF - 0.3, 4.0, plaster);
    wall(b, CX, ZBK, CX, ZF - 0.3, 4.0, plaster);

    // ---- the gate hall: a brick front with three arched gateways, a timber hall behind
    b.collider(13, 6.4, { at: [0, 0, ZF - 2.6] });
    b.group({ at: [0, 0, ZF - 2.6] }, () => {
      const xs = bays([3.8, 4.6, 3.8]);
      const zs = [-2.6, 2.6];
      b.terrace(13, 6.4, 0.5, stone, { stairs: [{ side: '-z', w: 3.6 }] });
      b.archWall(12.4, 4.4, 0.6, ochre, { at: [0, 0.5, 2.6], openings: 3, openW: 1.9, openH: 3.0, shape: 'round' });
      b.box(12.4, 0.12, 0.7, P.greyBrick, { at: [0, 4.9, 2.6] });
      // a plaque over the middle gate
      b.panel(2.4, 0.8, P.lacquerBlack, { at: [0, 3.75, 2.92], facing: '+z' });
      strokes(b, [0, 3.85, 3.0], '+z', 2, 0.42, P.gold);
      b.pillars(xs, [zs[0]], 0.24, 4.4, timber, { at: [0, 0.5, 0], segs: 6 });
      b.box(12.4, 0.4, 0.3, timber, { at: [0, 4.5, zs[0]] });
      b.sym((s) => b.box(0.4, 4.4, 5.2, plaster, { at: [s * 6.0, 0.5, 0] }));
      // the guardians in the side bays, facing the passage
      b.sym((s) => guardian(b, [s * 3.9, 0.5, 0.4], -s * Math.PI / 2 + Math.PI / 6 * s, s > 0 ? P.doorBlue : P.lacquerRed));
      b.curvedRoof(12.2, 5.2, 2.7, tile, { at: [0, 4.9, 0], form: 'xieshan', overhang: 1.2, sag: 0.42, upturn: 1.1, sweep: 0.5, segs: 2, ridgeColor: ridge, ridgeEnds: 'curl', wall: plaster });
    });

    // ---- the bell tower (east) and drum tower (west)
    tower(b, [12.4, 0, 13.6], 'bell', timber, plaster);
    tower(b, [-12.4, 0, 13.6], 'drum', timber, plaster);

    // ---- the first court: the incense burner and two ginkgos
    censer(b, [0, 0, 10.5], 1.15);
    ginkgo(b, [-6.2, 0, 19.5], 14);
    ginkgo(b, [6.2, 0, 19.5], 13.2);

    // ---- the Mahavira hall
    b.collider(OW + 2.4, OD + 2.4 + 3, { at: [0, 0, HZ + 1.5] });
    b.group({ at: [0, 0, HZ] }, () => {
      // a moulded (Sumeru) platform with a balustrade, and a broad terrace in front of it
      b.terrace(OW + 2.4, OD + 2.4, BASE, tint(stone, -0.04), { profile: 'sumeru', stairs: [{ side: '+z', w: 4.4 }, { side: '-z', w: 3 }], balustrade: tint(stone, 0.06), top: stone });
      // the outer aisle: columns, walls, the front of lattice, the lower eave on a small bracket band
      const lowBr = { size: 0.22, tiers: 2, perBay: 0, only: ['+z'] as ('+z')[] };
      const lowTop = hallFrame(b, {
        xs: OUT_X,
        zs: OUT_Z,
        base: BASE,
        colH: COLH,
        r: 0.22,
        timber,
        plaster,
        doors: 'lattice',
        windows: 'grid',
        doorBays: 1,
        bracket: lowBr,
        segs: 6,
      });
      b.eaveSkirt(CW, CD, AISLE + 1.4, 1.9, tile, { at: [0, lowTop - 0.15, 0], sag: 0.4, upturn: 1.1, sweep: 0.45, ridgeColor: ridge });
      // the core columns rise through the lower roof; the wall between the two eaves
      b.pillars(CORE_X, CORE_Z, 0.26, COREH, timber, { at: [0, BASE, 0], only: 'perimeter', base: null, segs: 6 });
      const clear = lowTop + 1.6;
      const ch = BASE + COREH - 0.4 - clear;
      b.box(CW, ch, 0.3, plaster, { at: [0, clear, CORE_Z[3]] });
      b.box(CW, ch, 0.3, plaster, { at: [0, clear, CORE_Z[0]] });
      b.sym((s) => b.box(0.3, ch, CD, plaster, { at: [s * CORE_X[3], clear, 0] }));
      for (const z of [CORE_Z[0], CORE_Z[3]]) b.box(CW + 0.4, 0.42, 0.32, timber, { at: [0, BASE + COREH - 0.42, z] });
      b.sym((s) => b.box(0.32, 0.42, CD + 0.4, timber, { at: [s * CORE_X[3], BASE + COREH - 0.42, 0] }));
      // a plaque between the eaves
      b.panel(2.6, 1.0, P.lacquerBlack, { at: [0, clear + 0.25, CORE_Z[3] + 0.15], facing: '+z' });
      strokes(b, [0, clear + 0.35, CORE_Z[3] + 0.22], '+z', 3, 0.42, P.gold);
      // the upper bracket band and roof
      b.bracketBand(CW, CD, timber, { at: [0, BASE + COREH, 0], ...UP_BR });
      b.curvedRoof(CW, CD, UP_RISE, tile, { at: [0, UP_Y, 0], ridge: 'x', form: 'xieshan', overhang: 1.3, sag: UP_SAG, upturn: 1.2, sweep: 0.5, ridgeColor: ridge, ridgeEnds: 'dragon', ridgeH: 0.6, wall: plaster });
      if (b.cutaway) buddha(b, [0, BASE, -1.2], 1.2);
    });

    // ---- the dharma hall behind: five bays, single eave, no brackets
    range(b, [0, 0, ZBK + 5.2], 0, 22, 8, 4.0, 3.0, { wall: plaster, timber, form: 'xieshan', sag: 0.42, upturn: 1.0, sweep: 0.5, overhang: 1.1, ridgeEnds: 'curl', rooms: 3, base: 0.6, segs: 3 });
    void spread;
  },
};
