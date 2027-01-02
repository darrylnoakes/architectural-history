import { P, mix, tint, type SiteProp } from '@ah/kit';
import { STREETS, beside, part, streetLength, type P2 } from './plan';
import { Layers, frame, hipped, rng, roof, type Fr } from './small';
import { freeUntil, reserve } from './taken';
// (the close-built middle takes its ground first)
import { house as townHouse, sideWall, trades, type Kind as TownKind } from './burgage';

/*
 * The houses between the plots. The plots tell the story of a building type; a town needs its plain neighbours too, so
 * every stretch of street that no plot has taken is built up with small, cheap houses of its own age, and each is
 * rebuilt once or twice as real ones were: a cottage of cruck and thatch, then a timber house with a jetty, then
 * a brick front with sashes, then perhaps a Victorian shop. A house goes when a plot or a street takes its ground.
 */
type Kind = 'hut' | 'roman' | 'cottage' | 'frame' | 'brick' | 'victorian' | 'flat' | 'semi' | 'villa' | 'close' | 'later';

const BRICK = [P.brickRed, mix(P.brickRed, P.brickOrange, 0.5), tint(P.brickRed, -0.05), P.brickBuff];
const WASH = [P.limewash, P.plaster, P.ochreWash, P.pinkWash, P.limewash];
const DOORS = [P.doorGreen, P.doorBlue, P.doorBlack, P.doorRed, P.cream];

const pane = (L: Layers, f: Fr, x: number, y: number, z: number, w: number, h: number, edge: number, back = false) => {
  const e = back ? -1 : 1;
  L.face(edge, f, x - w / 2, x + w / 2, y, y + h, z + 0.03 * e, back);
  L.face(P.windowDark, f, x - w / 2 + 0.09, x + w / 2 - 0.09, y + 0.09, y + h - 0.09, z + 0.05 * e, back);
  L.face(edge, f, x - 0.025, x + 0.025, y + 0.09, y + h - 0.09, z + 0.07 * e, back);
  L.face(edge, f, x - w / 2 + 0.09, x + w / 2 - 0.09, y + h / 2 - 0.03, y + h / 2 + 0.03, z + 0.07 * e, back);
};
const stackAt = (L: Layers, f: Fr, x: number, z: number, y: number, h: number, color: number, w = 0.75) => {
  L.box(color, f, x - w / 2, x + w / 2, y, y + h, z - 0.4, z + 0.4);
  L.box(P.terracotta, f, x - 0.13, x + 0.13, y + h, y + h + 0.4, z - 0.13, z + 0.13);
};

