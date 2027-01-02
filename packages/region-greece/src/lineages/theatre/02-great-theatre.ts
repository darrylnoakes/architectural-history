import { P, entablatureSize, orderSize, tint, type BuildingDef } from '@ah/kit';
import { Q, bx, flat, solid } from './shared';

/** The middle of the round floor. The Roman theatre stands on the same one. */
export const Z0 = 4.6;
const SW = 11, PF = Z0 + 11.4, SF = PF + 2.8, SB = SF + 6.6, PH = 3.5;

export const greatTheatre: BuildingDef = {
  id: 'great-theatre',
  name: 'The great theatre',
  style: 'Late Classical to Hellenistic',
  date: 'about 310 BC',
  summary:
    'Rows of stone benches fold round more than half of a round floor, so that thousands could see and hear. The seating is laid in the slope of the hill, which carries the weight; only the two ends need walls. ' +
    'Stairs cut it into wedges, and a cross-aisle divides the lower part from the upper. The chorus sang and danced on the round floor. The low stage house behind it hid the actors and gave them a front to play before. ' +
    'Corinth’s own theatre was begun in the late fifth century BC and enlarged about 300 BC; estimates of its crowd run from about 14,000 to 18,000.',
  materials: ['limestone seats', 'rammed earth', 'poros blocks', 'timber doors and painted panels', 'clay tiles'],
  modelledOn:
    'The theatre of the sanctuary of Asklepios at Epidauros, built between about 340 and 300 BC. Pausanias names its architect as Polykleitos. Its floor is 20 m across inside a ring of stone, with 34 rows below the aisle and 21 above; the excavators Armin von Gerkan and Wolfgang Müller-Wiener thought the upper part an addition of the second century BC. ' +
    'The model keeps the size of the floor and of a seat, but draws only 18 rows and 11. Epidauros has 12 wedges below and 22 above, the model 12 and 24. The half-columns are inferred, and the upper room of the stage house and the painted panels are assumed.',
  influences: ['athens-fifth'],
  lookFor: [
    { label: 'Orchestra', note: 'The full circle of beaten earth where the chorus danced, ringed with pale stone. The stone in the middle may be the base of an altar.', at: [-4, 0.4, 9] },
    { label: 'Cross-aisle', note: 'The diazoma, a level walk between the lower and upper seats. Above it there are twice as many stairs, since the wedges have grown wide.', at: [-17.5, 7.4, -12.6] },
    { label: 'End wall', note: 'The analemma, a wall that climbs with the seats and holds back the earth where the hill stops. The seats run on past the half-circle to reach it.', at: [23.2, 7.5, 9] },
    { label: 'Double gateway', note: 'One opening leads to the round floor, the other to the ramp up to the roof of the stage front.', at: [16.6, 4.7, 16.6] },
    { label: 'Stage front', note: 'The proskenion: a low row of Ionic half-columns with painted boards between them. Actors later played on its flat roof.', at: [-4, 3.2, 15.8] },
  ],
  build(b) {
    const c = P.porosStone, cut = b.cutaway, stone = tint(c, 0.04), earth = tint(P.rendzinaSoil, 0.05);
    b.solid(() => b.cavea(10.7, 18, stone, { at: [0, 0, Z0], upper: 11, steps: 29, wedges: 12, bank: { w: 8.4 }, walls: tint(c, -0.03), collide: true, ...Q }));
    // ---- the floor, its ring and the middle stone
    b.cyl(10, 0.08, earth, { at: [0, 0, Z0], segs: 32, ...Q });
    b.lathe([[9.8, 0.08], [9.8, 0.16], [10.72, 0.16], [10.72, 0]], P.marble, { at: [0, 0, Z0], segs: 32, ...Q });
    b.cyl(0.42, 0.14, P.marble, { at: [0, 0.08, Z0], segs: 10, ...Q });
    bx(b, -21, 21, 0, 0.04, Z0 + 7, PF + 6, tint(earth, -0.03));

    // ---- the stage front: half-columns, painted boards, a flat timber roof
    const n = 10, xs = Array.from({ length: n }, (_, i) => -SW + 0.5 + (i * (SW * 2 - 1)) / (n - 1)), s = orderSize(PH - 0.6, { order: 'ionic' }), hc = PH - 0.6;
    const panel = [P.frescoRed, P.frescoOchre, P.egyptianBlue, P.frescoOchre, P.frescoRed];
    b.group({ at: [0, 0, PF], rotY: Math.PI }, () => {
      for (const x of xs) { bx(b, x - 0.24, x + 0.24, 0, hc, -0.5, -0.04, c); b.orderColumn(s.r * 1.1, hc, stone, { at: [x, 0, 0], order: 'ionic', detail: 'low', ...Q }); }
      for (let i = 0; i < n - 1; i++) {
        const x = (xs[i] + xs[i + 1]) / 2, w = xs[1] - xs[0] - 0.44;
        if (i === 4) { bx(b, x - w / 2, x + w / 2, 0, hc, -0.4, -0.3, P.oak); continue; }
        bx(b, x - w / 2, x + w / 2, 0, hc, -0.4, -0.28, panel[Math.abs(4 - i) % 5]);
        flat(b, x, 0.4, -0.28, w - 0.5, hc - 0.8, '+z', tint(panel[(Math.abs(4 - i) + 1) % 5], 0.12), 0.02);
      }
      b.entablature(xs, 0.6, stone, { at: [0, hc, -0.1], order: 'ionic', detail: 'low', t: 0.7 });
    });
    const out = entablatureSize(0.6, { order: 'ionic' }).out;
    bx(b, -SW, SW, PH - 0.02, PH + 0.1, PF - 0.2, SF, tint(P.oakSilver, 0.02));
    for (const k of [1, -1]) bx(b, k * SW, k * (SW - 0.5), 0, PH - 0.05, PF + 0.5, SF, c);

    // ---- the stage house: a store below, a room with three wide openings above
    const top = PH + 3.6;
    for (const k of [1, -1]) {
      bx(b, k * SW, k * (SW - 0.6), 0, cut && k > 0 ? 1.1 : top, SF, SB, c);
      for (const x of [3.6]) bx(b, k * x - 0.25, k * x + 0.25, 0, cut ? 1.1 : PH, SF + 0.6, SB - 0.6, tint(c, -0.04));
    }
    bx(b, -SW + 0.6, SW - 0.6, 0, PH, SF, SF + 0.6, c);
    const holes = [-6.6, 0, 6.6], hw = 1.6;
    const edges = [-SW + 0.6, ...holes.flatMap((x) => [x - hw, x + hw]), SW - 0.6];
    for (let i = 0; i < edges.length; i += 2) bx(b, edges[i], edges[i + 1], PH, top, SF, SF + 0.6, stone);
    for (const x of holes) { bx(b, x - hw, x + hw, PH + 2.7, top, SF, SF + 0.6, stone); bx(b, x - hw, x + hw, PH + 0.1, PH + 2.7, SF + 0.42, SF + 0.5, tint(panel[x ? 1 : 0], -0.02)); }
    // the back wall, low where it is opened
    bx(b, -SW + 0.6, cut ? -3.6 : SW - 0.6, 0, top, SB - 0.6, SB, c);
    if (cut) bx(b, -3.6, SW - 0.6, 0, 1.1, SB - 0.6, SB, tint(c, -0.05));
    for (const x of [-7.4, 0, 7.4]) if (!cut || x < -3.6) { flat(b, x, 0, SB, 1.5, 2.6, '+z', stone, 0.06); flat(b, x, 0, SB, 1.15, 2.35, '+z', P.oak, 0.09); flat(b, x, PH + 1.6, SB, 0.8, 1, '+z', tint(P.oak, -0.12), 0.05); }
    bx(b, -SW, SW, 0, 0.06, SF, SB, earth);
    if (!cut) {
      bx(b, -SW - 0.15, SW + 0.15, top, top + 0.3, SF - 0.15, SB + 0.15, stone);
      b.tileRoof(SW * 2 + 0.3, SB - SF + 0.3, 1.5, P.corinthTile, { at: [0, top + 0.3, (SF + SB) / 2], wall: stone, antefixes: ['+z', '-z'], antefix: P.terracotta });
    } else {
      // what was kept below: boards leaning on the wall, a bench, chests
      b.loose(() => {
        for (let i = 0; i < 4; i++) b.box(1.7, 2.3, 0.08, panel[i], { at: [5.2 + i * 1.3, 0.06, SF + 0.9 + i * 0.1], rot: [-0.1, 0, 0], ...Q });
        bx(b, 4.6, 9.6, 0.4, 0.5, SB - 1.3, SB - 0.9, P.oak);
        for (const x of [-1.8, 0.2]) bx(b, x, x + 1.3, 0.06, 0.7, SB - 1.7, SB - 1, P.oak);
        b.cyl(0.4, 0.6, P.wattle, { at: [2.4, 0.06, SF + 1.6], segs: 8, ...Q });
      });
    }

    // ---- ramps up to the roof of the stage front, and the gateways
    b.sym((k) => {
      b.solid(() => b.extrude([[0, 0], [9.6, 0], [0, PH + 0.08]], 2.4, c, { at: [k * SW, 0, PF + 1.6], rotY: k > 0 ? 0 : Math.PI, ...Q }));
      const z = PF + 0.5, posts = [12.6, 16.6, 20.6];
      for (const x of posts) { bx(b, k * x - 0.35, k * x + 0.35, 0, 3.9, z - 0.3, z + 0.35, stone); bx(b, k * x - 0.45, k * x + 0.45, 3.9, 4.15, z - 0.4, z + 0.45, stone); }
      bx(b, k * 12, k * 21.2, 4.15, 4.6, z - 0.32, z + 0.37, stone);
      bx(b, k * 11.8, k * 21.4, 4.6, 4.82, z - 0.45 - out, z + 0.5 + out, tint(stone, 0.02));
      for (const x of [14.6, 18.6]) for (const q of [1, -1]) b.box(1.5, 2.9, 0.09, P.oak, { at: [k * x + q * 1.6, 0.05, z + 0.9], rotY: Math.PI / 2 + q * 0.15, ...Q });
    });
    for (const [x, z] of [[-39, 14], [37, 16.5], [-34, 18]]) b.tree(7.5, { at: [x, 0, z], kind: 'cypress' });

    solid(b, -SW, SW, PF, SB);
    b.sym((k) => solid(b, k * SW, k * 20, PF + 0.6, PF + 2.8));
  },
};
