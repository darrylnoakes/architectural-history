import { P, donkey, mix, pithos, tint, type BuildingDef } from '@ah/kit';
import { BOULDER, CONGLOMERATE, Mesh, Q, RING, SHADE, TERRACE, TOP, along, boulders, bx, foot, ground, hole, knollH, megaron, mudBlock, pot, solid, way } from './shared';

const Y = TERRACE;
/** The gate wall: x, its front, level of the threshold. */
const G0 = -3, G1 = 4.5, GZ = 7, GY = 1.2, GH = 7.4;

export const greatCitadel: BuildingDef = {
  id: 'great-citadel',
  name: 'Lions over the gate',
  style: 'Mycenaean, late palace period',
  date: 'about 1250 BC',
  summary:
    'The ring has been carried forward and given a gate to be looked at. Four blocks of conglomerate frame it, and the lintel alone weighs many tonnes. Over it the courses step inwards and leave an empty triangle, so that the wall does not rest on the middle of the lintel, and a thin carved slab closes the gap. ' +
    'Whoever comes up walks into a narrow court with a bastion on his right, the side on which a man with a shield on his left arm is open. ' +
    'Inside the wall there is a store gallery roofed with stones that lean together: the builders had no true arch. ' +
    'Such work must have needed hundreds of people for years. Clay tablets from the palace of Pylos list groups of women and children who lived on rations, and other people under a word for slave or servant.',
  materials: ['limestone boulders', 'conglomerate, sawn and hammered into blocks', 'grey limestone for the slab over the gate', 'sun-dried brick, timber and clay', 'painted lime plaster'],
  lookFor: [
    { label: 'Four-block gate', note: 'A threshold, two uprights and a lintel, each a single stone. The opening is about 3.1 metres high, as at Mycenae.', at: [0.75, 4.2, 7.4] },
    { label: 'Relieving triangle', note: 'The empty space over the lintel, closed by a slab. At Mycenae two lions, or lionesses, stand on it beside a column; here they are two plain blocks. Their heads were separate pieces and are lost.', at: [0.75, 6.6, 7.6] },
    { label: 'Bastion', note: 'It stands on the attacker’s right, and from its top he could be reached on his unshielded side.', at: [8, 6.4, 17] },
    { label: 'Corbelled gallery', note: 'A passage in the thickness of the wall, its courses stepping in to a point. Looked at closely, the outer face is left off to show it. Those of Tiryns are taken to be stores.', at: [18.4, 3.4, -5.4] },
    { label: 'Stair to the water', note: 'A pointed opening in the left-hand wall. At Mycenae and Tiryns such passages lead down to water outside the walls, in case of siege.', at: [-14.7, 5.4, -0.6] },
  ],
  modelledOn:
    'The Lion Gate of Mycenae, about 1250 BC, its opening and lintel at full size: the lintel there is about 4.5 metres long. The court in front, about 15 by 7 metres, is shortened, and so is the bastion. The gallery follows those in the south and east walls of Tiryns, with one passage and without their side chambers. Midea, dug from 1983 by Paul Åström and Katie Demakopoulou, has gates of the same time. The whole ring is far smaller than any of the three.',
  influences: ['hittite-gates', 'minoan-court'],
  build(b) {
    const open = b.cutaway, stucco = tint(P.stucco, 0.0), mud = tint(P.mudPlaster, 0.04), earth = tint(P.rendzinaSoil, -0.01), cg = CONGLOMERATE;
    ground(b, -23, 23, -20, 20, (x, z) => (x > 13.5 && z < 3 && z > -14 ? 0 : x > -3.5 && x < 5 && z > -1 ? (z > 5 ? 0 : Math.min(Y, 2.8 - z * 0.38)) : knollH((u) => (u < -3 ? 11.5 : u < 11 ? 3 : 1))(x, z)), mix(P.summerGrass, P.rendzinaSoil, 0.45), tint(P.bathaScrub, 0.03), 2);
    foot(b, [[11.4, 6.5], ...RING, [-10, 14.6], [-3.2, 14.6]]);
    // ---- sides and back stand as they did. The right-hand side has been rebuilt round a gallery
    for (let i = 1; i + 1 < RING.length; i++) {
      if (i === 2) continue;
      boulders(b, RING[i], RING[i + 1], 5, TOP, { seed: 23 + i });
    }
    // the back wall, and the way to the water on the inner side of the left-hand one
    boulders(b, RING[2], RING[3], 5, TOP, { seed: 25 });
    b.cyclopean(5, TOP - Y - 0.05, 0, BOULDER, { at: [-14.92, Y, -0.6], facing: '+x', stone: 1.3, course: 0.8, stones: 24, seed: 44, openings: [{ w: 1.5, h: 2.7, shape: 'corbel', color: SHADE, reveal: 0.02 }], ...Q });
    // ---- the gallery wall: x 14 to 19.5, z -12.6 to 1.6
    const z0 = -12.6, z1 = 1.6, zc = (z0 + z1) / 2, L = z1 - z0, gx = 17, gy = 1.1;
    bx(b, 14, 19.5, 0, gy, z0, z1, BOULDER);
    bx(b, 14, 15, gy, TOP, z0, z1, BOULDER);
    b.corbelVault(1.9, L - 3, 3.7, BOULDER, { at: [gx, gy, zc], t: 1.05, over: 0.5, back: 'wall', cut: open ? '+x' : undefined, steps: 6, inside: tint(BOULDER, -0.04), ...Q });
    bx(b, 15, open ? 17.6 : 19.5, gy + 4.2, TOP, z0, z1, BOULDER);
    for (const z of [z0, z1 - 1.5]) bx(b, 15, 19.5, gy, TOP, z, z + 1.5, BOULDER);
    if (open) {
      // the stub of the outer face
      b.cyclopean(L, gy + 0.3, 0.8, BOULDER, { at: [19.1, 0, zc], rotY: Math.PI / 2, only: ['+z'], stones: 22, stone: 1.75, course: 1.2, seed: 24, ...Q });
      for (const [z, k] of [[-10, 0], [-7.6, 0.4], [-5.3, 1], [-3, 0.2]] as const) b.loose(() => { pithos(b, [16.7, gy + 0.05, z], k, { h: 1.3 }); });
      b.light([17.4, gy, -1.2], 2.4, 0xff9a4a);
    } else {
      bx(b, 18.8, 19.5, gy, TOP, z0, z1, BOULDER);
      along(b, RING[0], RING[1], 0, (l) => b.cyclopean(l + 0.4, TOP, 0, BOULDER, { stone: 2.1, course: 1.45, stones: 25, seed: 24, ...Q }));
    }
    b.box(0.75, 0.95, L, tint(P.mudbrick, 0.04), { at: [open ? 17.2 : 18.75, TOP - 0.03, zc], ...Q });
    solid(b, RING[0], RING[1], 5.5);
    // ---- the new front. Left of the court, and its return towards the gate in sawn blocks
    boulders(b, RING[5], [-10, 14.6], 5, TOP, { seed: 31 });
    boulders(b, [-10, 14.6], [-3, 14.6], 5, TOP + 0.4, { seed: 32, stones: 24, end: -0.1 });
    bx(b, -8, -3.02, 0, TOP + 0.4, 5, 9.8, BOULDER);
    b.cyclopean(14.6 - GZ + 0.4, TOP + 0.36, 0, cg, { at: [-2.99, 0, (14.6 + GZ) / 2 + 0.2], facing: '+x', manner: 'coursed', stones: 40, seed: 5, ...Q });
    b.collider(5, 10, { at: [-5.5, 0, 9.6] });
    // the bastion
    b.cyclopean(6.6, TOP + 1.2, 14, cg, { at: [8, 0, 10.4], manner: 'coursed', stone: 1.9, course: 0.95, only: ['+z', '-x', '+x'], stones: 110, seed: 6, ...Q });
    b.collider(6.6, 14, { at: [8, 0, 10.4] });
    const pc = tint(P.mudbrick, 0.04), pt = TOP + 1.2;
    bx(b, 4.75, 11.25, pt - 0.03, pt + 0.9, 16.6, 17.35, pc);
    bx(b, 4.75, 5.5, pt - 0.03, pt + 0.9, 3.5, 16.6, pc);
    bx(b, 10.5, 11.25, pt - 0.03, pt + 0.9, 3.5, 16.6, pc);
    // from the bastion back to the old line
    boulders(b, [11.2, 6.6], RING[0], 5, TOP, { seed: 33, stones: 20 });
    // the gate
    const gw = G1 - G0, gc = (G0 + G1) / 2;
    b.cyclopean(gw + 0.3, GH, 2.6, cg, {
      at: [gc, GY, GZ - 1.3], manner: 'coursed', course: 0.9, stones: 60, seed: 7, only: ['+z', '-z'], ...Q,
      openings: [{ side: '+z', w: 2.8, h: 3.1, through: true, color: null, jambs: true, lintel: { h: 1, over: 0.85, color: tint(cg, 0.04) }, relief: { h: 2.7, fill: tint(BOULDER, 0.1) } }],
    });
    bx(b, G0, G1, 0, GY + 0.03, GZ - 2.7, GZ + 0.1, tint(cg, -0.03));
    b.collider(2.5, 2.6, { at: [G0 + 1.1, 0, GZ - 1.3] });
    b.collider(2.5, 2.6, { at: [G1 - 1.1, 0, GZ - 1.3] });
    // a column between two leaning blocks: no carved animals
    {
      const y = GY + 4.12, z = GZ + 0.02, lc = tint(BOULDER, 0.16), M = new Mesh();
      bx(b, gc - 0.62, gc + 0.62, y, y + 0.28, z, z + 0.2, lc);
      b.cyl(0.13, 1.25, lc, { at: [gc, y + 0.28, z + 0.1], rTop: 0.18, segs: 7, ...Q });
      bx(b, gc - 0.28, gc + 0.28, y + 1.53, y + 1.72, z, z + 0.22, lc);
      for (const s of [-1, 1]) {
        const p = (x: number, h: number, e: number): [number, number, number] => [gc + s * x, y + h, z + e];
        const pts: [number, number][] = [[1.36, 0], [0.98, 0], [0.24, 0.98], [0.32, 1.42], [0.56, 1.36]];
        for (let i = 1; i + 1 < pts.length; i++) {
          const [a, c, d] = [pts[0], pts[i], pts[i + 1]];
          if (s > 0) M.tri(p(a[0], a[1], 0.18), p(d[0], d[1], 0.18), p(c[0], c[1], 0.18)); else M.tri(p(a[0], a[1], 0.18), p(c[0], c[1], 0.18), p(d[0], d[1], 0.18));
        }
      }
      M.add(b, lc);
    }
    b.sym((s) => b.box(1.3, 3, 0.12, P.oakDark, { at: [gc + s * 1.32, GY, GZ - 2.9], rotY: s * 1.35, ...Q }));
    way(b, [[0.75, 0.05, 20], [0.75, 0.5, 14], [0.75, GY + 0.06, GZ], [0.75, GY + 0.08, 4.4], [0.2, Y + 0.02, -0.4], [-1, Y + 0.08, -2]], 3, earth, { sides: 0 });
    // ---- the palace, larger, plastered and painted
    bx(b, -13, 13.2, Y - 0.05, Y + 0.06, -13.8, -1, earth);
    megaron(b, -2.4, -13.4, -2, Y + 0.7, 7.6, 4.5, stucco, { hearth: 1.5, band: P.frescoRed });
    mudBlock(b, -12.8, -6.6, -12.8, -4.8, Y, 3.2, mud, { doors: [-11, -8.2] });
    mudBlock(b, -12.6, -8, -12.6, -8, Y + 3.5, 2.6, stucco, { band: P.egyptianBlue });
    mudBlock(b, 1.9, 7.2, -13.2, -7, Y, 3.4, stucco, { doors: [4.4], band: P.frescoRed });
    mudBlock(b, 2.2, 6.8, -13, -9.4, Y + 3.7, 2.6, mud, {});
    mudBlock(b, 7.8, 12.8, -12.8, -5, Y, 3, tint(mud, -0.03), { doors: [9.2, 11.6] });
    for (const x of [-11.6, -9.4]) hole(b, x, Y + 4.7, 0.7, 0.8, -8, SHADE, P.cedarBeam);
    for (const x of [3.4, 5.6]) hole(b, x, Y + 4.9, 0.7, 0.8, -9.4, SHADE, P.cedarBeam);
    for (const [x, z] of [[8.2, -4.4], [8.9, -4.2], [12.3, -4.3], [-12.4, -4]] as const) pot(b, [x, Y + 0.06, z], 0.38);
    donkey(b, [-9.4, Y, -1.4], 1.2, { panniers: true });
    b.light([-2.4, Y + 0.8, -9.4], 4, 0xff9a4a);
    b.deck(26, 13, Y + 0.06, { at: [0, 0, -7.4] });
    b.collider(7.6, 11.6, { at: [-2.4, 0, -7.7] });
    b.collider(6.2, 8, { at: [-9.7, 0, -8.8] });
    b.collider(5.3, 6.2, { at: [4.55, 0, -10.1] });
    b.collider(5, 7.8, { at: [10.3, 0, -8.9] });
  },
};
