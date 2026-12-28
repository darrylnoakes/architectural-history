import { P, donkey, tint, type BuildingDef } from '@ah/kit';
import { AX, BAY, C1, C2, FL, H1, H2, PZ, R1, S1, S2, STONE, T, WI, WO, XS, ZA, ZC, ZW, aisleBay, altar, apseFloor, apseInside, apseOutside, apseWall, arcadeBay, arch, bell, buttress, cross, crypt, doorWall, eastFloor, groin, lamp, pane, pier, rect, skin, slab, wallX, wallZ } from './shared';

const Q = { jitter: false as const };
const ZF = ZW + T;

export const crusaderCathedral: BuildingDef = {
  id: 'crusader-cathedral',
  name: 'The Crusaders’ cathedral of Saint George',
  style: 'Crusader Romanesque',
  date: 'about AD 1155',
  summary:
    'The Crusaders made Lydda a bishop’s see in 1099. About 1150 the bishop’s masons built this church on the site of the ruined basilica, to the same inner size and over the same crypt: three aisles and three apses, pointed arches on clustered piers, and stone vaults under a flat terrace, because long timber was scarce. ' +
    'It was strong enough to serve as a refuge: when Saladin’s horsemen raided the town in 1177, the people climbed to its roof. ' +
    'In the autumn of 1191, as Richard of England advanced from the coast, Saladin had it taken down with the castle of Ramla so that the Crusaders could not use them; Baha al-Din, a judge in his service, describes the work and calls the church a very fine building.',
  materials: ['fine limestone ashlar, its faces dressed with slanting strokes', 'lime and rubble inside the walls and over the vaults', 'marble for altars'],
  modelledOn:
    'Two churches, both described by Denys Pringle. From Saint George at Lydda come the size (about 47 by 24 m inside), the crypt, the piers and the apses, two of which still stand; it had a clerestory, and surveys give it five or six bays. From the church of the same years at Ramla, which is whole, come the height, the plain walls, the flat roofs and the west door. Ramla’s has seven bays and a pointed barrel vault over the nave; how Lydda’s nave was covered is not known, and groin vaults are drawn here. Ramla’s church became a mosque in the 1260s and is one still.',
  influences: ['french-romanesque'],
  lookFor: [
    { label: 'Groin vault', note: 'Two pointed tunnels of stone crossing at right angles, which bring the weight of the roof down on the four corners of each bay.', at: [-8.9, 7.2, -2.8] },
    { label: 'Clustered pier', note: 'A square pillar with a half-column on each face, one for every arch that springs from it.', at: [-5, 3, -13.4] },
    { label: 'West door', note: 'A pointed arch in three steps, each resting on a slender shaft. The west doors at Ramla and Gaza are the models.', at: [0, 4.4, 24.5] },
    { label: 'Three apses', note: 'The nave and each aisle end in a half-round chapel. The middle one is shown on the curve of the older church.', at: [0, 7, -27.2] },
    { label: 'Terrace roof', note: 'Flat and paved, with a parapet. The rain ran to spouts, and people could stand on it.', at: [-9.5, 9.2, 8] },
  ],
  build(b) {
    const cut = b.cutaway, st = STONE, inn = tint(STONE, 0.02), OPEN = 1; // bays from OPEN on are opened to the south
    crypt(b);
    for (const w of [0, -1, 1] as const) {
      apseInside(b, w, P.limePlasterLevant);
      apseOutside(b, w, st);
      apseWall(b, w, st);
    }
    // the corners beside the side apses
    for (const s of [1, -1]) b.box(T, H1 - 0.6, 1.4, st, { at: [s * (WI + T / 2), 0, ZA - 0.2], ...Q });
    // ---- what survives: two piers, the first arches, the first bay of the north wall
    pier(b, -AX, PZ[1], st);
    pier(b, AX, PZ[1], st);
    arcadeBay(b, -1, 0, st);
    arcadeBay(b, 1, 0, st);
    for (const s of [1, -1]) b.box(1, S2 - FL, 0.5, st, { at: [s * AX, FL, ZC + 0.2], ...Q });
    // ---- aisle walls
    for (let k = 0; k < 6; k++) {
      aisleBay(b, -1, k, st);
      if (cut && k >= OPEN) aisleBay(b, 1, k, st, { window: false, to: 1.3, buttress: false });
      else aisleBay(b, 1, k, st);
    }
    for (const s of [1, -1] as const) buttress(b, s * WO, ZC - 0.35, s, H1 - 0.9, st);
    // ---- nave walls with the clerestory
    for (const s of [1, -1] as const) for (let k = 0; k < 6; k++) {
      const m = (PZ[k] + PZ[k + 1]) / 2;
      if (k && (cut || k === 0)) arcadeBay(b, s, k, st);
      if (cut && s > 0 && k >= OPEN) continue;
      wallZ(b, rect(PZ[k], PZ[k + 1], S2 + 0.2, H2), s * AX, 1.05, st, [arch(m, 9.75, 0.95, 2.1, 0.6, 3)]);
      pane(b, 0.95, 2.1, P.windowDark, [s * AX, 9.75, m], (s * Math.PI) / 2);
    }
    // ---- west front
    const zm = ZW + T / 2;
    wallX(b, [...doorWall(-WO, WO, 0, [arch(0, 0, 2.2, 4, 1.4, 5)]).slice(0, -2), [WO, H1], [AX + 0.9, H1], [AX + 0.9, H2], [-AX - 0.9, H2], [-AX - 0.9, H1], [-WO, H1]], zm, T, tint(st, -0.05), [arch(0, 7.7, 1.5, 3.4, 0.95, 5), arch(-9, 4, 0.9, 2.3, 0.56, 4), arch(9, 4, 0.9, 2.3, 0.56, 4)]);
    pane(b, 2.2, 4, P.oakDark, [0, 0, zm - 0.1]);
    pane(b, 1.5, 3.4, P.windowDark, [0, 7.7, zm]);
    for (const x of [-9, 9]) pane(b, 0.9, 2.3, P.windowDark, [x, 4, zm]);
    const nw = AX * 2 + 1.8, aw = WO - nw / 2;
    skin(b, nw, H2, [0, 0, ZF], 0, st, { stones: 150, course: 0.62, seed: 21, gaps: [{ x: 0, sill: 0, w: 5.2, h: 6.2 }, { x: 0, sill: 7.7, w: 1.55, h: 3.45 }] });
    for (const s of [1, -1]) skin(b, aw, H1, [s * (nw + aw) / 2, 0, ZF], 0, st, { stones: 45, course: 0.62, seed: 22, gaps: [{ x: s * 9 - s * (nw + aw) / 2, sill: 4, w: 0.95, h: 2.35 }] });
    for (const s of [1, -1]) {
      b.box(1.3, H2 - 1.4, 0.55, st, { at: [s * (AX + 0.25), 0, ZF + 0.27], ...Q });
      b.shed(1.3, 0.55, 0.6, tint(st, 0.03), { at: [s * (AX + 0.25), H2 - 1.4, ZF + 0.27], ...Q });
      b.box(1.3, H1 - 1.2, 0.5, st, { at: [s * (WO - 0.65), 0, ZF + 0.25], ...Q });
      b.shed(1.3, 0.5, 0.55, tint(st, 0.03), { at: [s * (WO - 0.65), H1 - 1.2, ZF + 0.25], ...Q });
    }
    // the door: three stepped orders on shafts
    for (let i = 0; i < 3; i++) {
      const w0 = 2.2 + i * 0.95, w1 = w0 + 0.95, h0 = 4 + i * 0.56, h1 = h0 + 0.56, ys = 2.6, z = ZF + 0.1 + i * 0.22, d = 0.24 + i * 0.44;
      wallX(b, [...arch(0, ys, w1, h1 - ys, h1 - ys, 6), ...arch(0, ys, w0, h0 - ys, h0 - ys, 6).reverse()], z - 0.02, d, tint(st, i % 2 ? 0.05 : 0.02));
      for (const s of [1, -1]) {
        const x = s * (w0 / 2 + 0.24);
        b.box(0.475, 2.45, 0.1 + i * 0.22, tint(st, -0.02), { at: [s * (w0 / 2 + 0.2375), 0, ZF + 0.02 + i * 0.11], ...Q });
        b.lathe([[0.2, 0], [0.2, 0.16], [0.13, 0.26], [0.13, 2.1], [0.24, 2.45]], tint(P.marble, -0.03), { at: [x, 0, ZF + 0.2 + i * 0.22], segs: 7, ...Q });
        b.box(0.475, 0.17, 0.5 + i * 0.22, tint(st, 0.05), { at: [x, 2.45, ZF + 0.12 + i * 0.11], ...Q });
      }
    }
    b.box(5.2, 0.16, 1.3, tint(st, -0.05), { at: [0, 0, ZF + 1], ...Q });
    // ---- roofs: paved terraces with parapets
    const top = P.vaultPlaster, ph = 0.6;
    const zw = cut ? PZ[OPEN] : ZF, terr = (x0: number, x1: number, z0: number, z1: number, h: number) => b.box(x1 - x0, 0.3, z1 - z0, top, { at: [(x0 + x1) / 2, h - 0.3, (z0 + z1) / 2], ...Q });
    // the strip over the first bays is the same whether opened or not
    for (const s of [1, -1]) {
      const a = s > 0 ? AX + 0.5 : -WO + 0.02, c = s > 0 ? WO - 0.02 : -AX - 0.5;
      terr(a, c, ZA, PZ[OPEN], H1);
      if (!(cut && s > 0)) terr(a, c, PZ[OPEN], ZF - 0.02, H1);
      b.box(0.45, ph, zw - ZA, st, { at: [s * (WO - 0.225), H1, (zw + ZA) / 2], ...Q });
      if (cut && s < 0) b.box(0.45, ph, ZF - zw, st, { at: [s * (WO - 0.225), H1, (zw + ZF) / 2], ...Q });
      b.box(WO - AX - 0.9, ph, 0.45, st, { at: [s * (WO + AX + 0.9) / 2, H1, ZF - 0.225], ...Q });
      // a string course and spouts
      for (let k = 0; k < 6; k++) if (!(cut && s > 0 && k >= OPEN)) b.box(0.7, 0.2, 0.24, tint(st, -0.06), { at: [s * (WO + 0.3), H1 - 0.35, (PZ[k] + PZ[k + 1]) / 2], ...Q });
      b.box(0.45, ph, zw - ZA, st, { at: [s * (AX + 0.3), H2, (zw + ZA) / 2], ...Q });
    }
    b.box(AX * 2 + 1.05, H2 - 11.9, ZC - ZA, st, { at: [0, 11.9, (ZC + ZA) / 2], ...Q });
    terr(-AX - 0.52, AX + 0.52, ZA + 0.02, PZ[OPEN], H2);
    if (!cut) terr(-AX - 0.52, AX + 0.52, PZ[OPEN], ZF - 0.02, H2);
    b.box(AX * 2 + 1.05, ph, 0.45, st, { at: [0, H2, ZA + 0.225], ...Q });
    b.box(AX * 2 + 1.8, ph, 0.45, st, { at: [0, H2, ZF - 0.225], ...Q });
    // ---- a low bell turret on the corner of the front, one arch wide, and a cross
    const bx = -AX - 0.0, by = H2 + ph;
    wallX(b, [...doorWall(bx - 0.95, bx + 0.95, by + 1.5, [arch(bx, by, 0.95, 1.5, 0.6, 4)], by).slice(0, -2), [bx + 0.95, by + 1.6], [bx, by + 2.3], [bx - 0.95, by + 1.6]], ZF - 0.4, 0.7, st);
    bell(b, 0.28, [bx, by + 0.75, ZF - 0.4]);
    cross(b, 1.3, P.iron, [0, H2 + ph, ZF - 0.25]);
    // ---- inside
    const flag = tint(P.mizziLimestone, 0.02);
    eastFloor(b, PZ[2], flag, cut);
    for (const w of [0, 1, -1] as const) apseFloor(b, w, flag);
    b.box(2.2, 0.18, T + 0.2, flag, { at: [0, 0, ZW + T / 2], ...Q });
    slab(b, [[-AX, ZW], [AX, ZW], [AX, PZ[2]], [-AX, PZ[2]]], FL, 0.2, flag);
    for (const s of [1, -1]) slab(b, [[s * AX, ZW], [s * WI, ZW], [s * WI, ZC], [s * AX, ZC]], FL, 0.2, flag);
    if (cut) {
      for (let k = 2; k < 6; k++) for (const s of [1, -1]) pier(b, s * AX, PZ[k], st);
      const c = P.vaultPlaster, ax = (WI - AX - 0.5) / 2, xm = (WI + AX + 0.5) / 2;
      for (let k = 0; k < 6; k++) {
        const z = (PZ[k] + PZ[k + 1]) / 2;
        groin(b, -xm, z, ax, BAY / 2, S1, C1, c, 4);
        if (k < OPEN) {
          groin(b, xm, z, ax, BAY / 2, S1, C1, c, 4);
          groin(b, 0, z, AX - 0.5, BAY / 2, S2, C2, c, 5);
        }
        // ribs across aisle and nave, on the piers
        if (k) {
          const rib = (x: number, w: number, y: number, h: number) => wallX(b, [...arch(x, y, w, h, h, 4), ...arch(x, y, w - 0.5, h - 0.28, h - 0.28, 4).reverse()], PZ[k], 0.8, inn);
          rib(-xm, ax * 2, S1, C1 - S1 + 0.05);
          rib(0, AX * 2 - 1, S2, C2 - S2 + 0.05);
          if (k <= OPEN) rib(xm, ax * 2, S1, C1 - S1 + 0.05);
          b.box(0.4, S1 - FL, 0.9, inn, { at: [-WI + 0.18, FL, PZ[k]], ...Q });
          b.box(0.4, k <= 1 ? S1 - FL : 1.1, 0.9, inn, { at: [WI - 0.18, FL, PZ[k]], ...Q });
        }
      }
      altar(b, 0, ZA - 0.6, 2.2);
      altar(b, -XS, ZA - 0.3, 1.2);
      altar(b, XS, ZA - 0.3, 1.2);
      for (const z of [PZ[1], PZ[2]]) lamp(b, [0, 5.6, z - 3.5], 6.4);
      lamp(b, [-XS, 4.2, PZ[3] + 3.5], 3.2);
    }
    // ---- the parvis
    b.light([0, 0.2, ZF + 1.6], 3.4, 0xffc890);
    b.box(0.22, 0.3, 0.22, P.windowLit, { at: [2.95, 3.2, ZF + 0.8], ...Q });
    donkey(b, [-7.4, 0, ZF + 2.2], 1.3, { panniers: true });
    b.collider(WO * 2 + 1, ZF - ZA + 0.6, { at: [0, 0, (ZF + ZA) / 2] });
    b.collider(R1 * 2 + T * 2, 5.6, { at: [0, 0, ZA - 2.9] });
  },
};
