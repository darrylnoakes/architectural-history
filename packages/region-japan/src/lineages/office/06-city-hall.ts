import { P, car, mix, tint, type BuildingDef } from '@ah/kit';
import { Soup, flagpole, type V3 } from './shared';

/*
 * Stands alone on 48 x 36. The square and the council chamber are on the road side (+Z); the back
 * (-Z) wants a service lane or a car park. Nothing is needed at the sides.
 */

const X0 = -21.0; // the slab's column lines: seven bays of 5.4 m
const BAY = 5.4;
const NB = 7;
const X1 = X0 + BAY * NB; // 16.8
const ZB = -14.2;
const ZF = -4.4;
const G = 4.2; // the open ground floor
const F = 3.4; // the four storeys above it
const TOP = G + F * 4;
const OUT = 1.7; // depth of the balconies

export const cityHall: BuildingDef = {
  id: 'city-hall',
  name: 'City hall',
  style: 'Post-war modern, exposed concrete',
  date: '1967',
  summary:
    'Under a law of 1953 towns and villages were merged, and Japan went from nearly ten thousand municipalities to about a third of that number in some eight years. The new cities needed offices, and built them like this: a five-storey slab of bare concrete, its ground floor left open on columns, with a public lobby anyone may walk through and a square in front. ' +
    'Post-war architects wanted a hall of the people, not an office of the state, and they wanted it to be modern and Japanese at once: the balconies, with the ends of the beams showing under them, translate the eaves and joinery of a timber hall into concrete. ' +
    'It stands on new ground towards the station, because the old town had no plot so large.',
  materials: ['reinforced concrete, left as it came from the board moulds', 'steel windows', 'plate glass', 'stone paving', 'steel braces (from 1998)'],
  lookFor: [
    { label: 'Beam ends', note: 'Pairs of beams run out past the columns and small joists line the edge of each balcony, as rafters do under a temple’s eaves. In concrete none of this has to show; it was a choice.', at: [X1 + 1.2, G + F + 0.1, ZF + 0.9] },
    { label: 'Deep balconies', note: 'They shade the glass in summer, let the windows be cleaned, and give a way out in a fire.', at: [-12.9, G + F * 2 + 0.6, ZF + OUT + 0.1] },
    { label: 'Open ground floor (pilotis)', note: 'The building stands on columns, so that the square runs in underneath to a glazed public lobby: the idea is Le Corbusier’s.', at: [-7.5, 2.4, ZF + 0.6] },
    { label: 'Council chamber', note: 'The elected assembly has a building of its own, lifted on four piers and joined to the offices by a bridge.', at: [13.6, 6.2, 14.4] },
    { label: 'Flagpole square', note: 'Paved, open to the street and meant for gatherings; most days it is used for bicycles.', at: [-16.8, 6, 11.6] },
  ],
  modelledOn:
    'The idea is that of Tange Kenzo’s Kagawa Prefectural Office at Takamatsu (1958), with its open ground floor and its concrete balconies on rows of small beams. The date and the occasion follow Otsu City Hall, by Sato Takeo (1967), which is on the modern movement society DOCOMOMO Japan’s list of buildings but has been judged too weak for a great earthquake; the city’s plan of August 2025 is to build a new one near by and, in principle, to pull this one down',
  influences: ['corbusier-pupils', 'metabolism', 'katsura-modernism'],
  revisions: [
    { year: 1998, note: 'The Kobe earthquake of 17 January 1995 showed how badly concrete buildings from before the code of 1981 could fail, and a law of that year asked for the public ones to be checked. By 1998 steel braces have been bolted across the front and the back of this one.' },
  ],
  build(b) {
    const con = P.concrete, dk = P.concreteDark, lt = tint(P.concrete, 0.05);
    const s = new Soup(b);
    const xs = Array.from({ length: NB + 1 }, (_, i) => X0 + BAY * i);
    const cx = (X0 + X1) / 2, cz = (ZB + ZF) / 2;

    // ------------------------------------------------ columns through the open ground floor
    for (const x of xs) for (const z of [ZB, cz, ZF]) s.block(con, 0.75, G, 0.75, [x, 0, z]);
    // the lobby: glass set well back, a tiled wall in it, a service core at the left
    const lz = ZF - 2.6;
    s.box(dk, X0 + 0.4, X0 + BAY * 2, 0, G, ZB + 0.4, lz);
    b.box(X1 - X0 - BAY * 2 - 0.8, G - 0.35, lz - ZB - 0.8, P.glass, { at: [(X0 + BAY * 2 + X1) / 2 - 0.2, 0.1, (lz + ZB) / 2], mat: 'glass', jitter: false });
    for (let x = X0 + BAY * 2 + 1.8; x < X1 - 0.5; x += 1.8) { s.block(P.steel, 0.07, G - 0.3, 0.1, [x, 0.05, lz - 0.38]); s.block(P.steel, 0.07, G - 0.3, 0.1, [x, 0.05, ZB + 0.38]); }
    for (const x of [0.6, 3.4]) s.rect(P.stainless, [x, 0.05, lz - 0.38], '+z', 0, 0, 2.2, 2.4, 0.08, true);
    for (const x of [0.6, 3.4]) s.rect(P.glassDark, [x, 0.05, lz - 0.38], '+z', 0, 0.1, 2.0, 2.2, 0.1);
    // a mural in coloured tile on the core, facing the square
    const mural = [P.cladYellow, P.cladBlue, P.tileBrownMansion, P.white, P.cladGreen, P.cladRed];
    for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) s.rect(mural[(i * 5 + j * 7) % 6], [X0 + BAY + 0.2, 0, lz], '+z', -4.2 + i * 1.05, 0.5 + j * 1.05, 1.0, 1.0, 0.05);

    // ------------------------------------------------ four storeys of offices
    for (let k = 0; k <= 4; k++) {
      const y = G + F * k;
      const last = k === 4;
      // slab with its balconies front and back, and a shorter lip at the ends
      s.box(lt, X0 - 1.0, X1 + 1.0, y - 0.28, y, ZB - OUT, ZF + OUT, true);
      // pairs of beams crossing at each column and sticking out past the slab's edge
      for (const x of xs) for (const e of [-0.24, 0.24]) s.box(con, x + e - 0.13, x + e + 0.13, y - 0.86, y - 0.28, ZB - OUT - 0.25, ZF + OUT + 0.25, true);
      for (const z of [ZB, ZF]) for (const e of [-0.24, 0.24]) s.box(con, X0 - 1.35, X1 + 1.35, y - 0.86, y - 0.28, z + e - 0.13, z + e + 0.13, true);
      // small joists under the front balcony
      for (let i = 0; i < NB * 4; i++) {
        if (i % 4 === 0) continue;
        const x = X0 + (i * BAY) / 4;
        s.box(con, x - 0.08, x + 0.08, y - 0.56, y - 0.28, ZF + 0.4, ZF + OUT + 0.12, true);
      }
      if (last) break;
      // the balcony front: a deep plank with a slot under it
      for (const [z, e] of [[ZF + OUT, 1], [ZB - OUT, -1]] as const) {
        s.box(con, X0 - 0.9, X1 + 0.9, y + 0.28, y + 0.88, z - (e > 0 ? 0.16 : 0), z + (e > 0 ? 0 : 0.16), true);
        s.box(lt, X0 - 1.0, X1 + 1.0, y + 0.98, y + 1.08, z - (e > 0 ? 0.2 : 0), z + (e > 0 ? 0 : 0.2), true);
        for (const x of xs) s.block(con, 0.16, 1.0, 0.14, [x + 0.0, y, z - e * 0.1]);
      }
      // walls behind: glass from a low sill to the beam, a pane to each metre and a half
      s.box(P.steel, X0, X1, y, y + F - 0.28, ZB + 0.3, ZF - 0.3);
      for (const [z, face] of [[ZF - 0.3, '+z'], [ZB + 0.3, '-z']] as const) {
        s.rect(con, [cx, y, z], face, 0, 0, X1 - X0, 0.75, 0.05);
        for (let i = 0; i < NB * 4; i++) {
          const x = X0 + ((i + 0.5) * BAY) / 4;
          s.rect(P.windowDark, [x, y, z], face, 0, 0.82, BAY / 4 - 0.12, 1.55, 0.05);
          if (face === '+z') s.rect(P.windowDark, [x, y, z], face, 0, 2.45, BAY / 4 - 0.12, 0.45, 0.05);
        }
        for (const x of xs) s.block(con, 0.75, F - 0.28, 0.75, [x, y, face === '+z' ? ZF : ZB]);
      }
      // the ends: bare concrete panels, set in, with one upright window
      for (const [x, face] of [[X1, '+x'], [X0, '-x']] as const) {
        s.block(con, 0.2, F - 0.86, ZF - ZB - 0.8, [x, y, cz]);
        const o = face === '+x' ? 0.1 : -0.1;
        s.window([x + o, y, cz], face, 0, 0.2, 1.3, F - 1.2, { frame: P.steel, bars: [2, 3] });
        for (const u of [-3, -1.6, 1.6, 3]) s.rect(dk, [x + o, y, cz], face, u, 0, 0.05, F - 0.9, 0.015);
      }
    }
    // the roof: a parapet, the lift tower, a water tank and an aerial
    for (const z of [ZF + OUT - 0.2, ZB - OUT + 0.2]) s.box(con, X0 - 1.0, X1 + 1.0, TOP, TOP + 0.75, z - 0.2, z + 0.2);
    for (const x of [X0 - 0.8, X1 + 0.8]) s.box(con, x - 0.2, x + 0.2, TOP, TOP + 0.75, ZB - OUT, ZF + OUT);
    s.box(P.asphalt, X0 - 0.6, X1 + 0.6, TOP, TOP + 0.12, ZB - OUT + 0.4, ZF + OUT - 0.4);
    s.box(con, X0 + 5.8, X0 + 12.6, TOP, TOP + 2.8, ZB + 1.2, ZF - 2.6);
    s.box(lt, X0 + 5.5, X0 + 12.9, TOP + 2.8, TOP + 3.05, ZB + 0.9, ZF - 2.3, true);
    s.box(con, 4, 9.5, TOP, TOP + 1.9, ZB + 2, ZF - 4);
    s.flush();
    b.cyl(1.0, 1.2, P.cladGrey, { at: [X0 + 9.2, TOP + 3.05, -10.4], segs: 10, jitter: false });
    b.collider(X1 - X0 + 1, lz - ZB + 0.4, { at: [cx, 0, (lz + ZB) / 2] });
    for (const x of xs) b.collider(0.8, 0.8, { at: [x, 0, ZF] });

    // ------------------------------------------------ the council chamber: a windowless box with splayed walls on four piers
    const ox = 13.6, oz = 8.4, oy = 3.0;
    b.group({ at: [ox, 0, oz] }, () => {
      const c = new Soup(b);
      for (const x of [-4.2, 4.2]) for (const z of [-3.4, 3.4]) c.block(con, 1.1, oy, 1.1, [x, 0, z]);
      const lo: [number, number] = [6.0, 5.0], hi: [number, number] = [7.3, 6.2], h = 5.6;
      const ring = (p: [number, number], y: number): V3[] => [[-p[0], y, p[1]], [p[0], y, p[1]], [p[0], y, -p[1]], [-p[0], y, -p[1]]];
      const a = ring(lo, oy), d = ring(hi, oy + h);
      for (let i = 0; i < 4; i++) c.quad(i % 2 ? tint(con, -0.02) : con, a[i], a[(i + 1) % 4], d[(i + 1) % 4], d[i]);
      c.quad(dk, a[3], a[2], a[1], a[0]);
      // the marks of the boards it was cast in
      for (let k = 1; k < 6; k++) {
        const t = k / 6;
        const r = ring([lo[0] + (hi[0] - lo[0]) * t + 0.02, lo[1] + (hi[1] - lo[1]) * t + 0.02], oy + h * t);
        const q = ring([lo[0] + (hi[0] - lo[0]) * (t + 0.012) + 0.02, lo[1] + (hi[1] - lo[1]) * (t + 0.012) + 0.02], oy + h * (t + 0.012));
        for (let i = 0; i < 4; i++) c.quad(dk, r[i], r[(i + 1) % 4], q[(i + 1) % 4], q[i]);
      }
      // a slot of glass all round under a heavy roof whose edge lifts to the front
      c.box(P.windowDark, -6.7, 6.7, oy + h, oy + h + 0.5, -5.6, 5.6);
      c.flush();
      // five shallow concrete vaults side by side
      const vw = 15.4 / 5;
      for (let i = 0; i < 5; i++) b.vault(vw, 13.4, lt, { at: [-7.7 + vw * (i + 0.5), oy + h + 0.5, 0], squash: 0.45, segs: 6, jitter: false });
      b.box(15.4, 0.3, 13.0, con, { at: [0, oy + h + 0.4, 0], jitter: false });
    });
    for (const x of [-4.2, 4.2]) for (const z of [-3.4, 3.4]) b.collider(1.2, 1.2, { at: [ox + x, 0, oz + z] });
    // the bridge to the offices, and the stair under the chamber
    b.box(3.0, 0.35, 6.4, lt, { at: [ox, G - 0.05, 0.2], jitter: false });
    b.box(2.6, 2.4, 6.2, P.glass, { at: [ox, G + 0.3, 0.2], mat: 'glass', jitter: false });
    b.box(3.0, 0.3, 6.4, lt, { at: [ox, G + 2.7, 0.2], jitter: false });
    b.stairs(2.6, oy, 5.4, 12, lt, { at: [ox, 0, oz + 1.2] });

    // ------------------------------------------------ the square
    const q = new Soup(b);
    q.box(P.paving, -23, 23, 0, 0.05, ZF - 2, 17.4);
    for (let i = 0; i < 8; i++) q.box(tint(P.paving, -0.07), -22.4 + i * 3.6, -22.2 + i * 3.6, 0.05, 0.07, -1.8, 17.2);
    for (let i = 0; i < 5; i++) q.box(tint(P.paving, -0.07), -23, 5.4, 0.05, 0.07, -0.6 + i * 3.9, -0.4 + i * 3.9);
    // a shallow pool with a stone, and concrete benches
    q.box(con, -9.6, 0.6, 0, 0.42, 5.4, 11.2);
    q.box(P.water, -9.2, 0.2, 0.42, 0.44, 5.8, 10.8);
    for (const x of [-13.6, 3.4]) { q.box(con, x - 0.35, x + 0.35, 0.32, 0.46, 5.8, 10.8, true); for (const z of [6.4, 10.2]) q.block(con, 0.5, 0.32, 0.3, [x, 0, z]); }
    // bicycles under the slab, as plain dark shapes in a rack
    q.flush();
    for (let i = 0; i < 9; i++) { const x = -18.6 + i * 0.7; q.block(P.iron, 0.05, 0.5, 1.5, [x, 0.25, 1.6], true); q.block([P.cladBlue, P.doorRed, P.doorBlack][i % 3], 0.07, 0.12, 0.9, [x, 0.8, 1.6], true); }
    b.loose(() => q.flush());
    q.box(P.hedge, -23, -8, 0, 0.8, -17.6, -16.9);
    q.flush();
    b.blob(0.9, P.ishigaki, { at: [-6.6, 0.6, 8.2], stretch: [1.2, 1, 0.8], jitter: false });
    b.blob(0.5, P.ishigakiMoss, { at: [-4.9, 0.5, 9.0], jitter: false });
    b.collider(10.4, 6, { at: [-4.5, 0, 8.3] });
    flagpole(b, [-19.6, 0, 12], 12);
    flagpole(b, [-17.0, 0, 12], 12, { flag: 'plain', color: P.cladBlue });
    flagpole(b, [-14.4, 0, 12], 12, { flag: 'plain', color: P.cladGreen });
    for (const [x, z] of [[-21, 5.4], [-21, 15.6], [2.8, 15.4]]) b.tree(6, { at: [x, 0, z] });
    car(b, 'sixties', mix(P.cream, P.white, 0.4), [8.2, 0.05, 15.2], Math.PI / 2);
    b.light([-2, 0, ZF - 1], 9, 0xeaf0ff);
    b.light([8, 0, ZF - 1], 9, 0xeaf0ff);

    // ------------------------------------------------ 1998: steel braces across alternate bays, front and back
    if (b.since(1998)) {
      const st = mix(P.steel, P.glassGreen, 0.25);
      for (const [z, e] of [[ZF + OUT + 0.36, 1], [ZB - OUT - 0.36, -1]] as const) {
        for (const i of e > 0 ? [0, 2, 4, 6] : [0, 3, 6]) {
          const xa = xs[i] + 0.1, xb = xs[i + 1] - 0.1;
          for (let k = 0; k < 4; k++) {
            const ya = G + F * k + 0.05, yb = ya + F - 0.1;
            const xm = (xa + xb) / 2;
            b.beam([xa, ya, z], [xm, yb, z], 0.26, 0.26, st, { jitter: false });
            b.beam([xb, ya, z], [xm, yb, z], 0.26, 0.26, st, { jitter: false });
          }
          for (const x of [xa, xb]) b.box(0.28, F * 4, 0.28, st, { at: [x, G, z], jitter: false });
          for (let k = 0; k <= 4; k++) b.box(xb - xa, 0.24, 0.28, st, { at: [(xa + xb) / 2, G + F * k - 0.12, z], jitter: false });
          // steel columns carry the frames down to new footings
          for (const x of [xa, xb]) b.box(0.4, G, 0.4, st, { at: [x, 0, z - e * 0.02], jitter: false });
        }
      }
    }
  },
};
