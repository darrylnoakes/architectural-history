import { P, lamp, mix, tint, type BuildingDef, type Builder } from '@ah/kit';
import { lin, rise } from './shared';

// the weaving shed: five north-light bays, the street front on the pavement
const SX0 = -19.5;
const SX1 = 1.5;
const SZ0 = -13.4;
const SZ1 = 13.0;
const H = 4.8; // eaves of the shed walls
const T = 5; // bays ("sheds")
const PW = (SX1 - SX0) / T; // width of one bay
const TH = 3.0; // the rise of each bay
const COPE = 0.3; // the street gable stands this far above the roofs

/** A plain weaving loom of the 1880s: a cast-iron frame, the warp beam, the cloth roll. Faces +Z. */
function loom(b: Builder, at: [number, number, number]): void {
  return b.loose(() => {
    b.group({ at }, () => {
      b.box(1.6, 1.1, 1.3, P.castIron, { at: [0, 0, 0] });
      b.box(1.5, 0.9, 1.2, tint(P.castIron, 0.12), { at: [0, 0.1, 0], jitter: false });
      b.log(0.16, 1.7, P.oak, { at: [-0.85, 0.75, -0.55], segs: 6 }); // the warp beam
      b.box(1.7, 0.22, 0.22, P.craie, { at: [0, 0.85, 0.55] }); // the cloth
      b.box(1.6, 0.12, 0.12, P.castIron, { at: [0, 1.3, 0], jitter: false });
    });
  });
}

/** A round window (oculus) in a wall facing +Z or -Z: a pale ring and dark glass, `at` its bottom. */
function oculus(b: Builder, r: number, at: [number, number, number], s: 1 | -1, frame: number): void {
  b.log(r, 0.12, frame, { at: [at[0], at[1], at[2] + s * 0.06], axis: 'z', segs: 8 });
  b.log(r * 0.72, 0.16, P.windowDark, { at: [at[0], at[1] + r * 0.28, at[2] + s * 0.06], axis: 'z', segs: 8 });
}

