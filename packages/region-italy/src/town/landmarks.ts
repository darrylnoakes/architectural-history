import { P, tint, type Builder, type SiteProp } from '@ah/kit';
import { PIAZZA, ROCCA, STATION_SQUARE, type P2 } from './plan';
import { RAIL_Z } from './railway';
import { CRANES, WATER_TOWER } from './taken';

/*
 * The landmarks that are not plots: the aqueduct, the lord's keep, the war memorial, the cranes of the boom, the water
 * tower, the petrol station, and the level crossings with their keeper's house.
 */
const TRACKS = [RAIL_Z - 1.125, RAIL_Z + 1.125];

/** One stretch of aqueduct: a row of tall round arches carrying a covered channel. */
function arcade(b: Parameters<SiteProp['build']>[0], ground: (x: number, z: number) => number, from: [number, number], to: [number, number], top: number) {
  const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const rotY = Math.atan2(-(to[1] - from[1]), to[0] - from[0]);
  const mx = (from[0] + to[0]) / 2;
  const mz = (from[1] + to[1]) / 2;
  // stand it on the lowest ground along its length, so no pier stops in mid-air
  let low = Infinity;
  for (let i = 0; i <= 10; i++) low = Math.min(low, ground(from[0] + ((to[0] - from[0]) * i) / 10, from[1] + ((to[1] - from[1]) * i) / 10));
  const base = low - 0.5;
  const h = top - base;
  const n = Math.max(1, Math.round(len / 7.2));
  b.group({ at: [mx, base, mz], rotY }, () => {
    b.archWall(len, h - 1.6, 2.4, tint(P.travertine, -0.06), { openings: n, openW: 5, openH: h - 5, shape: 'round' });
    // the water channel (specus) and its cover slabs
    b.box(len, 1.3, 2, tint(P.travertine, -0.03), { at: [0, h - 1.6, 0] });
    b.box(len + 0.4, 0.3, 2.5, P.travertine, { at: [0, h - 0.3, 0] });
    b.box(len + 0.3, 0.35, 2.7, P.travertine, { at: [0, h - 1.9, 0] });
  });
}

const AQ_FROM: [number, number] = [392, -436];
const AQ_TO: [number, number] = [92, -176];
const aqAt = (t: number): [number, number] => [AQ_FROM[0] + (AQ_TO[0] - AQ_FROM[0]) * t, AQ_FROM[1] + (AQ_TO[1] - AQ_FROM[1]) * t];
const AQ_TOP = 16.5;

export const aqueduct = { at: aqAt, end: AQ_TO };

