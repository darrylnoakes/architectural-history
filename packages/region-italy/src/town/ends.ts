import { P, mix, type SiteProp } from '@ah/kit';
import { plots } from '../plots';
import { block, stays } from './sizes';
import { Layers, frame } from './small';
import { spans } from './taken';
import { ground } from './works';

/*
 * The row houses of the plan are built between party walls, which are blank. Where one stands at a corner, with no
 * neighbour at its side, its owner opens windows in that wall. They are put on here, for as long as the side is free.
 */
interface End {
  /** Where the wall is, and how far it runs from back to front. */
  x: number;
  z: [number, number];
  /** Sills, from the ground up. */
  rows: number[];
  cols: number;
  h: number;
  trim: number;
  shutters?: number;
}
const ENDS: Record<string, End> = {
  'casa-a-schiera': { x: 6.8, z: [-1, 8.2], rows: [1.3, 4.5, 7.5], cols: 2, h: 1.25, trim: P.pietraForte },
  'renaissance-house': { x: 6.8, z: [-1, 7.4], rows: [1.6, 4.9, 8.1], cols: 2, h: 1.45, trim: P.pietraSerena },
  'baroque-townhouse': { x: 6.8, z: [-1, 7.4], rows: [1.6, 4.9, 8], cols: 3, h: 1.55, trim: P.travertine, shutters: 0x4f6b52 },
};
const dark = mix(P.windowDark, 0x35506a, 0.2);

export const endProps: SiteProp[] = plots.flatMap((p): SiteProp[] => stays(p).flatMap((s): SiteProp[] => {
  const e = ENDS[s.stage];
  if (!e) return [];
  return ([1, -1] as const).flatMap((side): SiteProp[] => {
    const o = side * (e.x + 1.15);
    const at = block(p.x + Math.cos(p.rotY) * o + Math.sin(p.rotY) * 3, p.z - Math.sin(p.rotY) * o + Math.cos(p.rotY) * 3, 1.2, 6, p.rotY);
    return spans(at, s.from, Math.min(s.to, 2026), 0, ['road', 'square', 'garden', 'thing', 'wall']).filter(([a, c]) => c - a > 20).map(([since, c]): SiteProp => ({
      id: `side-windows-${p.id}-${side > 0 ? 'right' : 'left'}-${since}`,
      since,
      until: c >= 2026 ? undefined : c,
      build(b) {
        const L = new Layers();
        const f = frame(p.x, ground(p.x, p.z), p.z, p.rotY);
        const sheet = (color: number, z0: number, z1: number, y0: number, y1: number, out: number) => {
          const x = side * (e.x + out);
          const [a, d] = side > 0 ? [z1, z0] : [z0, z1];
          L.of(color).quad(f(x, y0, a), f(x, y0, d), f(x, y1, d), f(x, y1, a));
        };
        const wide = (e.z[1] - e.z[0]) / e.cols;
        e.rows.forEach((y, i) => {
          for (let j = 0; j < e.cols; j++) {
            const z = e.z[0] + wide * (j + 0.5);
            const h = i ? e.h : e.h * 0.65;
            sheet(e.trim, z - 0.62, z + 0.62, y - 0.16, y + h + 0.16, 0.03);
            sheet(dark, z - 0.46, z + 0.46, y, y + h, 0.045);
            if (!i) continue;
            sheet(P.plaster, z - 0.03, z + 0.03, y, y + h, 0.055);
            sheet(P.plaster, z - 0.46, z + 0.46, y + h * 0.6, y + h * 0.6 + 0.05, 0.055);
            if (e.shutters !== undefined) for (const t of [-1, 1]) sheet(e.shutters, z + t * 0.72 - 0.24, z + t * 0.72 + 0.24, y - 0.02, y + h + 0.02, 0.06);
          }
        });
        L.add(b);
      },
    }));
  });
}));
