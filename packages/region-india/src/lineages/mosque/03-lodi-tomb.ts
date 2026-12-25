import { P, datePalm, tint, type BuildingDef } from '@ah/kit';
import { STILL, mango, archOutline, flat, grave, kiosk, oilLamp, rectOutline, strokes } from './shared';

/*
 * A nobleman's tomb of the Lodi years. Its door faces south (+Z), the grave lies north to south (Z),
 * and west, the way the dead man's face is turned, is -X: there the enclosure has a small open mosque.
 */

const S = 12; // the square
const BASE = 0.9;
const H = 9.2; // wall height above the platform
const K = S / 2;

export const lodiTomb: BuildingDef = {
  id: 'lodi-tomb',
  name: 'Lodi nobleman’s tomb',
  style: 'Delhi Sultanate, Lodi',
  date: 'c. 1505',
  summary:
    'The tomb of a nobleman of the Lodi court, standing in his orchard outside the town. Sultan Sikandar Lodi founded his new capital at Agra about 1505, and the road between it and Delhi ran through this country. ' +
    'Rubble, brick and plaster are dressed with a little cut stone and blue tile. Rows of blind niches make the outside look like a house of two storeys, but inside there is one tall room under the dome. ' +
    'The dome is now the point of the building: it stands up on a drum so that it can be seen across the fields. No tomb of this date is known at Mathura itself, so this is a likely one, not a real one.',
  materials: ['rubble and brick in lime mortar', 'lime plaster', 'red and grey sandstone dressings', 'blue glazed tile'],
  modelledOn:
    'The square tombs of the Lodi period at Delhi (1451 to 1526), especially the Shish Gumbad in the Lodi Gardens, and the Bara Gumbad near it, which has the same form but no grave and may have been a gate; the mosque beside it is dated 1494. The orchard and enclosure are generic.',
  influences: ['arch-and-dome'],
  lookFor: [
    { label: 'Blind niches in two storeys', note: 'Shallow arched panels in two rows pretend there are two floors. The room inside goes straight up to the dome.', at: [4.4, 7.2, 6.15] },
    { label: 'Dome on a drum', note: 'The dome is lifted on a sixteen-sided drum and comes to a slight point. Earlier domes sat low on the roof.', at: [0, 15.4, 3.4] },
    { label: 'Lotus finial', note: 'A ring of petals in red stone and a pot shape crown the dome. The lotus is an old Indian ornament, long used on temples, and by now an ordinary part of a Muslim tomb.', at: [0, 17.4, 0.75] },
    { label: 'Blue tile', note: 'Thin bands of blue glazed tile, a craft from Iran and Central Asia, pick out the drum and the top of the walls. Tile was dear, so there is little of it.', at: [-4.2, 9.35, 6.15] },
    { label: 'Wall mosque', note: 'Three arches in a wall on the west side, with no roof or room behind, mark the direction of prayer for people visiting the grave.', at: [-14.2, 4.6, 0] },
  ],
  build(b) {
    const plaster = b.pick([P.limewashOld, tint(P.limewashOld, 0.03), tint(P.plaster, -0.05)]);
    const grey = tint(P.rubble, 0.02), red = P.sikriRed, niche = tint(plaster, -0.14), deep = tint(plaster, -0.5);

    // ---- platform
    b.box(S + 4.4, BASE - 0.12, S + 4.4, grey);
    b.box(S + 4.6, 0.12, S + 4.6, tint(grey, 0.05), { at: [0, BASE - 0.12, 0] });
    b.deck(S + 4.6, S + 4.6, BASE);
    for (const a of [0, Math.PI / 2]) b.group({ rotY: a }, () => b.stairs(2.8, BASE, 1.5, 5, grey, { at: [0, 0, K + 3.05] }));
    b.deck(2.8, 1.5, BASE / 2, { at: [0, 0, K + 3.05] });
    b.deck(1.5, 2.8, BASE / 2, { at: [K + 3.05, 0, 0] });

    // ---- the square: four corner masses, and on each side a projecting middle with a tall arch.
    // Doors on the south, east and north; the west side is closed by the prayer niche
    const cw = 3.5;
    for (const x of [-1, 1]) for (const z of [-1, 1]) {
      b.box(cw, H, cw, plaster, { at: [x * (K - cw / 2), BASE, z * (K - cw / 2)] });
      b.collider(cw, cw, { at: [x * (K - cw / 2), 0, z * (K - cw / 2)] });
    }
    for (const [i, facing] of (['+z', '+x', '-z', '-x'] as const).entries()) {
      b.group({ at: [0, BASE, 0], rotY: (i * Math.PI) / 2 }, () => {
        const mid = S - 2 * cw + 0.1;
        // the great arch rises through both storeys; the doorway is set back in it
        b.archway(mid, H + 0.55, tint(plaster, 0.02), { at: [0, 0, K - 0.3], t: 1.0, open: 3.2, openH: 7.2, shape: 'ogee', frame: grey, surround: red });
        b.box(mid, 0.5, 1.1, tint(plaster, 0.02), { at: [0, H, K - 0.35] });
        if (facing === '-x') b.box(3.4, 7.5, 0.5, niche, { at: [0, 0, K - 1.1] });
        else {
          b.archway(3.4, 7.5, niche, { at: [0, 0, K - 1.1], t: 0.5, open: 1.5, openH: 2.9, shape: 'flat', frame: grey });
          b.box(2.3, 0.26, 0.5, grey, { at: [0, 2.95, K - 0.75] });
          flat(b, [archOutline(0, 4.6, 1.1, 1.7)], deep, { at: [0, 0, K - 0.85] });
        }
        // two storeys of blind niches either side
        const out: [number, number][][] = [], inn: [number, number][][] = [];
        for (const s of [-1, 1]) for (const [y, h] of [[0.9, 3.0], [5.1, 2.9]] as const) for (const dx of [-0.8, 0.8]) {
          const x = s * (K - cw / 2 + 0.02) + dx;
          out.push(rectOutline(x, y, 1.34, h));
          inn.push(archOutline(x, y + 0.14, 0.98, h - 0.34));
        }
        flat(b, out, tint(plaster, 0.06), { at: [0, 0, K], z: 0.02 });
        flat(b, inn, niche, { at: [0, 0, K], z: 0.05 });
        // string course between the storeys, the band of tile near the top
        b.sym((s) => b.box(cw + 0.02, 0.2, 0.12, grey, { at: [s * (K - cw / 2), 4.35, K + 0.05] }));
        b.sym((s) => b.box(cw, 0.3, 0.06, P.glazeBlue, { at: [s * (K - cw / 2), 8.3, K + 0.02], ...STILL }));
        flat(b, strokes(0, 8.05, 3.6, 0.55), P.glazeBlue, { at: [0, 0, K + 0.2] });
      });
    }
    // roof, moulding, merlons, four corner pinnacles
    const top = BASE + H;
    b.box(S - 0.1, 0.2, S - 0.1, tint(plaster, -0.04), { at: [0, top - 0.2, 0] });
    b.box(S + 0.2, 0.14, 0.5, grey, { at: [0, top, K - 0.15] });
    b.box(S + 0.2, 0.14, 0.5, grey, { at: [0, top, -K + 0.15] });
    b.sym((s) => b.box(0.5, 0.14, S - 0.8, grey, { at: [s * (K - 0.15), top, 0] }));
    b.kangura(S, 0.75, plaster, { at: [0, top + 0.14, 0], d: S, spacing: 1.35, form: 'pointed' });
    for (const x of [-1, 1]) for (const z of [-1, 1]) {
      b.cyl(0.34, 2.2, plaster, { at: [x * (K - 0.35), top, z * (K - 0.35)], rTop: 0.22, segs: 8 });
      b.lathe([[0.24, 0], [0.36, 0.2], [0.3, 0.45], [0, 0.95]], red, { at: [x * (K - 0.35), top + 2.2, z * (K - 0.35)], segs: 8 });
    }

    // ---- the drum and the dome
    const r = 4.5, y = top;
    b.cyl(r + 0.45, 2.3, plaster, { at: [0, y, 0], rTop: r + 0.35, segs: 16 });
    b.cyl(r + 0.5, 0.34, P.glazeBlue, { at: [0, y + 1.75, 0], segs: 16, ...STILL });
    // a small blind arch on each face of the drum
    for (let i = 0; i < 16; i++) {
      const a = ((i + 0.5) / 16) * Math.PI * 2;
      flat(b, [archOutline(0, 0.55, 0.85, 1.1)], niche, { at: [Math.sin(a) * (r + 0.4), y, Math.cos(a) * (r + 0.4)], facing: a, z: 0.03 });
    }
    b.kangura(0, 0.55, plaster, { at: [0, y + 2.3, 0], radius: r + 0.35, spacing: 1.9 });
    b.indoDome(r, tint(P.limewash, 0.01), { at: [0, y + 2.3, 0], profile: 'pointed', rise: 1.05, lotus: red, finial: 'kalash', finialColor: red, finialH: 1.7, segs: 20, rows: 8 });
    b.box(S - 1.6, 0.04, S - 1.6, tint(P.ghatStone, 0.05), { at: [0, BASE, 0] });
    // the prayer niche on the west wall inside, and the grave under its cloth
    b.archway(1.9, 3.3, red, { at: [-K + 1.6, BASE, 0], facing: '+x', t: 0.2, open: 1.1, openH: 2.5, shape: 'ogee', blind: niche });
    grave(b, [0, BASE + 0.04, 0], { cloth: P.islamicGreen, color: P.buffSandstone, s: 1.15 });
    for (const x of [-2.3, 2.2]) grave(b, [x, BASE + 0.04, 0.4], { color: plaster, s: 0.85 });

    // ---- the enclosure: a low wall with a gap on the south, corner bastions, and the wall mosque on the west
    const EX = 15.2, EZ = 17, wh = 1.7;
    b.sym((s) => b.box(EX - 2, wh, 0.6, grey, { at: [s * (EX / 2 + 1), 0, EZ] }));
    b.sym((s) => b.collider(EX - 2, 0.6, { at: [s * (EX / 2 + 1), 0, EZ] }));
    b.box(EX * 2, wh, 0.6, grey, { at: [0, 0, -EZ] });
    b.collider(EX * 2, 0.6, { at: [0, 0, -EZ] });
    b.box(0.6, wh, EZ * 2, grey, { at: [EX, 0, 0] });
    b.collider(0.6, EZ * 2, { at: [EX, 0, 0] });
    b.sym((s) => b.box(0.6, wh, EZ - 5, grey, { at: [-EX, 0, s * (EZ / 2 + 2.5)] }));
    b.collider(0.9, EZ * 2, { at: [-EX, 0, 0] });
    for (const x of [-1, 1]) for (const z of [-1, 1]) {
      b.cyl(1.0, 2.5, grey, { at: [x * EX, 0, z * EZ], rTop: 0.8, segs: 8 });
      b.dome(0.82, plaster, { at: [x * EX, 2.5, z * EZ], segs: 8, squash: 0.6 });
    }
    b.box(3.0, 0.3, 10.8, grey, { at: [-EX + 1.0, 0, 0] });
    b.box(0.5, 4.7, 10.2, plaster, { at: [-EX - 0.25, 0.3, 0] });
    b.arcade(10.2, 4.7, 3, plaster, { at: [-EX + 0.45, 0.3, 0], facing: '+x', t: 0.9, shape: 'ogee', open: 2.2, openH: 3.3, frame: grey });
    b.box(1.5, 0.12, 10.4, grey, { at: [-EX + 0.2, 5.0, 0] });
    b.kangura(10.2, 0.6, plaster, { at: [-EX + 0.75, 5.12, 0], facing: '+x', spacing: 1.2 });
    b.box(0.08, 0.26, 10.0, P.glazeBlue, { at: [-EX + 0.92, 4.45, 0], ...STILL });
    b.sym((s) => b.cyl(0.62, 5.6, plaster, { at: [-EX + 0.2, 0, s * 5.4], rTop: 0.42, segs: 8 }));
    b.sym((s) => b.cone(0.46, 0.8, red, { at: [-EX + 0.2, 5.6, s * 5.4], segs: 8 }));
    // the gate in the south wall: two posts with kiosks
    b.sym((s) => {
      b.box(1.2, 2.4, 1.2, plaster, { at: [s * 2.1, 0, EZ] });
      kiosk(b, 0.6, 1.7, [s * 2.1, 2.4, EZ], { sides: 4, stone: red, dome: plaster });
    });

    // ---- the orchard, two date palms, a few later graves
    b.box(2.6, 0.05, 7.5, P.dungFloor, { at: [0, 0, 13.1] });
    for (const [x, z, h] of [[-11.5, 12, 5.6], [11.4, 12.6, 5.2], [11.6, 4.4, 5.8], [11.8, -4, 5.0], [11.2, -12.6, 5.7], [3.8, -13.2, 5.3], [-4.2, -13.4, 5.8], [-11.6, -12.4, 5.2]] as const)
      mango(b, h * b.range(0.94, 1.06), [x, 0, z]);
    datePalm(b, 9, [6.6, 0, 14.6], { seed: 2, fronds: 9 });
    datePalm(b, 7.8, [-7.4, 0, 14.2], { seed: 7, fronds: 9 });
    grave(b, [-6.4, 0, 10.6], {});
    grave(b, [-4.8, 0, 10.9], { s: 0.8 });
    oilLamp(b, [1.15, BASE + 1.4, K - 0.75], 3, BASE);
    oilLamp(b, [0.95, BASE + 0.05, 1.4], 2.6, BASE);
  },
};
