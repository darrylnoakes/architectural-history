import { P, car, lamp, mix, tint, type Builder, type SiteProp } from '@ah/kit';
import { boat } from '../lineages/bridge/shared';
import { buffalo, mulberryRow, paddies, type FieldState } from '../lineages/farm/shared';
import { vegetables } from '../lineages/home/shared';
import { bicycleRow, track } from '../lineages/station/shared';
import { CANAL, GRAND, OUT, RING, STREET, WALL } from './plan';

/*
 * The things in the landscape that are not plots, by age: the railway and the high-speed line, boats
 * on every water, the paddies of the first village and the gardens inside the walls, mulberry rows,
 * wells, the memorial archways, trees along the canals and the new streets, lamps, bicycles, cars and
 * signs. All cheap: boxes merged by material, a few hundred trees, no more than a few dozen cars.
 */

type XZ = [number, number];
const prop = (id: string, since: number | undefined, until: number | undefined, build: (b: Builder) => void): SiteProp => {
  const p: SiteProp = { id, build: (b) => build(b) };
  if (since !== undefined) p.since = since;
  if (until !== undefined) p.until = until;
  return p;
};

// ================================================================== the railway (1906) and the high-speed line (2011)

/** The station plot draws its own tracks over its width (x -78 to -32); the rail bridge crosses the Grand Canal. */
const RAIL_GAPS: XZ[] = [
  [GRAND.west[0] - 2, GRAND.west[1] + 2],
  [-78, -32],
];
function railRuns(x0: number, x1: number, gaps: XZ[]): XZ[] {
  let runs: XZ[] = [[x0, x1]];
  for (const [a, b] of gaps) {
    const next: XZ[] = [];
    for (const [c, d] of runs) {
      if (b <= c || a >= d) next.push([c, d]);
      else {
        if (a > c) next.push([c, a]);
        if (b < d) next.push([b, d]);
      }
    }
    runs = next;
  }
  return runs;
}

/** Sleepers are drawn near the station only; out on the line, where they cannot be told apart, ballast and rails. */
const SLEEPERS: XZ = [-260, 160];
function plainTrack(b: Builder, z: number, x0: number, x1: number): void {
  const L = x1 - x0;
  const xc = (x0 + x1) / 2;
  b.box(L, 0.24, 2.3, mix(mix(P.gravel, P.concreteDark, 0.3), P.oakDark, 0.25), { at: [xc, 0, z], jitter: false });
  for (const s of [-1, 1]) b.box(L, 0.15, 0.08, P.steel, { at: [xc, 0.24, z + (s * 1.435) / 2], jitter: false });
}
const railway = prop('railway', 1906, undefined, (b) => {
  for (const [a, c] of railRuns(-900, 900, RAIL_GAPS)) {
    for (const z of OUT.railZ) {
      const near: XZ = [Math.max(a, SLEEPERS[0]), Math.min(c, SLEEPERS[1])];
      if (near[0] < near[1]) track(b, z, near[0], near[1]);
      if (a < near[0] || near[0] >= near[1]) plainTrack(b, z, a, Math.min(c, near[0] < near[1] ? near[0] : c));
      if (near[0] < near[1] && c > near[1]) plainTrack(b, z, near[1], c);
    }
  }
  // telegraph poles along the line, north side
  for (let x = -880; x <= 880; x += 45) {
    if (x > -82 && x < -28) continue;
    b.cyl(0.11, 7.5, P.oakDark, { at: [x, 0, OUT.railZ[1] - 4.5], segs: 5, rTop: 0.08, jitter: false });
    b.box(1.4, 0.1, 0.1, P.oakDark, { at: [x, 7.0, OUT.railZ[1] - 4.5], jitter: false });
  }
});

