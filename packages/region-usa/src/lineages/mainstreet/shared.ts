import { P, mix, tint, type Builder, type Facing, type Vec3 } from '@ah/kit';
import * as THREE from 'three';

// Local helpers for the Main Street lineage.

const FACE: Record<string, number> = { '+z': 0, '+x': Math.PI / 2, '-z': Math.PI, '-x': -Math.PI / 2 };
/** Facing as an angle. */
export const faceAngle = (f: Facing): number => (typeof f === 'number' ? f : FACE[f]);

/**
 * A solid standing on a polygon drawn in plan: `pts` are [x, z] pairs, the solid rises from y0 to
 * y0 + h. `holes` are further outlines cut through it (a light court).
 */
export function planSolid(b: Builder, pts: [number, number][], h: number, color: number, y0 = 0, mat?: 'glass', holes?: [number, number][][]): void {
  const flip = (p: [number, number][]) => p.map(([x, z]) => [x, -z] as [number, number]);
  b.extrude(flip(pts), h, color, { at: [0, y0 + h / 2, 0], rot: [-Math.PI / 2, 0, 0], mat, holes: holes?.map(flip) });
}

/**
 * A thin slab whose top face is the quad a, b, c, d (in order round the edge), `t` thick, hanging
 * below it. Roof planes, hips, canopies. Give the same point twice for a triangle.
 */
export function slab(b: Builder, q: [Vec3, Vec3, Vec3, Vec3], t: number, color: number, mat?: 'glass'): void {
  const dn = (p: Vec3): Vec3 => [p[0], p[1] - t, p[2]];
  const [A, B, C, D] = q;
  const pos: number[] = [];
  const quad = (p: Vec3, q2: Vec3, r: Vec3, s: Vec3) => pos.push(...p, ...q2, ...r, ...p, ...r, ...s);
  quad(A, B, C, D);
  quad(dn(A), dn(D), dn(C), dn(B));
  const ring = [A, B, C, D];
  for (let i = 0; i < 4; i++) {
    const p = ring[i];
    const r = ring[(i + 1) % 4];
    quad(p, dn(p), dn(r), r);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.computeVertexNormals();
  b.add(g, color, { mat, jitter: mat ? false : undefined });
}

/** A wooden barrel on its end, or lying on its side along local X. */
export function barrel(b: Builder, at: Vec3, s = 1, lying = false, color: number = P.oak): void {
  return b.loose(() => {
    const prof: [number, number][] = [
      [0.01, 0],
      [0.24 * s, 0],
      [0.29 * s, 0.38 * s],
      [0.24 * s, 0.76 * s],
      [0.01, 0.76 * s],
    ];
    if (lying) b.lathe(prof, color, { at: [at[0] - 0.38 * s, at[1] + 0.29 * s, at[2]], segs: 7, rot: [0, 0, -Math.PI / 2] });
    else {
      b.lathe(prof, color, { at, segs: 7 });
      b.cyl(0.275 * s, 0.05, P.oakDark, { at: [at[0], at[1] + 0.6 * s, at[2]], segs: 7 });
    }
  });
}

/** A plain hitching post with a ring, or a pair joined by a rail when `rail` is given. */
export function hitchingPost(b: Builder, at: Vec3, rail = 0, rotY = 0, color: number = P.oakSilver): void {
  b.group({ at, rotY }, () => {
    if (rail > 0) {
      for (const s of [-1, 1]) b.box(0.14, 1.1, 0.14, color, { at: [(s * rail) / 2, 0, 0] });
      b.box(rail + 0.2, 0.1, 0.12, color, { at: [0, 1.0, 0] });
    } else {
      b.cyl(0.08, 1.1, color, { segs: 6 });
      b.sphere(0.1, color, { at: [0, 1.12, 0], segs: 5 });
    }
  });
}

/**
 * A horse, about 1.5 m at the shoulder, head toward local +X. `pack` hangs a pack saddle and two
 * bales; `harness` gives it collar and traces for a cart.
 */
export function horse(b: Builder, at: Vec3, rotY: number, color: number = P.oak, pack?: number, harness = false): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const leg = tint(color, -0.08);
      for (const x of [-0.6, 0.55]) for (const z of [-0.18, 0.18]) b.box(0.13, 0.95, 0.13, leg, { at: [x, 0, z] });
      b.box(1.55, 0.62, 0.55, color, { at: [0, 0.92, 0] });
      b.beam([0.62, 1.35, 0], [1.0, 1.9, 0], 0.3, 0.38, color);
      b.box(0.6, 0.26, 0.24, color, { at: [1.18, 1.72, 0] });
      b.box(0.1, 0.18, 0.06, leg, { at: [0.98, 2.0, 0.07] });
      b.box(0.1, 0.18, 0.06, leg, { at: [0.98, 2.0, -0.07] });
      b.beam([0.55, 1.6, 0], [0.9, 2.0, 0], 0.08, 0.14, P.timberBlack); // mane
      b.beam([-0.78, 1.4, 0], [-0.95, 0.75, 0], 0.1, 0.12, P.timberBlack); // tail
      if (pack !== undefined) {
        b.box(0.7, 0.18, 0.62, P.oakDark, { at: [0, 1.54, 0] });
        for (const s of [-1, 1]) b.box(0.75, 0.5, 0.36, pack, { at: [0, 1.05, s * 0.48] });
        b.box(0.6, 0.3, 0.5, tint(pack, 0.06), { at: [0, 1.72, 0] });
      }
      if (harness) {
        b.box(0.16, 0.7, 0.66, P.oakDark, { at: [0.62, 1.12, 0] });
        for (const s of [-1, 1]) b.box(1.3, 0.06, 0.04, P.timberBlack, { at: [0, 1.15, s * 0.3] });
      }
    });
  });
}

