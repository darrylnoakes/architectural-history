import { P, datePalm, mix, tint, type BuildingDef, type Builder } from '@ah/kit';
import { cross, flatArch, smallDome } from './shared';

export const cathedral: BuildingDef = {
  id: 'cathedral',
  name: 'The new cathedral',
  style: 'Eclectic classical Coptic',
  date: 'c. AD 1905',
  summary:
    'A bishop’s church that means to be seen. Two bell towers stand on a street front with pilasters, a pediment and a round-arched porch, the nave has high windows, and one large dome rises over the crossing. It is built of fired brick under pale plaster, in the manner Greek and Italian builders had brought up the river. ' +
    'Coptic landowners and officials paid, and restrictions had eased since the reforms of the 1850s. ' +
    'American Presbyterians had opened churches and schools in the towns of Upper Egypt since the 1860s, Catholic friars had worked there for longer, and Copts answered with schools of their own: here a church school shares the ground with the bishop’s rooms.',
  materials: ['fired brick', 'painted lime plaster', 'limestone steps and trim', 'rolled iron beams and railings', 'window glass and timber shutters'],
  modelledOn:
    'No one building. Churches of about this date with paired bell towers and mixed European details stand in several towns of Upper Egypt, but few are well documented in print, so none is named here.',
  influences: ['italian-builders'],
  revisions: [
    { year: 1965, note: 'Electric crosses now light the towers, and a concrete hall with a roof terrace has been built behind the school for classes and weddings.' },
  ],
  lookFor: [
    { label: 'Twin bell towers', note: 'Square, in three stages, each with a small dome. No earlier church in the town showed itself like this.', at: [-10.2, 15.8, 17.3] },
    { label: 'Pediment and pilasters', note: 'A triangular gable on flat columns: the classical front of a European church, done in plaster over brick.', at: [-4.7, 12.7, 16.4] },
    { label: 'Clerestory', note: 'A row of windows above the aisle roofs that lights the nave from high up.', at: [-0.7, 9.6, 3] },
    { label: 'Dome on a drum', note: 'The ring of windows under it is a Byzantine idea, perhaps brought back by Greek builders. It stands over the place before the altar.', at: [-4.7, 16.8, -7.6] },
    { label: 'Church school', note: 'Classrooms below, the bishop’s rooms above. Boys’ and girls’ schools were a chief concern of Coptic reformers of the time.', at: [8.3, 6.8, 9.2] },
  ],
  build(b) {
    const wall = b.pick([P.khedivalOchre, mix(P.khedivalOchre, P.stuccoIvory, 0.45), P.stuccoIvory]), trim = tint(P.stuccoIvory, 0.03), shade = tint(wall, -0.05);
    const X = -4.7, nave = 7.2, full = 14.6, zb = -18.3, zf = 14, L = zf - zb, aisle = 5.6, top = 10.6;
    const glass = P.windowDark;
    // ---- nave and aisles
    b.box(full, aisle, L, wall, { at: [X, 0, (zf + zb) / 2] });
    b.box(nave, top, L, wall, { at: [X, 0, (zf + zb) / 2] });
    b.box(full + 0.2, 0.7, L + 0.2, P.limestone, { at: [X, 0, (zf + zb) / 2] });
    b.box(full + 0.3, 0.35, L + 0.3, trim, { at: [X, aisle - 0.05, (zf + zb) / 2] });
    b.gable(nave, L, 1.9, P.terracotta, { at: [X, top, (zf + zb) / 2], ridge: 'z', overhang: 0.35, wall, thick: 0.15 });
    b.box(nave + 0.35, 0.3, L + 0.1, trim, { at: [X, top - 0.35, (zf + zb) / 2] });
    b.sym((s) => {
      for (let i = 0; i < 7; i++) {
        const z = zf - 5.8 - i * 4.1;
        if (z > zb + 1) {
          flatArch(b, 1.3, 3, [X + s * full / 2, 1.5, z], s * Math.PI / 2, { frame: trim });
          b.box(0.28, aisle - 0.7, 0.7, shade, { at: [X + s * (full / 2 + 0.1), 0.7, z + 2.05] });
        }
        if (Math.abs(z + 7.6) > 4) flatArch(b, 1.1, 2.1, [X + s * nave / 2, 7.4, z], s * Math.PI / 2, { frame: trim });
      }
    });
    // ---- the crossing: short arms, drum and dome
    const zc = -7.6;
    b.box(full + 1.2, top - 0.6, 7.6, wall, { at: [X, 0, zc] });
    b.gable(full + 1.2, 7.6, 1.8, P.terracotta, { at: [X, top - 0.6, zc], overhang: 0.25, wall, thick: 0.15 });
    b.sym((s) => {
      b.window(2.2, 4.4, { at: [X + s * (full / 2 + 0.6), 4, zc], facing: s > 0 ? '+x' : '-x', shape: 'round', frame: trim, glass, bars: [2, 3] });
      b.panel(1.5, 2.6, P.cedarMast, { at: [X + s * (full / 2 + 0.6), 0, zc], facing: s > 0 ? '+x' : '-x', depth: 0.08 });
    });
    b.box(7.8, 3.0, 7.8, wall, { at: [X, top - 0.6, zc] });
    b.box(8.1, 0.3, 8.1, trim, { at: [X, top + 2.4, zc] });
    b.cyl(3.65, 2.5, wall, { at: [X, top + 2.7, zc], segs: 16 });
    for (let i = 0; i < 8; i++) {
      const a = (i + 0.5) * (Math.PI / 4);
      flatArch(b, 0.85, 1.6, [X + Math.sin(a) * 3.62, top + 3.2, zc + Math.cos(a) * 3.62], a, { frame: trim, edge: 0.12 });
    }
    b.cyl(3.9, 0.3, trim, { at: [X, top + 5.2, zc], segs: 16 });
    smallDome(b, 3.65, 3.3, P.limewash, [X, top + 5.5, zc], 18, 6);
    b.cyl(0.42, 1.0, trim, { at: [X, top + 8.7, zc], segs: 8 });
    cross(b, 1.5, P.iron, [X, top + 9.7, zc]);
    // ---- the three apses at the back
    for (const [x, r, h] of [[0, 2.8, 7.4], [-5.4, 1.5, 4.8], [5.4, 1.5, 4.8]] as const) {
      b.lathe([[r, 0], [r, h], [r * 0.9, h + r * 0.35], [r * 0.5, h + r * 0.62], [0, h + r * 0.72]], wall, { at: [X + x, 0, zb], start: Math.PI / 2, sweep: Math.PI, segs: 10 });
      b.panel(0.6, 1.5, glass, { at: [X + x, h * 0.5, zb - r + 0.06], facing: '-z', shape: 'round', depth: 0.06 });
    }

    // ---- the front: porch, pediment, two towers
    const fz = zf + 2;
    b.box(nave + 0.4, top + 0.9, 2.2, wall, { at: [X, 0, zf + 0.9] });
    for (const x of [-3.4, -1.35, 1.35, 3.4]) {
      b.box(0.55, top - 0.6, 0.22, trim, { at: [X + x, 0.7, fz + 0.1] });
      b.box(0.8, 0.45, 0.36, trim, { at: [X + x, top - 0.5, fz + 0.13] });
    }
    b.box(nave + 0.8, 0.55, 2.6, trim, { at: [X, top, zf + 0.95] });
    b.extrude([[-4.1, 0], [4.1, 0], [0, 2.3]], 2.4, trim, { at: [X, top + 0.55, zf + 0.95] });
    b.extrude([[-3.3, 0.22], [3.3, 0.22], [0, 2.02]], 0.1, wall, { at: [X, top + 0.6, fz + 0.18] });
    b.window(2, 2, { at: [X, 6.9, fz], shape: 'circle', frame: trim, glass });
    for (const x of [-2.38, 2.38]) b.window(0.95, 2.6, { at: [X + x, 5.9, fz], shape: 'round', frame: trim, glass });
    // the porch, three arches under a balcony
    b.archWall(7, 4.6, 0.5, wall, { at: [X, 0.6, fz + 2.4], openings: 3, openW: 1.6, openH: 3.6 });
    b.sym((s) => b.archWall(2.2, 4.6, 0.5, wall, { at: [X + s * 3.25, 0.6, fz + 1.1], facing: '+x', openings: 1, openW: 1.3, openH: 3.4 }));
    b.box(7.4, 0.32, 3, trim, { at: [X, 5.2, fz + 1.3] });
    b.box(7.2, 0.6, 2.8, P.limestone, { at: [X, 0, fz + 1.25] });
    b.stairs(6, 0.6, 1.2, 4, P.limestone, { at: [X, 0, fz + 3.2] });
    for (const x of [-2.33, 0, 2.33]) b.panel(x ? 1.1 : 1.5, x ? 2.6 : 3, P.cedarMast, { at: [X + x, 0.6, fz], shape: 'round', depth: 0.1 });
    b.box(0.3, 0.45, 0.3, P.windowLit, { at: [X, 4.1, fz + 1.4], jitter: false });
    b.light([X, 0.62, fz + 2], 4.5, 0xffd9a0);
    b.sym((s) => tower(b, X + s * 5.55, zf + 1.35, wall, trim));

    // ---- the school with the bishop's rooms over it, facing the forecourt from the side
    const sx = 8.3, sd = 15, sz = 5.5, sw = 7.4, y2 = 4.3, ph = 8.4;
    b.box(sw, ph, sd, shade, { at: [sx, 0, sz] });
    b.box(sw + 0.1, 0.6, sd + 0.1, P.limestone, { at: [sx, 0, sz] });
    b.box(sw + 0.25, 0.25, sd + 0.25, trim, { at: [sx, y2 - 0.15, sz] });
    b.box(sw + 0.5, 0.35, sd + 0.5, trim, { at: [sx, ph, sz] });
    b.sym((s) => {
      b.box(0.25, 0.7, sd + 0.2, wall, { at: [sx + s * (sw / 2), ph + 0.35, sz] });
      b.box(sw, 0.7, 0.25, wall, { at: [sx, ph + 0.35, sz + s * (sd / 2)] });
    });
    const shutter = (x: number, y: number, z: number, f: '+z' | '-z' | '+x' | '-x', h: number) => {
      const a = { '+z': 0, '-z': Math.PI, '+x': Math.PI / 2, '-x': -Math.PI / 2 }[f];
      b.group({ at: [x, y, z], rotY: a }, () => {
        b.panel(1.0, h, glass, { depth: 0.03 });
        for (const s of [1, -1]) b.panel(0.52, h - 0.12, P.shutterGreenNile, { at: [s * 0.78, 0, 0], depth: 0.07 });
      });
    };
    for (const x of [-2.2, 2.2]) {
      shutter(sx + x, 1.3, sz + sd / 2, '+z', 2.1);
      shutter(sx + x, 5.1, sz + sd / 2, '+z', 2.1);
      shutter(sx + x, 5.1, sz - sd / 2, '-z', 2.1);
    }
    b.panel(1.4, 2.7, P.cedarMast, { at: [sx, 0.1, sz + sd / 2], shape: 'round', depth: 0.1 });
    b.box(2.6, 0.18, 1.1, trim, { at: [sx, y2 - 0.1, sz + sd / 2 + 0.5] });
    b.lattice(2.5, 0.85, P.iron, { at: [sx, y2 + 0.08, sz + sd / 2 + 0.98], pattern: 'bars', cells: [9, 1], backing: null });
    b.panel(1.1, 2.3, glass, { at: [sx, y2 + 0.1, sz + sd / 2], depth: 0.05 });
    for (let i = 0; i < 4; i++) for (const f of ['+x', '-x'] as const) for (const y of [1.3, 5.1]) shutter(sx + (f === '+x' ? 1 : -1) * sw / 2, y, sz - 5.4 + i * 3.6, f, 2.1);

    // ---- grounds: the iron railing on a low wall, a gate, palms, a bench
    b.box(25.6, 0.05, 43, tint(P.desertSand, 0.04), { at: [0, 0, 0], jitter: false });
    const rail = (len: number, x: number, z: number, side: boolean) => {
      b.box(side ? 0.35 : len, 0.7, side ? len : 0.35, P.limestone, { at: [x, 0, z] });
      const n = Math.round(len / 3);
      for (let i = 0; i <= n; i++) {
        const u = -len / 2 + (len * i) / n;
        b.box(0.4, 1.9, 0.4, trim, { at: [x + (side ? 0 : u), 0, z + (side ? u : 0)] });
      }
      for (const y of [1.0, 1.65]) b.box(side ? 0.05 : len, 0.05, side ? len : 0.05, P.iron, { at: [x, y, z] });
      if (!side) for (let i = 0; i < len / 0.75; i++) b.box(0.04, 1, 0.04, P.iron, { at: [x - len / 2 + i * 0.75, 0.7, z], jitter: false });
    };
    rail(6, -9.7, 21.5, false);
    rail(15, 5.2, 21.5, false);
    rail(42.6, -12.75, 0.2, true);
    rail(42.6, 12.75, 0.2, true);
    b.box(25.6, 2.4, 0.35, shade, { at: [0, 0, -21.4] });
    for (const x of [-6.7, -2.3]) {
      b.box(0.8, 3, 0.8, trim, { at: [x, 0, 21.5] });
      b.pyramid(1, 1, 0.5, trim, { at: [x, 3, 21.5] });
    }
    b.sym((s) => b.lattice(1.75, 2.2, P.iron, { at: [-4.5 + s * 1.0, 0.1, 21.5], pattern: 'bars', cells: [7, 1], backing: null }));
    datePalm(b, 8, [3.6, 0, 17.4]);
    datePalm(b, 7.4, [10.6, 0, 18]);
    b.tree(1.5, { kind: 'bush', at: [7, 0, 18.6] });
    b.box(2, 0.45, 0.5, P.limestone, { at: [7.4, 0, 15] });

    // ---- 1965
    if (b.since(1965)) {
      b.box(7.2, 3.9, 14, P.concreteWhite, { at: [8.4, 0, -10.6], jitter: false });
      b.box(7.6, 0.3, 14.4, P.concrete, { at: [8.4, 3.9, -10.6], jitter: false });
      for (const z of [-15.6, -12.3, -9, -5.7]) for (const s of [1, -1]) b.panel(2.4, 1.3, glass, { at: [8.4 + s * 3.6, 1.5, z], facing: s > 0 ? '+x' : '-x', depth: 0.04 });
      for (const s of [1, -1]) {
        b.box(0.08, 0.9, 14.2, P.iron, { at: [8.4 + s * 3.7, 4.2, -10.6], jitter: false });
        cross(b, 1.5, P.neonBlue, [X + s * 5.55, 20.35, zf + 1.35]);
      }
      b.collider(7.2, 14, { at: [8.4, 0, -10.6] });
    } else b.sym((s) => cross(b, 1.3, P.iron, [X + s * 5.55, 20.35, zf + 1.35]));

    b.collider(full + 1.4, L + 4, { at: [X, 0, (zf + zb) / 2] });
    b.collider(sw, sd, { at: [sx, 0, sz] });
    b.collider(6, 0.4, { at: [-9.7, 0, 21.5] });
    b.collider(15, 0.4, { at: [5.2, 0, 21.5] });
    b.sym((s) => b.collider(0.4, 42.6, { at: [s * 12.75, 0, 0.2] }));
    b.collider(25.6, 0.4, { at: [0, 0, -21.4] });
  },
};

