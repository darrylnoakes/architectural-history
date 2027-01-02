import { P, car, mix, spread, tint, type BuildingDef } from '@ah/kit';
import { shadeTree } from '../../thin';
import { Soup, Face, bays, flagpole, patch, rects, ribs } from './shared';

// the site: 40 × 40 m of lawn and parking at the edge of town; the tower stands back from the road (+Z)
const SITE = 20;
const TX = 0;
const TZ = -3; // the tower's centre
const A = 13; // half-size of the cross
const NOTCH = 6; // how far each corner is cut in
const LOBBY = 6.0;
const FL = 4.2;
const FLOORS = 20; // office floors over the lobby; the 21st is the executive floor in the cap
const Y_CAP = LOBBY + FLOORS * FL; // 90
const TOP = 101.2;

const pale = mix(P.cladGrey, P.clapboardBuff, 0.5); // grey-beige porcelain-enamelled steel
const white = P.porcelainEnamel;
const dark = mix(P.cladGrey, P.black, 0.2); // grey enamelled spandrel panels
const glass = mix(P.glassDark, P.black, 0.2);

/** The cross-shaped outline round the tower's centre, clockwise from above, as [x, z]. */
function cross(a: number, n: number): [number, number][] {
  const m = a - n;
  return [
    [-m, a], [m, a], [m, m], [a, m], [a, -m], [m, -m],
    [m, -a], [-m, -a], [-m, -m], [-a, -m], [-a, m], [-m, m],
  ].map(([x, z]) => [TX + x, TZ + z] as [number, number]);
}

/** The walls of an outline (clockwise from above) as outward Faces with their lengths. */
function walls(pts: [number, number][]): { f: Face; len: number }[] {
  return pts.map(([ax, az], i) => {
    const [bx, bz] = pts[(i + 1) % pts.length];
    const len = Math.hypot(bx - ax, bz - az);
    const ang = Math.atan2(-(bz - az), bx - ax);
    return { f: new Face([(ax + bx) / 2, 0, (az + bz) / 2], ang), len };
  });
}

