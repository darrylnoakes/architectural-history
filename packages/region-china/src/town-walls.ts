import type { Builder, SiteProp } from '@ah/kit';
import wall from './lineages/wall';
import { CURTAIN, corner, curtain, terminal, type WallStage } from './lineages/wall/curtain';
import { GATE, WALL } from './town/plan';

/*
 * The wall round the city, drawn between the gate plots and changing with them.
 *
 * `wallCircuit` in the kit draws three sides and a river; this city has four sides, a canal (the site's
 * river) running through the middle from east to west, and in the twentieth century a gate cut through
 * the north side and, after the wall had gone, a stretch built again on the east. So the circuit is
 * laid out here from the same pieces (`curtain`, `corner`, `terminal` in lineages/wall/curtain.ts):
 *
 *  - every side is drawn in its own frame, the frame of its gate plot (the wall runs along local X,
 *    the moat is to local +Z), from the corner to the edge of the gate plot, whose own wall stubs
 *    carry it on through the gate;
 *  - the four corners are the one corner piece, turned;
 *  - where the main canal goes through the east and west sides the wall stops at a square bastion
 *    (a `terminal`) 20 m either side of the canal's centre, so the bastions stand on its banks;
 *  - the north side opens for the cut gate of 1931 (a plot at x = 45);
 *  - in 1958 the wall comes down (the gate plots go with it, see plots.ts) except either side of the
 *    west gate, which is kept with a stretch of its Qing wall to either hand, ending in bastions;
 *  - in 2012 a stretch is built again on the east side either side of the rebuilt gate.
 *
 * Each age's wall stands from the year its gates were built until the next replaced it (the years
 * come from the stages of the wall lineage), so the circuit and the gates always belong together. The
 * brick wall of 922 is razed by the Yuan in 1276 and the city stands open until 1351.
 */

type Side = 'north' | 'east' | 'south' | 'west';
type End = 'corner' | 'terminal' | 'gate';

/**
 * A side's frame: the gate plot's position and turn. Along the wall, local x is world x on the south
 * side, -x on the north, -z on the east and z on the west.
 */
const FRAME: Record<Side, { at: [number, number]; rotY: number; sign: 1 | -1 }> = {
  south: { at: [0, WALL.south], rotY: 0, sign: 1 },
  north: { at: [0, WALL.north], rotY: Math.PI, sign: -1 },
  east: { at: [WALL.east, 0], rotY: Math.PI / 2, sign: -1 },
  west: { at: [WALL.west, 0], rotY: -Math.PI / 2, sign: 1 },
};

/** A stretch of one side, given in world coordinates along it (x on north and south, z on east and west), a < b. */
interface Stretch {
  side: Side;
  a: number;
  b: number;
  /** What stands at a and at b. */
  ends: [End, End];
}

const worldOf = (side: Side, lx: number, lz: number): [number, number] => {
  const f = FRAME[side];
  const c = Math.cos(f.rotY);
  const s = Math.sin(f.rotY);
  return [f.at[0] + lx * c + lz * s, f.at[1] - lx * s + lz * c];
};

function drawStretch(b: Builder, stage: WallStage, st: Stretch): void {
  const f = FRAME[st.side];
  // local range, and which local end is which world end
  const [x0, x1] = f.sign === 1 ? [st.a, st.b] : [-st.b, -st.a];
  const [e0, e1] = f.sign === 1 ? st.ends : [st.ends[1], st.ends[0]];
  b.group({ at: [f.at[0], 0, f.at[1]], rotY: f.rotY }, () => {
    curtain(b, stage, x0, x1);
    // a terminal is built for a stretch arriving along -X; at the start of a stretch it is mirrored
    if (e1 === 'terminal') b.group({ at: [x1, 0, 0] }, () => terminal(b, stage));
    if (e0 === 'terminal') b.group({ at: [x0, 0, 0], scale: [-1, 1, 1] }, () => terminal(b, stage));
  });
  const info = CURTAIN[stage];
  const [cx, cz] = worldOf(st.side, (x0 + x1) / 2, info.z);
  b.collider(x1 - x0, info.thick, { at: [cx, 0, cz], rotY: f.rotY });
  for (const [e, x, dir] of [[e0, x0, -1], [e1, x1, 1]] as [End, number, number][]) {
    if (e !== 'terminal') continue;
    const [tx, tz] = worldOf(st.side, x + dir * 4.5, info.z);
    b.collider(9, info.thick + 3, { at: [tx, 0, tz], rotY: f.rotY });
  }
}

/** The corners: world point and the turn that puts the piece's outside (+X, +Z) outside the city. */
const CORNER = {
  nw: { at: [WALL.west, WALL.north] as [number, number], rotY: Math.PI },
  ne: { at: [WALL.east, WALL.north] as [number, number], rotY: Math.PI / 2 },
  se: { at: [WALL.east, WALL.south] as [number, number], rotY: 0 },
  sw: { at: [WALL.west, WALL.south] as [number, number], rotY: -Math.PI / 2 },
};

function drawCorner(b: Builder, stage: WallStage, c: keyof typeof CORNER): void {
  const { at, rotY } = CORNER[c];
  b.group({ at: [at[0], 0, at[1]], rotY }, () => corner(b, stage));
  const t = CURTAIN[stage].thick + 5;
  b.collider(t, t, { at: [at[0], 0, at[1]] });
}