const HSR = { z: -590, slab: 4.6, z0: -614.3, z1: -600.25, tracks: [-602, -607] };
const viaduct = prop('high-speed-viaduct', 2011, undefined, (b) => {
  const concrete = mix(P.concrete, P.concreteWhite, 0.3);
  for (const s of [-1, 1]) {
    const x0 = s * 45;
    const x1 = s * 900;
    const L = Math.abs(x1 - x0);
    const xc = (x0 + x1) / 2;
    b.box(L, HSR.slab - 3.0, HSR.z1 - HSR.z0, concrete, { at: [xc, 3.0, (HSR.z0 + HSR.z1) / 2], jitter: false });
    b.box(L, 0.9, 0.35, concrete, { at: [xc, HSR.slab, HSR.z0 + 0.18], jitter: false });
    for (const z of HSR.tracks) {
      b.box(L, 0.2, 2.8, mix(P.concrete, P.concreteDark, 0.3), { at: [xc, HSR.slab, z], jitter: false });
      for (const t of [-1, 1]) b.box(L, 0.15, 0.08, P.steel, { at: [xc, HSR.slab + 0.2, z + t * 0.7175], jitter: false });
      b.box(L, 0.04, 0.04, P.black, { at: [xc, HSR.slab + 5.7, z], jitter: false });
    }
    for (let x = x0 + s * 16; Math.abs(x) < 900; x += s * 32) {
      b.box(2.4, 3.0, 9.0, tint(concrete, -0.06), { at: [x, 0, -607], jitter: false });
      b.collider(2.4, 9.0, { at: [x, 0, -607] });
    }
    for (let x = x0 + s * 24; Math.abs(x) < 900; x += s * 48) b.box(0.3, 7.0, 0.3, P.steel, { at: [x, HSR.slab, HSR.z0 + 0.25], jitter: false });
  }
});
viaduct.solid = true;

// ================================================================== boats

type Kind = 'dugout' | 'covered' | 'sampan' | 'barge';
/** Boats moored or under way: [x, z, along x?]. */
const MOAT_BOATS: [number, number, boolean][] = [
  [-229, -200, false], [-226, -40, false], [-231, 70, false], [-228, 170, false],
  [229, -150, false], [226, 40, false], [-120, -272, true], [80, -270, true], [160, -275, true],
];
const GRAND_BOATS: [number, number, boolean][] = [
  [-313, -420, false], [-318, -230, false], [-309, -120, false], [-314, -30, false], [-311, 60, false], [-316, 160, false],
  [-260, 252, true], [-120, 255, true], [-10, 248, true], [120, 256, true], [300, 250, true], [480, 254, true], [640, 249, true],
];
const CANAL_BOATS: [number, number, boolean][] = [
  [-120, (CANAL.N1[0] + CANAL.N1[1]) / 2 + 2, true], [60, (CANAL.N1[0] + CANAL.N1[1]) / 2 - 2, true],
  [-100, (CANAL.S1[0] + CANAL.S1[1]) / 2, true], [100, (CANAL.S1[0] + CANAL.S1[1]) / 2, true],
  [-60, (CANAL.N5[0] + CANAL.N5[1]) / 2, true], [20, (CANAL.S5[0] + CANAL.S5[1]) / 2, true],
  [(RING.west[0] + RING.west[1]) / 2, -150, false], [(RING.east[0] + RING.east[1]) / 2, 140, false],
];

function boats(b: Builder, list: [number, number, boolean][], kinds: Kind[]): void {
  list.forEach(([x, z, alongX], i) => {
    const kind = kinds[i % kinds.length];
    if (alongX) boat(b, kind, [x, 0, z], i % 2 === 1);
    else b.group({ at: [x, 0, z], rotY: Math.PI / 2 }, () => boat(b, kind, [0, 0, 0], i % 2 === 1));
  });
}

const boatProps: SiteProp[] = [
  prop('boats-village', -600, -514, (b) => boats(b, [[-150, 0, true], [-30, -2, true], [80, 2, true]], ['dugout'])),
  prop('boats-early', -514, 610, (b) => {
    boats(b, MOAT_BOATS, ['dugout', 'sampan']);
    boats(b, CANAL_BOATS.slice(0, 4), ['dugout', 'sampan']);
  }),
  prop('boats-imperial', 610, 1958, (b) => {
    boats(b, MOAT_BOATS, ['sampan', 'covered']);
    boats(b, GRAND_BOATS, ['covered', 'sampan', 'covered']);
    boats(b, CANAL_BOATS, ['covered', 'sampan']);
  }),
  prop('boats-barges', 1958, 2000, (b) => {
    boats(b, MOAT_BOATS.slice(0, 5), ['sampan', 'barge']);
    boats(b, GRAND_BOATS, ['barge', 'barge', 'sampan']);
    boats(b, CANAL_BOATS.slice(0, 5), ['sampan']);
  }),
  prop('boats-tourist', 2000, undefined, (b) => {
    boats(b, MOAT_BOATS.slice(0, 6), ['covered']);
    boats(b, GRAND_BOATS, ['barge', 'barge', 'barge', 'covered']);
    boats(b, CANAL_BOATS, ['covered']);
  }),
];

