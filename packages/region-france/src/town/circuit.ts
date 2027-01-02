import { tint, type Builder, type SiteProp } from '@ah/kit';
import remparts from '../lineages/remparts';
import { CASTRUM, CASTRUM_GATE, CURTAIN, WALL_COLOURS, castrumGate, castrumTower, corner, curtain, terminal, type WallStage } from '../lineages/remparts/curtain';
import { CASTRUM_BOX, TERRACE, type P2 } from './plan';

/*
 * The wall round the town, drawn between the three gate plots and changing with them. It runs from the river up the east
 * side, round the north and down the west side to the mill channel; the water closes the fourth side. It is not a
 * rectangle: it took in the bourgs as they lay. Each age's wall stands for the years its gates stood.
 *
 * There are two gaps. Before the late second century BC the settlement is open, and so is the Gallo-Roman town, from the
 * levelling of the Gaulish rampart. The wall of about 290 does not follow this line: the town shrank into a much smaller
 * circuit on the terrace (`castrumProps`), until the new and longer wall of 1200. After the fortress is declassified in
 * 1885 the western and north-western ramparts go for boulevards; the stretch round the north-east, behind the cathedral,
 * is kept, with the east gate.
 */
const stage = (id: string) => {
  const s = remparts.stages.find((x) => x.def.id === id);
  if (!s) throw new Error(`remparts has no stage ${id}`);
  return s;
};
const from = (id: string) => stage(id).from;

export interface Gate {
  x: number;
  z: number;
  rotY: number;
}
/** The gates stand square to the road through them. */
const gate = (x: number, z: number, ox: number, oz: number): Gate => ({ x, z, rotY: Math.round(Math.atan2(ox, oz) * 10000) / 10000 });
export const GATES = { nord: gate(-12, -142, -0.298, -0.954), est: gate(196, 20, 0.957, 0.291), ouest: gate(-166, 22, -0.949, 0.316) };
/** A point on the road through a gate, `out` metres outside it. */
export const at = (g: Gate, out: number, side = 0): P2 => [
  Math.round((g.x + Math.sin(g.rotY) * out + Math.cos(g.rotY) * side) * 100) / 100,
  Math.round((g.z + Math.cos(g.rotY) * out - Math.sin(g.rotY) * side) * 100) / 100,
];

/** The corners, in the order that keeps the field on the left: from the river round by the north to the mill channel. */
const E_END = at(GATES.est, 0, -79);
const EN = at(GATES.est, 0, 62);
const NE = at(GATES.nord, 0, -124);
const NO = at(GATES.nord, 0, -52);
const NW = at(GATES.nord, 0, 88);
const W_N = at(GATES.ouest, 0, -60);
const W_END = at(GATES.ouest, 0, 78);
// (the north-east corner is drawn in from the line of the north gate)
const NEC: P2 = [NE[0] + 22, NE[1] + 30];
export const CORNERS: P2[] = [E_END, EN, NEC, NO, NW, W_N, W_END];

interface Side {
  a: P2;
  b: P2;
  gate?: Gate;
  rotY: number;
  len: number;
  /** Stands until today, or went in 1890. */
  kept: boolean;
}
const SIDES: Side[] = CORNERS.slice(1).map((b, i) => {
  const a = CORNERS[i];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const gate = i === 0 ? GATES.est : i === 3 ? GATES.nord : i === 5 ? GATES.ouest : undefined;
  // (local +X runs from a to b, so local +Z, the outside, is a quarter turn from it)
  return { a, b, gate, len, rotY: Math.atan2(-(b[1] - a[1]), b[0] - a[0]), kept: i <= 3 };
});

