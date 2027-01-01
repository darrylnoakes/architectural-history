import { P, entablatureSize, orderSize, pitchRise, tint, type Builder, type BuildingDef } from '@ah/kit';
import { Q, SHADE, bx, wall } from './shared';

/*
 * Temple E at Corinth, twice: a poros Doric temple on three steps (23.5 x 44 m), and from about 90 a marble
 * Corinthian one on a podium 3.4 m high (18.2 x 42.7 m with its stair). Front to +Z, the forum. With the
 * covered walk behind, 28 x 60 m. The first temple is centred on z = 4; both have their front at z = 26.
 */
const ZF = 26;

const def: BuildingDef = {
  id: 'podium-temple',
  name: 'Temple of the emperor’s house',
  style: 'Roman, first Doric, then Corinthian',
  date: 'c. AD 20, rebuilt about 90',
  summary:
    'A temple of the new Roman town, at the head of its forum. The first was built in the Greek way, of local stone on low steps. Two generations later it was replaced by a Roman one. That stands on a high platform with a single stair in front, so that it can be seen, and entered, from the forum side only. It is on fresh ground and does not take over the old temple.',
  materials: ['Poros limestone', 'White marble', 'Concrete', 'Fired clay tiles', 'Timber'],
  modelledOn:
    'Temple E at Corinth: a first base of 44 by 23.5 m, about AD 15 to 25, and a second building of the late first or second century (Richard Stillwell and others 1941; Charles Williams). Which gods it served is disputed: the family of the emperors, seen by Pausanias as a temple of Octavia, or Jupiter, Juno and Minerva. The number of columns along the first temple, the walls and the roof are restored.',
  influences: ['roman-colony'],
  revisions: [
    { year: 90, note: 'The poros temple is replaced by one of marble on a high podium, with a front stair and a court of covered walks. The date is disputed. A coin points to Domitian (81 to 96), but the style of the capitals to Hadrian or later. The new marble goes over a core of concrete.' },
  ],
  lookFor: [
    { label: 'High platform', note: 'The marble temple stands on a podium with sheer sides, drawn here 3.4 m high. A Greek temple has steps all round. The first temple here had them too.', at: [9.1, 1.7, 6] },
    { label: 'Stair in front only', note: 'The steps are held between two side walls. Everyone comes up the middle, facing the door. In the first state three low steps ran right round.', at: [3, 2, ZF - 2] },
    { label: 'Leafy capitals', note: 'The second temple is Corinthian, with smooth unfluted shafts and capitals of carved leaves about 1 m high. The first had plain Doric ones.', at: [4.9, 11.4, ZF - 5] },
    { label: 'Marble as a skin', note: 'Much of the marble came from Doliana in Arcadia. It faces a core of concrete and poor stone. The rich look costs less than solid blocks.', at: [-9.1, 2.4, 14] },
    { label: 'Walk behind', note: 'The later temple had a court with covered walks on three sides. Only the back one is drawn.', at: [6, 4, -28] },
  ],
  build(b) {
    const cut = b.cutaway;
    if (!b.since(90)) first(b, cut);
    else second(b, cut);
  },
};
export default def;

/** A temple's gables and tiles: opened, only the -X slope, with the beams of the other. */
function cover(b: Builder, sp: number, ln: number, y: number, z: number, stone: number, tile: number, cut: boolean, hall: number, orn: 'palmette' | 'none'): void {
  const rh = pitchRise(sp, 14);
  for (const s of [1, -1]) b.pediment(sp, rh, stone, { at: [0, y, z + s * (ln / 2 - 0.45)], facing: s > 0 ? '+z' : '-z', d: 0.45, out: 0.45, ornaments: orn, ...Q });
  if (!cut) { b.tileRoof(sp, ln - 0.9, rh, tile, { at: [0, y, z], ridge: 'z', wall: false, overhang: 0.05, ...Q }); return; }
  b.tileRoof(sp / 2, ln - 0.9, rh, tile, { at: [-sp / 4, y, z], form: 'shed', high: '+x', wall: false, overhang: 0.05, ...Q });
  for (let i = 0; i < 5; i++) {
    const v = z + (i - 2) * (ln * 0.15);
    b.box(hall * 2, 0.4, 0.34, P.oak, { at: [0, y - 0.45, v], ...Q });
    b.box(0.3, rh, 0.3, P.oak, { at: [0, y - 0.1, v], ...Q });
    b.beam([hall, y + 0.1, v], [0, y + rh - 0.1, v], 0.22, 0.26, P.oak, Q);
  }
  b.box(0.36, 0.36, ln * 0.7, P.oak, { at: [0, y + rh - 0.4, z], ...Q });
}

