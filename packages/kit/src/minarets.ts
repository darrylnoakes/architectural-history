import type { Builder } from './builder';
import { archOver, notched, openingOutline } from './arches';
import { finialT, domeSection, scaled } from './domes';
import type { MinaretOpts } from './indian';
import { P, tint } from './palette';
import { TAU, Tris, courses, frame, put, surf, tbox, tflat, tprism, turn, type V, type V2 } from './tris';

/**
 * The three minarets of Egypt, called through `Builder.minaret` with `form` 'fatimid', 'mamluk' or
 * 'ottoman'. `r` is half the width of the square base and `h` the height without the finial.
 */

/** Tiers of stalactites under a gallery: rings that step outward, their cells offset from tier to tier. Top at y. */
function stalactites(T: Tris, S: Tris, r0: number, r1: number, y: number, hh: number, tiers: number, segs: number) {
  const dh = hh / tiers;
  for (let i = 0; i < tiers; i++) {
    const a = r0 + ((r1 - r0) * i) / tiers, b = r0 + ((r1 - r0) * (i + 1)) / tiers, y0 = y - hh + i * dh;
    const cell = (k: number) => ((k + i) % 2 ? 1 : 1 - Math.min(0.09, (0.5 * (b - a)) / b));
    // the shaded underside, then the face
    surf(S, 1, segs, (j, k) => (j ? [b * cell(k), y0 + dh * 0.35] : [a * 0.99, y0]));
    surf(T, 1, segs, (j, k) => [b * cell(k), y0 + dh * (j ? 1 : 0.35)]);
  }
}

/** A gallery: its floor at y on stalactites, and a pierced parapet shown as posts, a rail and a thin wall. */
function gallery(T: Tris, S: Tris, r: number, R: number, y: number, drop: number, ph: number, segs: number, tiers: number) {
  stalactites(T, S, r, R * 0.97, y - 0.06, drop, tiers, segs);
  turn(T, [[R * 0.9, y - 0.06], [R, y - 0.06], [R, y + 0.05], [r * 0.9, y + 0.05]], segs);
  const t = Math.min(0.12, R * 0.07);
  turn(T, [[R * 0.985, y + 0.05], [R * 0.985, y + ph], [R * 0.985 - t, y + ph], [R * 0.985 - t, y + 0.05]], segs);
}

/** A little dome on (0, y0, 0): keel-shaped, ribbed or plain. */
function cap(T: Tris, r: number, rise: number, y0: number, ribs: number) {
  const sec = scaled(domeSection('pointed', rise, 0, 6), r, r);
  const segs = ribs ? ribs * 2 : 12;
  surf(T, sec.length - 1, segs, (i, k) => [sec[i][0] * (ribs && k % 2 ? 0.86 : 1), sec[i][1]], 0, 0, y0);
}

