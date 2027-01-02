import { P, tint, type BuildingDef, type Builder, type Vec3 } from '@ah/kit';
import { BANK, BED, WATER, lin } from './shared';

/** A dugout canoe hollowed from one log, lying along X: a pointed hull with its dark hollow showing. */
function dugout(b: Builder, at: Vec3, L: number, rotY: number, afloat = false) {
  return b.loose(() => {
    const w = 0.75;
    const plan: [number, number][] = [];
    for (let i = 0; i <= 10; i++) {
      const t = -1 + (i / 10) * 2;
      plan.push([t * (L / 2), (w / 2) * Math.pow(1 - t * t, 0.35)]);
    }
    for (let i = 9; i >= 1; i--) plan.push([plan[i][0], -plan[i][1]]);
    const y = afloat ? WATER - 0.22 : at[1];
    b.group({ at: [at[0], y, at[2]], rotY }, () => {
      b.extrude(plan, 0.5, P.bark, { rot: [-Math.PI / 2, 0, 0], at: [0, 0.25, 0] });
      b.extrude(
        plan.map(([x, z]) => [x * 0.86, z * 0.72] as [number, number]),
        0.04,
        tint(P.oakDark, -0.05),
        { rot: [-Math.PI / 2, 0, 0], at: [0, 0.5, 0], jitter: false },
      );
    });
  });
}

/** A rack of poles for drying and smoking split shad: forked posts, three rails, the fish hung in rows. */
function dryingRack(b: Builder, x: number, z: number, len: number, rotY: number, fish: number) {
  return b.loose(() => {
    b.group({ at: [x, 0, z], rotY }, () => {
      for (const px of lin(3, -len / 2, len / 2)) b.sym((s) => b.cyl(0.06, 2.1, P.oakSilver, { at: [px, 0, s * 0.35], segs: 5, jitter: false }));
      for (const y of [1.15, 1.6, 2.05]) b.sym((s) => b.log(0.04, len + 0.3, P.oakSilver, { at: [0, y - 0.04, s * 0.35], segs: 4, jitter: false }));
      for (const y of [1.15, 1.6, 2.05]) {
        for (const fx of lin(Math.round(len / 0.32), -len / 2 + 0.2, len / 2 - 0.2)) {
          b.sym((s) => b.box(0.18, 0.42, 0.03, b.pick([fish, tint(fish, -0.06), 0xb98a6a]), { at: [fx, y - 0.46, s * 0.35] }));
        }
      }
    });
  });
}