export const landmarks: SiteProp[] = [
  {
    // the aqueduct strides in from the hills on arches to a distribution tank outside the north gate
    id: 'aqueduct',
    since: 40,
    until: 550,
    build(b, ground) {
      arcade(b, ground, AQ_FROM, AQ_TO, AQ_TOP);
      b.box(7, 8, 7, tint(P.travertine, -0.06), { at: [AQ_TO[0] - 3, 0, AQ_TO[1] + 3], rotY: 0.72 });
    },
  },
  {
    // cut in the Gothic War (535 to 554), like the bridge, and never mended: the arches stand on in broken lengths
    id: 'aqueduct-broken',
    since: 550,
    build(b, ground) {
      for (const [t0, t1] of [[0, 0.24], [0.31, 0.52], [0.6, 0.66], [0.78, 0.93]] as [number, number][]) arcade(b, ground, aqAt(t0), aqAt(t1), AQ_TOP);
    },
  },
  {
    // a lord's keep on the hill, from the age when every height in central Italy got one
    id: 'rocca',
    since: 1080,
    build(b, ground) {
      const y = ground(ROCCA.x, ROCCA.z) - 0.4;
      b.group({ at: [ROCCA.x, y, ROCCA.z], rotY: 0.5 }, () => {
        const stone = tint(P.pietraForte, -0.03);
        b.box(26, 6.5, 0.9, stone, { at: [0, 0, -11] });
        b.box(26, 6.5, 0.9, stone, { at: [0, 0, 11] });
        b.box(0.9, 6.5, 22, stone, { at: [-13, 0, 0] });
        b.box(0.9, 6.5, 22, stone, { at: [13, 0, 0] });
        b.crenel(26.9, 22.9, stone, { at: [0, 6.5, 0], merlonH: 0.9, t: 0.9 });
        b.box(7.5, 21, 7.5, stone, { at: [-6, 0, -3] });
        b.crenel(8.7, 8.7, stone, { at: [-6, 21, -3], merlonH: 1.1, t: 0.6 });
        b.box(10, 5, 6, tint(P.pietraForte, 0.03), { at: [5.5, 0, 6] });
        b.shed(10, 6, 1.6, P.coppi, { at: [5.5, 5, 6], high: '+z' });
      });
    },
  },
  {
    // the war memorial in the station square: a bronze soldier on a travertine pier
    id: 'war-memorial',
    since: 1924,
    build(b) {
      b.group({ at: [STATION_SQUARE.x0 + 9, 0, STATION_SQUARE.z0 + 8] }, () => {
        b.box(4.2, 0.3, 4.2, P.travertine);
        b.box(3.2, 0.3, 3.2, P.travertine, { at: [0, 0.3, 0] });
        b.box(1.5, 3.4, 1.5, P.travertine, { at: [0, 0.6, 0] });
        b.box(1.8, 0.25, 1.8, P.travertine, { at: [0, 4, 0] });
        b.figure({ at: [0, 4.25, 0], color: P.bronze });
      });
    },
  },
  {
    // a newspaper kiosk: the edicola
    id: 'edicola',
    since: 1905,
    build(b) {
      b.group({ at: [PIAZZA.x0 + 5, 0, PIAZZA.z1 - 5], rotY: 0.3 }, () => {
        b.cyl(1.25, 2.5, 0x2f5d50, { segs: 8 });
        b.cone(1.75, 0.9, 0x2a4f45, { at: [0, 2.5, 0], segs: 8 });
        b.panel(1.1, 1.0, P.cream, { at: [0, 1.1, 1.16], facing: '+z' });
      });
    },
  },
  // the boom: tower cranes over lots about to be built on (each stands until its block goes up)
  ...CRANES.map(
    ([x, z, since, until, turn], i): SiteProp => ({
      id: `crane-${i + 1}`,
      since,
      until,
      build(b, ground) {
        b.group({ at: [x, ground(x, z), z], rotY: turn }, () => {
          const steel = 0xd7a32a;
          b.box(2, 0.6, 2, P.concrete);
          for (const [u, v] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) b.box(0.14, 30, 0.14, steel, { at: [u, 0.6, v], jitter: false });
          for (let y = 3; y < 30; y += 3) b.box(1.5, 0.1, 1.5, steel, { at: [0, y, 0], jitter: false });
          b.box(1.7, 2.2, 1.6, 0x3a3f44, { at: [0, 29, 1.3] });
          b.box(1.1, 1, 26, steel, { at: [0, 30.6, 8], jitter: false });
          b.box(1.1, 1, 8, steel, { at: [0, 30.6, -6], jitter: false });
          b.box(1.6, 1.8, 2.4, P.concrete, { at: [0, 29.8, -8.6] });
          b.box(0.06, 12, 0.06, P.steel, { at: [0, 18.6, 15] });
        });
      },
    }),
  ),
  {
    // a water tower on its concrete stem, the landmark of the estates beyond the railway
    id: 'water-tower',
    since: 1962,
    solid: true,
    build(b, ground) {
      const [x, z] = WATER_TOWER;
      b.group({ at: [x, ground(x, z), z] }, () => {
        b.cyl(1.8, 24, P.concrete, { segs: 12 });
        b.cyl(2.2, 6, P.concrete, { at: [0, 22, 0], rTop: 7.5, segs: 16 });
        b.cyl(7.5, 3, P.concreteWhite, { at: [0, 28, 0], segs: 16 });
        b.cone(7.8, 1.2, P.concrete, { at: [0, 31, 0], segs: 16 });
      });
      b.collider(4, 4, { at: [x, 0, z] });
    },
  },
  {
    // a petrol station on the road south, just over the level crossing
    id: 'distributore',
    since: 1960,
    build(b, ground) {
      const [x, z] = [158, 236];
      b.group({ at: [x, ground(x, z), z], rotY: -0.23 }, () => {
        b.box(9, 0.15, 5, P.concrete);
        for (const u of [-2.5, 2.5]) b.box(0.3, 4.2, 0.3, P.concreteWhite, { at: [u, 0.15, 0] });
        b.box(10, 0.6, 6, 0xe8e4da, { at: [0, 4.3, 0] });
        b.box(10.1, 0.25, 6.1, 0xb8352e, { at: [0, 4.5, 0] });
        for (const u of [-1, 1]) b.box(0.6, 1.4, 0.4, 0xb8352e, { at: [u, 0.15, 0] });
        b.box(4, 3, 3.5, P.cladWhite, { at: [0, 0, -5] });
        b.cyl(0.08, 6, P.steel, { at: [-5.5, 0, 2.5], segs: 6 });
        b.cyl(0.9, 0.2, 0xe8c840, { at: [-5.5, 6, 2.5], segs: 12 });
      });
    },
  },
];

