import { P, cisternHead, mix, tint, type Builder, type Vec3 } from '@ah/kit';
import { Q, SOUTH, Tri, arch, bell, cross, domed, drumFoot, pane, pitch, rect, wallX, wallZ, type Face, type Pt } from '../church/shared';

/*
 * One monastery in three of its states: the church of 1149 is built with the same code and numbers in
 * all of them, and the walled house of 1620 and the closed one of 1835 share walls, wings and gate.
 *
 * +Z is west in the town and -Z east (the altar), so +X is south and -X north. The outer faces of the
 * wall stand at x = -19 and 19 and z = -21 and 18.5; the last 3.5 m of the plot lie before the gate.
 * A wing is 4.6 m deep and leans on the wall. In the cutaway the south side is lowered.
 */
export const WX = 19, ZE = -21, ZF = 18.5, D = 4.6, T = 0.8;
export const RUBBLE = mix(P.rubble, P.porosStone, 0.35), OLD_LIME = mix(P.limewashOld, P.rubble, 0.25), TIMBER = P.oakSilver, WOOD = tint(P.oak, -0.06), EARTH = mix(P.rendzinaSoil, P.grassDry, 0.35);

// ------------------------------------------------------------------ the church

const STONE = mix(P.porosStone, P.limewashOld, 0.2), BLOCK = tint(P.citadelStone, 0.05);
const face: Face = (b, w, h, at, facing, o) => {
  b.cloisonne(w, h, 0.65, STONE, {
    at, facing, only: ['+z'], stones: Math.round(o.stones * 0.38), course: 0.44, stone: 0.6, seed: o.seed + 80, gable: o.gable, ...Q,
    base: o.upper ? 0 : o.low ? h : 1.2, baseColor: BLOCK, crosses: !o.upper && !o.low && w > 6,
    dogtooth: o.low ? [] : o.upper ? [] : [h * 0.62],
    bowls: o.upper && o.gable ? [P.egyptianBlue, tint(P.marbleGreen, 0.08)] : undefined, openings: o.openings?.filter((q) => !q.sill || q.through),
  });
  // windows as flat pieces: a surround of brick, dark lights and a marble post between two of them
  b.group({ at, rotY: facing }, () => {
    for (const q of o.openings ?? []) if (q.sill && !q.through) {
      const n = q.lights ?? 1, x = q.x ?? 0, a = q.w / n - (n > 1 ? 0.05 : 0), z = 0.325;
      pane(b, q.w + 0.26, q.h + 0.16, P.brickOrange, [x, q.sill - 0.03, z + 0.06], 0, q.w / 2 + 0.05);
      for (let i = 0; i < n; i++) pane(b, a, q.h - 0.04, P.windowDark, [x + (i - (n - 1) / 2) * (a + 0.1), q.sill, z + 0.08]);
      if (n > 1) b.box(0.09, q.h - a / 2, 0.08, P.marble, { at: [x, q.sill, z + 0.07], ...Q });
    }
  });
};
const C = { z0: -5.1, zn: 3.3, z1: 6.9, zc: -0.85, a: 1.6, r: 1.7, dh: 2.3, hL: 4.3, hA: 6.6, g: 1.05 };
/** Middle of the church in the court, and the height of its west gable. */
export const CZ = -1.4, WEST = C.z1 + CZ;

