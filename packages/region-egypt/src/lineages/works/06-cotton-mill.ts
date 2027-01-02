import { P, camel, cow, datePalm, donkey, mix, tint, type BuildingDef } from '@ah/kit';
import { Bag, DARK, STILL, bars, boxes, ground, heap, panes, pots, ring, smoke, windows, yard, type Bx, type P2, type V } from './shared';

/*
 * Stands alone, 50 x 34. The spinning hall lies across the middle, 40 x 12, its front to the court;
 * the ox house is at its left-hand end, the dye shed at the back right, the gatehouse in the front wall.
 */
const X0 = -15, X1 = 24, Z0 = -9.5, Z1 = 2.5, F1 = 4.3, TOP = 8.5;

export const cottonMill: BuildingDef = {
  id: 'cotton-mill',
  name: 'Government cotton mill',
  style: 'State industry of Muhammad Ali',
  date: 'c. 1828',
  summary:
    'Muhammad Ali, governor of Egypt for the Ottoman sultan, bought the whole cotton crop at a price that he fixed himself and tried to spin it at home to clothe his army. About thirty mills stood along the Nile by the 1830s, with some 400,000 spindles at work by one count. ' +
    'Machines came from Europe or were copied in Cairo; hands were taken from the villages by order, and paid little and late. Oxen turned the wheels. ' +
    'Dust ruined the bearings, spare parts were far away, and the government itself complained of the results.',
  materials: ['mud brick and fired brick', 'lime plaster', 'timber floors on wooden posts', 'iron machines'],
  modelledOn:
    'Arabic histories of the reign name mills at Minya, Farshut, Tahta, Girga and Qena, which worked badly, besides Asyut and Beni Suef. The last had 120 spinning machines and 80 carding machines, driven by three gears with oxen. This mill is a generic one of the kind; no year of foundation is known for those on this bend, and 1828 is a likely date.',
  influences: ['cotton-lancashire'],
  revisions: [
    { year: 1838, note: 'A small steam engine has been set up in a new brick house at the end of the hall. Few of the provincial mills had one. Coal came from England and cost more than oxen, so it seldom ran.' },
  ],
  lookFor: [
    { label: 'Spinning hall', note: 'Two long floors of machines, with a window for each. There are no lamps to spare, so work goes by daylight.', at: [6, 7.2, Z1 + 0.2] },
    { label: 'Ox house', note: 'Beasts walk round in the shade and turn a great toothed wheel. A shaft carries the motion through the wall and along the hall.', at: [-20, 3.1, -1.8] },
    { label: 'Gatehouse', note: 'The clerk writes down cotton in, yarn out and hands present. The workers were marched in under guard in some mills.', at: [2, 5.4, 15.4] },
    { label: 'Bales and yarn', note: 'The long-fibred cotton sown by order from about 1821 came here first. Most of it was soon sold raw to Lancashire instead.', at: [14.6, 2.0, 8.0] },
    { label: 'Dye shed', note: 'Indigo vats for the blue cloth of soldiers and villagers.', at: [16.5, 3.2, -12.9] },
  ],
  build(b) {
    const steam = b.since(1838);
    const wash = mix(P.limewashNile, P.stuccoIvory, b.range(0.2, 0.6)), mud = mix(P.mudPlasterNile, P.mudBrickEgypt, 0.3), earth = mix(P.nileMud, P.desertSand, 0.7), wood = P.oakSilver;
    ground(b, [[-25, -17], [25, -17], [25, 17], [-25, 17]], earth);
    yard(b, [-25, 25, -17, 15.6], 3.0, 0.6, mud, [['+z', 2, 6.8]], { wear: 0.1 });

    // ---- the hall: two storeys, a string course, a cornice; close-set windows
    const w = X1 - X0, d = Z1 - Z0, cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2;
    b.box(w, TOP, d, wash, { at: [cx, 0, cz] });
    boxes(b, [[cx, 0, cz, w + 0.16, 0.8, d + 0.16]], tint(mud, -0.03));
    boxes(b, [[cx, F1, cz, w + 0.14, 0.18, d + 0.14], [cx, TOP - 0.15, cz, w + 0.4, 0.3, d + 0.4]], tint(wash, 0.03));
    boxes(b, [[cx, TOP + 0.15, Z1 - 0.12, w, 0.65, 0.35], [cx, TOP + 0.15, Z0 + 0.12, w, 0.65, 0.35], [X0 + 0.12, TOP + 0.15, cz, 0.35, 0.65, d], [X1 - 0.12, TOP + 0.15, cz, 0.35, 0.65, d]], wash);
    boxes(b, [[cx, TOP + 0.14, cz, w - 0.6, 0.1, d - 0.6]], mix(mud, wash, 0.3));
    const n = 14, xs = Array.from({ length: n }, (_, i) => X0 + (w * (i + 0.5)) / n), door = 6;
    const up = (z: number, y: number, hh: number, ...skip: number[]): [V, number, number][] => xs.filter((_, i) => !skip.includes(i)).map((x) => [[x, y, z], 1.15, hh]);
    windows(b, [...up(Z1, 1.5, 1.95, door, 10, 11, 12), ...up(Z1, 5.5, 1.95, 10)], '+z', P.shutterGreenNile, { bars: true, glass: 0x3b4248 });
    windows(b, [...up(Z0, 1.5, 1.95, 11), ...up(Z0, 5.5, 1.95)], '-z', P.shutterGreenNile, { glass: 0x3b4248 });
    windows(b, [-7.5, -3.5, 0.5].flatMap((z) => [[[X1, 1.5, z], 1.15, 1.95], [[X1, 5.5, z], 1.15, 1.95]] as [V, number, number][]), '+x', P.shutterGreenNile, { glass: 0x3b4248 });
    windows(b, [-7.5, -3.5, 0.5].map((z) => [[X0, 5.5, z], 1.15, 1.95] as [V, number, number]), '-x', P.shutterGreenNile, { glass: 0x3b4248 });
    const dx = xs[door];
    boxes(b, [[dx, 0, Z1 + 0.12, 2.5, 3.3, 0.24]], tint(wash, 0.03)); panes(b, [[[dx, 0, Z1 + 0.24], 1.8, 2.8]], '+z', P.oakDark, STILL);
    // hoist beam and loading door upstairs at the back
    panes(b, [[[xs[11], 0, Z0], 1.8, 2.7]], '-z', P.oakDark, STILL);
    bars(b, [[[xs[11], TOP - 0.4, Z0], [xs[11], TOP - 0.4, Z0 - 1.6], 0.18]], wood);
    b.collider(w, d, { at: [cx, 0, cz] });
    // wind catchers on the roof
    for (const x of [-9, 1.5, 12]) b.malqaf(1.6, 2.0, wash, { at: [x, TOP + 0.2, -3.5], facing: '-z' });

    // ---- the ox house: a round-cornered shed, open sides, thatched; wheel, post, two oxen
    const OX = -20, OZ = -3.6, P0 = new Bag();
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283 + 0.39; P0.box(OX + Math.sin(a) * 4.2, 0, OZ + Math.cos(a) * 4.2, 0.55, 3.0, 0.55); }
    P0.put(b, mud);
    ground(b, ring(OX, OZ, 3.9, 3.9, 16, 0.02), mix(earth, P.floodSilt, 0.25), 0.07);
    b.cyl(0.24, 4.4, P.oakDark, { at: [OX, 0, OZ], segs: 8 });
    const G = new Bag();
    G.cyl(OX, 2.55, OZ, 1.9, 0.18, 14); for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283; G.box(OX + Math.sin(a) * 1.98, 2.3, OZ + Math.cos(a) * 1.98, 0.12, 0.28, 0.12); }
    G.put(b, wood);
    const Q = new Bag(); Q.roll(OX + 1.75, 2.2, OZ + 0.0, 0.5, 0.3, 'x', 10); Q.bar([OX + 1.75, 2.2, OZ], [X0 + 0.2, 2.2, OZ], 0.16);
    Q.bar([OX - 3.0, 1.35, OZ + 0.2], [OX + 3.0, 1.35, OZ - 0.2], 0.16); Q.put(b, P.oakDark);
    cow(b, [OX + 2.7, 0.05, OZ - 1.2], Math.PI, { color: 0xb48a66 }); cow(b, [OX - 2.7, 0.05, OZ + 1.2], 0, { color: 0xc8b8a0 });
    const TH = new Bag(); TH.turn(OX, OZ, [[5.0, 2.85], [2.6, 4.2], [0.35, 5.0], [0, 5.1]], 12).turn(OX, OZ, [[4.4, 2.95], [5.0, 2.85]], 12); if (!b.cutaway) TH.put(b, P.reedMat);
    b.collider(8.2, 8.2, { at: [OX, 0, OZ] });

    // ---- the gatehouse, an arch with a room over it and the clerk's office beside it
    const gx = 2, gz = 15.2;
    b.archWall(6.8, 4.1, 3.0, wash, { at: [gx, 0, gz], openings: 1, openW: 3.0, openH: 3.4, shape: 'round' });
    boxes(b, [[gx, 4.1, gz, 6.8, 2.7, 3.0], [gx + 5.6, 0, gz - 0.6, 4.4, 3.4, 4.2]], wash); boxes(b, [[gx, 6.7, gz, 7.2, 0.3, 3.4], [gx, 4.05, gz, 7.0, 0.16, 3.2], [gx + 5.6, 3.3, gz - 0.6, 4.7, 0.2, 4.5]], tint(wash, 0.03));
    windows(b, [-1.8, 0, 1.8].map((u) => [[gx + u, 4.8, gz + 1.5], 0.9, 1.4] as [V, number, number]), '+z', P.shutterGreenNile, { bars: true });
    windows(b, [-1.8, 0, 1.8].map((u) => [[gx + u, 4.8, gz - 1.5], 0.9, 1.4] as [V, number, number]), '-z', P.shutterGreenNile);
    windows(b, [[[gx + 5.6, 1.3, gz + 1.5], 1.0, 1.4]], '+z', P.shutterGreenNile, { bars: true }); windows(b, [[[gx + 6.6, 1.3, gz - 2.7], 1.0, 1.4]], '-z', P.shutterGreenNile);
    panes(b, [[[gx + 4.7, 0, gz - 2.7], 1.0, 2.2]], '-z', P.oakDark, STILL);
    b.collider(1.9, 3, { at: [gx - 2.45, 0, gz] }); b.collider(1.9, 3, { at: [gx + 2.45, 0, gz] }); b.collider(4.4, 4.2, { at: [gx + 5.6, 0, gz - 0.6] });
    b.light([gx, 0, gz + 2.4], 3.4, 0xffb060);
    // the outside stair of the hall
    b.stairs(1.3, F1, 6.2, 17, tint(wash, -0.03), { at: [18.3, 0, Z1 + 0.85], rotY: Math.PI / 2 }); boxes(b, [[14.2, 0, Z1 + 0.85, 2.0, F1, 1.3]], tint(wash, -0.03)); panes(b, [[[xs[10], F1 + 0.18, Z1], 1.1, 2.2]], '+z', P.oakDark, STILL);

    // ---- the dye shed at the back right: posts, a sloping roof, four vats of indigo
    const V0 = new Bag(), DV = new Bag();
    for (const x of [10.5, 13.5, 16.5, 19.5, 22.5]) V0.box(x, 0, -11.4, 0.3, 2.7, 0.3);
    V0.put(b, wood);
    new Bag().quad([10, 2.75, -11.0], [23.2, 2.75, -11.0], [23.2, 3.45, -16.5], [10, 3.45, -16.5]).quad([10, 2.6, -11.0], [10, 3.3, -16.5], [23.2, 3.3, -16.5], [23.2, 2.6, -11.0]).quad([10, 2.6, -11.0], [23.2, 2.6, -11.0], [23.2, 2.75, -11.0], [10, 2.75, -11.0]).put(b, P.reedMat);
    const R = new Bag();
    for (const x of [12, 15, 18, 21]) { R.turn(x, -13.6, [[1.05, 0], [1.0, 0.9], [0.8, 0.9], [0.78, 0.7]], 12); DV.turn(x, -13.6, [[0.8, 0.76], [0, 0.77]], 12); }
    R.put(b, wash); DV.put(b, 0x27385f, STILL); b.collider(10.5, 2.1, { at: [16.5, 0, -13.6] });
    const cloth = new Bag(), rp = new Bag();
    for (const x of [-9, -3, 3]) rp.box(x, 0, -13.4, 0.14, 2.7, 0.14); rp.bar([-9, 2.6, -13.4], [3, 2.6, -13.4], 0.05);
    for (const x of [-7.9, -6.3, -4.7, -1.8, -0.2, 1.5]) cloth.box(x, 0.6, -13.4, 1.3, 2.0, 0.05);
    b.loose(() => {
      rp.put(b, wood); cloth.put(b, 0x40598a, STILL);
    });

    // ---- the court: bales, yarn, sacks of raw cotton, camels unloading
    const B1: Bx[] = [], Bn = new Bag();
    for (let r = 0; r < 2; r++) for (let i = 0; i < 5 - r; i++) for (let j = 0; j < 2; j++) B1.push([12.6 + i * 1.25 + r * 0.6, r * 0.8, 7.4 + j * 1.1, 1.15, 0.78, 1.0]);
    b.loose(() => {
      boxes(b, B1, P.linenSail); for (const [x, y, z] of B1) for (const u of [-0.3, 0.3]) Bn.box(x + u, y, z, 0.05, 0.8, 1.02); Bn.put(b, P.oakDark, STILL);
    });
    heap(b, 19.8, 9.6, 1.3, 1.0, P.white); heap(b, 21.8, 8.2, 0.9, 0.7, P.white);
    b.collider(6, 2.2, { at: [15.1, 0, 7.9] });
    camel(b, [-6.4, 0.04, 8.8], 1.2, { load: P.linenSail }); camel(b, [-10.4, 0.04, 9.8], 0.9, { kneeling: true, load: P.linenSail });
    donkey(b, [8.4, 0.04, 10.8], -2.2, { panniers: P.linenSail });
    pots(b, [[-23.4, 0.04, 4.6], [-22.6, 0.04, 4.9], [-23.6, 0.04, 5.6]], [[0.12, 0], [0.36, 0.45], [0.32, 0.8], [0.2, 0.95], [0.24, 1.05], [0, 1]], P.terracotta);
    datePalm(b, 9.5, [-21.6, 0, 11.4], { seed: 2 }); datePalm(b, 9, [22.4, 0, 12.6], { seed: 9 });

    // ================= the steam engine
    if (steam) {
      const br = P.redBrickInfill, sx = -20.4, sz = -12.6;
      boxes(b, [[sx, 0, sz, 6.4, 4.0, 5.4]], br, STILL); new Bag().gable(sx - 3.5, sx + 3.5, sz - 3.0, sz + 3.0, 4.0, 5.7, 'x').put(b, tint(P.terracotta, -0.04), STILL);
      panes(b, [[[sx - 1.4, 0, sz + 2.7], 1.5, 2.5]], '+z', P.oakDark, STILL); windows(b, [[[sx + 1.6, 1.2, sz + 2.7], 1.1, 1.7]], '+z', P.limewashNile, { glass: 0x3b4248 }); windows(b, [[[sx + 3.2, 1.2, sz], 1.1, 1.7]], '+x', P.limewashNile, { glass: 0x3b4248 });
      const ch: P2[] = [[0.95, 0], [0.9, 1.6], [0.75, 1.7], [0.55, 11.6], [0.72, 11.7], [0.72, 12.2], [0.45, 12.2], [0, 12.0]];
      new Bag().turn(sx + 4.6, sz - 1.4, ch, 10).put(b, br, STILL); smoke(b, [sx + 4.6, 12.2, sz - 1.4], 0.5, 0x77736d, 3, 0.2, 0.14);
      bars(b, [[[sx + 1.0, 3.2, sz + 2.8], [X0 + 0.2, 3.2, Z0 + 1.6], 0.2]], P.iron, STILL);
      heap(b, sx + 0.6, sz + 4.0, 1.0, 0.6, 0x2a2a2c, STILL);
      b.collider(6.4, 5.4, { at: [sx, 0, sz] }); b.collider(1.9, 1.9, { at: [sx + 4.6, 0, sz - 1.4] });
    }
  },
};
