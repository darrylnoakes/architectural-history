import { P, mix, tint, type BuildingDef, type Vec3 } from '@ah/kit';
import { FL, Q, Tri, domed, drumFoot, pane, type Face } from './shared';

const STONE = mix(P.porosStone, P.limewash, 0.35), BLOCK = mix(P.marble, P.citadelStone, 0.45), BLUE = P.egyptianBlue, GREEN = tint(P.marbleGreen, 0.1), YEL = P.marbleYellow;

const face: Face = (b, w, h, at, facing, o) => {
  b.cloisonne(w, h, 0.65, STONE, {
    at, facing, only: ['+z'], stones: o.stones, seed: o.seed + 40, gable: o.gable, ...Q, course: 0.3, stone: 0.4,
    base: o.upper ? 0 : o.low ? h : 1.65, baseColor: BLOCK, crosses: false,
    dogtooth: o.low ? [] : o.upper ? [] : [h * 0.74],
    bowls: o.low ? undefined : o.upper ? [GREEN, YEL, BLUE] : w > 1.3 ? [BLUE, YEL, GREEN, YEL] : [GREEN], openings: o.openings,
  });
};

const X = 4.5, D = { z0: -5.2, zn: 3.1, z1: 6.4, zc: -0.95, a: 1.55, r: 1.6, dh: 2.45, hL: 4.5, hA: 6.8, g: 1.05 };

