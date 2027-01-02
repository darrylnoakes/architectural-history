import { P, mix, tint, type Builder, type SiteProp } from '@ah/kit';
import { SLUICES } from './ground';
import { CANAL, DEPTH, GRAND, MOAT, OUT, RING, STREET } from './plan';

/*
 * The bridges that carry streets and roads over the dug water: the lesser canals, the ring canals
 * and the moat. (The bridges over the main canal are plots.) A street's ribbon stops at the lip of a
 * cut, and these decks join it up again. Timber on piles before the Song; granite slabs on stone
 * piers from 1050; reinforced concrete on the motor roads from 1930.
 */

type Style = 'timber' | 'stone' | 'concrete';

interface Crossing {
  id: string;
  /** The road runs along this world axis over the water. */
  along: 'x' | 'z';
  /** The road's other coordinate. */
  at: number;
  /** The water's extent along the road. */
  a: number;
  b: number;
  width: number;
  /** The bridge of each age: from `since` until the next one. */
  ages: { since: number; style: Style }[];
  until?: number;
}

const TIMBER = mix(P.oak, P.tungOilWood, 0.4);
const GRANITE = mix(P.jinshanGranite, P.qingLimestone, 0.3);
const CONCRETE = mix(P.concrete, P.cementRender, 0.4);

/** One bridge in its own frame: the road along local Z from -L/2 to L/2, width along X. */
function bridge(b: Builder, style: Style, L: number, w: number): void {
  const h = L / 2;
  const spans = Math.max(1, Math.round(L / 9));
  const piers: number[] = [];
  for (let i = 1; i < spans; i++) piers.push(-h + (i * L) / spans);
  if (style === 'timber') {
    b.box(w, 0.25, L + 2.4, TIMBER, { at: [0, 0.2, 0], jitter: false });
    for (const z of [...piers, -h + 0.3, h - 0.3]) {
      for (const x of [-w / 2 + 0.5, 0, w / 2 - 0.5]) b.cyl(0.16, DEPTH + 0.4, tint(TIMBER, -0.1), { at: [x, -DEPTH, z], segs: 5, jitter: false });
    }
    for (const s of [-1, 1]) {
      b.box(0.12, 0.1, L + 2.4, tint(TIMBER, -0.05), { at: [(s * (w - 0.2)) / 2, 1.05, 0], jitter: false });
      for (let z = -h - 1; z <= h + 1; z += 2.4) b.box(0.12, 0.65, 0.12, tint(TIMBER, -0.05), { at: [(s * (w - 0.2)) / 2, 0.45, z], jitter: false });
    }
    return;
  }
  if (style === 'stone') {
    // granite slabs on piers, a little hump, low parapet slabs
    b.box(w, 0.4, L + 2.0, GRANITE, { at: [0, 0.18, 0], jitter: false });
    for (const z of piers) b.box(w - 0.4, DEPTH + 0.2, 1.4, tint(GRANITE, -0.08), { at: [0, -DEPTH, z], jitter: false });
    for (const s of [-1, 1]) {
      b.box(w + 0.6, DEPTH + 0.6, 1.6, tint(GRANITE, -0.04), { at: [0, -DEPTH, s * (h + 0.4)], jitter: false });
      b.box(0.3, 0.5, L + 2.0, tint(GRANITE, 0.04), { at: [(s * (w - 0.3)) / 2, 0.58, 0], jitter: false });
    }
    return;
  }
  // concrete: a flat deck, piers, railings
  b.box(w, 0.5, L + 2.0, CONCRETE, { at: [0, -0.1, 0], jitter: false });
  for (const z of piers) b.box(w - 1.0, DEPTH, 1.0, tint(CONCRETE, -0.08), { at: [0, -DEPTH, z], jitter: false });
  for (const s of [-1, 1]) {
    b.box(w + 0.4, DEPTH + 0.4, 1.2, tint(CONCRETE, -0.05), { at: [0, -DEPTH, s * (h + 0.3)], jitter: false });
    b.box(0.25, 0.25, L + 2.0, P.concreteWhite, { at: [(s * (w - 0.25)) / 2, 1.0, 0], jitter: false });
    for (let z = -h - 0.8; z <= h + 0.8; z += 2.0) b.box(0.18, 0.62, 0.18, P.concreteWhite, { at: [(s * (w - 0.25)) / 2, 0.4, z], jitter: false });
  }
}

