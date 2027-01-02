import { P, cisternHead, donkey, mix, tint, type BuildingDef } from '@ah/kit';
import { SHADE, batch, door, lantern, tree, win, type Batch, type Hole } from './shared';

/*
 * The block stands on the corner of a street (+Z) and a lane (+X), its yard at -X. Below are the
 * fountain and a store, above them one domed room and a terrace reached by a stair from the yard.
 */
const X = 9.4, ZF = 5.8, ZB = -6.2, H = 4.75; // the block from x = 0, and its lower storey
const ZR = -2.6, F = 5, T = 8.5; // the back of the schoolroom, its floor and the top of its walls
const CX = X / 2, CZ = (ZF + ZR) / 2, R = 3.35; // the dome
const YX = -9.8; // far side of the yard
const FW = 4.4; // width of the fountain's front

export const fountainSchool: BuildingDef = {
  id: 'fountain-school',
  name: 'Quran school over a fountain',
  style: 'Ottoman country town',
  date: 'about 1730',
  summary:
    'Below, a public fountain (sabil) and a store; above, one domed room where boys learned the Quran by heart, with reading and some sums, in Arabic. A founder gave the rent of shops or land to pay for the water and the teacher. ' +
    'Teaching here is far older than this. The Talmud places the rabbis Tarfon and Akiva in the upper room of the house of Nitza at Lydda, debating whether study or deeds are greater, and Eliezer ben Hyrcanus also taught in the town, all between about 70 and 135. ' +
    'Later, children learned in the synagogue, the church and the mosque. None of that earlier teaching has left a building that can be shown, so the story of the school begins here. The front follows fountains of the period in Jerusalem and Jaffa, but no fountain with a school above is known to us from Ramla or Lydda.',
  materials: ['limestone blocks', 'rubble and lime plaster', 'marble (spout and trough)', 'wood'],
  modelledOn:
    'An invented example. Fountains joined to a school are best known from Cairo; in Jerusalem a fountain of about 1550 is thought to have had one above it. The recessed front with its panel of lettering looks to the fountain of Abu Nabbut on the road out of Jaffa, of about 1815, which is larger and has no school.',
  influences: ['ottoman-manner'],
  lookFor: [
    { label: 'Fountain (sabil)', note: 'Water runs from a spout into a marble trough, free to all who pass. Giving water was counted among the best of good deeds.', at: [CX, 1.3, 5.6] },
    { label: 'Stalactite hood', note: 'Small tiers of carved niches fill the head of the recess. Builders of the Mamluk sultans loved them, and masons here went on using them.', at: [CX, 3.6, 5.95] },
    { label: 'Panel of lettering', note: 'Such a panel names the founder and the year, often in verse. Here it is only a band of strokes.', at: [CX + 0.6, 2.2, 4.95] },
    { label: 'Domed schoolroom', note: 'One room for all ages. The boys sit on mats at low desks and the teacher on a raised seat; each recites his own passage aloud.', at: [CX - 2, 11.3, CZ + 1.6] },
    { label: 'Six arched windows', note: 'Three to the street and three to the lane, with wooden grilles and shutters. There was no window glass in an ordinary building.', at: [X + 0.1, 6.9, CZ] },
    { label: 'Outside stair', note: 'The pupils come up from the yard and cross the roof of the store, so the shop and the fountain are not disturbed.', at: [-0.7, 3.3, -0.2] },
    { label: 'Mulberry', note: 'Shade for the yard. White mulberry was grown for silkworms, and children everywhere ate the fruit.', at: [-5.2, 5, -1.4] },
  ],
  revisions: [
    { year: 1900, note: 'The windows have been glazed. By now the Ottoman state and foreign missions also have schools in the town, and those who can afford it often go there. The year of the glass is typical.' },
    { year: 1950, note: 'Most of the families who used such schools were expelled in July 1948, on the Israeli army’s order. About a thousand Arabs, Muslim and Christian, stayed in the town. The building is shown unchanged.' },
  ],
  build(b) {
    const cut = b.cutaway, glazed = b.since(1900), stone = P.mizziLimestone, fine = P.melekeLimestone, pl = P.limePlasterLevant, wood = P.cedarBeam;
    const wx = [-2.7, 0, 2.7];

    batch(b, (m) => {
      // ---- ground: paving along the street and in the yard
      m.floor(-9.8, X + 1.6, ZF, ZF + 1.7, 0.06, tint(stone, -0.05));
      m.floor(X, X + 1.6, ZB, ZF, 0.06, tint(stone, -0.05));
      m.floor(YX, 0, ZB, ZF, 0.05, tint(stone, -0.08));
      for (let i = 0; i < 26; i++) { const x = -9.2 + ((i * 3.7) % 8.6), z = -5.6 + ((i * 2.3) % 10.6); m.floor(x, x + 0.9, z, z + 0.7, 0.065, tint(stone, i % 2 ? -0.03 : -0.11)); }
      for (let i = 0; i < 12; i++) m.floor(-9.5 + i * 1.72, -8.1 + i * 1.72, ZF + 0.3 + (i % 2) * 0.6, ZF + 0.95 + (i % 2) * 0.6, 0.075, tint(stone, i % 3 ? -0.02 : -0.08));

      // ---- the lower storey: a solid block, open at the front for the fountain
      const a = CX - FW / 2, e = CX + FW / 2, zr = ZF - 1.5;
      m.box(0, X, 0, H, ZB, zr, stone, { top: false });
      m.box(0, a, 0, H, zr, ZF, stone);
      m.box(e, X, 0, H, zr, ZF, stone);
      m.floor(0, X, ZB, ZF, H, stone);
      m.stones('+z', ZF, 0, a, 0, H, stone, { course: 0.43, fill: 0.62, seed: 1 });
      m.stones('+z', ZF, e, X, 0, H, stone, { course: 0.43, fill: 0.62, seed: 2 });
      const lane: Hole[] = [[-3.35, -1.45, 0, 2.95], [1.6, 2.6, 2.1, 3.2]];
      m.stones('+x', X, ZB, ZF, 0, H, stone, { course: 0.43, fill: 0.5, holes: lane, seed: 3 });
      m.stones('-z', ZB, 0, X, 0, H, stone, { course: 0.5, len: 1, fill: 0.3, seed: 4 });
      m.stones('-x', 0, ZR, ZF, 2.4, H, stone, { course: 0.5, len: 1, fill: 0.3, seed: 5 });
      // the store: a wide arched door on the lane, a small grated window, a door to the yard under the stair
      win(m, '+x', X, -2.4, 0.02, 1.6, 2.7, fine, { shape: 'pointed', pane: wood, bars: 0, border: 0.2 });
      m.pane('+x', X, -2.42, -2.38, 0.02, 2.4, SHADE, 0.06);
      win(m, '+x', X, 2.1, 2.2, 0.75, 0.9, fine, { pane: SHADE, bars: 1 });
      door(m, '-x', 0, 4.9, 0.05, 0.95, 1.95, wood, fine);
      // string course
      m.box(-0.12, X + 0.12, H, F, ZB - 0.12, ZF + 0.12, fine, { under: true });

      // ---- the schoolroom
      const t = 0.5;
      m.box(0, X, F, T, ZF - t, ZF, stone);
      m.box(0, X, F, T, ZR, ZR + t, stone);
      m.box(0, t, F, T, ZR + t, ZF - t, stone);
      m.box(X - t, X, F, T, ZR + t, ZF - t, stone);
      for (const [f, p, u0, u1] of [['+z', ZF, 0, X], ['+x', X, ZR, ZF]] as const) {
        const mid = (u0 + u1) / 2;
        m.stones(f, p, u0, u1, F, T, stone, { course: 0.44, fill: 0.5, seed: u0 + 8, holes: wx.map((u): Hole => [mid + u - 0.78, mid + u + 0.78, F + 0.7, T - 0.35]) });
      }
      m.stones('-x', 0, ZR, ZF, F, T, stone, { course: 0.5, len: 1, fill: 0.3, seed: 6 });
      m.stones('-z', ZR, 0, X, F, T, stone, { course: 0.5, len: 1, fill: 0.3, seed: 7, holes: [[0.6, 2, F, F + 2.4]] });
      door(m, '-z', ZR, 1.3, F, 1, 2, wood, fine);
      m.box(-0.14, X + 0.14, T, T + 0.22, ZF - 0.3, ZF + 0.14, fine, { under: true });
      m.box(-0.14, X + 0.14, T, T + 0.22, ZR - 0.14, ZR + 0.3, fine, { under: true });
      m.box(-0.14, 0.3, T, T + 0.22, ZR + 0.3, ZF - 0.3, fine, { under: true });
      m.box(X - 0.3, X + 0.14, T, T + 0.22, ZR + 0.3, ZF - 0.3, fine, { under: true });
      roofAndDome(m, cut);
      if (cut) {
        room(m);
      }

      // ---- the terrace behind, over the store
      m.floor(0, X, ZB, ZR, F + 0.03, P.vaultPlaster);
      m.rim(0, X, ZB, ZR, F, F + 0.85, 0.28, stone, ['+z', '-x']);
      m.box(0, 0.28, F, F + 0.85, ZB, -4.7, stone);
      for (const x of [3.6, 6.9]) m.turn([[1.45, 0], [0.95, 0.3], [0, 0.45]], 8, x, F + 0.03, -4.4, tint(P.vaultPlaster, 0.02));

      // ---- the stair from the yard, solid, rising towards the back; its landing
      const n = 18, z0 = 3.6, z1 = -3.2;
      for (let i = 0; i < n; i++) { const za = z0 + ((z1 - z0) * i) / n, zb = z0 + ((z1 - z0) * (i + 1)) / n, y = (F * (i + 1)) / n; m.box(-1.35, 0, 0, y, zb, za, i % 2 ? stone : tint(stone, 0.02)); }
      m.box(-1.35, 0, 0, F, -4.7, z1, stone);
      m.box(-1.35, -1.1, F, F + 0.85, -4.7, z1, stone);
      m.box(-1.1, 0, F, F + 0.85, -4.7, -4.45, stone);

      // ---- the yard: walls, a gate to the street, a bench, a bed for the tree, jars
      const y = 2.6, gx = -5.6;
      m.box(YX, YX + 0.45, 0, y, ZB, ZF, stone);
      m.box(YX + 0.45, 0, 0, y, ZB, ZB + 0.45, stone);
      m.box(YX + 0.45, gx - 0.95, 0, y, ZF - 0.45, ZF, stone);
      m.box(gx + 0.95, 0, 0, y, ZF - 0.45, ZF, stone);
      m.arches(gx - 0.95, gx + 0.95, 0, 3.15, ZF, 1, fine, { open: 1.35, openH: 2.5, t: 0.45 });
      m.pane('+z', ZF - 0.3, gx - 0.68, gx - 0.02, 0.05, 1.9, wood, 0);
      m.box(gx - 1.05, gx + 1.05, 3.15, 3.3, ZF - 0.55, ZF + 0.1, fine, { under: true });
      m.stones('+z', ZF, YX, gx - 0.95, 0, y, stone, { fill: 0.45, seed: 9 });
      m.stones('+z', ZF, gx + 0.95, 0, 0, y, stone, { fill: 0.45, seed: 10 });
      m.stones('-x', YX, ZB, ZF, 0, y, stone, { fill: 0.25, len: 1, course: 0.5, seed: 11 });
      m.stones('-z', ZB, YX, 0, 0, y, stone, { fill: 0.25, len: 1, course: 0.5, seed: 12 });
      m.box(YX + 0.45, YX + 1, 0, 0.45, -4.5, 1.5, fine);
      m.floor(-6.1, -4.3, -2.3, -0.5, 0.09, P.terraRossa);
      tree(m, 'mulberry', -5.2, -1.4, 5.8, 3);
      m.loose(() => { for (const [x, z, k] of [[-2.2, -5.2, 0.3], [-2.9, -5.3, 0.26], [-2.4, -4.55, 0.24]]) m.turn([[k * 0.5, 0], [k, k * 1.1], [k * 0.5, k * 2.1], [k * 0.6, k * 2.3]], 7, x, 0.05, z, P.terracotta); });
      m.floor(CX - 1.5, CX + 1.5, zr, ZF, 0.06, tint(stone, -0.05));
      // the fountain: the panel of strokes, spout, water, trough
      const fz = ZF - 1.22;
      m.pane('+z', fz, CX - 1, CX + 1, 1.8, 2.42, P.marble, 0.2);
      for (const r of [0, 1]) for (let i = 0; i < 9; i++) m.pane('+z', fz, CX - 0.88 + i * 0.2, CX - 0.78 + i * 0.2, 1.88 + r * 0.27, 2.01 + r * 0.27 + (i % 3) * 0.04, 0x6b6456, 0.215);
      m.box(CX - 0.32, CX + 0.32, 0.95, 1.6, fz, fz + 0.24, P.marble);
      m.box(CX - 0.06, CX + 0.06, 1.3, 1.4, fz + 0.24, fz + 0.5, P.bronze, { under: true });
      m.rod([CX, 1.32, fz + 0.48], [CX, 0.6, fz + 0.62], 0.07, tint(P.water, 0.15));
      m.box(CX - 1.15, CX + 1.15, 0, 0.62, fz + 0.2, fz + 0.95, P.marble);
      m.floor(CX - 1.02, CX + 1.02, fz + 0.32, fz + 0.83, 0.63, P.water);
      lantern(b, m, CX - 1.75, 2.5, ZF + 0.22, 3.2, 0xffa850);
    });
    // the recess with its tiers of niches
    b.pishtaq(FW, H - 0.02, 1.5, fine, { at: [CX, 0, ZF - 0.7], open: 2.9, openH: 4.05, recess: 1.15, recessForm: 'stalactite', tiers: 3, door: false, window: false, stripes: mix(P.ablaqRed, stone, 0.35), course: 0.43 });
    b.cone(0.1, 0.5, P.bronze, { at: [CX, T + 4.42, CZ], segs: 6, jitter: false });
    cisternHead(b, [-3.6, 0.05, 2.6], 0, { r: 0.55, h: 0.6 });
    donkey(b, [2, 0.06, ZF + 1.35], Math.PI / 2, { panniers: P.terracotta });

    // ---- the windows, glazed in the revision
    batch(b, (m) => {
      for (const u of wx) {
        const o = { shape: 'pointed' as const, pane: glazed ? P.windowDark : SHADE, bars: glazed ? 3 : 4, shutters: glazed ? P.shutterBlueLevant : undefined };
        win(m, '+z', ZF, CX + u, F + 0.85, 1.05, 2.1, glazed ? P.white : wood, o);
        win(m, '+x', X, CZ + u, F + 0.85, 1.05, 2.1, glazed ? P.white : wood, o);
      }
      if (glazed) lantern(b, m, -4.3, 2.5, ZF + 0.2, 3, 0xffc070);
    });
    b.collider(X, ZF - ZB, { at: [CX, 0, (ZF + ZB) / 2] });
    b.collider(1.35, 8.3, { at: [-0.68, 0, -0.55] });
    b.collider(0.45, 12, { at: [YX + 0.22, 0, -0.2] });
    b.collider(9.8, 0.45, { at: [YX / 2, 0, ZB + 0.22] });
    b.collider(3.3, 0.45, { at: [-8.2, 0, ZF - 0.22] });
    b.collider(4.6, 0.45, { at: [-2.3, 0, ZF - 0.22] });
  },
};

