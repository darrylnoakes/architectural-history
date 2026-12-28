import { P, datePalm, tamarisk, tint, tipTruck, type BuildingDef } from '@ah/kit';
import { Tri, basilica, enclosure, firstBirthHouse, frame, greatTemple, hash, mound, rimHeight, romanBirthHouse, sacredLake, stoneGate } from './shared';

export const clearedTemple: BuildingDef = {
  id: 'cleared-temple',
  name: 'Temple dug out',
  style: 'Excavated ancient monument',
  date: '1860',
  summary:
    'The temple is a ruin made by digging. From about 1860 Auguste Mariette, head of the new Antiquities Service, had the great temples emptied: at Edfu the houses on the roof were removed and their people moved to the ground near by. The workmen were villagers, at first levied by the state. ' +
    'What came out is the best preserved kind of ancient building anywhere, roofed and almost whole, because the rubbish had held it up and hidden it. ' +
    'It stands in a pit. The rim is the ground of the village, five metres above the temple’s floor, and a brown line on the walls shows how high it reached. ' +
    'Of the thousand years of town that went with it, hardly anything was recorded.',
  materials: ['sandstone', 'mud brick, weathered', 'cut earth of the old town mound', 'iron and concrete of later repairs'],
  influences: ['description-egypte', 'temples-moved'],
  modelledOn:
    'Edfu, cleared by Auguste Mariette from about 1860, and Dendera, whose halls he emptied in 1859 and whose outer walls were freed later. The zodiac chapel is Dendera’s: the hole of 1821, and the plaster cast that has closed it since about 1920, seen here from above as a darker panel without its carving. The parts of the temple are as in the stage of 100 BC, at a little over half the size of Dendera.',
  revisions: [
    {
      year: 1908,
      note: 'The Antiquities Service has closed gaps in the roof with new stone, put up an iron fence and a gate, and built a hut for the guard. The place in a roof chapel from which the round zodiac was cut in 1821 is shown still open. Visitors arrive on donkeys from the steamer landing, with a ticket.',
    },
    {
      year: 1920,
      note: 'The ceiling of the zodiac chapel is whole again. A plaster cast of the round zodiac has been set where the original was cut out; the original is in the Louvre in Paris. Emile Baraize of the Antiquities Service reported on the work at Dendera in 1920.',
    },
    {
      year: 1985,
      note: 'The forecourt is paved for coach parties, and floodlights stand round the walls.',
    },
    {
      year: 2010,
      note: 'A low visitor centre and ticket kiosks stand outside the wall. In the front hall one ceiling has been cleaned: under the soot of a thousand years of cooking fires the paint is blue. This work began at Dendera about 2005.',
    },
  ],
  lookFor: [
    { label: 'Rim of the pit', note: 'The cut edge of the mound: layers of brick, ash and potsherds, the remains of the village and of the town before it.', at: [-22.5, 3.4, -22] },
    { label: 'Brown line', note: 'The stain marks the old ground level. Below it the stone was damp and salty; above it the wall had weathered in the open.', at: [12.6, 5.3, -10] },
    { label: 'Hacked reliefs', note: 'Rough patches where figures were chiselled out within reach of the ground of that day, in late antiquity.', at: [-13.0, 3.0, 5] },
    { label: 'Black ceiling', note: 'Smoke of lamps and cooking fires, over paint that is still there. One bay is blue again after 2010.', at: [2.0, 9.9, 10.4] },
    { label: 'Zodiac chapel', note: 'A small chapel of Osiris on the roof. Part of its ceiling, a round map of the sky, was sawn out in 1821 and taken to Paris. The gap was closed about 1920 with a plaster cast, the dark panel here.', at: [-4.7, 10.7, -27.2] },
    { label: 'Walls of the church', note: 'The basilica of the fifth century, with the clover-leaf plan of its sanctuary. At many sites such later buildings were cleared away to reach the temple.', at: [-24.2, 4.6, 22.6] },
    { label: 'Remains of the brick wall', note: 'Broken lengths of the great wall still show the waving courses.', at: [22, 6.0, 38.5] },
  ],
  build(b) {
    enclosure(b, 'cleared');
    sacredLake(b, 'cleared');
    firstBirthHouse(b, 'cleared');
    romanBirthHouse(b, 'cleared');
    basilica(b, 'cleared', false);
    stoneGate(b, 'cleared', true);
    b.sym((s) => { b.box(1.9, 1.1, 2.6, P.silsilaSandstone, { at: [s * 4.6, 0, 17.4] }); b.collider(1.9, 2.6, { at: [s * 4.6, 0, 17.4] }); });
    mound(b, rimHeight, 3, () => false);
    // ---- loose blocks set out in rows by the excavators, a palm or two, scrub on the rim
    const B1 = new Tri(), B2 = new Tri();
    for (let i = 0; i < 16; i++) {
      const w = 0.5 + 0.4 * hash(i, 1), f = frame(-15.6 - (i % 2) * 2, 0, -33 + i * 1.7, 0.3 * (hash(i, 2) - 0.5));
      (i % 3 ? B1 : B2).box(f, -w, w, -0.05, 0.5 + 0.4 * hash(i, 4), -0.45, 0.45);
    }
    B1.put(b, tint(P.silsilaSandstone, -0.02));
    B2.put(b, P.thebanLimestone);
    datePalm(b, 9, [22.6, 0, -13], { seed: 5 });
    datePalm(b, 8, [18, 0, 9.4], { seed: 9 });
    tamarisk(b, 2.6, [-25, rimHeight(-25, -6) - 0.2, -6], { seed: 4 });
    const y1908 = b.since(1908), y1920 = b.since(1920), y1985 = b.since(1985), y2010 = b.since(2010), q = { jitter: false };
    if (!y1908) tipTruck(b, [18.6, 0, 0], 0, { track: 13 });
    // ---- 1908: fence, iron gate, guard's hut
    if (y1908) {
      const F = new Tri(), z = 42.9;
      for (const s of [1, -1]) {
        const f = frame(s * 20.2, 0, z);
        for (const y of [0.35, 0.95, 1.55]) F.box(f, -15.6, 15.6, y, y + 0.07, -0.03, 0.03, true);
        for (let i = 0; i <= 13; i++) { const x = -15.6 + i * 2.4; F.box(f, x - 0.06, x + 0.06, 0, 1.95, -0.05, 0.05); }
        // the leaves of the gate stand open against the passage
        const g = frame(s * 1.52, 0, 41.4);
        for (let i = 0; i < 6; i++) F.box(g, -0.03, 0.03, 0.1, 2.5, -0.75 + i * 0.3 - 0.03, -0.75 + i * 0.3 + 0.03);
        for (const y of [0.2, 1.3, 2.35]) F.box(g, -0.03, 0.03, y, y + 0.08, -0.78, 0.78);
      }
      F.put(b, P.iron, q);
      b.batterWall(3, 2.6, 2.8, P.limewashNile, { at: [8, 0, 32.2], batter: 0.01, door: { w: 0.85, h: 1.9, color: P.shutterGreenNile, cavetto: false }, ...q });
      b.box(3.3, 0.2, 3.1, P.mudPlasterNile, { at: [8, 2.6, 32.2], ...q });
      b.collider(3, 2.8, { at: [8, 0, 32.2] });
    }
    // ---- 1985: paving and floodlights
    if (y1985) {
      b.box(12, 0.1, 17.2, P.paving, { at: [0, 0, 25.4], ...q });
      b.box(4.4, 0.09, 5, P.paving, { at: [0, 0, 45], ...q });
      const L = new Tri(), G = new Tri();
      for (const [x, z, a] of [[-7.5, 15.6, Math.PI], [7.5, 15.6, Math.PI], [-16, -8, Math.PI / 2], [-16, -24, Math.PI / 2], [15.4, -6, -Math.PI / 2], [13.7, -17, -Math.PI / 2], [6, -39.1, 0], [-6, -39.1, 0]] as const) {
        const f = frame(x, 0, z, a);
        L.box(f, -0.35, 0.35, 0, 0.55, -0.25, 0.2);
        G.quad(f(-0.3, 0.14, 0.215), f(0.3, 0.14, 0.215), f(0.3, 0.5, 0.215), f(-0.3, 0.5, 0.215));
        b.light(f(0, 0.1, 1.2), 4.6, 0xffd9a0);
      }
      L.put(b, P.iron, q);
      G.put(b, P.windowLit, q);
    }
    // ---- 2010: visitor centre and ticket kiosks outside the wall
    if (y2010) {
      b.box(12.5, 3.2, 3.9, P.cairoLimestone, { at: [27, 0, 45.6], ...q });
      b.box(13.1, 0.35, 4.6, tint(P.cairoLimestone, 0.03), { at: [27, 3.2, 45.6], ...q });
      for (let i = 0; i < 4; i++) b.panel(2.2, 2.2, P.glassDark, { at: [22.5 + i * 3, 0.45, 47.55] });
      for (const x of [13, 17]) {
        b.box(2.4, 2.5, 2.2, P.cairoLimestone, { at: [x, 0, 45.6], ...q });
        b.box(3, 0.22, 3, P.shutterGreenNile, { at: [x, 2.5, 45.7], ...q });
        b.panel(1.4, 1.0, P.windowDark, { at: [x, 1.05, 46.7] });
        b.collider(2.4, 2.2, { at: [x, 0, 45.6] });
      }
      b.collider(12.5, 3.9, { at: [27, 0, 45.6] });
    }
    // the temple last: its roof is mended in 1908, the zodiac's cast put up about 1920, one ceiling cleaned about 2010
    greatTemple(b, 'cleared', { pronaos: true, hole: true, mended: y1908, copy: y1920, cleaned: y2010 });
  },
};
