import { P, goat, mix, pithos, tint, type BuildingDef } from '@ah/kit';
import { Q, bentWall, bx, fire, floors, hand, jar, maybe, oneOf, quern, size, thatch, trait, trodden, type Pt } from './shared';

/** About 2000 BC: one long house with a rounded end under thatch, after House M at Lerna. */
export const longHouse: BuildingDef = {
  id: 'long-house',
  name: 'Long house with a rounded end',
  style: 'Middle Helladic',
  date: 'about 2000 BC',
  summary:
    'After the fires of about 2200 BC the villages are smaller and poorer, and nobody builds with tiles. A family lives in one long room with a porch before it and a store in the curved back. ' +
    'The curve has a use: a thatched roof can run down over it without a second gable, and it needs no squared corners. ' +
    'Houses stand apart, facing where they please. Some of the dead, children above all, were buried between and beneath them.',
  materials: ['sun-dried mud brick', 'rubble', 'timber poles', 'thatch', 'clay floor'],
  lookFor: [
    { label: 'Apse', note: 'The rounded back room. At Lerna a pit and a clay basin in one of them suggest a store or a kitchen.', at: [2.2, 1.6, -5.0] },
    { label: 'Porch', note: 'The long walls run on past the door and shelter a place to sit and work.', at: [1.2, 1.2, 5.3] },
    { label: 'Thatched roof', note: 'The thatch is inferred: reeds pressed into fallen clay are the usual trace. House M had no sign of posts, so the walls carried the poles.', at: [0.9, 4.0, 1.2] },
    { label: 'Grave among the houses', note: 'A low heap of stones over a small burial. Graves lay among the houses at Lerna and Asine; the heap on top is assumed.', at: [-4.7, 0.4, 3.4] },
  ],
  modelledOn:
    'House M at Lerna, dug by John Caskey for the American School in the 1950s: about 5.5 m wide, with 10.5 m of its length left. Its rounded end and cross walls are followed, its lost front is completed. Houses of the age at Asine, dug by Swedish teams, are similar. Walls above the stones, the roof and the goat pen are reconstructed.',
  build(b) {
    const s = hand(b), cut = b.cutaway, a = 2.45, zc = -4.0, deep = size(b, 'deep', 2.1, 2.6, 2.4), zf = size(b, 'front', 5.0, 6.0, 5.6), H = size(b, 'h', 1.8, 2.15, 2.0);
    const mud = oneOf(b, 'mud', [mix(P.mudPlaster, P.mudbrick, 0.5), P.mudbrick, tint(P.mudPlaster, 0.02), mix(P.mudbrick, P.terraRossa, 0.15)]);
    const straw = oneOf(b, 'straw', [mix(P.thatch, P.thatchOld, 0.45), P.thatchOld, mix(P.thatch, P.thatchOld, 0.15)]), stone = oneOf(b, 'stone', [P.rubble, P.fieldStone, mix(P.rubble, P.citadelStone, 0.5)]);
    const rise = size(b, 'rise', 2.5, 3.0, 2.75), earth = mix(P.earth, mud, 0.35);

    trodden(b, 0, 5.8, 4.4, 2.0, 0.02, tint(earth, -0.02));
    floors(b, [[-a, a, zc, zf]], 0.035, earth);
    trodden(b, 0, zc, a - 0.1, deep - 0.1, 0.03, earth, 14);

    // ---- the wall, from the left end of the porch round the back to the right end
    const line: Pt[] = [[-a, zf], [-a, zf - 2.0], [-a, 0.6], [-a, -1.8]];
    for (let i = 0; i <= 8; i++) { const q = (i / 8) * Math.PI; line.push([-Math.cos(q) * a, zc - Math.sin(q) * deep]); }
    line.push([a, -1.8], [a, 0.6], [a, zf - 2.0], [a, zf]);
    bentWall(b, line, H, 0.5, mud, { foot: 0.55, stone });
    // cross walls, each with a doorway: the front of the hall, and the front of the store
    for (const [z, dx, w] of [[zf - 2.0, 0, 0.95], [zc + 0.4, -s * 1.3, 0.75]] as const) {
      const lo = -a + 0.24, hi = a - 0.24, top = cut ? H : H + 0.5;
      bx(b, lo, dx - w / 2, 0, top, z - 0.2, z + 0.2, tint(mud, 0.015));
      bx(b, dx + w / 2, hi, 0, top, z - 0.2, z + 0.2, tint(mud, 0.015));
      bx(b, dx - w / 2 - 0.15, dx + w / 2 + 0.15, 1.7, top, z - 0.22, z + 0.22, P.oak);
    }
    if (!cut) {
      // the clay gable over the hall door, set back under the thatch
      const k = rise / a, y = H + 0.4, h = a - 0.35;
      b.extrude([[-h, y], [h, y], [0, y + h * k]], 0.3, mud, { at: [0, 0, zf - 2.0], ...Q });
    }
    // two posts between the wall ends
    for (const x of [0.95, -0.95]) b.cyl(0.1, H + 0.02, P.oak, { at: [x, 0, zf - 0.15], segs: 6, ...Q });
    bx(b, -a, a, H, H + 0.16, zf - 0.28, zf - 0.02, P.oak);
    thatch(b, a, zc, zf, H, rise, straw, { deep, over: 0.55, gable: true, half: cut });

    // ---- inside: hearth, mat, jars; the store behind
    if (cut) {
      b.cyl(0.6, 0.12, P.fieldStone, { at: [0, 0.03, 0.2], segs: 9, ...Q });
      fire(b, [0, 0.08, 0.2], 0.28);
      b.loose(() => { floors(b, [[s * 0.9, s * 2.0, -2.2, -0.4]], 0.06, P.reed); });
      b.loose(() => { floors(b, [[s * 1.0, s * 1.9, -2.1, -0.5]], 0.075, 0x7d5a44); });
      bx(b, -s * 2.15, -s * 1.65, 0.03, 0.42, -1.6, 1.8, tint(mud, 0.03));
      for (let i = 0; i < 3; i++) jar(b, [-s * 1.9, 0.42, -1.2 + i * 0.75], 0.19, i % 2 ? 0x8d8a82 : P.terracotta);
      b.loose(() => { pithos(b, [s * 0.9, 0.03, zc - 0.9], 0, { h: 1.15, lid: true }); });
      b.loose(() => { pithos(b, [-s * 0.4, 0.03, zc - 1.2], 0, { h: 1.0 }); });
    }
    // ---- outside
    quern(b, [s * 0.4, 0.04, zf + 0.9], 0.6);
    jar(b, [s * 1.7, 0.04, zf - 0.8], 0.24, P.terracotta, 1.2);
    // a grave under a few stones
    b.lasting(() => { for (let i = 0; i < 6; i++) b.blob(0.2 + (i % 3) * 0.05, tint(P.fieldStone, (i % 3) * 0.03 - 0.03), { at: [-s * (4.7 + Math.sin(i * 2.1) * 0.38), 0.1, 3.4 + Math.cos(i * 2.1) * 0.55], stretch: [1.2, 0.7, 1], detail: 0, ...Q }); });
    // a pen of brushwood
    if (maybe(b, 'pen', 0.7)) {
      const cx = s * 4.35, cz = -1.2, n = 11;
      for (let i = 0; i < n; i++) {
        if (i === 2) continue;
        const p = (k: number): Pt => { const q = (k / n) * Math.PI * 2; return [cx + Math.cos(q) * 1.15, cz + Math.sin(q) * 1.75]; }, [x0, z0] = p(i), [x1, z1] = p(i + 1);
        b.beam([x0, 0.42, z0], [x1, 0.5, z1], 0.24, 0.8, tint(P.wattle, (i % 3) * 0.03 - 0.06), Q);
      }
      goat(b, [cx, 0.02, cz], s * (0.6 + trait(b, 'goat')), { color: oneOf(b, 'coat', [0x4a4038, 0x8d7a62, 0xd8d0c0]) });
    }
    b.collider(5.5, zf - zc - 2, { at: [0, 0, (zf - 2 + zc) / 2] });
    b.collider(4.4, deep, { at: [0, 0, zc - deep / 2] });
  },
};
