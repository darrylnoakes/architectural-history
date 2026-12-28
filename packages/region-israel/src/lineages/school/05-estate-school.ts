import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { SHADE, batch, bench, court, flag, lantern, taps, tree, type Batch, type V } from './shared';

/* Three wings along X, one behind another, joined at their right ends by a covered way; the ball court on the right. */
const X0 = -20.5, X1 = 7.5, BAYS = 8, BAY = (X1 - X0) / BAYS;
const ZC = [-17.5, -4.5, 8.5]; // the middle of each wing: classrooms from -4 to +2, the open corridor to +4
const HN = 4.3, HS = 3.65, HW = 2.55; // the roof on the north and the south, and the corridor's slab
const WY = 9.6; // the covered way's middle
const FX = 27.6, FZ = 22.6; // the fence
const CX0 = 13, CX1 = 26, CZ0 = -8.6, CZ1 = 13.4; // the court

export const estateSchool: BuildingDef = {
  id: 'estate-school',
  name: 'State school of the estate',
  style: 'Post-war concrete, low and spread out',
  date: '1956',
  summary:
    'One-storey wings of concrete and hollow block, set far enough apart for every classroom to have light and wind from two sides. Children cross from wing to wing by an open covered way, since it hardly rains in term time except in winter. ' +
    'A law of 1949 made schooling free and compulsory from the age of five to thirteen, just as the population was doubling. Buildings could not keep up: in the towns many schools taught one shift in the morning and a second in the afternoon, and classes of forty or more were common. ' +
    'The teaching was in Hebrew, which many pupils from Iraq, Romania, Yemen or Morocco met here for the first time and then took home to their parents. Arab citizens had state schools in Arabic.',
  materials: ['concrete frame', 'hollow concrete block', 'sprayed cement plaster, painted ochre', 'asbestos-cement and glass louvres', 'steel shutters'],
  modelledOn: 'Generic, after the many low schools put up by the state and the town councils in the 1950s and 1960s. No one plan was used everywhere.',
  influences: ['mass-housing'],
  lookFor: [
    { label: 'High north windows', note: 'The roof rises to the north, where the light is even and the sun does not come in.', at: [-6, 3.5, ZC[2] - 4.1] },
    { label: 'Louvres', note: 'Slats on the south side, over the roof of the corridor, let hot air out and keep the sun off the desks.', at: [-13, 3.2, ZC[2] + 2.1] },
    { label: 'Open corridor', note: 'A thin concrete slab on posts instead of an inside passage. It was cheap to build and cool.', at: [-8, 2.5, ZC[2] + 4] },
    { label: 'Row of taps', note: 'Cold water for drinking and washing, all along one wall. Behind it are the lavatories.', at: [18.5, 1, -17] },
    { label: 'Mural of plain colours', note: 'Large flat shapes were the cheapest art a school could have, and children could help to paint them.', at: [21.8, 2.4, -17.5] },
    { label: 'Shelter door', note: 'A sloping concrete hood over the stair to a room underground. A law of 1951 required shelters.', at: [23.4, 1.6, -12.4] },
  ],
  revisions: [
    { year: 1975, note: 'The back wing has a second storey with an open gallery and an outside stair. The year is typical.' },
    { year: 1995, note: 'A tower of safe classrooms, with thick concrete walls and steel shutters, stands at the end of the back wing. Rooms of this kind were required in new building after 1992. The year is typical.' },
    { year: 2015, note: 'A steel roof shades the ball court and carries solar panels, whose electricity the school sells or uses. The year is typical.' },
  ],
  build(b) {
    const y75 = b.since(1975), y95 = b.since(1995), y15 = b.since(2015), ochre = P.khedivalOchre, conc = P.concrete;
    batch(b, (m) => {
      m.floor(-FX, FX, -FZ, FZ, 0.03, mix(P.sand, P.summerGrass, 0.35));
      m.floor(X1, 11.8, -22, 16.4, 0.05, P.paving);
      m.floor(8.2, 11, 16.4, FZ, 0.05, P.paving);
      for (const z of ZC.slice(1)) m.floor(X0 + 1, X1, z - 8.2, z - 4.6, 0.045, tint(P.concrete, 0.03)); // yards between the wings
      ZC.forEach((z, i) => wing(m, z, i === 0 && y75, ochre));

      // ---- the covered way: a slab on posts from the back wing to the gate side
      m.box(WY - 1.3, WY + 1.3, 2.7, 2.86, -21, 15.8, conc, { under: true });
      for (let i = 0; i < 9; i++) { const z = -20.6 + i * 4.5; for (const s of [-1, 1]) m.box(WY + s * 1.05 - 0.09, WY + s * 1.05 + 0.09, 0, 2.7, z - 0.09, z + 0.09, tint(conc, 0.05), { top: false }); }

      // ---- lavatories with the mural and the taps
      m.box(13, 25, 0, 3, -21.6, -17.6, tint(P.shikunPlaster, 0.04), { top: false });
      m.box(12.8, 25.2, 3, 3.18, -21.8, -17.3, conc, { under: true });
      for (let i = 0; i < 8; i++) m.pane('-z', -21.6, 13.7 + i * 1.4, 14.5 + i * 1.4, 2.1, 2.7, P.windowDark);
      for (const u of [13.9, 15.2]) m.pane('+z', -17.6, u - 0.42, u + 0.42, 0.05, 2.1, SHADE);
      const a = 16.2, e = 24.8, q = (pts: [number, number][], c: number, n: number) => m.poly('+z', -17.6, pts, c, n);
      q([[a, 1.2], [e, 1.2], [e, 2.85], [a, 2.85]], P.whiteCityCream, 0.03);
      q([[a, 1.2], [a + 3.4, 1.2], [a + 1.8, 2.85], [a, 2.85]], 0x3f7f95, 0.04);
      q([[a + 3.4, 1.2], [a + 5.6, 1.2], [a + 4.6, 2.5]], P.cladRed, 0.045);
      q([[a + 5, 2.85], [a + 6.2, 1.2], [e, 1.2], [e, 2.85]], 0xd9a03c, 0.04);
      q(Array.from({ length: 12 }, (_, i): [number, number] => [a + 6.6 + Math.cos((i * Math.PI) / 6) * 0.55, 2.1 + Math.sin((i * Math.PI) / 6) * 0.55]), 0xf0ead8, 0.05);
      m.at(0, 0, -17.55, 0, () => taps(m, 16.4, 21.6, 0, P.concrete, false));

      // ---- the shelter: a low mound, the sloping hood with a steel door, a vent
      const turf = mix(P.summerGrass, P.grassDry, 0.6);
      m.box(20.4, 26.4, 0, 0.5, -15.4, -10.6, turf);
      for (const x of [22.3, 24.5]) m.poly('+x', x, [[-15, 0.5], [-11.2, 0.5], [-11.2, 2.2], [-12.6, 2.2]], conc, 0);
      m.face([[22.1, 2.24, -12.6], [24.7, 2.24, -12.6], [24.7, 0.5, -15.1], [22.1, 0.5, -15.1]], tint(conc, 0.04));
      m.face([[22.1, 2.24, -12.6], [24.7, 2.24, -12.6], [24.7, 2.24, -11], [22.1, 2.24, -11]], tint(conc, 0.04));
      m.pane('+z', -11.4, 22.3, 24.5, 0, 2.2, 0x5c7466, 0);
      for (const z of [-13.4]) m.box(21, 21.4, 0.5, 1.4, z, z + 0.4, conc);

      // ---- the ball court
      m.floor(CX0, CX1, CZ0, CZ1, 0.05, tint(P.asphalt, 0.1));
      court(m, CX0 + 0.7, CX1 - 0.7, CZ0 + 0.7, CZ1 - 0.7, 0.065, P.white, 'z');
      for (const [z, s] of [[CZ0 + 0.3, 1], [CZ1 - 0.3, -1]]) {
        const x = (CX0 + CX1) / 2, f = s > 0 ? '+z' : '-z';
        m.rod([x, 0, z], [x, 3.4, z], 0.2, P.steel);
        m.rod([x, 3.2, z], [x, 3.3, z + s * 0.9], 0.12, P.steel);
        m.pane(f, z + s * 0.9, x - 0.9, x + 0.9, 2.9, 4, P.white, 0);
        m.pane(f, z + s * 0.9, x - 0.3, x + 0.3, 3.05, 3.5, P.cladRed, 0.02);
        for (let i = 0; i < 8; i++) { const p = (k: number): V => [x + Math.sin(k * 0.785) * 0.24, 3.05, z + s * 1.2 + Math.cos(k * 0.785) * 0.24]; m.rod(p(i), p(i + 1), 0.05, P.cladRed); }
      }
      for (const z of [-4, 2, 8]) { m.box(11.95, 12.45, 0.4, 0.48, z - 1.3, z + 1.3, conc, { under: true }); m.box(12.05, 12.35, 0, 0.4, z - 1, z - 0.8, conc); m.box(12.05, 12.35, 0, 0.4, z + 0.8, z + 1, conc); }

      // ---- fence, gate, trees, flag
      const post = (x: number, z: number) => m.rod([x, 0, z], [x, 2, z], 0.12, P.steel);
      const run = (p: V, q2: V, n: number) => { for (let i = 0; i <= n; i++) post(p[0] + ((q2[0] - p[0]) * i) / n, p[2] + ((q2[2] - p[2]) * i) / n); for (const y of [0.1, 0.7, 1.3, 1.9]) m.rod([p[0], y, p[2]], [q2[0], y, q2[2]], 0.04, P.steel); };
      run([-FX, 0, FZ], [7.6, 0, FZ], 11); run([11.6, 0, FZ], [FX, 0, FZ], 5); run([-FX, 0, -FZ], [FX, 0, -FZ], 14);
      for (const s of [-1, 1]) run([s * FX, 0, -FZ], [s * FX, 0, FZ], 11);
      for (const x of [7.6, 11.6]) m.box(x - 0.25, x + 0.25, 0, 2.6, FZ - 0.3, FZ + 0.2, conc);
      m.box(7.2, 12, 2.6, 2.8, FZ - 0.7, FZ + 0.6, conc, { under: true });
      for (const [k, x, z, h, i] of [['pine', -23, 17.6, 9, 1], ['pine', -14.6, 18.6, 8, 2], ['pine', -5.4, 17.4, 8.8, 3], ['pine', 18, 18.4, 8.6, 4], ['pepper', 24.4, 17.4, 5.2, 5], ['round', -12, -11, 4.2, 6], ['round', -1, -11, 4, 7], ['round', -9, 2, 4.2, 8], ['pine', -24.6, -4, 8.4, 9], ['pine', -24.4, 7, 7.6, 10]] as const) tree(m, k, x, z, h, i);
      for (const x of [-10, 1.6]) bench(m, x, 15.6, 2.6, conc);
      flag(m, 4.6, 18, 8, P.white);
      for (const z of [-10.6, 2.4, 15.6]) lantern(b, m, WY, 2.4, z, 4.5, 0xe6f0ff);
    });
    if (y95) batch(b, (m) => {
      const [a, e, z0, z1] = [-26.9, X0, -21.5, -15], c = tint(P.concreteWhite, -0.03);
      m.box(a, e, 0, 10.2, z0, z1, c, { top: false });
      m.floor(a, e, z0, z1, 9.9, P.concrete);
      for (let f = 0; f < 3; f++) {
        const y = f * 3.3;
        m.pane('+z', z1, a, e, y + 3.2, y + 3.3, P.concreteDark, 0.02); m.pane('-x', a, z0, z1, y + 3.2, y + 3.3, P.concreteDark, 0.02); m.pane('-z', z0, a, e, y + 3.2, y + 3.3, P.concreteDark, 0.02);
        for (const x of [-25.2, -22.6]) { m.pane('+z', z1, x - 0.65, x + 0.65, y + 1.1, y + 2.2, P.windowDark, 0.03); m.pane('+z', z1, x + 0.7, x + 1.35, y + 1.02, y + 2.28, P.steel, 0.08); m.pane('-z', z0, x - 0.5, x + 0.5, y + 1.1, y + 2.2, P.windowDark, 0.03); m.pane('-z', z0, x - 1.1, x - 0.55, y + 1.02, y + 2.28, P.steel, 0.08); }
        for (const u of [-19.8, -17]) m.rod([a, y + 2.6, u], [a - 0.18, y + 2.45, u], 0.16, P.steel); // air valves
      }
      m.box(a - 0.5, a, 6.4, 7.1, -19.6, -18.6, P.white, { under: true });
      b.collider(e - a, z1 - z0, { at: [(a + e) / 2, 0, (z0 + z1) / 2] });
    });
    if (y15) batch(b, (m) => {
      const [a, e, z0, z1] = [CX0 - 0.4, CX1 + 0.6, CZ0 - 0.2, CZ1 + 0.4], hy = (x: number) => 6.2 + ((x - a) / (e - a)) * 1.5;
      for (let i = 0; i < 5; i++) {
        const z = z0 + ((z1 - z0) * i) / 4;
        for (const x of [a + 0.2, e - 0.2]) m.box(x - 0.13, x + 0.13, 0, hy(x) - 0.3, z - 0.13, z + 0.13, P.white, { top: false });
        m.rod([a, hy(a) - 0.2, z], [e, hy(e) - 0.2, z], 0.32, P.white);
      }
      m.face([[a, hy(a), z1], [e, hy(e), z1], [e, hy(e), z0], [a, hy(a), z0]], P.cladWhite);
      for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) {
        const x = a + 0.5 + i * 3.35, x2 = x + 3.05, z = z0 + 0.5 + k * 3.65;
        m.face([[x, hy(x) + 0.08, z + 3.4], [x2, hy(x2) + 0.08, z + 3.4], [x2, hy(x2) + 0.08, z], [x, hy(x) + 0.08, z]], P.solarGlass);
      }
      for (const z of [z0 + 5.6, z1 - 5.6]) { m.box(19, 20, 6.1, 6.25, z - 0.2, z + 0.2, P.windowLit, { under: true }); b.light([19.5, 0, z], 7, 0xeaf2ff); }
    });
    for (const z of ZC) b.collider(X1 - X0, 6, { at: [(X0 + X1) / 2, 0, z - 1] });
    b.collider(12, 4, { at: [19, 0, -19.6] });
    b.collider(6, 4.8, { at: [23.4, 0, -13] });
    b.collider(FX + 7.6, 0.3, { at: [(7.6 - FX) / 2, 0, FZ] });
    b.collider(FX - 11.6, 0.3, { at: [(FX + 11.6) / 2, 0, FZ] });
    b.collider(FX * 2, 0.3, { at: [0, 0, -FZ] });
    b.sym((s) => b.collider(0.3, FZ * 2, { at: [s * FX, 0, 0] }));
  },
};

