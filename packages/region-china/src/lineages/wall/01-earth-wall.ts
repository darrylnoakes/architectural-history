import { P, bays, mix, tint, type BuildingDef } from '@ah/kit';
import { EARTH, outerParapet } from './curtain';
import { CANAL, EP_TOP, EW, ROAD_X, WZ, along, earthGateway, sampan, waterGrid, type XY } from './shared';

const H = EARTH.h;

export const earthWall: BuildingDef = {
  id: 'earth-wall',
  name: 'Rammed-earth wall with land and water gates',
  style: 'Wu kingdom, Spring and Autumn period',
  date: 'traditionally 514 BC',
  summary:
    'By tradition the minister Wu Zixu laid out the capital of King Helü of Wu in 514 BC, with eight gates by land and eight by water, because in this country of lakes and canals boats were the carts. ' +
    'The wall is earth rammed hard between boards, layer on layer, perhaps 8 m high and much wider at the foot than the top. ' +
    'The road passes through a broader platform of earth in a passage lined with timber posts, under a gate-house; beside it the canal runs through a gap in the wall under a timber frame, from which a grid of bars was lowered into the water at night. ' +
    'Nothing of it stands: the picture comes from excavated walls of the period, among them the great walled site at Mudu west of Suzhou, which may be a Wu capital.',
  materials: ['rammed earth', 'timber posts, beams and planks', 'thatch'],
  influences: ['rammed-earth'],
  modelledOn:
    'Generic. The tradition of Wu Zixu’s city of 514 BC with eight land and eight water gates is from the Wu Yue Chunqiu (written centuries later); the earthwork follows excavated walls of the Spring and Autumn period, including the walled site at Mudu, Suzhou.',
  lookFor: [
    { label: 'Rammed earth (hangtu)', note: 'Earth packed hard with pounders between boards, a layer at a time; the layers and the holes left by the poles that held the boards show in the face.', at: [-18.5, 4.2, 2.1] },
    { label: 'Gate platform', note: 'A wider block of earth over the land gate, carrying the gate-house above the road.', at: [EP_TOP.x0 - 0.6, 6.2, EP_TOP.z1 + 0.4] },
    { label: 'Timber-lined passage', note: 'Posts close-set along both sides and beams across the top hold up the earth over the road: the way Chinese gates were built until brick arches replaced them in the Song and Yuan.', at: [ROAD_X, 4.0, 4.4] },
    { label: 'Water gate', note: 'The canal runs through the wall under a timber frame; a grid of bars lowered into the water closed it to boats at night and in war.', at: [CANAL.x, 0.4, WZ + 0.4] },
    { label: 'Gate-house', note: 'A guardroom of timber and thatch over the gate, from which the watch could see down the road.', at: [ROAD_X, H + 3.4, 0.6] },
  ],
  build(b) {
    const timber = mix(P.oak, P.tungOilWood, 0.4);
    earthGateway(b, 'earth', timber);

    // a breastwork of earth round the platform top, open where the wall walks come in
    const t = EP_TOP;
    along(b, [t.x0, t.z1], [t.x1, t.z1], H, (L) => outerParapet(b, 'earth', L));
    along(b, [t.x1, t.z0], [t.x0, t.z0], H, (L) => outerParapet(b, 'earth', L));
    for (const [a, c] of [[[t.x0, -0.6], [t.x0, t.z1]], [[t.x1, t.z1], [t.x1, -0.6]], [[t.x0, t.z0], [t.x0, -4.6]], [[t.x1, -4.6], [t.x1, t.z0]]] as [XY, XY][]) {
      along(b, a, c, H, (L) => outerParapet(b, 'earth', L));
    }

    // the gate-house: three narrow bays of posts, walls of wattle and mud, a straight thatched roof
    const xs = bays([2.0, 2.4, 2.0]).map((x) => x + ROAD_X);
    const zs = [WZ - 2.2, WZ + 2.2];
    const postH = 2.8;
    for (const x of xs) for (const z of zs) b.box(0.26, postH, 0.26, timber, { at: [x, H, z] });
    for (const z of zs) b.box(xs[3] - xs[0] + 0.4, 0.26, 0.3, tint(timber, -0.06), { at: [ROAD_X, H + postH - 0.26, z] });
    const wall = mix(P.mudPlaster, P.rammedEarth, 0.3);
    // back and ends filled; the front open in the middle bay over the road, with shutters at the sides
    b.box(xs[3] - xs[0], postH - 0.3, 0.16, wall, { at: [ROAD_X, H, zs[0]] });
    b.sym((s) => {
      b.box(0.16, postH - 0.3, zs[1] - zs[0], wall, { at: [ROAD_X + s * (xs[3] - ROAD_X), H, WZ] });
      b.box(xs[2] - xs[1] - 0.2, 1.0, 0.16, wall, { at: [ROAD_X + s * (xs[2] - ROAD_X + 1.0), H, zs[1]] });
      b.box(1.3, 0.9, 0.08, tint(timber, -0.1), { at: [ROAD_X + s * (xs[2] - ROAD_X + 1.0), H + 1.25, zs[1] + 0.05] });
    });
    b.curvedRoof(xs[3] - xs[0], zs[1] - zs[0], 2.3, mix(P.thatch, P.thatchOld, 0.55), {
      at: [0 + ROAD_X, H + postH, WZ],
      form: 'xuanshan',
      overhang: 0.9,
      verge: 0.6,
      sag: 0.05,
      upturn: 0,
      thick: 0.4,
      ridgeEnds: 'none',
      ridgeColor: P.thatchOld,
      wall,
      segs: 3,
    });
    // a ladder up from the town side of the platform
    b.loose(() => {
      b.group({ at: [ROAD_X - 4.2, 0, t.z0 - 2.6] }, () => {
        b.sym((s) => b.beam([s * 0.3, 0, -0.4], [s * 0.3, H + 0.3, 2.4], 0.1, 0.12, timber));
        for (let i = 1; i < 16; i++) {
          const f = i / 16;
          b.box(0.7, 0.07, 0.07, timber, { at: [0, f * (H + 0.3), -0.4 + f * 2.8], jitter: false });
        }
      });
    });

    // the water gate's grid, lowered for the night
    waterGrid(b, timber, 0);
    // a dugout tied up inside the gate
    b.loose(() => {
      b.group({ at: [CANAL.x - 2, CANAL.water - 0.3, -9.5] }, () => {
        b.extrude([[-3.2, 0.5], [-2.6, 0], [2.6, 0], [3.2, 0.5]], 0.9, tint(P.oak, -0.05), { rotY: Math.PI / 2 });
      });
    });
    sampan(b, CANAL.x + 1.8, 9.5, 6.5, tint(P.tungOilWood, -0.05), false);
    void EW;
  },
};