/** The hall behind a porch, with one door; the +X wall cut down when opened. */
function cella(b: Builder, x: number, y: number, h: number, z0: number, z1: number, door: number, color: number, cut: boolean): void {
  const t = 0.9;
  bx(b, -x, -x + t, y, y + h, z0, z1, color);
  bx(b, x - t, x, y, y + (cut ? 1.1 : h), z0, z1, color);
  bx(b, -x + t, x - t, y, y + h, z0, z0 + t, color);
  wall(b, 'x', door, -x + t, x - t, y, h, t, tint(color, -0.02), { doors: [{ at: 0, w: 2.8, h: h * 0.68 }] });
  for (const s of [1, -1]) b.box(0.12, h * 0.67, 1.35, P.bronze, { at: [s * 1.34, y, door - t / 2 - 0.68], ...Q });
  if (!cut) b.box(2.8, h * 0.68, 0.05, SHADE, { at: [0, y, door - t], ...Q });
  // the base for the image: a plain draped block
  b.box(3.4, 1.3, 1.8, P.marble, { at: [0, y, z0 + 2.6], ...Q });
  b.loose(() => {
    for (const s of [-1, 0, 1]) b.box(0.8, s ? 1.7 : 2.1, 0.7, [P.frescoOchre, P.frescoRed, P.egyptianBlue][s + 1], { at: [s * 1.1, y + 1.3, z0 + 2.6], ...Q });
  });
}

function first(b: Builder, cut: boolean): void {
  const st = P.stucco, h = 8, z = ZF - 22, y = 1.05, S = orderSize(h, { age: 'classical' }), eh = S.entablature, E = entablatureSize(eh), t = S.top * 2;
  for (let i = 0; i < 3; i++) b.box(23.5 - i * 0.8, 0.35, 44 - i * 0.8, tint(P.porosStone, i % 2 ? 0.02 : -0.02), { at: [0, i * 0.35, z], ...Q });
  const xs = [-9.95, -6.05, -2.02, 2.02, 6.05, 9.95], zs = Array.from({ length: 11 }, (_, i) => (i - 5) * 4.03 + (i === 0 ? 0.13 : i === 10 ? -0.13 : 0));
  xs.forEach((x, i) => zs.forEach((v, k) => {
    if (i > 0 && i < 5 && k > 0 && k < 10) return;
    b.orderColumn(S.r, h, st, { at: [x, y, z + v], age: 'classical', detail: k === 10 || i === 5 ? 'normal' : 'low', drums: 5, seed: i * 13 + k });
  }));
  b.entablature(xs, eh, st, { at: [0, y + h, z], zs, t, only: cut ? ['+z', '-z', '-x'] : undefined, ...Q });
  cover(b, xs[5] * 2 + t + E.out * 2, zs[10] * 2 + t + E.out * 2, y + h + eh, z, st, P.corinthTile, cut, 6, 'palmette');
  cella(b, 6.2, y, h + eh * 0.5, z - 15.5, z + 14.5, z + 9.5, st, cut);
  for (const s of [1, -1]) b.orderColumn(S.r * 0.95, h, st, { at: [s * 2, y, z + 13.8], age: 'classical', detail: 'low', drums: 5 });
  b.box(5, 1, 1.6, P.porosStone, { at: [0, 0, 28.4], ...Q });
  b.box(5.3, 0.16, 1.8, P.marble, { at: [0, 1, 28.4], ...Q });
  b.collider(23.5, 44, { at: [0, 0, z] }).collider(5.3, 1.8, { at: [0, 0, 28.4] });
}