export function church(b: Builder, o: { paint: boolean; bell?: boolean }): void {
  b.group({ at: [0, 0, CZ] }, () => {
    domed(b, {
      X: 4.9, ...C, R: [1.6, 0.85], hR: 4.1, steps: 2, stepColor: BLOCK, face,
      inner: mix(P.limewashOld, P.stucco, 0.3), outer: STONE, paint: o.paint, lights: 2,
      column: (x, z, h, i) => { b.orderColumn(0.22, h, i % 2 ? P.marble : tint(P.marble, -0.05), { at: [x, 0.2, z], order: 'corinthian', detail: 'low', plinth: true, flutes: false, ...Q }); },
      door: { w: 1.2, h: 2.5, color: tint(P.oak, -0.1), frame: P.marble },
      apseWindow: (at, f, w, main) => { for (const s of main ? [1, -1] : [0]) pane(b, main ? 0.42 : 0.3, main ? 1.3 : 0.9, P.windowDark, [at[0] + s * 0.27, 1.9, at[2] - 0.36], f); },
      drum: () => {
        const y = drumFoot(C), R = C.r / Math.cos(Math.PI / 8);
        b.tileDome(C.r, C.dh, STONE, { at: [0, y, C.zc], column: false, eaves: 'arched', window: false, finial: 'cross', finialColor: P.iron, ...Q });
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4, c = a + Math.PI / 8, p = (r: number, up: number): Vec3 => [Math.sin(a) * r, y + up, C.zc + Math.cos(a) * r];
          pane(b, 0.68, 1.68, P.brickOrange, p(C.r + 0.02, 0.36), a);
          pane(b, 0.42, 1.48, P.windowDark, p(C.r + 0.04, 0.42), a);
          b.box(0.22, C.dh, 0.22, P.marble, { at: [Math.sin(c) * R, y, C.zc + Math.cos(c) * R], rotY: c, ...Q });
        }
      },
    });
    if (o.bell) {
      // a wall pierced for one bell, standing on the west front over the door
      const y = C.hL - 0.1, z = C.z1 - 0.35, c = mix(P.porosStone, P.limewash, 0.4);
      wallX(b, [[-1.15, y], [1.15, y], [1.15, y + 2.5], [0, y + 3.35], [-1.15, y + 2.5]], z, 0.55, c, [arch(0, y + 0.75, 1, 1.75)]);
      b.box(2.6, 0.14, 0.75, tint(c, -0.05), { at: [0, y + 0.45, z], ...Q });
      bell(b, 0.3, [0, y + 1.55, z]);
      cross(b, 0.7, P.iron, [0, y + 3.3, z]);
    }
  });
  b.collider(10.4, 13.6, { at: [0, 0, CZ + 0.4] });
}

// ------------------------------------------------------------------ walls

/** Small stones showing in a mortared wall: a scatter of flat pieces, two triangles each. `skip` lists rectangles left clear. */
export function stonework(b: Builder, w: number, h: number, at: Vec3, facing: number, n: number, seed: number, color = RUBBLE, skip: [number, number, number, number][] = [], y0 = 0.1, size = 1): void {
  const bag = [new Tri(), new Tri(), new Tri()];
  let s = (seed * 9301 + 49297) % 233280;
  const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < n; i++) {
    const sw = (0.35 + r() * 0.6) * size, sh = (0.2 + r() * 0.24) * size, x = -w / 2 + 0.1 + r() * (w - sw - 0.2), y = y0 + r() * (h - y0 - sh - 0.2);
    if (skip.some(([a, c, e, g]) => x + sw > a && x < c && y + sh > e && y < g)) continue;
    bag[i % 3].quad([x, y, 0.025], [x + sw, y + 0.03, 0.025], [x + sw - 0.05, y + sh, 0.025], [x + 0.04, y + sh, 0.025]);
  }
  bag.forEach((g, i) => g.put(b, i === 2 ? tint(P.porosStone, 0.02) : tint(color, i ? -0.09 : 0.07), at, facing));
}

/** An uneven broken edge from x0 to x1 (left to right). */
export function broken(x0: number, x1: number, lo: number, hi: number, seed: number, step = 2.1): Pt[] {
  const n = Math.max(2, Math.round((x1 - x0) / step));
  return Array.from({ length: n + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / n, lo + (hi - lo) * Math.abs(Math.sin(seed * 3.7 + i * 2.3))] as Pt);
}

export interface EnclosureOpts { H: number; color: number; slits?: boolean; gateW: number; gateH: number; /** Lower the north part of the west wall too. */ west?: boolean; stones: number; /** The south wall is broken down to this height at its lowest. */ ruin?: number }

