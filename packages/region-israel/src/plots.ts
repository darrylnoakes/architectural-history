import type { Plot } from '@ah/kit';
import { assyria733, babylon586, canaan1550, gallus352, plague1348, quake1033, quake1927, quake749, revolt66 } from './ends';
import { bend, settle, unbend } from './town/bend';
import { CEMETERY, E, GATE, KEEP, MOSQUE, N, S, SYNAGOGUE, VILLA, W, WALL_HOUSES, X, Z, relief, rim } from './town/plan';
import { SHRINE, roads, ways } from './town/roads';
import { LINEAGES, block, meet, sizeOf, stays, strips, type Block } from './town/sizes';

/*
 * The plan of the town: every building plot, and the years in which it is one. The frame of the plan is in
 * town/plan.ts, the streets are in town/roads.ts, the ground each building takes in town/sizes.ts.
 *
 * The town moves three times. To about 50 BC it stands on the mound; from about 140 BC it grows at the crossroads
 * between the trunk road and the mound; from 715 the caliphs' town lies west of the trunk road; after 1068
 * what is left lies between the mosque's tower and the church. From 1883 the colony, and from 1950 the estates, stand
 * apart from it.
 *
 * Set pieces come first, one plot each: most stages here stand alone, so `only` gives a plot nothing but the stages
 * named. Then the houses in rows along the lanes. A house site is a place and a stretch of years: `houses` cuts out of
 * it the years in which a set piece or a road has the ground, and writes a plot for each stretch that is left. So a set
 * piece may be moved without moving houses by hand.
 */
const HASH = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  h ^= h >>> 13;
  h = Math.imul(h, 0x5bd1e995);
  return ((h ^ (h >>> 15)) >>> 0) % 9973;
};
/** A steady fraction 0..1 for an id and a purpose. */
const roll = (id: string, what: string) => HASH(`${what}:${id}`) / 9973;
/** A year between two, by the plot's own roll. */
const between = (id: string, what: string, a: number, c: number) => a + Math.floor(roll(id, what) * (c - a + 1));
const round = (v: number) => Math.round(v * 100) / 100;
/** A plot on which only the named stages stand. Its seed comes from its id, so a plot added anywhere changes no other. */
const only = (lineage: string, id: string, x: number, z: number, rotY: number, stages: string[], o: Partial<Plot> = {}): Plot => {
  const all = LINEAGES[lineage].stages.map((s) => s.def.id);
  for (const s of stages) if (!all.includes(s)) throw new Error(`${id}: no stage ${s}`);
  return { id, lineage, x: round(x), z: round(z), rotY, seed: HASH(id), skip: all.filter((s) => !stages.includes(s)), ...o };
};
const by = (e: { year: number; note?: string }) => ({ year: e.year, note: e.note! });

const STREET = 4.75; // from the middle of a lane to the fronts along it, with its later pavement
const MAIN = 5.6;
const FOOT = 1.7;

/** Points along every street, on the plan and in the world, and half its breadth with the pavement. */
const dots = (list: typeof ways) =>
  list.map((r) => {
    const at: [number, number][] = [];
    for (let i = 0; i + 1 < r.pts.length; i++) {
      const [[x, z], [u, v]] = [r.pts[i], r.pts[i + 1]];
      const n = Math.max(1, Math.round(Math.hypot(u - x, v - z) / 2));
      for (let k = 0; k <= n; k++) at.push([x + ((u - x) * k) / n, z + ((v - z) * k) / n]);
    }
    return { id: r.id === 'south-lane' ? 'west-street' : r.id, at, half: { main: 5.3, lane: 4.3, path: 0.8, highway: 8 }[r.kind], from: r.since ?? -Infinity, to: r.until ?? Infinity };
  });
const [STRAIGHT, BENT] = [dots(ways), dots(roads)];
/** How far a street reaches over a piece of ground, and the way off it. */
function over(b: Block, r: (typeof BENT)[number]): [deep: number, x: number, z: number] {
  let out: [number, number, number] = [0, 0, 0];
  for (const [x, z] of r.at) {
    const [dx, dz] = [x - b.x, z - b.z];
    if (Math.abs(dx) + Math.abs(dz) > b.w + b.d + 12) continue;
    const [u, v] = [dx * b.cos - dz * b.sin, dx * b.sin + dz * b.cos];
    const [pu, pv] = [Math.abs(u) - b.w, Math.abs(v) - b.d];
    const inside = pu < 0 && pv < 0;
    const far = inside ? Math.max(pu, pv) : Math.hypot(Math.max(pu, 0), Math.max(pv, 0));
    if (r.half - far <= out[0]) continue;
    const [nu, nv] = inside ? (pu > pv ? [-Math.sign(u), 0] : [0, -Math.sign(v)]) : far > 1e-6 ? [(-Math.sign(u) * Math.max(pu, 0)) / far, (-Math.sign(v) * Math.max(pv, 0)) / far] : [0, 0];
    out = [r.half - far, nu * b.cos + nv * b.sin, -nu * b.sin + nv * b.cos];
  }
  return out;
}
/** A piece of ground of the plan as it lies in the world, along streets that bend: moved off a street that bends over it, by as much as it did not reach over that street on the plan. */
function lies(x: number, z: number, rotY: number, w: number, d: number, from: number, to: number): Block & { rotY: number } {
  const plan = block(x, z, w, d, rotY);
  const meant = new Map<string, number>();
  const near = BENT.filter((r) => r.from < to && r.to > from);
  for (const r of STRAIGHT) if (r.from < to && r.to > from) meant.set(r.id, Math.max(meant.get(r.id) ?? 0, over(plan, r)[0]));
  const worst = (b: Block): [number, number, number] => {
    let most: [number, number, number] = [0, 0, 0];
    for (const r of near) {
      const o = over(b, r);
      const extra = o[0] - (meant.get(r.id) ?? 0);
      if (extra > most[0]) most = [extra, o[1], o[2]];
    }
    return most;
  };
  const front = settle(x, z, rotY, d / 2);
  const [a, c] = [bend(x - Math.sin(rotY) * (d / 2), z - Math.cos(rotY) * (d / 2)), bend(x + Math.sin(rotY) * (d / 2), z + Math.cos(rotY) * (d / 2))];
  const side = Math.atan2(c[0] - a[0], c[1] - a[1]);
  const gap = Math.atan2(Math.sin(side - front.rotY), Math.cos(side - front.rotY));
  let best: { b: Block; rotY: number; cost: number } | undefined;
  // (a large plot between two streets may lie truer along the one at its side)
  for (const share of [0, 0.5, 1]) {
    const turn = front.rotY + gap * share;
    const q = share ? { x: front.x + (Math.sin(front.rotY) - Math.sin(turn)) * (d / 2), z: front.z + (Math.cos(front.rotY) - Math.cos(turn)) * (d / 2) } : front;
    let b = block(q.x, q.z, w, d, turn);
    for (let i = 0; i < 16; i++) {
      const m = worst(b);
      if (m[0] <= 0.15) break;
      b = block(b.x + m[1] * m[0], b.z + m[2] * m[0], w, d, turn);
    }
    const moved = Math.hypot(b.x - q.x, b.z - q.z);
    const cost = worst(b)[0] * 3 + moved * 0.3 + share;
    if (!best || cost < best.cost) best = { b, rotY: turn, cost };
    if (best.cost < 0.8) break;
  }
  return { ...best!.b, rotY: best!.rotY };
}
/** A plot of the plan as it lies in the world (town/bend.ts). A house of prayer keeps its own bearing. */
function world(p: Plot): Plot {
  const all = stays(p);
  if (Math.abs(Math.sin(2 * p.rotY)) > 0.01 || !all.length) {
    const [x, z] = bend(p.x, p.z);
    return { ...p, x: round(x), z: round(z) };
  }
  const big = all.map((s) => sizeOf(p.lineage, s.stage));
  const { x, z, rotY } = lies(p.x, p.z, p.rotY, sizeOf(p.lineage, all[0].stage)[0], Math.max(...big.map((s) => s[1])), all[0].from, all[all.length - 1].to);
  return { ...p, x: round(x), z: round(z), rotY };
}

