import { P, datePalm, flagMast, mix, sycamoreFig, tint, type BuildingDef } from '@ah/kit';
import { Village, relief } from './shared';

export const brickShrine: BuildingDef = {
  id: 'brick-shrine',
  name: 'Town shrine of mud brick',
  style: 'Early Dynastic and Old Kingdom provincial',
  date: 'c. 2900 BC',
  summary:
    'While kings raise pyramids near Memphis, the god of a country town lives in three small rooms of mud brick. ' +
    'The chapel stands on a bed of clean sand inside a plain yard wall; only the door frame is stone. ' +
    'It is patched and rebuilt on the same spot for some nine hundred years, and people bury their worn-out gifts under the floor: little animals and figures of glazed ware. ' +
    'Compared with the shrine of reeds the walls are solid, but the poles with streamers and the mat patterns on the front are still there.',
  materials: ['sun-dried mud brick', 'mud plaster and limewash', 'palm logs', 'clean sand', 'limestone for the door frame'],
  modelledOn:
    'The type is best known from the shrine of the goddess Satet at Elephantine, a few brick rooms wedged between granite boulders and rebuilt for centuries, excavated by a German team from 1969. This one stands on open ground, so its plan is a free version. The royal slab follows the decrees of Pepi II found at Koptos in 1910 and 1911.',
  revisions: [
    {
      year: -2300,
      note: 'About 2300 BC the king takes notice. A slab of limestone by the door carries his decree: the shrine’s people and fields are free from taxes and forced work. Several such decrees of Pepi II were found at Koptos. The front of the chapel has a stone facing.',
    },
  ],
  lookFor: [
    { label: 'Three rooms', note: 'A front room for gifts and, behind it, a small dark one for the image with a store at its side. Nobody but the priests goes in.', at: [0, 4.0, -7.2] },
    { label: 'Bed of clean sand', note: 'Sand from the desert keeps the holy ground apart from the town’s mud. Later temples were still founded on a layer of it.', at: [6.6, 0.4, -1.5] },
    { label: 'Stone door frame', note: 'The one piece of stone in the building. For three thousand years stone was for gods, the dead and door frames.', at: [0, 2.9, -2.7] },
    { label: 'Offering table', note: 'Bread, beer and meat are set before the god each day, and afterwards the priests eat them.', at: [0, 1.0, 1.7] },
    { label: 'Granary', note: 'A round silo filled through a hatch near the top. A shrine lived on the grain of its own fields.', at: [-9.6, 3.0, 5.2] },
  ],
  build(b) {
    const V = new Village(b), mud = P.mudPlasterNile, lime = P.limewashNile, late = b.since(-2300);
    // ---- the yard wall, 26 x 32 m, soft-topped, with a gap for the gate
    const X = 13, Z0 = -17, Z1 = 14, h = 2.3;
    b.sym((s) => {
      b.batterWall(Z1 - Z0, h, 1.0, mud, { at: [s * X, 0, (Z0 + Z1) / 2], rotY: Math.PI / 2, batter: 0.05, top: 0.2 });
      b.batterWall(X - 0.9, h, 1.0, mud, { at: [s * (X + 1.9) / 2, 0, Z1], batter: 0.05, top: 0.2 });
      b.batterWall(1.3, 3.1, 1.5, lime, { at: [s * 1.75, 0, Z1], batter: 0.05 });
    });
    b.batterWall(X * 2 + 1, h, 1.0, mud, { at: [0, 0, Z0], batter: 0.05, top: 0.2 });
    b.box(4.8, 0.3, 1.2, P.palmLog, { at: [0, 3.1, Z1] });
    // ---- the bed of clean sand
    b.batterWall(16.5, 0.35, 19.5, mix(P.desertSand, P.gypsumWhite, 0.45), { at: [0, 0, -5.4], batter: 0.8 });
    // ---- the chapel: a front room, and two smaller and lower ones behind
    const y = 0.35, W = 8.4, H = 3.6, zf = -3.2;
    b.batterWall(W, H, 4.6, lime, { at: [0, y, zf - 2.3], batter: 0.05, door: { w: 1.1, h: 2.1, frame: P.thebanLimestone, color: P.cedarMast, cavetto: false, reveal: 0.6 } });
    b.mudRoof(W - 0.36, 4.24, mud, { at: [0, y + H, zf - 2.3], parapet: 0.45, spacing: 0.9 });
    b.batterWall(4.4, 2.9, 4.2, mud, { at: [-1.5, y, zf - 6.6], batter: 0.05 });
    b.mudRoof(4.1, 4, mud, { at: [-1.5, y + 2.9, zf - 6.6], parapet: 0.3, spacing: 1.1, only: ['-x', '-z'] });
    b.batterWall(3.2, 2.6, 3.8, mud, { at: [2.4, y, zf - 6.4], batter: 0.05 });
    b.mudRoof(2.95, 3.6, mud, { at: [2.4, y + 2.6, zf - 6.4], parapet: 0.3, spacing: 1.1, only: ['+x'] });
    // the pattern of hung mats, now painted on plaster
    b.sym((s) => relief(b, (x, v, o) => [s * 2.6 + x, y + v, zf - 0.05 * v + o], 2.1, 0.7, 2.9, 3, 7, [P.reliefRed, tint(P.reedMat, 0.02), P.reliefYellow, tint(P.reedMat, 0.02), P.reliefGreen], 0.03, 0.015));
    // ---- two poles with streamers, the offering table and jars
    b.sym((s) => flagMast(b, 7.4, [s * 2.1, 0.2, -1.9], { r: 0.1, color: P.palmLog, pennants: [P.reliefRed, P.linenSail], len: 1.4 }));
    b.box(1.5, 0.55, 0.9, P.thebanLimestone, { at: [0, 0.3, 1.7] });
    b.box(1.8, 0.14, 1.15, tint(P.thebanLimestone, 0.03), { at: [0, 0.85, 1.7] });
    b.loose(() => {
      for (const x of [-0.5, -0.1, 0.4]) b.cyl(0.12, 0.24, P.terracotta, { at: [x, 0.99, 1.7], rTop: 0.16, segs: 6 });
    });
    // ---- the priest's house against the wall, a yard with an oven, and two silos
    V.room(-9.9, 0, -10.6, 4.6, 6.4, 2.7, Math.PI / 2, mud, { win: 1 }).room(-10.2, 0, -5.2, 4, 3.8, 2.3, Math.PI / 2, mud, { win: 0 });
    V.oven(-11, 0, -1.9, Math.PI / 2, 0.65).stack(-10.8, 0, 0.2).stack(9.8, 0, 12.2, 1.4);
    V.put();
    b.silo(1.35, 3.2, mud, { at: [-10.1, 0, 4.4], rotY: 1.2 });
    b.silo(1.15, 2.7, tint(mud, -0.02), { at: [-10.3, 0, 7.6], rotY: 1.5 });
    b.loose(() => {
      for (let i = 0; i < 4; i++) b.lathe([[0.12, 0], [0.3, 0.35], [0.26, 0.65], [0.16, 0.8]], P.terracotta, { at: [10.8, 0, -8 + i * 0.75], segs: 7 });
    });
    sycamoreFig(b, 7.4, [8.6, 0, 6.8], { seed: 3 });
    datePalm(b, 8.5, [9.2, 0, -12.6], { seed: 5 });
    // ---- night
    b.loose(() => b.box(0.22, 0.2, 0.22, P.reliefYellow, { at: [0, 0.99, 1.95], glow: true, jitter: false }));
    b.light([0, 0.4, 2], 3.6, 0xffb066);
    // ---- the king's favour, about 2300 BC
    if (late) {
      const s = P.thebanLimestone;
      b.sym((k) => b.box(0.5, 3.45, 0.24, s, { at: [k * 4.0, y, zf - 0.02], jitter: false }));
      b.cavetto(W + 0.1, 0.6, s, { at: [0, y + H, zf - 0.1], jitter: false });
      b.lasting(() => b.batterWall(1.5, 2.3, 0.4, tint(s, 0.02), { at: [5.2, 0.35, -0.9], batter: { front: 0.03 }, jitter: false }));
      b.lasting(() => {
        for (let i = 0; i < 6; i++) b.box(1.15 - (i === 5 ? 0.4 : 0), 0.09, 0.03, tint(s, -0.2), { at: [5.2 - (i === 5 ? 0.2 : 0), 0.85 + i * 0.26, -0.66 - (0.5 + i * 0.26) * 0.03], jitter: false });
      });
    }
    // ---- walkers
    b.sym((s) => b.collider(1, Z1 - Z0, { at: [s * X, 0, (Z0 + Z1) / 2] }).collider(X - 1, 1.4, { at: [s * (X + 1) / 2, 0, Z1] }));
    b.collider(27, 1, { at: [0, 0, Z0] }).collider(W, 9.6, { at: [0, 0, zf - 4.8] }).collider(4.8, 9.6, { at: [-9.9, 0, -8.6] }).collider(2.8, 6, { at: [-10.2, 0, 6] });
  },
};