/** The flat roof with an eight-sided drum and the dome; the front right quarter is left off to show the room. */
function roofAndDome(m: Batch, cut: boolean): void {
  const c = P.vaultPlaster, st = P.mizziLimestone, y = T + 0.2;
  // the roof outside the drum, as eight wedges between the ring and the square
  const N = 16, start = cut ? 4 : 0, hw = X / 2 - 0.25, hz = (ZF - ZR) / 2 - 0.25;
  const sq = (a: number): [number, number, number] => { const s = Math.sin(a), k = Math.cos(a), e = 1 / Math.max(Math.abs(s) / hw, Math.abs(k) / hz); return [CX + s * e, y, CZ + k * e]; };
  for (let i = start; i < N; i++) {
    const a0 = (i / N) * Math.PI * 2, a1 = ((i + 1) / N) * Math.PI * 2, q = (a: number): [number, number, number] => [CX + Math.sin(a) * (R + 0.2), y, CZ + Math.cos(a) * (R + 0.2)];
    const k = Math.atan2(hw, hz), am = [k, Math.PI - k, Math.PI + k, Math.PI * 2 - k].find((a) => a > a0 && a < a1) ?? 0, corner = am > 0;
    m.face(corner ? [q(a0), sq(a0), sq(am), sq(a1), q(a1)] : [q(a0), sq(a0), sq(a1), q(a1)], c);
  }
  const a0 = cut ? Math.PI / 2 : 0, sw = cut ? Math.PI * 1.5 : Math.PI * 2, segs = cut ? 6 : 8, rows = 6;
  const dome: [number, number][] = Array.from({ length: rows + 1 }, (_, i): [number, number] => [R * Math.cos((i / rows) * Math.PI / 2), 1.2 + R * 0.86 * Math.sin((i / rows) * Math.PI / 2)]);
  m.turn([[R + 0.25, 0], [R + 0.25, 1.05], [R + 0.4, 1.05], [R + 0.4, 1.2], [R, 1.2]], segs, CX, y, CZ, st, a0, sw);
  dome[rows][0] = 0;
  m.turn(dome, cut ? 12 : 16, CX, y, CZ, c, a0, sw);
}

