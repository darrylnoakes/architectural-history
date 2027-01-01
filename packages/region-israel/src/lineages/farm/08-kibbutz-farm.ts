import { P, car, eucalyptus, tint, tractor, type BuildingDef } from '@ah/kit';
import { Mass, SHADE, founders, furrows, lampPost, lorry, ox, tree } from './shared';

/** Three rows of four small flats: the middle of each row's front wall. */
const ROWS: [number, number][] = [[30, 7.4], [30, -4.2], [30, -15.8]];
const ROW_LEN = 17;

/** 1950 on: a communal village on the plot of the stockade, with the same track, the same tower and two of the first huts. */
export const kibbutzFarm: BuildingDef = {
  id: 'kibbutz-farm',
  name: 'Kibbutz',
  style: 'Communal village, first decades of the State of Israel',
  date: '1950',
  summary:
    'A village that belonged to all its members in common. Nobody was paid; meals, laundry, childcare and clothes were provided, and a weekly meeting decided who worked where. The plan shows the idea: a lawn in the middle, the dining hall on it, children’s houses near by, small flats without proper kitchens to one side, and the farmyard downwind on the other. ' +
    'The tower and two huts of the stockade still stand. There were 214 kibbutzim in 1950, with about 67,000 people, a little over one in twenty of the country’s Jewish population. Many had gained fields after 1948 that had belonged to Arab villages whose people had been expelled or had fled. ' +
    'From the 1980s debt and changing wishes altered them. Most now pay members according to their work, and many let them own their homes; about a quarter were still fully communal in 2010.',
  materials: ['concrete frame and blocks', 'white render', 'timber huts', 'asbestos cement and tin sheet', 'red tiles on the later houses'],
  lookFor: [
    { label: 'Dining hall', note: 'The largest room of the village, used for meals, meetings, films and weddings. A strip of windows under a raised middle roof lights it from above.', at: [0, 7.4, -17] },
    { label: 'Tower of the stockade', note: 'The first building of the place, kept when the wall round it came down.', at: [0, 10.6, 0] },
    { label: 'Children’s house', note: 'Children lived with others of their own age from infancy and spent the late afternoon with their parents. The yard was fitted out with real scrap: an old tractor, pipes, wheels.', at: [-22, 3.6, 15.4] },
    { label: 'Rows of flats', note: 'One room, a porch and a tap for each couple; a shared shower block at first. Larger rooms were added as money allowed.', at: [30, 3.2, 8.6] },
    { label: 'Water tower', note: 'A concrete tank on tall legs gave pressure to taps and sprinklers. It became the emblem of many such villages.', at: [-34, 14.6, -1.4] },
    { label: 'Cowshed and silos', note: 'Dairy, poultry, orchards and field crops, each run by a team that chose its own head.', at: [-25, 4.6, -18] },
  ],
  modelledOn: 'Generic, after kibbutzim of the coastal plain and the foothills laid out in the 1940s, among them Na’an (founded 1930) and Gezer (founded 1945). A real one is many times larger: the parts are fewer and pushed together.',
  influences: ['kibbutz', 'white-city', 'drip-irrigation'],
  revisions: [
    { year: 1970, note: 'By 1970 there is a factory for drip-irrigation pipe behind the farmyard, and each row of flats has gained a deeper room and a kitchen corner. Kibbutz Hatzerim agreed with the inventor Simcha Blass in 1965 to make drip pipes for sale, and began in 1966; other kibbutzim followed.' },
    { year: 1990, note: 'By 1990 children sleep at home with their parents, a change made one kibbutz at a time and complete by 1997, and the children’s house is a day nursery with a bright play frame. Cars, still owned in common, are parked at the edge of the lawn.' },
    { year: 2010, note: 'By 2010 members have wages and may own their homes. A street of private houses with red roofs has been built on the edge, the dining hall opens only at midday, and solar panels cover the cowshed.' },
  ],
  build(b) {
    founders(b, false);
    const white = b.pick([P.whiteCityPlaster, P.whiteCityCream, tint(P.shikunPlaster, 0.03)]), grass = P.leaf, conc = P.concrete, sheet = P.asbestosSheet, path = tint(P.concrete, 0.03);
    const y70 = b.since(1970), y90 = b.since(1990), y10 = b.since(2010), M = new Mass();

    // ---- lawns and paths, on the axis of the old gate
    for (const s of [-1, 1]) M.floor(s < 0 ? -16.6 : 1.9, s < 0 ? -1.9 : 16.6, -14.6, 17, 0.035, grass);
    M.floor(-1.9, 1.9, -14.6, 2.4, 0.045, path);
    M.floor(-19, 19, 17, 19.4, 0.045, path);
    M.floor(17, 19, -31, 17, 0.045, path);
    M.floor(-19, -17, -14.6, 17, 0.045, path);
    M.floor(-1.9, 1.9, 24.8, 34.4, 0.05, P.wadiGravel);
    M.floor(-41, 41, 29.4, 33.4, 0.04, tint(P.gravel, -0.03));

    // ---- the dining hall, 24 by 14 m, a wide middle raised over the sides
    const zf = -15.8, zb = -29.8, W = 12;
    M.box(-W - 0.4, W + 0.4, 0, 0.35, zb - 0.4, zf + 3.2, conc);
    M.box(-W, W, 0.35, 4.2, zb, zf, white);
    M.box(-W - 0.5, W + 0.5, 4.2, 4.45, zb - 0.5, zf + 2.6, white, { under: true });
    M.box(-W + 1.5, W - 1.5, 4.45, 5.9, zb + 4, zf - 3.6, white);
    M.box(-W + 0.9, W - 0.9, 5.9, 6.12, zb + 3.3, zf - 2.9, white, { under: true });
    M.pane('+z', zf - 3.6, 0, 4.75, 20, 0.85, P.windowDark);
    M.pane('-z', zb + 4, 0, 4.75, 20, 0.85, P.windowDark);
    for (let i = 1; i < 10; i++) { M.pane('+z', zf - 3.6, -10 + i * 2, 4.75, 0.12, 0.85, white, 0.07); M.pane('-z', zb + 4, -10 + i * 2, 4.75, 0.12, 0.85, white, 0.07); }
    // the long window to the lawn, in bays, with the doors at the middle
    for (let i = 0; i < 10; i++) if (i !== 4 && i !== 5) M.pane('+z', zf, -10.35 + i * 2.3, 0.95, 2.05, 2.5, i % 3 === 1 ? P.windowLit : P.windowDark, 0.03);
    M.box(-W + 0.4, -2.4, 3.55, 3.68, zf, zf + 0.5, white, { under: true });
    M.box(2.4, W - 0.4, 3.55, 3.68, zf, zf + 0.5, white, { under: true });
    for (const x of [-1.15, 1.15]) { M.pane('+z', zf, x, 0.35, 2.1, 2.9, P.stockadeTimber, 0.03); M.pane('+z', zf, x, 1.2, 1.5, 1.8, P.windowLit, 0.05); }
    for (let i = 0; i < 6; i++) M.box(-11 + i * 4.4 - 0.12, -11 + i * 4.4 + 0.12, 0.35, 4.2, zf + 2.2, zf + 2.44, white);
    for (const s of [-1, 1] as const) for (const z of [-18.6, -22.8, -27]) M.pane(s > 0 ? '+x' : '-x', s * W, z, 1.3, 2.6, 1.8, P.windowDark);
    // the kitchen at the back
    M.box(-7, 7, 0, 3.4, zb - 4, zb, tint(white, -0.04));
    M.box(-7.3, 7.3, 3.4, 3.6, zb - 4.3, zb, conc);
    for (const x of [-5, -2.4, 2.4, 5]) M.pane('-z', zb - 4, x, 1.4, 1.6, 1.1, P.windowDark);
    M.pane('-z', zb - 4, 0, 0, 1.6, 2.3, P.doorGreenLevant);
    M.box(4.6, 5.5, 3.6, 8, zb - 2.6, zb - 1.7, tint(P.brickRed, 0.04));
    b.collider(24.8, 14.8, { at: [0, 0, (zf + zb) / 2] });
    b.collider(14.6, 4.3, { at: [0, 0, zb - 2] });
    b.light([0, 0, zf + 3.4], 6, 0xffe6b0);

    // ---- on the lawn: ficus trees, a block on a plinth, benches
    for (const [i, [x, z]] of ([[-7.6, 9.8], [7.6, 10.4], [9.8, -8.6], [-5.6, -8.8]] as const).entries()) tree(b, x, z, 6.4 + (i % 2) * 0.8, tint(P.leaf, -0.06), { wide: 1.5, seed: i + 1 });
    M.box(6.2, 8, 0, 0.5, 1.2, 3, conc);
    M.lasting(() => { M.at(7.1, 0.5, 2.1, 0.5, () => { M.box(-0.45, 0.45, 0, 1.9, -0.3, 0.3, tint(P.basaltGalilee, 0.12)); M.box(-0.95, 0.3, 1.9, 2.5, -0.32, 0.32, tint(P.basaltGalilee, 0.15), { under: true }); }); });
    M.loose(() => { for (const z of [-11.6, -5.4, 6.6, 13.4]) for (const s of [-1, 1]) { M.box(s * 2.6 - 0.25, s * 2.6 + 0.25, 0.4, 0.47, z - 0.9, z + 0.9, P.stockadeTimber, { under: true }); M.box(s * 2.6 - 0.18, s * 2.6 + 0.18, 0, 0.4, z - 0.15, z + 0.15, conc); } });

    // ---- the children's house and its yard of scrap, at the front left
    M.floor(-38.6, -19.4, 6.4, 28, 0.035, tint(P.sand, -0.02));
    M.at(-29, 0, 11, 0, () => {
      M.box(-8, 8, 0, 0.3, -3.6, 5.2, conc);
      M.box(-8, 8, 0.3, 3.4, -3.6, 3.4, white);
      M.box(-8.4, 8.4, 3.4, 3.6, -4, 5.4, white, { under: true });
      for (const x of [-7.6, -2.6, 2.6, 7.6]) M.box(x - 0.1, x + 0.1, 0.3, 3.4, 4.9, 5.1, P.shutterBlueLevant);
      for (const x of [-6.2, -3.6, 3.6, 6.2]) M.win('+z', 3.4, x, 0.95, 1.9, 1.5, { frame: P.shutterBlueLevant, bar: true });
      for (const x of [-1, 1]) M.pane('+z', 3.4, x, 0.3, 1.1, 2.2, P.shutterBlueLevant);
      for (const x of [-6, -2, 2, 6]) M.win('-z', -3.6, x, 1.1, 1.8, 1.2, { frame: P.shutterBlueLevant, bar: true });
      for (const s of [-1, 1] as const) M.win(s > 0 ? '+x' : '-x', s * 8, 0, 1.1, 1.8, 1.2, { frame: P.shutterBlueLevant, bar: true });
    });
    b.collider(16, 7, { at: [-29, 0, 10.9] });
    if (!y90) {
      tractor(b, [-34.4, 0.04, 21], 0.7, { color: tint(P.rust, 0.05) });
      M.loose(() => {
        for (const [x, z] of [[-29.6, 19.4], [-28.4, 21.6]] as const) M.at(x, 0.62, z, 0.5, () => M.wheel(0, 0, 0, 0.62, 1.9, tint(conc, -0.04), 10));
        for (const [x, z, c] of [[-24.6, 22.6, P.shutterBlueLevant], [-23.2, 19.4, P.brickRed], [-31.4, 25, P.tinSheet]] as const) M.turn([[0.42, 0], [0.42, 1.1], [0, 1.1]], 9, x, 0.04, z, c);
      });
      for (const x of [-26.8, -22.4]) for (const s of [-1, 1]) M.rod([x, 0, 25.4 + s * 0.9], [x, 2.6, 25.4], 0.09, P.iron);
      M.rod([-26.8, 2.6, 25.4], [-22.4, 2.6, 25.4], 0.09, P.iron);
      for (const x of [-25.6, -23.8]) { for (const e of [-0.25, 0.25]) M.rod([x + e, 2.6, 25.4], [x + e, 0.55, 25.6], 0.03, P.steel); M.box(x - 0.3, x + 0.3, 0.5, 0.56, 25.45, 25.75, P.stockadeTimber, { under: true }); }
    }

    // ---- the flats: three rows of four, a porch to each
    for (const [x, z] of ROWS) M.at(x, 0, z, 0, () => {
      const L = ROW_LEN / 2, u = ROW_LEN / 4, D = 4.4;
      M.box(-L, L, 0, 0.25, -D, 1.8, conc);
      M.box(-L, L, 0.25, 3, -D, 0, white);
      M.box(-L - 0.3, L + 0.3, 3, 3.18, -D - 0.35, 2, tint(conc, 0.05), { under: true });
      for (let i = 0; i <= 4; i++) M.box(-L + i * u - 0.07, -L + i * u + 0.07, 0.25, 3, 0, 1.8, white);
      for (let i = 0; i < 4; i++) {
        const c = -L + (i + 0.5) * u;
        M.pane('+z', 0, c - 1.1, 0.25, 0.9, 2.1, [P.doorGreenLevant, P.shutterBlueLevant][i % 2]);
        M.win('+z', 0, c + 0.7, 1.05, 1.5, 1.2, { frame: P.white, bar: true });
        if (!y70) M.win('-z', -D, c, 1.3, 1.1, 0.9, { frame: P.white });
      }
    });
    for (const [x, z] of ROWS) b.collider(ROW_LEN, y70 ? 6.8 : 4.6, { at: [x, 0, z - (y70 ? 3.3 : 2.2)] });
    M.floor(19, 39, 9.3, 10.6, 0.045, path);
    for (const z of [-2.4, -14]) M.floor(19, 39, z, z + 1.2, 0.045, path);
    for (const [x, z, h] of [[21.4, 11.6, 4.2], [37.6, 11.8, 4.6], [40, -9.6, 4.4]] as const) tree(b, x, z, h, tint(P.leaf, 0.02), { seed: x, wide: 1.2 });
    b.tree(8.4, { at: [22.6, 0, -25], kind: 'pine' });
    b.tree(9.2, { at: [36.4, 0, -26.4], kind: 'pine' });

    // ---- the farmyard, on the left behind: cowshed, silos, tractor shed, hen house
    M.floor(-41, -17, -34, 4.4, 0.03, tint(P.wadiGravel, -0.02));
    M.at(-26, 0, -19, 0, () => {
      const L = 8.4, D = 4.6;
      for (let i = 0; i < 6; i++) for (const s of [-1, 1]) M.box(-L + 0.2 + i * 3.2 - 0.15, -L + 0.2 + i * 3.2 + 0.15, 0, 3, s * D - 0.15, s * D + 0.15, conc);
      M.box(-L, L, 0, 0.9, -D - 0.1, -D + 0.1, P.silicateBrick);
      M.box(-L, L, 0, 0.7, -0.5, 0.5, conc, { top: P.barleyField });
      M.box(L - 0.2, L, 0, 3, -D, D, P.silicateBrick);
      M.roof(-L, L, -D, D, 3, 1.7, sheet, { ov: 0.7, verge: 0.4, wall: P.silicateBrick });
      M.box(-L + 1, L - 1, 4.75, 5.05, -0.5, 0.5, tint(sheet, -0.06));
    });
    b.collider(17, 9.4, { at: [-26, 0, -19] });
    for (const [x, z, r, g] of [[-30, -13.2, 0.3, false], [-26.4, -12.6, 2.6, true], [-22.6, -13, -0.8, false]] as const) ox(M, x, z, r, P.whiteCityPlaster, { patch: 0x35302c, y: 0.04, graze: g });
    M.box(-33.6, -19, 0.75, 0.85, -11.1, -11, P.steel); M.box(-33.6, -19, 1.25, 1.33, -11.1, -11, P.steel);
    for (let i = 0; i < 6; i++) M.box(-33.6 + i * 2.9 - 0.05, -33.6 + i * 2.9 + 0.05, 0, 1.4, -11.15, -10.95, P.steel);
    for (const x of [-37.6, -33.8]) {
      M.turn([[1.75, 0], [1.75, 9], [1.45, 9.9], [0, 10.5]], 14, x + (x < -35 ? 0 : -0.1), 0, -27.4, tint(conc, 0.04));
      for (const y of [2.2, 4.4, 6.6, 8.8]) M.turn([[1.8, 0], [1.8, 0.12]], 14, x + (x < -35 ? 0 : -0.1), y, -27.4, tint(conc, -0.08));
      b.collider(3.4, 3.4, { at: [x, 0, -27.4] });
    }
    M.rod([-35.8, 0, -25.4], [-35.8, 10.6, -26.9], 0.2, P.steel);
    M.at(-24.6, 0, -30.4, 0, () => {
      // the tractor shed, open to the yard
      M.box(-6, 6, 0, 3.4, -2.6, -2.4, P.tinSheet);
      for (const s of [-1, 1]) M.box(s * 6 - 0.1, s * 6 + 0.1, 0, 3.4, -2.6, 2.4, P.tinSheet);
      for (const x of [-2, 2]) M.rod([x, 0, 2.3], [x, 3.7, 2.3], 0.18, P.steel);
      M.lean(-6.3, 6.3, -2.9, 2.8, 3.9, 3.4, tint(P.tinSheet, -0.04));
    });
    b.collider(12, 5, { at: [-24.6, 0, -30.5] });
    tractor(b, [-28.4, 0.04, -29.6], 0, { color: tint(P.brickRed, 0.02) });
    tractor(b, [-18.6, 0.04, -11.6], 2.9, { color: tint(P.doorGreenLevant, 0.02) });
    M.at(-37.4, 0, -13.4, Math.PI / 2, () => {
      // the hen house: a low wall, wire and a light roof
      M.box(-6.4, 6.4, 0, 0.8, -2.2, 2.2, P.silicateBrick);
      M.box(-6.35, 6.35, 0.8, 2, -2.15, 2.15, tint(P.steel, -0.1));
      for (let i = 0; i < 6; i++) for (const s of [-1, 1]) M.box(-6.3 + i * 2.52 - 0.07, -6.3 + i * 2.52 + 0.07, 0.8, 2, s * 2.17 - 0.06, s * 2.17 + 0.06, white);
      M.roof(-6.4, 6.4, -2.2, 2.2, 2, 0.95, sheet, { ov: 0.45 });
    });
    b.collider(4.6, 12.8, { at: [-37.4, 0, -13.4] });

    // ---- the water tower, eucalyptus behind the yard, a field at the front right
    b.waterTower(13.5, tint(conc, 0.05), { at: [-34, 0, -1.4], form: 'legs' });
    b.collider(4, 4, { at: [-34, 0, -1.4] });
    eucalyptus(b, 11, [-40, 0, -32.6]);
    eucalyptus(b, 10, [-15.4, 0, -32.4]);
    if (!y10) {
      M.floor(20, 41, 14.4, 28, 0.03, tint(P.rendzinaSoil, -0.03));
      M.lasting(() => { furrows(M, 20.2, 40.8, 14.6, 27.8, 1.1, 0.4, tint(P.leaf, -0.02), 'x', 0.04); });
    }
    lorry(M, -9.6, 31.3, Math.PI / 2, 0x55655a, 'none');
    lampPost(b, M, -4.4, 18.2, 5, 6);
    lampPost(b, M, 19.6, 11.6, 5, 6);
    lampPost(b, M, -20.4, -9.6, 5, 6);
    M.put(b);

    // ================================================================ later years
    const R = new Mass();
    if (y70) {
      // the factory shed for drip pipe, a saw-tooth roof, coils of black pipe outside
      for (let i = 0; i < 4; i++) {
        const z1 = 3.8 - i * 3, x0 = -31, x1 = -20;
        R.box(x0, x1, 0, 3.6, z1 - 3, z1, P.silicateBrick);
        R.pane('-z', z1 - 3, (x0 + x1) / 2, 3.65, x1 - x0 - 0.4, 1.2, P.windowDark);
        R.lean(x0 - 0.1, x1 + 0.1, z1 - 3, z1, 3.6, 4.95, sheet);
        for (const x of [x0, x1]) { R.tri([x, 3.6, z1], [x, 3.6, z1 - 3], [x, 4.95, z1 - 3], P.silicateBrick); R.pane(x === x0 ? '-x' : '+x', x, z1 - 1.5, 1.7, 1.7, 1, P.windowDark); }
      }
      R.pane('+x', -20, 2.3, 0, 2.4, 2.8, P.shutterBlueLevant, 0.05);
      R.loose(() => { for (const [x, z, n] of [[-18.6, -4, 3], [-18.6, -6, 2]] as const) for (let i = 0; i < n; i++) R.turn([[0.62, 0], [0.62, 0.32], [0.3, 0.32], [0.3, 0]], 10, x, 0.04 + i * 0.34, z, 0x26262a); });
      b.collider(11, 12, { at: [-25.5, 0, -2.2] });
      // a deeper room behind each flat, with a water heater on the roof
      for (const [x, z] of ROWS) R.at(x, 0, z - 4.4, 0, () => {
        const L = ROW_LEN / 2, u = ROW_LEN / 4;
        R.box(-L, L, 0, 3, -2.2, 0, tint(white, -0.03));
        R.box(-L - 0.2, L + 0.2, 3, 3.18, -2.5, 0, tint(conc, 0.05), { under: true });
        for (let i = 0; i < 4; i++) {
          const c = -L + (i + 0.5) * u;
          R.win('-z', -2.2, c - 0.7, 1.05, 1.4, 1.2, { frame: P.white, bar: true });
          R.pane('-z', -2.2, c + 1, 0, 0.9, 2.1, P.stockadeTimber);
          R.face([[c - 0.9, 3.25, 1], [c + 0.3, 3.25, 1], [c + 0.3, 4, 0.1], [c - 0.9, 4, 0.1]], P.solarGlass);
          R.at(c - 0.3, 4.2, -0.15, 0, () => R.wheel(0, 0, 0, 0.27, 1.4, P.white, 8));
        }
      });
    }
    if (y90) {
      // a play frame in place of the scrap, and the shared cars
      const px = -28, pz = 22;
      for (const x of [-1, 1]) for (const z of [-1, 1]) R.box(px + x - 0.08, px + x + 0.08, 0, 3, pz + z - 0.08, pz + z + 0.08, P.shutterBlueLevant);
      R.box(px - 1.1, px + 1.1, 1.35, 1.45, pz - 1.1, pz + 1.1, P.frescoOchre, { under: true });
      R.roof(px - 1.1, px + 1.1, pz - 1.1, pz + 1.1, 3, 0.8, P.brickRed, { ov: 0.2, wall: P.brickRed });
      R.face([[px + 1.1, 1.45, pz + 0.35], [px + 1.1, 1.45, pz - 0.35], [px + 3.9, 0.2, pz - 0.35], [px + 3.9, 0.2, pz + 0.35]], P.frescoOchre);
      R.face([[px + 1.1, 1.4, pz - 0.35], [px + 1.1, 1.4, pz + 0.35], [px + 3.9, 0.15, pz + 0.35], [px + 3.9, 0.15, pz - 0.35]], P.frescoOchre);
      R.floor(6, 18.6, 20, 25.4, 0.05, tint(P.gravel, -0.06));
      for (const [i, c] of [P.whiteCityPlaster, 0x7f97ab, 0xb9b4a8].entries()) { car(b, y10 ? 'modern' : 'sixties', c, [8 + i * 3.6, 0.05, 22.6], 0); b.collider(1.9, 4.3, { at: [8 + i * 3.6, 0, 22.6] }); }
    }
    if (y10) {
      // private houses with red roofs along a new street, a car port to each
      R.floor(19.6, 41, 25.6, 29.4, 0.045, tint(P.gravel, -0.08));
      for (const [i, x] of [24.4, 35.6].entries()) R.at(x, 0, 19, 0, () => {
        const c = i ? P.whiteCityCream : P.stoneCladding;
        R.box(-3.9, 3.9, 0, 5.7, -3.4, 3.4, c);
        R.roof(-3.9, 3.9, -3.4, 3.4, 5.7, 1.9, P.marseillesTile, { ov: 0.5, hip: 3.2 });
        R.box(-3.9, 0.4, 2.75, 2.95, 3.4, 5.4, P.whiteCityPlaster, { under: true });
        for (const u of [-3.7, 0.2]) R.box(u - 0.12, u + 0.12, 0, 2.75, 5.1, 5.34, P.whiteCityPlaster);
        R.pane('+z', 3.4, -2.4, 0, 1.1, 2.2, P.stockadeTimber);
        R.win('+z', 3.4, 1.8, 0.9, 2, 1.4, { frame: P.white, bar: true });
        for (const u of [-2, 1.8]) R.win('+z', 3.4, u, 3.7, 1.4, 1.2, { frame: P.white, bar: true });
        for (const u of [-2, 2]) for (const y of [0.9, 3.7]) R.win('-z', -3.4, u, y, 1.6, 1.3, { frame: P.white, bar: true });
        for (const s of [-1, 1] as const) R.win(s > 0 ? '+x' : '-x', s * 3.9, 0, 3.7, 1.3, 1.2, { frame: P.white });
        R.face([[1, 6.35, 3.1], [2.6, 6.35, 3.1], [2.6, 7.1, 1.75], [1, 7.1, 1.75]], P.solarGlass);
        R.floor(-5.2, 5.4, 5.6, 6.6, 0.05, path);
      });
      for (const x of [24.4, 35.6]) b.collider(7.8, 6.8, { at: [x, 0, 19] });
      for (const x of [30, 40.4]) tree(b, x, 23.4, 2.9, tint(P.leaf, 0.03), { seed: x });
      car(b, 'modern', P.steel, [30, 0.05, 27.4], Math.PI / 2);
      // panels over the cowshed roof, facing the sun
      const slope = (z: number) => 4.98 - ((z + 19) * 1.7) / 4.6;
      for (let i = 0; i < 5; i++) { const x = -33.6 + i * 3.1; R.face([[x, slope(-14.6), -14.6], [x + 2.8, slope(-14.6), -14.6], [x + 2.8, slope(-18.2), -18.2], [x, slope(-18.2), -18.2]], P.solarGlass); }
    }
    R.put(b);
  },
};
