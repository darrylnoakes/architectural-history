import { P, tint, wallCircuit, type Builder, type SiteProp, type WallPhase } from '@ah/kit';
import walls from './lineages/walls';
import { BASTION, CURTAIN, WALL_COLOURS, corner, counterscarpZ, curtain, terminal, type WallStage } from './lineages/walls/curtain';
import { HALF } from './lineages/walls/shared';

/**
 * The wall round the city, drawn between the three gate plots and changing with them. It runs up
 * the west side from the river, along the north and down the east side to the river again; the
 * river closes the fourth side. Each age's wall stands from the year its gates were built until
 * the next replaced it, so the circuit and the gates always belong together.
 *
 * After 1870 the walls come down for the boulevard, as in most Italian cities, but not everywhere:
 * the north-western stretch is left standing beside the north gate.
 */

/** (The river is nearer where the walls come down to it than it is at the old bridge.) */
export const WALL = { west: -150, east: 146, north: -128, river: 66 };

const STAGES: WallStage[] = ['rampart', 'etruscan', 'roman', 'aurelian', 'communal', 'bastion'];
/** The year each age's wall goes up: the same years as the stages of the gate lineage. */
const years = walls.stages.map((s) => s.from);

const phases: WallPhase<WallStage>[] = [
  ...STAGES.map((stage, i): WallPhase<WallStage> => ({ id: `walls-${stage}`, stage, since: years[i], until: years[i + 1] })),
  // what the demolitions of united Italy spared
  { id: 'walls-surviving', stage: 'bastion', since: years[STAGES.length], sides: ['north-west', 'west-north'] },
];

/**
 * The west gate keeps its medieval gate-tower when the bastions go up (see `plots.ts`), and the tower
 * has no ditch. So the bastioned stretches either side of it close their ditch at its plot instead of
 * running it on. They are told apart by their ends, which come straight from WALL (see `wallCircuit`:
 * 'west-north' runs from x = WALL.north to -HALF in the west gate's frame, 'west-south' from HALF to
 * WALL.river; no other stretch has either pair of ends).
 */
function westGateEnd(stage: WallStage, x0: number, x1: number): 'x0' | 'x1' | undefined {
  if (stage !== 'bastion') return undefined;
  if (x0 === WALL.north && x1 === -HALF) return 'x1';
  if (x0 === HALF && x1 === WALL.river) return 'x0';
  return undefined;
}

const circuit = wallCircuit(
  WALL,
  {
    curtain: (b: Builder, stage: WallStage, x0: number, x1: number) => curtain(b, stage, x0, x1, { close: westGateEnd(stage, x0, x1) }),
    corner,
    // the river ends are drawn below (the circuit still gives them their colliders)
    terminal: () => {},
    info: CURTAIN,
  },
  phases,
);

/**
 * The ends of the wall on the river bank. A river-end piece is built for a stretch arriving along -X
 * with the field to +Z. `wallCircuit` turns both ends the same way (rotY -90°), which is right for the
 * west wall, but on the east wall that puts the field side, and the half-bastion's ditch, inside the
 * town: there the piece has to be the mirror image, which no turn can give. So they are placed here.
 */
/**
 * The last tower of each masonry wall stands on the lip of the river bank, which falls away under its
 * river side: so that side is carried down on a footing into the water, as a tower built to close the
 * end of a wall against the river is (nobody is to wade round it when the river is low). In the
 * terminal's own frame, +X is towards the river and +Z towards the field.
 */
function riverFooting(b: Builder, stage: WallStage): void {
  const deep = 3.2;
  const o = { jitter: false } as const;
  if (stage === 'etruscan') b.box(7.3, deep, 7.3, shade(WALL_COLOURS.etruscan.stone), { at: [0, -deep - 0.02, 0], ...o });
  if (stage === 'roman') b.cyl(4.0, deep, shade(WALL_COLOURS.roman.stone), { at: [0, -deep - 0.02, 0.6], segs: 16, ...o });
  if (stage === 'aurelian') b.box(5.2, deep, 7.0, shade(WALL_COLOURS.aurelian.brick), { at: [0, -deep - 0.02, 1.5], ...o });
  if (stage === 'communal') b.box(8.6, deep, 8.6, shade(WALL_COLOURS.communal.stone), { at: [0, -deep - 0.02, 0.85], ...o });
}
const shade = (c: number): number => tint(c, -0.1);

const riverEnds: SiteProp[] = phases
  .filter((phase) => !phase.sides || phase.sides.includes('west-south') || phase.sides.includes('east-south'))
  .map((phase) => ({
    id: `${phase.id}-river-ends`,
    since: phase.since,
    until: phase.until,
    build(b) {
      const has = (side: 'west-south' | 'east-south') => !phase.sides || phase.sides.includes(side);
      const end = () => {
        terminal(b, phase.stage);
        riverFooting(b, phase.stage);
        // the rampart arrives along -X and is cut off square at the bank, beside the half-bastion
        if (phase.stage === 'bastion') closingWall(b, 0, 1, cutProfile(BASTION.CF, 1), 0.3);
      };
      if (has('west-south')) b.group({ at: [WALL.west, 0, WALL.river], rotY: -Math.PI / 2 }, end);
      // turned to face east and mirrored, so that the wall still arrives from the north
      if (has('east-south')) b.group({ at: [WALL.east, 0, WALL.river], rotY: Math.PI / 2, scale: [-1, 1, 1] }, end);
    },
  }));

/**
 * The outline of a bastioned rampart cut square across, as (z, y) pairs from the foot of the inner
 * slope on the town side, over the terreplein and the parapet, down the scarp to its foot on the field
 * side. `foot` is the z of the scarp foot at the cut, and `skew` is how much the scarp's section is
 * drawn out by meeting the cut at a slant: 1 for the curtain, more for the face of a bastion.
 */
