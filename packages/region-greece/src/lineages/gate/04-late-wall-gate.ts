import { P, mix, mulberry32, tint, type Builder, type BuildingDef } from '@ah/kit';
import { HALF, Mesh, Q, along, blocks, bx, clear, leaf, merlons, pierced, ring, road, solid, torch, wallStair, type Arch, type Pt } from './shared';

const Z0 = 0, Z1 = 3, WALK = 6.4, TOP = 7.3, ROOF = 9; // the wall 3 m thick, its walk, its breast wall, the towers
const TX = 5.75, TW = 2.95, TZ = 6.6; // tower middle, half its width along the wall, its point
const GATE: Arch = { x: 0, w: 3, h: 4.3 };

const stone = tint(P.porosStone, -0.03);
/** The mixed colours of blocks taken from older buildings. */
const REUSED = [0.03, -0.03, 0.012, -0.012, 0.022, -0.02, 0.005].map((k) => tint(P.porosStone, k)).concat(mix(P.porosStone, P.citadelStone, 0.45), mix(P.porosStone, P.citadelStone, 0.3), mix(P.porosStone, P.marble, 0.5));
/** Reused blocks in courses that are nearly even: lengths of every size. */
const face = (b: Builder, x0: number, x1: number, y0: number, y1: number, z: number, seed: number, gaps?: [number, number, number, number][], big = false): void =>
  blocks(b, x0, x1, y0, y1, z, stone, { course: big ? 0.62 : 0.44, stone: big ? 1.25 : 1, uneven: 0.75, colors: REUSED, seed, gaps });