/** A farm wagon with a box bed and baskets of produce, tongue toward local +X. */
export function wagon(b: Builder, at: Vec3, rotY: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(3.2, 0.5, 1.2, P.doorBlue, { at: [0, 0.8, 0] });
      b.box(3.0, 0.05, 1.0, P.pine, { at: [0, 0.95, 0] });
      for (const [x, r] of [[-1.1, 0.55], [1.1, 0.45]] as [number, number][]) for (const s of [-1, 1]) b.log(r, 0.08, P.barnRed, { at: [x, 0, s * 0.68], axis: 'z', segs: 10 });
      for (const x of [-0.9, -0.2, 0.5, 1.1]) {
        b.cyl(0.24, 0.3, P.wattle, { at: [x, 0.98, 0.15], rTop: 0.28, segs: 7 });
        b.blob(0.2, b.pick([P.crop, P.leaf, P.doorRed, P.leafAutumn]), { at: [x, 1.3, 0.15], stretch: [1, 0.5, 1], detail: 0 });
      }
      b.beam([1.6, 0.6, 0], [3.3, 0.35, 0], 0.08, 0.08, P.oak);
    });
  });
}

/** A sidewalk slab with a kerb along its +Z edge. */
export function sidewalk(b: Builder, w: number, d: number, at: Vec3, color: number, kerb: number = P.granite, h = 0.15): void {
  b.box(w, h, d, color, { at, jitter: false });
  b.box(w, h + 0.02, 0.22, kerb, { at: [at[0], at[1], at[2] + d / 2 - 0.11], jitter: false });
}

/** A run of brick paving pattern on a sidewalk: thin darker strips, laid across. */
export function brickPaving(b: Builder, w: number, d: number, at: Vec3, color: number): void {
  b.box(w, 0.012, d, color, { at, jitter: false });
  for (let x = -w / 2 + 0.6; x < w / 2; x += 1.2) b.box(0.05, 0.016, d, tint(color, -0.08), { at: [at[0] + x, at[1], at[2]], jitter: false });
}

/**
 * Lettering: a row of small raised blocks standing for the letters of a sign. `n` letters of
 * height h centred on `at`, on a wall facing `facing`. `gaps` lists letter positions left blank.
 */
export function letters(b: Builder, n: number, h: number, color: number, at: Vec3, facing: Facing = '+z', gaps: number[] = []): void {
  const w = h * 0.48;
  const pitch = h * 0.75;
  b.group({ at, rotY: faceAngle(facing) }, () => {
    for (let i = 0; i < n; i++) {
      if (gaps.includes(i)) continue;
      b.box(w, h, 0.06, color, { at: [(i - (n - 1) / 2) * pitch, 0, 0.04], jitter: false });
    }
  });
}

