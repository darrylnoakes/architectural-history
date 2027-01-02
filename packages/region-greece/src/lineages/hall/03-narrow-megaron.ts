import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { PAL, PCOL, Sheet, hole, op, palaceWall, palaceWalls, pane, rect, rubbleHeap, slab, wall } from './shared';

/*
 * Building T in the great megaron of Tiryns: two rooms in line, long and narrow, posts down the middle. It stands on
 * the plan of 02-megaron-palace, whose walls are drawn from the same list, broken down.
 */
export const narrowMegaron: BuildingDef = {
  id: 'narrow-megaron',
  name: 'A hall in the ruins',
  style: 'After the palaces',
  date: 'about 1180 BC',
  summary:
    'The palace has burnt and nobody rules from it any more. Yet people came back to its hall and set a smaller one in the ruin, a long narrow room with one row of posts down the middle, built so that the old throne place lay inside it. The great hearth was given up and floored over. ' +
    'It was probably a place to meet, for the families who now led the town. ' +
    'Remains: stone footings only. Our measures are approximate, and the reuse of the throne place is likely, not proved. The walls above, the roof and the state of the ruins round it are assumed.',
  materials: ['reused rubble', 'mud brick', 'wooden posts on stone bases', 'roof of poles, reeds and clay'],
  modelledOn:
    'Building T at Tiryns. In 1912 it was taken for a temple of Hera of the seventh century BC; Carl Blegen doubted that, and the work of Klaus Kilian and Joseph Maran places it in the early twelfth century BC',
  lookFor: [
    { label: 'Small hall, great ruin', note: 'About 21 by 7 metres, set against the right-hand wall of the burnt palace hall. The rest was left open to the sky.', at: [2.1, 3.7, -4] },
    { label: 'One row of posts', note: 'A single line of supports down the middle divides the room in two aisles. The palace hall had four columns round its fire.', at: [1.75, 2.2, -9.2] },
    { label: 'The old throne place', note: 'The new walls were laid out so that this spot stayed in use, beside the right-hand wall. Who sat there is not known.', at: [4.1, 1.6, -11.7] },
    { label: 'Altar made square', note: 'The round altar of the court was cased in a rectangular platform and used again.', at: [0, 1.1, 13.0] },
    { label: 'Burnt walls', note: 'The fire baked the clay of the palace walls red and hard. Half of the hearth lies cold outside the new wall.', at: [-5.4, 2.4, -10.5] },
  ],
  build(b) {
    const cut = b.cutaway, { X, Z0, hx, porch, cz, court, floor: FL, hall } = PAL, wood = P.oakSilver;
    const ash = mix(P.earth, P.citadelStone, 0.35), brick = mix(P.mudbrick, P.mudPlaster, 0.4), roofC = mix(P.mudPlaster, P.rendzinaSoil, 0.35);

    // ---- the burnt palace: the same walls, broken down
    slab(b, rect(-X - 0.6, X + 0.6, Z0 - 0.6, 19.8), 0, 0.05, mix(P.earth, P.bathaScrub, 0.25));
    slab(b, rect(-X + 0.6, X - 0.6, Z0 + 0.6, porch[1]), 0.05, 0.05, ash); slab(b, rect(-court, court, porch[1], cz), 0.05, 0.07, tint(P.stucco, -0.2));
    slab(b, rect(-hx - 0.1, hx + 0.1, Z0 + 0.1, porch[1]), 0.05, FL - 0.05, tint(P.stucco, -0.17));
    slab(b, rect(-hx - 0.95, hx + 0.95, porch[1], porch[1] + 0.45), 0.05, 0.27, P.porosStone); slab(b, rect(-hx - 0.95, hx + 0.95, porch[1] + 0.45, porch[1] + 0.9), 0.05, 0.12, P.porosStone);
    b.deck(hx * 2, porch[1] - Z0, FL, { at: [0, 0, (porch[1] + Z0) / 2] });
    palaceWalls.forEach((w, i) => {
      const long = Math.max(w.r.x1 - w.r.x0, w.r.z1 - w.r.z0);
      if (w.zone === 'hall') return; // taken up in the new hall, below
      palaceWall(b, w, { h: w.zone === 'left' && w.h > 5 ? 2.5 : w.zone === 'cross' ? 0.95 : long > 12 ? 1.7 : 1.1, ruin: 0.42, seed: 11 + i });
    });
    // baked clay still clinging to the inner face of the left wall
    const bk = new Sheet(); for (const [z, h, l] of [[-15.6, 1.0, 2.6], [-11.9, 0.75, 3.4], [-8, 0.9, 2.2]] as const) bk.on('+x', -hx, pane(z, FL, l, h), 0.05); bk.put(b, PCOL.burnt, { glow: false });
    rubbleHeap(b, [[-4, -16.6, 1.0, 0.95], [-4.1, -7.2, 0.9, 0.85], [-3.6, 2, 1.0, 0.8], [-10, -13, 1.6, 0.9], [-14, -8, 1.5, 0.8], [-14, 3, 1.3, 0.7], [11, -15, 1.6, 0.9], [13.6, -4, 1.8, 0.8], [12.5, 3.2, 1.2, 0.6], [13.5, 9, 1.5, 0.8], [-13.5, 9, 1.4, 0.7], [-13, 14.8, 1.3, 0.6], [6.9, -10, 0.8, 0.6], [13.6, 14.6, 1.2, 0.6]], PCOL.burnt);
    rubbleHeap(b, [[-3.2, -15.3, 0.6, 0.75], [-11.6, -11.6, 0.9, 0.7], [11.6, -5.4, 0.8, 0.6], [14.6, -13.4, 0.9, 0.6], [-6.7, -3, 0.7, 0.7], [6.8, -2, 0.8, 0.6], [12, 15.6, 0.7, 0.5], [-11.8, 7.2, 0.8, 0.5]], P.citadelStone, 9);
    // the cold hearth, cut across by the new wall, bases of columns that are gone
    b.megaronHearth(PAL.hr, { at: [PAL.hearth[0], FL, PAL.hearth[1]], columns: [], plaster: tint(P.stucco, -0.25), flame: tint(P.stucco, -0.4) });
    const s2 = PAL.sp / 2, bases: [number, number, number][] = [[-s2, FL, PAL.hearth[1] - s2], [-s2, FL, PAL.hearth[1] + s2], [-1.75, FL, porch[1] - 0.45]];
    for (const [x, y, z] of [...bases, ...[7.6, 11.4, 15.1].flatMap((z): [number, number, number][] => [[-7.7, 0.12, z], [7.7, 0.12, z]])]) b.cyl(0.42, 0.14, P.porosStone, { at: [x, y, z], segs: 10, jitter: false });
    // the altar, now a rectangular platform
    b.lasting(() => { b.box(3.0, 0.75, 2.4, P.fieldStone, { at: [0, 0.1, 13.0], jitter: false }); b.box(2.8, 0.06, 2.2, tint(P.fieldStone, 0.05), { at: [0, 0.85, 13.0], jitter: false }); b.box(0.9, 0.05, 0.8, tint(P.fieldStone, -0.4), { at: [0, 0.91, 13.0], jitter: false }); b.collider(3, 2.4, { at: [0, 0, 13] }); });

    // ---- the new hall: x from -1.55 to the old right wall, z from the old back wall to the middle of the old porch
    const x0 = -1.55, x1 = hx, z0 = hall[0], z1 = 3.4, zp = -1.2, H = 3.35, LOW = 1.15, T = 0.7, y = FL;
    const lo = cut ? LOW : H, vent = tint(brick, -0.5);
    const W = (r: ReturnType<typeof rect>, h: number, ops: Parameters<typeof wall>[5] = {}) => wall(b, r, y, h, P.fieldStone, { upper: { from: 0.7, color: brick }, ...ops });
    // the old right wall, patched and raised with brick, is its long side
    wall(b, rect(hx, hx + 1.0, Z0, porch[1]), 0, y + 1.0, PCOL.stone, { manner: 'rubble', course: 0.5, stone: 0.9, stones: 34, only: ['+x', '+z'], top: PCOL.stone });
    if (!cut) wall(b, rect(hx + 0.1, hx + 0.9, z0 - 0.7, z1), y + 1.0, H - 1.0, brick, { ops: [-15, -9.5, -4].map((p) => op('+x', p, 0.45, 0.45, 1.5, { color: vent })) });
    W(rect(x0, x0 + T, z0, z1), H, { ops: [-15, -9.5, -4].map((p) => op('-x', p, 0.45, 0.45, 2.45, { color: vent })) });
    W(rect(x0, x1, z0 - 0.7, z0), H); W(rect(x0 + T, x1, zp - 0.6, zp), lo, { ops: [hole('+z', 0.55, 1.15, 2.1)] });
    // porch: side walls end in timber, two posts between
    for (const [x, h] of [[x0 + T / 2, H], [hx + 0.5, lo]] as const) b.box(0.8, h - (x > 2 ? 0.0 : 0), 0.3, wood, { at: [x, y, z1 + 0.05], jitter: false });
    const pst = new Sheet(), xm = (x0 + T + x1) / 2;
    for (const z of [-15.6, -12.4, -9.2, -6, -3.2, 2.6]) { b.cyl(0.16, H - 0.3, wood, { at: [xm, y + 0.1, z], segs: 8, jitter: false }); b.box(0.62, 0.14, 0.62, P.porosStone, { at: [xm, y + 0.18, z], jitter: false }); b.collider(0.4, 0.4, { at: [xm, 0, z] }); }
    pst.box(xm, y + H - 0.25, (z0 + z1) / 2, 0.26, 0.25, z1 - z0, true); pst.put(b, wood);
    slab(b, rect(x0 + T, x1, z0, z1), y, 0.24, tint(P.mudPlaster, 0.04)); // levelled over the old hearth
    // the throne place, a bench, jars
    const [tx, tz] = PAL.throne; slab(b, rect(tx - 0.75, x1, tz - 0.9, tz + 0.9), y + 0.2, 0.1, P.stucco); b.loose(() => { b.box(0.75, 0.42, 0.85, wood, { at: [tx + 0.1, y + 0.3, tz], jitter: false }); b.box(0.12, 0.85, 0.85, wood, { at: [tx + 0.42, y + 0.72, tz], jitter: false }); });
    slab(b, rect(x0 + T, x0 + T + 0.42, -16.4, -3.4), y, 0.62, tint(brick, 0.06));
    b.loose(() => { for (const [x, z, h] of [[4.3, -16.9, 0.9], [3.5, -17.0, 0.7], [4.4, -15.9, 0.75], [4.4, -2.4, 0.8]] as const) b.lathe([[h * 0.14, 0], [h * 0.36, h * 0.5], [h * 0.3, h * 0.78], [h * 0.17, h * 0.9], [h * 0.21, h]], tint(P.terracotta, -0.04), { at: [x, y + 0.24, z], segs: 8 }); });
    // the roof: flat, of poles and clay. Opened, a strip stays along the left wall
    const rx1 = cut ? xm - 0.0 : hx + 1.15, rr = rect(x0 - 0.2, rx1, z0 - 0.9, z1 + 0.35), lg = new Sheet();
    if (!cut) { slab(b, rr, y + H, 0.34, mix(brick, roofC, 0.5)); slab(b, rect(rr.x0 + 0.25, rr.x1 - 0.25, rr.z0 + 0.25, rr.z1 - 0.25), y + H + 0.34, 0.05, roofC); }
    else for (let z = z0 + 0.6; z < z1; z += 1.25) lg.box((x0 + xm) / 2 - 0.05, y + H, z, xm - x0 + 0.5, 0.16, 0.16, true);
    if (!cut) for (let z = z0; z < z1; z += 0.95) { lg.on('-x', rr.x0, pane(z, y + H + 0.05, 0.18, 0.18), 0.03); lg.on('+x', rr.x1, pane(z, y + H + 0.05, 0.18, 0.18), 0.03); }
    lg.put(b, wood);
    // weeds in the ruin
    for (const [x, z, h] of [[-12, -16, 0.8], [15, -9, 0.9], [-15, 6, 0.8], [9, 2, 0.7], [-8.7, 16, 0.7], [14.8, 16.4, 0.8]] as const) b.tree(h, { at: [x, 0.05, z], kind: 'bush', color: P.bathaScrub });
    b.light([tx - 1, 0, tz], 3.5, 0xffb060);
  },
};
