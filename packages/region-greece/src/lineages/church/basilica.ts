import { P, mix, tint, type Builder } from '@ah/kit';
import { FL, Q, SOUTH, Tri, altar, arch, doorWall, frescoes, lamp, pane, pitch, rect, shaft, wallX, wallZ, type Pt } from './shared';

/*
 * The cemetery basilica and what is left of it a century later: one building on one set of numbers.
 *
 *   middle line      x = CX; nave piers on x = CX - NV and CX + NV; aisle walls (outer) at CX - WV and CX + WV
 *   length           apse (radius RA, middle ZE) to the west front ZW; porch room out to ZN; portico to ZO
 *   triconch         a square room (middle TX, TZ) with three round niches, off the south aisle
 */
export const CX = -2.6, NV = 2.75, WV = 6.3, ZE = -12.4, ZW = 10.2, ZN = 13.2, ZO = 15.4, RA = 2.45, T = 0.6;
export const TX = 6.55, TZ = -8.6, TR = 1.15, TQ = 1.75;
const HA = 4.3, HAT = 6, HN = 8.6, RISE = 1.9;
const PIERS = Array.from({ length: 8 }, (_, i) => ZE + 0.3 + 2.4 * (i + 1));
const PLASTER = mix(P.stucco, P.limewashOld, 0.4), BRICK = P.brickRed, STONE = P.porosStone, TILE = P.romanTile;

/** A wall broken to an uneven line between u0 and u1, by a fixed recipe. */
function broken(u0: number, u1: number, lo: number, hi: number, seed: number): Pt[] {
  const n = Math.max(3, Math.round((u1 - u0) / 1.3)), f = (i: number) => { const v = Math.sin(i * 12.9 + seed * 7.7) * 43.7; return v - Math.floor(v); };
  return Array.from({ length: n + 1 }, (_, i) => [u1 - ((u1 - u0) * i) / n, lo + (hi - lo) * f(i) ** 1.5] as Pt);
}
/** Heaps of fallen stone and brick. */
function heap(b: Builder, x: number, z: number, r: number, seed: number) {
  b.blob(r, tint(P.rubble, -0.04), { at: [x, -r * 0.62, z], stretch: [1.3, 0.75, 1], ...Q });
  for (let i = 0; i < 5; i++) { const a = seed + i * 2.4, q = r * (0.7 + 0.13 * i); b.box(0.42, 0.26, 0.3, i % 2 ? STONE : BRICK, { at: [x + Math.cos(a) * q, i % 3 ? 0 : 0.12, z + Math.sin(a) * q], rot: [0.2 * (i % 2), a, 0.25 * (i % 3)], ...Q }); }
}
/** A grave roofed with leaning tiles. */
function tileGrave(b: Builder, x: number, z: number, rotY: number, len = 1.8) {
  b.lasting(() => {
    b.group({ at: [x, 0, z], rotY }, () => {
      b.box(0.85, 0.08, len + 0.2, P.terraRossa, { at: [0, 0, 0], ...Q });
      b.gable(0.7, len, 0.42, tint(TILE, -0.04), { at: [0, 0.06, 0], ridge: 'z', overhang: 0, ...Q });
      b.box(0.1, 0.08, len, tint(TILE, 0.05), { at: [0, 0.44, 0], ...Q });
    });
  });
}

