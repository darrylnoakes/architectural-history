import { P, mix, tint, type Builder, type BuildingDef } from '@ah/kit';
import { boxes, paling, patch, privy, rubble, wallBoxes, wallRects, washing, windows, type BoxSpec, type Rect } from './shared';

const ZF = 4.6; // front wall: a narrow dooryard before it
const DD = 7.4; // two rooms deep
const ZB = ZF - DD;
const HALF = 5.2; // each house of the pair
const PL = 0.3;
const G1 = 2.7;
const G2 = 2.55;
const EAVE = PL + G1 + G2;
const PITCH = 38;
const RISE = (DD / 2) * Math.tan((PITCH * Math.PI) / 180);
const KD = 2.3; // the lean-to kitchen behind each house

/** One double house centred on x: two houses under one roof, sharing a party wall and a chimney stack. */
function doubleHouse(b: Builder, cx: number, o: { wall: number; trim: number; roof: number; doors: [number, number]; stone: boolean }): void {
  const W = HALF * 2;
  const zc = ZF - DD / 2;
  const { wall, trim, roof } = o;
  b.box(W, EAVE, DD, wall, { at: [cx, 0, zc] });
  b.box(W + 0.05, PL, DD + 0.05, tint(wall, -0.1), { at: [cx, 0, zc] });
  if (o.stone) {
    // dressed quoins at the corners of the rubble walls
    const q: BoxSpec[] = [];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let k = 0; k < 9; k++) {
      const big = k % 2 === 0;
      q.push([cx + sx * (W / 2 - (big ? 0.3 : 0.2)) + sx * 0.02, PL + k * 0.6, zc + sz * (DD / 2 - (big ? 0.2 : 0.3)) + sz * 0.02, big ? 0.6 : 0.4, 0.58, big ? 0.4 : 0.6]);
    }
    boxes(b, q, trim);
    rubble(b, [cx, 0, ZF], '+z', W - 1.2, PL, EAVE - 0.25, wall);
    rubble(b, [cx, 0, ZB], '-z', W - 1.2, PL, EAVE - 0.25, wall);
    for (const s of [-1, 1]) rubble(b, [cx + (s * W) / 2, 0, zc], s > 0 ? '+x' : '-x', DD - 1.2, PL, EAVE - 0.1, wall);
  }
  b.gable(W, DD, RISE, roof, { at: [cx, EAVE, zc], overhang: 0.3, thick: 0.1, wall });
  // the one big stack on the ridge over the party wall: four flues, two to each house
  b.chimney(1.1, 1.6, 0.8, o.stone ? tint(wall, -0.04) : tint(wall, -0.06), { at: [cx, EAVE + RISE - 0.5, zc] });
  wallBoxes(b, [[0, EAVE - 0.2, W + 0.5, 0.2, 0.18]], trim, [cx, 0, ZF], '+z');
  wallBoxes(b, [[0, EAVE - 0.2, W + 0.5, 0.2, 0.18]], trim, [cx, 0, ZB], '-z');

  // front: window, door, door, window below; four windows above; six-over-six sashes, plain heads
  const winOpt = { bars: [3, 4] as [number, number], frame: P.white, sill: trim, head: trim };
  const front: Rect[] = [];
  for (const s of [-1, 1]) {
    front.push([s * 3.4, PL + 0.8, 0.9, 1.5], [s * 3.4, PL + G1 + 0.5, 0.9, 1.4], [s * 1.0, PL + G1 + 0.5, 0.9, 1.4]);
  }
  windows(b, [cx, 0, ZF], '+z', front, winOpt);
  for (const [k, s] of [-1, 1].entries()) {
    b.panel(0.95, 2.1, o.doors[k], { at: [cx + s * 1.0, PL, ZF], facing: '+z', depth: 0.06 });
    b.box(1.2, PL, 0.45, P.fieldstone, { at: [cx + s * 1.0, 0, ZF + 0.22] });
  }
  wallRects(b, [[-1.0, PL + 2.1, 1.1, 0.14], [1.0, PL + 2.1, 1.1, 0.14]], trim, [cx, 0, ZF], '+z', 0.05);
  // a plain pent hood over the paired doors, on two brackets
  b.shed(3.2, 0.75, 0.3, roof, { at: [cx, PL + 2.45, ZF + 0.37], high: '-z' });
  boxes(b, [[cx - 1.5, PL + 2.05, ZF + 0.2, 0.08, 0.4, 0.4], [cx + 1.5, PL + 2.05, ZF + 0.2, 0.08, 0.4, 0.4]], P.oak);

  // gable ends: a window to each floor and one in the attic
  for (const s of [-1, 1]) {
    windows(b, [cx + (s * W) / 2, 0, zc], s > 0 ? '+x' : '-x', [[s * 1.4, PL + 0.8, 0.85, 1.4], [s * 1.4, PL + G1 + 0.5, 0.85, 1.3], [0, EAVE + 0.5, 0.6, 0.8]], { ...winOpt, bars: [2, 3] });
  }

  // back: a lean-to kitchen behind each house with its own stove pipe, upstairs windows above
  windows(b, [cx, 0, ZB], '-z', [[-1.6, PL + G1 + 0.5, 0.85, 1.3], [1.6, PL + G1 + 0.5, 0.85, 1.3], [-4.2, PL + G1 + 0.5, 0.85, 1.3], [4.2, PL + G1 + 0.5, 0.85, 1.3]], { ...winOpt, bars: [3, 3] });
  for (const s of [-1, 1]) {
    const kx = cx + s * 2.4;
    const kw = 3.8;
    b.box(kw, 2.6, KD, wall, { at: [kx, 0, ZB - KD / 2] });
    b.shed(kw + 0.3, KD + 0.3, 0.8, roof, { at: [kx, 2.6, ZB - KD / 2 - 0.1], high: '+z' });
    b.panel(0.85, 2.0, tint(o.doors[s > 0 ? 1 : 0], -0.05), { at: [kx - s * 0.9, 0.05, ZB - KD], facing: '-z', depth: 0.05 });
    windows(b, [kx, 0, ZB - KD], '-z', [[-s * -0.8, 0.95, 0.75, 1.1]], { bars: [2, 3], frame: P.white, sill: trim });
    b.chimney(0.45, 1.2, 0.45, tint(wall, -0.05), { at: [kx + s * 1.3, 2.8, ZB - 0.6] });
  }
  b.collider(W, DD + KD, { at: [cx, 0, zc - KD / 2] });
}

