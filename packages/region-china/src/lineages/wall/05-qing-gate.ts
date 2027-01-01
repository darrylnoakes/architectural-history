import { P, bays, bracketBandHeight, mix, spread, tint, type Builder, type BuildingDef } from '@ah/kit';
import { MASON, WALL_COLOURS, masonFace, walkY } from './curtain';
import { TZ, waterHoists } from './04-yuan-gate';
import { CANAL, MG, ROAD_X, along, masonColliders, masonGateway, plaque, sampan } from './shared';

const TOP = walkY('qing');
/** The year Pan Gate's gate tower was rebuilt and the gate restored for visitors. */
const RESTORED = 1986;

/** The stair up the town side of the wall, between the two gates. */
const ST = { x: (MG.stair.x0 + MG.stair.x1) / 2, w: MG.stair.x1 - MG.stair.x0, z0: -13.8, z1: masonFace(TOP)[1] - 0.02 };

/**
 * The two-storey gate tower over the land gate: three bays, a lower eave round the first storey, the
 * upper storey set back on the inner columns under a hip-and-gable roof with the swept corners of the
 * south. `timber` and `plaster` change when it is rebuilt.
 */
export function qingTower(b: Builder, timber: number, plaster: number, nj: boolean, at: { x: number; y: number; z: number } = { x: ROAD_X, y: TOP, z: TZ }): void {
  const X = at.x;
  const Y = at.y;
  const Z = at.z;
  const J = nj ? { jitter: false } : {};
  const xs = bays([3.4, 4.4, 3.4]).map((x) => x + X);
  const zs = bays([1.6, 3.4, 1.6]).map((z) => z + Z);
  const W = xs[3] - xs[0];
  const D = zs[3] - zs[0];
  const base = Y + 0.35;
  const colH = 3.6;
  b.box(W + 1.0, 0.35, D + 1.0, P.jinshanGranite, { at: [X, Y, Z], ...J });

  // ---------------------------------------------------------------- the lower storey
  b.pillars(xs, zs, 0.21, colH, timber, { at: [0, base, 0], only: 'perimeter', base: P.jinshanGranite, ...J });
  for (const z of [zs[0], zs[3]]) b.box(W + 0.3, 0.32, 0.26, tint(timber, -0.06), { at: [X, base + colH - 0.32, z], ...J });
  b.sym((s) => b.box(0.26, 0.32, D + 0.3, tint(timber, -0.06), { at: [X + (s * W) / 2, base + colH - 0.32, Z], ...J }));
  const wallH = colH - 0.32;
  // the ends plastered, a door in each onto the walk
  b.sym((s) => {
    b.box(0.22, wallH, D, plaster, { at: [X + (s * W) / 2, base, Z], ...J });
    b.panel(1.1, 2.3, tint(timber, -0.1), { at: [X + s * (W / 2 + 0.11), base, Z], facing: s > 0 ? '+x' : '-x', ...J });
  });
  // the outer face: plastered with small windows to shoot from; the town face: lattice doors
  b.box(W, wallH, 0.22, plaster, { at: [X, base, zs[3]], ...J });
  for (const x of [xs[0] + 1.7, X - 1.1, X + 1.1, xs[3] - 1.7]) {
    b.lattice(1.0, 0.9, tint(timber, -0.05), { at: [x, base + 1.6, zs[3] + 0.12], facing: '+z', pattern: 'bars', cells: [5, 1], backing: P.windowDark, ...J });
  }
  for (const x of spread(4, xs[1], xs[2])) b.lattice((xs[2] - xs[1] - 0.2) / 4, 2.8, timber, { at: [x, base, zs[0] - 0.02], facing: '-z', pattern: 'grid', lower: 0.35, ...J });
  b.box(xs[2] - xs[1] - 0.2, wallH - 2.8, 0.22, plaster, { at: [X, base + 2.8, zs[0]], ...J });
  b.sym((s) => {
    const xc = X + (s * (xs[2] - xs[0])) / 2;
    const bw = xs[1] - xs[0] - 0.2;
    b.box(bw, 1.0, 0.22, plaster, { at: [xc, base, zs[0]], ...J });
    for (const x of spread(3, xc - bw / 2, xc + bw / 2)) b.lattice(bw / 3, 1.8, timber, { at: [x, base + 1.0, zs[0] - 0.02], facing: '-z', pattern: 'diamond', ...J });
    b.box(bw, wallH - 2.8, 0.22, plaster, { at: [xc, base + 2.8, zs[0]], ...J });
  });
  const low = { size: 0.2, tiers: 1, xs, zs: [zs[0], zs[3]], perBay: 2 };
  b.bracketBand(W, D, timber, { at: [X, base + colH, Z], ...low, ...J });
  const y1 = base + colH + bracketBandHeight(low);

  // ---------------------------------------------------------------- the lower eave and the upper storey
  const W2 = W - 1.8;
  const D2 = D - 1.8;
  const skirtH = 1.0;
  b.eaveSkirt(W2, D2, 2.3, skirtH, P.greyTile, { at: [X, y1, Z], sag: 0.45, upturn: 1.2, ridgeColor: P.greyTileLight, ...J });
  const y2 = y1 + skirtH;
  const upH = 2.5;
  b.box(W2, y2 - base - colH + upH, D2, plaster, { at: [X, base + colH, Z], ...J });
  const xs2 = bays([2.9, 4.4, 2.9]).map((x) => x + X);
  for (const [z, f] of [[Z + D2 / 2, '+z'], [Z - D2 / 2, '-z']] as const) {
    const zf = z + (f === '+z' ? 0.02 : -0.02);
    for (const x of xs2) b.box(0.24, upH, 0.24, timber, { at: [x, y2, z], ...J });
    for (const [x0, x1] of [[xs2[0], xs2[1]], [xs2[1], xs2[2]], [xs2[2], xs2[3]]]) {
      const n = x1 - x0 > 4 ? 4 : 3;
      for (const x of spread(n, x0 + 0.15, x1 - 0.15)) b.lattice((x1 - x0 - 0.3) / n, 1.7, timber, { at: [x, y2 + 0.35, zf], facing: f, pattern: 'grid', ...J });
    }
  }
  b.box(W2 + 0.3, 0.3, D2 + 0.3, tint(timber, -0.06), { at: [X, y2 + upH - 0.3, Z], ...J });
  const up = { size: 0.24, tiers: 2, xs: xs2, zs: [Z - D2 / 2, Z + D2 / 2], perBay: 2 };
  b.bracketBand(W2, D2, timber, { at: [X, y2 + upH, Z], ...up, ...J });
  b.curvedRoof(W2, D2, D2 * 0.36, P.greyTile, {
    at: [X, y2 + upH + bracketBandHeight(up), Z],
    form: 'xieshan',
    overhang: 1.6,
    sag: 0.45,
    upturn: 1.4,
    sweep: 0.5,
    reach: 0.15,
    ridgeEnds: 'curl',
    ridgeColor: P.greyTileLight,
    wall: plaster,
    ...J,
  });

  // lanterns hung under the lower eave on the town side
  for (const x of [xs[1], xs[2]]) {
    b.loose(() => {
      b.box(0.03, 0.5, 0.03, P.black, { at: [x, base + colH - 0.5, zs[0] - 0.9], ...J });
      b.lathe([[0, 0], [0.22, 0.06], [0.3, 0.3], [0.22, 0.56], [0, 0.6]], P.neonRed, { at: [x, base + colH - 1.1, zs[0] - 0.9], segs: 8, ...J });
      b.light([x, Y, zs[0] - 0.7], 1.4, 0xffb070);
    });
  }
}