/** A canvas shop awning on an iron frame, w wide, sloping down and out toward local +Z from a wall at `at`. */
export function awning(b: Builder, w: number, at: Vec3, cloth: number, stripe?: number, depth = 1.5, drop = 0.75, rotY = 0): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const len = Math.hypot(depth, drop);
      const ang = Math.atan2(drop, depth);
      const n = stripe !== undefined ? Math.max(3, Math.round(w / 0.45)) : 1;
      for (let i = 0; i < n; i++) {
        const sw = w / n;
        b.box(sw, 0.03, len, i % 2 && stripe !== undefined ? stripe : cloth, {
          at: [-w / 2 + (i + 0.5) * sw, -drop / 2, depth / 2],
          rot: [ang, 0, 0],
          jitter: false,
        });
      }
      b.box(w, 0.28, 0.03, stripe ?? tint(cloth, -0.08), { at: [0, -drop - 0.26, depth] });
      for (const s of [-1, 1]) b.beam([(s * w) / 2, -drop, depth], [(s * w) / 2, 0, 0], 0.03, 0.03, P.castIron);
    });
  });
}

/** A tail-finned American sedan of the later 1950s, nose toward local +Z. */
export function finCar(b: Builder, color: number, at: Vec3, rotY: number, roof?: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      const L = 5.2;
      const W = 1.95;
      b.box(W, 0.6, L, color, { at: [0, 0.28, 0] });
      b.box(W - 0.15, 0.48, 2.3, roof ?? tint(color, 0.06), { at: [0, 0.88, -0.25] });
      b.box(W - 0.05, 0.08, 2.5, roof ?? tint(color, 0.06), { at: [0, 1.34, -0.25] });
      for (const s of [-1, 1]) {
        b.panel(2.0, 0.34, P.windowDark, { at: [s * (W / 2 - 0.07), 0.94, -0.25], facing: s > 0 ? '+x' : '-x' });
        b.extrude([[0, 0], [1.4, 0], [0, 0.32]], 0.08, color, { at: [s * (W / 2 - 0.06), 0.88, -L / 2 + 0.05], rotY: -Math.PI / 2 }); // fin
        b.box(0.2, 0.1, 0.06, P.neonRed, { at: [s * (W / 2 - 0.15), 0.8, -L / 2 - 0.01] });
      }
      b.panel(W - 0.35, 0.36, P.windowDark, { at: [0, 0.93, 0.9], facing: '+z' });
      b.panel(W - 0.35, 0.36, P.windowDark, { at: [0, 0.93, -1.4], facing: '-z' });
      b.box(W + 0.06, 0.14, 0.16, P.stainless, { at: [0, 0.3, L / 2] });
      b.box(W + 0.06, 0.14, 0.16, P.stainless, { at: [0, 0.3, -L / 2] });
      for (const z of [-L * 0.31, L * 0.3]) for (const s of [-1, 1]) b.log(0.34, 0.22, 0x1d1d1f, { at: [s * (W / 2 - 0.12), 0, z], segs: 8 });
    });
  });
}

/** A shopping cart, nose toward local +Z. */
export function cart(b: Builder, at: Vec3, rotY: number): void {
  return b.loose(() => {
    b.group({ at, rotY }, () => {
      b.box(0.52, 0.45, 0.85, P.stainless, { at: [0, 0.45, 0] });
      b.box(0.46, 0.4, 0.8, P.windowDark, { at: [0, 0.52, 0] });
      for (const s of [-1, 1]) {
        b.beam([s * 0.25, 0.1, -0.4], [s * 0.25, 1.0, -0.5], 0.03, 0.03, P.stainless);
        b.beam([s * 0.25, 0.1, 0.4], [s * 0.25, 0.45, 0.42], 0.03, 0.03, P.stainless);
      }
      b.box(0.54, 0.04, 0.04, P.cladRed, { at: [0, 1.0, -0.5] });
    });
  });
}

