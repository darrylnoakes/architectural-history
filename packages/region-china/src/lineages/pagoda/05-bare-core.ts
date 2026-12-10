import { P, mix, type BuildingDef } from '@ah/kit';
import { CORE_TOP, FUJIE_W, STOREYS, TONE_BARE, Tri, brickCore, face, fujieBases, halfSide, polyLathe, socketPoints } from './shared';

const S = STOREYS;

export const bareCore: BuildingDef = {
  id: 'bare-core',
  name: 'Pagoda burnt to its brick core',
  style: 'Ming (the Song tower without its timber)',
  date: 'c. 1550',
  summary:
    'The same tower after fire has taken all its timber: the eaves, the balconies, the veranda and the roof are gone, and what is left is the brick core that always carried the load. ' +
    'Rows of square holes show where the joists of the balconies and the rafters of the eaves were set into the brick, grass and saplings root in the corbelled cornices, and the iron mast on top is bent. ' +
    'Leifeng Pagoda in Hangzhou lost its timber this way in the Jiajing reign (usually dated 1555, when Japanese pirates raided Hangzhou; tradition blames them for the fire), and the Yunyan Pagoda in Suzhou has stood bare for more than a century. With no money to rebuild the timber, a town lived with its pagoda like this, sometimes for hundreds of years.',
  materials: ['brick, the plaster weathered away', 'granite platform', 'iron'],
  modelledOn:
    'The bare cores of the Yunyan Pagoda, Suzhou (finished 961), with the columns, bracket sets and corbelled cornices of brick it still shows, and of Leifeng Pagoda, Hangzhou, as painted and photographed before it fell in 1924. ' +
    'Yunyan also leans, by about 3 degrees; this model is kept upright.',
  revisions: [
    {
      year: 1957,
      note: 'In 1956 and 1957 the tower was repaired to stop it cracking further, as the Yunyan Pagoda was in those years: iron hoops were bound round the storeys and the cracks grouted with cement. At Yunyan that work found a stone casket holding a box of sutras deposited in 961.',
    },
  ],
  lookFor: [
    { label: 'Brick core', note: 'The load-bearing octagon of brick, with its stair inside, which survives when the timber round it burns.', at: face(8, S[2].w, 0)(1.2, S[2].y0 + 1.8, 0.15) },
    { label: 'Joist holes', note: 'Rows of square sockets where the timber of the balconies and eaves was let into the brick.', at: face(8, S[2].w, 0)(0, S[2].yC + 0.3, 0.12) },
    { label: 'Corbelled brick cornice', note: 'Courses of brick stepping out one over another, with bracket sets drawn in brick beneath: the brick version of a timber eave.', at: face(8, S[3].w, 0)(0, S[3].yC - 0.2, 0.6) },
    { label: 'Bent mast', note: 'The iron mast of the spire, its rings fallen and its top bent over.', at: [0.6, CORE_TOP + 3.4, 0] },
    { label: 'Veranda column bases', note: 'The stone drums that carried the ring of veranda columns round the ground storey, now standing empty.', at: [0, 1.6, FUJIE_W / 2 + 0.6] },
  ],
  influences: ['stupa'],
  build(b) {
    brickCore(b, TONE_BARE);
    fujieBases(b, TONE_BARE.stone);

    // ---- the sockets of the burnt joists and rafters, on the balcony bands and under the cornices
    const holes = new Tri();
    for (const { f, x, y } of socketPoints()) {
      holes.quad(f(x - 0.12, y - 0.12, 0.02), f(x + 0.12, y - 0.12, 0.02), f(x + 0.12, y + 0.12, 0.02), f(x - 0.12, y + 0.12, 0.02));
    }
    holes.put(b, P.lacquerBlack, { jitter: false });

    // ---- the iron mast, its rings gone, bent over
    const iron = mix(P.iron, P.rust, 0.5);
    const y = CORE_TOP + 1.4;
    b.cyl(0.12, 2.0, iron, { at: [0, y, 0], segs: 5 });
    b.beam([0, y + 1.95, 0], [0.55, y + 3.1, 0.25], 0.16, 0.16, iron);
    b.beam([0.55, y + 3.1, 0.25], [1.25, y + 3.3, 0.55], 0.14, 0.14, iron);

    // ---- grass and saplings rooted in the cornices and on the cap
    const green = [P.leaf, P.leafDark, mix(P.leaf, P.grassDry, 0.4)];
    const spots: [number, number][] = [[1, 2], [2, 5], [3, 7], [4, 3], [5, 6], [6, 1], [0, 4], [2, 0]];
    for (const [i, k] of spots) {
      const s = S[i];
      const f = face(8, s.w, k);
      const x = (b.rand() - 0.5) * halfSide(8, s.w);
      b.blob(b.range(0.42, 0.7), b.pick(green), { at: f(x, s.yC + 0.2, 0.45), detail: 0, stretch: [1.3, 0.7, 1.3] });
    }
    b.blob(0.9, P.leafDark, { at: [0.9, CORE_TOP + 1.0, -1.1], detail: 0, stretch: [1, 1.2, 1] });
    b.cyl(0.06, 0.9, P.bark, { at: [0.8, CORE_TOP + 0.4, -1.0], segs: 4 });

    // ---- 1957: iron hoops bound round each storey
    if (b.since(1957)) {
      for (const s of S) {
        polyLathe(b, 8, [[s.w + 0.18, s.yW - 0.62], [s.w + 0.18, s.yW - 0.48]], P.iron, { jitter: false });
        if (s.i < S.length - 1) polyLathe(b, 8, [[s.w + 0.1, s.yC + 0.5], [s.w + 0.1, s.yC + 0.64]], P.iron, { jitter: false });
      }
    }
  },
};