export const qingGate: BuildingDef = {
  id: 'qing-gate',
  name: 'Water and land gate with gate tower',
  style: 'Qing',
  date: 'c. 1662, the gate tower rebuilt 1986',
  summary:
    'The Qing kept the gateway of 1351 and its barbican, repairing it more than once: they raised the wall with new courses, gave it a parapet of crenellations pierced with arrow slits and a low wall on the town side, cut drains through the walk, and built a stair up from the town. ' +
    'Over the land gate stood a gate tower of two storeys and three bays, the lower storey wrapped in its own eave, the upper under a hip-and-gable roof whose corners sweep up in the manner of the south. ' +
    'The water gate still worked as before: boats passed through two arches with a chamber between, each closed by a gate let down in grooves. ' +
    'When most of the wall and its gates were pulled down from the 1950s, this one was kept; in the 1980s it was repaired and in 1986 its gate tower was built again on the old platform.',
  materials: ['grey brick', 'granite footing, arch rings and quays', 'timber, lacquered red', 'grey tiles', 'paper windows'],
  influences: [],
  modelledOn:
    'Pan Gate (Panmen), Suzhou: the only gate of the town to keep both its land gate and its water gate. The 1986 tower is described as two storeys of three bays under a double-eaved hip-and-gable roof; what stood there in the Qing is not recorded here, and the tower is shown as rebuilt throughout. As in the Yuan stage, the offset of the two land gates is straightened.',
  revisions: [{ year: RESTORED, note: 'The gate repaired and opened to visitors; the gate tower rebuilt on its platform.' }],
  lookFor: [
    { label: 'Gate tower', note: 'Two storeys of three bays: the lower eave runs right round the first storey, and the upper roof is hip-and-gable with corners swept up steeply, as in the south.', at: [ROAD_X + 4.4, TOP + 6.4, TZ + 2.6] },
    { label: 'Arrow slits', note: 'Each merlon of the raised parapet is pierced with a narrow slit to shoot through.', at: [-18, TOP + 1.5, masonFace(TOP)[0] + 0.2] },
    { label: 'Barbican', note: 'The walled court in front of the inner land gate: anyone forcing the outer gate was caught here under the walls.', at: [ROAD_X, TOP + 0.8, (MG.land.z1 + MG.front.z0) / 2] },
    { label: 'Water gate', note: 'Two arches in series with an open chamber between, each closed by a gate lowered in grooves from a windlass on the walk.', at: [CANAL.x, 2.6, MG.front.z1 + 0.2] },
    { label: 'Stair', note: 'A stair up the town side of the wall to the walk, for the guard and, later, for visitors.', at: [ST.x, 4.4, -9.6] },
    { label: 'Raised wall', note: 'A band of newer, paler brick along the top, where the Qing heightened the Yuan wall.', at: [18, MASON.h + 0.4, masonFace(MASON.h)[0] + 0.15] },
  ],
  build(b) {
    const restored = b.since(RESTORED);
    const timber = restored ? P.lacquerRed : mix(P.lacquerRed, P.lacquerBrown, 0.55);
    const plaster = restored ? P.whitewash : P.whitewashAged;
    const brick = WALL_COLOURS.qing.brick;
    masonGateway(b, 'qing', { timber: mix(P.lacquerBrown, P.lacquerRed, 0.3), quay: P.jinshanGranite });
    waterHoists(b, TOP, mix(P.lacquerBrown, P.lacquerRed, 0.3), P.whitewashAged);
    plaque(b, [ROAD_X, 6.2, MG.front.z1 + 0.02], 1.8, 0.6, P.jinshanGranite, P.greyTile);

    // the stair up from the town, with a parapet on its open side
    b.stairs(ST.w, TOP, ST.z1 - ST.z0, 26, tint(brick, 0.03), { at: [ST.x, 0, (ST.z0 + ST.z1) / 2], rotY: Math.PI });
    for (const x of [MG.stair.x0 - 0.2, MG.stair.x1 + 0.2]) {
      along(b, [x, ST.z0], [x, ST.z1], 0, (L) => b.extrude([[0, 0], [L, 0], [L, TOP + 0.9], [0, 0.9]], 0.4, WALL_COLOURS.qing.raise, { jitter: false }));
    }

    sampan(b, CANAL.x - 1.5, -10.8, 7.0, P.tungOilWood, true);
    sampan(b, CANAL.x + 1.6, 5.8, 6.0, tint(P.tungOilWood, -0.05), false);
    b.tree(6, { kind: 'round', at: [-18.2, 0, -11.6] });
    b.tree(5.5, { kind: 'round', at: [-2.6, 0, -12.0] });
    masonColliders(b);
    for (const x of [MG.stair.x0 - 0.2, MG.stair.x1 + 0.2]) b.collider(0.4, ST.z1 - ST.z0, { at: [x, 0, (ST.z0 + ST.z1) / 2] });

    // last, because it changes when the tower is rebuilt
    qingTower(b, timber, plaster, true);
    if (restored) {
      // floodlights at the foot of the outer wall
      for (const x of [-15, -3, 5, 15]) {
        b.box(0.3, 0.25, 0.3, P.iron, { at: [x, 0, MG.front.z1 + 0.6], jitter: false });
        b.light([x, 0, MG.front.z1 + 0.4], 2.4, 0xffe2b0);
      }
    }
  },
};
