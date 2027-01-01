import { P, donkey, mix, tint, waterJars, type BuildingDef } from '@ah/kit';
import { Bag, DUST, NJ, fr, openLeaf, patches, road } from './shared';

const HX = 1.95; // half the lane between the house walls
const HW = 3.75; // width of the slice of house on each side
const D = 8.4; // their depth along the lane
const OW = 3.4, OH = 3.55, GT = 0.7, GZ = 1.6; // the arch: opening, height, thickness and where it stands
const RB = -1.9, RF = GZ + GT / 2; // the room over the lane, back and front
const RY = 4.1, RH = 2.7; // its floor and height

export const laneGate: BuildingDef = {
  id: 'lane-gate',
  name: 'Bawwaba: the gate of a quarter',
  style: 'Ottoman provincial',
  date: 'c. 1650 to 1880',
  summary:
    'The town has no wall now. Instead each quarter closes itself: a lane that ends among a few dozen related houses, or houses of one trade or one faith, has a gate (bawwaba) across its mouth, shut soon after the evening prayer. ' +
    'The arch is plastered brick, leaning on the house walls to left and right, and the room over it belongs to one of the houses. ' +
    'A watchman paid by the residents sleeps on the bench beside the door and opens the small wicket to those he knows. ' +
    'It guards perhaps thirty families, where the gate of the river port had guarded thousands.',
  materials: ['Mud brick, plastered and limewashed', 'Fired brick in the arch', 'Acacia and sycamore planks with iron nails', 'Turned wood', 'Palm logs'],
  modelledOn:
    'No single gate: a generic one, after those that survive in the old quarters of Cairo and those shown in the Description de l’Egypte (surveyed 1798 to 1801). The chronicler al-Jabarti records that in 1798 the French had many such doors in Cairo taken down so that troops could pass. We have assumed that the towns of Upper Egypt closed their lanes in the same way.',
  revisions: [
    { year: 1885, note: 'The doors are gone. Police patrols have taken over from the quarter’s own watchman, and a kerosene street lamp hangs from an iron bracket beside the arch. The hooks of the hinges are still in the wall.' },
  ],
  lookFor: [
    { label: 'Plastered brick arch', note: 'A slightly pointed arch across the lane. It carries the room above and frames the door.', at: [0, 3.75, 2.0] },
    { label: 'Wicket', note: 'A small door cut in one of the great leaves. After dark only this was opened, and a stranger had to stoop through it. The leaves were removed in 1885.', at: [1.55, 1.2, 0.2] },
    { label: 'Mashrabiya', note: 'A window of turned wooden bars. From the room over the arch you could see who was at the gate without being seen.', at: [0, 5.4, 2.35] },
    { label: 'Watchman’s bench', note: 'A mastaba, a bench of brick and mud against the wall. The gatekeeper sat, ate and slept on it.', at: [-3.2, 0.55, 4.7] },
    { label: 'Projecting palm logs', note: 'The upper rooms rest on trunks that run through the wall, and their ends show in the lane.', at: [3.6, 3.35, 4.35] },
  ],
  build(b) {
    const lime = P.limewashNile, mud = b.pick([P.mudPlasterNile, mix(P.mudPlasterNile, P.limewashNile, 0.35)]);
    const walls = [mix(lime, mud, 0.25), mud], wood = tint(P.mashrabiyaWood, -0.02);
    const y1885 = b.since(1885), dark = tint(P.nileMud, -0.2);
    road(b, HX, -6, 6, DUST);

    // ---- a slice of house on each side of the lane, cut off square where the neighbours begin
    b.sym((s) => {
      const c = walls[s > 0 ? 0 : 1], h = s > 0 ? 7.2 : 6.6, x = s * (HX + HW / 2);
      b.box(HW, h, D, c, { at: [x, 0, 0] });
      // the foot, darker where damp and passing loads have rubbed it
      const F = new Bag(), id = fr([0, 0, 0]);
      const X0 = Math.min(s * (HX - 0.05), s * (HX + HW + 0.03)), X1 = Math.max(s * (HX - 0.05), s * (HX + HW + 0.03));
      F.box(id, X0, X1, 0, 0.7, -D / 2 - 0.05, D / 2 + 0.05);
      F.add(b, tint(mix(mud, P.nileMud, 0.35), 0));
      b.mudRoof(HW, D, mud, { at: [x, h, 0], parapet: 0.65, only: s > 0 ? ['+z', '-z'] : ['+z', '-z'], spacing: 0.62 });
      // log ends of the first floor
      const L = new Bag();
      for (let i = 0; i < 6; i++) for (const z of [1, -1]) L.box(id, s * (HX + 0.4 + i * 0.58) - 0.08, s * (HX + 0.4 + i * 0.58) + 0.08, 3.25, 3.41, z > 0 ? D / 2 : -D / 2 - 0.18, z > 0 ? D / 2 + 0.18 : -D / 2);
      L.add(b, P.palmLog);
      patches(b, fr([x, 0, D / 2]), -1.7, 1.7, 0.8, h - 0.4, 6, c, { w: 0.9, h: 0.5, spread: 0.03 });
      patches(b, fr([x, 0, -D / 2], Math.PI), -1.7, 1.7, 0.8, h - 0.4, 6, c, { w: 0.9, h: 0.5, spread: 0.03 });
      // street front: a door on the right, small high windows; the back alike
      for (const [z, face, g] of [[D / 2, '+z', 1], [-D / 2, '-z', -1]] as const) {
        const right = s * g > 0;
        if (right) {
          b.panel(1.4, 2.35, P.ablaqCream, { at: [x + 0.55 * s, 0, z], facing: face, shape: 'segmental', depth: 0.08 });
          b.panel(0.98, 2.0, g > 0 ? P.doorTurquoise : wood, { at: [x + 0.55 * s, 0, z], facing: face, depth: 0.12 });
        } else b.panel(0.5, 0.5, dark, { at: [x, 2.3, z], facing: face, depth: 0.09 });
        b.mashrabiya(1.2, 1.35, 0, wood, { at: [x + 0.3 * s, 4.3, z], facing: face, pattern: 'diagonal', hood: 'none' });
        b.box(1.4, 0.1, 0.14, wood, { at: [x + 0.3 * s, 4.2, z + g * 0.04], ...NJ });
      }
      // the outer sides are party walls: blank, with a vent
      for (const z of [-2.2, 1.8]) b.panel(0.35, 0.4, dark, { at: [s * (HX + HW), 5.2, z], facing: s > 0 ? '+x' : '-x', depth: 0.03 });
      // toward the lane: a small high window beyond the gate
      b.panel(0.5, 0.6, dark, { at: [s * HX, 2.5, -3.1], facing: s > 0 ? '-x' : '+x', depth: 0.04 });
    });

    // ---- the arch, and the room it carries over the lane
    b.archway(HX * 2, RY, lime, { at: [0, 0, GZ], t: GT, shape: 'pointed', open: OW, openH: OH, surround: P.romanBrickEgypt, surround2: P.ablaqCream, ...NJ });
    b.box(HX * 2, 0.22, 0.12, P.ablaqRed, { at: [0, RY - 0.1, RF + 0.03], ...NJ });
    const room = mix(lime, mud, 0.12);
    b.box(HX * 2 - 0.02, RH, RF - RB, room, { at: [0, RY, (RF + RB) / 2], ...NJ });
    b.mudRoof(HX * 2 - 0.04, RF - RB, mud, { at: [0, RY + RH, (RF + RB) / 2], parapet: 0.45, spacing: 0.6 });
    for (let i = 0; i < 6; i++) b.box(HX * 2, 0.17, 0.17, P.palmLog, { at: [0, RY - 0.17, RB + 0.15 + i * 0.52], ...NJ });
    b.mashrabiya(1.9, 1.5, 0.55, wood, { at: [0, RY + 0.6, RF], jar: false });
    b.panel(0.7, 0.9, P.windowDark, { at: [0, RY + 0.9, RB], facing: '-z', shape: 'segmental' });
    b.box(1.0, 0.1, 0.14, wood, { at: [0, RY + 0.8, RB - 0.04], ...NJ });

    // ---- roofs: ovens, jars, fuel, a screen of reeds
    b.dome(0.6, P.nileMud, { at: [3.4, 7.3, -2.4], squash: 0.85, segs: 8 });
    b.box(0.3, 0.28, 0.1, tint(P.nileMud, -0.25), { at: [3.4, 7.34, -1.82], ...NJ });
    b.loose(() => {
      for (let i = 0; i < 4; i++) b.box(1.3 - i * 0.1, 0.2, 0.7, tint(P.wheatStubble, i % 2 ? -0.05 : 0), { at: [-4.4, 6.75 + i * 0.2, -3.2], rotY: i * 0.1, ...NJ });
    });
    b.box(1.5, 1.9, 1.7, walls[1], { at: [-4.7, 6.6, 0.6] });
    b.panel(0.75, 1.55, wood, { at: [-3.95, 6.72, 0.6], facing: '+x' });
    b.box(1.65, 0.12, 1.85, P.palmLog, { at: [-4.7, 8.5, 0.6], ...NJ });
    b.box(1.5, 1.1, 0.06, P.reedMat, { at: [4.0, 7.35, 1.6], ...NJ });

    // ---- the watchman's place: bench, mat, water; a donkey tied by the wall
    b.box(2.2, 0.48, 0.65, mud, { at: [-3.5, 0, D / 2 + 0.35], ...NJ });
    b.loose(() => b.box(1.7, 0.05, 0.55, P.reedMat, { at: [-3.5, 0.48, D / 2 + 0.36], ...NJ }));
    b.loose(() => b.box(0.4, 0.14, 0.4, P.reliefRed, { at: [-4.1, 0.53, D / 2 + 0.33], ...NJ }));
    waterJars(b, [-2.95, 0, -4.95], Math.PI, { kind: 'zir', n: 2 });
    donkey(b, [2.75, 0, 5.05], Math.PI / 2);

    // ---- what 1885 changes: the leaves with the wicket and the oil lamp, then the lamp on its bracket
    // the hinge hooks stay
    b.sym((s) => {
      for (const y of [0.6, 2.7]) b.box(0.14, 0.12, 0.16, P.iron, { at: [s * (HX - 0.05), y, GZ - GT / 2 - 0.1], ...NJ });
    });
    if (!y1885) {
      const old = tint(P.palmLog, -0.12);
      b.sym((s) => {
        openLeaf(b, s * (HX - 0.12), -0.6, 1.15, 3.1, -s, old);
        const T = new Bag(), f = fr([s * (HX - 0.18), 0, 0.27], (-s * Math.PI) / 2);
        for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) if (i > 3 || s < 0) T.box(f, -0.72 + j * 0.45, -0.65 + j * 0.45, 0.3 + i * 0.5, 0.37 + i * 0.5, 0, 0.06);
        T.add(b, P.iron);
      });
      // the small door in the right-hand leaf
      b.box(0.05, 1.5, 0.8, tint(P.palmLog, 0.1), { at: [HX - 0.29, 0.35, 0.25], ...NJ });
      b.box(0.04, 1.32, 0.64, tint(P.palmLog, -0.2), { at: [HX - 0.32, 0.43, 0.25], ...NJ });
      b.box(0.06, 0.12, 0.12, P.iron, { at: [HX - 0.33, 1.1, 0.02], ...NJ });
      // the watchman's lamp in its niche
      b.box(0.36, 0.45, 0.05, dark, { at: [-2.35, 1.75, D / 2], ...NJ });
      b.box(0.42, 0.06, 0.2, P.ablaqCream, { at: [-2.35, 1.7, D / 2 + 0.08], ...NJ });
      b.loose(() => b.cone(0.07, 0.18, P.windowLit, { at: [-2.35, 1.8, D / 2 + 0.12], segs: 5, ...NJ }));
      b.light([-2.6, 0.06, D / 2 + 0.9], 3, 0xff9a50);
    } else {
      b.box(0.06, 0.06, 1.1, P.castIron, { at: [-2.2, 3.7, D / 2 + 0.55], ...NJ });
      b.beam([-2.2, 3.1, D / 2], [-2.2, 3.7, D / 2 + 0.8], 0.05, 0.05, P.castIron, NJ);
      b.cyl(0.13, 0.4, P.windowLit, { at: [-2.2, 3.22, D / 2 + 1.0], rTop: 0.2, segs: 4, ...NJ });
      b.cone(0.25, 0.16, P.castIron, { at: [-2.2, 3.6, D / 2 + 1.0], segs: 4, ...NJ });
      b.light([-2.0, 0.06, D / 2 + 1.1], 4.6, 0xffb060);
    }

    b.sym((s) => b.collider(HW, D, { at: [s * (HX + HW / 2), 0, 0] }));
  },
};
