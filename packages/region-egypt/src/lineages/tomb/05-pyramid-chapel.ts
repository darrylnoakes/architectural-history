import { P, batterTop, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Bag, Paint, archFlat, block, boxes, jar, oilLamp, pit, type Bx } from './shared';

/** A round-topped painted slab, facing +z. */
function stela(b: Builder, x: number, z: number, w: number, h: number): void {
  const S = new Bag(), C = new Paint(), f = (u: number, y: number, v: number): [number, number, number] => [x + u, y, z + v];
  b.extrude([[-w / 2, 0], [w / 2, 0], ...Array.from({ length: 7 }, (_, i) => [(Math.cos((i / 6) * Math.PI) * w) / 2, h - w / 2 + (Math.sin((i / 6) * Math.PI) * w) / 2] as [number, number])], 0.18, P.thebanLimestone, { at: [x, 0, z] });
  archFlat(C.of(P.reliefYellow), f, 0, h * 0.6, w * 0.78, h * 0.34, 0.1);
  C.of(P.egyptianBlue).flat(-w * 0.28, -w * 0.06, h * 0.62, h * 0.82, 0.105, f);
  C.of(P.reliefRed).flat(w * 0.06, w * 0.26, h * 0.62, h * 0.78, 0.105, f);
  for (let i = 0; i < 5; i++) for (let k = 0; k < 4; k++) S.flat(-w * 0.38 + k * w * 0.2, -w * 0.38 + k * w * 0.2 + w * (0.08 + 0.05 * ((i + k) % 3)), h * (0.08 + i * 0.1), h * (0.13 + i * 0.1), 0.1, f);
  C.put(b);
  S.put(b, P.egyptianBlue);
}