export const fishWeir: BuildingDef = {
  id: 'fish-weir',
  name: 'Lenape fishing place',
  style: 'Lenape',
  date: 'c. 1000',
  summary:
    'Every spring the shad came up the river from the sea to spawn, so many that a few weeks of fishing could feed a hamlet for months. ' +
    'Where the water ran shallow the Lenape built a weir: two low walls of river stones laid across the stream in a V pointing downstream, with stakes and brush along their tops; fish moving downstream, or driven down by people wading with a long net, were carried by the current into a long basket trap at the point. ' +
    'On the bank the catch was split, dried and smoked on racks of poles and packed away for the lean months. Families camped beside it in a bark shelter during the run, with dugout canoes, burnt and scraped out of a single tulip tree trunk, and nets of plant fibre. ' +
    'The stones were repaired season after season. Stone V-weirs can still be seen in the Delaware and its branches, but most of those that survive were built or rebuilt by later eel fishermen, and which, if any, go back to the Lenape is hard to tell.',
  materials: ['river stones', 'wooden stakes and brush', 'woven splint basket', 'tulip tree dugouts', 'bark sheets on a sapling frame', 'plant-fibre nets'],
  modelledOn:
    'Generic. Based on the V-shaped stone fish weirs recorded in the Delaware and its tributaries and on early accounts of Lenape shad fishing; the details of the trap and camp are a reconstruction',
  lookFor: [
    { label: 'Stone weir', note: 'Two low walls of river stones in a V across the shallows, pointing downstream so the current gathers the fish toward the point.', at: [3.0, -0.6, -16.9] },
    { label: 'Basket trap', note: 'A long woven basket set in the gap at the point of the V: fish swept in by the current cannot swim back out against it.', at: [-8.0, -0.4, -21.0] },
    { label: 'Drying racks', note: 'Split shad hung on racks of poles to dry in the wind and smoke over slow fires, so they keep through the winter.', at: [-6.0, 2.3, -4.0] },
    { label: 'Dugout canoes', note: 'Each is one tulip tree trunk, hollowed by burning and scraping with stone tools.', at: [6.5, 0.8, -9.8] },
    { label: 'Bark shelter', note: 'A frame of bent saplings covered with sheets of bark: shelter for a family during the weeks of the run.', at: [-13.5, 2.6, 4.0] },
  ],
  build(b) {
    const stone = P.fieldstone;
    const fish = 0xc9c3b4;

    b.box(40, 0.04, 26, tint(P.grassDry, -0.03), { at: [0, 0, 0], jitter: false });
    // the gravel shore sloping into the river
    b.extrude([[1.6, 0.03], [-0.5, BED + 0.3], [-0.9, BED], [1.6, BED]], 40, tint(P.sand, -0.08), { at: [0, 0, BANK], rotY: -Math.PI / 2 });

    // ---- the weir: two arms of stones from each bank, meeting downstream (-X on this plot) in mid-river
    const apex: [number, number] = [-6.0, -21.0]; // downstream is -X on this plot
    const arms: [number, number][] = [
      [10.5, BANK - 0.6],
      [10.5, -28.6],
    ];
    for (const [ax, az] of arms) {
      const len = Math.hypot(apex[0] - ax, apex[1] - az);
      const n = Math.round(len / 0.72);
      for (let i = 0; i < n; i++) {
        const t = i / n;
        if (t > 0.96) continue; // the gap at the point, where the trap sits
        const x = ax + (apex[0] - ax) * t + b.range(-0.15, 0.15);
        const z = az + (apex[1] - az) * t + b.range(-0.15, 0.15);
        const r = b.range(0.42, 0.6);
        b.blob(r, tint(stone, b.range(-0.06, 0.06)), { at: [x, WATER - 0.12, z], stretch: [1.25, 0.7, 1.05], detail: 0 });
        b.blob(r * 0.8, tint(stone, -0.08), { at: [x + 0.35, WATER - 0.22, z + 0.3], stretch: [1.2, 0.7, 1.0], detail: 0 });
      }
      // stakes and brush along the last stretch of each arm, toward the point
      const n2 = 8;
      for (let i = 0; i < n2; i++) {
        const t = 0.6 + (i / n2) * 0.35;
        b.cyl(0.06, 2.5, P.oakDark, { at: [ax + (apex[0] - ax) * t, BED, az + (apex[1] - az) * t], segs: 4 });
      }
      const t0 = 0.6;
      const t1 = 0.95;
      const mx = ax + (apex[0] - ax) * ((t0 + t1) / 2);
      const mz = az + (apex[1] - az) * ((t0 + t1) / 2);
      const seg = len * (t1 - t0);
      const ang = Math.atan2(apex[0] - ax, apex[1] - az);
      b.box(0.1, 0.6, seg, P.wattle, { at: [mx, WATER - 0.1, mz], rotY: ang });
    }
    // the basket trap in the gap at the point, its mouth upstream, held by stakes
    b.loose(() => {
      b.group({ at: [apex[0] - 0.2, WATER - 0.1, apex[1]], rot: [0, 0, Math.PI / 2] }, () => {
        b.cone(0.75, 3.6, P.reed, { segs: 8 });
        for (const y of [0.6, 1.5, 2.4]) b.cyl(0.75 * (1 - y / 3.6) + 0.03, 0.08, P.oak, { at: [0, y, 0], segs: 8, jitter: false });
      });
    });
    b.sym((s) => b.cyl(0.07, 3.2, P.oakDark, { at: [apex[0] - 0.3, BED, apex[1] + s * 0.95], segs: 4 }));
    b.cyl(0.07, 3.0, P.oakDark, { at: [apex[0] - 3.5, BED, apex[1]], segs: 4 });
    b.log(0.05, 2.2, P.oakSilver, { at: [apex[0] - 0.3, 0.7, apex[1]], axis: 'z', segs: 4 });

    // ---- the bank: canoes pulled up, one afloat by the weir
    dugout(b, [5.5, 0.04, -10.0], 7.0, 0.12);
    dugout(b, [9.5, 0.04, -9.2], 6.2, -0.06);
    dugout(b, [-4.0, 0, -15.2], 6.5, 0.35, true);
    // a paddle and a fish spear leaning on a canoe
    b.loose(() => {
      b.box(0.12, 0.03, 1.8, P.oak, { at: [7.8, 0.55, -8.8], rot: [0, 0.4, 0.2] });
    });

    // ---- drying and smoking racks, with a slow fire under one of them
    dryingRack(b, -6.0, -4.5, 4.4, 0.1, fish);
    dryingRack(b, -0.5, -6.5, 3.6, -0.15, fish);
    const fx = 4.0;
    const fz = -3.0;
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      b.blob(0.2, tint(stone, -0.05), { at: [fx + Math.cos(a) * 0.65, 0.1, fz + Math.sin(a) * 0.65], detail: 0 });
    }
    b.loose(() => {
      b.cyl(0.5, 0.1, 0x3a2e26, { at: [fx, 0, fz], segs: 7, jitter: false });
      b.box(0.6, 0.12, 0.6, 0xc8562c, { at: [fx, 0.08, fz], rotY: 0.4, jitter: false });
    });
    // the smoking frame over it: four posts and a grid of sticks with fish laid on it
    b.loose(() => {
      for (const [dx, dz] of [
        [-0.9, -0.9],
        [0.9, -0.9],
        [0.9, 0.9],
        [-0.9, 0.9],
      ]) b.cyl(0.06, 1.3, P.oakSilver, { at: [fx + dx, 0, fz + dz], segs: 4, jitter: false });
      for (const dz of lin(5, -0.9, 0.9)) b.log(0.035, 2.1, P.oakSilver, { at: [fx, 1.25, fz + dz], segs: 4, jitter: false });
      for (const [dx, dz] of [
        [-0.5, -0.45],
        [0.1, -0.45],
        [0.6, 0],
        [-0.3, 0.45],
        [0.4, 0.5],
      ]) b.box(0.45, 0.04, 0.2, tint(fish, -0.15), { at: [fx + dx, 1.33, fz + dz], rotY: 0.1 });

      // ---- a net hung to dry between two poles, and baskets
      b.sym((s) => b.cyl(0.06, 2.3, P.oakSilver, { at: [11.5 + s * 2.2, 0, -4.0], segs: 4, jitter: false }));
      b.log(0.04, 4.6, P.oakSilver, { at: [11.5, 2.2, -4.0], segs: 4, jitter: false });
      b.box(4.2, 1.6, 0.03, tint(P.rushMat, -0.18), { at: [11.5, 0.62, -4.0], jitter: false });
      for (const x of lin(8, 9.6, 13.4)) b.box(0.03, 1.6, 0.06, tint(P.rushMat, -0.3), { at: [x, 0.62, -4.0], jitter: false });
      for (const y of [1.0, 1.6]) b.box(4.2, 0.03, 0.06, tint(P.rushMat, -0.3), { at: [11.5, y, -4.0], jitter: false });
      for (const [x, z] of [
        [-2.6, -3.2],
        [-2.0, -2.5],
        [12.0, -1.8],
      ]) b.cyl(0.32, 0.5, P.reed, { at: [x, 0, z], rTop: 0.38, segs: 7 });
    });

    // ---- the bark shelter: bent saplings covered with overlapping sheets of bark
    const hx = -13.5;
    const hz = 4.0;
    b.group({ at: [hx, 0, hz], scale: [1.35, 1, 1] }, () => {
      b.dome(2.0, P.barkSheet, { squash: 1.1, segs: 9 });
      for (const y of [0.7, 1.4]) b.cyl(2.0 * Math.sqrt(1 - Math.pow(y / 2.2, 2)) + 0.03, 0.08, P.oakSilver, { at: [0, y, 0], segs: 9, jitter: false });
    });
    b.panel(0.9, 1.4, P.timberBlack, { at: [hx, 0, hz + 1.98], facing: '+z', shape: 'round' });
    b.box(1.6, 0.05, 1.0, P.rushMat, { at: [hx, 0, hz + 2.6], jitter: false });
    b.blob(0.32, P.barkOld, { at: [hx + 0.3, 2.25, hz], stretch: [1, 0.4, 1], detail: 0 });

    // ---- sycamores and a tulip tree along the river terrace
    b.tree(11, { at: [-16.0, 0, -9.0], kind: 'round' });
    b.tree(12, { at: [15.5, 0, -9.5], kind: 'round' });
    // firewood for the smoking fires
    b.loose(() => {
      for (let i = 0; i < 6; i++) b.log(0.09, 1.8, P.bark, { at: [1.6, (i % 3) * 0.17 + (i > 2 ? 0.17 : 0), -1.4 + (i % 3) * 0.2 + (i > 2 ? 0.1 : 0)], segs: 5 });
    });
    b.tree(9, { at: [-17.5, 0, 10.0], kind: 'round', color: P.leafDark });

    b.collider(4.2, 3.0, { at: [hx, 0, hz] });
  },
};