// ================================================================== set pieces

// (`ruinFor` and `until`: in a town that is lived in a ruin is carted away for its stone or its earth)
const pieces: Plot[] = [
  // ---- the spring at the north foot of the mound, the ford and the bridges on the trunk road
  only('water', 'spring', 215, -137.2, N, ['spring-pool'], { keep: 'spring-pool', hero: true }),
  only('bridge', 'trunk-bridge', X.trunk, Z.wadi, S, ['ford', 'roman-bridge', 'lion-bridge'], { keep: 'lion-bridge', hero: true }),
  only('bridge', 'girder-bridge', X.rail, Z.wadi, S, ['girder-bridge'], { since: 1892, keep: 'girder-bridge' }),
  only('bridge', 'motorway-bridge', X.motorway, Z.wadi, S, ['motorway-bridge'], { since: 1978, keep: 'motorway-bridge' }),
  only('bridge', 'viaduct-1', X.fast, Z.wadi, S, ['rail-viaduct'], { since: 2018, keep: 'rail-viaduct' }),
  only('bridge', 'viaduct-2', X.fast, Z.wadi + 64, S, ['rail-viaduct'], { since: 2018, keep: 'rail-viaduct' }),
  // ---- the mound
  only('gate', 'town-gate', GATE.x, GATE.z, S, ['first-wall', 'rampart-gate', 'six-chamber-gate', 'four-chamber-gate', 'hasmonean-gate', 'dug-gate'], { keep: 'dug-gate', hero: true, ruinFor: 260 }),
  only('hall', 'ruler', 191, 9.6, E, ['ruler-palace', 'governors-residence', 'governors-building', 'assyrian-residency', 'hasmonean-house'], { hero: true, ruinFor: 160 }),
  only('temple', 'high-place', 262, -35.6, E, ['broad-room-temple', 'standing-stones', 'raised-temple', 'altar-shrine', 'dug-high-place'], { keep: 'dug-high-place', hero: true, ruinFor: 150 }),
  only('market', 'storehouse', 240, 8, W, ['pillared-storehouse'], { ruinFor: 150 }),
  only('water', 'water-tunnel', 142, 6, S, ['water-tunnel'], { since: -1600, keep: 'water-tunnel' }),
  only('villa', 'mound-house', 144.5, -48.2, S, ['patrician-house', 'steward-house'], { ruinFor: 140 }),
  ...WALL_HOUSES.map((h, i) => only('quarter', `wall-houses-${i + 1}`, h.x, h.z, h.rotY, ['wall-houses'], { since: -900 + i * 9, lag: 0.0001 + i * 0.012, ruinFor: 130})),
  // ---- the foot of the mound: rock press, tombs, presses, farms, fort
  only('works', 'rock-press', 176, Z.tombs + FOOT + 17, N, ['rock-winepress'], { hero: true, until: -300 }),
  only('tomb', 'cave-tomb', 214, 117, N, ['village-cave'], { keep: 'village-cave' }),
  only('tomb', 'shaft-tombs', 242, 117, N, ['shaft-tombs'], { since: -2300, keep: 'shaft-tombs' }),
  only('tomb', 'family-tomb', 270, 117, N, ['family-chamber'], { since: -1550, keep: 'family-chamber', hero: true }),
  only('tomb', 'bench-tomb', 298, 117, N, ['bench-tomb'], { since: -750, keep: 'bench-tomb' }),
  only('tomb', 'rolling-stone-tomb', 326, 117, N, ['rolling-stone-tomb'], { since: 20, keep: 'rolling-stone-tomb' }),
  only('farm', 'terraced-farm', 482, 45, W, ['terraced-farm'], { ruinFor: 300 }),
  only('works', 'oil-works', 56, Z.south + 2 + 17, N, ['oil-works'], { since: -680, ruinFor: 200 }),
  only('fort', 'casemate-fort', X.trunk - MAIN - 22, -60, E, ['casemate-fort'], { ruinFor: 250 }),
  only('works', 'house-press', 17, Z.south + STREET + 17, N, ['underground-press'], { since: -200, ruinFor: 120 }),
  only('farm', 'tower-farm', 437.2, -20, E, ['tower-farm'], { since: 40, ruinFor: 250 }),
  // ---- the Roman town at the crossroads
  only('synagogue', 'old-synagogue', 52, 45, SYNAGOGUE, ['benched-hall', 'mosaic-synagogue'], { hero: true, ruinFor: 90 }),
  only('villa', 'painted-mansion', -16.4, -88.3, N, ['painted-mansion'], { since: 20, ruinFor: 70 }),
  only('market', 'column-street', X.cardo, -131, S, ['column-street'], { since: 220, ruinFor: 200, hero: true }),
  only('temple', 'podium-temple', -14.5, -133.2, S, ['podium-temple'], { since: 205, ruinFor: 60 }),
  only('hall', 'basilica-hall', 57, -132.2, N, ['basilica-hall'], { since: 215, ruinFor: 250 }),
  only('bath', 'roman-bath', -17, -88.3, N, ['roman-bath'], { since: 230, ruinFor: 150, hero: true }),
  only('water', 'street-fountain', 47.5, -91.3, S, ['street-fountain'], { since: 130, ruinFor: 150 }),
  only('station', 'road-station', X.trunk + 11.2, -198, W, ['road-station'], { since: 130, ruinFor: 260 }),
  only('villa', 'mosaic-house', 24, Z.jaffa - 4 - 16, S, ['mosaic-house'], { since: 300, ruinFor: 260, hero: true }),
  only('tomb', 'roman-mausoleum', 112, Z.jaffa + 5.2 + 10, N, ['roman-mausoleum'], { since: 300, keep: 'roman-mausoleum' }),
  only('church', 'martyrs-church', 25, -44, W, ['martyr-basilica', 'crusader-cathedral', 'tomb-chapel', 'rebuilt-church'], { since: 490, keep: 'rebuilt-church', hero: true }),
  only('inn', 'pilgrim-hostel', -14, -13.6, W, ['pilgrim-hostel'], { since: 520, ruinFor: 250 }),
  only('works', 'wine-factory', X.trunk - STREET - 17.4, 186, E, ['wine-factory'], { since: 480, ruinFor: 300 }),
  only('farm', 'monastery-farm', X.trunk + STREET + 19, 176, W, ['monastery-farm'], { since: 480, ruinFor: 300 }),
  // ---- the caliphs' town
  only('mosque', 'great-mosque', -76.6, -71.2, N, ['great-mosque', 'patched-mosque', 'sultans-mosque', 'white-tower', 'tower-among-ruins'], { since: 720, keep: 'tower-among-ruins', hero: true }),
  only('hall', 'governors-palace', -75.4, -17.2, S, ['governors-palace'], { since: 720, ruinFor: 200 }),
  only('market', 'suq', -63, -133.9, S, ['shop-rows', 'vaulted-suq'], { since: 740, keep: 'vaulted-suq', ruinFor: 200 }),
  only('water', 'reservoir', X.west - STREET - 15.3, -84, E, ['arched-cistern'], { since: 789, keep: 'arched-cistern' }),
  only('works', 'dye-works', -131, -130.9, S, ['dye-works'], { since: 780, ruinFor: 180 }),
  only('villa', 'reception-house', -170, -88.3, N, ['reception-house', 'notable-house'], { since: 760, keep: 'notable-house', ruinFor: 250, lag: 0.15 }),
  only('synagogue', 'lane-synagogue', -165, -34, SYNAGOGUE, ['lane-synagogue'], { since: 1030, ruinFor: 150 }),
  // ---- the Mamluk and Ottoman town
  only('fort', 'keep', KEEP.x, KEEP.z, W, ['crusader-keep'], { since: 1140, keep: 'crusader-keep', hero: true }),
  only('mosque', 'crossroads-mosque', 8, -15.6, MOSQUE, ['crossroads-mosque'], { since: 1269, keep: 'crossroads-mosque' }),
  only('tomb', 'saints-shrine', SHRINE.x, SHRINE.z, MOSQUE, ['domed-shrine'], { since: 1274, keep: 'domed-shrine' }),
  only('inn', 'post-khan', X.trunk + MAIN + 22, -190, W, ['post-khan'], { since: 1320, until: 1840 }),
  only('bath', 'hammam', -131, 33, N, ['hammam'], { since: 1330, keep: 'hammam' }),
  only('church', 'friars', X.trunk + MAIN + 20, 55.5, W, ['friars-hospice', 'latin-church'], { since: 1400, keep: 'latin-church' }),
  only('fort', 'road-fort', X.trunk + MAIN + 28, -249, W, ['road-fort'], { since: 1573 }),
  only('school', 'fountain-school', -56.6, -0.8, S, ['fountain-school'], { since: 1730, keep: 'fountain-school', hero: true }),
  only('works', 'soap-works', -134, 65, S, ['soap-works'], { since: 1750, keep: 'soap-works' }),
  only('inn', 'town-khan', -64, 57.2, S, ['town-khan'], { since: 1800, keep: 'town-khan', hero: true }),
  // ---- the peasants' yards south of the old town
  ...[-174, -129, -93, -61, -13, 19].map((x, i) =>
    only('quarter', `peasant-yards-${i + 1}`, x, Z.south + STREET + 15, N, ['fellah-yard'], { since: i < 3 ? 1300 : i < 5 ? 1500 : 1700, lag: [0.02, 0.09, 0.05, 0.34, 0.4, 0.66][i], until: 1951 + (i % 3) })),
  // ---- village farms, to 1948
  only('farm', 'village-farm-1', 34, Z.farms - 2 - 20, S, ['village-farm'], { since: 1700, lag: 0.02, ruinFor: 2, hero: true }),
  only('farm', 'village-farm-2', -300, Z.jaffa - 5 - 20, S, ['village-farm'], { since: 1700, lag: 0.35, until: 1940 }),
  // ---- the late Ottoman town
  only('fort', 'road-tower', 284, Z.jaffa - MAIN - 8.2, S, ['road-tower'], { since: 1860 }),
  only('inn', 'coach-hotel', 20, Z.jaffa - MAIN - 17, S, ['coach-hotel'], { since: 1872, keep: 'coach-hotel' }),
  only('school', 'mission-school', X.west - STREET - 16.2, -35, E, ['mission-school'], { since: 1882, keep: 'mission-school' }),
  only('hall', 'saraya', -70, Z.jaffa - MAIN - 15, S, ['saraya'], { since: 1902, keep: 'saraya' }),
  only('villa', 'grove-mansion', -300, Z.jaffa + MAIN + 20.8, N, ['grove-mansion'], { since: 1890, keep: 'grove-mansion' }),
  only('water', 'grove-well', -347, Z.jaffa + MAIN + 17.4, N, ['grove-well'], { since: 1882, keep: 'grove-well' }),
  // ---- the colony
  // (their trees stand behind the pavement; the four yards just fill the ground between the avenue and the station
  // street, 43.48 m apart, so that the fence between two of them is one fence and not two)
  ...[-411.72, -368.24, -324.76, -281.28].map((x, i) => only('quarter', `colony-street-${i + 1}`, x, Z.colony - 17, S, ['colony-street'], { since: 1883, lag: [0, 0.16, 0.45, 0.8][i], keep: 'colony-street' })),
  only('synagogue', 'colony-synagogue', -410, 240, SYNAGOGUE, ['colony-synagogue'], { since: 1889, keep: 'colony-synagogue' }),
  only('school', 'colony-school', -366, Z.colony + MAIN + 15.2, N, ['colony-school'], { since: 1889, keep: 'colony-school' }),
  only('works', 'colony-winery', -399, Z.colony2 + STREET + 22, N, ['colony-winery'], { since: 1890, keep: 'colony-winery' }),
  only('water', 'colony-tower', -288, Z.colony + MAIN + 11, N, ['colony-tower'], { since: 1925, keep: 'colony-tower' }),
  only('inn', 'garden-hotel', -325, Z.colony + MAIN + 15.4, N, ['garden-hotel'], { since: 1935, keep: 'garden-hotel' }),
  // ---- the farms at the foot of the mound
  only('farm', 'templer-farm', 121, Z.farms - 16.3, S, ['templer-farm'], { since: 1903, keep: 'templer-farm' }),
  only('farm', 'training-farm', 190, Z.farms - STREET - 20, S, ['training-farm'], { since: 1909, keep: 'training-farm' }),
  only('farm', 'kibbutz', 300, Z.farms - 31.4, S, ['stockade', 'kibbutz-farm'], { since: 1937, keep: 'kibbutz-farm' }),
  // ---- the railway and what came with it
  only('station', 'railway-station', X.rail + 12.2, -86, E, ['railway-station'], { since: 1891, keep: 'railway-station', hero: true }),
  only('station', 'junction', X.rail + 7.9, 60, E, ['junction'], { since: 1920, keep: 'junction' }),
  only('quarter', 'bungalows', -395, 40, S, ['railway-bungalows'], { since: 1941, keep: 'railway-bungalows' }),
  only('fort', 'police-fort', -300, Z.jaffa - MAIN - 30.4, S, ['police-fort'], { since: 1941, keep: 'police-fort' }),
  only('tomb', 'war-cemetery', X.trunk - MAIN - 23.9, -382, E, ['war-cemetery'], { since: 1918, keep: 'war-cemetery' }),
  only('school', 'government-school', -165, Z.jaffa - MAIN - 17.3, S, ['government-school'], { since: 1932, keep: 'government-school' }),
  only('bath', 'cinema', -212.5, Z.jaffa - MAIN - 20.2, S, ['cinema'], { since: 1934, keep: 'cinema' }),
  only('market', 'market-hall', -164, Z.jaffa + MAIN + 17.2, N, ['market-hall'], { since: 1935, keep: 'market-hall' }),
  only('station', 'bus-station', -114, Z.jaffa - MAIN - 22, S, ['bus-station'], { since: 1938, keep: 'bus-station' }),
  only('villa', 'garden-villa', VILLA.x, VILLA.z, W, ['garden-villa'], { since: 1936, keep: 'garden-villa' }),
  // ---- the camp and the estates
  ...[[36, 0], [102, 0.5]].map(([x, lag], i) => only('quarter', `camp-${i + 1}`, x, Z.camp - 19, S, ['transit-camp'], { since: 1950, lag })),
  ...([[-76, Z.estate, 0, 2014], [-178, Z.estate, 0.12], [-5.4, Z.estate, 0.2, 2015], [57.2, Z.estate, 0.33], [-140, Z.estate2, 0.45], [-3, Z.estate2, 0.6], [57.6, Z.estate2, 0.85]] as [number, number, number, number?][]).map(([x, z, lag, until], i) =>
    only('quarter', `walkup-${i + 1}`, x, z - MAIN - 23.2, S, ['walkup-estate'], { since: 1957, lag, ...(until ? { until } : { keep: 'walkup-estate' }), ...(i === 1 ? { hero: true } : {}) })),
  ...([[-76, 0], [-4, 0.3]] as [number, number][]).map(([x, lag], i) => only('quarter', `tower-${i + 1}`, x, Z.estate - MAIN - 22.2, S, ['renewal-tower'], { since: 2018, lag, keep: 'renewal-tower' })),
  ...([[-76, 0], [-138, 0.3], [-2, 0.5], [58, 0.9]] as [number, number][]).map(([x, lag], i) => only('quarter', `slab-${i + 1}`, x, Z.estate2 + MAIN + 20.2, N, ['slab-estate'], { since: 1972, lag, keep: 'slab-estate' })),
  only('synagogue', 'estate-synagogues', -171, 180, SYNAGOGUE, ['estate-synagogues'], { since: 1955, keep: 'estate-synagogues' }),
  only('synagogue', 'concrete-synagogue', -8, 182, SYNAGOGUE, ['concrete-synagogue'], { since: 1968, keep: 'concrete-synagogue' }),
  only('school', 'estate-school', -76, Z.estate2 - MAIN - 23.2, S, ['estate-school'], { since: 1956, lag: 0.4, keep: 'estate-school' }),
  only('market', 'shopping-centre', -70, Z.farms - MAIN - 20.2, S, ['shopping-centre'], { since: 1960, keep: 'shopping-centre' }),
  only('bath', 'culture-house', -121, Z.estate + MAIN + 22.2, N, ['culture-house'], { since: 1958, keep: 'culture-house' }),
  only('bath', 'sports-centre', 56.5, Z.farms - STREET - 25.2, S, ['sports-centre'], { since: 1992, keep: 'sports-centre' }),
  only('hall', 'town-hall', -223.6, Z.jaffa + MAIN + 22.2, N, ['town-hall'], { since: 1967, keep: 'town-hall' }),
  only('school', 'library', X.avenue + MAIN + 20.4, 108, W, ['library'], { since: 2008, keep: 'library' }),
  only('tomb', 'soldiers-cemetery', CEMETERY.x, CEMETERY.z, S, ['soldiers-cemetery'], { since: 1950, keep: 'soldiers-cemetery' }),
  only('works', 'factory-1', -401, Z.works - STREET - 25.2, S, ['factory'], { since: 1955, keep: 'factory' }),
  only('works', 'factory-2', -545, Z.works - STREET - 25.2, S, ['factory'], { since: 1955, lag: 0.4, keep: 'factory' }),
  only('water', 'pumping-station', -224, -236, S, ['pumping-station'], { since: 1964, keep: 'pumping-station' }),
  only('market', 'mall', 343.6, Z.jaffa - MAIN - 33, S, ['mall'], { since: 1995, keep: 'mall' }),
  only('station', 'fast-station', X.fast + 11, 108, E, ['fast-station'], { since: 2018, keep: 'fast-station' }),
];
// ================================================================== houses