/** A house in its frame, its front on z 0 and facing +z, `w` wide and `d` deep. `k` is its own number, 0 to 1. */
function house(L: Layers, f: Fr, kind: Kind, w: number, d: number, k: number): void {
  const pick = <T,>(l: readonly T[], n: number): T => l[Math.floor((k * 997 * n) % l.length)];
  const a = w / 2;
  const foot = -0.7;
  if (kind === 'hut') {
    L.box(P.daub, f, -a, a, foot, 1.7, -d, 0);
    roof(L, f, -a, a, 1.7, -d, 0, d * 0.62, pick([P.thatch, P.thatchOld], 3), P.daub, { over: 0.5, thick: 0.3 });
    L.face(P.oakDark, f, -0.5, 0.5, 0, 1.6, 0.03);
    return;
  }
  if (kind === 'roman') {
    L.box(P.limewash, f, -a, a, foot, 3.2, -d, 0);
    L.face(P.terracottaPainted, f, -a, a, 0, 0.9, 0.02);
    roof(L, f, -a, a, 3.2, -d, 0, a * 0.5, P.terracotta, P.limewash, { deep: true, over: 0.4 });
    L.face(P.oak, f, -a + 0.5, a - 0.5, 0, 2.3, 0.03);
    L.box(P.oak, f, -a, a, 2.4, 2.5, 0, 1.5);
    for (const x of [-a + 0.1, a - 0.1]) L.box(P.oak, f, x - 0.08, x + 0.08, 0, 2.4, 1.3, 1.46, false);
    return;
  }
  if (kind === 'cottage') {
    const wall = pick([P.daub, P.limewash, P.cob], 1);
    L.box(wall, f, -a, a, foot, 2.3, -d, 0);
    for (const x of [-a, -a * 0.34, a * 0.34, a]) L.box(P.oakSilver, f, x - 0.1, x + 0.1, 0, 2.3, -0.1, 0.05, false);
    roof(L, f, -a, a, 2.3, -d, 0, d * 0.58, pick([P.thatch, P.thatchOld, P.thatch], 2), wall, { over: 0.45, thick: 0.32 });
    L.face(P.oakDark, f, -0.5, 0.45, 0, 1.8, 0.06);
    L.face(P.timberBlack, f, a * 0.5, a * 0.5 + 0.7, 1, 1.6, 0.06);
    L.face(P.timberBlack, f, -a * 0.6 - 0.5, -a * 0.6 + 0.2, 1, 1.6, 0.06);
    return;
  }
  if (kind === 'frame') {
    const wall = pick(WASH, 1);
    const wood = pick([P.timberBlack, P.oakSilver, P.oakDark], 2);
    const deep = k < 0.55;
    const cover = pick([P.tileRed, P.tileBrown, P.thatchOld], 4);
    L.box(wall, f, -a, a, foot, 2.5, -d, -0.5);
    L.box(wall, f, -a, a, 2.5, 4.9, -d, 0);
    L.face(wood, f, -a, a, 2.5, 2.72, 0.04);
    L.face(wood, f, -a, a, 4.7, 4.9, 0.04);
    const n = Math.max(4, Math.round(w / 1.1));
    for (let i = 0; i <= n; i++) {
      const x = -a + 0.1 + ((w - 0.2) * i) / n;
      L.face(wood, f, x - 0.09, x + 0.09, 2.7, 4.72, 0.04);
      if (i % 2 === 0) L.face(wood, f, x - 0.09, x + 0.09, 0, 2.5, -0.46);
    }
    const h = deep ? a * 1.05 : d * 0.5;
    roof(L, f, -a, a, 4.9, -d, 0, h, cover, wall, { deep, over: 0.35, thick: cover === P.thatchOld ? 0.3 : 0.14 });
    if (deep) for (const x of [-a * 0.45, 0, a * 0.45]) L.face(wood, f, x - 0.08, x + 0.08, 4.9, 4.9 + h * (1 - Math.abs(x) / a) - 0.15, 0.04);
    L.face(P.oakDark, f, -a * 0.75, -a * 0.75 + 0.95, 0, 1.95, -0.44);
    for (const x of [-a * 0.42, a * 0.42]) pane(L, f, x, 3.2, 0, 1.3, 1, wood);
    pane(L, f, a * 0.35, 0.9, -0.5, 1.6, 1.1, wood);
    stackAt(L, f, k < 0.3 ? a - 0.5 : a * 0.1, -d * 0.6, 5, h + 0.9, P.brickRed);
    return;
  }
  if (kind === 'brick' || kind === 'victorian') {
    const old = kind === 'brick';
    const wall = old ? (k > 0.82 ? P.stucco : pick(BRICK, 1)) : pick([P.brickRed, P.brickYellow, P.brickOrange], 1);
    const three = old && k > 0.5 && k < 0.82;
    const H = three ? 7.9 : 5.6;
    const trim = old ? P.portland : P.limestone;
    L.box(wall, f, -a, a, foot, H, -d, 0);
    L.box(trim, f, -a - 0.05, a + 0.05, H - 0.22, H, -d - 0.05, 0.16);
    roof(L, f, -a, a, H, -d, 0, d * (old ? 0.3 : 0.36), pick(old ? [P.tileBrown, P.slate, P.tileRed] : [P.slate, P.slateBlue], 3), wall, { over: 0.15 });
    const n = w > 7.4 ? 3 : 2;
    const shop = k * 13 % 1 < (old ? 0.3 : 0.5);
    for (let i = 0; i < n; i++) {
      const x = -a + (w * (i + 0.5)) / n;
      pane(L, f, x, 3.2, 0, 0.95, 1.6, P.white);
      L.face(trim, f, x - 0.6, x + 0.6, 3.06, 3.2, 0.06);
      if (three) pane(L, f, x, 5.9, 0, 0.95, 1.15, P.white);
      if (!shop && i !== (k > 0.4 ? 0 : n - 1)) pane(L, f, x, 0.8, 0, 1, 1.7, P.white);
      if (i < 2) pane(L, f, x, 3.2, -d, 0.9, 1.4, P.white, true);
    }
    const door = k > 0.4 ? -a + w / (2 * n) : a - w / (2 * n);
    const paint = pick(DOORS, 7);
    if (shop) {
      L.face(paint, f, -a + 0.15, a - 0.15, 0, 2.75, 0.05);
      L.face(P.windowDark, f, -a + 0.4, a - 1.7, 0.7, 2.1, 0.08);
      L.box(tint(paint, 0.06), f, -a + 0.1, a - 0.1, 2.25, 2.75, 0, 0.3);
      L.face(P.timberBlack, f, a - 1.45, a - 0.5, 0, 2.1, 0.08);
    } else {
      L.face(trim, f, door - 0.72, door + 0.72, 0, 2.6, 0.04);
      L.face(paint, f, door - 0.48, door + 0.48, 0.1, 2.1, 0.07);
    }
    for (const s of k > 0.3 ? [-1, 1] : [1]) stackAt(L, f, s * (a - 0.42), -d / 2, H, d * 0.33 + 1.1, wall);
    return;
  }
  if (kind === 'flat') {
    // shops with a flat or two over them, as the rebuilders of the 1960s put into every high street
    L.box(pick([P.brickBuff, P.brickDark, P.concreteWhite], 1), f, -a, a, foot, 6.2, -d, 0);
    L.box(P.concreteWhite, f, -a - 0.1, a + 0.1, 6.2, 6.5, -d - 0.1, 0.35);
    L.face(P.white, f, -a + 0.4, a - 0.4, 3.9, 5.5, 0.04);
    L.face(P.windowDark, f, -a + 0.5, a - 0.5, 4, 5.4, 0.06);
    L.face(pick([0x4f7f9c, 0xd9a441, 0x8a9a9a], 2), f, -a + 0.4, a - 0.4, 3.3, 3.9, 0.06);
    L.face(P.windowDark, f, -a + 0.3, a - 0.3, 0.3, 2.5, 0.05);
    L.box(pick([P.cladRed, 0x3f6f9c, 0x3d7a52], 5), f, -a + 0.1, a - 0.1, 2.5, 3.15, 0, 0.4);
    L.box(P.concreteWhite, f, -a, a, 3.15, 3.25, 0, 1.4);
    return;
  }
  if (kind === 'semi') {
    const wall = pick([P.pebbledash, P.cream, P.whiteRender], 1);
    const br = pick([P.brickRed, P.brickOrange], 3);
    const tile = pick([P.tileRed, P.tileBrown], 2);
    L.box(br, f, -a, a, foot, 2.7, -d, 0);
    L.box(wall, f, -a, a, 2.7, 5.3, -d, 0);
    hipped(L, f, -a, a, 5.3, -d, 0, 3, tile);
    for (const s of [-1, 1]) {
      const x = s * (a - 2);
      L.box(P.white, f, x - 1.25, x + 1.25, 0.6, 5.2, 0, 0.7);
      for (const y of [0.9, 3.35]) L.face(P.windowDark, f, x - 1.1, x + 1.1, y, y + 1.35, 0.73);
      L.face(tile, f, x - 1.25, x + 1.25, 2.4, 3.2, 0.73);
      roof(L, f, x - 1.5, x + 1.5, 5.2, -1, 0.75, 1.8, tile, P.whiteRender, { deep: true, over: 0.2 });
      for (const u of [-0.6, 0, 0.6]) L.face(P.timberBlack, f, x + u - 0.06, x + u + 0.06, 5.25, 5.2 + 1.8 * (1 - Math.abs(u) / 1.5), 0.79);
      L.face(tint(br, -0.3), f, s * 0.95 - 0.55, s * 0.95 + 0.55, 0, 2.3, 0.03);
      L.face(pick(DOORS, s + 5), f, s * 0.95 - 0.42, s * 0.95 + 0.42, 0, 2, 0.06);
      pane(L, f, s * 1.1, 3.6, 0, 0.7, 1, P.white);
      for (const y of [0.9, 3.5]) pane(L, f, s * a * 0.5, y, -d, 1.5, 1.2, P.white, true);
    }
    stackAt(L, f, 0, -d * 0.5, 7.2, 2, br, 1);
    return;
  }
  // a detached house of a developer's close: 1980s brick and brown tile, or after 2000 a taller one in mixed materials
  const late = kind === 'later';
  const br = pick(late ? [P.brickBuff, P.brickRed, P.whiteRender] : [P.brickOrange, P.brickBuff, P.brickRed], 1);
  const tile = pick(late ? [P.slate, P.tileRed] : [P.tileBrown, tint(P.tileRed, -0.04)], 2);
  L.box(br, f, -a, a, foot, 5.1, -d, 0);
  roof(L, f, -a, a, 5.1, -d, 0, d * 0.4, tile, br, { over: 0.3 });
  for (const x of [-a * 0.5, a * 0.5]) {
    pane(L, f, x, 3.2, 0, 1.4, 1.2, P.white);
    pane(L, f, x, 3.2, -d, 1.4, 1.2, P.white, true);
    pane(L, f, x, 0.8, -d, 1.6, 1.3, P.white, true);
  }
  pane(L, f, a * 0.5, 0.8, 0, 1.6, 1.3, P.white);
  L.face(pick(DOORS, 4), f, -a * 0.3 - 0.45, -a * 0.3 + 0.45, 0, 2, 0.05);
  // the garage in front of one side, under a lower roof
  L.box(br, f, -a - 0.4, -a + 2.5, foot, 2.4, 0, 2.4);
  roof(L, f, -a - 0.4, -a + 2.5, 2.4, 0, 2.4, 1.2, tile, late ? P.whiteRender : br, { deep: true, over: 0.2 });
  L.face(late ? P.cladGrey ?? P.white : P.white, f, -a, -a + 2.1, 0, 2, 2.44);
  if (kind === 'villa') stackAt(L, f, a - 0.5, -d / 2, 5.4, d * 0.4 + 0.9, br);
}

