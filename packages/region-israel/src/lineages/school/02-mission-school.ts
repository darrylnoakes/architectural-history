import { P, mix, tent, tint, type BuildingDef } from '@ah/kit';
import { batch, bench, door, flag, lantern, rails, tree, win, type Hole } from './shared';

/* The house stands to the right of its plot, the deep veranda on the yard; the wing of 1925 fills the left. */
const X0 = -5.6, X1 = 16.4, ZB = -13.6, ZM = -5.4, ZF = -2.6; // the house, its back, its front wall and the front of the veranda
const G = 0.5, F2 = 5, H = 9.2, N = 7, CX = (X0 + X1) / 2, BAY = (X1 - X0) / N;
const WX = 17.7, WZ = 15.6; // the yard wall
const bay = (i: number) => X0 + (i + 0.5) * BAY;

export const missionSchool: BuildingDef = {
  id: 'mission-school',
  name: 'Mission school',
  style: 'Late Ottoman, European plan in local stone',
  date: '1882',
  summary:
    'Missions from Europe opened schools in most towns of the country in the second half of the 1800s. Catholic sisters and brothers taught in French and Arabic, the Church Missionary Society in English and Arabic. They took girls as well as boys, which few other schools did. ' +
    'Most of the pupils in a town like this were Christians, with some Muslims and Jews. Parents wanted languages and book-keeping; the missions hoped for more than that, but converts were few. ' +
    'The house is of local limestone, but its regular classrooms, sawn timber and red tiles from Marseilles belong to the new trade by sea. The Church Missionary Society had a schoolmaster at Lydda for many years and worked at Ramla too, and in recent years the Sisters of Saint Joseph have run a primary school at Ramla.',
  materials: ['limestone blocks', 'Marseilles roof tiles', 'iron beams and railings', 'wooden shutters', 'glass'],
  modelledOn: 'Generic, from convent and mission schools of 1860 to 1914 at Jaffa, Jerusalem and Bethlehem. It is not a portrait of the schools at Ramla or Lydda, whose first buildings we have not been able to trace.',
  influences: ['marseilles-tiles'],
  lookFor: [
    { label: 'Arcaded veranda', note: 'Seven pointed arches on each floor. It shades the classrooms, and it is also the corridor: every room opens on it.', at: [bay(1), 3.9, ZF + 0.1] },
    { label: 'Bell gable', note: 'A small arch for one bell, with a cross. Bells rang the lessons as well as the prayers. Before the reforms of the 1850s a bell or an outside cross was seldom allowed.', at: [CX, 12.4, ZF] },
    { label: 'Pointed windows', note: 'The arch is of the country; the glass, the shutters and the even spacing are European.', at: [X1 + 0.1, 7.2, -9.5] },
    { label: 'Red tile roof', note: 'Tiles on light timber made a wide roof possible without vaults and thick walls.', at: [X0 + 4, 11.4, -5.6] },
    { label: 'Pump', note: 'A cast-iron pump over the cistern, where the winter rain from the roof is kept.', at: [9.6, 1.5, 6.4] },
  ],
  revisions: [
    { year: 1917, note: 'British troops took the town in November 1917, and like many large houses near the front the school serves as a hospital. Beds stand on the veranda and tents in the yard. The use is typical, not recorded of one school here.' },
    { year: 1925, note: 'The school is open again and has a third range, with an iron-beamed roof, for the upper classes. The year is typical and not recorded of a school here.' },
    { year: 1950, note: 'Most of those who learned here were expelled in July 1948, on the Israeli army’s order. About a thousand Arabs, Muslim and Christian, stayed in the town, where there are church schools to this day. The building is shown unchanged.' },
  ],
  build(b) {
    const war = b.since(1917) && !b.since(1925), wing = b.since(1925), stone = P.mizziLimestone, fine = P.melekeLimestone, sh = P.shutterBlueLevant, tile = P.marseillesTile;
    batch(b, (m) => {
      m.floor(-WX, WX, -15.4, WZ, 0.03, mix(P.hamraSoil, P.sand, 0.55));
      m.floor(CX - 1.4, CX + 1.4, ZF, WZ, 0.06, P.gravel);

      // ---- the house: three walls and the front wall behind the veranda
      m.box(X0 - 0.15, X1 + 0.15, 0, G, ZB - 0.15, ZF + 0.1, tint(stone, -0.05));
      m.box(X0, X1, G, H, ZB, ZM, stone, { top: false });
      const up = F2 + 1, holes = (us: number[]): Hole[] => us.flatMap((u): Hole[] => [[u - 1.45, u + 1.45, G + 1, G + 3.6], [u - 1.45, u + 1.45, up - 0.1, up + 2.5]]);
      const back = [0, 1, 2, 3, 4, 5, 6].map(bay), side = [-11.4, -7.6];
      m.stones('-z', ZB, X0, X1, G, H, stone, { course: 0.45, len: 0.9, fill: 0.45, holes: holes(back), seed: 21 });
      m.stones('+x', X1, ZB, ZM, G, H, stone, { course: 0.45, len: 0.9, fill: 0.5, holes: holes(side), seed: 22 });
      m.stones('-x', X0, ZB, ZM, G, H, stone, { course: 0.45, len: 0.9, fill: 0.5, holes: holes(side), seed: 23 });
      for (const y of [G + 1.1, up]) {
        for (const u of back) win(m, '-z', ZB, u, y, 1.15, 2.3, fine, { shape: 'pointed', bars: 2, shutters: sh });
        for (const [f, p] of [['+x', X1], ['-x', X0]] as const) for (const u of side) win(m, f, p, u, y, 1.15, 2.3, fine, { shape: 'pointed', bars: 2, shutters: sh });
      }
      // under the veranda: a door and a window to each classroom
      for (const y of [G, F2]) for (let i = 0; i < N; i++) {
        if (i % 2 || (y === G && i === 3)) door(m, '+z', ZM, bay(i), y, i === 3 ? 1.5 : 1.05, 2.5, i === 3 ? P.doorGreenLevant : sh, fine);
        else win(m, '+z', ZM, bay(i), y + 0.9, 1.3, 1.7, fine, { bars: 2 });
      }
      for (const x of [X0, X1]) for (const [y, t] of [[0, 1], [H - 0.35, 1.04]]) m.box(x - 0.24 * t, x + 0.24 * t, y, y ? H : G + 0.01, ZB - 0.2, ZB + 0.4, fine); // corner blocks at foot and eaves

      // ---- the veranda, two floors of arches on the front and one bay at each end
      m.arches(X0, X1, G, F2, ZF, N, stone, { open: 2.35, openH: 3.75, t: 0.5, band: fine });
      m.arches(X0, X1, F2, H, ZF, N, stone, { open: 2.35, openH: 3.55, t: 0.45, band: fine });
      for (const [x, r] of [[X1, Math.PI / 2], [X0 + 0.5, Math.PI / 2]] as const) m.at(x, 0, (ZM + ZF - 0.5) / 2, r, () => {
        m.arches(-1.15, 1.15, G, F2, 0, 1, stone, { open: 1.6, openH: 3.6, t: 0.5 });
        m.arches(-1.15, 1.15, F2, H, 0, 1, stone, { open: 1.6, openH: 3.4, t: 0.45 });
      });
      m.box(X0 - 0.06, X1 + 0.06, F2 - 0.28, F2, ZM, ZF + 0.08, fine, { under: true });
      m.box(X0 - 0.2, X1 + 0.2, H, H + 0.22, ZB - 0.2, ZF + 0.2, fine, { under: true });
      for (let i = 0; i < N; i++) rails(m, [bay(i) - 1.18, F2, ZF - 0.2], [bay(i) + 1.18, F2, ZF - 0.2], 0.95, 0.24, P.castIron);
      m.roof(X0, X1, ZB, ZF, H + 0.22, 3, tile, { ov: 0.45, hip: 5.4 });
      for (const s of [0, 1]) m.box(CX - 3 - s * 0.35, CX + 3 + s * 0.35, 0, G - (s + 0) * 0.17 - 0.16, ZF + 0.1, ZF + 0.45 + s * 0.35, fine);
      // ---- the bell gable over the middle
      m.box(CX - 1.7, CX + 1.7, H + 0.2, H + 1.1, ZF - 0.5, ZF + 0.12, stone);
      m.arches(CX - 1.05, CX + 1.05, H + 1.1, H + 3.3, ZF + 0.05, 1, stone, { open: 1.05, openH: 1.8, t: 0.45, band: fine });
      for (const z of [ZF + 0.05, ZF - 0.4]) m.face([[CX - 1.2, H + 3.3, z], [CX + 1.2, H + 3.3, z], [CX, H + 4.05, z]], stone);
      for (const s of [-1, 1]) m.face([[CX + s * 1.3, H + 3.25, ZF + 0.12], [CX, H + 4.12, ZF + 0.12], [CX, H + 4.12, ZF - 0.47], [CX + s * 1.3, H + 3.25, ZF - 0.47]], fine);
      m.turn([[0.36, 0], [0.3, 0.12], [0.2, 0.45], [0, 0.55]], 8, CX, H + 1.65, ZF - 0.18, P.bronze);
      m.rod([CX - 0.55, H + 2.25, ZF - 0.18], [CX + 0.55, H + 2.25, ZF - 0.18], 0.08, P.oakDark);
      m.box(CX - 0.05, CX + 0.05, H + 4.05, H + 5, ZF - 0.23, ZF - 0.13, P.castIron);
      m.box(CX - 0.28, CX + 0.28, H + 4.6, H + 4.7, ZF - 0.23, ZF - 0.13, P.castIron, { under: true });

      // ---- the yard wall, its gate, the pump, trees, benches, privies at the back
      const hw = 2.1, g = CX;
      m.box(-WX, g - 2, 0, hw, WZ - 0.4, WZ, stone);
      m.box(g + 2, WX, 0, hw, WZ - 0.4, WZ, stone);
      m.stones('+z', WZ, -WX, g - 2, 0, hw, stone, { fill: 0.4, len: 0.9, seed: 24 });
      m.stones('+z', WZ, g + 2, WX, 0, hw, stone, { fill: 0.4, len: 0.9, seed: 25 });
      m.box(-WX, WX, 0, hw, -15.6, -15.2, stone);
      for (const x of [-WX, WX - 0.4]) m.box(x, x + 0.4, 0, hw, -15.2, WZ - 0.4, stone);
      for (const s of [-1, 1]) { m.box(g + s * 1.75 - 0.35, g + s * 1.75 + 0.35, 0, 2.9, WZ - 0.6, WZ + 0.1, fine); m.box(g + s * 1.75 - 0.45, g + s * 1.75 + 0.45, 2.9, 3.05, WZ - 0.7, WZ + 0.2, fine, { under: true }); }
      rails(m, [g - 1.4, 0.05, WZ - 0.3], [g - 1.3, 0.05, WZ - 1.7], 2.2, 0.2, P.castIron);
      rails(m, [g + 1.4, 0.05, WZ - 0.3], [g + 1.3, 0.05, WZ - 1.7], 2.2, 0.2, P.castIron);
      m.box(8.7, 10.5, 0, 0.22, 5.5, 7.3, fine);
      m.box(9.45, 9.75, 0.22, 1.35, 6.25, 6.55, P.castIron);
      m.rod([9.6, 1.3, 6.4], [10.35, 1.05, 6.4], 0.07, P.castIron);
      m.rod([9.6, 1, 6.5], [9.6, 0.85, 6.95], 0.12, P.castIron);
      m.box(9.25, 9.95, 0.22, 0.55, 6.75, 7.2, stone);
      m.floor(9.33, 9.87, 6.83, 7.12, 0.56, P.water);
      tree(m, 'pepper', 13.4, 9.4, 6.4, 2);
      bench(m, 13.4, 7.2, 2.6, P.cedarBeam);
      bench(m, 15.4, 3, 2.2, P.cedarBeam);
      flag(m, 2, 7.6, 7.5, P.linenSail);
      m.box(-10.4, -6.4, 0, 2.5, -15.2, -13.2, stone);
      m.box(-10.6, -6.2, 2.5, 2.62, -15.2, -13, tint(tile, -0.03), { under: true });
      for (let i = 0; i < 4; i++) m.pane('+z', -13.2, -10.2 + i, -9.5 + i, 0.05, 1.95, sh);
      lantern(b, m, CX - 1.6, 3.1, ZF + 0.35, 4, 0xffb060);
    });

    // ---- the left of the yard: a garden, then the wing of 1925
    batch(b, (m) => {
      if (!wing) {
        for (const [x, z, k] of [[-13.6, -9, 1], [-9.6, -7.4, 2], [-13.2, -4.2, 3], [-9.4, -2.4, 4]]) tree(m, 'citrus', x, z, 3.2, k);
        for (const z of [1.4, 3.4, 5.4]) { m.box(-15.6, -8, 0, 0.18, z - 0.5, z + 0.5, P.terraRossa); for (let i = 0; i < 6; i++) m.turn([[0.32, 0], [0.38, 0.3], [0, 0.5]], 5, -15 + i * 1.3, 0.15, z, P.vineLeaf, i); }
        return;
      }
      const [a, e, z0, z1, h] = [-16.4, -8.6, -12, 6.4, 4.9];
      m.box(a - 0.1, e + 0.1, 0, G, z0 - 0.1, z1 + 0.1, tint(stone, -0.05));
      m.box(a, e, G, h, z0, z1, tint(stone, 0.02), { top: false });
      const us = [-9.8, -6.2, -2.6, 1, 4.4], hs = us.map((u): Hole => [u - 0.95, u + 0.95, G + 0.9, G + 3.4]);
      m.stones('+z', z1, a, e, G, h, stone, { fill: 0.5, len: 0.9, course: 0.45, seed: 26, holes: [[-15.4, -9.6, G + 0.9, G + 3.4]] });
      m.stones('+x', e, z0, z1, G, h, stone, { fill: 0.4, len: 0.9, course: 0.45, seed: 27, holes: us.map((u): Hole => [u - 0.95, u + 0.95, G, G + 3.4]) });
      m.stones('-x', a, z0, z1, G, h, stone, { fill: 0.35, len: 0.9, course: 0.45, seed: 28, holes: hs });
      us.forEach((u, i) => {
        if (i % 2) door(m, '+x', e, u, G, 1.05, 2.4, sh, fine); else win(m, '+x', e, u, G + 1, 1.5, 2, fine, { shape: 'segmental', bars: 2 });
        win(m, '-x', a, u, G + 1, 1.5, 2, fine, { shape: 'segmental', bars: 2 });
      });
      for (const u of [-14.5, -10.5]) win(m, '+z', z1, u, G + 1, 1.5, 2, fine, { shape: 'segmental', bars: 2 });
      win(m, '-z', z0, -12.5, G + 1, 1.5, 2, fine, { shape: 'segmental', bars: 2 });
      m.box(a - 0.12, e + 0.12, h, h + 0.18, z0 - 0.12, z1 + 0.12, fine, { under: true });
      m.at(-12.5, 0, (z0 + z1) / 2, Math.PI / 2, () => m.roof(-(z1 - z0) / 2, (z1 - z0) / 2, -3.9, 3.9, h + 0.18, 2, tile, { ov: 0.4 }));
      for (const u of [-6.2, 1]) m.box(e, e + 0.7, 0, G - 0.15, u - 0.7, u + 0.7, fine);
    });
    if (war) {
      for (const [x, z] of [[-4.2, 3.2], [-4.2, 8.6]]) tent(b, [x, 0.04, z], Math.PI / 2, { kind: 'ridge', w: 3.6, d: 5 });
      batch(b, (m) => {
        const bed = (x: number, y: number, z: number) => { m.box(x - 0.95, x + 0.95, y + 0.35, y + 0.52, z - 0.38, z + 0.38, P.white, { under: true }); m.box(x - 0.9, x - 0.5, y + 0.52, y + 0.62, z - 0.3, z + 0.3, P.cream); for (const s of [-1, 1]) m.box(x + s * 0.95 - 0.03, x + s * 0.95 + 0.03, y, y + 0.85, z - 0.38, z + 0.38, P.iron); };
        for (const i of [0, 1, 2, 4, 5, 6]) { bed(bay(i), G, ZF - 1.3); bed(bay(i), F2, ZF - 1.3); }
        m.loose(() => { m.box(4, 6.4, 0, 0.7, 11, 12, P.stockadeTimber); }); // crates of stores
        m.box(4.3, 5.4, 0.7, 1.2, 11.1, 11.9, P.khakiCanvas);
        lantern(b, m, -4.2, 2.3, 0.4, 3, 0xffb060);
      });
    }

    b.collider(X1 - X0, ZM - ZB, { at: [CX, 0, (ZM + ZB) / 2] });
    b.deck(X1 - X0, ZF - ZM, G, { at: [CX, 0, (ZM + ZF) / 2] });
    for (let i = 0; i <= N; i++) b.collider(0.8, 0.5, { at: [X0 + i * BAY, 0, ZF - 0.25] });
    b.collider(WX * 2, 0.4, { at: [0, 0, -15.4] });
    b.sym((s) => b.collider(0.4, 31, { at: [s * (WX - 0.2), 0, 0] }));
    b.collider(CX - 1.4 + WX, 0.5, { at: [(CX - 1.4 - WX) / 2, 0, WZ - 0.2] });
    b.collider(WX - CX - 1.4, 0.5, { at: [(CX + 1.4 + WX) / 2, 0, WZ - 0.2] });
    if (wing) b.collider(7.8, 18.4, { at: [-12.5, 0, -2.8] });
  },
};
