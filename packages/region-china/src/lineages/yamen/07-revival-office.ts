import { P, bays, bracketBandHeight, car, lamp, mix, tint, type BuildingDef } from '@ah/kit';
import { Flat, flagpole, plaque } from './shared';

/** The office block: 11 bays across, 5 spans deep, two storeys on a granite base. */
const XS = bays(new Array(11).fill(2.9));
const ZS = bays(new Array(5).fill(2.8)).map((z) => z - 6);
const W = XS[XS.length - 1] - XS[0];
const D = ZS[ZS.length - 1] - ZS[0];
const ZC = (ZS[0] + ZS[ZS.length - 1]) / 2;
const FZ = ZS[ZS.length - 1];
const BASE = 1.2;
const ST = 4.2;
const TOP = BASE + ST * 2;
/** The portico (baosha) projecting from the middle three bays. */
const PX = 4.6;
const PZ = FZ + 4.2;

export const revivalOffice: BuildingDef = {
  id: 'revival-office',
  name: 'County government offices',
  style: 'Chinese Renaissance (Nationalist)',
  date: '1930',
  summary:
    'The Nationalist government, in power from 1927, wanted its offices to look modern and Chinese at once. Some city and county governments replaced the old yamen with offices in reinforced concrete under a tiled hip-and-gable roof: the frame, the steel windows and the plan are those of any office of the day, the roof, the red columns and the painted brackets are a quotation of the palace. ' +
    'Here a portico on red concrete columns marks the entrance, a flagpole stands in a forecourt behind iron railings, and the glazed roof tiles are green. ' +
    'The manner was set by the new ministries of Nanjing and the Shanghai civic centre; it was condemned as waste in 1955, but the buildings were kept.',
  materials: ['reinforced concrete', 'cement render', 'granite base', 'green glazed tiles', 'steel windows', 'painted concrete brackets'],
  lookFor: [
    { label: 'Concrete under a Chinese roof', note: 'A two-storey concrete office wearing the hip-and-gable roof of a palace hall, with glazed green tiles and ridge ornaments.', at: [10, TOP + 3.0, ZC + 4] },
    { label: 'Brackets cast in concrete', note: 'The bracket sets under the eave carry nothing: they are cast in concrete and painted, as a sign of Chinese architecture.', at: [-8.7, TOP + 0.4, FZ + 0.6] },
    { label: 'Red columns', note: 'Concrete columns painted red stand in for the timber columns of a hall.', at: [PX - 1.5, BASE + 3, PZ + 0.4] },
    { label: 'Steel windows', note: 'Large windows of steel frames and many panes, the modern office’s light and air.', at: [12.8, BASE + 1.6, FZ + 0.1] },
    { label: 'Flagpole and forecourt', note: 'The flag of the Republic flew over a paved forecourt behind iron railings, where the yamen’s screen wall had stood.', at: [0, 7, 21] },
  ],
  modelledOn:
    'The Shanghai Municipal Government Building in the Jiangwan civic centre, by Dong Dayou (completed 1933), much reduced: its green glazed roof, painted concrete brackets, red columns and raised base; county offices of the period were smaller and plainer',
  influences: ['chinese-renaissance'],
  build(b) {
    const render = mix(P.cementRender, P.whitewash, 0.55);
    const red = tint(P.lacquerRed, 0.02);
    const green = P.glazeGreen;
    const paint = tint(P.glazeGreen, 0.12);
    const steel = P.iron;
    const f = new Flat(b);

    // ------------------------------------------------ the raised base and the walls of the block
    b.terrace(W + 1.6, D + 1.6, BASE, P.jinshanGranite, { at: [0, 0, ZC], stairs: [] });
    b.box(W, ST * 2, D, render, { at: [0, BASE, ZC] });
    // string course and cornice
    b.box(W + 0.2, 0.3, D + 0.2, tint(render, -0.06), { at: [0, BASE + ST - 0.15, ZC] });
    b.box(W + 0.3, 0.5, D + 0.3, red, { at: [0, TOP - 0.5, ZC] });
    // red pilasters on every column line, front and back, and at the corners of the ends
    for (const x of XS) for (const z of [FZ, ZS[0]]) b.box(0.55, ST * 2 - 0.5, 0.25, red, { at: [x, BASE, z] });
    for (const z of ZS.slice(1, -1)) b.sym((s) => b.box(0.25, ST * 2 - 0.5, 0.55, red, { at: [s * W / 2, BASE, z] }));

    // ------------------------------------------------ painted concrete brackets and the green-tiled roof
    const br = { size: 0.26, tiers: 2, xs: XS, zs: ZS, perBay: 1, only: ['+z'] as ('+z')[] };
    b.bracketBand(W, D, paint, { at: [0, TOP, ZC], ...br });
    const roofY = TOP + bracketBandHeight(br) + 0.1;
    b.box(W + 0.4, roofY - TOP, D + 0.4, tint(render, -0.04), { at: [0, TOP, ZC] });
    b.curvedRoof(W, D, 4.4, green, { at: [0, roofY, ZC], form: 'xieshan', overhang: 1.4, sag: 0.3, upturn: 0.6, sweep: 0.45, reach: 0.15, ridgeEnds: 'dragon', ridgeColor: tint(green, -0.08), wall: red });

    // ------------------------------------------------ steel windows, two storeys, all round
    const win = { frame: steel, glass: P.windowDark, bars: [3, 4] as [number, number] };
    for (let i = 0; i < XS.length - 1; i++) {
      const x = (XS[i] + XS[i + 1]) / 2;
      for (const [z, face] of [[FZ, '+z'], [ZS[0], '-z']] as const) {
        const front = face === '+z';
        if (front && Math.abs(x) < PX) {
          // behind the portico: the entrance doors below, a balcony window above
          if (Math.abs(x) < 1) f.window([x, BASE, z], face, 0, 0, 2.0, 2.9, { frame: steel, glass: P.windowDark, bars: [2, 3] });
          else f.window([x, BASE, z], face, 0, 0.9, 1.8, 2.3, win);
          f.window([x, BASE + ST, z], face, 0, 0.4, 1.8, 2.9, win);
          continue;
        }
        f.window([x, BASE, z], face, 0, 0.9, 1.8, 2.3, win);
        f.window([x, BASE + ST, z], face, 0, 0.8, 1.8, 2.3, win);
      }
    }
    for (let j = 0; j < ZS.length - 1; j++) {
      const z = (ZS[j] + ZS[j + 1]) / 2;
      b.sym((s) => {
        const face = s > 0 ? '+x' : '-x';
        f.window([s * W / 2, BASE, z], face, 0, 0.9, 1.6, 2.3, win);
        f.window([s * W / 2, BASE + ST, z], face, 0, 0.8, 1.6, 2.3, win);
      });
    }
    b.collider(W + 1.6, D + 1.6, { at: [0, 0, ZC] });

    // ------------------------------------------------ the portico: red columns, a little hip-and-gable roof of its own
    b.box(PX * 2 + 1.0, BASE, PZ - FZ + 0.6, P.jinshanGranite, { at: [0, 0, (FZ + PZ) / 2 + 0.3] });
    b.stairs(PX * 2 - 1.0, BASE, 3.0, 8, P.jinshanGranite, { at: [0, 0, PZ + 2.1] });
    for (const x of [-PX, -PX / 3, PX / 3, PX]) {
      b.cyl(0.45, 0.3, P.jinshanGranite, { at: [x, BASE, PZ], segs: 8 });
      b.cyl(0.32, ST * 2 - 0.3, red, { at: [x, BASE + 0.3, PZ], segs: 8 });
    }
    b.box(PX * 2 + 0.6, 0.55, 0.5, red, { at: [0, TOP - 0.55, PZ] });
    b.sym((s) => b.box(0.5, 0.55, PZ - FZ, red, { at: [s * PX, TOP - 0.55, (FZ + PZ) / 2] }));
    b.box(PX * 2 + 0.2, 0.4, PZ - FZ, tint(render, -0.04), { at: [0, ST + BASE - 0.2, (FZ + PZ) / 2] });
    b.bracketBand(PX * 2, PZ - FZ, paint, { at: [0, TOP, (FZ + PZ) / 2], size: 0.26, tiers: 2, spacing: 1.6, only: ['+z', '+x', '-x'] });
    b.curvedRoof(PX * 2, PZ - FZ + 0.6, 2.6, green, { at: [0, TOP + bracketBandHeight({ size: 0.26, tiers: 2 }) + 0.1, (FZ + PZ) / 2 + 0.3], form: 'xieshan', ridge: 'z', overhang: 1.2, sag: 0.3, upturn: 0.5, sweep: 0.45, ridgeEnds: 'none', ridgeColor: tint(green, -0.08), wall: red, segs: 3 });
    plaque(b, f, [0, TOP - 0.5, PZ + 0.26], '+z', 3.0, 0.42, P.lacquerBlack, P.gold);
    b.collider(PX * 2 + 1.0, PZ - FZ + 3.6, { at: [0, 0, (FZ + PZ) / 2 + 1.4] });

    // ------------------------------------------------ the forecourt: paving, flagpole, railings, gate piers, a lamp, a car
    b.box(30, 0.06, 15.6, P.paving, { at: [0, 0, 21.0], jitter: false });
    flagpole(b, [0, 0, 20], 13, P.sloganRed, P.jinshanGranite);
    // the flag of the Republic: red with a blue canton
    b.loose(() => { b.box(0.9, 0.7, 0.03, P.doorBlue, { at: [0.6, 12.5, 20.14], rot: [0, 0.18, 0] }); });
    b.sym((s) => {
      b.box(1.0, 2.6, 1.0, render, { at: [s * 3.2, 0, 29.2] });
      b.box(1.2, 0.2, 1.2, tint(render, -0.06), { at: [s * 3.2, 2.6, 29.2] });
      b.box(19.0 - 3.7, 0.5, 0.4, render, { at: [s * (3.7 + 19.0) / 2, 0, 29.2] });
      for (let k = 0; k <= 26; k++) b.box(0.05, 1.5, 0.05, P.castIron, { at: [s * (3.9 + k * 0.58), 0.5, 29.2], jitter: false });
      b.box(15.3, 0.06, 0.06, P.castIron, { at: [s * (3.7 + 19.0) / 2, 1.9, 29.2], jitter: false });
      b.box(0.8, 1.9, 0.8, render, { at: [s * 19.4, 0, 29.2] });
      b.collider(15.3, 0.5, { at: [s * (3.7 + 19.0) / 2, 0, 29.2] });
      lamp(b, 'gas', [s * 6.5, 0, 18.5], 0);
    });
    car(b, 'thirties', P.doorBlack, [-9.5, 0, 16.0], 0.3);

    // ------------------------------------------------ behind: a one-storey range round a back yard, and trees
    b.sym((s) => {
      const x = s * 14.5;
      b.box(10, 3.8, 7.5, render, { at: [x, 0, -23.5] });
      b.box(10.3, 0.4, 7.8, tint(render, -0.06), { at: [x, 3.8, -23.5] });
      for (const dx of [-3, 0, 3]) f.window([x + dx, 0, -23.5 + 3.75], '+z', 0, 0.9, 1.6, 2.0, win);
      for (const dx of [-3, 0, 3]) f.window([x + dx, 0, -23.5 - 3.75], '-z', 0, 0.9, 1.6, 2.0, win);
      b.collider(10, 7.5, { at: [x, 0, -23.5] });
    });
    b.tree(8, { at: [-6, 0, -20] });
    b.tree(7.5, { at: [6, 0, -24] });
    b.tree(7, { at: [-17, 0, 14] });
    b.tree(7, { at: [17, 0, 14] });
    f.flush();
  },
};
