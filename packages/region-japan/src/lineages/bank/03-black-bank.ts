import { P, lamp, mix, spread, tint, utilityPole, type BuildingDef } from '@ah/kit';
import { BANK, BAYS, Bars, DOOR_X, STRONG, blackBank, rickshaw, signboard } from './shared';

export const blackBankDef: BuildingDef = {
  id: 'black-bank',
  name: 'The black-walled bank',
  style: 'Meiji, storehouse construction with Western details',
  date: '1900',
  summary:
    'The branch of an Osaka bank in a silk and railway town, one of the storehouse banks that went up in many parts of Japan. ' +
    'Its thick walls and tiled roofs are those of a merchant’s storehouse, but the moulded cornice and the tall sash windows are Western, and the plaster is black, so that everyone called it the Black Wall Bank. ' +
    'Black plaster cost more than white, since soot had to be mixed in and the surface rubbed smooth. ' +
    'In 1906 it passed to another bank, and half a century on it was a church, and its walls were in time made white.',
  materials: ['timber frame in thick earth walls', 'black lime plaster', 'granite base', 'grey clay tiles', 'sash windows'],
  lookFor: [
    { label: 'Black plaster (kuro-shikkui)', note: 'Lime plaster coloured with soot or ink and rubbed until it shines, one of the most expensive finishes a plasterer could give.', at: [(BAYS[0] + BAYS[1]) / 2, 5.6, BANK.ZF + 0.1] },
    { label: 'Pent roof', note: 'A narrow tiled roof runs round the building between the floors, as on a storehouse or a town house, and throws the rain clear of the plaster.', at: [BANK.XL - 0.7, 4.2, 9.5] },
    { label: 'Moulded cornice', note: 'Under the eaves the plaster steps out in bands, a classical cornice made by a Japanese plasterer.', at: [BANK.x + 0.4, 8.3, BANK.ZF + 0.8] },
    { label: 'Sash windows', note: 'Tall upright windows that slide up and down, in pale frames: a sign of Western business in a street of sliding lattices.', at: [BAYS[1], 2.3, BANK.ZF + 0.15] },
  ],
  modelledOn:
    'The Nagahama branch of the 130th Bank, now the Kurokabe Glass House (1900, registered cultural property): its hipped and pent roofs, base, cornice, windows and off-centre door follow photographs of the building as it stands; the depth is estimated, and the storehouse and yard are generic',
  revisions: [
    {
      year: 1954,
      note: 'The old bank has become the town’s Catholic church. The walls were still black when it opened; in the church years they were covered with white mortar, and a gabled porch with a cross was built before the door.',
    },
  ],
  build(b) {
    const { ZF, XR } = BANK;
    const church = b.since(1954);
    b.box(19.6, 0.03, 29.4, mix(P.gravel, P.earth, 0.35), { jitter: false });
    blackBank(b, { church });

    // ---- the side gate to the yard, and the caretaker's quarters across it
    const gx = (XR + 9.3) / 2;
    b.box(9.3 - XR, 0.05, 25, P.paving, { at: [gx, 0, 1.2], jitter: false });
    const G = new Bars(b, P.yakisugi);
    b.sym((s) => b.box(0.26, 2.7, 0.26, P.sugiBoard, { at: [gx + s * 1.5, 0, ZF - 0.5] }));
    G.box(2.75, 2.15, 0.08, gx, 0.15, ZF - 0.5);
    G.box(1.1, 2.3, 0.1, XR + 0.65, 0, ZF - 0.5).box(1.1, 2.3, 0.1, 8.75, 0, ZF - 0.5);
    G.flush();
    b.gable(4.0, 1.0, 0.45, P.ibushiTile, { at: [gx, 2.7, ZF - 0.5], overhang: 0.2, thick: 0.1 });
    const hx = -5.4;
    const hz = -8.6;
    b.box(6.6, 2.9, 7.4, P.tsuchikabe, { at: [hx, 0, hz] });
    b.box(6.7, 1.3, 7.5, P.yakisugi, { at: [hx, 0.1, hz] });
    b.curvedRoof(6.6, 7.4, 1.9, P.ibushiTileOld, { at: [hx, 2.9, hz], form: 'xuanshan', ridge: 'x', mukuri: 0.07, overhang: 0.7, verge: 0.35, thick: 0.13, segs: 2, hips: false, ridgeEnds: 'oni', ridgeH: 0.3, ridgeW: 0.24, ridgeColor: tint(P.ibushiTileOld, -0.06), soffit: P.sugiBoard, wall: P.tsuchikabe });
    b.lattice(3.95, 1.85, P.sugiBoard, { at: [hx, 0.45, hz + 3.76], facing: '+z', preset: 'shoji', lower: 0.2, cells: [12, 5] });
    b.box(4.4, 0.1, 0.8, P.hinokiAged, { at: [hx, 0.36, hz + 4.15] });
    b.lattice(1.5, 0.9, P.sugiBoard, { at: [hx, 1.55, hz - 3.72], facing: '-z', preset: 'koshi' });
    b.lattice(1.5, 0.9, P.sugiBoard, { at: [hx + 3.32, 1.55, hz], facing: '+x', preset: 'koshi' });
    b.cyl(0.6, 0.7, P.ishigaki, { at: [0, 0, -9.0], segs: 8 });
    b.cyl(0.46, 0.02, P.black, { at: [0, 0.71, -9.0], segs: 8 });
    b.tree(5, { at: [1.0, 0, -2.4] });
    // fuel for the stoves, stacked by the back wall
    b.loose(() => { for (let i = 0; i < 4; i++) b.box(0.8, 0.5, 0.6, P.sugiBoard, { at: [-8.4 + (i % 2) * 0.85, 0.02 + Math.floor(i / 2) * 0.5, -1.2] }); });

    // ---- the street: a timber pole, a lamp at the corner
    utilityPole(b, 'timber', [6.4, 0, 14.1], Math.PI / 2, { h: 8, wires: 3 });
    if (!church) {
      lamp(b, 'gas', [-9.3, 0, 14.3], 0);
      signboard(b, 0.5, 2.0, P.hinokiAged, P.black, [DOOR_X - 1.75, 1.3, ZF]);
      rickshaw(b, [4.9, 0, 14.0], -Math.PI / 2);
      b.figure({ at: [DOOR_X - 0.5, 0, 14.4], color: P.black, jitter: false });
    } else {
      // a bed of flowers along the front, and a notice case
      b.box(6.2, 0.25, 0.6, P.ishigaki, { at: [BAYS[1], 0, ZF + 0.6], jitter: false });
      for (const [i, x] of spread(8, BAYS[1] - 2.8, BAYS[1] + 2.8).entries()) b.blob(0.3, i % 3 ? P.leafDark : P.pinkWash, { at: [x, 0.4, ZF + 0.6], detail: 0, jitter: false });
      b.sym((s) => b.box(0.08, 1.7, 0.08, P.sugiBoard, { at: [DOOR_X + 2.5 + s * 0.5, 0, ZF + 1.2], jitter: false }));
      b.box(1.2, 0.85, 0.1, P.sugiBoard, { at: [DOOR_X + 2.5, 0.85, ZF + 1.2], jitter: false });
      b.panel(1.0, 0.65, P.shikkui, { at: [DOOR_X + 2.5, 0.95, ZF + 1.25], depth: 0.02 });
    }

    b.collider(BANK.W, BANK.D, { at: [BANK.x, 0, BANK.z] });
    b.collider(STRONG.w, STRONG.d, { at: [STRONG.x, 0, STRONG.z] });
    b.collider(6.7, 7.5, { at: [hx, 0, hz] });
    b.collider(0.4, 14.4, { at: [-9.45, 0, -6.95] });
    b.collider(0.4, 28.6, { at: [9.45, 0, 0.1] });
    b.collider(18.6, 0.4, { at: [0, 0, -14.3] });
    b.collider(9.3 - XR, 0.4, { at: [gx, 0, ZF - 0.5] });
  },
};