export function caireneMinaret(b: Builder, form: 'fatimid' | 'mamluk' | 'ottoman', r: number, h: number, color: number, o: MinaretOpts) {
  const T = new Tris(), S = new Tris(), Q = new Tris(), B = new Tris(), K = new Tris(), C = new Tris(), F = new Tris(), D = new Tris(), Z = new Tris();
  const dark = tint(color, -0.09);
  const flat = 1 / Math.cos(Math.PI / 4), oct = 1 / Math.cos(Math.PI / 8);
  const baseH = h * (o.baseH ?? (form === 'ottoman' ? 0.2 : 0.36));
  const bal = o.balconyColor;
  const door = () => {
    // the door is reached from the roof of the mosque or from the street: a plain dark opening at the back
    const f = frame([0, 0, -r], Math.PI);
    D.quad(f(-0.36, 0, 0.02), f(0.36, 0, 0.02), f(0.36, 1.8, 0.02), f(-0.36, 1.8, 0.02));
  };
  if (form === 'fatimid') {
    // ---- the square base, a third or more of the height, drawn in a very little, with a stepped cap
    const top = r * 0.93;
    turn(Q, [[r * flat, 0], [top * flat, baseH * 0.94], [top * 1.06 * flat, baseH * 0.95], [top * 1.06 * flat, baseH * 0.975], [top * 0.94 * flat, baseH * 0.975], [top * 0.94 * flat, baseH], [0, baseH]], 4);
    door();
    // ---- the round brick shaft
    const lan = h * 0.17, body = h - lan - baseH; // the lantern with its dome, and the shaft
    const r0 = r * 0.74, r1 = r0 * (o.taper ?? 0.72), segs = 16;
    const rAt = (y: number) => r0 + (r1 - r0) * (y / body);
    turn(T, [[r0 * 1.08, 0], [r0 * 1.08, r * 0.16], [r0, r * 0.2], [r1, body]], segs, 0, 0, baseH);
    // bands of bricks set on edge
    for (let i = 0, n = o.bandsPer ?? 3; i < n; i++) {
      const y = body * (0.22 + (0.62 * i) / Math.max(1, n - 1)), a = rAt(y), w = r * 0.13;
      turn(B, [[a, 0], [a * 1.045, w * 0.2], [a * 1.045, w], [a * 0.99, w * 1.2]], segs, 0, 0, baseH + y);
    }
    // small windows winding up with the stair
    for (let i = 0; i < 4; i++) {
      const y = body * (0.12 + i * 0.2), a = i * 1.9 + 0.2, f = frame([Math.sin(a) * rAt(y), baseH + y, Math.cos(a) * rAt(y)], a);
      tflat(D, f, openingOutline(archOver(r * 0.15, r * 0.46, { shape: 'round' }), 0, 0), 0.03);
    }
    // ---- the timber gallery: beams driven through the shaft, a boarded floor and a rail
    const y = baseH + body, R = r1 * 1.72, n = 10;
    turn(K, [[r1 * 0.6, y - 0.05], [R, y - 0.05], [R, y + 0.05], [r1 * 0.6, y + 0.05]], 12);
    const ph = Math.min(0.95, r * 0.6);
    for (let i = 0; i < n; i++) {
      const f = frame([0, y, 0], (i / n) * TAU);
      tprism(K, (u, v, w) => f(w, v, u), [[r1 * 0.9, -r * 0.34], [r1 * 1.02, -r * 0.34], [R * 0.97, -0.05], [r1 * 0.9, -0.05]], -0.05, 0.05);
      tbox(K, f, -0.035, 0.035, 0, ph, R * 0.95 - 0.07, R * 0.95, true, false);
    }
    for (const v of [0.5, 0.95]) turn(K, [[R * 0.96, y + ph * v], [R * 0.96, y + ph * v + 0.07], [R * 0.96 - 0.06, y + ph * v + 0.07], [R * 0.96 - 0.06, y + ph * v]], 12);
    // ---- the lantern: eight sides with an arched opening in each, then a stepped drum and the ribbed dome
    const rl = r1 * 0.86, hl = lan * 0.5, face = 2 * rl * Math.tan(Math.PI / 8), t = rl * 0.16;
    const A = archOver(face * 0.56, hl * 0.76, { shape: 'keel' });
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU, f = frame([Math.sin(a) * rl, y, Math.cos(a) * rl], a);
      tprism(T, f, notched(-face / 2, face / 2, 0, hl, A, [0]), -t, 0);
    }
    turn(T, [[0, y + hl], [rl * 1.1 * oct, y + hl], [rl * 1.1 * oct, y + hl + lan * 0.06], [rl * 0.92 * oct, y + hl + lan * 0.07], [rl * 0.9 * oct, y + hl + lan * 0.14], [0, y + hl + lan * 0.14]], 8);
    cap(C, rl * 0.9, (lan * 0.36) / (rl * 0.9), y + hl + lan * 0.14, 8);
    if (o.finial && o.finial !== 'none') finialT(F, o.finial, 0, 0, h - 0.03, r * 0.7, r * 0.13, true);
  } else if (form === 'mamluk') {
    // ---- three stages, each smaller and shorter: square, eight-sided, round; then the bulb on its columns
    const crown = h * 0.2, rest = h - crown - baseH;
    const octH = rest * 0.58, rndH = rest - octH;
    const ro = r * 0.8, rr = r * 0.6, rk = r * 0.52;
    const ph = Math.max(0.5, Math.min(0.95, r * 0.5));
    const drop = r * 0.5;
    // stage 1: the square, with a keel-headed blind window in each face
    turn(Q, [[r * flat, 0], [r * 0.98 * flat, baseH - drop - r * 0.1]], 4);
    const A1 = archOver(r * 0.62, baseH * 0.36, { shape: 'keel' });
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2, f = frame([0, 0, 0], a), z = r * 0.985, y0 = baseH * 0.34;
      if (o.stripes !== undefined) courses(B, f, r * 0.985, 0, baseH - drop - r * 0.1, 0.42, r * 1.002 + 0.015);
      tprism(T, (u, v, w) => f(u, v, z + w), [[-r * 0.52, y0 - r * 0.16], [r * 0.52, y0 - r * 0.16], [r * 0.52, y0 + A1.ys + A1.rise + r * 0.2], [-r * 0.52, y0 + A1.ys + A1.rise + r * 0.2]], 0, 0.07);
      tflat(D, (u, v, w) => f(u, v, z + w), openingOutline(A1, 0, y0), 0.085);
      // a small ledge on brackets under it
      tbox(K, f, -r * 0.5, r * 0.5, y0 - r * 0.3, y0 - r * 0.18, z - 0.05, z + r * 0.22, false, true);
    }
    door();
    // from the square to the gallery over it: corbels, four-sided
    {
      const y = baseH, R = r * 1.2;
      for (let i = 0; i < 3; i++) {
        const e = r * (0.98 + 0.065 * (i + 1)) * flat, y0 = y - drop - 0.06 + (drop * i) / 3;
        surf(S, 1, 4, (j) => (j ? [e, y0 + drop * 0.12] : [e - r * 0.065 * flat, y0]));
        surf(K, 1, 4, (j) => [e, y0 + drop * (j ? 0.334 : 0.12)]);
      }
      turn(Q, [[r * 0.98 * flat, baseH - drop - r * 0.1], [r * 0.98 * flat, baseH - drop]], 4);
      turn(K, [[r * flat, y - 0.06], [R * flat, y - 0.06], [R * flat, y + 0.05], [0, y + 0.05]], 4);
      turn(K, [[R * 0.985 * flat, y + 0.05], [R * 0.985 * flat, y + ph], [(R * 0.985 - 0.1) * flat, y + ph], [(R * 0.985 - 0.1) * flat, y + 0.05]], 4);
    }
    // stage 2: eight sides, a slender keel-arched niche in each, an engaged column at every corner
    {
      const y = baseH, H = octH - drop, f8 = 2 * ro * Math.tan(Math.PI / 8);
      turn(T, [[ro * 1.07 * oct, y], [ro * 1.07 * oct, y + r * 0.22], [ro * oct, y + r * 0.3], [ro * oct, y + octH]], 8);
      const A = archOver(f8 * 0.52, H * 0.56, { shape: 'keel' });
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * TAU, f = frame([Math.sin(a) * ro, y, Math.cos(a) * ro], a);
        // a raised frame round the niche, and the niche itself: dark where there is a window, else a shadowed recess
        const out = openingOutline(archOver(f8 * 0.74, H * 0.68, { shape: 'keel' }), 0, H * 0.2);
        tflat(K, f, out, 0.035);
        tflat(k % 2 ? S : D, f, openingOutline(A, 0, H * 0.24), 0.05);
        const c = ((k + 0.5) / 8) * TAU, e = ro * oct * 0.985;
        turn(T, [[r * 0.07, H * 0.12], [r * 0.055, H * 0.94]], 4, Math.sin(c) * e, Math.cos(c) * e, y);
      }
      gallery(K, S, ro * 1.02, r * 1.02, y + octH, drop * 0.92, ph, 16, 3);
    }
    // stage 3: round, its surface cut in zigzags
    {
      const y = baseH + octH, H = rndH - drop * 0.8, segs = 16, n = 4;
      turn(T, [[rr * 1.1, y], [rr * 1.1, y + r * 0.16], [rr, y + r * 0.2], [rr * 0.95, y + rndH]], segs);
      for (let i = 0; i < n; i++) {
        const y0 = y + H * (0.24 + (0.62 * i) / n), dy = (H * 0.62) / n;
        surf(Z, 1, segs, (j, k) => [rr * 1.025, y0 + (k % 2 ? dy * 0.42 : 0) + (j ? dy * 0.4 : 0)]);
      }
      gallery(K, S, rr * 0.98, r * 0.86, y + rndH, drop * 0.75, ph * 0.9, 16, 3);
    }
    // the crown: eight slender columns, a ring of stalactites, and the bulb
    {
      const y = baseH + octH + rndH, hc = crown * 0.42, e = rk * 0.84;
      for (let k = 0; k < 8; k++) {
        const a = ((k + 0.5) / 8) * TAU;
        turn(T, [[r * 0.075, 0], [r * 0.055, hc * 0.12], [r * 0.055, hc * 0.86], [r * 0.085, hc]], 5, Math.sin(a) * e, Math.cos(a) * e, y);
      }
      turn(K, [[0, y + hc], [rk, y + hc], [rk * 1.02, y + hc + crown * 0.03]], 16);
      stalactites(K, S, rk, rk * 1.22, y + hc + crown * 0.13, crown * 0.1, 2, 16);
      turn(K, [[rk * 1.22, y + hc + crown * 0.13], [rk * 1.22, y + hc + crown * 0.155], [rk * 0.4, y + hc + crown * 0.17]], 16);
      // a pear-shaped bulb on a narrow neck
      const yb = y + hc + crown * 0.165, hb = h - yb;
      const pr: V2[] = [[0.5, 0], [0.52, 0.08], [0.78, 0.22], [0.92, 0.38], [0.88, 0.54], [0.66, 0.7], [0.36, 0.84], [0.14, 0.94], [0, 1]];
      turn(C, scaled(pr, Math.min(rk, hb * 0.52), hb), 12, 0, 0, yb);
      const fin = o.finial ?? 'crescent';
      if (fin !== 'none') finialT(F, fin, 0, 0, h - 0.04, r * 0.95, r * 0.16, r < 1);
    }
  } else {
    // ---- the Ottoman pencil: a low square base, a sloping shoulder, a plain many-sided shaft and a lead cone
    const cone = h * 0.19, sh = r * 0.9, segs = o.segs ?? 12;
    const rs = r * 0.66, rt = rs * (o.taper ?? 0.88), y0 = baseH + sh, y1 = h - cone;
    const rAt = (y: number) => rs + (rt - rs) * ((y - y0) / (y1 - y0));
    turn(Q, [[r * flat, 0], [r * flat, baseH - 0.12], [r * 1.05 * flat, baseH - 0.1], [r * 1.05 * flat, baseH], [r * flat, baseH]], 4);
    door();
    // the shoulder: the corners of the square cut away in long triangles
    for (let k = 0; k < segs; k++) {
      const a0 = ((k + 0.5) / segs) * TAU, a1 = ((k + 1.5) / segs) * TAU;
      const sq = (a: number): V => {
        const s = Math.sin(a), c = Math.cos(a), e = r / Math.max(Math.abs(s), Math.abs(c));
        return [s * e, baseH, c * e];
      };
      const rd = (a: number): V => [Math.sin(a) * rs * 1.05, y0, Math.cos(a) * rs * 1.05];
      T.quad(sq(a0), sq(a1), rd(a1), rd(a0));
      // the corner of the square itself
      const corner = Math.floor((a0 + Math.PI / 4) / (Math.PI / 2)) !== Math.floor((a1 + Math.PI / 4) / (Math.PI / 2));
      if (corner) {
        const c = Math.PI / 4 + (Math.PI / 2) * Math.floor((a1 + Math.PI / 4) / (Math.PI / 2)) - Math.PI / 2;
        if (c > a0 + 1e-4 && c < a1 - 1e-4) T.tri(sq(a0), sq(c), sq(a1));
      }
    }
    turn(T, [[rs * 1.05, y0], [rs * 1.05, y0 + r * 0.12], [rs, y0 + r * 0.16], [rt, y1]], segs);
    const nb = o.balconies ?? 1;
    for (let i = 0; i < nb; i++) {
      const y = y0 + (y1 - y0) * (nb === 1 ? 0.72 : 0.46 + (0.34 * i) / (nb - 1)), a = rAt(y), R = a * 1.55;
      gallery(K, S, a, R, y, a * 0.7, Math.min(0.95, r * 0.6), segs % 2 ? segs + 1 : segs, 3);
    }
    if (o.bands !== undefined) for (const v of [0.3, 0.92]) {
      const y = y0 + (y1 - y0) * v, a = rAt(y);
      turn(B, [[a * 1.03, 0], [a * 1.03, r * 0.16]], segs, 0, 0, y);
    }
    turn(T, [[rt, y1 - r * 0.24], [rt * 1.12, y1 - r * 0.14], [rt * 1.12, y1]], segs);
    turn(C, [[0, y1 - 0.01], [rt * 1.2, y1 - 0.01], [rt * 1.12, y1 + cone * 0.04], [0, h]], segs);
    const fin = o.finial ?? 'crescent';
    if (fin !== 'none') finialT(F, fin, 0, 0, h - 0.06, r * 0.9, r * 0.12, true);
  }
  put(b, Q, o.baseColor ?? color, o);
  put(b, T, color, o);
  put(b, B, (form === 'mamluk' ? o.stripes : o.bands) ?? tint(color, 0.05), o);
  put(b, Z, o.bands ?? tint(color, -0.07), o);
  put(b, K, bal ?? (form === 'fatimid' ? P.palmLog : tint(color, 0.03)), o);
  put(b, S, bal === undefined ? dark : tint(bal, -0.09), o);
  put(b, C, o.capColor ?? (form === 'ottoman' ? P.lead : color), o);
  put(b, D, tint(color, -0.38), { ...o, jitter: false });
  put(b, F, o.finialColor ?? P.bronze, o);
}