function cutProfile(foot: number, skew: number): [number, number][] {
  const lift = 0.09; // the wall stands a little above the turf and the brick it closes
  const scarp = BASTION.section.slice(1, -1).reverse();
  return [[-8.1, 0], [-6, BASTION.top + lift], ...scarp.map(([d, y]): [number, number] => [foot - skew * d, y + lift]), [foot + 0.08, 0]];
}

/**
 * Where a bastioned rampart is cut off square (at the river bank, and at the edge of a gate plot whose
 * neighbour has no rampart to carry it on) the cut is closed with a brick wall under a stone coping, as
 * a cut through an earthwork has to be if the earth is not to wash out of it. The wall stands across X
 * at `x`, `proud` of the cut on the side `out` (1 for +X, -1 for -X), and is let into the rampart
 * behind; `profile` comes from `cutProfile`.
 */
function closingWall(b: Builder, x: number, out: 1 | -1, profile: [number, number][], proud: number): void {
  const back = 0.3;
  const thick = proud + back;
  const xc = x + (out * (proud - back)) / 2;
  const [z0] = profile[0];
  const [z1] = profile[profile.length - 1];
  const o = { jitter: false } as const;
  b.extrude([[z0, -0.6], ...profile, [z1, -0.6]], thick, WALL_COLOURS.bastion.brick, { at: [xc, 0, 0], rotY: -Math.PI / 2, ...o });
  for (let i = 0; i < profile.length - 1; i++) {
    const [[za, ya], [zb, yb]] = [profile[i], profile[i + 1]];
    b.beam([xc, ya, za], [xc, yb, zb], thick + 0.16, 0.16, P.travertine, o);
  }
}

/** z of the scarp foot of a gate plot's bastion where the edge of the plot cuts its face, and the skew of that cut. */
const PLOT_CUT = { foot: counterscarpZ(HALF, 0), skew: Math.hypot(1, BASTION.K) };

/**
 * When the north-eastern stretch comes down its ditch is filled in, and the kept north gate is left
 * with the cut ends of its own works along the plot's eastern edge, which is its own -X edge (the
 * north gate faces north): the stub of rampart, the ditch, the covered way and the bank of the glacis.
 * The municipal engineers close them all with one wall: across the rampart to its full section, across
 * the ditch as a revetment like the counterscarp's, from the bottom up to the level of the ground, and
 * along the top of that and past the glacis as a parapet to keep people out of the ditch.
 *
 * The revetment is thick: the ground can only fall to the ditch bottom over the width of one cell of
 * its grid, and that fall is inside the masonry.
 */
const northGateDitchEnd: SiteProp = {
  id: 'walls-north-gate-ditch-end',
  since: years[STAGES.length],
  build(b) {
    const { brick } = WALL_COLOURS.bastion;
    const { D, W } = BASTION;
    const o = { jitter: false } as const;
    b.group({ at: [0, 0, WALL.north], rotY: Math.PI }, () => {
      const s = -1;
      const proud = 0.42;
      closingWall(b, s * HALF, s, cutProfile(PLOT_CUT.foot, PLOT_CUT.skew), proud);
      // the revetment across the ditch, from inside the scarp to past the edge of the dig
      const za = PLOT_CUT.foot - 0.9;
      const zb = counterscarpZ(HALF, W + 2) + 0.1;
      const inner = HALF - 1.45;
      const outer = HALF + proud - 0.05; // just inside the face of the parapet that stands on it
      const xm = (s * (inner + outer)) / 2;
      b.box(outer - inner, D + 0.08, zb - za, brick, { at: [xm, -D - 0.05, (za + zb) / 2], ...o });
      b.box(outer - inner + 0.05, 0.12, zb - za, P.travertine, { at: [xm - s * 0.025, 0.03, (za + zb) / 2], ...o });
      // the parapet, on from the foot of the scarp to the foot of the glacis
      const zp = PLOT_CUT.foot + 0.1;
      const zq = counterscarpZ(HALF, W + 6.5) + 0.3;
      const xp = s * (HALF + proud - 0.25);
      b.box(0.5, 1.35, zq - zp, brick, { at: [xp, -0.5, (zp + zq) / 2], ...o });
      b.box(0.62, 0.12, zq - zp + 0.06, P.travertine, { at: [xp, 0.85, (zp + zq) / 2], ...o });
    });
  },
};

/**
 * The west gate keeps its medieval tower and has no bastions of its own, so the bastion that each
 * rampart ends in beside it is cut off at the edge of the gate's plot, and closed there with a wall.
 * The one to the north still stands with the stretch that was spared; in the west gate's frame the
 * north is -X. (Props are numbered in order, and a prop's number decides the small differences in its
 * colours: these come after all the others, in `site.ts`, so as to leave the others' numbers alone.)
 */
const westGateRampartEnd = (id: string, s: 1 | -1, until?: number): SiteProp => ({
  id,
  since: years[STAGES.length - 1],
  until,
  build(b) {
    b.group({ at: [WALL.west, 0, 0], rotY: -Math.PI / 2 }, () => {
      closingWall(b, s * HALF, -s as 1 | -1, cutProfile(PLOT_CUT.foot, PLOT_CUT.skew), 0.12);
    });
  },
});
export const wallEndProps = [
  westGateRampartEnd('walls-west-gate-rampart-end-north', -1),
  westGateRampartEnd('walls-west-gate-rampart-end-south', 1, years[STAGES.length]),
];

export const wallProps = [...circuit.props, ...riverEnds, northGateDitchEnd];
export const wallClearings = circuit.clearings;
export const wallDetail = circuit.detail;
