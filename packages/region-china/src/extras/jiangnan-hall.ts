import { P, bays, bracketBandHeight, spread, tint, type BuildingDef } from '@ah/kit';

/**
 * EXEMPLAR for the China region. Read this file (and georgian-chapel.ts in region-england) before
 * writing a building: it shows the conventions every generator follows (front faces +Z, `at` is the
 * base centre, card text style, feature anchors) and how the Chinese primitives fit together.
 *
 * A Chinese hall is built from the ground up in the order the carpenter built it: platform, columns,
 * the beams that tie their tops, the bracket band on the beams, the roof on the brackets. The walls
 * and the lattice come last, because they carry nothing: they are screens between the columns.
 */
export const jiangnanHall: BuildingDef = {
  id: 'jiangnan-hall',
  name: 'Three-bay hall',
  style: 'Ming, Jiangnan',
  date: 'c. 1550',
  summary:
    'The standard unit of Chinese building: a timber frame of three bays (jian, the spaces between columns) standing on a stone platform, with the middle bay wider than the two beside it. ' +
    'The columns and beams carry the roof; the white walls and the lattice doors carry nothing and could be taken out. ' +
    'Ming rules on rank kept bracket sets and painted decoration off ordinary houses, and custom kept the hip-and-gable roof for temples and official halls, so this is the main hall of a temple or a shrine. ' +
    'The steep, curved roof with corners swept up like wings is the Jiangnan manner; northern halls of the same date have flatter corners.',
  materials: ['China fir, lacquered', 'granite', 'lime-plastered brick', 'grey clay tiles', 'paper or oyster-shell panes'],
  lookFor: [
    { label: 'Hip-and-gable roof (xieshan)', note: 'Hipped slopes below and a small gable above, set back from the end: the roof custom kept for temples and official halls.', at: [4.2, 7.4, 0] },
    { label: 'Upswept corners', note: 'Jiangnan carpenters set a second, steeply raised beam on each corner beam (the "tender corner", nenqiang), so the eave sweeps up to the corners; northern roofs lift far less.', at: [7.7, 6.5, 6.6] },
    { label: 'Bracket sets (dougong)', note: 'Blocks and crossed arms that carry the eave out from the column line, one set on each column and one between. By the Ming they had shrunk to a decorative band.', at: [0, 5.1, 5.4] },
    { label: 'Lattice doors', note: 'Leaves of open lattice backed with paper or thin oyster shell, with boarded panels below; they can be lifted out to open the whole front.', at: [0, 2.2, 3.15] },
    { label: 'Stone platform and column bases', note: 'The frame stands on a granite platform and each column on a stone drum, to keep the timber off the damp ground.', at: [-5.9, 0.75, 5.15] },
  ],
  build(b) {
    // ---- dimensions (metres). Three bays across, the middle one wider; four spans deep.
    const xs = bays([3.6, 4.6, 3.6]); // column lines across the front: [-5.9, -2.3, 2.3, 5.9]
    const zs = bays([1.8, 3.0, 3.0, 1.8]); // column lines front to back: [-4.8, -3, 0, 3, 4.8]
    const W = xs[xs.length - 1] - xs[0]; // 11.8 between the corner columns
    const D = zs[zs.length - 1] - zs[0]; // 9.6
    const front = zs[zs.length - 1]; // the open veranda's column line
    const doorZ = zs[zs.length - 2]; // the line of doors behind it
    const base = 0.6; // platform height
    const colH = 4.2; // eave columns, platform to beam top
    const r = 0.2;

    const timber = b.pick([P.lacquerBrown, tint(P.lacquerBrown, -0.03), P.tungOilWood]);
    const stone = P.jinshanGranite;
    const plaster = P.whitewash;

    // ---- platform: plain granite, steps up the middle of the front
    b.terrace(W + 2.4, D + 2.4, base, stone, { stairs: [{ side: '+z', w: 3.4 }], top: tint(stone, 0.04) });

    // ---- columns on stone drums, round the edge and along the door line
    b.pillars(xs, zs, r, colH, timber, { at: [0, base, 0], only: 'perimeter' });
    b.pillars(xs.slice(1, -1), [doorZ], r, colH, timber, { at: [0, base, 0] });

    // ---- beams tying the column tops (the frame that the brackets stand on)
    const beamY = base + colH - 0.35;
    for (const z of [front, doorZ, zs[0]]) b.box(W + 0.3, 0.35, 0.26, timber, { at: [0, beamY, z] });
    for (const x of [xs[0], xs[xs.length - 1]]) b.box(0.26, 0.35, D + 0.3, timber, { at: [x, beamY, 0] });

    // ---- walls: plastered brick screens between the columns at the back and the sides
    const wallH = beamY - base;
    b.box(W, wallH, 0.3, plaster, { at: [0, base, zs[0]] });
    b.sym((s) => b.box(0.3, wallH, front - zs[0] - 1.8, plaster, { at: [s * xs[xs.length - 1], base, zs[0] + (front - zs[0] - 1.8) / 2] }));

    // ---- the front behind the veranda: six door leaves in the middle bay, windows over sill walls at the sides
    const leafH = 2.9;
    for (const x of spread(6, xs[1], xs[2])) {
      b.lattice((xs[2] - xs[1] - 0.2) / 6, leafH, timber, { at: [x, base, doorZ], facing: '+z', pattern: 'grid', lower: 0.36, backing: P.paperWindow });
    }
    b.sym((s) => {
      const x0 = s > 0 ? xs[2] : xs[0];
      const x1 = s > 0 ? xs[3] : xs[1];
      const bw = x1 - x0 - 0.2;
      b.box(bw, 0.95, 0.24, P.greyBrick, { at: [(x0 + x1) / 2, base, doorZ] });
      for (const x of spread(4, x0, x1)) {
        b.lattice(bw / 4, leafH - 0.95, timber, { at: [x, base + 0.95, doorZ], facing: '+z', pattern: 'diamond', backing: P.shellWindow });
      }
    });
    // a band of transom lattice over the doors and windows, up to the beam
    for (let i = 0; i < 3; i++) {
      const bw = xs[i + 1] - xs[i] - 0.2;
      b.lattice(bw, beamY - base - leafH, timber, { at: [(xs[i] + xs[i + 1]) / 2, base + leafH, doorZ], facing: '+z', pattern: 'grid', cells: [Math.round(bw / 0.3), 2], backing: P.paperWindow });
    }

    // ---- bracket band on the beams: one set on every column and one between (Ming: small and many)
    const bracket = { size: 0.28, tiers: 2, xs, zs, perBay: 1 };
    const bandY = base + colH;
    b.bracketBand(W, D, timber, { at: [0, bandY, 0], ...bracket });

    // ---- the roof: hip-and-gable, sagging slopes, the corners swept up hard (the Jiangnan "tender corner")
    const roofY = bandY + bracketBandHeight(bracket);
    b.curvedRoof(W, D, 3.4, P.greyTile, {
      at: [0, roofY, 0],
      form: 'xieshan',
      overhang: 1.3,
      sag: 0.42,
      upturn: 1.3,
      sweep: 0.5,
      ridgeColor: P.greyTileLight,
      ridgeEnds: 'curl',
      wall: plaster,
    });

    // ---- a stone incense burner in front of the steps
    b.box(0.7, 0.5, 0.7, stone, { at: [0, 0, D / 2 + 4.2] });
    b.cyl(0.36, 0.5, P.bronze, { at: [0, 0.5, D / 2 + 4.2], rTop: 0.42, segs: 8 });
  },
};
