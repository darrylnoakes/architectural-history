import { P, car, lamp, mix, tint, type BuildingDef } from '@ah/kit';
import { Soup, flagpole, type Face, type V3 } from './shared';

/*
 * Stands alone on 60 x 42, on new ground: the roofed square opens to the road (+Z). Cars come in at
 * the right rear, by the disaster store; the planner may put a car park behind (-Z).
 */

const F = 3.85;
const X0 = -27, X1 = 15;
const Z0 = -17.5, Z1 = 1.5;

export const timberCityHall: BuildingDef = {
  id: 'timber-city-hall',
  name: 'Timber-clad city hall',
  style: 'Reiwa, engineered timber and steel',
  date: '2023',
  summary:
    'The next city hall is low and long, and its architects wanted it to feel like the edge of a house: four storeys, each under its own deep eave, with slats over the glass and a roofed square on the street where a market or a bon dance can be held in the rain. ' +
    'The frame is steel, but the walls that resist earthquakes are cross-laminated timber (CLT), boards glued crosswise into solid panels, which Japanese building rules have allowed for general use since 2016. ' +
    'It is planned first of all for a disaster: it should still work after a great earthquake, with a generator, stores of water and food and rooms that become a headquarters. The city of 1967 was growing; this one plans for fewer people and older ones.',
  materials: ['steel frame', 'cross-laminated timber (CLT) walls', 'slats of cedar and of aluminium finished like timber', 'insulating glass', 'sheet metal roof', 'solar panels'],
  lookFor: [
    { label: 'Long eaves', note: 'Every storey has one, thin at the edge and lined with timber, to keep high summer sun off the glass and let low winter sun in: one of the oldest devices in Japanese building.', at: [-20, F * 2 + 0.2, 4.1] },
    { label: 'Slats', note: 'Upright slats screen the glass and make a big office look light and close-grained. On outside walls they are often aluminium with a timber finish, because real cedar greys and needs renewing.', at: [-18, F * 1.5, 2.4] },
    { label: 'Walls of cross-laminated timber', note: 'Solid timber panels, left bare on the inside behind the glass, stiffen the steel frame against earthquakes.', at: [-4.5, 1.9, 1.8] },
    { label: 'Roofed square', note: 'A public place under one big roof on slim posts, open day and night, that belongs to whoever is using it.', at: [18, 4.6, 18.4] },
    { label: 'Disaster store', note: 'Water, food, blankets and folding lavatories for people who cannot go home, with tanks and a generator beside it.', at: [22.6, 2.4, -7.7] },
  ],
  modelledOn:
    'After Moriyama City Hall, Shiga, reduced and simplified: basic design by Kengo Kuma and Associates with Yasui Architects, detailed design and construction by Takenaka, opened in August 2023. It has four storeys, a steel frame with CLT walls and wood-toned louvres outside, and a public square under a deep eave. The arrangement here, the form of the roofed square and the store are generic',
  influences: ['pritzker-generation'],
  build(b) {
    const wood = mix(P.cedar, P.hinokiAged, 0.45), pale = mix(P.pine, P.hinoki, 0.5), metal = P.cladGrey;
    const s = new Soup(b);

    // ------------------------------------------------ four storeys, the upper ones drawn in, each under its own eave
    const lv = [
      { x0: X0, x1: X1, z0: Z0, z1: Z1 },
      { x0: X0, x1: X1, z0: Z0, z1: Z1 },
      { x0: X0 + 1.5, x1: X1 - 3, z0: Z0, z1: Z1 - 1.2 },
      { x0: X0 + 3, x1: X1 - 9, z0: Z0 + 1, z1: Z1 - 2.6 },
    ];
    lv.forEach((l, k) => {
      const y = F * k;
      const w = l.x1 - l.x0, d = l.z1 - l.z0, cx = (l.x0 + l.x1) / 2, cz = (l.z0 + l.z1) / 2;
      s.box(P.white, l.x0, l.x1, y, y + F - 0.08, l.z0, l.z1);
      const sides: [Face, V3, number][] = [['+z', [cx, y, l.z1], w], ['-z', [cx, y, l.z0], w], ['+x', [l.x1, y, cz], d], ['-x', [l.x0, y, cz], d]];
      for (const [face, at, len] of sides) {
        const n = Math.round(len / 3);
        const p = len / n;
        for (let i = 0; i < n; i++) {
          const u = -len / 2 + p * (i + 0.5);
          // on each side a few bays are timber panels, the rest glass
          const solid = face === '-z' ? (i + k) % 3 === 0 : (i * 3 + k * 4) % 7 === 0 || (face === '+z' && k === 0 && i === 7);
          if (solid) {
            s.rect(pale, at, face, u, 0.1, p - 0.1, F - 0.5, 0.05);
            for (const q of [-0.5, 0.5]) s.rect(tint(pale, -0.1), at, face, u + q * p * 0.5, 0.1, 0.04, F - 0.5, 0.06);
          } else {
            for (const q of [-0.25, 0.25]) s.rect(P.windowDark, at, face, u + q * p, 0.12, p / 2 - 0.09, F - 0.62, 0.05);
          }
        }
        // slats: over the upper storeys, in runs that leave gaps
        if (k === 0) continue;
        const m = Math.round(len / 0.5);
        for (let i = 0; i <= m; i++) {
          const run = Math.floor(i / 12);
          if ((run + k) % 3 === 0) continue;
          if (face === '-z' && i % 2) continue;
          const u = -len / 2 + (len * i) / m;
          const a = face === '+z' ? 0 : face === '+x' ? Math.PI / 2 : face === '-z' ? Math.PI : -Math.PI / 2;
          const c = Math.cos(a), sn = Math.sin(a);
          const o = (uu: number, oo: number, v: number): V3 => [at[0] + c * uu + sn * oo, at[1] + v, at[2] - sn * uu + c * oo];
          const col = i % 5 === 0 ? tint(wood, 0.05) : wood;
          const a0 = 0.45, a1 = 0.68, h = F - 0.42, t = 0.04;
          s.quad(col, o(u - t, a1, 0.0), o(u + t, a1, 0.0), o(u + t, a1, h), o(u - t, a1, h));
          s.quad(col, o(u + t, a1, 0.0), o(u + t, a0, 0.0), o(u + t, a0, h), o(u + t, a1, h));
          s.quad(col, o(u - t, a0, 0.0), o(u - t, a1, 0.0), o(u - t, a1, h), o(u - t, a0, h));
        }
      }
      // the eave over this storey: a thin metal edge, timber beneath, longest to the front
      const e = [2.5, 2.5, 2.3][k];
      if (e) {
        const yy = y + F;
        s.box(metal, l.x0 - 1.4, l.x1 + 1.4, yy - 0.16, yy + 0.02, l.z0 - 1.3, l.z1 + e);
        s.box(wood, l.x0 - 1.3, l.x1 + 1.3, yy - 0.26, yy - 0.16, l.z0 - 1.2, l.z1 + e - 0.1, true);
        // battens under the front eave
        for (let x = l.x0; x < l.x1; x += 1.5) s.box(tint(wood, -0.08), x - 0.05, x + 0.05, yy - 0.42, yy - 0.26, l.z1, l.z1 + e - 0.25, true);
      }
    });
    s.flush();
    // slim steel posts under the front eaves
    for (let i = 0; i < 8; i++) b.box(0.14, F * 2 - 0.2, 0.14, P.white, { at: [X0 + 1.5 + i * 5.2, 0, Z1 + 2.15], jitter: false });
    // the top roof: one broad low hip of folded metal, with rows of panels on its slopes
    const tl = lv[3];
    const top = F * 4;
    const tw = tl.x1 - tl.x0, td = tl.z1 - tl.z0, tcx = (tl.x0 + tl.x1) / 2, tcz = (tl.z0 + tl.z1) / 2;
    const rise = 1.7, ov = 2.4;
    b.box(tw + ov * 2 - 0.2, 0.12, td + ov * 2 - 0.2, wood, { at: [tcx, top - 0.14, tcz], jitter: false });
    b.box(tw + ov * 2, 0.2, td + ov * 2, metal, { at: [tcx, top - 0.02, tcz], jitter: false });
    b.hip(tw + ov * 2, td + ov * 2, rise, tint(metal, 0.06), { at: [tcx, top + 0.18, tcz], jitter: false });
    const pv = new Soup(b);
    const half = td / 2 + ov;
    const on = (x: number, z: number): V3 => [x, top + 0.18 + rise * (1 - Math.abs(z) / half) + 0.12, tcz + z];
    for (const e of [1, -1]) for (let r = 0; r < 3; r++) {
      const z0 = e * (1.4 + r * 2.5), z1 = e * (3.5 + r * 2.5);
      const L = tw / 2 + ov - half * (Math.abs(z1) / half) * 0.98 - 0.0;
      const reach = Math.min(tw / 2 + ov - half + (half - Math.abs(z0)) * 0 + Math.abs(z0), L + 6);
      const n = Math.floor((reach * 2) / 2.0);
      for (let i = 0; i < n; i++) {
        const x = tcx - n + i * 2.0 + 0.06;
        pv.quad(P.solar, on(x, z0), on(x + 1.88, z0), on(x + 1.88, z1), on(x, z1));
      }
    }
    // plant and a planted terrace on the lower roofs to the right
    const y3 = F * 3 + 0.02;
    pv.box(P.white, tl.x1 + 2.9, tl.x1 + 5.2, y3, y3 + 1.4, -15, -10);
    pv.box(P.hedge, tl.x1 + 2.8, tl.x1 + 5.6, y3, y3 + 0.5, -7, -3);
    pv.flush();
    b.collider(X1 - X0, Z1 - Z0, { at: [(X0 + X1) / 2, 0, (Z0 + Z1) / 2] });

    // ------------------------------------------------ the entrance: glass doors, a warm lit lobby
    const g = new Soup(b);
    g.rect(P.stainless, [6.8, 0, Z1], '+z', 0, 0.05, 3.4, 2.7, 0.12, true);
    for (const q of [-0.8, 0.8]) g.rect(P.glassDark, [6.8, 0, Z1], '+z', q, 0.12, 1.5, 2.5, 0.15);
    g.block(P.windowLit, 2.2, 0.28, 0.12, [6.8, 2.95, Z1 + 0.1], true);

    // ------------------------------------------------ the roofed square
    const rx0 = 4.5, rx1 = 28.2, rz0 = 4.8, rz1 = 18.8, ry = 5.4;
    g.box(metal, rx0, rx1, ry + 0.5, ry + 0.68, rz0, rz1);
    g.box(wood, rx0 + 0.1, rx1 - 0.1, ry + 0.4, ry + 0.5, rz0 + 0.1, rz1 - 0.1, true);
    // a grid of laminated beams, thin and close
    for (let x = rx0 + 0.9; x < rx1; x += 1.98) g.box(pale, x - 0.07, x + 0.07, ry, ry + 0.4, rz0 + 0.3, rz1 - 0.3, true);
    for (const z of [7.2, 11.8, 16.4]) g.box(tint(pale, -0.05), rx0 + 0.4, rx1 - 0.4, ry - 0.28, ry, z - 0.11, z + 0.11, true);
    // rows of panels on it, and a slot of glass to let light down
    for (let i = 0; i < 9; i++) for (const z of [6.0, 14.2]) g.quad(P.solar, [rx0 + 1.5 + i * 2.4, ry + 0.74, z + 3.6], [rx0 + 3.6 + i * 2.4, ry + 0.74, z + 3.6], [rx0 + 3.6 + i * 2.4, ry + 0.95, z], [rx0 + 1.5 + i * 2.4, ry + 0.95, z]);
    g.box(P.glassGreen, rx0 + 1, rx1 - 1, ry + 0.68, ry + 0.75, 10.7, 13.2);
    g.box(P.paving, 3.5, 29, 0, 0.05, 2.5, 20.4);
    for (let i = 0; i < 6; i++) g.box(tint(P.paving, -0.06), 3.5, 29, 0.05, 0.065, 4 + i * 2.8, 4.12 + i * 2.8);
    // long timber benches, market tables, planters
    for (const [x, z] of [[9, 9.4], [9, 14.4], [16, 14.4]]) { g.block(pale, 3.4, 0.1, 0.6, [x, 0.38, z], true); for (const e of [-1.3, 1.3]) g.block(P.iron, 0.12, 0.38, 0.5, [x + e, 0.05, z]); }
    g.flush();
    for (const x of [17.5, 21, 24.5]) { g.block(P.white, 2.0, 0.08, 0.8, [x, 0.8, 8.4], true); for (const e of [-0.9, 0.9]) g.block(P.steel, 0.06, 0.75, 0.6, [x + e, 0.05, 8.4]); for (let i = 0; i < 3; i++) g.block([P.cladGreen, P.cladYellow, P.tileRed][i], 0.5, 0.18, 0.5, [x - 0.6 + i * 0.6, 0.88, 8.4]); }
    b.loose(() => g.flush()); // market tables and what is on them
    for (let i = 0; i < 4; i++) g.block(P.windowLit, 0.12, 0.08, 9.6, [7.4 + i * 5.94, ry - 0.36, 11.8], true);
    g.flush();
    // the posts, in leaning pairs
    for (const x of [7.4, 13.3, 19.3, 25.2]) for (const z of [7.2, 16.4]) for (const e of [1, -1]) b.beam([x, 0, z], [x + e * 1.1, ry - 0.2, z], 0.2, 0.2, pale, { jitter: false });
    for (const x of [10.4, 16.3, 22.3]) b.light([x, 0, 11.8], 7, 0xfff0d8);
    b.light([6.8, 0, Z1 + 2], 5, 0xfff0d8);

    // ------------------------------------------------ the disaster store, its tank and generator
    const dx = 22.6, dz = -12.6;
    b.box(9.4, 3.5, 9.4, P.sidingGrey, { at: [dx, 0, dz], jitter: false });
    b.box(10.4, 0.2, 10.8, metal, { at: [dx, 3.5, dz + 0.3], jitter: false });
    const st = new Soup(b);
    for (const u of [-3, 0, 3]) { st.rect(P.aluminium, [dx, 0, dz + 4.7], '+z', u, 0.05, 2.6, 2.8, 0.06, true); for (let i = 1; i < 6; i++) st.rect(P.steel, [dx, 0, dz + 4.7], '+z', u, i * 0.47, 2.6, 0.04, 0.08); }
    for (const e of [1, -1]) for (let i = 0; i < 14; i++) st.rect(wood, [dx + e * 4.7, 0, dz], e > 0 ? '+x' : '-x', -4.4 + i * 0.68, 0.1, 0.4, 3.3, 0.05);
    st.rect(P.cladGreen, [dx, 0, dz + 4.7], '+z', 0, 2.95, 3.4, 0.4, 0.09);
    st.box(P.white, 16.6, 17.3, 0, 1.9, -16.8, -12.8);
    st.box(P.grass, -29, 3.4, 0, 0.07, 5.2, 20.4);
    st.box(P.paving, -29, 3.4, 0, 0.05, 1.5, 5.2);
    st.box(P.paving, -29, 29, 0, 0.04, -20.4, -17.5);
    st.box(P.tarmac, 16, 29, 0, 0.03, -20.4, 2.5);
    for (const x of [18.4, 21.2, 24.0, 26.8]) st.box(P.white, x - 0.05, x + 0.05, 0.03, 0.045, -6.4, -1.4);
    st.block(P.white, 0.4, 1.4, 0.3, [22.6, 0, 0.2]); // a car charger
    st.block(P.cladGreen, 0.3, 0.25, 0.05, [22.6, 1.0, 0.37], true);
    st.flush();
    b.cyl(1.2, 2.6, P.cladWhite, { at: [28.0 - 0.1, 0, -18.2], segs: 10, jitter: false });
    b.collider(9.4, 9.4, { at: [dx, 0, dz] });
    car(b, 'modern', P.white, [22.6, 0.03, -3.4], 0);
    flagpole(b, [-26.4, 0, 18.4], 10);
    flagpole(b, [-24.0, 0, 18.4], 10, { flag: 'plain', color: P.cladGreen });
    for (const [x, z, h] of [[-19, 13.5, 7], [-11.5, 16.4, 6], [-3.4, 12.5, 7], [-15, 9, 4.6], [0.6, 17.6, 5]]) b.tree(h, { at: [x, 0, z] });
    b.box(22, 0.42, 0.7, P.concreteWhite, { at: [-12.6, 0, 7.0], jitter: false });
    lamp(b, 'modern', [-28.2, 0, 14], Math.PI / 2);
  },
};
