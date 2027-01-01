import { P, camel, datePalm, donkey, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Bag, J, WATER, arc, boxes, fence, hash, jar, patch, pool, rect, trough, type Bx, type V2 } from './shared';

/*
 * Dug: x -11 to 11, z -10 to 10, 3 m deep; the reservoir itself is x -9 to 9, z -8 to 8 with its floor at -2.6.
 * Five arcades of three piers stand at x = -6, -3, 0, 3, 6; between them run six vaults, along z. In the cutaway
 * the three vaults on the right (x > 0) have no roof.
 */
const X = 9, Z = 8, DEEP = -2.6, TOP = 0.95;
const LINES = [-6, -3, 0, 3, 6], PIERS = [-4, 0, 4];
const PW = 1.0, SPRING = -1.12, A = 1.5, RISE = 1.6; // piers, and the arches between them
const HOLES_X = [-7.5, -4.5, -1.5, 1.5, 4.5, 7.5], HOLES_Z = [6, 2, -2, -6], HW = 0.32;
/** The well of the stair, in the front right corner of the roof. */
const STAIR = { x0: 7.3, x1: X, z0: 2.6, z1: 7.4 };

export const archedCistern: BuildingDef = {
  id: 'arched-cistern',
  name: 'Pool of the arches',
  style: 'Abbasid reservoir',
  date: 'AD 789, by its inscription',
  summary:
    'An underground reservoir for the caliphs’ new town, which had been laid out on dry sand about 715. Five rows of pointed arches on cross-shaped piers divide it into six vaulted aisles; twenty-four square holes in the roof let twenty-four people draw at once. ' +
    'An aqueduct from springs near Gezer, some ten kilometres away, fed the town. ' +
    'An inscription in the plaster gives the year 172 of the Muslim calendar, that is 789, in the reign of Harun al-Rashid, though a study of 2019 argues that it was built about a century later. ' +
    'Round arches need a height of half their width; pointed ones can be made higher or lower to fit. Here everything rests on them, in one of the oldest dated buildings of which that is true.',
  materials: ['dressed limestone piers and arches', 'rubble vaults', 'grey waterproof plaster'],
  modelledOn:
    'The Pool of the Arches (Bir al-Anaziyya) at Ramla, which still stands and holds water. It measures about 24 by 22 m and is some 9 m deep; the model is about three quarters as long and wide, and only 3.5 m from floor to roof. The platform stands higher out of the ground than the real one, and the stair is simplified.',
  influences: ['pointed-arch-789'],
  revisions: [
    { year: 1033, note: 'The aqueduct failed, and the reservoir dried out. The earthquakes of 1033 and 1068 are usually blamed. The date of the fallen vault shown here is a guess: of the six real vaults five are said to be original.' },
    { year: 1960, note: 'About 1960 the reservoir was cleaned out and opened to visitors, who row round the piers in small boats. The water is let in for them.' },
  ],
  lookFor: [
    { label: 'Pointed arches', note: 'Each is drawn from two centres instead of one. Four arches on three piers make a row.', at: [3.45, -0.1, 2] },
    { label: 'Bucket holes', note: 'One to each bay of the vault, about half a metre wide. People stood on the roof and let down a bucket on a rope.', at: [-1.5, 1.25, 2] },
    { label: 'Waterproof plaster', note: 'The walls have a coat of lime mixed with crushed pottery or ash, which sets hard under water. Without it the reservoir would leak into the sand.', at: [6.6, -0.5, -7.9] },
    { label: 'Stair', note: 'A stair in a corner leads down to the water, for cleaning out the mud when the level was low.', at: [8.2, 0.5, 6.2] },
    { label: 'Inlet', note: 'The covered channel from the aqueduct. Water stood in a small basin first, to drop its silt.', at: [-4.5, 1.1, -10.6] },
  ],
  build(b) {
    const stone = P.mizziLimestone, dressed = tint(P.melekeLimestone, -0.03), pl = P.cisternPlaster, crust = tint(P.limePlasterLevant, -0.05);
    const dry = b.since(1033) && !b.since(1960), park = b.since(1960);
    const cut = b.cutaway ? 0 : X; // the roof stands from -X to here

    b.dig([[-11, -10], [11, -10], [11, 10], [-11, 10]], 3, { slope: 1.6, color: tint(P.hamraSoil, -0.1) });
    // ---- the ground round it, over the strip behind the walls
    {
      const G = new Bag();
      G.sheet(rect(-12.6, 12.6, -11.6, 11.6), 0.08, [rect(-X - 0.1, X + 0.1, -Z - 0.1, Z + 0.1)]);
      G.walls(rect(-12.6, 12.6, -11.6, 11.6), -0.1, 0.08);
      G.put(b, tint(P.rendzinaSoil, 0.02), J);
      patch(b, -4, 6, 11.6, 14.8, 0.06, tint(P.rendzinaSoil, 0.0));
    }

    // ---- the walls of the reservoir, below and above the ground
    {
      const W = new Bag();
      W.walls(rect(-X, X, -Z, Z), DEEP, TOP - 0.03);
      W.sheet(rect(-X, X, -Z, Z), DEEP);
      W.put(b, pl, J);
      const line = new Bag(); // the stain of old water levels
      for (const y of [-0.98, -0.62]) line.walls(rect(-X + 0.02, X - 0.02, -Z + 0.02, Z - 0.02), y, y + 0.05);
      line.put(b, tint(pl, -0.1), J);
      const O = 0.75, R: Bx[] = [];
      for (const s of [1, -1]) R.push([0, -0.1, s * (Z + O / 2), 2 * (X + O), TOP + 0.1, O], [s * (X + O / 2), -0.1, 0, O, TOP + 0.1, 2 * Z]);
      boxes(b, R, crust);
      for (const s of [1, -1]) b.ashlar(2 * (X + O), 0.62, 0, stone, { at: [0, 0.05, s * (Z + O + 0.005)], facing: s > 0 ? '+z' : '-z', manner: 'block', course: 0.31, stone: 0.8, ...J });
      for (const s of [1, -1]) b.ashlar(2 * (Z + O), 0.62, 0, stone, { at: [s * (X + O + 0.005), 0.05, 0], facing: s > 0 ? '+x' : '-x', manner: 'block', course: 0.31, stone: 0.8, ...J });
    }
    b.deck(X * 2, Z * 2, DEEP);

    // ---- piers and arches. Under a closed roof only those by the stair could ever be seen
    const seen = b.cutaway ? LINES : [6];
    for (const x of seen) arcade(b, x, dressed, stone, b.cutaway && x > 0.1);
    if (b.cutaway) ceilings(b, pl, stone);

    // ---- the roof with its holes and kerbs
    {
      const T = new Bag(), K = new Bag(), hs: V2[][] = [];
      const fallen = (x: number, z: number) => dry && x === -4.5 && z < 0;
      for (const x of HOLES_X) for (const z of HOLES_Z) {
        if (x > cut || (x > 7 && z > 0) || fallen(x, z)) continue;
        hs.push(rect(x - HW, x + HW, z - HW, z + HW));
        kerb(K, x, z);
      }
      if (dry) hs.push(brokenLine());
      if (!b.cutaway) hs.push(rect(STAIR.x0, STAIR.x1 - 0.01, STAIR.z0, STAIR.z1));
      T.sheet(rect(-X, cut, -Z, Z), TOP, hs);
      T.put(b, crust, J);
      K.put(b, tint(stone, 0.04), J);
      if (!b.cutaway) {
        // darkness under the holes, above the water
        const D = new Bag();
        for (const h of hs) if (h.length === 4 && h[0][0] !== STAIR.x0) { D.walls(h, 0.35, TOP); }
        D.put(b, tint(pl, -0.25), J);
      }
    }

    // ---- the stair in the corner, down the right-hand wall
    {
      const S = new Bag(), L = new Bag(), n = 14, r = (TOP - DEEP) / (n + 1), td = 0.32;
      for (let i = 0; i < n; i++) {
        const y = TOP - (i + 1) * r, z = STAIR.z1 - i * td;
        if (y < WATER - r) break;
        (i % 2 ? S : L).box([X - 0.75, DEEP, z - td / 2, 1.5, y - DEEP, td]);
        b.deck(1.5, td + 0.02, y, { at: [X - 0.75, 0, z - td / 2] });
      }
      S.put(b, tint(dressed, -0.05), J);
      L.put(b, tint(dressed, 0.02), J);
      const zl = (STAIR.z0 + STAIR.z1) / 2, dl = STAIR.z1 - STAIR.z0;
      if (!b.cutaway) boxes(b, [[STAIR.x0 - 0.14, TOP, zl, 0.28, 0.45, dl], [(STAIR.x0 + X) / 2, TOP, STAIR.z0 - 0.14, X - STAIR.x0 + 0.28, 0.45, 0.28]], tint(stone, 0.02));
    }

    // ---- water, or the dry floor and the fallen vault
    if (!dry) pool(b, rect(-X, X, -Z, Z), WATER, mix(P.water, P.cisternPlaster, 0.12));
    else {
      patchAt(b, DEEP + 0.14, mix(P.earth, P.cisternPlaster, 0.45));
      for (let i = 0; i < 16; i++) b.blob(0.3 + 0.4 * hash(i, 6), tint(P.fieldStone, (hash(i) - 0.5) * 0.1), { at: [-4.5 + (hash(i, 1) - 0.5) * 2.4, DEEP + 0.3 + hash(i, 9) * 0.6, -4 + (hash(i, 2) - 0.5) * 4.4], detail: 0 });
      b.tree(1.2, { kind: 'bush', at: [-5.2, TOP - 0.05, 4.6], color: P.bathaScrub });
      b.tree(0.9, { kind: 'bush', at: [-8.4, TOP - 0.05, -1], color: P.bathaScrub });
    }

    // ---- the inlet at the back: the end of the aqueduct and its settling basin
    boxes(b, [[-4.5, 0, -13.2, 1.5, 1.05, 3], [-4.5, 0, -10.2, 2.6, 1.05, 2.9]], tint(stone, -0.01));
    boxes(b, [[-4.5, 1.05, -10.2, 2.6, 0.03, 2.9]], pl);
    b.sym((s) => boxes(b, [[-4.5 + s * 0.55, 1.05, -13.2, 0.4, 0.35, 3], [-4.5 + s * 1.12, 1.05, -10.2, 0.36, 0.35, 2.9]], stone));
    if (!dry && !park) {
      pool(b, rect(-5.4, -3.6, -11.6, -8.8), 1.22);
      pool(b, rect(-4.85, -4.15, -14.7, -11.6), 1.21);
      boxes(b, [[-4.5, 1.4, -13.9, 1.5, 0.12, 1.4]], tint(P.fieldStone, 0.05));
    }

    // ---- a stair up to the platform, a trough, those who draw and carry
    b.stairs(3.2, TOP, 1.4, 5, tint(stone, 0.03), { at: [-3, 0, Z + 0.75 + 0.7] });
    b.deck(3.2, 1.5, TOP / 2, { at: [-3, 0, Z + 1.45] });
    trough(b, 3, [3.2, 0, Z + 2.5], stone, 'x', 0.55, 0.9, !dry && !park);
    datePalm(b, 8, [-12.4, 0, 9.4], { seed: 2 });
    datePalm(b, 6.6, [-13.2, 0, 7.2], { seed: 5 });
    datePalm(b, 7.4, [12.9, 0, -10.8], { seed: 7 });
    if (!dry && !park) {
      const clay = tint(P.terracotta, 0.03);
      for (const [x, z] of [[-6.6, 6.3], [-6.4, 5.6], [-3.6, 2.7], [-0.9, -1.4], [-6.8, -1.6], [-2.4, 6.8]] as const) jar(b, 0.25, [x, TOP, z], clay);
      for (const [x, z] of [[-4.5, 6], [-1.5, -2], [-7.5, 2]] as const) { // buckets on their ropes
        b.cyl(0.2, 0.32, P.cedarBeam, { at: [x + 0.62, TOP, z + 0.2], rTop: 0.24, segs: 7, ...J });
        b.beam([x + 0.6, TOP + 0.3, z + 0.2], [x + 0.1, TOP + 0.25, z], 0.04, 0.04, P.rushMat, J);
        b.beam([x + 0.1, TOP + 0.25, z], [x + 0.1, WATER, z], 0.04, 0.04, P.rushMat, J);
      }
      camel(b, [6.2, 0, 11.9], -1.9, { load: clay });
      donkey(b, [1.4, 0, 12], 2.7, { panniers: clay });
      donkey(b, [-7, 0, 12.2], 1.9, { panniers: true });
    }
    if (park) {
      for (const [x, z, r, c] of [[1.5, -4.6, 0.05, P.doorRed], [4.5, 1.4, 0.2, P.cladBlue], [7.7, -3.6, -0.15, P.doorGreen]] as const) boat(b, x, z, r, c);
      const e = 0.4;
      fence(b, [[-X - e, Z + e], [-4.7, Z + e]], 1.05, P.iron, { y: TOP, step: 1.8 });
      fence(b, [[-1.3, Z + e], [cut === X ? X + e : -0.2, Z + e]], 1.05, P.iron, { y: TOP, step: 1.8 });
      fence(b, [[-X - e, Z + e], [-X - e, -Z - e], [cut === X ? X + e : -0.2, -Z - e]], 1.05, P.iron, { y: TOP, step: 1.8 });
      for (const [x, z] of [[-10.8, 11], [10.8, 11]] as const) { b.cyl(0.05, 3, P.iron, { at: [x, 0, z], segs: 6 }); b.sphere(0.2, P.windowLit, { at: [x, 3.1, z], segs: 7, ...J }); b.light([x, 0, z], 5); }
      for (const x of [3, 6]) for (const z of [-4, 4]) if (b.cutaway) { b.box(0.12, 0.2, 0.12, P.windowLit, { at: [x + 0.55, -0.7, z], ...J }); b.light([x + 1.2, WATER, z], 2.6); }
      // the ticket hut
      b.box(2.6, 2.5, 2.2, P.whiteCityPlaster, { at: [10.6, 0, 13] });
      b.box(3.1, 0.14, 2.8, P.concrete, { at: [10.6, 2.5, 13.1] });
      b.window(1.3, 1, { at: [10.6, 1, 14.1], frame: P.shutterBlueLevant });
      b.panel(0.85, 2, P.doorGreenLevant, { at: [9.3, 0, 13], facing: '-x' });
      b.collider(2.6, 2.2, { at: [10.6, 0, 13] });
    } else b.light([-3, TOP, 5], 2.2, 0xffa850);

    b.deck(X * 2 + 1.5 - (X - cut), Z * 2 + 1.5, TOP, { at: [(cut - X) / 2, 0, 0] });
    b.collider(2.6, 6, { at: [-4.5, 0, -11.8] });
    b.collider(3, 0.9, { at: [3.2, 0, Z + 2.5] });
  },
};

