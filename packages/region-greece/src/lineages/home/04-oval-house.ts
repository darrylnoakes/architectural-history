import { P, goat, mix, pithos, sheep, tint, type BuildingDef } from '@ah/kit';
import { Mesh, Q, bentWall, bx, drying, fire, floors, hand, jar, maybe, oneOf, paving, quern, shelter, size, thatch, trait, trodden, type Pt } from './shared';

/** About 950 BC: one oval room of mud on a ring of stones under a steep thatched roof. */
export const ovalHouse: BuildingDef = {
  id: 'oval-house',
  name: 'Oval house of the villages',
  style: 'Protogeometric and Geometric',
  date: 'about 950 BC',
  summary:
    'The palaces have been gone for more than two centuries. People live in small groups of houses with open ground and graves between them, on what will one day be the terrace of the city. ' +
    'A house is one room again: mud walls on a ring of stones, a fire in the middle, a steep roof of thatch. ' +
    'Few houses of these centuries are known here. Most of what we have from them comes from graves.',
  materials: ['field stone', 'mud and mud brick', 'timber poles', 'thatch'],
  lookFor: [
    { label: 'Oval wall', note: 'With no corners to square or bond, the wall can be made of mud and small stones.', at: [3.3, 1.0, 1.0] },
    { label: 'One door', note: 'It stands in the long side and is the only opening for light. The smoke goes out through the thatch.', at: [0.7, 1.3, 1.9] },
    { label: 'Steep thatch', note: 'Clay models of buildings of about 800 to 700 BC, offered at Perachora and at the sanctuary of Hera near Argos, show roofs as steep as this.', at: [0, 4.0, 0.6] },
    { label: 'Paved patch', note: 'A few flat stones by the door keep the mud down. Assumed.', at: [0.8, 0.1, 3.2] },
  ],
  modelledOn:
    'Generic. Curved walls of this age come from Asine and Argos, but those houses have one round end and one straight. The best oval plan is from Athens, a house 11 by 5 m with a hearth near the middle, dug in 1932 and published by Dorothy Burr in 1933. Homer Thompson argued in 1968 that it was an open shrine and not a house. The model is smaller. The door in the long side follows a stone model of a later house from Samos.',
  build(b) {
    const s = hand(b), cut = b.cutaway, a = size(b, 'a', 2.0, 2.4, 2.2), hl = size(b, 'len', 3.2, 4.1, 3.6), zr = hl - a * 0.95, deep = hl - zr, H = size(b, 'h', 1.55, 1.8, 1.7), rise = size(b, 'rise', 2.7, 3.2, 3.0);
    const mud = oneOf(b, 'mud', [mix(P.mudPlaster, P.terraRossa, 0.14), P.mudPlaster, mix(P.mudPlaster, P.mudbrick, 0.5), tint(P.mud, 0.18)]), stone = oneOf(b, 'stone', [P.fieldStone, P.rubble, mix(P.fieldStone, P.citadelStone, 0.5)]);
    const straw = oneOf(b, 'straw', [mix(P.thatch, P.thatchOld, 0.7), P.thatchOld, mix(P.thatch, P.thatchOld, 0.35)]), earth = mix(P.earth, mud, 0.4), cz = -1.2, turn = maybe(b, 'turn', 0.6, true) ? 0 : s * size(b, 'yaw', 0.1, 0.35);

    trodden(b, 0, 2.6, 4.6, 3.6, 0.02, earth, 14);
    // the house lies along x: it is drawn with its ridge along z and turned a quarter, its +x side then facing the front
    b.group({ at: [0, 0, cz], rotY: -Math.PI / 2 + turn }, () => {
      const arc = (z: number, e: 1 | -1, n = 7): Pt[] => Array.from({ length: n + 1 }, (_, i): Pt => { const q = (i / n) * Math.PI; return [-e * Math.cos(q) * a, z - e * Math.sin(q) * deep]; });
      const dz = -s * 0.7, w = 0.42; // the doorway in the +x side, which faces the front
      floors(b, [[-a, a, -zr, zr]], 0.035, tint(earth, 0.02));
      for (const e of [1, -1]) trodden(b, 0, e * zr, a - 0.1, deep - 0.1, 0.03, tint(earth, 0.02), 12);
      bentWall(b, [[a, dz + w], ...arc(zr, -1), ...arc(-zr, 1), [a, dz - w]], H, 0.42, mud, { foot: 0.45, stone });
      for (const e of [1, -1]) bx(b, a - 0.24, a + 0.26, 0, H, dz + e * w - 0.08, dz + e * w + 0.08, P.oak);
      bx(b, a - 0.26, a + 0.28, H - 0.05, H + 0.13, dz - w - 0.25, dz + w + 0.25, P.oak);
      thatch(b, a, -zr, zr, H, rise, straw, { deep, over: 0.5, half: cut });
      // two posts carry the ridge
      for (const z of [-zr, zr]) b.cyl(0.1, H + rise, P.oak, { at: [0, 0, z], segs: 6, ...Q });
      if (cut) {
        b.cyl(0.55, 0.1, P.fieldStone, { at: [0, 0.03, 0.1], segs: 9, ...Q });
        fire(b, [0, 0.07, 0.1], 0.27);
        b.loose(() => { floors(b, [[-1.6, -0.5, Math.min(s * 0.7, s * 2.1), Math.max(s * 0.7, s * 2.1)]], 0.06, P.reed); });
        b.loose(() => { pithos(b, [-0.9, 0.03, -s * 1.7], 0, { h: 1.0, lid: true }); });
        jar(b, [-1.4, 0.03, -s * 0.8], 0.22, 0x5a4a40);
        jar(b, [0.9, 0.03, -s * 2.1], 0.2, P.terracotta);
      }
    });

    // ---- the yard: a paved patch, a rack, animals
    const px = s * 0.7;
    paving(b, px - 1.1, px + 1.1, 1.6, 4.0, 0.03, tint(P.fieldStone, 0.02), 0.6);
    const rx = -s * 3.4, rz = 4.4;
    if (maybe(b, 'rack', 0.7)) {
      b.loose(() => { for (const x of [-1.1, 1.1]) for (const e of [1, -1]) b.beam([rx + x, 0, rz + e * 0.45], [rx + x, 1.75, rz - e * 0.05], 0.08, 0.08, P.oakSilver, Q); });
      b.loose(() => { b.beam([rx - 1.3, 1.68, rz], [rx + 1.3, 1.68, rz], 0.07, 0.07, P.oakSilver, Q); });
      const m = new Mesh();
      for (const [i, x] of [-0.8, -0.1, 0.65].entries()) m.quad([rx + x - 0.27, 0.8 + i * 0.1, rz + 0.06], [rx + x + 0.27, 0.8 + i * 0.1, rz + 0.06], [rx + x + 0.27, 1.72, rz + 0.05], [rx + x - 0.27, 1.72, rz + 0.05]);
      b.loose(() => { m.add(b, 0xc8b79a); });
    } else shelter(b, rx - 1.2, rx + 1.2, rz - 1, rz + 1, 0.02, 1.9, P.wattle);
    if (trait(b, 'beast') < 0.5) goat(b, [s * 3.7, 0.02, 4.8], -s * 0.7, { color: 0x5a4a3c });
    else sheep(b, [s * 3.7, 0.02, 4.8], -s * 0.7);
    quern(b, [s * 2.7, 0.03, 2.2], 0.9);
    jar(b, [-s * 0.9, 0.03, 1.8], 0.25, 0xc79a62, 1.3);
    if (maybe(b, 'crop', 0.6)) drying(b, s * 3.4, 6.5, 0.02, 2.2, 1.4, P.barleyField);
    b.collider(hl * 2 - 1.4, a * 2 + 0.4, { at: [0, 0, cz] });
  },
};
