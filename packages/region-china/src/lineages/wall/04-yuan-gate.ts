import { P, bays, bracketBandHeight, mix, spread, tint, type Builder, type BuildingDef } from '@ah/kit';
import { MASON, walkY } from './curtain';
import { CANAL, MG, ROAD_X, masonColliders, masonGateway, plaque, sampan } from './shared';

const TOP = walkY('yuan');
/** The tower sits on the inner land-gate block, centred over the passage. */
export const TZ = (MG.land.z0 + MG.land.z1) / 2;

/**
 * The houses on top of the water gate that hold the windlasses for letting the two gates down
 * their grooves: one over each arch, straddling the slot. Kept by the Qing.
 */
export function waterHoists(b: Builder, top: number, timber: number, plaster: number): void {
  for (const z of [MG.water.z1 - 1.2, MG.front.z0 + 1.2]) {
    b.group({ at: [CANAL.x, top, z] }, () => {
      const w = 5.0;
      const d = 2.4;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.22, 2.3, 0.22, timber, { at: [(sx * w) / 2, 0, (sz * d) / 2] });
      // half-height boarded ends, the drum of the windlass on the slot
      for (const sx of [-1, 1]) b.box(0.12, 1.1, d, tint(timber, -0.06), { at: [(sx * w) / 2, 0, 0] });
      b.log(0.24, w - 0.6, tint(timber, 0.06), { at: [0, 0.75, 0], segs: 8 });
      for (const sx of [-1, 1]) b.box(0.08, 1.0, 0.08, tint(timber, 0.1), { at: [sx * 1.9, 0.75, 0.0], rot: [0.6, 0, 0], jitter: false });
      b.curvedRoof(w, d, 1.15, P.greyTile, { at: [0, 2.3, 0], form: 'xuanshan', overhang: 0.55, verge: 0.4, sag: 0.35, upturn: 0.4, ridgeEnds: 'none', ridgeColor: P.greyTileLight, wall: plaster, segs: 3 });
    });
  }
}

/** The plain three-bay gate tower of 1351 on the land gate. */
function yuanTower(b: Builder, timber: number, plaster: number): void {
  const xs = bays([3.2, 4.2, 3.2]).map((x) => x + ROAD_X);
  const zs = bays([1.8, 3.2, 1.8]).map((z) => z + TZ);
  const W = xs[3] - xs[0];
  const D = zs[3] - zs[0];
  const colH = 3.8;
  const base = TOP + 0.3;
  b.box(W + 1.0, 0.3, D + 1.0, P.jinshanGranite, { at: [ROAD_X, TOP, TZ] });
  b.pillars(xs, zs, 0.2, colH, timber, { at: [0, base, 0], only: 'perimeter', base: P.jinshanGranite });
  const wallH = colH - 0.34;
  for (const z of [zs[0], zs[3]]) b.box(W + 0.3, 0.34, 0.26, tint(timber, -0.06), { at: [ROAD_X, base + wallH, z] });
  b.sym((s) => b.box(0.26, 0.34, D + 0.3, tint(timber, -0.06), { at: [ROAD_X + (s * W) / 2, base + wallH, TZ] }));
  // ends plastered with a door onto the walk
  b.sym((s) => {
    b.box(0.22, wallH, D, plaster, { at: [ROAD_X + (s * W) / 2, base, TZ] });
    b.panel(1.1, 2.2, tint(timber, -0.1), { at: [ROAD_X + s * (W / 2 + 0.11), base, TZ], facing: s > 0 ? '+x' : '-x' });
  });
  // both long sides: plank doors in the middle bay, plastered side bays with barred windows
  for (const [z, f] of [[zs[3], '+z'], [zs[0], '-z']] as const) {
    const zf = z + (f === '+z' ? 0.02 : -0.02);
    for (const x of spread(4, xs[1], xs[2])) b.lattice((xs[2] - xs[1] - 0.2) / 4, 2.7, timber, { at: [x, base, zf], facing: f, pattern: 'grid', lower: 0.4 });
    b.box(xs[2] - xs[1] - 0.2, wallH - 2.7, 0.22, plaster, { at: [ROAD_X, base + 2.7, z] });
    b.sym((s) => {
      const xc = ROAD_X + (s * (xs[2] - xs[0])) / 2;
      const bw = xs[1] - xs[0] - 0.2;
      b.box(bw, wallH, 0.22, plaster, { at: [xc, base, z] });
      b.lattice(1.6, 1.0, tint(timber, -0.04), { at: [xc, base + 1.5, zf + (f === '+z' ? 0.1 : -0.1)], facing: f, pattern: 'bars', cells: [7, 1] });
    });
  }
  const bracket = { size: 0.3, tiers: 2, xs, zs: [zs[0], zs[3]], perBay: 1 };
  b.bracketBand(W, D, timber, { at: [ROAD_X, base + colH, TZ], ...bracket });
  b.curvedRoof(W, D, D * 0.34, P.greyTile, {
    at: [ROAD_X, base + colH + bracketBandHeight(bracket), TZ],
    form: 'xieshan',
    overhang: 1.4,
    sag: 0.4,
    upturn: 1.1,
    sweep: 0.5,
    reach: 0.15,
    ridgeEnds: 'curl',
    ridgeColor: P.greyTileLight,
    wall: plaster,
  });
}