/** A square tower in three stages: solid, louvred, and an open belfry under a dome. */
function tower(b: Builder, x: number, z: number, wall: number, trim: number): void {
  const turn = (f: string) => ({ '+z': 0, '-z': Math.PI, '+x': Math.PI / 2, '-x': -Math.PI / 2 })[f]!;
  const w = 3.6;
  b.box(w, 11, w, wall, { at: [x, 0, z] });
  b.box(w + 0.2, 0.7, w + 0.2, P.limestone, { at: [x, 0, z] });
  for (const y of [5.5, 10.9, 14.2]) b.box(w + (y > 14 ? 0.1 : 0.4), 0.3, w + (y > 14 ? 0.1 : 0.4), trim, { at: [x, y, z] });
  b.box(3.3, 3.2, 3.3, wall, { at: [x, 11.2, z] });
  const out = x < -4.7 ? '-x' : '+x';
  for (const f of ['+z', out] as const) {
    const d = f === '+z' ? [0, w / 2] : [(f === '+x' ? 1 : -1) * w / 2, 0];
    flatArch(b, 1, 2.6, [x + d[0], 1.7, z + d[1]], turn(f), { frame: trim });
    flatArch(b, 1, 2.8, [x + d[0], 6.9, z + d[1]], turn(f), { frame: trim });
  }
  for (const [f, dx, dz] of [['+z', 0, 1], ['-z', 0, -1], ['+x', 1, 0], ['-x', -1, 0]] as const) {
    flatArch(b, 1.3, 2.2, [x + dx * 1.65, 11.7, z + dz * 1.65], turn(f), { frame: trim, glass: tint(P.cedarMast, -0.05) });
    b.archWall(2.9, 2.9, 0.4, wall, { at: [x + dx * 1.25, 14.5, z + dz * 1.25], facing: f, openings: 1, openW: 1.5, openH: 2.3 });
  }
  b.cyl(0.5, 0.75, P.bronze, { at: [x, 15.5, z], rTop: 0.2, segs: 8 });
  b.box(3.2, 0.3, 3.2, trim, { at: [x, 17.4, z] });
  b.cyl(1.5, 0.6, wall, { at: [x, 17.7, z], segs: 8, rotY: Math.PI / 8 });
  smallDome(b, 1.4, 1.75, P.limewash, [x, 18.3, z], 12, 5);
  b.cyl(0.16, 0.4, trim, { at: [x, 20, z], segs: 6 });
}
