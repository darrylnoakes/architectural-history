import { P, cisternHead, datePalm, tabun, tint, waterJars, type BuildingDef } from '@ah/kit';
import { BEAST, BIRD, FISH, Flat, HULL, SAIL, frescoes, hole, jar, oilLamp, op, plasterOf, rect, slab, wall, type Op, type Side } from './shared';

/** The three-part floor of the reception hall, 7 m wide and 12.4 m long, laid from its middle. */
function hallFloor(): Flat {
  const f = new Flat(), W = P.mosaicWhite, K = P.mosaicBlack, R = P.mosaicRed, O = P.mosaicOchre, B = P.mosaicBlue;
  const grey = tint(B, 0.12), X = 3.5, Z = 6.2;
  f.rect(W, 0, -X, X, -Z, Z);
  f.frame(K, 1, -X + 0.08, X - 0.08, -Z + 0.08, Z - 0.08, 0.07);
  // the plait round the whole floor
  const plait = (x0: number, x1: number, z0: number, z1: number, t: number, step: number) => {
    f.frame(K, 1, x0, x1, z0, z1, t);
    const run = (n: number, at: (u: number) => [number, number], ax: boolean) => { for (let i = 0; i < n; i++) { const [x, z] = at((i + 0.5) / n), a = step * 0.42, c = t * 0.36; f.poly(i % 2 ? R : O, 2, ax ? [[x - a, z + c], [x + a * 0.3, z + c], [x + a, z - c], [x - a * 0.3, z - c]] : [[x + c, z - a], [x + c, z + a * 0.3], [x - c, z + a], [x - c, z - a * 0.3]]); } };
    const nx = Math.round((x1 - x0) / step), nz = Math.round((z1 - z0) / step);
    for (const z of [z0 + t / 2, z1 - t / 2]) run(nx, (u) => [x0 + (x1 - x0) * u, z], true);
    for (const x of [x0 + t / 2, x1 - t / 2]) run(nz, (u) => [x, z0 + (z1 - z0) * u], false);
  };
  plait(-X + 0.22, X - 0.22, -Z + 0.22, Z - 0.22, 0.24, 0.5);
  // ---- the square: a ring of small panels round an octagon in a circle
  const S = 2.92;
  f.frame(K, 1, -S, S, -S, S, 0.06);
  const tones = [R, O, B, tint(R, 0.12), tint(O, -0.1)];
  const cell = (S * 2 - 0.1) / 7;
  for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) {
    if (i > 0 && i < 6 && j > 0 && j < 6) continue;
    const x = -S + 0.05 + cell * (i + 0.5), z = -S + 0.05 + cell * (j + 0.5), e = cell * 0.44, k = i + j;
    f.rect(k % 2 ? tint(O, 0.08) : grey, 1, x - e, x + e, z - e, z + e).rect(W, 2, x - e + 0.05, x + e - 0.05, z - e + 0.05, z + e - 0.05);
    f.shape(tones[(i * 2 + j) % 5], 3, [BIRD, FISH, BEAST][k % 3], x, z, cell * 0.66, j % 2 === 0);
  }
  const I = S - cell - 0.06; // half the inner square
  f.frame(K, 1, -I, I, -I, I, 0.05);
  f.disc(R, 1, 0, 0, I * 0.96, 24).disc(W, 2, 0, 0, I * 0.89, 24);
  for (const sx of [1, -1]) for (const sz of [1, -1]) f.poly(B, 1, [[sx * I * 0.92, sz * I * 0.92], [sx * I * 0.92, sz * I * 0.62], [sx * I * 0.62, sz * I * 0.92]]);
  const oct = (c: number, k: number, r: number) => f.disc(c, k, 0, 0, r, 8, 0.5);
  oct(K, 3, I * 0.87); oct(W, 4, I * 0.82);
  // eight wedges with a beast in each, and the great beasts of the middle
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, r = I * 0.61, x = Math.sin(a) * r, z = Math.cos(a) * r, d = (i + 0.5) / 8 * Math.PI * 2;
    f.poly(K, 5, [[Math.sin(d) * I * 0.42 + 0.02 * Math.cos(d), Math.cos(d) * I * 0.42 - 0.02 * Math.sin(d)], [Math.sin(d) * I * 0.82 + 0.02 * Math.cos(d), Math.cos(d) * I * 0.82 - 0.02 * Math.sin(d)], [Math.sin(d) * I * 0.82 - 0.02 * Math.cos(d), Math.cos(d) * I * 0.82 + 0.02 * Math.sin(d)], [Math.sin(d) * I * 0.42 - 0.02 * Math.cos(d), Math.cos(d) * I * 0.42 + 0.02 * Math.sin(d)]]);
    f.shape(tones[i % 5], 5, i % 2 ? FISH : BEAST, x, z, 0.62, i > 4);
  }
  oct(K, 5, I * 0.44); oct(tint(W, 0.02), 6, I * 0.4);
  f.poly(B, 7, [[-0.75, 0.2], [0.75, 0.32], [0.62, 0.48], [-0.62, 0.42]]);
  f.shape(O, 7, BEAST, -0.42, -0.08, 0.7).shape(tint(O, -0.12), 7, BEAST, 0.42, -0.08, 0.7, true);
  // ---- the band behind: beasts, birds and a vase in plaited squares
  const n0 = -Z + 0.62, n1 = -S - 0.22, nm = (n0 + n1) / 2, nh = (n1 - n0) / 2;
  for (let i = 0; i < 4; i++) {
    const x = -S + (S * 2 * (i + 0.5)) / 4, e = S / 4 - 0.06;
    f.frame(i % 2 ? R : B, 1, x - e, x + e, nm - nh, nm + nh, 0.12).disc(i % 2 ? O : grey, 1, x, nm, Math.min(e, nh) * 0.8, 12).disc(W, 2, x, nm, Math.min(e, nh) * 0.68, 12);
    f.shape(tones[(i + 1) % 5], 3, [BEAST, BIRD, BEAST, BIRD][i], x, nm - 0.05, e * 0.95, i > 1);
  }
  for (let i = 0; i < 4; i++) { const x = -S + (S * 2 * (i + 0.5)) / 4; for (const dz of [-1, 1]) f.shape(K, 3, FISH, x, nm + dz * nh * 0.76, 0.5, dz > 0); }
  // ---- the band in front: the sea, with fish and two ships
  const s0 = S + 0.22, s1 = Z - 0.62, sm = (s0 + s1) / 2, sh = (s1 - s0) / 2;
  f.rect(tint(B, 0.1), 1, -S, S, sm - sh, sm + sh).frame(K, 2, -S, S, sm - sh, sm + sh, 0.05);
  for (const [x, flip] of [[-1.55, false], [1.45, true]] as const) {
    f.shape(O, 3, HULL, x, sm + 0.25, 1.9, flip).shape(W, 3, SAIL, x, sm + 0.25, 1.75, flip);
    f.rect(K, 4, x - 0.03, x + 0.03, sm - 0.78, sm + 0.1);
  }
  const fishes: [number, number, number, number, boolean][] = [[-2.5, -0.75, 0.5, R, false], [-0.1, -0.7, 0.85, tint(K, 0.1), false], [2.5, -0.75, 0.5, O, true], [-2.4, 0.8, 0.6, W, false], [-1.0, 0.85, 0.5, R, true], [0.1, 0.35, 0.55, O, false], [0.95, 0.88, 0.6, W, true], [2.35, 0.78, 0.55, R, false], [0.0, 0.85, 0.42, K, false]];
  for (const [x, dz, s, c, fl] of fishes) f.shape(c, 3, FISH, x, sm + dz * (sh / 1.1), s, fl);
  return f;
}