/** The fronts of the middle of the town turn up further out too, among plainer neighbours. */
const MORE: Partial<Record<Kind, TownKind[]>> = { cottage: ['low', 'hall', 'solar', 'stone'], frame: ['jetty', 'twin', 'plaster', 'oriel', 'tall'], brick: ['plain', 'three', 'stucco', 'bow', 'refront'], victorian: ['gothic', 'dutch'] };
const fancy = (kind: Kind, k: number): [TownKind, number] | undefined => {
  const l = MORE[kind];
  const n = (k * 41) % 1;
  if (!l || n > 0.75) return undefined;
  const t = l[Math.floor((n / 0.75) * l.length * 0.999)];
  // (without a shop: those stand in the middle of the town)
  let own = k;
  if (kind === 'brick' || kind === 'victorian') while (trades(t, own)) own = (own + 0.137) % 1;
  return [t, own];
};

interface Spot {
  x: number;
  z: number;
  rotY: number;
  w: number;
  d: number;
  k: number;
  from: number;
  to: number;
  kind: Kind;
}
const spots: Spot[] = [];
const r = rng(1120);
const between = (a: number, b: number) => a + (b - a) * r();
const SIZE: Record<Kind, [number, number, number, number]> = {
  hut: [7, 9, 5, 5.6], roman: [6, 7.5, 11, 13], cottage: [7.5, 10, 5, 5.8], frame: [6.5, 8.5, 7, 8.5], brick: [6.4, 9, 8, 9.5], victorian: [5.6, 7.6, 8.5, 9.5],
  flat: [9, 13, 9, 11], semi: [12.6, 13.4, 7.6, 8], villa: [9, 10, 8, 9], close: [8.2, 9.2, 7.4, 8.2], later: [7.8, 9, 7.6, 8.6],
};
/** What follows what on one piece of ground: kinds with the years between which they come. */
type Life = [Kind, number, number][];

