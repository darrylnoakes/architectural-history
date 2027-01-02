import { P, mix, oliveTree, tint, type BuildingDef } from '@ah/kit';
import { Mass, SHADE, furrows, lampPost, ox, tree, type Side } from './shared';

/** 1909 on: a farm that taught town-bred immigrants to farm. A walled yard, and a stately house in front of it. */
export const trainingFarm: BuildingDef = {
  id: 'training-farm',
  name: 'Zionist training farm',
  style: 'Late Ottoman and Mandate period, European manner',
  date: '1909',
  summary:
    'A farm that was also a school. The Zionist movement bought land in the plain, and young Jewish immigrants from the towns of eastern Europe worked here for wages under a manager while they learned to farm. ' +
    'The yard is a small fortress, closed on all sides by stables with bedrooms over them. Outside stands a larger house built in memory of Theodor Herzl, the founder of political Zionism, who died in 1904; a forest of olives was to be planted in his name. ' +
    'Farms at Ben Shemen (1908), Kinneret (1908) and Hulda (1909) were of this kind. Quarrels over the wage system led some of the workers to found the first communal settlements.',
  materials: ['soft sandstone and limestone', 'lime plaster', 'red tiles shipped from Marseille', 'pine boards'],
  lookFor: [
    { label: 'Stepped gable', note: 'A north European fashion, set down in a field of young olives. It is chosen for this invented house: the Herzl House at Hulda is credited to the architect Joseph Barsky and described as a mixed, eastern style.', at: [0, 8.6, 13.4] },
    { label: 'Yard gate', note: 'One arch wide enough for a loaded wagon, shut at night. The outer walls have only small, high windows.', at: [0, 3.9, 4.6] },
    { label: 'Dormitories over the stables', note: 'Here the workers sleep above the animals and come down an open wooden gallery. At Hulda a workers’ house was built into the yard wall with the stables and stores, and others slept in the basement of the big house.', at: [-11.6, 4.8, -6] },
    { label: 'Olives in rows', note: 'Planted as young trees at even distances, unlike the old scattered groves of the villages. At Hulda only about 3,000 of the first 12,000 took root, and later planting was mainly of pines.', at: [16.8, 1.8, 13.6] },
  ],
  modelledOn: 'The Herzl House at Hulda (1909), which has been restored, with its farmyard, and the farm at Ben Shemen. The look of the house and the plan of the yard are invented.',
  influences: ['marseilles-tiles'],
  revisions: [
    { year: 1929, note: 'In the riots of August 1929 Arab crowds attacked and burnt the farm at Hulda, and the British took its defenders away; it stood empty for about two years. Here the shutters are charred, a stretch of roof has gone and the yard is bare.' },
    { year: 1960, note: 'By 1960 the farm has been mended and is a youth hostel and field school, with beds for visiting classes, a lawn and picnic tables under grown pines. This later use is invented: the house at Hulda itself stood neglected for decades before it was restored in the 1990s.' },
  ],
  build(b) {
    const stone = b.pick([P.kurkarSandstone, tint(P.kurkarSandstone, 0.03), P.mizziLimestone]), dressed = P.melekeLimestone, plaster = P.limePlasterLevant, tile = b.pick([P.marseillesTile, tint(P.marseillesTile, -0.03)]);
    const hostel = b.since(1960), burnt = b.since(1929) && !hostel, M = new Mass();
    const shut = burnt ? 0x2f2a27 : P.doorGreenLevant, soot = 0x4b4541;

    // ---- yard 30 by 24 m, in ranges 5 m deep with their backs to the fields
    const X = 15, zb = -18.6, zf = 4.6, d = 5, h1 = 3, h2 = 5.9;
    M.floor(-X + d, X - d, zb + d, zf - d, 0.04, hostel ? P.leaf : tint(P.gravel, 0.02));
    M.box(-X, X, 0, h2, zb, zb + d, stone);
    M.box(-X, -X + d, 0, h2, zb + d, zf, stone);
    M.box(X - d, X, 0, h2, zb + d, zf, stone);
    // the front range is lower, broken by the gate
    M.box(-X + d, -2.4, 0, 3.4, zf - d, zf, stone);
    M.box(2.4, X - d, 0, 3.4, zf - d, zf, stone);
    M.box(-2.4, 2.4, 3.3, 5.3, zf - d, zf, stone, { under: true });
    for (const [side, z] of [['+z', zf], ['-z', zf - d]] as const) {
      const s = side === '+z' ? 1 : -1;
      b.archWall(4.8, 4.9, 0.4, dressed, { at: [0, 0, z + s * 0.12], openings: 1, openW: 3, openH: 3.9, shape: 'round', jitter: false });
    }
    for (const s of [-1, 1]) M.pane(s > 0 ? '-x' : '+x', s * 2.4, zf - d / 2, 0, d, 3.3, tint(stone, -0.06), 0.02);
    M.floor(-2.4, 2.4, zf - d, zf + 3, 0.05, tint(P.gravel, 0.02));
    for (const s of [-1, 1]) M.at(s * 1.5, 0, zf - 0.3, s * 1.2, () => M.box(s > 0 ? 0 : -1.45, s > 0 ? 1.45 : 0, 0.08, 2.7, -0.08, 0, shut));
    // plaster upstairs toward the yard, a band of dressed stone between floors
    M.pane('+z', zb + d, 0, h1 + 0.1, 2 * (X - d), h2 - h1 - 0.1, plaster, 0.02);
    for (const s of [-1, 1] as const) M.pane(s > 0 ? '-x' : '+x', s * (X - d), (zb + d + zf) / 2, h1 + 0.1, zf - zb - d, h2 - h1 - 0.1, plaster, 0.02);

    // ---- roofs
    M.roof(-X, X, zb, zb + d, h2, 1.9, tile, { ov: 0.5, hip: 2.5 });
    for (const s of [-1, 1]) {
      const [x0, x1] = s < 0 ? [-X, -X + d] : [X - d, X];
      if (s > 0 && burnt) {
        // the roof burnt off: charred rafters and a black wall head
        M.box(x0, x1, h2, h2 + 0.06, zb + d, zf, soot);
        for (let i = 0; i < 6; i++) if (i !== 3) { const z = zb + d + 1.4 + i * 3; M.rod([x0, h2, z], [(x0 + x1) / 2, h2 + (i % 2 ? 1.3 : 1.9), z + 0.1], 0.16, 0x2a2522); if (i % 2 === 0) M.rod([x1, h2, z], [(x0 + x1) / 2, h2 + 1.9, z], 0.16, 0x2a2522); }
        M.roof(x0, x1, zf - 3.4, zf, h2, 1.9, tile, { ridge: 'z', ov: 0.5, verge: 0.2, wall: stone });
      } else M.roof(x0, x1, zb + d - 0.4, zf, h2, 1.9, tile, { ridge: 'z', ov: 0.5, verge: 0.3, wall: stone });
    }
    for (const [x0, x1] of [[-X + d, -2.4], [2.4, X - d]] as const) M.roof(x0, x1, zf - d, zf, 3.4, 1.7, tile, { ov: 0.4, verge: 0, wall: stone });
    M.roof(-2.4, 2.4, zf - d, zf, 5.3, 1.5, tile, { ov: 0.5, hip: 2.2 });

    // ---- openings: small and high outside, doors and stable arches within
    const small = (f: Side, p: number, u: number, y: number) => { if (burnt) M.pane(f, p, u, y + 0.2, 1.1, 1.5, soot, 0.02); M.win(f, p, u, y, 0.75, 0.9, { frame: dressed, pane: burnt ? SHADE : undefined }); };
    for (const x of [-12, -8, -4, 0, 4, 8, 12]) { small('-z', zb, x, 3.9); if (x % 8 === 0) small('-z', zb, x, 1.7); }
    for (const z of [-16, -12, -8, -4, 0]) for (const s of [-1, 1] as const) small(s > 0 ? '+x' : '-x', s * X, z, 3.9);
    for (const x of [-7.6, -4.8, 4.8, 7.6]) { small('+z', zf, x, 1.7); }
    for (const x of [-12.5, 12.5]) for (const y of [1.6, 4]) small('+z', zf, x, y);
    for (const x of [-7, -4.6, 4.6, 7]) M.win('-z', zf - d, x, 1.5, 0.9, 1, { frame: dressed, pane: burnt ? SHADE : undefined });
    const inner: [Side, number, number[]][] = [['+z', zb + d, [-7.5, -4.5, -1.5, 1.5, 4.5, 7.5]], ['+x', -X + d, [-11.4, -8.4, -5.4, -2.4]], ['-x', X - d, [-11.4, -8.4, -5.4, -2.4]]];
    for (const [f, p, us] of inner) us.forEach((u, i) => {
      const arch = i % 2 === 0;
      M.pane(f, p, u, 0, arch ? 1.9 : 1.2, arch ? 2.5 : 1.9, dressed, 0.03);
      M.pane(f, p, u, 0, arch ? 1.5 : 0.9, arch ? 2.25 : 1.7, arch ? SHADE : shut, 0.05);
      if (i % 2) M.pane(f, p, u, h1 + 0.2, 0.95, 2.05, shut, 0.05);
      else M.win(f, p, u, 4, 0.95, 1.15, { frame: P.white, shut, bar: true, pane: burnt ? SHADE : undefined });
    });

    // ---- the gallery round three sides, on posts, and its stair
    const wood = P.stockadeTimber, gw = 1.4;
    M.box(-X + d, X - d, h1 - 0.05, h1 + 0.08, zb + d, zb + d + gw, wood, { under: true });
    for (const s of [-1, 1]) { const a = s * (X - d), c = s * (X - d - gw); M.box(Math.min(a, c), Math.max(a, c), h1 - 0.05, h1 + 0.08, zb + d + gw, zf - d - 0.4, wood, { under: true }); }
    const gx = X - d - gw + 0.1, gz = zb + d + gw - 0.1;
    for (const x of [-gx, -4.3, 0, 4.3, gx]) M.rod([x, 0, gz], [x, h2 - 0.25, gz], 0.17, wood);
    for (const s of [-1, 1]) for (const z of [-8.4, -4.6, -0.9]) M.rod([s * gx, 0, z], [s * gx, h2 - 0.25, z], 0.17, wood);
    for (const y of [h1 + 0.55, h1 + 1]) { M.rod([-gx, y, gz], [gx, y, gz], 0.08, wood); for (const s of [-1, 1]) M.rod([s * gx, y, gz], [s * gx, y, s < 0 ? -3.2 : -0.9], 0.08, wood); }
    M.lean(-X + d + 0.1, X - d - 0.1, zb + d + 0.2, zb + d + gw + 0.3, h2 - 0.35, h2 - 0.05, tile);
    for (const s of [-1, 1]) M.at(s * (X - d - 0.2), 0, (gz - 0.9) / 2 + 0.1, (-s * Math.PI) / 2, () => M.lean(-5.6, 5.6, 0, gw + 0.1, h2 - 0.35, h2 - 0.05, tile));
    for (let i = 0; i < 10; i++) M.box(-X + d + gw + 0.36 * i, -X + d + gw + 0.36 * (i + 1), 0, (h1 * (10 - i)) / 10.6, -3.2, -2.1, dressed);

    // ---- the house in front: two storeys, stepped gables to the front and back
    const w = 6, a0 = 8.4, a1 = 13.4, e = 6.2;
    M.box(-w, w, 0, 0.6, a0 - 0.1, a1 + 0.1, stone);
    M.box(-w, w, 0.6, e, a0, a1, plaster);
    M.box(-w - 0.06, w + 0.06, 3.3, 3.48, a0 - 0.06, a1 + 0.06, dressed);
    M.roof(-w, w, a0, a1, e, 2.6, tile, { ov: 0.4, verge: 0.25, wall: plaster });
    // the middle bay with its gable of steps
    for (const [z0, z1, f] of [[a1, a1 + 0.9, '+z'], [a0 - 0.6, a0, '-z']] as const) {
      M.box(-2.3, 2.3, 0, 6.6, z0, z1, plaster);
      for (let i = 0; i < 4; i++) { const k = 2.3 - i * 0.55; M.box(-k, k, 6.6 + i * 0.7, 7.3 + i * 0.7, f === '+z' ? z1 - 0.45 : z0, f === '+z' ? z1 : z0 + 0.45, plaster, { top: dressed }); for (const s of i < 3 ? [-1, 1] : [0]) M.box(s ? s * k - 0.3 - s * 0.24 : -0.74, s ? s * k + 0.3 - s * 0.24 : 0.74, 7.3 + i * 0.7, 7.4 + i * 0.7, (f === '+z' ? z1 : z0 + 0.45) - 0.52, (f === '+z' ? z1 : z0 + 0.45) + 0.07, dressed, { under: true }); }
      M.roof(-2.2, 2.2, f === '+z' ? a1 - 2.4 : z0 + 0.48, f === '+z' ? z1 - 0.48 : a0 + 2.4, 6.5, 2.2, tile, { ridge: 'z', ov: 0, verge: 0, wall: plaster });
      const p = f === '+z' ? z1 : z0;
      M.pane(f, p, 0, 0.6, 1.9, 2.75, dressed, 0.03);
      M.pane(f, p, 0, 0.6, 1.35, 2.35, shut, 0.06);
      M.win(f, p, 0, 4.1, 1.5, 1.5, { frame: dressed, bar: true, pane: burnt ? SHADE : undefined });
      M.win(f, p, 0, 7, 0.7, 0.9, { frame: dressed, pane: burnt ? SHADE : undefined });
    }
    for (let i = 0; i < 3; i++) M.box(-1.6, 1.6, 0, 0.6 - i * 0.2, a1 + 0.9 + i * 0.35, a1 + 1.25 + i * 0.35, dressed);
    for (const [f, p] of [['+z', a1], ['-z', a0]] as const) for (const x of [-4.2, 4.2]) for (const y of [1.3, 4.1]) { if (burnt) M.pane(f, p, x, y, 1.3, 2.05, soot, 0.02); M.win(f, p, x, y, 1.05, 1.45, { frame: burnt ? undefined : dressed, shut, bar: true, pane: burnt ? SHADE : undefined }); }
    for (const s of [-1, 1] as const) for (const y of [1.3, 4.1]) M.win(s > 0 ? '+x' : '-x', s * w, 10.9, y, 1.05, 1.45, { frame: dressed, shut, bar: true, pane: burnt ? SHADE : undefined });
    for (const x of [-4.6, 4.6]) { M.box(x - 0.35, x + 0.35, 7.6, 9.4, 10.6, 11.2, stone); }

    // ---- colliders
    b.collider(X * 2, d, { at: [0, 0, zb + d / 2] });
    for (const s of [-1, 1]) { b.collider(d, zf - zb - d, { at: [s * (X - d / 2), 0, (zb + d + zf) / 2] }); b.collider(X - d - 1.5, d, { at: [s * (X - d + 1.5) / 2, 0, zf - d / 2] }); }
    b.collider(w * 2, a1 - a0, { at: [0, 0, (a0 + a1) / 2] });
    b.collider(4.6, 2.2, { at: [0, 0, a1 + 0.9] });
    b.collider(3.6, 1.2, { at: [-X + d + gw + 1.8, 0, -2.65] });

    // ---- the track, and fields on either hand
    for (const s of [-1, 1]) M.floor(s < 0 ? -9 : 6.4, s < 0 ? -6.4 : 9, 5, 19.6, 0.035, tint(P.gravel, 0.02));
    M.floor(-9, 9, 5, 7.6, 0.035, tint(P.gravel, 0.02));
    if (!hostel) {
      M.floor(-21.4, -9.6, 7, 19.4, 0.025, mix(P.hamraSoil, P.rendzinaSoil, 0.4));
      M.floor(9.6, 21.4, 7, 19.4, 0.025, mix(P.hamraSoil, P.rendzinaSoil, 0.4));
    }
    M.floor(15.6, 21.4, -18.4, 5.4, 0.025, mix(P.hamraSoil, P.rendzinaSoil, 0.4));
    M.lasting(() => { if (!burnt) furrows(M, 15.9, 21.1, -18, 5, 1, 0.32, hostel ? P.vineLeaf : P.barleyField, 'z', 0.04); });
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) if (!hostel || (i + j) % 2) oliveTree(b, hostel ? 3.6 : burnt ? 2.4 : 1.9, [s * (12.2 + i * 5), 0.03, 9 + j * 4], { seed: b.seed + i + j * 2 });
    if (!hostel && !burnt) { ox(M, -4.6, -7.4, 0.9, P.whiteCityPlaster, { patch: tint(P.mudBrickCanaan, -0.18), y: 0.05 }); ox(M, 5.4, -10.4, -1.7, tint(P.mudBrickCanaan, -0.14), { y: 0.05 }); }
    if (!burnt) {
      // a hay cart in the yard until the hostel; a well head always
      M.loose(() => { if (!hostel) { M.box(3, 4.6, 0.8, 0.95, -6.6, -3.4, P.cedarBeam, { under: true }); for (const x of [2.9, 4.7]) for (const z of [-6, -4]) M.wheel(x, 0.5, z, 0.5, 0.1, P.cedarBeam, 9); M.turn([[1.2, 0], [1.25, 0.6], [0, 1.3]], 8, 3.8, 0.95, -5, P.barleyField); } });
      M.pane('+z', a1 + 0.9, 1.5, 2.1, 0.22, 0.3, P.windowLit, 0.1);
      b.light([0, 0, a1 + 2.4], 3.5, hostel ? 0xffdf9f : 0xffa050);
    }
    M.turn([[0.9, 0], [0.9, 0.7], [0.62, 0.7], [0.6, 0.1]], 12, -1.6, 0.04, -9.2, dressed);
    M.put(b);

    if (hostel) {
      const H = new Mass();
      H.floor(-21.4, -9.6, 7, 19.4, 0.025, P.leaf);
      H.floor(9.6, 21.4, 7, 19.4, 0.025, P.leaf);
      for (const [x, z] of [[13.4, 12.6], [18.6, 15], [-14.6, 15.4]] as const) { H.box(x - 0.9, x + 0.9, 0.7, 0.78, z - 0.4, z + 0.4, P.stockadeTimber, { under: true }); for (const s of [-1, 1]) { H.box(x - 0.9, x + 0.9, 0.42, 0.48, z + s * 0.8 - 0.14, z + s * 0.8 + 0.14, P.stockadeTimber, { under: true }); H.box(x + s * 0.6 - 0.05, x + s * 0.6 + 0.05, 0, 0.7, z - 0.7, z + 0.7, P.stockadeTimber); } }
      lampPost(b, H, 9.6, 6, 4.4);
      lampPost(b, H, -6, -8, 4, 5);
      H.put(b);
      for (const [x, z, h] of [[-18.6, 16.6, 8], [-18.8, 8.6, 7.4], [18.6, 16.4, 7.8], [-18.6, -14, 8], [-18.6, -4.4, 7.6]] as const) b.tree(h, { at: [x, 0, z], kind: 'pine' });
    } else tree(b, -18.4, -6, 4.6, tint(P.leaf, -0.04), { seed: 4, wide: 1.2 });
  },
};
