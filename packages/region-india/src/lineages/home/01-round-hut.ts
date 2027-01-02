import { P, cow, mix, neem, tint, type BuildingDef } from '@ah/kit';
import { Q, SHADE, doorSide, oneOf, opening, pot, thorns, trait } from './shared';

/** c. 600 BC: a farmer-herder's compound on the high bank. The floors are evidence, everything above them is not. */
export const roundHut: BuildingDef = {
  id: 'round-hut',
  name: 'Round hut of reeds and mud',
  style: 'Iron Age village building (Painted Grey Ware)',
  date: 'c. 600 BC',
  summary:
    'The home of a family who grew grain and kept cattle on the high bank of the river. A ring of posts with reeds tied between them is plastered inside and out with mud, and a cone of thatch keeps off the rain. ' +
    'A second hut or shed serves as store, and a fence of cut thorn keeps the cattle in and leopards out. ' +
    'Digging has reached levels of this time at Mathura, where a floor with post-holes was found, and at Sonkh near by; both have fine grey pottery painted in black. No wall or roof survives, so all that stands here above the floor is a reconstruction.',
  materials: ['wooden posts', 'reeds and bamboo', 'mud mixed with chaff', 'grass thatch', 'floors of earth and cow dung'],
  lookFor: [
    { label: 'Wattle and daub', note: 'Where the plaster has fallen you can see reeds tied to posts. Lumps of burnt mud marked by reeds and bamboo are how archaeologists recognise such walls.', at: [-1.35, 0.95, 3.9] },
    { label: 'Conical thatch', note: 'A round hut needs no long beams. The poles lean together at the top and the grass is laid over them, thick and steep enough to shed the monsoon.', at: [0.1, 3.0, 3.25] },
    { label: 'Plastered floor', note: 'Earth and cow dung, spread wet by hand and renewed every few days, dry to a clean hard surface. It is still done in villages today.', at: [0.4, 0.15, 5.6] },
    { label: 'Thorn fence', note: 'Cut branches of thorny acacia heaped in a ring make a pen that costs nothing and that no animal will push through.', at: [2.6, 0.9, -5.2] },
    { label: 'Grain pit', note: 'A pit lined with clay, with a lid of wattle, stores the harvest. This one is a guess: round pits holding ash, charcoal and grain were found at Atranjikhera, in Etah district to the east, but the excavator thought they were for fires.', at: [-3.2, 0.3, 0.2] },
  ],
  modelledOn: 'A generic hut. Post-holes set in a ring were found at Bhagwanpura in Haryana, and one round plan among the mud houses of the Mauryan levels at Sonkh, some centuries later than this; the oldest floor dug at Mathura in 1975 to 1976 had post-holes too, but its plan is not known.',
  build(b) {
    const s = doorSide(b);
    const mud = oneOf(b, 'mud', [P.mudWall, tint(P.mudWall, 0.06), P.gobarPlaster]);
    const thatch = oneOf(b, 'thatch', [P.thatch, P.thatchOld, mix(P.thatch, P.thatchOld, 0.5), tint(P.thatchOld, -0.05)]);
    const kind = Math.floor(trait(b, 'store') * 3); // the second building: a hut, a store on posts, a calf shed

    // the swept yard
    b.cyl(4.2, 0.05, tint(P.dungFloor, 0.03), { at: [0, 0, 3.6], segs: 14, ...Q });

    /** A hut of radius r with its doorway toward angle `door` (0 is the front). */
    const hut = (x: number, z: number, r: number, wallH: number, roofH: number, door: number, posts: number, over: number) => {
      const gap = 0.92 / r;
      b.group({ at: [x, 0, z], rotY: door }, () => {
        b.cyl(r + 0.4, 0.12, P.dungFloor, { segs: 14, ...Q });
        b.lathe([[r + 0.05, 0.1], [r, wallH], [r - 0.16, wallH], [r - 0.14, 0.1]], mud, { segs: 14, start: gap / 2, sweep: Math.PI * 2 - gap });
        // the dark inside, so the doorway reads as open
        b.cyl(r * 0.8, wallH - 0.1, SHADE, { at: [0, 0.12, -0.12], segs: 9, ...Q });
        for (const k of [1, -1]) b.cyl(0.07, wallH + 0.1, P.oakDark, { at: [Math.sin((k * gap) / 2) * r, 0, Math.cos((k * gap) / 2) * r], segs: 5, ...Q });
        b.box(1.05, 0.1, 0.12, P.oakDark, { at: [0, wallH - 0.02, Math.cos(gap / 2) * r], ...Q });
        // posts showing through the mud
        for (let i = 1; i < posts; i++) {
          const a = gap / 2 + ((Math.PI * 2 - gap) * i) / posts;
          b.cyl(0.055, wallH, tint(P.oak, 0.04), { at: [Math.sin(a) * (r + 0.03), 0.1, Math.cos(a) * (r + 0.03)], segs: 4, ...Q });
        }
        // the thatch: two coats, the upper stopping short of the eave, and a tied crown
        const e = r + over;
        const y = wallH - over * (roofH / e) + 0.08;
        b.lathe([[e - 0.12, y - 0.05], [e, y + 0.12], [e * 0.5, y + roofH * 0.56], [0.12, y + roofH + 0.12]], thatch, { segs: 14 });
        b.lathe([[e - 0.12, y - 0.05], [0.1, y + roofH - 0.1]], tint(thatch, -0.16), { segs: 14, ...Q });
        b.lathe([[e * 0.64, y + roofH * 0.44], [e * 0.36, y + roofH * 0.78], [0.1, y + roofH + 0.24]], tint(thatch, 0.045), { segs: 14, ...Q });
        b.cone(0.3, 0.42, tint(thatch, -0.08), { at: [0, y + roofH + 0.02, 0], segs: 7, ...Q });
      });
    };

    const r = 1.85 + trait(b, 'size') * 0.4;
    const hx = s * -0.4;
    hut(hx, 2.4, r, 1.75, 1.95 + trait(b, 'steep') * 0.8, s * 0.22, 9, 0.6);
    // a patch where the plaster has fallen from the reeds: a mesh of canes over the shadow
    b.group({ at: [hx, 0, 2.4], rotY: -s * 0.85 }, () => {
      b.box(0.95, 0.75, 0.06, tint(mud, -0.2), { at: [0, 0.62, r - 0.02], ...Q });
      for (let i = 0; i < 7; i++) b.box(0.05, 0.75, 0.05, P.reed, { at: [-0.42 + i * 0.14, 0.62, r + 0.02], ...Q });
      for (const y of [0.78, 1.08]) b.box(0.95, 0.04, 0.05, P.oak, { at: [0, y, r + 0.05], ...Q });
    });

    // the second building
    const kx = -s * 2.75;
    if (kind === 0) hut(kx, -2.6, 1.35, 1.45, 1.4, s * 1.1, 6, 0.45);
    else if (kind === 1) {
      // a granary of basketwork and mud, clear of rats and damp on forked posts
      for (const [x, z] of [[-0.7, -0.7], [0.7, -0.7], [0.7, 0.7], [-0.7, 0.7]]) b.cyl(0.09, 0.8, P.oakDark, { at: [kx + x, 0, -2.6 + z], segs: 5 });
      b.box(1.9, 0.12, 1.9, P.oak, { at: [kx, 0.8, -2.6] });
      b.lathe([[0.75, 0], [1.0, 0.7], [0.9, 1.4]], mud, { at: [kx, 0.92, -2.6], segs: 11 });
      b.lathe([[1.35, 0], [0.7, 0.75], [0, 1.25]], thatch, { at: [kx, 2.1, -2.6], segs: 11 });
      opening(b, 0.45, 0.5, 'flat', P.oakDark, [kx, 1.45, -1.62], '+z', 0.03);
    } else {
      // an open shed for calves: four posts and a slope of thatch
      for (const x of [-1.2, 1.2]) for (const z of [-1, 1]) b.cyl(0.07, z > 0 ? 1.5 : 2.1, P.oakDark, { at: [kx + x * 0.9, 0, -2.6 + z], segs: 5 });
      b.extrude([[-1.4, 2.2], [1.4, 1.4], [1.4, 1.62], [-1.4, 2.45]], 3.0, thatch, { at: [kx, 0, -2.6], rotY: -Math.PI / 2 });
      b.loose(() => b.box(2.0, 0.35, 0.8, tint(P.thatch, 0.05), { at: [kx, 0, -3.1] }));
    }

    // the grain pit: a clay rim, the dark mouth, the lid leaning by it
    const gx = -s * 3.2;
    b.lathe([[0.62, 0], [0.5, 0.18], [0.38, 0.18], [0.36, 0.06]], mud, { at: [gx, 0, 0.2], segs: 9, ...Q });
    b.cyl(0.38, 0.05, 0x3a2f26, { at: [gx, 0.03, 0.2], segs: 9, ...Q });
    b.cyl(0.48, 0.05, P.wattle, { at: [gx + 0.1, 0.4, 0.98], segs: 9, rot: [1.0, 0, 0], ...Q });

    // the hearth in the yard, and the grey ware and water pots by the door
    const fx = s * 2.6;
    b.lathe([[0.42, 0], [0.4, 0.24], [0.24, 0.24], [0.24, 0]], tint(mud, -0.1), { at: [fx, 0, 4.4], segs: 7, start: 0.5, sweep: 5.3, ...Q });
    b.loose(() => {
      b.cyl(0.2, 0.07, P.windowLit, { at: [fx, 0.03, 4.4], segs: 5, ...Q });
      pot(b, [fx, 0.22, 4.38], 0.21, 0x5a4a42);
      b.light([fx, 0, 4.4], 2.6, 0xff8a3c);
    });
    pot(b, [hx + s * 1.55, 0.05, 5.0], 0.27, P.terracotta);
    pot(b, [hx + s * 2.0, 0.05, 4.6], 0.2, 0x8f918e);
    // a saddle quern
    b.box(0.6, 0.14, 0.3, P.gritstone, { at: [hx - s * 1.3, 0.04, 5.6], rotY: 0.5, ...Q });

    // the cattle pen: thorn heaped round in a ring, with a gap and a pole across it
    const px = s * 1.6, pz = -5.4, pr = 2.35;
    const n = 13;
    const line = Array.from({ length: n }, (_, i): [number, number] => {
      const a = 0.42 + ((Math.PI * 2 - 0.84) * i) / (n - 1);
      return [px + Math.sin(a) * pr, pz + Math.cos(a) * pr];
    });
    // a low bank of old brush, and fresh branches bristling over it
    for (let i = 0; i + 1 < n; i++) b.beam([line[i][0], 0.17, line[i][1]], [line[i + 1][0], 0.17, line[i + 1][1]], 0.55, 0.36, 0x6b5f45, Q);
    thorns(b, line, 9, 1.35, 0x7d6c4c, 'thorn');
    thorns(b, line, 6, 1.15, 0x5f6442, 'leafy');
    b.beam([px - 0.95, 0.7, pz + 2.35], [px + 1.0, 0.75, pz + 2.35], 0.07, 0.07, P.oak, Q);
    cow(b, [px - 0.5, 0, pz - 0.2], trait(b, 'cow') * 6, { lying: trait(b, 'lie') < 0.5, color: oneOf(b, 'hide', [0xd9d2c4, 0xc8b8a0, 0xb48a66]) });
    if (trait(b, 'herd') < 0.4) cow(b, [px + 0.9, 0, pz + 0.3], trait(b, 'cow2') * 6, { lying: true, color: 0xb48a66 });
    else neem(b, 4.6, [-s * 2.8, 0, -6.6], { seed: b.seed });

    b.collider(r * 2, r * 2, { at: [hx, 0, 2.4] });
    b.collider(2.6, 2.6, { at: [kx, 0, -2.6] });
    b.collider(5, 5, { at: [px, 0, pz] });
  },
};
