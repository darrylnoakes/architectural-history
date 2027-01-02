/*
 * The villages of the plain. Only numbers, because the eras need them too: the ground round the houses is trodden bare.
 */

/** [name, x, z, how many houses in a row, rows, the year it is first lived in, the year it is cleared for the town]. Houses look south. */
export const VILLAGES: [string, number, number, number, number, number, number?][] = [
  ['canal', -460, -46, 7, 2, -380],
  ['south-west', -150, 466, 9, 2, -120],
  ['south', 190, 462, 8, 2, 180],
  ['foot', -640, 470, 7, 2, -420],
  ['east', 560, 332, 8, 2, 60],
  ['north-west', -470, -480, 8, 2, 330, 2003],
  ['north-east', 470, -470, 8, 2, 40, 2001],
  ['north', -90, -560, 8, 2, -200, 1999],
  ['paddies', 470, -20, 7, 2, 240, 2002],
  ['far-east', 640, -170, 7, 2, 420, 1995],
  ['bend', -640, 110, 6, 2, 640],
  ['far-south', -330, 590, 8, 2, 700],
  ['far-south-east', 380, 590, 8, 2, 960],
  ['far-north', 250, -760, 8, 2, 1010],
  ['far-west', -720, -420, 7, 2, 1080],
];

/** For `env.built`: the villages that stand all through some years. */
export const trodden = (from: number, to: number, wear = 0.68): [number, number, number, number][] =>
  VILLAGES.filter(([, , , , , since, gone]) => since <= from && (gone ?? Infinity) >= to).map(([, x, z, n]) => [x, z, n * 7 + 6, wear]);