export const pyramidChapel: BuildingDef = {
  id: 'pyramid-chapel',
  name: 'Chapel under a small pyramid',
  style: 'New Kingdom (Ramesside)',
  date: 'c. 1250 BC',
  summary:
    'Kings had given up pyramids and were buried in hidden tombs in a desert valley, and by now anyone who could pay for the bricks might have a pyramid of his own. ' +
    'A gate like a little temple pylon leads into a walled court. At the back is a whitewashed chapel where the family brought food on feast days, and on its roof stands a steep pyramid with a limestone point to catch the first sun. ' +
    'The coffins lie at the bottom of the shaft in the court. Poorer neighbours made do with the same thing smaller.',
  materials: ['mud brick', 'mud plaster and limewash', 'limestone for slabs, door frame and point', 'mineral paints'],
  modelledOn:
    'The tombs of the royal craftsmen at Deir el-Medina at Thebes, some 60 km from here, excavated by Bernard Bruyère between 1922 and 1951, and those at Dra Abu el-Naga near by. Their pyramids are mostly rebuilt or known from their stumps and from tomb paintings that show them whole. No such chapel is known on this bend: this is what a well-to-do family might have copied.',
  lookFor: [
    { label: 'Brick pyramid', note: 'About as high as it is wide, far steeper than the great royal ones, and hollow or filled with rubble. It was a sign of the sun, to which the dead hoped to rise.', at: [1.2, 5.4, -3.0] },
    { label: 'Pyramidion', note: 'The point is a single block of limestone. Many survive in museums, long after the bricks beneath them fell.', at: [0, 8.7, -4.85] },
    { label: 'Little pylon', note: 'Two leaning towers and a gate, borrowed from temples: the chapel was the dead man’s own temple.', at: [2.6, 2.8, 14.25] },
    { label: 'Painted slabs (stelae)', note: 'Round-topped stones on either side of the door, with a picture above and lines of prayer below; here the lines are plain strokes.', at: [-2.45, 1.3, -1.0] },
    { label: 'Shaft', note: 'Coffins of several generations went down by rope. The shaft was filled with chippings after each burial and dug out for the next.', at: [0, 0.2, 5.6] },
  ],
  build(b) {
    const wash = P.limewashNile, mud = P.mudPlasterNile;
    const leaves = [P.egyptianBlue, wash, P.reliefRed, wash];

    // ---- the main tomb: pylon, court, chapel, pyramid
    b.pylon(9.6, 4.0, 1.4, wash, { at: [0, 0, 13.6], gate: { w: 1.3, h: 2.2 }, torus: false, slots: false });
    b.box(9.3, 0.08, 13.6, tint(mud, 0.03), { at: [0, 0, 6.2] });
    const Wl = new Bag();
    for (const s of [1, -1]) block(Wl, [s * 4.6 - 0.32, s * 4.6 + 0.32, -1.0, 13.1], 0, 2.2, [0.05, 0.05, 0, 0]);
    Wl.put(b, wash);
    pit(b, [0, 5.4], 1.3, 2.1, 3.4, { wall: tint(P.mudBrickEgypt, 0.02), floor: tint(P.desertGravel, -0.12), apron: tint(mud, -0.02), lift: 0.16 });
    // a kerb of stones, the poles and rope for letting down, and the slab that will close it
    boxes(b, [[-0.8, 0.14, 5.4, 0.28, 0.16, 2.6], [0.8, 0.14, 5.4, 0.28, 0.16, 2.6], [0, 0.14, 6.6, 1.35, 0.16, 0.28], [0, 0.14, 4.2, 1.35, 0.16, 0.28]], P.thebanLimestone);
    b.loose(() => {
      b.beam([-1.3, 0.38, 5.1], [1.3, 0.38, 5.1], 0.13, 0.13, P.palmLog);
      b.beam([-1.3, 0.38, 5.9], [1.3, 0.38, 5.9], 0.13, 0.13, P.palmLog);
      b.beam([0.1, 0.4, 5.1], [0.1, -3.2, 5.2], 0.04, 0.04, P.reedMat);
    });
    b.box(1.5, 0.14, 0.95, P.thebanLimestone, { at: [2.9, 0.14, 6.6], rotY: 0.3 });

    // the chapel: a vaulted room in a plain leaning block, a porch of two papyrus columns before it
    const cw = 7.6, ch = 3.1, cd = 7.6, cz = -5.0, o = { batter: 0.04, cavetto: 0.42 };
    b.batterWall(cw, ch, cd, wash, { at: [0, 0, cz], ...o, leaves, cavettoOnly: ['+z'], door: { w: 1.1, h: 2.1, color: tint(P.reliefRed, -0.18), frame: P.thebanLimestone, reveal: 0.7 }, bands: [{ y: 2.72, h: 0.16, color: P.reliefRed, sides: ['+z', '+x', '-x'] }] });
    b.egyptColumn(0.24, 2.55, wash, { at: [0, 0.08, 0.7], xs: [-3.0, 3.0], form: 'papyrus-bud', capColor: P.reliefGreen, bands: [P.reliefRed, P.egyptianBlue, P.reliefYellow] });
    boxes(b, [[0, 2.63, 0.7, 7.5, 0.3, 0.5]], wash);
    for (let i = 0; i < 9; i++) b.log(0.08, 2.4, P.palmLog, { at: [-3.4 + i * 0.85, 2.93, -0.1], axis: 'z', segs: 5 });
    b.box(7.7, 0.14, 2.3, mud, { at: [0, 3.08, -0.05] });
    stela(b, -2.45, -0.98, 1.0, 1.9);
    stela(b, 2.45, -0.98, 1.0, 1.9);
    const top = batterTop(cw, ch, cd, o);
    b.box(6.4, 0.3, 6.4, wash, { at: [0, top.y - 0.02, cz - 0.1] });
    b.egyptPyramid(5.8, 5.4, wash, { at: [0, top.y + 0.26, cz - 0.1], capstone: P.thebanLimestone, capH: 0.17, niche: P.egyptianBlue });
    // the offering table before the door, jars, a tub with a small tree
    boxes(b, [[0, 0.08, 1.7, 1.0, 0.42, 0.65]], P.silsilaSandstone);
    const J = new Bag();
    for (const [x, z] of [[-1.0, 1.5], [-1.35, 1.75], [1.0, 1.55], [3.8, 11.6], [3.4, 11.9], [3.75, 12.2]]) jar(J, 0.18, 0.62, [x, 0.08, z]);
    b.loose(() => J.put(b, P.terracotta));
    for (const x of [-3.4, 3.4]) {
      b.lasting(() => {
        b.cyl(0.5, 0.35, P.nileMud, { at: [x, 0.05, 2.7], segs: 8, rTop: 0.55 });
        b.cyl(0.06, 1.0, P.bark, { at: [x, 0.35, 2.7], segs: 5 });
        b.blob(0.62, P.papyrusGreen, { at: [x, 1.65, 2.7], stretch: [1, 1.1, 1] });
      });
    }
    oilLamp(b, [0, 0.5, 1.7], 3.4);

    // ---- two poorer ones beside it: a vaulted room, a scrap of court, a pyramid as high as a man
    const small = (x: number, z: number, k: number, plaster: number) => {
      const w = 3.6 * k, d = 3.6 * k, h = 1.9 * k;
      b.batterWall(w, h, d, plaster, { at: [x, 0, z], batter: 0.05, door: { w: 0.75, h: 1.45 * k, frame: tint(plaster, 0.04), cavetto: false } });
      b.egyptPyramid(w * 0.82, 2.7 * k, plaster, { at: [x, h, z], niche: tint(plaster, -0.35), capstone: k > 0.95 ? P.thebanLimestone : undefined });
      const zf = z + d / 2, L: Bx[] = [[x - w / 2, 0, zf + 1.5, 0.32, 0.95, 3.2], [x + w / 2, 0, zf + 1.5, 0.32, 0.95, 3.2], [x - w * 0.32, 0, zf + 3.1, w * 0.4, 0.95, 0.32], [x + w * 0.32, 0, zf + 3.1, w * 0.4, 0.95, 0.32]];
      boxes(b, L, tint(plaster, -0.02));
      boxes(b, [[x, 0, zf + 0.7, 0.5, 0.25, 0.4]], P.thebanLimestone);
      b.collider(w, d, { at: [x, 0, z] });
      for (const [lx, , lz, lw, , ld] of L) b.collider(lw, ld, { at: [lx, 0, lz] });
    };
    small(11.4, -3.4, 1.05, tint(wash, -0.05));
    small(-11.6, -6.2, 0.92, mud);
    // graves of the household with a vault of bricks over them
    for (const [x, z, r] of [[-12.6, 5.6, 0.1], [-9.6, 6.8, -0.08], [11.0, 8.2, 0.05], [13.6, 7.6, -0.1], [-6.4, -13.6, 0], [7.2, -13.2, 0.1]]) b.brickVault(1.1, 2.3, 0.5, tint(P.mudBrickEgypt, 0.04), { at: [x, 0, z], rotY: r, walls: 0.25, front: 'wall', profile: 'round', low: true });

    b.collider(cw, cd, { at: [0, 0, cz] });
    b.sym((s) => { b.collider(0.64, 14.1, { at: [s * 4.6, 0, 6.05] }); b.collider(4.1, 1.4, { at: [s * 2.75, 0, 13.6] }); });
    b.collider(1.9, 2.7, { at: [0, 0, 5.4] });
  },
};