/**
 * Where a street crosses the two tracks on the level, at x (the street runs north-south there): the
 * roadway carried across between and beside the rails, level with their heads, and a short ramp up
 * to it from either side. `w` is the width of the street, pavements and all.
 */
function crossingDeck(b: Parameters<SiteProp['build']>[0], x: number, w: number, color: number) {
  const top = 0.42; // just under the heads of the rails, which show as two bright lines in each track
  const z0 = RAIL_Z - 3.2;
  const z1 = RAIL_Z + 3.2;
  const slabs: [number, number][] = [[z0, TRACKS[0] - 0.83]];
  TRACKS.forEach((z, i) => {
    slabs.push([z - 0.61, z + 0.61]);
    slabs.push([z + 0.83, i + 1 < TRACKS.length ? TRACKS[i + 1] - 0.83 : z1]);
  });
  for (const [a, c] of slabs) b.box(w, top, c - a, color, { at: [x, 0, (a + c) / 2], jitter: false });
  b.shed(w, 1.8, top, color, { at: [x, 0, z0 - 0.9], high: '+z', jitter: false });
  b.shed(w, 1.8, top, color, { at: [x, 0, z1 + 0.9], high: '-z', jitter: false });
}

/** The gates of a crossing of the first railway age: white timber leaves, standing open along the street. */
function crossingGates(b: Parameters<SiteProp['build']>[0], x: number, w: number) {
  const white = 0xe9e6dc;
  for (const sz of [-1, 1]) {
    const z = RAIL_Z + sz * 4.6;
    for (const sx of [-1, 1]) {
      const px = x + sx * (w / 2 + 0.25);
      b.box(0.26, 1.7, 0.26, white, { at: [px, 0, z], jitter: false });
      b.pyramid(0.3, 0.3, 0.18, P.castIron, { at: [px, 1.7, z], jitter: false });
      // the leaf, swung back from the track
      const len = w / 2 - 0.2;
      const zm = z + sz * (len / 2 + 0.13);
      for (const y of [0.35, 0.85, 1.35]) b.box(0.07, 0.11, len, white, { at: [px, y, zm], jitter: false });
      for (const t of [0.02, 0.5, 0.98]) b.box(0.08, 1.2, 0.1, white, { at: [px, 0.3, z + sz * (0.13 + len * t)], jitter: false });
      b.beam([px, 0.4, z + sz * 0.2], [px, 1.35, z + sz * (len + 0.05)], 0.07, 0.09, white, { jitter: false });
      // a red disc in the middle of each leaf, to be seen by the driver when the gates are shut
      b.cyl(0.28, 0.05, 0xb8352e, { at: [px + sx * 0.07, 0.95, zm], segs: 10, rot: [0, 0, Math.PI / 2], jitter: false });
    }
  }
}

/** Barriers of the motor age, raised: a red and white boom at each side, a warning cross and twin red lamps. */
function crossingBarriers(b: Parameters<SiteProp['build']>[0], x: number, w: number) {
  const red = 0xc23a30;
  const white = 0xf0eee8;
  for (const sz of [-1, 1]) {
    const z = RAIL_Z + sz * 4.4;
    // each boom stands on the right of the traffic coming up to the tracks, and reaches across the road
    const px = x + sz * (w / 2 + 0.35);
    const lean = -sz * 0.12;
    b.box(0.5, 1.15, 0.5, 0x8b8f92, { at: [px, 0, z], jitter: false });
    const n = 7;
    const len = w - 0.6;
    for (let i = 0; i < n; i++) {
      const a = 1.0 + (len * i) / n;
      const c = 1.0 + (len * (i + 1)) / n;
      b.beam([px + lean * (a - 1), a, z], [px + lean * (c - 1), c, z], 0.12, 0.12, i % 2 ? white : red, { jitter: false });
    }
    b.box(0.9, 0.5, 0.5, 0x55595c, { at: [px - Math.sign(lean) * 0.5, 0.75, z], jitter: false }); // the counterweight
    // the cross of St Andrew and the lamps, on a post beside the boom
    const sxp = px + sz * 0.9;
    b.cyl(0.06, 3.3, 0x8b8f92, { at: [sxp, 0, z + sz * 0.9], segs: 6, jitter: false });
    for (const r of [0.6, -0.6]) b.box(1.5, 0.16, 0.04, white, { at: [sxp, 2.9, z + sz * 0.9], rot: [0, 0, r], jitter: false });
    for (const r of [0.6, -0.6]) b.box(0.5, 0.17, 0.045, red, { at: [sxp, 2.9, z + sz * 0.9], rot: [0, 0, r], jitter: false });
    b.box(0.75, 0.34, 0.1, 0x1d1d1f, { at: [sxp, 2.05, z + sz * 0.9], jitter: false });
    for (const u of [-0.2, 0.2]) b.cyl(0.11, 0.04, red, { at: [sxp + u, 2.22, z + sz * 0.96], segs: 8, rot: [Math.PI / 2, 0, 0], jitter: false });
  }
}

