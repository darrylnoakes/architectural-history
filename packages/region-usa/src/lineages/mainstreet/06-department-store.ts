import { P, tint, type BuildingDef, type Builder } from '@ah/kit';
import { letters, planSolid, sidewalk } from './shared';

const HX = 14; // half width
const Z0 = -11; // back wall
const Z1 = 9; // street front
const LV = [0, 5.2, 9.2, 13.2, 17.2, 21.2]; // floor levels, ground to sixth
const YT = 25.0; // top of the sixth floor, where the cornice starts
const BAY = 4.0;
// the light court
const WX = 4.5;
const WZ0 = -5.5;
const WZ1 = 1.5;
const G = 1.0; // depth of the galleries round it

const bx = (i: number) => -HX + BAY / 2 + i * BAY;

/** A gallery rail: a top rail and a few posts, from (x0, z0) to (x1, z1) at floor y. */
function rail(b: Builder, x0: number, z0: number, x1: number, z1: number, y: number, color: number): void {
  b.beam([x0, y + 1.0, z0], [x1, y + 1.0, z1], 0.07, 0.07, color);
  b.beam([x0, y + 0.15, z0], [x1, y + 0.15, z1], 0.05, 0.05, color);
  const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 2.4));
  for (let i = 0; i <= n; i++) b.box(0.05, 1.0, 0.05, color, { at: [x0 + ((x1 - x0) * i) / n, y, z0 + ((z1 - z0) * i) / n], jitter: false });
}

