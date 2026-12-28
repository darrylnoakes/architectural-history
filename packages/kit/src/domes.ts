import type { DomeFinial, DomeProfile } from './indian';
import { TAU, Tris, tprism, turn, type V2 } from './tris';

/** Dome sections, finials and balconies, shared by `indian.ts`, `egyptian.ts` and `minarets.ts`. Internal to the kit. */

/** The turned pot finial, in heights and radii of 1: pots stacked under a spike. */
export const KALASH: V2[] = [[0.75, 0], [0.8, 0.05], [0.36, 0.1], [0.82, 0.2], [1, 0.3], [0.8, 0.41], [0.34, 0.49], [0.5, 0.54], [0.3, 0.6], [0.44, 0.67], [0.28, 0.75], [0.08, 0.82], [0, 1]];
export const KALASH_LOW: V2[] = [[0.5, 0], [1, 0.26], [0.32, 0.48], [0.46, 0.62], [0, 1]];
/** The Mughal finial: an upturned lotus, a bead, a second and third bead and a long spike. */
export const LOTUS_SPIKE: V2[] = [[0.95, 0], [1, 0.05], [0.5, 0.11], [0.3, 0.18], [0.72, 0.27], [0.34, 0.37], [0.16, 0.42], [0.42, 0.5], [0.16, 0.57], [0.11, 0.62], [0.26, 0.68], [0.08, 0.75], [0, 1]];
export const LOTUS_LOW: V2[] = [[0.9, 0], [0.34, 0.16], [0.7, 0.28], [0.18, 0.46], [0.36, 0.56], [0, 1]];

export const scaled = (pr: V2[], r: number, h: number): V2[] => pr.map(([a, b]) => [a * r, b * h]);

/** The dome's section, foot to crown, as [radius, height] with a dome radius of 1. */
export function domeSection(profile: DomeProfile, rise: number, swell: number, rows: number): V2[] {
  const pr: V2[] = [];
  if (profile === 'bulb') {
    // out from the neck to the widest point, then over a full shoulder and up into the point
    const R = 1 + swell;
    const yb = rise * (0.2 + 0.32 * Math.min(0.4, swell));
    const lower = Math.max(2, Math.round(rows * 0.3));
    for (let i = 0; i <= lower; i++) {
      const t = (i / lower) * (Math.PI / 2);
      pr.push([1 + swell * Math.sin(t), yb * (1 - Math.cos(t))]);
    }
    // cubic: upright at the widest point, slightly hollow just below the tip
    const c1: V2 = [R, yb + (rise - yb) * 0.66], c2: V2 = [R * 0.36, yb + (rise - yb) * 0.8];
    const up = rows - lower;
    for (let i = 1; i <= up; i++) {
      const t = 1 - Math.pow(1 - i / up, 1.15), s = 1 - t;
      pr.push([s * s * s * R + 3 * s * s * t * c1[0] + 3 * s * t * t * c2[0], s * s * s * yb + 3 * s * s * t * c1[1] + 3 * s * t * t * c2[1] + t * t * t * rise]);
    }
    pr[pr.length - 1] = [0, rise];
    return pr;
  }
  if (profile === 'pointed' && rise > 1) {
    const R = (1 + rise * rise) / 2, phi = Math.atan2(rise, R - 1);
    for (let i = 0; i <= rows; i++) pr.push([1 - R + R * Math.cos((i / rows) * phi), R * Math.sin((i / rows) * phi)]);
  } else for (let i = 0; i <= rows; i++) pr.push([Math.cos((i / rows) * (Math.PI / 2)), rise * Math.sin((i / rows) * (Math.PI / 2))]);
  pr[pr.length - 1] = [0, rise];
  return pr;
}

export const DOME_RISE: Record<DomeProfile, number> = { hemisphere: 1, shallow: 0.55, pointed: 1.08, bulb: 1.5 };

/** A finial standing at y on the axis (cx, cz), `h` high, `rad` its widest radius. */
export function finialT(T: Tris, kind: DomeFinial, cx: number, cz: number, y: number, h: number, rad: number, low: boolean) {
  if (kind === 'none' || kind === 'harmika') return;
  if (kind === 'crescent') {
    turn(T, low ? [[rad * 0.5, 0], [rad * 0.8, h * 0.12], [rad * 0.14, h * 0.26], [rad * 0.12, h * 0.62]] : [[rad * 0.6, 0], [rad * 0.9, h * 0.1], [rad * 0.3, h * 0.2], [rad * 0.55, h * 0.29], [rad * 0.14, h * 0.38], [rad * 0.12, h * 0.62]], low ? 5 : 8, cx, cz, y);
    // a thin crescent standing on the pole, its horns up
    const R = h * 0.2, c = y + h * 0.8, pts: V2[] = [];
    const n = low ? 6 : 9;
    for (let i = 0; i <= n; i++) {
      const a = -2.35 + (4.7 * i) / n;
      pts.push([Math.sin(a) * R, -Math.cos(a) * R]);
    }
    for (let i = n - 1; i > 0; i--) {
      const a = -2.35 + (4.7 * i) / n;
      pts.push([Math.sin(a) * R * 0.76, -Math.cos(a) * R * 0.76 + R * 0.2]);
    }
    tprism(T, (u, v, w) => [cx + u, c + v, cz + w], pts, -h * 0.018, h * 0.018);
    return;
  }
  const pr = kind === 'kalash' ? (low ? KALASH_LOW : KALASH) : low ? LOTUS_LOW : LOTUS_SPIKE;
  turn(T, scaled(pr, rad, h), low ? 5 : 10, cx, cz, y);
}

/** A gallery round a shaft: its flaring underside, floor and parapet. */
export function balconyT(T: Tris, r: number, y: number, out: number, segs: number, ph: number) {
  const R = r + out;
  turn(T, [[r * 0.98, -out * 1.25], [r + out * 0.24, -out * 0.95], [r + out * 0.3, -out * 0.62], [r + out * 0.68, -out * 0.42], [r + out * 0.74, -out * 0.16], [R, -out * 0.1], [R, 0], [r * 0.9, 0]], segs, 0, 0, y);
  turn(T, [[R * 0.985, 0], [R * 0.985, ph], [R * 0.985 - 0.09, ph], [R * 0.985 - 0.09, 0]], segs, 0, 0, y);
}
