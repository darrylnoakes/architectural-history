import { P, tint, type BuildingDef } from '@ah/kit';
import { Bag, WORLD, boardFence, flat, leaningThatch, palisade, rect, type Pt } from './shared';

/** The chief's precinct: three raised halls round a bare square, inside a double fence. */
export const chiefsHall: BuildingDef = {
  id: 'chiefs-hall',
  name: 'Chief’s great hall',
  style: 'Late Yayoi, raised hall on posts',
  date: 'c. AD 100',
  summary:
    'The centre of a big village of rice farmers: halls raised on heavy posts, set at right angles round an open square and shut in by a double fence, where a chief is thought to have presided and the village met or feasted. ' +
    'Everyone else still lives in pit houses with a thatched roof down to the ground, so a floor above head height was itself a sign of rank. ' +
    'Excavation finds only the post holes, so the plans are known and nothing above them is: walls, roof and fence are reconstructed from pictures on bronze bells and pots and from later clay models of houses. ' +
    'What each hall was for is not known; council, ritual and storage have all been proposed.',
  materials: ['heavy round posts set in the ground', 'reed thatch', 'split boards', 'poles and brushwood'],
  lookFor: [
    { label: 'Free-standing ridge posts', note: 'A single tall post stands clear of each end wall and goes straight up to the ridge; its hole, outside the line of the others, is what archaeologists look for.', at: [7.1, 4.6, -11] },
    { label: 'Outward-leaning gable', note: 'The ridge is longer than the eaves, so the gable leans out and keeps rain off the end wall; the shape is taken from bronze bells and is a reconstruction.', at: [7.3, 7.9, -11] },
    { label: 'Raised floor', note: 'The boards are 2 m off the damp ground on posts, the form of the rice granary made large.', at: [-2.8, 2.1, -8.2] },
    { label: 'Notched-log ladder', note: 'One log with steps cut in it leads up to the door, and could be pulled up or turned over.', at: [0.2, 1.1, -7.3] },
    { label: 'Double fence', note: 'Two lines of posts mark off the square from the village; the holes of such fences survive, but whether they carried rails, boards or brushwood is a guess.', at: [8, 1.2, 20.4] },
  ],
  modelledOn:
    'The Ise site, Moriyama, Shiga (first and second centuries), where three large post-built halls stand in an L inside a fence, with others on a wide ring round them. The L is followed here; the sizes are rounded and everything above ground is a reconstruction.',
  influences: ['wet-rice'],
  build(b) {
    const post = P.hinokiAged, thatch = P.kayaThatch;
    // trodden earth in the square and before the gate
    flat(b, [[-18, -17], [17, -18], [18.5, 0], [17, 16], [3, 18], [3, 24], [-3, 24], [-3, 18], [-17, 17], [-18.5, 0]], 0.03, tint(P.earth, 0.1));

    const hall = (x: number, z: number, rotY: number, w: number, d: number, floor: number, wallH: number, rise: number, nx: number, nz: number, o: { ridge: boolean; r: number; lean: number; door: number; billets?: number; finials?: boolean }) => {
      b.group({ at: [x, 0, z], rotY }, () => {
        const xs = Array.from({ length: nx + 1 }, (_, i) => -w / 2 + (w * i) / nx);
        const zs = Array.from({ length: nz + 1 }, (_, i) => -d / 2 + (d * i) / nz);
        for (const px of xs) for (const pz of zs) b.cyl(o.r, floor + (Math.abs(pz) > d / 2 - 0.01 ? wallH : 0), post, { at: [px, 0, pz], segs: 7 });
        // floor with a rim of square-cut beams, wider than the walls: a gallery to walk round on
        b.box(w + 1.6, 0.16, d + 1.6, tint(P.sugiBoard, 0.05), { at: [0, floor - 0.16, 0] });
        for (const pz of zs) b.log(0.13, w + 1.9, post, { at: [0, floor - 0.42, pz], segs: 6 });
        // walls of upright boards between the posts
        const W = new Bag(), B = new Bag();
        W.box(WORLD, -w / 2, w / 2, floor, floor + wallH, -d / 2, d / 2);
        const n = Math.round(w / 0.55), m = Math.round(d / 0.55);
        for (let i = 1; i < n; i++) for (const s of [-1, 1]) B.rect((u, y, q) => [u, y, s * (d / 2 + q)], -w / 2 + (w * i) / n - 0.03, -w / 2 + (w * i) / n + 0.03, floor, floor + wallH, 0.03);
        for (let i = 1; i < m; i++) for (const s of [-1, 1]) B.rect((u, y, q) => [s * (w / 2 + q), y, u], -d / 2 + (d * i) / m - 0.03, -d / 2 + (d * i) / m + 0.03, floor, floor + wallH, 0.03);
        W.add(b, P.sugiBoard);
        B.add(b, tint(P.sugiBoard, -0.12));
        for (const s of [-1, 1]) b.log(0.12, w + 0.8, post, { at: [0, floor + wallH - 0.12, s * d / 2], segs: 6 });
        // door
        b.box(1.0, wallH - 0.35, 0.1, P.black, { at: [o.door, floor, d / 2 + 0.02], jitter: false });
        b.sym((s) => b.box(0.14, wallH - 0.2, 0.16, post, { at: [o.door + s * 0.57, floor, d / 2 + 0.05] }));
        b.box(1.4, 0.14, 0.18, post, { at: [o.door, floor + wallH - 0.36, d / 2 + 0.06] });
        // the ladder: one log with notches
        const zf = d / 2 + 0.8;
        b.beam([o.door, 0, zf + floor * 0.62], [o.door, floor + 0.35, zf - 0.12], 0.36, 0.2, tint(post, -0.06));
        const steps = Math.round(floor / 0.36);
        for (let i = 1; i < steps; i++) b.box(0.4, 0.09, 0.2, tint(post, 0.06), { at: [o.door, (floor * i) / steps + 0.07, zf + floor * 0.62 * (1 - i / steps) + 0.06] });
        const over = 0.55;
        leaningThatch(b, w, d, rise, thatch, [0, floor + wallH, 0], { over, lean: o.lean, eave: 0.68, thick: 0.42, wall: P.sugiBoard, timber: post, billets: o.billets, finials: o.finials });
        if (o.ridge) b.sym((s) => b.cyl(o.r * 1.15, floor + wallH + rise - 0.05, post, { at: [s * (w / 2 + 1.35), 0, 0], segs: 8, rTop: o.r }));
      });
    };
    hall(0, -11, 0, 11.4, 5.2, 2.05, 2.1, 3.5, 5, 2, { ridge: true, r: 0.24, lean: 1.5, door: 0.2, billets: 7, finials: true });
    hall(-12.5, 3, Math.PI / 2, 8.6, 4.2, 1.6, 1.8, 2.8, 5, 1, { ridge: true, r: 0.18, lean: 1.2, door: -0.9 });
    hall(-12.5, -10.8, Math.PI / 2, 4.4, 3.4, 1.7, 1.5, 2.3, 3, 1, { ridge: false, r: 0.15, lean: 0.9, door: 0 });

    // the double fence: open rails outside, brushwood panels inside, both open at the front
    const ring = (x: number, z: number, g: number): [Pt, Pt][] => [
      [[-x, z], [-g, z]], [[g, z], [x, z]], [[x, z], [x, -z]], [[x, -z], [-x, -z]], [[-x, -z], [-x, z]],
    ];
    palisade(b, ring(20.6, 22.4, 1.7), { h: 1.7, every: 1.45, r: 0.11, rails: [0.45, 0.95, 1.4], color: P.sugiBoard, seed: 3 });
    boardFence(b, ring(18.6, 20.2, 1.7), 1.5, P.sugiBoard, { every: 2.4, cap: false, panel: P.wattle });
    // the gate: two taller posts and a tie, as post holes suggest
    for (const z of [20.2, 22.4]) {
      b.sym((s) => b.cyl(0.17, 3.0, post, { at: [s * 1.7, 0, z], segs: 7 }));
      b.log(0.11, 4.4, post, { at: [0, 2.7, z], segs: 6 });
    }
    // the square: a fire pit, jars and sheaves of rice drying on a rack
    b.cyl(0.95, 0.12, P.ishigaki, { at: [4.5, 0, 3], segs: 9 });
    b.cyl(0.7, 0.05, P.black, { at: [4.5, 0.1, 3], segs: 8, jitter: false });
    const jar = (x: number, z: number, k: number) => b.loose(() => b.lathe([[0.08 * k, 0], [0.32 * k, 0.36 * k], [0.2 * k, 0.66 * k], [0.27 * k, 0.78 * k], [0.18 * k, 0.76 * k]], P.haniwa, { at: [x, 0, z], segs: 7 }));
    jar(6.6, 2.2, 1.1); jar(7.3, 3.0, 0.9); jar(6.7, 3.8, 0.8); jar(-3.8, -6.2, 1);
    const rack = (x: number, z: number, len: number) => {
      return b.loose(() => {
        for (const s of [-1, 1]) for (const e of [-1, 1]) b.beam([x + e * 0.35, 0, z + s * len / 2], [x - e * 0.05, 1.7, z + s * len / 2], 0.08, 0.08, post);
        b.box(0.09, 0.09, len + 0.5, post, { at: [x, 1.5, z] });
        b.extrude([[-0.38, 0], [0.38, 0], [0.12, 1.05], [-0.12, 1.05]], len - 0.3, P.paddyStubble, { at: [x, 0.62, z] });
      });
    };
    rack(14.4, 4, 5); rack(14.4, 11.5, 5);
    b.tree(6.5, { at: [15, 0, -14.5], color: P.leafDark });
    b.tree(5, { at: [-15.2, 0, 14.5] });
    b.collider(13.5, 6.8, { at: [0, 0, -11] });
    b.collider(5.8, 10.5, { at: [-12.5, 0, 3] });
    b.collider(5, 6, { at: [-12.5, 0, -10.8] });
    for (const s of [-1, 1]) {
      b.collider(2.4, 45, { at: [s * 19.6, 0, 0] });
      b.collider(17, 2.4, { at: [s * 10.3, 0, 21.3] });
    }
    b.collider(41, 2.4, { at: [0, 0, -21.3] });
  },
};
