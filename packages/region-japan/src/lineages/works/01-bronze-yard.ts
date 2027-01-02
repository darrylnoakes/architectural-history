import { P, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { EMBER, NEW_BRONZE, fence, ground, smoke, worker } from './shared';

/*
 * A bronze-caster's yard at the edge of a village, about AD 50 to 200. In front, the casting pit (dug
 * 0.7 m) with moulds standing in it and a new bell being carried off; to its right the open shelter
 * over the melting hearth; behind, two pit houses and a raised store.
 */

const PIT = { x0: -9.4, x1: -2, z0: -1, z1: 4.8, d: 0.8 };

/** A bell (dotaku): a flattened tapering body with a flat arched handle that runs down the sides as fins. */
function dotaku(b: Builder, h: number, at: Vec3, rotY = 0): void {
  return b.loose(() => {
    b.group({ at, rotY, scale: h }, () => {
      const c = NEW_BRONZE;
      b.group({ scale: [1, 1, 0.62] }, () => b.lathe([[0.25, 0], [0.225, 0.25], [0.185, 0.6], [0.165, 0.72], [0, 0.72]], c, { segs: 12 }));
      b.extrude([[-0.33, 0], [-0.27, 0.35], [-0.24, 0.72], [-0.2, 0.86], [-0.1, 0.97], [0, 1], [0.1, 0.97], [0.2, 0.86], [0.24, 0.72], [0.27, 0.35], [0.33, 0], [0.2, 0], [0.13, 0.7], [0.1, 0.8], [0, 0.86], [-0.1, 0.8], [-0.13, 0.7], [-0.2, 0]], 0.035, tint(c, 0.04));
      for (const [y, r] of [[0.06, 0.247], [0.26, 0.226], [0.46, 0.204], [0.64, 0.182]] as [number, number][]) {
        b.group({ at: [0, y, 0], scale: [1, 1, 0.64] }, () => b.cyl(r + 0.012, 0.04, tint(c, -0.12), { segs: 12 }));
      }
    });
  });
}

export const bronzeYard: BuildingDef = {
  id: 'bronze-yard',
  name: 'Bronze-caster’s yard',
  style: 'Late Yayoi workshop',
  date: 'c. AD 150',
  summary:
    'A yard where bronze bells were cast. Metal brought from the continent was melted in a small clay hearth blown by skin bellows, and poured into a mould standing upright in a pit. ' +
    'The bells (dotaku) began as things to ring and grew into tall, thin, decorated ones that can hardly have been rung. They were buried, usually on hillsides outside the villages, and nobody knows quite why. ' +
    'Twenty-four of them were dug up on the hill of Oiwayama at Yasu, on this side of the lake, in 1881 and 1962; the tallest, 134.7 cm, is the largest known. ' +
    'Few casting places have been found. On this side of the lake there are only pieces of what seem to be clay moulds and some waste bronze, so the yard is a reconstruction. The making of bells stopped about AD 200, and the yards with it.',
  materials: ['thatch on set posts', 'clay moulds, hearth and bellows pipes', 'bronze', 'charcoal'],
  modelledOn:
    'Not one site. The bell follows the late tall type found at Oiwayama, Yasu, Shiga; the pit, the clay moulds and the bellows pipes follow finds from casting sites in the Kinai, and the skin bellows are an assumption, since only their clay nozzles survive',
  influences: ['wet-rice'],
  lookFor: [
    { label: 'Bell (dotaku)', note: 'Carried by the handle on a pole: a thin, flattened bronze bell with a flat arched handle that runs down both sides as fins. New bronze is yellow; the green came in the ground.', at: [-4.6, 1.2, 6.9] },
    { label: 'Moulds in the pit', note: 'Two halves tied round a clay core and packed with earth, so that the weight of the metal cannot burst them. Early bells were cast in stone moulds and the big late ones in clay.', at: [-6.8, 0.75, 2.1] },
    { label: 'Hearth and bellows', note: 'Skin bags worked in turn blow through a clay pipe (tuyere) to bring the charcoal to about 1,100 degrees, enough to melt bronze.', at: [3.6, 0.8, 2.1] },
    { label: 'Pit house (tateana)', note: 'The floor is dug into the ground and the thatch comes down to a low bank of earth.', at: [-11, 2.8, -4.4] },
    { label: 'Raised store', note: 'Finished work, metal and rice are kept off the damp ground, with a board on each post to stop rats.', at: [13, 2.4, -6.2] },
  ],
  build(b) {
    const post = P.sugiBoard;
    ground(b, [[-17, 0.4], [-9.5, -4], [-3, -2.2], [1, -5], [9, -3], [13, -6], [17, -1], [17.5, 8], [12, 11.4], [4, 10.8], [2, 13.8], [-3, 13.8], [-5, 11.2], [-14, 10.6], [-17.6, 6]], tint(P.earth, 0.03), {
      holes: [[[PIT.x0, PIT.z0], [PIT.x1, PIT.z0], [PIT.x1, PIT.z1], [PIT.x0, PIT.z1]]],
    });

    // ---- the casting pit
    b.dig([[PIT.x0, PIT.z0], [PIT.x1, PIT.z0], [PIT.x1, PIT.z1], [PIT.x0, PIT.z1]], PIT.d, { slope: 1.5, color: P.soil });
    const mould = (x: number, z: number, h: number): void => {
      return b.loose(() => {
        b.group({ at: [x, -PIT.d, z] }, () => {
          b.cone(0.95, 0.75, P.soil, { segs: 8 });
          b.cyl(0.48, h, P.daub, { segs: 8, rTop: 0.34 });
          for (const k of [0.4, 0.62, 0.85]) b.cyl(0.49 - 0.13 * k, 0.07, P.oakDark, { at: [0, h * k, 0], segs: 8 });
          b.cyl(0.13, 0.2, tint(P.brickRed, -0.05), { at: [0, h, 0], rTop: 0.22, segs: 7 });
        });
      });
    };
    mould(-7.0, 2.0, 1.45);
    mould(-5.4, 1.9, 1.25);
    // the pouring: a man tips a clay crucible held in withies
    worker(b, [-6.2, -0.45, 0.75], 0, P.wattle, { bow: 0.2 });
    b.loose(() => {
      b.beam([-6.2, 0.75, 1.0], [-6.75, 0.95, 1.75], 0.06, 0.06, P.oakDark);
      b.cyl(0.14, 0.2, P.brickDark, { at: [-6.75, 0.88, 1.75], rTop: 0.19, segs: 7 });
      b.cyl(0.15, 0.02, EMBER, { at: [-6.75, 1.08, 1.75], segs: 7, glow: true, jitter: false });
    });
    // an opened mould: two hollow halves and the core
    b.loose(() => {
      b.group({ at: [-10.8, 0.03, 3.4], rotY: 0.4 }, () => {
        b.box(3.0, 0.04, 1.7, P.reed, {});
        for (const x of [-0.8, 0.25]) {
          b.box(0.75, 0.24, 1.25, P.daub, { at: [x, 0.04, 0] });
          b.box(0.4, 0.02, 0.95, tint(P.soil, -0.05), { at: [x, 0.28, 0.05] });
        }
        b.cyl(0.22, 0.95, tint(P.daub, -0.1), { at: [1.1, 0.04, 0], rTop: 0.15, segs: 8 });
      });
    });
    worker(b, [-12.6, 0, 4.6], 2.2, P.cob, { seated: true });

    // ---- the new bell carried off on a pole
    b.loose(() => {
      b.beam([-6.5, 1.42, 6.7], [-2.7, 1.42, 6.7], 0.08, 0.08, P.bamboo);
      dotaku(b, 1.05, [-4.6, 0.32, 6.7]);
      b.sym((s) => b.beam([-4.6 + s * 0.12, 1.4, 6.7], [-4.6, 1.2, 6.7], 0.05, 0.05, P.reed));
    });
    worker(b, [-6.3, 0, 6.9], Math.PI / 2, P.daub);
    worker(b, [-2.9, 0, 6.9], Math.PI / 2, P.wattle);
    worker(b, [-4.6, 0, 5.7], 0, P.cob, { bow: 0.15 });

    // ---- the shelter over the hearth
    const S = { x: 4, z: 1.6, w: 6.2, d: 4.4, h: 2.4 };
    for (const x of [-S.w / 2, 0, S.w / 2]) for (const z of [-S.d / 2, S.d / 2]) b.cyl(0.1, S.h, post, { at: [S.x + x, 0, S.z + z], segs: 6 });
    b.sym((s) => b.beam([S.x - S.w / 2 - 0.3, S.h, S.z + (s * S.d) / 2], [S.x + S.w / 2 + 0.3, S.h, S.z + (s * S.d) / 2], 0.14, 0.14, post));
    b.thatchRoof(S.w, S.d, 2.1, P.kayaThatchOld, { at: [S.x, S.h, S.z], form: 'kirizuma', thick: 0.32, overhang: 0.6, verge: 0.6, ridge: 'boards', sag: 0 });
    const H: Vec3 = [4.3, 0, 1.9];
    b.cyl(0.75, 0.42, P.daub, { at: H, rTop: 0.58, segs: 9 });
    b.loose(() => { b.cyl(0.46, 0.05, EMBER, { at: [H[0], 0.42, H[2]], segs: 9, glow: true, jitter: false }); });
    b.loose(() => { b.cyl(0.17, 0.22, P.brickDark, { at: [H[0], 0.45, H[2]], rTop: 0.22, segs: 7 }); });
    b.light([H[0], 0, H[2] + 0.4], 4, 0xff9a4a);
    b.beam([H[0] - 1.4, 0.3, H[2]], [H[0] - 0.5, 0.34, H[2]], 0.17, 0.17, P.brickOrange);
    b.loose(() => {
      for (const s of [1, -1]) {
        b.blob(0.42, P.oak, { at: [H[0] - 1.75, 0.34, H[2] + s * 0.45], stretch: [1.25, 0.75, 0.9] });
        b.beam([H[0] - 1.4, 0.32, H[2] + s * 0.32], [H[0] - 1.1, 0.32, H[2]], 0.1, 0.1, P.oakDark);
      }
    });
    worker(b, [H[0] - 2.4, 0, H[2]], Math.PI / 2, P.daub, { seated: true, bow: 0.2 });
    worker(b, [H[0] + 1.3, 0, H[2] - 0.6], -Math.PI / 2, P.cob, { bow: 0.2 });
    smoke(b, [S.x + 2.3, 4.6, S.z - 0.2], 0.42, 0xc9c6bf, 4);

    // ---- charcoal, firewood, clay
    b.loose(() => {
      b.cone(1.8, 1.25, 0x2b2928, { at: [10.4, 0, 1.2], segs: 9 });
      for (const [x, z] of [[9.0, 2.6], [11.9, 2.4], [8.8, 0.2]] as [number, number][]) b.blob(0.22, 0x2b2928, { at: [x, 0.08, z], detail: 0 });
      for (let r = 0; r < 3; r++) for (let i = 0; i < 5 - r; i++) b.log(0.14, 2.2, P.bark, { at: [14, r * 0.25, 2.0 + (i + r / 2) * 0.29], segs: 5 });
      b.cone(1.0, 0.6, P.cob, { at: [9.4, 0, 6.4], segs: 7 });
      b.cyl(0.32, 0.5, P.brickOrange, { at: [11, 0, 6.2], rTop: 0.24, segs: 8 });
      b.cyl(0.24, 0.36, P.brickOrange, { at: [11.7, 0, 6.7], rTop: 0.18, segs: 8 });
    });
    worker(b, [10.6, 0, 7.4], Math.PI, P.wattle, { seated: true, bow: 0.25 });

    // ---- two pit houses and the raised store
    b.thatchRoof(7, 6, 4.3, P.kayaThatchOld, { at: [-11, 0, -7.6], form: 'tent', thick: 0.35, bank: P.earth });
    b.thatchRoof(5.8, 5.2, 3.7, P.kayaThatch, { at: [1.2, 0, -8.6], form: 'tent', thick: 0.35, bank: P.earth });
    b.group({ at: [13, 0, -8] }, () => {
      b.raisedFloor(3.6, 3, 1.7, P.hinokiAged, { xs: [-1.6, 1.6], zs: [-1.3, 0, 1.3], guards: P.sugiBoard, postsTo: 3.3, ladder: { side: '+z', kind: 'ladder' } });
      b.box(3.3, 1.5, 2.7, P.hinokiAged, { at: [0, 1.7, 0] });
      b.panel(0.7, 1.05, P.oakDark, { at: [0, 1.85, 1.35], facing: '+z' });
      b.thatchRoof(3.6, 3, 1.9, P.kayaThatch, { at: [0, 3.25, 0], form: 'kirizuma', thick: 0.35, overhang: 0.6, verge: 0.8, sag: 0, ridge: 'boards', wall: P.sugiBoard });
    });

    // ---- a brushwood fence along the back and sides, and trees
    fence(b, -18.6, -13.2, 18.6, -13.2, 1.3, P.wattle, { step: 3 });
    fence(b, -18.6, -13.2, -18.6, 6, 1.3, P.wattle, { step: 3 });
    fence(b, 18.6, -13.2, 18.6, 4, 1.3, P.wattle, { step: 3 });
    b.tree(7, { at: [-16.6, 0, 0.6] });
    b.tree(6, { at: [7, 0, -10.8] });
    b.tree(1.5, { at: [16.5, 0, 7.5], kind: 'bush' });

    b.collider(6, 5, { at: [-11, 0, -7.6] });
    b.collider(4.8, 4.2, { at: [1.2, 0, -8.6] });
    b.collider(3.4, 2.8, { at: [13, 0, -8] });
    b.collider(1.5, 1.5, { at: H });
  },
};
