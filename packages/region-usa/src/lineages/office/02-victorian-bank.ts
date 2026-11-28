import { P, lamp, mix, spread, tint, type BuildingDef } from '@ah/kit';
import { HX, HZ, Soup, Face, faces4, rects, ribs, sidewalk } from './shared';

const W = 15; // body width
const Z0 = -10; // back wall
const Z1 = 7.6; // front wall
const WALL = 9.2; // top of the walls
const PLINTH = 1.0;
// the entrance pavilion: projects from the front, rises into a gable
const PV = 6.6; // its width
const PZ = Z1 + 1.3; // its front face
const AW = 4.4; // the great arch: width
const AH = 7.6; // and height to its crown
const SPRING = AH - AW / 2; // where the arch springs
const RIDGE = 15.6; // apex of the pavilion gable

const brick = P.brickRed;
const black = mix(P.brickDark, P.black, 0.45);
const stone = P.brownstone;
const granite = mix(P.granite, P.marbleRed, 0.35); // polished red granite
const goldTile = mix(P.gold, P.terracotta, 0.15);

/** Outline of a band round a round-headed arch, from springing to springing (for extrude). */
function archBand(rOut: number, rIn: number, n = 10): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const a = Math.PI - (Math.PI * i) / n;
    pts.push([Math.cos(a) * rOut, Math.sin(a) * rOut]);
  }
  for (let i = 0; i <= n; i++) {
    const a = (Math.PI * i) / n;
    pts.push([Math.cos(a) * rIn, Math.sin(a) * rIn]);
  }
  return pts;
}

