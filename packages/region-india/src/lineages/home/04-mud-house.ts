import { P, charpoy, cow, mix, neem, tint, type BuildingDef } from '@ah/kit';
import { Q, SHADE, battered, bx, doorSide, dungCakes, firewood, flats, flight, floors, leaves, nicheLamp, oneOf, opening, patches, pot, trait } from './shared';

/** c. 650 to 1600: the mud house of a town that had shrunk on to its own mounds. */
export const mudHouse: BuildingDef = {
  id: 'mud-house',
  name: 'Mud house with a flat roof',
  style: 'Medieval vernacular of the Doab',
  date: 'c. 650',
  summary:
    'After about 600 the town seems to have been much smaller than before, and many families lived among the grass-grown mounds of the old one. They built thick walls of mud on a footing of old bricks dug from the ruins, and laid a flat roof of earth on branches and beams. ' +
    'Rooms and a lean-to stand round a yard where the cooking, the grinding and the animals are. ' +
    'Such a house melts a little in every monsoon and is plastered again each year, and it changed so slowly that one drawing has to serve for some nine centuries. Few houses of these years have been excavated here: the brick footings are known from Sonkh, and the rest is taken from mud houses of the region in later times.',
  materials: ['mud and chopped straw', 'reused ancient bricks', 'branches and beams', 'beaten earth', 'cow dung plaster'],
  lookFor: [
    { label: 'Old bricks', note: 'The lowest courses are ancient bricks gathered from the mounds, to keep the mud wall out of the wet. Poor walls of reused Kushan brick were found at Sonkh, in levels of the Gupta age.', at: [2.75, 0.3, 6.1] },
    { label: 'Earth roof', note: 'Beams, then branches, then a hand’s depth of beaten earth. The beam ends show in the wall. The roof is a second yard, for drying grain and for sleeping on hot nights.', at: [0.4, 3.05, 3.4] },
    { label: 'Clay spout', note: 'A long pottery pipe throws the rain clear, because a wall of mud washes away if water runs down it.', at: [-0.4, 2.35, 6.35] },
    { label: 'Platform at the door', note: 'A raised seat of mud (chabutra), half in the house and half in the lane, where neighbours sit in the evening.', at: [-0.7, 0.5, 6.8] },
    { label: 'Grain jar', note: 'A bin of unfired clay as tall as a man holds the year’s grain.', at: [0, 1.6, -3.3] },
  ],
  modelledOn: 'Generic: no complete house of these centuries is known here.',
  revisions: [
    { year: 1400, note: 'By the fifteenth century the better mud houses may have had a coat of lime on the front and a small arched niche for a lamp by the door. Lime plaster and the pointed arch had come into ordinary use with the building of the sultans of Delhi.' },
  ],
  build(b) {
    const s = doorSide(b);
    const w = oneOf(b, 'width', [7.0, 8.0, 9, 9]);
    const X = w / 2;
    const mud = oneOf(b, 'mud', [P.mudWall, P.gobarPlaster, tint(P.mudWall, 0.05), mix(P.mudWall, P.ochreWash, 0.25)]);
    const plan = Math.floor(trait(b, 'plan') * 3); // what stands behind the front range
    const upper = trait(b, 'upper') < 0.35; // a single room on the roof
    const old = P.kushanBrick;
    const top = tint(mud, 0.05);
    const F = 6, h = 2.75;

    /** A block of thick mud walls with an earth roof: footing, battered walls, beam ends on the +z or -z face, a low edge. */
    const block = (x0: number, x1: number, z0: number, z1: number, y: number, hh: number, face: 1 | -1) => {
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, bw = x1 - x0, d = z1 - z0;
      battered(b, bw, hh, d, 0.1, mud, [cx, y, cz]);
      const e = 0.09;
      bx(b, x0 + e - 0.05, x1 - e + 0.05, y + hh, y + hh + 0.3, z0 + e - 0.05, z0 + e + 0.2, top);
      bx(b, x0 + e - 0.05, x1 - e + 0.05, y + hh, y + hh + 0.3, z1 - e - 0.2, z1 - e + 0.05, top);
      bx(b, x0 + e - 0.05, x0 + e + 0.2, y + hh, y + hh + 0.26, z0, z1, top);
      bx(b, x1 - e - 0.2, x1 - e + 0.05, y + hh, y + hh + 0.26, z0, z1, top);
      floors(b, [[x0 + 0.1, x1 - 0.1, z0 + 0.1, z1 - 0.1]], y + hh + 0.05, P.dungFloor);
      const n = Math.round(bw / 1.05);
      const zf = face > 0 ? z1 - 0.08 : z0 + 0.08;
      for (let i = 0; i < n; i++) b.cyl(0.075, 0.34, P.oakDark, { at: [x0 + ((i + 0.5) * bw) / n, y + hh - 0.24, zf + face * -0.12], rot: [(face * Math.PI) / 2, 0, 0], segs: 5, ...Q });
    };
    const footing = (x: number, z: number, len: number, f: '+z' | '-z' | '+x' | '-x') => {
      const r: [number, number, number, number][] = [], r2: typeof r = [];
      for (let j = 0; j < 3; j++) for (let i = 0; i < Math.floor(len / 0.62); i++) ((i * 7 + j * 3) % 4 ? r : r2).push([-len / 2 + 0.35 + i * 0.62 + (j % 2) * 0.2 - 0.05, 0.03 + j * 0.15, 0.5 + ((i * 5 + j) % 3) * 0.04, 0.12]);
      flats(b, r, old, [x, 0, z], f, 0.02);
      flats(b, r2, tint(old, -0.07), [x, 0, z], f, 0.02);
    };

    // ---- the front range, with its door, a blank wall and one small opening
    block(-X, X, 1.9, F, 0, h, 1);
    footing(0, F, w - 0.1, '+z');
    footing(X, 3.95, 3.9, '+x');
    footing(-X, 3.95, 3.9, '-x');
    const dx = s * (X - (w > 8 ? 2.1 : 1.7));
    const zf = F - 0.03;
    b.box(1.35, 0.14, 0.34, P.oakDark, { at: [dx, 1.95, zf], ...Q });
    for (const k of [-0.55, 0.55]) b.box(0.13, 1.95, 0.26, P.oakDark, { at: [dx + k, 0, zf], ...Q });
    leaves(b, 1.0, 1.95, P.oak, [dx, 0, zf + 0.02], '+z');
    flats(b, [[0, 0, 0.42, 0.34]], SHADE, [-s * (X - 1.4), 1.6, zf], '+z', 0.03);
    flats(b, [[0, 0, 0.05, 0.34]], P.oakDark, [-s * (X - 1.4), 1.6, zf], '+z', 0.045);
    // the platform along the front, the spout
    const p0 = s > 0 ? -X + 0.1 : dx + 0.9, p1 = s > 0 ? dx - 0.9 : X - 0.1;
    battered(b, p1 - p0, 0.5, 1.15, 0.06, tint(mud, 0.03), [(p0 + p1) / 2, 0, F + 0.55]);
    floors(b, [[p0 + 0.08, p1 - 0.08, F, F + 1.06]], 0.515, P.dungFloor);
    b.beam([-s * 0.4, h - 0.12, F - 0.2], [-s * 0.4, h - 0.3, F + 0.75], 0.17, 0.12, P.terracotta, Q);

    // ---- behind it, the yard and what stands in it
    const yard = tint(P.dungFloor, 0.04);
    floors(b, [[-X + 0.2, X - 0.2, -7.8, 1.9]], 0.03, yard);
    opening(b, 1.0, 1.95, 'flat', SHADE, [dx, 0, 1.94], '-z', 0.05);
    opening(b, 0.85, 1.8, 'flat', P.oak, [-s * 1.3, 0, 1.94], '-z', 0.05);
    const wallH = 1.7;
    const side = (k: 1 | -1, z0: number, z1: number) => {
      battered(b, 0.42, wallH, z1 - z0, 0.05, mud, [k * (X - 0.21), 0, (z0 + z1) / 2]);
      footing(k * X, (z0 + z1) / 2, z1 - z0, k > 0 ? '+x' : '-x');
    };
    if (plan === 0) {
      // a second range across the back
      block(-X, X, -7.9, -4.6, 0, 2.5, 1);
      footing(0, -7.9, w - 0.1, '-z');
      side(1, -4.6, 1.95);
      side(-1, -4.6, 1.95);
      for (const x of [-1.5, 1.7]) opening(b, 0.85, 1.75, 'flat', x > 0 ? P.oak : SHADE, [x, 0, -4.65], '+z', 0.05);
    } else {
      // one range down the side of the yard away from the door
      const x0 = s > 0 ? -X : X - 2.9, x1 = s > 0 ? -X + 2.9 : X;
      const z1 = plan === 1 ? 1.95 : -2.4;
      block(x0, x1, -7.9, z1, 0, 2.45, -1);
      footing(-s * X, (z1 - 7.9) / 2, z1 + 7.9, s > 0 ? '-x' : '+x');
      side(s, -7.9, 1.95);
      if (plan === 2) side(s > 0 ? -1 : 1, -2.4, 1.95);
      const back0 = s > 0 ? x1 : -X, back1 = s > 0 ? X : x0;
      battered(b, back1 - back0, wallH, 0.42, 0.05, mud, [(back0 + back1) / 2, 0, -7.69]);
      footing((back0 + back1) / 2, -7.9, back1 - back0, '-z');
      for (const z of plan === 1 ? [-5.6, -1.8] : [-5.4]) opening(b, 0.85, 1.75, 'flat', z < -4 ? P.oak : SHADE, [s > 0 ? x1 - 0.04 : x0 + 0.04, 0, z], s > 0 ? '+x' : '-x', 0.05);
    }
    // the lean-to of thatch, for cooking and for the calf
    const lx = s * (X - 1.5), lz = plan === 0 ? -1.2 : -5.2;
    for (const z of [-1.3, 1.3]) for (const k of [1, -1]) b.cyl(0.06, k > 0 ? 1.95 : 1.55, P.oakDark, { at: [lx + s * k * 0.95, 0, lz + z], segs: 4, ...Q });
    b.extrude([[-1.25, 1.5], [1.25, 2.0], [1.25, 2.22], [-1.25, 1.74]], 3.1, oneOf(b, 'lean', [P.thatch, P.thatchOld]), { at: [lx, 0, lz], rotY: s > 0 ? 0 : Math.PI });
    b.box(0.7, 0.32, 0.55, tint(mud, -0.06), { at: [lx, 0, lz + 0.9], ...Q });
    b.loose(() => {
      b.box(0.22, 0.05, 0.22, P.windowLit, { at: [lx, 0.32, lz + 0.9], ...Q });
      b.light([lx - s * 0.3, 0, lz + 0.9], 2.2, 0xff8a3c);
    });
    // the grain jar, a smaller one, the water pots
    b.loose(() => b.lathe([[0.42, 0], [0.62, 0.55], [0.58, 1.25], [0.34, 1.55], [0.36, 1.66], [0, 1.72]], tint(P.gobarPlaster, 0.05), { at: [0.2, 0, -1.5 + (plan === 0 ? -2.3 : 0)], segs: 9, ...Q }));
    b.loose(() => {
      if (plan === 0) b.lathe([[0.3, 0], [0.45, 0.4], [0.4, 0.9], [0, 1.15]], tint(P.gobarPlaster, -0.02), { at: [-s * 0.9, 0, -3.9], segs: 8, ...Q });
    });
    pot(b, [-s * 0.6, 0, 1.4], 0.25, P.terracotta);
    pot(b, [-s * 0.05, 0, 1.45], 0.22, tint(P.terracotta, -0.05));

    // ---- the roof: an outside stair or ladder, an upper room, bedding, grain
    if (upper) {
      const ux = -s * (X - 1.75);
      block(ux - 1.55, ux + 1.55, 2.2, 5.0, h + 0.05, 2.0, 1);
      leaves(b, 0.8, 1.6, P.oak, [ux + s * 1.5, h + 0.06, 3.6], s > 0 ? '+x' : '-x', 0.03);
    } else {
      b.loose(() => b.box(1.7, 0.05, 1.3, oneOf(b, 'dry', [P.wheatRipe, P.mustardField, P.khaprail]), { at: [-s * 1.4, h + 0.05, 4.3], ...Q }));
      if (trait(b, 'bed') < 0.6) charpoy(b, [-s * 2.6, h + 0.05, 3.3], 0.15);
    }
    flight(b, 0.75, h + 0.05, 2.7, 10, tint(mud, 0.02), [s * 0.35, 0, -0.85], Math.PI);

    // ---- at the door: a cow, a stack of fuel, or a tree
    const at = oneOf(b, 'lane', ['cow', 'fuel', 'bed', 'cow']);
    if (at === 'cow') cow(b, [-s * 1.6, 0, F + 2.1], s * (Math.PI / 2), { lying: trait(b, 'lie') < 0.6 });
    if (at === 'fuel') firewood(b, [-s * (X - 1.4), 0.5, F + 0.5], 0.05);
    if (at === 'bed') charpoy(b, [-s * 1.9, 0, F + 1.9], 0.1);
    if (plan === 2) neem(b, 5.6, [-s * (X - 1.9), 0, -0.4], { seed: b.seed });
    else dungCakes(b, 7, 3, [s * X, 0.75, 4.2], s > 0 ? '+x' : '-x');

    // ---- 1400: lime on the front, and an arched niche for a lamp
    // a lamp in the wall by the door: a square recess at first, an arched niche after 1400
    const lampX = dx - s * 1.15;
    if (b.since(1400)) nicheLamp(b, [lampX, 1.25, zf + 0.05], '+z');
    else {
      flats(b, [[0, 0, 0.26, 0.28]], SHADE, [lampX, 1.25, zf], '+z', 0.05);
      b.loose(() => {
        flats(b, [[0, 0.04, 0.07, 0.1]], P.windowLit, [lampX, 1.25, zf], '+z', 0.07);
        b.light([lampX, 0, zf + 0.65], 1.8, 0xff9a48);
      });
    }
    if (b.since(1400)) {
      const lime = tint(P.limewashOld, 0.02);
      // the face is battered, so the coat follows its slope
      b.extrude([[0.0, 0.5], [0.05, 0.5], [-0.04, h - 0.28], [-0.09, h - 0.28]], w - 0.16, lime, { at: [0, 0, F - 0.02], rotY: -Math.PI / 2, ...Q });
      b.box(1.5, 0.16, 0.4, P.oakDark, { at: [dx, 1.95, zf], ...Q });
      leaves(b, 1.0, 1.95, P.oak, [dx, 0, zf + 0.06], '+z');
      flats(b, [[0, 0, 0.42, 0.34]], SHADE, [-s * (X - 1.4), 1.6, zf], '+z', 0.07);
      patches(b, [[-1.6, 0.75], [1.9, 0.7]], mud, [0, 0, zf + 0.03], '+z', 0.7, 0.03);
    }

    b.collider(w, F - 1.9, { at: [0, 0, 3.95] });
    b.collider(w, 0.4, { at: [0, 0, -7.7] });
    if (plan === 0) b.collider(w, 3.3, { at: [0, 0, -6.25] });
    else b.collider(2.9, plan === 1 ? 9.8 : 5.5, { at: [-s * (X - 1.45), 0, plan === 1 ? -3 : -5.15] });
    b.sym((k) => b.collider(0.45, 9.8, { at: [k * (X - 0.2), 0, -3] }));
  },
};