/** One row: three piers and the two half-piers at the ends, four pointed arches, and the wall over them. */
function arcade(b: Builder, x: number, dressed: number, stone: number, bare: boolean): void {
  const B = new Bag(), P2 = new Bag(), S = new Bag(), t = 0.7, y1 = bare ? 0.78 : 0.86;
  for (const z of PIERS) {
    B.box([x, DEEP, z, t, SPRING - DEEP, PW]);
    B.box([x, DEEP, z, PW + 0.34, SPRING - DEEP + 0.5, 0.52]); // the arms of the cross
    S.box([x, SPRING - 0.13, z, t + 0.14, 0.13, PW + 0.14]);
  }
  for (const s of [1, -1]) B.box([x, DEEP, s * (Z - 0.25), t, SPRING - DEEP, 0.5]);
  const n = 6, C = arc(A, RISE, n);
  for (const zc of [-6, -2, 2, 6]) {
    const L: [number, number][] = C.map(([u, v]) => [zc + u, SPRING + v]);
    for (let i = 0; i + 1 < L.length; i++) {
      const [z0, a] = L[i], [z1, c] = L[i + 1];
      // the ring of voussoirs, a little proud, and the wall above it
      const k = 1.2, r = (j: number): [number, number] => [zc + C[j][0] * k, Math.min(y1, SPRING + C[j][1] * k)];
      const [p0, q0] = r(i), [p1, q1] = r(i + 1);
      S.quad([x - t / 2, a, z0], [x + t / 2, a, z0], [x + t / 2, c, z1], [x - t / 2, c, z1]);
      for (const s of [1, -1]) {
        const X1 = x + s * (t / 2 + 0.03), X0 = x + (s * t) / 2;
        (i % 2 ? S : P2).quad([X1, a, z0], [X1, c, z1], [X1, q1, p1], [X1, q0, p0]);
        B.quad([X0, a, z0], [X0, c, z1], [X0, y1, z1], [X0, y1, z0]);
      }
    }
  }
  for (const s of [1, -1]) {
    const X0 = x + (s * t) / 2;
    for (const z of PIERS) B.quad([X0, SPRING, z - PW / 2], [X0, SPRING, z + PW / 2], [X0, y1, z + PW / 2], [X0, y1, z - PW / 2]);
    for (const e of [1, -1]) B.quad([X0, SPRING, e * (Z - 0.5)], [X0, SPRING, e * Z], [X0, y1, e * Z], [X0, y1, e * (Z - 0.5)]);
  }
  B.quad([x - t / 2, y1, -Z], [x + t / 2, y1, -Z], [x + t / 2, y1, Z], [x - t / 2, y1, Z]);
  B.put(b, tint(stone, 0.01), J);
  S.put(b, tint(dressed, 0.02), J);
  P2.put(b, tint(dressed, -0.045), J);
}

