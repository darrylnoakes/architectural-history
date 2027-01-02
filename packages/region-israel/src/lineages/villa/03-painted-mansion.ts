import { P, cisternHead, mix, tint, type BuildingDef } from '@ah/kit';
import { Flat, flatRoof, frescoes, hole, jar, oilLamp, op, paving, plasterOf, quoins, rect, slab, wall, type Op, type Side } from './shared';

export const paintedMansion: BuildingDef = {
  id: 'painted-mansion',
  name: 'Painted mansion',
  style: 'Early Roman, Jewish house of Herod’s time',
  date: 'about AD 20',
  summary:
    'A rich Jewish family of Herod’s time and after builds in the fashion of Rome and keeps the laws of its own people. The rooms stand round a paved court; the largest is a reception hall with walls painted in red and ochre panels under plaster moulded to look like cut stone. ' +
    'There are no people or animals in the paint or the mosaics, only leaves, rosettes and borders, because the commandment against images was read strictly. Ritual baths fill the side of the house on the other side of the court: one bath was ordinary, two or more a sign of means and of care for purity. ' +
    'The type is known from Jerusalem. Nothing so fine has been found at Lydda, a district town, though part of a house of the first century or so with a patterned mosaic floor is known there. In the open view the roofs of the hall and the baths are taken off.',
  materials: ['limestone blocks, some with sunk margins', 'lime plaster and stucco', 'fresco paint', 'mosaic', 'timber beams and plaster roofs'],
  modelledOn:
    'The house called the Palatial Mansion in the Upper City of Jerusalem, excavated by Nahman Avigad between 1969 and 1983 and burnt when the Romans took the city in 70. Its hall, 11 by 6.5 metres, stood three metres high when dug, with its stucco and the charred roof beams on the floor. The hall here has nearly that size; the rest is smaller and simpler, and the upper floor is inferred.',
  influences: ['herod-rome'],
  lookFor: [
    { label: 'Reception hall', note: 'Painted panels in red and ochre below, white plaster moulded like fine masonry above. The painted panels follow fashions of Italy taken up at Herod’s court; imitating masonry in plaster was an older Greek habit.', at: [-8.8, 2.5, -2.0] },
    { label: 'Rosette mosaic', note: 'Black, white and red stones set in a square with a flower in the middle. It shows no living creature.', at: [0.2, 0.3, 8.0] },
    { label: 'Ritual bath (mikveh)', note: 'Steps across the full width lead into water collected from rain. A low ridge down the middle, and here a double door, kept those going in apart from those coming out washed.', at: [6.7, 0.3, 3.4] },
    { label: 'Second bath', note: 'Another stepped pool in the same wing. Four were counted in the Jerusalem house. The pools here are two metres deep.', at: [6.7, 0.2, -4.4] },
    { label: 'Blocks with sunk margins', note: 'Each stone at the door has a narrow sunk border round a flat face, the mark of Herod’s masons, best known from the walls of the Temple platform in Jerusalem.', at: [3.0, 2.2, 11.1] },
    { label: 'Paved court', note: 'The court gave light to every room and caught the rain for the cistern beneath it.', at: [0, 0.3, 0.6] },
  ],
  build(b) {
    const pl = plasterOf(b), cutStone = P.melekeLimestone, stone = P.mizziLimestone;
    const cut = b.cutaway;
    const roof = tint(mix(pl, P.mudPlasterLevant, 0.35), -0.02);
    const X = 10, Z = 11, t = 0.7, HX = -2.6, BX = 3.6; // the hall's inner face and the bath wing's
    const zf = 5.6, zn = -6.2; // the front range and the back range
    const h1 = 3.7, hallH = 5.0, h2 = 6.9;
    const win = (s: Side, p: number, y: number, w = 0.6, h = 0.8): Op => op(s, p, w, h, y, { reveal: 0.35 });
    const block = { manner: 'block' as const, stones: 44, course: 0.6, stone: 1.3, upper: { from: 1.25, color: pl } };

    // no floor over the baths: their own rock and paving is the floor there
    const earth = tint(P.nariChalk, -0.05);
    slab(b, rect(-X + 0.2, BX + 0.25, -Z + 0.2, Z - 0.2), 0, 0.05, earth);
    slab(b, rect(BX + 0.25, X - 0.2, -Z + 0.2, zn - 0.2), 0, 0.05, earth);
    slab(b, rect(BX + 0.25, X - 0.2, zf + 0.2, Z - 0.2), 0, 0.05, earth);

    // ---- the outer walls: squared stone below, plaster above
    const front = (x0: number, x1: number, ops: Op[]) => wall(b, rect(x0, x1, Z - t, Z), 0, h1, stone, { ...block, stones: 34, only: ['+z'], ops });
    front(-X, -1.7, [win('+z', -7.6, 2.3), win('+z', -4.4, 2.3)]);
    front(3.1, X, [win('+z', 5.4, 2.3), win('+z', 8.2, 2.3)]);
    // the piece round the door, of blocks with sunk margins
    wall(b, rect(-1.7, 3.1, Z - t, Z + 0.12), 0, h1 + 0.45, cutStone, { manner: 'drafted', course: 0.62, stone: 1.35, stones: 60, only: ['+z'], ops: [hole('+z', 0.7, 1.5, 2.5)] });
    b.box(5.0, 0.2, t + 0.35, tint(cutStone, 0.02), { at: [0.7, h1 + 0.45, Z - t / 2 + 0.06], jitter: false });
    b.sym((s) => b.box(0.28, 2.5, 0.14, tint(cutStone, 0.03), { at: [0.7 + s * 0.89, 0, Z + 0.15], jitter: false }));
    b.box(2.3, 0.34, 0.2, tint(cutStone, 0.03), { at: [0.7, 2.5, Z + 0.16], jitter: false });
    b.box(1.9, 0.15, 0.5, cutStone, { at: [0.7, 0, Z + 0.2], jitter: false });
    b.box(0.78, 2.35, 0.09, P.cedarBeam, { at: [0.05, 0.1, Z - t - 0.42], rotY: 1.35 });
    // the hall's side of the house (west), taller; the baths' side; the back
    const hz0 = zn, hz1 = zf;
    wall(b, rect(-X, -X + t, -Z, hz0), 0, h2, stone, { ...block, stones: 20, only: ['-x'], ops: [win('-x', -8.6, 4.6)] });
    wall(b, rect(-X, -X + t, hz0, hz1), 0, hallH, stone, { ...block, only: ['-x'], ops: [-4.2, -0.3, 3.6].map((p) => win('-x', p, 3.5, 0.7, 0.9)) });
    wall(b, rect(-X, -X + t, hz1, Z - t), 0, h1, stone, { ...block, stones: 18, only: ['-x'], ops: [win('-x', 8, 2.3)] });
    wall(b, rect(X - t, X, hz0, hz1), 0, cut ? 1.25 : h1, stone, { ...block, ...(cut ? { upper: undefined } : {}), stones: 40, only: ['+x'], ops: cut ? [] : [-3.6, 0, 3.6].map((p) => win('+x', p, 2.4, 0.5, 0.6)) });
    wall(b, rect(X - t, X, hz1, Z - t), 0, h1, stone, { ...block, stones: 18, only: ['+x'], ops: [win('+x', 8.2, 2.4, 0.5, 0.6)] });
    wall(b, rect(X - t, X, -Z, hz0), 0, h2, stone, { ...block, stones: 20, only: ['+x'], ops: [win('+x', -8.6, 4.6)] });
    wall(b, rect(-X + t, X - t, -Z, -Z + t), 0, h2, stone, { ...block, stones: 70, only: ['-z'], ops: [...[-7, -2.4, 2.4, 7].map((p) => win('-z', p, 4.6, 0.7, 0.95)), ...[-5, 5].map((p) => win('-z', p, 2.3, 0.45, 0.6))] });
    quoins(b, X, -Z, 1, -1, h2, cutStone, 0, 0.6);
    quoins(b, -X, -Z, -1, -1, h2, cutStone, 0, 0.6);
    quoins(b, -X, Z, -1, 1, h1, cutStone, 0, 0.6);
    quoins(b, X, Z, 1, 1, h1, cutStone, 0, 0.6);

    // ---- walls inside: the hall, the back range, the baths, the front range
    wall(b, rect(HX - 0.6, HX, hz0, hz1), 0, cut ? 1.1 : hallH, pl, { ops: cut ? [hole('+x', 0.6, 1.8, 1.05)] : [hole('+x', 0.6, 1.8, 2.7), win('+x', -3.4, 3.4, 0.7, 0.9), win('+x', 4.0, 3.4, 0.7, 0.9)] });
    wall(b, rect(-X + t, HX, hz1 - 0.5, hz1), 0, cut ? 1.1 : hallH, pl);
    wall(b, rect(-X + t, X - t, hz0 - 0.55, hz0), 0, h2, pl, { ops: [hole('+z', 0, 1.2, 2.2), win('+z', -1.8, 4.5, 0.8, 1.1), win('+z', 1.0, 4.5, 0.8, 1.1), win('+z', 6.6, 4.5, 0.8, 1.1)] });
    wall(b, rect(BX, BX + 0.5, hz0, hz1), 0, cut ? 1.25 : h1, pl, { ops: [hole('-x', 0.35, 0.95, cut ? 1.2 : 2.1), hole('-x', 1.65, 0.95, cut ? 1.2 : 2.1), hole('-x', -5.0, 1.0, cut ? 1.2 : 2.1), ...(cut ? [] : [win('-x', -2.2, 2.2)])] });
    wall(b, rect(BX + 0.5, X - t, -1.55, -1.3), 0, cut ? 1.25 : h1, pl);
    wall(b, rect(HX, BX + 0.5, hz1, hz1 + 0.5), 0, h1, pl, { ops: [hole('+z', -0.6, 1.8, 2.5)] });
    wall(b, rect(BX + 0.5, X - t, hz1, hz1 + 0.5), 0, h1, pl);
    for (const x of [-2.4, 3.6]) wall(b, rect(x - 0.2, x + 0.2, hz1 + 0.5, Z - t), 0, h1, pl, { ops: [hole('+x', 8.6, 1.0, 2.0)] });

    // ---- roofs: flat, on beams, with plastered parapets
    flatRoof(b, rect(-X, X, -Z, hz0), h2, pl, { top: roof, parapet: 0.6 });
    flatRoof(b, rect(-X, -2.6, hz1 - 0.05, Z), h1, pl, { top: roof, skip: ['-z'] });
    flatRoof(b, rect(3.4, X, hz1, Z), h1, pl, { top: roof });
    if (!cut) {
      slab(b, rect(-2.6, 3.4, hz1, Z), h1, 0.3, roof);
      flatRoof(b, rect(-X, HX, hz0, hz1), hallH, pl, { top: roof, skip: ['-z'] });
      flatRoof(b, rect(BX, X, hz0, hz1), h1, pl, { top: roof, skip: ['-z', '+z'] });
    }
    // a timber gallery along the back range, and the stair to it from the court
    slab(b, rect(HX, BX, hz0, hz0 + 1.2), h1 - 0.1, 0.18, P.cedarBeam);
    for (const x of [HX + 0.15, 0.5, BX - 0.15]) b.box(0.18, h1 + 0.9, 0.18, P.cedarBeam, { at: [x, 0, hz0 + 1.1], jitter: false });
    b.beam([HX, h1 + 0.95, hz0 + 1.1], [BX, h1 + 0.95, hz0 + 1.1], 0.09, 0.09, P.cedarBeam);
    b.panel(0.95, 2.0, P.cedarBeam, { at: [2.6, h1 + 0.08, hz0], depth: 0.06 });
    b.stairs(0.95, h1, 4.6, 14, stone, { at: [3.05, 0.05, hz0 + 3.5] });
    b.collider(0.95, 4.6, { at: [3.05, 0, hz0 + 3.5] });

    // ---- the court and the entrance mosaic
    paving(b, rect(HX, BX, hz0, hz1), 0.05, tint(P.melekeLimestone, -0.02), 1.25);
    cisternHead(b, [-1.5, 0.1, 4.0], 0.4, { r: 0.4, h: 0.55, color: cutStone, trough: false });
    b.box(0.7, 0.85, 0.7, cutStone, { at: [-1.7, 0.1, -3.9] });
    b.lathe([[0.16, 0], [0.42, 0.28], [0.36, 0.28], [0.12, 0.1]], P.nariChalk, { at: [-1.7, 0.95, -3.9], segs: 9 });
    const vz = (hz1 + 0.5 + Z - t) / 2;
    slab(b, rect(-2.2, 3.4, hz1 + 0.5, Z - t), 0.05, 0.03, P.mosaicWhite);
    const f = new Flat(), R = 1.75;
    f.frame(P.mosaicBlack, 0, -2.4, 2.4, -1.95, 1.95, 0.09).frame(P.mosaicRed, 0, -R, R, -R, R, 0.16).frame(P.mosaicBlack, 0, -R + 0.24, R - 0.24, -R + 0.24, R - 0.24, 0.07);
    f.disc(P.mosaicBlack, 0, 0, 0, 1.32, 20).disc(P.mosaicWhite, 1, 0, 0, 1.22, 20);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, p = (r: number, d: number): [number, number] => [Math.sin(a + d) * r, Math.cos(a + d) * r]; f.poly(i % 2 ? P.mosaicBlack : P.mosaicRed, 2, [p(0.1, 0), p(0.62, 0.36), p(1.12, 0), p(0.62, -0.36)]); }
    for (const sx of [1, -1]) for (const sz of [1, -1]) f.poly(P.mosaicRed, 0, [[sx * 1.4, sz * 1.4], [sx * 1.4, sz * 0.98], [sx * 0.98, sz * 1.4]]);
    f.put(b, [0.4, 0.095, vz]);

    // ---- the baths, in the ground of the east wing, two metres deep
    b.mikveh(1.9, 3.6, 2.0, { at: [6.7, 0.02, 2.05], divider: true, water: 1.05, margin: 1.8, paving: tint(P.nariChalk, 0.02), color: stone });
    b.mikveh(1.9, 2.7, 1.8, { at: [6.7, 0.02, -4.0], water: 0.95, margin: 1.8, paving: tint(P.nariChalk, 0.02), color: stone });

    // ---- what the open view shows
    if (cut) {
      const z0 = hz0 + 0.02, z1 = hz1 - 0.52;
      frescoes(b, '+x', z0, z1, -X + t, 0.08, 3.3, 7);
      frescoes(b, '+z', -X + t, HX - 0.6, hz0, 0.08, 3.3, 4, { a: P.frescoOchre, b: P.frescoRed });
      // the moulded blocks of the upper wall
      for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) b.panel(1.55, 0.42, tint(P.limePlasterLevant, 0.025), { at: [-X + t, 3.45 + j * 0.5, z0 + 1.1 + i * 1.75 + (j % 2 ? 0.6 : 0)], facing: '+x', depth: 0.07 });
      for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) b.panel(1.55, 0.42, tint(P.limePlasterLevant, 0.025), { at: [-8.2 + i * 1.75 + (j % 2 ? 0.5 : 0), 3.45 + j * 0.5, hz0], depth: 0.07 });
      b.mosaicFloor(HX - 0.8 - (-X + t) - 0.1, z1 - z0 - 0.2, { at: [(-X + t + HX - 0.6) / 2, 0.06, (z0 + z1) / 2], field: 'plain', borders: ['line', 'meander', 'line'], borderW: 0.34, colors: [P.mosaicRed, P.mosaicBlack] });
      // stone tables and couches
      b.loose(() => {
        b.box(1.5, 0.08, 0.8, P.nariChalk, { at: [-6.6, 0.85, -3.6] });
        b.box(0.25, 0.72, 0.25, P.nariChalk, { at: [-6.6, 0.12, -3.6] });
      });
      b.loose(() => { for (const [x, z, r] of [[-8.6, -1.6, Math.PI / 2], [-8.6, 2.4, Math.PI / 2], [-6.2, 4.2, 0]] as const) b.group({ at: [x, 0.12, z], rotY: r }, () => { b.box(2.1, 0.42, 0.85, P.cedarBeam); b.box(2.0, 0.14, 0.75, P.frescoRed, { at: [0, 0.42, 0] }); }); });
      for (let i = 0; i < 4; i++) jar(b, [8.75, 0.12, -0.9 + i * 0.55], 0.75, P.nariChalk);
      oilLamp(b, [-6.6, 0.93, -3.6], 2.6);
      oilLamp(b, [BX + 0.62, 1.2, 1.0], 1.8);
    }
    oilLamp(b, [2.1, 2.1, Z + 0.2], 2.2);
    b.light([0.4, 0.1, vz], 2.2, 0xffb868);
  },
};