/** One wing: eight bays of a concrete frame; `two` puts a second storey with a gallery in place of its sloping roof. */
function wing(m: Batch, z: number, two: boolean, paint: number): void {
  const [zn, zs, zp] = [z - 4, z + 2, z + 4], c = P.concrete, tb = tint(c, 0.05), hs = two ? HN : HS;
  m.box(X0, X1, 0, 0.12, zn, zp, tint(c, -0.03));
  m.pane('-z', zn, X0, X1, 0, HN, paint, 0);
  m.pane('+z', zs, X0, X1, 0, hs, paint, 0);
  for (const [f, x] of [['+x', X1], ['-x', X0]] as const) m.poly(f, x, [[zn, 0], [zs, 0], [zs, hs], [zn, HN]], tint(paint, 0.04), 0);
  for (let i = 0; i <= BAYS; i++) {
    const x = Math.min(X1 - 0.14, Math.max(X0 + 0.14, X0 + i * BAY));
    m.box(x - 0.14, x + 0.14, 0, HN, zn - 0.18, zn, tb, { top: false }); // the frame shows as fins on the north
    m.box(x - 0.1, x + 0.1, 0.12, HW, zp - 0.3, zp - 0.1, tb, { top: false });
  }
  for (let i = 0; i < BAYS; i++) {
    const a = X0 + i * BAY + 0.25, e = a + BAY - 0.5;
    m.pane('-z', zn, a, e, 2.3, 3.95, P.windowDark, 0.03);
    m.pane('-z', zn, (a + e) / 2 - 0.04, (a + e) / 2 + 0.04, 2.3, 3.95, P.whitewash, 0.05);
    m.pane('-z', zn, a, e, 3.1, 3.16, P.whitewash, 0.05);
    // the louvres over the corridor, seen as slats
    m.pane('+z', zs, a, e, HW + 0.25, HS - 0.15, tint(P.concreteDark, -0.2), 0.02);
    for (let k = 0; k < 3; k++) m.pane('+z', zs, a, e, HW + 0.3 + k * 0.23, HW + 0.42 + k * 0.23, P.asbestosSheet, 0.06);
    if (i % 2) m.pane('+z', zs, a + 0.2, a + 1.15, 0.12, 2.15, P.doorGreenLevant, 0.04); else m.pane('+z', zs, a + 1.8, e - 0.1, 0.12, 2.15, P.doorGreenLevant, 0.04);
    m.pane('+z', zs, i % 2 ? a + 1.5 : a + 0.1, i % 2 ? e : a + 1.5, 1, 2.1, P.windowDark, 0.04);
  }
  m.box(X0 - 0.2, X1 + 0.9, HW, HW + 0.14, zs, zp, c, { under: true });
  if (!two) {
    const t = 0.18, [a, e, n, s] = [X0 - 0.3, X1 + 0.3, zn - 0.6, zs + 0.5], yn = HN + 0.065, ys = HS - 0.055;
    m.face([[a, ys + t, s], [e, ys + t, s], [e, yn + t, n], [a, yn + t, n]], tint(c, 0.04));
    m.face([[a, ys, s], [e, ys, s], [e, yn, n], [a, yn, n]], tint(c, -0.05));
    m.face([[a, ys, s], [e, ys, s], [e, ys + t, s], [a, ys + t, s]], c);
    m.face([[a, yn, n], [e, yn, n], [e, yn + t, n], [a, yn + t, n]], c);
    for (const x of [a, e]) m.face([[x, ys, s], [x, yn, n], [x, yn + t, n], [x, ys + t, s]], c);
    return;
  }
  const F = HN + 0.2, T = F + 3.1, p2 = tint(P.shikunPlaster, 0.03);
  m.box(X0 - 0.15, X1 + 0.15, HN, F, zn - 0.2, zp, c, { under: true });
  m.box(X0, X1, F, T, zn, zs, p2, { top: false });
  m.box(X0 - 0.3, X1 + 0.3, T, T + 0.2, zn - 0.4, zp + 0.2, c, { under: true });
  for (let i = 0; i <= BAYS; i++) { const x = Math.min(X1 - 0.1, Math.max(X0 + 0.1, X0 + i * BAY)); m.box(x - 0.1, x + 0.1, HW + 0.14, T, zp - 0.3, zp - 0.1, tb, { top: false }); }
  m.box(X0, X1 - 1.6, F, F + 1, zp - 0.1, zp, p2);
  for (let i = 0; i < BAYS; i++) {
    const a = X0 + i * BAY + 0.3, e = a + BAY - 0.6;
    m.pane('-z', zn, a, e, F + 1, F + 2.5, P.windowDark, 0.03);
    m.pane('-z', zn, (a + e) / 2 - 0.04, (a + e) / 2 + 0.04, F + 1, F + 2.5, P.whitewash, 0.05);
    m.pane('+z', zs, a, a + 0.95, F + 0.02, F + 2.1, P.shutterBlueLevant, 0.04);
    m.pane('+z', zs, a + 1.3, e, F + 1, F + 2.1, P.windowDark, 0.04);
  }
  // the stair: down from the end of the gallery towards the yard behind
  const n = 14, z1 = zp + 4.4;
  for (let i = 0; i < n; i++) { const y = (F * (n - i)) / n, a = zp + ((z1 - zp) * i) / n; m.box(X1 - 1.6, X1, y - 0.34, y, a, a + (z1 - zp) / n, tb, { under: true }); }
  for (const x of [X1 - 1.6, X1]) m.face([[x, F, zp], [x, F + 1, zp], [x, 1, z1], [x, 0, z1]], p2);
}
