import { P, mix, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { HALF, NJ, TRACK, WATER, ground, ladder, stakes, strip, sweep, type XZ } from './shared';

/** The rings are arcs about a centre behind the plot: radius of the middle of each ditch, outermost first. */
const CZ = -42;
const DITCH = [55.5, 48.7, 41.9];
const BANK = [52.1, 45.3, 38.3];
const W = 2.1; // half the width of a ditch at the lip
const ROAD = 1.9; // half the width of the track

/** Points along a ring of radius r between two values of x. */
function arc(r: number, x0: number, x1: number, n: number): XZ[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = x0 + ((x1 - x0) * i) / n;
    return [x, CZ + Math.sqrt(r * r - x * x)] as XZ;
  });
}
const zAt = (r: number, x = 0) => CZ + Math.sqrt(r * r - x * x);

/** A lookout on four posts under a thatched roof. */
function tower(b: Builder, x: number, z: number) {
  const post = P.hinokiAged;
  const floor = 5.4;
  const top = 7.6;
  b.group({ at: [x, 0, z] }, () => {
    b.sym((sx) => b.sym((sz) => {
      b.beam([sx * 1.95, 0, sz * 1.75], [sx * 1.6, top, sz * 1.4], 0.32, 0.32, post);
    }));
    for (const y of [1.9, 3.7]) {
      const k = 1 - y / top;
      const px = 1.6 + 0.35 * k;
      const pz = 1.4 + 0.35 * k;
      b.sym((s) => {
        b.log(0.09, px * 2 + 0.7, post, { at: [0, y, s * pz], segs: 5 });
        b.log(0.09, pz * 2 + 0.7, post, { at: [s * px, y + 0.18, 0], segs: 5, axis: 'z' });
      });
    }
    b.box(4.5, 0.16, 4.1, P.sugiBoard, { at: [0, floor, 0] });
    // the parapet of boards, open where the ladder comes up at the back
    b.sym((s) => b.box(0.08, 0.85, 4.0, tint(P.sugiBoard, 0.04), { at: [s * 2.15, floor + 0.16, 0] }));
    b.box(4.3, 0.85, 0.08, tint(P.sugiBoard, 0.04), { at: [0, floor + 0.16, 1.95] });
    b.box(2.7, 0.85, 0.08, tint(P.sugiBoard, 0.04), { at: [-0.8, floor + 0.16, -1.95] });
    // shields hung on the rail: long boards painted red and black
    for (const sx of [-1.2, 1.2]) {
      b.box(0.5, 1.15, 0.05, mix(P.doorRed, P.sugiBoard, 0.35), { at: [sx, floor - 0.05, 2.02] });
      b.box(0.5, 0.12, 0.07, P.black, { at: [sx, floor + 0.45, 2.02], ...NJ });
    }
    b.thatchRoof(3.4, 3.0, 2.0, P.kayaThatch, { at: [0, top, 0], form: 'yosemune', thick: 0.4, overhang: 0.95, round: 0.7, ridge: 'boards', ridgeLen: 1.6 });
    b.loose(() => { ladder(b, [1.4, 0, -3.5], [1.4, floor + 0.9, -2.05], 0.6, post); });
  });
}

/** A bird of wood on a gate beam: body, tail and neck cut from board. */
function bird(b: Builder, at: Vec3) {
  b.extrude([[-0.42, 0.22], [-0.2, 0.12], [0.1, 0.08], [0.28, 0.2], [0.34, 0.42], [0.5, 0.44], [0.33, 0.54], [0.22, 0.5], [0.14, 0.3], [-0.1, 0.3]], 0.1, P.hinoki, { at, ...NJ });
}