export const corporateTower: BuildingDef = {
  id: 'corporate-tower',
  name: 'Corporate headquarters tower',
  style: 'Late International Style',
  date: 'c. 1972',
  summary:
    'At its height the steel company is the second largest in the country, and in 1969 it begins a headquarters to match: not downtown but in a park on the edge of town, ringed with lawns and parking, for staff who now drive to work. ' +
    'Twenty-one storeys rise on a frame of some 14,000 tonnes of steel, faced with panels of porcelain-enamelled steel in grey and beige that make tall vertical stripes. ' +
    'The plan is a cross rather than a square, so that every arm has corners: more corner offices for the managers. ' +
    'Within five years the company is losing money and laying off its office staff by the thousand; the tower outlives it.',
  materials: ['steel frame', 'porcelain-enamelled steel panels', 'tinted glass', 'concrete', 'asphalt'],
  lookFor: [
    { label: 'Cross-shaped plan', note: 'Each corner of the tower is cut deeply back, so the floor is a cross with eight outside corners: more corner offices for the company’s managers.', at: [TX + A - NOTCH + 0.4, 55, TZ + A - NOTCH + 0.4] },
    { label: 'Vertical stripes', note: 'Pale ribs of enamelled steel run the full height between narrow strips of window and grey panel, making the tower look taller still.', at: [TX + 2.4, 40, TZ + A + 0.5] },
    { label: 'Recessed glass lobby', note: 'The ground floor is set back behind the line of the ribs, which come down to the ground as columns.', at: [TX - 4.0, 3.2, TZ + A + 0.2] },
    { label: 'Parking', note: 'Rows of parking on both sides: a headquarters built for people who drive in from the suburbs.', at: [SITE - 4, 1.5, 6] },
    { label: 'Executive floor', note: 'The top storey held the directors, with dining rooms and a theatre, under a deep band of plain panels hiding the machinery.', at: [TX, Y_CAP + 3, TZ + A + 0.5] },
  ],
  modelledOn:
    'Martin Tower, Bethlehem (Haines Lundberg Waehler with Coston and Wallace, 1969 to 1972), Bethlehem Steel’s headquarters, 101 m and 21 storeys, the tallest building in the Lehigh Valley until it was imploded on 19 May 2019. The cross plan, the striped enamelled-steel cladding and the setting in parking are taken from it; the tower is drawn slimmer than it was to fit its site, and the surrounding company buildings are left out',
  influences: ['skyscraper'],
  build(b) {
    const S = new Soup(b);

    // ---- the site: lawn, the entrance drive, the parking lots on both sides
    patch(b, 2 * SITE - 0.2, 2 * SITE - 0.2, P.grass, [0, 0], 0.03);
    // the drive: in from the road, a loop at the door
    patch(b, 7, SITE - (TZ + A) - 3.5, P.tarmac, [TX, (TZ + A + 3.5 + SITE) / 2], 0.06);
    patch(b, 20, 4.5, P.tarmac, [TX, TZ + A + 3.0], 0.06);
    for (const s of [-1, 1]) {
      patch(b, 6.8, 2 * SITE - 1.0, P.tarmac, [s * (SITE - 3.5), -0.3], 0.06);
      patch(b, 6.5, 3.2, P.tarmac, [s * 11.2, TZ + A + 3.0], 0.06);
      // the bays: a white line every 2.7 m, a car in most of them
      const x = s * (SITE - 2.5);
      const zs = spread(13, -SITE + 2.4, SITE - 3.6);
      const used = [1, 2, 4, 6, 7, 9, 11];
      for (const z of zs) S.box(P.white, x - 2.4, x + 2.4, 0.06, 0.075, z - 1.35 - 0.05, z - 1.35 + 0.05, ['bottom']);
      const colours = [0xb8a36a, 0x6b7a4f, 0x8a3a2e, 0xd8d2c0, 0x3f5a7a, 0x9a6a3a, 0x2f3438];
      zs.forEach((z, i) => {
        if (!used.includes(s > 0 ? i : 12 - i)) return;
        car(b, 'sixties', colours[(i + (s > 0 ? 0 : 3)) % colours.length], [x, 0.06, z], s > 0 ? -Math.PI / 2 : Math.PI / 2);
      });
      // light standards along the lot
      for (const z of [-12, 0, 12]) {
        b.cyl(0.1, 9, P.steel, { at: [s * (SITE - 0.4), 0.06, z], segs: 6 });
        b.box(1.4, 0.18, 0.5, P.aluminium, { at: [s * (SITE - 0.4) - s * 0.5, 9, z], jitter: false });
      }
    }
    // a low sign wall with the company's name by the road, three flagpoles at the door
    b.box(7, 1.2, 0.6, tint(P.concrete, -0.05), { at: [TX - 7, 0, SITE - 2.2] });
    b.panel(5.6, 0.45, dark, { at: [TX - 7, 0.4, SITE - 1.9], facing: '+z', depth: 0.04 });
    for (const dx of [-2, 0, 2]) flagpole(b, [TX + 6 + dx, 0, TZ + A + 6.2], 10);
    // trees on the lawn
    for (const [x, z] of [[-9.5, 17], [9.6, 17.6], [-10.8, -17.2], [10.6, -17.0], [-10.2, 11.0]] as [number, number][]) {
      shadeTree(b, b.range(6, 8.5), { kind: 'round', at: [x, 0, z] });
    }

    // ---- the tower: the lobby set back, the cross of offices over it
    const outline = cross(A, NOTCH);
    const m = A - NOTCH;
    // lobby glass (two boxes make the cross)
    S.box(glass, TX - (A - 1.4), TX + (A - 1.4), 0, LOBBY, TZ - (m - 1.4), TZ + (m - 1.4), ['bottom', 'top'], 'glass');
    S.box(glass, TX - (m - 1.4), TX + (m - 1.4), 0, LOBBY, TZ - (A - 1.4), TZ + (A - 1.4), ['bottom', 'top'], 'glass');
    // the office floors: two boxes, the soffit over the lobby included
    S.box(dark, TX - A, TX + A, LOBBY, Y_CAP, TZ - m, TZ + m, ['top']);
    S.box(dark, TX - m, TX + m, LOBBY, Y_CAP, TZ - A, TZ + A, ['top']);
    // the cap: the executive floor and the machinery behind plain panels
    S.box(pale, TX - A, TX + A, Y_CAP, TOP, TZ - m, TZ + m, ['bottom', 'top']);
    S.box(pale, TX - m, TX + m, Y_CAP, TOP, TZ - A, TZ + A, ['bottom', 'top']);
    S.quad(tint(P.concrete, -0.1), [TX - A, TOP, TZ - m], [TX - A, TOP, TZ + m], [TX + A, TOP, TZ + m], [TX + A, TOP, TZ - m]);
    S.quad(tint(P.concrete, -0.1), [TX - m, TOP + 0.005, TZ - A], [TX - m, TOP + 0.005, TZ + A], [TX + m, TOP + 0.005, TZ + A], [TX + m, TOP + 0.005, TZ - A]);

    for (const { f, len } of walls(outline)) {
      const n = Math.max(2, Math.round(len / 1.65));
      const p = len / n;
      // one tall strip of glass per bay, crossed at every floor by a band of grey panels
      const win: [number, number, number, number][] = [];
      for (const u of bays(n, len)) {
        win.push([u, LOBBY + 0.2, p - 0.5, Y_CAP - LOBBY - 0.2]);
        win.push([u, Y_CAP + 0.9, p - 0.5, 2.8]); // the executive floor's windows
      }
      rects(S, glass, f, win, 0.03, 'glass');
      const bands: [number, number, number, number][] = [];
      for (let k = 0; k < FLOORS; k++) bands.push([0, LOBBY + k * FL, len, 1.05]);
      rects(S, dark, f, bands, 0.05);
      // the ribs: pale enamelled steel, white at the corners, down to the ground as columns
      const r: [number, number, number, number, number][] = [];
      for (let i = 1; i < n; i++) r.push([-len / 2 + i * p, 0, 0.55, TOP, 0.35]);
      ribs(S, pale, f, r);
      ribs(S, white, f, [[-len / 2 + 0.55, 0, 1.1, TOP + 0.4, 0.42], [len / 2 - 0.55, 0, 1.1, TOP + 0.4, 0.42]]);
      // a band of louvres for the machinery under the parapet
      rects(S, tint(pale, -0.12), f, [[0, TOP - 4.2, len - 1.2, 2.6]], 0.02);
    }
    // the rooftop: a window-washing rail and the antenna
    S.box(tint(P.concrete, -0.05), TX - 4, TX + 4, TOP, TOP + 2.4, TZ - 3, TZ + 3, ['bottom']);
    b.cyl(0.1, 7, P.steel, { at: [TX + 2, TOP + 2.4, TZ], segs: 5, rTop: 0.05 });

    // ---- the entrance canopy over the drive at the front, and the glass doors
    const cz = TZ + A;
    b.box(10, 0.5, 5.5, white, { at: [TX, 4.0, cz + 2.4] });
    for (const s of [-1, 1]) b.cyl(0.18, 4.0, P.stainless, { at: [TX + s * 4.4, 0.06, cz + 4.6], segs: 8 });
    b.panel(4.0, 2.6, P.stainless, { at: [TX, 0.05, cz - 1.4], facing: '+z', depth: 0.06 });
    b.panel(3.6, 2.4, glass, { at: [TX, 0.1, cz - 1.4], facing: '+z', depth: 0.08, mat: 'glass' });

    S.flush();
    // colliders: the lobby (the ribs stand round it as columns); the lawn and the lots are open ground
    b.collider(2 * (A - 1.4), 2 * (m - 1.4), { at: [TX, 0, TZ] });
    b.collider(2 * (m - 1.4), 2 * (A - 1.4), { at: [TX, 0, TZ] });
  },
};