/** The ground the set pieces and the roads have, and when. */
interface Held {
  b: Block;
  from: number;
  to: number;
}
const held: Held[] = pieces.flatMap((p) =>
  stays(p).map((s): Held => {
    const [w, d] = sizeOf(p.lineage, s.stage);
    return { b: block(p.x, p.z, w, d, p.rotY), from: s.from, to: s.to };
  }));
// (the ground of the mosque and of the church is theirs from their first building on, in ruin or not)
for (const [id, w, d] of [['great-mosque', 60, 64], ['martyrs-church', 32, 56]] as const) {
  const p = pieces.find((k) => k.id === id)!;
  held.push({ b: block(p.x, p.z, w, d, p.rotY), from: p.since!, to: Infinity });
}
for (const r of ways) {
  const early = (r.until ?? 9999) <= 0;
  const half = r.kind === 'path' ? (early ? 1.2 : 1.5) : r.kind === 'main' ? 5.3 : early ? 1.8 : 4.4;
  for (const b of strips(r.pts, half)) held.push({ b, from: r.since ?? -Infinity, to: r.until ?? Infinity });
}
/** The years within a stretch in which a rectangle of ground is free. */
function open(b: Block, from: number, to: number): [number, number][] {
  let out: [number, number][] = [[from, to]];
  for (const h of held)
    if (h.from < to && h.to > from && meet(b, h.b, -0.35))
      out = out.flatMap(([a, c]): [number, number][] => {
        const l: [number, number][] = [];
        if (a < h.from) l.push([a, Math.min(c, h.from)]);
        if (c > h.to) l.push([Math.max(a, h.to), c]);
        return h.from >= c || h.to <= a ? [[a, c]] : l;
      });
  return out;
}
const HOME = LINEAGES.home.stages;
/** One kind of house on a site: from when it is wanted there, how soon it comes, and what becomes of it. */
interface Want {
  stages: string[];
  /** The years in which the first of the stages may be built here. */
  build: [number, number];
  /** The ground is given up in this year. */
  until?: number;
  /** It may only be begun once what stood on the site before has been cleared away: it waits for that. */
  after?: boolean;
  extra?: (id: string, from: number, to: number) => Partial<Plot>;
}
const homes: Plot[] = [];
const used = new Set<string>();
const taken: { b: Block; from: number; to: number }[] = [];
/** The set pieces and the houses as they lie in the world: where a street bends, two rows back to back may come too close. */
const lying: { b: Block; from: number; to: number }[] = [];
for (const p of pieces) for (const s of stays(p)) {
  const [w, d] = sizeOf(p.lineage, s.stage);
  const q = world(p);
  lying.push({ b: block(q.x, q.z, w, d, q.rotY), from: s.from, to: s.to });
}
/** Houses of the kinds wanted on a site, wherever and whenever its ground is free. */
function houses(id: string, x: number, z: number, rotY: number, wants: Want[]): void {
  for (const w of wants) {
    const first = HOME.find((s) => s.def.id === w.stages[0])!;
    const [bw, bd] = sizeOf('home', w.stages[0]);
    const b = block(x, z, bw, bd, rotY);
    const i = HOME.indexOf(first);
    const span = (first.builtUntil ?? HOME[i + 1]?.from ?? 2025) - first.from;
    const end = first.end && first.end.fate !== 'renew' ? first.end.year : Infinity;
    for (const [free, c] of open(b, w.build[0], w.until ?? Infinity)) {
      const a = w.after ? taken.reduce((v, t) => (t.from <= v && t.to > v && meet(b, t.b, -0.2) ? t.to : v), free) : free;
      if (w.stages[0] === 'balcony-block' && c < Infinity) continue;
      const last = Math.min(w.build[1], c - 25, end - 15);
      if (last < a) continue;
      const year = Math.round(a + roll(`${id}-${w.stages[0]}`, 'year') ** 1.2 * (last - a));
      const to = Math.min(c, w.until ?? Infinity);
      if (taken.some((t) => t.from < Math.min(to, end) && t.to > year && meet(b, t.b, -0.2))) continue;
      const pid = `${id}-${{ 'courtyard-house': 'c', 'pillared-house': 'p', 'open-court-house': 'g', 'ritual-bath-house': 'r', 'roman-town-house': 't', 'arched-house': 'a', 'burgess-house': 'f', 'vaulted-house': 'v', 'central-hall-house': 'h', 'balcony-block': 'b', 'oval-house': 'o', 'broad-room-house': 'w' }[w.stages[0]]}${used.has(`${id}-${w.stages[0]}`) ? '2' : ''}`;
      const q = lies(x, z, rotY, bw, bd, year, to);
      if (lying.some((t) => t.from < Math.min(to, end) && t.to > year && meet(q, t.b, -0.75))) continue;
      used.add(`${id}-${w.stages[0]}`);
      const p = only('home', pid, x, z, rotY, w.stages, { since: year, lag: Math.min(0.999, Math.max(0, (year - first.from + 0.3) / span)) });
      const extra = w.extra?.(pid, year, to) ?? {};
      Object.assign(p, extra);
      const leave = Math.min(to, extra.until ?? Infinity);
      if (leave < Infinity) {
        p.until = leave;
        delete p.keep;
      }
      if (p.struck && p.struck.year >= leave - 5) delete p.struck;
      homes.push(p);
      const s = stays(p);
      if (s.length) {
        taken.push({ b, from: s[0].from, to: s[s.length - 1].to });
        lying.push({ b: q, from: s[0].from, to: s[s.length - 1].to });
      }
      break;
    }
  }
}
const seq = (from: number, step: number, n: number) => Array.from({ length: n }, (_, i) => round(from + i * step));
/** A row of house sites along a lane: `along` lists their places on it, `line` is where their middles lie. */
const row = (id: string, along: number[], line: number, rotY: number, wants: (id: string, i: number) => Want[]) =>
  along.forEach((v, i) => {
    const pid = `${id}-${i + 1}`;
    const turned = Math.abs(Math.sin(rotY)) > 0.5;
    houses(pid, turned ? line : v, turned ? v : line, rotY, wants(pid, i));
  });
