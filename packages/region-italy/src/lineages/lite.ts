import { P, tint, type Builder } from '@ah/kit';
import { Layers, frame, lowCar, lowTree, type Fr } from '../town/small';
import { FRONT, plasterPick, shutterPick } from './home/shared';

/*
 * The three buildings that stand in the town by the dozen, drawn again for their many copies: the same masses, floors,
 * balconies and colours, every surface a single sheet. The first few of each, and the gallery, keep the full model.
 */

type Side = 1 | -1;
/** An upright sheet across the front (+1) or the back (-1) of a frame. */
const wall = (L: Layers, c: number, f: Fr, s: Side, x0: number, x1: number, y0: number, y1: number, z: number): void => {
  const [a, b] = s > 0 ? [x0, x1] : [x1, x0];
  L.of(c).quad(f(a, y0, z), f(b, y0, z), f(b, y1, z), f(a, y1, z));
};
/** The same on an end: +1 looks to +x. */
const end = (L: Layers, c: number, f: Fr, s: Side, z0: number, z1: number, y0: number, y1: number, x: number): void => {
  const [a, b] = s > 0 ? [z1, z0] : [z0, z1];
  L.of(c).quad(f(x, y0, a), f(x, y0, b), f(x, y1, b), f(x, y1, a));
};
/** A level sheet, looking up (+1) or down (-1). */
const flat = (L: Layers, c: number, f: Fr, s: Side, x0: number, x1: number, z0: number, z1: number, y: number): void => {
  const [a, b] = s > 0 ? [z1, z0] : [z0, z1];
  L.of(c).quad(f(x0, y, a), f(x1, y, a), f(x1, y, b), f(x0, y, b));
};
const block = (L: Layers, c: number, f: Fr, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): void => {
  for (const s of [1, -1] as const) {
    wall(L, c, f, s, x0, x1, y0, y1, s > 0 ? z1 : z0);
    end(L, c, f, s, z0, z1, y0, y1, s > 0 ? x1 : x0);
  }
};
/** A balcony against a wall: slab, and a parapet or a railing of height `h` round it. */
const balcony = (L: Layers, f: Fr, s: Side, x0: number, x1: number, y: number, z: number, out: number, slab: number, parapet: number, h: number): void => {
  const e = z + s * out;
  const [n, m] = s > 0 ? [z, e] : [e, z];
  flat(L, slab, f, 1, x0, x1, n, m, y);
  flat(L, slab, f, -1, x0, x1, n, m, y - 0.18);
  for (const t of [1, -1] as const) wall(L, parapet, f, t, x0, x1, y - 0.18, y + h, e + t * 0.02);
  for (const t of [1, -1] as const) for (const u of [1, -1] as const) end(L, parapet, f, u, n, m, y - 0.18, y + h, (t > 0 ? x1 : x0) + u * 0.02);
};
/** A balcony with open iron railings: bars as narrow upright strips. */
const ironBalcony = (L: Layers, f: Fr, x0: number, x1: number, y: number, z: number, out: number, slab: number, iron: number, h = 0.95, every = 0.34): void => {
  L.box(slab, f, x0, x1, y - 0.16, y, z, z + out);
  flat(L, slab, f, -1, x0, x1, z, z + out, y - 0.16);
  for (const t of [1, -1] as const) wall(L, iron, f, t, x0, x1, y + h - 0.06, y + h, z + out - 0.05);
  const n = Math.round((x1 - x0) / every);
  for (let i = 0; i <= n; i++) wall(L, iron, f, 1, x0 + ((x1 - x0 - 0.045) * i) / n, x0 + ((x1 - x0 - 0.045) * i) / n + 0.045, y, y + h, z + out - 0.05);
  for (const t of [1, -1] as const) end(L, iron, f, t, z, z + out, y + h - 0.06, y + h, t > 0 ? x1 : x0);
};