/** The wall round the house. In the cutaway the south side is only a metre high. */
export function enclosure(b: Builder, o: EnclosureOpts): void {
  const { H, color } = o, cut = b.cutaway, L = ZF - ZE, zm = (ZF + ZE) / 2, cap = tint(P.coppi, -0.04), low = 1;
  const top = (w: number, d: number, at: Vec3) => b.box(w, 0.16, d, cap, { at, ...Q });
  // north and east
  b.box(T, H, L, color, { at: [-WX + T / 2, 0, zm], ...Q });
  top(T + 0.25, L + 0.2, [-WX + T / 2, H, zm]);
  stonework(b, L, H, [-WX, 0, zm], -SOUTH, o.stones, 3);
  b.box(WX * 2 - T * 2, H, T, color, { at: [0, 0, ZE + T / 2], ...Q });
  top(WX * 2 - T * 2, T + 0.25, [0, H, ZE + T / 2]);
  stonework(b, WX * 2, H, [0, 0, ZE], Math.PI, o.stones, 5);
  // south
  const S = cut ? low : H;
  if (o.ruin && !cut) wallZ(b, [[ZE, 0], [ZF, 0], ...broken(ZE, ZF - 5, o.ruin, H, 2).reverse().map(([z, y], i) => [i ? z : ZF, i ? y : H] as Pt)], WX - T / 2, T, color);
  else { b.box(T, S, L, color, { at: [WX - T / 2, 0, zm], ...Q }); if (!cut) top(T + 0.25, L + 0.2, [WX - T / 2, H, zm]); }
  stonework(b, L, cut ? low : o.ruin ?? H, [WX, 0, zm], SOUTH, cut ? 26 : o.stones, 7);
  // west, with the gate
  const g = arch(0, 0, o.gateW, o.gateH), x0 = -WX + T, x1 = WX - T, open = cut && o.west, gx = 2.6;
  if (open) wallX(b, rect(x0, -gx, 0, low), ZF - T / 2, T, color);
  wallX(b, [[open ? -gx : x0, 0], ...g, [x1, 0], [x1, H], [open ? -gx : x0, H]], ZF - T / 2, T, color);
  top((open ? x1 + gx : x1 - x0), T + 0.25, [open ? (x1 - gx) / 2 : 0, H, ZF - T / 2]);
  stonework(b, x1 - x0, open ? 0.95 : H, [0, 0, ZF], 0, o.stones, 9, RUBBLE, [[-gx, gx, 0, H]]);
  if (open) stonework(b, x1 - gx, H, [(x1 + gx) / 2, 0, ZF], 0, Math.round(o.stones / 2), 11);
  if (o.slits) {
    const y = H - 2.3, z = [-17, -12, -7, -2, 3, 8, 12];
    for (const k of z) { pane(b, 0.34, 0.7, P.windowDark, [-WX - 0.03, y, k], -SOUTH, 0); if (!cut && !o.ruin) pane(b, 0.34, 0.7, P.windowDark, [WX + 0.03, y, k], SOUTH, 0); }
    for (const k of [-15, -9, -3, 3, 9, 15]) pane(b, 0.34, 0.7, P.windowDark, [k, y, ZE - 0.03], Math.PI, 0);
    for (const k of [-15, -10, -5.5, 5.5, 10, 15]) if (!(open && k < 0)) pane(b, 0.34, 0.7, P.windowDark, [k, y, ZF + 0.03], 0, 0);
  }
  // solid parts
  b.collider(T, L, { at: [-WX + T / 2, 0, zm] });
  b.collider(T, L, { at: [WX - T / 2, 0, zm] });
  b.collider(WX * 2, T, { at: [0, 0, ZE + T / 2] });
  for (const s of [1, -1]) b.collider(WX - o.gateW / 2, T, { at: [s * (WX + o.gateW / 2) / 2, 0, ZF - T / 2] });
}

// ------------------------------------------------------------------ wings of cells

export interface WingOpts {
  /** Middle of the court face, and the way it looks (0 is +Z). */
  at: Vec3; rotY: number;
  L: number; n: number;
  floors: 1 | 2;
  /** Height of the court wall and of the back of the roof. */
  hF: number; hB: number;
  color: number; door: number; tile?: number;
  /** 'tile' roofed; 'burnt' charred beams only; 'none' fallen in, the walls broken. */
  roof: 'tile' | 'burnt' | 'none';
  /** The part of the length with a wooden gallery, in the wing's own x. */
  gallery?: [number, number];
  /** Windows and no doors on the upper floor. */
  blind?: boolean;
  /** 'plan': cut down to a metre to show the rooms. A number: so many rooms at the right-hand end without roof and with a low front. */
  open?: 'plan' | number;
  seed: number;
  /** What stands in the rooms, drawn when they can be seen: room by room from the left, in the wing's frame. */
  room?: (x: number, i: number, w: number, y: number) => void;
}
/** Level of the gallery floor. */
export const UP = 3.1;
const OUT = 1.5;