/**
 * The square stone minaret of Syria and Palestine (`form: 'square'`): storeys marked by mouldings, pointed
 * niches and paired windows in each face, buttresses at the lower corners, a gallery and a small lantern.
 */
export function squareMinaret(b: Builder, r: number, h: number, color: number, o: MinaretOpts) {
  const T = new Tris(), S = new Tris(), K = new Tris(), D = new Tris(), C = new Tris(), F = new Tris(), J = new Tris(), B = new Tris();
  const lan = Math.min(h * 0.17, r * 1.5), body = h - lan, n = o.storeys ?? Math.max(2, Math.round(body / 5)), sh = body / n, sq = Math.SQRT2, taper = o.taper ?? 0.94;
  const rAt = (y: number) => r * (1 + (taper - 1) * (y / body)), nb = o.buttress ?? (n >= 4 ? 2 : 0), m = o.niches ?? (r > 1.9 ? 3 : 1);
  turn(T, [[rAt(0) * sq, 0], [rAt(body) * sq, body]], 4);
  for (let i = 0; i < n; i++) {
    const y = i * sh, rr = rAt(y + sh * 0.5), foot = i === 0 ? sh * 0.34 : sh * 0.14;
    // the moulding at the top of the storey
    if (i + 1 < n) { const e = rAt(y + sh), g = r * 0.045; turn(K, [[e * sq, y + sh - g * 2.4], [(e + g) * sq, y + sh - g], [(e + g) * sq, y + sh + g * 0.4], [e * sq, y + sh + g * 1.3]], 4); }
    for (let k = 0; k < 4; k++) {
      const f = frame([0, y, 0], (k * Math.PI) / 2), span = rr * (i < nb ? 1.52 : 1.76), w = span / m, up = (v: number) => rAt(y + v);
      if (o.stripes !== undefined) { const hw = rr; courses(B, (u, v, z) => f(u, v, up(v) + z), hw, 0, sh, 0.45, 0.012); }
      if (i === 0 && k === 0) {
        // the door, a pointed arch in a raised frame
        const A = archOver(Math.min(1.1, r * 0.5), Math.min(2.3, sh * 0.6), { shape: 'pointed' });
        tflat(K, (u, v, z) => f(u, v, up(v) + z), openingOutline(archOver(A.a * 2 + 0.5, A.ys + A.rise + 0.35, { shape: 'pointed' }), 0, 0), 0.05);
        tflat(D, (u, v, z) => f(u, v, up(v) + z), openingOutline(A, 0, 0), 0.07);
        continue;
      }
      for (let q = 0; q < m; q++) {
        const cx = (q - (m - 1) / 2) * w, nw = w * 0.66, nh = sh - foot - sh * 0.16, p = (u: number, v: number, z: number): V => f(cx + u, v, up(v) + z);
        // a niche: a raised pointed surround, a shaded field, and in the middle ones a pair of windows on a colonnette
        const A = archOver(nw, nh, { shape: 'pointed', rise: nw * 0.62 }), O = archOver(nw + w * 0.2, nh + w * 0.12, { shape: 'pointed', rise: (nw + w * 0.2) * 0.62 });
        const outer = openingOutline(O, 0, foot - 0.02), inner = openingOutline(A, 0, foot);
        for (let j = 0; j + 1 < outer.length && j + 1 < inner.length; j++) {
          K.quad(p(...outer[j], 0.09), p(...outer[j + 1], 0.09), p(...inner[j + 1], 0.09), p(...inner[j], 0.09));
          K.quad(p(...outer[j], 0), p(...outer[j + 1], 0), p(...outer[j + 1], 0.09), p(...outer[j], 0.09));
          K.quad(p(...inner[j], 0.015), p(...inner[j + 1], 0.015), p(...inner[j + 1], 0.09), p(...inner[j], 0.09));
        }
        tflat(S, p, inner, 0.015);
        const pair = m === 1 || q === (m - 1) / 2;
        if (!pair && i < nb) continue;
        const ww = pair ? nw * 0.36 : nw * 0.34, wh = nh * (pair ? 0.46 : 0.34), y0 = foot + nh * 0.2;
        for (const s of pair ? [1, -1] : [0]) tflat(D, p, openingOutline(archOver(ww, wh, { shape: 'pointed' }), s * ww * 0.62, y0), 0.03);
        if (pair) tbox(K, p, -ww * 0.09, ww * 0.09, y0, y0 + wh * 0.74, 0.02, 0.085, false, false);
      }
      if (i < nb) {
        // buttresses clasp the corners and end in a slope
        const e = rAt(y), bw = r * 0.24, pr = r * 0.1, yt = i === nb - 1 ? sh * 0.86 : sh;
        for (const s of [1, -1]) {
          const x0 = s > 0 ? e - bw : -e - pr, x1 = s > 0 ? e + pr : -e + bw;
          tbox(J, f, x0, x1, 0, yt, e * 0.9, e + pr, false, false);
          if (i === nb - 1) J.quad(f(x0, yt, e + pr), f(x1, yt, e + pr), f(x1, yt + pr * 2.4, e * 0.94), f(x0, yt + pr * 2.4, e * 0.94));
        }
      }
    }
  }
  // the gallery on two rows of brackets, and its parapet
  const e = rAt(body), out = r * 0.26, ph = Math.min(1, r * 0.45);
  for (let i = 0; i < 2; i++) { const a = e + (out * (i + 0.6)) / 2.2, y = body - out * (1.1 - i * 0.5); surf(S, 1, 4, (j) => (j ? [a * sq, y] : [e * sq, y - out * 0.25])); surf(K, 1, 4, (j) => [a * sq, j ? y + out * 0.5 : y]); }
  turn(K, [[e * sq, body - 0.1], [(e + out) * sq, body - 0.1], [(e + out) * sq, body + 0.06], [0, body + 0.06]], 4);
  turn(K, [[(e + out) * sq, body + 0.06], [(e + out) * sq, body + ph], [(e + out - 0.16) * sq, body + ph], [(e + out - 0.16) * sq, body + 0.06]], 4);
  // the lantern: eight sides with dark arches, a moulding and a low dome
  const rl = r * 0.5, oct = 1 / Math.cos(Math.PI / 8), lh = lan * 0.62, face = 2 * rl * Math.tan(Math.PI / 8);
  turn(T, [[rl * oct, body], [rl * oct, body + lh]], 8);
  turn(K, [[rl * oct, body + lh - 0.04], [rl * 1.14 * oct, body + lh + 0.08], [rl * 1.14 * oct, body + lh + 0.2], [0, body + lh + 0.2]], 8);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; tflat(D, frame([Math.sin(a) * rl, body, Math.cos(a) * rl], a), openingOutline(archOver(face * 0.5, lh * 0.72, { shape: 'pointed' }), 0, 0.1), 0.025); }
  const sec = scaled(domeSection('hemisphere', 0.9, 0, 5), rl * 1.02, rl * 1.02);
  surf(C, sec.length - 1, 12, (i) => sec[i], 0, 0, body + lh + 0.2);
  if (o.finial && o.finial !== 'none') finialT(F, o.finial, 0, 0, body + lh + 0.2 + rl * 0.9, r * 0.6, r * 0.12, true);
  put(b, T, color, o);
  put(b, S, tint(color, -0.1), o);
  put(b, B, o.stripes ?? color, o);
  put(b, K, o.bands ?? tint(color, 0.05), o);
  put(b, J, o.baseColor ?? tint(color, 0.02), o);
  put(b, D, tint(color, -0.45), { ...o, jitter: false });
  put(b, C, o.capColor ?? tint(color, 0.05), o);
  put(b, F, o.finialColor ?? P.gold, o);
}
