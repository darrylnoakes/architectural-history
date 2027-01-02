import { P, donkey, goat, sheep, tabun, tint, type BuildingDef } from '@ah/kit';
import { core, BEND, EARTH, HALF, LOWER, NJ, drainSlabs, ironGate, jars, lowerGatehouse, road, roomZ, stall, torch, trough } from './shared';

const OT = 2.6, OH = 3.6; // the outer wall

export const fourChamberGate: BuildingDef = {
  id: 'four-chamber-gate',
  name: 'The gate narrowed to four chambers',
  style: 'Iron Age II, kingdom of Israel',
  date: 'about 920 to 733 BC',
  summary:
    'The same gate after a fire. The two inner rooms have been filled in, which leaves four, the threshold is higher, and the front towers are patched up in plain rubble. ' +
    'The rooms in the town wall are packed solid, and a second wall with stepped faces stands in front of it. ' +
    'Between the two is the busiest place in town. In the stories of the Bible the gate is where elders judge, land changes hands and prices are cried. ' +
    'In 734 to 732 BC Tiglath-pileser III of Assyria campaigned here. A relief from his palace at Nimrud, now known only from a drawing, shows soldiers with a siege engine attacking a walled town labelled Gazru, usually taken to be Gezer.',
  materials: ['Field stone', 'Reused ashlar', 'Mud brick and mud plaster', 'Timber', 'Packed earth and rubble'],
  modelledOn:
    'Gezer strata 7 and 6, dug by William Dever and, from 2006 to 2017, by Steven Ortiz and Samuel Wolff, who found the houses beside the wall burnt and connect the fire with the Assyrians. Radiocarbon dates published in 2023 place the rebuilding in the second half of the tenth century BC. The date of the outer wall is disputed: Dever puts it in the Late Bronze Age, others in this period or later. How the towers were patched and the wall rooms packed is shown in simplified form, and the stalls, the trough and the upper storey are reconstructed.',
  lookFor: [
    { label: 'Blocked chamber', note: 'The third room on each side was filled with stones and earth. Gates with six, four and two chambers are found, but the number is not a safe guide to the date.', at: [2, 1.9, roomZ(2)] },
    { label: 'Tower rebuilt in rubble', note: 'The cut stone of the first gate cracked in the fire. Nobody paid for more, so field stones took its place.', at: [-4.7, 1.5, 5.6] },
    { label: 'Wall with offsets', note: 'Each length stands half a metre forward or back of the next. It breaks up a long wall and gives a view along its face.', at: [-10.5, 2.2, LOWER.z + OT / 2 + 0.15] },
    { label: 'Market at the gate', note: 'Farmers sold here before they had to go in. A trough watered the animals.', at: [-12.5, 2.2, 5.6] },
    { label: 'Raised threshold', note: 'Streets rise as mud and rubbish build up, so the sill was laid again at a higher level.', at: [0, 0.5, 1.9] },
  ],
  revisions: [{ year: -760, note: 'One of the rooms of the gate is shown in daily use as a kitchen and store, with a clay oven and a row of jars. This was not checked against the excavation reports, and the year is approximate.' }],
  build(b) {
    const way = tint(EARTH, 0.01), stone = P.mizziLimestone;
    road(b, [[0, -13.8], [0, -15]], 4.4, way);
    road(b, BEND, 4, way);
    b.box(7.6, 0.05, 1.9, way, { at: [2, 0, 13.95], ...NJ });
    ironGate(b, 'four');
    lowerGatehouse(b);
    drainSlabs(b, [[0, 5.6], [0, 6.6], [3.6, 8.6], [4, 9.6], [4, 14]], tint(stone, 0.02));
    // the outer wall, from the plot's edge to the lower gatehouse on each side
    const xl = LOWER.x - LOWER.passage / 2 - LOWER.w + 0.2, xr = LOWER.x + LOWER.passage / 2 + LOWER.w - 0.2;
    const outer = { form: 'offset' as const, t: OT, step: 0.45, bay: 3.8, brick: { from: 1.7, color: P.mudPlasterLevant }, parapet: 'plain' as const, stones: 24, course: 0.5, stone: 0.85, collide: true };
    b.casemateWall(xl + HALF, OH, P.fieldStone, { ...outer, at: [(xl - HALF) / 2, 0, LOWER.z], seed: 3 });
    b.casemateWall(HALF - xr, OH, P.fieldStone, { ...outer, at: [(xr + HALF) / 2, 0, LOWER.z], seed: 5 });
    core(b, xl + HALF - 0.1, OT - 0.6, (xl - HALF) / 2, LOWER.z);
    core(b, HALF - xr - 0.1, OT - 0.6, (xr + HALF) / 2, LOWER.z);
    b.sym((s) => torch(b, [LOWER.x + s * 1.8, 2.6, LOWER.z + 1.82], [LOWER.x, 0.1, LOWER.z + 2.4], 4));
    // the market in the space between the walls
    b.box(39.6, 0.03, 8, tint(EARTH, -0.02), { at: [0, 0, 5.6], ...NJ });
    stall(b, -12.5, 5.6, P.goatHair);
    stall(b, -16.6, 5.4, P.linenSail, 0.06);
    stall(b, 13, 4.8, P.khakiCanvas, -0.05);
    trough(b, [-4.6, 0, 8.4], 2.6);
    donkey(b, [-7.2, 0, 8.2], 1.5, { panniers: true });
    for (const [x, z, r] of [[16.2, 7, 0.4], [16.8, 8, 3.4]]) sheep(b, [x, 0, z], r);
    goat(b, [11, 0, 7.6], 1.2);
    jars(b, [-10.4, 0.03, 3.2], 4);
    if (b.since(-760)) {
      const z = roomZ(0);
      tabun(b, [4.1, 0.06, z - 0.2], -Math.PI / 2, { r: 0.55, lit: true });
      jars(b, [5.75, 0.44, z - 0.9], 4, 0, 0.5, 0.9);
      b.light([4, 0.1, z], 3, 0xff8a44);
    }
  },
};