export const moerbekeChurch: BuildingDef = {
  id: 'moerbeke-church',
  name: 'A church between two rites',
  style: 'Byzantine church with Gothic details',
  date: 'about AD 1279',
  summary:
    'A Greek domed church built when a French prince ruled the land and a Latin archbishop sat at Corinth. The plan and the brickwork are local and very fine. The foot of the wall is made of huge ancient blocks, with ancient gravestones and inscriptions set in it. Under the altar is a small vaulted room. ' +
    'The village was called Merbaka, perhaps after William of Moerbeke, a Flemish friar who translated Aristotle and was archbishop of Corinth from 1277 or 1278 to 1286. Guy Sanders argued in 2015 that the old stones were chosen to recall the Council of Lyons of 1274, which tried to join the two churches and which Moerbeke attended. But a painted inscription found inside is reported to name a Greek family, the Kalligopouloi, as the founders in 1278 or 1279.',
  materials: ['ancient marble and limestone blocks', 'squared limestone framed in brick', 'marble columns', 'imported glazed bowls', 'clay tiles'],
  modelledOn:
    'The church of the Dormition at Merbaka, now Agia Triada, near Argos. The painted inscription, uncovered under later plaster and reported by Demetrios Athanasoulis, dates it to 1278 or 1279. Before that, dates from the late 12th century to about 1300 had been argued. The size here is approximate.',
  influences: ['frankish-gothic', 'constantinople-dome'],
  revisions: [
    { year: 1400, note: 'The walls inside are shown painted. The year is assumed. At Merbaka some paintings are as old as the church, and others near the altar are put in the early 15th century.' },
  ],
  lookFor: [
    { label: 'Ancient blocks', note: 'Very large stones from older buildings make the foot of the wall.', at: [-4.5, 1, 3] },
    { label: 'Gravestones in the wall', note: 'Old carved stones are set where they can be seen. Here they are plain shapes and strokes, not copies.', at: [-3.1, 1.2, 6.4] },
    { label: 'Paired columns', note: 'The posts of the apse window are twin small columns, a Gothic habit in a Greek wall.', at: [0, 2.8, -6.9] },
    { label: 'Glazed bowls', note: 'Bowls from southern Italy are among those set in the walls. They help to date the church. Their colours are simplified.', at: [-4.5, 4, -0.9] },
    { label: 'Room under the altar', note: 'One small vaulted room lies below. Its size here is assumed, and only the stair mouth and the top of the vault are shown.', at: [1.2, 0.4, -3.6] },
  ],
  build(b) {
    const old = b.since(1400);
    domed(b, {
      X, ...D, R: [1.6, 0.85], hR: 4.3, steps: 3, stepColor: BLOCK, face,
      inner: mix(P.limewashOld, P.stucco, 0.2), outer: STONE, paint: old, lights: 2,
      column: (x, z, h, i) => { b.orderColumn(0.22, h, i % 2 ? P.marble : mix(P.marble, P.slate, 0.2), { at: [x, FL, z], order: i % 2 ? 'corinthian' : 'ionic', detail: 'low', plinth: true, flutes: false, ...Q }); },
      door: { w: 1.25, h: 2.6, color: tint(P.oak, -0.12), frame: P.marble },
      apseWindow: (at, f, w, main) => {
        const y = 2, z = at[2] - 0.36;
        for (const s of main ? [1, -1] : [0]) pane(b, main ? 0.42 : 0.3, main ? 1.5 : 0.95, P.windowDark, [at[0] + s * 0.29, y, z], f);
        if (main) for (const s of [1, -1]) b.cyl(0.05, 1.3, P.marble, { at: [at[0] + s * 0.065, y, z - 0.03], segs: 6, ...Q });
      },
      drum: () => { b.tileDome(D.r, D.dh, STONE, { at: [0, drumFoot(D), D.zc], column: P.marble, eaves: 'arched', window: { w: 0.42, h: 1.65 }, finial: 'cross', finialColor: P.iron, ...Q }); },
    });
    // ---- ancient stones set in the walls: raised slabs with a few strokes, no real figures or letters
    const relief = (at: Vec3, rotY: number, w: number, h: number, kind: 0 | 1) => b.group({ at, rotY }, () => {
      b.box(w, h, 0.1, P.marble, { at: [0, 0, 0], ...Q });
      const T = new Tri(), q = (x0: number, x1: number, y0: number, y1: number) => T.quad([x0, y0, 0.06], [x1, y0, 0.06], [x1, y1, 0.06], [x0, y1, 0.06]);
      if (kind) for (let i = 0; i < 4; i++) q(-w * 0.4, w * (0.4 - 0.12 * (i % 2)), h * (0.18 + i * 0.18), h * (0.23 + i * 0.18));
      else { q(-w * 0.38, w * 0.38, h * 0.88, h * 0.94); for (const s of [1, -1]) { q(s * w * 0.2 - w * 0.1, s * w * 0.2 + w * 0.1, h * 0.1, h * 0.62); q(s * w * 0.2 - w * 0.05, s * w * 0.2 + w * 0.05, h * 0.65, h * 0.8); } }
      T.put(b, tint(P.marble, -0.16));
    });
    relief([-3.05, 0.75, D.z1 + 0.03], 0, 0.95, 0.72, 0);
    relief([-X - 0.03, 0.8, 4.6], -SOUTHA, 1.2, 0.6, 1);
    relief([-X - 0.03, 0.75, -3], -SOUTHA, 0.8, 0.8, 0);
    if (!b.cutaway) relief([3.05, 0.8, D.z1 + 0.03], 0, 1.1, 0.6, 1);
    // ---- the room under the altar: the stair mouth and the crown of the vault above the floor
    if (b.cutaway) {
      b.box(1.7, 0.16, 1.9, P.porosStone, { at: [0, FL, -3.7], ...Q });
      b.box(0.62, 0.04, 1.3, 0x3a332b, { at: [1.32, FL + 0.03, -3.5], ...Q });
      for (let i = 0; i < 3; i++) b.box(0.62, 0.03, 0.2, tint(P.porosStone, -0.06 * i), { at: [1.32, FL + 0.06, -2.95 - i * 0.28], ...Q });
    }
    b.light([0, 0, D.z1 + 1.1], 2.2, 0xffc890);
  },
};
const SOUTHA = Math.PI / 2;