/** The row north of a lane (its fronts to the south), and the row south of it. */
const above = (lane: number, off: number) => lane - off - 8;
const below = (lane: number, off: number) => lane + off + 8;

// ---- on the mound
/** Whether a house here stands on the level inside the wall. */
const inside = (x: number, z: number, r: number) => [[-r, -r], [r, -r], [r, r], [-r, r]].every(([u, v]) => rim(x + u, z + v)[0] < -14.6) && relief(x, z) > 15.9;
/** Struck by a disaster: rebuilt within a generation, or cleared away, or neither. */
const struck = (id: string, e: { year: number; note?: string }, share: number, again: [number, number], gone: [number, number], back = 0.55): Partial<Plot> => {
  if (roll(id, `hit${e.year}`) > share) return {};
  const k = roll(id, `after${e.year}`);
  return { struck: { ...by(e), ...(k < back ? { rebuilt: between(id, 'again', ...again) } : k < 0.94 ? { cleared: between(id, 'gone', ...gone) } : {}) } };
};
const canaan: Want = {
  stages: ['courtyard-house'], build: [-1750, -1610], until: -1075,
  extra: (id) => ({ ruinFor: between(id, 'dug', 6, 60), ...struck(id, canaan1550, 0.55, [-1535, -1470], [-1500, -1440], 0.85) }),
};
// (most of its ground is built on again within two generations of 1050 BC, the rest while the gate of six chambers stands)
const israel = (site: string): Want => ({
  stages: ['pillared-house'], build: [-1050, roll(site, 'soon') < 0.65 ? -1006 : -905], until: -455,
  extra: (id) => ({ ruinFor: between(id, 'dug', 30, 130), ...struck(id, assyria733, 0.5, [-722, -680], [-700, -660], 0.75) }),
});
/** The small town under Persia and the Greek kings: a few houses at a time, each on ground long clear of what was burnt in 586 BC. */
const OPEN_COURT: Record<string, [number, number]> = {
  'upper-nw-2': [-450, -290], 'upper-nw-3': [-446, -250], 'ring-e-2': [-438, -262], 'lower-n-3': [-420, -236],
  'upper-sw-4': [-300, -142], 'upper-nw-5': [-275, -142], 'ring-w-3': [-255, -142], 'ring-e-1': [-240, -142], 'lower-s-2': [-232, -142],
};
const greek = (site: string): Want[] => {
  const s = OPEN_COURT[site];
  return s ? [{ stages: ['open-court-house'], build: [s[0], s[0]], until: s[1], after: true }] : [];
};
/** The thin town of the Hasmoneans on the mound: a third of the ground, left for the crossroads within three generations. */
const hasmonean = (id: string): Want[] => (roll(id, 'third') < 0.36 ? [{ stages: ['ritual-bath-house'], build: [-139, -112], until: between(id, 'left', -92, -52) }] : []);
/** Ground at the rim that the earth rampart of 1650 BC covers: no house of that town stands here. */
const RAMPART_FOOT = ['ring-w-7', 'upper-ne-5'];
const moundRow = (id: string, xs: number[], line: number, rotY: number) =>
  row(id, xs.filter((x) => inside(x, line, 7.8)), line, rotY, (pid) => [...(roll(pid, 'late') < 0.12 || RAMPART_FOOT.includes(pid) ? [] : [canaan]), ...(roll(pid, 'iron') < 0.1 ? [] : [israel(pid)]), ...greek(pid), ...hasmonean(pid)]);