export function wing(b: Builder, o: WingOpts): void {
  const { L, n, floors, hF, hB, color } = o, w = L / n, xs = Array.from({ length: n }, (_, i) => -L / 2 + (i + 0.5) * w), t = 0.5, roofed = o.roof === 'tile', tile = o.tile ?? P.coppi, slope = (hB - hF) / D;
  b.group({ at: o.at, rotY: o.rotY }, () => {
    const floor = () => b.box(L, 0.08, D - T, tint(EARTH, -0.03), { at: [0, 0, -(D - T) / 2], ...Q });
    if (o.open === 'plan') {
      floor();
      wallX(b, [[-L / 2, 0], ...xs.flatMap((x) => [[x - 0.45, 0], [x - 0.45, 0.12], [x + 0.45, 0.12], [x + 0.45, 0]] as Pt[]), [L / 2, 0], [L / 2, 0.14], [-L / 2, 0.14]], -t / 2, t, tint(color, -0.05));
      for (let i = 0; i <= n; i++) b.box(0.4, 1, D - T, color, { at: [-L / 2 + i * w + (i ? (i === n ? -0.2 : 0) : 0.2), 0, -(D - T) / 2], ...Q });
      for (let i = 0; i <= n; i++) { const a = i ? xs[i - 1] + 0.45 : -L / 2, c = i < n ? xs[i] - 0.45 : L / 2; b.box(c - a, 1, t, color, { at: [(a + c) / 2, 0, -t / 2], ...Q }); }
      if (o.room) xs.forEach((x, i) => o.room!(x, i, w, 0.08));
      return;
    }
    const k = typeof o.open === 'number' ? o.open : 0, xo = L / 2 - k * w, y1 = floors === 2 ? UP : 0;
    // ---- the court wall
    if (o.roof === 'none') {
      floor();
      const doors = xs.flatMap((x) => [[x - 0.45, 0], [x - 0.45, 2], [x + 0.45, 2], [x + 0.45, 0]] as Pt[]);
      wallX(b, [[-L / 2, 0], ...doors, [L / 2, 0], ...broken(-L / 2, L / 2, 2.5, hF * 0.92, o.seed).reverse()], -t / 2, t, color, floors === 2 ? xs.filter((_, i) => i % 3 === 1).map((x) => rect(x + 0.7, x + 1.15, 1.1, 1.7)) : []);
      for (let i = 1; i < n; i++) wallZ(b, [[-D + T, 0], [-t, 0], [-t, 2.2 + (i % 3)], [-D / 2, 1.3 + ((i * 7) % 4) * 0.6], [-D + T, 2.6 + ((i * 5) % 3)]], -L / 2 + i * w, 0.4, tint(color, -0.03));
      if (o.room) xs.forEach((x, i) => o.room!(x, i, w, 0.08));
    } else {
      const H = (x: number) => (k && x > xo ? y1 + 1 : hF);
      wallX(b, [[-L / 2, 0], [L / 2, 0], [L / 2, H(L / 2)], ...(k ? [[xo, y1 + 1], [xo, hF]] as Pt[] : []), [-L / 2, hF]], -t / 2, t, color);
      const Dk = new Tri(), Fr = new Tri(), Wd = new Tri(), q = (G: Tri, x0: number, x1: number, y0: number, yy: number, z: number) => G.quad([x0, y0, z], [x1, y0, z], [x1, yy, z], [x0, yy, z]);
      for (let f = 0; f < floors; f++) for (const [i, x] of xs.entries()) {
        const y = f * UP, dx = x - w * 0.17, wx = x + w * 0.24, cutHere = f === floors - 1 && i >= n - k;
        if (f && o.blind) { q(Fr, x - 0.5, x + 0.5, y + 0.75, y + 1.95, 0.015); q(Dk, x - 0.38, x + 0.38, y + 0.87, y + 1.83, 0.03); continue; }
        q(Fr, dx - 0.58, dx + 0.58, y, y + (cutHere ? 0.99 : 2.05), 0.015);
        q(Wd, dx - 0.44, dx + 0.44, y + 0.02, y + (cutHere ? 0.99 : 1.9), 0.03);
        if (cutHere) continue;
        q(Fr, wx - 0.34, wx + 0.34, y + 0.95, y + 1.75, 0.015);
        q(Dk, wx - 0.24, wx + 0.24, y + 1.05, y + 1.65, 0.03);
      }
      Fr.put(b, tint(TIMBER, -0.03)); Wd.put(b, o.door); Dk.put(b, P.windowDark);
    }
    // ---- its two ends
    if (o.roof !== 'none') for (const s of [1, -1]) {
      const c = k && s > 0;
      wallZ(b, c ? rect(-D + T, -t, 0, y1 + 1) : [[-D + T, 0], [-t, 0], [-t, hF + slope * t], [-D + T, hB - slope * T]], s * (L / 2 - 0.2), 0.4, tint(color, -0.02));
    }
    // ---- the open rooms
    if (k) {
      b.box(k * w, 0.12, D - T, tint(P.pine, -0.12), { at: [(xo + L / 2) / 2, y1 - 0.12 + (y1 ? 0 : 0.12), -(D - T) / 2], ...Q });
      for (let i = 0; i < k; i++) wallZ(b, i ? rect(-D + T, -t, y1, y1 + 1) : [[-D + T, y1], [-t, y1], [-t, hF + slope * t], [-D + T, hB - slope * T]], xo + i * w, 0.25, tint(color, 0.03));
      if (o.room) for (let i = n - k; i < n; i++) o.room(xs[i], i, w, y1 + (y1 ? 0 : 0.12));
    }
    // ---- the roof
    const G = o.gallery;
    if (roofed) {
      pitch(b, 'z', 0.3, hF - slope * 0.3, -D + T, hB - slope * T, -L / 2, xo, tile, 1.05);
      if (G) pitch(b, 'z', OUT + 0.3, hF - slope * (OUT + 0.3), 0.32, hF - slope * 0.32, G[0], Math.min(G[1], k ? xo : G[1]), tile, 1.05);
    } else if (o.roof === 'burnt') {
      for (const [i, x] of xs.entries()) if (i % 4 !== 2) b.beam([x, hF - 0.1, 0.3], [x + (i % 3) * 0.2, i % 3 === 1 ? hF - 1.6 : hB - 0.5, i % 3 === 1 ? -2.6 : -D + T], 0.16, 0.18, 0x2f2a26, Q);
      stonework(b, L, 1.2, [0, hF - 1.1, 0.04], 0, 22, o.seed, 0x57504a, [], 0.05);
    }
    // ---- the wooden gallery
    if (G && o.roof !== 'none') {
      const [g0, g1] = G, len = g1 - g0, m = Math.max(2, Math.round(len / 3.2)), burnt = o.roof === 'burnt', c = burnt ? mix(TIMBER, P.black, 0.35) : TIMBER, bars = new Tri(), topY = burnt ? UP + 1 : hF - slope * OUT - 0.02;
      b.box(len, 0.16, OUT, tint(c, -0.06), { at: [(g0 + g1) / 2, UP - 0.16, OUT / 2], ...Q });
      for (let i = 0; i <= m; i++) b.box(0.17, topY, 0.17, c, { at: [g0 + 0.1 + ((len - 0.2) * i) / m, 0, OUT - 0.1], ...Q });
      b.box(len, 0.1, 0.1, tint(c, 0.04), { at: [(g0 + g1) / 2, UP + 0.9, OUT - 0.1], ...Q });
      if (!burnt) b.box(len, 0.14, 0.12, c, { at: [(g0 + g1) / 2, topY, OUT - 0.1], ...Q });
      const nb = Math.round(len / 0.42);
      for (let i = 0; i < nb; i++) { const x = g0 + (len * (i + 0.5)) / nb; bars.quad([x - 0.035, UP, OUT - 0.1], [x + 0.035, UP, OUT - 0.1], [x + 0.035, UP + 0.9, OUT - 0.1], [x - 0.035, UP + 0.9, OUT - 0.1]); }
      bars.put(b, tint(c, 0.02));
    }
  });
}