/** Painted white parking stripes: `n` stalls of width `pitch` along X, `len` deep, centred on `at`. */
export function stalls(b: Builder, n: number, pitch: number, len: number, at: Vec3): void {
  for (let i = 0; i <= n; i++) b.box(0.12, 0.012, len, P.white, { at: [at[0] + (i - n / 2) * pitch, at[1], at[2]], jitter: false });
}

/** A street tree in an iron grate, for the sidewalk. */
export function streetTree(b: Builder, at: Vec3, h = 6): void {
  b.box(1.2, 0.02, 1.2, P.castIron, { at, jitter: false });
  b.tree(h, { at, kind: 'round' });
}

// ---------------------------------------------------------------- the commercial block of 1868

/*
 * Shared by `cast-iron-block` (as built) and `main-street-today` (the same block restored), so the
 * masonry, the iron front and the cornice are the same pieces in both and only what was altered
 * changes in the town. Front faces +Z on the sidewalk; the side walls are party walls.
 */
export const CB = {
  W: 22, // width of the front (X)
  Z0: -9.5, // back wall
  Z1: 8.5, // street front
  G: 4.6, // top of the shopfront (the iron lintel)
  F2: 8.4, // second floor / third floor line
  F3: 13.0, // top of the third floor: the cornice starts
  BAY: 2.75,
};

/** The x of the n-th of the eight window bays. */
const bayX = (i: number) => (i - 3.5) * CB.BAY;

/**
 * The three-storey commercial block: a cast-iron shopfront for two stores and a stair door to the
 * lodge hall, brick above with iron window hoods, a bracketed pressed-metal cornice with the
 * owner's name and the date. `restored` gives the block as it was restored in 2014: the brick
 * cleaned, the iron painted, new glass and new tenants. Everything that changes position is left
 * to the caller (awnings, signs, sidewalk, street furniture).
 */