export const ringedDitch: BuildingDef = {
  id: 'ringed-ditch',
  name: 'Gate of a ditched village',
  style: 'Yayoi, middle phase',
  date: 'c. 200 BC',
  summary:
    'The way into a farming village that has dug rings of ditches round itself, a kind of settlement (kango shuraku) that came with rice growing and is found over much of western Japan. ' +
    'The earth from each ditch is heaped into a bank, stakes and a palisade stand on the banks, and the track crosses on planks to a gate of two posts under a watchtower. ' +
    'What the ditches were for is argued: weapons found near an entrance at Shimonogo point to fighting, but ditches also drained wet ground, held water and showed how many hands a village could command. ' +
    'By about AD 250 villages of this kind had been given up, and later Japanese towns were seldom walled.',
  materials: ['earth', 'cedar and oak posts', 'plank bridges', 'reed thatch', 'rope'],
  influences: ['wet-rice'],
  modelledOn:
    'The ditches follow Shimonogo, Moriyama, Shiga (third to first century BC), where three rings about 5 m wide and 1.5 m deep were found, with more outside them on some sides, and at one entrance an earth causeway 3 m wide with fences beside it and the holes of gate posts. The watchtower, the gate with its birds and the palisade follow the reconstructed village at Yoshinogari, Saga, which is mostly later; only the post holes of such towers survive, so their upper parts are guesses.',
  lookFor: [
    { label: 'Ringed ditches (kango)', note: 'Three ditches one inside another, wet at the bottom; each curves away to go round the whole village.', at: [11, -0.6, zAt(DITCH[1], 11)] },
    { label: 'Watchtower', note: 'A lookout on four heavy posts, about 10 m high, with a thatched roof; excavation finds only the post holes, so the top is a reconstruction.', at: [-8.6, 6.2, -8.2] },
    { label: 'Birds on the gate beam', note: 'Wooden birds have been found at several Yayoi sites; they are thought to have marked a sacred limit, and some see in such gates a forerunner of the torii.', at: [0, 4.4, -4.7] },
    { label: 'Earth causeway', note: 'At the innermost ditch a strip was left or filled to walk on, with a fence each side, as found at Shimonogo.', at: [1.2, 0.2, zAt(DITCH[2])] },
    { label: 'Slanting stakes', note: 'Sharpened poles set in the outer bank, pointing at whoever came.', at: [-11, 1.3, zAt(BANK[0], -11) + 0.9] },
  ],
  build(b) {
    const X = HALF;
    const bankCol = mix(P.earth, P.grassDry, 0.35);
    const mud = mix(P.mud, P.earth, 0.3);

    // ---- the ditches: two dug right across under plank bridges, the inmost broken by a causeway
    const dig = (r: number, x0: number, x1: number, open: number[]) => {
      const n = 8;
      const outer = arc(r + W, x0, x1, n);
      const inner = arc(r - W, x0, x1, n).reverse();
      b.dig([...outer, ...inner], 1.75, { slope: 1.5, color: mud, open });
    };
    for (const r of DITCH.slice(0, 2)) {
      dig(r, -X, X, [8, 17]);
      strip(b, arc(r, -X, X, 14), 1.0, WATER, P.water, { mat: 'glass' });
    }
    dig(DITCH[2], -X, -ROAD - 0.1, [17]);
    dig(DITCH[2], ROAD + 0.1, X, [8]);
    b.sym((s) => strip(b, arc(DITCH[2], s * (ROAD + 1.2), s * X, 7), 1.0, WATER, P.water, { mat: 'glass' }));

    // ---- the track, and planks over the two outer ditches
    for (const [z0, z1] of [[zAt(DITCH[0]) + W, X], [zAt(DITCH[1]) + W, zAt(DITCH[0]) - W], [-X, zAt(DITCH[1]) - W]]) ground(b, -ROAD, ROAD, z0, z1, TRACK, 0.04);
    for (const r of DITCH.slice(0, 2)) {
      const z = zAt(r);
      const len = W * 2 + 1.1;
      b.sym((s) => {
        b.log(0.17, len, P.hinokiAged, { at: [s * 1.35, -0.26, z], axis: 'z', segs: 6 });
        b.beam([s * 1.35, -1.75, z], [s * 1.35, -0.2, z], 0.24, 0.24, P.hinokiAged);
      });
      b.log(0.12, 3.4, P.hinokiAged, { at: [0, -0.48, z], segs: 5 });
      for (let i = 0; i < 9; i++) b.box(3.9, 0.09, 0.52, tint(P.sugiBoard, i % 2 ? 0.03 : -0.02), { at: [i % 2 ? 0.05 : -0.05, 0.07, z + (i - 4) * 0.57] });
      b.deck(3.9, len, 0.16, { at: [0, 0, z] });
    }

    // ---- the banks, open where the track goes through
    const gap = [2.7, 2.7, 2.5];
    const bh = [0.8, 0.9, 1.1];
    BANK.forEach((r, i) => b.sym((s) => {
      const p = arc(r, s * gap[i], s * (X - 0.5), 7);
      sweep(b, p, [[-1.15, 0], [-0.45, bh[i]], [0.45, bh[i]], [1.15, 0]], tint(bankCol, i % 2 ? 0.02 : -0.02));
    }));

    // ---- slanting stakes on the outer bank
    const thorn: { p0: Vec3; p1: Vec3; r: number }[] = [];
    b.sym((s) => {
      for (let i = 0; i < 17; i++) {
        const x = s * (3.4 + i * 0.85);
        const r = BANK[0] + (i % 2 ? 0.55 : 0.2);
        const z = zAt(r, x);
        const lean = 0.28 * b.range(-1, 1);
        thorn.push({ p0: [x, 0.35, z], p1: [x + lean, 1.75 + b.range(-0.15, 0.15), z + 1.35], r: 0.075 });
      }
    });
    stakes(b, thorn, P.hinokiAged);

    // ---- a light fence of stakes on the middle bank, a close palisade on the inmost
    const fence = (r: number, y: number, h: number, step: number, rad: number, from: number, col: number) => {
      const list: { p0: Vec3; p1: Vec3; r: number }[] = [];
      b.sym((s) => {
        for (let x = from; x < X - 0.4; x += step) list.push({ p0: [s * x, y, zAt(r, x)], p1: [s * x, y + h + b.range(-0.12, 0.12), zAt(r, x)], r: rad });
      });
      stakes(b, list, col);
      b.sym((s) => {
        for (const k of [0.35, 0.78]) {
          const p = arc(r - rad - 0.04, s * from, s * (X - 0.4), 7);
          sweep(b, p, [[-0.05, y + h * k], [-0.05, y + h * k + 0.1], [0.05, y + h * k + 0.1], [0.05, y + h * k]], P.wattle);
        }
      });
    };
    fence(BANK[1], bh[1] - 0.1, 1.1, 1.0, 0.07, 3.0, P.sugiBoard);
    fence(BANK[2], bh[2] - 0.1, 2.2, 0.33, 0.125, 2.75, P.hinokiAged);

    // ---- fences beside the causeway, from the palisade out to the lip of the ditch
    const side: { p0: Vec3; p1: Vec3; r: number }[] = [];
    b.sym((s) => {
      for (let z = zAt(BANK[2]) + 0.4; z < zAt(DITCH[2]) + W + 0.3; z += 0.55) side.push({ p0: [s * 1.95, 0, z], p1: [s * 1.95, 1.35, z], r: 0.06 });
      b.box(0.07, 0.09, 4.9, P.wattle, { at: [s * 1.95, 0.95, zAt(DITCH[2])] });
    });
    stakes(b, side, P.hinokiAged);

    // ---- the gate: two heavy posts and a crossbeam with birds, leaves of lashed poles standing open
    const gz = zAt(BANK[2]) - 1.0;
    b.sym((s) => {
      b.cyl(0.22, 3.9, P.hinokiAged, { at: [s * 2.25, 0, gz], segs: 8, rTop: 0.19 });
      b.box(0.16, 2.0, 1.0, P.hinokiAged, { at: [s * 2.55, 0, gz + 0.55] });
      const leaf: { p0: Vec3; p1: Vec3; r: number }[] = [];
      for (let i = 0; i < 6; i++) leaf.push({ p0: [s * 2.12, 0.1, gz - 0.35 - i * 0.32], p1: [s * 2.12, 2.4, gz - 0.35 - i * 0.32], r: 0.1 });
      stakes(b, leaf, P.sugiBoard);
      for (const y of [0.55, 1.85]) b.box(0.08, 0.1, 2.0, P.wattle, { at: [s * 2.0, y, gz - 1.15] });
    });
    b.log(0.17, 6.0, P.hinokiAged, { at: [0, 3.85, gz], segs: 7 });
    b.log(0.11, 4.9, P.hinokiAged, { at: [0, 3.0, gz], segs: 6 });
    for (const x of [-1.9, 0, 1.9]) bird(b, [x, 4.1, gz]);

    // ---- inside: the watchtower, a pit house, a raised store, shields and jars
    tower(b, -8.6, -10.4);
    b.thatchRoof(6.0, 5.6, 4.0, P.kayaThatchOld, { at: [9.2, 0, -11.6], form: 'tent', thick: 0.35, bank: P.earth, door: { side: '-x' } });
    b.raisedFloor(2.6, 2.2, 1.7, P.hinokiAged, { at: [-14.8, 0, -14.6], xs: [-1.1, 1.1], zs: [-0.9, 0.9], guards: P.sugiBoard, r: 0.12, ladder: { side: '+x' } });
    b.box(2.4, 1.3, 2.0, P.sugiBoard, { at: [-14.8, 1.7, -14.6] });
    b.thatchRoof(2.4, 2.0, 1.4, P.kayaThatch, { at: [-14.8, 3.0, -14.6], form: 'kirizuma', thick: 0.32, overhang: 0.45, verge: 0.5, sag: 0, ridge: 'boards' });
    b.loose(() => { for (let i = 0; i < 3; i++) b.lathe([[0.1, 0], [0.24, 0.2], [0.26, 0.38], [0.14, 0.52], [0.2, 0.62]], P.haniwa, { at: [4.6 + i * 0.6, 0, -9.0 - (i % 2) * 0.5], segs: 8 }); });
    b.tree(6, { at: [15.4, 0, -15.6], kind: 'round' });
    b.light([-3.4, 0, -9.0], 3.2, 0xff9a50);
    // a fire of brushwood for the guard
    b.cyl(0.55, 0.12, P.ishigaki, { at: [-3.4, 0, -9.0], segs: 7 });
    b.loose(() => { b.cone(0.3, 0.55, P.windowLit, { at: [-3.4, 0.1, -9.0], segs: 5 }); });

    // ---- walking: the banks and what stands on them; the ditches can be walked into
    b.sym((s) => {
      for (const [r, a] of [[BANK[1], 3.0], [BANK[2], 2.6]] as const) {
        for (let i = 0; i < 3; i++) {
          const w = (X - a) / 3;
          const x = a + (i + 0.5) * w;
          const slope = Math.atan2(zAt(r, x + w / 2) - zAt(r, x - w / 2), w);
          b.collider(w + 0.2, 0.7, { at: [s * x, 0, zAt(r, x)], rotY: -slope * s });
        }
      }
    });
    b.collider(4.3, 3.9, { at: [-8.6, 0, -10.4] });
    b.collider(5.6, 5.2, { at: [9.2, 0, -11.6] });
    b.collider(2.6, 2.2, { at: [-14.8, 0, -14.6] });
  },
};
