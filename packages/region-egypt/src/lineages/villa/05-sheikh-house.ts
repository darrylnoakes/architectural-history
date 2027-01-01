import { P, buffalo, camel, datePalm, donkey, mix, tint, type BuildingDef } from '@ah/kit';
import { door, flat, fuel, logEnds, mudRange, mudWall, oilLamp, oven, pots, rect, slab, solid, vents, waterStand, well } from './shared';

export const sheikhHouse: BuildingDef = {
  id: 'sheikh-house',
  name: 'House of a Hawwara sheikh',
  style: 'Ottoman Upper Egypt, mud brick',
  date: 'c. 1750',
  summary:
    'In the eighteenth century the governor in Cairo is far away, and most of the south is run by the chiefs of the Hawwara, a tribe of Berber origin that had settled here some three and a half centuries before. They collect the taxes, judge disputes and keep horsemen. ' +
    'Their houses are fortresses of river mud: a wall six metres high, square towers and one gate. Inside, comfort is simple. Guests are received in a deep hall with benches (mandara), open to the court and the north wind, and the women’s house of three floors stands apart behind it, with lattice boxes at the windows and pigeons in the parapet.',
  materials: ['mud brick and mud plaster', 'palm logs and acacia beams', 'turned and carved wood', 'pottery jars built into the parapets'],
  modelledOn:
    'The fortress of Sheikh Hammam ibn Yusuf (1709 to 1769) near al-Araki, about 6 km from Farshut: a mud-brick enclosure of about 13 hectares with towers and walls about 6 metres high, which held palaces, houses, stores, mills and barracks. The French Institute in Cairo (IFAO) and Egyptian partners began to survey and excavate it in 2020. This model is the house of a lesser chief, reduced to one court; the hall and the women’s house follow later houses of the region.',
  lookFor: [
    { label: 'Corner towers', note: 'Square towers with loopholes covered the wall and the gate. Hammam’s fortress was far larger, with towers along its walls.', at: [11.4, 7.6, 19.0] },
    { label: 'Carved lintel', note: 'The gate has a beam of acacia carved with simple star and wheel patterns. Carved lintels, many of them dated, are still found over old doors in the towns of the region.', at: [0, 3.9, 19.15] },
    { label: 'Guest hall (mandara)', note: 'The best room of the house belongs to visitors. It lies on the south side of the court and is open to the north, with clay benches along its walls.', at: [-5.0, 3.0, -1.7] },
    { label: 'Women’s house', note: 'The family’s own building rises above the walls, with its windows closed by lattice. It looks into the court and over the roofs, but not into the street.', at: [8.4, 8.0, -4.3] },
    { label: 'Pigeon pots', note: 'Jars are built sideways into the parapet as nests. Pigeons gave meat, and above all manure for the melon beds.', at: [8.4, 11.6, -4.6] },
    { label: 'Pigeon tower', note: 'A whole tower of nesting jars stands in the back corner. Such towers are the skyline of villages here to this day.', at: [-10.4, 8.4, -14.6] },
  ],
  revisions: [
    { year: 1770, note: 'In 1769 an army sent from Cairo by Ali Bey, under Muhammad Bey Abu al-Dhahab, defeated Sheikh Hammam and destroyed his fortress. Here the western tower has been broken down, and it is not rebuilt.' },
    { year: 1880, note: 'By about 1880 the family are landowners and village headmen. The women’s house has been plastered and colour-washed, and tall windows with louvred shutters and glass have replaced most of the lattice, as in the towns of the north.' },
  ],
  build(b) {
    const mud = b.pick([P.mudPlasterNile, tint(P.mudPlasterNile, -0.03), mix(P.mudPlasterNile, P.mudBrickEgypt, 0.3)]);
    const roof = mix(mud, P.mudBrickEgypt, 0.5), wood = P.mashrabiyaWood, X = 14.2, zF = 18.4, zB = -19, H = 6;
    const old = { jitter: false };

    slab(b, rect(-X + 0.4, X - 0.4, zB + 0.4, zF - 0.6), 0, 0.05, mix(P.mudBrickPale, P.desertSand, 0.35));

    // ---- the curtain wall, the gate block and the eastern tower
    for (const s of [1, -1]) mudWall(b, [s * 2.6, zF - 0.6], [s * 10, zF - 0.6], 0, H, 1.2, mud, { collide: true, lean: 0.035, wear: 0.3 });
    mudWall(b, [-X, zB + 0.6], [X, zB + 0.6], 0, H, 1.2, mud, { collide: true, lean: 0.035, wear: 0.3 });
    for (const s of [1, -1]) mudWall(b, [s * (X - 0.6), zB + 1], [s * (X - 0.6), 14.2], 0, H, 1.2, mud, { collide: true, lean: 0.035, wear: 0.3 });
    const T = 5.2, tx = 11.4, tz = 16.3;
    const tower = (x: number) => {
      b.batterWall(T, 8.6, T, mud, { at: [x, 0, tz], batter: 0.045, bands: [{ y: 5.9, h: 0.16, color: tint(mud, -0.07) }], ...old });
      b.crenel(T - 0.72, T - 0.72, mud, { at: [x, 8.6, tz], merlonW: 0.75, merlonH: 0.8, t: 0.4, ...old });
      b.box(T - 1.3, 0.1, T - 1.3, roof, { at: [x, 8.58, tz], ...old });
      for (const y of [3.4, 6.6]) for (const k of [-1.1, 1.1]) {
        b.panel(0.16, 0.6, 0x33291f, { at: [x + k, y, tz + T / 2 - 0.045 * y - 0.01], depth: 0.05, ...old });
        b.panel(0.16, 0.6, 0x33291f, { at: [x + Math.sign(x) * (T / 2 - 0.045 * y - 0.01), y, tz + k], facing: x > 0 ? '+x' : '-x', depth: 0.05, ...old });
      }
    };
    for (const s of [1, -1]) b.collider(T, T, { at: [s * tx, 0, tz] });
    for (const x of [-8, -5.2, 5.2, 8]) b.panel(0.16, 0.6, 0x33291f, { at: [x, 3.6, zF - 0.12], depth: 0.05, jitter: false });

    // the gate: two piers, a chamber over them, plank doors standing open
    b.sym((s) => {
      b.box(1.6, 3.6, 3.2, mud, { at: [s * 2.1, 0, zF - 1.1] });
      b.collider(1.6, 3.2, { at: [s * 2.1, 0, zF - 1.1] });
      b.box(1.5, 0.45, 0.7, mud, { at: [s * 2.2, 0, zF + 0.75] });
      b.box(0.14, 3.1, 1.2, P.oakDark, { at: [s * 1.2, 0.05, zF - 1.6] });
    });
    b.box(5.8, 3.6, 3.2, mud, { at: [0, 3.6, zF - 1.1] });
    b.box(3.4, 0.62, 0.3, P.cedarMast, { at: [0, 3.35, zF + 0.5], jitter: false });
    for (const x of [-1.1, 0, 1.1]) {
      b.panel(0.5, 0, P.reedMat, { at: [x, 3.41, zF + 0.65], shape: 'circle', depth: 0.04, jitter: false });
      b.panel(0.22, 0, P.oakDark, { at: [x, 3.55, zF + 0.65], shape: 'circle', depth: 0.06, jitter: false });
    }
    // bricks set in patterns over the door, picked out in dark and white
    for (let i = 0; i < 9; i++) b.panel(0.3, 0.3, i % 2 ? P.romanBrickEgypt : P.limewashNile, { at: [-1.6 + i * 0.4, 4.25, zF + 0.5], depth: 0.05, jitter: false });
    b.panel(0.9, 1.0, P.windowDark, { at: [0, 5.1, zF + 0.5], depth: 0.04, jitter: false });
    b.lattice(0.9, 1.0, wood, { at: [0, 5.1, zF + 0.52], backing: null, pattern: 'diamond', cells: [3, 3] });
    b.crenel(5.8, 3.2, mud, { at: [0, 7.2, zF - 1.1], merlonW: 0.7, merlonH: 0.7, t: 0.35 });

    // ---- the guest hall: three bays on timber posts, open to the court and the north
    const m = { x0: -10.4, x1: 1.6, z0: -8.6, z1: -2.2 }, mh = 4.4;
    slab(b, rect(m.x0, m.x1, m.z0, m.z1 + 0.4), 0, 0.35, tint(mud, 0.03));
    slab(b, rect(m.x0, m.x1, m.z0, m.z0 + 0.6), 0, mh, mud);
    b.sym((s) => slab(b, s > 0 ? rect(m.x1 - 0.6, m.x1, m.z0 + 0.6, m.z1) : rect(m.x0, m.x0 + 0.6, m.z0 + 0.6, m.z1), 0, mh, mud));
    solid(b, rect(m.x0, m.x1, m.z0, m.z0 + 0.6));
    b.sym((s) => b.collider(0.6, m.z1 - m.z0, { at: [s > 0 ? m.x1 - 0.3 : m.x0 + 0.3, 0, (m.z0 + m.z1) / 2] }));
    for (const x of [-9.6, -6.2, -2.6, 0.8]) {
      b.cyl(0.17, 3.2, P.cedarMast, { at: [x, 0.35, m.z1 - 0.2], segs: 7, rTop: 0.14 });
      b.box(1.3, 0.22, 0.24, P.cedarMast, { at: [x, 3.5, m.z1 - 0.2] });
    }
    b.box(12, 0.32, 0.3, P.cedarMast, { at: [-4.4, 3.72, m.z1 - 0.2] });
    logEnds(b, [m.x0, 4.05, m.z1 - 0.02], [m.x1, 4.05, m.z1 - 0.02], 12, '+z');
    // turned-wood screens close the two outer bays to the height of a man
    for (const [x, w] of [[-7.9, 3.1], [-0.9, 3.1]]) b.lattice(w, 1.5, wood, { at: [x, 0.35, m.z1 - 0.2], backing: null, pattern: 'diamond', cells: [6, 3] });
    slab(b, rect(m.x0 + 0.6, m.x1 - 0.6, m.z0 + 0.6, m.z0 + 1.5), 0.35, 0.5, tint(mud, 0.03));
    slab(b, rect(m.x0 + 0.7, m.x1 - 0.7, m.z0 + 0.65, m.z0 + 1.45), 0.85, 0.1, tint(P.reliefRed, -0.03));
    b.panel(10.6, 1.0, P.limewashNile, { at: [-4.4, 0.95, m.z0 + 0.6], jitter: false });
    for (const x of [-7.6, -4.4, -1.2]) b.panel(0.6, 0.9, tint(mud, -0.2), { at: [x, 2.2, m.z0 + 0.6], shape: 'pointed', jitter: false });
    slab(b, rect(m.x0, m.x1, m.z0, m.z1), mh - 0.2, 0.25, roof);
    for (const [p, q] of [[[m.x0, m.z1 - 0.15], [m.x1, m.z1 - 0.15]], [[m.x0 + 0.15, m.z0], [m.x0 + 0.15, m.z1]], [[m.x1 - 0.15, m.z0], [m.x1 - 0.15, m.z1]]] as [[number, number], [number, number]][]) mudWall(b, p, q, mh, 0.6, 0.3, mud);
    b.malqaf(1.8, 1.7, mud, { at: [-7.2, mh + 0.04, -6.2], facing: '+z', bars: P.palmLog });
    // coffee room and stores behind it
    mudRange(b, rect(-7.0, 1.6, -13.4, -8.6), 3.8, mud, { roof });
    for (const x of [-5.2, -0.6]) door(b, [x, 0.05, -13.36], '-z', 0.95, 1.85, null);
    fuel(b, [-4.8, 3.85, -11], 2.4, 1.8, 1);

    // ---- stables along the west wall, stores along the east
    for (const z of [0.6, 4.0, 7.4, 10.8]) b.box(0.24, 2.6, 0.24, P.palmLog, { at: [-9.4, 0, z] });
    b.box(4.1, 0.16, 11.4, P.reedMat, { at: [-11.2, 2.6, 5.7] });
    b.box(4.1, 0.1, 0.24, P.palmLog, { at: [-11.2, 2.5, 5.7] });
    slab(b, rect(-13.0, -12.4, 0.4, 11), 0, 0.7, mud);
    donkey(b, [-10.9, 0.05, 1.8], -Math.PI / 2);
    donkey(b, [-10.9, 0.05, 4.8], -Math.PI / 2, { color: 0x8d7f72 });
    buffalo(b, [-10.6, 0.05, 8.6], -Math.PI / 2);
    mudRange(b, rect(9.6, X - 1.1, 0.4, 13.4), 3.2, mud, { roof });
    for (const z of [2.6, 6.6, 10.6]) door(b, [9.62, 0.05, z], '-x', 1.0, 1.9, null);
    fuel(b, [11.3, 3.25, 10.6], 1.9, 2.6, 1);
    b.silo(0.6, 1.5, mud, { at: [11.0, 3.2, 3.2], form: 'bin' });
    b.silo(0.55, 1.35, mud, { at: [12.0, 3.2, 5.0], form: 'bin' });

    // ---- the court
    well(b, [4.6, 0, 8.4], 0.75, mud);
    camel(b, [-3.4, 0.05, 7.4], 0.9, { kneeling: true });
    waterStand(b, [2.6, 0.05, -1.0], 0, 3);
    datePalm(b, 9.5, [-5.6, 0, 11.6], { seed: 3 });
    datePalm(b, 8.4, [6.6, 0, 3.4], { seed: 8 });
    datePalm(b, 8.8, [3.4, 0, -16.2], { seed: 5 });

    // ---- the back yard: bread ovens and the pigeon tower
    b.pigeonTower(1.9, 9, mud, { at: [-10.4, 0, -14.8], bands: P.limewashNile, rows: 4 });
    b.collider(3.8, 3.8, { at: [-10.4, 0, -14.8] });
    oven(b, [-4.8, 0.05, -16.6], '+z', 0.65);
    oven(b, [-2.9, 0.05, -16.8], '+z', 0.65);
    pots(b, [-0.8, 0.05, -16.8], 5, 0.26);

    oilLamp(b, [-1.9, 2.3, zF + 0.6], 3);
    oilLamp(b, [-4.4, 2.35, m.z0 + 0.75], 3.6, 0.36);

    // ---- the towers: the western one is broken down in 1769
    tower(tx);
    if (b.since(1770)) {
      b.batterWall(T, 2.6, T, mud, { at: [-tx, 0, tz], batter: 0.045, ...old });
      const e = T / 2 - 0.35;
      mudWall(b, [-tx - e, tz + e], [-tx + e, tz + e], 2.5, 1.0, 0.7, mud, { ...old, wear: 1.9, step: 0.9 });
      mudWall(b, [-tx - e, tz - e], [-tx + e, tz - e], 2.5, 2.4, 0.7, mud, { ...old, wear: 2.2, step: 0.9 });
      mudWall(b, [-tx - e, tz - e], [-tx - e, tz + e], 2.5, 1.7, 0.7, mud, { ...old, wear: 2.2, step: 0.9 });
      mudWall(b, [-tx + e, tz - e], [-tx + e, tz + e], 2.5, 2.2, 0.7, mud, { ...old, wear: 2.0, step: 0.9 });
      b.blob(1.5, P.mudBrickEgypt, { at: [-tx - 0.2, 2.6, tz + 0.2], stretch: [1.2, 0.5, 1.2], ...old });
      for (const [x, z, r] of [[-9.4, 13.0, 0.9], [-10.8, 13.2, 0.6], [-8.4, 13.6, 0.5]]) b.blob(r, P.mudBrickEgypt, { at: [x, r * 0.2, z], stretch: [1.2, 0.6, 1], detail: 0, ...old });
    } else tower(-tx);

    // ---- the women's house: three floors, lattice boxes, pigeon pots in the parapet
    const w = { x0: 3.4, x1: 12.8, z0: -13.4, z1: -4.6 }, wh = 10.6, late = b.since(1880);
    const face = late ? mix(P.khedivalOchre, P.limewashNile, 0.45) : mud, trim = late ? P.limewashNile : tint(mud, -0.06);
    const wx = (w.x0 + w.x1) / 2, wz = (w.z0 + w.z1) / 2, W = w.x1 - w.x0, D = w.z1 - w.z0, lean = late ? 0 : 0.012;
    const off = (y: number) => lean * y;
    b.batterWall(W, wh, D, face, { at: [wx, 0, wz], batter: lean, ...old, bands: [3.6, 6.9].map((y) => ({ y, h: 0.16, color: trim })) });
    solid(b, rect(w.x0, w.x1, w.z0, w.z1));
    const i = off(wh);
    const jar = Array.from({ length: 6 }, (_, k): [number, number] => [Math.cos((k * Math.PI) / 3) * 0.14, 0.14 + Math.sin((k * Math.PI) / 3) * 0.14]);
    b.box(W - 2 * i - 0.4, 0.1, D - 2 * i - 0.4, roof, { at: [wx, wh - 0.02, wz], ...old });
    for (const s of [1, -1]) {
      b.box(W - 2 * i, 1.0, 0.36, face, { at: [wx, wh, wz + s * (D / 2 - i - 0.18)], ...old });
      b.box(0.36, 1.0, D - 2 * i - 0.72, face, { at: [wx + s * (W / 2 - i - 0.18), wh, wz], ...old });
      // the mouths of the jars, two rows on the front and the back
      for (let k = 0; k < 13; k++) for (const j of [0, 1]) {
        const at: [number, number, number] = [w.x0 + 0.75 + k * 0.62 + j * 0.3, wh + 0.18 + j * 0.4, wz + s * (D / 2 - i)];
        flat(b, jar, at, s > 0 ? '+z' : '-z', 0x3a2c22, 0.03);
      }
    }
    b.box(2.4, 2.1, 2.6, face, { at: [w.x1 - 2.2, wh, w.z0 + 2.2], ...old });
    b.box(2.6, 0.14, 2.8, roof, { at: [w.x1 - 2.2, wh + 2.1, w.z0 + 2.2], ...old });
    b.panel(0.85, 1.75, P.oakDark, { at: [w.x1 - 2.2, wh + 0.08, w.z0 + 3.5], ...old });
    b.loose(() => {
      for (const x of [4.4, 7.4]) for (const z of [-12.4, -9.6]) b.box(0.1, 2, 0.1, P.palmLog, { at: [x, wh, z], ...old });
      b.box(3.8, 0.1, 3.6, P.reedMat, { at: [5.9, wh + 2, -11], ...old });
    });
    door(b, [5.2, 0.05, w.z1 - 0.02], '+z', 1.1, 2.1, late ? trim : P.cedarMast);
    const shutters = (x: number, y: number, z: number, f: '+z' | '-z' | '+x' | '-x') => {
      const side = f.endsWith('z');
      b.panel(1.25, 1.95, trim, { at: [x, y - 0.12, z], facing: f, depth: 0.05, ...old });
      b.panel(0.95, 1.7, P.windowDark, { at: [x, y, z], facing: f, depth: 0.07, ...old });
      b.panel(0.07, 1.7, trim, { at: [x, y, z], facing: f, depth: 0.09, ...old });
      for (const k of [-0.78, 0.78]) b.panel(0.52, 1.75, P.shutterGreenNile, { at: [x + (side ? k : 0), y, z + (side ? 0 : k)], facing: f, depth: 0.1, ...old });
    };
    const slot = (x: number, y: number, z: number, f: '+z' | '-z' | '+x' | '-x') => vents(b, [[x, y, z]], f, 0.55, 0.7, true);
    for (const y of [4.3, 7.6]) {
      const n = off(y), o = late ? shutters : slot;
      if (late || y > 5) o(4.9, y, w.z1 - n, '+z');
      if (late || y < 5) o(11.2, y, w.z1 - n, '+z');
      for (const x of [5.4, 10.8]) o(x, y, w.z0 + n, '-z');
      for (const z of [-11.2, -6.8]) { o(w.x1 - n, y, z, '+x'); o(w.x0 + n, y, z, '-x'); }
    }
    b.mashrabiya(2.2, 2.4, 0.85, wood, { at: [8.2, 7.2, w.z1 - off(7.4)], pattern: 'diagonal', cell: 0.42, ...old });
    if (late) shutters(8.2, 4.3, w.z1, '+z');
    else {
      b.mashrabiya(1.8, 2.1, 0.7, wood, { at: [5.2, 4.1, w.z1 - off(4.3)], pattern: 'diagonal', cell: 0.42, ...old });
      b.mashrabiya(1.8, 2.1, 0.7, wood, { at: [11.0, 7.3, w.z1 - off(7.4)], pattern: 'diagonal', cell: 0.42, ...old });
    }
  },
};