/** A line outside the wall by `d` metres, from the mill channel round to the north gate: the boulevards of 1890. */
export function ring(d: number): P2[] {
  const out: P2[] = [];
  const n = (s: Side): P2 => [Math.sin(s.rotY), Math.cos(s.rotY)];
  const [w, nw, no] = [SIDES[5], SIDES[4], SIDES[3]];
  const P = (p: P2, s: Side, k = 0): P2 => [p[0] + n(s)[0] * d + Math.cos(s.rotY) * k, p[1] + n(s)[1] * d - Math.sin(s.rotY) * k];
  const meet = (p: P2, s: Side, t: Side): P2 => {
    const [a, b] = [n(s), n(t)];
    const k = d / (1 + a[0] * b[0] + a[1] * b[1]);
    return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k];
  };
  out.push(P(W_END, w, -8), P([GATES.ouest.x, GATES.ouest.z], w));
  for (const [p, s, t] of [[W_N, w, nw], [NW, nw, no]] as [P2, Side, Side][]) {
    // (the corners are cut, as a carriage takes them)
    const m = meet(p, s, t);
    out.push([m[0] - Math.cos(s.rotY) * 9 * -1, m[1] + Math.sin(s.rotY) * 9 * -1], [m[0] - Math.cos(t.rotY) * 9, m[1] + Math.sin(t.rotY) * 9]);
  }
  out.push(P([GATES.nord.x, GATES.nord.z], no));
  return out.map((p) => [Math.round(p[0] * 100) / 100, Math.round(p[1] * 100) / 100]);
}

interface Phase {
  id: string;
  stage: WallStage;
  since: number;
  until?: number;
  kept?: boolean;
}
export const PHASES: Phase[] = [
  { id: 'walls-gaulish', stage: 'gaulish', since: from('murus-gallicus'), until: stage('murus-gallicus').end?.year ?? from('monumental-arch') },
  { id: 'walls-philippian', stage: 'philippian', since: from('philippian-gate'), until: from('fortified-gate') },
  { id: 'walls-fortified', stage: 'fortified', since: from('fortified-gate'), until: from('vauban-gate') },
  { id: 'walls-vauban', stage: 'vauban', since: from('vauban-gate'), until: from('gate-and-boulevard') },
  // what the declassification of 1885 spared
  { id: 'walls-surviving', stage: 'vauban-surviving', since: from('gate-and-boulevard'), kept: true },
];
const HALF = 15;

function draw(b: Builder, p: Phase): void {
  const info = CURTAIN[p.stage];
  SIDES.forEach((s, i) => {
    if (p.kept && !s.kept) return;
    const o: P2 = s.gate ? [s.gate.x, s.gate.z] : s.a;
    const a = -Math.hypot(s.a[0] - o[0], s.a[1] - o[1]);
    const runs: [number, number][] = s.gate ? [[a, -HALF], [HALF, a + s.len]] : [[0, s.len]];
    for (const [x0, x1] of runs) {
      // (south of the east gate and west of the north one it went with the rest)
      if (p.kept && ((i === 0 && x1 < 0) || (i === 3 && x0 > 0))) continue;
      b.group({ at: [o[0], 0, o[1]], rotY: s.rotY }, () => curtain(b, p.stage, x0, x1));
      const m = (x0 + x1) / 2;
      const [c, n] = [Math.cos(s.rotY), Math.sin(s.rotY)];
      b.collider(x1 - x0, info.thick, { at: [o[0] + c * m + n * info.z, 0, o[1] - n * m + c * info.z], rotY: s.rotY });
    }
    const next = SIDES[i + 1];
    if (next && (!p.kept || next.kept)) {
      let turn = next.rotY - s.rotY;
      while (turn < 0) turn += Math.PI * 2;
      b.group({ at: [s.b[0], 0, s.b[1]], rotY: s.rotY }, () => corner(b, p.stage, turn));
      b.collider(info.thick + 4, info.thick + 4, { at: [s.b[0], 0, s.b[1]], rotY: s.rotY + turn / 2 });
    }
  });
  if (p.kept) return;
  const ends: [Side, P2, 1 | -1][] = [[SIDES[0], E_END, -1], [SIDES[5], W_END, 1]];
  for (const [s, e, sx] of ends) {
    b.group({ at: [e[0], 0, e[1]], rotY: s.rotY }, () => terminal(b, p.stage, sx));
    b.collider(info.thick + 3, info.thick + 3, { at: [e[0], 0, e[1]], rotY: s.rotY });
  }
}
const outerProps = PHASES.map((p): SiteProp => ({ id: p.id, since: p.since, until: p.until, solid: true, build: (b) => draw(b, p) }));

