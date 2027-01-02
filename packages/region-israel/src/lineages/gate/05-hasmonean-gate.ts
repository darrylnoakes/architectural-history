import { P, donkey, mix, tint, type BuildingDef } from '@ah/kit';
import { core, DARK, EARTH, HALF, NJ, WZ, jars, road, roundTower, torch, type XY } from './shared';

const T = 5, FACE = WZ + T / 2, BACK = WZ - T / 2; // the old wall, 1.5 and -3.5
const OLD = 2.2, UP = 5.4, UT = 3.2; // height of the old stump, of the new wall on it, its thickness
const GX = 3, DOOR = 1.3, GH = 6.4; // the gate block, half its door, its height
const BATH: XY = [10, -10];

export const hasmoneanGate: BuildingDef = {
  id: 'hasmonean-gate',
  name: 'The Hasmoneans’ defences',
  style: 'Hellenistic fortification',
  date: 'about 145 to 50 BC',
  summary:
    'For most of six centuries the gate lay in ruin. Then the town, now called Gazara, became a fortress in the war between the Seleucid kings and the Hasmonean family. The First Book of Maccabees says that the general Bacchides fortified it about 160 BC, and that about 142 BC Simon besieged it, put its people out, cleansed the houses where there were idols, settled men who kept the Law and built a house there for himself. ' +
    'The builders save work: they stand on the old wall, stiffen it with rounded towers and make a narrow new gate behind a screen. ' +
    'This is the last wall the town has. In the next century the people move down to the crossroads, and the town on the plain is shown without a wall in every age, though a traveller of 1047 described strong walls and iron gates at Ramla.',
  materials: ['Limestone blocks with rough bosses', 'Reused Iron Age ashlar', 'Field stone', 'Lime plaster', 'Timber'],
  modelledOn:
    'The wall of Gezer, to which half-round towers were added; William Dever dates them to the Hellenistic age and connects them with Bacchides or Simon. Macalister had given the name of Maccabean castle to what proved to be a much older gate. The stepped baths follow those Macalister dug at Gezer, which Ronny Reich recognised as Jewish ritual baths. The screen and the bent way in are a reconstruction, after other fortresses of the time.',
  lookFor: [
    { label: 'Rounded bastion', note: 'A half-round tower has no corner for a ram to break and lets the defenders shoot in every direction.', at: [7.4, 3.6, FACE + 2.95] },
    { label: 'Rough bosses', note: 'Only a margin round each block is cut flat and the middle is left as it came from the quarry. It is quick, and it looks strong.', at: [-1, 2.2, 8.35] },
    { label: 'The old wall below', note: 'The Iron Age stones, six or eight centuries old by now, serve as a footing. The new wall on top is thinner.', at: [-12.2, 1.6, FACE + 0.1] },
    { label: 'Bent way in', note: 'The screen hides the door. Whoever comes has to turn twice, with a tower at his side, and a ram has no room to swing.', at: [3.6, 0.3, 5.6] },
    { label: 'Ritual bath', note: 'A plastered pool with steps, filled by rain, for washing as the Law required. The first ones date from about this time; the town’s new settlers had several.', at: [BATH[0], 0.4, BATH[1] + 1.4] },
  ],
  build(b) {
    const stone = P.mizziLimestone, old = tint(P.fieldStone, -0.02), way = tint(EARTH, 0.03), plaster = P.limePlasterLevant;
    const boss = { manner: 'drafted' as const, boss: 'rough' as const, course: 0.62, stone: 1.1 };
    road(b, [[0, 15], [0, 11.4], [2, 9.6], [4.1, 7.6], [3.6, 5.4], [1.2, 4], [0, 2.6], [0, -15]], 3.4, way);

    b.box(6.2, 0.04, 5.5, tint(EARTH, -0.02), { at: [0.2, 0, 4.3], ...NJ });
    b.box(16.4, 0.03, 11.4, tint(EARTH, -0.02), { at: [-9.8, 0, -9.2], ...NJ });
    b.box(3.9, 0.03, 11.4, tint(EARTH, -0.02), { at: [3.6, 0, -9.2], ...NJ });

    // ---- the old wall as a footing, and the thinner wall of rubble on it
    const len = HALF - GX + 0.2, cx = HALF - len / 2;
    b.sym((s) => {
      b.casemateWall(len, OLD, old, { at: [s * cx, 0, WZ], form: 'solid', t: T, bay: 6, parapet: 'none', stones: 90, course: 0.5, stone: 0.9, seed: s + 6, collide: true });
      b.ashlar(len, UP - OLD, UT, tint(stone, -0.01), { at: [s * cx, OLD, WZ + 0.5], manner: 'rubble', course: 0.4, stone: 0.8, stones: 100, only: ['+z', '-z'], seed: s + 2, ...NJ });
      core(b, len - 0.1, T - 0.1, s * cx, WZ);
      b.box(len, 0.85, 0.5, stone, { at: [s * cx, UP, WZ + 0.5 + UT / 2 - 0.25], ...NJ });
      for (const [x, r, h] of [[7.4, 2.8, 6.1], [15.6, 2.5, 5.8]]) {
        roundTower(b, { x: s * x, z: FACE - 0.03, r, h, color: tint(stone, 0.02), ...boss, segs: 6, stones: 9, brick: { from: 3.7, color: stone }, parapet: 0.85 });
        b.collider(r * 2 - 0.4, r - 0.2, { at: [s * x, 0, FACE + r / 2 - 0.1] });
      }
    });

    // ---- the gate: two piers of blocks from the old gate, rougher work above, one door
    const pw = GX - DOOR;
    b.sym((s) => {
      core(b, pw - 0.1, T + 0.3, s * (DOOR + pw / 2), WZ);
      const x = s * (DOOR + pw / 2), sides = ['+z', '-z', s > 0 ? '-x' : '+x'] as ('+z' | '-z' | '+x' | '-x')[];
      b.ashlar(pw, 1.8, T + 0.4, P.melekeLimestone, { at: [x, 0, WZ], manner: 'header-stretcher', course: 0.45, stone: 0.9, stones: 60, only: sides, seed: s + 5, ...NJ });
      b.ashlar(pw, GH - 1.8, T + 0.4, stone, { at: [x, 1.8, WZ], ...boss, stones: 16, only: ['+z'], ...NJ });
      b.collider(pw, T + 0.4, { at: [x, 0, WZ] });
      b.box(0.1, 2.7, 1.15, P.cedarBeam, { at: [s * (DOOR - 0.08), 0.06, FACE - 1.3], ...NJ });
    });
    b.box(DOOR * 2 + 1, 0.55, T + 0.44, P.melekeLimestone, { at: [0, 2.85, WZ], ...NJ });
    b.box(DOOR * 2, GH - 3.4, T + 0.36, stone, { at: [0, 3.4, WZ], ...NJ });
    b.box(GX * 2, 0.14, T + 0.4, plaster, { at: [0, GH, WZ], ...NJ });
    for (const e of [1, -1]) {
      b.box(GX * 2, 0.9, 0.45, stone, { at: [0, GH, WZ + e * (T / 2 - 0.02)], ...NJ });
      b.box(0.45, 0.9, T - 0.5, stone, { at: [e * (GX - 0.225), GH, WZ], ...NJ });
      b.panel(0.3, 0.9, DARK, { at: [e * 1, 4.3, FACE + 0.2], depth: 0.02 });
    }

    // ---- the screen in front: closed ahead and on the left, open on the right under the bastion
    const SH = 3.7;
    b.ashlar(6.4, SH, 1.2, stone, { at: [-0.8, 0, 7.6], ...boss, stone: 0.95, stones: 44, only: ['+z', '+x'], ...NJ });
    b.ashlar(1.2, SH, 5.3, stone, { at: [-3.4, 0, 4.35], ...boss, stone: 0.95, stones: 28, only: ['-x'], ...NJ });
    b.collider(6.4, 1.2, { at: [-0.8, 0, 7.6] });
    b.collider(1.2, 5.3, { at: [-3.4, 0, 4.35] });

    // ---- inside: the guard room, a stair to the wall, the bath with its little yard
    const mud = mix(plaster, P.mudPlasterLevant, 0.4);
    b.ashlar(5.6, 3, 4.6, stone, { at: [-5.6, 0, -8.4], manner: 'rubble', stones: 60, only: ['+x', '-z'], upper: { from: 1.1, color: mud }, openings: [{ side: '+x', w: 1, h: 1.95, x: 0.5, color: DARK }, { side: '-z', w: 0.45, h: 0.5, sill: 1.9, color: DARK }, { side: '+z', w: 0.45, h: 0.5, sill: 1.9, color: DARK }], ...NJ });
    b.mudRoof(5.6, 4.6, mud, { at: [-5.6, 3, -8.4], parapet: 0.45, spacing: 0.8, logColor: P.cedarBeam });
    b.collider(5.6, 4.6, { at: [-5.6, 0, -8.4] });
    b.stairs(1.4, UP, 7.4, 17, tint(stone, -0.03), { at: [-13.6, 0, BACK - 0.6], rotY: -Math.PI / 2 });
    b.collider(7.4, 1.4, { at: [-13.6, 0, BACK - 0.6] });
    b.box(2.6, 0.5, 0.55, plaster, { at: [-5.6, 0, -5.8], ...NJ });
    b.mikveh(2, 3.6, 1.8, { at: [BATH[0], 0, BATH[1]], divider: false, water: 0.95, paving: tint(stone, 0.03), margin: 1.8 });
    b.collider(2.2, 3.8, { at: [BATH[0], 0, BATH[1]] });
    const yard = { manner: 'rubble' as const, stones: 24, ...NJ };
    b.ashlar(7, 1.7, 0.5, stone, { ...yard, at: [BATH[0], 0, -14.3], only: ['-z'] });
    b.ashlar(0.5, 1.7, 8, stone, { ...yard, at: [13.75, 0, -10.55], only: ['+x'] });
    b.collider(7, 0.5, { at: [BATH[0], 0, -14.3] });
    b.collider(0.5, 8, { at: [13.75, 0, -10.55] });
    jars(b, [6.9, 0.1, -6.2], 3);
    donkey(b, [-0.6, 0.06, 12.6], Math.PI * 0.95, { panniers: true });
    torch(b, [2.55, 2.7, 7], [3.6, 0.1, 6.6], 4);
    b.sym((s) => torch(b, [s * 1.75, 2.6, FACE + 0.32], [0, 0.1, FACE + 1.2], 3.6));
    torch(b, [-2.68, 2.3, -9.6], [-1.6, 0.1, -9.6], 3.2);
  },
};