/** A wooden pump in a boxed casing, the town kind, spout toward +Z. */
function woodPump(b: Builder, x: number, z: number): void {
  b.box(1.4, 0.1, 1.2, P.fieldstone, { at: [x, 0, z], jitter: false });
  b.box(0.32, 1.7, 0.32, P.oakSilver, { at: [x, 0.1, z - 0.2] });
  b.pyramid(0.42, 0.42, 0.18, P.oakSilver, { at: [x, 1.8, z - 0.2] });
  b.beam([x, 1.2, z - 0.05], [x, 1.1, z + 0.25], 0.07, 0.07, P.oak);
  b.beam([x, 1.6, z - 0.2], [x + 0.05, 1.85, z - 0.8], 0.06, 0.06, P.iron);
  b.box(0.9, 0.4, 0.45, P.oak, { at: [x, 0.1, z + 0.3] });
}

export const companyHouses: BuildingDef = {
  id: 'company-houses',
  name: 'Iron company double houses',
  style: 'Industrial vernacular',
  date: 'c. 1842',
  summary:
    'An anthracite furnace burned day and night, and its owners had to house the men who tended it close by. The Lehigh Crane Iron Company, whose first furnace at Catasauqua went into blast in 1840, built houses for its workers on the streets next to the works. ' +
    'Company houses were plain and built to a pattern: double houses, two dwellings under one roof sharing a party wall and a chimney, two rooms deep, with a lean-to kitchen behind, a garden and a privy at the back and a pump in the street. ' +
    'They were of stone, brick or frame, whatever was cheapest locally. The rent came out of the wages, so a man who left the company could lose his home with his job.',
  materials: ['fieldstone or brick', 'cedar shingles or slate', 'painted pine sashes', 'board privies'],
  modelledOn: 'The Lehigh Crane Iron Company’s houses for its workers on Wood and Church Streets, Catasauqua (built under David Thomas from the 1840s; the exact years are not recorded), in general terms',
  lookFor: [
    { label: 'Double house', note: 'Two houses built as one, mirror images either side of a shared party wall: cheaper than two separate houses.', at: [-6.4, 3.2, ZF + 0.3] },
    { label: 'Shared chimney', note: 'One central stack on the ridge carries the flues of both houses.', at: [-6.4, EAVE + RISE + 1.2, ZF - DD / 2] },
    { label: 'Lean-to kitchen', note: 'A one-storey kitchen built against the back wall kept the heat and smell of cooking out of the main rooms.', at: [6.4 + 2.4, 2.6, ZB - KD - 0.2] },
    { label: 'Street pump', note: 'Every household in the row drew its water from a pump at the roadside.', at: [0, 1.9, 6.0] },
    { label: 'Gardens and privies', note: 'Each house had a long garden behind for vegetables and a pig, with the privy at the far end.', at: [-9.0 + 1.75, 2.2, -6.3] },
  ],
  influences: ['anthracite-iron'],
  build(b) {
    const hero = b.variant === 0;
    const stone = hero || b.chance(0.5);
    const wall = stone ? b.pick([P.fieldstone, tint(P.fieldstone, -0.03), mix(P.fieldstone, P.fieldstoneWarm, 0.4)]) : b.pick([P.brickRed, tint(P.brickRed, -0.04), P.brickOrange]);
    const trim = stone ? mix(P.fieldstone, P.limestone, 0.6) : tint(P.limestone, -0.05);
    const roof = hero ? P.cedarShake : b.pick([P.cedarShake, P.slate, tint(P.cedarShake, -0.05)]);
    const doorSet = [P.doorGreen, P.oak, P.doorRed, P.doorBlack, P.oakDark];
    const pick2 = (): [number, number] => [b.pick(doorSet), b.pick(doorSet)];

    // a gravel footway along the street, a narrow dooryard of trodden earth
    patch(b, 25.6, 1.5, P.gravel, [0, 7.2], 0.05);
    patch(b, 25.6, 8 - 1.5 - ZF, mix(P.earth, P.grassDry, 0.5), [0, (ZF + 6.45) / 2], 0.03);
    doubleHouse(b, -6.4, { wall, trim, roof, doors: pick2(), stone });
    doubleHouse(b, 6.4, { wall: tint(wall, 0.025), trim, roof, doors: pick2(), stone });
    woodPump(b, 0, 5.8);
    patch(b, 2.0, 7.4, P.earth, [0, 1.0], 0.04);

    // the gardens: a strip behind each house, beds of vegetables, picket fences and a privy at the end
    const gz0 = ZB - KD - 0.3;
    const gz1 = -7.8;
    patch(b, 25.6, gz0 - gz1, mix(P.grass, P.grassDry, 0.4), [0, (gz0 + gz1) / 2], 0.03);
    const xs = [-11.6, -6.4, -1.2, 1.2, 6.4, 11.6];
    for (const x of xs) paling(b, [x, gz0], [x, gz1], { h: 1.0, color: P.oakSilver, gap: 0.25 });
    paling(b, [-11.6, gz1], [11.6, gz1], { h: 1.0, color: P.oakSilver, gap: 0.25 });
    const centres = [-9.0, -3.8, 3.8, 9.0];
    centres.forEach((gx, i) => {
      const side = i % 2 ? 1 : -1;
      const bx = gx - side * 0.7;
      patch(b, 2.6, 1.8, P.soil, [bx, -6.6], 0.06);
      const rows: BoxSpec[] = [];
      for (let k = 0; k < 3; k++) rows.push([bx, 0.06, -7.2 + k * 0.6, 2.3, 0.2, 0.24]);
      b.lasting(() => {
        boxes(b, rows, i % 2 ? P.leafAutumn : P.leaf);
      });
      privy(b, gx + side * 1.75, -6.9, 0, tint(P.oakSilver, -0.12), roof);
    });
    // a washing line down the side yard
    boxes(b, [[-12.3, 0, -2.0, 0.08, 1.95, 0.08], [-12.3, 0, 3.4, 0.08, 1.95, 0.08]], P.oakSilver);
    washing(b, [-12.3, 1.9, -2.0], [-12.3, 1.9, 3.4], 5);
  },
};
