/*
 * The frame of the town plan, shared by the site (its water, streets and scenery), the wall circuit
 * and the plots. World axes: +x east, +z south, metres; ground at y = 0, every water surface at
 * y = -1.2 (the engine's water level and the buildings' own canal strips agree on it).
 *
 * The walled city is a rectangle longer north to south. Its sides are the reference lines of the gate
 * plots (the wall's centre stands 2 m inside them, the moat begins 14 m outside):
 *
 *            x = -200 (west)          x = 200 (east)
 *   z = -243.5  +---------- N gate (x -64) ------- cut gate (x 45, 1931) -+
 *               |   N5 canal  ...  row E  ...  N4 lane  ...  row D        |
 *               |   N3 canal  ...  row C  ...  N2 street (west gate road) |
 *   W gate ---- |   N1 canal  ...  row B / row A  ... north bank street   | -- rebuilt gate (z -105, 2012)
 *   (z -96)     |=============== the main canal (the site's river), z = 0 =|
 *               |   south bank street ... row A' / row B' ... S1 canal    | -- E gate (z 79)
 *               |   S2 street (east gate road) ... row C' / row D' ... S3 |
 *               |   S4 lane ... row E' ... S5 canal                       |
 *   z = 223.5   +---------------------- S gate (x 54) --------------------+
 *               the Grand Canal (z 237.5..267.5), which is also the south moat
 */

export const WATER = -1.2;
/** The beds of everything the site digs: as deep as the river's own channel. */
export const DEPTH = 2.4;
export const RIVER_HALF = 8;

/** Reference lines of the four sides (the lines the gate plots stand on). */
export const WALL = { west: -200, east: 200, north: -243.5, south: 223.5 };

/** The gate plots. */
export const GATE = {
  west: { x: -200, z: -96 }, // the hero: land gate and water gate
  east: { x: 200, z: 79 },
  north: { x: -64, z: -243.5 },
  south: { x: 54, z: 223.5 },
  cut: { x: 45, z: -243.5 }, // cut through the north wall in 1931
  rebuilt: { x: 200, z: -105 }, // built again on the east side in 2012
};

/** Water outside the walls: [a, b] across the channel. */
export const MOAT = {
  west: [-244, -214] as const, // x
  east: [214, 244] as const, // x
  north: [-287.5, -257.5] as const, // z
};
export const GRAND = {
  west: [-328, -298] as const, // x: the canal coming down from the north
  south: [237.5, 267.5] as const, // z: turned east along the south side, where it is the moat
};

/** The canals just inside the wall on east and west, which the gates' water passages open into. */
export const RING = { west: [-186, -177] as const, east: [177, 186] as const, z0: -229.5, z1: 209.5 };

/** The lesser east-west canals inside the walls: [z0, z1]. */
export const CANAL = {
  N1: [-69.5, -60.5] as const,
  N3: [-149.5, -140.5] as const,
  N5: [-229.5, -220.5] as const,
  S1: [50.5, 59.5] as const,
  S3: [123.5, 132.5] as const,
  S5: [201.5, 209.5] as const, // a metre narrower than the rest: its south bank is the back of the south gate, as N5's north bank is the north gate's
};

/** Streets inside the walls. */
export const STREET = {
  /** North-south streets: the north gate road (-55) and the south gate road (45) among them. */
  x: [-145, -55, 45, 135] as const,
  bankN: -25,
  bankS: 22,
  N2: -105, // the west gate road
  N4: -185,
  S2: 88, // the market street and east gate road
  S4: 167,
};

/** Rows of house plots: the z of the plot's centre and the way it faces (0 south, PI north). */
export const ROW = {
  A: -44.5, // faces S onto the north bank street, backs on N1
  B: -85.5, // faces N onto N2, backs on N1
  C: -124.5, // faces S onto N2, backs on N3
  D: -165.5, // faces N onto N4, backs on N3
  E: -204.5, // faces S onto N4, backs on N5
  // south of the main canal: A' and B' are the shallower commercial band (22 m deep) on S1
  Ab: 39.5, // faces N onto the south bank street
  Bb: 70.5, // faces S onto S2
  Cb: 107.5, // faces N onto S2, backs on S3
  Db: 148.5, // faces S onto S4, backs on S3
  Eb: 185.5, // faces N onto S4, backs on S5
};

/** Blocks between the north-south streets: [x0, x1]. */
export const BLOCK = {
  W0: [-177, -148.5] as const,
  W1: [-141.5, -58.5] as const,
  C: [-51.5, 41.5] as const,
  E1: [48.5, 131.5] as const,
  E0: [138.5, 177] as const,
};

/** Outside the walls. */
export const OUT = {
  suburbX: -270, // the street of the west suburb, between the moat and the Grand Canal
  stationRoad: -334, // north of the north moat, from 1906
  railZ: [-359.5, -361.75] as const, // the first track of 1906, the second of 1959 and 1976
  northRoad: 0, // north from the station road (1953)
  eastRoad: 255, // east of the east moat
  farmRoad: 300, // south of the Grand Canal
};

export const S = 0;
export const N = Math.PI;
export const E = Math.PI / 2;
export const W = -Math.PI / 2;