export const yuanGate: BuildingDef = {
  id: 'yuan-gate',
  name: 'Brick gate with barbican and water gate',
  style: 'Yuan',
  date: '1351, the barbican 1356',
  summary:
    'Under the Mongols the southern walls had been pulled down or left to decay, but in 1351, with rebellion spreading, the Yuan court let the cities rebuild them. ' +
    'The new wall was faced in brick over a stone footing, and its gates were now true arches of brick with granite rings, no longer timber-lined passages. ' +
    'In front of the land gate a barbican closed off a small court, so that an enemy who forced the outer gate was trapped under the walls; at Suzhou this was added in 1356 by the rebel Zhang Shicheng. ' +
    'Beside it the water gate is two arches one behind the other with a chamber open to the sky between, each closed by a timber gate let down in grooves in the stone.',
  materials: ['grey brick', 'granite footing and arch rings', 'timber gates with bronze studs', 'grey tiles'],
  influences: [],
  modelledOn:
    'Pan Gate (Panmen), Suzhou: its land gate with barbican and its double water gate, rebuilt in 1351 with the barbican added in 1356. At Pan Gate the outer and inner land gates are offset; here they are in line to keep the road straight.',
  lookFor: [
    { label: 'Barbican', note: 'A walled court in front of the land gate with a second, outer gate: attackers who broke through were caught in the court under fire from all sides.', at: [ROAD_X, MASON.h + 0.6, (MG.land.z1 + MG.front.z0) / 2] },
    { label: 'Brick arches', note: 'True semicircular arches of brick with rings of granite, which replaced the timber-framed passages of earlier gates.', at: [ROAD_X, 4.8, MG.front.z1 + 0.2] },
    { label: 'Water gate', note: 'Two arches over the canal one behind the other with an open chamber between; boats were checked in the chamber, like the court of the barbican.', at: [CANAL.x, 2.6, MG.front.z1 + 0.2] },
    { label: 'Gate grooves', note: 'Slots in the granite piers and through the walk above, down which a gate of planks was lowered from the windlass to close the waterway.', at: [CANAL.x + MG.water.w / 2, 0.4, MG.front.z0 + 1.2] },
    { label: 'Gate tower', note: 'A single storey of three bays over the inner land gate, plainer than the towers that came before and after.', at: [ROAD_X + 4, TOP + 4.6, TZ + 3.2] },
  ],
  build(b) {
    const timber = mix(P.lacquerBrown, P.lacquerRed, 0.3);
    const plaster = P.whitewashAged;
    masonGateway(b, 'yuan', { timber, quay: P.wukangStone });
    waterHoists(b, TOP, timber, plaster);
    // a name plaque over the outer land arch
    plaque(b, [ROAD_X, 6.2, MG.front.z1 + 0.02], 1.8, 0.6, P.jinshanGranite, P.greyTile);

    sampan(b, CANAL.x - 1.5, -10.8, 7.0, P.tungOilWood, true);
    sampan(b, CANAL.x + 1.6, 5.8, 6.0, tint(P.tungOilWood, -0.05), false);
    b.tree(6, { kind: 'round', at: [-18.2, 0, -11.6] });
    b.tree(5.5, { kind: 'round', at: [-2.6, 0, -12.0] });
    masonColliders(b);
    yuanTower(b, timber, plaster);
  },
};