export function cemeteryChurch(b: Builder, ruin: boolean): void {
  const cut = b.cutaway && !ruin, W = ruin ? mix(PLASTER, P.rubble, 0.6) : PLASTER, xN = CX - WV + T / 2, xS = CX + WV - T / 2;
  // ---- floors, always the same
  b.box(WV * 2, FL, ZN - ZE, ruin ? mix(P.porosStone, P.terraRossa, 0.35) : tint(P.porosStone, -0.02), { at: [CX, 0, (ZN + ZE) / 2], ...Q });
  // ---- apse
  const half = { start: SOUTH, sweep: Math.PI, segs: 10, ...Q }, hE = 6.2;
  const apseTop = ruin ? 4.7 : hE;
  b.lathe([[RA, FL], [RA, apseTop], [RA + T, apseTop - (ruin ? 0.35 : 0)], [RA + T, 0]], ruin ? mix(BRICK, P.rubble, 0.6) : W, { at: [CX, 0, ZE], ...half });
  b.lathe([[RA - 0.02, FL], [RA - 0.02, FL + 0.36], [RA - 0.6, FL + 0.36], [RA - 0.6, FL]], STONE, { at: [CX, 0, ZE], ...half });
  if (!ruin) {
    b.lathe([[RA + T + 0.25, hE - 0.05], [RA + T + 0.25, hE + 0.1], [1.6, hE + 1.35], [0, hE + 1.7]], TILE, { at: [CX, 0, ZE], ...half });
    for (const a of [-0.8, 0, 0.8]) pane(b, 0.8, 1.8, P.windowDark, [CX + Math.sin(a) * (RA + T + 0.03), 2.6, ZE - Math.cos(a) * (RA + T + 0.03)], Math.PI - a);
    b.lathe([[RA + T + 0.02, 2.05], [RA + T + 0.05, 2.05], [RA + T + 0.05, 2.25], [RA + T + 0.02, 2.25]], BRICK, { at: [CX, 0, ZE], ...half });
  }
  // ---- east wall, with the arch before the apse
  const te = T;
  if (ruin) {
    wallX(b, [[CX - WV, 0], [CX - RA, 0], [CX - RA, 4.4], [CX - RA - 0.7, 3.9], [CX - NV - 1.2, 2.2], [CX - WV, 1.3]], ZE + te / 2, te, W);
    wallX(b, [[CX + RA, 0], [CX + WV, 0], [CX + WV, 0.9], [CX + NV + 1.4, 1.6], [CX + RA + 0.5, 4.2], [CX + RA, 4.7]], ZE + te / 2, te, W);
  } else {
    wallX(b, [...doorWall(CX - NV - 0.3, CX + NV + 0.3, HN, [arch(CX, 0, RA * 2, hE - 0.3, RA, 6)]).slice(0, -1), [CX, HN + RISE], [CX - NV - 0.3, HN]], ZE + te / 2, te, W);
    for (const s of [1, -1]) wallX(b, s > 0 ? [[CX + NV, 0], [CX + WV, 0], [CX + WV, HA], [CX + NV, HAT]] : [[CX - WV, 0], [CX - NV, 0], [CX - NV, HAT], [CX - WV, HA]], ZE + te / 2, te, W);
  }
  // ---- aisle walls. The south one has the door to the triconch.
  const door = arch(TZ, 0, 1.2, 2.6), win = PIERS.slice(1).map((z) => z - 1.2);
  if (ruin) {
    wallZ(b, [[ZE + 9.5, 0], [ZE, 0], ...broken(ZE, ZE + 9.5, 0.7, 2.6, 1).reverse()], xN, T, W);
    wallZ(b, [[ZN, 0], [ZW - 5.5, 0], ...broken(ZW - 5.5, ZN, 0.4, 1.9, 2).reverse()], xN, T, W);
    wallZ(b, [[TZ - 0.6, 0], [ZE, 0], ...broken(ZE, TZ - 0.6, 0.5, 1.5, 3).reverse()], xS, T, W);
    wallZ(b, [[ZW, 0], [TZ + 0.6, 0], ...broken(TZ + 0.6, ZW, 0.35, 1.3, 4).reverse()], xS, T, W);
  } else {
    wallZ(b, rect(ZE, ZN, 0, HA), xN, T, W, win.map((z) => arch(z, 2, 0.8, 1.3)));
    for (const z of win) pane(b, 0.8, 1.3, P.windowDark, [xN - 0.1, 2, z], -SOUTH);
    wallZ(b, doorWall(ZE, ZN, cut ? 1.1 : HA, cut ? [rect(TZ - 0.6, TZ + 0.6, 0, 1.09).map(([z, y]) => [z, y] as Pt)].map((r) => [r[0], r[3], r[2], r[1]]) : [door]), xS, T, W, cut ? [] : win.slice(2).map((z) => arch(z, 2, 0.8, 1.3)));
    if (!cut) for (const z of win.slice(2)) pane(b, 0.8, 1.3, P.windowDark, [xS + 0.1, 2, z], SOUTH);
    // plaster scored in herringbone, a band of brick, stone quoins
    for (const s of [1, -1]) if (!(cut && s > 0)) {
      const x = s > 0 ? CX + WV + 0.02 : CX - WV - 0.02, H = new Tri();
      for (let z = (s > 0 ? -5.6 : ZE + 0.4); z < ZN - 0.5; z += 0.8) for (const k of [1, -1]) H.quad([x, 0.55, z], [x, 0.55, z + 0.07], [x, 1.35, z + 0.07 + k * 0.36], [x, 1.35, z + k * 0.36]);
      H.put(b, tint(PLASTER, -0.13));
      b.box(0.05, 0.22, s > 0 ? ZN + 6 : ZN - ZE, BRICK, { at: [x, 1.6, s > 0 ? (ZN - 6) / 2 : (ZN + ZE) / 2], ...Q });
    }
    for (const x of [CX - WV, CX + WV]) for (const z of [ZE + 0.3, ZN - 0.3]) for (let i = 0; i < 6; i++) if (!(cut && x > CX && i > 1)) b.box(0.66, 0.3, i % 2 ? 0.66 : 0.9, STONE, { at: [x - Math.sign(x - CX) * 0.29, 0.1 + i * 0.68, z - Math.sign(z) * (i % 2 ? 0 : 0.12)], ...Q });
  }
  // ---- the two rows of piers on their raised base, arches, and the wall with windows over them
  const pz = PIERS, y0 = 3, lo = FL + 0.3;
  for (const s of [1, -1]) {
    const x = CX + s * NV;
    if (ruin) {
      b.box(0.62, lo, 11, STONE, { at: [x, 0, 2.6], ...Q });
      pz.forEach((z, i) => { const h = [1.9, 2.6, 1.2, 0.5, 0.9, 1.7, 0.4, 0.7][(i + (s > 0 ? 3 : 0)) % 8]; b.box(0.5, h, 0.95, i % 2 ? W : mix(BRICK, STONE, 0.4), { at: [x, FL, z], ...Q }); });
      continue;
    }
    b.box(0.62, lo, ZW - ZE - T, STONE, { at: [x, 0, (ZW + ZE + T) / 2], ...Q });
    for (const z of pz) b.box(0.55, y0 - lo + 0.02, 0.95, W, { at: [x, lo, z], ...Q });
    const top = cut && s > 0 ? 4.6 : HN, mids = [ZE + T, ...pz.map((z) => z + 0.475)].map((z, i) => [z, i < pz.length ? pz[i] - 0.475 : ZW] as Pt);
    wallZ(b, [[ZE + T, y0], ...mids.flatMap(([p, q]) => arch((p + q) / 2, y0, q - p, Math.min((q - p) / 2, 0.9), Math.min((q - p) / 2, 0.9), 3)), [ZW, y0], [ZW, top], [ZE + T, top]], x, 0.55, W, top === HN ? win.map((z) => arch(z, 6.6, 0.9, 1.35)) : []);
    if (top === HN) for (const z of win) pane(b, 0.9, 1.35, P.windowDark, [x + s * 0.12, 6.6, z], s * SOUTH);
  }
  // ---- west wall, porch room and open portico
  if (ruin) {
    wallX(b, [[CX + 0.9, 0], [CX + WV, 0], [CX + WV, 0.6], [CX + 3.4, 1], [CX + 0.9, 0.5]], ZN - T / 2, T, W);
    wallX(b, [[CX - WV, 0], [CX - 1.2, 0], [CX - 1.2, 0.8], [CX - 3.4, 1.4], [CX - WV, 1.6]], ZN - T / 2, T, W);
    wallX(b, [[CX - WV + T, 0], [CX - NV, 0], [CX - NV, 1.5], [CX - WV + T, 0.7]], ZW - 0.25, 0.5, W);
  } else {
    const tri = [-1.55, 0, 1.55].map((x) => arch(CX + x, FL, 1.35, 3.3));
    wallX(b, [...doorWall(CX - NV - 0.3, CX + NV + 0.3, HN, tri).slice(0, -1), [CX, HN + RISE], [CX - NV - 0.3, HN]], ZW - 0.25, 0.5, W, [-1.4, 0, 1.4].map((x) => arch(CX + x, 6.6, 0.9, 1.5)));
    for (const x of [-1.4, 0, 1.4]) pane(b, 0.9, 1.5, P.windowDark, [CX + x, 6.6, ZW - 0.2]);
    for (const s of [-1, 1]) shaft(b, 0.17, 2.35, P.marble, [CX + s * 0.775, FL, ZW - 0.25], 8);
    for (const s of [1, -1]) if (!(cut && s > 0)) wallX(b, s > 0 ? doorWall(CX + NV, CX + WV - T, HA, [arch(CX + 4.5, FL, 1.1, 2.5)]) : doorWall(CX - WV + T, CX - NV, HA, [arch(CX - 4.5, FL, 1.1, 2.5)]), ZW - 0.25, 0.5, W);
    // the front has two doors and, as at Kraneion, none in the middle
    const split = CX + NV + 0.3;
    wallX(b, doorWall(CX - WV, split, HA, [arch(CX - 2, 0, 1.3, 2.7)].concat([arch(CX + 2, 0, 1.3, 2.7)])), ZN - T / 2, T, W);
    wallX(b, rect(split, CX + WV, 0, cut ? 1.1 : HA), ZN - T / 2, T, W);
    for (const s of [1, -1]) pane(b, 1.3, 2.7, tint(P.oak, -0.1), [CX + s * 2, 0, ZN - 0.35]);
    b.box(WV * 2, 0.12, ZO - ZN, tint(STONE, -0.03), { at: [CX, 0, (ZO + ZN) / 2], ...Q });
    for (let i = 0; i < 6; i++) shaft(b, 0.17, 2.5, i % 2 ? P.marble : tint(P.marble, -0.05), [CX - WV + 0.3 + (i * (WV * 2 - 0.6)) / 5, 0.12, ZO - 0.25]);
    b.box(WV * 2, 0.22, 0.24, P.oak, { at: [CX, 2.62, ZO - 0.25], ...Q });
    pitch(b, 'z', ZO + 0.15, 2.84, ZN, 3.6, CX - WV - 0.1, CX + WV + 0.1, TILE, 0.7);
    pitch(b, 'z', ZN + 0.25, HA, ZW, HAT, CX - WV - 0.1, cut ? CX + NV : CX + WV + 0.1, TILE, 0.7);
  }
  // ---- roofs
  if (!ruin) {
    for (const s of [1, -1]) if (!(cut && s > 0)) {
      pitch(b, 'x', CX + s * (NV + 0.55), HN - 0.12, CX, HN + RISE, ZE - 0.15, ZW + 0.2, TILE, 0.7);
      pitch(b, 'x', CX + s * (WV + 0.3), HA - 0.05, CX + s * (NV + 0.25), HAT, ZE - 0.1, ZW, TILE, 0.7);
    }
    if (cut) for (let i = 0; i < 7; i++) {
      const z = ZE + 1.8 + i * 3.2;
      b.box(NV * 2 + 0.5, 0.2, 0.18, P.oak, { at: [CX, HN - 0.2, z], ...Q });
      b.beam([CX + NV + 0.2, HN - 0.05, z], [CX, HN + RISE - 0.08, z], 0.15, 0.17, P.oak, Q);
      b.beam([CX, HN, z], [CX, HN + RISE - 0.1, z], 0.13, 0.13, P.oak, Q);
    }
  }
  // ---- the chapel with three niches and its vaulted tomb
  const hq = ruin ? 1.5 : 3.6, tw = ruin ? W : tint(W, 0.01), xw = CX + WV, x1 = TX + TQ;
  const niche = (x: number, z: number, start: number, h: number) => b.lathe([[TR, 0], [TR, h], [TR + 0.45, h], [TR + 0.45, 0]], tw, { at: [x, 0, z], start, sweep: Math.PI, segs: 7, ...Q });
  const nh = ruin ? [1.1, 0.7, 1.8] : cut ? [2.6, 1.3, 1.3] : [2.6, 2.6, 2.6];
  b.box(x1 - xw, FL, TQ * 2, tint(STONE, -0.02), { at: [(x1 + xw) / 2, 0, TZ], ...Q });
  niche((x1 + xw) / 2, TZ - TQ + 0.1, SOUTH, nh[0]);
  niche((x1 + xw) / 2, TZ + TQ - 0.1, -SOUTH, nh[1]);
  niche(x1 - 0.1, TZ, 0, nh[2]);
  const hs = ruin ? 1.3 : cut ? 1.3 : hq;
  for (const s of [1, -1]) {
    const h = ruin ? hs - 0.4 : s < 0 && cut ? hq : hs, z = TZ + s * (TQ - 0.2), d = (x1 - xw) / 2 - TR;
    for (const x of [xw + d / 2, x1 - d / 2]) b.box(d + 0.02, h, 0.4, tw, { at: [x, 0, z], ...Q });
    b.box(0.4, hs, TQ - TR, tw, { at: [x1 - 0.2, 0, TZ + s * (TR + (TQ - TR) / 2)], ...Q });
    if (!ruin && !(cut && s > 0)) b.box(x1 - xw, hq - 2.6, 0.4, tw, { at: [(x1 + xw) / 2, 2.6, z], ...Q });
  }
  if (!ruin && !cut) {
    b.box(0.4, hq - 2.6, TQ * 2, tw, { at: [x1 - 0.2, 2.6, TZ], ...Q });
    b.pyramid(x1 - xw, TQ * 2, 1.1, TILE, { at: [(x1 + xw) / 2, hq, TZ], overhang: 0.22, ...Q });
  }
  if (!ruin) {
    const cap = (x: number, z: number, start: number) => b.lathe([[TR + 0.62, 2.55], [TR + 0.62, 2.68], [0.5, 3.25], [0, 3.35]], TILE, { at: [x, 0, z], start, sweep: Math.PI, segs: 7, ...Q });
    cap((x1 + xw) / 2, TZ - TQ + 0.1, SOUTH);
    if (!cut) { cap((x1 + xw) / 2, TZ + TQ - 0.1, -SOUTH); cap(x1 - 0.1, TZ, 0); }
  }
  // the lid of the tomb in the south niche
  b.box(0.8, 0.14, 1.9, ruin ? tint(P.marble, -0.12) : P.marble, { at: [x1 + 0.1, FL, TZ], ...Q });
  // ---- graves
  for (const [x, z, r] of [[-10, -9.4, 0.05], [-10.1, -6.2, -0.04], [-9.95, -1.2, 0.02], [5.3, -4.4, 0.03], [5.4, -1.2, 0], [7, -1.4, 0.06], [5.3, 6.2, -0.04]] as const) tileGrave(b, x, z, r);
  for (const z of [2.6, 9]) { b.box(1.2, 0.5, 2.2, STONE, { at: [5.5, 0, z], ...Q }); b.box(1.35, 0.14, 2.35, tint(P.marble, -0.08), { at: [5.5, 0.5, z], ...Q }); }
  if (cut) {
    // marble floor and screens, the bishop's seat and the clergy's bench in the apse
    const A = new Tri(), B = new Tri();
    for (let i = 0; i < 3; i++) for (let k = 0; k < 14; k++) (((i + k) % 2) ? A : B).quad([CX - 2.4 + i * 1.6, FL + 0.02, -8 + k * 1.28], [CX - 0.8 + i * 1.6, FL + 0.02, -8 + k * 1.28], [CX - 0.8 + i * 1.6, FL + 0.02, -6.72 + k * 1.28], [CX - 2.4 + i * 1.6, FL + 0.02, -6.72 + k * 1.28]);
    A.put(b, tint(P.marble, -0.02)); B.put(b, mix(P.marble, P.slate, 0.4));
    b.box(NV * 2 - 0.6, 0.14, 3.7, tint(P.marble, -0.04), { at: [CX, FL, -10.1], ...Q });
    for (const s of [1, -1]) { b.box(1.55, 0.85, 0.12, P.marble, { at: [CX + s * 1.5, FL + 0.14, -8.3], ...Q }); for (const k of [0.65, 2.35]) b.box(0.16, 1.05, 0.18, tint(P.marble, -0.06), { at: [CX + s * k, FL + 0.14, -8.3], ...Q }); }
    altar(b, CX, -11, 1.5, FL + 0.14, true);
    b.box(0.8, 1.25, 0.6, P.marble, { at: [CX, FL + 0.36, ZE - 1.95], ...Q });
    frescoes(b, 3.6, 1, [CX, 7, ZE + T + 0.01], 0, 3);
    for (const z of [-6, 1]) lamp(b, [CX, 4.2, z], HN - 4.5);
  }
  if (ruin) { heap(b, CX - 4.4, 3.4, 1.1, 1); heap(b, CX + 0.9, 7.6, 1.3, 2); heap(b, CX + 4.5, 0.6, 0.9, 4); heap(b, CX - 4.6, -6.4, 0.7, 5); heap(b, 6.4, -5.6, 0.7, 3); }
}
