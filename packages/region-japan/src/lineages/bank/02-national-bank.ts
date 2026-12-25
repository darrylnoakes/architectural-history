import { P, lamp, mix, spread, tint, type BuildingDef, type Facing, type Vec3 } from '@ah/kit';
import { Bars, Sashes, crest, kura, rickshaw, scored, signboard } from './shared';

const W = 11.2;
const D = 8.8;
const XC = -2.6;
const ZF = 9.6;
const ZC = ZF - D / 2;
const ZB = ZF - D;
const PL = 0.6; // plinth
const EAVE = 7.0;

export const nationalBank: BuildingDef = {
  id: 'national-bank',
  name: 'Numbered national bank',
  style: 'Early Meiji, storehouse construction with Western trim (giyofu)',
  date: '1879',
  summary:
    'The banking law of 1872, taken from the American one, let private companies issue notes, and after it was loosened in 1876 there was a rush: by 1879 there were one hundred and fifty-three “national” banks, each known by its number. They were private banks: many lived on the bonds that former samurai had been given for their stipends. ' +
    'Local builders had no pattern for a bank, so they used the strongest thing they knew, the fireproof storehouse, and gave it a Western face: plaster ruled like blocks of stone, sash windows with iron shutters, an arched porch. ' +
    'Behind the counter the cash went into a storehouse of the old kind.',
  materials: ['timber frame in thick earth and lime plaster', 'granite', 'grey clay tiles', 'iron shutters', 'imported window glass'],
  lookFor: [
    { label: 'Plaster scored like stone', note: 'Lines ruled in the wet lime make a timber and earth wall pass for ashlar masonry.', at: [XC - 4.9, 4.1, ZF + 0.1] },
    { label: 'Arched porch', note: 'A round arch on slim posts, copied from pictures of Western buildings; the carpenter has roofed it with ordinary tiles.', at: [XC, 3.3, ZF + 1.75] },
    { label: 'Iron shutters', note: 'They do the work of a storehouse’s thick plaster leaves: closed at night, they kept out thieves and flying sparks.', at: [XC - 3.35, 2.3, ZF + 0.2] },
    { label: 'Strongroom', note: 'Coin, notes and bonds were kept in a plastered storehouse at the back, joined to the counting room by a covered way.', at: [5.6, 4.6, -6.7] },
  ],
  modelledOn:
    'A type, not a portrait: the 133rd National Bank opened at Hikone on 1 April 1879, but the look of its first building was not found; the manner is that of early Meiji storehouse banks and carpenters’ Western-style buildings in general',
  influences: ['giyofu'],
  build(b) {
    const white = P.shikkui;
    const line = tint(P.shikkuiAged, -0.08);
    const tile = P.ibushiTile;
    const iron = P.castIron;
    const stone = P.ishigaki;

    b.box(19.6, 0.03, 29.4, mix(P.gravel, P.earth, 0.3), { jitter: false });

    // ---- the plinth and the walls, ruled as masonry, with quoins at the corners
    b.box(W + 0.24, PL, D + 0.24, stone, { at: [XC, 0, ZC] });
    b.box(W, EAVE - PL, D, white, { at: [XC, PL, ZC] });
    scored(b, W, D, XC, ZC, PL, EAVE - 0.4, 0.55, line, ['+z', '-x', '+x']);
    const Q = new Bars(b, P.mortarGrey);
    for (let k = 0; k < 11; k++) {
      const long = k % 2 === 0;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        const w = long ? 0.85 : 0.5;
        const d = long ? 0.5 : 0.85;
        Q.box(w, 0.5, d, XC + sx * (W / 2 + 0.05 - w / 2), PL + 0.02 + k * 0.55, ZC + sz * (D / 2 + 0.05 - d / 2), (sx < 0 ? 'r' : 'l') + (sz < 0 ? 'f' : 'b') + 'td');
      }
    }
    Q.flush();
    b.box(W + 0.2, 0.2, D + 0.2, P.mortarGrey, { at: [XC, 3.95, ZC], jitter: false }); // string course
    b.box(W + 0.3, 0.3, D + 0.3, white, { at: [XC, EAVE - 0.5, ZC] });
    b.box(W + 0.7, 0.22, D + 0.7, white, { at: [XC, EAVE - 0.2, ZC] });
    b.curvedRoof(W, D, 2.7, tile, { at: [XC, EAVE, ZC], form: 'hip', overhang: 0.85, drop: 0.25, sag: 0.12, upturn: 0.05, sweep: 1, thick: 0.14, segs: 3, ridgeEnds: 'oni', ridgeH: 0.45, ridgeW: 0.3, ridgeColor: P.ibushiTileOld, soffit: white });

    // ---- sash windows with a pair of iron shutters folded back
    const sashes = new Sashes(b, P.giyofuBlue, 0.09, stone);
    const S = new Bars(b, iron);
    const win = (x: number, y: number, z: number, facing: Facing, h: number, round = false) => {
      const at: Vec3 = [x, y, z];
      if (round) b.window(1.15, h, { at, facing, shape: 'round', frame: P.giyofuBlue, bars: [2, 4] });
      else sashes.add(at, facing, 1.15, h, [2, 4]);
      for (const s of [-1, 1]) {
        S.on(at, facing, s * 0.89, 0.03, 0.56, h - 0.05, 0.1, true);
        for (const k of [0.15, 0.5, 0.82]) S.on(at, facing, s * 0.89, h * k, 0.56, 0.07, 0.13);
      }
    };
    for (const s of [-1, 1]) {
      win(XC + s * 3.35, 1.35, ZF, '+z', 2.0);
      win(XC + s * 3.35, 4.45, ZF, '+z', 1.8);
      for (const z of [ZC - 2.4, ZC + 2.4]) {
        win(XC + (s * W) / 2, 1.35, z, s > 0 ? '+x' : '-x', 2.0);
        win(XC + (s * W) / 2, 4.45, z, s > 0 ? '+x' : '-x', 1.8);
      }
      win(XC + s * 3.35, 4.45, ZB, '-z', 1.8);
    }
    win(XC, 4.45, ZF, '+z', 1.85, true);
    win(XC - 3.35, 1.35, ZB, '-z', 2.0);
    sashes.flush();
    S.flush();

    // ---- the double door, and the porch: a round arch on slim posts under a little tiled roof
    b.panel(2.3, 3.0, P.mortarGrey, { at: [XC, PL - 0.1, ZF], depth: 0.08 });
    b.panel(1.8, 2.25, P.keyaki, { at: [XC, PL - 0.1, ZF], depth: 0.12 });
    b.panel(0.05, 2.25, P.oakDark, { at: [XC, PL - 0.1, ZF], depth: 0.15 });
    for (const s of [-1, 1]) for (const y of [0.75, 1.65]) b.panel(0.6, 0.65, tint(P.keyaki, -0.06), { at: [XC + s * 0.45, y, ZF], depth: 0.14 });
    b.panel(1.8, 0.45, P.windowDark, { at: [XC, 2.85, ZF], depth: 0.12 });
    const pz = ZF + 1.55;
    b.box(3.6, 0.3, 2.0, stone, { at: [XC, 0, ZF + 1.0] });
    b.box(3.0, 0.2, 0.4, stone, { at: [XC, 0, ZF + 2.15] });
    b.sym((s) => {
      b.column(0.13, 2.35, P.giyofuWhite, { at: [XC + s * 1.45, 0.3, pz], order: 'tuscan', segs: 8 });
      b.box(0.24, 2.35, 0.14, P.giyofuWhite, { at: [XC + s * 1.45, 0.3, ZF + 0.07] });
    });
    // the arch: a panel of painted boards cut to a half-circle
    const arc: [number, number][] = [];
    for (let i = 0; i <= 10; i++) {
      const a = (Math.PI * i) / 10;
      arc.push([Math.cos(a) * 1.22, Math.sin(a) * 0.95]);
    }
    b.extrude([[-1.7, 0], [-1.7, 1.2], [1.7, 1.2], [1.7, 0], ...arc], 0.16, P.giyofuWhite, { at: [XC, 2.62, pz] });
    b.sym((s) => b.box(0.14, 1.2, 1.5, P.giyofuWhite, { at: [XC + s * 1.63, 2.62, ZF + 0.78] }));
    crest(b, 0.2, [XC, 3.72, pz + 0.17], '+z', P.gold, P.giyofuWhite);
    b.box(3.7, 0.12, 1.9, P.mortarGrey, { at: [XC, 3.78, ZF + 0.85], jitter: false });
    b.hip(3.5, 1.9, 0.5, tile, { at: [XC, 3.9, ZF + 0.8], overhang: 0.12 });

    // ---- the bank's board by the door, an oil lamp over the gate, a flag for a holiday
    signboard(b, 0.5, 2.1, P.hinokiAged, P.black, [XC + 1.95, 1.0, ZF]);
    const gz = 13.6;
    b.sym((s) => {
      b.box(0.55, 2.0, 0.55, stone, { at: [XC + s * 1.6, 0, gz] });
      b.box(0.7, 0.14, 0.7, tint(stone, 0.05), { at: [XC + s * 1.6, 2.0, gz] });
      b.box(0.34, 0.42, 0.34, P.windowLit, { at: [XC + s * 1.6, 2.14, gz], jitter: false });
      b.pyramid(0.5, 0.5, 0.24, iron, { at: [XC + s * 1.6, 2.56, gz] });
    });
    b.light([XC, 0, gz], 3.0);
    // white picket fence on a stone kerb, a Western novelty
    const fence = (x0: number, x1: number) => {
      const c = (x0 + x1) / 2;
      b.box(x1 - x0, 0.3, 0.3, stone, { at: [c, 0, gz] });
      const F = new Bars(b, P.giyofuWhite);
      for (const x of spread(Math.round((x1 - x0) / 0.32), x0 + 0.12, x1 - 0.12)) F.box(0.09, 0.85, 0.05, x, 0.3, gz, 'dlr');
      F.box(x1 - x0, 0.07, 0.07, c, 0.5, gz - 0.05).box(x1 - x0, 0.07, 0.07, c, 0.95, gz - 0.05);
      F.flush();
    };
    fence(-9.4, XC - 1.9);
    fence(XC + 1.9, 4.2);
    b.box(3.0, 0.05, 3.0, P.paving, { at: [XC, 0, 12.1], jitter: false });
    b.cyl(0.06, 6.6, P.giyofuWhite, { at: [-8.4, 0, 12.6], segs: 6, rTop: 0.04 });
    b.box(1.5, 1.0, 0.03, P.white, { at: [-7.6, 5.4, 12.6], jitter: false });
    b.panel(0.6, 0, P.postRed, { at: [-7.6, 5.6, 12.62], shape: 'circle', depth: 0.02 });
    b.panel(0.6, 0, P.postRed, { at: [-7.6, 5.6, 12.58], facing: '-z', shape: 'circle', depth: 0.02 });

    // ---- the carts' way in at the side, with a plain timber gate in the plastered wall
    b.plasterWall(5.4, 2.0, { at: [6.9, 0, gz], color: white, t: 0.3, gate: { w: 2.6, at: 0.2, h: 2.4, leaves: true } });

    // ---- the strongroom, joined to the back door by a covered way
    b.group({ at: [5.6, 0, -9.6] }, () => kura(b, 6.4, 4.8, 6.6, { namako: 1.3, tile }));
    b.panel(1.3, 2.3, P.keyaki, { at: [XC + 3.2, 0.3, ZB], facing: '-z', depth: 0.1 });
    const wx = 1.6;
    const cover = (x0: number, x1: number, z0: number, z1: number, ridge: 'x' | 'z') => {
      const P2 = new Bars(b, P.sugiBoard);
      for (const x of [x0 + 0.12, x1 - 0.12]) for (const z of [z0 + 0.12, z1 - 0.12]) P2.box(0.12, 2.4, 0.12, x, 0, z);
      P2.flush();
      b.box(x1 - x0, 0.12, z1 - z0, stone, { at: [(x0 + x1) / 2, 0, (z0 + z1) / 2] });
      b.gable(x1 - x0, z1 - z0, 0.5, tile, { at: [(x0 + x1) / 2, 2.4, (z0 + z1) / 2], ridge, overhang: 0.2, thick: 0.1, wall: P.sugiBoard });
    };
    cover(wx - 1.7, wx - 0.1, -5.6, ZB, 'z');
    cover(wx - 1.7, 6.6, -7.2, -5.5, 'x');

    // ---- the clerks' house at the back: low, tiled, matted, wholly Japanese
    const hx = -5.6;
    const hz = -8.6;
    b.box(6.6, 2.9, 7.6, P.jurakuWall, { at: [hx, 0.2, hz] });
    b.curvedRoof(6.6, 7.6, 2.0, tile, { at: [hx, 3.1, hz], form: 'xuanshan', ridge: 'x', mukuri: 0.07, overhang: 0.75, verge: 0.35, thick: 0.13, segs: 2, hips: false, ridgeEnds: 'oni', ridgeH: 0.3, ridgeW: 0.24, ridgeColor: P.ibushiTileOld, soffit: P.sugiBoard, wall: P.jurakuWall });
    b.lattice(3.95, 1.85, P.sugiBoard, { at: [hx, 0.5, hz + 3.8], facing: '+z', preset: 'shoji', lower: 0.16, cells: [12, 5] });
    b.box(4.4, 0.1, 0.85, P.hinokiAged, { at: [hx, 0.42, hz + 4.2] });
    b.box(1.2, 0.2, 0.4, stone, { at: [hx, 0, hz + 4.85] });
    b.box(6.7, 1.1, 7.7, P.yakisugi, { at: [hx, 0.15, hz], jitter: false });
    b.lattice(1.5, 0.9, P.sugiBoard, { at: [hx, 1.6, hz - 3.8], facing: '-z', preset: 'koshi' });
    b.lattice(1.5, 0.9, P.sugiBoard, { at: [hx + 3.3, 1.6, hz], facing: '+x', preset: 'koshi' });
    b.box(4.2, 0.4, 0.3, P.hinokiAged, { at: [hx, 0.2, hz + 3.75] });

    // ---- the yard walls, a well, a tree, a rickshaw waiting
    const plain = { color: P.shikkuiAged, t: 0.28 };
    b.plasterWall(27.6, 1.9, { at: [-9.5, 0, -0.35], facing: '+x', ...plain });
    b.plasterWall(27.6, 1.9, { at: [9.5, 0, -0.35], facing: '+x', ...plain });
    b.plasterWall(18.7, 1.9, { at: [0, 0, -14.3], ...plain });
    b.cyl(0.6, 0.7, stone, { at: [0.2, 0, -9.8], segs: 8 });
    b.cyl(0.46, 0.02, P.black, { at: [0.2, 0.71, -9.8], segs: 8 });
    b.tree(5.5, { at: [7.4, 0, 0.6] });
    b.tree(1.1, { kind: 'bush', at: [-8.4, 0, 11.4], color: P.leafDark });
    rickshaw(b, [2.6, 0, 11.9], Math.PI / 2 + 0.3);
    lamp(b, 'gas', [4.6, 0, 14.5], 0);
    b.figure({ at: [XC + 0.4, 0, 12.7], color: P.black });

    b.collider(W, D, { at: [XC, 0, ZC] });
    b.collider(6.4, 4.8, { at: [5.6, 0, -9.6] });
    b.collider(6.7, 7.7, { at: [hx, 0, hz] });
    b.collider(0.4, 27.6, { at: [-9.5, 0, -0.35] });
    b.collider(0.4, 27.6, { at: [9.5, 0, -0.35] });
    b.collider(18.7, 0.4, { at: [0, 0, -14.3] });
    b.collider(4.9, 0.4, { at: [-6.95, 0, gz] });
    b.collider(10.4, 0.4, { at: [4.4, 0, gz] });
  },
};
