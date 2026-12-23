import { P, mix, tint, type Builder, type SiteProp } from '@ah/kit';
import { BLOCK, CANAL, ROW, STREET } from './plan';

/*
 * The walled wards (fang) of the Sui and Tang city.
 *
 * A Tang city was divided into wards: each a block walled in rammed earth, entered by a gate at each
 * end of its own lane, and shut at the evening drum. The houses opened on the lane, never on the
 * streets outside (only a great official might cut a gate of his own through the ward wall).
 *
 * In this town a ward is one block of the grid. Its lane is the east-west street its houses face;
 * its long walls stand on the back lines of the rows, which is the bank of the canal behind wherever
 * a canal has been dug; its short walls stand along the north-south streets, and the ward's gates
 * stand in them, across the lane. So by night the north-south streets and the bridges are the
 * patrolled streets outside the wards, and every lane is shut. Where the yamen, the temple or the
 * aristocrat's villa stands in a ward, its own compound wall takes the place of the ward wall (and
 * the villa's gate opens on the street outside, as its owner's rank allowed). The blocks beside the
 * west wall are closed on that side by the canal inside the wall: the west gate of the city opens
 * straight into the lane of its ward.
 *
 * Nothing of a Tang ward survives above ground anywhere. The wall and gates follow the excavated
 * wards of Chang'an (rammed earth walls about 3 m thick at the base there; much slighter here, as in
 * a prefectural town) and the small wards south of the palace, which had one east-west lane and two
 * gates. That Jiangnan wards used the canals as boundaries is an inference from Suzhou, whose sixty
 * wards of the Tang lay in its grid of canals.
 *
 * The walls stand from 610, when the Sui laid the city out again, until the Song era begins: under
 * the Song the ward walls were left to fall and the shops opened on the streets.
 */

export const WARDS_SINCE = 610;
export const WARDS_UNTIL = 907;

type XZ = [number, number];

const H = 3.2; // the wall: battered rammed earth under a tiled cap, as in the ward house's yard
const BASE = 0.6;
const TOP = 0.38;
const EARTH = P.rammedEarth;
const TILE = P.greyTile;

/** One straight wall between two points on a line of constant x or constant z. */
function wall(b: Builder, [x0, z0]: XZ, [x1, z1]: XZ): void {
  const alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0);
  const len = alongX ? Math.abs(x1 - x0) : Math.abs(z1 - z0);
  if (len < 0.3) return;
  const at: [number, number, number] = [(x0 + x1) / 2, 0, (z0 + z1) / 2];
  b.extrude([[-BASE, 0], [BASE, 0], [TOP, H], [-TOP, H]], len, EARTH, { at, rotY: alongX ? Math.PI / 2 : 0 });
  b.coping(len, 0.8, TILE, { at: [at[0], H, at[2]], rotY: alongX ? 0 : Math.PI / 2, ridge: P.greyTileLight, curl: false });
  b.collider(alongX ? len : 2 * BASE, alongX ? 2 * BASE : len, { at });
}

/** Half the clear width of a ward gate: a cart's width and more on a street, less on a back lane. */
const HALF = { main: 2.3, lane: 1.7 };
const GATE_D = 3.0;
const GATE_H = 3.5;

/**
 * A ward gate (fangmen) across a lane that runs east-west: a one-bay timber gatehouse under a low
 * tiled roof, its two board leaves standing open against the walls inside, the ward's name on a
 * board over the way in. `inside` is the side the ward lies on (+1 east of the gate, -1 west).
 */
