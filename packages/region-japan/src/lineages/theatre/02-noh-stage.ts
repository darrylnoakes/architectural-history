import { P, pine, stoneLantern, tint, type BuildingDef, type CurvedRoofOpts } from '@ah/kit';
import { prism, sitter } from './shared';

/*
 * A Noh stage of the shrine, laid out as the form had settled by about 1600: the square stage with its
 * gable to the audience, the musicians' floor and pine board behind it, the chorus strip on the right, the
 * bridgeway running back at an angle to the mirror room, gravel all round and the lord's seat opposite.
 */

const SX = 3.2; // centre of the stage
const SZ = -3.2;
const H = 2.75; // half its side: three ken of about 1.8 m
const FL = 0.9;
const BEAM = 4.1;
const BACK = 2.7; // depth of the musicians' floor

// the bridgeway: from the left end of the musicians' floor to the mirror room
const B0: [number, number] = [SX - H, SZ - H - 1.35];
const B1: [number, number] = [-8.3, -9.9];

export const nohStage: BuildingDef = {
  id: 'noh-stage',
  name: 'Noh stage',
  style: 'Noh stage of the early Edo form',
  date: 'c. 1610',
  summary:
    'By about 1600 the stage for Noh had taken the form it still has: a square of polished cypress, open on three sides, under a roof like a shrine hall, with a pine painted on the back boards and a railed bridgeway leading off to the room where the actors put on their masks. ' +
    'Noh was the official entertainment of the warrior class, and lords kept actors as they kept falconers; the common people saw it at shrines, on days like this one. ' +
    'Compared with the platform that stood here before, everything now has a fixed place: actor, chorus, musicians and lord. It belongs to the shrine, which is why it outlived the castle palace and its stage.',
  materials: ['cypress, unpainted', 'split shingles', 'white gravel', 'earthenware jars', 'silk curtain'],
  modelledOn:
    'The plan follows the standard early Edo stage; the oldest dated one, of 1581, is at Nishi Hongan-ji in Kyoto. The shingle roof and fittings look to the stage built in 1800 in the palace of Hikone castle, Shiga, which was moved away after the palace was pulled down, returned in 1987 and is now in the castle museum. ' +
    'Under that one, excavation found a large plaster-lined hollow for the sound; the jars shown here are the commoner device, found under some other stages.',
  lookFor: [
    { label: 'Pine board (kagami-ita)', note: 'The only scenery: an old pine painted on the boards behind the musicians, whatever the play.', at: [SX - 0.9, 2.7, SZ - H - BACK + 0.35] },
    { label: 'Bridgeway (hashigakari)', note: 'The actor’s way on and off, railed and roofed, set at an angle so that a slow entrance can be seen for its whole length.', at: [-4.0, 1.5, -7.2] },
    { label: 'Three pines', note: 'Young pines beside the bridgeway, smaller towards the far end so that it seems longer; the actor takes his marks from them.', at: [-2.0, 2.2, -5.7] },
    { label: 'Hip-and-gable shingle roof', note: 'Thin split shingles under a gable turned to the audience: the roof of a shrine hall, kept when stages went indoors in the nineteenth century.', at: [SX, 6.0, SZ + H + 0.8] },
    { label: 'Jars under the floor', note: 'Big jars set mouth upwards in the hollow below the boards are there to give body to the stamping of the actor’s feet.', at: [SX + H + 0.3, 0.45, SZ + 0.6] },
  ],
  build(b) {
    const timber = b.pick([P.hinokiAged, mixAged(0.03), P.hinokiAged]);
    const floorC = P.hinoki;
    const shingle = tint(P.kokera, b.range(-0.04, 0.02));
    const roof: CurvedRoofOpts = { form: 'xieshan', edge: 0.16, sag: 0.28, upturn: 0.12, sweep: 1, hips: false, ridgeEnds: 'oni', ridgeForm: 'noshi', ridgeColor: P.ibushiTileOld };

    // ---- white gravel round the stage and along the bridgeway, edged with stone
    prism(b, [[-8.4, -13.0], [8.6, -13.0], [8.6, 5.0], [-2.6, 5.0], [-8.4, -3.4]], 0, 0.05, P.rakedGravel, { jitter: false });
    for (const [p, q] of [[[8.6, -13.0], [8.6, 5.0]], [[8.6, 5.0], [-2.6, 5.0]], [[-2.6, 5.0], [-8.4, -3.4]], [[-8.4, -3.4], [-8.4, -7.6]]] as [number, number][][]) {
      b.beam([p[0], 0.06, p[1]], [q[0], 0.06, q[1]], 0.22, 0.14, P.ishigaki);
    }

    // ---- the stage: floor on posts, open below so that the jars are seen
    b.group({ at: [SX, 0, SZ] }, () => {
      // floors: the square, the musicians' floor behind, the chorus strip on the right
      b.box(H * 2, 0.14, H * 2, floorC, { at: [0, FL - 0.14, 0], jitter: false });
      b.box(H * 2, 0.14, BACK, tint(floorC, -0.05), { at: [0, FL - 0.14, -H - BACK / 2], jitter: false });
      b.box(1.0, 0.12, H * 2 + 0.6, tint(floorC, -0.07), { at: [H + 0.5, FL - 0.14, -0.3], jitter: false });
      for (const z of [H, -H]) b.box(H * 2 + 0.1, 0.24, 0.14, timber, { at: [0, FL - 0.36, z] });
      for (const x of [H, -H]) b.box(0.14, 0.24, H * 2, timber, { at: [x, FL - 0.36, 0] });
      for (const x of [-H, 0, H]) for (const z of [H, 0, -H]) if (x || z) b.box(0.18, FL - 0.14, 0.18, timber, { at: [x, 0.05, z] });
      for (const x of [-H + 0.1, H - 0.1]) b.box(0.18, FL - 0.14, 0.18, timber, { at: [x, 0.05, -H - BACK + 0.1] });
      for (const z of [-2.8, 0, 2.2]) b.box(0.12, FL - 0.14, 0.12, timber, { at: [H + 0.92, 0.05, z] });
      b.deck(H * 2, H * 2, FL, { at: [SX, 0, SZ] });
      // the jars
      for (const [x, z] of [[-1.4, 1.5], [1.5, 1.4], [0, 0.2], [-1.5, -1.3], [1.6, -1.2]]) {
        b.lathe([[0.2, 0], [0.42, 0.28], [0.36, 0.5], [0.24, 0.56], [0.3, 0.62]], P.terracotta, { at: [x, 0.05, z], segs: 7 });
      }
      // the four pillars and the beams
      for (const x of [-H, H]) for (const z of [-H, H]) b.box(0.22, BEAM - FL, 0.22, timber, { at: [x, FL, z] });
      for (const z of [-H, H]) b.box(H * 2 + 0.9, 0.3, 0.2, timber, { at: [0, BEAM - 0.1, z] });
      for (const x of [-H, H]) b.box(0.2, 0.3, H * 2 + 0.9, timber, { at: [x, BEAM - 0.1, 0] });
      b.box(H * 2, 0.16, 0.16, timber, { at: [0, BEAM - 0.75, -H] });
      b.curvedRoof(H * 2, H * 2, 2.9, shingle, {
        at: [0, BEAM + 0.2, 0], ...roof, ridge: 'z', overhang: 1.5, drop: 0.5, gableAt: 0.24, verge: 0.7,
        soffit: timber, rafters: 0.55, barge: timber, gableGrid: timber, wall: P.shikkui,
      });
      // the lower roof over the musicians, and the boards that close the back with the painted pine
      b.eaveSkirt(H * 2 + 0.2, H * 2, BACK + 0.8, 1.0, shingle, { at: [0, 3.05, 0], only: ['-z'], sag: 0.15, edge: 0.14, soffit: timber });
      const zb = -H - BACK;
      b.box(H * 2, 2.5, 0.1, tint(P.hinoki, 0.02), { at: [0, FL, zb], jitter: false });
      for (const x of [-H, H]) b.box(0.18, 2.55, 0.18, timber, { at: [x, FL, zb] });
      b.box(0.08, 2.4, BACK, timber, { at: [H, FL, -H - BACK / 2] });
      b.box(1.0, 1.5, 0.06, tint(P.leafDark, 0.05), { at: [H - 0.7, FL, zb + 0.08], jitter: false }); // bamboo, by the stage hands' low door
      paintedPine(zb + 0.07);
      // the rail of the chorus strip, and the three small steps in front
      b.beam([H + 0.95, FL + 0.45, -3.2], [H + 0.95, FL + 0.45, 2.4], 0.07, 0.07, timber);
      for (const z of [-3.2, -1.4, 0.5, 2.4]) b.box(0.08, 0.6, 0.08, timber, { at: [H + 0.95, FL - 0.05, z] });
      b.stairs(1.0, FL - 0.1, 0.9, 3, timber, { at: [0, 0.05, H + 0.5] });
      // the players: an actor in a stiff robe, four musicians, a chorus of six
      b.group({ at: [-0.6, FL, 0.6], rotY: 0.5 }, () => {
        b.cone(0.5, 1.35, P.cladYellow, { segs: 6 });
        b.box(1.25, 0.5, 0.2, P.bengara, { at: [0, 0.78, 0] });
        b.blob(0.15, P.whiteRender, { at: [0, 1.42, 0.05], detail: 0, jitter: false });
        b.blob(0.18, P.black, { at: [0, 1.5, -0.08], detail: 0, jitter: false });
        b.box(0.35, 0.03, 0.25, P.gold, { at: [0.75, 0.95, 0.2], jitter: false });
      });
      for (const x of [-1.5, -0.6, 0.3, 1.3]) sitter(b, [x, FL, -H - 0.9], P.norenIndigo, 0.95);
      for (let i = 0; i < 5; i++) sitter(b, [H + 0.35, FL, -1.9 + i * 0.85], P.black, 0.95);
    });

    // ---- the bridgeway
    const len = Math.hypot(B0[0] - B1[0], B0[1] - B1[1]);
    const ang = -Math.asin((B0[1] - B1[1]) / len);
    b.group({ at: [(B0[0] + B1[0]) / 2, 0, (B0[1] + B1[1]) / 2], rotY: ang }, () => {
      const w = 2.0;
      b.box(len + 0.3, 0.14, w, floorC, { at: [0, FL - 0.14, 0], jitter: false });
      for (let i = 0; i < 4; i++) {
        const x = -len / 2 + 0.15 + (i * (len - 0.3)) / 3;
        for (const z of [-w / 2 + 0.08, w / 2 - 0.08]) b.box(0.15, 3.2, 0.15, timber, { at: [x, 0.05, z] });
      }
      for (const z of [-w / 2 + 0.08, w / 2 - 0.08]) {
        b.box(len, 0.18, 0.13, timber, { at: [0, 3.1, z] });
        for (const y of [FL + 0.3, FL + 0.6]) b.box(len, 0.07, 0.07, timber, { at: [0, y, z] });
        for (let i = 0; i < 7; i++) b.box(0.07, 0.6, 0.07, timber, { at: [-len / 2 + 0.6 + (i * (len - 1.2)) / 6, FL, z] });
      }
      b.gable(len + 0.2, w, 0.75, shingle, { at: [0, 3.25, 0], overhang: 0.45, thick: 0.12, wall: timber });
      b.box(len, 0.16, 0.22, P.ibushiTileOld, { at: [0, 4.1, 0] });
      // the boarded wall behind it
      b.box(len, 1.75, 0.05, tint(P.sugiBoard, 0.06), { at: [0, FL + 0.6, -w / 2 + 0.06] });
      // the three pines, tallest nearest the stage
      for (const [t, h] of [[0.3, 2.3], [0.02, 1.95], [-0.27, 1.6]] as const) pine(b, h, [len * t, 0.05, w / 2 + 0.75], { seed: 3, lean: 0.12, pads: 3 });
      // the lift-up curtain at the mirror room: five colours
      const cs = [P.norenIndigo, P.shikkui, P.cladYellow, P.shuNuri, P.leafDark];
      cs.forEach((c, i) => b.box(0.05, 1.95, 0.32, c, { at: [-len / 2 + 0.05, FL, -0.64 + i * 0.32], jitter: false }));
    });

    // ---- the mirror room and dressing room
    b.group({ at: [-10.7, 0, -10.3] }, () => {
      b.box(5.0, 3.4, 4.6, P.shikkui, { at: [0, 0.3, 0] });
      b.box(5.2, 0.4, 4.8, P.ishigaki);
      b.box(5.08, 1.1, 4.68, P.sugiBoard, { at: [0, 0.4, 0] });
      for (const x of [-2.5, 0, 2.5]) for (const z of [-2.3, 2.3]) b.box(0.18, 3.35, 0.18, timber, { at: [x, 0.35, z] });
      b.curvedRoof(5.0, 4.6, 2.0, shingle, { at: [0, 3.7, 0], ...roof, ridge: 'x', overhang: 0.95, drop: 0.3, gableAt: 0.3, verge: 0.45, barge: timber, wall: P.shikkui });
      b.lattice(1.6, 0.9, timber, { at: [-1.2, 1.7, 2.3], facing: '+z', preset: 'shoji', cells: [4, 3] });
      b.panel(0.95, 1.8, P.sugiBoard, { at: [1.3, 0.4, 2.36], facing: '+z' });
      b.lattice(1.6, 0.9, timber, { at: [0, 1.7, -2.3], facing: '-z', preset: 'shoji', cells: [4, 3] });
      b.box(1.3, 0.25, 0.6, P.ishigaki, { at: [1.3, 0, 2.75] });
    });

    // ---- the lord's seat, across the gravel and facing the stage: a matted dais with folding screens
    //      behind it, inside a low curtain on stakes, so that nothing hides the stage from the street side
    b.group({ at: [SX, 0, 9.6] }, () => {
      b.raisedFloor(5.6, 2.8, 0.5, timber, { square: true, r: 0.08, xs: [-2.7, 0, 2.7], zs: [-1.3, 1.3] });
      b.box(5.4, 0.05, 2.6, P.tatami, { at: [0, 0.5, 0], jitter: false });
      b.loose(() => { for (let i = 0; i < 6; i++) b.box(0.62, 1.3, 0.05, P.gold, { at: [-1.5 + i * 0.6, 0.55, 0.95], rotY: i % 2 ? 0.3 : -0.3, jitter: false }); });
      sitter(b, [0, 0.55, 0.1], P.shikkuiAged);
      for (const x of [-1.9, 1.9]) sitter(b, [x, 0.55, 0.0], P.norenBrown);
      b.loose(() => {
        const cloth = P.norenIndigo;
        const run = (x0: number, z0: number, x1: number, z1: number, n: number) => {
          b.beam([x0, 1.05, z0], [x1, 1.05, z1], 0.04, 1.0, cloth, { jitter: false });
          b.beam([x0, 1.34, z0], [x1, 1.34, z1], 0.06, 0.12, P.shikkui, { jitter: false });
          for (let i = 0; i <= n; i++) b.cyl(0.05, 1.75, timber, { at: [x0 + ((x1 - x0) * i) / n, 0, z0 + ((z1 - z0) * i) / n], segs: 4 });
        };
        run(-4.0, 2.7, -0.8, 2.7, 2);
        run(0.8, 2.7, 4.0, 2.7, 2);
        run(-4.0, 2.7, -4.0, -0.6, 2);
        run(4.0, 2.7, 4.0, -0.6, 2);
        for (const x of [-2.4, 2.4]) b.panel(0.55, 0.55, P.shikkui, { at: [x, 0.6, 2.73], shape: 'circle', depth: 0.02 });
      });
    });

    // ---- a fence of split bamboo round the back and side of the precinct
    for (const [x0, z0, x1, z1] of [[-14.2, -13.6, 14.0, -13.6], [14.0, -13.6, 14.0, 5.0]] as const) {
      b.beam([x0, 0.7, z0], [x1, 0.7, z1], 0.08, 1.2, tint(P.sugiBoard, 0.03));
      b.beam([x0, 1.36, z0], [x1, 1.36, z1], 0.2, 0.1, timber);
      for (let i = 0; i <= 7; i++) b.box(0.13, 1.45, 0.13, timber, { at: [x0 + ((x1 - x0) * i) / 7, 0, z0 + ((z1 - z0) * i) / 7] });
    }

    // ---- townspeople on mats at the side, lanterns, trees behind
    b.loose(() => { b.box(4.6, 0.04, 3.4, P.tatami, { at: [-6.2, 0, 4.0], rotY: 0.42, jitter: false }); });
    for (const [x, z] of [[-7.4, 3.9], [-6.4, 3.2], [-5.3, 2.8], [-6.9, 5.0], [-5.8, 4.6], [-4.9, 4.0]]) sitter(b, [x, 0.04, z], b.pick([P.norenIndigo, P.norenBrown, tint(P.sugiBoard, -0.08)]));
    stoneLantern(b, 'kasuga', [-2.4, 0, 8.6], { lit: true });
    stoneLantern(b, 'kasuga', [9.8, 0, 6.6], { lit: true });
    b.tree(8, { kind: 'conifer', at: [-4.4, 0, -11.9], color: P.leafDark });
    b.tree(10, { kind: 'conifer', at: [11.4, 0, -11.0], color: P.leafDark });
    b.tree(9, { kind: 'conifer', at: [-12.2, 0, 0.2], color: P.leafDark });
    pine(b, 4.6, [11.6, 0, 1.4], { seed: 5, rotY: 2.6 });

    b.collider(6.6, 8.4, { at: [SX + 0.4, 0, SZ - 1.3] });
    b.collider(5.0, 4.6, { at: [-10.7, 0, -10.3] });
    b.collider(len, 2.0, { at: [(B0[0] + B1[0]) / 2, 0, (B0[1] + B1[1]) / 2], rotY: ang });
    b.collider(5.6, 2.8, { at: [SX, 0, 9.6] });

    function mixAged(t: number): number {
      return tint(P.hinokiAged, t);
    }

    /** The old pine on the back boards: a leaning trunk and flat clouds of green, painted on. */
    function paintedPine(z: number): void {
      const bark = tint(P.bark, -0.02);
      const seg = (x0: number, y0: number, x1: number, y1: number, w: number) => b.beam([x0, y0, z], [x1, y1, z], 0.02, w, bark, { jitter: false });
      seg(0.5, FL + 0.05, 0.15, FL + 0.95, 0.3);
      seg(0.15, FL + 0.95, -0.55, FL + 1.45, 0.24);
      seg(-0.55, FL + 1.45, -0.3, FL + 2.1, 0.17);
      seg(0.15, FL + 0.95, 1.1, FL + 1.35, 0.15);
      for (const [x, y, w] of [[-0.3, 2.05, 1.5], [-1.35, 1.6, 1.5], [1.15, 1.45, 1.4], [0.35, 1.5, 0.9], [-1.0, 1.05, 0.9]] as const) {
        const pts: [number, number][] = [];
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * Math.PI * 2;
          pts.push([Math.cos(a) * w * 0.5, Math.sin(a) * w * 0.17]);
        }
        b.extrude(pts, 0.03, P.leafDark, { at: [x, FL + y, z + 0.02], jitter: false });
      }
    }
  },
};
