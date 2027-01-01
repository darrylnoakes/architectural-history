import { P, autoRickshaw, car, mix, tint, type BuildingDef, type Facing } from '@ah/kit';
import { Q, TUBE, acUnit, arc, boxes, bx, diamonds, flats, floors, mesh, person, plate, ribbon, strokes, type Box6, type Pt } from './shared';

/*
 * A shopping mall on the highway, 74 x 58, stands alone. A sealed box (x -33..29, z -25..12) with one
 * curved glass corner at the front right, parking in front along the road (+Z) and the basement ramp
 * in a covered house down the right side: nothing is dug.
 */
const X0 = -33, X1 = 29, Z0 = -25, Z1 = 12;
const F = 5; // storey height
const H = 15;
const R = 12;

export const mall: BuildingDef = {
  id: 'mall',
  name: 'Shopping mall',
  style: 'Glass and aluminium commercial',
  date: '2015',
  summary:
    'After 2000 the bazaar got a rival with a car park. Malls spread from Delhi and Gurgaon to the highways of smaller towns: a concrete frame wrapped in aluminium-faced panels and mirror glass, cooled all year, with a guard and a metal detector at the door. ' +
    'The builders sold many of the shops one by one to small investors, and often no tenant followed. This one, a type and not a particular building, opened in 2015, and two years later half of its shops stood empty. A survey by the property firm Knight Frank in 2025 counted 365 centres in 32 Indian cities, and found 74 that were over three years old and at least 40 per cent vacant. ' +
    'What fills it is the top: the multiplex and the food court, where a family can spend a hot evening for the price of a plate of noodles.',
  materials: ['reinforced concrete frame', 'aluminium composite panels', 'reflective glass', 'LED screen', 'printed flex hoardings'],
  lookFor: [
    { label: 'Panel cladding', note: 'Thin sheets of aluminium on a plastic core are screwed to a light frame in front of plain block walls. The joints show as a grid.', at: [-10.5, 12.4, Z1 + 0.1] },
    { label: 'Mirror-glass corner', note: 'The curve faces the traffic. The glass does not open, and behind it the air has to be cooled for most of the year.', at: [25.6, 8, 8.6] },
    { label: 'LED screen', note: 'Lit day and night, and paid for by advertisers. The pictures are left as plain shapes here.', at: [-22, 10, Z1 + 0.5] },
    { label: 'Multiplex', note: 'A windowless box on the roof holds four small cinema halls in place of the single big one in town.', at: [-14, 19, 4.1] },
    { label: 'Empty shops', note: 'Papered glass and blank name boards mark the units that were sold but never opened.', at: [-24.4, 2.2, Z1 + 0.2] },
    { label: 'Basement ramp', note: 'Cars go down to parking under the building.', at: [33, 1.6, 13.1] },
  ],
  modelledOn: 'Generic, after the malls built along the highways of northern India about 2005 to 2015.',
  influences: ['glass-box'],
  build(b) {
    const acp = P.acpSilver, lite = tint(acp, 0.04), joint = tint(acp, -0.12);

    // ---- the ground: paving, the car park, the drive to the ramp
    floors(b, [[-36.6, 36.6, 14.5, 28.6], [30, 36.6, 12, 14.5]], 0.03, P.asphalt);
    floors(b, [[-36.6, 30, 12, 14.5], [-36.6, X0, Z0, 12], [17, 30.2, Z0, 12], [-36.6, 36.6, -28.6, Z0]], 0.05, P.concrete);
    floors(b, Array.from({ length: 13 }, (_, i): [number, number, number, number] => [-32 + i * 2.8, -31.88 + i * 2.8, 16, 21]), 0.05, P.white);

    // ---- the box, with one round corner
    const cx = X1 - R, cz = Z1 - R;
    const curve = arc(cx, cz, R, Math.PI / 2, 0, 10);
    plate(b, [[X0, Z0], [X0, Z1], ...curve, [X1, Z0]].reverse() as Pt[], 0, H, acp);
    // the joints of the panels: front, left side, right side, back
    const grid = (w: number, x: number, at: [number, number, number], f: Facing, y0 = F) => {
      const r: [number, number, number, number][] = [];
      for (let y = y0; y <= H - 1; y += 1.25) r.push([x, y, w, 0.05]);
      for (let u = -w / 2 + 2.5; u < w / 2 - 0.5; u += 2.5) r.push([x + u, y0, 0.05, H - y0]);
      flats(b, r, joint, at, f, 0.02);
    };
    grid(cx - X0, (X0 + cx) / 2, [0, 0, Z1], '+z');
    grid(Z1 - Z0, 0, [X0, 0, (Z0 + Z1) / 2], '-x', 1.25);
    grid(cz - Z0, 0, [X1, 0, (Z0 + cz) / 2], '+x', 1.25);
    flats(b, [5, 10].map((y): [number, number, number, number] => [0, y, X1 - X0, 0.1]), joint, [(X0 + X1) / 2, 0, Z0], '-z', 0.02);

    // ---- mirror glass round the corner and a strip over the entrance
    const o = arc(cx, cz, R + 0.12, Math.PI / 2, 0, 10);
    for (const y of [0.4, F + 0.2, F * 2 + 0.2]) for (let i = 0; i < 10; i++) ribbon(b, [o[i], o[i + 1]], y, F - 0.5, P.mirrorGlass, { mat: 'glass' });
    const mull: Box6[] = arc(cx, cz, R + 0.16, Math.PI / 2, 0, 10).map(([x, z]): Box6 => [x - 0.07, x + 0.07, 0, H, z - 0.07, z + 0.07]);
    boxes(b, mull, lite);
    for (const y of [F - 0.1, F * 2 - 0.1, H - 0.3]) ribbon(b, arc(cx, cz, R + 0.2, Math.PI / 2, 0, 10), y, 0.34, y > 12 ? P.cladRed : lite);
    const ex = 6; // the entrance
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) flats(b, [[ex - 4.5 + i * 3, 0.1 + j * 4.4, 2.8, 4.2]], P.mirrorGlass, [0, 0, Z1], '+z', 0.12, { mat: 'glass' });
    boxes(b, [[ex - 6.6, ex - 6.0, 0, 16.6, Z1, Z1 + 1.0], [ex + 6.0, ex + 6.6, 0, 16.6, Z1, Z1 + 1.0], [ex - 6.6, ex + 6.6, 13.4, 16.6, Z1, Z1 + 1.0]], P.cladRed);
    strokes(b, 11, 2.6, P.windowLit, [ex, 13.7, Z1 + 1.0], '+z', 'mallname', { off: 0.05 });
    flats(b, [-1.5, 0, 1.5].map((x): [number, number, number, number] => [x, 0.1, 1.3, 2.6]), P.windowLit, [ex, 0, Z1], '+z', 0.16);
    boxes(b, [[ex - 6, ex + 6, 4.2, 4.6, Z1, 16.4]], P.steel);
    boxes(b, [[ex - 5.6, ex - 5.3, 0, 4.2, 15.6, 15.9], [ex + 5.3, ex + 5.6, 0, 4.2, 15.6, 15.9]], P.steel);
    // the metal detector, the guard and his table
    boxes(b, [[ex - 0.7, ex - 0.5, 0.05, 2.3, 13.6, 14.2], [ex + 0.5, ex + 0.7, 0.05, 2.3, 13.6, 14.2], [ex - 0.7, ex + 0.7, 2.3, 2.6, 13.6, 14.2]], P.cladGrey);
    b.loose(() => boxes(b, [[ex + 1.1, ex + 2.3, 0.05, 0.9, 13.6, 14.2]], P.cladWhite));
    person(b, [ex + 1.7, 0.05, 13.2], P.norenIndigo, { head: P.norenIndigo, top: P.distemperBlue });

    // ---- the ground floor: shopfronts, half of them papered over under blank boards
    const cols = [P.hoardingRed, P.cladBlue, P.hoardingYellow, P.cladGreen, P.black];
    let c = 0;
    const units: number[] = [];
    for (let i = 0; i < 8; i++) units.push(-31 + i * 4.1);
    units.forEach((x, i) => {
      const open = i % 2 === 1 || i === 6;
      if (x > ex - 7.5) return;
      if (open) flats(b, [[0, 0.3, 3.7, 3.1]], P.glass, [x, 0, Z1], '+z', 0.05, { mat: 'glass' });
      else flats(b, [[0, 0.3, 3.7, 3.1]], P.jurakuWall, [x, 0, Z1], '+z', 0.05);
      flats(b, [[0, 3.5, 3.7, 1.1]], open ? cols[c % 5] : P.cladWhite, [x, 0, Z1], '+z', 0.08);
      if (open) strokes(b, 3, 0.9, P.windowLit, [x, 3.6, Z1], '+z', 'u' + c++, { off: 0.11 });
      else flats(b, [[0.4, 1.3, 1.3, 0.8]], P.hoardingYellow, [x, 0, Z1], '+z', 0.08);
    });
    // brand panels on the cladding: two let, three blank
    [[-10.4, 6, 4.6, 2.4], [-4.4, 6, 4.6, 2.4], [-10.4, 9.2, 4.6, 2.4], [-4.4, 9.2, 4.6, 2.4]].forEach(([x, y, w, h], i) => {
      flats(b, [[0, 0, w, h]], [P.cladBlue, P.cladWhite, P.cladWhite, P.hoardingRed][i], [x, y, Z1], '+z', 0.08);
      if (i === 0 || i === 3) strokes(b, w * 0.8, h * 0.8, P.windowLit, [x, y + 0.3, Z1], '+z', 'br' + i, { off: 0.12 });
    });

    // ---- the LED screen: shapes of light
    boxes(b, [[-30, -14, 5.6, 13.8, Z1, Z1 + 0.4]], P.black);
    const led = (r: [number, number, number, number][], k: number, off: number) => flats(b, r, k, [-22, 5.9, Z1 + 0.4], '+z', off, { glow: true });
    led([[0, 0, 15.4, 7.6]], P.neonBlue, 0.02);
    led([[-4.6, 0.6, 4.6, 6.4]], P.windowLit, 0.04);
    led([[-4.6, 1.4, 2.6, 3.0]], P.neonRed, 0.06);
    mesh(b, [-1, 0, 0.05, 7.7, 0, 0.05, 7.7, 5.6, 0.05], P.neonRed, [-22, 5.9, Z1 + 0.4], '+z', { glow: true });
    led([[2.6, 5.9, 7.6, 0.45], [1.2, 5.0, 4.8, 0.4]], TUBE, 0.06);

    // ---- the roof: parapet, multiplex, food-court terrace, plant
    const rim: Pt[] = [[X0, Z0], [X0, Z1], ...curve, [X1, Z0], [X0, Z0]];
    ribbon(b, rim, H, 1.0, lite);
    ribbon(b, rim.slice().reverse(), H, 1.0, tint(acp, -0.04));
    floors(b, [[X0 + 0.3, cx, Z0 + 0.3, Z1 - 0.3], [cx, X1 - 0.3, Z0 + 0.3, cz]], H + 0.03, P.concrete);
    bx(b, -30, 2, H, 23.5, -23, 4, P.cladGrey);
    boxes(b, [[-30.2, 2.2, 21.4, 22.4, 3.8, 4.2], [-30.2, 2.2, 21.4, 22.4, -23.2, -22.8], [1.8, 2.2, 21.4, 22.4, -23, 4]], P.cladRed);
    const four: [number, number, number, number][] = [0, 1, 2, 3].map((i): [number, number, number, number] => [-26 + i * 3.4, 16.8, 2.6, 3.6]);
    flats(b, four, P.cladYellow, [0, 0, 4], '+z', 0.05);
    flats(b, four.map(([x, y, w, h]): [number, number, number, number] => [x, y + 0.3, w - 0.6, h - 1.4]), P.cladBlue, [0, 0, 4], '+z', 0.08);
    strokes(b, 13, 2.8, P.neonRed, [-5.6, 17.4, 4], '+z', 'plex', { off: 0.06 });
    const uc = [P.hoardingRed, P.cladYellow, P.white];
    for (let i = 0; i < 7; i++) {
      const x = 7 + (i % 4) * 5.2, z = i < 4 ? 6.4 : 1.4;
      if (Math.hypot(Math.max(0, x - cx), Math.max(0, z - cz)) > R - 1.6) continue;
      b.loose(() => {
        b.cyl(0.05, 2.3, P.steel, { at: [x, H, z], segs: 4, ...Q });
        b.cone(1.5, 0.6, uc[i % 3], { at: [x, H + 2.0, z], segs: 8, ...Q });
        b.cyl(0.6, 0.06, P.cladWhite, { at: [x, H + 0.72, z], segs: 8, ...Q });
      });
      if (i % 2) person(b, [x + 0.9, H, z + 0.3], uc[(i + 1) % 3], { sit: true, head: P.oakDark });
    }
    // the kitchens and stair of the food court behind its terrace, glazed to the front
    bx(b, 6, 27, H, H + 4, -14, -3, P.cladWhite);
    for (let i = 0; i < 7; i++) flats(b, [[7.7 + i * 2.95, H + 0.4, 2.7, 2.6]], P.glass, [0, 0, -3], '+z', 0.04, { mat: 'glass' });
    flats(b, [[16.5, H + 3.2, 20, 0.6]], P.cladYellow, [0, 0, -3], '+z', 0.05);
    b.light([14, H + 0.03, 3], 6, 0xfff0d0);
    b.light([22, H + 0.03, 0], 6, 0xfff0d0);
    boxes(b, [0, 1, 2, 3].map((i): Box6 => [8 + i * 4.6, 11.4 + i * 4.6, H, H + 2.2, -22, -17]), P.giSheet);
    floors(b, [0, 1, 2, 3].map((i): [number, number, number, number] => [8.5 + i * 4.6, 10.9 + i * 4.6, -21.4, -17.6]), H + 2.22, P.concreteDark);
    boxes(b, [[-24, -21, 23.5, 25, -18, -14], [-14, -11, 23.5, 25, -18, -14], [-28, 0, 23.5, 24.1, -8, -7]], P.giSheet);

    // ---- sides and back: a printed hoarding, exits, loading doors, cooler boxes
    flats(b, [[0, 6, 14, 6.5]], P.hoardingYellow, [X0, 0, 0], '-x', 0.1);
    diamonds(b, [[-3.6, 9.2, 5, 5]], P.hoardingRed, [X0, 0, 0], '-x', 0.12);
    strokes(b, 7, 3, P.black, [X0, 8, 2.6], '-x', 'side', { off: 0.12 });
    flats(b, [[0, 6, 14, 6.5]], P.cladBlue, [X1, 0, -13], '+x', 0.1);
    diamonds(b, [[3.6, 9.2, 5, 5]], P.white, [X1, 0, -13], '+x', 0.12);
    strokes(b, 7, 3, P.white, [X1, 8, -11], '+x', 'side2', { off: 0.12 });
    for (const x of [-26, -20, -14]) flats(b, [[-x, 0.1, 4.4, 4.0]], P.steel, [0, 0, Z0], '-z', 0.04);
    for (const x of [-4, 14, 24]) flats(b, [[-x, 0.1, 1.4, 2.3]], P.cladRed, [0, 0, Z0], '-z', 0.04);
    flats(b, [-24, -12, 0, 12, 24].flatMap((x): [number, number, number, number][] => [[x, 6.4, 3, 1.4], [x, 11.4, 3, 1.4]]), P.windowDark, [0, 0, Z0], '-z', 0.04);
    for (const x of [4, 7, 10]) acUnit(b, [x, 6.4, Z0], '-z');
    boxes(b, [[-34.8, -33.4, 0.05, 2.4, -20, -15]], P.cladGreen);
    boxes(b, [[-12, -8, 0.05, 1.4, -28.2, -26.6]], P.cladGreen);

    // ---- the ramp to the basement, under a low roof that falls to the back
    const rx0 = 30.2, rx1 = 35.8;
    for (const x of [rx0, rx1 - 0.25]) b.extrude([[-13, 0], [-13, 3.4], [20, 0.5], [20, 0]], 0.25, P.concrete, { at: [x + 0.125, 0, 0], rotY: Math.PI / 2, ...Q });
    mesh(b, [rx0, 3.45, 13.2, rx1, 3.45, 13.2, rx1, 0.5, -20, rx0, 3.45, 13.2, rx1, 0.5, -20, rx0, 0.5, -20], P.giSheet);
    boxes(b, [[rx0, rx1, 0, 0.5, -20.2, -20]], P.concrete);
    flats(b, [[33, 0.03, 5.1, 3.0]], 0x2a2a2c, [0, 0, 12.2], '+z', 0);
    boxes(b, [[rx0, rx1, 2.6, 3.5, 13.0, 13.25]], P.hoardingYellow);
    flats(b, [0, 1, 2, 3, 4].map((i): [number, number, number, number] => [30.9 + i * 1.05, 2.6, 0.5, 0.25]), P.black, [0, 0, 13.25], '+z', 0.02);
    boxes(b, [[34.2, 34.6, 0.03, 1.1, 14.6, 15]], P.hoardingYellow);
    b.beam([34.4, 1.0, 14.8], [30.8, 1.0, 14.8], 0.1, 0.1, P.white, Q);

    // ---- the car park, and the road's own trade at its edge
    const cc = [P.white, P.steel, P.cladRed, P.white, P.cladGrey, P.cladBlue, P.white];
    [0, 1, 3, 4, 7, 9, 10].forEach((k, i) => car(b, 'modern', cc[i], [-30.6 + k * 2.8, 0.03, 18.6], i % 3 ? 0 : Math.PI));
    car(b, 'modern', P.white, [33, 0.03, 19.5], Math.PI);
    autoRickshaw(b, [10, 0.03, 26.4], Math.PI / 2);
    autoRickshaw(b, [14, 0.03, 26.4], Math.PI / 2);
    boxes(b, [[-36.4, -8, 0, 0.6, 28.2, 28.6], [18, 29, 0, 0.6, 28.2, 28.6]], P.concrete);
    for (const x of [-20, -12, 20, 26]) b.lasting(() => { b.cyl(0.07, 1.8, P.bark, { at: [x, 0, 27.4], segs: 4, ...Q }); b.blob(0.95, P.leaf, { at: [x, 2.4, 27.4], detail: 0, ...Q }); });
    // the tall sign by the road
    boxes(b, [[-34.8, -34.4, 0, 14, 25.6, 26], [-30.6, -30.2, 0, 14, 25.6, 26]], P.steel);
    boxes(b, [[-35.2, -29.8, 6, 14.4, 25.5, 26.1]], P.cladWhite);
    for (const [f, z] of [['+z', 26.1], ['-z', 25.5]] as const) {
      const m = f === '+z' ? 1 : -1;
      flats(b, [[-32.5 * m, 11.9, 5, 2.2]], P.cladRed, [0, 0, z], f, 0.02);
      flats(b, [[-32.5 * m, 9.1, 5, 2.4]], P.cladBlue, [0, 0, z], f, 0.02);
      strokes(b, 4.4, 1.6, P.windowLit, [-32.5, 12.2, z], f, 'py', { off: 0.05 });
      strokes(b, 4.4, 1.6, P.windowLit, [-32.5, 9.5, z], f, 'pz', { off: 0.05 });
    }
    for (const [x, z] of [[2, 14.6], [9.6, 15.2], [10.4, 15.2], [12.6, 25], [-16, 15]]) person(b, [x, 0.05, z], [P.cladBlue, P.sindoor, P.white, P.steel, P.saffron][Math.abs(Math.round(x)) % 5], { head: P.oakDark, top: [P.white, P.hoardingYellow][Math.abs(Math.round(x)) % 2] });
    // night: cold white under the canopy, blue from the screen, pools in the car park
    b.light([ex, 0.05, 15], 7, 0xe9f4ff);
    b.light([-22, 0.05, 16], 11, 0x86b8ff);
    b.light([22, 0.05, 13], 7, 0xfff0d8);
    b.light([33, 0.05, 15], 4, 0xe9f4ff);
    for (const x of [-6, 26]) {
      b.cyl(0.09, 8, P.steel, { at: [x, 0, 23], segs: 5, ...Q });
      boxes(b, [[x - 0.9, x + 0.9, 8, 8.12, 22.8, 23.2]], TUBE, { glow: true });
      b.light([x, 0.05, 23], 8, 0xe9f4ff);
    }

    b.collider(X1 - X0, Z1 - Z0, { at: [(X0 + X1) / 2, 0, (Z0 + Z1) / 2] });
    b.collider(rx1 - rx0, 33, { at: [33, 0, -3.5] });
  },
};
