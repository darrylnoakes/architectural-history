import { P, tint, type BuildingDef, type Vec3 } from '@ah/kit';
import { Q, SHADE, basket, boxes, crowd, flats, floors, goods, mesh, person, pierced, type Box6, type Hole, type Trade } from './shared';

/*
 * Four blocks of shops round two passages that cross: one along the hall (z -4 to 0), one through its middle
 * (x -2.6 to 2.6). The building is 39 x 16 m, z -10 to 6, with a pavement in front of it.
 */
const X = 19.4, MX = 2.7, ZF = 6, ZP1 = 0.1, ZP0 = -4.1, ZB = -10, H = 4.9, Y0 = 0.25;
const N = 5, PW = (X - MX) / N; // shops to a block, 3.34 m each
const mid = (s: number, i: number): number => s * (MX + PW * (i + 0.5));

export const marketHall: BuildingDef = {
  id: 'market-hall',
  name: 'Municipal market hall',
  style: 'Neoclassical',
  date: '1889',
  summary:
    'After independence Greek towns moved their markets off the street into halls with a roof, a gate that could be locked, and fixed rents. The model is the market of Argos, built in 1889 under the mayor Spilios Kalmouchos against strong opposition. ' +
    'Its two passages cross at right angles and part it into four blocks of shops. ' +
    'Newspapers of the time have led local writers to credit the drawings to the town surveyor, Panos Karathanasopoulos. The hall follows the manner of Ernst Ziller, who built much of new Athens, but no paper ties him to it. The size here is generic, since we could not find the true one.',
  materials: ['stone and lime mortar', 'painted stucco', 'cast and wrought iron', 'glass', 'fired roof tiles'],
  lookFor: [
    { label: 'Pediment and pilasters', note: 'A temple front for a market. Each end of each passage has one, so that the way in can be seen from far off.', at: [0, 7.3, 6.3] },
    { label: 'Iron gates', note: 'Shut at night. A guard and a lock were part of what the shopkeepers paid for.', at: [19.4, 2.2, -2.0] },
    { label: 'Glass over the passage', note: 'Light from above and a gap for the air under it. This roof is assumed from halls elsewhere, not from Argos.', at: [-10, 6.3, -2.0] },
    { label: 'Row of shutters', note: 'Every shop has the same wide door and opens on the street or on the passage.', at: [-7.7, 1.9, 6.0] },
    { label: 'Antefixes', note: 'Small upright ornaments of fired clay along the eaves, copied from ancient temples.', at: [-13, 5.4, 6.4] },
  ],
  influences: ['munich-athens'],
  modelledOn:
    'The municipal market of Argos (1889), protected as a monument since 1974. The plan of crossing passages is from descriptions of it. The size, the number of shops and the iron and glass are assumed.',
  revisions: [
    { year: 1989, note: 'By 1989 the hall is a listed building. Its restoration was approved in 1988, and it is shown repainted, with metal shutters and electric light. The colours and fittings are assumed.' },
  ],
  build(b) {
    b.noCollide();
    const cut = b.cutaway, late = b.since(1989);
    const wall = late ? tint(P.intonacoOchre, 0.03) : tint(P.intonacoOchre, -0.05), trim = late ? P.white : tint(P.stucco, -0.02), green = late ? P.shutterGreenNile : P.shutterGreen;

    floors(b, [[-20, 20, 6, 10.9]], 0.03, late ? P.paving : tint(P.cobble, 0.05));
    floors(b, Array.from({ length: 19 }, (_, i): [number, number, number, number] => [-20 + i * 2.1, -18.0 + i * 2.1, 6.8, 10.85]).filter((q) => q[1] <= 20), 0.045, late ? tint(P.paving, 0.04) : tint(P.cobble, 0.09));
    b.box(X * 2 + 0.7, Y0, ZF - ZB + 1.6, tint(P.limestone, -0.05), { at: [0, 0, (ZF + ZB) / 2 + 0.2], ...Q });
    floors(b, [[-X, X, ZP0, ZP1], [-MX, MX, ZP1, ZF], [-MX, MX, ZB, ZP0]], Y0 + 0.015, tint(P.limestone, 0.03));
    const line: [number, number, number, number][] = [];
    for (let i = 0; i < 20; i++) if (i % 2) line.push([-X + i * 1.94, -X + (i + 1) * 1.94, ZP0 + 0.1, ZP1 - 0.1]);
    floors(b, line, Y0 + 0.022, tint(P.limestone, -0.06));

    // ---- the four blocks. The one at the front on the right is opened
    const opened = (s: number, f: number): boolean => cut && s > 0 && f > 0;
    const LOW = 3.35;
    const door = (s: number, i: number): Hole => ({ x: mid(s, i), w: 2.15, h: 3.0, head: 'flat' });
    for (const s of [-1, 1]) for (const f of [1, -1]) {
      const z0 = f > 0 ? ZP1 : ZB, z1 = f > 0 ? ZF : ZP0, h = opened(s, f) ? LOW : H, a = s < 0 ? -X : MX, c = s < 0 ? -MX : X;
      const holes = [0, 1, 2, 3, 4].map((i) => door(s, i));
      pierced(b, a, c, h, 0.4, wall, holes, [0, Y0, z1]); // toward the front
      pierced(b, a, c, h, 0.4, wall, holes.map((q) => ({ ...q, x: -q.x })).map((q) => ({ ...q, x: -q.x })), [0, Y0, z0 + 0.4]); // toward the back
      boxes(b, [[a, a + 0.4, Y0, Y0 + h, z0 + 0.4, z1 - 0.4], [c - 0.4, c, Y0, Y0 + h, z0 + 0.4, z1 - 0.4]], wall);
      // back to back: a wall down the middle and party walls
      const zm = (z0 + z1) / 2;
      boxes(b, [[a + 0.4, c - 0.4, Y0, Y0 + h - 0.05, zm - 0.12, zm + 0.12], ...[1, 2, 3, 4].map((i): Box6 => [s * (MX + PW * i) - 0.12, s * (MX + PW * i) + 0.12, Y0, Y0 + h - 0.05, z0 + 0.4, z1 - 0.4])], opened(s, f) ? tint(P.stucco, -0.03) : SHADE);
      // pilasters at the corners, a plinth and a cornice on the outer faces
      const outer = f > 0 ? z1 : z0, d = f;
      const at = (x0: number, x1: number, y0: number, y1: number, o: number): Box6 => [x0, x1, y0, y1, Math.min(outer, outer + d * o), Math.max(outer, outer + d * o)];
      const pil = [s * (X - 0.35), ...[1, 2, 3, 4].map((i) => s * (MX + PW * i))];
      boxes(b, [...pil.flatMap((p): Box6[] => { const w = Math.abs(p) > X - 1 ? 0.35 : 0.24; return [at(p - w, p + w, Y0, Y0 + Math.min(h, 4.0), 0.09), ...(h > 4 && f > 0 ? [at(p - w - 0.06, p + w + 0.06, Y0 + 4.0, Y0 + 4.2, 0.14)] : [])]; }), ...(h > 4 ? [at(a, c, Y0 + 4.2, Y0 + 4.3, 0.1), at(a - (s < 0 ? 0.3 : 0), c + (s > 0 ? 0.3 : 0), Y0 + 4.62, Y0 + H, 0.3)] : [])], trim);
      if (f < 0) flats(b, holes.flatMap((q): [number, number, number, number][] => [[-q.x - 1.15, Y0, 0.15, 3.0], [-q.x + 1.15, Y0, 0.15, 3.0], [-q.x, Y0 + 3.0, 2.5, 0.2]]), trim, [0, 0, z0], '-z', 0.03);
      else boxes(b, holes.flatMap((q): Box6[] => [at(q.x - 1.22, q.x - 1.075, Y0, Y0 + 3.0, 0.05), at(q.x + 1.075, q.x + 1.22, Y0, Y0 + 3.0, 0.05), at(q.x - 1.28, q.x + 1.28, Y0 + 3.0, Y0 + 3.2, 0.08)]), trim);
      // the short ends: corner pilaster, cornice and two blind windows
      const e = s * X, ex = (y0: number, y1: number, p: number, q: number, o: number): Box6 => [Math.min(e, e + s * o), Math.max(e, e + s * o), y0, y1, p, q];
      const zq = (k: number): number => z0 + (f > 0 ? 1.5 : 0.6) + k * 2.1;
      boxes(b, [ex(Y0, Y0 + Math.min(h, 4.2), f > 0 ? z1 - 0.7 : z0, f > 0 ? z1 : z0 + 0.7, 0.09), ...(h > 4 ? [ex(Y0 + 4.2, Y0 + 4.3, z0, z1, 0.09), ex(Y0 + 4.62, Y0 + H, z0, z1, 0.25)] : []), ...[0, 1].flatMap((k): Box6[] => [ex(Y0 + 1.0, Y0 + 3.2, zq(k), zq(k) + 1.3, 0.04)])], trim);
      boxes(b, [0, 1].map((k): Box6 => ex(Y0 + 1.12, Y0 + 3.08, zq(k) + 0.12, zq(k) + 1.18, 0.07)), green);
      // roof of each block
      if (!opened(s, f)) b.tileRoof(c - a + 0.1, z1 - z0 + 0.1, 1.35, P.marseillesTile, { at: [(a + c) / 2, Y0 + H, zm], form: 'hip', overhang: 0.28, detail: 'low', antefixes: f > 0 ? ['+z'] : false, antefix: P.terracotta });

      // the shops on the street and on the passage: leaves folded back, goods, dark behind
      for (const face of [1, -1]) {
        const zf = face > 0 ? z1 : z0;
        const L: Box6[] = [], shutDown: Box6[] = [], grid: Box6[] = [];
        holes.forEach((q, i) => {
          const closed = (i * 3 + (s > 0 ? 1 : 0) + (f > 0 ? 0 : 2) + (face > 0 ? 0 : 1)) % 7 === 3;
          const u0 = Math.min(zf - face * 0.2, zf - face * 0.12), u1 = Math.max(zf - face * 0.2, zf - face * 0.12);
          if (closed) { shutDown.push([q.x - 1.08, q.x + 1.08, Y0, Y0 + 3.0, u0, u1]); for (let k = 1; k < (late ? 9 : 4); k++) grid.push(late ? [q.x - 1.06, q.x + 1.06, Y0 + k * 0.32, Y0 + k * 0.32 + 0.03, Math.min(zf - face * 0.12, zf - face * 0.09), Math.max(zf - face * 0.12, zf - face * 0.09)] : [q.x - 1.08 + k * 0.54 - 0.02, q.x - 1.08 + k * 0.54 + 0.02, Y0, Y0 + 3.0, Math.min(zf - face * 0.12, zf - face * 0.09), Math.max(zf - face * 0.12, zf - face * 0.09)]); return; }
          if (!late) for (const k of [-1, 1]) L.push([q.x + k * 1.36 - 0.27, q.x + k * 1.36 + 0.27, Y0 + 0.02, Y0 + 2.98, Math.min(zf + face * 0.1, zf + face * 0.15), Math.max(zf + face * 0.1, zf + face * 0.15)]);
          else shutDown.push([q.x - 1.08, q.x + 1.08, Y0 + 2.7, Y0 + 3.0, u0, u1]);
          const T: Trade[] = ['fruit', 'bread', 'figs', 'soap', 'bread', 'grain', 'soap'];
          if (face > 0 || opened(s, f)) {
            const g: Vec3 = [q.x, 0, zf - face * 0.85];
            boxes(b, [[q.x - 1.05, q.x + 1.05, Y0, Y0 + 0.8, zf - face * 0.85 - 0.35, zf - face * 0.85 + 0.35]], P.pine);
            const seen = f > 0 ? face > 0 : s > 0 && i !== 1 && i !== 3;
            if (!seen) boxes(b, [[q.x - 0.9, q.x - 0.1, Y0 + 0.8, Y0 + 1.05, g[2] - 0.25, g[2] + 0.25], [q.x + 0.05, q.x + 0.8, Y0 + 0.8, Y0 + 0.98, g[2] - 0.25, g[2] + 0.25]], [0xc58a3c, 0x7a9b45, 0xb8a58a][i % 3]);
            else goods(b, T[(i * 2 + (s > 0 ? 1 : 0) + (f > 0 ? 0 : 3) + (face > 0 ? 0 : 2)) % 7], g, face > 0 ? '+z' : '-z', Y0 + 0.8, i);
          }
        });
        // the leaves folded back: with their thickness on the street in front, as flat boards elsewhere
        if (f > 0 && face > 0) boxes(b, L, green);
        else flats(b, L.map(([u, v, p, q]): [number, number, number, number] => [face * (u + v) / 2, p, v - u, q - p]), green, [0, 0, zf], face > 0 ? '+z' : '-z', 0.04);
        boxes(b, shutDown, late ? P.steel : green); boxes(b, grid, late ? tint(P.steel, -0.08) : tint(green, -0.06));
      }
    }

    // ---- the gate at each end of each passage: a taller block with pilasters and a pediment
    const portal = (at: Vec3, rotY: number, w: number, h: number, d: number, main = false, fan = true): void => {
      b.group({ at, rotY }, () => {
        pierced(b, -w / 2, w / 2, h, d, wall, [{ x: 0, w: w - 2.1, h: 4.7, head: 'round' }], [0, Y0, d / 2]);
        const p = w / 2 - 0.42;
        boxes(b, [-p, p].flatMap((x): Box6[] => [[x - 0.3, x + 0.3, Y0, Y0 + h - 1.0, d / 2, d / 2 + 0.14], [x - 0.4, x + 0.4, Y0, Y0 + 0.45, d / 2, d / 2 + 0.2], [x - 0.38, x + 0.38, Y0 + h - 1.0, Y0 + h - 0.78, d / 2, d / 2 + 0.2]]), trim);
        boxes(b, [[-w / 2 - 0.02, w / 2 + 0.02, Y0 + h - 0.78, Y0 + h - 0.64, d / 2, d / 2 + 0.16]], trim);
        b.pediment(w + 0.7, (w + 0.7) * 0.19, trim, { at: [0, Y0 + h, d / 2], facing: '+z', d, out: 0.32, ledge: true, field: wall, ornaments: main ? 'palmette' : 'none', ornament: P.terracotta });
        // iron: a fanlight of bars, two leaves standing open
        const iron: Box6[] = [], r = (w - 2.1) / 2, z = d / 2 - 0.2;
        iron.push([-r, r, Y0 + 4.7 - r - 0.05, Y0 + 4.7 - r + 0.05, z - 0.04, z + 0.04]);
        boxes(b, iron, P.castIron);
        if (fan) for (let k = 1; k < 7; k++) { const a = (k / 7) * Math.PI; b.beam([0, Y0 + 4.7 - r, z], [Math.cos(a) * r, Y0 + 4.7 - r + Math.sin(a) * r, z], 0.05, 0.05, P.castIron, Q); }
        for (const s of [-1, 1]) {
          const bars: Box6[] = [], g = 4.7 - r - 0.1;
          for (let k = 0; k <= 3; k++) bars.push([s * r - 0.02, s * r + 0.02, Y0 + 0.08, Y0 + g, z - 0.12 - k * 0.35, z - 0.08 - k * 0.35]);
          bars.push([s * r - 0.03, s * r + 0.03, Y0 + 0.1, Y0 + 0.2, z - 1.17, z - 0.08], [s * r - 0.03, s * r + 0.03, Y0 + 1.1, Y0 + 1.2, z - 1.17, z - 0.08], [s * r - 0.03, s * r + 0.03, Y0 + g - 0.1, Y0 + g, z - 1.17, z - 0.08]);
          boxes(b, bars, P.castIron);
        }
      });
    };
    portal([0, 0, ZF - 0.05], 0, 6.0, 6.0, 0.7, true);
    portal([0, 0, ZB + 0.05], Math.PI, 6.0, 6.0, 0.7, false, false);
    portal([X - 0.1, 0, (ZP0 + ZP1) / 2], Math.PI / 2, 5.0, 5.6, 0.7);
    portal([-X + 0.1, 0, (ZP0 + ZP1) / 2], -Math.PI / 2, 5.0, 5.6, 0.7, false, false);

    // ---- iron and glass over the passages: panes on both slopes, iron ribs, a gap for the air below
    const zc = (ZP0 + ZP1) / 2, half = (ZP1 - ZP0) / 2 + 0.25, ye = Y0 + H + 0.75, yr = ye + 0.95;
    const ribs: number[] = []; for (let x = -X + 0.6; x < X - 0.4; x += 3.0) ribs.push(x);
    const glassTo = cut ? MX : X - 0.5;
    const pane: number[] = [];
    const quad = (p: number[], a: number[], c: number[], d: number[], e: number[]): void => { p.push(...a, ...c, ...d, ...a, ...d, ...e); };
    const xa = -X + 0.5;
    quad(pane, [xa, ye, zc + half], [glassTo, ye, zc + half], [glassTo, yr, zc], [xa, yr, zc]);
    quad(pane, [glassTo, ye, zc - half], [xa, ye, zc - half], [xa, yr, zc], [glassTo, yr, zc]);
    mesh(b, pane, tint(P.glass, -0.015), [0, 0, 0], '+z', { mat: 'glass' });
    for (const x of ribs) {
      if (x > glassTo + 0.1 && cut && ribs.indexOf(x) % 2) continue;
      b.beam([x, ye, zc - half], [x, yr, zc], 0.06, 0.09, P.castIron, Q); b.beam([x, yr, zc], [x, ye, zc + half], 0.06, 0.09, P.castIron, Q);
    }
    boxes(b, [[-X + 0.5, X - 0.5, yr - 0.02, yr + 0.07, zc - 0.05, zc + 0.05], [-X + 0.5, X - 0.5, ye - 0.06, ye + 0.04, zc - half - 0.03, zc - half + 0.05], [-X + 0.5, X - 0.5, ye - 0.06, ye + 0.04, zc + half - 0.05, zc + half + 0.03]], P.castIron);
    boxes(b, ribs.filter((x) => Math.abs(x) > MX + 0.2 && Math.round((x + X) / 3) % 2).flatMap((x): Box6[] => [[x - 0.04, x + 0.04, Y0 + (cut && x > 0 ? LOW : H - 0.1), ye, zc + half - 0.09, zc + half - 0.01], [x - 0.04, x + 0.04, Y0 + H - 0.1, ye, zc - half + 0.01, zc - half + 0.09]]), P.castIron);
    // the short passage behind each gate has a small tiled roof of its own
    for (const [z0, z1] of [[ZP1 + 0.2, ZF - 0.35], [ZB + 0.35, ZP0 - 0.2]]) if (!(cut && z0 > 0)) b.tileRoof(MX * 2 + 0.5, z1 - z0, 0.95, P.marseillesTile, { at: [0, ye - 0.1, (z0 + z1) / 2], ridge: 'z', overhang: 0.05, wall, detail: 'low' });
    if (!cut) boxes(b, [[-MX - 0.2, -MX, Y0 + H, ye - 0.05, ZP1 + 0.2, ZF - 0.4], [MX, MX + 0.2, Y0 + H, ye - 0.05, ZP1 + 0.2, ZF - 0.4]], wall);
    boxes(b, [[-MX - 0.2, -MX, Y0 + H, ye - 0.05, ZB + 0.4, ZP0 - 0.2], [MX, MX + 0.2, Y0 + H, ye - 0.05, ZB + 0.4, ZP0 - 0.2]], wall);

    // ---- awnings along the street, goods, people
    const cols = late ? [P.white, 0x3f7a5a, P.white, 0x3f7a5a] : [P.linenSail, 0xa3533f, P.linenSail, 0x7a8a6a];
    [[-1, 0], [-1, 2], [-1, 3], [1, 1], [1, 3]].forEach(([s, i], k) => { if (!(cut && s > 0)) b.awning(2.7, 1.8, cols[k % 4], { at: [mid(s, i), Y0 + 3.45, ZF + 0.1], stripe: late || k % 2 === 0 ? undefined : P.white }); });
    for (const [x, c] of [[-16.6, 0xb23b32], [-9.9, 0xe08a2c], [12.4, P.wheatRipe]]) basket(b, [x, 0.05, 7.5], 0.33, c);
    if (late) flats(b, [-15, -10.5, -6, 6, 10.5, 15].map((x): [number, number, number, number] => [x, 0, 1.3, 0.09]), P.windowLit, [0, Y0 + 3.7, ZP0], '+z', 0.06);
    const hat = 0x2f2a28;
    crowd(b, [
      [-14.8, 8.2, late ? 0x3c5a80 : 0x3a3f48, late ? 0x5a4a3a : hat], [-9.0, 8.4, late ? 0xb9433a : P.linenSail, late ? 0x3b2c22 : P.linenSail], [-3.8, 8.8, 0x5b6066, hat], [0.5, 7.6, 0x6d5a44, hat], [1.4, 2.6, late ? 0xd9c04a : 0x4a3a3a, late ? 0x3b2c22 : P.linenSail, Y0],
      [7.6, 8.3, 0x3a3f48, hat], [11.6, 8.6, late ? 0x3f7a5a : 0x7a3f4a, 0x3b2c22], [11.4, -2.6, 0x5b6066, 0x3b2c22, Y0], [15.2, -1.8, 0x6d4a50, P.linenSail, Y0],
    ]);
    if (cut) for (const i of [0, 2, 4]) person(b, [mid(1, i), Y0, 4.1], P.white, { head: hat });
    for (const s of [-1, 1]) { b.collider(X - MX, ZF - ZP1, { at: [s * (X + MX) / 2, 0, (ZF + ZP1) / 2] }); b.collider(X - MX, ZP0 - ZB, { at: [s * (X + MX) / 2, 0, (ZP0 + ZB) / 2] }); }

  },
};
