import { P, oliveTree, tint, type BuildingDef } from '@ah/kit';
import { Q, bx, flat, solid } from './shared';

/* Building 34 x 25 m, z -19 to 6, with a square of 34 x 13 m before it. */
const ZB = -19, ZS = -11.5, ZA = 0.4, ZF = 6, H = 8.4, HT = 14.5, HX = 10.5;

export const cultureHall: BuildingDef = {
  id: 'culture-hall',
  name: 'Culture hall',
  style: 'Contemporary public building',
  date: '2006',
  summary:
    'One closed box and one open one. The auditorium is a plain block faced in thin sawn stone, without windows, so that light and sound can be controlled. Before it stands a foyer of glass, lit at night, that shows the town who has come. ' +
    'Plays, concerts, school shows and meetings share the room. From the 1990s money from the European Union helped to pay for museums and cultural centres in Greece. ' +
    'It takes the place of the old summer cinema, by then a car park.',
  materials: ['reinforced concrete', 'thin limestone panels', 'glass and aluminium', 'steel roof trusses'],
  modelledOn: 'Generic, after municipal halls built in Greek towns between about 1990 and 2010. It is not a portrait of the municipal theatre of Corinth.',
  lookFor: [
    { label: 'Stage tower', note: 'The high block over the stage. Scenery is pulled up into it on ropes, out of sight, so that one scene can follow another.', at: [0, 13.4, -11.3] },
    { label: 'Glazed foyer', note: 'A clear front on thin posts, for tickets, coffee and exhibitions.', at: [9, 4, 6.2] },
    { label: 'Ramp', note: 'A gentle slope beside the steps, for wheelchairs. New public buildings are expected to have one.', at: [-9.6, 1, 8] },
    { label: 'Stone skin', note: 'Panels a few centimetres thick hung on concrete. They carry nothing. In the ancient theatres the stone itself held up the building.', at: [-10.7, 6.6, -5] },
    { label: 'Olives in tubs', note: 'Trees in concrete tubs, set out in a row on the paving.', at: [6, 2.8, 14.6] },
  ],
  build(b) {
    const cut = b.cutaway, clad = P.stoneCladding, joint = tint(clad, -0.09), conc = P.concreteWhite, F = 0.6;
    bx(b, -17, 17, 0, 0.06, ZF, 19, tint(P.paving, 0.03));
    for (const x of [-11.3, -5.7, 0, 5.7, 11.3]) bx(b, x - 0.06, x + 0.06, 0.06, 0.075, ZF + 3, 19, tint(P.paving, -0.08));
    // ---- the auditorium: two side walls and roof
    const joints = (x: number, f: '+x' | '-x', h: number, z0: number, z1: number) => { for (let y = 1.2; y < h - 0.3; y += 1.2) flat(b, x, y, (z0 + z1) / 2, z1 - z0, 0.05, f, joint, 0.02); for (let z = z0 + 2.4; z < z1 - 0.5; z += 2.4) flat(b, x, 0, z, 0.05, h, f, joint, 0.02); };
    for (const k of [1, -1] as const) {
      const low = cut && k > 0, h = low ? 1.6 : H;
      bx(b, k * HX, k * (HX - 0.4), 0, h, ZS, ZA, clad);
      joints(k * HX, k > 0 ? '+x' : '-x', h, ZS, ZA);
    }
    bx(b, -HX, HX, 0, F, ZS, ZA, conc);
    bx(b, -HX, HX, F, cut ? 3.4 : H, ZA - 0.3, ZA, tint(clad, 0.02));
    if (!cut) { bx(b, -HX, HX, H, H + 0.35, ZS, ZA, conc); for (const [x, z] of [[-6, -5], [-3, -5], [5, -4]]) bx(b, x - 1, x + 1, H + 0.35, H + 1.5, z - 0.7, z + 0.7, P.aluminium); }
    // ---- the stage tower
    const T = 8;
    for (const k of [1, -1] as const) { const low = cut && k > 0, h = low ? 1.6 : HT; bx(b, k * T, k * (T - 0.4), 0, h, ZB, ZS, clad); joints(k * T, k > 0 ? '+x' : '-x', h, ZB, ZS); }
    bx(b, -T, T, 0, HT, ZB, ZB + 0.4, clad);
    for (let y = 1.2; y < HT; y += 1.2) flat(b, 0, y, ZB, T * 2, 0.05, '-z', joint, 0.02);
    bx(b, -T, T, F + 6, HT, ZS - 0.4, ZS, clad);
    for (let y = H + 1; y < HT; y += 1.2) flat(b, 0, y, ZS, T * 2, 0.05, '+z', joint, 0.02);
    b.sym((k) => { if (!(cut && k > 0)) bx(b, k * 5.6, k * T, 0, F + 6, ZS - 0.4, ZS, clad); });
    bx(b, -T + 0.4, T - 0.4, 0, 1.5, ZB + 0.4, ZS + 1.2, tint(P.oak, -0.03));
    if (!cut) { bx(b, -T - 0.1, T + 0.1, HT, HT + 0.3, ZB - 0.1, ZS + 0.1, conc); }
    flat(b, 4.6, 0, ZB, 3, 3.6, '-z', P.steel, 0.06);
    flat(b, -4.4, 0.6, ZB, 1.1, 2.2, '-z', P.steel, 0.06);
    // dressing rooms beside the stage, and a low wing for offices
    for (const k of [1, -1] as const) {
      if (cut && k > 0) { bx(b, k * T, k * 14, 0, 0.9, ZB + 0.6, ZS, conc); continue; }
      bx(b, k * T, k * 14, 0, 3.6, ZB + 0.6, ZS, conc);
      bx(b, k * T, k * 14.1, 3.6, 3.85, ZB + 0.5, ZS + 0.1, tint(conc, -0.05));
      for (const z of [-17, -14.6, -12.8]) flat(b, k * 14, 1.6, z, 1.4, 1.1, k > 0 ? '+x' : '-x', P.windowDark, 0.05);
    }
    bx(b, -17, -HX, 0, 4.4, ZS + 1, ZA, P.whiteRender);
    bx(b, -17.0, -HX, 4.4, 4.65, ZS + 1, ZA, conc);
    for (const z of [-8.6, -5.6, -2.6]) flat(b, -17, 1.4, z, 2.2, 1.5, '-x', P.windowDark, 0.05);

    // ---- the foyer: glass on thin posts under a flat roof that runs out over the steps
    const fh = 5.6;
    bx(b, -17, 17, 0, F, ZA, ZF, conc);
    b.box(33.4, fh - F - 0.3, 0.08, P.glass, { at: [0, F, ZF - 0.5], mat: 'glass', ...Q });
    for (const k of [1, -1]) b.box(0.08, fh - F - 0.3, ZF - 0.5 - ZA, P.glass, { at: [k * 16.7, F, (ZA + ZF - 0.5) / 2], mat: 'glass', ...Q });
    for (let i = 0; i <= 12; i++) { const x = -16.7 + i * 2.783; bx(b, x - 0.04, x + 0.04, F, fh - 0.3, ZF - 0.44, ZF - 0.32, P.steel); }
    bx(b, -16.7, 16.7, 3.2, 3.28, ZF - 0.44, ZF - 0.36, P.steel);
    if (!cut) bx(b, -17, 17, fh - 0.3, fh + 0.2, ZA, ZF + 1.6, conc);
    else bx(b, -17, 17, fh - 0.3, fh + 0.2, ZF - 0.7, ZF + 1.6, conc);
    for (const x of [-15.6, -5.2, 5.2, 15.6]) b.cyl(0.13, fh - 0.3, P.steel, { at: [x, 0, ZF + 1.2], segs: 8, ...Q });
    for (const x of [-1.1, 1.1]) flat(b, x, F, ZF - 0.44, 2, 2.4, '+z', P.steel, 0.08), flat(b, x, F + 0.08, ZF - 0.44, 1.8, 2.24, '+z', P.glassDark, 0.12);
    bx(b, 8.4, 13.6, F, F + 1.1, ZA + 1.2, ZA + 1.9, P.oak);
    for (const x of [-3.4, 3.4]) flat(b, x, F, ZA, 1.8, 2.3, '+z', P.doorRed, 0.05);
    // steps, ramp and a plain sign
    for (let i = 0; i < 4; i++) bx(b, -4, 6, 0, F - i * 0.15, ZF + i * 0.4, ZF + (i + 1) * 0.4, conc);
    b.extrude([[0, 0], [8, 0], [0, F]], 1.6, conc, { at: [-6.2, 0, ZF + 0.8], rotY: Math.PI, ...Q });
    bx(b, -6.2, -4, 0, F, ZF, ZF + 1.6, conc);
    for (const z of [ZF + 0.05, ZF + 1.55]) { b.beam([-14, 0.95, z], [-6.2, F + 0.95, z], 0.05, 0.05, P.steel, Q); for (let i = 0; i < 5; i++) { const x = -13.8 + i * 1.9; bx(b, x - 0.025, x + 0.025, 0.05, (F * (x + 14.2)) / 8 + 0.95, z - 0.025, z + 0.025, P.steel); } }
    bx(b, 11.6, 14.6, 0, 2.4, 12, 12.25, clad);
    flat(b, 13.1, 0.7, 12.25, 2.2, 1.2, '+z', red, 0.04);

    // ---- inside: rows on a slope, the stage and its curtain
    if (cut) {
      for (let r = 0; r < 9; r++) {
        const z = ZS + 2.6 + r * 0.98, y = F + r * 0.2;
        bx(b, -HX + 0.4, HX - 0.4, F, y + 0.02, z - 0.5, z + 0.5, tint(P.oak, -0.08));
        for (const [x0, x1] of [[-9, -3.6], [-2.6, 2.6], [3.6, 9]]) { bx(b, x0, x1, y, y + 0.45, z - 0.2, z + 0.22, red); bx(b, x0, x1, y + 0.45, y + 0.95, z + 0.16, z + 0.28, tint(red, -0.05)); }
      }
      b.loose(() => {
        bx(b, -5.6, -4.2, 1.5, F + 6, ZS - 0.7, ZS - 0.5, red);
      });
      for (const z of [ZB + 2, ZB + 3.6, ZB + 5]) bx(b, -T + 0.6, 4, 10.6, 10.7, z, z + 0.08, P.steel);
      b.loose(() => {
        bx(b, -4.6, 2, 7.4, 10.6, ZB + 2, ZB + 2.08, P.egyptianBlue);
      });
    }
    // ---- the square
    for (const x of [-15, -10, 0, 6, 15.4]) {
      const z = x === 15.4 ? 9.4 : 14.6;
      b.cyl(0.85, 0.8, P.concrete, { at: [x, 0.06, z], rTop: 0.95, segs: 10, ...Q });
      oliveTree(b, 3, [x, 0.8, z], { seed: Math.round(x + 20) });
    }
    for (const x of [-12.5, 3]) { bx(b, x - 1, x + 1, 0.42, 0.52, 14.2, 14.8, P.oak); bx(b, x - 0.8, x + 0.8, 0.06, 0.42, 14.35, 14.65, P.concrete); }
    b.light([0, 0.08, ZF + 2.4], 7);
    solid(b, -T, T, ZB, ZS); solid(b, -HX, HX, ZS, ZA); solid(b, -17, 17, ZA, ZF); solid(b, -17, -HX, ZS + 1, ZA); solid(b, -14, 14, ZB + 0.6, ZS);
  },
};
const red = 0x9c4b3c;
