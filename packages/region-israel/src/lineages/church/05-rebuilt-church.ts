import { P, cisternHead, citrusTree, mix, tint, waterJars, type BuildingDef } from '@ah/kit';
import { AX, BAY, C1, C2, FL, H1, OLD, PZ, R1, S1, S2, STONE, T, WI, WO, ZA, ZC, aisleBay, altar, apseFloor, apseInside, apseOutside, apseWall, arcadeBay, arch, bell, buttress, cross, crypt, doorWall, eastFloor, groin, lamp, pane, pier, rect, skin, slab, wallX, wallZ } from './shared';

const Q = { jitter: false as const };
/** The new west wall, the south wall (shared with the mosque's court) and the height of the nave walls. */
const ZW = -3.4, TW = 1.2, ZF = ZW + TW, XI = AX + 0.5, XO = XI + 1.2, HN = 12.9;

export const rebuiltChurch: BuildingDef = {
  id: 'rebuilt-church',
  name: 'The rebuilt church of Saint George',
  style: 'Greek Orthodox church in the shell of a Crusader one',
  date: 'AD 1872',
  summary:
    'In 1870 the Ottoman government gave the ruin to the Greek Orthodox patriarchate of Jerusalem, on condition that part of the ground stayed with the mosque. The new church took in the two old apses, two old piers and the north wall, and new vaults were raised over what had been the nave and the north aisle. In the crypt the restorers placed an empty marble tomb with a carved figure of the saint. ' +
    'The mosque stands against it and shares a wall. On the feast of the saint, 16 November by the calendar in use today, Christians come here, and Muslims too, who honour him as al-Khidr. ' +
    'Most of those who prayed here were expelled in July 1948, on the Israeli army’s order. About a thousand Arabs, Muslim and Christian, stayed in the town.',
  materials: ['Crusader masonry of about 1150', 'new limestone ashlar', 'groin vaults in stone and lime', 'carved and painted wood', 'marble'],
  modelledOn:
    'The church at Lydda, which is still in use, after the plan drawn for Charles Clermont-Ganneau in 1873 to 1874. The real door is on the north, because the mosque closes the west end. Here, where the mosque has a plot of its own, the door, its porch and the belfry are put in a west front.',
  revisions: [
    { year: 1927, note: 'The earthquake of 11 July 1927 did some of its worst damage in Lydda, and people were killed there. The church stood. The iron ties and plates on its walls are supposed.' },
    { year: 1948, note: 'From the evening of 11 July 1948 Israeli soldiers held men of the town in the Church of Saint George and in the great mosque beside it, Christians and Muslims apart. The church is still used by the Christians of the town. The iron sheets on the gate and the water tank are supposed.' },
  ],
  lookFor: [
    { label: 'Old and new stone', note: 'The apses and the first bay are of about 1150. The paler walls beside them are of 1872.', at: [-13.8, 5.2, -13.4] },
    { label: 'Icon screen', note: 'A wall of painted wood, with pictures of saints in rows, which divides the altar from the people in an Orthodox church.', at: [0, 3.4, -20] },
    { label: 'Crypt', note: 'The same chamber as before, reached by the same two stairs, with a marble tomb.', at: [0, -0.6, -17.4] },
    { label: 'Belfry', note: 'An open turret with one bell. Church bells were heard again in the Ottoman Empire after the reforms of 1856.', at: [-9.2, 11.6, -3] },
    { label: 'Porch', note: 'Four columns carry a small pointed roof over the door.', at: [0, 5.6, -0.6] },
  ],
  build(b) {
    const cut = b.cutaway, st = STONE, nu = mix(STONE, P.limePlasterLevant, 0.4), c = P.vaultPlaster;
    crypt(b);
    // ---- the old parts
    for (const w of [0, -1] as const) {
      apseInside(b, w, P.limePlasterLevant);
      apseOutside(b, w, st);
      apseWall(b, w, st);
    }
    b.box(T, H1 - 0.6, 1.4, st, { at: [-(WI + T / 2), 0, ZA - 0.2], ...Q });
    pier(b, -AX, PZ[1], st);
    pier(b, AX, PZ[1], st);
    arcadeBay(b, -1, 0, st);
    aisleBay(b, -1, 0, st);
    buttress(b, -WO, ZC - 0.35, -1, H1 - 0.9, st);
    for (const s of [1, -1]) b.box(1, S2 - FL, 0.5, st, { at: [s * AX, FL, ZC + 0.2], ...Q });
    // ---- the north aisle, one bay new, and the narrow bay at the west
    arcadeBay(b, -1, 1, nu);
    aisleBay(b, -1, 1, nu);
    wallZ(b, rect(PZ[2], ZW, 0, H1), -(WI + T / 2), T, nu);
    skin(b, ZF - PZ[2], H1, [-WO, 0, (ZF + PZ[2]) / 2], -Math.PI / 2, nu, { stones: 28, seed: 12 });
    wallZ(b, [[PZ[2], FL], [PZ[2] + 0.6, FL], ...arch((PZ[2] + ZW) / 2 + 0.3, FL, 2, 6, 1, 4), [ZW, FL], [ZW, S2 + 0.2], [PZ[2], S2 + 0.2]], -AX, 1.05, nu);
    // ---- the south wall, against the mosque's court
    const hs = cut ? 1.3 : HN, sw = [PZ[0] + BAY / 2, PZ[1] + BAY / 2];
    wallZ(b, rect(ZA, ZF, 0, hs), (XI + XO) / 2, XO - XI, tint(nu, -0.04), cut ? [] : sw.map((z) => arch(z, 8.6, 1.3, 2.4, 0.65, 4)));
    skin(b, ZF - ZA, hs, [XO, 0, (ZF + ZA) / 2], Math.PI / 2, nu, { stones: cut ? 40 : 110, seed: 13, gaps: cut ? undefined : sw.map((z) => ({ x: (ZF + ZA) / 2 - z, sill: 8.6, w: 1.35, h: 2.45, round: true })) });
    if (!cut) for (const z of sw) pane(b, 1.3, 2.4, P.windowDark, [XO - 0.6, 8.6, z], Math.PI / 2, true);
    // ---- the nave's north wall above the aisle
    const cw = [PZ[0] + BAY / 2, PZ[1] + BAY / 2];
    wallZ(b, rect(ZA, ZF, S2 + 0.2, HN), -AX, 1.05, nu, cw.map((z) => arch(z, 9.4, 1.2, 2.1, 0.6, 4)));
    for (const z of cw) pane(b, 1.2, 2.1, P.windowDark, [-AX, 9.4, z], -Math.PI / 2, true);
    b.box(XO + AX + 0.5, HN - 11.9, ZC - ZA, nu, { at: [(XO - AX - 0.5) / 2, 11.9, (ZC + ZA) / 2], ...Q });
    b.box(XO - AX, HN, ZC - ZA, nu, { at: [(XO + AX) / 2, 0, (ZC + ZA) / 2], ...Q });
    // ---- the west front: plain, a low gable, a door and two windows
    const zm = ZW + TW / 2, gx = (XO - AX - 0.5) / 2;
    wallX(b, [...doorWall(-WO, XO, 0, [arch(0, 0, 1.9, 3.5, 0.95, 5)]).slice(0, -2), [XO, HN], [gx, HN + 1.7], [-AX - 0.52, HN], [-AX - 0.52, H1 + 0.6], [-WO, H1 + 0.6]], zm, TW, tint(nu, -0.04), [arch(-3.1, 6.6, 1.25, 3, 0.62, 5), arch(3.1, 6.6, 1.25, 3, 0.62, 5), arch(-9.6, 3, 1, 2.2, 0.5, 4)]);
    pane(b, 1.9, 3.5, P.doorGreenLevant, [0, 0, zm - 0.1], 0, true);
    b.box(0.05, 3.2, 0.05, tint(P.doorGreenLevant, -0.12), { at: [0, 0.1, zm - 0.06], ...Q });
    for (const x of [-3.1, 3.1]) pane(b, 1.25, 3, x > 0 ? P.windowLit : P.windowDark, [x, 6.6, zm], 0, true);
    pane(b, 1, 2.2, P.windowDark, [-9.6, 3, zm], 0, true);
    const nw = XO + AX + 0.52, aw = WO - AX - 0.52;
    skin(b, nw, HN, [gx, 0, ZF], 0, nu, { stones: 150, seed: 14, gaps: [{ x: -gx, sill: 0, w: 2.2, h: 3.7, round: true }, { x: -3.1 - gx, sill: 6.6, w: 1.3, h: 3.05, round: true }, { x: 3.1 - gx, sill: 6.6, w: 1.3, h: 3.05, round: true }] });
    skin(b, aw, H1 + 0.6, [-WO + aw / 2, 0, ZF], 0, nu, { stones: 40, seed: 15, gaps: [{ x: -9.6 + WO - aw / 2, sill: 3, w: 1.05, h: 2.25, round: true }] });
    // a string course and a coping
    b.box(nw + 0.1, 0.2, 0.14, tint(nu, 0.05), { at: [gx, 5.9, ZF + 0.05], ...Q });
    b.beam([XO + 0.1, HN + 0.02, zm], [gx, HN + 1.78, zm], 0.25, TW + 0.2, tint(nu, 0.05), Q).beam([-AX - 0.6, HN + 0.02, zm], [gx, HN + 1.78, zm], 0.25, TW + 0.2, tint(nu, 0.05), Q);
    // ---- roofs
    b.box(WO - AX - 0.5, 0.3, ZW - ZA, c, { at: [-(WO + AX + 0.5) / 2, H1 - 0.3, (ZW + ZA) / 2], ...Q });
    b.box(0.45, 0.6, ZW - ZA, nu, { at: [-(WO - 0.225), H1, (ZW + ZA) / 2], ...Q });
    const ze = cut ? PZ[1] : ZW + 0.1;
    b.gable(nw - 0.1, ze - ZA, 1.55, P.stoneCladding, { at: [gx, HN, (ze + ZA) / 2], ridge: 'z', overhang: 0, wall: nu, ...Q });
    // ---- the belfry on the corner of the front
    const bx = -9.2, by = H1 + 0.6, s2 = 1.15;
    b.box(s2 * 2, 0.5, s2 * 2, nu, { at: [bx, by, ZF - s2], ...Q });
    for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(0.5, 2.5, 0.5, nu, { at: [bx + x * (s2 - 0.25), by + 0.5, ZF - s2 + z * (s2 - 0.25)], ...Q });
    for (const z of [ZF - 0.25, ZF - s2 * 2 + 0.25]) wallX(b, [[bx - s2, by + 2.4], ...arch(bx, by + 2.4, s2 * 2 - 1, 0.65, 0.65, 4), [bx + s2, by + 2.4], [bx + s2, by + 3.4], [bx - s2, by + 3.4]], z, 0.5, nu);
    for (const x of [bx - s2 + 0.25, bx + s2 - 0.25]) b.box(0.5, 0.75, s2 * 2 - 1, nu, { at: [x, by + 2.65, ZF - s2], ...Q });
    b.box(s2 * 2 + 0.3, 0.2, s2 * 2 + 0.3, tint(nu, 0.05), { at: [bx, by + 3.4, ZF - s2], ...Q });
    b.pyramid(s2 * 2, s2 * 2, 1.5, tint(nu, -0.03), { at: [bx, by + 3.6, ZF - s2], overhang: 0.05, ...Q });
    b.box(s2 * 2 - 0.6, 0.14, 0.14, P.cedarBeam, { at: [bx, by + 2.3, ZF - s2], ...Q });
    bell(b, 0.42, [bx, by + 1.65, ZF - s2]);
    cross(b, 0.9, P.iron, [bx, by + 5, ZF - s2]);
    cross(b, 1.4, P.iron, [gx, HN + 1.8, zm]);
    // ---- the porch
    const pz = ZF + 1.75;
    b.box(4.2, 0.16, 3.6, tint(nu, -0.08), { at: [0, 0, pz], ...Q });
    for (const x of [-1.6, 1.6]) for (const z of [ZF + 0.3, pz + 1.3]) b.column(0.17, 3.7, P.marble, { at: [x, 0.16, z], order: 'corinthian', segs: 7 });
    b.box(3.9, 0.45, 3.4, tint(nu, 0.03), { at: [0, 3.86, pz], ...Q });
    b.pyramid(3.9, 3.4, 1.9, tint(nu, -0.06), { at: [0, 4.31, pz], overhang: 0.15, ...Q });
    b.box(0.26, 0.4, 0.26, P.windowLit, { at: [0, 3.25, pz], ...Q });
    b.light([0, 2.8, pz + 1], 4, 0xffcf90);
    // ---- inside
    const flag = tint(P.mizziLimestone, 0.04), xm = (WI + AX + 0.5) / 2, ax = (WI - AX - 0.5) / 2;
    eastFloor(b, PZ[2], flag, cut);
    apseFloor(b, 0, flag);
    apseFloor(b, -1, flag);
    slab(b, [[-AX, ZF], [XI, ZF], [XI, PZ[2]], [-AX, PZ[2]]], FL, 0.2, flag);
    b.box(XI - AX + 0.05, 0.19, PZ[2] - ZC, flag, { at: [(XI + AX) / 2, FL - 0.2, (PZ[2] + ZC) / 2], ...Q });
    slab(b, [[-AX, ZF], [-WI, ZF], [-WI, ZC], [-AX, ZC]], FL, 0.2, flag);
    if (cut) {
      for (let k = 0; k < 2; k++) {
        const z = (PZ[k] + PZ[k + 1]) / 2;
        groin(b, -xm, z, ax, BAY / 2, S1, C1, c, 4);
        if (k < 1) groin(b, 0, z, AX - 0.5, BAY / 2, S2, C2, c, 5);
      }
      for (const k of [1, 2]) {
        const h = C2 - S2 + 0.05;
        wallX(b, [...arch(0, S2, AX * 2 - 1, h, h, 4), ...arch(0, S2, AX * 2 - 1.5, h - 0.28, h - 0.28, 4).reverse()], PZ[k], 0.8, nu);
      }
      for (const s of [1, -1]) b.box(1.3, S2 - FL, 1.1, nu, { at: [s * AX, FL, PZ[2]], ...Q });
      // the icon screen: panels, a door with a curtain, rows of pictures and a cross
      const z = ZC + 0.6, blue = mix(P.mosaicBlue, P.marble, 0.35);
      for (const s of [1, -1]) b.box(3.6, 3.6, 0.16, blue, { at: [s * 2.75, FL, z], ...Q });
      b.box(1.9, 1.1, 0.16, blue, { at: [0, FL + 2.5, z], ...Q });
      b.box(1.8, 2.3, 0.05, P.frescoRed, { at: [0, FL, z - 0.05], ...Q });
      b.box(9.3, 0.22, 0.34, P.gold, { at: [0, FL + 2.35, z], ...Q }).box(9.3, 0.2, 0.34, P.gold, { at: [0, FL + 3.6, z], ...Q });
      for (const x of [-3.9, -2.75, -1.6, 1.6, 2.75, 3.9]) b.box(0.85, 1.35, 0.05, [P.gold, P.frescoRed, P.frescoOchre][Math.abs(Math.round(x)) % 3], { at: [x, FL + 0.85, z + 0.1], ...Q });
      for (let i = 0; i < 8; i++) b.box(0.62, 0.75, 0.05, i % 2 ? P.gold : P.frescoOchre, { at: [-3.85 + i * 1.1, FL + 2.7, z + 0.1], ...Q });
      cross(b, 1.3, P.gold, [0, FL + 3.8, z]);
      altar(b, 0, ZA - 0.6, 1.6);
      // a chandelier of oil lamps, and stalls along the wall
      b.loose(() => {
        b.lathe([[1.1, 0], [1.2, 0.12], [1.1, 0.24]], P.gold, { at: [0, 5, -9.9], segs: 10, ...Q });
        b.lathe([[0.95, 0.1], [0.95, 0.3]], P.windowLit, { at: [0, 5, -9.9], segs: 8, ...Q });
        b.box(0.04, 6.4, 0.04, P.iron, { at: [0, 5.2, -9.9], ...Q });
      });
      lamp(b, [-2.6, 3.2, -18.4], 7);
      lamp(b, [2.6, 3.2, -18.4], 7);
      b.loose(() => {
        for (const z of [-9.6, -8.3, -7]) b.box(0.6, 1.1, 1.1, P.cedarBeam, { at: [XI - 0.35, FL, z], ...Q });
        for (const z of [-8.4, -6.8]) for (const x of [-2.4, 2.2]) b.box(3, 0.5, 0.45, P.cedarBeam, { at: [x, FL, z], ...Q });
      });
      b.light([0, 5, -10], 6, 0xffcf90);
    }
    // ---- the forecourt with its wall, gate and priest's rooms
    const zg = 18, cwall = tint(OLD, 0.02), x1 = 9;
    b.box(x1 + WO - 0.6, 0.08, zg - ZF, tint(P.mizziLimestone, -0.03), { at: [(x1 - WO) / 2, 0, (zg + ZF) / 2], ...Q });
    wallX(b, doorWall(-WO, x1, 3, [arch(0, 0, 2, 2.6, 1, 4)]), zg, 0.6, cwall);
    skin(b, WO - 1.8, 3, [-(WO + 1.8) / 2, 0, zg + 0.3], 0, cwall, { stones: 40, course: 0.45, seed: 16 });
    skin(b, x1 - 1.8, 3, [(x1 + 1.8) / 2, 0, zg + 0.3], 0, cwall, { stones: 26, course: 0.45, seed: 17 });
    b.box(3.6, 0.8, 0.8, cwall, { at: [0, 3, zg], ...Q }).box(3.9, 0.16, 1, tint(cwall, 0.06), { at: [0, 3.8, zg], ...Q });
    b.box(0.6, 3, zg - ZF, cwall, { at: [x1 - 0.3, 0, (zg + ZF) / 2], ...Q });
    b.box(x1 - XO, 3, 0.6, cwall, { at: [(x1 + XO) / 2, 0, ZF - 0.4], ...Q });
    const rl = 13, rz = zg - rl / 2 - 0.3, rw = 4;
    b.box(rw, 3.3, rl, mix(cwall, P.limePlasterLevant, 0.4), { at: [-WO + rw / 2, 0, rz], ...Q });
    b.box(0.6, 3, zg - rl - ZF, cwall, { at: [-WO + 0.3, 0, (zg - rl + ZF) / 2], ...Q });
    for (let i = 0; i < 3; i++) {
      const z = rz + (i - 1) * 4.2;
      b.lathe([[1.75, 0], [1.4, 0.4], [0.7, 0.68], [0, 0.76]], P.limePlasterLevant, { at: [-WO + rw / 2, 3.3, z], segs: 10, ...Q });
      b.panel(0.95, 2.1, P.shutterBlueLevant, { at: [-WO + rw, 0, z - 0.9], facing: '+x' });
      b.window(0.8, 1.1, { at: [-WO + rw, 1.1, z + 0.9], facing: '+x', frame: P.limePlasterLevant, glass: i === 1 ? P.windowLit : P.windowDark });
    }
    b.box(rw + 0.1, 0.35, rl + 0.1, P.limePlasterLevant, { at: [-WO + rw / 2, 3.0, rz], ...Q });
    cisternHead(b, [5.2, 0.08, 9.4], 0, { r: 0.6, h: 0.8, square: true, lid: true });
    citrusTree(b, 3, [5.4, 0.08, 2.6], { seed: 2, fruit: true });
    citrusTree(b, 2.8, [-6, 0.08, 4.4], { seed: 4, fruit: true });
    citrusTree(b, 2.9, [5.6, 0.08, 14.2], { seed: 7, fruit: true });
    waterJars(b, [-8.6, 0.08, 4.8], 0.4, { n: 2 });
    // ---- changes
    if (b.since(1927)) {
      for (const [x, y] of [[-AX + 0.4, 11.6], [XO - 0.8, 11.6], [-AX + 0.4, 5], [XO - 0.8, 5]]) b.box(0.6, 0.6, 0.06, P.iron, { at: [x, y, ZF + 0.02], rot: [0, 0, Math.PI / 4], ...Q });
      for (const z of [PZ[1], PZ[2]]) b.box(0.08, 0.6, 0.6, P.iron, { at: [-WO - 0.03, 6.8, z - 1.2], rot: [Math.PI / 4, 0, 0], ...Q });
      if (cut) b.box(XO + AX, 0.07, 0.07, P.iron, { at: [gx, S2 + 0.6, PZ[2] + 0.6], ...Q });
    }
    if (b.since(1948)) {
      pane(b, 2, 2.6, mix(P.iron, P.shutterBlueLevant, 0.4), [0, 0, zg], 0, true);
      b.box(1.3, 0.1, 1.3, P.iron, { at: [-WO + 1.4, 4.5, zg - 1.6], ...Q });
      for (const x of [-0.5, 0.5]) for (const z of [-0.5, 0.5]) b.box(0.07, 1.1, 0.07, P.iron, { at: [-WO + 1.4 + x, 3.4, zg - 1.6 + z], ...Q });
      b.cyl(0.55, 1.1, P.stoneCladding, { at: [-WO + 1.4, 4.6, zg - 1.6], segs: 10, ...Q });
    }
    b.collider(XO + WO, ZF - ZA + 0.6, { at: [(XO - WO) / 2, 0, (ZF + ZA) / 2] });
    b.collider(R1 * 2 + T * 2, 5.6, { at: [0, 0, ZA - 2.9] });
    b.collider(4.8, 4, { at: [-9, 0, ZA - 2] });
    b.collider(rw, rl, { at: [-WO + rw / 2, 0, rz] }).collider(0.6, zg - ZF, { at: [x1 - 0.3, 0, (zg + ZF) / 2] });
    b.collider(WO - 1, 0.6, { at: [-(WO + 1) / 2, 0, zg] }).collider(x1 - 1, 0.6, { at: [(x1 + 1) / 2, 0, zg] });
  },
};
