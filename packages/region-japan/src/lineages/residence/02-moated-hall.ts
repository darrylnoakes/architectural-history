import { P, mix, tint, type Builder, type BuildingDef, type Vec3 } from '@ah/kit';
import { Bag, WORLD, boardFence, bridge, flat, leaningThatch, oval, palisade, pond, rect, rng, well, type Pt } from './shared';

const IX = 15.6, IZ = 18.4; // the island: its edge, half-sizes

/** The river-cobble facing of the island's bank: courses of flat-faced stones laid on the slope. */
function facing(b: Builder): void {
  const R = rng(21);
  const tones = [new Bag(), new Bag(), new Bag()];
  const edge = (p: Pt, q: Pt, n: Pt) => {
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const ux = (q[0] - p[0]) / len, uz = (q[1] - p[1]) / len;
    for (let r = 0; r < 2; r++) {
      const [o0, o1] = [r * 0.62 - 0.12, r * 0.62 + 0.46];
      // the courses run on round the corners
      let s = -o1;
      while (s < len + o1 - 0.3) {
        const w = Math.min(len + o1 - s, 0.9 + R() * 0.8);
        const y = (o: number) => (o < 0 ? 0.1 : -o * 0.875 + 0.1);
        const at = (u: number, o: number): Vec3 => [p[0] + ux * u + n[0] * o, y(o), p[1] + uz * u + n[1] * o];
        tones[Math.floor(R() * 3)].quad(at(s + 0.05, o0), at(s + w - 0.05, o0), at(s + w - 0.05, o1), at(s + 0.05, o1));
        s += w;
      }
    }
  };
  edge([-IX, IZ], [IX, IZ], [0, 1]);
  edge([IX, IZ], [IX, -IZ], [1, 0]);
  edge([IX, -IZ], [-IX, -IZ], [0, -1]);
  edge([-IX, -IZ], [-IX, IZ], [-1, 0]);
  tones.forEach((t, i) => t.add(b, tint(P.fukiishi, (i - 1) * 0.06)));
}

/** A thatched skirt from a low eave up to the foot of the upper gable: the lower half of a haniwa roof. */
function skirt(b: Builder, a: Vec3, c: Vec3, t: number, color: number, at: Vec3): void {
  const T = new Bag();
  const ring = (v: Vec3, dy: number): Vec3[] => [[-v[0], v[1] + dy, v[2]], [v[0], v[1] + dy, v[2]], [v[0], v[1] + dy, -v[2]], [-v[0], v[1] + dy, -v[2]]];
  const [lo, eave, top] = [ring(a, 0), ring([a[0] + 0.06, a[1], a[2] + 0.06], t), ring(c, t)];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    T.quad(lo[i], lo[j], eave[j], eave[i]);
    T.quad(eave[i], eave[j], top[j], top[i]);
    T.quad(lo[i], lo[j], ring(c, 0)[j], ring(c, 0)[i]);
  }
  T.add(b, color, { at });
}