const WESTERN = seq(203, -12.05, 9);
const EASTERN = [226.5, 238.55, 250.6, 262.65, 274.7, 291, 303.05, 315.1];
moundRow('ring-w', WESTERN, below(-66, 1.9), N);
moundRow('ring-e', EASTERN, below(-66, 1.9), N);
moundRow('upper-nw', WESTERN, above(-30, 1.9), S);
moundRow('upper-ne', EASTERN.filter((x) => x < 245 || x > 280), above(-30, 1.9), S);
moundRow('upper-sw', WESTERN, below(-30, 1.9), N);
moundRow('upper-se', EASTERN.filter((x) => x < 245 || x > 280), below(-30, 1.9), N);
// (before the storehouse was built there were houses on its ground; the gate street had them on its east side)
const early = (id: string): Want[] => (roll(id, 'late') < 0.1 ? [] : [canaan]);
row('gate-street-e', [-4, 8], 215 + 3 + 8, W, early);
row('gate-yard', [241, 253, 265], 27 - 1.7 - 8, S, early);
moundRow('lower-n', [268.4, 291, 303.05, 315.1], above(6, 1.9), S);
moundRow('lower-s', [268.4, 291, 303.05, 315.1], below(6, 1.9), N);

/*
 * The first town: oval houses, set down as each family pleased, about the paths on the top of the hill, most of them
 * rebuilt as broad-room houses about 2900 BC. [x, z, turn in degrees, year (3300 BC if not given), and whether it is
 * an oval house only (o) or a broad-room house only (w)]
 */
