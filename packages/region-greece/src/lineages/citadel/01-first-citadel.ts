import { P, goat, mix, tint, type BuildingDef } from '@ah/kit';
import { BOULDER, RING, SHADE, TERRACE, TOP, along, boulders, bx, foot, ground, hole, knollH, megaron, mudBlock, pot, way, type Pt } from './shared';

const Y = TERRACE;

export const firstCitadel: BuildingDef = {
  id: 'first-citadel',
  name: 'The first ring of great stones',
  style: 'Mycenaean, Late Bronze Age',
  date: 'about 1380 BC',
  summary:
    'In the fourteenth century BC the lords of the Argolid put walls round the low hills they lived on. The stones are limestone boulders, hardly dressed, some of them two metres long. They are held by their weight, with small stones wedged between and no mortar. ' +
    'The wall is five metres thick and holds up the ground inside like a terrace. There are no towers: whoever comes in must walk along the foot of the wall and between two overlapping ends of it. ' +
    'Later Greeks could not believe that men had done this. Pausanias, about AD 160, calls the wall of Tiryns the work of the Cyclopes, who were giants, and says that two mules could not move the smallest of its stones.',
  materials: ['limestone boulders and small wedging stones', 'clay and rubble in the core', 'sun-dried brick on stone footings', 'timber, reeds and clay for the roofs', 'lime plaster'],
  lookFor: [
    { label: 'Cyclopean masonry', note: 'Large rough boulders with small stones in the gaps. The name comes from the giants of the story.', at: [-9, 3.4, 10.9] },
    { label: 'Overlapping gate', note: 'One end of the wall passes in front of the other. An attacker in the gap has defenders above him on both sides. The form of the first gates is uncertain, and this one is restored.', at: [5.4, 5, 8.6] },
    { label: 'Ramp', note: 'Earth held between stones, rising to the gate at a slope that a laden donkey can climb.', at: [12, 1.6, 9] },
    { label: 'Hall with a hearth', note: 'Porch, anteroom and hall in one line, called a megaron. Looked at closely, its roof is left off to show the round hearth between four posts.', at: [-3, 6.6, -9] },
    { label: 'Brick breast wall', note: 'A guess. The tops of these walls are lost everywhere, and sun-dried brick is only one suggestion.', at: [-14.5, 7.2, 9.4] },
  ],
  modelledOn:
    'The first walls of Tiryns and of Mycenae, usually put in the fourteenth century BC. Heinrich Schliemann and Wilhelm Dörpfeld dug at Tiryns in 1884 and 1885, and Kurt Müller published the walls in 1930. The ring here, 40 by 31 metres, is much smaller than either. The hall is drawn from later and better kept ones; the palaces of this time are hardly known.',
  influences: ['minoan-court'],
  build(b) {
    const mud = tint(P.mudPlaster, 0.03), earth = tint(P.rendzinaSoil, -0.01);
    ground(b, -23, 23, -20, 20, knollH((x) => (x < 2 ? 8 : 1)), mix(P.summerGrass, P.rendzinaSoil, 0.45), tint(P.bathaScrub, 0.03), 2);
    foot(b, [[9, 2.65], ...RING.slice(0, 5), [-20, 9], [5.2, 11.8]]);
    // ---- the ring. The front is in two lengths which overlap
    boulders(b, [-20, 9], [5, 11.8], 5, TOP, { seed: 21, stones: 54 });
    boulders(b, [-1, 3.6], RING[0], 5, TOP, { seed: 22, stones: 42 });
    for (let i = 0; i + 1 < RING.length; i++) boulders(b, RING[i], RING[i + 1], 5, TOP, { seed: 23 + i });
    // the end of the outer length, and the faces that look into the passage
    along(b, [5.28, 11.9], [5.83, 6.9], 0, (l) => b.cyclopean(l, TOP, 0, BOULDER, { stone: 1.6, course: 1.1, stones: 18, seed: 41, jitter: false }));
    along(b, [5.7, 6.75], [-6, 5.45], Y, (l) => b.cyclopean(l, TOP - Y, 0, BOULDER, { manner: 'polygonal', stone: 1.6, course: 1.1, stones: 22, seed: 42, jitter: false }));
    along(b, [-1.0, -1.45], [-1.3, 3.55], Y, (l) => b.cyclopean(l, TOP - Y, 0, BOULDER, { manner: 'polygonal', stone: 1.6, course: 1.1, stones: 12, seed: 43, jitter: false }));
    // ---- the ramp and the way through, with a timber door
    way(b, [[20, 0.05, 13.4], [16, 0.7, 11.2], [9, 2.4, 6.4], [6.4, 2.9, 5.35], [0, Y + 0.06, 4.8], [-3.4, Y + 0.06, 3.6]], 2.6, earth, { sides: 0 });
    const door: Pt = [0.4, 4.9];
    for (const z of [door[1] - 1.15, door[1] + 1.15]) bx(b, door[0] - 0.16, door[0] + 0.16, Y, Y + 2.9, z - 0.16, z + 0.16, P.cedarBeam);
    bx(b, door[0] - 0.2, door[0] + 0.2, Y + 2.9, Y + 3.2, door[1] - 1.4, door[1] + 1.4, P.cedarBeam);
    b.box(1.05, 2.8, 0.1, P.oakDark, { at: [-0.05, Y, door[1] - 1.05], rotY: 0.15 });
    // ---- the small palace
    bx(b, -12.6, 11.8, Y - 0.05, Y + 0.06, -13.6, -0.9, earth);
    megaron(b, -3, -13, -1.8, Y + 0.5, 6.2, 3.6, mud, { hearth: 1.15 });
    mudBlock(b, -12, -6.4, -12.6, -6.4, Y, 3, tint(mud, -0.04), { doors: [-10.4, -7.8] });
    mudBlock(b, 0.5, 5.6, -13, -7.6, Y, 3.2, tint(mud, -0.02), { doors: [3] });
    mudBlock(b, 6.2, 11.8, -12.6, -5.8, Y, 2.8, tint(mud, 0.02), { doors: [7.6, 10.2] });
    hole(b, 9, Y + 1.7, 0.6, 0.4, -5.8, SHADE);
    for (const [x, z] of [[4.6, -6.9], [3.9, -6.6], [-12.2, -5.4], [-11.4, -5.6]] as const) pot(b, [x, Y + 0.06, z], 0.36);
    // wood stacked against a wall, and goats
    b.loose(() => { for (let i = 0; i < 3; i++) b.log(0.13, 1.8, P.bark, { at: [8.9, Y + 0.06 + i * 0.22, -5.2], axis: 'x', segs: 5 }); });
    goat(b, [-10, Y, -2], 0.7, { grazing: true });
    goat(b, [-8.2, Y, -0.4], 2.4);
    b.light([-3, Y + 0.6, -8.6], 3.4, 0xff9a4a);
    b.deck(25, 13, Y + 0.06, { at: [-0.4, 0, -7.2] });
    b.deck(12, 6, Y + 0.02, { at: [-9, 0, 1] });
    b.collider(6.2, 11.4, { at: [-3, 0, -7.4] });
    b.collider(5.6, 6.2, { at: [-9.2, 0, -9.5] });
    b.collider(5.1, 5.4, { at: [3, 0, -10.3] });
    b.collider(5.6, 6.8, { at: [9, 0, -9.2] });
  },
};