export const departmentStore: BuildingDef = {
  id: 'department-store',
  name: 'Department store',
  style: 'Commercial Beaux-Arts on a steel frame',
  date: 'c. 1904',
  summary:
    'Steel from the mills of Pennsylvania lets a merchant build six storeys on a frame of columns and beams, so the outer walls carry only themselves and can open into wide windows. ' +
    'Everything is sold under one roof at marked prices, and electric light, passenger elevators and a light court under a skylight draw customers up through the floors. ' +
    'The street front is dressed like a palace in limestone and terracotta, with plate-glass show windows under a marquee at the sidewalk. ' +
    'It is modelled, much reduced, on Wanamaker’s in Philadelphia, built round its Grand Court, and on hometown stores like Hess Brothers in Allentown.',
  materials: ['steel frame', 'Indiana limestone', 'glazed terracotta', 'plate glass', 'bronze', 'brick party walls'],
  lookFor: [
    { label: 'Show windows and marquee', note: 'Plate-glass windows dressed with goods, sheltered by a marquee hung from the front on iron rods.', at: [-6.0, 4.9, 10.6] },
    { label: 'Steel frame', note: 'Wide windows between slim piers: the steel frame, not the wall, holds up the floors.', at: [-10.0, 7.2, 9.3] },
    { label: 'Light court', note: 'Galleries on every floor look down into an open court lit from a skylight. The glass is left off here to show it.', at: [0, 22.4, -2.0] },
    { label: 'Terracotta and limestone', note: 'Limestone below and glazed terracotta above, cast in a factory to look like carved stone.', at: [6.0, 19.2, 9.2] },
    { label: 'Painted wall sign', note: 'The party wall rises above the neighbours, so the store paints it as an advertisement.', at: [14.1, 16.0, -2.0] },
  ],
  modelledOn: 'Wanamaker’s, Philadelphia (Daniel H. Burnham and Company, 1902 to 1911), very much reduced; and the department stores of the Lehigh Valley towns, such as Hess Brothers of Allentown (founded 1897)',
  influences: ['skyscraper', 'beaux-arts'],
  build(b) {
    const open = b.cutaway;
    const lime = P.indianaLimestone;
    const terra = tint(P.faience, -0.02);
    const party = tint(P.brickBuff, -0.06);
    const bronze = P.bronze;
    const glass = P.glassDark;
    const awn = b.variant === 0 ? P.doorGreen : b.pick([P.doorGreen, P.cladRed, P.doorBlue]);

    sidewalk(b, 29.6, 2.9, [0, 0, Z1 + 1.45], P.concrete, P.granite, 0.12);

    // ---- the block: one solid round the light court, party walls of plain brick
    const outer: [number, number][] = [[-HX, Z0], [HX, Z0], [HX, Z1], [-HX, Z1]];
    const well: [number, number][] = [[-WX, WZ0], [WX, WZ0], [WX, WZ1], [-WX, WZ1]];
    planSolid(b, outer.map(([x, z]) => [x * 0.995, z < 0 ? z * 0.995 : z - 0.08] as [number, number]), YT, party, 0, undefined, [well]);
    b.collider(2 * HX, Z1 - Z0, { at: [0, 0, (Z0 + Z1) / 2] });
    planSolid(b, outer.map(([x, z]) => [x * 0.98, z < 0 ? z * 0.98 : z - 0.4] as [number, number]), 0.05, P.asphalt, YT, undefined, [well.map(([x, z]) => [x * 1.12, z < 0 ? z - 0.5 : z + 0.5] as [number, number])]);

    // ---- the street front
    const zf = Z1;
    // ground floor: limestone piers, bronze-framed show windows, prism-glass transoms, the entrance in the middle bay
    for (let i = 0; i <= 7; i++) b.box(0.9, LV[1], 0.4, lime, { at: [-HX + i * BAY + (i === 0 ? 0.45 : i === 7 ? -0.45 : 0), 0, zf + 0.1] });
    for (let i = 0; i < 7; i++) {
      const x = bx(i);
      if (i === 3) {
        b.panel(3.0, 4.2, bronze, { at: [x, 0, zf], depth: 0.08 });
        b.panel(2.7, 3.9, glass, { at: [x, 0.05, zf], depth: 0.1, mat: 'glass' });
        b.cyl(0.95, 2.6, P.glass, { at: [x, 0, zf + 0.4], segs: 8, mat: 'glass' }); // the revolving door
        b.cyl(1.0, 0.2, bronze, { at: [x, 2.6, zf + 0.4], segs: 8 });
        for (let k = 0; k < 2; k++) b.box(1.9, 2.5, 0.05, bronze, { at: [x, 0.05, zf + 0.4], rotY: k * (Math.PI / 2) + 0.4 });
        continue;
      }
      b.panel(3.1, 0.55, tint(P.granite, -0.05), { at: [x, 0, zf], depth: 0.12 });
      b.panel(3.1, 3.0, bronze, { at: [x, 0.55, zf], depth: 0.08 });
      b.panel(2.9, 2.8, glass, { at: [x, 0.65, zf], depth: 0.11, mat: 'glass' });
      b.panel(3.1, 0.9, bronze, { at: [x, 3.6, zf], depth: 0.08 });
      b.panel(2.9, 0.7, mixGlass(), { at: [x, 3.7, zf], depth: 0.1, mat: 'glass' });
      // goods in the window: a figure or two and a pile of boxes
      b.loose(() => {
        b.box(0.4, 1.6, 0.3, b.pick([P.doorRed, P.doorBlue, P.cream, P.timberBlack]), { at: [x - 0.7, 0.65, zf - 0.25] });
        b.box(0.9, 0.4, 0.4, b.pick([P.white, P.ochreWash, P.cladRed]), { at: [x + 0.6, 0.65, zf - 0.25] });
      });
    }
    // the marquee: a flat canopy along the whole front, hung on rods, with the store's name on its fascia
    b.box(2 * HX - 0.6, 0.35, 2.4, tint(bronze, -0.05), { at: [0, 4.55, zf + 1.2] });
    b.box(2 * HX - 0.6, 0.55, 0.12, bronze, { at: [0, 4.45, zf + 2.4] });
    for (let i = 0; i < 7; i++) b.beam([bx(i) - 1.4, 4.9, zf + 2.3], [bx(i) - 1.4, 7.4, zf + 0.1], 0.06, 0.06, P.castIron);
    b.beam([bx(6) + 1.4, 4.9, zf + 2.3], [bx(6) + 1.4, 7.4, zf + 0.1], 0.06, 0.06, P.castIron);
    letters(b, 14, 0.4, P.gold, [-6.0, 4.52, zf + 2.46], '+z', [5]);
    letters(b, 9, 0.4, P.gold, [7.5, 4.52, zf + 2.46], '+z');
    b.loose(() => {
      // awnings over the second-floor windows
      for (let i = 0; i < 7; i++) {
        b.box(3.0, 0.04, 1.2, awn, { at: [bx(i), LV[1] + 2.8, zf + 0.5], rot: [0.45, 0, 0], jitter: false });
      }
    });

    // second and third floors: limestone with wide Chicago windows; fourth and fifth: terracotta, paired windows between
    // piers rising through both floors; sixth: an arcade of round-arched windows
    b.box(2 * HX, LV[3] - LV[1], 0.3, lime, { at: [0, LV[1], zf + 0.05] });
    b.box(2 * HX, YT - LV[3], 0.3, terra, { at: [0, LV[3], zf + 0.05] });
    const zw = zf + 0.2;
    for (let i = 0; i < 7; i++) {
      const x = bx(i);
      for (const f of [1, 2]) {
        const y = LV[f] + 0.7;
        b.panel(3.2, 2.7, P.cream, { at: [x, y, zw], depth: 0.05 });
        b.panel(1.9, 2.5, glass, { at: [x, y + 0.1, zw], depth: 0.08, mat: 'glass' });
        for (const dx of [-1.25, 1.25]) {
          b.panel(0.55, 2.5, glass, { at: [x + dx, y + 0.1, zw], depth: 0.08, mat: 'glass' });
          b.panel(0.55, 0.05, P.cream, { at: [x + dx, y + 1.3, zw], depth: 0.1 });
        }
      }
      for (const f of [3, 4]) {
        const y = LV[f] + 0.7;
        for (const dx of [-0.8, 0.8]) b.window(1.3, 2.6, { at: [x + dx, y, zw], frame: P.cream, glass });
        b.panel(3.0, 0.5, tint(terra, -0.06), { at: [x, LV[f] + 3.45, zw], depth: 0.06 }); // spandrel
      }
      for (const dx of [-0.8, 0.8]) b.window(1.2, 2.5, { at: [x + dx, LV[5] + 0.6, zw], frame: P.cream, glass, shape: 'round' });
    }
    // piers standing proud through the terracotta floors, belt courses, the cornice and parapet
    for (let i = 0; i <= 7; i++) b.box(0.7, LV[5] - LV[3], 0.25, tint(terra, 0.03), { at: [-HX + i * BAY + (i === 0 ? 0.35 : i === 7 ? -0.35 : 0), LV[3], zw + 0.12] });
    b.box(2 * HX + 0.2, 0.45, 0.6, lime, { at: [0, LV[1] - 0.45, zf + 0.25] });
    b.box(2 * HX + 0.1, 0.5, 0.55, lime, { at: [0, LV[3] - 0.1, zf + 0.2] });
    b.box(2 * HX + 0.1, 0.4, 0.5, terra, { at: [0, LV[5] - 0.1, zf + 0.2] });
    b.box(2 * HX, 0.8, 0.35, tint(terra, -0.04), { at: [0, YT - 0.8, zf + 0.15] }); // frieze, with the name
    letters(b, 18, 0.5, tint(P.bronze, -0.1), [0, YT - 0.66, zf + 0.33], '+z', [8]);
    b.box(2 * HX + 1.6, 0.5, 1.6, terra, { at: [0, YT, zf - 0.2] });
    for (let k = 0; k < 15; k++) b.box(0.3, 0.3, 0.9, terra, { at: [-HX + 0.4 + k * 1.94, YT - 0.3, zf + 0.25] }); // modillions
    b.box(2 * HX + 0.4, 1.0, 0.4, terra, { at: [0, YT + 0.5, zf - 0.1] }); // parapet
    // flags on the parapet
    for (const x of [-9.0, 0, 9.0]) {
      b.cyl(0.06, 6.0, P.white, { at: [x, YT + 1.5, zf - 0.1], segs: 5 });
      b.sphere(0.12, P.gold, { at: [x, YT + 7.55, zf - 0.1], segs: 5 });
      b.loose(() => {
        b.group({ at: [x + 1.3, YT + 5.4, zf - 0.1] }, () => {
          for (let k = 0; k < 5; k++) b.box(2.4, 0.3, 0.03, k % 2 ? P.white : P.cladRed, { at: [0, k * 0.3, 0], jitter: false });
          b.box(1.0, 0.75, 0.04, P.doorBlue, { at: [-0.7, 0.75, 0], jitter: false });
        });
      });
    }

    // ---- the party walls: a painted advertisement on each, high above the neighbours
    for (const s of [-1, 1] as const) {
      const xf = s * HX;
      const facing = s > 0 ? '+x' : '-x';
      b.panel(12.0, 8.0, tint(P.barnRed, 0.05), { at: [xf, 12.5, -2.0], facing, depth: 0.03 });
      b.panel(11.0, 1.6, P.cream, { at: [xf, 18.0, -2.0], facing, depth: 0.04 });
      b.panel(11.0, 1.2, P.cream, { at: [xf, 13.2, -2.0], facing, depth: 0.04 });
      letters(b, 9, 1.0, P.barnRed, [xf + s * 0.04, 18.3, -2.0], facing, [4]);
      letters(b, 11, 0.6, P.doorBlack, [xf + s * 0.04, 13.4, -2.0], facing, [5]);
      b.box(0.5, 0.4, Z1 - Z0, lime, { at: [xf - s * 0.2, YT, (Z0 + Z1) / 2] });
    }

    // ---- the back: plain windows in brick, loading doors, an iron fire escape
    for (let i = 0; i < 7; i++) {
      const x = bx(i);
      for (let f = 1; f < 6; f++) {
        b.panel(1.4, 2.2, P.windowDark, { at: [x, LV[f] + 0.85, Z0], facing: '-z', depth: 0.06 });
      }
      if (i === 1 || i === 2) b.panel(3.0, 3.4, P.doorGreen, { at: [x, 0, Z0], facing: '-z', depth: 0.08 });
      else if (i !== 5) b.panel(1.6, 2.3, P.windowDark, { at: [x, 1.2, Z0], facing: '-z', depth: 0.06 });
    }
    b.box(8.6, 1.2, 1.4, P.concrete, { at: [bx(1.5), 0, Z0 - 0.7] }); // loading platform
    const fx = bx(5);
    for (let f = 1; f < 6; f++) {
      b.box(3.2, 0.06, 1.1, P.castIron, { at: [fx, LV[f] + 0.1, Z0 - 0.55] });
      b.box(3.2, 0.9, 0.04, P.castIron, { at: [fx, LV[f] + 0.16, Z0 - 1.1] });
      if (f < 5) b.beam([fx - 1.3, LV[f] + 0.2, Z0 - 0.55], [fx + 1.3, LV[f + 1] + 0.1, Z0 - 0.55], 0.6, 0.08, P.castIron);
    }
    // on the roof: the elevator machine house and a water tank for the sprinklers
    b.box(4.0, 3.2, 3.6, party, { at: [-8.5, YT, -8.0] });
    b.box(4.3, 0.2, 3.9, P.concreteDark, { at: [-8.5, YT + 3.2, -8.0] });
    b.group({ at: [8.5, YT, -7.5] }, () => {
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.18, 2.6, 0.18, P.castIron, { at: [sx * 1.1, 0, sz * 1.1] });
      b.box(2.6, 0.15, 2.6, P.castIron, { at: [0, 2.6, 0] });
      b.cyl(1.4, 3.0, P.cedar, { at: [0, 2.75, 0], segs: 10 });
      for (const y of [3.4, 4.6, 5.4]) b.cyl(1.43, 0.08, P.castIron, { at: [0, y, 0], segs: 10 });
      b.cone(1.5, 0.9, P.cedar, { at: [0, 5.75, 0], segs: 10 });
    });

    // ---- the light court: galleries on every floor, iron columns, a skylight (off in the cut-away), counters below
    for (let f = 1; f < 6; f++) {
      const y = LV[f];
      for (const s of [-1, 1]) {
        b.box(2 * WX, 0.3, G, P.plaster, { at: [0, y - 0.3, s > 0 ? WZ1 - G / 2 : WZ0 + G / 2] });
        b.box(G, 0.3, WZ1 - WZ0 - 2 * G, P.plaster, { at: [s * (WX - G / 2), y - 0.3, (WZ0 + WZ1) / 2] });
      }
      const ax = WX - G;
      rail(b, -ax, WZ0 + G, ax, WZ0 + G, y, P.gold);
      rail(b, -ax, WZ1 - G, ax, WZ1 - G, y, P.gold);
      rail(b, ax, WZ0 + G, ax, WZ1 - G, y, P.gold);
      rail(b, -ax, WZ0 + G, -ax, WZ1 - G, y, P.gold);
    }
    for (let f = 0; f < 6; f++) {
      const y0 = LV[f] + 0.2;
      const h = (f < 5 ? LV[f + 1] : YT) - LV[f] - 0.6;
      b.panel(2 * WX - 0.4, h, P.windowLit, { at: [0, y0, WZ0 + 0.01], depth: 0.02 });
      b.panel(2 * WX - 0.4, h, P.windowLit, { at: [0, y0, WZ1 - 0.01], facing: '-z', depth: 0.02 });
      b.panel(WZ1 - WZ0 - 0.4, h, P.windowLit, { at: [WX - 0.01, y0, (WZ0 + WZ1) / 2], facing: '-x', depth: 0.02 });
      b.panel(WZ1 - WZ0 - 0.4, h, P.windowLit, { at: [-WX + 0.01, y0, (WZ0 + WZ1) / 2], facing: '+x', depth: 0.02 });
    }
    for (const [x, z] of [[-WX + G, WZ0 + G], [WX - G, WZ0 + G], [-WX + G, WZ1 - G], [WX - G, WZ1 - G]] as [number, number][]) {
      b.cyl(0.16, YT, P.cream, { at: [x, 0, z], segs: 8 });
    }
    b.box(2 * WX, 0.02, WZ1 - WZ0, P.marble, { at: [0, 0, (WZ0 + WZ1) / 2], jitter: false });
    for (const [x, z, r] of [[-1.8, -3.6, 0], [1.8, -3.6, 0], [-1.8, -0.4, 0], [1.8, -0.4, 0]] as [number, number, number][]) {
      b.loose(() => {
        b.box(2.2, 0.9, 0.7, P.oakDark, { at: [x, 0, z], rotY: r });
        b.box(2.2, 0.35, 0.7, P.glass, { at: [x, 0.9, z], rotY: r, mat: 'glass' });
      });
    }
    b.cyl(0.5, 0.8, P.bronze, { at: [0, 0, -2.0], segs: 8 }); // the meeting place: a bronze clock on a pedestal
    b.cyl(0.08, 2.4, P.bronze, { at: [0, 0.8, -2.0], segs: 6 });
    b.box(0.9, 0.9, 0.5, P.bronze, { at: [0, 3.2, -2.0] });
    b.panel(0.6, 0.6, P.white, { at: [0, 3.35, -1.75], shape: 'circle', depth: 0.03 });
    b.panel(0.6, 0.6, P.white, { at: [0, 3.35, -2.25], facing: '-z', shape: 'circle', depth: 0.03 });
    // the skylight over the court
    for (const s of [-1, 1]) {
      b.box(2 * WX + 0.8, 0.5, 0.4, party, { at: [0, YT, s > 0 ? WZ1 + 0.2 : WZ0 - 0.2] });
      b.box(0.4, 0.5, WZ1 - WZ0, party, { at: [s * (WX + 0.2), YT, (WZ0 + WZ1) / 2] });
    }
    if (!open) b.hip(2 * WX + 0.6, WZ1 - WZ0 + 0.6, 1.6, P.glass, { at: [0, YT + 0.5, (WZ0 + WZ1) / 2], mat: 'glass' });
    for (let x = -WX; x <= WX + 0.01; x += 1.5) b.box(0.1, 0.12, WZ1 - WZ0 + 0.6, P.castIron, { at: [x, YT + 0.5, (WZ0 + WZ1) / 2] });
  },
};

/** The pale green of prism glass in the transoms. */
function mixGlass(): number {
  return tint(P.glassGreen, 0.06);
}