const FIRST: [number, number, number, number?, ('o' | 'w')?][] = [
  [226, 16, 200], [201, 14, -70], [186, -16, 60], [226.5, -21, -80], [199, -34, 95], [226, -57, 170], [190, -53, 10], [168, -34, 15, -3180], [160, 2, 160],
  [241.5, -28, 20, -3230], [252, 10, -100], [277, -4, 110, -3120], [145, -26, 30, -3090], [236, -1, 90, -3060], [150, -54, 150, -3150], [178, 8, 140, -3210], [212, -72, 0, -3020, 'o'], [244, -66, 190, -2980],
  [180, -68, 30, -2890, 'w'], [128, -34, 80, -2860, 'w'], [298, -20, -90, -2840, 'w'], [270, 18, 180, -2850, 'w'], [128, -8, 60, -2880, 'w'], [304, 0, -110, -2790, 'w'], [165, 20, 200, -2820, 'w'],
];
const firstTown: Plot[] = FIRST.map(([x, z, deg, since, kind], i): Plot => {
  const id = `first-house-${i + 1}`;
  const hero = i === 0;
  const p = only('home', id, x, z, (deg * Math.PI) / 180, kind === 'o' ? ['oval-house'] : kind === 'w' ? ['broad-room-house'] : ['oval-house', 'broad-room-house'], { until: between(id, 'gone', -2440, -2260) });
  if (since !== undefined) Object.assign(p, kind === 'w' ? { since, lag: (since + 2900.4) / 1150 } : { since, lag: (since + 3300.4) / 400 });
  // (the oval houses give way to the new kind one after another)
  if (!kind && since === undefined) p.lag = Math.round(roll(id, 'turn') * 60) / 1000;
  if (hero) p.lag = 0;
  return p;
});