export const victorianBank: BuildingDef = {
  id: 'victorian-bank',
  name: 'National bank',
  style: 'High Victorian Gothic (Furness)',
  date: 'c. 1878',
  summary:
    'The national banking acts of 1863 and 1864 turned the town’s bank into the First National Bank, and with the iron furnaces and the railroad booming it pulled down its quiet temple to build something that would be noticed. ' +
    'Frank Furness of Philadelphia made banks that shout: red brick striped with black brick and brownstone, squat polished granite columns that look too short for their load, an arch far too big for the door, heavy brackets and glittering tile. ' +
    'The model follows his Centennial National Bank of 1876, whose entrance arch rises into a crooked gable and frames a tympanum of gold-backed glass tiles. Inside it is still one tall banking room, now lit by big, wide windows.',
  materials: ['red and black brick', 'brownstone', 'polished granite', 'slate', 'glazed and gilded tile'],
  lookFor: [
    { label: 'Oversized arch', note: 'A great round arch rising almost to the eaves frames a modest door: Furness liked to exaggerate one thing until it could not be missed.', at: [0, AH - 0.3, PZ + 0.5] },
    { label: 'Squat granite columns', note: 'Short, thick columns of polished red granite with heavy block capitals, carrying the arch as if pressed down by it.', at: [-(AW / 2 + 0.55), 3.6, PZ + 0.85] },
    { label: 'Gilded tile tympanum', note: 'The half-circle over the doors is set with tiles in gold and colours, after the gold-backed glass Furness used at the Centennial National Bank.', at: [0.9, SPRING + 0.9, Z1 + 0.25] },
    { label: 'Striped walls', note: 'Bands of black brick and brownstone run through the red brick: the strong, cheerful polychromy of the High Victorian Gothic, taken from John Ruskin and Venice.', at: [W / 2 + 0.2, 4.5, -3.0] },
    { label: 'Heavy brackets', note: 'A row of deep brackets props the cornice all round, more weight than it needs, to look strong.', at: [-5.2, WALL - 0.4, Z1 + 0.6] },
  ],
  modelledOn:
    'The banks of Frank Furness in Philadelphia, especially the Centennial National Bank (1876, now Drexel University’s Paul Peck Alumni Center), with the squat columns of his Provident Life and Trust Company (1876 to 1879, demolished); the corner entrance of the Centennial bank is moved here to the middle of the front',
  influences: ['centennial', 'gothic-revival'],
  build(b) {
    const S = new Soup(b);
    const zc = (Z0 + Z1) / 2;
    const D = Z1 - Z0;

    // ---- the brick sidewalk, a gas lamp and a narrow side passage
    sidewalk(b, Z1, mix(P.brickRed, P.paving, 0.45));
    lamp(b, 'gas', [-HX + 1.4, 0.1, HZ - 0.8], Math.PI);

    // ---- the body: brownstone plinth, red brick walls, the stripes
    b.box(W + 0.3, PLINTH, D + 0.3, stone, { at: [0, 0, zc] });
    b.box(W, WALL - PLINTH, D, brick, { at: [0, PLINTH, zc] });
    const stripes: [number, number, number][] = [
      [2.0, 0.22, black],
      [2.6, 0.3, stone],
      [4.6, 0.22, black],
      [5.9, 0.3, stone],
      [7.0, 0.22, black],
    ];
    for (const [y, h, c] of stripes) b.box(W + 0.05, h, D + 0.05, c, { at: [0, y, zc], jitter: false });

    // ---- a band of patterned tile under the cornice, all round: diamonds in four colours
    const tileCols = [P.tileRed, P.slateBlue, P.cream, goldTile];
    for (const { f, len } of faces4(-W / 2, W / 2, Z0, Z1)) {
      rects(S, black, f, [[0, 7.75, len, 0.75]], 0.03);
      let i = 0;
      for (let u = -len / 2 + 0.35; u < len / 2 - 0.2; u += 0.5) {
        const c = tileCols[i++ % 4];
        const y = 8.12;
        S.quad(c, f.p(u, y - 0.25, 0.05), f.p(u + 0.25, y, 0.05), f.p(u, y + 0.25, 0.05), f.p(u - 0.25, y, 0.05));
      }
      // heavy brackets under the cornice
      const br: [number, number, number, number, number][] = [];
      for (let u = -len / 2 + 0.5; u <= len / 2 - 0.4; u += 1.05) br.push([u, 8.55, 0.26, 0.65, 0.5]);
      ribs(S, stone, f, br, true);
    }
    b.box(W + 1.2, 0.45, D + 1.2, stone, { at: [0, WALL - 0.05, zc] }); // cornice

    // ---- the windows: wide, under shallow pointed-segmental heads with brownstone voussoirs
    const bigWin = (f: Face, u: number) => {
      const at = f.p(u, 2.3, 0);
      const facing = f.facing;
      b.panel(2.9, 4.3, stone, { at, facing, shape: 'segmental', depth: 0.05 });
      b.window(2.5, 3.95, { at: f.p(u, 2.3, 0.02), facing, shape: 'segmental', frame: P.cream, glass: P.windowDark, bars: [2, 2] });
      b.box(3.1, 0.18, 0.3, stone, { at: f.p(u, 2.12, 0.1), rotY: typeof facing === 'number' ? facing : { '+z': 0, '-z': Math.PI, '+x': Math.PI / 2, '-x': -Math.PI / 2 }[facing], jitter: false });
    };
    const smallWins = (f: Face, u: number) => {
      for (const du of [-0.65, 0.65]) b.window(0.85, 1.25, { at: f.p(u + du, 6.25, 0), facing: f.facing, shape: 'segmental', frame: P.cream, bars: [1, 2] });
    };
    // front, beside the pavilion
    const front = new Face([0, 0, Z1], '+z');
    for (const s of [-1, 1]) {
      const u = s * (PV / 2 + (W / 2 - PV / 2) / 2);
      bigWin(front, u);
      smallWins(front, u);
    }
    // sides
    for (const s of [-1, 1]) {
      const f = new Face([s * (W / 2), 0, zc], s > 0 ? '+x' : '-x');
      for (const u of spread(4, -D / 2 + 2.4, D / 2 - 2.4)) {
        bigWin(f, u);
        smallWins(f, u);
      }
    }
    // back: three windows over the vault annex
    const back = new Face([0, 0, Z0], '-z');
    for (const u of [-4.6, 0, 4.6]) smallWins(back, u);

    // ---- the entrance pavilion: piers, the arch, the porch, the gable
    const pd = PZ - Z1;
    const pzc = (Z1 + PZ) / 2;
    const pier = (PV - AW) / 2;
    for (const s of [-1, 1]) {
      const x = s * (AW / 2 + pier / 2);
      b.box(pier + 0.2, PLINTH + 0.5, pd + 0.2, stone, { at: [x, 0, pzc] });
      b.box(pier, WALL - PLINTH, pd, brick, { at: [x, PLINTH, pzc] });
      for (const [y, h, c] of stripes) b.box(pier + 0.05, h, pd + 0.05, c, { at: [x, y, pzc], jitter: false });
      // the squat polished granite column on its brownstone pedestal, and its great block capital
      const cx = s * (AW / 2 + 0.55);
      const cz = PZ + 0.45;
      b.box(1.1, 1.5, 1.1, stone, { at: [cx, 0, cz] });
      b.cyl(0.38, 2.75, granite, { at: [cx, 1.5, cz], segs: 10, rTop: 0.36 });
      b.cyl(0.42, 0.25, stone, { at: [cx, 1.5, cz], segs: 10 });
      b.cyl(0.4, 0.45, stone, { at: [cx, 4.25, cz], segs: 10, rTop: 0.7 });
      b.box(1.35, 0.6, 1.35, stone, { at: [cx, 4.7, cz] });
    }
    // the wall over the arch, up to the cornice
    b.box(AW, WALL - AH - 0.3, pd, brick, { at: [0, AH + 0.3, pzc] });
    for (const [y, h, c] of stripes.filter(([y]) => y > AH)) b.box(AW + 0.05, h, pd + 0.05, c, { at: [0, y, pzc], jitter: false });
    // the arch: a brick fill between the springing and the crown, and a striped brownstone archivolt
    const r = AW / 2;
    const arc = archBand(r, r, 10).slice(12, 21); // the arch's intrados, right to left, without its ends
    b.extrude([[-r, 0], [-r, r + 0.3], [r, r + 0.3], [r, 0], ...arc], pd, brick, { at: [0, SPRING, pzc] });
    b.extrude(archBand(r + 0.75, r, 10), pd + 0.3, stone, { at: [0, SPRING, pzc + 0.05] });
    b.extrude(archBand(r + 0.38, r + 0.22, 10), pd + 0.36, black, { at: [0, SPRING, pzc + 0.05], jitter: false });
    // in the porch: the doors, the transom, the gilded tympanum
    b.box(AW, 0.2, pd, stone, { at: [0, 0, pzc], jitter: false });
    b.panel(AW - 0.1, AH - 0.1, goldTile, { at: [0, 0.2, Z1], facing: '+z', shape: 'round', depth: 0.05 });
    b.panel(2.8, 3.5, stone, { at: [0, 0.2, Z1], facing: '+z', depth: 0.09 });
    for (const s of [-1, 1]) b.panel(1.15, 3.2, P.doorRed, { at: [s * 0.62, 0.2, Z1], facing: '+z', depth: 0.13 });
    b.panel(2.8, 0.25, stone, { at: [0, 3.7, Z1], facing: '+z', depth: 0.1 });
    b.panel(3.6, 1.2, P.windowDark, { at: [0, 3.95, Z1], facing: '+z', depth: 0.09 });
    // the tympanum pattern: rows of coloured diamonds
    const tf = new Face([0, 0, Z1], '+z');
    let k = 0;
    for (let y = 5.6; y < AH - 0.5; y += 0.42) {
      const half = Math.sqrt(Math.max(0, (r - 0.25) ** 2 - (y + 0.2 - SPRING) ** 2));
      for (let u = -half + 0.25; u <= half - 0.25; u += 0.5) {
        const c = tileCols[k++ % 3];
        S.quad(c, tf.p(u, y - 0.18, 0.08), tf.p(u + 0.18, y, 0.08), tf.p(u, y + 0.18, 0.08), tf.p(u - 0.18, y, 0.08));
      }
    }
    // the steps up into the porch
    b.stairs(AW + 0.4, 0.2, 0.6, 1, stone, { at: [0, 0, PZ + 0.3] });

    // ---- the roofs: a steep slate hip with iron cresting, the pavilion's gable with a clock
    b.hip(W + 1.0, D + 1.0, 4.6, P.slate, { at: [0, WALL + 0.4, zc] });
    const ridgeY = WALL + 0.4 + 4.6;
    const ridgeLen = D - W;
    b.box(0.08, 0.5, ridgeLen, P.castIron, { at: [0, ridgeY, zc], jitter: false });
    for (const z of spread(6, zc - ridgeLen / 2, zc + ridgeLen / 2)) b.cone(0.08, 0.7, P.castIron, { at: [0, ridgeY, z], segs: 4 });
    // the pavilion gable: brick, striped, its own slate roof running back into the hip
    const gh = RIDGE - WALL - 0.4;
    b.box(PV, 0.45, pd + 0.4, stone, { at: [0, WALL - 0.05, pzc + 0.2] });
    b.gable(PV + 0.2, 5.0, gh, P.slate, { at: [0, WALL + 0.4, PZ - 2.3], ridge: 'z', overhang: 0.35, wall: brick, thick: 0.2 });
    b.extrude([[-PV / 2 + 0.6, 0], [PV / 2 - 0.6, 0], [0, gh - 1.0]], 0.1, black, { at: [0, WALL + 0.9, PZ + 0.21], jitter: false });
    b.extrude([[-PV / 2 + 1.0, 0], [PV / 2 - 1.0, 0], [0, gh - 1.6]], 0.1, brick, { at: [0, WALL + 1.15, PZ + 0.27], jitter: false });
    b.cyl(0.92, 0.12, stone, { at: [0, WALL + 2.25, PZ + 0.3], rot: [Math.PI / 2, 0, 0], segs: 14 });
    b.cyl(0.78, 0.14, P.cream, { at: [0, WALL + 2.25, PZ + 0.32], rot: [Math.PI / 2, 0, 0], segs: 14 });
    b.box(0.07, 0.6, 0.04, P.black, { at: [0, WALL + 2.25 - 0.06, PZ + 0.4], jitter: false });
    b.box(0.45, 0.07, 0.04, P.black, { at: [0.2, WALL + 2.25 - 0.03, PZ + 0.4], jitter: false });
    b.cone(0.12, 1.0, P.castIron, { at: [0, RIDGE + 0.15, PZ + 0.1], segs: 4 }); // finial

    // ---- tall banded chimneys
    for (const s of [-1, 1]) {
      const x = s * 4.9;
      const z = -5.5;
      b.box(1.0, 7.3, 1.4, brick, { at: [x, WALL, z] });
      b.box(1.12, 0.3, 1.52, black, { at: [x, WALL + 5.2, z], jitter: false });
      b.box(1.12, 0.3, 1.52, stone, { at: [x, WALL + 6.0, z], jitter: false });
      b.box(1.4, 0.35, 1.8, stone, { at: [x, WALL + 7.3, z] });
    }

    // ---- the vault annex at the back: one storey of brick under a flat roof, barred windows
    b.box(9, 4.2, 2.8, brick, { at: [0, 0, Z0 - 1.4] });
    b.box(9.3, 0.3, 3.1, stone, { at: [0, 4.2, Z0 - 1.4] });
    b.box(9.1, 0.25, 2.9, black, { at: [0, 2.0, Z0 - 1.4], jitter: false });
    for (const x of [-2.5, 2.5]) {
      b.window(1.0, 1.3, { at: [x, 2.4, Z0 - 2.8], facing: '-z', frame: stone, bars: [4, 1] });
    }
    b.panel(1.1, 2.3, P.doorBlack, { at: [-4.0, 0.1, Z0 - 2.8], facing: '-z', depth: 0.08 });

    S.flush();
    b.collider(W + 0.4, D + 2.9, { at: [0, 0, zc - 1.4] });
    for (const s of [-1, 1]) b.collider(pier + 1.4, pd + 1.3, { at: [s * (AW / 2 + pier / 2), 0, pzc + 0.4] });
  },
};