/**
 * Build along a street on the ground still free, from `s0` to `s1`: both sides unless one is named. `gap` metres lie
 * between the houses, `set` between the front and the middle of the street. A house whose ground is taken later goes then.
 */
function line(pts: P2[], life: (s: number) => Life, o: { s0?: number; s1?: number; side?: 1 | -1; set?: number; gap?: [number, number]; until?: number; yard?: boolean } = {}): void {
  const L = streetLength(pts);
  for (const side of o.side ? [o.side] : ([1, -1] as const)) {
    let s = (o.s0 ?? 0) + between(0, 3);
    while (s < Math.min(o.s1 ?? L, L)) {
      const plan = life(s);
      if (!plan.length) {
        s += 9;
        continue;
      }
      const [w0, w1, d0, d1] = SIZE[plan[plan.length - 1][0]];
      const [w, d] = [between(w0, w1), between(d0, d1)];
      const k = r();
      const yrs = plan.map(([, a, b]) => Math.round(between(a, b)));
      const p = beside(pts, s + w / 2, side * (o.set ?? 5.7));
      const back = (z: number): P2 => [p.x - Math.sin(p.rotY) * z, p.z - Math.cos(p.rotY) * z];
      const [cx, cz] = back(d / 2 + 0.5);
      let placed = false;
      for (let i = 0; i < plan.length; i++) {
        const from = yrs[i];
        const next = Math.min(yrs[i + 1] ?? Infinity, o.until ?? Infinity);
        const end = freeUntil(cx, cz, w + 0.5, d + 1, p.rotY, from);
        if (end === null) break;
        const to = Math.min(next, end);
        if (to - from < 14) break;
        spots.push({ x: p.x, z: p.z, rotY: p.rotY, w, d, k, from, to, kind: plan[i][0] });
        placed = true;
        if (end < next) break;
      }
      if (placed) {
        const last = spots[spots.length - 1];
        reserve(cx, cz, w, d, p.rotY, yrs[0], last.to);
        if (o.yard !== false) yards.push({ ...last, from: yrs[0], to: last.to });
      }
      s += placed ? w + between(...(o.gap ?? [0.25, 1.6])) : 2.5;
    }
  }
}
/** The houses that have a piece of ground behind them, for the gardens. */
export const yards: Spot[] = [];