export const tissage: BuildingDef = {
  id: 'tissage',
  name: 'Steam weaving mill',
  style: 'Third Republic industrial',
  date: 'c. 1882',
  summary:
    'Reims and the country round it were one of the great woollen districts of France, making merinos, flannels and fine cloths, and in the second half of the century the handloom weavers of the villages lost their trade to power looms gathered in steam mills in the towns. ' +
    'Steam needed coal, not a river, so the mill could go up on cheap dry ground near the railway: a single-storey shed, because looms are heavy and shake, lit from above by saw-tooth roofs glazed on their steep side, which French millowners called sheds, borrowing the English word. ' +
    'One steam engine in its own tall house drove every loom through line shafts and belts; beside it stand the boiler house and the chimney that drew its fires, and at the gate the porter’s lodge and the owner’s offices, all in red brick with pale bands.',
  materials: ['red and pale brick', 'cast iron', 'glass', 'clay tile or slate', 'zinc'],
  lookFor: [
    { label: 'North-light roofs ("sheds")', note: 'Each bay of the roof has one steep glazed side and one tiled slope, so the looms get an even light from the sky without the glare of direct sun.', at: [SX0 + 3 * PW + 0.3, H + 2.0, 2.0] },
    { label: 'Saw-tooth street front', note: 'The end wall of the shed is built up into a row of gables that follow the roofs, with tall windows below: the mill’s face to the town.', at: [SX0 + 1.5 * PW, H + 1.5, SZ1 + 0.1] },
    { label: 'Engine house', note: 'Tall, with tall round-arched windows, to hold the steam engine and its flywheel, which turned the line shafts running the length of the shed.', at: [4.5, 6.5, -0.9] },
    { label: 'Banded chimney', note: 'A tall round brick chimney with bands of pale brick made the draught for the boilers and carried the smoke high over the town.', at: [17.4, 22.0, -8.5] },
    { label: 'Porter’s lodge', note: 'At the gate the porter checked who came in and rang the bell for the shifts; workers were fined for coming late.', at: [8.9, 2.4, 13.4] },
  ],
  influences: ['iron-and-rail'],
  build(b) {
    const brick = b.pick([P.briqueNord, tint(P.briqueNord, 0.03), P.brickRed]);
    const pale = mix(P.brickYellow, P.craie, 0.45);
    const tile = b.pick([P.tileRed, tint(P.tileRed, -0.04), P.ardoise]);
    const slate = P.ardoise;
    const iron = P.castIron;
    const SD = SZ1 - SZ0;
    const SW = SX1 - SX0;
    const zc = (SZ0 + SZ1) / 2;

    // the yard: setts, and a pavement along the street
    b.box(40, 0.04, 28, tint(P.cobble, 0.06), { jitter: false });
    b.box(40, 0.06, 0.9, P.paving, { at: [0, 0, 13.55], jitter: false });

    // ---- the weaving shed: brick walls, five saw-tooth bays, glass to +X ("north")
    // the shed body: solid under the three closed bays, open walls round the two that the cut opens
    const xo = SX0 + (T - 2) * PW;
    b.box(xo - SX0, H, SD - 1.0, brick, { at: [(SX0 + xo) / 2, 0, zc] });
    b.box(0.4, H, SD - 1.0, brick, { at: [SX1 - 0.2, 0, zc] });
    b.box(SX1 - xo, 0.06, SD - 1.0, P.concrete, { at: [(xo + SX1) / 2, 0, zc], jitter: false });
    // the end walls: one outline with the gables built up over each bay
    const gable: [number, number][] = [[SX0, 0], [SX0, H + COPE]];
    for (let i = 0; i < T; i++) {
      const x0 = SX0 + i * PW;
      gable.push([x0 + PW - 0.35, H + TH + COPE], [x0 + PW, H + TH + COPE]);
      if (i < T - 1) gable.push([x0 + PW, H + COPE]);
    }
    gable.push([SX1, 0]);
    b.extrude(gable, 0.5, brick, { at: [0, 0, SZ1 - 0.25] });
    b.extrude(gable, 0.5, brick, { at: [0, 0, SZ0 + 0.25] });
    // pale coping along the gables of the street front
    for (let i = 0; i < T; i++) {
      const x0 = SX0 + i * PW;
      const len = Math.hypot(PW - 0.35, TH);
      const a = Math.atan2(TH, PW - 0.35);
      b.group({ at: [x0, H + COPE, SZ1 - 0.25], rot: [0, 0, a] }, () => b.box(len, 0.16, 0.62, pale, { at: [len / 2, 0, 0], jitter: false }));
    }
    // the roofs: each bay a tiled slope rising to a vertical glazed face; open over two bays in the cut
    const cut = b.cutaway;
    for (let i = 0; i < T; i++) {
      const x0 = SX0 + i * PW;
      const open = cut && i >= T - 2;
      if (!open) {
        b.extrude([[x0, H], [x0 + PW - 0.3, H + TH], [x0 + PW, H + TH], [x0 + PW, H]], SD - 0.6, tile, { at: [0, 0, zc] });
        b.box(0.08, TH * 0.8, SD - 1.2, P.glassDark, { at: [x0 + PW + 0.03, H + 0.2, zc], mat: 'glass', jitter: false });
        for (const z of lin(6, SZ0 + 0.8, SZ1 - 0.8)) b.box(0.1, TH * 0.8, 0.08, iron, { at: [x0 + PW + 0.06, H + 0.2, z], jitter: false });
        b.box(0.14, 0.12, SD - 0.6, tint(tile, -0.15), { at: [x0 + PW - 0.15, H + TH, zc], jitter: false }); // the ridge
      } else {
        // the iron trusses that carry the roof, left bare in the cut
        for (const z of lin(6, SZ0 + 2.0, SZ1 - 2.0)) {
          b.beam([x0, H, z], [x0 + PW - 0.3, H + TH, z], 0.12, 0.16, iron);
          b.box(0.12, TH, 0.12, iron, { at: [x0 + PW - 0.1, H, z] });
        }
      }
      b.box(0.14, 0.14, SD - 1.2, iron, { at: [x0 + PW / 2, H - 0.6, zc] }); // the line shaft
    }
    // inside: the looms in rows under the open bays (and under the closed ones, unseen)
    for (let i = T - 2; i < T; i++) {
      const xc = SX0 + (i + 0.5) * PW;
      for (const z of lin(6, SZ0 + 2.0, SZ1 - 2.2)) {
        loom(b, [xc - 1.0, 0, z]);
        b.beam([xc - 0.9, 0.9, z], [xc + 0.0, H - 0.6, z], 0.12, 0.02, P.timberBlack); // the belt from the shaft
      }
    }
    // the street front: a tall window under every gable, an oculus above, pale bands and pilasters
    for (let i = 0; i < T; i++) {
      const x = SX0 + (i + 0.5) * PW;
      b.window(2.2, 3.0, { at: [x, 1.0, SZ1], facing: '+z', shape: 'segmental', frame: pale, glass: P.windowDark, bars: [2, 3], border: 0.14 });
      oculus(b, 0.45, [x + 0.7, H + 1.0, SZ1], 1, pale);
      b.window(2.2, 3.0, { at: [x, 1.0, SZ0], facing: '-z', shape: 'segmental', frame: pale, glass: P.windowDark, border: 0.14 });
    }
    for (const x of lin(T + 1, SX0 + 0.2, SX1 - 0.2)) b.box(0.6, H + COPE, 0.2, tint(brick, -0.05), { at: [x, 0, SZ1 + 0.1] });
    for (const y of [0.5, H - 0.4]) b.box(SW + 0.1, 0.3, 0.14, pale, { at: [(SX0 + SX1) / 2, y, SZ1 + 0.06], jitter: false });
    // the long side to -X: pilasters and windows
    for (let k = 0; k < 7; k++) {
      const z = SZ0 + 1.6 + k * ((SD - 3.2) / 6);
      b.window(1.8, 2.6, { at: [SX0, 1.1, z], facing: '-x', shape: 'segmental', frame: pale, glass: P.windowDark });
    }
    b.box(0.14, 0.3, SD - 0.8, pale, { at: [SX0 - 0.06, H - 0.4, zc], jitter: false });
    // the long side to +X, toward the yard: windows and a loading door
    for (let k = 0; k < 4; k++) {
      const z = 1.6 + k * 2.8;
      b.window(1.8, 2.6, { at: [SX1, 1.1, z], facing: '+x', shape: 'segmental', frame: pale, glass: P.windowDark });
    }
    b.panel(2.6, 3.2, P.doorGreen, { at: [SX1, 0, -11.6], facing: '+x', shape: 'segmental' });
    b.box(0.14, 0.3, SD - 0.8, pale, { at: [SX1 + 0.06, H - 0.4, zc], jitter: false });
    b.collider(SW, SD, { at: [(SX0 + SX1) / 2, 0, zc] });

    // ---- the engine house: tall, round-arched windows, a slate roof gabled to the yard
    const ex = 4.5;
    const ez = -5.5;
    const EW = 6.0;
    const ED = 9.0;
    const EH = 9.6;
    b.box(EW, EH, ED, brick, { at: [ex, 0, ez] });
    for (const y of [0.8, 6.6, EH - 0.5]) b.box(EW + 0.1, 0.3, ED + 0.1, pale, { at: [ex, y, ez], jitter: false });
    b.box(EW + 0.4, 0.3, ED + 0.4, pale, { at: [ex, EH, ez] });
    const er = rise(EW, 30);
    b.gable(EW + 0.6, ED + 0.6, er, slate, { at: [ex, EH + 0.3, ez], ridge: 'z', overhang: 0.2, wall: brick });
    for (const z of lin(3, ez - 2.8, ez + 2.8)) b.window(1.5, 5.2, { at: [ex + EW / 2, 1.3, z], facing: '+x', shape: 'round', frame: pale, glass: P.windowDark, bars: [2, 4] });
    for (const x of [ex - 1.3, ex + 1.3]) b.window(1.5, 5.2, { at: [x, 1.3, ez + ED / 2], facing: '+z', shape: 'round', frame: pale, glass: P.windowDark, bars: [2, 4] });
    oculus(b, 0.6, [ex, EH + 0.6, ez + ED / 2 + 0.05], 1, pale);
    b.collider(EW, ED, { at: [ex, 0, ez] });

    // ---- the boiler house, low, with a louvred lantern, and its flue to the chimney
    const bx = 11.5;
    const bz = -8.2;
    const BW = 8.0;
    const BD = 10.0;
    const BH = 5.4;
    b.box(BW, BH, BD, brick, { at: [bx, 0, bz] });
    b.box(BW + 0.1, 0.3, BD + 0.1, pale, { at: [bx, BH - 0.5, bz], jitter: false });
    const br = rise(BW, 22);
    b.gable(BW + 0.5, BD + 0.5, br, P.zincParis, { at: [bx, BH, bz], ridge: 'z', overhang: 0.15, wall: brick });
    b.box(1.6, 1.0, BD - 3.0, tint(brick, -0.04), { at: [bx, BH + br - 0.2, bz] });
    for (const s of [-1, 1]) b.panel(BD - 3.2, 0.6, iron, { at: [bx + s * 0.8, BH + br, bz], facing: s > 0 ? '+x' : '-x' });
    b.gable(2.0, BD - 2.6, 0.6, P.zincParis, { at: [bx, BH + br + 0.8, bz], ridge: 'z' });
    b.panel(2.8, 3.4, P.doorGreen, { at: [bx, 0, bz + BD / 2], facing: '+z', shape: 'segmental' });
    for (const x of [bx - 2.8, bx + 2.8]) b.window(1.3, 2.2, { at: [x, 1.4, bz + BD / 2], facing: '+z', shape: 'segmental', frame: pale, glass: P.windowDark, bars: [2, 2] });
    b.collider(BW, BD, { at: [bx, 0, bz] });

    // ---- the chimney: round, tapering, banded in pale brick, on a square base
    const cx = 17.4;
    const cz = -9.6;
    const CH = 32;
    const r0 = 1.35; // segs 10 below
    const r1 = 0.85;
    const base = 4.2;
    b.box(3.2, base, 3.2, brick, { at: [cx, 0, cz] });
    b.box(3.5, 0.4, 3.5, pale, { at: [cx, base, cz] });
    b.box(3.3, 0.3, 3.3, pale, { at: [cx, 0.6, cz], jitter: false });
    const shaft = CH - base - 0.4;
    b.cyl(r0, shaft, brick, { at: [cx, base + 0.4, cz], rTop: r1, segs: 10 });
    const rAt = (y: number) => r0 + (r1 - r0) * ((y - base - 0.4) / shaft);
    for (const y of [10, 17, 24]) b.cyl(rAt(y) + 0.05, 0.9, pale, { at: [cx, y, cz], rTop: rAt(y + 0.9) + 0.05, segs: 10, jitter: false });
    b.cyl(r1 + 0.25, 1.0, pale, { at: [cx, CH - 1.0, cz], segs: 10 });
    b.cyl(r1 - 0.1, 0.05, P.timberBlack, { at: [cx, CH, cz], segs: 10, jitter: false });
    b.box(2.0, 1.6, 2.2, tint(brick, -0.05), { at: [(bx + BW / 2 + cx - 1.6) / 2, 0, cz] }); // the flue
    b.collider(3.4, 3.4, { at: [cx, 0, cz] });
    // coal for the boilers, a barrow
    b.cone(2.0, 1.4, 0x2a2a2c, { at: [cx - 0.4, 0, -2.6], segs: 7 });
    b.box(0.7, 0.4, 1.2, P.oakDark, { at: [cx - 2.8, 0.3, -2.4], rotY: 0.5 });

    // ---- the offices: two storeys, pale bands and quoins, a hipped slate roof
    const ox = 15.3;
    const oz = 6.2;
    const OW = 8.4;
    const OD = 6.4;
    const OH = 7.2;
    b.box(OW, OH, OD, brick, { at: [ox, 0, oz] });
    for (const y of [0.6, 3.6]) b.box(OW + 0.1, 0.3, OD + 0.1, pale, { at: [ox, y, oz], jitter: false });
    b.sym((s) => b.box(0.5, OH, OD + 0.1, pale, { at: [ox + s * (OW / 2 - 0.2), 0, oz], jitter: false }));
    b.box(OW + 0.5, 0.35, OD + 0.5, pale, { at: [ox, OH, oz] });
    b.hip(OW + 0.6, OD + 0.6, 2.4, slate, { at: [ox, OH + 0.35, oz] });
    b.chimney(0.6, 1.4, 0.6, brick, { at: [ox + 2.4, OH + 1.6, oz] });
    for (const [i, x] of lin(3, ox - 2.6, ox + 2.6).entries()) {
      for (const y of [1.0, 4.2]) {
        if (!(i === 1 && y === 1.0)) b.window(1.1, 2.0, { at: [x, y, oz + OD / 2], facing: '+z', shape: 'segmental', frame: P.white, glass: P.windowDark, bars: [2, 3] });
        b.window(1.1, 2.0, { at: [x, y, oz - OD / 2], facing: '-z', frame: P.white, glass: P.windowDark });
      }
    }
    for (const z of [oz - 1.4, oz + 1.4]) for (const y of [1.0, 4.2]) b.window(1.1, 2.0, { at: [ox - OW / 2, y, z], facing: '-x', frame: P.white, glass: P.windowDark });
    b.panel(1.3, 2.5, P.doorBlack, { at: [ox, 0.45, oz + OD / 2], facing: '+z', shape: 'segmental' });
    b.stairs(2.0, 0.45, 0.9, 3, pale, { at: [ox, 0, oz + OD / 2 + 0.45] });
    b.box(1.6, 0.45, 0.06, pale, { at: [ox, 3.0, oz + OD / 2 + 0.03], jitter: false }); // the name plate
    b.collider(OW, OD, { at: [ox, 0, oz] });
    // the forecourt: gravel and a lawn behind the street wall
    b.box(OW + 2, 0.05, 3.2, P.grass, { at: [ox, 0, 11.0], jitter: false });

    // ---- the gate, the porter's lodge and the street wall
    const gx0 = SX1 + 0.6;
    const gx1 = 7.0;
    for (const x of [gx0, gx1]) {
      b.box(0.9, 3.2, 0.9, brick, { at: [x, 0, 13.1] });
      b.box(1.1, 0.3, 1.1, pale, { at: [x, 3.2, 13.1] });
      b.cone(0.5, 0.5, pale, { at: [x, 3.5, 13.1], segs: 4 });
    }
    // the iron gates, standing open into the yard
    const gw = (gx1 - gx0 - 0.9) / 2;
    for (const [hx, s] of [
      [gx0 + 0.45, 1],
      [gx1 - 0.45, -1],
    ] as const) {
      b.group({ at: [hx, 0, 13.1], rotY: s * 1.1 }, () => {
        for (const y of [0.2, 2.2]) b.box(gw, 0.08, 0.06, iron, { at: [(s * gw) / 2, y, 0], jitter: false });
        for (const x of lin(7, 0.1, gw - 0.1)) b.box(0.04, 2.5, 0.04, iron, { at: [s * x, 0.1, 0], jitter: false });
      });
    }
    const lx = 8.9;
    const lz = 11.6;
    b.box(3.4, 3.2, 3.2, brick, { at: [lx, 0, lz] });
    b.box(3.5, 0.25, 3.3, pale, { at: [lx, 2.9, lz], jitter: false });
    b.hip(3.8, 3.6, 1.5, slate, { at: [lx, 3.2, lz] });
    b.window(1.0, 1.4, { at: [lx, 1.0, lz + 1.6], facing: '+z', shape: 'segmental', frame: pale, glass: P.windowDark, bars: [2, 2] });
    b.window(1.0, 1.4, { at: [lx - 1.7, 1.0, lz + 0.4], facing: '-x', shape: 'segmental', frame: pale, glass: P.windowDark, bars: [2, 2] });
    b.panel(0.9, 2.1, P.doorGreen, { at: [lx - 1.7, 0, lz - 0.9], facing: '-x' });
    b.box(0.3, 0.3, 0.2, iron, { at: [lx - 1.75, 2.4, lz - 0.2] }); // the shift bell
    b.collider(3.4, 3.2, { at: [lx, 0, lz] });
    lamp(b, 'gas', [6.4, 0.04, 9.4], Math.PI / 2);
    // the wall along the street in front of the offices: brick under a pale coping
    b.box(19.8 - 10.6, 2.2, 0.4, brick, { at: [(10.6 + 19.8) / 2, 0, 13.1] });
    b.box(19.8 - 10.6 + 0.1, 0.15, 0.55, pale, { at: [(10.6 + 19.8) / 2, 2.2, 13.1], jitter: false });
    for (const x of lin(4, 11.2, 19.5)) b.box(0.6, 2.5, 0.6, brick, { at: [x, 0, 13.1] });
    // the side walls of the yard down to the chimney
    b.box(0.4, 2.2, 20.3, brick, { at: [19.8, 0, 2.75] });
    b.box(0.55, 0.15, 20.3, pale, { at: [19.8, 2.2, 2.75], jitter: false });
    b.collider(9.6, 0.6, { at: [15.2, 0, 13.1] });
    b.collider(0.6, 20.3, { at: [19.8, 0, 2.75] });

    // ---- a cart of bales in the yard
    b.loose(() => {
      b.group({ at: [8.6, 0, 3.4], rotY: 0.3 }, () => {
        b.box(1.8, 0.15, 3.2, P.oak, { at: [0, 0.8, 0] });
        for (const s of [-1, 1]) b.log(0.7, 0.1, P.oakDark, { at: [s * 1.0, 0.0, 0], axis: 'x', segs: 10 });
        for (const [x, z] of [[-0.45, -0.8], [0.45, -0.8], [-0.45, 0.6], [0.45, 0.6]] as [number, number][]) b.box(0.85, 0.8, 1.2, P.cream, { at: [x, 0.95, z] });
        b.beam([-0.4, 0.85, 1.6], [-0.4, 0.5, 3.6], 0.08, 0.08, P.oak);
        b.beam([0.4, 0.85, 1.6], [0.4, 0.5, 3.6], 0.08, 0.08, P.oak);
      });
    });
  },
};