export function castIronBlock(b: Builder, restored: boolean): void {
  const { W, Z0, Z1, G, F2, F3 } = CB;
  const D = Z1 - Z0;
  const zc = (Z0 + Z1) / 2;
  const brick = restored ? tint(P.brickRed, 0.03) : tint(P.brickRed, -0.04);
  const iron = restored ? P.doorGreen : tint(P.sandstone, -0.08); // painted to pass for stone in 1868
  const hood = restored ? P.cream : tint(P.clapboardBuff, -0.12);
  const stone = restored ? P.indianaLimestone : tint(P.brownstone, 0.05);
  const glass = restored ? P.glass : P.windowDark;
  const upGlass = restored ? mix(P.windowDark, P.windowLit, 0.35) : P.windowDark;
  const sash = restored ? P.white : P.cream;
  const metal = restored ? P.cream : tint(P.clapboardBuff, -0.12);

  // ---- the brick body: party walls the full depth, the front above the shopfront, a back wall
  const recess = 1.2; // the ground-floor shops sit behind the line of the iron front
  b.box(W, F3, D - recess, brick, { at: [0, 0, zc - recess / 2] });
  b.box(W, F3 - G, recess, brick, { at: [0, G, Z1 - recess / 2] });
  // party-wall parapets stepping down to the back, tin roof sloping to the rear
  for (const s of [-1, 1]) {
    b.extrude([[Z0, 0], [Z1 - 2, 0], [Z1 - 2, 1.4], [Z1 - 6, 1.4], [Z1 - 6, 1.0], [Z0, 0.4]], 0.36, brick, { at: [s * (W / 2 - 0.18), F3, 0], rotY: -Math.PI / 2 });
    b.box(0.46, 0.08, D - 2, stone, { at: [s * (W / 2 - 0.18), F3 + 0.4, zc - 1] });
  }
  slab(b, [[-W / 2 + 0.36, F3 + 0.55, Z1 - 0.4], [W / 2 - 0.36, F3 + 0.55, Z1 - 0.4], [W / 2 - 0.36, F3 + 0.12, Z0], [-W / 2 + 0.36, F3 + 0.12, Z0]], 0.1, P.tinRoof);
  // chimneys on the party walls, a hatch to the roof
  for (const [s, z] of [[-1, -5.5], [1, 0.5], [1, -6]] as [number, number][]) b.chimney(0.7, 1.6, 1.1, brick, { at: [s * (W / 2 - 0.4), F3 + 0.4, z] });
  b.box(1.0, 0.5, 1.0, P.tinRoof, { at: [-3.5, F3 + 0.35, -2] });

  // ---- the iron shopfront: thin columns, a lintel beam, plate glass over panelled bulkheads
  const zf = Z1;
  b.box(W, 0.55, 0.3, iron, { at: [0, G - 0.55, zf - 0.1] }); // the lintel, with the date of the foundry
  b.box(W + 0.1, 0.12, 0.42, iron, { at: [0, G - 0.04, zf - 0.08] });
  for (const s of [-1, 1]) b.box(0.6, G - 0.55, 0.5, brick, { at: [s * (W / 2 - 0.3), 0, zf - 0.25] }); // brick end piers
  const cols = [-7, -5, -1.05, 1.05, 5, 7];
  for (const x of [...cols, -9.6, 9.6, -3.3, 3.3]) {
    b.cyl(0.2, 0.3, iron, { at: [x, 0, zf - 0.2], segs: 6 });
    b.cyl(0.12, G - 1.15, iron, { at: [x, 0.3, zf - 0.2], segs: 6 });
    b.cyl(0.13, 0.3, iron, { at: [x, G - 0.85, zf - 0.2], rTop: 0.24, segs: 6 });
  }
  // the two stores: display windows either side of a recessed door, transom lights above
  for (const s of [-1, 1]) {
    const xd = s * 6; // the door in its recess
    for (const [x0, x1] of [[1.05, 4.9], [7.1, 10.7]]) {
      const xm = (s * (x0 + x1)) / 2;
      const w = x1 - x0 - 0.3;
      b.box(w, 0.65, 0.12, iron, { at: [xm, 0, zf - 0.3] }); // bulkhead
      b.box(w, G - 1.85, 0.06, glass, { at: [xm, 0.65, zf - 0.3], mat: 'glass' });
      b.box(w, 0.08, 0.1, iron, { at: [xm, G - 1.2, zf - 0.3] }); // transom bar
      b.box(w, 0.55, 0.05, glass, { at: [xm, G - 1.12, zf - 0.3], mat: 'glass' });
      b.box(w, 0.08, 0.14, iron, { at: [xm, 0.62, zf - 0.28] });
    }
    // the recessed entrance: angled side lights and the door at the back of the recess
    b.box(1.6, 2.6, 0.1, P.doorBlack, { at: [xd, 0, Z1 - recess] });
    b.box(1.3, 2.3, 0.08, glass, { at: [xd, 0.15, Z1 - recess + 0.06], mat: 'glass' });
    b.box(1.8, 0.7, 0.08, glass, { at: [xd, 2.9, Z1 - recess + 0.04], mat: 'glass' });
    for (const k of [-1, 1]) b.box(0.08, G - 1.85, recess - 0.3, glass, { at: [xd + k * 0.95, 0.65, Z1 - recess / 2 - 0.15], mat: 'glass' });
  }
  // the stair door to the upper floors, between the two stores
  b.box(1.5, 3.0, 0.1, iron, { at: [0, 0, Z1 - recess] });
  b.box(1.1, 2.4, 0.08, restored ? P.doorRed : P.oakDark, { at: [0, 0.05, Z1 - recess + 0.06] });
  b.box(1.1, 0.6, 0.06, glass, { at: [0, 2.6, Z1 - recess + 0.06], mat: 'glass' });

  // ---- the upper floors: tall windows with iron hoods on the second, round-arched ones for the lodge hall
  for (let i = 0; i < 8; i++) {
    const x = bayX(i);
    b.window(1.15, 2.45, { at: [x, G + 0.95, zf], frame: sash, glass: upGlass, shape: 'segmental', bars: [1, 2] });
    b.panel(1.5, 0.14, stone, { at: [x, G + 0.85, zf], depth: 0.12 }); // sill
    b.panel(1.6, 0.62, hood, { at: [x, G + 3.38, zf], shape: 'segmental', depth: 0.16 }); // cast-iron hood
    b.panel(0.26, 0.34, hood, { at: [x, G + 3.5, zf + 0.12], depth: 0.1 }); // its keystone
    b.window(1.15, 3.1, { at: [x, F2 + 0.75, zf], frame: sash, glass: upGlass, shape: 'round', bars: [1, 2] });
    b.panel(1.5, 0.14, stone, { at: [x, F2 + 0.65, zf], depth: 0.12 });
    b.panel(1.55, 1.1, hood, { at: [x, F2 + 2.95, zf], shape: 'round', depth: 0.035 }); // the arched hood round the head
    b.panel(0.26, 0.36, hood, { at: [x, F2 + 3.72, zf + 0.04], depth: 0.1 });
  }
  // string course over the second floor; the lodge's three linked rings between the middle windows
  b.box(W, 0.22, 0.12, stone, { at: [0, F2 + 0.2, zf + 0.04] });
  for (let k = -1; k <= 1; k++) {
    b.add(new THREE.TorusGeometry(0.2, 0.045, 3, 8), hood, { at: [k * 0.34, F2 + 2.55, zf + 0.08], jitter: false });
  }

  // ---- the cornice: a frieze, paired brackets, a deep top, the name panel and the date
  const yc = F3 - 0.95;
  b.box(W, 0.95, 0.22, metal, { at: [0, yc, zf + 0.06] });
  b.box(W + 0.4, 0.12, 0.5, metal, { at: [0, yc - 0.1, zf + 0.15] });
  b.box(W + 0.7, 0.32, 1.0, metal, { at: [0, F3, zf + 0.4] });
  b.box(W + 0.8, 0.1, 1.1, tint(metal, 0.04), { at: [0, F3 + 0.32, zf + 0.45] });
  for (let i = 0; i <= 8; i++) {
    const x = (i - 4) * CB.BAY;
    for (const dx of i === 0 || i === 8 ? [0] : [-0.2, 0.2]) {
      const xx = i === 0 ? x + 0.3 : i === 8 ? x - 0.3 : x + dx;
      b.extrude([[0, 0], [0.12, 0], [0.12, -0.2], [0.85, -0.2], [0.85, 0.12], [0.62, 0.12], [0.3, 1.05], [0, 1.05]], 0.14, metal, {
        at: [xx, yc, zf + 0.17],
        rotY: -Math.PI / 2,
      });
    }
  }
  // the name panel rising over the middle, with a segmental top
  b.panel(7.0, 1.3, metal, { at: [0, F3 + 0.42, zf + 0.6], shape: 'segmental', depth: 0.22 });
  b.box(7.2, 0.14, 0.45, metal, { at: [0, F3 + 0.42, zf + 0.75] });
  b.box(1.0, 0.25, 0.4, metal, { at: [0, F3 + 1.78, zf + 0.7] });
  b.sphere(0.2, metal, { at: [-3.4, F3 + 1.85, zf + 0.7], segs: 6 });
  b.sphere(0.2, metal, { at: [3.4, F3 + 1.85, zf + 0.7], segs: 6 });
  b.box(0.25, 0.35, 0.25, metal, { at: [-3.4, F3 + 1.5, zf + 0.7] });
  b.box(0.25, 0.35, 0.25, metal, { at: [3.4, F3 + 1.5, zf + 0.7] });
  // the owner's name on the panel, the year on the frieze below
  const ink = restored ? P.doorGreen : tint(P.castIron, 0.1);
  letters(b, 8, 0.5, ink, [0, F3 + 0.85, zf + 0.82]);
  letters(b, 4, 0.42, ink, [0, yc + 0.27, zf + 0.17]);

  // ---- the back: plain segmental windows, a door to the yard, iron shutters on the ground floor
  for (const x of [-8.25, -2.75, 2.75, 8.25]) {
    for (const y of [G + 1.0, F2 + 1.0]) b.window(1.05, 2.2, { at: [x, y, Z0], facing: '-z', frame: sash, glass: upGlass });
    b.panel(1.1, 2.0, tint(iron, 0.04), { at: [x, 1.0, Z0], facing: '-z', depth: 0.08 });
  }
  for (const x of [-5.5, 5.5]) b.panel(1.1, 2.3, P.oakDark, { at: [x, 0, Z0], facing: '-z' });
}