/** Mats, low desks, the teacher's seat, shelves. */
function room(m: Batch): void {
  const pl = P.limePlasterLevant, y = F + 0.02;
  m.floor(0.5, X - 0.5, ZR + 0.5, ZF - 0.5, y, tint(P.mizziLimestone, 0.02));
  m.pane('+z', ZR + 0.5, 0.5, X - 0.5, F, T, pl, 0.01);
  m.pane('+x', 0.5, ZR + 0.5, ZF - 0.5, F, T, pl, 0.01);
  m.pane('-x', X - 0.5, ZR + 0.5, ZF - 0.5, F, T, pl, 0.01);
  m.pane('-z', ZF - 0.5, 0.5, X - 0.5, F, T, pl, 0.01);
  m.pane('+z', ZR + 0.5, 0.8, 1.8, F, F + 2, P.cedarBeam, 0.03);
  for (const [x, z, c] of [[2.6, 3.9, P.reedMat], [2.6, 2, P.frescoRed], [5.4, 3.9, P.reedMat], [5.4, 2, P.reedMat], [7.7, 2.9, P.mosaicBlue]] as const) m.box(x - 1.2, x + 1.2, y, y + 0.04, z - 0.75, z + 0.75, c);
  for (const [x, z] of [[1.9, 4], [3.2, 4], [1.9, 2.1], [3.2, 2.1], [4.8, 4], [6, 4], [4.8, 2.1], [6, 2.1], [7.2, 2.9], [8.2, 2.9]]) {
    m.box(x - 0.4, x + 0.4, y + 0.28, y + 0.34, z - 0.22, z + 0.22, P.cedarBeam, { under: true });
    for (const s of [-1, 1]) m.box(x + s * 0.34 - 0.03, x + s * 0.34 + 0.03, y, y + 0.28, z - 0.2, z + 0.2, P.cedarBeam, { top: false });
  }
  // the teacher's raised seat with a back
  m.box(4.1, 5.9, y, y + 0.4, -1.9, -0.9, P.cedarBeam);
  m.box(4.1, 5.9, y + 0.4, y + 1.1, -2, -1.9, P.cedarBeam);
  m.box(4.3, 5.7, y + 0.4, y + 0.5, -1.8, -1, P.frescoRed);
}