// ------------------------------------------------------------------ the town, age by age

const dice = (p: number) => r() < p;
/** Further out: later, poorer, and some of it given up after the Black Death. */
const edge = (): Life => {
  const life: Life = [['cottage', 1190, 1330]];
  if (dice(0.45)) life.push(['frame', 1540, 1640]);
  if (dice(0.7)) life.push(['brick', 1740, 1830]);
  if (dice(0.3)) life.push(['victorian', 1862, 1900]);
  return life;
};
const roman = (): Life => [['roman', 75, 190]];
const STREET = STREETS;

// strip houses along the Roman road, gone within two lifetimes of the legions
line(part(STREET.north, 4, 110), roman, { until: 418, gap: [0.6, 3], yard: false });
line(part(STREET.london, 8, 70), roman, { until: 414, gap: [1, 5], yard: false });
line(part(STREET.east, 24, 92), () => (dice(0.7) ? [['roman', 90, 210]] : []), { until: 405, gap: [2, 7], yard: false });
// the late Saxon town: huts along the same roads, before its plots were measured out
line(part(STREET.west, 20, 110), () => (dice(0.6) ? [['hut', 885, 960]] : []), { until: 1112, gap: [4, 11], yard: false });
line(part(STREET.north, 20, 90), () => (dice(0.5) ? [['hut', 890, 970]] : []), { until: 1112, gap: [4, 12], yard: false });
line(part(STREET.mill, 20, 90), () => (dice(0.6) ? [['hut', 890, 970]] : []), { until: 1112, gap: [4, 12], set: 4.6, yard: false });