export const moatedHall: BuildingDef = {
  id: 'moated-hall',
  name: 'Chief’s moated residence',
  style: 'Middle Kofun, chiefly compound (gozoku kyokan)',
  date: 'c. 450',
  summary:
    'A chief of the age of the great tombs no longer lives in the middle of his village. He has cut himself off from it, on a square island faced with stones, behind a moat and two fences, with a great hall, raised stores and a well where rites were held. ' +
    'The same labour and the same stone facing went into the keyhole tombs. ' +
    'Such compounds were little understood until one was dug at Mitsudera in Gunma from 1981; the moat, fences, wells and posts are excavated fact, while the walls and roofs here follow the clay houses (haniwa) that were set up on tombs.',
  materials: ['heavy posts set in the ground', 'thatch', 'split boards', 'river cobbles', 'poles'],
  lookFor: [
    { label: 'Moat and stone-faced bank', note: 'The island’s edge is pitched with river stones, the same facing (fukiishi) that covers the tombs of these chiefs.', at: [8, -0.3, 19] },
    { label: 'Double palisade', note: 'A close-set outer line of stakes and a second fence inside it; the rows of holes are among the clearest things found in such sites.', at: [-9, 2.2, 17.4] },
    { label: 'Hip-and-gable roof of two parts', note: 'A steep gable with a long leaning ridge stands on a hipped skirt, as on haniwa houses; the logs across the ridge (katsuogi) marked rank.', at: [0, 8.5, -5] },
    { label: 'Well and water rites', note: 'A roofed well stands in its own fenced and cobbled plot; at Mitsudera miniature objects of soapstone had been left in such a place.', at: [-10, 2.7, 8.5] },
    { label: 'Raised stores', note: 'Board storehouses on posts with rat guards keep the chief’s rice, cloth and iron.', at: [10.5, 3.0, -12.4] },
  ],
  modelledOn:
    'The Mitsudera I site, Takasaki, Gunma (late fifth century), a square of 86 m within its moat, with a stone-faced bank and two or three lines of fence, here reduced to less than half in length. No compound of its completeness is known in Omi, so this one is an assumption for the district.',
  influences: ['kiln-and-stove'],
  build(b) {
    const post = P.hinokiAged, thatch = P.kayaThatch;
    pond(b, rect(-21.6, 21.6, -24.6, 24.6), { depth: 1.4, water: -0.62, slope: 1.6, islands: [rect(-IX, IX, -IZ, IZ)], color: P.soil });
    facing(b);
    flat(b, rect(-14.2, 14.2, -17, 17), 0.03, tint(P.earth, 0.11));
    bridge(b, [0, 17.9], [0, 24.9], { w: 2.4, color: P.sugiBoard, y: 0.14, down: 1.4, posts: 3 });

    // ---- the great hall: posts in the ground, wattle and board walls, a floor of boards one step up
    const W = 12.4, D = 9, wall = 2.7, z = -5;
    b.group({ at: [0, 0, z] }, () => {
      for (let i = 0; i <= 5; i++) for (const s of [-1, 1]) b.cyl(0.21, wall, post, { at: [-W / 2 + (W * i) / 5, 0, s * D / 2], segs: 7 });
      for (const k of [-1, 0, 1]) b.sym((s) => b.cyl(0.21, wall, post, { at: [s * W / 2, 0, k * 2.25], segs: 7 }));
      b.box(W, wall, D, P.tsuchikabe);
      b.box(W + 0.1, 1.15, D + 0.1, P.sugiBoard);
      const B = new Bag();
      for (let i = 1; i < 22; i++) for (const s of [-1, 1]) B.rect((u, y, q) => [u, y, s * (D / 2 + q)], -W / 2 + (W * i) / 22 - 0.03, -W / 2 + (W * i) / 22 + 0.03, 0, 1.15, 0.065);
      for (let i = 1; i < 16; i++) for (const s of [-1, 1]) B.rect((u, y, q) => [s * (W / 2 + q), y, u], -D / 2 + (D * i) / 16 - 0.03, -D / 2 + (D * i) / 16 + 0.03, 0, 1.15, 0.065);
      B.add(b, tint(P.sugiBoard, -0.12));
      b.sym((s) => b.log(0.15, W + 1, post, { at: [0, wall - 0.2, s * D / 2], segs: 6 }));
      // the doorway, with a hood on two posts and a step
      b.box(1.7, 2.05, 0.1, P.black, { at: [0, 0, D / 2 + 0.06], jitter: false });
      b.sym((s) => b.box(0.18, 2.2, 0.2, post, { at: [s * 0.95, 0, D / 2 + 0.1] }));
      b.box(2.3, 0.2, 0.24, post, { at: [0, 2.05, D / 2 + 0.1] });
      b.box(2.4, 0.18, 0.9, P.sugiBoard, { at: [0, 0, D / 2 + 0.6] });
      // windows propped open with a stick, as clay houses show them
      for (const x of [-4.4, 4.4]) {
        b.panel(1.1, 0.75, P.windowDark, { at: [x, 1.28, D / 2], facing: '+z', depth: 0.03 });
        b.beam([x, 2.05, D / 2 + 0.05], [x, 1.5, D / 2 + 0.65], 1.2, 0.05, P.sugiBoard);
      }
      skirt(b, [W / 2 + 0.95, 0, D / 2 + 0.95], [W / 2 - 1.4, 2.0, D / 2 - 1.9], 0.42, P.kayaThatchOld, [0, wall - 0.62, 0]);
      leaningThatch(b, W - 3.0, D - 3.8, 3.1, thatch, [0, wall + 1.55, 0], { over: 0.35, lean: 1.7, eave: 0.75, thick: 0.42, timber: post, billets: 6, finials: false });
    });

    // ---- raised stores behind and beside it
    const store = (x: number, zz: number, rotY: number) => b.group({ at: [x, 0, zz], rotY }, () => {
      b.raisedFloor(4.2, 3.2, 1.5, post, { xs: [-1.9, 0, 1.9], zs: [-1.4, 1.4], r: 0.13, guards: P.sugiBoard, ladder: { side: '+z', kind: 'ladder' } });
      b.box(3.7, 1.7, 2.7, P.sugiBoard, { at: [0, 1.5, 0] });
      for (const y of [1.95, 2.4, 2.85]) b.box(3.78, 0.05, 2.78, tint(P.sugiBoard, -0.12), { at: [0, y, 0] });
      b.box(0.75, 1.15, 0.08, P.black, { at: [0, 1.6, 1.36], jitter: false });
      leaningThatch(b, 3.7, 2.7, 1.9, thatch, [0, 3.2, 0], { over: 0.35, lean: 0.8, eave: 0.55, thick: 0.32, timber: post });
    });
    store(10.5, -12.4, 0);
    store(11.0, -5.2, -Math.PI / 2);
    // pit houses of the household's servants and craftsmen
    b.thatchRoof(5.6, 5.0, 3.7, P.kayaThatchOld, { form: 'tent', at: [10.2, 0, 4.2], thick: 0.32, bank: P.earth, door: { side: '-x' } });
    b.thatchRoof(4.8, 4.6, 3.3, P.kayaThatchOld, { form: 'tent', at: [10.4, 0, 11.6], thick: 0.32, bank: P.earth, door: { side: '-x' }, smoke: false });

    // ---- the well in its own cobbled and fenced plot, with a stone channel running from it
    flat(b, oval(-10, 8.5, 3.0, 3.4, 10, 4), 0.06, mix(P.fukiishi, P.earth, 0.25));
    well(b, -10, 8.5, { roof: P.sugiBoard, curb: P.sugiBoard });
    b.box(0.6, 0.1, 5.6, P.fukiishi, { at: [-7.9, 0, 3.4] });
    b.box(0.3, 0.12, 5.4, P.water, { at: [-7.9, 0, 3.4], mat: 'glass', jitter: false });
    palisade(b, [[[-13.4, 5], [-6.6, 5]], [[-6.6, 5], [-6.6, 7]], [[-6.6, 10], [-6.6, 12.2]], [[-6.6, 12.2], [-13.4, 12.2]], [[-13.4, 12.2], [-13.4, 5]]], { h: 1.2, every: 0.75, r: 0.07, rails: [0.8], color: P.sugiBoard, seed: 8 });
    const R = rng(4);
    b.loose(() => { for (let i = 0; i < 6; i++) b.lathe([[0.05, 0], [0.16, 0.15], [0.1, 0.3], [0.14, 0.38]], P.haniwa, { at: [-8 - R() * 1.2, 0.05, 10.2 + R() * 1.2], segs: 6 }); });

    // ---- the two fences
    const ring = (x: number, zz: number, g: number): [Pt, Pt][] => [[[-x, zz], [-g, zz]], [[g, zz], [x, zz]], [[x, zz], [x, -zz]], [[x, -zz], [-x, -zz]], [[-x, -zz], [-x, zz]]];
    palisade(b, ring(15.0, 17.6, 1.7), { h: 2.2, every: 0.78, r: 0.13, rails: [0.6, 1.6], color: post, seed: 2, pointed: true });
    boardFence(b, ring(13.7, 16.2, 1.7), 1.6, P.sugiBoard, { every: 2.6, cap: false, panel: P.wattle });
    b.sym((s) => b.cyl(0.2, 3.3, post, { at: [s * 1.7, 0, 17.6], segs: 7 }));
    b.log(0.13, 4.6, post, { at: [0, 2.95, 17.6], segs: 6 });
    b.box(4.6, 0.12, 1.3, P.sugiBoard, { at: [0, 3.2, 17.6] });
    b.tree(6, { at: [-10.6, 0, -11.5], color: P.leafDark });
    b.tree(4.6, { at: [-11, 0, -4] });

    b.collider(12.8, 9.4, { at: [0, 0, z] });
    b.collider(4, 4, { at: [10.5, 0, -12.4] });
    b.collider(4, 4, { at: [11, 0, -5.2] });
    b.collider(5, 5, { at: [10.2, 0, 4.2] });
    b.collider(4.6, 4.6, { at: [10.4, 0, 11.6] });
    b.collider(1.6, 1.6, { at: [-10, 0, 8.5] });
    for (const s of [-1, 1]) {
      b.collider(1.8, 35.6, { at: [s * 14.4, 0, 0] });
      b.collider(13.4, 1.8, { at: [s * 8.5, 0, 16.9] });
    }
    b.collider(30, 1.8, { at: [0, 0, -16.9] });
  },
};