const deckY: Record<Style, number> = { timber: 0.45, stone: 0.6, concrete: 0.42 };

function crossingProps(c: Crossing): SiteProp[] {
  const L = c.b - c.a;
  const mid = (c.a + c.b) / 2;
  const [x, z] = c.along === 'z' ? [c.at, mid] : [mid, c.at];
  const rotY = c.along === 'z' ? 0 : Math.PI / 2;
  return c.ages.map((age, i) => ({
    id: `bridge-${c.id}-${age.style}`,
    since: age.since,
    until: c.ages[i + 1]?.since ?? c.until,
    build(b) {
      b.group({ at: [x, 0, z], rotY }, () => bridge(b, age.style, L, c.width));
      b.deck(c.width - 0.4, L + 2.0, deckY[age.style], { at: [x, 0, z], rotY });
    },
  }));
}

const W_MAIN = 7;
const W_LANE = 5;
const OLD = (since: number): { since: number; style: Style }[] =>
  since < 1050 ? [{ since, style: 'timber' }, { since: 1050, style: 'stone' }] : [{ since, style: 'stone' }];
const MOTOR = (since: number): { since: number; style: Style }[] => [...OLD(since), { since: 1930, style: 'concrete' }];

const [x1, x2, x3, x4] = STREET.x;

const crossings: Crossing[] = [
  // the lesser canals at the street crossings
  // (N1 is two branches that stop at the streets of the north and south gates, either side of the yamen)
  { id: `n1-${x1}`, along: 'z', at: x1, a: CANAL.N1[0], b: CANAL.N1[1], width: W_MAIN, ages: OLD(-514) },
  { id: `n1-${x4}`, along: 'z', at: x4, a: CANAL.N1[0], b: CANAL.N1[1], width: W_MAIN, ages: OLD(100) }, // with the lane to the Han manor
  { id: 'n5-north-gate', along: 'z', at: x2, a: CANAL.N5[0], b: CANAL.N5[1], width: W_MAIN, ages: OLD(-514) },
  { id: 'n5-cut-gate', along: 'z', at: x3, a: CANAL.N5[0], b: CANAL.N5[1], width: W_MAIN, ages: [{ since: 1931, style: 'concrete' }] },
  ...[x1, x2, x3, x4].map((x): Crossing => ({ id: `s1-${x}`, along: 'z', at: x, a: CANAL.S1[0], b: CANAL.S1[1], width: W_MAIN, ages: OLD(x === x4 ? 1130 : -514) })), // the eastern street reaches S1 with its bridge over the main canal
  { id: 's5-south-gate', along: 'z', at: x3, a: CANAL.S5[0], b: CANAL.S5[1], width: W_MAIN, ages: OLD(-514) },
  // the ring canals inside the west and east gates
  { id: 'ring-west-gate', along: 'x', at: STREET.N2, a: RING.west[0], b: RING.west[1], width: W_MAIN, ages: OLD(-514) },
  { id: 'ring-east-gate', along: 'x', at: STREET.S2, a: RING.east[0], b: RING.east[1], width: W_MAIN, ages: OLD(-514) },
  { id: 'ring-rebuilt-gate', along: 'x', at: STREET.N2, a: RING.east[0], b: RING.east[1], width: W_MAIN, ages: [{ since: 2012, style: 'stone' }] },
  // the moat at the gates
  { id: 'moat-west-gate', along: 'x', at: STREET.N2, a: MOAT.west[0], b: MOAT.west[1], width: W_MAIN, ages: OLD(-514) },
  { id: 'moat-north-gate', along: 'z', at: x2, a: MOAT.north[0], b: MOAT.north[1], width: W_MAIN, ages: MOTOR(-514) },
  { id: 'moat-east-gate', along: 'x', at: STREET.S2, a: MOAT.east[0], b: MOAT.east[1], width: W_MAIN, ages: MOTOR(-514) },
  { id: 'moat-south-gate', along: 'z', at: x3, a: GRAND.south[0], b: GRAND.south[1], width: W_MAIN, ages: MOTOR(-514) },
  { id: 'moat-cut-gate', along: 'z', at: x3, a: MOAT.north[0], b: MOAT.north[1], width: W_MAIN, ages: [{ since: 1931, style: 'concrete' }] },
  { id: 'moat-rebuilt-gate', along: 'x', at: STREET.N2, a: MOAT.east[0], b: MOAT.east[1], width: W_MAIN, ages: [{ since: 2012, style: 'stone' }] },
  // outside
  { id: 'suburb-north', along: 'z', at: OUT.suburbX, a: MOAT.north[0], b: MOAT.north[1], width: W_MAIN, ages: [{ since: 1906, style: 'concrete' }] },
  { id: 'grand-canal-west', along: 'x', at: STREET.N2, a: GRAND.west[0], b: GRAND.west[1], width: W_LANE + 1, ages: MOTOR(1100) },
  { id: 'grand-canal-station', along: 'x', at: OUT.stationRoad, a: GRAND.west[0], b: GRAND.west[1], width: 11, ages: [{ since: 1935, style: 'concrete' }] },
  { id: 'cut-farm-road', along: 'x', at: OUT.farmRoad, a: GRAND.west[0], b: GRAND.west[1], width: 7, ages: [{ since: 1986, style: 'concrete' }] },
  // the city canal far east, on its way back to the river
  { id: 'canal-farm-road', along: 'x', at: 314.2, a: 888, b: 916, width: W_LANE + 3, ages: [{ since: -514, style: 'timber' }, { since: 1180, style: 'stone' }, { since: 1966, style: 'concrete' }] },
  { id: 'canal-east-road', along: 'x', at: 96.2, a: 788, b: 824, width: W_MAIN + 1, ages: [{ since: -514, style: 'timber' }, { since: 1180, style: 'stone' }, { since: 1966, style: 'concrete' }], until: 2007 },
  // the river, on the road south and on the road to the lake (which highway.ts builds from 1996)
  { id: 'river-south', along: 'z', at: x3, a: 387, b: 418, width: W_MAIN, ages: [{ since: 700, style: 'timber' }, { since: 1180, style: 'stone' }, { since: 1966, style: 'concrete' }] },
  { id: 'river-lake-road', along: 'x', at: -97, a: -812, b: -770, width: W_MAIN + 1.5, ages: [{ since: 1100, style: 'timber' }, { since: 1550, style: 'stone' }, { since: 1935, style: 'concrete' }], until: 1996 },
];