// ================================================================== fields and gardens

/** The village's paddies on the creek, before the wall (and the open ground of the first walled town). */
const villagePaddies = prop('paddies-village', -600, 700, (b) => {
  const st = (n: number) => Array.from({ length: n }, (_, i) => (i % 3 === 0 ? 'green' : i % 3 === 1 ? 'flooded' : 'ripe') as FieldState);
  // north of the creek, behind the first houses and away from the ganlan plots (row A, x -135 to -33)
  paddies(b, [-170, -150, -130, -110, -90, -70, -50], [-120, -100, -80], [st(6), st(6).reverse()]);
  // south of the creek
  paddies(b, [-160, -140, -120, -100], [55, 75, 95], [st(3), st(3)]);
  paddies(b, [10, 30, 50, 70, 90], [30, 50, 70], [st(4), st(4).reverse()]);
  buffalo(b, [-95, 0, -90], 0.6);
});

/** Kitchen gardens on the open ground inside the walls: beds of vegetables and a few fruit trees. */
const GARDENS: [number, number, number, number, number?][] = [
  // x0, x1, z0, z1, since
  [-51, -9, -181, -149], // behind the theatre
  [-99, -59, -181, -138], // behind the north pagoda
  [52, 76, -181, -148], // north of the weaving bureau
  [80, 131, -181, -126], // north of the Ming garden
  [139, 176, 134, 163], // behind the cinema
  [89, 131, 142, 163], // behind the merchant's house
  [29, 41, 29, 49], // beside the crossing
];
const gardens = prop('gardens', 700, undefined, (b) => {
  for (const [x0, x1, z0, z1] of GARDENS) {
    const w = x1 - x0;
    const d = z1 - z0;
    for (let x = x0 + 2; x + 6 <= x1; x += 8) vegetables(b, x + 3, (z0 + z1) / 2, 6, d - 6, Math.max(2, Math.floor((d - 6) / 1.4)));
    for (let i = 0; i < Math.max(1, Math.floor(w / 14)); i++) b.tree(b.range(5, 8), { kind: 'round', at: [x0 + 4 + i * 14, 0, z0 + 2.5] });
  }
});

/** Mulberry rows in the farmland, from the Ming boom in silk until the communes. */
const mulberries = prop('mulberries', 1550, 1958, (b) => {
  for (const z of [276, 286, 334, 342]) {
    for (const [x0, x1] of [[-330, -262], [-40, 30], [60, 95], [-112, -75]] as XZ[]) mulberryRow(b, [x0, z], [x1, z], 3.0, { s: 0.9 });
  }
  for (const x of [296, 304, 312]) for (const [z0, z1] of [[-180, -110], [40, 175]] as XZ[]) mulberryRow(b, [x, z0], [x, z1], 3.2, { s: 0.9 });
});

// ================================================================== trees

/** Willows and camphors along the canals inside the walls (kept clear of the plots). */
const canalTrees = prop('trees-canals', -514, undefined, (b) => {
  const spots: XZ[] = [];
  // along the main canal, between the quays and the bank streets
  for (let x = -170; x <= 170; x += 23) if (![-145, -55, 45, 135].some((s) => Math.abs(s - x) < 12)) spots.push([x, -15.5], [x + 11, 15.5]);
  // along the ring canals
  for (let z = -210; z <= 195; z += 26) if (Math.abs(z) > 24) spots.push([-189.5 + 0.0, z], [189.5, z + 13]);
  for (const [x, z] of spots) b.tree(b.range(6, 9), { kind: 'round', at: [x, 0, z] });
});

