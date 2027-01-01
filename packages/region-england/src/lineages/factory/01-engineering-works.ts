import { P, spread, tint, type BuildingDef, type Builder } from '@ah/kit';
import { archWindow, sawtooth, sawtoothEnds } from './shared';
import { lettering as sign } from '../market/retail';

/** The parts of the works: office range on the street, erecting shop, machine shop, foundry. */
const O = { x: -8, z: 10, w: 22, d: 6.8, h: 8.6 };
const E = { x: -12, z: -3.95, w: 14, d: 19.1, h: 11.5, rise: 4.2 };
const M = { x: 1.5, z: -5, w: 13, d: 17, h: 5.2 };
const F = { x: 13.75, z: -8.5, w: 11.5, d: 10, h: 6.5 };

/** A portable steam engine half put together on the erecting-shop floor: boiler, firebox, wheels. */
function engineOnTheFloor(b: Builder, at: [number, number, number]): void {
  return b.loose(() => {
    b.group({ at }, () => {
      b.log(0.55, 3.2, P.doorGreen, { at: [0, 0.75, 0], axis: 'z', segs: 10 });
      b.box(1.3, 1.6, 1.0, P.doorGreen, { at: [0, 0.6, -2.0] }); // firebox
      b.log(0.6, 0.5, P.castIron, { at: [0, 0.7, 1.75], axis: 'z', segs: 10 }); // smokebox
      b.cyl(0.18, 1.7, P.castIron, { at: [0, 1.9, 1.75], segs: 8 });
      b.sym((s) => {
        b.log(0.9, 0.18, P.cladRed, { at: [s * 0.85, 0, -1.6], segs: 12 });
        b.log(0.6, 0.15, P.cladRed, { at: [s * 0.75, 0, 1.4], segs: 10 });
      });
      b.box(0.9, 0.5, 0.5, P.steel, { at: [0, 1.85, 0.3] }); // cylinder block
      // timber trestles still under the front, the wheels not yet bolted home
      b.box(1.8, 0.7, 0.3, P.oak, { at: [0, 0, 0.6] });
    });
  });
}