// ------------------------------------------------------------------ the circuit

const G = 20; // half the width of a gate plot along the wall
const RIVER_END = 20; // the bastions either side of the main canal stand this far from its centre

const full = (cut: boolean): Stretch[] => [
  // north: corner to the north gate, the north gate to the corner (or to the cut gate and on)
  { side: 'north', a: WALL.west, b: GATE.north.x - G, ends: ['corner', 'gate'] },
  ...(cut
    ? ([
        { side: 'north', a: GATE.north.x + G, b: GATE.cut.x - G, ends: ['gate', 'gate'] },
        { side: 'north', a: GATE.cut.x + G, b: WALL.east, ends: ['gate', 'corner'] },
      ] as Stretch[])
    : ([{ side: 'north', a: GATE.north.x + G, b: WALL.east, ends: ['gate', 'corner'] }] as Stretch[])),
  // east: the corner down to the canal, the canal to the east gate, the gate to the corner
  { side: 'east', a: WALL.north, b: -RIVER_END, ends: ['corner', 'terminal'] },
  { side: 'east', a: RIVER_END, b: GATE.east.z - G, ends: ['terminal', 'gate'] },
  { side: 'east', a: GATE.east.z + G, b: WALL.south, ends: ['gate', 'corner'] },
  // south
  { side: 'south', a: WALL.west, b: GATE.south.x - G, ends: ['corner', 'gate'] },
  { side: 'south', a: GATE.south.x + G, b: WALL.east, ends: ['gate', 'corner'] },
  // west: the corner to the west gate, the gate to the canal, the canal to the corner
  { side: 'west', a: WALL.north, b: GATE.west.z - G, ends: ['corner', 'gate'] },
  { side: 'west', a: GATE.west.z + G, b: -RIVER_END, ends: ['gate', 'terminal'] },
  { side: 'west', a: RIVER_END, b: WALL.south, ends: ['terminal', 'corner'] },
];

/** What 1958 spared: the west gate and a stretch of its wall either side. */
const kept: Stretch[] = [
  { side: 'west', a: GATE.west.z - G - 44, b: GATE.west.z - G, ends: ['terminal', 'gate'] },
  { side: 'west', a: GATE.west.z + G, b: GATE.west.z + G + 40, ends: ['gate', 'terminal'] },
];

/** What 2012 built again on the east side, either side of the new gate. */
const rebuilt: Stretch[] = [
  { side: 'east', a: GATE.rebuilt.z - G - 75, b: GATE.rebuilt.z - G, ends: ['terminal', 'gate'] },
  { side: 'east', a: GATE.rebuilt.z + G, b: GATE.rebuilt.z + G + 45, ends: ['gate', 'terminal'] },
];

const years = wall.stages.map((s) => s.from); // -514, -200, 922, 1351, 1662, 1931, 2012
const DEMOLISHED = 1958;
const RAZED = 1276;

interface Phase {
  id: string;
  stage: WallStage;
  since: number;
  until?: number;
  stretches: Stretch[];
  corners: (keyof typeof CORNER)[];
}

const ALL_CORNERS: (keyof typeof CORNER)[] = ['nw', 'ne', 'se', 'sw'];

const phases: Phase[] = [
  { id: 'town-wall-earth', stage: 'earth', since: years[0], until: years[1], stretches: full(false), corners: ALL_CORNERS },
  { id: 'town-wall-han', stage: 'han', since: years[1], until: years[2], stretches: full(false), corners: ALL_CORNERS },
  { id: 'town-wall-brick', stage: 'brick', since: years[2], until: RAZED, stretches: full(false), corners: ALL_CORNERS },
  { id: 'town-wall-yuan', stage: 'yuan', since: years[3], until: years[4], stretches: full(false), corners: ALL_CORNERS },
  { id: 'town-wall-qing', stage: 'qing', since: years[4], until: years[5], stretches: full(false), corners: ALL_CORNERS },
  { id: 'town-wall-qing-cut', stage: 'qing', since: years[5], until: DEMOLISHED, stretches: full(true), corners: ALL_CORNERS },
  { id: 'town-wall-kept', stage: 'qing', since: DEMOLISHED, stretches: kept, corners: [] },
  { id: 'town-wall-rebuilt', stage: 'rebuilt', since: years[6], stretches: rebuilt, corners: [] },
];

export const wallProps: SiteProp[] = phases.map((p) => ({
  id: p.id,
  since: p.since,
  until: p.until,
  solid: true,
  build(b) {
    for (const st of p.stretches) drawStretch(b, p.stage, st);
    for (const c of p.corners) drawCorner(b, p.stage, c);
  },
}));

/** Keep the woods off the line of the wall. */
export const wallClearings: { x: number; z: number; r: number }[] = [];
for (let z = WALL.north; z <= WALL.south; z += 14) wallClearings.push({ x: WALL.west, z, r: 11 }, { x: WALL.east, z, r: 11 });
for (let x = WALL.west; x <= WALL.east; x += 14) wallClearings.push({ x, z: WALL.north, r: 11 }, { x, z: WALL.south, r: 11 });