/** Plane trees along the boulevards on the line of the wall, 1958. */
const boulevardTrees = prop('trees-boulevards', 1958, undefined, (b) => {
  for (let x = -190; x <= 190; x += 16) {
    if (Math.abs(x - 45) < 10 || Math.abs(x + 55) < 10) continue;
    b.tree(b.range(7, 10), { kind: 'round', at: [x, 0, WALL.north - 6] });
    b.tree(b.range(7, 10), { kind: 'round', at: [x, 0, WALL.south + 6] });
  }
  for (let z = -230; z <= 210; z += 16) {
    if (Math.abs(z) < 24 || Math.abs(z - STREET.S2) < 10) continue;
    if (z < -200 || z > -30) b.tree(b.range(7, 10), { kind: 'round', at: [WALL.east + 6, 0, z] });
    if (z < -176 || z > 24) b.tree(b.range(7, 10), { kind: 'round', at: [WALL.west - 6, 0, z] });
  }
});

/** Street trees of the new district, 2000. */
const districtTrees = prop('trees-district', 2000, undefined, (b) => {
  for (let x = 270; x <= 640; x += 18) {
    b.tree(b.range(6, 8), { kind: 'round', at: [x, 0, -245 + 6] });
    if (x > 340) b.tree(b.range(6, 8), { kind: 'round', at: [x, 0, -75 + 6] });
    if (x < 455) b.tree(b.range(6, 8), { kind: 'round', at: [x, 0, 184 - 6] });
  }
  for (let z = -235; z <= -85; z += 18) b.tree(b.range(6, 8), { kind: 'round', at: [526, 0, z] });
});

// ================================================================== the street furniture of each age

/** Wells at the street corners inside the walls, from the Tang. */
const WELLS: XZ[] = [[-150, -101], [-60, -101], [40, -101], [-150, 92], [-60, 92], [40, 92], [130, 92], [-60, 170], [40, 170], [130, -101]];
const wells = prop('wells', 700, undefined, (b) => {
  for (const [x, z] of WELLS) {
    b.cyl(0.55, 0.6, P.jinshanGranite, { at: [x, 0, z], segs: 8, jitter: false });
    b.cyl(0.38, 0.62, P.black, { at: [x, 0, z], segs: 8, jitter: false });
    b.box(2.2, 0.05, 2.2, tint(P.jinshanGranite, 0.05), { at: [x, 0, z], jitter: false });
  }
});

/** A memorial archway (paifang) of granite over a street: four posts, beams and a little tiled roof. */
function paifang(b: Builder, at: XZ, rotY: number, w = 9): void {
  b.group({ at: [at[0], 0, at[1]], rotY }, () => {
    const stone = mix(P.jinshanGranite, P.qingLimestone, 0.2);
    for (const x of [-w / 2, -w / 6, w / 6, w / 2]) {
      const h = Math.abs(x) > w / 3 ? 5.2 : 6.4;
      b.box(0.5, h, 0.5, stone, { at: [x, 0, 0], jitter: false });
      b.box(0.9, 0.7, 1.4, tint(stone, -0.05), { at: [x, 0, 0], jitter: false });
    }
    b.box(w + 0.8, 0.5, 0.45, stone, { at: [0, 4.4, 0], jitter: false });
    b.box(w / 3 + 0.8, 0.6, 0.45, stone, { at: [0, 5.6, 0], jitter: false });
    b.box(w / 3 - 0.4, 0.9, 0.2, tint(stone, 0.06), { at: [0, 4.9, 0], jitter: false });
    b.box(w / 3 + 1.6, 0.35, 1.3, P.greyTile, { at: [0, 6.4, 0], jitter: false });
    b.box(w / 3 + 1.0, 0.25, 0.8, P.greyTile, { at: [0, 6.75, 0], jitter: false });
  });
}
const archways: SiteProp[] = [
  // on the west gate road by the temple, on the market street, and at the foot of the crossing bridge
  prop('archway-temple', 1450, 1966, (b) => paifang(b, [-121, STREET.N2], 0)),
  prop('archway-market', 1520, undefined, (b) => paifang(b, [-55, STREET.S2], Math.PI / 2)),
  prop('archway-school', 1474, 1966, (b) => paifang(b, [68, STREET.S4], 0, 7)),
];

