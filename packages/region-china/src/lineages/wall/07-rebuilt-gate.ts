import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { MASON, WALL_COLOURS, curtain, innerParapet, masonFace, outerParapet, walkY } from './curtain';
import { qingTower } from './05-qing-gate';
import { DEEP, HALF, WZ, along, archBlock, archRing, plaque, road } from './shared';

const TOP = walkY('rebuilt');
/** The gate block, its one arch, and the stair up from the town. */
const G = { x0: -8.6, x1: 8.6, z0: -7.4, z1: 3.4 };
const ARCH = { x: 0, w: 5.0, y0: 0, spring: 3.6 };
const ST = { x0: 10.5, x1: 13.5, z0: -13.8, z1: masonFace(TOP)[1] - 0.02 };
/** The park along the moat: the promenade and the edge of the bank. */
const PARK = { z0: masonFace(0)[0] + 0.8, prom: 10.6, edge: DEEP - 0.4 };

export const rebuiltGate: BuildingDef = {
  id: 'rebuilt-gate',
  name: 'Rebuilt gate and wall walk',
  style: 'Contemporary, in the Qing manner',
  date: '2012',
  summary:
    'Half a century after the wall came down, the town built a stretch of it again, with a gate, as part of a park along the moat. ' +
    'The new wall has a core of reinforced concrete faced with new grey brick and granite, and the gate tower copies the Qing towers: two storeys, three bays, a lower eave and a hip-and-gable roof with swept corners. ' +
    'It is a place to walk, not a defence: lamps light the wall walk at night, floodlights wash the face, and the bank of the moat is a lawn with a promenade and trees.',
  materials: ['concrete core', 'new grey brick', 'granite', 'timber and concrete, lacquered red', 'grey tiles'],
  influences: ['new-chinese-style'],
  modelledOn:
    'The rebuilt wall and gate at Xiang Gate (Xiangmen), on the east side of old Suzhou, put up in the early 2010s (the year is not confirmed here). The arrangement here is generic.',
  lookFor: [
    { label: 'New gate tower', note: 'A copy of a Qing gate tower: two storeys and three bays with a lower eave, built new on the gate.', at: [4.6, TOP + 6.4, WZ + 2.6] },
    { label: 'Clean new brick', note: 'Even, unweathered brick and crisp granite over a concrete core: the look of the old wall without its age.', at: [-16, 4.0, masonFace(4)[0] + 0.1] },
    { label: 'Lamps on the walk', note: 'Posts of lamps along the town side of the wall walk, which is open to visitors.', at: [-16, TOP + 1.6, masonFace(TOP)[1] + 0.6] },
    { label: 'Moat park', note: 'Lawn, trees and a promenade along the moat, where the outer ditch of the old defences was.', at: [-12, 0.6, PARK.prom] },
  ],
  build(b) {
    const c = WALL_COLOURS.rebuilt;
    const brick = c.brick;

    // ---------------------------------------------------------------- the road and the wall
    road(b, 0, ARCH.w - 0.2, c.path, { y: 0.06 });
    curtain(b, 'rebuilt', -HALF, G.x0 + 0.4, { towers: false });
    curtain(b, 'rebuilt', G.x1 - 0.4, ST.x0, { towers: false });
    curtain(b, 'rebuilt', ST.x0, ST.x1, { towers: false, inner: false });
    curtain(b, 'rebuilt', ST.x1, HALF, { towers: false });

    // ---------------------------------------------------------------- the gate
    const zc = (G.z0 + G.z1) / 2;
    archBlock(b, G.x0, G.x1, TOP, zc, G.z1 - G.z0, brick, [ARCH], { vault: tint(brick, -0.12) });
    b.sym((s) => b.box(G.x1 - ARCH.w / 2 + 0.1, MASON.footing, G.z1 - G.z0 + 0.2, c.stone, { at: [s * (G.x1 + ARCH.w / 2) / 2, 0, zc], jitter: false }));
    for (const [z, f] of [[G.z1, 1], [G.z0, -1]] as const) archRing(b, 0, ARCH.w, 0, ARCH.spring, 0.55, z, f, c.stone, 11);
    along(b, [G.x0, G.z1], [G.x1, G.z1], TOP, (L) => outerParapet(b, 'rebuilt', L));
    along(b, [G.x1, G.z0], [G.x0, G.z0], TOP, (L) => innerParapet(b, 'rebuilt', L));
    b.box(G.x1 - G.x0 - 0.8, 0.04, G.z1 - G.z0 - 1.2, c.path, { at: [0, TOP, zc - 0.1], jitter: false });
    plaque(b, [0, 6.35, G.z1 + 0.02], 2.2, 0.7, c.stone, P.greyTile);
    qingTower(b, P.lacquerRed, P.whitewash, false, { x: 0, y: TOP, z: WZ });

    // the stair up from the town
    b.stairs(ST.x1 - ST.x0, TOP, ST.z1 - ST.z0, 26, tint(brick, 0.03), { at: [(ST.x0 + ST.x1) / 2, 0, (ST.z0 + ST.z1) / 2], rotY: Math.PI });
    for (const x of [ST.x0 - 0.2, ST.x1 + 0.2]) {
      along(b, [x, ST.z0], [x, ST.z1], 0, (L) => b.extrude([[0, 0], [L, 0], [L, TOP + 0.9], [0, 0.9]], 0.4, brick, { jitter: false }));
    }

    // ---------------------------------------------------------------- the park along the moat
    const lawn = mix(P.grass, P.turf, 0.3);
    b.sym((s) => {
      const xa = s * (ARCH.w / 2 + 0.4);
      const xb = s * HALF;
      b.box(Math.abs(xb - xa), 0.05, PARK.edge - PARK.z0, lawn, { at: [(xa + xb) / 2, 0, (PARK.z0 + PARK.edge) / 2], jitter: false });
    });
    b.box(2 * HALF, 0.08, 2.4, P.paving, { at: [0, 0, PARK.prom], jitter: false });
    // granite kerb and railing on the bank of the moat
    b.box(2 * HALF, 0.35, 0.4, c.stone, { at: [0, 0, PARK.edge + 0.2], jitter: false });
    for (let x = -HALF + 1; x < HALF; x += 2.6) b.box(0.22, 0.9, 0.22, c.stone, { at: [x, 0.35, PARK.edge + 0.2], jitter: false });
    for (const y of [0.75, 1.15]) b.box(2 * HALF - 1.8, 0.06, 0.06, P.castIron, { at: [0, y, PARK.edge + 0.2], jitter: false });
    // low lamps along the promenade, benches, trees
    for (const x of [-16, -6, 6, 16]) {
      b.cyl(0.08, 0.9, P.castIron, { at: [x, 0, PARK.prom + 1.4], segs: 6 });
      b.box(0.22, 0.2, 0.22, P.windowLit, { at: [x, 0.9, PARK.prom + 1.4], jitter: false });
      b.light([x, 0, PARK.prom + 1.4], 3, 0xfff0d8);
    }
    for (const x of [-11, 11]) {
      b.box(1.8, 0.45, 0.5, P.tungOilWood, { at: [x, 0, PARK.prom - 1.6] });
      b.box(1.8, 0.45, 0.08, P.tungOilWood, { at: [x, 0.45, PARK.prom - 1.85] });
    }
    for (const [x, z, h] of [[-17, 7.2, 6], [-8.5, 6.8, 5], [8.6, 7.0, 5.5], [17.2, 7.4, 6]]) b.tree(h, { kind: 'round', at: [x, 0, z] });
    // floodlights at the foot of the wall
    for (const x of [-15, -10, 10, 15]) {
      b.box(0.36, 0.3, 0.36, P.castIron, { at: [x, 0, PARK.z0 + 0.3], jitter: false });
      b.light([x, 0, PARK.z0 + 0.3], 2.2, 0xfff0d8);
    }
    b.tree(6, { kind: 'round', at: [-16, 0, -11.4] });

    // ---------------------------------------------------------------- walking
    b.collider(G.x0 + HALF, 9.2, { at: [(-HALF + G.x0) / 2, 0, WZ] });
    b.collider(HALF - G.x1, 9.2, { at: [(G.x1 + HALF) / 2, 0, WZ] });
    b.sym((s) => b.collider(G.x1 - ARCH.w / 2, G.z1 - G.z0, { at: [(s * (G.x1 + ARCH.w / 2)) / 2, 0, zc] }));
    for (const x of [ST.x0 - 0.2, ST.x1 + 0.2]) b.collider(0.4, ST.z1 - ST.z0, { at: [x, 0, (ST.z0 + ST.z1) / 2] });
    b.collider(2 * HALF, 0.4, { at: [0, 0, PARK.edge + 0.2] });
  },
};
