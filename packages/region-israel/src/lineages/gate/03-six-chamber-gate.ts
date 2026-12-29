import { P, camel, donkey, tint, type BuildingDef } from '@ah/kit';
import { BEND, EARTH, IRON, LOWER, NJ, WZ, drainSlabs, ironGate, jars, lowerGatehouse, road, roomZ, torch } from './shared';

export const sixChamberGate: BuildingDef = {
  id: 'six-chamber-gate',
  name: 'Six-chambered gate',
  style: 'Iron Age II royal building',
  date: 'about 960 to 920 BC',
  summary:
    'The town lies on a border of the new kingdom in the hills, and someone with royal masons gives it a gate. Six rooms open off the passage, three on each side, with plastered benches. ' +
    'The two front towers are of cut stone laid in headers and stretchers, a finish found mostly in royal buildings, and the wall at each side is double, with rooms inside it. ' +
    'The Book of Kings says that Pharaoh burnt Gezer and gave it to his daughter, Solomon’s wife, and that Solomon built at Hazor, Megiddo and Gezer. ' +
    'The date is argued over: the excavators, and radiocarbon dates published in 2023, put this gate in the tenth century BC, while others have put such gates in the ninth. None of this says who built it. Only the lower walls were found: the upper storey and roof are worked out from their thickness.',
  materials: ['Ashlar limestone', 'Field stone', 'Mud brick and mud plaster', 'Cedar and local timber', 'Lime plaster'],
  modelledOn:
    'The gate of Gezer, about 19 m deep and 16 m wide; the model is 2 m shallower. R. A. S. Macalister drew half of it after his dig of 1902 to 1909 and called it part of a Maccabean castle. In the late 1950s Yigael Yadin recognised it in Macalister’s plan by comparing Hazor and Megiddo, and William Dever’s team dug it in the years round 1970. The lower gatehouse follows the one found down the slope at Gezer; its position, and the court between the two, are simplified.',
  influences: ['phoenician-ashlar'],
  lookFor: [
    { label: 'Headers and stretchers', note: 'Blocks laid in turn endways and lengthways bind the face to the core. Such work is known from royal buildings of Israel and Judah.', at: [-4.7, 1.8, 5.6] },
    { label: 'Chamber with a bench', note: 'One of six. Guards, traders and elders could sit here in the shade: the bench of lime plaster runs round three sides.', at: [5, 0.6, roomZ(1)] },
    { label: 'Casemate wall', note: 'Two thinner walls with rooms between cost less stone than one thick one, and the rooms could hold stores or be packed with earth in a siege.', at: [14, 2.6, WZ + IRON.wallT / 2 + 0.1] },
    { label: 'Drain under the road', note: 'Winter rain from the whole town left through the gate, in a stone channel covered with slabs.', at: [0, 0.2, 6.6] },
    { label: 'Lower gatehouse', note: 'The road comes in at one side and has to bend before it reaches the main gate, under the eyes of the towers all the way.', at: [LOWER.x, 3.8, LOWER.z + LOWER.d / 2 + 0.1] },
  ],
  build(b) {
    const way = tint(EARTH, 0.03), stone = P.mizziLimestone;
    road(b, [[0, -13.8], [0, -15]], 4.4, way);
    road(b, BEND, 4, way);
    b.box(7.6, 0.05, 1.9, way, { at: [2, 0, 13.95], ...NJ }); // the road reaches the plot at its middle
    b.box(17.2, 0.03, 8.6, tint(EARTH, -0.03), { at: [0.4, 0, 5.8], ...NJ });
    ironGate(b, 'six');
    lowerGatehouse(b);
    drainSlabs(b, [[0, 5.6], [0, 6.6], [3.6, 8.6], [4, 9.6], [4, 14]], tint(stone, 0.02));
    // low walls close the court between the two gates
    const w = { manner: 'rubble' as const, course: 0.45, stones: 40, ...NJ };
    b.ashlar(8.3, 2, 1.1, stone, { ...w, at: [-4.85, 0, LOWER.z], only: ['+z', '-z'], seed: 2 });
    b.ashlar(1.1, 2, 8.6, stone, { ...w, at: [-8.45, 0, 6.25], only: ['+x', '-x'], seed: 3 });
    b.ashlar(1.1, 2, 10.1, stone, { ...w, at: [9.25, 0, 6.6], only: ['+x', '-x'], seed: 4 });
    b.collider(8.3, 1.1, { at: [-4.85, 0, LOWER.z] });
    b.collider(1.1, 8.6, { at: [-8.45, 0, 6.25] });
    b.collider(1.1, 10.1, { at: [9.25, 0, 6.6] });
    b.sym((s) => torch(b, [LOWER.x + s * 1.8, 2.6, LOWER.z + 1.82], [LOWER.x, 0.1, LOWER.z + 2.4], 4));
    jars(b, [-7, 0.05, 9.3], 4);
    donkey(b, [-5, 0, 7.6], 1.9, { panniers: true });
    camel(b, [13.6, 0, 8.4], 2.6, { kneeling: true, load: true });
  },
};