/** The palazzina of the boom: five storeys, strip balconies in front, kitchen balconies behind, a flat on the roof. */
export function palazzina(b: Builder): void {
  const L = new Layers();
  const f = frame(0, 0, 0);
  const X = 6.7;
  const [zf, zb, fh, H] = [7.4, -2.6, 3, 15];
  const klinker = b.chance(0.5);
  const clad = klinker ? tint(0x8a5a40, b.range(-0.04, 0.03)) : tint(P.travertine, b.range(-0.04, 0));
  const white = P.concreteWhite;
  const render = tint(b.pick([P.cream, P.intonacoCream, 0xe8e0cc]), -0.02);
  const shutter = b.pick([0x6f7a6c, 0x8a8a80, 0x5d6b78, 0x9a8466]);
  const rail = b.pick([P.iron, 0x3a4a3a, P.steel]);
  const base = tint(P.concreteDark, 0.06);
  for (const s of [1, -1] as const) {
    wall(L, base, f, s, -X, X, 0, fh, s > 0 ? zf : zb);
    end(L, base, f, s, zb, zf, 0, fh, s * X);
    wall(L, clad, f, s, -X, X, fh, H, s > 0 ? zf : zb);
    end(L, render, f, s, zb, zf, fh, H, s * X);
  }
  L.box(white, f, -X - 0.05, X + 0.05, H - 0.1, H + 0.4, zb - 0.05, zf + 0.05);
  for (const x of [-X + 0.2, -2.25, 2.25, X - 0.2]) wall(L, white, f, 1, x - 0.2, x + 0.2, 0, H, zf + 0.05);
  // bathrooms look out of the ends
  for (const s of [1, -1] as const) for (let k = 1; k < 5; k++) {
    end(L, P.aluminium, f, s, 1.9, 2.8, k * fh + 1.1, k * fh + 2.4, s * (X + 0.04));
    end(L, k % 3 ? P.glassDark : shutter, f, s, 2, 2.7, k * fh + 1.2, k * fh + 2.3, s * (X + 0.06));
  }
  // garages and the hall
  for (const x of [-4.35, 0]) wall(L, tint(P.aluminium, -0.1), f, 1, x - 1.3, x + 1.3, 0, 2.3, zf + 0.06);
  wall(L, P.glassDark, f, 1, 3.1, 5.6, 0, 2.55, zf + 0.06);
  L.box(white, f, 2.75, 5.95, 2.7, 2.82, zf, zf + 1.6);
  for (const x of [-4.5, 0]) wall(L, tint(P.aluminium, -0.15), f, -1, x - 1.2, x + 1.2, 0, 2.2, zb - 0.05);
  const window = (s: Side, x: number, y: number, w: number, h: number, down: number) => {
    const z = s > 0 ? zf : zb;
    wall(L, P.aluminium, f, s, x - w / 2, x + w / 2, y, y + h, z + s * 0.05);
    wall(L, P.glassDark, f, s, x - w / 2 + 0.1, x + w / 2 - 0.1, y + 0.08, y + h, z + s * 0.07);
    wall(L, shutter, f, s, x - w / 2, x + w / 2, y + h * (1 - down), y + h + 0.2, z + s * 0.1);
  };
  const edge = klinker ? white : tint(clad, -0.03);
  for (let k = 1; k < 5; k++) {
    const y = k * fh + 0.15;
    balcony(L, f, 1, -X + 0.1, X - 0.1, y, zf, 1.4, white, edge, 0.45);
    for (const t of [1, -1] as const) wall(L, rail, f, t, -X + 0.1, X - 0.1, y + 0.78, y + 0.86, zf + 1.36);
    const downs = [0.2 + ((k * 3) % 5) * 0.15, 0.15, 0.7, 0.35];
    [-4.6, -0.9, 3.4, 5.4].forEach((x, i) => window(1, x, y + 0.1, i === 3 ? 1.2 : 1.8, 2.3, downs[i]));
    for (const x of [-4, 4]) {
      balcony(L, f, -1, x - 1.5, x + 1.5, y, zb, 1.1, white, white, 0.95);
      window(-1, x - 0.5, y + 0.1, 0.9, 2.2, 0.3);
    }
    window(-1, 0, y + 0.65, 1, 1.4, 0.5);
  }
  // the flat on the roof behind its terrace
  const [p0, p1] = [zb + 0.5, zf - 2.4];
  block(L, render, f, -X + 0.5, X - 0.5, H + 0.4, H + 3.3, p0, p1);
  L.box(white, f, -X + 0.3, X - 0.3, H + 3.3, H + 3.6, p0 - 0.2, p1 + 0.4);
  flat(L, white, f, -1, -X + 0.3, X - 0.3, p1, p1 + 0.4, H + 3.3);
  for (const x of [-4, 0.4, 4]) wall(L, P.glassDark, f, 1, x - 1.1, x + 1.1, H + 0.4, H + 2.7, p1 + 0.05);
  for (const t of [1, -1] as const) wall(L, white, f, t, -X, X, H + 0.4, H + 1.3, zf - 0.06 + t * 0.05);
  for (const x of [-5.4, -3.4, -1.2, 1.2, 3.4, 5.4]) L.heap(P.leafDark, f, x, zf - 0.55, [[0.38, H + 0.95], [0, H + 1.8]], 5);
  for (let i = 0; i < 6; i++) {
    const [u, c] = [0.2 + i * 0.6, i % 2 ? P.white : 0x3f6f5a];
    L.of(c).quad(f(u, H + 2.65, zf - 0.9), f(u + 0.6, H + 2.65, zf - 0.9), f(u + 0.6, H + 2.95, p1), f(u, H + 2.95, p1));
  }
  block(L, render, f, -5.2, -3.8, H + 3.6, H + 4.7, -1.5, -0.5);
  flat(L, white, f, 1, -5.2, -3.8, -1.5, -0.5, H + 4.7);
  L.box(P.steel, f, 3.6, 3.65, H + 3.6, H + 5.9, -0.6, -0.55);
  L.box(P.steel, f, 3.1, 4.1, H + 5.4, H + 5.45, -0.6, -0.55);
  // the yard: parking, a pine, a low wall
  flat(L, P.concrete, f, 1, -X, X, zf, zf + 1.6, 0.05);
  const yard = tint(P.concrete, -0.05);
  flat(L, yard, f, 1, -X, X, -8.8, zb, 0.05);
  for (const x of [-4, -1]) flat(L, P.white, f, 1, x - 0.04, x + 0.04, -8.2, -3.8, 0.07);
  if (b.chance(0.45)) lowCar(L, frame(-2.5, 0.05, -6.3), b.pick([0x9fb8c8, P.cream, 0xb5523e, 0x3a4450, 0xd9dad6]));
  lowTree(L, 'umbrella', 3.4, 0, -5.8, b.range(6.8, 8), b.range(0, 1));
  for (const t of [1, -1] as const) {
    wall(L, P.concrete, f, t, -X, X, 0, 1, -8.75 + t * 0.12);
    for (const s of [1, -1]) end(L, P.concrete, f, t, -8.75, zb, 0, 1, s * (X - 0.12) + t * 0.12);
  }
  L.add(b);
  b.collider(13.4, 16.1, { at: [0, 0, -0.65] });
}

