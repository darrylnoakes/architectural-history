import { P, cow, camel, donkey, mix, tint, type BuildingDef } from '@ah/kit';
import { Bag, DARK, EMBER, STILL, bars, boxes, caneStack, grid, ground, heap, matShelter, panes, pots, ring, smoke, yard, type Bx, type P2, type V } from './shared';

/*
 * The hall lies along the back, x -15 to 8, open to the yard through five pointed arches; the furnace
 * and its four pans run along its back wall. The ox mill turns in the yard at the left, the beam press
 * beside it, and the cone moulds drip under a reed roof on the right.
 */
const X0 = -15, X1 = 8, Z0 = -14.8, Z1 = -5.6, HH = 4.6;
const MX = -9.0, MZ = 3.4; // the mill

export const sugarPress: BuildingDef = {
  id: 'sugar-press',
  name: 'Sugar press',
  style: 'Ayyubid and Mamluk industry',
  date: 'c. AD 1250',
  summary:
    'Cane is cut small, crushed under a stone turned by oxen and squeezed under a beam. The juice is boiled thick, strained through wool, boiled again and poured into cone-shaped moulds of clay; dark molasses drips out below and the white sugar stays. ' +
    'Emirs and the sultan’s own office ran many of these works, which ate cane, oxen and fuel in huge amounts. The historian al-Maqrizi writes that Qift, a day’s walk from here, still had forty refineries and six presses after 1300. ' +
    'Egypt sold sugar to Syria, Italy and beyond before the Americas grew any.',
  materials: ['fired brick', 'palm logs', 'granite mill stone', 'copper pans', 'baked clay cones'],
  modelledOn:
    'No medieval sugar works has been excavated and planned on this bend. The order of work follows al-Nuwayri, an official who described sugar making at Qus in the early 1300s. He speaks of oxen turning the mill but not of how the stone stood: the upright stone on its edge is a guess from later presses.',
  lookFor: [
    { label: 'Ox mill', note: 'An upright stone rolls round a stone bed and crushes the chopped cane. The oxen work in shifts, day and night, while the harvest lasts.', at: [MX, 2.6, MZ] },
    { label: 'Beam press', note: 'Crushed cane is packed in baskets and squeezed again with a long beam and a screw.', at: [-1.0, 2.9, 4.2] },
    { label: 'Copper pans', note: 'Four in a row over one long furnace. The juice is ladled on from pan to pan as it thickens.', at: [-3.6, 1.7, -12.4] },
    { label: 'Cone moulds', note: 'The syrup sets in clay cones with a hole at the tip. Each drips molasses into a jar for weeks.', at: [11.8, 1.6, -0.6] },
    { label: 'Fired brick', note: 'Hall and furnace are of red brick and lime, as they must stand heat and steam.', at: [7.0, 3.6, -5.6] },
  ],
  build(b) {
    const brick = mix(P.redBrickInfill, P.romanBrickEgypt, b.range(0.3, 0.6)), wall = mix(P.mudPlasterNile, P.mudBrickEgypt, 0.35), earth = mix(P.nileMud, P.desertSand, 0.65), cane = mix(P.caneGreen, P.wheatStubble, 0.45), bag = 0xcbb98a;
    ground(b, [[-16.4, -15.8], [16.4, -15.8], [16.4, 15.8], [-16.4, 15.8]], earth);
    yard(b, [-16.4, 16.4, -15.8, 14.6], 1.8, 0.5, wall, [['+z', 2.4, 3.4]]);
    boxes(b, [[0.35, 0, 14.35, 0.8, 3.0, 0.9], [4.45, 0, 14.35, 0.8, 3.0, 0.9], [2.4, 2.85, 14.35, 4.9, 0.35, 0.7]], brick);

    // ---- the hall
    const w = X1 - X0, d = Z1 - Z0, cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2, t = 0.55;
    boxes(b, [[cx, 0, Z0 + t / 2, w, HH, t], [X0 + t / 2, 0, cz, t, HH, d - 2 * t], [X1 - t / 2, 0, cz, t, HH, d - 2 * t]], brick);
    b.archWall(w, HH, t, brick, { at: [cx, 0, Z1 - t / 2], openings: 5, openW: 3.1, openH: 3.5, shape: 'pointed' });
    for (const [q, ww, dd, x, z] of [[0, w, t, cx, Z0 + t / 2], [1, t, d, X0 + t / 2, cz], [2, t, d, X1 - t / 2, cz]]) void q, b.collider(ww, dd, { at: [x, 0, z] });
    for (let i = 0; i < 6; i++) b.collider(1.4, t, { at: [X0 + (i * w) / 5, 0, Z1 - t / 2] });
    boxes(b, [[cx, 0.02, cz, w - 1.1, 0.06, d - 1.1]], tint(brick, 0.08));
    // slits high in the back and ends for steam
    panes(b, [0, 1, 2, 3, 4, 5].map((i) => [[X0 + 2.2 + i * 3.7, 3.1, Z0], 0.5, 0.75] as [V, number, number]), '-z', DARK, STILL);
    panes(b, [-12.5, -8].map((z) => [[X1, 2.9, z], 0.5, 0.75] as [V, number, number]), '+x', DARK, STILL); panes(b, [-12.5, -8].map((z) => [[X0, 2.9, z], 0.5, 0.75] as [V, number, number]), '-x', DARK, STILL);
    if (!b.cutaway) {
      b.mudRoof(w, d, mix(wall, brick, 0.2), { at: [cx, HH, cz], parapet: 0.55, only: ['+z'], spacing: 1.15 });
      // the vent over the pans: a raised lantern with open sides
      boxes(b, [[-4.6, HH + 0.2, -12.4, 9.0, 0.55, 2.2]], brick); boxes(b, [[-4.6, HH + 0.72, -12.4, 8.6, 0.55, 1.9]], DARK, STILL);
      boxes(b, [-8.8, -6.0, -3.2, -0.4].map((x) => [x, HH + 0.7, -12.4, 0.35, 0.62, 2.1] as Bx), brick); boxes(b, [[-4.6, HH + 1.3, -12.4, 9.4, 0.16, 2.6]], wall);
      smoke(b, [-2, HH + 1.3, -12.2], 0.6, 0xe2ded6, 4, 0.18, 0.14);
    }

    // ---- furnace, pans, flue
    boxes(b, [[-4.6, 0.05, -12.4, 9.6, 0.95, 2.3]], tint(brick, -0.05));
    const PN = new Bag(), J = new Bag(), px = [-8.2, -5.8, -3.4, -1.0];
    for (const x of px) { PN.turn(x, -12.4, [[0.92, 1.0], [1.05, 1.3], [0.95, 1.3], [0.85, 1.12]], 12); J.turn(x, -12.4, [[0.92, 1.2], [0, 1.22]], 12); }
    PN.put(b, P.coppi); J.put(b, 0xa9762f, STILL);
    for (const x of px) { b.panel(0.7, 0.6, DARK, { at: [x, 0.05, -11.24], facing: '+z', shape: 'round', ...STILL }); b.panel(0.52, 0.34, EMBER, { at: [x, 0.07, -11.21], facing: '+z', shape: 'round', glow: true, ...STILL }); }
    b.light([-7, 0, -9.9], 4.5, 0xff9a4a); b.light([-2.2, 0, -9.9], 4.5, 0xff9a4a); b.collider(9.6, 2.3, { at: [-4.6, 0, -12.4] });
    b.box(1.5, 7.6, 1.5, brick, { at: [1.4, 0, -13.2] }); boxes(b, [[1.4, 7.2, -13.2, 1.8, 0.25, 1.8], [1.4, 7.6, -13.2, 1.2, 0.05, 1.2]], tint(brick, -0.06)); b.box(0.9, 0.04, 0.9, DARK, { at: [1.4, 7.66, -13.2], ...STILL });
    smoke(b, [1.4, 7.8, -13.2], 0.7, 0x8d8880, 5, 0.2, 0.16);
    // the cutting floor at the left-hand end; strained juice in jars; ladles
    const C = new Bag(); caneStack(C, -12.8, -7.6, 3.0, 1.6, 0.8); b.loose(() => C.put(b, cane));
    boxes(b, [[-12.4, 0.05, -10.4, 2.6, 0.5, 0.6]], P.oakSilver);
    pots(b, [...grid(3.4, 6.6, 5, -13.7, -12.5, 2, 0.05, 0.05)], [[0.12, 0], [0.32, 0.4], [0.3, 0.75], [0.18, 0.9], [0.22, 1.0], [0, 0.92]], P.terracotta, { n: 7 });
    pots(b, [[4.4, 0.05, -9.4], [5.4, 0.05, -9.2]], [[0.55, 0], [0.7, 0.7], [0.6, 0.72], [0.55, 0.5], [0, 0.5]], P.coppi, { n: 10 });

    // ---- the ox mill: bed, gutter, upright stone on its axle, pole and two oxen
    ground(b, ring(MX, MZ, 5.4, 5.4, 18, 0.03), mix(earth, P.floodSilt, 0.22), 0.07);
    const gr = P.aswanGranite;
    new Bag().turn(MX, MZ, [[2.35, 0], [2.3, 0.62], [2.05, 0.62], [2.0, 0.48], [0.35, 0.48]], 18).put(b, tint(P.silsilaSandstone, -0.03));
    b.cyl(0.2, 2.7, P.oakDark, { at: [MX, 0.3, MZ], segs: 8 });
    const R1 = new Bag();
    R1.roll(1.25, 1.42, 0, 0.94, 0.42, 'x', 18);
    b.group({ at: [MX, 0, MZ], rotY: 0.5 }, () => {
      R1.put(b, gr);
      bars(b, [[[-0.1, 1.42, 0], [4.7, 1.42, 0], 0.18], [[4.6, 1.42, -0.9], [4.6, 1.3, 0.9], 0.13]], P.oak);
      cow(b, [4.7, 0.04, -1.9], Math.PI, { color: 0xb48a66 });
    });
    // crushed cane on the bed and the juice jar
    heap(b, MX - 0.9, MZ - 0.7, 0.7, 0.35, bag, { y: 0.46, n: 7 });
    pots(b, [[MX + 1.6, 0.04, MZ + 2.4]], [[0.3, 0], [0.42, 0.4], [0.36, 0.42], [0, 0.3]], P.terracotta, { n: 9 });
    b.collider(4.7, 4.7, { at: [MX, 0, MZ] });

    // ---- the beam press
    const F = new Bag();
    for (const x of [-3.2, 1.6]) for (const z of [3.5, 4.5]) F.box(x, 0, z, 0.3, 3.0, 0.24);
    F.box(-3.2, 2.7, 4.0, 0.34, 0.3, 1.3); F.box(1.6, 2.7, 4.0, 0.34, 0.3, 1.3);
    F.bar([-3.7, 1.55, 4.0], [2.6, 2.1, 4.0], 0.42);
    F.put(b, P.oakDark);
    b.cyl(0.11, 2.6, P.oak, { at: [2.3, 0.3, 4.0], segs: 7 }); b.cyl(0.55, 0.5, gr, { at: [2.3, 0.02, 4.0], segs: 9 }); bars(b, [[[1.5, 0.9, 4.0], [3.1, 0.9, 4.0], 0.09]], P.oak);
    b.box(1.5, 0.45, 1.5, P.silsilaSandstone, { at: [-1.6, 0.03, 4.0] });
    pots(b, [[-1.6, 0.48, 4.0], [-1.6, 0.78, 4.0], [-1.6, 1.08, 4.0]], [[0.5, 0], [0.56, 0.14], [0.5, 0.28], [0, 0.28]], P.reedMat, { n: 10, vary: 0 });
    b.collider(6.4, 1.4, { at: [-0.7, 0, 4.0] });

    // ---- the drip shed on the right: racks of cones over jars
    b.group({ at: [12.2, 0, -0.4], rotY: -Math.PI / 2 }, () => matShelter(b, -8, 8, -2.6, 2.4, 3.0, 2.5, { bays: 5 }));
    const cone: P2[] = [[0.035, 0], [0.21, 0.56], [0, 0.5]], jar: P2[] = [[0.1, 0], [0.2, 0.2], [0.11, 0.42], [0, 0.42]], cs: V[] = [];
    for (const x of [10.6, 12.3]) for (let r = 0; r < 2; r++) for (let i = 0; i < 11; i++) cs.push([x + r * 0.6, 0.72, -7.4 + i * 1.33]);
    pots(b, cs, cone, P.terracotta, { n: 6, vary: 0.02 }); pots(b, cs.map(([x, , z]) => [x, 0.04, z]), jar, tint(P.terracotta, -0.07), { n: 5, vary: 0 });
    const RK = new Bag();
    for (const x of [10.6, 12.3]) { for (const s of [-0.22, 0.3, 0.82]) RK.box(x + s, 1.02, -0.7, 0.07, 0.07, 14.6); for (let i = 0; i < 4; i++) RK.box(x + 0.3, 0, -7.6 + i * 4.6, 1.2, 1.03, 0.09); }
    b.loose(() => b.loose(() => RK.put(b, P.oakSilver)));
    pots(b, grid(14.4, 14.9, 2, 1.5, 6.5, 7, 0.04, 0.04), [[0.24, 0], [0.05, 0.6], [0, 0.62]], P.white, { n: 7, ...STILL });
    b.light([12, 0, -5], 3, 0xffb060); b.collider(2.6, 14.6, { at: [11.75, 0, -0.7] });

    // ---- cane coming in, crushed cane (the fuel) going out
    const S = new Bag(); caneStack(S, -11.4, 11.6, 5.0, 2.6, 1.5); caneStack(S, -6.2, 12.2, 4.0, 1.8, 1.0); b.loose(() => S.put(b, cane));
    heap(b, 5.6, -2.0, 2.0, 1.5, bag, { sz: 0.8, n: 11 });
    camel(b, [6.0, 0.04, 8.6], -1.9, { load: cane }); donkey(b, [-2.2, 0.04, 9.4], 2.0, { panniers: cane });
    pots(b, [[14.6, 0.04, 10.4], [13.8, 0.04, 10.9], [14.8, 0.04, 11.5]], [[0.12, 0], [0.36, 0.45], [0.32, 0.8], [0.2, 0.95], [0.24, 1.05], [0, 1]], P.terracotta);
  },
};
