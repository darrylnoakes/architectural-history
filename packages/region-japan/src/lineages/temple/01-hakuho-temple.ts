import { P, bays, bracketBandHeight, curvedRoofHeight, mix, stoneLantern, tint, type BuildingDef, type Vec3 } from '@ah/kit';
import { CL_X, EARLY, HAKUHO_PAGODA, HAKUHO_PAGODA_AT, SIDES, barWindow, cloisterFront, onSide, pagoda, pagodaTop, pagodaLevels, plankDoors, posts, ringPts, walk } from './shared';

const KX = 9.9, KZ = 8.5; // the golden hall stands east of the pagoda
const PLAT = 1.25;
const [PX, , PZ] = HAKUHO_PAGODA_AT;
const LV = pagodaLevels(HAKUHO_PAGODA);

export const hakuhoTemple: BuildingDef = {
  id: 'hakuho-temple',
  name: 'Clan temple with a pagoda',
  style: 'Asuka and Hakuho',
  date: 'c. 675',
  summary:
    'The first tiled buildings anyone here had seen, put up by a leading local family in the years when the court had just moved away from Otsu. ' +
    'A pagoda over buried relics and a golden hall (kondo) for the images stand side by side in a roofed cloister, on stone platforms, with red columns, white plaster and green window bars: the whole kit of a continental temple, brought by carpenters, tilers and painters from Paekche in Korea a few generations before. ' +
    'A building with a raised stone floor and a roof weighing many tonnes needed footing stones under every column, where houses and stores still stood on posts set in the earth. ' +
    'Many such temple sites are known in Omi from their footings and tiles, but no building.',
  materials: ['timber, painted red', 'white plaster', 'grey clay tiles', 'granite platforms and footing stones', 'bronze finial'],
  modelledOn:
    'The standing look follows Horyu-ji, Nara, rebuilt after a fire recorded in 670, where a pagoda and a two-roofed golden hall stand side by side in a cloister. The setting is that of the Minami-Shiga temple site in Otsu, excavated from the 1920s on, which had a different plan and lotus-patterned tiles of its own.',
  lookFor: [
    { label: 'Pagoda (to)', note: 'Three square storeys, much narrower towards the top, on one central post; nobody climbs it, since it is a marker over relics of the Buddha.', at: [PX, LV[1].y0 + 0.9, PZ + 2.6] },
    { label: 'Finial (sorin)', note: 'A bronze mast with nine rings and a flame, about a third of the whole height: all that is left of the Indian stupa’s row of parasols.', at: [PX + 0.6, pagodaTop(HAKUHO_PAGODA) - 4, PZ] },
    { label: 'Golden hall (kondo)', note: 'The house of the images, with two roofs but only one storey inside; worshippers stayed out in the court.', at: [KX, 8.0, KZ + 3.4] },
    { label: 'Green window bars (renjimado)', note: 'Upright timber bars painted green in a red frame, set in white plaster: no paper and no glass.', at: [CL_X + 1.45, 1.7, 9] },
    { label: 'Cloister (kairo)', note: 'A roofed walk, walled on the outside and open within, that closes off the sacred court; the way in is the middle gate.', at: [12, 3.6, 26.3] },
  ],
  influences: ['paekche-temple'],
  build(b) {
    const red = EARLY.red, tile = EARLY.tile, white = EARLY.plaster;
    b.box(CL_X * 2 - 3, 0.05, 32, EARLY.court, { at: [0, 0, 9] });

    pagoda(b, HAKUHO_PAGODA_AT, HAKUHO_PAGODA);
    b.collider(9.6, 9.6, { at: HAKUHO_PAGODA_AT });

    // ---- the golden hall: five bays by four, a lower roof all round, a small blind storey, a hip-and-gable roof
    b.group({ at: [KX, 0, KZ] }, () => {
      const xs = bays([1.9, 2.3, 2.5, 2.3, 1.9]), zs = bays([1.9, 2.3, 2.3, 1.9]);
      const W = 10.9, D = 8.4, H = 3.6;
      b.terrace(W + 3, D + 3, PLAT, EARLY.stone, { stairs: ['+z', '-z', '+x', '-x'], stairW: 2.3, top: tint(EARLY.stone, 0.03) });
      b.box(W, H, D, white, { at: [0, PLAT, 0] });
      posts(b, ringPts(xs, zs), 0.22, PLAT, H, red, 7, 0.05);
      b.box(W + 0.3, 0.28, D + 0.3, red, { at: [0, PLAT + H - 0.28, 0] });
      b.box(W + 0.24, 0.16, D + 0.24, red, { at: [0, PLAT, 0] });
      for (const s of SIDES) {
        onSide(b, s, W, D, () => {
          if (s === '+z' || s === '-z') {
            plankDoors(b, 0, PLAT + 0.1, 2.0, 2.6, tint(red, 0.03), tint(red, -0.05));
            for (const x of [-2.4, 2.4]) if (s === '+z') plankDoors(b, x, PLAT + 0.1, 1.8, 2.6, tint(red, 0.03), tint(red, -0.05));
            for (const x of s === '+z' ? [-4.5, 4.5] : [-4.5, -2.4, 2.4, 4.5]) barWindow(b, x, PLAT + 1.15, 1.1, 1.2, red);
          } else {
            for (const x of [-1.15, 1.15]) barWindow(b, x, PLAT + 1.15, 1.35, 1.2, red);
          }
        });
      }
      // broad arms on the columns only: the early sets were few and big
      const br = { size: 0.42, tiers: 2 as const, xs, zs, perBay: 0 };
      const y1 = PLAT + H;
      const y1b = y1 + bracketBandHeight(br);
      b.bracketBand(W, D, red, { at: [0, y1, 0], ...br });
      const W2 = 8.0, D2 = 5.5, over = 2.4;
      const roof = { sag: 0.16, upturn: 0.24, sweep: 1, reach: 0.35, segs: 3, soffit: red, ridgeColor: EARLY.tileRidge, horn: 0, ribs: 0.75, ribColor: tint(tile, 0.05) };
      const yE = y1b - 0.62;
      b.eaveSkirt(W2, D2, (W - W2) / 2 + over, 1.85, tile, { at: [0, yE, 0], ...roof });
      const y2 = yE + 1.72, h2 = 1.5;
      b.box(W2, h2, D2, white, { at: [0, y2, 0] });
      const x2 = bays([2, 2, 2, 2]), z2 = bays([1.83, 1.84, 1.83]);
      posts(b, ringPts(x2, z2), 0.15, y2, h2, red);
      b.box(W2 + 0.24, 0.22, D2 + 0.24, red, { at: [0, y2 + h2 - 0.22, 0] });
      // the railing of the upper storey, an ornament: there is no floor behind it
      for (const [dy, t] of [[0.1, 0.1], [0.62, 0.1]]) {
        for (const s of [-1, 1]) {
          b.box(W2 + 1.2, t, 0.09, red, { at: [0, y2 + dy, s * (D2 / 2 + 0.5)] });
          b.box(0.09, t, D2 + 1.2, red, { at: [s * (W2 / 2 + 0.5), y2 + dy, 0] });
        }
      }
      const br2 = { size: 0.36, tiers: 2 as const, xs: x2, zs: z2, perBay: 0 };
      b.bracketBand(W2, D2, red, { at: [0, y2 + h2, 0], ...br2 });
      b.curvedRoof(W2, D2, 2.7, tile, {
        at: [0, y2 + h2 + bracketBandHeight(br2), 0], ...roof, overhang: 2.2, drop: 0.55, gableAt: 0.34, verge: 0.7,
        ridgeEnds: 'owl', ridgeH: 0.4, barge: red, gegyo: false, wall: white, ribs: undefined,
      });
    });
    b.collider(13.9, 11.4, { at: [KX, 0, KZ] });

    // ---- the cloister, closed across the back; behind it the lecture hall
    cloisterFront(b, -9);
    walk(b, -CL_X - 1.2, -9, CL_X + 1.2, -9, '-z');
    b.group({ at: [0, 0, -21] }, () => {
      const W = 19, D = 8, H = 3.5, base = 0.7;
      const xs = bays([2.6, 2.7, 2.7, 3, 2.7, 2.7, 2.6]), zs = bays([2.6, 2.8, 2.6]);
      b.terrace(W + 2.6, D + 2.4, base, EARLY.stone, { stairs: ['+z'], stairW: 3 });
      b.box(W, H, D, white, { at: [0, base, 0] });
      posts(b, ringPts(xs, zs), 0.19, base, H, red);
      b.box(W + 0.24, 0.26, D + 0.24, red, { at: [0, base + H - 0.26, 0] });
      for (const s of ['+z', '-z'] as const) {
        onSide(b, s, W, D, () => {
          for (const x of [-5.6, 0, 5.6]) plankDoors(b, x, base, 2.1, 2.5, tint(red, 0.03), tint(red, -0.05));
          for (const x of [-8.2, -2.85, 2.85, 8.2]) barWindow(b, x, base + 1.1, 1.5, 1.1, red, P.glazeGreen, 5);
        });
      }
      const roof = { form: 'xuanshan' as const, ridge: 'x' as const, overhang: 1.9, drop: 0.55, verge: 1.2, sag: 0.16, upturn: 0.12, sweep: 1 };
      b.curvedRoof(W, D, 2.7, tile, { at: [0, base + H + 0.1, 0], ...roof, segs: 3, ridgeEnds: 'oni', ridgeH: 0.42, ridgeColor: EARLY.tileRidge, soffit: red, barge: red, wall: white });
      void curvedRoofHeight;
      b.collider(W, D, { at: [0, 0, -21] });
    });
    // a stone lantern before the images, a few pines outside the walls
    stoneLantern(b, 'kasuga', [0, 0.05, 15] as Vec3, { h: 2.2, lit: true });
    for (const [x, z, h] of [[-17, -26, 6.5], [17.5, -25, 7.5], [-19, -17, 5.5], [20, -16, 5]]) b.tree(h, { at: [x, 0, z], kind: 'round', color: mix(P.leafDark, P.leaf, 0.3) });
  },
};
