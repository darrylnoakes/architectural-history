import { P, tint, type Builder } from '@ah/kit';
import { Bag, J, PITCH, XE, ZF } from './shared';

/**
 * The unmatched marble columns of the later fifth century before the arches, each tied back to the front by a beam. `at` lists the
 * piers they stand before, 1 to 5 from the east (-X). `beam` joins them along the front.
 */
export function lateColumns(b: Builder, at: number[], beam: boolean): void {
  const z = ZF + 0.55 + 1.3, top = 4.0, M = new Bag();
  const kinds = [P.marble, 0xb9b8b4, 0xd8cdb8, 0x9fa79c, 0xe3ddd0];
  for (const k of at) {
    const x = -XE + k * PITCH, r = [0.25, 0.23, 0.28, 0.24, 0.22][k - 1], c = kinds[k - 1];
    // bases of different heights make up the lengths of the shafts
    const base = [0.3, 0.52, 0.24, 0.44, 0.36][k - 1], cap = 0.5;
    b.box(r * 2.9, base * 0.55, r * 2.9, tint(P.marble, -0.04 * (k % 3)), { at: [x, 0.05, z], ...J });
    b.cyl(r * 1.35, base * 0.45, P.marble, { at: [x, 0.05 + base * 0.55, z], rTop: r * 1.08, segs: 10, ...J });
    b.cyl(r, top - cap - base - 0.05, c, { at: [x, base + 0.05, z], rTop: r * 0.86, segs: 10, ...J });
    // a leafy capital, simplified
    b.lathe([[r * 0.9, 0], [r * 1.25, cap * 0.36], [r * 1.02, cap * 0.4], [r * 1.5, cap * 0.8]], tint(P.marble, -0.03), { at: [x, top - cap, z], segs: 8, ...J });
    M.box([x - r * 1.5, x + r * 1.5, top - cap * 0.2, top, z - r * 1.5, z + r * 1.5]);
    // the beam back to the wall, its end leaning forward
    M.box([x - 0.24, x + 0.24, top, top + 0.55, ZF + 0.6, z + 0.2]);
    M.quad([x - 0.24, top, z + 0.2], [x + 0.24, top, z + 0.2], [x + 0.24, top + 0.55, z + 0.52], [x - 0.24, top + 0.55, z + 0.52]);
    M.quad([x - 0.24, top + 0.55, z + 0.2], [x + 0.24, top + 0.55, z + 0.2], [x + 0.24, top + 0.55, z + 0.52], [x - 0.24, top + 0.55, z + 0.52]);
    for (const s of [1, -1]) M.tri([x + s * 0.24, top, z + 0.2], [x + s * 0.24, top + 0.55, z + 0.2], [x + s * 0.24, top + 0.55, z + 0.52]);
    b.collider(0.6, 0.6, { at: [x, 0, z] });
  }
  if (beam) M.box([-XE + PITCH - 0.4, XE - PITCH + 0.4, top + 0.55, top + 0.95, z - 0.25, z + 0.28]);
  M.put(b, tint(P.marble, -0.02));
}