/** A wooden stair up to a gallery, climbing along local +X from the ground at `at`. */
export function galleryStair(b: Builder, at: Vec3, rotY: number): void {
  b.group({ at, rotY }, () => {
    for (let i = 0; i < 9; i++) b.box(0.4, 0.09, 0.95, tint(TIMBER, i % 2 ? -0.04 : 0.02), { at: [0.2 + i * 0.4, ((i + 1) * UP) / 9 - 0.09, 0], ...Q });
    for (const s of [1, -1]) b.beam([0, 0, s * 0.45], [3.6, UP - 0.1, s * 0.45], 0.08, 0.22, TIMBER, Q);
    b.beam([0, 0.9, 0.45], [3.6, UP + 0.85, 0.45], 0.06, 0.06, TIMBER, Q);
  });
}

// ------------------------------------------------------------------ things in the rooms and in the court

/** A monk's cell: a plank bed on blocks, a chest and a stool. */
export function cell(b: Builder, x: number, y: number, wide: number, cover: number = P.goatHair): void {
  return b.loose(() => {
    b.box(0.85, 0.42, 1.85, tint(TIMBER, -0.06), { at: [x - wide / 2 + 0.75, y, -2.7], ...Q });
    b.box(0.8, 0.09, 1.5, cover, { at: [x - wide / 2 + 0.75, y + 0.42, -2.5], ...Q });
    b.box(0.8, 0.45, 0.45, WOOD, { at: [x + wide / 2 - 0.75, y, -3.35], ...Q });
  });
}