function gate(b: Builder, [x, z]: XZ, inside: 1 | -1, half: number): void {
  const red = mix(P.lacquerRed, P.lacquerBrown, 0.45);
  // local frame: the way through runs along z, the ward lies toward -z
  b.group({ at: [x, 0, z], rotY: (-inside * Math.PI) / 2 }, () => {
    b.box(2 * half + 0.6, 0.12, GATE_D + 0.6, tint(P.greyBrick, 0.04), { at: [0, 0, 0], jitter: false });
    for (const k of [-1, 1]) {
      for (const pz of [-GATE_D / 2, GATE_D / 2]) b.cyl(0.17, GATE_H, red, { at: [k * half, 0.12, pz], segs: 8 });
      // the cheek between the posts, where the ward wall ends
      b.box(0.34, GATE_H - 0.3, GATE_D - 0.2, tint(P.whitewash, -0.03), { at: [k * (half + 0.02), 0.12, 0] });
      // a leaf of the gate, open against the cheek inside the ward
      b.box(0.1, 2.9, half - 0.15, tint(red, -0.1), { at: [k * (half - 0.12), 0.12, -GATE_D / 2 - (half - 0.15) / 2 - 0.1] });
      b.box(0.14, 0.12, half - 0.15, tint(red, -0.25), { at: [k * (half - 0.12), 1.5, -GATE_D / 2 - (half - 0.15) / 2 - 0.1], jitter: false });
    }
    for (const pz of [-GATE_D / 2, GATE_D / 2]) b.box(2 * half + 0.5, 0.3, 0.26, red, { at: [0, GATE_H - 0.2, pz] });
    for (const k of [-1, 1]) b.box(0.26, 0.3, GATE_D + 0.4, red, { at: [k * half, GATE_H - 0.2, 0] });
    // the name board, facing the street
    b.box(1.7, 0.62, 0.08, tint(P.lacquerBrown, -0.2), { at: [0, GATE_H - 1.0, GATE_D / 2 + 0.16], jitter: false });
    b.box(1.4, 0.4, 0.04, P.whitewash, { at: [0, GATE_H - 0.89, GATE_D / 2 + 0.2], jitter: false });
    b.curvedRoof(2 * half + 0.5, GATE_D, 1.0, TILE, {
      at: [0, GATE_H + 0.1, 0],
      form: 'xuanshan',
      overhang: 1.0,
      verge: 0.6,
      wall: tint(P.whitewash, -0.03),
      sag: 0.2,
      upturn: 0.15,
      sweep: 1,
      reach: 0.4,
      ridgeEnds: 'none',
      ridgeColor: P.greyTileLight,
      ridgeH: 0.34,
    });
  });
  for (const k of [-1, 1]) b.collider(0.5, 0.5, { at: [x, 0, z + k * half] });
}

/** A short wall of a ward along a north-south street, from z0 to z1, with the ward's gate across its lane. */
function side(b: Builder, x: number, z0: number, z1: number, lane: number, inside: 1 | -1, half: number): void {
  wall(b, [x, z0], [x, lane - half - 0.15]);
  wall(b, [x, lane + half + 0.15], [x, z1]);
  gate(b, [x, lane], inside, half);
}

// ------------------------------------------------------------------ the lines of the plan

const SET_BACK = 0.4; // as in plots.ts: a house stands this far back from the line of its row
const BACK = 15; // from the middle of a house plot to the ward wall at its back
/** The back line of a row that faces south (its wall is to the north) or north. */
const backOf = (row: number, faces: 'S' | 'N') => (faces === 'S' ? row - SET_BACK - BACK : row + SET_BACK + BACK);
const Z = {
  A: backOf(ROW.A, 'S'), // on the south bank of N1
  B: backOf(ROW.B, 'N'), // on its north bank
  C: backOf(ROW.C, 'S'), // on the line of N3
  D: backOf(ROW.D, 'N'),
  E: backOf(ROW.E, 'S'), // on the south bank of N5
  Bb: CANAL.S1[1] + BASE, // on the south bank of S1
  Cb: backOf(ROW.Cb, 'N'), // on the line of S3
  Db: backOf(ROW.Db, 'S'),
  Eb: backOf(ROW.Eb, 'N'), // on the north bank of S5
};
/** A wall along a north-south street stands just outside the line of the house plots. */
const west = (block: readonly [number, number]) => block[0] - 0.2;
const east = (block: readonly [number, number]) => block[1] + 0.2;
const X = {
  ring: BLOCK.W0[0] - 0.5, // the bank of the canal inside the west wall
  W0e: east(BLOCK.W0),
  W1w: west(BLOCK.W1),
  W1e: east(BLOCK.W1),
  Cw: west(BLOCK.C),
  Ce: east(BLOCK.C),
  E1w: west(BLOCK.E1),
  E1e: east(BLOCK.E1),
};

