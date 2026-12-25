import { P, lamp, mix, tint, type BuildingDef } from '@ah/kit';
import { WATER, archSashes, boxes, compartmentCoach, people, platform, tankEngine, track, wallRects, type Bx } from './shared';

/*
 * The station where the train met the boat. It stands alone on a plot of 30 × 20 (x ±15, z ±10).
 * The town is at +Z. One track runs along X through the whole width of the plot behind the building,
 * its centre at z = -4.7, at ground level (rail top y = 0.43). Beyond it, at z = -7.4, is the face of a
 * stone quay with the lake (y = -1.2) at its foot, and a timber landing stage lies along the quay on
 * piles for the steamer to come to. The back edge of the plot is open water.
 */
const X = 15;
const TRACK = -4.7;
const FACE = -7.4;
const BED = -2.6;
/** The building: 24.5 × 9.7 m. */
const W = 24.5;
const Z0 = 0.0;
const D = 9.2; // 9.7 over the plinth and the quoins
const ZC = Z0 + D / 2;
const EAVE = 6.6;
const PLAT = 0.85;

export const lakeStation: BuildingDef = {
  id: 'lake-station',
  name: 'Railway and steamer station',
  style: 'Early Meiji engineers’ Western style',
  date: '1882',
  summary:
    'The railway reached the lake in 1882, before there was money to carry it on along the shore, so for seven years the lake was part of the line: passengers left the train here, walked across to the pier and went on to Otsu by steamer. ' +
    'The station was put up by the government railway, whose engineers were British or trained by them. Its walls are of lime concrete half a metre thick, cheaper than brick, which is kept for the edges of the doors and windows; granite blocks strengthen the corners. ' +
    'With its glass windows, chimneys and fireplaces it was the most foreign thing in the town. When the line along the shore opened on 1 July 1889 the trains no longer needed the boats, but the building was solid enough to be useful, and so it is still here.',
  materials: ['lime concrete on a timber frame', 'granite quoins', 'brick surrounds', 'grey pantiles', 'glass', 'timber landing stage'],
  modelledOn:
    'The old Nagahama station, completed in 1882 and now the oldest station building in Japan, by tradition designed by the British railway engineer Edmund Holtham. The size (24.5 × 9.7 m), the two storeys, the concrete walls, granite corners, brick surrounds and tiled gabled roof are taken from it; the veranda, the platform, the landing stage and the arrangement of the openings are simplified or conjectural',
  influences: ['railway', 'foreign-engineers'],
  lookFor: [
    { label: 'Concrete walls', note: 'Lime concrete, about 50 cm thick, poured between boards. This is one of the earliest uses of concrete for a whole building in Japan.', at: [-5.1, 3.55, ZC + D / 2 + 0.15] },
    { label: 'Granite quoins', note: 'Long and short blocks of cut stone laid at the four corners, the weakest part of a wall of concrete.', at: [W / 2 + 0.2, 3.2, ZC + D / 2 + 0.2] },
    { label: 'Brick surrounds', note: 'Brick frames the doors and the sash windows, where a clean edge is needed. The openings have shallow arches, a form no local carpenter had used.', at: [2.4, 2.9, ZC + D / 2 + 0.25] },
    { label: 'Chimneys', note: 'They belong to the fireplaces that warmed the better waiting room and the offices; Japanese houses had braziers and an open hearth, and no chimneys.', at: [-7.6, 9.9, ZC] },
    { label: 'Landing stage', note: 'The steamers came alongside here, a few steps from the carriages. Boats of the Taiko company met the trains until 1889.', at: [4.0, 0.4, -8.6] },
  ],
  revisions: [
    { year: 1903, note: 'In 1903 a new station opened a little inland and the trains left this one. It became a warehouse: some of the windows were shuttered, the train and the travellers have gone, and a line of goods stands on the platform.' },
    { year: 1983, note: 'In 1983 it was opened to the public as a museum of the railway, repaired and repainted, with an old steam engine on a length of track outside. It had been one of the first group of railway monuments, named in 1958.' },
  ],
  build(b) {
    const store = b.since(1903) && !b.since(1983);
    const wall = mix(P.shikkui, P.shikkuiAged, 0.35);
    const brick = P.brickRed;
    const granite = mix(P.granite, P.portland, 0.35);
    const paint = P.giyofuWhite;
    const zf = Z0 + D;

    // ---- the lake: a stone quay under the track's edge, and the water beyond it
    b.dig([[-X, -10], [X, -10], [X, FACE + 1.9], [-X, FACE + 1.9]], -BED, { color: P.mud, open: [0, 1, 3] });
    b.box(X * 2, 0.04, 10 + FACE, P.water, { at: [0, WATER - 0.04, (-10 + FACE) / 2], mat: 'glass', jitter: false });
    b.stoneBase(X * 2, 1.8, -BED, P.ishigaki, { at: [0, BED, FACE + 0.9], only: ['-z'], batter: 0.2, stone: 1.5, style: 'kirikomi', moss: P.ishigakiMoss, top: mix(P.gravel, P.earth, 0.3) });
    b.box(X * 2, 0.14, 0.5, granite, { at: [0, 0, FACE + 0.3], jitter: false });
    const piles: Bx[] = [];
    for (let i = 0; i < 6; i++) for (const z of [-7.75, -9.7]) piles.push([-2.6 + i * 3.1, BED, z, 0.24, -BED + (z < -9 ? 1.0 : 0.05), 0.24]);
    boxes(b, piles, P.oakDark);
    b.box(17.0, 0.14, 2.3, P.sugiBoard, { at: [5.2, 0.05, -8.75] });
    b.deck(17.0, 2.6, 0.19, { at: [5.2, 0, -8.7] });

    // ---- the line and the platform
    track(b, TRACK, -X, X);
    const paving = mix(P.gravel, P.earth, 0.35);
    platform(b, -X, X, TRACK + 1.55, Z0 + 0.1, PLAT, { top: paving, face: tint(granite, -0.08), coping: granite, edges: ['-z'] });
    b.box(X * 2, 0.04, 10 - Z0, paving, { at: [0, 0, (10 + Z0) / 2], jitter: false });

    // ---- the walls: one plain white block, granite at the corners
    b.box(W + 0.3, 0.9, D + 0.3, granite, { at: [0, 0, ZC] });
    b.box(W, EAVE - 0.9, D, wall, { at: [0, 0.9, ZC] });
    const q: Bx[] = [];
    for (let i = 0; i < 10; i++) {
      const long = i % 2 === 0;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        const lx = long ? 0.95 : 0.55, lz = long ? 0.55 : 0.95;
        q.push([sx * (W / 2 + 0.06 - lx / 2), 0.92 + i * 0.54, ZC + sz * (D / 2 + 0.06 - lz / 2), lx, 0.51, lz]);
      }
    }
    boxes(b, q, granite);
    b.box(W + 0.16, 0.16, D + 0.16, granite, { at: [0, 3.8, ZC], jitter: false });
    b.box(W + 0.5, 0.26, D + 0.5, paint, { at: [0, EAVE - 0.26, ZC], jitter: false });

    // ---- openings: brick, then the white sash. Doors below on both long sides
    const shut = store ? mix(P.sugiBoard, P.oakDark, 0.3) : P.windowDark;
    type R = [number, number, number, number];
    const sashes = (list: R[], at: [number, number, number], f: '+z' | '-z' | '+x' | '-x', closed = false) =>
      archSashes(b, list, at, f, { surround: brick, frame: closed ? tint(shut, 0.05) : paint, pane: closed ? shut : P.windowDark, bars: !closed });
    const door = (x: number, w: number, z: number, f: '+z' | '-z', y: number) => {
      b.panel(w + 0.5, 2.95, brick, { at: [x, y, z], facing: f, shape: 'segmental', depth: 0.06 });
      b.panel(w, 2.65, P.doorGreen, { at: [x, y, z], facing: f, shape: 'segmental', depth: 0.09 });
      wallRects(b, [[-w / 4, y + 1.25, w * 0.34, 0.9], [w / 4, y + 1.25, w * 0.34, 0.9]], shut, [x, 0, z], f, 0.11);
    };
    const xs = [-10.2, -6.8, -3.4, 0, 3.4, 6.8, 10.2];
    const LOW = 1.3, HIGH = 4.4;
    const upper: R[] = xs.map((x) => [x, HIGH, 1.05, 1.65]);
    const lower: R[] = xs.filter((x) => x !== 0).map((x) => [x, LOW, 1.05, 1.95]);
    const odd = (r: R[]) => r.filter((_, i) => i % 2 === 0), even = (r: R[]) => r.filter((_, i) => i % 2 === 1);
    // as a store after 1903, every other window on the street was boarded up
    sashes([...even(upper), ...even(lower)], [0, 0, zf], '+z');
    sashes([...odd(upper), ...odd(lower)], [0, 0, zf], '+z', store);
    sashes([...upper, ...[-10.2, -3.4, 3.4, 10.2].map((x): R => [x, 1.6, 1.05, 1.65])], [0, 0, Z0], '-z');
    door(0, 1.9, zf, '+z', 0.42);
    for (const x of [-6.8, 0, 6.8]) door(x, 1.5, Z0, '-z', PLAT);
    for (const s of [-1, 1]) {
      const f = s > 0 ? '+x' : '-x';
      sashes([-2.4, 2.4].map((u): R => [u, HIGH, 1.05, 1.65]), [(s * W) / 2, 0, ZC], f);
      sashes([-2.4, 2.4].map((u): R => [u, LOW, 1.05, 1.95]), [(s * W) / 2, 0, ZC], f, store);
    }
    b.box(2.8, 0.2, 1.0, granite, { at: [0, 0, zf + 0.5] });
    b.box(2.4, 0.4, 0.55, granite, { at: [0, 0, zf + 0.35] });

    // ---- the roof: a plain gable of pantiles, a carpenter's roof on an engineer's walls; the chimneys
    b.curvedRoof(W, D, 2.55, P.ibushiTile, { at: [0, EAVE, ZC], form: 'xuanshan', overhang: 0.55, verge: 0.45, sag: 0, ridgeEnds: 'oni', ridgeH: 0.34, ridgeW: 0.3, ridgeColor: P.ibushiTileOld, wall, barge: paint, bargeH: 0.22, gegyo: false, soffit: paint, segs: 2 });
    b.sym((s) => b.panel(0.9, 0.9, brick, { at: [(s * W) / 2, EAVE + 0.55, ZC], facing: s > 0 ? '+x' : '-x', shape: 'circle', depth: 0.05 }));
    b.sym((s) => b.panel(0.62, 0.62, P.windowDark, { at: [(s * W) / 2, EAVE + 0.69, ZC], facing: s > 0 ? '+x' : '-x', shape: 'circle', depth: 0.07 }));
    for (const x of [-7.6, 7.6]) {
      b.box(0.95, 2.9, 0.7, brick, { at: [x, EAVE + 0.8, ZC] });
      b.box(1.15, 0.18, 0.9, granite, { at: [x, EAVE + 3.45, ZC] });
      b.box(1.0, 0.3, 0.75, brick, { at: [x, EAVE + 3.63, ZC] });
    }

    // ---- the veranda along the platform, on slender posts
    const vy = 3.75, vd = 2.15;
    b.shed(W - 0.6, vd, 0.55, mix(P.tinRoof, P.ibushiTile, 0.5), { at: [0, vy, Z0 - vd / 2], high: '+z' });
    const post: Bx[] = [];
    for (let i = 0; i <= 8; i++) post.push([-11.6 + i * 2.9, PLAT, Z0 - vd + 0.2, 0.15, vy - PLAT, 0.15]);
    post.push([0, vy - 0.26, Z0 - vd + 0.2, W - 0.6, 0.26, 0.14]);
    boxes(b, post, paint, { under: true });

    // ---- the front: a railing, lamps, a rickshaw's width of gravel (the street is close)
    b.sym((s) => lamp(b, 'gas', [s * 2.2, 0, zf + 0.45], 0));
    b.collider(W, D, { at: [0, 0, ZC] });

    // ---- what stands on the line changes with the building's three lives; built last
    if (!b.since(1903)) {
      tankEngine(b, -14.2, TRACK);
      compartmentCoach(b, -2.4, TRACK, mix(P.oak, P.cedar, 0.4));
      compartmentCoach(b, 4.8, TRACK, mix(P.oak, P.cedar, 0.35), { stripe: P.white });
      compartmentCoach(b, 12.0 - 0.0, TRACK, mix(P.oak, P.cedar, 0.45), { L: 5.6, stripe: P.doorRed });
      people(b, [[-9.2, PLAT, -2.5], [-1.0, PLAT, -2.6], [2.6, PLAT, -2.4], [7.9, 0.19, -8.6], [9.0, 0.19, -8.9], [5.0, 0, 9.7]], [P.black, P.norenIndigo, P.norenBrown, P.cladGrey, P.black]);
      boxes(b, [[6.2, PLAT, -0.9, 1.0, 0.5, 0.6], [6.9, PLAT, -1.0, 0.6, 0.75, 0.5]], P.oak);
    } else if (!b.since(1983)) {
      boxes(b, [[-8, PLAT, -1.0, 1.6, 1.1, 1.0], [-6.2, PLAT, -1.1, 1.2, 0.8, 1.0], [2.0, PLAT, -1.0, 2.0, 1.3, 1.0], [8.6, PLAT, -1.0, 1.4, 0.9, 1.0]], P.rushMat);
    } else {
      tankEngine(b, -8.0, TRACK);
      boxes(b, [[-X + 0.6, 0.18, TRACK, 0.35, 1.0, 2.1]], P.oakDark);
      people(b, [[-6.0, PLAT, -2.5], [-5.2, PLAT, -2.3], [4.0, 0, 9.7]], [P.cladRed, P.cladBlue, P.cream]);
      b.box(1.7, 1.0, 0.1, P.shinkansenBlue, { at: [4.4, 0.9, zf + 0.5] });
      boxes(b, [[3.7, 0, zf + 0.5, 0.08, 0.95, 0.08], [5.1, 0, zf + 0.5, 0.08, 0.95, 0.08]], P.steel);
    }
  },
};
