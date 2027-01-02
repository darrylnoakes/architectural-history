import { P, mix, tint, type BuildingDef } from '@ah/kit';
import { CX, RA, ZE, cemeteryChurch } from './basilica';
import { FL, Q, SOUTH, altar, arch, cross, doorWall, lamp, pane, pitch, rect, wallX, wallZ } from './shared';

const WALL = mix(P.rubble, P.fieldStone, 0.4);
/** Inner half-width, west front, wall thickness and height of the chapel. */
const HX = 2.35, ZF = -3.7, T = 0.55, H = 2.9;

export const chapelInTheRuin: BuildingDef = {
  id: 'chapel-in-the-ruin',
  name: 'Chapel in the ruin',
  style: 'Reuse of an early Byzantine church',
  date: 'about AD 600',
  summary:
    'The great church has lost its roof and is not built up again. Two rough walls between the old piers and a low tiled roof make a chapel 9 metres long, and the old apse still serves the altar. Carved screens lie face down as paving. ' +
    'It stands here for some three hundred and fifty years from which very few buildings are known. That silence is partly ours: the finds are poor, small and hard to date. Slavs settled in the country, the towns shrank, and people went on praying and burying their dead.',
  materials: ['rubble from the fallen church', 'reused marble', 'timber', 'reused clay tiles'],
  modelledOn:
    'No single chapel. At Lechaion the baptistery beside the fallen basilica was made into a small church and was in use into the 7th century. At Kraneion the old basilica was later cut down to its east end, with walls set across the nave, but the date of that work is not known. The size and roof here are assumed.',
  lookFor: [
    { label: 'Small roof, great walls', note: 'The chapel fills only the east end of the old nave. Compare the broken piers that run on to the west.', at: [CX, 4.2, -7] },
    { label: 'The old apse', note: 'Shown still standing and used again, as the strongest part of a church often was.', at: [CX, 4.3, ZE - 2.8] },
    { label: 'Screens as paving', note: 'Marble panels made to stand before an altar are laid flat for a floor. The last church at Kraneion was paved with marble from several places.', at: [CX - 0.6, 0.3, -5.4] },
    { label: 'Graves', note: 'Burial went on round the ruins. Lamps, jugs and coins in graves at Kraneion reach well into the 7th century.', at: [5.4, 0.5, -1.2] },
  ],
  build(b) {
    const cut = b.cutaway;
    cemeteryChurch(b, true);
    const zm = (ZF + ZE) / 2, tile = tint(P.coppi, -0.05), HR = 4.35;
    for (const s of [1, -1]) {
      const open = cut && s > 0, x = CX + s * (HX - T / 2), h = open ? 0.9 : H;
      wallZ(b, rect(ZE + 0.3, ZF, FL, h), x, T, tint(WALL, s * 0.01), open ? [] : [arch(-6.4, 1.6, 0.34, 0.8)]);
      if (!open) {
        pane(b, 0.34, 0.8, P.windowDark, [x + s * 0.18, 1.6, -6.4], s * SOUTH);
        // odd blocks built into the wall
        for (const [z, y, w, c] of [[-10.6, 0.5, 0.9, 0], [-8.6, 1.3, 0.7, 1], [-5, 0.45, 1.1, 1], [-7.4, 2.1, 0.6, 0]] as const) b.box(0.08, 0.36, w, c ? P.marble : P.porosStone, { at: [x + s * (T / 2 + 0.01), y, z], ...Q });
        pitch(b, 'x', CX + s * (HX + 0.3), H - 0.1, CX, HR, ZE + 0.1, ZF + 0.25, tile, 0.5);
      }
    }
    // the west front: door between two reused posts, under a reused lintel
    const door = arch(CX, FL, 1.05, 2.1, 0.12, 2);
    wallX(b, [...doorWall(CX - HX, CX + HX, H, [door], FL).slice(0, -1), [CX, HR], [CX - HX, H]], ZF - T / 2, T, WALL);
    for (const s of [1, -1]) b.box(0.22, 1.95, 0.16, P.marble, { at: [CX + s * 0.64, FL, ZF + 0.02], ...Q });
    b.box(1.75, 0.3, 0.24, tint(P.marble, -0.05), { at: [CX, FL + 1.95, ZF + 0.02], ...Q });
    pane(b, 1.05, 2.1, tint(P.oak, -0.12), [CX, FL, ZF - 0.3], 0, 0);
    cross(b, 0.55, P.iron, [CX, HR + 0.1, ZF - 0.2]);
    // the half-dome of the apse patched with tiles, low
    b.lathe([[RA + 0.1, 4.3], [RA + 0.1, 4.42], [1.3, 4.95], [0, 5.05]], tile, { at: [CX, 0, ZE + 0.25], start: SOUTH, sweep: Math.PI, segs: 10, ...Q });
    // screens laid as paving, and one still standing
    const slabs = [P.marble, tint(P.marble, -0.07), mix(P.marble, P.slate, 0.25), P.porosStone];
    for (let i = 0; i < 12; i++) b.box(1.12, 0.05, 1.05, slabs[(i * 5 + (i >> 2)) % 4], { at: [CX - 1.2 + (i % 3) * 1.2, FL, ZF - 1.15 - Math.floor(i / 3) * 1.12], ...Q });
    for (const [x, z] of [[-1.2, -4.85], [0, -5.97], [1.2, -7.1]]) { b.box(0.7, 0.03, 0.08, tint(P.marble, -0.2), { at: [CX + x, FL + 0.045, z], ...Q }); b.box(0.08, 0.03, 0.7, tint(P.marble, -0.2), { at: [CX + x, FL + 0.045, z], ...Q }); }
    if (cut) {
      b.box(1.1, 0.8, 0.12, P.marble, { at: [CX - 1.15, FL, -9.6], ...Q });
      altar(b, CX, -11.6, 1, FL);
      lamp(b, [CX, 2.2, -8.6], 1.6);
      for (const z of [-11, -8.8, -6.6, -4.6]) b.beam([CX + HX, H - 0.05, z], [CX, HR - 0.05, z], 0.12, 0.14, P.oakSilver, Q);
      b.beam([CX, HR - 0.06, ZE + 0.4], [CX, HR - 0.06, ZF], 0.14, 0.14, P.oakSilver, Q);
    }
    b.collider(HX * 2, ZF - ZE + 3, { at: [CX, 0, zm - 1.5] });
    b.light([CX, 0, ZF + 1], 1.8, 0xffc890);
  },
};
