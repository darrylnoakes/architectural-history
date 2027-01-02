import { P, mix, spread, stoneLantern, tint, utilityPole, type BuildingDef } from '@ah/kit';
import { BANK, BAYS, Bars, DOOR_X, STRONG, blackBank, crest } from './shared';

export const glassShop: BuildingDef = {
  id: 'glass-shop',
  name: 'Glass shop in the old bank',
  style: 'Meiji bank restored and put to new use',
  date: '1989',
  summary:
    'In 1987 the church decided to move out of town, and the old bank seemed certain to be pulled down. Townspeople campaigned for it, and in 1988 the city and a group of local businesses set up a company, named Kurokabe (黒壁, black wall) after the building, with 130 million yen, 40 million of it from the city. ' +
    'They took off the white mortar and the church porch, made the walls black again, and opened it in 1989 as a shop for glass, a trade with no history in the town. ' +
    'Workshops, cafes and galleries followed in the empty shops round it. The old centre, almost deserted, was drawing about two million visitors a year by the early 2000s, and other towns with failing centres came to see how it was done.',
  materials: ['black lime plaster, renewed', 'granite base', 'grey clay tiles', 'blown glass', 'stone paving'],
  lookFor: [
    { label: 'Black plaster restored', note: 'The white mortar of the church years was removed, and the building took back the look that had given it its old name.', at: [(BAYS[1] + BAYS[2]) / 2, 5.7, BANK.ZF + 0.1] },
    { label: 'Blown-glass lamps', note: 'Coloured glass hangs in the windows of what was a banking hall; the shop sells work from here and abroad.', at: [BAYS[1], 2.4, BANK.ZF + 0.3] },
    { label: 'Glass furnace', note: 'A small workshop where visitors can watch glass being gathered from the furnace and blown.', at: [-5.6, 1.7, -4.7] },
    { label: 'Paved court', note: 'The bank’s closed yard has become a public way, with tables under a tree: the scheme worked because people could walk about and linger.', at: [2.2, 0.8, -3.5] },
    { label: 'Storehouse cafe', note: 'The old strongroom keeps its thick doors, now open under a curtain.', at: [STRONG.x, 2.2, STRONG.z + 3.6] },
  ],
  modelledOn:
    'The Kurokabe Glass House, Nagahama (bank of 1900, reopened 1989), from photographs; there the glass workshop opened in the former church hall behind the bank, and a restaurant in the bank’s own storehouse; the form of the yard and of the buildings round it is generic',
  revisions: [
    {
      year: 2021,
      note: 'Reopened in March 2021 after a winter’s work: the roof has been relaid, the outside walls recoated to match their old colour, and the frame strengthened against earthquakes.',
    },
  ],
  build(b) {
    const { ZF, ZB, XR } = BANK;
    const renewed = b.since(2021);
    const paving = mix(P.granite, P.paving, 0.5);
    b.box(19.6, 0.03, 29.4, paving, { jitter: false });
    blackBank(b, { oldTiles: !renewed, shop: true });

    // ---- the court: stone setts in bands, open to the street where the gate was
    const S = new Bars(b, tint(paving, -0.09));
    for (const z of spread(13, -13, 12.6)) S.box(z > ZB ? 9.2 - XR : 18.4, 0.02, 0.16, z > ZB ? (XR + 9.2) / 2 : 0, 0.03, z);
    S.box(0.16, 0.02, 25, (XR + 9.2) / 2, 0.03, 0);
    S.flush();

    // ---- the glass workshop: a black-boarded shed open to the court, its furnace alight
    const wx = -5.5;
    const wz = -8.6;
    const ww = 7.0;
    const wd = 7.0;
    const brd = P.yakisugi;
    b.box(ww, 3.3, 0.16, brd, { at: [wx, 0, wz - wd / 2] });
    b.sym((s) => b.box(0.16, 3.3, wd, brd, { at: [wx + (s * ww) / 2, 0, wz] }));
    b.box(ww, 0.5, 0.2, P.sugiBoard, { at: [wx, 2.8, wz + wd / 2] });
    for (const u of [-3.4, 0.2, 3.4]) b.box(0.18, 2.9, 0.18, P.sugiBoard, { at: [wx + u, 0, wz + wd / 2] });
    b.box(ww - 0.2, 0.06, wd - 0.2, P.concrete, { at: [wx, 0, wz] });
    b.curvedRoof(ww, wd, 1.9, P.ibushiTileOld, { at: [wx, 3.3, wz], form: 'xuanshan', ridge: 'x', sag: 0.05, overhang: 0.7, verge: 0.35, thick: 0.13, segs: 2, hips: false, ridgeEnds: 'oni', ridgeH: 0.3, ridgeW: 0.24, ridgeColor: tint(P.ibushiTileOld, -0.06), soffit: P.sugiBoard, wall: brd });
    // furnace, flue, bench, a blower with his pipe
    b.cyl(1.0, 1.35, P.brickBuff, { at: [wx - 1.6, 0.05, wz + 1.4], segs: 10 });
    b.dome(1.0, P.brickBuff, { at: [wx - 1.6, 1.4, wz + 1.4], segs: 10, squash: 0.7 });
    b.panel(0.55, 0.5, P.windowLit, { at: [wx - 1.6, 0.95, wz + 2.36], shape: 'round', depth: 0.1 });
    b.light([wx - 1.6, 0.05, wz + 3.2], 2.6, 0xff9a50);
    b.cyl(0.24, 5.2, P.steel, { at: [wx - 1.6, 1.9, wz + 1.0], segs: 8 });
    b.cone(0.42, 0.3, P.steel, { at: [wx - 1.6, 7.1, wz + 1.0], segs: 8 });
    b.box(1.7, 0.75, 0.6, P.steel, { at: [wx + 1.7, 0.05, wz + 1.0] });
    b.loose(() => { for (const [i, u] of [-0.6, -0.1, 0.45].entries()) b.sphere(0.14, [P.neonBlue, P.copperGreen, P.cladYellow][i], { at: [wx + 1.7 + u, 0.95, wz + 1.0], segs: 6, jitter: false }); });
    b.figure({ at: [wx + 0.2, 0.05, wz + 2.4], color: P.norenIndigo });
    b.loose(() => {
      b.beam([wx + 0.2, 1.35, wz + 2.5], [wx - 1.0, 1.15, wz + 2.8], 0.04, 0.04, P.steel);
      b.sphere(0.15, P.windowLit, { at: [wx - 1.05, 1.15, wz + 2.8], segs: 6, jitter: false });
    });
    b.lattice(1.6, 0.9, P.sugiBoard, { at: [wx, 1.5, wz - wd / 2 - 0.08], facing: '-z', preset: 'koshi' });

    // ---- the cafe in the strongroom
    b.loose(() => b.noren(1.5, 0.75, P.norenIndigo, { at: [STRONG.x, 1.6, STRONG.z + STRONG.d / 2 + 1.08], facing: '+z' }));
    b.loose(() => { b.box(0.9, 1.0, 0.06, P.black, { at: [STRONG.x + 2.3, 0.05, STRONG.z + STRONG.d / 2 + 1.3], rot: [-0.2, 0.3, 0] }); });

    // ---- tables, a parasol or two, a tree, a scrap of tea garden with a lantern
    b.loose(() => {
      for (const [x, z] of [[1.6, -3.0], [3.9, -4.6], [0.9, -6.2]]) {
        b.cyl(0.42, 0.05, P.hinoki, { at: [x, 0.7, z], segs: 8 });
        b.cyl(0.05, 0.7, P.iron, { at: [x, 0, z], segs: 5 });
        for (const a of [0.4, 2.5, 4.6]) b.box(0.36, 0.45, 0.36, P.sugiBoard, { at: [x + Math.cos(a) * 0.8, 0, z + Math.sin(a) * 0.8], rotY: a });
      }
      for (const [x, z] of [[1.6, -3.0], [3.9, -4.6]]) {
        b.cyl(0.03, 2.4, P.sugiBoard, { at: [x, 0, z], segs: 5 });
        b.cone(1.25, 0.45, P.doorRed, { at: [x, 2.1, z], segs: 10 });
      }
    });
    b.box(2.6, 0.22, 2.4, P.ishigaki, { at: [7.7, 0, -2.4] });
    b.box(2.4, 0.06, 2.2, P.moss, { at: [7.7, 0.2, -2.4], jitter: false });
    b.tree(5.2, { at: [8.1, 0.2, -2.0], color: P.leaf });
    stoneLantern(b, 'yukimi', [7.1, 0.24, -2.9], { lit: true });

    // ---- the kerb: a low rail, a board of offers, people
    const R = new Bars(b, P.castIron);
    for (const [x0, x1] of [[-9.1, DOOR_X - 1.8], [DOOR_X + 1.8, XR + 0.2]]) {
      R.box(x1 - x0, 0.05, 0.05, (x0 + x1) / 2, 0.85, 14.3).box(x1 - x0, 0.04, 0.04, (x0 + x1) / 2, 0.2, 14.3);
      for (const x of spread(Math.max(2, Math.round((x1 - x0) / 0.8)), x0, x1)) R.box(0.05, 0.9, 0.05, x, 0, 14.3);
    }
    R.flush();
    b.loose(() => {
      b.group({ at: [XR + 1.0, 0, ZF - 0.2], rotY: 0.3 }, () => {
        b.box(0.8, 1.15, 0.06, P.black, { at: [0, 0.02, 0.12], rot: [-0.16, 0, 0] });
        crest(b, 0.2, [0, 0.75, 0.08], '+z', P.neonBlue, P.black);
      });
    });
    const folk: [number, number, number][] = [[-6.4, 13.9, P.doorRed], [-5.9, 13.8, P.sidingBeige], [5.3, 9.6, P.cladBlue], [5.9, 9.9, P.white], [6.8, 3.0, P.cladYellow], [2.6, -2.4, P.doorGreen], [-3.0, -4.3, P.pinkWash], [-3.6, -4.2, P.totanBlue], [DOOR_X + 0.4, 14.0, P.cladGrey]];
    for (const [x, z, c] of folk) b.figure({ at: [x, 0, z], color: c, rotY: x });
    // old-style lamps along the court
    for (const [x, z] of [[8.9, 12.2], [4.4, 0.2]] as const) {
      b.cyl(0.05, 2.9, P.castIron, { at: [x, 0, z], segs: 6 });
      b.box(0.3, 0.4, 0.3, P.windowLit, { at: [x, 2.9, z], jitter: false });
      b.pyramid(0.42, 0.42, 0.2, P.castIron, { at: [x, 3.3, z] });
      b.light([x, 0, z], 3.5);
    }
    utilityPole(b, 'concrete', [6.4, 0, 14.1], Math.PI / 2, { h: 8.5, wires: 3 });

    b.collider(BANK.W, BANK.D, { at: [BANK.x, 0, BANK.z] });
    b.collider(STRONG.w, STRONG.d, { at: [STRONG.x, 0, STRONG.z] });
    b.collider(ww, wd - 1.5, { at: [wx, 0, wz - 0.7] });
    b.collider(0.4, 14.4, { at: [-9.45, 0, -6.95] });
    b.collider(0.4, 28.6, { at: [9.45, 0, 0.1] });
    b.collider(18.6, 0.4, { at: [0, 0, -14.3] });
  },
};
