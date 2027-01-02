import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { batch, bench, court, door, flag, lantern, rails, taps, tree, win, type Hole, type V } from './shared';

/* The range lies across the back: classrooms behind an arched veranda, a taller entrance in the middle. */
const X = 16, ZB = -14.8, ZM = -8.2, ZF = -5.8, G = 0.45, H = 4.6; // half length, back, classroom front, veranda front, floor, roof
const C = 3.6, ZC = ZF + 0.6, HC = 6.7; // the entrance: half width, front, height
const N = 4, BAY = (X - C) / N, OPEN = 2.25, OH = 3.05;
const WX = 21.7, WZ = 16.6, GX = 6.6; // the yard wall and its gate

export const governmentSchool: BuildingDef = {
  id: 'government-school',
  name: 'Government school',
  style: 'British Mandate, rough-faced stone',
  date: '1932',
  summary:
    'The government of Palestine under the British Mandate ran schools for the Arabic-speaking children of the towns and villages. Lessons were in Arabic, with English from the upper classes, and village schools were often given a garden and beehives to teach farming. ' +
    'There were never enough. A government report of 1946 says that about a third of Arab children aged five to fifteen were at school, with far fewer girls than boys in the villages. Village schools were built largely at the villagers’ own cost, with a grant from the government. Most Jewish children went to Hebrew schools run by their own community’s council. ' +
    'Most town schools were in hired houses or older Ottoman buildings; the government had built only a handful by 1946. This is an example of the new kind, plain and made to last: one row of rooms, a veranda for shade, thick stone walls, and a flat roof of the new reinforced concrete.',
  materials: ['rough-faced limestone', 'smooth stone lintels', 'reinforced concrete roof', 'steel or timber windows'],
  modelledOn: 'Generic. It follows the common plan and masonry of Mandate public buildings; it is not a copy of one school or of a drawing.',
  lookFor: [
    { label: 'Rough-faced stone (tubza)', note: 'Each block is left bulging, with a dressed edge. It was cheaper than smooth work and looked strong. It was common in public buildings of the Mandate.', at: [X + 0.1, 2.6, -11.5] },
    { label: 'Arched veranda', note: 'Every classroom opens on it. It keeps sun and rain off the doors and serves as the corridor, as at the mission school.', at: [-X + 3 * BAY, 3.9, ZF + 0.1] },
    { label: 'Taller entrance', note: 'The headmaster’s room is behind it. A little extra height marks the middle of a very plain front.', at: [0, 6, ZC + 0.1] },
    { label: 'Flat concrete roof', note: 'A slab of concrete and steel only a hand’s width or two thick, in place of vaults or tiles.', at: [-9, H + 0.35, ZF + 0.3] },
    { label: 'School garden and beehives', note: 'Beds dug by the pupils, and wooden hives. Officials hoped to keep village children on the land; many parents wanted schooling so that they could leave it.', at: [13.6, 0.9, 5] },
    { label: 'Football pitch', note: 'Football came with British soldiers and mission schools and was soon played everywhere.', at: [-19.4, 1.9, 7.6] },
  ],
  revisions: [
    { year: 1949, note: 'In July 1948 Israeli forces took the town, and most of those who had learned here were expelled on the army’s order. About a thousand Arabs, Muslim and Christian, stayed in the town. Schools such as this became state schools for the children of immigrants, with timber huts for the extra classes. In some places the building later became an Arabic-language school for those who had stayed.' },
  ],
  build(b) {
    const state = b.since(1949), stone = P.mizziLimestone, fine = P.melekeLimestone, roof = tint(P.concrete, 0.04), rough = { course: 0.46, len: 0.78, boss: 0.055 };
    batch(b, (m) => {
      m.floor(-WX, WX, -WZ, WZ, 0.03, mix(P.sand, P.hamraSoil, 0.3));
      m.floor(GX - 1.2, GX + 1.2, -1.6, WZ, 0.055, P.gravel);
      m.floor(-1.2, GX + 1.2, ZC, -1.6, 0.055, P.gravel);

      // ---- classrooms and end walls
      m.box(-X - 0.12, X + 0.12, 0, G, ZB - 0.12, ZF + 0.08, tint(stone, -0.06));
      m.box(-X, X, G, H, ZB, ZM, stone, { top: false });
      const us = [-14, -11, -8, -5, 5, 8, 11, 14], h = (l: number[], y0: number, y1: number, w: number): Hole[] => l.map((u): Hole => [u - w, u + w, y0, y1]);
      m.stones('-z', ZB, -X, X, G, H, stone, { course: 0.46, len: 0.8, fill: 0.55, seed: 41, holes: [...h(us, 1.4, 3.7, 0.95), [-C, C, G, H]] });
      for (const [f, p] of [['+x', X], ['-x', -X]] as const) {
        m.stones(f, p, ZB, ZM, G, H, stone, { ...rough, fill: 0.72, seed: 42, holes: h([-13, -10], 1.4, 3.7, 0.85) });
        for (const u of [-13, -10]) win(m, f, p, u, 1.6, 1.3, 1.9, fine, { bars: 2, border: 0.2 });
        // the veranda's end: one arch
        m.at(p, 0, (ZM + ZF) / 2, f === '+x' ? Math.PI / 2 : -Math.PI / 2, () => m.arches(-1.2, 1.2, G, H, 0, 1, stone, { open: 1.5, openH: 2.7, shape: 'round', t: 0.45 }));
      }
      for (const u of us) win(m, '-z', ZB, u, 1.6, 1.5, 1.9, fine, { bars: 2, border: 0.2 });
      for (const s of [-1, 1]) for (let i = 0; i < N; i++) {
        const u = s * (C + (i + 0.5) * BAY);
        if (i % 2) door(m, '+z', ZM, u, G, 1.05, 2.3, P.doorGreenLevant, fine); else win(m, '+z', ZM, u, 1.4, 1.6, 1.8, fine, { bars: 2 });
      }
      // ---- the veranda: arches with dressed heads, rough piers
      for (const s of [-1, 1]) {
        const [a, e] = s < 0 ? [-X, -C] : [C, X];
        m.arches(a, e, G, H, ZF, N, stone, { open: OPEN, openH: OH, shape: 'round', t: 0.45, band: fine });
        for (let i = 0; i <= N; i++) { const u = a + i * BAY, r = (BAY - OPEN) / 2 - 0.02; m.stones('+z', ZF, Math.max(a, u - r), Math.min(e, u + r), G, G + OH - OPEN / 2, stone, { ...rough, fill: 1, seed: 50 + i }); }
        m.stones('+z', ZF, a, e, G + OH + 0.24, H - 0.05, stone, { ...rough, fill: 0.8, seed: 47 });
      }
      // ---- the entrance
      m.box(-C, C, G, HC, ZB - 0.35, ZF - 1.4, stone, { top: false });
      for (const s of [-1, 1]) m.box(Math.min(s * C, s * (C - 0.5)), Math.max(s * C, s * (C - 0.5)), G, HC, ZF - 1.4, ZC - 0.5, stone, { top: false });
      m.arches(-C, C, G, HC, ZC, 1, stone, { open: 2.9, openH: 3.9, shape: 'round', t: 0.5, band: fine });
      const arch: Hole[] = [[-1.72, 1.72, G, G + 4.1], [-2.9, 2.9, 4.95, 6]];
      m.stones('+z', ZC, -C, C, G, HC, stone, { ...rough, fill: 0.85, seed: 43, holes: arch });
      m.stones('-z', ZB - 0.35, -C, C, G, HC, stone, { course: 0.46, len: 0.8, fill: 0.55, seed: 44, holes: h([-1.8, 1.8], 1.4, 5.9, 0.95) });
      door(m, '+z', ZF - 1.4, 0, G, 1.7, 2.7, P.doorGreenLevant, fine);
      m.pane('+z', ZF - 1.4, -0.8, 0.8, G + 2.85, G + 3.4, P.windowDark, 0.05);
      for (const u of [-1.9, 0, 1.9]) win(m, '+z', ZC, u, 5.05, 1.1, 0.8, fine, { bars: 1 });
      for (const u of [-1.8, 1.8]) { win(m, '-z', ZB - 0.35, u, 1.6, 1.3, 1.9, fine, { bars: 2, border: 0.2 }); win(m, '-z', ZB - 0.35, u, 4.7, 1.3, 1, fine, { bars: 1, border: 0.2 }); }
      for (const s of [0, 1, 2]) m.box(-1.8 - s * 0.2, 1.8 + s * 0.2, 0, G - s * 0.15, ZC, ZC + 0.4 + s * 0.35, fine);
      // ---- concrete roofs with a thin edge, chimney pots of the stoves, a tank
      for (const [a, e] of [[-X - 0.35, -C], [C, X + 0.35]]) { m.box(a, e, H, H + 0.26, ZB - 0.35, ZF + 0.4, roof, { under: true }); m.rim(a + 0.35, e - 0.02, ZB, ZF, H + 0.26, H + 0.6, 0.2, stone, [a < 0 ? '+x' : '-x']); }
      m.box(-C - 0.3, C + 0.3, HC, HC + 0.26, ZB - 0.65, ZC + 0.35, roof, { under: true });
      m.rim(-C, C, ZB - 0.35, ZC, HC + 0.26, HC + 0.7, 0.2, stone);
      for (const x of [-12.5, -6.5, 6.5, 12.5]) m.box(x - 0.25, x + 0.25, H + 0.26, H + 1.35, -14, -13.5, fine);

      // ---- the yard: wall and gate, taps, trees
      const w = 1.15;
      m.box(-WX, GX - 1.9, 0, w, WZ - 0.35, WZ, stone);
      m.box(GX + 1.9, WX, 0, w, WZ - 0.35, WZ, stone);
      m.stones('+z', WZ, -WX, GX - 1.9, 0, w, stone, { fill: 0.45, seed: 45 });
      m.stones('+z', WZ, GX + 1.9, WX, 0, w, stone, { fill: 0.45, seed: 46 });
      for (const s of [-1, 1]) { m.box(s * (WX - 0.15) - 0.15, s * (WX - 0.15) + 0.15, 0, w, -WZ, WZ - 0.35, stone); m.box(GX + s * 1.6 - 0.35, GX + s * 1.6 + 0.35, 0, 2.2, WZ - 0.5, WZ + 0.05, stone); m.box(GX + s * 1.6 - 0.42, GX + s * 1.6 + 0.42, 2.2, 2.35, WZ - 0.57, WZ + 0.08, fine, { under: true }); }
      m.box(-WX, WX, 0, w, -WZ, -WZ + 0.3, stone);
      rails(m, [GX - 1.25, 0.05, WZ - 0.3], [GX - 1.15, 0.05, WZ - 1.6], 1.6, 0.2, P.doorGreenLevant);
      rails(m, [GX + 1.25, 0.05, WZ - 0.3], [GX + 1.15, 0.05, WZ - 1.6], 1.6, 0.2, P.doorGreenLevant);
      m.at(18.6, 0, -7, 0, () => taps(m, -1.7, 1.7, 0, stone));
      for (const [k, x, z, t] of [['pine', -19.4, -5.4, 7.6], ['pine', 19.6, -13, 8], ['pepper', 10.6, 12.6, 5.6]] as const) tree(m, k, x, z, t, Math.round(x));
      bench(m, 10.6, 10.6, 2.6, P.cedarBeam);
      // ---- the football pitch, trodden earth with lime lines
      m.floor(-21, 4.4, -0.8, 15.6, 0.045, mix(P.sand, P.summerGrass, 0.5));
      court(m, -20.4, 3.8, -0.2, 15.2, 0.06, P.whitewash, 'x', 0.12);
      for (const x of [-20.3, 3.7]) {
        for (const z of [5.4, 9.6]) m.rod([x, 0, z], [x, 2.05, z], 0.13, P.white);
        m.rod([x, 2.05, 5.35], [x, 2.05, 9.65], 0.13, P.white);
      }
      // ---- the garden beds
      for (let i = 0; i < 5; i++) {
        const z = -0.6 + i * 1.75;
        m.box(9.6, 16.4, 0, 0.16, z, z + 1.1, i % 2 ? P.terraRossa : P.hamraSoil);
        m.lasting(() => { for (let k = 0; k < 8; k++) m.turn([[0.3, 0], [0.34, 0.25], [0, 0.42 + (i % 2) * 0.35]], 5, 10.1 + k * 0.83, 0.14, z + 0.55, [P.vineLeaf, P.leaf, P.citrusLeaf][i % 3], k); });
      }
      const post = (x: number, z: number) => m.rod([x, 0, z], [x, 1, z], 0.1, P.stockadeTimber);
      const line = (p: V, q: V) => { for (const y of [0.45, 0.9]) m.rod([p[0], y, p[2]], [q[0], y, q[2]], 0.035, P.iron); };
      for (let i = 0; i <= 5; i++) { post(9.1 + i * 2.38, -1.1); if (i !== 1) post(9.1 + i * 2.38, 9); }
      for (const z of [2.3, 5.6]) for (const x of [9.1, 21]) post(x, z);
      line([9.1, 0, -1.1], [21, 0, -1.1]); line([9.1, 0, -1.1], [9.1, 0, 9]); line([21, 0, -1.1], [21, 0, 9]); line([11.6, 0, 9], [21, 0, 9]);
      flag(m, 3.2, -3, 8, state ? P.white : P.linenSail);
      lantern(b, m, 0, G + 4.2, ZC + 0.2, 4.5, 0xffdca0);
    });
    batch(b, (m) => {
      if (!state) {
        // four hives on stands
        for (let i = 0; i < 4; i++) { const z = 0.6 + i * 2; m.box(18.6, 19.3, 0.3, 0.85, z - 0.3, z + 0.3, [P.whitewash, P.shutterBlueLevant, P.whitewash, P.frescoOchre][i], { under: true }); m.box(18.5, 19.4, 0.85, 0.95, z - 0.36, z + 0.36, P.tinSheet, { under: true }); for (const x of [18.7, 19.2]) m.rod([x, 0, z], [x, 0.32, z], 0.12, P.stockadeTimber); }
        return;
      }
      // two imported timber classrooms on the garden's edge, and a basketball ring on the pitch
      for (const z of [-0.8, 4.2]) {
        const [a, e, c] = [17.3, 20.7, z > 0 ? 0x8f9f8d : 0xa58d6c];
        m.box(a, e, 0, 0.35, z, z + 4.4, P.concreteDark);
        m.box(a, e, 0.35, 2.75, z, z + 4.4, c, { top: false });
        for (const s of [-1, 1]) { const x = (a + e) / 2 + s * 2; m.face([[x, 2.65, z - 0.25], [x, 2.65, z + 4.65], [(a + e) / 2, 3.6, z + 4.65], [(a + e) / 2, 3.6, z - 0.25]], P.asbestosSheet); }
        for (const q of [z, z + 4.4]) m.face([[a, 2.75, q], [e, 2.75, q], [(a + e) / 2, 3.55, q]], c);
        win(m, '-x', a, z + 1.3, 1.15, 1.2, 1.1, P.white); door(m, '-x', a, z + 3.3, 0.35, 0.9, 2, P.shutterBlueLevant, P.white);
        for (const u of [1.3, 3.1]) win(m, '+x', e, z + u, 1.15, 1.2, 1.1, P.white);
        win(m, '+z', z + 4.4, 19, 1.15, 1.2, 1.1, P.white);
      }
      m.rod([-8.3, 0, -1.6], [-8.3, 3.1, -1.6], 0.16, P.steel);
      m.box(-9.2, -7.4, 2.7, 3.8, -1.2, -1.1, P.white, { under: true });
      m.rod([-8.3, 3, -1.6], [-8.3, 3.1, -1.1], 0.12, P.steel);
      m.pane('+z', -1.1, -8.55, -8.05, 2.95, 3.35, P.cladRed, 0.02);
      for (let i = 0; i < 8; i++) { const p = (k: number): V => [-8.3 + Math.sin(k * 0.785) * 0.24, 2.98, -0.82 + Math.cos(k * 0.785) * 0.24]; m.rod(p(i), p(i + 1), 0.04, P.cladRed); }
    });
    b.collider(X * 2, ZM - ZB, { at: [0, 0, (ZB + ZM) / 2] });
    b.deck(X * 2, ZF - ZM, G, { at: [0, 0, (ZM + ZF) / 2] });
    b.sym((s) => {
      for (let i = 0; i <= N; i++) b.collider(0.9, 0.45, { at: [s * (C + i * BAY), 0, ZF - 0.22] });
      b.collider(2, 0.6, { at: [s * 2.6, 0, ZC - 0.25] });
      b.collider(0.3, WZ * 2, { at: [s * (WX - 0.15), 0, 0] });
    });
    b.collider(WX * 2, 0.3, { at: [0, 0, -WZ + 0.15] });
    b.collider(GX - 1.3 + WX, 0.4, { at: [(GX - 1.3 - WX) / 2, 0, WZ - 0.2] });
    b.collider(WX - GX - 1.3, 0.4, { at: [(GX + 1.3 + WX) / 2, 0, WZ - 0.2] });
    if (state) b.collider(3.4, 9.4, { at: [19, 0, 3.9] });
  },
};