/** The undersides of the vaults that still have their roof, and the thickness of the roof where it is cut. */
function ceilings(b: Builder, pl: number, stone: number): void {
  const I = new Bag(), C = new Bag();
  for (const x of [-7.5, -4.5, -1.5]) {
    const a = x < -7 ? 1.32 : 1.15, L = arc(a, a, 4).map(([u, v]): V2 => [x + u, 0.36 + v * 0.36]);
    for (let i = 0; i + 1 < L.length; i++) I.quad([L[i][0], L[i][1], Z], [L[i + 1][0], L[i + 1][1], Z], [L[i + 1][0], L[i + 1][1], -Z], [L[i][0], L[i][1], -Z]);
  }
  I.put(b, tint(pl, -0.04), J);
  C.box([0.2, TOP - 0.22, 0, 0.34, 0.215, 2 * Z - 0.02]);
  C.put(b, tint(stone, -0.03), J);
}

function kerb(K: Bag, x: number, z: number): void {
  const o = HW + 0.2, y = TOP + 0.24;
  const f = (r: number, h: number, i: number): [number, number, number] => { const [u, v] = [[-1, 1], [1, 1], [1, -1], [-1, -1]][i % 4]; return [x + u * r, h, z + v * r]; };
  for (let i = 0; i < 4; i++) {
    K.quad(f(o, TOP - 0.01, i), f(o, TOP - 0.01, i + 1), f(o, y, i + 1), f(o, y, i));
    K.quad(f(o, y, i), f(o, y, i + 1), f(HW, y, i + 1), f(HW, y, i));
    K.quad(f(HW, y, i), f(HW, y, i + 1), f(HW, TOP - 0.3, i + 1), f(HW, TOP - 0.3, i));
  }
}