export const lateWallGate: BuildingDef = {
  id: 'late-wall-gate',
  name: 'The shorter wall',
  style: 'Late Roman',
  date: 'about AD 410, or about 550',
  summary:
    'For more than five hundred years the town has had no wall that could be held. The new one is shorter than the old. It leaves much of the Roman town outside, with the amphitheatre and the ground where great churches are built later. ' +
    'Its date is argued: the years after 400, as here, or the middle of the sixth century. It is built with care. Older buildings are taken apart for their squared blocks, which are laid in courses to make two faces. The space between is filled with rubble in very hard mortar. ' +
    'The wall and one tower are known from excavation. No gate of it stands. The gate here, its brick arch and the column drums in the wall are borrowed from late walls in other cities, such as Athens. The height is assumed.',
  materials: ['reused poros and conglomerate blocks', 'rubble in hard lime mortar', 'reused column drums and marble', 'brick', 'oak'],
  modelledOn:
    'The Late Roman wall of Corinth, studied by Timothy Gregory (Hesperia 48, 1979). A coin sealed beneath it was struck between 383 and 392. Gregory dates the wall to the first twenty years of the fifth century, after the raid of Alaric in 396. More recent work by the American School (Kathleen Slane and Guy Sanders, 2005) gives it to the emperor Justinian, with a smaller circuit that left even the forum outside. It is about 3 metres thick, with blocks 30 to 45 centimetres high and up to 1.6 metres long. Marble slabs and a statue base were found in the fill. Towers of a triangular plan beside a gate are known at Serdica, now Sofia.',
  influences: [],
  revisions: [
    {
      year: 550,
      note: 'The wall is put in order again. Gregory thinks that it had gone out of use within the fifth century and that its blocks were being carried off. The corners beside the points of the towers are filled with rough stones, so that the towers become square. This was found at the one tower that has been dug, on the east side of the town. Its date is not known. It is set in the sixth century here as a guess, and must be later if the wall itself is of that time.',
    },
  ],
  lookFor: [
    { label: 'Pointed tower', note: 'The tower stands out as a triangle, like the bow of a ship. The one tower dug at Corinth was built like this at first.', at: [-TX, 4, TZ + 0.1] },
    { label: 'Old blocks', note: 'Blocks of every length and colour, but the courses run nearly level. Gaps were made up with mortar and tile.', at: [-15, 2.4, Z1 + 0.1] },
    { label: 'Brick arch', note: 'Two rings of flat bricks over an opening three metres wide.', at: [0, GATE.h + 0.5, Z1 + 0.1] },
    { label: 'Column drums', note: 'Pieces of old columns laid through the wall with their round ends showing.', at: [12.6, 1.5, Z1 + 0.15] },
  ],
  build(b) {
    const open = b.cutaway, square = b.since(550), cut = open ? 14 : HALF, mortar = tint(P.rubble, 0.07), walk = tint(P.rubble, -0.02);
    road(b, -11, 11, 3, tint(P.rendzinaSoil, -0.03), 0.05);

    // ---- the wall
    b.sym((s) => {
      const e = s < 0 ? HALF : cut, x0 = s < 0 ? -e : 4, x1 = s < 0 ? -4 : e, t0 = TX + TW;
      bx(b, x0, x1, 0, WALK, Z0, Z1, stone);
      face(b, s < 0 ? -e : t0, s < 0 ? -t0 : e, 0, TOP - 0.1, Z1, 3 + s, s < 0 ? undefined : [[11.2, 12, 1.1, 1.9], [12.2, 13, 1.1, 1.9], [13.2, 14, 1.1, 1.9]]);
      b.group({ rotY: Math.PI }, () => face(b, -x1, -x0, 0, WALK, -Z0, 5 + s));
      bx(b, x0, x1, WALK, WALK + 0.06, Z0 - 0.06, Z1 - 0.6, walk);
      bx(b, x0, x1, WALK, TOP, Z1 - 0.6, Z1, stone);
      merlons(b, s < 0 ? -e : t0, s < 0 ? -t0 : e, TOP, Z1, stone, { w: 1.2, gap: 0.8, h: 0.85, t: 0.6 });
      solid(b, s < 0 ? -HALF : 1.5, s < 0 ? -1.5 : HALF, Z0, Z1);
    });
    b.deck(HALF * 2, 2.3, WALK + 0.06, { at: [0, 0, 1.2] });
    // drums, their ends in the face
    for (const x of [11.6, 12.6, 13.6]) b.log(0.39, 0.5, x === 12.6 ? tint(P.marble, -0.04) : tint(P.porosStone, 0.05), { at: [x, 1.11, Z1 - 0.17], axis: 'z', segs: 12, ...Q });
    for (const x of [-18.3, -11.2]) b.box(1.5, 0.42, 0.1, P.marble, { at: [x, 3.1, Z1 + 0.005], ...Q });

    if (open) {
      // taken down in steps: the hard core stands highest, the faces lower
      const rnd = mulberry32(17), M = new Mesh(), T = new Mesh();
      for (let i = 0; i < 6; i++) {
        const x0 = 14 + i * 1.34, x1 = i === 5 ? HALF : x0 + 1.34, h = [5.4, 4.7, 3.7, 3.2, 2.4, 1.6][i], hf = Math.max(0.9, Math.round((h - 1.3) / 0.45) * 0.45);
        bx(b, x0, x1, 0, h, Z0 + 0.4, Z1 - 0.4, mortar);
        for (const f of [1, -1]) { bx(b, x0, x1, 0, hf, f > 0 ? Z1 - 0.4 : Z0, f > 0 ? Z1 : Z0 + 0.4, stone); b.group({ rotY: f > 0 ? 0 : Math.PI }, () => face(b, f > 0 ? x0 : -x1, f > 0 ? x1 : -x0, 0, hf, f > 0 ? Z1 : -Z0, 30 + i + f)); }
        for (let k = 0; k < 14; k++) { const x = x0 + rnd() * 1, y = hf + rnd() * Math.max(0.1, h - hf - 0.4), s = 0.16 + rnd() * 0.22; (k % 5 ? M : T).box(x, x + s * 1.4, y, y + (k % 5 ? s : 0.06), Z1 - 0.45, Z1 - 0.34); }
        for (let k = 0; k < 7; k++) { const x = x0 + rnd() * 0.9, z = Z0 + 0.6 + rnd() * 1.5, s = 0.2 + rnd() * 0.25; M.box(x, x + s * 1.3, h - 0.05, h + 0.1, z, z + s); }
      }
      M.add(b, tint(P.rubble, -0.08));
      T.add(b, P.brickOrange);
      // the statue base in the fill
      b.box(0.82, 0.8, 0.6, tint(P.marble, -0.02), { at: [18.7, 2.7, 1.5], rotY: 0.3, ...Q });
    }

    // ---- the gate
    pierced(b, -4, 4, 0, WALK, Z0, Z1, [GATE], stone);
    for (const f of [1, -1]) b.group({ rotY: f > 0 ? 0 : Math.PI }, () => {
      const z = f > 0 ? Z1 : -Z0, y = GATE.h - GATE.w / 2;
      face(b, -4, 4, 0, f > 0 ? TOP - 0.1 : WALK, z, 12 + f, clear(GATE, 0, 0.75));
      ring(b, GATE.w, y, z, 0.36, P.brickRed, 27, 0.05);
      ring(b, GATE.w + 0.8, y, z, 0.32, P.brickOrange, 31, 0.05);
      b.sym((s) => blocks(b, s > 0 ? 1.5 : -2.25, s > 0 ? 2.25 : -1.5, 0, y, z, stone, { course: 0.56, stone: 0.75, colors: REUSED, seed: 14 + s }));
    });
    bx(b, -4, 4, WALK, WALK + 0.06, Z0 - 0.06, Z1 - 0.6, walk);
    bx(b, -4, 4, WALK, TOP, Z1 - 0.6, Z1, stone);
    merlons(b, -TX + TW + 0.1, TX - TW - 0.1, TOP, Z1, stone, { w: 1.2, gap: 0.8, h: 0.85, t: 0.6 });
    b.sym((s) => { leaf(b, s * 1.46, 0.06, Z0 + 0.5, 1.42, 2.75, s > 0 ? -1 : 1, 1.52, P.oak); torch(b, [s * 2.35, 2.6, Z1 + 0.22], [s * 1.7, 0.06, Z1 + 1]); });

    // ---- the towers: a triangle bonded into the wall, of heavier blocks
    b.sym((s) => {
      const cx = s * TX, L: Pt = [cx - TW, Z1 - 0.02], A: Pt = [cx, TZ], N: Pt = [cx + TW, Z1 - 0.02], M = new Mesh();
      M.prism([L, A, N], 0, ROOF - 0.9).prism([[cx + TW, Z1], [cx + TW, Z1 - 0.7], [cx - TW, Z1 - 0.7], [cx - TW, Z1]], WALK, ROOF - 0.9);
      M.add(b, stone);
      bx(b, cx - TW + 0.02, cx + TW - 0.02, WALK, ROOF - 0.92, Z1 - 1.3, Z1, stone);
      const sides: [Pt, Pt][] = [[L, A], [A, N]];
      sides.forEach(([p, q], i) => along(b, p, q, (len) => {
        const X = len / 2;
        if (!square) face(b, -X, X, 0, ROOF - 0.9, 0, 60 + i + s, undefined, true);
        else face(b, -X, X, 6.9, ROOF - 0.9, 0, 60 + i + s, undefined, true);
        const a = i ? -X : -X + 0.4, e = i ? X - 0.4 : X;
        bx(b, a, e, ROOF - 0.9, ROOF, -0.45, 0, stone);
        merlons(b, a, e, ROOF, 0, stone, { w: 1, gap: 0.7, h: 0.8, t: 0.45 });
        if (!square) bx(b, -0.1, 0.1, 5, 6.2, 0, 0.05, 0x3a332c);
      }));
      solid(b, cx - TW, cx + TW, Z1, square ? TZ - 0.15 : Z1 + 1.8);
      if (!square) solid(b, cx - TW / 2, cx + TW / 2, Z1 + 1.8, TZ);
      if (square) {
        // rough stones fill the two corners, so that only the edge of the old point still shows
        const fz = TZ - 0.12, w = TW * 2 + 0.1, d = fz - Z1;
        b.ashlar(w, 6.9, d, mix(P.fieldStone, P.rubble, 0.5), { at: [cx, 0, Z1 + d / 2], manner: 'rubble', only: ['+z', '+x', '-x'], stones: 170, seed: 5 + s, ...Q });
        bx(b, cx - TW - 0.1, cx + TW + 0.1, 6.9, 7.02, Z1, fz + 0.05, mortar);
      }
    });

    // ---- behind: a stair, and blocks waiting to be used
    wallStair(b, -18.4, -11.2, WALK, Z0 - 1.4, Z0, tint(stone, -0.03));
    solid(b, -18.4, -11.2, Z0 - 1.4, Z0);
    b.lasting(() => {
      for (const [x, z, r] of [[7, -4, 0.2], [8.6, -3.4, 0.9], [7.6, -5.4, -0.3]]) b.box(1.3, 0.45, 0.6, stone, { at: [x, 0, z], rotY: r, ...Q });
      b.box(1.1, 0.42, 0.55, tint(P.porosStone, 0.04), { at: [7.1, 0.45, -4.1], rotY: 0.35, ...Q });
      b.cyl(0.48, 0.8, tint(P.marble, -0.04), { at: [10.6, 0, -4.4], segs: 12, ...Q });
      b.log(0.48, 0.9, tint(P.porosStone, 0.05), { at: [11.4, 0, -5.8], axis: 'x', segs: 12, ...Q });
    });
    b.collider(4.6, 3, { at: [8.6, 0, -4.4] });
  },
};