/*
 * The two sluices where the Grand Canal leaves the city's patch of fine ground (see ground.ts: the
 * patch's rim is a low bank across the water, and the sluice stands on it). Granite piers and deck
 * like the other stone bridges, with timber gates let down between the piers over the bank. The east
 * one also carries the east road over the canal from 1966.
 */
const GATE_TIMBER = tint(TIMBER, -0.2);

function sluice(b: Builder, L: number, w: number, gateX: number): void {
  bridge(b, 'stone', L, w);
  const h = L / 2;
  const spans = Math.max(1, Math.round(L / 9));
  for (let i = 0; i < spans; i++) {
    const za = -h + (i * L) / spans;
    const zb = -h + ((i + 1) * L) / spans;
    b.box(2.0, 1.45, zb - za, GATE_TIMBER, { at: [gateX, -1.25, (za + zb) / 2], jitter: false });
    for (const s of [-1, 1]) b.box(0.3, 0.8, 0.3, GATE_TIMBER, { at: [gateX + s * 0.85, 0.6, (za + zb) / 2], jitter: false });
  }
}

const sluices: SiteProp[] = [
  {
    id: 'sluice-north',
    since: 610,
    build(b) {
      const x = (GRAND.west[0] + GRAND.west[1]) / 2;
      const L = GRAND.west[1] - GRAND.west[0];
      b.group({ at: [x, 0, SLUICES.north.z], rotY: Math.PI / 2 }, () => sluice(b, L, 6, 0));
      b.deck(5.6, L + 2.0, deckY.stone, { at: [x, 0, SLUICES.north.z], rotY: Math.PI / 2 });
    },
  },
  {
    id: 'sluice-east',
    since: 610,
    build(b) {
      const x = OUT.eastRoad - 0.5; // wide enough for the east road (x 255) and over the patch edge
      const z = (GRAND.south[0] + GRAND.south[1]) / 2;
      const L = GRAND.south[1] - GRAND.south[0];
      b.group({ at: [x, 0, z] }, () => sluice(b, L, 9, SLUICES.east.x - x));
      b.deck(8.6, L + 2.0, deckY.stone, { at: [x, 0, z] });
    },
  },
];

export const bridgeProps: SiteProp[] = [...crossings.flatMap(crossingProps), ...sluices];
