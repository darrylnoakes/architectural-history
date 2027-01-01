import { P, lamp, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { RAIL, bicycleRow, boxes, clock, dieselLoco, flag, greenCoach, railPlatform, strokes, track, wallRects } from './shared';

/*
 * The station rebuilt in the Mao years, on the same stand-alone plot as the station of 1906 (46 × 26,
 * x ±23, z ±13): the forecourt and the street at the front (+Z); behind the building a platform along
 * X and the same two tracks, centred at z = -9.0 and z = -11.25 (rail tops at y = 0.43).
 */

const HXS = RAIL.hx;
const BZ0 = RAIL.plat.back; // back wall, on the platform
const BZ1 = 5.4; // front wall
const BW = 36.0;
const FL = 4.2; // storey height
const TOP = FL * 2 + 0.9; // top of the parapet of the wings
const TW = 7.0; // the middle block and its tower
const TH = 17.0;

/** A row of standing boards on the roof, red with pale strokes: the slogan. */
function slogan(b: Builder, x0: number, x1: number, y: number, z: number, n: number): void {
  const step = (x1 - x0) / n;
  const list: [number, number, number, number, number, number][] = [];
  for (let i = 0; i < n; i++) list.push([x0 + (i + 0.5) * step, y, z, step - 0.25, 1.7, 0.12]);
  boxes(b, list, P.sloganRed);
  // the steel props behind the boards
  const props: [number, number, number, number, number, number][] = [];
  for (let i = 0; i <= n; i++) props.push([x0 + i * step, y - 0.05, z - 0.4, 0.08, 1.6, 0.8]);
  boxes(b, props, P.castIron);
  for (let i = 0; i < n; i++) strokes(b, (step - 0.25) * 0.8, 1.35, mix(P.cladYellow, P.white, 0.4), { at: [x0 + (i + 0.5) * step, y + 0.15, z + 0.06], facing: '+z', n: 1 });
}

/** A 1970s town bus: a boxy single-decker in cream and red on a lorry chassis, facing +X. */
function bus(b: Builder, x: number, z: number): void {
  return b.loose(() => {
    b.group({ at: [x, 0, z] }, () => {
      const L = 9.6;
      b.box(L, 1.0, 2.45, P.sloganRed, { at: [0, 0.5, 0] });
      b.box(L, 1.4, 2.45, mix(P.cream, P.concreteWhite, 0.3), { at: [0, 1.5, 0] });
      b.box(L - 0.3, 0.25, 2.3, mix(P.cream, P.steel, 0.3), { at: [0, 2.9, 0] });
      for (const s of [-1, 1]) {
        const rects: [number, number, number, number][] = [];
        for (let i = 0; i < 7; i++) rects.push([-L / 2 + 0.9 + i * 1.2, 1.65, 1.0, 0.95]);
        wallRects(b, rects, P.windowDark, [0, 0, s * 1.225], s > 0 ? '+z' : '-z', 0.02, { glow: false });
      }
      b.panel(2.0, 1.0, P.windowDark, { at: [L / 2, 1.65, 0], facing: '+x', depth: 0.03, glow: false });
      for (const wx of [-L / 2 + 1.8, L / 2 - 1.8]) b.sym((s) => b.log(0.48, 0.3, P.black, { at: [wx, 0, s * 1.05], axis: 'z', segs: 8 }));
    });
    b.collider(9.6, 2.5, { at: [x, 0, z] });
  });
}

export const rebuiltStation: BuildingDef = {
  id: 'rebuilt-station',
  name: 'Rebuilt railway station',
  style: 'Mao era',
  date: '1976',
  summary:
    'Under the People’s Republic the old stations were too small for the crowds that the railway now carried, and many were rebuilt between the 1960s and the early 1980s to standard designs. ' +
    'This one is a symmetrical block of rendered brick, two storeys high, with a clock tower in the middle crowned by a red star and a slogan on boards along the roof; there is no Chinese roof, which had been condemned as waste in 1955. ' +
    'A wide forecourt takes the bicycles and the buses, and behind the hall a long concrete canopy shelters the platform, where a diesel engine has replaced steam on the expresses. ' +
    'Nothing is left of the station of 1906.',
  materials: ['brick, cement-rendered', 'reinforced concrete', 'steel windows', 'terrazzo', 'asphalt'],
  modelledOn:
    'Generic: the rebuilt stations of the main lines of the 1960s and 1970s. Suzhou’s own station was rebuilt from 1976 and opened in 1982',
  influences: ['soviet-model'],
  lookFor: [
    { label: 'Clock tower', note: 'The tower in the middle of a strictly symmetrical front, with a clock on each face and a red star on top.', at: [0, TH - 2.6, BZ1 + 0.9] },
    { label: 'Slogan boards', note: 'Big boards of red with pale characters stood along the roofs of public buildings (here abstract strokes stand for the writing).', at: [-11.0, TOP + 1.0, BZ1 - 0.6] },
    { label: 'Bicycles', note: 'Rows of bicycles in the forecourt: in the 1970s almost everyone came to the station by bicycle, on foot or by bus.', at: [-12.0, 1.0, 8.3] },
    { label: 'Platform canopy', note: 'A long slab of reinforced concrete on a single row of columns: no iron, no timber.', at: [6.0, 4.0, BZ0 - 2.0] },
    { label: 'Diesel engine', note: 'A Dongfeng 4 diesel, built in China from 1969 (here in general terms), hauling green carriages with yellow lines.', at: [-15.0, 3.6, RAIL.tracks[0]] },
  ],
  build(b) {
    const render = b.pick([mix(P.cementRender, P.cream, 0.35), mix(P.cementRender, P.concreteWhite, 0.3)]);
    const trim = tint(render, 0.08);
    const zc = (BZ0 + BZ1) / 2;
    const D = BZ1 - BZ0;

    // ---- the railway: two tracks, a concrete platform and its canopy
    for (const z of RAIL.tracks) track(b, z, -HXS, HXS, { sleeper: P.concreteDark });
    railPlatform(b, -HXS, HXS, mix(P.concrete, P.paving, 0.4), P.concreteWhite);
    const cL = 40;
    const cz = (RAIL.plat.edge + BZ0) / 2;
    b.box(cL, 0.35, 3.8, P.concrete, { at: [0, 4.2, cz - 0.2] });
    const cols: [number, number, number, number, number, number][] = [];
    for (let i = 0; i < 8; i++) cols.push([-cL / 2 + 2.5 + i * ((cL - 5) / 7), RAIL.plat.y, cz, 0.35, 4.2 - RAIL.plat.y, 0.35]);
    boxes(b, cols, P.concreteDark);
    for (const [x, , z] of cols) b.collider(0.5, 0.5, { at: [x, 0, z] });

    // ---- the building: a long block, a taller middle with the tower, flat roofs behind parapets
    b.box(BW + 0.4, 0.4, D + 0.4, P.concreteDark, { at: [0, 0, zc] });
    b.box(BW, TOP - 0.4, D, render, { at: [0, 0.4, zc] });
    b.box(BW + 0.3, 0.3, D + 0.3, trim, { at: [0, TOP - 0.3, zc], jitter: false });
    b.box(BW + 0.15, 0.2, D + 0.15, trim, { at: [0, FL + 0.3, zc], jitter: false });
    // a low parapet round the flat roof
    boxes(b, [
      [0, TOP, BZ1 - 0.12, BW, 0.55, 0.25],
      [0, TOP, BZ0 + 0.12, BW, 0.55, 0.25],
      [BW / 2 - 0.12, TOP, zc, 0.25, 0.55, D],
      [-BW / 2 + 0.12, TOP, zc, 0.25, 0.55, D],
    ], trim);
    // the middle block stands forward and higher, with the entrance and the tower
    const mz = zc + 0.6;
    b.box(TW + 4.0, TOP + 1.4, D + 1.2, trim, { at: [0, 0, mz] });
    b.box(TW, TH - TOP - 1.4, TW - 1.2, render, { at: [0, TOP + 1.4, mz] });
    b.box(TW + 0.4, 0.5, TW - 0.8, trim, { at: [0, TH - 0.5, mz], jitter: false });
    b.box(TW - 1.6, 1.4, TW - 2.6, render, { at: [0, TH, mz] });
    for (const [f, z] of [['+z', mz + (TW - 1.2) / 2], ['-z', mz - (TW - 1.2) / 2]] as const) clock(b, 2.2, [0, TH - 3.2, z], { facing: f, rim: P.cladGrey });
    for (const [f, x] of [['+x', TW / 2], ['-x', -TW / 2]] as const) clock(b, 2.2, [x, TH - 3.2, mz], { facing: f, rim: P.cladGrey });
    // the red star on a mast on the tower
    b.cyl(0.1, 2.4, P.steel, { at: [0, TH + 1.4, mz], segs: 6 });
    const star: [number, number][] = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const r = i % 2 ? 0.45 : 1.1;
      star.push([Math.sin(a) * r, 1.1 + Math.cos(a) * r]);
    }
    b.extrude(star, 0.25, P.sloganRed, { at: [0, TH + 3.0, mz], glow: true });

    // ---- windows: tall steel windows in a grid, as merged panes; the entrance under a canopy
    for (const [z, f] of [[BZ1, '+z'], [BZ0, '-z']] as const) {
      const rects: [number, number, number, number][] = [];
      for (let k = 0; k < 2; k++) {
        for (let i = 0; i < 6; i++) {
          for (const s of [-1, 1]) rects.push([s * (TW / 2 + 3.0 + i * 2.35), 0.4 + k * FL + 0.9, 1.5, 2.5]);
        }
      }
      wallRects(b, rects, P.windowDark, [0, 0, z], f, 0.04);
      const sills: [number, number, number, number][] = rects.map(([u, y, w]) => [u, y - 0.12, w + 0.2, 0.12]);
      wallRects(b, sills, trim, [0, 0, z], f, 0.07);
      // the middle block: a tall window over three doors
      const zm = f === '+z' ? mz + (D + 1.2) / 2 : mz - (D + 1.2) / 2;
      wallRects(b, [[-2.2, 0.4, 1.8, 2.8], [0, 0.4, 1.8, 2.8], [2.2, 0.4, 1.8, 2.8]], mix(P.windowDark, P.steel, 0.2), [0, 0, zm], f, 0.04);
      wallRects(b, [[0, 4.4, 6.4, 4.2]], P.windowDark, [0, 0, zm], f, 0.04);
      const ft = f === '+z' ? 1 : -1;
      b.box(TW + 3.0, 0.3, 2.4, P.concrete, { at: [0, 3.5, zm + ft * 1.2] });
      // the station name in large characters along the front of the middle block
      if (f === '+z') strokes(b, 7.0, 1.0, P.sloganRed, { at: [0, TOP - 0.2, zm + 0.02], facing: '+z', n: 4 });
    }
    b.sym((s) => {
      const rects: [number, number, number, number][] = [];
      for (let k = 0; k < 2; k++) for (const zz of [-2.4, 2.4]) rects.push([s * zz, 0.4 + k * FL + 0.9, 1.5, 2.5]);
      wallRects(b, rects, P.windowDark, [s * (BW / 2), 0, zc], s > 0 ? '+x' : '-x', 0.04);
    });
    slogan(b, -BW / 2 + 1.0, -TW / 2 - 2.6, TOP + 0.4, BZ1 - 0.7, 6);
    slogan(b, TW / 2 + 2.6, BW / 2 - 1.0, TOP + 0.4, BZ1 - 0.7, 6);
    b.collider(BW, D, { at: [0, 0, zc] });
    b.collider(TW + 4.0, D + 1.2, { at: [0, 0, mz] });

    // ---- the train: a diesel and green carriages
    b.group({ at: [0, 0, RAIL.tracks[0]] }, () => {
      dieselLoco(b, [-HXS + 0.6, 0, 0]);
      greenCoach(b, 9.6);
    });
    b.collider(46, 3.2, { at: [0, 0, RAIL.tracks[0]] });

    // ---- the forecourt: asphalt, a flagpole, lamps, rows of bicycles, a bus
    b.box(HXS * 2, 0.05, 13 - BZ1, mix(P.asphalt, P.concrete, 0.35), { at: [0, 0, (13 + BZ1) / 2], jitter: false });
    flag(b, [0, 0.05, 11.2], 10.0, P.sloganRed, { w: 2.4, d: 1.6 });
    b.loose(() => { b.box(0.4, 0.4, 0.05, P.cladYellow, { at: [0.45, 10.0 - 0.6, 11.2], jitter: false }); });
    bicycleRow(b, -19.0, -6.0, 8.3, P.black);
    bicycleRow(b, -19.0, -9.0, 10.4, mix(P.black, P.doorBlue, 0.3));
    bus(b, 13.0, 9.6);
    for (const x of [-4.0, 4.0]) lamp(b, 'modern', [x, 0.05, 12.2], Math.PI);
    for (const [x, z] of [[-3.0, 7.4], [2.0, 9.0], [-1.0, 6.8], [6.0, 7.0], [-8.0, -5.6], [4.0, -6.2], [10.0, -5.0]] as const) {
      const y = z < BZ0 ? RAIL.plat.y : 0.05;
      b.figure({ at: [x, y, z], color: b.pick([P.doorBlue, mix(P.doorGreen, P.cladGrey, 0.4), P.cladGrey, P.doorBlue]) });
    }
    b.tree(7.5, { kind: 'poplar', at: [-21.5, 0, 9.5] });
    b.tree(7.5, { kind: 'poplar', at: [21.5, 0, 9.5] });
  },
};