/** Street lamps: electric ones on the main streets from 1912, tall modern ones from the 1980s. */
function lampsAlongX(b: Builder, z: number, x0: number, x1: number, step: number, style: 'gas' | 'modern', side: number): void {
  for (let x = x0; x <= x1; x += step) {
    if (STREET.x.some((s) => Math.abs(s - x) < 6)) continue;
    lamp(b, style, [x, 0, z + side], side > 0 ? Math.PI : 0);
  }
}
function lampsAlongZ(b: Builder, x: number, z0: number, z1: number, step: number, style: 'gas' | 'modern', side: number): void {
  for (let z = z0; z <= z1; z += step) {
    if (Math.abs(z) < 22) continue;
    lamp(b, style, [x + side, 0, z], side > 0 ? -Math.PI / 2 : Math.PI / 2);
  }
}
const lamps: SiteProp[] = [
  prop('lamps-old-town', 1912, undefined, (b) => {
    lampsAlongX(b, STREET.bankN, -170, 170, 24, 'gas', -4.6);
    lampsAlongX(b, STREET.bankS, -170, 170, 24, 'gas', 4.6);
    lampsAlongX(b, STREET.S2, -170, 170, 26, 'gas', -4.6);
    lampsAlongX(b, STREET.N2, -170, 70, 26, 'gas', 4.6);
    lampsAlongZ(b, -55, -225, 195, 26, 'gas', 4.6);
    lampsAlongZ(b, 45, -215, 205, 26, 'gas', -4.6);
  }),
  prop('lamps-station', 1912, undefined, (b) => lampsAlongX(b, OUT.stationRoad, -290, 250, 30, 'gas', 4.8)),
  prop('lamps-boulevards', 1980, undefined, (b) => {
    lampsAlongX(b, WALL.north, -195, 195, 32, 'modern', 4.8);
    lampsAlongX(b, WALL.south, -195, 195, 32, 'modern', -4.8);
    lampsAlongZ(b, -55, -560, -340, 34, 'modern', 4.8);
    lampsAlongZ(b, 0, -550, -340, 34, 'modern', -4.8);
  }),
  prop('lamps-district', 2000, undefined, (b) => {
    lampsAlongX(b, -245, 265, 650, 30, 'modern', 4.8);
    lampsAlongX(b, -75, 340, 630, 30, 'modern', -4.8);
    lampsAlongX(b, 184, 265, 455, 30, 'modern', -4.8);
    lampsAlongX(b, -570, -195, 195, 34, 'modern', 4.8);
  }),
];

/** Wooden electricity poles along the old streets, 1930 to 2000, when the wires went underground. */
const poles = prop('poles', 1930, 2000, (b) => {
  const pole = (x: number, z: number) => {
    b.cyl(0.12, 8.0, mix(P.oakDark, P.concreteDark, 0.3), { at: [x, 0, z], segs: 5, rTop: 0.09, jitter: false });
    b.box(1.6, 0.1, 0.1, P.oakDark, { at: [x, 7.4, z], jitter: false });
  };
  for (let x = -165; x <= 165; x += 30) if (!STREET.x.some((s) => Math.abs(s - x) < 6)) pole(x, STREET.S2 + 4.4);
  for (let z = -330; z >= -560; z -= 35) pole(-4.6, z);
  for (let x = -280; x <= 240; x += 40) pole(x, OUT.stationRoad - 4.6);
});

/** Bicycles parked by the station, the market and the factories, 1958 to 2005. */
const bicycles = prop('bicycles', 1958, 2005, (b) => {
  bicycleRow(b, -76, -60, -332 + 0.5);
  bicycleRow(b, -50, -34, -332 + 0.5);
  bicycleRow(b, -50, -30, 27.4);
  bicycleRow(b, -24, -6, 83.6);
  bicycleRow(b, -235, -205, -400 + 4);
  bicycleRow(b, -10, 8, -401 + 4.2);
});