/** The ragged edge of the vault that fell in, between the arcades at x = -6 and -3. */
const brokenLine = (): V2[] => [[-5.5, -1.3], [-4.4, -0.7], [-3.5, -1.5], [-3.4, -3.4], [-3.6, -5.2], [-4.2, -6.9], [-5.2, -7.1], [-5.6, -5], [-5.4, -3.2]];

function patchAt(b: Builder, y: number, color: number): void {
  const T = new Bag();
  T.sheet(rect(-X, X, -Z, Z), y);
  T.put(b, color, J);
}

function boat(b: Builder, x: number, z: number, r: number, color: number): void {
  return b.loose(() => {
    b.group({ at: [x, WATER - 0.08, z], rotY: r }, () => {
      const H = new Bag(), I = new Bag(), L: V2[] = [[0, 1.5], [0.48, 0.8], [0.52, -0.6], [0.4, -1.3], [-0.4, -1.3], [-0.52, -0.6], [-0.48, 0.8]];
      L.forEach(([u, v], i) => { const [p, q] = L[(i + 1) % L.length]; H.quad([u * 0.8, 0, v * 0.9], [p * 0.8, 0, q * 0.9], [p, 0.42, q], [u, 0.42, v]); });
      I.sheet(L.map(([u, v]): V2 => [u * 0.9, v * 0.94]), 0.16);
      H.put(b, color, J);
      I.put(b, P.larch, J);
      boxes(b, [[0, 0.16, 0.1, 0.92, 0.2, 0.26], [0, 0.16, -0.9, 0.84, 0.2, 0.26]], P.pine);
      b.sym((s) => b.beam([s * 0.3, 0.45, 0], [s * 1.05, 0.12, 0.35], 0.05, 0.05, P.pine, J));
    });
  });
}
