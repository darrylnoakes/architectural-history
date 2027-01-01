import { P, cisternHead, donkey, roofRoller, tint, waterJars, type BuildingDef } from '@ah/kit';
import { Q, SHADE, bales, boxes, flats, floors, heap, jarRow, leaves, person, sack, type Box6 } from './shared';

const W = 11, D = 18, T = 0.7;
const ZC = -6; // the middle of both buildings
const LOW = 3.1, HIGH = 4.9; // underside of the side roofs and of the middle one
const PX = 1.75; // the pillar rows, from the axis

export const pillaredStorehouse: BuildingDef = {
  id: 'pillared-storehouse',
  name: 'Pillared storehouses',
  style: 'Iron Age II, kingdoms of Israel and Judah',
  date: 'about 850 BC',
  summary:
    'Two long public buildings beside the town gate, each divided by two rows of stone pillars into three aisles. The middle aisle has a floor of beaten earth and the side ones are cobbled, with stone troughs between the pillars. ' +
    'What they were for is argued. At Beersheba the side rooms were full of pots, and the excavators call them storehouses, perhaps for taxes paid in grain, oil and wine. Those of Megiddo have mangers and tethering holes and are often called stables for horses. Others have proposed markets or barracks. They are shown here as stores. ' +
    'Buildings of this plan are known from about 1100 to 700 BC. Only the stone parts survive; the brick walls and the roof with its raised middle are worked out. None is known at Gezer itself.',
  materials: ['field stone', 'sun-dried mud brick', 'mud plaster', 'timber beams, brush and rolled earth'],
  lookFor: [
    { label: 'Row of pillars', note: 'Nine squared stones in each row carry the roof, since the timber to be had here will not span much more than three metres.', at: [6.5 - PX, 2.2, 1.0] },
    { label: 'Stone troughs', note: 'Shallow basins stand between the pillars. They held fodder if this was a stable, or goods being measured if it was a store.', at: [6.5 + PX, 0.8, -4.0] },
    { label: 'Cobbled side aisle', note: 'Cobbles drain and wear well under hooves. The middle aisle is only beaten earth.', at: [10.2, 0.3, -2.0] },
    { label: 'High windows', note: 'The roof of the middle aisle is thought to have stood higher than the others, so that light and air came in above them. No wall survives high enough to prove it.', at: [-6.5 + PX + 0.4, 4.1, -3.6] },
    { label: 'Storage jars', note: 'Grain, oil and wine came in jars of a few standard shapes. Hundreds of pots, jars like these among them, were found in the storehouses at Beersheba.', at: [3.0, 1.0, -9.0] },
    { label: 'Stone footing', note: 'Field stone keeps the damp from the mud brick above it.', at: [-12.05, 0.8, -6] },
  ],
  modelledOn: 'Generic, after the storehouses at Beersheba (excavated by Yohanan Aharoni, 1969 to 1975) and the pillared buildings of Megiddo; the size is within the range of those excavated, the setting invented',
  build(b) {
    const stone = P.fieldStone, mud = b.pick([P.mudPlasterLevant, tint(P.mudPlasterLevant, -0.02)]), roofC = tint(P.mudPlasterLevant, 0.03);
    const earth = tint(P.rendzinaSoil, -0.03);
    floors(b, [[-14.6, 14.6, 3, 17.6], [-5, 5, 17.6, 18.6], [-1, 1, -15, 3]], 0.03, earth);

    const store = (cx: number, open: boolean, seed: number) => {
      const X0 = cx - W / 2, X1 = cx + W / 2, Z0 = ZC - D / 2, Z1 = ZC + D / 2, cut = open && b.cutaway;
      const wall = { manner: 'rubble' as const, upper: { from: 1.1, color: mud }, jitter: false };
      const side = cut ? 1.9 : LOW;
      floors(b, [[X0 + 0.2, X1 - 0.2, Z0 + 0.2, Z1 - 0.2]], 0.05, earth);
      // ---- the walls: only the outer faces are laid in stones, and the narrow gap between the two is left plain
      b.sym((s) => b.ashlar(T, side, D, stone, { at: [cx + s * (W / 2 - T / 2), 0, ZC], ...wall, stones: 52, only: s * cx > 0 ? [s > 0 ? '+x' : '-x'] : [], seed: seed + s }));
      const mid = PX + 0.35;
      for (const [z, f] of [[Z1 - T / 2, '+z'], [Z0 + T / 2, '-z']] as const) {
        const front = f === '+z', h = cut && front ? 2.3 : LOW;
        b.ashlar(W - T * 2, h, T, stone, { at: [cx, 0, z], ...wall, stones: 56, only: [f], openings: front ? [{ w: 1.7, h: 2.2, through: true }] : [], seed: seed + z });
        if (!cut) b.box(mid * 2, HIGH - LOW, T, mud, { at: [cx, LOW, z], ...Q });
        if (!cut) flats(b, [[0, LOW + 0.55, 0.5, 0.8]], SHADE, [cx, 0, front ? Z1 : Z0], f, 0.03);
      }
      if (!cut) b.box(2.3, 0.22, T + 0.1, P.cedarBeam, { at: [cx, 2.2, Z1 - T / 2], ...Q });
      // ---- the roofs: the middle one a step higher, small windows between
      if (!cut) {
        b.sym((s) => {
          const xi = cx + s * mid, xo = cx + s * (W / 2), a = Math.min(xi, xo), c = Math.max(xi, xo);
          boxes(b, [[a, c, LOW, LOW + 0.3, Z0, Z1]], roofC);
          boxes(b, [[s > 0 ? xo - 0.3 : xo, s > 0 ? xo : xo + 0.3, LOW + 0.3, LOW + 0.65, Z0, Z1], [Math.min(xi, xo - s * 0.3), Math.max(xi, xo - s * 0.3), LOW + 0.3, LOW + 0.65, Z1 - 0.3, Z1], [Math.min(xi, xo - s * 0.3), Math.max(xi, xo - s * 0.3), LOW + 0.3, LOW + 0.65, Z0, Z0 + 0.3]], mud);
          boxes(b, [[Math.min(xi, xi - s * 0.4), Math.max(xi, xi - s * 0.4), LOW, HIGH, Z0 + T, Z1 - T]], mud);
          flats(b, [-6, -3, 0, 3, 6].map((u) => [u, LOW + 0.75, 0.8, 0.6]), SHADE, [xi, 0, ZC], s > 0 ? '+x' : '-x', 0.03);
          flats(b, [-6, -3, 0, 3, 6].map((u) => [u, LOW + 1.35, 1.1, 0.12]), P.cedarBeam, [xi, 0, ZC], s > 0 ? '+x' : '-x', 0.06);
          // beam ends under the high eaves
          boxes(b, Array.from({ length: 13 }, (_, i): Box6 => { const z = Z0 + 0.9 + (i * (D - 1.8)) / 12; return [Math.min(xi, xi + s * 0.32), Math.max(xi, xi + s * 0.32), HIGH - 0.16, HIGH, z - 0.07, z + 0.07]; }), P.cedarBeam);
        });
        boxes(b, [[cx - mid - 0.2, cx + mid + 0.2, HIGH, HIGH + 0.3, Z0 - 0.1, Z1 + 0.1]], roofC);
        boxes(b, [[cx - mid - 0.2, cx - mid + 0.05, HIGH + 0.3, HIGH + 0.5, Z0 - 0.1, Z1 + 0.1], [cx + mid - 0.05, cx + mid + 0.2, HIGH + 0.3, HIGH + 0.5, Z0 - 0.1, Z1 + 0.1]], mud);
        roofRoller(b, [cx + 0.3, HIGH + 0.3, ZC + 3], 0.5);
      }
      b.collider(T, D, { at: [X0 + T / 2, 0, ZC] });
      b.collider(T, D, { at: [X1 - T / 2, 0, ZC] });
      b.collider(W, T, { at: [cx, 0, Z0 + T / 2] });
      b.sym((s) => b.collider((W - 1.7) / 2, T, { at: [cx + s * (W + 1.7) / 4, 0, Z1 - T / 2] }));
      if (!open) {
        // its doors are shut
        leaves(b, 1.7, 2.2, P.cedarBeam, [cx, 0, Z1 - 0.35], '+z');
        b.collider(1.7, T, { at: [cx, 0, Z1 - T / 2] });
        return;
      }
      // ---- inside: pillars and troughs, cobbles, jars and sacks
      const run = D - T * 2;
      b.sym((s) => {
        b.pillarRow(run, 2.75, tint(P.mizziLimestone, -0.03), { at: [cx + s * PX, 0.05, ZC], axis: 'z', n: 9, size: 0.5, between: 'troughs', gaps: [0, 3, 7], lintel: cut ? 'none' : 'timber', seed: seed + 4 + s });
        for (let i = 0; i < 9; i++) b.collider(0.5, 0.5, { at: [cx + s * PX, 0, ZC - run / 2 + 0.25 + (i * (run - 0.5)) / 8] }); // the pillars; the troughs are low
        b.ashlar(2.75, run, 0, stone, { at: [cx + s * (PX + 1.65), 0.07, ZC + run / 2], rot: [-Math.PI / 2, 0, 0], manner: 'rubble', course: 0.6, stone: 0.6, stones: 48 });
      });
      const J = 0xb08a68;
      b.group({ at: [cx - 4.45, 0.12, ZC], rotY: Math.PI / 2 }, () => { jarRow(b, -7.4, 6.4, 11, 0, 0, 0.95, J); jarRow(b, -7.0, -3, 4, 0, 0.55, 0.95, J); });
      for (let i = 0; i < 6; i++) sack(b, [cx + 4.2 - (i % 2) * 0.75, 0.1, Z0 + 1.6 + Math.floor(i / 2) * 0.8], tint(P.linenSail, -0.08 - (i % 3) * 0.03), i);
      heap(b, [cx + 3.6, 0.1, ZC + 1.2], 1.1, P.wheatRipe, 0.7);
      person(b, [cx + 0.2, 0.06, ZC - 1.5], P.linenSail, { head: 0x2b2320 });
    };
    store(-6.5, false, 1);
    store(6.5, true, 11);

    // ---- the yard before the doors: a low wall, a water trough, beasts being unloaded and the day's grain being measured
    boxes(b, [[-14.8, -14.2, 0, 0.8, 3, 18], [14.2, 14.8, 0, 0.8, 3, 18], [-14.2, -5, 0, 0.8, 17.4, 18], [5, 14.2, 0, 0.8, 17.4, 18]], stone);
    boxes(b, [[-14.75, -14.25, 0.8, 1.7, 3, 17.95], [14.25, 14.75, 0.8, 1.7, 3, 17.95], [-14.25, -5, 0.8, 1.7, 17.45, 17.95], [5, 14.25, 0.8, 1.7, 17.45, 17.95]], mud);
    b.sym((s) => { b.collider(0.6, 15, { at: [s * 14.5, 0, 10.5] }); b.collider(9.3, 0.6, { at: [s * 9.6, 0, 17.7] }); });
    // the overseer's room against the wall
    b.ashlar(4.2, 2.6, 4, stone, { at: [-12, 0, 13.6], manner: 'rubble', stones: 60, only: ['+x', '+z'], upper: { from: 0.7, color: mud }, openings: [{ side: '+x', w: 0.95, h: 1.8, color: P.cedarBeam }, { side: '+z', sill: 1.5, w: 0.4, h: 0.5, color: SHADE }] });
    b.mudRoof(4.2, 4, mud, { parapet: 0.3, at: [-12, 2.6, 13.6] });
    b.collider(4.2, 4, { at: [-12, 0, 13.6] });
    donkey(b, [5.2, 0.03, 6.6], 2.7, { panniers: true });
    donkey(b, [8.2, 0.03, 8.4], 2.2, { panniers: P.linenSail });
    donkey(b, [1.4, 0.03, 13.4], 3.0, { panniers: true });
    person(b, [6.6, 0.03, 6.4], 0x8a5a42);
    person(b, [0.4, 0.03, 13.8], P.linenSail);
    person(b, [-3.2, 0.03, 7.6], 0x5b6b80, { sit: true });
    person(b, [-1.4, 0.03, 8.6], P.linenSail);
    floors(b, [[-4.6, -0.6, 5.4, 8.6]], 0.05, P.rushMat);
    heap(b, [-2.6, 0.05, 6.4], 0.95, P.wheatRipe, 0.65);
    boxes(b, [[-4.3, -3.8, 0.05, 0.4, 6.0, 6.5]], P.cedarBeam);
    for (let i = 0; i < 5; i++) sack(b, [-7.6 + (i % 3) * 0.75, 0.03, 4.4 + Math.floor(i / 3) * 0.7], tint(P.linenSail, -0.1), i * 0.7);
    bales(b, [[10.6, 0.03, 4.6, 1.2, 0.6, 0.7], [11.9, 0.03, 4.6, 1.1, 0.6, 0.7], [11.2, 0.63, 4.6, 1.1, 0.5, 0.7]], P.barleyField, P.cedarBeam);
    cisternHead(b, [11.4, 0.03, 13], 0.3);
    waterJars(b, [-9.0, 0.03, 13.8], Math.PI / 2, { n: 3 });
    // a torch by the open door
    b.box(0.08, 0.5, 0.08, P.cedarBeam, { at: [5.0, 1.7, 3.12], ...Q });
    b.box(0.13, 0.2, 0.13, P.windowLit, { at: [5.0, 2.2, 3.12], ...Q });
    b.light([5.0, 0, 3.7], 3.4, 0xff9a48);
  },
};