/** The ground the wall, its ditch and its outworks take, as strips: [from, to, outside, inside] of its line. */
export const wallGround: { a: P2; b: P2; out: number; back: number; from: number; to: number }[] = SIDES.flatMap((s, i) =>
  PHASES.filter((p) => !p.kept || s.kept).map((p) => {
    const big = p.stage.startsWith('vauban');
    const g: P2 | null = p.kept && s.gate ? [s.gate.x, s.gate.z] : null;
    return { a: g && i === 0 ? g : s.a, b: g && i === 3 ? g : s.b, out: big ? 20 : 9.5, back: big ? 9 : p.stage === 'gaulish' ? 8.5 : 6.5, from: p.since, to: p.until ?? Infinity };
  }),
);

// ================================================================== the late Roman circuit

/*
 * The late Roman wall (about 290 to 1200): a much smaller circuit than the open town had covered, round the forum, the
 * cathedral and a few streets of houses, with a gate on each of the main streets: single arched passages between two
 * towers. The west gate stands on a plot of its own (`porte-du-castrum`), so that the wall has a card; the other three are
 * drawn here. The circuit comes down in 1200, when the longer wall is built outside it, but for a length of the north side with
 * one tower, which stands among the yards to this day as such pieces do in Senlis or Beauvais.
 *
 * Two stretches are drawn for some of those years by the buildings that stand against them (so that they show the wall
 * when looked at on their own): the north-west corner by the count's hall from 600, and the stretch behind the cathedral
 * by the first two cathedrals, from 380 to 1050.
 */
type CSide = 'n' | 'e' | 's' | 'w';
const C = CASTRUM_BOX;
const CS: Record<CSide, { at: P2; rotY: number; local: (a: number, c: number) => P2 }> = {
  n: { at: [0, C.north], rotY: Math.PI, local: (a, c) => [-c, -a] },
  e: { at: [C.east, 0], rotY: Math.PI / 2, local: (a, c) => [-c, -a] },
  s: { at: [0, C.south], rotY: 0, local: (a, c) => [a, c] },
  w: { at: [C.west, 0], rotY: -Math.PI / 2, local: (a, c) => [a, c] },
};
const Y = TERRACE;

/** A stretch of the wall on one side, between two world coordinates along it (x for n and s, z for e and w). */
function stretch(b: Builder, side: CSide, a: number, c: number): void {
  const f = CS[side];
  const [l0, l1] = f.local(a, c);
  b.group({ at: [f.at[0], Y, f.at[1]], rotY: f.rotY }, () => curtain(b, 'castrum', l0, l1));
  const mid = (a + c) / 2;
  const alongX = side === 'n' || side === 's';
  b.collider(alongX ? c - a : CURTAIN.castrum.thick, alongX ? CURTAIN.castrum.thick : c - a, { at: alongX ? [mid, 0, f.at[1]] : [f.at[0], 0, mid] });
}
function cornerAt(b: Builder, x: number, z: number, rotY: number): void {
  b.group({ at: [x, Y, z], rotY }, () => corner(b, 'castrum'));
  b.collider(7, 7, { at: [x, 0, z] });
}
/** A plain gate where a main street crosses a side (at world coordinate 0 along it). */
function gateOn(b: Builder, side: CSide): void {
  const f = CS[side];
  b.group({ at: [f.at[0], Y, f.at[1]], rotY: f.rotY }, () => castrumGate(b));
  const { half, way } = CASTRUM_GATE;
  const alongX = side === 'n' || side === 's';
  // solid either side of the passage; the way through stays open
  for (const s of [-1, 1]) {
    const mid = (s * (half + way)) / 2;
    b.collider(alongX ? half - way : 6.5, alongX ? 6.5 : half - way, { at: alongX ? [mid, 0, f.at[1]] : [f.at[0], 0, mid] });
  }
}

const G = CASTRUM_GATE.half;
// Where a building's own model takes a stretch over, or hands it back, the town's stretch stays a few years longer: the
// two are the same wall in the same place, so nothing shows, and the wall never dips while one gives way to the other.
const HANDOVER = 15;
/** The years the late Roman wall stands: from its building to the wall of Philip Augustus. */
export const CASTRUM_YEARS = { since: from('castrum-wall'), until: from('philippian-gate') };
const Q = { ...CASTRUM_YEARS, solid: true } as const;

