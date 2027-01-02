import { P, car, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { flatWindow } from '../../detail';

const PL = 0.15;
const ST = 2.6; // storey height
const H2 = PL + ST * 2;
const H3 = PL + ST * 3;
const TAN = Math.tan((24 * Math.PI) / 180);
const ZBK = -6.7; // back wall of the back range
const ZFC = -1.4; // court front of the three-storey middle
const ZFE = -2.0; // court front of the two-storey ends
const XW = -7.6; // court front of the west wing
const PX0 = -3.8; // the pedestrian way through the middle
const PX1 = -1.6;

type Side = '+z' | '-z' | '+x' | '-x';

/**
 * A block of dark brick under a monopitch roof: walls w (X) × d (Z) × h, the roof rising to the `high`
 * side, with brick filling the triangle at each end and a sheet of tiles laid on the slope.
 */
function monoBlock(b: Builder, cx: number, cz: number, w: number, d: number, h: number, high: Side, brick: number, roof: number): void {
  b.box(w, h, d, brick, { at: [cx, 0, cz], jitter: false });
  const span = high === '+z' || high === '-z' ? d : w;
  const rise = span * TAN;
  b.shed(w, d, rise, brick, { at: [cx, h, cz], high, jitter: false });
  const ov = 0.35;
  const t = 0.16;
  const lift = t / 2 / Math.cos(Math.atan(TAN));
  const ends: Record<Side, [[number, number], [number, number]]> = {
    '-z': [[cx, cz + d / 2 + ov], [cx, cz - d / 2 - 0.12]],
    '+z': [[cx, cz - d / 2 - ov], [cx, cz + d / 2 + 0.12]],
    '-x': [[cx + w / 2 + ov, cz], [cx - w / 2 - 0.12, cz]],
    '+x': [[cx - w / 2 - ov, cz], [cx + w / 2 + 0.12, cz]],
  };
  const [lo, hi] = ends[high];
  const run = (p: [number, number]) => (high === '-z' ? cz + d / 2 - p[1] : high === '+z' ? p[1] - (cz - d / 2) : high === '-x' ? cx + w / 2 - p[0] : p[0] - (cx - w / 2));
  const across = high === '+z' || high === '-z' ? w + 0.25 : d + 0.25;
  b.beam([lo[0], h + run(lo) * TAN + lift, lo[1]], [hi[0], h + run(hi) * TAN + lift, hi[1]], across, t, roof);
}

export const lowRiseEstate: BuildingDef = {
  id: 'low-rise-estate',
  name: 'Low-rise council estate',
  style: 'Low-rise, high-density housing (1970s brick vernacular)',
  date: 'c. 1975',
  summary:
    'After a gas explosion in 1968 brought down one corner of Ronan Point, a new tower of council flats in East London, and as tenants made plain how much they disliked living high, councils turned away from the towers. ' +
    'Architects showed that houses and maisonettes of two and three storeys, packed close round courts and footpaths, could house nearly as many people to the acre as a tower, each home with its own front door and a yard. ' +
    'The look is warm dark brick, steep monopitch roofs and stained timber, a reaction against bare concrete; the cars are kept to a court at the edge, and every home was built to the Parker Morris space standards, compulsory for council housing from 1969. ' +
    'Council building fell away after 1979 with spending cuts and the Right to Buy, so estates like this were among the last that councils built.',
  materials: ['dark multi-stock brick', 'concrete tiles', 'stained softwood', 'concrete paviours'],
  modelledOn: 'The low-rise council estates of the 1970s: the dark brick of Lillington Gardens, Pimlico (Darbourne and Darke), and the courts of the later new towns',
  lookFor: [
    { label: 'Monopitch roofs', note: 'Steep single-slope roofs at different heights make the group step up and down like a village rather than a slab.', at: [-5.5, H3 + 1.3, -3.4] },
    { label: 'Walled yards', note: 'Every ground-floor home has a little yard behind a brick wall: the "defensible space" the towers lacked.', at: [5.3, 1.6, ZFE + 2.7] },
    { label: 'Pedestrian way', note: 'A covered footpath runs right through the block, so people can walk across the estate without meeting a car.', at: [(PX0 + PX1) / 2, 1.4, ZFC + 0.1] },
    { label: 'Stained timber', note: 'Dark-stained window frames, boarding and balcony rails soften the brick: timber, not concrete, was the material of the 1970s.', at: [0.6, PL + ST * 2 + 1.1, ZFC + 1.15] },
    { label: 'Parking at the edge', note: 'Cars stop at a parking court and a row of garages on the edge, leaving the middle to people.', at: [10.3, 1.7, 1.2] },
  ],
  influences: [],
  build(b) {
    const brick = b.pick([P.brickDark, tint(P.brickDark, -0.05), mix(P.brickDark, P.brickBlue, 0.3), mix(P.brickDark, P.brickRed, 0.25)]);
    const roof = b.pick([P.slate, tint(P.tileBrown, -0.12), tint(P.slate, 0.04)]);
    const stain = b.pick([P.oakDark, tint(P.oakDark, 0.04), mix(P.oakDark, P.cedar, 0.35)]);
    const board = tint(stain, 0.06);
    const doors = [stain, P.doorYellow, P.cladRed, mix(P.doorYellow, P.cladRed, 0.5), P.doorGreen];
    const yard = tint(brick, 0.03);
    const win = (w: number, h: number, at: [number, number, number], facing: Side, bars: [number, number] = [2, 1]) =>
      flatWindow(b, w, h, { at, facing, frame: stain, bars, border: 0.07 });

    // ---- the ground: court paved in concrete slabs, a parking court of tarmac at the east edge
    b.box(26, 0.03, 14, P.paving, { at: [0, 0, 0], jitter: false });
    b.box(5.8, 0.05, 14, P.tarmac, { at: [10.1, 0, 0], jitter: false });
    for (const z of [-0.2, 2.6]) b.box(4.6, 0.06, 0.1, P.white, { at: [10.6, 0, z], jitter: false });

    // ---- the back range: a three-storey middle of maisonettes with the way through, two-storey houses each end
    const cz3 = (ZFC + ZBK) / 2;
    const d3 = ZFC - ZBK;
    const czE = (ZFE + ZBK) / 2;
    const dE = ZFE - ZBK;
    const MX0 = XW; // the middle runs from the west wing to the east house
    const MX1 = 3.0;
    const mc = (MX0 + MX1) / 2;
    monoBlock(b, (-13 + XW) / 2, czE, 13 + XW, dE, H2, '-z', brick, roof); // west corner house
    monoBlock(b, 5.0, czE, 4.0, dE, H2, '-z', brick, roof); // east end house
    // the middle: ground floor either side of the passage, upper floors bridging it
    b.box(PX0 - MX0, PL + ST, d3, brick, { at: [(PX0 + MX0) / 2, 0, cz3], jitter: false });
    b.box(MX1 - PX1, PL + ST, d3, brick, { at: [(PX1 + MX1) / 2, 0, cz3], jitter: false });
    b.group({ at: [0, PL + ST, 0] }, () => monoBlock(b, mc, cz3, MX1 - MX0, d3, ST * 2, '-z', brick, roof));
    b.box(PX1 - PX0, 0.04, d3 + 0.3, tint(P.paving, -0.05), { at: [(PX0 + PX1) / 2, 0, cz3] });
    b.box(PX1 - PX0 + 0.1, 0.25, 0.3, tint(P.concrete, -0.04), { at: [(PX0 + PX1) / 2, PL + ST - 0.25, ZFC + 0.1] });

    // the east end house: door to its yard on the court, windows over, a tall back wall with a clerestory
    {
      const x = 5.0;
      b.panel(0.9, 2.05, b.pick(doors), { at: [x + 1.2, PL, ZFE], facing: '+z', depth: 0.07 });
      win(1.5, 1.3, [x - 0.6, PL + 0.8, ZFE], '+z');
      win(1.0, 1.2, [x + 1.1, PL + ST + 0.7, ZFE], '+z', [1, 1]);
      b.panel(1.3, 1.2, board, { at: [x - 0.7, PL + ST + 0.7, ZFE], facing: '+z', depth: 0.05 });
    }
    for (const x of [5.0, -10.3]) {
      win(1.4, 1.2, [x + 0.6, PL + 0.9, ZBK], '-z');
      b.panel(0.9, 2.05, b.pick(doors), { at: [x - 1.2, PL, ZBK], facing: '-z', depth: 0.07 });
      win(1.4, 1.1, [x, PL + ST + 0.8, ZBK], '-z');
      win(2.6, 0.6, [x, H2 + 0.4, ZBK], '-z', [3, 1]);
    }
    // the middle: two houses on the ground floor, maisonettes over them reached from a balcony
    for (const [dx, wx] of [[-4.6, -6.5], [-0.9, 1.6]]) {
      b.panel(0.9, 2.05, b.pick(doors), { at: [dx, PL, ZFC], facing: '+z', depth: 0.07 });
      win(1.6, 1.3, [wx, PL + 0.8, ZFC], '+z');
    }
    for (const x of [-6.8, -4.7, -2.6, -0.5, 1.6]) {
      win(1.3, 1.25, [x, PL + ST + 0.75, ZFC], '+z', [1, 2]);
      b.panel(0.6, 1.25, board, { at: [x + 0.98, PL + ST + 0.75, ZFC], facing: '+z', depth: 0.05 });
    }
    for (const x of [-5.9, -2.6, 0.7]) {
      b.panel(0.9, 2.05, b.pick(doors), { at: [x - 1.0, PL + ST * 2, ZFC], facing: '+z', depth: 0.07 });
      flatWindow(b, 1.6, 2.05, { at: [x + 0.4, PL + ST * 2, ZFC], facing: '+z', frame: stain, bars: [2, 1], border: 0.07 });
    }
    // the balcony along the top floor: concrete deck on the floor band, stained timber rail, and a stair up from the court
    const BY = PL + ST * 2;
    const bx0 = MX0 + 0.2;
    const bx1 = 4.3;
    const bz = ZFC + 0.6;
    b.box(bx1 - bx0, 0.22, 1.2, P.concrete, { at: [(bx0 + bx1) / 2, BY - 0.22, bz] });
    b.box(bx1 - bx0 - 1.1, 0.9, 0.08, stain, { at: [(bx0 + bx1 - 1.1) / 2, BY, ZFC + 1.16] });
    const nb = 16;
    for (let i = 0; i <= nb; i++) b.box(0.07, 0.95, 0.07, tint(stain, -0.05), { at: [bx0 + ((bx1 - 1.1 - bx0) * i) / nb, BY, ZFC + 1.16] });
    b.box(0.08, 0.9, 1.2, stain, { at: [bx0, BY, bz] });
    b.box(0.08, 0.9, 1.2, stain, { at: [bx1, BY, bz] });
    const sz0 = ZFC + 1.2;
    const run = 6.4; // 28 steps of 19 cm rise and 23 cm going
    b.stairs(1.1, BY, run, 28, P.concrete, { at: [3.75, 0, sz0 + run / 2] });
    b.beam([4.32, 1.0, sz0 + run], [4.32, BY + 0.9, sz0], 0.08, 0.08, stain);
    for (let i = 0; i <= 6; i++) {
      const z = sz0 + run - (run * i) / 6;
      const y = (BY * i) / 6;
      b.box(0.06, 0.95, 0.06, tint(stain, -0.05), { at: [4.32, y, z] });
    }
    // back of the middle
    for (const x of [-6.8, -4.7, -0.5, 1.6]) win(1.3, 1.2, [x, PL + 0.85, ZBK], '-z', [1, 2]);
    for (const x of [-6.8, -4.7, -2.6, -0.5, 1.6]) {
      win(1.3, 1.2, [x, PL + ST + 0.8, ZBK], '-z', [1, 2]);
      win(1.3, 1.2, [x, PL + ST * 2 + 0.8, ZBK], '-z', [1, 2]);
    }
    win(8.8, 0.55, [mc, H3 + 0.35, ZBK], '-z', [8, 1]);

    // ---- the west wing: two houses stepping out into the court, roofs rising to the outer edge
    monoBlock(b, (-13 + XW) / 2, (ZFE + 1.4) / 2, 13 + XW, 1.4 - ZFE, H2, '-x', brick, roof);
    monoBlock(b, (-13 - 8.2) / 2, (1.4 + 4.9) / 2, 13 - 8.2, 4.9 - 1.4, H2, '-x', brick, roof);
    for (const [xf, z0, z1] of [[XW, ZFE, 1.4], [-8.2, 1.4, 4.9]]) {
      const zc = (z0 + z1) / 2;
      b.panel(0.9, 2.05, b.pick(doors), { at: [xf, PL, z1 - 0.5], facing: '+x', depth: 0.07 });
      win(1.4, 1.3, [xf, PL + 0.8, zc - 0.7], '+x');
      win(1.0, 1.2, [xf, PL + ST + 0.7, z1 - 0.7], '+x', [1, 1]);
      b.panel(1.2, 1.2, board, { at: [xf, PL + ST + 0.7, zc - 0.75], facing: '+x', depth: 0.05 });
      win(1.4, 1.2, [-13, PL + 0.9, zc], '-x');
      win(1.4, 1.1, [-13, PL + ST + 0.8, zc], '-x');
      win(2.2, 0.55, [-13, H2 + 0.45, zc], '-x', [2, 1]);
    }
    // the gable end of the west wing faces the street
    win(1.2, 1.2, [-10.6, PL + 0.9, 4.9], '+z', [1, 2]);
    win(1.0, 1.1, [-10.6, PL + ST + 0.7, 4.9], '+z', [1, 2]);

    // ---- small walled yards in front of the court doors, timber gates
    const yardWall = (x0: number, x1: number, z0: number, z1: number, gate: number, gateSide: '+z' | '+x') => {
      const h = 1.5;
      const seg = (a: number, c: number, f: (len: number, mid: number) => void) => {
        if (c - a > 0.05) f(c - a, (a + c) / 2);
      };
      if (gateSide === '+z') {
        seg(x0, gate - 0.5, (l, m) => b.box(l, h, 0.23, yard, { at: [m, 0, z1] }));
        seg(gate + 0.5, x1, (l, m) => b.box(l, h, 0.23, yard, { at: [m, 0, z1] }));
        b.box(1.0, h - 0.15, 0.06, stain, { at: [gate, 0.05, z1] });
        for (const x of [x0, x1]) b.box(0.23, h, z1 - z0, yard, { at: [x, 0, (z0 + z1) / 2] });
      } else {
        seg(z0, gate - 0.5, (l, m) => b.box(0.23, h, l, yard, { at: [x1, 0, m] }));
        seg(gate + 0.5, z1, (l, m) => b.box(0.23, h, l, yard, { at: [x1, 0, m] }));
        b.box(0.06, h - 0.15, 1.0, stain, { at: [x1, 0.05, gate] });
        b.box(x1 - x0, h, 0.23, yard, { at: [(x0 + x1) / 2, 0, z0] });
      }
    };
    yardWall(-6.6, PX0 - 0.15, ZFC, ZFC + 1.8, -4.6, '+z');
    yardWall(PX1 + 0.15, MX1, ZFC, ZFC + 1.8, -0.9, '+z');
    yardWall(4.5, 7.0, ZFE, ZFE + 2.6, 6.2, '+z');
    yardWall(-8.2, -6.0, 1.6, 4.9, 3.0, '+x');

    // ---- the court: a tree in a raised brick planter, bollard lamps, a bench; a low wall to the street
    b.box(2.4, 0.55, 2.4, yard, { at: [-4.6, 0, 3.6] });
    b.box(2.1, 0.06, 2.1, P.soil, { at: [-4.6, 0.55, 3.6] });
    b.tree(6.5, { at: [-4.6, 0.55, 3.6], kind: 'round', color: b.pick([P.leaf, P.leafDark]) });
    b.box(1.8, 0.45, 0.45, stain, { at: [0.9, 0, 2.6] });
    b.box(1.8, 0.08, 0.45, tint(stain, 0.08), { at: [0.9, 0.45, 2.6] });
    for (const [x, z] of [[-5.0, 1.0], [-1.0, 5.6], [5.8, 6.2]]) {
      b.cyl(0.12, 0.9, P.castIron, { at: [x, 0, z], segs: 6 });
      b.cyl(0.13, 0.18, P.windowLit, { at: [x, 0.9, z], segs: 6 });
      b.cyl(0.15, 0.06, P.castIron, { at: [x, 1.08, z], segs: 6 });
      b.light([x, 0, z], 4);
    }
    b.box(5.0, 0.7, 0.23, yard, { at: [-5.7, 0, 6.85] });
    b.box(2.6, 0.7, 0.23, yard, { at: [5.7, 0, 6.85] });
    b.box(5.0, 0.4, 0.6, P.hedge, { at: [-5.7, 0, 6.4] });

    // ---- the parking court: a row of garages at the back, cars nose in
    monoBlock(b, 10.15, -4.8, 5.5, 3.8, 2.4, '-z', brick, roof);
    for (const x of [8.85, 11.45]) b.panel(2.3, 2.0, b.pick([P.cladRed, P.doorYellow, stain, P.cladWhite]), { at: [x, 0, -2.9], facing: '+z', depth: 0.05 });
    const colours = [P.doorYellow, P.cladRed, P.doorGreen, P.cream, mix(P.doorYellow, P.cladRed, 0.5), P.cladBlue];
    const cars = b.variant === 0 ? 2 : 1 + Math.floor(b.rand() * 3);
    const bays = [1.2, 4.0, -1.6];
    for (let i = 0; i < cars; i++) car(b, 'sixties', b.pick(colours), [10.6, 0, bays[i]], Math.PI / 2);

    // colliders: the back range (the way through open), the wing, the stair, the garages
    b.collider(13 + XW, 6.9 + dE, { at: [(-13 + XW) / 2, 0, (ZBK + 4.9) / 2] });
    b.collider(PX0 - MX0, d3, { at: [(PX0 + MX0) / 2, 0, cz3] });
    b.collider(7.0 - PX1, d3, { at: [(PX1 + 7.0) / 2, 0, cz3] });
    b.collider(1.1, run, { at: [3.75, 0, sz0 + run / 2] });
    b.collider(5.5, 3.8, { at: [10.15, 0, -4.8] });
  },
};
