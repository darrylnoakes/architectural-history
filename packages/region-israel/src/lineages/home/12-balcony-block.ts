import { P, citrusTree, mix, solarHeater, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { Mesh, SHADE, bx, flats, floors, hand, maybe, onPlane, oneOf, size, trait, washing, waterTank, type Rect } from './shared';

type Edge = { x: number; z: number; nx: number; nz: number }[];

/** A strip standing along an edge, `out` from it, from y0 to y1; or, given two distances, a level one at y0. */
function strip(M: Mesh, e: Edge, y0: number, y1: number, out: number, out2 = out): void {
  for (let i = 0; i + 1 < e.length; i++) {
    const p = (k: number, y: number, o: number): Vec3 => [e[k].x + e[k].nx * o, y, e[k].z + e[k].nz * o];
    M.quad(p(i, y0, out), p(i + 1, y0, out), p(i + 1, y1, out2), p(i, y1, out2));
  }
}

/** Windows on one floor, each a pane in a frame with a bar: 6 triangles. Call inside `onPlane`. */
function windows(b: Builder, rects: Rect[], frame: number): void {
  flats(b, rects.map(([u, v, w, h]): Rect => [u, v - 0.06, w + 0.14, h + 0.13]), frame, 0.02);
  for (const r of rects) flats(b, [r], P.windowDark, 0.035);
  flats(b, rects.map(([u, v, w, h]): Rect => [u - w * 0.17, v, 0.05, h]), frame, 0.05);
}

/** 1934: six flats in a white block with long balconies, standing free in its garden. It wants a plot of 18 × 20. */
export const balconyBlock: BuildingDef = {
  id: 'balcony-block',
  name: 'White balcony block',
  style: 'International Style',
  date: '1934',
  summary:
    'Between 1933 and 1948 whole streets of Tel Aviv, and corners of every other Jewish town in the country, were built like this: plain white walls on a concrete frame, no ornament, and light and air on all four sides. Many of the architects had trained in Europe, and some had fled it. ' +
    'What was changed for the climate is the point. Glass walls shrink to modest windows, and long deep balconies shade them and catch the sea breeze in the evening. ' +
    'The front half stands on posts, with the garden running under it.',
  materials: ['reinforced concrete frame', 'silicate brick or block', 'white lime-cement plaster', 'steel windows'],
  lookFor: [
    { label: 'Balcony with a slot', note: 'The solid front gives privacy. The line of shadow under it lets the breeze through to people sitting behind.', at: [0, 7.2, 8.0] },
    { label: 'Rounded corner', note: 'Curves had come from Erich Mendelsohn’s shops in Germany. Few builders could afford more than one.', at: [7.6, 7.0, 7.0] },
    { label: 'Stair window', note: 'One tall strip of glass lights the whole stair, and at night it shows the way in.', at: [-6.3, 6.8, 6.6] },
    { label: 'Stilts', note: 'Posts lift the front rooms so that air and garden pass below. The idea is Le Corbusier’s; the first here is usually dated to 1933.', at: [2.6, 1.5, 5.4] },
    { label: 'Roof', note: 'A flat roof shared by all six flats, with a wash-house and a pergola to sit under.', at: [-1.5, 13.6, -2.0] },
  ],
  modelledOn: 'Generic, from the three- and four-storey blocks of Tel Aviv, whose “White City” joined the World Heritage List in 2003, and smaller ones in Rehovot and Rishon LeZion.',
  influences: ['white-city', 'solar-heater'],
  revisions: [
    { year: 1965, note: 'By about 1965 many balconies are closed with louvred shutters to win a room, the plaster is stained, and there is a solar water heater for each flat on the roof.' },
    { year: 2012, note: 'By 2012 the block has been strengthened against earthquakes under a national scheme approved in 2005, TAMA 38, which paid for the work with new flats on top. There is a lift tower, a stack of concrete safe rooms at the side and two more floors, set back, and the balconies are open again under fresh plaster.' },
  ],
  build(b) {
    const s = hand(b), renewed = b.since(2012), tired = b.since(1965) && !renewed;
    const base = oneOf(b, 'wall', [P.whiteCityPlaster, P.whiteCityCream, P.whiteCityPlaster, mix(P.whiteCityCream, P.whiteCityPlaster, 0.5)]), wall = tired ? mix(base, P.shikunPlaster, 0.45) : base, frame = tired || renewed ? P.white : P.steel;
    const y0 = 2.75, st = 3.1, n = 3, H = y0 + n * st, zb = -8.5, zf = 6.5, X = 7, r = 2.4, zm = -1.2;
    {
      // ---- the garden, the path and the low wall
      floors(b, [[-8.8, 8.8, zm, 9.4]], 0.02, mix(P.rendzinaSoil, P.oliveLeaf, 0.45));
      floors(b, [[-s * 7.1, -s * 5.4, zm, 9.6]], 0.04, tint(P.concreteRaw, 0.05));
      bx(b, -s * 5.3, s * 8.9, 0, 0.7, 9.45, 9.7, wall);
      bx(b, -s * 8.9, -s * 7.2, 0, 0.7, 9.45, 9.7, wall);

      // ---- the plan: square but for one round corner at the front
      const E: Edge = [{ x: -s * X, z: zf, nx: 0, nz: 1 }, { x: s * (X - r), z: zf, nx: 0, nz: 1 }];
      const k = 6;
      for (let i = 1; i < k; i++) { const a = (i / k) * (Math.PI / 2); E.push({ x: s * (X - r + Math.sin(a) * r), z: zf - r + Math.cos(a) * r, nx: s * Math.sin(a), nz: Math.cos(a) }); }
      E.push({ x: s * X, z: zf - r, nx: s, nz: 0 }, { x: s * X, z: zb, nx: s, nz: 0 });
      const M = new Mesh(), R = new Mesh(), U = new Mesh(), T = new Mesh(), c: Vec3 = [0, 0, 0];
      strip(M, E, y0, H + 0.75, 0);
      strip(T, E, H + 0.75, H + 0.75, 0, -0.18);
      strip(T, E, H + 0.05, H + 0.75, -0.18);
      M.quad([-s * X, y0, zf], [-s * X, y0, zb], [-s * X, H + 0.75, zb], [-s * X, H + 0.75, zf]).quad([-X, y0, zb], [X, y0, zb], [X, H + 0.75, zb], [-X, H + 0.75, zb]);
      T.quad([-s * (X - 0.18), H, zf], [-s * (X - 0.18), H, zb], [-s * (X - 0.18), H + 0.75, zb], [-s * (X - 0.18), H + 0.75, zf]).quad([-X, H, zb + 0.18], [X, H, zb + 0.18], [X, H + 0.75, zb + 0.18], [-X, H + 0.75, zb + 0.18]);
      const ring = [...E.map((e): [number, number] => [e.x, e.z]), [-s * X, zb] as [number, number]];
      for (const [L, y] of [[R, H + 0.05], [U, y0]] as const) for (let i = 0; i < ring.length; i++) { const p = ring[i], q = ring[(i + 1) % ring.length]; L.tri([c[0], y, c[2]], [p[0], y, p[1]], [q[0], y, q[1]]); }
      M.add(b, wall); T.add(b, tint(wall, -0.02)); R.add(b, tint(P.concreteRaw, 0.06)); U.add(b, tint(wall, -0.05));

      // ---- the ground floor: shut at the back, posts in front, the entrance beside them
      bx(b, -X + 0.02, X - 0.02, 0, y0, zb + 0.02, zm, tint(wall, -0.015));
      bx(b, -s * 6.95, -s * 5.2, 0, y0, zm, 4.6, tint(wall, -0.01));
      for (const x of [-s * 3.0, s * 0.9, s * 4.8]) for (const z of [1.8, 5.6]) bx(b, x - 0.17, x + 0.17, 0, y0, z - 0.17, z + 0.17, tint(wall, -0.02));
      onPlane(b, '+z', 4.6, () => { flats(b, [[-s * 6.1, 0, 1.2, 2.25]], P.windowDark, 0.03); flats(b, [[-s * 6.1, 0, 0.06, 2.25], [-s * 6.1, 1.0, 1.2, 0.07]], P.steel, 0.045); });
      bx(b, -s * 6.95, -s * 5.1, 2.4, 2.52, 4.6, 5.9, wall);
      b.light([-s * 6.1, 0, 5.6], 2.6);
      onPlane(b, '+z', zm, () => windows(b, [[-s * 2.6, 1.2, 1.1, 0.9], [s * 2.2, 1.2, 1.1, 0.9]], frame));

      // ---- the stair window, a little proud of the wall
      onPlane(b, '+z', zf, () => {
        const u = -s * 6.2, v = y0 + 0.5, h = n * st - 0.9;
        flats(b, [[u, v - 0.1, 1.2, h + 0.2]], tint(wall, 0.03), 0.02);
        for (let i = 0; i < 3; i++) flats(b, [[u, v + (h * i) / 3, 1.0, h / 3]], P.windowDark, 0.035);
        const bars: Rect[] = [[u, v, 0.05, h]];
        for (let i = 0; i <= 14; i++) bars.push([u, v + (h * i) / 14 - 0.02, 1.0, 0.045]);
        flats(b, bars, P.steel, 0.05);
      });

      // ---- the balconies: a floor, a line of shadow, a solid front, round the corner and along the side
      const B = E.slice(1, -1), from = -s * 4.9, end = size(b, 'side', -1.5, 1.5, 0.4), out = 1.45;
      const P2: Edge = [{ x: from, z: zf, nx: 0, nz: 1 }, ...B, { x: s * X, z: end, nx: s, nz: 0 }];
      const W = new Mesh(), F = new Mesh(), D = new Mesh(), I = new Mesh();
      for (let f = 0; f < n; f++) {
        const y = y0 + f * st;
        strip(W, P2, y - 0.02, y + 0.16, out);
        strip(D, P2, y + 0.16, y + 0.38, out - 0.07);
        strip(W, P2, y + 0.38, y + 1.1, out);
        strip(I, P2, y + 0.16, y + 1.1, out - 0.12);
        strip(W, P2, y + 1.1, y + 1.1, out, out - 0.12);
        strip(F, P2, y + 0.16, y + 0.16, 0, out);
        strip(I, P2, y - 0.02, y - 0.02, 0, out);
        W.quad([from, y - 0.02, zf], [from, y - 0.02, zf + out], [from, y + 1.1, zf + out], [from, y + 1.1, zf]);
        W.quad([s * X, y - 0.02, end], [s * (X + out), y - 0.02, end], [s * (X + out), y + 1.1, end], [s * X, y + 1.1, end]);
        onPlane(b, '+z', zf, () => windows(b, [[-s * 3.2, y + 0.18, 2.0, 2.15], [-s * 0.4, y + 0.95, 1.5, 1.35], [s * 2.6, y + 0.18, 2.3, 2.15]], frame));
        onPlane(b, s > 0 ? '+x' : '-x', s * X, (u) => windows(b, [[u((zf - r + end) / 2), y + 0.18, 1.8, 2.15], [u(-3.6), y + 1.0, 1.5, 1.3], [u(-6.8), y + 1.0, 1.1, 1.3]], frame));
        if (!renewed) onPlane(b, s > 0 ? '-x' : '+x', -s * X, (u) => windows(b, [[u(2.6), y + 1.0, 1.3, 1.3], [u(-1.6), y + 1.4, 0.7, 0.8], [u(-5.8), y + 1.0, 1.5, 1.3]], frame));
        onPlane(b, '-z', zb, (u) => windows(b, [[u(-5.2), y + 1.0, 1.5, 1.3], [u(-2.4), y + 1.4, 0.7, 0.8], [u(2.4), y + 1.4, 0.7, 0.8], [u(5.2), y + 1.0, 1.5, 1.3]], frame));
        // canopies as thin as a shelf over the windows that have no balcony above
        if (f === n - 1) { const C = new Mesh(); strip(C, P2, y + 2.75, y + 2.75, 0, 0.75); strip(C, P2, y + 2.75, y + 2.87, 0.75); strip(C, P2, y + 2.87, y + 2.87, 0, 0.75); C.add(b, wall); }
      }
      W.add(b, wall); F.add(b, mix(P.terracotta, wall, 0.55)); D.add(b, mix(SHADE, wall, 0.25)); I.add(b, tint(wall, -0.06));

      // ---- the roof: the stair head, the wash-house, the pergola
      if (!renewed) {
        bx(b, -s * 6.7, -s * 4.0, H, H + 2.5, 1.0, 5.6, wall);
        bx(b, -s * 6.9, -s * 3.8, H + 2.5, H + 2.62, 0.8, 5.8, wall);
        onPlane(b, s > 0 ? '+x' : '-x', -s * 4.0, (u) => flats(b, [[u(2.0), H + 0.05, 0.85, 2.0], [u(4.2), H + 1.2, 1.2, 0.7]], P.windowDark, 0.02));
        const px = s * 0.8;
        for (const x of [px - 2.4, px + 2.4]) for (const z of [-4.2, -0.6]) bx(b, x - 0.09, x + 0.09, H, H + 2.35, z - 0.09, z + 0.09, wall);
        for (const z of [-4.2, -0.6]) bx(b, px - 2.8, px + 2.8, H + 2.35, H + 2.55, z - 0.09, z + 0.09, wall);
        for (let i = 0; i < 6; i++) bx(b, px - 2.5 + i - 0.05, px - 2.5 + i + 0.05, H + 2.55, H + 2.7, -4.7, -0.1, wall);
        washing(b, [-s * 3.4, H + 1.8, 4.6], [s * 1.6, H + 1.8, 4.6], [P.white, 0xc9d4dc, 0xd8a04a, 0x4a6a8a], 'line', 1.8);
      }
      if (maybe(b, 'tree', 0.7)) citrusTree(b, 3.0, [s * 7.6, 0, 8.6], { fruit: false });
      for (let i = 0; i < 3; i++) b.blob(0.55, tint(P.citrusLeaf, i * 0.03), { at: [s * (1.2 + i * 1.7), 0.4, 8.9], detail: 0, stretch: [1.4, 0.8, 0.9] });

      // ---- 1965: rooms won from the balconies, and hot water from the sun
      if (tired) {
        const S = new Mesh(), L = new Mesh();
        for (let f = 0; f < n; f++) for (let i = 0; i < 3; i++) {
          if (trait(b, `shut ${f}${i}`) < 0.42) continue;
          const y = y0 + f * st + 1.1, a = from + (s * (X - r) - from) * (i / 3) + s * 0.05, c2 = from + (s * (X - r) - from) * ((i + 1) / 3) - s * 0.05, z = zf + out - 0.06, h = st - 1.12;
          S.quad([a, y, z], [c2, y, z], [c2, y + h, z], [a, y + h, z]);
          for (let q = 0; q < 6; q++) L.quad([a, y + 0.12 + (q * h) / 6, z + 0.02], [c2, y + 0.12 + (q * h) / 6, z + 0.02], [c2, y + 0.2 + (q * h) / 6, z + 0.02], [a, y + 0.2 + (q * h) / 6, z + 0.02]);
          if (i === 0) S.quad([a, y, zf], [a, y, z], [a, y + h, z], [a, y + h, zf]);
        }
        const c3 = oneOf(b, 'slats', [0xd9d2be, 0xbfc7b4, 0xcfc4ae]);
        S.add(b, c3); L.add(b, tint(c3, -0.12));
        for (let i = 0; i < 6; i++) solarHeater(b, [s * (4.9 - (i % 3) * 2.2), H + 0.05, i < 3 ? -5.4 : -7.3], 0.12);
        waterTank(b, [-s * 5.2, H + 2.62, 3.2], P.white);
      }
      // ---- 2012: safe rooms, a lift and two more floors
      if (renewed) {
        const N = n + 2, top = y0 + N * st, x0 = -s * X, x1 = -s * (X + 1.85);
        bx(b, x0, x1, 0, top + 0.4, -4.6, 0.4, tint(wall, -0.035));
        onPlane(b, s > 0 ? '-x' : '+x', x1, (u) => {
          const J: Rect[] = [];
          for (let f = 0; f <= N; f++) J.push([u(-2.1), y0 + f * st - 0.05, 5, 0.05]);
          flats(b, J, tint(wall, -0.16), 0.012);
          for (let f = 0; f < N; f++) { flats(b, [[u(-2.1), y0 + f * st + 1.0, 1.0, 1.05]], P.windowDark, 0.015); flats(b, [[u(-2.1) + 0.8, y0 + f * st + 0.95, 0.9, 1.15]], P.steel, 0.05); }
        });
        bx(b, -1.2, 1.2, 0, top + 1.6, zb - 1.35, zb, tint(P.concreteRaw, 0.1));
        onPlane(b, '-z', zb - 1.35, () => flats(b, [[0, 1.0, 0.9, top - 0.6]], P.windowDark, 0.02));
        const zt = zf - 2.6;
        bx(b, -X + 0.7, X - 0.7, H, top, zb + 0.7, zt, wall);
        bx(b, -X + 0.4, X - 0.4, top, top + 0.55, zb + 0.4, zt + 0.5, tint(wall, 0.01));
        bx(b, -X + 0.7, X - 0.7, H + st - 0.12, H + st + 0.1, zt, zt + 1.5, wall);
        for (let f = 0; f < 2; f++) {
          const y = H + f * st, z = f ? zt + 1.45 : zf - 0.1;
          onPlane(b, '+z', zt, () => windows(b, [[-4.2, y + 0.12, 2.4, 2.25], [0, y + 0.12, 2.4, 2.25], [4.2, y + 0.12, 2.4, 2.25]], P.steel));
          onPlane(b, '-z', zb + 0.7, () => windows(b, [[-4.2, y + 1.0, 1.5, 1.3], [4.2, y + 1.0, 1.5, 1.3]], P.steel));
          onPlane(b, s > 0 ? '+x' : '-x', s * (X - 0.7), (u) => windows(b, [[u(-4.6), y + 1.0, 1.5, 1.3], [u(0.5), y + 1.0, 1.8, 1.3]], P.steel));
          if (f) onPlane(b, '+z', z, () => { flats(b, [[0, y + 0.1, X * 2 - 1.5, 0.95]], mix(P.solarGlass, P.white, 0.55), 0); flats(b, [[0, y + 1.05, X * 2 - 1.4, 0.05]], P.steel, 0.01); });
        }
        for (let i = 0; i < 4; i++) solarHeater(b, [s * (4.6 - i * 2.4), top + 0.55, -4.6], 0.12, { upright: true });
      }
    }

    b.collider(X * 2, zm - zb, { at: [0, 0, (zb + zm) / 2] });
    b.collider(1.8, 5.8, { at: [-s * 6.1, 0, 1.7] });
    if (renewed) b.collider(1.85, 5, { at: [-s * (X + 0.92), 0, -2.1] });
    b.collider(14.2, 0.25, { at: [s * 1.8, 0, 9.57] });
  },
};
