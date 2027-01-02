import { P, camel, carob, cisternHead, donkey, goat, mix, sheep, tent, tint, type BuildingDef, type Builder } from '@ah/kit';
import { Q, SHADE, awning, bales, band, basket, boxes, flats, floors, goods, heap, leaves, opening, person, pierced, pot, sack, type Box6, type Trade } from './shared';

const CX = -6.6; // the axis of the street
const W = 10.4, X = W / 2; // over the outer walls
const T = 0.8, SD = 2.4, A = X - T - SD; // wall, depth of a shop, half the street
const BAY = 4.7;
const ZF = 16.4; // the front end of the vault; seven bays run back from it
const zb = (i: number) => ZF - i * BAY;
const HV = 5.4, HR = HV + 0.4; // crown and roof
const SW = 2.5, SH = 2.6; // a shop's opening

/** The two bays that were rebuilt: straight side walls with their shops, open above (`none`) or under iron beams and shallow brick arches. */
function plainBays(b: Builder, z1: number, n: number, roof: 'none' | 'iron', stone: number): void {
  const z0 = z1 - n * BAY, zm = (z0 + z1) / 2, h = roof === 'none' ? 3.5 : 4.9, inside = P.vaultPlaster;
  floors(b, [[CX - A, CX + A, z0, z1]], 0.05, tint(P.mizziLimestone, -0.03));
  b.sym((s) => {
    const sp = (u: number, v: number): [number, number] => [Math.min(CX + s * u, CX + s * v), Math.max(CX + s * u, CX + s * v)];
    const holes = Array.from({ length: n }, (_, i) => ({ x: (s > 0 ? 1 : -1) * (z1 - (i + 0.5) * BAY - zm), w: SW, h: SH, head: 'four' as const }));
    pierced(b, -n * BAY / 2, n * BAY / 2, h, 0.3, inside, holes, [CX + s * A, 0, zm], s > 0 ? '-x' : '+x', { skin: true });
    // the shops' back wall is the outer wall; cross walls stand between them
    boxes(b, [[...sp(A + SD, X), 0, roof === 'none' ? h : HR, z0, z1]], stone);
    flats(b, [[0, 0, n * BAY, h]], tint(inside, -0.3), [CX + s * (A + SD), 0, zm], s > 0 ? '-x' : '+x', 0.02);
    boxes(b, Array.from({ length: n + 1 }, (_, i): Box6 => { const z = z1 - i * BAY, a = i === 0 ? z - 1.1 : z - (i === n ? 0 : 1.1), c = i === 0 ? z : z + 1.1; return [...sp(A + 0.3, A + SD), 0, h, a, c]; }), tint(inside, -0.08));
    floors(b, [[...sp(A, A + SD), z0, z1]], 0.06, tint(P.mizziLimestone, -0.08));
    boxes(b, Array.from({ length: n }, (_, i): Box6 => { const z = z1 - (i + 0.5) * BAY; return [...sp(A - 0.02, A + 0.5), 0.05, 0.8, z - SW / 2, z + SW * 0.15]; }), P.mizziLimestone);
  });
  if (roof === 'none') return;
  // beams from wall to wall, the shallow arches between them, a level roof with a skylight to each bay
  boxes(b, [[CX - X + T, CX + X - T, 4.9, HR, z0, z1]], tint(P.brickBuff, 0.05));
  boxes(b, Array.from({ length: n * 4 + 1 }, (_, i): Box6 => { const z = z1 - 0.1 - (i * (n * BAY - 0.2)) / (n * 4); return [CX - A - 0.02, CX + A + 0.02, 4.72, 4.9, z - 0.07, z + 0.07]; }), P.iron);
  floors(b, [[CX - X, CX + X, z0, z1]], HR + 0.02, P.cementPatch);
  boxes(b, Array.from({ length: n }, (_, i): Box6 => { const z = z1 - (i + 0.5) * BAY; return [CX - 0.75, CX + 0.75, HR, HR + 0.4, z - 0.6, z + 0.6]; }), P.concrete);
  floors(b, Array.from({ length: n }, (_, i): [number, number, number, number] => { const z = z1 - (i + 0.5) * BAY; return [CX - 0.62, CX + 0.62, z - 0.47, z + 0.47]; }), HR + 0.42, P.windowDark);
}

