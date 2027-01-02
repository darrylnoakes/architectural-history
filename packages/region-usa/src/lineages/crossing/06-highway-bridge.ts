import { P, tint, mix, type BuildingDef } from '@ah/kit';
import { FOOT, band, steps, soup, boxSoup } from './shared';

/** Half its length between the backs of the abutments, and the level of the roadway: the Interstate's own, above the water meadows. */
const HALF = 20.5;
const TOP = 9.05;
/** Half the width over both decks, and half the gap between them since the widening. */
const HW = 15.4;
const GAP = 0.9;

export const highwayBridge: BuildingDef = {
  id: 'highway-bridge',
  name: 'Interstate bridge',
  style: 'Postwar highway engineering',
  date: '1958',
  summary:
    'The Interstate carries through traffic round the town without a single crossing on the level, and passes high over the river on a bridge drawn up by state highway engineers from standard plans. ' +
    'There are two bridges, in fact, one for each direction, side by side: welded steel plate girders, simply deep I-beams, run in parallel lines from bank to bank on plain concrete piers, with a concrete deck cast across them. ' +
    'There is no ornament of any kind, by choice: nine tenths of the cost came from Washington, by an Act of 1956, for forty thousand miles of road to one standard, and cost, speed of building and the safety of drivers at speed were what counted, while the engineers and the modernists alike held that a structure honestly made needs no dress. ' +
    'It was built wide, with full shoulders for cars that broke down and the breadth of a grass median between the two decks, and that is where a third lane was found each way a generation later.',
  materials: ['welded steel plate girders', 'reinforced concrete', 'aluminium', 'asphalt'],
  revisions: [
    { year: 1973, note: 'Solid lines are painted along the edges of the lanes, white on the right and yellow on the left, as the national manual of 1971 asks.' },
    {
      year: 1994,
      note:
        'The road was widened from four lanes to six. The gap between the two decks was closed with new girders and slab, a concrete barrier with sloping faces was cast down the middle, the worn concrete was covered with asphalt and the aluminium rails along the edges gave way to solid parapets.',
    },
  ],
  lookFor: [
    { label: 'Plate girders', note: 'Deep steel I-beams welded from plate, stiffened by upright plates along their webs; five lines of them carry each deck.', at: [14.3, 7.6, -5.5] },
    { label: 'Concrete piers', note: 'Three round columns under a plain beam, twice over: no cutwaters of cut stone, no mouldings. They stand on a wall that turns aside ice and driftwood.', at: [8.2, 3.6, 7.4] },
    { label: 'Two decks', note: 'Each direction has a bridge of its own. In 1958 daylight fell between them; since 1994 a barrier stands there.', at: [0, 9.6, 12.0] },
    { label: 'Full shoulder', note: 'A strip outside the lanes where a car can stop clear of the traffic, carried right across the bridge: shorter bridges of the time got it, long ones often did not, to save money.', at: [13.6, 9.2, 2.0] },
    { label: 'Abutment', note: 'The bank of earth that carries the highway across the meadows ends against this concrete wall.', at: [12.0, 4.2, 18.0] },
  ],
  influences: ['turnpike'],
  build(b) {
    b.noCollide();
    const six = b.since(1994);
    const lined = b.since(1973);
    // (the grass median of the open road is 10 m wide, and daylight falls between the decks; the third lanes of 1994 fill most of it)
    const gap = six ? GAP : 4.2;
    b.deck(2 * HW - 0.8, 2 * HALF, TOP);
    const conc = tint(P.concrete, 0.02);
    const girder = b.variant === 0 ? mix(P.steel, P.shutterGreen, 0.3) : b.pick([mix(P.steel, P.shutterGreen, 0.25), mix(P.steel, P.cladBlue, 0.2)]);
    const girderD = tint(girder, -0.08);
    const slab = TOP - 0.26;
    const GD = 1.15;
    const gb = slab - GD;
    const AB = HALF - 2.6;
    const piers = [-7.4, 7.4];
    const mid = (HW + gap) / 2;
    const wide = HW - gap;
    const girders = [-1, 1].flatMap((s) => steps(4, gap + 1.1, HW - 1.1).map((x) => s * x));

    // ---- piers: for each deck three columns and a beam, on a wall in the water
    for (const z of piers)
      b.sym((s) => {
        b.box(wide - 1.6, 2.6, 1.5, conc, { at: [s * mid, FOOT, z] });
        b.sym((k) => b.cyl(0.75, 2.6, conc, { at: [s * mid + k * (wide / 2 - 0.8), FOOT, z], segs: 10 }));
        for (const k of [-1, 0, 1]) b.cyl(0.52, gb - 0.9 - FOOT - 2.6, conc, { at: [s * mid + k * 4.6, FOOT + 2.6, z], segs: 10 });
        b.box(wide - 0.8, 0.85, 1.25, tint(conc, 0.03), { at: [s * mid, gb - 0.95, z] });
      });
    // ---- abutments: a breast wall across the end of the bank, its wings turned back along it
    b.sym((s) => {
      b.box(2 * HW, gb - 0.1 - FOOT, 1.6, conc, { at: [0, FOOT, s * (AB + 0.5)] });
      b.box(2 * HW, TOP - 0.1 - gb, 1.5, conc, { at: [0, gb - 0.1, s * (HALF - 0.75)] });
      b.sym((k) => b.extrude([[0, FOOT], [3.0, FOOT], [3.0, TOP + 0.05], [0, TOP + 0.05]], 0.5, tint(conc, -0.03), { at: [k * (HW - 0.25), 0, s * (AB - 0.1)], rotY: s > 0 ? -Math.PI / 2 : Math.PI / 2 }));
    });

    // ---- girders, their flanges and stiffeners
    const bits: number[] = [];
    for (const x of girders) {
      b.box(0.05, GD, 2 * AB + 0.8, girder, { at: [x, gb, 0], jitter: false });
      b.box(0.46, 0.06, 2 * AB + 0.8, girderD, { at: [x, gb, 0], jitter: false });
      for (const z of [...piers, -AB, AB]) boxSoup(bits, x - 0.25, x + 0.25, gb - 0.12, gb, z - 0.25, z + 0.25);
    }
    for (const x of [-girders[9], -girders[5], girders[5], girders[9]]) for (const z of steps(16, -AB + 0.6, AB - 0.6)) boxSoup(bits, x - 0.15, x + 0.15, gb + 0.06, slab, z - 0.03, z + 0.03);
    soup(b, bits, girderD);
    for (const z of [...piers, -AB + 0.4, 0, AB - 0.4]) b.sym((s) => b.box(wide - 2.2, 0.7, 0.1, girderD, { at: [s * mid, gb + 0.25, z], jitter: false }));

    // ---- the decks
    const road = six ? P.asphalt : P.concrete;
    b.sym((s) => b.box(wide, 0.22, 2 * HALF, conc, { at: [s * mid, slab, 0] }));
    b.sym((s) => b.box(wide - 0.9, 0.04, 2 * HALF, road, { at: [s * mid, slab + 0.22, 0], jitter: false }));
    if (six) b.box(2 * gap, 0.25, 2 * HALF, conc, { at: [0, slab, 0] });
    const paint: number[] = [];
    const yellow: number[] = [];
    const line = (list: number[], x: number, w = 0.15) => boxSoup(list, x - w / 2, x + w / 2, TOP, TOP + 0.012, -HALF, HALF);
    const dash = (x: number) => {
      for (let z = -HALF + 1; z < HALF - 2; z += 9) boxSoup(paint, x - 0.07, x + 0.07, TOP, TOP + 0.012, z, z + 3);
    };
    for (const s of [-1, 1]) {
      // (the lanes of the roads that meet it at both ends)
      if (six) {
        for (const k of [1, 2]) dash(s * (1.7 + 3.65 * k));
        line(yellow, s * 1.7);
        line(paint, s * (1.7 + 3.65 * 3));
      } else {
        dash(s * (5.6 + 3.65));
        if (lined) {
          line(yellow, s * 5.3);
          line(paint, s * (5.6 + 7.3));
        }
      }
    }
    soup(b, paint, P.white);
    if (yellow.length) soup(b, yellow, P.cladYellow);

    // ---- what keeps cars on it
    if (six) {
      const prof: [number, number][] = [[-0.34, 0], [0.34, 0], [0.24, 0.3], [0.1, 0.95], [-0.1, 0.95], [-0.24, 0.3]];
      b.extrude(prof, 2 * HALF, P.concreteWhite, { at: [0, TOP, 0] });
      b.sym((k) => b.extrude([[-0.2, 0], [0.24, 0], [0.24, 1.05], [0.06, 1.05], [-0.06, 0.3]], 2 * HALF, P.concreteWhite, { at: [k * (HW - 0.24), slab, 0], rotY: k > 0 ? 0 : Math.PI }));
      return;
    }
    const posts: number[] = [];
    for (const x of [-HW + 0.2, -gap - 0.2, gap + 0.2, HW - 0.2]) {
      b.box(0.4, 0.5, 2 * HALF, P.concreteWhite, { at: [x, slab, 0], jitter: false });
      for (const z of steps(18, -HALF + 0.4, HALF - 0.4)) boxSoup(posts, x - 0.05, x + 0.05, slab + 0.5, slab + 1.25, z - 0.06, z + 0.06);
      for (const y of [0.82, 1.18]) band(b, x, 0.1, -HALF, HALF, () => slab + y, () => slab + y + 0.1, P.aluminium, 1, false);
    }
    soup(b, posts, P.aluminium);
  },
};
