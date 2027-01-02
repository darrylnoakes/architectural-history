import { P, donkey, mix, tint, waterJars, type BuildingDef } from '@ah/kit';
import { hangingLamp } from './shared';

// the hall: middle, half sizes outside, wall thickness and height
const CX = 2.9, CZ = -3.2, X = 5.9, Z = 6.7, T = 0.8, H = 3.9;
const COLX = 2, COLZ = [-3.9, -1.3, 1.3, 3.9];
const BX = -6.35, BZ = -2.6; // the ritual bath

export const benchedHall: BuildingDef = {
  id: 'benched-hall',
  name: 'Hall for assembly',
  style: 'Early Roman, Judaean village',
  date: 'about 20 BC',
  summary:
    'The people of a Jewish village meet here to hear the Law read, to pray and to settle their affairs. It is one plain room with stone benches in two steps round the walls, so that everyone faces the middle. ' +
    'Nothing fixed marks where the scrolls were kept, and no rule yet says which way the hall must turn. ' +
    'Beside it is a stepped pool for ritual washing. A Greek inscription of about this age, found in Jerusalem, says that such a building was put up "for reading the Law and teaching the commandments". ' +
    'Excavation finds the lower walls, benches, floor and column bases; the roof and its raised middle are a reconstruction.',
  materials: ['limestone rubble with squared corner stones', 'lime plaster, white and red', 'limestone slabs', 'timber beams, brush and rolled earth'],
  modelledOn:
    'The hall at Umm el-Umdan in Modi’in, dug by Alexander Onn and Shlomit Weksler-Bdolah from 2000 to 2003: about 11 by 9 metres inside, with two rows of four columns, benches along the walls and, across a lane to the west, a ritual bath. It was enlarged about the time of Herod, wrecked in the first revolt against Rome, repaired, and in use until about the revolt of 132 to 135. ' +
    'The floor of large slabs follows the smaller hall at Qiryat Sefer near by, 9.6 metres square, dug by Yitzhak Magen’s team. The yard and its wall are invented.',
  influences: ['synagogue-abroad'],
  revisions: [{ year: 70, note: 'The worn slabs have been covered with a new floor of lime plaster. At Umm el-Umdan such a floor was laid in haste over the wreckage of the first revolt against Rome, and a coin of Nero of the year 68 was found in it.' }],
  lookFor: [
    { label: 'Benches round the walls', note: 'Two steps of stone run along three walls and beside the door. People sat facing one another and the reader in the middle, not a shrine at one end.', at: [CX - 3.9, 1, CZ - 1] },
    { label: 'Two rows of columns', note: 'Eight plain columns with simple Doric capitals carry the roof beams, for local timber will not span ten metres.', at: [CX + COLX, 2.6, CZ + 1.3] },
    { label: 'Painted plaster', note: 'Red below and white above. Coloured plaster is found in halls of this age; the layout of the bands here is a guess.', at: [CX - X + T + 0.05, 2.1, CZ + 2.6] },
    { label: 'Ritual bath', note: 'Steps lead down into rain water for washing away impurity. The low ridge is often explained as parting those going down from those coming up clean.', at: [BX, 0, BZ + 1.3] },
    { label: 'Squared corners', note: 'The walls are field stones in mortar; only the corners and the door frame are of cut blocks.', at: [CX + X, 1.4, CZ + Z] },
  ],
  build(b) {
    const cut = b.cutaway, stone = P.mizziLimestone, dressed = P.melekeLimestone, plaster = P.limePlasterLevant, mud = P.mudPlasterLevant;
    const x0 = CX - X, x1 = CX + X, z0 = CZ - Z, z1 = CZ + Z;
    const low = 1.5, hx = cut ? low : H;
    const wall = { manner: 'rubble' as const, jitter: false, stones: 85 };

    // ---- walls: the near side is cut down to show the inside
    b.ashlar(X * 2, H, T, stone, { at: [CX, 0, z0 + T / 2], ...wall, only: ['-z'], openings: [-3, 3].map((x) => ({ side: '-z' as const, x, sill: 2.7, w: 0.5, h: 0.6 })) });
    b.ashlar(T, H, Z * 2 - T * 2, stone, { at: [x0 + T / 2, 0, CZ], ...wall, only: ['-x'], openings: [-3.4, 3.4].map((x) => ({ side: '-x' as const, x, sill: 2.7, w: 0.5, h: 0.6 })) });
    b.ashlar(T, hx, Z * 2 - T * 2, stone, { at: [x1 - T / 2, 0, CZ], ...wall, only: ['+x'], openings: cut ? [] : [-3.4, 0, 3.4].map((x) => ({ side: '+x' as const, x, sill: 2.7, w: 0.5, h: 0.6 })) });
    b.ashlar(X * 2, H, T, stone, { at: [CX, 0, z1 - T / 2], ...wall, only: ['+z'], openings: [{ w: 1.3, h: 2.1, through: true, color: null, surround: dressed }, { x: -3.6, sill: 2.7, w: 0.5, h: 0.6 }, { x: 3.6, sill: 2.7, w: 0.5, h: 0.6 }] });
    // corner stones, long and short in turn
    for (const sx of [1, -1]) for (const sz of [1, -1]) {
      const n = Math.floor(H / 0.48);
      for (let i = 0; i < n; i++) {
        const long = i % 2 === 0;
        b.box(long ? 1.0 : 0.6, 0.45, long ? 0.6 : 1.0, dressed, { at: [CX + sx * (X + 0.09 - (long ? 0.5 : 0.3)), i * 0.48 + 0.02, CZ + sz * (Z + 0.09 - (long ? 0.3 : 0.5))] });
      }
    }
    b.box(1.9, 0.3, 0.3, dressed, { at: [CX, 2.12, z1 + 0.05] });

    // ---- plaster inside: white, with a red band below it
    const skin = (w: number, x: number, z: number, facing: '+z' | '-z' | '+x' | '-x', h: number) => {
      b.panel(w, h, plaster, { at: [x, 0.1, z], facing, depth: 0.03 });
      b.panel(w, Math.min(h - 0.05, 1.0), P.frescoRed, { at: [x, 0.95, z], facing, depth: 0.05 });
    };
    skin(X * 2 - T * 2, CX, z0 + T, '+z', H - 0.15);
    skin(Z * 2 - T * 2, x0 + T, CZ, '+x', H - 0.15);
    if (!cut) skin(Z * 2 - T * 2, x1 - T, CZ, '-x', H - 0.15);
    for (const s of [1, -1]) skin(X - T - 0.85, CX + s * (X - T + 0.85) / 2, z1 - T, '-z', H - 0.15);

    // ---- benches in two steps on all four sides, with a gap at the door
    const bench = (w: number, d: number, x: number, z: number, h: number) => b.box(w, h, d, tint(stone, 0.03), { at: [x, 0.05, z], jitter: false });
    const ix = X - T, iz = Z - T;
    for (const [k, h] of [[0.45, 0.82], [0.95, 0.42]] as const) {
      const c = k - (k > 0.5 ? 0.25 : 0.225), dd = k > 0.5 ? 0.5 : 0.45;
      b.sym((s) => bench(dd, iz * 2, CX + s * (ix - c), CZ, h));
      const run = (ix - c - dd / 2);
      bench(run * 2, dd, CX, CZ - iz + c, h);
      b.sym((s) => bench(run - 0.9, dd, CX + s * (run + 0.9) / 2, CZ + iz - c, h));
    }

    // ---- columns, the beams on them, and the roof with its raised middle
    for (const s of [1, -1]) for (const z of COLZ) b.column(0.27, 3.5, dressed, { at: [CX + s * COLX, 0.06, CZ + z], order: 'doric', segs: 10 });
    b.sym((s) => b.box(0.36, 0.34, iz * 2 + 0.4, P.cedarBeam, { at: [CX + s * COLX, 3.56, CZ], jitter: false }));
    const wing = X - COLX;
    b.mudRoof(wing + 0.1, Z * 2, mud, { at: [x0 + wing / 2, H, CZ], logs: 0, parapet: 0.3 });
    if (!cut) {
      b.mudRoof(wing + 0.1, Z * 2, mud, { at: [x1 - wing / 2, H, CZ], logs: 0, parapet: 0.3 });
      b.box(COLX * 2 + 0.1, 1.5, Z * 2 - 0.6, plaster, { at: [CX, H, CZ] });
      for (const s of [1, -1]) for (const z of [-4.4, -1.5, 1.5, 4.4]) b.panel(0.75, 0.45, P.windowDark, { at: [CX + s * (COLX + 0.05), H + 0.78, CZ + z], facing: s > 0 ? '+x' : '-x' });
      b.mudRoof(COLX * 2 + 0.3, Z * 2 - 0.4, mud, { at: [CX, H + 1.5, CZ], logs: 0.25, parapet: 0.25 });
    } else for (const z of [-5, -2.6, 0, 2.6, 5]) b.box(COLX * 2 + 0.8, 0.2, 0.22, P.cedarBeam, { at: [CX, 3.9, CZ + z], jitter: false });

    // ---- a reader's stool and stand in the middle, lamps on the columns
    b.loose(() => {
      b.box(0.7, 0.9, 0.5, P.cedarBeam, { at: [CX, 0.1, CZ + 0.4] });
      b.box(0.85, 0.07, 0.6, tint(P.cedarBeam, 0.06), { at: [CX, 1, CZ + 0.4], rot: [0.25, 0, 0] });
    });
    hangingLamp(b, CX, 2.5, CZ - 2.6, 3.95, 0.16);
    hangingLamp(b, CX, 2.5, CZ + 2.6, 3.95, 0.16);

    // ---- the bath: covered with a low vault in the town, open to look into here
    b.mikveh(2, 4.2, 2, { at: [BX, 0, BZ], divider: true, cover: cut ? 'none' : 'vault', paving: mix(P.nariChalk, stone, 0.5), margin: 1.8 });

    // ---- the yard: a low wall, its gate to the street
    const yw = { manner: 'rubble' as const, stones: 60 };
    const f = 12.6, lw = -9.55;
    b.ashlar(0.5, 1.7, f + 0.25 - z0 - 0.35, stone, { at: [lw, 0, (f + 0.25 + z0 + 0.35) / 2], ...yw, stones: 80, only: ['-x'] });
    b.ashlar(x0 - lw - 0.25, 1.7, 0.5, stone, { at: [(x0 + lw + 0.25) / 2, 0, z0 + 0.6], ...yw, only: ['-z'] });
    b.ashlar(0.5, 1.7, f - z1, stone, { at: [x1 - 0.25, 0, (f + z1) / 2], ...yw, only: ['+x'] });
    b.ashlar(CX - 1.1 - lw - 0.25, 1.7, 0.5, stone, { at: [(CX - 1.1 + lw + 0.25) / 2, 0, f], ...yw, only: ['+z'] });
    b.ashlar(x1 - CX - 1.1, 1.7, 0.5, stone, { at: [(x1 + CX + 1.1) / 2, 0, f], ...yw, only: ['+z'] });
    b.box(2.6, 0.06, f - z1 + 0.2, tint(stone, -0.03), { at: [CX, 0, (f + z1) / 2], jitter: false });
    b.box(1.3, 0.09, T + 1.1, tint(stone, 0.02), { at: [CX, 0, z1 - T / 2 - 0.5], jitter: false });
    b.box(3.2, 0.42, 0.45, tint(stone, 0.02), { at: [CX + 3.9, 0, z1 + 0.3] });
    waterJars(b, [CX - 3.6, 0, z1 + 0.8], 0, { kind: 'zir', n: 3 });
    donkey(b, [-6, 0, 8.6], 1.1);

    // ---- the floor: slabs, or from AD 70 plaster
    if (b.since(70)) b.box(ix * 2 - 1.9, 0.1, iz * 2 - 1.9, tint(P.limePlasterLevant, 0.02), { at: [CX, 0.02, CZ], jitter: false });
    else {
      b.box(ix * 2 - 1.9, 0.05, iz * 2 - 1.9, tint(stone, -0.12), { at: [CX, 0.02, CZ], jitter: false });
      const nx = 5, nz = 6, sx = (ix * 2 - 2) / nx, sz = (iz * 2 - 2) / nz;
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) b.panel(sx - 0.06, sz - 0.06, (i * 3 + j * 5) % 4 ? stone : tint(stone, 0.05), { at: [CX - ix + 1 + sx * (i + 0.5), 0.07, CZ - iz + 1 + sz * (j + 1) - 0.03], rot: [-Math.PI / 2, 0, 0], depth: 0.02 });
    }

    b.collider(T, Z * 2, { at: [x0 + T / 2, 0, CZ] });
    b.collider(T, Z * 2, { at: [x1 - T / 2, 0, CZ] });
    b.collider(X * 2, T, { at: [CX, 0, z0 + T / 2] });
    b.sym((s) => b.collider(X - 0.65, T, { at: [CX + s * (X + 0.65) / 2, 0, z1 - T / 2] }));
    b.collider(0.5, 23.5, { at: [lw, 0, f - 10.75] });
    b.collider(CX - 1.1 - lw, 0.5, { at: [(CX - 1.1 + lw) / 2, 0, f] });
    b.collider(x1 - CX - 1.1, 0.5, { at: [(x1 + CX + 1.1) / 2, 0, f] });
    b.collider(0.5, f - z1, { at: [x1 - 0.25, 0, (f + z1) / 2] });
  },
};
