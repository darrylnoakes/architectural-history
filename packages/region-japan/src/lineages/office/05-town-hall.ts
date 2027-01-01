import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { Soup, flagpole, type Face, type V3 } from './shared';

/*
 * On the old office plot (40 x 44), its front and its corner tower on the street (+Z), the hall block
 * behind. The railings of 1934 go in 1942 and do not come back.
 */

export const townHall: BuildingDef = {
  id: 'town-hall',
  name: 'Public hall and town office',
  style: 'Pre-war Showa, reinforced concrete',
  date: '1934',
  summary:
    'The town’s first public building in reinforced concrete, fireproof and meant to withstand earthquakes, with counters below and, upstairs, a hall with a stage for meetings, concerts and speeches. ' +
    'After the earthquake that destroyed much of Tokyo in 1923, concrete frames of this kind replaced brick for public works all over the country. The brown tiles, scored with a comb before firing (scratch tile), came into fashion in the 1920s, partly through Frank Lloyd Wright’s Imperial Hotel in Tokyo. ' +
    'Round-headed windows and a clock tower keep something of an older idea of a town hall; the steel windows, the flat roof and the plain walls belong to the decade.',
  materials: ['reinforced concrete', 'scored brown tile (scratch tile)', 'stone facing at the foot', 'steel windows', 'terracotta trim', 'iron railings (until 1942)'],
  lookFor: [
    { label: 'Scratch tile', note: 'Brown tiles with fine grooves combed into the face, which break up the light so that the wall looks soft and deep.', at: [-14.9, 6.6, 15.3] },
    { label: 'Corner tower with a clock', note: 'Set at the corner to be seen along the street. Public time was still something a town provided.', at: [12.4, 16.4, 16.8] },
    { label: 'Round-headed windows', note: 'Grouped in threes on the top storey, the one historical touch on the front.', at: [-6.4, 11.4, 15.2] },
    { label: 'Hall with a stage', note: 'An assembly room two storeys high over the offices at the back, lit by tall windows down both sides.', at: [0, 8.2, -8] },
    { label: 'Stone foot', note: 'Rusticated stone facing up to the sills, to look solid where passers-by could touch it.', at: [-9.6, 0.7, 15.2] },
  ],
  modelledOn:
    'After the former Otsu Public Hall (1934), a concrete building of three storeys and a basement faced in scratch tile, which held a public hall, a library and the chamber of commerce; it is now a listed cultural property with restaurants and rooms for hire. The corner clock tower and the plan are of the type, not of that building',
  influences: [],
  revisions: [
    { year: 1942, note: 'By 1942 the iron railings, the balcony front and the radiators have been unscrewed and handed in as scrap for the war. The clerks work in their overcoats.' },
    { year: 2010, note: 'By 2010 the offices have long moved out. Strengthened and refitted, the building has a restaurant with tables outside on the ground floor and rooms upstairs that anyone may hire.' },
  ],
  build(b) {
    const tile = mix(P.tileBrownMansion, P.sugiBoard, 0.45);
    const dark = tint(tile, -0.04);
    const trim = mix(P.limestone, tile, 0.18);
    const stone = P.ragstone;
    const steel = mix(P.doorGreen, P.iron, 0.4);
    const y1 = 1.1, F1 = 3.9, F2 = 3.8, F3 = 3.6;
    const top = y1 + F1 + F2 + F3; // 12.4
    const fx0 = -15.4, fx1 = 12.0, fz0 = 3.0, fz1 = 15.0;
    const s = new Soup(b);

    // ------------------------------------------------ the front block
    s.box(tile, fx0, fx1, 0, top, fz0, fz1);
    s.box(stone, fx0 - 0.14, fx1 + 0.14, 0, y1, fz0, fz1 + 0.14);
    // the scoring: thin darker courses round the tiled walls
    const course = (x0: number, x1: number, z0: number, z1: number, ya: number, yb: number, step: number) => {
      for (let y = ya; y < yb; y += step) {
        s.quad(dark, [x0, y, z1 + 0.012], [x1, y, z1 + 0.012], [x1, y + 0.05, z1 + 0.012], [x0, y + 0.05, z1 + 0.012]);
        s.quad(dark, [x1, y, z0 - 0.012], [x0, y, z0 - 0.012], [x0, y + 0.05, z0 - 0.012], [x1, y + 0.05, z0 - 0.012]);
        s.quad(dark, [x1 + 0.012, y, z1], [x1 + 0.012, y, z0], [x1 + 0.012, y + 0.05, z0], [x1 + 0.012, y + 0.05, z1]);
        s.quad(dark, [x0 - 0.012, y, z0], [x0 - 0.012, y, z1], [x0 - 0.012, y + 0.05, z1], [x0 - 0.012, y + 0.05, z0]);
      }
    };
    course(fx0, fx1, fz0, fz1, y1 + 0.4, top, 0.45);
    // bands of terracotta and the parapet
    s.box(trim, fx0 - 0.1, fx1 + 0.1, y1 + F1 + F2 - 0.1, y1 + F1 + F2 + 0.14, fz0 - 0.1, fz1 + 0.1, true);
    s.box(trim, fx0 - 0.22, fx1 + 0.22, top, top + 0.22, fz0 - 0.1, fz1 + 0.22, true);
    for (const z of [fz1 - 0.1]) s.box(tile, fx0, fx1, top + 0.22, top + 1.0, z - 0.2, z + 0.1);
    for (const x of [fx0 + 0.1, fx1 - 0.1]) s.box(tile, x - 0.1, x + 0.1, top + 0.22, top + 1.0, fz0, fz1);
    s.box(trim, fx0 - 0.08, fx1 + 0.08, top + 1.0, top + 1.14, fz1 - 0.38, fz1 + 0.1, true);
    s.box(P.asphalt, fx0 + 0.2, fx1 - 0.2, top + 0.22, top + 0.26, fz0 + 0.1, fz1 - 0.3);

    const wide = (at: V3, face: Face, u: number, v: number, w: number, h: number, n: number, m = 3) => {
      s.window(at, face, u, v, w, h, { frame: steel, bars: [n, m], border: 0.07 });
      s.rect(trim, at, face, u, v - 0.18, w + 0.3, 0.18, 0.14, true);
    };
    const trio = (at: V3, face: Face, u: number, v: number, h: number) => {
      for (const q of [-1.15, 0, 1.15]) {
        s.arch(trim, at, face, u + q, v - 0.02, 1.12, h + 0.14, 0.035);
        s.arch(P.windowDark, at, face, u + q, v, 0.84, h, 0.06);
        s.rect(steel, at, face, u + q, v, 0.05, h, 0.08);
        for (const t of [0.33, 0.66]) s.rect(steel, at, face, u + q, v + (h - 0.42) * t, 0.84, 0.05, 0.08);
      }
      s.rect(trim, at, face, u, v - 0.2, 3.7, 0.18, 0.16, true);
    };
    const f: V3 = [0, 0, fz1];
    const us = [-12.6, -8.0, -3.4, 1.2];
    for (const u of us) {
      wide(f, '+z', u, y1 + 0.55, 3.3, 2.5, 4);
      wide(f, '+z', u, y1 + F1 + 0.55, 3.3, 2.3, 4);
      trio(f, '+z', u, y1 + F1 + F2 + 0.6, 2.3);
    }
    // piers between the bays
    for (const x of [fx0 + 0.35, -10.3, -5.7, -1.1, 3.5]) s.box(tile, x - 0.35, x + 0.35, y1, y1 + F1 + F2 - 0.1, fz1, fz1 + 0.22);
    // the left end, and the parts of the back the hall leaves free
    for (const u of [-3.2, 1.4]) {
      const at: V3 = [fx0, 0, (fz0 + fz1) / 2];
      wide(at, '-x', u, y1 + 0.55, 3.0, 2.5, 4);
      wide(at, '-x', u, y1 + F1 + 0.55, 3.0, 2.3, 4);
      trio(at, '-x', u, y1 + F1 + F2 + 0.6, 2.3);
    }
    for (const v of [0.8, F1 + 0.8, F1 + F2 + 0.7]) wide([-14.2, 0, fz0], '-z', 0, y1 + v, 1.3, 1.9, 2);
    for (const v of [F1 + 0.8, F1 + F2 + 0.7]) wide([fx1, 0, 7], '+x', 0, y1 + v, 3.0, 2.1, 4);
    wide([fx1, 0, 7], '+x', 0, y1 + 0.55, 3.0, 2.5, 4);

    // ------------------------------------------------ the corner tower, with the main door at its foot
    const tx0 = 6.6, tx1 = 13.8, tz0 = 9.4, tz1 = 16.4, T = 18.4;
    const tx = (tx0 + tx1) / 2, tz = (tz0 + tz1) / 2;
    s.box(tile, tx0, tx1, 0, T, tz0, tz1);
    s.box(stone, tx0 - 0.15, tx1 + 0.15, 0, y1 + 3.9, tz0 - 0.1, tz1 + 0.15);
    for (let y = 0.9; y < 4.9; y += 0.8) s.box(tint(stone, -0.1), tx0 - 0.16, tx1 + 0.16, y, y + 0.05, tz0 - 0.1, tz1 + 0.16);
    course(tx0, tx1, tz0, tz1, y1 + 4.3, T, 0.45);
    s.box(trim, tx0 - 0.25, tx1 + 0.25, T, T + 0.3, tz0 - 0.25, tz1 + 0.25, true);
    s.box(tile, tx0 + 0.6, tx1 - 0.6, T + 0.3, T + 1.1, tz0 + 0.6, tz1 - 0.6);
    s.box(trim, tx0 + 0.45, tx1 - 0.45, T + 1.1, T + 1.3, tz0 + 0.45, tz1 - 0.45, true);
    // corner strips and tall slots up the tower
    const faces: [Face, V3][] = [['+z', [tx, 0, tz1]], ['+x', [tx1, 0, tz]], ['-x', [tx0, 0, tz]], ['-z', [tx, 0, tz0]]];
    for (const [face, at] of faces) {
      const low = face === '+z' || face === '+x';
      for (const q of [-1.5, 0, 1.5]) {
        if (low) {
          s.rect(trim, at, face, q, y1 + 4.6, 1.02, 7.0, 0.08, true);
          s.rect(P.windowDark, at, face, q, y1 + 4.7, 0.78, 6.8, 0.1);
          for (let k = 1; k < 6; k++) s.rect(steel, at, face, q, y1 + 4.7 + k * 1.13, 0.78, 0.06, 0.12);
          s.rect(tile, at, face, q, y1 + 7.75, 0.9, 0.7, 0.13);
        }
      }
      // the clock: a pale dial with a dark rim, twelve marks and two hands
      const c = (r: number, col: number, out: number) => {
        const a = face === '+z' ? 0 : face === '+x' ? Math.PI / 2 : face === '-x' ? -Math.PI / 2 : Math.PI;
        const p = (t: number): V3 => {
          const u = Math.cos(t) * r;
          return [at[0] + Math.cos(a) * u + Math.sin(a) * out, 15.9 + Math.sin(t) * r, at[2] - Math.sin(a) * u + Math.cos(a) * out];
        };
        const n = 18;
        for (let i = 1; i + 1 < n; i++) s.tri(col, p(0), p((i / n) * Math.PI * 2), p(((i + 1) / n) * Math.PI * 2));
      };
      c(1.45, trim, 0.06);
      c(1.22, P.iron, 0.1);
      c(1.12, P.white, 0.13);
      s.rect(P.black, at, face, 0, 15.85, 0.09, 0.9, 0.16);
      s.rect(P.black, at, face, 0.27, 15.85, 0.62, 0.1, 0.16);
      for (const [u, v] of [[0, 0.86], [0, -1.02], [0.94, -0.08], [-0.94, -0.08]]) s.rect(P.black, at, face, u, 15.9 + v, 0.12, 0.16, 0.15);
    }
    // the door: a round arch in stone, steps, a lamp each side
    const d: V3 = [tx, 0, tz1 + 0.15];
    s.arch(trim, d, '+z', 0, 0.8, 3.9, 4.0, 0.12, 12);
    s.arch(tint(stone, -0.08), d, '+z', 0, 0.8, 3.3, 3.7, 0.15, 12);
    s.arch(P.windowDark, d, '+z', 0, 0.8, 2.9, 3.45, 0.17, 12);
    s.rect(P.oakDark, d, '+z', 0, 0.8, 2.3, 2.15, 0.2);
    for (const q of [-0.56, 0.56]) s.rect(P.windowDark, d, '+z', q, 1.35, 0.8, 1.4, 0.22);
    for (const q of [-0.72, 0, 0.72]) s.rect(steel, d, '+z', q, 2.95, 0.06, 1.1, 0.2);
    for (const e of [-1, 1]) s.block(P.windowLit, 0.34, 0.62, 0.3, [tx + e * 2.35, 2.7, tz1 + 0.35], true);

    // ------------------------------------------------ the hall block behind: offices below, the hall above
    const hx0 = -12.6, hx1 = 9.6, hz0 = -19.4, hz1 = fz0;
    const hy = 5.4, ht = 13.0, t = 0.35;
    s.box(tile, hx0, hx1, 0, hy, hz0, hz1);
    s.box(stone, hx0 - 0.12, hx1 + 0.12, 0, y1, hz0 - 0.12, hz1 - 0.1);
    s.box(tile, hx0, hx0 + t, hy, ht, hz0, hz1);
    s.box(tile, hx1 - t, hx1, hy, ht, hz0, hz1);
    s.box(tile, hx0, hx1, hy, ht, hz0, hz0 + t);
    course(hx0, hx1, hz0, hz1 + 8, hy + 0.5, ht, 0.45);
    s.box(trim, hx0 - 0.1, hx1 + 0.1, hy - 0.12, hy + 0.12, hz0 - 0.1, hz1 - 0.1, true);
    for (const x of [hx0 + 0.1, hx1 - 0.1]) s.box(trim, x - 0.32, x + 0.32, ht, ht + 0.22, hz0 - 0.22, hz1, true);
    s.box(trim, hx0, hx1, ht, ht + 0.22, hz0 - 0.22, hz0 + 0.42, true);
    for (const e of [1, -1]) {
      const at: V3 = [e > 0 ? hx1 : hx0, 0, (hz0 + hz1) / 2];
      const face: Face = e > 0 ? '+x' : '-x';
      for (const q of [-8.6, -4.6, -0.6, 3.4, 7.4]) {
        const u = e > 0 ? -q : q;
        s.arch(trim, at, face, u, 6.4, 2.1, 5.3, 0.035);
        s.arch(P.windowDark, at, face, u, 6.55, 1.76, 5.0, 0.06);
        for (const w of [-0.3, 0.3]) s.rect(steel, at, face, u + w, 6.55, 0.06, 4.6, 0.08);
        for (const v of [7.7, 8.85, 10.0]) s.rect(steel, at, face, u, v, 1.76, 0.06, 0.08);
        s.rect(trim, at, face, u, 6.2, 2.3, 0.2, 0.16, true);
        wide(at, face, u, 1.7, 2.6, 2.3, 3);
      }
    }
    const bk: V3 = [(hx0 + hx1) / 2, 0, hz0];
    for (const u of [-8, 8]) wide(bk, '-z', u, 1.7, 2.6, 2.3, 3);
    for (const u of [-8, 8]) wide(bk, '-z', u, 7.2, 1.6, 2.4, 2);
    s.rect(P.oakDark, bk, '-z', 0, 0.1, 3.0, 3.2, 0.08, true); // scenery door
    s.rect(P.iron, bk, '-z', 0, 1.6, 3.0, 0.08, 0.1);
    b.chimney(1.2, 3.4, 1.2, tile, { at: [hx0 + 1.4, ht, hz0 + 1.6] });
    s.flush();

    // the hall's roof: low-pitched sheet metal on steel trusses, left off in the cut-away
    const hcx = (hx0 + hx1) / 2, hcz = (hz0 + hz1) / 2;
    if (!b.cutaway) {
      b.hip(hx1 - hx0 - 0.6, hz1 - hz0 - 0.4, 2.1, mix(P.steel, P.ibushiTileOld, 0.4), { at: [hcx, ht + 0.12, hcz], jitter: false });
      for (const z of [-11, -5]) b.box(1.3, 0.8, 1.3, P.steel, { at: [hcx, ht + 1.9, z], jitter: false });
    } else {
      const i = new Soup(b);
      i.box(P.oak, hx0 + t, hx1 - t, hy, hy + 0.08, hz0 + t, hz1);
      // inner faces of the walls, in cream plaster
      const cr = P.cream;
      i.quad(cr, [hx0 + t + 0.02, hy, hz0], [hx0 + t + 0.02, hy, hz1], [hx0 + t + 0.02, ht, hz1], [hx0 + t + 0.02, ht, hz0]);
      i.quad(cr, [hx1 - t - 0.02, hy, hz0], [hx1 - t - 0.02, hy, hz1], [hx1 - t - 0.02, ht, hz1], [hx1 - t - 0.02, ht, hz0]);
      i.quad(cr, [hx0, hy, hz1 - 0.02], [hx1, hy, hz1 - 0.02], [hx1, ht, hz1 - 0.02], [hx0, ht, hz1 - 0.02]);
      i.quad(cr, [hx0, hy, hz0 + t + 0.02], [hx1, hy, hz0 + t + 0.02], [hx1, ht, hz0 + t + 0.02], [hx0, ht, hz0 + t + 0.02]);
      for (const e of [1, -1]) for (const z of [-8.2 - 4.6, -8.2 - 0.6, -8.2 + 3.4, -8.2 + 7.4]) {
        const at: V3 = [e * 11.1 + hcx - e * (t + 0.02), 0, z];
        i.arch(trim, at, e > 0 ? '-x' : '+x', 0, 6.9, 2.0, 4.8, 0.02);
        i.arch(P.windowDark, at, e > 0 ? '-x' : '+x', 0, 7.0, 1.76, 4.55, 0.04);
      }
      // the stage at the back, its proscenium wall and curtain
      const sz = hz0 + 6.2;
      i.box(P.pine, hx0 + t, hx1 - t, hy, hy + 1.05, hz0 + t, sz);
      i.box(cr, hx0 + t, hx0 + 4.4, hy, ht, sz - 0.3, sz);
      i.box(cr, hx1 - 4.4, hx1 - t, hy, ht, sz - 0.3, sz);
      i.box(cr, hx0 + 4.4, hx1 - 4.4, hy + 5.4, ht, sz - 0.3, sz, true);
      i.flush();
      for (const e of [1, -1]) i.block(P.doorRed, 2.0, 4.4, 0.22, [hcx + e * 5.6, hy + 1.05, sz - 0.7]);
      i.block(P.doorRed, 13.4, 0.9, 0.2, [hcx, hy + 4.6, sz - 0.6], true);
      i.block(P.oakDark, 1.0, 1.15, 0.6, [hcx, hy + 1.05, sz - 1.6]);
      // benches in rows, either side of an aisle
      for (let k = 0; k < 11; k++) for (const e of [1, -1]) {
        i.block(P.oakDark, 7.6, 0.42, 0.42, [hcx + e * 4.8, hy + 0.08, sz + 2.4 + k * 1.15]);
        i.block(P.oakDark, 7.6, 0.9, 0.08, [hcx + e * 4.8, hy + 0.08, sz + 2.62 + k * 1.15]);
      }
      b.loose(() => i.flush()); // curtains, lectern and benches
    }

    // ------------------------------------------------ steps, paving, flag, and solids
    b.stairs(4.6, 0.8, 1.5, 5, stone, { at: [tx, 0, tz1 + 1.0] });
    b.box(37.4, 0.05, 4.6, P.paving, { at: [0, 0, 19.2], jitter: false });
    b.box(4.6, 0.05, 34, P.gravel, { at: [16.4, 0, -4], jitter: false });
    flagpole(b, [-16.9, 0, 17.4], 9, { pole: P.steel, flag: b.since(1942) && !b.since(2010) ? 'hinomaru' : 'none' });
    // an electric street lamp with a globe
    b.cyl(0.08, 3.4, P.castIron, { at: [15.6, 0, 18.6], segs: 6, jitter: false });
    b.sphere(0.24, P.windowLit, { at: [15.6, 3.6, 18.6], segs: 7, jitter: false });
    b.light([15.6, 0, 18.6], 6, 0xffe2b0);
    b.collider(fx1 - fx0, fz1 - fz0, { at: [(fx0 + fx1) / 2, 0, (fz0 + fz1) / 2] });
    b.collider(tx1 - tx0, tz1 - tz0, { at: [tx, 0, tz] });
    b.collider(hx1 - hx0, hz1 - hz0, { at: [hcx, 0, hcz] });
    b.light([tx, 0, tz1 + 2.2], 6, 0xffd9a0);
    for (const z of [-15, -9, -3]) b.tree(6.4, { at: [-16.4, 0, z], color: P.leafDark });
    b.box(4.4, 2.6, 5.4, P.cementRender, { at: [16.6, 0, -16.6], jitter: false }); // coal and bicycle store
    b.box(4.8, 0.2, 5.8, P.concreteDark, { at: [16.6, 2.6, -16.6], jitter: false });
    b.panel(2.4, 2.1, P.doorGreen, { at: [16.6, 0, -13.9], jitter: false });
    b.collider(4.4, 5.4, { at: [16.6, 0, -16.6] });

    // ------------------------------------------------ what the revisions change, last
    const r = new Soup(b);
    const kz = 17.2, kx0 = -15.6, kx1 = 6.0;
    r.box(stone, kx0, kx1, 0, 0.45, kz - 0.18, kz + 0.18);
    for (const x of [kx0, -8.4, -1.2, kx1]) r.block(stone, 0.5, 1.3, 0.5, [x, 0, kz]);
    if (!b.since(1942)) {
      const iron = P.castIron;
      for (const y of [0.62, 1.12]) r.box(iron, kx0, kx1, y, y + 0.06, kz - 0.03, kz + 0.03, true);
      for (let x = kx0 + 0.55; x < kx1 - 0.3; x += 0.36) r.block(iron, 0.05, 0.86, 0.05, [x, 0.45, kz]);
      // the balcony front on the tower, over the door
      r.box(iron, tx - 2.4, tx + 2.4, 6.12, 6.2, tz1 + 1.0, tz1 + 1.08, true);
      for (let x = tx - 2.36; x < tx + 2.4; x += 0.3) r.block(iron, 0.05, 0.82, 0.05, [x, 5.35, tz1 + 1.04]);
      for (const e of [1, -1]) { r.box(iron, tx + e * 2.36 - 0.04, tx + e * 2.36 + 0.04, 6.12, 6.2, tz1, tz1 + 1.0, true); for (const z of [0.3, 0.65]) r.block(iron, 0.05, 0.82, 0.05, [tx + e * 2.36, 5.35, tz1 + z]); }
    } else if (!b.since(2010)) {
      // wartime: timber in place of the balcony front
      for (const y of [5.75, 6.12]) r.box(P.sugiBoard, tx - 2.4, tx + 2.4, y, y + 0.1, tz1 + 1.0, tz1 + 1.06, true);
      for (const x of [-2.35, 0, 2.35]) r.block(P.sugiBoard, 0.09, 0.9, 0.09, [tx + x, 5.35, tz1 + 1.03]);
    } else {
      // glass on the balcony; planters on the old dwarf wall; the restaurant's tables and awning
      r.box(P.steel, tx - 2.4, tx + 2.4, 6.2, 6.25, tz1 + 1.0, tz1 + 1.05, true);
      r.box(P.glassGreen, tx - 2.4, tx + 2.4, 5.35, 6.2, tz1 + 1.01, tz1 + 1.04, true);
      r.flush();
      for (const x of [-12, -4.8, 2.4]) { r.block(P.hedge, 5.6, 0.45, 0.4, [x, 0.45, kz]); }
      b.lasting(() => r.flush());
      for (const x of [-12.6, -8.0, -3.4]) r.quad(P.cladGreen, [x - 1.8, y1 + 3.2, fz1 + 0.1], [x + 1.8, y1 + 3.2, fz1 + 0.1], [x + 1.8, y1 + 2.7, fz1 + 1.3], [x - 1.8, y1 + 2.7, fz1 + 1.3]);
      b.loose(() => r.flush()); // the awnings
      // a ramp beside the steps, and a sign board
      r.box(P.concrete, tx + 2.5, tx + 4.0, 0, 0.8, tz1 - 4.4, tz1 + 0.6);
      r.quad(P.concrete, [tx + 2.5, 0.8, tz1 + 0.6], [tx + 4.0, 0.8, tz1 + 0.6], [tx + 4.0, 0.05, tz1 + 4.8], [tx + 2.5, 0.05, tz1 + 4.8]);
      for (const e of [2.5, 4.0]) r.tri(P.concreteDark, [tx + e, 0, tz1 + 0.6], [tx + e, 0.8, tz1 + 0.6], [tx + e, 0, tz1 + 4.8]);
      r.block(P.doorBlack, 0.8, 1.3, 0.12, [4.9, 0.05, 18.4]);
      r.rect(P.white, [4.9, 0.05, 18.46], '+z', 0, 0.55, 0.6, 0.6, 0.01);
    }
    r.flush();
    // the balcony slab itself stays
    b.box(5.0, 0.25, 1.2, trim, { at: [tx, 5.1, tz1 + 0.6], jitter: false });
    if (b.since(2010)) {
      b.loose(() => {
        for (const x of [-12.6, -8.6, -4.6, -0.8]) {
          b.cyl(0.42, 0.05, P.pine, { at: [x, 0.72, 19.3], segs: 8, jitter: false });
          b.cyl(0.05, 2.5, P.steel, { at: [x, 0, 19.3], segs: 4, jitter: false });
          b.cone(1.25, 0.5, P.cream, { at: [x, 2.3, 19.3], segs: 6, jitter: false });
          for (const e of [1, -1]) b.box(0.42, 0.45, 0.42, P.oak, { at: [x + e * 0.8, 0, 19.3], jitter: false });
        }
      });
    }
  },
};
