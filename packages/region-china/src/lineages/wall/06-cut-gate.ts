import { P, car, lamp, mix, tint, type BuildingDef } from '@ah/kit';
import { battlements, curtain, masonFace } from './curtain';
import { DEEP, HALF, along, archBlock, archRing, plaque, road } from './shared';

/** The new gate block cut through the old wall: plan, height and its three openings. */
const G = { x0: -9.2, x1: 9.2, z0: -7.2, z1: 3.2, h: 8.6 };
const MAIN = { x: 0, w: 6.4, y0: 0, spring: 3.7 };
const SIDE = [-1, 1].map((s) => ({ x: s * 6.1, w: 2.1, y0: 0, spring: 2.3 }));
const ZC = (G.z0 + G.z1) / 2;
const T = G.z1 - G.z0;

export const cutGate: BuildingDef = {
  id: 'cut-gate',
  name: 'New gate cut through the wall',
  style: 'Republican',
  date: '1931',
  summary:
    'In the Republic the walled towns of the south had to let in motor roads and rickshaws, and many cut new gates through their walls. ' +
    'This one is a block of brick and concrete with one wide round arch for the road and a small arch either side for people on foot, set in a frame of pilasters and a cornice taken from the classical architecture of the West, and topped with crenellations more like a European castle than a Chinese wall. ' +
    'There is no gate tower and no gates to close: the old wall runs on either side, but the gate is a way in, not a defence.',
  materials: ['grey brick', 'concrete, rendered', 'granite plinth', 'tarmac road'],
  influences: ['treaty-ports'],
  modelledOn:
    'Jin Gate (Jinmen), Suzhou, opened through the west wall in the Republican years (first opened in 1922 and soon bricked up, then rebuilt from 1929 and reopened in 1931): one large and two small arches with Western-style crenellations. Jin Gate itself still stands; this plot follows the town plan, which loses its cut gate with the wall in 1958.',
  lookFor: [
    { label: 'Classical frame', note: 'Pilasters, a cornice and a keystone: the language of Western classical building, done in concrete over brick.', at: [4.0, 5.0, G.z1 + 0.4] },
    { label: 'Three arches', note: 'A wide arch for motor traffic, rickshaws and carts, and a narrow one either side for people on foot.', at: [SIDE[1].x, 2.6, G.z1 + 0.3] },
    { label: 'Castle crenellations', note: 'Square merlons with a stepped centre, which look more like a European castle than the slit parapets of the old wall beside them.', at: [0, G.h + 2.6, G.z1 + 0.2] },
    { label: 'Old wall', note: 'The Qing wall runs on either side, its crenellations and walk unchanged; the new gate was simply cut through it.', at: [-15, 8.6, masonFace(7.8)[0] + 0.2] },
  ],
  build(b) {
    const brick = mix(P.greyBrick, P.greyBrickDark, 0.3);
    const frame = P.concreteWhite;
    const plinth = P.jinshanGranite;

    // the road, pavements, the old wall either side
    road(b, 0, MAIN.w - 0.2, P.tarmac, { y: 0.05 });
    for (const s of SIDE) road(b, s.x, s.w + 0.6, P.paving, { y: 0.12 });
    curtain(b, 'qing', -HALF, G.x0 + 0.4, { towers: false });
    curtain(b, 'qing', G.x1 - 0.4, HALF, { towers: false });

    // the block and its arches
    archBlock(b, G.x0, G.x1, G.h, ZC, T, brick, [MAIN, ...SIDE], { vault: tint(P.concrete, -0.08) });
    for (const [z, f] of [[G.z1, 1], [G.z0, -1]] as const) {
      const zf = z + f * 0.01;
      archRing(b, MAIN.x, MAIN.w, MAIN.y0, MAIN.spring, 0.7, zf, f, frame, 11);
      for (const s of SIDE) archRing(b, s.x, s.w, s.y0, s.spring, 0.4, zf, f, frame, 7);
      // keystone
      b.box(0.8, 1.0, 0.3, frame, { at: [0, MAIN.spring + MAIN.w / 2 - 0.1, z + f * 0.15], jitter: false });
      // granite plinth, pilasters, the cornice
      for (const [xa, xb] of [[G.x0, SIDE[0].x - SIDE[0].w / 2], [SIDE[0].x + SIDE[0].w / 2, -MAIN.w / 2], [MAIN.w / 2, SIDE[1].x - SIDE[1].w / 2], [SIDE[1].x + SIDE[1].w / 2, G.x1]]) {
        b.box(xb - xa, 0.9, 0.24, plinth, { at: [(xa + xb) / 2, 0, z + f * 0.12], jitter: false });
      }
      for (const x of [-8.65, -4.15, 4.15, 8.65]) {
        b.box(0.8, 6.6, 0.3, frame, { at: [x, 0.9, z + f * 0.15], jitter: false });
        b.box(1.0, 0.3, 0.42, frame, { at: [x, 7.2, z + f * 0.2], jitter: false });
      }
      b.box(G.x1 - G.x0 + 0.6, 0.55, 0.6, frame, { at: [0, 7.5, z + f * 0.2], jitter: false });
      b.box(G.x1 - G.x0 + 0.8, 0.14, 0.75, frame, { at: [0, 8.05, z + f * 0.28], jitter: false });
    }
    plaque(b, [0, 8.75, G.z1 + 0.02], 3.6, 0.9, frame, P.greyTileLight);

    // the castle top: a raised centre over the big arch, crenellations all round
    b.box(7.6, 1.4, T, brick, { at: [0, G.h, ZC], jitter: false });
    b.box(7.8, 0.16, T + 0.2, frame, { at: [0, G.h + 1.4, ZC], jitter: false });
    const crown = { t: 0.5, base: 0.5, mw: 0.9, mh: 0.8, gap: 0.7, coping: frame };
    const plain = { t: 0.5, base: 0.6, mw: 1.1, mh: 0.9, gap: 0.8, coping: frame };
    along(b, [-3.8, G.z1], [3.8, G.z1], G.h + 1.56, (L) => battlements(b, L, brick, crown));
    along(b, [3.8, G.z0], [-3.8, G.z0], G.h + 1.56, (L) => battlements(b, L, brick, crown));
    for (const [a, c] of [[G.x0, -3.8], [3.8, G.x1]]) {
      along(b, [a, G.z1], [c, G.z1], G.h, (L) => battlements(b, L, brick, plain));
      along(b, [c, G.z0], [a, G.z0], G.h, (L) => battlements(b, L, brick, plain));
    }
    b.sym((s) => along(b, [s * G.x1, s > 0 ? G.z1 : G.z0], [s * G.x1, s > 0 ? G.z0 : G.z1], G.h, (L) => battlements(b, L, brick, plain)));

    // electric lamps by the road both sides of the gate, a motor car of the time
    for (const z of [G.z1 + 1.4, G.z0 - 1.4]) b.sym((s) => lamp(b, 'gas', [s * 4.2, 0, z], s > 0 ? -Math.PI / 2 : Math.PI / 2));
    car(b, 'thirties', P.lacquerBlack, [-1.4, 0.05, 8.5], Math.PI);
    b.tree(6, { kind: 'round', at: [-15.5, 0, -11.2] });
    b.tree(5.5, { kind: 'round', at: [15.8, 0, -11.6] });
    b.tree(5, { kind: 'round', at: [15.5, 0, DEEP - 3.2] });

    // walking: the wall stubs and the piers between the arches
    const wz = -2;
    b.collider(G.x0 + HALF, 9.2, { at: [(-HALF + G.x0) / 2, 0, wz] });
    b.collider(HALF - G.x1, 9.2, { at: [(G.x1 + HALF) / 2, 0, wz] });
    const edges = [G.x0, SIDE[0].x - SIDE[0].w / 2, SIDE[0].x + SIDE[0].w / 2, -MAIN.w / 2, MAIN.w / 2, SIDE[1].x - SIDE[1].w / 2, SIDE[1].x + SIDE[1].w / 2, G.x1];
    for (let i = 0; i < edges.length; i += 2) b.collider(edges[i + 1] - edges[i], T, { at: [(edges[i] + edges[i + 1]) / 2, 0, ZC] });
  },
};