/** The floor of the court: nine medallions in three rows, their beasts turned to the nearest side. */
function courtFloor(): Flat {
  const f = new Flat(), W = P.mosaicWhite, K = P.mosaicBlack, R = P.mosaicRed, O = P.mosaicOchre, B = P.mosaicBlue, X = 3.9, Z = 3.2;
  f.rect(W, 0, -X, X, -Z, Z).frame(K, 1, -X + 0.08, X - 0.08, -Z + 0.08, Z - 0.08, 0.08).frame(R, 1, -X + 0.26, X - 0.26, -Z + 0.26, Z - 0.26, 0.14);
  const sx = 2.3, sz = 1.84, tones = [R, O, B, tint(K, 0.12)];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const x = (i - 1) * sx, z = (j - 1) * sz;
    f.frame(K, 1, x - sx / 2 + 0.04, x + sx / 2 - 0.04, z - sz / 2 + 0.04, z + sz / 2 - 0.04, 0.05);
    f.disc((i + j) % 2 ? O : B, 1, x, z, 0.8, 14).disc(W, 2, x, z, 0.68, 14);
    const turn = j === 0 ? Math.PI : j === 2 ? 0 : i === 0 ? Math.PI / 2 : i === 2 ? -Math.PI / 2 : 0;
    if ((i + 2 * j) % 4 === 1) { f.shape(R, 3, FISH, x, z - 0.2, 0.8, false, turn).shape(B, 3, FISH, x, z + 0.22, 0.75, true, turn); }
    else f.shape(tones[(i * 2 + j) % 4], 3, (i + j) % 3 === 2 ? BIRD : BEAST, x, z, 1.05, i > 1, turn);
    for (const q of [1, -1]) for (const r of [1, -1]) f.poly(R, 1, [[x + q * (sx / 2 - 0.14), z + r * (sz / 2 - 0.14)], [x + q * (sx / 2 - 0.14), z + r * (sz / 2 - 0.4)], [x + q * (sx / 2 - 0.4), z + r * (sz / 2 - 0.14)]]);
  }
  return f;
}

