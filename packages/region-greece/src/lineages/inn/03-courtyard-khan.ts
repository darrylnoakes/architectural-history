import { P, cisternHead, donkey, goat, tint, type BuildingDef } from '@ah/kit';
import { Bag, Q, SHADE, blocks, oilLamp, people, ringRoof, row, type Gap } from './shared';

/*
 * 30 x 26 m. Wings of two floors on the front and both flanks, 4.8 m deep with a gallery of 1.6 m on the
 * court; across the back a stable of one floor. The front wing is cut at x = 2.3 when the building opens:
 * left of it the upper rooms stand without their roof, right of it and down the right flank only the
 * ground floor is left.
 */
const X = 15, Z = 13, D = 4.8, G = 1.6, UP = 3.6, TOP = 6.1, RIDGE = 7.75, BACK = -7, C = 2.3;

export const courtyardKhan: BuildingDef = {
  id: 'courtyard-khan',
  name: 'Courtyard khan',
  style: 'Ottoman',
  date: 'about 1600',
  summary:
    'Under the Ottomans travellers slept in a khan: a square of plain rooms round a court, with one gate that was shut at night. Goods and animals stayed below, people above. The keeper rented a bare room and sold food, and guests brought their own bedding. ' +
    'Edward Dodwell, who lodged at the khan of Corinth in the winter of 1805 to 1806, found it “full of rats and mice, and all kind of filth”. ' +
    'No plan of that building is known, so the model follows a written description of another.',
  materials: ['rubble stone and lime', 'timber galleries', 'mud and lime plaster', 'curved tiles'],
  modelledOn:
    'The khan at Livadia in Boeotia, where William Mure stayed in 1838. His book of 1842 calls it probably a very tolerable specimen of the better class of old Turkish khans. From him come the well in the court, the double stair by the gate, the galleries on three sides, the small square rooms with hearths and unglazed windows, and the stable of one floor across the back. The size, the date and the projecting coffee room are assumed.',
  influences: ['ottoman-house'],
  lookFor: [
    { label: 'One gate', note: 'Arched, and tall enough for a loaded mule. With it shut, the whole building was locked.', at: [0, 2.2, Z + 0.3] },
    { label: 'Rooms with hearths', note: 'Mure called them wooden boxes: a door on the gallery, a hearth and a small window with a shutter but no glass.', at: [-6.6, 4.6, 11.5] },
    { label: 'Gallery', note: 'An open wooden walk is the only way to the rooms. Two flights climb to it, one on each side of the gate.', at: [-9, 4.3, 7] },
    { label: 'Stable', note: 'One low building across the back, away from the road. At Livadia it served mules and cattle alike.', at: [0, 2.2, BACK + 0.2] },
    { label: 'Coffee room', note: 'A bay on struts, a sachnisi, looks both ways along the road. It is typical of the time but assumed here.', at: [0, 5, Z + 1] },
  ],
  build(b) {
    const cut = b.cutaway, B = new Bag(b), stone = P.rubble, wall = tint(P.rubble, 0.07), wood = P.oak, dark = P.oakDark, pl = P.mudPlaster;
    B.box(-X - 0.1, X + 0.1, 0, 0.1, -Z - 0.1, Z + 0.1, P.cobble);
    B.floor(-X + D, X - D, BACK, Z - D, 0.15, tint(P.rendzinaSoil, -0.02));
    const rows = (y0: number, y1: number, h = 0.42) => { const o: [number, number, number][] = []; for (let y = y0, i = 0; y + h <= y1; y += h * (i++ % 3 === 1 ? 2.1 : 1.3)) o.push([y, y + h, 0.95 + (i % 3) * 0.2]); return o; };
    const LOW = 2.3, SILL = UP + 1.05;
    // ---- front wing
    b.archWall(4.4, UP - 0.1, 0.65, wall, { openings: 1, openW: 2.7, openH: 3.05, shape: 'round', sill: 0, at: [0, 0.1, Z - 0.325], ...Q });
    const slit = (l: number[]): Gap[] => l.map((p) => [p, 0.5, 1.9, 0.6]);
    B.wall(-X, -2.2, Z - 0.65, Z, 0.1, UP - 0.1, wall, slit([-12.5, -8.5, -5]));
    B.wall(2.2, X, Z - 0.65, Z, 0.1, cut ? LOW : UP - 0.1, wall, cut ? [] : slit([5, 8.5, 12.5]));
    blocks(B, '+z', Z, -X, -2.2, rows(0.15, 3.4), stone, 5, slit([-12.5, -8.5, -5])); blocks(B, '+z', Z, 2.2, X, rows(0.15, cut ? 2.2 : 3.4), stone, 6, slit([5, 8.5, 12.5]));
    blocks(B, '-x', X, -Z, Z, rows(0.15, 2.9), stone, 7); blocks(B, '+x', X, -Z, Z, rows(0.15, cut ? 2.2 : 2.9), stone, 8); blocks(B, '-z', Z, -X, X, rows(0.15, 2.6), stone, 9);
    const inz = Z - D; // the wall between rooms and gallery
    B.wall(-X + 0.6, -2.0, inz, inz + 0.4, 0.1, UP - 0.1, wall, [[-7, 1.3, 0, 2.3], [-3.6, 1.1, 0.9, 1.3]]);
    B.wall(2.0, X - 0.6, inz, inz + 0.4, 0.1, cut ? LOW : UP - 0.1, wall, [[7, 1.3, 0, 2.3]]);
    for (const x of [-2.2, 2.2]) B.box(x - 0.2, x + 0.2, 0.1, cut && x > 0 ? LOW : UP - 0.1, inz + 0.4, Z - 0.65, wall);
    // gate leaves, folded back
    for (const k of [-1, 1]) B.box(k * 1.42 - 0.05, k * 1.42 + 0.05, 0.15, 2.7, Z - 2.0, Z - 0.66, dark);
    // keeper's shop on the left, the muleteers' room on the right
    B.box(-6.2, -2.7, 0.1, 1.0, 9.4, 9.9, wood); B.loose(() => { for (const x of [-9.5, -11]) B.box(x - 0.5, x + 0.5, 0.1, 0.8, 10.8, 11.9, P.linenSail); });
    B.loose(() => { B.box(3, 9.6, 0.1, 0.5, 10.9, 12.3, wood); B.box(3.2, 9.4, 0.5, 0.56, 11.0, 12.2, P.reliefRed); B.box(11.6, 13.8, 0.1, 0.45, 8.8, 9.5, P.linenSail); });
    // ---- flanks, ground floor: stores
    for (const s of [-1, 1]) {
      const open = cut && s > 0, y = open ? LOW : UP - 0.1, x0 = Math.min(s * X, s * (X - 0.6)), x1 = Math.max(s * X, s * (X - 0.6)), i0 = Math.min(s * (X - D), s * (X - D + 0.4)), i1 = Math.max(s * (X - D), s * (X - D + 0.4));
      B.wall(-Z, BACK, x0, x1, 0.1, open ? LOW : 3.0, wall, [], true); B.wall(BACK, Z - 0.65, x0, x1, 0.1, y, wall, [], true);
      B.wall(BACK, inz, i0, i1, 0.1, y, wall, [[-4.4, 1.2, 0, 2.1], [0.6, 1.2, 0, 2.1], [5.6, 1.2, 0, 2.1]], true);
      for (const z of [-1.9, 3.1]) B.box(Math.min(s * (X - 0.6), s * (X - D + 0.4)), Math.max(s * (X - 0.6), s * (X - D + 0.4)), 0.1, y, z - 0.2, z + 0.2, wall);
      if (!open) for (const z of [-4.4, 0.6, 5.6]) B.box(i0 + 0.15, i0 + 0.22, 0.1, 2.2, z - 0.6, z + 0.6, dark);
    }
    for (const s of [-1, 1]) B.wall(Math.min(s * (X - 0.6), s * (X - D)), Math.max(s * (X - 0.6), s * (X - D)), BACK, BACK + 0.25, 0.1, cut && s > 0 ? LOW : UP - 0.1, wall);
    if (cut) { // what lay in the stores: currants and oil, grain, hides
      B.loose(() => { b.loose(() => {
        for (const [x, z] of [[13.6, -5.8], [12.6, -5.8], [13.6, -4.6], [13.6, -3.4]]) b.cyl(0.42, 1.0, wood, { at: [x, 0.1, z], segs: 8, ...Q });
        for (const [x, z, h] of [[13.5, -0.8, 1.0], [13.5, 0.5, 0.7], [12.4, -0.9, 0.6], [13.5, 1.8, 0.7]]) B.box(x - 0.5, x + 0.5, 0.1, h, z - 0.5, z + 0.5, P.linenSail);
        for (const z of [4.6, 5.7, 6.8]) b.lathe([[0.2, 0], [0.45, 0.5], [0.42, 0.9], [0.2, 1.15], [0.26, 1.25]], P.terracotta, { at: [13.6, 0.1, z], segs: 8, ...Q });
      }); });
    }
    // ---- upper floor
    const deck = (x0: number, x1: number, z0: number, z1: number) => B.box(x0, x1, UP - 0.18, UP, z0, z1, wood, { under: true });
    const right = cut ? C : X - 0.3, g = inz - G, gx = X - D - G;
    deck(-X + 0.5, right, inz, Z - 0.5); deck(-X + D, cut ? C : X - D, g, inz); deck(-X + 0.5, -gx, BACK, inz); if (!cut) deck(gx, X - 0.5, BACK, inz);
    const yF = cut ? SILL : TOP, cross = [-12, -8.7, -5.4, -C, C, 5.4, 8.7, 12].filter((x) => !cut || x <= C);
    const win: Gap[] = [-13.4, -10.35, -7.05, -3.85, 3.85, 7.05, 10.35, 13.4].map((p) => [p, 0.6, 1.1, 0.75]);
    const coffee: Gap = [0, 3.0, 0, 9];
    B.wall(-X, cut ? C : X, Z - 0.45, Z, UP - 0.1, yF, pl, cut ? [coffee] : [...win, coffee]);
    if (!cut) { B.box(-1.5, 1.5, UP + 2.15, TOP, Z - 0.45, Z, pl, { under: true }); for (const [p] of win) { B.box(p - 0.3, p + 0.3, UP + 1, UP + 1.75, Z - 0.3, Z - 0.24, SHADE); B.box(p - 0.95, p - 0.34, UP + 0.98, UP + 1.8, Z, Z + 0.05, wood); } }
    const dF: Gap[] = [-10.35, -7.05, -3.85, 0, 3.85, 7.05, 10.35].map((p) => [p, 0.9, 0, 1.9]);
    B.wall(-X + D - 0.25, cut ? C : X - D + 0.25, inz, inz + 0.15, UP, cut ? UP + 1.9 : TOP + 0.5, wood, cut ? dF.map(([p, w]) => [p, w, 0, 9] as Gap) : dF);
    if (!cut) for (const [p] of dF) B.box(p - 0.45, p + 0.45, UP, UP + 1.9, inz + 0.05, inz + 0.09, dark);
    for (const x of cross) {
      B.box(x - 0.08, x + 0.08, UP, cut ? UP + 1.5 : TOP, inz + 0.15, Z - 0.45, pl);
      // a hearth in an alcove of the partition, its flue through the roof
      if (Math.abs(x) > 3) { const s = Math.sign(x); B.box(x - s * 0.5 - 0.42, x - s * 0.5 + 0.42, UP, UP + 0.12, 10.1, 11.3, stone); for (const z of [10.1, 11.18]) B.box(x - s * 0.3 - 0.22, x - s * 0.3 + 0.22, UP, UP + 1.2, z, z + 0.12, pl); B.box(x - s * 0.12 - 0.03, x - s * 0.12 + 0.03, UP + 0.12, UP + 1.0, 10.22, 11.18, SHADE); B.box(x - s * 0.3 - 0.24, x - s * 0.3 + 0.24, UP + 1.2, cut ? UP + 1.5 : RIDGE + 0.55, 10.25, 11.05, pl); if (!cut) B.box(x - s * 0.3 - 0.32, x - s * 0.3 + 0.32, RIDGE + 0.55, RIDGE + 0.65, 10.15, 11.15, stone, { under: true }); }
    }
    if (cut) for (const [x, c] of [[-10.4, P.reliefRed], [-7.1, P.egyptianBlue], [-3.9, P.frescoOchre]] as const) { B.loose(() => { B.box(x - 0.9, x + 1.0, UP, UP + 0.1, 11.5, 12.4, c); B.box(x - 0.85, x - 0.4, UP + 0.1, UP + 0.22, 11.6, 12.3, P.linenSail); B.box(x + 0.4, x + 0.9, UP, UP + 0.4, 8.9, 9.4, dark); }); }
    // coffee room: benches round three sides, a brazier
    B.box(-2.1, -1.5, UP, UP + 0.4, 9.2, 12.5, wood); B.box(1.5, 2.1, UP, UP + 0.4, 9.2, 12.5, wood); B.loose(() => { B.box(-2.1, -1.5, UP + 0.4, UP + 0.5, 9.2, 12.5, P.reliefRed); B.box(1.5, 2.1, UP + 0.4, UP + 0.5, 9.2, 12.5, P.reliefRed); });
    b.loose(() => { b.cyl(0.35, 0.3, P.bronze, { at: [0, UP, 11], segs: 8, rTop: 0.42, ...Q }); });
    b.sachnisi(3.4, 1.8, 0.95, pl, { at: [0, UP, Z], facing: '+z', support: 'curved', kind: 'shutters', windows: 3, roof: P.coppi, eave: 0.35, shutter: wood, timber: dark, drop: 0.85, ...Q });
    // flanks above: granaries, closed walls with small vents
    for (const s of cut ? [-1] : [-1, 1]) {
      const x0 = Math.min(s * X, s * (X - 0.45)), x1 = Math.max(s * X, s * (X - 0.45)), i0 = Math.min(s * (X - D), s * (X - D + 0.15)), i1 = Math.max(s * (X - D), s * (X - D + 0.15));
      const v: Gap[] = [-4.4, -0.6, 3.2, 7].map((p) => [p, 0.5, 1.3, 0.45]);
      B.wall(BACK, cut ? inz : Z - 0.45, x0, x1, UP - 0.1, TOP, pl, v, true); if (cut) B.wall(inz, Z - 0.45, x0, x1, UP - 0.1, SILL, pl, [], true);
      for (const [p] of v) B.box(s * (X - 0.25) - 0.03, s * (X - 0.25) + 0.03, UP + 1.2, UP + 1.65, p - 0.25, p + 0.25, SHADE);
      const d: Gap[] = [[-4.4, 1, 0, 1.9], [0.6, 1, 0, 1.9], [5.6, 1, 0, 1.9]];
      B.wall(BACK, inz, i0, i1, UP, TOP + 0.5, wood, d, true);
      for (const [p] of d) B.box(s * (X - D + 0.07) - 0.02, s * (X - D + 0.07) + 0.02, UP, UP + 1.9, p - 0.5, p + 0.5, dark);
      B.wall(Math.min(s * X, s * (X - D)), Math.max(s * X, s * (X - D)), BACK, BACK + 0.25, UP - 0.1, TOP - 0.02, pl);
    }
    // gallery posts and rails
    const post = (x: number, z: number, up: boolean) => { B.box(x - 0.1, x + 0.1, 0.1, UP - 0.18, z - 0.1, z + 0.1, wood); if (up) B.box(x - 0.08, x + 0.08, UP, 5.95, z - 0.08, z + 0.08, wood); };
    for (const x of row(8, -gx, gx)) if (!cut || x < C) post(x, g, !cut || x < -C);
    for (const z of row(5, BACK + 0.15, g).slice(0, 4)) { post(-gx, z, true); if (!cut) post(gx, z, true); }
    const rail = (x0: number, x1: number, z0: number, z1: number) => { for (const y of [0.4, 0.85]) B.box(x0 - 0.04, x1 + 0.04, UP + y, UP + y + 0.08, z0 - 0.04, z1 + 0.04, wood, { under: true }); };
    rail(-gx, -6.9, g, g); rail(-5.9, cut ? C : 5.9, g, g); if (!cut) rail(6.9, gx, g, g); rail(-gx, -gx, BACK, g); if (!cut) rail(gx, gx, BACK, g);
    const plate = (x0: number, x1: number, z0: number, z1: number) => B.box(x0 - 0.1, x1 + 0.1, 5.88, 6.04, z0 - 0.1, z1 + 0.1, wood, { under: true });
    plate(-gx, cut ? -C - 0.2 : gx, g, g); plate(-gx, -gx, BACK, g); if (!cut) plate(gx, gx, BACK, g);
    // the double stair
    for (const s of cut ? [-1] : [-1, 1]) for (let k = 0; k < 13; k++) { const x = s * (1.9 + k * 0.4); B.box(Math.min(x, x + s * 0.44), Math.max(x, x + s * 0.44), k * 0.27 + 0.1, 0.37 + k * 0.27, g - 1.1, g - 0.12, wood, { under: true }); }
    if (cut) for (let k = 0; k < 6; k++) B.box(1.9 + k * 0.4, 2.34 + k * 0.4, k * 0.27 + 0.1, 0.37 + k * 0.27, g - 1.1, g - 0.12, wood, { under: true });
    for (const s of cut ? [-1] : [-1, 1]) B.box(s * 6.9 - 0.45, s * 6.9 + 0.45, UP - 0.16, UP, g - 1.1, g, wood, { under: true });
    // ---- stable across the back
    const bays: Gap[] = [-7.2, -2.4, 2.4, 7.2].map((p) => [p, 2.6, 0, 2.3]);
    B.wall(-X + 0.6, X - 0.6, -Z, -Z + 0.6, 0.1, 3.0, wall); B.wall(-X + D, X - D, BACK - 0.5, BACK, 0.1, 3.0, wall, bays);
    B.floor(-X + 0.6, X - 0.6, -Z + 0.6, BACK - 0.5, 0.13, tint(P.reed, -0.1));
    B.box(-12, 12, 0.13, 0.85, -Z + 0.6, -Z + 1.15, wood); B.loose(() => { B.floor(-11.9, 11.9, -Z + 0.7, -Z + 1.1, 0.87, P.reed); });
    const roof = (x0: number, x1: number, over: number) => b.tileRoof(x1 - x0, 6, 1.35, P.coppi, { at: [(x0 + x1) / 2, 3.0, -10], system: 'laconian', detail: 'low', overhang: over, wall: wall, ...Q });
    if (cut) { roof(-X, -0.6, 0.12); for (const x of [2.4, 5.6, 8.8, 12]) { B.rod([x, 3.05, -Z + 0.3], [x, 4.25, -10], 0.16, wood); B.rod([x, 4.25, -10], [x, 3.05, BACK - 0.25], 0.16, wood); } B.box(-0.6, X - 0.3, 4.15, 4.3, -10.08, -9.92, wood, { under: true }); } else roof(-X, X, 0.3);
    donkey(b, [3.2, 0.13, -11], Math.PI); donkey(b, [5.0, 0.13, -11], Math.PI + 0.1); donkey(b, [7.0, 0.13, -11], Math.PI, { panniers: true });
    donkey(b, [-4.4, 0.12, 1.6], 0.9, { panniers: true }); goat(b, [9, 0.13, -9.2], 1.2); cisternHead(b, [0, 0.12, -0.8], 0, { r: 0.7, trough: true });
    // ---- the tiled roof of the three wings
    ringRoof(B, { X, Z: 2 * Z, cz: -Z, ridge: (D + G) / 2, inner: D + G, y: TOP, yIn: 6.04, top: RIDGE, color: P.coppi, rows: 0.85, wall: pl, over: 0.45,
      sides: cut ? { '-x': [5.85, inz + Z] } : { '+z': true, '-x': [5.85, Infinity], '+x': [-Infinity, -5.85] } });
    B.flush();
    oilLamp(b, 0, 2.6, 9.6, 3.42, 0.14, 2.8); oilLamp(b, -7.6, 2.5, 7.6, 3.42, 0.15, 2.4); oilLamp(b, -8, 2.5, -4.4, 3.42, 0.15, 2.4);
    people(b, [[-2.8, 0.12, 3.6, P.reliefRed, P.white], [-5, UP, 7.5, P.egyptianBlue, P.reliefRed], [1.2, 0.12, 0.6, P.frescoOchre, P.white], [0.9, UP, 9.6, P.shutterGreen, P.white], [0.6, 0.1, Z - 1, P.linenSail, P.reliefRed]]);
    for (const [x, z, w, d] of [[-8.6, 10.6, 12.8, 4.8], [8.6, 10.6, 12.8, 4.8], [-12.6, 0, 4.8, 26], [12.6, 0, 4.8, 26], [0, -10, 30, 6]] as const) b.collider(w, d, { at: [x, 0, z] });
  },
};
