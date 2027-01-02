import { P, donkey, goat, mix, tabun, tint, type BuildingDef } from '@ah/kit';
import { core, BRICK, EARTH, HALF, NJ, WZ, hut, jars, road, roundTower, torch } from './shared';

const H = 5, T = 4, GAP = 1, STONE = 2.6; // half the passage; stone up to here
const FACE = WZ + T / 2, BACK = WZ - T / 2;
const TX = 3.35, R = 2.1;

export const firstWall: BuildingDef = {
  id: 'first-wall',
  name: 'Town wall of field stone',
  style: 'Early Bronze Age fortification',
  date: 'about 2900 to 2500 BC',
  summary:
    'About 3000 BC villages of this country drew together into towns, and many put a wall round themselves. This one is 4 m thick: field stones laid without mortar, then sun-dried brick. ' +
    'Two rounded towers stand out from it, and the way in between them is only 2 m wide, enough for one loaded donkey. ' +
    'No wall of this age has been identified for certain at Gezer itself. The town is given one here because its neighbours had: Tel Yarmuth, in the same foothills, was far more heavily walled. ' +
    'Only the stone part of such walls is found, so the height of the brick and the parapet are estimates.',
  materials: ['Field stone', 'Sun-dried mud brick', 'Mud plaster', 'Timber beams'],
  modelledOn:
    'The wall of Early Bronze Age Arad, in the northern Negev, dug by Ruth Amiran between 1962 and 1984: some 1,200 m long and about 2.4 m thick, with towers of which many are half-round, and narrow gates. The thicker wall here is a step towards those of Tel Yarmuth, dug under Pierre de Miroschedji. The town and its gate are invented.',
  lookFor: [
    { label: 'Half-round tower', note: 'From its sides the defenders could see and strike along the foot of the wall. At Arad such towers stood some 20 to 40 m apart; accounts differ.', at: [TX, 3.2, FACE + R + 0.1] },
    { label: 'Narrow gate', note: 'Two metres wide under a lintel of timber beams. Nobody here yet builds an arch over a gate.', at: [0, 2.6, FACE + 0.15] },
    { label: 'Stone below, brick above', note: 'The stone keeps the damp out of the brick. After four and a half thousand years the brick has washed down and only the stone is left to find.', at: [-9.5, STONE, FACE + 0.1] },
    { label: 'Bench inside the gate', note: 'A low plastered seat by the way in, a place for whoever kept the gate. It is a guess, after the benches along the walls of houses of the time.', at: [2.7, 0.6, BACK - 0.35] },
    { label: 'Broad-room house', note: 'The door is in the long side, the usual plan of the age. The houses stand close behind the wall with only a lane between.', at: [-7.1, 1.3, -6.8] },
  ],
  build(b) {
    const stone = b.pick([P.fieldStone, tint(P.fieldStone, 0.03)]), mud = BRICK;
    road(b, [[0, 15], [0, -15]], 3.6, tint(EARTH, 0.03));
    b.box(39.6, 0.04, 11.8, mix(EARTH, P.mudBrickCanaan, 0.3), { at: [0, 0, -8.9], ...NJ });
    const len = HALF - GAP, brick = { from: STONE, color: mud };
    b.sym((s) => {
      b.casemateWall(len, H, stone, { at: [s * (GAP + len / 2), 0, WZ], form: 'solid', t: T, bay: 6.4, brick, parapet: 'plain', stones: 150, stone: 0.7, course: 0.46, seed: s + 3, collide: true });
      roundTower(b, { x: s * TX, z: FACE - 0.02, r: R, h: H + 0.6, color: stone, brick: { from: STONE + 0.3, color: mud }, stones: 18, course: 0.48, stone: 0.7, parapet: 0.9 });
      core(b, len - 0.1, T - 0.1, s * (GAP + len / 2), WZ);
      b.collider(R * 2 - 0.3, R - 0.2, { at: [s * TX, 0, FACE + R / 2 - 0.1] });
      torch(b, [s * 1.2, 2.3, FACE + 1.05], [0, 0.1, FACE + 2.6], 4);
      // the jambs of the gate: larger stones on end
      for (const z of [FACE - 0.4, BACK + 0.4]) b.box(0.16, 2.25, 0.7, tint(P.mizziLimestone, 0.02), { at: [s * (GAP - 0.06), 0, z], ...NJ });
    });
    // over the passage: beams, brickwork, the parapet carried across
    for (let i = 0; i < 7; i++) b.box(GAP * 2 + 0.9, 0.26, 0.42, P.cedarBeam, { at: [0, 2.3, BACK + 0.3 + i * 0.567], ...NJ });
    b.box(GAP * 2, H - 2.56, T - 0.02, mud, { at: [0, 2.56, WZ], ...NJ });
    b.box(GAP * 2, 1.09, 0.45, mud, { at: [0, H, FACE - 0.225], ...NJ });
    b.box(0.1, 2.1, 1.75, P.cedarBeam, { at: [-GAP + 0.12, 0.05, BACK + 1.9], ...NJ }); // the door, open
    // inside: the bench, and a stair up to the walk
    b.box(3, 0.45, 0.6, P.limePlasterLevant, { at: [2.7, 0, BACK - 0.3], ...NJ });
    b.stairs(1.3, H, 6.6, 15, tint(stone, -0.02), { at: [-6.6, 0, BACK - 0.65], rotY: Math.PI / 2 });
    b.collider(6.6, 1.3, { at: [-6.6, 0, BACK - 0.65] });
    // the houses
    const huts: [number, number, number, number, number][] = [[-7.1, -9.1, 6.2, 4.2, 0], [7.4, -8.2, 6.6, 4.2, 0], [-15, -8.6, 6, 4, 0], [15.4, -9.2, 5.6, 4.2, 0], [-12.4, -13, 5.6, 3.2, 0], [7.6, -13, 5.4, 3.2, 0]];
    huts.forEach(([x, z, w, d, r], i) => { hut(b, x, z, w, d, r, tint(mud, (i % 3) * 0.02 - 0.02), i + 2); b.collider(w, d, { at: [x, 0, z] }); });
    b.silo(0.85, 1.7, tint(mud, 0.03), { at: [13.6, 0, -13.2], form: 'beehive' });
    jars(b, [9.2, 0.04, -5.7], 3);
    tabun(b, [-3.6, 0.04, -12.4], 0.6, { r: 0.5, lit: true });
    b.light([-3.6, 0.1, -11.6], 2.4, 0xff8a44);
    donkey(b, [0.7, 0.06, 10.4], Math.PI, { panniers: true });
    goat(b, [-4.4, 0.04, -5.2], 1.1);
    goat(b, [-8.6, 0, 8.2], 2.2, { grazing: true });
    goat(b, [-10.4, 0, 7], 0.6, { grazing: true });
    for (const [x, z, r] of [[6.4, 5.2, 0.5], [8, 4.4, 0.35], [-12, 3.6, 0.45], [14, 4.8, 0.4]]) b.blob(r, stone, { at: [x, r * 0.4, z], detail: 0 });
  },
};