// ---- at the crossroads: Jewish houses to 135, the Roman and Christian town from 300, and its later life
const judaea = (early: number, late: number): Want => ({
  stages: ['ritual-bath-house'], build: [early, late], until: 176,
  extra: (id) => ({ ruinFor: between(id, 'dug', 5, 34), ...struck(id, revolt66, 0.45, [70, 84], [78, 92]) }),
});
/** The Roman town: close rows on the streets, on the ground of the houses ruined in 135. */
const inRoman = (id: string) => roll(id, 'roman') > 0.1;
const roman = (id: string): Want[] => (inRoman(id) ? [{ stages: ['roman-town-house'], build: [140, 178], until: 300, after: true }] : []);
/** Townhouses of the Crusaders' town by the church, and a few in the caliphs' square: they stand to 1270. */
const burgess = (id: string, share = 0.85): Want[] => (roll(id, 'frank') < share ? [{ stages: ['burgess-house'], build: [1120, 1180], until: 1270, after: true }] : []);
const christian = (id: string): Want => ({
  stages: ['arched-house'], build: [300, inRoman(id) ? 324 : 400], until: between(id, 'goes', 1084, 1170),
  extra: (pid, from) => ({ ruinFor: between(pid, 'dug', 15, 90), ...(from < 345 && roll(pid, 'g') < 0.3 ? struck(pid, gallus352, 1, [356, 380], [365, 395]) : struck(pid, quake749, 0.45, [753, 790], [770, 830])) }),
});
/** Houses on ground that was free only once a Roman building had gone. */
const after749 = (id: string): Want => ({
  stages: ['arched-house'], build: [700, 990], until: between(id, 'goes', 1078, 1140),
  extra: (pid) => ({ ruinFor: between(pid, 'dug', 10, 60), ...struck(pid, quake1033, 0.4, [1036, 1050], [1040, 1060]) }),
});
/** The old town: lived in from the Mamluks to the 1950s. `core` sites are built early and more often last. */
const oldTown = (id: string, core: boolean): Want[] => {
  const stay = roll(id, 'stay') < (core ? 0.58 : 0.42);
  const gone = between(id, 'cleared', 1952, 1963);
  const extra = (pid: string, from: number): Partial<Plot> => ({
    ...(stay ? { keep: 'vaulted-house' } : { until: gone }),
    ...(from < 1340 ? struck(pid, plague1348, 0.4, [1362, 1400], [1375, 1460]) : from < 1900 && roll(pid, 'q') < 0.14 ? struck(pid, quake1927, 1, [1929, 1933], [1930, 1935]) : {}),
  });
  if (core) return [{ stages: ['vaulted-house'], build: [1270, 1335], extra }];
  // (outer plots: given up after the plague, built on again from about 1690)
  return roll(id, 'mamluk') < 0.45
    ? [{ stages: ['vaulted-house'], build: [1275, 1345], until: between(id, 'left', 1390, 1470), extra: () => ({}) }, { stages: ['vaulted-house'], build: [1690, 1885], extra }]
    : [{ stages: ['vaulted-house'], build: [1690, 1890], extra }];
};
const cross = (core = true, frank = 0) => (id: string): Want[] => [judaea(-138, 12), ...roman(id), christian(id), after749(id), ...burgess(id, frank), ...oldTown(id, core)];
/** Some houses of the square lie in ruins from 1068 until the Mamluks come. */
const long = (id: string) => roll(id, 'left standing') < 0.3;
const caliphs = (id: string): Want => ({
  stages: ['arched-house'], build: [716, 800], until: long(id) ? between(id, 'goes', 1165, 1262) : between(id, 'goes', 1076, 1130),
  extra: (pid, from) => ({ ruinFor: long(id) ? 200 : between(pid, 'dug', 8, 70), ...(from < 745 && roll(pid, 'q749') < 0.3 ? struck(pid, quake749, 1, [752, 775], [765, 790]) : struck(pid, quake1033, 0.5, [1036, 1050], [1040, 1060])) }),
});
const square = (core: boolean, frank = 0) => (id: string): Want[] => [caliphs(id), ...burgess(id, frank), ...oldTown(id, core)];
/** Beyond the square: lived in only under the caliphs. */
const suburb = (id: string): Want[] => [caliphs(id)];

row('cardo-n', [8.6], below(Z.back, STREET), N, cross());
row('cardo-s', [8.6], above(Z.church, STREET), S, cross(true, 0.92));
row('market-en', [36, 48], above(Z.market, STREET), S, cross(true, 0.7));
row('church-s', [-27.4, -15.4, -3.4, 8.6, 20.6, 32.6, 44.6], below(Z.church, STREET), N, cross(true, 0.92));
row('trunk-e2', [-41, -20, -8], X.trunk + MAIN + 8, W, cross(true, 0.92));
row('market-en2', [-15.4, -3.4, 8.5, 21], above(Z.market, STREET), S, cross(true, 0.7));
row('market-es', [-27.4, -15.4, -3.4, 8.6, 20.6, 41, 53], below(Z.market, STREET), N, cross(true, 0.7));
row('trunk-e', [44, 56, 68], X.trunk + MAIN + 8, W, cross());
row('alley-w', [42, 54], X.alley - FOOT - 8, E, cross());
row('alley-w2', [42, 54], X.alley - FOOT - 24.6, W, cross(false));
row('south-en', [-1, 10.7, 23.2, 41, 53], above(Z.south, STREET), S, cross());
row('jaffa-e', [-52, -28, -10, 44, 56, 68], above(Z.jaffa, MAIN), S, (id) => [judaea(-60, 25), ...roman(id), christian(id), after749(id)]);
row('back-e', [-27, -15, -3, 9], above(Z.back, STREET), S, (id) => [judaea(-120, 25), ...roman(id), christian(id), after749(id), ...oldTown(id, true)]);
row('jaffa-es', [-27, -15, -3, 9], below(Z.jaffa, MAIN), N, (id) => [judaea(-120, 25), ...roman(id), christian(id), after749(id), ...oldTown(id, true)]);
row('hall-e', [47, 59, 71], below(Z.jaffa, MAIN), N, (id) => [judaea(-110, 25), ...roman(id), after749(id), ...oldTown(id, false)]);
row('fountain-e', [43, 55], above(Z.church, STREET), S, (id) => [judaea(-120, 25), ...roman(id), after749(id), ...oldTown(id, true)]);
// (a line of houses west of the trunk road, on ground that the caliphs' town was laid out over)
row('trunk-w', [-137, -125, -113, -96, -84, 0, 12, 24, 36, 48, 60], X.trunk - MAIN - 8, E, (id) => [{ ...christian(id), until: between(id, 'goes', 700, 712), build: [300, 520] }]);
// ---- the caliphs' town, west of the trunk road
row('jaffa-w', seq(-179, 12.05, 6).concat([-98.6, -86.5]), below(Z.jaffa, MAIN), N, square(false));
row('back-n', seq(-179, 12.05, 6).concat([-98.6, -86.5]), above(Z.back, STREET), S, square(true));
row('back-s', [-151, -139, -127], below(Z.back, STREET), N, square(true));
row('north-n', seq(-179, 12.05, 5), above(Z.north, STREET), S, square(true));
row('north-s', seq(-179, 12.05, 6), below(Z.north, STREET), N, square(true));
row('blind-n', seq(-173, 12.05, 5), above(-20, FOOT), S, square(false));
row('market-wn', seq(-179, 12.05, 6).concat(seq(-98.8, 12.05, 4)), above(Z.market, STREET), S, square(true, 0.3));
row('palace-n', seq(-98.8, 12.05, 5), above(-12, FOOT), S, (id) => oldTown(id, false));
row('market-ws', seq(-179, 12.05, 6).concat(seq(-99, 12.05, 5)), below(Z.market, STREET), N, square(true, 0.3));
row('west-e', [41, 53], X.west + STREET + 8, W, square(false));
row('west-e2', [41, 53], X.west + STREET + 24.6, E, square(false));
row('khan-w', [41.6, 53.6], X.east + STREET + 8, W, square(true));
row('khan-w2', [41, 53, 65], -72, S, (id) => [caliphs(id)]);
row('south-wn', seq(-179, 12.05, 6).concat([-99, -87, -75, -63, -51]), above(Z.south, STREET), S, square(false));
row('south-ws', seq(-179, 12.05, 6).concat([-99, -87, -75, -63, -51]), below(Z.south, STREET), N, suburb);
row('west-w', [-9, 3.05, 22, 34, 46, 58, 70], X.west - STREET - 8, E, (id) => [caliphs(id), ...(roll(id, 'late') < 0.5 ? oldTown(id, false) : [])]);
row('jaffa-n', seq(-190, 12.05, 12).map((x, i) => (i ? x : x - 0.8)), above(Z.jaffa, MAIN), S, suburb);