/** The compounds that stand in the wards and close them with their own walls (see plots.ts). */
const YAMEN = { x0: -27, x1: 17 };
const TEMPLE = { x1: -101, front: -108.5, back: -172.5 };
const VILLA = { x0: 78.5, x1: 128.5, z0: -122.5, z1: -78.5 };
/** The last house of row A east of the south-gate road, and the bridge plots on the main canal. */
const ROW_A_END = 77.9 + BASE;
const BRIDGE_END = -20.2;
const QUAY = -12.5;
/** The market that takes the north-west corner of the ward south of the yamen in 790. */
const MARKET_7 = { x1: -25.2, since: 790 };

const { bankN, N2, N4, S2, S4 } = STREET;
const M = HALF.main;
const L = HALF.lane;

const ward = (id: string, build: (b: Builder) => void, until = WARDS_UNTIL, since = WARDS_SINCE): SiteProp => ({ id: `ward-walls-${id}`, since, until, solid: true, build: (b) => build(b) });

export const wardProps: SiteProp[] = [
  // ---- the wards on the north bank street: the main canal closes their south side
  ward('bank-west', (b) => {
    wall(b, [X.ring, Z.A], [X.W0e + BASE, Z.A]);
    side(b, X.W0e, Z.A, BRIDGE_END, bankN, -1, M);
  }),
  ward('bank-temple', (b) => {
    wall(b, [X.W1w - BASE, Z.A], [X.W1e + BASE, Z.A]);
    side(b, X.W1w, Z.A, BRIDGE_END, bankN, 1, M);
    side(b, X.W1e, Z.A, BRIDGE_END, bankN, -1, M);
  }),
  ward('bank-yamen', (b) => {
    wall(b, [X.Cw - BASE, Z.A], [YAMEN.x0 - 0.2, Z.A]);
    wall(b, [YAMEN.x1 + 0.2, Z.A], [X.Ce + BASE, Z.A]);
    side(b, X.Cw, Z.A, BRIDGE_END, bankN, 1, M);
    side(b, X.Ce, Z.A, BRIDGE_END, bankN, -1, M);
  }),
  ward('bank-east', (b) => {
    wall(b, [X.E1w - BASE, Z.A], [ROW_A_END + BASE, Z.A]);
    side(b, X.E1w, Z.A, BRIDGE_END, bankN, 1, M);
    side(b, ROW_A_END, Z.A, QUAY, bankN, -1, M);
    // (walled when its houses are built: until then this bank is fields)
  }, WARDS_UNTIL, 700),
  // ---- the wards on the west gate road
  ward('gate-road-west', (b) => {
    wall(b, [X.ring, Z.B], [X.W0e + BASE, Z.B]);
    wall(b, [X.ring, Z.C], [X.W0e + BASE, Z.C]);
    side(b, X.W0e, Z.C, Z.B, N2, -1, M);
  }),
  ward('gate-road-temple', (b) => {
    wall(b, [X.W1w - BASE, Z.B], [X.W1e + BASE, Z.B]);
    wall(b, [TEMPLE.x1 + BASE, Z.C], [X.W1e + BASE, Z.C]);
    side(b, X.W1w, TEMPLE.front - 0.5, Z.B, N2, 1, M);
    side(b, X.W1e, Z.C, Z.B, N2, -1, M);
  }),
  ward('gate-road-yamen', (b) => {
    wall(b, [X.Cw - BASE, Z.C], [X.Ce + BASE, Z.C]);
    wall(b, [X.Cw - BASE, Z.B], [YAMEN.x0 - 0.2, Z.B]);
    wall(b, [YAMEN.x1 + 0.2, Z.B], [X.Ce + BASE, Z.B]);
    side(b, X.Cw, Z.C, Z.B, N2, 1, M);
    side(b, X.Ce, Z.C, Z.B, N2, -1, M);
  }),
  ward('gate-road-villa', (b) => {
    wall(b, [X.E1w - BASE, Z.C], [X.E1e + BASE, Z.C]);
    wall(b, [X.E1w - BASE, Z.B], [X.E1e + BASE, Z.B]);
    side(b, X.E1w, Z.C, Z.B, N2, 1, M);
    // the villa's own gate opens on the street to the east: the ward wall stops either side of its front
    wall(b, [X.E1e, Z.C], [X.E1e, VILLA.z0 - BASE]);
    wall(b, [VILLA.x1 - 0.2, VILLA.z0 - BASE], [X.E1e + BASE, VILLA.z0 - BASE]);
    wall(b, [VILLA.x1 - 0.2, VILLA.z1 + BASE], [X.E1e + BASE, VILLA.z1 + BASE]);
    wall(b, [X.E1e, VILLA.z1 + BASE], [X.E1e, Z.B]);
  }),
  // ---- the ward on the back lane north of the temple
  ward('north-lane', (b) => {
    wall(b, [X.W1w - BASE, Z.E], [X.W1e + BASE, Z.E]);
    wall(b, [TEMPLE.x1 + BASE, Z.D], [X.W1e + BASE, Z.D]);
    side(b, X.W1w, Z.E, TEMPLE.back + 0.5, N4, 1, L);
    side(b, X.W1e, Z.E, Z.D, N4, -1, L);
  }),
  // ---- the wards on the east gate road, south of the market
  ward('market-street-west', (b) => {
    wall(b, [X.ring, Z.Bb], [X.W0e + BASE, Z.Bb]);
    wall(b, [X.ring, Z.Cb], [X.W0e + BASE, Z.Cb]);
    side(b, X.W0e, Z.Bb, Z.Cb, S2, -1, M);
  }),
  ward('market-street-crossing', (b) => {
    wall(b, [X.W1w - BASE, Z.Bb], [X.W1e + BASE, Z.Bb]);
    wall(b, [X.W1w - BASE, Z.Cb], [X.W1e + BASE, Z.Cb]);
    side(b, X.W1w, Z.Bb, Z.Cb, S2, 1, M);
    side(b, X.W1e, Z.Bb, Z.Cb, S2, -1, M);
  }),
  ward('market-street-middle', (b) => {
    wall(b, [MARKET_7.x1 + 0.2, Z.Bb], [X.Ce + BASE, Z.Bb]);
    wall(b, [X.Cw - BASE, Z.Cb], [X.Ce + BASE, Z.Cb]);
    side(b, X.Cw, Z.Bb, Z.Cb, S2, 1, M);
    side(b, X.Ce, Z.Bb, Z.Cb, S2, -1, M);
  }),
  // (the market of 790 is built against the canal, where this stretch of the ward's wall stood)
  ward('market-street-middle-canal', (b) => wall(b, [X.Cw - BASE, Z.Bb], [MARKET_7.x1 + 0.2, Z.Bb]), MARKET_7.since),
  // ---- the ward on the back lane south of it
  ward('south-lane', (b) => {
    wall(b, [X.W1w - BASE, Z.Db], [X.W1e + BASE, Z.Db]);
    wall(b, [X.W1w - BASE, Z.Eb], [X.W1e + BASE, Z.Eb]);
    side(b, X.W1w, Z.Db, Z.Eb, S4, 1, L);
    side(b, X.W1e, Z.Db, Z.Eb, S4, -1, L);
  }),
];