function second(b: Builder, cut: boolean): void {
  const mb = P.marble, py = 3.4, h = 8.7, S = orderSize(h, { order: 'corinthian' }), eh = S.entablature, E = entablatureSize(eh, { order: 'ionic' }), t = S.top * 2;
  // podium: 37.9 m under the temple, and 4.8 m of stair between two side walls
  const z0 = ZF - 42.7, zp = ZF - 4.8, zc = (z0 + zp) / 2, W = 18.2;
  b.solid(() => {
    bx(b, -W / 2 + 0.12, W / 2 - 0.12, 0, py - 0.3, z0 + 0.12, zp, mb);
    bx(b, -W / 2 - 0.12, W / 2 + 0.12, 0, 0.42, z0 - 0.12, zp, tint(mb, -0.04));
    bx(b, -W / 2 - 0.1, W / 2 + 0.1, py - 0.3, py, z0 - 0.1, zp, tint(mb, 0.02));
  });
  for (const s of [1, -1]) for (let i = 1; i < 9; i++) b.box(0.03, py - 0.72, 0.05, tint(mb, -0.16), { at: [s * (W / 2 - 0.11), 0.42, z0 + i * 4.2], ...Q });
  for (const s of [1, -1]) {
    b.solid(() => {
      bx(b, s * (W / 2 - 1.5), s * (W / 2), 0, py - 0.3, zp, ZF, mb);
      bx(b, s * (W / 2 - 1.6), s * (W / 2 + 0.1), py - 0.3, py, zp, ZF + 0.1, tint(mb, 0.02));
    });
    b.lasting(() => {
      b.lathe([[0.4, 0], [0.42, 0.12], [0.14, 0.3], [0.12, 1.1], [0.5, 1.35], [0.4, 1.4]], P.bronze, { at: [s * (W / 2 - 0.75), py, ZF - 0.8], segs: 9, ...Q });
    });
  }
  b.solid(() => b.stairs(W - 3, py, 4.8, 17, mb, { at: [0, 0, ZF - 2.4], ...Q }));
  // six by twelve columns
  const dx = 3.28, xs = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((i) => i * dx), zs = Array.from({ length: 12 }, (_, i) => (i - 5.5) * dx);
  xs.forEach((x, i) => zs.forEach((v, k) => {
    if (i > 0 && i < 5 && k > 0 && k < 11) return;
    b.orderColumn(S.r, h, mb, { at: [x, py, zc + v], order: 'corinthian', flutes: false, detail: k === 11 ? 'normal' : 'low', seed: i * 13 + k });
  }));
  b.entablature(xs, eh, mb, { at: [0, py + h, zc], zs, t, order: 'ionic', paint: false, detail: 'low', only: cut ? ['+z', '-z', '-x'] : undefined, ...Q });
  cover(b, xs[5] * 2 + t + E.out * 2, zs[11] * 2 + t + E.out * 2, py + h + eh, zc, mb, P.romanTile, cut, 4.6, 'palmette');
  cella(b, 4.95, py, h + eh * 0.5, zc - 16.2, zc + 9.8, zc + 9.3, mb, cut);
  // the walk behind the temple
  const a = -30, c = -25, hh = 5;
  bx(b, -14, 14, 0, 0.3, a, c, tint(mb, -0.05));
  bx(b, -14, 14, 0.3, hh + 0.9, a, a + 0.5, P.stucco);
  for (const s of [1, -1]) bx(b, s * 14, s * 13.5, 0.3, hh + 0.9, a + 0.5, c - 0.6, P.stucco);
  bx(b, -13.5, 13.5, 0.3, 1.5, a + 0.5, a + 0.56, P.frescoRed);
  for (let i = 0; i < 10; i++) b.orderColumn(0.27, hh - 0.3, mb, { at: [-13.6 + i * 3.022, 0.3, c - 0.4], order: 'corinthian', flutes: false, detail: 'low', seed: i });
  bx(b, -14, 14, hh, hh + 0.9, c - 0.68, c - 0.12, mb);
  b.tileRoof(28, 5, 1.1, P.romanTile, { at: [0, hh + 0.9, (a + c) / 2], form: 'shed', high: '-z', overhang: 0.15, detail: 'low', wall: P.stucco, ...Q });
  b.box(3.4, 1.1, 2, mb, { at: [0, 0, 28.4], ...Q });
  b.box(3.7, 0.16, 2.2, mb, { at: [0, 1.1, 28.4], ...Q });
  b.collider(W, 42.7, { at: [0, 0, (z0 + ZF) / 2] }).collider(28, 0.6, { at: [0, 0, a + 0.25] }).collider(3.7, 2.2, { at: [0, 0, 28.4] });
}
