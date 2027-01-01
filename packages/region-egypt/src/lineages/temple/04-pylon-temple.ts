import { P, datePalm, sphinx, sycamoreFig, type BuildingDef } from '@ah/kit';
import { newKingdomTemple, priestsHouses, sacredLake, templeStores } from './shared';

export const pylonTemple: BuildingDef = {
  id: 'pylon-temple',
  name: 'Temple behind its pylon',
  style: 'New Kingdom',
  date: 'c. 1450 BC',
  summary:
    'The empire’s gold pays for a temple in sandstone, which gives longer beams than limestone. It is set out along one line: two leaning towers with a gate between them (the pylon), an open court, a hall of columns, and at the end the dark room of the god. ' +
    'With each step the floor is meant to rise, the roof comes down and the light fades, and fewer people may go in. ' +
    'The god leaves on feast days, carried through the gate in a gilded boat on the priests’ shoulders. ' +
    'Behind the stone, the vaulted stores, the houses and the wall are mud brick as before.',
  materials: ['sandstone from Gebel el-Silsila', 'pink granite from Aswan', 'cedar', 'gypsum plaster and mineral paints', 'mud brick'],
  influences: ['cedar', 'obelisks-rome', 'obelisks-north'],
  modelledOn:
    'Thutmose III built at Koptos, Dendera and Nubt on this bend, but only foundations and loose blocks remain. The plan is the Theban type at a small size; the nearest complete example is the temple of Ramesses III in the first court at Karnak, of about 1180 BC and some 60 m long. This one is 50 m.',
  lookFor: [
    { label: 'Pylon', note: 'Two leaning towers with a lower gate between. Egyptians compared them to the two hills of the horizon, where the sun comes up.', at: [-7, 12.6, 12.4] },
    { label: 'Flagstaffs', note: 'Cedar trunks from Lebanon, tipped with metal and flying long strips of cloth. They stand in grooves cut in the face of the pylon.', at: [4.4, 16.4, 12.8] },
    { label: 'Obelisk', note: 'One block of Aswan granite, tapering to a small pyramid that was sheathed in metal to catch the sun. They nearly always stand in pairs.', at: [3.9, 8.6, 15.7] },
    { label: 'Papyrus columns', note: 'Bundled stems tied under closed buds. The court and the hall are a marsh in stone, the place where the world began.', at: [-6.5, 4.8, 3.2] },
    { label: 'High windows (clerestory)', note: 'The middle aisle of the hall is taller than its neighbours, and stone grilles in the step between the roofs let in a little light.', at: [1.95, 9.0, -15.4] },
    { label: 'Sacred lake', note: 'Priests washed here before each service. The steps go down to the level of the ground water, which rises and falls with the river.', at: [21.4, 0.4, -19] },
  ],
  build(b) {
    newKingdomTemple(b);
    sacredLake(b, 'new');
    templeStores(b);
    priestsHouses(b);
    // ---- the straight mud-brick wall of the precinct, 64 x 78 m, with a stone gate
    const X = 31.5, Z0 = -43.5, Z1 = 33, h = 5.2, t = 2.4, mud = P.mudBrickEgypt;
    b.sym((s) => {
      b.batterWall(Z1 - Z0, h, t, mud, { at: [s * X, 0, (Z0 + Z1) / 2], rotY: Math.PI / 2, batter: 0.07, courses: 1.3 });
      b.batterWall(X - 3, h, t, mud, { at: [s * (X + 4.4) / 2, 0, Z1], batter: 0.07, courses: 1.3 });
      b.collider(t, Z1 - Z0, { at: [s * X, 0, (Z0 + Z1) / 2] }).collider(X - 1.4, t, { at: [s * (X + 1.8) / 2, 0, Z1] });
    });
    b.batterWall(X * 2 + t, h, t, mud, { at: [0, 0, Z0], batter: 0.07, courses: 1.3 });
    b.collider(X * 2 + t, t, { at: [0, 0, Z0] });
    b.batterWall(7.6, 6, 3.4, P.silsilaSandstone, { at: [0, 0, Z1], batter: { front: 0.05, back: 0.05 }, torus: true, cavetto: 0.8, cavettoOnly: ['+z', '-z'], door: { w: 2.8, h: 4.6, through: true, cavetto: false } });
    // ---- the way to the gate: paving, and pairs of crouching lions
    b.box(3.4, 0.08, 20, P.silsilaSandstone, { at: [0, 0, 24] });
    b.sym((s) => { for (const z of [20.5, 27]) { sphinx(b, 3.2, [s * 3.9, 0, z], (-s * Math.PI) / 2); b.collider(3.2, 1.4, { at: [s * 3.9, 0, z] }); } });
    sycamoreFig(b, 7.8, [-13.5, 0, 22], { seed: 4 });
    sycamoreFig(b, 7.4, [13.5, 0, 22], { seed: 8 });
    datePalm(b, 9.5, [21, 0, -8], { seed: 3 });
    datePalm(b, 8.4, [24, 0, 4], { seed: 6 });
    // ---- a feast night: torches at the gate and the pylon
    b.sym((s) => {
      for (const z of [13.9, 35.4]) {
        b.loose(() => {
          b.cyl(0.09, 2.1, P.palmLog, { at: [s * 2.35, 0, z], segs: 5 });
          b.cone(0.2, 0.55, P.reliefYellow, { at: [s * 2.35, 2.05, z], segs: 5, glow: true, jitter: false });
          b.light([s * 2.35, 0.1, z], 4.5, 0xffb066);
        });
      }
    });
  },
};