// ---- houses with a central hall, on the road to the station
const hallHouse = (id: string): Want[] => [{ stages: ['central-hall-house'], build: [1895, 1929], extra: () => (roll(id, 'gone') < 0.2 ? { until: between(id, 'when', 1968, 1990) } : { keep: 'central-hall-house' }) }];
row('station-road-n', [-249, -235, -222, -209, -196, -354, -367, -380, -393, -406, -419], above(Z.jaffa, MAIN + 1), S, hallHouse);
row('station-road-s', [-242, -229, -216, -203, -381, -394], below(Z.jaffa, MAIN + 1), N, hallHouse);
row('station-street', [-133, -120, -107, -94, -81, -8], X.station + MAIN + 9, W, hallHouse);
row('avenue-w', [-103, -90, -77, -64], X.avenue - MAIN - 9, E, hallHouse);

// ---- blocks of flats with balconies, one to a garden
const flats = (from: number, to: number) => (): Want[] => [{ stages: ['balcony-block'], build: [from, to], extra: () => ({ keep: 'balcony-block' }) }];
const flatRow = (id: string, along: number[], line: number, rotY: number, from: number, to: number) => row(id, along, line, rotY, flats(from, to));
flatRow('colony-flats', [-353, -333, -313, -293, -273], Z.colony2 + STREET + 10, N, 1935, 1956);
flatRow('avenue-flats', [195, 216], X.avenue + MAIN + 10, W, 1950, 1964);
flatRow('avenue-flats-s', [274, 295], X.avenue + MAIN + 10, W, 1957, 1968);
flatRow('avenue-flats-w', [-45, -24, -3, 18, 39, 60, 81, 102, 123, 144], X.avenue - MAIN - 10, E, 1936, 1972);
flatRow('avenue-flats-e', [-30, -9, 12, 33, 54, 75], X.avenue + MAIN + 10, W, 1938, 1975);
flatRow('estate-flats-1', [-57, -78, 30, 50.5, 71], Z.estate + MAIN + 10, N, 1953, 1968);
flatRow('estate-flats-2', [-186, -165.5, -145, -124.5, -104], Z.farms - MAIN - 10, S, 1957, 1972);
flatRow('estate-flats-3', [-58, -78.5, -99, -119.5, -140, -160.5, -181], Z.farms + MAIN + 10, N, 1958, 1974);
flatRow('estate-flats-4', [-24, -3], Z.farms - STREET - 10, S, 1960, 1980);
flatRow('estate-flats-5', [-24, -3.5, 17, 37.5, 58, 78], Z.farms + STREET + 10, N, 1960, 1985);
flatRow('estate-flats-6', [-186], Z.estate2 - MAIN - 10, S, 1964, 1980);
// (in the old town, where houses came down in the 1950s)
const INFILL = (): Want[] => [{ stages: ['balcony-block'], build: [1964, 1988], extra: () => ({ keep: 'balcony-block' }) }];
for (const [k, lane] of [Z.back, Z.north, Z.market, Z.south].entries())
  for (const side of [-1, 1]) row(`infill-${k + 1}${side < 0 ? 'n' : 's'}`, seq(-178, 6.5, 22), lane + side * (STREET + 10), side < 0 ? S : N, INFILL);
for (const [k, lane] of [Z.back, Z.church, Z.market, Z.south].entries())
  for (const side of [-1, 1]) row(`infill-e${k + 1}${side < 0 ? 'n' : 's'}`, seq(-25, 6.5, k ? 13 : 6), lane + side * (STREET + 10), side < 0 ? S : N, INFILL);

const planned: Plot[] = [...pieces, ...firstTown.map((p, i) => (i === 0 ? { ...p, hero: true } : p)), ...homes];
/** The plots as they lie in the world. */
export const plots: Plot[] = planned.map(world);
/** And brought back on to the plan, which has straight streets: what the town's own files reckon with. */
export const drawn: Plot[] = plots.map((p, i) => {
  const q = planned[i];
  const [x, z] = unbend(p.x, p.z);
  const [a, c] = [bend(x - 4, z), bend(x + 4, z)];
  const turn = p.rotY - Math.atan2(a[1] - c[1], c[0] - a[0]);
  const off = Math.atan2(Math.sin(turn - q.rotY), Math.cos(turn - q.rotY));
  return Math.hypot(x - q.x, z - q.z) < 0.06 && Math.abs(off) < 0.05 ? q : { ...q, x, z, rotY: Math.abs(off) < 0.05 || Math.abs(Math.sin(2 * q.rotY)) > 0.01 ? q.rotY : q.rotY + off };
});
