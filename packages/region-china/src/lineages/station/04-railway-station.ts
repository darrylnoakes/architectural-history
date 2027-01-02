import { P, lamp, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { RAIL, boxes, clock, railPlatform, rickshaw, strokes, tankEngine, teakCoach, track } from './shared';

/*
 * The station of the Shanghai to Nanjing railway, 1906. It stands alone on a plot of 46 × 26 (x ±23,
 * z ±13) north of the moat. The street and the forecourt are at the front (+Z); behind the building
 * a low platform runs along X and two tracks (the line's one track, and the loop where trains pass) lie beyond it, centred at z = -9.0 and z = -11.25,
 * running out of both ends of the plot (rail tops at y = 0.43).
 */

const HXS = RAIL.hx;
const BW = 30.0; // the building, along X
const BZ0 = RAIL.plat.back; // its back wall, on the platform
const BZ1 = BZ0 + 7.0; // its front wall
const BH = 4.8; // wall height of the wings
const PW = 8.0; // the middle pavilion
const PH = 6.6;

function letters(b: Builder, x0: number, y: number, z: number, n: number, color: number): void {
  // a row of small upright marks for the Latin letters of the name: blocks, not real letters
  const list: [number, number, number, number, number, number][] = [];
  for (let i = 0; i < n; i++) {
    const w = i % 3 === 1 ? 0.28 : 0.22;
    list.push([x0 + i * 0.42, y, z, w, 0.34, 0.03], [x0 + i * 0.42, y + (i % 2 ? 0.14 : 0.0), z + 0.01, 0.06, 0.06, 0.03]);
  }
  boxes(b, list, color);
}

function nameBoard(b: Builder, x: number, y: number, z: number, facing: 1 | -1): void {
  b.box(6.4, 0.85, 0.1, P.white, { at: [x, y, z] });
  b.box(6.6, 0.08, 0.14, P.lacquerBlack, { at: [x, y + 0.85, z] });
  const zf = z + facing * 0.07;
  strokes(b, 2.2, 0.65, P.lacquerBlack, { at: [x - 1.6, y + 0.08, zf - facing * 0.04], facing: facing > 0 ? '+z' : '-z', n: 2 });
  letters(b, facing > 0 ? x + 0.1 : x - 2.9, y + 0.25, zf, 7, P.lacquerBlack);
}

export const railwayStation: BuildingDef = {
  id: 'railway-station',
  name: 'Railway station',
  style: 'Treaty-port brick, British railway manner',
  date: '1906',
  summary:
    'The Shanghai to Nanjing railway was built with British loans and under British engineers; trains ran from Shanghai to Suzhou in July 1906 and over the whole line to Nanjing in 1908. ' +
    'The station stood outside the walls, on open ground north of the moat, and a new suburb of hotels, warehouses and rickshaw stands grew up on the road from it to the city gate. ' +
    'It is a long single-storey building of red brick with round-arched windows and a taller middle pavilion with the clock, a veranda on iron columns along a low platform, and the station name on a board in Chinese and English. ' +
    'Suzhou station was badly damaged in the Japanese bombing of 1937 and rebuilt in 1940 and 1941. '+
    'The line had one track at first; the second was laid in 1959 toward Nanjing and in 1976 toward Shanghai.',
  materials: ['red brick', 'white render dressings', 'grey clay tiles', 'cast iron', 'timber', 'window glass'],
  modelledOn:
    'The first stations of the Shanghai to Nanjing railway (1906 to 1908), Suzhou among them, in general terms; the building and the tank engine are generic',
  influences: ['treaty-ports'],
  lookFor: [
    { label: 'Name board', note: 'The station name in Chinese and in English letters: the treaty-port railways were bilingual (here abstract marks stand for both).', at: [0, PH - 1.1, BZ1 + 0.3] },
    { label: 'Clock', note: 'Railway time: the station clock set the hours for a town that had lived by the drum tower and the sun.', at: [0, PH + 0.9, BZ1 + 0.3] },
    { label: 'Platform veranda', note: 'A lean-to roof on cast-iron columns shelters the low platform where passengers climb up into the carriages.', at: [-9.0, 3.4, BZ0 - 2.2] },
    { label: 'Tank engine', note: 'A small steam engine that carries its water in tanks beside the boiler and its coal behind the cab, of the kind British makers built for the line.', at: [-17.0, 3.2, RAIL.tracks[0]] },
    { label: 'Rickshaws', note: 'Rickshaws, new in the 1890s, waited in the forecourt to take passengers into the old city.', at: [-6.0, 1.2, 9.4] },
  ],
  build(b) {
    const brick = b.pick([P.brickShikumenRed, mix(P.brickShikumenRed, P.brickRed, 0.4)]);
    const trim = mix(P.whitewash, P.cream, 0.3);
    const roof = P.greyTile;
    const iron = P.castIron;
    const zc = (BZ0 + BZ1) / 2;
    const D = BZ1 - BZ0;

    // ---- the railway: two tracks, a low platform
    for (const z of RAIL.tracks) track(b, z, -HXS, HXS);
    railPlatform(b, -HXS, HXS, mix(P.jinshanGranite, P.gravel, 0.4), P.jinshanGranite);

    // ---- the building: two low wings and a taller middle pavilion
    b.box(BW + 0.3, 0.45, D + 0.3, tint(brick, -0.15), { at: [0, 0, zc] });
    const wingW = (BW - PW) / 2;
    b.sym((s) => {
      const x = s * (PW / 2 + wingW / 2);
      b.box(wingW, BH - 0.45, D, brick, { at: [x, 0.45, zc] });
      b.box(wingW + 0.2, 0.25, D + 0.2, trim, { at: [x, BH - 0.25, zc], jitter: false });
      b.hip(wingW + 0.9, D + 0.9, 2.3, roof, { at: [x, BH, zc] });
      b.chimney(0.5, 1.6, 0.6, brick, { at: [x + s * 3.0, BH + 0.7, zc - 0.8] });
    });
    b.box(PW, PH - 0.45, D + 0.6, brick, { at: [0, 0.45, zc] });
    b.box(PW + 0.2, 0.3, D + 0.8, trim, { at: [0, PH - 0.3, zc], jitter: false });
    b.gable(PW + 0.4, D + 1.0, 2.6, roof, { at: [0, PH, zc], ridge: 'z', overhang: 0.25, wall: brick });
    // a white pediment edge on the front gable, and the clock in it
    b.beam([-PW / 2 - 0.2, PH + 0.05, BZ1 + 0.38], [0, PH + 2.65, BZ1 + 0.38], 0.25, 0.25, trim);
    b.beam([PW / 2 + 0.2, PH + 0.05, BZ1 + 0.38], [0, PH + 2.65, BZ1 + 0.38], 0.25, 0.25, trim);
    clock(b, 1.1, [0, PH + 0.45, BZ1 + 0.5], { facing: '+z' });

    // ---- round-arched windows and doors with white keystones and sills, front and back
    for (const [z, f] of [[BZ1, '+z'], [BZ0, '-z']] as const) {
      const zz = z + (f === '+z' ? 0.3 : -0.3);
      // the pavilion: three tall arched doors, the name board over them
      for (const x of [-2.4, 0, 2.4]) {
        b.panel(1.7, 3.3, trim, { at: [x, 0.45, zz], facing: f, shape: 'round', depth: 0.05 });
        b.panel(1.4, 3.1, x === 0 ? P.windowDark : P.lacquerBrown, { at: [x, 0.45, zz], facing: f, shape: 'round', depth: 0.09 });
      }
      nameBoard(b, 0, PH - 1.6, zz + (f === '+z' ? 0.08 : -0.08), f === '+z' ? 1 : -1);
      // the wings: arched windows, and a door in each
      for (const s of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          const x = s * (PW / 2 + 1.3 + i * 2.55);
          const door = i === 1;
          if (door) {
            b.panel(1.5, 2.9, trim, { at: [x, 0.45, z], facing: f, shape: 'round', depth: 0.05 });
            b.panel(1.2, 2.75, P.lacquerBrown, { at: [x, 0.45, z], facing: f, shape: 'round', depth: 0.09 });
          } else {
            b.window(1.15, 2.3, { at: [x, 1.25, z], facing: f, shape: 'round', frame: trim, bars: [2, 3], border: 0.1 });
          }
        }
      }
    }
    b.sym((s) => b.window(1.15, 2.3, { at: [s * (BW / 2), 1.25, zc], facing: s > 0 ? '+x' : '-x', shape: 'round', frame: trim, bars: [2, 3], border: 0.1 }));
    b.collider(BW, D, { at: [0, 0, zc] });

    // ---- the veranda along the platform: a lean-to on cast-iron columns with a fretted valance
    const vL = BW + 6.0;
    const vD = 3.6;
    const vY = 3.6;
    b.shed(vL, vD, 0.7, mix(P.greyTile, P.steel, 0.3), { at: [0, vY, BZ0 - vD / 2], high: '+z' });
    const cols: [number, number, number, number, number, number][] = [];
    for (let i = 0; i <= 9; i++) cols.push([-vL / 2 + 0.3 + (i * (vL - 0.6)) / 9, RAIL.plat.y, BZ0 - vD + 0.3, 0.16, vY - RAIL.plat.y, 0.16]);
    cols.push([0, vY - 0.35, BZ0 - vD + 0.3, vL, 0.3, 0.12]);
    boxes(b, cols, iron);
    b.box(vL, 0.4, 0.05, mix(P.cream, P.oak, 0.3), { at: [0, vY - 0.42, BZ0 - vD + 0.02], jitter: false });
    for (let i = 0; i <= 9; i++) b.collider(0.3, 0.3, { at: [-vL / 2 + 0.3 + (i * (vL - 0.6)) / 9, 0, BZ0 - vD + 0.3] });
    // benches, a bell and a semaphore signal at the end of the platform
    boxes(b, [[-12.0, RAIL.plat.y, BZ0 - 0.6, 2.2, 0.45, 0.5], [10.0, RAIL.plat.y, BZ0 - 0.6, 2.2, 0.45, 0.5]], P.oak);
    b.cyl(0.18, 0.3, P.gold, { at: [4.6, 2.4, BZ0 - 0.1], segs: 6 });
    b.box(0.2, 7.0, 0.2, P.white, { at: [HXS - 1.2, 0, RAIL.plat.edge + 0.4] });
    b.box(1.2, 0.25, 0.06, P.doorRed, { at: [HXS - 1.8, 6.2, RAIL.plat.edge + 0.55] });
    b.box(0.5, 0.06, 0.5, P.black, { at: [HXS - 1.2, 7.0, RAIL.plat.edge + 0.4] });

    // ---- the train: a tank engine at the head of three teak carriages, ready to leave westward
    b.group({ at: [0, 0, RAIL.tracks[0]] }, () => {
      tankEngine(b, [-HXS + 1.2, 0, 0]);
      teakCoach(b, -5.4, 10.4, mix(P.oak, P.cedar, 0.4));
      teakCoach(b, 5.6, 10.4, mix(P.oak, P.cedar, 0.4));
      teakCoach(b, 16.6, 10.4, mix(P.doorGreen, P.oak, 0.35));
    });
    b.collider(44, 3.0, { at: [0, 0, RAIL.tracks[0]] });

    // ---- the forecourt: rammed gravel, rickshaws in a rank, lamps, a few travellers
    b.box(HXS * 2, 0.04, 13 - BZ1, mix(P.gravel, P.earth, 0.3), { at: [0, 0, (13 + BZ1) / 2], jitter: false });
    for (let i = 0; i < 5; i++) rickshaw(b, [-9.0 + i * 1.5, 0.04, 9.2], 0.15 * (i % 2 ? 1 : -1));
    for (const x of [-7.5, 7.5]) lamp(b, 'gas', [x, 0.04, BZ1 + 3.0], 0);
    for (const [x, z] of [[1.2, 7.8], [-3.0, 6.0], [4.5, 9.5], [-12.0, -5.4], [3.0, -6.4]] as const) {
      const y = z < BZ0 ? RAIL.plat.y : 0.04;
      b.figure({ at: [x, y, z], color: b.pick([P.doorBlue, P.lacquerBlack, mix(P.cream, P.reed, 0.3), P.cladGrey]) });
    }
    b.tree(8.5, { kind: 'round', at: [-19.5, 0, 9.0] });
    b.tree(8.0, { kind: 'round', at: [19.0, 0, 8.5] });
  },
};