/** x of the road south where it crosses the tracks. */
const SOUTH_ROAD_X = 146 + (3 * (RAIL_Z - 136)) / 64;
const PASSAGGIO_X = -57.5;
/** The crossing keeper's house stands south-east of the road south's crossing, its side to the tracks. */
export const CASELLO = { x: 163, z: 203.5 };

/** Dug earth of the keeper's kitchen garden. */
const GARDEN_EARTH = 0x6b5a44;

export const levelCrossings: SiteProp[] = [
  {
    // the road south crosses the new railway on the level: planked between the rails, with gates
    // that the keeper shuts across the road when a train is due
    id: 'level-crossing-south-road',
    since: 1864,
    until: 1958,
    build(b) {
      crossingDeck(b, SOUTH_ROAD_X, 7.2, 0x6a5a48);
      crossingGates(b, SOUTH_ROAD_X, 7.2);
    },
  },
  {
    // ...and from the years of the boom on asphalt, behind automatic barriers
    id: 'level-crossing-south-road-barriers',
    since: 1958,
    build(b) {
      crossingDeck(b, SOUTH_ROAD_X, 10.2, 0x4c4e52);
      crossingBarriers(b, SOUTH_ROAD_X, 7.4);
    },
  },
  {
    // the second crossing, west of the station, made in 1954 for the quarters beyond the railway
    id: 'level-crossing-passaggio',
    since: 1954,
    build(b) {
      crossingDeck(b, PASSAGGIO_X, 8.2, 0x4c4e52);
      crossingBarriers(b, PASSAGGIO_X, 5.4);
    },
  },
  {
    // the keeper's house (casello) of 1864, one to every crossing on the line: two rooms up and two
    // down, plastered in the railway's ochre with the distance from the terminus painted on the gable
    id: 'casello',
    since: 1864,
    solid: true,
    build(b) {
      const wall = 0xd9a45c;
      const stone = P.travertine;
      b.group({ at: [CASELLO.x, 0, CASELLO.z] }, () => {
        b.box(6.6, 0.4, 5.4, tint(stone, -0.08));
        b.box(6.2, 6.0, 5.0, wall, { at: [0, 0.4, 0] });
        b.box(6.3, 0.18, 5.1, stone, { at: [0, 3.3, 0] });
        b.gable(6.2, 5.0, 1.5, P.coppi, { at: [0, 6.4, 0], overhang: 0.35, wall });
        // the door and the windows look north, over the tracks; shutters in the railway's green
        b.panel(1.0, 2.2, P.doorGreen, { at: [0, 0.4, -2.5], facing: '-z' });
        for (const x of [-1.9, 1.9]) b.window(0.9, 1.4, { at: [x, 1.3, -2.5], facing: '-z', frame: stone, bars: [2, 2] });
        for (const x of [-1.9, 0, 1.9]) b.window(0.9, 1.4, { at: [x, 4.2, -2.5], facing: '-z', frame: stone, bars: [2, 2] });
        for (const x of [-1.9, 1.9]) for (const y of [1.3, 4.2]) b.window(0.9, 1.4, { at: [x, y, 2.5], facing: '+z', frame: stone, bars: [2, 2] });
        // the name board on the gable end that faces the road
        b.panel(1.6, 0.5, 0xf0eee8, { at: [-3.1, 4.6, 0], facing: '-x', depth: 0.05 });
        b.panel(1.2, 0.1, P.black, { at: [-3.1, 4.8, 0], facing: '-x', depth: 0.07 });
        b.chimney(0.5, 1.1, 0.5, wall, { at: [1.6, 7.2, 0.4], pots: 1 });
        // a lean-to at the back for the oven and the hens, and a patch of kitchen garden
        b.box(2.6, 2.2, 1.8, wall, { at: [1.6, 0, 3.4] });
        b.shed(2.9, 2.1, 0.7, P.coppi, { at: [1.6, 2.2, 3.4], high: '-z' });
        b.box(5.4, 0.06, 4.2, GARDEN_EARTH, { at: [7.2, 0, 0.2], jitter: false });
        for (const z of [-1.2, 0, 1.2]) b.box(4.6, 0.16, 0.5, 0x5f7a3a, { at: [7.2, 0.04, 0.2 + z], jitter: false });
      });
      b.collider(6.6, 5.4, { at: [CASELLO.x, 0, CASELLO.z] });
      b.collider(2.6, 1.8, { at: [CASELLO.x + 1.6, 0, CASELLO.z + 3.4] });
    },
  },
];