const castrumProps: SiteProp[] = [
  {
    id: 'castrum',
    ...Q,
    build(b) {
      // north side, east of the count's corner: the north gate on the Grande Rue
      stretch(b, 'n', -10.2, -G);
      gateOn(b, 'n');
      stretch(b, 'n', G, C.east);
      cornerAt(b, C.east, C.north, Math.PI / 2);
      // east side: the stretch behind the cathedral is drawn apart; the east gate on the road to Reims
      stretch(b, 'e', C.north, -57);
      stretch(b, 'e', -23, -G);
      gateOn(b, 'e');
      stretch(b, 'e', G, C.south);
      cornerAt(b, C.east, C.south, 0);
      // south side: the south gate on the Grande Rue
      stretch(b, 's', G, C.east);
      gateOn(b, 's');
      stretch(b, 's', C.west, -G);
      cornerAt(b, C.west, C.south, -Math.PI / 2);
      // west side, either side of the gate plot
      stretch(b, 'w', 15, C.south);
      stretch(b, 'w', -51.2, -15);
    },
  },
  {
    // the north-west corner, until the count makes it his stronghold and the hall's own model draws it
    id: 'castrum-north-west',
    ...Q,
    until: 600 + HANDOVER,
    build(b) {
      stretch(b, 'w', C.north, -51.2);
      stretch(b, 'n', C.west, -10.2);
    },
  },
  {
    // (its corner tower changes: the count carries it up in timber, so the town's goes at once)
    id: 'castrum-north-west-tower',
    ...Q,
    until: 600,
    build: (b) => cornerAt(b, C.west, C.north, Math.PI),
  },
  // behind the cathedral's plot, until the first cathedral is built just inside the wall in 380; and again from the
  // Romanesque rebuilding, whose model does not draw it, until the wall comes down
  { id: 'castrum-cathedral', ...Q, until: 380 + HANDOVER, build: (b) => stretch(b, 'e', -57, -23) },
  { id: 'castrum-cathedral-late', ...Q, since: 1050 - HANDOVER, build: (b) => stretch(b, 'e', -57, -23) },
];

/** The piece of the late Roman wall left standing: its parapet gone, its top broken, its tower roofed and used as a store. */
export const REMNANT = { x0: 11, x1: 33, tower: 25, z: C.north };
const remnant: SiteProp = {
  id: 'castrum-remnant',
  since: CASTRUM_YEARS.until,
  solid: true,
  build(b) {
    const { stone, brick, spolia } = WALL_COLOURS.castrum;
    const { t, base, bands, band } = CASTRUM;
    const { x0, x1, tower, z } = REMNANT;
    b.group({ at: [0, Y, z] }, () => {
      b.box(x1 - x0, base + 1, t + 0.3, spolia, { at: [(x0 + x1) / 2, -1, 0], jitter: false });
      for (const [a, c, h] of [[x0, x0 + 3.5, 3.4], [x0 + 3.5, x0 + 9, 6.3], [x0 + 9, x1 - 4, 7.1], [x1 - 4, x1, 4.6]]) {
        b.box(c - a, h - base, t, stone, { at: [(a + c) / 2, base, 0], jitter: false });
        b.box(c - a, 0.12, t - 0.3, tint(stone, -0.12), { at: [(a + c) / 2, h, 0], jitter: false });
        for (const y of bands) if (y + band < h) b.box(c - a, band, t + 0.06, brick, { at: [(a + c) / 2, y, 0], jitter: false });
      }
      b.group({ at: [tower, 0, 0], rotY: Math.PI }, () => castrumTower(b, 0, CASTRUM.tower.z, CASTRUM.tower.r, 10.4));
    });
    b.collider(x1 - x0, t + 0.3, { at: [(x0 + x1) / 2, 0, z] });
    b.collider(6, 4, { at: [tower, 0, z - 2.6] });
  },
};

export const wallProps: SiteProp[] = [...outerProps, ...castrumProps, remnant];