export const vaultedSuq: BuildingDef = {
  id: 'vaulted-suq',
  name: 'Vaulted market street (suq)',
  style: 'Mamluk, provincial',
  date: 'about 1330',
  summary:
    'The market of a much smaller town: one street 4 m wide, roofed from end to end in stone, with seven shops on each side and a gate that is shut at night. The vault keeps out sun, rain and thieves; square holes in its crown let in light and let out heat. Where timber is scarce a stone roof is the cheap one. ' +
    'Rooms with low domed roofs stand above one side, and travellers or craftsmen rented them. Beside it is the open ground of the weekly market, to which the whole district brought its animals. ' +
    'The form follows the Cotton Merchants’ Market in Jerusalem, built in 1336 and 1337 under Tankiz, the governor of Damascus; that is larger and finer. A street quite like this one is not recorded at Lydda or Ramla.',
  materials: ['limestone rubble and squared stone', 'lime plaster', 'red and cream limestone at the gate', 'timber shutters'],
  lookFor: [
    { label: 'Light holes', note: 'One square opening in the crown of each bay. A raised kerb keeps the rain on the roof from running in.', at: [CX, 6.2, zb(1.5)] },
    { label: 'Striped gate (ablaq)', note: 'Courses of red and cream stone in turn, the mark of good building under the Mamluk sultans. Only the front gate has it.', at: [CX + 2.9, 3.9, 17.5] },
    { label: 'Pointed barrel vault', note: 'It rests on the walls between the shops, which take its sideways push, so the thick walls are not wasted.', at: [CX, 4.9, zb(0.5)] },
    { label: 'Shutter and counter', note: 'The shop closes with two boards. By day the upper one is propped up as a shade and the lower one laid flat to sell from.', at: [CX - A + 0.3, 1.4, zb(1.5)] },
    { label: 'Rooms with domed roofs', note: 'Each is one bay under a cross vault. The low swelling on the roof is the back of the vault, plastered against rain.', at: [CX - 3.2, 9.7, 13.9] },
    { label: 'Weekly market', note: 'Lydda’s animal market was held on open ground, by local accounts on Thursdays, and was called the largest in the country.', at: [8, 1.6, 4] },
  ],
  influences: ['mamluk-manner'],
  modelledOn: 'The Cotton Merchants’ Market (Suq al-Qattanin), Jerusalem, 1336 to 1337, for the form only; the size and setting are generic',
  revisions: [
    { year: 1880, note: 'About 1880 iron door leaves replace the wooden boards, and kerosene lamps hang in the street. The town had lived since 1867 to 1869 beside a road fit for carriages, and goods came up from the steamers at Jaffa.' },
    { year: 1927, note: 'The earthquake of 11 July 1927 killed people in Lydda; counts run from seventeen to about thirty. The model supposes that it brought down two bays of the vault, rebuilt with iron beams and a flat roof. In these years Lydda’s animal market was held on the northern side of the town; here stalls have taken its old ground.' },
    { year: 1958, note: 'In July 1948 Israeli forces took the town, and on the army’s order most of its Arab inhabitants, the shopkeepers among them, were expelled eastwards. The model supposes that immigrants, many of whom came to the town from Bulgaria and North Africa, and some of the Arab families who had stayed kept shop here afterwards. In the 1950s the authorities declared much of the old town unsafe and pulled it down, and the three bays at the back went with it (the year stands for the decade). Stalls under tin awnings fill the space.' },
  ],
  build(b) {
    const iron = b.since(1880), quake = b.since(1927), cleared = b.since(1958), cut = b.cutaway;
    const stone = P.mizziLimestone, plaster = P.vaultPlaster;
    const ground = mix(P.hamraSoil, P.wadiGravel, 0.8);
    floors(b, [[-15.6, 16.4, -18.6, 18.6]], 0.02, ground);

    // ---- the street, in three lengths: two bays in front, two that fell in 1927, three behind
    const vault = (i0: number, n: number, seed: number) => {
      b.barrelVault(W, n * BAY, HV, stone, { at: [CX, 0, zb(i0 + n / 2)], bays: n, lights: 0.8, t: T, shops: { d: SD, w: SW, h: SH }, parapet: 0, roofColor: tint(plaster, -0.02), jitter: false, seed });
      boxes(b, [-1, 1].map((s): Box6 => [CX + (s > 0 ? X - 0.35 : -X), CX + (s > 0 ? X : -X + 0.35), HR - 0.02, HR + 0.45, zb(i0 + n), zb(i0)]), stone);
      // stone benches before the shops: half the opening
      boxes(b, [-1, 1].flatMap((s) => Array.from({ length: n }, (_, i): Box6 => { const z = zb(i0 + i + 0.5), a = CX + s * (A - 0.3), c = CX + s * (A + 0.45); return [Math.min(a, c), Math.max(a, c), 0.05, 0.8, z - SW / 2, z + SW * 0.15]; })), stone);
    };
    vault(0, 2, 1);
    if (quake) plainBays(b, zb(2), 2, cut ? 'none' : 'iron', stone);
    else if (cut) plainBays(b, zb(2), 2, 'none', stone); // looked at closely, two bays are open to show the shops
    else vault(2, 2, 2);
    const bays = cleared ? 4 : 7;
    if (!cleared) vault(4, 3, 3);
    // stones on the side walls that are seen
    for (const s of [1, -1]) {
      b.ashlar(4 * BAY, 3.5, 0, stone, { at: [CX + s * (X + 0.005), 0, zb(2)], facing: s > 0 ? '+x' : '-x', manner: 'block', stones: 48, jitter: false, seed: s + 2 });
      if (!cleared) b.ashlar(3 * BAY, 3.5, 0, stone, { at: [CX + s * (X + 0.005), 0, zb(5.5)], facing: s > 0 ? '+x' : '-x', manner: 'block', stones: 34, jitter: false, seed: s + 5 });
      b.collider(T + SD, bays * BAY, { at: [CX + s * (X - (T + SD) / 2), 0, zb(bays / 2)] });
      // small doors and air holes in the outer walls
      for (let i = 0; i < bays; i++) {
        if (i % 3 === (s > 0 ? 1 : 0)) leaves(b, 1.0, 1.9, P.cedarBeam, [CX + s * X, 0.02, zb(i + 0.5)], s > 0 ? '+x' : '-x', 0.05);
        else flats(b, [[0, 2.6, 0.4, 0.5]], SHADE, [CX + s * X, 0, zb(i + 0.5)], s > 0 ? '+x' : '-x', 0.04);
      }
    }

    // ---- the gates: the front one striped, the back one plain
    const GW = 3.1, GH = 4.3, gz = ZF + 1.0;
    pierced(b, -X, X, 6.9, 1.0, P.ablaqCream, [{ x: 0, w: GW, h: GH, head: 'pointed' }], [CX, 0, gz], '+z', {});
    b.ablaq(W, 6.6, P.ablaqRed, P.ablaqCream, { at: [CX, 0, gz + 0.01], course: 0.6, open: { w: GW, h: GH, shape: 'pointed' } });
    boxes(b, [[CX - X - 0.12, CX + X + 0.12, 6.6, 6.95, gz - 1.05, gz + 0.14]], stone);
    b.sym((s) => {
      boxes(b, [[CX + s * 2.75 - 0.65, CX + s * 2.75 + 0.65, 0, 0.6, gz, gz + 0.55]], stone);
      b.collider((W - GW) / 2, 1, { at: [CX + s * (W + GW) / 4, 0, gz - 0.5] });
      b.box(0.1, 3.2, 1.45, P.cedarBeam, { at: [CX + s * 1.5, 0.06, gz - 1.75], ...Q });
      b.collider(0.1, 1.45, { at: [CX + s * 1.5, 0, gz - 1.75] }); // the gate leaf, folded back
    });
    const bz = zb(bays);
    if (!cleared) {
      pierced(b, -X, X, 6.3, 0.8, stone, [{ x: 0, w: GW, h: GH, head: 'pointed' }], [CX, 0, bz - 0.8], '-z', {});
      band(b, GW, GH, 'pointed', 0.35, tint(stone, 0.04), [CX, 0, bz - 0.8], '-z', 0.04);
      b.sym((s) => b.collider((W - GW) / 2, 0.8, { at: [CX + s * (W + GW) / 4, 0, bz - 0.4] }));
    }

    // ---- rooms over the left side, reached by a stair at the back of the fourth shop
    // (the vault is not modelled: the rooms are never seen into, and only its back shows)
    const rx0 = CX - X, rx1 = CX - 1.2, rz1 = zb(0) - 0.7, rl = 3.65, rh = HR + 3.0;
    boxes(b, [[rx0, rx1, HR - 0.02, rh, rz1 - rl * 3, rz1]], stone);
    boxes(b, [[rx0, rx0 + 0.3, rh, rh + 0.3, rz1 - rl * 3, rz1], [rx1 - 0.3, rx1, rh, rh + 0.3, rz1 - rl * 3, rz1], [rx0 + 0.3, rx1 - 0.3, rh, rh + 0.3, rz1 - 0.3, rz1], [rx0 + 0.3, rx1 - 0.3, rh, rh + 0.3, rz1 - rl * 3, rz1 - rl * 3 + 0.3]], stone);
    floors(b, [[rx0 + 0.3, rx1 - 0.3, rz1 - rl * 3 + 0.3, rz1 - 0.3]], rh + 0.02, tint(plaster, -0.03));
    for (let i = 0; i < 3; i++) {
      const z = rz1 - (i + 0.5) * rl;
      b.dome(1.68, plaster, { at: [(rx0 + rx1) / 2, rh, z], squash: 0.5, segs: 10, ...Q });
      opening(b, 0.7, 1.15, 'pointed', P.windowDark, [rx0, HR + 1.0, z], '-x', 0.04);
      band(b, 0.7, 1.15, 'pointed', 0.12, tint(stone, 0.05), [rx0, HR + 1.0, z], '-x', 0.05);
      opening(b, i === 1 ? 0.7 : 1.0, i === 1 ? 1.15 : 1.95, 'pointed', i === 1 ? P.windowDark : P.cedarBeam, [rx1, HR + (i === 1 ? 1.0 : 0.03), z], '+x', 0.04);
    }
    opening(b, 0.8, 1.2, 'pointed', P.windowDark, [(rx0 + rx1) / 2, HR + 1.2, rz1], '+z', 0.04);
    b.stairs(1.1, HR, 7.4, 19, stone, { at: [CX - X - 0.55, 0, zb(3.1)], jitter: false });
    b.collider(1.1, 5, { at: [CX - X - 0.55, 0, zb(3.4)] });
    b.collider(1.1, 1.5, { at: [CX - X - 0.55, 0, zb(3.4) + 3.25] }); // its lower steps, down to about 1 m
    boxes(b, [[-13.4 + 0.0, -12.9, 0.02, 0.5, 13.4, 14.4]], stone);

    // ---- what the shops sell, and their shutters
    const trades: Trade[] = ['cotton', 'copper', 'grain', 'soap', 'leather', 'jars', 'fruit', 'bread', 'cotton', 'figs', 'jars', 'soap', 'leather', 'grain'];
    for (let i = 0; i < bays; i++) b.sym((s) => {
      const k = i * 2 + (s > 0 ? 1 : 0), z = zb(i + 0.5), f = s > 0 ? '-x' : '+x';
      goods(b, trades[k], [CX + s * (A + 0.1), 0, z - 0.45], f, 0.8, k);
      if (k % 4 === 0) person(b, [CX + s * (A + 1.1), 0.06, z + 0.4], [P.linenSail, 0x5e7382, 0x8a5a42, 0x6d7a55][k % 4], { head: [P.white, 0xb23b32, P.white][k % 3] });
      if (!iron) {
        // the upper board propped out as a shade, the lower laid on the bench
        b.group({ at: [CX + s * A, 0, z], rotY: (-s * Math.PI) / 2 }, () => {
          b.box(SW * 0.94, 0.06, 0.95, P.stockadeTimber, { at: [0, 2.32, 0.42], rot: [0.32, 0, 0], ...Q });
          for (const e of [-1, 1]) b.beam([e * 1.1, 1.75, 0.03], [e * 1.1, 2.2, 0.75], 0.05, 0.05, P.cedarBeam, Q);
        });
      } else {
        // iron leaves folded back flat against the wall, and the roll of an iron shutter at every other shop
        flats(b, [[-SW / 2 - 0.42, 0, 0.78, 2.35], [SW / 2 + 0.42, 0, 0.78, 2.35]], cleared && i % 2 ? P.doorGreenLevant : P.shutterBlueLevant, [CX + s * A, 0.08, z], f, 0.06);
        flats(b, [-1, 1].flatMap((e) => [0.5, 1.2, 1.9].map((y): [number, number, number, number] => [e * (SW / 2 + 0.42), y, 0.7, 0.05])), P.iron, [CX + s * A, 0.08, z], f, 0.075);
      }
    });
    // light in the street: oil in glass at first, then kerosene, then a bare bulb
    for (let i = 0; i < bays; i += iron ? 1 : 2) {
      const z = zb(i + 0.98) , y = 3.5;
      b.beam([CX, y + 0.4, z], [CX, 5.0, z], 0.03, 0.03, P.iron, Q);
      if (iron) b.cone(0.26, 0.16, P.iron, { at: [CX, y + 0.28, z], segs: 6, ...Q });
      b.box(0.16, 0.26, 0.16, P.windowLit, { at: [CX, y, z], ...Q });
      b.light([CX, 0, z], iron ? 3.2 : 2.6, iron ? 0xffc070 : 0xff9a48);
    }
    donkey(b, [CX + 0.7, 0.05, zb(3.2)], 0.2, { panniers: true });
    ([[-0.8, 0.7, P.linenSail], [0.6, 1.5, 0x5e7382], [-0.5, 2.6, 0x3a3430], [0.9, 2.2, P.linenSail], [-0.9, 3.5, 0x8a5a42]] as const).forEach(([x, i, c]) => person(b, [CX + x, 0.05, zb(i)], c, { head: c === 0x3a3430 ? c : P.white }));

    // ---- beside it, the open ground. A cistern with a trough and a tree stay throughout
    cisternHead(b, [13.2, 0.02, 12.2], 0.4);
    carob(b, 5, [13.6, 0, -13.6], { seed: 4 });
    // a low wall along the far side and the back
    boxes(b, [[15.9, 16.4, 0, 1.3, -18.4, 9.5], [0.5, 16.4, 0, 1.3, -18.6, -18.2]], P.fieldStone);
    b.collider(0.5, 28, { at: [16.15, 0, -4.4] }); b.collider(16, 0.4, { at: [8.4, 0, -18.4] });

    if (!quake) {
      // the weekly fair: camels, a fold of hurdles with sheep and goats, a tent, fodder, buyers
      camel(b, [3.8, 0.02, 7.4], 0.5, { kneeling: true });
      camel(b, [6.4, 0.02, 8.8], 0.2, { kneeling: true, load: true });
      camel(b, [8.8, 0.02, 6.0], -0.6);
      camel(b, [11.6, 0.02, 7.8], -0.3);
      const fold: [number, number, number, number] = [4.6, 12.0, -7.6, -1.4];
      boxes(b, [0.45, 0.95].flatMap((y): Box6[] => [[fold[0], fold[1], y, y + 0.08, fold[2] - 0.03, fold[2] + 0.03], [fold[0], fold[1] - 1.6, y, y + 0.08, fold[3] - 0.03, fold[3] + 0.03], [fold[0] - 0.03, fold[0] + 0.03, y, y + 0.08, fold[2], fold[3]], [fold[1] - 0.03, fold[1] + 0.03, y, y + 0.08, fold[2], fold[3]]]), P.stockadeTimber);
      boxes(b, [0, 1, 2, 3].flatMap((i): Box6[] => { const x = fold[0] + (i * (fold[1] - fold[0])) / 3; return [[x - 0.06, x + 0.06, 0, 1.15, fold[2] - 0.06, fold[2] + 0.06], [x - 0.06, x + 0.06, 0, 1.15, fold[3] - 0.06, fold[3] + 0.06]]; }), P.cedarBeam);
      // the hurdles, with the gap left at the front corner
      b.collider(fold[1] - fold[0], 0.12, { at: [(fold[0] + fold[1]) / 2, 0, fold[2]] }); b.collider(fold[1] - fold[0] - 1.6, 0.12, { at: [(fold[0] + fold[1] - 1.6) / 2, 0, fold[3]] });
      for (const x of [fold[0], fold[1]]) b.collider(0.12, fold[3] - fold[2], { at: [x, 0, (fold[2] + fold[3]) / 2] });
      [[5.6, -6.4, 0.4], [6.7, -5.2, 1.9], [5.8, -3.6, 3.0], [7.9, -6.5, 5.1], [8.4, -4.2, 0.9], [9.8, -5.6, 2.4], [10.9, -3.4, 4.0]].forEach(([x, z, r], i) => (i % 3 === 1 ? goat(b, [x, 0.02, z], r) : sheep(b, [x, 0.02, z], r, { grazing: i % 2 === 0 })));
      goat(b, [13.4, 0.02, 0.6], 2.0); goat(b, [14.3, 0.02, 1.4], 2.6, { grazing: true });
      donkey(b, [2.2, 0.02, 1.2], 1.2, { panniers: true });
      tent(b, [6.6, 0.02, -13.6], 0, { w: 7.5, d: 3.4 });
      // its back and ends; the front is open
      b.collider(7.5, 0.2, { at: [6.6, 0, -15.25] }); for (const s of [-1, 1]) b.collider(0.2, 1.9, { at: [6.6 + s * 3.7, 0, -14.4] });
      heap(b, [10.8, 0.02, 1.6], 0.95, P.barleyField, 0.7); sack(b, [9.4, 0.02, 2.2], tint(P.linenSail, -0.1)); sack(b, [9.9, 0.02, 2.9], tint(P.linenSail, -0.06), 1);
      [[4.9, 5.6, P.linenSail], [7.5, 6.9, 0x8a5a42], [10.2, 6.4, 0x5e7382], [3.4, -3.4, P.linenSail], [11.2, -0.4, 0x3a3430], [12.6, 1.8, 0x8a5a42], [5.2, -11.2, P.linenSail]].forEach(([x, z, c], i) => person(b, [x, 0.02, z], c, { head: [P.white, 0xb23b32, P.white][i % 3] }));
      return;
    }
    // after about 1927: stalls on trestles, first under cloth and then under tin
    const stall = (x: number, z: number, i: number, tin: boolean) => {
      b.collider(2.8, 1.1, { at: [x, 0, z] });
      b.loose(() => {
        boxes(b, [[x - 1.4, x + 1.4, 0.72, 0.8, z - 0.55, z + 0.55]], P.stockadeTimber);
        boxes(b, [-1, 1].flatMap((e): Box6[] => [[x + e * 1.25 - 0.05, x + e * 1.25 + 0.05, 0, 0.72, z - 0.45, z + 0.45]]), P.cedarBeam);
        goods(b, (['fruit', 'fruit', 'jars', 'fruit', 'cotton', 'figs'] as Trade[])[i % 6], [x, 0, z], '+z', 0.8, i);
        if (tin) {
          boxes(b, [[x - 1.7, x - 1.62, 0, 2.7, z - 1.0, z - 0.92], [x + 1.62, x + 1.7, 0, 2.7, z - 1.0, z - 0.92], [x - 1.7, x - 1.62, 0, 2.3, z + 1.25, z + 1.33], [x + 1.62, x + 1.7, 0, 2.3, z + 1.25, z + 1.33]], P.iron);
          b.box(3.7, 0.06, 2.9, [P.tinSheet, P.giSheetRust, tint(P.tinSheet, 0.05)][i % 3], { at: [x, 2.5, z + 0.12], rot: [0.17, 0, 0], ...Q });
        } else awning(b, x - 1.5, x + 1.5, z - 0.9, 2.6, z + 1.2, 2.1, [P.linenSail, 0xa86a4a, 0x7f9a86][i % 3], { posts: 0, stripe: i % 2 ? P.linenSail : undefined });
        if (i % 2 === 0) person(b, [x + 0.3, 0.02, z - 0.9], cleared ? 0x4f6a86 : 0x5e5a50, { head: cleared ? 0x3b2c22 : P.white });
      });
    };
    for (let i = 0; i < 6; i++) stall(3.2 + (i % 2) * 5.4, 7.4 - Math.floor(i / 2) * 5.2, i, cleared);
    b.loose(() => { boxes(b, [0, 1, 2, 3, 4].map((i): Box6 => [11.8 + (i % 3) * 0.7, 12.4 + (i % 3) * 0.7, i > 2 ? 0.36 : 0.02, i > 2 ? 0.68 : 0.36, -5.4, -4.6]), P.stockadeTimber); });
    if (!cleared) { donkey(b, [12.4, 0.02, 5.4], 2.2, { panniers: true }); return; }

    // ---- after 1958: the cut end patched in concrete block, tin stalls on the ground of the lost bays
    const cz = zb(4);
    pierced(b, -X, X, HR + 0.45, 0.35, P.concreteRaw, [{ x: 0, w: A * 2 - 0.1, h: 3.4, head: 'flat' }], [CX, 0, cz - 0.35], '-z', {});
    b.sym((s) => b.collider(X - A + 0.05, 0.35, { at: [CX + s * (X + A - 0.05) / 2, 0, cz - 0.175] }));
    for (let i = 0; i < 4; i++) stall(CX - 2.7 + (i % 2) * 5.4, zb(5) - 0.6 - Math.floor(i / 2) * 4.6, i + 3, true);
    floors(b, [[CX - X, CX + X, zb(7) - 0.8, cz - 0.35]], 0.045, P.cementPatch);
    bales(b, [[CX - 4.4, 0.05, cz - 1.4, 1.1, 0.9, 0.8]], P.barleyField);
    basket(b, [CX + 1, 0.05, cz - 1.2], 0.3, 0xe08a2c); pot(b, [13.6, 0.02, 9.6], 0.3, P.terracotta);
    // electric wires and a meter by the gate
    b.beam([CX - X, 5.6, gz + 0.1], [CX + X, 5.45, gz + 0.1], 0.04, 0.04, P.black, Q);
    opening(b, 0.4, 0.5, 'flat', P.cladGrey, [CX + 4.3, 1.5, gz], '+z', 0.12);
  },
};