/** The spring outside the gate: a wall of old blocks, a niche and spout, and a basin. */
export function spring(b: Builder, x: number, z: number): void {
  const s = P.porosStone;
  wallX(b, [[x - 1.5, 0], [x + 1.5, 0], [x + 1.5, 1.55], [x + 1.1, 1.95], [x - 1.1, 1.95], [x - 1.5, 1.55]], z, 0.5, tint(s, -0.02), [arch(x, 0.75, 0.8, 0.85)]);
  pane(b, 0.8, 0.85, P.cisternPlaster, [x, 0.75, z - 0.1]);
  b.box(0.13, 0.1, 0.42, P.marble, { at: [x, 0.78, z + 0.3], ...Q });
  for (const k of [1, -1]) b.box(0.24, 0.6, 1.3, tint(s, 0.03), { at: [x + k * 1.25, 0, z + 0.9], ...Q });
  b.box(2.74, 0.6, 0.24, tint(s, -0.04), { at: [x, 0, z + 1.6], ...Q });
  b.box(2.26, 0.46, 1.24, P.water, { at: [x, 0, z + 0.87], mat: 'glass', ...Q });
}

export function court(b: Builder, x0: number, x1: number, z0: number, z1: number, color: number): void {
  b.box(x1 - x0, 0.05, z1 - z0, color, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2], ...Q });
}
export const well = (b: Builder, x: number, z: number) => cisternHead(b, [x, 0.04, z], 0, { color: P.porosStone });

/** Beds of herbs or vegetables: low rows of green on dark earth. */
export function beds(b: Builder, x: number, z: number, w: number, d: number, n: number, leaf: number = P.leaf): void {
  return b.lasting(() => {
    for (let i = 0; i < n; i++) {
      const zz = z - d / 2 + (d * (i + 0.5)) / n;
      b.box(w, 0.12, (d / n) * 0.72, P.soil, { at: [x, 0, zz], ...Q });
      b.box(w * 0.92, 0.2, (d / n) * 0.36, tint(leaf, i % 2 ? 0.03 : -0.05), { at: [x, 0.1, zz], ...Q });
    }
  });
}

