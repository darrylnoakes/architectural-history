import { P, car, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { boxes, patch, quad, soup, wallRects, washing, windows, clothesPost, type BoxSpec, type Rect } from './shared';

const TW = 3.05; // ten feet wide
const TL = 12.2; // forty feet long
const LIFT = 0.6; // on blocks
const BODY = 2.45;
const Z1 = 4.6; // the hitch end, toward the street
const Z0 = Z1 - TL;

/** One mobile home centred on x, hitch end toward +Z, door and awning on the +X side when `side` is 1. */
function mobileHome(b: Builder, x: number, side: 1 | -1, o: { colour: number; skin: number; awning: number; antenna: boolean }): void {
  const zc = (Z0 + Z1) / 2;
  const top = LIFT + BODY;
  // skirting hiding the blocks and wheels, then the body: a coloured lower band, ribbed aluminium above
  b.box(TW - 0.1, LIFT, TL - 0.1, tint(o.skin, -0.12), { at: [x, 0, zc] });
  b.box(TW, BODY, TL, o.skin, { at: [x, LIFT, zc] });
  b.box(TW + 0.02, 1.0, TL + 0.02, o.colour, { at: [x, LIFT + 0.05, zc] });
  b.vault(TW, TL, tint(o.skin, 0.04), { at: [x, top, zc], squash: 0.16, segs: 8 });
  b.box(TW + 0.06, 0.06, TL + 0.06, P.stainless, { at: [x, LIFT + 1.05, zc] }); // the chrome trim line
  // the ribs of the siding, as fine dark lines on both long sides and the ends
  const ribs: Rect[] = [];
  for (let y = LIFT + 1.25; y < top - 0.1; y += 0.22) ribs.push([0, y, TL - 0.1, 0.035]);
  const ribsEnd: Rect[] = [];
  for (let y = LIFT + 1.25; y < top - 0.1; y += 0.22) ribsEnd.push([0, y, TW - 0.1, 0.035]);
  for (const s of [-1, 1]) wallRects(b, ribs, tint(o.skin, -0.14), [x + (s * TW) / 2, 0, zc], s > 0 ? '+x' : '-x', 0.015);
  wallRects(b, ribsEnd, tint(o.skin, -0.14), [x, 0, Z0], '-z', 0.015);
  // windows: a big picture window across the living room at the hitch end, smaller ones down the sides
  const frame = P.aluminium;
  windows(b, [x, 0, Z1], '+z', [[0, LIFT + 1.0, TW - 0.7, 1.0]], { frame, bars: [3, 1], border: 0.06, push: 0.04 });
  windows(b, [x, 0, Z0], '-z', [[0, LIFT + 1.3, 0.9, 0.7]], { frame, bars: [1, 3], border: 0.05, push: 0.04 });
  const doorZ = Z1 - 4.4;
  const dz = (z: number) => side * (zc - z); // u along the door side for a given z
  const sideWins: Rect[] = [[dz(Z1 - 1.6), LIFT + 1.1, 1.4, 0.85], [dz(Z1 - 6.6), LIFT + 1.2, 0.9, 0.7], [dz(Z1 - 9.0), LIFT + 1.2, 1.2, 0.75], [dz(Z1 - 11.0), LIFT + 1.4, 0.5, 0.5]];
  windows(b, [x + (side * TW) / 2, 0, zc], side > 0 ? '+x' : '-x', sideWins, { frame, bars: [1, 3], border: 0.05, push: 0.04 });
  const otherWins: Rect[] = [[-dz(Z1 - 1.6), LIFT + 1.1, 1.4, 0.85], [-dz(Z1 - 5.0), LIFT + 1.2, 1.0, 0.75], [-dz(Z1 - 8.0), LIFT + 1.2, 1.0, 0.75], [-dz(Z1 - 10.6), LIFT + 1.2, 1.0, 0.75]];
  windows(b, [x - (side * TW) / 2, 0, zc], side > 0 ? '-x' : '+x', otherWins, { frame, bars: [1, 3], border: 0.05, push: 0.04 });
  // the door with its little window, and a steel step
  b.panel(0.75, 1.9, tint(o.skin, -0.05), { at: [x + (side * TW) / 2, LIFT + 0.05, doorZ], facing: side > 0 ? '+x' : '-x', depth: 0.05 });
  b.panel(0.4, 0.4, P.windowDark, { at: [x + (side * TW) / 2, LIFT + 1.3, doorZ], facing: side > 0 ? '+x' : '-x', depth: 0.07 });
  b.stairs(0.9, LIFT, 0.75, 3, P.steel, { at: [x + side * (TW / 2 + 0.38), 0, doorZ], rotY: side > 0 ? -Math.PI / 2 : Math.PI / 2 });
  // the awning: striped aluminium on slim posts along the door side
  const aw = 2.3;
  const aL = 5.4;
  const az = doorZ + 0.6;
  const ax0 = x + side * (TW / 2);
  const ax1 = x + side * (TW / 2 + aw);
  const y0 = top - 0.15;
  const y1 = top - 0.55;
  const stripes: number[] = [];
  const plain: number[] = [];
  const n = 9;
  for (let k = 0; k < n; k++) {
    const za = az - aL / 2 + (aL * k) / n;
    const zb = az - aL / 2 + (aL * (k + 1)) / n;
    quad(k % 2 ? stripes : plain, [ax0, y0, za], [ax0, y0, zb], [ax1, y1, zb], [ax1, y1, za]);
  }
  b.loose(() => {
    soup(b, stripes, o.awning);
    soup(b, plain, P.white);
    boxes(b, [[ax1, y1 - 0.18, az, 0.04, 0.18, aL]], o.awning);
    boxes(b, [[ax1 - side * 0.05, 0, az - aL / 2 + 0.1, 0.06, y1, 0.06], [ax1 - side * 0.05, 0, az + aL / 2 - 0.1, 0.06, y1, 0.06]], P.aluminium);
  });
  patch(b, aw, aL, P.concrete, [x + side * (TW / 2 + aw / 2), az], 0.06);
  // the hitch: an A-frame tongue on a jack, two bottles of bottled gas on it
  b.beam([x - 0.9, LIFT * 0.6, Z1], [x, LIFT * 0.6, Z1 + 1.3], 0.1, 0.12, P.iron);
  b.beam([x + 0.9, LIFT * 0.6, Z1], [x, LIFT * 0.6, Z1 + 1.3], 0.1, 0.12, P.iron);
  b.cyl(0.05, LIFT * 0.6, P.iron, { at: [x, 0, Z1 + 1.2], segs: 5 });
  b.loose(() => {
    for (const s of [-1, 1]) b.cyl(0.18, 1.0, P.white, { at: [x + s * 0.3, LIFT * 0.6, Z1 + 0.45], segs: 8 });
  });
  // a vent stack and, on some, a television aerial on a mast
  b.cyl(0.07, 0.5, P.aluminium, { at: [x - side * 0.6, top + 0.15, Z0 + 3.0], segs: 6 });
  if (o.antenna) {
    const ay = top + 0.2;
    const azz = Z0 + 1.0;
    b.cyl(0.03, 2.4, P.aluminium, { at: [x - side * 0.9, ay - 0.6, azz], segs: 4 });
    for (let k = 0; k < 4; k++) b.box(1.2 - k * 0.2, 0.025, 0.025, P.aluminium, { at: [x - side * 0.9, ay + 1.3 + k * 0.18, azz] });
    b.box(0.025, 0.025, 0.9, P.aluminium, { at: [x - side * 0.9, ay + 1.5, azz] });
  }
  b.collider(TW, TL + 1.3, { at: [x, 0, zc + 0.65] });
}

export const trailerCourt: BuildingDef = {
  id: 'trailer-court',
  name: 'Trailer court',
  style: 'Factory-built housing',
  date: 'c. 1955',
  summary:
    'After the war there were more families than houses, and the cheapest home a steelworker or a young couple could buy was built in a factory. Trailers made to be towed behind a car were growing into mobile homes: in the mid 1950s makers began to build them ten feet wide, too wide to tow except as an oversized load, and they came to a lot to stay. ' +
    'Each one arrived on its own wheels, was set on concrete blocks, and had its wheels hidden behind skirting; the owner added an aluminium awning, a step and a pair of gas bottles. ' +
    'The trailer court rented the ground, ran the water and power, and put up a row of mailboxes and a sign. Many towns zoned them out, so they gathered on cheap land at the edge, by the highway or the railroad.',
  materials: ['ribbed aluminium sheet', 'steel chassis', 'concrete blocks', 'aluminium awnings'],
  lookFor: [
    { label: 'Ten-wide mobile home', note: 'Ten feet (about three metres) wide and some forty feet long, built in a factory and delivered on its own wheels.', at: [-10.2, 3.6, Z1 + 0.1] },
    { label: 'Skirting', note: 'A panel round the bottom hides the blocks and wheels and makes the home look as if it had foundations.', at: [-3.9 + TW / 2 + 0.05, 0.35, -5.5] },
    { label: 'Aluminium awning', note: 'Striped awnings over the door made a shaded outdoor room on the concrete pad.', at: [2.4 + TW / 2 + 1.2, 2.6, -0.5] },
    { label: 'Gas bottles', note: 'Bottled gas for cooking and heating, fixed on the tow bar at the front.', at: [8.7, 1.6, Z1 + 0.5] },
    { label: 'Mailboxes and sign', note: 'A row of mailboxes at the entrance and a sign for passing drivers.', at: [-4.5, 1.5, 6.9] },
  ],
  build(b) {
    const hero = b.variant === 0;
    const colours = [mix(P.copperGreen, P.cladBlue, 0.25), P.pinkWash, P.cladYellow, mix(P.cladBlue, P.white, 0.35), P.cladGreen, P.cladRed];
    const awnings = [P.cladGreen, P.cladRed, P.cladBlue, P.cladYellow];
    const four = hero || b.chance(0.6);
    const xs = four ? [-10.2, -3.9, 2.4, 8.7] : [-9.6, -1.0, 7.6];

    // the ground: grass, a gravel lane along the front, gravel standings between the homes
    patch(b, 25.6, 15.6, mix(P.grass, P.grassDry, 0.35), [0, 0], 0.03);
    patch(b, 25.6, 2.2, P.gravel, [0, 6.6], 0.05);
    xs.forEach((x, i) => {
      const side = 1 as const;
      mobileHome(b, x, side, { colour: colours[(i * 5 + b.variant) % colours.length], skin: P.aluminiumSiding, awning: awnings[(i + b.variant) % awnings.length], antenna: i % 2 === 0 });
    });

    // mailboxes on a plank, the court's sign on two posts, a lamp
    const mb: BoxSpec[] = [];
    for (let k = 0; k < xs.length; k++) mb.push([-6.0 + k * 0.5, 1.05, 6.9, 0.4, 0.3, 0.5]);
    boxes(b, [[-6.0 + (xs.length - 1) * 0.25, 0.95, 6.9, xs.length * 0.5 + 0.2, 0.08, 0.6]], P.oak);
    boxes(b, [[-6.4, 0, 6.9, 0.1, 0.95, 0.1], [-6.0 + (xs.length - 1) * 0.5 + 0.4, 0, 6.9, 0.1, 0.95, 0.1]], P.oak);
    boxes(b, mb, P.aluminium);
    b.box(0.32, 0.03, 0.35, P.doorBlack, { at: [-6.0, 1.36, 6.9] });
    const sx = hero ? 11.2 : -11.2;
    boxes(b, [[sx - 1.0, 0, 7.2, 0.14, 3.0, 0.14], [sx + 1.0, 0, 7.2, 0.14, 3.0, 0.14]], P.white);
    b.box(2.6, 1.1, 0.12, P.cladRed, { at: [sx, 1.8, 7.2] });
    b.panel(2.2, 0.35, P.white, { at: [sx, 2.4, 7.27], facing: '+z', depth: 0.03 });
    b.panel(2.2, 0.25, P.cladYellow, { at: [sx, 1.95, 7.27], facing: '+z', depth: 0.03 });
    b.extrude([[-0.5, 0], [0.3, 0], [0.3, -0.2], [0.75, 0.15], [0.3, 0.5], [0.3, 0.3], [-0.5, 0.3]], 0.1, P.cladYellow, { at: [sx, 3.0, 7.2] });
    // life on the lots: a picnic table, lawn chairs, a washing line, a parked car
    const tx = four ? 0 : -4.3;
    b.loose(() => {
      boxes(b, [[tx, 0.7, -4.6, 0.8, 0.06, 1.8], [tx - 0.6, 0.42, -4.6, 0.3, 0.05, 1.8], [tx + 0.6, 0.42, -4.6, 0.3, 0.05, 1.8]], P.oak);
      boxes(b, [[tx, 0, -3.9, 1.4, 0.7, 0.08], [tx, 0, -5.3, 1.4, 0.7, 0.08]], P.oakDark);
    });
    b.loose(() => {
      for (const [cx, cz] of [[xs[2] + 2.8, -0.6], [xs[0] + 3.2, 0.4]] as const) {
        b.box(0.55, 0.06, 0.55, P.cladGreen, { at: [cx, 0.4, cz] });
        b.box(0.55, 0.6, 0.06, P.cladGreen, { at: [cx, 0.45, cz - 0.28] });
        boxes(b, [[cx - 0.25, 0, cz, 0.03, 0.42, 0.5], [cx + 0.25, 0, cz, 0.03, 0.42, 0.5]], P.aluminium);
      }
    });
    clothesPost(b, xs[0] + 1.9, -6.8, P.aluminium, 1.9);
    clothesPost(b, xs[0] + 1.9, -3.4, P.aluminium, 1.9);
    washing(b, [xs[0] + 1.9, 1.85, -6.8], [xs[0] + 1.9, 1.85, -3.4], 4);
    car(b, 'sixties', b.pick([P.cladBlue, mix(P.copperGreen, P.white, 0.3), P.cream, P.cladRed]), [xs[1] + TW / 2 + 1.6, 0, 5.6], 0);
  },
};