/** A tiled roof of two slopes along x: the slopes, their edges, and a few of the ridges of the tiles. */
function tiles(L: Layers, f: Fr, w: number, d: number, y: number, rise: number, color: number, gable: number, every = 1.3, over = 0.5, side = 0.35): void {
  const [a, c] = [w / 2 + side, d / 2 + over];
  const low = y - (over * rise) / (d / 2);
  for (const s of [1, -1]) {
    L.of(color).quad(f(-s * a, low + 0.14, s * c), f(s * a, low + 0.14, s * c), f(s * a, y + rise + 0.14, 0), f(-s * a, y + rise + 0.14, 0));
    L.of(color).quad(f(-s * a, low, s * c), f(s * a, low, s * c), f(s * a, low + 0.14, s * c), f(-s * a, low + 0.14, s * c));
    L.of(tint(color, -0.12)).quad(f(s * a, low, s * c), f(-s * a, low, s * c), f(-s * a, y, (s * d) / 2), f(s * a, y, (s * d) / 2));
    L.of(gable).tri(f((s * w) / 2, y, (s * d) / 2), f((s * w) / 2, y, (-s * d) / 2), f((s * w) / 2, y + rise, 0));
    const R = L.of(tint(color, -0.07));
    for (let u = -a + every * 0.5; u < a; u += every) R.quad(f(s * u - 0.07, low + 0.17, s * c), f(s * u + 0.07, low + 0.17, s * c), f(s * u + 0.07, y + rise + 0.17, 0), f(s * u - 0.07, y + rise + 0.17, 0));
  }
}