/** Cars: a few from the 1990s, crowds of them from 2005. */
const CAR_COLOURS = [P.white, P.black, 0x9a9da0, 0x2f466b, 0xb5443a, 0xd8d2c4, 0x3c3f44];
function parkRow(b: Builder, x0: number, x1: number, z: number, rotY: number, step = 3.0, fill = 0.75): void {
  let i = 0;
  for (let x = x0; x <= x1; x += step) {
    if (b.chance(fill)) car(b, 'modern', CAR_COLOURS[i++ % CAR_COLOURS.length], [x, 0, z], rotY);
  }
}
function parkRowZ(b: Builder, x: number, z0: number, z1: number, rotY: number, step = 3.0, fill = 0.75): void {
  let i = 0;
  for (let z = z0; z <= z1; z += step) {
    if (b.chance(fill)) car(b, 'modern', CAR_COLOURS[i++ % CAR_COLOURS.length], [x, 0, z], rotY);
  }
}
const cars: SiteProp[] = [
  prop('cars-early', 1990, 2005, (b) => {
    car(b, 'sixties', 0x2f466b, [-40, 0, -330.6], Math.PI / 2);
    car(b, 'sixties', P.black, [12, 0, -57], Math.PI / 2);
    car(b, 'modern', 0xd8d2c4, [300, 0, -243.6], Math.PI / 2);
    car(b, 'modern', P.white, [-262, 0, -40], 0);
  }),
  prop('cars-new', 2005, undefined, (b) => {
    // along the station road and the boulevards
    parkRow(b, -200, -90, OUT.stationRoad + 4.6, Math.PI / 2, 5.5, 0.45);
    parkRow(b, 60, 160, OUT.stationRoad + 4.6, Math.PI / 2, 5.5, 0.45);
    parkRow(b, -180, -70, WALL.south - 4.6, -Math.PI / 2, 6, 0.5);
    // the square of the civic centre
    parkRow(b, 434, 506, -30, 0, 2.8, 0.5);
    parkRow(b, 434, 506, -36, Math.PI, 2.8, 0.4);
    // the arts centre's car park, north of it
    parkRow(b, 486, 534, 31.5 + 2, 0, 2.8, 0.7);
    // the forecourt of the high-speed station
    parkRow(b, -150, -60, -570 + 5, 0, 2.8, 0.45);
    parkRow(b, 60, 150, -570 + 5, 0, 2.8, 0.45);
    // the road along the east moat
    parkRowZ(b, OUT.eastRoad + 4.6, -320, -40, 0, 8, 0.3);
    parkRowZ(b, OUT.eastRoad - 4.6, 30, 230, Math.PI, 8, 0.3);
  }),
];

/** Advertising hoardings and a red slogan board, by age. */
function board(b: Builder, at: XZ, rotY: number, w: number, h: number, color: number, y = 4, glow = false): void {
  b.group({ at: [at[0], 0, at[1]], rotY }, () => {
    for (const x of [-w / 3, w / 3]) b.box(0.25, y, 0.25, P.steel, { at: [x, 0, 0], jitter: false });
    b.box(w, h, 0.25, P.steel, { at: [0, y, 0], jitter: false });
    b.panel(w - 0.3, h - 0.3, color, { at: [0, y + h / 2, 0.14], facing: '+z', glow });
  });
}
const signs: SiteProp[] = [
  prop('slogan-board', 1966, 1979, (b) => board(b, [-30, -330.5], 0, 12, 2.4, P.sloganRed, 3)),
  prop('hoardings', 1995, undefined, (b) => {
    board(b, [262, -290], -Math.PI / 2, 10, 4, P.cladBlue, 6, true);
    board(b, [600, -251], 0, 12, 4, P.cladRed, 7, true);
    board(b, [262, 200], -Math.PI / 2, 10, 4, P.cladYellow, 6, true);
    board(b, [-150, -330.5], 0, 10, 3.5, P.cladGreen, 5, true);
  }),
];

/** The square in front of the civic centre: paving bands, a fountain basin and a flag mast. */
const civicSquare = prop('civic-square', 2008, undefined, (b) => {
  b.box(30, 0.5, 12, P.jinshanGranite, { at: [470, 0, -50], jitter: false });
  b.box(28.6, 0.06, 10.6, P.water, { at: [470, 0.46, -50], mat: 'glass', jitter: false });
  b.cyl(0.12, 16, P.steel, { at: [470, 0, -64], segs: 6, jitter: false });
  b.box(2.4, 1.5, 0.05, P.sloganRed, { at: [471.3, 14, -64], jitter: false });
  for (let x = 436; x <= 504; x += 12) b.tree(5, { kind: 'round', at: [x, 0, -42] });
});

export const sceneryProps: SiteProp[] = [
  railway,
  viaduct,
  ...boatProps,
  villagePaddies,
  gardens,
  mulberries,
  canalTrees,
  boulevardTrees,
  districtTrees,
  wells,
  ...archways,
  ...lamps,
  poles,
  bicycles,
  ...cars,
  ...signs,
  civicSquare,
];

