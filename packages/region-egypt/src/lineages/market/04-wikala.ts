import { P, camel, donkey, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Q, SHADE, awning, bales, band, basket, boxes, courses, flame, flats, floors, hangings, heap, leaves, mesh, opening, person, pierced, poles, roofFloor, rubble, sack, strokes, type Box6, type Hole, type Pt } from './shared';

/*
 * A square block, 27.6 m a side, round a court 14 m square whose middle is at z = ZC. Each range is
 * drawn in a frame of its own: the outer face at local z = R looking +z, the arcade at local z = C
 * looking -z into the court, the doors of the stores behind it at local z = S. The passage from the
 * street runs through the middle of the front range.
 */
const R = 13.8, C = 7, S = 9.3, ZC = -3;
const G = 4.2, F = 4.45, T = 7.9, PAR = 0.75;
const FRONT = ZC + R;
const PW = 3.0;

export const wikala: BuildingDef = {
  id: 'wikala',
  name: 'Merchants’ warehouse (wikala)',
  style: 'Ottoman Egyptian',
  date: 'about 1760; altered 1890 and 1970, restored 2021',
  summary:
    'Inn, warehouse and exchange in one. A caravan comes in through the only gate, unloads in the court and locks its goods in the stores below; the merchants sleep in the rooms above. At night the gate is shut on everything. ' +
    'Gum, ivory and ostrich feathers came this way from Sudan and beyond, and so did enslaved people, some of them sold in courts like this, until the trade was put down in the later 1800s. ' +
    'The model is the Wikala al-Gedawi at Esna, built in 1207 of the Hijra (1792 to 1793), long out of use and reopened in 2021 after repair. The one here is a little older, and its gate follows the custom of Cairo, where such buildings are larger and often of stone.',
  materials: ['fired brick', 'limestone, some of it reused', 'timber courses and gallery', 'turned-wood screens', 'mud and lime plaster'],
  lookFor: [
    { label: 'The one gate', note: 'A tall recess with a three-lobed head, striped in two colours of stone. A single door is easy to guard and easy to tax.', at: [2.5, 6.9, 11.7] },
    { label: 'Turned-wood window (mashrabiya)', note: 'Hundreds of small turned pieces fitted together without nails. Air comes in and those inside see out, but nobody sees in.', at: [-6.2, 7.3, 11.9] },
    { label: 'Stores', note: 'Low arches round the court lead to rooms with a door, a lock and no window to the street. Each was let to a merchant by the month or for a season.', at: [-6.6, 3.0, -4.4] },
    { label: 'Lodgings above', note: 'A wooden gallery runs round the upper floor, with a door for every room. Merchants of one town or one trade liked to stay together.', at: [6.6, 6.4, -5.5] },
    { label: 'Prayer room', note: 'The low white dome stands over a small room at the back of the court. Guests far from home prayed here without leaving their goods.', at: [0, 11.0, -14.2] },
    { label: 'Timber in the wall', note: 'Beams are laid flat in the brickwork every metre or so. They tie the wall together when the ground settles after the flood.', at: [-13.2, 5.6, 10.9] },
  ],
  modelledOn: 'Wikala al-Gedawi, Esna (1792 to 1793), with a gate after Cairene examples',
  influences: ['ottoman-istanbul'],
  revisions: [
    { year: 1890, note: 'By 1890 the river steamers carry the trade and the caravans have dwindled. The front corner has become a coffee house, with a tin awning and benches in the street.' },
    { year: 1970, note: 'By about 1970 nobody has work for the building. Rubbish and fallen brick lie in the court, part of the gallery has gone and doors are missing.' },
    { year: 2021, note: 'Repaired and opened to visitors in 2021, as at Esna. The brick is cleaned, the gallery is made good, and the stores hold craft stalls.' },
  ],
  build(b) {
    const coffee = b.since(1890) && !b.since(1970), wreck = b.since(1970) && !b.since(2021), now = b.since(2021);
    const old = !b.since(1970);
    const brick = now ? tint(mix(P.romanBrickEgypt, P.mudBrickPale, 0.22), 0.06) : wreck ? mix(P.romanBrickEgypt, P.mudBrickEgypt, 0.4) : tint(mix(P.romanBrickEgypt, P.mudBrickPale, 0.22), 0.01);
    const pale = tint(P.cliffLimestone, now ? 0.05 : 0.01), dark = mix(P.reliefRed, P.romanBrickEgypt, 0.45), wood = wreck ? tint(P.palmLog, -0.03) : P.mashrabiyaWood;
    const lime = P.limewashNile, floorC = tint(P.mudPlasterNile, 0.03);

    // ---- the court and the passage
    const paving = tint(P.cliffLimestone, -0.07), n = 7;
    b.box(C * 2, 0.06, C * 2, paving, { at: [0, 0, ZC], ...Q });
    b.box(R * 2 - 1, 0.18, R * 2 - 1, tint(paving, 0.03), { at: [0, -0.02, ZC], ...Q });
    b.box(C * 2, 0.02, C * 2, paving, { at: [0, 0.165, ZC], ...Q });
    floors(b, Array.from({ length: n - 1 }, (_, i): [number, number, number, number][] => { const k = -C + (i + 1) * 2; return [[k - 0.03, k + 0.03, ZC - C, ZC + C], [-C, C, ZC + k - 0.03, ZC + k + 0.03]]; }).flat(), 0.195, tint(paving, -0.09));

    // ---- the four ranges
    for (const k of [0, 1, 2, 3]) b.group({ at: [0, 0, ZC], rotY: (k * Math.PI) / 2 }, () => {
      const front = k === 0, backR = k === 2;
      // the outer wall
      const holes: Hole[] = front ? [{ x: 0, w: PW, h: 4.0, head: 'flat' }] : [];
      pierced(b, -R, R, T, 0.4, brick, holes, [0, 0, R], '+z', { skin: true });
      if (!front) {
        const w: [number, number, number, number][] = [-10.4, -6.2, -2.1, 2.1, 6.2, 10.4].map((x) => [x, 5.5, 0.8, 1.05]);
        flats(b, w.slice(0, 3), P.windowDark, [0, 0, R], '+z', 0.03); flats(b, w.slice(3), P.windowDark, [0, 0, R], '+z', 0.03);
        flats(b, w.flatMap(([x, y, a, h]): [number, number, number, number][] => [[x, y, 0.06, h], [x, y + h / 3, a, 0.06], [x, y + (h * 2) / 3, a, 0.06], [x, y + h, a + 0.4, 0.16], [x, y - 0.12, a + 0.2, 0.12]]), wood, [0, 0, R], '+z', 0.05);
        flats(b, [-8.3, -4.1, 0, 4.1, 8.3].map((x): [number, number, number, number] => [x, 2.6, 0.35, 0.6]), SHADE, [0, 0, R], '+z', 0.03);
        flats(b, [[0, 0, R * 2, 0.7]], pale, [0, 0, R], '+z', 0.04);
      }
      // timber laid in the brick
      flats(b, [4.35, 5.25, 6.75].map((y): [number, number, number, number] => [0, y, R * 2, 0.13]), wood, [0, 0, R], '+z', 0.02);
      courses(b, R * 2 - 1, 3.2, 0.8, brick, [0, 4.5, R], '+z', 'w' + k, 9);
      // the arcade: five bays, in the front range the middle one wide for the passage
      const bays: [number, number][] = front ? [[-5.55, 1.9], [-3.05, 1.9], [0, 3.0], [3.05, 1.9], [5.55, 1.9]] : [-5.6, -2.8, 0, 2.8, 5.6].map((x): [number, number] => [x, 2.1]);
      pierced(b, -C, C, F, 0.6, brick, bays.map(([x, w]): Hole => ({ x, w, h: w > 2.5 ? 3.75 : 3.25, head: 'round' })), [0, 0, C], '-z', {});
      bays.forEach(([x, w]) => band(b, w, w > 2.5 ? 3.75 : 3.25, 'round', 0.26, w > 2.5 ? pale : tint(brick, 0.07), [x, 0, C], '-z', 0.03));
      flats(b, [[0, F - 0.32, C * 2, 0.2]], pale, [0, 0, C], '-z', 0.03);
      // the wall behind it, with the doors of the stores; the underside of the gallery
      const doors = front ? [[-S, -PW / 2 - 0.1], [PW / 2 + 0.1, S]] : [[-S, S]];
      flats(b, doors.map(([a, c]): [number, number, number, number] => [-(a + c) / 2, 0, c - a, G]), tint(brick, -0.05), [0, 0, S], '-z', 0);
      mesh(b, [-S, G, C + 0.6, S, G, C + 0.6, S, G, S, -S, G, C + 0.6, S, G, S, -S, G, S], tint(P.palmLog, -0.03));
      bays.forEach(([x, w], i) => {
        if (w > 2.5) return;
        if (backR && i === 2) return;
        const open = (i + k * 2) % 3 !== 1 && !(wreck && i % 2 === 0);
        opening(b, 1.3, 2.3, 'round', open || wreck ? SHADE : wood, [x, 0.18, S], '-z', 0.03);
        band(b, 1.3, 2.3, 'round', 0.2, pale, [x, 0.18, S], '-z', 0.035);
        if (open && !wreck) flats(b, [[-0.95, 0, 0.6, 2.0]], wood, [x, 0.18, S], '-z', 0.1);
      });
      // upstairs: floor, wall, doors and windows of the rooms
      boxes(b, [[-S, S, F - 0.05, F + 0.06, C - 0.25, S]], tint(P.palmLog, 0.04));
      flats(b, [[0, F, S * 2, T - F]], now ? lime : tint(lime, -0.05), [0, 0, S], '-z', 0);
      const rooms = [-5.6, -2.8, 0, 2.8, 5.6];
      flats(b, rooms.map((x): [number, number, number, number] => [x, F + 0.06, 0.95, 2.0]), wreck ? SHADE : wood, [0, 0, S], '-z', 0.03);
      if (!wreck) flats(b, rooms.map((x): [number, number, number, number] => [x, F + 0.06, 0.05, 2.0]), tint(wood, -0.08), [0, 0, S], '-z', 0.045);
      const win = [-7.0, -4.2, -1.4, 1.4, 4.2, 7.0].map((x): [number, number, number, number] => [x, F + 1.0, 0.6, 0.8]);
      flats(b, win.slice(0, 3), P.windowDark, [0, 0, S], '-z', 0.03); flats(b, win.slice(3), P.windowDark, [0, 0, S], '-z', 0.03);
      // the gallery front: posts with brackets, a rail and turned balusters
      const gone = wreck && k === 1 ? 1 : -C;
      const posts = [-7, -4.67, -2.33, 0, 2.33, 4.67, 7].filter((x) => x >= gone - 0.1);
      boxes(b, posts.flatMap((x): Box6[] => [[x - 0.09, x + 0.09, F, T, C - 0.2, C - 0.02], [x - 0.5, x + 0.5, T - 0.42, T - 0.25, C - 0.2, C - 0.02]]), wood);
      boxes(b, [[-C, C, T - 0.25, T - 0.02, C - 0.24, C + 0.02], [gone, C, F + 0.95, F + 1.05, C - 0.18, C - 0.04], [gone, C, F + 0.14, F + 0.22, C - 0.16, C - 0.06]], wood);
      const bal: number[] = [];
      for (let x = gone + 0.2; x < C; x += 0.33) for (const s of [0, 1]) { const a = s ? x + 0.12 : x, c = s ? x : x + 0.12; bal.push(a, F + 0.2, C - 0.11, c, F + 0.2, C - 0.11, c, F + 0.96, C - 0.11, a, F + 0.2, C - 0.11, c, F + 0.96, C - 0.11, a, F + 0.96, C - 0.11); }
      mesh(b, bal, tint(wood, 0.05));
      mesh(b, [-S, T - 0.02, C, S, T - 0.02, C, S, T - 0.02, S, -S, T - 0.02, C, S, T - 0.02, S, -S, T - 0.02, S], tint(P.palmLog, 0.02));
      flats(b, [[0, T - 0.02, C * 2, 0.3]], pale, [0, 0, C - 0.2], '-z', 0.0);
      // the roof
      if (k % 2) roofFloor(b, -C, C, C - 0.2, R, T, PAR, brick, floorC, 0.32);
      else roofFloor(b, -R, R, C - 0.2, R, T, PAR, brick, floorC, 0.32);
    });
    b.collider(R * 2, R - S, { at: [0, 0, ZC - (R + S) / 2] });
    b.sym((s) => {
      b.collider(R - S, S * 2, { at: [(s * (R + S)) / 2, 0, ZC] });
      b.collider(R - PW / 2, R - S, { at: [(s * (R + PW / 2)) / 2, 0, ZC + (R + S) / 2] });
      // the piers of the arcade: sides, back, front, then the corners
      for (const u of [-4.2, -1.4, 1.4, 4.2]) b.collider(0.6, 0.7, { at: [s * (C + 0.3), 0, ZC + u] });
      for (const u of [1.4, 4.2]) b.collider(0.7, 0.6, { at: [s * u, 0, ZC - C - 0.3] });
      for (const u of [1.8, 4.3]) b.collider(0.6, 0.6, { at: [s * u, 0, ZC + C + 0.3] });
      b.collider(0.95, 0.95, { at: [s * 7.125, 0, ZC - 7.125] });
      b.collider(1.1, 0.95, { at: [s * 7.05, 0, ZC + 7.125] });
      b.collider(0.15, S - C - 0.6, { at: [s * (PW / 2 + 0.075), 0, ZC + (S + C + 0.6) / 2] }); // the passage wall where it crosses the walk
    });

    // ---- the front: the ground storey in stripes, high barred windows, two boxes of turned wood
    b.sym((s) => {
      const a = 2.95, m = (s * (R + a)) / 2, w = R - a;
      flats(b, Array.from({ length: 5 }, (_, i): [number, number, number, number] => [m, 0.05 + i * 0.84, w, 0.42]), pale, [0, 0, FRONT], '+z', 0.03);
      flats(b, Array.from({ length: 5 }, (_, i): [number, number, number, number] => [m, 0.47 + i * 0.84, w, 0.42]), dark, [0, 0, FRONT], '+z', 0.03);
      const xs = [4.6, 8.2, 11.8].map((x) => s * x);
      if (!(s > 0 && coffee)) {
        flats(b, xs.map((x): [number, number, number, number] => [x, 2.15, 0.9, 1.1]), P.windowDark, [0, 0, FRONT], '+z', 0.05);
        flats(b, xs.flatMap((x): [number, number, number, number][] => [[x - 0.22, 2.15, 0.05, 1.1], [x, 2.15, 0.05, 1.1], [x + 0.22, 2.15, 0.05, 1.1], [x, 2.65, 0.9, 0.05], [x, 3.25, 1.3, 0.16]]), P.iron, [0, 0, FRONT], '+z', 0.07);
      }
      b.mashrabiya(2.2, 1.9, 0.75, wood, { at: [s * 6.2, 5.15, FRONT], facing: '+z', pattern: 'diagonal' });
      flats(b, [[s * 10.6, 5.4, 1.0, 1.2]], P.windowDark, [0, 0, FRONT], '+z', 0.03);
      flats(b, [[s * 10.6 - 0.25, 5.4, 0.06, 1.2], [s * 10.6 + 0.25, 5.4, 0.06, 1.2], [s * 10.6, 5.4, 0.06, 1.2], [s * 10.6, 5.75, 1.0, 0.06], [s * 10.6, 6.15, 1.0, 0.06], [s * 10.6, 6.6, 1.3, 0.12], [s * 10.6, 5.28, 1.3, 0.12]], wood, [0, 0, FRONT], '+z', 0.05);
    });

    // ---- the gate: a tall recess with a three-lobed head in a block that stands out and up
    const gz = FRONT + 1.0, gh = 9.3, gw = 5.9, ow = 3.5, oh = 7.5;
    b.archway(gw, gh, pale, { at: [0, 0, gz], facing: '+z', t: 1.0, shape: 'trefoil', open: ow, openH: oh, surround: pale, surround2: dark, frame: P.thebanLimestone, ...Q });
    b.sym((s) => {
      flats(b, Array.from({ length: 9 }, (_, i): [number, number, number, number] => [(s * (gw + ow + 0.7)) / 4, 0.42 + i * 0.84, (gw - ow - 0.7) / 2, 0.42]), dark, [0, 0, gz], '+z', 0.025);
      flats(b, Array.from({ length: 9 }, (_, i): [number, number, number, number] => [0, 0.42 + i * 0.84, 1.0, 0.42]), dark, [(s * gw) / 2, 0, gz - 0.5], s > 0 ? '+x' : '-x', 0.02);
      boxes(b, [[Math.min(s * 1.28, s * 1.74), Math.max(s * 1.28, s * 1.74), 0.05, 0.75, gz - 1.0, gz - 0.08]], P.thebanLimestone); // the porter's stone bench
      b.collider((gw - ow) / 2, 1.5, { at: [(s * (gw + ow)) / 4, 0, FRONT + 0.75] }); // the piers of the gate
      b.collider(0.25, 1.55, { at: [s * 1.375, 0, FRONT - 0.575] }); // the door jamb, and the open leaf behind it
    });
    boxes(b, [[-gw / 2 - 0.12, gw / 2 + 0.12, gh, gh + 0.22, gz - 1.1, gz + 0.12]], P.thebanLimestone);
    b.kangura(gw, 0.6, pale, { at: [0, gh + 0.22, gz - 0.15], ...Q });
    boxes(b, [[-gw / 2, gw / 2, T, gh, FRONT - 0.6, FRONT]], pale);
    // inside the recess: a flat arch of striped stones over the door, a carved band, a screened window
    pierced(b, -ow / 2 - 0.05, ow / 2 + 0.05, oh, 0.15, pale, [{ x: 0, w: 2.5, h: 3.35, head: 'flat' }], [0, 0, FRONT + 0.2], '+z', Q);
    flats(b, Array.from({ length: 7 }, (_, i): [number, number, number, number] => [-1.35 + i * 0.45, 3.35, 0.45, 0.6]).filter((_, i) => i % 2 === 0), dark, [0, 0, FRONT + 0.2], '+z', 0.025);
    flats(b, [[0, 4.1, 3.3, 0.5]], mix(P.egyptianBlue, P.nileMud, 0.35), [0, 0, FRONT + 0.2], '+z', 0.025);
    flats(b, [...Array.from({ length: 10 }, (_, i): [number, number, number, number] => [-1.35 + i * 0.3, 4.26, 0.16, 0.18]), [0, 4.15, 3.1, 0.04], [0, 4.51, 3.1, 0.04]], P.thebanLimestone, [0, 0, FRONT + 0.2], '+z', 0.05);
    b.mashrabiya(1.7, 1.45, 0.5, wood, { at: [0, 4.95, FRONT + 0.2], facing: '+z', pattern: 'diagonal', hood: 'flat', bracketH: 0.2 });
    b.sym((s) => { b.box(0.12, 3.3, 1.2, wood, { at: [s * 1.33, 0.05, FRONT - 0.75], ...Q }); flats(b, [0.6, 1.5, 2.4].map((y): [number, number, number, number] => [0, y, 1.15, 0.12]), P.iron, [s * 1.27, 0.05, FRONT - 0.75], s > 0 ? '-x' : '+x', 0.01); });
    // the passage
    const pz0 = ZC + C + 0.6, w = PW / 2, pas: number[] = [];
    for (const s of [-1, 1]) pas.push(s * w, 0, FRONT, s * w, 0, pz0, s * w, 4.1, pz0, s * w, 0, FRONT, s * w, 4.1, pz0, s * w, 4.1, FRONT);
    mesh(b, pas, tint(brick, -0.03));
    mesh(b, [-w, 4.0, FRONT, w, 4.0, FRONT, w, 4.0, pz0, -w, 4.0, FRONT, w, 4.0, pz0, -w, 4.0, pz0], tint(P.palmLog, -0.05));
    b.box(0.34, 0.5, 0.34, P.windowLit, { at: [0, 3.0, ZC + 10.6], ...Q });
    b.light([0, 0.05, ZC + 10.6], now ? 4 : 3, now ? 0xffe2b0 : 0xffa050);

    // ---- the prayer room in the middle of the back range, under its dome
    const bz = ZC - S;
    flats(b, [[0, 0.18, 2.4, 3.7]], lime, [0, 0, bz], '+z', 0.04);
    opening(b, 1.35, 2.5, 'pointed', SHADE, [0, 0.18, bz], '+z', 0.07);
    band(b, 1.35, 2.5, 'pointed', 0.24, dark, [0, 0.18, bz], '+z', 0.075);
    b.mudDome(3.7, 0.7, now ? lime : tint(lime, -0.03), { at: [0, T, ZC - 11.5], profile: 'pointed', zone: 'octagon', opening: false, finial: true, low: true });

    // ---- on the roof: the head of the stairs, and what guests leave there
    b.box(2.3, 2.1, 2.6, brick, { at: [-11.6, T, 7.2] });
    flats(b, [[0, 0.05, 0.85, 1.7]], SHADE, [-11.6, T, 7.2 - 1.3], '-z', 0.03);
    b.malqaf(1.5, 1.7, now ? lime : tint(brick, 0.05), { at: [10.6, T, -13.4], facing: '-z' });

    if (old) {
      floors(b, [[-11, -8.4, -8, -5], [-11, -8.4, -4.4, -2]], T + 0.06, P.wheatRipe);
      floors(b, [[8.6, 11.4, -4.6, -1.6]], T + 0.06, 0x7a4632);
    }
    if (old) awning(b, 8.4, 12, 6.2, T + 2.1, 9.4, T + 1.8, P.reedMat, { posts: T, sag: 0.12, valance: 0.1 });

    // ---- goods and people
    const g = 0.19;
    const lamps = (r: number, c: number, size: number) => ([[-6.6, -3.0], [6.6, -3.0], [2.8, -9.7], [-2.95, 3.7]] as Pt[]).forEach(([x, z]) => {
      b.loose(() => b.box(size, size * 1.4, size, P.windowLit, { at: [x * 1.08, 2.75, ZC + (z - ZC) * 1.08], ...Q }));
      b.light([x, g, z], r, c);
    });
    if (old) {
      lamps(b.since(1890) ? 3.2 : 2.4, b.since(1890) ? 0xffc070 : 0xffa050, 0.16);
      if (!coffee) {
        camel(b, [-3.4, g, -0.6], 1.2, { kneeling: true, load: P.reliefRed });
        camel(b, [-3.0, g, -5.4], 0.6, { kneeling: true });
        camel(b, [7.4, 0, 15.6], -1.3, { load: P.linenSail });
        // tusks, feathers and gum by the scale
        b.loose(() => {
          for (let i = 0; i < 5; i++) b.beam([2.2 + i * 0.3, g + 0.08 + (i % 2) * 0.12, -1.2], [2.5 + i * 0.3, g + 0.34 + (i % 2) * 0.1, 0.5], 0.13, 0.1, 0xf0e6cc, Q);
        });
        b.loose(() => {
          for (let i = 0; i < 3; i++) { b.cone(0.38, 0.75, i === 1 ? 0x3a3532 : 0xf3efe6, { at: [4.6 + i * 0.6, g + 0.95, -3.1], rot: [Math.PI, 0, 0], segs: 7, ...Q }); }
        });
      }
      bales(b, [[4.6, g, -7.6, 1.1, 0.7, 0.8], [5.8, g, -7.6, 1.1, 0.7, 0.8], [5.2, g + 0.7, -7.6, 1.1, 0.7, 0.8], [-5.6, g, -8.4, 1.1, 0.7, 0.8], [-5.6, g + 0.7, -8.3, 0.9, 0.6, 0.8]], P.linenSail);
      bales(b, [[3.4, g, -8.0, 0.9, 0.8, 0.9], [5.2, g, -3.1, 1.9, 0.55, 0.8]], P.palmLog, P.iron);
      ([[1.2, -7.9], [1.9, -7.7], [1.5, -7.2]] as Pt[]).forEach(([x, z], i) => sack(b, [x, g, z], tint(P.linenSail, -0.05 - i * 0.02), i));
      heap(b, [-0.9, g, -7.4], 0.6, 0xc98a3c, 0.5);
      donkey(b, [2.4, g, 2.4], 2.4, { panniers: true });
      ([[1.4, -1.9, P.linenSail, P.white], [3.4, -2.2, P.egyptianBlue, P.white], [-1.4, -1.8, P.reliefRed, P.white], [0.4, 7.4, P.doorTurquoise, P.white], [-0.4, -6.4, P.linenSail, P.reliefRed]] as const).forEach(([x, z, c, h]) => person(b, [x, g, z], c, { head: h }));
      person(b, [8.0, F + 0.06, -2.2], P.reliefYellow, { head: P.white });
      person(b, [-8.0, F + 0.06, -5.6], P.linenSail, { head: P.white });
      hangings(b, -5.4, -3.2, F + 1.1, ZC - C + 0.24, [P.reliefRed, P.linenSail, P.egyptianBlue], 0.9, null);
      if (!coffee) { person(b, [4.4, 0, 14.6], P.linenSail, { head: P.white }); person(b, [-5.4, 0, 14.0], 0x3a3430, { head: 0x3a3430 }); person(b, [-4.6, 0, 14.4], P.linenSail, { head: P.white }); }
    }
    if (coffee) {
      // the corner turned into a coffee house
      const x0 = 3.6, x1 = 13.2;
      flats(b, [[8.4, 0, 9.4, 3.5]], tint(P.khedivalOchre, 0.05), [0, 0, FRONT], '+z', 0.045);
      ([5.4, 8.4, 11.4] as const).forEach((x) => { opening(b, 1.7, 2.9, 'round', SHADE, [x, 0.02, FRONT], '+z', 0.07); band(b, 1.7, 2.9, 'round', 0.18, P.stucco, [x, 0.02, FRONT], '+z', 0.08); flats(b, [[-1.05, 0, 0.45, 2.2], [1.05, 0, 0.45, 2.2]], P.shutterGreenNile, [x, 0.02, FRONT], '+z', 0.09); });
      b.loose(() => awning(b, x0, x1, FRONT + 0.02, 3.95, FRONT + 3.6, 3.0, P.tinRoof, { stripe: tint(P.tinRoof, -0.08), valance: 0.3 }));
      b.loose(() => poles(b, [3.7, 6.9, 10, 13.1].map((x): [number, number, number, number] => [x, 0, FRONT + 3.45, 3.0]), P.castIron, 0.05));
      b.loose(() => boxes(b, [[5.0, 7.4, 0.4, 0.5, 13.4, 13.9], [5.0, 7.4, 0.5, 1.0, 13.4, 13.46], [9.4, 11.8, 0.4, 0.5, 13.4, 13.9], [9.4, 11.8, 0.5, 1.0, 13.4, 13.46], [5.1, 5.2, 0, 0.4, 13.5, 13.8], [7.2, 7.3, 0, 0.4, 13.5, 13.8], [9.5, 9.6, 0, 0.4, 13.5, 13.8], [11.6, 11.7, 0, 0.4, 13.5, 13.8]], P.palmLog));
      b.loose(() => {
        for (const [x, z] of [[8.4, 12.6], [4.6, 12.4], [12.4, 12.6]] as Pt[]) { b.cyl(0.36, 0.05, 0xb8693c, { at: [x, 0.62, z], segs: 8, ...Q }); b.cyl(0.06, 0.62, P.castIron, { at: [x, 0, z], segs: 4, ...Q }); }
      });
      // two water pipes
      b.loose(() => {
        for (const [x, z] of [[8.0, 13.7], [12.3, 13.7]] as Pt[]) { b.lathe([[0.13, 0], [0.15, 0.15], [0.04, 0.32], [0.03, 0.8], [0.09, 0.9]], P.faienceBlue, { at: [x, 0, z], segs: 6, ...Q }); }
      });
      ([[5.7, 13.7, P.linenSail, P.reliefRed], [6.7, 13.7, P.egyptianBlue, P.white], [10.4, 13.7, 0x4a4038, P.reliefRed]] as const).forEach(([x, z, c, h]) => person(b, [x, 0.45, z], c, { sit: true, head: h }));
      person(b, [8.9, 0, 12.3], P.linenSail, { head: P.reliefRed });
      donkey(b, [-6.4, 0, 15.2], 1.4, { panniers: true });
      person(b, [-5.0, 0, 15.0], P.linenSail, { head: P.white });
      b.loose(() => {
        for (const x of [6.9, 10]) { b.box(0.22, 0.32, 0.22, P.windowLit, { at: [x, 2.35, 12.6], ...Q }); b.light([x, 0, 12.9], 3.4, 0xffc070); }
      });
    }
    if (wreck) {
      rubble(b, 3.6, -5.6, 2.0, 1.2, brick); rubble(b, 5.4, -1.4, 1.4, 0.8, brick); rubble(b, -4.4, -8.2, 1.2, 0.7, P.nileMud);
      for (let i = 0; i < 6; i++) b.beam([4.4 + i * 0.3, g + 0.1, -7 + i * 0.9], [6.8, 1.6 + (i % 3) * 0.7, -7.6 + i * 1.2], 0.12, 0.12, wood, Q);
      b.collider(1.7, 5.8, { at: [5.95, 0, -4.8] }); // the fallen timbers of the gallery; the low rubble can be stepped over
      const holes: [number, number, number, number][] = [[-9.4, 5.9, 2.2, 1.0], [7.9, 7.1, 1.6, 0.7], [11.8, 1.0, 1.8, 1.3], [-4.4, 0.1, 1.9, 1.0]];
      flats(b, holes, P.mudBrickEgypt, [0, 0, FRONT], '+z', 0.06);
      for (const [x, z, r] of [[-3.4, 1.6, 0.6], [1.4, -9.0, 0.5], [-9.6, 11.6, 0.55], [4.4, 11.3, 0.45]] as const) b.blob(r, 0x7f8a55, { at: [x, 0.3, z], stretch: [1, 0.7, 1], ...Q });
      boxes(b, [[-1.0, 0.2, g, g + 0.8, -3.4, -2.6], [-2.4, -1.7, g, g + 0.6, -1.0, -0.2]], P.rust);
      leaves(b, 2.4, 2.4, tint(P.rust, 0.05), [0, 0.05, FRONT - 0.2], '+z'); // the gate patched with sheet iron
      b.beam([-13.4, 6.9, FRONT + 0.1], [13.4, 7.1, FRONT + 0.1], 0.05, 0.05, P.iron, Q);
      b.box(0.3, 0.1, 0.4, P.windowLit, { at: [-3.4, 6.9, FRONT + 0.25], ...Q });
      b.light([-3.6, 0, 12.4], 4, 0xfff0d0);
    }
    if (now) {
      lamps(4.2, 0xffdca8, 0.26);
      // craft stalls before the stores
      const cloths = [[P.reliefRed, P.linenSail, P.egyptianBlue, P.reliefYellow], [P.faienceBlue, P.linenSail, P.reliefGreen, P.linenSail]];
      b.sym((s) => {
        for (const [i, z] of [-0.4, -5.8].entries()) {
          b.collider(1.1, 2.0, { at: [s * 5.75, 0, z] });
          b.loose(() => boxes(b, [[Math.min(s * 5.2, s * 6.3), Math.max(s * 5.2, s * 6.3), g, 1.0, z - 1.0, z + 1.0]], P.palmLog));
          b.loose(() => [P.terracotta, P.faienceBlue, P.reliefYellow].forEach((c, k) => b.lathe([[0.1, 0], [0.18, 0.16], [0.09, 0.34], [0.12, 0.38]], c, { at: [s * 5.7, 1.0, z - 0.6 + k * 0.6], segs: 6, ...Q })));
          b.group({ at: [s * 6.75, 0, z], rotY: (-s * Math.PI) / 2 }, () => hangings(b, -1.1, 1.1, 2.7, 0, cloths[i], 1.3));
          person(b, [s * 7.8, g, z], i ? P.linenSail : 0x4d6f8f, { head: i ? P.white : 0x2b2320 });
        }
      });
      b.loose(() => boxes(b, [[-1.1, 1.1, 0.55, 0.66, -4.4, -3.8], [-1.0, -0.85, g, 0.55, -4.3, -3.9], [0.85, 1.0, g, 0.55, -4.3, -3.9]], P.palmLog));
      basket(b, [-3.4, g, -8.6], 0.4, P.wheatStubble); basket(b, [3.4, g, -8.6], 0.4, P.reliefRed);
      ([[-1.6, 0.4, 0x5f7f9a, 0x6b4a30], [-0.9, 0.1, 0xb85c4a, 0xc9a45c], [2.2, -5.9, P.linenSail, P.white], [0.9, 13.6, 0x77856a, 0x2b2320], [-6.4, 13.2, P.egyptianBlue, P.egyptianBlue], [-5.7, 13.5, 0xc7a04a, 0xc7a04a]] as const).forEach(([x, z, c, h]) => person(b, [x, z > FRONT ? 0 : g, z], c, { head: h }));
      b.loose(() => b.box(1.2, 1.5, 0.08, P.terracotta, { at: [4.0, 0.4, 13.0], ...Q }));
      b.loose(() => strokes(b, 0.95, 0.9, P.white, [4.0, 0.75, 13.04], '+z', 'panel'));
      b.sym((s) => { b.box(0.24, 0.16, 0.24, P.windowLit, { at: [s * 3.5, 0, 12.4], ...Q }); b.light([s * 3.6, 0, 12.4], 3.6, 0xffdca8); });
    }
  },
};