/** Two INA-Casa blocks at angles: brick in a concrete frame, staggered balconies, an outside stair. */
export function inaCasa(b: Builder): void {
  const L = new Layers();
  const brick = b.pick([P.brickOrange, P.brickRed, tint(P.brickOrange, 0.04), P.cotto]);
  const roof = b.pick([P.coppi, tint(P.coppi, -0.05)]);
  const shutter = b.pick([P.oak, P.pine, P.cedar]);
  const white = P.concreteWhite;
  const g = frame(0, 0, 0);
  flat(L, P.grass, g, 1, -13, 13, -8, 8, 0.03);
  flat(L, P.paving, g, 1, -13, 13, 6.4, 8, 0.1);
  flat(L, P.gravel, g, 1, -6, -4.4, 4.9, 6.4, 0.06);
  const house = (x0: number, z0: number, rotY: number, w: number, d: number, floors: number, bays: number, wallCol: number, stair: boolean) => {
    const f = frame(x0, 0, z0, rotY);
    const H = floors * 3;
    const bw = w / bays;
    block(L, wallCol, f, -w / 2, w / 2, 0, H, -d / 2, d / 2);
    for (const s of [1, -1] as const) {
      for (let k = 0; k <= floors; k++) {
        const y = Math.min(k * 3, H - 0.28) - (k ? 0.14 : 0);
        wall(L, white, f, s, -w / 2 - 0.04, w / 2 + 0.04, y, y + 0.28, s * (d / 2 + 0.05));
        end(L, white, f, s, -d / 2 - 0.04, d / 2 + 0.04, y, y + 0.28, s * (w / 2 + 0.05));
      }
      for (let k = 0; k <= bays; k++) {
        const x = -w / 2 + k * bw;
        wall(L, white, f, s, x - 0.15, x + 0.15, 0, H, s * (d / 2 + 0.04));
      }
      for (const z of [-d / 2 + 0.11, 0, d / 2 - 0.11]) end(L, white, f, s, z - 0.15, z + 0.15, 0, H, s * (w / 2 + 0.04));
    }
    tiles(L, f, w, d, H, (d / 2) * 0.445, roof, wallCol);
    for (let k = 0; k < floors; k++) for (let i = 0; i < bays; i++) {
      const [x, y] = [-w / 2 + (i + 0.5) * bw, k * 3];
      const zf = d / 2;
      if (k === 0 && i === Math.floor(bays / 2)) {
        wall(L, P.oak, f, 1, x - 0.7, x + 0.7, 0.05, 2.35, zf + 0.05);
        wall(L, P.glassDark, f, 1, x - 0.58, x + 0.58, 0.3, 2.25, zf + 0.07);
        L.box(white, f, x - 1, x + 1, 2.5, 2.64, zf, zf + 1);
        wall(L, P.cladBlue, f, 1, x + 0.88, x + 1.32, 1.6, 2.05, zf + 0.06);
        continue;
      }
      const door = k > 0 && i % 2 === k % 2;
      const [hw, y0, h] = door ? [0.48, y + 0.25, 2.1] : [0.53, y + 1, 1.3];
      if (!door) wall(L, P.travertine, f, 1, x - hw - 0.12, x + hw + 0.12, y0 - 0.12, y0 + h + 0.1, zf + 0.05);
      const shut = !door && b.chance(0.4);
      wall(L, shut ? shutter : P.windowDark, f, 1, x - hw, x + hw, y0, y0 + h, zf + 0.07);
      if (!shut) for (const s of [-1, 1]) wall(L, shutter, f, 1, x + (s > 0 ? hw : -hw * 2), x + (s > 0 ? hw * 2 : -hw), y0, y0 + h, zf + 0.09);
      if (door) ironBalcony(L, f, x - bw / 2 + 0.25, x + bw / 2 - 0.25, y + 0.28, zf, 1.1, white, P.iron, 0.95, 0.42);
      wall(L, P.oak, f, -1, x - 0.4, x + 0.4, y + 1.1, y + 2.2, -d / 2 - 0.05);
      wall(L, P.windowDark, f, -1, x - 0.33, x + 0.33, y + 1.17, y + 2.13, -d / 2 - 0.07);
    }
    L.box(wallCol, f, w / 4 - 0.35, w / 4 + 0.35, H + 0.6, H + 2.4, -1.15, -0.45);
    L.box(white, f, w / 4 - 0.45, w / 4 + 0.45, H + 2.4, H + 2.52, -1.25, -0.35);
    if (stair) {
      // the stair as one sloping slab with its steps drawn as treads
      const [u0, u1, a, c] = [w / 2 + 0.15, w / 2 + 1.25, d / 2 - 0.2, -d / 2 + 1.6];
      const n = 10;
      for (let k = 0; k < n; k++) {
        const [za, zc] = [a + ((c - a) * k) / n, a + ((c - a) * (k + 1)) / n];
        const [ya, yb] = [(3 * k) / n, (3 * (k + 1)) / n];
        wall(L, white, f, 1, u0, u1, ya, yb, za);
        flat(L, white, f, 1, u0, u1, zc, za, yb);
      }
      L.of(white).quad(f(u1, -0.1, a), f(u1, 2.7, c), f(u1, 3, c), f(u1, 0.25, a));
      L.of(white).quad(f(u0, -0.1, a), f(u0, 2.7, c), f(u1, 2.7, c), f(u1, -0.1, a));
      L.box(white, f, u0, u1, 2.82, 3, c - 1.6, c);
      L.box(white, f, u1 - 0.3, u1, 0, 2.82, c - 1.5, c - 1.25);
      for (const t of [1, -1]) {
        const q = [f(u1, 1, a), f(u1, 3.9, c), f(u1, 3.96, c), f(u1, 1.06, a)] as const;
        if (t > 0) L.of(P.iron).quad(q[0], q[1], q[2], q[3]);
        else L.of(P.iron).quad(q[3], q[2], q[1], q[0]);
      }
      end(L, P.oak, f, 1, c - 1.3, c - 0.35, 3, 5.1, w / 2 + 0.06);
    }
  };
  const [ra, rb] = [-0.12 + b.range(-0.04, 0.04), 0.32 + b.range(-0.03, 0.03)];
  house(-5, 1.2, ra, 14, 7.6, 4, 6, brick, false);
  house(6.8, -2.2, rb, 7.8, 7.2, 3, 4, tint(brick, 0.03), true);
  for (const [x, z, h] of [[-9.8, -5.2, 7.5], [0.2, -5.4, 6.8]]) lowTree(L, 'umbrella', x, 0, z, h, b.range(0, 1));
  for (const [x, z, h] of [[10.6, 5.6, 4.2], [4.6, 6, 3.6]]) lowTree(L, 'lime', x, 0, z, h, b.range(0, 1));
  L.box(P.travertine, g, 1.5, 3.3, 0, 0.45, 6.4, 6.85);
  L.box(P.travertine, g, -12.5, -3.5, 0, 0.6, 7.6, 7.9);
  L.add(b);
  b.collider(14, 7.6, { at: [-5, 0, 1.2], rotY: ra });
  b.collider(9.1, 7.2, { at: [6.8 + 0.65 * Math.cos(rb), 0, -2.2 - 0.65 * Math.sin(rb)], rotY: rb });
}