export const engineeringWorks: BuildingDef = {
  id: 'engineering-works',
  name: 'Foundry and engineering works',
  style: 'Victorian industrial',
  date: 'c. 1878',
  summary:
    'Many market towns had an engineering works making steam engines, threshing machines and ploughs for the farms around; the biggest, such as Ransomes of Ipswich and Marshalls of Gainsborough, sold them across the world. ' +
    'It needed no river: a steam engine drove the machines, and the railway brought in pig iron and coke and carried the finished engines away. ' +
    'Wooden patterns made in the pattern shop over the offices were pressed into sand to make moulds, the foundry poured iron from its cupola into them, and the castings were machined under a north-light roof and put together in the tall erecting shop. ' +
    'On the street the firm showed a respectable face of brick, with its name painted large and a clock over the gate that every hand passed on the way in.',
  materials: ['red brick', 'stone dressings', 'Welsh slate', 'cast and wrought iron', 'glass'],
  lookFor: [
    { label: 'Erecting shop', note: 'The tall gabled bay where engines were assembled, high enough for an overhead travelling crane to carry a boiler over the work below.', at: [E.x, E.h + E.rise + 0.4, E.z + E.d / 2] },
    { label: 'North-light roof', note: 'The machine shop is lit by saw-tooth roofs whose glazed faces turn away from the sun, giving the lathes an even light.', at: [M.x, M.h + 2.5, M.z + M.d / 2 + 0.1] },
    { label: 'Cupola furnace', note: 'An iron shaft furnace lined with firebrick: coke, pig iron and limestone were tipped in at the top from the charging stage, and molten iron was tapped at the bottom.', at: [10.2, 10.5, -2.2] },
    { label: 'Square chimney', note: 'It drew the fires of the boilers that raised steam for the engine driving the line shafts.', at: [18, 24, 3.2] },
    { label: 'Works clock', note: 'Over the gate, keeping the works’ time: the gate was shut at the starting hour, often six in the morning, and latecomers lost pay.', at: [6.2, 6.8, 13.6] },
  ],
  influences: ['industrial-export'],
  build(b) {
    const brick = b.pick([P.brickRed, tint(P.brickRed, 0.03), P.brickOrange]);
    const stone = b.pick([P.sandstone, P.bathStone, P.gritstone]);
    const glass = P.windowDark;
    const frame = b.pick([P.cream, P.white]);
    const paint = b.pick([P.doorGreen, P.doorBlue, P.doorRed]);

    // ---- the office and pattern shop along the street
    const of = O.z + O.d / 2;
    b.box(O.w, O.h, O.d, brick, { at: [O.x, 0, O.z] });
    b.box(O.w + 0.14, 0.6, O.d + 0.14, stone, { at: [O.x, 0, O.z] });
    b.box(O.w + 0.1, 0.22, O.d + 0.1, stone, { at: [O.x, 3.9, O.z] }); // string course at the floor
    b.box(O.w + 0.3, 0.3, O.d + 0.3, stone, { at: [O.x, O.h - 0.3, O.z] }); // cornice
    b.gable(O.w, O.d, 2.6, P.slate, { at: [O.x, O.h, O.z], overhang: 0.3, wall: brick });
    for (const x of [-7.5, 6.5]) b.chimney(0.9, 1.7, 0.6, brick, { at: [O.x + x, O.h + 1.9, O.z], pots: 2 });
    const bx = spread(7, -O.w / 2 + 1.6, O.w / 2 - 1.6);
    bx.forEach((x, i) => {
      if (i !== 3) archWindow(b, 1.3, 2.3, { at: [O.x + x, 1.0, of], facing: '+z', head: 'round', frame, glass, bars: [2, 2] });
      b.panel(1.6, 0.18, stone, { at: [O.x + x, 0.86, of], facing: '+z', depth: 0.1 }); // sills
      // the pattern shop upstairs: bigger windows, for the patternmakers' fine work
      archWindow(b, 1.6, 2.6, { at: [O.x + x, 4.3, of], facing: '+z', head: 'round', frame, glass, bars: [2, 2] });
      b.panel(1.9, 0.18, stone, { at: [O.x + x, 4.16, of], facing: '+z', depth: 0.1 });
      b.panel(0.3, 0.42, stone, { at: [O.x + x, i === 3 ? 3.2 : 3.05, of], facing: '+z', depth: 0.09 }); // keystones
      b.panel(0.6, 0.3, stone, { at: [O.x + x, 6.65, of], facing: '+z', depth: 0.09 });
    });
    // the office door: round-headed in a stone surround, up two steps
    b.panel(2.3, 3.2, stone, { at: [O.x, 0.3, of], facing: '+z', shape: 'round', depth: 0.1 });
    b.panel(1.4, 2.6, paint, { at: [O.x, 0.36, of], facing: '+z', shape: 'round', depth: 0.14 });
    b.stairs(2.4, 0.36, 0.6, 2, stone, { at: [O.x, 0, of + 0.3] });
    // the firm's name painted in a band under the cornice
    b.panel(O.w - 2.2, 0.9, P.cream, { at: [O.x, 7.3, of], facing: '+z', depth: 0.03 });
    sign(b, 'TREMLOW ENGINEERS', 0.62, P.black, [O.x, 7.44, of + 0.03]);
    // side and back windows
    archWindow(b, 1.2, 2.2, { at: [O.x - O.w / 2, 1.0, O.z], facing: '-x', head: 'round', frame, glass });
    archWindow(b, 1.4, 2.4, { at: [O.x - O.w / 2, 4.4, O.z], facing: '-x', head: 'round', frame, glass });
    for (const x of [6.5, 9.5]) b.window(1.2, 2.0, { at: [O.x + x, 1.0, O.z - O.d / 2], facing: '-z', frame, glass });

    // ---- the gateway, with the works clock over it, and the yard wall
    const gx = 6.2;
    const gz = 13.05;
    b.archWall(6.4, 5.6, 0.7, brick, { at: [gx, 0, gz], facing: '+z', openings: 1, openW: 4.0, openH: 4.8, shape: 'round' });
    b.sym((s) => b.box(1.3, 0.3, 0.8, stone, { at: [gx + s * 2.6, 2.6, gz] })); // imposts
    b.box(0.5, 0.75, 0.8, stone, { at: [gx, 4.65, gz] }); // keystone
    b.box(6.7, 0.25, 0.9, stone, { at: [gx, 5.6, gz] });
    b.box(2.3, 1.95, 0.95, brick, { at: [gx, 5.85, gz] });
    b.gable(2.3, 0.95, 0.75, P.slate, { at: [gx, 7.8, gz], ridge: 'z', overhang: 0.15, wall: stone });
    for (const f of ['+z', '-z'] as const) {
      const fz = gz + (f === '+z' ? 0.475 : -0.475);
      b.panel(1.5, 0, P.black, { at: [gx, 6.05, fz], facing: f, shape: 'circle', depth: 0.05 });
      b.panel(1.3, 0, P.white, { at: [gx, 6.15, fz], facing: f, shape: 'circle', depth: 0.08 });
      b.panel(0.07, 0.45, P.black, { at: [gx, 6.8, fz], facing: f, depth: 0.11 });
      b.group({ at: [gx, 6.8, fz], rotY: f === '+z' ? 0 : Math.PI }, () => b.box(0.32, 0.06, 0.04, P.black, { at: [0.15, 0, 0.1] }));
    }
    // the iron gates, folded back into the yard
    b.sym((s) => {
      const hx = gx + s * 1.95;
      for (const z of spread(7, gz - 0.4, gz - 2.3)) b.box(0.05, 3.2, 0.05, P.castIron, { at: [hx, 0, z] });
      for (const y of [0.25, 1.6, 3.1]) b.box(0.06, 0.1, 2.0, P.castIron, { at: [hx, y, gz - 1.35] });
    });
    // a gas lantern on a bracket by the gate
    b.box(0.08, 0.08, 0.6, P.castIron, { at: [gx - 2.75, 4.1, gz + 0.6] });
    b.cyl(0.13, 0.4, P.windowLit, { at: [gx - 2.75, 3.65, gz + 0.85], rTop: 0.2, segs: 4 });
    b.cone(0.25, 0.2, P.castIron, { at: [gx - 2.75, 4.05, gz + 0.85], segs: 4 });
    b.light([gx - 2.75, 0, gz + 1.2], 5, 0xffb060);
    // yard wall along the street and down the side
    b.box(20 - 9.4, 2.4, 0.45, brick, { at: [(9.4 + 20) / 2 - 0.1, 0, gz + 0.15] });
    b.box(20 - 9.4, 0.18, 0.6, stone, { at: [(9.4 + 20) / 2 - 0.1, 2.4, gz + 0.15] });
    b.box(0.45, 2.4, gz - 1.5, brick, { at: [19.68, 0, (gz + 1.5) / 2] });
    b.box(0.6, 0.18, gz - 1.5, stone, { at: [19.68, 2.4, (gz + 1.5) / 2] });

    // ---- the erecting shop: a tall gabled bay for the travelling crane
    const ef = E.z + E.d / 2;
    const eb = E.z - E.d / 2;
    // built as four walls round an open floor, so the cut-away shows the crane and the work
    b.sym((s) => b.box(0.5, E.h, E.d, brick, { at: [E.x + s * (E.w / 2 - 0.25), 0, E.z] }));
    b.sym((s) => b.box(E.w - 1, E.h, 0.5, brick, { at: [E.x, 0, E.z + s * (E.d / 2 - 0.25)] }));
    b.box(E.w - 1, 0.04, E.d - 1, P.concreteDark, { at: [E.x, 0, E.z], jitter: false });
    b.sym((s) => b.box(0.64, 0.6, E.d + 0.14, stone, { at: [E.x + s * (E.w / 2 - 0.25), 0, E.z] }));
    b.sym((s) => b.box(E.w - 1, 0.6, 0.64, stone, { at: [E.x, 0, E.z + s * (E.d / 2 - 0.25)] }));
    for (const s of [1, -1]) b.extrude([[-E.w / 2, 0], [E.w / 2, 0], [0, E.rise]], 0.4, brick, { at: [E.x, E.h, s > 0 ? ef : eb] });
    // pilasters marking the bays, and tall round-arched windows between them
    const ez = spread(5, eb + 1.9, ef - 1.9);
    for (const z of spread(6, eb, ef)) b.box(0.6, E.h, 0.5, brick, { at: [E.x - E.w / 2 - 0.15, 0, z] });
    for (const z of ez) {
      archWindow(b, 2.0, 6.0, { at: [E.x - E.w / 2 - 0.05, 2.2, z], facing: '-x', head: 'round', frame: stone, glass, bars: [2, 1] });
      archWindow(b, 2.0, 3.0, { at: [E.x + E.w / 2, M.h + 2.9, z], facing: '+x', head: 'round', frame: stone, glass });
    }
    // the front gable over the office roof, and the big doors in the back gable for the finished engines
    b.window(2.4, 0, { at: [E.x, E.h + 0.6, ef + 0.2], facing: '+z', shape: 'circle', frame: stone, glass });
    b.window(2.4, 0, { at: [E.x, E.h + 0.6, eb - 0.2], facing: '-z', shape: 'circle', frame: stone, glass });
    b.panel(6.2, 7.6, stone, { at: [E.x, 0, eb], facing: '-z', shape: 'round', depth: 0.05 });
    b.panel(5.4, 7.2, P.oakDark, { at: [E.x, 0, eb], facing: '-z', shape: 'round', depth: 0.1 });
    b.panel(0.1, 5.4, P.timberBlack, { at: [E.x, 0, eb], facing: '-z', depth: 0.14 });
    archWindow(b, 1.6, 3.2, { at: [E.x - 4.5, 2.5, eb], facing: '-z', head: 'round', frame: stone, glass });
    archWindow(b, 1.6, 3.2, { at: [E.x + 4.5, 2.5, eb], facing: '-z', head: 'round', frame: stone, glass });
    // inside: wrought-iron roof trusses, the crane rails on their brackets, the crane and an engine
    for (const z of spread(5, eb + 2, ef - 2)) {
      b.beam([E.x - E.w / 2, E.h - 0.2, z], [E.x + E.w / 2, E.h - 0.2, z], 0.15, 0.25, P.castIron);
      b.beam([E.x - E.w / 2, E.h - 0.1, z], [E.x, E.h + E.rise - 0.2, z], 0.15, 0.25, P.castIron);
      b.beam([E.x + E.w / 2, E.h - 0.1, z], [E.x, E.h + E.rise - 0.2, z], 0.15, 0.25, P.castIron);
      b.beam([E.x, E.h - 0.2, z], [E.x, E.h + E.rise - 0.2, z], 0.1, 0.1, P.castIron);
      b.sym((s) => b.beam([E.x + s * E.w * 0.25, E.h - 0.2, z], [E.x, E.h + E.rise - 0.2, z], 0.08, 0.08, P.castIron));
    }
    b.sym((s) => {
      const x = E.x + s * (E.w / 2 - 0.45);
      b.box(0.6, 0.5, E.d - 0.2, brick, { at: [x, 8.1, E.z] });
      b.box(0.5, 0.45, E.d - 0.4, P.castIron, { at: [x, 8.6, E.z] });
    });
    const cz = E.z + 1.5;
    b.box(E.w - 1.2, 0.8, 0.7, P.castIron, { at: [E.x, 9.05, cz] });
    b.sym((s) => b.box(0.7, 0.6, 2.6, P.castIron, { at: [E.x + s * (E.w / 2 - 0.5), 9.05, cz] }));
    b.box(1.6, 0.7, 1.4, P.doorGreen, { at: [E.x + 2, 9.85, cz] }); // the crab
    b.box(0.05, 6.2, 0.05, P.black, { at: [E.x + 2, 3.7, cz] });
    b.box(0.4, 0.5, 0.25, P.castIron, { at: [E.x + 2, 3.2, cz] });
    b.loose(() => {
      b.log(0.55, 2.6, P.castIron, { at: [E.x + 2, 2.1, cz], axis: 'z', segs: 10 }); // a boiler shell on the hook
    });
    engineOnTheFloor(b, [E.x - 2.6, 0, E.z - 4]);
    if (!b.cutaway) {
      b.gable(E.w, E.d, E.rise, P.slate, { at: [E.x, E.h, E.z], ridge: 'z', overhang: 0.4, wall: brick });
      // a louvred ventilator along the ridge
      b.box(1.6, 1.0, E.d * 0.6, P.timberBlack, { at: [E.x, E.h + E.rise - 0.6, E.z] });
      b.gable(2.2, E.d * 0.6, 0.6, P.slate, { at: [E.x, E.h + E.rise + 0.4, E.z], ridge: 'z', overhang: 0.1 });
    }

    // ---- the machine shop under its north-light roof
    const mf = M.z + M.d / 2;
    b.box(M.w, M.h, M.d, brick, { at: [M.x, 0, M.z] });
    b.box(M.w + 0.12, 0.5, M.d + 0.12, stone, { at: [M.x, 0, M.z] });
    sawtooth(b, M.w, M.d, 5, 2.4, [M.x, M.h, M.z], P.slate, P.glassDark);
    sawtoothEnds(b, M.x + M.w / 2 - 0.15, M.d, 5, 2.4, M.h, M.z, brick);
    for (const x of spread(3, M.x - M.w / 2 + 1.6, M.x + 1.2)) archWindow(b, 1.5, 2.4, { at: [x, 1.1, mf], facing: '+z', head: 'segmental', frame, glass, bars: [3, 1] });
    b.panel(3.4, 3.8, stone, { at: [M.x + 4.6, 0, mf], facing: '+z', shape: 'segmental', depth: 0.05 });
    b.panel(3.0, 3.5, paint, { at: [M.x + 4.6, 0, mf], facing: '+z', shape: 'segmental', depth: 0.1 });
    for (const z of [M.z + M.d / 2 - 2, M.z + M.d / 2 - 5]) archWindow(b, 1.5, 2.2, { at: [M.x + M.w / 2, 1.1, z], facing: '+x', head: 'segmental', frame, glass });
    for (const x of spread(4, -M.w / 2 + 1.6, M.w / 2 - 1.6)) archWindow(b, 1.5, 2.2, { at: [M.x + x, 1.1, M.z - M.d / 2], facing: '-z', head: 'segmental', frame, glass });

    // ---- the foundry, with a louvred roof to let the heat out, and its cupola in the yard
    const ff = F.z + F.d / 2;
    b.box(F.w, F.h, F.d, brick, { at: [F.x, 0, F.z] });
    b.box(F.w + 0.12, 0.5, F.d + 0.12, stone, { at: [F.x, 0, F.z] });
    b.gable(F.w, F.d, 2.6, P.slate, { at: [F.x, F.h, F.z], overhang: 0.3, wall: brick });
    b.box(F.w * 0.7, 0.9, 1.4, P.timberBlack, { at: [F.x, F.h + 2.2, F.z] });
    b.gable(F.w * 0.7 + 0.2, 2.0, 0.5, P.slate, { at: [F.x, F.h + 3.1, F.z], overhang: 0.1 });
    b.panel(2.4, 3.4, stone, { at: [13.75, 0, ff], facing: '+z', shape: 'segmental', depth: 0.05 });
    b.panel(2.0, 3.1, P.oakDark, { at: [13.75, 0, ff], facing: '+z', shape: 'segmental', depth: 0.1 });
    for (const x of spread(4, -F.w / 2 + 1.5, F.w / 2 - 1.5)) archWindow(b, 1.4, 2.0, { at: [F.x + x, 1.4, F.z - F.d / 2], facing: '-z', head: 'segmental', frame, glass });
    for (const z of [-2.5, 2.5]) archWindow(b, 1.4, 2.0, { at: [F.x + F.w / 2, 1.4, F.z + z], facing: '+x', head: 'segmental', frame, glass });
    // the cupola: an iron shaft on legs, its stack and spark arrester, a charging stage and ladder
    const kx = 10.2;
    const kz = -2.2;
    for (const [dx, dz] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) b.cyl(0.08, 1.2, P.castIron, { at: [kx + dx, 0, kz + dz], segs: 5 });
    b.cyl(0.8, 6.3, P.castIron, { at: [kx, 1.2, kz], segs: 12 });
    b.cyl(0.85, 0.2, P.iron, { at: [kx, 1.2, kz], segs: 12 });
    b.box(0.3, 0.25, 0.7, P.iron, { at: [kx, 1.45, kz + 1.0] }); // tapping spout
    b.cyl(0.55, 6.0, P.castIron, { at: [kx, 7.5, kz], segs: 10 });
    b.cyl(0.85, 1.1, P.iron, { at: [kx, 13.5, kz], segs: 10 });
    b.cone(0.95, 0.6, P.iron, { at: [kx, 14.6, kz], segs: 10 });
    b.log(0.25, 1.6, P.iron, { at: [kx + 1.5, 2.0, kz - 0.4] }); // blast main from the fan in the foundry
    b.box(3.4, 0.2, 2.6, P.oakDark, { at: [kx + 0.6, 5.0, kz + 0.2] });
    for (const [dx, dz] of [[-1.1, 1.3], [2.3, 1.3]]) b.box(0.18, 5.0, 0.18, P.castIron, { at: [kx + dx, 0, kz + dz] });
    b.box(3.4, 0.9, 0.05, P.castIron, { at: [kx + 0.6, 5.2, kz + 1.5] });
    b.sym((s) => b.beam([kx + 2.0 + s * 0.25, 0, kz + 3.2], [kx + 2.0 + s * 0.25, 5.2, kz + 1.4], 0.08, 0.08, P.oak));
    for (let i = 1; i < 8; i++) {
      const t = i / 8;
      b.box(0.55, 0.05, 0.05, P.oak, { at: [kx + 2.0, 5.2 * t, kz + 3.2 - 1.8 * t] });
    }
    b.loose(() => {
      b.blob(1.1, P.black, { at: [kx - 0.2, 0, kz + 4.4], stretch: [1.0, 0.55, 0.8] }); // coke
    });

    // ---- boiler house and the square chimney
    const hx = 17.25;
    const hz = -1;
    b.box(4.5, 4.2, 5, brick, { at: [hx, 0, hz] });
    b.gable(4.5, 5, 1.6, P.slate, { at: [hx, 4.2, hz], ridge: 'z', overhang: 0.25, wall: brick });
    b.panel(1.8, 2.6, P.doorBlack, { at: [hx - 0.4, 0, hz + 2.5], facing: '+z', shape: 'segmental' });
    archWindow(b, 1.0, 1.2, { at: [hx + 1.3, 1.6, hz + 2.5], facing: '+z', head: 'segmental', frame, glass });
    const cx = 18;
    const cz2 = 3.2;
    b.box(2.6, 4.0, 2.6, brick, { at: [cx, 0, cz2] });
    b.box(2.8, 0.4, 2.8, stone, { at: [cx, 4.0, cz2] });
    b.cyl(1.55, 20, brick, { at: [cx, 4.4, cz2], rTop: 1.1, segs: 4, rot: [0, Math.PI / 4, 0] });
    b.box(1.9, 0.5, 1.9, brick, { at: [cx, 24.4, cz2] });
    b.box(2.1, 0.35, 2.1, stone, { at: [cx, 24.9, cz2] });
    b.box(1.8, 0.4, 1.8, brick, { at: [cx, 25.25, cz2] });
    b.box(1.6, 1.3, 0.1, P.timberBlack, { at: [cx, 0.3, cz2 + 1.31] }); // soot door
    b.box(1.2, 1.3, cz2 - 1.3 - (hz + 2.5), brick, { at: [cx, 0, (cz2 - 1.3 + hz + 2.5) / 2] }); // flue

    // ---- the yard: setts, castings waiting to go, a jib crane
    b.box(17, 0.03, 9.6, P.cobble, { at: [11.5, 0, 8.4], jitter: false });
    b.box(11.5, 0.03, 7.2, P.cobble, { at: [13.75, 0, 0], jitter: false });
    // a flywheel stood against the wall, and its hub and arms
    const wx = 14.2;
    const wz = 12.3;
    b.loose(() => {
      b.extrude(
        Array.from({ length: 16 }, (_, i) => [Math.cos((i / 16) * Math.PI * 2) * 1.7, Math.sin((i / 16) * Math.PI * 2) * 1.7] as [number, number]),
        0.3,
        P.castIron,
        { at: [wx, 1.75, wz], holes: [Array.from({ length: 16 }, (_, i) => [Math.cos((-i / 16) * Math.PI * 2) * 1.45, Math.sin((-i / 16) * Math.PI * 2) * 1.45] as [number, number])] },
      );
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI + 0.3;
        b.beam([wx - Math.cos(a) * 1.5, 1.75 - Math.sin(a) * 1.5, wz], [wx + Math.cos(a) * 1.5, 1.75 + Math.sin(a) * 1.5, wz], 0.14, 0.14, P.castIron);
      }
      b.log(0.3, 0.5, P.castIron, { at: [wx, 1.45, wz], axis: 'z', segs: 8 });
    });
    // pipes and columns in a stack, and pigs of iron
    b.loose(() => {
      for (const [y, z] of [[0, 10.2], [0, 10.8], [0, 11.4], [0.52, 10.5], [0.52, 11.1]]) b.log(0.27, 3.4, P.castIron, { at: [15.5, y, z - 4.2], segs: 8 });
    });
    b.loose(() => {
      for (let i = 0; i < 4; i++) b.box(1.6, 0.18, 0.5, tint(P.castIron, 0.04), { at: [17.0, i * 0.18, 9.6 + (i % 2) * 0.1], rotY: (i % 2) * 0.15 });
    });
    b.loose(() => {
      for (let i = 0; i < 3; i++) b.box(1.6, 0.18, 0.5, tint(P.castIron, 0.04), { at: [17.0, i * 0.18, 10.4 - (i % 2) * 0.1] });
    });
    // a timber jib crane for loading carts
    b.cyl(0.18, 5.2, P.oak, { at: [12.0, 0, 6.6], segs: 6 });
    b.beam([12.0, 4.9, 6.6], [12.0, 4.4, 10.2], 0.2, 0.25, P.oak);
    b.beam([12.0, 1.8, 6.6], [12.0, 4.4, 9.4], 0.14, 0.14, P.oak);
    b.box(0.04, 2.6, 0.04, P.black, { at: [12.0, 1.8, 10.1] });
    // a flat dray with a gear wheel on it, waiting by the gate
    b.loose(() => {
      b.box(1.8, 0.2, 3.6, P.oak, { at: [6.4, 0.75, 7.4] });
      b.sym((s) => b.log(0.55, 0.12, P.oakDark, { at: [6.4 + s * 0.95, 0, 6.4], segs: 10 }));
      b.sym((s) => b.log(0.42, 0.12, P.oakDark, { at: [6.4 + s * 0.95, 0, 8.6], segs: 10 }));
      b.beam([6.1, 0.85, 9.2], [6.1, 0.4, 11.0], 0.1, 0.1, P.oak);
      b.beam([6.7, 0.85, 9.2], [6.7, 0.4, 11.0], 0.1, 0.1, P.oak);
      b.cyl(1.0, 0.3, P.castIron, { at: [6.4, 0.95, 7.2], segs: 16 });
      b.cyl(0.3, 0.5, P.castIron, { at: [6.4, 0.95, 7.2], segs: 8 });
    });

    b.collider(O.w, O.d, { at: [O.x, 0, O.z] });
    b.collider(E.w + 0.4, E.d, { at: [E.x, 0, E.z] });
    b.collider(M.w, M.d, { at: [M.x, 0, M.z] });
    b.collider(F.w, F.d, { at: [F.x, 0, F.z] });
    b.collider(4.5, 5, { at: [hx, 0, hz] });
    b.collider(2.6, 2.6, { at: [cx, 0, cz2] });
    b.collider(10.6, 0.5, { at: [14.7, 0, gz + 0.15] });
    b.collider(0.5, gz - 1.5, { at: [19.68, 0, (gz + 1.5) / 2] });
    b.collider(1.2, 0.7, { at: [3.6, 0, gz] });
    b.collider(1.2, 0.7, { at: [8.8, 0, gz] });
  },
};
