import { P, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { HX, PLAT, TRACKS, americanLoco, baggageCart, lowPlatform, tracks, wallRects, woodCoach } from './shared';

const X0 = -11; // the depot runs from here...
const X1 = 9; // ...to here
const ZB = -3.0; // track side (the back of the platform)
const ZF = 3.4; // street side
const FL = PLAT.y; // floor level, the same as the platform
const E = 4.7; // eaves (wall plate)
const RISE = 2.3;
const OV = 1.8; // the roof reaches this far out all round
const XF = 2.6; // the freight room runs from here to the east end

type Rect = [number, number, number, number];

/** Vertical battens over the board joints of one wall, `w` wide, as one mesh. */
function battens(b: Builder, w: number, h: number, at: [number, number, number], facing: '+z' | '-z' | '+x' | '-x', color: number): void {
  const rects: Rect[] = [];
  const n = Math.round(w / 0.42);
  for (let i = 0; i <= n; i++) rects.push([-w / 2 + (i * w) / n, at[1], 0.09, h]);
  wallRects(b, rects, color, [at[0], 0, at[2]], facing, 0.03);
}

/** A big sawn bracket under the eaves: a post against the wall, an arm under the roof and a brace. */
function bracket(b: Builder, x: number, z: number, out: number, along: 'x' | 'z', color: number): void {
  const reach = 1.45;
  const yRoof = E - (reach * RISE) / ((ZF - ZB) / 2) - 0.05;
  const p = (d: number, y: number): [number, number, number] => (along === 'z' ? [x, y, z + out * d] : [x + out * d, y, z]);
  b.beam(p(0.06, E - 1.3), p(0.06, E - 0.05), 0.14, 0.14, color);
  b.beam(p(0.06, E - 0.12), p(reach, yRoof), 0.14, 0.16, color);
  b.beam(p(0.06, E - 1.2), p(reach * 0.75, yRoof + 0.18), 0.12, 0.14, color);
}

export const railroadDepot: BuildingDef = {
  id: 'railroad-depot',
  name: 'Railroad depot',
  style: 'Board-and-batten "combination" depot',
  date: '1855',
  summary:
    'The railroad came to the valley in 1855, when the Lehigh Valley Railroad opened its line along the river from Easton to Allentown and Mauch Chunk, and within a few years it was taking the coal trade from the canal. ' +
    'A town of this size got a combination depot: one wooden building with a waiting room for passengers, an office for the station agent, who sold the tickets and handled the freight, and a freight room with wide sliding doors. ' +
    'The walls are upright boards with battens over the joints, quick to put up from sawmill lumber in the carpenter’s manner the pattern books of Andrew Jackson Downing had made popular, and the roof reaches far out on big brackets to shelter people on the low platform.',
  materials: ['sawn pine boards and battens', 'wood shingles', 'fieldstone footings', 'plank platform'],
  modelledOn: 'The combination depots of the Pennsylvania railroads of the 1850s, in general terms; no single depot is copied',
  lookFor: [
    { label: 'Board-and-batten walls', note: 'Wide boards set upright, with narrow battens nailed over the cracks between them: cheap, quick and weathertight.', at: [X0 + 3.0, 2.2, ZF + 0.2] },
    { label: 'Bracketed eaves', note: 'The roof overhangs more than two metres on every side, held up by big sawn brackets, so passengers and freight stay dry.', at: [X0 + 6.2, E - 0.4, ZB - 1.4] },
    { label: 'Agent’s bay window', note: 'The station agent’s office pushes out towards the track so that he can watch the line both ways for trains.', at: [-3.0, 2.3, ZB - 1.1] },
    { label: 'Freight room', note: 'Wide sliding doors on both sides: goods come off the cars on the track side and go out to wagons from the raised dock on the street.', at: [(XF + X1) / 2, 2.0, ZF + 1.3] },
    { label: '4-4-0 locomotive', note: 'The “American” type: four small guiding wheels in front, four big driving wheels, a balloon stack to catch the sparks of the wood fire, and a cowcatcher. The first passenger engines here burned wood, though the coal engines already burned anthracite.', at: [-16.0, 4.0, TRACKS[0] + 1.5] },
  ],
  build(b) {
    const wall = b.pick([mix(P.clapboardBuff, P.ochreWash, 0.3), mix(P.clapboardBuff, P.barnRed, 0.25), mix(P.clapboardBuff, P.oak, 0.25)]);
    const batten = tint(wall, -0.12);
    const trim = mix(P.oakDark, P.doorRed, 0.25);
    const roof = P.cedarShake;
    const L = X1 - X0;
    const D = ZF - ZB;
    const xc = (X0 + X1) / 2;
    const zc = (ZF + ZB) / 2;
    const plank = mix(P.oak, P.oakSilver, 0.45);

    // the yard on the street side: beaten earth and gravel
    b.box(HX * 2, 0.04, 12 - ZF + 0.6, mix(P.gravel, P.earth, 0.45), { at: [0, 0, (12 + ZF - 0.6) / 2], jitter: false });

    // ------------------------------------------------ platform and tracks
    lowPlatform(b, -HX, HX, plank, tint(plank, -0.15));
    // the platform carried round the ends of the depot
    for (const s of [-1, 1]) {
      const x = s > 0 ? (X1 + HX) / 2 : (X0 - HX) / 2;
      const w = s > 0 ? HX - X1 : X0 + HX;
      b.box(w, FL, D, plank, { at: [x, 0, zc], jitter: false });
    }
    b.deck(HX * 2, D, FL, { at: [0, 0, zc] });
    tracks(b);

    // ------------------------------------------------ the depot
    b.box(L + 0.3, FL, D + 0.3, P.fieldstone, { at: [xc, 0, zc] });
    b.box(L, E - FL, D, wall, { at: [xc, FL, zc] });
    b.box(L + 0.12, 0.25, D + 0.12, trim, { at: [xc, E - 0.25, zc], jitter: false });
    b.box(L + 0.12, 0.2, D + 0.12, trim, { at: [xc, FL, zc], jitter: false });
    b.collider(L, D, { at: [xc, 0, zc] });
    for (const [z, f] of [[ZF, '+z'], [ZB, '-z']] as const) battens(b, L, E - FL - 0.45, [xc, FL + 0.2, z], f, batten);
    for (const s of [-1, 1]) battens(b, D, E - FL - 0.45, [s > 0 ? X1 : X0, FL + 0.2, zc], s > 0 ? '+x' : '-x', batten);
    b.gable(L, D, RISE, roof, { at: [xc, E, zc], ridge: 'x', overhang: OV, wall });
    b.box(L + OV * 2, 0.14, 0.4, tint(roof, -0.15), { at: [xc, E + RISE + 0.1, zc], jitter: false }); // ridge board
    // bargeboards on the gables
    b.sym((s) => {
      const x = s > 0 ? X1 + OV - 0.02 : X0 - OV + 0.02;
      const half = D / 2 + OV;
      const drop = (OV * RISE) / (D / 2);
      for (const e of [-1, 1]) b.beam([x, E - drop - 0.12, zc + e * half], [x, E + RISE - 0.12, zc], 0.08, 0.32, trim, { jitter: false });
    });
    b.chimney(0.55, 1.5, 0.55, P.brickRed, { at: [X0 + 4.5, E + RISE - 0.6, zc] });
    b.chimney(0.55, 1.5, 0.55, P.brickRed, { at: [XF - 1.6, E + RISE - 0.6, zc] });
    // brackets round all four sides
    for (let x = X0 + 0.6; x <= X1 - 0.5; x += 2.2) {
      bracket(b, x, ZF, 1, 'z', trim);
      bracket(b, x, ZB, -1, 'z', trim);
    }
    for (const z of [ZB + 1.2, zc, ZF - 1.2]) {
      bracket(b, X0, z, -1, 'x', trim);
      bracket(b, X1, z, 1, 'x', trim);
    }

    // windows (two-over-two sash) and doors of the passenger end, both sides
    const sash = { frame: trim, bars: [2, 2] as [number, number], border: 0.09 };
    for (const [z, f] of [[ZF, '+z'], [ZB, '-z']] as const) {
      for (const x of [X0 + 1.4, X0 + 4.6]) b.window(1.0, 1.9, { at: [x, FL + 0.95, z], facing: f, ...sash });
      b.panel(1.1, 2.3, P.doorGreen, { at: [X0 + 3.0, FL, z], facing: f });
      b.window(1.1, 0.4, { at: [X0 + 3.0, FL + 2.35, z], facing: f, frame: trim, bars: [3, 1], border: 0.06 });
      b.panel(1.0, 2.3, P.doorGreen, { at: [XF - 1.0, FL, z], facing: f });
      // the freight room's big sliding door on its rail
      b.panel(2.6, 2.7, tint(wall, -0.2), { at: [(XF + X1) / 2, FL, z], facing: f, depth: 0.1 });
      b.panel(3.0, 0.12, P.iron, { at: [(XF + X1) / 2 + 0.6, FL + 2.75, z], facing: f, depth: 0.12 });
      b.panel(0.12, 2.5, trim, { at: [(XF + X1) / 2, FL + 0.1, z], facing: f, depth: 0.14 });
    }
    for (const s of [-1, 1]) b.window(0.9, 1.8, { at: [s > 0 ? X1 : X0, FL + 1.0, zc], facing: s > 0 ? '+x' : '-x', ...sash });
    // the station name board on the west gable
    b.panel(3.4, 0.6, P.white, { at: [X0, E + 0.2, zc], facing: '-x', depth: 0.08 });
    b.panel(2.8, 0.18, P.black, { at: [X0, E + 0.41, zc], facing: '-x', depth: 0.1 });
    // the agent's bay window, looking up and down the line
    const bx = -3.0;
    const bd = 1.0;
    b.box(2.6, E - FL - 0.9, bd, wall, { at: [bx, FL, ZB - bd / 2] });
    b.box(2.8, 0.2, bd + 0.15, trim, { at: [bx, E - 0.9, ZB - bd / 2], jitter: false });
    b.box(2.8, 0.15, bd + 0.15, trim, { at: [bx, FL, ZB - bd / 2], jitter: false });
    b.window(1.8, 1.8, { at: [bx, FL + 0.9, ZB - bd], facing: '-z', frame: trim, bars: [3, 2], border: 0.08 });
    b.sym((s) => b.window(0.7, 1.8, { at: [bx + s * 1.3, FL + 0.9, ZB - bd / 2], facing: s > 0 ? '+x' : '-x', frame: trim, bars: [1, 2], border: 0.07 }));

    // the freight dock on the street side, at wagon-bed height, with steps and its goods
    const dockY = 1.1;
    b.box(X1 - XF + 2.0, dockY, 2.4, plank, { at: [(XF + X1) / 2 + 1.0, 0, ZF + 1.2] });
    b.deck(X1 - XF + 2.0, 2.4, dockY, { at: [(XF + X1) / 2 + 1.0, 0, ZF + 1.2] });
    b.stairs(1.2, dockY, 1.4, 4, plank, { at: [XF - 0.8, 0, ZF + 1.2], rotY: -Math.PI / 2 });
    b.loose(() => {
      for (const [x, zz] of [[X1 + 0.5, ZF + 0.6], [X1 + 0.5, ZF + 1.3], [X1 - 0.3, ZF + 1.8]]) b.cyl(0.32, 0.85, mix(P.oak, P.cedar, 0.4), { at: [x, dockY, zz], segs: 8 });
      b.box(1.0, 0.7, 0.8, P.oak, { at: [XF + 1.2, dockY, ZF + 1.4] });
    });
    // a hitching rail and a bench on the street side
    b.box(3.0, 0.08, 0.08, P.oakDark, { at: [X0 + 3.0, 1.0, 6.6] });
    for (const x of [X0 + 1.6, X0 + 4.4]) b.box(0.12, 1.05, 0.12, P.oakDark, { at: [x, 0, 6.6] });
    b.loose(() => {
      b.box(2.0, 0.45, 0.5, P.oak, { at: [X0 + 1.5, FL, ZB - 0.6] });
    });
    baggageCart(b, [X0 + 8.0, FL, -5.4], 0.15);
    for (const x of [-15.5, 16.5]) b.tree(6.5, { kind: 'round', at: [x, 0, 8.5], color: mix(P.leaf, P.leafDark, 0.3) });

    // ------------------------------------------------ the train at the platform: a 4-4-0, a coach and a baggage car
    const back = americanLoco(b, [-18.4, 0, TRACKS[0]]);
    const x0 = -18.4 + back + 0.4;
    woodCoach(b, x0 + 7.0, TRACKS[0], 14.0, mix(P.ochreWash, P.oak, 0.35), { trim: P.doorRed });
    woodCoach(b, x0 + 14.4 + 4.1, TRACKS[0], 8.0, mix(P.doorRed, P.oak, 0.3), { trim: P.gold, baggage: true });
    b.collider(37.5, 3.0, { at: [0.3, 0, TRACKS[0]] });
  },
};