/** The apartment house of united Italy in its row: shops under arches, pediments, a long balcony, two wings round the court. */
export function umbertine(b: Builder): void {
  const L = new Layers();
  const f = frame(0, 0, 0);
  const X = 6.8;
  const [zf, zb] = [FRONT - 0.4, -0.6];
  const g = 4.6;
  const ys = [g, 8.2, 11.6, 14.9, 18];
  const H = ys[4];
  const plaster = plasterPick(b);
  const stucco = tint(b.pick([P.stucco, P.intonacoCream, tint(P.travertine, 0.02)]), -0.02);
  const shut = shutterPick(b);
  const glass = 0x3e4f60;
  const tile = tint(P.coppi, b.range(-0.05, 0.02));
  const bays = [-5.44, -2.72, 0, 2.72, 5.44];
  block(L, plaster, f, -X, X, 0, H + 0.72, zb, zf);
  // a stair window to each floor in the ends, where no neighbour was ever built against them
  for (const s of [1, -1] as const) for (const y of ys.slice(0, 4)) {
    end(L, P.white, f, s, 2.2, 3.1, y + 0.9, y + 2.3, s * (X + 0.04));
    end(L, glass, f, s, 2.3, 3, y + 1, y + 2.2, s * (X + 0.06));
  }
  wall(L, stucco, f, 1, -X, X, 0, g, zf + 0.06);
  for (let y = 0.6; y < g - 0.3; y += 0.6) wall(L, tint(stucco, -0.14), f, 1, -X, X, y, y + 0.06, zf + 0.075);
  L.box(stucco, f, -X, X, g - 0.15, g + 0.15, zf, zf + 0.3);
  for (const y of ys.slice(1, 4)) L.box(stucco, f, -X, X, y - 0.06, y + 0.1, zf, zf + 0.12);
  for (const s of [1, -1]) wall(L, stucco, f, 1, s > 0 ? X - 0.5 : -X, s > 0 ? X : -X + 0.5, g, H, zf + 0.05);
  // the cornice, its underside, and its brackets
  wall(L, stucco, f, 1, -X, X, H - 0.55, H, zf + 0.1);
  L.box(stucco, f, -X, X, H, H + 0.34, zf, zf + 0.9);
  flat(L, tint(stucco, -0.1), f, -1, -X, X, zf, zf + 0.9, H);
  for (let i = 0; i < 11; i++) {
    const x = -X + 0.4 + (i * (2 * X - 0.8)) / 10;
    wall(L, stucco, f, 1, x - 0.09, x + 0.09, H - 0.35, H, zf + 0.62);
    for (const s of [1, -1] as const) end(L, stucco, f, s, zf + 0.1, zf + 0.62, H - 0.3, H, x + s * 0.09);
  }
  const c = (zf + zb) / 2;
  tiles(L, frame(0, 0, c), 2 * X, zf - zb, H + 0.72, 1.8, tile, plaster, 1.1, 0.85, 0);
  for (const s of [1, -1]) {
    L.box(plaster, f, s * 4 - 0.3, s * 4 + 0.3, H + 0.8, H + 2.9, c - 2, c - 1.2);
    L.box(P.terracotta, f, s * 4 - 0.15, s * 4 + 0.15, H + 2.9, H + 3.3, c - 1.75, c - 1.45);
  }
  const arch = (color: number, x: number, w: number, h: number, z: number, y0 = 0) => {
    // straight to the spring, then a half round of six
    const [r, y] = [w / 2, h - w / 2];
    wall(L, color, f, 1, x - r, x + r, y0, y, z);
    for (let i = 0; i < 6; i++) {
      const [t, u] = [(i * Math.PI) / 6, ((i + 1) * Math.PI) / 6];
      L.of(color).tri(f(x, y, z), f(x + Math.cos(t) * r, y + Math.sin(t) * r, z), f(x + Math.cos(u) * r, y + Math.sin(u) * r, z));
    }
  };
  const door = b.pick([P.doorGreen, P.oakDark, 0x4b2e22]);
  bays.forEach((x, i) => {
    arch(tint(stucco, -0.06), x, i === 2 ? 2.3 : 2.05, i === 2 ? 4 : 3.65, zf + 0.09);
    arch(glass, x, i === 2 ? 1.9 : 1.7, i === 2 ? 3.8 : 3.4, zf + 0.11);
    if (i === 2) wall(L, door, f, 1, x - 0.9, x + 0.9, 0, 2.8, zf + 0.13);
    else {
      const up = [1.3, 2.3, 0, 1.7, 2.2][i];
      wall(L, P.steel, f, 1, x - 0.85, x + 0.85, up, 2.95, zf + 0.13);
      L.box(P.steel, f, x - 0.9, x + 0.9, 2.95, 3.2, zf + 0.1, zf + 0.4);
    }
  });
  const window = (at: Fr, s: Side, x: number, y: number, w: number, h: number, z: number, closed: boolean) => {
    wall(L, P.white, at, s, x - w / 2, x + w / 2, y, y + h, z + s * 0.07);
    for (const t of [-1, 1]) wall(L, glass, at, s, x + (t > 0 ? 0.04 : 0.07 - w / 2), x + (t > 0 ? w / 2 - 0.07 : -0.04), y + 0.07, y + h - 0.07, z + s * 0.085);
    if (closed) wall(L, shut, at, s, x - w / 2, x + w / 2, y, y + h, z + s * 0.1);
    else for (const t of [-1, 1]) wall(L, shut, at, s, x + (t > 0 ? w / 2 : -w), x + (t > 0 ? w : -w / 2), y, y + h, z + s * 0.1);
  };
  for (let k = 1; k <= 4; k++) {
    const y = ys[k - 1] + (k === 1 ? 0.55 : 0.45);
    const h = [2.5, 2.3, 2.1, 1.8][k - 1];
    bays.forEach((x, i) => {
      wall(L, stucco, f, 1, x - 0.72, x + 0.72, y - 0.1, y + h + 0.15, zf + 0.05);
      window(f, 1, x, y, 1.15, h, zf, k === 4 && i % 2 === 1);
      if (k === 1) {
        L.box(stucco, f, x - 0.9, x + 0.9, y + h + 0.13, y + h + 0.27, zf, zf + 0.24);
        L.of(stucco).tri(f(x - 0.9, y + h + 0.27, zf + 0.2), f(x + 0.9, y + h + 0.27, zf + 0.2), f(x, y + h + 0.72, zf + 0.2));
      } else if (k === 2) L.box(stucco, f, x - 0.82, x + 0.82, y + h + 0.1, y + h + 0.22, zf, zf + 0.2);
      if (k === 2) ironBalcony(L, f, x - (i === 2 ? 1 : 0.8), x + (i === 2 ? 1 : 0.8), ys[1] + 0.44, zf, i === 2 ? 0.7 : 0.55, P.travertine, P.castIron, 0.9, 0.3);
    });
  }
  ironBalcony(L, f, -4, 4, ys[0] + 0.58, zf, 0.95, P.travertine, P.castIron, 0.95, 0.36);
  for (const x of [-3.6, -1.36, 1.36, 3.6]) L.box(stucco, f, x - 0.11, x + 0.11, ys[0] - 0.05, ys[0] + 0.4, zf, zf + 0.6);
  // the back: two wings along the party walls, and the windows of the stair and the kitchens between
  const [wz, ww] = [-5, 3];
  for (const s of [1, -1] as const) {
    const [x0, x1] = s > 0 ? [X - ww, X] : [-X, -X + ww];
    block(L, plaster, f, x0, x1, 0, ys[3], wz, zb);
    const [hi, lo] = [ys[3] + 0.7, ys[3]];
    const [a, e] = s > 0 ? [lo, hi] : [hi, lo];
    L.of(tile).quad(f(x0, a + 0.1, zb), f(x1, e + 0.1, zb), f(x1, e + 0.1, wz - 0.3), f(x0, a + 0.1, wz - 0.3));
    L.of(plaster).quad(f(x1, lo, wz), f(x0, lo, wz), f(x0, a, wz), f(x1, e, wz));
    end(L, plaster, f, s, wz, zb, lo, hi, s * X);
    const inner = s > 0 ? x0 : x1;
    const q = -s as Side;
    for (let k = 1; k < 4; k++) {
      end(L, P.white, f, q, -3.3, -2.3, ys[k - 1] + 0.6, ys[k - 1] + 2.3, inner + q * 0.05);
      end(L, glass, f, q, -3.2, -2.4, ys[k - 1] + 0.7, ys[k - 1] + 2.2, inner + q * 0.07);
      window(f, -1, (x0 + x1) / 2, ys[k - 1] + 0.6, 0.95, 1.6, wz, (k + (s > 0 ? 1 : 0)) % 3 === 0);
    }
    end(L, P.oakDark, f, q, -3.3, -2.3, 0, 2.3, inner + q * 0.05);
  }
  for (const x of [-2, 0, 2]) for (let k = 1; k <= 4; k++) window(f, -1, x, ys[k - 1] + 0.5, 0.95, 1.8, zb, (x + k * 3) % 4 === 1);
  wall(L, P.windowDark, f, -1, -0.8, 0.8, 0, 2.8, zb - 0.05);
  const z1 = -8.8;
  flat(L, P.paving, f, 1, -X + 0.2, X - 0.2, z1, zb, 0.06);
  flat(L, P.peperino, f, 1, -X, X, zf, zf + 0.6, 0.12);
  for (const t of [1, -1] as const) {
    wall(L, plaster, f, t, -X, X, 0, 2.2, z1 + t * 0.14);
    for (const s of [1, -1]) end(L, plaster, f, t, z1, wz, 0, 2.2, s * (X - 0.14) + t * 0.13);
  }
  lowTree(L, 'fruit', 1.5, 0, -6.6, 4.2, b.range(0, 1));
  L.add(b);
  b.collider(13.6, zf - wz, { at: [0, 0, (zf + wz) / 2] });
}