export interface GateOpts { h: number; hood: number; color: number; tile: number; barred: boolean; leaf: number; ruin?: boolean }
/** The gate room behind the arch: a passage 3.2 m wide, D deep, with a loft over it from 1620 that looks down on the door. */
export function gateHouse(b: Builder, o: GateOpts, gw: number, gh: number): void {
  const X = 2.3, z0 = ZF - D, y1 = 3.3;
  for (const s of [1, -1]) b.box(0.6, o.h, D - 0.8, o.color, { at: [s * (X - 0.3), 0, z0 + (D - 0.8) / 2], ...Q });
  wallX(b, [[-X + 0.6, 0], ...arch(0, 0, gw + 0.3, gh + 0.2), [X - 0.6, 0], [X - 0.6, o.h], [-X + 0.6, o.h]], z0 + 0.3, 0.6, o.color);
  if (o.h > 5) pane(b, 0.8, 1, P.windowDark, [0, y1 + 1, z0 - 0.02], Math.PI, 0);
  b.box((X - 0.6) * 2, 0.2, D - 1.4, tint(o.color, -0.08), { at: [0, y1, z0 + 0.6 + (D - 1.4) / 2], ...Q });
  // the front stands a little proud of the wall, with a marble threshold and an arch of cut stone
  wallX(b, [[-X, 0], ...arch(0, 0, gw, gh), [X, 0], [X, o.h], [-X, o.h]], ZF + 0.06, 0.3, tint(o.color, 0.02));
  const A = arch(0, 0, gw, gh), B = arch(0, 0, gw + 0.7, gh + 0.35);
  wallX(b, [...B, ...A.slice().reverse()], ZF + 0.24, 0.1, P.porosStone);
  stonework(b, X * 2, o.h, [0, 0, ZF + 0.21], 0, 34, 13, RUBBLE, [[-gw / 2 - 0.4, gw / 2 + 0.4, 0, gh + 0.4]]);
  b.box(gw, 0.06, 1, P.marble, { at: [0, 0, ZF - 0.3], ...Q });
  // the leaves: one shut, one open
  const lw = gw / 2 - 0.04, lh = gh - gw / 2 + 0.25, zl = ZF - T + 0.05;
  wallX(b, [[-gw / 2 + 0.02, 0.06], [-0.02, 0.06], [-0.02, gh - 0.05], [-gw * 0.3, gh - 0.3], [-gw / 2 + 0.02, lh - 0.2]], zl, 0.12, o.leaf);
  b.group({ at: [gw / 2 - 0.02, 0.06, zl], rotY: 1.25 }, () => {
    wallX(b, [[-lw, 0], [0, 0], [0, lh - 0.3], [-lw, gh - 0.2]], 0, 0.12, o.leaf);
    if (o.barred) for (const y of [0.4, 1.1, 1.8]) b.box(lw, 0.1, 0.17, P.iron, { at: [-lw / 2, y, 0], ...Q });
  });
  if (o.barred) {
    for (const y of [0.45, 1.15, 1.85]) b.box(lw, 0.1, 0.17, P.iron, { at: [-lw / 2 - 0.02, y, zl], ...Q });
    b.box(gw + 0.9, 0.16, 0.16, TIMBER, { at: [-0.75, 1.25, zl - 0.22], ...Q });
  }
  pitch(b, 'x', X + 0.3, o.h - 0.05, 0, o.h + o.hood, z0 - 0.2, ZF + 0.45, o.tile, 0.6);
  pitch(b, 'x', -X - 0.3, o.h - 0.05, 0, o.h + o.hood, z0 - 0.2, ZF + 0.45, o.tile, 0.6);
  for (const z of [z0 + 0.3, ZF + 0.06]) wallX(b, [[-X, o.h - 0.02], [X, o.h - 0.02], [0, o.h + o.hood]], z, 0.28, o.color);
  if (o.barred) {
    // a box on stone brackets over the door
    for (const s of [1, -1]) b.box(0.24, 0.5, 0.75, P.porosStone, { at: [s * 0.75, y1 + 0.75, ZF + 0.5], ...Q });
    b.box(1.95, 1.25, 0.72, o.color, { at: [0, y1 + 1.25, ZF + 0.55], ...Q });
    b.shed(2.1, 0.85, 0.35, o.tile, { at: [0, y1 + 2.5, ZF + 0.6], high: '-z', ...Q });
    pane(b, 0.24, 0.5, P.windowDark, [0, y1 + 1.6, ZF + 0.93], 0, 0);
  }
  for (const s of [1, -1]) b.collider(X - gw / 2, D, { at: [s * (X + gw / 2) / 2, 0, ZF - D / 2] });
}