export const mosaicHouse: BuildingDef = {
  id: 'mosaic-house',
  name: 'House of the great mosaic',
  style: 'Late Roman, province of Syria Palaestina',
  date: 'about AD 300',
  summary:
    'The town has been a Roman city, Diospolis, for a century. A very rich household builds at the crossroads in the manner of the whole empire: a reception and dining hall, a court with columns, bedrooms with fine floors, all under red tile. ' +
    'The money is on the ground. The hall floor is a carpet of small coloured stones with lions, birds, fish and two merchant ships, and not one human figure. Who the owner was, and what he believed, is not known. ' +
    'In the open view the roof and two walls of the hall are taken away so that its floor can be seen from above; the court floor always lies open. The animals are shown only as flat patches of colour.',
  materials: ['plastered stone and mud brick', 'limestone columns', 'mosaic', 'fresco paint', 'timber roofs and clay tiles'],
  modelledOn:
    'A house in Lod found in 1996 during work on a street, and excavated by Miriam Avissar for the Israel Antiquities Authority. The hall floor, about 17 by 9 metres, was uncovered again in 2009, lifted, shown in museums abroad, and brought back to a museum over the site that opened in 2022. The court floor to the south was met in 2009 and uncovered in full in 2014 by Amir Gorzalczany. The hall, passage and court follow the excavated plan at about three quarters of its size; the columns, the walls and roofs, the kitchen yard and most of the east wing are worked out or guessed.',
  influences: ['roman-city'],
  lookFor: [
    { label: 'Octagon and beasts', note: 'In the middle a lion and a lioness face each other across a stream, with other animals round them. A ring of small panels holds one creature each.', at: [-5.0, 0.35, -7.9] },
    { label: 'Sea with two ships', note: 'Two broad merchant ships sail among fish, with nobody on board. Lydda lay a few hours from the harbour of Jaffa.', at: [-5.0, 0.35, -3.2] },
    { label: 'Court mosaic', note: 'Nine medallions in three rows, with animals hunting, birds and fish. They face outwards, so that they could be seen from every side.', at: [-3.7, 0.35, 8.2] },
    { label: 'Columned court (peristyle)', note: 'Covered walks on four sides shade the rooms. The dig found one base in place and the trench where the others were robbed out.', at: [1.6, 2.6, 4.4] },
    { label: 'Painted walls', note: 'Pieces of painted plaster lay on the floors. The colours are from finds of the time, the pattern here is a guess.', at: [-8.7, 1.9, -7.9] },
    { label: 'Footprints', note: 'When the hall floor was lifted, prints of bare feet and sandals were found in the bedding: the workmen had walked on the mortar while it was wet.', at: [-1.9, 0.3, -11.6] },
  ],
  revisions: [
    { year: 500, note: 'About 500 the household is poorer or the house is shared. Rooms in the east wing have been altered and their floors raised, one walk of the court is walled up, and a new cistern has been cut through the edge of the court mosaic. The dig found the raised floors and the cistern; the walled-up walk is a guess, and the exact year is not known.' },
  ],
  build(b) {
    const pl = plasterOf(b), tile = b.pick([P.romanTile, tint(P.romanTile, -0.03), tint(P.romanTile, 0.03)]), stone = P.mizziLimestone;
    const cut = b.cutaway, late = b.since(500);
    const X = 12, Z = 15, t = 0.6;
    // the hall, the passage west of it, the vestibule, the court, the east wing
    const H = rect(-8.8, -1.2, -14.4, -1.4), wingX = 5.0, vz = 2.0;
    const O = rect(-9.0, 1.6, 4.4, 12.0); // the open middle of the court
    const eave = 2.95, slope = 0.36, hallH = 5.3, wingH = 3.7;
    const win = (s: Side, p: number, y: number, w = 0.7, h = 0.9): Op => op(s, p, w, h, y, { reveal: 0.35 });
    const lay = { manner: 'block' as const, course: 0.55, stone: 1.2, stones: 40, upper: { from: 1.1, color: pl } };
    const rise = (d: number) => d * slope;

    // ---- floors of the walks and rooms: white mosaic in black lines. The painted floors come last
    slab(b, rect(-X + 0.2, X - 0.2, -Z + 0.2, Z - 0.2), 0, 0.07, tint(P.mosaicWhite, -0.03));

    // ---- outer walls
    const wallH = eave + rise(3.0) + 0.12; // round the court the wall stands up above the tiles
    wall(b, rect(-X, -X + t, -Z, vz + 0.4), 0, eave, stone, { ...lay, stones: 46, only: ['-x'], ops: [win('-x', -10, 1.8), win('-x', -5.5, 1.8)] });
    wall(b, rect(-X, -X + t, vz + 0.4, Z), 0, wallH, stone, { ...lay, stones: 34, only: ['-x'], ops: [win('-x', 8, 1.8)] });
    wall(b, rect(-X + t, -9.4, -Z, -Z + t), 0, eave + rise(2.6), stone, { ...lay, stones: 12, only: ['-z'] });
    wall(b, rect(-9.4, -0.6, -Z, -Z + t), 0, hallH, stone, { ...lay, stones: 30, only: ['-z'], ops: [win('-z', -7, 3.7), win('-z', -5, 3.7), win('-z', -3, 3.7)] });
    wall(b, rect(-0.6, wingX - 0.6, -Z, -Z + t), 0, 2.4, stone, { ...lay, stones: 22, only: ['-z'], ops: [hole('-z', 2.4, 1.1, 1.9)] });
    b.box(1.0, 1.8, 0.08, P.oakDark, { at: [2.4, 0.07, -Z + 0.4], jitter: false });
    wall(b, rect(wingX - 0.6, X, -Z, -Z + t), 0, wingH, stone, { ...lay, stones: 30, only: ['-z'], ops: [win('-z', 8.2, 2.3)] });
    wall(b, rect(X - t, X, -Z + t, Z - t), 0, wingH, stone, { ...lay, stones: 90, only: ['+x'], ops: [-11.5, -6, -0.8, 4.4, 9.6].map((p) => win('+x', p, 2.3)) });
    wall(b, rect(-X + t, wingX - 0.6, Z - t, Z), 0, wallH, stone, { ...lay, stones: 60, only: ['+z'], ops: [hole('+z', -3.7, 1.8, 2.6), win('+z', -9, 1.8), win('+z', 1.5, 1.8)] });
    wall(b, rect(wingX - 0.6, X, Z - t, Z), 0, wingH, stone, { ...lay, stones: 30, only: ['+z'], ops: [win('+z', 8.2, 2.3)] });
    // the street door: two half columns and a small gable
    b.sym((s) => b.column(0.24, 2.9, P.melekeLimestone, { at: [-3.7 + s * 1.3, 0, Z + 0.12], order: 'corinthian', segs: 8 }));
    b.box(3.4, 0.3, 0.55, P.melekeLimestone, { at: [-3.7, 2.9, Z + 0.12], jitter: false });
    b.gable(3.4, 0.5, 0.75, P.melekeLimestone, { at: [-3.7, 3.2, Z + 0.1], ridge: 'z', overhang: 0.12, wall: tint(P.melekeLimestone, -0.03) });
    b.box(2.3, 0.14, 0.8, P.melekeLimestone, { at: [-3.7, 0, Z + 0.2], jitter: false });
    for (const s of [1, -1]) b.box(0.85, 2.45, 0.08, P.oakDark, { at: [-3.7 + s * 0.95, 0.07, Z - t - 0.36], rotY: s * -1.35, jitter: false });

    // ---- the hall and the walls round it. Its east and south walls are lowered in the open view
    const hallWall = (r: ReturnType<typeof rect>, h: number, ops: Op[]) => wall(b, r, 0, h, pl, { ops });
    const lowH = 0.9;
    hallWall(rect(-9.4, H.x0, H.z0, H.z1), hallH, [win('+x', -11, 3.9, 0.7, 0.8), win('+x', -7.9, 3.9, 0.7, 0.8), win('+x', -4.8, 3.9, 0.7, 0.8), hole('+x', -2.6, 1.0, 2.1)]);
    hallWall(rect(H.x1, -0.6, H.z0, H.z1), cut ? lowH : hallH, cut ? [] : [win('+x', -11, 3.4), win('+x', -7.9, 3.4), win('+x', -4.8, 3.4)]);
    hallWall(rect(-9.4, -0.6, H.z1, H.z1 + 0.6), cut ? lowH : hallH, [hole('+z', -5, 2.4, cut ? lowH - 0.02 : 3.0)]);
    // vestibule to court: a screen of two columns between piers
    const v1 = vz + 0.5;
    wall(b, rect(-X + t, -7.6, vz, v1), 0, cut ? lowH : eave + rise(2.1), pl);
    wall(b, rect(0.2, wingX - 0.6, vz, v1), 0, cut ? lowH : eave + rise(2.1), pl);
    if (!cut) slab(b, rect(-7.6, 0.2, vz, v1), eave - 0.05, 0.8, pl);
    for (const x of [-6.2, -1.2]) b.column(0.22, cut ? 0.01 + eave - 0.06 : eave - 0.05, P.melekeLimestone, { at: [x, 0.07, vz + 0.25], segs: 8 });
    // the east wing: a wall along the court and the yard, partitions, and doors in it
    const W0 = wingX - 0.6;
    wall(b, rect(W0, wingX, -Z + t, Z - t), 0, wingH, pl, { ops: [hole('-x', -9.4, 0.95, 2.1), hole('-x', -4.4, 0.95, 2.1), hole('-x', 0.3, 0.95, 2.1), hole('-x', 5.6, 0.95, 2.1), hole('-x', 11.2, 0.95, 2.1)] });

    // ---- red tiles on timber: over the hall, over the wing, and sloping in to the court
    const ridge = (r: ReturnType<typeof rect>, y: number, h: number) => {
      const w = r.x1 - r.x0, d = r.z1 - r.z0, x = (r.x0 + r.x1) / 2, z = (r.z0 + r.z1) / 2;
      b.gable(w, d, h, tile, { at: [x, y, z], ridge: 'z', overhang: 0.3, wall: pl });
      b.box(0.28, 0.16, d + 0.6, tint(tile, -0.06), { at: [x, y + h + 0.14, z], jitter: false });
      // the rolls between the rows of tiles
      const n = Math.round(d / 1.5), hh = w / 2 + 0.3;
      for (let i = 0; i <= n; i++) for (const s of [1, -1]) { const q = r.z0 + (d * i) / n; b.beam([x + s * 0.05, y + h + 0.21, q], [x + s * hh, y + h + 0.21 - (hh * h) / (w / 2), q], 0.12, 0.07, tint(tile, -0.05), { jitter: false }); }
    };
    const leanTo = (r: ReturnType<typeof rect>, high: Side) => {
      const span = high.endsWith('z') ? r.z1 - r.z0 : r.x1 - r.x0, h = rise(span);
      b.shed(r.x1 - r.x0, r.z1 - r.z0, h, tile, { at: [(r.x0 + r.x1) / 2, eave, (r.z0 + r.z1) / 2], high, jitter: false });
      const len = high.endsWith('z') ? r.x1 - r.x0 : r.z1 - r.z0, n = Math.round(len / 1.5);
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n, up = 0.03;
        if (high.endsWith('z')) { const x = r.x0 + len * u, zh = high === '+z' ? r.z1 : r.z0, zl = high === '+z' ? r.z0 : r.z1; b.beam([x, eave + up, zl], [x, eave + h + up, zh], 0.12, 0.07, tint(tile, -0.05), { jitter: false }); }
        else { const z = r.z0 + len * u, xh = high === '+x' ? r.x1 : r.x0, xl = high === '+x' ? r.x0 : r.x1; b.beam([xl, eave + up, z], [xh, eave + h + up, z], 0.12, 0.07, tint(tile, -0.05), { jitter: false }); }
      }
    };
    ridge(rect(W0, X, -Z, Z), wingH, 1.55);
    leanTo(rect(-X - 0.2, -9.4, -Z + t, vz + 0.4), '+x');
    leanTo(rect(-X + t, O.x0 + 0.3, vz + 0.4, O.z1 - 0.3), '-x');
    leanTo(rect(-X + t, W0, O.z1 - 0.3, Z - t), '+z');
    leanTo(rect(O.x1 - 0.3, W0, O.z0, O.z1), '+x');
    if (cut) {
      leanTo(rect(-9.4, W0, vz + 0.5, O.z0 + 0.3), '-z');
    } else {
      ridge(rect(-9.4, -0.6, -Z, -0.8), hallH, 1.7);
      leanTo(rect(-9.4, W0, -0.8, O.z0 + 0.3), '-z');
    }

    // ---- the columns of the court
    const xs = [0, 1, 2, 3, 4].map((i) => O.x0 + ((O.x1 - O.x0) * i) / 4), zs = [0, 1, 2, 3].map((i) => O.z0 + ((O.z1 - O.z0) * i) / 3);
    const col = (x: number, z: number) => b.column(0.21, eave - 0.3, P.melekeLimestone, { at: [x, 0.1, z], order: 'corinthian', segs: 7 });
    for (const x of xs) { col(x, O.z0); col(x, O.z1); }
    for (const z of zs.slice(1, -1)) { col(O.x0, z); col(O.x1, z); }
    for (const z of [O.z0, O.z1]) b.box(O.x1 - O.x0 + 0.4, 0.24, 0.36, pl, { at: [(O.x0 + O.x1) / 2, eave - 0.22, z], jitter: false });
    for (const x of [O.x0, O.x1]) b.box(0.36, 0.24, O.z1 - O.z0, pl, { at: [x, eave - 0.22, (O.z0 + O.z1) / 2], jitter: false });
    // a step round the open middle, which lies a little lower
    for (const z of [O.z0, O.z1]) slab(b, rect(O.x0 - 0.2, O.x1 + 0.2, z - 0.25, z + 0.25), 0.05, 0.08, P.melekeLimestone);
    for (const x of [O.x0, O.x1]) slab(b, rect(x - 0.25, x + 0.25, O.z0 + 0.25, O.z1 - 0.25), 0.05, 0.08, P.melekeLimestone);
    courtFloor().put(b, [-3.7, 0.08, 8.2]);

    // ---- the kitchen yard between hall and wing
    slab(b, rect(-0.6, W0, -Z + t, H.z1 + 0.5), 0.07, 0.03, P.rendzinaSoil);
    tabun(b, [0.4, 0.1, -12.6], 0.9, { color: P.mudPlasterLevant, lit: true });
    waterJars(b, [3.7, 0.1, -12.9], -Math.PI / 2, { kind: 'zir', n: 2 });
    cisternHead(b, [1.9, 0.1, -9.6], 0.3, { r: 0.42, h: 0.6, color: P.melekeLimestone });
    datePalm(b, 7, [0.9, 0.1, -5.6], { seed: 3, fronds: 9 });
    slab(b, rect(-0.6, W0, -1.6, -1.1), 0, 2.4, pl);
    b.panel(1.0, 1.9, P.oakDark, { at: [2.6, 0.1, -1.6], facing: '-z' });
    b.collider(5, 0.5, { at: [1.9, 0, -1.35] });

    // ---- what the open view shows: the floor, the painted walls
    if (cut) {
      hallFloor().put(b, [(H.x0 + H.x1) / 2, 0.085, (H.z0 + H.z1) / 2]);
      frescoes(b, '+x', H.z0, H.z1 - 1.75, H.x0, 0.08, 3.6, 6, { a: P.frescoRed, b: tint(P.frescoOchre, 0.04) });
      frescoes(b, '+z', H.x0, H.x1, H.z0, 0.08, 3.6, 4, { a: tint(P.frescoOchre, 0.04), b: P.frescoRed });
      // low couches along the walls, a table, two lamps on stands
      b.loose(() => { for (const z of [-12.6, -3.6]) b.group({ at: [-1.75, 0.09, z], rotY: Math.PI / 2 }, () => { b.box(1.9, 0.4, 0.8, P.oakDark); b.box(1.8, 0.14, 0.72, P.frescoRed, { at: [0, 0.4, 0] }); }); });
      oilLamp(b, [-8.4, 1.5, -14.0], 2.6);
      oilLamp(b, [-1.6, 1.0, -8], 2.6);
      for (let i = 0; i < 3; i++) jar(b, [-11.0, 0.08, -13.6 + i * 0.6], 0.95);
      // the lines of the plain floors
      const f = new Flat();
      f.frame(P.mosaicBlack, 0, -11.2, 4.2, -0.6, 1.85, 0.08).frame(P.mosaicBlack, 0, -11.2, -9.6, -14.2, -1.1, 0.08);
      f.put(b, [0, 0.085, 0]);
    }
    for (const [x, z] of [[-9.0, 7.0], [1.6, 9.5]] as const) oilLamp(b, [x, 2.05, z + (x < 0 ? 0.0 : 0.0)], 2.2);
    oilLamp(b, [-1.95, 1.9, Z + 0.12], 2.2);

    // ---- about 500: the east walk walled up, a cistern through the edge of the court floor
    if (late) {
      const rough = tint(P.mudPlasterLevant, 0.02);
      zs.slice(0, 3).forEach((z, i) => wall(b, rect(O.x1 - 0.16, O.x1 + 0.16, z + 0.2, zs[i + 1] - 0.2), 0.05, eave - 0.27, rough, { ops: i === 1 ? [hole('-x', (z + zs[i + 1]) / 2, 0.95, 1.9)] : [op('-x', (z + zs[i + 1]) / 2, 0.5, 0.5, 1.6)] }));
      b.box(2.0, 0.05, 2.0, tint(P.nariChalk, -0.03), { at: [0.0, 0.13, 6.1], jitter: false });
      cisternHead(b, [0.0, 0.17, 6.1], 0, { r: 0.45, h: 0.6, color: stone, trough: false });
      b.box(1.6, 0.25, 1.0, stone, { at: [3.7, 0.07, 0.3], jitter: false });
      // a plain hearth and jars where guests once walked
      for (let i = 0; i < 4; i++) jar(b, [-8.4 + i * 0.62, 0.1, 13.6], 0.9, tint(P.mudBrickCanaan, 0.03));
      b.box(2.6, 2.3, 0.3, rough, { at: [-10.5, 0.07, 8.2], jitter: false });
    }
  },
};