line(STREET.west, edge, { s0: 72, s1: 150, gap: [0.5, 8] });
line(STREET.east, edge, { s0: 100, s1: 185, gap: [0.5, 9] });
line(STREET.north, edge, { s0: 66, s1: 150, gap: [1, 10] });
line(STREET.mill, edge, { s0: 60, set: 4.6, gap: [0.5, 9] });
line(STREET.row, () => (dice(0.5) ? [['brick', 1730, 1830]] : []), { set: 4.6, s0: 24, gap: [1, 9] });
// over the bridge: a few houses in the Middle Ages, a street of them in the age of the coaches
line(STREET.london, edge, { s0: 9, s1: 78, gap: [0.3, 4] });
line(STREET.london, () => (dice(0.6) ? [['brick', 1765, 1830]] : []), { s0: 78, s1: 112, gap: [0.5, 9] });

// between the wars: semis along both sides of the new arterial road and further out on the old ones
const semis = (a: number, b: number) => (): Life => [['semi', a, b]];
line(STREET.kingsway, semis(1934, 1939), { set: 13.5, gap: [2.6, 3.4], s0: 14, s1: 300 });
line(STREET.west, semis(1932, 1939), { set: 11, gap: [2.6, 3.6], s0: 236, s1: 292 });
line(STREET.goodsLane, semis(1936, 1939), { set: 10, gap: [2.8, 4], s0: 14, s1: 96, side: 1 });
// bungalows and houses for sale that filled the last frontages
line(STREET.hill, () => [['villa', 1955, 1966]], { set: 12, gap: [6, 10], s0: 8, s1: 150 });
line(STREET.victory, () => [['close', 1979, 1992]], { set: 10, gap: [2, 3] });

// the last field south of the river, sold for a developer's estate after the turn of the century
for (const [k, since] of [['mallard', 2003], ['heather', 2003], ['teal', 2004], ['coot', 2005]] as const) line(STREET[k], () => [['later', since, since + 5]], { set: 9.4, gap: [1.6, 2.6], s0: 5 });

// ------------------------------------------------------------------ as props

/** Ten or so houses of one kind and one span of years make a prop, so that the town changes a few at a time. */
const groups = new Map<string, Spot[]>();
for (const s of spots) {
  const q = (y: number) => (y === Infinity ? '' : y < 1900 ? Math.round(y / 6) : Math.round(y / 2));
  const key = `${s.kind}:${q(s.from)}:${q(s.to)}`;
  const g = groups.get(key);
  if (g) {
    g.push(s);
    // (none may stand before its own ground is free, nor after it is taken)
    s.from = g[0].from = Math.max(g[0].from, s.from);
    s.to = g[0].to = Math.min(g[0].to, s.to);
  } else groups.set(key, [s]);
}
export const houseProps: SiteProp[] = [...groups.values()].map((g, i) => ({
  id: `infill-${g[0].kind}-${i + 1}`,
  since: g[0].from,
  ...(g[0].to === Infinity ? {} : { until: g[0].to }),
  solid: true,
  build(b, ground) {
    const L = new Layers();
    for (const s of g) {
      const [sx, cx] = [Math.sin(s.rotY), Math.cos(s.rotY)];
      const at: P2 = [s.x - (sx * s.d) / 2, s.z - (cx * s.d) / 2];
      const y = ground(at[0], at[1]);
      const f = frame(s.x, y, s.z, s.rotY);
      const town = fancy(s.kind, s.k);
      if (town) {
        townHouse(L, f, town[0], s.w, s.d, town[1]);
        for (const e of [-1, 1] as const) sideWall(L, f, town[0], e, s.w, s.d, town[1]);
      } else house(L, f, s.kind, s.w, s.d, s.k);
      b.collider(s.w, s.d, { at: [at[0], 0, at[1]], rotY: s.rotY });
    }
    L.add(b);
  },
}));
