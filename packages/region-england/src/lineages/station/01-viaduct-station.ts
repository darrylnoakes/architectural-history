import { P, lamp, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import {
  EDGE,
  FACE,
  PLAT_Y,
  RAIL_TOP,
  TRACK,
  flightSteps,
  horseCab,
  paneRects,
  northParapet,
  onFlight,
  railing,
  switchback,
  viaduct,
  wheels,
  type Stair,
  type XY,
} from './shared';

// the short timber platform, bracketed off the spandrels
const XP0 = -15;
const XP1 = 9;
const ZO = -4.4; // its outer edge
// the covered stair: two flights side by side against the platform's outer edge
const STAIR: Stair = { x0: -18.4, x1: -1.0, zBack: ZO, lanes: 2, laneW: 1.5, landing: 1.6, start: 'east' };
// the booking office at the foot of the arches
const OX = 6;
const OZ = -3.4;
const OW = 10;
const OD = 5.6;
const OH = 3.9; // eaves
const OR = 3.3; // roof rise, about 50 degrees
const ZF = OZ + OD / 2; // its street front
const PORCH = 1.6; // how far the porch stands forward

/** A Tudor (four-centred) arch outline w wide and h tall to the apex. */
function tudorArch(w: number, h: number): XY[] {
  const a = w / 2;
  const rise = Math.min(w * 0.32, h * 0.3);
  const hs = h - rise;
  return [[-a, 0], [a, 0], [a, hs], [a * 0.82, hs + rise * 0.55], [a * 0.45, hs + rise * 0.88], [0, h], [-a * 0.45, hs + rise * 0.88], [-a * 0.82, hs + rise * 0.55], [-a, hs]];
}

/** A stone-mullioned window with a hood mould over it, on the wall facing +Z of a group. */
function mullioned(b: Builder, x: number, y: number, z: number, w: number, h: number, stone: number, lights: number): void {
  b.window(w, h, { at: [x, y, z], facing: '+z', frame: stone, bars: [lights, 2], border: 0.12 });
  b.box(w + 0.36, 0.14, 0.16, stone, { at: [x, y + h + 0.12, z + 0.06] });
  b.sym((s) => b.box(0.14, 0.34, 0.16, stone, { at: [x + s * (w / 2 + 0.11), y + h - 0.2, z + 0.06] }));
}

/** A parapet gable with a stone coping, a kneeler at each foot and a finial, on a wall facing +X of a group. */
function parapetGable(b: Builder, span: number, rise: number, brick: number, stone: number): void {
  const a = span / 2 + 0.3;
  b.group({ rotY: Math.PI / 2 }, () => {
    b.extrude([[-a, 0], [a, 0], [0, rise + 0.6]], 0.5, brick, { at: [0, -0.1, 0] });
  });
  b.sym((s) => {
    b.beam([0, -0.05, s * a], [0, rise + 0.5, 0], 0.62, 0.2, stone);
    b.box(0.66, 0.35, 0.5, stone, { at: [0, -0.15, s * (a - 0.2)] });
  });
  b.cyl(0.16, 0.8, stone, { at: [0, rise + 0.45, 0], segs: 6 });
  b.cone(0.2, 0.4, stone, { at: [0, rise + 1.25, 0], segs: 6 });
}

/** Tall Tudor chimney: a square base and a pair of octagonal shafts with moulded caps. */
function tudorChimney(b: Builder, at: [number, number, number], brick: number, stone: number): void {
  b.group({ at }, () => {
    b.box(1.1, 1.3, 0.7, brick);
    b.box(1.2, 0.15, 0.8, stone, { at: [0, 1.3, 0] });
    b.sym((s) => {
      b.cyl(0.22, 1.7, brick, { at: [s * 0.28, 1.45, 0], segs: 6 });
      b.cyl(0.3, 0.18, brick, { at: [s * 0.28, 3.15, 0], segs: 6 });
    });
  });
}

/** A four-wheeled carriage of the 1840s, `L` long, centred at local x: three compartments a side. */
function carriage(b: Builder, x: number, L: number, body: number): void {
  return b.loose(() => {
    b.group({ at: [x, 0, 0] }, () => {
      b.box(L + 0.3, 0.25, 2.1, P.black, { at: [0, 0.8, 0] });
      b.box(L, 1.75, 2.35, body, { at: [0, 1.05, 0] });
      b.box(L + 0.1, 0.12, 2.45, P.black, { at: [0, 1.0, 0] }); // waist of the frame
      b.vault(2.4, L + 0.1, mix(P.black, P.lead, 0.4), { at: [0, 2.8, 0], axis: 'x', squash: 0.18, segs: 8 });
      for (const s of [-1, 1] as const) {
        const doors: [number, number, number, number][] = [];
        const panes: [number, number, number, number][] = [];
        for (const c of [-1, 0, 1]) {
          const cx = (c * L) / 3;
          doors.push([cx, 1.15, 0.7, 1.45]);
          panes.push([cx, 1.95, 0.45, 0.5], [cx - 0.66, 2.0, 0.42, 0.45], [cx + 0.66, 2.0, 0.42, 0.45]);
        }
        paneRects(b, doors, tint(body, -0.12), s * 1.19, s);
        paneRects(b, panes, P.windowDark, s * 1.2, s);
      }
      for (const wx of [-L * 0.3, L * 0.3]) wheels(b, wx, 0.5, P.black);
      for (const lx of [-L / 3, 0, L / 3]) b.cyl(0.11, 0.28, P.black, { at: [lx, 3.2, 0], segs: 4 }); // lamp tops
    });
  });
}

/**
 * A train of 1848 standing at the platform, facing -X with its front at local x = 0: a "single"
 * (one pair of tall driving wheels) with no cab, only a weatherboard, its tender and two carriages.
 */
function earlyTrain(b: Builder, x: number): void {
  return b.loose(() => {
    const green = mix(P.doorGreen, P.black, 0.25);
    const brass = P.gold;
    b.group({ at: [x, RAIL_TOP, TRACK] }, () => {
      b.group({ at: [3.2, 0, 0] }, () => {
        b.box(6.0, 0.3, 2.1, P.black, { at: [0, 0.85, 0] });
        b.box(0.25, 0.5, 2.5, P.doorRed, { at: [-3.05, 0.75, 0] }); // buffer beam
        b.sym((s) => b.log(0.12, 0.35, P.black, { at: [-3.35, 0.88, s * 0.85], segs: 6 }));
        b.log(0.62, 3.6, green, { at: [-0.5, 1.15, 0], segs: 12 }); // boiler
        for (const bx of [-1.6, 0.6]) b.log(0.64, 0.07, brass, { at: [bx, 1.13, 0], segs: 10 });
        b.box(0.9, 1.5, 1.5, P.black, { at: [-2.55, 1.1, 0] }); // smokebox
        b.cyl(0.2, 1.7, P.black, { at: [-2.55, 2.6, 0], rTop: 0.25, segs: 8 }); // tall chimney
        b.cyl(0.32, 0.12, P.black, { at: [-2.55, 4.3, 0], segs: 8 });
        b.cyl(0.26, 0.45, brass, { at: [-0.5, 2.3, 0], segs: 8 });
        b.dome(0.26, brass, { at: [-0.5, 2.75, 0], segs: 8 });
        b.box(1.3, 1.85, 1.6, green, { at: [2.0, 1.05, 0] }); // firebox
        b.dome(0.62, brass, { at: [2.0, 2.9, 0], segs: 8, squash: 0.8 }); // raised dome over the firebox
        b.box(0.08, 1.2, 1.9, green, { at: [2.75, 2.0, 0] }); // the weatherboard: no cab yet
        b.sym((s) => b.panel(0.34, 0.34, P.windowDark, { at: [2.79, 2.55, s * 0.5], facing: '+x', shape: 'circle', glow: false }));
        b.box(0.9, 0.1, 2.0, P.oak, { at: [2.85, 1.15, 0] }); // footplate
        wheels(b, -2.1, 0.55, P.black);
        wheels(b, 0.2, 0.95, green);
        wheels(b, 2.2, 0.55, P.black);
        b.sym((s) => b.box(2.1, 0.12, 0.2, green, { at: [0.2, 1.9, s * 0.95] })); // splashers over the drivers
        b.sym((s) => b.log(0.24, 1.1, P.black, { at: [-1.6, 0.6, s * 1.05], segs: 8 })); // outside cylinders
      });
      b.group({ at: [8.4, 0, 0] }, () => {
        b.box(4.0, 0.3, 2.1, P.black, { at: [0, 0.85, 0] });
        b.box(3.8, 1.3, 2.1, green, { at: [0, 1.15, 0] });
        b.box(3.0, 0.3, 1.7, P.black, { at: [0, 2.45, 0] });
        for (const wx of [-1.3, 1.3]) wheels(b, wx, 0.5, P.black);
      });
      carriage(b, 14.0, 6.2, mix(P.doorRed, P.oakDark, 0.55));
      carriage(b, 20.6, 6.2, mix(P.oak, P.cedar, 0.5));
    });
  });
}

export const viaductStation: BuildingDef = {
  id: 'viaduct-station',
  name: 'High-level station',
  style: 'Early Victorian, Tudor manner',
  date: 'c. 1848',
  summary:
    'The railway reached the town in 1848, at the end of the Railway Mania, on a brick viaduct that crosses the valley at the height of the chimneys. ' +
    'The company put a small station where the line passed over the road: a booking office at the foot of the arches, of red brick with stone dressings, steep coped gables, mullioned windows and tall chimneys, in the Tudor manner the early companies liked for country stations, and a covered timber stair climbing fifteen metres to a short platform of planks bracketed out from the viaduct. ' +
    'A semaphore signal, a kind first used in the early 1840s, guards the line, and the cabs wait in the yard below. The railways ran on London time from the late 1840s, decades before the law made Greenwich time the nation’s in 1880.',
  materials: ['red brick', 'sandstone dressings', 'Welsh slate', 'timber stair and platform', 'wrought-iron rails', 'brick viaduct'],
  influences: ['industrial-export'],
  lookFor: [
    { label: 'Tudor booking office', note: 'Steep gables with stone copings and finials, stone-mullioned windows with hood moulds and clustered chimneys: the picturesque Tudor that early companies used to make the railway look respectable.', at: [OX + OW / 2 + 0.4, OH + 1.6, OZ] },
    { label: 'Covered stair', note: 'Two flights of timber steps under a slated roof, on tall timber legs, climbing from the booking office to the platform fifteen metres up.', at: [-9.7, 13.2, ZO + 0.75] },
    { label: 'Bracketed platform', note: 'Only a strip of planks beside the track, carried on raking timber brackets fixed to the spandrels of the arches.', at: [-6.2, 14.6, -5.6] },
    { label: 'Semaphore signal', note: 'An arm on a post: level means stop. The type was first used on the London and Croydon Railway, at New Cross, in about 1842.', at: [14, 22.4, -6.4] },
    { label: 'A “single” locomotive', note: 'One pair of tall driving wheels for speed, a polished brass dome, and no cab: the crew stood behind a weatherboard in all weathers.', at: [-12.4, 18.8, TRACK + 1.4] },
  ],
  build(b) {
    const brick = tint(P.brickRed, b.range(-0.03, 0.03));
    const stone = b.pick([P.sandstone, P.bathStone]);
    const slate = P.slateBlue;
    const deal = mix(P.pine, P.oak, 0.4);
    const timber = mix(P.oakDark, P.timberBlack, 0.3);
    const board = mix(P.weatherboard, P.oak, 0.35);

    viaduct(b);
    northParapet(b, -21, XP0);
    northParapet(b, XP1, 21);

    // ------------------------------------------------ the platform: planks on brackets
    const L = XP1 - XP0;
    const xc = (XP0 + XP1) / 2;
    b.box(L, 0.75, 1.5, timber, { at: [xc, 15.5, EDGE + 0.75] }); // timber staging on the deck
    b.box(L, 0.15, ZO - EDGE, deal, { at: [xc, PLAT_Y - 0.15, (EDGE + ZO) / 2] });
    b.box(L, 0.3, 0.08, timber, { at: [xc, PLAT_Y - 0.35, ZO + 0.02] });
    for (let x = XP0 + 0.5; x < XP1; x += 2.6) {
      b.box(0.2, 0.25, 2.3, timber, { at: [x, PLAT_Y - 0.4, -5.55] });
      b.beam([x, 13.2, FACE], [x, PLAT_Y - 0.35, ZO + 0.25], 0.18, 0.18, timber);
    }
    railing(b, XP0, STAIR.x1 - STAIR.landing, ZO - 0.05, PLAT_Y, timber, { h: 1.05 });
    railing(b, STAIR.x1, XP1, ZO - 0.05, PLAT_Y, timber, { h: 1.05 });
    for (const x of [XP0, XP1]) b.group({ at: [x, 0, 0], rotY: Math.PI / 2 }, () => railing(b, -ZO, -EDGE - 0.6, 0, PLAT_Y, timber, { h: 1.05, step: 1.4 }));
    b.deck(L, ZO - EDGE, PLAT_Y, { at: [xc, 0, (EDGE + ZO) / 2] });

    // a plain waiting shelter open to the track
    b.group({ at: [-7.5, PLAT_Y, 0] }, () => {
      const paint = mix(P.cream, P.oak, 0.3);
      b.box(5.0, 2.6, 0.1, paint, { at: [0, 0, -4.65] });
      b.sym((s) => b.box(0.1, 2.6, 1.7, paint, { at: [s * 2.5, 0, -5.5] }));
      b.sym((s) => b.box(0.12, 2.6, 0.12, timber, { at: [s * 2.5, 0, -6.3] }));
      b.box(5.0, 0.3, 0.1, timber, { at: [0, 2.3, -6.3] });
      b.shed(5.4, 2.1, 0.45, slate, { at: [0, 2.6, -5.45], high: '-z' });
      b.loose(() => b.box(4.2, 0.45, 0.45, deal, { at: [0, 0, -4.95] }));
      b.sym((s) => b.panel(0.8, 0.8, P.windowDark, { at: [s * 2.55, 1.3, -5.5], facing: s > 0 ? '+x' : '-x' }));
    });
    for (const x of [-12.5, 3.5]) lamp(b, 'gas', [x, PLAT_Y, ZO - 0.4], 0);

    // a semaphore signal on the deck beyond the platform's end
    b.group({ at: [14, 15.5, -7.25] }, () => {
      b.box(0.3, 7.2, 0.3, P.cream);
      b.cone(0.22, 0.5, P.black, { at: [0, 7.2, 0], segs: 4 });
      b.box(0.08, 0.32, 1.3, P.doorRed, { at: [0, 6.3, 0.8] });
      b.box(0.1, 0.32, 0.18, P.white, { at: [0, 6.3, 1.1] });
      b.box(0.32, 0.4, 0.3, P.black, { at: [0, 5.4, 0.3] });
      b.panel(0.16, 0.16, P.neonRed, { at: [0.17, 5.52, 0.3], facing: '+x', shape: 'circle' });
      b.sym((s) => b.box(0.05, 5.0, 0.05, P.cream, { at: [0.3, 0.4, s * 0.18] }));
    });

    // ------------------------------------------------ the covered stair
    const { flights, landings } = switchback(b, STAIR);
    for (const f of flights) {
      flightSteps(b, f, STAIR.laneW - 0.1, deal, 0.25);
      for (const s of [-1, 1]) b.beam(onFlight(f, 0, 0.5, s * 0.7), onFlight(f, 1, 0.5, s * 0.7), 0.08, 1.0, board);
      b.beam(onFlight(f, 0, 2.75), onFlight(f, 1, 2.75), STAIR.laneW, 0.12, slate);
      for (const t of [0.1, 0.35, 0.6, 0.85]) {
        for (const s of [-1, 1]) b.box(0.12, 2.65, 0.12, timber, { at: onFlight(f, t, 0, s * 0.7) });
      }
      // the tall legs that carry it, braced across
      for (const t of [0.3, 0.65]) {
        const [x, y] = onFlight(f, t, -0.35);
        b.sym((s) => b.box(0.22, y, 0.22, timber, { at: [x, 0, f.z + s * 0.62] }));
        b.beam([x, 0.4, f.z - 0.62], [x, y - 0.3, f.z + 0.62], 0.1, 0.12, timber);
      }
    }
    for (const l of landings) {
      const cx = (l.x0 + l.x1) / 2;
      const cz = (l.z0 + l.z1) / 2;
      const w = l.x1 - l.x0;
      const d = l.z1 - l.z0;
      b.box(w, 0.25, d, deal, { at: [cx, l.y - 0.25, cz] });
      b.box(w + 0.1, 0.12, d + 0.1, slate, { at: [cx, l.y + 2.69, cz] });
      const top = l.y >= PLAT_Y - 0.01;
      const end = cx < 0 && !top ? l.x0 : l.x1;
      b.box(0.08, 1.0, d, board, { at: [end, l.y, cz] });
      for (const z of top ? [l.z1] : [l.z0, l.z1]) {
        b.box(w, 1.0, 0.08, board, { at: [cx, l.y, z] });
        for (const x of [l.x0, l.x1]) b.box(0.12, 2.69, 0.12, timber, { at: [x, l.y, z] });
        for (const x of [l.x0 + 0.15, l.x1 - 0.15]) b.box(0.22, l.y - 0.25, 0.22, timber, { at: [x, 0, z + (z > cz ? -0.15 : 0.15)] });
      }
    }

    // ------------------------------------------------ the booking office
    b.box(OW + 0.24, 0.5, OD + 0.24, stone, { at: [OX, 0, OZ] });
    b.box(OW, OH, OD, brick, { at: [OX, 0, OZ] });
    b.box(OW + 0.12, 0.22, OD + 0.12, stone, { at: [OX, OH - 0.32, OZ] });
    b.gable(OW, OD, OR, slate, { at: [OX, OH, OZ], overhang: 0.2, wall: brick });
    b.sym((s) => b.group({ at: [OX + s * OW * 0.5, OH, OZ] }, () => parapetGable(b, OD, OR, brick, stone)));
    for (const s of [-1, 1]) {
      // stone quoins up the corners
      for (let i = 0; i < 5; i++) {
        const y = 0.5 + i * 0.68;
        const long = i % 2 === 0;
        b.box(long ? 0.5 : 0.3, 0.3, 0.06, stone, { at: [OX + s * (OW / 2 - (long ? 0.25 : 0.15)), y, ZF + 0.02] });
      }
    }
    // the porch with the doorway, the date panel and a clock in its gable
    const pz = ZF + PORCH / 2;
    b.box(3.4, 3.1, PORCH, brick, { at: [OX, 0, pz] });
    b.box(3.5, 0.2, PORCH + 0.1, stone, { at: [OX, 2.9, pz] });
    b.gable(3.4, PORCH + 1.6, 1.9, slate, { at: [OX, 3.1, pz - 0.8], ridge: 'z', overhang: 0.15, wall: brick });
    b.group({ at: [OX, 0, ZF + PORCH] }, () => {
      b.extrude(tudorArch(1.75, 2.75), 0.1, stone, { at: [0, 0.35, 0.03] });
      b.extrude(tudorArch(1.25, 2.4), 0.12, P.oakDark, { at: [0, 0.4, 0.06] });
      b.panel(0.75, 0.75, P.castIron, { at: [0, 3.55, 0], shape: 'circle', depth: 0.06 });
      b.panel(0.6, 0.6, P.white, { at: [0, 3.62, 0], shape: 'circle', depth: 0.09 });
      b.box(0.05, 0.24, 0.03, P.black, { at: [0, 3.92, 0.11] });
      b.box(0.18, 0.05, 0.03, P.black, { at: [0.08, 3.92, 0.11] });
    });
    b.box(3.6, 0.15, 0.4, stone, { at: [OX, 0.35, ZF + PORCH + 0.2] }); // the step
    for (const x of [OX - 3.2, OX + 3.2]) mullioned(b, x, 1.0, ZF, 1.9, 1.55, stone, 3);
    b.group({ at: [OX, 0, OZ], rotY: Math.PI }, () => {
      for (const x of [-2.6, 2.6]) mullioned(b, x, 1.0, OD / 2, 1.9, 1.55, stone, 3);
    });
    b.group({ at: [OX, 0, OZ], rotY: Math.PI / 2 }, () => mullioned(b, 0.6, 1.0, OW / 2, 1.3, 1.55, stone, 2));
    b.group({ at: [OX, 0, OZ], rotY: -Math.PI / 2 }, () => {
      b.extrude(tudorArch(1.4, 2.6), 0.1, stone, { at: [-1.0, 0.35, OW / 2 + 0.03] });
      b.extrude(tudorArch(1.0, 2.3), 0.12, P.oakDark, { at: [-1.0, 0.4, OW / 2 + 0.06] });
    });
    tudorChimney(b, [OX - 2.9, OH + OR - 0.9, OZ], brick, stone);
    tudorChimney(b, [OX + 2.9, OH + OR - 0.9, OZ], brick, stone);
    b.collider(OW + 0.3, OD + 0.3, { at: [OX, 0, OZ] });
    b.collider(3.4, PORCH, { at: [OX, 0, pz] });

    // ------------------------------------------------ the cab yard
    b.box(31, 0.04, 13.2, mix(P.gravel, P.sand, 0.25), { at: [2.5, 0, 5.4] });
    for (const [x0, x1] of [[-13, -2], [7, 18]]) {
      b.box(x1 - x0, 0.7, 0.35, brick, { at: [(x0 + x1) / 2, 0, 11.6] });
      b.box(x1 - x0 + 0.1, 0.12, 0.45, stone, { at: [(x0 + x1) / 2, 0.7, 11.6] });
    }
    for (const x of [-2, 7]) {
      b.box(0.7, 1.9, 0.7, brick, { at: [x, 0, 11.6] });
      b.pyramid(0.85, 0.85, 0.4, stone, { at: [x, 1.9, 11.6] });
    }
    lamp(b, 'gas', [-0.8, 0, 10.6], 0);
    horseCab(b, [-8.5, 0, 6.2], b.pick([0, Math.PI * 0.08]), mix(P.doorGreen, P.black, 0.45));
    b.tree(7.5, { kind: 'round', at: [-17.5, 0, 7.5], color: mix(P.leaf, P.leafDark, 0.4) });

    earlyTrain(b, -15.5);
  },
};
